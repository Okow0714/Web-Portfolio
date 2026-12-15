// modules.js -- let a visitor rearrange, fold, hide and resize the blocks of a page.
//
// TRIAL (branch try/modular-reader). Any element with data-mod-host="<name>" is a region; each
// child with data-mod="<id>" is a block in it. Per block, optional:
//   data-mod-name   an i18n key for the block's name (else data-mod-title is used as written)
//   data-mod-can    which of "move fold hide size" it allows (default "move fold hide")
//   data-mod-fold   present: the page's own CSS says what folding hides (default: everything,
//                   and the block shows just its name)
//   data-mod-size   "min max": its width can be dragged between these, in px
// On the region, data-mod-chip="above" puts each block's controls above it instead of inside.
// One [data-mod-toggle] button starts and stops editing for every region at once, and the
// region holding [data-mod-bar] shows the hint and Reset while editing.
//
// A region whose blocks are REBUILT by the page (the reader re-renders its track cards on every
// visit and language switch) is watched: new blocks are put back in the visitor's order.
//
// Rules this keeps, from CLAUDE.md:
//  - no transform on any ancestor of a fixed element: only the dragged block moves;
//  - nothing is written into a block: the controls live in one layer on <body>, laid over the
//    blocks, because the page rebuilds some of them with innerHTML;
//  - every entrance has its exit: the controls fade in and out;
//  - reduced motion: no glide, no lift.
(function () {
    'use strict';
    if (window.__khanjpModules) return;
    window.__khanjpModules = true;

    const RM = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = (k, fb) => {
        const v = typeof window.t === 'function' ? window.t(k) : '';
        return v && v !== k ? v : fb;
    };
    const GLIDE = { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };
    const ICON = {
        grip: '<svg viewBox="0 0 16 16" aria-hidden="true"><g fill="currentColor"><circle cx="6" cy="4" r="1.3"/><circle cx="10" cy="4" r="1.3"/><circle cx="6" cy="8" r="1.3"/><circle cx="10" cy="8" r="1.3"/><circle cx="6" cy="12" r="1.3"/><circle cx="10" cy="12" r="1.3"/></g></svg>',
        fold: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        eye: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>',
        eyeOff: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M2.5 13.5l11-11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
        size: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12M5 5L2 8l3 3M11 5l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    };

    const regions = [];
    let editing = false, layer = null, raf = 0;
    const toggle = document.querySelector('[data-mod-toggle]');

    document.querySelectorAll('[data-mod-host]').forEach(h => regions.push(region(h)));
    labelToggle();
    if (toggle) toggle.addEventListener('click', () => (editing ? stopAll() : startAll()));
    document.addEventListener('sitelangchange', () => {
        labelToggle();
        regions.forEach(r => r.relabel());
    });
    window.KhanModules = { regions, start: startAll, stop: stopAll };

    function labelToggle() {
        if (!toggle) return;
        toggle.setAttribute('aria-label', editing ? t('mod.done', 'Done') : t('mod.customize', 'Customize'));
        toggle.setAttribute('aria-pressed', editing ? 'true' : 'false');
    }
    function startAll() {
        editing = true;
        labelToggle();
        layer = document.createElement('div');
        layer.className = 'mod-layer';
        document.body.appendChild(layer);
        regions.forEach(r => r.start());
        track();
        requestAnimationFrame(() => layer && layer.classList.add('is-on'));
    }
    function stopAll() {
        editing = false;
        labelToggle();
        cancelAnimationFrame(raf);
        regions.forEach(r => r.stop());
        const l = layer;
        layer = null;
        l.classList.remove('is-on');
        if (RM()) l.remove(); else setTimeout(() => l.remove(), 200);
        if (toggle) toggle.focus();
    }
    function resetAll() { regions.forEach(r => r.reset()); }

    // Controls follow their blocks every frame while editing, so they ride every glide and
    // scroll. Above the masthead's bottom edge they are hidden, since the layer is above it.
    function track() {
        const top = (document.querySelector('.site-header-wrap') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom;
        regions.forEach(r => r.place(top));
        raf = requestAnimationFrame(track);
    }

    function region(host) {
        const NAME = host.dataset.modHost;
        const KEY = 'khanjp-modules-' + NAME;
        // A cross-fade copy (ghostSwap, .khanjp-ghost) keeps the block's attributes: not a block.
        const mods = () => Array.from(host.querySelectorAll(':scope > [data-mod]:not(.khanjp-ghost)'));
        const byId = id => host.querySelector(':scope > [data-mod="' + CSS.escape(id) + '"]:not(.khanjp-ghost)');
        const can = (m, k) => (m.dataset.modCan || 'move fold hide').split(/\s+/).includes(k);
        // The default order is the page's own: DOM order, except that a block may name its place
        // with data-mod-rank (lower first, default 50). A block the page does not rebuild keeps
        // its place that way even when the visitor has moved it and the page re-renders the rest.
        const defaultOrder = () => mods().map((m, i) => [m.dataset.mod, m.dataset.modRank === undefined ? 50 : +m.dataset.modRank, i])
            .sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
        let DEFAULT = defaultOrder();
        // The page rebuilt some blocks. Ids already known keep their default place -- the DOM
        // now shows the visitor's order, not the page's. A brand-new id goes after the nearest
        // known block that comes before it in the page as rendered.
        function learnDefault() {
            const dom = mods().map(m => m.dataset.mod);
            dom.forEach((id, i) => {
                if (DEFAULT.includes(id)) return;
                const prev = dom.slice(0, i).reverse().find(x => DEFAULT.includes(x));
                const next = dom.slice(i + 1).find(x => DEFAULT.includes(x));
                const at = prev ? DEFAULT.indexOf(prev) + 1 : next ? DEFAULT.indexOf(next) : DEFAULT.length;
                DEFAULT.splice(at, 0, id);
            });
        }
        let state = load();
        let bar = null;
        const chips = new Map();
        const handles = new Map();

        // The page rebuilt this region's blocks: their order as rendered is the new default,
        // and the visitor's own order goes back on top of it.
        const watch = new MutationObserver(recs => {
            if (!recs.some(r => [...r.addedNodes].some(n => n.nodeType === 1 && n.hasAttribute('data-mod') && !n.classList.contains('khanjp-ghost')))) return;
            learnDefault();
            apply(false);
            relabel();
            if (editing) { unbind(); bind(); }
        });
        watch.observe(host, { childList: true });
        apply(false);
        relabel();

        // While editing, a block is something to arrange, not to use: its clicks go nowhere.
        host.addEventListener('click', e => {
            if (editing && e.target.closest('[data-mod]')) { e.preventDefault(); e.stopPropagation(); }
        }, true);

        // ---- state ----
        function blank() { return { order: DEFAULT.slice(), fold: {}, hide: {}, size: {} }; }
        function load() {
            try {
                const s = JSON.parse(localStorage.getItem(KEY) || 'null');
                if (s && Array.isArray(s.order)) return { order: s.order, fold: s.fold || {}, hide: s.hide || {}, size: s.size || {} };
            } catch (e) { /* a broken store is the default layout */ }
            return blank();
        }
        function save() {
            const any = o => Object.keys(o).some(k => o[k]);
            const plain = same(state.order.filter(byId), DEFAULT.filter(byId)) && !any(state.fold) && !any(state.hide) && !any(state.size);
            // The default layout is not stored: a visitor who never customises leaves no trace.
            if (plain) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify(state));
        }
        function same(a, b) { return a.length === b.length && a.every((x, i) => x === b[i]); }

        // Blocks in the visitor's order, with any the page added since kept in its own order.
        function apply(animate) {
            const before = animate ? rects() : null;
            const present = mods().map(m => m.dataset.mod);
            // The saved order is only ever ADDED to, never rewritten from what happens to be on
            // the page: at load the reader has not drawn its volumes yet, and rewriting then lost
            // where they belonged. A block not in it yet goes where the default puts it.
            const known = state.order.slice();
            present.forEach(id => {
                if (known.includes(id)) return;
                const d = DEFAULT.indexOf(id);
                const after = DEFAULT.slice(0, d).reverse().find(x => known.includes(x));
                known.splice(after ? known.indexOf(after) + 1 : 0, 0, id);
            });
            state.order = known;
            const order = known.filter(id => present.includes(id));
            const first = mods()[0];
            let after = first ? first.previousElementSibling : null;
            order.forEach(id => {
                const el = byId(id);
                const want = after ? after.nextElementSibling : host.firstElementChild;
                if (want !== el) { if (after) after.after(el); else host.prepend(el); }
                after = el;
            });
            // Our own moves are not the page rebuilding anything: drop their records here, or the
            // observer (which runs later) would take the visitor's order for the page's default.
            watch.takeRecords();
            mods().forEach(m => {
                const id = m.dataset.mod;
                m.classList.toggle('is-mod-folded', !!state.fold[id]);
                m.classList.toggle('is-mod-hidden', !!state.hide[id]);
                if ('modFold' in m.dataset) m.classList.add('has-mod-fold');
                if (can(m, 'size')) m.style.flexBasis = state.size[id] ? state.size[id] + 'px' : '';
            });
            // The last block shown, for a page that anchors its footer to the bottom (the rail).
            const shown = mods().filter(m => !state.hide[m.dataset.mod] || editing);
            mods().forEach(m => m.classList.toggle('is-mod-last', m === shown[shown.length - 1]));
            if (before) glide(before);
        }
        function relabel() {
            mods().forEach(m => { if (m.dataset.modName) m.setAttribute('data-mod-title', t(m.dataset.modName, m.dataset.mod)); });
            if (bar) {
                bar.querySelector('.mod-hint').textContent = t('mod.hint', 'Drag a block to move it. Fold, hide or resize it with its buttons.');
                bar.querySelector('.mod-reset').textContent = t('mod.reset', 'Reset');
            }
            chips.forEach((c, m) => {
                const name = m.getAttribute('data-mod-title') || m.dataset.mod;
                const id = m.dataset.mod;
                const set = (sel, k, fb, pressed) => {
                    const b = c.querySelector(sel);
                    if (!b) return;
                    b.setAttribute('aria-label', t(k, fb) + ': ' + name);
                    if (pressed !== undefined) b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
                };
                set('.mod-grip', 'mod.move', 'Move');
                set('.mod-fold', state.fold[id] ? 'mod.unfold' : 'mod.fold', state.fold[id] ? 'Unfold' : 'Fold', !!state.fold[id]);
                set('.mod-hide', state.hide[id] ? 'mod.show' : 'mod.hide', state.hide[id] ? 'Show' : 'Hide', !!state.hide[id]);
                const h = c.querySelector('.mod-hide');
                if (h) h.innerHTML = state.hide[id] ? ICON.eyeOff : ICON.eye;
            });
            handles.forEach((h, m) => h.setAttribute('aria-label', t('mod.resize', 'Resize') + ': ' + (m.getAttribute('data-mod-title') || m.dataset.mod)));
        }

        // ---- motion ----
        function rects() { const r = new Map(); mods().forEach(m => r.set(m, m.getBoundingClientRect())); return r; }
        function glide(before, skip) {
            if (RM()) return;
            mods().forEach(m => {
                if (m === skip) return;
                const a = before.get(m), b = m.getBoundingClientRect();
                if (!a) return;
                const dx = a.left - b.left, dy = a.top - b.top;
                if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
                m.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], GLIDE);
            });
        }

        // ---- editing ----
        function start() {
            host.classList.add('is-mod-editing');
            apply(false);
            if (host.hasAttribute('data-mod-bar')) {
                bar = document.createElement('div');
                bar.className = 'mod-bar';
                bar.innerHTML = '<p class="mod-hint"></p><button type="button" class="mod-reset"></button>';
                bar.querySelector('.mod-reset').addEventListener('click', resetAll);
                host.insertBefore(bar, mods()[0]);
                requestAnimationFrame(() => bar && bar.classList.add('is-on'));
            }
            bind();
            relabel();
        }
        function stop() {
            host.classList.remove('is-mod-editing');
            apply(false);
            unbind();
            const b = bar;
            bar = null;
            if (b) { b.classList.remove('is-on'); if (RM()) b.remove(); else setTimeout(() => b.remove(), 200); }
        }
        function bind() {
            mods().forEach(m => {
                const c = chip(m);
                chips.set(m, c);
                layer.appendChild(c);
                if (can(m, 'move')) m.addEventListener('pointerdown', onDown);
                if (can(m, 'size')) {
                    const h = handle(m);
                    handles.set(m, h);
                    layer.appendChild(h);
                }
            });
            relabel();
        }
        function unbind() {
            mods().forEach(m => m.removeEventListener('pointerdown', onDown));
            chips.forEach(c => c.remove());
            handles.forEach(h => h.remove());
            chips.clear();
            handles.clear();
        }
        function reset() {
            state = blank();
            apply(true);
            save();
            relabel();
        }
        function chip(m) {
            const c = document.createElement('div');
            c.className = 'mod-chip';
            c.dataset.for = m.dataset.mod;
            const id = m.dataset.mod;
            if (can(m, 'move')) c.insertAdjacentHTML('beforeend', '<button type="button" class="mod-grip">' + ICON.grip + '</button>');
            if (can(m, 'fold')) c.insertAdjacentHTML('beforeend', '<button type="button" class="mod-fold">' + ICON.fold + '</button>');
            if (can(m, 'hide')) c.insertAdjacentHTML('beforeend', '<button type="button" class="mod-hide"></button>');
            const q = s => c.querySelector(s);
            if (q('.mod-fold')) q('.mod-fold').addEventListener('click', () => flip('fold', m.dataset.mod));
            if (q('.mod-hide')) q('.mod-hide').addEventListener('click', () => flip('hide', m.dataset.mod));
            if (q('.mod-grip')) {
                q('.mod-grip').addEventListener('pointerdown', e => onDown(e, m));
                q('.mod-grip').addEventListener('keydown', e => {
                    const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
                    if (!step) return;
                    e.preventDefault();
                    const order = state.order.filter(byId);
                    const i = order.indexOf(id), j = i + step;
                    if (j < 0 || j >= order.length) return;
                    order.splice(i, 1);
                    order.splice(j, 0, id);
                    state.order = order.concat(state.order.filter(x => !byId(x)));
                    apply(true);
                    save();
                    q('.mod-grip').focus();
                });
            }
            return c;
        }
        function flip(kind, id) {
            const before = rects();
            state[kind][id] = !state[kind][id];
            apply(false);
            glide(before);
            save();
            relabel();
        }
        function place(top) {
            const sx = window.scrollX, sy = window.scrollY;
            chips.forEach((c, m) => {
                const r = m.getBoundingClientRect();
                const off = (!r.width && !r.height) || r.top < top;
                c.style.visibility = off ? 'hidden' : '';
                const y = host.dataset.modChip === 'above' ? r.top - c.offsetHeight - 6 : r.top;
                if (!off) c.style.transform = `translate(${Math.round(r.right + sx - c.offsetWidth)}px, ${Math.round(y + sy)}px)`;
            });
            handles.forEach((h, m) => {
                const r = m.getBoundingClientRect();
                const off = (!r.width && !r.height) || r.bottom < top;
                h.style.visibility = off ? 'hidden' : '';
                if (!off) h.style.transform = `translate(${Math.round(r.right + sx - h.offsetWidth / 2)}px, ${Math.round(r.top + sy + r.height / 2 - h.offsetHeight / 2)}px)`;
            });
        }

        // ---- resize: the width handle on the block's right edge ----
        function handle(m) {
            const h = document.createElement('button');
            h.type = 'button';
            h.className = 'mod-size';
            h.innerHTML = ICON.size;
            const [lo, hi] = (m.dataset.modSize || '200 600').split(/\s+/).map(Number);
            const setW = w => {
                w = Math.round(Math.max(lo, Math.min(hi, w)));
                state.size[m.dataset.mod] = w;
                m.style.flexBasis = w + 'px';
            };
            h.addEventListener('pointerdown', e => {
                if (e.button !== 0) return;
                e.preventDefault();
                h.setPointerCapture(e.pointerId);
                const x0 = e.clientX, w0 = m.getBoundingClientRect().width;
                document.documentElement.classList.add('mod-sizing');
                const move = ev => setW(w0 + ev.clientX - x0);
                const up = () => {
                    h.removeEventListener('pointermove', move);
                    h.removeEventListener('pointerup', up);
                    h.removeEventListener('pointercancel', up);
                    document.documentElement.classList.remove('mod-sizing');
                    save();
                };
                h.addEventListener('pointermove', move);
                h.addEventListener('pointerup', up);
                h.addEventListener('pointercancel', up);
            });
            h.addEventListener('keydown', e => {
                const step = { ArrowLeft: -20, ArrowRight: 20 }[e.key];
                if (!step) return;
                e.preventDefault();
                setW(m.getBoundingClientRect().width + step);
                save();
            });
            return h;
        }

        // ---- drag ----
        let drag = null;
        function onDown(e, forced) {
            if (e.button !== 0 || drag) return;
            const m = forced || e.currentTarget;
            const r = m.getBoundingClientRect();
            drag = { m, id: m.dataset.mod, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, live: false, pid: e.pointerId, last: null };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onUp);
        }
        function onMove(e) {
            if (!drag || e.pointerId !== drag.pid) return;
            const m = drag.m;
            if (!drag.live) {
                if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5) return;
                drag.live = true;
                m.classList.add('is-mod-dragging');
                document.documentElement.classList.add('mod-grabbing');
            }
            e.preventDefault();
            follow(e);
            const hit = document.elementsFromPoint(e.clientX, e.clientY)
                .map(el => el.closest && el.closest('[data-mod]'))
                .find(el => el && el !== m && el.parentElement === host);
            if (!hit) { drag.last = null; return; }
            const r = hit.getBoundingClientRect();
            const row = getComputedStyle(host).flexDirection.startsWith('row') || getComputedStyle(host).display.includes('inline') ||
                getComputedStyle(host).display === 'block';
            const before = row ? e.clientX < r.left + r.width / 2 : e.clientY < r.top + r.height / 2;
            const key = hit.dataset.mod + (before ? '<' : '>');
            if (key === drag.last) return;
            drag.last = key;
            const order = state.order.filter(x => x !== drag.id && byId(x));
            order.splice(order.indexOf(hit.dataset.mod) + (before ? 0 : 1), 0, drag.id);
            if (same(order, state.order.filter(byId))) return;
            const snap = rects();
            state.order = order.concat(state.order.filter(x => !byId(x)));
            apply(false);
            glide(snap, m);
            follow(e);
        }
        // The dragged block sits under the pointer wherever the layout has put it.
        function follow(e) {
            const m = drag.m;
            m.style.transform = '';
            const r = m.getBoundingClientRect();
            const x = e.clientX - drag.dx - r.left, y = e.clientY - drag.dy - r.top;
            m.style.transform = RM() ? `translate(${x}px, ${y}px)` : `translate(${x}px, ${y}px) scale(1.03)`;
        }
        function onUp(e) {
            if (!drag || e.pointerId !== drag.pid) return;
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            const { m, live } = drag;
            drag = null;
            if (!live) return;
            document.documentElement.classList.remove('mod-grabbing');
            const from = m.style.transform;
            m.style.transform = '';
            m.classList.remove('is-mod-dragging');
            if (!RM()) m.animate([{ transform: from }, { transform: 'none' }], GLIDE);
            save();
        }

        return { start, stop, reset, relabel, place };
    }
})();
