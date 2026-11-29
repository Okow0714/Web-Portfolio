// The account menu and auth modals: the contract, the signed-out state, and the open/close paths.
//
// NOTHING HERE SUBMITS A FORM. supabase-config.js points at the live project, so a spec that
// clicked "Log in" with a made-up address would be issuing real auth requests against production
// on every CI run, and a sign-up would create real rows in a real database. Everything below stops
// at the UI, which is where the bugs have actually been.
//
// Why these assertions: auth-shared.js wires a fixed set of ids and relies on their nesting --
// #auth-anon and #auth-authed inside #account-menu-panel in particular. CLAUDE.md calls them
// load-bearing and asks that they not be renamed or re-nested without updating that file, and
// until now nothing enforced it. A rename would break sign-in on thirteen pages silently, because
// auth-shared.js guards its lookups and degrades rather than throwing.
//
// about.html is included on purpose: it carries no shared chrome and mirrors this same contract by
// hand, so it is the copy most likely to drift.

// Every id auth-shared.js depends on, per the account-menu section of CLAUDE.md.
const CONTRACT = [
    'account-menu', 'account-menu-trigger', 'account-menu-panel',
    'auth-anon', 'auth-authed', 'account-menu-profile-avatar',
    'auth-login-btn', 'auth-logout-btn', 'auth-user-email',
    'account-settings-btn',
    'auth-modal',
];

// Deliberately NOT in CONTRACT. auth-shared.js reaches the scrim through optional chaining --
//   document.getElementById('account-menu-scrim')?.addEventListener(...)
// -- which is the code saying out loud that it may be absent. about.html is the case that proves
// it: its account menu is a compact popover in the index rail, not a full-height drawer, so there
// is no backdrop for a scrim to be, and the outside-click handler closes it instead.
// Listing it as required failed about.html on the first run, which was this spec being wrong
// rather than the page.
const OPTIONAL = ['account-menu-scrim'];

