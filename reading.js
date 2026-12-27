// Dokkai Reader — karaoke-style read-along across three stages (Basic N5–N4, Intermediate
// N3–N2, Advanced N1; 2026-12-26). Live speech recognition (Web Speech API,
// continuous + interim results) advances a highlight cursor through the passage whenever
// the recognized speech contains the current word's written form or reading. Any reasonable
// pronunciation is accepted since we're matching against ASR's own best-guess transcript,
// not scoring pronunciation quality. Pausing 3s on a word shows its reading + meaning.
// Completing a text advances to the next; completing every text in a level unlocks the
// next level in that stage. Progress is saved per (stage, text): reading_progress.track holds
// the stage id. No text is in two stages.
//
// Depends on auth-shared.js (window.supabaseClient, window.getCurrentSession(),
// window.onAuthChange, the global showEl/hideEl helpers) and reading-texts.js
// (READING_TRACKS — three stages of 12 levels, 3 texts each) having already run. The code
// still calls a stage a "track".

// Aliased as `sb`, not `supabaseClient` — see the note in supabase-app.js about why
// reusing that identifier across <script> tags would throw a SyntaxError.
const sb = window.supabaseClient;

// Track titles live in i18n (keyed by track.id) rather than reading-texts.js, matching how
// other page chrome is translated. The data file's own `title` field stays English-only and
// is used only as a fallback if a track.id somehow has no matching i18n key.
const TRACK_TITLE_KEY = { n5n4: 'reading.trackBasic', n3n2: 'reading.trackMiddle', n1: 'reading.trackAdvanced' };
const TRACK_TITLE_SHORT_KEY = { n5n4: 'reading.trackBasicShort', n3n2: 'reading.trackMiddleShort', n1: 'reading.trackAdvancedShort' };
function trackTitle(track) { return window.t(TRACK_TITLE_KEY[track.id]) || track.title; }
function trackTitleShort(track) { return window.t(TRACK_TITLE_SHORT_KEY[track.id]) || track.title.split('·')[0].trim(); }

const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
// How many words a single finalized transcript may carry the cursor through. This used to be
// 3, chosen when matching was a bare substring test and a wide window was genuinely dangerous.
// Matching is positional now -- every word has to be found in order, each one after the last --
// so the window is bounded by what the transcript actually contains, and 3 was simply too few:
// one ordinary breath is 「とても忙しかったです」, four tokens, which left the cursor a word
// behind however well the reader was doing.
let readerTitle = null;          // the passage heading, as a function so a language switch can say it again
const READ_AHEAD_WORDS = 40;
const MAX_ALTERNATIVES = 5;      // ASR's runner-up transcripts get checked too, not just its top guess
const MIN_JUMP_TOKEN_LEN = 2;    // see the note on `distinctive` in onresult
// ...except for a lone kanji, which is exempt from that minimum. See the same note.
const KANJI_CHAR = /[\u4E00-\u9FAF\u3005]/;
// Consecutive RAPID onend restarts before we stop and say so. Raised from 4: on a phone
// `continuous` is ignored, so onend fires after every utterance and a reader speaking in short
// bursts -- which is how anyone reads a sentence aloud -- can legitimately produce several
// restarts inside the streak window without anything being wrong. Any result arriving resets
// this to 0 (see onresult), so a genuinely dead service still stops quickly: nothing comes back.
const MAX_RESTART_ATTEMPTS = 10;
const RESTART_STREAK_WINDOW_MS = 2000; // restarts further apart than this are silence gaps, not a failure loop
// start() must not be called from inside onend: the previous session is still releasing and the
// call throws InvalidStateError. These two give it room, then give it more room once.
const RESTART_DELAY_MS = 250;
const RESTART_RETRY_MS = 900;

// Voice gate. Chrome's recognizer will turn room noise -- a fan, a keyboard, a cough, a chair
// -- into a short plausible utterance, and short is all it takes to do damage here: the word
// under the cursor matches at any length (only read-ahead *jump* targets have to be
// distinctive), so a hallucinated 「はい」 while the cursor sits on は advances it. A few of
// those and the reader has silently lost a line without having said a word. So we listen to
// the microphone ourselves, alongside the recognizer, and refuse to act on a transcript that
// didn't arrive with real speech behind it.
const VOICE_GRACE_MS = 2000;      // a result may lag the speech that produced it by this much
const VOICE_CALIBRATION_MS = 700; // sampled at startup to learn the room's noise floor
// Which sample of a sorted window counts as "the room". The floor used to be the window's peak,
// which is the one statistic guaranteed to be an event rather than the background: a single chair
// scrape during calibration set the bar for the entire passage. A low percentile is the room; what
// sits above it is something happening in the room.
const VOICE_FLOOR_PERCENTILE = 0.2;
// Samples kept after calibration so the floor can keep following the room down. Downward only --
// a floor that chased speech upward would gate out the very reader it is measuring.
const VOICE_FLOOR_WINDOW = 40;    // x VOICE_LEVEL_POLL_MS = 2s
const VOICE_MARGIN = 2.5;         // speech has to beat the noise floor by this multiple
const VOICE_FLOOR_MIN = 0.008;    // ...and this absolute RMS, so a silent room can't set a hair trigger
const VOICE_FLOOR_CAP = 0.02;     // ...and the floor itself is capped, so calibrating while someone
                                  //    is already talking can't ratchet the gate shut
const VOICE_LEVEL_POLL_MS = 50;
// Consecutive rejections before the gate assumes it is the broken one. Lowered from 5, to match
// what noteGateReject()'s own comment already argues: a reader who cannot advance at all is far
// worse off than one who occasionally skips a word. Five rejections is five utterances read
// aloud and ignored, which is long enough to look broken rather than fussy -- and the case that
// produces them is common on a phone. Calibration samples the room for VOICE_CALIBRATION_MS
// (700ms) after Start, and a phone reader taps Start and begins reading straight away, so the
// floor gets learned from their own voice; every later utterance then sits below a threshold
// derived from it. Standing down after two is still a filter, just a faster-failing one.
const VOICE_MAX_REJECTS = 2;
const GATE_MAX_CHARS = 4;         // only transcripts shorter than this are screened by the gate
const MIN_CONFIDENCE = 0.3;      // Chrome scores finals (interim are 0); a very low one is usually noise
const ANCHOR_WORDS = 2;           // words behind the cursor consumed before matching; see matchTranscript()
// How many breaks -- a word missing from the transcript, or one found but not where the phrase
// left off -- a single match may absorb before it decides the spoken phrase has ended. Two
// keeps the reader moving past the odd word the recognizer mangles; a third means we are no
// longer following anything the reader actually said, and continuing would let a common word
// turning up somewhere unrelated ("です" in any polite sentence at all) carry the cursor away.
const MAX_CHAIN_GAPS = 2;

// ASR returns whatever script it feels like -- katakana for a passage written in kanji, kana
// where the text has kanji, a long-vowel mark the reading doesn't carry. Folding both sides
// down to bare hiragana lets those still line up instead of stalling the cursor.
function toHiragana(str) {
    return str.replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}
// Strips what neither side should be compared on: the long-vowel mark (a reading spells it out,
// katakana marks it), whitespace (ASR sprinkles it between phrases), and punctuation of both
// widths. \s already covers the ideographic space.
function normalizeForMatch(str) {
    return toHiragana(str).replace(/[ー\s。、，．！？!?.,・「」『』（）()~〜]/g, '');
}

// A phone writes numbers in digits (8時, 2人, 1つ); every passage writes them in kanji (八時,
// 二人, 一つ). Only the recognizer's side is folded -- the passages carry no digits at all.
const KANJI_DIGIT = '〇一二三四五六七八九';
function numberToKanji(n) {
    if (n === 0) return '〇';
    if (n >= 1e8) return String(n);
    let out = '';
    if (n >= 10000) { out += numberToKanji(Math.floor(n / 10000)) + '万'; n %= 10000; }
    for (const [unit, size] of [['千', 1000], ['百', 100], ['十', 10]]) {
        const d = Math.floor(n / size);
        if (d) out += (d > 1 ? KANJI_DIGIT[d] : '') + unit;
        n %= size;
    }
    return out + (n ? KANJI_DIGIT[n] : '');
}
function digitsToKanji(str) {
    return str.replace(/[0-9０-９][0-9０-９,，]*/g, run => {
        const n = Number(run.replace(/[,，]/g, '').replace(/[０-９]/g, d => d.charCodeAt(0) - 0xff10));
        return Number.isFinite(n) ? numberToKanji(n) : run;
    });
}
// What the recognizer said, ready to be searched.
function transcriptForMatch(str) {
    return normalizeForMatch(digitsToKanji(str));
}

// Every way a word may turn up in a transcript, normalized: its spelling, its reading, and the
// other spellings JMdict gives the same word (reading-alts.js, generated by
// tools/build-reading-alts.js) -- わかっ also as 分かっ, 会い also as 合い. The recognizer writes
// whatever orthography it likes, and a word heard right but written differently used to stall
// the cursor until the reader gave up and skipped it.
const ALTS = typeof READING_ALTS !== 'undefined' ? READING_ALTS : {};
const spellingCache = new WeakMap();
function spellingsOf(w) {
    let s = spellingCache.get(w);
    if (!s) {
        const raw = [w.surface, w.reading || '', ...(ALTS[w.surface + '|' + (w.reading || '')] || [])];
        s = [...new Set(raw.map(normalizeForMatch))].filter(Boolean);
        spellingCache.set(w, s);
    }
    return s;
}

let currentTrack = null;
let currentLevel = null;
let currentTextIndex = 0;
let words = [];
let wordEls = [];
let currentIdx = 0;
let stallTimer = null;
let recognition = null;
let listening = false;
// Bumped on every teardown so a callback from an instance we've already stopped -- Chrome can
// still flush a final result after stop() -- can tell it's stale and bow out instead of moving
// the cursor on a text the reader has already left.
let recognitionGeneration = 0;
let restartAttempts = 0;
let lastRestartAt = 0;

let audioCtx = null;
let micStream = null;
let analyser = null;
let levelTimer = null;
let voiceGateReady = false;   // false until calibration finishes -- until then nothing is gated
let voiceGateDisabled = false; // latched on if the gate looks wrong; see noteGateReject()
let lastVoiceAt = 0;
let noiseFloor = 0;
let consecutiveGateRejects = 0;
let autoAdvanceTimer = null;

let progressCache = new Set();   // "trackId:textId" of completed texts (from the server, if logged in)
let pendingGuestCompletions = []; // [{trackId, textId}] earned as a guest, saved once they log in

let skippedWords = []; // words this text's cursor passed without the ASR chunk matching them directly

function progressKey(trackId, textId) { return `${trackId}:${textId}`; }

function firstNonSymbolIndex(list, from) {
    let i = from;
    while (i < list.length && list[i].sym) i++;
    return i;
}

// ---------------------------------------------------------------------------
// Progress: load on auth change, save on text completion
// ---------------------------------------------------------------------------
async function loadProgress() {
    const session = window.getCurrentSession();
    progressCache = new Set();
    if (session) {
        const { data, error } = await sb.from('reading_progress').select('track, text_id').eq('user_id', session.user.id);
        if (!error && data) {
            data.forEach(row => progressCache.add(progressKey(row.track, row.text_id)));
        }
    }
    renderTrackSelect();
}

async function saveCompletion(trackId, textId) {
    progressCache.add(progressKey(trackId, textId));
    const session = window.getCurrentSession();
    if (!session) {
        pendingGuestCompletions.push({ trackId, textId });
        return;
    }
    await sb.from('reading_progress').upsert(
        { user_id: session.user.id, track: trackId, text_id: textId },
        { onConflict: 'user_id,track,text_id' }
    );
}

// ---------------------------------------------------------------------------
// Unlock logic
// ---------------------------------------------------------------------------
function isLevelUnlocked(track, position) {
    if (position === 0) return true;
    const prevLevel = track.levels[position - 1];
    return prevLevel.texts.every(t => progressCache.has(progressKey(track.id, t.id)));
}

