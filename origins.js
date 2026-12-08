// Kana Origins (origins.html), rebuilt 2026-12: three views of one subject -- Онол (theory),
// Түүх (history), Дадлага (practice) -- and each view in the same three parts: 01 the three
// scripts, 02 a deep dive, 03 the alphabet. One switcher (#op-views) shows one view at a time
// and sticks under the masthead; the view is kept in the URL hash.
//
// Every visible string comes from origins-i18n-strings.js. The page is drawn by render(), which
// runs again on `sitelangchange`, so nothing written here may assume it runs once: listeners
// on elements that render() does not replace are attached in wire(), exactly once.
//
// Depends on i18n.js (window.t / window.tf / window.siteLang), kana-strokes.js (KANA_STROKES),
// stroke-draw.js (window.StrokeDraw) and, lazily, kanji-index.js for the kanji the practice pad
// teaches -- that file is CC BY-SA (KANJIDIC2), so its readings are loaded, never copied here.
const t = k => window.t(k);
const O = k => window.t('origins.' + k);              // this page's own strings
const OF = (k, v) => window.tf('origins.' + k, v);
const isMn = () => window.siteLang() !== 'en';
const $ = id => document.getElementById(id);
const strip = s => s.replace(/<[^>]+>/g, '');

// ------------------------------------------------------------------ data
const SCRIPTS = { kanji: '漢字', hira: 'ひらがな', kata: 'カタカナ' };
// the demo sentence, word by word: [text, script, reading mn, reading en, meaning mn, meaning en]
const WORDS = [['私', 'kanji', 'ваташи', 'watashi', 'би', 'I'], ['は', 'hira', 'ва', 'wa', 'сэдэв', 'topic'],
    ['モンゴル', 'kata', 'монгору', 'mongoru', 'Монгол', 'Mongolia'], ['で', 'hira', 'дэ', 'de', '-д', 'in'],
    ['日本語', 'kanji', 'нихонго', 'nihongo', 'япон хэл', 'Japanese'], ['を', 'hira', 'о', 'o', '-ыг', '(object)'],
    ['勉強', 'kanji', 'бэнкёо', 'benkyō', 'сурах', 'study'], ['します', 'hira', 'шимасу', 'shimasu', 'хийх', 'do'], ['。', 'plain', '', '', '', '']];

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
// The walls index each kana as [hira, kata, reading mn, hira's source, kata's source, romaji].
const K = KANA_ROWS.map(([, cells]) => cells.map(c => c && [c[0], c[1], c[2], c[4], c[5], c[3]]));
const rd = k => isMn() ? k[2] : k[5];
// which part of the source kanji a katakana keeps (unlisted = drawn whole). The real build
// would take this from KanjiVG's component groups instead of a hand list.
const CLIP = { left: 'inset(0 46% 0 0)', right: 'inset(0 0 0 46%)', top: 'inset(0 0 48% 0)' };
const KEEP = { ア: 'left', イ: 'left', ウ: 'top', エ: 'right', オ: 'left', カ: 'left', ソ: 'top', タ: 'top', ナ: 'top', ヌ: 'right',
    ネ: 'left', ヒ: 'right', フ: 'top', ヘ: 'right', ホ: 'right', ム: 'top', ラ: 'top', リ: 'right', レ: 'right', ロ: 'top' };
const NOTE = { つ: 'tsu', ち: 'chi', ん: 'n', し: 'shi', ふ: 'fu', ら: 'ra', り: 'ra', る: 'ra', れ: 'ra', ろ: 'ra', う: 'u', を: 'wo' };

const ERAS = [
    { y: 300, img: 'prewriting' }, { y: 471, img: 'kanji-arrive' }, { y: 650, kae: true }, { y: 712, img: 'manyogana' },
    { y: 850, morph: ['安', 'あ', 'h'], links: [['以 → い', 0, 1], ['宇 → う', 0, 2], ['加 → か', 1, 0], ['奈 → な', 4, 0]] },
    { y: 870, morph: ['加', 'カ', 'k'], links: [['加 → カ', 1, 0], ['宇 → ウ', 0, 2]] },
    { y: 1300, duo: true }, { y: 1868, img: 'meiji' }, { y: 1946, img: 'postwar', loan: true },
].map((e, i) => ({ ...e, n: i + 1 }));
const STEP_LABEL = ['< 400', '471', '600', '712', '800 あ', '800 ア', '800–1868', '1868', '1946'];
const LANES = [['origins.lane.kanji', 405, 1960, '#efece6'], ['origins.lane.man', 700, 900, '#969086'], ['origins.legend.hiragana', 800, 1960, '#6ea7b5'],
    ['origins.legend.katakana', 800, 1960, '#b49ae0'], ['origins.lane.loan', 1868, 1960, '#d6c8f0']];
// The rail is a station map: the nine eras are evenly spaced down it, and a year between two eras
// sits between their stations. A linear scale would crowd six eras into the top third.
const STN = i => (i + 0.5) / 9;
const KNOTS = [[250, 0]].concat(ERAS.map((e, i) => [e.y, STN(i)]), [[1960, 1]]);
function pos(y) {
    for (let j = 1; j < KNOTS.length; j++) {
        const [y0, p0] = KNOTS[j - 1], [y1, p1] = KNOTS[j];
        if (y <= y1) return p0 + (p1 - p0) * Math.max(0, (y - y0) / ((y1 - y0) || 1));
    }
    return 1;
}

const state = { mode: 'sentence', script: null, era: 4, play: false, face: 'hira', pick: [0, 0], why: 0 };

// ------------------------------------------------------------------ 1 · sentence -> chart
let cells = [], wordEls = [], barEls = [];
function buildScripts() {
    const stage = $('op-stage');
    stage.innerHTML = '';
    cells = []; wordEls = []; barEls = [];
    WORDS.forEach(([w, s, rdMn, rdEn, mn, en], wi) => {
        const we = document.createElement('div');
        we.className = 'op-word ' + s;
        if (s !== 'plain') {
            we.innerHTML = '<b></b><span></span>';
            we.querySelector('b').textContent = isMn() ? mn : en; we.querySelector('span').textContent = isMn() ? rdMn : rdEn;
            stage.appendChild(we); wordEls.push({ el: we, wi });
        }
        [...w].forEach(ch => {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'op-cell ' + s; b.textContent = ch; b.lang = 'ja';
            if (s === 'plain') b.tabIndex = -1; else b.addEventListener('click', () => pickScript(s));
            b.setAttribute('aria-label', ch + (s === 'plain' ? '' : ' — ' + t('origins.scripts.' + s + '.name')));
            stage.appendChild(b); cells.push({ el: b, s, wi });
        });
    });
    const axis = document.createElement('div'); axis.className = 'op-axis'; stage.appendChild(axis);
    ['kanji', 'hira', 'kata'].forEach(s => {
        const n = cells.filter(c => c.s === s).length;
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'op-bar ' + s;
        b.innerHTML = '<strong>' + Math.round(n / 16 * 100) + '%</strong><span></span>';
        b.querySelector('span').textContent = t('origins.scripts.' + s + '.name') + ' · ' + n + ' / 16';
        b.addEventListener('click', () => pickScript(s));
        stage.appendChild(b); barEls.push({ el: b, s });
    });
    stage.axis = axis;
    $('op-chips').innerHTML = ['kanji', 'hira', 'kata'].map(s =>
        '<button type="button" class="op-chip ' + s + '" data-s="' + s + '" aria-pressed="false"><span class="jp" lang="ja">' + SCRIPTS[s] +
        '</span><b>' + t('origins.scripts.' + s + '.name') + '</b></button>').join('');
    $('op-chips').querySelectorAll('button').forEach(b => b.addEventListener('click', () => pickScript(b.dataset.s)));
    layoutScripts();
}
function layoutScripts() {
    const stage = $('op-stage'), avail = stage.parentElement.clientWidth - 44;
    const chart = state.mode === 'chart';
    // 17 glyphs + 8 word gaps across the width; the chart reuses the same cell size.
    // Where one line would make a glyph smaller than 30px (a phone) the sentence breaks after で:
    // 私はモンゴルで / 日本語を勉強します。, the longer half 10 glyphs + 4 gaps = 10.8 cells.
    const two = Math.floor((avail - 8 * 6) / 17.5) < 30;
    const c = two ? Math.max(18, Math.min(44, Math.floor(avail / 10.8))) : Math.max(18, Math.min(54, Math.floor((avail - 8 * 6) / 17.5)));
    const gap = Math.round(c * 0.2), W = two ? 10 * c + 4 * gap : 17 * c + 8 * gap;
    const lineH = Math.round(c * 1.12 + 64);
    const H = chart ? c * 7.2 + 90 : two ? Math.round(c * 0.6) + lineH * 2 + Math.round(c * 0.4) : c * 2.6 + 70;
    stage.style.width = W + 'px'; stage.style.height = H + 'px';
    stage.classList.toggle('is-chart', chart);
    const fs = Math.round(c * 0.78), baseY = c * 7.2 + 20;
    const colX = { kanji: W * 0.2, hira: W * 0.5, kata: W * 0.8 }, cnt = { kanji: 0, hira: 0, kata: 0 };
    const sentY = Math.round(c * 0.6);
    let x = 0, lastWi = 0, wordStart = {};
    cells.forEach((cell, i) => {
        if (cell.wi !== lastWi) { x += gap; lastWi = cell.wi; if (two && cell.wi === 4) x = 0; }
        if (wordStart[cell.wi] === undefined) wordStart[cell.wi] = x;
        cell.sx = x; cell.sy = sentY + (two && cell.wi >= 4 ? lineH : 0); x += c;
        let cx = cell.sx, cy = cell.sy;
        if (chart && cell.s !== 'plain') { const k = cnt[cell.s]++; cx = colX[cell.s] - c / 2; cy = baseY - (c + 4) * (k + 1); }
        Object.assign(cell.el.style, { left: cx + 'px', top: cy + 'px', width: c + 'px', height: Math.round(c * 1.12) + 'px', fontSize: fs + 'px',
            transitionDelay: (chart ? i * 35 : (16 - i) * 25) + 'ms' });
        cell.el.classList.toggle('dim', !!state.script && cell.s !== state.script && cell.s !== 'plain');
    });
    wordEls.forEach(({ el, wi }) => {
        const mine = cells.filter(cc => cc.wi === wi);
        const x0 = mine[0].sx, x1 = mine[mine.length - 1].sx + c;
        Object.assign(el.style, { left: x0 + 'px', width: (x1 - x0) + 'px', top: (mine[0].sy + c * 1.12 + 8) + 'px' });
    });
    Object.assign(stage.axis.style, { left: (W * 0.1) + 'px', width: (W * 0.8) + 'px', top: (baseY + 2) + 'px' });
    const bw = Math.min(180, W / 3); barEls.forEach(({ el, s }) => Object.assign(el.style, { left: (colX[s] - bw / 2) + 'px', width: bw + 'px', top: (baseY + 14) + 'px' }));
    // on a narrow stage a bar's label wraps to two lines: grow the chart to hold the tallest one
    if (chart) stage.style.height = Math.max(H, Math.round(baseY + 14 + Math.max(...barEls.map(b => b.el.offsetHeight)) + 12)) + 'px';
    $('op-mode').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode)));
    $('op-chips').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === state.script)));
    const role = $('op-role');
    if (state.script) {
        const s = state.script;
        role.hidden = false;
        role.innerHTML = '<p><b>' + t('origins.scripts.jobLabel') + '</b> ' + t('origins.scripts.' + s + '.job') + '</p>' +
            '<p>' + t('origins.scripts.' + s + '.what') + ' <b>' + t('origins.scripts.' + s + '.count') + '</b></p>';
        role.style.animation = 'none'; void role.offsetWidth; role.style.animation = '';
    } else role.hidden = true;
}
function pickScript(s) { state.script = state.script === s ? null : s; layoutScripts(); }

