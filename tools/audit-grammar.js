// Content audit for Grammar Connect (grammar-data.js) and the grammar tab's hand-written layer
// (tools/grammar-foundation.json, tools/grammar-jlpt.json). Writes tools/grammar-audit.md, a
// WORKLIST read by nothing on the site.
//
// Run:
//   node tools/audit-grammar.js <kuromoji dir> <jmdict-eng.json> [wikinews.txt]
//     <kuromoji dir>     the npm package folder (its dict/ is used), not committed
//     <jmdict-eng.json>  scriptin/jmdict-simplified, not committed
//     <wikinews.txt>     optional: plain text of Japanese Wikinews, for the news-usage column
//
// What it checks, for both versions of every sentence (prefix + old + suffix, prefix + new +
// suffix) and every foundation example:
//   PARSE     kuromoji finds a word it does not know (word_type UNKNOWN), after furigana is
//             stripped. An unknown word is a typo, an invented form or a rare spelling.
//   READING   the <ruby> reading of a word disagrees with kuromoji's reading in context. A
//             disagreement is accepted when JMdict lists that spelling with that reading (方 as
//             かた or ほう, 何 as なに or なん), so what is left is a reading no dictionary has.
//   NOFURI    a kanji with no furigana over it (the drill puts furigana on every kanji).
//   SPLIT     a ruby that covers only part of a word whose reading is not the sum of its parts
//             is not flagged; a ruby that crosses a word boundary is merged with its neighbour.
//   MN        Latin letters or Japanese script inside a Mongolian field, an empty field.
//   NAMES     the Japanese an explanation names (そう, らしい, ...) differs between the English
//             and the Mongolian explanation: one of them talks about a point the other omits.
//   DIGITS    a number in the Japanese that is missing from a translation, or the reverse.
//   SAME      old and new are the same string.
//   MARKUP    a character that is markup, not text ({ } [ ] < >), left in what the player sees.
//   SEAM      the prefix ends in a particle and an option starts with one (事実を + に基づいて):
//             the slot was cut in the wrong place, so one side reads as broken Japanese.
//   JLPT      every headword's level, and how often its core occurs in the news text.
//
// What it cannot check is whether the two options really mean the same thing in the sentence,
// and whether a translation says what the Japanese says. Those were read by hand (2026-12-23);
// the findings are recorded in REVIEWED below and copied into the worklist, so a re-run keeps
// them, and a sentence edited since is printed again for a fresh read.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO = path.join(__dirname, '..');
const [KURO, JMDICT, NEWS] = process.argv.slice(2);
if (!KURO || !JMDICT) {
    console.error('usage: node tools/audit-grammar.js <kuromoji dir> <jmdict-eng.json> [wikinews.txt]');
    process.exit(2);
}
const kuromoji = require(path.resolve(KURO));

// ---------------------------------------------------------------- data
const ctx = { out: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(REPO, 'grammar-data.js'), 'utf8') +
    ';out.POOLS = GRAMMAR_POOLS; out.LEVELS = GRAMMAR_LEVELS;', ctx);
const { LEVELS } = ctx.out;
const JLPT = JSON.parse(fs.readFileSync(path.join(__dirname, 'grammar-jlpt.json'), 'utf8'));
const FOUND = JSON.parse(fs.readFileSync(path.join(__dirname, 'grammar-foundation.json'), 'utf8')).points;

const kataToHira = (s) => s.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const isKanji = (c) => /[\u4e00-\u9fff\u3005\u3006]/.test(c);
const hasKanji = (s) => /[\u4e00-\u9fff\u3005]/.test(s);

