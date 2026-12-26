// WHAT COUNTS AS CORRECT.
//
// Word Sounds writes every response into one history stream, and several
// things downstream read that stream as if every row were a graded item:
// getEffectiveDifficulty's auto mode, the low-accuracy text scaffold, and the
// teacher-facing accuracy bar. Two kinds of row do not belong in an accuracy:
//
//   1. practiceOnly rows. Letter Trace coaches until the formation score
//      passes and never marks a response wrong, so it writes correct:true
//      every time. Pooled, a tracing block reads as a child getting
//      everything right.
//   2. Rows the child only got right on the retry. The row has carried
//      `attempts` since the grading tests landed (1 = first presentation) but
//      nothing weighted it, so "right on the second try, every time" read as
//      100%.
//
// Both defects pushed the SAME direction: they made a struggling child look
// secure, and adapted difficulty upward for them. These tests drive the real
// component and assert the difficulty the module derives, because that is the
// consequence a child actually feels.
//
// The row records `difficulty: getEffectiveDifficulty()` at answer time, which
// is what makes the decision observable from outside a 1,400-line closure.

import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
import { setupWordSounds } from './helpers/word_sounds_harness.js';
import { studentProps, installCanvasStub } from './helpers/word_sounds_pack_fixture.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React, ReactDOMClient, act, WordSoundsModal;
const mounted = [];

function makeSpies() {
  const rec = { history: [] };
  const applyUpdater = (u, prev) => (typeof u === 'function' ? u(prev) : u);
  return {
    rec,
    props: {
      setWordSoundsHistory: (u) => rec.history.push(applyUpdater(u, [])),
      setWordSoundsScore: () => {},
      setWordSoundsFeedback: () => {},
    },
  };
}

function mount(props) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  act(() => { root.render(React.createElement(WordSoundsModal, props)); });
  mounted.push({ host, root });
  return host;
}

async function tapNumber(host, n) {
  const tile = host.querySelector(`[role="button"][aria-label="Number ${n}"]`);
  if (!tile) throw new Error(`number tile ${n} not found`);
  await act(async () => {
    tile.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 20));
  });
}

/** Seeds n history rows. `word` is deliberately not "cat" so the seed cannot
 *  disturb the session queue, which skips words already answered correctly. */
const rows = (n, extra) =>
  Array.from({ length: n }, (_, i) => ({
    timestamp: 1000 + i,
    word: ['dog', 'sun', 'map', 'bed', 'cup', 'hat'][i % 6],
    difficulty: 'easy',
    correct: true,
    attempts: 1,
    activity: 'counting',
    ...extra,
  }));

/** Answers "cat" correctly (3 phonemes) and returns the row that produced. */
async function answerAndReadRow(seedHistory) {
  const { rec, props } = makeSpies();
  const host = mount({
    ...studentProps('counting', []),
    ...props,
    wordSoundsDifficulty: 'auto',
    wordSoundsHistory: seedHistory,
  });
  await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
  await tapNumber(host, 3);
  const written = rec.history.flat().filter(Boolean);
  expect(written.length, 'the answer should have produced exactly one row').toBe(1);
  return written[0];
}

beforeAll(() => {
  React = require(resolve(MODULES_DIR, 'react'));
  ReactDOMClient = require(resolve(MODULES_DIR, 'react-dom/client'));
  act = React.act;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  if (!global.requestAnimationFrame) global.requestAnimationFrame = () => 0;
  if (!global.cancelAnimationFrame) global.cancelAnimationFrame = () => {};
  installCanvasStub();
  ({ WordSoundsModal } = setupWordSounds());
});

afterEach(() => {
  while (mounted.length) {
    const { host, root } = mounted.pop();
    try { act(() => { root.unmount(); }); } catch (_) { /* already gone */ }
    host.remove();
  }
});

