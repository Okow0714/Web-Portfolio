// Shared Supabase client + login/logout modal wiring, used by every page.
// Depends on supabase-config.js (SUPABASE_URL / SUPABASE_ANON_KEY) and the
// Supabase JS CDN script being loaded first.
//
// Pages that need to react to auth state should call window.onAuthChange(fn) rather
// than reading session state directly. It's a subscribe-with-replay: fn runs immediately
// with the current session if it's already known, and again on every future change.
// (A one-shot 'wp:authchange' DOM event would race: getSession() for a guest resolves
// in a microtask with no real network wait, and browsers flush microtasks between
// <script> tag executions — so a listener registered by a later script tag can miss it.)
// window.getCurrentSession() is also available for one-off reads (e.g. inside a click handler).

// The Supabase library is loaded from a CDN, and a CDN can be unavailable: offline (the
// service worker only caches same-origin requests, so the CDN script is never in the
// precache), a network that blocks jsdelivr, or an outage at either end. This file used to go
// straight into supabase.createClient(...), so when that happened it threw on its first
// statement and took everything below it down with it -- showEl/hideEl, onAuthChange,
// getCurrentSession and the whole account menu -- on every page of the site.
//
// None of the five study tools need an account. So when the library is missing the site should
// lose the account and keep the rest, rather than throwing and hoping the tools cope. A stub
// standing in for the client keeps every call site working without a null check at each one:
// there is simply never a session, and any write reports the same clear error.
const supabaseReady = typeof supabase !== 'undefined' && supabase && typeof supabase.createClient === 'function';

function makeUnavailableClient() {
    const error = { message: 'Account features are unavailable — could not reach the authentication service.', name: 'SupabaseUnavailable' };
    const result = Promise.resolve({ data: null, error });
    // A thenable that also answers the chained query builders (.select().eq().single() etc.)
    // so nothing has to know it is talking to a stub.
    const chain = () => new Proxy(function () { }, {
        get: (_, prop) => {
            if (prop === 'then') return result.then.bind(result);
            if (prop === 'catch') return result.catch.bind(result);
            if (prop === 'finally') return result.finally.bind(result);
            return chain();
        },
        apply: () => chain(),
    });
    return {
        auth: {
            getSession: () => Promise.resolve({ data: { session: null }, error: null }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe() { } } } }),
            signInWithPassword: () => Promise.resolve({ data: null, error }),
            signUp: () => Promise.resolve({ data: null, error }),
            signOut: () => Promise.resolve({ error: null }),
            resetPasswordForEmail: () => Promise.resolve({ data: null, error }),
        },
        from: () => chain(),
        rpc: () => Promise.resolve({ data: null, error }),
    };
}

if (!supabaseReady) {
    console.warn('[auth] Supabase library unavailable — the study tools still work; account features are disabled.');
}
const supabaseClient = supabaseReady
    ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : makeUnavailableClient();
window.supabaseClient = supabaseClient;
window.supabaseReady = supabaseReady;

let currentSession = null;
let sessionKnown = false;
const authChangeListeners = [];

window.getCurrentSession = () => currentSession;
window.onAuthChange = function (fn) {
    authChangeListeners.push(fn);
    if (sessionKnown) fn(currentSession);
};

// ---------------------------------------------------------------------------
// Dialog focus management.
//
// Opening a modal used to leave focus on the button that opened it -- which is behind the overlay
// and no longer visible. A keyboard user got a login box they could not type into, could Tab
// through the whole page underneath it, and had no key that dismissed it. Measured: on open, focus
// was still on #auth-login-btn; the first Tab went to #account-settings-btn-anon, in the panel
// behind; Escape did nothing.
//
// All three modals are switched through showEl/hideEl, so hooking those covers every one of them
// on every page without touching a single call site. The guard is the .modal-overlay class, so
// ordinary show/hide of panels and rows is unaffected.
let focusBeforeModal = null;

function visibleFocusables(root) {
    return [...root.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), ' +
        'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )].filter(el => {
        const b = el.getBoundingClientRect();
        return b.width > 0 && b.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    });
}

function isModal(el) {
    return el && el.classList && el.classList.contains('modal-overlay');
}

function showEl(el) {
    const opening = isModal(el) && el.classList.contains('hidden');
    el.classList.remove('hidden');
    // A tool's views are <section id="...-section"> blocks swapped with showEl/hideEl. Opening a
    // level replaces a long level list with a short board and the browser keeps the scroll
    // offset -- on a phone that leaves you staring at the footer, which is what was reported.
    // So a section shown starts at the top. (Word Match, Grammar Connect and Dokkai Reader are
    // the three pages with such sections; each used to wrap this function to do the same.)
    if (el.id && el.id.slice(-8) === '-section') window.scrollTo(0, 0);
    if (!opening) return;
    focusBeforeModal = document.activeElement;
    // Let the entrance animation start before taking focus, or the browser scrolls to an element
    // that is still being transformed into place.
    requestAnimationFrame(() => {
        const f = visibleFocusables(el);
        if (f.length) f[0].focus();
        else { el.setAttribute('tabindex', '-1'); el.focus(); }
    });
}

