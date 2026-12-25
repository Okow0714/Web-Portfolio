---
paths:
  - "origins.html"
  - "origins.css"
  - "origins.js"
  - "kanji-themes.js"
---

# Kana Origins: rules in force

History: grep `.claude/archive/CLAUDE-history.md` for "KANA ORIGINS".

- Four screens drawn by `origins.js` into `#op`: the three scripts; a script's grid; a letter's page
  (four blocks in one `data-mod-host` grid: letter with prev/next, its kanji of origin, the sound,
  the KanjiVG writing pad); an origin kanji's page (path to the letter, nine-era rail).
- Hashes: `#h` grid, `#h-12` letter (kana: row × 11 + column; kanji: index into `KFLAT`), `#h-12-a`
  katakana-source page, `#k-3-k` a kanji's page. Old `#practice-x` / `#theory-x` / `#history-x` still land.
- The kanji grid holds all 1,550 kanji of `kanji-index.js`, numbered in school-grade order (keeps
  links stable), shown in the chosen order: Relevance, Category (15 themes in `kanji-themes.js`, every
  kanji filed exactly once), Efficiency, Phonetics. Saved in `khanjp-origins-ksort`. Typing redraws
  `#ko-kbody` only. Search goes through `kanaOfTyped` + `kanaKey` in `shared-utils.js`.
- `KANA_ROWS` is the printed table; `tests/stroke-order.spec.js` reads it by regex: keep its name and shape.
- Script colours: hiragana teal (`--hira`, the seal), katakana the scale's deep step (`--kata`, day step 9), kanji ink: all three from the tool's own scale (2026-12-25). **Nothing on the
  page is orange.** The open script colours the page (`--sc`).
- No statistics on the page (removed at the owner's request). The typing drill is gone from the page
  but `khanjp-origins-typing` still syncs.
- Progress syncs with the account (migration 015): merge both ways, never subtract; typing points are
  per device and summed; a reset stamps `reset_at`.
- Every screen fades out before the next (`move()` / `leave()`); a language switch redraws with `stay`.
- `window.siteLang` is a function. `<main>`'s blocks carry the phone gutter.
- Count a grid's children before its columns.
- New `origins.*` / `mod.or.*` Mongolian is Claude's draft.
