# Web-Portfolio: Khan Japanese

Japanese-learning tools for Mongolian speakers, plus the owner's "About Me" page. Brand: **Khan
Japanese** (the owner's real name only as a factual credit: photo alt text, the privacy policy).
Static site: plain HTML/CSS/JS, no bundler, no build step, no `package.json`. Supabase (Postgres +
Auth), GitHub Pages, git on `main`.

**This file holds only the rules in force.** Why each rule exists, the measurements behind it and
every past decision are in `.claude/archive/CLAUDE-history.md` (the full notes up to 2026-12-25,
verbatim). **Grep the archive before re-deciding anything** or before changing a part with a long
history (search the page, class or file name). Per-tool rules live in `.claude/rules/*.md` and load
when that tool's files are opened. The visual design is specified in `.claude/rules/design.md` and
measured by `node tools/check-design.js`.

## How to work here

- **Building from a design artifact: list every part first** (colours, layout/frame, type, shading,
  motion), mark each build / skip-with-reason, show the owner the list, then build. Afterwards put
  the site beside the artifact, screen by screen. Never silently take a subset. Where the artifact
  conflicts with an earlier request of the owner's, ask.
- **Preview before a large rebuild** (an artifact with before/after), and say "created" or
  "updated" for artifacts, never "published".
- **Verify in a real browser.** `python -m http.server 8123`, Playwright from
  `node_modules/playwright` (`npm install --no-save playwright axe-core@4`, never committed). Click
  things and assert the consequence; screenshot key states. A regression is proved only by two
  builds side by side (`git worktree add --detach <old>` on a second port). Distrust your own probes.
  Render images through the server, never `file://` (fonts fail CORS silently).
- **Tests:** `node tests/run-all.js` (22 specs) before a commit. Skill `verify` before a commit of code.
- **Measure, don't review**: contrast against the real composited pixels, numeric copy claims against
  the data files with `node -e`, in all FOUR theme states (light, dark, follow-the-device, and
  Darker on each).
- **Never edit HTML/CSS structure with a regex.** Replace an exact literal block and assert it was
  found; keep each file's line endings (pages are CRLF, `_chrome.html` LF). After a structural edit
  check `main` is still inside `.container` on every page.
- **Git:** standing authorization to commit and push to `main` (the auto-mode classifier may still
  ask the owner; run the push last in a turn). Never force-push, rewrite history or skip hooks.
  End commits with the Co-Authored-By line given by the harness.
- **Stop only processes you started.** Windows: write scratch scripts with the Write tool, not heredocs.
- **Dead code is found by script and verified by hand**; a key or class built by concatenation needs
  its prefix grepped. Removing code reveals more; re-run the audits.
- **Change requests come from `.vscode/edit-picker.html`** (`[CHANGE REQUEST — from the picker]`):
  act on exactly that scope. When a page, view or part is added, renamed or removed, update `SITE` in
  `.vscode/picker/site.js` in the same commit, and `PARTS` in `make-shots.js` (rerun it when a layout
  or palette changes).

## Mongolian copy

- **Every i18n page is Mongolian first**: `<html lang="mn" data-default-lang="mn">`, Mongolian inline
  in the HTML (the whole body), English only in the page's `*-i18n-strings.js`. `tests/inline-mongolian.spec.js`
  fails when inline text differs from its key's Mongolian: change a string, change the page.
- **The owner's audited Mongolian is never changed**, not even case or punctuation
  (`tests/owner-copy.spec.js` against `tests/owner-copy.json`; never edit the snapshot to pass).
- New Mongolian written by Claude is a **draft**, open to the owner's rewrite; say so when adding it.
  It must read as Mongolian, not translated English. No "үнэгүй" in promotional copy.
- `<title>` and `og:*` are Mongolian (share previews are raw HTML). `about.html` is English-only and `noindex`.
- `i18n.js` also translates `data-i18n-aria` / `data-i18n-title`. **A language switch relabels in
  place; it never rebuilds** a view: each tool's `sitelangchange` handler relabels what is on screen
(state survives, nothing replays; `setSiteLang` calls `settleNew()`). A spoken-only extra goes in an
  `.sr-only` span after the visible text, never an `aria-label` that replaces it (WCAG 2.5.3).
- The language key is `site-lang`; other prefs use `khanjp-*`.

## Pages

| Page | What it is |
|---|---|
| `index.html` | Home. Desktop: a DESK (`desk.js`/`desk.css`, `#desk`, saved in `khanjp-desk`) of tool blocks and info blocks. Phone: a launcher. `hub.css`. A new visitor is sent to `path.html?start` (see First visit). |
| `origins.html` | Kana Origins: three scripts → a character grid (46 kana or all 1,550 kanji, with search and four orders) → a page per letter → a page per origin kanji. `origins.js` draws everything into `#op`. Rule file: `origins.md`. |
| `game.html` | Word Match, a hexagonal memory game, N5–N1. Rule file: `word-match.md`. |
| `phonetics.html` | Phonetics Family: one surface, four views (gate dial → board → tree → round). Loads `phonetics-quiz-data.js`, not `phonetics-data.js`. Rule file: `phonetics.md`. |
| `grammar.html` | Grammar Connect: pyramid of four bands → ten levels per band → sentence-swap drill. Rule file: `grammar.md`. |
| `reading.html` | Dokkai Reader: three stage pentagons (N5–N4, N3–N2, N1) → twelve level pentagons → texts → speech-recognition reader. 108 texts. Rule file: `reading.md`. |
| `dictionary.html` | Dictionary: section dial (three rhombuses) → MN⇄JP (`mnjp-data.js`), Kango⇄Wago (`dictionary-data.js`, lazy), Grammar (`grammar-index.js`, lazy). `?q=` searches. Rule file: `dictionary.md`. |
| `dashboard.html` | Signed-in progress page (`dashboard.css`, the brand's gold and wine). No nav tab; reached from the account panel. |
| `settings.html` | Settings, three tabs; also opened as a pop-up on every page (`settings-popup.js`). Built from `tools/settings-page/settings.template.html` by `node tools/settings-page/make-settings.js`, then `node build-chrome.js`. |
| `path.html`, `path-kana.html`, `path-n5…n1.html` | Study Path: a static confidence curve and six stage pages. **For new visitors only**: never link it from the home page or the chrome again. |
| `about.html` | English "About Me" page; own `about.css`, no shared chrome, no `style.css`. |
| `credits.html`, `privacy.html`, `terms.html` | Legal (`legal.css`). Every footer's "Data & licensing" goes to `credits.html`. |
| `reset-password.html` | Standalone. |

## First visit

`welcome.js` + `welcome.css`: a new visitor to the home page goes to `path.html?start` (pick a look,
then a stage; the home page then opens for that level, `khanjp-stage` 0–5). Who is new is decided in
`display-prefs.js` (`khanjp-welcome`). **A test with a fresh context that opens `index.html` must set
`khanjp-welcome` to `done`.** On a tool page, after four quiet seconds a card offers the other tools.
Test: `tests/welcome.spec.js`.

## Shared chrome

- **The masthead, account panel, auth modal and footer are written once in `_chrome.html`** and copied
  into every chrome page between `<!-- chrome:header -->` / `<!-- chrome:footer -->` markers by
  `node build-chrome.js`. Edit `_chrome.html` and rerun; edits inside a page are overwritten. The
  script sets `nav-current` (match `href="page" class="nav-trigger nav-tool"`, keep that attribute
  order) and the phone tab bar's current tab.
- **Six tool tabs, four rules**: the bar is the open tool's colour, closed tabs have no fill and a pale
  label; the open tab is the page's own ground (`--tab-ground`, declared at the end of each tool's
  CSS) with the tool colour as ink; 64px header, nothing changes size on hover/open, only colours; six
  equal grid slots, icon above the name below 1360px (mn) / 1200px (en), icons only below 1000px.
  Checker: `scratchpad/menu/check.js`.
- **Each tool's colour (its "seal") lives in THREE places that must agree**: the home page block, the
  tool page's `--header-bg` (plus a `html[data-contrast="darker"]` copy), and the tab rule in
  `style.css`. The Integrated UI design's six (2026-12-25): origins `#026e89`, game `#5d53ae`, phonetics `#067650`,
  grammar `#a43d29`, reading `#954074`, dictionary `#242e40` (also in `tools/design-tokens.json`). No bar
  darkens at night.
- **The brand mark never takes a per-page colour**: `--brand-gold`, `--brand-gold-dark`,
  `--brand-gold-tint`, `--brand-ink` on `:root`. `about.css` keeps its own copy.
- Desktop controls: language is a postage stamp (the flag shows the language the page is IN), theme is
  a seal imprint (inline SVG), account is a gold bookmark. Phone: a drawer (below 861px) and a bottom
  tab bar (`.tabbar`, body-level, hidden while a modal/panel/drawer is open). `--tabbar-h` exists only
  below 861px; a new bottom-fixed element needs `var(--tabbar-h, 0px)`.
- **A phone held sideways** is `(max-width: 960px) and (max-height: 500px) and (orientation: landscape)`
  (~290px between masthead and tab bar at 844x390): the frame's row is one line (`frame.css`), Phonetics'
  gate is its list (and `gateStill()`), Word Match's dial is 290px, the welcome cards shrink. A new
  screen is checked at 844x390 as well as 320/390 upright. `theme-color` follows the masthead (`_chrome.html`).
- **No footer below 861px**: its links are the drawer's last row (`.nav-more`). The legal links have no
  other route on a phone.
- **Account IDs are load-bearing** (`auth-shared.js`): `#account-menu`, `#account-menu-trigger`,
  `#account-menu-scrim`, `#account-menu-panel`, `#auth-anon`, `#auth-authed` (both inside the panel),
  `#auth-login-btn`, `#auth-logout-btn`, `#auth-user-email`, `#account-settings-btn[-anon]`,
  `#auth-modal`. The closed panel is `visibility: hidden`. `about.html` mirrors the contract with its
  own markup.
- The loading screen (`.khanjp-loader`) waits 0.6s before showing; it is in `.container`.
- **Stacking**: `.container` and `.site-footer` are both `z-index: 2`; a fixed overlay inside a page
  wrapper can be sealed under the footer. Check with `elementFromPoint` and a real click.
- `#auth-modal` is z-index 2010 so it wins over a tool's result pop-up.
- Modals: `.modal-overlay` scrolls, `.modal-card` is `margin: auto` (a tall card starts at the top).

## Design (full spec: `.claude/rules/design.md`)

- Each page has its OWN palette and token names (`--card`, `--panel`, `--bg-surface`, `--surface`…);
  anything theming itself against an arbitrary page needs an explicit map (`tutorial.js`'s `THEME_MAP`).
  Tokens sit on `body:has(.<main-class>)` AND the wrapper (full-bleed pattern); a page's ground is
  painted on `body` only.
- **The colours come from the design**: `palette.css` is GENERATED by `node tools/build-palette.js` from
  `tools/design-tokens.json` (the artifact's 12-step scale per tool) onto each page's own token names,
  plus generic `--k-*` roles. Never edit it by hand; change the tokens or the map, rerun, then
  `node tools/check-design.js` (must stay 60/60) and `node tools/check-colours.js` (every painted colour
  is the tool's own: must find 0; level badges are `--k-lv5..1`, shades of that hue). Linked after each page's CSS, before `depth.css`.
- **The frame** (`frame.js` + `frame.css`, on the six tools): a title row (tool name, the visible
  view's heading copied, stage chip, progress meter, `?` that presses the tour button) and the opening
  screens on one raised panel. A heading inside a button hands its button to the row; an `.sr-only`
  heading hides the row (Origins' letter pages). The tools' own menus, shapes and motion are untouched.
  **A tool's main is not painted until the row is in** (`frame.css`, a 4s fail-safe): `frame.js` runs after
  the data files, and painting before it cut each tool's own entrance and replayed it. The masthead's
  `.site-brand` has a fixed width per language so the tabs never move when the fonts swap in, and `html` keeps
  `scrollbar-gutter: stable` so they never move as a scrollbar comes and goes between pages. Every chrome page's
  head holds its first frame for the whole masthead (`<link rel="expect" href="#masthead-end" blocking="render">`,
  the marker is in `_chrome.html`) and preloads the masthead's four font files: without them a page change
  drew half the tabs, stretched to the right, or the fallback font, then redrew. `i18n-strings-shared.js` and
  `i18n.js` load from that marker in `_chrome.html` (not from each page's foot), so the first frame is already in
  the visitor's language (`tests/masthead.spec.js`).
- **Corners are square** (the design has none); only true circles keep `50%`. Glass-sphere keeps its own radii.
- **Both themes everywhere** via `light-dark()`; `display-prefs.js` sets `data-theme` before first
  paint. **`light-dark()` takes colours only**: never a gradient, `url()`, opacity or a whole
  `box-shadow` (invalid at computed-value time → `none` in both themes). **Darker is a third axis**
  (`html[data-contrast="darker"]`), outranking a page's `light-dark()` pair: restate whole pairs there.
- A value resolved in JS and written inline is a snapshot: re-theme on `themechange`.
- `var(--x, fallback)` fails silently when `--x` is undeclared: grep for the declaration.
- **Type**: headings Literata (`--font-display`), the Latin wordmark only Fraunces (`--font-brand`, no
  Cyrillic). Eight sizes `--fs-12 14 16 18 21 26 32 40`, page titles `--fs-title`; no raw sizes, no
  `clamp()`, nothing under 12px. Fonts are vendored in `fonts/`; no CDN.
- **Shading** (`depth.css`, linked after `palette.css` and before `glass.css`): `--e1/--e2/--e3`,
  bevelled primary buttons, sunken fields, in each tool's dark hue by day, black at night. Clipped
  shapes are shaded by a filter on their wrapper.
- **Two looks**: Bento-box (default) and Glass-sphere (`glass.css`, `html[data-look="glass"]`,
  `khanjp-look`). Glass rules are `:where(html[data-look="glass"] <scope>) <el>` so states still win.
- **Motion**: `--dur-1/2/3` (.12/.22/.42s). A view arriving FADES (opacity only); pieces may rise 6px
  (`khanjpRiseSm`). **Every entrance has its exit**, every scripted motion its reverse
  (`transition-behavior: allow-discrete` on `display`; no `both` fill on view fades; a leaving view goes
  `position: absolute`, and `frame.js` pins it to its last box and holds its layout until the fade
  ends: a new view class goes in its `VIEWS`, and no id-weighted `position` may outrank the view's
  `.hidden` rule). Content a script replaces uses `ghostSwap()`. A re-render is not an arrival.
  **Never a transform or filter on an ancestor of a fixed element.** Reduced motion is cut sitewide
  in `style.css`; script motion checks it itself.
- **Every view that sets `display` must also answer `[hidden]`/`.hidden`.**
- **Nothing is shown that was not asked for**: an empty detail panel with a prompt is correct.
- No kanji is used as a logo; tool icons are the owner's; other marks are in `icons/marks.svg`.
- Don't reintroduce a shared template between tools: each tool's layout stays distinct.

## Accounts, data, privacy

- `supabase-config.js` holds the public key; access is RLS. `vendor/supabase.min.js` is vendored
  (pinned 2.115.0); `auth-shared.js` falls back to a stub, so the tools work without an account.
- **Every `create function` needs `revoke execute ... from public, anon`**; SECURITY DEFINER functions
  check `auth.uid()` themselves. Never point a policy at an `auth.*` table the role cannot read
  (migration 014). `profiles` must never hold personal data.
- Settings follow the account (`user_settings`); progress per tool in its own table; Kana Origins'
  progress merges both ways and never subtracts.
- Sign-in providers are `OAUTH_PROVIDERS` in `supabase-config.js` (`['google']`); adding one means
  naming it in `privacy.html` in the same commit. Two-step verification is Supabase TOTP.
- **Deleting a feature or page means grepping `privacy.html`** (English AND Mongolian names).
- `error-report.js` is loaded second in `<head>` on every page (after `display-prefs.js`); its payload
  has no user id and no IP (`tests/error-report.spec.js` pins the keys).
- **No music anywhere**; sound effects stay. Volumes are per tool in `audio-prefs.js` (`KhanAudio`).
- Content totals live once in `progress-shared.js` (`tests/progress-totals.spec.js`).

## Service worker

`sw.js` keeps whole releases keyed by the deploy's `Last-Modified` (stamps within 20s are one
release; never compare stamps with `===`). **A new page, CSS or JS file goes in `APP_SHELL`.** The
worker does nothing on localhost; `tests/release.spec.js` serves on 127.0.0.2. Rule file: `sw.md`.

## Customisable pages

`modules.js` + `modules.css`: blocks move, fold, are removed and resize, opted in by
`data-mod-host` / `data-mod` attributes (documented in the file's header). Saved per page in
localStorage. Rule file: `modules.md`.

## Content and licensing

- **Large data files: never `Read` whole**; query with `grep`/`node -e`, round-trip with
  `JSON.parse` / `JSON.stringify(data, null, 4)`: `phonetics-data.js` (~2.8MB), `game-words.js`
  (~1.4MB), `mnjp-data.js` (~1.4MB), `reading-texts.js` (~1.1MB), `mnjp-senses.js` (~550KB),
  `grammar-index.js`, `dictionary-data.js`, `kanji-index.js`, `phonetics-quiz-data.js`.
- Generated files and their builders: `phonetics-quiz-data.js` ← `tools/build-phonetics-quiz.js`;
  `kanji-index.js` ← `tools/build-kanji-index.js` (KANJIDIC2); `grammar-index.js` ←
  `tools/build-grammar-index.js`; `verb-index.js`, `mnjp-senses.js`, `reading-alts.js` (JMdict);
  `strokes/*`, `kana-strokes.js` (KanjiVG). `phonetics-kanji-index.js` must be regenerated when
  `phonetics-data.js` changes membership.
- Kept though loaded by no page: `phonetics-data.js` (build input) and `mnjp-reviewed-data.js` (the
  owner's review marks, including rejections that exist nowhere else).
- **Content is audited against dictionaries and news text**: `tools/audit-<area>.js`. Word Match is
  enforced by `tests/word-match-content.spec.js`: after editing `game-words.js`, rerun
  `tools/audit-word-match.js` and settle each finding (fix it or write why it stands in
  `tools/word-match-decisions.json`; never write a decision just to pass).
- **Licensing**: code MIT; Kanjium-, KANJIDIC2-, JMdict- and KanjiVG-derived files are CC BY-SA (LICENSE
  section 2 lists them). Adding such data to another file moves that file into CC BY-SA. Every source
  and photo is credited on `credits.html`. `tools/*-manual.json` and the `draft: true` worklists are
  build-time provenance.
