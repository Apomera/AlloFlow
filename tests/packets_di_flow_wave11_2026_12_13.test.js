// Wave 11 Direct Instruction flow enhancements (2026-12-13):
// 1. Live Projector Word-Card DI controls (Ask again [M], missed-word pill + Copy/Clear, collapsible DI Cue) in packets-present-export.js
// 2. Complete literacy coverage in Results smallGroupDiHuddleReport (vocabTeachingResponsiveness, literacyScaffoldReport, readAlongComprehensionGuide) + paper log on fallback huddle HTML
// 3. Offline Compile & Starter Pack DI Script parity in packets_handoff.js (literacy-specific I Do / We Do / You Do prompts + [data-di-paper-log="1"])
// 4. On-screen keyboard tally shortcut hint ([data-di-kbd-hint="1"]) & Class F missed-only toggle across all 3 live DI script viewers
// 5. Wave 11 static hygiene checks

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

describe('1. Live Projector Word-Card DI controls (packets-present-export.js)', () => {
  it('flags/unflags missed words via M key and button, syncs across slides, copies missed words, and toggles collapsible DI Cue', async () => {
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
    mw.URL.createObjectURL = () => 'blob:pe-w11';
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
      '<title>Word Cards</title><style>body{margin:0}</style></head><body>',
      '<main id="practice" class="awp-player">',
      '<div class="awp-progress">1 / 3</div>',
      '<div class="awp-controls"><button type="button" class="awp-reveal" disabled>Reveal answer</button></div>',
      '<div class="awp-stage"><div class="awp-card">',
      '<div class="awp-word">ship</div>',
      '<div class="awp-definition">a large boat</div>',
      '</div></div>',
      '<div class="awp-key-help"><p>Space: reveal · H/S: audio</p></div>',
      '</main></body></html>',
    ].join('');

    const enhanced = mw.AlloPacketsPresentExport.enhancePresentationHtml(rawSlideHtml, { fontId: 'lexend' });
    expect(enhanced).toContain("connect-src 'none'");
    expect(enhanced).toContain('pe-flag-missed');
    expect(enhanced).toContain('pe-di-cue-toggle');
    expect(enhanced).toContain('pe-di-cue-box');

    const projDom = new JSDOM(enhanced, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      url: 'https://site.test/word-cards.html',
    });
    opened.push(projDom.window);
    const pw = projDom.window, pd = pw.document;
    let copiedText = '';
    Object.defineProperty(pw.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (t) => { copiedText = t; return Promise.resolve(); } },
    });
    await wait(25);

    const flagBtn = pd.getElementById('pe-flag-missed');
    const cueBtn = pd.getElementById('pe-di-cue-toggle');
    const cueBox = pd.getElementById('pe-di-cue-box');
    const missedPill = pd.getElementById('pe-missed-pill');
    const copyMissedBtn = pd.getElementById('pe-copy-missed');
    const clearMissedBtn = pd.getElementById('pe-clear-missed');

    expect(flagBtn).toBeTruthy();
    expect(flagBtn.getAttribute('aria-pressed')).toBe('false');
    expect(missedPill.hidden).toBe(true);
    expect(cueBox.hidden).toBe(true);
    expect(cueBtn.getAttribute('aria-expanded')).toBe('false');

    // Press M to flag "ship"
    pd.dispatchEvent(new pw.KeyboardEvent('keydown', { key: 'm', bubbles: true, cancelable: true }));
    expect(flagBtn.getAttribute('aria-pressed')).toBe('true');
    expect(missedPill.hidden).toBe(false);
    expect(missedPill.textContent).toContain('Ask again (1): ship');

    // Advance slide to "throat" -> MutationObserver resets aria-pressed for the new word
    pd.querySelector('.awp-word').textContent = 'throat';
    pd.querySelector('.awp-progress').textContent = '2 / 3';
    await wait(30);
    expect(flagBtn.getAttribute('aria-pressed')).toBe('false');

    // Click Ask again button on "throat"
    flagBtn.click();
    expect(flagBtn.getAttribute('aria-pressed')).toBe('true');
    expect(missedPill.textContent).toContain('Ask again (2): ship, throat');

    // Copy missed words
    copyMissedBtn.click();
    await wait(15);
    expect(copiedText).toBe('ship, throat');

    // Toggle DI Cue box open and verify I Do / We Do / You Do guidance
    cueBtn.click();
    expect(cueBox.hidden).toBe(false);
    expect(cueBtn.getAttribute('aria-expanded')).toBe('true');
    expect(cueBox.textContent).toContain('I Do:');
    expect(cueBox.textContent).toContain('We Do:');
    expect(cueBox.textContent).toContain('You Do:');

    // Clear missed words
    clearMissedBtn.click();
    expect(missedPill.hidden).toBe(true);
    expect(flagBtn.getAttribute('aria-pressed')).toBe('false');
  });
});

