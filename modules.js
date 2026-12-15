// modules.js -- let a visitor rearrange, fold, hide and resize the blocks of a page.
//
// TRIAL (branch try/modular-reader). Any element with data-mod-host="<name>" holds blocks; each
// child with data-mod="<id>" is one. Hosts sharing data-mod-group="<g>" form ONE region: a block
// can be dragged from any of them into any other (the rail's blocks into the stage).
// Per block, optional:
//   data-mod-name   an i18n key for the block's name (else data-mod-title is used as written)
//   data-mod-can    which of "move fold hide size" it allows (default "move fold hide")
//   data-mod-fold   present: the page's own CSS says what folding hides (default: everything,
//                   and the block shows just its name)
//   data-mod-size   "min max": its width can be dragged between these, in px
//   data-mod-rank   its default place among the host's blocks (lower first, default 50)
// Per host, optional:
//   data-mod-chip="above"  each block's controls sit above it instead of inside its top
//   data-mod-bar           this host shows the hint and Reset while editing
//   data-mod-follow        the host moves into whichever [data-mod-slot="<name>"] is in the view
//                          on screen, so a block placed in it is there on every view
//   data-mod-drop          an i18n key for the empty host's "drop here" label
// One [data-mod-toggle] button starts and stops editing for every region at once.
//
// A host whose blocks are REBUILT by the page (the reader re-renders its track cards on every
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

    // Hosts that follow the view go to their slot first, so the region starts from where they are.
    followSlots();
    const groups = new Map();
    document.querySelectorAll('[data-mod-host]').forEach(h => {
        const g = h.dataset.modGroup || h.dataset.modHost;
        if (!groups.has(g)) groups.set(g, []);
        groups.get(g).push(h);
    });
    groups.forEach((hosts, name) => regions.push(region(name, hosts)));
    labelToggle();
    if (toggle) toggle.addEventListener('click', () => (editing ? stopAll() : startAll()));
    document.addEventListener('sitelangchange', () => {
        labelToggle();
        regions.forEach(r => r.relabel());
    });
    // A view was shown or hidden: the following hosts go with it.
    let followQueued = false;
    new MutationObserver(() => {
        if (followQueued) return;
        followQueued = true;
        requestAnimationFrame(() => { followQueued = false; followSlots(); });
    }).observe(document.querySelector('main') || document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    window.KhanModules = { regions, start: startAll, stop: stopAll };

    // A following host lives in the slot of the view that is showing. A view on its way out still
    // carries .hidden while its fade runs, so a slot under .hidden never counts.
    function followSlots() {
        document.querySelectorAll('[data-mod-host][data-mod-follow]').forEach(host => {
            const slots = Array.from(document.querySelectorAll('[data-mod-slot="' + host.dataset.modHost + '"]'));
            const live = slots.find(s => !s.closest('.hidden,[hidden]') && s.getClientRects().length) ||
                slots.find(s => !s.closest('.hidden,[hidden]'));
            if (live && host.parentElement !== live) live.appendChild(host);
        });
    }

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
        const head = document.querySelector('.site-header-wrap');
        const top = head ? head.getBoundingClientRect().bottom : 0;
        regions.forEach(r => r.place(top));
        raf = requestAnimationFrame(track);
    }

    function region(NAME, hosts) {
        const KEY = 'khanjp-modules-' + NAME;
        const hostName = h => h.dataset.modHost;
        const hostByName = n => hosts.find(h => hostName(h) === n);
        // A cross-fade copy (ghostSwap, .khanjp-ghost) keeps the block's attributes: not a block.
        const SEL = ':scope > [data-mod]:not(.khanjp-ghost)';
        const modsIn = h => Array.from(h.querySelectorAll(SEL));
        const mods = () => hosts.flatMap(modsIn);
        const byId = id => mods().find(m => m.dataset.mod === id) || null;
        const can = (m, k) => (m.dataset.modCan || 'move fold hide').split(/\s+/).includes(k);
        const rank = m => (m.dataset.modRank === undefined ? 50 : +m.dataset.modRank);

        // The default layout is the page's own: each host's blocks in DOM order, except that a
        // block may name its place with data-mod-rank. Read once, before anything is moved.
        const DEFAULT = {};
        hosts.forEach(h => {
            DEFAULT[hostName(h)] = modsIn(h).map((m, i) => [m.dataset.mod, rank(m), i])
                .sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
        });
        const knownDefault = id => hosts.some(h => DEFAULT[hostName(h)].includes(id));
        // The page rebuilt some blocks. Ids already known keep their default place -- the DOM
        // now shows the visitor's order, not the page's. A brand-new id joins its host's default
        // after the nearest known block that comes before it as rendered.
        function learnDefault() {
            hosts.forEach(h => {
                const list = DEFAULT[hostName(h)];
                const dom = modsIn(h).map(m => m.dataset.mod);
                dom.forEach((id, i) => {
                    if (knownDefault(id)) return;
                    const prev = dom.slice(0, i).reverse().find(x => list.includes(x));
                    const next = dom.slice(i + 1).find(x => list.includes(x));
                    list.splice(prev ? list.indexOf(prev) + 1 : next ? list.indexOf(next) : list.length, 0, id);
                });
            });
        }

        let state = load();
        const listed = id => hosts.some(h => state.order[hostName(h)].includes(id));
        const listOf = id => hosts.map(hostName).find(n => state.order[n].includes(id));
        let bar = null;
        const chips = new Map();
        const handles = new Map();
        const watches = hosts.map(h => {
            const w = new MutationObserver(recs => {
                if (!recs.some(r => [...r.addedNodes].some(n => n.nodeType === 1 && n.hasAttribute('data-mod') && !n.classList.contains('khanjp-ghost')))) return;
                learnDefault();
                apply(false);
                relabel();
                if (editing) { unbind(); bind(); }
            });
            w.observe(h, { childList: true });
            return w;
        });
        apply(false);
        relabel();

        // While editing, a block is something to arrange, not to use: its clicks go nowhere.
        hosts.forEach(h => h.addEventListener('click', e => {
            if (editing && e.target.closest('[data-mod]')) { e.preventDefault(); e.stopPropagation(); }
        }, true));

        // ---- state ----
        function blank() {
            const order = {};
            hosts.forEach(h => { order[hostName(h)] = DEFAULT[hostName(h)].slice(); });
            return { order, fold: {}, hide: {}, size: {} };
        }
        function load() {
            const s0 = blank();
            try {
                const s = JSON.parse(localStorage.getItem(KEY) || 'null');
                if (s && s.order && typeof s.order === 'object') {
                    // An older single-host store kept a plain list.
                    const order = Array.isArray(s.order) ? { [hostName(hosts[0])]: s.order } : s.order;
                    hosts.forEach(h => { if (!Array.isArray(order[hostName(h)])) order[hostName(h)] = []; });
                    return { order, fold: s.fold || {}, hide: s.hide || {}, size: s.size || {} };
                }
            } catch (e) { /* a broken store is the default layout */ }
            return s0;
        }
        function save() {
            const any = o => Object.keys(o).some(k => o[k]);
            const plain = hosts.every(h => same(state.order[hostName(h)].filter(byId), DEFAULT[hostName(h)].filter(byId))) &&
                !any(state.fold) && !any(state.hide) && !any(state.size);
            // The default layout is not stored: a visitor who never customises leaves no trace.
            if (plain) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify(state));
        }
        function same(a, b) { return a.length === b.length && a.every((x, i) => x === b[i]); }

        // Every block where the visitor put it. The saved lists are only ever ADDED to, never
        // rewritten from what happens to be on the page: at load the reader has not drawn its
        // volumes yet, and rewriting then lost where they belonged.
        function apply(animate) {
            const before = animate ? rects() : null;
            mods().forEach(m => {
                const id = m.dataset.mod;
                if (listed(id)) return;
                const home = hosts.map(hostName).find(n => DEFAULT[n].includes(id)) || hostName(m.parentElement);
                const list = state.order[home];
                const d = DEFAULT[home];
                const after = d.slice(0, d.indexOf(id)).reverse().find(x => list.includes(x));
                list.splice(after ? list.indexOf(after) + 1 : 0, 0, id);
            });
            hosts.forEach(h => {
                const want = state.order[hostName(h)].map(byId).filter(Boolean);
                if (!same(modsIn(h), want)) want.forEach(el => h.appendChild(el));
            });
            // Our own moves are not the page rebuilding anything: drop their records here, or the
            // observers (which run later) would take them for new blocks.
            watches.forEach(w => w.takeRecords());
            hosts.forEach(h => {
                const shown = modsIn(h).filter(m => !state.hide[m.dataset.mod] || editing);
                modsIn(h).forEach(m => m.classList.toggle('is-mod-last', m === shown[shown.length - 1]));
                h.classList.toggle('has-mods', modsIn(h).length > 0);
            });
            mods().forEach(m => {
                const id = m.dataset.mod;
                m.classList.toggle('is-mod-folded', !!state.fold[id]);
                m.classList.toggle('is-mod-hidden', !!state.hide[id]);
                if ('modFold' in m.dataset) m.classList.add('has-mod-fold');
                if (can(m, 'size')) m.style.flexBasis = state.size[id] ? state.size[id] + 'px' : '';
            });
            if (before) glide(before);
        }
        function relabel() {
            mods().forEach(m => { if (m.dataset.modName) m.setAttribute('data-mod-title', t(m.dataset.modName, m.dataset.mod)); });
            hosts.forEach(h => { if (h.dataset.modDrop) h.setAttribute('data-mod-drop-label', t(h.dataset.modDrop, 'Drop a block here')); });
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
                if (!a || (!b.width && !b.height)) return;
                const dx = a.left - b.left, dy = a.top - b.top;
                if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
                m.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], GLIDE);
            });
        }

        // ---- editing ----
        function start() {
            hosts.forEach(h => h.classList.add('is-mod-editing'));
            apply(false);
            const barHost = hosts.find(h => h.hasAttribute('data-mod-bar'));
            if (barHost) {
                bar = document.createElement('div');
                bar.className = 'mod-bar';
                bar.innerHTML = '<p class="mod-hint"></p><button type="button" class="mod-reset"></button>';
                bar.querySelector('.mod-reset').addEventListener('click', resetAll);
                barHost.insertBefore(bar, modsIn(barHost)[0] || null);
                requestAnimationFrame(() => bar && bar.classList.add('is-on'));
            }
            bind();
            relabel();
        }
        function stop() {
            hosts.forEach(h => h.classList.remove('is-mod-editing'));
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
        // Move id to host `to`, before `ref` (an id in that host) or at the end when ref is null.
        function moveTo(id, to, ref) {
            hosts.forEach(h => { const l = state.order[hostName(h)]; const i = l.indexOf(id); if (i >= 0) l.splice(i, 1); });
            const list = state.order[to];
            const j = ref ? list.indexOf(ref) : -1;
            if (j >= 0) list.splice(j, 0, id); else list.push(id);
        }
        // Keyboard: one step through the blocks shown, crossing into the next host at either end.
        function step(id, dir) {
            const names = hosts.map(hostName);
            const from = listOf(id);
            let hi = names.indexOf(from);
            if (hi < 0) return false;
            const shownIn = n => state.order[n].filter(x => { const el = byId(x); return el && el.getClientRects().length; });
            const here = shownIn(from);
            const i = here.indexOf(id);
            if (dir < 0 && i > 0) { moveTo(id, from, here[i - 1]); return true; }
            if (dir > 0 && i < here.length - 1) { moveTo(id, from, here[i + 2] || null); return true; }
            hi += dir;
            if (hi < 0 || hi >= names.length) return false;
            const there = shownIn(names[hi]);
            if (dir > 0) moveTo(id, names[hi], there[0] || null); else moveTo(id, names[hi], null);
            return true;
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
            if (q('.mod-fold')) q('.mod-fold').addEventListener('click', () => flip('fold', id));
            if (q('.mod-hide')) q('.mod-hide').addEventListener('click', () => flip('hide', id));
            if (q('.mod-grip')) {
                q('.mod-grip').addEventListener('pointerdown', e => onDown(e, m));
                q('.mod-grip').addEventListener('keydown', e => {
                    const dir = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
                    if (!dir) return;
                    e.preventDefault();
                    if (!step(id, dir)) return;
                    apply(true);
                    save();
                    // Follow the block to where it landed: it may now be off-screen (the area over
                    // the volumes, scrolled under the masthead), and its controls are hidden there,
                    // which would take the keyboard's focus with them.
                    byId(id).scrollIntoView({ block: 'nearest' });
                    place(document.querySelector('.site-header-wrap') ? document.querySelector('.site-header-wrap').getBoundingClientRect().bottom : 0);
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
                const above = m.parentElement && m.parentElement.dataset.modChip === 'above';
                const y = above ? r.top - c.offsetHeight - 6 : r.top;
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
                const d = { ArrowLeft: -20, ArrowRight: 20 }[e.key];
                if (!d) return;
                e.preventDefault();
                setW(m.getBoundingClientRect().width + d);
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
            drag = { m, id: m.dataset.mod, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, live: false, pid: e.pointerId, last: null, w: r.width, origin: m.parentElement };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onUp);
        }
        function flowsRow(h) {
            const cs = getComputedStyle(h);
            return cs.display.includes('flex') && cs.flexDirection.startsWith('row');
        }
        function target(on) { hosts.forEach(h => h.classList.toggle('is-mod-target', h === on)); }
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
            // What is under the pointer, minus the block being carried (it is under it too, and
            // still belongs to the host it came from).
            const under = document.elementsFromPoint(e.clientX, e.clientY).filter(el => !m.contains(el));
            const hit = under.map(el => el.closest && el.closest('[data-mod]'))
                .find(el => el && el !== m && hosts.includes(el.parentElement));
            const zone = hit ? hit.parentElement : under.map(el => el.closest && el.closest('[data-mod-host]')).find(h => hosts.includes(h));
            target(zone && zone !== drag.origin ? zone : null);
            if (!zone) { drag.last = null; return; }
            let key, ref;
            if (hit) {
                const r = hit.getBoundingClientRect();
                const before = flowsRow(zone) ? e.clientX < r.left + r.width / 2 : e.clientY < r.top + r.height / 2;
                key = hit.dataset.mod + (before ? '<' : '>');
                const list = state.order[hostName(zone)].filter(x => x !== drag.id && byId(x));
                ref = before ? hit.dataset.mod : (list[list.indexOf(hit.dataset.mod) + 1] || null);
            } else {
                // Over a host but not over a block: the end of that host.
                if (zone === m.parentElement && modsIn(zone).length > 1) { drag.last = null; return; }
                key = hostName(zone) + '$';
                ref = null;
            }
            if (key === drag.last) return;
            drag.last = key;
            const from = listOf(drag.id), was = state.order[from].slice();
            moveTo(drag.id, hostName(zone), ref);
            if (from === hostName(zone) && same(state.order[from], was)) return;
            const snap = rects();
            apply(false);
            glide(snap, m);
            follow(e);
        }
        // The dragged block sits under the pointer wherever the layout has put it. It is held at
        // the width it was picked up at, so crossing into a host of another width does not
        // reflow it under the pointer; it takes the new host's width when it is dropped.
        function follow(e) {
            const m = drag.m;
            if (!drag.held) {
                drag.held = { width: m.style.width, flex: m.style.flex };
                m.style.width = drag.w + 'px';
                m.style.flex = '0 0 ' + drag.w + 'px';
            }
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
            const { m, live, held } = drag;
            drag = null;
            target(null);
            if (!live) return;
            document.documentElement.classList.remove('mod-grabbing');
            const a = m.getBoundingClientRect();
            m.style.transform = '';
            if (held) { m.style.width = held.width; m.style.flex = held.flex; }
            apply(false);                       // the saved width (if any) back on, is-mod-last
            m.classList.remove('is-mod-dragging');
            const b = m.getBoundingClientRect();
            if (!RM() && b.width) {
                // From where it was let go, at the size it was let go, into its place.
                m.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${(a.width / b.width).toFixed(3)}, ${(a.height / b.height).toFixed(3)})` },
                    { transformOrigin: '0 0', transform: 'none' }], GLIDE);
            }
            save();
        }

        return { start, stop, reset, relabel, place };
    }
})();
