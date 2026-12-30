// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');
const docx = require('../packets_docx.js');
const zipLib = require('../packets_zip.js');
const checkBuilder = require('../packet_check_builder.js');
const litProbes = require('../psychometric_literacy_probes.js');
const mathProbes = require('../psychometric_math_probes.js');
const psychoProbes = require('../psychometric_probes.js');

// Wire literacy & ORF probes onto globalThis for packet_check_builder.getLiteracyCbmFormData
if (typeof globalThis !== 'undefined') {
  globalThis.AlloPsychometricLiteracyProbes = litProbes;
  globalThis.AlloPsychometricMathProbes = mathProbes;
  if (psychoProbes && psychoProbes.ORF_SCREENING_PASSAGES) {
    globalThis.ORF_SCREENING_PASSAGES = psychoProbes.ORF_SCREENING_PASSAGES;
  }
}

function parseStoreZip(bytes) {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const dec = new TextDecoder('utf-8');
  const entries = {};
  let off = 0;
  while (off + 30 <= buf.length && view.getUint32(off, true) === 0x04034b50) {
    const compSize = view.getUint32(off + 18, true);
    const nameLen = view.getUint16(off + 26, true);
    const extraLen = view.getUint16(off + 28, true);
    const name = dec.decode(buf.subarray(off + 30, off + 30 + nameLen));
    const dataStart = off + 30 + nameLen + extraLen;
    entries[name] = buf.subarray(dataStart, dataStart + compSize);
    off = dataStart + compSize;
  }
  return entries;
}

function readXmlParts(res) {
  const files = parseStoreZip(res.bytes);
  const dec = new TextDecoder('utf-8');
  return {
    files,
    docXml: dec.decode(files['word/document.xml']),
    stylesXml: dec.decode(files['word/styles.xml']),
  };
}

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

function bootPage(htmlFile, extraScripts = []) {
  const dom = new JSDOM(read(htmlFile), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/' + htmlFile,
  });
  doms.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  if (w.crypto) {
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  }
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.URL.createObjectURL = () => 'blob:mock-url';
  w.URL.revokeObjectURL = () => {};
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  for (const extra of extraScripts) {
    w.eval(read(extra));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d };
}

function assertMonochromePrintCss(html) {
  const styleMatch = /<style>([\s\S]*?)<\/style>/i.exec(html);
  expect(styleMatch).toBeTruthy();
  const css = styleMatch[1];
  const hexes = css.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
  for (const h of hexes) {
    expect(['#000000', '#ffffff', '#808080']).toContain(h.toLowerCase());
  }
}

