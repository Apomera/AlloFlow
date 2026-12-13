// 2026-12-13 (Wave 5): Direct Instruction flow enhancements across:
// 1) Present & Print Word Cards DI Drill Script + #words=...&script=1 auto-open (lazy-loaded, #file-count intact)
// 2) One-click Read-Along (openScript / #script=1) & Word Card Drill script handoffs from Results
// 3) Read-Along Comprehension Direct Instruction Coaching Guide in Add up results
// 4) Decoding & Spelling Practice Scaffolds summary & CSV + 1-click Phonics / Word-Card script handoffs in Results
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextEncoder, TextDecoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const cards = require('../packets-print-cards.js');
const reader = require('../packets_results_reader.js');

const read = (rel) => readFileSync(rel, 'utf8');
const wait = (ms = 20) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(pred, timeoutMs = 4000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const val = pred();
    if (val) return val;
    await wait(25);
  }
  return pred();
}

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

describe('1. Present & Print Word Cards Direct Instruction Drill Script', () => {
  it('builds a 4-section Word Card DI drill script with phonemes & definitions, strict CSP HTML, and blocks Check mode', () => {
    const checkBlocked = cards.buildWordCardsDiScriptModel({
      title: 'Benchmark Words',
      mode: 'probe',
      entries: [{ word: 'ship', phonemes: ['sh', 'i', 'p'] }],
    });
    expect(checkBlocked.empty).toBe(true);
    expect(checkBlocked.isCheckMode).toBe(true);
    expect(checkBlocked.sections).toEqual([]);

    const model = cards.buildWordCardsDiScriptModel({
      title: 'Blends & Science Words',
      mode: 'practice',
      entries: [
        { word: 'ship', phonemes: ['sh', 'i', 'p'], definition: 'A large boat that travels on the sea', example: 'The ship sailed across the bay.' },
        { word: 'habitat', phonemes: ['h', 'a', 'b', 'i', 't', 'a', 't'], definition: 'The natural place where a plant or animal lives', syllables: 'hab\u00b7i\u00b7tat' },
      ],
    });
    expect(model.empty).toBe(false);
    expect(model.sections).toHaveLength(4);
    expect(model.sections[1].showTally).toBe(true);
    expect(model.sections[1].items).toHaveLength(2);
    expect(model.sections[1].items[0].primary).toBe('ship');
    expect(model.sections[1].items[0].secondary).toContain('/sh/ /i/ /p/');
    expect(model.sections[1].items[1].secondary).toContain('hab\u00b7i\u00b7tat');

    const text = cards.wordCardsDiScriptToText(model);
    expect(text).toContain('MODEL AND LEAD THE OPENING CARDS');
    expect(text).toContain('CARD-BY-CARD DIRECT INSTRUCTION DRILL');
    expect(text).toContain('FIX A MISS RIGHT AWAY');
    expect(text).toContain('ship');
    expect(text).toContain('[ + ]');

    const html = cards.buildWordCardsDiScriptHtml(model);
    expect(html).toContain("default-src 'none'");
    expect(html).toContain('Blends &amp; Science Words');
  });

  it('keeps packets-present-export.html #file-count untouched and auto-opens Teacher script on #words=...&script=1', async () => {
    const html = read('packets-present-export.html');
    expect(html).toContain('id="pe-di-script"');
    expect(html).toContain('twenty-one files');
    expect(html).not.toMatch(/<script[^>]+packets-print-cards\.js/i);
    expect(html).not.toMatch(/<link[^>]+packets-print-cards\.css/i);

    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-present-export.html#words=habitat,predator,prey&script=1',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:pe-test';
    w.URL.revokeObjectURL = () => {};
    let openedWc = null;
    w.AlloPacketPrintCards = Object.assign({}, cards.create(d, w), {
      openWordCardsDiScript: (st) => { openedWc = st; },
    });
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_vocab_bank_en.js') w.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else w.eval(read(src));
    }
    await waitUntil(() => openedWc, 3000);
    expect(openedWc).toBeTruthy();
    expect(openedWc.mode).toBe('practice');
    expect(openedWc.entries.map((e) => e.word)).toEqual(['habitat', 'predator', 'prey']);
  });
});

