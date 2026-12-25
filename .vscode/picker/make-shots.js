// Takes the pictures the change-request picker shows, and records where each part sits on them.
//
//   python -m http.server 8123        (from the repo root, in another terminal)
//   node .vscode/picker/make-shots.js
//
// Writes picker/shots/<view>.jpg and picker/shots.js. Re-run it after a page's layout changes;
// it prints every part whose selector found nothing, and fails on a part not in site.js.
//
// A VIEW is one screen in one state (the clicks that reach it are in `go`). A PART maps a path in
// site.js -- the names joined by ' › ' -- to a view and a CSS selector; every visible match is
// outlined. 'ALL' outlines the whole screen. A path with no entry shows its nearest parent's.
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
const { chromium } = require(path.join(ROOT, 'node_modules', 'playwright'));
const BASE = process.env.BASE || 'http://localhost:8123/';
const OUT = path.join(__dirname, 'shots');
const W = ms => new Promise(r => setTimeout(r, ms));

// ── the site map, read from the file the picker itself loads ────────────────────────────────
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'site.js'), 'utf8') + '\nthis.__site = SITE;', ctx);
const KNOWN = new Set();
(function walk(list, pre) {
    for (const raw of list) {
        const nd = typeof raw === 'string' ? { n: raw } : raw;
        const key = pre ? pre + ' › ' + nd.n : nd.n;
        KNOWN.add(key);
        if (nd.c) walk(nd.c, key);
    }
})(ctx.__site, '');

