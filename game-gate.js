// Word Match — the gate: five hexagonal JLPT nodes, each bursting into its twelve levels.
//
// Hexagons rather than the discs Phonetics Family's gate uses, because this game is played on
// hexagons: the gate shows the shape of the thing it opens. The twelve levels then land in the
// board's own 3/4/3/2 silhouette, so the level select is literally a picture of the board.
//
// Loaded after game-core.js and game-fx.js, before game.js. Reads progressCache, which game.js
// declares — safe because nothing here runs at load time; the first call comes from game.js's
// own start-up, by which point that binding is initialised.

const JLPT_TIERS = ['N5', 'N4', 'N3', 'N2', 'N1'];

// How many levels a tier holds, derived rather than written down: the tier size changed from 10
// to 12 when the September 2026 expansion landed, and a literal here is exactly the kind of
// thing that silently mislabels every level above the first tier.
function levelsPerTier() {
    return WORD_LEVELS.filter(l => l.jlpt === WORD_LEVELS[0].jlpt).length;
}

function levelsOfTier(jlpt) {
    return WORD_LEVELS.filter(l => l.jlpt === jlpt);
}

function levelNumberInTier(level) {
    return ((level.level - 1) % levelsPerTier()) + 1;
}

function levelTitle(level) {
    return `${level.jlpt} · ${window.tf('game.levelN', { n: levelNumberInTier(level) })}`;
}

function tierDone(jlpt) {
    return levelsOfTier(jlpt).filter(l => {
        const p = progressCache[l.level];
        return p && p.completed;
    }).length;
}

// --------------------------------------------------------------------- tiers
// The five tiers sit on a circle, not in a row: a dial you turn, the way Phonetics Family's
// gate reads, but in hexagons because this game is played on hexagons. N5 is at the top and the
// tiers run clockwise, so the easiest is where the eye lands first.
//
// The dial is square (see .gate-tiers), which is what lets one radius serve both axes -- on a
// rectangle the same percentage is a different distance across than down, and the circle comes
// out an ellipse.
const DIAL_R = 33;        // % of the dial, centre to node centre
const DIAL_NODE = 27;     // node width as % of the dial

function dialSlot(i, n) {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    const h = DIAL_NODE * 1.1547;
    return {
        left: 50 + DIAL_R * Math.cos(angle) - DIAL_NODE / 2,
        top: 50 + DIAL_R * Math.sin(angle) - h / 2,
        w: DIAL_NODE,
        h,
    };
}

function renderTierDial() {
    const wrap = document.getElementById('gate-tiers');
    wrap.innerHTML = '';
    JLPT_TIERS.forEach((jlpt, i) => {
        const node = document.createElement('button');
        node.type = 'button';
        node.className = 'hexnode';
        node.dataset.tier = jlpt;
        // The JLPT spectrum is declared once, in style.css, and used wherever a level badge or
        // dropdown link appears. Reusing it here means a tier is the same colour on this page
        // as it is in the nav and on the dashboard.
        node.style.setProperty('--node-fill', `var(--jlpt-${jlpt.toLowerCase()})`);
        node.style.setProperty('--node-ink', `var(--k-on-lv${jlpt.slice(1)})`);
        const s = dialSlot(i, JLPT_TIERS.length);
        node.style.left = s.left.toFixed(3) + '%';
        node.style.top = s.top.toFixed(3) + '%';
        node.style.width = s.w.toFixed(3) + '%';
        node.style.height = s.h.toFixed(3) + '%';
        node.style.animationDelay = (i * 0.07).toFixed(2) + 's';
        const done = tierDone(jlpt);
        node.innerHTML = `
            <span class="hexnode-tier">${escapeHtml(jlpt)}</span>
            <span class="hexnode-sub">${escapeHtml(window.t('game.tier.' + jlpt))}</span>
            <span class="hexnode-count">${done} / ${levelsPerTier()}</span>
        `;
        node.setAttribute('aria-label',
            `${jlpt} — ${window.t('game.tier.' + jlpt)}, ${done}/${levelsPerTier()}`);
        node.addEventListener('click', () => chooseTier(jlpt, node));
        node.addEventListener('pointerdown', () => CardSfx.wake());
        wrap.appendChild(node);
    });
}

