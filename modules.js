// modules.js -- let a visitor rearrange, fold, remove and resize the blocks of a page.
//
// TRIAL (branch try/modular-reader). Any element with data-mod-host="<name>" holds blocks; each
// child with data-mod="<id>" is one. Hosts sharing data-mod-group="<g>" form ONE region: a block
// can be dragged from any of them into any other (the rail's blocks into the stage).
// Per block, optional:
//   data-mod-name   an i18n key for the block's name (else data-mod-title is used as written)
//   data-mod-can    which of "move fold hide size" it allows (default "move fold hide"). "hide"
//                   is the REMOVE button: the block leaves the page, and the hint bar lists it
//                   with a button that puts it back (stored as state.hide, the old name).
//   data-mod-fold   present: the page's own CSS says what folding hides (default: everything,
//                   and the block shows just its name)
//   data-mod-resize which axes it can be resized on: "w", "h" or "wh" (default none)
//   data-mod-w      "min max" width in px (default 180 900); data-mod-size is the old name
//   data-mod-h      "min max" height in px (default: its content's height, 900). A block that
//                   cannot be shorter than what it holds stops at its content; one marked
//   data-mod-scroll scrolls instead (a list).
//   data-mod-rank   its default place among the host's blocks (lower first, default 50)
// Per host, optional:
//   data-mod-chip="above"  each block's controls sit above it instead of inside its top
//   data-mod-chip="over"   ... or over its top corner, with no room made for them (a tile whose
//                          shape must not change, like the home page's seals)
//   data-mod-bar           this host shows the hint and Reset while editing
//   data-mod-follow        the host moves into whichever [data-mod-slot="<name>"] is in the view
//                          on screen, so a block placed in it is there on every view
//   data-mod-drop          an i18n key for the empty host's "drop here" label
//   data-mod-axes          the axes its blocks may be resized on here (default "wh"): the rail
//                          sets their width itself, so it allows "h" only
//   data-mod-pane          "min max": the host itself can be made wider or narrower (the rail)
//   data-mod-pane-edge     "left": its handle is on its left edge (a column on the right)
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
        remove: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
        add: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
        w: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12M5 5L2 8l3 3M11 5l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        h: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v12M5 5l3-3 3 3M5 11l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        knobs: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="mod-ico-edit" d="M4 7h10M18 7h2M4 17h4M12 17h8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="square"/><circle class="mod-ico-edit" cx="16" cy="7" r="2.2" fill="none" stroke="currentColor" stroke-width="1.9"/><circle class="mod-ico-edit" cx="10" cy="17" r="2.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path class="mod-ico-done" d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="square"/></svg>',
        wh: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M4 9V4h5M12 7v5H7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    };

    const regions = [];
    let editing = false, layer = null, raf = 0, floatBar = null;
    // A page with no place of its own for the button gets one fixed to the window's corner. It is
    // shown only while the page has something to arrange (Kana Origins' dial has nothing).
    let toggle = document.querySelector('[data-mod-toggle]');
    const ownFab = !toggle;
    if (ownFab) {
        toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'mod-fab';
        toggle.setAttribute('data-mod-toggle', '');
        toggle.innerHTML = ICON.knobs;
        toggle.hidden = true;
        document.body.appendChild(toggle);
    }

    // Hosts that follow the view go to their slot first, so the region starts from where they are.
    followSlots();
    scan();
    labelToggle();
    if (toggle) toggle.addEventListener('click', () => (editing ? stopAll() : startAll()));
    document.addEventListener('sitelangchange', () => {
        labelToggle();
        labelFloatBar();
        regions.forEach(r => r.relabel());
        renderTray();
    });
    // A view was shown or hidden: the following hosts go with it. A page drawn by script (Kana
    // Origins replaces its whole page on every click) brings new hosts: they become a region.
    let followQueued = false;
    new MutationObserver(() => {
        if (followQueued) return;
        followQueued = true;
        requestAnimationFrame(() => { followQueued = false; followSlots(); scan(); });
    }).observe(document.querySelector('main') || document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    window.KhanModules = { regions, start: startAll, stop: stopAll };

    // Every host on the page, by group. A group whose hosts changed (drawn anew, or gone) gets its
    // region rebuilt from the saved layout; the layout itself lives in localStorage, not in the
    // region, so nothing is lost.
    function scan() {
        const groups = new Map();
        document.querySelectorAll('[data-mod-host]').forEach(h => {
            if (h.closest('.khanjp-ghost, [inert]')) return;
            const g = h.dataset.modGroup || h.dataset.modHost;
            if (!groups.has(g)) groups.set(g, []);
            groups.get(g).push(h);
        });
        for (let i = regions.length - 1; i >= 0; i--) {
            const r = regions[i], now = groups.get(r.name);
            if (now && now.length === r.hosts.length && now.every((h, k) => h === r.hosts[k])) { groups.delete(r.name); continue; }
            r.destroy();
            regions.splice(i, 1);
        }
        groups.forEach((hosts, name) => {
            const r = region(name, hosts);
            regions.push(r);
            if (editing) r.start();
        });
        fabState();
    }
    // The corner button shows only while something on SCREEN can be arranged: a host inside a
    // view that is hidden (Word Match's board, behind its level select) offers nothing to press.
    function shownHost(h) {
        return !h.closest('.hidden,[hidden]') && h.getClientRects().length > 0;
    }
    function fabState() {
        if (!ownFab) return;
        const any = regions.some(r => r.hosts.some(shownHost));
        toggle.hidden = !any;
        if (!any && editing) stopAll();
    }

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
        // No host carries the hint and Reset: they go in a pill beside the corner button.
        if (!document.querySelector('[data-mod-bar]')) {
            floatBar = document.createElement('div');
            floatBar.className = 'mod-bar is-floating';
            floatBar.innerHTML = '<p class="mod-hint"></p><button type="button" class="mod-reset"></button><div class="mod-tray" hidden></div>';
            floatBar.querySelector('.mod-reset').addEventListener('click', resetAll);
            document.body.appendChild(floatBar);
            labelFloatBar();
            requestAnimationFrame(() => floatBar && floatBar.classList.add('is-on'));
        }
        renderTray();
        track();
        requestAnimationFrame(() => layer && layer.classList.add('is-on'));
    }
    function stopAll() {
        editing = false;
        labelToggle();
        cancelAnimationFrame(raf);
        regions.forEach(r => r.stop());
        const fb = floatBar;
        floatBar = null;
        if (fb) { fb.classList.remove('is-on'); if (RM()) fb.remove(); else setTimeout(() => fb.remove(), 200); }
        const l = layer;
        layer = null;
        l.classList.remove('is-on');
        if (RM()) l.remove(); else setTimeout(() => l.remove(), 200);
        if (toggle) toggle.focus();
    }
    function resetAll() { regions.forEach(r => r.reset()); renderTray(); }

    // The blocks taken off the page, each with a button that puts it back. They are listed in the
    // one bar on screen: the page's own (the reader's rail) or the floating pill.
    function renderTray(focusId) {
        if (!editing) return;
        const bar = floatBar || document.querySelector('.mod-bar');
        if (!bar) return;
        let tray = bar.querySelector('.mod-tray');
        if (!tray) { tray = document.createElement('div'); tray.className = 'mod-tray'; bar.appendChild(tray); }
        const gone = [];
        regions.forEach(r => r.removed().forEach(g => gone.push(g)));
        tray.hidden = !gone.length;
        bar.classList.toggle('has-tray', gone.length > 0);
        tray.innerHTML = gone.length ? '<span class="mod-tray-label"></span>' : '';
        if (!gone.length) return;
        tray.firstChild.textContent = t('mod.removed', 'Removed');
        gone.forEach(g => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'mod-restore';
            b.dataset.for = g.id;
            b.innerHTML = ICON.add + '<span></span>';
            b.lastChild.textContent = g.name;
            b.setAttribute('aria-label', t('mod.restore', 'Put back') + ': ' + g.name);
            b.addEventListener('click', () => g.restore());
            tray.appendChild(b);
        });
        if (focusId) {
            const f = tray.querySelector('[data-for="' + focusId + '"]') || tray.querySelector('button');
            if (f) f.focus();
        }
    }
    // A page that sizes itself from the room it has (Phonetics' tree, Grammar Connect's fold)
    // measures on a window resize. A block moved or resized changes that room as surely.
    let relayoutQueued = false;
    function relayout() {
        if (relayoutQueued) return;
        relayoutQueued = true;
        requestAnimationFrame(() => { relayoutQueued = false; window.dispatchEvent(new Event('resize')); });
    }
    function labelFloatBar() {
        if (!floatBar) return;
        floatBar.querySelector('.mod-hint').textContent = t('mod.hint', 'Drag a block to move it. Fold, remove or resize it with its buttons.');
        floatBar.querySelector('.mod-reset').textContent = t('mod.reset', 'Reset');
    }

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
        // Grammar Connect's band ghosts are inert clones of blocks: not blocks either.
        const SEL = ':scope > [data-mod]:not(.khanjp-ghost):not([inert])';
        const modsIn = h => Array.from(h.querySelectorAll(SEL));
        const mods = () => hosts.flatMap(modsIn);
        const byId = id => mods().find(m => m.dataset.mod === id) || null;
        const can = (m, k) => (m.dataset.modCan || 'move fold hide').split(/\s+/).includes(k);
        const rank = m => (m.dataset.modRank === undefined ? 50 : +m.dataset.modRank);
        // ---- sizes ----
        // A size belongs to a block IN a host: the skipped words made tall in the rail are not
        // made tall by being carried into the stage.
        const sizeKey = m => m.dataset.mod + '@' + hostName(m.parentElement);
        const axes = m => {
            const own = m.dataset.modResize !== undefined ? m.dataset.modResize : (can(m, 'size') ? 'w' : '');
            const here = (m.parentElement && m.parentElement.dataset.modAxes) || 'wh';
            return ['w', 'h'].filter(a => own.includes(a) && here.includes(a)).join('');
        };
        const limits = (m, a) => {
            const raw = a === 'w' ? (m.dataset.modW || m.dataset.modSize || '180 900') : (m.dataset.modH || '0 900');
            const [lo, hi] = raw.split(/\s+/).map(Number);
            return [lo || 0, hi || 900];
        };
        // The height a block needs for what it holds, measured with no height of its own and not
        // stretched by its row.
        function contentHeight(m) {
            const h = m.style.height, as = m.style.alignSelf;
            m.style.height = 'auto';
            m.style.alignSelf = 'flex-start';
            const v = m.getBoundingClientRect().height;
            m.style.height = h;
            m.style.alignSelf = as;
            return v;
        }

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
        let drag = null;   // the block being carried, if any (apply leaves its size alone)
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

        // While editing, a block is something to arrange, not to use: its clicks go nowhere, and a
        // block that is a link is not dragged away by the browser.
        hosts.forEach(h => h.addEventListener('click', e => {
            if (editing && e.target.closest('[data-mod]')) { e.preventDefault(); e.stopPropagation(); }
        }, true));
        hosts.forEach(h => h.addEventListener('dragstart', e => { if (editing) e.preventDefault(); }));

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
            relayout();
            const any = o => Object.keys(o).some(k => o[k]);
            const plain = hosts.every(h => same(state.order[hostName(h)].filter(byId), DEFAULT[hostName(h)].filter(byId))) &&
                !any(state.fold) && !any(state.hide) && !any(state.size);
            // The default layout is not stored: a visitor who never customises leaves no trace.
            if (plain) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify(state));
        }
        function same(a, b) { return a.length === b.length && a.every((x, i) => x === b[i]); }

        function applySize(m) {
            if (drag && drag.m === m) return;
            if (m.dataset.modSized) {
                ['flex', 'width', 'maxWidth', 'height', 'overflow'].forEach(k => { m.style[k] = ''; });
                delete m.dataset.modSized;
                m.classList.remove('has-mod-size');
            }
            const s = state.size[sizeKey(m)];
            const ax = axes(m);
            if (!s || typeof s !== 'object') return;
            let any = false;
            if (s.w && ax.includes('w')) {
                // Along a row the width is the block's flex basis; across a column or a grid it is
                // its width.
                if (flowsRow(m.parentElement) && !getComputedStyle(m.parentElement).display.includes('grid')) m.style.flex = '0 0 ' + s.w + 'px';
                else m.style.width = s.w + 'px';
                m.style.maxWidth = '100%';
                any = true;
            }
            if (s.h && ax.includes('h')) { m.style.height = s.h + 'px'; if ('modScroll' in m.dataset) m.style.overflow = 'auto'; any = true; }
            if (any) { m.dataset.modSized = '1'; m.classList.add('has-mod-size'); }
        }
        function applyPane(h) {
            if (!h.dataset.modPane) return;
            const s = state.size['@pane:' + hostName(h)];
            if (s && s.w) { h.style.setProperty('--mod-pane-w', s.w + 'px'); h.classList.add('has-pane-w'); }
            else { h.style.removeProperty('--mod-pane-w'); h.classList.remove('has-pane-w'); }
        }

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
                const shown = modsIn(h).filter(m => !state.hide[m.dataset.mod]);
                modsIn(h).forEach(m => m.classList.toggle('is-mod-last', m === shown[shown.length - 1]));
                h.classList.toggle('has-mods', modsIn(h).length > 0);
            });
            mods().forEach(m => {
                const id = m.dataset.mod;
                m.classList.toggle('is-mod-folded', !!state.fold[id]);
                m.classList.toggle('is-mod-hidden', !!state.hide[id]);
                if ('modFold' in m.dataset) m.classList.add('has-mod-fold');
                applySize(m);
            });
            hosts.forEach(applyPane);
            if (before) glide(before);
        }
        function relabel() {
            mods().forEach(m => { if (m.dataset.modName) m.setAttribute('data-mod-title', t(m.dataset.modName, m.dataset.mod)); });
            hosts.forEach(h => { if (h.dataset.modDrop) h.setAttribute('data-mod-drop-label', t(h.dataset.modDrop, 'Drop a block here')); });
            if (bar) {
                bar.querySelector('.mod-hint').textContent = t('mod.hint', 'Drag a block to move it. Fold, remove or resize it with its buttons.');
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
                set('.mod-remove', 'mod.remove', 'Remove');
            });
            handles.forEach((h, m) => h.setAttribute('aria-label', m.dataset.modPane ? t('mod.paneWidth', 'Panel width') :
                t('mod.resize', 'Resize') + ': ' + (m.getAttribute('data-mod-title') || m.dataset.mod)));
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
                if (m.dataset.modResize || can(m, 'size')) {
                    const h = handle(m);
                    handles.set(m, h);
                    layer.appendChild(h);
                }
            });
            hosts.forEach(h => {
                if (!h.dataset.modPane) return;
                const p = paneHandle(h);
                handles.set(h, p);
                layer.appendChild(p);
            });
            relabel();
        }
        function unbind() {
            mods().forEach(m => m.removeEventListener('pointerdown', onDown));
            chips.forEach(c => c.remove());
            handles.forEach(h => h.remove());
            mods().forEach(m => m.classList.remove('has-mod-h'));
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
            if (can(m, 'hide')) c.insertAdjacentHTML('beforeend', '<button type="button" class="mod-remove">' + ICON.remove + '</button>');
            const q = s => c.querySelector(s);
            if (q('.mod-fold')) q('.mod-fold').addEventListener('click', () => flip('fold', id));
            if (q('.mod-remove')) q('.mod-remove').addEventListener('click', () => removeBlock(id));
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
        // Remove: the block fades and shrinks a little, then leaves the page; the ones after it
        // glide up into its room. Putting it back runs the same motion the other way.
        const OUT = { duration: 180, easing: 'ease-in' }, IN = { duration: 220, easing: 'ease-out' };
        function removeBlock(id) {
            const m = byId(id);
            if (!m || state.hide[id]) return;
            const go = () => { flip('hide', id); renderTray(id); };
            if (RM()) return go();
            m.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.96)' }], OUT).finished.then(go, go);
        }
        function restore(id) {
            if (!state.hide[id]) return;
            flip('hide', id);
            renderTray();
            const m = byId(id);
            if (!m) return;
            if (!RM()) m.animate([{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }], IN);
            m.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' });
            const c = chips.get(m), b = c && (c.querySelector('.mod-remove') || c.querySelector('button'));
            if (b) requestAnimationFrame(() => b.focus({ preventScroll: true }));
        }
        function removed() {
            return mods().filter(m => state.hide[m.dataset.mod] && can(m, 'hide')).map(m => ({
                id: m.dataset.mod,
                name: m.getAttribute('data-mod-title') || m.dataset.mod,
                restore: () => restore(m.dataset.mod),
            }));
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
                if (h.dataset.axes !== 'pane') setKind(h, axes(m));
                if (h.hidden) return;
                const r = m.getBoundingClientRect();
                const kind = h.dataset.axes;
                let x = r.right - h.offsetWidth / 2, y = r.top + r.height / 2 - h.offsetHeight / 2;
                // A block holding blocks has their controls down its middle: its handle goes low.
                if (kind === 'w' && m.hasAttribute('data-mod-host')) y = r.bottom - h.offsetHeight - 14;
                if (kind === 'h') { x = r.left + r.width / 2 - h.offsetWidth / 2; y = r.bottom - h.offsetHeight / 2; }
                if (kind === 'wh') { x = r.right - h.offsetWidth + 6; y = r.bottom - h.offsetHeight + 6; }
                if (kind === 'pane' && m.dataset.modPaneEdge === 'left') x = r.left - h.offsetWidth / 2;
                // The panel's handle sits on its divider at the middle of the part on screen.
                if (kind === 'pane') {
                    const lo = Math.max(r.top, top) + 140, hi = Math.min(r.bottom, window.innerHeight) - 40;
                    y = Math.max(lo, Math.min(hi, (lo + hi) / 2)) - h.offsetHeight / 2;
                }
                const off = (!r.width && !r.height) || y + h.offsetHeight / 2 < top;
                h.style.visibility = off ? 'hidden' : '';
                if (!off) h.style.transform = `translate(${Math.round(x + sx)}px, ${Math.round(y + sy)}px)`;
            });
        }

        // ---- resize ----
        // One handle per block: on its right edge for width, its bottom edge for height, its
        // corner for both. While it is dragged a readout gives the size, and the block snaps to a
        // neighbour's width or height, or lines its bottom up with a neighbour's, within a few
        // pixels -- with a guide drawn along the line it snapped to. Alt drags without snapping.
        // Double-click (or Delete) gives the block back its own size.
        const SNAP = 8;
        let readout = null, guide = null;
        function showReadout(x, y, w, h, snapped) {
            if (!readout) { readout = document.createElement('div'); readout.className = 'mod-readout'; layer.appendChild(readout); }
            readout.textContent = (w ? Math.round(w) : '') + (w && h ? ' × ' : '') + (h ? Math.round(h) : '');
            readout.classList.toggle('is-snap', !!snapped);
            readout.style.transform = `translate(${Math.round(x + window.scrollX + 14)}px, ${Math.round(y + window.scrollY + 14)}px)`;
        }
        function showGuide(r) {
            if (!r) { if (guide) guide.hidden = true; return; }
            if (!guide) { guide = document.createElement('div'); guide.className = 'mod-guide'; layer.appendChild(guide); }
            guide.hidden = false;
            guide.style.transform = `translate(${Math.round(r.x + window.scrollX)}px, ${Math.round(r.y + window.scrollY)}px)`;
            guide.style.width = Math.round(r.w) + 'px';
            guide.style.height = Math.round(r.h) + 'px';
        }
        function endReadout() {
            if (readout) { readout.remove(); readout = null; }
            if (guide) { guide.remove(); guide = null; }
        }
        function resizeTo(m, ax, w, h, free) {
            const key = sizeKey(m);
            const s = Object.assign({}, state.size[key]);
            const r = m.getBoundingClientRect();
            const sibs = modsIn(m.parentElement).filter(o => o !== m && o.getClientRects().length).map(o => o.getBoundingClientRect());
            let snapped = false, line = null;
            if (ax.includes('w') && w != null) {
                const [lo, hi] = limits(m, 'w');
                const room = m.parentElement.getBoundingClientRect().width;
                w = Math.max(lo, Math.min(hi, room, w));
                if (!free) {
                    // A neighbour's width, or a half or third of the row (so two or three share it).
                    const g = parseFloat(getComputedStyle(m.parentElement).columnGap) || 0;
                    const shares = flowsRow(m.parentElement) ? [(room - g) / 2, (room - 2 * g) / 3] : [];
                    const near = sibs.map(o => o.width).concat(shares).find(v => Math.abs(v - w) < SNAP * 1.5);
                    if (near) { w = Math.floor(near); snapped = true; }
                }
                s.w = Math.round(w);
            }
            if (ax.includes('h') && h != null) {
                const [lo, hi] = limits(m, 'h');
                const floor = 'modScroll' in m.dataset ? Math.max(lo, 80) : Math.max(lo, m._modContentH || 0);
                h = Math.max(floor, Math.min(hi, h));
                if (!free) {
                    // Line the bottom up with a neighbour's, or match its height.
                    const b = sibs.find(o => Math.abs(r.top + h - o.bottom) < SNAP && r.top + (o.bottom - r.top) >= floor);
                    const eq = sibs.find(o => Math.abs(o.height - h) < SNAP && o.height >= floor);
                    if (b) { h = b.bottom - r.top; snapped = true; line = { x: Math.min(r.left, b.left), y: b.bottom, w: Math.max(r.right, b.right) - Math.min(r.left, b.left), h: 0 }; }
                    else if (eq) { h = eq.height; snapped = true; }
                }
                s.h = Math.round(h);
            }
            state.size[key] = s;
            applySize(m);
            return { w: ax.includes('w') ? s.w : null, h: ax.includes('h') ? s.h : null, snapped, line };
        }
        // The handle's kind follows the host the block is in now (place() keeps it current).
        function setKind(h, ax) {
            if (h.dataset.axes === ax) return;
            h.dataset.axes = ax;
            h.className = 'mod-size' + (ax ? ' is-' + ax : '');
            h.innerHTML = ax ? ICON[ax] : '';
            h.hidden = !ax;
            h.m.classList.toggle('has-mod-h', ax.includes('h'));
        }
        function handle(m) {
            const h = document.createElement('button');
            h.type = 'button';
            h.m = m;
            h.dataset.for = m.dataset.mod;
            setKind(h, axes(m));
            h.addEventListener('pointerdown', e => {
                const ax = h.dataset.axes;
                if (e.button !== 0 || !ax) return;
                e.preventDefault();
                h.setPointerCapture(e.pointerId);
                const r0 = m.getBoundingClientRect();
                m._modContentH = contentHeight(m);
                const x0 = e.clientX, y0 = e.clientY;
                document.documentElement.classList.add('mod-sizing', 'mod-sizing-' + ax);
                const move = ev => {
                    // Only an axis actually moved (or already sized) is fixed: dragging a corner
                    // straight down leaves the width to the layout.
                    const had = state.size[sizeKey(m)] || {};
                    const dx = ev.clientX - x0, dy = ev.clientY - y0;
                    const res = resizeTo(m, ax, (had.w || Math.abs(dx) >= 2) ? r0.width + dx : null,
                        (had.h || Math.abs(dy) >= 2) ? r0.height + dy : null, ev.altKey);
                    showReadout(ev.clientX, ev.clientY, res.w, res.h, res.snapped);
                    showGuide(res.line);
                };
                const up = () => {
                    h.removeEventListener('pointermove', move);
                    h.removeEventListener('pointerup', up);
                    h.removeEventListener('pointercancel', up);
                    document.documentElement.classList.remove('mod-sizing', 'mod-sizing-' + ax);
                    endReadout();
                    save();
                };
                h.addEventListener('pointermove', move);
                h.addEventListener('pointerup', up);
                h.addEventListener('pointercancel', up);
            });
            const natural = () => { delete state.size[sizeKey(m)]; applySize(m); save(); };
            h.addEventListener('dblclick', natural);
            h.addEventListener('keydown', e => {
                const ax = h.dataset.axes;
                if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); natural(); return; }
                const d = e.shiftKey ? 4 : 20;
                const dw = { ArrowLeft: -d, ArrowRight: d }[e.key], dh = { ArrowUp: -d, ArrowDown: d }[e.key];
                if ((dw && !ax.includes('w')) || (dh && !ax.includes('h')) || (!dw && !dh)) return;
                e.preventDefault();
                // From the size it was given, not the size it is drawn at: a transition (the site's
                // reduced-motion rule leaves a 0.01ms one on everything) can lag a frame behind.
                const r = m.getBoundingClientRect();
                const had = state.size[sizeKey(m)] || {};
                m._modContentH = contentHeight(m);
                resizeTo(m, ax, dw ? (had.w || r.width) + dw : null, dh ? (had.h || r.height) + dh : null, true);
                save();
            });
            return h;
        }
        // The host itself made wider or narrower: the rail, by its divider.
        function paneHandle(host) {
            const h = document.createElement('button');
            h.type = 'button';
            h.className = 'mod-size is-pane';
            h.dataset.axes = 'pane';
            h.dataset.for = '@pane:' + hostName(host);
            h.innerHTML = ICON.w;
            const [lo, hi] = host.dataset.modPane.split(/\s+/).map(Number);
            const key = '@pane:' + hostName(host);
            const setW = w => { state.size[key] = { w: Math.round(Math.max(lo, Math.min(hi, w))) }; applyPane(host); return state.size[key].w; };
            h.addEventListener('pointerdown', e => {
                if (e.button !== 0) return;
                e.preventDefault();
                h.setPointerCapture(e.pointerId);
                const w0 = host.getBoundingClientRect().width, x0 = e.clientX;
                document.documentElement.classList.add('mod-sizing', 'mod-sizing-w');
                const sign = host.dataset.modPaneEdge === 'left' ? -1 : 1;
                const move = ev => showReadout(ev.clientX, ev.clientY, setW(w0 + sign * (ev.clientX - x0)), null, false);
                const up = () => {
                    h.removeEventListener('pointermove', move);
                    h.removeEventListener('pointerup', up);
                    h.removeEventListener('pointercancel', up);
                    document.documentElement.classList.remove('mod-sizing', 'mod-sizing-w');
                    endReadout();
                    save();
                };
                h.addEventListener('pointermove', move);
                h.addEventListener('pointerup', up);
                h.addEventListener('pointercancel', up);
            });
            const natural = () => { delete state.size[key]; applyPane(host); save(); };
            h.addEventListener('dblclick', natural);
            h.addEventListener('keydown', e => {
                if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); natural(); return; }
                const d = { ArrowLeft: -20, ArrowRight: 20 }[e.key];
                if (!d) return;
                e.preventDefault();
                setW(host.getBoundingClientRect().width + (host.dataset.modPaneEdge === 'left' ? -d : d));
                save();
            });
            return h;
        }

        // ---- drag ----
        function onDown(e, forced) {
            if (e.button !== 0 || drag) return;
            const m = forced || e.currentTarget;
            // A block inside a block (the game's side column is both): the innermost one moves.
            if (!forced) {
                if (e.__modTaken) return;
                e.__modTaken = true;
            }
            const r = m.getBoundingClientRect();
            drag = { m, id: m.dataset.mod, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, live: false, pid: e.pointerId, last: null, w: r.width, origin: m.parentElement };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onUp);
        }
        function flowsRow(h) {
            const cs = getComputedStyle(h);
            // A grid fills its rows left to right, so it reads like a row too.
            return cs.display.includes('grid') || (cs.display.includes('flex') && cs.flexDirection.startsWith('row'));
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

        function destroy() {
            if (editing) stop();
            watches.forEach(w => w.disconnect());
        }
        return { name: NAME, hosts, start, stop, reset, relabel, place, destroy, removed };
    }
})();