// ── the screens ─────────────────────────────────────────────────────────────────────────────
// tall: the page is static, so the viewport grows to the whole document and one picture holds it all
const tierThenLevel = async p => { await p.click('#gate-tiers .hexnode'); await W(1500); };
const VIEWS = {
    'top': { url: 'game.html' },
    'top-hover': { url: 'game.html', go: async p => { await p.hover('.site-header-wrap .nav-tool:not(.nav-current)'); await W(500); } },
    'top-narrow': { url: 'game.html', w: 1100 },
    'menu': { url: 'game.html', go: async p => { await p.click('#account-menu-trigger'); await W(700); } },
    'login': { url: 'game.html', go: async p => { await p.click('#account-menu-trigger'); await W(600); await p.click('#auth-login-btn'); await W(700); } },
    'footer': { url: 'game.html', go: async p => { await p.evaluate(() => document.querySelector('.site-footer').scrollIntoView({ block: 'end' })); await W(400); } },
    'tour': { url: 'game.html', tours: true, go: async p => { await W(2500); } },
    'settings-pop': { url: 'game.html', go: async p => { await p.evaluate(() => window.khanjpOpenSettingsAt('display')); await W(2200); } },
    'phone-tabs': { url: 'game.html', phone: true },
    'phone-sheet': { url: 'game.html', phone: true, go: async p => { await p.tap('.tabbar .tab-group'); await W(1500); } },
    'phone-drawer': { url: 'game.html', phone: true, go: async p => { await p.tap('.site-header-wrap .site-brand'); await W(700); } },

    'home': { url: 'index.html' },
    'home-hover': { url: 'index.html', go: async p => { await p.hover('.desk-blk.is-tool'); await W(400); } },
    'home-menu': { url: 'index.html', go: async p => { await p.click('#desk-cust'); await W(400); } },
    'home-phone': { url: 'index.html', phone: true },

    'home-stage': { url: 'path.html?start=level', go: async p => { await p.click('.wl [data-stop="1"]'); await p.click('[data-wl="finish"]'); await p.waitForSelector('.desk-blk'); await W(900); } },
    'home-tool-phone': { url: 'index.html', phone: true, go: async p => { await p.tap('.hub-seal'); await W(700); } },
    'first-look': { url: 'path.html?start' },
    'first-level': { url: 'path.html?start=level', go: async p => { await p.click('.wl [data-stop="1"]'); await W(700); } },
    'first-level-phone': { url: 'path.html?start=level', phone: true, go: async p => { await p.tap('.wl [data-stop="1"]'); await W(700); } },
    'first-ask': { url: 'dictionary.html?q=ус', go: async p => { await p.evaluate(() => localStorage.setItem('khanjp-welcome', 'new')); await p.reload(); await p.waitForSelector('.wl-ask'); await W(600); } },

    'path': { url: 'path.html', tall: true },
    'path-essay': { url: 'path.html', tall: true, go: async p => { await p.click('.path-essay summary'); await W(500); } },
    ...Object.fromEntries(['kana', 'n5', 'n4', 'n3', 'n2', 'n1'].map(s => ['path-' + s, { url: 'path-' + s + '.html', tall: true }])),

    'or-home': { url: 'origins.html' },
    'or-grid-h': { url: 'origins.html#h', tall: true, go: async () => W(800) },
    'or-grid-a': { url: 'origins.html#a', tall: true, go: async () => W(800) },
    'or-grid-k': { url: 'origins.html#k', go: async () => W(1000) },
    'or-letter-h': { url: 'origins.html#h-0', tall: true, go: async () => W(1200) },
    'or-letter-a': { url: 'origins.html#a-0', tall: true, go: async () => W(1200) },
    'or-letter-k': { url: 'origins.html#k-0', tall: true, go: async () => W(1200) },
    'or-origin-h': { url: 'origins.html#h-0-h', tall: true, go: async () => W(900) },
    'or-origin-k': { url: 'origins.html#k-0-k', tall: true, go: async () => W(900) },

    'wm-tier': { url: 'game.html' },
    'wm-levels': { url: 'game.html', go: tierThenLevel },
    'wm-mode': { url: 'game.html', go: async p => { await tierThenLevel(p); await p.click('#gate-field .hexnode'); await W(900); } },
    'wm-board': { url: 'game.html', go: async p => { await tierThenLevel(p); await p.click('#gate-field .hexnode'); await W(900); await p.click('#mode-start-btn'); await W(2400); } },
    'wm-back': { url: 'game.html', go: async p => { await tierThenLevel(p); await p.click('#gate-field .hexnode'); await W(900); await p.click('#mode-start-btn'); await W(2400); await p.click('#mem-start-btn'); await W(1400); } },

    'ph-gate': { url: 'phonetics.html', go: async () => W(2600) },
    'ph-stages': { url: 'phonetics.html', go: async p => { await W(2600); await p.click('.lv[data-level="N3"]'); await W(2600); } },
    'ph-board': { url: 'phonetics.html?level=N5', go: async () => W(900) },
    'ph-tree': { url: 'phonetics.html?level=N5', go: async p => { await W(800); await p.click('#phonetics-field .tile'); await W(1300); await p.click('.tchip'); await W(700); } },
    'ph-deck': { url: 'phonetics.html?level=N5', go: async p => { await W(800); await p.click('#phonetics-quick'); await W(1000); } },
    'ph-round': { url: 'phonetics.html?level=N5', go: async p => { await W(800); await p.click('#phonetics-quick'); await W(1000); await p.click('.deck'); await W(1400); } },
    'ph-answer': { url: 'phonetics.html?level=N5', go: async p => { await W(800); await p.click('#phonetics-quick'); await W(1000); await p.click('.deck'); await W(1400);
        const inp = await p.$('#phonetics-drill-view input'); if (inp) { await inp.fill('か'); await inp.press('Enter'); await W(900); } } },
    'ph-help': { url: 'phonetics.html?level=N5', go: async p => { await W(800); await p.click('.kf-h1-btn');  /* the frame's title opens the explainer; #phonetics-info-btn is hidden under it */ await W(800); } },

    'gc-select': { url: 'grammar.html', go: async () => W(900) },
    'gc-band': { url: 'grammar.html', go: async p => { await W(800); await p.click('.gc-gate-tri.gc-band-n4'); await W(1600); } },
    'gc-start': { url: 'grammar.html', go: async p => { await W(1800); await p.click('.gc-gate-tri.gc-band-n4'); await W(1600); await p.click('.gc-tri-slot:nth-child(2) .gc-tri'); await W(400); await p.click('.gc-rec-cta'); await W(900); } },
    'gc-board': { url: 'grammar.html', go: async p => { await W(1800); await p.click('.gc-gate-tri.gc-band-n4'); await W(1600); await p.click('.gc-tri-slot:nth-child(2) .gc-tri'); await W(400); await p.click('.gc-rec-cta'); await W(900); await p.click('#gc-start-modal-btn'); await W(1200); } },

    'rd-track': { url: 'reading.html', go: async () => W(800) },
    'rd-levels': { url: 'reading.html', go: async p => { await W(600); await p.click('.track-pent'); await W(2200); await p.click('a.pent'); await W(1000); } },
    'rd-reader': { url: 'reading.html', go: async p => { await W(600); await p.click('.track-pent'); await W(2200); await p.click('a.pent'); await W(1000); await p.click('.text-item'); await W(1600); } },

    'dc-dial': { url: 'dictionary.html', go: async () => W(1800) },
    'dc-mn': { url: 'dictionary.html?q=ус', go: async p => { await W(700); await p.click('.mnjp-entry-main'); await W(900); } },
    'dc-wakan': { url: 'dictionary.html#wakan', go: async p => { await W(1600); await p.fill('#dict-search', '時'); await W(800);
        const row = await p.$('#dict-panel-wakan #dict-list button, #dict-panel-wakan .dict-entry button, #dict-panel-wakan [class*="entry-main"]'); if (row) { await row.click(); await W(700); } } },
    'dc-gr': { url: 'dictionary.html#grammar', go: async p => { await W(1600); await p.fill('#gr-search', 'て'); await W(700); await p.click('.gr-entry-main'); await W(700); } },

    'dash': { url: 'dashboard.html', go: async () => W(900) },
    'set-display': { url: 'settings.html#display', go: async () => W(800) },
    'set-audio': { url: 'settings.html#audio', tall: true, go: async () => W(800) },
    'set-account': { url: 'settings.html#account', go: async () => W(800) },
    'about': { url: 'about.html', tall: true, go: async () => W(900) },
    'privacy': { url: 'privacy.html', tall: true },
    'terms': { url: 'terms.html', tall: true },
    'credits': { url: 'credits.html', tall: true },
    'reset': { url: 'reset-password.html' },
};

