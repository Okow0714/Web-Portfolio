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

    'origins.demo.reading': {
        en: 'Watashi wa Mongoru de nihongo o benkyō shimasu.',
        mn: 'Ваташи ва Монгору дэ нихонго о бэнкёо шимасу.'
    },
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
    'origins.kana.sub': {
        en: 'Tap any tile to see its romaji and the character it was cut down from. Hiragana and katakana share a sound, so they share a tile.',
        mn: 'Аль нэг нүд дээр дарвал тухайн үсгийн дуудлага, гарал үүслийн ханз харагдана. Хирагана, катакана хоёр ижил дуудлагатай тул нэг нүдэнд хамт байрлана.'
    },
    'origins.legend.hiragana': { en: 'hiragana', mn: 'хирагана' },
    'origins.legend.katakana': { en: 'katakana', mn: 'катакана' },
    'origins.legend.mongolian': { en: 'Mongolian', mn: 'монгол' },
    'origins.legend.kanji': { en: 'source kanji', mn: 'гарал ханз' },

    // The section bar, and the wall's own controls.
    'origins.bar.label': { en: 'Page sections', mn: 'Хуудасны хэсгүүд' },
    'origins.bar.scripts': { en: 'Three scripts', mn: 'Гурван бичиг' },
    'origins.bar.chronology': { en: 'Chronology', mn: 'Он цагийн товчоон' },
    'origins.bar.kana': { en: 'The kana wall', mn: 'Канагийн хана' },
    'origins.bar.why': { en: 'Why katakana', mn: 'Яагаад катакана' },
    'origins.kana.show': { en: 'Shown on the wall', mn: 'Ханан дээр харуулах' },
    'origins.kana.shapeNote': {
        en: 'Each vowel row has its own shape — three sides for the a- row, then four, five, six, and the circle the sequence was heading for. A tile tells you its vowel before you read it.',
        mn: 'Эгшиг бүр өөрийн хэлбэртэй: «а» мөр гурвалжин, «и» мөр дөрвөлжин, «у» мөр таван өнцөгт, «э» мөр зургаан өнцөгт, «о» мөр дугуй. Тиймээс үсгийг уншихаас өмнө аль эгшигтэйг нь хэлбэрээр нь таньж болно.'
    },
    'origins.desk.empty': { en: 'Pick a tile from the wall.', mn: 'Ханан дээрх нүднээс сонгоно уу.' },
    'origins.desk.hira': { en: 'hiragana', mn: 'хирагана' },
    'origins.desk.hiraHow': { en: 'a whole character, worn smooth by cursive', mn: 'бүтэн ханз, бичмэл хэлбэрээр жигдэрсэн' },
    'origins.desk.kata': { en: 'katakana', mn: 'катакана' },
    'origins.desk.kataHow': { en: 'one fragment, snapped off', mn: 'ханзны нэг хэсгийг тасдаж авсан' },
    'origins.desk.note': {
        en: 'The two kana of one sound usually come from the same kanji, sometimes from two different ones. Even from the same kanji they look unalike: hiragana smooths the whole character, katakana keeps one piece of it.',
        mn: 'Нэг дуудлагатай хоёр үсэг ихэвчлэн нэг ханзнаас, заримдаа өөр өөр ханзнаас гаралтай. Нэг ханзнаас гаралтай ч хирагана бүтэн ханзыг гүйлгэж бичсэн, катакана ханзны нэг хэсгийг авсан тул хоорондоо төстэй биш байдаг.'
    },
    'origins.desk.keys': { en: 'The arrow keys move along the wall.', mn: 'Сумтай товчоор ханан дээгүүр шилжинэ.' },
    // Stroke order in the desk (2026-11-29). Claude's drafts, NOT owner copy: open to the owner's
    // rewrite. 'зураас' follows the Dictionary's dict.strokes; the Mongolian is unreviewed.
    'origins.desk.strokes': { en: 'Stroke order', mn: 'Зураасны дараалал' },
    'origins.desk.strokeAgain': { en: 'Draw again', mn: 'Дахин зурах' },
    'origins.desk.strokeNumbers': { en: 'Stroke numbers', mn: 'Зураасны дугаар' },
    'origins.desk.strokeTally': { en: '{n} / {t} strokes', mn: '{n} / {t} зураас' },
    'origins.desk.strokeAlt': { en: '{c} drawn stroke by stroke', mn: '{c} үсгийг зураас зураасаар нь зурж байна' },

    'origins.notes.h': { en: 'The eight that need a note', mn: 'Тайлбар хэрэгтэй найман дуудлага' },
    'origins.notes.sub': {
        en: 'Most of the table is a clean swap. These are where the Mongolian letter is close but not exact — and three of them are where you start ahead of English speakers.',
        mn: 'Хүснэгтийн ихэнх нь шууд солигдоно. Эдгээр нь монгол үсэг ойролцоо ч яг таарахгүй тохиолдлууд — гурвыг нь та англи хэлтнээс илүү амархан хэлнэ.'
    },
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
});