// ------------------------------------------------------------------ 2 · timeline
function renderTimeline() {
    $('op-rail-key').innerHTML = LANES.map(([name, , , ink]) => '<span><i style="background:' + ink + '"></i>' + t(name) + '</span>').join('');
    $('op-lanes').innerHTML = LANES.map(([name, a, b, ink]) =>
        '<div class="op-lane" title="' + t(name) + '">' +
        '<i class="ghost" style="top:' + pos(a) * 100 + '%;height:' + (pos(b) - pos(a)) * 100 + '%"></i>' +
        '<i class="fill" data-a="' + a + '" data-b="' + b + '" style="top:' + pos(a) * 100 + '%;height:0;background:' + ink + '"></i></div>').join('');
    $('op-steps').innerHTML = ERAS.map((e, i) => {
        const title = t('origins.era' + e.n + '.title'), short = title.includes(':') ? title.split(':')[0] : title;
        return '<button type="button" data-i="' + i + '" style="top:' + STN(i) * 100 + '%"><b>' + STEP_LABEL[i] + '</b><span>' + short + '</span></button>';
    }).join('');
    $('op-steps').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { stopPlay(); showEra(+b.dataset.i); }));
    $('op-play').textContent = O(state.play ? 'tl.pause' : 'tl.play');
    showEra(state.era);
}
function wireTimeline() {
    $('op-prev').addEventListener('click', () => { stopPlay(); showEra((state.era + 8) % 9); });
    $('op-next').addEventListener('click', () => { stopPlay(); showEra((state.era + 1) % 9); });
    $('op-play').addEventListener('click', () => state.play ? stopPlay() : startPlay());
}
let timer = null;
function startPlay() { state.play = true; $('op-play').textContent = O('tl.pause'); timer = setInterval(() => showEra((state.era + 1) % 9), 4500); }
function stopPlay() { state.play = false; $('op-play').textContent = O('tl.play'); clearInterval(timer); }
function showEra(i) {
    state.era = i;
    const e = ERAS[i], k = 'origins.era' + e.n + '.';
    const pull = window.I18N_STRINGS[k + 'pull'] ? t(k + 'pull') : '';
    const paras = [t(k + 'p1')]; if (window.I18N_STRINGS[k + 'p2']) paras.push(t(k + 'p2'));
    const lead = pull || paras[0], rest = pull ? paras : paras.slice(1);
    let vis = '';
    if (e.img) vis = '<figure><img src="images/origins/' + e.img + '.jpg" alt="' + strip(t(k + 'cap')).replace(/"/g, '&quot;') + '"><figcaption>' + t(k + 'cap') + '</figcaption></figure>';
    else if (e.kae) vis = '<div class="op-kae" lang="ja">' + [['楚', 1], ['人', 2], ['有', 8], ['鬻', 6], ['盾', 3], ['與', 5], ['矛', 4], ['者', 7]]
        .map(([c, n]) => '<span style="animation-delay:' + (n - 1) * 800 + 'ms">' + c + '<small>' + n + '</small></span>').join('') + '</div>';
    else if (e.morph) vis = '<div class="op-big"><span class="mph ' + e.morph[2] + '" lang="ja"><span class="m1">' + e.morph[0] + '</span><span class="m2">' +
        e.morph[0] + '</span><span class="m3">' + e.morph[1] + '</span></span><div class="op-links">' +
        e.links.map(([l, c, v]) => '<button type="button" data-c="' + c + '" data-v="' + v + '">' + l + '</button>').join('') + '</div></div>';
    else if (e.duo) vis = '<div class="op-duo"><div><div class="jp" style="color:#6ea7b5">あ</div>' + O('era.duoHira') + '</div>' +
        '<div><div class="jp" style="color:#b49ae0">ア</div>' + O('era.duoKata') + '</div></div>';
    $('op-vis').innerHTML = vis;
    $('op-vis').querySelectorAll('.op-links button').forEach(b => b.addEventListener('click', () => { stopPlay(); pickKana(+b.dataset.c, +b.dataset.v, true); }));
    const txt = $('op-text');
    txt.innerHTML = '<span class="op-when">' + t(k + 'when') + '</span><h3>' + t(k + 'title') + '</h3><span class="op-sub">' + t(k + 'sub') + '</span>' +
        '<p class="op-lead">' + lead + '</p>' +
        (rest.length ? '<details><summary>' + O('tl.more') + '</summary>' + rest.map(p => '<p>' + p + '</p>').join('') + '</details>' : '') +
        (e.loan ? '<div class="op-loan" lang="ja"><span>コンピューター</span><span>テレビ</span><span>ハンバーガー</span></div>' : '');
    txt.style.animation = 'none'; void txt.offsetWidth; txt.style.animation = '';
    $('op-lanes').querySelectorAll('.fill').forEach(f => { const a = +f.dataset.a, b = +f.dataset.b; f.style.height = Math.max(0, pos(Math.min(e.y, b)) - pos(a)) * 100 + '%'; });
    $('op-headline').style.top = STN(i) * 100 + '%';
    $('op-steps').querySelectorAll('button').forEach(b => b.setAttribute('aria-current', String(+b.dataset.i === i)));
}

// ------------------------------------------------------------------ kana walls (one component, three uses)
const V = ['a', 'i', 'u', 'e', 'o'], VM = ['а', 'и', 'у', 'э', 'о'];
const FACES = { hira: ['あ', 'origins.legend.hiragana'], kata: ['ア', 'origins.legend.katakana'], src: ['安', 'origins.legend.kanji'] };
const GI = { hira: 0, kata: 1, src: 3 };
function makeWall(id, faceId, faces, face, onPick, opt) {
    opt = opt || {};
    return { id, faceId, faces, face, pick: [0, 0], onPick, small: !!opt.small, onFace: opt.onFace, noFace: !!opt.noFace, mark: opt.mark };
}
// the face switch and the wall itself; run again on a language change
function paintWall(w) {
    if (!w.noFace) {
        $(w.faceId).innerHTML = w.faces.map(f => '<button type="button" data-face="' + f + '"><span class="jp" lang="ja">' + FACES[f][0] + '</span>' + t(FACES[f][1]) + '</button>').join('');
        $(w.faceId).querySelectorAll('button').forEach(b => b.addEventListener('click', () => { w.face = b.dataset.face; renderWall(w); if (w.onFace) w.onFace(w.face); }));
    }
    renderWall(w);
}
function renderWall(w) {
    const gi = GI[w.face], wall = $(w.id);
    wall.dataset.face = w.face;
    wall.innerHTML = V.map((v, vi) => '<div class="op-row"><b>' + (isMn() ? VM : V)[vi] + '</b>' + K.map((col, ci) => {
        const k = col[vi];
        if (!k) return '<div class="op-slot gap"></div>';
        const on = w.pick[0] === ci && w.pick[1] === vi;
        return '<div class="op-slot"><button type="button" class="op-tile v-' + v + '" data-c="' + ci + '" data-v="' + vi + '" aria-pressed="' + on +
            '" aria-label="' + k[0] + ' ' + k[1] + ' ' + rd(k) + '" style="--d:' + (ci * 35 + vi * 15) + 'ms"><span lang="ja">' + k[gi] + '</span></button>' +
            (!w.small && NOTE[k[0]] ? '<i class="op-dot"></i>' : '') + '</div>';
    }).join('') + '</div>').join('') +
        (w.small ? '' : '<p class="op-wall-key"><i class="op-dot"></i>' + t('origins.notes.h') + '</p>');
    wall.querySelectorAll('.op-tile').forEach(b => b.addEventListener('click', () => selectKana(w, +b.dataset.c, +b.dataset.v)));
    if (!w.noFace) $(w.faceId).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.face === w.face)));
    if (w.mark) w.mark();
    w.onPick(K[w.pick[0]][w.pick[1]], w.pick[0], w.pick[1], true);
}
function selectKana(w, c, v) {
    w.pick = [c, v];
    $(w.id).querySelectorAll('.op-tile').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.c === c && +b.dataset.v === v)));
    w.onPick(K[c][v], c, v);
}
function strokeSheet(host, ch, cls, opt) {
    const rec = typeof KANA_STROKES !== 'undefined' ? KANA_STROKES[ch] : null;
    if (!rec || !window.StrokeDraw) return null;
    const svg = window.StrokeDraw.sheet(ch);
    svg.classList.add(cls);
    host.appendChild(svg);
    window.StrokeDraw.draw(svg, rec, opt || { numbers: true, tip: true, ghost: true });
    return svg;
}
function noteHtml(k) {
    const note = NOTE[k[0]];
    return note ? '<p class="op-note"><b>' + O('desk.noteLabel') + '</b> ' + t('origins.note.' + note) + '</p>' : '';
}

// ОНОЛ: what the kana is and how it sounds -- no origin kanji here
let thWall;
function theoryDesk(k, c, v) {
    const d = $('th-desk');
    d.innerHTML = '<div class="op-desk-top"><span class="jp" style="color:var(--hira)">' + k[0] + '</span><span class="jp" style="color:var(--kata)">' + k[1] +
        '</span><span class="op-mn">' + rd(k) + '</span></div>' +
        '<div class="op-derive op-strokes"><div><span class="op-sheet" id="th-sh-h"></span>' + t('origins.legend.hiragana') + '</div>' +
        '<div><span class="op-sheet" id="th-sh-k"></span>' + t('origins.legend.katakana') + '</div></div>' + noteHtml(k) +
        '<div class="op-jump"><button type="button" data-go="history">' + O('desk.seeSource') + '</button><button type="button" data-go="practice">' + O('desk.tryWrite') + '</button></div>';
    strokeSheet($('th-sh-h'), k[0], 'is-hira');
    strokeSheet($('th-sh-k'), k[1], 'is-kata');
    d.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.go === 'history') { hiWall.pick = [c, v]; renderWall(hiWall); setView('history', '#s3'); }
        else { setPractice(c, v, thWall.face === 'kata' ? 'kata' : 'hira'); setView('practice', '#pr-p3'); }
    }));
}

// ТҮҮХ: the same wall, faced with the source kanji, and the derivation
let hiWall;
function historyDesk(k, c, v) {
    const keep = CLIP[KEEP[k[1]]] || 'none';
    $('hi-desk').innerHTML =
        '<div class="op-desk-top"><span class="jp" style="color:var(--hira)">' + k[0] + '</span><span class="jp" style="color:var(--kata)">' + k[1] +
        '</span><span class="op-mn">' + rd(k) + '</span></div>' +
        '<div class="op-derive">' +
        '<div><span class="mph h" lang="ja"><span class="m1">' + k[3] + '</span><span class="m2">' + k[3] + '</span><span class="m3">' + k[0] + '</span></span>' +
        '<span class="op-from">' + k[3] + ' → ' + k[0] + '</span><br>' + t('origins.desk.hiraHow') + '</div>' +
        '<div><span class="mph k" lang="ja" style="--keep:' + keep + '"><span class="m1">' + k[4] + '</span><span class="m2">' + k[4] + '</span><span class="m3">' + k[1] + '</span></span>' +
        '<span class="op-from">' + k[4] + ' → ' + k[1] + '</span><br>' + t('origins.desk.kataHow') + '</div></div>' +
        '<div class="op-jump"><button type="button" data-era="4">' + O('desk.toHira') + '</button><button type="button" data-era="5">' + O('desk.toKata') + '</button></div>';
    $('hi-desk').querySelectorAll('.op-jump button').forEach(b => b.addEventListener('click', () => {
        stopPlay(); showEra(+b.dataset.era); goTo($('s2'));
    }));
}
function pickKana(c, v) { hiWall.pick = [c, v]; hiWall.face = 'src'; renderWall(hiWall); goTo($('s3')); }

