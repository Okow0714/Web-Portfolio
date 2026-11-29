// The Settings pop-up (2026-11-29, at the owner's direction; previewed as an Artifact first).
//
// Settings opens over the page it was asked from, in the game menus' white card, instead of
// leaving for settings.html. auth-shared.js loads this file the first time a [data-settings-tab]
// link is pressed (the side menu's three sections, the phone tab bar's Settings tab) and calls
// window.khanjpOpenSettings(tab, opener).
//
// NOTHING IS WRITTEN TWICE: the first open fetches settings.html and takes its <main> -- the same
// rows, ids and Mongolian the page has -- into the card. Then, in order: settings.css and the
// strings and audio scripts that page loads (each only if this page lacks it),
// auth-shared.js's khanjpWireSettings() for the controls it drives by id, and settings.js, a
// module that wires everything else against whatever markup is in the document when it runs.
// So the markup must be inserted before settings.js loads, and it is kept (hidden) between opens
// rather than rebuilt, because a module runs once per page.
//
// settings.html stays a page in its own right, for old links and bookmarks, and for when this
// cannot load: any failure here falls back to going there.
(function () {
    'use strict';
    let overlay = null;
    let building = null;
    let opener = null;

    const tr = (k, fallback) => (window.t ? window.t(k) : fallback);

    function loadScript(src, isModule) {
        return new Promise((resolve, reject) => {
            if (document.querySelector('script[src="' + src + '"]')) { resolve(); return; }
            const s = document.createElement('script');
            if (isModule) s.type = 'module';
            s.src = src;
            s.onload = () => resolve();
            s.onerror = () => reject(new Error('could not load ' + src));
            document.body.appendChild(s);
        });
    }
    function loadCss(href) {
        return new Promise((resolve, reject) => {
            if (document.querySelector('link[rel="stylesheet"][href="' + href + '"]')) { resolve(); return; }
            const l = document.createElement('link');
            l.rel = 'stylesheet';
            l.href = href;
            l.onload = () => resolve();
            l.onerror = () => reject(new Error('could not load ' + href));
            document.head.appendChild(l);
        });
    }

    async function build() {
        const [html] = await Promise.all([
            fetch('settings.html').then(r => { if (!r.ok) throw new Error('settings.html ' + r.status); return r.text(); }),
            loadCss('settings.css'),
            loadScript('audio-prefs.js'),
            loadScript('dashboard-i18n-strings.js'),
            loadScript('settings-i18n-strings.js'),
        ]);
        const main = new DOMParser().parseFromString(html, 'text/html').querySelector('main.settings-main');
        if (!main) throw new Error('settings.html has no main.settings-main');

        overlay = document.createElement('div');
        overlay.id = 'settings-modal';
        overlay.className = 'modal-overlay hidden';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'settings-modal-title');

        const card = document.createElement('div');
        card.className = 'modal-card settings-pop-card';
        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'modal-close';
        close.id = 'settings-modal-close';
        close.setAttribute('aria-label', tr('set.close', 'Close'));
        document.addEventListener('sitelangchange', () => close.setAttribute('aria-label', tr('set.close', 'Close')));
        close.innerHTML = '&times;';

        const body = document.createElement('div');
        body.className = 'settings-pop-body';
        [...main.childNodes].forEach(n => body.appendChild(document.importNode(n, true)));
        // The page's heading becomes the dialog's title.
        const h1 = body.querySelector('h1.set-title');
        if (h1) {
            const h = document.createElement('h2');
            h.className = h1.className;
            h.id = 'settings-modal-title';
            if (h1.dataset.i18n) h.dataset.i18n = h1.dataset.i18n;
            h.textContent = h1.textContent;
            h1.replaceWith(h);
        }

        const foot = document.createElement('div');
        foot.className = 'settings-pop-foot';
        foot.innerHTML = '<button type="button" class="auth-btn" id="settings-modal-done" data-i18n="set.close"></button>';
        foot.firstChild.textContent = tr('set.close', 'Close');

        card.append(close, body, foot);
        overlay.appendChild(card);
        document.body.appendChild(overlay);

        if (window.khanjpWireSettings) window.khanjpWireSettings();
        await loadScript('settings.js', true);   // a module: wires the markup above as it runs
        // Re-apply the visitor's language to the inserted text (it arrives in the page's Mongolian).
        if (window.setSiteLang && window.siteLang) window.setSiteLang(window.siteLang());

        close.addEventListener('click', hide);
        foot.firstChild.addEventListener('click', hide);
        overlay.addEventListener('click', (e) => { if (e.target === overlay) hide(); });
        overlay.addEventListener('keydown', trapKeys);
    }

    function focusables() {
        return [...overlay.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')]
            .filter(el => !el.disabled && el.offsetParent !== null);
    }
    function trapKeys(e) {
        if (e.key === 'Escape') { e.preventDefault(); hide(); return; }
        if (e.key !== 'Tab') return;
        const els = focusables();
        if (!els.length) return;
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    function show(tab) {
        if (window.KhanSettings) window.KhanSettings.openTab(tab);
        overlay.classList.remove('hidden');
        document.documentElement.classList.add('settings-pop-open');
        const selected = overlay.querySelector('.set-tab[aria-selected="true"]');
        (selected || overlay.querySelector('#settings-modal-close')).focus();
    }
    function hide() {
        if (!overlay || overlay.classList.contains('hidden')) return;
        overlay.classList.add('hidden');
        document.documentElement.classList.remove('settings-pop-open');
        document.dispatchEvent(new CustomEvent('settingspopclose'));
        if (opener && opener.isConnected) opener.focus();
    }

    window.khanjpOpenSettings = function (tab, from) {
        opener = from || document.activeElement;
        window.khanjpSettingsTab = tab;          // settings.js opens this tab when it first runs
        if (!building) building = build();
        return building.then(() => show(tab)).catch((err) => {
            console.error(err);
            location.href = 'settings.html' + (tab ? '#' + tab : '');
        });
    };
    window.khanjpCloseSettings = hide;
})();