describe('adaptive difficulty: which rows are allowed to drive it', () => {
  // CONTROL. Without this the two tests below could pass for the wrong reason
  // — a seed that never reaches getEffectiveDifficulty at all would also
  // produce "easy". Sustained distinct-word practice advances one band.
  it('ten first-try successes adapt the child upward', async () => {
    const row = await answerAndReadRow(rows(10));
    expect(row.difficulty, 'distinct-word success advances one band, not two').toBe('medium');
  });

  it('a block of Letter Trace practice does not adapt the child upward', async () => {
    // Letter Trace never marks an answer wrong, so these ten rows say nothing
    // about how the child is doing. Excluded, there is no graded signal left,
    // and the module falls back to its cautious default.
    const row = await answerAndReadRow(
      rows(10, { activity: 'letter_tracing', practiceOnly: true }),
    );
    expect(row.difficulty, 'practice rows must not read as mastery').toBe('easy');
  });

  it('rows written before the flag existed are still excluded', async () => {
    // Back-compat: a saved project from before practiceOnly is recognised by
    // its activity id, so reopening it does not resurrect the inflated stream.
    const row = await answerAndReadRow(rows(10, { activity: 'letter_tracing' }));
    expect(row.difficulty, 'legacy tracing rows must be excluded by activity').toBe('easy');
  });

  it('right-only-on-the-retry does not read as mastery', async () => {
    // Ten items, all eventually correct, every one of them needing a second
    // presentation. Weighted at half credit that is 50%, which is not a child
    // ready for harder words — before this it read as a flat 100%.
    const row = await answerAndReadRow(rows(10, { attempts: 2 }));
    expect(row.difficulty, 'a retry is not a first-try success').toBe('easy');
  });

  it('retries affect promotion without a one-answer difficulty cliff', async () => {
    const mixed = await answerAndReadRow([...rows(4), ...rows(2, { attempts: 2 }), ...rows(4)]);
    expect(mixed.difficulty).toBe('medium');
    const repeatedRetries = await answerAndReadRow(rows(10).map((row, i) => ({ ...row, attempts: i % 2 ? 2 : 1 })));
    expect(repeatedRetries.difficulty).toBe('easy');
  });

});

describe('history rows carry their own provenance', () => {
  it('a graded activity does not stamp practiceOnly', async () => {
    const row = await answerAndReadRow([]);
    expect(row.practiceOnly, 'counting items can be wrong, so they are graded').toBeUndefined();
    expect(row.activity).toBe('counting');
  });

  it('the non-graded set is declared once and contains Letter Trace', () => {
    // Letter Trace is driven by canvas stroke capture, which jsdom cannot
    // produce, so its stamping is pinned at the source. The behavioural half
    // is covered above: whatever carries the flag is excluded.
    const src = readFileSync(resolve(process.cwd(), 'word_sounds_module.js'), 'utf8');
    expect(src).toMatch(/const WS_NON_GRADED_ACTIVITIES = new Set\(\["letter_tracing"\]\)/);
    expect(src, 'the history writer must stamp the flag')
      .toMatch(/WS_NON_GRADED_ACTIVITIES\.has\(wordSoundsActivity\)\s*\?\s*\{ practiceOnly: true \}/);
    expect(src, 'Letter Trace still resolves to correct — that is the design')
      .toMatch(/checkAnswer\("correct", "correct", \{ formationScore \}\)/);
  });

  it('the low-accuracy text scaffold reads graded rows only', () => {
    // A child missing everything, who then does a tracing block, must still
    // get the scaffold offered — the tracing rows used to mask the miss rate.
    const src = readFileSync(resolve(process.cwd(), 'word_sounds_module.js'), 'utf8');
    const idx = indexOfOrThrow(src, 'const recentAccuracy');
    expect(idx, 'scaffold trigger not found').toBeGreaterThan(0);
    expect(src.slice(Math.max(0, idx - 400), idx))
      .toMatch(/\.filter\(wsIsGradedRow\)/);
  });
});

