// Service worker for the Khan Japanese PWA: the site is kept as WHOLE RELEASES (2026-11-22).
//
// WHAT A RELEASE IS. GitHub Pages stamps every file of one deployment with the moment it was
// written, so that Last-Modified is the version. There is nothing to bump, generate or remember on
// a push. NOT the same second for every file: a deployment written across a second boundary has two
// (2026-12-20: 108 files at :12 and 7 at :13). Asking for an exact match meant that release could
// never be saved, and everybody kept falling back to the one before. Stamps within SAME_RELEASE of
// each other are one release.
//
// NO WAY BACK. The newest release any page has been shown is remembered (`seen`), and from then on
// a page is never answered from an older one because a check was slow or an edge was behind; only
// when the network is gone, or that release has answered with another release's file.
//
// SERVING. A page is answered from the saved release and stays PINNED to the release it opened
// with: its styles, scripts and later lazy loads come from that release, so a page can never be
// half old and half new.
//
// OPENING AFTER A DEPLOY (2026-12-17, the owner: "it opens the old one until i refresh"). A
// navigation first asks for the stamp, waiting at most NAV_WAIT (an answer from the last
// PROBE_FRESH ms is reused). If a newer release exists, the page is fetched from the network and
// pinned to that release while it downloads in the background; its files come from the network,
// each kept once checked against the stamp. Should one of them answer for another release (a CDN
// edge behind), the page is told to reload and that release is not served live again from this
// worker; the reload gets the saved release, whole. Offline or slow, the saved release as before.
//
// UPDATING. Each navigation asks one question in the background (HEAD manifest.json: what is the
// stamp now?). A newer stamp downloads into a cache of its own, every file checked against that
// stamp, and becomes current only when ALL of it has arrived. A CDN edge still holding one old
// file, a dropped connection or a 5xx leaves the previous release in charge, and the next attempt
// resumes. pwa-register.js then reloads the page if it has not been used yet. A page in use is
// never reloaded; its next navigation is the new release.
//
// WHY NOT THE TWO EARLIER DESIGNS. Stale-while-revalidate showed every page's old version once.
// Network-first (2026-11-20) cost a round trip for each of 23-36 files on every visit (0.12s to
// 0.63s at 250ms latency), waited 4s on one stalled file, and still paired new pages with old CSS.
//
// NEVER RELOAD FROM HERE, and never serve a release that has not fully arrived.
//
// Saved up front: APP_SHELL. The large per-tool data files (game-words, mnjp-data, reading-texts,
// grammar-data, kanji-index...) and the pictures are saved the first time they are used, then
// carried into each later release. Audio and range requests are left to the browser.
// A path in APP_SHELL that does not exist is skipped; tests/release.spec.js fails on one.
//
// On localhost and 127.0.0.1 this worker does nothing, so development always sees the files on
// disk. The test serves on 127.0.0.2, which is still a secure context.