function levelCompletion(track, level) {
    const done = level.texts.filter(t => progressCache.has(progressKey(track.id, t.id))).length;
    return { done, total: level.texts.length };
}

function trackCompletion(track) {
    let done = 0, total = 0;
    track.levels.forEach(level => {
        total += level.texts.length;
        done += level.texts.filter(t => progressCache.has(progressKey(track.id, t.id))).length;
    });
    return { done, total };
}

// ---------------------------------------------------------------------------
// The pentagon pack
//
// A REGULAR pentagon: every interior angle 108 degrees, every side the same. Such a pentagon
// cannot tile the plane, and that is arithmetic rather than a limitation -- around a point the
// angles must sum to 360 and along an edge to 180, and every angle one of these can contribute
// is 108 (a corner) or 180 (an edge running through), so a vertex needs 108a + 180b = 360 in
// whole numbers. There is none. So this is a PACKING: an up pentagon and a down one share a
// whole edge, that pair repeats along a row, and the next row's apexes drop into this row's
// notches. Both of those contacts resolve to the same number, R + |v2.y| = 1.538842, so the
// rows seat exactly with nothing left to guess at. 85.4% of the area is pentagon; the channels
// between them are the page, and they are identical.
//
// Derived, not searched: a numeric hunt for a denser lattice returned one 0.5% better that
// overlapped at 14 sample points in 200,000 -- a hairline no screenshot would ever show.
// ---------------------------------------------------------------------------
const PENT_D = Math.PI / 180;
const PENT_R = 1 / (2 * Math.sin(36 * PENT_D));
const PENT_UP = [90, 162, 234, 306, 18].map(a => [PENT_R * Math.cos(a * PENT_D), PENT_R * Math.sin(a * PENT_D)]);
// the partner shares the up pentagon's lower-right edge
const PENT_PAIR = [PENT_UP[3][0] + PENT_UP[4][0], PENT_UP[3][1] + PENT_UP[4][1]];
const PENT_DOWN = PENT_UP.map(v => [PENT_PAIR[0] - v[0], PENT_PAIR[1] - v[1]]);
const PENT_A = [2 * PENT_PAIR[0], 0];                               // along a row
const PENT_B = [0, -(PENT_R + Math.abs(PENT_UP[2][1]))];            // row to row
const PENT_S = 58;                                                  // units -> px

// Where tile i sits. Four tiles to a band: two up, then the two that nest under them, so the
// numbering reads left to right and top to bottom down the pack.
function pentPlace(i) {
    const band = Math.floor(i / 4), within = i % 4;
    // Column first, then up/down within the column: an up tile and the down tile that shares
    // its edge sit side by side, so 01 02 03 04 runs left to right across the band. Taking
    // both ups first instead reads as 01 03 02 04, which is what shipped for one build.
    const col = Math.floor(within / 2), down = within % 2 === 1;
    const ox = (col * PENT_A[0] + band * PENT_B[0]) * PENT_S;
    const oy = (col * PENT_A[1] + band * PENT_B[1]) * PENT_S;
    const poly = down ? PENT_DOWN : PENT_UP;
    // y is negated: the maths has y up, SVG has it down.
    return { down, pts: poly.map(v => [v[0] * PENT_S + ox, -(v[1] * PENT_S) - oy]) };
}

function pentLayout(n) {
    const tiles = [];
    for (let i = 0; i < n; i++) tiles.push(pentPlace(i));
    const xs = [], ys = [];
    tiles.forEach(t => t.pts.forEach(p => { xs.push(p[0]); ys.push(p[1]); }));
    const mx = Math.min.apply(null, xs), my = Math.min.apply(null, ys);
    tiles.forEach(t => {
        t.pts = t.pts.map(p => [+(p[0] - mx).toFixed(2), +(p[1] - my).toFixed(2)]);
        t.cx = +t.pts.reduce((a, p) => a + p[0] / 5, 0).toFixed(2);
        t.cy = +t.pts.reduce((a, p) => a + p[1] / 5, 0).toFixed(2);
        t.d = 'M' + t.pts.map(p => p.join(' ')).join(' L') + ' Z';
    });
    return { tiles, w: +(Math.max.apply(null, xs) - mx).toFixed(2), h: +(Math.max.apply(null, ys) - my).toFixed(2) };
}

// ---------------------------------------------------------------------------
// The side rail
//
// The same three blocks on every view; only the middle one changes, so there is one place that
// says where you are rather than a different heading per screen.
// ---------------------------------------------------------------------------
function siteTotals() {
    let done = 0, total = 0;
    READING_TRACKS.forEach(track => {
        const c = trackCompletion(track);
        done += c.done; total += c.total;
    });
    return { done, total };
}

function renderRail(context) {
    const { done, total } = siteTotals();
    document.getElementById('rail-done').textContent = String(done);
    document.getElementById('rail-total').textContent = String(total);
    document.getElementById('rail-bar-fill').style.width = total ? (100 * done / total) + '%' : '0%';

    const host = document.getElementById('rail-context');
    const rows = context ? context.rows.map(r =>
        `<dt>${escapeHtml(r[0])}</dt><dd>${escapeHtml(r[1])}</dd>`).join('') : '';
    const html = !context ? '' :
        `<div class="rail-k">${escapeHtml(context.k)}</div>` +
        `<p class="rail-chip">${escapeHtml(context.chip)}</p>` +
        (rows ? `<dl class="rail-dl">${rows}</dl>` : '');
    if (host.innerHTML === html) return;   // the same block: nothing to arrive, nothing to leave
    const kind = context ? context.k : '';
    if (host.dataset.kind === kind) {
        // The same block with a new number in it -- the reader calls this on EVERY word. Written
        // in place, with no entrance: it used to fade the whole block in from nothing each word.
        host.classList.add('rail-settled');
        host.innerHTML = html;
        return;
    }
    // A different view's block: what it said fades out over what it says now.
    host.dataset.kind = kind;
    host.classList.remove('rail-settled');
    ghostSwap(host, () => { host.innerHTML = html; });
}

function railMicNote() {
    const el = document.getElementById('rail-mic-note');
    if (!el) return;
    el.textContent = window.t(SpeechRecognitionCtor ? 'reading.railMicReady' : 'reading.railMicNo');
    el.parentElement.classList.toggle('is-off', !SpeechRecognitionCtor);
}

// ---------------------------------------------------------------------------
// Track select -> level select -> text list
// ---------------------------------------------------------------------------
// THE SHARED FRAME (2026-12-25). The select screens open the way Word Match's and Phonetics
// Family's do: a centred heading, the ? under it, one short line, and the chooser alone in the
// room left. The three stages are three solid pentagons -- the tool's own shape -- and picking one
// sends it to the middle, swells it and bursts it into its twelve levels, the motion Phonetics'
// stage dial makes. "Бүх зам" runs it backwards: the levels gather, the pentagon re-forms and
// goes home. All of it is skipped under reduced motion and on a phone, as Phonetics does.
const TRACK_HUE = { n5n4: 'n5', n3n2: 'n3', n1: 'n1' };
// The level's own JLPT colour, from its hint ("N5" ... "N1").
function levelHue(level) { return /^N[1-5]$/.test(level.hint) ? level.hint.toLowerCase() : 'n3'; }

// One regular pentagon, point up, scaled to a 100-wide box: the track buttons' face.
const TRACK_PENT = (() => {
    const xs = PENT_UP.map(v => v[0]), ys = PENT_UP.map(v => -v[1]);
    const mx = Math.min.apply(null, xs), my = Math.min.apply(null, ys);
    const s = 100 / (Math.max.apply(null, xs) - mx);
    const h = +((Math.max.apply(null, ys) - my) * s).toFixed(2);
    const d = 'M' + PENT_UP.map(v => [((v[0] - mx) * s).toFixed(2), ((-v[1] - my) * s).toFixed(2)].join(' ')).join(' L') + ' Z';
    return { d, vb: `-3 -3 106 ${h + 6}` };
})();

let gateBusy = false;   // an animation is running: a second press waits for it
function gateStill() { return window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 620px)').matches; }
const gateWait = ms => new Promise(r => setTimeout(r, ms));
const twoFrames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

function renderTrackSelect() {
    const container = document.getElementById('track-grid');
    container.querySelectorAll('.track-pent').forEach(n => n.remove());
    READING_TRACKS.forEach(track => {
        const node = document.createElement('button');
        node.type = 'button';
        node.className = 'track-pent hue-' + TRACK_HUE[track.id];
        node.dataset.track = track.id;
        // A block the visitor can move (modules.js); a pentagon has nothing to fold or resize.
        node.dataset.mod = track.id;
        node.dataset.modCan = 'move';
        node.innerHTML =
            `<svg class="tp-face" viewBox="${TRACK_PENT.vb}" aria-hidden="true" focusable="false"><path d="${TRACK_PENT.d}"/></svg>` +
            '<span class="tp-label"><span class="tp-name"></span><span class="tp-range"></span><span class="tp-count"></span></span>';
        labelTrackPent(node, track);
        node.addEventListener('click', () => pickTrack(track, node));
        container.appendChild(node);
    });

    // Kept in the flow (visibility, not display) so the heading under it never moves.
    document.getElementById('reading-guest-hint').classList.toggle('is-away', !!window.getCurrentSession());
    renderRail(null);
    railMicNote();
}

// The words on a track pentagon, written in place (a language switch calls this too).
function labelTrackPent(node, track) {
    const { done, total } = trackCompletion(track);
    node.dataset.modTitle = trackTitleShort(track);
    node.querySelector('.tp-name').textContent = trackTitleShort(track);
    // "Суурь · N5 → N3": the name and the range are one string, split at the dot.
    node.querySelector('.tp-range').textContent = (trackTitle(track).split('·')[1] || '').trim();
    node.querySelector('.tp-count').textContent = window.tf('reading.textsComplete', { done, total });
}

// The pick: the pentagon travels to the middle of the row, swells, and bursts into its levels.
async function pickTrack(track, node) {
    if (gateBusy) return;
    if (gateStill()) { showLevelSelect(track); return; }
    gateBusy = true;
    const grid = document.getElementById('track-grid');
    const g = grid.getBoundingClientRect(), r = node.getBoundingClientRect();
    const dx = g.left + g.width / 2 - (r.left + r.width / 2);
    const dy = g.top + g.height / 2 - (r.top + r.height / 2);
    grid.querySelectorAll('.track-pent').forEach(p => {
        if (p === node) return;
        p.style.transition = 'opacity 0.24s ease';
        p.style.opacity = '0';
    });
    node.style.zIndex = '2';
    node.style.transition = 'transform 0.46s cubic-bezier(.22, .61, .36, 1)';
    node.style.transform = `translate(${dx}px, ${dy}px)`;
    await gateWait(470);
    node.style.transition = 'transform 0.5s cubic-bezier(.22, .61, .36, 1)';
    node.style.transform = `translate(${dx}px, ${dy}px) scale(1.16)`;
    await gateWait(520);
    node.style.transition = 'transform 0.26s cubic-bezier(.22, .61, .36, 1), opacity 0.26s ease-in';
    node.style.transform = `translate(${dx}px, ${dy}px) scale(1.9)`;
    node.style.opacity = '0';
    await gateWait(200);
    showLevelSelect(track, { burst: true });
}

