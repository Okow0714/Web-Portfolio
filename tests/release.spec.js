// The update system (sw.js + pwa-register.js), tested as a run of deployments.
//
// A small server plays GitHub Pages: max-age=600, and one Last-Modified for every file of a
// "deploy". It listens on 127.0.0.2 because the worker switches itself off on localhost and
// 127.0.0.1 (development must see the files on disk), and that address is still a secure context.
//
// What it holds the system to:
//   1. a repeat visit costs no round trip per file
//   2. a page opened after a deploy is the new release on its first load, html and css together
//   3. a page in use is never reloaded and never mixes releases
//   4. a half-arrived or older deploy is never served
//   5. once a new release has been shown, no later page goes back to the old one (2026-12-20)
//   6. an open page picks a deploy up by itself, with no refresh and no return to its tab
//   7. it works offline, and stores no query strings (they can carry sign-in codes) and no audio
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const HOST = '127.0.0.2';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };

module.exports = async function run(page, assert) {
    const shell = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').replace(/\r/g, '')
        .match(/const APP_SHELL = \[([\s\S]*?)\n\];/)[1].replace(/^\s*\/\/.*$/gm, '')
        .match(/'[^']+'/g).map((s) => s.slice(3, -1));
    const missing = shell.filter((f) => !fs.existsSync(path.join(ROOT, f)));
    assert.deepStrictEqual(missing, [], 'APP_SHELL names files that do not exist');
    const pages = fs.readdirSync(ROOT).filter((f) => /^[^_].*\.html$/.test(f) && !/^google/.test(f));
    const unlisted = pages.filter((f) => !shell.includes(f) && fs.readFileSync(path.join(ROOT, f), 'utf8').includes('pwa-register.js'));
    assert.deepStrictEqual(unlisted, [], 'pages missing from APP_SHELL');

    const T0 = Date.parse('2026-01-01T00:00:00Z');
    let deploy = 1;
    let stale = null;       // a path the "CDN" still answers with the deploy before
    let broken = null;      // a path answering 503
    let probeDeploy = null; // an edge whose manifest.json is behind
    let probeDelay = 0;     // a slow answer to "what is the newest release?"
    let down = false;
    let log = [];

    const server = http.createServer(async (req, res) => {
        if (down) return req.socket.destroy();
        let file = decodeURIComponent(req.url.split('?')[0]);
        if (file === '/') file = '/index.html';
        log.push({ method: req.method, file, update: !!req.headers['service-worker'] });
        if (file === broken) { res.writeHead(503); return res.end(); }
        if (probeDelay && file === '/manifest.json' && req.method === 'HEAD') await sleep(probeDelay);
        let version = file === stale ? deploy - 1 : deploy;
        if (file === '/manifest.json' && req.method === 'HEAD' && probeDeploy) version = probeDeploy;
        let body;
        try {
            if (file.includes('..')) throw new Error('outside');
            body = fs.readFileSync(path.join(ROOT, file));
        } catch (e) { res.writeHead(404); return res.end(); }
        if (file.endsWith('.html')) body = Buffer.concat([body, Buffer.from(`<i id="test-release" data-v="${version}" hidden></i>`)]);
        if (file === '/style.css') body = Buffer.concat([body, Buffer.from(`\n:root{--test-release:${version}}`)]);
        res.writeHead(200, {
            'content-type': TYPES[path.extname(file)] || 'application/octet-stream',
            'content-length': body.length,
            'cache-control': 'max-age=600',
            // A deployment is written across a second boundary, as the one of 2026-12-20 was.
            'last-modified': new Date(T0 + version * 60000 + (/\.(css|html)$/.test(file) ? 1000 : 0)).toUTCString(),
        });
        res.end(req.method === 'HEAD' ? undefined : body);
    });
    await new Promise((resolve, reject) => { server.on('error', reject); server.listen(0, HOST, resolve); });
    const base = `http://${HOST}:${server.address().port}/`;

    const context = await page.context().browser().newContext({ viewport: { width: 1400, height: 900 } });
    await context.route(/supabase\.co/, (route) => route.abort()).catch(() => {});
    await context.addInitScript(() => {
        const get = Storage.prototype.getItem;
        Storage.prototype.getItem = function (k) { return String(k).indexOf('khanjp-tour-') === 0 ? '1' : get.call(this, k); };
        localStorage.setItem('khanjp-welcome', 'done');   // not a first visit: the home page stays put
    });

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    async function until(what, fn, ms = 30000) {
        const end = Date.now() + ms;
        for (;;) {
            try { if (await fn()) return; } catch (e) { /* mid-reload */ }
            if (Date.now() > end) assert.fail('timed out waiting for: ' + what);
            await sleep(200);
        }
    }
    const shown = (p) => p.evaluate(() => {
        const m = document.getElementById('test-release');
        return [Number(m && m.dataset.v), Number(getComputedStyle(document.documentElement).getPropertyValue('--test-release'))];
    });
    const isOn = async (p, v) => String(await shown(p)) === `${v},${v}`;
    async function current(p) {
        return p.evaluate(async () => {
            const saved = await (await caches.open('khanjp-state')).match(location.origin + '/__release');
            return saved ? (await saved.json()).current : 0;
        });
    }
    const stampFor = (v) => T0 + v * 60000;
    async function open(url) {
        const p = await context.newPage();
        await p.goto(base + url);
        return p;
    }
    async function arrive(p, v) {
        await until(`release ${v} saved`, async () => Math.abs((await current(p)) - stampFor(v)) < 5000);
    }

    try {
        // ---- first visit installs a whole release
        let p = await open('index.html');
        await until('the worker controls the page', () => p.evaluate(() => !!navigator.serviceWorker.controller));
        await arrive(p, 1);
        await p.close();

        // ---- 1. a repeat visit: the probe and the browser's own worker check, nothing else
        await sleep(1200);
        log = [];
        p = await open('settings.html');
        assert.ok(await isOn(p, 1), 'the saved release is served');
        await sleep(1500);
        const costly = log.filter((r) => !r.update && r.file !== '/manifest.json' && r.file !== '/sw.js' && shell.includes(r.file.slice(1)));
        assert.deepStrictEqual(costly, [], 'a repeat visit went to the network for saved files');
        await p.close();

        // ---- 2. an unused page moves itself, in the same tab that has release 1 in memory
        p = await open('grammar.html');
        assert.ok(await isOn(p, 1));
        await sleep(1200);
        deploy = 2;
        let loads = 0;
        p.on('load', () => loads++);
        await p.goto(base + 'grammar.html');
        assert.ok(await isOn(p, 2), 'a page opened after a deploy showed the old release: ' + await shown(p));
        await sleep(1500);
        assert.ok(await isOn(p, 2));
        assert.strictEqual(loads, 1, `it reloaded (${loads} loads)`);
        await p.close();

        // ---- 3. a page in use stays put and whole
        p = await open('grammar.html');
        assert.ok(await isOn(p, 2));
        await p.mouse.click(8, 400);
        await p.evaluate(() => { window.notReloaded = true; });
        await sleep(1200);
        deploy = 3;
        const q = await open('settings.html');
        await arrive(q, 3);
        await until('the other unused page moved', () => isOn(q, 3));
        await sleep(1500);
        assert.strictEqual(await p.evaluate(() => window.notReloaded), true, 'a page in use was reloaded');
        const cdp = await context.newCDPSession(p);
        await cdp.send('ServiceWorker.enable');
        await cdp.send('ServiceWorker.stopAllWorkers');   // the pin has to outlive the worker
        const css = await p.evaluate(() => fetch('style.css').then((r) => r.text()));
        assert.ok(css.includes('--test-release:2}'), 'a page in use was given another release\'s file');
        await p.click('a.nav-tool[href="origins.html"]');
        await until('its next navigation is release 3', () => isOn(p, 3));
        await p.close();
        await q.close();

        // ---- 4. half-arrived, failing and older deploys are never served
        await sleep(1200);
        deploy = 4;
        stale = '/style.css';
        p = await open('settings.html');
        await sleep(4500);
        assert.strictEqual(Math.round((await current(p) - T0) / 60000), 3, 'a mixed deploy became current');
        assert.ok(await isOn(p, 3), 'a mixed deploy was shown');
        stale = null;
        await arrive(p, 4);
        await until('the completed deploy is shown', () => isOn(p, 4));
        await p.close();

        await sleep(1200);
        deploy = 5;
        broken = '/game.css';
        p = await open('settings.html');
        await sleep(4500);
        assert.strictEqual(Math.round((await current(p) - T0) / 60000), 4, 'a failed download became current');
        broken = null;
        await arrive(p, 5);
        await until('the repaired deploy is shown', () => isOn(p, 5));
        await p.close();

        await sleep(1200);
        probeDeploy = 2;
        p = await open('settings.html');
        await sleep(1500);
        assert.strictEqual(Math.round((await current(p) - T0) / 60000), 5, 'an older edge rolled the visitor back');
        assert.ok(await isOn(p, 5));
        probeDeploy = null;
        await p.close();

        // ---- a returned-to home page catches up; a returned-to tool does not
        const home = await open('index.html');
        const tool = await open('dictionary.html');
        await home.mouse.click(5, 450);
        await tool.mouse.click(5, 450);
        await sleep(1500);
        deploy = 6;
        const r = await open('settings.html');
        await arrive(r, 6);
        await sleep(1000);
        assert.ok(await isOn(home, 5), 'a home page in use was reloaded');
        for (const x of [home, tool]) await x.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
        await until('the returned-to home page catches up', () => isOn(home, 6));
        assert.ok(await isOn(tool, 5), 'a returned-to tool in use was reloaded');
        await home.close();
        await tool.close();
        await r.close();

        // ---- 5. no way back: deploy 7 cannot finish downloading, so release 6 is still the saved one
        await sleep(1200);
        deploy = 7;
        broken = '/game.css';
        p = await open('grammar.html');
        assert.ok(await isOn(p, 7), 'the new release was not shown: ' + await shown(p));
        await sleep(1200);
        probeDelay = 2500;
        const tabs = [];
        for (const url of ['settings.html', 'grammar.html', 'index.html']) {
            tabs.push(await open(url));
            assert.ok(await isOn(tabs[tabs.length - 1], 7), `a new tab on /${url} went back to the old release: ` + await shown(tabs[tabs.length - 1]));
        }
        probeDelay = 0;
        probeDeploy = 6;
        await sleep(4000);
        tabs.push(await open('dictionary.html'));
        assert.ok(await isOn(tabs[tabs.length - 1], 7), 'an older edge took a new tab back: ' + await shown(tabs[tabs.length - 1]));
        probeDeploy = null;
        assert.strictEqual(Math.round((await current(p) - T0) / 60000), 6, 'the test proves nothing: release 7 had finished');
        for (const x of [p, ...tabs]) await x.close();

        // ---- a check that answers too late for the page still moves it, before the download ends
        await sleep(1200);
        deploy = 8;
        probeDelay = 2000;
        p = await open('settings.html');
        await until('the late answer moved the page', () => isOn(p, 8), 8000);
        assert.ok(await current(p) < stampFor(8), 'the test proves nothing: release 8 had finished');
        probeDelay = 0;
        broken = null;
        await p.close();

        // ---- 6. live: two pages left open and on screen, one of them used a while ago
        const openTool = await open('settings.html');
        await arrive(openTool, 8);
        const openHome = await open('index.html');
        await openHome.mouse.click(5, 450);
        await sleep(1500);
        deploy = 9;
        await until('an open page updated itself', () => isOn(openTool, 9), 60000);
        await until('a home page at rest updated itself', () => isOn(openHome, 9), 60000);
        await openTool.close();
        await openHome.close();

        // ---- 7. what is stored, and offline
        p = await open('grammar.html?track=advanced&code=secret');
        // A range request is left to the browser: LICENSE is in no APP_SHELL and no page loads
        // it, so it is stored only if the worker wrongly took the request. (No audio ships now.)
        await p.evaluate(() => fetch('LICENSE', { headers: { Range: 'bytes=0-99' } }).then((res) => res.arrayBuffer()));
        await sleep(1000);
        const stored = await p.evaluate(async () => {
            const urls = [];
            for (const name of await caches.keys()) {
                for (const request of await (await caches.open(name)).keys()) urls.push(request.url);
            }
            return { urls, releases: (await caches.keys()).filter((n) => n.startsWith('khan-japanese-')) };
        });
        assert.deepStrictEqual(stored.urls.filter((u) => u.includes('?') || u.includes('secret')), [], 'a query string was stored');
        assert.deepStrictEqual(stored.urls.filter((u) => u.endsWith('/LICENSE')), [], 'a range request was stored');
        assert.ok(stored.releases.length <= 3, 'old releases are not cleared: ' + stored.releases.join(' '));
        await p.close();

        down = true;
        for (const url of ['', 'game.html', 'grammar.html?track=advanced', 'privacy.html']) {
            p = await open(url);
            assert.ok(await isOn(p, 9), 'offline failed for /' + url);
            await p.close();
        }
        console.log('      releases: instant repeat visit, self-update, pinned in use, no mixed or older deploy, no way back, live update, offline');
    } finally {
        await context.close();
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    }
};
