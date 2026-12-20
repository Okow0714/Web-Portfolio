// Every meaning of each word in the dictionary's Mongol-Japan tab (mnjp-senses.js): the data covers
// every word and is well formed, and the page shows the meanings, finds a word by any of them and
// says in the row which one matched.
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

module.exports = async function run(page, assert, baseUrl) {
    const E = new Function(read('mnjp-data.js') + ';return MNJP_ENTRIES')();
    const S = new Function(read('mnjp-senses.js') + ';return MNJP_SENSES')();
    const strings = read('dictionary-i18n-strings.js');
    const bad = [];
    assert.strictEqual(Object.keys(S).length, E.length, 'every word should have its meanings: rerun tools/build-mnjp-senses.js');
    for (const e of E) {
        const rows = S[e.jp];
        if (!rows || !rows.length) { bad.push(`${e.jp}: no meanings`); continue; }
        for (const [pos, mn, en, tags] of rows) {
            if (!mn || !en) bad.push(`${e.jp}: an empty meaning`);
            if (/[぀-ヿ一-鿿]/.test(mn)) bad.push(`${e.jp}: Japanese in "${mn}"`);
            if (/[а-яөүё]/i.test(en)) bad.push(`${e.jp}: Mongolian in "${en}"`);
            for (const t of mn.split('; ')) if ((t.match(/\(/g) || []).length !== (t.match(/\)/g) || []).length) bad.push(`${e.jp}: broken bracket in "${t}"`);
            if (pos && !strings.includes(`'dict.pos.${pos}'`)) bad.push(`${e.jp}: no label for ${pos}`);
            for (const k of (tags || '').split(' ').filter(Boolean)) if (!strings.includes(`'dict.use.${k}'`)) bad.push(`${e.jp}: no label for ${k}`);
        }
    }
    assert.deepStrictEqual(bad.slice(0, 20), [], 'mnjp-senses.js');

    await page.goto(baseUrl + '/dictionary.html#mnjp', { waitUntil: 'networkidle' });
    const rows = async q => {
        await page.fill('#mnjp-search', q);
        await page.waitForTimeout(250);
        return page.evaluate(() => [...document.querySelectorAll('#mnjp-list .mnjp-entry')].map(c =>
            ({ jp: c.dataset.jp, more: (c.querySelector('.mnjp-more') || {}).textContent || '' })));
    };
    // 切る is headed "огтлох"; унтраах (turn off) is its third meaning, and the row has to say so
    const off = (await rows('унтраах')).find(r => r.jp === '切る');
    assert.ok(off, 'унтраах should find 切る by its third meaning');
    assert.ok(off.more.startsWith('унтраах'), `the row should lead with the meaning searched for, got "${off.more}"`);
    assert.ok((await rows('turn off')).some(r => r.jp === '消す'), 'an English meaning should find its word');
    assert.strictEqual((await rows('ус'))[0].jp, '水', 'a whole meaning should come before words that only contain the letters');

    await rows('切る');
    await page.click('#mnjp-list .mnjp-entry-main');
    const panel = () => page.evaluate(() => ({
        items: document.querySelectorAll('#mnjp-detail .ms-list > li').length,
        both: [...document.querySelectorAll('#mnjp-detail .ms-list > li')].every(li => li.querySelector('.ms-mn').textContent.trim() && li.querySelector('.ms-en').textContent.trim()),
        single: !!document.querySelector('#mnjp-detail .ms-list.is-single'),
        raw: /dict\.(pos|use)\./.test(document.getElementById('mnjp-detail').textContent),
    }));
    assert.deepStrictEqual(await panel(), { items: S['切る'].length, both: true, single: false, raw: false }, '切る should list its meanings in both languages');
    await rows('赤ん坊');
    await page.click('#mnjp-list .mnjp-entry-main');
    assert.ok((await panel()).single, 'a word with one meaning should not be numbered');
};
