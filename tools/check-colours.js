#!/usr/bin/env node
/* node tools/check-colours.js [port] [screens] [theme]
   Every colour actually PAINTED on each tool's screens that is not one of the Integrated UI
   design's colours for that tool: its 12 steps in that theme, its seal and seal hover, white,
   black, the masthead mark's gold. Reads the computed text colour (where an element has text),
   background, gradient stops, borders and SVG fill/stroke of every visible element in <main>,
   and a photograph painted behind a page. Exits 1 when anything is off.
   Why it exists (2026-12-25): check-design.js measured one sample per role and reported 60 of 60
   while the screens still carried each tool's old extra colours (level hues, blue terms, a photo).
   Cross-links to OTHER tools (the dictionary's badges) may wear those tools' seals: ALLOW below.
   Needs a server on the port (python -m http.server 8123) and node_modules/playwright. */
'use strict';
const path = require('path');
const { chromium } = require(path.join(__dirname, '..', 'node_modules', 'playwright'));
const TOK = require('./design-tokens.json').tools;
const port = process.argv[2] || 8123;
const FLOWS = {
  home: ['index.html'],
  origins: ['origins.html#h'],
  game: ['game.html', async p => { await p.click('.gate-tiers .hexnode >> nth=0'); await wait(1600); await p.locator('#gate-field .hexnode').first().click(); await wait(1200); await p.locator('#mode-modal .auth-btn:not(.auth-btn-outline)').first().click(); await wait(2500); const st = p.locator('#board-section button:visible').filter({ hasText: /Эхлэх|Start/ }); if (await st.count()) await st.first().click(); await wait(1500); }],
  phonetics: ['phonetics.html', async p => { await p.locator('.lv').first().click(); await wait(1600); await p.locator('.tile').first().click(); await wait(1800); const k = p.locator('.tchip, .troot ~ *'); if (await k.count()) await k.nth(1).click(); }],
  grammar: ['grammar.html?track=foundation', async p => { await wait(800); await p.locator('.gc-tri').first().click(); await wait(1200); const s = p.locator('#gc-start-modal-btn'); if (await s.isVisible()) await s.click(); }],
  reading: ['reading.html', async p => { await p.locator('.track-pent').first().click(); await wait(1800); await p.locator('#level-select-section a.pent').first().click(); await wait(1200); await p.locator('.text-item').first().click(); }],
  dictionary: ['dictionary.html?q=%D1%81%D1%83%D1%80%D0%B0%D1%85', async p => { await wait(800); const r = p.locator('.mnjp-entry-main, .mnjp-entry'); if (await r.count()) await r.first().click(); }],
  dashboard: ['dashboard.html'],
};
var TOOL = { origins: 'origins', game: 'game', phonetics: 'phonetics', grammar: 'grammar', reading: 'reading', dictionary: 'dictionary' };
delete FLOWS.home; delete FLOWS.dashboard;
// the other tools' seals, day and night text, for links that name another tool
const ALLOW = { dictionary: Object.values(TOK).filter((t) => t.seal).flatMap((t) => [t.seal, t.night.steps[10], t.night.steps[11]]) };
Object.assign(FLOWS, {
  'origins-home': ['origins.html'], 'origins-letter': ['origins.html#h-12'],
  'game-gate': ['game.html'], 'game-levels': ['game.html', async p => { await p.click('.gate-tiers .hexnode >> nth=0'); await wait(1800); }],
  'phon-gate': ['phonetics.html'], 'phon-board': ['phonetics.html', async p => { await p.locator('.lv').first().click(); await wait(1800); }],
  'gc-select': ['grammar.html'], 'gc-band': ['grammar.html?track=foundation'],
  'rd-gate': ['reading.html'], 'rd-levels': ['reading.html', async p => { await p.locator('.track-pent').first().click(); await wait(1800); await p.locator('#level-select-section a.pent').first().click(); await wait(1200); }],
  'dict-dial': ['dictionary.html'], 'dict-wakan': ['dictionary.html#wakan', async p => { await wait(800); await p.fill('#dict-search', 'mizu'); await wait(900); const r = p.locator('#dict-list .dict-entry-main, #dict-list button').first(); if (await r.count()) await r.click(); }],
  'dict-gram': ['dictionary.html#grammar', async p => { await wait(1500); const f = p.locator('#gr-filters button').first(); if (await f.count()) await f.click(); await wait(900); const r = p.locator('#gr-list button').first(); if (await r.count()) await r.click(); }],
});
Object.assign(TOOL, { 'origins-home': 'origins', 'origins-letter': 'origins', 'game-gate': 'game', 'game-levels': 'game', 'phon-gate': 'phonetics', 'phon-board': 'phonetics', 'gc-select': 'grammar', 'gc-band': 'grammar', 'rd-gate': 'reading', 'rd-levels': 'reading', 'dict-dial': 'dictionary', 'dict-wakan': 'dictionary', 'dict-gram': 'dictionary' });
const wait = ms => new Promise(r => setTimeout(r, ms));
const screens = (process.argv[3] || Object.keys(TOOL).join(',')).split(',');
const themes = process.argv[4] ? [process.argv[4]] : ['light', 'dark'];
let offTotal = 0;
(async () => {
  const b = await chromium.launch();
  for (const theme of themes) {
    for (const s of screens) {
      const t = TOK[TOOL[s]];
      const pal = [...t[theme === 'light' ? 'day' : 'night'].steps, t.seal, t.sealHover, '#ffffff', '#000000', '#e8c27a', '#f6dca6', '#c99a45', '#b8862f', '#1f1a14', ...(ALLOW[TOOL[s]] || [])];
      const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.addInitScript(th => { localStorage.setItem('khanjp-welcome', 'done'); localStorage.setItem('khanjp-theme', th); localStorage.setItem('khanjp-stage', '2');
        const real = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { return /^khanjp-tour-/.test(k) ? '1' : real.call(this, k); }; }, theme);
      const p = await ctx.newPage();
      const [url, go] = FLOWS[s];
      await p.goto('http://localhost:' + port + '/' + url, { waitUntil: 'load' }); await wait(1800);
      if (go) { try { await go(p); } catch (e) { console.log('flow', s, e.message.split('\n')[0]); } }
      await wait(2200);
      const out = await p.evaluate((pal) => {
        const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
        const P = pal.map(hex);
        const near = (c) => P.some(q => Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) + Math.abs(q[2] - c[2]) <= 12);
        const parse = v => { const m = v.match(/[\d.]+/g); if (!m) return null; return m.map(Number); };
        const res = new Map();
        const add = (prop, v, el) => {
          const c = parse(v); if (!c) return;
          const a = c.length > 3 ? c[3] : 1; if (a === 0) return;
          if (a >= 0.99 && near(c)) return;
          const key = prop + ' ' + v;
          const sel = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '');
          const r = res.get(key) || { n: 0, ex: new Set() }; r.n++; if (r.ex.size < 4) r.ex.add(sel); res.set(key, r);
        };
        const vis = el => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.bottom < 64 || r.top > innerHeight) return false; return el.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
        for (const el of document.querySelectorAll('main *, main')) {
          if (!vis(el) || el.closest('.site-header-wrap, .kf-sr')) continue;
          const cs = getComputedStyle(el);
          const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
          if (hasText) add('color', cs.color, el);
          add('background', cs.backgroundColor, el);
          if (cs.backgroundImage && cs.backgroundImage !== 'none' && !/url\(/.test(cs.backgroundImage)) (cs.backgroundImage.match(/rgba?\([^)]+\)/g) || []).forEach(v => add('gradient', v, el));
          if (cs.backgroundImage && /url\(/.test(cs.backgroundImage) && el.getBoundingClientRect().width > 300) add('image', 'rgb(1,1,1)', el);
          for (const side of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(cs['border' + side + 'Width']) >= 1 && cs['border' + side + 'Style'] !== 'none') add('border', cs['border' + side + 'Color'], el);
          if (el instanceof SVGElement) { if (cs.fill && cs.fill !== 'none') add('fill', cs.fill, el); if (cs.stroke && cs.stroke !== 'none') add('stroke', cs.stroke, el); }
        }
        // pseudo-element photo/ground on main
        const mb = getComputedStyle(document.querySelector('main'), '::before');
        if (mb.backgroundImage && /url\(/.test(mb.backgroundImage) && mb.opacity !== '0') res.set('PHOTO main::before ' + mb.backgroundImage.slice(0, 80) + ' opacity ' + mb.opacity, { n: 1, ex: new Set(['main::before']) });
        return [...res].sort((a, b) => b[1].n - a[1].n).map(([k, v]) => k + '  x' + v.n + '  ' + [...v.ex].join(' '));
      }, pal);
      offTotal += out.length;
      console.log(`\n== ${s} ${theme}: ${out.length} off-design colour uses`);
      out.forEach(l => console.log('  ' + l));
      await ctx.close();
    }
  }
  await b.close();
  console.log(offTotal ? `\n${offTotal} off-design colour uses` : '\nevery screen paints only the design\'s colours');
  process.exit(offTotal ? 1 : 0);
})();