// ── the parts ───────────────────────────────────────────────────────────────────────────────
const PARTS = {};
const put = (pre, v, map) => { for (const [k, s] of Object.entries(map)) PARTS[k ? pre + ' › ' + k : pre] = [v, s]; };

const WS = 'Whole site (shared parts)';
put(WS, 'top', { '': 'ALL', 'Top bar (masthead)': '.site-header-wrap .header',
    'Top bar (masthead) › Logo + "Khan Japanese" + tagline line': '.site-header-wrap .site-brand',
    'Top bar (masthead) › Tool tabs': '.site-header-wrap .nav-tool',
    'Top bar (masthead) › Tool tabs › Shape': '.site-header-wrap .nav-tool',
    'Top bar (masthead) › Tool tabs › Colours': '.site-header-wrap .nav-tool',
    'Top bar (masthead) › Tool tabs › Labels / icons': '.site-header-wrap .nav-tool',
    'Top bar (masthead) › Tool tabs › The open (current) tab': '.site-header-wrap .nav-tool.nav-current',
    'Top bar (masthead) › Language stamp (flag)': '.site-header-wrap .lang-switch:not(.theme-switch)',
    'Top bar (masthead) › Light / dark seal': '.site-header-wrap .theme-switch',
    'Top bar (masthead) › Account bookmark': '.site-header-wrap #account-menu-trigger',
    'Motion: page changes, entrances & exits': 'ALL', 'Fonts & text sizes': 'ALL',
    'Colours & themes (light, dark, darker)': 'ALL', 'Mongolian / English text': 'ALL' });
put(WS, 'top-hover', { 'Top bar (masthead) › Tool tabs › Hover': '.site-header-wrap .nav-tool:hover' });
put(WS, 'top-narrow', { 'Top bar (masthead) › Tool tabs › Narrow screens (icons only)': '.site-header-wrap .nav-tool' });
put(WS + ' › Account side menu', 'menu', { '': '#account-menu-panel', 'Signed-out view': '#auth-anon',
    'Settings links': '#account-settings-btn-anon', 'Log in / Log out buttons': '#auth-login-btn', 'Slide in / out': '#account-menu-panel' });
put(WS + ' › Log-in / sign-up pop-up', 'login', { '': '#auth-modal .modal-card', 'Email + password form': '#auth-modal form:not([hidden])',
    'Continue with Google': '#auth-oauth' });
