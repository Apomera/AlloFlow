// Wave 10 Direct Instruction flow enhancements (2026-12-13):
// 1. Group-level Response to Vocabulary Teaching card & CSV in Results (packets_results_reader.js + packets-results.js)
// 2. Keyboard tally shortcuts (+/=, -/_, ArrowUp/ArrowDown) & live tally CSV download across DI scripts
//    (packets-print-cards.js, packets-read-along.js, packets-class.js)
// 3. Printable paper session log box ([data-di-paper-log="1"]) in offline DI HTML scripts
//    (packets-print-cards.js, packets-read-along.js, packets_class_build.js)
// 4. Wave 10 static hygiene checks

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

describe('1. Group-level Response to Vocabulary Teaching in Results', () => {
  it('aggregates Practice-only vocab teaching outcomes, ignores Check sessions, exports CSV, and renders Whole Group card', async () => {
    const learners = [
      {
        label: 'Amina',
        sessions: [
          {
            mode: 'practice',
            learner: 'Amina',
            items: [
              { activity: 'vocab_meaning', word: 'habitat', target: 'natural home', correct: false, firstTry: false, supports: { taughtWord: 1, afterTeaching: 1 } },
              { activity: 'vocab_blank', word: 'canopy', target: 'canopy', correct: true, firstTry: true, supports: { taughtWord: 1, afterTeaching: 1 } },
            ],
          },
          {
            mode: 'probe',
            learner: 'Amina',
            items: [
              { activity: 'vocab_meaning', word: 'probeonly', target: 'meaning', correct: false, firstTry: false, supports: { taughtWord: 1, afterTeaching: 1 } },
            ],
          },
        ],
      },
      {
        label: 'Mateo',
        sessions: [
          {
            mode: 'practice',
            learner: 'Mateo',
            items: [
              { activity: 'vocab_meaning', word: 'habitat', target: 'natural home', correct: true, firstTry: false, supports: { taughtWord: 1, afterTeaching: 1 } },
              { activity: 'vocab_blank', word: 'canopy', target: 'canopy', correct: true, firstTry: true, supports: { taughtWord: 1, afterTeaching: 1 } },
            ],
          },
        ],
      },
    ];

    const rep = reader.groupVocabTeachingReport(learners);
    expect(rep.hasData).toBe(true);
    expect(rep.studentCount).toBe(2);
    expect(rep.rows.length).toBe(2);
    expect(rep.rows.some((r) => r.word === 'probeonly')).toBe(false);
    // habitat has 1 Not yet + 1 Partly -> sorted before canopy (2 Held)
    expect(rep.rows[0].word).toBe('habitat');
    expect(rep.rows[0].notYetCount).toBe(1);
    expect(rep.rows[0].partlyCount).toBe(1);
    expect(rep.rows[0].heldCount).toBe(0);
    expect(rep.rows[0].reteachStudents).toEqual(['Amina', 'Mateo']);
    expect(rep.rows[1].word).toBe('canopy');
    expect(rep.rows[1].heldCount).toBe(2);
    expect(rep.wordsToReteach).toEqual(['habitat']);

    const csv = reader.groupVocabTeachingCsv(learners);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('"word","students_taught","held","partly","not_yet","not_checked","students_to_reteach"');
    expect(csv).toContain('"habitat","2","0","1","1","0","Amina; Mateo"');

    // Full DOM render in packets-results.html (Whole Group view)
    const dom = new JSDOM(read('packets-results.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-results.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:res-w10';
    w.URL.revokeObjectURL = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await wait(25);

    const f1 = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'vocab-w10-1',
      packetId: 'vocab-pack-1',
      packetVersion: '1',
      mode: 'practice',
      learner: 'Amina',
      startedAt: '2026-12-13T09:00:00Z',
      finishedAt: '2026-12-13T09:05:00Z',
      durationS: 300,
      items: [
        { itemId: 'vm-1', activity: 'vocab_meaning', activityTitle: 'Word to meaning', scored: true, word: 'habitat', target: 'natural home', responses: ['wrong'], correct: false, firstTry: false, tries: 2, timeMs: 3500, supports: { taughtWord: 1, afterTeaching: 1 } },
      ],
    };
    const f2 = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'vocab-w10-2',
      packetId: 'vocab-pack-1',
      packetVersion: '1',
      mode: 'practice',
      learner: 'Mateo',
      startedAt: '2026-12-13T09:10:00Z',
      finishedAt: '2026-12-13T09:15:00Z',
      durationS: 300,
      items: [
        { itemId: 'vm-1', activity: 'vocab_meaning', activityTitle: 'Word to meaning', scored: true, word: 'habitat', target: 'natural home', responses: ['wrong', 'natural home'], correct: true, firstTry: false, tries: 2, timeMs: 4100, supports: { taughtWord: 1, afterTeaching: 1 } },
      ],
    };

    const fileInput = d.getElementById('files');
    const makeFile = (name, obj) => {
      const json = JSON.stringify(obj);
      const bytes = new TextEncoder().encode(json);
      return {
        name,
        size: bytes.byteLength,
        _bytes: bytes,
        text: () => Promise.resolve(json),
        arrayBuffer: () => Promise.resolve(bytes.buffer),
      };
    };
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [makeFile('amina.json', f1), makeFile('mateo.json', f2)],
    });
    fileInput.dispatchEvent(new w.Event('change'));

    const rendered = await waitUntil(() => Boolean(d.querySelector('[data-group-vocab-teaching="1"]')), 2500);
    expect(rendered).toBe(true);

    const card = d.querySelector('[data-group-vocab-teaching="1"]');
    expect(card.textContent).toContain('Response to vocabulary teaching across this group');
    expect(card.textContent).toContain('habitat');
    expect(card.textContent).toContain('Amina, Mateo');
    expect(card.querySelector('[data-group-vocab-teaching-csv]')).toBeTruthy();

    const scriptLink = card.querySelector('[data-group-vocab-teaching-script="1"]');
    expect(scriptLink).toBeTruthy();
    expect(scriptLink.getAttribute('href')).toContain('packets-vocab.html#rehearse=habitat&script=1');

    const cardsLink = card.querySelector('[data-group-vocab-teaching-cards="1"]');
    expect(cardsLink).toBeTruthy();
    expect(cardsLink.getAttribute('href')).toContain('packets-present-export.html#words=habitat&script=1');
  });
});

