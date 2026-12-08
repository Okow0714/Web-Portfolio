// Kana Origins' progress follows the account (migration 015, origins_progress; origins.js syncNow()).
//
// No real account is involved: a session is planted where supabase-js keeps it, and every request
// to the project is answered from memory here, so each rule of the merge can be driven on purpose.
// What is pinned:
//   - signed-out work merges UP into the account and nothing is subtracted (a legacy store with a
//     bare total becomes this browser's own counter; records keep the higher score; drawings keep
//     the higher best and try count);
//   - points from two browsers ADD UP: two contexts share one database, play separately, and the
//     account ends with both totals -- a single total merged by max would keep only one of them;
//   - a copy last merged with ANOTHER account is replaced, never uploaded into this one;
//   - a copy older than the account's reset stamp is dropped, not uploaded back;
//   - a finished typing round is written to the account without a reload;
//   - with the table missing (015 not run) the page keeps working on the device copy;
//   - signed out, the page never asks for the table at all.
const KEY = 'sb-upjcknjkzfhvejpdkaez-auth-token';
const UID = '11111111-2222-4333-8444-555555555555';
const OTHER = '99999999-8888-4777-8666-555555555555';

function session(uid) {
    const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
    const exp = Math.floor(Date.now() / 1000) + 24 * 3600;
    const jwt = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: uid, aal: 'aal1', exp, role: 'authenticated', email: 'learner@example.com', session_id: 's1' }) + '.sig';
    return {
        access_token: jwt, token_type: 'bearer', expires_in: 24 * 3600, expires_at: exp, refresh_token: 'r',
        user: { id: uid, aud: 'authenticated', role: 'authenticated', email: 'learner@example.com', factors: [], app_metadata: {}, user_metadata: {} },
    };
}

// one in-memory database, shared by every context of a scenario
function fakeDb() {
    const db = { row: null, missing: false, gets: 0, writes: [] };
    db.handle = async route => {
        const req = route.request(), url = req.url(), method = req.method();
        if (url.includes('/auth/v1/')) {
            if (url.includes('/auth/v1/user')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(session(UID).user) });
            return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
        }
        if (!url.includes('/rest/v1/origins_progress')) {
            // every other table: empty reads, accepted writes
            return route.fulfill({ status: method === 'GET' ? 200 : 201, contentType: 'application/json', body: method === 'GET' ? '[]' : '' });
        }
        if (db.missing) return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ code: 'PGRST205', message: "Could not find the table 'public.origins_progress' in the schema cache" }) });
        if (method === 'GET') {
            db.gets++;
            return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(db.row ? [db.row] : []) });
        }
        if (method === 'POST') {
            const body = JSON.parse(req.postData());
            const r = Array.isArray(body) ? body[0] : body;
            db.writes.push(r);
            db.row = Object.assign({ reset_at: null }, db.row, r);
            return route.fulfill({ status: 201, contentType: 'application/json', body: '' });
        }
        return route.fulfill({ status: 405, body: '' });
    };
    return db;
}

