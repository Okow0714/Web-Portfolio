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
            // in play: the way back joins the eyebrow and the speaker the row; the board's level
            // label is the title ([data-frame-title]); the bar counts this hand's pairs
            layout: [
                { el: '#board-back-btn', to: 'crumb', when: '#board-section' },
                { el: '#board-sound-toggle', to: 'tools', when: '#board-section' },
            ],
            local() {
                const sec = document.getElementById('board-section'), v = document.getElementById('st-pairs');
                if (!sec || sec.classList.contains('hidden') || !v) return null;
                const m = /(\d+)\s*\/\s*(\d+)/.exec(v.textContent);
                return m ? [t('game.pairs'), +m[1], +m[2]] : null;
            },
            meter() {
                if (!has('progressCache') || !window.KhanProgress) return null;
                const done = Object.values(eval('progressCache')).filter((p) => p && p.completed).length;
                return [done, window.KhanProgress.TOTALS.wordMatchLevels];
            },
        },
        'phonetics-main': {
            first: true,
            // the board's level chip and the tree's way back become the eyebrow's crumbs, the
            // speaker joins the row; the explainer is the title itself (the row's h1 is its button)
            layout: [
                { el: '#phonetics-chip', to: 'crumb', when: '#phonetics-app' },
                { el: '#phonetics-tree-back', to: 'crumb', when: '#phonetics-tree-view' },
                // the round draws its own speaker: the board's leaves with the board
                { el: '#phonetics-sound-toggle', to: 'tools', when: '#phonetics-app' },
            ],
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
            // the drill: its sound control joins the row, its back link and instruction head the
            // board, its timer and mistakes become the side panel's two tiles
            layout: [
                { el: '#gc-board-sound-toggle', to: 'tools', when: '#gc-match-section' },
                { el: '#gc-back-btn', to: 'crumb', when: '#gc-match-section' },
                { el: '#gc-tile-hint', to: '.gc-match-main', before: '.gc-progress-dots' },
                { el: '.gc-topbar-stats', to: '.gc-match-side' },
            ],
            // while a level is open the bar is that level's sentences, as in the design
            local() {
                const sec = document.getElementById('gc-match-section');
                const c = document.getElementById('gc-cleared-count');
                if (!sec || sec.classList.contains('hidden') || !c) return null;
                const m = /(\d+)\s*\/\s*(\d+)/.exec(c.textContent);
                return m ? [t('grammar.cleared'), +m[1], +m[2]] : null;
            },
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
            // across the top of the page, over the stage and the rail both (reading.css's flex row)
            first: true,
            layout: [
                { el: '#reader-back-btn', to: 'crumb', when: '#reader-section' },
                { el: '.reading-stage > .mod-toggle', to: 'tools' },
            ],
            // reading a text: the bar is its words, "Уншсан үг", the reader's own label for that count
            local() {
                const sec = document.getElementById('reader-section'), v = document.getElementById('reader-progress');
                if (!sec || sec.classList.contains('hidden') || !v) return null;
                const m = /(\d+)\s*\/\s*(\d+)/.exec(v.textContent);
                return m ? [t('mod.rd.progress'), +m[1], +m[2]] : null;
            },
            meter() {
                const d = document.getElementById('rail-done'), n = document.getElementById('rail-total');
                return d && n ? [parseInt(d.textContent, 10) || 0, parseInt(n.textContent, 10) || 0] : null;
            },
        },
        'dictionary-main': {
            before: '.dict-hud-row',
            // with a section open, the way back to the dial joins the eyebrow
            layout: [{ el: '#dict-back', to: 'crumb', when: '#dict-tabbar' }],
        },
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
            '<div class="kf-titles"><span class="kf-crumbs"><span class="kf-eyebrow"></span></span><p class="kf-h1" aria-hidden="true"></p></div>' +
            '<span class="kf-chip" hidden></span>' +
            '<div class="kf-meter" hidden><span class="kf-meter-top"><span class="kf-meter-label"></span><b class="kf-meter-val"></b></span>' +
            '<span class="kf-bar"><span class="kf-fill"></span></span></div>' +
            '<span class="kf-tools"></span>' +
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

        // Pieces of a tool's own screen that the design puts elsewhere (its sound control in the
        // row, its stats as the side panel's tiles...). They are MOVED, never copied, so every id
        // and listener the tool holds still works; re-run on each change, since some screens are
        // drawn late, and a piece already in place is left alone.
        const tools = head.querySelector('.kf-tools'), crumbs = head.querySelector('.kf-crumbs');
        function place() {
            (cfg.layout || []).forEach((r) => {
                const el = main.querySelector(r.el);
                const to = r.to === 'tools' ? tools : r.to === 'crumb' ? crumbs : main.querySelector(r.to);
                if (!el || !to || el.contains(to)) return;
                const ref = r.before ? to.querySelector(':scope > ' + r.before) : null;
                if (ref) { if (el.nextElementSibling !== ref) to.insertBefore(el, ref); return; }
                if (el.parentElement !== to) to.appendChild(el);
            });
            // a piece moved out of its view no longer leaves with it: it goes while that view is away
            (cfg.layout || []).forEach((r) => {
                if (!r.when) return;
                const el = main.querySelector(r.el), w = main.querySelector(r.when);
                if (el) el.classList.toggle('kf-off', !(w && visible(w)));
            });
        }

        let lastTitle = null, lastPct = null, lastTrig = null;
        function visible(el) {
            return el.checkVisibility ? el.checkVisibility() : !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
        }
        function refresh() {
            place();
            // The heading of the view on screen. kf-src marks one we have taken; it stays a heading
            // but is hidden from sight, so the copy above is the only one seen.
            const cand = [...main.querySelectorAll('h1, [data-frame-title]')].filter((el) => !head.contains(el));
            cand.forEach((el) => el.classList.add('kf-src'));
            // a [data-frame-title] names the screen more exactly than the page's h1 when both show
            const src = cand.find((el) => el.hasAttribute('data-frame-title') && visible(el)) || cand.find(visible);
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

            // the screen's own count where it has one (a level's sentences), else the tool's total
            let m = null, label = t('frame.progress');
            try {
                const l = cfg.local ? cfg.local() : null;
                if (l) { label = l[0]; m = [l[1], l[2]]; } else m = cfg.meter ? cfg.meter() : null;
            } catch (e) { m = null; }
            if (m && m[1] > 0) {
                const pct = Math.round(100 * Math.min(m[0], m[1]) / m[1]);
                head.querySelector('.kf-meter-label').textContent = label;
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

        // A LEAVING VIEW KEEPS ITS BOX. Each tool fades a leaving view out with position: absolute and
        // inset-inline: 0 (its CSS: "the leaving view is taken out of the flow at once"), and that does
        // not leave it where it was: inset-inline: 0 spans main's PADDING box, so it slid 40-48px left
        // and widened, its content reflowing mid-fade; and top: auto is its static position, which
        // going BACK is below the view now shown, so it dropped 600-700px while still visible (the
        // reader 179 -> 888, Grammar's drill 179 -> 815). Measured with the Layout Instability API, on
        // the build before the frame as well. So the box of every shown view is kept (before each
        // press or key, and on every refresh) and a view that goes away is pinned to it until it is
        // shown again. Mutation records arrive before the next paint, so the wrong box is never drawn.
        // Its OWN LAYOUT is held too, until its fade ends: rules written ':not(.hidden)' (the panel's
        // padding and surface, the dial's flex centring) let go the instant it starts to leave, and
        // its content jumped inside the fading box (the dictionary's rhombuses 175px up).
        const VIEWS = '.game-section, .gc-section, .reading-section, .dict-panel, .dict-dial, .dict-tabbar, ' +
            '.phon-gate, .field-view, .tree-view, .drill-view';
        const away = (v) => v.hidden || v.classList.contains('hidden');
        const boxes = new WeakMap();
        const HELD = ['display', 'flex-direction', 'flex-wrap', 'justify-content', 'align-items', 'align-content',
            'row-gap', 'column-gap', 'grid-template-columns', 'grid-template-rows',
            'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
            'background-color', 'background-image', 'box-shadow'];
        // A piece that leaves WITH a view without being hidden itself: the reader's rail is put away by
        // a ':has(#reader-section:not(.hidden))' rule, so no record ever names it. Its exit rule still
        // sends it to left 0 / top 0 -- where the rail stood before the frame moved it to the right --
        // so it crossed the page to the top-left corner and faded there. It is pinned with its view.
        const WITH = { 'reader-section': '.reading-rail' };
        const companion = (v) => (v.id && WITH[v.id] ? main.querySelector(WITH[v.id]) : null);
        function noteViews() {
            main.querySelectorAll(VIEWS + ', ' + Object.values(WITH).join(', ')).forEach((v) => {
                if (away(v) || 'kfPinned' in v.dataset) return;
                const r = v.getBoundingClientRect();
                if (r.width < 1) return;
                const cs = getComputedStyle(v);
                boxes.set(v, { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, held: HELD.map((p) => [p, cs.getPropertyValue(p)]) });
            });
        }
        // the held layout goes once the view is invisible: its opacity transition ending, or a fallback
        // for reduced motion (no transition runs) and for a view shown again first (unpin clears it)
        function release(v) {
            if (!v._kfHeld) return;
            v._kfHeld.forEach(([p]) => v.style.removeProperty(p));
            v._kfHeld = null;
            clearTimeout(v._kfT);
            v.removeEventListener('transitionend', v._kfEnd);
            v.removeEventListener('transitioncancel', v._kfEnd);
        }
        function pin(v) {
            const b = boxes.get(v), cb = v.offsetParent;
            if (!b || !cb) return;                                   // never shown, or already display: none
            const cs = getComputedStyle(v);
            if (cs.position !== 'absolute') return;
            const c = cb.getBoundingClientRect();
            v.style.left = (b.x - c.left - scrollX - cb.clientLeft - parseFloat(cs.marginLeft)) + 'px';
            v.style.top = (b.y - c.top - scrollY - cb.clientTop - parseFloat(cs.marginTop)) + 'px';
            v.style.right = 'auto';
            v.style.width = b.w + 'px';                              // border-box sitewide (style.css)
            v.style.minWidth = v.style.maxWidth = b.w + 'px';        // the rail's exit rule caps it at 340
            v.style.height = b.h + 'px';                             // out of the flow it loses a stretched height and its content re-centres
            v.dataset.kfPinned = '';
            const dur = parseFloat(cs.transitionDuration) || 0;
            if (dur > 0) {
                b.held.forEach(([p, val]) => v.style.setProperty(p, val));
                v._kfHeld = b.held;
                v._kfEnd = (e) => { if (e.target === v && e.propertyName === 'opacity') release(v); };
                v.addEventListener('transitionend', v._kfEnd);
                v.addEventListener('transitioncancel', v._kfEnd);
                v._kfT = setTimeout(() => release(v), 1000);
            }
        }
        function unpin(v) {
            release(v);
            if (!('kfPinned' in v.dataset)) return;
            ['left', 'top', 'right', 'width', 'min-width', 'max-width', 'height'].forEach((p) => v.style.removeProperty(p));
            delete v.dataset.kfPinned;
        }
        document.addEventListener('pointerdown', noteViews, true);
        document.addEventListener('keydown', noteViews, true);

        let queued = false;
        const queue = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; refresh(); noteViews(); }); };
        new MutationObserver((recs) => {
            const seen = new Set();
            recs.forEach((r) => {
                const v = r.target;
                if (r.type !== 'attributes' || seen.has(v) || !v.matches || (v !== main && !v.matches(VIEWS))) return;
                seen.add(v);
                if (v === main) {
                    // the rail opened as the select screens' side panel takes its own place (fixed)
                    if (main.classList.contains('show-rail')) Object.values(WITH).forEach((sel) => { const c = main.querySelector(sel); if (c) unpin(c); });
                    return;
                }
                if (!v.matches(VIEWS)) return;
                const c = companion(v);
                if (away(v)) { pin(v); if (c) pin(c); } else { unpin(v); if (c) unpin(c); }
            });
            if (recs.every((r) => head.contains(r.target))) return;
            queue();
        }).observe(main, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden'] });
        document.addEventListener('sitelangchange', queue);
        window.addEventListener('storage', queue);
        refresh();
        noteViews();
        // tutorial.js adds its button after load; progress arrives with the account
        setTimeout(queue, 600);
        setTimeout(queue, 2500);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
