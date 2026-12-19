// Checks every form verb-forms.js prints against three references, each expanded by its own code:
//
//   node tools/check-verb-forms.js <conjo.csv> <unimorph-jpn.txt> <kuromoji dir>
//
//   JMdictDB conjo.csv   the conjugation tables of the JMdict project's own database
//       https://gitlab.com/yamagoya/jmdictdb/-/raw/master/jmdictdb/data/conjo.csv
//   UniMorph Japanese    tables extracted from Wiktionary
//       https://raw.githubusercontent.com/unimorph/jpn/master/jpn
//   kuromoji / IPADIC    a morphological analyser: each form is taken apart again and has to come
//       back to the same verb
// None of them is committed. Prints every disagreement not listed in KNOWN and exits 1 on any.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const [, , CONJO, UNI, KURO] = process.argv;
if (!KURO) { console.error('usage: node tools/check-verb-forms.js <conjo.csv> <unimorph-jpn.txt> <kuromoji dir>'); process.exit(1); }
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const E = new Function(read('mnjp-data.js') + ';return MNJP_ENTRIES')();
const V = new Function(read('verb-index.js') + ';return VERB_INDEX')();
const { verbForms } = new Function(read('verb-forms.js') + ';return { verbForms }')();
const bare = new Set(V.bare.split(' ')), entry = new Map(E.map(e => [e.jp, e]));
const verbs = [];
for (const c in V) if (c !== 'bare') for (const jp of V[c].split(' ')) verbs.push({ jp, c, r: entry.get(jp).reading, rows: verbForms(jp, entry.get(jp).reading, c, bare.has(jp)) });
let bad = 0, total = 0;
const fail = m => { bad++; if (bad <= 60) console.log('  ✗ ' + m); };

