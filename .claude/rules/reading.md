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

- Select screens: two solid track pentagons (N5 green, N1 wine); the picked one travels to the centre
  and bursts into the 12-level pack (regular pentagons, a packing, not a tiling); "← Бүх зам" runs it
  backwards; "Алгассан үгс" opens the skipped-word rail as a side panel. The rail shows only while
  reading. A level's texts open in `.text-panel` beside the pentagons, **empty until a level is
  picked**. Returning from the reader re-opens the current level.
- One state class per pentagon (`pentState()`); `pentPlace()` pairs by column.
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