async function open(browser, baseUrl, db, { uid = UID, local = {}, hash = '#practice' } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
    await ctx.addInitScript(([key, sess, local]) => {
        if (sessionStorage.getItem('planted')) return;          // plant once, survive reloads
        sessionStorage.setItem('planted', '1');
        for (const k of ['intro', 'wall', 'scripts']) localStorage.setItem('khanjp-tour-origins-' + k, '1');
        if (sess) localStorage.setItem(key, JSON.stringify(sess));
        for (const [k, v] of Object.entries(local)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    }, [KEY, uid ? session(uid) : null, local]);
    await ctx.route('https://upjcknjkzfhvejpdkaez.supabase.co/**', db.handle);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(baseUrl + '/origins.html' + hash, { waitUntil: 'networkidle' });
    return { ctx, page, errors };
}
const store = (page, k) => page.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
const settle = page => page.waitForTimeout(400);

module.exports = async function run(page, assert, baseUrl) {
    const browser = page.context().browser();

    // --- 1. signed-out work merges up; nothing is subtracted
    {
        const db = fakeDb();
        db.row = {
            typing: { xp: 50, xpBy: { phone01: 50 }, best: { 'kana|1|1': { s: 300, k: 80, a: 97 }, 'hira|0|0': { s: 40, k: 20, a: 90 } }, hist: [{ s: 50, l: 2, t: 1000 }] },
            drawing: { 'あ': [60, 5], 'い': [90, 1] }, reset_at: null,
        };
        const { ctx, page: p, errors } = await open(browser, baseUrl, db, { local: {
            // written before the sync existed: a bare total, rounds without times
            'khanjp-origins-typing': { xp: 100, best: { 'kana|1|1': { s: 200, k: 70, a: 95 }, 'kata|2|3': { s: 90, k: 30, a: 99 } }, hist: [{ s: 100, l: 3 }] },
            'khanjp-origins-draw': { 'あ': [80, 2], 'う': [40, 1] },
        } });
        await settle(p);
        const dev = await p.evaluate(() => localStorage.getItem('khanjp-origins-device'));
        const t = await store(p, 'khanjp-origins-typing'), d = await store(p, 'khanjp-origins-draw');
        assert.ok(dev && dev.length >= 6, 'the browser gets a random label');
        assert.deepStrictEqual(t.xpBy, { phone01: 50, [dev]: 100 }, 'the old total becomes this browser\'s counter beside the phone\'s');
        assert.strictEqual(t.xp, 150, 'points from both add up');
        assert.strictEqual(t.best['kana|1|1'].s, 300, 'a record keeps the higher score');
        assert.ok(t.best['hira|0|0'] && t.best['kata|2|3'], 'records only one side had are kept');
        assert.strictEqual(t.hist.length, 2, 'recent rounds are a union');
        assert.deepStrictEqual(d, { 'あ': [80, 5], 'い': [90, 1], 'う': [40, 1] }, 'drawing keeps the higher best and the higher try count');
        assert.strictEqual(db.writes.length, 1, 'the merge is written back once');
        assert.deepStrictEqual(db.row.typing.xpBy, t.xpBy, 'the account holds the merged counters');
        assert.deepStrictEqual(db.row.drawing, d, 'the account holds the merged drawings');
        assert.deepStrictEqual(await store(p, 'khanjp-origins-owner'), { u: UID, r: null }, 'the copy now belongs to this account');
        // the panels show the merged numbers without a reload
        assert.ok(/150/.test(await p.textContent('#ty-side')), 'typing panel shows 150 points');
        // あ 80, い 90, う 40: two learned (70 and up), three tried, average 70
        const hira = await p.textContent('#pr-progress .p-hira');
        assert.ok(/2 \/ 46/.test(hira) && /3\D[^0-9]*70/.test(hira), 'drawing progress shows the merged kana: ' + hira);

        // a finished round is written to the account on its own
        const before = db.writes.length;
        await p.click('#ty-in');
        for (let i = 0; i < 2; i++) {   // type what is asked: the hint prints each prompt's romaji
            const roma = await p.$$eval('#ty-word .u small', es => es.map(e => e.textContent).join(''));
            await p.keyboard.type(roma, { delay: 20 });
        }
        await p.click('#ty-go');
        await p.waitForFunction(() => !document.getElementById('ty-result').hidden, null, { timeout: 5000 });
        await p.waitForTimeout(2200);
        assert.ok(db.writes.length > before, 'a typing round is uploaded without a reload');
        const last = db.writes[db.writes.length - 1].typing;
        assert.ok(last.xpBy[dev] > 100 && last.xp === last.xpBy[dev] + 50, 'the round adds to this browser\'s counter only');
        assert.ok(last.hist.some(h => h.t > 1e12), 'the new round carries its time');
        assert.deepStrictEqual(errors, [], 'no page errors (merge)');
        await ctx.close();
    }

    // --- 2. two browsers playing between syncs: both totals survive
    {
        const db = fakeDb();
        const a = await open(browser, baseUrl, db, { local: { 'khanjp-origins-typing': { xp: 0, xpBy: { laptop1: 120 }, best: {}, hist: [] } } });
        const b = await open(browser, baseUrl, db, { local: { 'khanjp-origins-typing': { xp: 0, xpBy: { phone02: 70 }, best: {}, hist: [] } } });
        await settle(a.page); await settle(b.page);
        await a.page.reload({ waitUntil: 'networkidle' }); await settle(a.page);
        const ta = await store(a.page, 'khanjp-origins-typing');
        assert.strictEqual(db.row.typing.xp, 190, 'the account holds both browsers\' points (120 + 70)');
        assert.strictEqual(ta.xp, 190, 'and the first browser sees them after its next sync');
        await a.ctx.close(); await b.ctx.close();
    }

    // --- 3. a copy last merged with ANOTHER account is replaced, never uploaded
    {
        const db = fakeDb();
        db.row = { typing: { xp: 10, xpBy: { x: 10 }, best: {}, hist: [] }, drawing: { 'か': [70, 1] }, reset_at: null };
        const { ctx, page: p } = await open(browser, baseUrl, db, { local: {
            'khanjp-origins-owner': { u: OTHER, r: null },
            'khanjp-origins-typing': { xp: 999, xpBy: { y: 999 }, best: {}, hist: [] },
            'khanjp-origins-draw': { 'さ': [100, 9] },
        } });
        await settle(p);
        assert.strictEqual((await store(p, 'khanjp-origins-typing')).xp, 10, 'the device now shows this account\'s points');
        assert.deepStrictEqual(await store(p, 'khanjp-origins-draw'), { 'か': [70, 1] }, 'and this account\'s drawings');
        assert.ok(!db.writes.some(w => w.typing.xp === 999 || (w.drawing || {})['さ']), 'the other person\'s progress never reaches this account');
        await ctx.close();
    }

    // --- 4. a copy older than the account's reset stamp is dropped, not uploaded back
    {
        const db = fakeDb();
        db.row = { typing: {}, drawing: {}, reset_at: '2026-12-08T10:00:00.000000+00:00' };
        const { ctx, page: p } = await open(browser, baseUrl, db, { local: {
            'khanjp-origins-owner': { u: UID, r: null },
            'khanjp-origins-typing': { xp: 500, xpBy: { z: 500 }, best: {}, hist: [] },
            'khanjp-origins-draw': { 'た': [88, 3] },
        } });
        await settle(p);
        assert.strictEqual((await store(p, 'khanjp-origins-typing')).xp, 0, 'points from before the reset are gone');
        assert.deepStrictEqual(await store(p, 'khanjp-origins-draw'), {}, 'drawings from before the reset are gone');
        assert.ok(!db.writes.some(w => w.typing && w.typing.xp), 'nothing from before the reset is uploaded');
        assert.deepStrictEqual(await store(p, 'khanjp-origins-owner'), { u: UID, r: db.row.reset_at }, 'the device remembers the stamp it has seen');
        await ctx.close();
    }

    // --- 5. migration 015 not run: the device copy carries on alone
    {
        const db = fakeDb();
        db.missing = true;
        const local = { 'khanjp-origins-typing': { xp: 42, best: {}, hist: [] }, 'khanjp-origins-draw': { 'な': [75, 2] } };
        const { ctx, page: p, errors } = await open(browser, baseUrl, db, { local });
        await settle(p);
        assert.strictEqual((await store(p, 'khanjp-origins-typing')).xp, 42, 'local points untouched');
        assert.deepStrictEqual(await store(p, 'khanjp-origins-draw'), local['khanjp-origins-draw'], 'local drawings untouched');
        assert.strictEqual(await store(p, 'khanjp-origins-owner'), null, 'no owner is claimed when nothing was merged');
        assert.ok(/42/.test(await p.textContent('#ty-side')), 'the panel still shows the device\'s points');
        assert.deepStrictEqual(errors, [], 'no page errors (table missing)');
        await ctx.close();
    }

    // --- 6. signed out: the table is never asked for
    {
        const db = fakeDb();
        const { ctx, page: p } = await open(browser, baseUrl, db, { uid: null, local: { 'khanjp-origins-draw': { 'ま': [50, 1] } } });
        await settle(p);
        assert.strictEqual(db.gets + db.writes.length, 0, 'no request to origins_progress without a session');
        await ctx.close();
    }
};
