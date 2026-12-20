// The first visit (welcome.js, 2026-12-20): a new visitor to the home page starts on the chooser
// (look, then a point on Study Path), and the home page opens set up for that level. A new visitor
// to a tool page stays there and is asked once, in a small card. On a phone a level or a tool opens
// as a full-screen description that the phone's own Back button closes.
module.exports = async function run(page, assert, baseUrl) {
    const browser = page.context().browser();
    const errors = [];
    async function visitor(opts = {}, local = {}) {
        const ctx = await browser.newContext(Object.assign({ viewport: { width: 1400, height: 900 }, reducedMotion: 'reduce' }, opts));
        await ctx.route(/supabase\.co/, r => r.abort());
        await ctx.addInitScript(local => {
            if (sessionStorage.getItem('planted')) return;
            sessionStorage.setItem('planted', '1');
            for (const [k, v] of Object.entries(local)) localStorage.setItem(k, v);
        }, local);
        const p = await ctx.newPage();
        p.on('pageerror', e => errors.push(e.message));
        return p;
    }
    const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
    const at = p => p.evaluate(() => location.pathname.split('/').pop() + location.search);
    const desk = p => p.locator('.desk-blk').evaluateAll(l => l.map(b => b.dataset.bid));
    const saved = (p, k) => p.evaluate(k => localStorage.getItem(k), k);
    const atHome = p => p.waitForURL(u => /\/(index\.html)?$/.test(u.pathname));

    // ---- computer: look, level, home page ----
    let p = await visitor();
    await p.goto(baseUrl + '/index.html');
    await p.waitForSelector('.wl-look');
    assert.strictEqual(await at(p), 'path.html?start', 'a new visitor to the home page starts on the chooser');
    assert(!await p.locator('.path-essay').isVisible(), 'the map underneath is not shown');
    await p.click('[data-look-pick="glass"]');
    assert.strictEqual(await p.getAttribute('html', 'data-look'), 'glass', 'the look changes as it is pressed');
    await p.click('[data-wl="next"]');
    await p.waitForSelector('.wl-level');
    assert.strictEqual(await p.locator('[data-wl="finish"]').count(), 0, 'nothing is set up before a level is picked');
    await p.click('.wl .path-stop[data-stop="2"]');
    assert.strictEqual(await p.locator('.wl-chips li').count(), 4);
    // The browser's Back goes to the look, and forward again by the button.
    await p.goBack();
    await p.waitForSelector('.wl-look');
    await p.click('[data-wl="next"]');
    await p.click('[data-wl="finish"]');
    await atHome(p);
    await p.waitForSelector('[data-bid="stage"]');
    assert.deepStrictEqual(await desk(p), ['stage', 'recent', 't-game', 't-grammar', 't-reading', 't-dictionary', 't-origins', 't-phonetics', 'progress']);
    assert.strictEqual(await saved(p, 'khanjp-stage'), '2');
    assert.strictEqual(await p.locator('.desk-rows a').count(), 4);
    assert(/N4/.test(await p.textContent('.desk-stage-name')));
    // Study Path is for the first visit alone: nothing on the home page leads back to its map.
    const toMap = p => p.locator('a[href^="path"]:not([href="path.html?start=level"])').count();
    assert.strictEqual(await toMap(p), 0);
    await p.reload();
    await p.waitForSelector('[data-bid="stage"]');
    assert.strictEqual(await at(p), 'index.html', 'the second visit opens the home page itself');
    // Choosing again from the Customize menu; a desk of the visitor's own is kept.
    await p.click('[data-bid="t-origins"] .desk-x', { force: true });
    await p.click('#desk-cust');
    await p.click('#desk-menu a');
    await p.waitForSelector('.wl-level');
    assert.strictEqual(await p.getAttribute('.wl .path-stop[data-stop="2"]', 'aria-pressed'), 'true');
    await p.click('.wl .path-stop[data-stop="5"]');
    await p.click('[data-wl="finish"]');
    await atHome(p);
    await p.waitForSelector('[data-bid="stage"]');
    assert(/N1/.test(await p.textContent('.desk-stage-name')));
    assert(!(await desk(p)).includes('t-origins'), 'a block the visitor removed stays removed');
    await p.click('#desk-cust');
    await p.click('#desk-reset');
    assert.deepStrictEqual((await desk(p)).slice(0, 2), ['stage', 'weak']);
    assert.strictEqual(await saved(p, 'khanjp-desk'), null, 'Reset goes back to following the stage');
    await p.context().close();

    // ---- skipping, a returning visitor, a search engine, a sign-in on its way back ----
    p = await visitor();
    await p.goto(baseUrl + '/');
    await p.click('[data-wl="skip"]');
    await atHome(p);
    await p.waitForSelector('[data-bid="t-origins"]');
    assert.strictEqual((await desk(p))[0], 't-origins', 'skipping gives the standard home page');
    await p.context().close();
    for (const [what, opts, local, url] of [
        ['a returning visitor', {}, { 'khanjp-theme': 'dark', 'khanjp-desk': '[{"id":"path","c":2,"r":1},{"id":"t-game","c":1,"r":1}]' }, '/index.html'],
        ['a search engine', { userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' }, {}, '/index.html'],
        ['a sign-in coming back', {}, {}, '/index.html?code=abc'],
    ]) {
        p = await visitor(opts, local);
        await p.goto(baseUrl + url);
        await p.waitForSelector('.desk-blk');
        assert(/^index\.html/.test(await at(p)), what + ' gets the home page itself');
        if (local['khanjp-desk']) assert.deepStrictEqual(await desk(p), ['t-game'], 'a saved Study Path block is dropped');
        await p.context().close();
    }

    // ---- a tool page: straight to it, then the small card ----
    for (const [press, after] of [['.wl-ask-x', 'done'], ['.wl-ask .wl-quiet', 'done'], ['.wl-ask .wl-go', null]]) {
        p = await visitor(PHONE);
        await p.addInitScript(() => {
            const get = Storage.prototype.getItem;
            Storage.prototype.getItem = function (k) { return String(k).startsWith('khanjp-tour-') ? '1' : get.call(this, k); };
        });
        await p.goto(baseUrl + '/dictionary.html?q=%E6%B0%B4');
        assert.strictEqual(await at(p), 'dictionary.html?q=%E6%B0%B4', 'a link to a tool opens that tool');
        assert.strictEqual(await p.locator('.wl-ask').count(), 0, 'the card gives the page a moment first');
        await p.waitForSelector('.wl-ask', { timeout: 12000 });
        await p.click(press);
        if (after) {
            await p.waitForSelector('.wl-ask', { state: 'detached' });
            assert.strictEqual(await saved(p, 'khanjp-welcome'), after);
            assert(/^dictionary/.test(await at(p)));
            await p.goto(baseUrl + '/index.html');
            assert.strictEqual(await at(p), 'index.html', 'someone who said no is not asked again');
        } else {
            await p.waitForSelector('.wl-look');
        }
        await p.context().close();
    }

    // ---- phone: icons that open into a description, closed by Back ----
    p = await visitor(PHONE);
    await p.goto(baseUrl + '/index.html');
    await p.tap('[data-wl="next"]');
    await p.tap('.wl .path-stop[data-stop="1"]');
    await p.waitForSelector('.wl-sheet[data-id="s1"]');
    assert.strictEqual(await p.locator('.wl-list li').count(), 4);
    await p.goBack();
    await p.waitForSelector('.wl-sheet', { state: 'detached' });
    assert(await p.locator('.wl-level').isVisible(), 'Back returns to the levels');
    await p.tap('.wl .path-stop[data-stop="0"]');
    await p.tap('.wl-sheet [data-wl="finish"]');
    await atHome(p);
    await p.waitForSelector('.hub-seal');
    assert.strictEqual(await p.getAttribute('.hub-seal', 'href'), 'origins.html');
    assert.strictEqual(await toMap(p), 0);
    assert.strictEqual(await p.locator('.tabbar .tab').count(), 4);
    await p.tap('.hub-seal[href="game.html"]');
    await p.waitForSelector('.wl-sheet[data-id="game"] .wl-where');
    assert(await p.evaluate(() => document.querySelector('.container').inert), 'the page behind is out of reach');
    await p.reload();
    await p.waitForSelector('.wl-sheet[data-id="game"]');
    await p.goBack();
    await p.waitForSelector('.wl-sheet', { state: 'detached' });
    assert.strictEqual(await at(p), 'index.html');
    assert(!await p.evaluate(() => document.querySelector('.container').inert));
    await p.tap('.hub-seal[href="game.html"]');
    await p.tap('.wl-sheet .wl-go');
    await p.waitForURL(/game\.html/);
    await p.context().close();

    assert.deepStrictEqual(errors, []);
};