// ДАДЛАГА: watch the model, then draw it; each stroke is checked by where it starts and ends
const pr = { c: 0, v: 0, face: 'hira', kanji: '一', ch: 'あ', tok: 0, saved: false, last: null, strokes: [], cur: null, res: [], model: [], ghost: true };
let prWall;
function closePick() { const pop = $('pr-pop'); if (pop.open) { pop.close(); $('pr-pick').focus(); } }
function setPractice(c, v, face) {
    pr.c = c; pr.v = v;
    if (prWall) { prWall.pick = [c, v]; setDrawFace(face || (pr.face === 'kanji' ? 'hira' : pr.face)); }
}
async function drawPractice() {
    const tok = ++pr.tok;
    let ch, rec, cls;
    if (pr.face === 'kanji') {
        ch = pr.kanji;
        await loadKanji();
        rec = await recFor(ch);
        if (tok !== pr.tok) return;
        const g = kjInfo(ch);
        cls = 'is-ink';
        $('pr-mn').textContent = g.mean;
        $('pr-now').innerHTML = '<span lang="ja">' + ch + '</span> ' + O('lane.kanji') + ' · <span lang="ja" class="op-kread">' + g.read + '</span>';
    } else {
        const k = K[pr.c][pr.v];
        ch = k[GI[pr.face]]; rec = typeof KANA_STROKES !== 'undefined' ? KANA_STROKES[ch] : null;
        cls = pr.face === 'kata' ? 'is-kata' : 'is-hira';
        $('pr-mn').textContent = rd(k);
        $('pr-now').innerHTML = '<span lang="ja">' + ch + '</span> ' + t(pr.face === 'kata' ? 'origins.legend.katakana' : 'origins.legend.hiragana') + ' · ' + rd(k);
    }
    pr.ch = ch;
    $('pr-mn').classList.toggle('is-long', pr.face === 'kanji');
    $('pr-glyph').textContent = ch;
    $('pr-glyph').style.color = pr.face === 'kata' ? 'var(--kata)' : pr.face === 'kanji' ? 'var(--kanji-ink)' : 'var(--hira)';
    $('pr-model').innerHTML = ''; $('pr-ghost').innerHTML = '';
    sheetFrom($('pr-model'), ch, rec, cls, { numbers: true, tip: true, ghost: true, speed: 0.8 });
    const g = sheetFrom($('pr-ghost'), ch, rec, 'is-ghost', { still: true, width: 5 });
    // stroke endpoints, in KanjiVG's 109 box
    pr.model = g ? [...g.querySelectorAll('.sd-stroke')].map(p => { const L = p.getTotalLength(); const a = p.getPointAtLength(0), b = p.getPointAtLength(L); return { a: [a.x, a.y], b: [b.x, b.y] }; }) : [];
    $('pr-count').textContent = OF('draw.strokes', { n: pr.model.length });
    pr.strokes = []; pr.res = []; pr.saved = false; pr.last = null;
    paintCanvas(); paintResults();
}
function sizeCanvas() {
    const cv = $('pr-canvas'), wrap = $('pr-canvas-wrap');
    const size = Math.min(360, wrap.clientWidth);
    if (!size) return;
    const dpr = window.devicePixelRatio || 1;
    cv.width = size * dpr; cv.height = size * dpr; cv.style.width = cv.style.height = size + 'px';
    wrap.style.height = size + 'px';
    pr.scale = size / 109; pr.dpr = dpr;
    paintCanvas();
}
function paintCanvas() {
    const cv = $('pr-canvas'); if (!cv.width) return;
    const x = cv.getContext('2d'), s = pr.scale * pr.dpr;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height);
    x.setTransform(s, 0, 0, s, 0, 0);
    x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 5;
    // the tokens are light-dark() pairs, which a canvas cannot read: resolve them through a probe inside the pad
    const probe = $('pr-canvas-wrap').querySelector('.op-probe') || $('pr-canvas-wrap').appendChild(Object.assign(document.createElement('i'), { className: 'op-probe' }));
    const res = v => { probe.style.color = 'var(' + v + ')'; return getComputedStyle(probe).color; };
    const col = { ok: res('--ok'), miss: res('--miss'), ink: res('--pen') };
    const line = (pts, c) => { if (pts.length < 2) return; x.strokeStyle = c; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); pts.forEach(p => x.lineTo(p[0], p[1])); x.stroke(); };
    pr.strokes.forEach((pts, i) => line(pts, pr.res[i] === true ? col.ok : pr.res[i] === false ? col.miss : col.ink));
    if (pr.cur) line(pr.cur, col.ink);
}
function paintResults() {
    const n = pr.model.length, done = pr.strokes.length;
    let chips = pr.model.map((_, i) => '<span class="' + (pr.res[i] === true ? 'ok' : pr.res[i] === false ? 'miss' : '') + '">' + (i + 1) + (pr.res[i] === true ? ' ✓' : pr.res[i] === false ? ' ✗' : '') + '</span>').join('');
    let msg = done === 0 ? O('draw.start') : done < n ? done + ' / ' + OF('draw.strokes', { n }) : '';
    if (done >= n && n) { const bad = pr.res.filter(r => r === false).length; msg = bad ? OF('draw.redo', { n: bad }) : O('draw.perfect'); }
    if (done > n) msg = OF('draw.extra', { n });
    if (done >= n && n && !pr.saved) { pr.saved = true; drRecord(); }
    let score = '';
    if (pr.last && done >= n) score = '<p class="op-score"><b>' + pr.last.s + '</b> ' + O('type.points') + ' <span class="op-stars" aria-hidden="true">' + stars(pr.last.s) + '</span>' +
        '<span>' + OF('draw.best', { b: pr.last.best, n: pr.last.tries }) + (pr.last.rec ? ' · <em>' + O('type.record') + '</em>' : '') + '</span></p>';
    else { const r = drLoad()[pr.ch]; if (r) score = '<p class="op-score is-past"><span>' + OF('draw.best', { b: r[0], n: r[1] }) + '</span></p>'; }
    $('pr-results').innerHTML = '<div class="op-chipset">' + chips + '</div><p>' + msg + '</p>' + score;
}
function judge(pts, i) {
    const m = pr.model[i]; if (!m) return false;
    const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    return d(pts[0], m.a) < 24 && d(pts[pts.length - 1], m.b) < 28;
}
function wireCanvas() {
    const cv = $('pr-canvas');
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / pr.scale, (e.clientY - r.top) / pr.scale]; };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pr.cur = [pt(e)]; e.preventDefault(); });
    cv.addEventListener('pointermove', e => { if (pr.cur) { pr.cur.push(pt(e)); paintCanvas(); } });
    const end = () => {
        if (!pr.cur) return;
        if (pr.cur.length > 2) { const i = pr.strokes.length; pr.strokes.push(pr.cur); pr.res[i] = judge(pr.cur, i); }
        pr.cur = null; paintCanvas(); paintResults();
    };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    $('pr-undo').addEventListener('click', () => { pr.strokes.pop(); pr.res.length = pr.strokes.length; pr.saved = false; pr.last = null; paintCanvas(); paintResults(); });
    $('pr-clear').addEventListener('click', () => { pr.strokes = []; pr.res = []; pr.saved = false; pr.last = null; paintCanvas(); paintResults(); });
    $('pr-ghost-btn').addEventListener('click', () => { pr.ghost = !pr.ghost; $('pr-ghost').hidden = !pr.ghost; $('pr-ghost-btn').setAttribute('aria-pressed', String(pr.ghost)); });
    $('pr-replay').addEventListener('click', drawPractice);
    $('pr-next').addEventListener('click', () => {
        if (pr.face === 'kanji') { pr.kanji = KJ_LIST[(KJ_LIST.indexOf(pr.kanji) + 1) % KJ_LIST.length]; drawPractice(); return; }
        let c = pr.c, v = pr.v;
        do { v++; if (v > 4) { v = 0; c = (c + 1) % K.length; } } while (!K[c][v]);
        setPractice(c, v);
    });
    new ResizeObserver(sizeCanvas).observe($('pr-canvas-wrap'));
}

// the eight rules of stroke order, each drawn from KanjiVG
// [example kanji]; the rule's name and text are origins.rule<n>.h / .p
const RULES = ['三', '川', '十', '小', '国', '人', '中', '右左'];
function buildRules() {
    $('op-rules').innerHTML = RULES.map((chs, i) => '<button type="button" class="op-rule" data-i="' + i + '"><span class="op-rule-sheets">' +
        [...chs].map(c => '<span class="op-sheet" data-ch="' + c + '"></span>').join('') + '</span><b>' + (i + 1) + '. ' + O('rule' + (i + 1) + '.h') + '</b><span>' +
        O('rule' + (i + 1) + '.p') + '</span></button>').join('');
    const play = card => card.querySelectorAll('[data-ch]').forEach(async (host, j) => {
        const ch = host.dataset.ch;
        const rec = await window.StrokeDraw.load(ch).catch(() => null);
        if (!rec) return;
        let svg = host.querySelector('svg');
        if (!svg) { svg = window.StrokeDraw.sheet(ch); svg.classList.add('is-ink'); host.appendChild(svg); }
        setTimeout(() => window.StrokeDraw.draw(svg, rec, { numbers: true, tip: true, ghost: true }), j * 900);
    });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { play(e.target); io.unobserve(e.target); } }), { threshold: .5 });
    $('op-rules').querySelectorAll('.op-rule').forEach(card => { io.observe(card); card.addEventListener('click', () => play(card)); });
}


// ================================================================== the three parts of every view
// Every view is 01 the three scripts · 02 a deep dive · 03 the alphabet: [part name, this view's subtitle]
const PART_NAMES = ['part.scripts', 'part.deep', 'part.alphabet'];
const PARTS = { th: ['part.th1', 'part.th2', 'part.th3'], hi: ['part.hi1', 'part.hi2', 'part.hi3'], pr: ['part.pr1', 'part.pr2', 'part.pr3'] };
const VIEW_KEY = { theory: 'th', history: 'hi', practice: 'pr' };
function wireParts() {
    // once the switcher is stuck it also carries the three parts of the open view
    const mini = document.createElement('div');
    mini.className = 'op-mini'; mini.id = 'op-mini';
    mini.setAttribute('role', 'group');
    document.querySelector('.op-views-in').appendChild(mini);
    const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) markPart(e.target.id); }), { rootMargin: '-35% 0px -60% 0px' });
    document.querySelectorAll('.op-part').forEach(s => spy.observe(s));
}
function renderParts() {
    $('op-mini').setAttribute('aria-label', O('parts.mini'));
    document.querySelectorAll('.op-parts').forEach(nav => {
        const v = nav.dataset.parts;
        nav.setAttribute('role', 'group');
        nav.setAttribute('aria-label', O('parts.label'));
        nav.innerHTML = PARTS[v].map((sub, i) => '<button type="button" data-to="' + v + '-p' + (i + 1) + '"><b>0' + (i + 1) +
            '</b><span>' + O(PART_NAMES[i]) + '</span><small>' + O(sub) + '</small></button>').join('');
        nav.querySelectorAll('button').forEach(b => b.addEventListener('click', () => goTo($(b.dataset.to))));
        PARTS[v].forEach((_, i) => {
            const head = $(v + '-p' + (i + 1)).querySelector('.op-head > div'), name = O(PART_NAMES[i]);
            const eb = head.querySelector('.op-eyebrow') || head.insertBefore(Object.assign(document.createElement('p'), { className: 'op-eyebrow' }), head.firstChild);
            const h2 = head.querySelector('h2');
            eb.textContent = '0' + (i + 1) + ' / 03' + (h2 && h2.textContent.trim() === name ? '' : ' · ' + name);   // never repeat the heading under it
        });
    });
}
let curPart = 'th-p1';
function paintMini(viewKey) {
    const mini = $('op-mini');
    // the visible number leads the accessible name, so a voice command can say what it sees (WCAG 2.5.3)
    mini.innerHTML = PART_NAMES.map(k => O(k)).map((name, i) => '<button type="button" data-to="' + viewKey + '-p' + (i + 1) + '" title="' + name +
        '" aria-current="' + (curPart === viewKey + '-p' + (i + 1)) + '">0' + (i + 1) + '<span class="sr-only"> ' + name + '</span></button>').join('');
    mini.querySelectorAll('button').forEach(b => b.addEventListener('click', () => goTo($(b.dataset.to))));
}
function markPart(id) {
    curPart = id;
    $('op-mini').querySelectorAll('button').forEach(b => b.setAttribute('aria-current', String(b.dataset.to === id)));
}

