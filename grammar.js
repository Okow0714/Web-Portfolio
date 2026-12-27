// Grammar Connect — shown a sentence with one grammar point underlined, the player taps the
// tile (out of a 5-tile bank) that swaps in without changing the sentence's meaning. A
// correct tap morphs the underlined text in place, then the sentence drops into a "cleared"
// side rail (translation + a short explanation revealed there for the first time — nothing
// English-language is ever shown before a sentence is solved) and the next sentence appears.
// Two difficulty tracks (foundation = N5-N3, advanced = N2-N1), 20 levels each, 10 sentences
// per level, mirroring Word Match's timed-match structure: a countdown clock, a time bonus per
// correct answer, a time penalty per mistake instead of Word Match's "pair returns" penalty
// (re-queuing a solved sentence would mean hiding its translation again, which conflicts with
// "revealed once you solve it, permanently" — a flat time cost keeps the same "mistakes cost
// you" spirit without that conflict).
//
// Depends on auth-shared.js (window.supabaseClient, window.getCurrentSession(), the
// global showEl/hideEl helpers it defines) and grammar-data.js (GRAMMAR_POOLS, GRAMMAR_LEVELS)
// having already run.

const sb = window.supabaseClient;

const MATCH_DURATION = 120;          // 2-minute clock, in seconds
const TIME_BONUS_PER_SENTENCE = 10;  // seconds added when a sentence is solved correctly
const TIME_PENALTY_PER_MISTAKE = 10; // seconds removed for a wrong tile tap
const LOW_TIME_THRESHOLD = 30;
const SENTENCES_PER_LEVEL = 10;
const TRACKS = ['foundation', 'advanced'];

let activeTrack = 'foundation'; // level-select screen: which track's 20 levels are shown

// The level select is four bands of ten, not two tracks of twenty and not the five JLPT levels
// this was first drawn as. Both of those were checked against the content and failed:
//
//   * Banding by what each level actually drills is wildly lopsided -- N5 would hold ONE level
//     and N4 fourteen, against N3 7, N2 10, N1 8. (226 grammar points classified against standard
//     JLPT lists, 500 of 521 slots; the other 21 are paraphrase fragments, not grammar points.)
//   * The levels are not ordered by difficulty inside a track, so no contiguous cut can mean what
//     it claims. Advanced runs N2 N2 N1 N2 N2 N1 N1 N3 N2 N3 N2 N1 N1 N2 N2 N2 N1 N1 N2 N1 --
//     level 3 is harder than level 19 and level 8 drops to N3.
//
// Halving each track gives four bands of ten that are equal AND whose dominant level climbs:
//   foundation 1-10   N4 57%, N5 22%     foundation 11-20  N4 46%, N2 31%
//   advanced 1-10     N2 39%, N1 33%     advanced 11-20    N1 57%, N2 36%
//
// `note` therefore says what a band is MOSTLY. No band is purely one JLPT level and saying
// otherwise would be the overreach this replaced. `track`/`from` keep the real level underneath,
// so progress keys never move.
// Each band used to carry a `trail` as well -- a walk through a triangular lattice that laid its
// ten tiles out as a chain joined along shared sides. The tiles sit in a plain row now, so those
// walks, the corner matching that verified them and the SVG they were drawn on are all gone.
// `hue` is the band's JLPT colour -- the level its note names, drawn from the same --jlpt-*
// hues Word Match's gate uses. It only has to name the class; grammar.css owns the values,
// because a custom-property name cannot be built out of a variable.
const BANDS = [
    { key: '1', name: 'grammar.band1', note: 'grammar.band1n', track: 'foundation', from: 1,  hue: 'n4' },
    { key: '2', name: 'grammar.band2', note: 'grammar.band2n', track: 'foundation', from: 11, hue: 'n3' },
    { key: '3', name: 'grammar.band3', note: 'grammar.band3n', track: 'advanced',   from: 1,  hue: 'n2' },
    { key: '4', name: 'grammar.band4', note: 'grammar.band4n', track: 'advanced',   from: 11, hue: 'n1' },
];
const BAND_SIZE = 10;

// ---------------------------------------------------------------------------
// "Cleared with no mistakes"
// ---------------------------------------------------------------------------
// Kept here as well as in grammar_progress.flawless so a signed-out player still sees the mark,
// and so it survives migration 012 not having been applied. Only ever SET -- a later sloppy
// replay never takes it away, which is the whole reason it is not derived from best_mistakes
// (saveProgress keeps whichever run was faster, not whichever was cleanest).
const GC_FLAWLESS_KEY = 'khanjp-gc-flawless';
let gcFlawless = {};
try { gcFlawless = JSON.parse(localStorage.getItem(GC_FLAWLESS_KEY) || '{}') || {}; }
catch (e) { gcFlawless = {}; }

// Which levels this DEVICE has cleared. Completion used to live only in grammar_progress, so a
// signed-out player's tiles were all blank and neither mark could ever appear for them -- the
// flawless flag alone would have been a mark with nothing to sit on. This is read-only comfort:
// the account's rows still win where both exist, and nothing here is sent anywhere.
const GC_CLEARED_KEY = 'khanjp-gc-cleared';
let gcCleared = {};
try { gcCleared = JSON.parse(localStorage.getItem(GC_CLEARED_KEY) || '{}') || {}; }
catch (e) { gcCleared = {}; }

function rememberCleared(track, levelNum) {
    gcCleared[`${track}:${levelNum}`] = true;
    try { localStorage.setItem(GC_CLEARED_KEY, JSON.stringify(gcCleared)); } catch (e) {}
}

function isFlawless(track, levelNum) {
    return !!gcFlawless[`${track}:${levelNum}`];
}
function rememberFlawless(track, levelNum) {
    gcFlawless[`${track}:${levelNum}`] = true;
    try { localStorage.setItem(GC_FLAWLESS_KEY, JSON.stringify(gcFlawless)); } catch (e) {}
}
// Set false by a failed upsert, and then never tried again this session.
let gcFlawlessColumn = true;
let activeBand = 0;          // the band picked, meaningful once bandOpen
let bandOpen = false;        // false: the pyramid alone. true: that band's levels and triangle
let focusedLevel = null;     // the real 1-20 level whose record the side panel shows
// The pyramid's arrival (gateArrival) plays once per page load, and not at all after a deep link
// has landed on a band: the pyramid that link's Back draws is a return, not an arrival. Read from
// the URL here, because the account callback can draw the select before the link is handled below.
let gateArrived = /^(foundation|advanced)$/.test(new URLSearchParams(location.search).get('track') || '');

// Which band a real (track, level) belongs to -- used by the ?track= deep link and after a win.
function bandOf(track, levelNum) {
    for (let i = 0; i < BANDS.length; i++) {
        const b = BANDS[i];
        if (b.track === track && levelNum >= b.from && levelNum < b.from + BAND_SIZE) return i;
    }
    return 0;
}
function bandLabel(i) { return window.t(BANDS[i].name); }
let currentTrack = null;
let currentLevel = null;
let levelLabel = null;          // the board's own label, as a function so a language switch can say it again        // the level object currently being played
let currentSentenceIndex = 0;
let matchStarted = false;
let tileLocked = false;         // guards against double-taps while the correct-answer animation runs
let mistakeCount = 0;
let clearedCount = 0;
let timeRemaining = MATCH_DURATION;
let timerInterval = null;
let startTime = null;
let elapsedSeconds = 0;
let progressCache = {};         // "track:level" -> grammar_progress row
let lastResult = null;          // result earned as a guest, pending save once they log in
let resultPrimaryTarget = null; // { track, levelObj } the result modal's primary button opens

// Desk sound effects: desk-sfx.js, loaded before this file. A keyswitch, paper, a pencil and
// a rubber stamp -- the office half of the world Word Match's CardSfx covers with cards.
// Everything goes through this shim rather than naming DeskSfx at each call site, because a
// script that failed to load must cost a sound and not a click handler: these handlers are
// what answer a question and open a level.
const Sfx = (function () {
    const d = window.DeskSfx;
    const nop = function () {};
    if (!d) return { wake: nop, tap: nop, press: nop, chunk: nop, paper: nop, page: nop,
                     pencil: nop, stamp: nop, tapTwice: nop, drawer: nop };
    return d;
})();

// The toolbar's speaker steps the desk sounds' level (the site has no background music).
function grammarLevel() { return window.KhanAudio ? KhanAudio.level('grammar', 'sfx') : 3; }
function cycleGrammarSound() {
    const now = grammarLevel();
    const next = now <= 0 ? 3 : now - 1;
    if (window.KhanAudio) KhanAudio.setLevel('grammar', 'sfx', next);
    return next;
}

// escapeHtml, formatTime and shuffleArray are in shared-utils.js.

function getLevelData(track, levelNum) {
    return (GRAMMAR_LEVELS[track] || []).find(l => l.level === levelNum) || null;
}

