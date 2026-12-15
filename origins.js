// Kana Origins (origins.html), rebuilt 2026-12-11: THREE LENSES x THE SAME THREE SCRIPTS.
// Each lens -- Онол (what is it for?), Түүх (where did it come from?), Дадлага (how is it written?)
// -- asks its one question of each script (hiragana, katakana, kanji), so the nine pages are one
// table read two ways, and every page is drawn by ONE template: the question, a specimen of the
// picked character, the script's character set faced for this lens, one figure, three points.
//
// The page opens on a dial: the alphabet bursts into the three lenses; a lens opens into the
// same three scripts; a script opens its page. On a page, a sticky bar holds the way back, the
// three scripts and the lens's question, and the two screen edges switch lens keeping the script.
// The open page is the URL hash (#history-a); no hash is the dial.
//
// EVERY ENTRANCE HAS ITS EXIT. A block that bursts out collapses back the way it came; a page,
// a figure and the era window fade or slide out before the next one fades in. `leave()` runs the
// exit, then the state changes and the page is drawn again. Reduced motion skips the wait.
//
// Every visible string comes from origins-i18n-strings.js; draw() runs again on `sitelangchange`.
// Depends on i18n.js (window.t / window.tf / window.siteLang), kana-strokes.js (KANA_STROKES) and
// stroke-draw.js (window.StrokeDraw); the kanji's strokes are fetched from strokes/kNN.json.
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
// The set is drawn on its side: five vowel rows of eleven consonant columns. Index i = row * 11 + col.
const HEAD = { mn: ['', 'к', 'с', 'т', 'н', 'х', 'м', 'я', 'р', 'в', 'н'], en: ['', 'k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'w', 'n'] };
const strokesOf = ch => (typeof KANA_STROKES !== 'undefined' && KANA_STROKES[ch]) ? KANA_STROKES[ch].s.length : 0;
function kana(sid, i) {
    const cell = KANA_ROWS[i % 11][1][Math.floor(i / 11)];
    if (!cell) return null;
    const h = sid === 'h', g = h ? cell[0] : cell[1];
    return { g, cy: cell[2], ro: cell[3], rd: isMn() ? cell[2] : cell[3], src: h ? cell[4] : cell[5], pair: h ? cell[1] : cell[0], n: strokesOf(g) };
}

// ---------------------------------------------------------------------------
// The kanji: four ways a kanji was made, a handful each
// ---------------------------------------------------------------------------
// [kanji, Mongolian, English, on (Chinese-derived reading), kun (native word), strokes, parts]
// The row's name and description are origins.v.kj.<r> / .<r>p.
const KJ = [
    [['日', 'нар', 'sun', 'にち', 'ひ', 4], ['月', 'сар', 'moon', 'げつ', 'つき', 4], ['山', 'уул', 'peak', 'さん', 'やま', 3], ['川', 'гол', 'river', 'せん', 'かわ', 3],
        ['木', 'мод', 'tree', 'もく', 'き', 4], ['火', 'гал', 'fire', 'か', 'ひ', 4], ['水', 'ус', 'water', 'すい', 'みず', 4], ['人', 'хүн', 'person', 'じん', 'ひと', 2],
        ['口', 'ам', 'mouth', 'こう', 'くち', 3], ['目', 'нүд', 'eye', 'もく', 'め', 5], ['田', 'талбай', 'field', 'でん', 'た', 5]],
    [['一', 'нэг', 'one', 'いち', 'ひと', 1], ['二', 'хоёр', 'two', 'に', 'ふた', 2], ['三', 'гурав', 'three', 'さん', 'み', 3], ['上', 'дээр', 'up', 'じょう', 'うえ', 3],
        ['下', 'доор', 'down', 'か', 'した', 3], ['本', 'үндэс', 'root', 'ほん', 'もと', 5], ['末', 'эцэс', 'end', 'まつ', 'すえ', 5], ['中', 'дунд', 'middle', 'ちゅう', 'なか', 4]],
    [['休', 'амрах', 'rest', 'きゅう', 'やすむ', 6, '人 + 木'], ['林', 'төгөл', 'grove', 'りん', 'はやし', 8, '木 + 木'], ['森', 'ой', 'forest', 'しん', 'もり', 12, '木 + 木 + 木'],
        ['明', 'гэгээ', 'bright', 'めい', 'あかるい', 8, '日 + 月'], ['男', 'эр', 'man', 'だん', 'おとこ', 7, '田 + 力'], ['好', 'дуртай', 'like', 'こう', 'すき', 6, '女 + 子'],
        ['鳴', 'жиргэх', 'sing', 'めい', 'なく', 14, '口 + 鳥']],
    [['時', 'цаг', 'time', 'じ', 'とき', 10, '日 + 寺'], ['晴', 'цэлмэг', 'clear', 'せい', 'はれる', 12, '日 + 青'], ['語', 'хэл', 'word', 'ご', 'かたる', 14, '言 + 吾'],
        ['花', 'цэцэг', 'flower', 'か', 'はな', 7, '艹 + 化'], ['問', 'асуух', 'ask', 'もん', 'とう', 11, '門 + 口']],
];
const KFLAT = KJ.flatMap((row, r) => row.map(x => ({ ch: x[0], mean: isMn => isMn ? x[1] : x[2], on: x[3], kun: x[4], n: x[5], parts: x[6], r })));
const kanji = i => { const x = KFLAT[i]; return { ...x, g: x.ch, mean: x.mean(isMn()) }; };

// ---------------------------------------------------------------------------
// Lenses and scripts
// ---------------------------------------------------------------------------
const LENS = ['theory', 'history', 'practice'];          // names are origins.view.<lens>
const SCR = [{ id: 'h', g: 'あ', seg: 'hira', cls: 'c-h' }, { id: 'a', g: 'ア', seg: 'kata', cls: 'c-a' }, { id: 'k', g: '漢', seg: 'kanji', cls: 'c-k' }];
const lensName = L => O('view.' + LENS[L]);
const sName = s => O('seg.' + s.seg);
const ask = (L, s) => OF('v.ask' + L, { s: sName(s), a: O('v.acc.' + s.id) });
// the dial: three slots around the centre block, and the way from each slot back to the centre
const SLOT = [[245, 10], [35, 355], [455, 355]], DX = [[0, 175], [210, -170], [-210, -170]];

// The page's state. ch keeps the picked character per script, so it survives a change of lens.
// open: the top dial has been opened by a click (it rests as one closed block until then)
const S = { view: -1, sel: -1, part: 0, ch: { h: 0, a: 0, k: 0 }, era: -1, back: -1, open: false };
const cur = sid => sid === 'k' ? kanji(S.ch.k) : kana(sid, S.ch[sid]);

// ---------------------------------------------------------------------------
// Words of the pages
// ---------------------------------------------------------------------------
// Three points per page: [title key, example, line key, separator]; the keys are origins.v.pt.*, and
// the line defaults to the title's key + 'p'. An example is one or more words, each [Japanese, mn, en]:
// what the word MEANS in «quotes», or for a single letter what it SOUNDS like, bare. Each word's
// translation is set directly under that word, never left to the line below to explain. A <b> in the
// Japanese is the part the point is about.
const Q = (mn, en) => ['«' + mn + '»', '“' + en + '”'];
const PTS = [
    { h: [['0h1', [['は', ...Q('сэдэв', 'topic')], ['を', ...Q('-ыг', 'object')], ['で', ...Q('-д', 'in')]]],
          ['0h2', [['食<b>べる</b>', ...Q('идэх', 'eat')]]], ['0h3', [['ありがとう', ...Q('баярлалаа', 'thank you')]]]],
      a: [['0a1', [['テレビ', ...Q('телевиз', 'television')]]], ['0a2', [['ドキドキ', ...Q('лүг лүг', 'thump-thump')]]],
          ['0a3', [['モンゴル', ...Q('Монгол', 'Mongolia')]]]],
      k: [['0k1', [['日本語', ...Q('япон хэл', 'Japanese')]]], ['0k2', [['<b>食</b>べる', ...Q('идэх', 'eat')]]],
          ['0k3', [['山田', ...Q('Ямада', 'Yamada')]]]] },
    { h: [['1x1', [['万葉仮名', ...Q('манъёгана', "man'yōgana")]], 'v.pt.1x1p'], ['1x2', [['安', 'ан', 'an'], ['あ', 'а', 'a']], 'v.pt.1h2p', '→'],
          ['1x3', [['源氏物語', ...Q('Гэнжийн үлгэр', 'The Tale of Genji')]], 'v.pt.1h3p']],
      a: [['1x1', [['万葉仮名', ...Q('манъёгана', "man'yōgana")]], 'v.pt.1x1p'], ['1x2', [['阿', 'а', 'a'], ['ア', 'а', 'a']], 'v.pt.1a2p', '→'],
          ['1x3', [['経', ...Q('судар', 'scripture')]], 'v.pt.1a3p']],
      k: [['1x1', [['百済', ...Q('Пэкжэ', 'Baekje')]], 'v.pt.1k1p'], ['1x2', [['音', ...Q('хятад дуудлага', 'Chinese reading')], ['訓', ...Q('япон үг', 'Japanese word')]], 'v.pt.1k2p'],
          ['1x3', [['漢文', ...Q('хятад бичвэр', 'classical Chinese')]], 'v.pt.1k3p']] },
    { h: [['2h1', [['の', 'но', 'no']]], ['2h2', [['ぬ', 'ну', 'nu']]], ['2h3', [['ぬ', 'ну', 'nu'], ['め', 'мэ', 'me']]]],
      a: [['2a1', [['ロ', 'ро', 'ro']]], ['2a2', [['コ', 'ко', 'ko']]], ['2a3', [['シ', 'ши', 'shi'], ['ツ', 'цу', 'tsu']]]],
      k: [['2k1', [['十', ...Q('арав', 'ten')]]], ['2k2', [['とめ', ...Q('зогсох', 'stop')], ['はね', ...Q('дэгээдэх', 'hook')], ['はらい', ...Q('сарних', 'sweep')]]],
          ['2k3', [['森', ...Q('ой', 'forest')]]]] },
];
// one example: each word over its own translation, the words side by side
const glossed = (words, sep, cls) => '<span class="ov2-gl">' + words.map((w, j) =>
    (j && sep ? '<span class="sep" aria-hidden="true">' + sep + '</span>' : '') +
    '<span class="u"><span class="jp ' + (w[3] || cls) + '" lang="ja">' + w[0] + '</span><span class="tr">' + (isMn() ? w[1] : w[2]) + '</span></span>').join('') + '</span>';
const SETS = { h: ['ねれわ', 'ぬめ', 'るろ'], a: ['シツ', 'ソン', 'クタ'], k: ['十', '小', '人'] };   // captions origins.v.set.<id><n>

// the demo sentence, word by word: [text, script, reading mn, reading en, meaning mn, meaning en]
const WORDS = [['私', 'kanji', 'ваташи', 'watashi', 'би', 'I'], ['は', 'hira', 'ва', 'wa', 'сэдэв', 'topic'],
    ['モンゴル', 'kata', 'монгору', 'mongoru', 'Монгол', 'Mongolia'], ['で', 'hira', 'дэ', 'de', '-д', 'in'],
    ['日本語', 'kanji', 'нихонго', 'nihongo', 'япон хэл', 'Japanese'], ['を', 'hira', 'о', 'o', '-ыг', '(object)'],
    ['勉強', 'kanji', 'бэнкёо', 'benkyō', 'сурах', 'study'], ['します', 'hira', 'шимасу', 'shimasu', 'хийх', 'do'], ['。', 'plain', '', '', '', '']];
// BCCWJ (NINJAL), share of all characters by register, from Yamazaki Makoto's 2022 poster:
// [hiragana, kanji, katakana, other (Latin + digits + symbols)]; the register's name is origins.reg.<i>
const REG = [
    [48.8, 30.3, 7.1, 13.8], [48.7, 31.4, 7.2, 12.8], [36.5, 41.4, 8.4, 13.7], [41.2, 26.5, 14.1, 18.1], [44.5, 24.6, 9.8, 21.0],
    [54.6, 24.2, 7.7, 13.5], [45.6, 31.6, 6.6, 16.2], [37.6, 54.5, 0.4, 7.5], [62.3, 32.2, 3.0, 2.5], [60.4, 31.9, 1.8, 5.9],
];
const RJ = { h: 0, k: 1, a: 2 };                         // a script's column in REG
const WID = { kanji: 'k', hira: 'h', kata: 'a', plain: 'o' };

// The timeline: [year, the script the era belongs to (b = both kana, o = none), image or sign]
// The era's own words are the owner's origins.era<n>.*; its short label is origins.v.era.<n>.
const ERAS = [['< 400', 'o', 'prewriting'], ['471', 'k', 'kanji-arrive'], ['600', 'k', '漢 ≠ 和'], ['712', 'k', 'manyogana'],
    ['800', 'h', 'hiragana'], ['800', 'a', 'katakana'], ['800–1868', 'b', 'あ ア'], ['1868', 'a', 'meiji'], ['1946', 'k', 'postwar']];
const eraMine = (e, sid) => e[1] === sid || (e[1] === 'b' && sid !== 'k');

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
async function move(out, change, opt) {
    if (moving) return;
    moving = true;
    try { if (out) await out(); change(); draw(opt); }
    finally { moving = false; }
}

// ---------------------------------------------------------------------------
// The dial
// ---------------------------------------------------------------------------
const pos = (k, d) => 'left:' + SLOT[k][0] + 'px;top:' + SLOT[k][1] + 'px;--dx:' + DX[k][0] + 'px;--dy:' + DX[k][1] + 'px;--d:' + d + 'ms';
function gate() {
    // the page's one heading while the dial shows; each opened page has its own question as h1
    const h1 = '<h1 class="sr-only">' + O('v.core') + '</h1>';
    if (S.sel < 0 && S.back < 0 && !S.open) {
        // at rest: the alphabet as one closed block, waiting for a click
        return h1 + '<nav class="ov2-gate" aria-label="' + esc(O('v.gate')) + '"><button type="button" class="ov2-core is-closed" data-act="open" style="--dx:0px;--dy:0px">' +
            '<span class="g" lang="ja">あア漢</span><span class="n">' + O('v.core') + '</span><small>' + O('v.open') + '</small></button></nav>';
    }
    if (S.sel < 0) {
        // the first time, the alphabet bursts into the three lenses; coming back from a lens, that
        // lens settles home from the centre and the other two fade in where they were
        const intro = S.back < 0;
        return h1 + '<nav class="ov2-gate' + (intro ? ' is-intro' : ' is-return') + '" aria-label="' + esc(O('v.gate')) + '">' + LENS.map((v, k) =>
            '<button type="button" class="ov2-vb l-' + k + (k === S.back ? ' is-home' : '') + '" data-act="sel" data-i="' + k + '" style="' + pos(k, intro ? 250 + k * 90 : 0) + '">' +
            '<span class="n">' + lensName(k) + '</span><span class="q">' + O('v.q' + k) + '</span></button>').join('') +
            (intro ? '<div class="ov2-core ov2-core-go" aria-hidden="true"><span class="g" lang="ja">あア漢</span><span class="n">' + O('v.core') + '</span></div>' : '') + '</nav>';
    }
    const L = S.sel;
    return '<nav class="ov2-gate is-lens l-' + L + '" aria-label="' + esc(lensName(L)) + '">' + SCR.map((s, k) =>
        '<button type="button" class="ov2-pb" data-act="part" data-i="' + k + '" style="' + pos(k, 160 + k * 80) + '"><span class="g ' + 'jp" lang="ja">' + s.g + '</span>' +
        '<span class="n">' + sName(s) + '</span></button>').join('') +
        '<button type="button" class="ov2-core" data-act="unsel" aria-label="' + esc(lensName(L) + ': ' + O('v.back')) + '" style="--dx:' + (-DX[L][0]) + 'px;--dy:' + (-DX[L][1]) + 'px">' +
        '<span class="n">' + lensName(L) + '</span><small>' + O('v.q' + L) + '</small><small aria-hidden="true">‹ ' + O('v.back') + '</small></button></nav>';
}

// ---------------------------------------------------------------------------
// The one page template
// ---------------------------------------------------------------------------
function tile(i, g, label, on, labLang, extra) {
    return '<button type="button" class="ov2-t' + (on ? ' on' : '') + (extra || '') + '" data-act="ch" data-i="' + i + '" aria-pressed="' + on + '"><span class="g" lang="ja">' + g + '</span>' +
        '<small lang="' + labLang + '"><span class="sr-only"> </span>' + label + '</small></button>';
}
function setGrid(L, sid) {
    const labLang = L === 1 ? 'ja' : (isMn() ? 'mn' : 'en'), d = drLoad();
    const mark = ch => L !== 2 || !d[ch] ? '' : d[ch][0] >= 70 ? ' m-good' : ' m-try';
    if (sid === 'k') {
        let i = 0;
        return '<div class="ov2-set k">' + KJ.map((row, r) => '<p class="cap"><b>' + O('v.kj.' + r) + '</b>' + O('v.kj.' + r + 'p') + '</p><div class="row">' + row.map(() => {
            const j = i++, x = kanji(j), label = L === 0 ? x.mean : L === 1 ? x.on : x.n;
            return tile(j, x.g, label, S.ch.k === j, labLang, mark(x.g));
        }).join('') + '</div>').join('') + '</div>';
    }
    const head = HEAD[isMn() ? 'mn' : 'en'];
    let g = '<div class="ov2-set" data-mod="set" data-mod-name="mod.or.set" data-mod-resize="wh" data-mod-scroll data-mod-w="300 900"><div class="row hd" aria-hidden="true">' + head.map(h => '<span>' + h + '</span>').join('') + '</div>';
    for (let r = 0; r < 5; r++) {
        g += '<div class="row">';
        for (let c = 0; c < 11; c++) {
            const i = r * 11 + c, x = kana(sid, i);
            if (!x) { g += '<span class="ov2-t gap" aria-hidden="true"></span>'; continue; }
            g += tile(i, x.g, L === 0 ? x.rd : L === 1 ? x.src : x.n, S.ch[sid] === i, labLang, mark(x.g));
        }
        g += '</div>';
    }
    return g + '</div>';
}

function specimen(L, s) {
    const x = cur(s.id), k = s.id === 'k';
    let lab, val, sub;
    if (L === 0) {
        lab = O(k ? 'v.meaning' : 'v.reading'); val = k ? x.mean : x.rd;
        // each reading or partner letter sits over the name of what it is
        sub = k ? glossed([[x.kun, O('v.c.kunR'), O('v.c.kunR')], [x.on, O('v.c.onR'), O('v.c.onR')]], '', '')
            : glossed([[x.pair, ...Array(2).fill(t(s.id === 'h' ? 'origins.legend.katakana' : 'origins.legend.hiragana')), s.id === 'h' ? 'c-a' : 'c-h']], '', '');
    } else if (L === 1) {
        // the row's own caption is printed over the row just below, so this names the character instead
        if (k) { lab = O('v.kj.' + x.r); val = x.parts ? '<span lang="ja">' + x.parts + '</span>' : '«' + x.mean + '»'; sub = x.parts ? '«' + x.mean + '»' : ''; }
        else { lab = O('v.source'); val = glossed([[x.src, O('v.c.kanji'), O('v.c.kanji'), 'c-k'], [x.g, x.rd, x.rd]], '→', s.cls); sub = O('v.viaMan'); }
    } else { lab = O('v.strokes'); val = x.n || '…'; sub = O('v.watch'); }
    // the practice lens draws the character stroke by stroke; the other two set it as type
    const glyph = L === 2 ? '<span class="sheet ' + s.cls + '" id="op-model"></span><button type="button" class="ov2-replay" data-act="replay" aria-label="' + esc(O('draw.replay')) + '">↻</button>'
        : '<span class="' + s.cls + '" lang="ja">' + x.g + '</span>';
    return '<div class="ov2-spec" data-mod="spec" data-mod-name="mod.or.spec" data-mod-resize="w" data-mod-w="300 900"><div class="glyph t-' + s.id + '">' + glyph + '</div>' +
        '<div class="info" aria-live="polite"><div class="ov2-lab">' + lab + '</div><div class="val">' + val + '</div><div class="sub">' + sub + '</div></div></div>';
}

const FIG = [
    function theory(s) {
        const j = RJ[s.id], rows = REG.slice(1).map((r, i) => [r[j], i + 1]).sort((a, b) => b[0] - a[0]);
        const most = rows[0], least = rows[rows.length - 1], n = Math.round(REG[0][j]);
        return '<div class="ov2-fig" data-mod="fig" data-mod-name="mod.or.fig" data-mod-resize="wh" data-mod-scroll data-mod-w="320 900"><div class="ov2-lab">' + O('v.inSentence') + '</div><div class="ov2-sent">' + WORDS.map(w => {
            const on = WID[w[1]] === s.id;
            return '<span class="w' + (on ? ' on' : '') + '"><span class="' + (on ? s.cls : '') + '" lang="ja">' + w[0] + '</span><small>' + ((isMn() ? w[4] : w[5]) || '&nbsp;') + '</small></span>';
        }).join('') + '</div>' +
            '<div class="ov2-lab gap">' + O('v.per100') + '</div><div class="ov2-share"><span class="num ' + s.cls + '">' + n + '</span>' +
            '<div class="bar" role="img" aria-label="' + esc(OF('v.shareAria', { s: sName(s), n })) + '">' + ['h', 'k', 'a', 'o'].map((o, q) =>
                '<i class="' + (o === s.id ? 'b-' + o : '') + '" style="flex:' + REG[0][q === 3 ? 3 : RJ[o]] + ' 1 0"></i>').join('') + '</div></div>' +
            '<p class="ov2-note">' + O('v.most') + ': ' + O('reg.' + most[1]) + ' (' + Math.round(most[0]) + ') · ' + O('v.least') + ': ' + O('reg.' + least[1]) + ' (' + Math.round(least[0]) + ')' +
            ' <span class="src">NINJAL, BCCWJ</span></p></div>';
    },
    function history(s) {
        const x = cur(s.id), k = s.id === 'k';
        const steps = k ? [[O('v.c.zh'), x.g, '«' + x.mean + '»'], [O('v.c.on'), x.on, O('v.c.onS')], [O('v.c.kun'), x.kun, O('v.c.kunS')]]
            : [[O('v.c.kanji'), x.src, O('v.c.kanjiS')], [O('v.c.man'), x.src, OF('v.c.manS', { r: x.rd })], [sName(s), x.g, O('v.c.' + s.id)]];
        return '<div class="ov2-fig" data-mod="fig" data-mod-name="mod.or.fig" data-mod-resize="wh" data-mod-scroll data-mod-w="320 900"><div class="ov2-lab">' + O('v.path') + '</div><div class="ov2-chain">' + steps.map((st, j) =>
            (j ? '<span class="arr" aria-hidden="true">→</span>' : '') + '<div class="st' + (j === 2 ? ' end' : '') + '"><span class="lab">' + st[0] + '</span><span class="g' + (j === 2 ? ' ' + s.cls : '') +
            '" lang="ja">' + st[1] + '</span><small>' + st[2] + '</small></div>').join('') + '</div>' +
            '<div class="ov2-lab gap">' + O('v.timeline') + '</div><ol class="ov2-rail">' + ERAS.map((e, j) =>
                '<li><button type="button" class="' + (eraMine(e, s.id) ? 'on' : '') + (S.era === j ? ' open' : '') + '" data-act="era" data-i="' + j + '" aria-expanded="' + (S.era === j) +
                '" aria-controls="ov2-erapop"><span class="y">' + e[0] + '</span><i aria-hidden="true"></i><span class="t">' + O('v.era.' + (j + 1)) + '</span></button></li>').join('') + '</ol></div>';
    },
    function practice(s) {
        return '<div class="ov2-fig ov2-prac" data-mod="fig" data-mod-name="mod.or.fig" data-mod-resize="wh" data-mod-scroll data-mod-w="320 900"><div><div class="ov2-lab">' + O('v.tryIt') + '</div>' +
            '<div class="ov2-padbox" id="pr-canvas-wrap"><span class="sheet is-ghost" id="pr-ghost"></span><canvas id="pr-canvas" aria-label="' + esc(O('draw.pad')) + '"></canvas></div>' +
            '<div class="ov2-padbar"><button type="button" class="ov2-btn" data-act="undo">' + O('draw.undo') + '</button><button type="button" class="ov2-btn" data-act="clear">' + O('draw.clear') + '</button></div></div>' +
            '<div><div id="pr-results" aria-live="polite"></div><div id="pr-progress" class="p-' + s.seg + '"></div>' +
            '<div class="ov2-lab gap">' + O('v.lookalike') + '</div>' + SETS[s.id].map((chs, n) =>
                '<div class="ov2-look"><span class="' + s.cls + '" lang="ja">' + chs + '</span><p>' + O('v.set.' + s.id + (n + 1)) + '</p></div>').join('') + '</div></div>';
    },
];

// the era opened from the timeline, laid over the character set beside it
function eraPop(s, stay) {
    const e = ERAS[S.era], n = S.era + 1, k = 'era' + n + '.', mine = eraMine(e, s.id);
    const img = /^[a-z-]+$/.test(e[2]);
    const cap = window.I18N_STRINGS && window.I18N_STRINGS['origins.' + k + 'cap'] ? O(k + 'cap') : '';
    return '<div class="ov2-erapop' + (stay ? ' stay' : '') + '" id="ov2-erapop" role="region" aria-label="' + esc(strip(O(k + 'title'))) + '">' +
        '<button type="button" class="x" data-act="eraclose" aria-label="' + esc(O('draw.close')) + '">×</button>' +
        '<div class="head"><div class="vis' + (img ? ' img' : '') + '">' + (img ? '<img src="images/origins/' + e[2] + '.jpg" alt="' + esc(strip(cap)) + '" loading="lazy" decoding="async">'
            : '<span lang="ja">' + e[2] + '</span>') + '</div>' +
        '<div><div class="ov2-lab">' + O(k + 'when') + ' · ' + O(k + 'sub') + '</div><h2>' + O(k + 'title') + '</h2>' +
        (mine ? '<p class="mine">' + OF('v.mine', { s: sName(s) }) + '</p>' : '') + '</div></div>' +
        '<div class="body"><p>' + O(k + 'p1') + '</p>' + (cap ? '<p class="cap">' + cap + '</p>' : '') + '</div>' +
        '<div class="step"><button type="button" class="ov2-btn" data-act="era" data-i="' + (S.era - 1) + '"' + (S.era ? '' : ' disabled') + '>' + O('v.prev') + '</button>' +
        '<span>' + n + ' / ' + ERAS.length + '</span>' +
        '<button type="button" class="ov2-btn" data-act="era" data-i="' + (S.era + 1) + '"' + (S.era < ERAS.length - 1 ? '' : ' disabled') + '>' + O('v.next') + '</button></div></div>';
}

function page(L, P, opt) {
    const s = SCR[P];
    return '<header class="ov2-head"><p class="ov2-eye">' + OF('v.eye', { l: lensName(L), n: P + 1 }) + '</p><h1>' + ask(L, s) + '</h1><p class="lead">' + O('v.lead.' + L + s.id) + '</p></header>' +
        '<div class="ov2-grid"><div class="left" data-mod-host="or-left" data-mod-group="origins" data-mod-pane="400 760">' + specimen(L, s) + setGrid(L, s.id) + (L === 1 && S.era >= 0 ? eraPop(s, opt.eraStay) : '') + '</div>' +
        '<div class="right" data-mod-host="or-right" data-mod-group="origins">' + FIG[L](s) + '<ol class="ov2-pts" data-mod="pts" data-mod-name="mod.or.pts" data-mod-resize="wh" data-mod-scroll data-mod-w="320 900">' + PTS[L][s.id].map(p =>
            '<li><b>' + O('v.pt.' + p[0]) + '</b>' + glossed(p[1], p[3], s.cls) + '<p>' + O(p[2] || 'v.pt.' + p[0] + 'p') + '</p></li>').join('') + '</ol></div></div>';
}

function view(opt) {
    const L = S.view, pv = (L + 2) % 3, nv = (L + 1) % 3;
    const edge = (side, i) => '<div class="ov2-edge ' + side + ' l-' + i + '"><span class="peek" aria-hidden="true"></span><button type="button" class="ov2-eb" data-act="go" data-i="' + i + '">' +
        (side === 'l' ? '<span aria-hidden="true">‹</span><span class="v">' + lensName(i) + '</span>' : '<span class="v">' + lensName(i) + '</span><span aria-hidden="true">›</span>') + '</button></div>';
    return '<nav class="ov2-bar" aria-label="' + esc(lensName(L)) + '"><button type="button" class="ov2-back" data-act="gate" aria-label="' + esc(lensName(L) + ': ' + O('v.back')) + '">' +
        '<span aria-hidden="true">‹</span><b>' + lensName(L) + '</b></button>' +
        '<div class="ov2-tabs" role="tablist" aria-label="' + esc(O('v.scripts')) + '">' + SCR.map((s, k) => '<button type="button" role="tab" class="ov2-tab" id="ov2-tab-' + s.id + '" data-act="tab" data-i="' + k +
            '" aria-selected="' + (S.part === k) + '" aria-controls="ov2-page" tabindex="' + (S.part === k ? 0 : -1) + '"><span class="g ' + s.cls + '" lang="ja">' + s.g + '</span>' + sName(s) + '</button>').join('') + '</div>' +
        '<span class="ov2-q">' + O('v.q' + L) + '</span></nav>' + edge('l', pv) + edge('r', nv) +
        '<section class="ov2-page' + (opt.stay ? '' : ' ov2-fade') + '" id="ov2-page" role="tabpanel" aria-labelledby="ov2-tab-' + SCR[S.part].id + '">' + page(L, S.part, opt) + '</section>';
}

// ---------------------------------------------------------------------------
// Drawing the page
// ---------------------------------------------------------------------------
const root = $('op');
function setHash() {
    const h = S.view < 0 ? '' : '#' + LENS[S.view] + '-' + SCR[S.part].id;
    if (location.hash !== h) history.replaceState(null, '', location.pathname + location.search + h);
}
function draw(opt) {
    opt = opt || {};
    if (opt.eraStay === undefined) opt.eraStay = opt.stay && S.era >= 0 && !!$('ov2-erapop');
    const active = document.activeElement, act = active && root.contains(active) && active.dataset.act ? [active.dataset.act, active.dataset.i] : null;
    root.className = 'ov2' + (S.view >= 0 ? ' lens-' + S.view : '');
    root.innerHTML = S.view < 0 ? gate() : view(opt);
    setHash();
    if (S.view === 2) drawPractice();
    // keep the keyboard where it was: the same control in the new drawing, if there is one
    const back = opt.focus || (act && root.querySelector('[data-act="' + act[0] + '"]' + (act[1] !== undefined ? '[data-i="' + act[1] + '"]' : '')));
    if (back) back.focus({ preventScroll: true });
    if (opt.then) opt.then();
}

// ---------------------------------------------------------------------------
// Дадлага: watch the model, then draw it; each stroke is checked by where it starts and ends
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
    const tok = ++pr.tok, s = SCR[S.part], ch = cur(s.id).g;
    pr.ch = ch; pr.strokes = []; pr.res = []; pr.cur = null; pr.saved = false; pr.last = null; pr.model = [];
    sizeCanvas(); paintResults(); paintProgress();
    const rec = await sharedRec(ch);
    if (tok !== pr.tok || !$('pr-ghost')) return;
    sheetInto($('op-model'), ch, rec, { numbers: true, tip: true, ghost: true, speed: 0.8 });
    const g = sheetInto($('pr-ghost'), ch, rec, { still: true, width: 5 });
    // stroke endpoints, in KanjiVG's 109 box
    pr.model = g ? [...g.querySelectorAll('.sd-stroke')].map(p => { const n = p.getTotalLength(), a = p.getPointAtLength(0), b = p.getPointAtLength(n); return { a: [a.x, a.y], b: [b.x, b.y] }; }) : [];
    const val = root.querySelector('.ov2-spec .val');
    if (val && pr.model.length) val.textContent = pr.model.length;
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
// the characters of the open script, as its set lists them
function setChars(sid) {
    if (sid === 'k') return KFLAT.map(x => x.ch);
    const out = []; for (let i = 0; i < 55; i++) { const x = kana(sid, i); if (x) out.push(x.g); }
    return out;
}
function paintProgress() {
    paintMarks();
    const box = $('pr-progress'); if (!box) return;
    const d = drLoad(), chars = setChars(SCR[S.part].id);
    const good = chars.filter(c => d[c] && d[c][0] >= 70).length, tried = chars.filter(c => d[c]);
    const avg = tried.length ? Math.round(tried.reduce((a, c) => a + d[c][0], 0) / tried.length) : 0;
    box.innerHTML = '<p><b>' + OF('v.learned', { g: good, n: chars.length }) + '</b> · ' + (tried.length ? OF('draw.tried', { n: tried.length, a: avg }) : O('type.none')) + '</p>' +
        '<span class="op-meter" aria-hidden="true"><i style="width:' + (good / chars.length * 100) + '%"></i></span>';
}
function paintMarks() {
    if (S.view !== 2) return;
    const d = drLoad(), sid = SCR[S.part].id;
    root.querySelectorAll('.ov2-set .ov2-t[data-i]').forEach(b => {
        const ch = sid === 'k' ? kanji(+b.dataset.i).g : kana(sid, +b.dataset.i).g, r = d[ch];
        b.classList.toggle('m-good', !!r && r[0] >= 70); b.classList.toggle('m-try', !!r && r[0] < 70);
    });
}

// ---------------------------------------------------------------------------
// Clicks: one delegated listener
// ---------------------------------------------------------------------------
const page$ = () => root.querySelector('.ov2-page');
function onClick(e) {
    const b = e.target.closest('[data-act]'); if (!b || !root.contains(b)) return;
    const i = +b.dataset.i, a = b.dataset.act;
    const focusOn = sel => () => { const f = root.querySelector(sel); if (f) f.focus({ preventScroll: true }); };
    if (a === 'open') {
        // the closed block bursts into the three lenses
        move(null, () => { S.open = true; }, { then: focusOn('.ov2-vb') });
    } else if (a === 'sel') {
        // the two lenses not taken step back; the chosen one becomes the centre of its own dial
        move(() => leave(root.querySelectorAll('.ov2-vb:not([data-i="' + i + '"]), .ov2-core-go'), 'is-out', 200), () => { S.sel = i; S.back = -1; },
            { then: focusOn('.ov2-pb') });
    } else if (a === 'unsel') {
        // the three scripts fold back into the centre, and the lens goes home to its slot
        const L = S.sel;
        move(() => leave(root.querySelectorAll('.ov2-pb, .ov2-core'), 'is-out', 300), () => { S.back = L; S.sel = -1; },
            { then: focusOn('.ov2-vb[data-i="' + L + '"]') });
    } else if (a === 'part') {
        move(() => leave(root.querySelectorAll('.ov2-gate'), 'is-out', 220), () => { S.view = S.sel; S.part = i; S.sel = -1; S.era = -1; scrollTo(0, 0); },
            { then: focusOn('.ov2-tab[aria-selected="true"]') });
    } else if (a === 'gate') {
        const L = S.view;
        move(() => leave([root], 'is-out', 200), () => { S.sel = L; S.view = -1; S.era = -1; S.back = -1; scrollTo(0, 0); },
            { then: focusOn('.ov2-core') });
    } else if (a === 'tab' || a === 'go') {
        if ((a === 'tab' && i === S.part) || (a === 'go' && i === S.view)) return;
        move(() => leave([page$()], 'is-out', 160), () => { if (a === 'tab') S.part = i; else S.view = i; S.era = -1; },
            { then: a === 'tab' ? focusOn('.ov2-tab[aria-selected="true"]') : focusOn(b.closest('.r') ? '.ov2-edge.r .ov2-eb' : '.ov2-edge.l .ov2-eb') });
    } else if (a === 'era') {
        if (b.closest('.ov2-rail') && S.era === i) closeEra(i);
        else {
            // stepping inside the window keeps the keyboard on the step it pressed, or on the other once that one runs out
            const inPop = !!b.closest('#ov2-erapop'), fwd = i > S.era;
            S.era = i;
            draw({ stay: true, then: inPop ? () => { const st = [...root.querySelectorAll('#ov2-erapop .step .ov2-btn')]; const f = fwd ? st[1] : st[0]; (f && !f.disabled ? f : st.find(x => !x.disabled)).focus({ preventScroll: true }); } : undefined });
        }
    } else if (a === 'eraclose') closeEra(S.era);
    else if (a === 'ch') {
        const sid = SCR[S.part].id; if (S.ch[sid] === i) return;
        S.ch[sid] = i; draw({ stay: true });
    } else if (a === 'replay') drawPractice();
    else if (a === 'undo') { pr.strokes.pop(); pr.res.length = pr.strokes.length; pr.saved = false; pr.last = null; paintCanvas(); paintResults(); }
    else if (a === 'clear') { pr.strokes = []; pr.res = []; pr.saved = false; pr.last = null; paintCanvas(); paintResults(); }
}
// the era window slides out the way it came, and the keyboard goes back to its station
function closeEra(j) {
    if (S.era < 0) return;
    move(() => leave([$('ov2-erapop')], 'is-out', 180), () => { S.era = -1; },
        { stay: true, then: () => { const f = root.querySelector('.ov2-rail [data-i="' + j + '"]'); if (f) f.focus({ preventScroll: true }); } });
}
function onKey(e) {
    if (e.key === 'Escape' && S.era >= 0) { closeEra(S.era); return; }
    const tab = e.target.closest && e.target.closest('.ov2-tabs [role=tab]');
    if (tab && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        const n = (S.part + (e.key === 'ArrowRight' ? 1 : 2)) % 3;
        $('ov2-tab-' + SCR[n].id).click();
    }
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
    const m = /^#(theory|history|practice)(?:-([hak]))?$/.exec(location.hash);
    if (!m) { S.view = -1; return; }
    S.view = LENS.indexOf(m[1]); S.part = Math.max(0, SCR.findIndex(s => s.id === (m[2] || 'h'))); S.sel = -1; S.era = -1;
}
const mast = () => { const h = document.querySelector('.site-header-wrap'); if (h) document.documentElement.style.setProperty('--mast', Math.round(h.getBoundingClientRect().height) + 'px'); };
root.addEventListener('click', onClick);
document.addEventListener('keydown', onKey);
wireCanvas();
['themechange', 'displayprefchange'].forEach(ev => window.addEventListener(ev, () => paintCanvas()));   // canvas colours are resolved, so they must be re-read
window.addEventListener('hashchange', () => { fromHash(); S.back = -1; draw(); });
window.addEventListener('resize', mast);
document.addEventListener('sitelangchange', () => draw({ stay: true }));
mast();
fromHash();
draw();
// signing in (or a known session on arrival) merges the two stores; signing out leaves the copy here alone
if (window.onAuthChange) window.onAuthChange(s => { if (s) runSync(); });
// a write still waiting when the tab is hidden goes now, since the tab may not come back
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && syncTimer) { clearTimeout(syncTimer); runSync(); } });