function hideEl(el) {
    const closing = isModal(el) && !el.classList.contains('hidden');
    el.classList.add('hidden');
    if (!closing) return;
    // Give focus back to whatever opened this -- but only if it is still on screen. Escape closes
    // the account menu as well as the modal, so the opener is often inside a panel that just slid
    // away, and focusing a hidden element strands the keyboard with no visible cursor.
    const back = focusBeforeModal;
    focusBeforeModal = null;
    if (back && document.contains(back) && back.getBoundingClientRect().width > 0) back.focus();
    else {
        const trigger = document.getElementById('account-menu-trigger');
        if (trigger) trigger.focus();
    }
}

// Escape closes the top-most open modal; Tab cycles within it instead of escaping into the page.
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' && e.key !== 'Tab') return;
    const open = [...document.querySelectorAll('.modal-overlay:not(.hidden)')].pop();
    if (!open) return;

    if (e.key === 'Escape') { e.preventDefault(); hideEl(open); return; }

    const f = visibleFocusables(open);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (!open.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

// Falls back to the English literal if i18n.js hasn't run yet (shouldn't happen given script
// order, but keeps this file safe to load standalone, e.g. in isolation during development).
// Named `tr`, not `t` -- a top-level `function t(){}` in a non-module script attaches itself to
// `window.t`, which would shadow (and infinitely recurse into) i18n.js's own window.t.
function tr(key, fallback) { return window.t ? window.t(key) : fallback; }

// ---------------------------------------------------------------------------
// Auth modal
// ---------------------------------------------------------------------------
const authModal = document.getElementById('auth-modal');
const authForm = document.getElementById('auth-form');
const authModalTitle = document.getElementById('auth-modal-title');
const authSubmitBtn = document.getElementById('auth-submit-btn');
const authModeToggle = document.getElementById('auth-mode-toggle');
const authError = document.getElementById('auth-error');
const authTermsRow = document.getElementById('auth-terms-row');
const authTermsCheckbox = document.getElementById('auth-terms-checkbox');
const authForgotBtn = document.getElementById('auth-forgot-btn');
let authMode = 'login';

function setAuthMode(mode) {
    authMode = mode;
    const isLogin = mode === 'login';
    authModalTitle.textContent = isLogin ? tr('auth.logIn', 'Log In') : tr('auth.signUp', 'Sign Up');
    authSubmitBtn.textContent = isLogin ? tr('auth.logIn', 'Log In') : tr('auth.signUp', 'Sign Up');
    authModeToggle.textContent = isLogin ? tr('auth.needAccount', 'Need an account? Sign up') : tr('auth.haveAccount', 'Already have an account? Log in');
    hideEl(authError);

    // Terms/privacy agreement is only required (and only shown) when signing up.
    if (isLogin) {
        hideEl(authTermsRow);
        authTermsCheckbox.required = false;
    } else {
        showEl(authTermsRow);
        authTermsCheckbox.required = true;
    }
    authTermsCheckbox.checked = false;
    showEl(authForgotBtn);
    if (!isLogin) hideEl(authForgotBtn);
}

// --------------------------------------------------------------------------
// Continue with a provider
// --------------------------------------------------------------------------
// One flow for both modes: coming back from a provider for the first time creates the account,
// so these buttons are not "log in" or "sign up", they are both. That is also why the terms
// line below them is a statement rather than the checkbox the email form uses -- a checkbox
// would block an existing user from signing in to an account they already agreed on.
const OAUTH_BRANDS = {
    google: { label: 'Google', mark: '<svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">'
        + '<path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/>'
        + '<path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z"/>'
        + '<path fill="#FBBC05" d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33z"/>'
        + '<path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59C13.46.9 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z"/></svg>' },
    facebook: { label: 'Facebook', mark: '<svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">'
        + '<path fill="#1877F2" d="M18 9a9 9 0 1 0-10.41 8.89v-6.29H5.31V9h2.28V7.02c0-2.25 1.34-3.5 3.4-3.5.98 0 2.01.18 2.01.18v2.21h-1.13c-1.12 0-1.47.7-1.47 1.41V9h2.5l-.4 2.6h-2.1v6.29A9 9 0 0 0 18 9z"/></svg>' },
    line: { label: 'LINE', mark: '<svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">'
        + '<path fill="#06C755" d="M9 1.5c4.14 0 7.5 2.72 7.5 6.07 0 1.34-.52 2.55-1.6 3.76-1.57 1.81-5.08 4.02-5.88 4.36-.78.33-.67-.21-.64-.4l.11-.64c.02-.2.05-.5-.03-.69-.08-.22-.43-.33-.68-.39C3.37 12.95.9 10.72.9 7.57.9 4.22 4.5 1.5 9 1.5z"/></svg>' },
};

function oauthHost() {
    return document.getElementById('auth-oauth');
}

// Built here rather than written into the markup: the auth modal lives in _chrome.html AND, by
// hand, in about.html, so anything duplicated in the markup drifts. Rebuilt on every open so the
// labels follow a language change.
function renderOAuthRow() {
    const host = oauthHost();
    if (!host) return;
    const list = (typeof OAUTH_PROVIDERS !== 'undefined' ? OAUTH_PROVIDERS : [])
        .filter(id => OAUTH_BRANDS[id]);
    // No providers configured, or no real client to call -- show nothing rather than a control
    // that cannot work. Same rule as the rest of this file: lose the account, keep the tools.
    if (!list.length || !window.supabaseReady) { hideEl(host); host.innerHTML = ''; return; }

    host.innerHTML = list.map(id => {
        const b = OAUTH_BRANDS[id];
        return '<button type="button" class="oauth-btn" data-provider="' + id + '">'
            + '<span class="oauth-mark">' + b.mark + '</span>'
            // tr(), not window.tf: this file has its own translate helper and does not assume
            // i18n.js has finished loading.
            + '<span class="oauth-label">'
            + escapeForAttr(tr('auth.continueWith', 'Continue with {provider}').replace('{provider}', b.label))
            + '</span>'
            + '</button>';
    }).join('')
        + '<p class="oauth-terms">' + tr('auth.providerTerms',
            'Continuing with a provider means you agree to the Terms of Service and Privacy Policy.') + '</p>'
        + '<div class="oauth-divider"><span>' + tr('auth.orEmail', 'or use an email address') + '</span></div>';

    host.querySelectorAll('.oauth-btn').forEach(btn => {
        btn.addEventListener('click', () => startOAuth(btn.dataset.provider, btn));
    });
    showEl(host);
}

function escapeForAttr(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function startOAuth(provider, btn) {
    hideEl(authError);
    authError.classList.remove('auth-info');
    btn.disabled = true;
    // Back to the page they were on, without the query or the hash: Supabase puts its own
    // parameters on the return URL, and a stale ?q= or #section would ride along.
    const redirectTo = window.location.origin + window.location.pathname;
    const { error } = await supabaseClient.auth.signInWithOAuth({ provider, options: { redirectTo } });
    if (error) {
        authError.textContent = error.message;
        showEl(authError);
        btn.disabled = false;
    }
    // Usually nothing is left to do: signInWithOAuth builds the URL and sends the browser to the
    // provider itself, so this function does not come back. That also means a MISCONFIGURED
    // provider -- listed in supabase-config.js but not enabled in the dashboard -- does not fail
    // here. It fails after the round trip and lands back with ?error= on the URL, which is what
    // showOAuthReturnError below is for.
}

// A failed provider round trip returns to this page with the reason on the URL and nothing on
// the screen, which reads as "the button did nothing". Supabase uses the query string for the
// PKCE flow and the hash for the implicit one, so both are checked.
function showOAuthReturnError() {
    if (!authError) return;
    const q = new URLSearchParams(window.location.search);
    const h = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const desc = q.get('error_description') || h.get('error_description')
        || q.get('error') || h.get('error');
    if (!desc) return;

    // Clear it off the URL first, so a refresh does not show it again.
    const clean = window.location.origin + window.location.pathname;
    try { window.history.replaceState({}, '', clean); } catch (e) { /* non-fatal */ }

    authError.textContent = decodeURIComponent(String(desc).replace(/\+/g, ' '));
    authError.classList.remove('auth-info');
    openAuthModal();
    showEl(authError);
}

function openAuthModal() {
    setAuthMode('login');
    authForm.reset();
    renderOAuthRow();
    showEl(authModal);
}
window.openAuthModal = openAuthModal;

function closeAuthModal() {
    hideEl(authModal);
}

showOAuthReturnError();

document.getElementById('auth-login-btn').addEventListener('click', openAuthModal);
document.getElementById('auth-modal-close').addEventListener('click', closeAuthModal);
authModal.addEventListener('click', (e) => {
    if (e.target === authModal) closeAuthModal();
});
authModeToggle.addEventListener('click', () => setAuthMode(authMode === 'login' ? 'signup' : 'login'));

authForgotBtn.addEventListener('click', async () => {
    const email = document.getElementById('auth-email').value.trim();
    hideEl(authError);
    authError.classList.remove('auth-info');
    if (!email) {
        authError.textContent = tr('auth.enterEmailFirst', 'Enter your email above first, then click "Forgot password?" again.');
        showEl(authError);
        return;
    }
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: new URL('reset-password.html', window.location.href).toString(),
    });
    authError.textContent = error
        ? error.message
        : tr('auth.resetLinkSent', 'If that email has an account, a password reset link is on its way.');
    authError.classList.toggle('auth-info', !error);
    showEl(authError);
});

authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;
    hideEl(authError);
    authError.classList.remove('auth-info');

    const { data, error } = authMode === 'login'
        ? await supabaseClient.auth.signInWithPassword({ email, password })
        : await supabaseClient.auth.signUp({ email, password });

    if (error) {
        authError.textContent = error.message;
        showEl(authError);
        return;
    }

    // If email confirmation is required, signUp succeeds but returns no session yet.
    if (authMode === 'signup' && !data.session) {
        authError.textContent = tr('auth.checkEmailToConfirm', 'Check your email to confirm your account, then log in.');
        authError.classList.add('auth-info');
        showEl(authError);
        setAuthMode('login');
        return;
    }

    // An account with two-step verification is signed in only to the first level by the password;
    // the code from its authenticator app is what lets its data be read (migration 013).
    if (await needsSecondStep()) { showMfaStep(); return; }
    closeAuthModal();
});

// ---------------------------------------------------------------------------
// Two-step verification (2026-11-19): Supabase's built-in TOTP. Settings turns it on; here, after
// the password or after a provider sign-in, an account that has it is asked for the code. Until it
// is entered the session is at assurance level aal1, and migration 013's restrictive policies hand
// that session none of the account's data -- which is what makes the second step real.
// ---------------------------------------------------------------------------
const authMfaForm = document.getElementById('auth-mfa-form');
async function needsSecondStep() {
    try {
        const { data, error } = await supabaseClient.auth.mfa.getAuthenticatorAssuranceLevel();
        return !error && data && data.nextLevel === 'aal2' && data.currentLevel !== 'aal2';
    } catch (e) { return false; }   // no client, or an old library: no second step to ask for
}
function showMfaStep() {
    if (!authMfaForm) return;
    [authForm, document.getElementById('auth-oauth'), authModeToggle].forEach(el => el && el.classList.add('hidden'));
    authMfaForm.classList.remove('hidden');
    hideEl(document.getElementById('auth-mfa-error'));
    // by key, not by text: i18n.js rewrites every data-i18n element on a language change
    const title = document.getElementById('auth-modal-title');
    title.setAttribute('data-i18n', 'auth.mfaTitle');
    title.textContent = tr('auth.mfaTitle', 'Two-step verification');
    if (authModal.classList.contains('hidden')) showEl(authModal);
    const code = document.getElementById('auth-mfa-code'); code.value = ''; code.focus();
}
function hideMfaStep() {
    if (!authMfaForm) return;
    authMfaForm.classList.add('hidden');
    document.getElementById('auth-modal-title').setAttribute('data-i18n', 'auth.logIn');
    authForm.classList.remove('hidden');
    authModeToggle.classList.remove('hidden');
    setAuthMode(authMode);
}
if (authMfaForm) {
    authMfaForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const err = document.getElementById('auth-mfa-error');
        const code = document.getElementById('auth-mfa-code').value.replace(/\D/g, '');
        hideEl(err);
        try {
            const { data: factors } = await supabaseClient.auth.mfa.listFactors();
            const factor = factors && (factors.totp || []).find(x => x.status === 'verified');
            if (!factor) throw new Error('no factor');
            const { data: ch, error: chErr } = await supabaseClient.auth.mfa.challenge({ factorId: factor.id });
            if (chErr) throw chErr;
            const { error: vErr } = await supabaseClient.auth.mfa.verify({ factorId: factor.id, challengeId: ch.id, code });
            if (vErr) throw vErr;
        } catch (ex) {
            err.textContent = tr('auth.mfaWrong', 'That code did not work. Check the app and try the newest code.');
            showEl(err);
            return;
        }
        hideMfaStep();
        closeAuthModal();
    });
    document.getElementById('auth-mfa-cancel').addEventListener('click', async () => {
        await supabaseClient.auth.signOut();
        hideMfaStep();
    });
}
window.khanjpNeedsSecondStep = needsSecondStep;