// ---------------------------------------------------------------------------
// Effects — a canvas particle field plus floating text, scoped to #gc-match-section (see
// .gc-fx-canvas/.gc-fx-text-layer in grammar.css). The field is ParticleField from
// particles.js, shared with Word Match and loaded before this file. Each event has its own
// silhouette rather than just its own colour: a stamped ring and sparkles for a right answer,
// falling dust for a wrong one, a burst when the level is cleared.
const gcMatchSection = document.getElementById('gc-match-section');
const gcFxTextLayer = document.getElementById('gc-fx-text-layer');
const gcFx = new ParticleField(document.getElementById('gc-fx-canvas'), gcMatchSection);

function gcResizeCanvas() { gcFx.resize(); }
window.addEventListener('resize', gcResizeCanvas);
if (window.ResizeObserver) new ResizeObserver(() => gcResizeCanvas()).observe(gcMatchSection);

let gcLastFrameT = performance.now();
function gcFxLoop(t) {
    const dt = Math.min((t - gcLastFrameT) / 1000, 0.05);
    gcLastFrameT = t;
    gcFx.update(dt);
    gcFx.draw();
    requestAnimationFrame(gcFxLoop);
}
requestAnimationFrame(gcFxLoop);

// A design colour (a var() or light-dark() the page's CSS owns) resolved to rgb() where it is
// used: a probe inside `scope` takes the theme and the tool's tokens from there. Read at the moment
// of the effect, so it follows a theme switch. gcRgb() gives the "r,g,b" triplet GrammarFx takes.
function gcColour(scope, value) {
    const p = document.createElement('i');
    p.style.cssText = 'position:absolute;display:none';
    p.style.color = value;
    (scope || document.querySelector('.grammar-main') || document.body).appendChild(p);
    const c = getComputedStyle(p).color;
    p.remove();
    return c;
}
function gcRgb(value) {
    const m = gcColour(null, value).match(/[\d.]+/g) || ['0', '0', '0'];
    return m.slice(0, 3).map(v => Math.round(+v)).join(',');
}

function gcCenterOf(el) {
    const r = el.getBoundingClientRect();
    const sectionRect = gcMatchSection.getBoundingClientRect();
    return { x: r.left + r.width / 2 - sectionRect.left, y: r.top + r.height / 2 - sectionRect.top };
}

function gcFloatText(x, y, text, penalty) {
    const el = document.createElement('div');
    el.className = 'gc-float-text' + (penalty ? ' penalty' : '');
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.textContent = text;
    gcFxTextLayer.appendChild(el);
    window.setTimeout(() => el.remove(), 1150);
}

// ---------------------------------------------------------------------------
// Level select
// ---------------------------------------------------------------------------
// THE GATE: one equilateral triangle halved on each side, which leaves exactly four of half the
// side -- three standing in the corners and one inverted between them, each sharing a whole edge
// with its neighbours. No rotation: the corner pieces are the same up-triangle the trail below is
// built from and the middle one the same down-triangle, so the gate and the field are cut from one
// shape. The apex is the last band, so it reads as a climb.
// It keeps the id #gc-diff-tabs because tutorial.js points a tour step at it.
const GATE_S = 460;
// The slots -- [left, top, inverted] -- are computed per render from the gate's actual width:
// bottom row reads 1 2 3 left to right, 4 sits at the apex. GATE_S is only the cap.

// How much of the window is left below an element's top edge. The level select is meant to fit
// a screen, so the gate and the trail are sized from what is actually free rather than from a
// constant -- the same measurement phonetics.html's field makes.
function roomBelow(el, floor) {
    // Measured from the ROW's top, never from the element being sized: an element's own top moves
    // the moment the row wraps, and sizing from it is a feedback loop that settles on the wrong
    // answer. The row's top is fixed by the content above it.
    const row = el.closest ? el.closest('.gc-select-row') : null;
    const top = (row || el).getBoundingClientRect().top + window.scrollY;
    // The phone's tab bar covers the bottom of the window, so that strip is not room.
    const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tabbar-h')) || 0;
    return Math.max(floor || 180, window.innerHeight - bar - top - 26);
}


function renderDiffTabs() {
    const container = document.getElementById('gc-diff-tabs');
    // Sized to the room it has, not to a constant: at 390px a fixed 330 leaves nothing either
    // side, and the page clips rather than scrolls, so anything past the edge is simply gone.
    // Height matters as much as width now that the gate shares a row with the trail.
    // The pyramid's wrapper hugs it (so the customise handle sits on its edge), so the room is the
    // ROW's width -- unless the visitor sized the wrapper, and then that width is the pyramid's:
    // no cap from the fold or from GATE_S.
    const wrap = container.parentElement;
    const sized = !!(wrap && wrap.classList.contains('has-mod-size'));
    const room = sized ? wrap : container.closest('.gc-select-row');
    const avail = (room && room.clientWidth) || GATE_S;
    const byH = roomBelow(container, 180) / (Math.sqrt(3) / 2);
    const S = sized ? Math.max(190, avail - 4) : Math.max(190, Math.min(GATE_S, avail - 4, byH));
    const SH = Math.round(S * Math.sqrt(3) / 2);
    const SLOT = [[0, SH / 2, false], [S / 4, SH / 2, true], [S / 2, SH / 2, false], [S / 4, 0, false]];
    container.style.width = S + 'px';
    container.style.height = SH + 'px';
    // The labels step up the type scale with the pieces (grammar.css).
    container.classList.toggle('is-large', S >= 380);

    // Named by what it shows plus a spoken count, not by an aria-label that hid the visible
    // words from voice control (WCAG 2.5.3).
    const label = (i) => `<span class="gt-lab"><span class="gt-n">${escapeHtml(BANDS[i].key)}</span>`
        + `<span class="gt-name">${escapeHtml(bandLabel(i))}</span>`
        + `<span class="gt-note">${escapeHtml(window.t(BANDS[i].note))}</span></span>`
        + `<span class="sr-only">, ${escapeHtml(window.tf('grammar.levelsCount', { n: BAND_SIZE }))}</span>`;
    // The same pyramid at the same size is relabelled where it stands, never rebuilt: this runs
    // again when progress loads and on a language switch, and a rebuild would cut the arrival off
    // half way and drop the focus.
    const kept = container.querySelectorAll(':scope > .gc-gate-tri');
    if (kept.length === BANDS.length && container.dataset.s === String(S)) {
        kept.forEach((btn, i) => { btn.innerHTML = label(i); });
        return;
    }
    container.innerHTML = '';
    container.dataset.s = String(S);

    BANDS.forEach((band, i) => {
        const slot = SLOT[i];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'gc-gate-tri gc-band-' + band.hue
            + (slot[2] ? ' is-inverted' : '');
        btn.style.left = slot[0] + 'px';
        btn.style.top = slot[1] + 'px';
        btn.style.width = (S / 2) + 'px';
        btn.style.height = (SH / 2) + 'px';
        btn.innerHTML = label(i);
        btn.addEventListener('click', () => openBand(i, btn));
        container.appendChild(btn);
    });
    if (!gateArrived) { gateArrived = true; gateArrival(container, S, SH); }
}

// THE ARRIVAL (2026-12-25, the owner's request): one triangle in the page's red, carrying the
// tool's name, swells where the pyramid will stand and bursts into the four band pieces, which
// spring out of its middle to their places in climbing order -- the Dictionary's and Phonetics
// Family's arrival, in this page's shape and with their timings. The motion is on the pieces and
// the decoration only (leaves). Element.animate() is out of reach of style.css's reduced-motion
// rule, so that is asked here, and a gate not on screen has nothing to arrive.
const GATE_SWELL_MS = 700, GATE_BURST_MS = 300;
function gateArrival(gate, S, SH) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !gate.offsetParent) return;
    const pieces = [...gate.querySelectorAll(':scope > .gc-gate-tri')];
    const hub = document.createElement('span');
    hub.className = 'gc-gate-hub';
    hub.setAttribute('aria-hidden', 'true');
    hub.innerHTML = `<span class="gt-name">${escapeHtml(window.t('nav.grammarConnect'))}</span>`;
    // A piece-sized triangle whose centroid is the pyramid's centroid.
    hub.style.left = (S / 4) + 'px';
    hub.style.top = (SH / 3) + 'px';
    hub.style.width = (S / 2) + 'px';
    hub.style.height = (SH / 2) + 'px';
    gate.appendChild(hub);
    hub.animate([
        { transform: 'scale(1)' },
        { transform: 'scale(1.38)', offset: 0.55 },
        { transform: 'scale(1.26)' },
    ], { duration: GATE_SWELL_MS, easing: 'cubic-bezier(.22, .61, .36, 1)', fill: 'forwards' }).onfinish = () => {
        hub.animate([{ transform: 'scale(1.26)', opacity: 1 }, { transform: 'scale(2.1)', opacity: 0 }],
            { duration: GATE_BURST_MS, easing: 'cubic-bezier(.22, .61, .36, 1)', fill: 'forwards' })
            .onfinish = () => hub.remove();
    };
    const cx = S / 2, cy = SH * 2 / 3;
    pieces.forEach((btn, i) => {
        btn.inert = true;
        const bx = parseFloat(btn.style.left) + S / 4, by = parseFloat(btn.style.top) + SH / 4;
        btn.animate([
            { transform: `translate(${cx - bx}px, ${cy - by}px) scale(0.2)`, opacity: 0 },
            { opacity: 1, offset: 0.4 },
            { transform: 'none', opacity: 1 },
        ], { duration: 500, delay: GATE_SWELL_MS + 40 + i * 70, easing: 'cubic-bezier(.34, 1.56, .64, 1)', fill: 'backwards' })
            .onfinish = () => { btn.inert = false; };
    });
}

