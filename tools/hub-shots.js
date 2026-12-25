// Retakes images/hub/<tool>.jpg: each tool as it looks on a phone, in Mongolian, by day. They are
// the picture in the tool's full-screen description on a phone (welcome.js).
// Serve the site on :8123 first, then: node tools/hub-shots.js [origins game ...]
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', 'images', 'hub');
const W = ms => new Promise(r => setTimeout(r, ms));
// The crop centred on everything matching sel (a board of tiles), or starting just above sel:
// measured, so a layout change cannot leave half a line of text along an edge.
const centreOn = (p, sel) => p.evaluate(s => {
    const r = [...document.querySelectorAll(s)].map(e => e.getBoundingClientRect());
    const top = Math.min(...r.map(b => b.top)), bottom = Math.max(...r.map(b => b.bottom));
    return Math.round(scrollY + (top + bottom) / 2 - 170);
}, sel);
const topOf = (p, sel, pad) => p.evaluate(([s, d]) => Math.round(scrollY + document.querySelector(s).getBoundingClientRect().top - d), [sel, pad]);
// [file, address, top of the 390x340 crop in page px (or a function of the page that measures it),
//  what to tap first]
const SHOTS = {
    origins: ['origins-timeline', 'origins.html#h', 140, async () => {}],
    game: ['game-match', 'game.html', p => centreOn(p, '.mem-tile'), async p => {
        await p.tap('#gate-tiers .hexnode'); await W(1700); await p.tap('#gate-field .hexnode'); await W(900); await p.tap('#mode-start-btn'); await W(2400); await p.addStyleTag({ content: '.hand-track { visibility: hidden; }' });
    }],
    phonetics: ['phonetics-tree', 'phonetics.html?level=N5', 365, async p => { await p.tap('#phonetics-field .tile'); await W(1500); }],
    grammar: ['grammar-swap', 'grammar.html', p => topOf(p, '.gc-sentence-card', 14), async p => {
        await W(1600); await p.tap('.gc-gate-tri.gc-band-n4'); await W(1700); await p.tap('.gc-tri-slot:nth-child(2) .gc-tri'); await W(500);
        await p.tap('.gc-rec-cta'); await W(900); await p.tap('#gc-start-modal-btn'); await W(1300);
    }],
    reading: ['reading-enter', 'reading.html?text=foundation-l1-1', 200, async () => {}],
    dictionary: ['dictionary-search', 'dictionary.html?q=' + encodeURIComponent('ус'), 438, async () => {}],
};
(async () => {
    const browser = await chromium.launch();
    const only = process.argv.slice(2);
    for (let [id, [file, url, y, go]] of Object.entries(SHOTS)) {
        if (only.length && !only.includes(id)) continue;
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'light' });
        await ctx.addInitScript(() => {
            localStorage.setItem('site-lang', 'mn');
            const g = Storage.prototype.getItem;
            Storage.prototype.getItem = function (k) { return String(k).startsWith('khanjp-tour-') ? '1' : g.call(this, k); };
        });
        const p = await ctx.newPage();
        await p.goto('http://localhost:8123/' + url, { waitUntil: 'networkidle' });
        await W(1200);
        await go(p);
        if (typeof y === 'function') y = await y(p);
        await p.screenshot({ path: path.join(OUT, file + '.jpg'), type: 'jpeg', quality: 72, clip: { x: 0, y, width: 390, height: 340 } });
        await ctx.close();
    }
    await browser.close();
})();
