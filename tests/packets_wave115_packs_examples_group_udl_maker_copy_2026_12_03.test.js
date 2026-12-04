// @vitest-environment jsdom
// Wave 115 (2026-12-03):
// - Practice-only worked-example & How-to-Use reference boxes across all remaining Starter Pack quick-print kinds + Check-pack glossary omission
// - Whole-class worked-example views counter inside Group UDL summary (#group-udl) and Copy group UDL notes
// - Worked-example, How-to-Use, and Check-mode integrity lines in Copy activity summary across Choice, Maze, Word Sounds, Symbol Runner, AAC, and SEL
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const openWindows = [];

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

async function until(fn, timeoutMs = 4000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

function mountPage(htmlFile) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  openWindows.push(w);
  const copied = [];
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.URL.createObjectURL = () => 'blob:w115-preview';
  w.URL.revokeObjectURL = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: (txt) => { copied.push(String(txt)); return Promise.resolve(); } },
  });
  for (const s of scripts) {
    if (!s || /^https?:/.test(s) || /^vendor\//i.test(s)) continue;
    w.eval(read(s));
  }
  if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, copied };
}

describe('Wave 115: Packs Quick-Print Worked Examples, Group UDL Worked-Example Views, and Maker Summary Parity', () => {
  it('renders Practice-only worked-example / How-to-Use boxes across all Starter Pack worksheet kinds and omits both examples & glossary on Check packs', () => {
    const { w } = mountPage('packets-packs.html');
    const P = w.AlloPacketPacks;
    expect(P && typeof P.buildPackWorksheetHtml === 'function').toBe(true);

    const practiceCases = [
      { id: 'oer_phonics_cvc_k2', expectSnippet: 'Tap &amp; blend sounds' },
      { id: 'oer_read_along_seasons_g23', expectSnippet: 'Read-Along routine' },
      { id: 'oer_maze_reading_g45', expectSnippet: 'Read past the blank' },
      { id: 'oer_aac_core_16', expectSnippet: 'How to model on paper' },
      { id: 'oer_sel_ef_toolkit', expectSnippet: 'How to use this toolkit' },
      { id: 'oer_unit_playlist_sci_lit', expectSnippet: 'How to follow a unit playlist' },
    ];
    for (const c of practiceCases) {
      const ws = P.buildPackWorksheetHtml(c.id);
      expect(ws, `${c.id} worked example box`).toContain('data-paper-examples="1"');
      expect(ws, `${c.id} heading`).toContain('Worked Example Reference (Practice)');
      expect(ws, `${c.id} strategy`).toContain(c.expectSnippet);
    }

    // Check packs strictly omit worked examples and Practice-only bilingual glossary
    for (const checkId of ['oer_maze_bench_g45_a', 'oer_math_check_g2_a']) {
      const ws = P.buildPackWorksheetHtml(checkId, { bilingualLang: 'es' });
      expect(ws, `${checkId} omits examples`).not.toContain('data-paper-examples="1"');
      expect(ws, `${checkId} omits glossary`).not.toContain('data-bilingual-glossary="1"');
    }
  });

  it('surfaces class-wide worked-example student count and total views in #group-udl and Copy group UDL notes', async () => {
    const { w, d, copied } = mountPage('packets-results.html');
    const makePayload = (learner, sid, workedN) => JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'maze-w115',
      revision: '1',
      lessonTitle: 'Monarch Journey Practice',
      learnerName: learner,
      sessionId: sid,
      activityTitles: { maze_reading: 'Maze Reading' },
      startedLocal: '2026-12-03T09:00:00-05:00',
      finishedLocal: '2026-12-03T09:04:00-05:00',
      durationMs: 240000,
      activeMs: 220000,
      summary: { items: 2, done: 2, firstTry: 2, afterRetry: 0, missed: 0, practised: 0 },
      items: [
        { n: 1, itemId: 'm1', activity: 'maze_reading', word: 'Blank 1', target: 'south', responses: ['south'], attempts: 1, correct: true, firstTry: true, done: true, ms: 4000, supports: { workedExample: workedN, hints: 1 }, flag: '' },
        { n: 2, itemId: 'm2', activity: 'maze_reading', word: 'Blank 2', target: 'warm', responses: ['warm'], attempts: 1, correct: true, firstTry: true, done: true, ms: 3500, supports: {}, flag: '' },
      ],
    });
    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [
        new w.File([makePayload('AmberFox2', 'w115-s1', 3)], 'Maze__AmberFox2__2026-12-03.json', { type: 'application/json' }),
        new w.File([makePayload('BlueWren5', 'w115-s2', 2)], 'Maze__BlueWren5__2026-12-03.json', { type: 'application/json' }),
      ],
    });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !d.getElementById('state-results').hidden && !!d.querySelector('#group-udl [data-group-worked-examples="1"]'))).toBe(true);

    const workedLi = d.querySelector('#group-udl [data-group-worked-examples="1"]');
    expect(workedLi.textContent).toBe('Worked examples: 2 students (5 views)');

    d.getElementById('copy-group-udl').click();
    await until(() => copied.length === 1);
    expect(copied[0]).toContain('- Worked examples: 2 students (5 views)');
  });

  it('includes worked-example, How-to-Use, and Check-integrity lines in Copy activity summary across Choice, Maze, Symbol Runner, AAC, and SEL makers', async () => {
    // 1. Choice Board (Practice)
    const ch = mountPage('packets-choice.html');
    ch.d.getElementById('next-1').click();
    ch.d.getElementById('next-2').click();
    expect(await until(() => !!ch.d.getElementById('ch-copy-summary'))).toBe(true);
    ch.d.getElementById('ch-copy-summary').click();
    await until(() => ch.copied.length === 1);
    expect(ch.copied[0]).toContain('Practice scaffolds: optional worked-example toggle and step-by-step hints available.');

    // 2. Maze Reading (defaults to Check -> verify Check integrity, then switch to Practice)
    const mz = mountPage('packets-maze.html');
    mz.d.getElementById('next-1').click();
    mz.d.getElementById('next-2').click();
    expect(await until(() => !!mz.d.getElementById('mz-copy-summary'))).toBe(true);
    mz.d.getElementById('mz-copy-summary').click();
    await until(() => mz.copied.length === 1);
    expect(mz.copied[0]).toContain('Check integrity: hints, worked examples, and bilingual glossary omitted in Check mode.');

    const mzPracRadio = mz.d.querySelector('input[name="mode"][value="practice"]');
    expect(mzPracRadio).toBeTruthy();
    mzPracRadio.checked = true;
    mzPracRadio.dispatchEvent(new mz.w.Event('change', { bubbles: true }));
    mz.d.getElementById('next-2').click();
    await until(() => !!mz.d.getElementById('mz-copy-summary'));
    mz.d.getElementById('mz-copy-summary').click();
    await until(() => mz.copied.length === 2);
    expect(mz.copied[1]).toContain('Practice scaffolds: optional worked-example toggle and context hints included.');

    // 3. Symbol Runner (Practice vs Check)
    const sr = mountPage('packets-symbol-runner.html');
    sr.d.getElementById('sr-next-1').click();
    sr.d.getElementById('sr-next-2').click();
    expect(await until(() => !sr.d.getElementById('sr-summary').hidden && !!sr.d.getElementById('sr-copy-summary'))).toBe(true);
    sr.d.getElementById('sr-copy-summary').click();
    await until(() => sr.copied.length === 1);
    expect(sr.copied[0]).toContain('Practice scaffolds: optional worked-example toggle included in Practice mode.');

    const srCheckRadio = sr.d.querySelector('input[name="packet-mode"][value="check"]');
    if (srCheckRadio) {
      srCheckRadio.checked = true;
      srCheckRadio.dispatchEvent(new sr.w.Event('change', { bubbles: true }));
      sr.d.getElementById('sr-copy-summary').click();
      await until(() => sr.copied.length === 2);
      expect(sr.copied[1]).toContain('Check integrity: hints, worked examples, and bilingual glossary omitted in Check mode.');
    }

    // 4. AAC Board
    const aac = mountPage('packets-aac.html');
    aac.d.getElementById('next-1').click();
    aac.d.getElementById('next-2').click();
    expect(await until(() => !!aac.d.getElementById('aac-copy-summary'))).toBe(true);
    aac.d.getElementById('aac-copy-summary').click();
    await until(() => aac.copied.length === 1);
    expect(aac.copied[0]).toContain('How-to-Use modeling guide');

    // 5. SEL Toolkit
    const sel = mountPage('packets-sel.html');
    sel.d.getElementById('next-1').click();
    sel.d.getElementById('next-2').click();
    expect(await until(() => !!sel.d.getElementById('sel-copy-summary'))).toBe(true);
    sel.d.getElementById('sel-copy-summary').click();
    await until(() => sel.copied.length === 1);
    expect(sel.copied[0]).toContain('How-to-Use modeling steps');
  });
});
