// Wave 24 Direct Instruction flow enhancements (2026-12-13):
// 1) Sound Skills Check (packets-sound-check.js) embeds sanitized missed words and the level-specific
//    3-beat Direct Instruction (I do, we do, you do) routine into its Word conference handout (.docx),
//    and mounts teacher-only Vocabulary & Maze DI script links when all checked sound levels are solid
//    and quick (strictly hidden in Student mode).
// 2) Collect by Sealed QR (packets-qr.js) renders per-row literacy DI teaching handoffs
//    ([data-qr-di-links="1"]) directly on the unlocked QR scan table for Phonics/CAT/Sound Check,
//    Vocabulary, Quick Naming, Read-Along, and Maze results, while omitting Math/STEM/Life Skills.
// 3) Single-Student Vocabulary Teaching Card ([data-vocab-teaching-card="1"] in packets-results.js)
//    achieves full DI action parity with [data-vocab-teaching-summary="1"] by adding Word-Card DI
//    drill and single-word Teach & blend links.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const ZIP = require(path.join(ROOT, 'packets_zip.js'));

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(fn, timeout = 8000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const v = fn();
    if (v) return v;
    await wait(25);
  }
  return fn();
}

describe('Wave 24 DI Flow Enhancements (2026-12-13)', () => {
  it('embeds missed words and 3-beat DI routine in Sound Skills Check Word .docx and adds fluent-reader DI links', async () => {
    const dom = new JSDOM(read('packets-sound-check.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-sound-check.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.Audio = class MockAudio {
      play() { return Promise.resolve(); }
      pause() {}
      addEventListener() {}
      removeEventListener() {}
    };

    const capturedDownloads = [];
    w.URL.createObjectURL = (blob) => {
      capturedDownloads.push(blob);
      return 'blob:sc-test-' + capturedDownloads.length;
    };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};

    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    w.eval(read('packets_docx.js'));

    // Pick valid code name & adult-led mode
    d.getElementById('sc-adj').value = 'Alpine';
    d.getElementById('sc-animal').value = 'Fox';
    const adultRadio = d.querySelector('input[name="sc-mode"][value="adult"]');
    adultRadio.checked = true;
    adultRadio.dispatchEvent(new w.Event('change', { bubbles: true }));

    // Scenario A: Adult-led check with misses -> teachNext set + .docx contains 3-beat DI cue and missed words
    d.getElementById('sc-begin').click();
    await waitUntil(() => !d.getElementById('sc-run').hidden);
    for (let i = 0; i < 6; i++) {
      if (!d.getElementById('sc-done').hidden) break;
      d.getElementById('sc-btn-missed').click();
    }
    if (d.getElementById('sc-done').hidden) d.getElementById('sc-stop').click();
    await waitUntil(() => !d.getElementById('sc-done').hidden);

    expect(d.querySelector('[data-sc-di-cue="1"]')).not.toBeNull();
    const beforeDl = capturedDownloads.length;
    d.getElementById('sc-download-docx').click();
    await waitUntil(() => capturedDownloads.length > beforeDl);
    const docxBlob = capturedDownloads[capturedDownloads.length - 1];
    const entries = ZIP.readZip(new Uint8Array(await docxBlob.arrayBuffer()));
    const docEntry = entries.find((e) => e.name === 'word/document.xml');
    expect(docEntry).toBeTruthy();
    const docXml = new TextDecoder('utf-8').decode(docEntry.bytes);
    expect(docXml).toContain('Direct Instruction (I do, we do, you do):');
    // Missed words section is populated (no longer empty missedItems: [])
    const missedText = d.getElementById('sc-copy-missed') ? d.getElementById('sc-copy-missed').getAttribute('data-words') : '';
    const firstMissed = missedText.split(',')[0].trim();
    if (firstMissed) expect(docXml.toLowerCase()).toContain(firstMissed.toLowerCase());

    // Scenario B: Adult-led check starting at Level 7, all quick answers -> solid & quick (teachNext === null)
    d.getElementById('sc-restart').click();
    if (!d.getElementById('sc-done').hidden) d.getElementById('sc-restart').click();
    await waitUntil(() => !d.getElementById('sc-setup').hidden);
    d.getElementById('sc-adj').value = 'Bold';
    d.getElementById('sc-animal').value = 'Owl';
    d.getElementById('sc-start').value = '7';
    adultRadio.checked = true;
    d.getElementById('sc-begin').click();
    await waitUntil(() => !d.getElementById('sc-run').hidden);
    for (let i = 0; i < 20; i++) {
      if (!d.getElementById('sc-done').hidden) break;
      d.getElementById('sc-btn-quick').click();
    }
    if (d.getElementById('sc-done').hidden) d.getElementById('sc-stop').click();
    await waitUntil(() => !d.getElementById('sc-done').hidden);

    const scVocab = d.querySelector('[data-sc-vocab-script="1"]');
    const scMaze = d.querySelector('[data-sc-maze-script="1"]');
    expect(scVocab).not.toBeNull();
    expect(scVocab.getAttribute('href')).toBe('packets-vocab.html#practice-mode&script=1');
    expect(scMaze).not.toBeNull();
    expect(scMaze.getAttribute('href')).toBe('packets-maze.html#practice-mode&script=1');

    // Scenario C: Student self-tap mode hides Vocab & Maze DI links
    d.getElementById('sc-restart').click();
    if (!d.getElementById('sc-done').hidden) d.getElementById('sc-restart').click();
    await waitUntil(() => !d.getElementById('sc-setup').hidden);
    d.getElementById('sc-adj').value = 'Calm';
    d.getElementById('sc-animal').value = 'Deer';
    const stuRadio = d.querySelector('input[name="sc-mode"][value="student"]');
    stuRadio.checked = true;
    d.getElementById('sc-begin').click();
    await waitUntil(() => !d.getElementById('sc-run').hidden);
    d.getElementById('sc-stop').click();
    await wait(750);
    d.getElementById('sc-stop').click();
    await waitUntil(() => !d.getElementById('sc-done').hidden);

    expect(d.querySelector('[data-sc-vocab-script="1"]')).toBeNull();
    expect(d.querySelector('[data-sc-maze-script="1"]')).toBeNull();
  });

  it('renders literacy DI teaching handoffs on unlocked sealed QR rows and omits Math rows in packets-qr.js', async () => {
    const dom = new JSDOM(read('packets-qr.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-qr.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    Object.defineProperty(w.crypto, 'getRandomValues', { configurable: true, value: (arr) => webcrypto.getRandomValues(arr) });
    w.HTMLElement.prototype.scrollIntoView = function () {};

    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded'));

    // 1. Direct helper unit checks across domains
    const qrTools = w.AlloPacketQrTools;
    expect(qrTools && typeof qrTools.qrLiteracyDiLinks).toBe('function');

    const raLinks = qrTools.qrLiteracyDiLinks({
      items: [{ n: 1, activity: 'read_along', responses: ['read'] }],
    });
    expect(raLinks).toHaveLength(1);
    expect(raLinks[0].href).toBe('packets-read-along.html#practice-mode&script=1');

    const qnLinks = qrTools.qrLiteracyDiLinks({
      items: [{ n: 1, activity: 'symbol_runner', word: 'sh', done: true, correct: false, firstTry: false }],
    });
    expect(qnLinks).toHaveLength(1);
    expect(qnLinks[0].href).toBe('packets-symbol-runner.html#rehearse=sh&script=1');

    const mazeLinks = qrTools.qrLiteracyDiLinks({
      items: [{ n: 1, activity: 'maze', word: 'Blank #1: river', done: true, correct: false, firstTry: false }],
    });
    expect(mazeLinks.map((x) => x.kind)).toEqual(['script', 'cards']);
    expect(mazeLinks[0].href).toBe('packets-maze.html#practice-mode&script=1');
    expect(mazeLinks[1].href).toBe('packets-present-export.html#words=river&script=1');

    const mathLinks = qrTools.qrLiteracyDiLinks({
      items: [{ n: 1, activity: 'math_ccc', word: '4 + 5', done: true, correct: false, firstTry: false }],
    });
    expect(mathLinks).toEqual([]);

    // 2. End-to-end sealed QR unlock in packets-qr.html DOM
    d.getElementById('make-key').click();
    await waitUntil(() => d.getElementById('key-pub') && d.getElementById('key-pub').value.length > 10);
    const pubKey = d.getElementById('key-pub').value;
    const Q = w.AlloPacketQrCrypto;

    const phonicsResult = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'qr-w24-phonics',
      lessonId: 'phonics-digraphs',
      lessonTitle: 'Digraph Blending',
      learnerName: 'BlueFox',
      mode: 'practice',
      finishedAt: '2026-12-13T12:00:00Z',
      durationMs: 90000,
      summary: { items: 2, done: 2, firstTry: 1, afterRetry: 0, missed: 1, practised: 0 },
      items: [
        { n: 1, activity: 'blending', word: 'ship', done: true, correct: false, firstTry: false, responses: ['sip'] },
        { n: 2, activity: 'blending', word: 'cat', done: true, correct: true, firstTry: true, responses: ['cat'] },
      ],
    };
    const vocabResult = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'qr-w24-vocab',
      lessonId: 'forest-vocab',
      lessonTitle: 'Forest Vocab',
      learnerName: 'RedOwl',
      mode: 'practice',
      finishedAt: '2026-12-13T12:05:00Z',
      durationMs: 80000,
      summary: { items: 2, done: 2, firstTry: 0, afterRetry: 1, missed: 1, practised: 0 },
      items: [
        { n: 1, activity: 'vocab_meaning', word: 'habitat', done: true, correct: false, firstTry: false, responses: ['wrong'] },
        { n: 2, activity: 'vocab_meaning', word: 'water cycle', done: true, correct: true, firstTry: false, responses: ['water cycle'] },
      ],
    };
    const mathResult = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'qr-w24-math',
      lessonId: 'math-facts',
      lessonTitle: 'Addition Facts',
      learnerName: 'GoldBear',
      mode: 'practice',
      finishedAt: '2026-12-13T12:10:00Z',
      durationMs: 70000,
      summary: { items: 1, done: 1, firstTry: 0, afterRetry: 0, missed: 1, practised: 0 },
      items: [
        { n: 1, activity: 'math_ccc', word: '4 + 5', done: true, correct: false, firstTry: false, responses: ['8'] },
      ],
    };

    const sealedPhonics = Q.sealResult(phonicsResult, pubKey).code;
    const sealedVocab = Q.sealResult(vocabResult, pubKey).code;
    const sealedMath = Q.sealResult(mathResult, pubKey).code;

    d.getElementById('code-input').value = [sealedPhonics, sealedVocab, sealedMath].join('\n');
    d.getElementById('code-add').click();
    await waitUntil(() => d.querySelectorAll('#collected-body tr').length === 3);

    const rows = [...d.querySelectorAll('#collected-body tr')];
    const phonicsRow = rows.find((r) => r.textContent.includes('BlueFox'));
    const vocabRow = rows.find((r) => r.textContent.includes('RedOwl'));
    const mathRow = rows.find((r) => r.textContent.includes('GoldBear'));

    expect(phonicsRow.querySelector('[data-qr-di-script="1"]').getAttribute('href')).toBe('packets-make.html#rehearse=ship&script=1');
    expect(phonicsRow.querySelector('[data-qr-di-cards="1"]').getAttribute('href')).toBe('packets-present-export.html#words=ship&script=1');
    expect(phonicsRow.querySelector('[data-qr-di-blend="1"]').getAttribute('href')).toBe('packets-make.html#rehearse=ship&teach=words');

    expect(vocabRow.querySelector('[data-qr-di-script="1"]').getAttribute('href')).toContain('packets-vocab.html#rehearse=');
    expect(vocabRow.querySelector('[data-qr-di-cards="1"]').getAttribute('href')).toContain('packets-present-export.html#words=');
    // Single-word only for Teach & blend (water cycle excluded)
    expect(vocabRow.querySelector('[data-qr-di-blend="1"]').getAttribute('href')).toBe('packets-make.html#rehearse=habitat&teach=words');

    expect(mathRow.querySelector('[data-qr-di-links="1"]')).toBeNull();
  });

  it('adds Word-Card DI drill and Teach & blend links to [data-vocab-teaching-card="1"] in packets-results.js', async () => {
    const dom = new JSDOM(read('packets-results.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-results.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }

    const docObj = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'w24-vt-card',
      packetId: 'w24-vt-pack',
      packetVersion: '1',
      learner: 'BlueFox',
      title: 'Vocab Teaching Check',
      mode: 'practice',
      startedAt: '2026-12-12T10:00:00Z',
      finishedAt: '2026-12-12T10:05:00Z',
      durationS: 300,
      items: [
        { itemId: 'vt-1', activity: 'vocab_meaning', activityTitle: 'Word to meaning', scored: true, word: 'canopy', target: 'top layer', responses: ['wrong'], correct: false, firstTry: false, tries: 2, timeMs: 3200, supports: { taughtWord: 1, afterTeaching: 1 } },
        { itemId: 'vt-2', activity: 'vocab_meaning', activityTitle: 'Word to meaning', scored: true, word: 'food web', target: 'linked chains', responses: ['wrong'], correct: false, firstTry: false, tries: 2, timeMs: 3300, supports: { taughtWord: 1, afterTeaching: 1 } },
      ],
    };

    const json = JSON.stringify(docObj);
    const bytes = new TextEncoder().encode(json);
    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [{ name: 'w24-vt.json', size: bytes.byteLength, _bytes: bytes, text: () => Promise.resolve(json), arrayBuffer: () => Promise.resolve(bytes.slice().buffer) }],
    });
    fileInput.dispatchEvent(new w.Event('change'));

    await waitUntil(() => (d.getElementById('state-check') && !d.getElementById('state-check').hidden) || (d.getElementById('pick-learner') && d.getElementById('pick-learner').options.length > 0));
    if (d.getElementById('state-check') && !d.getElementById('state-check').hidden) {
      d.getElementById('show-results').click();
    }
    await waitUntil(() => {
      const selEl = d.getElementById('pick-learner');
      return selEl && [...selEl.options].some((o) => o.textContent.startsWith('BlueFox'));
    });
    const radio = d.querySelector('input[name="view"][value="learner"]');
    if (radio) {
      radio.checked = true;
      radio.dispatchEvent(new w.Event('change', { bubbles: true }));
    }
    const sel = d.getElementById('pick-learner');
    sel.value = [...sel.options].find((o) => o.textContent.startsWith('BlueFox')).value;
    sel.dispatchEvent(new w.Event('change', { bubbles: true }));
    await wait(40);

    const vtCard = d.querySelector('[data-vocab-teaching-card="1"]');
    expect(vtCard).not.toBeNull();
    expect(vtCard.querySelector('[data-vocab-teaching-card-script="1"]').getAttribute('href')).toContain('packets-vocab.html#rehearse=');
    expect(vtCard.querySelector('[data-vocab-teaching-card-cards="1"]').getAttribute('href')).toContain('packets-present-export.html#words=');
    expect(vtCard.querySelector('[data-vocab-teaching-card-blend="1"]').getAttribute('href')).toBe('packets-make.html#rehearse=canopy&teach=words');
  });

  it('preserves browser-safe regex and strict CSP invariants across Wave 24 files', () => {
    for (const rel of ['packets-sound-check.js', 'packets-qr.js']) {
      const src = read(rel);
      expect(src).not.toMatch(/\(\?<=/);
    }
    expect(read('packets-qr.html')).toContain("connect-src 'none'");
    expect(read('packets-sound-check.html')).toContain("connect-src 'none'");
    expect(read('packets-results.js')).toContain('data-vocab-teaching-card-blend');
  });
});
