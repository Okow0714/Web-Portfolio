// Stroke order (stroke-draw.js, 2026-11-29): the Dictionary's kanji cards and Kana Origins' desk.
//
// Data first, since nothing at run time notices it drifting: strokes/kNN.json must cover every
// kanji in kanji-index.js that KanjiVG has (鱰 is the one it lacks), each record must be well
// formed and filed in the bucket stroke-draw.js will ask for, and kana-strokes.js must cover
// every kana on the wall. Then the two pages, driven for real: the cards draw, a card opens and
// closes, the Phonetics family part is green, and the desk draws both kana.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const loadConst = (file, name) => new Function(fs.readFileSync(path.join(ROOT, file), 'utf8') + ';return ' + name)();
const KANJIVG_LACKS = ['鱰'];

module.exports = async function run(page, assert, baseUrl) {
    // --- data ---
    const KANJI_INDEX = loadConst('kanji-index.js', 'KANJI_INDEX');
    const files = fs.readdirSync(path.join(ROOT, 'strokes')).filter(f => /^k\d\d\.json$/.test(f)).sort();
    assert.strictEqual(files.length, 32, 'strokes/ should hold k00.json to k31.json');
    const all = {};
    for (const f of files) {
        const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'strokes', f), 'utf8'));
        assert.ok(/KanjiVG/.test(d.license) && /CC BY-SA 3\.0/.test(d.license), f + ' must carry the KanjiVG licence note');
        const n = +f.slice(1, 3);
        for (const [ch, rec] of Object.entries(d.kanji)) {
            assert.strictEqual(ch.codePointAt(0) % 32, n, ch + ' is filed in ' + f + ' but stroke-draw.js looks in k' + String(ch.codePointAt(0) % 32).padStart(2, '0'));
            assert.ok(rec.s.length > 0 && rec.s.length === rec.n.length, ch + ': strokes and stroke numbers must pair up');
            // KanjiVG starts 20 strokes with a relative `m` (頃, 嘘, 慣...): as a path's first
            // command it is absolute anyway, so both cases are valid.
            assert.ok(rec.s.every(p => /^[Mm][\d.,\s-]/.test(p)), ch + ': every stroke must be a path');
            (rec.g || []).forEach(([name, a, b]) => assert.ok(name && a >= 0 && b >= a && b < rec.s.length, ch + ': bad component range ' + name));
            all[ch] = rec;
        }
    }
    const missing = Object.keys(KANJI_INDEX).filter(ch => !all[ch]);
    assert.deepStrictEqual(missing, KANJIVG_LACKS, 'every dictionary kanji except ' + KANJIVG_LACKS.join('') + ' needs stroke data; rerun tools/build-strokes.js');

    // Kana Origins' Category order: every kanji filed under exactly one theme
    const THEMES = loadConst('kanji-themes.js', 'KANJI_THEMES');
    const filed = {};
    for (const [th, s] of Object.entries(THEMES)) for (const ch of s) { assert.ok(!filed[ch], ch + ' is filed under both ' + filed[ch] + ' and ' + th); filed[ch] = th; }
    assert.deepStrictEqual(Object.keys(KANJI_INDEX).filter(ch => !filed[ch]), [], 'every kanji of kanji-index.js needs a theme in kanji-themes.js');
    assert.deepStrictEqual(Object.keys(filed).filter(ch => !KANJI_INDEX[ch]), [], 'kanji-themes.js lists a kanji kanji-index.js does not have');

    const KANA_STROKES = loadConst('kana-strokes.js', 'KANA_STROKES');
    const originsSrc = fs.readFileSync(path.join(ROOT, 'origins.js'), 'utf8');
    const KANA_ROWS = new Function(originsSrc.match(/const KANA_ROWS = \[[\s\S]*?\n\];/)[0] + ';return KANA_ROWS')();
    const wallKana = KANA_ROWS.flatMap(([, cells]) => cells.filter(Boolean).flatMap(c => [c[0], c[1]]));
    const noKana = wallKana.filter(ch => !KANA_STROKES[ch]);
    assert.deepStrictEqual(noKana, [], 'kana-strokes.js is missing wall kana');

    // --- Dictionary ---
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(baseUrl + '/dictionary.html#mnjp', { waitUntil: 'networkidle' });
    await page.fill('#mnjp-search', '申請');
    await page.locator('#mnjp-list .mnjp-entry[data-jp="申請"] .mnjp-entry-main').click();
    await page.waitForSelector('#mnjp-detail .kj-card[data-kanji="請"] .kj-glyph.is-drawn', { timeout: 5000 });
    const glyphs = await page.$$eval('#mnjp-detail .kj-glyph', bs => bs.map(b => ({ drawn: b.classList.contains('is-drawn'), name: b.textContent.trim() })));
    assert.strictEqual(glyphs.length, 2, 'two kanji cards for 申請');
    assert.ok(glyphs.every(g => g.drawn), 'both cards should swap in their drawing');

    const btn = page.locator('#mnjp-detail .kj-card[data-kanji="請"] .kj-glyph');
    await btn.click();
    assert.strictEqual(await btn.getAttribute('aria-expanded'), 'true', 'pressing the glyph opens the drawer');
    assert.strictEqual(await page.locator('#mnjp-detail .kj-draw').count(), 1, 'exactly one drawer');
    // 請 is in the 青 family: its 8 青 strokes draw as the shared part, the 言 side does not.
    const shared = await page.$$eval('#mnjp-detail .kj-draw .sd-stroke', ps => ps.map(p => p.classList.contains('is-shared')));
    assert.strictEqual(shared.length, 15, '請 has 15 strokes');
    assert.deepStrictEqual(shared.map(Number).join(''), '000000011111111', '請: strokes 8-15 (青) are the shared part');
    await page.click('#mnjp-detail .kj-draw [data-speed="1.8"]');
    await page.waitForFunction(() => /15 \/ 15/.test(document.querySelector('#mnjp-detail .kj-draw-count').textContent), null, { timeout: 15000 });
    await btn.click();
    assert.strictEqual(await page.locator('#mnjp-detail .kj-draw').count(), 0, 'pressing it again closes the drawer');

    // --- Kana Origins ---
    // A letter's page: the model draws the letter stroke by stroke, the pad models every stroke.
    // The earlier page's #practice-h still lands on あ, where the pad now is.
    await page.goto(baseUrl + '/origins.html#practice-h', { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.querySelectorAll('#pr-ghost .sd-stroke').length > 0, null, { timeout: 15000 });
    assert.strictEqual((await page.textContent('.ko-glyph')).trim(), 'あ', 'the pad opens on あ');
    assert.strictEqual(await page.locator('#pr-ghost .sd-stroke').count(), KANA_STROKES['あ'].s.length, 'the pad models every stroke of あ');
    // the next letter in reading order is い, and both the model and the pad follow it
    await page.locator('.ko-step .ko-btn').last().click();
    await page.waitForFunction(n => document.querySelectorAll('#op-model .sd-stroke').length === n && document.querySelectorAll('#pr-ghost .sd-stroke').length === n,
        KANA_STROKES['い'].s.length, { timeout: 15000 });
    assert.strictEqual((await page.textContent('.ko-glyph')).trim(), 'い', 'next goes to い');
    // a katakana letter from the grid: サ is row 0, column 2
    await page.goto(baseUrl + '/origins.html#a', { waitUntil: 'networkidle' });
    await page.locator('.ko-kana .ko-t[data-i="2"]').click();
    await page.waitForFunction(n => document.querySelectorAll('#pr-ghost .sd-stroke').length === n, KANA_STROKES['サ'].s.length, { timeout: 15000 });
    assert.strictEqual((await page.textContent('.ko-glyph')).trim(), 'サ', 'the grid opens サ');

    assert.deepStrictEqual(errors, [], 'no page errors');
};