const APP_SHELL = [
    './index.html',
    './palette.css',
    './frame.css',
    './depth.css',
    './glass.css',
    './path.html',
    './path-kana.html',
    './path-n5.html',
    './path-n4.html',
    './path-n3.html',
    './path-n2.html',
    './path-n1.html',
    './origins.html',
    './about.html',
    './game.html',
    './phonetics.html',
    './reading.html',
    './grammar.html',
    './dictionary.html',
    './dashboard.html',
    './settings.html',
    './credits.html',
    './privacy.html',
    './terms.html',
    './reset-password.html',
    './style.css',

    // Vendored third-party assets. These used to come from fonts.gstatic.com and jsDelivr,
    // which meant the typography and the auth client both depended on someone else's CDN --
    // and told that CDN a visitor's IP on every page load. Precached like any other shell file.
    './fonts/fonts.css',
    './fonts/fraunces-6NUu8FyLNQOQZAnv9bYEvDiIdE9Ea92uemAk_WBq8U_9v0c2Wa0K7iN7hzFUPJH58nib14c0qv86Rg.woff2',
    './fonts/fraunces-6NUu8FyLNQOQZAnv9bYEvDiIdE9Ea92uemAk_WBq8U_9v0c2Wa0K7iN7hzFUPJH58nib14c1qv86Rg.woff2',
    './fonts/fraunces-6NUu8FyLNQOQZAnv9bYEvDiIdE9Ea92uemAk_WBq8U_9v0c2Wa0K7iN7hzFUPJH58nib14c7qv8.woff2',
    './fonts/literata-700-cyrillic-ext.woff2',
    './fonts/literata-700-cyrillic.woff2',
    './fonts/literata-700-latin-ext.woff2',
    './fonts/literata-700-latin.woff2',
    './fonts/ibmplexsans-zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxQKYbABA.woff2',
    './fonts/ibmplexsans-zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxRKYbABA.woff2',
    './fonts/ibmplexsans-zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxTKYbABA.woff2',
    './fonts/ibmplexsans-zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxaKYbABA.woff2',
    './fonts/ibmplexsans-zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxdKYbABA.woff2',
    './fonts/ibmplexsans-zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxeKYY.woff2',
    './vendor/supabase.min.js',
    './hub.css',
    './path.css',
    './origins.css',
    './tutorial.css',
    './about.css',
    './game.css',
    './phonetics.css',
    './reading.css',
    './modules.css',
    './desk.css',
    './grammar.css',
    './dictionary.css',
    './dashboard.css',
    './settings.css',
    './legal.css',
    './manifest.json',
    './favicon.svg',
    './icons/brand-mark.svg',
    './icons/marks.svg',
    './icons/icon-192.png',
    './icons/brand-mark.png',
    './origins.js',
    './tutorial.js',
    './tutorial-i18n-strings.js',
    './path-i18n-strings.js',
    './origins-i18n-strings.js',
    './pwa-register.js',
    './i18n.js',
    './i18n-strings-shared.js',
    './display-prefs.js',
    './error-report.js',
    './reading-style.js',
    './shared-utils.js',
    './modules.js',
    './desk.js',
    './auth-shared.js',
    './word-stats.js',
    './supabase-config.js',
    './supabase-app.js',
    './progress-shared.js',
    './about.js',
    './particles.js',
    './audio-prefs.js',
    './game-audio.js',
    './game-core.js',
    './game-fx.js',
    './game-gate.js',
    './game-memory.js',
    './game.js',
    './phonetics.js',
    './kana-match.js',
    './phonetics-quiz-data.js',
    './reading.js',
    './reading-alts.js',
    './verb-index.js',
    './verb-forms.js',
    './desk-sfx.js',
    './grammar.js',
    './dictionary.js',
    // Stroke order: the drawing code and Kana Origins' 92 kana (~27KB). The Dictionary's kanji
    // strokes (strokes/kNN.json) are saved as they are used, like kanji-index.js.
    './stroke-draw.js',
    './kana-strokes.js',
    './dashboard.js',
    './settings.js',
    './settings-popup.js',
    './hub-i18n-strings.js',
    './welcome.css',
    './welcome.js',
    './frame.js',
    './welcome-i18n-strings.js',
    './game-i18n-strings.js',
    './phonetics-i18n-strings.js',
    './reading-i18n-strings.js',
    './grammar-i18n-strings.js',
    './dictionary-i18n-strings.js',
    './dashboard-i18n-strings.js',
    './settings-i18n-strings.js',
    './credits-i18n-strings.js',
    './privacy-i18n-strings.js',
    './terms-i18n-strings.js',
    './reset-password-i18n-strings.js',
];

const LOCAL = ['localhost', '127.0.0.1'].includes(self.location.hostname);
const ORIGIN = self.location.origin;
const STATE_CACHE = 'khanjp-state';
const RELEASE_PREFIX = 'khan-japanese-';   // error-report.js reads the version out of this name
const STATE_KEY = ORIGIN + '/__release';
const PIN_KEY = ORIGIN + '/__pin/';
const PROBE = ORIGIN + '/manifest.json';
const FILE_TIMEOUT = 30000;
const NAV_WAIT = 800;
const PROBE_FRESH = 1000;
const LIVE_WAIT = 5000;        // for a page straight from the network, before a saved one is used
const SAME_RELEASE = 20000;    // far more than one deployment's spread, far less than a build takes
const PARALLEL = 8;
// Same byte count means same file for a compressed binary, so these are copied into a new release
// without being downloaded again. Never text: a colour edit leaves a stylesheet the same size.
const BINARY = /\.(png|jpe?g|webp|gif|ico|woff2?)$/i;
const PASS_THROUGH = /\.(mp3|ogg|wav|m4a|mp4|webm)$|^\/sw\.js$|^\/\.well-known\//i;

