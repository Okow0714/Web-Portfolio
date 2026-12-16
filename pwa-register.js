// Registers the service worker (sw.js) that makes the site installable and usable offline, and
// moves a page onto a new release. Loaded on every page.
//
// The worker serves the saved release at once and fetches a newer one whole in the background.
// When that is ready, the page decides whether it may reload itself, once:
//   - a page not used yet reloads, so a visit after a deploy needs no manual refresh;
//   - a page in use is NEVER reloaded (a level, a passage, a half-typed form). It keeps its own
//     release, and the next page opened is the new one;
//   - the pages that hold no state count as unused again when their tab is returned to, so a home
//     page left open all day catches up.
if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
    (function () {
        const RELOADED_KEY = 'khanjp-release-reloaded';
        const READING_ONLY = /^\/(|index(\.html)?|path(-[a-z0-9]+)?(\.html)?|about(\.html)?|credits(\.html)?|privacy(\.html)?|terms(\.html)?)$/;
        // A password-reset link and a sign-in return each carry a code that works once.
        const oneTimeUrl = /reset-password/.test(location.pathname)
            || /[?&#](code|error|access_token|token_hash)=/.test(location.search + location.hash);
        const sw = navigator.serviceWorker;
        let used = false;

        ['pointerdown', 'keydown', 'wheel', 'touchstart', 'input', 'click'].forEach((type) => {
            addEventListener(type, (e) => { if (e.isTrusted) used = true; }, { capture: true, passive: true });
        });

        function ask(type) {
            if (sw.controller) sw.controller.postMessage({ type: type });
        }

        function somethingOpen() {
            if (document.querySelector('.modal-overlay:not(.hidden), .account-menu.open')) return true;
            return [...document.querySelectorAll('input[type="text"], input[type="email"], input[type="password"], input[type="search"], textarea')]
                .some((field) => field.value !== field.defaultValue);
        }

        sw.addEventListener('message', (event) => {
            const data = event.data || {};
            if (data.type === 'khanjp-release-ready') return ask('khanjp-status');
            // Opened live on a new release and handed a file of the old one: reload onto the saved,
            // whole release (the worker will not serve that release live again).
            if (data.type === 'khanjp-release-mixed') {
                if (used || oneTimeUrl || somethingOpen()) return;
                try {
                    const done = location.pathname + '@mixed' + data.stamp;
                    if (sessionStorage.getItem(RELOADED_KEY) === done) return;
                    sessionStorage.setItem(RELOADED_KEY, done);
                } catch (e) {
                    return;
                }
                return location.reload();
            }
            if (data.type !== 'khanjp-release' || !data.mine || data.mine >= data.current) return;
            if (used || oneTimeUrl || somethingOpen()) return;
            try {
                const done = location.pathname + '@' + data.current;
                if (sessionStorage.getItem(RELOADED_KEY) === done) return;   // once per release
                sessionStorage.setItem(RELOADED_KEY, done);
            } catch (e) {
                return;   // without storage a loop could not be ruled out
            }
            location.reload();
        });
        if (sw.startMessages) sw.startMessages();

        let registration = null;
        function returned() {
            if (document.visibilityState !== 'visible') return;
            if (READING_ONLY.test(location.pathname)) used = false;
            if (registration) registration.update().catch(() => {});
            ask('khanjp-check');
        }
        document.addEventListener('visibilitychange', returned);
        addEventListener('pageshow', (e) => { if (e.persisted) returned(); });

        ask('khanjp-check');
        addEventListener('load', () => {
            // 'none': the browser's check for a changed worker must not be answered from its cache.
            sw.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
                registration = reg;
            }).catch(() => {
                // Installability just degrades to "normal webpage" -- nothing else depends on this.
            });
        });
    })();
}
