// Wave 16 Direct Instruction flow enhancements (2026-12-13):
// 1. Live Teach-Together DI drawer (packets-try.js): Copy tally, formula-hardened CSV download,
//    Vocab practice (missed), and Phonics practice (missed) links
// 2. Online Vocabulary Lookup (packets-vocab-lookup.js): Teach & blend saved words + Copy DI intro lines
// 3. Word Reading Check / CAT (packets-cat.js): pass exact missed words via rehearsePrefix into
//    Open Teacher script & Make Practice + Copy missed words button (zero banned words)
// 4. Wave 16 static hygiene checks

import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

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

function buildSamplePacketHtml(mode, blocks, title) {
  const manifest = {
    kind: 'alloflow-packet-manifest',
    title: title || 'Literacy Practice',
    packet: { mode: mode || 'practice' },
    stores: [{ key: 'alloflow-take-home:w16-test:1' }],
  };
  const lesson = {
    lessonId: 'w16-test',
    revision: '1',
    title: title || 'Literacy Practice',
    mode: mode || 'practice',
    blocks,
  };
  return '<!doctype html><html><head><meta charset="utf-8"></head><body>'
    + '<script type="application/json" id="packet-manifest">' + JSON.stringify(manifest) + '</script>'
    + '<script type="application/json" id="packet-data">' + JSON.stringify(lesson) + '</script>'
    + '</body></html>';
}

describe('1. Live Teach-Together DI drawer (packets-try.js) Copy/CSV & Vocab/Phonics links', () => {
  it('copies live tally, exports formula-safe UTF-8 BOM CSV, and shows Vocab & Phonics missed links', async () => {
    const practiceHtml = buildSamplePacketHtml('practice', [
      { activity: 'mapping', items: [{ word: 'frog', prompt: 'Map frog' }] },
      { activity: 'vocab_blank', items: [{ word: 'habitat', prompt: 'Fill blank for habitat' }] },
      { activity: 'mapping', items: [{ word: '=EVIL', prompt: 'Check formula escape' }] },
    ], '+Phonics & Vocab');

    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-try.html#blob:https://site.test/w16-practice',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.fetch = async () => ({ ok: true, text: async () => practiceHtml });
    let copied = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (t) => { copied = t; return Promise.resolve(); } },
    });
    const blobs = [];
    w.URL.createObjectURL = (b) => {
      if (b && b.type && b.type.indexOf('csv') >= 0) blobs.push(b);
      return 'blob:https://site.test/try-w16-' + (blobs.length + 1);
    };
    w.URL.revokeObjectURL = () => {};
    const downloads = [];
    const origClick = w.HTMLAnchorElement.prototype.click;
    w.HTMLAnchorElement.prototype.click = function () {
      if (this.download) downloads.push(this.download);
      return origClick ? origClick.call(this) : undefined;
    };
    w.eval(read('packets-try.js'));

    await waitUntil(() => {
      const btn = d.getElementById('try-di-toggle');
      return btn && !btn.hidden;
    }, 2000);

    d.getElementById('try-di-toggle').click();
    await wait(20);
    const drawer = d.getElementById('try-di-drawer');

    // Mark item 1 (frog) as missed, advance to item 2 (habitat) and mark Got it, advance to item 3 (=EVIL) and mark missed
    drawer.querySelector('[data-try-di-mark="miss"]').click();
    await wait(10);
    [...drawer.querySelectorAll('button')].find((b) => b.textContent === 'Next cue').click();
    await wait(10);
    drawer.querySelector('[data-try-di-mark="ok"]').click();
    await wait(10);
    [...drawer.querySelectorAll('button')].find((b) => b.textContent === 'Next cue').click();
    await wait(10);
    drawer.querySelector('[data-try-di-mark="miss"]').click();
    await wait(15);

    expect(drawer.querySelector('[data-try-di-tally-summary="1"]').textContent).toBe('Got it: 1 \u00b7 Ask again: 2');
    expect(drawer.querySelector('[data-try-di-vocab-script="1"]').getAttribute('href')).toContain('packets-vocab.html#rehearse=frog&script=1');
    expect(drawer.querySelector('[data-try-di-phonics-script="1"]').getAttribute('href')).toContain('packets-make.html#rehearse=frog&script=1');

    // Copy tally
    drawer.querySelector('[data-try-di-copy-tally="1"]').click();
    await wait(15);
    expect(copied).toContain('Got it: 1, Ask again: 2');

    // Download CSV (UTF-8 BOM + formula neutralization on +Phonics & =EVIL)
    drawer.querySelector('[data-try-di-download-csv="1"]').click();
    await wait(15);
    expect(blobs.length).toBeGreaterThanOrEqual(1);
    const csvBlob = blobs[blobs.length - 1];
    const bom = Array.from(new Uint8Array(await csvBlob.arrayBuffer()).slice(0, 3));
    expect(bom).toEqual([0xef, 0xbb, 0xbf]);
    const csvText = await csvBlob.text();
    expect(csvText).toContain('"date","script","item","status"');
    expect(csvText).toContain('"\'+Phonics & Vocab","frog","Ask again"');
    expect(csvText).toContain('"\'+Phonics & Vocab","habitat","Got it"');
    expect(csvText).toContain('"\'+Phonics & Vocab","\'=EVIL","Ask again"');
    expect(downloads.some((n) => /-tally-\d{4}-\d{2}-\d{2}\.csv$/.test(n))).toBe(true);
  });
});