describe('2. Results Small-Group DI Huddle literacy coverage (packets_results_reader.js + packets-results.js)', () => {
  it('includes Vocabulary responsiveness, Decoding & Spelling scaffolds, and Read-Along comprehension skills while ignoring Check mode', () => {
    const learners = [
      {
        label: 'Amina',
        sessions: [
          {
            mode: 'practice',
            learner: 'Amina',
            items: [
              { activity: 'vocab_meaning', word: 'habitat', target: 'natural home', correct: true, firstTry: false, supports: { taughtWord: 1, afterTeaching: 1 } },
              { activity: 'decoding', word: 'throat', target: 'throat', correct: false, firstTry: false, supports: { decodingScaffold: 1 } },
            ],
          },
          {
            mode: 'probe',
            learner: 'Amina',
            items: [
              { activity: 'decoding', word: 'checkonly', target: 'checkonly', correct: false, firstTry: false, supports: { decodingScaffold: 2 } },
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
            readAlong: {
              byPage: [
                { page: 1, answers: [{ question: 1, result: 'right with help', tries: 3, helpLevel: 3 }] },
              ],
            },
            items: [
              {
                activity: 'read_along',
                word: 'Page 1',
                questionMeta: [
                  { n: 1, id: 'q1', page: 1, kind: 'mc', skill: 'inference', prompt: 'Why did the frog hide?', helpLevel: 3 },
                ],
              },
            ],
          },
        ],
      },
    ];

    const huddle = reader.smallGroupDiHuddleReport(learners);
    expect(huddle.hasData).toBe(true);

    const vocabSt = huddle.stations.find((s) => s.key === 'vocab_teach');
    expect(vocabSt).toBeTruthy();
    expect(vocabSt.students).toContain('Amina');
    expect(vocabSt.items).toContain('habitat');

    const scafSt = huddle.stations.find((s) => s.key === 'literacy_scaffolds');
    expect(scafSt).toBeTruthy();
    expect(scafSt.domain).toBe('Decoding & Spelling');
    expect(scafSt.items).toContain('throat');
    expect(scafSt.items).not.toContain('checkonly');

    const compSt = huddle.stations.find((s) => s.key === 'read_along_comp:inference');
    expect(compSt).toBeTruthy();
    expect(compSt.domain).toBe('Read-Along Comprehension');
    expect(compSt.students).toContain('Mateo');
    expect(compSt.cue).toContain('My turn:');
    expect(compSt.cue).toContain('Together:');
    expect(compSt.cue).toContain('Your turn:');

    // Verify fallback huddle HTML in packets-results.js includes printable paper session log box
    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('Small-Group DI Huddle Script');
    expect(resSrc).toContain('data-di-paper-log="1"');
  });
});

describe('3. Offline Compile & Starter Pack DI script parity (packets_handoff.js)', () => {
  it('adds [data-di-paper-log="1"] and literacy-specific I Do / We Do / You Do prompts while still blocking Check packs', () => {
    const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
      runScripts: 'outside-only',
      url: 'https://site.test/packets-packs.html',
    });
    opened.push(dom.window);
    dom.window.eval(read('packets_handoff.js'));
    const ho = dom.window.AlloPacketHandoff;

    const compHtml = ho.buildCompileDiScriptHtml({
      title: 'Reading Comprehension Check-In',
      kind: 'quiz',
      mode: 'practice',
      items: [{ prompt: 'What caused the flood?', answer: 'Heavy spring rain.' }],
    });
    expect(compHtml).toContain('data-di-paper-log="1"');
    expect(compHtml).toContain('.di-paper-log{');
    expect(compHtml).toContain("script-src 'none'");
    expect(ho.buildCompileDiScriptHtml({ title: 'Check', kind: 'quiz', mode: 'probe', items: [{ prompt: 'Q1' }] })).toBe('');

    const phonicsPackHtml = ho.buildPackDiScriptHtml({
      title: 'Digraph Starter Pack',
      subject: 'Reading',
      buildKind: 'word_sounds',
      features: ['Practice'],
      draft: { mode: 'practice', words: ['ship', 'chat', 'thin'] },
    });
    expect(phonicsPackHtml).toContain('data-di-paper-log="1"');
    expect(phonicsPackHtml).toContain('no extra &quot;uh&quot;');
    expect(phonicsPackHtml).toContain('ship');

    const mazePackHtml = ho.buildPackDiScriptHtml({
      title: 'Pond Maze Pack',
      subject: 'Reading',
      buildKind: 'maze',
      features: ['Practice'],
      draft: { mode: 'practice', text: 'A frog sat by the pond. It jumped into the cool water.' },
    });
    expect(mazePackHtml).toContain('data-di-paper-log="1"');
    expect(mazePackHtml).toContain('test all 3 word choices aloud');

    const checkPackHtml = ho.buildPackDiScriptHtml({
      title: 'Phonics Check Pack',
      subject: 'Reading',
      buildKind: 'word_sounds',
      features: ['Check'],
      draft: { mode: 'probe', words: ['ship'] },
    });
    expect(checkPackHtml).toBe('');
  });
});

