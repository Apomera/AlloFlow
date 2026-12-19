import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const studio = require('../packets_math_teach_studio.js');
const resultsReader = require('../packets_results_reader.js');

const read = (file) => readFileSync(file, 'utf8');
const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Sprint 11: Math Fact Teaching Studio engine (strategy cues, delayed return after 2 facts, 2-day firm-up)', () => {
  it('computes accurate zero-AI arithmetic strategy cues across +, -, x, and /', () => {
    expect(studio.strategyCue({ a: 6, b: 7, op: 'add' })).toContain('Near double');
    expect(studio.strategyCue({ a: 4, b: 6, op: 'add' })).toContain('Make-10');
    expect(studio.strategyCue({ a: 8, b: 5, op: 'add' })).toContain('Make-10 bridge');
    expect(studio.strategyCue({ a: 10, b: 3, op: 'sub' })).toContain('Make-10 partner');
    expect(studio.strategyCue({ a: 13, b: 6, op: 'sub' })).toContain('Think addition');
    expect(studio.strategyCue({ a: 9, b: 7, op: 'mul' })).toContain('Times 9');
    expect(studio.strategyCue({ a: 7, b: 7, op: 'mul' })).toContain('Square fact');
    expect(studio.strategyCue({ a: 56, b: 7, op: 'div' })).toContain('Think multiplication');
  });

  it('schedules a missed fact to return automatically after 2 intervening facts and exports standard CSV readable by Add up results', async () => {
    const facts = [
      { a: 6, b: 7, op: 'add' },
      { a: 7, b: 8, op: 'add' },
      { a: 8, b: 9, op: 'add' },
      { a: 5, b: 6, op: 'add' }
    ];
    const sess = studio.createTeachingSession(facts);
    expect(sess.current().expr).toBe('6 + 7');
    expect(sess.phase()).toBe('show');
    expect(sess.advancePhase()).toBe('together');
    expect(sess.advancePhase()).toBe('ask');

    // Miss fact #1 (6 + 7) -> fix screen + scheduled after 2 facts (7 + 8 and 8 + 9)
    const missRes = sess.mark(false);
    expect(missRes.action).toBe('fix');
    expect(missRes.scheduledReturn).toBe(true);
    expect(sess.phase()).toBe('fix');
    const qAfterMiss = sess.queue();
    expect(qAfterMiss[1].expr).toBe('7 + 8');
    expect(qAfterMiss[2].expr).toBe('8 + 9');
    expect(qAfterMiss[3].expr).toBe('6 + 7');
    expect(qAfterMiss[3].isRecheck).toBe(true);

    // Advance through 7 + 8 (Got it), 8 + 9 (Got it), delayed return 6 + 7 (Got it!), and 5 + 6 (Got it)
    sess.advancePhase(); // leaves fix -> 7 + 8 show
    expect(sess.current().expr).toBe('7 + 8');
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    expect(sess.current().expr).toBe('8 + 9');
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);

    // Delayed return opens directly on 'ask' phase!
    expect(sess.current().expr).toBe('6 + 7');
    expect(sess.current().isRecheck).toBe(true);
    expect(sess.phase()).toBe('ask');
    sess.mark(true);

    expect(sess.current().expr).toBe('5 + 6');
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    expect(sess.isDone()).toBe(true);

    const sum = sess.summary();
    expect(sum.firstTryRight).toHaveLength(3);
    expect(sum.recheckRight).toHaveLength(1);
    expect(sum.stillNotYet).toHaveLength(0);
    expect(sum.needFirmUp.map((o) => o.expr)).toEqual(['6 + 7']);

    // Verify firm-up graduation: Got it on first try on 2 DIFFERENT calendar days
    let store = studio.applyOutcomesToFirmUp(null, sum.outcomes, { day: '2026-12-13', moveOnDays: 2 });
    expect(studio.activeFirmUpFacts(store)).toHaveLength(1);
    // Same day retry does NOT graduate early
    store = studio.applyOutcomesToFirmUp(store, [{ fact: { a: 6, b: 7, op: 'add' }, firstTryGotIt: true }], { day: '2026-12-13', moveOnDays: 2 });
    expect(studio.activeFirmUpFacts(store)).toHaveLength(1);
    // Second distinct day graduates 6 + 7 off the firm-up queue!
    store = studio.applyOutcomesToFirmUp(store, [{ fact: { a: 6, b: 7, op: 'add' }, firstTryGotIt: true }], { day: '2026-12-14', moveOnDays: 2 });
    expect(studio.activeFirmUpFacts(store)).toHaveLength(0);

    // Verify CSV round-trips cleanly through the REAL AlloPacketResults reader!
    const csv = studio.buildTeachingResultCsv(sum, { learner: 'BlueFox', title: 'Teach Near doubles' });
    const parsed = await resultsReader.read(csv, { name: 'Packets-math-teaching.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(1);
    expect(parsed.sessions[0].learner).toBe('BlueFox');
    expect(parsed.sessions[0].mode).toBe('practice');
    expect(parsed.sessions[0].items).toHaveLength(4);
    const missedItem = parsed.sessions[0].items.find((it) => it.word === '6 + 7');
    expect(missedItem).toBeTruthy();
    expect(missedItem.correct).toBe(true);
    expect(missedItem.firstTry).toBe(false);
    expect(missedItem.tries).toBe(2);
  });
});

