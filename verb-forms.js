// Japanese verb conjugation for the dictionary (2026-12-20). Classic script: verbForms() and
// verbSearchForms() are globals that dictionary.js, a module, calls by name.
//
// verb-index.js says WHICH class each headword is (from JMdict); this file is the rules. They are
// checked against three references by tools/check-verb-forms.js -- rerun it after any change here.
//
// Classes are JMdict's own names, with three additions of this project:
//   vs     a noun that takes する (勉強): the forms are those of 勉強する
//   vs-s5  one-kanji する verbs that have drifted to group 1: 愛する 愛さない 愛せる
//   vs-s   the rest of them, which have not: 察する 察しない 罰せられる
// JMdict files both of the last two as vs-s. The split is by sound: っ or a long vowel before する
// keeps しない (Tanomura 2001, National Institute for Japanese Language and Linguistics).

const VERB_GROUP = { 'v1': 2, 'v1-s': 2, 'vk': 3, 'vs': 3, 'vs-i': 3, 'vs-s': 3, 'vs-s5': 3, 'vz': 3 };   // anything else is 1

const VERB_GODAN = {     // ending: a, i, e, o rows, then the sound-changed て and た
    'う': ['わ', 'い', 'え', 'お', 'って', 'った'], 'く': ['か', 'き', 'け', 'こ', 'いて', 'いた'],
    'ぐ': ['が', 'ぎ', 'げ', 'ご', 'いで', 'いだ'], 'す': ['さ', 'し', 'せ', 'そ', 'して', 'した'],
    'つ': ['た', 'ち', 'て', 'と', 'って', 'った'], 'ぬ': ['な', 'に', 'ね', 'の', 'んで', 'んだ'],
    'ぶ': ['ば', 'び', 'べ', 'ぼ', 'んで', 'んだ'], 'む': ['ま', 'み', 'め', 'も', 'んで', 'んだ'],
    'る': ['ら', 'り', 'れ', 'ろ', 'って', 'った'],
};

// The parts every form is built from, as kana that follow the stem. `cut` is how many characters
// of the headword the stem leaves off. A missing part is a form the verb does not have.
function verbParts(cls, reading) {
    const ichidan = { cut: 1, dic: 'る', nai: '', masu: '', te: 'て', ta: 'た', ba: 'れば', pot: 'られる', pas: ['られる'], cau: 'させる', cp: ['させられる'], vol: ['よう'], imp: ['ろ'] };
    if (cls === 'v1') return ichidan;
    if (cls === 'v1-s') return { ...ichidan, imp: [''] };                         // くれ, not くれろ
    const suru = { cut: 2, dic: 'する', nai: 'し', masu: 'し', te: 'して', ta: 'した', ba: 'すれば', pot: 'できる', pas: ['される'], cau: 'させる', cp: ['させられる'], vol: ['しよう'], imp: ['しろ', 'せよ'] };
    if (cls === 'vs') return { ...suru, cut: 0 };
    if (cls === 'vs-i') return suru;
    if (cls === 'vs-s5') return { ...suru, nai: 'さ', pot: 'せる', vol: ['そう', 'しよう'], imp: ['せよ', 'せ'] };
    if (cls === 'vs-s') return { ...suru, pot: null, pas: ['せられる', 'される'] };
    if (cls === 'vz') return { cut: 2, dic: 'ずる', nai: 'じ', masu: 'じ', te: 'じて', ta: 'じた', ba: 'ずれば', pot: 'じられる', pas: ['じられる'], cau: 'じさせる', cp: ['じさせられる'], vol: ['じよう'], imp: ['じろ', 'ぜよ'] };
    const end = reading.slice(-1), g = VERB_GODAN[end];
    if (!g) return null;
    const [a, i, e, o, te, ta] = g;
    const p = {
        cut: 1, dic: end, nai: a, masu: i, te, ta, ba: e + 'ば', pot: e + 'る', pas: [a + 'れる'], cau: a + 'せる',
        cp: end === 'す' ? [a + 'せられる'] : [a + 'せられる', a + 'される'], vol: [o + 'う'], imp: [e],
    };
    if (cls === 'v5k-s') return { ...p, te: 'って', ta: 'った' };                  // 行って
    if (cls === 'v5u-s') return { ...p, te: 'うて', ta: 'うた' };                  // 問うて
    if (cls === 'v5aru') return { ...p, masu: 'い', imp: ['い'], pot: null, pas: [], cau: null, cp: [], noTai: true };   // ください
    if (cls === 'v5r-i') return { ...p, nai: null, pot: null, pas: [], cau: null, cp: [], noTai: true };              // ある, whose negative is ない
    return p;
}