// ------------------------------------------------------------------ ОНОЛ 02 · a deck of four topics
// BCCWJ (NINJAL), share of all characters by register, from Yamazaki Makoto's 2022 poster:
// [hiragana, kanji, katakana, other (Latin + digits + symbols)]; the register's name is origins.reg.<i>
const REG = [
    [48.8, 30.3, 7.1, 13.8], [48.7, 31.4, 7.2, 12.8], [36.5, 41.4, 8.4, 13.7], [41.2, 26.5, 14.1, 18.1], [44.5, 24.6, 9.8, 21.0],
    [54.6, 24.2, 7.7, 13.5], [45.6, 31.6, 6.6, 16.2], [37.6, 54.5, 0.4, 7.5], [62.3, 32.2, 3.0, 2.5], [60.4, 31.9, 1.8, 5.9],
];
const regName = i => O('reg.' + i);
const SEG = ['hira', 'kanji', 'kata', 'other'];
const segName = k => O('seg.' + k);
const segShort = k => segName(k).split(':')[0];
// Mainichi Shimbun, Tokyo edition 1994-2003: katakana as a share of all characters, by page (NINJAL report 126);
// the page's name is origins.paper.<i>
const PAPER = [15.1, 13.9, 13.1, 10.0, 9.5, 4.5, 4.0];
const dd = { i: 0, sort: null };
function wireDeck() {
    $('dd-tabs').addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        deckShow((dd.i + (e.key === 'ArrowRight' ? 1 : 3)) % 4); $('dd-t' + dd.i).focus();
    });
    $('dd-prev').addEventListener('click', () => deckShow((dd.i + 3) % 4));
    $('dd-next').addEventListener('click', () => deckShow((dd.i + 1) % 4));
}
function renderDeck() {
    $('dd-tabs').innerHTML = [1, 2, 3, 4].map((n, i) => '<button type="button" role="tab" id="dd-t' + i + '" data-i="' + i + '" aria-controls="dd-stage"><b>' + n + '</b>' +
        O('deck.t' + n) + '</button>').join('');
    $('dd-tabs').querySelectorAll('button').forEach(b => b.addEventListener('click', () => deckShow(+b.dataset.i)));
    deckShow(dd.i);
}
function deckShow(i) {
    dd.i = i;
    ime.tok++;   // a message being typed on the last slide stops when the slide goes
    $('dd-tabs').querySelectorAll('button').forEach(b => { const on = +b.dataset.i === i; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    $('dd-stage').setAttribute('aria-labelledby', 'dd-t' + i);
    $('dd-count').textContent = (i + 1) + ' / 4';
    const st = $('dd-stage');
    st.innerHTML = [slideShare, slideTrend, slideManners, slideMsg][i]();
    st.style.animation = 'none'; void st.offsetWidth; st.style.animation = '';
    if (i === 0) wireShare();
    if (i === 1) st.querySelectorAll('.op-hb i').forEach(b => requestAnimationFrame(() => { b.style.width = b.dataset.w; }));
    if (i === 3) imeRun();
}
function slideShare() {
    const legend = SEG.map((k, j) => '<button type="button" class="op-key" data-j="' + j + '" aria-pressed="false"><i class="sw-' + k + '"></i>' + segName(k) + '</button>').join('');
    const rows = REG.map((r, ri) => '<div class="op-sb-row' + (ri === 0 ? ' is-all' : '') + '" data-r="' + ri + '"><span class="op-sb-name">' + regName(ri) + '</span><span class="op-sb-bar">' +
        SEG.map((k, j) => '<i class="sw-' + k + '" style="flex-basis:' + r[j] + '%" data-tip="' + regName(ri) + ' · ' + segShort(k) + ' ' + r[j] + '%">' +
            (r[j] >= 7 ? '<b>' + Math.round(r[j]) + '</b>' : '') + '</i>').join('') + '</span></div>').join('');
    const table = '<details class="op-table"><summary>' + O('share.table') + '</summary><div class="op-table-in"><table><thead><tr><th>' + O('share.kind') + '</th>' +
        SEG.map(k => '<th>' + segShort(k) + '</th>').join('') + '</tr></thead><tbody>' +
        REG.map((r, ri) => '<tr><th>' + regName(ri) + '</th>' + r.map(v => '<td>' + v.toFixed(1) + '%</td>').join('') + '</tr>').join('') + '</tbody></table></div></details>';
    return '<div class="op-slide">' +
        '<div class="op-slide-text"><h3>' + O('share.h') + '</h3><p>' + O('share.p') + '</p>' +
        '<ul class="op-facts"><li>' + O('share.f1') + '</li><li>' + O('share.f2') + '</li><li>' + O('share.f3') + '</li></ul></div>' +
        '<div class="op-slide-fig"><p class="op-fig-h">' + O('share.figH') + '</p><div class="op-legend" role="group" aria-label="' + O('share.sort') + '">' +
        '<span>' + O('share.sort') + ':</span>' + legend + '</div><div class="op-sb" id="dd-sb" role="img" aria-label="' + O('share.aria') + '">' + rows +
        '<div class="op-tip" id="dd-tip" hidden></div></div>' + table + '<p class="op-src">' + O('share.src') + '</p></div></div>';
}
function wireShare() {
    const sb = $('dd-sb'), tip = $('dd-tip');
    sb.querySelectorAll('.op-sb-bar i').forEach(seg => {
        seg.addEventListener('pointerenter', () => {
            tip.textContent = seg.dataset.tip; tip.hidden = false;
            const r = seg.getBoundingClientRect(), o = sb.getBoundingClientRect();
            tip.style.left = Math.min(o.width - 10, Math.max(10, r.left - o.left + r.width / 2)) + 'px';
            tip.style.top = (r.top - o.top) + 'px';
        });
        seg.addEventListener('pointerleave', () => { tip.hidden = true; });
    });
    $('dd-stage').querySelectorAll('.op-key').forEach(b => b.addEventListener('click', () => {
        const j = +b.dataset.j;
        dd.sort = dd.sort === j ? null : j;
        $('dd-stage').querySelectorAll('.op-key').forEach(k => k.setAttribute('aria-pressed', String(+k.dataset.j === dd.sort)));
        sortShare();
    }));
    if (dd.sort !== null) { $('dd-stage').querySelector('.op-key[data-j="' + dd.sort + '"]').setAttribute('aria-pressed', 'true'); sortShare(true); }
}
// The rows move to their new places (FLIP); "all text" stays on top as the reference
function sortShare(instant) {
    const sb = $('dd-sb'), rows = [...sb.querySelectorAll('.op-sb-row')];
    const before = new Map(rows.map(r => [r, r.getBoundingClientRect().top]));
    const order = rows.slice(1).sort((a, b) => dd.sort === null ? +a.dataset.r - +b.dataset.r : REG[+b.dataset.r][dd.sort] - REG[+a.dataset.r][dd.sort]);
    order.forEach(r => sb.insertBefore(r, $('dd-tip')));
    sb.querySelectorAll('.op-sb-bar i').forEach(seg => seg.classList.toggle('is-sort', dd.sort !== null && seg.classList.contains('sw-' + SEG[dd.sort])));
    if (instant) return;
    rows.forEach(r => {
        const dy = before.get(r) - r.getBoundingClientRect().top;
        if (!dy) return;
        r.style.transition = 'none'; r.style.transform = 'translateY(' + dy + 'px)';
        requestAnimationFrame(() => { r.style.transition = ''; r.style.transform = ''; });
    });
}
function slideTrend() {
    const max = 16;
    const hb = (rows, avg) => '<div class="op-hb">' + rows.map(([n, v]) => '<div class="op-hb-row"><span>' + n + '</span><span class="op-hb-track"><i data-w="' + (v / max * 100) +
        '%" style="width:0"></i></span><b>' + v.toFixed(1) + '%</b></div>').join('') +
        (avg ? '<div class="op-hb-avg" style="--at:' + (avg / max) + '"><span>' + OF('trend.avg', { v: avg }) + '</span></div>' : '') + '</div>';
    return '<div class="op-slide">' +
        '<div class="op-slide-text"><h3>' + O('trend.h') + '</h3><p>' + O('trend.p1') + '</p><p>' + O('trend.p2') + '</p>' +
        '<p class="op-aside">' + O('trend.aside') + '</p></div>' +
        '<div class="op-slide-fig"><p class="op-fig-h">' + O('trend.fig1') + '</p>' + hb([[OF('trend.year', { y: 1956 }), 2.9], [OF('trend.year', { y: 1994 }), 12.2]]) +
        '<p class="op-fig-h">' + O('trend.fig2') + '</p>' + hb(PAPER.map((v, i) => [O('paper.' + i), v]), 9.4) + '<p class="op-src">' + O('trend.src') + '</p></div></div>';
}
function slideManners() {
    const p = k => '<p>' + O('manners.' + k) + '</p>';
    return '<div class="op-slide op-slide-wide"><div class="op-slide-text"><h3>' + O('manners.h') + '</h3></div><div class="op-cards3">' +
        '<article class="op-mcard"><h4>' + O('manners.name.h') + '</h4><div class="op-form" lang="ja"><span>氏名</span><b>山田　花子</b><span>フリガナ</span><b class="kata">ヤマダ　ハナコ</b></div>' +
        p('name.p1') + p('name.p2') + '</article>' +
        '<article class="op-mcard"><h4>' + O('manners.work.h') + '</h4><div class="op-pair" lang="ja"><span class="ok">ご確認<b class="hira">ください</b></span><span class="no">ご確認下さい</span></div>' +
        p('work.p1') + p('work.p2') + '</article>' +
        '<article class="op-mcard"><h4>' + O('manners.style.h') + '</h4><div class="op-pair" lang="ja"><span>やばい</span><span class="kata">ヤバイ</span></div>' +
        p('style.p1') + p('style.p2') + '</article></div></div>';
}

// The message slide is a phone keyboard at work: the kana of a word are typed, the keyboard offers
// the kanji that fit, and the writer only picks one -- which is why hard kanji turn up in messages.
// [kana typed, the keyboard's choices (none: committed as typed)]
const IME = [['ゆううつ', ['憂鬱', '憂うつ', 'ユウウツ']], ['だけど'], ['がんばる', ['頑張る', 'がんばる', 'ガンバル']], ['！']];
const ime = { tok: 0, seg: 0, done: '', kb: false };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function slideMsg() {
    return '<div class="op-slide"><div class="op-slide-text"><h3>' + O('msg.h') + '</h3><p>' + O('msg.p1') + '</p><p>' + O('msg.p2') + '</p>' +
        '<ul class="op-facts op-facts-sm"><li>' + O('msg.f1') + '</li><li>' + O('msg.f2') + '</li><li>' + O('msg.f3') + '</li></ul>' +
        '<p class="op-src">' + O('msg.src') + '</p></div>' +
        '<div class="op-slide-fig op-phone-wrap"><div class="op-phone"><div class="op-phone-top">' + O('msg.from') + '</div>' +
        '<div class="op-bubble in" lang="ja">明日の試験、大丈夫？</div><p class="op-bubble-mn is-in">' + O('msg.inMeaning') + '</p>' +
        '<div class="op-bubble out" id="ime-out" lang="ja" hidden></div><p class="op-bubble-mn" id="ime-out-mn" hidden>' + O('msg.outMeaning') + '</p>' +
        '<div class="op-ime"><div class="op-ime-line" lang="ja"><span id="ime-done"></span><u id="ime-comp"></u><i class="op-ime-caret" aria-hidden="true"></i></div>' +
        '<div class="op-ime-cands" id="ime-cands" role="group" aria-label="' + O('msg.cands') + '"></div></div></div>' +
        '<div class="op-ime-try" id="ime-try" aria-live="polite"><p>' + O('msg.try') + '</p></div></div></div>';
}
function imeRun() {
    const tok = ++ime.tok;
    ime.seg = 0; ime.done = '';
    $('ime-out').hidden = true; $('ime-out-mn').hidden = true;
    $('ime-try').innerHTML = '<p>' + O('msg.try') + '</p>';
    imeStep(tok);
}
function imeStep(tok) {
    if (tok !== ime.tok || !$('ime-comp')) return;
    $('ime-done').textContent = ime.done; $('ime-comp').textContent = ''; $('ime-cands').innerHTML = '';
    if (ime.seg >= IME.length) return imeSend();
    const [kana, cands] = IME[ime.seg];
    let n = 0;
    const type = () => {
        if (tok !== ime.tok || !$('ime-comp')) return;
        n = calm() ? kana.length : n + 1;
        $('ime-comp').textContent = kana.slice(0, n);
        if (n < kana.length) { setTimeout(type, 170); return; }
        if (!cands) { setTimeout(() => imeCommit(tok, kana), calm() ? 0 : 380); return; }
        $('ime-cands').innerHTML = cands.map((c, i) => '<button type="button" class="op-cand' + (i === 0 ? ' is-first' : '') + '" lang="ja">' + c + '</button>').join('');
        $('ime-cands').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
            ime.kb = b.matches(':focus-visible');
            imeCommit(tok, b.textContent);
        }));
        if (ime.kb) $('ime-cands').querySelector('button').focus();
    };
    setTimeout(type, calm() ? 0 : 300);
}
function imeCommit(tok, text) {
    if (tok !== ime.tok) return;
    ime.done += text; ime.seg++;
    imeStep(tok);
}
function imeSend() {
    const out = $('ime-out');
    out.textContent = ime.done; out.hidden = false; $('ime-out-mn').hidden = false;
    $('ime-done').textContent = '';
    $('ime-try').innerHTML = '<div class="op-jump"><button type="button" id="ime-again">' + O('msg.again') + '</button></div>';
    $('ime-again').addEventListener('click', () => { ime.kb = $('ime-again').matches(':focus-visible'); imeRun(); });
    if (ime.kb) $('ime-again').focus();
}

