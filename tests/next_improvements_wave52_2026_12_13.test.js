import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const MIRROR_DIRS = presentCopies([
  ROOT,
  path.join(ROOT, 'desktop', 'web-app', 'public'),
  path.join(ROOT, 'desktop', 'web-app', 'build'),
  path.join(ROOT, 'desktop', 'app-build'),
]);

const ALL_14_STUDIOS = [
  'packets_chain_teach_studio.js',
  'packets_fluency_teach_studio.js',
  'packets_morphology_teach_studio.js',
  'packets_sentence_teach_studio.js',
  'packets_spelling_teach_studio.js',
  'packets_vocab_teach_studio.js',
  'packets_area_model_teach_studio.js',
  'packets_balance_teach_studio.js',
  'packets_fraction_teach_studio.js',
  'packets_number_line_teach_studio.js',
  'packets_place_value_teach_studio.js',
  'packets_time_teach_studio.js',
  'packets_word_problem_teach_studio.js',
  'packets_math_teach_studio.js',
];

const CLIPBOARD_11_STUDIOS = [
  'packets_fluency_teach_studio.js',
  'packets_spelling_teach_studio.js',
  'packets_vocab_teach_studio.js',
  'packets_area_model_teach_studio.js',
  'packets_balance_teach_studio.js',
  'packets_fraction_teach_studio.js',
  'packets_number_line_teach_studio.js',
  'packets_place_value_teach_studio.js',
  'packets_time_teach_studio.js',
  'packets_word_problem_teach_studio.js',
  'packets_math_teach_studio.js',
];

const TEST_LEARNERS = ['JoséFox', 'أحمد', '小明', ' =SUM(1,2)', '|CMD()', '\t=HYPERLINK("x")'];

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function loadGlobal(file, globalName) {
  const ctx = {
    console,
    Date,
    Math,
    JSON,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    setTimeout,
    clearTimeout,
    URL,
    Blob,
    encodeURIComponent,
    decodeURIComponent,
  };
  ctx.window = ctx;
  ctx.self = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  if (file !== 'packets_results_reader.js' && file !== 'packets_teach_studio_core.js') {
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'packets_teach_studio_core.js'), 'utf8'), ctx, { filename: 'packets_teach_studio_core.js' });
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'packets_math_instruction.js'), 'utf8'), ctx, { filename: 'packets_math_instruction.js' });
  }
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), ctx, { filename: file });
  return ctx[globalName];
}

function loadResultsReader() {
  return loadGlobal('packets_results_reader.js', 'AlloPacketResults');
}