const cacheOf = (stamp) => caches.open(RELEASE_PREFIX + stamp);
const stampOf = (response) => Date.parse(response.headers.get('last-modified') || '') || 0;
const sameRelease = (a, b) => Math.abs(a - b) <= SAME_RELEASE;
const newerRelease = (a, b) => a - b > SAME_RELEASE;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// One file, one key. The query and hash are dropped: they can carry sign-in codes, and no file
// here differs by them.
function keyOf(url) {
    let path = url.pathname;
    if (path.endsWith('/')) path += 'index.html';
    else if (!/\.[a-z0-9]+$/i.test(path)) path += '.html';   // GitHub Pages serves /grammar too
    return ORIGIN + path;
}

// A fetched body is already decoded, and `no-cache` is what stops the renderer's memory cache
// handing one release's stylesheet to the next release's page for GitHub's ten minutes.
function servable(response) {
    const headers = new Headers(response.headers);
    headers.set('cache-control', 'no-cache');
    headers.delete('content-encoding');
    headers.delete('content-length');
    return new Response(response.body, { status: 200, headers });
}

let stateMemo = null;
async function getState() {
    if (stateMemo) return stateMemo;
    const saved = await (await caches.open(STATE_CACHE)).match(STATE_KEY);
    stateMemo = saved ? await saved.json() : null;
    return stateMemo;
}

// { current, previous, seen }. Merged, so a check and a download finishing together keep both.
async function setState(patch) {
    await getState();
    stateMemo = { ...stateMemo, ...patch };
    await (await caches.open(STATE_CACHE)).put(STATE_KEY, new Response(JSON.stringify(stateMemo)));
    return stateMemo;
}

// Records a stamp the site answered with, and returns the one name its release goes by here.
// Open pages are told of a newer one at once: one not in use can move without waiting for the
// download.
async function noteSeen(stamp) {
    const state = await getState();
    if (!stamp || !state) return stamp;
    for (const known of [state.seen, state.current]) if (known && sameRelease(stamp, known)) return known;
    if (newerRelease(stamp, Math.max(state.seen || 0, state.current))) {
        await setState({ seen: stamp });
        await tellPages();
    }
    return stamp;
}

async function tellPages() {
    const pages = await self.clients.matchAll({ type: 'window' });
    pages.forEach((page) => page.postMessage({ type: 'khanjp-release-ready' }));
}

// Pins are written down as well as remembered, because the browser stops an idle worker freely.
const pinMemo = new Map();
function setPin(clientId, stamp) {
    pinMemo.set(clientId, Promise.resolve(stamp));
    return caches.open(STATE_CACHE).then((c) => c.put(PIN_KEY + clientId, new Response(String(stamp))));
}

function getPin(clientId) {
    if (!clientId) return Promise.resolve(0);
    if (!pinMemo.has(clientId)) {
        pinMemo.set(clientId, caches.open(STATE_CACHE)
            .then((c) => c.match(PIN_KEY + clientId))
            .then(async (saved) => (saved ? Number(await saved.text()) : 0)));
    }
    return pinMemo.get(clientId);
}

async function fetchFile(url, method) {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), FILE_TIMEOUT);
    try {
        const response = await fetch(url, { method, cache: 'no-store', signal: abort.signal });
        return { response, body: method === 'HEAD' || !response.ok ? null : await response.blob() };
    } finally {
        clearTimeout(timer);
    }
}

// Puts one file of release `stamp` into `target`, or throws.
async function saveFile(url, stamp, target, from) {
    if (await target.match(url, { ignoreVary: true })) return;   // an interrupted attempt got it

    if (from && BINARY.test(url)) {
        const held = await from.match(url, { ignoreVary: true });
        if (held) {
            const { response } = await fetchFile(url, 'HEAD');
            const body = await held.blob();
            if (response.ok && sameRelease(stampOf(response), stamp)
                && Number(response.headers.get('content-length')) === body.size) {
                await target.put(url, new Response(body, { headers: response.headers }));
                return;
            }
        }
    }

    const { response, body } = await fetchFile(url, 'GET');
    if (response.status === 404 && url !== ORIGIN + '/index.html') return;   // deleted from the site
    if (response.status !== 200) throw new Error('HTTP ' + response.status + ' for ' + url);
    if (!sameRelease(stampOf(response), stamp)) throw new Error('another release answered for ' + url);
    await target.put(url, new Response(body, { headers: response.headers }));
}