put(WS + ' › Footer (desktop)', 'footer', { '': '.site-footer', 'Brand column': '.footer-col:nth-child(1)',
    'Study tools column': '.footer-col:nth-child(2)', 'About Me column': '.footer-col:nth-child(3)',
    'Bottom links (Data & licensing, Privacy, Terms)': '.footer-bar' });
put(WS + ' › Phone: bottom tab bar', 'phone-tabs', { '': '.tabbar', 'The five tabs': '.tabbar .tab' });
put(WS + ' › Phone: bottom tab bar', 'phone-sheet', { 'Tools sheet (list of six tools)': '.tab-sheet' });
put(WS + ' › Phone: drawer menu', 'phone-drawer', { '': '.header-nav', 'Tool rows': '.header-nav .nav-tool',
    'Home link': '.header-nav .nav-drawer-only:not(.nav-more)', 'About Me & legal row': '.header-nav .nav-more' });
put(WS, 'tour', { 'Page tours & "?" help button': '.tour-tip, .tour-ring, .tour-help-btn' });
put(WS, 'settings-pop', { 'Settings pop-up': '#settings-modal .modal-card' });

put('Home page', 'home', { '': 'ALL', 'Desktop': 'ALL', 'Desktop › Desk (customisable blocks)': '#desk',
    'Desktop › Desk (customisable blocks) › Tool blocks': '.desk-blk.is-tool', 'Desktop › Desk (customisable blocks) › Progress block': '[data-bid="progress"]',
    'Desktop › Desk (customisable blocks) › Default layout': '#desk',
    'Desktop › Desk (customisable blocks) › Block header (move, fold, remove)': '.desk-head',
    'Desktop › Big wordmark & tagline': '.hub-top', 'Desktop › K watermark': '.hub-mark',
    'Desktop › Background scene (day / night, moon)': 'ALL',
    'Desktop › Top-right controls (stamp, seal, bookmark)': '.site-header-wrap .lang-switch, .site-header-wrap #account-menu-trigger' });
put('Home page', 'home-hover', { 'Desktop › Desk (customisable blocks) › Resize corner': '.desk-blk.is-tool:hover .desk-size' });
put('Home page', 'home-menu', { 'Desktop › Desk (customisable blocks) › Customize button & menu': '.desk-bar' });
put('Home page › Phone launcher', 'home-phone', { '': 'ALL', 'Six icon tiles': '.hub-seal', 'Top-left logo': '.site-brand' });

put('Home page', 'home-stage', { 'Desktop › Desk (customisable blocks) › Your stage block': '[data-bid="stage"]' });
put('Home page', 'home-tool-phone', { 'Phone: full-screen tool description': 'ALL' });
put('First visit', 'first-look', { '': 'ALL', 'Choose a look': '.wl-look' });
put('First visit › Choose a level (Study Path road)', 'first-level', { '': '.wl-level', 'Level points': '.wl .path-stop', 'What the home page opens with': '.wl-panel', 'Buttons': '.wl-acts, .wl-go' });
put('First visit', 'first-level-phone', { 'Phone: full-screen level description': 'ALL' });
put('First visit', 'first-ask', { 'Small pop-up on a tool page': '.wl-ask' });

put('Study Path', 'path', { '': 'ALL', 'Map page': 'ALL', 'Map page › Confidence curve': '.path-chart',
    'Map page › Confidence curve › The road line': '.path-road', 'Map page › Confidence curve › Stage points (discs)': '.path-stop-disc',
    'Map page › Confidence curve › Stage labels': '.path-stop-label', 'Map page › Intro text': '.path-title, .path-lede',
    'Map page › Hours note': '.path-hours-note' });
put('Study Path', 'path-essay', { 'Map page › Dunning-Kruger explanation (fold-out)': '.path-essay' });
put('Study Path', 'path-n5', { 'Stage pages': 'ALL' });
for (const [name, v] of [['Kana (path-kana)', 'path-kana'], ['N5', 'path-n5'], ['N4', 'path-n4'], ['N3', 'path-n3'], ['N2', 'path-n2'], ['N1', 'path-n1']]) {
    put('Study Path › Stage pages › ' + name, v, { '': 'ALL', 'Stage text': '.path-card', 'Minimap (where it sits on the curve)': '.pstage-minimap',
        'Hours note': '.path-hours-note', 'Previous / next links': '.pstage-pager' });
}