// The chosen node travels to the middle of the dial, swells, and bursts into the tier's levels.
// The distance is measured at click time rather than written into the CSS, because where a node
// has to travel depends on where it happened to wrap to at this viewport width.
let gateBusy = false;
function chooseTier(jlpt, node) {
    if (gateBusy) return;
    gateBusy = true;
    activeTier = jlpt;
    Array.prototype.forEach.call(document.getElementById('gate-tiers').children,
        el => el.classList.remove('is-homing', 'is-returning'));

    const dial = document.getElementById('gate-tiers');
    const dialBox = dial.getBoundingClientRect();
    const cx = dialBox.left + dialBox.width / 2;
    const cy = dialBox.top + dialBox.height / 2;
    const nodeBox = node.getBoundingClientRect();
    node.style.setProperty('--fly-x', (cx - (nodeBox.left + nodeBox.width / 2)) + 'px');
    node.style.setProperty('--fly-y', (cy - (nodeBox.top + nodeBox.height / 2)) + 'px');
    node.classList.add('is-flying');

    // The others fall away ALONG THEIR OWN SPOKE rather than just fading: on a dial, out is the
    // direction that reads as "not this one", and a straight fade makes five nodes vanish like a
    // light switch.
    Array.prototype.forEach.call(dial.children, el => {
        if (el === node) return;
        const b = el.getBoundingClientRect();
        const dx = b.left + b.width / 2 - cx;
        const dy = b.top + b.height / 2 - cy;
        const len = Math.hypot(dx, dy) || 1;
        el.style.setProperty('--out-x', (dx / len * 90).toFixed(1) + 'px');
        el.style.setProperty('--out-y', (dy / len * 90).toFixed(1) + 'px');
        el.classList.add('is-fading');
    });
    // The deck being shuffled: the gate is about to deal twelve levels out of this node.
    CardSfx.shuffle();

    // Long enough for the travel and the swell to finish, since the burst is the pay-off and
    // cutting it short is what made the first version feel like a jump cut.
    window.setTimeout(() => {
        dial.hidden = true;
        showLevelField(jlpt);
        gateBusy = false;
    }, 980);
}

// --------------------------------------------------------------------- levels
// One honeycomb, laid out from a list of row lengths. Centring each row is what makes the shape
// mirror down the middle, which is the whole reason for 3/4/3/2.
function honeycomb(rows, cols) {
    const w = 100 / (cols + 0.5);
    const h = w * 1.1547;
    // 0.75, not 0.76. For a hexagon with vertices top and bottom and shoulders at 25%/75% of
    // its height, rows interlock when they step down exactly three quarters of that height --
    // then every one of a tile's six neighbours is the same distance away as the one beside it,
    // which is what a honeycomb looks like. Measured at 0.76: horizontal neighbours 124.44px
    // apart, diagonal ones ~125.7px, and the field read as unevenly spaced. hypot(w/2, 0.75h)
    // is exactly w when h is w * 1.1547, so 0.75 makes all six equal.
    const vStep = h * 0.75;
    const slots = [];
    rows.forEach((count, r) => {
        const x0 = (100 - count * w) / 2;
        for (let c = 0; c < count; c++) slots.push({ x: x0 + c * w, y: r * vStep, w, h });
    });
    return { slots, totalH: (rows.length - 1) * vStep + h };
}

