// Audits every Word Match tile (game-words.js) against outside references and writes the findings
// to tools/word-match-audit.md (a worklist) and tools/word-match-audit.json (read by the spec).
//
//   node tools/audit-word-match.js <jmdict-eng.json> <JMdict_e priorities.json> <wikinews.txt>
//        <jisho cache.json> <kuromoji folder>
//
// None of those inputs is committed (JMdict is CC BY-SA, Wikinews CC BY 2.5, Jisho's answers are
// JMdict plus Jonathan Waller's JLPT tags); they are references the tiles are checked AGAINST.
// What each check means:
//   entry      the word with this reading is a JMdict entry
//   meaning    the tile's English shares a word with one of JMdict's senses for that entry
//   mn         where the dictionary tab has the same word, the tile's Mongolian shares a word with
//              one of its Mongolian senses (tools/mnjp-senses-mn.txt)
//   borrow     the tile's meaning repeats the meaning of the word NEXT to it in the example
//              (正味 "net weight" when the weight is 重量)
//   example    the example contains the word (or a conjugated form kuromoji reads back to it),
//              its furigana gives the word the tile's reading, and kuromoji knows every word in it
//   level      the tile's JLPT tier against Jisho's tag (the Tanos lists) and how often the word is
//              used in newspapers (JMdict's Mainichi ranks nf01-nf48, and Japanese Wikinews)
// A finding is settled by fixing the tile, or by a line in tools/word-match-decisions.json saying
// why it stands; the spec fails on any finding that is neither.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
// The fingerprint the spec compares: a tile changed since its audit fails CI until this is rerun.
const tileHash = w => crypto.createHash('sha1').update(JSON.stringify(w)).digest('hex').slice(0, 12);
const [JM, PRI, NEWS, JISHO, KURO] = process.argv.slice(2);
if (!KURO) { console.error('usage: node tools/audit-word-match.js <jmdict-eng.json> <priorities.json> <wikinews.txt> <jisho.json> <kuromoji dir>'); process.exit(1); }
const REPO = path.join(__dirname, '..');
const load = (f, name) => new Function(fs.readFileSync(path.join(REPO, f), 'utf8') + ';return ' + name)();
const LEVELS = load('game-words.js', 'WORD_LEVELS');
const SENSES = load('mnjp-senses.js', 'MNJP_SENSES');
const ENTRIES = load('mnjp-data.js', 'MNJP_ENTRIES');
const KANJI = load('kanji-index.js', 'KANJI_INDEX');
const jm = JSON.parse(fs.readFileSync(JM, 'utf8')).words;
const pri = JSON.parse(fs.readFileSync(PRI, 'utf8'));
const jisho = JSON.parse(fs.readFileSync(JISHO, 'utf8'));
const news = fs.readFileSync(NEWS, 'utf8');
const kuromoji = require(path.join(KURO, 'node_modules', 'kuromoji'));

const TIER = { N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 };
const kataToHira = s => s.replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const STOP_EN = new Set('the a an of to in on at for and or be is are as by with from that this one some something someone etc thing person make do get have take give put being way become very'.split(' '));
const enWords = s => (s || '').toLowerCase().replace(/\(.*?\)/g, ' ').split(/[^a-z]+/).filter(w => w.length >= 3 && !STOP_EN.has(w));
const stemEn = w => w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s|ly)$/, '');
const STOP_MN = new Set('байх хийх болох нь юм бол ба буюу зүйл хүн үйл'.split(' '));
const mnWords = s => (s || '').toLowerCase().replace(/\(.*?\)/g, ' ').split(/[^а-яөүё]+/).filter(w => w.length >= 3 && !STOP_MN.has(w));
const stemMn = w => w.slice(0, Math.max(3, w.length - 2));

