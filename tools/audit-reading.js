// Audits the Dokkai Reader's passages (reading-texts.js) against outside references.
//
//   node --max-old-space-size=4096 tools/audit-reading.js <jmdict-eng.json> <kuromoji dir> <pri.json> [wikinews.txt]
//
// jmdict-eng.json: scriptin/jmdict-simplified (the data Jisho and Takoboto show), NOT committed.
// kuromoji dir:    the folder holding the kuromoji package (npm install kuromoji@0.1.2, outside the repo).
// pri.json:        {written form: [JMdict priority tags]} (nfNN = Mainichi Shimbun frequency band,
//                  nf01 = the 500 commonest words; news1/ichi1/spec1 = common). Built from JMdict_e.
// wikinews.txt:    optional, plain Japanese news text; used only to print how often a flagged
//                  construction appears in real news, beside the row.
//
// It writes its findings into tools/reading-audit.md BELOW the marker line, keeping whatever
// tools/build-reading-alts.js wrote above it (run that builder first: it rewrites the file).
// A WORKLIST, like the builder's: nothing on the page reads it. Every row is a candidate.
//
// Checks, per passage (72) and per token:
//   1. PARSE   every sentence through kuromoji; a word kuromoji does not know (word_type
//              UNKNOWN) is either a typo, a rare word or a machine-made form.
//   2. READING each token's stored reading against kuromoji's reading IN CONTEXT, wherever the
//              token's span is exactly one or more kuromoji tokens.
//   3. GLOSS   each token's English against the JMdict senses of ITS OWN word (the lemma kuromoji
//              gives in context, at the stored reading). Flags: HOMOPHONE (matches another word
//              read the same way, not this one), NEIGHBOUR (matches the word next to it better
//              than its own -- the 正味 "net weight" fault), NONE (shares no word with any sense).
//   4. MONGOLIAN each token's Mongolian against the site's own dictionary (mnjp-senses.js /
//              mnjp-data.js) for the same word; and EN vs MN naming different senses.
//   5. HOLES   a content word (noun, verb, adjective, adverb) with no gloss at all.
//   6. LEVEL   per passage: share of kanji above the level label (kanji-index.js lv, else grade),
//              share of words outside JMdict's common tags; outliers against the level label.
//   7. CONSISTENCY the same word + reading glossed differently in different passages.
// The passages carry no sentence translations (only per-token glosses and a title), so there is
// no sentence-translation check; the title is listed in the level table.

const fs = require('fs');
const path = require('path');
const [, , JM_PATH, KURO_DIR, PRI_PATH, NEWS_PATH] = process.argv;
if (!JM_PATH || !KURO_DIR || !PRI_PATH) {
    console.error('usage: node tools/audit-reading.js <jmdict-eng.json> <kuromoji dir> <pri.json> [wikinews.txt]');
    process.exit(1);
}
const ROOT = path.join(__dirname, '..');
// READING_TEXTS / AUDIT_OUT (env) point it at another copy, to prove a check fails on an old build.
const OUT = process.env.AUDIT_OUT || path.join(ROOT, 'tools', 'reading-audit.md');
const MARK = '<!-- audit-reading.js: everything below this line is written by tools/audit-reading.js -->';
const kuromoji = require(path.resolve(KURO_DIR));
const load = (file, name) => new Function(fs.readFileSync(path.resolve(ROOT, file), 'utf8') + ';return ' + name)();
const hira = s => (s || '').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const KANJI = /[㐀-鿿々〆]/g;
const KANA_ONLY = /^[ぁ-ゟー]+$/;

console.log('reading JMdict...');
const JM = JSON.parse(fs.readFileSync(JM_PATH, 'utf8'));
const byForm = new Map(), byReading = new Map();
const add = (m, k, e) => { if (!m.has(k)) m.set(k, []); const a = m.get(k); if (!a.includes(e)) a.push(e); };
for (const e of JM.words) {
    for (const k of e.kanji) add(byForm, k.text, e);
    for (const r of e.kana) { add(byForm, r.text, e); add(byReading, hira(r.text), e); }
}
const PRI = JSON.parse(fs.readFileSync(PRI_PATH, 'utf8'));
const NEWS = NEWS_PATH && fs.existsSync(NEWS_PATH) ? fs.readFileSync(NEWS_PATH, 'utf8') : '';
const newsCount = s => { if (!NEWS || !s) return ''; let n = 0, i = 0; while ((i = NEWS.indexOf(s, i)) >= 0) { n++; i += s.length; } return n; };

