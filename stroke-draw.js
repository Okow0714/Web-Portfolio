// Stroke-order drawing for the Dictionary's kanji cards and Kana Origins' panel.
//
// window.StrokeDraw
//   .sheet(label)                   an <svg> 田字格 practice square in KanjiVG's 109x109 box. With a
//                                   label it is role="img"; without one it is aria-hidden.
//   .draw(svg, rec, opt, onStroke)  draws rec's strokes one at a time and resolves when the last is
//                                   down (true) or when a newer draw on the same svg took over
//                                   (false). onStroke(done, total) reports progress.
//                                   opt: speed (1 = normal), ghost (faint outline first), tip (pen
//                                   dot), numbers, shared (stroke indexes drawn as the shared part),
//                                   width, idle (set up, draw nothing), still (draw finished).
//   .load(ch)                       resolves with a kanji's record from strokes/kNN.json, or null.
//   .sharedStrokes(rec, phonetic, ch)  the indexes of the strokes that make up `phonetic`, from
//                                   KanjiVG's own component names in rec.g.
//
// Records come from tools/build-strokes.js: { s: paths, n: number positions, g: components }.
// That data is KanjiVG's, CC BY-SA 3.0; this file is the site's own code (MIT).
//
// Colours are the page's: it styles .sd-grid, .sd-mid, .sd-ghost, .sd-stroke, .sd-stroke.is-shared,
// .sd-tip and .sd-num. An OS "reduce motion" setting draws everything finished at once -- the
// site's reduced-motion rules in style.css only reach CSS animation, and this one is script.
(function () {
    'use strict';
    const NS = 'http://www.w3.org/2000/svg';
    const BUCKETS = 32;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Kanjium (phonetics-kanji-index.js) and KanjiVG sometimes name one component differently:
    // a variant form, or a part KanjiVG leaves unnamed but describes in its phon attribute.
    // Each was found by listing the family members that matched nothing; the rest of the
    // misses are kanji KanjiVG does not split the way the family does, and draw in ink.
    const ALIASES = {
        '兑': ['兌'], '㦮': ['戔', '戋'], '𮥶': ['雚'], '𦰌': ['菫', '堇'], '侯': ['矦'],
        '俞': ['兪'], '龹': ['𠔉'], '亲': ['辛+木'], '𠬶': ['しょうへん+けいがしら+冖+又'],
    };

    function el(tag, attrs, parent) {
        const n = document.createElementNS(NS, tag);
        for (const k in attrs) n.setAttribute(k, attrs[k]);
        if (parent) parent.appendChild(n);
        return n;
    }

    function sheet(label) {
        const svg = el('svg', { viewBox: '0 0 109 109', class: 'sd-sheet', focusable: 'false' });
        if (label) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label); }
        else svg.setAttribute('aria-hidden', 'true');
        el('rect', { x: 2, y: 2, width: 105, height: 105, class: 'sd-grid' }, svg);
        el('line', { x1: 54.5, y1: 2, x2: 54.5, y2: 107, class: 'sd-grid sd-mid' }, svg);
        el('line', { x1: 2, y1: 54.5, x2: 107, y2: 54.5, class: 'sd-grid sd-mid' }, svg);
        return svg;
    }

    const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

    function draw(svg, rec, opt, onStroke) {
        opt = opt || {};
        const token = (svg._sdRun = (svg._sdRun || 0) + 1);
        svg.querySelectorAll('.sd-ink').forEach(n => n.remove());
        const speed = opt.speed || 1;
        const shared = new Set(opt.shared || []);
        const base = { fill: 'none', 'stroke-width': opt.width || 3.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
        if (opt.ghost) rec.s.forEach(d => el('path', Object.assign({ d, class: 'sd-ink sd-ghost' }, base), svg));
        const paths = rec.s.map((d, i) => el('path', Object.assign({ d, class: 'sd-ink sd-stroke' + (shared.has(i) ? ' is-shared' : '') }, base), svg));
        const nums = opt.numbers ? rec.n.map((xy, i) => {
            const t = el('text', { x: xy[0], y: xy[1], class: 'sd-ink sd-num' }, svg);
            t.textContent = String(i + 1);
            t.style.opacity = '0';
            return t;
        }) : [];
        const tip = opt.tip ? el('circle', { r: 2.1, class: 'sd-ink sd-tip', opacity: 0 }, svg) : null;
        const lens = paths.map(p => {
            const l = p.getTotalLength();
            p.style.strokeDasharray = String(l);
            p.style.strokeDashoffset = String(l);
            return l;
        });
        const report = n => { if (onStroke) onStroke(n, paths.length); };

        if (opt.still || reduce.matches) {
            paths.forEach(p => { p.style.strokeDashoffset = '0'; });
            nums.forEach(n => { n.style.opacity = '1'; });
            report(paths.length);
            return Promise.resolve(true);
        }
        report(0);
        if (opt.idle) return Promise.resolve(true);

        return new Promise(resolve => {
            let i = 0;
            let start = null;
            const step = now => {
                if (svg._sdRun !== token || !svg.isConnected) { resolve(false); return; }
                if (i >= paths.length) { if (tip) tip.setAttribute('opacity', 0); resolve(true); return; }
                const dur = (180 + lens[i] * 9) / speed;
                const gap = 110 / speed;
                if (start === null) { start = now; if (nums[i]) nums[i].style.opacity = '1'; }
                const t = Math.min(1, (now - start) / dur);
                const e = ease(t);
                paths[i].style.strokeDashoffset = String(lens[i] * (1 - e));
                if (tip) {
                    const pt = paths[i].getPointAtLength(lens[i] * e);
                    tip.setAttribute('cx', pt.x);
                    tip.setAttribute('cy', pt.y);
                    tip.setAttribute('opacity', t < 1 ? 1 : 0);
                }
                if (now - start >= dur + gap) { i++; start = null; report(i); }
                requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        });
    }

    const bucketCache = {};
    function load(ch) {
        const b = String(ch.codePointAt(0) % BUCKETS).padStart(2, '0');
        if (!bucketCache[b]) {
            bucketCache[b] = fetch('strokes/k' + b + '.json')
                .then(r => { if (!r.ok) throw new Error('strokes/k' + b + '.json ' + r.status); return r.json(); })
                .then(d => d.kanji)
                .catch(err => { delete bucketCache[b]; throw err; });
        }
        return bucketCache[b].then(k => k[ch] || null);
    }

    function sharedStrokes(rec, phonetic, ch) {
        if (!rec || !phonetic) return [];
        if (ch === phonetic) return rec.s.map((_, i) => i);
        const names = [phonetic].concat(ALIASES[phonetic] || []);
        const out = new Set();
        (rec.g || []).forEach(([name, a, b]) => {
            if (names.includes(name)) for (let i = a; i <= b; i++) out.add(i);
        });
        return [...out].sort((x, y) => x - y);
    }

    window.StrokeDraw = { sheet, draw, load, sharedStrokes };
})();