// The level pack arrives from the middle of the pack, the nearest tiles first, with the spring
// Phonetics' stages use. Inline styles only, on the SVG's own tiles; nothing outside moves.
function popPack(svg) {
    const { tiles, w, h } = svg._layout;
    const nodes = [...svg.querySelectorAll('.pent')];
    const rank = byDistance(tiles, w, h, false);
    svg.classList.add('no-fade');
    nodes.forEach((n, i) => {
        n.style.transition = 'none';
        n.style.transform = `translate(${(w / 2 - tiles[i].cx).toFixed(1)}px, ${(h / 2 - tiles[i].cy).toFixed(1)}px) scale(0.2)`;
        n.style.opacity = '0';
    });
    twoFrames().then(() => {
        nodes.forEach((n, i) => {
            const delay = 60 + rank[i] * 34;
            n.style.transition = `transform 0.5s cubic-bezier(.34, 1.56, .64, 1) ${delay}ms, opacity 0.22s ease ${delay}ms`;
            n.style.transform = '';
            n.style.opacity = '';
        });
        setTimeout(() => {
            nodes.forEach(n => { n.style.transition = ''; });
            gateBusy = false;
        }, 60 + 11 * 34 + 520);
    });
}

// Each tile's place in a stagger by its distance from the pack's middle (0 = nearest).
function byDistance(tiles, w, h, farFirst) {
    const d = tiles.map((t, i) => [Math.hypot(t.cx - w / 2, t.cy - h / 2), i]);
    d.sort((a, b) => farFirst ? b[0] - a[0] : a[0] - b[0]);
    const rank = [];
    d.forEach(([, i], k) => { rank[i] = k; });
    return rank;
}

// "Бүх зам": the burst backwards. The levels gather into the middle and fade, the track
// pentagon re-forms there, shrinks back to its size and travels home.
async function backToTrackSelect() {
    if (gateBusy) return;
    cancelPlayback();
    stopRecognition();
    setSkippedPanel(false);
    const from = currentTrack;
    const levelSection = document.getElementById('level-select-section');
    const svg = document.querySelector('#reading-level-grid svg');
    const animate = !gateStill() && svg && svg._layout && !levelSection.classList.contains('hidden');
    if (animate) {
        gateBusy = true;
        const panel = document.getElementById('text-panel');
        if (!panel.hidden) panel.hidden = true;
        const { tiles, w, h } = svg._layout;
        const rank = byDistance(tiles, w, h, true);
        svg.classList.add('no-fade');
        [...svg.querySelectorAll('.pent')].forEach((n, i) => {
            const delay = rank[i] * 30;
            n.style.transition = `transform 0.32s cubic-bezier(.4, 0, .6, 1) ${delay}ms, opacity 0.22s ease-in ${delay + 90}ms`;
            n.style.transform = `translate(${(w / 2 - tiles[i].cx).toFixed(1)}px, ${(h / 2 - tiles[i].cy).toFixed(1)}px) scale(0.2)`;
            n.style.opacity = '0';
        });
        await gateWait(11 * 30 + 330);
    }
    currentLevel = null;
    hideEl(levelSection);
    hideEl(document.getElementById('reader-section'));
    showEl(document.getElementById('track-select-section'));
    renderTrackSelect();
    if (!animate || !from) { gateBusy = false; return; }

    const grid = document.getElementById('track-grid');
    const node = grid.querySelector(`.track-pent[data-track="${from.id}"]`);
    const others = [...grid.querySelectorAll('.track-pent')].filter(p => p !== node);
    if (!node) { gateBusy = false; return; }
    others.forEach(p => { p.style.transition = 'none'; p.style.opacity = '0'; });
    const g = grid.getBoundingClientRect(), r = node.getBoundingClientRect();
    const dx = g.left + g.width / 2 - (r.left + r.width / 2);
    const dy = g.top + g.height / 2 - (r.top + r.height / 2);
    node.style.zIndex = '2';
    node.style.transition = 'none';
    node.style.transform = `translate(${dx}px, ${dy}px) scale(1.9)`;
    node.style.opacity = '0';
    await twoFrames();
    node.style.transition = 'transform 0.42s cubic-bezier(.22, .61, .36, 1), opacity 0.28s ease-out';
    node.style.transform = `translate(${dx}px, ${dy}px) scale(1)`;
    node.style.opacity = '';
    await gateWait(440);
    node.style.transition = 'transform 0.46s cubic-bezier(.22, .61, .36, 1)';
    node.style.transform = '';
    others.forEach(p => { p.style.transition = 'opacity 0.3s ease-out 0.16s'; p.style.opacity = ''; });
    await gateWait(480);
    [node, ...others].forEach(p => { p.style.transition = ''; p.style.zIndex = ''; });
    gateBusy = false;
}

function pentState(track, level, position) {
    if (!isLevelUnlocked(track, position)) return 'locked';
    const { done, total } = levelCompletion(track, level);
    return done === total ? 'done' : 'open';
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function pentText(cls, x, y, text) {
    const el = document.createElementNS(SVG_NS, 'text');
    el.setAttribute('class', cls);
    el.setAttribute('x', x);
    el.setAttribute('y', y.toFixed(1));
    el.setAttribute('text-anchor', 'middle');
    el.textContent = text;
    return el;
}

function pentLabel(track, level, state) {
    const { done, total } = levelCompletion(track, level);
    return window.tf('reading.levelAria', {
        n: level.levelNum, hint: level.hint,
        state: window.t('reading.state' + state.charAt(0).toUpperCase() + state.slice(1)),
        done, total,
    });
}

// One pentagon: its face in its level's JLPT colour, its number, its hint, a tick when it is
// finished, and (unless locked) the click that opens it.
function pentNode(track, level, i, t, state) {
    const label = pentLabel(track, level, state);
    // A real <a>/<button> even inside the SVG: a <g> with a click handler is skipped by Tab.
    const node = document.createElementNS(SVG_NS, state === 'locked' ? 'g' : 'a');
    node.setAttribute('class', 'pent is-' + state + ' hue-' + levelHue(level));
    node.dataset.state = state;
    // Its place in the stagger when the pack fades in rather than bursts.
    node.style.setProperty('--i', String(i));
    if (state === 'locked') { node.setAttribute('role', 'img'); node.setAttribute('aria-label', label); }
    else { node.setAttribute('tabindex', '0'); node.setAttribute('role', 'button'); node.setAttribute('aria-label', label); }

    const face = document.createElementNS(SVG_NS, 'path');
    face.setAttribute('class', 'pent-face');
    face.setAttribute('d', t.d);
    node.appendChild(face);
    if (state !== 'locked') {
        // Its rings (next, hover, picked, focus) are drawn just inside its own face: on the face's
        // edge, the neighbour packed against it (drawn later) covered that side of them.
        const ring = document.createElementNS(SVG_NS, 'path');
        ring.setAttribute('class', 'pent-ring');
        ring.setAttribute('d', t.d);
        ring.setAttribute('aria-hidden', 'true');
        node.appendChild(ring);
    }
    if (state === 'done') {
        // Drawn, not typed: a tick is a mark, and as text it would join the visible name.
        const y = t.cy + (t.down ? 31 : -27);
        const tick = document.createElementNS(SVG_NS, 'path');
        tick.setAttribute('class', 'pent-tick');
        tick.setAttribute('d', `M${t.cx - 7} ${y} l5 5 l9 -10`);
        node.appendChild(tick);
    }
    node.appendChild(pentText('pent-n', t.cx, t.cy + (t.down ? -2 : 8.6), String(level.levelNum)));
    // An unrendered space between the two lines, so the visible text reads "1 N5" -- which is
    // how the spoken name starts (reading.levelAria). Without it the lines join as "1N5", and
    // voice control (WCAG 2.5.3) cannot match what is on screen to the name.
    node.appendChild(document.createTextNode(' '));
    node.appendChild(pentText('pent-hint', t.cx, t.cy + (t.down ? 15 : 25.6), level.hint));

    if (state !== 'locked') {
        // The panel's old contents (another level's texts) leave as these arrive.
        const open = () => {
            const panel = document.getElementById('text-panel');
            ghostSwap(panel, () => showTextList(track, level));
            // Stacked under the pack (a narrow window, a phone), the texts would open off-screen.
            const r = panel.getBoundingClientRect();
            if (r.top > window.innerHeight * 0.55) {
                const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                window.scrollBy({ top: r.top - 90, behavior: still ? 'auto' : 'smooth' });
            }
        };
        node.addEventListener('click', (e) => { e.preventDefault(); if (!gateBusy) open(); });
        node.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!gateBusy) open(); }
        });
    }
    return node;
}

// The first level that is open and unfinished -- the one to come back to.
function nextLevelIndex(track) {
    let next = -1;
    track.levels.forEach((lv, i) => { if (next < 0 && pentState(track, lv, i) === 'open') next = i; });
    return next;
}

function showLevelSelect(track, opts) {
    const burst = !!(opts && opts.burst);
    currentTrack = track;
    document.getElementById('level-select-title').textContent = trackTitle(track);

    const levels = track.levels;
    const layout = pentLayout(levels.length);
    const next = nextLevelIndex(track);

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', `-4 -4 ${layout.w + 8} ${layout.h + 8}`);
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', window.t('reading.pickLevel'));
    svg._layout = layout;
    levels.forEach((level, i) => {
        // One state class, never two: a tile carrying both `next` and `open` was once painted
        // as merely open and the next level lost its mark.
        const state = i === next ? 'next' : pentState(track, level, i);
        svg.appendChild(pentNode(track, level, i, layout.tiles[i], state));
    });

    const grid = document.getElementById('reading-level-grid');
    grid.innerHTML = '';
    grid.appendChild(svg);
    renderPentLegend();

    // The texts panel is not drawn until a level is picked: an empty panel beside the pack
    // read as a part of the level select instead of as what one pentagon holds.
    // Returning from the reader is the one exception -- that level was picked, so it stays
    // open and its pentagon stays marked, or finishing a text would cost you its list.
    if (currentLevel && levels.indexOf(currentLevel) >= 0) showTextList(track, currentLevel);
    else showTextPrompt();

    renderLevelRail(track);
    updateSkippedPill();

    hideEl(document.getElementById('track-select-section'));
    hideEl(document.getElementById('reader-section'));
    showEl(document.getElementById('level-select-section'));
    if (burst) popPack(svg); else gateBusy = false;
}

// The rail's middle block for a track (shown in the skipped-words panel on this screen).
function renderLevelRail(track) {
    const levels = track.levels;
    const next = nextLevelIndex(track);
    renderRail({
        k: window.t('reading.railTrack'),
        chip: trackTitle(track),
        rows: [
            [window.t('reading.railLevelsDone'),
             levels.filter((lv, i) => pentState(track, lv, i) === 'done').length + ' / ' + levels.length],
            [window.t('reading.railNext'),
             next >= 0 ? window.tf('reading.levelHint', { n: levels[next].levelNum, hint: levels[next].hint })
                       : window.t('reading.stateDone')],
        ],
    });
}

const LEGEND = [
    ['is-done', 'reading.stateDone'],
    ['is-next', 'reading.stateNext'],
    ['is-open', 'reading.stateOpen'],
    ['is-locked', 'reading.stateLocked'],
];

function renderPentLegend() {
    const host = document.getElementById('pent-legend');
    if (!host) return;
    const face = 'M7 1 L1 5.4 L3.3 12.6 L10.7 12.6 L13 5.4 Z';
    host.innerHTML = LEGEND.map(([c, k]) =>
        `<li class="${c}"><svg class="pent-sw" viewBox="-1 -1 16 16" aria-hidden="true"><path d="${face}"></path>` +
        (c === 'is-done' ? '<path class="pent-sw-tick" d="M4.4 8 l2 2 l3.4 -4"></path>' : '') +
        `</svg><span>${escapeHtml(window.t(k))}</span></li>`).join('');
}

function backToLevelSelect() {
    cancelPlayback();
    stopRecognition();
    hideEl(document.getElementById('reader-section'));
    showLevelSelect(currentTrack);
}

// No level picked: the panel is not drawn at all.
function showTextPrompt() {
    currentLevel = null;
    const grid = document.getElementById('reading-level-grid');
    if (grid) grid.querySelectorAll('.pent').forEach(el => el.classList.remove('is-picked'));
    document.getElementById('text-panel').hidden = true;
    document.getElementById('text-list').innerHTML = '';
    document.getElementById('text-list-title').textContent = '';
}