document.getElementById('auth-logout-btn').addEventListener('click', async () => {
    await supabaseClient.auth.signOut();
});

// ---------------------------------------------------------------------------
// Settings controls: furigana, Darker, the tours reset, delete account and reset progress.
// They lived in a Settings pop-up until 2026-11-19, then on settings.html; since 2026-11-29 the
// same markup is ALSO inserted into any page by the Settings pop-up (settings-popup.js). So each
// control is looked up when it is wired, not once at load, and wireSettingsControls() runs now
// (settings.html) and again from the pop-up after it inserts the markup. wireOnce() keeps a
// second call from binding a control twice. On a page with neither, every block finds nothing.
// ---------------------------------------------------------------------------
const byId = (id) => document.getElementById(id);
function wireOnce(el) {
    if (!el || el.dataset.wired) return false;
    el.dataset.wired = '1';
    return true;
}

function resetAccountDeleteUI() {
    const start = byId('account-delete-start-btn');
    if (!start) return;
    hideEl(byId('account-delete-confirm'));
    hideEl(byId('account-delete-status'));
    byId('account-delete-input').value = '';
    byId('account-delete-confirm-btn').disabled = true;
    showEl(start);
}

// Furigana style. reading-style.js owns the preference and the transliteration; this is the
// control, and it re-renders itself on a language change like every other label here.
function renderReadingStyle() {
    if (!window.getReadingStyle) return;
    const mode = window.getReadingStyle();
    document.querySelectorAll('[data-reading-style]').forEach(btn => {
        const on = btn.dataset.readingStyle === mode;
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
}
function wireReadingStyle() {
    document.querySelectorAll('[data-reading-style]').forEach(btn => {
        if (!wireOnce(btn)) return;
        btn.addEventListener('click', () => {
            window.setReadingStyle(btn.dataset.readingStyle);
            renderReadingStyle();
        });
    });
    renderReadingStyle();
}

// Darker theme. display-prefs.js owns the preference and applied it before the first paint;
// this is only the control that flips it.
function renderDarkerToggle() {
    const btn = byId('darker-toggle-btn');
    if (!btn) return;
    const on = window.getDarkerTheme && window.getDarkerTheme();
    btn.textContent = on ? tr('account.darkerOn', 'On') : tr('account.darkerOff', 'Off');
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.classList.toggle('is-on', !!on);
}
function wireDarkerToggle() {
    const btn = byId('darker-toggle-btn');
    if (!wireOnce(btn)) return;
    renderDarkerToggle();
    btn.addEventListener('click', () => {
        window.setDarkerTheme(!window.getDarkerTheme());
        renderDarkerToggle();
    });
}
document.addEventListener('sitelangchange', renderDarkerToggle);

// Light / dark, in the masthead beside the language switch. display-prefs.js owns the preference
// and applied it before the first paint; this is only the control. One button cycling three states
// -- follow the device, light, dark -- rather than two controls, because "follow the device" has to
// be reachable again once someone has pinned a theme.
const themeSwitchBtn = document.getElementById('theme-switch');
function renderThemeSwitch() {
    if (!themeSwitchBtn || !window.getTheme) return;
    const chosen = window.getTheme();                 // null = following the device
    const effective = window.getEffectiveTheme();
    // about.html carries this switch but loads no i18n, so the fallback has to be presentable
    // on its own rather than the raw 'light' / 'dark' key suffix.
    const name = tr(chosen ? 'theme.' + chosen : 'theme.auto',
        chosen ? chosen.charAt(0).toUpperCase() + chosen.slice(1) : 'Auto');
    // The visible label was removed from the chrome; the name still feeds the aria-label below,
    // and this stays guarded so a page that keeps its own label span still gets one.
    const themeLabelEl = themeSwitchBtn.querySelector('.theme-switch-label');
    if (themeLabelEl) themeLabelEl.textContent = name;
    // the icon shows what you are looking at; half-filled when it is the device's call
    themeSwitchBtn.querySelector('.theme-switch-icon').textContent = chosen ? (effective === 'dark' ? '☾' : '☀') : '◐';
    const label = (window.tf ? window.tf('theme.switchLabel', { mode: name }) : 'Appearance: ' + name);
    themeSwitchBtn.setAttribute('aria-label', label);
    themeSwitchBtn.setAttribute('title', label);
}
if (themeSwitchBtn) {
    renderThemeSwitch();
    themeSwitchBtn.addEventListener('click', () => {
        const order = [null, 'light', 'dark'];
        const next = order[(order.indexOf(window.getTheme()) + 1) % order.length];
        window.setTheme(next);
        renderThemeSwitch();
    });
    document.addEventListener('sitelangchange', renderThemeSwitch);
    document.addEventListener('themechange', renderThemeSwitch);
}

// Clears every khanjp-tour-* flag, so the first-visit walkthroughs and the shared notation key
// are all offered again. Local to this browser, like the flags themselves.
function wireTutorialReset() {
    const btn = byId('tutorial-reset-btn');
    if (!wireOnce(btn)) return;
    btn.addEventListener('click', () => {
        try {
            Object.keys(localStorage)
                .filter(k => k.startsWith('khanjp-tour-'))
                .forEach(k => localStorage.removeItem(k));
        } catch (e) { /* private mode */ }
        btn.textContent = tr('account.tutorialsDone', 'They will show again');
        btn.disabled = true;
    });
}

function wireAccountDelete() {
    const start = byId('account-delete-start-btn');
    if (!wireOnce(start)) return;
    const row = byId('account-delete-confirm');
    const input = byId('account-delete-input');
    const confirmBtn = byId('account-delete-confirm-btn');
    const status = byId('account-delete-status');
    start.addEventListener('click', () => {
        hideEl(start);
        showEl(row);
        input.focus();
    });
    input.addEventListener('input', () => {
        confirmBtn.disabled = input.value.trim() !== 'DELETE';
    });
    confirmBtn.addEventListener('click', async () => {
        confirmBtn.disabled = true;
        confirmBtn.textContent = tr('account.deleting', 'Deleting…');
        const { error } = await supabaseClient.rpc('delete_own_account');
        if (error) {
            status.textContent = tr('account.deleteFailed', "Couldn't delete your account — try again later.");
            showEl(status);
            confirmBtn.textContent = tr('account.yesPermanentlyDelete', 'Yes, permanently delete my account');
            confirmBtn.disabled = input.value.trim() !== 'DELETE';
            return;
        }
        await supabaseClient.auth.signOut();
        window.location.href = 'index.html';
    });
}

// ---------------------------------------------------------------------------
// Reset study progress — everything the dashboard and the level grids show,
// without touching the account itself.
//
// The work happens in one server call (reset_own_progress, migration 005) so a
// failure cannot leave someone with their Word Match times cleared and their
// word_stats intact. There is no client-side fallback: if the migration has not
// been run, this says so and changes nothing, which is better than a reset that
// half-works.
//
// Confirmation is two clicks rather than typing a word. Typing DELETE is right
// for destroying an account, which cannot be rebuilt; study progress can be
// earned again, and a wall in front of it would be theatre.
// ---------------------------------------------------------------------------
function resetProgressUI() {
    const start = byId('progress-reset-start-btn');
    if (!start) return;
    hideEl(byId('progress-reset-confirm'));
    hideEl(byId('progress-reset-status'));
    showEl(start);
    const confirmBtn = byId('progress-reset-confirm-btn');
    confirmBtn.disabled = false;
    confirmBtn.textContent = tr('account.resetConfirmYes', 'Yes, clear my progress');
}

function wireProgressReset() {
    const start = byId('progress-reset-start-btn');
    if (!wireOnce(start)) return;
    const row = byId('progress-reset-confirm');
    const confirmBtn = byId('progress-reset-confirm-btn');
    const status = byId('progress-reset-status');
    start.addEventListener('click', () => {
        hideEl(start);
        showEl(row);
        confirmBtn.focus();
    });
    byId('progress-reset-cancel-btn').addEventListener('click', resetProgressUI);
    confirmBtn.addEventListener('click', async () => {
        confirmBtn.disabled = true;
        confirmBtn.textContent = tr('account.resetting', 'Clearing…');
        const { error } = await supabaseClient.rpc('reset_own_progress');
        if (error) {
            status.textContent = tr('account.resetFailed',
                "Couldn't clear your progress — try again later.");
            showEl(status);
            confirmBtn.textContent = tr('account.resetConfirmYes', 'Yes, clear my progress');
            confirmBtn.disabled = false;
            return;
        }
        // Progress this device would upload again on its next visit has to go with the account's
        // copy: the signed-out attempt buffer, and Phonetics Family's seen set, which is merged UP
        // into the account on every load and so used to bring a reset straight back. Kana Origins
        // needs nothing here -- the reset stamps its row, and the page drops a copy older than that.
        try { ['khanjp-word-buffer', 'khanjp-phonetics-seen'].forEach(k => localStorage.removeItem(k)); } catch (e) { /* private mode */ }
        status.textContent = tr('account.resetDone', 'Progress cleared.');
        showEl(status);
        // Reload rather than re-render: every tool keeps its own progress cache in module scope,
        // and a stale grid showing times that no longer exist is worse than a blink.
        setTimeout(() => window.location.reload(), 900);
    });
}

function wireSettingsControls() {
    wireReadingStyle();
    wireDarkerToggle();
    wireTutorialReset();
    wireAccountDelete();
    wireProgressReset();
    // the danger zone shows only for a real session; the pop-up's copy arrives after that call
    const danger = byId('account-danger-zone');
    if (danger) (currentSession ? showEl : hideEl)(danger);
}
wireSettingsControls();
window.khanjpWireSettings = wireSettingsControls;

// ---------------------------------------------------------------------------
// Account menu — the single top-right avatar/icon button that expands into a
// dropdown panel (replaces the old bare Log In button / email-and-Log-Out
// pair that just sat unstyled in the login bar).
// ---------------------------------------------------------------------------
const accountMenu = document.getElementById('account-menu');
const accountMenuTrigger = document.getElementById('account-menu-trigger');
const accountMenuAvatar = document.getElementById('account-menu-avatar');
const accountMenuProfileAvatar = document.getElementById('account-menu-profile-avatar');
const GUEST_AVATAR_HTML = accountMenuAvatar.innerHTML; // the generic person icon, to restore on logout

// restoreFocus is only ever the literal true (from Escape): this is also an event listener, and
// an event object must not count. The other closers open a modal next, which takes focus itself.
function closeAccountMenu(restoreFocus) {
    const focusWasInside = accountMenu.contains(document.activeElement) && document.activeElement !== accountMenuTrigger;
    accountMenu.classList.remove('open');
    accountMenuTrigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus === true && focusWasInside) accountMenuTrigger.focus();
}

accountMenuTrigger.addEventListener('click', () => {
    const nowOpen = !accountMenu.classList.contains('open');
    accountMenu.classList.toggle('open', nowOpen);
    accountMenuTrigger.setAttribute('aria-expanded', String(nowOpen));
    // Focus goes to the panel's first control, so a keyboard user lands where the menu is
    // rather than tabbing through the page to reach it (a11y audit, 2026-11-18).
    // The closed panel is visibility: hidden, and focus() on a hidden element is silently
    // ignored -- measured: one frame after opening it still read hidden. So wait, frame by frame
    // (half a second at most), until the control is really visible.
    if (nowOpen) {
        let frames = 0;
        const focusFirst = () => {
            const panel = document.getElementById('account-menu-panel');
            const first = panel && [...panel.querySelectorAll('a[href], button')].find(el => el.offsetParent !== null);
            if (!first || !accountMenu.classList.contains('open')) return;
            if (getComputedStyle(first).visibility !== 'visible' && frames++ < 30) { requestAnimationFrame(focusFirst); return; }
            first.focus();
        };
        requestAnimationFrame(focusFirst);
    }
});

// Not every page's account menu has a full-viewport scrim (about.html's is a small popover off
// its sidebar rail, not a side drawer) -- the generic outside-click check is the one handler
// that works everywhere; the scrim listener is just a more direct hit target where it exists.
document.getElementById('account-menu-scrim')?.addEventListener('click', closeAccountMenu);
document.getElementById('account-menu-close')?.addEventListener('click', () => closeAccountMenu(true));
document.addEventListener('click', (e) => {
    if (!accountMenu.contains(e.target)) closeAccountMenu();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && accountMenu.classList.contains('open')) closeAccountMenu(true);
});

