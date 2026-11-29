// The Settings pop-up and the hub moon (2026-11-29).
//
// Side menu: Settings unfolds three section links; one opens the pop-up (settings-popup.js) at
// that section, over the page, without leaving it or repainting it, with the controls from both
// wiring paths live (auth-shared.js's Darker, settings.js's tabs). Escape closes it and focus goes
// back to the bookmark. On settings.html the same links only switch the page's tab.
// Moon: drawn behind the language stamp and the light/dark seal at night on a computer, centred on
// the two within a few pixels and holding both, at several window sizes; absent by day.
module.exports = async function run(page, assert, baseUrl) {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));

    // --- side menu -> pop-up, on a tool page
    await page.goto(baseUrl + '/dictionary.html', { waitUntil: 'networkidle' });
    const bgBefore = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.click('#account-menu-trigger');
    await page.waitForTimeout(300);
    assert.ok(await page.evaluate(() => document.getElementById('acct-set-subs-anon').hidden), 'the sections start folded');
    await page.click('#account-settings-btn-anon');
    assert.strictEqual(await page.getAttribute('#account-settings-btn-anon', 'aria-expanded'), 'true');
    assert.strictEqual(await page.locator('#acct-set-subs-anon a[data-settings-tab]').count(), 3, 'three sections');
    await page.click('#acct-set-subs-anon a[data-settings-tab="audio"]');
    await page.waitForSelector('#settings-modal:not(.hidden)', { timeout: 8000 });
    const st = await page.evaluate(() => ({
        path: location.pathname,
        tab: document.querySelector('#settings-modal .set-tab[aria-selected="true"]').id,
        audio: !document.getElementById('set-audio').hidden,
        menuOpen: document.getElementById('account-menu').classList.contains('open'),
        bg: getComputedStyle(document.body).backgroundColor,
    }));
    assert.strictEqual(st.path, '/dictionary.html', 'the pop-up does not leave the page');
    assert.strictEqual(st.tab, 'set-t-audio', 'it opens at the section that was picked');
    assert.ok(st.audio && !st.menuOpen, 'audio panel showing, side menu closed');
    assert.strictEqual(st.bg, bgBefore, "settings.css must not repaint the page under the pop-up");

    await page.click('#set-t-display');
    const before = await page.getAttribute('#darker-toggle-btn', 'aria-pressed');
    await page.click('#darker-toggle-btn');
    assert.notStrictEqual(await page.getAttribute('#darker-toggle-btn', 'aria-pressed'), before, 'auth-shared.js wired the pop-up copy of Darker');
    await page.click('#darker-toggle-btn');

    await page.keyboard.press('Escape');
    const closed = await page.evaluate(() => ({ hidden: document.getElementById('settings-modal').classList.contains('hidden'), focus: document.activeElement.id }));
    assert.ok(closed.hidden, 'Escape closes it');
    assert.strictEqual(closed.focus, 'account-menu-trigger', 'focus returns to the bookmark');

    // --- settings.html: the links switch the page's own tab
    await page.goto(baseUrl + '/settings.html', { waitUntil: 'networkidle' });
    await page.click('#account-menu-trigger');
    await page.waitForTimeout(300);
    await page.click('#account-settings-btn-anon');
    await page.click('#acct-set-subs-anon a[data-settings-tab="account"]');
    await page.waitForTimeout(300);
    const pg = await page.evaluate(() => ({ tab: document.querySelector('.set-tab[aria-selected="true"]').id,
        pop: !!document.getElementById('settings-modal'), hash: location.hash }));
    assert.deepStrictEqual(pg, { tab: 'set-t-account', pop: false, hash: '#account' }, 'settings.html switches tab in place');

    // --- the moon
    for (const w of [1100, 1280, 1440, 1920]) {
        await page.emulateMedia({ colorScheme: 'dark' });
        await page.setViewportSize({ width: w, height: 860 });
        await page.goto(baseUrl + '/index.html', { waitUntil: 'networkidle' });
        const m = await page.evaluate(() => {
            const cs = getComputedStyle(document.body, '::after');
            const cx = parseFloat(cs.left) + parseFloat(cs.width) / 2, cy = parseFloat(cs.top) + parseFloat(cs.height) / 2;
            const s = document.querySelector('.site-header-wrap .lang-switch:not(.theme-switch)').getBoundingClientRect();
            const t = document.getElementById('theme-switch').getBoundingClientRect();
            const far = Math.max(Math.hypot(s.left - cx, s.top - cy), Math.hypot(s.left - cx, s.bottom - cy), t.right - cx);
            return { content: cs.content, off: cx - (s.left + t.right) / 2, far };
        });
        assert.notStrictEqual(m.content, 'none', w + 'px: the moon is drawn at night');
        assert.ok(Math.abs(m.off) <= 5, w + 'px: the moon is centred on the two buttons (off by ' + m.off.toFixed(1) + 'px)');
        assert.ok(m.far <= 66, w + 'px: both buttons sit inside the 66px moon (far corner ' + m.far.toFixed(1) + 'px)');
    }
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(baseUrl + '/index.html', { waitUntil: 'networkidle' });
    assert.strictEqual(await page.evaluate(() => getComputedStyle(document.body, '::after').content), 'none', 'no moon by day');

    assert.deepStrictEqual(errors, [], 'no page errors');
};
