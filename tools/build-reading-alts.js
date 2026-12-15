// Builds reading-alts.js and tools/reading-audit.md for the Dokkai Reader.
//
//   node tools/build-reading-alts.js <jmdict-eng.json> <kuromoji module dir>
//
// jmdict-eng.json is scriptin/jmdict-simplified's English JMdict (EDRDG, CC BY-SA 4.0,
// https://github.com/scriptin/jmdict-simplified/releases, ~120MB unpacked, NOT committed).
// kuromoji is `npm install kuromoji@0.1.2` anywhere outside the repo (no package.json here);
// pass the folder holding its package, e.g. .../node_modules/kuromoji.
//
// WHY: the reader matches what the phone's recognizer WRITES against each word's spelling and
// reading. The recognizer writes natural orthography, so a passage word in kana (わかる) heard
// right but written 分かる by the phone matched nothing, and the cursor stalled. This writes,
// per word, the other spellings JMdict lists for the SAME word at the SAME reading (and the
// common homophones written with other kanji, since the reader said the right sound), with the
// passage's own inflection carried over: 分かっ -> わかっ / 判っ.
//
// It also audits the passage data against JMdict and writes a worklist:
//   - readings: a kanji word whose stored reading JMdict does not list for that spelling
//   - glosses: an English gloss sharing no content word with any JMdict sense of the word
//   - Mongolian: printed beside each flagged gloss, since it was translated from the English
// The report is a WORKLIST, like tools/kanji-gloss-todo.md: nothing on the page reads it.

const fs = require('fs');
const path = require('path');

// An optional third argument writes, for testing only, the spellings a phone is LIKELY to
// produce: a common kanji form of an entry not marked "usually written in kana" (uk).
const [, , JM_PATH, KURO_DIR, LIKELY_OUT] = process.argv;
const likely = {};
if (!JM_PATH || !KURO_DIR) {
    console.error('usage: node tools/build-reading-alts.js <jmdict-eng.json> <kuromoji dir>');
    process.exit(1);
}
const kuromoji = require(path.resolve(KURO_DIR));
const ROOT = path.join(__dirname, '..');

function loadConst(file, name) {
    const t = fs.readFileSync(path.join(ROOT, file), 'utf8');
    const k = 'const ' + name + ' = ';
    return JSON.parse(t.slice(t.indexOf(k) + k.length).trim().replace(/;\s*$/, ''));
}
const hira = s => (s || '').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const KANJI = /[㐀-鿿々〆ヶ]/;
const KANA_ONLY = /^[ぁ-ゟー]+$/;

// ---- JMdict index ---------------------------------------------------------------------------
console.log('reading JMdict...');
const JM = JSON.parse(fs.readFileSync(JM_PATH, 'utf8'));
const byForm = new Map();      // written form (kanji or kana) -> entries
const byReading = new Map();   // kana -> entries
const add = (m, k, e) => { if (!m.has(k)) m.set(k, []); const a = m.get(k); if (!a.includes(e)) a.push(e); };
for (const e of JM.words) {
    for (const k of e.kanji) add(byForm, k.text, e);
    for (const r of e.kana) { add(byForm, r.text, e); add(byReading, hira(r.text), e); }
}
const isCommon = e => e.kanji.some(k => k.common) || e.kana.some(r => r.common);
// Readings an entry gives one written form (kana.appliesToKanji is ["*"] for "all").
function readingsFor(e, form) {
    if (e.kana.some(r => r.text === form)) return [hira(form)];
    return e.kana.filter(r => r.appliesToKanji.includes('*') || r.appliesToKanji.includes(form))
        .map(r => hira(r.text));
}
// Written forms an entry offers at one reading; search-only forms (sK) included, since the
// question is only "could a recognizer write this".
function formsAt(e, reading) {
    const r = e.kana.find(k => hira(k.text) === reading);
    if (!r) return [];
    const kanji = e.kanji.filter(k => r.appliesToKanji.includes('*') || r.appliesToKanji.includes(k.text))
        .map(k => k.text);
    return [...kanji, r.text];
}
const firstPos = e => (e.sense[0] && e.sense[0].partOfSpeech[0]) || '';

