// Shared language toggle engine for every page carrying the site masthead. Each page defines
// its own `I18N_STRINGS = { key: { en: "...", mn: "..." } }` object (in a <page>-i18n.js file
// loaded before this script) and marks translatable elements with data-i18n="key" (swaps
// textContent), data-i18n-html="key" (swaps innerHTML, for strings containing inline markup
// like <a> tags), data-i18n-placeholder="key" (swaps an input's placeholder), or
// data-i18n-aria / data-i18n-title="key" (swap aria-label / title). Selection
// persists in localStorage so it carries across page loads and matches the pattern already
// used elsewhere on this site (e.g. reading progress, sound toggle state).
(function () {
    // Drawn flags for the masthead language switch. Emoji flags are not an option: the
    // regional-indicator pairs render as bare letters ("GB", "MN") on Windows.
    // Both drawn to their official 1:2 proportions from the Wikimedia Commons files (public
    // domain): Flag_of_Mongolia.svg, with the full Soyombo, and Flag_of_the_United_Kingdom_(1-2).svg.
    const FLAG_GB = '<svg viewBox="0 0 60 30"><clipPath id="khanjp-gb-t"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath><path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#khanjp-gb-t)" stroke="#C8102E" stroke-width="4"/><path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></svg>';
    const FLAG_MN = '<svg viewBox="0 0 1200 600" fill="#ffd300"><path d="M0 0h1200v600H0z" fill="#da2031"/><path d="M400 0h400v600H400z" fill="#0066b2"/><circle cx="200" cy="205" r="55"/><circle cx="200" cy="180" r="60" fill="#da2031"/><circle cx="200" cy="190" r="40"/><path d="M204.2035 60c-4.97 2.255-6.827 6.321-7.227 10.371-.25 3.41 1.255 7.251 1.405 10.586 0 5.739-5.938 7.629-5.938 15.82 0 2.815 2.6 5.917 2.6 13.223-.45 3.835-2.59 4.7-5 5a5 5 0 0 1-5-5 5 5 0 0 1 1.385-3.44 5 5 0 0 1 .51-.5c1.140-1.15 2.705-1.595 2.695-4.63 0-1.56-1.01-2.98-1.975-5.742-.91-2.68-.25-7.16 1.915-9.805-3.5 1.35-5.657 4.705-6.757 7.715-1.16 3.7-.15 5.831-1.74 8.906-.97 1.99-2.125 2.815-3.22 4.475-1.295 1.81-2.815 6.043-2.815 8.008a25 25 0 0 0 50 0c0-1.965-1.5-6.198-2.795-8.008-1.095-1.66-2.27-2.485-3.24-4.475-1.57-3.075-.56-5.206-1.72-8.906-1.1-3.01-3.26-6.364-6.758-7.715 2.165 2.645 2.825 7.125 1.915 9.805-.97 2.76-1.99 4.18-1.99 5.742 0 3.035 1.555 3.48 2.695 4.63a5 5 0 0 1 .51.5 5 5 0 0 1 1.385 3.44 5 5 0 0 1-5 5c-2.765-.35-4.75-1.64-5-5 0-9.626 4.12-10.240 4.12-17.363 0-10.171-9.121-14.986-9.121-22.422 0-2.52.59-6.815 4.16-10.2275zM90 270h50v240H90zm170 0h50v240h-50zm-110 0h100l-50 30zm0 40h100v20H150zm0 140h100v20H150zm0 30h100l-50 30z"/><circle cx="200" cy="390" r="50"/><g fill="#da2032"><circle cx="200" cy="363.5" r="10"/><circle cx="200" cy="416.5" r="10"/><path d="M200 334a29.5 29.5 0 0 1 0 59 23.5 23.5 0 0 0 0 47v6a29.5 29.5 0 0 1 0-59 23.5 23.5 0 0 0 0-47z"/></g></svg>';

    const STORAGE_KEY = 'site-lang';

    // First-time visitors (nothing in localStorage yet) get the page's <html data-default-lang>,
    // which is "mn" on every page since 2026-09-13 -- the site is for Mongolian speakers, and a
    // shared link should not open in English. A page without the attribute falls back to English.
    // Once a visitor picks a language explicitly, that choice is sitewide and overrides any default.
    function currentLang() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === 'mn' || stored === 'en') return stored;
        return document.documentElement.dataset.defaultLang === 'mn' ? 'mn' : 'en';
    }

    function applyRoot(lang) {
        document.documentElement.lang = lang === 'mn' ? 'mn' : 'en';
        // The static <title> is the page's default language (Mongolian); data-en holds the English.
        // Cache the Mongolian before the first swap, since setting document.title rewrites the element.
        const titleEl = document.querySelector('title[data-en]');
        if (titleEl) {
            if (!titleEl.dataset.mn) titleEl.dataset.mn = titleEl.textContent;
            document.title = lang === 'mn' ? titleEl.dataset.mn : titleEl.dataset.en;
        }
    }

    function applyLang(lang) {
        applyRoot(lang);
        applyTo(document, lang);
        document.dispatchEvent(new CustomEvent('sitelangchange', { detail: { lang } }));
    }

    function applyTo(root, lang) {
        const strings = window.I18N_STRINGS || {};
        root.querySelectorAll('[data-i18n]').forEach(el => {
            const entry = strings[el.getAttribute('data-i18n')];
            if (entry) el.textContent = entry[lang] || entry.en;
        });
        root.querySelectorAll('[data-i18n-html]').forEach(el => {
            const entry = strings[el.getAttribute('data-i18n-html')];
            if (entry) el.innerHTML = entry[lang] || entry.en;
        });
        root.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const entry = strings[el.getAttribute('data-i18n-placeholder')];
            if (entry) el.placeholder = entry[lang] || entry.en;
        });
        // Spoken names and tooltips written in the page's first language: without these they
        // stayed Mongolian for a screen reader in English mode.
        root.querySelectorAll('[data-i18n-aria]').forEach(el => {
            const entry = strings[el.getAttribute('data-i18n-aria')];
            if (entry) el.setAttribute('aria-label', entry[lang] || entry.en);
        });
        root.querySelectorAll('[data-i18n-title]').forEach(el => {
            const entry = strings[el.getAttribute('data-i18n-title')];
            if (entry) el.setAttribute('title', entry[lang] || entry.en);
        });
        root.querySelectorAll('.lang-toggle-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === lang);
        });

        // The masthead switch names the language it would take you to, not the one you are in:
        // a control that shows the current state leaves you guessing what pressing it does.
        const other = lang === 'mn' ? 'en' : 'mn';
        root.querySelectorAll('[data-lang-switch]').forEach(btn => {
            const code = btn.querySelector('.lang-switch-code');
            if (code) code.textContent = other === 'mn' ? 'МН' : 'EN';
            // The flag shows the language the page is IN (owner, 2026-12-15): Mongolian text,
            // Mongolian flag. The spoken name still says what pressing it does. Drawn, not an
            // emoji flag: the regional-indicator pairs render as bare letters on Windows.
            const flag = btn.querySelector('.lang-switch-flag');
            if (flag) flag.innerHTML = lang === 'mn' ? FLAG_MN : FLAG_GB;
            // Starts with the code the button shows (EN / МН), so voice control can say it (WCAG 2.5.3).
            const label = other === 'mn' ? 'МН, Монгол хэл рүү шилжих' : 'EN, Switch to English';
            btn.setAttribute('aria-label', label);
            btn.setAttribute('title', label);
            btn.setAttribute('lang', other);
        });

    }

    // The masthead is translated the moment it is parsed (2026-12-26): this file is loaded from the
    // end of the masthead in _chrome.html, the shared strings just before it, and each page holds its
    // first frame until #masthead-end. The rest of the page waits for DOMContentLoaded as before; until
    // then an English visitor saw a Mongolian bar, and html[lang] still mn sized the brand box for it.
    (function early() {
        const wrap = document.querySelector('.site-header-wrap');
        if (!wrap) return;
        const lang = currentLang();
        applyRoot(lang);
        applyTo(wrap, lang);
    })();


    // Exposed for page-specific scripts (e.g. game.js) that render dynamic text -- e.g.
    // `${window.t('board.pairsLabel')}` or reading window.siteLang() to pick a template string.
    window.siteLang = currentLang;
    window.t = function (key) {
        const strings = window.I18N_STRINGS || {};
        const entry = strings[key];
        if (!entry) return key;
        return entry[currentLang()] || entry.en;
    };
    // For strings with dynamic values, e.g. I18N_STRINGS['game.pairsCount'] = { en: '{n} / {total} pairs', mn: '...' }
    // then window.tf('game.pairsCount', { n: 3, total: 10 }).
    window.tf = function (key, vars) {
        let str = window.t(key);
        Object.keys(vars || {}).forEach(k => { str = str.split('{' + k + '}').join(vars[k]); });
        return str;
    };
    // A switch made in place is a re-render, not an arrival: the pages redraw their views on
    // sitelangchange, and that replayed every entrance -- Kana Origins' dial burst open again,
    // the reader's twelve pentagons faded in again, Word Match's hexagons landed again. So any
    // finite animation the switch starts is finished at once: each element lands where it would
    // have come to rest. Endless ones (a loader, a pulse) are left alone. Twice, because some
    // pages redraw a frame later. The first load is an arrival and is untouched.
    function settleNew(before) {
        if (!document.getAnimations) return;
        document.getAnimations().forEach(a => {
            if (before.has(a) || a.playState === 'finished') return;
            const t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
            if (!t || t.endTime === Infinity) return;
            try { a.finish(); } catch (e) { /* an animation with no end */ }
        });
    }
    window.setSiteLang = function (lang) {
        localStorage.setItem(STORAGE_KEY, lang === 'mn' ? 'mn' : 'en');
        const before = new Set(document.getAnimations ? document.getAnimations() : []);
        applyLang(currentLang());
        settleNew(before);
        requestAnimationFrame(() => requestAnimationFrame(() => settleNew(before)));
    };

    document.addEventListener('DOMContentLoaded', () => {
        applyLang(currentLang());
        document.querySelectorAll('.lang-toggle-btn').forEach(btn => {
            btn.addEventListener('click', () => window.setSiteLang(btn.dataset.lang));
        });

        document.querySelectorAll('[data-lang-switch]').forEach(btn => {
            btn.addEventListener('click', () => window.setSiteLang(window.siteLang() === 'mn' ? 'en' : 'mn'));
        });
    });
})();
