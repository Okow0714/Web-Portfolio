# Web-Portfolio

Site brand: **Khan Japanese**. Personal "About Me" page + Japanese-learning tools, built by
Sarantsatsral Ganzorig. The nav item and browser tab titles say "Khan Japanese" / "About Me" —
the person's real name only still appears where it's a factual credit (photo alt text, the
privacy policy's legal disclosure of who operates the site), not as site branding.
Static site — plain HTML/CSS/JS, no bundler, no build step, no `package.json`. Backed by
Supabase (Postgres + Auth). Hosted on GitHub Pages. Git repo on `main`.

## Pages

| Page | Purpose |
|---|---|
| `index.html` | The "entrance hall" / hub — site home, nav-brand target. **Rebuilt 2026-10-11 as one screen of six square "seals"** (`.hub-seal`), each a tool: icon and one-line stat at rest, the tool's own screenshot ghosted in behind a short description on hover. A large watermark of the brand mark bleeds off the left edge behind them. `<main class="hub-main">` / `hub.css`. **Everything else is below the fold** — `.hub-stage` is `min-height:100dvh`, so the footer is reached only by scrolling. The old tool cards, the home dictionary search bar, the Dashboard progress widget and the Study Path banner are all gone, and `hub-home.js` went with them (it existed only to drive the last two). Mongolian by default, like every i18n page (see Mongolian first below). **On a desktop the seals are now a DESK** (2026-12-17, the owner's pick of the survey preview artifact): `desk.js` + `desk.css` build `#desk`, a four-column grid of blocks, each 1-4 columns by 1-3 units (**a unit is SQUARE** since 2026-12-20, the owner's request: three rows sized from the column's width in `desk.css`, `--desk-unit`, so never give the rows a fixed height) -- the six tools (name, icon and stat at rest; on hover or keyboard focus of the link those fade out and the description fades in in their place, since 2026-12-20, so a description must fit the square ALONE: the narrowest is 870px wide), Таны явц (progress per tool), and from the Customize menu Сүүлд хайсан / Алгассан үгс / grammar missed. Move by the grip (the carried block lifts and takes the place of the block it is carried onto), fold, remove, add back, resize by the corner a step at a time; the resized block animates its own size, not just its neighbours (the owner's one complaint about the artifact). Saved in `khanjp-desk`. Drag listens on the WINDOW, since a swap re-appends the carried block and moving an element drops its pointer capture. The phone keeps the launcher (`.hub-sheet`), which is also the no-JS page. `desk.*` Mongolian is a Claude draft. Probe: `scratchpad/desk/play.js`. |
| `about.html` | Sarantsatsral's personal "About Me" resume/portfolio page — reached via the footer's "About Me" column or the hub's developer card, not the top nav. Fully standalone: its own `about.css` (forest-teal "Field Dossier" theme), no shared `style.css`, no masthead/footer, a sticky left index-rail layout instead. English only, no i18n. Has its own compact account popover (`.about-account*` classes) rather than the shared masthead's side drawer, but wired through the same `auth-shared.js` and load-bearing IDs (see Account menu below). |
| `path.html` | Study Path (学びの道) — a six-stage route from no Japanese at all to N1, mapping each stage onto specific tools and level ranges. `<main class="path-main">` / `path.css` (warm paper, sumi ink, one saffron marker). **Rebuilt 2026-10-12 as a map plus six pages.** `path.html` is now only the map: a Dunning-Kruger confidence curve with the six stages as points on it (lowest before JLPT, peak at N3, trough at N2, N1 recovering), plus a folded `<details>` explaining that the famous curve is not in Kruger & Dunning 1999 and is largely a statistical artefact. Each point links to its own page -- `path-kana.html`, `path-n5.html` ... `path-n1.html`, `<main class="path-stage-main">` -- which carries that stage's full text, a minimap showing where it sits on the curve, and prev/next links. **The whole thing is static**: the curve's path data, every point's left/top and each minimap are generated from one list of six anchor points and written into the HTML, so there is no script on any of these pages, the route is crawlable and the road can never disagree with the points. The six stage pages share path.html's nav entry via a rule in `build-chrome.js`'s `withCurrent`. The old spine layout (`.path-route`/`.path-stage`/`.path-marker`) is gone. **Not in the masthead nav on purpose** — it is a route through the tools rather than a tool, and it is reached from the hub's `.hub-startpath` banner and the footer's Study tools column. (The row had no space either, until the 2026-09-16 regrouping; now it has, and this stays out by choice.) The per-stage hour ranges are external rules of thumb, labelled as such on the page (`.path-hours-note`, on the map AND on all six stage pages -- see the audit below; that claim was false from the 2026-10-12 rebuild until 2026-11-06); every level range in the copy is real and will drift if the tools change. |
| `game.html` | Word Match ("言葉合わせ") — hexagonal-card **memory** game, JLPT N5–N1. `<main class="game-main">` / `game.css`. **Rebuilt 2026-10-21** (see Word Match below): the honeycomb-matching board, the 4-minute clock, streaks, powerups, the lightning chain and the Wakan flyer are all gone, and `game-board.js`, `game-play.js` and `game-wakan.js` went with them. Palette is now "hanafuda in daylight" — tatami straw, violet card backs, one gold, every surface a flat colour — with the old lacquer board kept as the dark theme. |
| `phonetics.html` | Phonetics Family — kanji grouped by shared phonetic component, ranked by usage. `<main class="phonetics-main">` / `phonetics.css` (light jade; the accent was a warm copper until 2026-11-07, see The palette audit below). **Rebuilt 2026-10-15 as one surface with four views** — gate → board → tree → round — and it no longer loads `phonetics-data.js` at all (see Phonetics below). `phonetics-drill.html` was retired with that rebuild: the round is a view on this page now. |
| `grammar.html` | Grammar Connect — sentence-swap grammar drill. `<main class="grammar-main">` / `grammar.css`. The data is still two tracks of twenty, but the **level select is four bands of ten** as of 2026-10-24 (see Grammar Connect below): a triangle gate and ten right-facing play-button tiles in a row. **Both steps take the shared frame (2026-12-25)**: centred heading and help button at Word Match's height, the pyramid centred in the room left; on arrival one red triangle named for the tool swells and bursts into the four pieces (`gateArrival()`, once per load, never after `?track=`); a band open names itself in the h1 (`renderLevelSelect()` drops its `data-i18n` then) under a centred "← Бүх түвшин" pill, the band chip is gone, tiles and record triangle one centred figure. `renderDiffTabs()` relabels the same pyramid in place rather than rebuilding it. |
| `reading.html` | Dokkai Reader — speech-recognition-driven reading practice. `<main class="reading-main">` / `reading.css` (plum on linen, light). **Rebuilt 2026-10-29** (see Dokkai Reader below): a persistent side info bar beside a stage that swaps between three views, and a level select of twelve regular pentagons. `#text-list-section` is gone — the texts open in a panel beside the pentagons. **The select screens take the shared frame (2026-12-25)**: two solid track pentagons centred under the heading (N5 green, N1 wine); the picked one travels to the centre and bursts into the twelve-level pack, each level in its JLPT colour with its state marked by shape, under the track's name and two centred pills, "← Бүх зам" (`reading.allTracks`, the burst in reverse) and "Алгассан үгс" (the rail as a side panel). The rail shows only while reading; the track cards, side note and crumbs are gone. Where the paragraphs below describe the select screens' rail, cards or crumbs, they are history. |
| `dictionary.html` | Mongol-Japan Dictionary — two tabs: primary Монгол⇄日本語 (`mnjp-data.js`), secondary 漢語⇄和語 Kango/Wago (`dictionary-data.js`, lazy-loaded only when that tab opens). Reads a `?q=` URL param on load to pre-fill/filter the primary tab — the target of the home page's search bar. `<main class="dictionary-main">` / `dictionary.css`. **A picked word opens in a panel beside the list as of 2026-11-01** (see The kanji breakdown below), not in a strip under its own row, and the page has no display title or description. **Opens on a section dial as of 2026-12-13** (owner's request): three four-point stars with smoothly curved inward sides (`#dict-stars`; the star is `.dict-star-face`'s MASK, an SVG of four arcs, so focus outlines on the button are not clipped; labels are two lines and `scratchpad`'s `dict-curve.js` checked every label corner against the arcs at four sizes) that a middle star bursts into on arrival, as Phonetics' JLPT disc does; a pick swells and bursts into its tab, and `#dict-back` ("Бүх хэсэг") runs it backwards. `?q=` and `#mnjp` / `#wakan` / `#grammar` skip the dial, and a tab switch writes the hash. `dict.pickSection` / `dict.allSections` are Claude drafts. **The three are RHOMBUSES since 2026-12-25** (owner's request; the class names still say star), and the dial and an open section take the shared frame: centred heading naming the open section, a centred "← Бүх хэсэг" pill, centred tabs. `scratchpad/menu/anim/rhombus.js` checks every label corner inside its rhombus. |
| `origins.html` | Kana Origins — the three Japanese scripts, for a beginner who knows no kanji. `<main class="origins-main">` / `origins.css`. **Rebuilt 2026-12-17** (see Kana Origins below): the three scripts, each opening a clean character grid, a page per letter (the letter, its kanji of origin, sound, writing pad) and a page per origin kanji (its path and the timeline). |
| `dashboard.html` | Signed-in-only progress page — profile (avatar, editable display name), score vs. site average, per-tool level/text completion, and a link into the Settings modal for account management. `<main class="dash-main">` / `dashboard.css` (**"seal and wine" as of 2026-11-01** — the brand mark's own gold and wine on warm parchment, replacing a cool slate/blue scheme; see The dashboard wears the mark below). This is now the **only** page showing those bars — `index.html` carried a condensed copy until the 2026-10-11 hub rebuild removed it, along with `hub-home.js`, and `tests/progress-totals.spec.js` lost its three index.html placeholder rows at the same time. |
| `settings.html` | **Settings, the account's own page (2026-11-19)**, three tabs cut like the masthead's: Language and display, Audio and speech, Account and contact. `<main class="settings-main">` / `settings.css` (the dashboard's seal-and-wine tokens) / `settings.js` (module) / `settings-i18n-strings.js`. `noindex`. Replaced the Settings and Account details pop-ups -- see Settings is a page below. |
| `privacy.html`, `terms.html` | Legal pages, plain styling via `legal.css`. |
| `credits.html` | Full data and photo credits for every tool, one page, `legal.css` styling like the pages above — the destination for every page's footer "Data & licensing" link. Sectioned with anchor ids (`#word-game-photos`; the two music sections went with the music on 2026-12-24) in case a page ever wants to deep-link to one part instead of the whole page. |
| `reset-password.html` | Standalone, no shared header/footer. |

## The first visit (2026-12-20, the owner's request)

**STUDY PATH IS FOR NEW VISITORS ONLY** (2026-12-20, the owner: "Its only use should be for the new
visitors"). Its desk block, the home page's band and phone card, the phone tab (four tabs now: Home, tools,
Dashboard, Settings), the drawer link and the footer link are all gone, and a saved desk drops the block.
**Do not link the map from the home page or the chrome again**, whatever older notes below say. What
remains: the chooser, the "Your stage" block it sets up, "choose your level again" in the desk's Customize
menu, and the `path*.html` pages themselves, kept in the sitemap for people arriving from a search.


`welcome.js` + `welcome.css` + `welcome-i18n-strings.js`, loaded on the home page, `path.html` and the
six tools. A NEW visitor to the home page is sent to `path.html?start`: pick a look (Bento-box /
Glass-sphere), then a point on Study Path's own road (the chart is cloned, its links turned into
buttons), and the home page opens set up for that level. `?start=level` is the second step alone, reached
from the desk's Customize menu and a link on `path.html`.
- **Who is new** is decided once in `display-prefs.js` (`khanjp-welcome`, `new` / `done`): a device
  already holding any `khanjp-*` / `sb-*` / `site-lang` key is a returning visitor, and one that cannot
  store anything is never new, or it would be redirected for ever. The redirect in `index.html`'s head
  skips search engines and link previews (they must read the home page) and one-time sign-in codes. **A
  test or screenshot script with a fresh context that opens index.html must set `khanjp-welcome` to
  `done`** (or any `khanjp-` / `site-lang` key).
- **The level is `khanjp-stage`** (0-5, this device only). `KhanStage.STAGES` in `welcome.js` holds each
  stage's tools, and the words are the stage pages' own `path.sN.wK` / `dK`: renumber those rows and this
  list moves with them. `desk.js`'s `standard()` computes the desk from it (Your stage, one
  extra block, the stage's tools first) and saves nothing, so a new level gives a new desk; a desk the
  visitor arranged is kept and only gains the stage block. Reset clears the saved copy.
- **On a tool page** nothing redirects: after four quiet seconds (no tour, pop-up or running game) a small
  card asks whether they want the other tools too. Yes opens the chooser; No or the cross sets `done`.
- **On a phone** a level, and a tool's icon on the launcher, opens a full-screen description (a
  `body`-level dialog over the tab bar, everything else `inert`). It is a HISTORY ENTRY: `sync()` draws
  whatever `history.state` says, so the phone's Back closes it and a reload keeps it. `finish()` walks
  back over the chooser's entries before replacing the page.
- The descriptions print `images/hub/<tool>.jpg`, phone screenshots retaken by `node tools/hub-shots.js`;
  rerun it when a tool's phone layout or palette changes.
- All `wl.*` Mongolian is a Claude draft except `wl.full.*`, the pages' own meta descriptions.
Test: `tests/welcome.spec.js`.

## Architecture

**Per-tool findings live in `.claude/rules/`**, which load only when a matching file is opened,
so this file stays short enough to be followed. Split out so far: `word-match.md`
(game.html, game.css, game*.js) and `grammar.md` (grammar.html, grammar.css, grammar.js,
grammar-data.js). Everything else is still below. A paragraph belonging to one tool belongs in
a rule rather than here -- but anything needed BEFORE a file is opened, the large-data-file
list above all, has to stay in this file, because a path-scoped rule only loads once that file
has been read.