// <ruby>漢字<rp>(</rp><rt>かんじ</rt><rp>)</rp></ruby> -> plain text plus a per-character reading.
// frag[i] is what character i is read as: itself for kana, the whole rt on the first character
// of a ruby base and '' on the rest, null for a kanji nobody gave a reading.
function parseRuby(html) {
    let plain = '';
    const frag = [];
    const rubyAt = []; // index -> {start,end} for ruby bases
    const re = /<ruby>([^<]*)(?:<rp>[^<]*<\/rp>)?<rt>([^<]*)<\/rt>(?:<rp>[^<]*<\/rp>)?<\/ruby>/g;
    let last = 0, m;
    const pushText = (t) => {
        for (const c of t) { frag.push(isKanji(c) ? null : c); rubyAt.push(null); plain += c; }
    };
    while ((m = re.exec(html))) {
        pushText(html.slice(last, m.index).replace(/<[^>]+>/g, ''));
        const base = m[1], rt = m[2];
        const span = { start: plain.length, end: plain.length + [...base].length, rt, base };
        [...base].forEach((c, i) => { frag.push(i === 0 ? rt : ''); rubyAt.push(span); plain += c; });
        last = re.lastIndex;
    }
    pushText(html.slice(last).replace(/<[^>]+>/g, ''));
    return { plain, frag, rubyAt };
}
// 漢字[かんじ] (the foundation file's shorthand) -> the same structure.
const shorthandToRuby = (t) => String(t).replace(
    /([\u4e00-\u9fff\u3005]+)\[([\u3040-\u309f\u30a0-\u30ff]+)\]/g,
    (m, k, r) => `<ruby>${k}<rp>(</rp><rt>${r}</rt><rp>)</rp></ruby>`);

// ---------------------------------------------------------------- JMdict
const jm = JSON.parse(fs.readFileSync(path.resolve(JMDICT), 'utf8'));
const readingsOf = new Map(); // written form -> Set(hiragana readings)
for (const w of jm.words) {
    for (const k of w.kanji) {
        for (const r of w.kana) {
            if (r.appliesToKanji[0] !== '*' && !r.appliesToKanji.includes(k.text)) continue;
            if (!readingsOf.has(k.text)) readingsOf.set(k.text, new Set());
            readingsOf.get(k.text).add(kataToHira(r.text));
        }
    }
}
jm.words = null;

// Readings kuromoji gets wrong in context, checked by hand against JMdict / Kotobank.
// key: written form + '|' + furigana reading.
const ACCEPT = new Set([
    '通っ|とおっ',          // 筋が通っている: kuromoji reads 通う (かよう)
]);
// 今年中, 今週中, 今日中: the suffix 中 reads じゅう ("within"), kuromoji gives ちゅう.
const juuSuffix = (surf, mine, theirs) => /中$/.test(surf) && /じゅう$/.test(mine) &&
    theirs.replace(/ちゅう$/, 'じゅう') === mine;

// ---------------------------------------------------------------- checks
const findings = [];
const add = (kind, where, text) => findings.push({ kind, where, text });

function checkReadings(tok, parsed, where) {
    const { plain, frag, rubyAt } = parsed;
    // token offsets
    let pos = 0;
    const toks = tok.tokenize(plain).map((t) => {
        const o = { ...t, s: pos, e: pos + t.surface_form.length };
        pos = o.e;
        return o;
    });
    for (const t of toks) {
        if (t.word_type === 'UNKNOWN' && /[\u3040-\u30ff\u4e00-\u9fff]/.test(t.surface_form)) {
            add('PARSE', where, `kuromoji does not know 「${t.surface_form}」 in 「${plain}」`);
        }
    }
    // Merge tokens into units no ruby base crosses.
    const units = [];
    for (const t of toks) {
        const u = units[units.length - 1];
        const crosses = u && [...Array(t.e - t.s).keys()].some((k) => {
            const r = rubyAt[t.s + k];
            return r && r.start < t.s;
        });
        if (crosses) { u.toks.push(t); u.e = t.e; } else units.push({ s: t.s, e: t.e, toks: [t] });
    }
    for (const u of units) {
        const surf = plain.slice(u.s, u.e);
        if (!hasKanji(surf)) continue;
        const fr = frag.slice(u.s, u.e);
        if (fr.some((f) => f === null)) {
            add('NOFURI', where, `「${surf}」 has a kanji with no furigana`);
            continue;
        }
        const mine = kataToHira(fr.join(''));
        if (u.toks.some((t) => !t.reading || t.reading === '*')) continue;
        const theirs = kataToHira(u.toks.map((t) => t.reading).join(''));
        if (mine === theirs) continue;
        if (ACCEPT.has(surf + '|' + mine) || juuSuffix(surf, mine, theirs)) continue;
        // JMdict may know the reading for this spelling: as written, or as its dictionary form
        // (for a single conjugated token: replace the surface's kana tail by the basic form's).
        const ok = (() => {
            const set = readingsOf.get(surf);
            if (set && set.has(mine)) return true;
            if (u.toks.length === 1) {
                const t = u.toks[0];
                const base = t.basic_form;
                if (base && base !== '*' && readingsOf.has(base)) {
                    // common prefix of surface and base is the stem; the stem's kanji carry the ruby
                    let i = 0;
                    while (i < surf.length && i < base.length && surf[i] === base[i]) i++;
                    const stemRead = kataToHira(fr.slice(0, i).join(''));
                    const baseTail = base.slice(i);
                    if (readingsOf.get(base).has(stemRead + kataToHira(baseTail))) return true;
                    for (const r of readingsOf.get(base)) if (r.startsWith(stemRead) && stemRead) {
                        // stem matches a dictionary reading; the conjugated tail is kana anyway
                        if (/^[\u3040-\u309f]*$/.test(baseTail)) return true;
                    }
                }
            }
            // multi-token unit: accept when each piece's own spelling has the reading slice
            return false;
        })();
        if (!ok) add('READING', where, `「${surf}」 furigana ${mine}, kuromoji ${theirs}, JMdict has ${[...(readingsOf.get(surf) || [])].join('/') || '-'}`);
    }
}

