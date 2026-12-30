// Verification: «لعبة أبو سعد — دعوة قصر باور» as an in-phone call inside /phone
// Run: node .verify-game.mjs   (dev server expected on http://localhost:5199)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire('C:/Users/MOH/Documents/GG/mesh/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.VERIFY_BASE || 'http://localhost:5199';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SHOTS = path.join(ROOT, '.verify-shots');
fs.mkdirSync(SHOTS, { recursive: true });

const script = JSON.parse(fs.readFileSync(path.join(ROOT, 'components/abuSaad/game/callScript.json'), 'utf8'));
const folders = JSON.parse(fs.readFileSync(path.join(ROOT, 'components/abuSaad/game/voiceFolders.json'), 'utf8'));
const voiceFiles = JSON.parse(fs.readFileSync(path.join(ROOT, 'components/abuSaad/game/voiceFiles.json'), 'utf8'));

const CORRECT = script.questions.map(q => q.options.find(o => o.kind === 'correct'));
const Q1_WRONG = script.questions[0].options.find(o => o.kind === 'wrong' && o.severity !== 'harsh');
const Q1_FIX = Q1_WRONG.recovery.find(r => r.kind === 'fix');

let pass = 0, fail = 0;
const failures = [];
function ok(name, cond, extra = '') {
    if (cond) { pass++; console.log(`PASS  ${name}`); }
    else { fail++; failures.push(name); console.log(`FAIL  ${name}${extra ? ' — ' + extra : ''}`); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shotPath = name => path.join(SHOTS, name);

async function waitFor(page, spec = {}, timeout = 30000) {
    const { stage, step, q, ending, audio, mode, autoSkip = false } = spec;
    const t0 = Date.now();
    let last = null;
    for (;;) {
        last = await page.evaluate(() => {
            const r = document.querySelector('.agc-root');
            if (!r) return null;
            return {
                stage: r.dataset.stage, step: r.dataset.step, q: Number(r.dataset.q),
                score: Number(r.dataset.score), anger: Number(r.dataset.anger),
                ending: r.dataset.ending || '', audio: r.dataset.audio || '', mode: r.dataset.mode || '',
            };
        });
        if (last) {
            const match = (!stage || last.stage === stage)
                && (!step || last.step === step)
                && (q === undefined || last.q === q)
                && (!ending || last.ending === ending)
                && (!audio || last.audio === audio)
                && (!mode || last.mode === mode);
            if (match) return last;
        }
        if (autoSkip && last && last.stage === 'inCall') {
            await page.evaluate(() => { const b = document.querySelector('.agc-skip'); if (b) b.click(); });
        }
        if (Date.now() - t0 > timeout) {
            throw new Error(`waitFor timeout ${JSON.stringify(spec)} (last=${JSON.stringify(last)})`);
        }
        await sleep(85);
    }
}

async function pickChoice(page, id) {
    const sel = `.agc-choice[data-choice-id="${id}"]`;
    await page.waitForSelector(sel, { visible: true, timeout: 10000 });
    await page.evaluate(s => { const el = document.querySelector(s); if (el) el.scrollIntoView({ block: 'center' }); }, sel);
    await sleep(80);
    await page.click(sel);
}

async function screenShot(page, name) {
    const el = await page.$('.asp-screen');
    if (el) await el.screenshot({ path: shotPath(name) });
    else await page.screenshot({ path: shotPath(name) });
}

async function waitGone(page, sel, timeout = 6000) {
    await page.waitForFunction(s => !document.querySelector(s), { timeout }, sel);
}

/* test-only: shorten the 60s ring timers so functional flows run fast (real timing is verified in Flow T) */
async function shortenRingTimers(page, firstMs = 300, callbackMs = 600000) {
    await page.evaluateOnNewDocument((a, b) => {
        window.__ABU_SAAD_FIRST_RING_MS__ = a;
        window.__ABU_SAAD_CALLBACK_MS__ = b;
    }, firstMs, callbackMs);
}

function attachErrors(page, bag) {
    page.on('pageerror', err => bag.pageErrors.push(String(err)));
    page.on('console', msg => {
        if (msg.type() !== 'error') return;
        const txt = msg.text();
        if (/Failed to load resource|net::ERR|status of 404/i.test(txt)) return; // voice probe misses are expected without recordings
        bag.consoleErrors.push(txt);
    });
}

function wavSilence(seconds = 0.8, rate = 16000) {
    const n = Math.floor(seconds * rate);
    const buf = Buffer.alloc(44 + n * 2);
    buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
    buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
    buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
    buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
    return buf;
}

const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--mute-audio', '--lang=ar-SA'],
    defaultViewport: { width: 1360, height: 1000, deviceScaleFactor: 1 },
});
let tempWav = null;