// THE TWO STEPS. The pyramid is alone until a piece is pressed; then that piece TURNS INTO what it
// holds: it swings over into the upside-down record triangle, and the ten levels come out of it
// turning from pointing up to pointing right, while the other three pieces fade where they stood.
// The transforms are on leaves only, and style.css's reduced-motion rule cannot reach
// Element.animate(), so it is asked here.
function openBand(i, piece) {
    const from = piece.getBoundingClientRect();
    const colour = gcColour(piece, 'var(--bt-solid-b)');
    const upright = !piece.classList.contains('is-inverted');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const row = document.querySelector('.gc-select-row');

    let ghost = null;
    if (!still) {
        const gate = document.getElementById('gc-diff-tabs');
        const g = gate.getBoundingClientRect();
        ghost = gate.cloneNode(true);
        ghost.children[i].remove();
        ghost.removeAttribute('id');
        ghost.classList.add('gc-gate-ghost');
        ghost.setAttribute('aria-hidden', 'true');
        ghost.inert = true;
        ghost.dataset.top = String(g.top + window.scrollY);
        ghost.dataset.left = String(g.left);
    }

    Sfx.tap();
    bandOpen = true;
    gateArrived = true;
    activeBand = i;
    activeTrack = BANDS[i].track;
    focusedLevel = BANDS[i].from;
    renderLevelSelect();
    document.getElementById('gc-select-section').classList.remove('is-return');
    window.scrollTo(0, 0);
    const first = document.querySelector('#gc-level-grid .gc-tri.focus');
    if (first) first.focus({ preventScroll: true });
    if (still) return;

    const r = row.getBoundingClientRect();
    ghost.style.top = (Number(ghost.dataset.top) - r.top - window.scrollY) + 'px';
    ghost.style.left = (Number(ghost.dataset.left) - r.left) + 'px';
    row.appendChild(ghost);
    ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).onfinish = () => ghost.remove();

    const x = from.left + from.width / 2;
    const y = from.top + from.height / 2;
    const ease = 'cubic-bezier(0.3, 0.7, 0.3, 1)';
    const toPiece = (el) => {
        const b = el.getBoundingClientRect();
        return { b, shift: `translate(${x - b.left - b.width / 2}px, ${y - b.top - b.height / 2}px)` };
    };

    const panel = document.querySelector('.gc-rec-tri');
    const p = toPiece(panel);
    panel.animate([
        { transform: `${p.shift} rotate(${upright ? 180 : 0}deg) scale(${from.width / p.b.width}, ${from.height / p.b.height})` },
        { transform: 'none' },
    ], { duration: 560, easing: ease });
    panel.querySelector('.gc-rec-bg').animate(
        [{ backgroundColor: colour }, { backgroundColor: colour, offset: 0.3 }, {}], { duration: 620 });
    panel.querySelectorAll(':scope > :not(.gc-rec-bg)').forEach(el => el.animate(
        [{ opacity: 0 }, { opacity: 0, offset: 0.62 }, { opacity: 1 }], { duration: 640 }));

    document.querySelectorAll('#gc-level-grid .gc-tri-slot').forEach((slot, k) => {
        slot.animate([
            { transform: `${toPiece(slot).shift} rotate(-90deg) scale(0.5)`, opacity: 0 },
            { opacity: 1, offset: 0.3 },
            { transform: 'none', opacity: 1 },
        ], { duration: 420, delay: 70 + k * 22, easing: ease, fill: 'backwards' });
    });
}

// THE REVERSE of openBand, step for step (2026-12-12, the owner's rule that every entrance has
// its exit). The band's levels and its record triangle are cloned as inert ghosts where they
// stood, the pyramid is drawn under them at once, and then the ghosts run openBand's motion
// backwards: the ten levels turn from pointing right back to pointing up and fly into the piece
// in reverse order, the triangle's rows fade, its fill takes the band colour again and it swings
// back over into the piece's own shape and place. The other three pieces fade in where they stand;
// the picked one is revealed only when the triangle has become it.
function closeBand() {
    const was = activeBand;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const row = document.querySelector('.gc-select-row');

    const ghosts = [];
    if (!still) {
        ['gc-level-grid', 'gc-level-record'].forEach(id => {
            const el = document.getElementById(id);
            const b = el.getBoundingClientRect();
            if (!b.width) return;
            const g = el.cloneNode(true);
            g.removeAttribute('id');
            g.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
            g.classList.add('gc-band-ghost');
            g.setAttribute('aria-hidden', 'true');
            g.inert = true;
            g.style.width = b.width + 'px';
            g.style.height = b.height + 'px';
            ghosts.push({ g, top: b.top + window.scrollY, left: b.left });
        });
    }

    bandOpen = false;
    Sfx.tap();
    renderLevelSelect();
    window.scrollTo(0, 0);
    const gate = document.getElementById('gc-diff-tabs');
    const piece = gate.children[was];
    if (piece) piece.focus({ preventScroll: true });
    if (still || !piece || !ghosts.length) return;

    const section = document.getElementById('gc-select-section');
    section.classList.add('is-return');
    const r = row.getBoundingClientRect();
    ghosts.forEach(({ g, top, left }) => {
        g.style.top = (top - r.top - window.scrollY) + 'px';
        g.style.left = (left - r.left) + 'px';
        g.style.margin = '0';
        row.appendChild(g);
    });

    const to = piece.getBoundingClientRect();
    const colour = gcColour(piece, 'var(--bt-solid-b)');
    const upright = !piece.classList.contains('is-inverted');
    const x = to.left + to.width / 2;
    const y = to.top + to.height / 2;
    const ease = 'cubic-bezier(0.7, 0, 0.7, 0.3)';  // openBand's curve, run backwards
    const toPiece = (el) => {
        const b = el.getBoundingClientRect();
        return { b, shift: `translate(${x - b.left - b.width / 2}px, ${y - b.top - b.height / 2}px)` };
    };

    const slots = [...row.querySelectorAll('.gc-band-ghost .gc-tri-slot')];
    slots.forEach((slot, k) => {
        slot.animate([
            { transform: 'none', opacity: 1 },
            { opacity: 1, offset: 0.7 },
            { transform: `${toPiece(slot).shift} rotate(-90deg) scale(0.5)`, opacity: 0 },
        ], { duration: 420, delay: (slots.length - 1 - k) * 22, easing: ease, fill: 'forwards' });
    });

    const panel = row.querySelector('.gc-band-ghost .gc-rec-tri');
    let last = 70 + slots.length * 22 + 420;
    if (panel) {
        const p = toPiece(panel);
        // The rows inside the triangle, and whatever the record panel prints outside it.
        const fading = [...panel.querySelectorAll(':scope > :not(.gc-rec-bg)')];
        const record = panel.closest('.gc-band-ghost');
        for (let a = panel; a !== record; a = a.parentElement) {
            fading.push(...[...a.parentElement.children].filter(s => s !== a));
        }
        fading.forEach(el => el.animate(
            [{ opacity: 1 }, { opacity: 0, offset: 0.38 }, { opacity: 0 }], { duration: 640, fill: 'forwards' }));
        const bg = panel.querySelector('.gc-rec-bg');
        if (bg) bg.animate([{}, { backgroundColor: colour, offset: 0.7 }, { backgroundColor: colour }],
            { duration: 620, fill: 'forwards' });
        panel.animate([
            { transform: 'none' },
            { transform: `${p.shift} rotate(${upright ? 180 : 0}deg) scale(${to.width / p.b.width}, ${to.height / p.b.height})` },
        ], { duration: 560, delay: 80, easing: ease, fill: 'forwards' });
        last = Math.max(last, 640);
    }

    // The pyramid: the three that stayed fade back where they stood; the picked piece waits for
    // the triangle to arrive and takes over from it.
    [...gate.children].forEach((el, k) => {
        if (k === was) {
            el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.97 }, { opacity: 1 }], { duration: last });
        } else {
            el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], { duration: 520, easing: 'ease-out' });
        }
    });

    // `.is-return` STAYS once the ghosts go: it is what holds off the pyramid's own fade-in, and
    // taking it away here re-applied that animation from opacity 0 -- the whole pyramid blinked out
    // and faded back in just as the triangle landed. openBand clears it, when the pyramid leaves.
    setTimeout(() => ghosts.forEach(({ g }) => g.remove()), last + 20);
}

