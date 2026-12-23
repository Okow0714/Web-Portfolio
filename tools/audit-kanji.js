// Audit the Mongolian meaning of every kanji the site shows, against real references.
//
// WHAT IT CHECKS (each kanji in kanji-index.js, each member gloss in phonetics-data.js, and each
// example word in phonetics-quiz-data.js's PHONETICS_EX):
//
//   SUPPORT   Is any term of the Mongolian gloss a translation of what the kanji means? Two
//             independent routes, so one gap in one reference does not condemn a gloss:
//               JP route  the kanji alone and its kun words (積 -> 積む, 積もる) are looked up in
//                         Japanese WordNet; the synsets they belong to carry Mongolian lemmas in
//                         the Mongolian WordNet (MonWN). JMdict's glosses of those kun words add
//                         English for the EN route.
//               EN route  KANJIDIC2's English meanings (`me`) and those JMdict glosses go through
//                         English WordNet -> MonWN, and the Mongolian term's own Wiktionary
//                         (kaikki) English glosses are compared with them word by word.
//             A gloss no route reaches is UNSUPPORTED. That is a lead, not a verdict: the
//             references are thin for Mongolian, so a human reads every one of these.
//   BORROWED  A term equals (or is one letter away from) the Mongolian of a longer dictionary
//             word containing the kanji, and no route supports it -- the 積 = «эзэлхүүн» shape,
//             where the kanji took the meaning of 体積 (volume) instead of its own (pile up).
//   ENGLISH-FIRST  KANJIDIC2 puts a rare sense first for some kanji (積: "volume"); a gloss that
//             only the EN route supports through `me[0]` while the JP route knows other words
//             is listed too.
//   SPELLING  A Cyrillic word of the gloss that is neither in the Hunspell Mongolian dictionary
//             nor seen 3+ times in the Eduge news corpus (75k articles).
//
// The owner's 401 audited meanings (tests/owner-copy.json) are checked and REPORTED, never
// changed. Rows a human has read and accepted go in tools/kanji-audit-accepted.json
// ({"積": "reason"}), which keeps them out of the worklist until the gloss changes (the entry
// stores the gloss it accepted, so an edit re-opens it).
//
// Usage:
//   node tools/audit-kanji.js --wnjpn <wnjpn.db> --monwn <wn-data-mon.tsv> --kaikki <mn.jsonl>
//        --hun <mn.dic> --corpus <eduge.csv.gz> [--jmdict <jmdict-eng.json>] [--json <out.json>]
// Writes tools/kanji-audit.md. With --strict it exits 1 while any row is open (not accepted), so it
// can guard a build once the worklist is cleared. Needs Node 22+ (node:sqlite).
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const readline = require('readline');

const ROOT = path.join(__dirname, '..');
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
const need = ['wnjpn', 'monwn', 'kaikki', 'hun', 'corpus'];
for (const k of need) if (!arg(k)) { console.error('missing --' + k + '; see the usage in the header of tools/audit-kanji.js'); process.exit(2); }

const R = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
function slab(file, marker, end) {
    const t = R(file);
    const i = t.indexOf(marker);
    if (i < 0) throw new Error(file + ': no ' + marker);
    const b = end ? t.lastIndexOf(';', t.indexOf(end)) : t.length;
    return JSON.parse(t.slice(i + marker.length, b).replace(/;\s*$/, '').trim());
}

// ------------------------------------------------------------------ repo data
const KI = slab('kanji-index.js', 'const KANJI_INDEX = ');
const MANUAL = JSON.parse(R('tools/kanji-gloss-manual.json'));
const OWNER = JSON.parse(R('tests/owner-copy.json')).kanji;
const MNJP = slab('mnjp-data.js', 'const MNJP_ENTRIES = ');
const PD = slab('phonetics-data.js', 'const PHONETICS_DATA = ');
const QUIZ = slab('phonetics-quiz-data.js', 'const PHONETICS_QUIZ = ', 'const PHONETICS_EX');
const EX = slab('phonetics-quiz-data.js', 'const PHONETICS_EX = ', 'const PHONETICS_CHECKPOINTS');
const ACCEPT_PATH = path.join(ROOT, 'tools/kanji-audit-accepted.json');
const ACCEPT = fs.existsSync(ACCEPT_PATH) ? JSON.parse(fs.readFileSync(ACCEPT_PATH, 'utf8')) : {};
const KAN = /[㐀-䶿一-鿿豈-﫿]/;

// where the shipped gloss came from, in the build's own precedence
const source = {};
for (const lv in QUIZ) for (const f of QUIZ[lv]) for (const m of f.m) if (m.mn && !source[m.k]) source[m.k] = 'phonetics-data.js';
for (const e of MNJP) if ([...e.jp].length === 1 && KAN.test(e.jp) && e.mn) source[e.jp] = 'mnjp-data.js (single-kanji headword)';
for (const k in MANUAL) source[k] = OWNER[k] ? 'OWNER (tests/owner-copy.json)' : MANUAL[k].draft ? 'kanji-gloss-manual.json (draft)' : 'kanji-gloss-manual.json';