const TRACKS = load(process.env.READING_TEXTS || 'reading-texts.js', 'READING_TRACKS');
const KI = load('kanji-index.js', 'KANJI_INDEX');
const SENSES = load('mnjp-senses.js', 'MNJP_SENSES');
const MNJP = load('mnjp-data.js', 'MNJP_ENTRIES');
const mnjpBy = new Map();
for (const e of MNJP) add(mnjpBy, e.jp, e);

const STOP = new Set('a an the to of in on at for by with be is are as or etc its that this something someone somebody sth from into'.split(' '));
const enWords = s => (s || '').toLowerCase().replace(/\bi\b/g, 'me').replace(/\([^)]*\)/g, ' ').replace(/[^a-z' -]/g, ' ')
    .split(/[\s-]+/).filter(w => w.length > 1 && !STOP.has(w));
const stem = w => w.length < 4 ? w : w.replace(/(ies)$/, 'y').replace(/(ity|ness|ment|ing|ed|es|s|ly|er|al)$/, '');
const enSet = s => new Set(enWords(s).map(stem));
// Two stems match when equal, or one starts the other and the shorter has 4+ letters (near/nearby).
const overlap = (a, b) => { let n = 0; for (const x of a) { if (b.has(x)) { n++; continue; } if (x.length >= 4) for (const y of b) if (y.length >= 4 && (y.startsWith(x) || x.startsWith(y))) { n++; break; } } return n; };
// Mongolian: compare word stems (first 4 letters), since case endings change the tail.
const MN_STOP = new Set(['байх', 'болох', 'хийх', 'зүйл', 'юм', 'нь', 'бол', 'их', 'маш', 'нэг']);
const mnSet = s => new Set((s || '').toLowerCase().replace(/\([^)]*\)/g, ' ').split(/[^а-яёөү]+/)
    .filter(w => w.length > 2 && !MN_STOP.has(w)).map(w => w.slice(0, 4)));

function readingsFor(e, form) {
    if (e.kana.some(r => r.text === form)) return [hira(form)];
    return e.kana.filter(r => r.appliesToKanji.includes('*') || r.appliesToKanji.includes(form)).map(r => hira(r.text));
}
const senseText = s => s.gloss.map(g => g.text).join('; ');

function lemmaReading(surface, reading, lemma) {
    let p = 0;
    while (p < surface.length && p < lemma.length && surface[p] === lemma[p]) p++;
    const surfTail = surface.slice(p), lemmaTail = lemma.slice(p);
    if (surfTail && !KANA_ONLY.test(surfTail)) return null;
    if (lemmaTail && !KANA_ONLY.test(lemmaTail)) return null;
    if (!reading.endsWith(surfTail)) return null;
    return reading.slice(0, reading.length - surfTail.length) + lemmaTail;
}

// Kanji level: kanji-index lv (N5..N1) where filed, else from school grade (rough), else rare.
const LV = { N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 };
function kanjiLevel(c) {
    const k = KI[c];
    if (!k) return 0;                         // outside the site's 1,550: treat as N1+
    if (k.lv && LV[k.lv]) return LV[k.lv];
    const g = k.gr || 9;                      // grade 1-2 ~N5, 3 ~N4, 4-6 ~N3, 8 (secondary) ~N2
    return g <= 2 ? 5 : g === 3 ? 4 : g <= 6 ? 3 : 2;
}
const nfRank = w => { const t = PRI[w]; if (!t) return null; const nf = t.find(x => /^nf\d\d$/.test(x)); return nf ? +nf.slice(2) : (t.length ? 50 : null); };

// Does a JMdict sense's part of speech fit what kuromoji says the token is IN THIS SENTENCE?
// This is what keeps の from being glossed as 野 "field", or さん as 酸 "acid".
function posFits(kpos, kpos1, sensePos) {
    const has = re => sensePos.some(p => re.test(p));
    if (kpos === '助詞') return has(/^(prt|conj|exp)$/);
    if (kpos === '助動詞') return has(/^(aux|aux-v|aux-adj|cop|exp|suf|v|adj-i)/);
    if (kpos === '動詞') return has(/^(v|aux-v|exp)/);
    if (kpos === '形容詞') return has(/^(adj-i|aux-adj|exp)/);
    if (kpos === '副詞') return has(/^(adv|exp|n)/);
    if (kpos === '連体詞') return has(/^(adj-pn|pn|exp|adj)/);
    if (kpos === '接頭詞') return has(/^(pref|n)/);
    if (kpos === '名詞' && kpos1 === '非自立') return true;
    if (kpos === '名詞' && kpos1 === '接尾') return has(/^(suf|n-suf|ctr)/);
    if (kpos === '名詞') return has(/^(n|adj-na|adj-no|pn|adv|vs|exp|adj-f|ctr|suf)/);
    return true;
}
// Rows checked by hand and accepted: kuromoji (IPADIC) is wrong on these readings in context.
const KNOWN_READING = new Set(['好き|ずき', '一冊|いっさつ', '一週間|いっしゅうかん', '一人|ひとり', '目覚まし時計|めざましどけい',
    '七時半|しちじはん', '長い間|ながいあいだ', '山道|やまみち', '投票所|とうひょうじょ', '一票|いっぴょう', '一本一本|いっぽんいっぽん']);
// Gloss rows checked by hand and accepted ("surface|English"), so the worklist shrinks to what is open.
const ACCEPTED_GLOSS = new Set([
    'かけ|to call out',            // 声をかける: 掛ける "to call out to", not 書ける
    'つか|to be settled (取り返しがつかない: cannot be undone)', // 付く, usually written in kana in this phrase
    // 2026-12-23 review: the gloss is right in its sentence (an idiom, a paraphrase, an inflection)
    "いい|good",
    "いえ|even so (とはいえ)",
    "うまく|well",
    "おかげ|thanks or owing to",
    "おかげ|thanks to",
    "こういう|this kind of",
    "そう|looking (as if)",
    "そう|so, like that",
    "それ|that one",
    "だからこそ|precisely because",
    "つい|inadvertently",
    "ない|there isn't",
    "まま|as it is",
    "不在|absent",
    "乗っ|to ride",
    "乱れ|corruption",
    "乱れ|to be disrupted",
    "代わり|instead (代わりに)",
    "伐ら|to be felled",
    "何|anything",
    "働きすぎ|overworking",
    "元気|cheer",
    "利用者|users (here: passengers)",
    "化|turning into (suffix)",
    "周り|those around",
    "国民|the public",
    "夕方|late afternoon (typically just before dinner time)",
    "大きな|serious",
    "大切さ|importance",
    "大変|tough",
    "失わ|to be lost",
    "好き|fond of",
    "好き|to like",
    "嫌がら|reluctant",
    "後|afterwards",
    "必ず|surely",
    "思い切っ|to take the plunge",
    "求め|to be called for",
    "流さ|to be swept along (流される: to be swayed)",
    "流れ|to be broadcast",
    "準備|prepare",
    "無理|overdoing it (無理をする: to push oneself)",
    "痛い|hurt",
    "真面目|diligent",
    "節約|thrift",
    "自分|one's own",
    "荷物|belongings",
    "行わ|to be held",
    "見舞わ|to be struck by (見舞われる)",
    "言葉遣い|way of speaking",
    "話し|to say",
    "語ら|to be spoken of",
    "速さ|speed",
    "選ば|to be chosen",
    "重視|to value",
    "間|meanwhile",
    "間|period (長い間: for a long time)",
    "降り|to fall",
    "飛行士|aviator (宇宙飛行士: astronaut)",
    "高さ|height (here: high prices)",
]);
// Mongolian rows checked by hand and accepted ("surface|Mongolian"): a synonym of the dictionary's word, or the sense the sentence needs.
const ACCEPTED_MN = new Set([
    "いい|сайхан",
    "いつになく|ер бусын",
    "いつまでも|төгсгөлгүй",
    "うまく|сайн",
    "かけ|дуудах",
    "じっと|анхааралтай",
    "ずっと|удаан хугацаанд",
    "そう|тэгж",
    "中|дунд",
    "乗る|суух (зөвлөгөө өгөх)",
    "人|хүмүүс",
    "便利さ|тав тухтай байдал",
    "出|гарах",
    "切れる|хурц (ухаан хурц)",
    "初めて|сая",
    "包ま|бүрхэгдэх",
    "周辺|орчны",
    "図ら|эрэлхийлэх",
    "大きく|ихээхэн",
    "大きな|ноцтой",
    "大切さ|ач холбогдол",
    "好き|таалагдах",
    "姿|хэлбэр",
    "嫌|тааламжгүй",
    "字|бичсэн үсэг",
    "実行|хэрэгжүүлэх",
    "家|мэргэжилтэн (дагавар)",
    "寝よう|унтах",
    "小さい|бага",
    "感心|биширэл",
    "成長|өсөлт",
    "持っ|тээх",
    "持って|тээх",
    "早く|хурдан",
    "昔|хуучин үе",
    "最初|эхний",
    "最初|эхэндээ",
    "気|мэдрэмж",
    "求める|хүсэх",
    "流れ|цацагдах",
    "無理|хүч хэтрүүлэх",
    "珍しい|ер бусын",
    "痛い|өвдсөн",
    "確か|үнэхээр",
    "磨い|(шүдээ) угаах",
    "祝日|нийтийн амралт",
    "私たち|бид",
    "移動|зорчих",
    "置く|барих",
    "考え|бодох",
    "考える|бодох",
    "職人|урч",
    "自分|өөрийн",
    "話|яриа",
    "近い|ойрын",
    "通り|ёсоор (яг тийм)",
    "頑張り|чармайх",
]);
const JLPT = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'jlpt-levels.json'), 'utf8')); } catch (e) { return {}; } })();