const KO = 'Kana Origins';
put(KO, 'or-home', { '': 'ALL', 'Three scripts (first screen)': '.ko-home', 'Three scripts (first screen) › Title & lead': '.ko-home > h1, .ko-home > .ko-lead',
    'Three scripts (first screen) › Hiragana block': '.ko-script.s-h', 'Three scripts (first screen) › Katakana block': '.ko-script.s-a', 'Three scripts (first screen) › Kanji block': '.ko-script.s-k' });
put(KO, 'or-grid-h', { 'Character grids': '.ko-grid', 'Character grids › Hiragana grid': '.ko-kana', 'Breadcrumb bar under the top bar': '.ko-bar' });
put(KO, 'or-grid-a', { 'Character grids › Katakana grid': '.ko-kana' });
put(KO, 'or-grid-k', { 'Character grids › Kanji grid': '.ko-grid', 'Character grids › Kanji grid › Search field': '.ko-q',
    'Character grids › Kanji grid › Sort buttons (relevance / category / efficiency / phonetics)': '.ko-sort', 'Character grids › Kanji grid › Kanji tiles': '#ko-kbody' });
const LETTER = { 'Hiragana letter page': 'h', 'Katakana letter page': 'a', 'Kanji page': 'k' };
for (const [pn, s] of Object.entries(LETTER)) {
    put(KO + ' › Letter pages', 'or-letter-h', { '': '.ko-letter' });
    put(KO + ' › Letter pages › ' + pn, 'or-letter-' + s, { '': '.ko-letter', 'Big letter & reading': '.b-hero', 'Previous / next letter': '.ko-step',
        'Kanji of origin buttons': '.b-origin', 'Sound (listen buttons)': '.b-sound', 'Writing pad & score': '#pr-canvas-wrap, .ko-padbar, #pr-results, #pr-progress',
        'Stroke-order model': '.ko-model', 'Look-alikes': '.ko-look' });
}
for (const [pn, s] of Object.entries({ 'Origin of a kana': 'h', 'Origin of a kanji': 'k' })) {
    put(KO + ' › Origin kanji pages', 'or-origin-h', { '': '.ko-origin' });
    put(KO + ' › Origin kanji pages › ' + pn, 'or-origin-' + s, { '': '.ko-origin', 'Title & one-line lead': '.ko-origin > h1, .ko-origin > .ko-lead',
        'Path to the letter': '.b-path', 'Era timeline': '.ko-rail', 'Era text & photo (prev / next)': '#ko-era', 'Back to the letter': '.ko-back' });
}

const WM = 'Word Match';
put(WM, 'wm-tier', { '': 'ALL', 'Tier dial (first screen)': '#gate-tiers, .gate-head', 'Tier dial (first screen) › JLPT tier nodes': '#gate-tiers .hexnode',
    'Tier dial (first screen) › Title & hint': '.gate-head', 'Tier dial (first screen) › Animations': '#gate-tiers' });
put(WM, 'wm-levels', { 'Level select': '#gate-levels', 'Level select › Level hexagons': '#gate-field .hexnode', 'Level select › Gather / return animation': '#gate-levels' });
put(WM, 'wm-mode', { 'Mode pop-up (Time Attack / Perfectionist)': '#mode-modal .modal-card' });
put(WM, 'wm-board', { 'Board': '#board-section', 'Board › Card faces (word, reading)': '.mem-tile', 'Board › Deal / gather animation': '#mem-board',
    'Board › Bonus round': '#mem-board', 'Board › Toolbar (sound, hint, clock, lives)': '.board-toolbar, .board-side', 'Board › Hand progress marks': '#hand-dots' });
put(WM, 'wm-back', { 'Board › Card back': '.mem-tile' });

const PH = 'Phonetics Family';
put(PH, 'ph-gate', { '': 'ALL', 'Level dial (first screen)': '#phonetics-gate-dial', 'Level dial (first screen) › JLPT discs': '.lv',
    'Level dial (first screen) › Arrival burst (JLPT circle into the levels)': '#phonetics-gate-dial' });