function showLevelField(jlpt) {
    const panel = document.getElementById('gate-levels');
    const field = document.getElementById('gate-field');
    document.getElementById('gate-tier-name').textContent =
        `${jlpt} · ${window.t('game.tier.' + jlpt)}`;

    const levels = levelsOfTier(jlpt);
    const { slots, totalH } = honeycomb(MAIN_ROWS, MAIN_COLS);
    field.style.aspectRatio = `100 / ${totalH.toFixed(2)}`;
    field.innerHTML = '';
    fitField(field, totalH);

    // Each level flies out from the middle of the honeycomb, so the twelve read as one node
    // bursting rather than twelve appearing. The offset is per node, in its own units, so the
    // burst stays true at any width.
    const cxPct = 50, cyPct = 50;

    levels.forEach((level, i) => {
        const s = slots[i];
        if (!s) return;                       // a tier longer than the honeycomb: ignore the rest
        const progress = progressCache[level.level];
        const done = !!(progress && progress.completed);

        // How a level was beaten, not just whether. Perfectionist repaints the whole face in
        // gold; Time Attack sets sparks going inside it. They stack, because a level can be
        // taken under both.
        const marks = marksFor(level.level);
        const gotTime = !!marks.timeAttack;
        const gotPerfect = !!marks.perfectionist;

        const node = document.createElement('button');
        node.type = 'button';
        node.className = 'hexnode'
            + (done ? ' level-done' : '')
            + (gotPerfect ? ' mode-perfect' : '')
            + (gotTime ? ' mode-time' : '');
        node.style.left = s.x.toFixed(3) + '%';
        node.style.top = (s.y / totalH * 100).toFixed(3) + '%';
        node.style.width = s.w.toFixed(3) + '%';
        node.style.height = (s.h / totalH * 100).toFixed(3) + '%';
        node.style.animationDelay = (0.04 + i * 0.045).toFixed(3) + 's';
        if (!done) {
            node.style.setProperty('--node-fill', `var(--jlpt-${jlpt.toLowerCase()})`);
            node.style.setProperty('--node-ink', `var(--k-on-lv${jlpt.slice(1)})`);
        }

        const theme = level.themeKey ? window.t(level.themeKey) : '';
        const how = [gotPerfect && window.t('game.mode.perfectionist'),
                     gotTime && window.t('game.mode.timeAttack')].filter(Boolean).join(', ');
        // The level's full title and its marks are SPOKEN AFTER what is shown, not instead of it:
        // an aria-label replacing the visible "01 Days and dates" hid those words from voice
        // control, which goes by what is on screen (WCAG 2.5.3).
        node.innerHTML = `
            ${done ? '<span class="hexnode-check" aria-hidden="true">&#10003;</span>' : ''}
            <span class="hexnode-num">${String(levelNumberInTier(level)).padStart(2, '0')}</span>
            ${theme ? `<span class="hexnode-theme">${escapeHtml(theme)}</span>` : ''}
            ${done ? `<span class="hexnode-best">${escapeHtml(String(progress.best_moves))} ${escapeHtml(window.t('game.clicksShort'))}</span>` : ''}
            <span class="sr-only">, ${escapeHtml(levelTitle(level) + (how ? ', ' + how : ''))}</span>
        `;
        node.style.setProperty('--burst-x', ((cxPct - (s.x + s.w / 2)) * 1.6).toFixed(2) + '%');
        node.style.setProperty('--burst-y',
            ((cyPct - (s.y + s.h / 2) / totalH * 100) * 1.6).toFixed(2) + '%');
        // The sparks are CHILDREN here, unlike the bonus board's: a hexnode is clipped to its
        // own hexagon, so a child is clipped with it -- which is exactly what "inner sparkle"
        // needs. The bonus tile wanted sparks spilling past its edge and had to use siblings.
        if (gotTime) {
            // A welding arc, not a night sky: lots of specks, each alive for a fraction of a
            // second, thrown a short way in its own direction and gone. The randomised duration
            // matters as much as the delay -- sparks on one period read as a blinking pattern,
            // and the thing that makes a weld look like a weld is that it never repeats.
            for (let k = 0; k < 16; k++) {
                const sp = document.createElement('i');
                sp.className = 'node-spark';
                const angle = Math.random() * Math.PI * 2;
                const reach = 7 + Math.random() * 13;
                sp.style.left = (22 + Math.random() * 56).toFixed(0) + '%';
                sp.style.top = (26 + Math.random() * 46).toFixed(0) + '%';
                sp.style.setProperty('--dx', (Math.cos(angle) * reach).toFixed(1) + 'px');
                sp.style.setProperty('--dy', (Math.sin(angle) * reach).toFixed(1) + 'px');
                sp.style.setProperty('--spark-dur', (0.42 + Math.random() * 0.5).toFixed(2) + 's');
                sp.style.animationDelay = (Math.random() * 1.1).toFixed(2) + 's';
                node.appendChild(sp);
            }
        }

        node.addEventListener('click', () => { CardSfx.knock(); startLevel(level); });
        field.appendChild(node);
    });

    panel.hidden = false;
    // After it is visible, or the field has no box to measure.
    fitField(field, totalH);
}

// ---------------------------------------------------------------------------
// The twelve levels have to fit one screen
// ---------------------------------------------------------------------------
// The honeycomb's height is its WIDTH times totalH/100 -- that is what the aspect-ratio above
// says -- so the only way to make a too-tall field fit is to make it narrower. At 1400x732 the
// twelve ran 62px past the fold, which on the page you are meant to act on is the whole
// screen's worth that matters.
//
// Measured, not guessed at in CSS. A `calc(100dvh - 295px)` would have to hard-code the chrome
// above it, and that chrome is not a constant: the heading is one line in English and wraps to
// two in Mongolian, and the guest hint appears only when signed out. Kana Origins already paid
// for a hard-coded offset here (revealEra), so this reads the real number.
//
// The field's own top is safe to measure, unlike Grammar Connect's row: nothing above it
// depends on its width, so narrowing it moves its height and nothing else. If that ever stops
// being true this becomes a feedback loop and has to measure the container instead.
const FIELD_FLOOR_PX = 320;   // below this the hexagons stop being tappable; scroll instead
const FIELD_BOTTOM_GAP = 18;  // a little air under the last row, not flush with the fold

