// First visit, and the level the home page is set up for (2026-12-20, the owner's request).
//
//   path.html?start        the chooser: pick a look, then a point on Study Path's road. A new visitor
//                          to the home page is sent here (the script in index.html's <head>).
//   path.html?start=level  its second step alone, for choosing again.
//   a tool page            a new visitor who arrives by a link stays there; a small card asks whether
//                          they would like the other tools too. Yes opens the chooser, No or the
//                          cross takes the card away for good.
//   a phone                a level or a tool opens as a full-screen description, which the phone's own
//                          Back button closes (it is a history entry).
//
// The level is kept on this device in khanjp-stage (0-5). desk.js reads it through KhanStage.
// Classic script, loaded after i18n.js and before desk.js.
(function () {
    const root = document.documentElement;
    const t = (k, o) => (o && window.tf ? window.tf(k, o) : (window.t ? window.t(k) : k));
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const PHONE = matchMedia('(max-width: 860px)');
    const LEAVE_MS = 230;

    const TOOLS = {
        origins: { seal: '#0e6c83', ico: 'i-origins', shot: 'origins-timeline' },
        game: { seal: '#5a55b0', ico: 'i-wordmatch', shot: 'game-match' },
        phonetics: { seal: '#1f6b52', ico: 'i-phonetics', shot: 'phonetics-tree' },
        grammar: { seal: '#b0432f', ico: 'i-grammar', shot: 'grammar-swap' },
        reading: { seal: '#6b1f52', ico: 'i-reader', shot: 'reading-enter' },
        dictionary: { seal: '#222939', ico: 'i-vocabulary', shot: 'dictionary-search' },
    };
    // Each stage's tools and where to start in them are the ones its own Study Path page gives:
    // [tool, the row's number in path.sN.wK / dK, a query the tool understands].
    const STAGES = [
        { mark: 'かな', page: 'path-kana.html', extra: 'progress', tools: [['origins', 1], ['game', 3]] },
        { mark: 'N5', page: 'path-n5.html', extra: 'progress', tools: [['game', 1], ['grammar', 2, '?track=foundation'], ['reading', 3], ['phonetics', 4, '?level=N5']] },
        { mark: 'N4', page: 'path-n4.html', extra: 'recent', tools: [['game', 1], ['grammar', 2, '?track=foundation'], ['reading', 3], ['dictionary', 4]] },
        { mark: 'N3', page: 'path-n3.html', extra: 'skipped', tools: [['game', 1], ['grammar', 2, '?track=foundation'], ['reading', 3], ['phonetics', 4]] },
        { mark: 'N2', page: 'path-n2.html', extra: 'weak', tools: [['game', 1], ['grammar', 2, '?track=advanced'], ['reading', 3]] },
        { mark: 'N1', page: 'path-n1.html', extra: 'weak', tools: [['game', 1], ['grammar', 2, '?track=advanced'], ['reading', 3]] },
    ];
    const KEY = 'khanjp-stage';
    const Stage = window.KhanStage = {
        STAGES,
        href: row => row[0] + '.html' + (row[2] || ''),
        get() {
            try { const v = localStorage.getItem(KEY); return /^[0-5]$/.test(v || '') ? +v : null; } catch (e) { return null; }
        },
        set(n) {
            try {
                if (n === null) { localStorage.removeItem(KEY); return; }
                localStorage.setItem(KEY, String(n));
                // A desk the visitor arranged is theirs: it keeps everything and gains the stage block.
                const desk = JSON.parse(localStorage.getItem('khanjp-desk') || 'null');
                if (Array.isArray(desk) && !desk.some(b => b && b.id === 'stage')) {
                    localStorage.setItem('khanjp-desk', JSON.stringify([{ id: 'stage', c: 2, r: 2, min: false }].concat(desk)));
                }
            } catch (e) { /* private mode: the home page opens in its standard order */ }
        },
        // The tools in the order this stage uses them, then the rest.
        order(n) {
            const first = n === null ? [] : STAGES[n].tools.map(r => r[0]);
            return first.concat(Object.keys(TOOLS).filter(id => !first.includes(id)));
        },
    };
    const icon = id => '<svg aria-hidden="true"><use href="#' + TOOLS[id].ico + '"/></svg>';

    // ---- the full-screen description (phones) -------------------------------------------------
    // Opening pushes a history entry, so the phone's Back closes it; its own button does the same.
    let sheet = null, opener = null, chooser = null, leavingTo = null;
    const depth = () => (history.state && history.state.wlDepth) || 0;
    function push(change) { history.pushState(Object.assign({}, history.state, change, { wlDepth: depth() + 1 }), ''); }

    function toolSheet(id) {
        const stage = Stage.get(), x = TOOLS[id];
        const row = stage === null ? null : STAGES[stage].tools.find(r => r[0] === id);
        const key = row && 'path.s' + stage + '.';
        return {
            face: icon(id), title: t('hub.' + id + '.name'), sub: t('hub.' + id + '.tag'),
            body: '<p class="wl-lead">' + esc(t('hub.' + id + '.short')) + '</p><p>' + esc(t('wl.full.' + id)) + '</p>' +
                (row ? '<div class="wl-where"><h3>' + esc(t('wl.startHere')) + '</h3><p class="wl-lead">' + esc(t(key + 'w' + row[1])) + '</p><p>' + t(key + 'd' + row[1]) + '</p></div>' : '') +
                '<img class="wl-shot" src="images/hub/' + x.shot + '.jpg" alt="">',
            act: '<a class="wl-go" href="' + (row ? Stage.href(row) : id + '.html') + '">' + esc(t('wl.open')) + '</a>',
        };
    }
    function levelSheet(n) {
        const key = 'path.s' + n + '.';
        return {
            face: '<span' + (n ? '' : ' lang="ja"') + '>' + STAGES[n].mark + '</span>', title: t(key + 'title'), sub: t('wl.say' + n),
            body: '<p class="wl-lead">' + esc(t(key + 'goal')) + '</p><h3>' + esc(t('wl.opensWith')) + '</h3><ul class="wl-list">' +
                STAGES[n].tools.map(r => '<li><span class="wl-ico" style="--seal:' + TOOLS[r[0]].seal + '">' + icon(r[0]) + '</span><div><strong>' +
                    esc(t('hub.' + r[0] + '.name')) + '</strong><span class="wl-at">' + esc(t(key + 'w' + r[1])) + '</span><p>' + t(key + 'd' + r[1]) + '</p></div></li>').join('') + '</ul>',
            act: '<button type="button" class="wl-go" data-wl="finish">' + esc(t('wl.finish')) + '</button>',
        };
    }
    function showSheet(id) {
        const tool = TOOLS[id], h = tool ? toolSheet(id) : levelSheet(+id.slice(1));
        opener = document.activeElement;
        sheet = document.createElement('div');
        sheet.className = 'wl-sheet';
        sheet.dataset.id = id;
        sheet.setAttribute('role', 'dialog');
        sheet.setAttribute('aria-modal', 'true');
        sheet.setAttribute('aria-labelledby', 'wl-sheet-h');
        if (tool) sheet.style.setProperty('--seal', tool.seal);
        sheet.innerHTML = '<div class="wl-sheet-top"><button type="button" class="wl-sheet-back" data-wl="back">' + esc(t('wl.back')) + '</button>' +
            '<div class="wl-sheet-id"><span class="wl-face" aria-hidden="true">' + h.face + '</span><div><h2 id="wl-sheet-h" tabindex="-1">' + esc(h.title) + '</h2><p>' + esc(h.sub) + '</p></div></div></div>' +
            '<div class="wl-sheet-body">' + h.body + '</div><div class="wl-sheet-act">' + h.act + '</div>';
        sheet.addEventListener('click', e => {
            const b = e.target.closest('[data-wl]');
            if (b) { if (b.dataset.wl === 'back') history.back(); else finish(+id.slice(1)); }
        });
        sheet.addEventListener('keydown', e => { if (e.key === 'Escape') history.back(); });
        [...document.body.children].forEach(el => { if (!el.inert && el.tagName !== 'SCRIPT') { el.inert = true; el.dataset.wlInert = ''; } });
        document.body.appendChild(sheet);
        root.classList.add('wl-sheet-open');
        sheet.querySelector('h2').focus({ preventScroll: true });
    }
    // Every entrance has its exit: the element plays .is-leaving and then goes.
    function fadeAway(el) {
        el.inert = true;
        el.classList.add('is-leaving');
        if (RM()) el.remove(); else setTimeout(() => el.remove(), LEAVE_MS);
    }
    function hideSheet() {
        const el = sheet;
        sheet = null;
        root.classList.remove('wl-sheet-open');
        document.querySelectorAll('[data-wl-inert]').forEach(x => { x.inert = false; delete x.dataset.wlInert; });
        if (opener && opener.isConnected) opener.focus({ preventScroll: true });
        fadeAway(el);
    }
    function openSheet(id) { if (!sheet) { push({ wlSheet: id }); showSheet(id); } }

    // What is on screen always follows the history entry, whichever way it was reached.
    function sync() {
        if (leavingTo) { const to = leavingTo; leavingTo = null; location.replace(to); return; }
        const s = history.state || {};
        if (sheet && sheet.dataset.id !== s.wlSheet) hideSheet();
        if (chooser) chooser.show(s.wlStep || chooser.first);
        if (!sheet && s.wlSheet && (TOOLS[s.wlSheet] || /^s[0-5]$/.test(s.wlSheet))) showSheet(s.wlSheet);
    }
    window.addEventListener('popstate', sync);
    PHONE.addEventListener('change', () => { if (!PHONE.matches && sheet) history.back(); });

    // The chooser's own history entries are dropped on the way out, so Back from the home page
    // does not walk through them again.
    function finish(n) {
        Stage.set(n);
        if (depth()) { leavingTo = 'index.html'; history.go(-depth()); } else location.replace('index.html');
    }

    // ---- the chooser (path.html?start) ----------------------------------------------------------
    function buildChooser(first) {
        const inner = document.querySelector('.path-inner'), chart = document.querySelector('.path-chart');
        if (!inner || !chart) { root.removeAttribute('data-welcome'); return; }
        window.setWelcomeDone();
        let picked = Stage.get();
        const box = document.createElement('div');
        box.className = 'wl';
        inner.appendChild(box);
        // Text comes from the strings by key, so a language switch relabels it in place.
        const T = (tag, key, cls, more) => '<' + tag + (cls ? ' class="' + cls + '"' : '') + ' data-i18n="' + key + '"' + (more || '') + '>' + esc(t(key)) + '</' + tag + '>';
        const step = n => (first === 'level' ? '' : '<p class="wl-step" data-step="' + n + '"></p>');
        const view = (name, html) => {
            const el = document.createElement('section');
            el.className = 'wl-view wl-' + name;
            el.setAttribute('aria-labelledby', 'wl-' + name + '-h');
            el.innerHTML = html;
            return el;
        };
        const mini = '<span class="wl-mini" aria-hidden="true">' + Object.values(TOOLS).map(x => '<span style="--seal:' + x.seal + '"></span>').join('') + '</span>';
        const look = view('look', step(1) + T('h1', 'wl.lookTitle', 'path-title', ' id="wl-look-h" tabindex="-1"') + T('p', 'wl.lookLede', 'path-lede') +
            '<div class="wl-looks" role="group" aria-labelledby="wl-look-h">' + ['bento', 'glass'].map(k =>
                '<button type="button" class="wl-card wl-card-' + k + '" data-look-pick="' + k + '">' + mini + T('strong', 'wl.' + k) + ' ' + T('span', 'wl.' + k + 'Hint', 'wl-hint') + '</button>').join('') + '</div>' +
            '<div class="wl-acts">' + T('button', 'wl.next', 'wl-go', ' type="button" data-wl="next"') + T('button', 'wl.skip', 'wl-quiet', ' type="button" data-wl="skip"') + '</div>');
        const level = view('level', step(2) + T('h1', 'wl.levelTitle', 'path-title', ' id="wl-level-h" tabindex="-1"') + T('p', 'wl.levelLede', 'path-lede') +
            '<div class="wl-road"></div><div class="wl-panel" aria-live="polite"></div><div class="wl-acts">' +
            (first === 'level' ? '' : T('button', 'wl.backLook', 'wl-quiet', ' type="button" data-wl="back"')) + T('button', 'wl.unsure', 'wl-quiet', ' type="button" data-wl="skip"') + '</div>');
        // The road is the map's own, its points turned from links into choices.
        const road = chart.cloneNode(true), panel = level.querySelector('.wl-panel');
        road.setAttribute('role', 'group');
        road.setAttribute('aria-labelledby', 'wl-level-h');
        road.querySelectorAll('.path-stop').forEach(a => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'path-stop';
            b.style.cssText = a.style.cssText;
            Object.assign(b.dataset, a.dataset);
            b.innerHTML = a.innerHTML;
            const say = b.querySelector('.path-stop-hours');
            say.className = 'wl-say';
            say.dataset.i18n = 'wl.say' + a.dataset.stop;
            say.textContent = t('wl.say' + a.dataset.stop);
            a.replaceWith(b);
        });
        level.querySelector('.wl-road').replaceWith(road);

        function paint() {
            const cur = window.getLook();
            look.querySelectorAll('[data-look-pick]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lookPick === cur)));
            road.querySelectorAll('.path-stop').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.stop === picked)));
            [look, level].forEach(v => v.querySelectorAll('.wl-step').forEach(p => { p.textContent = t('wl.step', { n: p.dataset.step }); }));
            panel.innerHTML = picked === null ? '<p>' + esc(t('wl.none')) + '</p>'
                : '<div><h2>' + esc(t('path.s' + picked + '.title')) + '</h2><p>' + esc(t('wl.opensWith')) + '</p><ul class="wl-chips">' +
                    STAGES[picked].tools.map(r => '<li style="--seal:' + TOOLS[r[0]].seal + '">' + icon(r[0]) + '<span><strong>' + esc(t('hub.' + r[0] + '.name')) + '</strong> · ' + esc(t('path.s' + picked + '.w' + r[1])) + '</span></li>').join('') +
                    '</ul></div><button type="button" class="wl-go" data-wl="finish">' + esc(t('wl.finish')) + '</button>';
        }
        // i18n.js only reaches what is in the document, and one of the two steps never is.
        function relabel() {
            [look, level].forEach(v => v.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); }));
            paint();
        }
        document.addEventListener('sitelangchange', relabel);
        box.addEventListener('click', e => {
            const card = e.target.closest('[data-look-pick]'), stop = e.target.closest('.path-stop'), b = e.target.closest('[data-wl]');
            if (card) { window.setLook(card.dataset.lookPick); paint(); }
            else if (stop) {
                picked = +stop.dataset.stop;
                paint();
                if (PHONE.matches) openSheet('s' + picked);
                else panel.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' });
            } else if (b && b.dataset.wl === 'next') { push({ wlStep: 'level' }); show('level'); }
            else if (b && b.dataset.wl === 'back') history.back();
            else if (b) finish(b.dataset.wl === 'finish' ? picked : null);
        });

        let at = null;
        function show(name) {
            if (name === at) return;
            const arriving = at === null, next = name === 'level' ? level : look, old = box.firstElementChild;
            at = name;
            const swap = () => {
                box.replaceChildren(next);
                if (arriving) return;
                window.scrollTo(0, 0);
                next.querySelector('h1').focus({ preventScroll: true });
            };
            if (!old || RM()) { swap(); return; }
            const a = old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-in', fill: 'forwards' });
            a.onfinish = () => { swap(); a.cancel(); };
        }
        paint();
        chooser = { first, show };
    }
    if (root.hasAttribute('data-welcome')) buildChooser(root.getAttribute('data-welcome'));

    // ---- the home page -------------------------------------------------------------------------
    const launcher = document.querySelector('.hub-sheet');
    if (launcher) {
        const stage = Stage.get();
        if (stage !== null) {
            Stage.order(stage).forEach(id => launcher.appendChild(launcher.querySelector('[href="' + id + '.html"]')));
            // The Study Path card names the visitor's own stage instead of greeting a newcomer.
            const band = document.getElementById('study-path');
            const put = (sel, key) => { const el = band.querySelector(sel); el.dataset.i18n = key; el.textContent = t(key); return el; };
            put('.hub-path-kicker', 'wl.yourStage');
            put('.hub-path-name', 'path.s' + stage + '.title');
            put('.hub-path-desc', 'path.s' + stage + '.goal');
            put('.hub-path-cta', 'wl.seeStage').setAttribute('href', STAGES[stage].page);
        }
        launcher.addEventListener('click', e => {
            const a = e.target.closest('.hub-seal');
            if (!a || !PHONE.matches || e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            openSheet(a.getAttribute('href').replace('.html', ''));
        });
    }

    // ---- a new visitor on a tool page -----------------------------------------------------------
    function ask() {
        const el = document.createElement('section');
        el.className = 'wl-ask';
        el.setAttribute('aria-labelledby', 'wl-ask-h');
        el.innerHTML = '<button type="button" class="wl-ask-x" data-i18n-aria="wl.close" aria-label="' + esc(t('wl.close')) + '">×</button>' +
            '<h2 id="wl-ask-h" data-i18n="wl.askTitle">' + esc(t('wl.askTitle')) + '</h2><p data-i18n="wl.askBody">' + esc(t('wl.askBody')) + '</p>' +
            '<div><a class="wl-go" href="path.html?start" data-i18n="wl.yes">' + esc(t('wl.yes')) + '</a>' +
            '<button type="button" class="wl-quiet" data-i18n="wl.no">' + esc(t('wl.no')) + '</button></div>';
        el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { window.setWelcomeDone(); fadeAway(el); }));
        document.body.appendChild(el);
    }
    const here = (location.pathname.split('/').pop() || '').replace('.html', '');
    if (TOOLS[here] && window.isNewVisitor()) {
        // Not over the page's own tour, a pop-up or a running game: it waits for four quiet seconds.
        const busy = () => document.hidden || document.querySelector('.tour-scrim, .tour-tip, .modal-overlay:not(.hidden), .khanjp-loader, #board-section:not(.hidden), #gc-match-section:not(.hidden)');
        let quiet = 0;
        const timer = setInterval(() => {
            if (!window.isNewVisitor()) { clearInterval(timer); return; }
            quiet = busy() ? 0 : quiet + 1;
            if (quiet >= 4) { clearInterval(timer); ask(); }
        }, 1000);
    }

    sync();   // a reload, or Back from another page, opens on the step or description it was left on
    root.setAttribute('data-welcome-ready', '');
})();