describe('4. Keyboard tally shortcut hint & F toggle across all 3 live DI script viewers', () => {
  it('renders [data-di-kbd-hint="1"] in packets-print-cards.js and packets-read-along.js, and wires hint + F toggle in packets-class.js', async () => {
    // A) packets-print-cards.js
    const pcDom = new JSDOM('<!doctype html><html><head></head><body><main id="m"></main></body></html>', {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-vocab.html',
    });
    opened.push(pcDom.window);
    pcDom.window.scrollTo = () => {};
    pcDom.window.eval(read('packets-print-cards.js'));
    pcDom.window.AlloPacketPrintCards.openVocabDiScript({
      title: 'Forest Words',
      mode: 'practice',
      entries: [
        { word: 'canopy', meaning: 'High leafy roof of a forest.' },
        { word: 'moss', meaning: 'Small green plant growing in damp spots.' },
      ],
    });
    await wait(15);
    const pcHint = pcDom.window.document.querySelector('[data-di-kbd-hint="1"]');
    expect(pcHint).toBeTruthy();
    expect(pcHint.classList.contains('no-print')).toBe(true);
    expect(pcHint.textContent).toContain('Keyboard tally:');
    expect(pcHint.textContent).toContain('F (missed only)');

    // Check mode (no tally rows) omits keyboard hint
    pcDom.window.AlloPacketPrintCards.openVocabDiScript({
      title: 'Forest Check',
      mode: 'probe',
      entries: [{ word: 'canopy', meaning: 'High leafy roof.' }],
    });
    await wait(15);
    expect(pcDom.window.document.querySelector('[data-di-kbd-hint="1"]')).toBeNull();

    // B) packets-read-along.js
    const raDom = new JSDOM(read('packets-read-along.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-read-along.html',
    });
    opened.push(raDom.window);
    const rw = raDom.window, rd = rw.document;
    rw.TextEncoder = TextEncoder;
    rw.TextDecoder = TextDecoder;
    rw.scrollTo = () => {};
    rw.URL.createObjectURL = () => 'blob:ra-w11';
    rw.URL.revokeObjectURL = () => {};
    for (const s of [...rd.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_vocab_bank_en.js') rw.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else rw.eval(read(src));
    }
    rw.eval(read('packets-print-cards.js'));
    await wait(25);

    rw.AlloPacketReadAlongPage.importDraft({
      kind: 'read_along',
      title: 'River Otters',
      text: 'Otters dive into the cold river to hunt for fish.',
      customSupports: [{ line: 0, quote: 'otters', text: 'playful river mammals' }],
      mode: 'practice',
      openScript: true,
    });
    await waitUntil(() => {
      const m = rd.getElementById('preview-ra-script-view');
      return m && !m.hidden;
    }, 2000);
    const raHint = rd.querySelector('#preview-ra-script-view [data-di-kbd-hint="1"]');
    expect(raHint).toBeTruthy();
    expect(raHint.classList.contains('no-print')).toBe(true);
    expect(raHint.textContent).toContain('Keyboard tally:');

    // C) packets-class.js hint + F missed-only toggle wiring
    const classSrc = read('packets-class.js');
    expect(classSrc).toContain("setAttribute('data-di-kbd-hint', '1')");
    expect(classSrc).toContain("k === 'f' || k === 'F'");
    expect(classSrc).toContain('data-class-filter-missed="1"');
  });
});

describe('5. Wave 11 static hygiene', () => {
  it('keeps all 7 Wave 11 files free of unintended //domain patterns', () => {
    const files = [
      'packets-present-export.js',
      'packets_results_reader.js',
      'packets-results.js',
      'packets_handoff.js',
      'packets-print-cards.js',
      'packets-read-along.js',
      'packets-class.js',
    ];
    for (const rel of files) {
      const src = read(rel);
      expect(src, rel).not.toMatch(/[^\\:]\/\/[a-z]+\.[a-z]+/i);
    }
  });
});