function textPanelTitle(track, level) {
    return window.tf('reading.trackLevelHint', { track: trackTitleShort(track), n: level.levelNum, hint: level.hint });
}

function showTextList(track, level) {
    currentTrack = track;
    currentLevel = level;
    document.getElementById('text-panel').hidden = false;
    document.getElementById('text-list-title').textContent = textPanelTitle(track, level);
    const grid = document.getElementById('reading-level-grid');
    if (grid) grid.querySelectorAll('.pent').forEach((el, i) => {
        el.classList.toggle('is-picked', track.levels[i] === level);
    });
    const list = document.getElementById('text-list');
    list.innerHTML = '';
    level.texts.forEach((text, i) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'text-item';
        const charCount = text.words.reduce((sum, w) => sum + w.surface.length, 0);
        item.dataset.chars = String(charCount);
        const done = progressCache.has(progressKey(track.id, text.id));
        item.innerHTML = `<span>${done ? '<span class="text-item-check">&#10003;</span>' : ''}${escapeHtml(text.title)}</span><span class="text-item-len">${escapeHtml(window.tf('reading.charsCount', { n: charCount }))}</span>`;
        item.addEventListener('click', () => startText(track, level, i));
        list.appendChild(item);
    });
}

// A language switch on the two select screens: every label said again where it stands.
function relabelSelect() {
    document.querySelectorAll('#track-grid .track-pent').forEach(node => {
        const track = READING_TRACKS.find(tr => tr.id === node.dataset.track);
        if (track) labelTrackPent(node, track);
    });
    if (!currentTrack || document.getElementById('level-select-section').classList.contains('hidden')) return;
    const track = currentTrack;
    document.getElementById('level-select-title').textContent = trackTitle(track);
    const svg = document.querySelector('#reading-level-grid svg');
    if (svg) {
        svg.setAttribute('aria-label', window.t('reading.pickLevel'));
        svg.querySelectorAll('.pent').forEach((node, i) => {
            node.setAttribute('aria-label', pentLabel(track, track.levels[i], node.dataset.state));
        });
    }
    document.querySelectorAll('#pent-legend li').forEach((li, i) => {
        const span = li.querySelector('span');
        if (span && LEGEND[i]) span.textContent = window.t(LEGEND[i][1]);
    });
    if (currentLevel) {
        document.getElementById('text-list-title').textContent = textPanelTitle(track, currentLevel);
        document.querySelectorAll('#text-list .text-item').forEach(item => {
            const len = item.querySelector('.text-item-len');
            if (len) len.textContent = window.tf('reading.charsCount', { n: +item.dataset.chars });
        });
    }
    renderLevelRail(track);
}

// ---------------------------------------------------------------------------
// The skipped words on the select screens
//
// The rail belongs to the reading view. On the two select screens it is put away, and this
// pill opens it as a panel along the right edge, so the words you could not say are still
// one press away when you come back to pick the next level.
// ---------------------------------------------------------------------------
function updateSkippedPill() {
    const n = document.getElementById('skipped-count');
    if (!n) return;
    n.textContent = String(skippedWords.length);
    n.classList.toggle('hidden', !skippedWords.length);
}

let railCloseTimer = 0;
function setSkippedPanel(open) {
    const main = document.querySelector('.reading-main');
    const btn = document.getElementById('skipped-open-btn');
    const rail = document.getElementById('reading-rail');
    const was = main.classList.contains('show-rail');
    clearTimeout(railCloseTimer);
    if (open) {
        const head = document.querySelector('.site-header-wrap');
        rail.style.setProperty('--rail-top', (head ? Math.max(0, head.getBoundingClientRect().bottom) : 64) + 'px');
        main.classList.remove('rail-closing');
        main.classList.add('show-rail');
        btn.setAttribute('aria-expanded', 'true');
        const close = document.getElementById('rail-close-btn');
        let tries = 0;
        const focusClose = () => {
            close.focus();
            if (document.activeElement !== close && ++tries < 10) requestAnimationFrame(focusClose);
        };
        requestAnimationFrame(focusClose);
        return;
    }
    if (!was) return;
    btn.setAttribute('aria-expanded', 'false');
    const returnFocus = rail.contains(document.activeElement);
    if (gateStill() || document.getElementById('level-select-section').classList.contains('hidden')) {
        main.classList.remove('show-rail', 'rail-closing');
    } else {
        // It fades where it stands, and only then leaves the panel's place.
        main.classList.add('rail-closing');
        railCloseTimer = setTimeout(() => main.classList.remove('show-rail', 'rail-closing'), 230);
    }
    if (returnFocus && btn.offsetParent) btn.focus();
}

// ---------------------------------------------------------------------------
// Reader
// ---------------------------------------------------------------------------
function startText(track, level, textIndex) {
    currentTrack = track;
    currentLevel = level;
    currentTextIndex = textIndex;
    cancelPlayback(); // a word from the previous text must not talk over this one
    setSkippedPanel(false);
    const text = level.texts[textIndex];
    words = text.words;
    currentIdx = firstNonSymbolIndex(words, 0);
    listening = false;
    clearTimeout(autoAdvanceTimer);
    skippedWords = [];
    renderSkippedList();

    readerTitle = () => window.tf('reading.levelDashTitle', { n: level.levelNum, title: text.title });
    document.getElementById('reader-title').textContent = readerTitle();
    renderPassage();
    updateProgress();
    hideEl(document.getElementById('hint-popup'));

    const micBtn = document.getElementById('reader-mic-btn');
    if (!SpeechRecognitionCtor) {
        micBtn.disabled = true;
        document.getElementById('reader-status').textContent = window.t('reading.speechNotSupported');
    } else {
        micBtn.disabled = false;
        micBtn.innerHTML = `&#127908; ${escapeHtml(window.t('reading.startReading'))}`;
        document.getElementById('reader-status').textContent = '';
    }

    hideEl(document.getElementById('track-select-section'));
    hideEl(document.getElementById('level-select-section'));
    showEl(document.getElementById('reader-section'));
    renderReaderRail();
    railMicNote();
}

// The rail's middle block while reading: which text, and how far into it.
function renderReaderRail() {
    if (!currentTrack || !currentLevel) return;
    const text = currentLevel.texts[currentTextIndex];
    const speakable = words.filter(w => !w.sym).length;
    const doneCount = words.slice(0, currentIdx).filter(w => !w.sym).length;
    renderRail({
        k: window.t('reading.railReading'),
        chip: window.tf('reading.levelOfTexts', {
            n: currentLevel.levelNum, i: currentTextIndex + 1, total: currentLevel.texts.length,
        }),
        rows: [
            [window.t('reading.railText'), text ? text.title : ''],
            [window.t('reading.railWords'), doneCount + ' / ' + speakable],
            [window.t('reading.railLevel'), currentLevel.hint],
        ],
    });
}

function renderPassage() {
    const passageEl = document.getElementById('reader-passage');
    passageEl.innerHTML = '';
    wordEls = words.map((w, i) => {
        const span = document.createElement('span');
        span.className = 'reader-word' + (w.sym ? ' sym' : '');
        span.textContent = w.surface;
        if (!w.sym) {
            span.tabIndex = 0;
            span.setAttribute('role', 'button');
            // A WORD IN THE PASSAGE NOW SPEAKS WHEN YOU TAP IT. The speak buttons existed only
            // inside the skipped-words list, so the only word you could hear was one the
            // matcher had already failed on -- a word you are simply unsure of had no button
            // anywhere, and tapping it in the passage only moved the cursor. Tapping the word
            // you are CURRENTLY on did nothing at all, since jumpToWord() returns early when
            // the target is the cursor, which is the most natural thing to try.
            // Both behaviours now: speak always, jump only when the target is ahead, which is
            // what jumpToWord already decides for itself. speak() is a no-op when the device
            // has no Japanese voice, so nothing misleading plays.
            // Safe beside the open microphone: speak() raises ttsSpeaking, and onresult drops
            // everything while that is set, so the page cannot hear its own playback and walk
            // the cursor forward on it.
            const tap = () => { speakWord(w); jumpToWord(i); };
            span.title = window.t('reading.hearWord');
            span.addEventListener('click', tap);
            span.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); }
            });
        }
        passageEl.appendChild(span);
        return span;
    });
    updateHighlight();
}

function updateHighlight() {
    wordEls.forEach((el, i) => {
        el.classList.toggle('read', i < currentIdx);
        el.classList.toggle('current', i === currentIdx);
    });
}

function updateProgress() {
    const speakable = words.filter(w => !w.sym).length;
    const doneCount = words.slice(0, currentIdx).filter(w => !w.sym).length;
    document.getElementById('reader-progress').textContent = window.tf('reading.wordsCount', { n: doneCount, total: speakable });
    renderReaderRail();
}

function recordSkipped(idx) {
    recordSkippedAt(idx);
    renderSkippedList();
}

function renderSkippedList() {
    const list = document.getElementById('skipped-list');
    const empty = document.getElementById('skipped-empty');
    list.innerHTML = '';
    // Newest first. The list is kept in the order words were skipped, but it is read to find
    // the word you just missed, and appending put that one at the bottom -- off the end of the
    // panel once a few had built up, which is the one place it must never be.
    skippedWords.slice().reverse().forEach(w => {
        const gloss = (window.siteLang() === 'mn' && w.enMn) ? w.enMn : w.en;
        const li = document.createElement('li');
        li.innerHTML = `<span class="skipped-word-surface">${escapeHtml(w.surface)}</span>` +
            `<span class="skipped-word-reading">${escapeHtml(w.reading)}</span>` +
            (gloss ? `<span class="skipped-word-en">${escapeHtml(gloss)}</span>` : '');
        if (!speakUnavailable()) {
            // Grouped rather than appended straight to the row: each button carrying its own
            // margin-left:auto in a wrapping flex row pushed them onto separate lines.
            const group = document.createElement('span');
            group.className = 'speak-group';
            group.appendChild(speakButton('\u{1F50A}', 'reading.hearWord', () => speakWord(w)));
            if (w.sentence) group.appendChild(speakButton('\u{1F4AC}', 'reading.hearSentence', () => speakSentence(w.sentence)));
            li.appendChild(group);
        }
        list.appendChild(li);
    });
    if (skippedWords.length) hideEl(empty); else showEl(empty);
    updateSkippedPill();
}

function resetStallTimer() {
    clearTimeout(stallTimer);
    hideEl(document.getElementById('hint-popup'));
    if (!listening) return;
    stallTimer = setTimeout(showHint, 3000);
}

function showHint() {
    if (currentIdx >= words.length) return;
    const w = words[currentIdx];
    const gloss = (window.siteLang() === 'mn' && w.enMn) ? w.enMn : w.en;
    document.getElementById('hint-reading').textContent = w.reading;
    document.getElementById('hint-en').textContent = gloss ? `— ${gloss}` : '';
    showEl(document.getElementById('hint-popup'));
}

// Jumps the cursor to word index `idx` (rounding forward past any symbol), marking
// everything before it as read. Used both for a normal single-word advance and for
// catching up several words at once when speech recognition confirms a later word.
function advanceTo(idx) {
    currentIdx = firstNonSymbolIndex(words, idx);
    updateHighlight();
    updateProgress();
    if (currentIdx >= words.length) {
        onTextComplete();
        return;
    }
    resetStallTimer();
}

function advanceWord() {
    advanceTo(currentIdx + 1);
}

// Tapping a word moves the cursor to it. The matcher can desync in both directions -- a word
// ASR keeps mishearing, a reader who skips a line or wants to re-read one -- and until now the
// only way out was Skip Word, one word at a time and forwards only, which made a cursor that
// had run ahead impossible to recover from without restarting the whole text. Jumping forward
// still books the words passed over as skipped, exactly as Skip Word does; jumping back just
// moves the cursor, since re-reading isn't a skip.
function jumpToWord(idx) {
    const target = firstNonSymbolIndex(words, idx);
    if (target >= words.length || target === currentIdx) return;
    if (target > currentIdx) {
        let i = currentIdx;
        while (i < target) {
            if (!words[i].sym) recordSkippedAt(i);
            i = firstNonSymbolIndex(words, i + 1);
        }
        renderSkippedList();
    }
    advanceTo(target);
}