// ---- passages --------------------------------------------------------------------------------
const TRACKS = loadConst('reading-texts.js', 'READING_TRACKS');
const texts = [];
for (const tr of TRACKS) for (const l of tr.levels) for (const tx of l.texts) texts.push(tx);

kuromoji.builder({ dicPath: path.join(path.resolve(KURO_DIR), 'dict') }).build((err, tk) => {
    if (err) throw err;
    run(tk);
});

// Swap a lemma's inflection tail for the passage's: 分かる/分かっ + わかる -> わかっ.
function inflect(surface, lemma, alt) {
    let p = 0;
    while (p < surface.length && p < lemma.length && surface[p] === lemma[p]) p++;
    const lemmaTail = lemma.slice(p), surfTail = surface.slice(p);
    if (!lemmaTail) return alt + surfTail;          // surface extends the lemma
    if (!KANA_ONLY.test(lemmaTail) || (surfTail && !KANA_ONLY.test(surfTail))) return null;
    if (!alt.endsWith(lemmaTail)) return null;
    return alt.slice(0, alt.length - lemmaTail.length) + surfTail;
}
// Same, for readings: stored reading of the surface -> reading of the lemma.
function lemmaReading(surface, reading, lemma) {
    let p = 0;
    while (p < surface.length && p < lemma.length && surface[p] === lemma[p]) p++;
    const surfTail = surface.slice(p), lemmaTail = lemma.slice(p);
    if (surfTail && !KANA_ONLY.test(surfTail)) return null;
    if (lemmaTail && !KANA_ONLY.test(lemmaTail)) return null;
    if (!reading.endsWith(surfTail)) return null;
    return reading.slice(0, reading.length - surfTail.length) + lemmaTail;
}

const STOP = new Set('a an the to of in on at for by with be is are as or (something) something someone one etc'.split(' '));
const words = s => (s || '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-z' -]/g, ' ')
    .split(/[\s-]+/).filter(w => w.length > 1 && !STOP.has(w));
const stem = w => w.replace(/(ing|ed|es|s|ly)$/, '');