function parseCsvRows(csv) {
  const clean = csv.charCodeAt(0) === 0xfeff ? csv.slice(1) : csv;
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && clean[i + 1] === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function assertCsvBomUnicodeAndFormulaSafety(csv, fileLabel) {
  expect(csv.charCodeAt(0), `${fileLabel} must start with UTF-8 BOM`).toBe(0xfeff);
  expect(csv, `${fileLabel} must preserve Spanish accent`).toContain('JoséFox');
  expect(csv, `${fileLabel} must preserve Arabic name`).toContain('أحمد');
  expect(csv, `${fileLabel} must preserve CJK name`).toContain('小明');

  const rows = parseCsvRows(csv);
  expect(rows.length, `${fileLabel} must emit header + data rows`).toBeGreaterThan(1);
  const learnerIdx = rows[0].indexOf('learner');
  expect(learnerIdx, `${fileLabel} must include learner column`).toBeGreaterThanOrEqual(0);
  const learnerCells = rows.slice(1).map((r) => r[learnerIdx]);

  expect(learnerCells, `${fileLabel} must quote leading-whitespace formula`).toContain("' =SUM(1,2)");
  expect(learnerCells, `${fileLabel} must quote pipe formula`).toContain("'|CMD()");
  expect(learnerCells.some((c) => c.startsWith("'\t=HYPERLINK")), `${fileLabel} must quote leading-tab formula`).toBe(true);

  for (let r = 1; r < rows.length; r++) {
    for (const val of rows[r]) {
      expect(/^[ \t\r\n]*[=+\-@|]|^[\t\r]/.test(val), `${fileLabel} unsafe CSV cell: ${JSON.stringify(val)}`).toBe(false);
    }
  }
}

describe('Wave 52: All 14 Teaching Studios CSV BOM + hardened formula guard + offline file:// clipboard', () => {
  it('all 6 Literacy Teaching Studios emit UTF-8 BOM, neutralize whitespace/pipe/tab formulas, preserve Unicode learners, and round-trip via AlloPacketResults.read', async () => {
    const reader = loadResultsReader();
    const now = new Date('2026-12-13T15:00:00Z');
    const startedAt = now.getTime() - 90000;
    const finishedAt = now.getTime();

    const cases = [
      {
        file: 'packets_chain_teach_studio.js',
        globalName: 'AlloPacketChainTeach',
        build: (api) => api.buildChainResultCsv({
          learners: TEST_LEARNERS,
          title: 'CVC Chain',
          startedAt,
          finishedAt,
          steps: [{ diff: { prevWord: 'cat', nextWord: 'hat', kind: 'initial' }, marksByLearner: {} }],
        }, { now }),
      },
      {
        file: 'packets_fluency_teach_studio.js',
        globalName: 'AlloPacketFluencyTeach',
        build: (api) => api.buildFluencyResultCsv({
          learners: TEST_LEARNERS,
          title: 'River Otters',
          startedAt: now.toISOString(),
          metrics: { wcpm: 92, accuracyPct: 97, prosodyScore: 3, wordsRead: 95, errors: 3, elapsedSec: 60 },
          gistByLearner: {},
          flaggedWords: ['glide'],
        }, { now }),
      },
      {
        file: 'packets_morphology_teach_studio.js',
        globalName: 'AlloPacketMorphologyTeach',
        build: (api) => api.buildResultsCsv({
          learners: TEST_LEARNERS,
          startedAt,
          finishedAt,
          durationSec: 90,
          marks: [{ entry: { word: 'unhelpful', breakdown: 'un + help + ful' }, gotIt: true, learnerResults: {}, elapsedMs: 1200 }],
        }, { title: 'Affixes', now }),
      },
      {
        file: 'packets_sentence_teach_studio.js',
        globalName: 'AlloPacketSentenceTeach',
        build: (api) => api.buildSentenceResultCsv({
          learners: TEST_LEARNERS,
          startedAt,
          finishedAt,
          outcomes: [{ stem: 'The otter swam because...', entry: { mode: 'expand' }, finalGotIt: true, firstTryGotIt: true, tries: 1, timeMs: 1500 }],
        }, { title: 'Unit 3 Syntax', now }),
      },
      {
        file: 'packets_spelling_teach_studio.js',
        globalName: 'AlloPacketSpellingTeach',
        build: (api) => api.buildSpellingResultCsv({
          learners: TEST_LEARNERS,
          startedAt,
          finishedAt,
          outcomes: [{ word: 'ship', entry: { boxes: ['sh', 'i', 'p'] }, finalGotIt: true, firstTryGotIt: true, tries: 1, timeMs: 1200 }],
        }, { title: 'Digraphs', now }),
      },
      {
        file: 'packets_vocab_teach_studio.js',
        globalName: 'AlloPacketVocabTeachStudio',
        build: (api) => api.buildVocabResultCsv({
          learners: TEST_LEARNERS,
          outcomesByLearner: {},
          startedAt,
          finishedAt,
          outcomes: [{ word: 'habitat', def: 'a place where an animal lives', finalGotIt: true, firstTryGotIt: true, tries: 1, timeMs: 1200 }],
        }, { title: 'Science Habitats' }),
      },
    ];

    for (const c of cases) {
      const api = loadGlobal(c.file, c.globalName);
      const csv = c.build(api);
      assertCsvBomUnicodeAndFormulaSafety(csv, c.file);
      const parsed = await reader.read(csv, { name: `${c.file}.csv` });
      expect(parsed.sessions.length, `${c.file} round-trip sessions`).toBeGreaterThanOrEqual(TEST_LEARNERS.length);
      const parsedLearners = parsed.sessions.map((s) => s.learner);
      expect(parsedLearners, `${c.file} round-trip preserves Unicode`).toEqual(expect.arrayContaining(['JoséFox', 'أحمد', '小明']));
    }
  });

  it('all 8 Math Teaching Studios emit UTF-8 BOM, neutralize whitespace/pipe/tab formulas, preserve Unicode learners, and round-trip via AlloPacketResults.read', async () => {
    const reader = loadResultsReader();
    const now = new Date('2026-12-13T15:00:00Z');
    const startedAt = now.getTime() - 90000;
    const finishedAt = now.getTime();

    const cases = [
      {
        file: 'packets_area_model_teach_studio.js',
        globalName: 'AlloPacketAreaModelTeach',
        build: (api) => api.buildAreaModelResultCsv({
          learners: TEST_LEARNERS,
          startedAt,
          finishedAt,
          durationSec: 90,
          outcomes: [{ entry: { expr: '14 × 6', tag: '2x1', answer: 84 }, firstTryCorrect: true, tries: 1 }],
        }, { title: 'Area Model', now }),
      },
      {
        file: 'packets_balance_teach_studio.js',
        globalName: 'AlloPacketBalanceTeach',
        build: (api) => api.buildBalanceResultCsv({
          learners: TEST_LEARNERS,
          startedAt,
          finishedAt,
          durationSec: 90,
          outcomes: [{ entry: { displayEq: '2x + 3 = 11', tag: 'two_step', x: 4 }, firstTryCorrect: true, tries: 1 }],
        }, { title: 'Balance Equations', now }),
      },
      {
        file: 'packets_fraction_teach_studio.js',
        globalName: 'AlloPacketFractionTeach',
        build: (api) => api.buildFractionResultCsv({
          learners: TEST_LEARNERS,
          startedAt,
          finishedAt,
          outcomes: [{ entry: { labelA: '3/4', labelB: '2/3', rel: '>' }, finalGotIt: true, firstTryGotIt: true, tries: 1, timeMs: 1200 }],
        }, { title: 'Fractions', now }),
      },
      {
        file: 'packets_number_line_teach_studio.js',
        globalName: 'AlloPacketNumberLineTeach',
        build: (api) => api.buildNumberLineResultCsv({
          learners: TEST_LEARNERS,
          startedAt,
          finishedAt,
          durationSec: 90,
          outcomes: [{ entry: { expr: '38 + 25', tag: 'add_jumps', answerAscii: '63' }, firstTryCorrect: true, tries: 1 }],
        }, { title: 'Open Number Line', now }),
      },
      {
        file: 'packets_place_value_teach_studio.js',
        globalName: 'AlloPacketPlaceValueTeach',
        build: (api) => api.buildPlaceValueResultCsv({
          learners: TEST_LEARNERS,
          startedAt,
          finishedAt,
          durationSec: 90,
          outcomes: [{ entry: { expr: '47 + 28', regroupTag: 'regroup_ones', answer: 75 }, firstTryCorrect: true, tries: 1 }],
        }, { title: 'Place Value', now }),
      },
      {
        file: 'packets_time_teach_studio.js',
        globalName: 'AlloPacketTimeTeach',
        build: (api) => api.buildTimeResultCsv({
          learners: TEST_LEARNERS,
          startedAt,
          finishedAt,
          durationSec: 90,
          outcomes: [{ entry: { raw: '2:15 + 35 min', tag: 'elapsed', answerText: '2:50' }, firstTryCorrect: true, tries: 1 }],
        }, { title: 'Clocks', now }),
      },
      {
        file: 'packets_word_problem_teach_studio.js',
        globalName: 'AlloPacketWordProblemTeach',
        build: (api) => api.buildSchemaResultCsv({
          learners: TEST_LEARNERS,
          startedAt,
          finishedAt,
          outcomes: [{ entry: { equation: '8 + 5 = 13', story: '8 birds then 5 more', schema: 'total', answer: '13' }, finalGotIt: true, firstTryGotIt: true, tries: 1, timeMs: 1200 }],
        }, { title: 'Schemas', now }),
      },
      {
        file: 'packets_math_teach_studio.js',
        globalName: 'AlloPacketMathTeachStudio',
        build: (api) => api.buildTeachingResultCsv({
          learners: TEST_LEARNERS,
          outcomesByLearner: {},
          startedAt,
          finishedAt,
          outcomes: [{ expr: '7 + 8', answer: 15, finalGotIt: true, firstTryGotIt: true, tries: 1, timeMs: 1000 }],
        }, { title: 'Near Doubles' }),
      },
    ];

    for (const c of cases) {
      const api = loadGlobal(c.file, c.globalName);
      const csv = c.build(api);
      assertCsvBomUnicodeAndFormulaSafety(csv, c.file);
      const parsed = await reader.read(csv, { name: `${c.file}.csv` });
      expect(parsed.sessions.length, `${c.file} round-trip sessions`).toBeGreaterThanOrEqual(TEST_LEARNERS.length);
      const parsedLearners = parsed.sessions.map((s) => s.learner);
      expect(parsedLearners, `${c.file} round-trip preserves Unicode`).toEqual(expect.arrayContaining(['JoséFox', 'أحمد', '小明']));
    }
  });

  it('falls back to hidden-textarea document.execCommand("copy") on offline file:// across mounted studios and keeps all 11 clipboard studios routed through copyTextOffline', async () => {
    // 1. Live behavioral check: Fraction Studio when navigator.clipboard.writeText rejects (file://)
    const frDom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets-fraction-teach.html'), 'utf8'), {
      url: 'file:///C:/Packets/packets-fraction-teach.html',
      runScripts: 'outside-only',
    });
    const frWin = frDom.window;
    const frDoc = frWin.document;
    let frCaptured = '';
    Object.defineProperty(frWin.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('Clipboard API blocked on file://')) },
    });
    frDoc.execCommand = (cmd) => {
      if (cmd !== 'copy') return false;
      frCaptured = frDoc.activeElement && frDoc.activeElement.tagName === 'TEXTAREA' ? frDoc.activeElement.value : '';
      return true;
    };
    frWin.eval(fs.readFileSync(path.join(ROOT, 'packets_teach_studio_core.js'), 'utf8'));
    frWin.eval(fs.readFileSync(path.join(ROOT, 'packets_math_instruction.js'), 'utf8'));
    frWin.eval(fs.readFileSync(path.join(ROOT, 'packets_fraction_teach_studio.js'), 'utf8'));
    const frBtn = frDoc.getElementById('fr-copy-form-lines');
    frBtn.focus();
    frBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(frCaptured.length).toBeGreaterThan(20);
    expect(frDoc.getElementById('fr-setup-status').textContent).toContain('Copied');
    expect(frDoc.querySelectorAll('textarea[readonly]').length).toBe(0);
    expect(frDoc.activeElement).toBe(frBtn);

    // 2. Live behavioral check: Math Teach Studio when navigator.clipboard is undefined
    const mtDom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets-math-teach.html'), 'utf8'), {
      url: 'file:///C:/Packets/packets-math-teach.html',
      runScripts: 'outside-only',
    });
    const mtWin = mtDom.window;
    const mtDoc = mtWin.document;
    let mtCaptured = '';
    Object.defineProperty(mtWin.navigator, 'clipboard', { configurable: true, value: undefined });
    mtDoc.execCommand = (cmd) => {
      if (cmd !== 'copy') return false;
      mtCaptured = mtDoc.activeElement && mtDoc.activeElement.tagName === 'TEXTAREA' ? mtDoc.activeElement.value : '';
      return true;
    };
    mtWin.eval(fs.readFileSync(path.join(ROOT, 'packet_math_practice_builder.js'), 'utf8'));
    mtWin.eval(fs.readFileSync(path.join(ROOT, 'packets_teach_studio_core.js'), 'utf8'));
    mtWin.eval(fs.readFileSync(path.join(ROOT, 'packets_math_instruction.js'), 'utf8'));
    mtWin.eval(fs.readFileSync(path.join(ROOT, 'packets_math_teach_studio.js'), 'utf8'));
    const mtFacts = mtDoc.getElementById('mt-facts');
    if (mtFacts && !mtFacts.value.trim()) mtFacts.value = '7 + 8\n8 + 9';
    const mtBtn = mtDoc.getElementById('mt-copy-share-link');
    mtBtn.focus();
    mtBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(mtCaptured).toContain('packets-math-teach.html');
    expect(mtDoc.getElementById('mt-setup-status').textContent).toContain('Copied shareable set link');
    expect(mtDoc.querySelectorAll('textarea[readonly]').length).toBe(0);
    expect(mtDoc.activeElement).toBe(mtBtn);

    // 3. Structural contract: shared core owns copyTextViaTextarea (with ta.focus()) + single clipboard.writeText; all 11 studios delegate to CORE.copyTextOffline
    const coreSrc = fs.readFileSync(path.join(ROOT, 'packets_teach_studio_core.js'), 'utf8');
    expect(coreSrc).toContain('function copyTextViaTextarea(doc, text)');
    expect(coreSrc).toContain('if (typeof ta.focus === \'function\') ta.focus();');
    expect(coreSrc).toContain('function copyTextOffline(docOrText, winOrDoc, text, onOk, onFail)');
    expect((coreSrc.match(/clipboard\.writeText\(/g) || []).length).toBe(1);
    for (const file of CLIPBOARD_11_STUDIOS) {
      const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(src, `${file} delegates copyTextOffline to CORE`).toContain('return CORE.copyTextOffline(doc, win, text, onOk, onFail);');
      expect(src, `${file} calls copyTextOffline`).toContain('copyTextOffline(doc, win,');
      expect((src.match(/clipboard\.writeText\(/g) || []).length, `${file} must not bypass CORE.copyTextOffline`).toBe(0);
    }
  });

  it('maintains 4-copy SHA-256 mirror parity across all 14 Teaching Studio deliverables', () => {
    for (const file of ALL_14_STUDIOS) {
      const rootHash = sha256(path.join(MIRROR_DIRS[0], file));
      for (let i = 1; i < MIRROR_DIRS.length; i++) {
        const destPath = path.join(MIRROR_DIRS[i], file);
        expect(fs.existsSync(destPath), `Missing mirror ${destPath}`).toBe(true);
        expect(sha256(destPath), `SHA-256 mismatch for ${file} in ${MIRROR_DIRS[i]}`).toBe(rootHash);
      }
    }
  });
});
