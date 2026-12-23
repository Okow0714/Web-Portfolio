// Word Match content: the system that keeps translation holes out.
// tools/audit-word-match.js checks every tile against JMdict, newspaper frequency, Jisho's JLPT tags
// and a morphological parse, and writes tools/word-match-audit.json with a fingerprint of each tile.
// This spec needs none of those references, so CI can hold it:
//   1. every tile was audited AS IT IS NOW (a changed or added tile fails until the audit is rerun);
//   2. every finding is settled: either fixed (so it no longer appears) or explained by a line in
//      tools/word-match-decisions.json ("<level>:<word>|<kind>": "why it stands");
//   3. the checks that need no reference: plain-kana readings, no word-list notes in the English,
//      a Mongolian tile, no Latin letters in Mongolian, balanced furigana that spells the example, no two tiles of a level reading the same
//      in Mongolian unless decided as true synonyms.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const tileHash = w => crypto.createHash('sha1').update(JSON.stringify(w)).digest('hex').slice(0, 12);
module.exports = async function run(page, assert) {
    const L = new Function(read('game-words.js') + ';return WORD_LEVELS')();
    const audit = new Map(JSON.parse(read('tools/word-match-audit.json')).map(r => [r.id, r]));
    const decided = JSON.parse(read('tools/word-match-decisions.json'));
    const problems = [];
    let tiles = 0, open = 0;
    for (const lv of L) {
        const seen = new Map();
        for (const w of lv.sets.flat()) {
            tiles++;
            const id = `${lv.level}:${w.jp}`;
            const a = audit.get(id);
            if (!a) { problems.push(`${id}: never audited, run tools/audit-word-match.js`); continue; }
            if (a.hash !== tileHash(w)) problems.push(`${id}: changed since its audit, rerun tools/audit-word-match.js`);
            for (const [kind, text] of a.findings) {
                const why = decided[`${id}|${kind}`];
                if (!why || why.length < 12) { open++; problems.push(`${id} ${kind}: ${text}`); }
            }
            if (!/^[\u3040-\u30ff\u30fc]+$/.test(w.reading)) problems.push(`${id}: reading «${w.reading}» is not plain kana`);
            if (/--|\(v\.[it]\.\)/.test(w.en)) problems.push(`${id}: word-list note in the English "${w.en}"`);
            if (!w.enMn || !w.enMn.trim()) problems.push(`${id}: no Mongolian tile`);
            if (/[A-Za-z]/.test(w.enMn + (w.meaningsMn || []).join(''))) problems.push(`${id}: Latin letters in the Mongolian tile`);
            const ex = w.example;
            if (ex) {
                if (!ex.enMn || /[A-Za-z]{2,}/.test(ex.enMn)) problems.push(`${id}: example's Mongolian missing or has Latin letters`);
                const opened = (ex.furigana.match(/<ruby>/g) || []).length, closed = (ex.furigana.match(/<\/ruby>/g) || []).length;
                if (opened !== closed) problems.push(`${id}: unbalanced furigana`);
                const plain = ex.furigana.replace(/<rp>.*?<\/rp>|<rt>.*?<\/rt>|<\/?ruby>/g, '');
                if (plain !== ex.jp) problems.push(`${id}: furigana text differs from the example`);
            }
            const k = w.enMn;
            if (seen.has(k) && !decided[`${lv.level}:${seen.get(k)}+${w.jp}|same`]) problems.push(`level ${lv.level}: ${seen.get(k)} and ${w.jp} both read «${k}»`);
            seen.set(k, w.jp);
        }
    }
    for (const key of Object.keys(decided)) {
        const id = key.split('|')[0];
        if (!id.includes('+') && !audit.has(id)) problems.push(`decision for ${id}, which is no tile: remove it`);
    }
    assert.ok(problems.length === 0, `${problems.length} Word Match content problems (${open} open audit findings):\n  ` + problems.slice(0, 40).join('\n  '));
    console.log(`      word match content: ${tiles} tiles audited, every finding settled`);
};