// Opening the auth modal, a details/settings modal, or logging out should all close the side
// panel first rather than leaving it open behind whatever comes next.
document.getElementById('auth-login-btn').addEventListener('click', closeAccountMenu);
document.getElementById('auth-logout-btn').addEventListener('click', closeAccountMenu);

// Settings in the side menu unfolds its three sections under itself (2026-11-29). The panel is
// tall and mostly empty, so the sections fit there rather than behind another click.
document.querySelectorAll('.acct-set-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        const subs = byId(btn.getAttribute('aria-controls'));
        if (subs) subs.hidden = open;
    });
});

// Every link that names a Settings section -- the side menu's three, the phone tab bar's Settings
// tab -- opens the Settings pop-up there (settings-popup.js, loaded on first use) instead of
// leaving the page. On settings.html itself it just switches the page's tab. A modified click
// (new tab, new window) still follows the link, and so does everything if the pop-up fails.
function openSettings(tab, from) {
    // the side menu is closed (and hidden) by the time Settings closes, so focus returns to its button
    if (from && accountMenu.contains(from)) from = accountMenuTrigger;
    closeAccountMenu();
    if (window.KhanSettings && document.querySelector('main.settings-main')) {
        window.KhanSettings.openTab(tab, true);
        return;
    }
    if (window.khanjpOpenSettings) { window.khanjpOpenSettings(tab, from); return; }
    const s = document.createElement('script');
    s.src = 'settings-popup.js';
    s.onload = () => window.khanjpOpenSettings(tab, from);
    s.onerror = () => { location.href = 'settings.html#' + tab; };
    document.body.appendChild(s);
}
window.khanjpOpenSettingsAt = openSettings;
document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-settings-tab]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openSettings(link.dataset.settingsTab, link);
});

