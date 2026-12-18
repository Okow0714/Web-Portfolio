// Shared translation strings used across every non-portfolio page: masthead nav, account menu,
// auth/account modals, and the shared footer. Loaded before each page's own <page>-i18n-strings.js
// file, which extends this same window.I18N_STRINGS object with page-specific keys.
window.I18N_STRINGS = {

    // The skip link: the first thing a keyboard reaches on every page, invisible until focused.
    // Without it, tabbing to the page content means tabbing past the whole masthead -- brand, two
    // nav groups and their dropdowns, language switch, theme switch, account button -- on every
    // single page, every single time.
    'a11y.brandHome': { en: 'Khan Japanese, Japanese study tools: home', mn: 'Khan Japanese, Япон хэл сурах хэрэгсэл: нүүр хуудас' },
    'brand.role': { en: 'Japanese study tools', mn: 'Япон хэл сурах хэрэгсэл' },
    'a11y.footerHome': { en: 'Khan Japanese - home', mn: 'Khan Japanese — нүүр хуудас' },
    'a11y.mainNav': { en: 'Main', mn: 'Үндсэн цэс' },
    'a11y.accountMenu': { en: 'Account menu', mn: 'Бүртгэлийн цэс' },
    'a11y.sections': { en: 'Sections', mn: 'Хэсгүүд' },
    'a11y.skipToContent': { en: 'Skip to content', mn: 'Үндсэн хэсэг рүү шилжих' },

    // Shown when a profile row has no display_name. Matches handle_new_user()'s own default, which
    // names people "Reader NNNN" -- deliberately neutral, because profiles is reachable by others
    // in places and a name derived from an email is not.
    'account.defaultName': { en: 'Reader', mn: 'Уншигч' },

    // Visually hidden labels for the two word-search fields. Both had only a placeholder, which is
    // not a label: it disappears the moment you type, and it is not a reliable accessible name.
    'a11y.wordSearchLabel': { en: 'Search for a word', mn: 'Үг хайх' },

    // Generic "game shell" keys shared by any timed level-based game page (currently game.html
    // and grammar.html). Keep these here, not in a page-scoped strings file -- a page-scoped
    // file only loads on its own page, so a key referenced across pages must live where both
    // can reach it.
    'game.levels': { en: 'Levels', mn: 'Шатууд' },
    'game.time': { en: 'Time', mn: 'Хугацаа' },
    'game.startMatch': { en: 'Start Match', mn: 'Дасгал эхлүүлэх' },
    'game.backToLevels': { en: 'Back to Levels', mn: 'Шатууд руу буцах' },
    'game.logInToSave': { en: 'Log In to Save', mn: 'Хадгалахын тулд нэвтрэх' },
    'game.levelComplete': { en: 'Level Complete!', mn: 'Шат дууслаа!' },
    'game.timesUp': { en: "Time's Up!", mn: 'Цаг дууслаа!' },
    'game.firstClear': { en: 'First clear on this level!', mn: 'Энэ шатыг анх удаа дуусгалаа!' },
    'game.nextLevel': { en: 'Next Level', mn: 'Дараагийн шат' },
    'game.playAgain': { en: 'Play Again', mn: 'Дахин тоглох' },
    'game.newBestSaved': { en: 'New best saved!', mn: 'Шинэ дээд амжилт хадгалагдлаа!' },
    'game.resultSaved': { en: 'Result saved.', mn: 'Үр дүн хадгалагдлаа.' },
    'game.levelN': { en: 'Level {n}', mn: '{n}-р шат' },

    'nav.portfolio': { en: 'About Me', mn: 'Миний тухай' },
    'nav.qualifications': { en: 'Qualifications', mn: 'Мэргэшил' },
    'nav.resume': { en: 'Resume', mn: 'Намтар' },
    // Study Path is linked from the hub and the footer, not the masthead nav: it is a route through
    // the tools rather than a tool. (The row was also full until the 2026-09-16 regrouping.)
    'nav.studyPath': { en: 'Study Path', mn: 'Сурах зам' },
    // Drawer-only: on a phone the brand opens the menu instead of going home.
    'nav.home': { en: 'Home', mn: 'Нүүр' },
    'nav.kanaOrigins': { en: 'Kana Origins', mn: 'Канагийн үүсэл' },
    'nav.wordGame': { en: 'Word Match', mn: 'Үг холбох дасгал' },
    'nav.n5Beginner': { en: 'N5 · Beginner', mn: 'N5 · Анхан шат' },
    'nav.n4Elementary': { en: 'N4 · Elementary', mn: 'N4 · Суурь шат' },
    'nav.n3Intermediate': { en: 'N3 · Intermediate', mn: 'N3 · Дунд шат' },
    'nav.n2UpperIntermediate': { en: 'N2 · Upper Intermediate', mn: 'N2 · Ахисан дунд шат' },
    'nav.n1Advanced': { en: 'N1 · Advanced', mn: 'N1 · Гүнзгий шат' },
    'nav.dokkaiReader': { en: 'Dokkai Reader', mn: 'Уншлагын дадлага' },
    'nav.phoneticsFamily': { en: 'Phonetics Family', mn: 'Дуудлагын бүлэг' },
    'nav.grammarConnect': { en: 'Grammar Connect', mn: 'Дүрэм холбох' },
    'nav.dictionary': { en: 'Dictionary', mn: 'Толь бичиг' },
    'nav.tools': { en: 'Main tools', mn: 'Үндсэн туслахууд' },
    // The page's own heading is the full "Чөлөөт цагаараа"; the bar has room for two words at most
    // in Mongolian, and "Чөлөөт цаг" is the phrase on its own.
    'dash.titleSub': { en: 'Dashboard', mn: 'Хянах самбар' },

    'auth.loginHint': { en: 'Log in to save your progress across visits.', mn: 'Явцаа хадгалахын тулд нэвтэрнэ үү.' },
    'auth.logIn': { en: 'Log In', mn: 'Нэвтрэх' },
    'auth.signUp': { en: 'Sign Up', mn: 'Бүртгүүлэх' },
    'auth.signedInAs': { en: 'Signed in as', mn: 'Нэвтэрсэн:' },
    'auth.logOut': { en: 'Log Out', mn: 'Гарах' },
    'auth.email': { en: 'Email', mn: 'И-мэйл' },
    'auth.password': { en: 'Password', mn: 'Нууц үг' },
    // Two-step verification at sign-in (2026-11-19). Mongolian drafted by Claude, to be rewritten.
    'auth.mfaTitle': { en: 'Two-step verification', mn: 'Хоёр шаттай баталгаажуулалт' },
    'auth.mfaNote': { en: 'Enter the 6-digit code from your authenticator app.', mn: 'Баталгаажуулах аппаас 6 оронтой кодоо оруулна уу.' },
    'auth.mfaCode': { en: 'Code', mn: 'Код' },
    'auth.mfaVerify': { en: 'Verify', mn: 'Баталгаажуулах' },
    'auth.mfaCancel': { en: 'Use another account', mn: 'Өөр бүртгэлээр нэвтрэх' },
    'auth.mfaWrong': { en: 'That code did not work. Check the app and try the newest code.', mn: 'Код тохирсонгүй. Аппаас хамгийн сүүлийн кодыг аваад дахин оролдоно уу.' },
    'auth.forgotPassword': { en: 'Forgot password?', mn: 'Нууц үгээ мартсан уу?' },
    'auth.agreeToTerms': {
        en: 'I agree to the <a href="terms.html" target="_blank" rel="noopener">Terms of Service</a> and <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a>',
        mn: 'Би <a href="terms.html" target="_blank" rel="noopener">Үйлчилгээний нөхцөл</a> болон <a href="privacy.html" target="_blank" rel="noopener">Нууцлалын бодлого</a>-ыг зөвшөөрч байна'
    },
    'auth.continueWith': { en: 'Continue with {provider}', mn: '{provider}-ээр үргэлжлүүлэх' },
    'auth.orEmail': { en: 'or use an email address', mn: 'эсвэл и-мэйлээр' },
    'auth.providerTerms': {
        en: 'Continuing with a provider means you agree to the Terms of Service and the Privacy Policy.',
        mn: 'Үйлчилгээ сонгон үргэлжлүүлснээр Үйлчилгээний нөхцөл болон Нууцлалын бодлогыг зөвшөөрч байна гэж үзнэ.',
    },
    'auth.needAccount': { en: 'Need an account? Sign up', mn: 'Бүртгэлгүй юу? Бүртгүүлэх' },
    'auth.haveAccount': { en: 'Already have an account? Log in', mn: 'Бүртгэлтэй юу? Нэвтрэх' },
    'auth.enterEmailFirst': { en: 'Enter your email above first, then click "Forgot password?" again.', mn: 'Эхлээд дээрх и-мэйл хаягаа оруулаад "Нууц үгээ мартсан уу?" дээр дахин дарна уу.' },
    'auth.resetLinkSent': { en: 'If that email has an account, a password reset link is on its way.', mn: 'Хэрэв энэ и-мэйлээр бүртгэл байгаа бол нууц үг сэргээх холбоос очих болно.' },
    'auth.checkEmailToConfirm': { en: 'Check your email to confirm your account, then log in.', mn: 'Бүртгэлээ баталгаажуулахын тулд и-мэйлээ шалгаад дараа нь нэвтэрнэ үү.' },

    'account.details': { en: 'Account details', mn: 'Бүртгэлийн мэдээлэл' },
    'account.readingLabel': { en: 'Furigana shown as', mn: 'Фуригана юугаар харагдах' },
    'account.readingNote': {
        en: 'The small readings above kanji. Useful if you are still learning kana — the Japanese itself never changes.',
        mn: 'Ханзны дээр гарах жижиг уншлага. Кана сурч байгаа бол тустай — япон бичвэр өөрөө огт өөрчлөгдөхгүй.'
    },

    'theme.auto': { en: 'Auto', mn: 'Авто' },
    'theme.light': { en: 'Light', mn: 'Цайвар' },
    'theme.dark': { en: 'Dark', mn: 'Бараан' },
    'theme.switchLabel': { en: 'Appearance: {mode}. Tap to change.', mn: 'Харагдах байдал: {mode}. Солихын тулд дарна уу.' },
    'account.darkerLabel': { en: 'Darker theme', mn: 'Илүү бараан загвар' },
    'account.darkerNote': {
        en: 'Drops the dark pages and the site header to a midnight version of the same colours. Pages that are already light keep their own colours.',
        mn: 'Бараан хуудсууд болон сайтын толгойг ижил өнгөнийх нь шөнийн хувилбар руу гүнзгийрүүлнэ. Аль хэдийн цайвар хуудсууд өөрийн өнгөө хадгална.'
    },
    'account.darkerOn': { en: 'On', mn: 'Асаалттай' },
    'account.darkerOff': { en: 'Off', mn: 'Унтраалттай' },

    'account.tutorialsLabel': { en: 'Page tutorials', mn: 'Хуудасны заавар' },
    'account.tutorialsNote': {
        en: 'The first-visit walkthroughs on each tool. Showing them again also brings back the notation key.',
        mn: 'Хэрэгсэл бүр дээр анх ороход гарч ирдэг заавар. Дахин үзвэл тэмдэглэгээний тайлбар ч мөн эргэж гарна.'
    },
    'account.tutorialsReset': { en: 'Show again', mn: 'Дахин үзүүлэх' },
    'account.tutorialsDone': { en: 'They will show again', mn: 'Дахин гарч ирнэ' },

    'account.settings': { en: 'Settings', mn: 'Тохиргоо' },
    // Settings' three sections. They unfold under Settings in the side menu on every page and
    // open the Settings pop-up (settings-popup.js) at that section, so they live here rather than
    // in settings-i18n-strings.js. Claude's drafts from 2026-11-19, moved unchanged.
    'set.tabDisplay': { en: 'Language and display', mn: 'Хэл ба харагдах байдал' },
    'set.tabAudio': { en: 'Audio and speech', mn: 'Дуу ба яриа' },
    'set.tabAccount': { en: 'Account and contact', mn: 'Бүртгэл ба холбоо барих' },
    'set.close': { en: 'Close', mn: 'Хаах' },
    'account.dangerZone': { en: 'Danger Zone', mn: 'Аюултай бүс' },

    // Reset study progress. Kept distinct from account deletion in wording as well as in
    // consequence: this one names exactly what goes and what stays, because the whole point is
    // that it is survivable.
    'account.resetProgress': { en: 'Reset study progress', mn: 'Сурсан явцаа тэглэх' },
    'account.resetWarning': {
        en: 'Resetting your study progress clears your Word Match times, Grammar Connect results, the texts you have read, the families you opened in Phonetics Family, your Kana Origins points, your study days and every word attempt behind the dashboard. Your account, name and bookmarks stay. This can\'t be undone.',
        mn: 'Явцаа тэглэвэл Үг холбох дасгалын хугацаа, Дүрэм холбохын дүн, уншиж дуусгасан бичвэрүүд, Дуудлагын бүлэгт нээсэн бүлгүүд, Канагийн үүслийн оноо, суралцсан өдрүүд, мөн хянах самбарт харагдах үгийн оролдлого бүр арилна. Бүртгэл, нэр, хавчуурга тань хэвээр үлдэнэ. Үүнийг буцаах боломжгүй.',
    },
    'account.resetConfirmAsk': {
        en: 'Clear all study progress? There is no way back.',
        mn: 'Сурсан явцаа бүхэлд нь арилгах уу? Буцах зам байхгүй.',
    },
    'account.resetConfirmYes': { en: 'Yes, clear my progress', mn: 'Тийм, явцыг минь арилга' },
    'account.resetting': { en: 'Clearing…', mn: 'Арилгаж байна…' },
    'account.resetDone': { en: 'Progress cleared.', mn: 'Явц ариллаа.' },
    'account.resetFailed': {
        en: "Couldn't clear your progress — try again later.",
        mn: 'Явцыг арилгаж чадсангүй — дараа дахин оролдоно уу.',
    },
    'account.cancel': { en: 'Cancel', mn: 'Болих' },

    // Level-card stat rail, shared by Word Match and Grammar Connect.
    'stat.bestTime': { en: 'Best time', mn: 'Шилдэг хугацаа' },
    'stat.mistakes': { en: 'Mistakes', mn: 'Алдаа' },
    'account.deleteWarning': { en: "Deleting your account permanently removes your profile, bookmarks, messages, and study progress. This can't be undone.", mn: 'Бүртгэлээ устгавал профайл, тэмдэглэгээ, зурвас, суралцах явц бүрмөсөн устана. Үүнийг буцаах боломжгүй.' },
    'account.deleteMyAccount': { en: 'Delete My Account', mn: 'Бүртгэлээ устгах' },
    'account.typeDeleteToConfirm': { en: 'Type DELETE to confirm:', mn: 'Баталгаажуулахын тулд DELETE гэж бичнэ үү:' },
    'account.yesPermanentlyDelete': { en: 'Yes, permanently delete my account', mn: 'Тийм, бүртгэлээ бүрмөсөн устгана' },
    'account.deleting': { en: 'Deleting…', mn: 'Устгаж байна…' },
    'account.deleteFailed': { en: "Couldn't delete your account — try again later.", mn: 'Бүртгэлийг устгаж чадсангүй — дараа дахин оролдоно уу.' },

    'footer.blurb': { en: 'System engineering student in Japan, building tools for learning the language.', mn: 'Японд суралцдаг систем инженерийн оюутан, хэл сурах хэрэгсэл хөгжүүлдэг.' },
    'footer.studyTools': { en: 'Study tools', mn: 'Сургалтын хэрэгсэл' },
    'footer.projectsLearning': { en: 'Projects & learning', mn: 'Төсөл ба сургалт' },
    'footer.getInTouch': { en: 'Get in touch', mn: 'Холбогдох' },
    'footer.dataLicensing': { en: 'Data & licensing', mn: 'Өгөгдөл ба лиценз' },
    'footer.vocabCuration': { en: 'vocabulary curation and JLPT level labelling', mn: 'үгсийн сангийн сонголт, JLPT түвшин тогтоох' },
    'footer.privacyPolicy': { en: 'Privacy Policy', mn: 'Нууцлалын бодлого' },
    'footer.termsOfService': { en: 'Terms of Service', mn: 'Үйлчилгээний нөхцөл' },
    'footer.contact': { en: 'Contact', mn: 'Холбоо барих' },

    // Arranging a page's blocks (modules.js), on every page that has them. The Mongolian is a
    // draft by Claude, open to the owner's rewrite. A page may name its own button (the reader's
    // says "panel", since its button sits on its side panel).
    'mod.customize': { en: 'Customize this page', mn: 'Хуудсаа тохируулах' },
    'mod.done': { en: 'Done customizing', mn: 'Тохируулж дууслаа' },
    'mod.hint': { en: 'Drag a block to move it. Fold, remove or resize it with its buttons.', mn: 'Хэсгийг чирж байрыг нь сольж болно. Товчоор нь хумих, хасах, хэмжээг нь өөрчлөх боломжтой.' },
    'mod.reset': { en: 'Reset', mn: 'Анхны байдалд' },
    'mod.move': { en: 'Move', mn: 'Зөөх' },
    'mod.fold': { en: 'Fold', mn: 'Хумих' },
    'mod.unfold': { en: 'Unfold', mn: 'Дэлгэх' },
    'mod.remove': { en: 'Remove', mn: 'Хасах' },
    'mod.removed': { en: 'Removed:', mn: 'Хассан:' },
    'mod.restore': { en: 'Put back', mn: 'Буцааж нэмэх' },
    'mod.resize': { en: 'Resize', mn: 'Хэмжээг өөрчлөх' },
    'mod.paneWidth': { en: 'Side panel width', mn: 'Хажуугийн самбарын өргөн' },
};
