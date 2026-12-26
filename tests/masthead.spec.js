// The masthead does not move when the fonts arrive (2026-12-25). The fonts swap in after the first
// paint, and the fallback set the wordmark wider, so every page load slid the six tabs 7-12px left.
// style.css gives .site-brand the width the real fonts need, per language and layout. This checks
// both halves of that: the real text fits its box (it fails when brand.role or the fonts change), and
// the tabs sit at the same x with the fonts blocked as with them loaded.
module.exports = async function run(page, assert, baseUrl) {
    const browser = page.context().browser();
    const measure = async (lang, width, fonts) => {
        const ctx = await browser.newContext({ viewport: { width, height: 800 } });
        await ctx.addInitScript(l => { localStorage.setItem('khanjp-welcome', 'done'); localStorage.setItem('site-lang', l); }, lang);
        await ctx.route(/supabase\.co/, r => r.abort());
        if (!fonts) await ctx.route(/\.woff2$/, r => r.abort());
        const p = await ctx.newPage();
        await p.goto(baseUrl + '/game.html', { waitUntil: 'load' });
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(300);
        const r = await p.evaluate(() => {
            const brand = document.querySelector('.site-brand'), text = brand.querySelector('.brand-text');
            const b = brand.getBoundingClientRect(), t = text.getBoundingClientRect();
            const pad = parseFloat(getComputedStyle(brand).paddingRight);
            // the widest line inside the text block, not the block (min-width: 0 lets it be narrower)
            const lines = [...text.children].filter(e => getComputedStyle(e).display !== 'none').map(e => e.scrollWidth);
            return { lang: document.documentElement.lang, nav: document.getElementById('site-nav').getBoundingClientRect().left,
                room: b.right - pad - t.left, need: Math.max(...lines) };
        });
        await ctx.close();
        return r;
    };
    for (const lang of ['mn', 'en']) {
        for (const width of [1440, 1100]) {
            const real = await measure(lang, width, true);
            const fallback = await measure(lang, width, false);
            assert.strictEqual(real.lang, lang, `page language should be ${lang}`);
            assert.ok(real.need <= real.room + 0.5,
                `${lang} ${width}px: the wordmark needs ${real.need}px and has ${real.room.toFixed(1)}px: re-measure .site-brand's width in style.css`);
            assert.ok(Math.abs(real.nav - fallback.nav) < 0.5,
                `${lang} ${width}px: the tabs moved with the fonts (x ${fallback.nav} with the fallback, ${real.nav} with the real fonts)`);
        }
    }
    // The scrollbar's room is kept (2026-12-26): Kana Origins opened with no scrollbar and then got
    // one, so the tabs and the controls jumped 15px right and back on a Windows desktop.
    for (const pg of ['index', 'origins', 'game', 'phonetics', 'grammar', 'reading', 'dictionary', 'credits', 'privacy']) {
        await page.goto(baseUrl + '/' + pg + '.html', { waitUntil: 'domcontentloaded' });
        const g = await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarGutter);
        assert.strictEqual(g, 'stable', pg + '.html: html needs scrollbar-gutter: stable (style.css)');
        // The first frame waits for the whole masthead (2026-12-26): Chrome drew a new page with four of six
        // tabs parsed, the bar stretched and up to 120px to the right, then snapped back.
        const held = await page.evaluate(() => !!document.querySelector('head link[rel=expect][blocking=render][href="#masthead-end"]') && !!document.getElementById('masthead-end'));
        assert.ok(held, pg + '.html: needs the head link rel=expect to #masthead-end and the marker from _chrome.html');
    }
    console.log('      masthead: the tabs stay put while the fonts load, and the wordmark fits, in both languages at both layouts');
};
