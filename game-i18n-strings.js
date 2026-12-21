// Word Match (game.html)-specific translation strings. Extends window.I18N_STRINGS, which
// i18n-strings-shared.js must have already created (loaded first in game.html).
// Note: generic game-shell keys (game.levels, game.time, game.levelComplete, etc.) that both
// this page AND grammar.html reference live in i18n-strings-shared.js, not here -- a page-scoped
// strings file is only ever loaded on its own page, so a key referenced from grammar.html/js
// must be shared or it silently falls back to the untranslated HTML (found the hard way: grammar
// reused several game.* keys before this split existed, and they rendered as English-only since
// this file was never loaded there).
Object.assign(window.I18N_STRINGS, {
    'game.guestHint': { en: 'Log in to save your progress', mn: 'Явцаа хадгалахын тулд нэвтэрнэ үү' },
    // Names of the board's blocks while it is arranged (modules.js). Drafts by Claude.
    'mod.wm.board': { en: 'Board', mn: 'Хөзөр' },
    'mod.wm.side': { en: 'Side column', mn: 'Хажуугийн багана' },
    'mod.wm.stats': { en: 'Score', mn: 'Оноо' },
    'mod.wm.rules': { en: 'Rules', mn: 'Дүрэм' },
    // Claude drafts (2026-12-21), open to the owner's rewrite.
    'mod.wm.back': { en: 'Back to levels', mn: 'Шат руу буцах' },
    'mod.wm.level': { en: 'Level name', mn: 'Шатны нэр' },
    'mod.wm.sound': { en: 'Sound', mn: 'Дуу' },
    'mod.wm.head': { en: 'Heading', mn: 'Гарчиг' },
    'mod.wm.tiers': { en: 'Level dial', mn: 'Түвшний дугуй' },
    'mod.wm.levels': { en: 'Levels', mn: 'Шатууд' },
    'game.lastMatch': { en: 'Last pair', mn: 'Сүүлийн хос' },

    'game.pairsCount': { en: '{n} / {total} pairs', mn: '{n} / {total} хос' },
    // Level themes. Each level holds one topic instead of an arbitrary slice of the tier, and the
    // theme name replaces "Level N" on the card. Keys are referenced by `themeKey` in
    // game-words.js; a level without one falls back to the plain numbered title.
    'theme.n5.1': { en: 'Days and dates', mn: 'Өдөр, сар, жил' },
    'theme.n5.2': { en: 'People and family', mn: 'Хүмүүс ба гэр бүл' },
    'theme.n5.3': { en: 'Eating and drinking', mn: 'Идэх, уух' },
    'theme.n5.4': { en: 'Taking care of yourself', mn: 'Өөртөө анхаарахуй' },
    'theme.n5.5': { en: 'At home', mn: 'Гэртээ' },
    'theme.n5.6': { en: 'School and learning', mn: 'Сургууль ба хичээл' },
    'theme.n5.7': { en: 'Going out', mn: 'Гадуур гарах' },
    'theme.n5.8': { en: 'Outdoors and weather', mn: 'Байгаль ба цаг агаар' },
    'theme.n5.9': { en: 'Colours and describing things', mn: 'Өнгө ба дүрслэх үг' },
    'theme.n5.10': { en: 'Activities and entertainment', mn: 'Үйл хэрэг ба зугаа цэнгэл' },
    'theme.n5.11': { en: 'This and that, yes and no', mn: 'Энэ ба тэр, тийм бас үгүй' },
    'theme.n5.12': { en: 'Numbers and money', mn: 'Тоо тоолол ба мөнгө санхүү' },
    'theme.n4.1': { en: 'Time, weather and seasons', mn: 'Цаг хугацаа, тэнгэр, улирал' },
    'theme.n4.2': { en: 'People and family', mn: 'Хүмүүс ба гэр бүл' },
    'theme.n4.3': { en: 'Eating and shopping', mn: 'Хооллолт, худалдан авалт' },
    'theme.n4.4': { en: 'Feelings', mn: 'Сэтгэл мэдрэмж' },
    'theme.n4.5': { en: 'Trouble and accidents', mn: 'Осол ба бэрхшээл' },
    'theme.n4.6': { en: 'At home', mn: 'Гэртээ' },
    'theme.n4.7': { en: 'School and exams', mn: 'Сургууль ба шалгалт' },
    'theme.n4.8': { en: 'Work and plans', mn: 'Ажил ба төлөвлөгөө' },
    'theme.n4.9': { en: 'Getting around', mn: 'Замд гарахуй' },
    'theme.n4.10': { en: 'The outdoors and free time', mn: 'Гадаах орчин ба чөлөөт цаг' },
    'theme.n4.11': { en: 'Speaking politely', mn: 'Эелдгээр хэлэхүй' },
    'theme.n4.12': { en: 'Maybe, always, never', mn: 'Магадгүй, цаг ямагт, хэзээ ч үгүй' },
    'theme.n3.1': { en: 'Money and paying', mn: 'Мөнгө ба төлбөр' },
    'theme.n3.2': { en: 'Work and getting things done', mn: 'Ажил ба гүйцэтгэл' },
    'theme.n3.3': { en: 'Time and order', mn: 'Цаг ба дараалал' },
    'theme.n3.4': { en: 'The body and health', mn: 'Бие ба эрүүл мэнд' },
    'theme.n3.5': { en: 'Feelings and trust', mn: 'Сэтгэл ба итгэл' },
    'theme.n3.6': { en: 'Nature and science', mn: 'Байгаль ба шинжлэх ухаан' },
    'theme.n3.7': { en: 'Books, ideas and shows', mn: 'Ном, санаа, тоглолт' },
    'theme.n3.8': { en: 'Rules and society', mn: 'Дүрэм ба нийгэм' },
    'theme.n3.9': { en: 'Food, clothes and things', mn: 'Хоол, хувцас, эд зүйл' },
    'theme.n3.10': { en: 'Trouble and danger', mn: 'Аюул ба бэрхшээл' },
    'theme.n3.11': { en: 'Places and travel', mn: 'Газар орон ба зорчихуй' },
    'theme.n3.12': { en: 'How many, how much, how far?', mn: 'Хэд, хэчнээн, хэр зэрэг?' },
    'theme.n2.1': { en: 'Size and shape', mn: 'Хэмжээ ба хэлбэр' },
    'theme.n2.2': { en: 'Science and the natural world', mn: 'Шинжлэх ухаан ба байгаль' },
    'theme.n2.3': { en: 'School, books and words', mn: 'Сургууль, ном, үг' },
    'theme.n2.4': { en: 'Shows, sport and games', mn: 'Тоглолт, спорт, тоглоом' },
    'theme.n2.5': { en: 'Business and money', mn: 'Бизнес ба мөнгө' },
    'theme.n2.6': { en: 'Around the house', mn: 'Гэрийн эргэн тойрон' },
    'theme.n2.7': { en: 'The body and the five senses', mn: 'Бие махбод ба таван мэдрэхүй' },
    'theme.n2.8': { en: 'Character and emotions', mn: 'Зан чанар ба сэтгэл хөдлөл' },
    'theme.n2.9': { en: 'Trains and travelling', mn: 'Галт тэрэг ба аялал' },
    'theme.n2.10': { en: 'Time and order', mn: 'Цаг ба дараалал' },
    'theme.n2.11': { en: 'People, family and duty', mn: 'Хүн, гэр бүл, үүрэг' },
    'theme.n2.12': { en: 'Doing, making and breaking', mn: 'Хийх, засах, эвдэх' },
    'theme.n1.1': { en: 'Money and finance', mn: 'Мөнгө ба санхүү' },
    'theme.n1.2': { en: 'Government and power', mn: 'Засаг ба эрх мэдэл' },
    'theme.n1.3': { en: 'Nature and its gifts', mn: 'Байгаль дэлхий ба түүний үр шим' },
    'theme.n1.4': { en: 'Words and phrases', mn: 'Үгс ба хэллэг' },
    'theme.n1.5': { en: 'Thinking and deciding', mn: 'Бодох ба шийдэх' },
    'theme.n1.6': { en: 'Feelings and character', mn: 'Мэдрэмж ба зан чанар' },
    'theme.n1.7': { en: 'Health, birth and harm', mn: 'Эрүүл мэнд, төрөлт, хор хөнөөл' },
    'theme.n1.8': { en: 'Work and industry', mn: 'Ажил ба үйлдвэрлэл' },
    'theme.n1.9': { en: 'Craft, custom and old Japan', mn: 'Урлал, зан заншил, эртний Япон' },
    'theme.n1.10': { en: 'Sameness, difference and degree', mn: 'Ижил, ялгаа, хэмжээ' },
    'theme.n1.11': { en: 'Doing, going and changing', mn: 'Хийх, явах, өөрчлөгдөх' },
    'theme.n1.12': { en: 'Loanwords and modern life', mn: 'Зээлдмэл үг ба орчин үе' },

    // 'Completed' is now the tick's tooltip on a level card rather than a line of card text.
    // game.notPlayedYet and game.bestTimeMoves went with the old prose meta line: the rail shows
    // an em dash for an unplayed level and labels its own figures.
    'game.saveResultFailed': { en: "Couldn't save your result — try again later.", mn: 'Үр дүнг хадгалж чадсангүй — дараа дахин оролдоно уу.' },
    'game.previousBest': { en: 'Previous best: {time} · {moves} clicks', mn: 'Өмнөх шилдэг: {time} · {moves} товшилт' },

    // Floating combat-text and other small dynamic strings set via direct DOM assignment
    // rather than data-i18n (so a missing key here fails silently, not loudly -- checked with
    // the key-coverage script same as everywhere else).
    'game.volMute': { en: 'Sound off', mn: 'Дуу унтраалттай' },
    'game.volLow': { en: 'Volume: low', mn: 'Дуу: намхан' },
    'game.volMedium': { en: 'Volume: medium', mn: 'Дуу: дунд' },
    'game.volFull': { en: 'Volume: full', mn: 'Дуу: чанга' },
    // ---- the memory board (2026-10-21 rebuild) ----
    // The keys above this block that describe the old honeycomb -- the streak meter, the
    // powerups, the lightning chain, the Wakan flyer, the 4-minute clock -- are left in place
    // rather than deleted, the same way nav.allLevels was: an unused string costs a line, and
    // a missing one that something still reaches for renders as raw Mongolian in English mode.
    'game.gateTitle': { en: 'Choose your level', mn: 'Түвшнээ сонгоно уу' },
    'game.allTiers': { en: 'All tiers', mn: 'Бүх түвшин' },
    'game.tier.N5': { en: 'Beginner', mn: 'Анхан шат' },
    'game.tier.N4': { en: 'Elementary', mn: 'Анхан дунд' },
    'game.tier.N3': { en: 'Intermediate', mn: 'Дунд шат' },
    'game.tier.N2': { en: 'Upper', mn: 'Ахисан' },
    'game.tier.N1': { en: 'Advanced', mn: 'Гүнзгий' },

    'game.clicks': { en: 'Clicks', mn: 'Товшилт' },
    'game.clicksShort': { en: 'Clicks', mn: 'Товшилт' },
    'game.pairs': { en: 'Pairs', mn: 'Хос' },
    'game.misses': { en: 'Misses', mn: 'Алдаа' },
    'game.bonus': { en: 'Bonus', mn: 'Бонус' },
    'game.hint': { en: 'Hint', mn: 'Сэжүүр' },
    'game.hintCost': { en: 'Reveals two cards · +3 clicks', mn: 'Хоёр хөзөр сөхнө · +3 товшилт' },
    'game.startHand': { en: 'Start', mn: 'Эхлэх' },
    'game.handLabel': { en: 'Hand', mn: 'Багц' },

    // ---- game modes ----
    'game.mode.lede': { en: 'Choose how you want to play. You can also pick neither.', mn: 'Хэрхэн тоглохоо сонгоно уу. Алийг нь ч сонгохгүй байж болно.' },
    'game.mode.timeAttack': { en: 'Quick thinker', mn: 'Хурдан сэтгэгч' },
    'game.mode.timeAttackDesc': {
        en: 'Three minutes for the whole level. Every pair you find puts ten seconds back.',
        mn: 'Бүх шатыг гурван минутад дуусгана. Хос олох бүрд 10 секунд нэмэгдэнэ.'
    },
    'game.mode.perfectionist': { en: 'Perfectionist', mn: 'Төгс тоглогч' },
    'game.mode.perfectDesc': { en: 'Three lives. One mistake costs one life.', mn: 'Гурван амьтай. 1 алдаа-1 амь.' },
    'game.mode.begin': { en: 'Start the level', mn: 'Шат эхлүүлэх' },
    'game.mode.clock': { en: 'Clock', mn: 'Цаг' },
    'game.mode.lives': { en: 'Lives', mn: 'Амь' },
    'game.mode.runOver': { en: 'Run over', mn: 'Тоглолт дууслаа' },
    'game.mode.outOfTime': { en: 'Out of time', mn: 'Цаг дууслаа' },
    'game.mode.outOfLives': { en: 'Out of lives', mn: 'Амь дууслаа' },
    'game.mode.gotThisFar': {
        en: 'You had {n} of {total} pairs.',
        mn: '{n} / {total} хосыг олж амжлаа.'
    },
    'game.tryAgain': { en: 'Try again', mn: 'Дахин оролдох' },
    'game.livesLeft': { en: '{n} of {total} lives left', mn: '{n} амь үлдсэн' },
    'game.mem.turnedSome': {
        en: 'Turned over — but {n} meanings stay showing this hand.',
        mn: 'Хөзрүүд эргэлээ. Гэхдээ энэ багцад {n} утга нээлттэй үлдэнэ.'
    },
    'game.previewHandHint': {
        en: 'Hand {n} of {total}. Read the {cards} cards — they turn over when you start.',
        mn: '{n} / {total} багц. {cards} хөзрийг сайн цээжлээрэй. Эхлэх товч дармагц эргэнэ.'
    },
    'game.bonusRound': { en: 'Bonus', mn: 'Бонус' },
    'game.bonusNote': { en: 'Match across the two columns in five seconds for extra points.', mn: 'Хоёр баганын үгсийг 5 секундэд холбоод нэмэлт оноо аваарай.' },

    'game.ruleScore': { en: 'The more you click, the lower your rank. Click as little as you can!', mn: 'Олон товших тусам таны чансаа доошилно. Цөөн товшоорой!' },
    'game.ruleHands': { en: 'Each level is <b>four hands</b> of six pairs.', mn: 'Шат бүр зургаан хос бүхий <b>дөрвөн багц</b> хөзрөөс бүрдэнэ.' },
    'game.ruleBonus': { en: 'Clearing a hand opens a <b>five-second bonus round</b>.', mn: 'Багц дуусмагц <b>таван секундын бонус үе</b> нээгдэнэ.' },

    'game.mem.readThem': { en: '{n} cards, six pairs. Read them while you can.', mn: '{n} хөзөр, зургаан хос. Эргэхээс нь өмнө сайн цээжлээрэй.' },
    'game.mem.turned': { en: 'Turned over. Find the six pairs.', mn: 'Хөзрүүд эргэлээ. Зургаан хосыг олоорой.' },
    'game.mem.findPartner': { en: 'Now find its partner.', mn: 'Одоо хосыг нь олоорой.' },
    // Not one new word of Mongolian: the mn is the second sentence of game.mem.turned above,
    // verbatim -- after an undo you are back where that line left you.
    'game.mem.putBack': { en: 'Find the six pairs.', mn: 'Зургаан хосыг олоорой.' },
    'game.mem.pairOf': { en: 'Pair {n} of {total}.', mn: '{n} / {total} хос оллоо.' },
    'game.mem.notAPair': { en: 'Not a pair. {n} so far.', mn: 'Хос биш байна. Нийт {n} алдаа.' },
    'game.mem.handCleared': { en: 'Hand cleared. {n} more pairs, face up, five seconds.', mn: 'Багц дууслаа! Дахиад {n} хос нээлттэй гарч ирнэ, таван секунд.' },
    'game.mem.bonusGo': { en: 'Words on the left, meanings on the right. Mistakes do not count in the bonus.', mn: 'Зүүн талд үг, баруун талд утга. Бонус хэсэг тул алдаа тоолохгүй.' },
    'game.mem.bonusPair': { en: 'Bonus pair {n}.', mn: 'Нэмэлт {n} хос оллоо.' },
    'game.mem.handN': { en: 'Hand {n} of {total}', mn: '{n}-р багц' },
    'game.mem.hintSpent': { en: 'Two cards, for {n} clicks.', mn: '{n} товшилтын үнээр хоёр хөзөр.' },
    'game.mem.meaning': { en: 'Meaning', mn: 'Утга' },
    'game.mem.faceDown': { en: 'Face-down card', mn: 'Хаалттай хөзөр' },

    'game.grade.perfect': { en: 'Flawless!', mn: 'Төгс!' },
    'game.grade.sharp': { en: 'Great!', mn: 'Мундаг!' },
    'game.grade.steady': { en: 'Not bad!', mn: 'Муугүй!' },
    'game.grade.through': { en: 'Good effort!', mn: 'Хичээлээ!' },
    'game.previousBestClicks': {
        en: 'Previous best: {moves} clicks · {time}',
        mn: 'Өмнөх шилдэг: {moves} товшилт · {time}'
    },
    'game.perfectIs': { en: 'A perfect level is {n} clicks.', mn: '{n} товшилтоор дуусгавал төгс.' },
});
