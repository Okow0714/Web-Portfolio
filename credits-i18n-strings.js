// Credits & Sources (credits.html)-specific translation strings. Extends window.I18N_STRINGS,
// which i18n-strings-shared.js must have already created (loaded first in credits.html).
Object.assign(window.I18N_STRINGS, {
    'credits.title': { en: 'Credits & Sources', mn: 'Эх сурвалж ба зохиогчийн эрх' },
    'credits.licensing.h': { en: 'Licensing', mn: 'Лицензүүд' },
    'credits.licensing.p': {
        en: "This site's code is MIT licensed. Seven of its data files — <code>game-words.js</code>, <code>phonetics-data.js</code>, <code>phonetics-kanji-index.js</code>, <code>kanji-index.js</code>, <code>reading-alts.js</code>, <code>verb-index.js</code> and <code>mnjp-senses.js</code> — carry data derived from Kanjium, KANJIDIC2 and JMdict and are therefore offered under <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 4.0</a>, the same licence those sources use. The full terms, including the third-party notices, are in the <a href=\"https://github.com/Okow0714/Web-Portfolio/blob/main/LICENSE\" target=\"_blank\" rel=\"noopener\">LICENSE file</a>.",
        mn: "Энэ сайтын код MIT лицензтэй. Долоон өгөгдлийн файл — <code>game-words.js</code>, <code>phonetics-data.js</code>, <code>phonetics-kanji-index.js</code>, <code>kanji-index.js</code>, <code>reading-alts.js</code>, <code>verb-index.js</code>, <code>mnjp-senses.js</code> — Kanjium, KANJIDIC2 ба JMdict-ээс гаралтай мэдээлэл агуулдаг тул тэдгээртэй ижил <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 4.0</a> лицензээр тархаана. Бүрэн нөхцөл, гуравдагч талын мэдэгдлүүдийг <a href=\"https://github.com/Okow0714/Web-Portfolio/blob/main/LICENSE\" target=\"_blank\" rel=\"noopener\">LICENSE файлаас</a> үзнэ үү.",
    },
    'credits.intro': {
        en: "Every dataset and photo used across this site's tools, credited in one place — the short version lives in every page's footer, this is the full version.",
        mn: 'Энэ сайтын хэрэгслүүдэд ашигласан өгөгдөл, гэрэл зургийн эх сурвалж бүрийг нэг дор жагсаав — товч хувилбар нь хуудас бүрийн хөл хэсэгт байдаг, энэ бол бүрэн хувилбар юм.',
    },

    'credits.dataSources.h': { en: 'Dictionary & language data', mn: 'Толь бичиг ба хэлний өгөгдөл' },
    'credits.kanjiumMeta': { en: 'kanji & phonetic-family data', mn: 'ханз ба дуудлагын бүлгийн өгөгдөл' },
    // KanjiVG (2026-11-29): Claude's draft, open to the owner's rewrite. Its stroke files keep its licence.
    'credits.kanjivgMeta': { en: 'stroke order for kanji and kana, by Ulrich Apel. The stroke files built from it are CC BY-SA 3.0 too', mn: 'ханз болон канагийн зураасны дараалал, Ulrich Apel. Үүнээс гаргасан зураасны файлууд мөн CC BY-SA 3.0 лицензтэй' },
    // JMdict (2026-12-15): Claude's draft, open to the owner's rewrite.
    'credits.jmdictMeta': { en: 'other spellings of each Dokkai Reader word, so the voice matcher accepts how a phone writes it, and the English meanings, parts of speech and verb groups in the dictionary, from the Electronic Dictionary Research and Development Group', mn: 'Уншлагын дадлагын үг бүрийг өөрөөр бичих хэлбэрүүд. Утас үгийг өөрөөр бичсэн ч дуу таних хэсэг танихын тулд ашигладаг. Мөн толь бичгийн үг бүрийн англи утга, үгийн аймаг, үйл үг бүрийн бүлэг. Electronic Dictionary Research and Development Group-аас' },
    'credits.kanjidicMeta': { en: 'kanji readings, meanings and stroke counts, from the Electronic Dictionary Research and Development Group', mn: 'ханзны дуудлага, утга, зураасны тоо — Electronic Dictionary Research and Development Group-аас' },
    'credits.tatoebaMeta': { en: 'example sentences', mn: 'жишээ өгүүлбэрүүд' },
    'credits.kanjiFreqMeta': { en: 'usage ranking', mn: 'хэрэглээний зэрэглэл' },

    'credits.bundled.h': { en: 'Bundled typefaces & code', mn: 'Хамт нийлүүлсэн фонт ба код' },
    'credits.bundled.note': {
        en: 'These are served from this site rather than from their vendors’ content networks, so that opening a page doesn’t send your IP address to a third party. The font licence text ships alongside them in <code>fonts/OFL.txt</code>.',
        mn: 'Эдгээрийг үйлдвэрлэгчийнх нь сүлжээнээс биш, энэ сайтаас өөрөөс нь дуудаж байгаа тул хуудас нээхэд таны IP хаяг гуравдагч этгээдэд очихгүй. Фонтын лицензийн эх бичвэрийг <code>fonts/OFL.txt</code> дотор хамт нийлүүлсэн.'
    },

    'credits.origins.h': { en: 'Kana Origins — historical photography', mn: 'Кана үсэг — түүхэн гэрэл зураг' },
    'credits.origins.note': {
        en: 'All sourced from Wikimedia Commons, resized and re-compressed for use here; no other changes made. The read-order diagram in the same section is drawn in HTML rather than reproduced from any source.',
        mn: 'Бүгд Wikimedia Commons-оос авсан бөгөөд энд ашиглахын тулд хэмжээг өөрчилж, дахин шахсанаас өөр өөрчлөлт ороогүй. Уг хэсэгт байгаа уншлагын дарааллын зургийг эх сурвалжаас хуулаагүй, HTML-ээр шинээр зуржээ.'
    },

    'credits.wgPhotos.h': { en: 'Word Match — background photography', mn: 'Үг холбох дасгал — дэвсгэр гэрэл зураг' },
    'credits.wgPhotos.note': {
        en: 'All sourced from Wikimedia Commons, resized and re-compressed for use here; no other changes made. Each level uses one of the ten photos above, cycling every 10 levels, shown faded behind the board.',
        mn: 'Бүгд Wikimedia Commons-оос авсан бөгөөд энд ашиглахын тулд хэмжээг өөрчилж, дахин шахсанаас өөр өөрчлөлт ороогүй. Шат бүр дээрх арван зургийн нэгийг ашигладаг бөгөөд 10 шат тутамд солигдож, самбарын ард бүдэгхэн харагдана.',
    },
    'credits.wgNight.h': { en: 'Word Match — night backgrounds (dark mode)', mn: 'Үг холбох дасгал — шөнийн дэвсгэр зураг (бараан загвар)' },
    'credits.wgNight.note': {
        en: 'Shown in place of the daytime photographs above when the site is in dark mode. Sourced from Wikimedia Commons, resized and re-compressed for use here; no other changes made. No night photograph of Hikone Castle exists on Commons, so that level shows Hirosaki Castle instead.',
        mn: 'Сайт бараан загвартай үед дээрх өдрийн зургуудын оронд харагдана. Wikimedia Commons-оос авсан бөгөөд энд ашиглахын тулд хэмжээг өөрчилж, дахин шахсанаас өөр өөрчлөлт ороогүй. Commons дээр Хиконэ цайзын шөнийн зураг байхгүй тул тэр шатанд Хиросаки цайзыг харуулна.'
    },
});