describe('2. Read-Along openScript & Results Word-Card / Read-Along script handoffs', () => {
  it('opens Read-Along Teacher script preview automatically when importDraft receives cbm_orf with openScript:true', async () => {
    const html = read('packets-read-along.html');
    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-read-along.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:ra-test';
    w.URL.revokeObjectURL = () => {};
    w.scrollTo = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_vocab_bank_en.js') w.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else w.eval(read(src));
    }
    w.eval(read('packets-print-cards.js'));
    await wait(40);
    // Check mode must block auto-opening the Teacher script
    const okCheck = w.AlloPacketReadAlongPage.importDraft({
      kind: 'read_along',
      title: 'Check Passage',
      text: 'The dog ran fast. It jumped over a log.',
      mode: 'check',
      openScript: true,
    });
    expect(okCheck).toBe(true);
    await wait(40);
    const modalCheck = d.getElementById('preview-ra-script-view');
    expect(!modalCheck || modalCheck.hidden).toBe(true);

    const ok = w.AlloPacketReadAlongPage.importDraft({
      kind: 'cbm_orf',
      title: 'Repeated Reading: The Frog Pond',
      text: 'A small green frog sat on a flat log. It jumped into the cool pond with a splash.',
      mode: 'practice',
      openScript: true,
    });
    expect(ok).toBe(true);
    await waitUntil(() => {
      const m = d.getElementById('preview-ra-script-view');
      return m && !m.hidden;
    }, 2000);
    const modal = d.getElementById('preview-ra-script-view');
    expect(modal).toBeTruthy();
    expect(modal.hidden).toBe(false);
    expect(modal.textContent).toContain('Repeated Reading: The Frog Pond');
  });

  it('wires Read-Along Teacher script and Word-Card drill script sibling buttons in packets-results.js', () => {
    const src = read('packets-results.js');
    expect(src).toContain('data-word-cards-script');
    expect(src).toContain('packets-present-export.html#words=');
    expect(src).toContain('data-read-along-script');
    expect(src).toContain('packets-read-along.html#script=1');
  });
});

describe('3. Read-Along Comprehension Direct Instruction Coaching Guide in Results', () => {
  it('identifies weak comprehension skills and produces prioritized My turn / Together / Your turn cues', () => {
    const sessions = [{
      sessionId: 'ra-comp-1',
      mode: 'practice',
      learner: 'Jordan',
      date: '2026-12-12',
      readAlong: {
        byPage: [{
          page: 1,
          answers: [
            { question: 1, text: 'Water warms up', result: 'right', tries: 1 },
            { question: 2, text: 'Because clouds are heavy', result: 'not_right', tries: 3 },
            { question: 3, text: 'It moves fast', result: '', tries: 1 },
          ],
        }],
      },
      items: [{
        activity: 'read_along',
        questionMeta: [
          { n: 1, id: 'q1', kind: 'mc', skill: 'key_detail', prompt: 'What warms the water?', helpLevel: 0 },
          { n: 2, id: 'q2', kind: 'mc', skill: 'inference', prompt: 'Why did the plants droop?', helpLevel: 4 },
          { n: 3, id: 'q3', kind: 'open', skill: 'main_idea', prompt: 'What is this passage mostly about?' },
        ],
      }],
    }];
    const openMarks = {};
    openMarks[reader.openMarkKey('ra-comp-1', 1, 3, 'q3')] = 'not_yet';
    const compRep = reader.readAlongComprehensionReport(sessions, openMarks);
    const guide = reader.readAlongComprehensionGuide(compRep);

    expect(guide.hasData).toBe(true);
    expect(guide.disclaimer).toContain('not a standardized reading score');
    // key_detail was 100% with 0 help -> excluded; main_idea (level 5) & inference (level 4) -> prioritized
    expect(guide.focusSkills.map((f) => f.skill)).toEqual(['main_idea', 'inference']);
    expect(guide.focusSkills[0].model).toContain('My turn:');
    expect(guide.focusSkills[0].lead).toContain('Together:');
    expect(guide.focusSkills[0].test).toContain('Your turn:');
    expect(guide.summaryLine).toContain('Main idea');
    expect(guide.summaryLine).toContain('Inference');
  });
});

