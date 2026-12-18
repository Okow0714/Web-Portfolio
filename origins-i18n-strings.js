// Kana Origins (origins.html)-specific translation strings. Extends window.I18N_STRINGS, which
// i18n-strings-shared.js must have already created (loaded first in origins.html).
//
// The Mongolian here is written to read as Mongolian rather than as translated English -- the
// owner's standing correction on this site. In practice that means: finish the clause with the
// verb instead of trailing an English-style aside, drop the `нь` that is only there because the
// English had a "the", and reach for a real Mongolian idiom (аргагүй эрхэнд, нүдэнд тусах, тоо
// томшгүй) where a literal rendering would sound translated. Single Cyrillic letters are set in
// guillemets: a bare `ч` collides with the concessive particle and reads as "even/too".
// Where a Japanese or linguistic term has no settled Mongolian form, the plain description is
// used instead of a coined one.
Object.assign(window.I18N_STRINGS, {
    // The four parts of a page, named while they are arranged (modules.js). Drafts by Claude.
    'mod.or.spec': { en: 'Picked character', mn: 'Сонгосон үсэг' },
    'mod.or.set': { en: 'The whole set', mn: 'Бүх үсэг' },
    'mod.or.fig': { en: 'Figure', mn: 'Жишээ' },
    'mod.or.pts': { en: 'Key points', mn: 'Гол санаа' },

    'origins.eyebrow': { en: 'Start here · for absolute beginners', mn: 'Шинэ суралцагчид · эндээс эхэлнэ үү' },
    'origins.title': { en: 'Where kana came from', mn: 'Япон бичиг хаанаас үүссэн бэ?' },
    'origins.standfirst': {
        en: "Japanese uses three scripts at once, and every beginner is told to just accept that. You don't have to. Each one arrived for a reason, at a datable moment, and once you know the reasons the rules stop needing to be memorised — <em>including why English words are written in katakana</em>.",
        mn: 'Орчин үеийн япон хэлэнд гурван өөр бичгийг хослуулан хэрэглэдэг. Гэхдээ шинээр сурч байгаа суралцагчдад яагаад гэдгийг төдийлөн сайн тайлбарлаж өгдөггүй. Бичиг бүр тодорхой шалтгаанаар, тодорхой цагт бий болсон байдаг. Тэрхүү шалтгааныг ойлгочихвол дүрмийг нь харанхуйгаар цээжлэх шаардлагагүй болно — <em>англи үгсийг яагаад катаканагаар бичдэг нь ч бас ойлгомжтой болно</em>.'
    },

    // --- the three scripts, up front ------------------------------------------
    'origins.scripts.h': { en: '1 · The three scripts', mn: '1 · Гурван бичиг' },
    'origins.scripts.sub': {
        en: 'Before any history: what the three actually are, and what each one does inside a sentence. This is the whole system in about a minute.',
        mn: 'Үүсэл гарлын тухай ярихаас өмнө энэхүү гурван бичиг нь өгүүлбэрт ямар ямар үүрэг гүйцэтгэдэг тухай нэг минутад багтаан танилцацгаая.'
    },
    'origins.scripts.jobLabel': { en: 'Carries:', mn: 'Үүрэг:' },

    'origins.scripts.kanji.name': { en: 'kanji', mn: 'ханз' },
    'origins.scripts.kanji.what': {
        en: 'Characters borrowed from Chinese. Each one carries a meaning of its own, and most carry more than one reading.',
        mn: 'Хятадаас зээлж авсан тэмдэг үсгүүд. Ханз тус бүр нь өөр өөр утгыг илэрхийлэх бөгөөд ихэнх нь нэгээс олон уншлагатай.'
    },
    'origins.scripts.kanji.job': {
        en: 'the meaning — nouns, and the stem of verbs and adjectives.',
        mn: 'утга заах — нэр үг, үйл үг, тэмдэг нэрийн үндэс байна'
    },
    'origins.scripts.kanji.count': { en: '2,136 in daily use', mn: 'Өдөр тутам 2136' },

    'origins.scripts.hira.name': { en: 'hiragana', mn: 'хирагана' },
    'origins.scripts.hira.what': {
        en: 'Forty-six curved signs, one per sound. They mean nothing on their own — a kana is pure pronunciation.',
        mn: 'Дуудлага тус бүрд нэг, нийт 46 бичмэл үсэг. Ямар нэг утга илэрхийлэхгүй — кана бол цэвэр дуудлага.'
    },
    'origins.scripts.hira.job': {
        en: 'the grammar — particles, endings, and any Japanese word not written in kanji.',
        mn: 'дүрэм заах — ханзыг дуудлагаар нь орлуулан бичихэд болон нөхцөл, сул үг зэрэг ханзаар бичдэггүй бүх япон үгийг бичихэд хэрэглэнэ'
    },
    'origins.scripts.hira.count': { en: '46 signs', mn: '46 тэмдэг' },

    'origins.scripts.kata.name': { en: 'katakana', mn: 'катакана' },
    'origins.scripts.kata.what': {
        en: 'The same forty-six sounds again, drawn in straight lines. A second set of signs for sounds hiragana already covers.',
        mn: 'Хираганатай адил дуудлагатай 46 үсэг бүхий дармал цагаан толгой.'
    },
    'origins.scripts.kata.job': {
        en: 'anything set apart — foreign words, names, sound effects, emphasis.',
        mn: 'онцгой дуудлага — гадаад үг, гадаад нэр, дуурайх язгуурт хэрэглэнэ'
    },
    'origins.scripts.kata.count': { en: '46 signs', mn: '46 тэмдэг' },

    'origins.demo.gloss': { en: '“I study Japanese in Mongolia.”', mn: '«Би Монголд япон хэл сурдаг.»' },
    'origins.demo.read': {
        en: 'The <b class="ss-kanji">kanji</b> carry the meanings — <em>I</em>, <em>Japanese</em>, <em>study</em>. The <b class="ss-hira">hiragana</b> between them say who is doing what to what. The one <b class="ss-kata">katakana</b> word is the one that came from outside. Every Japanese sentence you will ever read is this same division of labour.',
        mn: '<b class="ss-kanji">Ханз</b> нь утгыг заана — <em>би</em>, <em>япон хэл</em>, <em>сурах</em>. <b class="ss-hira">Хирагана</b> нөхцөлийг заана. <b class="ss-kata">Катакана</b> үсгээр гадаад хэлнээс орж ирсэн онцгой үгийг бичдэг. Таны цаашид унших бүх япон өгүүлбэр яг ийм үүрэг хуваарилалттай байна.'
    },

    'origins.chronology.h': { en: '2 · The chronology', mn: '2 · Он цагийн товчоон' },
    'origins.chronology.sub': {
        en: 'Nine moments, each adding exactly one piece of the modern writing system. Click a title to open it.',
        mn: 'Япон бичгийн хөгжлийн есөн үе шат.'
    },

    // --- eras -----------------------------------------------------------------
    'origins.era1.when': { en: 'before 400', mn: 'НТ 400-аад он хүртэл' },
    'origins.era1.sub': { en: 'Yayoi–Kofun', mn: 'Яёи–Кофун' },
    'origins.era1.title': { en: 'Japanese had no writing at all', mn: 'Япон хэлэнд огт бичиг байгаагүй' },
    'origins.era1.p1': {
        en: 'Spoken Japanese existed for centuries with nothing to write it in. This matters more than it sounds: the script was never designed for the language. Everything that follows is an adaptation of somebody else\'s system.',
        mn: 'Япон хэл олон зууны турш зөвхөн амаар яригдаж, бичиг үсэггүй байжээ. Япон "бичиг" гэдэг анхнаасаа өөрийн хэлтэй зэрэг зохиогдсон бичиг биш. Япон бичгийн бүх түүх өөр хэлний бичгийг өөрийн хэлэндээ тааруулж өөрчилсөн түүх аж.'
    },
    'origins.era1.cap': {
        en: 'Haniwa figure, Kofun period. Grave goods like these are most of what survives from a Japan that kept no written records. <em>Wikimedia Commons, CC0.</em>',
        mn: 'Ханива хэмээх шавар дүрс, Кофун үе. Японоос олдсон энэ үеийн олдворуудад ямар ч бичгийн баримт байдаггүй. <em>Wikimedia Commons, CC0.</em>'
    },

    'origins.era2.when': { en: 'c. 400s', mn: 'НТ 400-аад он' },
    'origins.era2.sub': { en: 'via Baekje', mn: 'Пэкжэгээр дамжин орж ирэв' },
    'origins.era2.title': { en: 'Chinese characters arrive', mn: 'Хятад ханз нэвтэрлээ' },
    'origins.era2.p1': {
        en: 'Kanji came with Buddhism and Chinese statecraft, carried through the Korean kingdom of Baekje. Educated Japanese learned to read and write <em>Chinese</em> — not Japanese written down, but a foreign language on the page.',
        mn: 'Ханз үсэг анх буддын шашин, хятад соёлын хамт Солонгосын Пэкжэ улсаар дамжиж ирсэн. Боловсролтой япончууд <em>хятад хэл</em> уншиж бичиж сурч байв — гаднын бичгийг тэмдэглэж ашиглаж байжээ.'
    },
    'origins.era2.pull': {
        en: 'The inscription on this sword spells a Japanese name, 獲加多支鹵 — <b>ва-ка-та-кэ-ру</b> — using Chinese characters purely for their sound. The trick that becomes man\'yōgana is already here, in 471.',
        mn: 'Энэ сэлэм дээрх бичээст 獲加多支鹵 — <b>ва-ка-та-кэ-ру</b> хэмээх япон нэрийг хятад ханзны дуудлагыг ашиглан сийлсэн байна. Япон дуудлагыг хятад ханзаар тэмдэглэх болсон арга 471 онд бий болжээ.'
    },
    'origins.era2.cap': {
        en: 'Inariyama sword, inscribed 471 CE — among the oldest writing found in Japan. <em>Wikimedia Commons, CC0.</em>',
        mn: 'Инариямагийн сэлэм. 471 онд сийлсэн энэ бичээс нь Японоос олдсон хамгийн эртний бичээсүүдийн нэг юм. <em>Wikimedia Commons, CC0.</em>'
    },

    'origins.era3.when': { en: 'c. 600s', mn: 'НТ 600-аад он' },
    'origins.era3.sub': { en: 'the mismatch', mn: 'хэл хоорондын зөрүү' },
    'origins.era3.title': { en: "The system doesn't fit the language", mn: 'Бичиг нь хэлэндээ таарсангүй' },
    'origins.era3.p1': {
        en: 'Chinese barely inflects: characters sit in order and the order carries the grammar. Japanese glues endings onto stems — 書く, 書いた, 書かない, 書かせられる. Chinese characters have no way to write が, を, ました.',
        mn: 'Хятад хэлэнд үг нөхцөлөөр хувирдаггүй. Ханзууд дараалан орох ба тэрхүү дараалал нь өөрөө дүрмийн үүргийг гүйцэтгэдэг. Япон хэл харин үндэс дээрээ нөхцөл залгаж хувирдаг зүй тогтолтой. — 書く, 書いた, 書かない, 書かせられる. Харин が, を, ました гэх мэт нөхцөлийг ханзаар бичих ямар ч аргагүй байв.'
    },
    'origins.era3.p2': {
        en: 'Japanese readers coped by inventing <em>kaeriten</em> — little marks telling you to jump backwards and read the characters out of order, in Japanese sequence. An entire notation, just to make somebody else\'s writing system survivable.',
        mn: 'Тиймээс япончууд аргагүй эрхэнд <em>каэритэн</em> буюу «буцах тэмдэг» зохиожээ. Энэ нь ханзыг бичсэн дарааллаар нь биш, япон дарааллаар нь ухрааж унших ёстой жижиг тэмдэгт юм. Өөр хэлний бичгийг ашиглах гэсэн оролдлого бүтэн нэг тэмдэглэгээний тогтолцоо зохиоход хүргэжээ.'
    },
    'origins.era3.pull': {
        en: 'Mongolian has exactly this shape too — endings stacked on a stem, particles doing the grammatical work. The problem Japanese hit in the 600s is one Mongolian would have hit with the same borrowed system.',
        mn: 'Монгол хэл ч гэсэн яг ийм бүтэцтэй. Үндэс дээрээ нөхцөл залгаж, дүрмийн үүргийг нөхцөл гүйцэтгэдэг. Хэрэв бид ч бас монгол хэлээ ханзаар бичих гэж оролдсон бол 600-аад онд япончуудад тулгарсан асуудал яг адилхан тулгарах байсан.'
    },
    'origins.era3.cap': {
        en: 'A line from the Han Feizi, written in Chinese order. The numbers are the order a Japanese reader has to take the characters in — <strong>1 2 8 6 3 5 4 7</strong>. Redrawn after the diagram on Wikimedia Commons, public domain.',
        mn: '«Хан Фэйзи» дэх хятад дарааллаар бичсэн өгүүлбэр. Тоонууд нь япон хүн ханзыг ямар дарааллаар унших ёстойг заана — <strong>1 2 8 6 3 5 4 7</strong>. Wikimedia Commons дээрх зургийг үндэслэн дахин зурав.'
    },

    'origins.era4.when': { en: 'c. 700s', mn: 'НТ 700-аад он' },
    'origins.era4.sub': { en: 'Kojiki · Man\'yōshū', mn: 'Кожики · Манъёшю' },
    'origins.era4.title': { en: "Man'yōgana: kanji used only for sound", mn: 'Манъёгана: ханзыг зөвхөн дуудлагаар нь ашиглав' },
    'origins.era4.p1': {
        en: 'Scribes started ignoring what a character <em>meant</em> and using it purely for its sound — 阿 for <b>а</b>, 伊 for <b>и</b>. It worked, but it was heavy: every syllable needed a full character, and different writers picked different ones.',
        mn: 'Бичээчид ханзны <em>утгыг</em> нь үл харгалзаж, зөвхөн дуудлагыг нь авч хэрэглэж эхэлсэн. 阿 гэвэл <b>а</b>, 伊 гэвэл <b>и</b>. Бичихэд хялбар хэдий ч төвөгтэй хэвээр байлаа. Бичээч бүр ижил дуудлагатай өөр өөр ханзыг ямар ч тогтсон журамгүйгээр хэрэглэж байв.'
    },
    'origins.era4.cap': {
        en: 'The Kojiki, 712 — Japan\'s oldest surviving book, and a text you cannot read as Chinese: much of it is characters standing in for Japanese sounds. Shown in the Shinpukuji manuscript, copied 1371–72. <em>Wikimedia Commons, public domain.</em>',
        mn: '«Кожики», 712 он — Японд өнөөг хүртэл хадгалагдан үлдсэн хамгийн эртний судар. Хятад ханзаар бичигдсэн хэдий ч хятад хэлээр уншигдахгүй. Ихэнх ханз нь япон дуудлагыг орлож байгаа аж. Зурагт 1371–1372 онд хуулсан Шинпүкүжийн гар бичмэл байна. <em>Wikimedia Commons.</em>'
    },

    'origins.era5.when': { en: 'c. 800s', mn: 'НТ 800-аад он' },
    'origins.era5.sub': { en: 'Heian court', mn: 'Хэйаны ордон' },
    'origins.era5.title': { en: 'Hiragana: the cursive hand', mn: 'Хирагана: бийрийн гүйлгэн бичиг' },
    'origins.era5.p1': {
        en: 'Write 安 fast enough, in flowing brush cursive, and it collapses into あ. That is literally what hiragana is — man\'yōgana worn smooth by handwriting. It became the script of court literature and of women\'s writing; <em>The Tale of Genji</em> is written in it.',
        mn: '安 ханзыг бийрээр хурдан гүйлгэж бичихэд хураангуйлагдан あ болдог. Хирагана гэдэг нь олон дахин гараар бичигдсээр хялбаршсан манъёгана юм. Хожим ордны уран зохиол, эмэгтэйчүүдийн бичгийн үсэг болжээ. <em>«Гэнжийн үлгэр»</em> ч хираганаар бичигдсэн.'
    },
    'origins.era5.pull': {
        en: '安 → あ · 以 → い · 宇 → う · 加 → か · 奈 → な — the curve of each kana is the ghost of the character it came from.',
        mn: '安 → あ · 以 → い · 宇 → う · 加 → か · 奈 → な — кана бүрийн хэлбэрт гарал үүслийн ханзных нь ул мөр үлдсэн байдаг.'
    },
    'origins.era5.cap': {
        en: 'Genji monogatari emaki. The novel that made the case that serious literature could be written in kana. <em>Wikimedia Commons, public domain.</em>',
        mn: '«Гэнжи моногатари эмаки». «Гэнжийн үлгэр» роман кана бичгээр ч жинхэнэ уран зохиол бүтээж болохыг харуулжээ. <em>Wikimedia Commons, нийтийн эзэмшил.</em>'
    },

    'origins.era6.when': { en: 'c. 800s', mn: 'НТ 800-аад он' },
    'origins.era6.sub': { en: 'temple margins', mn: 'сүмийн тэмдэглэл' },
    'origins.era6.title': { en: "Katakana: the monks' shorthand", mn: 'Катакана: лам нарын товчлол' },
    'origins.era6.p1': {
        en: 'At the same time and for the opposite purpose. Buddhist monks reading Chinese scripture needed to scribble pronunciation and grammar cues in the margins. No room for full characters, so they used a <em>fragment</em> of one: the left side of 加 became カ, the top of 宇 became ウ.',
        mn: 'Катакана ч мөн энэ үед, гэхдээ огт өөр зорилгоор үүссэн. Хятад судар уншдаг буддын лам нар дуудлага, дүрмийн тайлбарыг судрын захад хурдан тэмдэглэх шаардлагатай болжээ. Бүтэн ханз багтахгүй тул ханзны зөвхөн нэг <em>хэсгийг</em> авч бичдэг болов. Жишээлбэл, 加 ханзны зүүн тал カ, 宇 ханзны дээд хэсэг ウ болжээ.'
    },
    'origins.era6.pull': {
        en: 'Hiragana is a whole character softened. Katakana is a piece of one, snapped off. That is why hiragana curves and katakana is all straight lines — the difference is a thousand years old and entirely practical.',
        mn: 'Хирагана бол бүтэн ханзыг гүйлгэж бичсэн хэлбэр, катакана бол ханзнаас тасдаж авсан хэсэг. Тиймээс хирагана муруй, катакана шулуун зураастай байдаг. Энэ ялгаа мянга гаруй жилийн өмнө бичгийн практик хэрэгцээнээс үүдэн бий болжээ.'
    },
    'origins.era6.cap': {
        en: 'Lotus Sutra manuscript. Scripture like this, in dense Chinese, is what katakana was invented to annotate. <em>Wikimedia Commons, CC0.</em>',
        mn: 'Бадамлянхуа судрын гар бичмэл. Катакана яг ийм нягт хятад бичвэрийн захад тэмдэглэл хийх зорилгоор бий болсон юм. <em>Wikimedia Commons, CC0.</em>'
    },

    'origins.era7.when': { en: '800s–1868', mn: 'НТ 800–1868 он' },
    'origins.era7.sub': { en: 'a thousand years', mn: 'мянган жил' },
    'origins.era7.title': { en: 'The two scripts keep their jobs', mn: 'Хоёр бичиг үүргээ хадгалсаар' },
    'origins.era7.p1': {
        en: 'Katakana stayed the annotating, official, technical script — glosses, legal documents, later telegrams. Hiragana stayed the literary and everyday one. Neither was for foreign words yet, because there were barely any.',
        mn: 'Катаканаг тэмдэглэл, албан бичиг, техникийн бичигт хэрэглэсээр байв. Тайлбар, хуулийн баримт бичиг, хожим нь цахилгаан мэдээг катаканагаар бичдэг байжээ. Харин хираганаг уран зохиол, өдөр тутмын бичигт хэрэглэж байв. Тухайн үед гадаад үг бараг байгаагүй тул аль аль нь гадаад үг бичихэд зориулагдаагүй байлаа.'
    },
    'origins.era7.p2': {
        en: 'A thousand years is a long time for a habit to set. By the time Japan needed a script for foreign words, katakana had been the "not ordinary text" script for forty generations.',
        mn: 'Мянган жил бол зуршил тогтоход хангалттай хугацаа. Япончуудад гадаад үг бичих бичиг хэрэгтэй болох үед катакана 40 үеийн турш «энгийн бичвэр биш» гэдгийг илтгэсээр ирсэн байлаа.'
    },

    'origins.era8.when': { en: '1868–1945', mn: 'НТ 1868–1945 он' },
    'origins.era8.sub': { en: 'Meiji onward', mn: 'Мэйжигээс хойш' },
    'origins.era8.title': { en: 'Foreign words arrive in bulk', mn: 'Гадаад үгс олноор нэвтэрлээ' },
    'origins.era8.p1': {
        en: 'Japan opens to the West and needs thousands of new words at once. They land in katakana — not by decree, but because katakana was already the script that meant <em>this is annotation, this is not ordinary Japanese</em>. The habit forms here.',
        mn: 'Япон улс өрнөдөд хаалгаа нээж, нэг дор мянга мянган шинэ үг хэрэгтэй болов. Эдгээр үгийг катаканагаар бичих болсон нь дээрээс тушаасных биш. Катакана аль хэдийн <em>«энэ бол тэмдэглэл, энгийн япон үг биш»</em> гэдгийг илтгэдэг бичиг байсан учраас тэр. Гадаад үгийг катаканагаар бичих зуршил ийнхүү тогтжээ.'
    },
    'origins.era8.cap': {
        en: 'Yokohama-e, later 19th century. Prints of the treaty ports sold the West to a curious public — and brought its vocabulary with it. <em>Wikimedia Commons, CC0.</em>',
        mn: 'Ёокохама-э, 19-р зууны сүүл. Гэрээт боомтуудыг дүрсэлсэн эдгээр модон барын зураг өрнөдийн амьдралыг олон түмэнд танилцуулж, өрнөдийн үгсийг ч хамт түгээжээ. <em>Wikimedia Commons, CC0.</em>'
    },

    'origins.era9.when': { en: '1946', mn: 'НТ 1946 он' },
    'origins.era9.sub': { en: 'post-war reform', mn: 'дайны дараах шинэчлэл' },
    'origins.era9.title': { en: 'The rules are written down', mn: 'Дүрэм нь албан ёсоор тогтов' },
    'origins.era9.p1': {
        en: 'In the year after the war, Japan reformed its writing: the 1,850 tōyō kanji capped the characters for everyday use, and <em>gendai kanazukai</em> respelled kana to match how people actually spoke rather than how the Heian court had. The division of labour became official — kanji for meaning, hiragana for grammar, katakana for the foreign.',
        mn: 'Дайны дараах жил Япон улс бичгийн шинэчлэл хийжээ. «Тооёо ханз» хэмээх жагсаалт өдөр тутамд хэрэглэх ханзыг 1850 болгон хязгаарлав. <em>«Гэндай канадзукай»</em> журмаар кана бичих дүрмийг Хэйаны үеийн дуудлагаар бус, тухайн үеийн ярианы дуудлагад тааруулан өөрчилжээ. Бичиг бүрийн үүрэг ч мөн албан ёсоор тогтов. Ханз утгыг, хирагана дүрмийг заана, катаканагаар гадаад үгийг бичнэ.'
    },
    'origins.era9.p2': {
        en: 'Then occupation and post-war trade poured English in, and the katakana convention that had been a habit became the flood you see today: コンピューター, テレビ, ハンバーガー.',
        mn: 'Улмаар эзлэлтийн үе, дайны дараах худалдаагаар дамжин англи үг тасралтгүй орж ирэв. Ингэснээр зуршил төдий байсан катакана хэрэглээ өнөөгийнх шиг өргөн хүрээтэй болжээ: コンピューター, テレビ, ハンバーガー.'
    },
    'origins.era9.cap': {
        en: 'Ginza in the post-war decades. Shopfronts are where the new katakana vocabulary became visible to everyone. <em>Wikimedia Commons, public domain.</em>',
        mn: 'Дайны дараах жилүүдийн Гинза. Катаканагаар бичсэн шинэ үгс дэлгүүрийн хаяг дээр олны нүдэнд тусаж эхэлжээ. <em>Wikimedia Commons, нийтийн эзэмшил.</em>'
    },

    // --- kana section ---------------------------------------------------------
    'origins.kana.h': { en: '3 · The Japanese alphabet', mn: '3 · Япон хэлний цагаан толгой' },
    'origins.legend.hiragana': { en: 'hiragana', mn: 'хирагана' },
    'origins.legend.katakana': { en: 'katakana', mn: 'катакана' },
    'origins.legend.kanji': { en: 'source kanji', mn: 'гарал ханз' },

    // The section bar, and the wall's own controls.
    'origins.bar.chronology': { en: 'Chronology', mn: 'Он цагийн товчоон' },
    'origins.kana.shapeNote': {
        en: 'Each vowel row has its own shape — three sides for the a- row, then four, five, six, and the circle the sequence was heading for. A tile tells you its vowel before you read it.',
        mn: 'Эгшиг бүр өөрийн хэлбэртэй: «а» мөр гурвалжин, «и» мөр дөрвөлжин, «у» мөр таван өнцөгт, «э» мөр зургаан өнцөгт, «о» мөр дугуй. Тиймээс үсгийг уншихаас өмнө аль эгшигтэйг нь хэлбэрээр нь таньж болно.'
    },
    'origins.desk.hira': { en: 'hiragana', mn: 'хирагана' },
    'origins.desk.hiraHow': { en: 'a whole character, worn smooth by cursive', mn: 'бүтэн ханз, бичмэл хэлбэрээр жигдэрсэн' },
    'origins.desk.kata': { en: 'katakana', mn: 'катакана' },
    'origins.desk.kataHow': { en: 'one fragment, snapped off', mn: 'ханзны нэг хэсгийг тасдаж авсан' },
    'origins.desk.note': {
        en: 'The two kana of one sound usually come from the same kanji, sometimes from two different ones. Even from the same kanji they look unalike: hiragana smooths the whole character, katakana keeps one piece of it.',
        mn: 'Нэг дуудлагатай хоёр үсэг ихэвчлэн нэг ханзнаас, заримдаа өөр өөр ханзнаас гаралтай. Нэг ханзнаас гаралтай ч хирагана бүтэн ханзыг гүйлгэж бичсэн, катакана ханзны нэг хэсгийг авсан тул хоорондоо төстэй биш байдаг.'
    },
    // Stroke order in the desk (2026-11-29). Claude's drafts, NOT owner copy: open to the owner's
    // rewrite. 'зураас' follows the Dictionary's dict.strokes; the Mongolian is unreviewed.

    'origins.notes.h': { en: 'The eight that need a note', mn: 'Тайлбар хэрэгтэй найман дуудлага' },
    'origins.note.tsu': {
        en: 'English has no ts- at the start of a word, so learners from English struggle badly here. You already have ц. This one is free.',
        mn: 'Англи хэлэнд үгийн эхэнд «ts» авиа байдаггүй тул англи хэлтнүүд энэ дуудлагад ихэд бэрхшээдэг. Монгол хэлэнд «ц» авиа байдаг тул танд энэ дуудлага хүндрэлгүй.'
    },
    'origins.note.chi': {
        en: 'Your ч is very close. Japanese is slightly softer, but nobody will mishear you.',
        mn: 'Монгол «ч» авиатай бараг адил. Япон «чи» арай зөөлөн боловч энэ ялгаа ойлголтод нөлөөлөхгүй.'
    },
    'origins.note.n': {
        en: 'Close to the н at the end of a Mongolian word, but it is a syllable of its own and holds a full beat — にほん is ни-хо-н, three beats.',
        mn: 'Монгол үгийн төгсгөлд орох «н» авиатай төстэй боловч тусдаа нэг үе болж, бүтэн нэг цохилт эзэлдэг. Жишээ нь, にほん гэдэг үг ни-хо-н гэсэн гурван цохилттой.'
    },
    'origins.note.shi': {
        en: 'Softer than Mongolian ш, closer to щ. The tongue sits flatter and further forward.',
        mn: 'Монгол «ш» авианаас зөөлөн, «щ» авиатай ойролцоо дуудагдана. Хэлээ арай хавтгай, урагш байрлуулна.'
    },
    'origins.note.fu': {
        en: 'Not really ф. Bring both lips close and blow between them; your teeth never touch your lip. It lands between ф and х.',
        mn: 'Яг «ф» биш. Хоёр уруулаа ойртуулан хооронд нь агаар үлээхэд гарна. Шүд уруулд огт хүрэхгүй. «Ф», «х» хоёрын дундах авиа юм.'
    },
    'origins.note.ra': {
        en: 'Not the rolled Mongolian р. The tongue taps once — closer to a quick л than to a trill.',
        mn: 'Монгол «р» шиг чичирхийлэхгүй. Хэлний үзүүрээр дээд шүдний ард нэг удаа хөнгөн хүрээд буцна. Тиймээс чичиргээт «р» гэхээсээ илүү хурдан хэлсэн «л» авиатай ойролцоо сонсогдоно.'
    },
    'origins.note.u': {
        en: 'Lips stay flat, not pushed forward. Between у and ү, without the rounding.',
        mn: 'Уруулаа урагш сунгалгүй, хавтгай байлгана. «У», «ү» хоёрын дунд, уруулаа дугуйруулахгүйгээр дуудна.'
    },
    'origins.note.wo': {
        en: 'Written differently, pronounced exactly like お. It only ever appears as a grammatical particle.',
        mn: 'Бичих хэлбэр нь өөр боловч дуудлагаараа お үсэгтэй яг адил. Зөвхөн «-ыг, -ийг» гэсэн утгатай сул үг болж хэрэглэгдэнэ.'
    },

    // --- why katakana ---------------------------------------------------------
    'origins.why.h': { en: '4 · So why are English words in katakana?', mn: '4 · Тэгвэл яагаад англи үгс катаканагаар бичигддэг вэ?' },
    'origins.why.sub': {
        en: 'The usual answer is "that\'s the rule". The real answer is four steps, and once you\'ve seen them the rule is obvious.',
        mn: 'Үүнд ихэвчлэн «дүрэм нь ийм» гэж л хариулдаг. Гэвч жинхэнэ хариулт дөрвөн алхамтай. Тэдгээрийг дараалан үзвэл дүрэм нь өөрөө ойлгомжтой болно.'
    },
    'origins.why1.h': { en: 'Katakana was born as annotation', mn: 'Катакана тэмдэглэл хийх зорилгоор үүссэн' },
    'origins.why1.p': {
        en: 'Monks writing beside somebody else\'s text. From its first day it meant <em>this is a note about the real writing, not the real writing</em>.',
        mn: 'Лам нар бусдын бичсэн судрын захад тэмдэглэл хийхдээ катаканаг хэрэглэж байжээ. Тиймээс катакана анхнаасаа <em>«энэ бол үндсэн бичвэр биш, түүний тухай тэмдэглэл»</em> гэсэн утгатай байв.'
    },
    'origins.why2.h': { en: 'That meaning stuck for a thousand years', mn: 'Энэ утга мянган жилийн турш хадгалагдсан' },
    'origins.why2.p': {
        en: 'Glosses, legal documents, telegrams, technical terms. Always the script that flags something as set apart from ordinary running text.',
        mn: 'Тайлбар, хуулийн баримт бичиг, цахилгаан мэдээ, техникийн нэр томьёог катаканагаар бичдэг байв. Катакана үргэлж энгийн бичвэрээс ялгарах хэсгийг тэмдэглэсээр иржээ.'
    },
    'origins.why3.h': { en: 'Then foreign words arrived in bulk', mn: 'Дараа нь гадаад үгс олноор орж ирсэн' },
    'origins.why3.p': {
        en: 'Meiji Japan needed words for everything Western, and the post-war years brought English by the shipload. These words were, by definition, not ordinary Japanese.',
        mn: 'Мэйжийн үед Японд өрнөдөөс орж ирсэн бүх зүйлийг нэрлэх үг хэрэгтэй болжээ. Дайны дараа англи үг улам олноор нэвтэрсэн. Эдгээр нь угаасаа япон үг биш байв.'
    },
    'origins.why4.h': { en: 'They went into the script that already meant "not ordinary"', mn: 'Эдгээр үгийг «энгийн биш» гэсэн утгатай бичгээр бичих болсон' },
    'origins.why4.p': {
        en: 'No committee decided this. The words needed somewhere to go, and katakana was already doing that job.',
        mn: 'Үүнийг хэн нэгэн тусгайлан шийдээгүй. Шинэ үгсийг ямар нэг бичгээр бичих шаардлагатай байсан бөгөөд катакана энэ үүргийг аль хэдийн гүйцэтгэж байлаа.'
    },
    'origins.why.verdict': {
        en: '<strong>So katakana doesn\'t mean "English".</strong> It means "this word is set apart" — which is also why it takes animal and plant names in biology, onomatopoeia like ドキドキ, company names, and emphasis, the way italics work in Mongolian or English. Foreign words are the biggest group in that category, not the definition of it.',
        mn: '<strong>Тэгэхээр катакана «англи үг» гэсэн утгатай биш.</strong> Харин «энэ үг бусдаасаа ялгаатай» гэсэн утгатай. Тиймээс биологид амьтан, ургамлын нэр, ドキドキ мэтийн дуу дуурайх үг, компанийн нэрийг бичихдээ, мөн үгийг онцлохдоо катаканаг хэрэглэдэг. Энэ нь монгол, англи бичигт налуу үсгийн гүйцэтгэдэг үүрэгтэй адил юм. Гадаад үг бол энэ бүлгийн хамгийн том хэсэг, гэхдээ цорын ганц хэсэг нь биш.'
    },

    // --- next steps -----------------------------------------------------------
    'origins.next.h': { en: 'Where to go next', mn: 'Цаашид юу хийх вэ?' },
    'origins.next.sub': {
        en: 'You now know what the three scripts are for. These tools pick up from here.',
        mn: 'Та гурван бичиг тус бүрийн үүргийг мэдэж авлаа. Одоо эдгээр хэрэгслээр дадлага хийгээрэй.'
    },
    'origins.next.game': {
        en: 'Connect Japanese words to their Mongolian meanings. Start at N5.',
        mn: 'Япон үгийг утга нь тохирох монгол үгтэй холбоно. N5-аас эхлээрэй.'
    },
    'origins.next.phonetics': {
        en: 'Kanji that share a component usually share a reading. Learn them in groups.',
        mn: 'Ижил язгууртай ханзууд ихэвчлэн ижил уншлагатай байдаг. Бүлгээр нь сурвал илүү хурдан цээжилнэ.'
    },
    'origins.next.reading': {
        en: 'Read passages aloud and watch the highlight follow your voice.',
        mn: 'Бичвэрийг чангаар уншихад тодотгол таны дууг дагаж шилжинэ.'
    },

    // ==================================================================================
    // THE 2026-12 REBUILD: three views (Онол / Түүх / Дадлага), each of three parts.
    // EVERY MONGOLIAN STRING BELOW IS A DRAFT BY CLAUDE, written to the audited copy's style
    // (short sentences, narrative past, no suffix hyphens on kanji or quotes) and open to the
    // owner's rewrite, like set.* and tools/grammar-foundation.json. The audited strings above
    // are reused where they fit and are never changed.
    // ==================================================================================

    // --- the view switcher and the three parts of each view ---------------------------
    'origins.view.nav': { en: 'Page sections', mn: 'Хуудасны хэсгүүд' },
    'origins.view.theory': { en: 'Theory', mn: 'Онол' },
    'origins.view.theoryDesc': { en: 'What the three scripts do, and how kana sound', mn: 'Гурван бичгийн үүрэг, кана үсгийн дуудлага' },
    'origins.view.history': { en: 'History', mn: 'Түүх' },
    'origins.view.historyDesc': { en: 'How kana grew out of kanji', mn: 'Кана үсэг ханзнаас үүссэн түүх' },
    'origins.view.practice': { en: 'Practice', mn: 'Дадлага' },
    'origins.view.practiceDesc': { en: 'Writing kana, and the rules for kanji', mn: 'Кана бичих дасгал, ханз бичих дүрэм' },
    'origins.parts.label': { en: 'The three parts of this view', mn: 'Энэ хэсгийн гурван бүлэг' },
    'origins.parts.mini': { en: 'Parts', mn: 'Бүлгүүд' },
    'origins.part.scripts': { en: 'The three scripts', mn: 'Гурван бичиг' },
    'origins.part.deep': { en: 'Deep dive', mn: 'Гүнзгий судлах' },
    'origins.part.alphabet': { en: 'The alphabet', mn: 'Цагаан толгой' },
    'origins.part.th1': { en: 'Their jobs in a sentence', mn: 'Өгүүлбэр дэх үүрэг' },
    'origins.part.th2': { en: 'Use and manners', mn: 'Хэрэглээ, ёс заншил' },
    'origins.part.th3': { en: 'Kana and their sounds', mn: 'Кана, дуудлага' },
    'origins.part.hi1': { en: 'Origins', mn: 'Гарал үүсэл' },
    'origins.part.hi2': { en: 'Timeline', mn: 'Он цагийн товчоон' },
    'origins.part.hi3': { en: 'The kanji behind each kana', mn: 'Кана бүрийн эх ханз' },
    'origins.part.pr1': { en: 'Writing tips', mn: 'Бичих зөвлөгөө' },
    'origins.part.pr2': { en: 'Speed typing', mn: 'Хурдан бичих' },
    'origins.part.pr3': { en: 'Learn to write', mn: 'Бичиж сурах' },

    // --- Онол 01: the sentence demo ------------------------------------------------
    'origins.demo.modeLabel': { en: 'View as', mn: 'Харах хэлбэр' },
    'origins.demo.sentence': { en: 'Sentence', mn: 'Өгүүлбэр' },
    'origins.demo.chart': { en: 'Sort by script', mn: 'Бичгээр ангилах' },
    'origins.demo.hint': { en: 'Tap a word, a column or the name of a script.', mn: 'Үг, багана эсвэл бичгийн нэр дээр дарж үзээрэй.' },

    // --- Онол 02: four topics --------------------------------------------------------
    'origins.deep.h': { en: 'Everyday use', mn: 'Өдөр тутмын хэрэглээ' },
    'origins.deep.sub': { en: 'Numbers, manners, and writing today.', mn: 'Тоо баримт, ёс заншил, орчин үеийн хэрэглээ.' },
    'origins.deck.label': { en: 'Topics', mn: 'Сэдвүүд' },
    'origins.deck.prev': { en: 'Previous topic', mn: 'Өмнөх сэдэв' },
    'origins.deck.next': { en: 'Next topic', mn: 'Дараагийн сэдэв' },
    'origins.deck.t1': { en: 'Shares', mn: 'Хувь хэмжээ' },
    'origins.deck.t2': { en: 'More katakana', mn: 'Катакана өсөлт' },
    'origins.deck.t3': { en: 'Names and work', mn: 'Нэр, ажил' },
    'origins.deck.t4': { en: 'Messages', mn: 'Мессеж' },

    'origins.share.h': { en: 'How much of each script is used?', mn: 'Аль бичиг хэр их хэрэглэгддэг вэ?' },
    'origins.share.p': {
        en: 'Out of every 100 characters of Japanese text, 49 are hiragana, 30 kanji and 7 katakana. The other 14 are punctuation, digits and Latin letters. The mix changes with the kind of text.',
        mn: 'Япон бичвэрийн 100 тэмдэгт тутмын 49 нь хирагана, 30 нь ханз, 7 нь катакана. Үлдсэн 14 нь цэг, таслал, тоо, латин үсэг. Энэ харьцаа бичвэрийн төрлөөс хамаарч өөрчлөгддөг.'
    },
    'origins.share.f1': { en: '<b>Laws and newspapers</b> use the most kanji.', mn: '<b>Хууль, сонинд</b> ханз хамгийн их.' },
    'origins.share.f2': {
        en: '<b>Poetry and parliamentary records</b> lean on hiragana. A parliamentary record is speech written down.',
        mn: '<b>Яруу найраг, хурлын тэмдэглэлд</b> хирагана их. Хурлын тэмдэглэл бол яриаг бичгээр буулгасан бичвэр.'
    },
    'origins.share.f3': { en: '<b>Magazines and blogs</b> use the most katakana.', mn: '<b>Сэтгүүл, блогт</b> катакана их.' },
    'origins.share.figH': { en: '100 characters of each kind of text', mn: 'Бичвэрийн төрөл бүрийн 100 тэмдэгт' },
    'origins.share.sort': { en: 'Sort', mn: 'Эрэмбэлэх' },
    'origins.share.aria': {
        en: 'The share of hiragana, kanji, katakana and other characters in each kind of text. The numbers are in the table below.',
        mn: 'Бичвэрийн төрөл бүрт хирагана, ханз, катакана, бусад тэмдэгтийн эзлэх хувь. Тоог доорх хүснэгтээс харна уу.'
    },
    'origins.share.table': { en: 'Show as a table', mn: 'Хүснэгтээр харах' },
    'origins.share.kind': { en: 'Kind of text', mn: 'Бичвэрийн төрөл' },
    'origins.share.src': {
        en: 'Source: National Institute for Japanese Language and Linguistics (NINJAL), the BCCWJ corpus. Yamazaki Makoto, 2022.',
        mn: 'Эх сурвалж: Японы хэл, хэл шинжлэлийн үндэсний хүрээлэн (NINJAL), BCCWJ корпус. Ямазаки Макото, 2022.'
    },
    'origins.reg.0': { en: 'All text', mn: 'Бүх бичвэр' },
    'origins.reg.1': { en: 'Books', mn: 'Ном' },
    'origins.reg.2': { en: 'Newspapers', mn: 'Сонин' },
    'origins.reg.3': { en: 'Magazines', mn: 'Сэтгүүл' },
    'origins.reg.4': { en: 'Blogs', mn: 'Блог' },
    'origins.reg.5': { en: 'Q&A sites', mn: 'Асуулт хариултын сайт' },
    'origins.reg.6': { en: 'Textbooks', mn: 'Сурах бичиг' },
    'origins.reg.7': { en: 'Laws', mn: 'Хууль' },
    'origins.reg.8': { en: 'Poetry', mn: 'Яруу найраг' },
    'origins.reg.9': { en: 'Parliamentary records', mn: 'Парламентын хурлын тэмдэглэл' },
    'origins.seg.hira': { en: 'Hiragana', mn: 'Хирагана' },
    'origins.seg.kanji': { en: 'Kanji', mn: 'Ханз' },
    'origins.seg.kata': { en: 'Katakana', mn: 'Катакана' },
    'origins.seg.other': { en: 'Other: punctuation, digits, Latin', mn: 'Бусад: цэг, тоо, латин' },

    'origins.trend.h': { en: 'Katakana keeps growing', mn: 'Катакана улам олширч байна' },
    'origins.trend.p1': {
        en: 'Katakana mostly writes words borrowed from other languages. In 1956, 2.9% of the words in magazines were loanwords. By 1994 it was 12.2%, four times as many.',
        mn: 'Катаканаар голдуу гадаад гаралтай үгийг бичдэг. 1956 онд сэтгүүлийн үгийн 2.9% нь гадаад үг байв. 1994 онд энэ нь 12.2% болж, 4 дахин өсчээ.'
    },
    'origins.trend.p2': {
        en: 'In newspapers, 9.4% of all characters are katakana: most in the sports pages, least in the editorials.',
        mn: 'Сонинд катакана нийт тэмдэгтийн 9.4% байдаг. Спортын мэдээнд хамгийн их, редакцийн нийтлэлд хамгийн бага.'
    },
    'origins.trend.aside': {
        en: 'More loanwords make things harder for older readers. In 2020, during the pandemic, many people criticised words like <span lang="ja">オーバーシュート</span> (overshoot) and <span lang="ja">ロックダウン</span> (lockdown) as hard to understand.',
        mn: 'Гадаад үг олширсон нь ахмад хүмүүст хүндрэл учруулдаг. 2020 онд цар тахлын үеэр <span lang="ja">オーバーシュート</span>, <span lang="ja">ロックダウン</span> зэрэг үгийг ойлгомжгүй гэж олон хүн шүүмжилсэн.'
    },
    'origins.trend.fig1': { en: 'Loanwords as a share of words in magazines', mn: 'Сэтгүүлийн үгийн дунд гадаад үгийн эзлэх хувь' },
    'origins.trend.fig2': { en: 'Katakana as a share of characters, by newspaper section', mn: 'Сонины булан бүрт катаканагийн эзлэх хувь' },
    'origins.trend.year': { en: '{y}', mn: '{y} он' },
    'origins.trend.avg': { en: 'Average {v}%', mn: 'Дундаж {v}%' },
    'origins.trend.src': {
        en: 'Sources: Yamazaki and Onuma, 2004 (magazine surveys of 1956 and 1994); Kiryu Rika, NINJAL report 126 (the Mainichi Shimbun, 1994–2003); nippon.com, 2020 (the words of the pandemic).',
        mn: 'Эх сурвалж: Ямазаки, Онума, 2004 (сэтгүүлийн 1956, 1994 оны судалгаа); Кирю Рика, NINJAL-ын 126 дугаар тайлан («Мэйничи» сонин, 1994–2003); nippon.com, 2020 (цар тахлын үеийн үгс).'
    },
    'origins.paper.0': { en: 'Sports', mn: 'Спорт' },
    'origins.paper.1': { en: 'Arts and entertainment', mn: 'Урлаг, шоу' },
    'origins.paper.2': { en: 'International', mn: 'Олон улс' },
    'origins.paper.3': { en: 'General news', mn: 'Ерөнхий мэдээ' },
    'origins.paper.4': { en: 'Science', mn: 'Шинжлэх ухаан' },
    'origins.paper.5': { en: 'Editorials', mn: 'Редакцийн нийтлэл' },
    'origins.paper.6': { en: 'Page two', mn: 'Хоёрдугаар нүүр' },

    'origins.manners.h': { en: 'Names, work and style: which script, when?', mn: 'Нэр, ажил, хэв маяг: аль бичгийг хэзээ сонгох вэ?' },
    'origins.manners.name.h': { en: 'Names', mn: 'Нэр' },
    'origins.manners.name.p1': {
        en: 'A child’s name can be chosen from 2999 kanji, plus hiragana and katakana. A name in kanji is hard to read at a glance, so forms have a <span lang="ja">フリガナ</span> line where you write it again in katakana.',
        mn: 'Хүүхдэд нэр өгөхдөө 2999 ханз, хирагана, катаканаас сонгож болно. Ханзаар бичсэн нэрийн уншлагыг тааж мэдэхэд хэцүү тул маягт бөглөхдөө <span lang="ja">フリガナ</span> гэсэн мөрөнд катаканаар бичнэ.'
    },
    'origins.manners.name.p2': {
        en: 'Foreign names are written in katakana: Batbayar becomes <span lang="ja" class="kata">バトバヤル</span>. Getting the kanji of someone’s name wrong is rude, so check it carefully.',
        mn: 'Гадаад хүний нэрийг катаканаар бичдэг. Батбаяр гэдэг нэр <span lang="ja" class="kata">バトバヤル</span> болно. Хүний нэрийн ханзыг буруу бичих нь ёс бус хэрэг тул сайтар шалгаарай.'
    },
    'origins.manners.work.h': { en: 'Work', mn: 'Ажил' },
    'origins.manners.work.p1': {
        en: 'Official writing follows a government guideline. Under the 2010 guideline, helper words such as <span lang="ja">ください</span>, <span lang="ja">こと</span> and <span lang="ja">とき</span> are written in hiragana.',
        mn: 'Албан бичигт засгийн газрын журмыг баримталдаг. 2010 оны журмаар <span lang="ja">ください</span>, <span lang="ja">こと</span>, <span lang="ja">とき</span> зэрэг туслах үгийг хираганаар бичнэ.'
    },
    'origins.manners.work.p2': {
        en: 'All hiragana looks as if a child wrote it; too much kanji looks stiff.',
        mn: 'Бүх үгийг хираганаар бичвэл хүүхэд бичсэн мэт, ханз хэт их бол хөшүүн харагдана.'
    },
    'origins.manners.style.h': { en: 'Style', mn: 'Хэв маяг' },
    'origins.manners.style.p1': {
        en: 'Besides loanwords, katakana marks a word for emphasis. <span lang="ja">やばい</span> written <span lang="ja">ヤバイ</span> sounds stronger.',
        mn: 'Катаканаар гадаад үгээс гадна онцлох үгийг бичдэг. <span lang="ja">やばい</span> гэдэг үгийг <span lang="ja">ヤバイ</span> гэж бичвэл илүү хүчтэй сонсогдоно.'
    },
    'origins.manners.style.p2': {
        en: 'Company and product names are often in katakana. The company named after the <span lang="ja">豊田</span> (Toyoda) family writes its name <span lang="ja" class="kata">トヨタ</span>.',
        mn: 'Компани, бүтээгдэхүүний нэрийг катаканаар бичих нь элбэг. <span lang="ja">豊田</span> (Тоёода) овгийг компани нь <span lang="ja" class="kata">トヨタ</span> гэж бичдэг.'
    },

    // the message slide: a phone keyboard turns what you type in kana into kanji for you
    'origins.msg.h': { en: 'On a phone, kanji are easy', mn: 'Утсаар бичихэд ханз амархан' },
    'origins.msg.p1': {
        en: 'Nobody draws kanji on a phone or a computer. You type a word’s sound in kana and the keyboard offers the kanji that fit. All you do is pick the right one.',
        mn: 'Утас, компьютер дээр ханзыг зурж бичдэггүй. Үгийн дуудлагыг канаар бичихэд гар өөрөө тохирох ханзыг санал болгодог. Та зөвхөн зөвийг нь сонгоно.'
    },
    'origins.msg.p2': {
        en: 'So messages are full of kanji that are hard to write by hand. Few people can write <span lang="ja">鬱</span> (29 strokes) from memory, but anyone can type it.',
        mn: 'Тиймээс мессежид гараар бичихэд хэцүү ханз ч чөлөөтэй ордог. 29 зураастай <span lang="ja">鬱</span> ханзыг цээжээр бичиж чаддаг хүн цөөн ч утсаар хэн ч бичнэ.'
    },
    'origins.msg.try': { en: 'Pick one of the choices under the word.', mn: 'Үгийн доор гарч ирсэн сонголтоос нэгийг дарж үзээрэй.' },
    'origins.msg.from': { en: 'Yuki', mn: 'Юки' },
    'origins.msg.cands': { en: 'Conversion choices', mn: 'Хөрвүүлэх сонголт' },
    'origins.msg.again': { en: '↺ Type it again', mn: '↺ Дахин бичих' },
    'origins.msg.inMeaning': { en: '“Are you ready for tomorrow’s exam?”', mn: '«Маргаашийн шалгалтад бэлэн үү?»' },
    'origins.msg.outMeaning': { en: '“Dreading it, but I’ll do my best!”', mn: '«Сэтгэл тавгүй байна, гэхдээ хичээнэ!»' },
    'origins.msg.f1': {
        en: '<b>1978.</b> Toshiba announced the JW-10, the first Japanese word processor. It turned kana into kanji, was the size of an office desk and cost 6.3 million yen.',
        mn: '<b>1978 он.</b> Toshiba компани JW-10 нэртэй анхны япон текст боловсруулагчийг зарлав. Канаар бичсэнийг ханз болгон хөрвүүлдэг энэ төхөөрөмж ширээ шиг том, 6.3 сая иенийн үнэтэй байв.'
    },
    'origins.msg.f2': {
        en: '<b>Today.</b> Phones guess the next word too. Type <span lang="ja">あり</span> and it offers <span lang="ja">ありがとう</span>.',
        mn: '<b>Одоо.</b> Утас дараагийн үгийг ч таамагладаг. <span lang="ja">あり</span> гэж бичихэд <span lang="ja">ありがとう</span> гэдэг үгийг санал болгоно.'
    },
    'origins.msg.f3': {
        en: '<b>Handwriting is slipping.</b> In a survey published in 2022, 90.6% said phones and computers change how language is used. The effects named most were “writing by hand less” (89.4%) and “losing the ability to write kanji correctly by hand” (89.0%).',
        mn: '<b>Гараар бичих чадвар суларч байна.</b> 2022 онд нийтэлсэн судалгаанд оролцогчдын 90.6% нь утас, компьютер хэлний хэрэглээнд нөлөөлнө гэж хариулжээ. Хамгийн их дурдсан нөлөө нь «гараар бичих нь багасна» (89.4%), «ханзыг гараар зөв бичих чадвар суларна» (89.0%) байв.'
    },
    'origins.msg.src': {
        en: 'Sources: Agency for Cultural Affairs, Public Opinion Poll on the Japanese Language, 2021 (published 2022); nippon.com (the JW-10).',
        mn: 'Эх сурвалж: Японы Соёлын хэрэг эрхлэх газар, «Япон хэлний тухай олон нийтийн санал асуулга», 2021 (2022 онд нийтэлсэн); nippon.com (JW-10).'
    },

    // --- Онол 03 and Түүх 03: the walls and their desks --------------------------------
    'origins.desk.noteLabel': { en: 'Note:', mn: 'Анхаарах зүйл:' },
    'origins.desk.seeSource': { en: 'See its source kanji →', mn: 'Гарал үүслийн ханзыг харах →' },
    'origins.desk.tryWrite': { en: 'Try writing it →', mn: 'Бичиж үзэх →' },
    'origins.desk.toHira': { en: 'When hiragana formed ↑', mn: 'Хирагана үүссэн үе ↑' },
    'origins.desk.toKata': { en: 'When katakana formed ↑', mn: 'Катакана үүссэн үе ↑' },
    'origins.kanaSrc.h': { en: 'Where each kana came from', mn: 'Кана бүрийн гарал үүсэл' },

    // --- Түүх 01: the family tree ----------------------------------------------------
    'origins.tree.h': { en: 'Where the three scripts came from', mn: 'Гурван бичгийн гарал үүсэл' },
    'origins.tree.sub': {
        en: 'Kanji arrived from abroad, and two kinds of kana branched off from it.',
        mn: 'Ханз гаднаас орж ирж, түүнээс хоёр төрлийн кана салбарлан үүссэн.'
    },
    'origins.tree.man': { en: 'Man’yōgana', mn: 'Манъёгана' },
    'origins.tree.jump': { en: 'See it on the timeline ↓', mn: 'Он цагийн товчоонд үзэх ↓' },

    // --- Түүх 02: the timeline and the why-chain ---------------------------------------
    'origins.tl.prev': { en: 'Previous', mn: 'Өмнөх' },
    'origins.tl.next': { en: 'Next', mn: 'Дараах' },
    'origins.tl.play': { en: '▶ Play', mn: '▶ Тоглуулах' },
    'origins.tl.pause': { en: '❚❚ Pause', mn: '❚❚ Зогсоох' },
    'origins.tl.more': { en: 'More', mn: 'Дэлгэрэнгүй' },
    'origins.lane.kanji': { en: 'kanji', mn: 'ханз' },
    'origins.lane.man': { en: 'man’yōgana', mn: 'манъёгана' },
    'origins.lane.loan': { en: 'loanwords', mn: 'гадаад үг' },
    'origins.era.duoHira': { en: 'literature, everyday writing', mn: 'уран зохиол, өдөр тутмын бичиг' },
    'origins.era.duoKata': { en: 'notes, official writing', mn: 'тэмдэглэл, албан бичиг' },
    'origins.why.next': { en: 'Next step →', mn: 'Дараагийн алхам →' },
    'origins.why.again': { en: '↺ From the start', mn: '↺ Эхнээс' },
    'origins.why.vis2': { en: 'glosses · legal records · telegrams', mn: 'тайлбар · хуулийн баримт · цахилгаан мэдээ' },
    'origins.why.vis4': { en: 'italics', mn: 'налуу үсэг' },

    // --- Дадлага 01: a guide for each script --------------------------------------------
    'origins.guide.h': { en: 'How to write each script', mn: 'Бичиг тус бүрийг хэрхэн бичих вэ?' },
    'origins.guide.sub': {
        en: 'The three scripts come from different places, so each is written differently.',
        mn: 'Гурван бичиг өөр өөр гарал үүсэлтэй тул бичих арга нь ч ялгаатай.'
    },
    'origins.guide.hira.t1h': { en: 'Curved strokes', mn: 'Зураас нь муруй' },
    'origins.guide.hira.t1p': { en: 'Hiragana grew out of flowing brush writing, so its strokes are soft and curved.', mn: 'Хирагана бийрийн гүйлгэн бичгээс үүссэн тул зураас нь зөөлөн, муруй.' },
    'origins.guide.hira.t2h': { en: 'In one movement', mn: 'Нэг дор бичнэ' },
    'origins.guide.hira.t2p': { en: 'Write a looped stroke in one movement, without lifting the pen.', mn: 'Эргэлттэй зураасыг үзгээ өргөлгүй нэг хөдөлгөөнөөр бичнэ.' },
    'origins.guide.hira.t3h': { en: 'Tell them apart by the ending', mn: 'Төгсгөлөөр нь ялга' },
    'origins.guide.hira.t3p': { en: 'Look-alike kana usually differ in their last stroke.', mn: 'Төстэй үсгүүд ихэвчлэн сүүлийн зураасаараа ялгагддаг.' },
    'origins.guide.hira.s1': { en: 'ね (ne) ends in a small loop. れ (re) ends straight, outwards. わ (wa) ends in a wide curve inwards.', mn: 'ね (нэ) төгсгөлдөө жижиг эргэлт хийнэ. れ (рэ) гадагш шулуун гарна. わ (ва) дотогш том муруйна.' },
    'origins.guide.hira.s2': { en: 'ぬ (nu) ends in a loop; め (me) does not.', mn: 'ぬ (ну) төгсгөлдөө эргэлттэй, め (мэ) эргэлтгүй.' },
    'origins.guide.hira.s3': { en: 'る (ru) has a loop at the bottom; ろ (ro) does not.', mn: 'る (ру) доороо эргэлттэй, ろ (ро) эргэлтгүй.' },
    'origins.guide.kata.t1h': { en: 'Straight strokes', mn: 'Зураас нь шулуун' },
    'origins.guide.kata.t1p': { en: 'Katakana came from pieces of kanji, so its strokes are short and straight.', mn: 'Катакана ханзын нэг хэсгээс үүссэн тул зураас нь шулуун, богино.' },
    'origins.guide.kata.t2h': { en: 'Sharp corners', mn: 'Өнцгийг тод гарга' },
    'origins.guide.kata.t2p': { en: 'Turn corners sharply instead of rounding them.', mn: 'Эргэх хэсгийг бөөрөнхийлөлгүй, өнцөгтэй бичнэ.' },
    'origins.guide.kata.t3h': { en: 'Mind the direction', mn: 'Чиглэлийг анхаар' },
    'origins.guide.kata.t3p': { en: 'Look-alike katakana differ in which way their strokes run.', mn: 'Хэлбэр нь адилхан үсгүүд зураасны чиглэлээрээ ялгагддаг.' },
    'origins.guide.kata.s1': {
        en: 'シ (shi) has its two short strokes on the left, ツ (tsu) along the top. シ’s long stroke goes up from the bottom; ツ’s comes down from the top.',
        mn: 'シ (ши) үсгийн хоёр богино зураас зүүн талд, ツ (цу) үсгийнх дээд талд байрлана. シ үсгийн урт зураасыг доороос дээш, ツ үсгийнхийг дээрээс доош бичнэ.'
    },
    'origins.guide.kata.s2': { en: 'ソ (so) draws its long stroke downwards; ン (n) draws it upwards.', mn: 'ソ (со) үсгийн урт зураасыг дээрээс доош, ン (н) үсгийнхийг доороос дээш бичнэ.' },
    'origins.guide.kanji.t1h': { en: 'Follow the order', mn: 'Дарааллыг баримтал' },
    'origins.guide.kanji.t1p': { en: 'Most kanji follow the eight rules below. Know the rules and you can write a new kanji correctly too.', mn: 'Ихэнх ханз доорх найман дүрмийг дагадаг. Дүрмийг нь мэдвэл шинэ ханзыг ч зөв бичнэ.' },
    'origins.guide.kanji.t2h': { en: 'Mind how strokes end', mn: 'Зураасны төгсгөлийг анхаар' },
    'origins.guide.kanji.t2p': { en: 'A stroke ends in one of three ways: a stop (とめ), a hook (はね) or a sweep (はらい).', mn: 'Зураас зогсох (とめ), дэгээдэх (はね), сарних (はらい) гэсэн гурван янзаар төгсдөг.' },
    'origins.guide.kanji.t3h': { en: 'Fit the square', mn: 'Дөрвөлжинд багтаа' },
    'origins.guide.kanji.t3p': { en: 'Every kanji fills the same square. One with many strokes is not written any bigger.', mn: 'Ханз бүр ижил хэмжээтэй дөрвөлжинд багтана. Олон зураастай ханзыг ч томруулж бичдэггүй.' },
    'origins.guide.kanji.s1': { en: '永 (eternity) holds all eight basic brush strokes, which is why calligraphy starts with it.', mn: '永 (мөнх) ханзад бийрийн бичгийн найман үндсэн зураас бүгд орсон байдаг. Тиймээс бийрийн бичгийг энэ ханзаар эхэлж сурдаг.' },
    'origins.guide.kanji.s2': { en: 'とめ: the stroke stops. The vertical stroke of 十.', mn: 'とめ: зураасаа зогсоож дуусгана. 十 ханзын босоо зураас.' },
    'origins.guide.kanji.s3': { en: 'はね: the stroke ends in a hook. The middle stroke of 小.', mn: 'はね: төгсгөлд нь дэгээ гаргана. 小 ханзын голын зураас.' },
    'origins.guide.kanji.s4': { en: 'はらい: the stroke thins out as the pen lifts. Both strokes of 人.', mn: 'はらい: үзгээ өргөх зуураа сарниулж дуусгана. 人 ханзын хоёр зураас.' },
    'origins.rules.h': { en: 'Eight rules of kanji stroke order', mn: 'Ханз бичих найман дүрэм' },
    'origins.rules.sub': {
        en: 'You don’t need to memorise every kanji’s stroke order. Most follow these rules. Tap an example to draw it again.',
        mn: 'Ханз бүрийн зураасны дарааллыг тусад нь цээжлэх шаардлагагүй. Ихэнх ханз эдгээр дүрмийг дагадаг. Жишээн дээр дарвал дахин зурагдана.'
    },
    'origins.rule1.h': { en: 'Top to bottom', mn: 'Дээрээс доош' },
    'origins.rule1.p': { en: 'Start with the top stroke and work down.', mn: 'Дээд зураасаас эхэлж, доош нь дараалан бичнэ.' },
    'origins.rule2.h': { en: 'Left to right', mn: 'Зүүнээс баруун' },
    'origins.rule2.p': { en: 'Write the left-hand strokes and parts first.', mn: 'Зүүн талын зураас, хэсгийг эхэлж бичнэ.' },
    'origins.rule3.h': { en: 'Across, then down', mn: 'Хэвтээ, дараа нь босоо' },
    'origins.rule3.p': { en: 'Where a horizontal and a vertical stroke cross, the horizontal comes first.', mn: 'Хэвтээ, босоо зураас огтлолцвол хэвтээг нь эхэлж бичнэ.' },
    'origins.rule4.h': { en: 'Middle first', mn: 'Голыг нь түрүүлж' },
    'origins.rule4.p': { en: 'In a symmetrical kanji the middle stroke comes first, then the two sides.', mn: 'Тэгш хэмтэй ханзын голын зураасыг эхэлж, дараа нь хоёр талыг бичнэ.' },
    'origins.rule5.h': { en: 'Outside, then inside', mn: 'Гаднаас дотогш' },
    'origins.rule5.p': { en: 'Write the left, top and right of a frame, then what is inside, and close the bottom last.', mn: 'Эхлээд хүрээний зүүн, дээд, баруун талыг, дараа нь дотор талыг бичиж, доод зураасыг хамгийн сүүлд бичнэ.' },
    'origins.rule6.h': { en: 'Left sweep first', mn: 'Зүүн тийш налуу нь түрүүлнэ' },
    'origins.rule6.p': { en: 'A stroke sweeping down to the left comes before one sweeping down to the right.', mn: 'Зүүн доош налсан зураасыг баруун доош налсан зураасаас өмнө бичнэ.' },
    'origins.rule7.h': { en: 'Piercing stroke last', mn: 'Нэвт гарах зураас сүүлд' },
    'origins.rule7.p': { en: 'A stroke that cuts through the whole kanji is written last.', mn: 'Ханзыг бүхэлд нь нэвт огтолсон зураасыг хамгийн сүүлд бичнэ.' },
    'origins.rule8.h': { en: 'Shorter first', mn: 'Богино нь түрүүлнэ' },
    'origins.rule8.p': { en: '右 starts with ノ but 左 with 一: of the two strokes, the shorter one goes first.', mn: '右 ханзад ノ, 左 ханзад 一 зураас эхэлнэ. Хоёр зураасаас аль богино нь түрүүлдэг.' },

    // --- Дадлага 02: speed typing ----------------------------------------------------------
    'origins.type.h': { en: 'Speed typing', mn: 'Хурдан бичих дасгал' },
    'origins.type.sub': {
        en: 'To type Japanese on a computer, you spell the sounds in Latin letters and they turn into kana. Type the words in Latin letters, and set your own time and mistake limit.',
        mn: 'Япон хэлээр компьютерт бичихдээ дуудлагыг латин үсгээр бичихэд кана болж хувирдаг. Үгийг латин үсгээр бичиж, хугацаа, алдааны хязгаараа өөрөө тохируулаарай.'
    },
    'origins.type.what': { en: 'What to type', mn: 'Юу бичих' },
    'origins.type.letters': { en: 'Letters', mn: 'Үсэг' },
    'origins.type.hiraWords': { en: 'Hiragana words', mn: 'Хирагана үг' },
    'origins.type.kataWords': { en: 'Katakana words', mn: 'Катакана үг' },
    'origins.type.time': { en: 'Time', mn: 'Хугацаа' },
    'origins.type.sec': { en: '{n} s', mn: '{n} сек' },
    'origins.type.limit': { en: 'Mistake limit', mn: 'Алдааны хязгаар' },
    'origins.type.unlimited': { en: 'No limit', mn: 'Хязгааргүй' },
    'origins.type.correct': { en: 'Correct kana', mn: 'Зөв кана' },
    'origins.type.misses': { en: 'Mistakes', mn: 'Алдаа' },
    'origins.type.field': { en: 'Type here in Latin letters', mn: 'Латин үсгээр бичих талбар' },
    'origins.type.placeholder': { en: 'Click here and type', mn: 'Энд дарж бичээрэй' },
    'origins.type.start': { en: '▶ Start', mn: '▶ Эхлэх' },
    'origins.type.finish': { en: '■ Finish', mn: '■ Дуусгах' },
    'origins.type.hint': { en: 'Show Latin letters', mn: 'Латин үсгийг харуулах' },
    'origins.type.help': {
        en: 'The clock starts with your first letter. Kana typed with a Japanese keyboard count too.',
        mn: 'Эхний үсгээ бичмэгц цаг явж эхэлнэ. Японы гарын горимоор кана бичвэл бас тооцно.'
    },
    'origins.type.level': { en: 'Level {n}', mn: 'Түвшин {n}' },
    'origins.type.mult': { en: 'points ×{m}', mn: 'оноо ×{m}' },
    'origins.type.next': { en: 'Next: {w}', mn: 'Дараа нь: {w}' },
    'origins.type.endLimit': { en: 'Too many mistakes.', mn: 'Алдааны хязгаар хэтэрлээ.' },
    'origins.type.endTime': { en: 'Time is up.', mn: 'Хугацаа дууслаа.' },
    'origins.type.endSelf': { en: 'You finished the round.', mn: 'Дасгалыг дуусгалаа.' },
    'origins.type.points': { en: 'points', mn: 'оноо' },
    'origins.type.record': { en: 'New best!', mn: 'Шинэ дээд амжилт!' },
    'origins.type.perMin': { en: 'Per minute', mn: 'Минутад' },
    'origins.type.kanaN': { en: '{n} kana', mn: '{n} кана' },
    'origins.type.acc': { en: 'Accuracy', mn: 'Нарийвчлал' },
    'origins.type.lvl': { en: 'Level', mn: 'Түвшин' },
    'origins.type.rankUp': { en: 'New rank: <b>{r}</b>', mn: 'Цол ахилаа: <b>{r}</b>' },
    'origins.type.again': { en: '↺ Again', mn: '↺ Дахин' },
    'origins.type.harder': { en: 'Next level →', mn: 'Дараагийн түвшин →' },
    'origins.type.ready': {
        en: 'Accuracy is above 95%. Try a tighter mistake limit or a shorter time.',
        mn: 'Нарийвчлал 95%-иас дээш байна. Алдааны хязгаарыг чангалах эсвэл хугацааг богиносгоод үзээрэй.'
    },
    'origins.type.progress': { en: 'Your progress', mn: 'Таны ахиц' },
    'origins.type.xp': { en: '{n} points', mn: '{n} оноо' },
    'origins.type.nextRank': { en: 'next rank at {n}', mn: 'дараагийн цол {n}' },
    'origins.type.toNext': { en: 'Progress to the next rank', mn: 'Дараагийн цол хүртэл' },
    'origins.type.bestH': { en: 'Best with these settings', mn: 'Энэ тохиргооны дээд амжилт' },
    'origins.type.bestLine': { en: '<b>{s}</b> points · {k} kana a minute · {a}%', mn: '<b>{s}</b> оноо · минутад {k} кана · {a}%' },
    'origins.type.none': { en: 'No attempts yet.', mn: 'Одоохондоо оролдлого алга.' },
    'origins.type.lastH': { en: 'Recent rounds ({n})', mn: 'Сүүлийн {n} оролдлого' },
    'origins.type.sparkAria': { en: 'Scores of recent rounds: {list}', mn: 'Сүүлийн оролдлогын оноо: {list}' },
    'origins.type.firstHint': { en: 'Finish a first round to see it here.', mn: 'Эхний оролдлогоо хийгээд энд харна уу.' },
    'origins.type.formula': {
        en: 'Points = correct kana × 10 × accuracy × the level’s multiplier. The shorter the time and the tighter the mistake limit, the higher the level.',
        mn: 'Оноо = зөв кана × 10 × нарийвчлал × түвшний үржвэр. Хугацаа богино, алдааны хязгаар чанга байх тусам түвшин өндөр.'
    },
    'origins.rank.0': { en: 'Beginner', mn: 'Эхлэгч' },
    'origins.rank.1': { en: 'Learner', mn: 'Суралцагч' },
    'origins.rank.2': { en: 'Trainee', mn: 'Дадлагажигч' },
    'origins.rank.3': { en: 'Practised', mn: 'Гаршсан' },
    'origins.rank.4': { en: 'Fast hands', mn: 'Хурдан гар' },
    'origins.rank.5': { en: 'Master', mn: 'Мастер' },

    // --- Дадлага 03: the drawing pad -------------------------------------------------------
    'origins.draw.h': { en: 'Learn to write the alphabet', mn: 'Цагаан толгойгоо бичиж сурах' },
    'origins.draw.sub': {
        en: 'Watch the stroke order on the model first, then write it yourself in the pad beside it. Each stroke is checked by where it starts and ends, and your score is saved.',
        mn: 'Эхлээд жишээн дээрх зураасны дарааллыг ажиглаад, дараа нь хажуугийн талбарт өөрөө бичээрэй. Зураас бүрийн эхлэх, төгсөх цэгийг шалгаж, оноог тань хадгална.'
    },
    'origins.draw.replay': { en: '↻ Show again', mn: '↻ Дахин үзүүлэх' },
    'origins.draw.pick': { en: 'Choose another character', mn: 'Өөр үсэг сонгох' },
    'origins.draw.pad': { en: 'Writing pad', mn: 'Бичих талбар' },
    'origins.draw.undo': { en: '↶ Undo', mn: '↶ Буцаах' },
    'origins.draw.clear': { en: 'Clear', mn: 'Арилгах' },
    'origins.draw.ghost': { en: 'Show the model', mn: 'Загвар харуулах' },
    'origins.draw.next': { en: 'Next character →', mn: 'Дараагийн үсэг →' },
    'origins.draw.close': { en: 'Close', mn: 'Хаах' },
    'origins.draw.strokes': { en: '{n} strokes', mn: '{n} зураас' },
    'origins.draw.start': { en: 'Start with the first stroke.', mn: 'Эхний зураасаас эхлээрэй.' },
    'origins.draw.redo': { en: '{n} of the strokes need another try.', mn: '{n} зураасыг дахин бичээд үзээрэй.' },
    'origins.draw.perfect': { en: 'Well done! Every stroke is right.', mn: 'Маш сайн! Бүх зураас зөв байна.' },
    'origins.draw.extra': { en: 'Too many strokes. This one has {n}.', mn: 'Зураас илүү байна. Энэ үсэг {n} зураастай.' },
    'origins.draw.best': { en: 'Best {b} · tries {n}', mn: 'Дээд оноо {b} · {n} оролдлого' },
    'origins.draw.tried': { en: '{n} tried · average {a}', mn: '{n} үсэг оролдсон · дундаж {a} оноо' },
    'origins.draw.note': {
        en: 'A character counts as learned at 70 points or more. Scores are kept on this device, and in your account while you are signed in.',
        mn: '70-аас дээш оноо авсан үсгийг сурсанд тооцно. Оноо энэ төхөөрөмжид, нэвтэрсэн үед бүртгэлд тань хадгалагдана.'
    },
    'origins.kg.0': { en: 'Brush basics', mn: 'Бийрийн бичгийн үндэс' },
    'origins.kg.1': { en: 'Numbers', mn: 'Тоо' },
    'origins.kg.2': { en: 'Time', mn: 'Цаг хугацаа' },
    'origins.kg.3': { en: 'People and the body', mn: 'Хүн, бие' },
    'origins.kg.4': { en: 'Nature', mn: 'Байгаль' },
    'origins.kg.5': { en: 'Place and size', mn: 'Байрлал, хэмжээ' },
    'origins.kg.6': { en: 'School and actions', mn: 'Сургууль, үйл' },

    // --- the 2026-12 rebuild: three lenses x three scripts ---------------------
    // EVERY MONGOLIAN STRING IN THIS BLOCK IS A DRAFT BY CLAUDE, open to the owner's rewrite.
    // Lens names are origins.view.*, script names origins.seg.*; era titles are the owner's era<n>.*.
    'origins.v.core': { en: 'The Japanese alphabet', mn: 'Япон хэлний цагаан толгой' },
    'origins.v.open': { en: 'Click to open', mn: 'Дарж нээнэ үү' },
    'origins.v.gate': { en: 'Choose a way in', mn: 'Аль талаас нь үзэх вэ?' },
    'origins.v.back': { en: 'back', mn: 'буцах' },
    'origins.v.q0': { en: 'What is it for?', mn: 'Юунд хэрэглэгддэг вэ?' },
    'origins.v.q1': { en: 'Where did it come from?', mn: 'Хаанаас үүссэн бэ?' },
    'origins.v.q2': { en: 'How is it written?', mn: 'Хэрхэн бичих вэ?' },
    'origins.v.ask0': { en: 'What is {s} for?', mn: '{s} юунд хэрэглэгддэг вэ?' },
    'origins.v.ask1': { en: 'Where did {s} come from?', mn: '{s} хаанаас үүссэн бэ?' },
    'origins.v.ask2': { en: 'How is {s} written?', mn: '{a} хэрхэн бичих вэ?' },
    'origins.v.acc.h': { en: 'hiragana', mn: 'Хираганаг' },
    'origins.v.acc.a': { en: 'katakana', mn: 'Катаканаг' },
    'origins.v.acc.k': { en: 'kanji', mn: 'Ханзыг' },
    'origins.v.eye': { en: '{l} · {n} / 3', mn: '{l} · {n} / 3' },
    'origins.v.scripts': { en: 'Scripts', mn: 'Бичгүүд' },
    'origins.v.lead.0h': { en: 'Hiragana is the base of a sentence: every grammatical piece is written in it.', mn: 'Хирагана бол өгүүлбэрийн суурь: дүрмийн хэсэг бүхэн үүгээр бичигдэнэ.' },
    'origins.v.lead.0a': { en: 'Katakana is the marked script: it sets apart words from abroad, and sounds.', mn: 'Катакана бол онцлох бичиг: гаднаас орсон үг, дуу авиаг ялгаж харуулна.' },
    'origins.v.lead.0k': { en: 'Kanji is the script of meaning: one character stands for one idea.', mn: 'Ханз бол утгын бичиг: нэг тэмдэгт нэг утгыг илэрхийлнэ.' },
    'origins.v.lead.1h': { en: 'Hiragana grew in the 800s out of kanji written fast with a brush.', mn: 'Хирагана 800-аад онд ханзыг бийрээр гүйлгэн бичсээр үүссэн.' },
    'origins.v.lead.1a': { en: 'Katakana grew in the 800s out of single pieces cut from kanji.', mn: 'Катакана 800-аад онд ханзын нэг хэсгийг товчилж авснаар үүссэн.' },
    'origins.v.lead.1k': { en: 'Kanji came from China in the 400s, by way of the Korean peninsula.', mn: 'Ханз 400-аад онд Хятадаас Солонгосын хойгоор дамжин орж ирсэн.' },
    'origins.v.lead.2h': { en: 'Hiragana has 46 letters, drawn in soft, curving strokes.', mn: 'Хирагана 46 үсэгтэй, зураас нь муруй, зөөлөн.' },
    'origins.v.lead.2a': { en: 'Katakana has 46 letters, drawn in straight, angular strokes.', mn: 'Катакана 46 үсэгтэй, зураас нь шулуун, өнцөгтэй.' },
    'origins.v.lead.2k': { en: 'Kanji number in the thousands, but every one follows the same rules.', mn: 'Ханз хэдэн мянгаараа, гэхдээ бүгд ижил дүрмээр бичигддэг.' },

    'origins.v.pt.0h1': { en: 'Particles', mn: 'Сул үг' },
    'origins.v.pt.0h1p': { en: 'They join the parts of a sentence.', mn: 'Өгүүлбэрийн хэсгүүдийг холбоно.' },
    'origins.v.pt.0h2': { en: 'Word endings', mn: 'Үгийн төгсгөл' },
    'origins.v.pt.0h2p': { en: 'The part after the kanji, which changes form.', mn: 'Ханзын араас залгагдаж, хувирдаг хэсэг.' },
    'origins.v.pt.0h3': { en: 'Words without kanji', mn: 'Ханзгүй үг' },
    'origins.v.pt.0h3p': { en: 'Words that are not written in kanji.', mn: 'Ханзаар бичдэггүй үгс.' },
    'origins.v.pt.0a1': { en: 'Foreign words', mn: 'Гадаад үг' },
    'origins.v.pt.0a1p': { en: 'A word borrowed from another language.', mn: 'Өөр хэлнээс орж ирсэн үг.' },
    'origins.v.pt.0a2': { en: 'Sounds', mn: 'Дуу авиа' },
    'origins.v.pt.0a2p': { en: 'A word that imitates a sound: here, a pounding heart.', mn: 'Дуу чимээг дуурайсан үг. Энд зүрхний цохилт.' },
    'origins.v.pt.0a3': { en: 'Foreign names', mn: 'Гадаад нэр' },
    'origins.v.pt.0a3p': { en: 'Names of foreign countries and cities.', mn: 'Гадаад улс, хотын нэр.' },
    'origins.v.pt.0k1': { en: 'Meaning', mn: 'Утга' },
    'origins.v.pt.0k1p': { en: 'The core of a noun, which carries its meaning.', mn: 'Нэр үгийн утгыг агуулсан гол хэсэг.' },
    'origins.v.pt.0k2': { en: 'Verb stems', mn: 'Үйл үгийн үндэс' },
    'origins.v.pt.0k2p': { en: 'The first part of a verb, which carries its meaning.', mn: 'Үйл үгийн утгыг агуулсан эхний хэсэг.' },
    'origins.v.pt.0k3': { en: 'Names', mn: 'Хүн, газрын нэр' },
    'origins.v.pt.0k3p': { en: 'Names of people and places are written in kanji.', mn: 'Хүн, газрын нэрийг ханзаар бичдэг.' },
    'origins.v.pt.1x1': { en: 'Source', mn: 'Эх сурвалж' },
    'origins.v.pt.1x2': { en: 'Shape', mn: 'Хэлбэр' },
    'origins.v.pt.1x1p': { en: 'Kanji used only for their sound, not their meaning.', mn: 'Ханзыг утгагүйгээр, зөвхөн дуудлагаар нь ашигласан бичиг.' },
    'origins.v.pt.1x3': { en: 'Use', mn: 'Хэрэглээ' },
    'origins.v.pt.1h2p': { en: 'A whole kanji written fast with a brush.', mn: 'Бүтэн ханзыг бийрээр гүйлгэн бичсэн.' },
    'origins.v.pt.1h3p': { en: 'Poems, letters and tales at the Heian court.', mn: 'Хэйаны ордны шүлэг, захидал, үлгэр.' },
    'origins.v.pt.1a2p': { en: 'One piece of a kanji, kept.', mn: 'Ханзын нэг хэсгийг авсан.' },
    'origins.v.pt.1a3p': { en: 'Monks used katakana to note readings in the margins of scripture.', mn: 'Лам нар бусдын бичсэн судрын захад тэмдэглэл хийхдээ катаканаг хэрэглэж байжээ.' },
    'origins.v.pt.1k1p': { en: 'Chinese characters came by way of this Korean kingdom.', mn: 'Хятад ханз Солонгосын энэ улсаар дамжин орж ирсэн.' },
    'origins.v.pt.1k2p': { en: 'A Japanese word was attached to the Chinese reading, so one kanji came to have two.', mn: 'Хятад дуудлага дээр япон үг нэмэгдсэн тул нэг ханз хоёр дуудлагатай болсон.' },
    'origins.v.pt.1k3p': { en: 'At first people wrote in Chinese, which did not fit their own language.', mn: 'Эхэндээ хятад хэлээр бичдэг байв. Бичиг нь хэлэндээ таарсангүй.' },
    'origins.v.pt.2h1': { en: 'Curved strokes', mn: 'Зураас нь муруй' },
    'origins.v.pt.2h1p': { en: 'Hiragana grew out of brush cursive, so its strokes are soft and curved.', mn: 'Хирагана бийрийн гүйлгэн бичгээс үүссэн тул зураас нь зөөлөн, муруй.' },
    'origins.v.pt.2h2': { en: 'In one movement', mn: 'Нэг дор бичнэ' },
    'origins.v.pt.2h2p': { en: 'Write a loop in one motion, without lifting the pen.', mn: 'Эргэлттэй зураасыг үзгээ өргөлгүй нэг хөдөлгөөнөөр бичнэ.' },
    'origins.v.pt.2h3': { en: 'Tell them by the ending', mn: 'Төгсгөлөөр нь ялга' },
    'origins.v.pt.2h3p': { en: 'Look-alike letters usually differ in their last stroke.', mn: 'Төстэй үсгүүд ихэвчлэн сүүлийн зураасаараа ялгагддаг.' },
    'origins.v.pt.2a1': { en: 'Straight strokes', mn: 'Зураас нь шулуун' },
    'origins.v.pt.2a1p': { en: 'Katakana grew out of pieces of kanji, so its strokes are short and straight.', mn: 'Катакана ханзын нэг хэсгээс үүссэн тул зураас нь шулуун, богино.' },
    'origins.v.pt.2a2': { en: 'Sharp corners', mn: 'Өнцгийг тод гарга' },
    'origins.v.pt.2a2p': { en: 'Turn the corners sharply; do not round them.', mn: 'Эргэх хэсгийг бөөрөнхийлөлгүй, өнцөгтэй бичнэ.' },
    'origins.v.pt.2a3': { en: 'Mind the direction', mn: 'Чиглэлийг анхаар' },
    'origins.v.pt.2a3p': { en: 'Letters of the same shape differ in which way their strokes run.', mn: 'Хэлбэр нь адилхан үсгүүд зураасны чиглэлээрээ ялгагддаг.' },
    'origins.v.pt.2k1': { en: 'Keep the order', mn: 'Дарааллыг баримтал' },
    'origins.v.pt.2k1p': { en: 'Most kanji follow eight rules. Know them and new kanji come out right too.', mn: 'Ихэнх ханз найман дүрмийг дагадаг. Дүрмийг нь мэдвэл шинэ ханзыг ч зөв бичнэ.' },
    'origins.v.pt.2k2': { en: 'Stroke endings', mn: 'Зураасны төгсгөл' },
    'origins.v.pt.2k2p': { en: 'A stroke ends in one of these three ways.', mn: 'Зураас эдгээр гурван янзын аль нэгээр төгсдөг.' },
    'origins.v.pt.2k3': { en: 'Fit the square', mn: 'Дөрвөлжинд багтаа' },
    'origins.v.pt.2k3p': { en: 'Every kanji fits the same square.', mn: 'Ханз бүр ижил хэмжээтэй дөрвөлжинд багтана.' },

    'origins.v.set.h1': { en: 'ね ends in a small loop, れ goes straight out, わ curves inward.', mn: 'ね төгсгөлдөө жижиг эргэлт хийнэ. れ гадагш шулуун гарна. わ дотогш том муруйна.' },
    'origins.v.set.h2': { en: 'ぬ ends in a loop, め does not.', mn: 'ぬ төгсгөлдөө эргэлттэй, め эргэлтгүй.' },
    'origins.v.set.h3': { en: 'る loops at the bottom, ろ does not.', mn: 'る доороо эргэлттэй, ろ эргэлтгүй.' },
    'origins.v.set.a1': { en: 'シ has its two short strokes on the left, ツ along the top.', mn: 'シ үсгийн хоёр богино зураас зүүн талд, ツ үсгийнх дээд талд байрлана.' },
    'origins.v.set.a2': { en: 'The long stroke of ソ runs down from the top, the long stroke of ン up from the bottom.', mn: 'ソ үсгийн урт зураасыг дээрээс доош, ン үсгийнхийг доороос дээш бичнэ.' },
    'origins.v.set.a3': { en: 'タ has a short stroke inside, ク does not.', mn: 'タ дотроо нэг богино зураастай, ク зураасгүй.' },
    'origins.v.set.k1': { en: 'とめ, the stop: the upright of 十 stops dead.', mn: 'とめ: 十 ханзын босоо зураас зогсож дуусна.' },
    'origins.v.set.k2': { en: 'はね, the hook: the middle stroke of 小 ends in a hook.', mn: 'はね: 小 ханзын голын зураас дэгээгээр дуусна.' },
    'origins.v.set.k3': { en: 'はらい, the sweep: both strokes of 人 sweep away.', mn: 'はらい: 人 ханзын хоёр зураас сарниж дуусна.' },

    'origins.v.kj.0': { en: 'Pictures', mn: 'Зураг' },
    'origins.v.kj.0p': { en: 'Drawn from the thing itself.', mn: 'Юмны дүрсийг зурсан.' },
    'origins.v.kj.1': { en: 'Signs', mn: 'Тэмдэг' },
    'origins.v.kj.1p': { en: 'An idea shown by a mark.', mn: 'Санааг тэмдгээр заасан.' },
    'origins.v.kj.2': { en: 'Compounds', mn: 'Нийлмэл' },
    'origins.v.kj.2p': { en: 'Two meanings put together.', mn: 'Хоёр утгыг нийлүүлсэн.' },
    'origins.v.kj.3': { en: 'Meaning + sound', mn: 'Утга + дуу' },
    'origins.v.kj.3p': { en: 'One part gives the meaning, the other the sound.', mn: 'Нэг хэсэг нь утга, нөгөө нь дуудлага.' },

    'origins.v.meaning': { en: 'Meaning', mn: 'Утга' },
    'origins.v.reading': { en: 'Reading', mn: 'Дуудлага' },
    'origins.v.source': { en: 'Source kanji', mn: 'Эх ханз' },
    'origins.v.viaMan': { en: 'It grew out of it by way of man\'yōgana.', mn: 'Манъёганаар дамжин үүссэн.' },
    'origins.v.strokes': { en: 'Strokes', mn: 'Зураас' },
    'origins.v.watch': { en: 'Watch the order, then write it on the pad.', mn: 'Дарааллыг нь хараад бичих талбарт бичээрэй.' },
    'origins.v.inSentence': { en: 'In one sentence', mn: 'Нэг өгүүлбэрт' },
    'origins.v.per100': { en: 'Per 100 characters', mn: '100 тэмдэгт тутамд' },
    'origins.v.most': { en: 'Most', mn: 'Хамгийн их' },
    'origins.v.least': { en: 'Least', mn: 'Хамгийн бага' },
    'origins.v.shareAria': { en: '{s}: {n} of every 100 characters', mn: '{s}: 100 тэмдэгт тутамд {n}' },
    'origins.v.path': { en: "One character's path", mn: 'Нэг тэмдэгтийн зам' },
    'origins.v.timeline': { en: 'Through time', mn: 'Он цагийн дагуу' },
    'origins.v.c.kanji': { en: 'Kanji', mn: 'Ханз' },
    'origins.v.c.kanjiS': { en: 'a Chinese character', mn: 'Хятад тэмдэгт' },
    'origins.v.c.man': { en: "Man'yōgana", mn: 'Манъёгана' },
    'origins.v.c.manS': { en: 'only the sound “{r}”', mn: 'зөвхөн «{r}» дуудлага' },
    'origins.v.c.h': { en: 'written in cursive', mn: 'гүйлгэн бичсэн' },
    'origins.v.c.a': { en: 'one piece kept', mn: 'нэг хэсгийг авсан' },
    'origins.v.c.zh': { en: 'Chinese character', mn: 'Хятад ханз' },
    'origins.v.c.on': { en: '音 · Chinese reading', mn: '音 · хятад дуудлага' },
    'origins.v.c.onS': { en: 'borrowed from Chinese', mn: 'Хятад дуудлагаас авсан' },
    'origins.v.c.kun': { en: '訓 · Japanese word', mn: '訓 · япон үг' },
    'origins.v.c.kunR': { en: 'Japanese reading', mn: 'япон дуудлага' },
    'origins.v.c.onR': { en: 'Chinese reading', mn: 'хятад дуудлага' },
    'origins.v.c.kunS': { en: 'a Japanese word attached', mn: 'Япон үгийг оноосон' },
    'origins.v.era.1': { en: 'No writing', mn: 'Бичиггүй' },
    'origins.v.era.2': { en: 'Kanji arrive', mn: 'Ханз ирэв' },
    'origins.v.era.3': { en: 'Mismatch', mn: 'Зөрүү' },
    'origins.v.era.4': { en: "Man'yōgana", mn: 'Манъёгана' },
    'origins.v.era.5': { en: 'Hiragana', mn: 'Хирагана' },
    'origins.v.era.6': { en: 'Katakana', mn: 'Катакана' },
    'origins.v.era.7': { en: 'Two scripts', mn: 'Хоёр бичиг' },
    'origins.v.era.8': { en: 'Loanwords', mn: 'Гадаад үгс' },
    'origins.v.era.9': { en: 'The rules', mn: 'Дүрэм' },
    'origins.v.mine': { en: 'This era is part of the story of {s}.', mn: '{s} энэ үетэй холбоотой.' },
    'origins.v.prev': { en: '‹ Previous', mn: '‹ Өмнөх' },
    'origins.v.next': { en: 'Next ›', mn: 'Дараах ›' },
    'origins.v.tryIt': { en: 'Try writing it', mn: 'Бичиж үзээрэй' },
    'origins.v.lookalike': { en: 'Easy to confuse', mn: 'Андуурч болох' },
    'origins.v.learned': { en: 'Learned: {g} / {n}', mn: 'Сурсан: {g} / {n}' },
// --- the 2026-12-17 page: scripts, a clean grid, one page per letter, one per origin kanji ---
    // EVERY MONGOLIAN STRING BELOW IS A DRAFT BY CLAUDE, open to the owner's rewrite.
    'mod.or.hero': { en: 'The letter', mn: 'Үсэг' },
    'mod.or.origin': { en: 'Kanji of origin', mn: 'Гарал үүслийн ханз' },
    'mod.or.sound': { en: 'Sound', mn: 'Дуудлага' },
    'mod.or.practice': { en: 'Writing practice', mn: 'Бичих дасгал' },
    'origins.n.lead': { en: 'Pick a script. Every letter has its own page: where it came from, how it sounds, and a pad to write it on.', mn: 'Бичгээ сонгоно уу. Үсэг бүр өөрийн гарал, дуудлага, бичих дасгалтай тусдаа хуудастай.' },
    'origins.n.countKana': { en: '{n} letters', mn: '{n} үсэг' },
    'origins.n.countK': { en: '{n} kanji', mn: '{n} ханз' },
    'origins.n.where': { en: 'Where you are', mn: 'Таны байгаа хэсэг' },
    'origins.n.pick': { en: 'Open a letter to see its own page.', mn: 'Үсгээ дарж тусдаа хуудсыг нь нээнэ үү.' },
    'origins.n.kanjiN': { en: '{n} kanji', mn: '{n} ханз' },
    // the kanji grid's search and its four orders (2026-12-17); the Mongolian is a Claude draft
    'origins.n.search': { en: 'Search the kanji', mn: 'Ханз хайх' },
    'origins.n.searchPh': { en: 'Kanji, reading, meaning or strokes', mn: 'Ханз, дуудлага, утга эсвэл зураасны тоо' },
    'origins.n.sortBy': { en: 'Sort by', mn: 'Эрэмбэлэх' },
    'origins.n.sort.rel': { en: 'Relevance', mn: 'Хамаарал' },
    'origins.n.sort.cat': { en: 'Category', mn: 'Ангилал' },
    'origins.n.sort.eff': { en: 'Efficiency', mn: 'Үр ашиг' },
    'origins.n.sort.pho': { en: 'Phonetics', mn: 'Дуудлага' },
    'origins.n.sort.rel.note': { en: 'Commonest first, by how often each appears in newspapers.', mn: 'Хамгийн түгээмэл нь эхэндээ: сонинд хэр олон гардгаар нь эрэмбэлсэн.' },
    'origins.n.sort.relQ.note': { en: 'Best matches first.', mn: 'Хамгийн сайн тохирсон нь эхэндээ.' },
    'origins.n.sort.cat.note': { en: 'Grouped by theme: numbers, time, politics, daily life and more.', mn: 'Сэдвээр нь бүлэглэсэн: тоо, цаг хугацаа, улс төр, өдөр тутмын амьдрал гэх мэт.' },
    'origins.n.th.num': { en: 'Numbers and amounts', mn: 'Тоо, хэмжээ' },
    'origins.n.th.time': { en: 'Time and seasons', mn: 'Цаг хугацаа, улирал' },
    'origins.n.th.place': { en: 'Places and directions', mn: 'Газар, чиглэл' },
    'origins.n.th.nature': { en: 'Nature and weather', mn: 'Байгаль, цаг агаар' },
    'origins.n.th.living': { en: 'Animals and plants', mn: 'Амьтан, ургамал' },
    'origins.n.th.body': { en: 'Body and health', mn: 'Бие махбод, эрүүл мэнд' },
    'origins.n.th.people': { en: 'People and family', mn: 'Хүн, гэр бүл' },
    'origins.n.th.daily': { en: 'Daily life: home, food, things', mn: 'Өдөр тутмын амьдрал: гэр, хоол, эд зүйл' },
    'origins.n.th.action': { en: 'Actions and movement', mn: 'Үйл хөдлөл' },
    'origins.n.th.mind': { en: 'Thought, feeling and speech', mn: 'Бодол, сэтгэл, яриа' },
    'origins.n.th.culture': { en: 'Learning, arts and religion', mn: 'Боловсрол, урлаг, шашин' },
    'origins.n.th.work': { en: 'Work, money and industry', mn: 'Ажил, мөнгө, үйлдвэр' },
    'origins.n.th.state': { en: 'Politics, law and war', mn: 'Улс төр, хууль, дайн' },
    'origins.n.th.quality': { en: 'Qualities, shapes and colours', mn: 'Шинж чанар, хэлбэр, өнгө' },
    'origins.n.th.general': { en: 'General and abstract', mn: 'Ерөнхий ойлголт' },
    'origins.n.sort.eff.note': { en: 'The most use for the fewest strokes first: how common a kanji is, weighed against the strokes it takes to write.', mn: 'Цөөн зураасаар их хэрэглэгддэг нь эхэндээ: ханз хэр түгээмэл болохыг бичих зураасных нь тоотой харьцуулсан.' },
    'origins.n.sort.pho.note': { en: 'Grouped by the part that carries the sound: kanji sharing it often share a reading.', mn: 'Дуудлагыг заадаг хэсгээр нь бүлэглэсэн: энэ хэсэг нь ижил ханзууд ихэвчлэн ижил дуудлагатай байдаг.' },
    'origins.n.phoNone': { en: 'No shared sound part', mn: 'Дуудлагын нийтлэг хэсэггүй' },
    'origins.n.phoFail': { en: 'The sound groups could not be loaded, so the kanji are shown by theme.', mn: 'Дуудлагын бүлгийг ачаалж чадсангүй. Тиймээс ханзыг сэдвээр нь харуулж байна.' },
    'origins.n.loading': { en: 'Loading…', mn: 'Ачаалж байна…' },
    'origins.n.noMatch': { en: 'No kanji matches “{q}”.', mn: '«{q}» гэсэн хайлтад тохирох ханз олдсонгүй.' },
    'origins.n.letterH': { en: '{g}, {s}', mn: '{g}, {s}' },
    'origins.n.origin': { en: 'Kanji of origin', mn: 'Гарал үүслийн ханз' },
    'origins.n.originK': { en: 'How it was made', mn: 'Хэрхэн үүссэн бэ?' },
    'origins.n.originHint': { en: 'Open a kanji for its history', mn: 'Ханзыг дарж түүхийг нь үзнэ үү' },
    'origins.n.openStory': { en: 'Its history', mn: 'Түүхийг нь үзэх' },
    'origins.n.fromH': { en: 'Hiragana: {k} written fast with a brush', mn: 'Хирагана: {k} ханзыг бийрээр гүйлгэж бичсэн' },
    'origins.n.fromA': { en: 'Katakana: one piece of {k} kept', mn: 'Катакана: {k} ханзын нэг хэсгийг авсан' },
    'origins.n.parts': { en: 'Put together from {p}', mn: 'Хэсгүүд нь: {p}' },
    'origins.n.shapep': { en: 'Began as a picture', mn: 'Анх нэг зургаас үүссэн' },
    'origins.n.shapes': { en: 'Began as a sign', mn: 'Анх нэг тэмдгээс үүссэн' },
    'origins.n.borrowed': { en: 'Came from Chinese with its sound and meaning', mn: 'Хятад бичгээс дуудлага, утгатайгаа хамт орж ирсэн' },
    'origins.n.sound': { en: 'Sound', mn: 'Дуудлага' },
    'origins.n.listen': { en: 'Listen', mn: 'Сонсох' },
    'origins.n.slow': { en: 'Listen slowly', mn: 'Удаан сонсох' },
    'origins.n.says': { en: 'Said “{r}”.', mn: '«{r}» гэж дуудна.' },
    'origins.n.noVoice': { en: 'This device has no Japanese voice, so it may read the letter wrongly or not at all.', mn: 'Энэ төхөөрөмжид японоор уншдаг дуу хоолой алга. Тиймээс үсгийг буруу уншиж эсвэл огт уншихгүй байж магадгүй.' },
    'origins.n.practice': { en: 'Writing practice', mn: 'Бичих дасгал' },
    'origins.n.storyOf': { en: 'The story of {k}', mn: '{k} ханзын түүх' },
    'origins.n.leadH': { en: 'Used only for its sound and written ever faster with a brush, it became {g}.', mn: 'Энэ ханзыг зөвхөн дуудлагаар нь ашиглаж, бийрээр гүйлгэн бичсээр {g} болжээ.' },
    'origins.n.leadA': { en: 'Monks kept one piece of it, and that piece became {g}.', mn: 'Лам нар энэ ханзын нэг хэсгийг тасалж авснаар {g} болжээ.' },
    'origins.n.leadKp': { en: 'This kanji was put together from {p}.', mn: 'Энэ ханз {p} хэсгүүдээс нийлж үүссэн.' },
    'origins.n.leadKpic': { en: 'This kanji began as a picture of the thing it names.', mn: 'Энэ ханз анх нэрлэж буй зүйлийнхээ зургаас үүссэн.' },
    'origins.n.leadKs': { en: 'This kanji began as a simple sign.', mn: 'Энэ ханз анх нэг энгийн тэмдгээс үүссэн.' },
    'origins.n.leadKb': { en: 'This kanji came from Chinese with its sound and meaning, and Japanese gave it a word of its own as well.', mn: 'Энэ ханз хятад бичгээс дуудлага, утгатайгаа хамт орж иржээ. Японд түүнд өөрийн үгийг бас оноожээ.' },
    'origins.n.partsLab': { en: 'Its parts', mn: 'Хэсгүүд' },
    'origins.n.partsS': { en: 'joined into one', mn: 'нийлж нэг болсон' },
    'origins.n.pathH': { en: 'How it became the letter', mn: 'Үсэг болсон зам' },
    'origins.n.timeH': { en: 'Timeline', mn: 'Цаг хугацааны шугам' },
    'origins.n.backTo': { en: 'Back to {g}', mn: '{g} үсэг рүү буцах' },
});

