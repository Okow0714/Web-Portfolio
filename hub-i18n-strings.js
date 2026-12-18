// Page-specific translation strings for the entrance-hall hub (index.html). Extends
// window.I18N_STRINGS from i18n-strings-shared.js (loaded first) with hub-only keys.
//
// The hub is a sheet of six seals now, so each tool needs two SHORT strings rather than the long
// card copy it used to carry: `.tag`, the one-line stat shown at rest, and `.short`, the
// description that replaces it on hover. A seal is a square roughly 260px across, so neither can
// run long -- the old `.desc` strings were written for a card three times the width and are gone
// along with the cards, as are the search-bar, progress-widget and per-card CTA keys.
//
// Every number below is the real one and will drift if a tool changes: 46 kana and 9 eras in
// origins.html, 60 levels and ~1,500 words in Word Match (the tilde is load-bearing -- the set is
// approximate), 684 kanji on the Phonetics board (phonetics-quiz-data.js), 400 sentences, 72 texts, 3,537 entries in
// MNJP_ENTRIES. Level and text totals are owned by progress-shared.js and checked by
// tests/progress-totals.spec.js; re-grep here when one of them moves.
Object.assign(window.I18N_STRINGS, {
    'a11y.toolsNav': { en: 'Tools', mn: 'Хэрэгслүүд' },
    'hub.tagline': { en: 'Tools for learning Japanese', mn: 'Япон хэл сурах хэрэгсэл' },
    'hub.heroTitle': { en: "Let's make friends with Japanese.", mn: 'Япон хэлтэй найзалцгаая' },
    'hub.heroBody': {
        en: 'Six sections for learning Japanese from the fundamentals.',
        mn: 'Япон хэлийг үндсээс нь сургах зургаан туслах'
    },

    'hub.path.kicker': { en: 'New here?', mn: 'Шинэ хэрэглэгч үү?' },
    'hub.path.name': { en: 'The path from zero to N1', mn: 'Тэгээс N1 хүртэлх зам' },
    'hub.path.desc': { en: 'Six stages, from not knowing a single character to N1 — which tool to open at each one, exactly which levels to do, and how you know you are ready for the next.', mn: 'Нэг ч үсэг танихгүй байхаас N1 хүртэлх зургаан үе шат — үе шат бүрт ямар хэрэгсэл нээх, аль шатыг хийх, дараагийнх руу шилжихэд юу чадсан байвал зохихыг бичсэн.' },
    'hub.path.cta': { en: 'See the path →', mn: 'Замыг үзэх →' },

    'hub.origins.name': { en: 'Kana Origins', mn: 'Кана үсэг' },
    'hub.origins.tag': { en: '46 KANA · 9 ERAS', mn: '46 КАНА · 9 ҮЕ ШАТ' },
    'hub.origins.short': {
        en: 'Start here if Japanese writing still looks like three unrelated alphabets.',
        mn: 'Япон бичиг хоорондоо ямар ч хамааралгүй олон үсэг, ханзны бөөгнөрөл мэт санагдаж байна уу? Тэгвэл эндээс эхэл!'
    },

    'hub.game.name': { en: 'Word Match', mn: 'Үг холбох дасгал' },
    'hub.game.tag': { en: '~1,500 WORDS · 60 LEVELS', mn: '~1500 ҮГ · 60 ШАТ' },
    'hub.game.short': {
        en: 'Twelve cards, six pairs, turned face down. Find them from memory, four hands to a level.',
        mn: 'Хөзрөө эргүүлээд шинэ үгийн мастер бол'
    },

    'hub.phonetics.name': { en: 'Phonetics Family', mn: 'Дуудлагаар цээжлэхүй' },
    'hub.phonetics.tag': { en: '684 KANJI', mn: '684 ХАНЗ' },
    'hub.phonetics.short': {
        en: 'Kanji grouped by the phonetic component they share. Learn one and you can guess the rest.',
        mn: 'Ханзуудыг дуудлагын язгуураар нь бүлэглэчихвэл нэг ханзаар олон ханзыг уншиж сурах болно'
    },

    'hub.grammar.name': { en: 'Grammar Connect', mn: 'Дүрэм нөхцөл' },
    'hub.grammar.tag': { en: '400 SENTENCES', mn: '400 ӨГҮҮЛБЭР' },
    'hub.grammar.short': {
        en: "Swap the sentence's underlined part for another word without changing what it means.",
        mn: 'Япон хэлний өгүүлбэр дэх нөхцөлийн хэрэглээг ойлгох нь'
    },

    'hub.reading.name': { en: 'Dokkai Reader', mn: 'Унших дадлага' },
    'hub.reading.tag': { en: '72 TEXTS', mn: '72 бичвэр' },
    'hub.reading.short': {
        en: 'Read aloud and it follows your voice, highlighting the word you are on.',
        mn: 'Унших дадлага хийж дуудлагаа сайжруулаарай'
    },

    'hub.dictionary.name': { en: 'Mongol-Japan Dictionary', mn: 'Монгол-Япон толь бичиг' },
    'hub.dictionary.tag': { en: '3,537 WORDS', mn: '3537 ҮГ' },
    'hub.dictionary.short': {
        en: 'Search in Mongolian or Japanese and the counterpart comes back. It merges five sources.',
        mn: 'Монгол, ханз, кана, англи, хирагана'
    },

    // The desk (desk.js, 2026-12-17). The Mongolian of every desk.* key is a DRAFT BY CLAUDE,
    // open to the owner's rewrite, except where it repeats a string the site already has:
    // desk.levels / desk.texts / desk.times / desk.weak are the dashboard's own wording,
    // desk.recent the dictionary's and desk.skipped the reader's.
    'desk.customize': { en: 'Customize', mn: 'Тохируулах' },
    'desk.add': { en: 'Add a block', mn: 'Хэсэг нэмэх' },
    'desk.none': { en: 'Every block is already on your desk.', mn: 'Бүх хэсэг аль хэдийн байрлалдаа байна.' },
    'desk.help': {
        en: 'Drag a block by its dotted handle, or use the arrow keys on it. Pull the bottom-right corner to resize, or use the arrow keys on it.',
        mn: 'Хэсгийг цэгтэй бариулаас нь чирж, эсвэл сум товчоор зөөнө. Баруун доод булангаас нь татаж, эсвэл сум товчоор хэмжээг нь өөрчилнө.'
    },
    'desk.size': { en: '{c} wide, {r} tall', mn: 'өргөн {c}, өндөр {r}' },
    'desk.progress': { en: 'Your progress', mn: 'Таны явц' },
    'desk.levels': { en: '{done} / {total} levels', mn: '{done} / {total} шат' },
    'desk.texts': { en: '{done} / {total} texts', mn: '{done} / {total} текст' },
    'desk.unavailable': { en: 'Progress could not be loaded just now.', mn: 'Явцыг одоогоор ачаалж чадсангүй.' },
    'desk.recent': { en: 'Recent searches', mn: 'Сүүлд хайсан' },
    'desk.recentEmpty': { en: 'Words you search for in the dictionary appear here.', mn: 'Толь бичгээс хайсан үгс тань энд гарна.' },
    'desk.skipped': { en: 'Skipped Words', mn: 'Алгассан үгс' },
    'desk.skippedEmpty': { en: 'Words you skip while reading aloud appear here.', mn: 'Чанга уншихдаа алгассан үгс тань энд гарна.' },
    'desk.weak': { en: 'Grammar you keep missing', mn: 'Байнга алддаг дүрмүүд' },
    'desk.weakEmpty': { en: 'Appears after your first rounds of Grammar Connect.', mn: 'Дүрэм холбох дасгалын эхний тойргуудын дараа энд гарна.' },
    'desk.needLogin': { en: 'Log in to keep this list across visits.', mn: 'Энэ жагсаалтыг хадгалахын тулд нэвтэрнэ үү.' },
    'desk.times': { en: 'missed {n}×', mn: '{n} удаа алдсан' },
});
