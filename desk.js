// The home page as a personal desk (2026-12-17). The owner's pick, from the survey preview
// artifact: blocks on a four-column desk, each 1-4 columns wide and 1-3 units tall, moved by
// a handle (a block carried onto another takes its place), folded to its title, removed, added
// back from the Customize menu, and resized by its corner one step at a time. The neighbours
// glide to their new places and -- unlike the artifact, where it jumped -- the block being
// resized or folded grows to its new size too.
//
// Built on a desktop only: below 861px the page is the phone launcher (.hub-sheet), which is
// also what a visitor without JS sees. The layout is kept on this device, in khanjp-desk.
// Every Mongolian string here that is not reused from elsewhere is a draft by Claude.
(function () {
    const root = document.getElementById('desk');
    const col = root && root.closest('.hub-col');
    if (!root || !col) return;

    const KEY = 'khanjp-desk';
    const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
    const UNIT_ROWS = 3, GAP = 14, MAXC = 4, MAXR = 3;
    const RM = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = (k, fb) => (window.t ? window.t(k) : fb) || fb || k;
    const tf = (k, o) => (window.tf ? window.tf(k, o) : t(k));
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const bare = s => String(s || '').replace(/<rt>.*?<\/rt>|<rp>.*?<\/rp>|<[^>]+>/g, '');

    // The six tools, each in its own seal colour (the same literals as the masthead's tabs).
    const TOOLS = [
        { id: 'origins', href: 'origins.html', seal: '#0e6c83', ico: 't-origins', small: 'i-origins' },
        { id: 'game', href: 'game.html', seal: '#5a55b0', ico: 't-wordmatch', small: 'i-wordmatch' },
        { id: 'phonetics', href: 'phonetics.html', seal: '#1f6b52', ico: 't-phonetics', small: 'i-phonetics' },
        { id: 'grammar', href: 'grammar.html', seal: '#b0432f', ico: 't-grammar', small: 'i-grammar' },
        { id: 'reading', href: 'reading.html', seal: '#6b1f52', ico: 't-reader', small: 'i-reader' },
        { id: 'dictionary', href: 'dictionary.html', seal: '#222939', ico: 't-vocabulary', small: 'i-vocabulary' },
    ];
    const CATALOG = {
        progress: { title: 'desk.progress', def: [2, 1], small: 'i-dashboard', seal: '#4a2c3a' },
        path: { title: 'nav.studyPath', def: [2, 1], small: 'i-path', seal: '#0e6c83' },
        recent: { title: 'desk.recent', def: [2, 1], small: 'i-vocabulary', seal: '#222939' },
        skipped: { title: 'desk.skipped', def: [2, 1], small: 'i-reader', seal: '#6b1f52' },
        weak: { title: 'desk.weak', def: [2, 1], small: 'i-grammar', seal: '#b0432f' },
    };
    // The stage chosen on Study Path (welcome.js): its tools and where to start in each.
    const Stage = window.KhanStage;
    CATALOG.stage = { title: 'wl.yourStage', def: [2, 2], small: 'i-path', seal: '#94600f' };
    TOOLS.forEach(x => { CATALOG['t-' + x.id] = { title: 'hub.' + x.id + '.name', def: [1, 1], tool: x, small: x.small, seal: x.seal }; });
    // Six tools and the progress on the first screen; Study Path under them.
    // With a stage chosen, that stage leads: its block, the road, one block that helps there, then
    // the tools in the order the stage uses them.
    function standard() {
        const stage = Stage.get(), B = (id, c, r) => ({ id, c, r, min: false });
        const tools = Stage.order(stage).map(id => B('t-' + id, 1, 1));
        if (stage === null) return tools.concat([B('progress', 2, 1), B('path', 2, 1)]);
        const extra = Stage.STAGES[stage].extra;
        return [B('stage', 2, 2), B('path', 2, 1), B(extra, 2, 1)].concat(tools, extra === 'progress' ? [] : [B('progress', 2, 1)]);
    }

    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    function load() {
        try {
            const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
            if (Array.isArray(raw)) {
                const seen = new Set();
                const list = raw.filter(b => b && CATALOG[b.id] && !seen.has(b.id) && seen.add(b.id))
                    .map(b => ({ id: b.id, c: clamp(+b.c || 1, 1, MAXC), r: clamp(+b.r || 1, 1, MAXR), min: !!b.min }));
                return list;
            }
        } catch (e) { /* private mode */ }
        return standard();
    }
    let blocks = load();
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(blocks)); } catch (e) { /* private mode */ } };

    // ---- data ----
    let session = null;
    const data = { done: null, recent: [], skipped: null, weak: null };
    function readRecent() {
        try { const r = JSON.parse(localStorage.getItem('khanjp-dict-recent') || '[]'); data.recent = Array.isArray(r) ? r.filter(x => typeof x === 'string').slice(0, 12) : []; }
        catch (e) { data.recent = []; }
    }
    readRecent();
    async function loadAccount() {
        const sb = window.supabaseClient;
        if (!session || !window.supabaseReady || !sb) { data.done = null; data.skipped = null; data.weak = null; paintAll(); return; }
        const uid = session.user.id;
        try {
            const [g, gr, rd, sk, wk] = await Promise.all([
                sb.from('game_progress').select('level', { count: 'exact', head: true }).eq('user_id', uid).eq('completed', true),
                sb.from('grammar_progress').select('level', { count: 'exact', head: true }).eq('user_id', uid).eq('completed', true),
                sb.from('reading_progress').select('text_id', { count: 'exact', head: true }).eq('user_id', uid),
                sb.from('word_stats').select('word, misses').eq('user_id', uid).eq('source', 'reading').gt('misses', 0).order('misses', { ascending: false }).limit(12),
                sb.from('word_stats').select('word, misses').eq('user_id', uid).eq('source', 'grammar').gt('misses', 0).order('misses', { ascending: false }).limit(12),
            ]);
            // A failed count is NOT a zero (see dashboard.js): it stays unknown.
            data.done = (g.error || gr.error || rd.error) ? null : { game: g.count || 0, grammar: gr.count || 0, reading: rd.count || 0 };
            data.skipped = sk.error ? null : (sk.data || []);
            data.weak = wk.error ? null : (wk.data || []);
        } catch (e) { data.done = null; }
        paintAll();
    }

    // ---- building ----
    const els = new Map();
    const svgUse = (id, cls) => '<svg class="' + cls + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
    const GRIP = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="5" cy="3" r="1.4"/><circle cx="11" cy="3" r="1.4"/><circle cx="5" cy="8" r="1.4"/><circle cx="11" cy="8" r="1.4"/><circle cx="5" cy="13" r="1.4"/><circle cx="11" cy="13" r="1.4"/></svg>';
    const CORNER = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M13 5L5 13M13 9.5L9.5 13"/></svg>';
    function build(id) {
        const c = CATALOG[id];
        const el = document.createElement('article');
        el.className = 'desk-blk' + (c.tool ? ' is-tool' : '');
        el.dataset.bid = id;
        el.style.setProperty('--seal', c.seal);
        el.setAttribute('aria-labelledby', 'desk-t-' + id);
        el.innerHTML =
            '<div class="desk-head">' +
                '<button type="button" class="desk-grip" aria-describedby="desk-help">' + GRIP + '</button>' +
                svgUse(c.small, 'desk-hico') +
                '<h2 class="desk-title" id="desk-t-' + id + '"></h2>' +
                '<button type="button" class="desk-fold"></button>' +
                '<button type="button" class="desk-x">×</button>' +
            '</div>' +
            '<div class="desk-body">' + bodyHtml(id) + '</div>' +
            '<button type="button" class="desk-size" aria-describedby="desk-help">' + CORNER + '</button>';
        el.querySelector('.desk-grip').addEventListener('pointerdown', e => dragStart(e, id));
        el.querySelector('.desk-grip').addEventListener('keydown', e => moveKey(e, id));
        el.querySelector('.desk-fold').addEventListener('click', () => fold(id));
        el.querySelector('.desk-x').addEventListener('click', () => removeBlock(id));
        el.querySelector('.desk-size').addEventListener('pointerdown', e => sizeStart(e, id));
        el.querySelector('.desk-size').addEventListener('keydown', e => sizeKey(e, id));
        el.querySelector('.desk-size').addEventListener('dblclick', () => setSize(id, CATALOG[id].def[0], CATALOG[id].def[1]));
        el.addEventListener('click', e => { const b = e.target.closest('.desk-login'); if (b && window.openAuthModal) window.openAuthModal(); });
        els.set(id, el);
        return el;
    }
    function bodyHtml(id) {
        const c = CATALOG[id];
        if (c.tool) {
            // Named by what it shows plus the tool's name in front, so voice control can say it (WCAG 2.5.3).
            return '<a class="desk-go" href="' + c.tool.href + '"><span class="sr-only desk-go-name"></span>' +
                svgUse(c.tool.ico, 'desk-ico') +
                '<span class="desk-stat"></span>' +
                '<span class="desk-does"></span></a>';
        }
        if (id === 'progress') {
            return '<div class="desk-prog">' + ['game', 'grammar', 'reading'].map(k =>
                '<div class="desk-prow" data-k="' + k + '" style="--seal:' + TOOLS.find(x => x.id === k).seal + '">' +
                '<span class="desk-pname"></span><span class="desk-pval"></span>' +
                '<span class="desk-bar-track" aria-hidden="true"><span class="desk-bar-fill"></span></span></div>').join('') + '</div>' +
                '<div class="desk-foot"><p class="desk-txt desk-note"></p>' +
                '<button type="button" class="desk-login"></button>' +
                '<a class="desk-cta" href="dashboard.html"></a></div>';
        }
        if (id === 'path') return '<p class="desk-txt desk-path-desc"></p><span class="desk-rail" aria-hidden="true" hidden>' + '<i></i>'.repeat(6) + '</span><a class="desk-cta" href="path.html"></a>';
        if (id === 'stage') return '<p class="desk-stage-name"></p><ul class="desk-rows"></ul><p class="desk-txt desk-empty"></p><a class="desk-cta" href="path.html?start=level"></a>';
        return '<ul class="desk-list"></ul><p class="desk-txt desk-empty"></p><button type="button" class="desk-login"></button>';
    }
    // Every word on a block, written (and rewritten on a language switch) in place.
    function paint(id) {
        const el = els.get(id), c = CATALOG[id], b = blocks.find(x => x.id === id);
        if (!el || !b) return;
        const name = t(c.title);
        el.querySelector('.desk-title').textContent = name;
        el.querySelector('.desk-grip').setAttribute('aria-label', t('mod.move', 'Move') + ': ' + name);
        el.querySelector('.desk-x').setAttribute('aria-label', t('mod.remove', 'Remove') + ': ' + name);
        const f = el.querySelector('.desk-fold');
        f.textContent = b.min ? '+' : '–';
        f.setAttribute('aria-expanded', b.min ? 'false' : 'true');
        f.setAttribute('aria-label', (b.min ? t('mod.unfold', 'Unfold') : t('mod.fold', 'Fold')) + ': ' + name);
        el.querySelector('.desk-size').setAttribute('aria-label', t('mod.resize', 'Resize') + ': ' + name + ', ' + tf('desk.size', { c: b.c, r: b.r }));
        const q = s => el.querySelector(s);
        if (c.tool) {
            q('.desk-go-name').textContent = name + ': ';
            q('.desk-stat').textContent = t('hub.' + c.tool.id + '.tag');
            q('.desk-does').textContent = t('hub.' + c.tool.id + '.short');
            return;
        }
        const login = q('.desk-login');
        if (login) { login.textContent = t('auth.logIn', 'Log in'); login.hidden = !!session || !window.supabaseReady; }
        if (id === 'progress') {
            const T = window.KhanProgress && window.KhanProgress.TOTALS ? window.KhanProgress.TOTALS : { wordMatchLevels: 60, grammarLevels: 40, readingTexts: 72 };
            const total = { game: T.wordMatchLevels, grammar: T.grammarLevels, reading: T.readingTexts };
            const NAME = { game: 'nav.wordGame', grammar: 'nav.grammarConnect', reading: 'nav.dokkaiReader' };
            el.querySelectorAll('.desk-prow').forEach(row => {
                const k = row.dataset.k, done = data.done ? data.done[k] : 0;
                row.querySelector('.desk-pname').textContent = t(NAME[k]);
                row.querySelector('.desk-pval').textContent = tf(k === 'reading' ? 'desk.texts' : 'desk.levels', { done, total: total[k] });
                row.querySelector('.desk-bar-fill').style.width = (100 * done / total[k]).toFixed(1) + '%';
            });
            q('.desk-note').textContent = session ? (data.done ? '' : t('desk.unavailable')) : t('auth.loginHint');
            q('.desk-note').hidden = !!(session && data.done);
            q('.desk-cta').textContent = t('dash.titleSub', 'Dashboard') + ' →';
            q('.desk-cta').hidden = !session;
            return;
        }
        if (id === 'path') {
            const at = Stage.get(), next = at === null ? null : Stage.STAGES[at + 1];
            q('.desk-path-desc').textContent = at === null ? t('hub.path.desc') : next ? tf('wl.nextStage', { stage: t('path.s' + (at + 1) + '.title') }) : t('wl.lastStage');
            q('.desk-path-desc').classList.toggle('is-next', at !== null);
            q('.desk-cta').textContent = t('hub.path.cta');
            q('.desk-rail').hidden = at === null;
            el.querySelectorAll('.desk-rail i').forEach((s, i) => { s.className = i < at ? 'is-past' : i === at ? 'is-now' : ''; });
            return;
        }
        if (id === 'stage') {
            const at = Stage.get(), rows = at === null ? [] : Stage.STAGES[at].tools;
            q('.desk-stage-name').textContent = at === null ? '' : t('path.s' + at + '.title');
            q('.desk-stage-name').hidden = at === null;
            q('.desk-rows').innerHTML = rows.map(r => {
                const x = TOOLS.find(o => o.id === r[0]);
                return '<li><a href="' + Stage.href(r) + '"><span class="desk-row-ico" style="--seal:' + x.seal + '">' + svgUse(x.small, '') + '</span><span class="desk-row-txt"><strong>' +
                    esc(t('hub.' + x.id + '.name')) + '</strong> <span>' + esc(t('path.s' + at + '.w' + r[1])) + '</span></span></a></li>';
            }).join('');
            q('.desk-rows').hidden = at === null;
            q('.desk-empty').textContent = t('wl.noStage');
            q('.desk-empty').hidden = at !== null;
            q('.desk-cta').textContent = t('wl.pick');
            q('.desk-cta').hidden = at !== null;
            return;
        }
        const list = q('.desk-list'), empty = q('.desk-empty');
        let rows = [];
        if (id === 'recent') rows = data.recent.map(w => '<li><a href="dictionary.html?q=' + encodeURIComponent(w) + '" lang="ja">' + esc(w) + '</a></li>');
        else {
            const src = id === 'skipped' ? data.skipped : data.weak;
            rows = (src || []).map(r => '<li><span class="desk-chip"><span lang="ja">' + esc(bare(r.word)) + '</span> <small>' + esc(tf('desk.times', { n: r.misses })) + '</small></span></li>');
        }
        list.innerHTML = rows.join('');
        list.hidden = !rows.length;
        empty.hidden = !!rows.length;
        empty.textContent = id === 'recent' ? t('desk.recentEmpty')
            : (!session ? t('desk.needLogin') : (id === 'skipped' ? t('desk.skippedEmpty') : t('desk.weakEmpty')));
        if (login && id === 'recent') login.hidden = true;
    }
    function paintAll() { blocks.forEach(b => paint(b.id)); paintMenu(); }

    // ---- laying out ----
    function place() {
        blocks.forEach(b => {
            const el = els.get(b.id) || build(b.id);
            el.style.gridColumn = 'span ' + b.c;
            el.style.gridRow = 'span ' + (b.min ? 1 : b.r * UNIT_ROWS);
            el.classList.toggle('is-folded', !!b.min);
        });
        // DOM order is reading and tab order, so it follows the layout -- all of it, whenever any differs.
        const want = blocks.map(b => els.get(b.id));
        const have = [...root.children].filter(el => !el.classList.contains('is-leaving'));
        if (want.length !== have.length || want.some((el, i) => have[i] !== el)) {
            const f = document.activeElement;
            want.forEach(el => root.appendChild(el));
            if (f && f !== document.activeElement && f.isConnected) f.focus({ preventScroll: true });
        }
        // Blocks no longer on the desk.
        [...root.children].forEach(el => { if (!blocks.some(b => b.id === el.dataset.bid)) el.remove(); });
    }
    function snap() { const m = new Map(); els.forEach((el, id) => { if (el.isConnected) m.set(id, el.getBoundingClientRect()); }); return m; }
    // Each block slides from where it was, and one whose size changed grows from its old size.
    function glide(before, skip) {
        if (RM() || !before) return;
        els.forEach((el, id) => {
            if (!el.isConnected || id === skip) return;
            const o = before.get(id), n = el.getBoundingClientRect();
            if (!o) { el.animate([{ opacity: 0, transform: 'scale(0.92)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: EASE }); return; }
            const dx = o.left - n.left, dy = o.top - n.top;
            const resized = Math.abs(o.width - n.width) > 0.5 || Math.abs(o.height - n.height) > 0.5;
            if (!resized && Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
            const a = { transform: 'translate(' + dx + 'px,' + dy + 'px)' }, z = { transform: 'none' };
            if (resized) { a.width = o.width + 'px'; a.height = o.height + 'px'; z.width = n.width + 'px'; z.height = n.height + 'px'; }
            el.getAnimations().forEach(x => { if (x.effect && x.effect.getKeyframes().some(k => k.width || k.height || k.transform)) x.cancel(); });
            el.animate([a, z], { duration: 300, easing: EASE });
        });
    }
    function relayout(fn, skip) {
        const before = snap();
        fn();
        place();
        blocks.forEach(b => paint(b.id));
        glide(before, skip);
        save();
        paintMenu();
    }

    // ---- fold, remove, add, size ----
    function fold(id) { relayout(() => { const b = blocks.find(x => x.id === id); b.min = !b.min; }); }
    function removeBlock(id) {
        const el = els.get(id);
        const go = () => {
            relayout(() => { blocks = blocks.filter(x => x.id !== id); });
            els.delete(id);
            const next = root.querySelector('.desk-grip') || custBtn;
            if (next) next.focus();
        };
        if (!el || RM()) { go(); return; }
        el.classList.add('is-leaving');
        el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.92)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }).onfinish = go;
    }
    function addBlock(id) {
        const d = CATALOG[id].def;
        relayout(() => { blocks.push({ id, c: d[0], r: d[1], min: false }); });
        const el = els.get(id);
        if (el) { el.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); el.querySelector('.desk-grip').focus(); }
    }
    function setSize(id, c, r) {
        const b = blocks.find(x => x.id === id);
        if (!b || (b.c === c && b.r === r && !b.min)) return;
        relayout(() => { b.c = c; b.r = r; b.min = false; });
    }
    function sizeKey(e, id) {
        const k = e.key, b = blocks.find(x => x.id === id);
        const dc = { ArrowLeft: -1, ArrowRight: 1 }[k] || 0, dr = { ArrowUp: -1, ArrowDown: 1 }[k] || 0;
        if (!dc && !dr) return;
        e.preventDefault();
        setSize(id, clamp(b.c + dc, 1, MAXC), clamp(b.r + dr, 1, MAXR));
    }
    let rs = null;
    function sizeStart(e, id) {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        const h = e.currentTarget, b = blocks.find(x => x.id === id);
        const colW = (root.clientWidth - GAP * (MAXC - 1)) / MAXC;
        rs = { id, x0: e.clientX, y0: e.clientY, c0: b.c, r0: b.min ? 1 : b.r, step: colW + GAP }; // a unit is square, so one step both ways
        h.setPointerCapture(e.pointerId);
        els.get(id).classList.add('is-sizing');
        document.documentElement.classList.add('desk-sizing');
        const move = ev => {
            if (!rs) return;
            setSize(id, clamp(Math.round(rs.c0 + (ev.clientX - rs.x0) / rs.step), 1, MAXC), clamp(Math.round(rs.r0 + (ev.clientY - rs.y0) / rs.step), 1, MAXR));
        };
        const up = () => {
            rs = null;
            els.get(id) && els.get(id).classList.remove('is-sizing');
            document.documentElement.classList.remove('desk-sizing');
            h.removeEventListener('pointermove', move);
            h.removeEventListener('pointerup', up);
            h.removeEventListener('pointercancel', up);
        };
        h.addEventListener('pointermove', move);
        h.addEventListener('pointerup', up);
        h.addEventListener('pointercancel', up);
    }

    // ---- moving ----
    function moveKey(e, id) {
        const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
        if (!d) return;
        e.preventDefault();
        const at = blocks.findIndex(x => x.id === id), to = at + d;
        if (to < 0 || to >= blocks.length) return;
        relayout(() => { const [x] = blocks.splice(at, 1); blocks.splice(to, 0, x); });
        els.get(id).querySelector('.desk-grip').focus();
    }
    let drag = null;
    // The carried block keeps under the pointer: its slot is where the grid now puts it, and the
    // transform makes up the difference.
    function follow() {
        const d = drag;
        if (!d) return;
        const lift = RM() ? 1 : 1 + 0.04 * Math.min(1, (performance.now() - d.t0) / 160);
        const dx = d.pt.x - d.p0.x + (d.r0.left - d.slot.left), dy = d.pt.y - d.p0.y + (d.r0.top - d.slot.top);
        d.el.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + lift + ')';
        if (lift < 1.04) d.raf = requestAnimationFrame(follow);
    }
    function dragStart(e, id) {
        if (e.button !== 0 || drag) return;
        e.preventDefault();
        const grip = e.currentTarget, el = els.get(id), r = el.getBoundingClientRect();
        // Window listeners, not pointer capture: a swap re-appends the carried block, and moving
        // an element in the DOM drops its capture, which lost the rest of the drag and the drop.
        drag = { id, el, grip, p0: { x: e.clientX, y: e.clientY }, pt: { x: e.clientX, y: e.clientY }, r0: r, slot: r, last: null, t0: performance.now() };
        el.classList.add('is-lifted');
        document.documentElement.classList.add('desk-grabbing');
        follow();
        window.addEventListener('pointermove', dragMove);
        window.addEventListener('pointerup', dragEnd);
        window.addEventListener('pointercancel', dragEnd);
    }
    function dragMove(e) {
        const d = drag;
        if (!d) return;
        d.pt = { x: e.clientX, y: e.clientY };
        follow();
        let tgt = null;
        for (const h of document.elementsFromPoint(e.clientX, e.clientY)) {
            const bl = h.closest ? h.closest('.desk-blk') : null;
            if (bl && bl !== d.el && root.contains(bl) && !bl.classList.contains('is-leaving')) { tgt = bl; break; }
        }
        if (!tgt) { d.last = null; return; }
        const tid = tgt.dataset.bid;
        if (tid === d.last) return;
        d.last = tid;
        const from = blocks.findIndex(x => x.id === d.id), to = blocks.findIndex(x => x.id === tid);
        if (from < 0 || to < 0) return;
        const t0 = d.el.style.transform;
        d.el.style.transform = '';
        relayout(() => { const [x] = blocks.splice(from, 1); blocks.splice(to, 0, x); }, d.id);
        d.slot = d.el.getBoundingClientRect();
        d.el.style.transform = t0;
        follow();
    }
    function dragEnd() {
        const d = drag;
        if (!d) return;
        drag = null;
        cancelAnimationFrame(d.raf);
        window.removeEventListener('pointermove', dragMove);
        window.removeEventListener('pointerup', dragEnd);
        window.removeEventListener('pointercancel', dragEnd);
        document.documentElement.classList.remove('desk-grabbing');
        const cur = d.el.style.transform;
        d.el.style.transform = '';
        const done = () => d.el.classList.remove('is-lifted');
        if (RM() || !cur) { done(); return; }
        const a = d.el.animate([{ transform: cur }, { transform: 'none' }], { duration: 280, easing: EASE });
        a.onfinish = a.oncancel = done;
    }

    // ---- the Customize menu ----
    const custBtn = document.getElementById('desk-cust');
    const menu = document.getElementById('desk-menu');
    const tray = document.getElementById('desk-tray');
    function paintMenu() {
        if (!tray) return;
        const have = new Set(blocks.map(b => b.id));
        const left = Object.keys(CATALOG).filter(id => !have.has(id));
        tray.innerHTML = left.map(id => '<button type="button" data-add="' + id + '"><span class="desk-tray-ico" style="--seal:' + CATALOG[id].seal + '">' +
            svgUse(CATALOG[id].small, '') + '</span><span class="desk-tray-name">' + esc(t(CATALOG[id].title)) + '</span><span class="desk-tray-plus" aria-hidden="true">+</span></button>').join('');
        document.getElementById('desk-none').hidden = left.length > 0;
    }
    function openMenu(on) {
        if (!menu) return;
        menu.hidden = !on;
        custBtn.setAttribute('aria-expanded', on ? 'true' : 'false');
        if (on) { const f = menu.querySelector('button'); if (f) f.focus(); }
    }
    if (custBtn && menu) {
        custBtn.addEventListener('click', () => openMenu(menu.hidden));
        menu.addEventListener('click', e => {
            const a = e.target.closest('[data-add]');
            if (a) { openMenu(false); addBlock(a.dataset.add); return; }
            if (e.target.closest('#desk-reset')) {
                openMenu(false);
                relayout(() => { blocks = standard(); });
                // Back to following the stage, rather than a saved copy of today's layout.
                try { localStorage.removeItem(KEY); } catch (err) { /* private mode */ }
                custBtn.focus();
            }
        });
        menu.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); openMenu(false); custBtn.focus(); } });
        document.addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && !custBtn.contains(e.target)) openMenu(false); });
    }

    // ---- start ----
    col.classList.add('has-desk');
    root.hidden = false;
    const bar = col.querySelector('.desk-bar');
    if (bar) bar.hidden = false;
    place();
    paintAll();
    document.addEventListener('sitelangchange', paintAll);
    window.addEventListener('storage', e => { if (e.key === 'khanjp-dict-recent') { readRecent(); paint('recent'); } });
    if (window.onAuthChange) window.onAuthChange(s => { session = s || null; loadAccount(); });
    else loadAccount();
})();
