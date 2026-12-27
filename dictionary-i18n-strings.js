// Dictionary (dictionary.html)-specific translation strings. Extends window.I18N_STRINGS, which
// i18n-strings-shared.js must have already created (loaded first in dictionary.html). Covers
// both tabs: the primary Mongol<->Japan lookup (dict.mnjp*) and the original Kango<->Wago
// dictionary (dict.kango/dict.wago/dict.pos*), now nested as the page's second tab.
Object.assign(window.I18N_STRINGS, {
    // Cross-tool badges on the МН-ЯП rows. The tool names themselves come from the shared
    // nav.* keys, so they stay in step with the masthead.
    'xlink.level': { en: 'Level {n}', mn: '{n}-р шат' },
    'xlink.familyKanji': { en: '{n} kanji', mn: '{n} ханз' },
    // A tooltip, because the chip itself is just "N5" -- the code is the same in both
    // languages and needs no translation, but what it measures does.
    // The picked word's panel, named while the side column is arranged (modules.js). Draft by Claude.
    'mod.dict.detail': { en: 'Picked word', mn: 'Сонгосон үг' },
    'mod.dict.stars': { en: 'Section buttons', mn: 'Хэсгийн товчнууд' },
    'dict.recentTitle': { en: 'Recent searches', mn: 'Сүүлд хайсан' },
    'dict.recentClear': { en: 'Clear', mn: 'Цэвэрлэх' },
    'a11y.dictSections': { en: 'Dictionary section', mn: 'Толь бичгийн хэсэг' },
    'a11y.filterPos': { en: 'Filter by part of speech', mn: 'Үгсийн аймгаар шүүх' },
    'a11y.filterLevel': { en: 'Filter by JLPT level', mn: 'JLPT түвшнээр шүүх' },
    'a11y.searchBtn': { en: 'Search', mn: 'Хайх' },
    'xlink.jlptLevel': { en: 'JLPT level {lv}', mn: 'JLPT {lv} түвшин' },
    'xlink.readerWhere': { en: '{track} · level {n}', mn: '{track} · {n}-р шат' },
    // Short track names, matching the wording reading.html's own level select uses.
    'xlink.trackBasic': { en: 'Basic', mn: 'Суурь' },
    'xlink.trackMiddle': { en: 'Intermediate', mn: 'Ахисан' },
    'xlink.trackAdvanced': { en: 'Advanced', mn: 'Дээд' },

    'dict.mnjpSearchPlaceholder': { en: 'Search by Mongolian, kanji, kana, romaji or English…', mn: 'Монгол, ханз, кана, латин үсэг, англи үгээр хайх…' },
    'dict.mnjpTruncated': { en: '{shown} of {total} shown — refine your search', mn: '{total}-с {shown} харуулж байна — хайлтаа тодруулна уу' },
    'dict.searchPlaceholder': { en: 'Search by kanji, kana, romaji or English…', mn: 'Ханз, кана, латин үсэг, англи үгээр хайх…' },
    'dict.idle': { en: 'Type a word to search — Mongolian, Japanese, kana or kanji.', mn: 'Хайх үгээ бичнэ үү — монгол, япон, кана, ханзаар...' },
    'dict.idleKango': { en: 'Type a word, or pick a group below.', mn: 'Хайх үгээ бичих эсвэл доорх бүлгээс сонгоно уу.' },
    'dict.wordCount': { en: '{n} words', mn: '{n} үг' },
    'dict.noMatches': { en: 'No entries match your search.', mn: 'Таны хайлттай тохирох үг олдсонгүй.' },
    'dict.loadingWakan': { en: 'Loading…', mn: 'Ачааллаж байна…' },
    'dict.kango': { en: 'Kango', mn: 'Канго' },
    'dict.wago': { en: 'Wago', mn: 'Ваго' },
    'dict.posAll': { en: 'All', mn: 'Бүгд' },
    'dict.posVerb': { en: 'Verbs', mn: 'Үйл үг' },
    'dict.posNoun': { en: 'Nouns', mn: 'Нэр үг' },
    'dict.posAdjective': { en: 'Adjectives', mn: 'Тэмдэг нэр' },
    'dict.posHonorific': { en: 'Has honorific form', mn: 'Хүндэтгэлийн хэлбэртэй' },

    // MN<->JP tab: source-tag labels (which of the three merged sources confirms this word),
    // and the cross-link over to a word's Kango<->Wago partner when it has one.
    'dict.sourceGamewords': { en: 'Word Match', mn: 'Үг холбох дасгал' },
    'dict.sourceBridge': { en: 'Bridge review', mn: 'Гүүр толь бичиг' },
    'dict.sourceKangowago': { en: 'Kango ⇄ Wago', mn: 'Канго ⇄ Ваго' },
    'dict.sourceCore': { en: 'Core N5', mn: 'N5 үндсэн' },
    // Modern everyday vocabulary the JLPT word lists do not carry -- phone, shop, office.
    'dict.sourceEveryday': { en: 'Everyday', mn: 'Өдөр тутмын' },
    'dict.alsoInKangowago': { en: 'Also in Kango ⇄ Wago, paired with {word}', mn: 'Канго ⇄ Ваго-д {word}-тай хослон орсон байдаг' },
    'dict.phoneticFamily': { en: 'Phonetic family', mn: 'Дуудлагын бүлэг' },

    // The detail panel beside the list. The page has no display title any more -- the h1 is
    // this, naming what the field under it does.
    'dict.lookup': { en: 'Look up a word', mn: 'Үг хайх' },
    // Claude draft (2026-12-27): the phone's way from a word's panel back up to its row.
    'dict.backToList': { en: '↑ Back to the list', mn: '↑ Жагсаалт руу буцах' },
    'dict.detailPrompt': {
        en: 'Pick a word from the list and its readings, the characters it is written with and its example sentence appear here.',
        mn: 'Жагсаалтаас үг сонгоход түүний дуудлага, бичигддэг ханзууд, жишээ өгүүлбэр нь энд гарч ирнэ.'
    },
    // "{n} kanji in this word" -- the label over the breakdown. It names the count because a
    // one-kanji word and a four-kanji word look very different in that space.
    'dict.kanjiIn': { en: 'Written with {n} kanji', mn: '{n} ханзаар бичигдэнэ' },
    // Not 'он' / 'кун': 'он' on its own is the Mongolian word for "year", and set in small
    // uppercase beside a kanji it reads as one. The full transliteration is unambiguous.
    'dict.onyomi': { en: 'on', mn: 'онёми' },
    'dict.kunyomi': { en: 'kun', mn: 'кунёми' },
    'dict.strokes': { en: '{n} strokes', mn: '{n} зураас' },
    'dict.kanjiFamily': { en: '{c} family', mn: '{c} бүлэг' },
    // Stroke order (2026-11-29). Claude's drafts, open to the owner's rewrite -- not owner copy.
    // 'зураас' follows dict.strokes above; the Mongolian is unreviewed.
    'dict.strokeOrder': { en: 'stroke order', mn: 'зураасны дараалал' },
    'dict.strokeAlt': { en: '{c} drawn stroke by stroke', mn: '{c} ханзыг зураас зураасаар нь зурж байна' },
    'dict.strokeDrawAgain': { en: 'Draw again', mn: 'Дахин зурах' },
    'dict.strokeSpeed': { en: 'Speed', mn: 'Хурд' },
    'dict.strokeSlow': { en: 'Slow', mn: 'Удаан' },
    'dict.strokeNormal': { en: 'Normal', mn: 'Хэвийн' },
    'dict.strokeFast': { en: 'Fast', mn: 'Хурдан' },
    'dict.strokeNumbers': { en: 'Stroke numbers', mn: 'Зураасны дугаар' },
    'dict.strokeCount': { en: '{n} / {t} strokes', mn: '{n} / {t} зураас' },
    'dict.strokeShared': { en: 'Green is the {c} part it shares with its family.', mn: 'Ногоон хэсэг нь бүлгийн бусад ханзтай нийтлэг {c}.' },
    'dict.strokeSharedRoot': { en: 'All green: {c} is itself the part its family shares.', mn: 'Бүхэлдээ ногоон: {c} өөрөө бүлгийн нийтлэг хэсэг юм.' },
    // Meanings (mnjp-senses.js, 2026-12-20). Claude's drafts, open to the owner's rewrite.
    'dict.meanings': { en: 'Meanings', mn: 'Утга' },
    'dict.pos.n': { en: 'noun', mn: 'нэр үг' },
    'dict.pos.v': { en: 'verb', mn: 'үйл үг' },
    'dict.pos.vt': { en: 'transitive verb', mn: 'тусах үйл үг' },
    'dict.pos.vi': { en: 'intransitive verb', mn: 'эс тусах үйл үг' },
    'dict.pos.adji': { en: 'い adjective', mn: 'い тэмдэг нэр' },
    'dict.pos.adjna': { en: 'な adjective', mn: 'な тэмдэг нэр' },
    'dict.pos.adjn': { en: 'modifier', mn: 'тодотгол үг' },
    'dict.pos.adv': { en: 'adverb', mn: 'дайвар үг' },
    'dict.pos.pn': { en: 'pronoun', mn: 'төлөөний үг' },
    'dict.pos.num': { en: 'number', mn: 'тооны нэр' },
    'dict.pos.ctr': { en: 'counter', mn: 'тоолох үг' },
    'dict.pos.suf': { en: 'suffix', mn: 'дагавар' },
    'dict.pos.pref': { en: 'prefix', mn: 'угтвар' },
    'dict.pos.conj': { en: 'conjunction', mn: 'холбоос үг' },
    'dict.pos.int': { en: 'interjection', mn: 'аялга үг' },
    'dict.pos.prt': { en: 'particle', mn: 'туслах үг' },
    'dict.pos.aux': { en: 'auxiliary', mn: 'туслах үйл үг' },
    'dict.pos.exp': { en: 'expression', mn: 'хэлц' },
    'dict.use.col': { en: 'colloquial', mn: 'ярианы' },
    'dict.use.hon': { en: 'respectful', mn: 'хүндэтгэлийн' },
    'dict.use.hum': { en: 'humble', mn: 'даруу' },
    'dict.use.pol': { en: 'polite', mn: 'эелдэг' },
    'dict.use.onmim': { en: 'sound or manner word', mn: 'дуурайх үг' },
    'dict.use.abbr': { en: 'short form', mn: 'товчлол' },
    'dict.use.fam': { en: 'familiar', mn: 'дотно хүмүүсийн' },
    'dict.use.euph': { en: 'euphemism', mn: 'зөөлөн хэлц' },
    'dict.use.comp': { en: 'computing', mn: 'компьютер' },
    'dict.use.ling': { en: 'grammar', mn: 'хэл зүй' },
    'dict.use.food': { en: 'food', mn: 'хоол' },
    'dict.use.math': { en: 'maths', mn: 'математик' },
    'dict.use.phys': { en: 'physics', mn: 'физик' },
    'dict.use.chem': { en: 'chemistry', mn: 'хими' },
    'dict.use.med': { en: 'medicine', mn: 'анагаах ухаан' },
    'dict.use.anat': { en: 'anatomy', mn: 'анатоми' },
    'dict.use.biol': { en: 'biology', mn: 'биологи' },
    'dict.use.astron': { en: 'astronomy', mn: 'одон орон' },
    'dict.use.law': { en: 'law', mn: 'хууль зүй' },
    'dict.use.econ': { en: 'economics', mn: 'эдийн засаг' },
    'dict.use.buddh': { en: 'Buddhism', mn: 'буддын шашин' },
    'dict.use.christ': { en: 'Christianity', mn: 'христийн шашин' },
    'dict.use.shinto': { en: 'Shinto', mn: 'синто' },
    'dict.use.music': { en: 'music', mn: 'хөгжим' },
    'dict.use.sport': { en: 'sport', mn: 'спорт' },
    // Verb forms (verb-forms.js, 2026-12-20). Claude's drafts, open to the owner's rewrite. The
    // Mongolian leans on the suffix that does the same job, as the grammar tab does.
    'dict.forms': { en: 'Verb forms', mn: 'Үйл үгийн хэлбэрүүд' },
    'dict.formsOf': { en: 'Forms of {w}', mn: '{w}: үйл үгийн хэлбэрүүд' },
    'dict.vGroup1': { en: 'Group 1', mn: '1-р бүлэг' },
    'dict.vGroup2': { en: 'Group 2', mn: '2-р бүлэг' },
    'dict.vGroup3': { en: 'Group 3, irregular', mn: '3-р бүлэг, дүрмийн бус' },
    'dict.vForm': { en: 'Form', mn: 'Хэлбэр' },
    'dict.vYes': { en: 'Affirmative', mn: 'Батлах' },
    'dict.vNo': { en: 'Negative', mn: 'Үгүйсгэх' },
    'dict.vMore': { en: 'More forms', mn: 'Бусад хэлбэр' },
    'dict.v.plain': { en: 'Present', mn: 'Одоо, ирээдүй цаг' },
    'dict.v.past': { en: 'Past', mn: 'Өнгөрсөн цаг' },
    'dict.v.polite': { en: 'Polite present', mn: 'Эелдэг, одоо цаг' },
    'dict.v.politePast': { en: 'Polite past', mn: 'Эелдэг, өнгөрсөн цаг' },
    'dict.v.te': { en: 'Connecting', mn: 'Холбох (-ж, -аад)' },
    'dict.v.tai': { en: 'Want to', mn: 'Хүсэх (-маар)' },
    'dict.v.potential': { en: 'Can do', mn: 'Чадах' },
    'dict.v.passive': { en: 'Passive', mn: 'Үйлдэгдэх (-гд-)' },
    'dict.v.causative': { en: 'Make or let do', mn: 'Үйлдүүлэх (-уул-)' },
    'dict.v.causativePassive': { en: 'Be made to do', mn: 'Албадуулж хийх' },
    'dict.v.volitional': { en: "Let's, I'll", mn: 'Уриалах (-я, -ё)' },
    'dict.v.politeVolitional': { en: "Let's, polite", mn: 'Эелдгээр уриалах' },
    'dict.v.imperative': { en: "Command, don't", mn: 'Тушаах, хориглох' },
    'dict.v.ba': { en: 'If (general)', mn: 'Хэрэв (-вал)' },
    'dict.v.tara': { en: 'If, when', mn: 'Хэрэв, -хаар' },
    'dict.example': { en: 'Example', mn: 'Жишээ' },
    'dict.source': { en: 'Source', mn: 'Эх сурвалж' },

    // ---------------------------------------------------------------------
    // The grammar tab (grammar-index.js)
    //
    // The tab label is translated, unlike the other two: "Монгол ⇄ 日本語" and "漢語 ⇄ 和語" are
    // both naming a PAIRING, and the scripts themselves say which pairing. Grammar is not a
    // pairing of two things, so there is nothing for a script label to say.
    // ---------------------------------------------------------------------
    'dict.tabGrammar': { en: 'Grammar', mn: 'Дүрэм' },
    // Claude drafts (2026-12-13), open to the owner's rewrite.
    'dict.pickSection': { en: 'Choose a section', mn: 'Хэсгээ сонгоно уу' },
    'dict.allSections': { en: 'All sections', mn: 'Бүх хэсэг' },
    'dict.grammarSearchPlaceholder': {
        en: 'Search a point, its meaning, or an example…',
        mn: 'Дүрэм, утга, эсвэл жишээгээр хайх…'
    },
    // Both the search and the level chips list, so the idle line offers both ways in.
    'dict.grammarIdle': {
        en: 'Type a grammar point, or pick a level above.',
        mn: 'Дүрмээ бичих эсвэл дээрээс түвшин сонгоно уу.'
    },
    'dict.grammarDetailPrompt': {
        en: 'Pick a point from the list and its meaning, its example sentences and the points it is easily confused with appear here.',
        mn: 'Жагсаалтаас дүрэм сонгоход утга, жишээ өгүүлбэр, андуурч таардаг дүрмүүд нь энд гарч ирнэ.'
    },
    'dict.grammarCount': { en: '{n} points', mn: '{n} дүрэм' },
    'dict.loadingGrammar': { en: 'Loading…', mn: 'Ачааллаж байна…' },
    // The explanation's own heading. Not "Утга" alone -- the text says what the point DOES and
    // how it differs from its neighbour, which is more than a meaning.
    'dict.grammarMeaning': { en: 'What it does', mn: 'Юу хийдэг вэ?' },
    'dict.grammarConfused': { en: 'Easily confused with', mn: 'Андуурч таардаг' },
    'dict.grammarExamples': { en: 'Examples', mn: 'Жишээ өгүүлбэр' },
    'dict.grammarPractise': { en: 'Practise in Grammar Connect', mn: 'Дүрэм нөхцөл дасгалаар давтах' },
    // The levels a point can be filed at. A point this repo does not file shows no chip at all,
    // so there is no "unfiled" bucket to name.
    'dict.grammarLevelAll': { en: 'All', mn: 'Бүгд' },
});
