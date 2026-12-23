// Audits the dictionary's two word tabs against outside references and writes the findings to
// tools/dictionary-audit.md, a worklist read by nothing on the page.
//
//   node tools/audit-dictionary.js <jmdict-eng.json> <JMdict priorities.json> <wikinews.txt> <kuromoji folder> [jisho cache.json]
//
// None of the inputs is committed: jmdict-eng.json is scriptin/jmdict-simplified (EDRDG, CC BY-SA
// 4.0, the data Jisho and Takoboto show), the priorities file maps a written form to its JMdict
// priority tags (nfNN = its Mainichi Shimbun frequency band, nf01 = the commonest 500 words),
// wikinews.txt is plain text of Japanese Wikinews (real news usage), the kuromoji folder holds
// node_modules/kuromoji, and the optional Jisho cache is {word: [Jisho search results]}.
//
// MN-JP tab (mnjp-data.js + tools/mnjp-senses-mn.txt + the JLPT tier in dictionary-crosslink.js):
//   entry     the headword with its reading is a JMdict entry (する and な are taken off first)
//   senses    every JMdict sense mnjp-senses-mn.txt names belongs to an entry written like the
//             headword and read like it (not a homophone's entry)
//   headline  the headline's Mongolian shares a word with one of the word's own sense lines
//   narrow    the headline matches only a later sense and not the first one, so a narrow meaning
//             may be standing in for the whole word (a worklist, not a fault on its own)
//   borrow    the headline repeats the meaning of the word NEXT to it in the example sentence
//             (the 正味 «цэвэр жин» case, the weight being 重量's)
//   example   the example contains the word, its furigana gives the word the headword's reading,
//             every furigana chunk agrees with kuromoji or with a JMdict reading of that chunk,
//             kuromoji knows every word, and the Mongolian translation exists, has no Latin
//             letters and carries the word's own meaning somewhere
//   level     the tier against Jisho (the Tanos lists, when cached) and how common the word is in
//             news; a vulgar or slang word carrying a JLPT tier is listed too
// Kango tab (dictionary-data.js):
//   pair      kango and wago are each a JMdict entry with that reading, and the two share an
//             English sense word with each other and with the pair's own English meaning
// The owner's 73 audited rows (tools/bridge-reviewed.json) are reported, never edited.
// A finding that was looked at and stands goes in DECIDED below with the reason.
const fs = require('fs');
const path = require('path');
const [JM, PRI, NEWS, KURO, JISHO] = process.argv.slice(2);
if (!KURO) { console.error('usage: node tools/audit-dictionary.js <jmdict-eng.json> <priorities.json> <wikinews.txt> <kuromoji dir> [jisho.json]'); process.exit(1); }
const REPO = path.join(__dirname, '..');
const load = (f, name) => new Function(fs.readFileSync(path.join(REPO, f), 'utf8') + ';return ' + name)();
const ENTRIES = load('mnjp-data.js', 'MNJP_ENTRIES');
const KANGO = load('dictionary-data.js', 'DICTIONARY_ENTRIES');
const XLINK = load('dictionary-crosslink.js', 'DICTIONARY_CROSSLINK');
const WORDS = load('game-words.js', 'WORD_LEVELS');
const LISTED = JSON.parse(fs.readFileSync(path.join(__dirname, 'jlpt-levels.json'), 'utf8'));
const MANUAL = JSON.parse(fs.readFileSync(path.join(__dirname, 'jlpt-levels-manual.json'), 'utf8'));
const OWNER = new Map(JSON.parse(fs.readFileSync(path.join(__dirname, 'bridge-reviewed.json'), 'utf8')).reviewed.map(r => [r.jp, r]));
const jm = JSON.parse(fs.readFileSync(JM, 'utf8')).words;
const pri = JSON.parse(fs.readFileSync(PRI, 'utf8'));
const news = fs.readFileSync(NEWS, 'utf8');
const jisho = JISHO && fs.existsSync(JISHO) ? JSON.parse(fs.readFileSync(JISHO, 'utf8')) : {};
const kuromoji = require(path.join(KURO, 'node_modules', 'kuromoji'));