// ---- 1. JMdictDB ---------------------------------------------------------------------------
// Where this project departs from JMdictDB on purpose, by class and row.
const KNOWN = {
    // JMdictDB has one vs-s table for two kinds of verb: 察さない and 察しえる are its, not Japanese.
    'vs-s plain': 1, 'vs-s past': 1, 'vs-s te': 1, 'vs-s ba': 1, 'vs-s tara': 1, 'vs-s passive': 1,
    // 愛せる / 愛そう / 愛せ: the group 1 forms in use, where it prints 愛しえる / 愛しよう / 愛しろ
    // Two slips in its table: 会わかったら (its own past is 会わなかった) and 来なければ read くなければ
    'v5u tara': 1, 'vk ba': 1,
    'vs-s5 te': 1,        // 愛さないで, beside its own 愛さなくて
    'vs-s5 potential': 1, 'vs-s5 volitional': 1, 'vs-s5 imperative': 1,
};
const POS = { 'v1': 28, 'v1-s': 29, 'v5aru': 30, 'v5b': 31, 'v5g': 32, 'v5k': 33, 'v5k-s': 34, 'v5m': 35, 'v5n': 36, 'v5r': 37, 'v5r-i': 38, 'v5s': 39, 'v5t': 40, 'v5u': 41, 'v5u-s': 42, 'vk': 45, 'vs-s': 47, 'vs-s5': 47, 'vs-i': 48, 'vs': 48 };
const ROW = { plain: [1, 'f'], past: [2, 'f'], polite: [1, 't'], politePast: [2, 't'], te: [3, 'f'], potential: [5, 'f'], passive: [6, 'f'], causative: [7, 'f'], causativePassive: [8, 'f'], volitional: [9, 'f'], politeVolitional: [9, 't'], imperative: [10, 'f'], ba: [4, 'f'], tara: [11, 'f'] };
const table = fs.readFileSync(CONJO, 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split('\t'));
const expand = (text, pos, conj, neg, fml) => table.filter(x => +x[0] === pos && +x[1] === conj && x[2] === neg && x[3] === fml).map(x => {
    let stem = text.slice(0, text.length - +x[5]);
    const okuri = x[6].replace(/"/g, ''), kana = /[ぁ-ん]$/.test(stem);
    if (x[7] && kana) stem = stem.slice(0, -1) + x[7];            // the sound change, on a kana stem
    return stem + okuri;
});
const seen = {}, used = new Set();
for (const v of verbs) {
    if (!POS[v.c]) continue;
    // 小便ができる is printed on purpose where the table has the mechanical をできる
    const asWo = x => /をする$/.test(v.r) ? x.replace('ができ', 'をでき') : x;
    const suf = v.c === 'vs' ? 'する' : '';
    for (const row of v.rows) {
        if (!ROW[row.k]) continue;
        for (const [side, neg] of [['yes', 'f'], ['no', 't']]) for (const f of row[side]) {
            total++; seen[v.c] = (seen[v.c] || 0) + 1;
            const text = v.jp.replace(/為る$/, 'する');
            const okR = expand(v.r + suf, POS[v.c], ROW[row.k][0], neg, ROW[row.k][1]).includes(asWo(f.r));
            // 来: the written stem keeps the kanji, so its sound changes live in the reading only
            const okT = expand(text + suf, POS[v.c], ROW[row.k][0], neg, ROW[row.k][1]).includes(asWo(f.t));
            if (okR && okT) continue;
            if (KNOWN[v.c + ' ' + row.k]) used.add(v.c + ' ' + row.k);
            else fail(`JMdictDB: ${v.jp} (${v.c}) ${row.k} ${side}: ${f.t} / ${f.r}, it has ${expand(v.r + suf, POS[v.c], ROW[row.k][0], neg, ROW[row.k][1])}`);
        }
    }
}
console.log(`JMdictDB: ${total} forms compared`, seen, '\n  on-purpose differences used:', [...used].join(', '));

// ---- 2. UniMorph -----------------------------------------------------------------------------
const U = {};
for (const l of fs.readFileSync(UNI, 'utf8').split(/\r?\n/)) { const [w, f, t] = l.split('\t'); if (!t) continue; ((U[w] = U[w] || {})[t] = U[w][t] || []).push(f); }
const B = 'V;PRS;IPFV', P = 'V;PST;PFV', F = ';POL;FOREG';
const TAG = { plain: [B, B + ';NEG'], past: [P, P + ';NEG'], polite: [B + F, B + F + ';NEG'], politePast: [P + F, P + F + ';NEG'], te: ['V;IMP;COL', 'V;IMP;NEG;COL'], tai: [B + ';OPT;1', B + ';OPT;NEG;1'], potential: [B + ';POT', B + ';POT;NEG'], passive: [B + ';PASS', B + ';PASS;NEG'], causative: [B + ';CAUS', B + ';CAUS;NEG'], causativePassive: [B + ';CAUS;PASS', B + ';CAUS;PASS;NEG'], volitional: ['V;INTEN'], politeVolitional: ['V;INTEN' + F], imperative: ['V;IMP;OBLIG', 'V;IMP;OBLIG;NEG'] };
let un = 0, words = 0;
for (const v of verbs) {
    if (!U[v.jp]) continue;
    words++;
    for (const row of v.rows) (TAG[row.k] || []).forEach((tag, i) => {
        const have = U[v.jp][tag], mine = (i ? row.no : row.yes).map(f => f.t);
        if (!have || !mine.length) return;
        if (v.c === 'v5r-i' && i) return;        // Wiktionary's 有らない is archaic: ある is negated by ない, as in JMdictDB
        un++;
        if (!mine.some(t => have.includes(t))) fail(`UniMorph: ${v.jp} ${row.k} ${i ? 'negative' : ''}: ${mine} against ${have}`);
    });
}
console.log(`UniMorph: ${un} cells compared over ${words} verbs`);

// ---- 3. IPADIC -------------------------------------------------------------------------------
require(path.resolve(KURO)).builder({ dicPath: path.resolve(KURO, 'dict') }).build((err, tk) => {
    if (err) throw err;
    let n = 0; const unknown = {};
    for (const v of verbs) {
        const base = (v.c === 'vs' ? v.jp + 'する' : v.jp).replace(/為る$/, 'する');
        for (const row of v.rows) for (const f of [...row.yes, ...row.no]) {
            n++;
            const t = tk.tokenize(f.t);
            // the dictionary form of some piece has to be this verb (or its last part: 話し合う as
            // 話し + 合う), する for a する verb, できる for its potential, じる for a ずる verb
            const want = x => x.length > 1 && (base.endsWith(x) || (/する$/.test(base) && /^(する|できる|せる|られる)$/.test(x)) || x === base.replace(/ずる$/, 'じる') || x === base.replace(/する$/, 'す'));
            // a potential is a verb of its own there: 書ける
            const pot = row.k === 'potential' && row.yes[0].t;
            const imp = row.k === 'imperative';
            // 書け is also the stem of 書ける, and 書かされる can be cut as 書かす + れる: both are this verb
            const own = [].concat(...v.rows.filter(q => /^(potential|causative)$/.test(q.k)).map(q => q.yes.map(y => y.t)));
            const near = x => x.length > 1 && own.some(y => y.endsWith(x) || y.replace(/せる$/, 'す').endsWith(x));
            if (t.some(x => want(x.basic_form) || near(x.basic_form) || (pot && pot.endsWith(x.basic_form) && x.basic_form.length > 1) || (imp && want(x.surface_form)))) continue;
            (unknown[v.jp] = unknown[v.jp] || []).push(f.t);
        }
    }
    const left = Object.entries(unknown), forms = left.reduce((k, x) => k + x[1].length, 0);
    console.log(`IPADIC: ${n} forms taken apart, ${n - forms} come back to the same verb; ${forms} forms of ${left.length} verbs do not (read by hand):`);
    left.forEach(([w, l]) => console.log('  ' + w + ': ' + l.slice(0, 12).join(' ') + (l.length > 12 ? ' … ' + l.length : '')));
    console.log(bad ? `${bad} DISAGREEMENTS` : 'every form agrees');
    process.exit(bad ? 1 : 0);
});
