// The picker's map of the site: what the owner can point at. Loaded by edit-picker.html and by
// make-shots.js (which checks every part it photographs exists here). Classic script: these
// top-level names are shared with the page's own script.
// ── The site map ────────────────────────────────────────────────────────────
// n: name shown · f: files where it lives (inherited by everything below) · c: what is inside.
// A plain string is a leaf.
const LEVELS = ['Section', 'Sub-section', 'Sub-page', 'Interface', 'Part'];
const pageParts = ['Layout', 'Colours', 'Text / wording', 'Animation'];
const stage = name => ({ n: name, c: ['Stage text', 'Minimap (where it sits on the curve)', 'Hours note', 'Previous / next links'] });
const originsLetter = n => ({ n, c: ['Big letter & reading', 'Previous / next letter', 'Kanji of origin buttons', 'Sound (listen buttons)', 'Writing pad & score', 'Stroke-order model', 'Look-alikes'] });
const originsOrigin = n => ({ n, c: ['Title & one-line lead', 'Path to the letter', 'Era timeline', 'Era text & photo (prev / next)', 'Back to the letter'] });

const SITE = [
  { n: 'Whole site (shared parts)', f: '_chrome.html, style.css (then node build-chrome.js)', c: [
    { n: 'Top bar (masthead)', c: [
      { n: 'Logo + "Khan Japanese" + tagline line' },
      { n: 'Tool tabs', c: ['Shape', 'Colours', 'Labels / icons', 'The open (current) tab', 'Hover', 'Narrow screens (icons only)'] },
      { n: 'Language stamp (flag)' },
      { n: 'Light / dark seal' },
      { n: 'Account bookmark' },
    ] },
    { n: 'Account side menu', f: '_chrome.html, style.css, auth-shared.js', c: ['Signed-out view', 'Signed-in view (picture, email)', 'Settings links', 'Log in / Log out buttons', 'Slide in / out'] },
    { n: 'Log-in / sign-up pop-up', f: '_chrome.html, auth-shared.js, style.css', c: ['Email + password form', 'Continue with Google', 'Two-step code', 'Error messages'] },
    { n: 'Footer (desktop)', c: ['Brand column', 'Study tools column', 'About Me column', 'Bottom links (Data & licensing, Privacy, Terms)'] },
    { n: 'Phone: bottom tab bar', c: ['The five tabs', 'Tools sheet (list of six tools)'] },
    { n: 'Phone: drawer menu', c: ['Tool rows', 'Home link', 'About Me & legal row'] },
    { n: 'Page customization (move / fold / remove / resize blocks)', f: 'modules.js, modules.css, then each page\'s data-mod attributes and CSS', c: ['Customize button (floating, or in the reader rail)', 'Block chips (move, fold, remove)', 'Removed-blocks list (put back)', 'Resize handles and the size readout', 'Side-panel divider', 'Drop areas', 'Hint bar and Reset'] },
    { n: 'Loading screen' },
    { n: 'Page tours & "?" help button', f: 'tutorial.js, tutorial.css, tutorial-i18n-strings.js' },
    { n: 'Settings pop-up', f: 'settings-popup.js, settings.css, settings.js' },
    { n: 'Motion: page changes, entrances & exits', f: 'style.css + each page css' },
    { n: 'Fonts & text sizes', f: 'style.css, fonts/' },
    { n: 'Colours & themes (light, dark, darker)', f: 'style.css + each page css' },
    { n: 'Look: Bento-box / Glass-sphere', f: 'glass.css, display-prefs.js (the switch is in Settings)' },
    { n: 'Mongolian / English text', f: 'i18n.js, *-i18n-strings.js' },
  ] },

  { n: 'Home page', f: 'index.html, hub.css, desk.js, desk.css, hub-i18n-strings.js', c: [
    { n: 'Desktop', c: [
      { n: 'Desk (customisable blocks)', c: ['Tool blocks', 'Your stage block', 'Progress block', 'Recent / Skipped / Grammar-missed blocks', 'Block header (move, fold, remove)', 'Resize corner', 'Customize button & menu', 'Default layout'] },
      { n: 'Big wordmark & tagline' },
      { n: 'K watermark' },
      { n: 'Background scene (day / night, moon)' },
      { n: 'Top-right controls (stamp, seal, bookmark)' },
    ] },
    { n: 'Phone launcher', c: ['Six icon tiles', 'Top-left logo'] },
    { n: 'Phone: full-screen tool description', f: 'welcome.js, welcome.css, welcome-i18n-strings.js, images/hub/ (tools/hub-shots.js)' },
  ] },

  { n: 'First visit', f: 'welcome.js, welcome.css, welcome-i18n-strings.js (the redirect is in index.html <head>)', c: [
    { n: 'Choose a look' },
    { n: 'Choose a level (Study Path road)', c: ['Level points', 'What the home page opens with', 'Buttons'] },
    { n: 'Phone: full-screen level description' },
    { n: 'Small pop-up on a tool page' },
  ] },

  { n: 'Study Path', f: 'path.html, path-*.html, path.css, path-i18n-strings.js (generated -- ask before hand-editing)', c: [
    { n: 'Map page', c: [
      { n: 'Confidence curve', c: ['The road line', 'Stage points (discs)', 'Stage labels'] },
      { n: 'Intro text' },
      { n: 'Hours note' },
      { n: 'Dunning-Kruger explanation (fold-out)' },
    ] },
    { n: 'Stage pages', c: [stage('Kana (path-kana)'), stage('N5'), stage('N4'), stage('N3'), stage('N2'), stage('N1')] },
  ] },

  { n: 'Kana Origins', f: 'origins.html, origins.css, origins.js, origins-i18n-strings.js', c: [
    { n: 'Three scripts (first screen)', c: ['Title & lead', 'Hiragana block', 'Katakana block', 'Kanji block'] },
    { n: 'Character grids', c: ['Hiragana grid', 'Katakana grid', { n: 'Kanji grid', c: ['Search field', 'Sort buttons (relevance / category / efficiency / phonetics)', 'Kanji tiles'] }] },
    { n: 'Letter pages', c: [originsLetter('Hiragana letter page'), originsLetter('Katakana letter page'), originsLetter('Kanji page')] },
    { n: 'Origin kanji pages', c: [originsOrigin('Origin of a kana'), originsOrigin('Origin of a kanji')] },
    { n: 'Breadcrumb bar under the top bar' },
  ] },

  { n: 'Word Match', f: 'game.html, game.css, game-*.js, game.js, game-i18n-strings.js (rules: .claude/rules/word-match.md)', c: [
    { n: 'Tier dial (first screen)', c: ['JLPT tier nodes', 'Title & hint', 'Animations'] },
    { n: 'Level select', c: ['Level hexagons', 'Mode marks', 'Gather / return animation'] },
    { n: 'Mode pop-up (Time Attack / Perfectionist)' },
    { n: 'Board', c: ['Card faces (word, reading)', 'Card back', 'Deal / gather animation', 'Bonus round', 'Toolbar (sound, hint, clock, lives)', 'Hand progress marks'] },
    { n: 'Result pop-up / failed run', c: ['Seal', 'Stats', 'Buttons'] },
    { n: 'Sounds', f: 'game-audio.js' },
  ] },

  { n: 'Phonetics Family', f: 'phonetics.html, phonetics.css, phonetics.js, phonetics-i18n-strings.js', c: [
    { n: 'Level dial (first screen)', c: ['JLPT discs', 'Arrival burst (JLPT circle into the levels)', 'Stage burst', '"All levels" back'] },
    { n: 'Board', c: ['Title & level chip', 'Quick Test bar', 'Tile field', 'Legend', '"What is a phonetic component?" button'] },
    { n: 'Family tree', c: ['Core & spokes', 'Member nodes', 'Member panel (example word)', 'Adrift members'] },
    { n: 'Quiz round', c: ['Question card', 'Answer input', 'Verdict & example', 'Right / wrong counts', 'Sound button'] },
    { n: 'Pop-ups', c: ['Help pop-up', 'Deck pop-up'] },
    { n: 'Sounds', f: 'desk-sfx.js' },
  ] },

  { n: 'Grammar Connect', f: 'grammar.html, grammar.css, grammar.js, grammar-data.js (rules: .claude/rules/grammar.md)', c: [
    { n: 'Level select', c: ['Pyramid (four bands)', 'Arrival burst (one triangle into the four)', '"All levels" button', 'Level tiles', 'Record triangle', 'Sprout / flower marks', 'Open / close band animation'] },
    { n: 'Start pop-up' },
    { n: 'Match board', c: ['Sentence card & furigana', 'Answer tiles', 'Clock', 'Cleared list', 'Explanations'] },
    { n: 'Result pop-up' },
    { n: 'Sounds', f: 'desk-sfx.js' },
  ] },

  { n: 'Dokkai Reader', f: 'reading.html, reading.css, reading.js, reading-i18n-strings.js', c: [
    { n: 'Side rail (reading view; a side panel on the select screens)', c: ['Progress', 'Context block', 'Skipped words'] },
    { n: 'Track select', c: ['Track pentagons', 'Track burst into the levels'] },
    { n: 'Level select', c: ['Pentagons', 'Texts panel', '"All tracks" button', '"Skipped words" button'] },
    { n: 'Reading view', c: ['Passage text', 'Word highlight', 'Bottom bar (Start / Skip)', 'Hear-the-word button', 'Microphone & voice check'] },
    { n: 'Finished text / level complete' },
    { n: 'Texts themselves', f: 'reading-texts.js (large -- never opened whole)' },
  ] },

  { n: 'Dictionary', f: 'dictionary.html, dictionary.css, dictionary.js, dictionary-i18n-strings.js', c: [
    { n: 'Section dial (first screen)', c: ['Three section rhombuses', 'Arrival burst (middle rhombus into the three)', 'Pick animation (swell and burst)'] },
    { n: 'Tab buttons', c: ['"All sections" button', 'The three tabs'] },
    { n: 'Монгол ⇄ 日本語 tab', c: ['Search field', 'Results list', 'Recently searched', 'Detail panel', 'Meanings list', 'Kanji breakdown cards', 'Stroke-order drawing', 'Verb forms table', 'Example sentences', 'Word data (mnjp-data.js, mnjp-senses.js)'] },
    { n: '漢語 ⇄ 和語 tab', c: ['Search field', 'Part-of-speech filter', 'Results list', 'Detail panel'] },
    { n: 'Grammar tab', c: ['Search field', 'Level filter', 'Results list', 'Grammar card (examples, practise link)'] },
  ] },

  { n: 'Dashboard', f: 'dashboard.html, dashboard.css, dashboard.js, dashboard-i18n-strings.js', c: [
    'Signed-out view', 'Profile (picture, name)', 'Score vs site average', 'Per-tool progress bars', 'Streak', 'Due reviews', 'Words you keep missing', 'Grammar you keep missing',
  ] },

  { n: 'Settings page', f: 'tools/settings-page/settings.template.html (then make-settings.js + build-chrome.js), settings.css, settings.js, settings-i18n-strings.js', c: [
    { n: 'Language & display', c: ['Language', 'Light / dark', 'Look (Bento-box / Glass-sphere)', 'Darker', 'Reading style (furigana)', 'Reset page tours'] },
    { n: 'Audio & speech', c: ['Volume sliders', 'Speaker & microphone'] },
    { n: 'Account & contact', c: ['Profile picture', 'Name', 'Phone number', 'Two-step verification', 'Reset progress', 'Delete account'] },
    { n: 'Tab bar' },
  ] },

  { n: 'About Me', f: 'about.html, about.css, about.js (English only, own design)', c: [
    'Index rail (left)', 'About', 'Hobbies', 'Skills', 'Portfolio', 'Qualifications', 'Academic', 'Writing', 'Resume', 'Contact', 'Account pop-over',
  ] },

  { n: 'Legal & credits', f: 'legal.css', c: [
    { n: 'Privacy policy', f: 'privacy.html', c: pageParts },
    { n: 'Terms', f: 'terms.html', c: pageParts },
    { n: 'Credits (Data & licensing)', f: 'credits.html, credits-i18n-strings.js', c: pageParts },
    { n: 'Reset password page', f: 'reset-password.html' },
  ] },
];

const KINDS = ['Looks / colour', 'Layout / size / position', 'Mongolian text', 'English text', 'Animation / transition',
               'How it works', 'Something is broken', 'Add something new', 'Remove something'];
const ONE = {
  theme: ['Both themes', 'Light only', 'Dark only'],
  device: ['Desktop + phone', 'Desktop only', 'Phone only'],
  lang: ['Both languages', 'Mongolian only', 'English only'],
};

