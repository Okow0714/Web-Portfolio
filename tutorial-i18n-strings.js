// Strings for the first-visit page tours (tutorial.js). Extends window.I18N_STRINGS, which
// i18n-strings-shared.js must have created first.
//
// One key per coach mark. Each one is read while the thing it describes is lit up on screen,
// so they are written to name what is highlighted rather than to introduce it -- "this row",
// "this number" -- and kept to a sentence or two, because a tooltip beside a control is not
// the place for the full rules.
Object.assign(window.I18N_STRINGS, {

    'tour.stepOf': { en: 'Step {n} of {total}', mn: '{n}/{total}' },
    'tour.next': { en: 'Next', mn: 'Цааш' },
    'tour.skip': { en: 'Skip', mn: 'Алгасах' },
    'tour.close': { en: 'Done', mn: 'Ойлголоо' },
    'tour.help': { en: 'How this works', mn: 'Хэрхэн ажилладаг вэ?' },

    // --- the notation key, shown once for the whole site ----------------------
    'tour.key.furigana': { en: 'The small letters above a kanji (<b>furigana</b>) show how it is read.', mn: 'Ханзны дээр байгаа жижиг үсгүүдээр (<b>фуригана</b>) дуудлагыг заав.' },
    'tour.key.jlpt': { en: 'JLPT levels N5 to N1, told apart by colour.', mn: 'JLPT N5-N1 хүртэлх түвшнийг өнгөөр ялган үзүүлэв.' },

    // --- Word Match -----------------------------------------------------------
    'tour.game.tiers': {
        en: 'Five JLPT tiers, twelve levels each. Start at N5 — that is beginner vocabulary.',
        mn: 'JLPT-ийн таван түвшин, тус бүр 12 шаттай. N5-аас эхлээрэй — анхан шатны үгс байгаа.'
    },
    'tour.game.sound': {
        en: 'Music and sound effects. They start on — tap here to mute.',
        mn: 'Хөгжим, дуу чимээ. Асаалттай эхэлдэг — дуугүй болгохыг хүсвэл эндээс дарна уу.'
    },
    'tour.game.board': {
        en: 'Twelve cards, six pairs. Turn one over, then the card you think means the same. Get it wrong and both turn back — so remember where things were.',
        mn: 'Арван хоёр хөзөр, зургаан хос. Нэгийг эргүүлээд, утга нь ижил гэж бодсон хөзрөө дарна. Буруу бол хоёулаа буцаж эргэнэ — тиймээс хаана юу байсныг сайн цээжил.'
    },
    'tour.game.stats': {
        en: 'Clicks are your score, and fewer is better — so is misses. Bonus counts the extra pairs you catch in the five-second rounds.',
        mn: 'Дарсан тоогоор оноо тань тоологдоно: цөөн байх тусам сайн. Алдаа ч мөн адил. Урамшуулал нь таван секундын тойрогт олсон нэмэлт хосуудыг тоолно.'
    },
    'tour.game.start': {
        en: 'The twelve cards stay face up until you press this. Nothing is counted while you are reading them.',
        mn: 'Энэ товчийг дартал арван хоёр хөзөр нүүрээрээ хэвээр байна. Уншиж байх хооронд юу ч тоологдохгүй.'
    },
    'tour.game.hands': {
        en: 'Four hands to a level, six pairs each. These fill in as you clear them.',
        mn: 'Нэг шат дөрвөн багцаас бүрдэх бөгөөд багц бүрт зургаан хос байна. Багцаа цэвэрлэх бүрд эдгээр тэмдэг дүүрнэ.'
    },
    'tour.game.hint': {
        en: 'Stuck? This turns two cards over for a moment, and adds three clicks to your score.',
        mn: 'Санахгүй байна уу? Энэ хоёр хөзрийг хоромхон зуур эргүүлэх бөгөөд оноонд гурван даралт нэмнэ.'
    },

    // --- Dokkai Reader --------------------------------------------------------
    'tour.reading.tracks': {
        en: 'Two tracks. Foundation runs N5 to N3, Advanced N3 to N1 — each level is a set of short passages.',
        mn: 'Хоёр зам байна. «Суурь» нь N5-аас N3, «Ахисан» нь N3-аас N1 хүртэл — шат бүр богино текстүүдээс бүрдэнэ.'
    },
    'tour.reading.mic': {
        en: 'This tool listens to you read, so it needs microphone permission and works best in Chrome or Edge.',
        mn: 'Энэ хэрэгсэл таны уншихыг сонсдог тул микрофоны зөвшөөрөл шаардана, мөн Chrome эсвэл Edge дээр хамгийн сайн ажиллана.'
    },
    'tour.reading.passage': {
        en: 'Read this out loud. The highlight moves to the next word as it hears you, so you never have to press anything mid-sentence.',
        mn: 'Үүнийг чангаар уншина уу. Таны яриаг сонсох тусам тодотгол дараагийн үг рүү шилжих тул өгүүлбэрийн дундуур юу ч дарах шаардлагагүй.'
    },
    'tour.reading.start': {
        en: 'Start and stop listening here. Your pronunciation does not have to be perfect — anything close is accepted.',
        mn: 'Сонсохыг эндээс эхлүүлж, зогсооно. Дуудлага чинь төгс байх албагүй — ойролцоо байвал хүлээж авна.'
    },
    'tour.reading.skip': {
        en: 'Stuck on a word? Skip it. You hear it read aloud, and it goes into the skipped list so you can come back to it.',
        mn: 'Нэг үг дээр гацвал алгасаарай. Тэр үгийг чангаар уншиж сонсгох бөгөөд дараа нь эргэж үзэхэд бэлэн, алгассан үгсийн жагсаалтад орно.'
    },
    'tour.reading.progress': {
        en: 'How far through the passage you are. Finish one and the next opens by itself.',
        mn: 'Текстийн хэдэн хувийг уншсаныг харуулна. Нэгийг дуусгамагц дараагийнх нь өөрөө нээгдэнэ.'
    },

    // --- Phonetics Family -----------------------------------------------------
    'tour.phonetics.picker': {
        en: 'Phonetic components, from commonest to rarest.',
        mn: 'Дуудлагын язгуур түгээмлээс ховор хүртэл эрэмбэлэгдэнэ.'
    },
    'tour.phonetics.core': {
        en: 'The kanji in the middle is the phonetic component.',
        mn: 'Энэхүү голын ханз нь дуудлагын язгуур болно.'
    },
    'tour.phonetics.node': {
        en: 'Each kanji around it is hidden until you tap it. Say the reading to yourself first, then check: the spoke turns solid green if the shape was right about it, and stops short if it was not. The exceptions are worth meeting too.',
        mn: 'Эргэн тойрны ханз бүр дарах хүртэл нуугдмал. Эхлээд дуудлагыг нь дотроо хэлээд дараа нь шалгаарай: хэлбэр нь таарсан бол холбоос бүтэн ногоон болно, таараагүй бол дундуураа тасарна. Таарахгүй тохиолдлуудыг ч мэдэх хэрэгтэй.'
    },
    'tour.phonetics.drill': {
        en: 'If you want to test yourself, pick a deck.',
        mn: 'Өөрийгөө шалгахыг хүсвэл багцаа сонгоорой.'
    },
    'tour.phonetics.info': {
        en: 'Not sure what a phonetic component is? This explains it in a paragraph.',
        mn: 'Дуудлагын язгуур гэж юу болохыг мэдэхгүй байна уу? Энд нэг цогцолбороор тайлбарласан байгаа.'
    },
    'tour.phonetics.readings': {
        en: 'Each kanji shows two kinds of reading. The <b>on\'yomi</b> came from Chinese and is what a phonetic family shares; the <b>kun\'yomi</b> is the native Japanese word the character was matched to, and it does not follow the family at all.',
        mn: 'Ханз бүр хоёр төрлийн уншлагатай. <b>Онёми</b> нь хятадаас гаралтай бөгөөд дуудлагын бүлэг яг үүгээрээ нийтлэг; <b>кунёми</b> нь тэр ханзтай тохируулсан уугуул япон үг бөгөөд бүлгийг огт дагадаггүй.'
    },

    // --- Grammar Connect ------------------------------------------------------
    'tour.grammar.tracks': {
        // The select has been four bands of ten since 2026-10-24; this still named the two
        // tracks underneath them, which is a screen the player never sees.
        en: 'Four bands of ten levels, N4 up to N1. Start wherever you like.',
        mn: 'Арван шаттай дөрвөн багц — N4-өөс N1 хүртэл. Хаанаас ч эхэлж болно.'
    },
    'tour.grammar.levels': {
        en: 'Ten sentences a level.',
        mn: 'Шат тус бүрд 10 өгүүлбэрээс бүрдэнэ.'
    },
    'tour.grammar.sentence': {
        en: 'Replace the underlined part.',
        mn: 'Доогуур зурсан хэсгийг солино уу.'
    },
    'tour.grammar.tiles': {
        en: 'Pick the one answer that keeps the sentence’s meaning unchanged.',
        mn: 'Өгүүлбэрийн утгыг өөрчлөхгүй нэг хариултыг сонгоно уу.'
    },
    'tour.grammar.dots': {
        en: 'Ten sentences to a level.',
        mn: 'Нэг шатанд арван өгүүлбэр байна.'
    },
    'tour.grammar.cleared': {
        en: 'See the answers to earlier questions here.',
        mn: 'Өмнөх асуултын хариуг эндээс харна уу.'
    },
    'tour.grammar.timer': {
        en: 'Two minutes on the clock. Each correct answer adds ten seconds, and each wrong one takes ten away.',
        mn: 'Хоёр минутын хугацаатай. Зөв хариулт бүрд 10 секунд нэмэгдэж, буруу хариулт бүрд 10 секунд хасагдана.'
    },
    'tour.grammar.stats': {
        en: 'Keep track of your progress here.',
        mn: 'Энэ хэсгээс та өөрийн явцаа хянана уу.'
    },
    'tour.grammar.sound': {
        en: 'Music and sound effects for the level. They start on.',
        mn: 'Тухайн шатны хөгжим, дуу чимээ. Асаалттай эхэлдэг.'
    },

    // --- Dictionary -----------------------------------------------------------
    'tour.dict.search': {
        en: 'Type in Mongolian or Japanese — you can search with kanji, kana or romaji.',
        mn: 'Монголоор ч, японоор ч бичиж болно — ханз, кана, латин үсгээр ч хайх боломжтой.'
    },
    'tour.dict.results': {
        en: 'Every result says which source it came from, and about a third carry an example sentence. Tap a word to open it.',
        mn: 'Илэрц бүр дээр аль эх сурвалжаас авсныг нь тэмдэглэсэн, гуравны нэг орчимд нь жишээ өгүүлбэр байгаа. Үг дээр дарж дэлгэнэ үү.'
    },
    'tour.dict.wakan': {
        en: 'Pick this section to see the kango and wago forms of the word you search.',
        mn: 'Энэ хэсгийг сонгон хайх үгийнхээ канго, ваго хэлбэрийг харах боломжтой.'
    },

    'tour.dict.grammar': {
        en: 'The section for looking up grammar points, endings and forms.',
        mn: 'Дүрэм болон нөхцөл, хэлбэрийг хайх хэсэг'
    },

    // --- Dashboard ------------------------------------------------------------
    'tour.dash.profile': {
        en: 'This is what the dashboard calls you. Nobody else sees it, and it does not have to be your real name. Change it here.',
        mn: 'Хянах самбар таныг энэ нэрээр дуудна. Өөр хэн ч үүнийг харахгүй, жинхэнэ нэр байх шаардлагагүй. Эндээс өөрчилж болно.'
    },
    'tour.dash.score': {
        en: 'One score across all the tools, next to the site average. It moves when you clear a level or finish a text.',
        mn: 'Бүх хэрэгслийн нийлбэр оноо, хажууд нь сайтын дундаж. Шат гүйцээх, текст дуусгах бүрд өөрчлөгдөнө.'
    },
    'tour.dash.missed': {
        en: 'Every wrong pair, wrong tile and skipped word is counted here, worst first — along with what you picked instead, which is usually the more useful half.',
        mn: 'Буруу холбосон хос, буруу дарсан хавтан, алгассан үг бүрийг энд тоолж, хамгийн их алдсанаас нь эхлэн харуулна. Оронд нь юу сонгосныг тань ч бас харуулдаг бөгөөд энэ нь ихэвчлэн илүү хэрэгтэй.'
    },

    'tour.dash.tools': {
        en: 'And the same progress broken down per tool, so you can see which one you have been neglecting.',
        mn: 'Мөн ижил явцыг хэрэгсэл тус бүрээр задалж харуулна — алийг нь орхигдуулж байгаагаа шууд харна.'
    },
});