// ---------------------------------------------------------------------------
// Header auth state
// ---------------------------------------------------------------------------
function updateAuthUI(session) {
    currentSession = session;
    sessionKnown = true;
    const anonEl = document.getElementById('auth-anon');
    const authedEl = document.getElementById('auth-authed');
    // Settings is open to visitors without an account, who have no account to delete. The markup
    // ships the danger zone hidden and it is revealed only for a real session, so a destructive
    // control is never what shows if this never runs.
    const dangerEl = document.getElementById('account-danger-zone');

    if (session) {
        hideEl(anonEl);
        showEl(authedEl);
        if (dangerEl) showEl(dangerEl);
        document.getElementById('auth-user-email').textContent = session.user.email;
        // Avatar becomes the first letter of the email, like a typical account-menu avatar,
        // instead of the generic guest icon -- shown both on the trigger button and again in
        // the panel's own profile header.
        const initial = session.user.email.charAt(0).toUpperCase();
        accountMenuAvatar.textContent = initial;
        accountMenuProfileAvatar.textContent = initial;
        paintAvatar(session.user.id);
        refreshAvatar(session.user.id);
        // After "Continue with Google", or a reload half-way through, the code may still be owed.
        if (secondStepAskedFor !== session.access_token) {
            secondStepAskedFor = session.access_token;
            needsSecondStep().then(need => { if (need) showMfaStep(); });
        }
    } else {
        showEl(anonEl);
        hideEl(authedEl);
        if (dangerEl) hideEl(dangerEl);
        // A sign-out with either confirm step half-open would otherwise leave "Yes, permanently
        // delete" or "Yes, clear my progress" waiting behind the next sign-in.
        resetAccountDeleteUI();
        resetProgressUI();
        accountMenuAvatar.innerHTML = GUEST_AVATAR_HTML;
        paintAvatar(null);
    }

    authChangeListeners.forEach(fn => fn(session));
}

