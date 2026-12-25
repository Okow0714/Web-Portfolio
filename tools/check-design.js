// check-design.js -- measures the live pages against the design spec (.claude/rules/design.md,
// values in tools/design-tokens.json) and prints every gap.
//
//   python -m http.server 8123            (from the repo root, in another terminal)
//   node tools/check-design.js [port] [--strict]
//
// For each tool page, in day and night: the page ground, a panel's surface, the body ink, the
// masthead (the seal) and whether the panel carries a shadow. Colours are compared in CIELAB
// (CIEDE2000); a difference under 3 counts as a match (barely visible side by side), 3-10 as
// "near", over 10 as a gap. --strict exits 1 on any gap, for use once the palette is ported;
// until then it is a worklist, not a test.
const path = require('path');
const { chromium } = require(path.join(__dirname, '..', 'node_modules', 'playwright'));
const TOKENS = require('./design-tokens.json').tools;

const args = process.argv.slice(2);
const PORT = args.find(a => /^\d+$/.test(a)) || '8123';
const STRICT = args.includes('--strict');
const BASE = `http://localhost:${PORT}/`;

// page, route, tool palette, a panel to read the surface from (null: the screen has none)
const PAGES = [
  ['origins', 'origins.html#h-12', 'origins', '.ko-blk.b-origin'],
  ['game', 'game.html', 'game', null],
  ['phonetics', 'phonetics.html', 'phonetics', null],
  ['grammar', 'grammar.html?track=foundation', 'grammar', '.gc-band-back'],
  ['reading', 'reading.html', 'reading', null],
  ['dictionary', 'dictionary.html?q=mizu', 'dictionary', '.dict-aside'],
  ['settings', 'settings.html', 'brand', '.set-group'],
  ['dashboard', 'dashboard.html', 'brand', null],
];

const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
const rgbOf = s => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
function lab([r, g, b]) {
  const f = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const [R, G, B] = [f(r), f(g), f(b)];
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
  return [116 * t(Y) - 16, 500 * (t(X) - t(Y)), 200 * (t(Y) - t(Z))];
}
function de2000(a, b) {
  const [L1, a1, b1] = lab(a), [L2, a2, b2] = lab(b);
  const rad = Math.PI / 180, C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const ap1 = a1 * (1 + G), ap2 = a2 * (1 + G), Cp1 = Math.hypot(ap1, b1), Cp2 = Math.hypot(ap2, b2);
  const hp = (x, y) => { const h = Math.atan2(y, x) / rad; return h < 0 ? h + 360 : h; };
  const h1 = hp(ap1, b1), h2 = hp(ap2, b2), dL = L2 - L1, dC = Cp2 - Cp1;
  let dh = h2 - h1; if (Cp1 * Cp2 === 0) dh = 0; else if (dh > 180) dh -= 360; else if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(Cp1 * Cp2) * Math.sin(dh * rad / 2), Lm = (L1 + L2) / 2, Cpm = (Cp1 + Cp2) / 2;
  let hm = h1 + h2; if (Cp1 * Cp2 !== 0) hm = Math.abs(h1 - h2) > 180 ? (h1 + h2 + (h1 + h2 < 360 ? 360 : -360)) / 2 : (h1 + h2) / 2;
  const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
  const SL = 1 + 0.015 * (Lm - 50) ** 2 / Math.sqrt(20 + (Lm - 50) ** 2), SC = 1 + 0.045 * Cpm, SH = 1 + 0.015 * Cpm * T;
  const RT = -2 * Math.sqrt(Cpm ** 7 / (Cpm ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad);
  return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
}
const verdict = d => d < 3 ? 'match' : d < 10 ? 'near' : 'GAP';

(async () => {
  const browser = await chromium.launch();
  const rows = []; let gaps = 0;
  for (const theme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
    await ctx.addInitScript(t => { try {
      localStorage.setItem('khanjp-welcome', 'done'); localStorage.setItem('khanjp-theme', t); localStorage.setItem('khanjp-tour-key', '1');
      const real = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { return /^khanjp-tour-/.test(k) ? '1' : real.call(this, k); };
    } catch (e) {} }, theme);
    const page = await ctx.newPage();
    for (const [name, route, tool, panelSel] of PAGES) {
      await page.goto(BASE + route); await page.waitForTimeout(2400);
      const got = await page.evaluate(sel => {
        const cs = e => e && getComputedStyle(e);
        const panel = sel && document.querySelector(sel);
        return {
          ground: cs(document.body).backgroundColor,
          ink: cs(document.body).color,
          bar: cs(document.querySelector('.site-header-wrap .header')).backgroundColor,
          surface: panel ? cs(panel).backgroundColor : null,
          shadow: panel ? cs(panel).boxShadow !== 'none' : null,
        };
      }, panelSel);
      const want = TOKENS[tool][theme === 'light' ? 'day' : 'night'].roles;
      const cmp = (role, measured, target) => {
        if (!measured) return;
        const d = de2000(rgbOf(measured), hex(target)), v = verdict(d);
        if (v === 'GAP') gaps++;
        rows.push([theme, name, role, measured.replace(/\s/g, ''), target, d.toFixed(1), v]);
      };
      cmp('ground', got.ground, want.ground);
      cmp('ink', got.ink, want.ink);
      cmp('surface', got.surface, want.surface);
      if (tool !== 'brand') cmp('seal (masthead)', got.bar, TOKENS[tool].seal);
      if (got.shadow !== null) rows.push([theme, name, 'panel shadow', got.shadow ? 'yes' : 'none', 'yes', '', got.shadow ? 'match' : 'GAP']), gaps += got.shadow ? 0 : 1;
    }
    await ctx.close();
  }
  await browser.close();
  const w = [6, 11, 16, 20, 8, 5, 5];
  console.log(['theme', 'page', 'role', 'measured', 'spec', 'dE', ''].map((s, i) => s.padEnd(w[i])).join(' '));
  for (const r of rows) console.log(r.map((s, i) => String(s).padEnd(w[i])).join(' '));
  const n = rows.length, m = rows.filter(r => r[6] === 'match').length;
  console.log(`\n${m} of ${n} match the spec, ${gaps} gaps.`);
  process.exit(STRICT && gaps ? 1 : 0);
})();
