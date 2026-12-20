// The first-visit chooser, the tool pages' small pop-up, the home page's stage block and the
// phone's description sheets (welcome.js). Every Mongolian string here is a DRAFT by Claude,
// open to the owner's rewrite, except wl.full.*: those are the pages' own descriptions.
Object.assign(window.I18N_STRINGS, {
    'wl.step': { en: 'Step {n} of 2', mn: 'Алхам {n} / 2' },
    'wl.lookTitle': { en: 'Which look do you like?', mn: 'Аль загвар нь танд таалагдаж байна вэ?' },
    'wl.lookLede': { en: 'The page changes as you press. You can switch later in Settings.', mn: 'Дармагц хуудас өөрчлөгдөнө. Дараа нь Тохиргооноос сольж болно.' },
    'wl.bento': { en: 'Bento-box', mn: 'Бэнто хайрцаг' },
    'wl.bentoHint': { en: 'Solid, square panels', mn: 'Тод өнгөтэй, дөрвөлжин хэсгүүд' },
    'wl.glass': { en: 'Glass-sphere', mn: 'Шилэн бөмбөлөг' },
    'wl.glassHint': { en: 'Soft, see-through panels', mn: 'Тунгалаг, зөөлөн булантай хэсгүүд' },
    'wl.next': { en: 'Next: your level →', mn: 'Дараагийнх: түвшин →' },
    'wl.skip': { en: 'Skip to the home page', mn: 'Алгасаад нүүр хуудас руу орох' },
    'wl.levelTitle': { en: 'Where are you on the road now?', mn: 'Та одоо замын хаана явна вэ?' },
    'wl.levelLede': {
        en: 'Press the point closest to you and your home page is set up for it. Every level stays open, and you can change this later.',
        mn: 'Өөрт тань хамгийн ойр цэг дээр дарвал нүүр хуудас тань түүнд таарч бэлдэгдэнэ. Бүх түвшин нээлттэй хэвээр байх ба үүнийг дараа сольж болно.'
    },
    'wl.say0': { en: 'I can’t read it yet', mn: 'Үсгээ мэдэхгүй' },
    'wl.say1': { en: 'Beginner', mn: 'Анхан' },
    'wl.say2': { en: 'Elementary', mn: 'Суурь' },
    'wl.say3': { en: 'Intermediate', mn: 'Дунд' },
    'wl.say4': { en: 'Upper intermediate', mn: 'Дундаас дээш' },
    'wl.say5': { en: 'Advanced', mn: 'Ахисан' },
    'wl.none': { en: 'Press a point on the road to see what your home page will open with.', mn: 'Зам дээрх цэгийг дарж, нүүр хуудас тань юугаар нээгдэхийг хараарай.' },
    'wl.opensWith': { en: 'Your home page will open with:', mn: 'Таны нүүр хуудас эдгээрээр нээгдэнэ:' },
    'wl.finish': { en: 'Set up my home page →', mn: 'Нүүр хуудсаа бэлдэх →' },
    'wl.backLook': { en: '← Back to the look', mn: '← Загвар руу буцах' },
    'wl.unsure': { en: 'I don’t know my level: show me everything', mn: 'Түвшнээ мэдэхгүй байна: бүгдийг харуул' },
    'wl.back': { en: '← Back', mn: '← Буцах' },
    'wl.open': { en: 'Open →', mn: 'Нээх →' },
    'wl.startHere': { en: 'Where to start at your level', mn: 'Таны түвшинд эхлэх газар' },
    'wl.again': { en: 'Choose my level again', mn: 'Түвшнээ дахин сонгох' },
    'wl.setupLink': { en: 'Set up my home page for my level →', mn: 'Нүүр хуудсаа түвшиндээ тааруулах →' },

    'wl.yourStage': { en: 'Your stage', mn: 'Таны шат' },
    'wl.noStage': { en: 'Pick your level and this block shows where to start in each tool.', mn: 'Түвшнээ сонговол хэрэгсэл бүрийг хаанаас эхлэхийг энд харуулна.' },
    'wl.pick': { en: 'Choose my level →', mn: 'Түвшнээ сонгох →' },
    'wl.nextStage': { en: 'Next: {stage}', mn: 'Дараагийнх: {stage}' },
    'wl.lastStage': { en: 'You are on the last stage of the road.', mn: 'Та замын сүүлийн шатанд явна.' },
    'wl.seeStage': { en: 'See the stage →', mn: 'Шатыг үзэх →' },

    'wl.askTitle': { en: 'Would you like to use the other tools too?', mn: 'Бусад хэрэгслийг нь ч ашиглаж үзэх үү?' },
    'wl.askBody': { en: 'Pick your level on the Study Path and your home page is set up for it.', mn: 'Сурах зам дээр түвшнээ сонговол нүүр хуудас тань түүнд таарч бэлдэгдэнэ.' },
    'wl.yes': { en: 'Yes', mn: 'Тийм' },
    'wl.no': { en: 'No', mn: 'Үгүй' },
    'wl.close': { en: 'Close', mn: 'Хаах' },

    'wl.full.origins': {
        en: 'Where do hiragana, katakana and kanji come from? The reading of each of the 46 kana and the kanji it grew out of. You do not need to know any kanji.',
        mn: 'Хирагана, катакана, ханз хаанаас үүссэн бэ? 46 кана тус бүрийн монгол дуудлага, гарал үүслийн ханз. Ханз мэдэх шаардлагагүй.'
    },
    'wl.full.game': {
        en: 'Match a Japanese word with the Mongolian word that means the same. 60 levels across the five JLPT levels, about 1,500 words.',
        mn: 'Япон үгийг утга нь ижил монгол үгтэй холбох дасгал. JLPT-ийн таван зэрэглэлд 60 шат, ойролцоогоор 1,500 үг.'
    },
    'wl.full.phonetics': {
        en: 'Instead of memorising each kanji’s reading on its own, learn kanji that share a sound component as one family. 399 families, 684 kanji.',
        mn: 'Ханз бүрийн дуудлагыг тусад нь цээжлэхийн оронд ижил дуудлагын язгууртай ханзуудыг бүлгээр нь сурна. 399 бүлэг, 684 ханз.'
    },
    'wl.full.grammar': {
        en: 'Replace the underlined part of a sentence with other words without changing what it means. 400 sentences on two tracks, Foundation (N5–N3) and Advanced (N2–N1).',
        mn: 'Өгүүлбэрийн доогуур зураастай хэсгийг утгыг нь өөрчлөхгүйгээр өөр үгээр солих дасгал. 400 өгүүлбэр, суурь (N5–N3) ба ахисан (N2–N1) хоёр зам.'
    },
    'wl.full.reading': {
        en: 'Read a text aloud and it recognises your voice, highlighting the word you are on. 72 texts on two tracks, Foundation and Advanced.',
        mn: 'Текстийг чангаар уншихад таны дуу хоолойг танин, уншиж буй үгийг автоматаар тодруулна. Суурь ба ахисан хоёр замд 72 текст.'
    },
    'wl.full.dictionary': {
        en: 'Search for a Mongolian or a Japanese word and its counterpart in the other language comes up. 3,537 words merged from five sources. No sign-up needed.',
        mn: 'Монгол эсвэл япон үг хайхад нөгөө хэлний хос үг нь гарч ирнэ. Таван эх сурвалжаас нэгтгэсэн 3,537 үг. Бүртгүүлэх шаардлагагүй.'
    },
});