// ------------------------------------------------------------------ ТҮҮХ 01 · the family tree
const TREE = [
    { id: 'kanji', g: '漢字', name: 'seg.kanji', era: 1, what: 'origins.scripts.kanji.what' },
    { id: 'man', g: '万葉仮名', name: 'tree.man', era: 3, what: 'origins.era4.p1' },
    { id: 'hira', g: 'ひらがな', name: 'seg.hira', era: 4, what: 'origins.scripts.hira.what' },
    { id: 'kata', g: 'カタカナ', name: 'seg.kata', era: 5, what: 'origins.scripts.kata.what' },
];
const tree = { on: 'kanji' };
function buildTree() {
    $('hi-tree').innerHTML = '<svg class="op-tree-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="M50 22 V40"/><path d="M50 61 V70 H20 V79"/><path d="M50 70 H80 V79"/></svg>' +
        TREE.map(n => '<button type="button" class="op-node-t t-' + n.id + '" data-id="' + n.id + '" aria-pressed="false"><span class="jp" lang="ja">' + n.g + '</span><b>' + O(n.name) +
            '</b><small>' + t('origins.era' + ERAS[n.era].n + '.when') + '</small></button>').join('');
    $('hi-tree').querySelectorAll('.op-node-t').forEach(b => b.addEventListener('click', () => showTree(b.dataset.id)));
    showTree(tree.on);
}
function showTree(id) {
    tree.on = id;
    const n = TREE.find(x => x.id === id), e = ERAS[n.era], k = 'origins.era' + e.n + '.';
    $('hi-tree').querySelectorAll('.op-node-t').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    let vis = '';
    if (e.img) vis = '<figure class="op-tree-fig"><img src="images/origins/' + e.img + '.jpg" alt="' + strip(t(k + 'cap')).replace(/"/g, '&quot;') + '"><figcaption>' + t(k + 'cap') + '</figcaption></figure>';
    else if (e.morph) vis = '<div class="op-tree-morph"><span class="mph ' + e.morph[2] + '" lang="ja" style="--keep:' + (CLIP[KEEP[e.morph[1]]] || 'none') + '"><span class="m1">' + e.morph[0] +
        '</span><span class="m2">' + e.morph[0] + '</span><span class="m3">' + e.morph[1] + '</span></span><span class="op-from">' + e.morph[0] + ' → ' + e.morph[1] + '</span></div>';
    const d = $('hi-tree-desk');
    d.className = 'op-card op-tree-desk d-' + id;
    d.innerHTML = '<div class="op-tree-head"><span class="jp" lang="ja">' + n.g + '</span><div><span class="op-when-sm">' + t(k + 'when') + '</span><h3>' + t(k + 'title') + '</h3></div></div>' +
        '<p class="op-tree-what">' + t(n.what) + '</p>' + vis +
        '<div class="op-jump"><button type="button" data-era="' + n.era + '">' + O('tree.jump') + '</button></div>';
    d.querySelector('[data-era]').addEventListener('click', () => { stopPlay(); showEra(n.era); goTo($('s2')); });
    d.style.animation = 'none'; void d.offsetWidth; d.style.animation = '';
}

// ------------------------------------------------------------------ ДАДЛАГА 01 · a guide per script
const SCRIPT_SEG = [['hira', 'あ', 'desk.hira'], ['kata', 'ア', 'desk.kata'], ['kanji', '漢', 'lane.kanji']];
function segHtml() { return SCRIPT_SEG.map(([f, g, n]) => '<button type="button" data-face="' + f + '"><span class="jp" lang="ja">' + g + '</span>' + O(n) + '</button>').join(''); }
// The look-alike sets each script's guide draws; its three tips are origins.guide.<face>.t<n>h / .t<n>p
// and each set's caption is origins.guide.<face>.s<n>
const GUIDE = { hira: ['ねれわ', 'ぬめ', 'るろ'], kata: ['シツ', 'ソン'], kanji: ['永', '十', '小', '人'] };
const gd = { face: 'hira' };
function buildGuide() {
    $('gd-face').innerHTML = segHtml();
    $('gd-face').querySelectorAll('button').forEach(b => b.addEventListener('click', () => showGuide(b.dataset.face)));
    showGuide(gd.face);
}
async function recFor(ch) {
    if (typeof KANA_STROKES !== 'undefined' && KANA_STROKES[ch]) return KANA_STROKES[ch];
    return window.StrokeDraw ? window.StrokeDraw.load(ch).catch(() => null) : null;
}
function sheetFrom(host, ch, rec, cls, opt) {
    if (!rec || !window.StrokeDraw) return null;
    const svg = window.StrokeDraw.sheet(ch);
    svg.classList.add(cls);
    host.appendChild(svg);
    window.StrokeDraw.draw(svg, rec, opt || { numbers: true, tip: true, ghost: true });
    return svg;
}
function showGuide(face) {
    gd.face = face;
    $('gd-face').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.face === face)));
    const g = 'guide.' + face + '.', cls = face === 'hira' ? 'is-hira' : face === 'kata' ? 'is-kata' : 'is-ink';
    $('gd-panel').className = 'op-guide g-' + face;
    $('gd-panel').innerHTML = '<ol class="op-tips">' + [1, 2, 3].map(n => '<li><b>' + O(g + 't' + n + 'h') + '</b><span>' + O(g + 't' + n + 'p') + '</span></li>').join('') + '</ol>' +
        '<div class="op-sets">' + GUIDE[face].map((chs, i) => '<button type="button" class="op-set" data-i="' + i + '"><span class="op-set-sheets">' +
            [...chs].map(c => '<span class="op-sheet" data-ch="' + c + '"></span>').join('') + '</span><span class="op-set-cap">' + O(g + 's' + (i + 1)) + '</span></button>').join('') + '</div>' +
        (face === 'kanji' ? '<h3 class="op-rules-h">' + O('rules.h') + '</h3><p class="origins-sub">' + O('rules.sub') + '</p>' : '');
    $('op-rules').hidden = face !== 'kanji';
    const play = async card => {
        const hosts = [...card.querySelectorAll('[data-ch]')];
        for (let j = 0; j < hosts.length; j++) {
            const host = hosts[j], rec = await recFor(host.dataset.ch);
            if (!rec || !host.isConnected) continue;
            let svg = host.querySelector('svg');
            if (!svg) { svg = window.StrokeDraw.sheet(host.dataset.ch); svg.classList.add(cls); host.appendChild(svg); }
            setTimeout(() => window.StrokeDraw.draw(svg, rec, { numbers: true, tip: true, ghost: true }), j * 700);
        }
    };
    $('gd-panel').querySelectorAll('.op-set').forEach(card => { play(card); card.addEventListener('click', () => play(card)); });
}

// ------------------------------------------------------------------ ДАДЛАГА 02 · typing in romaji, the way a Japanese keyboard works
const ROMA = { あ: ['a'], い: ['i'], う: ['u', 'wu'], え: ['e'], お: ['o'], か: ['ka', 'ca'], き: ['ki'], く: ['ku', 'cu', 'qu'], け: ['ke'], こ: ['ko', 'co'],
    さ: ['sa'], し: ['shi', 'si', 'ci'], す: ['su'], せ: ['se', 'ce'], そ: ['so'], た: ['ta'], ち: ['chi', 'ti'], つ: ['tsu', 'tu'], て: ['te'], と: ['to'],
    な: ['na'], に: ['ni'], ぬ: ['nu'], ね: ['ne'], の: ['no'], は: ['ha'], ひ: ['hi'], ふ: ['fu', 'hu'], へ: ['he'], ほ: ['ho'],
    ま: ['ma'], み: ['mi'], む: ['mu'], め: ['me'], も: ['mo'], や: ['ya'], ゆ: ['yu'], よ: ['yo'], ら: ['ra'], り: ['ri'], る: ['ru'], れ: ['re'], ろ: ['ro'],
    わ: ['wa'], を: ['wo'], が: ['ga'], ぎ: ['gi'], ぐ: ['gu'], げ: ['ge'], ご: ['go'], ざ: ['za'], じ: ['ji', 'zi'], ず: ['zu'], ぜ: ['ze'], ぞ: ['zo'],
    だ: ['da'], ぢ: ['di'], づ: ['du'], で: ['de'], ど: ['do'], ば: ['ba'], び: ['bi'], ぶ: ['bu'], べ: ['be'], ぼ: ['bo'], ぱ: ['pa'], ぴ: ['pi'], ぷ: ['pu'], ぺ: ['pe'], ぽ: ['po'],
    ぁ: ['xa', 'la'], ぃ: ['xi', 'li'], ぅ: ['xu', 'lu'], ぇ: ['xe', 'le'], ぉ: ['xo', 'lo'], ゃ: ['xya', 'lya'], ゅ: ['xyu', 'lyu'], ょ: ['xyo', 'lyo'], ゔ: ['vu'], 'ー': ['-'] };
