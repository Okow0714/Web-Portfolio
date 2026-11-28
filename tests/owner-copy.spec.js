// The site owner's audited Mongolian must not change (owner's rule, 2026-11-28).
//
// tests/owner-copy.json holds it as imported: 51 strings for the home page and Kana Origins
// (commits 95759f2 and 55d2e5e), the 401 kanji meanings of the author's revised pass (d3a456a),
// and the 73 dictionary rows reviewed by hand (7dbecbb). This fails if any of them differs --
// in the strings file, in the Mongolian written inline in the page, in the kanji build input or
// in what the dictionary ships.
//
// If this fails, the fix is to restore the owner's text, not to edit owner-copy.json. Only the
// owner changes this copy; when they send new copy, regenerate the file from their commit.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

function strings(file) {
    const w = { I18N_STRINGS: {} };
    new Function('window', read(file))(w);
    return w.I18N_STRINGS;
}

module.exports = async function run(page, assert, baseUrl) {
    const want = JSON.parse(read('tests/owner-copy.json'));
    const wrong = [];

    const files = {};
    for (const s of want.strings) {
        files[s.file] = files[s.file] || strings(s.file);
        const now = (files[s.file][s.key] || {}).mn;
        if (now !== s.mn) wrong.push(`${s.key} in ${s.file}: "${now}", the owner's is "${s.mn}"`);
    }

    // the same strings as the pages print them, Mongolian being the default language
    const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    for (const url of ['index.html', 'origins.html']) {
        await page.goto(`${baseUrl}/${url}`);
        await page.waitForTimeout(400);
        // Twice: as the page shows it, and as the raw HTML carries it. i18n.js rewrites the shown
        // text from the strings file, so only the raw HTML catches an edit made in the page itself,
        // and the raw HTML is what search engines and share previews read.
        const [shown, raw] = await page.evaluate(async (url) => {
            const grab = (doc) => Object.fromEntries([...doc.querySelectorAll('[data-i18n], [data-i18n-html]')]
                .map((e) => [e.getAttribute('data-i18n') || e.getAttribute('data-i18n-html'), e.textContent.replace(/\s+/g, ' ').trim()]));
            const html = await (await fetch(url, { cache: 'no-store' })).text();
            return [grab(document), grab(new DOMParser().parseFromString(html, 'text/html'))];
        }, `${baseUrl}/${url}`);
        for (const s of want.strings) {
            if (s.key in shown && shown[s.key] !== plain(s.mn)) wrong.push(`${s.key} shown on ${url}: "${shown[s.key]}"`);
            if (s.key in raw && raw[s.key] !== plain(s.mn)) wrong.push(`${s.key} in ${url}'s HTML: "${raw[s.key]}"`);
        }
    }

    const manual = JSON.parse(read('tools/kanji-gloss-manual.json'));
    const shipped = read('kanji-index.js');
    for (const [k, mn] of Object.entries(want.kanji)) {
        if (!manual[k] || manual[k].mn !== mn) wrong.push(`kanji ${k} in tools/kanji-gloss-manual.json: "${manual[k] && manual[k].mn}"`);
        const m = shipped.match(new RegExp(`"${k}":\\{[^}]*"mn":"((?:[^"\\\\]|\\\\.)*)"`));
        if (!m || JSON.parse(`"${m[1]}"`) !== mn) wrong.push(`kanji ${k} in kanji-index.js: "${m && m[1]}"`);
    }

    const src = read('mnjp-data.js');
    const rows = JSON.parse(src.slice(src.indexOf('=') + 1).trim().replace(/;\s*$/, ''));
    for (const b of want.bridge) {
        const row = rows.find((r) => r.jp === b.jp && r.reading === b.reading);
        if (!row || row.mn !== b.mn) wrong.push(`dictionary ${b.jp} (${b.reading}): "${row ? row.mn : 'missing'}", the owner's is "${b.mn}"`);
    }

    assert.deepStrictEqual(wrong, [], 'the owner\'s audited Mongolian was changed:\n    ' + wrong.join('\n    '));
    console.log(`      owner's Mongolian intact: ${want.strings.length} strings, ${Object.keys(want.kanji).length} kanji meanings, ${want.bridge.length} dictionary rows`);
};