// Findings looked at by hand that stand, keyed "kind:word", with the reason (2026-12-23).
const DECIDED = {};
const decide = (kind, words, why) => words.split(' ').forEach(w => { DECIDED[kind + ':' + w] = why; });
decide('example', '噛む 切る 家来 こちら こっち 詐欺 しっかり 少女 測量 算盤 ただいま 漬ける 発', 'kuromoji lacks a name, a katakana or a sound word in a sound sentence');
decide('example', '混同', 'the Latin letters are the English words the sentence is about (dare / dear)');
decide('example', '心地 細工 坂', 'the voiced reading is the compound\'s own (住み心地, 木工細工, 上り坂), and it is this word');
decide('furigana', '妹 奥さん お腹 外国 学校 通う 薬 公園 九つ 歯科 思想 時代 スタート 政党 いただく', 'a personal name, or a word inside お...様 / お...; the reading is right');
decide('borrow', '進学 親類', 'the shared word is the word\'s own meaning (進学 is going on to the next school; 親類 relatives)');
decide('headline', '抱く 依頼する 通う 築き上げる 混同 仕上がり 正午 性別 絶叫する 楽しい 戯れる 地理 テープレコーダー とこしえ 隣 表示する 普通の 役に立つ 練習',
    'a synonym of its own sense line (тэвэрч авах / тэврэх, газарзүй / газар зүй ...): checked, it means the word');
decide('narrow', '決勝 告白 小数 設定 そば', 'the sense a learner meets first; the others are listed under it');
decide('translation', ('ああ 上げる 浅い 頭 あっち あの 在る 有る 言う 行く 一 いつ 嫌 いらっしゃる 動く うるさい 補う 奥さん 行う 男の子 思い出す 終わり 顔 かかる 掛ける 貸す カップ 噛む 通う 軽い 気 決まる 決める 切る 薬 曇る 比べる くれる 決勝 現行 見地 現地 工学 工作 講習 高尚 公認 心地 心得 心掛け 志す 午前 好ましい 困る 込める 凝らす 凝る これ 今度 差 災害 採掘 サイクル 再現 財布 盛ん 作戦 差す 授ける 雑 察する さっと 様 覚ます 覚める 冷める 左右 障る 三 参考 しきりに 事件 事故 沈む 時代 七 実施 芝居 資本 地味 占める しゃべる 州 銃 重視 集団 住民 主義 縮小 出身 出席 受話器 巡査 純情 消極的 乗車 生ずる 状態 証明 消耗 省略 職 食物 食器 処理 尻 芯 真空 人事 身体 新聞 姿 筋 すっと 済ませる 姓 制作 製作 迫る 洗面 そうっと 体制 だから 足す 正しい 立ち止まる たちまち 立てる だめ 足りる 止める 投げる なるべく 発 非常に 迎える 申し上げる もらう 用 予定 寄る いただく'),
    'read by hand: the sentence uses this word in one of its JMdict senses (often in an idiom: 気が短い, 顔を貸す, 鍵を掛ける) and the translations are free but right');
decide('level', '彼処 珈琲 此の 混凝土 左様なら Ｇパン 馬穴 鋏 吃驚 吃驚する ＢＢＱ ＦＡＸ に就いて 伯母さん',
    'a rare spelling of a common word: the level is the word\'s, ranked by usage including the kana spelling (see tools/build-crosslink-index.js)');
decide('level', 'ギリシャ人 自由席 数学者 スキーの板 第七 第八 第四 食べ放題 電子レンジ 苦さ 筆箱 笑い顔', 'a plain compound of words at this level; rare in news only because news has no use for it');
decide('level', '債 玉蹴り 卑劣漢', 'already N1, the highest a level can go');

