// Wave 12 Direct Instruction flow enhancements (2026-12-13):
// 1. 1-on-1 Student DI Reteach Script in Results One-Student View ([data-learner-di-script="1"]) in packets-results.js
// 2. Live Ask-Again flagging (M key + button), clickable jump-back pills, copy, CSV export, and Word-Card/Phonics drill links in Sound & Word Teaching Studio (packets_sound_teach_studio.js)
// 3. Offline CSV download (#pe-csv-missed) on Projector Word Cards missed-word pill in packets-present-export.js
// 4. Wave 12 static hygiene checks

import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const wait = (ms = 25) => new Promise((r) => setTimeout(r, ms));
const waitUntil = async (fn, timeoutMs = 3000) => {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (fn()) return true;
    await wait(20);
  }
  return false;
};

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

describe('1. 1-on-1 Student DI Reteach Script in Results One-Student View', () => {
  it('renders [data-learner-di-script="1"] for a student with literacy focus signals and opens live DI script modal', async () => {
    const dom = new JSDOM(read('packets-results.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-results.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.scrollTo = () => {};
    w.URL.createObjectURL = () => 'blob:res-w12';
    w.URL.revokeObjectURL = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    w.eval(read('packets-print-cards.js'));
    await wait(25);

    const f1 = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'w12-learner-1',
      packetId: 'ws-w12',
      packetVersion: '1',
      mode: 'practice',
      learner: 'Amina',
      startedAt: '2026-12-13T09:00:00Z',
      finishedAt: '2026-12-13T09:05:00Z',
      durationS: 300,
      items: [
        { itemId: 'dec-1', activity: 'decoding', activityTitle: 'Read & Match', scored: true, word: 'throat', target: 'throat', responses: ['throw'], correct: false, firstTry: false, tries: 2, timeMs: 4000, supports: { decodingScaffold: 1 } },
        { itemId: 'vm-1', activity: 'vocab_meaning', activityTitle: 'Word to meaning', scored: true, word: 'habitat', target: 'natural home', responses: ['wrong'], correct: false, firstTry: false, tries: 2, timeMs: 3600, supports: { taughtWord: 1, afterTeaching: 1 } },
      ],
    };

    const json = JSON.stringify(f1);
    const bytes = new TextEncoder().encode(json);
    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [{
        name: 'amina.json',
        size: bytes.byteLength,
        _bytes: bytes,
        text: () => Promise.resolve(json),
        arrayBuffer: () => Promise.resolve(bytes.buffer),
      }],
    });
    fileInput.dispatchEvent(new w.Event('change'));

    const loaded = await waitUntil(() => {
      const sel = d.getElementById('pick-learner');
      return sel && sel.options && sel.options.length > 0;
    }, 2500);
    expect(loaded).toBe(true);

    // Switch to One student view
    const oneRadio = d.querySelector('input[name="view"][value="learner"]');
    expect(oneRadio).toBeTruthy();
    oneRadio.checked = true;
    oneRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    await wait(30);

    const lBtn = d.querySelector('[data-learner-di-script="1"]');
    expect(lBtn).toBeTruthy();
    expect(lBtn.textContent).toContain('Open 1-on-1 DI reteach script for Amina');

    // Click to open the live interactive 1-on-1 DI reteach script modal
    lBtn.click();
    await wait(25);

    const sheet = d.querySelector('.pc-di-sheet');
    expect(sheet).toBeTruthy();
    expect(sheet.textContent).toContain('1-on-1 Reteach Script: Amina');
    expect(sheet.textContent).toContain('throat');
    expect(sheet.textContent).toContain('habitat');
    expect(sheet.querySelector('[data-di-kbd-hint="1"]')).toBeTruthy();
    expect(sheet.querySelectorAll('[data-di-mark="miss"]').length).toBeGreaterThanOrEqual(2);
  });
});