function run(tk) {
    // A homophone that is itself a word of some passage would let that word be mistaken for
    // this one, so none is taken.
    const SURFACES = new Set(texts.flatMap(tx => tx.words.filter(w => !w.sym).map(w => w.surface)));
    const alts = {};           // "surface|reading" -> [spellings]
    const readingIssues = new Map(), glossIssues = new Map(), notFound = new Map();
    let checkedReadings = 0, checkedGlosses = 0, tokens = 0;

    for (const tx of texts) {
        const full = tx.words.map(w => w.surface).join('');
        const kt = tk.tokenize(full);
        // char offset -> kuromoji token
        const at = [];
        let off = 0;
        for (const t of kt) { for (let i = 0; i < t.surface_form.length; i++) at[off + i] = t; off += t.surface_form.length; }

        off = 0;
        for (const w of tx.words) {
            const start = off; off += w.surface.length;
            if (w.sym) continue;
            tokens++;
            const t = at[start];
            const reading = hira(w.reading);
            // The lemma is only trusted when kuromoji's token starts where ours does and does not
            // run past it (ours may be longer: 一本一本, 七時半); otherwise use the surface itself.
            const aligned = t && at[start] === t && (start === 0 || at[start - 1] !== t)
                && t.surface_form.length <= w.surface.length;
            // Our token may hold kuromoji's word plus kana tails it cut off (忙しかっ + た): the
            // lemma is still kuromoji's as long as everything past its word is kana.
            const rest = aligned ? w.surface.slice(t.surface_form.length) : '';
            let lemma = aligned && t.basic_form !== '*' && (!rest || KANA_ONLY.test(rest))
                ? t.basic_form : w.surface;
            if (!byForm.has(lemma) && byForm.has(w.surface)) lemma = w.surface;

            const entries = (byForm.get(lemma) || []);
            const lr = lemmaReading(w.surface, reading, lemma);
            const key = w.surface + '|' + reading;

            // ---- readings check (kanji words only; a kana word's reading is its spelling) ----
            if (KANJI.test(w.surface)) {
                if (!entries.length) {
                    if (!notFound.has(key)) notFound.set(key, { w, tx: tx.id, lemma });
                } else {
                    checkedReadings++;
                    const ok = lr && entries.some(e => readingsFor(e, lemma).includes(lr));
                    if (!ok && !readingIssues.has(key)) {
                        const listed = [...new Set(entries.flatMap(e => readingsFor(e, lemma)))];
                        readingIssues.set(key, { w, tx: tx.id, lemma, lr, listed, kuro: t ? hira(t.reading) : '' });
                    }
                }
            }

            // ---- gloss check ----
            if (w.en && entries.length) {
                checkedGlosses++;
                const mine = new Set(words(w.en).map(stem));
                const match = entries.filter(e => !lr || e.kana.some(k => hira(k.text) === lr) || e.kanji.length === 0);
                const theirs = new Set((match.length ? match : entries)
                    .flatMap(e => e.sense.flatMap(s => s.gloss.flatMap(g => words(g.text).map(stem)))));
                // A shared 4-letter start counts (near/nearby, like/liking, precipit-), since the
                // question is "same sense?", not "same wording?".
                const pre = x => x.slice(0, 4);
                const theirPre = new Set([...theirs].filter(x => x.length >= 4).map(pre));
                const shares = [...mine].some(x => theirs.has(x) || (x.length >= 4 && theirPre.has(pre(x))));
                if (mine.size && !shares && !glossIssues.has(key)) {
                    const jm = (match.length ? match : entries)[0].sense.slice(0, 3)
                        .map(s => s.gloss.map(g => g.text).join(', ')).join(' / ');
                    // Does the stored gloss belong to ANOTHER word with the same sound? That is
                    // the shape of the original generator's mistake: looked up by reading.
                    let homophone = null;
                    for (const e of byReading.get(lr || reading) || []) {
                        if (entries.includes(e)) continue;
                        const g = new Set(e.sense.flatMap(s => s.gloss.flatMap(x => words(x.text).map(stem))));
                        const gp = new Set([...g].filter(x => x.length >= 4).map(pre));
                        if ([...mine].some(x => g.has(x) || (x.length >= 4 && gp.has(pre(x))))) {
                            homophone = (e.kanji[0] || e.kana[0]).text; break;
                        }
                    }
                    // the sentence it sits in, for judging the rest by hand
                    let a = tx.words.indexOf(w), b = a;
                    while (a > 0 && !/[。！？]/.test(tx.words[a - 1].surface)) a--;
                    while (b < tx.words.length - 1 && !/[。！？]/.test(tx.words[b].surface)) b++;
                    const ctx = tx.words.slice(a, b + 1).map(x => x === w ? '【' + x.surface + '】' : x.surface).join('');
                    glossIssues.set(key, { w, tx: tx.id, jm, homophone, ctx, pos: t ? t.pos + '/' + t.pos_detail_1 : '' });
                }
            }

            // ---- alternative spellings ----
            // The same surface|reading can be two words (いい good / いい from 言う), so the
            // spellings of every occurrence are merged under the one key the page looks up.
            if (!lr) continue;
            const set = new Set(alts[key] || []);
            // the same word: entries holding this lemma at this reading
            // A kana lemma names every entry spelled that way (とき: 時, 斎, 鬨, 鯨波...), so for
            // one only common entries, and their common spellings, are taken.
            // kuromoji's lemma can be wrong (it reads the いい of といいです as 言う), so the word
            // is also looked up exactly as written when JMdict has that form.
            // A word the passage writes in KANA is where this goes wrong: the particle は is also
            // 羽 (feather), て is 手 (hand), ました is 増した. Such a spelling lets a particle find
            // itself inside the next word (て in 手伝って) and drag the cursor on. So a kana word
            // gets kanji only when kuromoji calls it a content word and the JMdict entry is the
            // same part of speech; particles, auxiliaries and dependent pieces get none at all.
            const kanaWord = KANA_ONLY.test(w.surface);
            if (kanaWord && (!aligned || /助詞|助動詞|記号|フィラー/.test(t.pos) || /非自立|接尾|数/.test(t.pos_detail_1))) {
                if (alts[key] === undefined) delete alts[key];
                continue;
            }
            const POS = { 名詞: /^(n|pn|adj-na|adj-no|vs)/, 動詞: /^v/, 形容詞: /^adj-i/, 副詞: /^adv/,
                連体詞: /^(adj-pn|adj-f)/, 接続詞: /^conj/, 感動詞: /^int/ };
            const posOk = e => !kanaWord || (POS[t.pos] && e.sense.some(x => x.partOfSpeech.some(p => POS[t.pos].test(p))));
            let lookups = [[lemma, entries, lr]];
            if (lemma !== w.surface && byForm.has(w.surface)) lookups.push([w.surface, byForm.get(w.surface), reading]);
            // Even then a kana spelling does not say WHICH word it is (いる: 居る 射る 入る 鋳る).
            // A word usually written in kana (JMdict's "uk": 居る, 其処 "there", 沢山) is what a
            // kana spelling almost always means, so when one competes it wins; then exactly one
            // candidate must remain, or the word gets no kanji at all.
            if (kanaWord) {
                const cands = new Set();
                for (const [lem, ents, lrd] of lookups) for (const e of ents)
                    if (e.kana.some(k => hira(k.text) === lrd) && isCommon(e) && posOk(e)) cands.add(e);
                const uk = [...cands].filter(e => e.sense[0].misc.includes('uk'));
                const chosen = uk.length ? uk : [...cands];
                lookups = chosen.length === 1
                    ? lookups.map(([lem, ents, lrd]) => [lem, ents.filter(e => e === chosen[0]), lrd]) : [];
            }
            for (const [lem, ents, lrd] of lookups) {
                const kanaLemma = KANA_ONLY.test(lem);
                for (const e of ents) {
                    if (!e.kana.some(k => hira(k.text) === lrd)) continue;
                    if (kanaLemma && !isCommon(e)) continue;
                    if (!posOk(e)) continue;
                    for (const f of formsAt(e, lrd)) {
                        const k = e.kanji.find(x => x.text === f);
                        if (k && (k.tags.includes('sK') || (kanaLemma && !k.common))) continue;
                        const s = inflect(w.surface, lem, f); if (s) set.add(s);
                        if (s && k && k.common && KANA_ONLY.test(w.surface) && !e.sense.some(x => x.misc.includes('uk')))
                            (likely[w.surface + '|' + reading] ||= new Set()).add(s);
                    }
                }
            }
            // homophones in other kanji: common entries with the same reading and the same first
            // part of speech. The reader said the right sound; the phone chose the other kanji.
            // Only for readings of 2+ kana, and only when the passage word is itself in kanji or
            // the lemma reading is long enough that a collision is not a particle.
            // A word the passage writes in kana is not getting a kanji the phone misheard, so
            // this is for kanji words only -- and only usual spellings, never rare, outdated,
            // irregular or search-only ones (いい would otherwise take 怡々 and 飯).
            const pos = entries[0] ? firstPos(entries[0]) : '';
            const ODD = ['rK', 'sK', 'oK', 'iK', 'ateji'];
            if (KANJI.test(w.surface) && lr.length >= 3 && pos) {
                for (const e of byReading.get(lr) || []) {
                    if (!isCommon(e) || firstPos(e) !== pos) continue;
                    for (const k of e.kanji) {
                        if (!k.common || k.tags.some(t => ODD.includes(t))) continue;
                        const r = e.kana.find(x => hira(x.text) === lr);
                        if (!r || !(r.appliesToKanji.includes('*') || r.appliesToKanji.includes(k.text))) continue;
                        const s = inflect(w.surface, lemma, k.text);
                        if (s && !SURFACES.has(s) && !SURFACES.has(k.text)) set.add(s);
                    }
                }
            }
            set.delete(w.surface); set.delete(reading);
            // digits are folded on the page's side, and over-long forms are never a single word
            for (const s of [...set]) if (s.length > 12 || /[0-9０-９]/.test(s)) set.delete(s);
            if (set.size) alts[key] = [...set].slice(0, 16);
        }
    }

    // ---- spellings JMdict cannot give ----
    // JMdict files いい (good) as an entry of its own with no kanji, and 良い under よい, so nothing
    // above learns that a phone writes the いい of 気持ちのいい as 良い -- which Google does, every
    // time (found by replaying its real transcripts). Added by hand, merged with anything found.
    // ともに is a particle phrase to kuromoji and so gets nothing above, but Google writes と共に (real
    // speakers, FLEURS, 2026-12-15).
    const MANUAL = { 'いい|いい': ['良い', 'よい', '好い'], 'ともに|ともに': ['共に'], 'とともに|とともに': ['と共に'] };
    for (const [k, v] of Object.entries(MANUAL)) alts[k] = [...new Set([...(alts[k] || []), ...v])];

    // ---- write reading-alts.js ----
    const header = `// GENERATED by tools/build-reading-alts.js -- do not edit by hand.
// Other spellings a speech recognizer may write for each Dokkai Reader word, keyed
// "surface|reading": JMdict's other written forms of the same word at the same reading, and
// common homophones in other kanji, each carrying the passage's own inflection.
// Derived from JMdict (EDRDG, CC BY-SA 4.0); see LICENSE section 2 and credits.html.
`;
    if (LIKELY_OUT) fs.writeFileSync(LIKELY_OUT, JSON.stringify(Object.fromEntries(
        Object.entries(likely).map(([k, v]) => [k, [...v]]))));
    fs.writeFileSync(path.join(ROOT, 'reading-alts.js'),
        header + 'const READING_ALTS = ' + JSON.stringify(alts) + ';\n');

    // ---- write the audit worklist ----
    const L = [];
    const row = (o, extra) => `| ${o.w.surface} | ${o.w.reading} | ${extra} | ${o.tx} |`;
    L.push('# Dokkai Reader data audit against JMdict', '',
        'GENERATED by `tools/build-reading-alts.js`. A WORKLIST: nothing on the page reads it.',
        'Each row is a candidate, not a verdict -- JMdict is a dictionary, the passages are text,',
        'and kuromoji cuts words differently from it in places. Check each against jisho.org.', '',
        `Words: ${tokens}. Kanji readings checked: ${checkedReadings}. English glosses checked: ${checkedGlosses}.`,
        `Spellings added for the matcher: ${Object.keys(alts).length} words.`, '');
    L.push(`## Readings JMdict does not list (${readingIssues.size})`, '',
        '| word | stored reading | JMdict lists (for the dictionary form) | text |', '|---|---|---|---|');
    for (const o of readingIssues.values()) L.push(row(o, `${o.lemma}: ${o.listed.join('、') || '-'}`));
    const homo = [...glossIssues.values()].filter(o => o.homophone);
    const other = [...glossIssues.values()].filter(o => !o.homophone);
    L.push('', `## Glosses belonging to a DIFFERENT word with the same sound (${homo.length})`, '',
        'The stored meaning matches another JMdict word read the same way, and not this one.', '',
        '| word | reading | stored English / Mongolian | matches | sentence | text |', '|---|---|---|---|---|---|');
    for (const o of homo) L.push(`| ${o.w.surface} | ${o.w.reading} | **${o.w.en}** / ${o.w.enMn || '-'} | ${o.homophone} | ${o.ctx} | ${o.tx} |`);
    L.push('', `## Other glosses sharing no word with JMdict (${other.length})`, '',
        'Often an idiom read in context (年を取る "grow older"), which is fine. Judge by the sentence.', '',
        '| word | reading | stored English / Mongolian vs JMdict | sentence | text |', '|---|---|---|---|---|');
    for (const o of other) L.push(`| ${o.w.surface} | ${o.w.reading} | **${o.w.en}** / ${o.w.enMn || '-'} vs. ${o.jm.replace(/\|/g, '/')} | ${o.ctx} | ${o.tx} |`);
    L.push('', `## Kanji words JMdict has no entry for (${notFound.size})`, '',
        'Usually a compound kuromoji kept whole, or a name. Readings unchecked.', '',
        '| word | reading | looked up as | text |', '|---|---|---|---|');
    for (const o of notFound.values()) L.push(row(o, o.lemma));
    fs.writeFileSync(path.join(__dirname, 'reading-audit.md'), L.join('\n') + '\n');

    console.log({ tokens, checkedReadings, readingIssues: readingIssues.size, checkedGlosses,
        glossIssues: glossIssues.size, notFound: notFound.size, altWords: Object.keys(alts).length,
        bytes: fs.statSync(path.join(ROOT, 'reading-alts.js')).size });
}
