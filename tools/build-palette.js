#!/usr/bin/env node
/* Builds palette.css from tools/design-tokens.json: the Integrated UI artifact's 12-step palette
   per tool, written onto each page's OWN token names (every page names its colours differently,
   see CLAUDE.md "Design"). Run `node tools/build-palette.js` after changing either the tokens or
   the MAP below; never edit palette.css by hand.

   A spec is a ROLE name (below), or [dayStep, nightStep] for a step that has no role.
   Roles, as the artifact uses them (`p` in project/Main.dc.html):
     ground 1/1, surface 0/2, raised 0/3, field 0/1, chip 3/3, chipH 4/4, sep 5/5, control 7/7,
     soft 10/10, ink 11/11, seal day 8 in both themes, sealH day 9, accent = the seal as TEXT
     (day 8, night 10: the seal itself is under 3.3:1 on a night ground).
   Darker (html[data-contrast="darker"]) deepens the night half only: ground, surface and raised
   move one step down. In light mode Darker leaves the body alone, as it always has. */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'design-tokens.json'), 'utf8')).tools;

const ROLE = {
    ground: [1, 1], surface: [0, 2], raised: [0, 3], field: [0, 1], chip: [3, 3], chipH: [4, 4],
    sep: [5, 5], control: [7, 7], soft: [10, 10], ink: [11, 11], accent: [8, 10],
};
const DARKER = { ground: [1, 0], surface: [0, 1], raised: [0, 2] };

// mod-* tokens (modules.css) are on every page that has blocks; one shape for all.
const MOD = {
    '--mod-surface': 'surface', '--mod-surface-alt': 'ground', '--mod-border': 'sep',
    '--mod-border-strong': 'control', '--mod-ink-primary': 'ink', '--mod-ink-secondary': 'soft',
    '--mod-ink-muted': 'soft', '--mod-page': 'ground',
};

const MAP = [
    {
        tool: 'origins', main: '.origins-main', tokens: {
            '--ground': 'ground', '--surface': 'surface', '--line': 'sep', '--line-2': 'control',
            '--ink': 'ink', '--muted': 'soft', '--faint': 'soft', '--pen': 'ink',
            '--hira': 'accent', '--hira-tint': 'chip', '--kanji-tint': [2, 3], '--other': [3, 4],
            '--accent': 'seal', '--accent-ink': 'sealH', '--accent-text': 'accent', '--accent-tint': 'chip',
        }, body: '--ground',
    },
    {
        tool: 'game', main: '.game-main', tokens: {
            '--ground': 'ground', '--ground-deep': [2, 0], '--panel': 'surface', '--panel-edge': 'sep',
            '--paper': 'raised', '--paper-given': [2, 4], '--paper-edge': [5, 6],
            '--text': 'ink', '--text-muted': 'soft', '--ink': 'ink', '--ink-soft': 'soft',
            '--wisteria': 'seal', '--wisteria-weave': 'sealH',
            ...MOD,
        }, body: '--ground',
    },
    {
        tool: 'phonetics', main: '.phonetics-main', tokens: {
            '--bg-page': 'ground', '--bg-surface': 'surface', '--bg-surface-alt': [2, 3],
            '--border': 'sep', '--border-strong': 'control',
            '--text-primary': 'ink', '--text-secondary': 'soft', '--text-muted': 'soft',
            '--accent': 'seal', '--accent-dark': [9, 10], '--accent-tint': 'chip',
            '--tile-bg': 'chip', '--tile-ink': 'ink',
            '--accent-gradient': 'flat:seal', '--accent-gradient-hover': 'flat:sealH',
            ...MOD,
        }, body: '--bg-page',
    },
    {
        tool: 'grammar', main: '.grammar-main', scopes: ['.grammar-main', '#gc-start-modal', '#gc-result-modal'], tokens: {
            '--card': 'surface', '--card-edge': 'sep', '--ink': 'ink', '--ink-soft': 'soft', '--ink-faint': 'soft',
            '--shu': 'accent', '--shu-light': [9, 10], '--rec-surface': 'raised', '--tri-a': 'raised', '--tri-b': [2, 2], '--tri-a-hot': [0, 4], '--tri-b-hot': [1, 3],
            '--focus-ring': 'ink',
            ...MOD,
        }, body: 'ground',
    },
    {
        tool: 'reading', main: '.reading-main', tokens: {
            '--bg-page': 'ground', '--bg-surface': 'surface', '--bg-surface-alt': [2, 3],
            '--border': 'sep', '--border-strong': 'control',
            '--text-primary': 'ink', '--text-secondary': 'soft', '--text-muted': 'soft',
            '--accent': 'accent', '--accent-light': [9, 10], '--accent-dark': [9, 10], '--accent-tint': 'chip',
            '--word-hl': [3, 5],
            '--accent-gradient': 'flat:seal', '--accent-gradient-hover': 'flat:sealH',
            ...MOD,
        }, body: '--bg-page',
    },
    {
        tool: 'dictionary', main: '.dictionary-main', tokens: {
            '--bg-page': 'ground', '--card': 'surface', '--card-edge': 'sep', '--sumi': 'ink', '--sumi-tint': 'chip',
            '--ink': 'ink', '--ink-soft': 'soft', '--ink-faint': 'soft',
            ...MOD,
        }, body: '--bg-page',
    },
    {
        tool: 'brand', main: '.dash-main', tokens: {
            '--bg-page': 'ground', '--surface': 'surface', '--surface-edge': 'sep', '--rule': 'sep',
            '--ink': 'ink', '--ink-soft': 'soft', '--ink-faint': 'soft',
            ...MOD,
        }, body: '--bg-page',
    },
    {
        tool: 'brand', main: '.settings-main', tokens: {
            '--bg-page': 'ground', '--surface': 'surface', '--sunk': [2, 1], '--rule': 'sep',
            '--ink': 'ink', '--ink-soft': 'soft', '--edge': 'control',
        }, body: '--bg-page',
    },
    {
        tool: 'brand', main: '.settings-pop-body', scopes: ['.settings-pop-body'], tokens: {
            '--bg-page': 'ground', '--surface': 'surface', '--sunk': [2, 1], '--rule': 'sep',
            '--ink': 'ink', '--ink-soft': 'soft', '--edge': 'control',
        },
    },
    {
        tool: 'brand', main: '.hub-main', tokens: {
            '--hub-paper': 'ground', '--hub-ink': 'ink', '--hub-soft': 'soft', '--hub-rule': 'sep', '--hub-sunk': 'surface',
        },
    },
];