// The two marks. Filled outlines rather than stroked lines, which is what lets a stroke
// thicken at the root and run dry at the tip the way a loaded brush does -- a stroke-width is
// uniform by definition and cannot. Each is outlined in the PAGE colour so it reads both on the
// tile it starts from and on the ground it grows onto.
// The art is written ONCE and worn twice: large on the tile, small inside the tooltip that
// compares the two states. Two copies of these paths would drift the moment one is redrawn.
const SPROUT_ART =
    // The stem is drawn WIDE on purpose. It was about three units across and the 2.2 halo around
    // it covered most of that, so the leaves read and the stalk did not -- the reported "same
    // colour as the background". paint-order fixed the halo; this gives the stroke something
    // left to surround.
    '<g><path d="M22 57 C 27 49, 32 41, 39 32 C 35 43, 29 51, 26 59 Z"></path>'
    + '<path d="M0 0 C -5 -5.5, -12.5 -5.5, -16 1 C -10.5 5.5, -3 5, 0 0 Z" transform="translate(29,43) rotate(-14)"></path>'
    + '<path d="M0 0 C 5 -5.5, 12.5 -5.5, 16 1 C 10.5 5.5, 3 5, 0 0 Z" transform="translate(35,35) rotate(12)"></path>'
    + '</g>';

const BLOOM_ART =
    '<g><path d="M22 52 C 28 45, 34 37, 41 27 C 38 38, 31 46, 24 54 Z"></path>'
    + '<path d="M34 37 C 36 33, 39 31, 43 31 C 40 34, 37 36, 35 39 Z"></path>'
    // The petals and the bud carry their own class so they can be sakura while the branch and
    // the leaf stay sumi ink -- which is what a brush painting of a blossoming branch actually
    // does, and what the mark looked like it was missing when every shape was one ink colour.
    + '<circle class="gc-petal" cx="46" cy="13.4" r="4.7"></circle><circle class="gc-petal" cx="52.3" cy="17.9" r="4.7"></circle>'
    + '<circle class="gc-petal" cx="49.9" cy="25.3" r="4.7"></circle><circle class="gc-petal" cx="42.1" cy="25.3" r="4.7"></circle>'
    + '<circle class="gc-petal" cx="39.7" cy="17.9" r="4.7"></circle><circle class="gc-petal" cx="36.6" cy="30.2" r="3.4"></circle>'
    + '</g><circle class="gc-mark-eye" cx="46" cy="20" r="2.4"></circle>';

// Both drawings grow from the lower left towards the upper right, so inside a 0 0 64 64 box each
// one sits in a corner with most of the square empty. On the TILE that is what is wanted -- the
// empty corner is where the tile is, and the mark reaches out of it. Inside the panel's seal it
// is not: the drawing looked small and badly centred in its circle. These are the two marks'
// actual ink bounds, so the seal frames the mark rather than the square it was drawn in.
const MARK_CROP = { sprout: '11 27 42 34', bloom: '20 7 39 49' };

function markSvg(kind, cls, cropped) {
    const box = cropped ? MARK_CROP[kind] : '0 0 64 64';
    return '<svg class="' + cls + '" viewBox="' + box + '" aria-hidden="true">'
        + (kind === 'bloom' ? BLOOM_ART : SPROUT_ART) + '</svg>';
}

// The two states as a track with two stations, in the record panel rather than in a tooltip. A
// tooltip only answered a question you had already decided to ask, and only on a tile already
// marked -- the one player who most needs to know what the flower means is the one who has not
// earned it and has nothing to hover.
//
// The SHAPE matters as much as the placement. This shipped once as two small drawings in rounded
// boxes with a chevron between them, and read as a pair of form fields rather than as something
// won: a box around a mark says "input", and a chevron says "next". Both are gone. Each state is
// a SEAL now -- a struck circle, which is what a mark of award looks like in this page's world --
// with the drawing inside it at nearly twice the size. (The dashed rule that ran between the two
// went with the rectangle on 2026-11-22: that low in the triangle there is no width for it.)
function markSteps(cleared, bloomed) {
    const station = (kind, label, got) =>
        '<div class="gc-award gc-award-' + kind + (got ? ' is-got' : '') + '">'
        + '<span class="gc-award-seal">' + markSvg(kind, 'gc-stepmark gc-stepmark-' + kind, true) + '</span>'
        + '<span class="gc-award-name">' + escapeHtml(label) + '</span></div>';
    return '<div class="gc-rec-marks">'
        + station('sprout', window.t('grammar.cleared'), cleared)
        + station('bloom', window.t('grammar.markFlawless'), bloomed)
        + '</div>';
}

// THE LEVELS: the band's ten, all facing right like a play button and sitting next to each other
// in a row that wraps. Their size is CSS's business, not this function's.
function renderLevelGrid() {
    const container = document.getElementById('gc-level-grid');
    container.innerHTML = '';
    const band = BANDS[activeBand];

    // A plain row. The tiles all face right, sit next to each other and wrap, so there is no
    // path to walk, no shared edges to match and nothing to position: the flex container does
    // the layout and CSS owns the size. The lattice this replaces needed all three.
    for (let k = 0; k < BAND_SIZE; k++) {
        const levelNum = band.from + k;
        const levelObj = getLevelData(band.track, levelNum);
        const progress = progressCache[`${band.track}:${levelNum}`];
        const done = !!(progress && progress.completed);

        const bloomed = done && isFlawless(band.track, levelNum);

        // A wrapper, because the mark grows PAST the tile's top-right edge and a clip-path
        // clips its own descendants -- the 済 stamp it replaces could live inside the button,
        // this cannot. The wrapper is the flex item and carries the tile's size.
        const slot = document.createElement('div');
        slot.className = 'gc-tri-slot';

        const tile = document.createElement('button');
        tile.type = 'button';
        // The label is the level's place in its own band; the real 1-20 level stays in the data
        // attribute and in openLevel, or band 2's "01" would start foundation level 1.
        const shown = String(k + 1).padStart(2, '0');
        tile.className = 'gc-tri gc-band-' + band.hue
            + (done ? ' done' : '') + (levelObj ? '' : ' locked');
        tile.dataset.level = String(levelNum);
        const state = bloomed ? window.t('grammar.clearedFlawless')
            : done ? window.t('grammar.cleared') : '';
        tile.innerHTML = `<span class="gc-tri-n">${shown}</span>`
            + `<span class="sr-only">, ${escapeHtml(window.tf('grammar.bandLevel', { band: bandLabel(activeBand), n: k + 1 }))}`
            + `${state ? ', ' + escapeHtml(state) : ''}</span>`;

        if (levelObj) {
            tile.addEventListener('click', () => {
                // The same tile does two different things, so it makes two different sounds:
                // the first press moves the focus, the second commits to the level.
                if (focusedLevel === levelNum) { Sfx.chunk(); openLevel(band.track, levelNum); return; }
                Sfx.press();
                focusedLevel = levelNum;
                // A re-pick: the ten are already on screen, so they must not rise in again.
                container.classList.add('gc-settled');
                renderLevelGrid();
                swapLevelRecord();
                // The grid was rebuilt under the pressed tile; hand the keyboard its replacement.
                container.querySelector('.gc-tri.focus').focus({ preventScroll: true });
                revealLevelRecord();
            });
        } else {
            tile.disabled = true;
        }
        if (levelNum === focusedLevel) tile.classList.add('focus');
        slot.appendChild(tile);
        // aria-hidden: the tile's own label already says which state it is in, so the drawing
        // would only repeat it.
        if (done) {
            slot.insertAdjacentHTML('beforeend',
                markSvg(bloomed ? 'bloom' : 'sprout', 'gc-mark gc-mark-' + (bloomed ? 'bloom' : 'sprout')));
        }
        container.appendChild(slot);
    }
}

function renderLevelRecord() {
    const host = document.getElementById('gc-level-record');
    if (!host) return;
    const band = BANDS[activeBand];
    if (focusedLevel === null) focusedLevel = band.from;
    const k = focusedLevel - band.from;
    const progress = progressCache[`${band.track}:${focusedLevel}`];
    const done = !!(progress && progress.completed);
    const dash = '&mdash;';
    // An upside-down triangle: what is widest goes first, and the point is the Start button. The
    // note has no width left inside, so it sits under the point. "10 levels" is not printed -- the
    // ten tiles beside it say so.
    host.innerHTML = `
        <div class="gc-rec-tri">
            <span class="gc-rec-bg" aria-hidden="true"></span>
            <p class="gc-rec-head"><span class="gc-rec-n">${String(k + 1).padStart(2, '0')}</span>
                <span class="gc-rec-band">${escapeHtml(bandLabel(activeBand))} &middot; ${escapeHtml(window.t(band.note))}</span></p>
            <div class="gc-rec-stats">
                <span class="gc-rec-stat"><span class="k">${escapeHtml(window.t('stat.bestTime'))}</span>
                    <span class="v">${done && progress.best_time_seconds != null ? formatTime(progress.best_time_seconds) : dash}</span></span>
                <span class="gc-rec-stat"><span class="k">${escapeHtml(window.t('stat.mistakes'))}</span>
                    <span class="v">${done && progress.best_mistakes != null ? String(progress.best_mistakes) : dash}</span></span>
            </div>
            ${markSteps(done, done && isFlawless(band.track, focusedLevel))}
            <button type="button" class="gc-rec-cta"><span>${escapeHtml(window.t('game.startMatch'))}</span></button>
        </div>
        <p class="gc-rec-note">${escapeHtml(window.t(done ? 'grammar.recDone' : 'grammar.recNew'))}</p>
    `;
    host.querySelector('.gc-rec-cta').addEventListener('click', () => { Sfx.chunk(); openLevel(band.track, focusedLevel); });
}

