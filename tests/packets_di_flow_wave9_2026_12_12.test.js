// Wave 9 Direct Instruction flow enhancements (2026-12-13):
// 1. packets-print-cards.js cycling Jump to missed + kind-aware reteach links (symbols w/ digits, vocab, phonics)
// 2. packets-read-along.js cycling Jump to missed + Word-Card DI drill for flagged preview words
// 3. packets-class.js live DI tally parity (Got it/Ask again summary, Show missed only, cycling Jump to missed, Word-Card DI drill, Copy tally)
// 4. packets-packs.js opt-in #f-zip-include-scripts Teacher DI script bundling inside bulk Starter Pack ZIPs (default off, Check packs excluded)
// 5. packets-research.html alignment update & Wave 9 static hygiene

import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const ZIP = require('../packets_zip.js');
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

describe('1. packets-print-cards.js cycling Jump to missed & kind-aware reteach links', () => {
  it('cycles Jump to missed across multiple missed items and exposes vocab, phonics, and alphanumeric symbol reteach links', async () => {
    const dom = new JSDOM('<!doctype html><html><head></head><body><main id="m"></main></body></html>', {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-vocab.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.scrollTo = () => {};
    w.eval(read('packets-print-cards.js'));
    const pc = w.AlloPacketPrintCards;

    // A) Vocabulary DI script -> Jump to missed cycles 1 -> 2 -> 1 + Vocab practice (missed) sibling
    pc.openVocabDiScript({
      title: 'Habitats Vocab',
      mode: 'practice',
      entries: [
        { word: 'habitat', meaning: 'Natural home of an animal or plant.' },
        { word: 'predator', meaning: 'An animal that hunts other animals.' },
        { word: 'shelter', meaning: 'A safe place to stay.' },
      ],
    });
    await wait(20);
    const missBtns = [...d.querySelectorAll('.pc-di-sheet [data-di-mark="miss"]')];
    expect(missBtns.length).toBeGreaterThanOrEqual(2);
    missBtns[0].click();
    missBtns[1].click();
    await wait(15);

    const bar = d.querySelector('[data-di-missed-bar="1"]');
    expect(bar).toBeTruthy();
    expect(bar.hidden).toBe(false);
    expect(bar.querySelector('[data-di-followup-drill="words"]').getAttribute('href')).toContain('packets-present-export.html#words=habitat%2Cpredator&script=1');
    expect(bar.querySelector('[data-di-followup-drill="vocab"]').getAttribute('href')).toContain('packets-vocab.html#rehearse=habitat%2Cpredator&script=1');

    // Cycling Jump to missed moves focus from missBtns[0] -> missBtns[1] -> missBtns[0]
    const jump = bar.querySelector('[data-di-jump-missed="1"]');
    jump.click();
    expect(d.activeElement).toBe(missBtns[0]);
    jump.click();
    expect(d.activeElement).toBe(missBtns[1]);
    jump.click();
    expect(d.activeElement).toBe(missBtns[0]);

    // B) Word Cards DI script -> Phonics practice (missed) sibling
    pc.openWordCardsDiScript({
      title: 'Digraph Cards',
      mode: 'practice',
      entries: [
        { word: 'ship', phonemes: ['sh', 'i', 'p'] },
        { word: 'chat', phonemes: ['ch', 'a', 't'] },
      ],
    });
    await wait(20);
    const wcMiss = [...d.querySelectorAll('.pc-di-sheet [data-di-mark="miss"]')];
    wcMiss[0].click();
    await wait(15);
    const wcBar = d.querySelector('[data-di-missed-bar="1"]');
    expect(wcBar.querySelector('[data-di-followup-drill="phonics"]').getAttribute('href')).toContain('packets-make.html#rehearse=ship&script=1');

    // C) Quick Naming (Symbol Runner) DI script with numeric + letter symbols -> Rehearse missed symbols
    pc.openSymbolRunnerDiScript({
      title: 'Mixed Symbols',
      mode: 'practice',
      symbols: ['7', 'b', '12', 'd'],
    });
    await wait(20);
    const srMiss = [...d.querySelectorAll('.pc-di-sheet [data-di-mark="miss"]')];
    expect(srMiss.length).toBeGreaterThanOrEqual(2);
    srMiss[0].click();
    srMiss[1].click();
    await wait(15);
    const srBar = d.querySelector('[data-di-missed-bar="1"]');
    const srLink = srBar.querySelector('[data-di-followup-drill="symbols"]');
    expect(srLink).toBeTruthy();
    expect(srLink.getAttribute('href')).toContain('packets-symbol-runner.html#rehearse=7%2Cb&script=1');
  });
});

describe('2. packets-read-along.js cycling Jump to missed & preview-word Word-Card drill', () => {
  it('cycles Jump to missed across flagged preview words and renders Word-Card DI drill link', async () => {
    const dom = new JSDOM(read('packets-read-along.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-read-along.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:ra-w9';
    w.URL.revokeObjectURL = () => {};
    w.scrollTo = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_vocab_bank_en.js') w.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else w.eval(read(src));
    }
    w.eval(read('packets-print-cards.js'));
    await wait(30);

    w.AlloPacketReadAlongPage.importDraft({
      kind: 'read_along',
      title: 'Pond Life',
      text: 'A green frog lives in a cool wetland habitat. It jumps across the mossy pond.',
      customSupports: [
        { line: 0, quote: 'habitat', text: 'natural home of an animal or plant' },
        { line: 0, quote: 'wetland', text: 'land covered with shallow water' },
      ],
      mode: 'practice',
      openScript: true,
    });
    await waitUntil(() => {
      const m = d.getElementById('preview-ra-script-view');
      return m && !m.hidden;
    }, 2000);

    const modal = d.getElementById('preview-ra-script-view');
    const missBtns = [...modal.querySelectorAll('[data-di-mark="miss"]')];
    expect(missBtns.length).toBeGreaterThanOrEqual(2);
    missBtns[0].click();
    missBtns[1].click();
    await wait(15);

    const bar = modal.querySelector('[data-di-missed-bar="1"]');
    expect(bar && !bar.hidden).toBe(true);
    const jump = bar.querySelector('[data-di-jump-missed="1"]');
    jump.click();
    expect(d.activeElement).toBe(missBtns[0]);
    jump.click();
    expect(d.activeElement).toBe(missBtns[1]);

    const wcLink = bar.querySelector('[data-di-followup-drill="words"]');
    expect(wcLink).toBeTruthy();
    expect(wcLink.getAttribute('href')).toContain('packets-present-export.html#words=');
    expect(wcLink.getAttribute('href')).toContain('&script=1');
  });
});

describe('3. packets-class.js interactive Class Teacher Script live DI tally parity', () => {
  it('wires Got it / Ask again summary, Show missed only, cycling Jump to missed, Word-Card DI drill, and Copy tally', () => {
    const src = read('packets-class.js');
    expect(src).toContain('data-class-tally-summary');
    expect(src).toContain('data-class-filter-missed');
    expect(src).toContain('data-class-jump-missed');
    expect(src).toContain('data-class-word-cards-drill');
    expect(src).toContain('data-class-copy-tally');
    expect(src).toContain('packets-present-export.html#words=');
  });
});

describe('4. packets-packs.js opt-in Teacher DI script bundling inside Starter Pack bulk ZIPs', () => {
  it('defaults off (keeping student-only ZIP intact) and bundles Teacher-Scripts/*.html for Practice packs only when opted in', async () => {
    const dom = new JSDOM(read('packets-packs.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-packs.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    const downloads = [];
    w.URL.createObjectURL = (blob) => {
      const id = 'blob:packs-zip-' + downloads.length;
      downloads.push({ url: id, blob, download: '' });
      return id;
    };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {
      const hit = downloads.find((x) => x.url === this.href);
      if (hit) hit.download = this.download;
    };
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await wait(50);

    const optBox = d.getElementById('f-zip-include-scripts');
    expect(optBox).toBeTruthy();
    expect(optBox.checked).toBe(false);

    // Filter to ELA / Reading (contains Practice Maze & Choice direct packs)
    const subj = d.getElementById('f-subject');
    const elaOpt = [...subj.options].find((o) => /reading|ela|literacy/i.test(o.value) || /reading|ela|literacy/i.test(o.textContent));
    if (elaOpt) {
      subj.value = elaOpt.value;
      subj.dispatchEvent(new w.Event('change'));
      await wait(25);
    }

    // 1) Default unchecked -> NO Teacher-Scripts/ entries
    d.getElementById('btn-download-zip').click();
    await wait(30);
    expect(downloads.length).toBe(1);
    const entriesOff = ZIP.readZip(new Uint8Array(await downloads[0].blob.arrayBuffer()));
    expect(entriesOff.some((e) => e.name.startsWith('Teacher-Scripts/'))).toBe(false);

    // 2) Checked -> bundles Teacher-Scripts/*.html for Practice packs only + lists them in README
    optBox.checked = true;
    d.getElementById('btn-download-zip').click();
    await wait(30);
    expect(downloads.length).toBe(2);
    const entriesOn = ZIP.readZip(new Uint8Array(await downloads[1].blob.arrayBuffer()));
    const scriptEntries = entriesOn.filter((e) => e.name.startsWith('Teacher-Scripts/'));
    expect(scriptEntries.length).toBeGreaterThan(0);
    scriptEntries.forEach((e) => {
      expect(e.crcOk, e.name + ' crcOk').toBe(true);
      expect(e.name).not.toMatch(/check/i);
    });
    const readmeTxt = new TextDecoder('utf-8').decode(entriesOn.find((e) => e.name === 'README-starter-packs.txt').bytes);
    expect(readmeTxt).toContain('Included Teacher DI scripts');
  });
});

describe('5. packets-research.html update & Wave 9 static hygiene', () => {
  it('keeps packets-research.html strict-CSP & aligned and all 4 Wave 9 JS files free of //word.word', () => {
    const resHtml = read('packets-research.html');
    expect(resHtml).toContain("connect-src 'none'");
    expect(resHtml).toContain('RtI Reading K–2 (2009), Rec 3 (Strong)');
    expect(resHtml).toContain('Starter Packs');
    const british = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
    expect(resHtml.replace(/<head[\s\S]*?<\/head>/i, '')).not.toMatch(british);

    for (const file of ['packets-print-cards.js', 'packets-read-along.js', 'packets-class.js', 'packets-packs.js']) {
      expect(read(file), file + ' should not contain //word.word').not.toMatch(/[^\\:]\/\/[a-z]+\.[a-z]+/i);
    }
  });
});