function fitField(field, totalH) {
    if (!field || field.offsetParent === null) return;
    // A width the visitor set with the customise handles wins over the fit to the window.
    if (field.closest('.has-mod-size')) { field.style.maxWidth = 'none'; return; }
    const top = field.getBoundingClientRect().top;
    const room = window.innerHeight - top - FIELD_BOTTOM_GAP;
    const widthForRoom = room / (totalH / 100);
    // Never widen past what the stylesheet allows -- this only ever takes width away.
    const capped = Math.max(FIELD_FLOOR_PX, Math.min(560, widthForRoom));
    field.style.maxWidth = capped.toFixed(0) + 'px';
}

// A resize changes the room, and the gate is not re-rendered on one. Re-fit rather than leave a
// field solved for a window that is no longer there.
window.addEventListener('resize', () => {
    const panel = document.getElementById('gate-levels');
    const field = document.getElementById('gate-field');
    if (!panel || panel.hidden || !field) return;
    fitField(field, honeycomb(MAIN_ROWS, MAIN_COLS).totalH);
});

// THE REVERSE of chooseTier + showLevelField (2026-12-12, the owner's rule that every entrance
// has its exit). The twelve levels fly back into the middle of the honeycomb, last one first, and
// the back button fades; then the dial is drawn with the chosen tier sitting swollen in its centre,
// exactly where the burst left it, and it shrinks and travels home while the other four come back
// in along their own spokes. --burst-x/y, --fly-x/y and --out-x/y are the same vectors the way in
// used, measured again here because the dial has been rebuilt.
const GATHER_MS = 360, GATHER_STEP = 25;
function backToTiers() {
    if (gateBusy) return;
    const panel = document.getElementById('gate-levels');
    const dial = document.getElementById('gate-tiers');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = [...document.querySelectorAll('#gate-field .hexnode')];
    if (still || panel.hidden || !nodes.length) {
        panel.hidden = true;
        dial.hidden = false;
        renderTierDial();
        return;
    }
    gateBusy = true;
    nodes.forEach((n, i) => {
        n.style.animationDelay = ((nodes.length - 1 - i) * GATHER_STEP / 1000).toFixed(3) + 's';
        n.classList.add('is-gathering');
    });
    const back = document.getElementById('gate-back-btn');
    back.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' });

    window.setTimeout(() => {
        panel.hidden = true;
        back.getAnimations().forEach(a => a.cancel());
        dial.hidden = false;
        renderTierDial();
        returnToDial(dial);
        gateBusy = false;
    }, GATHER_MS + (nodes.length - 1) * GATHER_STEP);
}

function returnToDial(dial) {
    const box = dial.getBoundingClientRect();
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    Array.prototype.forEach.call(dial.children, (el, i) => {
        const b = el.getBoundingClientRect();
        const dx = b.left + b.width / 2 - cx;
        const dy = b.top + b.height / 2 - cy;
        if (el.dataset.tier === activeTier) {
            el.style.setProperty('--fly-x', (-dx) + 'px');
            el.style.setProperty('--fly-y', (-dy) + 'px');
            el.style.animationDelay = '0s';
            el.classList.add('is-homing');
        } else {
            const len = Math.hypot(dx, dy) || 1;
            el.style.setProperty('--out-x', (dx / len * 90).toFixed(1) + 'px');
            el.style.setProperty('--out-y', (dy / len * 90).toFixed(1) + 'px');
            el.style.animationDelay = (0.16 + i * 0.03).toFixed(2) + 's';
            el.classList.add('is-returning');
        }
        // The classes stay after the motion ends: removing one would hand the node back to dialIn,
        // which would play the entrance a second time. chooseTier clears them.
    });
}

// Re-render whatever the gate is currently showing: used on an auth change (progress arrives
// and the checks and best-click counts appear) and on a language switch.
function renderGate() {
    const field = document.getElementById('gate-levels');
    if (!field.hidden && activeTier) showLevelField(activeTier);
    else renderTierDial();

    const guestHint = document.getElementById('game-guest-hint');
    if (window.getCurrentSession()) hideEl(guestHint); else showEl(guestHint);
}