const latin = /[A-Za-z]/;
const jpScript = /[\u3040-\u30ff\u4e00-\u9fff]/;
const jpNames = (s) => new Set((String(s).match(/[\u3040-\u30ff\u4e00-\u9fff〜～]+/g) || [])
    .map((x) => x.replace(/[〜～]/g, '')));
const digitsOf = (s) => (String(s).replace(/,/g, '').match(/\d+/g) || []).sort().join(',');
const KANJI_NUM = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10, '百': 100 };

function newsCount(text, needle) {
    if (!text || !needle) return null;
    let n = 0, i = 0;
    while ((i = text.indexOf(needle, i)) !== -1) { n++; i += needle.length; }
    return n;
}

kuromoji.builder({ dicPath: path.join(path.resolve(KURO), 'dict') }).build((err, tok) => {
    if (err) throw err;
    const news = NEWS ? fs.readFileSync(path.resolve(NEWS), 'utf8') : null;
    let nSent = 0, nFound = 0;
    const cores = new Map(); // core -> {count, where}
    for (const track of Object.keys(LEVELS)) {
        for (const lv of LEVELS[track]) {
            lv.sentences.forEach((s, i) => {
                nSent++;
                const where = `${track} ${lv.level}.${i + 1}`;
                for (const side of ['old', 'new']) {
                    const parsed = parseRuby(s.prefix + s[side] + s.suffix);
                    checkReadings(tok, parsed, `${where} ${side}`);
                }
                for (const f of ['translation', 'explanation', 'translationMn', 'explanationMn']) {
                    if (!String(s[f] || '').trim()) add('MN', where, `${f} is empty`);
                }
                if (latin.test(s.translationMn)) add('MN', where, `Latin letters in translationMn: ${s.translationMn}`);
                if (jpScript.test(s.translationMn)) add('MN', where, `Japanese in translationMn: ${s.translationMn}`);
                const a = jpNames(s.explanation), b = jpNames(s.explanationMn);
                const onlyEn = [...a].filter((x) => !b.has(x)), onlyMn = [...b].filter((x) => !a.has(x));
                if (onlyEn.length || onlyMn.length) {
                    add('NAMES', where, `EN only: ${onlyEn.join(' ') || '-'} | MN only: ${onlyMn.join(' ') || '-'}`);
                }
                const jp = parseRuby(s.prefix + s.old + s.suffix).plain;
                const dj = digitsOf(jp), de = digitsOf(s.translation), dm = digitsOf(s.translationMn);
                if (dj !== dm || (de !== dm && /\d/.test(jp))) {
                    add('DIGITS', where, `JP ${dj || '-'} EN ${de || '-'} MN ${dm || '-'}: ${jp} / ${s.translation} / ${s.translationMn}`);
                }
                if (s.old === s.new) add('SAME', where, `old and new are both 「${s.old}」`);
                for (const f of ['prefix', 'old', 'new', 'suffix']) {
                    const shown = String(s[f] || '').replace(/<\/?(ruby|rt|rp)>/g, '').replace(/<rp>[()]<\/rp>/g, '');
                    if (/[{}\[\]<>]/.test(shown)) add('MARKUP', where, `${f} shows markup: ${shown}`);
                }
                const pre = tok.tokenize(parseRuby(s.prefix).plain);
                const last = pre[pre.length - 1];
                for (const side of ['old', 'new']) {
                    const first = tok.tokenize(parseRuby(s[side]).plain)[0];
                    if (last && first && ['格助詞', '連体化'].includes(last.pos_detail_1) && first.pos_detail_1 === '格助詞' &&
                        !(last.surface_form === 'に' && first.surface_form === 'は')) {
                        add('SEAM', where, `prefix ends 「${last.surface_form}」 and ${side} starts 「${first.surface_form}」: ${parseRuby(s.prefix + s[side]).plain}`);
                    }
                }
                for (const [c, side] of [[s.oldCore, 'old'], [s.newCore, 'new']]) {
                    if (!c) continue;
                    if (!cores.has(c)) cores.set(c, { n: 0, where });
                    cores.get(c).n++;
                }
            });
        }
    }
    for (const p of FOUND) {
        if (latin.test(p.m)) add('MN', `foundation-json ${p.g}`, `Latin letters in m: ${(p.m.match(/[A-Za-z]+/g) || []).join(' ')}`);
        p.v.forEach((v, i) => {
            nFound++;
            const where = `foundation-json ${p.g} ex${i + 1}`;
            checkReadings(tok, parseRuby(shorthandToRuby(v.j)), where);
            if (latin.test(v.m)) add('MN', where, `Latin letters in m: ${v.m}`);
            if (/\[[^\]]*$|^[^\[]*\]/.test(v.j)) add('MARKUP', where, `unbalanced furigana brackets: ${v.j}`);
            if (jpScript.test(v.m)) add('MN', where, `Japanese in m: ${v.m}`);
        });
    }

    // JLPT table with news counts
    const jlptRows = Object.entries(JLPT).filter(([k]) => k !== '_comment')
        .map(([g, l]) => [g, l, newsCount(news, g)]);
    for (const p of FOUND) jlptRows.push([p.g + ' (foundation)', p.j, newsCount(news, p.g)]);

    // ---------------------------------------------------------------- report
    const kinds = ['PARSE', 'READING', 'NOFURI', 'SAME', 'MARKUP', 'SEAM', 'MN', 'NAMES', 'DIGITS'];
    let md = '# Grammar Connect content audit (worklist)\n\n';
    md += 'Generated by `node tools/audit-grammar.js <kuromoji dir> <jmdict-eng.json> [wikinews.txt]`. Read by nothing on the site.\n\n';
    md += `Covered: ${nSent} sentence pairs (${nSent * 2} sentences), ${nFound} foundation examples, ${jlptRows.length} JLPT filings.\n\n`;
    md += '## Mechanical findings\n\n';
    for (const k of kinds) {
        const rows = findings.filter((f) => f.kind === k);
        md += `### ${k} (${rows.length})\n\n`;
        for (const r of rows) md += `- ${r.where}: ${r.text}\n`;
        md += '\n';
    }
    md += '## Hand review (meaning of the swap, translations, explanations)\n\n';
    md += REVIEWED_MD;
    md += '\n## JLPT filing and news usage\n\n';
    md += 'Count = occurrences of the headword string in the news text (a substring count: short points such as が or し are inflated, long ones exact). 0 means the point is conversational or literary, not wrong.\n\n';
    md += '| point | level | news |\n|---|---|---|\n';
    for (const [g, l, n] of jlptRows) md += `| ${g} | ${l} | ${n === null ? '-' : n} |\n`;
    fs.writeFileSync(path.join(__dirname, 'grammar-audit.md'), md.replace(/\n/g, '\n'));
    const counts = kinds.map((k) => `${k} ${findings.filter((f) => f.kind === k).length}`).join(', ');
    console.log(`${nSent} pairs, ${nFound} foundation examples: ${counts}`);
    console.log('wrote tools/grammar-audit.md');
});

