// Every i18n page carries its Mongolian INLINE in <main> (2026-09-16: search snippets and the
// first paint are built from the raw HTML, before i18n.js runs). That inline copy is a second
// copy of the strings file, and nothing kept the two together: on 2026-12-19 the credits,
// dashboard, privacy and terms pages were found still carrying the English inline (117
// elements), and four strings had been reworded in the strings file but not in the page.
//
// This reads the raw HTML of every page and fails on any data-i18n / data-i18n-html element in
// <main> whose inline text is not that key's Mongolian. Text is compared with tags, entities
// and whitespace normalised, so markup differences do not count; wording does.
// about.html is English by design and has no strings file.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const ENT = { amp: '&', lt: '<', gt: '>', nbsp: ' ', quot: '"', mdash: '—', ndash: '–', rarr: '→',
    larr: '←', middot: '·', hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', times: '×' };
const norm = (s) => String(s).replace(/<[^>]+>/g, '')
    .replace(/&(#\d+|[a-z]+);/g, (m, n) => n[0] === '#' ? String.fromCharCode(+n.slice(1)) : (ENT[n] ?? m))
    .replace(/\s+/g, ' ').trim();
const VOID = new Set(['br', 'img', 'input', 'hr', 'meta', 'link', 'source', 'wbr', 'area', 'col', 'embed', 'track']);

function closeOf(src, from) {
    const re = /<\/?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>|<!--[\s\S]*?-->/g;
    re.lastIndex = from;
    let depth = 1, m;
    while ((m = re.exec(src))) {
        if (m[0].startsWith('<!--')) continue;
        if (VOID.has(m[1].toLowerCase()) || m[2] === '/') continue;
        depth += m[0][1] === '/' ? -1 : 1;
        if (depth === 0) return m.index;
    }
    return -1;
}

module.exports = async function run(page, assert) {
    const w = { I18N_STRINGS: {} };
    const files = fs.readdirSync(ROOT).filter((f) => /i18n-strings.*\.js$/.test(f))
        .sort((a, b) => (a === 'i18n-strings-shared.js' ? -1 : b === 'i18n-strings-shared.js' ? 1 : 0));
    for (const f of files) new Function('window', read(f))(w);
    const S = w.I18N_STRINGS;

    const pages = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html') && !f.startsWith('_') && f !== 'about.html');
    const wrong = [];
    let checked = 0;
    for (const pg of pages) {
        const src = read(pg);
        const a = src.indexOf('<main'), z = src.indexOf('</main>');
        if (a < 0 || z < 0) continue;
        const re = /<[a-zA-Z][a-zA-Z0-9]*\b[^>]*?\sdata-i18n(?:-html)?="([^"]+)"[^>]*>/g;
        re.lastIndex = a;
        let m;
        while ((m = re.exec(src)) && m.index < z) {
            const key = m[1], s = S[key];
            if (!s) { wrong.push(`${pg}: ${key} has no string`); continue; }
            const end = closeOf(src, m.index + m[0].length);
            const inline = norm(src.slice(m.index + m[0].length, end));
            checked++;
            if (inline !== norm(s.mn)) wrong.push(`${pg}: ${key} reads "${inline.slice(0, 50)}"`);
        }
    }
    assert.ok(checked > 400, `expected to check the inline copy of every page, checked ${checked}`);
    assert.deepStrictEqual(wrong, [], 'inline Mongolian differs from the strings file:\n  ' + wrong.join('\n  '));
};