put(PH, 'ph-stages', { 'Level dial (first screen) › Stage burst': '.stage', 'Level dial (first screen) › "All levels" back': '#phonetics-gate-back' });
put(PH, 'ph-board', { 'Board': '#phonetics-app', 'Board › Title & level chip': '#phonetics-title, #phonetics-chip', 'Board › Quick Test bar': '#phonetics-quick',
    'Board › Tile field': '#phonetics-field', 'Board › Legend': '.picker-legend', 'Board › "What is a phonetic component?" button': '#phonetics-info-btn' });
put(PH, 'ph-tree', { 'Family tree': '#phonetics-tree-view', 'Family tree › Core & spokes': '.troot, .tline', 'Family tree › Member nodes': '.tchip',
    'Family tree › Member panel (example word)': '#phonetics-node-detail' });
put(PH, 'ph-round', { 'Quiz round': '#phonetics-drill-view', 'Quiz round › Question card': '#phonetics-drill-view .d-card, #phonetics-drill-view [class*="card"]',
    'Quiz round › Answer input': '#phonetics-drill-view input', 'Quiz round › Right / wrong counts': '#phonetics-drill-view [class*="score"], #phonetics-drill-view .d-top',
    'Quiz round › Sound button': '#phonetics-drill-view .sound-toggle' });
put(PH, 'ph-answer', { 'Quiz round › Verdict & example': '.d-verdict' });
put(PH, 'ph-deck', { 'Pop-ups': '.modal-overlay:not(.hidden) .modal-card', 'Pop-ups › Deck pop-up': '.phon-deck-card' });
put(PH, 'ph-help', { 'Pop-ups › Help pop-up': '.phonetics-info-card' });

const GC = 'Grammar Connect';
put(GC, 'gc-select', { '': 'ALL', 'Level select': '#gc-select-section', 'Level select › Pyramid (four bands)': '#gc-diff-tabs',
    'Level select › Arrival burst (one triangle into the four)': '#gc-diff-tabs' });
put(GC, 'gc-band', { 'Level select › "All levels" button': '#gc-band-back', 'Level select › Level tiles': '#gc-level-grid', 'Level select › Record triangle': '#gc-level-record',
    'Level select › Sprout / flower marks': '.gc-rec-marks', 'Level select › Open / close band animation': '#gc-level-grid' });
put(GC, 'gc-start', { 'Start pop-up': '#gc-start-modal .modal-card' });
put(GC, 'gc-board', { 'Match board': '#gc-match-section', 'Match board › Sentence card & furigana': '.gc-sentence-card', 'Match board › Answer tiles': '#gc-tile-bank',
    'Match board › Clock': '.gc-stat-timer', 'Match board › Cleared list': '.gc-match-side', 'Match board › Explanations': '.gc-match-side' });

const RD = 'Dokkai Reader';
put(RD, 'rd-track', { '': 'ALL', 'Track select': '#track-select-section', 'Track select › Track pentagons': '.track-pent', 'Track select › Track burst into the levels': '.track-pent' });
put(RD, 'rd-levels', { 'Level select': '#level-select-section', 'Level select › Pentagons': '#reading-level-grid',
    'Level select › Texts panel': '#text-panel', 'Level select › "All tracks" button': '#level-select-back-btn', 'Level select › "Skipped words" button': '#skipped-open-btn' });
put(RD, 'rd-reader', { 'Side rail (reading view; a side panel on the select screens)': '.reading-rail', 'Side rail (reading view; a side panel on the select screens) › Progress': '.reading-rail .rail-block:not(.rail-skipped)',
    'Side rail (reading view; a side panel on the select screens) › Skipped words': '.rail-skipped', 'Side rail (reading view; a side panel on the select screens) › Context block': '#rail-context',
    'Reading view': '#reader-section, .reader-controls', 'Reading view › Passage text': '#reader-passage',
    'Reading view › Word highlight': '.reader-word.is-current, .reader-word.current, .reader-word:first-child',
    'Reading view › Bottom bar (Start / Skip)': '.reader-controls', 'Reading view › Microphone & voice check': '#reader-mic-btn',
    'Reading view › Hear-the-word button': '#hint-speak-btn' });

