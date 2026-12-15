// Dashboard (dashboard.html)-specific translation strings. Extends window.I18N_STRINGS, which
// i18n-strings-shared.js must have already created (loaded first in dashboard.html).
Object.assign(window.I18N_STRINGS, {
    // 'dash.titleSub' lives in i18n-strings-shared.js, not here -- it's referenced from the
    // nav on every page, not just this one, and a page-scoped file only loads on its own page.
    'dash.guestTitle': { en: 'Log in to see your dashboard', mn: 'Хянах самбараа үзэхийн тулд нэвтэрнэ үү' },
    'dash.guestBody': { en: 'Your progress, score, and account settings all live here once you have an account.', mn: 'Бүртгэлтэй болмогц таны явц, оноо, бүртгэлийн тохиргоо бүгд энд харагдана.' },

    'dash.save': { en: 'Save', mn: 'Хадгалах' },
    'dash.cancel': { en: 'Cancel', mn: 'Цуцлах' },
    // Shown in place of a bar's "3 / 60" when the query behind it failed. It has to be clearly not
    // a number, because the thing it replaces is a number and a zero here reads as lost progress.
    'dash.progressUnavailable': {
        en: 'Couldn\'t load — check your connection',
        mn: 'Ачаалж чадсангүй — холболтоо шалгана уу',
    },
    'dash.nameSaved': { en: 'Saved', mn: 'Хадгалагдлаа' },
    'dash.nameSaveFailed': { en: "Couldn't save — try again.", mn: 'Хадгалж чадсангүй — дахин оролдоно уу.' },

    'dash.yourScore': { en: 'Your Score', mn: 'Таны оноо' },
    'dash.you': { en: 'You', mn: 'Та' },
    'dash.average': { en: 'Average', mn: 'Дундаж' },
    'dash.scoreNote': { en: '{n} points per tool for full completion (Word Match, Grammar Connect, Dokkai Reader), 3,000 max. Compared against every registered user.', mn: 'Хэрэгсэл бүрийг бүрэн дуусгавал {n} оноо (Үг холбох дасгал, Дүрэм холбох, Уншлагын дадлага), дээд тал нь 3,000. Бүх бүртгэлтэй хэрэглэгчийн дундажтай харьцуулж харуулав.' },
    'dash.usersCounted': { en: 'Based on {n} registered users.', mn: 'Бүртгэлтэй {n} хэрэглэгчийн дата дээр үндэслэсэн.' },

    'dash.tools.game': { en: 'Word Match', mn: 'Үг холбох дасгал' },
    'dash.tools.grammar': { en: 'Grammar Connect', mn: 'Дүрэм холбох' },
    'dash.tools.reading': { en: 'Dokkai Reader', mn: 'Уншлагын дадлага' },
    'dash.streak.title': { en: 'Study streak', mn: 'Суралцсан өдрийн цуваа' },
    'dash.streak.todayDone': { en: 'Practised today. The last 14 days are shown below.', mn: 'Өнөөдөр дасгал хийсэн байна. Сүүлийн 14 өдөр доор харагдана.' },
    'dash.streak.todayLeft': { en: 'Practise today to keep it going.', mn: 'Үргэлжлүүлэхийн тулд өнөөдөр дасгал хийгээрэй.' },
    'dash.streak.none': { en: 'No streak yet. Practise on two days in a row to start one.', mn: 'Одоогоор цуваа алга. Дараалсан хоёр өдөр дасгал хийвэл эхэлнэ.' },
    'dash.due.title': { en: 'Due for review', mn: 'Давтах цаг нь болсон үгс' },
    'dash.due.some': { en: 'words you missed are ready to review again.', mn: 'алдсан үг тань дахин давтахад бэлэн боллоо.' },
    'dash.due.none': { en: 'Nothing due yet. Words you miss will show up here.', mn: 'Одоогоор давтах үг алга. Алдсан үгс тань энд гарч ирнэ.' },
    'dash.due.nextTomorrow': { en: 'All caught up. The next word comes due tomorrow.', mn: 'Бүгдийг нь давтсан байна. Дараагийн үг маргааш давтагдана.' },
    'dash.due.nextIn': { en: 'All caught up. The next word comes due in {n} days.', mn: 'Бүгдийг нь давтсан байна. Дараагийн үг {n} хоногийн дараа давтагдана.' },
    'dash.due.cta': { en: 'Review now →', mn: 'Одоо давтах →' },
    'dash.due.sub': {
        en: 'A word you miss comes back straight away, then after 1, 3, 7, 16, 35 and 90 days each time you get it right. Miss it again and it starts over.',
        mn: 'Алдсан үг тань тэр даруй дахин гарч ирэх бөгөөд зөв хариулах бүрд 1, 3, 7, 16, 35, 90 хоногийн дараа давтагдана. Дахин алдвал эхнээсээ эхэлнэ.',
    },
    'dash.levelsDone': { en: '{done} / {total} levels', mn: '{done} / {total} шат' },
    'dash.textsDone': { en: '{done} / {total} texts', mn: '{done} / {total} текст' },
    'dash.continue': { en: 'Continue →', mn: 'Үргэлжлүүлэх →' },

    'dash.missed.practise': { en: 'Practise these in Word Match →', mn: 'Эдгээрийг «Үг холбох дасгал» дээр давтах →' },
    'dash.missed.h': { en: 'Words you keep missing', mn: 'Байнга алддаг үгс' },
    'dash.missed.sub': {
        en: 'Counted from every wrong pair in Word Match and every word skipped in Dokkai Reader. Grammar has its own list below.',
        mn: '«Үг холбох» дээр буруу холбосон хос, «Уншлагын дадлага» дээр алгасасан үг бүрээс тоолсон. Дүрмийн жагсаалт доор тусдаа байна.'
    },
    'dash.gmissed.h': { en: 'Grammar you keep missing', mn: 'Байнга алддаг дүрмүүд' },
    'dash.gmissed.sub': {
        en: 'Counted per grammar point, not per sentence — every sentence teaching 〜ざるをえない counts toward the same one.',
        mn: 'Өгүүлбэр тус бүрээр биш, дүрэм тус бүрээр тоолсон — 〜ざるをえない-г заасан бүх өгүүлбэр нэг дүрэм дээр нэмэгдэнэ.'
    },
    'dash.gmissed.empty': {
        en: 'Nothing here yet. Play a Grammar Connect level and anything you trip over will show up.',
        mn: 'Одоохондоо юу ч алга. «Дүрэм холбох» шат тоглоод үзвэл бүдэрсэн бүхэн чинь энд гарч ирнэ.'
    },
    'dash.gmissed.practise': { en: 'Drill these in Grammar Connect →', mn: 'Эдгээрийг «Дүрэм холбох» дээр давтах →' },
    'dash.missed.empty': {
        en: 'Nothing here yet. Play a level and anything you trip over will show up.',
        mn: 'Одоохондоо юу ч алга. Нэг шат тоглоод үзвэл бүдэрсэн бүхэн чинь энд гарч ирнэ.'
    },
    'dash.missed.times': { en: 'missed {n}×', mn: '{n} удаа алдсан' },
    'dash.missed.picked': { en: 'you picked {word}', mn: 'оронд нь {word} гэж сонгосон' },

    // Names of the page's blocks while it is arranged (modules.js). Drafts by Claude.
    'mod.dash.profile': { en: 'Profile', mn: 'Хувийн мэдээлэл' },
    'mod.dash.tools': { en: 'Your tools', mn: 'Хэрэгслүүд' },
    'dash.accountTitle': { en: 'Account settings', mn: 'Бүртгэлийн тохиргоо' },
    'dash.accountBody': { en: 'Your email, language, and account deletion are managed from the account menu. Password resets go through "Forgot password?" on the log-in screen.', mn: 'И-мэйл, хэл, бүртгэл устгах зэргийг бүртгэлийн цэснээс удирдана. Нууц үгээ сэргээхийг нэвтрэх цонхны "Нууц үгээ мартсан уу?" холбоосоор хийнэ.' },
    'dash.editName': { en: 'Edit display name', mn: 'Харагдах нэрийг засах' },
    'dash.openAccountMenu': { en: 'Open Settings', mn: 'Тохиргоо нээх' },
});