const YO = { き: 'ky', ぎ: 'gy', に: 'ny', ひ: 'hy', び: 'by', ぴ: 'py', み: 'my', り: 'ry' };
const toHira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
function combo(c, n) {
    const v = { ゃ: 'a', ゅ: 'u', ょ: 'o', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o' }[n];
    let r = null;
    if ('ゃゅょ'.includes(n)) {
        if (c === 'し') r = ['sh' + v, 'sy' + v];
        else if (c === 'ち') r = ['ch' + v, 'ty' + v, 'cy' + v];
        else if (c === 'じ') r = ['j' + v, 'jy' + v, 'zy' + v];
        else if (YO[c]) r = [YO[c] + v];
    } else if (c === 'ふ') r = ['f' + v];
    else if (n === 'ぇ' && c === 'し') r = ['she', 'sye'];
    else if (n === 'ぇ' && c === 'ち') r = ['che', 'tye'];
    else if (n === 'ぇ' && c === 'じ') r = ['je', 'jye', 'zye'];
    else if (n === 'ぃ' && c === 'て') r = ['thi'];
    else if (n === 'ぃ' && c === 'で') r = ['dhi'];
    else if (c === 'う' && 'ぃぇぉ'.includes(n)) r = [{ ぃ: 'wi', ぇ: 'we', ぉ: 'who' }[n]];
    else if (c === 'ゔ') r = ['v' + v];
    if (r && ROMA[c] && ROMA[n]) ROMA[c].forEach(a => ROMA[n].forEach(b => r.push(a + b)));  // き + ぃゃ typed apart also counts
    return r;
}
function units(word) {
    const chars = [...word], out = [];
    for (let i = 0; i < chars.length; i++) {
        const c = toHira(chars[i]), n = chars[i + 1] ? toHira(chars[i + 1]) : '';
        const r = n && 'ゃゅょぁぃぅぇぉ'.includes(n) ? combo(c, n) : null;
        if (r) { out.push({ k: chars[i] + chars[i + 1], h: c + n, r }); i++; continue; }
        out.push({ k: chars[i], h: c, r: ROMA[c] ? ROMA[c].slice() : [c] });
    }
    out.forEach((u, i) => {   // っ and ん are typed according to what follows them
        const nx = out[i + 1];
        if (u.h === 'っ') u.r = [...new Set(nx ? nx.r.map(r => r[0]).filter(ch => !'aiueon-'.includes(ch)) : [])].concat(['xtu', 'ltu', 'xtsu', 'ltsu']);
        if (u.h === 'ん') { u.r = ['nn', "n'", 'xn']; if (nx && !nx.r.some(r => /^[aiueony]/.test(r))) u.r.push('n'); }
    });
    return out;
}
// [word, meaning mn, meaning en]
const TY_WORDS = {
    hira: [['ねこ', 'муур', 'cat'], ['いぬ', 'нохой', 'dog'], ['みず', 'ус', 'water'], ['やま', 'уул', 'mountain'], ['かわ', 'гол', 'river'], ['そら', 'тэнгэр', 'sky'],
        ['はな', 'цэцэг', 'flower'], ['あさ', 'өглөө', 'morning'], ['よる', 'шөнө', 'night'], ['ともだち', 'найз', 'friend'], ['がっこう', 'сургууль', 'school'],
        ['せんせい', 'багш', 'teacher'], ['ありがとう', 'баярлалаа', 'thank you'], ['おはよう', 'өглөөний мэнд', 'good morning'], ['たべもの', 'хоол', 'food'],
        ['のみもの', 'ундаа', 'drink'], ['でんしゃ', 'галт тэрэг', 'train'], ['きっぷ', 'тасалбар', 'ticket'], ['しゅくだい', 'гэрийн даалгавар', 'homework'],
        ['りょこう', 'аялал', 'trip'], ['おちゃ', 'цай', 'tea'], ['ごはん', 'будаа', 'rice'], ['にほんご', 'япон хэл', 'Japanese'], ['べんきょう', 'хичээл', 'study'],
        ['じしょ', 'толь бичиг', 'dictionary'], ['きょう', 'өнөөдөр', 'today'], ['あした', 'маргааш', 'tomorrow'], ['きのう', 'өчигдөр', 'yesterday'],
        ['くるま', 'машин', 'car'], ['てがみ', 'захидал', 'letter'], ['しんぶん', 'сонин', 'newspaper'], ['えき', 'буудал', 'station'], ['みせ', 'дэлгүүр', 'shop'],
        ['ゆき', 'цас', 'snow'], ['あめ', 'бороо', 'rain'], ['つき', 'сар', 'moon'], ['ほし', 'од', 'star'], ['うみ', 'далай', 'sea']],
    kata: [['モンゴル', 'Монгол', 'Mongolia'], ['ウランバートル', 'Улаанбаатар', 'Ulaanbaatar'], ['テレビ', 'зурагт', 'TV'], ['コーヒー', 'кофе', 'coffee'],
        ['パン', 'талх', 'bread'], ['カメラ', 'камер', 'camera'], ['ホテル', 'зочид буудал', 'hotel'], ['バス', 'автобус', 'bus'], ['タクシー', 'такси', 'taxi'],
        ['パソコン', 'компьютер', 'computer'], ['スマホ', 'ухаалаг утас', 'smartphone'], ['ゲーム', 'тоглоом', 'game'], ['サッカー', 'хөл бөмбөг', 'football'],
        ['アイス', 'зайрмаг', 'ice cream'], ['ノート', 'дэвтэр', 'notebook'], ['ペン', 'үзэг', 'pen'], ['メール', 'имэйл', 'email'], ['ニュース', 'мэдээ', 'news'],
        ['レストラン', 'ресторан', 'restaurant'], ['チーズ', 'бяслаг', 'cheese'], ['ジュース', 'жүүс', 'juice'], ['ピアノ', 'төгөлдөр хуур', 'piano'],
        ['ギター', 'гитар', 'guitar'], ['シャツ', 'цамц', 'shirt'], ['ドア', 'хаалга', 'door'], ['テスト', 'шалгалт', 'test'], ['アニメ', 'анимэ', 'anime'],
        ['ケーキ', 'бялуу', 'cake'], ['スキー', 'цана', 'skiing'], ['ラーメン', 'рамэн', 'ramen']],
};
const TY_TIME = [90, 60, 30], TY_LIM = [Infinity, 10, 3, 0];
const TY_CONTENT = [['kana', 'type.letters'], ['hira', 'type.hiraWords'], ['kata', 'type.kataWords']];
const TY_RANKS = [0, 300, 1000, 2500, 5000, 10000];   // points a rank starts at; its name is origins.rank.<i>
const TY_KEY = 'khanjp-origins-typing';
const ty = { content: 'kana', ti: 1, mi: 1, hint: true, run: false, words: [], wi: 0, us: [], ui: 0, buf: '', kana: 0, keys: 0, miss: 0, t0: 0, end: 0, raf: 0 };
const tyLoad = () => { try { return tyNorm(JSON.parse(localStorage.getItem(TY_KEY) || '{}')); } catch (e) { return tyNorm({}); } };
const tySave = d => { try { localStorage.setItem(TY_KEY, JSON.stringify({ xp: d.xp, xpBy: d.xpBy, best: d.best, hist: d.hist })); } catch (e) { /* private mode: progress is for this visit only */ } };
const tyLevel = () => ty.ti + ty.mi + 1;               // 1..6
const tyMult = () => 1 + (tyLevel() - 1) * 0.25;       // x1 .. x2.25
const tySetKey = () => ty.content + '|' + TY_TIME[ty.ti] + '|' + (TY_LIM[ty.mi] === Infinity ? 'inf' : TY_LIM[ty.mi]);
const tyGloss = w => (isMn() ? w[1] : w[2]) || '';
// the whole exercise is drawn here, so a language change rebuilds it: a round in progress is dropped
function buildTyping() {
    if (ty.run) tyStop(false);
    const grp = (id, label, opts, cur) => '<div class="op-ty-opt"><span id="' + id + '-l">' + label + '</span><div class="op-seg" id="' + id + '" role="group" aria-labelledby="' + id + '-l">' +
        opts.map((n, i) => '<button type="button" data-v="' + i + '" aria-pressed="' + (i === cur) + '">' + n + '</button>').join('') + '</div></div>';
    $('ty').innerHTML =
        '<div class="op-card op-ty-main">' +
        '<div class="op-ty-set" id="ty-set">' +
        grp('ty-c', O('type.what'), TY_CONTENT.map(c => O(c[1])), TY_CONTENT.findIndex(c => c[0] === ty.content)) +
        grp('ty-t', O('type.time'), TY_TIME.map(s => OF('type.sec', { n: s })), ty.ti) +
        grp('ty-m', O('type.limit'), TY_LIM.map(l => l === Infinity ? O('type.unlimited') : String(l)), ty.mi) +
        '<div class="op-ty-lvl" id="ty-lvl"></div></div>' +
        '<div class="op-ty-stage" id="ty-stage">' +
        '<div class="op-ty-bar"><i id="ty-clock"></i></div>' +
        '<div class="op-ty-live"><span>' + O('type.time') + ' <b id="ty-left">60</b></span><span>' + O('type.correct') + ' <b id="ty-kana">0</b></span><span>' +
        O('type.misses') + ' <b id="ty-miss">0</b></span></div>' +
        '<div class="op-ty-word" id="ty-word" lang="ja" aria-live="polite"></div><p class="op-ty-gloss" id="ty-gloss"></p><p class="op-ty-next" id="ty-next" lang="ja"></p>' +
        '<label class="op-ty-input"><span class="sr-only">' + O('type.field') + '</span><input id="ty-in" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next" placeholder="' +
        O('type.placeholder') + '"></label>' +
        '<div class="op-ty-actions"><button type="button" class="op-primary" id="ty-go">' + O('type.start') + '</button><button type="button" id="ty-hint" aria-pressed="' + ty.hint + '">' +
        O('type.hint') + '</button></div>' +
        '<p class="op-ty-help" id="ty-help">' + O('type.help') + '</p>' +
        '</div><div class="op-ty-result" id="ty-result" hidden></div></div>' +
        '<aside class="op-card op-ty-side" id="ty-side"></aside>';
    [['ty-c', v => { ty.content = TY_CONTENT[v][0]; }], ['ty-t', v => { ty.ti = v; }], ['ty-m', v => { ty.mi = v; }]].forEach(([id, set]) =>
        $(id).querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
            if (ty.run) tyStop(false);
            set(+b.dataset.v);
            $(id).querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            tyReady();
        })));
    $('ty-go').addEventListener('click', () => { if (ty.run) tyStop(true); else { tyReady(); $('ty-in').focus(); } });
    $('ty-hint').addEventListener('click', () => { ty.hint = !ty.hint; $('ty-hint').setAttribute('aria-pressed', String(ty.hint)); tyPaint(); });
    const inp = $('ty-in');
    let composing = false;
    inp.addEventListener('compositionstart', () => { composing = true; });
    inp.addEventListener('compositionend', e => { composing = false; tyText(e.data || ''); inp.value = ''; });
    inp.addEventListener('input', e => { if (composing || e.isComposing) return; tyText(inp.value); inp.value = ''; });
    tyReady();
}
function tyPick() {
    if (ty.content === 'kana') {   // five letters at a time from both kana sets
        const all = [];
        K.forEach(col => col.forEach(k => { if (k) all.push(k[0], k[1]); }));
        return [Array.from({ length: 5 }, () => all[Math.floor(Math.random() * all.length)]).join(''), '', ''];
    }
    const list = TY_WORDS[ty.content];
    return list[Math.floor(Math.random() * list.length)];
}
function tyReady() {
    cancelAnimationFrame(ty.raf);
    Object.assign(ty, { run: false, armed: true, words: [tyPick(), tyPick()], wi: 0, ui: 0, buf: '', kana: 0, keys: 0, miss: 0, t0: 0 });
    ty.us = units(ty.words[0][0]);
    $('ty-result').hidden = true; $('ty-stage').hidden = false;
    $('ty-go').textContent = O('type.start');
    $('ty-left').textContent = TY_TIME[ty.ti]; $('ty-clock').style.width = '100%';
    $('ty-lvl').innerHTML = '<b>' + OF('type.level', { n: tyLevel() }) + '</b><span>' + OF('type.mult', { m: tyMult().toFixed(2).replace(/\.?0+$/, '') }) + '</span>';
    tyPaint(); tySide();
}
function tyPaint() {
    const w = ty.words[ty.wi % 2];
    $('ty-word').innerHTML = ty.us.map((u, i) => {
        const st = i < ty.ui ? 'done' : i === ty.ui ? 'now' : '';
        const roma = i < ty.ui ? u.done : i === ty.ui ? (u.r.find(r => r.startsWith(ty.buf)) || u.r[0]) : u.r[0];
        const typed = i === ty.ui ? ty.buf.length : i < ty.ui ? roma.length : 0;
        return '<span class="u ' + st + '"><b>' + u.k + '</b>' + (ty.hint ? '<small lang="en"><em>' + roma.slice(0, typed) + '</em>' + roma.slice(typed) + '</small>' : '') + '</span>';
    }).join('');
    $('ty-gloss').textContent = tyGloss(w);
    $('ty-next').textContent = OF('type.next', { w: ty.words[(ty.wi + 1) % 2][0] });
    $('ty-kana').textContent = ty.kana; $('ty-miss').textContent = ty.miss + (TY_LIM[ty.mi] === Infinity ? '' : ' / ' + TY_LIM[ty.mi]);
}
function tyStart() {
    if (ty.run) return;
    ty.run = true; ty.t0 = performance.now(); ty.end = ty.t0 + TY_TIME[ty.ti] * 1000;
    $('ty-go').textContent = O('type.finish');
    tyTick();
}
// Whatever arrives from the field: latin letters one at a time, or kana committed by a Japanese keyboard
function tyText(str) {
    let i = 0;
    while (i < str.length && ty.armed) {
        const ch = str[i];
        if (/\s/.test(ch)) { i++; continue; }   // a space between words costs nothing
        tyStart();
        if (/[ぁ-ゖァ-ヺー]/.test(ch)) {
            const u = ty.us[ty.ui], rest = str.slice(i);
            if (rest.startsWith(u.k) || toHira(rest).startsWith(u.h)) { ty.keys++; u.done = u.r[0]; i += u.k.length; tyAdvance(); }
            else { tyMiss(); i++; }
        } else { tyKey(ch.toLowerCase()); i++; }
    }
    if (ty.armed) tyPaint();
}
function tyKey(ch) {
    if (!ty.armed) return;
    const u = ty.us[ty.ui];
    const nx = ty.buf + ch;
    if (u.r.some(r => r.startsWith(nx))) {
        ty.buf = nx; ty.keys++;
        if (u.r.includes(nx) && !u.r.some(r => r !== nx && r.startsWith(nx))) { u.done = nx; tyAdvance(); }
    } else if (u.r.includes(ty.buf)) {   // ん typed as one n, then the next letter
        u.done = ty.buf; tyAdvance();
        if (ty.armed) return tyKey(ch);
    } else tyMiss();
}
function tyAdvance() {
    ty.kana += ty.us[ty.ui].k.length; ty.ui++; ty.buf = '';
    if (ty.ui < ty.us.length) return;
    ty.wi++; ty.words[(ty.wi + 1) % 2] = tyPick(); ty.us = units(ty.words[ty.wi % 2][0]); ty.ui = 0;
    $('ty-word').classList.remove('pop'); void $('ty-word').offsetWidth; $('ty-word').classList.add('pop');
}
function tyMiss() {
    ty.miss++;
    const w = $('ty-word'); w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake');
    if (ty.miss > TY_LIM[ty.mi]) tyStop(true, 'limit');
}
function tyTick() {
    const left = Math.max(0, ty.end - performance.now());
    $('ty-left').textContent = Math.ceil(left / 1000);
    $('ty-clock').style.width = (left / (TY_TIME[ty.ti] * 1000) * 100) + '%';
    if (left <= 0) return tyStop(true, 'time');
    ty.raf = requestAnimationFrame(tyTick);
}
function tyStop(score, why) {
    cancelAnimationFrame(ty.raf);
    const ran = ty.run;
    ty.run = false; ty.armed = false;
    if (!score || !ran) { tyReady(); return; }
    const secs = Math.max(1, (Math.min(performance.now(), ty.end) - ty.t0) / 1000);
    const acc = ty.keys / Math.max(1, ty.keys + ty.miss);
    const kpm = Math.round(ty.kana / secs * 60);
    const pts = Math.round(ty.kana * 10 * acc * tyMult());
    const d = tyLoad(), key = tySetKey(), prev = d.best[key];
    const rec = !prev || pts > prev.s;
    if (rec) d.best[key] = { s: pts, k: kpm, a: Math.round(acc * 100) };
    const rank0 = tyRank(d.xp);
    d.xp += pts;
    d.xpBy[DEV] = (d.xpBy[DEV] || 0) + pts;   // this browser's own counter: see the account sync below
    d.hist = d.hist.concat([{ s: pts, l: tyLevel(), t: Date.now() }]).slice(-10);
    tySave(d);
    queueSync();
    const rank1 = tyRank(d.xp);
    const ready = why !== 'limit' && acc >= 0.95 && tyLevel() < 6;
    $('ty-stage').hidden = true;
    const res = $('ty-result');
    res.hidden = false;
    res.innerHTML = '<p class="op-ty-why">' + O(why === 'limit' ? 'type.endLimit' : why === 'time' ? 'type.endTime' : 'type.endSelf') + '</p>' +
        '<div class="op-ty-score"><b>' + pts + '</b><span>' + O('type.points') + (rec && prev ? ' · <em>' + O('type.record') + '</em>' : '') + '</span></div>' +
        '<dl class="op-ty-stats"><div><dt>' + O('type.perMin') + '</dt><dd>' + OF('type.kanaN', { n: kpm }) + '</dd></div><div><dt>' + O('type.acc') + '</dt><dd>' + Math.round(acc * 100) + '%</dd></div>' +
        '<div><dt>' + O('type.correct') + '</dt><dd>' + ty.kana + '</dd></div><div><dt>' + O('type.lvl') + '</dt><dd>' + tyLevel() + ' (×' + tyMult() + ')</dd></div></dl>' +
        (rank1[0] > rank0[0] ? '<p class="op-ty-up">' + OF('type.rankUp', { r: rank1[1] }) + '</p>' : '') +
        '<div class="op-ty-actions"><button type="button" class="op-primary" id="ty-again">' + O('type.again') + '</button>' +
        (ready ? '<button type="button" id="ty-harder">' + O('type.harder') + '</button>' : '') + '</div>' +
        (ready ? '<p class="op-ty-help">' + O('type.ready') + '</p>' : '');
    $('ty-again').addEventListener('click', () => { tyReady(); $('ty-in').focus(); });
    if (ready) $('ty-harder').addEventListener('click', () => {
        if (ty.mi < 3) ty.mi++; else ty.ti++;
        $('ty-t').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.v === ty.ti)));
        $('ty-m').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.v === ty.mi)));
        tyReady(); $('ty-in').focus();
    });
    tySide();
}
function tyRank(xp) { let r = [0, O('rank.0'), 0]; TY_RANKS.forEach((min, i) => { if (xp >= min) r = [i, O('rank.' + i), min]; }); return r; }
function tySide() {
    const d = tyLoad(), [ri, rn, rmin] = tyRank(d.xp), nx = TY_RANKS[ri + 1];
    const pct = nx !== undefined ? (d.xp - rmin) / (nx - rmin) * 100 : 100;
    const best = d.best[tySetKey()];
    const h = d.hist, W = 220, H = 56, mx = Math.max(1, ...h.map(x => x.s));
    const pts = h.map((x, i) => [h.length === 1 ? W / 2 : i * (W - 12) / (h.length - 1) + 6, H - 6 - x.s / mx * (H - 14)]);
    $('ty-side').innerHTML = '<h3>' + O('type.progress') + '</h3>' +
        '<div class="op-rank"><span class="op-rank-n">' + (ri + 1) + '</span><div><b>' + rn + '</b><small>' + OF('type.xp', { n: d.xp }) +
        (nx !== undefined ? ' · ' + OF('type.nextRank', { n: nx }) : '') + '</small></div></div>' +
        '<div class="op-meter" role="progressbar" aria-label="' + O('type.toNext') + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '"><i style="width:' + pct + '%"></i></div>' +
        '<h4>' + O('type.bestH') + '</h4>' +
        (best ? '<p class="op-best">' + OF('type.bestLine', { s: best.s, k: best.k, a: best.a }) + '</p>' : '<p class="op-best is-empty">' + O('type.none') + '</p>') +
        '<h4>' + OF('type.lastH', { n: Math.max(h.length, 1) }) + '</h4>' +
        (h.length ? '<svg class="op-spark" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + OF('type.sparkAria', { list: h.map(x => x.s).join(', ') }) + '">' +
            '<polyline points="' + pts.map(p => p.join(',')).join(' ') + '"/>' + pts.map((p, i) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i === pts.length - 1 ? 4.5 : 3) + '"/>').join('') + '</svg>'
            : '<p class="op-best is-empty">' + O('type.firstHint') + '</p>') +
        '<p class="op-ty-help">' + O('type.formula') + '</p>';
}