const DC = 'Dictionary';
put(DC, 'dc-dial', { '': 'ALL', 'Section dial (first screen)': '#dict-dial', 'Section dial (first screen) › Three section rhombuses': '#dict-stars',
    'Section dial (first screen) › Arrival burst (middle rhombus into the three)': '#dict-stars', 'Section dial (first screen) › Pick animation (swell and burst)': '#dict-stars' });
put(DC, 'dc-mn', { 'Tab buttons': '#dict-tabbar', 'Tab buttons › "All sections" button': '#dict-back', 'Tab buttons › The three tabs': '.dict-tabs', 'Монгол ⇄ 日本語 tab': '#dict-panel-mnjp', 'Монгол ⇄ 日本語 tab › Search field': '#dict-panel-mnjp .dict-search-field',
    'Монгол ⇄ 日本語 tab › Results list': '#mnjp-list', 'Монгол ⇄ 日本語 tab › Recently searched': '#dict-panel-mnjp .dict-recent',
    'Монгол ⇄ 日本語 tab › Detail panel': '#mnjp-detail', 'Монгол ⇄ 日本語 tab › Kanji breakdown cards': '#mnjp-detail .kj-grid',
    'Монгол ⇄ 日本語 tab › Stroke-order drawing': '#mnjp-detail .kj-glyph', 'Монгол ⇄ 日本語 tab › Meanings list': '#mnjp-detail .ms-list' });
put(DC, 'dc-wakan', { '漢語 ⇄ 和語 tab': '#dict-panel-wakan', '漢語 ⇄ 和語 tab › Search field': '#dict-panel-wakan .dict-search-field',
    '漢語 ⇄ 和語 tab › Part-of-speech filter': '#dict-filters', '漢語 ⇄ 和語 tab › Results list': '#dict-panel-wakan #dict-list, #dict-panel-wakan [id$="-list"]',
    '漢語 ⇄ 和語 tab › Detail panel': '#dict-panel-wakan [id$="-detail"], #dict-panel-wakan .dict-detail' });
put(DC, 'dc-gr', { 'Grammar tab': '#dict-panel-grammar', 'Grammar tab › Search field': '#dict-panel-grammar .dict-search-field', 'Grammar tab › Level filter': '#gr-filters',
    'Grammar tab › Results list': '#gr-list', 'Grammar tab › Grammar card (examples, practise link)': '#gr-detail' });

put('Dashboard', 'dash', { '': 'ALL', 'Signed-out view': '#dash-guest' });

const ST = 'Settings page';
put(ST, 'set-display', { '': 'ALL', 'Tab bar': '.set-tabs', 'Language & display': '#set-display', 'Language & display › Language': '.set-row:has(#set-lang)',
    'Language & display › Light / dark': '.set-row:has(#set-theme)', 'Language & display › Look (Bento-box / Glass-sphere)': '.set-row:has(#set-look)', 'Language & display › Darker': '.set-row:has(#darker-toggle-btn)',
    'Language & display › Reading style (furigana)': '.set-row:has(.set-seg)', 'Language & display › Reset page tours': '.set-row:has(#tutorial-reset-btn)' });
put(ST, 'set-audio', { 'Audio & speech': '#set-audio', 'Audio & speech › Volume sliders': '.set-mix',
    'Audio & speech › Speaker & microphone': '.set-row:has(#set-mic), .set-row:has(#set-spk)' });
put(ST, 'set-account', { 'Account & contact': '#set-account' });

put('About Me', 'about', { '': '.about-shell', 'Index rail (left)': '.about-rail', 'About': '#about', 'Hobbies': '#hobbies', 'Skills': '#skills',
    'Portfolio': '#portfolio', 'Qualifications': '#qualifications', 'Academic': '#academic', 'Writing': '#writing', 'Resume': '#resume',
    'Contact': '#contact', 'Account pop-over': '#account-menu' });

put('Legal & credits', 'privacy', { '': 'ALL', 'Privacy policy': 'main' });
put('Legal & credits', 'terms', { 'Terms': 'main' });
put('Legal & credits', 'credits', { 'Credits (Data & licensing)': 'main' });
put('Legal & credits', 'reset', { 'Reset password page': 'ALL' });