// ------------------------------------------------------------------ Mongolian text helpers
const lower = (s) => s.toLowerCase().replace(/ё/g, 'е');
function terms(mn) {
    return lower(String(mn || ''))
        .replace(/\([^)]*\)|（[^）]*）|«[^»]*»/g, ' ')
        .split(/[,;/、]/).map((s) => s.replace(/[^а-яөүa-z\- ]/g, ' ').replace(/\s+/g, ' ').trim())
        .filter((s) => /[а-яөү]/.test(s));
}
// words too general to support a gloss on their own ("бодит байдал" is not supported by "итгэмжит байдал")
const MN_STOP = new Set('байдал байх хийх зүйл болох явдал юм хүн тал гаргах өгөх авах орох эд'.split(' '));
const words = (s) => lower(s).match(/[а-яөү]+/g) || [];
function prefixLen(a, b) { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; }
// agglutinative: compare stems, not whole tokens
function stemEq(a, b) {
    if (a === b) return true;
    const n = Math.min(a.length, b.length);
    if (n < 4) return false;
    return prefixLen(a, b) >= Math.max(4, n - 2);
}
function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
}

// ------------------------------------------------------------------ references
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(arg('wnjpn'), { readOnly: true });
const qLemma = db.prepare("select s.synset as ss from word w join sense s on s.wordid = w.wordid where w.lemma = ? and w.lang = ?");
const synCache = new Map();
// db is referenced here so it is not collected (a collected DatabaseSync finalizes its statements)
const synsetsOf = (lemma, lang) => {
    const key = lang + '|' + lemma;
    if (!synCache.has(key)) synCache.set(key, db && qLemma.all(lemma, lang).map((r) => r.ss));
    return synCache.get(key);
};

const monBySynset = new Map();
const monLemmas = new Set();
for (const line of fs.readFileSync(arg('monwn'), 'utf8').split('\n')) {
    const p = line.split('\t');
    if (p.length < 3 || p[1] !== 'mon:lemma') continue;
    const l = lower(p[2].trim());
    if (!monBySynset.has(p[0])) monBySynset.set(p[0], []);
    monBySynset.get(p[0]).push(l);
    monLemmas.add(l);
}

const STOP = new Set('a an the to of in on at by for with from as or and be is are one something someone thing things oneself up out off into over be used etc kind sort counter for'.split(' '));
const enWords = (s) => (String(s).toLowerCase().replace(/\([^)]*\)/g, ' ').match(/[a-z]+/g) || []).filter((w) => !STOP.has(w) && w.length > 2);

const kaikki = new Map();   // mn word -> Set of English gloss words
for (const line of fs.readFileSync(arg('kaikki'), 'utf8').split('\n')) {
    if (!line) continue;
    let d; try { d = JSON.parse(line); } catch (e) { continue; }
    const w = lower(d.word || '');
    if (!w) continue;
    const set = kaikki.get(w) || new Set();
    for (const s of d.senses || []) for (const g of s.glosses || []) for (const x of enWords(g)) set.add(x);
    kaikki.set(w, set);
}

const hun = new Set();
for (const line of fs.readFileSync(arg('hun'), 'utf8').split('\n')) {
    const w = line.split('/')[0].trim();
    if (w && !w.startsWith('#')) hun.add(lower(w));
}

// JMdict: English glosses for a written form (the kun words of a kanji, and the example words)
const jm = new Map();
if (arg('jmdict')) {
    const J = JSON.parse(fs.readFileSync(arg('jmdict'), 'utf8'));
    for (const w of J.words) {
        const gl = w.sense.slice(0, 3).flatMap((s) => s.gloss.map((g) => g.text));
        for (const k of w.kanji) {
            if (!jm.has(k.text)) jm.set(k.text, []);
            const row = jm.get(k.text);
            if (row.length < 8) row.push(...gl.slice(0, 8 - row.length));
        }
    }
}

