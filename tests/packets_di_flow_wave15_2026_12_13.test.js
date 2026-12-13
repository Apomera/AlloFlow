// Wave 15 Direct Instruction flow enhancements (2026-12-13):
// 1. Read-Along & Class live tally missed-word Blend + Vocab reteach parity (packets-read-along.js + packets-class.js)
// 2. Literacy CBM NWF & LNF/RAN missed-item DI drill handoffs (packets-literacy-cbm.js)
// 3. Maze Reading Practice misses & 3-consecutive-error caution in Results smallGroupDiHuddleReport (packets_results_reader.js)
// 4. Wave 15 static hygiene checks

import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const reader = require('../packets_results_reader.js');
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

describe('1. Read-Along & Class live tally missed-word Blend + Vocab reteach parity', () => {
  it('renders Vocab practice (missed) and Blend missed words links in Read-Along live tally bar and wires Blend in Class script', async () => {
    const dom = new JSDOM(read('packets-read-along.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-read-along.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.scrollTo = () => {};
    w.URL.createObjectURL = () => 'blob:ra-w15';
    w.URL.revokeObjectURL = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_vocab_bank_en.js') w.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else w.eval(read(src));
    }
    w.eval(read('packets-print-cards.js'));
    await wait(25);

    w.AlloPacketReadAlongPage.importDraft({
      kind: 'read_along',
      title: 'Pond Life',
      text: 'A green frog lives in a cool wetland habitat.',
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
    expect(bar).toBeTruthy();
    const vocabLink = bar.querySelector('[data-di-followup-drill="vocab"]');
    expect(vocabLink).toBeTruthy();
    expect(vocabLink.getAttribute('href')).toContain('packets-vocab.html#rehearse=');
    expect(vocabLink.getAttribute('href')).toContain('&script=1');

    const blendLink = bar.querySelector('[data-di-blend-missed="1"]');
    expect(blendLink).toBeTruthy();
    expect(blendLink.getAttribute('href')).toContain('packets-make.html#rehearse=');
    expect(blendLink.getAttribute('href')).toContain('&teach=words');

    // Verify Class Teacher Script live tally bar wires Blend missed words too
    const classSrc = read('packets-class.js');
    expect(classSrc).toContain("setAttribute('data-class-blend-missed', '1')");
    expect(classSrc).toContain("packets-make.html#rehearse=' + encodeURIComponent(singleLit.join(',')) + '&teach=words'");
  });
});

describe('2. Literacy CBM NWF & LNF/RAN missed-item DI drill links (packets-literacy-cbm.js)', () => {
  it('mounts Word-Card & Teach/Blend drills on NWF misses and Quick Naming DI script on LNF misses', async () => {
    const dom = new JSDOM(read('packets-literacy-cbm.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-literacy-cbm.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:cbm-w15';
    w.URL.revokeObjectURL = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await wait(40);

    // A) Switch to NWF and flag first 2 pseudowords as missed
    const kindSel = d.getElementById('f-lit-kind');
    kindSel.value = 'NWF';
    kindSel.dispatchEvent(new w.Event('change'));
    await wait(30);

    const nwfBtns = [...d.querySelectorAll('#lit-cbm-live-grid button[data-lit-idx]')];
    expect(nwfBtns.length).toBeGreaterThan(4);
    nwfBtns[0].click();
    nwfBtns[1].click();
    await wait(25);

    const wcLink = d.querySelector('[data-lit-cbm-word-cards-script="1"]');
    expect(wcLink).toBeTruthy();
    expect(wcLink.hidden).toBe(false);
    expect(wcLink.getAttribute('href')).toContain('packets-present-export.html#words=');
    expect(wcLink.getAttribute('href')).toContain('&script=1');

    const tsLink = d.getElementById('lit-cbm-teach-sounds');
    expect(tsLink).toBeTruthy();
    expect(tsLink.getAttribute('href')).toContain('packets-make.html#rehearse=');
    expect(tsLink.getAttribute('href')).toContain('&teach=words');

    const qnLinkBefore = d.querySelector('[data-lit-cbm-qn-script="1"]');
    expect(!qnLinkBefore || qnLinkBefore.hidden).toBe(true);

    // B) Switch to LNF and flag first 2 letters as missed
    kindSel.value = 'LNF';
    kindSel.dispatchEvent(new w.Event('change'));
    await wait(30);

    const lnfBtns = [...d.querySelectorAll('#lit-cbm-live-grid button[data-lit-idx]')];
    expect(lnfBtns.length).toBeGreaterThan(4);
    lnfBtns[0].click();
    lnfBtns[1].click();
    await wait(25);

    const qnLink = d.querySelector('[data-lit-cbm-qn-script="1"]');
    expect(qnLink).toBeTruthy();
    expect(qnLink.hidden).toBe(false);
    expect(qnLink.getAttribute('href')).toContain('packets-symbol-runner.html#rehearse=');
    expect(qnLink.getAttribute('href')).toContain('&script=1');
    expect(d.querySelector('[data-lit-cbm-word-cards-script="1"]').hidden).toBe(true);
  });
});

describe('3. Maze Reading signals in Results smallGroupDiHuddleReport (packets_results_reader.js)', () => {
  it('surfaces Practice Maze misses and 3-consecutive-error ceiling cautions under maze_context station', () => {
    const huddle = reader.smallGroupDiHuddleReport([
      {
        label: 'Amina',
        sessions: [
          {
            mode: 'practice',
            learner: 'Amina',
            items: [
              { activity: 'maze_reading', target: 'habitat', correct: false, firstTry: false },
              { activity: 'maze_reading', target: 'stream', correct: true, firstTry: true },
            ],
          },
          {
            mode: 'probe',
            learner: 'Amina',
            items: [
              { activity: 'maze_reading', target: 'probeonly', correct: false, firstTry: false },
            ],
          },
        ],
      },
      {
        label: 'Mateo',
        sessions: [
          {
            mode: 'probe',
            learner: 'Mateo',
            mazeCeiling: { ceilingItem: 6 },
            items: [],
          },
        ],
      },
    ]);

    expect(huddle.hasData).toBe(true);
    const mz = huddle.stations.find((s) => s.key === 'maze_context');
    expect(mz).toBeTruthy();
    expect(mz.domain).toBe('Maze Reading');
    expect(mz.href).toBe('packets-maze.html#practice-mode&script=1');
    expect(mz.students).toEqual(['Amina', 'Mateo']);
    expect(mz.items).toContain('habitat');
    expect(mz.items).toContain('3 consecutive misses (item 6)');
    expect(mz.items).not.toContain('probeonly');
    expect(mz.items).not.toContain('stream');
  });
});

describe('4. Wave 15 static hygiene', () => {
  it('keeps all 4 Wave 15 files free of unintended //domain patterns', () => {
    for (const rel of ['packets-read-along.js', 'packets-class.js', 'packets-literacy-cbm.js', 'packets_results_reader.js']) {
      expect(read(rel), rel).not.toMatch(/[^\\:]\/\/[a-z]+\.[a-z]+/i);
    }
  });
});