const kh = s => (s || '').replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const bare = s => (s || '').replace(/[～〜~]/g, '').trim();
const STOP_EN = new Set('the a an of to in on at for and or be is are as by with from that this one some something someone etc thing person make do get have take give put being way become very'.split(' '));
const enWords = s => (s || '').toLowerCase().replace(/\(.*?\)/g, ' ').split(/[^a-z]+/).filter(w => w.length >= 3 && !STOP_EN.has(w));
// English is matched by its first four letters, so arrival meets arrive and decision decide.
const stemEn = w => w.slice(0, 4);
const STOP_MN = new Set('байх хийх болох нь юм бол ба буюу зүйл хүн үйл гэх гэдэг маш их бага тэр энэ'.split(' '));
const mnWords = s => (s || '').toLowerCase().replace(/\(.*?\)/g, ' ').split(/[^а-яөүё]+/).filter(w => w.length >= 3 && !STOP_MN.has(w));
// Mongolian inflects by suffix, so a word is matched by its opening letters.
const stemMn = w => w.slice(0, w.length >= 6 ? 4 : 3);

// ---- JMdict ----
const byForm = new Map(), byId = new Map(jm.map(w => [w.id, w]));
for (const e of jm) for (const k of [...e.kanji, ...e.kana]) { const a = byForm.get(k.text) || []; a.push(e); byForm.set(k.text, a); }
const reads = (e, r) => e.kana.some(k => kh(k.text) === kh(r));
const writes = (e, w) => [...e.kanji, ...e.kana].some(k => k.text === w);
// The forms a headword may take in JMdict: as written, and without する / な / の / だ.
function forms(jp, reading) {
    jp = bare(jp); reading = bare(reading);
    const out = [[jp, reading]];
    for (const suf of ['する', 'な', 'の', 'だ', 'に', 'と']) if (jp.endsWith(suf) && jp.length > suf.length && reading.endsWith(suf)) out.push([jp.slice(0, -suf.length), reading.slice(0, -suf.length)]);
    return out;
}
function entriesFor(jp, reading) {
    for (const [w, r] of forms(jp, reading)) {
        const es = (byForm.get(w) || []).filter(e => reads(e, r));
        if (es.length) return es;
    }
    return [];
}
const entryMatches = (e, jp, reading) => forms(jp, reading).some(([w, r]) => writes(e, w) && reads(e, r));
const glossOf = es => es.flatMap(e => e.sense.flatMap(s => s.gloss.map(g => g.text)));
const enSet = es => new Set(glossOf(es).flatMap(enWords).map(stemEn));
const misc = es => new Set(es.flatMap(e => e.sense.flatMap(s => s.misc)));

// ---- mnjp-senses-mn.txt ----
const SENSE_LINES = new Map();
for (const line of fs.readFileSync(path.join(__dirname, 'mnjp-senses-mn.txt'), 'utf8').split(/\r?\n/)) {
    if (!line || line[0] === '#') continue;
    const [jp, ...parts] = line.split(' | ');
    SENSE_LINES.set(jp, parts.map(p => { const m = p.match(/^(-|\d+\.\d+) (.+?)(?: = (.+))?$/); return m ? { ref: m[1], mn: m[2], en: m[3] } : { ref: '?', mn: p }; }));
}
// Mongolian known for any word (for the borrow check)
const mnOf = new Map();
const addMn = (jp, t) => { if (!jp || !t) return; const s = mnOf.get(jp) || new Set(); mnWords(t).forEach(w => s.add(stemMn(w))); mnOf.set(jp, s); };
for (const [jp, l] of SENSE_LINES) l.forEach(x => addMn(jp, x.mn));
for (const e of ENTRIES) addMn(e.jp, e.mn);

