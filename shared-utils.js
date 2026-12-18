// Small helpers that more than one tool needs, written once.
//
// Before this file each of these lived as a private copy in every script that wanted it:
// escapeHtml in six files, formatTime and shuffleArray in two each, the furigana stripper in two.
// The copies had already drifted -- Word Match's shuffleArray shuffled the array it was handed
// and Grammar Connect's shuffled a copy, under the same name -- which is the kind of difference
// nobody notices until a caller is moved from one page to the other.
//
// Classic script, loaded before auth-shared.js on the pages that use it. These are function
// declarations, so each is a global that the page scripts loaded after it can call by bare name.
// A page script must not declare a function of the same name again: a second declaration
// silently replaces this one for the whole page.

// Text into something safe to put inside element content. NOT sufficient inside an attribute
// value: it leaves quotes alone. Every current caller writes element content, or an attribute
// built from this repo's own data files.
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}

// 125 -> "02:05"
function formatTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

// Fisher-Yates, IN PLACE, and returns the same array so a call can be chained. Word Match
// relies on the in-place half (it shuffles a deck and ignores the return value); pass a copy
// when the original order still matters.
function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Furigana markup down to the written form: <ruby>目<rp>(</rp><rt>め</rt><rp>)</rp></ruby> -> 目.
// <rp> goes first: its content is the fallback parenthesis, which must leave WITH the reading
// rather than stay behind as a stray "()" once <rt> is removed. Any other tag is dropped too.
function stripFurigana(str) {
    return String(str == null ? '' : str)
        .replace(/<rp>[\s\S]*?<\/rp>/gi, '')
        .replace(/<rt>[\s\S]*?<\/rt>/gi, '')
        .replace(/<\/?ruby>/gi, '')
        .replace(/<[^>]*>/g, '')
        .trim();
}

// A READING TYPED IN LATIN OR CYRILLIC LETTERS, AS KANA (2026-12-19). A learner searching for 水
// types mizu, or the Cyrillic this site prints beside kana (мизү). Greedy, longest syllable first;
// anything left over means the text was not a reading, and the answer is null. Long marks (kō) and
// the Russian-style е beside the Mongolian э are accepted. Used by Kana Origins and the dictionary.
const KANA_SYLLABLES = (() => {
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
function kanaOfTyped(q) {
    const s = q.toLowerCase().replace(/[āâ]/g, 'aa').replace(/[īî]/g, 'ii').replace(/[ūû]/g, 'uu')
        .replace(/[ēê]/g, 'ee').replace(/[ōô]/g, 'ou').replace(/[\s'-]/g, '');
    if (!s || !/^[a-zа-яөүё]+$/.test(s)) return null;
    let out = '';
    for (let i = 0; i < s.length;) {
        let n = 3;
        while (n > 0 && !KANA_SYLLABLES[s.slice(i, i + n)]) n--;
        if (n) { out += KANA_SYLLABLES[s.slice(i, i + n)]; i += n; continue; }
        const c = s[i], nx = s[i + 1];
        if ((c === 'n' || c === 'н') && (!nx || !/[aiueoyаиуэоүяюё]/.test(nx))) { out += 'ん'; i += nx === c && !/[aiueoyаиуэоүяюё]/.test(s[i + 2] || '') ? 2 : 1; continue; }
        if (nx === c && /[bcdfghjkmprstvwzбвгджзклмпрстфхцчш]/.test(c)) { out += 'っ'; i++; continue; }   // kitte, китте
        if (c === 'й' && i > 0) { out += 'い'; i++; continue; }                     // сэнсэй: the い of えい
        return null;
    }
    return out;
}
// A reading still being TYPED: "miz" is み plus a z that has not become a syllable yet. Without
// this, typing mizu letter by letter found 43 kanji, then none, then 3. Returns the kana it may
// begin with (みざ みじ みず みぜ みぞ), or null when the text is complete or not heading for a
// reading at all ("mix": no syllable starts with x). Latin only: a half-typed Cyrillic word is far
// more likely to be Mongolian.
function kanaPrefixesOfTyped(q) {
    const s = String(q).toLowerCase().replace(/[\s'-]/g, '');
    if (!/^[a-z]+$/.test(s) || kanaOfTyped(s) !== null) return null;
    for (let cut = 1; cut <= 2 && cut < s.length; cut++) {
        let head = kanaOfTyped(s.slice(0, -cut)), tail = s.slice(-cut);
        if (!head) continue;
        if (cut === 2 && tail[0] === tail[1] && /[bcdfghjkmprstwz]/.test(tail[0])) { head += 'っ'; tail = tail[1]; }   // gakk: がっ + k
        const next = Object.keys(KANA_SYLLABLES).filter(k => k.length > tail.length && k.startsWith(tail)).map(k => KANA_SYLLABLES[k]);
        if (next.length) return [...new Set(next)].map(k => head + k);
    }
    return null;
}
// One spelling of a reading for comparing: hiragana, a long mark ー written as its vowel, and an
// o-column kana + う as + お, so こう, こお, コー, kou, koo and kō are all one key.
const KANA_VOWEL = (() => {
    const m = {};
    ['あかさたなはまやらわがざだばぱぁゃ', 'いきしちにひみりぎじぢびぴぃ', 'うくすつぬふむゆるぐずづぶぷぅゅ', 'えけせてねへめれげぜでべぺぇ', 'おこそとのほもよろをごぞどぼぽぉょ']
        .forEach((s, j) => [...s].forEach(k => { m[k] = 'あいうえお'[j]; }));
    return m;
})();
function kanaKey(s) {
    let out = '';
    for (const ch of String(s).replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60))) {
        const prev = out[out.length - 1];
        if (ch === 'ー') { out += KANA_VOWEL[prev] || ''; continue; }
        out += ch === 'う' && KANA_VOWEL[prev] === 'お' ? 'お' : ch;
    }
    return out;
}

// EVERY ENTRANCE HAS ITS EXIT, for content a script REPLACES rather than hides (2026-12-12). A
// panel rebuilt with innerHTML used to fade its new contents in while the old ones vanished in a
// single frame. This keeps a copy of `host` as it stood -- inert, hidden from assistive tech, its
// ids stripped so nothing can find it -- laid exactly over the real one, runs `render`, and fades
// the copy out on top while the new contents make their own entrance underneath. The copy is
// appended at the END of the parent so no sibling's :nth-child changes, and nothing in it plays
// its entrance again (.khanjp-ghost in style.css). Skipped under reduced motion, and wherever the
// host is not on screen to be copied.
function ghostSwap(host, render, ms) {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !host || !host.offsetParent || !host.childNodes.length) { render(); return; }
    const g = host.cloneNode(true);
    g.removeAttribute('id');
    g.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    g.classList.add('khanjp-ghost');
    g.setAttribute('aria-hidden', 'true');
    g.inert = true;
    g.style.top = host.offsetTop + 'px';
    g.style.left = host.offsetLeft + 'px';
    g.style.width = host.offsetWidth + 'px';
    g.style.height = host.offsetHeight + 'px';
    const parent = host.parentElement;
    render();
    parent.appendChild(g);
    g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms || 160, easing: 'ease-in', fill: 'forwards' })
        .onfinish = () => g.remove();
}