// ------------------------------------------------------------------ ДАДЛАГА 03 · the drawing pad: scores, progress, kanji
// The kanji the pad teaches, grouped; the group's name is origins.kg.<i>
const KJ_GROUPS = ['永', '一二三四五六七八九十百千万円', '日月火水木金土年時分半今週毎前後午', '人口目耳手足女男子母父友先生名', '山川田天気雨花空',
    '上下中大小左右外東西南北', '本学校語話読書見聞言食飲行来出入休立何車電'];
const KJ_LIST = KJ_GROUPS.join('');
// A kanji's meaning and readings come from kanji-index.js (KANJIDIC2, CC BY-SA, with the site's own
// Mongolian glosses), loaded the first time a kanji is wanted rather than copied into this file.
let kjP = null;
function loadKanji() {
    if (typeof KANJI_INDEX !== 'undefined') return Promise.resolve();
    return kjP || (kjP = new Promise(r => {
        const s = document.createElement('script');
        s.src = 'kanji-index.js'; s.onload = s.onerror = () => r();
        document.head.appendChild(s);
    }));
}
function kjInfo(ch) {
    const r = typeof KANJI_INDEX !== 'undefined' && KANJI_INDEX[ch];
    if (!r) return { mean: '', read: '' };
    const kun = (r.kun || [])[0] ? r.kun[0].replace(/\.(.+)$/, '($1)').replace(/^-|-$/g, '') : '';
    return { mean: isMn() && r.mn ? r.mn : (r.me || []).slice(0, 2).join(', '), read: (r.on || [])[0] ? r.on[0] + (kun ? ' · ' + kun : '') : kun };
}
const DR_KEY = 'khanjp-origins-draw';
const drLoad = () => { try { return drNorm(JSON.parse(localStorage.getItem(DR_KEY) || '{}')); } catch (e) { return {}; } };
const drSave = d => { try { localStorage.setItem(DR_KEY, JSON.stringify(d)); } catch (e) { /* private mode */ } };
const stars = s => s >= 90 ? '★★★' : s >= 70 ? '★★☆' : s >= 50 ? '★☆☆' : '☆☆☆';
function drMark(ch) { const r = drLoad()[ch]; return !r ? '' : r[0] >= 70 ? ' m-good' : ' m-try'; }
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
    drProgress();
    if (pr.face !== 'kanji') renderWallMarks();
}
function renderWallMarks() {
    $('pr-wall').querySelectorAll('.op-tile').forEach(b => {
        const k = K[+b.dataset.c][+b.dataset.v], ch = k[GI[prWall.face]];
        b.classList.remove('m-good', 'm-try');
        const m = drMark(ch).trim(); if (m) b.classList.add(m);
    });
}
function drProgress() {
    const d = drLoad();
    const hira = [], kata = [];
    K.forEach(col => col.forEach(k => { if (k) { hira.push(k[0]); kata.push(k[1]); } }));
    const row = (face, chars) => {
        const good = chars.filter(c => d[c] && d[c][0] >= 70).length, tried = chars.filter(c => d[c]).length;
        const avg = tried ? Math.round(chars.filter(c => d[c]).reduce((a, c) => a + d[c][0], 0) / tried) : 0;
        return '<button type="button" class="op-prog p-' + face + '" data-face="' + face + '" aria-pressed="' + (pr.face === face) + '"><span class="op-prog-h"><b>' + O('seg.' + face) +
            '</b><span>' + good + ' / ' + chars.length + '</span></span>' +
            '<span class="op-meter"><i style="width:' + (good / chars.length * 100) + '%"></i></span><small>' + (tried ? OF('draw.tried', { n: tried, a: avg }) : O('type.none')) + '</small></button>';
    };
    $('pr-progress').innerHTML = row('hira', hira) + row('kata', kata) + row('kanji', [...KJ_LIST]) + '<p class="op-prog-note">' + O('draw.note') + '</p>';
    $('pr-progress').querySelectorAll('.op-prog').forEach(b => b.addEventListener('click', () => setDrawFace(b.dataset.face)));
}
function setDrawFace(face) {
    pr.face = face;
    $('pr-face').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.face === face)));
    $('pr-wall').hidden = face === 'kanji'; $('pr-kgrid').hidden = face !== 'kanji';
    if (face === 'kanji') { buildKgrid(); loadKanji().then(buildKgrid); drawPractice(); }
    else { prWall.face = face; renderWall(prWall); renderWallMarks(); }
    drProgress();
}
function buildKgrid() {
    $('pr-kgrid').innerHTML = KJ_GROUPS.map((chs, i) => '<div class="op-kg"><h4>' + O('kg.' + i) + '</h4><div>' + [...chs].map(c =>
        '<button type="button" class="op-ktile' + drMark(c) + '" data-k="' + c + '" lang="ja" aria-pressed="' + (c === pr.kanji) + '" aria-label="' + (c + ' ' + kjInfo(c).mean).trim() + '">' +
        c + '</button>').join('') + '</div></div>').join('');
    $('pr-kgrid').querySelectorAll('.op-ktile').forEach(b => b.addEventListener('click', () => {
        pr.kanji = b.dataset.k;
        $('pr-kgrid').querySelectorAll('.op-ktile').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        drawPractice(); closePick();
    }));
}