module.exports = async function run(page, assert, BASE_URL) {

    // ---------------------------------------------------------------- the id contract
    for (const pageName of ['index.html', 'about.html']) {
        await page.goto(`${BASE_URL}/${pageName}`, { waitUntil: 'load' });
        await page.waitForTimeout(1200);

        const found = await page.evaluate(ids => {
            const out = {};
            for (const id of ids) out[id] = !!document.getElementById(id);
            // the nesting auth-shared.js assumes
            const panel = document.getElementById('account-menu-panel');
            out.__anonInPanel = !!(panel && panel.querySelector('#auth-anon'));
            out.__authedInPanel = !!(panel && panel.querySelector('#auth-authed'));
            return out;
        }, CONTRACT);

        const missing = CONTRACT.filter(id => !found[id]);
        assert.strictEqual(missing.length, 0,
            `${pageName}: auth-shared.js depends on these ids and they are gone: ${missing.join(', ')}`);
        assert.ok(found.__anonInPanel, `${pageName}: #auth-anon must be inside #account-menu-panel`);
        assert.ok(found.__authedInPanel, `${pageName}: #auth-authed must be inside #account-menu-panel`);

        // The scrim is optional in auth-shared.js, but it is not optional on a page that uses the
        // full-height drawer -- without a backdrop the drawer opens over the page with nothing to
        // dim or click away. So it is required everywhere EXCEPT about.html's compact popover.
        const scrim = await page.evaluate(() => !!document.getElementById('account-menu-scrim'));
        if (pageName === 'about.html') {
            assert.ok(!scrim, 'about.html uses a popover, not a drawer — a scrim there would be dead markup');
        } else {
            assert.ok(scrim, `${pageName}: the drawer needs #account-menu-scrim as its backdrop`);
        }
    }

    // ---------------------------------------------------------------- signed-out state
    await page.goto(`${BASE_URL}/index.html`, { waitUntil: 'load' });
    await page.waitForTimeout(1400);

    const state = await page.evaluate(() => {
        const vis = el => !!el && !el.classList.contains('hidden') && el.getBoundingClientRect().height > 0;
        return {
            anon: vis(document.getElementById('auth-anon')),
            authed: vis(document.getElementById('auth-authed')),
            supabaseReady: window.supabaseReady,
        };
    });
    // A fresh context has no session, so the anonymous half is the one that should show. If both
    // showed, or the signed-in half did, the panel is lying about who you are.
    assert.ok(state.anon, 'signed out: #auth-anon should be visible before the panel even opens');
    assert.ok(!state.authed, 'signed out: #auth-authed must not be visible');

    // ---------------------------------------------------------------- panel opens
    await page.click('#account-menu-trigger');
    await page.waitForTimeout(500);
    const panelOpen = await page.evaluate(() => {
        const p = document.getElementById('account-menu-panel');
        const r = p.getBoundingClientRect();
        // the panel is parked off the right edge when closed
        return r.left < window.innerWidth - 1 && r.width > 0;
    });
    assert.ok(panelOpen, 'clicking #account-menu-trigger should slide the account panel into view');

    // ---------------------------------------------------------------- auth modal
    await page.click('#auth-login-btn');
    await page.waitForTimeout(500);

    const modal = await page.evaluate(() => {
        const m = document.getElementById('auth-modal');
        const open = !m.classList.contains('hidden');
        const email = m.querySelector('input[type=email]');
        const pass = m.querySelector('input[type=password]');
        return {
            open,
            hasEmail: !!email, hasPassword: !!pass,
            emailFocusable: !!email && !email.disabled && !email.readOnly,
            submitCount: m.querySelectorAll('button[type=submit], .auth-btn').length,
        };
    });
    assert.ok(modal.open, '#auth-modal should open from #auth-login-btn');
    assert.ok(modal.hasEmail, 'auth modal needs an email input');
    assert.ok(modal.hasPassword, 'auth modal needs a password input');
    assert.ok(modal.emailFocusable, 'the email input should be editable');
    assert.ok(modal.submitCount > 0, 'auth modal needs a submit control');

    // Typing must work and the value must be readable back -- never submitted.
    await page.fill('#auth-modal input[type=email]', 'spec@example.invalid');
    await page.fill('#auth-modal input[type=password]', 'not-a-real-password');
    const typed = await page.evaluate(() => ({
        email: document.querySelector('#auth-modal input[type=email]').value,
        pass: document.querySelector('#auth-modal input[type=password]').value,
    }));
    assert.strictEqual(typed.email, 'spec@example.invalid', 'email input should accept typing');
    assert.strictEqual(typed.pass, 'not-a-real-password', 'password input should accept typing');

    // ---------------------------------------------------------------- login <-> sign-up toggle
    const toggle = await page.$('#auth-mode-toggle');
    if (toggle) {
        const before = await page.evaluate(() => document.querySelector('#auth-modal h2, #auth-modal h3').textContent.trim());
        await toggle.click();
        await page.waitForTimeout(400);
        const after = await page.evaluate(() => document.querySelector('#auth-modal h2, #auth-modal h3').textContent.trim());
        assert.notStrictEqual(after, before,
            'the auth mode toggle should switch the modal between logging in and signing up');
    }

    // ---------------------------------------------------------------- focus containment
    // A dialog has to take focus and keep it. This used to fail completely: opening the modal left
    // focus on #auth-login-btn -- the button behind the overlay -- so the first Tab went straight
    // into the account panel underneath, and a keyboard user had a login box they could not reach.
    const focusOnOpen = await page.evaluate(() => {
        const m = document.getElementById('auth-modal');
        return m.contains(document.activeElement);
    });
    assert.ok(focusOnOpen, 'opening the auth modal must move focus into it, not leave it on the opener');

    let escapedAt = 0;
    for (let i = 1; i <= 12 && !escapedAt; i++) {
        await page.keyboard.press('Tab');
        const inside = await page.evaluate(() =>
            document.getElementById('auth-modal').contains(document.activeElement));
        if (!inside) escapedAt = i;
    }
    assert.strictEqual(escapedAt, 0,
        `Tab escaped the open auth modal on press #${escapedAt} — focus must cycle within a dialog`);

    // ---------------------------------------------------------------- Escape closes it
    // Asserted on its own, NOT as "Escape or the close button". The earlier version of this spec
    // accepted either, so it passed while Escape did nothing at all and the close button carried
    // it. An assertion with an OR in it is an assertion that half of it is untested.
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    const closed = await page.evaluate(() => document.getElementById('auth-modal').classList.contains('hidden'));
    assert.ok(closed, 'Escape must close the auth modal');

    // ---------------------------------------------------------------- settings, signed out
    await page.goto(`${BASE_URL}/index.html`, { waitUntil: 'load' });
    await page.waitForTimeout(1200);
    await page.click('#account-menu-trigger');
    await page.waitForTimeout(400);
    // Since 2026-11-29 Settings unfolds its sections in the side menu and opens as a pop-up over the
    // page (settings.html stays as a page too; tests/settings-popup.spec.js covers both). It is
    // offered signed out on purpose: two of its three tabs need no account.
    await page.click('#account-settings-btn-anon');
    await page.click('#acct-set-subs-anon a[data-settings-tab="display"]');
    await page.waitForSelector('#settings-modal:not(.hidden)', { timeout: 8000 });
    await page.waitForTimeout(300);
    const settings = await page.evaluate(() => ({
        tabs: document.querySelectorAll('#settings-modal [role="tab"]').length,
        open: !document.getElementById('set-display').hidden,
        controls: document.getElementById('set-display').querySelectorAll('button, input, select').length,
        accountAsks: !document.getElementById('set-signedout').hidden,
    }));
    assert.strictEqual(settings.tabs, 3, 'the settings page should have three tabs');
    assert.ok(settings.open && settings.controls > 0, 'the first tab should be open and hold controls');
    assert.ok(settings.accountAsks, 'signed out, the account tab should ask the visitor to log in');
};