// Earliest occurrence of a word in `text` at or after `from`, by surface or by reading,
// whichever comes first. Returns null when the word isn't in the remaining text.
function findWord(w, text, from) {
    // Earliest spelling wins; at the same spot the longest, so 分かっ is consumed whole rather
    // than leaving a tail a later word could mistake for itself.
    let at = -1, len = 0;
    for (const sp of spellingsOf(w)) {
        const i = text.indexOf(sp, from);
        if (i === -1) continue;
        if (at === -1 || i < at || (i === at && sp.length > len)) { at = i; len = sp.length; }
    }
    return at === -1 ? null : { at, end: at + len };
}

// The last few speakable words the cursor has already passed, oldest first.
function anchorIndices() {
    const out = [];
    let i = currentIdx - 1;
    while (i >= 0 && out.length < ANCHOR_WORDS) {
        if (!words[i].sym) out.unshift(i);
        i--;
    }
    return out;
}

// How far through the passage one candidate transcript gets us.
//
// The search is positional, not a bare substring test, and it starts by consuming the words
// already read. That is what stops a reader who repeats themselves from being carried forward:
// the recognizer hands back the whole utterance again on every update, and a plain
// `includes` has no way to tell "you said this" from "you said this, again". Say 「楽しかっ」
// while the cursor is on it and the cursor moves to 「た」; say 「楽しかっ」 again because
// nothing seemed to happen, and 「た」 is sitting right there inside it, so the old matcher
// counted the repeat as progress and the reader lost a word without noticing. One in a
// hundred positions in this corpus is that shape (友達→と, 日曜日→に, 電車→で). Consuming
// 「楽しかっ」 first means the search for 「た」 begins after it, where it isn't.
//
// The same consumption applies within the window, so no stretch of transcript can satisfy two
// cursor positions, however many times the recognizer re-delivers it.
function matchTranscript(text, positions, allowJumps) {
    if (!text) return -1;
    // Consume any already-read words the transcript *opens* with. That is what a reader
    // repeating themselves sounds like, and skipping past it is what stops the repeat being
    // counted as progress. Each anchor has to sit exactly where the previous one left off,
    // starting at the very beginning: an anchor allowed to match anywhere would hunt down a
    // stray kana further along and skip the real content in front of it -- 「た」 finding
    // itself inside 「たくさん」 pushed the search past 「仕事」 and stalled the reader for the
    // rest of the passage.
    // A repeat only counts if it runs through EVERY anchor. Stopping part way is a new phrase
    // that happens to open like the last word read: after 「思ってい/ました」 a reader saying
    // 「いまは」 had its い eaten as a repeat of 「い」, which split 今 (いま) in two and stalled
    // the cursor on the sentence's first word (found by replaying all-kana transcripts).
    let searchFrom = 0;
    const anchors = anchorIndices();
    let consumed = 0;
    for (const idx of anchors) {
        const hit = findWord(words[idx], text, searchFrom);
        if (!hit || hit.at !== searchFrom) break;
        searchFrom = hit.end;
        consumed++;
    }
    if (consumed < anchors.length) searchFrom = 0;

    let best = -1;
    let gaps = 0;
    for (let ordinal = 0; ordinal < positions.length; ordinal++) {
        const pos = positions[ordinal];
        const from = searchFrom;
        const hit = findWord(words[pos], text, from);

        // Word isn't in what's left of the transcript. A couple of those are tolerable -- the
        // recognizer mangles the odd word, and stalling the reader on it forever is the worse
        // failure -- but a run of them means the spoken phrase has simply ended here.
        if (!hit) {
            if (++gaps > MAX_CHAIN_GAPS) break;
            continue;
        }

        // A token starting exactly where the previous one ended is the rest of the same spoken
        // word, not a stray kana from elsewhere in the sentence.
        //
        // This matters more than it sounds. The corpus is tokenized by morpheme -- 今週 + は,
        // 忙しかっ + た, 会お + う -- but the recognizer returns natural orthography, 「今週は」,
        // one string holding both tokens, and 27.5% of adjacent positions here are that shape.
        // With single kana barred from being jump targets, one utterance could only ever move
        // the cursor one step, so saying 「今週は」 left the highlight on 「は」 -- a word
        // already spoken. The reader ends up permanently ahead of the cursor; then repeating a
        // word to see whether it registered matches the kana the cursor is stuck on and it
        // lurches forward, which is what "it registers my repeat as the next word" looks like
        // from the outside. Contiguity separates that from the stray case: 「は」 immediately
        // after the 「今週」 just matched is the same breath; 「は」 further along is not.
        const contiguous = hit.at === from;
        if (!contiguous && ++gaps > MAX_CHAIN_GAPS) break;
        searchFrom = hit.end;

        // Nearly half of this corpus's speakable tokens are single characters, and the
        // commonest are particles and inflection tails -- almost any Japanese transcript
        // contains one. Letting those be reached across a gap meant one phrase read aloud
        // could carry the cursor several words on and file words you had just read correctly
        // under "Skipped Words". So across a gap a token has to be distinctive; contiguous, it
        // doesn't need to be, because its position already vouches for it.
        //
        // A lone kanji is exempt, because what makes a one-character token dangerous is being
        // kana, not being short. 気, 出, 見, 目 are as specific as any two-kana word: across this
        // corpus a single-kanji token repeats inside its own text 3.7% of the time, against
        // 20.0% for the tokens jumps are already allowed to land on -- so barring them was
        // stricter than the rule is anywhere else, and it cost real matches. 気 is only ever
        // き, so 「気にしてはいない」 was seven tokens in a row that nothing could jump to, the
        // longest such run in the corpus; one syllable misheard anywhere inside it left the
        // cursor stranded until the reader said the whole clause again.
        const w = words[pos];
        const surfaceForMatch = normalizeForMatch(w.surface);
        const distinctive = KANJI_CHAR.test(surfaceForMatch) ||
            Math.max(surfaceForMatch.length,
                normalizeForMatch(w.reading || '').length) >= MIN_JUMP_TOKEN_LEN;
        if (pos === positions[0]) best = pos;
        else if (allowJumps && (contiguous || distinctive)) best = pos;
    }
    return best;
}

// Positions (indices into `words`, skipping symbols) of the next `count` speakable words
// starting at `fromIdx`, inclusive.
function nextWordPositions(fromIdx, count) {
    const positions = [];
    let idx = firstNonSymbolIndex(words, fromIdx);
    while (idx < words.length && positions.length < count) {
        positions.push(idx);
        idx = firstNonSymbolIndex(words, idx + 1);
    }
    return positions;
}

function onTextComplete() {
    stopRecognition();
    clearTimeout(stallTimer);
    hideEl(document.getElementById('hint-popup'));

    const text = currentLevel.texts[currentTextIndex];
    saveCompletion(currentTrack.id, text.id);

    const moreTextsInLevel = currentTextIndex < currentLevel.texts.length - 1;
    const position = currentTrack.levels.indexOf(currentLevel);
    const moreLevelsInTrack = position < currentTrack.levels.length - 1;

    document.getElementById('complete-title').textContent = window.t('reading.textComplete');
    if (moreTextsInLevel) {
        document.getElementById('complete-desc').textContent = window.t('reading.textCompleteDesc');
        document.getElementById('complete-next-btn').textContent = window.t('reading.continueNow');
    } else if (moreLevelsInTrack) {
        const nextLevel = currentTrack.levels[position + 1];
        document.getElementById('complete-desc').textContent =
            window.tf('reading.levelCompleteUnlocked', { n: nextLevel.levelNum });
        document.getElementById('complete-next-btn').textContent = window.t('reading.viewLevels');
    } else {
        document.getElementById('complete-desc').textContent =
            window.tf('reading.trackComplete', { track: trackTitle(currentTrack) });
        document.getElementById('complete-next-btn').textContent = window.t('reading.viewLevels');
    }
    showEl(document.getElementById('complete-modal'));

    clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = setTimeout(goToNextText, 2500);
}

function goToNextText() {
    clearTimeout(autoAdvanceTimer);
    hideEl(document.getElementById('complete-modal'));
    if (currentTextIndex < currentLevel.texts.length - 1) {
        startText(currentTrack, currentLevel, currentTextIndex + 1);
    } else {
        showLevelSelect(currentTrack);
    }
}

// ---------------------------------------------------------------------------
// Speaking words back — hear the one you got stuck on
// ---------------------------------------------------------------------------
const speechSynth = window.speechSynthesis || null;
let ttsSpeaking = false;
let ttsClearTimer = null;
let jaVoice = null;
let voicesSeen = false;
// Windows lets the audio device sleep between utterances and swallows the first fraction of a
// second on waking it. In Japanese that fraction is the opening mora, so こんしゅう arrives as
// んしゅう -- not a clipped word, a different one, which defeats the entire point of playing it
// back. A leading pause marker gives the device something to wake into. It is silent, so the
// word is heard whole, just a beat later.
const TTS_LEAD_IN = '、';

// Retained on purpose -- see the note in speak().
let ttsUtterance = null;
let awakeCtx = null;
let awakeOsc = null;
let ttsKeepAlive = null;
let ttsPlaying = false;

// Pronunciation is the whole point of playback here, so the wrong voice is worse than none:
// handed Japanese with only an English voice installed, the browser reads the kana as though
// it were English and teaches a pronunciation that is simply wrong. So we pick a Japanese
// voice explicitly, and if the device hasn't got one we say so and hide the buttons rather
// than play something misleading.
function refreshVoices() {
    if (!speechSynth) return;
    if (!ttsPlaying && speechSynth.speaking) speechSynth.cancel(); // clear a queue wedged by an earlier page
    const voices = speechSynth.getVoices();
    if (!voices.length) return; // the list loads asynchronously; wait for voiceschanged
    voicesSeen = true;
    jaVoice = voices.find(v => /^ja\b/i.test(v.lang || '')) || null;
    updateSpeakAvailability();
}

// Only hide once we have actually seen a voice list and it had no Japanese in it. A browser
// that never reports voices at all keeps the buttons: playback may still work, and removing a
// working feature on a guess is the worse mistake.
function speakUnavailable() {
    return !speechSynth || (voicesSeen && !jaVoice);
}

function updateSpeakAvailability() {
    const note = document.getElementById('speak-unavailable');
    if (note) {
        note.textContent = window.t('reading.noJaVoice');
        if (speakUnavailable()) showEl(note); else hideEl(note);
    }
    const hintSpeak = document.getElementById('hint-speak-btn');
    if (hintSpeak) {
        if (speakUnavailable()) hideEl(hintSpeak); else showEl(hintSpeak);
    }
    renderSkippedList();
}

// Matching is suspended while we're the ones making noise. The microphone is usually still
// open and the speakers are right next to it, so otherwise the page hears its own playback
// and walks the cursor forward on it -- the reader would tap "hear this word" and watch the
// highlight move on its own.
function setTtsSpeaking(on) {
    clearTimeout(ttsClearTimer);
    if (on) {
        ttsSpeaking = true;
        // Failsafe: not every browser fires onend reliably, and matching must never be left
        // switched off because a word failed to finish speaking.
        ttsClearTimer = setTimeout(() => { ttsSpeaking = false; }, 6000);
    } else {
        // Long enough to cover the recognizer's own lag, not just the audio. Results arrive
        // up to a second after the sound that produced them, so a short tail let a transcript
        // *of our own playback* land just after the guard lifted -- harmless for one word, but
        // sentence playback speaks words ahead of the cursor and could walk it through them.
        // A reader resuming immediately loses nothing: interim results accumulate, so what
        // they say during this window still arrives in the next one.
        ttsClearTimer = setTimeout(() => { ttsSpeaking = false; }, 1200);
    }
}

