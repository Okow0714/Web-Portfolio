---
paths:
  - "modules.js"
  - "modules.css"
  - "desk.js"
  - "desk.css"
---

# Customisable pages: rules in force

History: grep `.claude/archive/CLAUDE-history.md` for "CUSTOMISED", "SNAP POINTS", "TWITCHING", "DESK".

- `modules.js` (classic, loaded before each page script) + `modules.css`. Attributes documented in the
  file header: `data-mod-host`, `data-mod`, `data-mod-can`, `data-mod-resize`, `data-mod-grid`,
  `data-mod-screen`, `data-mod-within`, `data-mod-accept`, `data-mod-pane`, ….
- Every page showing the hint must have real handles. Remove (✕) takes a block off at once; the hint bar
  lists removed blocks to put back (`state.hide`).
- Grids: what is drawn is computed from what is saved, never written back; untouched pages keep their
  own layout; a grid's `display` answers `[hidden]`/`.hidden`; `[inert]` children are skipped. Grids
  are off below 861px. The phone layout is not done (the owner: later).
- No twitching: `CELL_HOLD`, `STICKY_PX`, `SETTLE_PX` / `SETTLE_MS`. Probe `scratchpad/modcheck/` and `cross/`.
- Every save fires a window `resize` so measuring pages re-measure.
- The home page is `desk.js` (its own system, no `modules.js`): blocks 1–4 columns × 1–3 square units,
  saved in `khanjp-desk`; drag listens on the window. Probe `scratchpad/desk/play.js`.
- Generic `mod.*` Mongolian and the block names are Claude drafts.