async function downloadRelease(stamp, state) {
    const target = await cacheOf(stamp);
    const from = state ? await cacheOf(state.current) : null;
    const urls = new Set(APP_SHELL.map((path) => keyOf(new URL(path, ORIGIN + '/'))));
    if (from) (await from.keys()).forEach((request) => urls.add(request.url));   // what this visitor has used

    const queue = [...urls];
    let failure = null;
    await Promise.all(Array.from({ length: PARALLEL }, async () => {
        while (queue.length && !failure) {
            try { await saveFile(queue.shift(), stamp, target, from); } catch (e) { failure = e; }
        }
    }));
    if (failure) throw failure;
}

// Open pages keep the release they are pinned to; everything else but the last two goes.
async function tidy(state) {
    const keep = new Set([state.current, state.previous].filter(Boolean).map(String));
    const live = new Set((await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).map((c) => c.id));
    const store = await caches.open(STATE_CACHE);
    for (const request of await store.keys()) {
        if (!request.url.startsWith(PIN_KEY)) continue;
        const id = request.url.slice(PIN_KEY.length);
        const stamp = await getPin(id);
        // A page still loading is not listed as a client yet, and it can only be on these two.
        if (live.has(id)) keep.add(String(stamp));
        else if (!keep.has(String(stamp))) {
            await store.delete(request);
            pinMemo.delete(id);
        }
    }
    for (const name of await caches.keys()) {
        if (!name.startsWith(RELEASE_PREFIX)) continue;
        const stamp = name.slice(RELEASE_PREFIX.length);
        // Not a number: a cache of the older designs (khan-japanese-v244). Newer: still arriving.
        if (!/^\d+$/.test(stamp) || (Number(stamp) < state.current && !keep.has(stamp))) await caches.delete(name);
    }
}

// What is the newest stamp? One HEAD shared by everyone asking at once; an answer is reused for
// PROBE_FRESH ms unless `fresh` is set. Throws offline.
let probeMemo = null;
function probeLatest(fresh) {
    if (probeMemo && (probeMemo.pending || (!fresh && Date.now() - probeMemo.at < PROBE_FRESH))) return probeMemo.stamp;
    const memo = { at: 0, pending: true };
    memo.stamp = fetchFile(PROBE, 'HEAD').then(({ response }) => {
        memo.at = Date.now();
        return stampOf(response);
    }).finally(() => { memo.pending = false; });
    memo.stamp.catch(() => { if (probeMemo === memo) probeMemo = null; });
    probeMemo = memo;
    return memo.stamp;
}

// A release that answered one of its files with another release's: never served live again.
let edgeBehind = 0;

// The page from release `wanted` or a newer one, straight from the network; else from what has
// been saved of `wanted` so far; else null, to use the last whole release.
async function liveNavigation(event, key, wanted) {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), LIVE_WAIT);
    let response = null;
    try {
        response = await fetch(event.request.url, { cache: 'no-store', credentials: 'same-origin', redirect: 'manual', signal: abort.signal });
    } catch (e) {
        return null;   // offline, or as good as: only a whole release will work
    } finally {
        clearTimeout(timer);
    }
    const stamp = stampOf(response);
    if (response.status !== 200 || response.type !== 'basic' || newerRelease(wanted, stamp)) {
        const saved = await (await cacheOf(wanted)).match(key, { ignoreVary: true });
        if (!saved) return null;
        if (event.resultingClientId) event.waitUntil(setPin(event.resultingClientId, wanted));
        return servable(saved);
    }
    const latest = sameRelease(stamp, wanted) ? wanted : await noteSeen(stamp);
    if (event.resultingClientId) event.waitUntil(setPin(event.resultingClientId, latest));
    const copy = response.clone();
    event.waitUntil(cacheOf(latest).then((c) => c.put(key, copy)).catch(() => {}));
    return servable(response);
}

async function checkForRelease() {
    for (let attempt = 0; attempt < 3; attempt++) {
        if (attempt) await pause(3000);
        let latest;
        try { latest = await noteSeen(await probeLatest(attempt > 0)); } catch (e) { return; }   // offline
        const state = await getState();
        // Not newer includes OLDER: a CDN edge behind the others must not roll a visitor back.
        if (!latest || (state && !newerRelease(latest, state.current))) return;
        try {
            await downloadRelease(latest, state);
        } catch (e) {
            continue;   // what is current stays current
        }
        const next = await setState({ current: latest, previous: state ? state.current : 0 });
        await tellPages();
        await tidy(next);
        return;
    }
}