// Speaks the word's *reading*, not its written form: the reading is the pronunciation this
// passage intends, and handing a synthesizer bare kanji lets it choose a different one --
// exactly the confusion the reader is trying to resolve.
// Chrome's speech synthesizer needs more care than the API suggests, and every one of these
// guards is for a way it truncates audio.
// Windows powers the audio output down after a short idle and swallows the first fraction of
// a second on waking it. A Japanese word at teaching pace runs about a second, so that can be
// most of it -- or all of it, leaving only the faint click of the device starting, which is
// what "some words just aren't there" turned out to be. Losing the opening mora is worse than
// losing any other part: こんしゅう arriving as んしゅう is not a clipped word, it is a
// different one, which defeats the whole point of playing it back.
//
// A pause marker in front of the text buys a couple of hundred milliseconds and is not
// reliably enough. Holding an inaudible tone on the output keeps the device awake so speech
// starts the instant it is asked for. Set up from the button press, because that is the user
// gesture the autoplay policy requires, and released when the page is hidden so nothing is
// held open in a background tab.
function ensureAudioAwake() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx || awakeCtx) return;
    try {
        awakeCtx = new Ctx();
        const gain = awakeCtx.createGain();
        // Inaudible, but deliberately not zero: a truly silent stream is one the system is
        // free to idle out again, which would put us back where we started.
        gain.gain.value = 0.0001;
        awakeOsc = awakeCtx.createOscillator();
        awakeOsc.frequency.value = 60;
        awakeOsc.connect(gain);
        gain.connect(awakeCtx.destination);
        awakeOsc.start();
        if (awakeCtx.state === 'suspended') awakeCtx.resume();
    } catch (e) {
        releaseAudioAwake(); // no keep-alive; playback still works, it may just clip
    }
}

function releaseAudioAwake() {
    if (awakeOsc) { try { awakeOsc.stop(); } catch (e) { /* already stopped */ } awakeOsc = null; }
    if (awakeCtx) { awakeCtx.close().catch(() => {}); awakeCtx = null; }
}

function speak(text, rate) {
    if (!speechSynth || !text || speakUnavailable()) return;
    ensureAudioAwake();

    const start = () => {
        const utter = new SpeechSynthesisUtterance(TTS_LEAD_IN + text);
        utter.lang = 'ja-JP';
        if (jaVoice) utter.voice = jaVoice;
        // the page's own rate for this kind of read-aloud, times the speed chosen in Settings
        utter.rate = rate * (window.KhanAudio ? KhanAudio.ttsRate() : 1);
        utter.onend = endPlayback;
        utter.onerror = endPlayback;

        // Held in a variable that outlives this function on purpose, and this is the big one.
        // Chrome collects an utterance that nothing references while it is still being
        // spoken: the audio stops dead partway through, or never starts at all if the collect
        // beats the synthesizer to it. A local const is unreachable the moment speak()
        // returns, so which of those happened came down to GC timing -- that is the reported
        // "random": some words losing their end, some never playing.
        ttsUtterance = utter;

        ttsPlaying = true;
        setTtsSpeaking(true);

        // Chrome also pauses the synthesizer by itself partway through longer utterances.
        // resume() on a timer is the standing workaround, and is a no-op when nothing is
        // paused.
        clearInterval(ttsKeepAlive);
        ttsKeepAlive = setInterval(() => {
            if (speechSynth.speaking) speechSynth.resume();
            else clearInterval(ttsKeepAlive);
        }, 4000);

        speechSynth.speak(utter);
    };

    // cancel() immediately before speak() truncates the utterance that follows it, so it is
    // only used to interrupt something genuinely playing, and the replacement waits for the
    // queue to actually clear rather than racing it.
    if (ttsPlaying) {
        speechSynth.cancel();
        ttsPlaying = false;
        setTimeout(start, 120);
    } else {
        start();
    }
}

function endPlayback() {
    clearInterval(ttsKeepAlive);
    ttsKeepAlive = null;
    ttsPlaying = false;
    ttsUtterance = null;
    setTtsSpeaking(false);
}

// The word on its own, from its *reading* rather than its written form: the reading is the
// pronunciation this passage intends, and handing a synthesizer bare kanji lets it choose a
// different one -- 行った alone could come back as itta or okonatta, which is exactly the
// confusion the reader is trying to resolve. A beat under conversational pace, since this is
// a word being taught rather than read out.
function speakWord(w) {
    if (!w) return;
    speak(w.reading || w.surface, 0.85);
}

// The word in its sentence, from the written form. Japanese pitch accent and intonation are
// contextual -- a word in isolation and the same word mid-sentence are not the same sound --
// and the surrounding text is also what lets the synthesizer resolve the reading itself. Near
// natural pace, because the point here is how it sounds in real speech.
function speakSentence(sentence) {
    if (!sentence) return;
    speak(sentence, 0.95);
}

function speakButton(glyph, labelKey, onPlay) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'speak-btn';
    btn.textContent = glyph;
    btn.dataset.label = labelKey;
    btn.title = window.t(labelKey);
    btn.setAttribute('aria-label', window.t(labelKey));
    btn.addEventListener('click', (e) => { e.stopPropagation(); onPlay(); });
    return btn;
}

// The sentence a word sits in, for playback in context. Sentence boundaries are the passage's
// own terminators; commas are not boundaries, since a clause on its own carries the wrong
// intonation for the word inside it.
function sentenceTextAt(idx) {
    const isEnd = (w) => w.sym && /[。！？!?]/.test(w.surface);
    let from = idx;
    while (from > 0 && !isEnd(words[from - 1])) from--;
    let to = idx;
    while (to < words.length - 1 && !isEnd(words[to])) to++;
    return words.slice(from, to + 1).map(w => w.surface).join('').trim();
}

// Records a skipped word together with the sentence it came from, so it can be played back
// both ways later -- the list outlives the cursor, so the context has to be captured now.
function recordSkippedAt(idx) {
    const w = words[idx];
    if (!w || w.sym) return;
    skippedWords.push(Object.assign({}, w, { sentence: sentenceTextAt(idx) }));
}

// ---------------------------------------------------------------------------
// Voice gate — our own read of the microphone, used to vet the recognizer's output
// ---------------------------------------------------------------------------
function voiceThreshold() {
    return Math.max(Math.min(noiseFloor, VOICE_FLOOR_CAP) * VOICE_MARGIN, VOICE_FLOOR_MIN);
}

function voiceGateActive() {
    return voiceGateReady && !voiceGateDisabled;
}

// The gate can only ever be a filter on top of recognition, never a prerequisite for it: if our
// analyser reads silence while Chrome is plainly transcribing speech, the analyser is the thing
// that's wrong (a different input device, a mic quieter than the threshold), and a reader who
// can't advance at all is far worse off than one who occasionally skips a word. So after a run
// of rejections it stands down for the session and says so.
function noteGateReject() {
    consecutiveGateRejects++;
    if (consecutiveGateRejects < VOICE_MAX_REJECTS) return;
    voiceGateDisabled = true;
    document.getElementById('reader-status').textContent = window.t('reading.gateOff');
}

function renderLevel(rms) {
    const fill = document.getElementById('reader-level-fill');
    if (!fill) return;
    const threshold = voiceThreshold();
    // Scaled so the threshold sits at a third of the track: the bar is there to answer "is it
    // hearing me, and is that enough?", which needs the threshold visible, not just the level.
    const pct = Math.max(0, Math.min(1, rms / (threshold * 3))) * 100;
    fill.style.width = pct.toFixed(1) + '%';
    fill.classList.toggle('over', rms >= threshold);

    // Feed the same level to the word being read, where --v drives how far the gold fills it (see
    // .reader-word.current in reading.css). Scaled against twice the threshold rather than the
    // bar's three times: the bar exists to show where the threshold sits, the word exists to show
    // that something is listening, and it should reach the top of its travel at an ordinary
    // speaking volume rather than only when you are loud.
    const cur = document.querySelector('.reader-word.current');
    if (cur) cur.style.setProperty('--v', Math.max(0, Math.min(1, rms / (threshold * 2))).toFixed(3));
}

// Sorted-sample estimate of the background level; see VOICE_FLOOR_PERCENTILE.
function quietLevel(samples) {
    if (!samples.length) return 0;
    const sorted = samples.slice().sort((a, b) => a - b);
    return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * VOICE_FLOOR_PERCENTILE))];
}

// The gate's own microphone stream, or null when there is to be no gate: no Web Audio, a
// phone, permission refused, or the reader stopped while the permission prompt was open.
async function openGateStream() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
    // NOT ON A PHONE. This gate opens its OWN getUserMedia stream and holds it for the whole
    // session, alongside the one SpeechRecognition needs. Desktop Chrome lets two consumers
    // share a microphone; Android effectively does not -- the gate takes it and the recognizer
    // is handed silence. The symptom is exact and was reported that way: the level meter moves,
    // so the mic is plainly working, and the cursor never advances, because no transcript ever
    // arrives. Recognition is the feature; this is a filter on top of it, and the file already
    // says a filter must never be a prerequisite (see noteGateReject). So on a touch device the
    // gate simply does not run, and the reader gets its microphone back.
    // Checked on pointer coarseness rather than a user-agent string: what matters is whether
    // this is the kind of device whose mic is exclusive, and a desktop with a touchscreen
    // losing the gate costs only some noise rejection.
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return null;
    const generation = recognitionGeneration;
    let stream;
    try {
        // autoGainControl off deliberately: it pulls quiet noise up toward speech level, which
        // is the exact distinction this gate exists to make.
        const chosen = window.KhanAudio ? KhanAudio.mic() : '';
        const audio = { echoCancellation: true, noiseSuppression: true, autoGainControl: false };
        if (chosen) audio.deviceId = { ideal: chosen };
        stream = await navigator.mediaDevices.getUserMedia({ audio });
    } catch (e) {
        return null; // no gate, and recognition carries on exactly as it did before
    }
    if (generation !== recognitionGeneration || !listening) {
        stream.getTracks().forEach(t => t.stop()); // stopped while we were awaiting permission
        return null;
    }
    return stream;
}

// A FROZEN METER IS A DEAD GATE, AND A DEAD GATE REJECTS EVERYTHING. If the recognizer
// takes the microphone back -- which it does on a restart, and restarts are routine --
// our track ends and the analyser reads zeros for the rest of the session. The meter
// stops moving, which is the visible half; the damaging half is that lastVoiceAt stops
// updating, so voiceGateActive() then discards every transcript as room noise and the
// cursor stops even though recognition is working perfectly. Reported exactly that way:
// the volume stops moving and reading the word again a few times eventually gets
// through, which is the reject latch slowly giving up.
// So notice it directly rather than waiting for the latch: a track that has ended, or a
// context that is no longer running, means this gate has nothing left to say.
function gateHasDied() {
    const track = micStream && micStream.getAudioTracks()[0];
    return !track || track.readyState === 'ended' || (audioCtx && audioCtx.state === 'closed');
}

function rmsOf(buf) {
    let sum = 0;
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    return Math.sqrt(sum / buf.length);
}