// On a phone the record sits UNDER the ten tiles, so a pick changed a triangle below the fold and
// the Start button was never seen. Bring it up under the masthead when it is not already on screen.
function revealLevelRecord() {
    const host = document.getElementById('gc-level-record');
    const grid = document.getElementById('gc-level-grid');
    if (!host || !grid) return;
    const r = host.getBoundingClientRect();
    if (r.top < grid.getBoundingClientRect().bottom - 1) return;  // side by side: nothing to bring up
    const cta = host.querySelector('.gc-rec-cta');
    const foot = window.innerHeight - (parseFloat(getComputedStyle(document.body).paddingBottom) || 0);
    if (cta && cta.getBoundingClientRect().bottom <= foot) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mast = document.querySelector('.site-header-wrap > .header');
    const top = r.top + window.scrollY - (mast ? mast.getBoundingClientRect().bottom : 0) - 8;
    window.scrollTo({ top: Math.max(0, top), behavior: still ? 'instant' : 'smooth' });
}

// A pick inside the open band. The triangle stays where it is; only what it says changes, so the
// old rows are kept as an inert ghost over the new ones and the two cross-fade -- the old text
// leaves as the new arrives, instead of the whole triangle blinking out and fading back in.
function swapLevelRecord() {
    const host = document.getElementById('gc-level-record');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    host.querySelectorAll('.gc-rec-ghost').forEach(g => g.remove());
    const old = still ? [] : [...host.children].map(el => {
        const g = el.cloneNode(true);
        g.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
        g.classList.add('gc-rec-ghost');
        g.setAttribute('aria-hidden', 'true');
        g.inert = true;
        g.style.top = el.offsetTop + 'px';
        g.style.left = el.offsetLeft + 'px';
        g.style.width = el.offsetWidth + 'px';
        return g;
    });
    host.classList.add('gc-settled');
    renderLevelRecord();
    if (still) return;
    old.forEach(g => {
        host.appendChild(g);
        g.querySelector('.gc-rec-bg')?.remove();
        const a = g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-in', fill: 'forwards' });
        a.onfinish = () => g.remove();
    });
    [...host.children].filter(el => !el.classList.contains('gc-rec-ghost')).forEach(el => {
        const parts = el.classList.contains('gc-rec-tri') ? el.querySelectorAll(':scope > :not(.gc-rec-bg)') : [el];
        parts.forEach(p => p.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }));
    });
}

function renderLevelSelect() {
    if (focusedLevel === null
        || bandOf(BANDS[activeBand].track, focusedLevel) !== activeBand) {
        focusedLevel = BANDS[activeBand].from;
    }
    // The class and the guest hint first: both move the row the pyramid is measured against.
    document.getElementById('gc-select-section').classList.toggle('is-gate', !bandOpen);
    document.getElementById('gc-level-grid').classList.remove('gc-settled');
    document.getElementById('gc-level-record').classList.remove('gc-settled');
    const guestHint = document.getElementById('gc-guest-hint');
    // Not showEl: that one scrolls to the top, and this runs on every re-render.
    guestHint.classList.toggle('hidden', !!window.getCurrentSession());
    // The h1 names the step, as Phonetics' stage dial does ("N3 · Дунд шат"): the pyramid's own
    // instruction on the gate, the band's name and range once one is open. The key comes off
    // while a band is open, or i18n.js would write the gate's instruction back on a language
    // switch; this function runs on that switch and says the band again.
    const title = document.getElementById('gc-pick-title');
    if (bandOpen) {
        title.removeAttribute('data-i18n');
        title.textContent = `${bandLabel(activeBand)} · ${window.t(BANDS[activeBand].note)}`;
    } else {
        title.setAttribute('data-i18n', 'grammar.pickBandTitle');
        title.textContent = window.t('grammar.pickBandTitle');
    }
    if (bandOpen) {
        renderLevelGrid();
        renderLevelRecord();
    } else {
        // Nothing of a band is drawn until one is picked.
        document.getElementById('gc-level-grid').innerHTML = '';
        document.getElementById('gc-level-record').innerHTML = '';
        renderDiffTabs();
    }
}

// ---------------------------------------------------------------------------
// Match flow
// ---------------------------------------------------------------------------
function openLevel(track, levelNum) {
    const levelObj = getLevelData(track, levelNum);
    if (!levelObj) return;
    currentTrack = track;
    currentLevel = levelObj;
    currentSentenceIndex = 0;
    matchStarted = false;
    tileLocked = false;
    mistakeCount = 0;
    clearedCount = 0;
    timeRemaining = MATCH_DURATION;

    document.getElementById('gc-cleared-list').innerHTML = `<p class="gc-cleared-empty">${escapeHtml(window.t('grammar.clearedEmptyHint'))}</p>`;
    levelLabel = () => window.tf('grammar.bandLevel',
        { band: bandLabel(bandOf(track, levelNum)), n: levelNum - BANDS[bandOf(track, levelNum)].from + 1 });
    document.getElementById('gc-level-label').textContent = levelLabel();
    updateTopStats();
    renderTimerDisplay();
    renderSentence(0);

    hideEl(document.getElementById('gc-select-section'));
    showEl(document.getElementById('gc-match-section'));

    document.getElementById('gc-start-modal-title').textContent = window.tf('grammar.bandLevel',
        { band: bandLabel(bandOf(track, levelNum)), n: levelNum - BANDS[bandOf(track, levelNum)].from + 1 });
    showEl(document.getElementById('gc-start-modal'));
}

// ---------------------------------------------------------------------------
// Weak-point review: grammar.html?review=1
//
// Builds a level out of the grammar points this learner actually gets wrong, instead of a fixed
// one. word_stats files every Grammar Connect attempt under grammarKey() -- the grammar point the
// sentence teaches -- so one row covers every sentence drilling that point (ざるをえない is 13 of
// them), which is what makes "the points you miss" a meaningful list rather than a pile of
// individual sentences. Due words lead, then the most-missed, the same order Word Match's review
// uses; one sentence per point first, so a ten-sentence review covers ten weaknesses rather than
// ten sentences of the same one.
const GRAMMAR_REVIEW_MIN = 4;

// The grammar point a sentence drills, as word_stats should key it.
//
// `newCore` names the pool's citation form when `new` is conjugated away from it. 41 of the 400
// sentences have no `newCore` at all, and NOT because the data is missing: in those the answer
// IS the plain form -- 話せます against ことができる, 読んでください against てみる, とても重いです
// against すぎる -- so the grammar point under test is the one on the OTHER side, `oldCore`.
// Falling straight through to `s.new` there filed a row under a conjugated, furigana-laden
// sentence fragment, which sentencesByCore() could never match (it indexes citation forms), so
// those rows were unreachable by review AND unreadable on the dashboard.
// 28 sentences still have neither core and fall through to the sentence text (listed in plain
// Japanese, not markup). They are vocabulary swaps -- 上回る/超える, 一蹴/却下 -- with no grammar
// point on either side to file under; the nine that did test one got their oldCore 2026-12-19.
function grammarKey(s) {
    return s.newCore || s.oldCore || s.new;
}

function sentencesByCore() {
    const byCore = new Map();
    TRACKS.forEach(track => (GRAMMAR_LEVELS[track] || []).forEach(lv => lv.sentences.forEach(s => {
        // Indexed by the SAME expression the attempt is filed under, or a row keyed by oldCore
        // would be written and then never found again.
        const core = grammarKey(s);
        if (!core) return;
        if (!byCore.has(core)) byCore.set(core, []);
        byCore.get(core).push(s);
    })));
    return byCore;
}

async function startGrammarReview(session) {
    const now = new Date().toISOString();
    const base = () => sb.from('word_stats').select('word, misses, due_at')
        .eq('user_id', session.user.id).eq('source', 'grammar').gt('misses', 0);
    const [dueRes, missedRes] = await Promise.all([
        base().lte('due_at', now).order('due_at', { ascending: true }).limit(40),
        base().order('misses', { ascending: false }).limit(40),
    ]);
    if (missedRes.error || !missedRes.data) return false;

    const byCore = sentencesByCore();
    const cores = [];
    for (const row of (dueRes.error ? [] : dueRes.data || []).concat(missedRes.data)) {
        if (!cores.includes(row.word) && byCore.has(row.word)) cores.push(row.word);
    }
    if (!cores.length) return false;

    // one per point first, then round again to fill the level
    const picked = [];
    const used = new Set();
    for (let pass = 0; picked.length < SENTENCES_PER_LEVEL && pass < 4; pass++) {
        for (const core of cores) {
            if (picked.length >= SENTENCES_PER_LEVEL) break;
            const next = byCore.get(core).find(s => !used.has(s));
            if (next) { used.add(next); picked.push(next); }
        }
    }
    if (picked.length < GRAMMAR_REVIEW_MIN) return false;

    openReviewLevel(shuffleArray(picked));
    return true;
}