**Shared `style.css`**: `:root` holds the light "Burgundy Editorial" tokens (used directly by
the legal pages) plus the JLPT color spectrum (`--jlpt-n5`…`--jlpt-n1`, green→wine, used
wherever a level badge or dropdown link appears — do not touch without checking all five hues
stay visually distinct). It also owns the shared masthead (`.site-header-wrap`, single-row:
K brand mark (`icons/brand-mark.png`; it replaced the old 言 seal on 2026-08-18) + wordmark + nav + account menu, "lifted wine" `#4a2c3a`) and the shared footer
(`.site-footer`, same `--header-*` tokens as the masthead so they bookend the page): a 3-column
grid (brand, study tools, About Me), then a footer-bar whose links row includes "Data &
licensing" pointing to `credits.html` — a real page, not an inline disclosure (an earlier
version tucked the credits behind a `<details>` right in the footer; the user asked for a proper
separate page instead, both because Word Game's and Grammar Connect's full photo/music lists
made that disclosure huge, and because those two tools were *also* independently duplicating
their own credits in-page, under their level-select grids, which is what prompted consolidating
everything onto one dedicated page). The masthead and footer are the same *markup* on the twelve
pages that carry them (every page above except `about.html`, which has no shared header/footer
at all, and `reset-password.html`); `credits.html` itself carries the masthead+footer too.
**Their colour is per-tool, though** (2026-10-24): each of the six tool pages puts
`--header-bg` on `.site-header-wrap`/`.site-footer` set to **exactly the `--seal` that
`index.html` gives that page** -- origins `#0e6c83` (teal), game `#5a55b0`, phonetics `#1f6b52`,
grammar `#b0432f`, reading `#6b1f52`, dictionary `#222939` (sumi ink) -- so the button pressed on the home
page and the page it opens are the same colour. **Origins and dictionary changed on 2026-11-20** (they were
`#a8431f` and `#23405f`): measured with CIEDE2000, origins sat **4.8** from grammar's red by day and **3.5**
in the night header -- one colour to the eye -- and dictionary 15 / 12 from game's violet. Five options were
previewed and the owner chose teal + sumi. The teal is the searched `#11809c` DEEPENED to `#0e6c83`, because
on the lighter one even white reached only 4.57:1 and no gold header text could clear. Closest pair of the
six is now game/reading at 16.8 (night). `scratchpad/ds/colors/solve.js` is the search, `contrast.js` the
per-element check (68 measurements, four theme states). The seal and the page's own `--header-bg` are
two separate literals: change one without the other and they drift apart silently. Four of them already did this but with the seal
*deepened to 68%*, which is what made them not match, and game/origins had no block at all.
**The ground is now fixed, so the text on it had to move**: `--header-accent` is TEXT in nine
places in `style.css` (footer links and headings, nav hover, the account panel's items) and the
shared gold `#e8bd6d` manages only 3.2-3.6:1 on five of these grounds, so each page lifts it to
a pale warm gold that clears 4.5; `--header-text-muted` likewise. `--header-accent-dark` stays
**below** accent on purpose -- it is the far stop of the brand seal's gradient and a border
colour, never text, so 3:1 is its bar, and lifting it independently inverts that gradient.
Dictionary is the one seal dark enough to keep the shared gold untouched.
**The BRAND MARK takes none of that** (2026-10-31). Those lifts are solved for accent as TEXT,
but on the mark accent is a FILL, so every one of them washed the seal out -- reading's brand
seal was `#f6dcea -> #cfa7bd`, a **pink** one; grammar's and origins' near-cream. The logo is
the one thing on the masthead that must not be per-page, so it reads `--brand-gold` /
`--brand-gold-dark` / `--brand-gold-tint` and no page overrides them. The drift had been
announcing itself and nobody heard it: `.khanjp-loader-seal` was hard-coded to those two
values, so the loading screen printed the real gold mark and the masthead underneath printed a
pink one, on the same page, half a second apart.
**Those three tokens are on `:root`, unlike every other chrome token**, which sit on
`.site-header-wrap, .site-footer` together so the two can never drift. The mark is worn in
THREE subtrees -- masthead, footer, and `.khanjp-loader`, which is a child of `.container` and
in neither -- so scoping it to the chrome left the loader's gradient naming an undeclared
custom property: invalid at computed-value time, which paints **`none`**, not an error. That
shipped for one build inside this very change, and only a probe reading the loader BEFORE it is
removed from the DOM caught it -- a screenshot of a finished page never can.
`.account-menu-profile-avatar` is pinned the same way, for the reason `.auth-btn` in that panel
already was. `about.css` keeps its own literal copy, since that page loads no `style.css` and
the token would resolve to nothing there. Each page needs a
**second block under `html[data-contrast="darker"]`**, because `style.css` re-declares
`--header-bg` there at higher specificity and without it the darker setting snaps back to wine.
**`index.html` is the one exception, and it reduces the masthead rather than removing it.** The hub
prints its own large wordmark, so `hub.css` hides `.site-brand` and `.header-nav` and makes
`.site-header-wrap` absolute and transparent, leaving just the language, theme and account controls
in the top-right. The chrome block stays in the page because it also carries the loader and all
three account modals, and `auth-shared.js` wires those by id — deleting it would take the account
menu down, and `build-chrome.js` throws on a page missing its markers anyway. Those three controls
are drawn light-on-wine for the masthead, so the hub re-colours them: measured at **1.62:1** against
the light ground before that override.

**THE TOOL TABS FOLLOW FOUR RULES** (2026-12-24, the owner's "build it" on the "Integrated UI"
canvas's section menu; this wins over the trapezoid paragraphs below wherever they disagree). One
strong colour per strip: the bar is the open tool's colour and the closed tabs have NO fill, labels
and icons `color-mix(--bar 10%, #fff)` (4.92:1 or better). The open tab is the PAGE'S GROUND
(`--tab-ground`, declared at the end of each tool's CSS: origins/game `var(--ground)`, phonetics/reading
`var(--bg-page)`, which body declares; grammar and dictionary as literals, grammar with a Darker
copy) with a deep shade of the tool colour as ink, so it runs into the page. One centre line: the
header is 64px and nothing changes size on hover or open, only colours (hover 18% black, press 28%,
focus a ring 4px inside). Six equal slots, a grid, names wrap to two balanced lines. Below 1320px
(mn) / 1200px (en) the icon goes above the name, below 1000px every tab is an icon; the role line
under the wordmark goes below 1200px. All measured: `scratchpad/menu/check.js` (10 pages x 11
widths x 2 languages x 4 theme states, equal slots, open tab = body ground, contrast, hover moves
nothing, focus ring). The `--h`/`--slant`/clip-path machinery is gone.

**THE SITE IS SHADED** (2026-12-25, the "Integrated UI" design's shading and small motions; before
that the site was deliberately flat). `depth.css`, linked on every page but About after the page's own CSS
and before `glass.css` (which still wins on panes), in `APP_SHELL`. Light from above left; layered
shadows `--e1` (panel) / `--e2` (raised) / `--e3` (under the pointer, dialogs), `--bevel`-style primary
buttons that press in, `--well` for fields, all in the tool's own dark hue by day (`--sh-day` per page)
and black at night. Clipped or masked shapes are NOT shaded here (they already carry a filter on their
wrapper); the bookmark's shadow is `.account-menu::before`, because `.account-menu` holds the fixed panel
and may take no filter. Lifts restate the element's whole transition list. A hand-switched theme
cross-fades for 320ms (`html.theme-fading`, set by `display-prefs.js`'s `fadeTheme()`). Probe:
`scratchpad/depth/check.js` (shadows resolve in both themes, sticky bar and account panel unmoved, the
fade passes through a mid value).

**THE MASTHEAD NAV IS NOW SIX TOOL TABS** (2026-11-16, at the owner's direction, after five
previews: folder tabs, then per-section, then named, then one row, then the shape). The two groups,
their drop-downs and the tap-to-open script are gone; the paragraph below is history. One
`a.nav-trigger.nav-tool` per tool, in the home page's order (origins, game, phonetics, grammar,
reading, dictionary) -- Home is the logo, Study Path is for the first visit only. Each
tab wears its tool's `--seal`, set per `href` in `style.css`, **so that literal now lives in three
places** (the hub tile, the tool's own `--header-bg`, the tab). Shape: a right trapezoid, the
slant a skewed `::before` with `background: inherit` (NOT a clip-path, which would take the drop
shadow); each tab sits on the slant of the one before it by rising `z-index`, and the open one
(`.nav-current`, `aria-current="page"`, both added by `build-chrome.js` matching
`href="page" class="nav-trigger nav-tool"` -- keep that attribute order) is in front. No gold edge,
no folded corner: tried and rejected on sight.
**The tabs are FLAT** (same day, at the owner's direction): one solid fill, square corners, no
gradient, highlight or shadow, like Phonetics Family's tiles. A closed tab is 32px and quiet --
`color-mix(--tab 48%, --bar)` -- and hover gives back its full colour at 37px. The open tab is sized
up (48px, larger type and icon) and filled with **`--bar`, the bar's own colour**, so the two read as
one piece: by day `--bar` is `--header-bg` (each tool page's bar already IS its seal), at night it is
the same 42% shade the bar's gradient overlay paints, written as a flat `color-mix`. `--bar` is
declared on `.site-header-wrap`, where `--header-bg` lives -- on `:root` it would resolve to the
shared wine on every page. A gradient fading the open tab into the page was previewed and dropped.
**Every CLOSED tab has a thin outline** (2026-11-17, owner's call; the open tab has none, being one
piece with the bar): 1px of `rgba(255, 255, 255, 0.3)` in both themes (it was dark gray by
day and solid white at night for one build) -- along the top, the straight side (the face's inset shadows)
and the slant (the `::before`'s), none along the bottom where the tab stands on the bar. It is
inset `box-shadow`, not `border`, because a border would change each tab's measured width.
**Room is measured, per language**: the Mongolian names are ~80px longer. The wordmark beside the
logo stays at EVERY width (it was hidden below 1520px for a day, on numbers that were too cautious);
instead the closed tabs drop to icons below 1360px (mn) / 1270px (en). `scratchpad/tabs/fit-check.js`
checks 20 widths x 2 languages x 3 pages and fails if the wordmark is hidden; `flat2/verify.js`
checks pixel by pixel that the open tab matches the bar in day, night and follow-the-device dark.
**No bar is darkened at night, on any page** (the six tools 2026-11-20, the rest 2026-11-22, both
the owner's picks from previews): header, open tab and footer keep their day colour and only the
page between them goes dark. `--night-keep` is gone; `--bar` is `--header-bg` flat. The hub's
masthead is transparent over its own scene. The phone drawer uses the same markup and shows the tools as rows; the tab sheet's dictionary
label is now "Толь бичиг" like everywhere else (`nav.vocabulary` and `nav.practice` are deleted).
**`prune-css.js` once split a selector list on a comma INSIDE a comment** and left an unclosed `/*`
that would have swallowed the rules after it -- the 2026-09-08 failure shape. Caught by eye in its
own output; it now strips comments before splitting. Check comment balance after any CSS removal.

**THE TABS WERE RESHAPED AND THE RIGHT-HAND CONTROLS REDRAWN** (2026-11-19, at the owner's direction,
after a long run of previews in one mock-up artifact). The paragraphs above describe the 11-16/17 version;
where they disagree, this one wins. **Tabs:** each is a FULL trapezoid now -- `::before` the right slant,
`::after` the left, skewed 18deg, 10px -- in its tool's full colour (no more 48% mix), 33px closed and 38px on
hover, STACKED so each sits on the right slant of the one before it (rising `--i`). **The slant is the height times
tan(18deg)** (`--slant: calc(var(--h) * 0.32492)`), not a fixed width: a fixed 10px left the flat top's corners
standing past the slant (0.7px closed, 2.3px hovered, a 6px block each side of the 50px open tab, reported as
"a weird rectangle on top"). `--h` is an `@property` `<length>` so it animates and the slant follows it.
**Each tab is ONE clip-path shape now (2026-11-20), not a rectangle plus two skewed pseudo-elements.** Where
those pieces met, edge smoothing let the bar show through as hairline seams -- reported as two thin lines
beside the open tab that vanished on zooming in, which is the signature of a seam on a fractional pixel. The
element is cut to the trapezoid and painted `--edge` (30% white over the tab colour); `::before` is the same
trapezoid 1px inside, in `--fill`. Its box includes both slants and equal negative margins give the room back,
so layout and label coverage are unchanged (re-checked). A clip-path clips the outline too, so keyboard
focus turns the edge white instead. `scratchpad/ds/build/seam.js` scans the line under the open tab at six
zooms, both themes, four pages. The open tab is the bar's
colour, 50px, 1.06rem with a 25px icon, and sits BEHIND its neighbours (`z-index: 0`) so neither of their
slants is cut. A 4px line in `--bar` runs under the strip (`.header`'s inset box-shadow) and the open tab
reaches down through it. Closed tabs drop to icons below **1400px (mn) / 1320px (en)**, up from 1360/1270,
for the larger open tab and the controls. **Controls, desktop only:** the language switch is a cream
POSTAGE STAMP (perforation = a hole-grid mask unioned with a solid inner rectangle) showing the flag alone --
`.lang-switch-code` is visually hidden, not removed, because `i18n.js`'s `aria-label` must still contain
the code it names (WCAG 2.5.3); light/dark is a SEAL IMPRINT, an inline `<svg class="im">` in
`_chrome.html` (wavy rim, two rings, fourteen stars, a sun whose crescent is a masked bite translated per
theme state -- the bite is `.im-bite` inside `<mask id="im-bite">`); the account is a gold BOOKMARK hanging
from the top edge 20px into the page, absolutely positioned inside a fixed 58px `.account-menu` so its
hover growth moves nothing (asserted). **"Seal stamp" meant the imprint, not the tool** -- two rounds were
spent drawing a hand stamp and a wax stamper before the owner sent a reference picture; ask for one sooner.
**The phone is untouched**: the imprint is `display: none` below 861px and the glyph `auth-shared.js`
writes into `.theme-switch-icon` is hidden only above it. **A profile picture on the bookmark hangs in a white
rectangular frame** (2026-11-22, 38x48, wholly on the bar); the phone's button keeps the disc.
**On the hub at night the stamp and imprint are BLACK on the moon** (2026-11-22; moon redrawn
2026-11-29 at the owner's direction). **The moon is no longer in the picture**: it was painted out of
`bg-night.jpg` (sky copied from 620px to its left, same height, so the vertical gradient matches) and is
`body:has(.hub-main)::after` in `hub.css`, night + desktop only, centred on the stamp and the seal
(169px in from the 1200px header's right edge, 162px below 1200px wide; 42px down) at radius 66px,
just enough to hold the stamp's far corner (62.8px) at rest and under the pointer. So both icons are
simply black at night; the inline script in `index.html` that measured where the picture's moon fell
is gone, and only clones the imprint for the black copy. **A shaded disc must be centred in its own
gradient layer**: `radial-gradient(circle at 46% 46%, ...)` moves the whole disc 14px, which put the
first preview off centre. `tests/settings-popup.spec.js` checks centring and fit at four widths. **The hub needed two things**: its old rule
filling all three buttons with `--hub-sunk` is now phone-only (it turned the bookmark white), and on a
desktop the imprint prints in `--hub-ink`, since cream vanishes over the day sky. The checker is
`scratchpad/ds/build/verify.js`: shots, each control clicked, the hover shift, fit at 12 widths x 2
languages x 3 pages, and the phone.

**The masthead nav is two groups** (2026-09-16, replacing seven flat items; it was two groups and
a link until Freetime was removed on 2026-10-12): **Practice** (Word Match, Dokkai Reader, Grammar
Connect) and **Dictionary** (Vocabulary, Kana Origins, Phonetics
Family). Dashboard was the third item until 2026-09-22 and is now only in the account
panel: the bar is for sections anyone can open, and the dashboard is the one page that does nothing
without an account. `dashboard.html` therefore has no nav entry to mark, like `index.html` and the
legal pages. A group heading is a `<button class="nav-trigger" data-group-pages="a.html
b.html">` — a heading names a group, not a page, and `.nav-trigger` already resets background,
border and font so a button styles identically to the anchors. `build-chrome.js` reads
`data-group-pages` to put `nav-current` on the *group* whose member is open. Because a heading is
not a link and touch has no hover, the chrome carries a small inline script that toggles
`.nav-item.open` on tap (guarded by `window.__khanjpNavGroups`, since the chrome is copied into
twelve pages); `style.css` matches `.nav-item.open .nav-dropdown` alongside `:hover` and
`:focus-within`. **The per-level dropdowns are gone** — Word Match and Grammar Connect both open on
their own level select, so the nav listed twelve links to states the page offers anyway. The
`?level=` and `?track=` URLs still work. (`nav.allLevels` and the track strings were kept unused
until the 2026-11-15 audit removed them.) **The `@media (max-width: 1280px)` block went with them**: it existed only because seven
Mongolian labels overflowed a 1280px bar, and made every dropdown a full-width fixed sheet at
laptop widths. Measured after the change: zero overflow down to 861px in both languages, where the
860px block (which re-declares the scrolling strip and the sheet itself) takes over. **"Vocabulary"
is a menu label only** — `dictionary.html` keeps "Монгол-Япон толь бичиг" in its title, description
and share card, because that is the phrase Mongolians search for; the menu says Vocabulary /
`Үгсийн сан` only because the heading above it already says Dictionary.

**Below 860px the nav is a drawer, not a bar** (2026-09-17). Measured on a 390px phone: the bar could
give .header-nav 157px for 343px of items, so the third one sat under the account button. The same nav
markup becomes an off-canvas panel (fixed, top 56px so the brand mark stays visible and tapping it
closes again), the groups stop being dropdowns and render as always-open sections, and the drawer adds
two links the bar has no room for: Home (since the brand no longer navigates on a phone) and Study Path.
They carry `.nav-drawer-only`, display:none above 860. The scrim is a child of `.site-header-wrap`,
which is already fixed with z-index 1000, so none of the `.container` stacking games apply. The script
in `_chrome.html` runs both behaviours and checks `matchMedia(`(max-width: 860px)`)` to tell them apart.

**Mobile fixes shipped with it, each measured first:** `origins.html` had no viewport tag, so phones laid
it out at ~980px and shrank it (that is why it alone measured a 64px header and 18 targets under 40px);
the dictionary's result count is `position:absolute` inside the search field, which collided with the
placeholder at 390px and now sits below the field; `.lang-switch` was 33x29 and is now 44x44. Re-measure
with a real 390x844 context before claiming any of this again -- `isMobile: true, hasTouch: true`.
**Shared chrome is generated, not copy-pasted** (`_chrome.html` + `build-chrome.js`). The
masthead, account panel, all three account modals (auth, account details, **and settings** — the
settings modal is deliberately inside the block, since it is the exact region the eleven-page
regex edit corrupted) and the footer — ~205 lines — live **once** in `_chrome.html`, and
`node build-chrome.js` writes them into the twelve pages between
`<!-- chrome:header -->…<!-- /chrome:header -->` and `<!-- chrome:footer -->…<!-- /chrome:footer -->`
markers. **Edit `_chrome.html` and re-run the script; edits made to the chrome inside a page are
overwritten on the next run.** The only per-page difference is `nav-current`, applied from the
filename, so the canonical copy carries none (`index.html` and the three legal pages have no nav
entry of their own and correctly get none). Committed output is plain static HTML exactly as
before — GitHub Pages, `sw.js` and the PWA are unaffected, and neither file belongs in
`APP_SHELL`. The leading underscore is load-bearing: Pages runs Jekyll (still no `.nojekyll`) and
Jekyll does not publish underscore-prefixed files. `_config.yml` exists as of 2026-09-24 but does
not change that — it adds one `include`, for `.well-known`, which Jekyll would otherwise skip for
starting with a dot, and which must be served for the Play Store app's Digital Asset Links check.
Disabling Jekyll with `.nojekyll` would have published `_chrome.html`, which is why it is an
include and not that. The script is
newline-aware — the pages are CRLF and `_chrome.html` is LF, and assembling in the wrong one
rewrites every line of every page as a one-character diff, which is how a real change would hide.
Its guard is that writing the chrome must not *change* a page's `<div>` balance; an absolute
zero-balance test would let one page's unrelated quirk block the whole build. This exists because
the 2026-09-08 outage was one bad find-and-replace applied eleven times at once.

**Motion lives in `style.css`, applied by the page files** (2026-09-18). `--dur-1/2/3`
(0.12s / 0.22s / 0.42s) sit beside the two easing curves that were already there. The shared
file owns the keyframes and the three things no page had motion for at all: `@view-transition`
for cross-document navigation, an entrance on `.modal-overlay:not(.hidden) .modal-card` (modals
are switched with `display: none`, so an entrance animation costs no JS change), and
`khanjpRiseIn`, which each page's own stylesheet applies to its own cards. Two rules for that
last one: **never put it on an ancestor of a fixed element** -- a transform makes that ancestor
the containing block, and the masthead would stop being fixed while it runs -- and never on a
list a page re-renders as you type, which is why the dictionary's rows are left out.
**EVERY ENTRANCE HAS ITS EXIT** (2026-12-11, the owner's rule for the whole site). Modals, the
phone tab sheet and each tool's views (dictionary tabs, Word Match's level select, the four
Phonetics views, Grammar Connect's sections, the reader's sections) fade out as well as in, with
NO JS change: `display` is transitioned with `transition-behavior: allow-discrete`, which keeps
the element drawn through the fade and only then drops it. **It works against the site's
`.hidden { display: none !important }`** -- a running transition outranks an important
declaration (probed; an earlier note here claimed the opposite). Three traps: an entrance
animation with fill-mode **`both` blocks the exit** (the forwards fill holds opacity and the
transition never runs -- the view fades have no fill mode now, which is safe because they have
no delay); a leaving VIEW gets `position: absolute; inset-inline: 0; pointer-events: none`, so
the incoming one takes its place at once instead of appearing underneath and jumping up, and the
JS that measures layout (phonetics' field, Grammar Connect's fold) never sees it; and an id rule
(`#gc-select-section { position: relative }`) outranks `.gc-section.hidden`, so that hidden rule
names the id too. Exits are `ease-in`, which barely moves in the first 60ms -- sample a whole
curve before calling one broken. Kana Origins does its exits in JS (`leave()` / `move()` in
`origins.js`). `scratchpad/ko/exit-check.js` watches each page's views as they hide and reports
display, opacity and position at 80ms and 400ms.
**The first pass did views only, and the owner called it not enough** (2026-12-12): every MOTION a
script plays has its reverse now, not just every view. Grammar Connect's band closes back into its
piece (`closeBand()`: the levels and the triangle as inert ghosts running `openBand`'s motion
backwards; the picked piece appears only when the triangle has become it). Word Match's levels
gather into the middle and the tier node comes home swollen from the centre (`backToTiers()` /
`returnToDial()`; the return classes STAY after the motion, because removing one hands the node
back to `dialIn` and replays the entrance -- `chooseTier` clears them); a cleared hand and the bonus
fold away outside-in before the next deal (`gatherBoard()`, `.is-leaving`). Phonetics' stage dial
has a way back, "Бүх түвшин", that runs the burst in reverse (stages gather, the disc re-forms,
deflates, travels home), and the board's chip now goes back ONE step, to that level's stages.
**Content a script REPLACES gets `ghostSwap(host, render)`** (`shared-utils.js`, `.khanjp-ghost` in
`style.css`): a copy of the old block, inert and id-free, laid over the new one and faded out. Used
by the reader's text panel and rail; Grammar's record and Phonetics' member panel have their own
copies of the same idea. **A re-render is not an arrival**: a level pick no longer replays the ten
tiles' rise, and the reader's rail, rebuilt on EVERY word read, used to fade in from nothing each
word -- it is written in place now unless its kind of block changes. Settings' tab panels cross,
and the tour's card and dim leave (the scrim goes at once so the page answers the next click).
**`hideEl()` sets the `.hidden` CLASS**: Word Match's level-select exit keyed on `[hidden]` and so
never ran for a day. Probes, each proved failing on the previous commit: `scratchpad/ko/`
`gc-close.js`, `gc-pick.js`, `wm-reverse.js`, `ph-reverse.js`, `rest-exits.js`.
**Fixed 2026-12-13**: the reader's pentagon shows "1 N5" (no leading zero, owner 2026-12-13) and is named "1 N5: Дараагийнх, ..." (`reading.levelAria`)
 and an unrendered space sits between its two SVG lines, so the visible text reads "1 N5", not "1N5" (WCAG 2.5.3).

**NOTHING IS SHOWN THAT WAS NOT ASKED FOR** (2026-10-31). This was shipped three times in one
shape: the dictionary answering a search nobody had performed with the first 150 of 3,537 words
(the Kango tab with ALL of its 573, since that one has no render cap), and Dokkai Reader opening
level 01's three texts beside an untouched pentagon pack. The reasoning each time was that an
empty area looks unfinished -- it does not. **An empty panel is information**: it says nothing
is picked yet, and filling it destroys the parent-child relation the layout was built to show.
Each of these now rests on a prompt that names what will appear and where it comes from.
Two things that ARE asked for stay: the dictionary's "recently searched" strip, which is this
reader's own past queries, and `dictionary.html?q=` from the home page's search bar, which is a
search -- `tests/dictionary.spec.js` and the scratchpad's `disclose-check.js` pin both
directions, empty at rest AND populated after the click or keystroke that should populate it,
because an empty panel is also exactly what a broken fill looks like. A part-of-speech filter
counts as asking, so the Kango tab lists on a filter alone.
**The rest of the site was then swept for both faults and is clean** (2026-10-31), by two
detectors kept in the scratchpad:
`drift-audit.js` walks every element of the masthead and footer on all fifteen chrome pages,
keys each by a stable DOM path and reports every FILL that is not identical everywhere. Fills
only -- the first run reported 136 rows because inherited `color` and `borderColor` differ on
every container by design, which buried the one real row. Narrowed to gradients, masks and
backgrounds on childless elements it returns 8, of which 7 are `--header-bg` /
`--header-bg-elevated` / the `nav-current` tint. The eighth was `.auth-btn`.
`idle-audit.js` + `idle-deep.js` look at every page's detail panels at rest AND one click in,
since the reader's fault was on its SECOND view and an arrival-only check misses it. Result:
Kana Origins already prints a prompt and marks its source (`.is-on` on the stone, `.is-lit`
across its row and column -- it is the model for this); Phonetics keeps `#phonetics-node-detail`
`hidden` through gate, board and tree; Word Match renders no level until a tier is picked and
no board until a level is. Nothing else to fix.
**A guessed selector that matches nothing reads exactly like a real finding** -- the first run
reported Kana Origins as filling its desk with "source marked: 0" because it looked for
`.is-active` / `.selected` / `[aria-pressed]`, none of which that page uses.
**`khanjpFadeIn` and `khanjpRiseSm` joined it on 2026-10-31**, and all six tool pages use that
pair: a view arriving fades, nothing already on screen moves, nothing repeats. The split between
them is the rule above stated the other way round -- `khanjpFadeIn` is opacity ONLY, which is
what makes it safe on a whole view, and the 6px rise only ever goes on leaves. It matters on
more than the masthead: a transform would also un-stick Kana Origins' `#op-views` and the
dictionary's `.dict-aside`, and un-fix Dokkai Reader's `.reader-controls`.
Two pages also MEASURE layout in JS -- phonetics sizes its field from the height left over,
Grammar Connect measures its row against the fold -- and opacity changes no layout, which is the
second reason a view fade may not carry a transform.
Per page: **game** fades only its level select (the board already deals its own hand in, and two
entrances for one event is one too many); **phonetics** fades each of its four views plus
`#phonetics-node-detail`; **grammar** fades its sections, staggers the ten `.gc-tri-slot`s at
26ms and fades the record panel; **dictionary** fades the two tabs and *nothing else* -- its
rows re-render on every keystroke, which is the page that warning was written for; **origins**
fades a view in as it is opened (`.op-enter`) and rises its desks, slides and era text in by
opacity and a few pixels.
**`scratchpad/motion-audit.js` exists because a dead selector is SILENT.** A rule naming a class
that does not exist throws nothing and looks exactly as restrained as a rule left out on purpose
-- the same shape as `var(--header-text-dim, ...)`. It resolves every selector against the
running page at the moment it should apply and fails on a match count of zero. It caught two on
its first run: `.kana-face`, which is really `.kana-stone`, and `#phonetics-member`, which was
invented outright -- the real one is `#phonetics-node-detail`. It also walks every fixed and
sticky element on all six pages, scrolls, and checks none changed `position` or moved. Word
Match's own two dozen animations are deliberately untouched. The masthead and footer carry a
`view-transition-name` so they are *excluded* from the page cross-fade: identical on every page,
they would otherwise shimmer against themselves. `about.html` loads neither `style.css` nor the
chrome, so it carries its own copy of the whole layer -- keep the two in step.

**The loading screen holds itself back 0.6s** (`.khanjp-loader`, markup and script in
`_chrome.html`). Measured: every page is ready in 170-460ms on a desktop and 1.0-2.5s on a
phone-speed CPU, because the word data is a megabyte of plain `<script src>` at the end of the
body -- the shell paints, then nothing answers until it is parsed. The delay is what separates
those two cases, and it is a measured number, not a taste: the first draft used 0.18s and the
heavy pages flashed the cover for a quarter-second on a desktop before taking it away.
It is removed from the DOM two frames after `DOMContentLoaded` (this listener is registered
first, so it runs first; the page's own listeners build the content in between) with an 8s
backstop, and it is `pointer-events: none` so it can never trap a tap. Being a child of
`.container` it needs the same z-index lift the modals get -- see the stacking note below.
The brand mark is dark ink drawn for the masthead's **gold seal**; on a wine ground it all but
disappears, so the loader repeats that seal rather than using the bare image.
**Page-scoped theme files** (`hub.css`, `phonetics.css`, `reading.css`, `grammar.css`,
`dictionary.css`, `dashboard.css`, `game.css`, `about.css`, `origins.css`, `path.css`): each defines its own
token block on that page's own wrapper class (see the Pages table). **They do not agree on token
names** — `phonetics.css`, `reading.css` and `origins.css` reuse `style.css`'s names
(`--bg-page`, `--bg-surface`, `--accent`…), but `game.css` calls its surface `--panel` and its
accent `--gold`, `grammar.css` uses `--card`/`--shu-light`, `dictionary.css` `--card`/
`--terracotta`, `dashboard.css` `--surface`/`--accent`. Anything that has to theme itself against
an arbitrary page therefore needs an explicit per-page map, not a copy of the shared names —
see `tutorial.js`'s `THEME_MAP`, which exists for exactly this reason. CSS custom-property inheritance
means every `var(--x)` in that file picks up the page-local value automatically. `about.css` is
the one exception — it doesn't load `style.css` at all, so its tokens live on a real `:root`
instead of being scoped to its wrapper class. Current palette: hub deep wine/gold (dark),
phonetics light jade (accent and ground both, since 2026-11-07), reading plum-on-linen (light), grammar its own accent, dictionary
its own accent, dashboard the brand's own gold-and-wine, game dark hanafuda violet/gold, about forest-teal,
origins warm paper with this page's own hub-seal colour (see Kana Origins below).
**Each page's colors and layout are deliberately distinct — don't reintroduce a shared template
between them.**
**Every page now carries both themes**, `about.html` included. Each token keeps its original
declaration and gains a `light-dark(light, dark)` one directly beneath, so there is one palette to
maintain rather than two. `display-prefs.js` sets
`data-theme` on `<html>` before the first paint and `style.css` turns it into `color-scheme`, which
is what those tokens resolve against; the masthead switch cycles follow-the-device / Light / Dark.
`light-dark()` is a **`<color>` function, not a value switch** -- it may only wrap the colour
itself. Gradients and `url()` therefore cannot go through it (Grammar Connect's daytime sky is a
scoped rule, Word Match's night board photos a JS path swap), and neither can a whole `box-shadow`:
wrapping one is invalid at computed-value time, which resolves the property to `none` **in both
themes**, so the light page silently loses its shadows too. That shipped on three pages and went
unnoticed for a day; write `0 14px 32px light-dark(rgba(...), rgba(...))`, geometry outside. The
plain declaration above each `light-dark()` one is a real fallback only for properties, not for
custom properties -- a token's second declaration always wins, so an old browser gets the invalid
value either way; keep it for consistency, not as protection. Before inverting a token, check how
it is *used*: `--sumi` (dictionary), `--bg-surface` (phonetics) and `--bg-page` (about) are each
both ink AND a fill, so the text sitting on them needs its own paired token.
`about.html` is themed too, and is the awkward one: it loads no `style.css`, so it declares the
three `color-scheme` rules itself and carries its own `#theme-switch` in the index rail --
`auth-shared.js` wires any element with that id, so it needed no new JS.

**Mongolian first, one URL per language pair.** Every i18n page (all but `about.html`) carries
`<html lang="mn" data-default-lang="mn">`, so a first-time visitor sees Mongolian and a choice of English
is remembered sitewide. Only the hub and Kana Origins used to; a link shared into a Mongolian Facebook group
opened the dictionary in English. The static `<title>` is Mongolian and carries the English in `data-en`,
which `i18n.js` swaps in -- it translated nothing in <head> before. **Share previews are raw HTML**:
Facebook's scraper never runs `i18n.js`, so `og:title`/`og:description` are written in Mongolian, with
`og:locale` `mn_MN` and 1200x630 cards from `images/share/` (regenerate with `tools/share-cards/` when a
tool's name or stat line changes -- they read `hub-i18n-strings.js`, but the images do not update
themselves). After deploying a change to them, re-scrape in Facebook's Sharing Debugger; it caches
previews. **Search results are built from the RAW HTML.** Google wrote its snippet for the brand query from the
page body, not the description, so on 2026-09-16 the `<main>` of **every i18n page** had its inline text
flipped to **Mongolian** -- the reverse of the convention below that the inline fallback is the English.
The English now lives only in each page's `*-i18n-strings.js`, and `i18n.js` swaps it in when a visitor
picks English (verified on all eight pages: no Cyrillic survives in English mode). **That flip had missed four pages** (credits, dashboard, privacy, terms: 117 elements still English inline until 2026-12-19), and a reworded string drifts from its inline copy in silence, so `tests/inline-mongolian.spec.js` now reads every page's raw HTML and fails on any `data-i18n` element, `data-i18n-aria` or `data-i18n-title` anywhere in the body whose inline value is not its key's Mongolian. Change a string, change the page. Only `<main>` was
flipped then; **the chrome (`_chrome.html`) and the pop-ups outside `<main>` followed on 2026-12-19**, text and `data-i18n-aria`/`-title` alike, so the whole body is Mongolian inline now. Two things make a re-run of that edit fiddly:
an element can repeat (path.html names Word Match once per stage, so all occurrences are replaced), and
a `data-i18n-html` block can *contain* other translatable elements, whose own edits then find nothing
left to replace -- that is correct, since the outer Mongolian string carries them, exactly as `i18n.js`
does at runtime. **`about.html` is
`noindex, follow`** and is out of `sitemap.xml`: it is the one deliberately English page, and brand
searches should land on the Mongolian home page. It stays linked from every footer.
**No `hreflang`**: it requires a distinct URL per language and both languages share one URL
here. That is also why this only partly helps Google -- the inline fallback text is English until JS runs,
and real Mongolian search ranking would need separate language URLs. **THE HEADING FACE IS LITERATA** (2026-11-22, the owner's pick from four), vendored as four subsets
of its 700, declared `font-weight: 400 900` so every heading weight draws the same face and none is
synthesised. cyrillic-ext is the subset carrying `ү`/`ө`. **`--font-display` is for headings,
`--font-brand` (Fraunces, which has NO Cyrillic) is for the Latin wordmark only** -- never put
Mongolian in it. Prata is gone; About keeps its own Fraunces; the share cards use IBM Plex Sans.
**THE TYPE SCALE IS EIGHT SIZES** (same day): `--fs-12 14 16 18 21 26 32 40` on `:root` in
`style.css`, and **every page title is `--fs-title`** (32, 26 at 600px and under). Write a token,
never a raw rem or px, and never a `clamp()`, which lands between steps: give a second step in a
media or container query. Nothing is under 12px. Exempt: furigana (it follows its word), type
fitted to a shape (memory tiles, kana stones, tree glyphs, round glyphs) and the logo.
**Form controls inherit the font through a `:where()` rule in `style.css`**: the browser's default
had every button without its own family drawn in Arial, Word Match's whole gate included.
`scratchpad/r1122b/sweep.js` walks 265 inner screens and fails on an off-scale size, a Cyrillic
fallback, or any overflow/overlap the previous build did not have.
**IBM Plex Mono is not vendored** —
don't reach for a mono stack in page CSS, a system fallback renders Cyrillic inconsistently; the hub's
small uppercase labels use the body face with letter-spacing instead.

**A LANGUAGE SWITCH RELABELS IN PLACE; IT NEVER REBUILDS** (2026-12-13 language/animation audit).
`i18n.js` now also translates `data-i18n-aria` (aria-label) and `data-i18n-title`, so a control's
spoken name follows the switch -- the chrome's landmarks, the brand link, close buttons, the
dictionary's filters all carried English names on Mongolian pages before. Every tool's
`sitelangchange` handler relabels what is on screen rather than re-rendering it: a rebuild lost
state (the Phonetics stage dial snapped back to the gate, a struck Grammar tile came back live),
left labels behind (Word Match's sound buttons, the reader's title, the deck name inside a
Phonetics round) and REPLAYED every entrance. `setSiteLang` also calls `settleNew()`, which
finishes any finite animation the switch itself started (infinite ones are left alone), so a
language change is not an arrival. Grammar Connect's wrong tile is now `aria-disabled`, and Word
Match's level hexnode names itself by visible text plus an `.sr-only` tail, not an `aria-label`.
Probes: `scratchpad/lang/runtime-lang.js` (`SWITCH=1` switches in place on every page and
compares a state signature; `ANIM=1`, `REPLAY=1`, `RM=1`, `AXE=1`) and `verify-fixes.js`, which
fails four checks on 3965ed5 and none after. **Claude drafts in this pass**, open to the owner's
rewrite: the Mongolian of the new `a11y.*` keys, `phonetics.quickTest`, `dash.editName`,
`credits.wgNight.*`, `game.hintCost` and `tour.game.hands`. The masthead's `.brand-role` line is translated now (`brand.role`), reusing the owner's own
`hub.tagline` wording «Япон хэл сурах хэрэгсэл»; it is NOT part of the logo (owner, 2026-12-13).

**TWO LOOKS: BENTO-BOX AND GLASS-SPHERE** (2026-12-17, the owner's call, from the survey plan of 12-15). The
site as built is Bento-box; Glass-sphere is `glass.css`, chosen in Settings › Language and display
(`#set-look`, `set.look*` strings, their Mongolian Claude drafts) and stored in `khanjp-look`, which
`display-prefs.js` stamps as `html[data-look="glass"]` before the first paint (`getLook`/`setLook`; another
tab's `storage` event follows). Device-only for now, NOT synced to the account. `glass.css` is linked on
every page AFTER the page's own CSS, right before `fonts/fonts.css` (the settings template too), and is in
`APP_SHELL`. It changes the MATERIAL only: soft washes of the page's own seal colour on the ground (lifted
toward white at night), every `<main>` ground transparent and `.background-animation` hidden so they show,
and each page's panels a translucent pane of their OWN surface token, blurred, rounded, with a light edge.
**Every pane rule is `:where(html[data-look="glass"] <scope>) <element>`**, weighing exactly what the page's
base rule weighs, so selected/active/hover states still win -- written with full weight first, it painted
over Kana Origins' picked tile (1.03:1). Blur only on panels, never on list rows, never on an ancestor of a
fixed element (`backdrop-filter` makes a containing block, as a transform does); clip-path shapes untouched.
`light-dark()` takes colours only: a percentage inside it dropped the desk's whole background. Checker:
`scratchpad/glass/check.js` (fixed-in-blur, and 556 text samples measured against the real pixels behind
them in both looks and both themes, so a ratio that is the same in Bento is reported as pre-existing).
Adding a page or panel: add its selectors to both the fill list and the material list.

**Full-bleed pattern** (and a page's ground is painted on body ONLY: on `<main>` it draws a 1200px
box, which is what Grammar Connect's nested boxes and Study Path's side bands were): the same token block is defined on both `body:has(.wrapper-class)` and
`.wrapper-class` (body is an ancestor and can't read a descendant's custom properties), then
`body:has(.wrapper) { background: var(--bg-page); }`. Without this, the shared light `:root
--bg-page` shows as margins outside `.container`'s 1200px cap on wide viewports.

**Account menu**: a full-height side panel (`.account-menu-panel`, fixed to the viewport's right
edge, not a small dropdown), sliding in over a `.account-menu-scrim` backdrop. `auth-shared.js`
wires up `#account-menu` / `#account-menu-trigger` / `#account-menu-scrim` /
`#account-menu-panel` / `#auth-anon` / `#auth-authed` / `#account-menu-profile-avatar` /
`#auth-login-btn` / `#auth-logout-btn` / `#auth-user-email` (a plain, non-interactive `<p>` now,
not a button) / `#account-details-btn` / `#account-settings-btn`, plus `#auth-modal`,
`#account-details-modal`, and `#account-settings-modal`. These IDs and their nesting
(`#auth-anon`/`#auth-authed` inside `#account-menu-panel`) are load-bearing — don't rename or
re-nest without updating `auth-shared.js`. **The closed panel is `visibility: hidden`** (2026-11-18
a11y audit): parked off-screen by `translateX` alone, its buttons stayed in the Tab order and a
keyboard user's focus vanished for two presses on every page. Opening moves focus to the panel's
first control and Escape returns it to the trigger -- and that focus has to WAIT for visibility
(`focusFirst()` retries per frame), because one frame after opening the button still read
`hidden` and `focus()` on a hidden element is silently ignored. The panel's button groups are
`div.account-menu-nav`, not `<nav>`: they were two unlabelled landmarks. The panel's signed-in state is a profile header
(avatar + email) then real navigation: a `Dashboard` link, `Account details` (opens
`#account-details-modal` — just the email), and `Settings` (opens `#account-settings-modal` —
the language toggle, now with flag emoji, plus the delete-account danger zone), with Log Out
pinned to the bottom via `margin-top: auto`. The **language switch lives in the masthead** (`.lang-switch`, `[data-lang-switch]`, wired in
`i18n.js`) and is reachable without an account — it is the one setting a visitor needs before
deciding whether to sign up. **Its flag shows the language the page is IN** (owner, 2026-12-15; it
showed the target before), while its spoken name still says what pressing it does. Both flags are drawn
at their official 1:2 from the Wikimedia Commons files (public domain), the Mongolian one with the full
Soyombo -- the earlier one was a made-up approximation. They live in `i18n.js` (`FLAG_MN`, `FLAG_GB`)
and the Mongolian one in `_chrome.html` too, since the pages open in Mongolian. The Settings modal's
copy of it is gone; Settings now holds the page-tutorial reset and the delete-account danger
zone, and is offered signed out as well as signed in — its default rule uses the masthead's `--header-*` tokens, and `.settings-lang-row
.lang-toggle-btn` overrides with page-level tokens since a modal is a sibling of
`.site-header-wrap`, not a descendant, so `--header-*` doesn't cascade there. `.auth-btn` is
shared across the account panel and every modal; the panel's copy is pinned to masthead gold via
`.site-header-wrap .account-menu-panel .auth-btn` (see `style.css`), the modals keep the page
accent. **That pin named `--header-accent` and so came undone on 2026-10-24** without anyone
touching it: the rule exists to stop this exact drift -- its own comment says the button "came
out blue on the portfolio and copper on Phonetics Family" -- and the per-page accent lifts
turned the token it was pinned TO into a per-page one. Measured 2026-10-31: a **pink** button
on the reader (`#f6dcea -> #cfa7bd`) and a near-white one on Grammar Connect. **A fix pinned to
a token is only as fixed as that token's scope**, which is the lesson, and the same one the
brand seal taught an hour earlier. It reads `--brand-gold` now.
**Putting the real gold back re-opened every ratio measured against the washed one.** The label
and the account avatar's initial were `var(--header-bg)` -- each page's own seal -- which passed
only because the gold under them was being bleached by that page's own accent lift. On real gold
the six seals measure **2.22-4.22:1** (grammar 2.22, origins 2.35, game 2.44, phonetics 2.50).
Both are `--brand-ink` (`#4a2c3a`, the brand's own wine) now, 4.78:1 on the gradient's dark
stop, which is the stop that has to clear. This also closes the `#auth-login-btn` ~3.28:1 that
was on the open list. `about.html`'s `.auth-btn` is NOT part of this -- it is that page's own
forest-teal design, not a copy of the shared one, and measures 5.35 / 7.01.
**`.account-menu-note` was the same shape and is fixed with it**: it is the ONE piece of muted
chrome text sitting on `--header-bg-elevated` instead of `--header-bg`, and the elevated ground
is the lighter of the two -- so the token that clears on the masthead failed inside the panel,
at **2.84:1** on dictionary, the one page whose seal is dark enough that it never lifted the
muted token at all. It takes `--header-text` now (4.54:1 at worst, on origins), which is also
the right weight: it is the sentence explaining why the Log in button under it exists.
**That probe only sees the SIGNED-OUT panel.** The signed-in items -- the profile header, the
email line, the Dashboard/Account/Settings rows -- need a real session and are not covered. `about.html` mirrors this same ID contract (it shares `auth-shared.js`) but with its own
compact `.about-account*` markup/CSS sized for its sidebar rail rather than a full drawer.

**NO MUSIC ANYWHERE ON THE SITE** (2026-12-24, the owner: "just useless and unnecessary"). Every sound
EFFECT stays. `sound/` (144MB of tracks) and `music-player.js` are gone; Word Match's and Grammar
Connect's toolbar speakers step only their sounds level; Settings lost the two music rows and the music
sliders; `KhanAudio` has no `selectMusic`/`flow` and its TOOLS list only `sfx`; the account sync no longer
carries the three music keys (old values left on a device are never read); credits and privacy no longer
name music. Where paragraphs below describe music, tracks or the music player, they are history. Do not
add music back without the owner asking.

**SETTINGS WAS REDRAWN** (2026-12-24, the owner's pick of the "Settings redesign" canvas artifact). The
three sections are a list down the side (`.set-layout`, a row of three when the container is under
760px, which is container queries because the same markup sits in the 860px pop-up), each with an icon
and a line saying what it is set to now (`.set-tab-sum`, filled by `paintSummary()` in settings.js; the
audio line is `set.sumAudio`, signed out `set.sumSignedOut`, both Claude drafts). Still a tablist with
the same ids; arrow keys in both directions. Each block of rows is a `.set-group` panel on the ground.
Day/night, the look and the furigana style are PICTURE cards (`.set-card`, `aria-pressed`): small
literal-colour drawings of the theme or look, and 日本語 with each reading above it (the old sample line
is gone). Darker is `.set-switch`, drawn around the text auth-shared.js writes into
`#darker-toggle-btn`. Sounds are one block per tool in its seal colour; microphone and speaker sit side
by side. Signed in, the profile is a wine strip; the danger zone an outlined block. `--font-jp` is
declared only in dictionary.css, so elsewhere a `font:` shorthand naming it is dropped whole (the 日本語 samples rendered at
16px for one build); the samples use `--font-display`, which carries the Japanese fallbacks.

**SETTINGS IS A POP-UP AGAIN, AND STILL A PAGE** (2026-11-29, at the owner's direction, previewed
first; this paragraph wins over the 11-19 one below where they disagree). In the side menu, Settings
(`.acct-set-toggle`, still `#account-settings-btn` / `-anon`) unfolds its three sections
(`#acct-set-subs[-anon]`), real links to `settings.html#display|audio|account` carrying
`data-settings-tab`; the phone tab bar's Settings tab carries it too. `auth-shared.js` turns any such
link into `openSettings(tab)`: on settings.html it switches the page's tab, elsewhere it loads
`settings-popup.js`, which fetches settings.html ONCE, moves its `<main>` into a `#settings-modal`
`.modal-overlay` with a wide `.modal-card` (the game menus' card, light in both themes), loads
settings.css, audio-prefs.js and the dashboard/settings strings if the page lacks them, calls
`window.khanjpWireSettings()` (auth-shared.js's controls, now wired by function with `wireOnce`, not
captured at load) and THEN loads settings.js, a module that wires whatever markup exists when it
runs -- so the markup is kept between opens, never rebuilt. settings.js only reads/writes the hash on
the page (`ON_PAGE`) and exposes `window.KhanSettings.openTab`. **The pop-up's wrapper is
`.settings-pop-body`, never `.settings-main`**: settings.css paints `body:has(.settings-main)`, which
would repaint any page the pop-up opened on. `.modal-card h3` (26px) outranks `.set-label`, hence
`.settings-pop-body h3.set-label`. Any failure falls back to navigating to settings.html. The three
tab names moved to `i18n-strings-shared.js` (the side menu shows them everywhere). Test:
`tests/settings-popup.spec.js`.

**SETTINGS IS A PAGE, NOT A POP-UP** (2026-11-19, at the owner's direction, previewed in the mock-up
artifact first). The side menu lost "Account details"; its Settings item, signed in or out, and the phone
tab bar's Settings tab are plain links to `settings.html` (`#display`, `#audio`, `#account` open a tab). The
two pop-ups left `_chrome.html`, so `#account-details-modal`, `#account-settings-modal` and
`#account-details-btn` exist nowhere now (`tests/auth-ui.spec.js`'s CONTRACT says so). **The controls that
were in the pop-up kept their ids and moved to the page**, so `auth-shared.js` still drives them unchanged:
`[data-reading-style]`, `#darker-toggle-btn`, `#tutorial-reset-btn`, `#account-danger-zone` and every
`progress-reset-*` / `account-delete-*` id. Each of those blocks now checks the element exists, since every
other page lacks them. **Inline text is Mongolian, generated**: the page is built from
`tools/settings-page/settings.template.html` by `node tools/settings-page/make-settings.js` (then `node build-chrome.js`), which fills `{{key}}` from the strings
files so the inline copy cannot drift from them; edit the strings and rerun it rather than the HTML by hand.
**THE MONGOLIAN OF EVERY NEW `set.*` AND `auth.mfa*` STRING IS A DRAFT BY CLAUDE**, written so the page could
ship, which the owner said they will rewrite -- like `tools/grammar-foundation.json`, the one other place the
author's own words are not. Rows the pop-up had keep the author's existing `account.*` strings.
**Two-step verification is Supabase's TOTP (authenticator app), chosen because it is free**; text messages
would need a paid SMS provider. Settings enrols it (QR code + key, then one code); `auth-shared.js` asks for
the code after a password sign-in AND on any restored or provider session whose assurance level is still
aal1 (`needsSecondStep()`, `#auth-mfa-form` inside `#auth-modal`, title swapped BY KEY so `i18n.js` cannot
rewrite it back to "Log in"). **What makes it real is migration 013**: a RESTRICTIVE policy on every user
table refuses an aal1 session of an account that has a verified factor.
**013 AS WRITTEN LOCKED EVERY SIGNED-IN VISITOR OUT, and 014 fixes it** (2026-11-20): its policy read
`auth.mfa_factors` directly, as Supabase's MFA guide shows, but in this project `authenticated` has no
SELECT on that table, so the policy itself raised `42501` on EVERY signed-in query on all ten tables.
Found only because a profile picture would not save. `supabase-migration-014-two-step-fix.sql` routes
the check through `public.allowed_aal()`, SECURITY DEFINER, which answers for the caller only; if even
its owner cannot read the table it DROPS the policies instead (two-step becomes a screen only) rather
than leave accounts unusable. Never point a policy at a table in `auth` without checking the role can
read it -- an RLS expression that errors fails the whole query, not just the row. Without that migration the second
step is a screen only. SECURITY DEFINER functions (`delete_own_account`, `reset_own_progress`) bypass RLS
and are not covered by it.
**Profile picture and phone number live on `user_settings`** (owner-only since migration 009; columns
added by 013). The picture is resized on the device to a 160px JPEG data URL (~5-15 KB), so there is no
storage bucket; `auth-shared.js` keeps this device's copy in `khanjp-avatar`, paints it on the bookmark
and panel (`.has-pic`) and fires `avatarchange` (the dashboard listens). Before 013 is run, saving either
fails politely and nothing else breaks -- the sync's own select never names the new columns.
**Sound is per tool now** (`audio-prefs.js`, `window.KhanAudio`, loaded before every page script that makes
a sound). **Volumes are PERCENTAGES** (2026-11-20, Settings shows them as sliders that also take the mouse
wheel, 5% a notch): `khanjp-volp-<game|grammar|phonetics>-<music|sfx>`, read through `KhanAudio.volume()`.
Older stores are read through 0/30/60/100 -- the day-old step keys `khanjp-vol-*` and the site-wide
`khanjp-volume` -- so nobody's level resets. The toolbar speakers keep four steps: `level()` derives a step
from the percentage and `setLevel(step)` writes 0/30/60/100. A tool's toolbar speaker steps ITS music and sounds together;
Settings sets them apart. `music-player.js` takes `{ tool }` and `setTrack(src, 'select'|'level')`:
`khanjp-music-select=mute` keeps the level select silent, `khanjp-music-flow=sparse` plays a level's track
once then waits 1-4 minutes at random. The chosen speaker (`khanjp-speaker`) routes the music element and
every AudioContext through `KhanAudio.useSpeaker()`; the chosen microphone (`khanjp-mic`) feeds the reader's
voice gate and is handed to `recognition.start(track)` on a computer (Chrome/Edge 133+; elsewhere ignored).
The read-aloud voice cannot be routed by any page and stays on the default speaker. **Volume is LIVE** (2026-11-20): `audioprefchange` is a DOM event and reached only the page that
fired it, so a tool tab left open behind Settings kept its old level until reloaded. `audio-prefs.js`
now turns another tab's `storage` event on any of its keys into the same event, the music player
fades in 150ms when the change is a volume, and the effects read the volume per cue. Settings also
PREVIEWS: dragging a music slider plays that tool's track at the new level (fading out 1.2s after
the hand stops), a sounds slider a short paper tick. `scratchpad/vol-live.js` drives two tabs. Volumes and music
choices sync with the account; the two device ids deliberately do not.
**Checkers**: `scratchpad/ds/build/settings-check.js` (49 checks; a planted session and every Supabase
call answered by the test, so the signed-in tab, each save's payload, two-step setup and the code prompt
are exercised without a real account) and `audio-tools-check.js` (the music element captured in each tool).
**A display rule outranks [hidden] here too**: `.set-signedout` is `display: grid` and stayed on screen for a
signed-in visitor until it answered `[hidden]` -- the check now reads computed display, not the attribute.

**Page tours** (`tutorial.js` + `tutorial.css` + `tutorial-i18n-strings.js`, on the five tools
and `dashboard.html`): first-visit coach marks that spotlight a page's real controls one at a
time. A tour is a list of *scenes*; a scene runs the first time its `when` element is visible, so
a page can teach its level grid on arrival and its board later, when a board exists.
`localStorage` remembers each scene (`khanjp-tour-<page>-<scene>`), and the shared notation key
(furigana, the Cyrillic readings, JLPT badges) is shown once for the whole site
(`khanjp-tour-key`). **Every selector in `TOURS` is a real element on that page and nothing
checks them but the tour itself** — a step whose element is missing is silently dropped, so
renaming an id in a tool quietly removes a step rather than breaking anything visibly; the
scratchpad's `verify-tour.js` walks all six and reports the step count. The overlay is appended
to `<body>`, never inside the page, to stay clear of `.container`'s stacking context. The tour
never starts on top of an open `.modal-overlay`. Adding a tool means adding its scenes here.
**Phonetics is one surface, four views** (2026-10-15): the **gate** (a dial of five JLPT discs; on
arrival a JLPT disc in the middle swells and bursts into the five, with the stages' spring, and is then
gone for good -- `renderGateDial({ burst })`, 2026-12-13 at the owner's request, skipped on a deep link,
a phone or reduced motion;
picking one sends its disc to the centre, swells it for a measured 1s and bursts it into that
level's stages — a one-stage level has nothing to burst into and goes straight through), the
**board** (title `Дуудлагын бүлэг N3-1`, a Quick Test bar, and a near-square field of solid tiles
coloured by what the drill last asked), the **tree** (one family, radial, with a member panel
carrying the example sentence), and the **round**. All four live in `phonetics.html`; the round is
not a separate page, because the field beside a question is the answer key.
**The field's tile size is measured, not chosen** — whatever height is left of the window after
the title, the bar and the legend, divided by the row count, against the same for width, smaller
wins; the Quick Test bar is then set to exactly the field's width. `columnsFor()` is
`floor(sqrt(n))`, so 44 shapes become 6×8. `.phonetics-main` is `min-height: 100dvh` and a flex
column so the field has something to measure against; the footer is below the fold, as on the hub.
**Every view that sets `display` must also answer `[hidden]`** — a display rule outranks the UA
stylesheet, and without `.phon-app[hidden]` the board stayed on screen behind the round.

**`phonetics.html` does not load `phonetics-data.js`** (~2.8MB) any more. Everything that reaches
the screen is in `phonetics-quiz-data.js` (~210KB, generated): shapes, their shared sounds,
members with readings and glosses, and `PHONETICS_EX`, **one checked example word per kanji**
(`w` word, `r` reading, `s` the sound it shows, `f`/`k` when a compound changed that sound, `mn` a
gloss where one exists). It shows under the member you click and again beside the answer in a
round.

The checking is the point, and it has two traps. **A sound that merely appears in the reading
proves nothing** — it could belong to another kanji in the word, so position decides: a kanji's
reading sits where the kanji sits (甲虫 does not show 虫 reading こう). And **a compound regularly
voices or clips what it borrows** (塩分 ぶん for ふん, 発表 はっ for はつ); those count, and are
labelled rather than hidden. Candidates come from `mnjp-data.js`, `game-words.js`,
`dictionary-data.js` and the Dokkai Reader's tokenised passages (whose every token carries a
reading *and* a Mongolian gloss), plus every compound mined out of the site's furigana — 5,790
word forms, because the vocabulary lists alone reach only half the kanji. **A real compound always beats the
headword repeated** (性 → 個性, not 性), then a gloss, then the least sound change.
**677 of 684 kanji get a word (99.0%), 491 of them with a Mongolian gloss (72%)** — 548/362 of
those derived, plus **133 written by hand** by the site's author in one pass (2026-10-15), which
is what took it from four fifths to all but seven. An ungloss word is still shown — 忠実(ちゅうじつ)
under 忠 demonstrates the reading, which is the lesson, and the node already prints the kanji's
own meaning. Example *sentences* were tried first and reached 74.4%; words beat that and are a
quarter of the bytes.
`tests/phonetics-quiz.spec.js` re-checks every stored word by position, so a bad one cannot ship.

**The 7 still without a word are the genuine exceptions, not a gap**, and the tree draws them
**adrift**: 砂 涼 笛 腸 貿 訳 廉 take none of their family's shared sounds at all (1.0% of the 684),
so no word can demonstrate what the component predicts for them. `isApart()` is the test, and a
member that fails it gets a spoke that sets out from the core and **stops short**, sits a ring
further out, and carries a dashed copper face; the header says so and the panel explains it.
**The spoke has three states, not two** — it used to key only on the family's first sound, so
尺 and 釈 (which read シャク, a sound the 尺 family does share) were drawn exactly like a member
taking none. Now: solid jade for the headline sound, dashed jade for another shared sound,
severed copper for adrift.
**Checked against the full series before writing that copy**: for all 7, no sibling takes their
reading either, so they are adrift from the series and not merely from its commonest sound. The
page therefore explains the *general* reason (a shared component records a Chinese sound class
whose branches had already split before Japanese borrowed them) and names a specific history for
only one. **訳 is the single documented case**: it was 譯, whose phonetic was 睪, and the postwar
reform swapped 睪 for the simpler 尺 — here and in 沢←澤, 択←擇, 釈←釋, which is four of this
family's five members. Do not add per-kanji etymologies for the other six without a source; the
data supports "its reading is unique in this series" and nothing more.
(The 136 missing before the hand pass split 131 vocabulary gaps — the kanji *does* take the
sound, the repo just had no word using it — and these 7.)
`tools/build-phonetics-wordlist.js` writes `tools/phonetics-words-todo.md` (the worklist, one
jisho link per kanji) and keeps `tools/phonetics-words-manual.json` in step; the generator reads
that file back and a hand-written row wins outright, but is checked like every other, so a typo
fails the build. Build-time only, like `tools/jlpt-levels-manual.json` — keeping it separate from
the derived data is the provenance record.

Related: `phonetics.html` used to auto-open its "what's a phonetic component?" modal on *every*
load; that is gone — the tour points at the button instead.

**The Study Path audit, and five things a screenshot could not have told you** (2026-11-06).
A visual pass over `path.html` and the six stage pages found five faults, every one measured
rather than eyeballed, and all five are fixed. The probes are
`scratchpad/path-verify.js` (28 checks: four theme states, five viewport widths, a real 390x844
phone, all six stage pages, both languages) and `scratchpad/path-place.js` (the label-placement
table).
**The five JLPT discs borrowed a token solved for a different ground.** `--stop-hue` read
`--jlpt-n*-ink`, whose own comment in `style.css` says it is solved to sit on the pale
`--jlpt-n*-tint`; those five are flat hex with **no `light-dark()` pair**, and this page paints
them on `--paper-raised`, which inverts. Measured 2.02-3.30:1 in dark and **1.89:1 in
light+darker** -- the worst reading is on the Darker axis in the LIGHT theme, which no light pass
and no dark pass can reach, which is why it survived every previous sweep. `かな` escaped because
stage 0 takes the page-local `--ink-faint`, which does have a pair: **the five that broke are
exactly the five that borrowed.** The page now owns `--stop-n5..--stop-n1`, and the darker block
restates all five, because it outranks a `light-dark()` pair at higher specificity.
**N3 and N2 sit at dE 14.3 in LIGHT and that is pre-existing** -- proved against a worktree of
HEAD on :8124, where it is 14.3 in both themes (the hues did not respond to theme at all, which
was the bug). Two of the five discs are nearly one colour in the default theme. Left alone
because fixing it changes the page's shipped appearance; `path-verify.js` prints it as
PRE-EXISTING rather than failing on it, so it cannot be mistaken for a regression later.
**A positioned pseudo-element paints above a static sibling**, and the phone layout sets
`.path-stop { position: static }` while `.path-chart::before` is absolute -- so the spine was
drawn straight THROUGH all six discs, striking out every glyph. Desktop never showed it: both are
positioned there and DOM order wins. The fix goes on `.path-stop-disc`, **never on `.path-stop`**,
which carries inline `left`/`top` generated for the desktop plot -- `position: relative` there
re-activates them and the disc jumped from x=49 to x=164 (tested). The spine was also 4px off
centre, now 0.0.
**Label placement is measured per stop, not reasoned about.** Every label hung below its disc,
which is right in a trough and wrong at a peak or on a climb; the road ran through stages 2, 3
and 5 at every width above 760px. `scratchpad/path-place.js` tries eight placements against 900
road samples at five widths and prints the table. Stages 3 and 5 are clean simply moved above.
**Stage 2 has no clean vertical answer at all** -- mid-climb it is crossed hanging below (45
points) and crossed centred above (35) -- so it takes `data-label="above-back"`, shifted into the
upper-left quadrant a rising limb leaves empty. My first guess for stage 2 was plain `above`, and
it measured 35 hits: the table is there because the geometry is not obvious.
**`max-width` does not belong on a block that paints a fill.** `.path-ready` was in the measure
cap list and so was a filled saffron band stopping **225px short** of its 820px card. The measure
belongs on the TEXT, so each band wraps its copy in a span. Two traps: `.path-ready` and
`.path-hours-note` are both `<p>` inside `.path-card`, so `.path-card p` caught them whatever was
done to their own rule -- the cap list has to say `:not(.path-ready):not(.path-hours-note)`
outright. And a band that spans its card measures **2px narrower** than the card's bounding rect,
because `.path-card` has a 1px border; an off-by-one there reported all six pages broken when
they were right.
**The hours caveat was buried and is back where the hours are.** All seven pages print hour
ranges; the caveat survived only as one sentence inside the CLOSED `<details>` about the
Dunning-Kruger curve, and the six stage pages had none at all. `.path-hours-note` was still in
`path.css`, used by no HTML -- the fossil of it having been done right, its own comment saying it
should sit "where they are first used, not in a footnote nobody reads". **Not one word of the
Mongolian is newly written**: `path.hoursNote` is the second and third sentences of
`path.essay6`, lifted programmatically out of the strings file with the subject made explicit
(`Эдгээр нь` -> `Цагийн тоонууд нь`), so the author's own copy is what ships.
**Three of my own probes were wrong before they were right**, which is the convention working:
a `getPropertyValue('--paper-raised')` read handed back the literal `light-dark(...)` string and
digit-scraping it produced `rgb(9,4,1)`, inventing six hover failures that did not exist (resolve
through a probe placed INSIDE the declaring subtree, as `tutorial.js` does); a hit test probed
the disc's x rather than the spine's and so missed the strike-through entirely; and the
off-by-one above. Also: `resize_page` to 390px silently does not take on Windows (`innerWidth`
stays 502, the minimum window width) -- use a real `isMobile`/`hasTouch` context and assert
`innerWidth === 390` before believing a phone measurement.
**The language key is `site-lang`**, not `khanjp-lang` -- the other prefs use the `khanjp-` prefix
and i18n.js does not, which cost one false failure.

**KANA ORIGINS IS ONE PAGE PER LETTER** (rebuilt 2026-12-17 at the owner's direction, previewed in a
Design artifact first; it replaces the 2026-12-11 three-lens page). The owner's brief: a more modular
look, theory and history merged, a script opening a CLEAN grid alone, each letter its own page with
both kanji of origin, audio and practice, and **the statistics removed** (the BCCWJ share figure and
`REG` are gone). Then two corrections: audio and practice are sections of the letter page, NOT opened
from the origin kanji; and an origin kanji opens a SEPARATE page with the history and timeline.
Four screens, all drawn by `origins.js` into `#op`: the three scripts (solid teal / violet / ink
blocks); a script's grid (kana: the printed table on its side, 46 tiles; kanji: **all 1,550 of
`kanji-index.js`**, which the page now loads again; tiles are NUMBERED in school-grade order, which keeps
`#k-N` links stable, and SHOWN in the order picked, see the search note below); a letter's page, four blocks in one
`data-mod-host` snap grid (the letter with prev/next, its kanji of origin -- for a kana its hiragana
AND katakana sources, for a kanji itself -- the sound, and the KanjiVG pad with look-alikes); and an
origin page, the path to the letter and the nine-era rail with the owner's era text and photos inline.
**The kanji grid has a search field and four orders** (2026-12-17, owner's request): the field takes a kanji (or a word: its kanji), a reading in either kana or spelled out in romaji or the page's own Cyrillic (mizu, kō, мизү; long vowels match either way; a spelled reading ranks under an exact meaning, so "sun" is 日 before 寸; the converter is `kanaOfTyped` + `kanaKey` in `shared-utils.js`, and the dictionary's MN-JP and Kango tabs use it too, a Cyrillic spelling there counting only as a WHOLE reading because it is also Mongolian), an English or Mongolian meaning, or a stroke count; Enter opens the best match. Orders, saved in `khanjp-origins-ksort`: Relevance (default; best match while searching, else commonest by newspaper rank), Category (15 THEMES -- numbers, time, places, nature, living things, body, people, daily life, actions, mind and speech, learning and religion, work and money, politics and law, qualities, general -- from `kanji-themes.js`, every kanji filed once BY HAND by Claude on its commonest sense, 2026-12-19, after the owner said category meant "numbers kanji, political, daily use kanji", not grades; `tests/stroke-order.spec.js` checks every kanji is filed exactly once; the theme names are Claude drafts), Efficiency (frequency rank x strokes, lowest first: the most use for the fewest strokes, Claude's reading of "language efficiency"), Phonetics (families from `phonetics-kanji-index.js`, loaded on first use; a family of one is no group, so 740 of the 1,550 are in 220 groups and the rest last). The order only rearranges tiles: `data-i` and the hash stay the KFLAT index, and prev/next on a letter page follow what the grid showed. Typing redraws `#ko-kbody` only, never the field. Probe: the scratchpad's `kd2/find.js`. Its Mongolian is a Claude draft.
**Grouped by grade, not JLPT, on purpose**: this repo's JLPT filing misses the commonest kanji (一 人
日 大 学 file as no level, the same gap the kanji breakdown note describes), so an N5 group would have
lacked them. `gr` and `fq` were added to `kanji-index.js` by `tools/build-kanji-index.js` (KANJIDIC2,
same licence); the build now writes `"k":{...}` with no space, the shape `tests/owner-copy.spec.js`'s
regex reads. Only the 31 kanji of the earlier page have formation notes (`FORM`: picture, sign, or
parts); every other kanji's origin page shows Chinese character -> on -> kun, which is all the data says.
Hashes: `#h` grid, `#h-12` letter (kana: row * 11 + column; kanji: index into `KFLAT`), `#h-12-a` its
katakana-source page, `#k-3-k` a kanji's; old `#practice-x` lands on the script's first letter and
`#theory-x`/`#history-x` on its grid. A breadcrumb bar under the masthead is the way back everywhere.
Arrow keys step letters on a letter page. Every screen fades out before the next is drawn (`move()`),
an era switch crosses with `ghostSwap`, a language switch redraws with `stay` (no entrance).
The read-aloud is the device's `speechSynthesis` (ja-JP); a kanji gets one button per reading, since a
bare kanji is read by whichever reading the voice guesses, and a note shows when there is no Japanese voice.
**The theory lens's three points per page are not shown anywhere now** (the owner did not answer whether
to keep them); their strings stay in the strings file unshown, as the typing drill's do.
**The typing drill is gone from the page but not from the data**: `khanjp-origins-typing` is still
merged with the account by the sync below, so nobody's points are lost.
EVERY NEW MONGOLIAN STRING (`origins.n.*`, `mod.or.hero/origin/sound/practice`, and the earlier
`origins.v.*`) IS A DRAFT BY CLAUDE, open to the owner's rewrite; owner keys are reused unchanged.
Probes: the scratchpad's `kd2/walk.js` (every screen, two themes, both languages, a phone),
`kd2/axe.js`, `kd2/mod.js` (resizes a block with a real mouse and reloads).
**Progress follows the account** (2026-12-08, the owner's yes; migration 015, `origins_progress`, one
row of two jsonb documents). localStorage (`khanjp-origins-typing`, `khanjp-origins-draw`) still holds
it signed out; signed in, `syncNow()` in `origins.js` merges both ways and never subtracts. Typing
points are a counter PER BROWSER (`xpBy`, a random label kept in `khanjp-origins-device`) and summed --
one total merged by max loses the points of whichever device synced second. Records keep the higher
score, recent rounds union by time, drawing keeps the higher best and try count.
`khanjp-origins-owner` holds the account the copy was last merged with and that account's `reset_at`:
a different account signing in on the device takes its own progress instead of receiving the previous
person's, and **a reset cannot delete the row** -- a device still holding its copy would upload it
straight back -- so `reset_own_progress()` empties it and stamps `reset_at`, and a copy older than
the stamp is dropped. Before 015 is run every request fails quietly and the device copy carries on.
The reset also clears `khanjp-phonetics-seen` on the device now: Phonetics merges that set UP on every
load, so a reset there used to undo itself (on other devices it still can; Origins' stamp is the fix).
`privacy.html` names both tools' progress; the new Mongolian clauses there are Claude's drafts.
**`KANA_ROWS` is the printed table** (tests/stroke-order.spec.js reads it by regex, so keep its name
and shape); the grid draws it on its side, five vowel rows of eleven, with the nine gaps kept as
invisible slots so the rows stay aligned.
**The script code is teal / violet / ink** (`--hira` the seal teal, `--kata` `#6a3fa0`, kanji in ink)
and nothing on the page is orange, at the owner's direction; the open script colours the page (`--sc`).
**The page wears its own button**: `--seal` `#0e6c83`, as on the home page, and the masthead and
footer carry it too (see the per-tool masthead note under Shared `style.css`).
Two things a rebuild here has to keep: `<main>`'s own blocks carry the phone gutter (`.container`
has no inline padding at 390px), and `window.siteLang` is a **function**, not a string.
**Count a grid's children before its columns.** This page shipped the same bug twice: a
two-column grid with three children puts the third in column 1 of row 2, which once wrapped a
`.next-card` description to one word per line. Wrap the text in one element or pin it with
`grid-column`.

**The hedge is now a tilde, not a word** (2026-10-24): the notes read `~N4`, `~N4-N3`, `~N2`,
`~N1` where they used to read "mostly N4" / "ихэвчлэн N4". The hedge itself cannot be dropped --
these are halves of a track, not JLPT tiers -- but one character says it in both languages.
**THE PYRAMID IS ALONE FIRST, and the record is an upside-down triangle** (2026-11-22): see
`.claude/rules/grammar.md`. Where the notes below speak of the gate, tiles and record sharing a row,
an open band's halo, the panel's rectangle or its dashed award track, they describe the select
before that date.
**The gate pieces are vivid; the level tiles are not** (2026-10-24). Four JLPT buttons should
read as their colour the way Word Match's dial does, and ten tiles under a heading should not,
so a closed piece wears `--band-*-dim-*` -- the hue only **6% lighter**, which is the least that
lets an ink clear 4.5 on both its stops. An earlier pass washed it 46% toward the page ground to
make the open piece obvious and drained the other three of the colour they exist to show. The
open band is marked **structurally instead**, by `--gate-open-halo`, so colour stays identity and
the halo carries state. `dim` needs no `light-dark()`: the solve returned the same answer for
both themes, which is also why Word Match's nodes are one colour per tier and not two.
**A transform is not a layout change**: the picked tile carries `scale(1.07)`, so anything
asserting that the ten tiles are one size must read `offsetWidth`/`offsetHeight`, not
`getBoundingClientRect`, or the lift reads as a differently sized tile.
**The label is rebased, the level underneath is not.** A tile shows its place in its own band
(01-10) while `data-level` and `openLevel()` keep the real 1-20 level, so `grammar_progress` keys
and `progress-shared.js`'s `grammarLevels: 40` never move. Band 2's "01" must not start
foundation level 1.
**The gate is one triangle halved on each side** -- three standing, one inverted between them,
each sharing a whole edge; the apex is the last band so it reads as a climb.
**The level tiles face right, like a play button, and sit next to each other in a wrapping row**
(2026-10-24). They went through two arrangements before that, both abandoned on sight rather than
on measurement: an interlocking chain joined along shared sides (`L`/`R`/`D` walks through a
triangular lattice, one per band, each searched and checked for no cell visited twice and no tile
touching a non-consecutive one), and before that a tessellated patch. Joining them by their sides
simply did not look good. The row needs no path walk, no corner matching and no SVG, so all of
that is gone -- CSS owns the size and the flex container owns the layout. Keep the grid's
`max-width` at four tiles across (`4 x 78 + 3 x 9 = 339`): wider and the row cannot hold the gate,
the tiles and the 250px record panel abreast in the 1024px column, and the panel drops below the
fold.
Traps this cost: a **`clip-path` takes the element's `box-shadow`**, so a tile lifts with
`filter: drop-shadow()` -- which is also why the shadow works as separation, since a filter
follows the clipped silhouette. The drawn lattice and the link lines are **gone** as of
2026-10-24: every tile carries its own gradient and shadow instead, which is what tells one from
the next. **A gradient cannot go through `light-dark()`** (a `<color>` function, not a value
switch), so the STOPS are the tokens and the gradient is written once from them. Order matters:
hover and the picked states must come **after** the base or `done` beats `:hover` and a finished
tile gives no feedback at all.
**The whole select fits one frame above 980px** (2026-10-24): gate, tiles and record sit in one
`.gc-select-row`, and the gate is measured against what is left of the window the way
`phonetics.html` sizes its field. **Measure the ROW's top, never the element being sized** -- an
element's own top moves the moment the row wraps, which is a feedback loop that settles on the
wrong answer. Anything in that row claiming more width than it can have is what pushes the panel
underneath and the select below the fold; it happened twice, once when the old trail measured the
row instead of the room left over, and once when the new tile grid's `max-width` was 420.
`RECORD_MIN` in `grammar.js` and `.gc-level-record`'s flex-basis are the same number and must stay
that way.
**Below 981px it scrolls on purpose.** Stacked, the row is 260 + 424 + 293 = 977px of content
before a single heading; chasing a fit that is not available only makes the tiles too small to
read or tap, so the `100dvh` rule and the height bound are both scoped to wide screens.
`#gc-diff-tabs` and `#gc-level-grid` keep their ids because `tutorial.js` points tour steps at
them, and a step whose selector is missing is dropped silently.
**The panel does not shrink, so it sets the row's floor.** The gate and trail size themselves to
what is left, but the panel's height is its content: at 1440x720 it put the row 10px past the
fold, which a `max-height: 820px` block gives back in spacing.
**The question and the answers are set bigger and at 600** (2026-10-25): the sentence is
`clamp(1.55rem, 3vw, 1.95rem)` (was 1.25-1.55) and a tile 1.22rem (was 1.06), both semibold.
Measured: question 31.2px desktop / 24.8px phone, answers 19.5px.
**The furigana is `0.42em`, not a rem.** It was 0.5rem -- 8px measured, small even beside this
card's kanji -- and a fixed rem would shrink against the sentence again at the top of its clamp,
so the reading now scales with the kanji it sits over: 13.1px desktop, 10.4px phone. The gap
above the glyph was checked at 3x zoom, not from a page screenshot, which at normal scale made
`ね` look like it was touching `寝` when it is clear of it.
**Bigger type is only safe if the longest real content still fits.** `scratchpad/gc-type.js`
plays five sentences of each track at three viewports -- 30 real sentences -- and fails on a
sentence wider than its card, a tile clipping its own answer, a tile outside the bank, or the
board ending below the fold. Advanced band 4 is the worst case, since its grammar phrases are
the longest.
**The hover lift is 2px, and a Playwright pointer parks where it last clicked** -- after the
start modal closes that can be over a tile, and the lift then reads as two tiles of one row
sitting on different rows. `page.mouse.move(2, 2)` before measuring, or a layout assertion
reports a grid bug that is really the mouse.

**The start and result modals were never rebuilt with the page** (2026-10-25). Every value in
that block was a hard-coded dark hex -- a `#241f38 -> #1a1730` card, `#e0705a` heading,
cream-at-0.6 text -- with no `light-dark()` anywhere, so on the light page the "level complete"
pop-up was still the pre-rebuild violet panel. Three things make this block awkward, and all
three bit in turn:
**`style.css` pins `color-scheme: light` on EVERY `.modal-card`** (so the UA paints the shared
auth modals' inputs on the same side as their card), and `color-scheme` is also what
`light-dark()` resolves against -- so under that pin every token here came back light and the
dark pop-up painted itself cream. These two carry no inputs, so they override it. It must be
**`color-scheme: inherit`, not `light dark`**: the latter means "use whichever the USER AGENT
prefers", which follows the OS and ignores the site's own switch, and the card stayed cream under
`data-theme="dark"`. Test all three states -- explicit light, explicit dark, and the un-stamped
follow-the-device one, which is where most visitors actually are.
**No stylesheet in the repo lays the result stats out.** `.result-stats`, `.result-stat`,
`.result-label`, `.result-value`, `.result-best` and `.result-actions` are defined *only* by this
block, so the label and the value sat inline in a thin strip; they now get the record panel's
treatment. `.result-actions` is also used by the START modal's markup, so a rule scoped to
`#gc-result-modal` leaves the other one's buttons at their content widths.

**The clock is 2:00 and a correct answer adds 10s** (2026-10-25, was 180s and +30s). A level
now offers 120 + 10x10 against the unchanged 10s mistake penalty, where it used to offer
180 + 10x30 -- a real difficulty change, not a cosmetic one. `MATCH_DURATION` and
`TIME_BONUS_PER_SENTENCE` in `grammar.js` are the only places the numbers live, except the
static `02:00` the timer shows before its first tick, which would otherwise flash the old clock
for a frame. `LOW_TIME_THRESHOLD` stays 30, which is now a quarter of the clock rather than a
sixth.
**The cleared list prepends.** The newest answer goes on top, where the eye already is, and the
panel scrolls to the TOP; appending put each new row off-screen under everything before it.
**The explanation is folded behind the sentence it explains.** The translation is a real
`<button>` with `aria-expanded`, not a `<p>` -- it does something now, so it has to be reachable
by keyboard and announce its state -- and `.why` is `hidden` until it is pressed. Nothing gives
`.why` a `display`, so plain `hidden` closes it; adding one means answering `[hidden]` too,
which is the rule this project has learned twice. The sentence is also the largest thing in the
row (0.92rem, 600, full `--ink`), since it is the line the panel exists to show.
**A walk that clicks tiles until one lands cannot measure the bonus.** A wrong tile costs 10s,
so the raw before/after difference is +10 only when the first tile tried happened to be right --
one theme passed and the other reported +0s for exactly that reason, which read as a
theme-dependent bug and was the test. Net the penalties out with `#gc-mistake-count`.

**A cleared level sprouts; a flawless one flowers** (2026-10-27). The 済 stamp is gone. Clearing
a level draws a green leaf sprout at the tile's top-right; clearing one with NO mistakes draws a
short ink branch with an open blossom and a bud. Both grow from the same point, so one replaces
the other with nothing moving.
**The mark cannot be a child of the tile.** A `clip-path` clips its own descendants, and this
one grows past the top-right edge -- so every tile is wrapped in a `.gc-tri-slot` and the mark
is its SIBLING. (Word Match needed this in both directions: its gate sparks are children so the
hexnode clips them, its bonus sparks siblings so they spill.) The wrapper is the flex item now,
which means **`#gc-level-grid .gc-tri:nth-child(n)` matches nothing** -- the index belongs on
the slot. `tutorial.js` was unaffected only because its two grammar steps point at the
containers, `#gc-diff-tabs` and `#gc-level-grid`, not at a tile.
**`best_mistakes` could not carry "flawless", which is the whole reason for migration 012.**
`saveProgress()` keeps whichever run was FASTER, so a flawless slow clear is overwritten by a
quicker sloppy one -- the flower would un-bloom, and taking back a mark someone earned is worse
than never giving it. `grammar_progress.flawless` is only ever written **true**, the same rule
migration 011 gives Word Match's mode marks, with the same drop-the-column-and-retry dance for
a project where 012 has not been applied.
**It is a TRACK with two stations, not two chips.** The first version put each drawing in a
rounded box with a chevron between them and read as a pair of form fields: a box around a mark
says "input" and a chevron says "next". Each state is now a SEAL -- a 54px struck circle, which
is what a mark of award looks like in this page's world -- and the rule between the two seals
carries the progress, dashed until the second is struck and solid ink after. Cleared is struck
in the sprout's green, flawless in the page's shu, because red is what an award is struck in
here.
**This block sets the select's floor, so its height is a budget.** The panel does not shrink,
so at 14px of padding and a 58px seal the whole select ended 14px past a 900px fold -- a real
regression, caught by `scratchpad/gc-steps.js` and not by any screenshot. Trimming to 10px
padding and a 54px seal bought it back with 1px to spare. Check that spec before growing
anything in here.

**The ICON dims for a state not reached; the LABEL never does.** Opacity on text is how this
project twice produced a 2:1 ratio, so an unreached label stays on `--ink-soft` (solved against
the panel's own surface, which the spec measures) and only the drawing goes quiet -- at 0.46,
not 0.30, because at 0.30 the flower dissolved into a smudge and the comparison stopped making
its point.
**The tile mark keeps `pointer-events: none`** -- its square overlaps the NEXT tile in the row,
and a box that took a pointer there would swallow that tile's click. It is also `aria-hidden`,
because the tile's own label already names the state.
**A thin shape cannot carry a centred stroke.** The marks are haloed in the page ground so one
fill reads on the tile AND on the ground it grows onto, but a stroke is centred on the outline,
so `stroke-width: 2.2` covers 1.1 of fill on EVERY side -- and the sprout's stalk was about
three units across. The halo ate it: the leaves read and the stem did not, reported as "the
stalk is the same colour as the background". Two fixes together: `paint-order: stroke fill`,
which lays the stroke down first and the fill on top so the halo only ever grows outwards, and a
stem drawn half again as wide so the stroke has something left to surround.

**A spec must never start by clicking level 1**: it is the focused tile on arrival, and clicking
the focused tile OPENS the level -- the select goes away and every later click times out on an
invisible tile, which reads as a layout bug and is not one.
**A local row carries no times, and the record panel had to answer for that**: `done` alone used
to be enough to print the stats, which rendered a literal **"null"** under Mistakes and 00:00
under Best time. Both cells fall back to the dash now.

**`var(--name, fallback)` fails silently when `--name` does not exist** (2026-10-27).
`.lang-switch` read `--header-text-dim`, which was declared NOWHERE in the repo, so all twelve
pages fell through to the literal `#d6c3cd` and not one of the per-page `--header-text-muted`
lifts ever reached the language and theme switches: 3.4:1 on grammar, 3.6 origins, 3.73 game,
3.82 phonetics, against a 4.5 floor at 12px. A one-word mismatch in a token name looks
deliberate, costs no error and no warning, and the fallback makes it *render plausibly*. Grep
for a token's declaration before trusting a `var()` that names it. The two
`opacity: 0.85` rules on `.theme-switch-icon` went at the same time -- dimming text with opacity
is the rule this project keeps relearning, and here it multiplied an already-failing colour.
**DARKER IS A THIRD AXIS, and half a palette on it cannot work** (2026-10-27). `html[data-contrast="darker"]`
sits at higher specificity than a page's own token block, so a flat hex there BEATS the
`light-dark()` pair above it -- in both themes. `grammar.css` set `--card: #171327` and a
`#0b0f1a` ground that way and restated nothing else, so a visitor in **Light** with Darker
switched on got a night ground while `--ink`, `--ink-soft` and `--card-edge` stayed on their
light values, because those still resolve against `color-scheme: light`. Dark ground, dark ink.
It reached the tour card too, since `tutorial.js` copies `--card` onto it: measured **1.17:1**
on the card's own body text. Every value in that block is a `light-dark()` pair now, the light
halves being the page's ordinary light values -- so Darker leaves this page's body alone in
light mode, which is already what reading, phonetics, origins and dictionary do (none of them
override anything below the masthead). `path.css` is the one page that deliberately goes to
night on Darker, and it works only because it restates the WHOLE palette, ink included.
**Neither theme on its own shows this, and neither does a light/dark switch** -- the fault needs
the Darker axis to appear at all, which is why it survived every contrast pass and my own
light-vs-dark audit. `scratchpad/theme-audit.js` runs five passes now (light, dark,
switched-in-place, light+darker, dark+darker) and `--tour` additionally leaves the page tour
running, because the tour's card is the one surface here whose colours are COPIED by JS from the
page's tokens rather than written in CSS -- suppressing tours is what hid this. Proved both
ways: 1.17:1 on the old build, silent on the new. Checked on the other seven pages at the same
time; nothing else is broken on this axis.

**`light-dark()` resolves where it is USED, so a token must never be handed to another
subtree unresolved.** `tutorial.js` copies the page's tokens onto the tour's card, and the card
is a child of `<body>` while the tokens are declared on `<main>`. Passing the raw
`light-dark(#fbf7ec, #241f38)` string across looks tidier and is a trap: the receiving subtree
re-resolves it against ITS `color-scheme`, which can land on the other half of the pair -- a dark
card explaining a light page, which is what the tour was reported for. Every role is now resolved
against `<main>` with a probe placed INSIDE it (`resolveColourStr(value, wrap)`; the probe used to
go on `document.body`, answering for the wrong subtree) and handed over as a concrete colour, so
the card cannot disagree with the page whatever context it lands in. It returns the browser's own
string rather than three channels, because `--ink-soft` is `rgba(..., 0.82)` and flattening it
would quietly darken every secondary line.
(Not reproducible in current Chromium from any of the five theme paths -- light, dark,
follow-the-device, and a live switch in either direction -- which is the point: the dependency
was wrong whether or not this engine happened to exercise it.)

**A value resolved in JS and written inline is a SNAPSHOT, and no amount of `light-dark()`
saves it.** `tutorial.js`'s `applyTheme()` copies seven tokens across as the page wrote them --
`light-dark()` strings, which re-resolve themselves -- but three it has to resolve to rgb numbers,
because `toward()` walks a colour towards an ink until it clears 4.5. Those three went on as
inline styles, which beat every stylesheet, so the help button's `?` disc kept whichever theme was
on screen when it was built: switch to dark and it stayed the light page's plum, a dark maroon
coin on a dark ground. That was the reported "weird dark visual" on `Хэрхэн ажилладаг вэ?`. Every
themed node is now remembered in a `Set` and re-themed on `themechange` / `displayprefchange`,
the events `display-prefs.js` already fires -- `themechange` rather than a MutationObserver on
`data-theme`, because the follow-the-device state stamps **nothing** on `<html>`, so an attribute
watcher would miss the OS flipping under the state most visitors are in.
**Two fresh loads cannot see this**, which is why it survived every contrast pass: loaded in light
it is right, loaded in dark it is right, and only a live flip is wrong.
`scratchpad/theme-audit.js` is the finder for the whole class. It renders a page three ways --
light, dark, and **light switched to dark in place** -- and reports four things: FROZEN (an own
fill/ink/edge byte-identical in both themes while the ground moved: the hard-coded wash), STALE
(the switch disagrees with a dark load: the snapshot), CONTRAST (text under its floor, every
translucent layer composited), and FLAT (an unbordered, unshadowed fill within 1.12:1 of what is
behind it: the hole-in-the-page). Two things it had to learn: set `khanjp-theme` in localStorage,
never `data-theme` on `<html>` -- `display-prefs.js` reads the former in `<head>` and stamps the
latter, so a planted attribute is wiped and the whole report comes back inverted; and FLAT must
skip anything with an edge or a lift, or it flags every bordered card on the site. It reports
CANDIDATES, not failures -- the per-tool masthead, the footer and `.modal-card` are fixed on
purpose and are excluded by name. Proved on two builds: silent after the fix, two STALE rows
before it.
It found one more of its own on this page: `.sound-toggle` was four literal `rgba(224, 112, 90, ...)`
washes, the dark board's salmon, still being painted on the cream page.

**The empty space below the board is not a bug.** The board is short -- a card, a hint, five
tiles -- and on a tall window the page background fills the rest, which is correct. Centring the
play column in a `100dvh` frame was tried and is worse: it splits the dead space to both ends and
detaches the board from its own toolbar, while the side panel floats alone at the top. Don't.

**Word Match is five classic scripts, not one** (`game-core.js` → `game-fx.js` → `game-gate.js`
→ `game-memory.js` → `game.js`, after `particles.js`/`music-player.js`/`game-audio.js`). They share one
global scope: a top-level `let`, `const` or `function` in one classic script can be read,
assigned and called from any other on the page. It is just not a `window.` property, which is
why `window.GameAudio` was undefined while bare `GameAudio` worked. That was misread once as
"state cannot be shared across `<script>` tags" and nearly sent this toward ES modules. The only
rule is **load order**: code that runs while a file is loading may use only what an *earlier*
file defined; listeners and animation-frame callbacks run later and may reach forward. So all
mutable state lives in `game-core.js`, and start-up plus most wiring live in `game.js`, the last
one loaded. Two things break it: declaring the same name in two of these files (a SyntaxError
that stops the later file loading), and adding a load-time call into a later file. A new file
goes in `game.html` in order *and* in `sw.js`'s `APP_SHELL`. That shared scope is also what
makes the board testable: `tests/word-match.spec.js` reads `tiles` by name from
`page.evaluate`, which is the only way to play a memory game deterministically.

**The card back wears the SITE'S OWN MARK** (2026-11-02). It went 花 → a kikyō crest → the
brand mark, in one day. The crest was PD and genuinely hanafuda, and it was still wrong: busy
against the diagonal weave, and a square silhouette fighting the hexagon it sat in. The site's
own K is the one piece of art here already drawn to work small and alone, and it costs no
licence, no new file and no `APP_SHELL` entry -- `hub.css` was already masking the same file.
**It also sat 24.3px BELOW the middle of a 133px tile**, which is what "not even aligned" was.
The tile is a flex COLUMN holding the word, its reading and the mark, and the word spans are
hidden with `visibility: hidden` -- which keeps their boxes. The flex centring was therefore
centring the text-plus-mark stack, not the mark. It is `position: absolute; inset: 0;
margin: auto` now, so it answers to the tile rather than to invisible text; no transform, so
it cannot become a containing block for anything. Measured after: 0px off on both axes.
**Metadata lies about art; render it.** Four candidates were checked at the real size on the
real ground. The Commons "hanafuda card back" is a plain filled rectangle with no motif;
`Sakura blossom.svg` has no viewBox and renders off-canvas; the hanabishi crest masks to a
SOLID SQUARE, its paths carrying no holes; and the kikyō crest looked right in isolation and
wrong on the tile.
**A mask that resolves to nothing paints NOTHING, and reads back correctly while doing it.**
The computed `mask-image` is exactly what you wrote whether or not the file exists, so a probe
on computed style cannot see this at all -- mine passed while the backs were blank on screen.
(That particular blank was a stale stylesheet still naming the deleted crest, not the change;
the point is the probe could not tell the two apart.) `scratchpad/wm-three.js` now shoots the
tile, hides the mark, shoots it again and fails if the two PNGs are byte-identical.

**The Time Attack mark is a welding arc, not a night sky**: sixteen 4px specks, each a white core
with an orange halo, alive for about a tenth of a second and thrown a short way in its own
direction. The randomised *duration* matters as much as the delay — sparks sharing one period
read as a blinking pattern.
**Three bugs the rebuild shipped and the spec now pins**, each invisible in a screenshot:
`.gate-tiers` sets `display: flex`, which outranks the UA stylesheet, so the chosen tier node
stayed on screen over its own levels (**every view that sets `display` must also answer
`[hidden]`** — the same rule phonetics.html learned); a face-down tile kept the `aria-label`
naming its word, handing the whole board to the one player who cannot see the faces; and
`opacity: light-dark(0.08, 0.16)` is **invalid**, because `light-dark()` is a `<color>` function
— the declaration dropped and opacity fell back to its initial **1**, putting the board
photograph at full strength over everything. A non-colour value needs the three-state theme
pattern instead.
**The sound is cards, not notes.** (Its desk counterpart for the other two tools is
`desk-sfx.js` -- see that section; the two files are deliberately separate.) Every cue in
`CardSfx` is a handling sound — a card turned,
two lifted off the table, a deck riffled before the bonus — built from filtered noise rather than
loaded, because a card snap *is* a shaped burst of noise and a library of recordings would be
another megabyte in `APP_SHELL`. Three details keep it from sounding synthetic: the noise buffer
is read from a random offset at a randomised rate so no two snaps are identical, the riffle's
gaps are random inside a decaying span, and every burst is 20–40ms. It has no volume control of
its own — it reads `GameAudio.getLevel()`, so the one speaker button in the toolbar governs
music and cards alike, and level 0 is silence. The `AudioContext` is built on the first click and
never at load, or every browser that enforces autoplay hands back a suspended one.
**The hand lands from the middle outwards**: each tile's `animation-delay` comes from its
distance to the board's centre, not its row. The honeycomb is 3/4/3/2, so "the next row" and
"the next ring" are different shapes and only the ring reads as the board opening up. The
keyframe needs `backwards` or the whole hand appears first and animates afterwards.
**Two optional modes, offered on a pop-up before the level is dealt** (`#mode-modal`): **Time
Attack** (three minutes for the whole level, +10s per pair, clock only runs while a hand is
being played) and **Perfectionist** (three lives; only main-round misses cost one, because
bonus clicks are free by design and the reward round should not be what ends a run). They are
independent toggles, not a three-way choice, because each earns its own mark and a run that
survived both deserves both. Taking neither is the plain game. Both introduce something the old
board never had — a way to lose — so `failLevel()` and `levelOver` exist, and nothing on the
board responds once a run is over.
**Large data files — never `Read` whole**: `phonetics-data.js` (~2.8MB), `game-words.js`
(~1.4MB), `mnjp-data.js` (~1.4MB, `MNJP_ENTRIES` — dictionary.html's primary tab, 3,537 words
merged from five sources, see its own header comment), `reading-texts.js` (~1.1MB),
`dictionary-data.js` (~185KB, `DICTIONARY_ENTRIES` — dictionary.html's secondary Kango⇄Wago tab,
lazy-loaded) are JS files assigning one `const` to a JSON-shaped literal. Query them with
`grep`/`node -e`, not the Read tool. To bulk-edit, parse with `JSON.parse(text after "const
NAME = ", trailing ";" stripped)`, edit, `JSON.stringify(data, null, 4)` back — this round-trips
cleanly since the files are strict JSON. (Sizes drift as content grows — treat them as
ballpark, not exact; the point is these are all too big to `Read` in one shot.)
`phonetics-quiz-data.js` (~210KB) is generated from these by
`tools/build-phonetics-quiz.js` and is the only one `phonetics.html` loads. `phonetics-
kanji-index.js` (~65KB, `PHONETICS_KANJI_INDEX`, a `{kanji: {phonetic, reading, count}}`
derivative of `phonetics-data.js` — see its own header) is small enough to `Read` directly if
needed; it's listed here mainly so a future edit to `phonetics-data.js`'s kanji membership
remembers to regenerate it too, or the dictionary's phonetic-family links go stale.
`kanji-index.js` (~167KB, `KANJI_INDEX`, generated) is the newest and is loaded by
`dictionary.html` alone — see The kanji breakdown below. `grammar-index.js` (~168KB, `GRAMMAR_INDEX`, generated from
`grammar-data.js`) is loaded by `dictionary.html` alone too, and lazily — see the grammar tab
below.

**The kanji breakdown, and why the repo could not supply it** (2026-11-01). A dictionary result
used to expand into a strip under its own row holding, for most of the 3,537 entries, a single
line of grey capitals naming the source; the characters a word is written with were not shown
anywhere on the page. They are now a row of cards in a panel BESIDE the list, each with the
kanji's meaning, its on and kun readings, its stroke count, its JLPT level where this repo files
one, and a link into Phonetics Family where it has a family — a route between two tools that did
not exist before.
**The repo could not answer "what does this kanji mean".** Its per-kanji data covers only kanji
sitting in a phonetic family of three or more: `phonetics-data.js` 1,128, the generated
`phonetics-quiz-data.js` 684. Measured against the words `dictionary.html` actually lists that is
**60.3% of the 1,550 distinct kanji and 47.9% of kanji-bearing entries** — and the misses are the
COMMONEST characters (出 大 学 合 入 食 行 見 言 書 人), because a frequent kanji is no likelier to
have phonetic siblings than a rare one. A breakdown absent on 人 and 学 is worse than none, so
readings, English meanings and stroke counts come from **KANJIDIC2** (EDRDG), which covers all
1,550. `tools/build-kanji-index.js` writes the file; it needs `kanjidic2.xml` downloaded
(`http://www.edrdg.org/kanjidic/kanjidic2.xml.gz`, ~15.6MB unpacked, deliberately NOT committed)
and takes its path as the first argument.
**KANJIDIC2 is CC BY-SA 4.0**, so `kanji-index.js` joins `game-words.js`, `phonetics-data.js` and
`phonetics-kanji-index.js` in LICENSE section 2 — four files now, not three — and has its own
row on `credits.html`. The Mongolian glosses in it are this project's own and are not EDRDG
material; everything else in it is.
**KANJIDIC2's `jlpt` field is NOT used.** It is the pre-2010 four-level scale, the same trap
`elzup/jlpt-word-list` sets, so `lv` comes from this repo's own N5..N1 filing (740 of 1,550) and
is simply absent for a kanji the repo does not file.
**873 of the 1,550 Mongolian glosses are DRAFTS and are live anyway.** The repo's two reviewed
sources — `phonetics-quiz-data.js`'s member glosses and any single-kanji MN-JP headword, which
wins because it was reviewed as dictionary copy — reach 677 kanji between them, which made only
**32.5% of entries** able to show an all-Mongolian breakdown. The curve is close to linear (300
more buys 76%, 500 buys 88.5%), so there was no cheap subset: the other 873 were drafted in one
pass into `tools/kanji-gloss-manual.json`, each marked `"draft": true`, and coverage is 100%.
The flag is a WORKLIST, not a switch — nothing on the page reads it. `tools/kanji-gloss-todo.md`
is regenerated on every build and lists each one still unconfirmed, ordered by how many entries
the character appears in, so reviewing the top of the list is worth more than the bottom. Drop
the `, "draft": true` to confirm one; the build prints the remaining count.
**A one-word gloss cannot separate 1,550 kanji, and that is fine** — 82 drafts share a gloss with
an already-reviewed kanji (引/召 татах, 言/申 хэлэх, 家/屋 байшин). Each card shows its own
character and readings, so a shared gloss is not ambiguous on screen. **Ten were sharpened
anyway**, the ones whose Mongolian word ALSO means something else entirely: 主 was гол, which is
what 川 is glossed (river); 枢 was нугас, which is what 鴨 is (duck); 跡 was мөр, which is 肩
(shoulder); 賃 was хөлс, which is 汗 (sweat). Check a new gloss against the existing set before
adding it, not just against the English.
**The panel has three states and the rule is the 2026-10-31 one.** Hidden with no search at all
(no word for it to be the detail OF), a prompt naming its own source once there are results, and
the word once a row is picked. A row PICKS now — `aria-current`, not `aria-expanded`, and the
chevron is gone. Typing one more letter keeps the panel if the word is still in the results and
falls back to the prompt if it is not. `tests/dictionary.spec.js` pins all of it.
**Two grid traps this cost.** Two elements given the same `grid-area` **overlap**, they do not
stack — the panel and the recent strip need a wrapper, `.dict-aside`, which is the grid item and
the sticky column. And on a phone the wrapper's two halves belong at OPPOSITE ends: stacked above
the list, the panel pushed the first result **865px** down, so you tapped a row and what you asked
for appeared off-screen above your finger — the fault Dokkai Reader's rail had, in the same shape.
`display: contents` on `.dict-aside` under 900px dissolves the wrapper so each half takes its own
grid area, recent above the list and the panel below, and the sticky positioning goes with it.

**Every verb in the MN-JP tab has its forms** (2026-12-20, the owner's request: "standard for any
dictionary that takes itself seriously"). `verb-forms.js` is the conjugation rules (classic, its
functions global), `verb-index.js` (generated by `tools/build-verb-index.js <jmdict-eng.json>`) the class
of each headword, since `mnjp-data.js` has no part of speech: 1,047 verbs plus 322 nouns that take する,
whose table is headed 勉強する. The panel shows five rows and folds ten more under "Бусад хэлбэр". A
search finds a verb by any form, in kana, kanji, romaji or Cyrillic (食べました, tabemashita, 書かされた) and
marks the cell that matched; `formMatch()` only works out verbs that start like the query.
**`tools/check-verb-forms.js` compares every form with JMdictDB's conjugation tables, UniMorph
(Wiktionary) and IPADIC**; rerun it after any change to the rules. Where it departs on purpose is its
`KNOWN` list: JMdictDB has one table for all one-kanji する verbs and prints 察さない, but 察する 接する 罰する
圧する 称する keep しない and take 罰せられる, while 愛する 属する 座する 瀉する are group 1 in practice (愛さない,
愛せる); its 会わかったら and くなければ are plain slips. 分かる できる 見える 聞こえる 要る 足りる くれる show no
potential, passive, causative or たい. 御覧じゃる and 咳く are classical and have no table. An ambiguous new
headword stops the build until it is settled in `DECIDED`. `verb-index.js` is JMdict-derived, so CC BY-SA
4.0 (LICENSE section 2). All `dict.v*` / `dict.forms*` Mongolian is a Claude draft. Adjectives
have no table yet. `tests/verb-forms.spec.js` pins the irregulars and the page.

**Every word in the MN-JP tab has all its meanings** (2026-12-20, the owner's request: "like the standard
online dictionaries"). `mnjp-senses.js` (~550KB, generated, never `Read` whole, saved on first use like
`mnjp-data.js`) holds 6,903 meanings with 11,157 Mongolian translations: part of speech, Mongolian, English,
usage tags. **The Mongolian is `tools/mnjp-senses-mn.txt`, a Claude draft open to the owner's rewrite**, one
line per word, each meaning naming the JMdict `entry.sense` it translates; edit it there and run
`tools/build-mnjp-senses.js <jmdict-eng.json>`, which stops on a word without a line. A comma splits terms, so
never put one inside a phrase ("мод, цэцгийн дэлгүүр" made a garden centre a tree). The panel drops its
headline when the meanings already say it; a row's second line lists other meanings, the searched one first;
search ranks a whole meaning above the start of one above letters inside a word.
**Checked against** Mongolian WordNet (through Japanese and English WordNet), Wiktionary's Mongolian entries,
a Mongolian spelling dictionary and a news corpus: 4,125 of the 6,903 meanings confirmed whole, about 980
more word by word; every one a source knew but did not match, and all 725 no source covers, were read by
hand, which is not the same as confirmed. **465 headlines in `mnjp-data.js` were wrong or off and were
corrected** (会則 "үндсэн хууль", 映す "ойлгох", 河童 "огурцы"), 125 of them in pairs marked `good` in
`mnjp-reviewed-data.js`; `game-words.js` followed the same day: 133 tiles
reworded, ONE short answer each, matching its example, and `sizeTile()` measures a word so wide letters no longer break it. Twelve more sit in the owner's
audited rows and were left alone (日記 журнал, 太い зузаан, 茶室 цайны газар...). JMdict-derived, so CC BY-SA 4.0
(LICENSE section 2, seven files now). `tests/mnjp-senses.spec.js` pins it.

**The dictionary's third tab is 264 grammar points** (2026-11-03, `grammar-index.js` ~381KB,
generated by `tools/build-grammar-index.js`, lazy-loaded on first
open exactly as the Kango tab's data is and for the same reason). 218 are DERIVED from
Grammar Connect and 46 are HAND-AUTHORED; a point's card carries what it does, the points it is
easily confused with, up to three example sentences with furigana and a translation, and — for a
derived point only — a link into the drill at the level it is first taught.

**Nothing else in the repo covered them either**: `reading-texts.js` never emits a particle as a
glossed token, and `mnjp-data.js` has no entry for を, は, に, で or へ (its one hit for も is junk,
a gloss about the Mongolian alphabet).
**There is no external source, and that was checked.** The openly licensed Japanese data is
vocabulary and kanji — OpenJLPT's grammar is marked coming-soon; Bunpro, JLPT Sensei, Tofugu and
Migaku are proprietary, and the GitHub "JLPT grammar" repos are mostly unlicensed scrapes of
those; Tae Kim is Creative Commons but very likely NC, which conflicts with this repo's position
that everything it ships permits commercial use. The decisive one is simpler: **none of them
have Mongolian**. There was no KANJIDIC2 to lean on the way the kanji breakdown did.
**So `tools/grammar-foundation.json` is written by hand**, build-time only like
`grammar-jlpt.json` and `grammar-extra.json`: 46 points — the 13 core particles, the N5/N4 floor
(です ます ている てある てください たい ましょう てから たあとで たり ほうがいい しか ぐらい など ずつ
てあげる てくれる てもらう ようになる ことになる おわる がる させる られる), and 9 of the
distractor-only suffixes that CLAUDE.md had listed as permanently unreachable (っぽい だらけ まみれ
ぎみ きり たて かけ なりに ないものの). **N5 went 14 → 41**; the index 218 → 264.
**THIS IS THE ONE FILE ON THE SITE WHOSE MONGOLIAN THE AUTHOR DID NOT WRITE.** Everywhere else
it is his. These are drafts, flagged `"draft": true`, and `tools/grammar-foundation-todo.md` is
regenerated on every build listing what is unconfirmed — a WORKLIST, not a switch, read by
nothing on the page, exactly as `tools/kanji-gloss-manual.json`'s 873 drafts are. Drop the flag
to confirm one.
**The Mongolian leans on CASE ENDINGS, not on the English.** Mongolian and Japanese are both SOV
and both mark case with suffixes, so を maps onto -ыг/-ийг, に onto -д/-т, で onto -аар/-ээр,
から onto -аас/-ээс, の onto -ын/-ийн, まで onto -хүртэл, より onto -аас/-ээс and させる onto
-уулах/-үүлэх. Explaining a particle through an ending the reader already uses is a better
explanation than a translation of the English would be, and it is why these read as Mongolian
rather than as translated English — the standing note in that memory.
**A foundation point carries NO `t`/`l`**, because no level of the drill teaches it, so
`buildGrammarDetail()` prints no practise link rather than one pointing at a level that does not
teach it. Both are checked, not just `t`: a level of 0 would pass a truthiness test on `t` alone
and build `?track=foundation&level=undefined`.
**Furigana is authored `漢字[かんじ]` and expanded by `rubify()`** into the same `<ruby>` markup the
derived entries carry. Hand-writing `<ruby>漢字<rp>(</rp><rt>かんじ</rt><rp>)</rp></ruby>` two
hundred times is how a typo gets in; the spec fails on any example still holding the shorthand,
since an unexpanded one prints the brackets literally AND is invisible to `grReadings`, which
only reads `<rt>`.
**The build fails if a foundation headword is also derived** — two rows for one point. Proved
both ways by adding そう to the file.
**A containment check on "does the example contain its own point" had to be downgraded to a
note.** It fired on 11 correct entries: the point is CONJUGATED in a real sentence (ている →
ています, おわる → 終わりました, がる → がっています), can be written in kanji, and the て can voice to
で (てあげる → 読んであげました). The failure it was really guarding — a placeholder left in an
example — is caught properly by the empty-field, Cyrillic-in-Japanese and Latin-in-Mongolian
checks, which did catch two placeholders and one invented verb form (飲められます, which is neither
the potential 飲める nor the passive 飲まれる).
**A filter that drops in silence is the fault, not the filter**: nothing anywhere said those
sides existed, which is why one afternoon's feature shipped at half size and looked complete.
**They are not all grammar, and that is the work.** 174 distinct strings are tested, carry an
`explanationMn`, and are outside the pool; roughly a fifth are sentence fragments
(とてもむずかしいです, ほとんどいなかった), vocabulary (はずれる, あふれている, 経験がある), bare particles,
or an orthographic or politeness variant of a point already filed — the same finding the
Grammar Connect band audit made when it called 21 of 521 slots paraphrase fragments.
`tools/grammar-extra.json` files **every one of the 174 by hand**, build-time only like
`tools/grammar-jlpt.json`: `points` maps a tested string to the HEADWORD it belongs under, and
`notGrammar` records each rejection WITH ITS REASON, because the rejections are the half that
cannot be rederived — the same argument that keeps `mnjp-reviewed-data.js` in the repo.
**A headword that differs from the key MERGES**, which is how とはかぎりません joins とはかぎらない
instead of sitting beside it as a near-duplicate row, how a key that captured a whole clause
(からといって、すべてが…) is filed under the point it was really testing, and how the two pool
strings that are in the pool but NEVER TESTED — がち and まえに — finally get an entry at all:
they had no explanation of their own because no sentence tests them, and がちだ / しがちだ /
の前に do. (のおかげで was a third kind of near-duplicate — a new headword colliding with the
pool's own おかげで — and merges into it. Check a new headword against the pool before adding
one.) Result: **218 points, 412 examples, 181 contrasted with a near-synonym**, from 113.
**The row cannot carry that explanation either, for the same reason.** Built that way first, it
printed the identical sentence on ので and から, and again on が and けど — four adjacent rows,
two glosses, which reads as a rendering fault however correct it is. 75 of the 113 have a
partner, so this was not an edge case. The row carries what genuinely differs per row, which is
*which* point it is contrasted with; the explanation stays in the panel under a label that says
so.
**The level badge is the point's own JLPT level, never Grammar Connect's band label.** A band is
half a track, labelled with what it is MOSTLY, and the levels are not ordered by difficulty
inside a track — so a band says nothing about any one point in it. As a per-point badge it is
also measurably wrong: every advanced point appears somewhere in advanced levels 1–10, so
first-appearance banding labelled all 64 of them `~N2` and produced **zero** `~N1` points,
かたわら and てやまない among them. `tools/grammar-jlpt.json` files **215 of the 218** against
standard published JLPT lists and is build-time only, the provenance record the same way
`tools/jlpt-levels-manual.json` is (96 of 113 before the expansion; the 105 new headwords were
filed with it). The other 3 show **no chip at all** rather than a guessed one, as
`kanji-index.js` leaves `lv` absent — which is also why there is no "unfiled" filter. They are
なしで, にもまけず and と: a bare なしで and にも負けず are not JLPT entries of their own, and a
guess would be worse than a gap. **The existing filing wins a disagreement**: the adder uses
`setdefault`, and it caught one — ないまでも was already filed N1 against my N2, and the N1
stood.
**A sentence needs TWO search strings, not one.** Stripping `<rt>` leaves the written form so
typing kanji matches — and removes the readings, so a kana search of a reading matched
**nothing**: あした found nothing while 明日 found the very sentence carrying it. `grPlain` and
`grReadings` are the two halves and `grMatches` tests both.
**Empty at rest, like the rest of the site** (the 2026-10-31 rule): nothing is listed until a
search is typed or a level chip is pressed, and a level chip IS asking, exactly as the Kango
tab's part-of-speech filter is. There is **still no render cap** at 218: the broadest real
query a reader can reach renders 216 rows in **8ms** measured, unlike the MN⇄JP tab's
150-of-3,537. Note that `all` with no query is the RESTING state, so "render everything" is not
a state the page offers — a probe asserting it gets 0 rows and reads like a bug.
**`switchTab` is a loop now.** It was three lines per tab for two tabs, so a third meant editing
six places and it was easy to set `active` without `aria-selected`; a tablist has exactly one
selected tab by definition, so both are derived from one comparison.
`grammar-index.js` carries no Kanjium or KANJIDIC2 material — the sentences are this project's
own — so unlike `kanji-index.js` it stays **MIT** and needs no LICENSE section 2 entry and no
`credits.html` row.

**THE PALETTE AUDIT, AND WHY SIX OF EIGHT SURFACES WERE ONE COLOUR** (2026-11-07). Reported
as a hunch that the buttons were tinted to match the Claude logo. The logo part is not what
happened -- nothing in the repo references an Anthropic colour, and the three accents named
(`--shu` `#bc4430`, `--terracotta` `#b5502e`, `--accent` `#b35f2f`) were all set in the original
page builds on 2026-08-03/05 and had not moved since. **The wider version of the hunch was
right.** Measured: Anthropic's brand hues are 15, 15, 25 and 40 degrees; six of this site's
eight interior accents sat between **9 and 38 degrees**, six of eight page grounds were within
**10 rgb units of `#F4F1EA`** (`path.css`'s `--paper` `#f4f1e8` is TWO units from it), and both
display faces are serifs. That triad -- warm cream, serif display, terracotta accent -- is the
first item in the list of AI-generated-design cliches that Claude's own design guidance names
and says to avoid. The site was not wearing the logo's colour; it was wearing the aesthetic that
produces it.
**Three mechanisms, none visible from inside any one file.** Materials were NAMED, not measured
-- shu (朱, seal vermilion), copper, terracotta and saffron sound like four decisions and are
four points on one arc, never laid side by side as numbers. Contrast-solving CONVERGES: every
warm accent gets walked darker until text clears 4.5, and Study Path's saffron and the
Dashboard's brand gold started from different places and landed one degree apart, because
mid-saturation warm at 33% lightness is a narrow place to end up. And warm is the default
affordance colour, reached for independently by each page.
**The discipline already existed and was applied to one layer only.** The six hub `--seal`
values WERE deliberately spread across the wheel, and the reader's plum was picked in October by
measuring where the gap was. The interiors never obeyed. Two pages therefore PRESENTED one
colour and were OPERATED in another: Phonetics showed teal (160deg) and ran copper (22deg),
**138 degrees apart**, and the Dictionary showed navy (211deg) and ran terracotta (15deg), 164
apart. The 2026-10-24 work that made each masthead match its seal touched the CHROME only, so on
those two pages it widened the gap rather than closing it.

**Phonetics Family now takes its own seal, and the Dictionary deliberately does not**
(2026-11-07, the agreed fix). `phonetics.css`'s accent set is derived from `#1f6b52`, the seal
`index.html` gives the tool: `--accent` IS the seal exactly, so the fill pressed on the home page
and the fills inside the page are one colour (asserted in the probe, not eyeballed). Every value
is solved at hue 160 against this page's three real grounds in both themes; worst text 4.56:1,
Quick Test bar 7.24 light / 5.11 dark.
**The gradient is PINNED to fixed dye and must not be rebuilt from `--accent-dark`.** `.auth-btn`
in `style.css` hardcodes a WHITE label on `var(--accent-gradient)`, and `--accent-dark` lightens
in dark mode -- built the canonical way the dark gradient ran to a pale jade and white fell to
**3.27:1**. The copper this replaced had exactly that bug and measured **2.07:1** on its own
light stop in dark mode, a pre-existing failure found only because the swap forced the gradient
to be re-solved. It is `#268565 -> #1b5f48` in both themes now, white 4.54 and 7.56. The
lightest stop is the one that has to clear.
**`images/hub/phonetics-tree.jpg` is a SCREENSHOT of this page** and the hub ghosts it behind the
seal on hover, so a palette change stales it -- the same trap the reader's plum change hit. It
was re-shot (and was doubly stale: the file on disk still showed the pre-2026-10-15 layout with
its old "Families" header). Match the siblings: 596px, `deviceScaleFactor: 1`, ~28KB.
**The DICTIONARY was left alone on purpose, and this is the interesting half.** Its seal navy
`#23405f` measures **dE 6.8** from `--khukh` `#2a4d73`, the blue that already marks the Mongolian
side -- so a straight swap would have made `#dict-tab-mnjp.active` and `#dict-tab-wakan.active`
one colour, when they are 73.4 apart today. `--terracotta` is doing TWO jobs there: the page
accent (hovers, focus rings, the cross-links into Phonetics Family and Grammar Connect) AND the
wago marker paired against khukh. The page already matches its seal in the way that matters,
because its content is blue-coded. **Option 1 does not apply mechanically to every page**, and
the measurement is what showed it -- the screenshot preview could not, because the two colours
never appear in one shot.
**Still open from the audit, by choice:** N3 and N2 measure dE 14.3 apart in LIGHT on the Study
Path discs (pre-existing, proved against HEAD); the grounds and the serif display faces are
untouched, which are the two signals louder than the accents; and `images/share/phonetics.jpg`
is stale on four counts (Sep 13, old 言 mark, pre-rebuild layout, copper, and a "1,128 ханз"
stat for a tool that now loads 684) -- regenerating rebuilds every tool's card and Facebook
caches previews, so it wants doing deliberately, exactly as `images/share/reading.jpg` still does.

**`desk-sfx.js` — the sound of a desk** (2026-11-01, `phonetics.html` and `grammar.html`).
Word Match has `CardSfx` and every cue in it is a card being handled, because that is what the
player is looking at. These two are not card games, so they get the other half of the same
world: a keyswitch, paper, a pencil, a rubber stamp. Nothing bounces and **there is not one
oscillator in the file** — the probe asserts that, because "no silly noises" is a property worth
pinning rather than remembering.
**Volume is `khanjp-volume`, which Word Match and Grammar Connect already share**, so this is a
fourth consumer and not a fourth control. It is re-read on every cue, so a page needs no event
plumbing to follow a change made elsewhere on it.
**Phonetics had NO audio at all**, so the cues arrived with the control that stops them — a page
that makes a noise a visitor cannot switch off is not a feature. There are **two** speakers on
that page: `.app-top`'s, and one built into every round card, because `.app-top` is hidden while
a round runs and the round is where every answer makes a sound. They are driven by one delegated
`click` listener on the document and repainted by query, since the round's button is created
long after the wiring runs; binding per button would mean rebinding on every card.
**A bandpass is three to four times quieter than a low- or highpass at the same peak**, because
it passes one slice of white noise where the others pass half the spectrum. Written with
matching numbers first, and Chromium measured the paper sweep at 0.010 against the keyswitch's
0.027 — the desk sounds were there and inaudible under the clicks. Same trap, worse, for the
wrong-answer thud: all of it lowpassed at 190-620Hz, a quarter the volume of the stamp, so a
miss was the quietest thing on the page. Its levels are **three times** the stamp's numbers for
the same loudness.
**The probe is `scratchpad/sfx-real.js`, and the first one was wrong twice.** It rendered the
cues with hand-rolled one-pole filters and its peak-finder **started at the second envelope
window**, so it never saw a transient's attack and reported every keyswitch as a single blip —
I raised the release contact from 0.42 to 0.6 on that evidence before checking the envelope by
hand and finding it had been a clear second event all along. It now renders through Chromium's
own `OfflineAudioContext` with `window.AudioContext` swapped for it, so the file under test is
the shipped one; it takes the **median of nine renders**, because every cue reads the noise
buffer from a random offset and one render is a sample rather than a measurement (`tap`
alternated between one and two transients across runs of an unchanged file); and it measures
loudness against `CardSfx`'s own tap rather than an absolute, since these play on sibling pages.
A centroid comparison was dropped: it ranked the rubber stamp above the paper sweeps, which is
not wrong of the measure — a stamp really is a thud with a bright tick, and the tick is most of
its zero crossings.
**`scratchpad/sfx-wired.js` is the other half**, and the one that matters: measuring the file in
isolation says nothing about whether a handler calls it. It traps the assignment to
`window.DeskSfx` before the page's own scripts run, drives both pages with real clicks, and
names the cue each one fired.
**Dokkai Reader is deliberately left out.** Its microphone is live while a passage is being
read, and a sound played into an open recogniser is feedback. Sound there wants gating on the
mic's state, which is a different job from this one.

**The dashboard wears the mark** (2026-11-01). It was cool slate/blue on the reasoning that an
account page should read as a utility rather than a themed room; it is now built from the two
colours the brand mark is actually struck in — the gold `#e8bd6d` → `#c99a45` and the wine
`#4a2c3a` — on warm parchment. This is the one page where matching the masthead is right rather
than repetitive: it is the account's own page, not a sixth tool. **It needs no `--header-bg`
block** for the same reason the six tool pages each need one — the shared masthead's wine already
IS `#4a2c3a`, so the chrome matches without an override, and `dashboard.html`'s `theme-color`
meta was already that value.
**Every value is solved, by `scratchpad/solve-dash.js`, because the brand gold is a FILL.**
`#e8bd6d` measures 1.72:1 on white, so it can carry a bar and never a word: each role that is
TEXT gets its own step of the hue walked towards the ink until it clears 4.5 on BOTH the page
and the surface (light `--accent` is the gold 32.5% towards black, `#88682f`, 4.50/5.08; dark
needs no darkening and uses the brand gold as struck, 10.69/9.85). Worst text ratio on the
page: **4.50**.
**`--average` had to move off gold.** It was gold only because the accent was blue; with a gold
accent the "you" and "site average" bars would be one colour and the comparison would stop
comparing. It is the mark's other half now, the wine — 149 rgb from the gold in light, 81 in dark.
**The two bars cannot both read on one track, and that is arithmetic.** The gold fill measures
**1.27:1** against the warm cream track — a bar you cannot see — and a track dark enough for the
gold (`#7c6568`) drops the wine bar to 1.21. So the gold bar is separated by an EDGE
(`--bar-edge`, 3.71:1 on the track) rather than by its fill, which is the same answer the rest
of the site gives a flat fill, and the reason `theme-audit.js`'s FLAT check skips anything with
an edge or a lift.
**This closed the 2.13:1 login button** that had been on the open list. Shared `.auth-btn` paints
`var(--accent-gradient)` with a hard-coded white label, and on a gold accent white is hopeless;
it is pinned to fixed dye like Grammar Connect's start button and the reader's, and the dye is
the mark's own gold with `--brand-ink` on it — identical in both themes, because the mark is the
one thing on this site that is not per-theme. A dark label on a gradient is solved against the
DARKEST stop: 4.78:1 on `#c99a45`.
**The signed-in half had never been measured** — CLAUDE.md said so outright, because it needs a
real session. `scratchpad/dash-check.js` fakes one at the DOM level, filling the panels through
the page's own markup, and measures 12 roles plus both bars in both themes. It proves the CSS,
not the queries, and says so.

**Grammar Connect was filing sentence fragments, not grammar points** (2026-11-01). "Grammar you
keep missing" printed rows reading `<ruby>目<rp>(</rp><rt>め</rt><rp>)</rp></ruby>を…` — the tags
literally, as text. The markup was the visible half; the key was the real fault.
`word_stats.word` was written as `s.newCore || s.new`, and **41 of the 400 sentences have no
`newCore` — not because the data is missing, but because in those the answer IS the plain form**:
話せます against ことができる, 読んでください against てみる, とても重いです against すぎる. The
grammar point under test is the one on the OTHER side, `oldCore`. Falling through to `s.new`
filed a row under a conjugated, furigana-laden fragment, and `sentencesByCore()` indexes citation
forms — so **none of those 49 keys could ever be matched** and every one of them was a row the
weak-point review could write and then never find again. They also broke the panel's own subtitle,
which promises counting per grammar point rather than per sentence.
Three changes: `grammarKey(s)` is `newCore || oldCore || new` and is used BOTH to file the
attempt and to build the index, so the two can never disagree; `recordWordAttempt` strips
furigana at the single choke point in `word-stats.js`, because the column means the same thing
for every tool and a second tool passing markup would reintroduce it silently; and the dashboard
strips on the way out too, since rows written before the fix still carry it and there is no
migration. 28 sentences still have neither core and fall through to plain sentence text: they are
vocabulary swaps (上回る/超える) with no grammar point to file under; the nine that tested one got an `oldCore` on 2026-12-19.
**A spy on `recordWordAttempt` cannot test this.** `scratchpad/grammar-key.js` first installed
one before `word-stats.js` could, which captured the CALL SITE's raw arguments and reported
furigana in `confused_with` that would never have shipped. Signed out, the real path buffers to
`localStorage['khanjp-word-buffer']`, which is exactly what is flushed to the database on first
sign-in — so the script plays four sentences and reads that buffer instead, sanitiser included.
It also starts from `.gc-rec-cta`, since picking a tile only SELECTS a level.

**Four pages lost their display title and their description** (2026-11-01: `game.html`,
`grammar.html`, `reading.html`, `dictionary.html`). Each opened with a decorative wordmark
(言葉合わせ / 文法つなぎ / 蒙日辞典) and a 44-to-91-word paragraph, which on a 950px window cost the
dictionary 268px before its search field — room for two results. They now follow
`phonetics.html`, which has never had either: **the h1 is the page's own instruction**
("Түвшингээ сонгоно уу", "Хаанаас эхлэхээ сонгоно уу", "Замаа сонгоно уу", "Үг хайх"), promoted
from a heading the page already had further down, and the explanation lives behind the `?`
button. Nothing was lost in the move — each page's tour is longer and more specific than the
paragraph it replaces. **`origins.html` is deliberately excluded** and keeps its opening, at the
site owner's request.
**The `?` button's anchor is the trap.** `tutorial.js`'s `HELP_ANCHOR` names `.game-title`,
`.gc-title`, `.reading-title` and `.dict-title`, and **a missing anchor is skipped in silence** —
delete the element and the button simply never appears, with no error. So the new h1 on each page
CARRIES THE OLD CLASS, even where that class no longer has a CSS rule of its own (game's h1 is
styled by `.gate-head h1`); the class is a JS hook now and the markup says so.
**`.tour-help-btn` had to learn `align-self: flex-start`.** It is `inline-flex`, but a flex item
is blockified — and `.gc-select-content` is a flex column, so the pill stretched the full width of
the page the moment Grammar Connect's title block went. The rule is in `tutorial.css` and is inert
wherever the parent is not a flex or grid container.
Two checkers in the scratchpad cover this pass: `header-pass-check.js` walks the four pages in
BOTH languages and fails on an h1 count that is not one, a missing `?` button, a `?` stretched
past half the main column, or any of the removed phrases still printed; `kanji-panel-check.js`
measures every line the new panel prints against its COMPOSITED ground in light, dark and both
Darker settings (9 samples, worst 4.61:1). Three findings on `game.html` that looked like
regressions -- the guest hint at 3.97:1, the gate sublabel at 4.04:1 and a FROZEN ink on the `?`
disc -- were proved pre-existing by serving HEAD on :8124 beside the working tree on :8123 and
measuring both: identical to two decimal places, so none of them belongs to this change.
**This is the one change that hurts SEO**, and knowingly: Google built its snippet for the brand
query from the page BODY, which is why 2026-09-16 flipped every `<main>` to Mongolian. Each page's
`<title>`, `<meta name="description">` and `og:*` are untouched and still carry the Mongolian —
`dictionary.html` still has "Монгол-Япон толь бичиг" in all three — but the body text those
snippets were drawn from is gone. Watch Search Console rather than assuming it is fine.
Seven i18n keys went with the copy (`game.subtitle`, `game.titleSub`, `grammar.subtitle`,
`grammar.titleSub`, `dict.subtitle`, `dict.titleSub`, `reading.subtitle`); `reading.title` stays,
since the rail, the crumbs and `<head>` all still name the tool.

**TWO OF THESE ARE LOADED BY NO PAGE AND ARE KEPT ANYWAY** (2026-10-31 dead-code audit).
`phonetics-data.js` has not been loaded by anything since the 2026-10-15 rebuild moved
`phonetics.html` onto `phonetics-quiz-data.js`; it stays because it is the build input for
`tools/build-phonetics-quiz.js` and the CC BY-SA provenance for the Kanjium-derived data.
`mnjp-reviewed-data.js` (~195KB, `MNJP_REVIEWED`) is loaded by no page and referenced by no
script, and deleting it would be the one genuinely destructive removal on this list: it holds
the site owner's own `good`/`awkward`/`bad` marks on 1,005 hand-reviewed MN-JP pairs, and only
the 691 `good` ones were carried into `mnjp-data.js`. The REJECTIONS exist nowhere else, so
dropping it would silently discard the review work and invite re-reviewing the same bad pairs.
It is build-time provenance, like `tools/jlpt-levels-manual.json` and
`tools/phonetics-words-manual.json`, and only its location at the repo root suggests otherwise.
A dead-code audit will flag both every time; this paragraph is the answer.

**Data licensing** (all attributed on `credits.html`, linked from every page's footer): Kanjium
(CC BY-SA 4.0) for kanji & phonetic-family data, KANJIDIC2 / EDRDG (CC BY-SA 4.0) for the
dictionary's per-kanji readings, English meanings and stroke counts, Tatoeba (CC BY / CC0) for example sentences,
scriptin/kanji-frequency (CC BY 4.0) for usage ranking, elzup/jlpt-word-list for vocabulary
curation, and Wikimedia Commons (CC0/CC BY/CC BY-SA) for Word
Game's background photos (no music ships since 2026-12-24). **Grammar Connect no longer ships any
photographs** (2026-10-24): its ground is a plain wash, the two Tokyo images were deleted, and
`credits.html`'s `#grammar-connect-photos` section went with them -- an attribution is owed for
what is distributed, and those files no longer are. Adding a new photo
to either tool means adding its credit to `credits.html` too — nothing else attributes
them anymore now that the old page-local disclosures are gone. Never republish curated
third-party content beyond what these licenses allow — only derive from raw data.
The repo's own `LICENSE` splits this in two: code is MIT, but **`game-words.js`,
`phonetics-data.js`, `phonetics-kanji-index.js` and `kanji-index.js` are CC BY-SA 4.0** —
the first three carry Kanjium-derived phonetic-component data and the fourth KANJIDIC2
readings and meanings; ShareAlike is inherited by adaptations, so they cannot be
relicensed and anyone redistributing them must keep those terms. The other
data files (`mnjp-data.js`, `reading-texts.js`, `dictionary-data.js`) carry no Kanjium
material and stay MIT — verified by grepping for the `phonetic` field, which is the marker.
Adding Kanjium-derived data to a fourth file moves that file into CC BY-SA too, so check
before merging phonetic data anywhere new. `credits.html#licensing` links the LICENSE, and
elzup/jlpt-word-list is MIT, whose text must stay reproduced in LICENSE section 3.
All of these permit commercial use, so ads or donations change none of these obligations.

**Supabase**: `supabase-config.js` holds the project URL and anon/publishable key (safe to
expose — access is enforced by RLS policies in `supabase-schema.sql`, not key secrecy).
**`profiles` is world-readable on purpose** (the comment list embeds author names), which
makes anything stored in it public to anonymous callers. That is why `handle_new_user()`
must never derive `display_name` from the email address: it used to use
`split_part(new.email, '@', 1)`, which published every user's email local-part — a trivial
guess away from the full address for the common providers. The default is now a neutral
`Reader NNNN`. Column grants restrict the table to `(id, display_name)`, so adding a
column to `profiles` does not automatically expose it, but adding personal data there
still needs thought. Every free-text column is length-bounded, since an insert policy
proves who you are and not how much you may write. `supabase-migration-001-profile-privacy.sql`
applies all of this to a project created before these fixes; a project set up fresh from
`supabase-schema.sql` already has them.
**The Supabase library and the webfonts are vendored, not fetched from a CDN** (`vendor/supabase.min.js`,
`fonts/`), and both are in `sw.js`'s `APP_SHELL`. They used to come from jsDelivr and
fonts.gstatic.com, which made the typography and the auth client depend on someone else's uptime
and told those companies a visitor's IP on every page load — a data transfer `privacy.html` then
had to disclose and could not control. Updating Supabase now means re-downloading that file
deliberately (pinned at 2.115.0); nothing arrives on its own any more, which is the trade.
Noto Serif JP is deliberately **not** vendored: Google serves it as 124 unicode-range subsets per
weight, ~20MB for the three weights used, so the pages that want it fall back to the system stack
already declared in `--font-jp`. `auth-shared.js` still checks for the library and falls back to a
stub client rather than calling `supabase.createClient` unguarded — that call used to throw on
the file's first statement and take `showEl`/`hideEl`, `onAuthChange` and the account menu down
with it on every page. None of the five tools need an account, so the rule is: lose the
account, keep the tools. `window.supabaseReady` says which mode you are in.
`auth-shared.js` = auth/session plumbing used sitewide; `supabase-app.js` = bookmarks and the
account-linked contact form on about.html (depends on `auth-shared.js` having run first).
**The comments feature was removed** (`supabase-migration-002-drop-comments.sql`): it was the
site's only user-generated content, and Google Play's UGC policy would have required reporting
and moderation for something nobody had ever posted to. Its removal is what let `profiles` stop
being world-readable — that policy existed solely so the comment list could embed author names,
and every remaining query reads or writes the caller's own row. Don't reintroduce public reads
on `profiles` without re-checking what would become enumerable.
**Settings follow the account** (`user_settings`, migration 009, synced from the block at the end of
`auth-shared.js` since that is the one script every page loads): site language, darker theme, reading
style and which tours have been seen. First sync on a device adopts what the account holds; after
that the device's own choices win and are pushed. Tours are a union, never subtracted. Deliberately
not on `profiles`, which is reachable by others in places. `reset_own_progress` does not clear them --
resetting progress should not change your language.

**"Continue with ..." is one flow for both sign in and sign up** (2026-10-26). Coming back from
a provider for the first time creates the account, so the row is shown in both modes and the
terms line under it is a STATEMENT, not the checkbox the email form uses -- a checkbox there
would block an existing user from signing in to an account they already agreed on.
**Which providers appear is data**, `OAUTH_PROVIDERS` in `supabase-config.js`. It holds
`['google']` as of 2026-10-27 -- Google is configured in the Supabase dashboard and verified
working end to end. A provider listed there but not enabled in the dashboard is a dead control
in front of every visitor, so the list is only extended after the dashboard side is done, and
`privacy.html` is updated in the SAME commit: the policy names exactly the providers that have
buttons, no more (it named all three while the code was being built, which described transfers
that could not happen).
The client secret lives in Supabase and never in this repo. **A spec cannot verify that secret**
-- it is used only in the token exchange on Supabase's side, after the visitor authenticates, so
everything reachable from a test (button renders, click leaves for the provider with the right
`client_id` and callback) passes just as well with a wrong secret. Only a real sign-in proves it.
**Google's consent screen says `upjcknjkzfhvejpdkaez.supabase.co`, not "Khan Japanese"**, because
the app is In production but not brand-verified. It is cosmetic -- no interstitial, no access
block, anyone can sign in -- but it is the screen where a visitor decides whether to trust the
site. Fixing it means brand verification (domain verified in Search Console first, then a few
business days) or Supabase's paid custom-domain add-on, which would make the callback
`auth.khan-japanese.org` and need the URL changed in both Google and Supabase.
**The row is BUILT BY JS into an empty `#auth-oauth`**, not written into the markup, because the
auth modal exists twice and the two are maintained differently: `_chrome.html` (generated into
eighteen pages) and `about.html` (hand-written, no chrome markers). Markup duplicated across
those two drifts; one empty container in each cannot.
**`signInWithOAuth` does not come back.** It builds the URL and sends the browser to the
provider, so a misconfigured provider does NOT surface an error at the call site -- it fails
after the round trip and lands back on the page with `?error=`/`#error=` and nothing on screen,
which reads as "the button did nothing". `showOAuthReturnError()` reads both the query and the
hash (PKCE uses one, the implicit flow the other), opens the modal with the message and strips
it off the URL.
**LINE is not a Supabase built-in provider.** Google and Facebook are. The brand definition for
LINE is in `OAUTH_BRANDS` so the button exists the moment it becomes possible, but enabling it
needs the Supabase dashboard to actually offer it; otherwise it wants a custom OIDC route, which
is a different and much larger job than adding a string to the list.
**Adding a provider means naming it in `privacy.html`.** The policy's "Who it's shared with"
section now says that pressing one of those buttons hands the visitor to that company, which
receives their IP and browser details and returns an email address and name. That sentence had
to be written carefully against the one above it, which claims no page announces an IP to anyone
beyond Supabase and GitHub -- still true, because this one is the visitor's own deliberate act
rather than something a page does on load.

**`grant execute ... to authenticated` is not a whitelist**: Postgres also grants EXECUTE to
PUBLIC on every newly created function, so all five RPCs were callable by anyone holding the
publishable key until `supabase-migration-007-lock-function-grants.sql` revoked it. Probed live:
`get_dashboard_stats` answered an unauthenticated caller with the site's user count and average
score. Every `create function` needs a matching `revoke execute ... from public, anon`, and a
SECURITY DEFINER function should still check `auth.uid() is null` itself rather than relying on
`id = auth.uid()` matching no rows.

**Errors report themselves** (`error-report.js` + `client_errors`, migration 010, 2026-10-04). Until
this there was no `window.onerror` anywhere on the site, so a page that threw on a visitor’s phone
left no trace but a session that did nothing. The script is loaded in `<head>` on all fifteen pages,
**second, straight after `display-prefs.js`** (which stays first because it sets the ground colour
before the first paint) -- an error in a page script is the thing it exists to catch, so it cannot
wait for the body. It POSTs to PostgREST with plain `fetch`, not through the Supabase client: that
client loads near the end of the body, and the config’s two constants are read lazily at send
time behind a `typeof` guard (they are global *lexical* bindings, so they are either initialised or
undeclared -- never in their dead zone from here). **It is not Sentry on purpose**: a monitoring
vendor would learn every visitor’s IP on every page load, which is the exact cost that got the
fonts and the Supabase library vendored. **The payload holds no `user_id` and no IP**, and the hash
is stripped from the URL; `privacy.html` discloses precisely those six fields, and
`tests/error-report.spec.js` asserts the key set so adding a seventh fails CI before it ships.
`client_errors` has an insert policy for `anon` (most visitors never sign in, and the tools work
without an account) and **no select policy at all**, so a public insert target is not also a public
log of every broken page -- it is read in the SQL editor. Reports are capped at 5 per page load and
deduped by message, since one bad selector in a render loop throws every frame. Nothing is sent
from `localhost` unless `khanjp-error-report-debug` is set in `localStorage`, which is how the spec
exercises the send path. Retention is a `delete` line in the migration’s header, run by hand (no
pg_cron). **A new page must carry the tag**, or it silently reports nothing while looking fine --
the spec walks all fifteen and checks the position, which is the same guard `APP_SHELL` needed.

**PWA / `sw.js` keeps the site as WHOLE RELEASES** (2026-11-22, the third design). **The version
is the deploy's own `Last-Modified`**: GitHub Pages stamps every file of one deployment identically,
to the second (measured on all 317 files, HEAD and GET, both encodings), so nothing is bumped or
generated on a push. A page is served from the saved release at once and stays PINNED to it (pins
are in Cache Storage, since idle workers are stopped). Each navigation HEADs `manifest.json`; a
newer stamp downloads `APP_SHELL` plus whatever this visitor had already used into its own cache,
every file checked against the stamp, and becomes current only when all of it arrived. An OLDER
stamp (a CDN edge behind) is ignored.
**A page opened after a deploy is the new release AT ONCE** (2026-12-17, the owner: "it opens the old
one until i refresh"): the reload below never fired in practice, because downloading the release takes
seconds and any click or scroll in that time counts as use. So a navigation now waits for the probe
(at most `NAV_WAIT` 800ms; an answer under 1s old is reused) and, if a newer stamp exists, fetches that
page from the network and pins it to the new release, whose files then come from the network, each
saved once its stamp checks. If one answers with another stamp (an edge behind), the page gets
`khanjp-release-mixed` and reloads once onto the saved release, which that worker no longer serves
live (`edgeBehind`). Cost: every navigation waits one HEAD round trip. `tests/release.spec.js` step 2
now requires one load showing the new release; it fails on the previous worker, and step 4 fails with
the mixed reload switched off.
**ONE DEPLOY CAN CARRY TWO STAMPS, and one release shown is never taken back** (2026-12-20, the owner:
"it suddenly reverts back to the version before"). "Identically, to the second" above is usually true
and not guaranteed: that day's deploy had 108 files at :12 and 7 at :13, so the exact match rejected
it for ever, the saved release stayed the old one, and any check slower than `NAV_WAIT` served it.
Stamps within `SAME_RELEASE` (20s) are one release now; the newest release seen is kept in the state
(`seen`) and a slow check or an older edge cannot go behind it. **Live**: a page on screen checks every
30s and reloads itself if unused; the stateless pages also after 15s without a touch. A tool in use
still waits for its next navigation. A page being left never reloads (`beforeunload`): that reload
cancelled the navigation. Never compare two stamps with `===`.
**The worker never reloads a page; `pwa-register.js` does, and only one not used yet** (no trusted
pointer, key, wheel or input), once per release, never with a modal or typed text open or a
one-time code in the URL. A page in use keeps its release until its next navigation. The stateless
pages (home, Study Path, About, legal) count as unused again when their tab is returned to.
**Responses leave the worker as `cache-control: no-cache`**: otherwise the renderer's memory cache,
which sits IN FRONT of the worker, hands old CSS to a new page for Pages' ten minutes. A query
string does not bust the CDN (it is not in Fastly's key here), so the stamp check is the only
defence against a stale edge. Cache keys drop the query, which can carry sign-in codes. Audio and
range requests pass through. Same-size binaries are copied forward, never text.
**The worker does nothing on localhost / 127.0.0.1.** To exercise it, serve on 127.0.0.2 with ONE
Last-Modified for every file: `python -m http.server` stamps per file, so no release can form.
`tests/release.spec.js` does exactly that and plays six deploys; eleven sabotaged variants each
fail it. **Adding a page still means adding it and its CSS/JS to `APP_SHELL`** (no version bump);
the spec fails on an unlisted page or a listed file that does not exist, which is skipped at run
time rather than failing the install. Cost: one update is ~1.1MB compressed, once per visitor per
deploy, so every push, docs included, is a download for returning visitors.
History, so neither is rebuilt: stale-while-revalidate showed each page's old version once;
network-first (2026-11-20) cost a round trip per file (0.12s -> 0.63s at 250ms latency), waited 4s
on a stalled file and still mixed releases. Its deploy test missed all three because Python's
server sends no max-age and has no latency -- test caching against the headers production sends.

**A CENTRED FLEX CHILD TALLER THAN ITS CONTAINER IS CLIPPED AT BOTH ENDS** (2026-11-01), and
neither end can be scrolled to. `.modal-overlay` was `position: fixed` + `align-items: center`
with `overflow: visible`, so a card taller than the window lost the same amount off the TOP as
off the bottom — and the top is where the first control and the CLOSE BUTTON live. Measured on
the settings modal **signed in**, where `#account-danger-zone` un-hides and the card reaches
1012px: in a 732px window it sat at top **−140**, so the furigana control (−45) and the X
(−136) were both off the top edge and Reset/Delete ran off the bottom. There was nothing to
scroll and no way to close it but Escape.
**Signed OUT the same card is 619px and fits**, which is why this survived every pass — the
only way to see it is to open it with a session. Reported by the site's owner, not by any
probe.
`align-items: flex-start` plus `margin: auto` on `.modal-card` is the pair that does both jobs:
auto margins centre the card while there is free space and resolve to zero when there is not,
so a tall card starts at the top of a scrollable overlay with its X in view. The OVERLAY
scrolls, not the card — `.modal-close` is `position: absolute` against the card, and a
card-level scroll would carry it away. `overscroll-behavior: contain` keeps the page behind
still. One rule in `style.css`, so all three modals on all eighteen pages are covered and
`build-chrome.js` has nothing to rewrite.
**The settings rows were half the reason it got that tall.** They were a flex row with a
`flex: none` control, which on the 400px card left the furigana row about 105px for its text:
that note wrapped to SIX lines. The text now takes `flex: 1 1 100%` and the control sits under
it — every row, not just the ones that overflow. A basis that merely *preferred* the full width
gave three different layouts in one dialog (segment wrapped, Darker button beside, Tutorials
button wrapped); a dialog read top to bottom wants one rhythm, and at 400px a Mongolian note
needs the full measure anyway.
`scratchpad/modal-fit.js` opens all three modals at five heights in both account states and
checks the close button is visible ON OPEN, that the first control, the last control and the
card's own bottom edge can each be scrolled to, and that the page behind never moves. Proved
both ways: **7 failures on the old build, 0 after** — and it showed the fault was worse than
reported, broken at every height up to 950px signed in, and at 568/640px even signed out.
Two things the probe got wrong first, both of which made it lie in the safe direction: it read
`scrollHeight > clientHeight` *after* hiding the overlay, where `display: none` zeroes both, so
"the overlay scrolls" was false for every modal at every height; and it measured centring in
the same tick as un-hiding, catching the entrance animation mid-flight and reporting a 28px
offset on two modals that are exactly centred once it settles.

**A modal opened from another modal has to win the tie** (2026-10-25). Word Match's and Grammar
Connect's result pop-ups both offer "log in to save", and `#auth-modal` is a `.modal-overlay`
SIBLING of those pop-ups at the same `z-index: 2000`. An exact tie is broken by DOM order, and
the chrome that carries `#auth-modal` is written in near the TOP of every page -- so the pop-up
painted over the login form, and the button looked like it did nothing. `#auth-modal` is now
2010 in `style.css`. The pop-up is *meant* to stay open behind it: `onAuthChange` saves the
pending result and hides the login button, so the player comes back to the same pop-up with the
score already kept -- which is why the fix is to raise auth, not to close the pop-up.
Proved both ways with the same spec, per the two-builds rule: on the old build Playwright's
real `.click()` on the email field times out, on the new one it types. A z-index comparison
alone would not have shown it, and neither would a screenshot of the dialog on its own.

**Dokkai Reader went from warm gold to "plum cloth"** (2026-10-27). The old scheme -- olive
seal `#5f6b1f`, amber accent on a `#f7ecd2` ground -- was called piss yellow, and the hue that
replaced it was chosen by where the gap WAS rather than by taste: the six seals ran orange 20,
red 9, teal 162, blue 210 and violet 243, leaving 280-340 empty. Plum also suits the tool, being
what a bound book is covered in.
**Half the yellow was the GROUND, not the accent.** Swapping only `--accent` would have left a
plum sitting on a custard page, so `--bg-page` came off `#f7ecd2` to a near-neutral linen and
the ink, borders and shadows went plum-tinted with it.
**Three files carry this colour and all three had to move together**: `reading.css`'s token
block, its `--header-bg` block (plus the `data-contrast="darker"` one), and the `--seal` literal
on `index.html`'s Reading tile.
**`images/hub/reading-enter.jpg` is a SCREENSHOT of this page**, ghosted in behind the seal on
hover -- so a palette change makes the home page show a gold screenshot behind a plum seal. It
was re-shot, by the route `tools/share-cards/capture-shots.js` uses to reach the passage.
**`images/share/reading.jpg` is still the old palette.** Regenerating it is
`node tools/share-cards/capture-shots.js` then `node tools/share-cards/make-cards.js`, but both
rebuild EVERY tool's shot and card, and Facebook caches previews -- so it wants doing
deliberately, with a re-scrape in the Sharing Debugger after.

**THE READER MATCHES EVERY SPELLING A PHONE MAY WRITE** (2026-12-15, the owner's report that many
words were "bugged" on a phone). `findWord()` compared the recognizer's TEXT with a word's spelling
and reading, so a word heard right but written otherwise stalled the cursor or was filed under
Skipped Words though read correctly: kana in the passage, kanji from the phone (たくさん/沢山), the
other kanji of a homophone (先生/先制), digits (一度/1度). Now each word carries `spellingsOf()`:
spelling, reading, and `reading-alts.js` (`READING_ALTS`, keyed `surface|reading`, ~15KB), generated
by `tools/build-reading-alts.js <jmdict-eng.json> <kuromoji dir>` from scriptin/jmdict-simplified
(not committed) with kuromoji (npm, outside the repo) for dictionary forms; and the transcript's
digits are folded to kanji numerals (`transcriptForMatch`). **The kana side is where this goes
wrong**: by spelling alone は is also 羽 and て is 手, which let a particle find itself inside the
next word. So particles, auxiliaries and dependent pieces get NO other spelling; a kana content word
gets kanji only from one JMdict entry of the same part of speech, preferring a "usually kana" (uk)
entry (いる is 居る, not 射る); cross-kanji homophones need a 3+ kana reading, a common spelling, and
must not be a word of any passage. `tests/reading-match.spec.js` pins it (fails on the old build).
**`reading-alts.js` is JMdict-derived, so CC BY-SA 4.0** (LICENSE section 2, six files since 2026-12-20;
`credits.html` has a JMdict row, its Mongolian a Claude draft). Same day, a pre-existing matcher bug:
the repeat-consumption at the start of `matchTranscript` ate a new phrase's first kana when it equalled
the last word read (…てい/ました then いまは); a repeat now counts only if it runs through EVERY anchor.
**The build also audits the passage data against JMdict** into `tools/reading-audit.md` (a worklist,
read by nothing): readings were sound (1 flag, 来 read き in 来て, correct), but ~20 English glosses
had been looked up BY SOUND by the original generator -- 事態/自体 "refusal" (辞退), 部隊 "stage"
(舞台), 的 "enemy" (敵), こと "Japanese harp" (琴), particles glossed "will"/"sisters"/"fruit" -- and
their Mongolian, translated from the English, with them. Those were fixed (101 tokens; new Mongolian
is Claude's draft except 空 тэнгэр, 機会 боломж, 事 зүйл, 人 хүн, taken from mnjp-data.js); the
remaining flags are idioms read correctly in context. **Real-recognizer testing could not be
automated**: Chrome driven by Playwright returns EMPTY transcripts from Google's speech service, with
a fake microphone fed Haruka TTS audio, headless or headed. The probes are in the scratchpad's `dk/`
(`replay.js`: five transcript styles x 425 sentences, old build vs new).
**THE REAL RECOGNIZER CAN BE TESTED, through `recognition.start(track)`** (same day, round two, the
owner: "still a hard time with my PC mic"). The fake microphone never reaches Chrome's speech
service, automated or not; a page that plays a WAV into a `MediaStreamDestination` and hands its
track to `start()` gets Google's real transcripts, interim and final, with confidences. Installed
Chrome launched as a plain program (`scratchpad/dk/real/server.js` + `capture.html` + `batch.js`,
four at a time), fed Haruka TTS clean, through a weak-mic filter (-18dB, 250-3400Hz, pink noise),
and read word by word with pauses. An English voice reading romaji was too far gone to be a test
(Google heard "can you love your", then empty finals). Replayed into the reader
(`replay-real.js`, `stream.js`), three faults that no synthetic transcript had shown:
**one misheard word ended the passage** -- the search starts at the cursor and gives up after
MAX_CHAIN_GAPS missing words, so the 2-3 words left in a sentence blocked every later sentence
however well it was heard (stuck for good at 18/89 and 13/79); `matchFromNextSentence()` now tries a
committed phrase that matched nothing from every word ahead up to two sentences on, taking a run of
3+ words from a distinctive one -- after cutting off what the final RE-SENDS of words already read
(`endOfWordsRead()`), without which it found 「たくさんありました」 again in a later sentence and
jumped (clean voice fell 99.7% -> 96.2% until that cut). **いい is written 良い** by Google, and JMdict
cannot say so (いい is its own kanji-less entry), so the builder's `MANUAL` adds it. **The voice
gate threw away the first two sentences on every Start with a quiet PC mic**, then announced it had
switched itself off; it now screens only transcripts under `GATE_MAX_CHARS` (4), since noise becomes
a syllable, never a clause. Result on real transcripts, live -> new: clean 99.7 -> 99.7% heard,
weak mic 89.9 -> 99.7%, weak mic word by word 90.1 -> 98.9% (the rest genuinely misheard: 実に as
ミニ, 外の音 as 街の遠賀). Two of those captures are `tests/reading-heard.json`, replayed by the spec.
**Round three, REAL PEOPLE (same day, the owner's "outsource the voice test")**: Google's FLEURS
(`google/fleurs`, ja_jp dev, CC BY 4.0, used only as a test, nothing of it ships): 178 clips (90
sentences, several speakers each; clips with digits or Latin letters left out), each one a passage
tokenised by kuromoji, alternatives built by the real builder, captured as recorded and through the
weak-mic filter (`scratchpad/fl/`: `make-texts.js`, `batch-fl2.js`, `replay-fl2.js`). Two more faults:
**two misheard words in one sentence** spent the gap allowance and lost the rest of it, so a final is
now followed on with `matchFromNextSentence()` after its match too; and **the last two words of a
passage** could not make CATCH_UP_WORDS, so a run reaching the end counts at two. Plus と共に for
とともに (`MANUAL`). Words heard, pre-fix / live / new: real recordings 79.7 / 90.2 / 97.5%, weak mic
75.4 / 85.8 / 97.3%; the ~2.5% left are words Google wrote as other words (神殿 for 森林, 掲示 for 提示).
**Capture etiquette**: `server.js` gives each Chrome a fresh throwaway profile and an off-screen
window, three at a time -- eight on-screen Chromes force-killed onto reused profiles flooded the
owner's PC with "profile error" dialogs.

**Dokkai Reader is a rail and a stage** (rebuilt 2026-10-29; the select screens no longer show the rail since 2026-12-25, see the Pages row). `.reading-rail` is the same on
all three views and only `.reading-stage` beside it swaps -- the same "one surface, several
views" shape phonetics.html has, and what makes the four screens read as one tool. The rail
carries the brand mark, overall progress (N / 72), a context block `renderRail()` refills per
view (the track on the select, the text in the reader), and **the skipped-word list**, which
used to live inside the reader and so vanished the moment you left the passage -- exactly when
you would want to look at it.
**`#text-list-section` is gone.** A level's three texts open in `.text-panel` BESIDE the
pentagons; a panel underneath means scrolling back on every pick, which is the lesson Kana
Origins' kana desk already paid for.
**The panel is EMPTY until a pentagon is picked** (2026-10-31), and that is the point. It used
to open the next level's texts on arrival, under a comment reading "so the panel is never empty
on arrival" -- which had it backwards. A filled panel reads as a SIBLING of the pentagon pack
rather than as the contents of one pentagon, so level 01's three texts looked like another part
of the level select instead of what level 01 holds: the parent-child relation the two-column
layout exists to show was the one thing it hid. An empty panel is information. The rail still
NAMES the level to come back to, which is a signpost rather than an opened door, and
`showTextPrompt()` states the derivation outright -- pick a level and its three texts appear
here. The `quiet` argument is gone with it.
**Returning from the reader is the exception**: `showLevelSelect()` re-opens `currentLevel`
when it belongs to this track, so finishing one text does not cost you the list it came from.
Switching tracks lands on the prompt, because `indexOf` fails against the other track's levels.
The resting title must not be `reading.pickLevel` -- that is the `<h1>` directly above it, and
the panel repeating it word for word reads as a rendering fault.
**The level select is twelve REGULAR pentagons** -- every interior angle 108 degrees, every
side equal. **No such pentagon can tile the plane**, and that is arithmetic, not difficulty:
around a point the angles must sum to 360 and along an edge to 180, every angle one can
contribute is 108 or 180, and `108a + 180b = 360` has no whole-number solution. Side lengths do
not enter into it. So this is a PACKING: an up pentagon and a down one share a whole edge, the
pair repeats along a row, and the next row's apexes drop into this row's notches. Both contacts
resolve to the same number -- `R + |v2.y| = 1.538842` -- so the rows seat exactly with nothing
left to guess at. 85.4% of the area is pentagon; the 14.6% left over is the page showing through
as an even channel, which is the design rather than a defect. Verified at 400,000 sample points:
zero overlap.
**Derived, not searched.** A numeric hunt for a denser lattice returned one 0.5% better that
overlapped at **14 sample points in 200,000** -- a hairline no screenshot would ever show. The
Cairo pentagon drawn first DID tessellate, and could only because it gives up equal angles
(90/90/120/120/120, which sums to 360 two ways); it was rejected for looking squat.
**`pentPlace()` pairs by COLUMN, not by direction.** Up and down tiles interleave horizontally,
so laying both ups first and then both downs numbers them `01 03 02 04` across a band. That
shipped for one build.
**One state class, never two.** A tile carrying `is-next is-open` was painted merely open,
because `is-open` is declared after `is-next` -- the same order trap as grammar.css's `done`
beating `:hover`. `pentState()` returns the state and `next` overrides it, so exactly one class
is applied.
**Every state is measured, including ones a guest never reaches.** `scratchpad/pent-contrast.js`
forces all four onto real tiles across light, dark and both Darker settings. Two traps it hit
first: it set a tile's class and read `getComputedStyle` **in the same tick**, so every tile
reported its PREVIOUS state's fill and the report was nonsense; and SVG text takes `fill`, not
`color`, while a `<path>` has no `background-color` at all.
**Two contrast bugs it surfaced were PRE-EXISTING** (zero lines of either in the rebuild's
diff), and are fixed here: the current word's highlight used `--accent-light` and, because that
fill RISES from the bottom of the glyph as you speak, one ink had to read both on the fill and
on the surface above it -- 2.61:1 light, 1.85:1 dark. `--word-hl` is a highlighter instead
(pale in light, deep in dark) so the page's own ink clears 4.5 either way. And `.auth-btn` on
this page answered the shared white label by darkening the LABEL; the old comment admitted it
"isn't a perfect ratio" and it measured **1.91:1**, making Start Reading the least legible
control on the page. It is pinned to fixed dye now, as Grammar Connect's start button is and for
the same reason: `--accent` lightens in dark mode.
**The motion is opacity and six pixels** (2026-10-29). A view arriving fades; nothing already
on screen moves; nothing repeats. The pack develops in reading order at 24ms a tile -- small
enough that the eye reads one gesture rather than twelve events -- and `both` holds each tile
at zero through its own delay, or they all flash in first and animate afterwards. The only
motion that carries meaning rather than polish is the rail's progress bar, which grows instead
of teleporting when a text is finished. A pulse on the next level was considered and dropped:
it would be the one thing on the page demanding to be looked at.
**NO TRANSFORM MAY TOUCH AN ANCESTOR OF `.reader-controls`**, which is `position: fixed`. A
transform makes its ancestor the containing block, so the bar would stop being fixed for as
long as the animation ran -- the same rule that keeps `khanjpRiseIn` off the masthead's
ancestors, and this page has already shipped one fixed-bar bug. The view fade is therefore
opacity ONLY; the pieces that do move (`.track-card`, `.text-item`) are all in sections holding
no fixed element. `scratchpad/reading-motion.js` proves it rather than reading the stylesheet:
it checks `position` and the bar's offset DURING the fade, again after a 400px scroll, and then
clicks Skip Word for real.
**No `prefers-reduced-motion` guard is written here** -- `style.css` already cuts every
animation and transition sitewide with `!important`. What that cannot fix is a base rule
starting at `opacity: 0`, so every keyframe declares only `from` and lets the element's resting
state be the destination; the spec checks the card still ends at opacity 1 under reduce.
(The one looping animation on the page is `.floating-shape`, the sitewide decorative
background from `style.css`. It is older than this work and excluded from that check by name.)

**On a phone the rail goes UNDER the stage**, by `order`, not by source position. Stacked above,
its five blocks ran about 1150px and pushed the pentagons clean off the first screen -- the page
opened on a sidebar. Its blocks then wrap into a row rather than one per line.
**`images/hub/reading-enter.jpg` is a screenshot of this page**, so the LAYOUT changing stales it
exactly as the palette change did; it was re-shot, and the scratchpad's route lost a click
because `.level-card` no longer exists.

**Stacking contexts, not z-index, decide what's on top.** `.container` (`style.css`) and
`.site-footer` are both `position: relative; z-index: 2` — an exact tie broken by DOM order, so
the footer wins. Any page wrapper that also creates a stacking context (`.reading-main` sets
`isolation: isolate`) seals its children's z-index inside `.container`'s level 2, so a big
number on a descendant buys nothing against the footer. This shipped: Dokkai Reader's fixed
`.reader-controls` bar (`z-index: 40`) was painted under the footer and the footer swallowed
every click on Start Reading and Skip Word. Fixed page-scoped via
`body:has(.reading-main) .container { z-index: 3 }`. Before trusting a z-index on a fixed
overlay, check it with `document.elementFromPoint` at the element's own centre — Playwright
reports this as "…subtree intercepts pointer events", which is easy to dismiss as a test bug.

**On a phone the site is an app: a launcher and a tab bar** (2026-11-15). Below 861px
`index.html` is a launcher -- six 84px icon tiles in their own `--seal`, Study Path as one card
straight under them, all on the first screen -- and every chrome page carries `.tabbar`, five
tabs fixed to the bottom edge (Home, Practice, Dictionary, Study Path, Dashboard). It replaced a
home page that was **3,083px tall on a 390x844 phone**, because `hub.css`'s `(hover: none)`
block opened every seal permanently at 250px. The launcher block is LAST in `hub.css` on
purpose: it has to outrank that block at equal specificity.
**The tab bar's markup is in `_chrome.html`'s FOOTER block**, after `</footer>`, so it is a
sibling of `.container` and `.site-footer` and neither stacking context can trap it.
`build-chrome.js`'s `withTab()` lights the tab whose `data-tab-pages` lists the page, the way
`withCurrent()` does for the nav. A group tab is a `<button>` that opens its three tools in a
`.tab-sheet` above the bar instead of going to the first of them, or Dokkai Reader would sit
hidden behind Word Match; the script beside the markup is guarded by `window.__khanjpTabs`.
**Its five labels are existing strings** (`nav.home`, `nav.practice`, `nav.dictionary`,
`nav.studyPath`, `dash.titleSub`) -- no Mongolian was written for it. Two of them need two lines
at 360-390px, so `.tab-label` reserves two lines on all five and the icons stay on one row.
**The bar is body-level at z-index 800 and still cannot be covered by the account panel, the
drawer or a modal**, because all three live inside `.container` (level 2 or 3) -- the masthead's
own z-index 1000 is sealed in there with them. Measured: the bar painted over the bottom 64px
of the open account panel. So it is `display: none` while any of the three is open, by state
(`:has(.modal-overlay:not(.hidden))`, `:has(.account-menu.open)`, `body.nav-drawer-open`).
**`--tabbar-h` exists only below 861px**, declared on `:root` inside the media block, so
`var(--tabbar-h, 0px)` is how anything else makes room: `body` pads by it, `.phonetics-main`
subtracts it from the `100dvh` its field measures against, and the reader's fixed
`.reader-controls` sits above it. A new bottom-fixed element needs the same.
**A closed off-canvas panel still casts its shadow.** `.account-menu-panel` and the phone
`.header-nav` are parked just past the screen edge with `translateX`, and their box-shadows
reached back in: a 74px dark band down the right of every page and 36px down the left. The
shadow is on the OPEN state now. The first hunt for it went through the background gradients;
painting `<main>` white and listing the fixed elements is what found it.
**The per-page repairs were found by `scratchpad/mobile/audit.js`, not by eye**: the dictionary
gave its Japanese column `24px` (the first column's `24ch` was a desktop number), so every word
wrapped one character per line; the Phonetics gate's level names were 8.3px; Grammar Connect
opened on an 80px band holding only the speaker; and a dozen controls were under 44px. Each is
a phone-only block at the END of its own stylesheet. `verify.js` beside it drives the result
with real taps -- sheet opens and closes, a sheet link navigates, the Phonetics board ends
above the bar, Skip Word takes a tap with the bar present -- and `narrow.js` re-checks 320, 360,
412 and 768.
**The app icon is baked into the Android package**, which is why fixing a PNG here never fixed
the app. The project is `D:\Okow0714\khan-japanese-android` (outside this repo, keystore
included). `PLAY-STORE.md` has what version 3 ships and the three commands that rebuild it;
`tools/icon-maskable/make-seal.js` regenerates the round "any" seal and the monochrome icon and
fails if the seal's corners are opaque or the monochrome ink leaves the safe circle.

**The tab bar was reshaped the same day, at the owner's direction**: Practice and Dictionary
became ONE group tab, `nav.tools` "Үндсэн туслахууд" (his wording), whose sheet lists all six
tools, and the freed slot is Тохиргоо. So the five are Home, tools, Study Path, Dashboard,
Settings. **Settings is not a page**: `#tab-settings` presses the account panel's own Settings
button, and there are TWO of those -- `#account-settings-btn` returns early without a session
and `#account-settings-btn-anon` is the signed-out one -- so the tab picks by whether
`#auth-anon` is hidden. Pressing only the first shipped for ten minutes and did nothing signed
out, which is the state every probe runs in.
**There is no footer below 861px.** `.site-footer` is `display: none` there; what it carried is
the drawer's last row, `.nav-more` (label `nav.portfolio`, closed at rest, parked at the bottom
with `margin-top: auto`): the four About Me links, Data & licensing, Privacy and Terms. The
study-tools column is not repeated, because the drawer above that row already IS that list.
**Those two legal links have no other route on a phone**, so do not remove the row without
giving them one. The hub hid `.site-brand` and `.header-nav` outright, which on a phone meant
no logo to tap and so no drawer; below 861px `hub.css` puts the seal back top-left for that.
Desktop keeps its footer and is unchanged. `scratchpad/mobile/verify2.js` taps through all of it.

**The hub has a scene behind it** (2026-11-16): `images/hub/bg-day.jpg` by day and
`bg-night.jpg` at night, on a FIXED `body:has(.hub-main)::before` at z-index 0 in `hub.css`.
The day picture is a Canva design ("realistic" pair, design `DAHa_3Fs0Us`) with its ground raised
120px; **the night picture is generated FROM it**, a tone map rather than a second design, so the
pagoda, temple, mountain, torii and trees are the same shapes in the same places and switching theme
changes only the sky. The generator is `scratchpad/canva-bg/pair4.js` (brightness against the row's
sky decides how far a pixel goes from night sky to silhouette black; no thresholds, so no hard edges).
Two Canva-made night versions were tried first and rejected for being a different scene.
**Fixed, not a body background**: a body background anchors to the bottom of the DOCUMENT, which on a
phone hid the ground and left the top flat. The raised ground is what shows above the phone tab bar
(~94px of ground against the 64px bar at 390x844). On a phone the picture is anchored at 15% so the
pagoda is in view. `url()` cannot go through `light-dark()`, so the night rule is written for both
dark states. The K watermark stays at 0.16 / 0.2 so the scene shows through it.
**`.hub-tagline` and `.hub-sub` have their own colour now**: `--hub-soft` was solved against flat
paper and measured ~3:1 over the washed day sky on the real composited pixels.
`scratchpad/canva-bg/verify-hub.js` measures every line against the pixels under it in all four theme
states on desktop and phone, checks the ground above the tab bar, and clicks a seal. Two traps it hit:
a block-level child (the tagline inside the h1) widens the heading's range rect to the full row, so
the wordmark is measured by its own text node only; and the night ground has to be compared with the
BAR, since it is as dark as the night sky. A neon glow on the seals was tried and dropped at the
owner's direction.

**No kanji is used as a logo any more** (2026-11-16, at the owner's direction). Where a kanji stood
for a TOOL, the tool's own icon took its place: Kana Origins' three next cards (遊 音 讀 became
`#i-wordmatch` `#i-phonetics` `#i-reader`), the reader's rail seal (読 became `#i-reader`) and the
dashboard rows, whose kanji box now holds the `#t-*` icon that used to sit faded beside it. **The K
brand mark and the tool icons are the owner's own and stay as they are.** Every other kanji logo is
a hand-drawn mark in `icons/marks.svg`: 道 a road between hills (the hub's Study Path card), 時 an
hourglass and 心 a heart (Word Match's modes and its failed-run seal), 合 two fitted pieces and 皆 an
ensō (the result seal), 境 a shimenawa (About Me). `setPopSeal(id)` in `game.js` is the one place the
result seal is set, and `tests/word-match.spec.js` checks a flawless level really gets the ensō.
Kanji that are lesson CONTENT stay: the あい furigana sample, 相/想, the かな stage label.
**Two traps in an external SVG sprite**, both of which drew NOTHING and reported nothing: a `<style>`
inside the file does not reach the copies `<use>` draws (the strokes are presentation attributes
now), and a double hyphen inside an XML comment makes the whole file invalid.
**Kana Origins' next-card seals were 2.46:1 in dark**, white on an `--indigo` that lightens to
`#8fa6cf` (the kanji had the same fault); they take `#14223a` there now, 6.46:1.
`scratchpad/marks-verify.js` shoots each seal with and without its mark and fails if the two images
match, and measures the mark against its seal with translucent grounds blended -- the dashboard's
tint read 1.14:1 raw and 7.97:1 composited. Canva drew none of these: its AI allowance ran out and
the owner chose hand-drawn vectors over waiting (Canva Free's allowance resets at 00:00 UTC on the
1st of each month). The fuller drawn set -- settings, theme, language, account, and marks for the
tools -- is in the scratchpad as `marks-full-set.svg`, not shipped.

**Shared helpers are written once** (2026-11-15 code audit). `shared-utils.js` holds
`escapeHtml`, `formatTime`, `shuffleArray` and `stripFurigana`; it is loaded before
`auth-shared.js` on the six pages that use any of them (game, grammar, dashboard, dictionary,
phonetics, reading). Before it, `escapeHtml` existed as six private copies and the two
`shuffleArray`s had drifted: Word Match's shuffled in place, Grammar Connect's shuffled a copy.
The shared one is IN PLACE and returns the array. **A page script must not declare any of
those four names again** -- in a classic script a second function declaration silently
replaces the shared one for the whole page.
`music-player.js` is `createMusicPlayer()`, the looping track plus the four-step
`khanjp-volume` control, which used to be written out twice (inside `game-audio.js` and
inside `grammar.js`). `game-audio.js` is now only that player plus the two phrases that end
a level; the ten effects it carried for the pre-2026-10-21 board had no callers and are gone.
`particles.js` (was `game-particles.js`) is ONE `ParticleField` for both tools: Grammar Connect's
private copy, `GcParticleField`, differed only in a few default numbers, which are options now
(`lift`, `gravity`, `grain`) that its one burst call passes. The lightning bolt is gone.
"A section shown starts at the top of the page" is in `showEl` itself (`auth-shared.js`);
game.js, grammar.js and reading.js each used to wrap `window.showEl` to do it.
**`grammar.js`, `dictionary.js`, `phonetics.js`, `reading.js`, `origins.js` and
`about.js` are `type="module"`**, so their top-level names are NOT globals: a probe cannot
read `GrammarAudio` from `page.evaluate`, and a duplicate-name scan across files means
nothing for them. Only Word Match's scripts, `dashboard.js` and the shared files are classic.
The audit's scripts are in the scratchpad's `audit/`: `static.js` (unused strings),
`deadcss.js` (classes no class attribute or script uses -- **an id of the same name does not
count**, which is how `.phonetics-title-trigger` survived earlier audits), `unused.js`,
`smells.js` (same function name in two files, long functions, repeated blocks),
`runtime.js` (missing keys, declarations the browser drops, console noise on all 20 pages),
`prune-css.js` (brace-matching rule removal, not a regex) and `snapcmp.js`, which shot every
page on the previous commit and on the working tree in two themes at two sizes: 72 identical,
0 changed, 8 nondeterministic (Word Match and the hub, which the specs cover instead).
**`DEMO_MARKS_ON_LEVEL` is gone** (2026-11-16): it painted both mode marks on level 1 of every
tier for every visitor. A mark now shows only where one was earned.
**The bonus round never ended early, and reading the code is what found it.** The check counted
tiles already `gone`, but a matched bonus pair was marked `gone` inside a 260ms timeout, so after
the fourth pair it read three and the player waited out the clock on an empty board. Measured on
the two builds with the same script: 4,846ms after the last pair before, 340ms after. The state
is set at once now and only the class waits.
**A search that prints one line per match hides the arguments on the next line.**
`floatText(c.x, c.y, window.tf(...),` continues onto a second line carrying `true`, the flag for
the large between-hands text; grep showed the first line, the parameter looked unused, and it
was removed with its CSS rule for one commit. Read the whole call before deleting a parameter.
The long functions were split the same day: `onTile` into `playPick`/`playHit`/`playMiss`/
`bonusPick`, and in `reading.js` `showLevelSelect`, `startVoiceGate` and `startRecognition` into
named steps. `scratchpad/audit/verify3.js` drives the reader with a FAKE `SpeechRecognition`
(the only way to test it without a microphone): a wrong transcript, a low-confidence final, the
right word, `onend`, `no-speech` and `not-allowed`.

**Stroke order is KanjiVG, drawn by `stroke-draw.js`** (2026-11-29, previewed as an Artifact first).
The Dictionary's kanji cards: the glyph is a button that becomes a small 田字格 square drawing
itself as the word opens, and opens a larger drawing (replay, speed, stroke numbers) in the card.
Kana Origins: both kana of the picked tile in the theory desk, the look-alike sets and rules of
the writing guide, and the model on the practice pad.
**Data**: `tools/build-strokes.js <KanjiVG kanji folder>` (release r20260714, not vendored) writes
`strokes/k00-k31.json` (the dictionary's 1,549 kanji bucketed by code point % 32, fetched per word
and saved by the worker as used) and `kana-strokes.js` (92 kana, in `APP_SHELL` with
`stroke-draw.js`). 鱰 is the one dictionary kanji KanjiVG lacks. Five (噌 櫛 煉 這 飴) are drawn in a
KanjiVG variant with 1-2 more strokes than KANJIDIC2 counts; the drawer shows the drawing's own
count. **Licence**: those files hold KanjiVG data ONLY (paths, number positions, KanjiVG's component
names), so they are CC BY-SA 3.0 (LICENSE section 2, `credits.html`). The green Phonetics part is
matched at RUN TIME from `phonetics-kanji-index.js` against KanjiVG's names (`ALIASES` in
`stroke-draw.js` covers variant spellings) -- baking it into the stroke files would mix in
Kanjium-derived data and change their licence. 12 family members still match nothing and draw in
ink. The motion is script, so `stroke-draw.js` checks `prefers-reduced-motion` itself. The new UI
strings (`dict.stroke*`, `credits.kanjivgMeta`) are Claude's drafts, open to
the owner's rewrite. `tests/stroke-order.spec.js` checks the data against `kanji-index.js` and the
wall, and drives both pages.

**PAGES CAN BE CUSTOMISED: blocks move, fold, are removed and resize** (2026-12-16, built as a Dokkai Reader
trial at the owner's request, then rolled out site-wide at their word). `modules.js` (classic,
loaded before each page script) + `modules.css` (before each page CSS), both in `APP_SHELL`. Markup
opts in: `data-mod-host="name"` on a container, `data-mod="id"` on each child block, plus
`data-mod-can` (move fold hide), `data-mod-resize` (`w`/`h`/`wh`), `data-mod-w`/`-h` ranges,
`data-mod-scroll`, `data-mod-chip` (default / `above` / `over`), `data-mod-axes`, `data-mod-pane`
(a side panel's divider) and `data-mod-pane-edge`; the header of `modules.js` documents each.
Wired: reader (rail, level row, track volumes), dashboard (sections; the tool cards a nested host),
hub (no longer: since 2026-12-17 the home page is `desk.js`, its own simpler system, and loads no `modules.js`), dictionary (the aside's detail and recent, the aside's width),
Grammar Connect's board (sentence and cleared list), Word Match's board and side column, the
Phonetics tree (tree and member panel), Kana Origins' page template (four blocks, left and right, all
resizable, and the left column by its divider; while editing the columns lay out with one even gap,
since at rest the spacing is each block's own margin and a moved block landed flush on the next one's
controls). **Every page that shows the hint must have handles** -- Home and Origins shipped with move
only, under a hint promising resizing, and the owner's report was simply "i cant resize". While the
floating bar is up the body pads 96px, or the last block's corner handle sits under it unreachable.
`scratchpad/modcheck/mousedrag.js` drags every handle with a REAL mouse, no reduced motion.
**Left alone on purpose**: Study Path, Settings, the legal pages and About -- one text column each,
nothing to rearrange. Pages without their own toggle get a floating `.mod-fab` and a floating hint
bar; the fab is hidden while the page has no host on screen (`scan()` follows views as they appear).
**Hide became REMOVE** (2026-12-16, owner's request): the chip's ✕ takes the block off the page at once,
while editing too (it used to stay on screen dimmed), and the hint bar lists every removed block as a
"+ name" button that puts it back (`renderTray()`; focus moves to that button, and back to the block's
chip on restore). It is still `data-mod-can="hide"` and `state.hide` underneath, so saved layouts carry
over. `scratchpad/modcheck/remove.js` walks remove / put back / Done / reload / Reset on every page.
**The FIRST screens are customisable too** (2026-12-16, owner: "how about word match section etc?"):
the corner button showed on Word Match's, Phonetics', Grammar's and the dictionary's first screens with
nothing on them to arrange, because it counted hosts in hidden views; `fabState()` now shows it only
while a host is ON SCREEN. Blocks there: Word Match's heading, tier dial and level honeycomb (both
resize; `fitField()` steps aside for a sized field); Phonetics' gate heading and dial (the dial is
WRAPPED in `.phon-gate-dialwrap`, since `renderGateDial()` rewrites the dial's className) and the
board's field (width; `layoutField()` sizes the tiles to it); Grammar's heading, pyramid (wrapped in
`.gc-gate-wrap`, which hugs it; `renderDiffTabs()` measures the ROW unless the wrapper was sized, then
the wrapper, with no fold or 460 cap) and the band's levels and record card (move); the dictionary's
star dial (stars scale in `cqw`). Grammar's band ghosts are inert CLONES of blocks, so `modules.js`
skips `[inert]` children. Kana Origins' dial is one closed block and keeps no button. Probes:
`scratchpad/modcheck/entry.js`, `entry-play.js`, `gc-swap.js`, `axe-entry.js`, `site-entry.js`.
**A GRID OF SNAP POINTS** (2026-12-16, the owner: "smaller snap points ... empty space that cant be used
because it has no snappoints. Without full snappoint control, the modular control has not much use").
A host with `data-mod-grid="<columns>"` (24 on most, 12 for the dashboard's tool cards, 6 in Word Match's
side column) is, once arranged, a CSS grid of cells 10px apart with 22px rows: each block has a place and
a size in cells (`state.grid[host][id]` = `{x,y,w,h,uh}`), goes into ANY free cell including empty space,
and is sized a cell at a time; a block it lands on moves down (`settle()`) and comes back when the carried
block moves on (each drag step starts from the layout the drag began with). Untouched, the page keeps its
own layout: starting to edit MEASURES each block into cells (`measureGrid`, before the editing styles
add room for the controls), and nothing is stored until something changes. While editing, dots mark the
cells and a dashed slot shows where a carried block lands. **What is drawn is computed from what is
saved, never written back**: heights follow content exactly unless the visitor set one (`uh`), and
pushes caused by growth are for that drawing only -- writing them back made the page differ before and
after a reload. Three traps: the grid's `display: grid !important` outranks `[hidden]`/`.hidden`, so
it answers both (Phonetics' hidden gate came back over the tree); `contentHeight()` must un-stretch a
cell (`.is-mod-measure`) or it measures the cell and a block can be shrunk below what it holds; and a
self-sizing block cannot measure its HOST in a grid -- Phonetics' tree sized from the view's height grew
the rows that grew the view, so in a cell it is a square as wide as the cell (`layoutTree`). Controls
straddle a grid block's top edge on the LEFT (the next block's chip covered the corner handle at 10px), a
block holding blocks has them on its bottom edge. Grids are off below 861px. Not grids, on purpose: the
reader and Kana Origins (their blocks cross between hosts, which a grid does not take), the hub's seals
(fixed cells) and the dictionary's side panel. Outside a grid, resizing now goes in STEPS (quarters and
thirds of the row, 58px rows, a neighbour's size; Alt drags free), the picked-up block grows into a 1.04
lift over 160ms, and in its own host it swaps the moment it is carried onto another block. Probe:
`scratchpad/modcheck/grid-all.js` (move, resize, no overlap, reload identical, Reset stores nothing, on
seven screens). **The grid is the WHOLE first screen** (same day, the owner: "the entire hero screen divided into little snap points"): a host with `data-mod-screen` is widened, while it is a grid, to the window less 24px a side (`bleed()`; an ancestor that clips, `.game-main` and Grammar's `.gc-section`, gets `.mod-unclip` meanwhile), with 48 columns (cells ~30px, the row pitch) and rows down to the window's bottom; `="w"` widens only, for Grammar's top host, whose pyramid row is itself a screen host below it. On: wm-gate, wm-board, ph-gate, ph-tree, gc-select-top (w), gc-select, gc-board, dash. A host's children that are NOT blocks are PINS (`pinsIn()`, id `~n`): laid out as full-width cells as tall as they are, pushed like blocks, never picked up -- in a 22px auto row they overflowed it (the sign-in hint, Grammar's whole pyramid row); out-of-flow children are not pins (Grammar's absolute HUD row pushed the page 62px down as one). Starting to edit rounds a block's width UP to cells, or a heading wraps and pushes the page (the Phonetics dial jumped for that, pre-existing); a nested grid adds 2 spare rows, not 6. Probes `screen.js` (nothing moves on starting to edit, full width, Done restores) and `edge.js` (into the far margin and the bottom, reload). Phonetics' tree measures 645 at rest on a fresh load and 610 after a Reset: the 645 is the
tree's own first measure overshooting the window by 35px (the page scrolls), pre-existing.
Layout is saved per page in localStorage (`id@host` -> `{w,h}`, `@pane:<host>`), Reset clears it,
and every save fires a window `resize` so pages that MEASURE (Phonetics' field and tree, Grammar's
fold) re-measure. **Generic tokens are `--mod-*`**, falling back to style.css's names; pages whose
tokens live only on their `<main>` map them on `body:has(.<main>)`. Things learned: an inner host's
block must take the drag before its outer block (`e.__modTaken`); keyboard resizing steps from the
STORED size, because the reduced-motion 0.01ms transition leaves the drawn size a frame behind; a
handle's kind must follow a block moved to another host (`setKind` in `place()`); `.mod-size` sets
`display` and so answers `[hidden]`. Phonetics' `layoutTree` subtracted a fixed 14px that was 1px
short, so the tree grew a pixel per resize -- now padding + row gap, measured. The generic
`mod.*` strings are in `i18n-strings-shared.js`; ALL their Mongolian and the per-page `mod.*`
block names are Claude drafts. Probes: `scratchpad/modcheck/` (`site.js` compares every page at
rest against main, `siteplay.js` moves/resizes by keyboard on every host, checks overlap, axe and
reload, plus the reader suites). The phone layout is not done (owner: later).
**PARTS LEAVE THEIR STRIPS** (2026-12-21, the owner: "very limiting especially on word match and dokkai reader"; the design stays as pushed). Word Match: the toolbar (`wm-bar`: back, level name, sound) and the counters (`wm-stats`: one block per stat, clock and lives keep their ids and `hidden`) are hosts in the board's region `wm-board`, so any part goes onto the board grid, into the side column or the other strip. Dokkai Reader: the reading view's toolbar (`reader-top`), its bottom bar (`reader-bar`) and a new zone beside the passage (`reader-side`, `.reader-side-zone`, laid out only once it holds a block or while editing) join the rail's region. Two new attributes: `data-mod-within="<sel>"` keeps a block in hosts inside that selector (the reader's buttons never reach the level select), `data-mod-accept="<sel>"` makes a host take only matching blocks (the reader's strips refuse rail blocks). A region may now mix grid and plain hosts: `enterGrid()` / `leaveGrid()` in `onMove()`. Two faults found doing it: `bleed()` added to the margin it set while the host was hidden, so a reload drew the saved board ~700px off (it resets the margin and skips an undrawn host now); and `tutorial.js` decided whether a help button existed by the anchor's next sibling, so moving a part beside it made copies (it is keyed by `data-help-for` now). `mod.wm.back/level/sound` and `mod.rd.back/title/progress/tip` are Claude drafts. Probes: the scratchpad's `cross/wm.js`, `wm-real.js`, `rd.js`. **NO TWITCHING** (same day, the owner: crowded strips "start bugging and twitching"): a rearrangement moves blocks around a pointer that has not moved, which set off the next one. Three guards in `modules.js`: in a grid a block keeps its cell until the pointer is `CELL_HOLD` (0.8) of a cell away, except going to an edge cell, which the window's edge would stop it reaching (the 14 reversals per run `cross/twitch2.js` measured were all this); the host a block is in keeps it until the pointer is `STICKY_PX` past its edge, since a strip that grows or wraps moves its own edge; and after a strip rearrangement the next waits for `SETTLE_PX` of travel and `SETTLE_MS`, re-checking a pointer that stopped inside the wait. Probe: `cross/twitch2.js` (holds with a 3px jitter and slow edge crawls, counts A-B-A reversals; 14 per run before, 0 after); `modcheck/edge.js` caught the edge-cell case.

## Working conventions

- **CONTENT IS AUDITED AGAINST DICTIONARIES AND NEWS TEXT** (2026-12-23, the owner: "make a system to make
  sure of no such a hole"). Each tool has `tools/audit-<area>.js` (word-match, grammar, dictionary, reading,
  kanji) checking against JMdict (what Jisho and Takoboto show), KANJIDIC2, Mainichi frequency tags, Japanese
  Wikinews, Jisho's JLPT tags (the Tanos lists: no official JLPT lists exist since 2010) and kuromoji, each
  writing a worklist `.md`. **Word Match is enforced**: `tests/word-match-content.spec.js` fails on a tile that
  is new or changed since `tools/word-match-audit.json` was written, on any finding without a reason in
  `tools/word-match-decisions.json`, and on two tiles of one level with the same Mongolian answer. After
  editing `game-words.js`, rerun `tools/audit-word-match.js` (arguments in its header) and settle what it
  reports: fix the tile, or write why it stands. Never write a decision just to pass.
  **Round 2, same day, at the owner's word ("even the ones that i audited")**: every Word Match tile has an example now (258
  added, from the Tatoeba sentence JMdict attaches to that sense where one exists); the Kango tab is **563** pairs (34
  fixed for transitivity or for not being a word, 10 false pairs removed) and mnjp-data.js follows it (same 3,537
  count); 7 Dokkai passages were brought down to their label; 5 owner dictionary rows and 2 owner kanji meanings
  were corrected and the snapshot updated for those rows only; おまんこ and 犯る are gone (犯人 and 犯罪 keep 犯, now
  1,551 kanji with 駆). Agents' scripts: the scratchpad's aud/.

- **The owner asks for changes through `.vscode/edit-picker.html`** (2026-12-13, at their request).
  It opens in the browser whenever this folder is opened in VS Code (`.vscode/tasks.json`,
  `runOn: folderOpen`; VS Code asks once to allow automatic tasks; the task also prints a Ctrl+clickable `file:///` link to the picker in a terminal panel, since the browser opening alone left nothing to see when it did not happen). **One click, always** (2026-12-14, owner's request): a "Change request" button in VS Code's status bar, from a tiny local extension in `.vscode/picker-button/` (shown only in a folder that has the picker); `python .vscode/picker-button/build.py` zips it into a .vsix and installs it with `code --install-extension` -- rerun after editing it, then Reload Window. A request pasted from it starts
  `[CHANGE REQUEST — from the picker]` and gives Where (section › sub-section › sub-page ›
  interface › part, or "(everything in it)" / "The entire website"), Files, Kind of change,
  Applies to (theme · device · language), the request in the owner's words, and whether to preview
  first and whether to commit. **Act on exactly that scope.** Its site map (`SITE`, in
  `.vscode/picker/site.js`) is hand-written: **when a page, view or part is added, renamed or removed,
  update `SITE` in the same commit**, or the owner can no longer point at it. **The picker shows each part
  outlined on a picture of the real page** (2026-12-13): `.vscode/picker/make-shots.js` (site served on
  :8123) drives 68 screens, photographs them into `picker/shots/` and records each part's box in
  `picker/shots.js`; its `PARTS` table maps a `SITE` path to a screen and a selector, and it fails on a path
  `SITE` does not have. **Re-run it (or `make-shots.js <screen>`) when a layout or palette changes**, and
  add a `PARTS` row for a new part -- it prints every selector that found nothing; such a part shows its
  parent's picture, labelled as such.

- **THE OWNER'S AUDITED MONGOLIAN IS NOT TO BE CHANGED** (owner's rule, 2026-11-28: it was checked
  by a Mongolian writer). That is the copy the owner imported: 51 home page and Kana Origins strings
  (`95759f2`, `55d2e5e`, both in the strings files and inline in the HTML), the 401 kanji meanings of
  the revised pass (`d3a456a`) and the 73 hand-reviewed dictionary rows (`7dbecbb`,
  `tools/bridge-reviewed.json`). Not their wording, not their case, not their punctuation -- the one
  edit made before the rule, `72 бичвэр` recapitalised, was put back. `tests/owner-copy.spec.js`
  fails on any change against `tests/owner-copy.json`. If it fails, restore the owner's text; never
  edit the snapshot to pass. New copy from the owner means regenerating the snapshot from their
  commit (the generator is `scratchpad/owner-snapshot.js`). Drafts of Claude's own (`set.*`,
  `auth.mfa*`, the `draft: true` glosses, `tools/grammar-foundation.json`) are NOT covered and stay
  open to the owner's rewrite.
- **Standing authorization to `git commit` and `git push` to `main`.** No need to ask first —
  regular commits/pushes are pre-approved (changed 2026-09-01, was previously "ask every time").
  Still never force-push, rewrite history, or skip hooks without being asked explicitly for that.
- **Verify with a real browser, not self-reports.** `python -m http.server 8123` from the repo
  root, then Playwright against it. This has caught real bugs almost every round (a hex-tile
  tessellation gap, invisible tree spokes after a theme flip, a malformed CSS comment eating
  the rule after it, unstyled footers on five of six pages). Screenshot key states, don't just
  assert.
- **axe-core is in the test tooling** (2026-11-18): `npm install --no-save axe-core@4 playwright`,
  like Playwright, never committed. `scratchpad/a11y/axe-all.js` injects
  `node_modules/axe-core/axe.min.js` into every page (desktop light/dark, phone) and groups the
  WCAG 2.1 A/AA violations by rule. Its first run found what the hand audit had not reached:
  Kana Origins' phone section bar with four NAMELESS buttons (labels `display:none`), Phonetics'
  disc text drawn in the bare JLPT hue (1.74-3.86:1; now 55% hue toward the ink), the Origins
  eyebrow at 3.68:1 at night, and 136 controls whose `aria-label` did not contain the text they
  show (WCAG 2.5.3 -- voice control goes by what is on screen). **A spoken-only extra goes in an
  `.sr-only` span after the visible text, never in an `aria-label` that replaces it.** axe's
  "contrast needs review" list (text over images and gradients) is what the pixel checks cover.
  Upgrading Playwright through npm needs `npx playwright install chromium` after it.
- **Distrust your own test scripts too, not just the product.** Several "bugs" this project
  turned out to be my own script's fault — clicking the wrong element, checking
  `background-color` on an SVG that uses `stroke`, a fixed delay racing an animation,
  `element.screenshot()` clipping content that renders slightly outside that element's own box.
  When something looks broken, get a wider screenshot or re-measure before reporting it.
- **Design distinctiveness is judged structurally, not just by color.** Past feedback: giving
  each page a different accent hue on the same card-grid-plus-top-toolbar template still reads
  as "the same design" — real distinctiveness needs different *layout* too (e.g. Phonetics
  Family's sidebar nav vs. Reader's linear-list-plus-floating-bar vs. Word Match's unchanged
  top-toolbar-and-hex-board).
- **Show a preview before a large rebuild.** An Artifact mockup (comparison of options, or a
  before/after toggle) before touching real files has repeatedly caught direction problems
  early and is the expected step before a multi-page change, not an optional extra.
- **Never edit HTML or CSS structure with a regex.** Both failures on 2026-09-08 came from
  this. A non-greedy `<div class="settings-lang-row">.*?</div>` stopped at the *nested*
  `.lang-toggle` close and left the outer `</div>` behind, on eleven pages; the extra tag closed
  `.modal-card` early and every close after it landed one level too high, until `.container`
  closed before `<main>` — which cost the content its `z-index: 2` and left the fixed
  `.background-animation` swallowing every click on four pages. The same batch started another
  pattern *inside a comment*, leaving a dangling `/*` that ate the `.auth-btn` rule and the
  `.modal-label` I then "found missing" and wrote a false commit message about. Instead: replace
  an exact literal block, `assert` it was present, and for anything nested match balanced tags or
  parse. After any structural edit, check `main` is still inside `.container` on every page — one
  line in the browser, and it would have caught both instantly.
- **A "regression" is only proven by comparing two builds.** My hit-test blamed
  `.background-animation` on the pre-change stylesheet too, which nearly had me call the outage
  pre-existing. What settled it was `git worktree add --detach <old-commit>` served on a second
  port next to the current one: same page, one clicks and one does not. A check that fails
  identically before and after is not evidence.
- **Click things; do not just measure them.** `document.elementFromPoint` said the same thing on
  the working and broken builds. Playwright's real `.click()` timed out only on the broken one,
  and named the intercepting element in its error. Assert the *consequence* — the board opened,
  the tree expanded — not that a hit-test looked plausible.
- **Render images through the local server, never from `file://`.** A page opened as `file://` is a
  different origin from `http://localhost:8123`, so Chromium refuses the vendored webfonts with a CORS error
  and the text silently renders in a fallback face -- the screenshot still looks plausible. This shipped: the
  2026-09-13 share cards and Facebook cover set their Mongolian in a fallback, not IBM Plex Sans. Write the
  template inside the repo and `page.goto('http://localhost:8123/...')`, and assert the face actually loaded
  (`[...document.fonts].some(f => f.family.includes('IBM Plex Sans') && f.status === 'loaded')`) --
  `document.fonts.ready` resolves on failure too.
- **Windows/PowerShell path escaping breaks Node heredocs.** `cat > file.js << 'EOF'` via Bash
  on this machine has mangled backslash-heavy Windows paths (`C:\Users\...`) more than once.
  Prefer the `Write` tool for scratch Playwright scripts over shell heredocs.
- **Dead code is found by a script and then verified by hand, never the other way round.** The
  2026-10-31 audit lives in the scratchpad (`dead-files.js`, `dead-i18n.js`, `dead-js.js`,
  `dead-css.js`, `dead-supabase.js`) and every one of them over-reported badly on its first
  run: the i18n audit claimed 241 dead keys because Kana Origins stores keys as DATA
  (`title: 'origins.era1.title'`), invisible to call-site matching; after that it still called
  `game.tier.N5` dead, which is live via `window.t('game.tier.' + jlpt)` -- **and a hand-grep
  for the whole key agrees it is dead, because the whole key never appears anywhere**. The CSS
  audit's 72 included 18 assembled the same way (`'gc-band-' + band.hue`). So: a key or class
  built by concatenation needs the PREFIX grepped, not the name.
- **Deleting dead code is proved, not argued.** `scratchpad/snap.js` renders every page in both
  languages with `reducedMotion: 'reduce'` and `cmp.js` compares the sets byte for byte. Run it
  against two captures of the SAME build first: that self-test is what found Word Match and one
  hub render to be nondeterministic (randomised sparks, a shuffled deck), and without excluding
  those five views every later "nothing changed" would have been a lie. 45 of 50 views are
  stable; `tests/word-match.spec.js` covers the game instead.
- **Removing dead code reveals more dead code.** Deleting `trackLabel` orphaned
  `TRACK_LABEL_KEY`, which orphaned the `grammar.foundation` / `grammar.advanced` strings. Re-run
  the audits after a removal and keep going until they are quiet, or the next audit finds what
  this one created.
- **User-facing copy makes numeric claims that silently drift from the code.** A 2026-09-02
  audit of every description/stat against the actual constants and data files found six wrong:
  Word Match's hub card said "3 minutes" (clock is 240s), Phonetics' stat counted families and
  kanji *with* the repeats phonetics-data.js has across levels (775/2,429 vs. the real
  424/1,128) and promised "a dozen" per family (median is 2), the dictionary claimed "most
  words are confirmed by more than one source" (5.5% are) and an example sentence on every
  click (36% have one), the privacy policy's data list omitted `grammar_progress` entirely,
  and the dashboard advertised password/session management that has never existed. **Changing
  a mechanic means grepping the i18n files AND the inline HTML fallbacks for the old number** —
  each string lives in both places, and MN as well as EN.
  (Exception: every i18n page's `<main>` carries the Mongolian inline and the English only in the
  strings file -- see Search results above.)
  **Deleting a page means grepping the privacy policy too.** Freetime went on 2026-10-12 and
  `privacy.html` kept disclosing it until 2026-10-25 -- it still named YouTube as a recipient
  and Google as receiving an IP address, for a page that no longer existed. That is the one
  document where a stale claim is a real problem rather than a cosmetic one. And **grep the
  Mongolian name as well**: the MN string called it `Чөлөөт цаг`, so a repo-wide search for
  "Freetime" found two files and missed the translation sitting in the third.
  **Content totals are the exception that is now enforced:** how many levels/texts each tool has is
  written once, in `progress-shared.js`, which the dashboard, home page and the score SQL (via
  `get_dashboard_stats`'s arguments) all read, and `tests/progress-totals.spec.js` fails CI if it
  disagrees with the data files or the "0 / N" placeholders. They had drifted twice before that
  (Word Match shown as 50 levels long after it had 60; Dokkai scored out of 60 texts after it had 72). Where a claim is measurable, measure
  it with `node -e` against the data file rather than trusting the existing wording.