async function startVoiceGate() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const stream = await openGateStream();
    if (!stream) return;
    micStream = stream;
    audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.1;
    audioCtx.createMediaStreamSource(micStream).connect(analyser);

    const buf = new Float32Array(analyser.fftSize);
    noiseFloor = 0;
    voiceGateReady = false;
    consecutiveGateRejects = 0;
    const calibrationEndsAt = Date.now() + VOICE_CALIBRATION_MS;
    document.getElementById('reader-level').classList.add('active');

    const calibrationSamples = [];
    const recent = [];

    levelTimer = setInterval(() => {
        if (gateHasDied()) {
            // stopVoiceGate() clears voiceGateReady, and voiceGateActive() needs it -- so the
            // gate is open from here on and every transcript passes. Setting voiceGateDisabled
            // as well would read as the belt to that braces and is not: stopVoiceGate() resets
            // it to false on its way out.
            stopVoiceGate();
            return;
        }
        analyser.getFloatTimeDomainData(buf);
        const rms = rmsOf(buf);
        const now = Date.now();
        if (now < calibrationEndsAt) {
            calibrationSamples.push(rms);
            return;
        }
        if (!voiceGateReady) noiseFloor = quietLevel(calibrationSamples);
        voiceGateReady = true;

        // Keep following the room, downward only. Calibration is 700 ms long and starts on the
        // button press, so it can easily land on the one noisy moment of the session; without
        // this, that moment would hold the bar up for the whole passage and every transcript
        // under it would be discarded as room noise. Our own playback is excluded for the same
        // reason it is excluded below -- it is not the room, it is us.
        if (!ttsSpeaking) {
            recent.push(rms);
            if (recent.length > VOICE_FLOOR_WINDOW) recent.shift();
            if (recent.length === VOICE_FLOOR_WINDOW) {
                const settled = quietLevel(recent);
                if (settled < noiseFloor) noiseFloor = settled;
            }
        }
        // The analyser hears the speakers as readily as it hears the reader, so playback would
        // otherwise refresh lastVoiceAt and leave the gate wide open for a stray transcript
        // arriving just after it. The meter still moves, which is honest: that really is sound
        // in the room.
        if (rms >= voiceThreshold() && !ttsSpeaking) lastVoiceAt = now;
        renderLevel(rms);
    }, VOICE_LEVEL_POLL_MS);
}

// Stopping recognition is not a reason to stop talking -- pressing Stop, or finishing a text
// on a skip, should still let the word you just asked for finish. Leaving the passage is.
function cancelPlayback() {
    if (speechSynth && ttsPlaying) {
        speechSynth.cancel();
        endPlayback();
    }
}

function stopVoiceGate() {
    clearInterval(levelTimer);
    levelTimer = null;
    if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
    if (audioCtx) { audioCtx.close().catch(() => {}); audioCtx = null; }
    analyser = null;
    voiceGateReady = false;
    voiceGateDisabled = false;
    consecutiveGateRejects = 0;
    const level = document.getElementById('reader-level');
    if (level) level.classList.remove('active');
    const fill = document.getElementById('reader-level-fill');
    if (fill) { fill.style.width = '0%'; fill.classList.remove('over'); }
    // Drop the word's fill back to rest too. renderLevel stops being called when the gate closes,
    // so without this the highlight freezes at whatever volume it last saw -- a word left looking
    // mid-syllable on a page that is no longer listening.
    document.querySelectorAll('.reader-word').forEach(el => el.style.removeProperty('--v'));
}

// ---------------------------------------------------------------------------
// Speech recognition
// ---------------------------------------------------------------------------
// False, having told the reader why, when recognition cannot work here at all.
function recognitionCanStart() {
    // SpeechRecognition needs a secure origin. Served over plain http on a LAN address the
    // constructor still exists and start() fails as 'not-allowed' -- which reads as "you denied
    // the microphone" and sends people into their browser settings for a permission that was
    // never the problem. Checking up front lets us name the actual cause.
    if (!window.isSecureContext) {
        failListening(window.t('reading.insecureOrigin'));
        return false;
    }
    // Chrome streams the audio out to a remote service, so offline there is nothing to
    // recognize -- and the PWA means this page opens offline perfectly happily.
    if (navigator.onLine === false) {
        failListening(window.t('reading.speechOffline'));
        return false;
    }
    return true;
}

// What the recognizer heard, as normalized strings: its best guess first, then the runners-up.
// null when the transcript should be ignored outright.
function heardChunks(event) {
    let primary = '';
    const alternates = [];
    let isFinal = false;
    let confidence = 0;
    for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        isFinal = result.isFinal;
        confidence = Math.max(confidence, result[0].confidence || 0);
        primary += result[0].transcript;
        for (let a = 1; a < result.length; a++) alternates.push(transcriptForMatch(result[a].transcript));
    }
    // Chrome scores finals and leaves interim at 0, so this only ever judges a committed
    // transcript -- and only a badly unsure one, which is the shape noise takes.
    if (isFinal && confidence > 0 && confidence < MIN_CONFIDENCE) return null;
    return { chunks: [transcriptForMatch(primary), ...alternates], isFinal };
}

// Only file a passed-over word as skipped if this transcript doesn't contain it
// either. Jumping to the furthest match is right, but the words between the cursor
// and that match were usually spoken in the very same breath -- the panel is
// headed "words the voice matcher jumps past without hearing directly", and
// recording ones it demonstrably did hear made it useless: reading the opening
// line of the first passage perfectly filed its first two words as skipped.
function recordUnheardBefore(matchPos, chunks) {
    let idx = currentIdx;
    while (idx < matchPos) {
        const w = words[idx];
        if (!w.sym) {
            const heard = chunks.some(c => spellingsOf(w).some(sp => c.includes(sp)));
            if (!heard) recordSkippedAt(idx);
        }
        idx = firstNonSymbolIndex(words, idx + 1);
    }
    renderSkippedList();
}

function onSpeechResult(event) {
    restartAttempts = 0; // audio is flowing, so the restart budget is not being spent

    if (ttsSpeaking) return; // that is the page's own playback, not the reader

    const heard = heardChunks(event);
    if (!heard) return;
    const { chunks, isFinal } = heard;

    // Nothing was actually said recently enough to explain this transcript, so it is the
    // room, not the reader. Drop it rather than walk the cursor forward on a cough.
    // ONLY A SHORT TRANSCRIPT IS SCREENED (2026-12-15). Noise turns into a syllable or two (「はい」),
    // never into a clause of the passage; but a quiet PC microphone sits below the gate's bar
    // while the recognizer hears it perfectly, and the gate threw away the reader's first two
    // sentences on every Start before standing down.
    if (chunks[0].length < GATE_MAX_CHARS && voiceGateActive() && Date.now() - lastVoiceAt > VOICE_GRACE_MS) {
        noteGateReject();
        return;
    }
    consecutiveGateRejects = 0;

    // Interim results are the recognizer's still-changing, speculative guess about an
    // utterance in progress -- it can predict text ahead of what's actually been said yet.
    // Searching several words ahead against THAT was causing the cursor to fast-forward
    // mid-word, before the reader had even finished speaking. So: while a result is still
    // interim, only match the exact current word (the original, conservative behavior).
    // Only once the recognizer commits to a final transcript for a phrase do we widen the
    // search and catch up on anything genuinely missed within it -- a single word ASR
    // misheard (an unusual kanji reading, an okurigana form it didn't expect) would
    // otherwise stall the reader forever even after reading straight past it out loud.
    const windowSize = isFinal ? READ_AHEAD_WORDS : 1;
    const positions = nextWordPositions(currentIdx, windowSize);
    let matchPos = matchTranscript(chunks[0], positions, isFinal);
    // The runner-up transcripts are a rescue for a script mismatch (コーヒー heard for a
    // passage's こうひい), so they are only consulted when the recognizer's own best guess
    // matched nothing, and they are never allowed to drive a multi-word jump.
    if (matchPos === -1) {
        for (let i = 1; i < chunks.length && matchPos === -1; i++) {
            matchPos = matchTranscript(chunks[i], positions, false);
        }
    }
    // Still nothing, on a committed phrase: has the reader simply moved on to the next sentence?
    if (matchPos === -1 && isFinal) matchPos = matchFromNextSentence(chunks[0]);
    if (matchPos === -1) return;
    recordUnheardBefore(matchPos, chunks);
    advanceTo(matchPos + 1);
    // A SECOND MISHEARD WORD IN ONE PHRASE (2026-12-15, found on real people's recordings, FLEURS).
    // 「ラッカ・シンが先頭に立ってバジャンを歌いました」 heard as 「落下 神が先頭に立ってパジャマを歌いました」:
    // the first name and the jump past it spent the gap allowance, the match stopped at 立って, and
    // 「を歌いました」, heard perfectly, was later filed as skipped. So a committed phrase is followed on
    // past the word it stopped at, as long as what comes after it still reads as a run.
    for (let more = 0; isFinal && more < 3 && currentIdx < words.length; more++) {
        const next = matchFromNextSentence(chunks[0]);
        if (next === -1) break;
        recordUnheardBefore(next, chunks);
        advanceTo(next + 1);
    }
}

// CATCHING UP TO THE READER (2026-12-15). A word the recognizer writes some other way near the end
// of a sentence (いい heard as 良い, 実に as ミニ) leaves the cursor there, and the reader, rightly,
// reads on. The next sentence then arrives perfectly heard and still matched nothing: the search
// starts at the cursor and gives up after MAX_CHAIN_GAPS missing words, and the two or three words
// left in the old sentence were enough. Replaying Google's own transcripts showed one such word
// stalling every remaining sentence of the passage. The same happens inside a sentence: 「外の音が
// 急に遠くなります」 heard as 「街の 遠賀 急に遠くなります」 matched nothing at 外, and 急に遠くなります,
// heard perfectly, was later filed as skipped. So a committed phrase that matched nothing is tried
// from every word ahead, up to the end of the next two sentences, nearest first, and taken where
// it reads as a run: a distinctive word (kanji, or two kana or more) found in it, and at least
// CATCH_UP_WORDS words following on from there in order.
const CATCH_UP_SENTENCES = 2;
const CATCH_UP_WORDS = 3;
function isDistinctive(w) {
    const s = normalizeForMatch(w.surface);
    return KANJI_CHAR.test(s) || Math.max(s.length, normalizeForMatch(w.reading || '').length) >= MIN_JUMP_TOKEN_LEN;
}
// Where, in a transcript, the words just read last appear in order, one straight after another:
// the end of that run, or 0. A final result re-sends the whole phrase the cursor has already
// followed word by word, and that part is not new reading.
function endOfWordsRead(text) {
    const seq = anchorIndices();
    if (!seq.length) return 0;
    let best = 0, from = 0, head;
    while ((head = findWord(words[seq[0]], text, from))) {
        let end = head.end, ok = true;
        for (let k = 1; k < seq.length && ok; k++) {
            const h = findWord(words[seq[k]], text, end);
            if (h && h.at === end) end = h.end; else ok = false;
        }
        if (ok) best = end;
        from = head.at + 1;
    }
    return best;
}

function matchFromNextSentence(fullText) {
    // Only what follows the words already read can be new reading. Without this the catch-up
    // found 「たくさんありました」, re-sent in the final of a sentence the cursor had already
    // followed, again in a LATER sentence (会議がたくさんありました) and jumped there.
    const text = fullText.slice(endOfWordsRead(fullText));
    if (!text) return -1;
    // the furthest word the search may start from: the end of the second sentence ahead
    let limit = currentIdx;
    for (let n = 0; n <= CATCH_UP_SENTENCES && limit < words.length; n++) {
        while (limit < words.length && !/[。！？]/.test(words[limit].surface)) limit++;
        if (n < CATCH_UP_SENTENCES) limit++;
    }
    for (let s = firstNonSymbolIndex(words, currentIdx + 1); s < Math.min(limit, words.length); s = firstNonSymbolIndex(words, s + 1)) {
        if (!isDistinctive(words[s])) continue;
        const head = findWord(words[s], text, 0);
        if (!head) continue;
        const positions = nextWordPositions(s, READ_AHEAD_WORDS);
        const pos = matchTranscript(text.slice(head.at), positions, true);
        // The last words of a passage cannot make a run of three: there, two reaching its end will do
        // (「様相を呈し始めます」 heard 「様相を呈示 始めます」 left the reader one word from the end).
        const run = positions.indexOf(pos) + 1;
        if (pos !== -1 && (run >= CATCH_UP_WORDS || (run >= 2 && firstNonSymbolIndex(words, pos + 1) >= words.length))) return pos;
    }
    return -1;
}

