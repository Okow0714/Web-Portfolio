---
paths:
  - "*.css"
  - "*.html"
  - "_chrome.html"
  - "tools/design-tokens.json"
  - "tools/check-design.js"
---

# The design system: what the site must look like

The source is the owner-approved **Integrated UI** design artifact (slug
`ce25e73d-3533-4aee-aba1-08cb020f9839`, version `1798122362-b0c1`, files `project/Main.dc.html`,
`System.dc.html`, `Rules.dc.html`). Its values are copied into **`tools/design-tokens.json`**, and
**`node tools/check-design.js [port]`** measures the live pages against them (CIEDE2000; under 3 is a
match). Use the measurement, not memory, to say whether the site matches.

## Status of each part (update this table in the same commit as the change)

| Part of the artifact | On the site | Where |
|---|---|---|
| Tool tabs: four rules | built 2026-12-24 | `style.css` tabs block, `--tab-ground` per page |
| Shading: e1/e2/e3, bevel, press, sunken fields, header control shadows | built 2026-12-25 | `depth.css` |
| Lift on hover for tiles that open something, row tint, theme cross-fade | built 2026-12-25 | `depth.css`, `display-prefs.js` |
| **Colours: a 12-step palette per tool, day and night** | **NOT built**: each page still has its older palette (check-design: 22 of 60 roles match) | `tools/design-tokens.json` |
| Bars grow from the left on arrival, pieces rise in one 24ms wave on every screen | partly: some pages | |
| Screen frame: eyebrow + title, level chip, progress meter, `?` button; main panel + 360px side panel | **NOT built, waiting for the owner**: it would replace the tools' own level-select layouts, which the owner asked to keep | |
| Body type IBM Plex Sans | NOT built (the site's body face stays) | |
| Seal colours | the site keeps its own six (measured for header contrast); the artifact's differ slightly, reading's most (`#954074` vs `#6b1f52`) | open question for the owner |

## The palette (when ported)

Each tool has a 12-step scale in its own hue, for day and night (`steps` in the tokens file). The roles:
ground = step 1; surface = step 0 by day, 2 at night; raised = 0 / 3; field = 0 / 1; chip = 3;
chip hover = 4; separator = 5; control border = 7; soft text = 10; ink = 11; seal = day step 8,
seal hover = day step 9. The home page, Settings and Dashboard use the `brand` scale (wine).
Porting means mapping these roles onto each page's OWN token names (see `tutorial.js`'s
`THEME_MAP`), restating the Darker block, then measuring every text against its composited ground in
all four theme states. Retake `images/hub/*` and the picker shots after.

## Elevation (built)

Light from above left. A shadow is n layers, layer i at y = 2^i: `(y/2)px ypx ypx`, in the tool's
`shadow` hue by day and black at night.
- e1 resting panel: 3 layers, alpha .10 day / .30 night (+ `inset 0 1px 0 rgba(255,255,255,.06)` at night)
- e2 raised piece: top highlight + 4 layers, .085 / .28
- e3 under the pointer, dialogs: top highlight + 5 layers, .07 / .26
- top highlight `inset 0 1px 0 rgba(255,255,255,.2 day / .1 night)`
- primary button: highlight, `inset 0 -1px 0 <hover step>`, 3 layers; hover → seal hover; active
  `translateY(1px)` + `inset 1px 2px 4px rgba(0,0,0,.22–.3)`
- second button: surface fill, 1px control border; hover → chip hover
- field: `inset 1px 2px 3px` shadow hue at .12 / .5
- header objects: `drop-shadow(1px 2px 1.5px rgba(0,0,0,.28))`; brand mark `inset 0 1px 0 #f6dca6, inset 0 -1px 0 #c99a45`

## Motion

d1 .12s, d2 .22s, d3 .42s, ease `cubic-bezier(.2,.7,.3,1)`. A screen arriving fades (opacity only);
its pieces rise 6px, 24ms apart. Tiles that open something lift 2px to e3 and settle on press;
nothing that cannot be pressed moves. Buttons darken and press in. Rows tint. Bars grow from their
start (`scaleX` from 0, d3, staggered). Tabs fade their colours over d2. The bookmark grows on hover;
header controls lift 1px. A theme switch cross-fades surfaces over d2. All of it off under reduced motion.
The site's own rules still apply on top: every entrance has its exit, no transform on an ancestor of
a fixed element, views fade by opacity only.

## Process (this file exists because parts were silently skipped)

Before building any part of a design: list its parts here as build/skip, show the owner, build, run
`tools/check-design.js`, and compare screenshots of the site with the artifact screen by screen.
