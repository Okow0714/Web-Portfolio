// Builds the stroke-order data from a KanjiVG release.
//
//   node tools/build-strokes.js <unzipped KanjiVG "kanji" folder>
//
// The release used is r20260714 (kanjivg-20260714-main.zip from
// https://github.com/KanjiVG/kanjivg/releases). It is not vendored: only what this writes ships.
//
// Writes
//   strokes/kNN.json   the Dictionary's kanji, one file per (code point % 32), fetched by
//                      stroke-draw.js when a word that uses one of them is opened. 32 files of
//                      ~55KB rather than 1,550 tiny ones or one 1.8MB one: a word costs one to
//                      three small requests, and the service worker keeps what was used.
//   kana-strokes.js    the 92 kana of Kana Origins' wall (KANA_ROWS in origins.js), ~30KB,
//                      loaded with that page.
//
// Each character is { s: [path d, ...], n: [[x, y], ...], g: [[name, first, last], ...] }:
// the strokes in order, where KanjiVG prints each stroke number, and KanjiVG's own named
// components with the strokes they cover (inclusive). The Phonetics family part is NOT stored:
// stroke-draw.js matches a family's phonetic (phonetics-kanji-index.js) against `g` at run time.
// That keeps these files KanjiVG data only, so they carry KanjiVG's licence alone,
// CC BY-SA 3.0 (LICENSE section 2), and not the Kanjium-derived family data's CC BY-SA 4.0.
//
// Coordinates are KanjiVG's 109x109 box, unchanged. Stroke counts are checked against
// kanji-index.js (KANJIDIC2) and every difference is printed, not hidden.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = process.argv[2];
if (!SRC || !fs.existsSync(SRC)) {
    console.error('usage: node tools/build-strokes.js <KanjiVG kanji folder>');
    process.exit(1);
}
const BUCKETS = 32;
const LICENSE_NOTE = 'Stroke data from KanjiVG by Ulrich Apel (https://kanjivg.tagaini.net), release r20260714, '
    + 'CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/). This file is offered under the same licence.';

const loadConst = (file, name) => new Function(fs.readFileSync(path.join(ROOT, file), 'utf8') + ';return ' + name)();
const KANJI_INDEX = loadConst('kanji-index.js', 'KANJI_INDEX');
const originsSrc = fs.readFileSync(path.join(ROOT, 'origins.js'), 'utf8');
const rowsSrc = originsSrc.match(/const KANA_ROWS = \[[\s\S]*?\n\];/);
if (!rowsSrc) throw new Error('KANA_ROWS not found in origins.js');
const KANA_ROWS = new Function(rowsSrc[0] + ';return KANA_ROWS')();

const round = v => Math.round(v * 10) / 10;

function readChar(ch) {
    const hex = ch.codePointAt(0).toString(16).padStart(5, '0');
    const file = path.join(SRC, hex + '.svg');
    if (!fs.existsSync(file)) return null;
    const svg = fs.readFileSync(file, 'utf8');
    const cut = svg.indexOf('kvg:StrokeNumbers');
    const body = cut === -1 ? svg : svg.slice(0, cut);
    const s = [];
    const g = [];
    const open = [];   // [names, first stroke index] for each <g> currently open
    const re = /<g\b([^>]*)>|<\/g>|<path\b[^>]*\sd="([^"]+)"/g;
    let m;
    while ((m = re.exec(body))) {
        if (m[0].startsWith('<g')) {
            const names = [];
            for (const a of m[1].matchAll(/kvg:(element|original|phon)="([^"]+)"/g)) {
                for (const n of a[2].replace(/[VT]$/, '').split('/')) if (n && !names.includes(n)) names.push(n);
            }
            open.push([names, s.length]);
        } else if (m[0] === '</g>') {
            const [names, first] = open.pop();
            // The outermost group names the character itself; it says nothing a caller needs.
            if (open.length > 1 && names.length && s.length > first) {
                for (const n of names) g.push([n, first, s.length - 1]);
            }
        } else {
            s.push(m[2]);
        }
    }
    const n = [...svg.matchAll(/<text transform="matrix\(1 0 0 1 ([\d.]+) ([\d.]+)\)">\d+<\/text>/g)]
        .map(x => [round(+x[1]), round(+x[2])]);
    if (!s.length) throw new Error('no strokes in ' + file);
    if (n.length !== s.length) throw new Error(ch + ': ' + s.length + ' strokes but ' + n.length + ' numbers');
    return g.length ? { s, n, g } : { s, n };
}

// --- kanji ---
const buckets = Array.from({ length: BUCKETS }, () => ({}));
const missing = [];
const countDiff = [];
for (const ch of Object.keys(KANJI_INDEX)) {
    const rec = readChar(ch);
    if (!rec) { missing.push(ch); continue; }
    const st = KANJI_INDEX[ch].st;
    if (st && st !== rec.s.length) countDiff.push(ch + ' ' + st + '/' + rec.s.length);
    buckets[ch.codePointAt(0) % BUCKETS][ch] = rec;
}
const outDir = path.join(ROOT, 'strokes');
fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(outDir)) if (/^k\d\d\.json$/.test(f)) fs.unlinkSync(path.join(outDir, f));
let total = 0;
buckets.forEach((b, i) => {
    const file = path.join(outDir, 'k' + String(i).padStart(2, '0') + '.json');
    fs.writeFileSync(file, JSON.stringify({ license: LICENSE_NOTE, kanji: b }));
    total += fs.statSync(file).size;
});

// --- kana ---
const kana = {};
for (const [, cells] of KANA_ROWS) {
    for (const cell of cells) {
        if (!cell) continue;
        for (const ch of [cell[0], cell[1]]) {
            const rec = readChar(ch);
            if (!rec) throw new Error('KanjiVG has no ' + ch);
            kana[ch] = rec;
        }
    }
}
fs.writeFileSync(path.join(ROOT, 'kana-strokes.js'),
    '// GENERATED by tools/build-strokes.js -- do not edit by hand.\n'
    + '// ' + LICENSE_NOTE + '\n'
    + '// The ' + Object.keys(kana).length + ' kana of Kana Origins\' wall: { s: stroke paths in order, n: stroke-number positions },\n'
    + '// in KanjiVG\'s 109x109 box. Drawn by stroke-draw.js.\n'
    + 'const KANA_STROKES = ' + JSON.stringify(kana) + ';\n');

const drawn = Object.keys(KANJI_INDEX).length - missing.length;
console.log('kanji: ' + drawn + ' of ' + Object.keys(KANJI_INDEX).length + ' in ' + BUCKETS + ' files, '
    + Math.round(total / 1024) + 'KB');
console.log('not in KanjiVG (' + missing.length + '): ' + (missing.join(' ') || 'none'));
console.log('stroke count differs from KANJIDIC2 (' + countDiff.length + '): ' + (countDiff.join(', ') || 'none'));
console.log('kana: ' + Object.keys(kana).length + ', '
    + Math.round(fs.statSync(path.join(ROOT, 'kana-strokes.js')).size / 1024) + 'KB');