// ---- frequency ----
const nfRank = jp => { const p = pri[jp] || []; const nf = p.find(x => /^nf\d\d$/.test(x)); return nf ? +nf.slice(2) : null; };
const common = jp => (pri[jp] || []).some(p => /ichi1|news1|spec1|gai1/.test(p));
const newsCount = jp => { let n = 0, i = -1; while ((i = news.indexOf(jp, i + 1)) >= 0 && n < 999) n++; return n; };
const jishoTier = (jp, reading) => {
    const hits = (jisho[jp] || []).filter(d => d.japanese.some(j => (j.word === jp || (!j.word && j.reading === jp)) && (!reading || kh(j.reading || '') === kh(reading))));
    const t = hits.flatMap(d => d.jlpt).map(x => +x.slice(-1));
    return t.length ? Math.max(...t) : null;
};
const TIER = { N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 };
const gameTier = new Map();
const gameTile = new Map();
for (const lv of Object.values(WORDS)) for (const set of lv.sets) for (const w of set) { gameTier.set(w.jp, lv.jlpt); gameTile.set(w.jp, w); }
function levelSource(jp) {
    if (gameTier.has(jp)) return 'game';
    for (const [w] of forms(jp, '')) if (LISTED[w]) return 'list';
    if (MANUAL[jp]) return 'manual';
    return '';
}

// ---- furigana ----
const KANJI = load('kanji-index.js', 'KANJI_INDEX');
const voiced = { か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ', た: 'だ', ち: 'ぢ', つ: 'づ', て: 'で', と: 'ど', は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ' };
const half = { は: 'ぱ', ひ: 'ぴ', ふ: 'ぷ', へ: 'ぺ', ほ: 'ぽ' };
function variants(r) {
    const out = new Set([r]);
    if (voiced[r[0]]) out.add(voiced[r[0]] + r.slice(1));
    if (half[r[0]]) out.add(half[r[0]] + r.slice(1));
    for (const x of [...out]) if (x.length > 1 && /[つちくき]$/.test(x)) out.add(x.slice(0, -1) + 'っ');
    if (r === 'ぢ' || r.startsWith('ぢ')) out.add('じ' + r.slice(1));
    return out;
}
// kanji stem -> readings of the JMdict words whose written form starts with it (上 -> あがる, のぼる ...)
const stemReads = new Map();
for (const e of jm) for (const k of e.kanji) {
    const t = [...k.text];
    for (let n = 1; n <= Math.min(4, t.length); n++) {
        const stem = t.slice(0, n).join('');
        if (!/^[\u3400-\u9fff々]+$/.test(stem)) break;
        let set = stemReads.get(stem); if (!set) stemReads.set(stem, set = new Set());
        e.kana.forEach(r => set.add(kh(r.text)));
    }
}
function okReading(base, rt) {
    rt = kh(rt);
    if ((byForm.get(base) || []).some(x => reads(x, rt))) return true;
    const set = stemReads.get(base);
    const vs = variants(rt);
    if (set && [...set].some(r => [...vs].some(v => r.startsWith(v)) || vs.has(r))) return true;
    // the voiced form is what a compound makes of the word (住み心地 ごこち)
    if (set && [...set].some(r => variants(r).has(rt) || [...variants(r)].some(v => v.startsWith(rt)))) return true;
    if ([...base].length === 1) {
        const k = KANJI[base];
        if (!k) return !set; // nothing to check against
        const all = [...(k.on || []).map(kh), ...(k.kun || []).map(x => x.replace(/[-]/g, '').split('.')[0])];
        if (all.some(x => variants(x).has(rt))) return true;
        return false;
    }
    return !set && ![...base].every(c => stemReads.has(c)) ? true : false;
}
function rubyParts(html) {
    const parts = []; let plain = '';
    const re = /<ruby>(.*?)<rp>\(<\/rp><rt>(.*?)<\/rt><rp>\)<\/rp><\/ruby>/g;
    let last = 0, m;
    while ((m = re.exec(html))) {
        plain += html.slice(last, m.index);
        parts.push({ at: plain.length, base: m[1], rt: m[2] });
        plain += m[1]; last = re.lastIndex;
    }
    plain += html.slice(last);
    return { plain: plain.replace(/<[^>]+>/g, ''), parts };
}