// ------------------------------------------------------------------ expectations per kanji
function kunWords(k, kun) {
    const out = new Set([k]);
    for (const r of kun || []) {
        const x = r.replace(/^-|-$/g, '');
        const dot = x.indexOf('.');
        if (dot > 0) out.add(k + x.slice(dot + 1));
        const paren = x.match(/（(.+?)）/);
        if (paren) out.add(k + paren[1]);
    }
    return [...out];
}
function expect(jwords, english) {
    const mon = new Set();
    let jpHits = 0;
    for (const w of jwords) for (const ss of synsetsOf(w, 'jpn')) for (const l of monBySynset.get(ss) || []) { mon.add(l); jpHits++; }
    const en = new Set();
    for (const phrase of english) {
        const p = phrase.toLowerCase().replace(/\([^)]*\)/g, '').replace(/^to /, '').trim();
        for (const cand of [p.replace(/ /g, '_'), p.split(/[ ,]/)[0]]) {
            for (const ss of synsetsOf(cand, 'eng')) for (const l of monBySynset.get(ss) || []) mon.add(l);
        }
        for (const w of enWords(phrase)) en.add(w);
    }
    return { mon: [...mon], en, jpHits };
}
function supported(mn, exp) {
    for (const t of terms(mn)) {
        const tw = words(t);
        for (const l of exp.mon) {
            if (stemEq(t, l)) return 'wordnet: ' + l;
            if (tw.length > 1 && tw.some((x) => x.length > 3 && !MN_STOP.has(x) && words(l).some((y) => stemEq(x, y)))) return 'wordnet (part): ' + l;
        }
        for (const x of [t, ...tw]) {
            const g = kaikki.get(x) || kaikki.get(x.replace(/х$/, ''));
            if (g) for (const e of exp.en) if (g.has(e)) return 'wiktionary: ' + x + ' = ' + e;
        }
    }
    return null;
}

// compounds containing a kanji, with their Mongolian, for the BORROWED check
const compounds = new Map();
for (const e of MNJP) {
    if ([...e.jp].length < 2 || !e.mn) continue;
    for (const ch of new Set([...e.jp])) if (KAN.test(ch)) {
        if (!compounds.has(ch)) compounds.set(ch, []);
        compounds.get(ch).push(e);
    }
}
function borrowed(k, mn) {
    const hits = [];
    for (const t of terms(mn)) for (const e of compounds.get(k) || []) for (const ct of terms(e.mn)) {
        if (ct === t || (t.length >= 5 && lev(t, ct) <= 1)) hits.push(e.jp + ' «' + e.mn + '»');
    }
    return [...new Set(hits)];
}

// ------------------------------------------------------------------ run
async function corpusCounts(wanted) {
    const count = new Map([...wanted].map((w) => [w, 0]));
    const rl = readline.createInterface({ input: fs.createReadStream(arg('corpus')).pipe(zlib.createGunzip()), crlfDelay: Infinity });
    for await (const line of rl) {
        const m = lower(line).match(/[а-яөү]+/g);
        if (m) for (const w of m) if (count.has(w)) count.set(w, count.get(w) + 1);
    }
    return count;
}