// Findings of the hand read, 2026-12-23. Kept here so a re-run of the script does not lose them.
const REVIEWED_MD = `Read by hand on 2026-12-23: all 400 pairs (both options, EN, MN, explanationMn) and the 46 foundation points with their 92 examples. Ids are track (f/a), level, sentence.

### Fixed in grammar-data.js

- f3.6 読んでいてください means "be reading", not "have read": the new option is now 読んでおいてもらえますか (the f6.3 pair), MN «уншиж байгаарай» -> «уншчихаарай».
- f6.10 先月閉まったところです is wrong (たところ takes only the immediate past): 先月 -> さっき, and the explanation now says so.
- f6.7 電気を消したまま寝てしまった -> 電気をつけたまま (the set phrase; the old MN «унтраасан хэвээр» made no sense either).
- f6.4 子供だけで川に行く = children going on their own; EN/MN said "take only your kids to the river".
- f5.7 持っていく is "take along", MN said авч ирэх (bring here) -> авч явах.
- f12.1 最近 is "recently", EN/MN said "soon".
- f13.9, f15.8, f17.8, a1.5 わりに/にしては rendered «...-аас нь харахад» ("judging from being cheap/young/old") -> «... атлаа».
- f14.8, f19.8 初心者のにしては / 年がにしては, 年がわりに are ungrammatical: の moved into the わりに option.
- f17.3 高いからとしても is ungrammatical: から moved into the からといって option.
- a12.3 事実を基づいて and a12.4 この問題をについては are ungrammatical: を moved into the option that needs it.
- a6.9 成功するはおろか is ungrammatical (はおろか takes a noun and wants も/さえ...ない after it): new option しないばかりでなく.
- a5.5 かとおもうと is not used of the speaker's own action: the subject is now 彼.
- a13.3, a19.2 目の当たり read め -> ま (まのあたり, JMdict).
- 9 options/prefixes printed literal braces on screen ({いられなかった}, {もたらす}, {そばから}...): removed.
- a2.9 国内 rendered as "Japan" in EN and MN -> "within the country" / дотоодод.
- a11.8 さることながら translated "X aside" -> "X is impressive, but Y even more".
- a20.3 抜きにしては語れない translated "setting X aside, one cannot speak" (the opposite) -> "cannot talk about it without X".
- a18.3 explanation named 「に振り返るに」, which does not exist -> 振り返るに.
- MN wording: f10.3 (garbled clause), a2.6, a4.9 («систем эргэн тойронд»), a11.2 (бахархах is "be proud", not admire), a11.7 (зорилгогүй is "aimless", not "off the mark"), a18.7 (бардам is "proud", 身勝手 is хувиа хичээсэн), a20.5.

### Fixed elsewhere

- tools/grammar-foundation.json: 話[はなし]し方 -> 話[はな]し方 (read はなししかた); 会議は来週になることになりました (になる twice) -> 来週に延びることになりました; the られる note used the Latin word "ichidan" -> «る-гээр төгсдөг 2-р бүлгийн үйл үг».
- tools/grammar-jlpt.json, against JLPT Sensei's N3 list (read 2026-12-23): たとたん, にくらべて, にしては, わりに, を通して N2 -> N3. ないではいられない N1 -> N2 and つつも N1 -> N2, to agree with ずにはいられない and ながらも, which the file already had at N2.

### Doubtful (left for a human)

- すぎる vs とても (f3.9, f5.5, f6.8, f8.8, f10.6, f9.8): "too heavy" and "very heavy" are not the same claim; the drill teaches them as a swap. Only f9.8 (with a consequence clause) really works.
- f3.4 とても食べにくくないです: とても with a negative is unnatural; the pair also reads oddly for ramen.
- f4.9 だけです vs だけであって、おいしくないです: the new option adds "not delicious".
- f5.9 甘ったるい is vocabulary ("cloying"), not grammar.
- f12.8 危険そうです vs 危険らしいです: らしい is not appearance; EN "looks dangerous" fits そう only.
- f4.1, f8.5, a19.8 kana vs kanji spelling of the same point (まえに/前に, 計り知れない/はかりしれない): no grammar is being tested.
- a1.9 新人であるものの、...してほしい: ものの is normally not followed by a wish or request.
- a6.4 連絡なくして訪問するのは失礼だ: なくして wants an impossibility after it (なくしては...ない).
- a12.6 努力とあいまって with only one factor named; とあいまって joins two.
- a14.7 デザインの美しさにしても高く評価されている is unnatural.
- a15.7 想像するに余りある ("beyond imagining") vs 想像するにかたくない ("easy to imagine"): different claims.
- a5.2 好調な天候: 好調 is not used of weather (好天).
- foundation ほうがいい note says it is stronger than "you'd better"; in English "you'd better" is the stronger of the two.
- foundation させる note: を = forcing, に = letting holds only for intransitive verbs.
- JLPT levels where the published lists disagree (JLPT Sensei has these at N3, this file at N2): ずにはいられない, ながらも, ことから, は別として, ないこともない. まみれ N1 (often N2), というところだ N2 (Sensei N1), ぬきで N1 (often N2), にかぎらず N1 (often N2/N3), というように N1 (not a list item).
`;