describe('2. Sound & Word Teaching Studio live Ask-Again flagging, jump-back, and CSV export', () => {
  it('flags words and sounds via M key and button, jumps back, copies, downloads UTF-8 BOM CSV, and exposes drill links', async () => {
    const dom = new JSDOM('<!doctype html><html><head></head><body><main id="m"></main></body></html>', {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-make.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.scrollTo = () => {};
    let copied = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (t) => { copied = t; return Promise.resolve(); } },
    });
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:sts-w12-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    const downloads = [];
    const origClick = w.HTMLAnchorElement.prototype.click;
    w.HTMLAnchorElement.prototype.click = function () {
      if (this.download) downloads.push(this.download);
      return origClick ? origClick.call(this) : undefined;
    };

    w.eval(read('word_sounds_core.js'));
    w.eval(read('word_sounds_phonemes_en.js'));
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));

    const ok = w.AlloSoundTeachStudio.open({
      initialMode: 'words',
      words: ['ship', 'chat', 'thin'],
      sounds: ['sh', 'ch'],
    });
    expect(ok).toBe(true);
    await wait(20);

    // Initially no missed bar
    expect(d.querySelector('[data-sts-missed-bar="1"]')).toBeNull();
    const flagBtn1 = d.querySelector('[data-sts-flag-missed="1"]');
    expect(flagBtn1).toBeTruthy();
    expect(flagBtn1.getAttribute('aria-pressed')).toBe('false');

    // Press M to flag "ship"
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'm', bubbles: true, cancelable: true }));
    await wait(15);
    expect(d.querySelector('[data-sts-flag-missed="1"]').getAttribute('aria-pressed')).toBe('true');
    expect(d.querySelector('.sts-queue-pill[data-sts-word="ship"]').getAttribute('data-sts-missed')).toBe('true');

    const bar1 = d.querySelector('[data-sts-missed-bar="1"]');
    expect(bar1).toBeTruthy();
    expect(bar1.textContent).toContain('Ask again before closing (1):');

    // Advance to "chat" and click Ask again button
    d.getElementById('sts-next-sound').click();
    await wait(15);
    d.querySelector('[data-sts-flag-missed="1"]').click();
    await wait(15);

    const bar2 = d.querySelector('[data-sts-missed-bar="1"]');
    expect(bar2.textContent).toContain('Ask again before closing (2):');
    expect(bar2.querySelector('[data-sts-word-cards-drill="1"]').getAttribute('href')).toContain('packets-present-export.html#words=ship%2Cchat&script=1');
    expect(bar2.querySelector('[data-sts-phonics-drill="1"]').getAttribute('href')).toContain('packets-make.html#rehearse=ship%2Cchat&script=1');

    // Jump back to "ship" from the missed bar
    bar2.querySelector('[data-sts-jump-word="ship"]').click();
    await wait(15);
    expect(d.querySelector('[data-sts-word-tile="ship"]')).toBeTruthy();

    // Copy missed list
    d.querySelector('[data-sts-copy-missed="1"]').click();
    await wait(15);
    expect(copied).toContain('ship, chat');

    // Download tally CSV and verify UTF-8 BOM + contents
    d.querySelector('[data-sts-csv-missed="1"]').click();
    await wait(15);
    expect(blobs.length).toBeGreaterThanOrEqual(1);
    const csvBlob = blobs[blobs.length - 1];
    const bom = Array.from(new Uint8Array(await csvBlob.arrayBuffer()).slice(0, 3));
    expect(bom).toEqual([0xef, 0xbb, 0xbf]);
    const csvText = await csvBlob.text();
    expect(csvText).toContain('"date","studio_mode","item","status"');
    expect(csvText).toContain('"words","ship","Ask again"');
    expect(csvText).toContain('"words","chat","Ask again"');
    expect(downloads.some((n) => /^sound-teach-tally-\d{4}-\d{2}-\d{2}\.csv$/.test(n))).toBe(true);

    // Clear all missed flags
    d.querySelector('[data-sts-clear-missed="1"]').click();
    await wait(15);
    expect(d.querySelector('[data-sts-missed-bar="1"]')).toBeNull();
  });
});