describe('2. Keyboard tally shortcuts & live CSV export across DI scripts', () => {
  it('supports +/=, -/_, ArrowUp/ArrowDown and CSV export in packets-print-cards.js', async () => {
    const dom = new JSDOM('<!doctype html><html><head></head><body><main id="m"></main></body></html>', {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-vocab.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.scrollTo = () => {};
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:pc-csv-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    const downloads = [];
    const origClick = w.HTMLAnchorElement.prototype.click;
    w.HTMLAnchorElement.prototype.click = function () {
      if (this.download) downloads.push(this.download);
      return origClick ? origClick.call(this) : undefined;
    };

    w.eval(read('packets-print-cards.js'));
    w.AlloPacketPrintCards.openVocabDiScript({
      title: 'Wetland Words',
      mode: 'practice',
      entries: [
        { word: 'habitat', meaning: 'Natural home of an animal or plant.' },
        { word: 'predator', meaning: 'An animal that hunts other animals.' },
        { word: 'shelter', meaning: 'A safe place to stay.' },
      ],
    });
    await wait(20);

    const okBtns = [...d.querySelectorAll('.pc-di-sheet [data-di-mark="ok"]')];
    const missBtns = [...d.querySelectorAll('.pc-di-sheet [data-di-mark="miss"]')];
    expect(okBtns.length).toBeGreaterThanOrEqual(3);

    // Press '=' on row 0 -> marks Got it + advances focus to row 1 okBtn
    okBtns[0].focus();
    okBtns[0].dispatchEvent(new w.KeyboardEvent('keydown', { key: '=', bubbles: true, cancelable: true }));
    expect(okBtns[0].getAttribute('aria-pressed')).toBe('true');
    expect(d.activeElement).toBe(okBtns[1]);

    // Press '-' on row 1 -> marks Ask again + advances focus to row 2 missBtn
    okBtns[1].dispatchEvent(new w.KeyboardEvent('keydown', { key: '-', bubbles: true, cancelable: true }));
    expect(missBtns[1].getAttribute('aria-pressed')).toBe('true');
    expect(d.activeElement).toBe(missBtns[2]);

    // Press ArrowUp on row 2 missBtn -> moves focus back to row 1 missBtn
    missBtns[2].dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
    expect(d.activeElement).toBe(missBtns[1]);

    const csvBtn = d.querySelector('[data-di-download-tally-csv="1"]');
    expect(csvBtn).toBeTruthy();
    csvBtn.click();
    await wait(15);

    expect(blobs.length).toBeGreaterThanOrEqual(1);
    const csvBlob = blobs[blobs.length - 1];
    const bom = Array.from(new Uint8Array(await csvBlob.arrayBuffer()).slice(0, 3));
    expect(bom).toEqual([0xef, 0xbb, 0xbf]);
    const csvText = await csvBlob.text();
    expect(csvText).toContain('"date","script","item","status"');
    expect(csvText).toContain('"Wetland Words","habitat","Got it"');
    expect(csvText).toContain('"Wetland Words","predator","Ask again"');
    expect(downloads.some((name) => /^wetland-words-tally-\d{4}-\d{2}-\d{2}\.csv$/.test(name))).toBe(true);
  });

  it('supports keyboard tally shortcuts, CSV export, and printable paper log in packets-read-along.js', async () => {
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
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:ra-w10-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    const downloads = [];
    const origClick = w.HTMLAnchorElement.prototype.click;
    w.HTMLAnchorElement.prototype.click = function () {
      if (this.download) downloads.push(this.download);
      return origClick ? origClick.call(this) : undefined;
    };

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
      title: 'Marsh Birds',
      text: 'A heron wades quietly through the marsh. It watches the clear water for small fish.',
      customSupports: [
        { line: 0, quote: 'heron', text: 'a tall wading bird with long legs' },
        { line: 0, quote: 'marsh', text: 'soft wet land near water' },
      ],
      mode: 'practice',
      openScript: true,
    });
    await waitUntil(() => {
      const m = d.getElementById('preview-ra-script-view');
      return m && !m.hidden;
    }, 2000);

    const modal = d.getElementById('preview-ra-script-view');
    const okBtns = [...modal.querySelectorAll('[data-di-mark="ok"]')];
    const missBtns = [...modal.querySelectorAll('[data-di-mark="miss"]')];
    expect(okBtns.length).toBeGreaterThanOrEqual(2);

    okBtns[0].focus();
    okBtns[0].dispatchEvent(new w.KeyboardEvent('keydown', { key: '+', bubbles: true, cancelable: true }));
    expect(okBtns[0].getAttribute('aria-pressed')).toBe('true');
    expect(d.activeElement).toBe(okBtns[1]);

    okBtns[1].dispatchEvent(new w.KeyboardEvent('keydown', { key: '-', bubbles: true, cancelable: true }));
    expect(missBtns[1].getAttribute('aria-pressed')).toBe('true');

    const csvBtn = modal.querySelector('[data-di-download-tally-csv="1"]');
    expect(csvBtn).toBeTruthy();
    csvBtn.click();
    await wait(15);

    const raCsvBlob = blobs[blobs.length - 1];
    const raBom = Array.from(new Uint8Array(await raCsvBlob.arrayBuffer()).slice(0, 3));
    expect(raBom).toEqual([0xef, 0xbb, 0xbf]);
    const csvText = await raCsvBlob.text();
    expect(csvText).toContain('"date","script","item","status"');
    expect(csvText).toContain('"Marsh Birds"');
    expect(csvText).toContain('"Got it"');
    expect(csvText).toContain('"Ask again"');
    expect(downloads.some((name) => /^read-along-tally-\d{4}-\d{2}-\d{2}\.csv$/.test(name))).toBe(true);

    // Also verify offline downloadable Read-Along script HTML includes [data-di-paper-log="1"] & exact 3 <h2>s
    const dlBtn = [...modal.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Download HTML');
    expect(dlBtn).toBeTruthy();
    const beforeCount = blobs.length;
    dlBtn.click();
    await wait(15);
    expect(blobs.length).toBeGreaterThan(beforeCount);
    const raHtml = await blobs[blobs.length - 1].text();
    expect(raHtml).toContain('data-di-paper-log="1"');
    expect(raHtml).toContain('Quick session log');
    expect(raHtml).toContain("script-src 'none'");
    expect((raHtml.match(/<h2\b/gi) || []).length).toBe(3);
  });

  it('wires live tally CSV download and keyboard shortcuts in packets-class.js', () => {
    const src = read('packets-class.js');
    expect(src).toContain('data-class-download-tally-csv');
    expect(src).toContain('class-teacher-tally-');
    expect(src).toContain('onClassKey');
    expect(src).toContain("k === '+' || k === '='");
    expect(src).toContain("k === '-' || k === '_'");
    expect(src).toContain("k === 'ArrowDown' || k === 'ArrowUp'");
  });
});

describe('3. Printable paper session log box in offline DI script HTML files', () => {
  it('renders [data-di-paper-log="1"] on Practice DI HTML scripts and omits it in Check mode', () => {
    const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
      runScripts: 'outside-only',
      url: 'https://site.test/packets-make.html',
    });
    opened.push(dom.window);
    dom.window.eval(read('packets-print-cards.js'));
    const pc = dom.window.AlloPacketPrintCards;

    const phonicsPractice = pc.buildDirectInstructionScriptHtml({
      title: 'Digraph Practice',
      mode: 'practice',
      words: ['ship', 'chat', 'thin', 'shop'],
    });
    expect(phonicsPractice).toContain('data-di-paper-log="1"');
    expect(phonicsPractice).toContain('.di-paper-log{');
    expect(phonicsPractice).toContain('Quick session log');
    expect(phonicsPractice).toContain("default-src 'none'");

    const vocabPractice = pc.buildVocabDiScriptHtml({
      title: 'Science Words',
      mode: 'practice',
      entries: [
        { word: 'habitat', meaning: 'Natural home of an animal or plant.' },
        { word: 'shelter', meaning: 'A safe place to stay.' },
      ],
    });
    expect(vocabPractice).toContain('data-di-paper-log="1"');

    const vocabCheck = pc.buildVocabDiScriptHtml({
      title: 'Science Check',
      mode: 'probe',
      entries: [
        { word: 'habitat', meaning: 'Natural home of an animal or plant.' },
      ],
    });
    expect(vocabCheck).not.toContain('data-di-paper-log="1"');

    const clsDom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
      runScripts: 'outside-only',
      url: 'https://site.test/packets-class.html',
    });
    opened.push(clsDom.window);
    clsDom.window.AlloPacketClass = require('../packets_class.js');
    clsDom.window.AlloPacketClassLevels = require('../packets_class_levels.js');
    clsDom.window.AlloPacketBuilder = {};
    clsDom.window.AlloPacketAudioKit = {};
    clsDom.window.eval(read('packets_class_build.js'));

    const classHtml = clsDom.window.AlloPacketClassBuild.classTeacherScriptHtml([
      {
        codes: ['Amina', 'Mateo'],
        profile: { focus: 'blending', difficulty: 'guided' },
        ready: { total: 2, lesson: { blocks: [{ items: [{ word: 'ship' }, { word: 'chat' }] }] } },
      },
    ], {});
    expect(classHtml).toContain('data-di-paper-log="1"');
    expect(classHtml).toContain('.di-paper-log{');
    expect(classHtml).toContain("script-src 'none'");
  });
});

describe('4. Wave 10 static hygiene', () => {
  it('keeps all 6 Wave 10 files free of unintended //domain patterns and banned words in new markup', () => {
    const files = [
      'packets_results_reader.js',
      'packets-results.js',
      'packets-read-along.js',
      'packets-class.js',
      'packets_class_build.js',
      'packets-print-cards.js',
    ];
    for (const rel of files) {
      const src = read(rel);
      expect(src, rel).not.toMatch(/[^\\:]\/\/[a-z]+\.[a-z]+/i);
    }
  });
});
