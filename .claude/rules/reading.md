---
paths:
  - "reading.html"
  - "reading.css"
  - "reading.js"
  - "reading-texts.js"
  - "reading-alts.js"
  - "tools/build-reading-alts.js"
---

# Dokkai Reader: rules in force

History: grep `.claude/archive/CLAUDE-history.md` for "Dokkai" and "READER".

- **Three stages, 12 levels of 3 texts, 108 texts** (2026-12-26, the owner): `n5n4` Basic (Суурь), `n3n2`
  Intermediate (Ахисан), `n1` Advanced (Дээд). No text is in two stages. Text ids are `<stage>-l<level>-<n>`;
  `reading_progress.track` holds the stage (migration 016; the old tracks started fresh, the owner's choice).
  Inside a stage the texts run by label, then by a score (mean JLPT level of their words + sentence length).
- **New passages are written, then proved**: kuromoji splits them (fix its misreadings and counters by hand:
  米 こめ, 一人一人 ひとりひとり, 一冊 いっさつ), every content word is glossed in context (a gloss reused
  from another text must fit THIS sentence), then `tools/audit-reading.js` (JMdict, Mainichi bands, the
  site's Mongolian dictionary, level fit: an N1 text needs 10% N2/N1 words) and the phrasing against news
  and encyclopedia text plus JMdict's set phrases; a figure a text states (900万戸, 六割) is checked at its
  source. The 47 texts written on 2026-12-26 and their Mongolian glosses are Claude drafts.
- Select screens: three solid stage pentagons (N5, N3, N1 colours; two to a row on a phone); the picked
  one travels to the centre and bursts into the 12-level pack (regular pentagons, a packing, not a tiling); "← Бүх зам" runs it
  backwards; "Алгассан үгс" opens the skipped-word rail as a side panel. The rail shows only while
  reading. A level's texts open in `.text-panel` beside the pentagons, **empty until a level is
  picked**. Returning from the reader re-opens the current level.
- One state class per pentagon (`pentState()`); `pentPlace()` pairs by column. Its rings (next, hover, picked,
  focus) are drawn on `.pent-ring`, a copy of the face scaled to 0.9 inside it: on the face's own edge the
  neighbour packed against it covered one side (2026-12-28).
- **No transform on any ancestor of `.reader-controls`** (fixed). `body:has(.reading-main) .container
  { z-index: 3 }` keeps the bar above the footer. On a phone the bar sits above `--tabbar-h`.
- **The matcher accepts every spelling a phone may write**: `spellingsOf()` (spelling, reading,
  `READING_ALTS` from `tools/build-reading-alts.js` with JMdict + kuromoji), digits folded to kanji
  numerals. Particles and dependent pieces get no alternative spelling. `matchFromNextSentence()`
  recovers after misheard words; `endOfWordsRead()` cuts re-sent words. The voice gate screens only
  transcripts under `GATE_MAX_CHARS`. Tests: `tests/reading-match.spec.js` (replays
  `tests/reading-heard.json`, real recognizer captures).
- `reading-alts.js` is CC BY-SA (JMdict). No sound effects here: the microphone is live.
- `images/hub/reading-enter.jpg` and `images/share/reading.jpg` are screenshots: retake after a change.
