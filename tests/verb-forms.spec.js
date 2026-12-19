// Verb forms in the dictionary. The rules themselves are checked against three outside references
// by tools/check-verb-forms.js, whose sources are not in the repo; this keeps what CI can hold:
// the irregular verbs by hand, every classed headword still being one, and the page showing the
// table and finding a verb by any of its forms.
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const EXPECT = {     // written form of each row, "affirmative / negative"
    '食べる': { past: '食べた / 食べなかった', potential: '食べられる / 食べられない', imperative: '食べろ / 食べるな', causativePassive: '食べさせられる / 食べさせられない' },
    '書く': { te: '書いて / 書かなくて・書かないで', causativePassive: '書かせられる・書かされる / 書かせられない・書かされない', volitional: '書こう / ' },
    '行く': { te: '行って / 行かなくて・行かないで', past: '行った / 行かなかった' },
    '話す': { causativePassive: '話させられる / 話させられない' },
    '買う': { plain: '買う / 買わない', tara: '買ったら / 買わなかったら' },
    '帰る': { past: '帰った / 帰らなかった' },
    '着る': { past: '着た / 着なかった' },
    '死ぬ': { te: '死んで / 死ななくて・死なないで' },
    'くださる': { polite: 'くださいます / くださいません', imperative: 'ください / くださるな' },
    'くれる': { imperative: 'くれ / くれるな' },
    '有る': { plain: '有る / ない', polite: '有ります / 有りません', ba: '有れば / なければ' },
    'する': { potential: 'できる / できない', imperative: 'しろ・せよ / するな' },
    '勉強': { past: '勉強した / 勉強しなかった', potential: '勉強できる / 勉強できない' },
    '愛する': { plain: '愛する / 愛さない', potential: '愛せる / 愛せない' },
    '察する': { plain: '察する / 察しない' },
    '信ずる': { plain: '信ずる / 信じない', ba: '信ずれば / 信じなければ' },
    '小便をする': { potential: '小便ができる / 小便ができない' },
};
module.exports = async function run(page, assert, baseUrl) {
    const E = new Function(read('mnjp-data.js') + ';return MNJP_ENTRIES')();
    const V = new Function(read('verb-index.js') + ';return VERB_INDEX')();
    const { verbForms } = new Function(read('verb-forms.js') + ';return { verbForms }')();
    const entry = new Map(E.map(e => [e.jp, e])), bare = new Set(V.bare.split(' ')), cls = new Map();
    for (const c in V) if (c !== 'bare') for (const jp of V[c].split(' ')) {
        assert.ok(entry.has(jp), `verb-index.js lists ${jp}, which is not in the dictionary: rerun tools/build-verb-index.js`);
        assert.ok(!cls.has(jp), `${jp} has two classes`);
        cls.set(jp, c);
        const rows = verbForms(jp, entry.get(jp).reading, c, bare.has(jp));
        assert.ok(rows && rows.length > 5, `${jp} (${c}) has no forms`);
        rows.forEach(r => [...r.yes, ...r.no].forEach(f => assert.ok(/^[ぁ-ヿー・]+$/.test(f.r) && !/undefined|null/.test(f.t), `${jp} ${r.k}: bad form ${f.t} / ${f.r}`)));
    }
    const formsOf = jp => Object.fromEntries(verbForms(jp, entry.get(jp).reading, cls.get(jp), bare.has(jp)).map(r => [r.k, r]));
    for (const jp in EXPECT) for (const k in EXPECT[jp]) {
        const r = formsOf(jp)[k];
        assert.strictEqual(r.yes.map(f => f.t).join('・') + ' / ' + r.no.map(f => f.t).join('・'), EXPECT[jp][k], `${jp} ${k}`);
    }
    const kuru = formsOf('来る');
    assert.deepStrictEqual([kuru.plain.no[0], kuru.polite.yes[0], kuru.imperative.yes[0]], [{ t: '来ない', r: 'こない' }, { t: '来ます', r: 'きます' }, { t: '来い', r: 'こい' }], '来る changes its sound, not its kanji');
    assert.ok(!formsOf('分かる').potential && !formsOf('できる').passive, '分かる and できる should have no potential or passive');
    for (const jp of ['とうとう', 'まず', 'かばん', '赤い', '犬']) assert.ok(!cls.has(jp), `${jp} is not a verb`);

    await page.goto(baseUrl + '/dictionary.html#mnjp', { waitUntil: 'networkidle' });
    const first = async q => {
        await page.fill('#mnjp-search', q);
        await page.waitForTimeout(250);
        return page.evaluate(() => { const c = document.querySelector('#mnjp-list .mnjp-entry'); return c && c.dataset.jp; });
    };
    for (const [q, jp] of [['食べました', '食べる'], ['tabemashita', '食べる'], ['のんで', '飲む'], ['来ない', '来る'], ['行った', '行く'], ['書かされた', '書く'], ['読んでいる', '読む']]) assert.strictEqual(await first(q), jp, `"${q}" should find ${jp} first`);
    await first('飲まされる');
    await page.click('#mnjp-list .mnjp-entry-main');
    const seen = await page.evaluate(() => ({
        rows: document.querySelectorAll('#mnjp-detail .vf-table tbody tr').length, open: document.querySelector('#mnjp-detail .vf-more').open,
        hit: [...document.querySelectorAll('#mnjp-detail .vf-form.is-hit')].map(e => { const c = e.cloneNode(true); c.querySelectorAll('rt, rp').forEach(x => x.remove()); return c.textContent; }),
    }));
    assert.deepStrictEqual(seen, { rows: 15, open: true, hit: ['飲まされる'] }, 'the table should open on the form that was searched, and mark it');
    await first('犬');
    await page.click('#mnjp-list .mnjp-entry-main');
    assert.strictEqual(await page.locator('#mnjp-detail .vf').count(), 0, 'a noun should have no verb forms');
};