describe('3. Projector Word Cards offline CSV export (#pe-csv-missed)', () => {
  it('downloads UTF-8 BOM CSV of flagged Ask-Again words from live Word-Card presentation HTML', async () => {
    const makerDom = new JSDOM(read('packets-present-export.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-present-export.html',
    });
    opened.push(makerDom.window);
    const mw = makerDom.window, md = mw.document;
    mw.TextEncoder = TextEncoder;
    mw.TextDecoder = TextDecoder;
    mw.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
    mw.URL.createObjectURL = () => 'blob:pe-w12';
    mw.URL.revokeObjectURL = () => {};
    for (const s of [...md.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_vocab_bank_en.js') mw.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else mw.eval(read(src));
    }
    await wait(25);

    const rawSlideHtml = [
      '<!doctype html><html lang="en"><head><meta charset="utf-8">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'">',
      '<title>Digraph Cards</title><style>body{margin:0}</style></head><body>',
      '<main id="practice" class="awp-player">',
      '<div class="awp-progress">1 / 2</div>',
      '<div class="awp-controls"><button type="button" class="awp-reveal" disabled>Reveal answer</button></div>',
      '<div class="awp-stage"><div class="awp-card"><div class="awp-word">ship</div></div></div>',
      '</main></body></html>',
    ].join('');

    const enhanced = mw.AlloPacketsPresentExport.enhancePresentationHtml(rawSlideHtml, { fontId: 'lexend' });
    const projDom = new JSDOM(enhanced, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      url: 'https://site.test/digraph-cards.html',
    });
    opened.push(projDom.window);
    const pw = projDom.window, pd = pw.document;
    const blobs = [];
    pw.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:pe-csv-' + blobs.length; };
    pw.URL.revokeObjectURL = () => {};
    const downloads = [];
    const origClick = pw.HTMLAnchorElement.prototype.click;
    pw.HTMLAnchorElement.prototype.click = function () {
      if (this.download) downloads.push(this.download);
      return origClick ? origClick.call(this) : undefined;
    };
    await wait(20);

    pd.dispatchEvent(new pw.KeyboardEvent('keydown', { key: 'm', bubbles: true, cancelable: true }));
    pd.querySelector('.awp-word').textContent = 'throat';
    pd.querySelector('.awp-progress').textContent = '2 / 2';
    await wait(30);
    pd.getElementById('pe-flag-missed').click();

    const csvBtn = pd.getElementById('pe-csv-missed');
    expect(csvBtn).toBeTruthy();
    csvBtn.click();
    await wait(15);

    expect(blobs.length).toBeGreaterThanOrEqual(1);
    const csvBlob = blobs[blobs.length - 1];
    const bom = Array.from(new Uint8Array(await csvBlob.arrayBuffer()).slice(0, 3));
    expect(bom).toEqual([0xef, 0xbb, 0xbf]);
    const csvText = await csvBlob.text();
    expect(csvText).toContain('"date","script","item","status"');
    expect(csvText).toContain('"Digraph Cards","ship","Ask again"');
    expect(csvText).toContain('"Digraph Cards","throat","Ask again"');
    expect(downloads.some((n) => /^word-cards-missed-\d{4}-\d{2}-\d{2}\.csv$/.test(n))).toBe(true);
  });
});

describe('4. Wave 12 static hygiene', () => {
  it('keeps all 3 Wave 12 files free of unintended //domain patterns', () => {
    for (const rel of ['packets-results.js', 'packets_sound_teach_studio.js', 'packets-present-export.js']) {
      expect(read(rel), rel).not.toMatch(/[^\\:]\/\/[a-z]+\.[a-z]+/i);
    }
  });
});