kuromoji.builder({ dicPath: path.join(KURO, 'node_modules', 'kuromoji', 'dict') }).build((err, tk) => {
    if (err) throw err;
    const rows = [];
    for (const e of ENTRIES) {
        const f = [];
        const owner = OWNER.has(e.jp);
        const es = entriesFor(e.jp, e.reading);
        if (!es.length) {
            const other = forms(e.jp, e.reading).flatMap(([w]) => byForm.get(w) || []);
            f.push(['entry', `no JMdict entry for ${e.jp} read ${e.reading}` + (other.length ? ` (JMdict reads it ${[...new Set(other.flatMap(x => x.kana.map(k => k.text)))].slice(0, 4).join(', ')})` : '')]);
        }
        // senses
        const lines = SENSE_LINES.get(e.jp) || [];
        if (!lines.length) f.push(['senses', 'no line in mnjp-senses-mn.txt']);
        const refEntries = new Map();
        for (const s of lines) {
            if (s.ref === '-' || s.ref === '?') continue;
            const [id, n] = s.ref.split('.');
            const je = byId.get(id);
            if (!je) { f.push(['senses', `sense ${s.ref} is not in JMdict`]); continue; }
            refEntries.set(id, je);
            if (!entryMatches(je, e.jp, e.reading)) f.push(['senses', `sense ${s.ref} «${s.mn}» belongs to ${je.kanji.map(k => k.text).concat(je.kana.map(k => k.text)).slice(0, 3).join('/')}, not to ${e.jp} (${e.reading})`]);
            const sense = je.sense[n - 1];
            if (sense) {
                const own = new Set(sense.gloss.flatMap(g => enWords(g.text)).map(stemEn));
                s.en = s.en || sense.gloss.map(g => g.text).join('; ');
                s.own = own;
                s.special = sense.field.length > 0 || sense.misc.some(m => ['arch', 'obs', 'rare', 'dated', 'sl', 'vulg', 'X', 'joc'].includes(m));
            }
        }
        // headline against the sense lines
        const sStem = lines.map(s => new Set(mnWords(s.mn).map(stemMn)));
        const head = mnWords(e.mn).map(stemMn);
        const hit = sStem.map(set => head.some(w => set.has(w)));
        if (lines.length && head.length && !hit.some(Boolean)) f.push(['headline', `«${e.mn}» shares no word with its own senses: ${lines.map(s => s.mn).join(' / ')}`]);
        else if (lines.length > 1 && hit.length && !hit[0] && hit.some(Boolean) && lines[hit.indexOf(true)].special) f.push(['narrow', `«${e.mn}» matches only sense ${hit.indexOf(true) + 1} (${lines[hit.indexOf(true)].en || ''}); sense 1 is «${lines[0].mn}» (${lines[0].en || ''})`]);
        // example
        const ex = e.example;
        if (ex && ex.jp) {
            const toks = tk.tokenize(ex.jp);
            const stems = forms(e.jp, e.reading).map(x => x[0]);
            const has = stems.some(s => ex.jp.includes(s)) || toks.some(t => stems.includes(t.basic_form));
            if (!has) f.push(['example', `the example does not contain ${e.jp}: ${ex.jp}`]);
            const unk = toks.filter(t => t.word_type === 'UNKNOWN' && /[\u3040-\u9fff]/.test(t.surface_form));
            if (unk.length) f.push(['example', `kuromoji does not know ${unk.map(t => t.surface_form).join(', ')} in ${ex.jp}`]);
            if (ex.furigana) {
                const { plain, parts } = rubyParts(ex.furigana);
                if (plain !== ex.jp) f.push(['example', `the furigana text differs from the sentence: ${plain} / ${ex.jp}`]);
                const own = parts.find(p => p.base === bare(e.jp) || stems.includes(p.base));
                if (own && !forms(e.jp, e.reading).some(([w, r]) => w === own.base && kh(r) === kh(own.rt)) && !(byForm.get(own.base) || []).some(x => entryMatches(x, e.jp, e.reading) && reads(x, own.rt)))
                    f.push(['example', `the furigana reads ${own.base} as ${own.rt}, the headword as ${e.reading}`]);
                // every furigana reading must be a reading of its kanji: a JMdict word written
                // so and read so, or (one kanji) a KANJIDIC reading, allowing for the voicing and
                // clipping a compound gives it. The furigana was made by kuromoji, so asking
                // kuromoji again would prove nothing.
                // a number before a counter: kuromoji reads each kanji alone, so 一杯 came out
                // いち+はい and 三十分 じゅう+ふん where Japanese says いっぱい and じゅっぷん
                for (let k = 0; k + 1 < parts.length; k++) {
                    const a = parts[k], b = parts[k + 1];
                    if (b.at !== a.at + a.base.length || [...b.base].length !== 1) continue;
                    const gem = /^[一六八十百]$/.test(a.base) && /(ち|く|ゅう|つ)$/.test(a.rt) && /^[かきくけこさしすせそたちつてとはひふへほぱぴぷぺぽ]/.test(b.rt);
                    const fun = b.base === '分' && ((b.rt === 'ふん' && /^[一三四六八十何]$/.test(a.base)) || (b.rt === 'ぶん' && /^[一二三四五六七八九十]$/.test(a.base) && !/分[のか]/.test(plain.slice(b.at, b.at + 2))));
                    if (gem || fun) f.push(['furigana', `${a.base}${b.base} is given ${a.rt}+${b.rt}; a number before a counter changes its sound (いっぱい, じゅっぷん, ひとはこ): ${ex.jp}`]);
                }
                for (const p of parts) {
                    const nextKana = plain[p.at + p.base.length];
                    if (p.rt.length > 1 && /[\u3041-\u3096]/.test(nextKana || '') && p.rt.endsWith(nextKana) && (byForm.get(p.base + nextKana) || []).some(x => reads(x, p.rt)))
                        f.push(['furigana', `${p.base} is given ${p.rt}, which repeats the ${nextKana} written after it: ${ex.jp}`]);
                    if (okReading(p.base, p.rt)) continue;
                    const after = plain.slice(p.at + p.base.length).match(/^[\u3041-\u3096]*/)[0];
                    if ((byForm.get(p.base + after) || []).some(x => reads(x, p.rt + after))) continue;
                    // a word spelled out across two ruby parts (今日 as 今+日) is judged whole
                    const next = parts.find(q => q.at === p.at + p.base.length);
                    const prev = parts.find(q => q.at + q.base.length === p.at);
                    if (next && (byForm.get(p.base + next.base) || []).some(x => reads(x, p.rt + next.rt))) continue;
                    if (prev && (byForm.get(prev.base + p.base) || []).some(x => reads(x, prev.rt + p.rt))) continue;
                    f.push(['furigana', `${p.base} is given ${p.rt}, which is no reading JMdict or KANJIDIC has for it: ${ex.jp}`]);
                }
            }
            if (!ex.enMn) f.push(['example', 'the example has no Mongolian translation']);
            else {
                if (/[A-Za-z]{3,}/.test(ex.enMn)) f.push(['example', `Latin letters in the Mongolian translation: ${ex.enMn}`]);
                const known = new Set([...head, ...sStem.flatMap(s => [...s])]);
                const tr = mnWords(ex.enMn).map(stemMn);
                // Both sentences are checked, and only both missing is reported: a translation is
                // free to use a synonym, but when neither the English nor the Mongolian has the
                // word's meaning, the sentence is usually showing another word or another sense.
                const g = enSet(es); const w = enWords(ex.en).map(stemEn);
                const mnMiss = known.size && !tr.some(w => known.has(w));
                const enMiss = es.length && g.size && w.length && !w.some(x => g.has(x));
                if (mnMiss && enMiss) f.push(['translation', `neither translation carries the word's meaning (${e.mn} / ${glossOf(es).slice(0, 3).join('; ')}): ${ex.en} / ${ex.enMn}`]);
            }
            // borrowed meaning from the word beside the headword
            const at = ex.jp.indexOf(bare(e.jp));
            if (at >= 0) {
                const after = ex.jp.slice(at + bare(e.jp).length), before = ex.jp.slice(0, at);
                const nbs = [];
                for (let n = Math.min(6, after.length); n >= 1; n--) { const s = after.slice(0, n); if (/[\u4e00-\u9fff]/.test(s[0]) && byForm.has(s)) { nbs.push(s); break; } }
                for (let n = Math.min(6, before.length); n >= 1; n--) { const s = before.slice(-n); if (/[\u4e00-\u9fff]/.test(s[s.length - 1]) && byForm.has(s)) { nbs.push(s); break; } }
                const own = new Set(sStem.flatMap(s => [...s]));
                for (const nb of nbs) {
                    const theirs = mnOf.get(nb) || new Set();
                    const hitMn = mnWords(e.mn).filter(t => theirs.has(stemMn(t)) && !own.has(stemMn(t)));
                    // also: a headline word that only the neighbour's senses carry, even if our own sense list copied it
                    const nbEn = enSet(byForm.get(nb));
                    const ownEn = enSet(es);
                    const headEnOnly = [...nbEn].filter(x => !ownEn.has(x));
                    if (hitMn.length) f.push(['borrow', `the headline repeats ${nb}'s meaning (${hitMn.join(', ')}) from the example: ${ex.jp}`]);
                    else {
                        const both = mnWords(e.mn).filter(t => theirs.has(stemMn(t)));
                        if (both.length && headEnOnly.length && mnWords(e.mn).length > both.length) f.push(['borrow', `the headline «${e.mn}» shares ${both.join(', ')} with ${nb} beside it in the example; check it is the word's own meaning: ${ex.jp}`]);
                    }
                }
            }
        }
        // level
        const rec = XLINK[e.jp] || {};
        const tierStr = rec.j || '';
        const tier = TIER[(tierStr.split('-')[0])];
        const src = levelSource(e.jp);
        const jt = jishoTier(e.jp, e.reading);
        const nfs = forms(e.jp, e.reading).map(([w]) => nfRank(w)).filter(x => x !== null);
        const nf = nfs.length ? Math.min(...nfs) : null;
        const nc = Math.max(...forms(e.jp, e.reading).map(([w]) => w.length >= 2 ? newsCount(w) : 0));
        const isCommon = forms(e.jp, e.reading).some(([w]) => common(w));
        const ms = misc(es);
        if (jt && tier && Math.abs(jt - tier) >= 2) f.push(['level', `tier ${tierStr} (from ${src}), Jisho (Tanos lists) N${jt}`]);
        if (src === 'manual' && tier >= 4 && nf === null && !isCommon && nc < 3) f.push(['level', `hand-levelled ${tierStr} but rare: no JMdict priority, Wikinews ${nc}`]);
        if (src === 'manual' && tier <= 1 && nf !== null && nf <= 6) f.push(['level', `hand-levelled ${tierStr} but among the ${nf * 500} commonest newspaper words (nf${String(nf).padStart(2, '0')})`]);
        const RUDE = ['vulg', 'X', 'sl', 'derog'];
        if (es.length && es.some(x => x.sense.some(s => s.misc.some(m => RUDE.includes(m)))) && es.every(x => x.sense.every(s => s.misc.some(m => RUDE.includes(m) || m === 'chn' || m === 'col')))) f.push(['level', `JMdict marks every sense ${[...ms].filter(t => ['vulg', 'X', 'sl', 'derog'].includes(t)).join('/')}, yet it carries JLPT ${tierStr} (${src})`]);
        const live = f.filter(([k]) => !DECIDED[k + ':' + e.jp]);
        rows.push({ jp: e.jp, reading: e.reading, mn: e.mn, sources: e.sources, owner, tier: tierStr, src, nf, news: nc, findings: live, decided: f.length - live.length });
    }
    // ---- Kango tab ----
    const krow = [];
    KANGO.forEach((p, i) => {
        const f = [];
        const ke = entriesFor(p.kango.text, p.kango.reading), we = entriesFor(p.wago.text, p.wago.reading);
        if (!ke.length) f.push(['pair', `kango ${p.kango.text} (${p.kango.reading}) is not a JMdict entry`]);
        if (!we.length) f.push(['pair', `wago ${p.wago.text} (${p.wago.reading}) is not a JMdict entry`]);
        if (ke.length && we.length) {
            const a = enSet(ke), b = enSet(we), m = enWords(p.meaning).map(stemEn);
            // a kango is a する noun ("arrival") where its wago is a verb ("to arrive"), so a word
            // apart is normal; a pair is reported only when neither word has the pair's meaning,
            // or one has it and the two words share nothing at all
            const inA = m.some(x => a.has(x)), inB = m.some(x => b.has(x));
            if (m.length && !inA && !inB) f.push(['pair', `the pair's meaning "${p.meaning}" is a sense of neither word (${glossOf(ke).slice(0, 4).join('; ')} / ${glossOf(we).slice(0, 4).join('; ')})`]);
            // transitivity: 乾燥する dries something or gets dry, 乾く only gets dry
            const vt = es => { const t = new Set(es.flatMap(e => e.sense.flatMap(s => s.partOfSpeech.filter(x => x === 'vt' || x === 'vi')))); return t.size === 1 ? [...t][0] : ''; };
            const ta = vt(ke), tb = vt(we);
            if (ta && tb && ta !== tb) f.push(['pair', `${p.kango.text} is ${ta === 'vt' ? 'transitive' : 'intransitive'} and ${p.wago.text} ${tb === 'vt' ? 'transitive' : 'intransitive'} in every JMdict sense, so one Mongolian verb «${p.meaningMn}» cannot be right for both`]);
        }
        const live = f.filter(([k]) => !DECIDED[k + ':' + p.kango.text + '/' + p.wago.text]);
        krow.push({ i, p, findings: live });
    });

    // ---- report ----
    const flagged = rows.filter(r => r.findings.length), kflag = krow.filter(r => r.findings.length);
    const kinds = {};
    flagged.forEach(r => r.findings.forEach(([k]) => kinds[k] = (kinds[k] || 0) + 1));
    kflag.forEach(r => r.findings.forEach(([k]) => kinds[k] = (kinds[k] || 0) + 1));
    const order = ['entry', 'senses', 'headline', 'borrow', 'example', 'furigana', 'translation', 'level', 'narrow'];
    const md = ['# Dictionary audit (generated by tools/audit-dictionary.js -- do not edit by hand)', '',
        `MN-JP tab: ${rows.length} words, ${flagged.length} with findings. Kango tab: ${krow.length} pairs, ${kflag.length} with findings.`,
        'Findings by kind: ' + order.concat('pair').filter(k => kinds[k]).map(k => `${k} ${kinds[k]}`).join(', ') + '.',
        `Decided and standing (DECIDED in the script): ${rows.reduce((n, r) => n + r.decided, 0)}.`, '',
        'A row marked OWNER is one of the 73 the owner audited (tools/bridge-reviewed.json): report it, never edit it.',
        'A row marked GAME takes its headline from Word Match (game-words.js); a fault there is in the game too.', ''];
    for (const kind of order) {
        const list = flagged.filter(r => r.findings.some(([k]) => k === kind));
        if (!list.length) continue;
        md.push(`## ${kind} (${list.length})`, '');
        for (const r of list) {
            const tags = [r.owner && 'OWNER', r.sources.includes('gamewords') && 'GAME'].filter(Boolean).join(' ');
            r.findings.filter(([k]) => k === kind).forEach(([, t]) => md.push(`- ${r.jp} (${r.reading}) «${r.mn}» [${r.tier || '-'} ${r.src}, nf ${r.nf || '-'}, news ${r.news}]${tags ? ' ' + tags : ''}: ${t}`));
        }
        md.push('');
    }
    if (kflag.length) {
        md.push(`## pair (${kflag.length})`, '');
        for (const r of kflag) r.findings.forEach(([, t]) => md.push(`- ${r.p.kango.text} / ${r.p.wago.text} "${r.p.meaning}" «${r.p.meaningMn}»: ${t}`));
        md.push('');
    }
    fs.writeFileSync(path.join(__dirname, 'dictionary-audit.md'), md.join('\n'));
    console.log(rows.length, 'words,', flagged.length, 'flagged;', krow.length, 'pairs,', kflag.length, 'flagged;', kinds);
});