// JMdict: written form -> entries; entry -> gloss words
const byForm = new Map();
for (const e of jm) for (const k of [...e.kanji, ...e.kana]) { const a = byForm.get(k.text) || []; a.push(e); byForm.set(k.text, a); }
const KANA_ONLY = /^[\u3040-\u30ff\u30fc～〜]+$/;
// what each single kanji is read as inside real words: 開ける あける gives 開 あ, お母さん おかあさん gives 母 かあ
const stemsOf = new Map();
for (const e of jm) for (const k of e.kanji) {
    const m = k.text.match(/^([おご御]?)([\u4e00-\u9fff々]+)([\u3040-\u309f]*)$/u);
    if (!m) continue;
    const pre = m[1] === '御' ? null : m[1], tail = m[3];
    for (const r of e.kana) {
        let t = kataToHira(r.text);
        if (pre) { if (!t.startsWith(pre)) continue; t = t.slice(pre.length); }
        if (tail && !t.endsWith(tail)) continue;
        const stem = tail ? t.slice(0, -tail.length) : t;
        if (stem) { const s = stemsOf.get(m[2]) || new Set(); s.add(stem); stemsOf.set(m[2], s); }
    }
}
const entriesFor = (jp, reading) => {
    let es = (byForm.get(jp) || []).filter(e => !reading || e.kana.some(k => kataToHira(k.text) === kataToHira(reading)));
    if (KANA_ONLY.test(jp)) { const uk = es.filter(e => !e.kanji.length || e.sense.some(s => s.misc.includes('uk'))); if (uk.length) es = uk; }
    return es;
};
const glossOf = es => es.flatMap(e => e.sense.flatMap(s => s.gloss.map(g => g.text)));
// Mongolian of any word: dictionary senses, dictionary headline
const mnOf = new Map();
const addMn = (jp, t) => { if (!jp || !t) return; const s = mnOf.get(jp) || new Set(); mnWords(t).forEach(w => s.add(stemMn(w))); mnOf.set(jp, s); };
for (const [jp, l] of Object.entries(SENSES)) l.forEach(x => addMn(jp, x[1]));
for (const e of ENTRIES) addMn(e.jp, e.mn);
// news frequency: JMdict nf rank (1 = most common 500 words in the Mainichi) and Wikinews count
const nfRank = jp => { const p = pri[jp] || []; const nf = p.find(x => /^nf\d\d$/.test(x)); return nf ? +nf.slice(2) : null; };
const newsCount = jp => { let n = 0, i = -1; while ((i = news.indexOf(jp, i + 1)) >= 0 && n < 999) n++; return n; };
const jishoTier = (jp, reading) => {
    const hits = (jisho[jp] || []).filter(d => d.japanese.some(j => (j.word === jp || (!j.word && j.reading === jp)) && (!reading || kataToHira(j.reading || '') === kataToHira(reading))));
    const t = hits.flatMap(d => d.jlpt).map(x => +x.slice(-1));
    return t.length ? Math.max(...t) : null; // easiest level Jisho files it under
};
const rubyReadings = html => { const m = new Map(); (html || '').replace(/<ruby>(.*?)<rp>\(<\/rp><rt>(.*?)<\/rt>/g, (_, b, r) => { m.set(b, r); }); return m; };

kuromoji.builder({ dicPath: path.join(KURO, 'node_modules', 'kuromoji', 'dict') }).build((err, tk) => {
    if (err) throw err;
    const rows = [];
    for (const lv of LEVELS) {
        const tier = TIER[lv.jlpt];
        const tiles = lv.sets.flat();
        for (const w of tiles) {
            const f = [];
            const id = `${lv.level}:${w.jp}`;
            const es = entriesFor(w.jp, w.reading);
            if (!/^[\u3040-\u30ff\u30fc]+$/.test(w.reading)) f.push(['reading', `the reading «${w.reading}» is shown on the tile and must be plain kana`]);
            else if (/する$/.test(w.reading) && !/る$/.test(w.jp)) f.push(['reading', `the reading «${w.reading}» has a する the word ${w.jp} does not`]);
            if (/--|\(v\.[it]\.\)|\(written expression\)/.test(w.en)) f.push(['meaning', `the English is a word-list note, not a meaning: "${w.en}"`]);
            if (!es.length) f.push(['entry', `no JMdict entry for ${w.jp} read ${w.reading}` + ((byForm.get(w.jp) || []).length ? ' (the word exists with another reading: ' + byForm.get(w.jp).flatMap(e => e.kana.map(k => k.text)).slice(0, 4).join(', ') + ')' : '')]);
            const glosses = glossOf(es.length ? es : (byForm.get(w.jp) || []));
            const gset = new Set(glosses.flatMap(enWords).map(stemEn));
            const tileEn = enWords(w.en);
            if (glosses.length && tileEn.length && !tileEn.some(t => gset.has(stemEn(t)))) f.push(['meaning', `"${w.en}" matches none of JMdict's senses: ${glosses.slice(0, 6).join('; ')}`]);
            const dict = SENSES[w.jp];
            if (dict) {
                const dset = new Set(dict.flatMap(x => mnWords(x[1])).map(stemMn));
                const tm = mnWords(w.enMn);
                if (tm.length && !tm.some(t => dset.has(stemMn(t)))) f.push(['mn', `«${w.enMn}» shares no word with the dictionary's Mongolian: ${dict.map(x => x[1]).join(' / ')}`]);
            }
            if (!w.enMn) f.push(['mn', 'no Mongolian tile']);
            const ex = w.example;
            if (ex && ex.jp) {
                const toks = tk.tokenize(ex.jp);
                const has = ex.jp.includes(w.jp) || toks.some(t => t.basic_form === w.jp || kataToHira(t.reading || '') === kataToHira(w.reading) && t.basic_form !== '*');
                if (!has) f.push(['example', `the example does not contain ${w.jp}: ${ex.jp}`]);
                const unk = toks.filter(t => t.word_type === 'UNKNOWN' && /[\u3040-\u9fff]/.test(t.surface_form));
                if (unk.length) f.push(['example', `kuromoji does not know: ${unk.map(t => t.surface_form).join(', ')} in ${ex.jp}`]);
                const rr = rubyReadings(ex.furigana);
                const VOICE = { か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ', た: 'だ', ち: 'ぢ', つ: 'づ', て: 'で', と: 'ど', は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ' };
                const soundOf = r => kataToHira(r).replace(/^./, c => VOICE[c] || c).replace(/[つちくき]$/, 'っ');
                const exR = rr.has(w.jp) ? kataToHira(rr.get(w.jp)) : null, tR = kataToHira(w.reading);
                if (exR && exR !== tR && soundOf(exR) !== soundOf(tR) && exR.replace(/^./, c => VOICE[c] || c) !== tR.replace(/^./, c => VOICE[c] || c)) f.push(['example', `the example reads ${w.jp} as ${rr.get(w.jp)}, the tile as ${w.reading}`]);
                // every furigana against JMdict: a reading JMdict does not give that word, or a rare one where
                // a common one exists (二人 ににん for ふたり), is the analyser's guess, not the word's reading
                for (const [base, rt] of rr) {
                    if (!/[\u4e00-\u9fff]/.test(base)) continue;
                    const forms = (byForm.get(base) || []).filter(e => e.kanji.some(k => k.text === base));
                    const reads = forms.flatMap(e => e.kana.filter(k => k.appliesToKanji.includes('*') || k.appliesToKanji.includes(base)));
                    if (base.length === 1) {   // one kanji of a longer word, or before okurigana: its own on and kun readings count
                        const ki = (KANJI.k || KANJI)[base];
                        if (ki) [...(ki.on || []), ...(ki.kun || []).map(x => x.replace(/^-|-$/g, '').split('.')[0])].forEach(t => reads.push({ text: kataToHira(t), common: true }));
                    }
                    (stemsOf.get(base) || []).forEach(t => reads.push({ text: t, common: true }));
                    if (!reads.length) continue;
                    const r = kataToHira(rt), voiced = x => kataToHira(x).replace(/^./, c => VOICE[c] || c);
                    const hit = reads.filter(k => kataToHira(k.text) === r || voiced(k.text) === r || soundOf(k.text) === r);
                    if (!hit.length) f.push(['furigana', `${base} is given ${rt}, which JMdict does not list (it has ${[...new Set(reads.map(k => k.text))].slice(0, 4).join(', ')})`]);
                    else if (!hit.some(k => k.common) && reads.some(k => k.common) && forms.length === 1) f.push(['furigana', `${base} is given the rare reading ${rt}; the common one is ${reads.filter(k => k.common).map(k => k.text).join(', ')}`]);
                }
                if (!ex.enMn) f.push(['example', 'the example has no Mongolian translation']);
                else if (/[A-Za-z]{3,}/.test(ex.enMn)) f.push(['example', `Latin letters in the Mongolian translation: ${ex.enMn}`]);
                // borrowed meaning: a neighbour's Mongolian or English inside the tile
                const at = ex.jp.indexOf(w.jp);
                if (at >= 0) {
                    const after = ex.jp.slice(at + w.jp.length), before = ex.jp.slice(0, at);
                    const nbs = [];
                    for (let n = Math.min(6, after.length); n >= 1; n--) { const s = after.slice(0, n); if (/[\u4e00-\u9fff]/.test(s[0]) && byForm.has(s)) { nbs.push(s); break; } }
                    for (let n = Math.min(6, before.length); n >= 1; n--) { const s = before.slice(-n); if (/[\u4e00-\u9fff]/.test(s[s.length - 1]) && byForm.has(s)) { nbs.push(s); break; } }
                    for (const nb of nbs) {
                        const nbEn = new Set(glossOf(byForm.get(nb)).flatMap(enWords).map(stemEn));
                        const ownEn = new Set(glossOf(byForm.get(w.jp) || []).flatMap(enWords).map(stemEn));
                        const hitEn = tileEn.filter(t => nbEn.has(stemEn(t)) && !ownEn.has(stemEn(t)));
                        const hitMn = mnWords(w.enMn).filter(t => (mnOf.get(nb) || new Set()).has(stemMn(t)));
                        if (hitEn.length || hitMn.length) f.push(['borrow', `the tile repeats ${nb}'s meaning (${[...hitEn, ...hitMn].join(', ')}) from the example: ${ex.jp}`]);
                    }
                }
            }
            // level
            const jt = jishoTier(w.jp, w.reading);
            const nf = nfRank(w.jp), nc = newsCount(w.jp);
            if (jt && Math.abs(jt - tier) >= 2) f.push(['level', `filed ${lv.jlpt}, Jisho (Tanos lists) N${jt}`]);
            if (tier >= 4 && !jt && nf === null && nc < 3 && !(pri[w.jp] || []).some(p => /ichi1|news1|spec1/.test(p))) f.push(['level', `filed ${lv.jlpt} but rare in news (Wikinews ${nc}, no Mainichi rank) and unfiled by Jisho`]);
            rows.push({ hash: tileHash(w), id, level: lv.level, jlpt: lv.jlpt, title: lv.title, jp: w.jp, reading: w.reading, en: w.en, mn: w.enMn, jisho: jt, nf, news: nc, findings: f });
        }
    }
    const flagged = rows.filter(r => r.findings.length);
    const kinds = {};
    flagged.forEach(r => r.findings.forEach(([k]) => kinds[k] = (kinds[k] || 0) + 1));
    fs.writeFileSync(path.join(__dirname, 'word-match-audit.json'), JSON.stringify(rows.map(r => ({ id: r.id, hash: r.hash, findings: r.findings })), null, 1));
    const md = ['# Word Match audit (generated by tools/audit-word-match.js)', '',
        `${rows.length} tiles, ${flagged.length} with findings: ` + Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(', '), ''];
    for (const r of flagged) { md.push(`- **L${r.level} ${r.jlpt} ${r.jp}** (${r.reading}) "${r.en}" «${r.mn}» [Jisho N${r.jisho || '-'}, nf ${r.nf || '-'}, news ${r.news}]`); r.findings.forEach(([k, t]) => md.push(`  - ${k}: ${t}`)); }
    fs.writeFileSync(path.join(__dirname, 'word-match-audit.md'), md.join('\n') + '\n');
    console.log(rows.length, 'tiles,', flagged.length, 'flagged', kinds);
});