const CONTENT_POS = new Set(['名詞', '動詞', '形容詞', '副詞', '連体詞']);
const SKIP_POS1 = new Set(['非自立', '数', '代名詞', '接尾', '特殊', '固有名詞']);

// Sentences a reviewer judged unnatural or doubtful, left for the author (changing a sentence
// changes what the reader must say, and the matcher's data with it). [text, sentence, note, phrases to count in the news text]
const DOUBTFUL = [
    ['advanced-l9-2', '風邪で頭が痛い。', 'present tense inside a past narrative (a Tatoeba anchor kept verbatim); reads as a quotation dropped in', []],
    ['advanced-l4-2', '今日もきっかり五時に帰宅していきました。', '帰宅していく is unusual; 帰っていきました or 帰宅しました', ['帰宅していき', '帰っていき', '帰宅しました']],
    ['foundation-l12-2', '字は前より小さくなっていましたが、内容はとても元気そうでした。', 'the CONTENT "seemed healthy": 文面からはとても元気そうでした would say what is meant', ['文面から']],
    ['advanced-l10-3', '治安部隊が出動し、数日にわたる緊張状態が続いたが、暴動が治まった。', '…が続いたが、やがて暴動は収まった reads better; 収まる is the usual verb for a riot', ['暴動が収ま', '暴動が治ま']],
    ['advanced-l11-3', '開発の名のもとに、そうした木々が…', 'そうした is cut into two tokens, そうし + た', []],
];