// The profile picture (Settings, migration 013) is a small data URL on the account's own
// user_settings row. This device keeps a copy so the bookmark shows it at once on every page; the
// account's copy is fetched behind it and wins. An error (migration not run yet) changes nothing.
const AVATAR_KEY = 'khanjp-avatar';
let secondStepAskedFor = null;
function paintAvatar(uid) {
    let src = null;
    try { const c = JSON.parse(localStorage.getItem(AVATAR_KEY) || 'null'); if (c && uid && c.uid === uid) src = c.src; } catch (e) { /* private mode */ }
    [accountMenuAvatar, accountMenuProfileAvatar].forEach(el => {
        if (!el) return;
        el.classList.toggle('has-pic', !!src);
        el.style.backgroundImage = src ? 'url("' + src.replace(/"/g, '') + '")' : '';
        if (src) el.textContent = '';
    });
    document.dispatchEvent(new CustomEvent('avatarchange', { detail: { src } }));
}
window.khanjpSetAvatar = function (uid, src) {
    try { if (src) localStorage.setItem(AVATAR_KEY, JSON.stringify({ uid, src })); else localStorage.removeItem(AVATAR_KEY); } catch (e) { /* private mode */ }
    if (!src && currentSession) {
        const initial = currentSession.user.email.charAt(0).toUpperCase();
        accountMenuAvatar.textContent = initial; accountMenuProfileAvatar.textContent = initial;
    }
    paintAvatar(uid);
};
async function refreshAvatar(uid) {
    if (!window.supabaseReady) return;
    try {
        const { data, error } = await supabaseClient.from('user_settings').select('avatar').eq('user_id', uid).maybeSingle();
        if (error) return;
        const src = data && data.avatar;
        let have = null; try { have = JSON.parse(localStorage.getItem(AVATAR_KEY) || 'null'); } catch (e) { /* private mode */ }
        if ((have && have.uid === uid ? have.src : null) !== (src || null)) window.khanjpSetAvatar(uid, src || null);
    } catch (e) { /* offline */ }
}

supabaseClient.auth.getSession().then(({ data }) => updateAuthUI(data.session));
supabaseClient.auth.onAuthStateChange((_event, session) => updateAuthUI(session));