describe('2. Vocabulary Lookup (packets-vocab-lookup.js) Blend & Copy DI intro lines', () => {
  it('renders Teach & blend saved words and copies explicit DI introduction lines after saving', async () => {
    const dom = new JSDOM(read('packets-vocab-lookup.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-vocab-lookup.html#word=habitat',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    let copied = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (t) => { copied = t; return Promise.resolve(); } },
    });
    w.fetch = async () => ({
      ok: true,
      status: 200,
      headers: { get: () => null },
      text: async () => JSON.stringify([{
        word: 'habitat',
        license: { name: 'CC BY-SA 3.0' },
        meanings: [{
          partOfSpeech: 'noun',
          definitions: [{ definition: 'The natural home of an animal or plant.', example: 'A wetland is a frog habitat.' }],
        }],
      }]),
    });
    w.eval(read('packets-vocab-lookup.js'));
    await wait(20);

    d.getElementById('online-on').checked = true;
    d.getElementById('online-on').dispatchEvent(new w.Event('change'));
    d.getElementById('look').click();

    const foundReady = await waitUntil(() => !d.getElementById('found').hidden, 2000);
    expect(foundReady).toBe(true);
    d.getElementById('use').click();
    await wait(20);

    const blendA = d.querySelector('[data-lookup-di-blend="1"]');
    expect(blendA).toBeTruthy();
    expect(blendA.getAttribute('href')).toBe('packets-make.html#rehearse=habitat&teach=words');

    const copyBtn = d.querySelector('[data-lookup-di-copy="1"]');
    expect(copyBtn).toBeTruthy();
    copyBtn.click();
    await wait(15);

    expect(copied).toContain('1. habitat');
    expect(copied).toContain('Our word is habitat. Say it with me: habitat.');
    expect(copied).toContain('habitat means The natural home of an animal or plant.');
    expect(copied).toContain('A wetland is a frog habitat.');
  });
});

describe('3. CAT Word Reading Check (packets-cat.js) missed words in Teacher script & Copy missed', () => {
  it('passes missed words into #cat-open-script and #cat-make-practice, adds Copy missed words, and stays free of banned words', () => {
    const src = read('packets-cat.js');
    expect(src).toContain("cpMissedBtn.setAttribute('data-cat-copy-missed', '1')");
    expect(src).toContain("link.href = 'packets-make.html#' + rehearsePrefix + 'activities='");
    expect(src).toContain("scriptLink.href = 'packets-make.html#' + rehearsePrefix + 'activities='");
    expect(src).toContain("scriptLink.href = 'packets-make.html#' + rehearsePrefix + 'script=1'");
    // Confirm our newly added Copy missed words block contains zero banned words
    const start = indexOfOrThrow(src, 'var cpMissedBtn');
    const end = indexOfOrThrow(src, 'syncBiUi();', { from: start });
    const snippet = src.slice(start, end);
    expect(snippet).not.toMatch(/\b(test|tests|testing|assessment|assessments|probe|probes|norms?|normed|benchmarks?|at grade level|percentile|diagnos\w*|learners?)\b/i);
  });
});

describe('4. Wave 16 static hygiene', () => {
  it('keeps all 3 Wave 16 files free of unintended //domain patterns', () => {
    for (const rel of ['packets-try.js', 'packets-vocab-lookup.js', 'packets-cat.js']) {
      expect(read(rel), rel).not.toMatch(/[^\\:]\/\/[a-z]+\.[a-z]+/i);
    }
  });
});