try {
    /* ======================= FLOW A — desktop / incoming + full correct run ======================= */
    const errorsA = { pageErrors: [], consoleErrors: [] };
    const page = await browser.newPage();
    attachErrors(page, errorsA);
    await shortenRingTimers(page);
    await page.goto(BASE + '/phone', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.asp-screen', { timeout: 30000 });
    await page.waitForSelector('.agc-root[data-stage="ringing"][data-mode="incoming"]', { visible: true, timeout: 15000 });
    await sleep(350);

    ok('A1: incoming call from شونق appears automatically inside the phone', true);
    ok('A2: no standalone game header button', await page.evaluate(() => !document.querySelector('.asp-shell-game')));
    ok('A3: incoming UI shows caller شونق + «أبو شايع»', await page.evaluate(() => {
        const n = document.querySelector('.agc-inc-name')?.textContent?.trim();
        const a = document.querySelector('.agc-inc-alias')?.textContent || '';
        const hasAccept = !!document.querySelector('.agc-accept');
        const hasDecline = !!document.querySelector('.agc-decline');
        return n === 'شونق' && a.includes('أبو شايع') && hasAccept && hasDecline;
    }));
    const fit = await page.evaluate(() => {
        const s = document.querySelector('.asp-screen')?.getBoundingClientRect();
        const r = document.querySelector('.agc-root')?.getBoundingClientRect();
        if (!s || !r) return null;
        return { dw: Math.abs(s.width - r.width), dh: Math.abs(s.height - r.height), dx: Math.abs(s.left - r.left), dy: Math.abs(s.top - r.top) };
    });
    ok('A4: call overlay fills the phone screen exactly', !!fit && fit.dw < 2 && fit.dh < 2 && fit.dx < 2 && fit.dy < 2, JSON.stringify(fit));
    await screenShot(page, 'v2-01-incoming.png');

    // decline → missed call banner on lock screen
    await page.click('.agc-decline');
    await waitGone(page, '.agc-root');
    await page.waitForSelector('.asp-lock-missed', { visible: true, timeout: 4000 });
    ok('A5: declining returns to lock screen with missed-call banner', await page.evaluate(() => {
        const m = document.querySelector('.asp-lock-missed');
        return !!m && /شونق/.test(m.textContent || '') && /فائتة/.test(m.textContent || '');
    }));
    await sleep(650);
    await screenShot(page, 'v2-02-missed.png');

    // tap missed banner → rings again → accept
    await page.click('.asp-lock-missed');
    await page.waitForSelector('.agc-root[data-stage="ringing"][data-mode="incoming"]', { visible: true, timeout: 6000 });
    ok('A6: tapping missed-call banner re-rings شونق', true);
    await page.click('.agc-accept');
    await page.waitForSelector('.agc-root[data-stage="inCall"]', { visible: true, timeout: 6000 });
    const textMode = await waitFor(page, { stage: 'inCall', audio: 'recorded' }, 60000);
    ok('A7: recorded voice for s01 auto-plays to the end', textMode.audio === 'recorded');
    ok('A8: audio chip announces recorded voice + caption shows s01 text', await page.evaluate(() => {
        const chip = document.querySelector('.agc-audio-chip')?.textContent || '';
        const cap = document.querySelector('.agc-caption-text')?.textContent || '';
        return /مسجّل/.test(chip) && cap.trim().length > 5;
    }));
    await screenShot(page, 'v2-03-call.png');

    // Q1 options
    await waitFor(page, { stage: 'inCall', step: 'options', q: 0, autoSkip: true }, 20000);
    // log drawer
    await page.click('.agc-log-toggle');
    await page.waitForSelector('.agc-log.is-open', { visible: true, timeout: 3000 });
    const logCount = await page.evaluate(() => document.querySelectorAll('.agc-log-item').length);
    ok('A9: call log drawer opens with transcript lines', logCount >= 2, `entries=${logCount}`);
    await sleep(350);
    await screenShot(page, 'v2-04-log.png');
    await page.click('.agc-log-close');
    await sleep(320);
    ok('A10: call log closes', await page.evaluate(() => !document.querySelector('.agc-log.is-open')));

    // correct answers for all 5
    for (let i = 0; i < 5; i++) {
        await waitFor(page, { stage: 'inCall', step: 'options', q: i, autoSkip: true }, 25000);
        if (i === 1) {
            await sleep(350);
            await screenShot(page, 'v2-05-options.png');
        }
        await pickChoice(page, CORRECT[i].id);
    }
    const ended = await waitFor(page, { stage: 'ended', ending: 'best', autoSkip: true }, 30000);
    ok('A11: five best answers → best ending with full score', ended.score === 5, JSON.stringify(ended));
    ok('A12: minimal ending screen shows caller, score ٥ / ٥ and both actions', await page.evaluate(() => {
        const title = document.querySelector('.agc-end-hero h2')?.textContent?.trim() || '';
        const ring = document.querySelector('.agc-ring-score-in b')?.textContent?.trim() || '';
        const result = document.querySelector('.agc-end-result b')?.textContent?.trim() || '';
        const hasClose = !!document.querySelector('.agc-close-ended');
        const hasRestart = !!document.querySelector('.agc-restart');
        return title === 'شونق' && ring === '٥' && result.length > 3 && hasClose && hasRestart;
    }));
    await sleep(400);
    await screenShot(page, 'v2-06-ending-best.png');

    // restart from ending → fresh call
    await page.click('.agc-restart');
    const restarted = await waitFor(page, { stage: 'inCall', step: 'playing', q: 0 }, 8000);
    ok('A13: «أعد المكالمة» restarts a clean call', restarted.score === 0 && restarted.anger === 0, JSON.stringify(restarted));

    // end call confirm sheet
    await page.click('.agc-end-call');
    await page.waitForSelector('.agc-confirm', { visible: true, timeout: 3000 });
    await sleep(220);
    await screenShot(page, 'v2-07-confirm-end.png');
    await page.click('.agc-confirm-no');
    ok('A14: cancel keeps the call running', await page.evaluate(() => !!document.querySelector('.agc-root[data-stage="inCall"]')));
    await page.click('.agc-end-call');
    await page.waitForSelector('.agc-confirm', { visible: true, timeout: 3000 });
    await page.click('.agc-confirm-yes');
    await waitGone(page, '.agc-root');
    await page.waitForSelector('.asp-lock-missed', { visible: true, timeout: 5000 });
    ok('A15: hanging up returns to lock screen with missed call', true);

    // phone stays fully usable: unlock → Phone app → شونق contact/recents
    await page.click('.asp-homebar');
    await page.waitForFunction(() => !document.querySelector('.asp-lock.is-active'), { timeout: 5000 });
    await sleep(700);
    await page.click('.asp-dock-app[aria-label="فتح Phone"]');
    await page.waitForSelector('.ap1-ph', { visible: true, timeout: 8000 });
    await sleep(500);
    ok('A16: Phone app opens normally after the call', await page.evaluate(() => {
        const txt = document.querySelector('.ap1-ph')?.textContent || '';
        return txt.includes('شونق') && txt.includes('أبو شايع');
    }));
    await screenShot(page, 'v2-08-phone-app.png');

    // open recents tab → tap شونق → outgoing call inside phone
    await page.evaluate(() => {
        const tabs = Array.from(document.querySelectorAll('.ap1-tabbar button'));
        const t = tabs.find(b => (b.textContent || '').includes('الأخيرة'));
        if (t) t.click();
    });
    await sleep(350);
    await page.screenshot({ path: shotPath('v2-09-phone-recents.png') });
    await page.evaluate(() => {
        const rows = Array.from(document.querySelectorAll('.ap1-ph-row'));
        const row = rows.find(r => (r.querySelector('b')?.textContent || '').includes('شونق'));
        const btn = row?.querySelector('.ap1-ph-rowmain');
        if (btn) btn.click();
    });
    await page.waitForSelector('.agc-root[data-mode="outgoing"]', { visible: true, timeout: 5000 });
    const outgoing = await waitFor(page, { stage: 'inCall', mode: 'outgoing' }, 6000);
    ok('A17: tapping شونق in Phone recents starts an in-phone call (outgoing → connected)', outgoing.stage === 'inCall');

    // wrong answer → recovery (no point), then fix → next question
    await waitFor(page, { stage: 'inCall', step: 'options', q: 0, autoSkip: true }, 20000);
    await pickChoice(page, Q1_WRONG.id);
    const rec = await waitFor(page, { stage: 'inCall', step: 'recovery', q: 0, autoSkip: true }, 25000);
    ok('A18: wrong answer leads to recovery choices without score', rec.score === 0 && rec.anger >= 1, JSON.stringify(rec));
    await sleep(380);
    await screenShot(page, 'v2-10-recovery.png');
    await pickChoice(page, Q1_FIX.id);
    const afterFix = await waitFor(page, { stage: 'inCall', step: 'options', q: 1, autoSkip: true }, 25000);
    ok('A19: apologising/fixing continues to Q2 with no point earned', afterFix.score === 0, JSON.stringify(afterFix));

    // close call and confirm we're back in the Phone app
    await page.click('.agc-end-call');
    await page.waitForSelector('.agc-confirm', { visible: true, timeout: 3000 });
    await page.click('.agc-confirm-yes');
    await waitGone(page, '.agc-root');
    ok('A20: hanging up an outgoing call returns to the Phone app underneath', await page.evaluate(() => !!document.querySelector('.ap1-ph')));

    ok('A21: zero JS page errors during Flow A', errorsA.pageErrors.length === 0, errorsA.pageErrors.join(' | '));
    ok('A22: zero console errors during Flow A', errorsA.consoleErrors.length === 0, errorsA.consoleErrors.join(' | '));
    await page.close();

    /* ======================= FLOW B — mobile 390×844 ======================= */
    const errorsB = { pageErrors: [], consoleErrors: [] };
    const m = await browser.newPage();
    attachErrors(m, errorsB);
    await m.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await shortenRingTimers(m);
    await m.goto(BASE + '/phone', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await m.waitForSelector('.agc-root[data-stage="ringing"]', { visible: true, timeout: 15000 });
    await sleep(400);
    const inView = await m.evaluate(() => {
        const r = document.querySelector('.agc-root')?.getBoundingClientRect();
        const btn = document.querySelector('.agc-accept')?.getBoundingClientRect();
        if (!r || !btn) return null;
        const inPhone = btn.top >= r.top && btn.bottom <= r.bottom && btn.left >= r.left && btn.right <= r.right;
        const visible = r.bottom <= innerHeight + 1 && r.top >= -1;
        return { inPhone, visible, r: { t: r.top, b: r.bottom, w: r.width, h: r.height }, vh: innerHeight };
    });
    ok('B1: mobile 390×844 — incoming call fits viewport and accept button is inside phone', !!inView && inView.inPhone && inView.visible, JSON.stringify(inView));
    await m.screenshot({ path: shotPath('v2-11-mobile-incoming.png') });
    await m.click('.agc-accept');
    await waitFor(m, { stage: 'inCall', step: 'options', q: 0, autoSkip: true }, 25000);
    await sleep(400);
    const mChoices = await m.evaluate(() => {
        const r = document.querySelector('.agc-root')?.getBoundingClientRect();
        const cards = Array.from(document.querySelectorAll('.agc-choice')).map(el => el.getBoundingClientRect());
        if (!r || !cards.length) return null;
        return {
            count: cards.length,
            allInside: cards.every(c => c.left >= r.left - 1 && c.right <= r.right + 1 && c.bottom <= r.bottom + 1 && c.top >= r.top - 1),
            heights: cards.map(c => Math.round(c.height)),
            rootH: Math.round(r.height),
        };
    });
    ok('B2: mobile — all choice cards fully visible inside the phone (no overflow/clipping)', !!mChoices && mChoices.allInside && mChoices.count === 3, JSON.stringify(mChoices));
    await m.screenshot({ path: shotPath('v2-12-mobile-options.png') });
    await pickChoice(m, CORRECT[0].id);
    await waitFor(m, { stage: 'inCall', step: 'options', q: 1, autoSkip: true }, 25000);
    ok('B3: mobile — choosing answer advances to next question', true);
    await m.click('.agc-end-call');
    await m.waitForSelector('.agc-confirm', { visible: true, timeout: 3000 });
    await m.click('.agc-confirm-yes');
    await waitGone(m, '.agc-root');
    ok('B4: mobile — hang up works and shows lock screen', await m.evaluate(() => !!document.querySelector('.asp-lock-missed')));
    ok('B5: mobile — zero JS page errors', errorsB.pageErrors.length === 0, errorsB.pageErrors.join(' | '));
    await m.close();

    /* ======================= FLOW C — all 120 recordings are detected & playable ======================= */
    const recKeys = Object.keys(folders);
    const missingManifest = recKeys.filter(k => !voiceFiles[k]);
    ok('C1: all 120 lines have a detected recording in voiceFiles.json', recKeys.length === 120 && missingManifest.length === 0, `found=${recKeys.length - missingManifest.length}/120`);
    const voiceBase = BASE + '/abu-saad/game/voice/';
    const errorsC = { pageErrors: [], consoleErrors: [] };
    const c = await browser.newPage();
    attachErrors(c, errorsC);
    await c.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    const probeAll = await c.evaluate(async ({ map, base }) => {
        const entries = Object.entries(map);
        const out = { ok: 0, bad: [], dur: 0, minDur: 1e9, maxDur: 0, withDur: 0 };
        const one = (path) => new Promise((resolve) => {
            const a = new Audio();
            let done = false;
            const fin = (good, dur) => {
                if (done) return; done = true;
                a.removeAttribute('src'); try { a.load(); } catch { /* noop */ }
                resolve(good ? (Number.isFinite(dur) && dur > 0 ? dur : 0) : null);
            };
            a.addEventListener('error', () => fin(false), { once: true });
            a.addEventListener('loadedmetadata', () => {
                a.removeEventListener('error', () => fin(false));
                if (Number.isFinite(a.duration) && a.duration > 0) { fin(true, a.duration); return; }
                // VBR/recorder MP3 without a duration header: Chrome resolves it after a far seek
                let settled = false;
                const doneDur = () => { if (settled) return; settled = true; fin(true, a.duration); };
                a.addEventListener('durationchange', () => { if (Number.isFinite(a.duration) && a.duration > 0) doneDur(); });
                setTimeout(doneDur, 4000);
                try { a.currentTime = 1e7; } catch { doneDur(); }
                a.addEventListener('error', () => fin(false), { once: true });
            }, { once: true });
            setTimeout(() => fin(false), 12000);
            a.preload = 'metadata';
            a.src = base + path.split('/').map(encodeURIComponent).join('/');
        });
        for (let i = 0; i < entries.length; i += 6) {
            const batch = entries.slice(i, i + 6);
            const res = await Promise.all(batch.map(([id, p]) => one(p).then(d => ({ id, d }))));
            for (const r of res) {
                if (r.d === null) out.bad.push(r.id);
                else {
                    out.ok++;
                    if (r.d > 0) { out.withDur++; out.dur += r.d; out.minDur = Math.min(out.minDur, r.d); out.maxDur = Math.max(out.maxDur, r.d); }
                }
            }
        }
        return out;
    }, { map: voiceFiles, base: voiceBase });
    ok('C2: all 120 mp3 files load and decode in the browser', probeAll.ok === 120 && probeAll.bad.length === 0, `ok=${probeAll.ok} bad=${probeAll.bad.join(',')}`);
    ok('C3: every recording has a valid duration', probeAll.withDur === 120 && probeAll.minDur > 0.3 && probeAll.minDur < 1e9, `withDur=${probeAll.withDur} min=${probeAll.minDur?.toFixed(2)}s max=${probeAll.maxDur?.toFixed(2)}s`);
    console.log(`      recordings: ${probeAll.ok}/120 · durations ${probeAll.withDur}/120 · min ${probeAll.minDur?.toFixed(1)}s · max ${probeAll.maxDur?.toFixed(1)}s · total ${(probeAll.dur / 60).toFixed(1)} min`);
    ok('C4: zero JS page errors while probing recordings', errorsC.pageErrors.length === 0, errorsC.pageErrors.join(' | '));
    await c.close();

    /* ======================= FLOW C2 — studio page shows recordings as ready ======================= */
    const studio = await browser.newPage();
    await studio.goto(BASE + '/abu-saad/game/voice/' + encodeURIComponent('استوديو-التسجيل.html'), { waitUntil: 'domcontentloaded', timeout: 30000 });
    await studio.waitForFunction(() => document.querySelectorAll('.card.done').length >= 120 || document.querySelectorAll('.card.missing').length > 0, { timeout: 60000 });
    await sleep(1500);
    const studioState = await studio.evaluate(() => ({
        done: document.querySelectorAll('.card.done').length,
        missing: document.querySelectorAll('.card.missing').length,
        total: document.querySelectorAll('.card').length,
    }));
    ok('C5: recording studio shows all 120 recordings as ready', studioState.done === 120 && studioState.missing === 0, JSON.stringify(studioState));
    await studio.close();

    /* ======================= FLOW E — graceful text fallback when recordings are unavailable ======================= */
    const errorsE = { pageErrors: [], consoleErrors: [] };
    const e = await browser.newPage();
    attachErrors(e, errorsE);
    await e.setRequestInterception(true);
    e.on('request', req => {
        if (req.url().includes('/abu-saad/game/voice/')) void req.abort(); else void req.continue();
    });
    await shortenRingTimers(e);
    await e.goto(BASE + '/phone', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await e.waitForSelector('.agc-root[data-stage="ringing"]', { visible: true, timeout: 15000 });
    await e.click('.agc-accept');
    const fallback = await waitFor(e, { stage: 'inCall', audio: 'text' }, 15000);
    ok('E1: without audio files the call falls back to readable text mode', fallback.audio === 'text');
    ok('E2: text-mode chip + caption visible', await e.evaluate(() => {
        const chip = document.querySelector('.agc-audio-chip')?.textContent || '';
        const cap = document.querySelector('.agc-caption-text')?.textContent || '';
        return /نص/.test(chip) && cap.trim().length > 5;
    }));
    await waitFor(e, { stage: 'inCall', step: 'options', q: 0, autoSkip: true }, 20000);
    await pickChoice(e, CORRECT[0].id);
    await waitFor(e, { stage: 'inCall', step: 'options', q: 1, autoSkip: true }, 25000);
    ok('E3: text-fallback game still progresses to Q2 with a point', await e.evaluate(() => document.querySelector('.agc-root')?.dataset.score === '1'));
    ok('E4: zero JS page errors in fallback flow', errorsE.pageErrors.length === 0, errorsE.pageErrors.join(' | '));
    await e.close();

    /* ======================= FLOW T — real ring timing (no overrides) ======================= */
    const t = await browser.newPage();
    const errorsT = { pageErrors: [], consoleErrors: [] };
    attachErrors(t, errorsT);
    const t0 = Date.now();
    await t.goto(BASE + '/phone', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await sleep(3000);
    ok('T1: incoming call does NOT appear immediately after opening the phone', await t.evaluate(() => !document.querySelector('.agc-root')));
    await t.waitForSelector('.agc-root[data-stage="ringing"][data-mode="incoming"]', { visible: true, timeout: 70000 });
    const firstMs = Date.now() - t0;
    ok('T2: first call from شونق arrives after ~60 seconds', firstMs >= 58000 && firstMs <= 68000, `${Math.round(firstMs / 1000)}s`);
    await t.click('.agc-decline');
    await t.waitForSelector('.asp-lock-missed', { visible: true, timeout: 4000 });
    const c0 = Date.now();
    await t.waitForSelector('.agc-root[data-stage="ringing"][data-mode="incoming"]', { visible: true, timeout: 96000 });
    const cbMs = Date.now() - c0;
    ok('T3: شونق calls back automatically 60–90 seconds after a missed call', cbMs >= 59000 && cbMs <= 93000, `${Math.round(cbMs / 1000)}s`);
    ok('T4: zero JS page errors during the real-timing flow', errorsT.pageErrors.length === 0, errorsT.pageErrors.join(' | '));
    await t.close();

    /* ======================= home page has no standalone game CTA ======================= */
    const h = await browser.newPage();
    await h.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await sleep(1200);
    ok('D1: launcher has no separate game button (game lives inside the phone)', await h.evaluate(() => !document.querySelector('.asl-game')));
    await h.close();
} catch (err) {
    fail++;
    failures.push('EXCEPTION: ' + (err?.stack || err));
    console.log('FAIL  EXCEPTION —', err?.stack || err);
} finally {
    if (tempWav) { try { fs.unlinkSync(tempWav); } catch { /* noop */ } }
    await browser.close();
}

console.log(`\n===== RESULT: ${pass} passed, ${fail} failed =====`);
if (failures.length) console.log('Failed:\n' + failures.map(f => ' - ' + f).join('\n'));
process.exit(fail ? 1 : 0);