// ---------------------------------------------------------------------------
// Settings that follow the account (user_settings, migration 009)
//
// Language, the darker-theme toggle, the reading style and which page tours have been seen live in
// localStorage, so signing in on a second device gave an English site, kana readings and every
// coach mark again. This lives in auth-shared.js because it is the one script every page already
// loads, and because it needs the session anyway.
//
// The rule is simple enough to predict:
//   * the FIRST time a device syncs for an account, the stored settings win -- that is the whole
//     point, a new device inheriting what you already chose;
//   * after that the device's own choices win and are pushed up, so changing the language here does
//     not get undone by what another device saved last week;
//   * tours are a union, never subtracted -- having seen a tour anywhere means having seen it.
// ---------------------------------------------------------------------------
(function () {
    const PREF_KEYS = { lang: 'site-lang', darker: 'khanjp-darker', readingStyle: 'khanjp-reading-style', theme: 'khanjp-theme', volume: 'khanjp-volume' };
    // Settings page sound choices (2026-11-19). Stored as they are, under their own keys.
    // No music since 2026-12-24, so its three keys are no longer synced.
    const AUDIO_KEYS = ['khanjp-volp-game-sfx', 'khanjp-volp-grammar-sfx', 'khanjp-volp-phonetics-sfx', 'khanjp-tts-rate'];
    const TOUR_PREFIX = 'khanjp-tour-';
    const SYNCED_KEY = 'khanjp-settings-account';   // which account this device last synced with
    const PUSH_DELAY = 800;

    let userId = null;
    let applying = false;     // guards the push that each setter's own change event would trigger
    let pushTimer = null;

    const ls = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } };

    function tourKeys() {
        const out = [];
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && k.indexOf(TOUR_PREFIX) === 0 && localStorage.getItem(k) === '1') out.push(k);
            }
        } catch (e) { /* private mode */ }
        return out.sort();
    }

    function localSettings() {
        const s = { tours: tourKeys() };
        Object.keys(PREF_KEYS).forEach(name => {
            const v = ls(PREF_KEYS[name]);
            if (v !== null) s[name] = v;
        });
        const audio = {};
        AUDIO_KEYS.forEach(k => { const v = ls(k); if (v !== null) audio[k] = v; });
        if (Object.keys(audio).length) s.audio = audio;
        return s;
    }

    function applyRemote(remote) {
        if (!remote) return;
        applying = true;
        try {
            if (remote.lang && remote.lang !== ls(PREF_KEYS.lang) && window.setSiteLang) window.setSiteLang(remote.lang);
            if (typeof remote.darker === 'string' && remote.darker !== ls(PREF_KEYS.darker) && window.setDarkerTheme) {
                window.setDarkerTheme(remote.darker === '1');
            }
            if (remote.readingStyle && remote.readingStyle !== ls(PREF_KEYS.readingStyle) && window.setReadingStyle) {
                window.setReadingStyle(remote.readingStyle);
            }
            if (remote.theme && remote.theme !== ls(PREF_KEYS.theme) && window.setTheme) window.setTheme(remote.theme);
        } finally {
            // the setters fire their change events synchronously; let them land before re-arming
            setTimeout(() => { applying = false; }, 0);
        }
        if (remote.audio && typeof remote.audio === 'object') {
            AUDIO_KEYS.forEach(k => { if (typeof remote.audio[k] === 'string') lsSet(k, remote.audio[k]); });
        }
        // tours are merged, not replaced: seen anywhere is seen
        (remote.tours || []).forEach(k => { if (typeof k === 'string' && k.indexOf(TOUR_PREFIX) === 0) lsSet(k, '1'); });
    }

    // Skips a write that would store exactly what was stored last. Without this every page load
    // wrote four times: onAuthChange fires for the restored session and again for the sign-in
    // event, and each one ended with a push.
    let lastPushed = null;

    async function push() {
        if (!userId || !window.supabaseReady) return;
        const settings = localSettings();
        const asJson = JSON.stringify(settings);
        if (asJson === lastPushed) return;
        lastPushed = asJson;
        try {
            await window.supabaseClient.from('user_settings')
                .upsert({ user_id: userId, settings, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
        } catch (e) { lastPushed = null; /* offline; the next change tries again */ }
    }

    function schedulePush() {
        if (applying || !userId) return;
        clearTimeout(pushTimer);
        pushTimer = setTimeout(push, PUSH_DELAY);
    }

    ['sitelangchange', 'displayprefchange', 'readingstylechange', 'themechange', 'audioprefchange'].forEach(evt =>
        document.addEventListener(evt, schedulePush));

    window.onAuthChange(async (session) => {
        if (!session || !window.supabaseReady) { userId = null; return; }
        userId = session.user.id;
        const firstSyncHere = ls(SYNCED_KEY) !== userId;
        let remote = null;
        try {
            const { data, error } = await window.supabaseClient
                .from('user_settings').select('settings').eq('user_id', userId).maybeSingle();
            if (!error && data) remote = data.settings;
        } catch (e) { return; }   // offline: leave this device's own settings alone

        if (firstSyncHere) applyRemote(remote);
        else if (remote && remote.tours) applyRemote({ tours: remote.tours });
        lsSet(SYNCED_KEY, userId);
        push();   // whichever way it went, the server ends up holding the union
    });
})();
