/* The screen frame from the Integrated UI design (2026-12-25): one title row above every tool's
   own screen. The tool's views are untouched; this only reads them.

     eyebrow   the tool's name (the open tab's own i18n key, so a language switch relabels it)
     title     a copy of the heading of the view on screen (the first visible h1, or a
               [data-frame-title]); the original stays in the page, visually hidden, as the
               real heading, so the copy is aria-hidden
     chip      the learner's stage (khanjp-stage via KhanStage), hidden when none is set
     meter     this tool's progress where the page knows it, hidden where it does not
     ?         presses the page's own tour-help button (tutorial.js picks the scene on screen)

   It re-reads on any change to the page (views swap by class/hidden) and on sitelangchange.
   Nothing here moves: the row arrives with the page's own fade. CSS: frame.css. */
(function () {
    'use strict';
    const t = (k) => (window.t ? window.t(k) : k);

    // Where the row goes on each tool, and how that tool's progress is read. Every reader returns
    // [done, total] or null, and must not throw when the tool has not loaded its data yet.
    const has = (name) => { try { return typeof eval(name) !== 'undefined'; } catch (e) { return false; } };
    const PAGES = {
        'origins-main': { before: '#op' },
        'game-main': {
            before: '#level-select-section',
            meter() {
                if (!has('progressCache') || !window.KhanProgress) return null;
                const done = Object.values(eval('progressCache')).filter((p) => p && p.completed).length;
                return [done, window.KhanProgress.TOTALS.wordMatchLevels];
            },
        },
        'phonetics-main': {
            first: true,
            meter() {
                // phonetics.js is a module, so its set is out of reach: read what it keeps on this device
                if (!has('PHONETICS_QUIZ')) return null;
                const all = new Set();
                Object.values(eval('PHONETICS_QUIZ')).forEach((lv) => (lv || []).forEach((f) => f && all.add(f.c)));
                let seen = [];
                try { seen = JSON.parse(localStorage.getItem('khanjp-phonetics-seen') || '[]') || []; } catch (e) { seen = []; }
                return all.size ? [[...seen].filter((c) => all.has(c)).length, all.size] : null;
            },
        },
        'grammar-main': {
            first: true,
            meter() {
                // grammar.js is a module: read the levels it marks cleared on this device
                if (!window.KhanProgress) return null;
                let keys = {};
                try { keys = JSON.parse(localStorage.getItem('khanjp-gc-cleared') || '{}') || {}; } catch (e) { keys = {}; }
                keys = new Set(Object.keys(keys));
                return [keys.size, window.KhanProgress.TOTALS.grammarLevels];
            },
        },
        'reading-main': {
            into: '.reading-stage',
            meter() {
                const d = document.getElementById('rail-done'), n = document.getElementById('rail-total');
                return d && n ? [parseInt(d.textContent, 10) || 0, parseInt(n.textContent, 10) || 0] : null;
            },
        },
        'dictionary-main': { before: '.dict-hud-row' },
    };

    function init() {
        const main = document.querySelector('main');
        if (!main) return;
        const key = Object.keys(PAGES).find((k) => main.classList.contains(k));
        if (!key) return;
        const cfg = PAGES[key];

        const head = document.createElement('div');
        head.className = 'kf-head';
        head.innerHTML =
            '<div class="kf-titles"><span class="kf-eyebrow"></span><p class="kf-h1" aria-hidden="true"></p></div>' +
            '<span class="kf-chip" hidden></span>' +
            '<div class="kf-meter" hidden><span class="kf-meter-top"><span class="kf-meter-label"></span><b class="kf-meter-val"></b></span>' +
            '<span class="kf-bar"><span class="kf-fill"></span></span></div>' +
            '<button type="button" class="kf-help" hidden><span aria-hidden="true">?</span></button>';
        let host = main, ref = null;
        if (cfg.into) host = main.querySelector(cfg.into) || main;
        if (cfg.before) ref = main.querySelector(cfg.before);
        if (cfg.into) ref = [...host.children].find((c) => !c.matches('[data-mod-toggle]')) || null;
        if (cfg.first) ref = host.firstElementChild;
        if (ref && ref.parentElement) ref.parentElement.insertBefore(head, ref); else host.prepend(head);
        document.documentElement.classList.add('kf-on');

        const eyebrow = head.querySelector('.kf-eyebrow');
        const tab = document.querySelector('.nav-tool.nav-current [data-i18n]');
        if (tab) { eyebrow.setAttribute('data-i18n', tab.getAttribute('data-i18n')); eyebrow.textContent = tab.textContent; }

        const h1 = head.querySelector('.kf-h1');
        const chip = head.querySelector('.kf-chip');
        const meter = head.querySelector('.kf-meter');
        const help = head.querySelector('.kf-help');
        help.addEventListener('click', (e) => {
            e.stopPropagation();
            const own = [...main.querySelectorAll('.tour-help-btn')].find((b) => !head.contains(b)) || document.querySelector('.tour-help-btn');
            if (own) own.click();
        });

        let lastTitle = null, lastPct = null, lastTrig = null;
        function visible(el) {
            return el.checkVisibility ? el.checkVisibility() : !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
        }
        function refresh() {
            // The heading of the view on screen. kf-src marks one we have taken; it stays a heading
            // but is hidden from sight, so the copy above is the only one seen.
            const cand = [...main.querySelectorAll('h1, [data-frame-title]')].filter((el) => !head.contains(el));
            cand.forEach((el) => el.classList.add('kf-src'));
            const src = cand.find(visible);
            // A screen whose heading the page itself keeps out of sight (Kana Origins' letter and
            // kanji pages, where the big glyph card says it) gets no title row either: the row would
            // only push the page's own content down.
            head.hidden = !!(src && src.classList.contains('sr-only'));
            const text = src ? (src.innerText || src.textContent).replace(/\s+/g, ' ').trim() : '';
            // A heading that is itself a button's label (Phonetics' board title opens its explainer):
            // the row's title takes over the button, and the original is put out of reach, so there
            // is one heading and one control rather than an invisible second one.
            const trig = src ? src.closest('button, a') : null;
            if (trig !== lastTrig) {
                if (lastTrig) { lastTrig.classList.remove('kf-src'); lastTrig.removeAttribute('aria-hidden'); lastTrig.removeAttribute('tabindex'); }
                if (trig) { trig.classList.add('kf-src'); trig.setAttribute('aria-hidden', 'true'); trig.tabIndex = -1; }
                lastTrig = trig;
                lastTitle = null;
            }
            if (text !== lastTitle) {
                if (trig) {
                    h1.removeAttribute('aria-hidden');
                    h1.setAttribute('role', 'heading');
                    h1.setAttribute('aria-level', '1');
                    h1.innerHTML = '<button type="button" class="kf-h1-btn"></button>';
                    const btn = h1.firstChild;
                    btn.textContent = text;
                    btn.insertAdjacentHTML('beforeend', ' <span class="kf-h1-info" aria-hidden="true">&#9432;</span>');
                    btn.addEventListener('click', () => lastTrig && lastTrig.click());
                } else {
                    h1.setAttribute('aria-hidden', 'true');
                    h1.removeAttribute('role');
                    h1.removeAttribute('aria-level');
                    h1.textContent = text;
                }
                if (lastTitle !== null && lastTitle !== '') { h1.classList.remove('kf-swap'); void h1.offsetWidth; h1.classList.add('kf-swap'); }
                lastTitle = text;
            }

            const stage = window.KhanStage && window.KhanStage.get();
            if (stage !== null && stage !== undefined && window.KhanStage.STAGES[stage]) {
                chip.textContent = t('frame.stage').replace('{mark}', window.KhanStage.STAGES[stage].mark);
                chip.hidden = false;
            } else chip.hidden = true;

            let m = null;
            try { m = cfg.meter ? cfg.meter() : null; } catch (e) { m = null; }
            if (m && m[1] > 0) {
                const pct = Math.round(100 * Math.min(m[0], m[1]) / m[1]);
                head.querySelector('.kf-meter-label').textContent = t('frame.progress');
                head.querySelector('.kf-meter-val').textContent = m[0] + ' / ' + m[1];
                const fill = head.querySelector('.kf-fill');
                fill.style.width = pct + '%';
                // the bar grows from its start the first time it has a value, and not on every re-read
                if (lastPct === null) { fill.classList.remove('kf-grow'); void fill.offsetWidth; fill.classList.add('kf-grow'); }
                lastPct = pct;
                meter.hidden = false;
            } else meter.hidden = true;

            help.hidden = !document.querySelector('.tour-help-btn');
            help.setAttribute('aria-label', t('tour.help'));
            help.title = t('tour.help');
        }

        let queued = false;
        const queue = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; refresh(); }); };
        new MutationObserver((recs) => {
            if (recs.every((r) => head.contains(r.target))) return;
            queue();
        }).observe(main, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden'] });
        document.addEventListener('sitelangchange', queue);
        window.addEventListener('storage', queue);
        refresh();
        // tutorial.js adds its button after load; progress arrives with the account
        setTimeout(queue, 600);
        setTimeout(queue, 2500);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