// ------------------------------------------------------------------ views
const VIEWS = ['theory', 'history', 'practice'];
const curView = () => (document.querySelector('.op-view:not([hidden])') || { dataset: { view: 'theory' } }).dataset.view;
// The switcher is stuck under the masthead once you scroll past its sentinel. The masthead is 64px, 56px on a phone.
const mast = () => Math.round(document.querySelector('.site-header-wrap').getBoundingClientRect().height) || 64;
function goTo(el) {
    const nav = $('op-views'); nav.classList.add('is-stuck');
    const y = el.getBoundingClientRect().top + scrollY - mast() - nav.offsetHeight - 16;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
}
function watchStuck() {
    const nav = $('op-views'), s = $('op-views-sentinel');
    const m = mast();
    new IntersectionObserver(([e]) => nav.classList.toggle('is-stuck', !e.isIntersecting && e.boundingClientRect.top < m),
        { rootMargin: `-${m}px 0px 0px 0px` }).observe(s);
}
function setView(name, scrollTo) {
    if (!VIEWS.includes(name)) name = 'theory';
    document.querySelectorAll('.op-view').forEach(v => { const on = v.dataset.view === name; v.hidden = !on; if (on) { v.classList.remove('op-enter'); void v.offsetWidth; v.classList.add('op-enter'); } });
    document.querySelectorAll('#op-views [role=tab]').forEach(b => { const on = b.dataset.view === name; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
    if (name !== 'history') stopPlay();
    if (name !== 'practice' && ty.run) tyStop(false);
    paintMini(VIEW_KEY[name]);
    if (name === 'theory') layoutScripts();
    if (name === 'practice') sizeCanvas();
    if (scrollTo) goTo(document.querySelector(scrollTo));
    else { const y = $('op-views-sentinel').getBoundingClientRect().top + scrollY - mast(); if (scrollY > y) window.scrollTo({ top: y, behavior: 'smooth' }); }
}

// ------------------------------------------------------------------ 4 · why
const WHY_MARK = ['注', '千', '外', 'ア'];
function renderWhy() {
    const n = state.why;
    $('op-chain').innerHTML = '<div class="op-chain-fill" style="width:calc((100% - 64px) * ' + n / 3 + ')"></div>' +
        WHY_MARK.map((g, i) => '<button type="button" class="op-node' + (i <= n ? ' done' : '') + '" data-i="' + i + '" aria-current="' + (i === n) +
            '" aria-label="' + strip(t('origins.why' + (i + 1) + '.h')) + '" lang="ja">' + g + '</button>').join('');
    $('op-chain').querySelectorAll('.op-node').forEach(b => b.addEventListener('click', () => { state.why = +b.dataset.i; renderWhy(); }));
    const vis = [
        '<div class="op-sutra" lang="ja">' + [['妙', 'ミョウ'], ['法', 'ホウ'], ['蓮', 'レン'], ['華', 'ゲ'], ['経', 'キョウ']].map(([c, r], i) =>
            '<ruby>' + c + '<rt style="animation-delay:' + (300 + i * 180) + 'ms">' + r + '</rt></ruby>').join('') + '</div>',
        '<div class="op-span"><div><span>800</span><span>1868</span></div><i></i><p>' + O('why.vis2') + '</p></div>',
        '<div class="op-fly" lang="ja"><span>コンピューター</span><span style="animation-delay:.16s">テレビ</span><span style="animation-delay:.32s">ハンバーガー</span></div>',
        '<div class="op-italic"><span class="jp" lang="ja">ドキドキ</span><em>' + O('why.vis4') + '</em></div>',
    ][n];
    $('op-why-vis').innerHTML = vis;
    $('op-why-text').innerHTML = '<span>' + (n + 1) + ' / 4</span><h3>' + t('origins.why' + (n + 1) + '.h') + '</h3><p>' + t('origins.why' + (n + 1) + '.p') + '</p>';
    $('op-why-text').style.animation = 'none'; void $('op-why-text').offsetWidth; $('op-why-text').style.animation = '';
    $('op-verdict').hidden = n !== 3;
    $('op-why-next').textContent = O(n < 3 ? 'why.next' : 'why.again');
}

// ------------------------------------------------------------------ wiring, once
function wire() {
    $('op-mode').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { state.mode = b.dataset.mode; layoutScripts(); }));
    new ResizeObserver(() => layoutScripts()).observe($('op-stage').parentElement);
    thWall = makeWall('th-wall', 'th-face', ['hira', 'kata'], 'hira', theoryDesk);
    hiWall = makeWall('hi-wall', 'hi-face', ['src', 'hira', 'kata'], 'src', historyDesk);
    prWall = makeWall('pr-wall', 'pr-face', ['hira', 'kata'], 'hira', (k, c, v, initial) => { pr.c = c; pr.v = v; pr.face = prWall.face; drawPractice(); if (!initial) closePick(); },
        { small: true, noFace: true, mark: () => renderWallMarks() });
    wireTimeline();
    $('op-why-next').addEventListener('click', () => { state.why = (state.why + 1) % 4; renderWhy(); });
    wireCanvas();
    const pop = $('pr-pop');
    $('pr-pick').addEventListener('click', () => {
        pop.showModal();
        const on = (pr.face === 'kanji' ? $('pr-kgrid') : $('pr-wall')).querySelector('[aria-pressed="true"]');
        if (on) on.focus();
    });
    $('pr-pop-x').addEventListener('click', closePick);
    pop.addEventListener('click', ev => { if (ev.target === pop) closePick(); });  // a click on the backdrop
    wireParts(); wireDeck();
    ['themechange', 'displayprefchange'].forEach(ev => window.addEventListener(ev, () => paintCanvas()));   // canvas colours are resolved, so they must be re-read
    watchStuck();
    document.querySelectorAll('#op-views [role=tab]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
    document.querySelector('#op-views [role=tablist]').addEventListener('keydown', e => {   // the tabs only, not the part index beside them
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const i = VIEWS.indexOf(curView()), n = VIEWS[(Math.max(0, i) + (e.key === 'ArrowRight' ? 1 : 2)) % 3];
        setView(n); $('tab-' + n).focus();
    });
    window.addEventListener('hashchange', () => setView(location.hash.slice(1)));
}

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
function paintProgress() {
    if (!$('ty-side')) return;
    tySide();
    drProgress();
    if (pr.face === 'kanji') buildKgrid(); else renderWallMarks();
    if (!pr.strokes.length) paintResults();
}

// ------------------------------------------------------------------ drawing, again on every language change
function render() {
    document.querySelectorAll('[data-strip-num]').forEach(h => { h.textContent = t(h.dataset.stripNum).replace(/^\d+\s*·\s*/, ''); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
    buildScripts();
    paintWall(thWall); paintWall(hiWall);
    renderTimeline();
    renderWhy();
    buildRules();
    renderParts();
    renderDeck();
    buildTree();
    buildGuide();
    buildTyping();
    $('pr-face').innerHTML = segHtml();
    $('pr-face').querySelectorAll('button').forEach(b => b.addEventListener('click', () => setDrawFace(b.dataset.face)));
    setDrawFace(pr.face);   // the wall or the kanji grid, the progress and the pad
    paintMini(VIEW_KEY[curView()]);
}

wire();
render();
{
    const first = location.hash.slice(1);
    if (VIEWS.includes(first)) setView(first);
    else {
        document.querySelectorAll('.op-view').forEach(v => { v.hidden = v.dataset.view !== 'theory'; });
        document.querySelectorAll('#op-views [role=tab]').forEach(b => { const on = b.dataset.view === 'theory'; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
        paintMini('th');
    }
}
document.addEventListener('sitelangchange', render);
// signing in (or a known session on arrival) merges the two stores; signing out leaves the copy here alone
if (window.onAuthChange) window.onAuthChange(s => { if (s) runSync(); });
// a write still waiting when the tab is hidden goes now, since the tab may not come back
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && syncTimer) { clearTimeout(syncTimer); runSync(); } });