describe('the teacher-facing accuracy uses the same rule', () => {
  const teacherSrc = () =>
    readFileSync(resolve(process.cwd(), 'teacher_source.jsx'), 'utf8');

  it('excludes practice rows from the accuracy but not from the volume', () => {
    const src = teacherSrc();
    expect(src, 'accuracy must be computed over graded rows')
      .toMatch(/const wsAccuracy = wsGradedTotal > 0/);
    expect(src, 'practice volume keeps the full item count')
      .toMatch(/const wsTotal = wordSoundsHistory\.length \|\| wsGradedTotal;/);
    expect(src, 'graded filter must cover both the flag and the legacy activity id')
      .toMatch(/h\.practiceOnly !== true && h\.activity !== 'letter_tracing'/);
  });

  function familyReport(history, extra = {}) {
    window.React = React;
    window.AlloIcons = new Proxy({}, { get: () => () => null });
    window.AlloLanguageContext = React.createContext({ t: key => key });
    loadAlloModule('teacher_module.js');
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    mounted.push({ host, root });
    const props = {
      isParentMode: true,
      history: ['complete', 'unopened'].map(id => ({ id, type: 'quiz', data: { questions: [{}] } })),
      studentResponses: { complete: { 0: 'yes' } },
      wordSoundsHistory: history,
      ...extra,
    };
    // Use the app's download handler up to the point where it creates the file.
    const source = readFileSync('AlloFlowANTI.txt', 'utf8');
    const start = indexOfOrThrow(source, 'onShareWithTeacher={', { from: indexOfOrThrow(source, '<LearnerProgressView') });
    const end = indexOfOrThrow(source, 'const blob = new Blob', { from: start });
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const handler = source.slice(start + 'onShareWithTeacher={'.length, end);
    const context = {
      studentNickname: 'Finch', globalPoints: 0, globalLevel: 1, phonemeMastery: {},
      studentProgressLog: [], focusData: {}, getFocusRatio: () => null, pasteEvents: [], ...props
    };
    const download = new Function(...Object.keys(context), 'return ' + handler + 'return report; }')(...Object.values(context));
    let report;
    act(() => root.render(React.createElement(window.AlloModules.LearnerProgressView, {
      ...props, onShareWithTeacher: data => { report = download(data); }
    })));
    act(() => host.querySelector('[data-help-key="learner_progress_share_teacher_btn"]').click());
    return { host, report };
  }

  it('reports measured first tries, graded answers and items practiced separately on screen and in the device report', () => {
    const timestamp = new Date().toISOString();
    const history = [
      { isCorrect: true }, { correct: true, firstTry: false, wrong: ['pin'] },
      { correct: false, attempts: 1 }, { correct: true, activity: 'letter_tracing' }, { word: 'map' },
    ].map(row => Object.freeze({ ...row, timestamp }));
    const { host, report } = familyReport(history, {
      rosterKey: { students: { Finch: 'a' }, progressHistory: { Finch: [{ timestamp }] } }
    });
    expect(host.textContent).toContain('Word Sounds Accuracy67%');
    expect(host.textContent).toContain('Items practiced');
    expect(host.textContent).not.toContain('Words Practiced');
    expect(host.textContent).toContain('Right First Try0% (0/2)');
    expect(host.textContent).toContain('67%Word Sounds Accuracy');
    expect(host.querySelector('[data-testid="learner-progress-today-words"]').textContent).toContain('2/3');
    expect(host.querySelector('[aria-pressed="false"]').textContent).toContain('Sessions (1)');
    expect(report).toMatchObject({ quizzes: 1, wordsPracticed: 5, wordsAttempted: 3, wordsCorrect: 2 });
  });

  it('keeps measured zeroes without inventing first-try evidence or grading practice rows', () => {
    const { host, report } = familyReport([{ isCorrect: false }, { correct: true, practiceOnly: true }]);
    expect(host.textContent).toContain('Word Sounds Accuracy0%');
    expect(host.textContent).not.toContain('Right First Try');
    expect(report).toMatchObject({ wordsPracticed: 2, wordsAttempted: 1, wordsCorrect: 0 });
  });

  it('uses first-try evidence from the row and ignores empty records in a saved project', () => {
    const { host, report } = familyReport([
      null, { correct: true, wrong: [] }, { correct: true, attempts: 2 }, { correct: true, firstTry: true, wrong: ['hen'] },
    ], { phonemeMastery: { sh: null }, gameCompletions: [null], pointHistory: [null], studentProgressLog: [null, null] });
    expect(host.textContent).toContain('Right First Try33% (1/3)');
    expect(report).toMatchObject({ wordsPracticed: 3, wordsAttempted: 3, wordsCorrect: 3, phonemesMastered: 0, sessionCount: 0 });
  });

  it('uses a saved session score only when there are no rows and no first-try data', () => {
    const { host, report } = familyReport([], { wordSoundsScore: { correct: 0, total: 4 } });
    expect(host.textContent).toContain('Word Sounds Accuracy0%');
    expect(host.textContent).not.toContain('Right First Try');
    expect(report).toMatchObject({ wordsPracticed: 4, wordsAttempted: 4, wordsCorrect: 0 });
  });

  it('the built module carries the change', () => {
    // teacher_module.js is generated from teacher_source.jsx; a source-only
    // edit ships nothing.
    const built = readFileSync(resolve(process.cwd(), 'teacher_module.js'), 'utf8');
    expect(built, 'run: node _build_teacher_module.js').toMatch(/wsFirstTryAccuracy/);
  });

  it('the new labels are registered, so they cannot render blank', () => {
    // The host t() returns undefined on a missing key, which is how blank
    // labels have shipped before.
    const ui = readFileSync(resolve(process.cwd(), 'ui_strings.js'), 'utf8');
    expect(ui).toMatch(/"ws_first_try_accuracy":/);
    expect(ui).toMatch(/"ws_practice_only_note":/);
  });
});