// Mirrors openLevel for a level that exists only in memory. currentLevel.review is what keeps it
// out of grammar_progress: that table's level column is constrained to 1-20 and a review belongs to
// no level, so finishing one shows the result without recording a completion.
function openReviewLevel(sentences) {
    currentTrack = 'advanced';          // tile colouring only; a review belongs to no track
    currentLevel = { level: 0, review: true, sentences };
    currentSentenceIndex = 0;
    matchStarted = false;
    tileLocked = false;
    mistakeCount = 0;
    clearedCount = 0;
    timeRemaining = MATCH_DURATION;

    document.getElementById('gc-cleared-list').innerHTML = `<p class="gc-cleared-empty">${escapeHtml(window.t('grammar.clearedEmptyHint'))}</p>`;
    levelLabel = () => window.t('grammar.reviewTitle');
    document.getElementById('gc-level-label').textContent = levelLabel();
    updateTopStats();
    renderTimerDisplay();
    renderSentence(0);

    hideEl(document.getElementById('gc-select-section'));
    showEl(document.getElementById('gc-match-section'));
    document.getElementById('gc-start-modal-title').textContent = window.t('grammar.reviewTitle');
    showEl(document.getElementById('gc-start-modal'));
}

function backToLevels() {
    stopTimer();
    hideEl(document.getElementById('gc-match-section'));
    showEl(document.getElementById('gc-select-section'));
    // Back from a level is back to the band it belongs to. A review belongs to none, so it
    // returns to wherever the select was left.
    if (currentLevel && !currentLevel.review) {
        activeBand = bandOf(currentTrack, currentLevel.level);
        activeTrack = currentTrack;
        focusedLevel = currentLevel.level;
        bandOpen = true;
    }
    renderLevelSelect();
}

function startTimer() {
    stopTimer();
    startTime = Date.now();
    timerInterval = window.setInterval(tick, 1000);
}

function stopTimer() {
    if (timerInterval) { window.clearInterval(timerInterval); timerInterval = null; }
}

function tick() {
    elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
    timeRemaining -= 1;
    if (timeRemaining <= 0) {
        timeRemaining = 0;
        renderTimerDisplay();
        timeUp();
        return;
    }
    renderTimerDisplay();
}

function renderTimerDisplay() {
    const el = document.getElementById('gc-timer');
    el.textContent = formatTime(timeRemaining);
    el.closest('.gc-stat-timer').classList.toggle('low-time', timeRemaining <= LOW_TIME_THRESHOLD);
}

function updateTopStats() {
    document.getElementById('gc-cleared-count').textContent = `${clearedCount}/${SENTENCES_PER_LEVEL}`;
    document.getElementById('gc-mistake-count').textContent = mistakeCount;
}

function renderProgressDots() {
    const wrap = document.getElementById('gc-progress-dots');
    wrap.innerHTML = '';
    for (let i = 0; i < SENTENCES_PER_LEVEL; i++) {
        const span = document.createElement('span');
        if (i < currentSentenceIndex) span.className = 'done';
        else if (i === currentSentenceIndex) span.className = 'now';
        wrap.appendChild(span);
    }
}

function renderSentence(index) {
    const s = currentLevel.sentences[index];
    document.getElementById('gc-sentence-jp').innerHTML =
        s.prefix + `<span class="gc-old-grammar" id="gc-old-grammar">${s.old}</span>` + s.suffix;
    document.getElementById('gc-tile-hint').textContent = window.t('grammar.tileHint');
    renderProgressDots();
    renderTileBank(s);
}

// Distractors used to come from GRAMMAR_POOLS -- bare grammar points like そう and から. But 55%
// of the answers are inflected surface forms carrying kanji (話せます, 吸わないでください), and not one
// of the 132 pool entries has a kanji in it. That made the answer the only tile that could even
// grammatically follow the sentence: on 日本語を[話すことができます]。you were choosing between 話せます
// and そう/よう/みたい/らしい, so picking the one with a kanji won without reading the question.
//
// Distractors are drawn from other sentences' surface forms instead, so every tile is a phrase of
// the same kind, and scored to match the answer's shape. GRAMMAR_POOLS is left in grammar-data.js
// as the top-up when a track runs short, and because it is the right source if the tiles are ever
// flipped to bare grammar points.
const SURFACE_FORMS = {};
const KANJI_RE = /[一-龯]/;

// Rendered length, ignoring the furigana markup: <ruby>話<rt>はな</rt></ruby>せます is 3 characters
// on screen, not 30.
function plainLength(text) {
    return text.replace(/<rp>.*?<\/rp>/g, '').replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]*>/g, '').length;
}

function buildSurfaceIndex() {
    Object.keys(GRAMMAR_LEVELS).forEach(track => {
        const seen = new Set();
        SURFACE_FORMS[track] = [];
        GRAMMAR_LEVELS[track].forEach(lv => lv.sentences.forEach(sn => {
            // `old` counts too: it is the phrase the sentence is being changed *from*, so it is
            // just as real a surface form as the answer.
            [[sn.new, sn.newCore], [sn.old, sn.oldCore]].forEach(([text, core]) => {
                if (!text || seen.has(text)) return;
                seen.add(text);
                SURFACE_FORMS[track].push({ text, core: core || null, kanji: KANJI_RE.test(text), len: plainLength(text) });
            });
        }));
    });
}
buildSurfaceIndex();

function buildTileOptions(s) {
    const exclude = new Set([s.new, s.newCore, s.old, s.oldCore].filter(Boolean));
    // A distractor expressing the same grammar point as the answer is not a wrong answer, it is
    // an unfair one, so same-core candidates are dropped rather than scored down.
    const sameCore = new Set([s.newCore, s.oldCore].filter(Boolean));
    const wantKanji = KANJI_RE.test(s.new);
    const wantLen = plainLength(s.new);

    const candidates = (SURFACE_FORMS[currentTrack] || []).filter(c =>
        !exclude.has(c.text) && !(c.core && sameCore.has(c.core)));

    // Shape first, then similar length, plus enough noise that a sentence does not always show
    // the same three tiles.
    const distractors = candidates
        .map(c => ({ text: c.text, score: (c.kanji === wantKanji ? 3 : 0) - Math.abs(c.len - wantLen) * 0.25 + Math.random() * 1.5 }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map(c => c.text);

    // Top up from the bare pool only if a track somehow cannot field three, so a question never
    // renders with fewer tiles than the player expects.
    if (distractors.length < 3) {
        const spare = shuffleArray(GRAMMAR_POOLS[currentTrack].filter(g => !exclude.has(g) && !distractors.includes(g)));
        distractors.push(...spare.slice(0, 3 - distractors.length));
    }
    return shuffleArray([s.new, ...distractors]);
}

function renderTileBank(s) {
    const bank = document.getElementById('gc-tile-bank');
    bank.innerHTML = '';
    tileLocked = false;
    buildTileOptions(s).forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'gc-tile';
        // innerHTML, not textContent: GRAMMAR_POOLS distractors are always plain kana (safe either
        // way), but a sentence's own `new` answer can be a full kanji phrase with <ruby> furigana
        // markup (e.g. 断罪することなくして...) that needs to render, not show as literal tags.
        // The A-E key is aria-hidden so the button's accessible name stays the answer alone --
        // it is a position marker for the eye, not part of what is being chosen.
        btn.innerHTML = '<span class="gc-tile-key" aria-hidden="true">'
            + String.fromCharCode(65 + i) + '</span><span class="gc-tile-text">' + opt + '</span>';
        btn.addEventListener('click', () => onTileClick(btn, opt, s));
        bank.appendChild(btn);
    });
}

