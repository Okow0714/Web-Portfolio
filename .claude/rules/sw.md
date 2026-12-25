---
paths:
  - "sw.js"
  - "pwa-register.js"
  - "tests/release.spec.js"
---

# Service worker: rules in force

History: grep `.claude/archive/CLAUDE-history.md` for "PWA".

- The release version is the deploy's `Last-Modified`. Stamps within `SAME_RELEASE` (20s) are one
  release; the newest seen (`seen`) is never gone back on. **Never compare two stamps with `===`.**
- A navigation waits for the probe (`NAV_WAIT` 800ms) and opens a newer release at once; an edge behind
  is ignored (`khanjp-release-mixed` reload once). The worker never reloads a page; `pwa-register.js`
  does, only for a page not used yet, never with a modal, typed text or a sign-in code.
- Responses leave as `cache-control: no-cache`; cache keys drop the query; audio and ranges pass through.
- **Adding a page means adding it and its CSS/JS to `APP_SHELL`.** The spec fails on a missing or unlisted file.
- Does nothing on localhost; test on 127.0.0.2 with one `Last-Modified` for all files.
