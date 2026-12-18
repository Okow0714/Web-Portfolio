// Kana Origins (origins.html), rebuilt 2026-12-17 at the owner's direction: ONE PAGE PER LETTER.
// The page opens on the three scripts; a script opens its clean character grid, nothing else on it;
// a letter opens its own page of four blocks -- the letter, its kanji of origin, its sound, and a
// writing pad -- and an origin kanji opens a page of its own, with the path it took to become the
// letter and the timeline it happened on. The three lenses of the 2026-12-11 page (theory, history,
// practice) are gone: history is the origin page, practice and sound are blocks of the letter page,
// and the theory lens's statistics went with it.
//
//   #            the three scripts
//   #h  #a  #k   a script's grid
//   #h-12        a letter (kana: row * 11 + column of the printed table; kanji: its place in KFLAT)
//   #h-12-a      an origin page: the letter's hiragana source (h), katakana source (a), or the
//                kanji's own story (k)
// The hashes of the earlier page (#history-a, #practice-h, #theory) still land somewhere sensible.
//
// EVERY ENTRANCE HAS ITS EXIT: the screen on view fades out (`leave()`), then the next is drawn and
// fades in. A language switch relabels in place (draw({ stay: true })), it is not an arrival.
//
// Every visible string comes from origins-i18n-strings.js. Depends on i18n.js (window.t / tf /
// siteLang), kana-strokes.js (KANA_STROKES), stroke-draw.js (window.StrokeDraw; the kanji's strokes
// are fetched from strokes/kNN.json) and kanji-index.js (KANJI_INDEX, the 1,550 kanji of the set).
const t = k => window.t(k);
const O = k => window.t('origins.' + k);              // this page's own strings
const OF = (k, v) => window.tf('origins.' + k, v);
const isMn = () => window.siteLang() !== 'en';
const $ = id => document.getElementById(id);
const strip = s => s.replace(/<[^>]+>/g, '');
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// ---------------------------------------------------------------------------
// The gojūon
// ---------------------------------------------------------------------------
// [hiragana, katakana, Mongolian reading, romaji, hiragana's source kanji, katakana's source]
// Hiragana is a whole man'yōgana character worn smooth by cursive; katakana is a fragment
// snapped off one. Same sound, different source — which is exactly why the pair looks nothing
// alike. tests/stroke-order.spec.js reads this block, so keep its name and shape.
const KANA_ROWS = [
    ['∅', [['あ', 'ア', 'а', 'a', '安', '阿'], ['い', 'イ', 'и', 'i', '以', '伊'], ['う', 'ウ', 'у', 'u', '宇', '宇'], ['え', 'エ', 'э', 'e', '衣', '江'], ['お', 'オ', 'о', 'o', '於', '於']]],
    ['か', [['か', 'カ', 'ка', 'ka', '加', '加'], ['き', 'キ', 'ки', 'ki', '幾', '幾'], ['く', 'ク', 'ку', 'ku', '久', '久'], ['け', 'ケ', 'кэ', 'ke', '計', '介'], ['こ', 'コ', 'ко', 'ko', '己', '己']]],
    ['さ', [['さ', 'サ', 'са', 'sa', '左', '散'], ['し', 'シ', 'ши', 'shi', '之', '之'], ['す', 'ス', 'су', 'su', '寸', '須'], ['せ', 'セ', 'сэ', 'se', '世', '世'], ['そ', 'ソ', 'со', 'so', '曽', '曽']]],
    ['た', [['た', 'タ', 'та', 'ta', '太', '多'], ['ち', 'チ', 'чи', 'chi', '知', '千'], ['つ', 'ツ', 'цу', 'tsu', '川', '川'], ['て', 'テ', 'тэ', 'te', '天', '天'], ['と', 'ト', 'то', 'to', '止', '止']]],
    ['な', [['な', 'ナ', 'на', 'na', '奈', '奈'], ['に', 'ニ', 'ни', 'ni', '仁', '二'], ['ぬ', 'ヌ', 'ну', 'nu', '奴', '奴'], ['ね', 'ネ', 'нэ', 'ne', '祢', '祢'], ['の', 'ノ', 'но', 'no', '乃', '乃']]],
    ['は', [['は', 'ハ', 'ха', 'ha', '波', '八'], ['ひ', 'ヒ', 'хи', 'hi', '比', '比'], ['ふ', 'フ', 'фу', 'fu', '不', '不'], ['へ', 'ヘ', 'хэ', 'he', '部', '部'], ['ほ', 'ホ', 'хо', 'ho', '保', '保']]],
    ['ま', [['ま', 'マ', 'ма', 'ma', '末', '末'], ['み', 'ミ', 'ми', 'mi', '美', '三'], ['む', 'ム', 'му', 'mu', '武', '牟'], ['め', 'メ', 'мэ', 'me', '女', '女'], ['も', 'モ', 'мо', 'mo', '毛', '毛']]],
    ['や', [['や', 'ヤ', 'я', 'ya', '也', '也'], null, ['ゆ', 'ユ', 'ю', 'yu', '由', '由'], null, ['よ', 'ヨ', 'ё', 'yo', '与', '与']]],
    ['ら', [['ら', 'ラ', 'ра', 'ra', '良', '良'], ['り', 'リ', 'ри', 'ri', '利', '利'], ['る', 'ル', 'ру', 'ru', '留', '流'], ['れ', 'レ', 'рэ', 're', '礼', '礼'], ['ろ', 'ロ', 'ро', 'ro', '呂', '呂']]],
    ['わ', [['わ', 'ワ', 'ва', 'wa', '和', '和'], null, null, null, ['を', 'ヲ', 'о', 'wo', '遠', '乎']]],
    ['ん', [['ん', 'ン', 'н', 'n', '无', '尔'], null, null, null, null]],
];
// The grid is drawn on its side: five vowel rows of eleven consonant columns. Index i = row * 11 + col.
const HEAD = { mn: ['', 'к', 'с', 'т', 'н', 'х', 'м', 'я', 'р', 'в', 'н'], en: ['', 'k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'w', 'n'] };
const strokesOf = ch => (typeof KANA_STROKES !== 'undefined' && KANA_STROKES[ch]) ? KANA_STROKES[ch].s.length : 0;
function kana(sid, i) {
    const cell = KANA_ROWS[i % 11] && KANA_ROWS[i % 11][1][Math.floor(i / 11)];
    if (!cell) return null;
    const h = sid === 'h', g = h ? cell[0] : cell[1];
    return { g, hira: cell[0], kata: cell[1], cy: cell[2], ro: cell[3], rd: isMn() ? cell[2] : cell[3], srcH: cell[4], srcA: cell[5], pair: h ? cell[1] : cell[0], n: strokesOf(g) };
}
// the letters of a script in reading order (down each column, あいうえお かきくけこ ...)
const KANA_ORDER = [];
for (let c = 0; c < 11; c++) for (let r = 0; r < 5; r++) if (kana('h', r * 11 + c)) KANA_ORDER.push(r * 11 + c);

// ---------------------------------------------------------------------------
// The kanji: every kanji the site has data for, in one FIXED order
// ---------------------------------------------------------------------------
// KANJI_INDEX is the dictionary's own per-kanji data (KANJIDIC2 + this repo's Mongolian). KFLAT numbers
// every tile and its #k-12 link, so it never changes: school grade (1-6, 8 the rest of the jōyō list,
// 9 and 10 the name kanji, then kanji on no list), commonest first within a grade. The orders the
// grid offers only rearrange it (see Finding a kanji below).
const KI = typeof KANJI_INDEX !== 'undefined' ? KANJI_INDEX : {};
const gradeOf = r => r.gr === 10 ? 9 : (r.gr || 0);
const KFLAT = [];
[1, 2, 3, 4, 5, 6, 8, 9, 0].forEach(g => Object.keys(KI).filter(k => gradeOf(KI[k]) === g)
    .sort((a, b) => (KI[a].fq || 9999) - (KI[b].fq || 9999) || (KI[a].st || 0) - (KI[b].st || 0) || (a < b ? -1 : 1))
    .forEach(k => KFLAT.push(k)));
// The Category order: each kanji's theme (kanji-themes.js, filed by hand), in the file's order
const KT = typeof KANJI_THEMES !== 'undefined' ? KANJI_THEMES : {};
const THEME_OF = {};
Object.keys(KT).forEach(th => { for (const ch of KT[th]) THEME_OF[ch] = th; });
// How a few kanji were made, which the data cannot say for the rest. These are the 31 of the
// earlier page: a picture, a sign, or the parts a compound or a sound-and-meaning kanji joins.
const FORM = {
    日: 'p', 月: 'p', 山: 'p', 川: 'p', 木: 'p', 火: 'p', 水: 'p', 人: 'p', 口: 'p', 目: 'p', 田: 'p',
    一: 's', 二: 's', 三: 's', 上: 's', 下: 's', 本: 's', 末: 's', 中: 's',
    休: '人 + 木', 林: '木 + 木', 森: '木 + 木 + 木', 明: '日 + 月', 男: '田 + 力', 好: '女 + 子', 鳴: '口 + 鳥',
    時: '日 + 寺', 晴: '日 + 青', 語: '言 + 吾', 花: '艹 + 化', 問: '門 + 口',
};
// a reading as the page prints it: KANJIDIC2 marks okurigana with a dot and affixes with a dash
const cleanKun = s => s.replace(/-/g, '').replace(/\./g, '');
function kanji(i) {
    const g = KFLAT[i]; if (!g) return null;
    const r = KI[g], f = FORM[g];
    const on = (r.on || []).slice(0, 2), kun = [...new Set((r.kun || []).map(cleanKun))].slice(0, 2);
    return { g, mean: isMn() ? (r.mn || (r.me || [''])[0]) : ((r.me || [''])[0] || r.mn || ''), on, kun, n: r.st || 0,
        parts: f && f.length > 1 ? f : '', shape: f === 'p' || f === 's' ? f : '' };
}

// ---------------------------------------------------------------------------
// Finding a kanji: one search field and four orders
// ---------------------------------------------------------------------------
// The orders only rearrange the tiles: a tile's number (data-i, the #k-12 hash) is always its place
// in KFLAT, so a link stays the same whatever order the visitor picked.
//   rel  relevance: the best match first while searching, otherwise the commonest first
//   cat  category: grouped by theme (numbers, time, politics, daily life ...; kanji-themes.js)
//   eff  efficiency: the most use for the fewest strokes (frequency rank x strokes, lowest first)
//   pho  phonetics: grouped by the part that carries the sound (phonetics-kanji-index.js, loaded on
//        first use; a family of one is no group, so its kanji go to the last group)
const SORTS = ['rel', 'cat', 'eff', 'pho'];
const SORT_KEY = 'khanjp-origins-ksort';
let kSort = (() => { try { const v = localStorage.getItem(SORT_KEY); return SORTS.includes(v) ? v : 'rel'; } catch (e) { return 'rel'; } })();
let kQuery = '';
const toKata = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
const kRec = i => KI[KFLAT[i]];
const fqOf = i => kRec(i).fq || 9999;
const byFq = (a, b) => fqOf(a) - fqOf(b) || (kRec(a).st || 0) - (kRec(b).st || 0) || a - b;
const effOf = i => (kRec(i).fq || 9999) * Math.max(1, kRec(i).st || 1);
const words = s => s.toLowerCase().split(/[\s,;/()'-]+/).filter(Boolean);
// A reading typed in romaji (mizu, kou, shō) or in the Cyrillic this page prints (мизү, сан) is
// read as kana. Greedy, longest syllable first; anything left over means it was not a reading.
const SYL = (() => {
    const m = {};
    const add = (kana, ...keys) => keys.forEach(k => { if (!(k in m)) m[k] = kana; });
    const V = 'aiueo', CV = 'аиуэо';
    [['', 'あいうえお', ''], ['k', 'かきくけこ', 'к'], ['g', 'がぎぐげご', 'г'], ['s', 'さしすせそ', 'с'],
        ['z', 'ざじずぜぞ', 'з'], ['t', 'たちつてと', 'т'], ['d', 'だぢづでど', 'д'], ['n', 'なにぬねの', 'н'],
        ['h', 'はひふへほ', 'х'], ['b', 'ばびぶべぼ', 'б'], ['p', 'ぱぴぷぺぽ', 'п'], ['m', 'まみむめも', 'м'],
        ['r', 'らりるれろ', 'р']]
        .forEach(([c, ks, cc]) => [...ks].forEach((k, j) => {
            if (!(c === 's' && j === 1) && !(c === 't' && (j === 1 || j === 2)) && !(c === 'h' && j === 2) && !(c === 'z' && j === 1)) add(k, c + V[j]);
            add(k, cc + CV[j]);
            if (j === 3) add(k, cc + 'е');                                  // тэ, or the Russian-style те
        }));
    add('し', 'shi', 'si', 'ши'); add('ち', 'chi', 'ti', 'чи'); add('つ', 'tsu', 'tu', 'цу'); add('ふ', 'fu', 'hu', 'фу');
    add('じ', 'ji', 'zi', 'жи'); add('ぢ', 'di'); add('づ', 'du'); add('を', 'wo');
    add('や', 'ya', 'я'); add('ゆ', 'yu', 'ю'); add('よ', 'yo', 'ё'); add('わ', 'wa', 'ва');
    [['k', 'き', 'к'], ['g', 'ぎ', 'г'], ['n', 'に', 'н'], ['h', 'ひ', 'х'], ['b', 'び', 'б'], ['p', 'ぴ', 'п'], ['m', 'み', 'м'], ['r', 'り', 'р']]
        .forEach(([c, i, cc]) => [['ゃ', 'a', 'я'], ['ゅ', 'u', 'ю'], ['ょ', 'o', 'ё']].forEach(([s, v, cv]) => add(i + s, c + 'y' + v, cc + cv)));
    [['し', ['sh', 'sy'], 'ш'], ['ち', ['ch', 'cy', 'ty'], 'ч'], ['じ', ['j', 'jy', 'zy'], 'ж']].forEach(([i, cs, cc]) =>
        [['ゃ', 'a', 'а'], ['ゅ', 'u', 'у'], ['ょ', 'o', 'о']].forEach(([s, v, cv]) => { cs.forEach(c => add(i + s, c + v)); add(i + s, cc + cv); }));
    add('しゅ', 'шү'); add('ちゅ', 'чү'); add('じゅ', 'жү'); add('う', 'ү'); add('ず', 'зү'); add('す', 'сү'); add('つ', 'цү');
    return m;
})();
function readingOf(q) {
    const s = q.toLowerCase().replace(/[āâ]/g, 'aa').replace(/[īî]/g, 'ii').replace(/[ūû]/g, 'uu')
        .replace(/[ēê]/g, 'ee').replace(/[ōô]/g, 'ou').replace(/[\s'-]/g, '');
    if (!s || !/^[a-zа-яөүё]+$/.test(s)) return null;
    let out = '';
    for (let i = 0; i < s.length;) {
        let n = 3;
        while (n > 0 && !SYL[s.slice(i, i + n)]) n--;
        if (n) { out += SYL[s.slice(i, i + n)]; i += n; continue; }
        const c = s[i], nx = s[i + 1];
        if ((c === 'n' || c === 'н') && (!nx || !/[aiueoyаиуэоүяюё]/.test(nx))) { out += 'ん'; i += nx === c && !/[aiueoyаиуэоүяюё]/.test(s[i + 2] || '') ? 2 : 1; continue; }
        if (nx === c && /[bcdfghjkmprstvwzбвгджзклмпрстфхцчш]/.test(c)) { out += 'っ'; i++; continue; }   // kitte, китте
        return null;
    }
    return out;
}
// long vowels compare as typed either way: こう, こお, kou, koo and kō are one reading
const longNorm = k => k.replace(/([オコゴソゾトドノホボポモヨロョ])ウ/g, '$1オ');
function readingScore(r, k, minPrefix) {
    k = longNorm(toKata(k));
    const rs = [...(r.on || []), ...(r.kun || []).map(cleanKun)].map(x => longNorm(toKata(x)));
    return rs.includes(k) ? 80 : k.length >= minPrefix && rs.some(x => x.startsWith(k)) ? 60 : 0;
}
// how well kanji i answers the query: 0 is no match
function kScore(i, q) {
    const g = KFLAT[i], r = KI[g];
    if (/[㐀-鿿豈-﫿]/.test(q)) return q.includes(g) ? 100 : 0;    // kanji typed: those kanji
    if (/[぀-ヿ]/.test(q)) return readingScore(r, q.replace(/[^぀-ヿ]/g, ''), 1);   // kana: a reading
    if (/^\d+$/.test(q)) return (r.st || 0) === +q ? 40 : 0;                        // a number: the stroke count
    const ql = q.toLowerCase(), ms = [...(r.me || []), r.mn || ''].filter(Boolean).map(s => s.toLowerCase());
    if (ms.includes(ql)) return 70;                                                 // a meaning, English or Mongolian
    const rd = readingOf(q), viaReading = rd ? readingScore(r, rd, 2) - 15 : 0;     // a reading spelled out: 65 / 45, under an exact meaning
    if (ms.some(m => words(m).includes(ql))) return Math.max(55, viaReading);
    if (ms.some(m => m.startsWith(ql) || words(m).some(w => w.startsWith(ql)))) return Math.max(45, viaReading);
    return Math.max(ql.length >= 3 && ms.some(m => m.includes(ql)) ? 25 : 0, viaReading);
}
const PK = () => typeof PHONETICS_KANJI_INDEX !== 'undefined' ? PHONETICS_KANJI_INDEX : null;
let pkState = PK() ? 'ok' : 'none';                     // none / loading / ok / failed
function loadPhonetics() {
    if (pkState !== 'none') return;
    pkState = 'loading';
    const s = document.createElement('script');
    s.src = 'phonetics-kanji-index.js';
    s.onload = () => { pkState = PK() ? 'ok' : 'failed'; famCache = null; renderKBody(true); };
    s.onerror = () => { pkState = 'failed'; renderKBody(true); };
    document.head.appendChild(s);
}
// the families among these 1,550: phonetic -> member count, counted once
let famCache = null;
function families() {
    if (famCache) return famCache;
    const pk = PK() || {}, n = {};
    KFLAT.forEach(g => { const p = pk[g]; if (p) n[p.phonetic] = (n[p.phonetic] || 0) + 1; });
    return (famCache = n);
}
// The tiles to show, in groups: [{ head, n, list }]; a flat order has one group with no head.
function kGroups() {
    const q = kQuery.trim();
    const score = q ? new Map() : null;
    let all = KFLAT.map((_, i) => i);
    if (q) { all.forEach(i => { const s = kScore(i, q); if (s) score.set(i, s); }); all = all.filter(i => score.has(i)); }
    if (kSort === 'rel') return [{ list: all.sort(q ? (a, b) => score.get(b) - score.get(a) || byFq(a, b) : byFq) }];
    if (kSort === 'eff') return [{ list: all.sort((a, b) => effOf(a) - effOf(b) || byFq(a, b)) }];
    if (kSort === 'pho' && pkState === 'ok') {
        const pk = PK(), fam = families(), by = new Map(), rest = [];
        all.forEach(i => {
            const p = pk[KFLAT[i]];
            if (p && fam[p.phonetic] > 1) { if (!by.has(p.phonetic)) by.set(p.phonetic, { p: p.phonetic, r: p.reading, list: [] }); by.get(p.phonetic).list.push(i); }
            else rest.push(i);
        });
        const out = [...by.values()].map(f => ({ list: f.list.sort(byFq), head: '<span lang="ja">' + f.p + '</span> · <span lang="ja">' + f.r + '</span>', fq: fqOf(f.list[0]) }))
            .sort((a, b) => b.list.length - a.list.length || a.fq - b.fq);
        if (rest.length) out.push({ list: rest.sort(byFq), head: O('n.phoNone') });
        return out;
    }
    // category (also the phonetics order while its data loads): the themes, commonest first in each
    const by = {}; Object.keys(KT).forEach(th => { by[th] = []; });
    const rest = [];
    all.forEach(i => { const th = THEME_OF[KFLAT[i]]; (th ? by[th] : rest).push(i); });
    const out = Object.keys(KT).map(th => ({ head: O('n.th.' + th), list: by[th].sort(byFq) }));
    if (rest.length) out.push({ head: O('n.th.general'), list: rest.sort(byFq) });
    return out.filter(g => g.list.length);
}
// the open kanji's neighbours follow what the grid showed, as long as the open kanji is in it
function kList() {
    const l = kGroups().flatMap(g => g.list);
    return l.includes(S.i) || S.i < 0 ? l : KFLAT.map((_, i) => i);
}

// ---------------------------------------------------------------------------
// Scripts and the page's state
// ---------------------------------------------------------------------------
const SCR = [{ id: 'h', g: 'あ', seg: 'hira', cls: 'c-h' }, { id: 'a', g: 'ア', seg: 'kata', cls: 'c-a' }, { id: 'k', g: '漢', seg: 'kanji', cls: 'c-k' }];
const scr = id => SCR.find(s => s.id === id);
const sName = id => O('seg.' + scr(id).seg);
// scr: the open script (null: the three scripts); i: the open letter (-1: the grid);
// from: the open origin page (null: the letter page); era: the era open on the origin page
const S = { scr: null, i: -1, from: null, era: 0 };
const letter = () => S.scr === 'k' ? kanji(S.i) : kana(S.scr, S.i);
// the letters of the open script, in order, for prev / next
const order = () => S.scr === 'k' ? kList() : KANA_ORDER;

// The timeline: [year, the script the era belongs to (b = both kana, o = none), image or sign]
// The era's own words are the owner's origins.era<n>.*; its short label is origins.v.era.<n>.
const ERAS = [['< 400', 'o', 'prewriting'], ['471', 'k', 'kanji-arrive'], ['600', 'k', '漢 ≠ 和'], ['712', 'k', 'manyogana'],
    ['800', 'h', 'hiragana'], ['800', 'a', 'katakana'], ['800–1868', 'b', 'あ ア'], ['1868', 'a', 'meiji'], ['1946', 'k', 'postwar']];
const eraMine = (e, sid) => e[1] === sid || (e[1] === 'b' && sid !== 'k');
const ERA_OF = { h: 4, a: 5, k: 1 };                   // the era an origin page opens on
// Letters easy to mix up, per script; the captions are origins.v.set.<id><n>
const SETS = { h: ['ねれわ', 'ぬめ', 'るろ'], a: ['シツ', 'ソン', 'クタ'], k: ['十', '小', '人'] };

// ---------------------------------------------------------------------------
// Motion: every entrance has an exit
// ---------------------------------------------------------------------------
// Adds `cls` to each node, waits out the exit, then resolves. One move at a time: a click while
// something is leaving is dropped, or two redraws would race.
let moving = false;
function leave(nodes, cls, ms) {
    nodes = [...nodes].filter(Boolean);
    if (calm() || !nodes.length) return Promise.resolve();
    nodes.forEach(n => n.classList.add(cls));
    return new Promise(r => setTimeout(r, ms));
}
async function move(change, opt) {
    if (moving) return;
    moving = true;
    try { await leave([root.querySelector('.ko-screen')], 'is-out', 180); change(); scrollTo(0, 0); draw(opt); }
    finally { moving = false; }
}

// ---------------------------------------------------------------------------
// The way back: one bar under the masthead, on every screen past the first
// ---------------------------------------------------------------------------
function crumbs() {
    if (!S.scr) return '';
    const c = ['<button type="button" class="ko-crumb" data-act="home">' + O('v.core') + '</button>'];
    const here = (label, act, lang) => S.i < 0 && act === 'grid' || S.from && act === 'origin' || !S.from && act === 'letter'
        ? '<span class="ko-crumb is-here" aria-current="page"' + (lang ? ' lang="ja"' : '') + '>' + label + '</span>'
        : '<button type="button" class="ko-crumb" data-act="' + act + '"' + (lang ? ' lang="ja"' : '') + '>' + label + '</button>';
    c.push(here(sName(S.scr), 'grid'));
    if (S.i >= 0) c.push(here(letter().g, 'letter', true));
    if (S.from) c.push(here(OF('n.storyOf', { k: originKanji() }), 'origin'));
    return '<nav class="ko-bar" aria-label="' + esc(O('n.where')) + '"><div class="ko-bar-in">' +
        c.join('<span class="ko-sep" aria-hidden="true">›</span>') + '</div></nav>';
}

// ---------------------------------------------------------------------------
// Screen 1: the three scripts
// ---------------------------------------------------------------------------
function home() {
    const count = s => s.id === 'k' ? OF('n.countK', { n: KFLAT.length }) : OF('n.countKana', { n: KANA_ORDER.length });
    return '<section class="ko-screen ko-home"><h1>' + O('v.core') + '</h1><p class="ko-lead">' + O('n.lead') + '</p>' +
        '<div class="ko-scripts">' + SCR.map((s, k) => '<button type="button" class="ko-script s-' + s.id + '" data-act="script" data-id="' + s.id + '" style="--d:' + (k * 60) + 'ms">' +
            '<span class="g" lang="ja">' + s.g + '</span><span class="n">' + sName(s.id) + '</span><span class="c">' + count(s) + '</span></button>').join('') + '</div></section>';
}

// ---------------------------------------------------------------------------
// Screen 2: a script's grid, and nothing else
// ---------------------------------------------------------------------------
function tile(i, g, label, extra) {
    return '<button type="button" class="ko-t' + (extra || '') + '" data-act="letter" data-i="' + i + '"><span class="g" lang="ja">' + g + '</span>' +
        '<small><span class="sr-only"> </span>' + esc(label) + '</small></button>';
}
const drMark = d => ch => !d[ch] ? '' : d[ch][0] >= 70 ? ' m-good' : ' m-try';
const nfmt = n => n.toLocaleString(isMn() ? 'mn-MN' : 'en-US');
// the kanji tiles under the search field, in the chosen order
function kBody() {
    const mark = drMark(drLoad()), groups = kGroups(), total = groups.reduce((s, g) => s + g.list.length, 0);
    const tiles = list => '<div class="ko-kgrid">' + list.map(i => { const x = kanji(i); return tile(i, x.g, x.mean, mark(x.g)); }).join('') + '</div>';
    if (!total) return '<p class="ko-empty">' + OF('n.noMatch', { q: esc(kQuery.trim()) }) + '</p>';
    return groups.map(g => g.head
        ? '<section class="ko-kgroup"><h2>' + g.head + ' <span class="c">' + OF('n.kanjiN', { n: nfmt(g.list.length) }) + '</span></h2>' + tiles(g.list) + '</section>'
        : tiles(g.list)).join('');
}
function kNote() {
    if (kSort === 'pho' && pkState === 'loading') return O('n.loading');
    if (kSort === 'pho' && pkState === 'failed') return O('n.phoFail');
    return O('n.sort.' + kSort + (kSort === 'rel' && kQuery.trim() ? 'Q' : '') + '.note');
}
function kCount() { return OF('n.kanjiN', { n: nfmt(kGroups().reduce((s, g) => s + g.list.length, 0)) }); }
function kFind() {
    return '<div class="ko-find"><div class="ko-q" role="search"><label for="ko-q" class="sr-only">' + O('n.search') + '</label>' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>' +
        '<input type="search" id="ko-q" data-act="kq" value="' + esc(kQuery) + '" placeholder="' + esc(O('n.searchPh')) + '" autocomplete="off" spellcheck="false" enterkeyhint="search"></div>' +
        '<div class="ko-sort" role="group" aria-labelledby="ko-sort-l"><span id="ko-sort-l">' + O('n.sortBy') + '</span>' +
        SORTS.map((s, j) => '<button type="button" class="ko-sb" data-act="ksort" data-i="' + j + '" aria-pressed="' + (kSort === s) + '">' + O('n.sort.' + s) + '</button>').join('') + '</div></div>' +
        '<p class="ko-kmeta"><span class="ko-count" role="status">' + kCount() + '</span> <span class="ko-snote">' + kNote() + '</span></p>';
}
// Redraws the tiles and the line above them, never the field, so typing keeps its place.
// A new order crosses (the old tiles fade over the new); a keystroke simply replaces them.
function renderKBody(cross) {
    const host = root.querySelector('#ko-kbody'); if (!host) return;
    const put = () => { host.innerHTML = kBody(); };
    if (cross && window.ghostSwap && !calm()) window.ghostSwap(host, put); else put();
    const c = root.querySelector('.ko-count'), n = root.querySelector('.ko-snote');
    if (c) c.textContent = kCount();
    if (n) n.textContent = kNote();
    root.querySelectorAll('.ko-sb').forEach((b, j) => b.setAttribute('aria-pressed', String(kSort === SORTS[j])));
}
function grid() {
    const sid = S.scr, mark = drMark(drLoad());
    let body;
    if (sid === 'k') {
        if (kSort === 'pho') loadPhonetics();
        body = kFind() + '<div id="ko-kbody">' + kBody() + '</div>';
    } else {
        const head = HEAD[isMn() ? 'mn' : 'en'];
        body = '<div class="ko-kana"><div class="row hd" aria-hidden="true">' + head.map(h => '<span>' + h + '</span>').join('') + '</div>';
        for (let r = 0; r < 5; r++) {
            body += '<div class="row">';
            for (let c = 0; c < 11; c++) {
                const i = r * 11 + c, x = kana(sid, i);
                body += x ? tile(i, x.g, x.rd, mark(x.g)) : '<span class="ko-t gap" aria-hidden="true"></span>';
            }
            body += '</div>';
        }
        body += '</div>';
    }
    return '<section class="ko-screen ko-grid s-' + sid + '"><h1>' + sName(sid) + '</h1><p class="ko-lead">' + O('n.pick') + '</p>' + body + '</section>';
}

// ---------------------------------------------------------------------------
// Screen 3: one letter, four blocks
// ---------------------------------------------------------------------------
// A block is a data-mod of the one host, so the visitor can move, fold, remove and resize it.
const block = (id, cls, inner) => '<section class="ko-blk ' + cls + '" data-mod="' + id + '" data-mod-name="mod.or.' + id + '" data-mod-resize="wh">' + inner + '</section>';
const bh = (title, extra) => '<div class="ko-bh"><h2>' + title + '</h2>' + (extra || '') + '</div>';
function originButtons(x) {
    const sid = S.scr;
    if (sid === 'k') {
        const lab = x.parts ? OF('n.parts', { p: x.parts }) : x.shape ? O('n.shape' + x.shape) : O('n.borrowed');
        return '<button type="button" class="ko-src t-k" data-act="origin" data-w="k"><span class="pair"><span class="g" lang="ja">' + x.g + '</span></span>' +
            '<span class="lab">' + lab + '</span><span class="go">' + O('n.openStory') + ' ›</span></button>';
    }
    const one = w => {
        const src = w === 'h' ? x.srcH : x.srcA, to = w === 'h' ? x.hira : x.kata;
        return '<button type="button" class="ko-src t-' + w + '" data-act="origin" data-w="' + w + '"><span class="pair"><span class="g" lang="ja">' + src + '</span>' +
            '<span class="arr" aria-hidden="true">→</span><span class="g ' + scr(w).cls + '" lang="ja">' + to + '</span></span>' +
            '<span class="lab">' + OF(w === 'h' ? 'n.fromH' : 'n.fromA', { k: src }) + '</span><span class="go">' + O('n.openStory') + ' ›</span></button>';
    };
    return sid === 'h' ? one('h') + one('a') : one('a') + one('h');
}
function soundRows(x) {
    if (S.scr !== 'k') return '<button type="button" class="ko-play" data-act="say" data-say="' + esc(x.g) + '" data-rate="0.9">▶ ' + O('n.listen') + '</button>' +
        '<button type="button" class="ko-btn" data-act="say" data-say="' + esc(x.g) + '" data-rate="0.5">' + O('n.slow') + '</button>' +
        '<p class="ko-note">' + OF('n.says', { r: x.rd }) + '</p>';
    // a kanji alone is read aloud by whichever reading the voice guesses, so each reading is its own button
    const row = (lab, list) => list.length ? '<div class="ko-read"><span class="lab">' + lab + '</span>' + list.map(r =>
        '<button type="button" class="ko-btn" data-act="say" data-say="' + esc(r) + '" data-rate="0.8"><span lang="ja">' + r + '</span> ▶</button>').join('') + '</div>' : '';
    return row(O('v.c.onR'), x.on) + row(O('v.c.kunR'), x.kun);
}
function letterPage() {
    const x = letter(), s = scr(S.scr), k = S.scr === 'k';
    const ord = order(), at = ord.indexOf(S.i), prev = ord[at - 1], next = ord[at + 1];
    const sub = k ? '<span class="m">«' + esc(x.mean) + '»</span>' + (x.on.concat(x.kun).length ? '<span class="r" lang="ja">' + x.on.concat(x.kun).join(' · ') + '</span>' : '')
        : (isMn() ? '<span class="m">' + x.cy + '</span>' : '') + '<span class="r">' + x.ro + '</span>';   // the Cyrillic spelling is for a Mongolian reader
    const hero = '<div class="ko-glyph ' + s.cls + '" lang="ja">' + x.g + '</div><div class="ko-sub">' + sub + '</div>' +
        (k ? '' : '<p class="ko-pair">' + O('legend.' + (S.scr === 'h' ? 'katakana' : 'hiragana')) + ' <span class="' + (S.scr === 'h' ? 'c-a' : 'c-h') + '" lang="ja">' + x.pair + '</span></p>') +
        '<div class="ko-step">' + (prev !== undefined ? '<button type="button" class="ko-btn" data-act="letter" data-i="' + prev + '">‹ <span lang="ja">' + (k ? kanji(prev).g : kana(S.scr, prev).g) + '</span></button>' : '<span></span>') +
        (next !== undefined ? '<button type="button" class="ko-btn" data-act="letter" data-i="' + next + '"><span lang="ja">' + (k ? kanji(next).g : kana(S.scr, next).g) + '</span> ›</button>' : '') + '</div>';
    const practice = '<div class="ko-prac"><div><div class="ko-model ' + s.cls + '"><span class="sheet" id="op-model"></span>' +
        '<button type="button" class="ko-replay" data-act="replay" aria-label="' + esc(O('draw.replay')) + '">↻</button></div>' +
        '<div class="ko-padbox" id="pr-canvas-wrap"><span class="sheet is-ghost" id="pr-ghost"></span><canvas id="pr-canvas" aria-label="' + esc(O('draw.pad')) + '"></canvas></div>' +
        '<div class="ko-padbar"><button type="button" class="ko-btn" data-act="undo">' + O('draw.undo') + '</button><button type="button" class="ko-btn" data-act="clear">' + O('draw.clear') + '</button></div></div>' +
        '<div><p class="ko-note">' + O('v.watch') + '</p><div id="pr-results" aria-live="polite"></div><div id="pr-progress" class="p-' + s.seg + '"></div>' +
        '<h3 class="ko-h3">' + O('v.lookalike') + '</h3>' + SETS[S.scr].map((chs, n) =>
            '<div class="ko-look"><span class="' + s.cls + '" lang="ja">' + chs + '</span><p>' + O('v.set.' + S.scr + (n + 1)) + '</p></div>').join('') + '</div></div>';
    return '<section class="ko-screen ko-letter s-' + S.scr + '"><h1 class="sr-only">' + OF('n.letterH', { g: x.g, s: sName(S.scr) }) + '</h1>' +
        '<div class="ko-blocks" data-mod-host="or-letter" data-mod-grid="24">' +
        block('hero', 'b-hero t-' + S.scr, hero) +
        block('origin', 'b-origin', bh(k ? O('n.originK') : O('n.origin'), '<span class="ko-hint">' + O('n.originHint') + '</span>') + '<div class="ko-srcs' + (k ? ' one' : '') + '">' + originButtons(x) + '</div>') +
        block('sound', 'b-sound', bh(O('n.sound')) + '<div class="ko-sound">' + soundRows(x) + '<p class="ko-note ko-novoice" hidden>' + O('n.noVoice') + '</p></div>') +
        block('practice', 'b-practice', bh(O('n.practice'), '<span class="ko-hint" id="ko-strokes">' + (x.n ? OF('draw.strokes', { n: x.n }) : '') + '</span>') + practice) +
        '</div></section>';
}

// ---------------------------------------------------------------------------
// Screen 4: an origin kanji's own page -- the path it took, and the timeline
// ---------------------------------------------------------------------------
function originKanji() {
    const x = letter();
    return S.scr === 'k' ? x.g : S.from === 'h' ? x.srcH : x.srcA;
}
function originPage() {
    const x = letter(), w = S.from, kk = w === 'k';
    const src = originKanji();
    let lead, steps;
    if (kk) {
        lead = x.parts ? OF('n.leadKp', { p: x.parts }) : x.shape ? O(x.shape === 'p' ? 'n.leadKpic' : 'n.leadKs') : O('n.leadKb');
        steps = [[O('v.c.zh'), x.g, '«' + esc(x.mean) + '»'], [O('v.c.on'), x.on[0] || '—', O('v.c.onS')], [O('v.c.kun'), x.kun[0] || '—', O('v.c.kunS')]];
        if (x.parts) steps.unshift([O('n.partsLab'), x.parts.replace(/ \+ /g, '+'), O('n.partsS')]);
    } else {
        const to = w === 'h' ? x.hira : x.kata;
        lead = OF(w === 'h' ? 'n.leadH' : 'n.leadA', { g: to });
        steps = [[O('v.c.kanji'), src, O('v.c.kanjiS')], [O('v.c.man'), src, OF('v.c.manS', { r: x.rd })], [sName(w), to, O('v.c.' + w)]];
    }
    const cls = kk ? 'c-k' : scr(w).cls, last = steps.length - 1;
    const chain = '<ol class="ko-chain">' + steps.map((st, j) => '<li class="' + (j === last ? 'end' : '') + '">' +
        (j ? '<span class="arr" aria-hidden="true">→</span>' : '') + '<span class="lab">' + st[0] + '</span><span class="g' + (j === last ? ' ' + cls : '') + '" lang="ja">' + st[1] + '</span><small>' + st[2] + '</small></li>').join('') + '</ol>';
    return '<section class="ko-screen ko-origin s-' + S.scr + '"><h1>' + OF('n.storyOf', { k: '<span lang="ja">' + src + '</span>' }) + '</h1><p class="ko-lead">' + lead + '</p>' +
        '<section class="ko-blk b-path">' + bh(O('n.pathH')) + chain + '</section>' +
        '<section class="ko-blk b-time">' + bh(O('n.timeH')) + rail(kk ? 'k' : w) + eraPanel(kk ? 'k' : w) + '</section>' +
        '<p class="ko-back"><button type="button" class="ko-btn" data-act="letter" data-i="' + S.i + '">‹ ' + OF('n.backTo', { g: '<span lang="ja">' + x.g + '</span>' }) + '</button></p></section>';
}
function rail(sid) {
    return '<ol class="ko-rail">' + ERAS.map((e, j) => '<li><button type="button" class="' + (eraMine(e, sid) ? 'mine' : '') + (S.era === j ? ' open' : '') +
        '" data-act="era" data-i="' + j + '" aria-pressed="' + (S.era === j) + '" aria-controls="ko-era"><span class="y">' + e[0] + '</span><i aria-hidden="true"></i><span class="t">' +
        O('v.era.' + (j + 1)) + '</span></button></li>').join('') + '</ol>';
}
function eraPanel(sid, stay) {
    const e = ERAS[S.era], n = S.era + 1, k = 'era' + n + '.', mine = eraMine(e, sid);
    const img = /^[a-z-]+$/.test(e[2]);
    const cap = window.I18N_STRINGS && window.I18N_STRINGS['origins.' + k + 'cap'] ? O(k + 'cap') : '';
    return '<div class="ko-era' + (stay ? ' stay' : '') + '" id="ko-era" aria-live="polite"><div class="vis' + (img ? ' img' : '') + '">' + (img ? '<img src="images/origins/' + e[2] + '.jpg" alt="' + esc(strip(cap)) + '" loading="lazy" decoding="async">'
            : '<span lang="ja">' + e[2] + '</span>') + '</div>' +
        '<div class="txt"><p class="when">' + O(k + 'when') + ' · ' + O(k + 'sub') + '</p><h3>' + O(k + 'title') + '</h3>' +
        (mine ? '<p class="mine">' + OF('v.mine', { s: sid === 'k' ? sName('k') : sName(sid) }) + '</p>' : '') +
        '<p>' + O(k + 'p1') + '</p>' + (cap ? '<p class="cap">' + cap + '</p>' : '') +
        '<div class="step"><button type="button" class="ko-btn" data-act="era" data-i="' + (S.era - 1) + '"' + (S.era ? '' : ' disabled') + '>' + O('v.prev') + '</button>' +
        '<span>' + n + ' / ' + ERAS.length + '</span>' +
        '<button type="button" class="ko-btn" data-act="era" data-i="' + (S.era + 1) + '"' + (S.era < ERAS.length - 1 ? '' : ' disabled') + '>' + O('v.next') + '</button></div></div></div>';
}

// ---------------------------------------------------------------------------
// Drawing the page
// ---------------------------------------------------------------------------
const root = $('op');
function setHash() {
    const h = !S.scr ? '' : '#' + S.scr + (S.i >= 0 ? '-' + S.i + (S.from ? '-' + S.from : '') : '');
    if (location.hash !== h) history.replaceState(null, '', location.pathname + location.search + h);
}
function draw(opt) {
    opt = opt || {};
    const active = document.activeElement, act = active && root.contains(active) && active.dataset.act ? [active.dataset.act, active.dataset.i] : null;
    root.className = 'ko' + (S.scr ? ' on-' + S.scr : '');
    const screen = !S.scr ? home() : S.i < 0 ? grid() : S.from ? originPage() : letterPage();
    root.innerHTML = crumbs() + screen;
    if (opt.stay) root.querySelector('.ko-screen').classList.add('stay');
    setHash();
    if (S.scr && S.i >= 0 && !S.from) { drawPractice(); voiceCheck(); }
    // keep the keyboard where it was: the same control in the new drawing, if there is one
    const back = opt.focus ? root.querySelector(opt.focus) : act && root.querySelector('[data-act="' + act[0] + '"]' + (act[1] !== undefined ? '[data-i="' + act[1] + '"]' : ''));
    if (back) back.focus({ preventScroll: true });
}
// the voice that reads aloud is the device's own; say so when it has no Japanese one
function voiceCheck() {
    if (!('speechSynthesis' in window)) { const n = root.querySelector('.ko-novoice'); if (n) n.hidden = false; return; }
    const look = () => {
        const v = speechSynthesis.getVoices(); if (!v.length) return;
        const n = root.querySelector('.ko-novoice'); if (n) n.hidden = v.some(x => /^ja/i.test(x.lang));
    };
    look();
    speechSynthesis.addEventListener('voiceschanged', look, { once: true });
}
function say(text, rate) {
    if (!('speechSynthesis' in window)) return;
    try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ja-JP'; u.rate = rate;
        const v = speechSynthesis.getVoices().find(x => /^ja/i.test(x.lang));
        if (v) u.voice = v;
        speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { /* no voice: the note under the buttons says so */ }
}

// ---------------------------------------------------------------------------
// The pad: watch the model, then draw it; each stroke is checked by where it starts and ends
// ---------------------------------------------------------------------------
const pr = { ch: '', strokes: [], cur: null, res: [], model: [], saved: false, last: null, tok: 0, scale: 1, dpr: 1 };
const sharedRec = ch => (typeof KANA_STROKES !== 'undefined' && KANA_STROKES[ch]) ? Promise.resolve(KANA_STROKES[ch])
    : window.StrokeDraw ? window.StrokeDraw.load(ch).catch(() => null) : Promise.resolve(null);
function sheetInto(host, ch, rec, opt) {
    if (!host || !rec || !window.StrokeDraw) return null;
    host.innerHTML = '';
    const svg = window.StrokeDraw.sheet(opt.still ? '' : ch);
    host.appendChild(svg);
    window.StrokeDraw.draw(svg, rec, opt);
    return svg;
}
async function drawPractice() {
    const tok = ++pr.tok, x = letter(), ch = x ? x.g : '';
    pr.ch = ch; pr.strokes = []; pr.res = []; pr.cur = null; pr.saved = false; pr.last = null; pr.model = [];
    sizeCanvas(); paintResults(); paintProgress();
    const rec = await sharedRec(ch);
    if (tok !== pr.tok || !$('pr-ghost')) return;
    sheetInto($('op-model'), ch, rec, { numbers: true, tip: true, ghost: true, speed: 0.8 });
    const g = sheetInto($('pr-ghost'), ch, rec, { still: true, width: 5 });
    // stroke endpoints, in KanjiVG's 109 box
    pr.model = g ? [...g.querySelectorAll('.sd-stroke')].map(p => { const n = p.getTotalLength(), a = p.getPointAtLength(0), b = p.getPointAtLength(n); return { a: [a.x, a.y], b: [b.x, b.y] }; }) : [];
    // the drawing's own count: five kanji are drawn in a KanjiVG variant a stroke or two longer
    const cnt = $('ko-strokes');
    if (cnt && pr.model.length) cnt.textContent = OF('draw.strokes', { n: pr.model.length });
    paintResults();
}
function sizeCanvas() {
    const cv = $('pr-canvas'), wrap = $('pr-canvas-wrap');
    if (!cv) return;
    const size = wrap.clientWidth;
    if (!size) return;
    const dpr = window.devicePixelRatio || 1;
    cv.width = size * dpr; cv.height = size * dpr;
    pr.scale = size / 109; pr.dpr = dpr;
    paintCanvas();
}
function paintCanvas() {
    const cv = $('pr-canvas'); if (!cv || !cv.width) return;
    const x = cv.getContext('2d'), k = pr.scale * pr.dpr;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height);
    x.setTransform(k, 0, 0, k, 0, 0);
    x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 5;
    // the tokens are light-dark() pairs, which a canvas cannot read: resolve them through a probe inside the pad
    const wrap = $('pr-canvas-wrap');
    const probe = wrap.querySelector('.op-probe') || wrap.appendChild(Object.assign(document.createElement('i'), { className: 'op-probe' }));
    const res = v => { probe.style.color = 'var(' + v + ')'; return getComputedStyle(probe).color; };
    const col = { ok: res('--ok'), miss: res('--miss'), ink: res('--pen') };
    const line = (pts, c) => { if (pts.length < 2) return; x.strokeStyle = c; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); pts.forEach(p => x.lineTo(p[0], p[1])); x.stroke(); };
    pr.strokes.forEach((pts, i) => line(pts, pr.res[i] === true ? col.ok : pr.res[i] === false ? col.miss : col.ink));
    if (pr.cur) line(pr.cur, col.ink);
}
const stars = s => s >= 90 ? '★★★' : s >= 70 ? '★★☆' : s >= 50 ? '★☆☆' : '☆☆☆';
function paintResults() {
    const box = $('pr-results'); if (!box) return;
    const n = pr.model.length, done = pr.strokes.length;
    const chips = pr.model.map((_, i) => '<span class="' + (pr.res[i] === true ? 'ok' : pr.res[i] === false ? 'miss' : '') + '">' + (i + 1) + (pr.res[i] === true ? ' ✓' : pr.res[i] === false ? ' ✗' : '') + '</span>').join('');
    let msg = done === 0 ? O('draw.start') : done < n ? done + ' / ' + OF('draw.strokes', { n }) : '';
    if (done >= n && n) { const bad = pr.res.filter(r => r === false).length; msg = bad ? OF('draw.redo', { n: bad }) : O('draw.perfect'); }
    if (done > n) msg = OF('draw.extra', { n });
    if (done >= n && n && !pr.saved) { pr.saved = true; drRecord(); }
    let score = '';
    if (pr.last && done >= n) score = '<p class="op-score"><b>' + pr.last.s + '</b> ' + O('type.points') + ' <span class="op-stars" aria-hidden="true">' + stars(pr.last.s) + '</span> ' +
        '<span>' + OF('draw.best', { b: pr.last.best, n: pr.last.tries }) + (pr.last.rec ? ' · <em>' + O('type.record') + '</em>' : '') + '</span></p>';
    else { const r = drLoad()[pr.ch]; if (r) score = '<p class="op-score is-past"><span>' + OF('draw.best', { b: r[0], n: r[1] }) + '</span></p>'; }
    box.innerHTML = '<div class="op-chipset">' + chips + '</div><p class="msg">' + msg + '</p>' + score;
}
function judge(pts, i) {
    const m = pr.model[i]; if (!m) return false;
    const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    return d(pts[0], m.a) < 24 && d(pts[pts.length - 1], m.b) < 28;
}
function wireCanvas() {
    // delegated, because the pad is drawn again with every page
    const pt = (cv, e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / pr.scale, (e.clientY - r.top) / pr.scale]; };
    root.addEventListener('pointerdown', e => {
        const cv = e.target.closest('#pr-canvas'); if (!cv) return;
        cv.setPointerCapture(e.pointerId); pr.cur = [pt(cv, e)]; e.preventDefault();
    });
    root.addEventListener('pointermove', e => { const cv = e.target.closest('#pr-canvas'); if (cv && pr.cur) { pr.cur.push(pt(cv, e)); paintCanvas(); } });
    const end = () => {
        if (!pr.cur) return;
        if (pr.cur.length > 2) { const i = pr.strokes.length; pr.strokes.push(pr.cur); pr.res[i] = judge(pr.cur, i); }
        pr.cur = null; paintCanvas(); paintResults();
    };
    root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);
    new ResizeObserver(() => sizeCanvas()).observe(root);
}

const DR_KEY = 'khanjp-origins-draw';
const drLoad = () => { try { return drNorm(JSON.parse(localStorage.getItem(DR_KEY) || '{}')); } catch (e) { return {}; } };
const drSave = d => { try { localStorage.setItem(DR_KEY, JSON.stringify(d)); } catch (e) { /* private mode */ } };
function scoreAttempt() {
    const f = dd2 => dd2 <= 10 ? 1 : dd2 >= 40 ? 0 : 1 - (dd2 - 10) / 30;
    const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    let sum = 0;
    pr.model.forEach((m, i) => { const s = pr.strokes[i]; if (s) sum += (f(d(s[0], m.a)) + f(d(s[s.length - 1], m.b))) / 2; });
    const extra = Math.max(0, pr.strokes.length - pr.model.length);
    return Math.max(0, Math.round(sum / Math.max(1, pr.model.length) * 100 - extra * 10));
}
function drRecord() {
    const s = scoreAttempt(), d = drLoad(), r = d[pr.ch] || [0, 0];
    const first = r[1] === 0, rec = s > r[0];
    d[pr.ch] = [Math.max(r[0], s), r[1] + 1];
    drSave(d);
    queueSync();
    pr.last = { s, rec: rec && !first, best: d[pr.ch][0], tries: d[pr.ch][1] };
    paintProgress();
}

// the characters of the open script, for the progress line under the pad
function setChars(sid) {
    if (sid === 'k') return KFLAT.slice();
    return KANA_ORDER.map(i => kana(sid, i).g);
}
function paintProgress() {
    const box = $('pr-progress'); if (!box || !S.scr) return;
    const d = drLoad(), chars = setChars(S.scr);
    const good = chars.filter(c => d[c] && d[c][0] >= 70).length, tried = chars.filter(c => d[c]);
    const avg = tried.length ? Math.round(tried.reduce((a, c) => a + d[c][0], 0) / tried.length) : 0;
    box.innerHTML = '<p><b>' + OF('v.learned', { g: good, n: chars.length }) + '</b> · ' + (tried.length ? OF('draw.tried', { n: tried.length, a: avg }) : O('type.none')) + '</p>' +
        '<span class="op-meter" aria-hidden="true"><i style="width:' + (good / chars.length * 100) + '%"></i></span>';
}

// ---------------------------------------------------------------------------
// Clicks: one delegated listener
// ---------------------------------------------------------------------------
function onClick(e) {
    const b = e.target.closest('[data-act]'); if (!b || !root.contains(b) || b.disabled) return;
    const a = b.dataset.act, i = +b.dataset.i;
    if (a === 'home') move(() => { S.scr = null; S.i = -1; S.from = null; }, { focus: '.ko-script' });
    else if (a === 'script') move(() => { S.scr = b.dataset.id; S.i = -1; S.from = null; }, { focus: '.ko-t[data-act="letter"]' });
    else if (a === 'grid') {
        const was = S.i;
        move(() => { S.i = -1; S.from = null; }, { focus: '.ko-t[data-i="' + was + '"]' });
    } else if (a === 'letter') move(() => { S.i = i; S.from = null; }, { focus: '.ko-crumb.is-here' });
    else if (a === 'ksort') {
        const s = SORTS[i]; if (!s || s === kSort) return;
        kSort = s;
        try { localStorage.setItem(SORT_KEY, s); } catch (err) { /* private mode: the order lasts this visit */ }
        if (s === 'pho') loadPhonetics();
        renderKBody(true);
    } else if (a === 'origin') {
        const w = b.dataset.w;
        move(() => { S.from = w; S.era = ERA_OF[w]; }, { focus: '.ko-rail .open' });
    } else if (a === 'era') {
        if (i === S.era || i < 0 || i >= ERAS.length) return;
        // the era text crosses: the old one is laid over the new as a ghost and fades
        const inPanel = !!b.closest('#ko-era'), fwd = i > S.era;
        S.era = i;
        const host = root.querySelector('.b-time');
        const swap = () => {
            host.querySelector('.ko-rail').outerHTML = rail(S.from === 'k' ? 'k' : S.from);
            host.querySelector('#ko-era').outerHTML = eraPanel(S.from === 'k' ? 'k' : S.from, false);
        };
        if (window.ghostSwap && !calm()) window.ghostSwap(host, swap); else swap();
        const st = [...root.querySelectorAll('#ko-era .step .ko-btn')];
        const f = inPanel ? (fwd ? st[1] : st[0]) : root.querySelector('.ko-rail [data-i="' + i + '"]');
        (f && !f.disabled ? f : st.find(x => !x.disabled) || root.querySelector('.ko-rail .open')).focus({ preventScroll: true });
    } else if (a === 'say') say(b.dataset.say, +b.dataset.rate || 0.9);
    else if (a === 'replay') drawPractice();
    else if (a === 'undo') { pr.strokes.pop(); pr.res.length = pr.strokes.length; pr.saved = false; pr.last = null; paintCanvas(); paintResults(); }
    else if (a === 'clear') { pr.strokes = []; pr.res = []; pr.saved = false; pr.last = null; paintCanvas(); paintResults(); }
}
function onKey(e) {
    // on a letter page the arrow keys step through the script, unless the pad or a field has them
    if (!S.scr || S.i < 0 || S.from || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, canvas, [contenteditable]')) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const ord = order(), at = ord.indexOf(S.i), to = ord[at + (e.key === 'ArrowRight' ? 1 : -1)];
    if (to === undefined) return;
    e.preventDefault();
    move(() => { S.i = to; }, { focus: '.ko-crumb.is-here' });
}

// ---------------------------------------------------------------------------
// ------------------------------------------------------------------ progress on the account (migration 015)
// Typing and drawing progress live in localStorage whether or not anyone is signed in, because the
// page works without an account. Signed in, both stores are merged with the account's
// origins_progress row in both directions and never subtracted from, so a second device cannot wipe
// out the first one's work:
//  - typing points are counted per browser (xpBy, under a random label each) and summed, so rounds
//    played on a phone and a laptop between syncs add up instead of one total overwriting the other;
//    a record keeps the higher score; recent rounds are a union by time, the last ten;
//  - drawing keeps the higher best score and the higher try count per character.
// The device copy remembers which account it was last merged with, and that account's reset stamp.
// A DIFFERENT account signing in here takes its own progress instead of receiving the previous
// person's, and a reset made on any device (reset_own_progress stamps reset_at) makes every other
// device drop its copy rather than upload it straight back. Work done signed out has no owner yet
// and is merged into whichever account signs in next, as on every other tool.
// Any failure -- offline, a two-step session not finished, migration 015 not run -- leaves the
// device copy working on its own.
const DEV_KEY = 'khanjp-origins-device', OWNER_KEY = 'khanjp-origins-owner', OP_TABLE = 'origins_progress';
const DEV = (() => {
    try {
        let d = localStorage.getItem(DEV_KEY);
        if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem(DEV_KEY, d); }
        return d;
    } catch (e) { return 'here'; }   // private mode: nothing is kept, so nothing needs telling apart
})();
const num = v => Number.isFinite(v) && v > 0 ? Math.round(v) : 0;
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
function tyNorm(d) {
    d = isObj(d) ? d : {};
    const t = { xp: 0, xpBy: {}, best: {}, hist: [] };
    if (isObj(d.xpBy)) Object.entries(d.xpBy).forEach(([k, v]) => { if (num(v)) t.xpBy[k] = num(v); });
    let sum = Object.values(t.xpBy).reduce((a, b) => a + b, 0);
    // A store written before the sync has a total and no labels, and a page still running the
    // previous release adds to the total alone: whatever the total holds beyond the labelled points
    // was earned in this browser.
    if (num(d.xp) > sum) { t.xpBy[DEV] = (t.xpBy[DEV] || 0) + num(d.xp) - sum; sum = num(d.xp); }
    t.xp = sum;
    if (isObj(d.best)) Object.entries(d.best).forEach(([k, v]) => { if (isObj(v) && num(v.s)) t.best[k] = { s: num(v.s), k: num(v.k), a: num(v.a) }; });
    if (Array.isArray(d.hist)) t.hist = d.hist.filter(h => isObj(h) && Number.isFinite(h.s)).map(h => num(h.t) ? { s: h.s, l: h.l, t: num(h.t) } : { s: h.s, l: h.l }).slice(-10);
    return t;
}
function drNorm(d) {
    const out = {};
    if (isObj(d)) Object.entries(d).forEach(([ch, r]) => {
        if (Array.isArray(r) && ch.length <= 2 && Number.isFinite(r[0]) && num(r[1])) out[ch] = [Math.max(0, Math.min(100, Math.round(r[0]))), num(r[1])];
    });
    return out;
}
function tyMerge(a, b) {
    const m = { xpBy: Object.assign({}, a.xpBy), best: Object.assign({}, a.best), hist: [] };
    Object.entries(b.xpBy).forEach(([k, v]) => { m.xpBy[k] = Math.max(m.xpBy[k] || 0, v); });
    Object.entries(b.best).forEach(([k, v]) => { if (!m.best[k] || v.s > m.best[k].s) m.best[k] = v; });
    const seen = new Set();
    m.hist = a.hist.concat(b.hist).filter(h => { const id = (h.t || 0) + '|' + h.s + '|' + h.l; return !seen.has(id) && seen.add(id); })
        .sort((x, y) => (x.t || 0) - (y.t || 0)).slice(-10);
    return tyNorm(m);
}
function drMerge(a, b) {
    const m = Object.assign({}, a);
    Object.entries(b).forEach(([ch, r]) => { const l = m[ch]; m[ch] = l ? [Math.max(l[0], r[0]), Math.max(l[1], r[1])] : r; });
    return m;
}
function accountSession() {
    const s = window.getCurrentSession && window.getCurrentSession();
    return s && s.user && window.supabaseReady && window.supabaseClient ? s : null;
}
function readOwner() { try { const o = JSON.parse(localStorage.getItem(OWNER_KEY) || 'null'); return isObj(o) && o.u ? o : null; } catch (e) { return null; } }
async function syncNow() {
    const s = accountSession();
    if (!s) return;
    const sb = window.supabaseClient, uid = s.user.id;
    const { data, error } = await sb.from(OP_TABLE).select('typing, drawing, reset_at').eq('user_id', uid).maybeSingle();
    if (error) return;
    const rt = tyNorm(data && data.typing), rd = drNorm(data && data.drawing), rr = (data && data.reset_at) || null;
    const o = readOwner();
    // the copy here is this account's own unless it was last merged with another account, or before a reset
    const own = !o || (o.u === uid && (o.r || null) === rr);
    const t = own ? tyMerge(tyLoad(), rt) : rt, d = own ? drMerge(drLoad(), rd) : rd;
    tySave(t); drSave(d);
    try { localStorage.setItem(OWNER_KEY, JSON.stringify({ u: uid, r: rr })); } catch (e) { /* private mode */ }
    paintProgress();
    // key order can differ between the two, which costs at most one write too many
    if (JSON.stringify(t) !== JSON.stringify(rt) || JSON.stringify(d) !== JSON.stringify(rd)) {
        await sb.from(OP_TABLE).upsert({ user_id: uid, typing: t, drawing: d, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    }
}
let syncTimer = 0, syncChain = Promise.resolve();
function runSync() { syncTimer = 0; syncChain = syncChain.then(syncNow).catch(() => { /* the device copy carries on */ }); return syncChain; }
// after a round or a drawing; a burst of drawings becomes one write
function queueSync(wait = 1500) {
    clearTimeout(syncTimer);
    syncTimer = 0;
    if (accountSession()) syncTimer = setTimeout(runSync, wait);
}
// Typing progress is no longer shown on the page, but it is still merged with the account above,
// so rounds played on the earlier page are never lost.
const TY_KEY = 'khanjp-origins-typing';
const tyLoad = () => { try { return tyNorm(JSON.parse(localStorage.getItem(TY_KEY) || '{}')); } catch (e) { return tyNorm({}); } };
const tySave = d => { try { localStorage.setItem(TY_KEY, JSON.stringify({ xp: d.xp, xpBy: d.xpBy, best: d.best, hist: d.hist })); } catch (e) { /* private mode */ } };


// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
function fromHash() {
    const h = decodeURIComponent(location.hash);
    S.scr = null; S.i = -1; S.from = null;
    let m = /^#([hak])(?:-(\d+)(?:-([hak]))?)?$/.exec(h);
    if (m) {
        S.scr = m[1];
        const n = m[2] === undefined ? -1 : +m[2];
        const ok = S.scr === 'k' ? n >= 0 && n < KFLAT.length : n >= 0 && !!kana(S.scr, n);
        if (ok) {
            S.i = n;
            // a kanji has one story; a kana has two, its hiragana source and its katakana source
            if (m[3] && (S.scr === 'k' ? m[3] === 'k' : m[3] !== 'k')) { S.from = m[3]; S.era = ERA_OF[m[3]]; }
        }
        return;
    }
    // the earlier page's addresses: a practice page opens the script's first letter, where the pad
    // now is; a theory or history page opens the script's grid
    m = /^#(theory|history|practice)(?:-([hak]))?$/.exec(h);
    if (m) { S.scr = m[2] || 'h'; S.i = m[1] === 'practice' ? 0 : -1; }
}
const mast = () => { const h = document.querySelector('.site-header-wrap'); if (h) document.documentElement.style.setProperty('--mast', Math.round(h.getBoundingClientRect().height) + 'px'); };
root.addEventListener('click', onClick);
// the kanji search: every keystroke re-filters; Enter opens the best match
root.addEventListener('input', e => { if (e.target.id === 'ko-q') { kQuery = e.target.value; renderKBody(false); } });
root.addEventListener('keydown', e => {
    if (e.target.id !== 'ko-q' || e.key !== 'Enter' || e.isComposing || !kQuery.trim()) return;
    const first = root.querySelector('#ko-kbody .ko-t');
    if (first) { e.preventDefault(); first.click(); }
});
document.addEventListener('keydown', onKey);
wireCanvas();
['themechange', 'displayprefchange'].forEach(ev => window.addEventListener(ev, () => paintCanvas()));   // canvas colours are resolved, so they must be re-read
window.addEventListener('hashchange', () => { fromHash(); draw(); });
window.addEventListener('resize', mast);
// a language switch relabels the screen on view; it is not an arrival
document.addEventListener('sitelangchange', () => draw({ stay: true }));
mast();
fromHash();
draw();
// signing in (or a known session on arrival) merges the two stores; signing out leaves the copy here alone
if (window.onAuthChange) window.onAuthChange(s => { if (s) runSync(); });
// a write still waiting when the tab is hidden goes now, since the tab may not come back
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && syncTimer) { clearTimeout(syncTimer); runSync(); } });