// Chrome ends continuous recognition after a silence gap, so restarting is normal and
// is what keeps a session alive. It used to be unconditional, which turned any
// permanently failing service (offline, no input device) into a silent infinite restart
// loop with the button still cheerfully reading "Listening...". Only *rapid* restarts
// count against the budget -- a reader pausing to work out a kanji leaves seconds
// between them, a failure loop leaves milliseconds.
function onSpeechEnd(generation) {
    const stale = () => generation !== recognitionGeneration || !listening;
    const now = Date.now();
    if (now - lastRestartAt > RESTART_STREAK_WINDOW_MS) restartAttempts = 0;
    lastRestartAt = now;
    if (restartAttempts >= MAX_RESTART_ATTEMPTS) {
        failListening(window.t('reading.speechStalled'));
        return;
    }
    restartAttempts++;
    // THE RESTART IS DEFERRED, AND A THROW IS NOT FATAL -- this is what made the reader
    // give up almost immediately on a phone. Android Chrome does not honour
    // `continuous = true`: it ends the session after each utterance, so onend fires
    // constantly rather than only after a long silence. Calling start() synchronously from
    // inside onend then lands while the previous session is still releasing, which throws
    // InvalidStateError -- and the old code treated that one throw as permanent failure.
    // On a desktop, where onend is rare, it almost never happened; on a phone it is the
    // normal path, which is why the reader "works even less on mobile".
    // So: let the engine finish tearing down, then start; and if it is still not ready,
    // wait longer and try once more before saying anything to the reader.
    window.setTimeout(() => {
        if (stale()) return;
        try {
            startRecognizer();
        } catch (e) {
            window.setTimeout(() => {
                if (stale()) return;
                try {
                    startRecognizer();
                } catch (e2) {
                    failListening(window.t('reading.speechStalled'));
                }
            }, RESTART_RETRY_MS);
        }
    }, RESTART_DELAY_MS);
}

function onSpeechError(event) {
    switch (event.error) {
        case 'aborted':
            break; // our own stop(), or a navigation -- nothing worth reporting
        case 'no-speech':
            // Not fatal (onend restarts us), but worth saying: a muted mic, or one pointed
            // at the wrong input device, looks exactly like "listening" otherwise.
            document.getElementById('reader-status').textContent = window.t('reading.noSpeech');
            break;
        case 'not-allowed':
        case 'service-not-allowed':
            failListening(window.t('reading.micDenied'));
            break;
        case 'audio-capture':
            failListening(window.t('reading.noMic'));
            break;
        case 'network':
            failListening(window.t('reading.speechOffline'));
            break;
        default:
            failListening(window.tf('reading.speechError', { error: event.error }));
    }
}

// THE CHOSEN MICROPHONE (Settings, 2026-11-19). Speech recognition listens to the device's default
// microphone unless start() is handed an audio track, which recent Chrome and Edge accept. So when
// a microphone has been chosen, its track is opened once and every start and restart is given it.
// Not on a phone: there one app has the microphone at a time (the voice gate already stands down
// there for that reason), so a second stream would hand the recogniser silence.
let chosenMicTrack = null;
async function openChosenMic() {
    const id = window.KhanAudio ? KhanAudio.mic() : '';
    if (!id || !navigator.mediaDevices || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return null;
    if (chosenMicTrack && chosenMicTrack.readyState === 'live') return chosenMicTrack;
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: { exact: id } } });
        chosenMicTrack = stream.getAudioTracks()[0] || null;
    } catch (e) {
        chosenMicTrack = null;   // the device has gone, or permission was refused: use the default
    }
    return chosenMicTrack;
}
function closeChosenMic() {
    if (chosenMicTrack) { try { chosenMicTrack.stop(); } catch (e) { /* already ended */ } chosenMicTrack = null; }
}
// start() with the chosen track where there is one. A browser that does not take a track ignores
// the argument; one that rejects it (a TypeError) is started the old way instead.
function startRecognizer() {
    if (chosenMicTrack && chosenMicTrack.readyState === 'live') {
        try { recognition.start(chosenMicTrack); return; } catch (e) { if (!(e instanceof TypeError)) throw e; }
    }
    recognition.start();
}

function startRecognition() {
    if (!SpeechRecognitionCtor || !recognitionCanStart()) return;

    // Every handler checks this first: a session that has been stopped or replaced must not
    // act on an event that was already on its way.
    const generation = ++recognitionGeneration;
    const current = () => generation === recognitionGeneration;
    recognition = new SpeechRecognitionCtor();
    recognition.lang = 'ja-JP';
    recognition.continuous = true;
    recognition.interimResults = true;
    // ASR's second and third guesses are often the one that matches the passage -- it hears a
    // reading correctly but writes it in the wrong script, or picks the commoner homophone.
    recognition.maxAlternatives = MAX_ALTERNATIVES;

    recognition.onresult = (event) => { if (current()) onSpeechResult(event); };
    recognition.onend = () => { if (current() && listening) onSpeechEnd(generation); };
    recognition.onerror = (event) => { if (current()) onSpeechError(event); };

    // Opening the chosen microphone is quick but asynchronous; with none chosen it resolves at once.
    openChosenMic().then(() => {
        if (!current()) return;
        try {
            startRecognizer();
        } catch (e) {
            failListening(window.t('reading.speechStalled'));
            return;
        }
        startVoiceGate(); // async, deliberately not awaited: recognition must not wait on it
    });
}

function stopRecognition() {
    listening = false;
    recognitionGeneration++;
    restartAttempts = 0;
    if (recognition) {
        // Every handler is detached, not just onend: a late onresult from a stopped instance
        // was still able to advance the cursor after the reader hit Stop or backed out.
        recognition.onend = null;
        recognition.onresult = null;
        recognition.onerror = null;
        try { recognition.stop(); } catch (e) { /* never successfully started */ }
        recognition = null;
    }
    stopVoiceGate();
    closeChosenMic();
    clearTimeout(stallTimer);
    hideEl(document.getElementById('hint-popup'));
    updateMicButton();
}

// Stop listening and say why. Every dead end below routes through here so the mic button and
// the status line can never disagree about whether we're still listening.
function failListening(message) {
    stopRecognition();
    document.getElementById('reader-status').textContent = message;
}

function updateMicButton() {
    const level = document.getElementById('reader-level');
    if (level) level.title = window.t('reading.micLevel');
    const btn = document.getElementById('reader-mic-btn');
    btn.innerHTML = listening
        ? `&#9724; ${escapeHtml(window.t('reading.stop'))}`
        : `&#127908; ${escapeHtml(window.t('reading.startReading'))}`;
}

document.getElementById('reader-mic-btn').addEventListener('click', () => {
    if (!SpeechRecognitionCtor) return;
    if (listening) {
        stopRecognition();
        document.getElementById('reader-status').textContent = '';
    } else {
        listening = true;
        updateMicButton();
        document.getElementById('reader-status').textContent = window.t('reading.listening');
        startRecognition();
        resetStallTimer();
    }
});

// Manual escape hatch: if ASR just won't catch a word (rare vocabulary, background noise,
// an accent it struggles with), the reader shouldn't be a dead end.
document.getElementById('reader-skip-btn').addEventListener('click', () => {
    if (currentIdx >= words.length) return;
    const skipped = words[currentIdx];
    // A skip is the clearest failure signal on this page: the reader stopped because they could
    // not say it.
    if (window.recordWordAttempt) window.recordWordAttempt({ source: 'reading', word: skipped.surface, correct: false });
    recordSkipped(currentIdx);
    // Skipping is the moment you most want to hear the word -- not being able to say it is
    // why it was skipped. Spoken before advancing, so that finishing a text on a skip still
    // plays it rather than being cut off by the completion.
    speakWord(skipped);
    advanceWord();
});

// ---------------------------------------------------------------------------
// Wiring
// ---------------------------------------------------------------------------
// See game.js's identical comment: data-i18n only covers text set once at parse time, so a
// language switch needs the currently-visible dynamic pane re-rendered to pick up the change.
document.addEventListener('sitelangchange', () => {
    if (document.getElementById('reader-section').classList.contains('hidden')) relabelSelect();
    else if (!document.getElementById('reader-section').classList.contains('hidden')) {
        if (readerTitle) document.getElementById('reader-title').textContent = readerTitle();
        document.querySelectorAll('#reader-passage .reader-word[title]').forEach(s => { s.title = window.t('reading.hearWord'); });
        document.querySelectorAll('#reader-section .speak-btn[data-label]').forEach(b => {
            b.title = window.t(b.dataset.label);
            b.setAttribute('aria-label', window.t(b.dataset.label));
        });
        renderReaderRail();
        railMicNote();
        document.getElementById('reader-progress').textContent = window.tf('reading.wordsCount', {
            n: words.slice(0, currentIdx).filter(w => !w.sym).length,
            total: words.filter(w => !w.sym).length,
        });
        updateMicButton();
        renderSkippedList();
        const hintSpeak = document.getElementById('hint-speak-btn');
        hintSpeak.title = window.t('reading.hearWord');
        hintSpeak.setAttribute('aria-label', window.t('reading.hearWord'));
        const note = document.getElementById('speak-unavailable');
        if (note) note.textContent = window.t('reading.noJaVoice');
    }
});

document.getElementById('level-select-back-btn').addEventListener('click', backToTrackSelect);
document.getElementById('skipped-open-btn').addEventListener('click', () => {
    setSkippedPanel(!document.querySelector('.reading-main').classList.contains('show-rail'));
});
document.getElementById('rail-close-btn').addEventListener('click', () => setSkippedPanel(false));
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.querySelector('.reading-main.show-rail')) setSkippedPanel(false);
});
// The reader goes back to the level select, which now carries the text list in its own panel.
document.getElementById('reader-back-btn').addEventListener('click', backToLevelSelect);
// Nothing is held open in a background tab; the next press sets it up again.
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        if (speechSynth && ttsPlaying) { speechSynth.cancel(); endPlayback(); }
        releaseAudioAwake();
    }
});
window.addEventListener('pagehide', releaseAudioAwake);

document.getElementById('hint-speak-btn').addEventListener('click', () => speakWord(words[currentIdx]));
if (speechSynth) {
    refreshVoices();
    speechSynth.addEventListener('voiceschanged', refreshVoices);
}
if (speakUnavailable()) hideEl(document.getElementById('hint-speak-btn'));

document.getElementById('complete-next-btn').addEventListener('click', goToNextText);
document.getElementById('complete-levels-btn').addEventListener('click', () => {
    clearTimeout(autoAdvanceTimer);
    hideEl(document.getElementById('complete-modal'));
    showLevelSelect(currentTrack);
});

window.onAuthChange(async (session) => {
    await loadProgress();
    if (session && pendingGuestCompletions.length) {
        const toSave = pendingGuestCompletions;
        pendingGuestCompletions = [];
        for (const { trackId, textId } of toSave) {
            await saveCompletion(trackId, textId);
        }
    }
});

// A section shown with showEl starts at the top of the page (see showEl in auth-shared.js);
// this stops the browser restoring an old offset over that on a reload or a Back.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

// ---------------------------------------------------------------------------
// Deep link from the dictionary's cross-tool badges: reading.html?text=<id> opens that passage
// directly instead of making you walk track → level → text to find it. Mirrors the ?kanji= block
// at the bottom of phonetics.js.
//
// The id is enough on its own — text ids are unique across the stages (n5n4-l9-3,
// n1-l2-3) — so the stage and level are looked up rather than passed, which keeps the URL
// short and means a renamed track does not invalidate a link someone saved.
//
// An unknown id falls through to the normal track select rather than erroring: the texts change,
// and a stale link should land you somewhere useful.
// ---------------------------------------------------------------------------
function findTextById(textId) {
    for (const track of READING_TRACKS) {
        for (const level of track.levels) {
            const i = level.texts.findIndex(t => t.id === textId);
            if (i >= 0) return { track, level, index: i };
        }
    }
    return null;
}

(function openDeepLinkedText() {
    const wanted = new URLSearchParams(window.location.search).get('text');
    if (!wanted) return;
    const found = findTextById(wanted);
    if (!found) return;
    startText(found.track, found.level, found.index);
})();
