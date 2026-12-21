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
//   data-mod-within a selector: the block may go only into hosts inside it, and never into a
//                   host that follows the view (the reader's Start button stays in the reader)
// Per host, optional:
//   data-mod-chip="above"  each block's controls sit above it instead of inside its top
//   data-mod-chip="over"   ... or over its top corner, with no room made for them (a tile whose
//                          shape must not change, like the home page's seals)
//   data-mod-bar           this host shows the hint and Reset while editing
//   data-mod-follow        the host moves into whichever [data-mod-slot="<name>"] is in the view
//                          on screen, so a block placed in it is there on every view
//   data-mod-drop          an i18n key for the empty host's "drop here" label
//   data-mod-accept        a selector a block must match to be put here (the reader's toolbar
//                          and bottom bar take only the reader's own buttons, not the rail's cards)
//   data-mod-axes          the axes its blocks may be resized on here (default "wh"): the rail
//                          sets their width itself, so it allows "h" only
//   data-mod-pane          "min max": the host itself can be made wider or narrower (the rail)
//   data-mod-pane-edge     "left": its handle is on its left edge (a column on the right)
//   data-mod-grid          "<columns>": once arranged, the host is a grid of small cells. Every
//                          block has a place and a size in cells, can go into any free cell (empty
//                          space too) and be sized one cell at a time; a block it lands on moves
//                          down out of its way. Until then the page's own layout stands: starting
//                          to edit measures where each block is and turns that into cells.
// One [data-mod-toggle] button starts and stops editing for every region at once.
// A region may mix grids and plain hosts: a block carried out of a grid goes into the plain host
// under the pointer, and one carried over a grid takes the cell under it (Word Match's toolbar
// buttons onto its board, a counter out of the side column).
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
    const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
    const GLIDE = { duration: 280, easing: EASE };
    // The lift a block takes when it is picked up, as on a phone's home screen.
    const LIFT = 1.04;
    // Sizes go in steps, like tiles on a grid: a quarter or a third of the row across, a row of
    // 58px down (the survey preview's desk). Alt drags free.
    const ROW_STEP = 58, MIN_STEP_GAP = 24;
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
        // The editing styles are gone: pages that measure (the Phonetics tree) measure again.
        relayout();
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
        const isGrid = h => !!(h && h.dataset && h.dataset.modGrid);
        // In a grid every block can be moved and sized: the grid is what keeps the page in order.
        const canMove = m => can(m, 'move') || isGrid(m.parentElement);
        // The grid's cells: 10px apart, rows of 22px (see ---- grid ---- below).
        const GAP = 10, ROW = 22, PY = ROW + GAP;
        const temp = {};   // measured on starting to edit; kept only once something changes
        const gridOn = h => isGrid(h) && window.innerWidth >= 861;
        const gridOf = h => (gridOn(h) && ((state.grid && state.grid[hostName(h)]) || temp[hostName(h)])) || null;
        // A host with data-mod-screen is laid out over the whole screen, not over the column the
        // page gives it: the window's width less an edge of PAD on each side, and ("wh", the
        // default) rows down to the bottom of the window. "w" is the width only, for a host that
        // holds another such host below it.
        const PAD = 24;
        const screenOf = h => (gridOn(h) && h.dataset.modScreen !== undefined) ? (h.dataset.modScreen || 'wh') : '';
        let slot = null;   // where a block carried in a grid will land
        const rank = m => (m.dataset.modRank === undefined ? 50 : +m.dataset.modRank);
        // ---- sizes ----
        // A size belongs to a block IN a host: the skipped words made tall in the rail are not
        // made tall by being carried into the stage.
        const sizeKey = m => m.dataset.mod + '@' + hostName(m.parentElement);
        const axes = m => {
            if (isGrid(m.parentElement)) return 'wh';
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
            m.classList.add('is-mod-measure');   // a grid cell stretches it otherwise
            const v = m.getBoundingClientRect().height;
            m.classList.remove('is-mod-measure');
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
        // A grid host shown, or its blocks drawn, after the layout was applied: lay it out again.
        // (var: applyGrid runs once before this line, when the region is first laid out)
        var gridWatch = new ResizeObserver(entries => {
            entries.forEach(en => {
                const h = en.target.matches('[data-mod-grid]') ? en.target : en.target.parentElement && en.target.parentElement.closest('[data-mod-grid]');
                if (!h || !hosts.includes(h) || !isGrid(h) || h._modQueued || (drag && drag.origin === h)) return;
                h._modQueued = true;
                requestAnimationFrame(() => { h._modQueued = false; if (gridOf(h) || h.classList.contains('is-mod-grid')) { applyGrid(h); watches.forEach(w => w.takeRecords()); } });
            });
        });
        // A screen host is as wide as the window, so a new window size is a new drawing.
        const onWinResize = () => hosts.forEach(h => {
            if (!(h._modBleed || (screenOf(h) && gridOf(h))) || h._modQueued) return;
            h._modQueued = true;
            requestAnimationFrame(() => { h._modQueued = false; applyGrid(h); watches.forEach(w => w.takeRecords()); });
        });
        window.addEventListener('resize', onWinResize);
        hosts.filter(isGrid).forEach(h => {
            gridWatch.observe(h);
            modsIn(h).forEach(m => gridWatch.observe(m));
            h.addEventListener('mod-regrid', () => requestAnimationFrame(() => { if (gridOf(h)) { applyGrid(h); watches.forEach(w => w.takeRecords()); } }));
        });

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
            return { order, fold: {}, hide: {}, size: {}, grid: {} };
        }
        function load() {
            const s0 = blank();
            try {
                const s = JSON.parse(localStorage.getItem(KEY) || 'null');
                if (s && s.order && typeof s.order === 'object') {
                    // An older single-host store kept a plain list.
                    const order = Array.isArray(s.order) ? { [hostName(hosts[0])]: s.order } : s.order;
                    hosts.forEach(h => { if (!Array.isArray(order[hostName(h)])) order[hostName(h)] = []; });
                    return { order, fold: s.fold || {}, hide: s.hide || {}, size: s.size || {}, grid: s.grid || {} };
                }
            } catch (e) { /* a broken store is the default layout */ }
            return s0;
        }
        function save() {
            relayout();
            const any = o => Object.keys(o).some(k => o[k]);
            const plain = hosts.every(h => same(state.order[hostName(h)].filter(byId), DEFAULT[hostName(h)].filter(byId))) &&
                !any(state.fold) && !any(state.hide) && !any(state.size) && !any(state.grid);
            // The default layout is not stored: a visitor who never customises leaves no trace.
            if (plain) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify(state));
        }
        function same(a, b) { return a.length === b.length && a.every((x, i) => x === b[i]); }

        function applySize(m) {
            if (drag && drag.m === m) return;
            if (m.classList.contains('is-mod-cell')) return;   // its grid cell is its size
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

        // ---- grid ----
        function own(h) {
            // The layout being changed becomes the visitor's own.
            const n = hostName(h);
            if (!state.grid[n]) { state.grid[n] = temp[n] || {}; delete temp[n]; }
            return state.grid[n];
        }
        function metrics(h) {
            const cs = getComputedStyle(h), r = h.getBoundingClientRect();
            const f = k => parseFloat(cs[k]) || 0;
            const C = +h.dataset.modGrid || 24;
            // A screen host is measured as it WILL be laid out, so that starting to edit (which
            // measures before the host is widened) and every later drawing agree on the cells.
            if (screenOf(h)) {
                const W = document.documentElement.clientWidth - 2 * PAD;
                const cw = (W - (C - 1) * GAP) / C;
                return { left: PAD, top: r.top + f('borderTopWidth') + f('paddingTop'), C, cw, px: cw + GAP, py: PY, pl: 0, pt: f('paddingTop') };
            }
            const W = r.width - f('paddingLeft') - f('paddingRight') - f('borderLeftWidth') - f('borderRightWidth');
            const cw = (W - (C - 1) * GAP) / C;
            return { left: r.left + f('borderLeftWidth') + f('paddingLeft'), top: r.top + f('borderTopWidth') + f('paddingTop'), C, cw, px: cw + GAP, py: PY,
                pl: f('paddingLeft'), pt: f('paddingTop') };
        }
        // Widen a screen host to the window, or give it back to the page. Whatever clips it on the
        // way up (Word Match's main, Grammar Connect's section) shows its overflow meanwhile.
        const BLEED = ['box-sizing', 'width', 'max-width', 'min-width', 'padding-left', 'padding-right', 'align-self', 'justify-self', 'flex', 'margin-left', 'margin-right'];
        function bleed(h, on) {
            if (!on) {
                if (!h._modBleed) return;
                BLEED.forEach(k => h.style.removeProperty(k));
                h._modBleed.forEach(a => a.classList.remove('mod-unclip'));
                h._modBleed = null;
                return;
            }
            if (!h._modBleed) {
                h._modBleed = [];
                for (let a = h.parentElement; a && a !== document.body; a = a.parentElement) {
                    if (getComputedStyle(a).overflowX !== 'visible') { a.classList.add('mod-unclip'); h._modBleed.push(a); }
                }
            }
            const set = (k, v) => h.style.setProperty(k, v, 'important');
            set('box-sizing', 'border-box');
            set('width', (document.documentElement.clientWidth - 2 * PAD) + 'px');
            set('max-width', 'none');
            set('min-width', '0');
            set('padding-left', '0');
            set('padding-right', '0');
            set('align-self', 'flex-start');
            set('justify-self', 'start');
            set('flex', 'none');
            set('margin-right', '0');
            // Lined up from no margin at all, and only while it is drawn: measured inside a hidden
            // view every left is 0, and adding to the margin already there pushed the board
            // further over on each drawing (-736px after a reload). The host is drawn again,
            // and lined up, when its view is shown.
            if (!h.getClientRects().length) return;
            set('margin-left', '0px');
            // Twice: a first move can change what the parent does with the rest of the row.
            for (let i = 0; i < 2; i++) {
                const off = PAD - h.getBoundingClientRect().left;
                if (Math.abs(off) < 0.5) break;
                set('margin-left', ((parseFloat(getComputedStyle(h).marginLeft) || 0) + off) + 'px');
            }
        }
        // What a grid lays out: its blocks, and whatever else the page put straight in the host (a
        // heading row, a hint, another host). Those are PINS: laid out like a block, a whole row
        // wide and as tall as what they hold, so the grid puts them somewhere rather than in a
        // single 22px row -- but nothing picks them up. A pin's id is its place among them.
        function pinsIn(h) {
            // (Out of the flow -- absolute or fixed -- a child takes no place in a grid either.)
            return [...h.children].filter(c => !c.matches('[data-mod], .mod-bar, .mod-slot, script, template, style') && !/^(absolute|fixed)$/.test(getComputedStyle(c).position))
                .map((c, i) => { c.dataset.modPin = '~' + i; return c; });
        }
        function cid(el) { return el.dataset.mod || el.dataset.modPin; }
        function cellsIn(h) { return modsIn(h).concat(pinsIn(h)); }
        function shownMods(h) {
            return modsIn(h).filter(m => !state.hide[m.dataset.mod] && m.getClientRects().length)
                .concat(pinsIn(h).filter(c => c.getClientRects().length));
        }
        function overlap(a, b) { return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h; }
        function copy(L) { return JSON.parse(JSON.stringify(L || {})); }
        // The block `first` keeps its place; every block it covers moves down below it, and so on
        // down the page. Only the blocks on screen take part (a view's hidden block keeps its cell).
        function settle(L, ids, first) {
            const order = ids.filter(id => L[id]).sort((a, b) => (a === first ? -1 : b === first ? 1 : L[a].y - L[b].y || L[a].x - L[b].x));
            const placed = [];
            order.forEach(id => {
                const p = L[id];
                for (let i = 0; i < 400; i++) { const o = placed.find(q => overlap(p, q)); if (!o) break; p.y = o.y + o.h; }
                placed.push(p);
            });
        }
        // A layout about to be changed takes the heights as drawn: a saved height is only the
        // visitor's where they set one (uh), and pushing from any other would push by the wrong
        // number of rows.
        function drawnHeights(L, h) {
            const D = h._modR;
            if (D) Object.keys(L).forEach(id => { if (D[id] && !L[id].uh) L[id].h = D[id].h; });
            return L;
        }
        function measureGrid(h) {
            const g = metrics(h), L = {};
            shownMods(h).forEach(m => {
                const r = m.getBoundingClientRect();
                const x = Math.max(0, Math.min(g.C - 1, Math.round((r.left - g.left) / g.px)));
                if (m.dataset.modPin) { L[cid(m)] = { x: 0, w: g.C, y: Math.max(0, Math.round((r.top - g.top) / g.py)), h: Math.max(1, Math.ceil((r.height + GAP) / g.py - 0.2)) }; return; }
                // Width rounded UP: a cell narrower than the block would wrap what it holds (a
                // heading onto two lines) and push everything under it down.
                L[m.dataset.mod] = {
                    x, w: Math.max(1, Math.min(g.C - x, Math.ceil((r.width + GAP) / g.px - 0.08))),
                    y: Math.max(0, Math.round((r.top - g.top) / g.py)), h: Math.max(1, Math.ceil((r.height + GAP) / g.py - 0.2)),
                };
            });
            settle(L, Object.keys(L));
            return L;
        }
        function setCell(m, p) {
            m.classList.add('is-mod-cell', 'has-mod-size');
            m.style.gridColumn = (p.x + 1) + ' / span ' + p.w;
            m.style.gridRow = (p.y + 1) + ' / span ' + p.h;
        }
        function clearCell(m) {
            if (!m.classList.contains('is-mod-cell')) return;
            m.classList.remove('is-mod-cell', 'has-mod-size');
            m.style.gridColumn = '';
            m.style.gridRow = '';
        }
        // The fewest rows a block can have at its width: what it holds (a list may scroll instead).
        function floorRows(m) {
            const px = 'modScroll' in m.dataset ? 80 : contentHeight(m);
            return Math.max(1, Math.ceil((px + GAP) / PY - 0.05));
        }
        function applyGrid(h) {
            const L = gridOf(h);
            if (!L) {
                bleed(h, false);
                if (h.classList.contains('is-mod-grid')) {
                    h.classList.remove('is-mod-grid');
                    ['--mod-cols', '--mod-px', '--mod-pl', '--mod-pt', 'grid-template-rows'].forEach(k => h.style.removeProperty(k));
                }
                cellsIn(h).forEach(clearCell);
                return;
            }
            bleed(h, !!screenOf(h));
            const g = metrics(h);
            h.classList.add('is-mod-grid');
            h.style.setProperty('--mod-cols', g.C);
            h.style.setProperty('--mod-px', g.px + 'px');
            h.style.setProperty('--mod-pl', g.pl + 'px');
            h.style.setProperty('--mod-pt', g.pt + 'px');
            modsIn(h).forEach(m => { if (state.hide[m.dataset.mod]) clearCell(m); });
            const shown = shownMods(h);
            const ids = shown.map(cid);
            // A block with no cell yet (a view shown for the first time) goes in the first free
            // place from the top that it fits.
            shown.forEach(m => {
                const id = cid(m);
                if (L[id]) return;
                const w = m.dataset.modPin ? g.C : Math.max(1, Math.min(g.C, Math.round((m.getBoundingClientRect().width + GAP) / g.px) || g.C));
                const p = { x: 0, y: 0, w, h: 1 };
                const others = ids.filter(o => o !== id && L[o]).map(o => L[o]);
                search: for (let y = 0; y < 400; y++) for (let x = 0; x + w <= g.C; x++) {
                    p.x = x; p.y = y;
                    if (!others.some(o => overlap(p, o))) break search;
                }
                L[id] = p;
            });
            shown.forEach(m => setCell(m, L[cid(m)]));
            // A cell keeps its size while what it holds grows: watch what it holds too.
            if (gridWatch) shown.forEach(m => [...m.children].forEach(c => gridWatch.observe(c)));
            // A block not on screen yet keeps its cell for when it is; one with none spans the row
            // rather than falling into a single column.
            modsIn(h).forEach(m => {
                if (shown.includes(m) || state.hide[m.dataset.mod]) return;
                if (L[m.dataset.mod]) setCell(m, L[m.dataset.mod]);
                else { m.classList.add('is-mod-cell', 'has-mod-size'); m.style.gridColumn = '1 / -1'; m.style.gridRow = ''; }
            });
            // What is drawn is worked out from what the visitor chose (L, which is what is saved),
            // never written back into it: heights follow what each block holds -- exactly, unless
            // the visitor gave a block a height of its own (uh), which is then never less than what
            // it holds -- and a block that grows onto another pushes it down, for this drawing only.
            // So the page after a reload is the page before it.
            const R = copy(L);
            shown.forEach(m => {
                const p = R[cid(m)], f = floorRows(m);
                p.h = p.uh ? Math.max(p.h, f) : f;
            });
            settle(R, ids, drag && drag.m && ids.includes(drag.id) ? drag.id : undefined);
            shown.forEach(m => setCell(m, R[cid(m)]));
            h._modR = R;
            // Rows enough for every block, and while editing a few empty ones to drop into.
            const bottom = shown.reduce((a, m) => Math.max(a, R[cid(m)].y + R[cid(m)].h), 1);
            // While editing, a few empty rows to drop into -- two for a grid that is itself a block
            // of another (the dashboard's tool cards), whose spare rows push the page down.
            const nested = h.matches('[data-mod]') && h.parentElement && h.parentElement.closest('[data-mod-grid]');
            let need = bottom + (editing ? (nested ? 2 : 6) : 0);
            // A screen host has cells down to the bottom of the window, so the empty part of the
            // first screen is room to put a block in.
            if (screenOf(h).includes('h')) {
                const top = h.getBoundingClientRect().top + window.scrollY + g.pt;
                need = Math.max(need, Math.floor((window.innerHeight - top - PAD + GAP) / PY));
            }
            const rows = 'repeat(' + need + ', ' + ROW + 'px)';
            if (h.style.gridTemplateRows !== rows) {
                h.style.gridTemplateRows = rows;
                // A grid that is a block of another grid (the dashboard's tool cards) has grown or
                // shrunk inside its cell, which does not change the cell: tell the grid around it.
                const outer = (h.matches('[data-mod]') || h.dataset.modPin) && h.parentElement && h.parentElement.closest('[data-mod-grid]');
                if (outer) outer.dispatchEvent(new CustomEvent('mod-regrid'));
            }
            // The page is read in the order it is seen: top to bottom, left to right.
            const want = modsIn(h).slice().sort((a, b) => {
                const p = R[a.dataset.mod] || L[a.dataset.mod], q = R[b.dataset.mod] || L[b.dataset.mod];
                if (!p || !q) return 0;
                return p.y - q.y || p.x - q.x;
            });
            if (!same(modsIn(h), want)) { want.forEach(el => h.appendChild(el)); state.order[hostName(h)] = want.map(m => m.dataset.mod).concat(state.order[hostName(h)].filter(id => !byId(id))); }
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
                if (!gridOf(m.parentElement)) clearCell(m);
                applySize(m);
            });
            hosts.forEach(applyPane);
            hosts.forEach(applyGrid);
            watches.forEach(w => w.takeRecords());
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
            // Measured before the editing styles make room for the controls.
            hosts.forEach(h => { if (gridOn(h) && !state.grid[hostName(h)]) temp[hostName(h)] = measureGrid(h); });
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
            Object.keys(temp).forEach(k => delete temp[k]);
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
                if (canMove(m)) m.addEventListener('pointerdown', onDown);
                if (m.dataset.modResize || can(m, 'size') || isGrid(m.parentElement)) {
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
            if (slot) { slot.remove(); slot = null; }
            chips.forEach(c => c.remove());
            handles.forEach(h => h.remove());
            mods().forEach(m => m.classList.remove('has-mod-h'));
            chips.clear();
            handles.clear();
        }
        function reset() {
            state = blank();
            Object.keys(temp).forEach(k => delete temp[k]);
            if (editing) {
                // Measured from the page's own layout, as on starting to edit.
                hosts.forEach(h => h.classList.remove('is-mod-editing'));
                apply(false);
                hosts.forEach(h => { if (gridOn(h)) temp[hostName(h)] = measureGrid(h); });
                hosts.forEach(h => h.classList.add('is-mod-editing'));
            }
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
            if (canMove(m)) c.insertAdjacentHTML('beforeend', '<button type="button" class="mod-grip">' + ICON.grip + '</button>');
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
                    if (gridOf(m.parentElement)) {
                        // One cell at a time, in the arrow's direction.
                        const h = m.parentElement, L = drawnHeights(own(h), h), p = L[id], g = metrics(h);
                        if (!p) return;
                        const D = h._modR || L, here = D[id] || p;
                        let dx = { ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0, dy = { ArrowUp: -1, ArrowDown: 1 }[e.key] || 0;
                        // At the row's edge (a block as wide as the row), sideways means the next or
                        // the previous block: it swaps with the one below or above.
                        if (dx && Math.max(0, Math.min(g.C - p.w, here.x + dx)) === here.x) { dy = dx; dx = 0; }
                        const nx = Math.max(0, Math.min(g.C - p.w, here.x + dx)), ny = Math.max(0, here.y + dy);
                        if (nx === here.x && ny === here.y) return;
                        const snap = rects();
                        const ids = shownMods(h).map(cid);
                        // One cell -- or, if that runs into the next block, past it: the two swap.
                        // (A pin does not swap; it is pushed down like any block landed on.)
                        const hit = ids.filter(o => o !== id && o[0] !== '~').find(o => D[o] && L[o] && overlap({ x: nx, y: ny, w: here.w, h: here.h }, D[o]));
                        if (hit) {
                            const q = D[hit], b = L[hit];
                            if (dy > 0) { b.y = here.y; p.y = here.y + q.h; }
                            else if (dy < 0) { p.y = q.y; b.y = q.y + here.h; }
                            else if (dx > 0) { b.x = here.x; p.x = Math.min(g.C - p.w, here.x + q.w); b.y = q.y; p.y = here.y; }
                            else { p.x = q.x; b.x = Math.min(g.C - q.w, q.x + here.w); }
                        } else { p.x = nx; p.y = ny; }
                        settle(L, ids, id);
                        apply(false);
                        glide(snap);
                        save();
                        byId(id).scrollIntoView({ block: 'nearest' });
                        q('.mod-grip').focus();
                        return;
                    }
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
            // Controls go where they cover nothing: in a grid the blocks are 10px apart, and a
            // block's controls can land on the resize corner of the one above or beside it. Each
            // chip tries its places in turn and takes the first clear of every handle and of the
            // chips already placed.
            const taken = [];
            // Every region's handles: a block of one host sits next to the blocks of another.
            // Every region's handles: a block of one host sits next to the blocks of another. And the
            // other regions' chips (this region's are added as they are placed).
            const mine = new Set(chips.values());
            document.querySelectorAll('.mod-layer .mod-size, .mod-layer .mod-chip').forEach(h => {
                if (mine.has(h) || h.hidden || h.style.visibility === 'hidden') return;
                const b = h.getBoundingClientRect();
                if (b.width) taken.push(b);
            });
            const clear = (x, y, w, hgt) => !taken.some(b => x < b.right + 2 && b.left - 2 < x + w && y < b.bottom + 2 && b.top - 2 < y + hgt);
            chips.forEach((c, m) => {
                const r = m.getBoundingClientRect();
                const off = (!r.width && !r.height) || r.top < top;
                c.style.visibility = off ? 'hidden' : '';
                if (off) return;
                const inGrid = m.classList.contains('is-mod-cell');
                const above = !inGrid && m.parentElement && m.parentElement.dataset.modChip === 'above';
                const cw = c.offsetWidth, ch = c.offsetHeight;
                let spots;
                if (!inGrid) spots = [[r.right - cw, above ? r.top - ch - 6 : r.top]];
                else {
                    // A block holding blocks keeps its own along its bottom edge, clear of theirs.
                    const edge = m.hasAttribute('data-mod-host') ? r.bottom - ch / 2 : r.top - ch / 2;
                    spots = [[r.left + 10, edge], [r.right - cw - 40, edge], [r.left + 10, edge + ch / 2 + 4], [r.right - cw - 40, edge + ch / 2 + 4]];
                }
                const [x, y] = spots.find(([sx, sy]) => clear(sx, sy, cw, ch)) || spots[0];
                taken.push({ left: x, top: y, right: x + cw, bottom: y + ch });
                c.style.transform = `translate(${Math.round(x + sx)}px, ${Math.round(y + sy)}px)`;
            });
            dodgeBar(taken);
        }
        // The floating hint bar moves to the window's left edge while a control is under it.
        function dodgeBar(rs) {
            const fb = document.querySelector('.mod-bar.is-floating');
            if (!fb) return;
            const was = fb.classList.contains('is-left');
            fb.classList.remove('is-left');
            const b = fb.getBoundingClientRect();
            // Every control on the page, every region's: the bar is one for all of them.
            const all = [...document.querySelectorAll('.mod-layer .mod-chip, .mod-layer .mod-size')]
                .filter(el => !el.hidden && el.style.visibility !== 'hidden').map(el => el.getBoundingClientRect()).concat(rs);
            const under = all.some(q => q.width && q.left < b.right && b.left < q.right && q.top < b.bottom && b.top < q.bottom);
            fb.classList.toggle('is-left', under);
            void was;
        }

        // ---- resize ----
        // One handle per block: on its right edge for width, its bottom edge for height, its
        // corner for both. While it is dragged a readout gives the size, and the block snaps to a
        // neighbour's width or height, or lines its bottom up with a neighbour's, within a few
        // pixels -- with a guide drawn along the line it snapped to. Alt drags without snapping.
        // Double-click (or Delete) gives the block back its own size.
        const SNAP = 8;
        let readout = null, guide = null;
        function showReadout(x, y, w, h, snapped, cols) {
            if (!readout) { readout = document.createElement('div'); readout.className = 'mod-readout'; layer.appendChild(readout); }
            // In a grid: columns of the row, and rows.
            readout.textContent = cols ? w + '/' + cols + ' × ' + h
                : (w ? Math.round(w) : '') + (w && h ? ' × ' : '') + (h ? Math.round(h) : '');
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
        // The sizes a block may take: inside [lo, hi], none closer than MIN_STEP_GAP to another.
        function steps(list, lo, hi) {
            const out = [];
            list.filter(v => v >= lo - 0.5 && v <= hi + 0.5).sort((a, b) => a - b)
                .forEach(v => { if (!out.length || v - out[out.length - 1] >= MIN_STEP_GAP) out.push(v); });
            return out;
        }
        function nearest(list, v) {
            let best = null;
            list.forEach(x => { if (best == null || Math.abs(x - v) < Math.abs(best - v)) best = x; });
            return best;
        }
        function resizeTo(m, ax, w, h, free) {
            const prev = Object.assign({}, state.size[sizeKey(m)]);
            const before = free ? null : rects();
            const key = sizeKey(m);
            const s = Object.assign({}, state.size[key]);
            const r = m.getBoundingClientRect();
            const sibs = modsIn(m.parentElement).filter(o => o !== m && o.getClientRects().length).map(o => o.getBoundingClientRect());
            let snapped = false, line = null;
            if (ax.includes('w') && w != null) {
                const [lo, hi] = limits(m, 'w');
                const room = m.parentElement.getBoundingClientRect().width;
                const top = Math.min(hi, room);
                w = Math.max(Math.min(lo, top), Math.min(top, w));
                if (!free) {
                    const g = parseFloat(getComputedStyle(m.parentElement).columnGap) || 14;
                    const cand = [lo, top].concat(sibs.map(o => o.width));
                    [4, 3, 2].forEach(n => { for (let k = 1; k <= n; k++) cand.push(k * (room - (n - 1) * g) / n + (k - 1) * g); });
                    const pick = nearest(steps(cand, Math.min(lo, top), top), w);
                    if (pick != null) { snapped = Math.abs(pick - w) > 0.5; w = Math.floor(pick); }
                }
                s.w = Math.round(w);
            }
            if (ax.includes('h') && h != null) {
                const [lo, hi] = limits(m, 'h');
                const floor = 'modScroll' in m.dataset ? Math.max(lo, 80) : Math.max(lo, m._modContentH || 0);
                h = Math.max(floor, Math.min(hi, h));
                if (!free) {
                    // Rows of ROW_STEP above what it needs, or a neighbour's bottom or height.
                    const cand = [floor, hi];
                    for (let v = floor + ROW_STEP; v < hi; v += ROW_STEP) cand.push(v);
                    sibs.forEach(o => { cand.push(o.height); cand.push(o.bottom - r.top); });
                    const pick = nearest(steps(cand, floor, hi), h);
                    if (pick != null) {
                        h = pick;
                        const b = sibs.find(o => Math.abs(r.top + h - o.bottom) < 1);
                        snapped = true;
                        if (b) line = { x: Math.min(r.left, b.left), y: b.bottom, w: Math.max(r.right, b.right) - Math.min(r.left, b.left), h: 0 };
                    }
                }
                s.h = Math.round(h);
            }
            state.size[key] = s;
            applySize(m);
            // A step taken: the blocks around it slide into their new places.
            if (before && (prev.w !== s.w || prev.h !== s.h)) glide(before, m);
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
                const gh = m.parentElement;
                if (gridOf(gh)) {
                    const L0 = drawnHeights(copy(own(gh)), gh), id = m.dataset.mod, g = metrics(gh), p0 = L0[id];
                    const lo = Math.max(1, Math.ceil((limits(m, 'w')[0] * 0.5 + GAP) / g.px));
                    const gmove = ev => {
                        const L = copy(L0), p = L[id];
                        p.w = Math.max(Math.min(lo, g.C - p.x), Math.min(g.C - p.x, Math.round((r0.width + ev.clientX - x0 + GAP) / g.px)));
                        const nh = Math.max(1, Math.round((r0.height + ev.clientY - y0 + GAP) / g.py));
                        if (nh !== p0.h) { p.h = nh; p.uh = true; }
                        const cur = state.grid[hostName(gh)][id];
                        if (cur.w !== p.w || cur.h !== p.h) {
                            const snap = rects();
                            settle(L, shownMods(gh).map(cid), id);
                            state.grid[hostName(gh)] = L;
                            apply(false);
                            glide(snap, m);
                        }
                        const now = (gh._modR && gh._modR[id]) || state.grid[hostName(gh)][id];
                        showReadout(ev.clientX, ev.clientY, now.w, now.h, true, g.C);
                    };
                    const gup = () => {
                        h.removeEventListener('pointermove', gmove);
                        h.removeEventListener('pointerup', gup);
                        h.removeEventListener('pointercancel', gup);
                        document.documentElement.classList.remove('mod-sizing', 'mod-sizing-' + ax);
                        endReadout();
                        save();
                    };
                    void p0;
                    h.addEventListener('pointermove', gmove);
                    h.addEventListener('pointerup', gup);
                    h.addEventListener('pointercancel', gup);
                    return;
                }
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
            const natural = () => {
                if (gridOf(m.parentElement)) { const p = own(m.parentElement)[m.dataset.mod]; if (p) { p.h = 1; delete p.uh; apply(true); save(); } return; }
                delete state.size[sizeKey(m)]; applySize(m); save();
            };
            h.addEventListener('dblclick', natural);
            h.addEventListener('keydown', e => {
                const ax = h.dataset.axes;
                if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); natural(); return; }
                if (gridOf(m.parentElement)) {
                    const gh = m.parentElement, g = metrics(gh);
                    const dw = { ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0, dhh = { ArrowUp: -1, ArrowDown: 1 }[e.key] || 0;
                    if (!dw && !dhh) return;
                    e.preventDefault();
                    const L = drawnHeights(own(gh), gh), p = L[m.dataset.mod];
                    if (!p) return;
                    const snap = rects();
                    p.w = Math.max(1, Math.min(g.C - p.x, p.w + dw));
                    const drawn = (gh._modR && gh._modR[m.dataset.mod]) || p;
                    if (dhh) { p.h = Math.max(1, drawn.h + dhh); p.uh = true; }
                    settle(L, shownMods(gh).map(cid), m.dataset.mod);
                    apply(false);
                    glide(snap, m);
                    save();
                    return;
                }
                const d = e.shiftKey ? 4 : 20;
                const stepped = !e.shiftKey;
                const dw = { ArrowLeft: -d, ArrowRight: d }[e.key], dh = { ArrowUp: -d, ArrowDown: d }[e.key];
                if ((dw && !ax.includes('w')) || (dh && !ax.includes('h')) || (!dw && !dh)) return;
                e.preventDefault();
                // From the size it was given, not the size it is drawn at: a transition (the site's
                // reduced-motion rule leaves a 0.01ms one on everything) can lag a frame behind.
                const r = m.getBoundingClientRect();
                const had = state.size[sizeKey(m)] || {};
                m._modContentH = contentHeight(m);
                if (stepped) {
                    // One step at a time: aim past half a step, and the nearest step is the next.
                    const cur = dw ? (had.w || r.width) : (had.h || r.height);
                    let v = cur + (dw ? dw : dh) * 3;
                    for (let i = 0; i < 40; i++) {
                        const res = resizeTo(m, ax, dw ? v : null, dh ? v : null, false);
                        const now = dw ? res.w : res.h;
                        if (Math.abs(now - cur) > 1 || v < -2000 || v > 4000) break;
                        v += (dw ? dw : dh);
                    }
                } else resizeTo(m, ax, dw ? (had.w || r.width) + dw : null, dh ? (had.h || r.height) + dh : null, true);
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
                if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 3) return;
                drag.live = true;
                drag.t0 = performance.now();
                m.classList.add('is-mod-dragging');
                document.documentElement.classList.add('mod-grabbing');
            }
            e.preventDefault();
            drag.lastE = { clientX: e.clientX, clientY: e.clientY };
            follow(e);
            // What is under the pointer, minus the block being carried (it is under it too, and
            // still belongs to the host it came from). The host is the innermost one there that
            // may take this block: the side column inside the board, the counters inside it.
            const under = document.elementsFromPoint(e.clientX, e.clientY).filter(el => !m.contains(el));
            let zone = under.map(el => el.closest && el.closest('[data-mod-host]')).find(h => h && hosts.includes(h) && mayTake(h, m));
            // A strip a block has just entered grows, wraps, or shrinks its neighbour, which moves
            // its own edge across the pointer, and the block flips in and out. So the host it is in
            // keeps it until the pointer is STICKY_PX past that host's edge (a host inside it may
            // still take it at once).
            const cur = drag.origin;
            if (cur && zone !== cur && hosts.includes(cur) && mayTake(cur, m) && !(zone && cur.contains(zone))) {
                const r = cur.getBoundingClientRect();
                if (r.width && e.clientX > r.left - STICKY_PX && e.clientX < r.right + STICKY_PX
                    && e.clientY > r.top - STICKY_PX && e.clientY < r.bottom + STICKY_PX) zone = cur;
            }
            const home = m.parentElement;
            if (zone && gridOf(zone)) {
                target(zone !== drag.origin ? zone : null);
                if (zone !== home) {
                    if (settling(e)) return;
                    enterGrid(zone, e);
                    settled(e);
                }
                gridMove(e);
                return;
            }
            if (!zone && gridOf(home)) { target(null); gridMove(e); return; }
            const hit = zone && under.map(el => el.closest && el.closest('[data-mod]')).find(el => el && el !== m && el.parentElement === zone);
            target(zone && zone !== drag.origin ? zone : null);
            if (!zone) { drag.last = null; return; }
            let key, ref;
            if (hit) {
                const r = hit.getBoundingClientRect();
                const list = state.order[hostName(zone)].filter(x => x !== drag.id && byId(x));
                // In its own host a block swaps the moment it is carried onto another (no dead
                // half to cross first): it takes that block's place. Into another host, the side
                // of the block it is over decides.
                const own = state.order[hostName(zone)];
                const before = zone === m.parentElement
                    ? own.indexOf(hit.dataset.mod) < own.indexOf(drag.id)
                    : (flowsRow(zone) ? e.clientX < r.left + r.width / 2 : e.clientY < r.top + r.height / 2);
                key = hit.dataset.mod;
                if (zone !== m.parentElement) key += before ? '<' : '>';
                ref = before ? hit.dataset.mod : (list[list.indexOf(hit.dataset.mod) + 1] || null);
            } else {
                // Over a host but not over a block: the end of that host.
                if (zone === m.parentElement && modsIn(zone).length > 1) { drag.last = null; return; }
                key = hostName(zone) + '$';
                ref = null;
            }
            if (key === drag.last) return;
            if (settling(e)) return;
            drag.last = key;
            const from = listOf(drag.id), was = state.order[from].slice();
            if (gridOf(m.parentElement)) leaveGrid(m.parentElement);
            drag.origin = zone;
            moveTo(drag.id, hostName(zone), ref);
            if (from === hostName(zone) && same(state.order[from], was)) return;
            settled(e);
            const snap = rects();
            apply(false);
            glide(snap, m);
            follow(e);
        }
        // A rearrangement moves the blocks around the pointer, so the pointer can land on
        // another block, or another strip, without the hand moving, and set off the next one:
        // in a crowded strip that loops and the blocks twitch. After each one the next waits
        // until the pointer has travelled SETTLE_PX from where it happened AND SETTLE_MS have
        // passed; a pointer that stops inside the wait is looked at again when it ends, so a
        // real drop target is still taken.
        const SETTLE_MS = 160, SETTLE_PX = 10, STICKY_PX = 14, CELL_HOLD = 0.8;
        function settled(e) {
            drag.settle = { t: performance.now(), x: e.clientX, y: e.clientY };
        }
        function settling(e) {
            const s = drag.settle;
            if (!s) return false;
            if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < SETTLE_PX) return true;
            const left = SETTLE_MS - (performance.now() - s.t);
            if (left <= 0) return false;
            const d = drag;
            clearTimeout(d.retry);
            d.retry = setTimeout(() => {
                if (drag !== d || !d.live || !d.lastE) return;
                onMove({ pointerId: d.pid, clientX: d.lastE.clientX, clientY: d.lastE.clientY, preventDefault() {} });
            }, left + 10);
            return true;
        }
        // May host h take block m? Not a host inside the block itself, and for a block kept to
        // one part of the page (data-mod-within) only a host there that does not follow the view.
        function mayTake(h, m) {
            if (m.contains(h)) return false;
            if (h.dataset.modAccept && h !== m.parentElement && !m.matches(h.dataset.modAccept)) return false;
            const w = m.dataset.modWithin;
            return !w || (!!h.closest(w) && h.dataset.modFollow === undefined);
        }
        // A block carried over a grid from somewhere else takes the cell under the pointer, as
        // wide as it is now; the grid it left (if it came from one) gets back its own layout.
        function enterGrid(zone, e) {
            const m = drag.m, from = m.parentElement;
            if (gridOf(from)) leaveGrid(from);
            moveTo(drag.id, hostName(zone), null);
            const L = own(zone), g = metrics(zone);
            const w = Math.max(1, Math.min(g.C, Math.ceil((drag.w + GAP) / g.px - 0.08)));
            L[drag.id] = {
                x: Math.max(0, Math.min(g.C - w, Math.round((e.clientX - drag.dx - g.left) / g.px))),
                y: Math.max(0, Math.round((e.clientY - drag.dy - g.top) / g.py)), w, h: 1,
            };
            drag.origin = zone;
            drag.base = null;
            drag.last = null;
            const snap = rects();
            apply(false);
            glide(snap, m);
        }
        // Carried out of a grid: the blocks it pushed down come back, and its cell is let go.
        function leaveGrid(from) {
            const B = copy(drag.base && drag.origin === from ? drag.base : own(from));
            delete B[drag.id];
            state.grid[hostName(from)] = B;
            drag.base = null;
        }
        // In a grid the block's corner picks the cell it goes to; whatever it lands on moves down
        // out of its way, and comes back when it moves on (each step starts from the layout the
        // drag began with).
        function gridMove(e) {
            const m = drag.m, h = drag.origin, g = metrics(h);
            if (!drag.base) drag.base = drawnHeights(copy(own(h)), h);
            const p0 = drag.base[drag.id];
            if (!p0) return;
            const fx = (e.clientX - drag.dx - g.left) / g.px, fy = (e.clientY - drag.dy - g.top) / g.py;
            const cur = state.grid[hostName(h)][drag.id];
            let x = Math.max(0, Math.min(g.C - p0.w, Math.round(fx)));
            let y = Math.max(0, Math.round(fy));
            // A hand never holds still: a pointer resting on the line between two cells crossed it
            // with every wobble, and each crossing pushed the blocks below down and back up. The
            // block keeps its cell until the pointer is CELL_HOLD of a cell away from it. Not when
            // it is going to an EDGE cell: the window's edge stops the pointer short of that.
            if (cur && Math.abs(fx - cur.x) < CELL_HOLD && x !== 0 && x !== g.C - p0.w) x = cur.x;
            if (cur && Math.abs(fy - cur.y) < CELL_HOLD && y !== 0) y = cur.y;
            if (!cur || cur.x !== x || cur.y !== y) {
                const L = copy(drag.base);
                L[drag.id].x = x; L[drag.id].y = y;
                settle(L, shownMods(h).map(cid), drag.id);
                const snap = rects();
                state.grid[hostName(h)] = L;
                apply(false);
                glide(snap, m);
            }
            follow(e);
            showSlot(m);
        }
        // Where the block will land: its cell, outlined under it.
        function showSlot(m) {
            if (!slot) { slot = document.createElement('div'); slot.className = 'mod-slot'; layer.appendChild(slot); }
            const tr = m.style.transform;
            m.style.transform = '';
            const r = m.getBoundingClientRect();
            m.style.transform = tr;
            slot.style.transform = `translate(${Math.round(r.left + window.scrollX)}px, ${Math.round(r.top + window.scrollY)}px)`;
            slot.style.width = Math.round(r.width) + 'px';
            slot.style.height = Math.round(r.height) + 'px';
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
            // It grows into the lift over 160ms rather than jumping to it.
            const k = RM() ? 1 : 1 + (LIFT - 1) * Math.min(1, (performance.now() - (drag.t0 || 0)) / 160);
            m.style.transform = `translate(${x}px, ${y}px) scale(${k.toFixed(4)})`;
            if (k < LIFT && !RM() && !drag.liftRaf) {
                drag.liftRaf = requestAnimationFrame(() => { if (drag && drag.m === m) { drag.liftRaf = 0; follow(drag.lastE || e); } });
            }
        }
        function onUp(e) {
            if (!drag || e.pointerId !== drag.pid) return;
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            const { m, live, held } = drag;
            clearTimeout(drag.retry);
            drag = null;
            target(null);
            if (slot) { slot.remove(); slot = null; }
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
            window.removeEventListener('resize', onWinResize);
            hosts.forEach(h => bleed(h, false));
            gridWatch.disconnect();
            watches.forEach(w => w.disconnect());
        }
        return { name: NAME, hosts, start, stop, reset, relabel, place, destroy, removed };
    }
})();
