---
paths:
  - "dictionary.html"
  - "dictionary.css"
  - "dictionary.js"
  - "dictionary-crosslink.js"
  - "mnjp-data.js"
  - "mnjp-senses.js"
  - "verb-forms.js"
  - "verb-index.js"
  - "kanji-index.js"
  - "grammar-index.js"
  - "tools/build-*.js"
---

# Dictionary: rules in force

History: grep `.claude/archive/CLAUDE-history.md` for "dictionary", "kanji breakdown", "verb", "senses".

- Opens on a section dial of three RHOMBUSES (class names still say `dict-star`; the shape is the face's
  mask; `scratchpad/menu/anim/rhombus.js` checks labels stay inside). `?q=` and `#mnjp` / `#wakan` /
  `#grammar` skip the dial; a tab switch writes the hash; "← Бүх хэсэг" runs the burst backwards.
- **Empty at rest**: nothing listed until a search or a filter (a filter counts as asking). A picked
  row opens in the panel beside the list (`aria-current`); the panel has three states (hidden / prompt /
  word). **On a phone (to 900px) a picked word or grammar point is a page of its own** (`enterWordView`, 2026-12-27):
  the list steps aside, the search is pinned under the masthead (frame.css), a history entry makes the phone's Back
  return to the list at the picked row (its own back button and typing do too); with nothing picked no panel is drawn
  under the list. Recent shows only at rest and only when it holds something. `scratchpad/mob/dict-word.js` checks it.
- The rows re-render on every keystroke: no entrance animation on them.
- Kanji cards come from `kanji-index.js` (KANJIDIC2, CC BY-SA). KANJIDIC2's `jlpt` field is NOT used.
  873 Mongolian glosses are drafts (`tools/kanji-gloss-manual.json`, `draft: true`, worklist in
  `tools/kanji-gloss-todo.md`). Check a new gloss against the existing set.
- Verb forms: `verb-forms.js` rules + `verb-index.js` classes; `tools/check-verb-forms.js` compares with
  JMdictDB, UniMorph and IPADIC (`KNOWN`, `DECIDED`). Tests: `tests/verb-forms.spec.js`.
- All meanings: `mnjp-senses.js` from `tools/mnjp-senses-mn.txt` (Claude's draft Mongolian) via
  `tools/build-mnjp-senses.js`. A comma splits terms: never inside a phrase. Tests: `tests/mnjp-senses.spec.js`.
- Grammar tab: 264 points; `tools/grammar-foundation.json` (46 hand-written, drafts),
  `tools/grammar-extra.json` (filings and rejections with reasons), `tools/grammar-jlpt.json` (levels;
  3 points show no chip on purpose). A sentence needs two search strings (written form and readings).
- Stroke order is KanjiVG (`stroke-draw.js`, `strokes/`), CC BY-SA 3.0; the Phonetics part is matched at
  run time to keep the licences apart.