kuromoji.builder({ dicPath: path.join(path.resolve(KURO_DIR), 'dict') }).build((err, tk) => { if (err) throw err; run(tk); });

function run(tk) {
    const rows = { unknown: [], reading: [], homophone: [], neighbour: [], none: [], kana: [], mn: [], enmn: [], hole: [] };
    const level = [];
    const glossesOf = new Map();
    let tokens = 0, sentences = 0, readChecked = 0, glossChecked = 0, mnChecked = 0;

    for (const tr of TRACKS) for (const lv of tr.levels) for (const tx of lv.texts) {
        const words = tx.words;
        const full = words.map(w => w.surface).join('');
        const kt = tk.tokenize(full);
        const startOf = new Map(), endOf = new Map(), at = [];
        let off = 0;
        kt.forEach((t, i) => { startOf.set(off, i); for (let j = 0; j < t.surface_form.length; j++) at[off + j] = i; off += t.surface_form.length; endOf.set(off, i); });
        // sentences, for context columns
        const sentOf = [];
        let cur = [], sents = [];
        words.forEach((w, i) => { cur.push(i); sentOf[i] = sents.length; if (w.sym && /[。！？!?]/.test(w.surface)) { sents.push(cur); cur = []; } });
        if (cur.length) sents.push(cur);
        sentences += sents.length;
        const sentText = (i, mark) => sents[sentOf[i]].map(j => j === mark ? '【' + words[j].surface + '】' : words[j].surface).join('');

        for (const t of kt) if (t.word_type === 'UNKNOWN' && !/^[\s、。！？「」『』（）・ー\d０-９a-zA-Zａ-ｚＡ-Ｚ]+$/.test(t.surface_form)) {
            rows.unknown.push([t.surface_form, tx.id]);
        }

        // per-token
        const offs = [];
        off = 0;
        for (const w of words) { offs.push(off); off += w.surface.length; }
        const entriesOf = [];
        words.forEach((w, i) => {
            if (w.sym) return;
            tokens++;
            const s = offs[i], e = s + w.surface.length;
            const a = startOf.get(s), b = endOf.get(e);
            const exact = a !== undefined && b !== undefined && b >= a;
            // 2. reading
            if (exact) {
                const kr = hira(kt.slice(a, b + 1).map(t => t.reading || t.surface_form).join(''));
                if (/[一-鿿]/.test(w.surface) && kr && kr !== hira(w.reading) && !KNOWN_READING.has(w.surface + '|' + hira(w.reading)) && !kt.slice(a, b + 1).some(t => !t.reading)) {
                    rows.reading.push([w.surface, w.reading, kr, sentText(i, i), tx.id]);
                }
                if (/[一-鿿]/.test(w.surface)) readChecked++;
            }
            // lemma
            const t0 = exact ? kt[a] : kt[at[s]];
            let lemma = w.surface, pos = t0 ? t0.pos : '', pos1 = t0 ? t0.pos_detail_1 : '';
            if (exact && a === b && t0.basic_form !== '*') lemma = t0.basic_form;
            else if (exact && b > a && t0.basic_form !== '*') {
                const tail = w.surface.slice(t0.surface_form.length);
                if (KANA_ONLY.test(tail)) lemma = t0.basic_form;
            }
            const lr = lemma === w.surface ? hira(w.reading) : lemmaReading(w.surface, hira(w.reading), lemma);
            let own = (byForm.get(lemma) || []).concat(lemma !== w.surface ? (byForm.get(w.surface) || []) : []);
            if (lr) {
                const f = own.filter(en => readingsFor(en, lemma).includes(lr) || readingsFor(en, w.surface).includes(hira(w.reading)));
                if (f.length) own = f;
            }
            entriesOf[i] = { own, lemma, lr, pos, pos1 };
            // 5. holes (demonstratives, できる and the auxiliaries are left unglossed throughout, on purpose)
            if (!w.en && CONTENT_POS.has(pos) && !SKIP_POS1.has(pos1) && !(pos === '動詞' && pos1 === '非自立')
                && !/^(する|ある|いる|なる|いう|こと|もの|ない|よう|ところ|みる|くる|いく|おく|しまう|くれる|もらう|あげる|ため|はず|わけ|つもり|まま|ほう|ころ|とき|うち|ほど|くらい|ぐらい|その|この|あの|そうした|できる|しれる|どう|よく|そう|れる|さ|は|た)$/.test(lemma)
                && !/^(その|この|そうし|でき|しれ|れ|さ|た|は)$/.test(w.surface)) {
                rows.hole.push([w.surface, w.reading, pos, sentText(i, i), tx.id]);
            }
        });

        // 3/4 glosses
        words.forEach((w, i) => {
            if (w.sym || !w.en) return;
            const { own, lemma, lr, pos, pos1 } = entriesOf[i];
            glossChecked++;
            const key = lemma + '|' + (lr || w.reading);
            if (!glossesOf.has(key)) glossesOf.set(key, new Map());
            const gm = glossesOf.get(key), gk = w.en + ' / ' + (w.enMn || '');
            if (!gm.has(gk)) gm.set(gk, []);
            gm.get(gk).push(tx.id);

            const g = enSet(w.en);
            if (!g.size) return;
            let best = 0, bestSense = null, bestEntry = null;
            const fitting = own.flatMap(en => en.sense.map(s => [en, s])).filter(([, s]) => posFits(pos, pos1, s.partOfSpeech));
            const kanaFriendly = (en, s) => !en.kanji.length || en.sense.some(x => (x.misc || []).includes('uk'))
                || (!en.kanji.some(k => k.common) && en.kana.some(k => k.text === w.surface && k.common));
            const pool = (fitting.length ? fitting : own.flatMap(en => en.sense.map(s => [en, s])))
                .sort((a, b) => KANA_ONLY.test(w.surface) ? kanaFriendly(...b) - kanaFriendly(...a) : 0);
            for (const [en, s] of pool) { const o = overlap(g, enSet(senseText(s))); if (o > best) { best = o; bestSense = s; bestEntry = en; } }
            // A word the passage writes in kana, glossed with a sense of a word normally written in
            // kanji (no "uk" tag): たび glossed as 旅 "travel" when it is 度 "each time".
            // Flagged only when another word of that spelling, one written in kana, also fits the
            // part of speech: that is the word the passage most likely means.
            if (best && KANA_ONLY.test(w.surface) && !kanaFriendly(bestEntry, bestSense) && !ACCEPTED_GLOSS.has(w.surface + '|' + w.en)
                && fitting.some(([en, s]) => en !== bestEntry && kanaFriendly(en, s))) {
                rows.kana.push([w.surface, w.reading, w.en + ' / ' + (w.enMn || ''), bestEntry.kanji[0].text + ': ' + senseText(bestSense).slice(0, 80), pos + (pos1 && pos1 !== '*' ? '/' + pos1 : ''), sentText(i, i), tx.id]);
            }
            if (best === 0 && own.length && !ACCEPTED_GLOSS.has(w.surface + '|' + w.en)) {
                // homophone?
                const hom = (byReading.get(lr || hira(w.reading)) || []).filter(en => !own.includes(en));
                let hb = 0, hw = null;
                for (const en of hom) for (const s of en.sense) { const o = overlap(g, enSet(senseText(s))); if (o > hb) { hb = o; hw = en; } }
                const ownSenses = own.slice(0, 2).map(en => en.sense.slice(0, 3).map(senseText).join(' / ')).join(' || ').slice(0, 220);
                if (hw) rows.homophone.push([w.surface, w.reading, w.en + ' / ' + (w.enMn || ''), (hw.kanji[0] || hw.kana[0]).text, ownSenses, sentText(i, i), tx.id]);
                else rows.none.push([w.surface, w.reading, w.en + ' / ' + (w.enMn || ''), ownSenses, sentText(i, i), tx.id]);
            }
            // neighbour
            for (const j of [i - 1, i + 1, i - 2, i + 2]) {
                const n = words[j];
                if (!n || n.sym || !entriesOf[j] || !entriesOf[j].own.length) continue;
                if (!/[一-鿿]/.test(n.surface)) continue;
                let nb = 0;
                for (const en of entriesOf[j].own) for (const s of en.sense.slice(0, 3)) nb = Math.max(nb, overlap(g, enSet(senseText(s))));
                const nset = new Set();
                for (const en of entriesOf[j].own) for (const s of en.sense.slice(0, 3)) for (const x of enSet(senseText(s))) nset.add(x);
                const extra = [...g].filter(x => nset.has(x) && !own.some(en => en.sense.some(s => enSet(senseText(s)).has(x))));
                if (extra.length && g.size > 1) { rows.neighbour.push([w.surface, w.reading, w.en + ' / ' + (w.enMn || ''), n.surface, extra.join(','), sentText(i, i), tx.id]); break; }
            }
            // Mongolian
            if (w.enMn) {
                const cands = [lemma, w.surface, lemma + 'する'];
                let dict = null, dname = '';
                for (const c of cands) if (SENSES[c]) { dict = SENSES[c]; dname = c; break; }
                if (dict && !ACCEPTED_MN.has(w.surface + '|' + w.enMn)) {
                    mnChecked++;
                    const m = mnSet(w.enMn);
                    const mnHit = dict.map((s, k) => overlap(m, mnSet(s[1])) ? k : -1).filter(k => k >= 0);
                    const enHit = dict.map((s, k) => overlap(g, enSet(s[2])) ? k : -1).filter(k => k >= 0);
                    if (!mnHit.length && m.size) rows.mn.push([w.surface, w.en, w.enMn, dname + ': ' + dict.map(s => s[1]).join(' | ').slice(0, 160), sentText(i, i), tx.id]);
                    else if (mnHit.length && enHit.length && !mnHit.some(k => enHit.includes(k))) rows.enmn.push([w.surface, w.en, w.enMn, dict.map((s, k) => k + ':' + s[1] + ' (' + s[2] + ')').join(' | ').slice(0, 200), sentText(i, i), tx.id]);
                }
            }
        });

        // 6. level
        const kanji = (full.match(KANJI) || []);
        const ks = [...new Set(kanji)];
        const hint = LV[lv.hint] || 3;
        const above = ks.filter(c => kanjiLevel(c) < hint - (hint === 5 ? 1 : 0) - 0);
        const content = words.filter((w, i) => !w.sym && entriesOf[i] && /[一-鿿]/.test(w.surface));
        const uncommon = [...new Set(content.filter((w, i) => { const lem = entriesOf[words.indexOf(w)].lemma; return !PRI[lem] && !PRI[w.surface]; }).map(w => w.surface))];
        const lvWords = [];
        words.forEach((w, i) => { if (w.sym || !entriesOf[i] || /^(助詞|助動詞|記号)$/.test(entriesOf[i].pos) || entriesOf[i].lemma.length < 2) return; const L = JLPT[entriesOf[i].lemma] || JLPT[w.surface]; if (L && LV[L]) lvWords.push([entriesOf[i].lemma, LV[L]]); });
        const uniq = [...new Map(lvWords).entries()];
        const aboveW = uniq.filter(([, L]) => L < hint).map(([x, L]) => x + '(N' + L + ')');
        const hardW = uniq.filter(([, L]) => L <= 2).length;
        level.push({ id: tx.id, title: tx.title, hint: lv.hint, kanji: ks.length, above, uncommon, contentN: content.length, words: uniq.length, aboveW, hardShare: uniq.length ? hardW / uniq.length : 0 });
    }

    // 7. consistency
    const incons = [];
    for (const [k, gm] of glossesOf) if (gm.size > 1) incons.push([k, [...gm].map(([g, ids]) => g + ' (' + ids.length + ')').join(' ‖ ')]);

    // ---- write -------------------------------------------------------------------------------
    const esc = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
    const table = (head, list) => list.length ? '| ' + head.join(' | ') + ' |\n|' + head.map(() => '---').join('|') + '|\n' + list.map(r => '| ' + r.map(esc).join(' | ') + ' |').join('\n') + '\n' : '_none_\n';
    let md = MARK + '\n\n# Passage audit (tools/audit-reading.js)\n\n';
    md += 'GENERATED. A worklist: each row is a candidate to read in its sentence, not a verdict.\n\n';
    md += `Passages: 72. Sentences: ${sentences}. Tokens: ${tokens}. Kanji readings checked in context: ${readChecked}. ` +
        `English glosses checked: ${glossChecked}. Mongolian glosses checked against mnjp-senses.js: ${mnChecked}.\n\n`;
    md += 'The passages carry no sentence translations (per-token glosses and a title only), so there is nothing sentence-level to check.\n\n';
    md += `## 1. Words kuromoji does not know (${rows.unknown.length})\n\n` + table(['surface', 'text'], rows.unknown) + '\n';
    md += `## 2. Readings that differ from kuromoji in context (${rows.reading.length})\n\nkuromoji is often wrong on counters and names; judge each.\n\n` + table(['word', 'stored', 'kuromoji', 'sentence', 'text'], rows.reading) + '\n';
    md += `## 3a. Gloss matches a HOMOPHONE, not this word (${rows.homophone.length})\n\n` + table(['word', 'reading', 'stored EN / MN', 'matches', 'JMdict senses of this word', 'sentence', 'text'], rows.homophone) + '\n';
    md += `## 3b. Gloss borrows a NEIGHBOUR's meaning (${rows.neighbour.length})\n\nThe gloss holds a word that belongs to an adjacent token's senses and to none of its own (the 正味 "net weight" fault). Many are idioms glossed as a whole; judge each.\n\n` + table(['word', 'reading', 'stored EN / MN', 'neighbour', 'borrowed', 'sentence', 'text'], rows.neighbour) + '\n';
    md += `## 3c. Gloss shares no word with any JMdict sense (${rows.none.length})\n\nMostly an idiom or a paraphrase read correctly in context.\n\n` + table(['word', 'reading', 'stored EN / MN', 'JMdict senses', 'sentence', 'text'], rows.none) + '\n';
    md += `## 3d. A kana word glossed as a word normally written in KANJI (${rows.kana.length})\n\nThe passage writes it in kana, and the gloss fits a JMdict word that is NOT usually written in kana: often a homophone (の as 野 "field", さん as 酸 "acid").\n\n` + table(['word', 'reading', 'stored EN / MN', 'gloss fits', 'kuromoji pos', 'sentence', 'text'], rows.kana) + '\n';
    md += `## 4a. Mongolian shares no word with the site dictionary's Mongolian for this word (${rows.mn.length})\n\nSynonyms are fine; a different meaning is not.\n\n` + table(['word', 'EN', 'MN', 'mnjp-senses.js', 'sentence', 'text'], rows.mn) + '\n';
    md += `## 4b. English and Mongolian name DIFFERENT senses (${rows.enmn.length})\n\n` + table(['word', 'EN', 'MN', 'senses', 'sentence', 'text'], rows.enmn) + '\n';
    md += `## 5. Content words with no gloss (${rows.hole.length})\n\nThe reader shows nothing when such a word is tapped.\n\n` + table(['word', 'reading', 'pos', 'sentence', 'text'], rows.hole) + '\n';
    const lvRows = level.map(l => [l.id, l.title, l.hint, l.words, l.aboveW.length + (l.aboveW.length ? ' (' + l.aboveW.join(' ') + ')' : ''), Math.round(l.hardShare * 100) + '%', l.kanji, l.above.length + (l.above.length ? ' (' + l.above.join('') + ')' : ''), l.uncommon.length + (l.uncommon.length ? ' (' + l.uncommon.slice(0, 12).join('、') + ')' : '')]);
    const outlier = l => (LV[l.hint] >= 4 && l.words && l.aboveW.length / l.words > 0.12) || (LV[l.hint] === 1 && l.hardShare < 0.1);
    const LVHEAD = ['text', 'title', 'label', 'JLPT-filed words', 'words above label', 'N2/N1 share', 'kanji', 'kanji above label', 'uncommon words'];
    md += `## 6. Level fit\n\nWords: each lemma's level in tools/jlpt-levels.json (the site's own word filing). Kanji: kanji-index.js \`lv\`, else school grade (rough: this repo's kanji filing misses the commonest kanji, so the kanji column over-reports). Uncommon: kanji words outside every JMdict common list. The level label is the authoring target the passage file calls "for orientation only". OUTLIER: an N5/N4 passage with more than 12% of its filed words above its label, or an N1 passage with under 10% N2/N1 words.\n\n`;
    md += '### Outliers\n\n' + table(LVHEAD, lvRows.filter((r, i) => outlier(level[i]))) + '\n';
    md += '### All passages\n\n' + table(LVHEAD, lvRows) + '\n';
    md += `## 7. Same word glossed differently in different passages (${incons.length})\n\nOften right (a different sense in context); listed so a wrong one stands out.\n\n` + table(['lemma|reading', 'glosses (count)'], incons) + '\n';

    md += `## 8. Sentences left for a human (${DOUBTFUL.length})\n\n` + table(['text', 'sentence', 'note', 'news count'], DOUBTFUL.map(([id, s, n, ph]) => [id, s, n, ph.map(p => p + ' ' + newsCount(p)).join(', ')])) + '\n';

    let prev = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
    const cut = prev.indexOf(MARK);
    if (cut >= 0) prev = prev.slice(0, cut);
    fs.writeFileSync(OUT, (prev ? prev.replace(/\s*$/, '\n\n') : '') + md);
    console.log('wrote', OUT);
    for (const k in rows) console.log(k, rows[k].length);
    console.log('level outliers', level.filter(outlier).length, 'inconsistent', incons.length);
}
