// modules.js -- let a visitor rearrange, fold and hide the blocks of one region of a page.
//
// TRIAL (branch try/modular-reader). A region opts in with data-mod-host="<page>" and each
// movable child carries data-mod="<id>" and data-mod-name="<i18n key>". Nothing changes until
// the visitor presses the region's [data-mod-toggle] button: at rest the page is exactly the
// page it was, plus that one button. A saved layout is applied on load.
//
// Rules this keeps, from CLAUDE.md:
//  - no transform on any ancestor of a fixed element: only the dragged block moves, and the
//    host is a sibling of the reader's fixed bar, never its ancestor;
//  - no innerHTML into a module: the reader rebuilds #rail-context with innerHTML, so the
//    controls are a separate layer laid over the modules, never children of them;
//  - every entrance has its exit: the controls fade in and out;
//  - reduced motion: no glide, no lift.
(function () {
    'use strict';
    if (window.__khanjpModules) return;
    window.__khanjpModules = true;

    const RM = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = (k, fb) => (typeof window.t === 'function' ? window.t(k) : fb) || fb;
    const GLIDE = { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };

    const ICON = {
        grip: '<svg viewBox="0 0 16 16" aria-hidden="true"><g fill="currentColor"><circle cx="6" cy="4" r="1.3"/><circle cx="10" cy="4" r="1.3"/><circle cx="6" cy="8" r="1.3"/><circle cx="10" cy="8" r="1.3"/><circle cx="6" cy="12" r="1.3"/><circle cx="10" cy="12" r="1.3"/></g></svg>',
        fold: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        eye: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>',
        eyeOff: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M2.5 13.5l11-11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'
    };

    document.querySelectorAll('[data-mod-host]').forEach(setUp);

    function setUp(host) {
        const KEY = 'khanjp-modules-' + host.dataset.modHost;
        const toggle = host.querySelector('[data-mod-toggle]');
        const mods = () => Array.from(host.querySelectorAll(':scope > [data-mod]'));
        const byId = id => host.querySelector(':scope > [data-mod="' + id + '"]');
        const DEFAULT = mods().map(m => m.dataset.mod);

        let state = load();
        let editing = false;
        let layer = null, bar = null, raf = 0;
        const chips = new Map();

        apply(false);
        label();
        document.addEventListener('sitelangchange', () => { label(); if (editing) relabel(); });
        if (toggle) toggle.addEventListener('click', () => (editing ? stop() : start()));

        // ---- state -------------------------------------------------------------------
        function load() {
            try {
                const s = JSON.parse(localStorage.getItem(KEY) || 'null');
                if (s && Array.isArray(s.order)) return { order: s.order, fold: s.fold || {}, hide: s.hide || {} };
            } catch (e) { /* a broken store is the default layout */ }
            return { order: DEFAULT.slice(), fold: {}, hide: {} };
        }
        function save() {
            const plain = sameAs(state.order, DEFAULT) && !Object.keys(state.fold).some(k => state.fold[k]) &&
                !Object.keys(state.hide).some(k => state.hide[k]);
            // The default layout is not stored: a visitor who never customises leaves no trace.
            if (plain) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify(state));
        }
        function sameAs(a, b) { return a.length === b.length && a.every((x, i) => x === b[i]); }

        // Put the modules in the saved order (after whatever does not take part, e.g. the head),
        // and stamp fold / hide. animate: glide the others to their new places.
        function apply(animate) {
            const before = animate ? rects() : null;
            const known = state.order.filter(byId);
            DEFAULT.forEach(id => { if (!known.includes(id)) known.push(id); });
            state.order = known;
            const anchor = mods()[0] ? mods()[0].previousElementSibling : null;
            let after = anchor;
            known.forEach(id => {
                const el = byId(id);
                if (after) after.after(el); else host.prepend(el);
                after = el;
            });
            mods().forEach(m => {
                m.classList.toggle('is-mod-folded', !!state.fold[m.dataset.mod]);
                m.classList.toggle('is-mod-hidden', !!state.hide[m.dataset.mod]);
            });
            if (before) glide(before);
        }
        function label() {
            mods().forEach(m => m.setAttribute('data-mod-title', t(m.dataset.modName, m.dataset.mod)));
            if (toggle) {
                const k = editing ? 'mod.done' : 'mod.customize';
                toggle.setAttribute('aria-label', t(k, editing ? 'Done' : 'Customize'));
                toggle.setAttribute('aria-pressed', editing ? 'true' : 'false');
            }
        }

        // ---- motion ------------------------------------------------------------------
        function rects() {
            const r = new Map();
            mods().forEach(m => r.set(m, m.getBoundingClientRect()));
            return r;
        }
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

        // ---- edit mode ---------------------------------------------------------------
        function start() {
            editing = true;
            host.classList.add('is-mod-editing');
            label();
            layer = document.createElement('div');
            layer.className = 'mod-layer';
            host.appendChild(layer);
            bar = document.createElement('div');
            bar.className = 'mod-bar';
            bar.innerHTML = '<p class="mod-hint"></p><button type="button" class="mod-reset"></button>';
            bar.querySelector('.mod-reset').addEventListener('click', reset);
            const first = mods()[0];
            host.insertBefore(bar, first);
            mods().forEach(m => {
                const c = chip(m);
                chips.set(m, c);
                layer.appendChild(c);
                m.addEventListener('pointerdown', onDown);
            });
            relabel();
            track();
            requestAnimationFrame(() => { layer.classList.add('is-on'); bar.classList.add('is-on'); });
        }
        function stop() {
            editing = false;
            host.classList.remove('is-mod-editing');
            label();
            cancelAnimationFrame(raf);
            mods().forEach(m => m.removeEventListener('pointerdown', onDown));
            const l = layer, b = bar;
            layer = bar = null;
            chips.clear();
            [l, b].forEach(el => {
                if (!el) return;
                el.classList.remove('is-on');
                if (RM()) { el.remove(); return; }
                setTimeout(() => el.remove(), 200);
            });
            if (toggle) toggle.focus();
        }
        function reset() {
            state = { order: DEFAULT.slice(), fold: {}, hide: {} };
            apply(true);
            save();
            relabel();
        }
        function relabel() {
            if (bar) {
                bar.querySelector('.mod-hint').textContent = t('mod.hint', 'Drag a block to move it. Fold or hide it with its buttons.');
                bar.querySelector('.mod-reset').textContent = t('mod.reset', 'Reset');
            }
            chips.forEach((c, m) => {
                const name = m.getAttribute('data-mod-title');
                const id = m.dataset.mod;
                c.querySelector('.mod-grip').setAttribute('aria-label', t('mod.move', 'Move') + ': ' + name);
                const f = c.querySelector('.mod-fold');
                f.setAttribute('aria-label', t(state.fold[id] ? 'mod.unfold' : 'mod.fold', state.fold[id] ? 'Unfold' : 'Fold') + ': ' + name);
                f.setAttribute('aria-pressed', state.fold[id] ? 'true' : 'false');
                const h = c.querySelector('.mod-hide');
                h.setAttribute('aria-label', t(state.hide[id] ? 'mod.show' : 'mod.hide', state.hide[id] ? 'Show' : 'Hide') + ': ' + name);
                h.setAttribute('aria-pressed', state.hide[id] ? 'true' : 'false');
                h.innerHTML = state.hide[id] ? ICON.eyeOff : ICON.eye;
            });
        }
        function chip(m) {
            const c = document.createElement('div');
            c.className = 'mod-chip';
            c.dataset.for = m.dataset.mod;
            c.innerHTML =
                '<button type="button" class="mod-grip">' + ICON.grip + '</button>' +
                '<button type="button" class="mod-fold">' + ICON.fold + '</button>' +
                '<button type="button" class="mod-hide"></button>';
            const id = m.dataset.mod;
            c.querySelector('.mod-fold').addEventListener('click', () => flip('fold', id));
            c.querySelector('.mod-hide').addEventListener('click', () => flip('hide', id));
            c.querySelector('.mod-grip').addEventListener('keydown', e => {
                const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
                if (!step) return;
                e.preventDefault();
                const i = state.order.indexOf(id), j = i + step;
                if (j < 0 || j >= state.order.length) return;
                state.order.splice(i, 1);
                state.order.splice(j, 0, id);
                apply(true);
                save();
                c.querySelector('.mod-grip').focus();
            });
            // A drag that starts on the grip is a drag of the module.
            c.querySelector('.mod-grip').addEventListener('pointerdown', e => onDown(e, m));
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
        // The chips follow their modules every frame while editing, so they ride the glides.
        function track() {
            const hr = host.getBoundingClientRect();
            chips.forEach((c, m) => {
                const r = m.getBoundingClientRect();
                c.style.transform = `translate(${Math.round(r.right - hr.left - c.offsetWidth)}px, ${Math.round(r.top - hr.top)}px)`;
            });
            raf = requestAnimationFrame(track);
        }

        // ---- drag --------------------------------------------------------------------
        let drag = null;
        function onDown(e, forced) {
            if (e.button !== 0 || drag) return;
            if (!forced && e.target.closest('.mod-chip')) return;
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
            // Which module is under the pointer, and which half of it?
            const hit = document.elementsFromPoint(e.clientX, e.clientY)
                .map(el => el.closest && el.closest('[data-mod]'))
                .find(el => el && el !== m && el.parentElement === host);
            if (!hit) { drag.last = null; return; }
            const r = hit.getBoundingClientRect();
            const row = getComputedStyle(host).flexDirection === 'row' && Math.abs(r.top - m.getBoundingClientRect().top) < r.height / 2;
            const before = row ? e.clientX < r.left + r.width / 2 : e.clientY < r.top + r.height / 2;
            const key = hit.dataset.mod + (before ? '<' : '>');
            if (key === drag.last) return;
            drag.last = key;
            const order = state.order.filter(x => x !== drag.id);
            let j = order.indexOf(hit.dataset.mod) + (before ? 0 : 1);
            order.splice(j, 0, drag.id);
            if (sameAs(order, state.order)) return;
            const snap = rects();
            state.order = order;
            apply(false);
            glide(snap, m);
            follow(e);
        }
        // The dragged block sits under the finger wherever the layout has put it.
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
    }
})();