// ── run ─────────────────────────────────────────────────────────────────────────────────────
(async () => {
    const unknown = Object.keys(PARTS).filter(k => !KNOWN.has(k));
    if (unknown.length) { console.error('Not in site.js:\n  ' + unknown.join('\n  ')); process.exit(1); }
    try { await fetch(BASE + 'index.html'); } catch { console.error('Start the site first: python -m http.server 8123 (repo root)'); process.exit(1); }
    fs.mkdirSync(OUT, { recursive: true });
    const browser = await chromium.launch();
    const views = {}, parts = {}, misses = [];
    const only = process.argv.slice(2);
    for (const [id, v] of Object.entries(VIEWS)) {
        if (only.length && !only.includes(id)) continue;
        const width = v.phone ? 390 : (v.w || 1400), height = v.phone ? 844 : 900;
        const c = await browser.newContext(Object.assign({ viewport: { width, height }, deviceScaleFactor: v.phone ? 1 : 0.5, reducedMotion: 'no-preference' },
            v.phone ? { isMobile: true, hasTouch: true } : {}));
        await c.addInitScript((tours) => {
            localStorage.setItem('site-lang', 'mn');
            if (!tours) { const g = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { return /^khanjp-tour-/.test(k) ? '1' : g.call(this, k); }; }
        }, !!v.tours);
        const p = await c.newPage();
        let ok = true;
        try {
            await p.goto(BASE + v.url, { waitUntil: 'networkidle' });
            await W(700);
            if (v.go) await v.go(p);
            if (v.tall) {
                const h = Math.min(await p.evaluate(() => document.documentElement.scrollHeight), 6000);
                await p.setViewportSize({ width, height: Math.max(h, height) });
                await W(500);
            }
            await p.mouse.move(width - 2, (await p.evaluate(() => innerHeight)) - 2).catch(() => {});
            if (id.endsWith('hover') && v.go) await v.go(p);
        } catch (e) { ok = false; console.log('VIEW FAILED ' + id + ': ' + e.message.split('\n')[0]); }
        if (ok) {
            const vh = await p.evaluate(() => innerHeight);
            await p.screenshot({ path: path.join(OUT, id + '.jpg'), type: 'jpeg', quality: 62 });
            views[id] = { w: width, h: vh };
            for (const [key, [vid, sel]] of Object.entries(PARTS)) {
                if (vid !== id) continue;
                if (sel === 'ALL') { parts[key] = { v: id, r: [] }; continue; }
                const r = await p.evaluate(sel => [...document.querySelectorAll(sel)].map(e => {
                    const b = e.getBoundingClientRect(), cs = getComputedStyle(e);
                    if (b.width < 2 || b.height < 2 || cs.visibility === 'hidden' || cs.display === 'none') return null;
                    const x = Math.max(0, b.left), y = Math.max(0, b.top);
                    const w = Math.min(innerWidth, b.right) - x, h = Math.min(innerHeight, b.bottom) - y;
                    return w > 1 && h > 1 ? [x, y, w, h].map(Math.round) : null;
                }).filter(Boolean).slice(0, 40), sel).catch(() => []);
                if (!r.length) misses.push(key + '   (' + id + ': ' + sel + ')');
                else parts[key] = { v: id, r };
            }
        }
        await c.close();
        process.stdout.write('.');
    }
    await browser.close();
    // a partial run (named views) keeps what the other views recorded last time
    const file = path.join(__dirname, 'shots.js');
    if (only.length && fs.existsSync(file)) {
        const old = {}; vm.runInNewContext(fs.readFileSync(file, 'utf8'), { window: old });
        const prev = old.PICKER_SHOTS || { views: {}, parts: {} };
        for (const [k, val] of Object.entries(prev.views)) if (!views[k] && !only.includes(k)) views[k] = val;
        for (const [k, val] of Object.entries(prev.parts)) if (!parts[k] && !only.includes(val.v)) parts[k] = val;
    }
    fs.writeFileSync(file, '// Generated by make-shots.js -- do not edit by hand.\nwindow.PICKER_SHOTS = ' + JSON.stringify({ made: new Date().toISOString().slice(0, 10), views, parts }) + ';\n');
    console.log('\n' + Object.keys(views).length + ' views, ' + Object.keys(parts).length + ' parts pictured');
    if (misses.length) console.log('Found nothing for ' + misses.length + ' (they show their parent instead):\n  ' + misses.join('\n  '));
})();