describe('4. Decoding & Spelling Practice Scaffolds Report in Results', () => {
  it('aggregates Practice-only decoding & spelling scaffolds, ignores Check sessions, and renders Results card with script handoffs', async () => {
    const sessions = [
      {
        mode: 'practice',
        learner: 'Devon',
        items: [
          { activity: 'decoding', word: 'ship', target: 'ship', correct: true, firstTry: false, supports: { decodingScaffold: 1 } },
          { activity: 'mapping', word: 'frog', target: 'f r o g', correct: false, firstTry: false, supports: { firstSoundHint: 1 } },
          { activity: 'missing_letter', word: 'cat', target: 'a', correct: true, firstTry: false, supports: { slowWordCue: 1, wordShown: 1 } },
        ],
      },
      {
        // Check sessions must be excluded
        mode: 'probe',
        learner: 'Devon',
        items: [
          { activity: 'decoding', word: 'checkonly', target: 'checkonly', correct: false, firstTry: false, supports: { decodingScaffold: 1 } },
        ],
      },
    ];

    const rep = reader.literacyScaffoldReport(sessions);
    expect(rep.hasData).toBe(true);
    expect(rep.totalUses).toBe(4);
    expect(rep.stillMissedCount).toBe(1);
    expect(rep.rightAfterCount).toBe(2);
    expect(rep.wordRows[0].word).toBe('frog'); // still missed sorted first
    expect(rep.wordRows[0].outcome).toBe('Still missed');
    expect(rep.wordRows.some((r) => r.word === 'checkonly')).toBe(false);
    expect(rep.wordsToReteach).toEqual(['frog', 'cat', 'ship']);
    expect(rep.disclaimer).toContain('Classroom practice counts only');

    const csv = reader.literacyScaffoldCsv(sessions, 'Devon');
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('"student","word","activity","scaffolds_used","scaffold_count","outcome"');
    expect(csv).toContain('"Devon","frog","Sound Mapping","First-sound spelling hint","1","Still missed"');

    // Full DOM verification inside packets-results.html
    const html = read('packets-results.html');
    const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://site.test/packets-results.html' });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:res-w5';
    w.URL.revokeObjectURL = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await wait(25);
    const payload = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'scaf-w5-1',
      packetId: 'ws-w5-practice',
      packetVersion: '1',
      mode: 'practice',
      learner: 'Devon',
      startedAt: '2026-12-13T09:00:00Z',
      finishedAt: '2026-12-13T09:04:00Z',
      durationS: 240,
      items: [
        { itemId: 'decoding-01', activity: 'decoding', activityTitle: 'Read & Match', scored: true, word: 'ship', target: 'ship', responses: ['cat', 'ship'], correct: true, firstTry: false, tries: 2, timeMs: 3200, supports: { decodingScaffold: 1 } },
        { itemId: 'mapping-01', activity: 'mapping', activityTitle: 'Sound Mapping', scored: true, word: 'frog', target: 'f r o g', responses: ['f o r g', 'f g o r'], correct: false, firstTry: false, tries: 2, timeMs: 5100, supports: { firstSoundHint: 1 } },
      ],
    };
    const raPayload = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'ra-w5-1',
      packetId: 'ra-w5-practice',
      packetVersion: '1',
      mode: 'practice',
      learner: 'Devon',
      startedAt: '2026-12-13T09:10:00Z',
      finishedAt: '2026-12-13T09:15:00Z',
      durationS: 300,
      items: [
        {
          itemId: 'read_along-01',
          activity: 'read_along',
          activityTitle: 'Read Along',
          scored: false,
          word: 'Page 1',
          responses: ['read', '1: Clouds are heavy (not right, 3 tries)'],
          questionMeta: [
            { n: 1, id: 'q1', page: 1, kind: 'mc', skill: 'inference', prompt: 'Why did the plants droop?', helpLevel: 4 },
          ],
          timeMs: 12000,
        },
      ],
    };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    const raBytes = new TextEncoder().encode(JSON.stringify(raPayload));
    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      value: [
        { name: 'devon-ws.json', size: bytes.byteLength, _bytes: bytes },
        { name: 'devon-ra.json', size: raBytes.byteLength, _bytes: raBytes },
      ],
      configurable: true,
    });
    fileInput.dispatchEvent(new w.Event('change'));
    await wait(80);

    const oneRadio = d.querySelector('input[name="view"][value="learner"]');
    oneRadio.checked = true;
    oneRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    await waitUntil(() => d.querySelector('[data-literacy-scaffolds="1"]') && d.querySelector('[data-comp-di-guide="1"]'), 2000);

    const compGuideBox = d.querySelector('[data-comp-di-guide="1"]');
    expect(compGuideBox).toBeTruthy();
    expect(compGuideBox.textContent).toContain('Next comprehension teaching focus (Direct Instruction)');
    expect(compGuideBox.textContent).toContain('Inference');
    expect(compGuideBox.textContent).toContain('My turn:');
    expect(compGuideBox.querySelector('[data-comp-di-link="1"]')).toBeTruthy();

    const card = d.querySelector('[data-literacy-scaffolds="1"]');
    expect(card).toBeTruthy();
    expect(card.textContent).toContain('Decoding & spelling scaffolds used in practice');
    expect(card.textContent).toContain('Sound-part reading guide');
    expect(card.textContent).toContain('First-sound spelling hint');
    expect(card.querySelector('[data-literacy-scaffolds-csv]')).toBeTruthy();
    const phonicsLink = card.querySelector('[data-literacy-scaffolds-script="1"]');
    expect(phonicsLink.getAttribute('href')).toContain('packets-make.html#rehearse=');
    expect(phonicsLink.getAttribute('href')).toContain('&script=1');
    const wcLink = card.querySelector('[data-literacy-scaffolds-cards="1"]');
    expect(wcLink.getAttribute('href')).toContain('packets-present-export.html#words=');
    expect(wcLink.getAttribute('href')).toContain('&script=1');
  });
});

describe('5. Wave 5 static hygiene', () => {
  const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;

  it('keeps Wave 5 Word Card scripts and edited JS files free of banned wording and //word.word', () => {
    const wcText = cards.wordCardsDiScriptToText({
      title: 'Phonics Review',
      mode: 'practice',
      entries: [{ word: 'ship', phonemes: ['sh', 'i', 'p'], definition: 'A large boat' }],
    });
    expect(wcText).not.toMatch(BRITISH);
    expect(wcText).not.toMatch(/\bAI\b/);

    for (const file of ['packets-print-cards.js', 'packets-present-export.js', 'packets-read-along.js', 'packets_results_reader.js', 'packets-results.js']) {
      expect(read(file), file + ' should not contain //word.word').not.toMatch(/[^\\]\/\/[a-z]+\.[a-z]+/i);
    }
  });
});
