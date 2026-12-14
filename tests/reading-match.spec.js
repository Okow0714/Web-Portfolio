// Dokkai Reader's voice matcher, driven with a fake SpeechRecognition the way a phone delivers
// results: one final transcript per sentence, written in whatever orthography the recognizer
// likes. Every case here stalled the cursor before 2026-12-15 (proved by replaying the same
// transcripts against the previous build):
//   - a same-sounding word in other kanji (先生 heard as 先制), fixed by reading-alts.js
//   - a word the passage writes in kana arriving in kanji (たくさん as 沢山)
//   - numbers in digits (一度や二度 as 1度や2度)
//   - an all-kana sentence opening with the kana the last one ended on (…てい/ました then いまは),
//     whose い was eaten as a "repeat" of the previous word
// and one guard the other way: a particle must never gain a kanji spelling (は as 羽, て as 手),
// or it finds itself inside the next word (手伝って) and drags the cursor on.
module.exports = async function run(page, assert, baseUrl) {
    await page.addInitScript(() => {
        navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error('no mic in test'));
        class FakeRec { constructor() { window.__rec = this; } start() { this.started = true; } stop() {} abort() {} }
        window.SpeechRecognition = FakeRec; window.webkitSpeechRecognition = FakeRec;
        window.__say = text => window.__rec.onresult({ resultIndex: 0,
            results: [Object.assign([{ transcript: text, confidence: 0.9 }], { isFinal: true })] });
        window.__cursor = () => { const els = [...document.querySelectorAll('#reader-passage .reader-word')];
            const i = els.findIndex(e => e.classList.contains('current')); return i === -1 ? els.length : i; };
    });

    // Reads a text aloud sentence by sentence; `heard(sentence, words)` says what the phone wrote.
    async function readAloud(textId, heard) {
        await page.goto(`${baseUrl}/reading.html?text=${textId}`);
        await page.waitForFunction(() => document.querySelectorAll('#reader-passage .reader-word').length > 0);
        await page.evaluate(() => document.getElementById('reader-mic-btn').click());
        await page.waitForFunction(() => window.__rec && window.__rec.started);
        const words = await page.evaluate(id => {
            for (const t of READING_TRACKS) for (const l of t.levels) for (const x of l.texts) if (x.id === id) return x.words;
        }, textId);
        let start = 0;
        for (let i = 0; i < words.length; i++) {
            if (!/[。！？]/.test(words[i].surface) && i < words.length - 1) continue;
            const ws = words.slice(start, i + 1);
            const plain = ws.map(w => w.surface).join('');
            await page.evaluate(t => window.__say(t), heard(plain, ws));
            const cur = await page.evaluate(() => window.__cursor());
            assert.ok(cur > i - 1, `${textId}: after hearing 「${heard(plain, ws)}」 the cursor stopped at 「${(words[cur] || {}).surface}」`);
            start = i + 1;
            if (cur >= words.length) break;
        }
        // Moving on is not enough: the old matcher stepped over a word it could not place and
        // filed it under Skipped Words, though it had been read correctly.
        const skipped = await page.evaluate(() => [...document.querySelectorAll('#skipped-list li')].map(li => li.textContent.trim()));
        assert.deepStrictEqual(skipped, [], `${textId}: words read correctly were filed as skipped: ${skipped.join(', ')}`);
    }

    await readAloud('foundation-l6-3', s => s.replace(/先生/g, '先制'));
    await readAloud('foundation-l1-1', s => s.replace('たくさん', '沢山').replace('楽しみ', '愉しみ'));
    await readAloud('advanced-l6-2', s => s.replace('一度や二度', '1度や2度'));
    await readAloud('foundation-l8-2', (s, ws) => ws.map(w => w.sym ? w.surface : w.reading).join(''));

    const alts = await page.evaluate(() => READING_ALTS);
    for (const p of ['は|は', 'て|て', 'に|に', 'を|を', 'が|が', 'ました|ました', 'い|い', 'です|です'])
        assert.ok(!alts[p], `the grammar piece ${p.split('|')[0]} must have no other spelling, has ${alts[p]}`);
    console.log(`      reader matcher: homophones, kana-as-kanji, digits and all-kana repeats all advance; ${Object.keys(alts).length} words carry other spellings, no particle does`);
};