let checking = null;
let lastCheck = 0;
function update() {
    if (checking) return checking;
    if (Date.now() - lastCheck < 1000) return Promise.resolve();   // the navigation just asked
    checking = checkForRelease().catch(() => {}).finally(() => {
        checking = null;
        lastCheck = Date.now();
    });
    return checking;
}

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        // Only a browser with no release downloads one here; otherwise the working worker does it.
        if (!LOCAL && !(await getState().catch(() => null))) await update();
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

async function answer(event, url, navigating) {
    const { request } = event;
    const key = keyOf(url);
    let stamp = 0;
    try {
        const state = await getState();
        if (navigating) {
            stamp = state ? state.current : 0;
            if (stamp) {
                const probed = await Promise.race([probeLatest().catch(() => 0), pause(NAV_WAIT).then(() => 0)]);
                // A slow answer, or an older edge's, does not undo what has already been shown.
                const wanted = Math.max(await noteSeen(probed), state.seen || 0);
                if (newerRelease(wanted, stamp) && wanted !== edgeBehind) {
                    const live = await liveNavigation(event, key, wanted);
                    if (live) return live;
                }
            }
            if (stamp && event.resultingClientId) event.waitUntil(setPin(event.resultingClientId, stamp));
        } else {
            stamp = (await getPin(event.clientId)) || (state ? state.current : 0);
        }
        if (stamp) {
            const saved = await (await cacheOf(stamp)).match(key, { ignoreVary: true });
            if (saved) return servable(saved);
        }
    } catch (e) {
        stamp = 0;   // storage unavailable (some private modes): behave like a plain website
    }

    try {
        const response = await fetch(request, navigating ? undefined : { cache: 'no-cache' });
        if (response.status !== 200 || response.type !== 'basic') return response;
        // Kept only if it really is a file of the release this page is on.
        if (stamp && sameRelease(stampOf(response), stamp)) {
            const copy = response.clone();
            event.waitUntil(cacheOf(stamp).then((c) => c.put(key, copy)).catch(() => {}));
        } else if (stamp && !navigating && event.clientId) {
            // A page opened live on a release not saved whole yet, given another release's file.
            const state = await getState().catch(() => null);
            if (stamp > (state ? state.current : 0)) {
                // Newer than the page: the site has moved on again, and the reload gets that one.
                if (newerRelease(stampOf(response), stamp)) await noteSeen(stampOf(response));
                else edgeBehind = stamp;
                event.waitUntil(self.clients.get(event.clientId)
                    .then((page) => page && page.postMessage({ type: 'khanjp-release-mixed', stamp }))
                    .catch(() => {}));
            }
        }
        return response.redirected ? response : servable(response);
    } catch (e) {
        // Offline before this version's first download: anything an older cache still holds.
        const saved = await caches.match(key, { ignoreVary: true }).catch(() => null);
        if (saved) return servable(saved);
        throw e;
    }
}

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (LOCAL || request.method !== 'GET' || request.headers.has('range')) return;
    const url = new URL(request.url);
    if (url.origin !== ORIGIN || PASS_THROUGH.test(url.pathname)) return;
    const navigating = request.mode === 'navigate';
    event.respondWith(answer(event, url, navigating));
    // Here as well as from the page, so a release with a broken script can still be replaced.
    if (navigating) event.waitUntil(update());
});

// pwa-register.js asks which release it is on ('status'), or asks for a check first ('check').
self.addEventListener('message', (event) => {
    const type = event.data && event.data.type;
    const page = event.source;
    if (LOCAL || !page || (type !== 'khanjp-check' && type !== 'khanjp-status')) return;
    event.waitUntil((async () => {
        if (type === 'khanjp-check') await update();
        const state = await getState();
        const seen = (state && state.seen) || 0;
        page.postMessage({
            type: 'khanjp-release',
            current: state ? state.current : 0,
            newest: Math.max(state ? state.current : 0, seen === edgeBehind ? 0 : seen),
            mine: await getPin(page.id),
        });
    })().catch(() => {}));
});