function onTileClick(btn, opt, s) {
    if (tileLocked) return;
    // A struck-out tile is dimmed and takes no pointer, but a keyboard could still press it --
    // and each press cost another 10s and filed another mistake. So could a second tap during
    // its shake. aria-disabled rather than disabled, which would throw focus to the page.
    if (btn.getAttribute('aria-disabled') === 'true') return;
    if (opt === s.new) {
        tileLocked = true;
        // The page already draws a hanko stamp ring at the tapped tile; this is that stamp's
        // sound, fired with it rather than after it so the two are one event.
        Sfx.stamp();
        btn.classList.add('gc-tile-correct');
        document.querySelectorAll('#gc-tile-bank .gc-tile').forEach(t => {
            if (t !== btn) t.classList.add('gc-tile-disabled');
        });

        // Hanko-stamp ring right at the tapped tile -- "your answer just got stamped approved" --
        // then, once the underlined text actually morphs, a sparkle burst there too, so the
        // effect visibly travels from where you tapped to where the sentence actually changed.
        const tileC = gcCenterOf(btn);
        gcFx.spawnRing(tileC.x, tileC.y, { shape: 'stamp', r0: 4, r1: 46, width: 3, color: gcRgb('var(--k-accent)'), life: 0.45 });
        gcFloatText(tileC.x, tileC.y - 20, '+' + TIME_BONUS_PER_SENTENCE + 's');

        const og = document.getElementById('gc-old-grammar');
        // The underlined grammar is about to be rewritten in place -- a short pencil stroke,
        // delayed to land with the swap rather than with the tap that caused it.
        window.setTimeout(() => Sfx.pencil(), 160);
        og.classList.add('swapping');
        window.setTimeout(() => {
            og.innerHTML = s.new;
            const wordC = gcCenterOf(og);
            gcFx.spawnSparkle(wordC.x, wordC.y, { count: 12, color: gcRgb('var(--k-lv4)'), size: 10, spread: 36, life: 0.6 });
        }, 180);

        if (window.recordWordAttempt) {
            window.recordWordAttempt({ source: 'grammar', word: grammarKey(s), correct: true });
        }
        clearedCount++;
        timeRemaining += TIME_BONUS_PER_SENTENCE;
        renderTimerDisplay();
        updateTopStats();
        addClearedItem(s);

        // The level's last sentence gets a bigger multi-color finale burst on top of its
        // ordinary stamp+sparkle, timed to actually be visible during the 900ms pause below --
        // finishLevel() itself shows the result modal immediately, which would cover the match
        // section before a burst spawned there ever got to play.
        if (currentSentenceIndex >= currentLevel.sentences.length - 1) {
            const cardC = gcCenterOf(document.querySelector('.gc-sentence-card'));
            gcFx.spawnBurst(cardC.x, cardC.y, { count: 50, speed: 240, life: 1.1, lift: 40, gravity: 380, grain: 2.4, colors: [gcRgb('var(--k-accent)'), gcRgb('var(--k-seal)'), gcRgb('var(--k-lv4)')] });
        }

        window.setTimeout(() => advanceSentence(), 900);
    } else {
        // The grammar point is the item being learned; the tile tapped is what it was confused
        // with. Cores where they exist, since 「そう」 is a more useful thing to count than
        // 「降るそうです」. `opt` is a tile's display text and carries furigana;
        // recordWordAttempt strips it, because word_stats holds keys and not markup.
        Sfx.tapTwice();
        if (window.recordWordAttempt) {
            window.recordWordAttempt({ source: 'grammar', word: grammarKey(s), correct: false, confusedWith: opt });
        }
        mistakeCount++;
        timeRemaining = Math.max(0, timeRemaining - TIME_PENALTY_PER_MISTAKE);
        renderTimerDisplay();
        updateTopStats();

        // Embers falling from the tapped tile -- the wrong-tap family's own signature, distinct
        // from the correct tap's upward stamp+sparkle by falling instead of rising.
        const tileC = gcCenterOf(btn);
        gcFx.spawnDust(tileC.x, tileC.y - 10, { count: 12, colors: [gcRgb('var(--k-ink)'), gcRgb('var(--k-control)')], spread: 28, speed: 55, life: 0.6 });
        gcFloatText(tileC.x, tileC.y - 20, '-' + TIME_PENALTY_PER_MISTAKE + 's', true);

        btn.classList.add('gc-tile-wrong');
        btn.setAttribute('aria-disabled', 'true');
        window.setTimeout(() => {
            btn.classList.remove('gc-tile-wrong');
            btn.classList.add('gc-tile-disabled');
        }, 350);

        if (timeRemaining <= 0) window.setTimeout(() => timeUp(), 400);
    }
}

function clearedText(s) {
    const mn = window.siteLang() === 'mn';
    return {
        tr: (mn && s.translationMn) ? s.translationMn : s.translation,
        why: (mn && s.explanationMn) ? s.explanationMn : s.explanation,
    };
}

function addClearedItem(s) {
    const list = document.getElementById('gc-cleared-list');
    const empty = list.querySelector('.gc-cleared-empty');
    if (empty) empty.remove();
    const item = document.createElement('div');
    item.className = 'gc-cleared-item';
    const { tr: translationText, why: explanationText } = clearedText(s);
    item.gcSentence = s;
    // The translation is a BUTTON, not a <p>: pressing it opens the explanation, so it has to
    // be reachable by keyboard and say whether it is open. The explanation starts hidden -- it
    // is the reason behind an answer you have already got right, which is worth reading when
    // you choose to rather than every time.
    item.innerHTML = `
        <div class="swap-line"><span class="old">${s.old}</span><span class="arrow">&rarr;</span><span class="new">${s.new}</span></div>
        <button class="en" type="button" aria-expanded="false">&ldquo;${escapeHtml(translationText)}&rdquo;</button>
        <p class="why" hidden>${escapeHtml(explanationText)}</p>
    `;
    const toggle = item.querySelector('.en');
    const why = item.querySelector('.why');
    toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!open));
        why.hidden = open;
    });
    // Newest first: prepend and scroll back to the top, or the row just added sits off-screen
    // under everything that came before it.
    list.prepend(item);
    list.scrollTop = 0;
}

function advanceSentence() {
    currentSentenceIndex++;
    if (currentSentenceIndex >= currentLevel.sentences.length) {
        finishLevel();
    } else {
        renderSentence(currentSentenceIndex);
    }
}

function finishLevel() {
    stopTimer();
    const result = { track: currentTrack, level: currentLevel.level, timeSeconds: elapsedSeconds, mistakes: mistakeCount };
    // Only on a real finish -- running the clock out takes the other path and earns nothing.
    rememberCleared(currentTrack, currentLevel.level);
    if (mistakeCount === 0) rememberFlawless(currentTrack, currentLevel.level);
    showResultModal(result, true);
    // The select reads progressCache, so without this a guest's clear showed no mark until a
    // reload. After the result pop-up, which needs the record as it stood before this run.
    const key = `${currentTrack}:${currentLevel.level}`;
    if (!currentLevel.review && !progressCache[key]) {
        progressCache[key] = { track: currentTrack, level: currentLevel.level, completed: true,
                               best_time_seconds: null, best_mistakes: null, local: true };
    }

    // A review is not a level: grammar_progress.level is constrained to 1-20, and there is no
    // completion to record. The attempts themselves were already filed by word-stats.js, which is
    // what moves each point along its review schedule.
    if (currentLevel.review) return;

    const session = window.getCurrentSession();
    if (session) {
        lastResult = null;
        saveProgress(session, result);
    } else {
        lastResult = result;
        showEl(document.getElementById('gc-result-login-btn'));
    }
}

function timeUp() {
    stopTimer();
    const result = { track: currentTrack, level: currentLevel.level, timeSeconds: elapsedSeconds, mistakes: mistakeCount };
    showResultModal(result, false);
}

// won=true: cleared all 10 sentences. won=false: the clock ran out first -- an honest failure
// state. No progress is ever saved on a timeout, matching Word Match's rule that best_time/
// best_mistakes are only meaningful for an actual clear.
function showResultModal(result, won) {
    document.getElementById('gc-result-title').textContent = won ? window.t('game.levelComplete') : window.t('game.timesUp');
    document.getElementById('gc-result-time').textContent = formatTime(result.timeSeconds);
    document.getElementById('gc-result-mistakes').textContent = result.mistakes;

    const prevBest = progressCache[`${result.track}:${result.level}`];
    if (won) {
        // Cleared before with nothing recorded (as a guest) has no previous best to print.
        document.getElementById('gc-result-best').textContent = (prevBest && prevBest.completed)
            ? prevBest.best_time_seconds == null ? '' : window.tf('grammar.previousBestMistakes', { time: formatTime(prevBest.best_time_seconds), mistakes: prevBest.best_mistakes })
            : window.t('game.firstClear');
    } else {
        document.getElementById('gc-result-best').textContent =
            window.tf('grammar.clearedBeforeTimeOut', { n: clearedCount, total: SENTENCES_PER_LEVEL });
    }

    const nextLevelObj = won ? getLevelData(result.track, result.level + 1) : null;
    resultPrimaryTarget = nextLevelObj ? { track: result.track, levelObj: nextLevelObj } : null;
    document.getElementById('gc-result-replay-btn').textContent = resultPrimaryTarget ? window.t('game.nextLevel') : window.t('game.playAgain');

    hideEl(document.getElementById('gc-result-login-btn'));
    hideEl(document.getElementById('gc-result-save-status'));
    showEl(document.getElementById('gc-result-modal'));
}