// Every form as { k, yes: [{t, r}], no: [{t, r}] }: t as written, r in kana. `bare` verbs (分かる
// できる 見える, and 書ける-type words) already mean "can" or have no will in them, so the voices
// and たい are left out rather than printed as words nobody says.
function verbForms(text, reading, cls, bare) {
    if (cls === 'vs-i' && text.endsWith('為る')) text = text.slice(0, -2) + 'する';
    let word;                                  // kana after the stem -> the written form and its reading
    let p = verbParts(cls, reading);
    if (cls === 'vk') {
        // 来る: one written stem, three sounds, so every part carries its own first kana
        p = { dic: 'くる', nai: 'こ', masu: 'き', te: 'きて', ta: 'きた', ba: 'くれば', pot: 'こられる', pas: ['こられる'], cau: 'こさせる', cp: ['こさせられる'], vol: ['こよう'], imp: ['こい'] };
        const ts = text.slice(0, -2), rs = reading.slice(0, -2), kanji = text.slice(-2, -1) === '来';
        word = k => ({ t: ts + (kanji ? '来' + k.slice(1) : k), r: rs + k });
    } else {
        if (!p) return null;
        const ts = p.cut ? text.slice(0, -p.cut) : text, rs = p.cut ? reading.slice(0, -p.cut) : reading;
        word = k => ({ t: ts + k, r: rs + k });
    }
    const rows = [];
    const add = (k, yes, no) => { if (yes.length) rows.push({ k, yes, no: no || [] }); };
    const W = list => list.map(word);
    const aru = p.nai === null;
    const nai = tail => aru ? { t: text.slice(0, -2) + tail, r: reading.slice(0, -2) + tail } : word(p.nai + tail);
    const voice = (k, list) => add(k, W(list), W(list.map(x => x.slice(0, -1) + 'ない')));

    add('plain', W([p.dic]), [nai('ない')]);
    add('past', W([p.ta]), [nai('なかった')]);
    add('polite', W([p.masu + 'ます']), W([p.masu + 'ません']));
    add('politePast', W([p.masu + 'ました']), W([p.masu + 'ませんでした']));
    add('te', W([p.te]), aru ? [nai('なくて')] : [nai('なくて'), nai('ないで')]);
    if (!bare && !p.noTai) add('tai', W([p.masu + 'たい']), W([p.masu + 'たくない']));
    if (!bare) {
        // 小便をする -> 小便ができる: what is done becomes the subject of できる
        const pot = p.pot ? W([p.pot]) : [];
        if (cls === 'vs-i' && /をする$/.test(reading)) pot.forEach(f => { f.t = f.t.replace(/をできる$/, 'ができる'); f.r = f.r.replace(/をできる$/, 'ができる'); });
        add('potential', pot, pot.map(f => ({ t: f.t.slice(0, -1) + 'ない', r: f.r.slice(0, -1) + 'ない' })));
        voice('passive', p.pas);
        voice('causative', p.cau ? [p.cau] : []);
        voice('causativePassive', p.cp);
    }
    add('volitional', W(p.vol));
    add('politeVolitional', W([p.masu + 'ましょう']));
    add('imperative', W(p.imp), W([p.dic + 'な']));
    add('ba', W([p.ba]), [nai('なければ')]);
    add('tara', W([p.ta + 'ら']), [nai('なかったら')]);
    return rows;
}

// Everything a reader might paste in from a text: the table's own forms, plus the common things
// built on them (食べている, 食べられました, 食べたかった) that the table does not print.
function verbSearchForms(rows) {
    const out = [];
    const more = (f, cut, tails) => tails.forEach(x => out.push({ t: f.t.slice(0, f.t.length - cut) + x, r: f.r.slice(0, f.r.length - cut) + x }));
    rows.forEach(row => {
        out.push(...row.yes, ...row.no);
        if (row.k === 'te') more(row.yes[0], 0, ['いる', 'いない', 'います', 'いません', 'いた', 'いました', 'いて', 'ください']);
        if (row.k === 'tai') more(row.yes[0], 1, ['いです', 'かった', 'かったです', 'くて', 'くなかった', 'くありません']);
        if (/^(potential|passive|causative)/.test(row.k)) row.yes.forEach(f => more(f, 1, ['ます', 'ません', 'た', 'ました', 'て', 'なかった', 'ている', 'ていた', 'ています']));
    });
    return out;
}