describe('Wave 54 Task 1: AAC Symbol Studio Quick Boards + Print Font & Page Size', () => {
  it('exposes Token Economy, Sensory Needs, and Communication Repair Quick Boards with print font/A4 HTML & DOCX', () => {
    const { w, d } = bootPage('packets-aac.html', ['packets_docx.js']);
    const maker = w.AlloPacketAacMaker;
    expect(maker).toBeDefined();

    // All 3 Quick Boards appear in #starter-list
    const tokenBtn = d.querySelector('#starter-list button[data-starter-id="qb_token_economy"]');
    const sensoryBtn = d.querySelector('#starter-list button[data-starter-id="qb_sensory_needs"]');
    const repairBtn = d.querySelector('#starter-list button[data-starter-id="qb_communication_repair"]');
    expect(tokenBtn).toBeTruthy();
    expect(sensoryBtn).toBeTruthy();
    expect(repairBtn).toBeTruthy();

    // 1. Token Economy ("I am working for...")
    tokenBtn.click();
    const tokenState = maker.getState();
    const tokenLabels = tokenState.folders[0].tiles.map((t) => t.label);
    for (const want of ['Take a break', 'Draw', 'Read a book', 'Play a game', 'Music time', 'Choose a seat', 'Helper job', 'Free time']) {
      expect(tokenLabels).toContain(want);
    }
    expect(tokenState.tokenBoard).toBe(true);
    expect(tokenState.tokenTotal).toBe(5);

    // Select OpenDyslexic + A4 in Step 3 controls
    d.getElementById('f-ws-font').value = 'opendyslexic';
    d.getElementById('f-ws-font').dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('f-ws-page-size').value = 'a4';
    d.getElementById('f-ws-page-size').dispatchEvent(new w.Event('change', { bubbles: true }));

    const tokenHtml = maker.buildPrintableAacHtml();
    expect(tokenHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(tokenHtml).toContain('OpenDyslexic');
    expect(tokenHtml).toContain('I am working for...');
    expect(tokenHtml).toContain('Take a break');
    expect(tokenHtml).toContain('Star 5');
    assertMonochromePrintCss(tokenHtml);

    const tokenDocxModel = maker.buildAacDocxModel();
    expect(tokenDocxModel.fontFamily).toBe('OpenDyslexic');
    expect(tokenDocxModel.pageSize).toBe('a4');
    const tokenDocx = readXmlParts(docx.buildAacBoardDocx(tokenDocxModel, { zip: zipLib }));
    expect(tokenDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(tokenDocx.stylesXml).toContain('w:ascii="OpenDyslexic"');
    expect(tokenDocx.docXml).toContain('I am working for...');
    expect(tokenDocx.docXml).toContain('Take a break');

    // 2. Sensory Needs
    sensoryBtn.click();
    const sensoryLabels = maker.getState().folders[0].tiles.map((t) => t.label);
    for (const want of ['Too loud', 'Need headphones', 'Too bright', 'Need a break', 'Fidget tool', 'Deep breath', 'Quiet spot', 'Stand up', 'Heavy work', 'Water']) {
      expect(sensoryLabels).toContain(want);
    }

    // 3. Communication Repair + Lexend + Letter
    repairBtn.click();
    const repairLabels = maker.getState().folders[0].tiles.map((t) => t.label);
    for (const want of ['Say that again', 'Wait please', 'I need more time', 'Show me', 'Help me', 'Different word', "I don't understand", "That's not what I meant"]) {
      expect(repairLabels).toContain(want);
    }
    const repairHtml = maker.buildPrintableAacHtml({ fontFamily: 'lexend', pageSize: 'letter' });
    expect(repairHtml).toContain('@page { size: letter; margin: 12mm; }');
    expect(repairHtml).toContain('Lexend');
    expect(repairHtml).toContain('Say that again');
    assertMonochromePrintCss(repairHtml);

    const repairDocx = readXmlParts(docx.buildAacBoardDocx(maker.buildAacDocxModel({ fontFamily: 'lexend', pageSize: 'letter' }), { zip: zipLib }));
    expect(repairDocx.docXml).toContain('<w:pgSz w:w="12240" w:h="15840"/>');
    expect(repairDocx.stylesXml).toContain('w:ascii="Lexend"');
    expect(repairDocx.docXml).toContain('Say that again');
  });
});

describe('Wave 54 Task 1: SEL Symbol Studio Quick Boards + Print Font & Page Size', () => {
  it('exposes Body Check / Interoception and Calming Corner Choices Quick Boards with print font/A4 HTML & DOCX', () => {
    const { w, d } = bootPage('packets-sel.html', ['packets_docx.js']);
    const maker = w.AlloPacketSelMaker;
    expect(maker).toBeDefined();

    const bodyBtn = d.querySelector('#starter-list button[data-starter-id="sel_qb_body_check"]');
    const calmBtn = d.querySelector('#starter-list button[data-starter-id="sel_qb_calming_corner"]');
    expect(bodyBtn).toBeTruthy();
    expect(calmBtn).toBeTruthy();

    // 1. Body Check / Interoception + Atkinson + A4
    bodyBtn.click();
    d.getElementById('f-ws-font').value = 'atkinson';
    d.getElementById('f-ws-font').dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('f-ws-page-size').value = 'a4';
    d.getElementById('f-ws-page-size').dispatchEvent(new w.Event('change', { bubbles: true }));

    const bodyHtml = maker.buildPrintableSelHtml();
    expect(bodyHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(bodyHtml).toContain('Atkinson Hyperlegible');
    for (const cue of ['Fast heart', 'Tight shoulders', 'Butterflies', 'Tired eyes', 'Wiggly hands', 'Calm breath']) {
      expect(bodyHtml).toContain(cue);
    }
    assertMonochromePrintCss(bodyHtml);

    const bodyPayload = maker.buildSelDocxPayload();
    expect(bodyPayload.fontFamily).toBe('Atkinson Hyperlegible');
    expect(bodyPayload.pageSize).toBe('a4');
    const bodyDocx = readXmlParts(docx.buildGeneralHandoutDocx(bodyPayload, { zip: zipLib }));
    expect(bodyDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(bodyDocx.stylesXml).toContain('w:ascii="Atkinson Hyperlegible"');
    expect(bodyDocx.docXml).toContain('Body Check / Interoception');
    expect(bodyDocx.docXml).toContain('Fast heart');

    // 2. Calming Corner Choices + Andika + Letter
    calmBtn.click();
    const calmHtml = maker.buildPrintableSelHtml(null, { fontFamily: 'andika', pageSize: 'letter' });
    expect(calmHtml).toContain('@page { size: letter; margin: 12mm; }');
    expect(calmHtml).toContain('Andika');
    for (const choice of [
      'Take 4 deep breaths',
      'Count to 10',
      'Drink water',
      'Wall push-ups',
      'Stretch arms',
      'Quiet reading',
      'Squeeze stress ball',
      'Ask for a 2-minute walk',
    ]) {
      expect(calmHtml).toContain(choice);
    }
    assertMonochromePrintCss(calmHtml);

    const calmPayload = maker.buildSelDocxPayload(null, { fontFamily: 'andika', pageSize: 'letter' });
    const calmDocx = readXmlParts(docx.buildGeneralHandoutDocx(calmPayload, { zip: zipLib }));
    expect(calmDocx.docXml).toContain('<w:pgSz w:w="12240" w:h="15840"/>');
    expect(calmDocx.stylesXml).toContain('w:ascii="Andika"');
    expect(calmDocx.docXml).toContain('Calming Corner Choices Menu');
    expect(calmDocx.docXml).toContain('Ask for a 2-minute walk');
  });
});

describe('Wave 54 Task 2: IEP-Ready RTI/MTSS DOCX Progress Report', () => {
  it('renders RTI Aimline rules, MTSS window-over-window movement, Math error taxonomy + >6000ms automaticity, Maze 3-error ceiling, and A4/OpenDyslexic OOXML', () => {
    const res = docx.buildProgressReportDocx({
      title: 'IEP Progress Monitoring Report',
      generatedDate: 'Nov 26, 2026',
      dateRange: 'Oct 1 – Nov 26, 2026',
      summary: { students: 2, files: 8, avgPercent: 78 },
      rows: [
        {
          learner: 'BlueHeron7',
          title: 'Math Fluency Check (3A)',
          activity: 'Check',
          date: 'Nov 20, 2026',
          scoreText: '28 DCPM',
          percent: 82,
        },
        {
          learner: 'CedarJay4',
          title: 'CBM-Maze Reading (3A)',
          activity: 'Check',
          date: 'Nov 21, 2026',
          scoreText: '9 correct',
          percent: 60,
          flags: ['three_consecutive_errors'],
          mazeCeiling: { reached: true, ceilingItem: 7 },
        },
      ],
      aimlineRules: [
        {
          learner: 'BlueHeron7',
          measure: 'Math Fluency (DCPM)',
          goalText: 'Goal: 45 DCPM by Dec 18, 2026',
          rules: {
            disclaimer: 'Decision aid, not a determination',
            four_point: { alert: 'warning', detail: '4 consecutive scores below the aim line' },
            median_3: { alert: 'warning', detail: 'Median of last 3 (28) is below the aim line (34)' },
            trend_line: { alert: 'ok', detail: 'Trend +1.8/wk vs aim line +1.5/wk (n=6)' },
          },
        },
      ],
      mtssMovement: {
        movementSummary: { improved: 1, steady: 0, intensified: 1, singleWindow: 0, multiWindow: 2 },
        students: [
          { studentCode: 'BlueHeron7', firstWindowTier: 3, latestWindowTier: 2, firstWindowDate: '2026-10-06', latestWindowDate: '2026-11-20', movement: 'less_intensive', nextFocus: ['Multiplication automaticity'] },
          { studentCode: 'CedarJay4', firstWindowTier: 2, latestWindowTier: 3, firstWindowDate: '2026-10-08', latestWindowDate: '2026-11-21', movement: 'more_intensive', nextFocus: ['CBM-Maze comprehension'] },
        ],
      },
      mathFluency: {
        hasMathChecks: true,
        totalAttempted: 24,
        opErrors: { add: 1, sub: 2, mul: 5, div: 0 },
        opAttempted: { add: 6, sub: 6, mul: 10, div: 2 },
        skips: 4,
        skipFrustration: true,
        skipFlagMessage: '4 problems skipped — may indicate frustration or uncertainty',
        quadrants: { accurateFluent: 10, accurateSlow: 6, inaccurate: 8, skipped: 4 },
        slowAccurateFacts: [{ text: '7 x 8', timeMs: 7400 }, { text: '6 x 9', timeMs: 6800 }],
        practiceFacts: ['7 x 8', '8 x 7', '6 x 9'],
      },
      mazeCeilings: [
        { learner: 'CedarJay4', title: 'CBM-Maze Reading (3A)', date: 'Nov 21, 2026', ceilingItem: 7 },
      ],
    }, { zip: zipLib, pageSize: 'a4', fontFamily: 'OpenDyslexic' });

    const { docXml, stylesXml } = readXmlParts(res);
    expect(docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(stylesXml).toContain('w:ascii="OpenDyslexic"');

    // RTI Aimline Decision Rules + explicit disclaimer
    expect(docXml).toContain('RTI Aimline Decision Rules');
    expect(docXml).toContain('4-Point Rule');
    expect(docXml).toContain('Median of 3');
    expect(docXml).toContain('OLS Trend-Line ROI');
    expect(docXml).toContain('Decision aid, not a determination');

    // MTSS Window-over-Window Tier Movement
    expect(docXml).toContain('Window-over-Window MTSS Tier Movement');
    expect(docXml).toContain('Improved (less intensive): 1');
    expect(docXml).toContain('Intensified (more intensive): 1');
    expect(docXml).toContain('Tier 3 (2026-10-06)');
    expect(docXml).toContain('Tier 2 (2026-11-20)');

    // Math Error Taxonomy & Automaticity (>6000ms)
    expect(docXml).toContain('Math Fluency Error Taxonomy &amp; Automaticity (&gt;6000ms)');
    expect(docXml).toContain('5 errors / 10 tried');
    expect(docXml).toContain('4 problems skipped');
    expect(docXml).toContain('7 x 8 (7.4s)');
    expect(docXml).toContain('build automaticity');

    // CBM-Maze 3-Error Ceiling
    expect(docXml).toContain('CBM-Maze 3-Error Ceiling Cautions');
    expect(docXml).toContain('Reached at item 7 (three_consecutive_errors)');
  });

  it('wires packets-results.js buildProgressReportModel with Aimline, MTSS movement, Math automaticity, and Maze ceiling into buildProgressReportDocx', async () => {
    const { w, d } = bootPage('packets-results.html', ['packets_zip.js', 'packets_docx.js']);

    const makeMathSession = (sid, learner, date, score, items) => ({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: sid,
      packet: { id: 'math-computation-g3', version: 'r1', form: 'A', mode: 'check' },
      lessonId: 'math-computation-g3',
      revision: 'r1',
      lessonTitle: 'Math Fluency check (3A)',
      activityTitles: { math_computation: 'Math Fluency' },
      learner,
      learnerName: learner,
      startedLocal: date + 'T09:00:00-05:00',
      finishedLocal: date + 'T09:02:00-05:00',
      durationMs: 120000,
      activeMs: 120000,
      score: {
        measure: 'math_dcpm',
        score,
        scoreUnit: 'digits_correct_per_minute',
        digitsCorrect: score * 2,
        digitsPossible: 80,
        itemsCorrect: items.filter((x) => x.correct).length,
        itemsAttempted: items.length,
        timeLimitS: 120,
        elapsedS: 120,
        hiddenS: 0,
        completion: 'time',
        prorated: false,
        scoringVersion: 3,
        formVersion: 2,
        attempt: 1,
        flags: [],
        tools: [],
        untimed: false,
      },
      items: items.map((it, idx) => ({
        n: idx + 1,
        itemId: 'math_computation-' + idx,
        activity: 'math_computation',
        word: it.word,
        target: String(it.target),
        responses: it.skipped ? ['SKIP'] : [String(it.answered != null ? it.answered : it.target)],
        attempts: 1,
        firstTry: !!it.correct,
        correct: !!it.correct,
        done: true,
        ms: it.ms || 3000,
        supports: {},
        practice: null,
        flag: it.skipped ? 'skipped' : '',
        digitsCorrect: it.correct ? String(it.target).length : 0,
        digitsPossible: String(it.target).length,
      })),
    });

    const mathItems = [
      { word: '7 x 8', target: '56', correct: true, ms: 7200 },
      { word: '6 x 7', target: '42', correct: false, answered: '48', ms: 4000 },
      { word: '8 x 4', target: '32', skipped: true },
      { word: '9 x 3', target: '27', skipped: true },
      { word: '6 x 8', target: '48', skipped: true },
      { word: '7 x 9', target: '63', skipped: true },
      { word: '4 + 5', target: '9', correct: true, ms: 2000 },
    ];

    const mazeSession = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'maze-ceil-1',
      packet: { id: 'maze-g3-a', version: 'r1', form: 'A', mode: 'check' },
      lessonId: 'maze-g3-a',
      revision: 'r1',
      lessonTitle: 'CBM-Maze Reading (3A)',
      activityTitles: { maze_reading: 'Maze Reading' },
      learner: 'CedarJay4',
      learnerName: 'CedarJay4',
      startedLocal: '2026-10-20T10:00:00-05:00',
      finishedLocal: '2026-10-20T10:03:00-05:00',
      durationMs: 180000,
      activeMs: 180000,
      score: {
        measure: 'maze_correct_3m',
        score: 2,
        scoreUnit: 'items_correct',
        itemsCorrect: 2,
        itemsAttempted: 5,
        timeLimitS: 180,
        elapsedS: 180,
        hiddenS: 0,
        completion: 'time',
        prorated: false,
        scoringVersion: 1,
        formVersion: 1,
        attempt: 1,
        flags: [],
        tools: [],
        untimed: false,
      },
      items: [true, true, false, false, false].map((ok, i) => ({
        n: i + 1,
        itemId: 'maze-' + i,
        activity: 'maze_reading',
        word: 'word' + (i + 1),
        target: 'right' + (i + 1),
        responses: [ok ? 'right' + (i + 1) : 'wrong' + (i + 1)],
        attempts: 1,
        firstTry: ok,
        correct: ok,
        done: true,
        ms: 5000,
        supports: {},
        practice: null,
        flag: '',
      })),
    };

    const entries = [
      { name: 'm1.json', data: makeMathSession('m1', 'BlueHeron7', '2026-10-01', 15, mathItems) },
      { name: 'm2.json', data: makeMathSession('m2', 'BlueHeron7', '2026-10-08', 18, mathItems) },
      { name: 'm3.json', data: makeMathSession('m3', 'BlueHeron7', '2026-10-15', 19, mathItems) },
      { name: 'm4.json', data: makeMathSession('m4', 'BlueHeron7', '2026-10-22', 20, mathItems) },
      { name: 'm5.json', data: makeMathSession('m5', 'CedarJay4', '2026-10-01', 42, [{ word: '4 + 5', target: '9', correct: true, ms: 2000 }]) },
      { name: 'm6.json', data: makeMathSession('m6', 'CedarJay4', '2026-10-22', 44, [{ word: '4 + 5', target: '9', correct: true, ms: 2000 }]) },
      { name: 'mz1.json', data: mazeSession },
    ];

    const files = entries.map(({ name, data }) => new w.File([JSON.stringify(data)], name, { type: 'application/json' }));
    const input = d.getElementById('files');
    Object.defineProperty(input, 'files', { configurable: true, value: files });
    input.dispatchEvent(new w.Event('change', { bubbles: true }));
    for (let i = 0; i < 80 && d.getElementById('state-results').hidden && d.getElementById('state-check').hidden; i++) {
      await new Promise((r) => setTimeout(r, 15));
    }
    if (!d.getElementById('state-check').hidden) d.getElementById('show-results').click();

    // Switch to BlueHeron7 and set a goal + target date so Aimline rules evaluate
    const learnerRadio = d.querySelector('input[name="view"][value="learner"]');
    learnerRadio.checked = true;
    learnerRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const pick = d.getElementById('pick-learner');
    const heronOpt = [...pick.options].find((o) => o.textContent.startsWith('BlueHeron7'));
    pick.value = heronOpt.value;
    pick.dispatchEvent(new w.Event('change', { bubbles: true }));

    const goalInput = d.querySelector('input[data-goal-value], .goal-val, input[aria-label*="Goal"]');
    const dateInput = d.querySelector('input[data-goal-date], .goal-date, input[type="date"]');
    if (goalInput && dateInput) {
      goalInput.value = '50';
      goalInput.dispatchEvent(new w.Event('change', { bubbles: true }));
      dateInput.value = '2026-12-01';
      dateInput.dispatchEvent(new w.Event('change', { bubbles: true }));
    }

    const reportModel = w.AlloPacketResultsUi.buildProgressReportModel(null, { pageSize: 'a4', fontFamily: 'OpenDyslexic' });
    expect(reportModel.mathFluency.hasMathChecks).toBe(true);
    expect(reportModel.mathFluency.skipFrustration).toBe(true);
    expect(reportModel.mathFluency.slowAccurateFacts.some((f) => f.text.includes('7'))).toBe(true);
    expect(reportModel.mazeCeilings.length).toBeGreaterThanOrEqual(1);
    expect(reportModel.mazeCeilings[0].ceilingItem).toBe(5);
    expect(reportModel.mtssMovement).toBeTruthy();
    expect(reportModel.mtssMovement.movementSummary.multiWindow).toBeGreaterThanOrEqual(1);

    const builtDocx = readXmlParts(docx.buildProgressReportDocx(reportModel, { zip: zipLib, pageSize: 'a4', fontFamily: 'OpenDyslexic' }));
    expect(builtDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(builtDocx.stylesXml).toContain('w:ascii="OpenDyslexic"');
    expect(builtDocx.docXml).toContain('Math Fluency Error Taxonomy &amp; Automaticity (&gt;6000ms)');
    expect(builtDocx.docXml).toContain('Window-over-Window MTSS Tier Movement');
    expect(builtDocx.docXml).toContain('CBM-Maze 3-Error Ceiling Cautions');
    expect(builtDocx.docXml).toContain('Reached at item 5 (three_consecutive_errors)');
  });
});

describe('Wave 54 Task 3: Literacy CBM 2-Page Examiner Sheet DOCX Builder (NWF, LNF, RAN, ORF)', () => {
  const cases = [
    { kind: 'NWF', grade: '1', form: 'A', metric: 'CLS / min', cum: 'Cum. CLS', timer: '60-second timer' },
    { kind: 'LNF', grade: 'K', form: 'A', metric: 'LPM', cum: 'Cum. LPM', timer: '60-second timer' },
    { kind: 'RAN', grade: 'K', form: 'A', metric: 'Seconds', cum: 'Cum. Items', timer: 'Stopwatch.' },
    { kind: 'ORF', grade: '2', form: 'A', metric: 'WCPM', cum: 'Cum. Words', timer: '60-second timer' },
  ];

  cases.forEach(({ kind, grade, form, metric, cum, timer }) => {
    it(`builds a valid 2-page monochrome ${kind} examiner sheet DOCX with Student Stimulus and Examiner Scoring Sheet`, () => {
      const formData = checkBuilder.getLiteracyCbmFormData({ kind, grade, form });
      const res = docx.buildLiteracyCbmDocx({
        kind,
        grade,
        form,
        formData,
        pageSize: 'a4',
        fontFamily: 'Lexend',
        learner: 'SkyFox2',
        examiner: 'Ms. Rivera',
        date: '2026-11-26',
      }, { zip: zipLib });

      expect(res.filename).toContain('.docx');
      const { files, docXml, stylesXml } = readXmlParts(res);
      expect(files['[Content_Types].xml']).toBeDefined();
      expect(files['_rels/.rels']).toBeDefined();
      expect(files['word/document.xml']).toBeDefined();
      expect(files['word/styles.xml']).toBeDefined();
      expect(docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
      expect(stylesXml).toContain('w:ascii="Lexend"');

      // Page 1 vs Page 2 separated cleanly by <w:br w:type="page"/>
      const breakToken = '<w:br w:type="page"/>';
      const splitIdx = indexOfOrThrow(docXml, breakToken);
      expect(splitIdx).toBeGreaterThan(0);
      const page1 = docXml.slice(0, splitIdx);
      const page2 = docXml.slice(splitIdx + breakToken.length);

      // Page 1: Student Stimulus only — NO cumulative counts or examiner cues
      expect(page1).toContain('Student Copy');
      expect(page1).not.toContain('For the examiner only');
      expect(page1).not.toContain(cum);
      expect(page1).toContain(formData.lines[0].items[0]);

      // Page 2: Teacher Examiner Scoring Sheet
      expect(page2).toContain('For the examiner only');
      expect(page2).toContain('SkyFox2');
      expect(page2).toContain('Ms. Rivera');
      expect(page2).toContain(timer);
      expect(page2).toContain(cum);
      expect(page2).toContain(String(formData.lines[0].cumulative));
      // Miscue tally box
      if (kind === 'RAN') expect(page2).not.toContain('Running-Record'); // 2026-12-09: reading errors, not naming errors
      else for (const code of ['Sub', 'Om', 'Ins', 'Told', 'SC']) {
        expect(page2).toContain(code);
      }
      // Score summary box
      expect(page2).toContain('Attempted:');
      expect(page2).toContain('Errors:');
      expect(page2).toContain(metric + ':');
      expect(page2).toContain('Accuracy %:');

      // ORF includes Hasbrouck & Tindal 50th pct instructional reference
      if (kind === 'ORF') {
        expect(formData.instructionalReference).toBeTruthy();
        expect(page2).toContain('Instructional reference');
        expect(page2).toContain('not a screening cutoff');
        expect(page2).toContain(String(formData.instructionalReference.wcpm));
      }
    });
  });

  it('contains zero raw http(s):// URLs in modified/new source files', () => {
    const owned = [
      'packets-aac.js',
      'packets-aac.html',
      'packets-sel.js',
      'packets-sel.html',
      'packets_docx.js',
      'packets-results.js',
    ];
    for (const file of owned) {
      const src = read(file);
      expect(src, file + ' raw http(s) URL check').not.toMatch(/https?:\/\//i);
    }
  });
});