// ---------------------------------------------------------------------------
// Progress: load on auth change, save on level completion
// ---------------------------------------------------------------------------
async function loadProgress() {
    const session = window.getCurrentSession();
    progressCache = {};
    if (session) {
        const { data, error } = await sb.from('grammar_progress').select('*').eq('user_id', session.user.id);
        if (!error && data) {
            data.forEach(row => {
                progressCache[`${row.track}:${row.level}`] = row;
                // A union, never a subtraction: the account can only ever ADD a mark to this
                // device, exactly as user_settings does with the tours.
                if (row.flawless) rememberFlawless(row.track, row.level);
                if (row.completed) rememberCleared(row.track, row.level);
            });
        }
    }

    // Then this device's own clears, for any level the account did not already answer for --
    // which is every level when nobody is signed in. A local row carries NO TIMES, and the
    // record panel has to answer for that: `done` alone used to be enough to print the stats,
    // which rendered a literal "null" under Mistakes and 00:00 under Best time. Both cells now
    // fall back to the dash, which is the honest reading of "cleared, nothing recorded".
    Object.keys(gcCleared).forEach(key => {
        if (progressCache[key]) return;
        const [track, lvl] = key.split(':');
        progressCache[key] = { track: track, level: Number(lvl), completed: true,
                               best_time_seconds: null, best_mistakes: null, local: true };
    });

    renderLevelSelect();
}

async function saveProgress(session, result) {
    const statusEl = document.getElementById('gc-result-save-status');
    const key = `${result.track}:${result.level}`;
    const existing = progressCache[key];
    // A clear with no time (this device's guest clear) is always beaten: `n < null` is false, so it
    // used to win and write null over the run that had just been timed.
    const isBetter = !existing || !existing.completed || existing.best_time_seconds == null
        || result.timeSeconds < existing.best_time_seconds;

    const row = {
        user_id: session.user.id,
        track: result.track,
        level: result.level,
        completed: true,
        best_time_seconds: isBetter ? result.timeSeconds : existing.best_time_seconds,
        best_mistakes: isBetter ? result.mistakes : existing.best_mistakes,
        updated_at: new Date().toISOString(),
    };

    // Only ever true. `||` not `=`, so a sloppy replay cannot clear a mark already earned.
    if (gcFlawlessColumn) row.flawless = isFlawless(result.track, result.level);

    let { error } = await sb.from('grammar_progress').upsert(row, { onConflict: 'user_id,track,level' });
    if (error && gcFlawlessColumn && /flawless|column/i.test(error.message || '')) {
        // Migration 012 has not been applied to this project. An upsert naming a column
        // PostgREST does not know fails the WHOLE row, so a cosmetic flower would otherwise
        // take the player's level progress with it. Drop it, retry, stop trying this session --
        // the mark still lives in localStorage.
        gcFlawlessColumn = false;
        delete row.flawless;
        ({ error } = await sb.from('grammar_progress').upsert(row, { onConflict: 'user_id,track,level' }));
    }
    if (!error) {
        progressCache[key] = row;
        statusEl.textContent = isBetter ? window.t('game.newBestSaved') : window.t('game.resultSaved');
        showEl(statusEl);
    }
}

// (The decorative star field and the moon were removed with the night-sky photograph they sat
// over. They were drawn elements rather than images, so nothing about them showed up in a check
// for photo requests -- the moon in particular read as a sun behind the volume toggle.)

// This page ships no music and no photographs: the background photographs, and their credit
// section, were removed on 2026-10-24 when the page's ground became a plain wash, and the
// background music on 2026-12-24.

// ---------------------------------------------------------------------------
// Wiring
// ---------------------------------------------------------------------------
// See game.js's identical comment: data-i18n only covers text set once at parse time, so a
// language switch needs these re-run to refresh JS-rendered dynamic text immediately.
document.addEventListener('sitelangchange', () => {
    if (!document.getElementById('gc-select-section').classList.contains('hidden')) renderLevelSelect();
    syncSoundButtons(grammarLevel());
    if (document.getElementById('gc-match-section').classList.contains('hidden')) return;
    // The board is rewritten where it stands: label, hint, and each cleared row's translation
    // and explanation, open or closed as they were.
    if (levelLabel) {
        document.getElementById('gc-level-label').textContent = levelLabel();
        document.getElementById('gc-start-modal-title').textContent = levelLabel();
    }
    document.getElementById('gc-tile-hint').textContent = window.t('grammar.tileHint');
    const empty = document.querySelector('#gc-cleared-list .gc-cleared-empty');
    if (empty) empty.textContent = window.t('grammar.clearedEmptyHint');
    document.querySelectorAll('#gc-cleared-list .gc-cleared-item').forEach(item => {
        if (!item.gcSentence) return;
        const { tr, why } = clearedText(item.gcSentence);
        item.querySelector('.en').textContent = '\u201c' + tr + '\u201d';
        item.querySelector('.why').textContent = why;
    });
});

// The gate and the trail are sized from the window, so they have to be re-sized when it changes.
// Only while the level select is actually up: re-rendering it mid-match would be wasted work, and
// rotating a phone during a match must not disturb the board.
let gcSelectResize = null;
window.addEventListener('resize', () => {
    if (document.getElementById('gc-select-section').classList.contains('hidden')) return;
    window.clearTimeout(gcSelectResize);
    // Only the pyramid is sized from the window; the levels are CSS's. Re-rendering those on a
    // phone's every address-bar resize would replay their entrance.
    gcSelectResize = window.setTimeout(() => { if (!bandOpen) renderDiffTabs(); }, 120);
});

document.getElementById('gc-back-btn').addEventListener('click', backToLevels);
document.getElementById('gc-band-back').addEventListener('click', closeBand);

const GC_VOL_LABELS = ['grammar.volMute', 'grammar.volLow', 'grammar.volMedium', 'grammar.volFull'];
function syncSoundButtons(level) {
    [
        document.getElementById('gc-sound-toggle'),
        document.getElementById('gc-board-sound-toggle'),
    ].forEach((btn) => {
        if (!btn) return;
        btn.dataset.vol = String(level);
        btn.classList.toggle('on', level > 0);
        const label = window.t(GC_VOL_LABELS[level]);
        btn.title = label;
        btn.setAttribute('aria-label', label);
    });
}
document.getElementById('gc-sound-toggle').addEventListener('click', () => syncSoundButtons(cycleGrammarSound()));
document.getElementById('gc-board-sound-toggle').addEventListener('click', () => syncSoundButtons(cycleGrammarSound()));
syncSoundButtons(grammarLevel());
document.addEventListener('audioprefchange', e => { if ((e.detail || {}).tool === 'grammar') syncSoundButtons(grammarLevel()); });

document.getElementById('gc-start-modal-btn').addEventListener('click', () => {
    Sfx.page();
    hideEl(document.getElementById('gc-start-modal'));
    matchStarted = true;
    startTimer();
});
document.getElementById('gc-start-modal-back-btn').addEventListener('click', () => {
    hideEl(document.getElementById('gc-start-modal'));
    backToLevels();
});

document.getElementById('gc-result-modal-close').addEventListener('click', () => hideEl(document.getElementById('gc-result-modal')));
document.getElementById('gc-result-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) hideEl(document.getElementById('gc-result-modal'));
});
document.getElementById('gc-result-replay-btn').addEventListener('click', () => {
    hideEl(document.getElementById('gc-result-modal'));
    if (currentLevel && currentLevel.review) {
        const session = window.getCurrentSession();
        if (session) startGrammarReview(session); else backToLevels();
    } else if (resultPrimaryTarget) {
        openLevel(resultPrimaryTarget.track, resultPrimaryTarget.levelObj.level);
    } else {
        openLevel(currentTrack, currentLevel.level);
    }
});
document.getElementById('gc-result-levels-btn').addEventListener('click', () => {
    hideEl(document.getElementById('gc-result-modal'));
    backToLevels();
});
document.getElementById('gc-result-login-btn').addEventListener('click', () => window.openAuthModal());

window.onAuthChange(async (session) => {
    await loadProgress();
    if (session && lastResult) {
        await saveProgress(session, lastResult);
        lastResult = null;
        hideEl(document.getElementById('gc-result-login-btn'));
    }
});

// Deep link support: grammar.html?track=foundation / ?track=advanced pre-selects that track's
// tab on the level-select screen. The link has made the choice, so it skips the pyramid.
const gcParams = new URLSearchParams(window.location.search);
const requestedTrack = gcParams.get('track');
if (requestedTrack === 'foundation' || requestedTrack === 'advanced') {
    activeTrack = requestedTrack;
    // A track is now two bands; the link lands on the first of them.
    activeBand = bandOf(requestedTrack, 1);
    bandOpen = true;
    gateArrived = true;
    focusedLevel = BANDS[activeBand].from;
}
// grammar.html?review=1 -- needs a session and a round trip, so the level select stays up until the
// board is ready; with nothing to review the learner simply lands on the level select.
if (gcParams.get('review') === '1') {
    let started = false;
    window.onAuthChange((session) => {
        if (!session || started) return;
        started = true;
        startGrammarReview(session);
    });
}

// A section shown with showEl starts at the top of the page (see showEl in auth-shared.js);
// this stops the browser restoring an old offset over that on a reload or a Back.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

// An AudioContext constructed outside a gesture comes back suspended and stays silent for the
// session, so the first pointerdown anywhere on the page is what starts it. once:true -- after
// that it is running and the listener has nothing left to do.
document.addEventListener('pointerdown', () => Sfx.wake(), { once: true });