(async () => {
    const items = [];
    for (const k of Object.keys(KI)) {
        const r = KI[k];
        if (!r.mn) continue;
        const jw = kunWords(k, r.kun);
        const jEn = jw.flatMap((w) => jm.get(w) || []);
        const exp = expect(jw, [...(r.me || []), ...jEn]);
        const expMe0 = expect([], (r.me || []).slice(0, 1));
        const expRest = expect(jw, [...(r.me || []).slice(1), ...jEn]);
        items.push({ area: 'kanji-index', k, mn: r.mn, me: r.me || [], src: source[k] || '?', exp, expMe0, expRest });
    }
    // phonetics member glosses as the Phonetics tree shows them (phonetics-quiz-data.js, built from
    // phonetics-data.js's meaningsMn[0]; kanji outside a family of 3+ never reach a page)
    const pdEn = {};
    for (const lv in PD) for (const f of PD[lv]) for (const m of f.members) if (!pdEn[m.kanji]) pdEn[m.kanji] = m.meanings || [];
    const seenPd = new Set();
    for (const lv in QUIZ) for (const f of QUIZ[lv]) for (const m of f.m) {
        if (!m.mn || seenPd.has(m.k + '|' + m.mn)) continue;
        seenPd.add(m.k + '|' + m.mn);
        const ki = KI[m.k] || {};
        const en = pdEn[m.k] || [];
        const jw = kunWords(m.k, ki.kun);
        const exp = expect(jw, [...en, ...(ki.me || []), ...jw.flatMap((w) => jm.get(w) || [])]);
        items.push({ area: 'phonetics-data', k: m.k, mn: m.mn, me: en, src: 'phonetics-data.js meaningsMn[0]', exp,
            expMe0: expect([], en.slice(0, 1)), expRest: expect(jw, [...en.slice(1), ...(ki.me || [])]) });
    }
    for (const k in EX) {
        const x = EX[k];
        if (!x.mn) continue;
        const base = x.w.replace(/する$/, '');
        const exp = expect([x.w, base], [...(jm.get(x.w) || []), ...(jm.get(base) || [])]);
        items.push({ area: 'phonetics-example', k, w: x.w, mn: x.mn, me: (jm.get(x.w) || jm.get(base) || []).slice(0, 4), src: 'PHONETICS_EX', exp });
    }

    const tokens = new Set();
    for (const it of items) for (const w of words(it.mn)) tokens.add(w);
    const counts = await corpusCounts(tokens);

    for (const it of items) {
        it.support = supported(it.mn, it.exp);
        it.flags = [];
        if (!it.support) it.flags.push('UNSUPPORTED');
        if (it.area !== 'phonetics-example') {
            const b = borrowed(it.k, it.mn);
            if (b.length && !it.support) { it.flags.push('BORROWED'); it.borrowed = b; }
            if (it.support && it.expMe0 && supported(it.mn, it.expMe0) && !supported(it.mn, it.expRest) && it.exp.jpHits > 0) it.flags.push('ENGLISH-FIRST');
        }
        const bad = words(it.mn).filter((w) => !hun.has(w) && (counts.get(w) || 0) < 3);
        if (bad.length) { it.flags.push('SPELLING'); it.spelling = bad.map((w) => w + ' (' + (counts.get(w) || 0) + ')'); }
        const acc = ACCEPT[it.area + ':' + it.k];
        it.accepted = acc && acc.mn === it.mn ? acc.why : null;
    }

    const open = items.filter((it) => it.flags.length && !it.accepted);
    const byArea = (a) => items.filter((it) => it.area === a);
    let md = '# Kanji meaning audit\n\n';
    md += 'Generated by `node tools/audit-kanji.js` (see its header for the references and arguments); do not edit by hand.\n';
    md += 'A row here is a LEAD for a human, not a verdict. Fix the source the row names, rebuild, re-run.\n';
    md += 'To keep a row that was read and found right, add it to `tools/kanji-audit-accepted.json` as\n';
    md += '`"<area>:<kanji>": {"mn": "<the gloss>", "why": "<evidence>"}`.\n\n';
    for (const a of ['kanji-index', 'phonetics-data', 'phonetics-example']) {
        const all = byArea(a);
        md += '- **' + a + '**: ' + all.length + ' glosses, ' + all.filter((i) => i.support).length + ' supported by a reference, ' +
            all.filter((i) => i.accepted).length + ' accepted by hand, ' + open.filter((i) => i.area === a).length + ' open\n';
    }
    const ownerOpen = open.filter((it) => it.src.startsWith('OWNER'));
    md += '\nOwner-audited meanings among the open rows: ' + ownerOpen.length + ' (never edited; listed for the owner).\n';
    for (const a of ['kanji-index', 'phonetics-data', 'phonetics-example']) {
        const rows = open.filter((i) => i.area === a);
        if (!rows.length) continue;
        md += '\n## ' + a + ' (' + rows.length + ' open)\n\n| kanji | gloss | English | source | flags |\n|---|---|---|---|---|\n';
        const order = { BORROWED: 0, SPELLING: 1, 'ENGLISH-FIRST': 2, UNSUPPORTED: 3 };
        rows.sort((x, y) => Math.min(...x.flags.map((f) => order[f])) - Math.min(...y.flags.map((f) => order[f])) || ((KI[x.k] || {}).fq || 9999) - ((KI[y.k] || {}).fq || 9999));
        for (const it of rows) {
            const fl = it.flags.map((f) => f === 'BORROWED' ? 'BORROWED from ' + it.borrowed.slice(0, 2).join(', ') : f === 'SPELLING' ? 'SPELLING? ' + it.spelling.join(' ') : f).join('; ');
            md += '| ' + it.k + (it.w ? ' ' + it.w : '') + ' | ' + it.mn.replace(/\|/g, '/') + ' | ' + it.me.join(', ').replace(/\|/g, '/') + ' | ' + it.src + ' | ' + fl + ' |\n';
        }
    }
    fs.writeFileSync(path.join(ROOT, 'tools/kanji-audit.md'), md.replace(/\r?\n/g, '\r\n'));
    if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(items.map(({ exp, expMe0, expRest, ...r }) => r), null, 1));
    for (const a of ['kanji-index', 'phonetics-data', 'phonetics-example']) {
        const all = byArea(a);
        console.log(a + ': ' + all.length + ' glosses, supported ' + all.filter((i) => i.support).length + ', open ' + open.filter((i) => i.area === a).length);
    }
    const fc = {};
    for (const it of open) for (const f of it.flags) fc[f] = (fc[f] || 0) + 1;
    console.log('open flags:', JSON.stringify(fc), ' owner rows open: ' + ownerOpen.length);
    console.log('wrote tools/kanji-audit.md');
    // --strict: fail when anything is open, so the check can guard a build once the worklist is cleared
    process.exitCode = arg('strict') !== null || process.argv.includes('--strict') ? (open.length ? 1 : 0) : 0;
})();