function value(tool, spec, table) {
    const t = T[tool], d = t.day.steps, n = t.night.steps;
    if (spec === 'seal') return t.seal;
    if (spec === 'sealH') return t.sealHover;
    if (typeof spec === 'string' && spec.startsWith('flat:')) {
        const c = value(tool, spec.slice(5), table);
        return `linear-gradient(135deg, ${c}, ${c})`;
    }
    const [a, b] = Array.isArray(spec) ? spec : (table[spec] || ROLE[spec]);
    if (a === undefined) throw new Error(`unknown spec ${spec} for ${tool}`);
    return `light-dark(${d[a]}, ${n[b]})`;
}

const out = [];
out.push(`/* GENERATED by tools/build-palette.js from tools/design-tokens.json: do not edit by hand.
   The Integrated UI artifact's palette on each page's own token names. Linked after each page's
   own CSS and before depth.css; same selectors as the page, so it wins by order. */`);
for (const m of MAP) {
    const scopes = m.scopes || [`body:has(${m.main})`, m.main];
    const sel = scopes.join(",\n");
    const generic = { '--k-ground': 'ground', '--k-surface': 'surface', '--k-raised': 'raised', '--k-field': 'field', '--k-chip': 'chip', '--k-chip-h': 'chipH', '--k-sep': 'sep', '--k-control': 'control', '--k-soft': 'soft', '--k-ink': 'ink', '--k-accent': 'accent', '--k-seal': 'seal', '--k-seal-h': 'sealH' };
    const all = Object.assign({}, generic, m.tokens);
    const decl = (table) => Object.entries(all)
        .filter(([, s]) => table === ROLE || (typeof s === 'string' && DARKER[s]))
        .map(([k, s]) => `    ${k}: ${value(m.tool, s, table === ROLE ? {} : DARKER)};`).join('\n');
    out.push(`\n/* ${m.main} (${m.tool}) */\n${sel} {\n${decl(ROLE)}\n}`);
    const dk = decl(DARKER);
    const dsel = scopes.map((x) => `html[data-contrast="darker"] ${x}`).join(",\n");
    if (dk) out.push(`${dsel} {\n${dk}\n}`);
    // A tool's own dialogs (Word Match's mode and result cards...) sit outside its main, where the
    // shared :root wine reaches their buttons: they take the tool's seal. The shared sign-in stays brand.
    if (m.tool !== 'brand' && m.body) {
        const t = T[m.tool];
        out.push(`body:has(${m.main}) .modal-overlay:not(#auth-modal) {\n    --accent: light-dark(${t.seal}, ${t.night.steps[10]});\n    --accent-dark: ${t.sealHover};\n    --accent-gradient: linear-gradient(135deg, ${t.seal}, ${t.seal});\n    --accent-gradient-hover: linear-gradient(135deg, ${t.sealHover}, ${t.sealHover});\n}`);
    }
    if (m.body) {
        const bg = m.body.startsWith('--') ? `var(${m.body})` : null;
        const lit = (table) => bg || value(m.tool, m.body, table);
        out.push(`body:has(${m.main}) { background: ${lit({})}; color: ${value(m.tool, "ink", {})}; }`);
        if (!bg) out.push(`html[data-contrast="darker"] body:has(${m.main}) { background: ${lit(DARKER)}; }`);
        out.push(`body:has(${m.main}) .site-header-wrap { --tab-ground: ${lit({})}; }`);
        out.push(`html[data-contrast="darker"] body:has(${m.main}) .site-header-wrap { --tab-ground: ${value(m.tool, 'ground', DARKER)}; }`);
    }
}
fs.writeFileSync(path.join(ROOT, 'palette.css'), out.join('\n') + '\n');
console.log('palette.css written,', MAP.length, 'pages');