describe('Sprint 11: packets-math-teach.html UI, Teach-First -> Quick Check (#own=), and Math Teach Together door', () => {
  it('runs live teaching in packets-math-teach.html, builds a real offline practice file, and triggers Quick Check handoff', async () => {
    const html = read('packets-math-teach.html');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("style-src 'self'");
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-math-teach.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
    const downloadedBlobs = [];
    w.URL.createObjectURL = (b) => { downloadedBlobs.push(b); return 'blob:mt'; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};

    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'word_sounds_take_home_loader.js', 'packet_math_practice_builder.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_math_teach_studio.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    const draftsSent = [];
    w.AlloPacketHandoff.redirectDraft = vi.fn(async (draft, href) => {
      draftsSent.push({ draft, href });
      return true;
    });

    d.getElementById('mt-facts').value = '6 + 7, 7 + 8';
    d.getElementById('mt-learner').value = 'RedPanda';
    d.getElementById('mt-start').click();
    expect(d.getElementById('mt-live').hidden).toBe(false);
    expect(d.getElementById('mt-equation').textContent).toContain('6 + 7 = 13');

    // Step through fact 1 -> Got it
    d.getElementById('mt-next-phase').click(); // together
    d.getElementById('mt-next-phase').click(); // ask
    expect(d.getElementById('mt-equation').textContent).toContain('?');
    d.getElementById('mt-got-it').click();

    // Step through fact 2 -> Got it -> finishes session
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();

    expect(d.getElementById('mt-done').hidden).toBe(false);
    expect(d.getElementById('mt-stats').textContent).toContain('2 / 2');

    // Build offline Practice HTML file directly from taught facts
    d.getElementById('mt-build-practice').click();
    expect(downloadedBlobs.length).toBeGreaterThanOrEqual(1);
    const practiceHtml = await downloadedBlobs[0].text();
    expect(practiceHtml).toContain('alloflow-packet-manifest');
    expect(practiceHtml).toContain('RedPanda');

    // Click Quick check on what we just taught
    d.getElementById('mt-quick-check').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(draftsSent).toHaveLength(1);
    expect(draftsSent[0].href).toBe('packets-check.html');
    expect(draftsSent[0].draft.kind).toBe('math_own_check');
    expect(draftsSent[0].draft.problems).toContain('6 + 7');
    expect(draftsSent[0].draft.problems).toContain('7 + 8');
  });

  it('auto-loads taught facts into packets-check.html via #own= hash and exposes Math Teach Studio in packets-page.js #math-together', async () => {
    const checkHtml = read('packets-check.html');
    const scripts = [...checkHtml.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
    const dom = new JSDOM(checkHtml, {
      url: 'https://packets.test/packets-check.html#own=' + encodeURIComponent('6 + 7\n7 + 8\n8 + 9'),
      runScripts: 'outside-only',
      pretendToBeVisual: true
    });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
    w.HTMLElement.prototype.scrollIntoView = () => {};

    const ctx = dom.getInternalVMContext();
    for (const s of scripts) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    await new Promise((r) => setTimeout(r, 30));

    expect(d.getElementById('f-problems').value).toContain('6 + 7');
    expect(d.getElementById('f-problems').value).toContain('8 + 9');
    expect(d.getElementById('step-2').hidden).toBe(false);

    // Check Math "Teach together" routes in packets-page.js
    const pageJs = read('packets-page.js');
    expect(pageJs).toContain("'packets-math-teach.html'");
    expect(pageJs).toContain("'packets-math-studio.html'");
    expect(pageJs).toContain("'packets-math-practice.html#script=1'");
  });
});
