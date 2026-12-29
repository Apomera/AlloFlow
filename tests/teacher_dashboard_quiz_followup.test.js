// Synthetic quiz uploads exercise the shipped gradebook, dashboard and private handoff.
import { describe, it, beforeAll, afterEach, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modules = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require(resolve(modules, 'react'));
const { createRoot } = require(resolve(modules, 'react-dom/client'));
const { act } = require(resolve(modules, 'react-dom/test-utils'));
let metrics, signature, Dashboard;
const mounts = [];
beforeAll(() => {
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t: key => key });
  window.__alloT = key => key;
  window.AlloIcons = {};
  loadAlloModule('quiz_live_aggregators.js');
  loadAlloModule('teacher_module.js');
  metrics = window.AlloModules.TeacherAnalyticsInternals.calculateAnalyticsMetrics;
  signature = window.AlloModules.QuizLiveAggregators.assessmentItemSignature;
  Dashboard = window.AlloModules.TeacherDashboard;
});
afterEach(() => {
  while (mounts.length) mounts.pop()();
  vi.restoreAllMocks();
  delete window.jspdf;
});

const fraction = { type: 'mcq', question: 'Which is greater?', options: ['3/4', '1/2'], correctIndex: 0 };
const decimal = { ...fraction, options: ['0.75', '0.5'] };
const quiz = (id, questions, data) => ({ id, title: id, type: 'quiz', data: { questions, ...data } });
const response = (q, optionIdx, overrides) => ({ answered: true, questionSignature: signature(q), answer: { optionIdx }, ...overrides });
const attempt = (q, i, key = 'assessmentSubmitted', item = {}, metadata = {}) => ({
  [key]: { ...metadata, items: [response(q, i, item)] }
});
const file = (i, history, responses, other) => ({
  id: 'upload-' + i, studentFileId: 'student-file-' + i, studentNickname: 'Reader ' + i,
  timestamp: '2026-02-08T12:00:00Z', history, responses, ...other
});
const sample = (legacy = false) => Array.from({ length: 10 }, (_, i) => {
  const history = [quiz('Fractions', [fraction])];
  const answers = { Fractions: legacy ? { 0: i < 3 ? 1 : 0 } : attempt(fraction, i < 3 ? 1 : 0) };
  if (i < 2) {
    history.push(quiz('Decimals', [decimal]));
    answers.Decimals = legacy ? { 0: 1 } : attempt(decimal, 1);
  }
  return file(i, history, answers);
});
const one = (i, q, work, data, more) => file(i, [quiz('check', [q], data)], { check: work }, more);

describe('quiz item evidence by assignment, item position and version', () => {
  it.each([true, false])('counts learners, attempts, and overlapping misses separately (legacy %s)', legacy => {
    const stats = metrics(sample(legacy));
    expect(stats.misconceptions).toEqual([{ question: fraction.question, count: 3 }, { question: decimal.question, count: 2 }]);
    const { items } = stats.quizEvidence;
    expect(stats.quizEvidence).toMatchObject({ misses: 5, missedLearners: 3 });
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ quizId: 'Fractions', scored: 10, attemptedLearners: 10, count: 3, choices: ['A. 3/4', 'B. 1/2'] });
    expect(items[1]).toMatchObject({ quizId: 'Decimals', scored: 2, attemptedLearners: 2, count: 2, choices: ['A. 0.75', 'B. 0.5'] });
    expect(items[0].signature).not.toEqual(items[1].signature);
    expect(items[0].responses[0].answer).toBe('B. 1/2');
    expect(items[0].missedLearners.slice(0, 2)).toEqual(items[1].missedLearners);
  });

  it('does not merge two positions, a revised version or a different quiz with an identical stem', () => {
    const repeated = quiz('same', [fraction, fraction]);
    const stats = metrics([
      file(1, [repeated, quiz('other', [fraction])], {
        same: { assessmentSubmitted: { items: [response(fraction, 1), response(fraction, 1)] } }, other: attempt(fraction, 1)
      }),
      file(2, [quiz('same', [decimal])], { same: attempt(decimal, 1) }),
      file(3, [quiz('same', [fraction])], { same: { 0: 1 } })
    ]);
    expect(stats.quizEvidence.items).toHaveLength(5);
    expect(new Set(stats.quizEvidence.items.map(x => x.key)).size).toBe(5);
    expect(stats.quizEvidence.items.map(x => x.count)).toEqual([1, 1, 1, 1, 1]);
    expect(stats.quizEvidence.items.filter(x => x.version === 'file')).toHaveLength(1);
    expect(stats.quizEvidence.missedLearners).toBe(3);
  });

  it('leaves unverified, changed or unaligned answers out of scores and does not substitute current choices', () => {
    const rows = [
      one(1, decimal, attempt(fraction, 1, 'assessmentSubmitted', { question: 'Original version', response: 'Original B' })),
      one(2, decimal, attempt(decimal, 1, 'assessmentSubmitted', { question: 'A different question', questionSignature: '', response: 'Original C' })),
      one(3, decimal, { assessmentSubmitted: { items: [response(decimal, 1), response(decimal, 1)] } })
    ];
    const stats = metrics(rows);
    expect(stats.scoredQuizCount).toBe(0);
    expect(stats.misconceptions).toEqual([]);
    expect(stats.quizEvidence.sources.unaligned).toBe(1);
    expect(stats.quizEvidence.items.every(x => !x.choices.length && x.statuses.version)).toBe(true);
    expect(stats.quizEvidence.items.find(x => x.question === 'Original version').responses[0].answer).toBe('Original B');
    expect(stats.quizEvidence.items.find(x => x.question === 'A different question').responses[0].answer).toBe('Original C');
  });

  it('retains separate revisions even when the learner, quiz and attempt ID were reused', () => {
    const data = [fraction, decimal].map((q, n) => one(n, q, attempt(q, 1, 'assessmentSubmitted', {}, { attemptId: 'copied' }), {}, { studentFileId: 'stable-student-id' }));
    const stats = metrics(data);
    expect(stats.quizEvidence.items).toHaveLength(2);
    expect(stats.quizEvidence.missedLearners).toBe(1);
    expect(stats.quizEvidence.misses).toBe(2);
  });

  it('never counts one unverified map twice when an upload contains two copies of the same quiz ID', () => {
    const history = [quiz('same', [fraction]), quiz('same', [decimal])];
    const ambiguous = metrics([file(1, history, { same: { 0: 1 } })]);
    expect(ambiguous).toMatchObject({ scoredQuizCount: 0, quizCompletionRate: 0, misconceptions: [] });
    expect(ambiguous.quizEvidence.items.every(item => item.version === 'unknown' && item.scored === 0)).toBe(true);
    const matched = metrics([file(1, history, { same: attempt(decimal, 1) })]);
    expect(matched).toMatchObject({ scoredQuizCount: 1, quizCompletionRate: 100 });
    expect(matched.quizEvidence.items).toHaveLength(1);
    expect(matched.quizEvidence.items[0].signature).toBe(signature(decimal));
  });

  it('does not invent a response version for a file that only received the quiz', () => {
    const stats = metrics([one(1, fraction, attempt(fraction, 1)), one(2, fraction, undefined)]);
    expect(stats.quizEvidence.items).toHaveLength(1);
    expect(stats.quizEvidence.sources.missing).toBe(1);
    expect(stats.quizEvidence.items[0].attemptedLearners).toBe(1);
  });

  it('uses displayed sequence choices instead of the hidden canonical order', () => {
    const q = { type: 'sequence-sense', question: 'Put in order.', items: ['First', 'Second', 'Third'], presentedOrder: [2, 0, 1] };
    const stats = metrics([one(0, q, attempt(q, 1, 'assessmentSubmitted', { answer: { orderAnswer: [2, 0, 1] } }), { answerKeysWithheld: true })]);
    expect(stats.quizEvidence.items[0].choices).toEqual(['A. Third', 'B. First', 'C. Second']);
  });

  it('includes current drafts only in the requested score view and keeps file participation distinct', () => {
    const data = [
      one(0, fraction, attempt(fraction, 1, 'assessmentDraft')),
      one(1, fraction, attempt(fraction, 0)),
      one(2, fraction, undefined),
      one(3, fraction, { 0: 1 })
    ];
    const live = metrics(data), submitted = metrics(data, { submittedOnly: true });
    expect(live).toMatchObject({ averageScore: 33.3, scoredQuizCount: 3, quizCompletionRate: 50 });
    expect(submitted).toMatchObject({ averageScore: 100, scoredQuizCount: 1, quizCompletionRate: 50 });
    expect(live.quizEvidence.sources).toEqual({ submitted: 1, legacy: 1, missing: 1, draft: 1, unaligned: 0 });
    expect(submitted.quizEvidence.items).toHaveLength(1);
    expect(submitted.quizEvidence.items[0]).toMatchObject({ count: 0, scored: 1, attempted: 1 });
    expect(submitted.quizEvidence.sources).toEqual(live.quizEvidence.sources);
  });

  it('keeps withheld, disputed, missing keys, teacher review, uncertainty and submitted blanks out of misses', () => {
    const review = { type: 'short-answer', question: 'Explain your model.' };
    const disputed = { ...fraction, keyCheck: { status: 'disputed' } };
    const noKey = { ...fraction, correctIndex: undefined };
    const rows = [
      one(1, fraction, attempt(fraction, 1), { answerKeysWithheld: true }),
      one(2, disputed, attempt(disputed, 1)),
      one(3, noKey, attempt(noKey, 1)),
      one(4, review, attempt(review, 1, 'assessmentSubmitted', { answer: { text: 'I compared equal strips.' } })),
      one(5, fraction, attempt(fraction, 1, 'assessmentSubmitted', { answer: { idk: true } })),
      one(6, { ...fraction, answerKeyDisputed: true }, attempt(fraction, 1))
    ];
    expect(metrics(rows)).toMatchObject({ scoredQuizCount: 0, misconceptions: [] });
    const blank = one(7, fraction, attempt(fraction, 1, 'assessmentSubmitted', { answered: false, answer: null }));
    const stats = metrics([...rows, blank]);
    expect(stats).toMatchObject({ scoredQuizCount: 1, averageScore: 0, misconceptions: [] });
    const mc = stats.quizEvidence.items.find(item => item.type === 'mcq');
    expect(mc.statuses).toEqual({ withheld: 1, disputed: 2, noKey: 1, unsure: 1, omitted: 1 });
    expect(mc).toMatchObject({ attempted: 5, scored: 0, count: 0 });
    expect(stats.quizEvidence.items.find(item => item.type === 'short-answer').statuses.review).toBe(1);
  });

  it('deduplicates exports of the same attempt, retains genuine retries and never links by name alone', () => {
    const repeat = (n, id, idx, source) => one(n, fraction, attempt(fraction, idx, source, {}, { attemptId: id }), {}, {
      studentFileId: 'stable-student-id', studentNickname: 'Same name'
    });
    const list = [
      repeat(1, 'first', 1), repeat(2, 'first', 0, 'assessmentDraft'), repeat(3, 'first', 1),
      repeat(4, 'second', 1), one(5, fraction, attempt(fraction, 1), {}, { studentNickname: 'Same name' })
    ];
    const stats = metrics(list);
    expect(stats.quizEvidence.items[0]).toMatchObject({ attemptedLearners: 2, scored: 3, count: 3 });
    expect(stats.quizEvidence.missedLearners).toBe(2);
    expect(stats.scoredQuizCount).toBe(3);
  });
});

const stamp = day => Date.UTC(2026, 0, day, 12);
const retry = (learner, n, i, time, options = {}) => one(n, options.q || fraction,
  attempt(options.q || fraction, i, options.source, options.item, { attemptId: 'try-' + n, submittedAt: time, ...options.meta }),
  options.data, { studentFileId: 'stable-learner-' + learner, studentNickname: 'Same nickname', ...options.student });

describe('teacher decisions after retries', () => {
  it('separates a later correct submission, a later miss and a repeat miss without changing totals or assuming upload order', () => {
    const files = [
      retry('a', 1, 0, stamp(2), { meta: { recordedAt: stamp(2) } }),
      retry('a', 2, 1, stamp(1), { meta: { recordedAt: stamp(5) } }),
      retry('b', 3, 0, stamp(1)), retry('b', 4, 1, stamp(3)),
      retry('c', 5, 1), retry('c', 6, 1), retry('d', 7, 0)
    ];
    for (const order of [files, [...files].reverse()]) {
      const stats = metrics(order);
      expect(stats).toMatchObject({ averageScore: 42.9, scoredQuizCount: 7, misconceptions: [{ question: fraction.question, count: 4 }] });
      const [row] = stats.quizEvidence.items;
      expect(row).toMatchObject({ attemptedLearners: 4, scored: 7, count: 4 });
      const { nextSteps: steps } = row;
      expect(steps.check.sort()).toEqual(['file:stable-learner-b', 'file:stable-learner-c']);
      expect(steps.laterCorrect).toEqual(['file:stable-learner-a']);
      expect(steps.correct).toEqual(['file:stable-learner-d']);
      expect(steps.review).toHaveLength(0);
      expect(steps.people.get(steps.laterCorrect[0]).rows.map(r => r.status)).toEqual(['correct', 'incorrect']);
      expect(steps.people.get('file:stable-learner-c').ordered).toBe(false);
    }
  });

  it.each([
    ['missing', undefined], ['tied', stamp(1)], ['invalid', 'yesterday'], ['negative', -100],
    ['boolean', true], ['array', [stamp(2)]], ['outside the date range', 9e15], ['earlier than start', stamp(2), stamp(4)]
  ])('withholds a sequence claim when a submission time is %s', (_, time, startedAt) => {
    const data = [retry('a', 1, 1, stamp(1)), retry('a', 2, 0, time, { meta: { startedAt, recordedAt: stamp(7) } })];
    const [{ nextSteps: steps }] = metrics(data).quizEvidence.items;
    expect(steps.review).toEqual(['file:stable-learner-a']);
    expect(steps.people.get(steps.review[0])).toMatchObject({ state: 'review', reason: 'order', ordered: false });
    expect(steps.check).toHaveLength(0);
    expect(steps.laterCorrect).toHaveLength(0);
  });

  it('keeps drafts, submitted blanks, disputed scores and withheld keys out of automatic practice decisions', () => {
    const files = [
      retry('a', 1, 1, stamp(1)), retry('a', 2, 0, stamp(3), { source: 'assessmentDraft' }),
      retry('b', 3, 1, stamp(1)), retry('b', 4, 0, stamp(4), { item: { answered: false, answer: null } }),
      retry('c', 5, 0, stamp(4), { q: { ...fraction, answerKeyDisputed: true } }),
      retry('d', 6, 1, stamp(3), { data: { answerKeysWithheld: true } })
    ];
    const [row] = metrics(files).quizEvidence.items;
    expect(row).toMatchObject({ count: 2, scored: 3, attempted: 5 });
    expect(row.nextSteps.review).toHaveLength(4);
    expect(row.nextSteps.check).toHaveLength(0);
    expect(row.nextSteps.laterCorrect).toHaveLength(0);
    expect(metrics(files, { submittedOnly: true }).quizEvidence.items[0].nextSteps.check).toEqual(['file:stable-learner-a']);
  });

  it('detects contradictory submissions with one attempt ID and conflicting keys without sharing a grading guide', () => {
    const repeated = [retry('a', 1, 1, stamp(1)), retry('a', 2, 0, stamp(1), { meta: { attemptId: 'try-1' } })];
    for (const order of [repeated, [...repeated].reverse()]) {
      const [row] = metrics(order).quizEvidence.items;
      expect(row.scored).toBe(1);
      expect(row.nextSteps.people.get('file:stable-learner-a')).toMatchObject({ state: 'review', reason: 'copy' });
      expect(row.nextSteps.check).toEqual([]);
      expect(row.nextSteps.laterCorrect).toEqual([]);
    }
    const changedKey = [retry('b', 3, 1, stamp(1)), retry('b', 4, 1, stamp(3), { q: { ...fraction, correctIndex: 1 } })];
    const [row] = metrics(changedKey).quizEvidence.items;
    expect(row).toMatchObject({ count: 1, scored: 2, keyConflict: true });
    expect(row.nextSteps.people.get('file:stable-learner-b')).toMatchObject({ state: 'review', reason: 'key' });
    expect(row).not.toHaveProperty('guide');
  });

  it('keeps unsigned and duplicate-named files separate without a stable learner ID, even when upload IDs match', () => {
    const files = [1, 0].map((i, n) => retry('a', n, i, stamp(n + 1), { item: { questionSignature: '' },
      student: { studentFileId: '', id: 'copied-upload' } }));
    const [row] = metrics(files).quizEvidence.items;
    expect(row).toMatchObject({ version: 'file', attemptedLearners: 2 });
    expect(row.nextSteps.review).toHaveLength(2);
    expect(row.nextSteps.laterCorrect).toHaveLength(0);
  });

  it('separates identical choice text by position, normalizes multi-select order and preserves both parts of an evidence response', () => {
    const same = { ...fraction, options: ['correct', 'same', 'same'] };
    const multi = { type: 'multi-select', question: 'Which belong?', options: ['red', 'blue', 'green'], correctIndices: [0] };
    const paired = { type: 'answer-evidence', question: 'Claim?', answerOptions: ['north', 'south'], evidenceOptions: ['one', 'two'],
      correctAnswer: 'north', correctEvidence: 'one' };
    const choices = (q, answers) => metrics(answers.map((answer, i) =>
      retry('a', i, 0, stamp(i + 1), { q, item: { answer } }))).quizEvidence.items[0].nextSteps.people.get('file:stable-learner-a').choices;
    expect([...choices(same, [{ optionIdx: 1 }, { optionIdx: 2 }])]).toEqual(['B. same', 'C. same']);
    expect([...choices(multi, [{ selectedIndices: [2, 1] }, { selectedIndices: [1, 2] }])]).toEqual(['B. blue + C. green']);
    expect([...choices(paired, [{ answerIdx: 1, evidenceIdx: 1 }])]).toEqual(['B. south + Evidence B. two']);
  });
});

const click = (el, selector) => act(() => el.querySelector(selector).click());
const change = (el, selector, value) => act(() => {
  const node = el.querySelector(selector);
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(node), 'value').set.call(node, value);
  node.dispatchEvent(new Event(node.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
});
function mount(students, onPlanQuizFollowUp = vi.fn(), props = {}) {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  const noop = () => {};
  act(() => root.render(React.createElement(Dashboard, {
    onClose: noop, dashboardData: students, setDashboardData: noop, addToast: noop,
    generateResourceHTML: () => '', onOpenBehaviorLens: noop, callGemini: vi.fn(), onPlanQuizFollowUp, ...props
  })));
  mounts.push(() => { act(() => root.unmount()); el.remove(); });
  click(el, '#teacher-dashboard-tab-insights');
  return el;
}
function overlapSample() {
  const f = { ...fraction, options: ['3/4', '1/2', '2/5'] };
  const d = { ...decimal, options: ['0.75', '0.5', '0.25'] };
  const records = [
    ['a', 1, 2], ['a', 1, 2], ['b', 1, 1], ['c', 2, 0], ['d', 0, 2],
    ['e', 1, 2], ['e', 1, 0], ['f', 1], ['f', 0]
  ];
  return records.map(([learner, fIdx, dIdx], i) => {
    const meta = { attemptId: 'try-' + i, submittedAt: stamp(i + 1) };
    const history = [quiz('Fractions', [f])];
    const responses = { Fractions: attempt(f, fIdx, 'assessmentSubmitted', {
      answer: { optionIdx: fIdx, explanation: 'Private reasoning ' + i }
    }, meta) };
    if (dIdx != null) {
      history.push(quiz('Decimals', [d]));
      responses.Decimals = attempt(d, dIdx, 'assessmentSubmitted', {}, meta);
    }
    return file(i, history, responses, { studentFileId: 'stable-learner-' + learner, studentNickname: 'Same nickname' });
  });
}
const shown = el => [...el.querySelectorAll('[data-quiz-person]')].map(node => Number(node.dataset.quizPerson));
const group = el => [...el.querySelectorAll('[data-quiz-outcome]')].map(node => Number(node.dataset.quizOutcome)).sort();
const selectWithText = (el, selector, text) => {
  const option = Array.from(el.querySelector(selector).options).find(o => o.textContent.includes(text));
  expect(option, text).toBeTruthy();
  change(el, selector, option.value);
};

describe('private practice group filters', () => {
  it('asks for a review when an option index disagrees with its saved text and never recommends a misleading choice', () => {
    const files = [
      retry('a', 1, 1, stamp(1), { item: { answer: { optionIdx: 1, optionText: '3/4' } } }),
      retry('b', 2, 1, stamp(1)), retry('b', 3, 0, stamp(2), { item: { answer: { optionIdx: 0, optionText: '1/2' } } })
    ];
    const [row] = metrics(files).quizEvidence.items;
    expect(row).toMatchObject({ scored: 3, count: 2 });
    expect(row.nextSteps.review).toHaveLength(2);
    expect(row.nextSteps.people.get('file:stable-learner-a').choices.size).toBe(0);
    const el = mount(files);
    click(el, '[data-quiz-review="0"]');
    expect(group(el)).toEqual([]);
    expect(el.querySelector('[data-quiz-person="0"]').textContent).toContain('recorded choice and the displayed options disagree');
    selectWithText(el, '[data-quiz-choice]', 'B. 1/2 · 1');
    expect(shown(el)).toEqual([1]);
  });

  it('keeps known identifiers, private notes and short names out of edited directions while allowing the untouched example', () => {
    const send = vi.fn();
    const files = sample();
    files[0].studentNickname = 'Li';
    files[1].studentNickname = 'Or';
    files[2].sourceFilename = 'practice-group-private.allo';
    const el = mount(files, send);
    click(el, '[data-quiz-review="0"]');
    expect(el.querySelector('[data-quiz-checked]').disabled).toBe(false);
    change(el, '[data-quiz-observation]', 'Private progress notes for the next session');
    for (const text of ['Try this Li.', 'ID student-file-0', 'File practice-group-private.allo', 'Score 1/3',
      'Questions for example@school.invalid', 'Private progress notes for the next session']) {
      change(el, '[data-quiz-retry-question]', text);
      expect(el.querySelector('[data-quiz-checked]').disabled).toBe(true);
      expect(el.querySelector('[data-quiz-student-prompt]')).toBeNull();
      click(el, '[data-quiz-plan-directions]');
    }
    expect(send).not.toHaveBeenCalled();
    change(el, '[data-quiz-retry-question]', 'Which fraction lies above 50%?');
    click(el, '[data-quiz-checked]');
    click(el, '[data-quiz-plan-directions]');
    expect(send.mock.calls[0][0].body).toContain('Which fraction lies above 50%?');
  });

  it('starts a fresh retry with only learners needing support or evidence and keeps previous outcomes intact', () => {
    const el = mount(sample());
    click(el, '[data-quiz-review="0"]');
    change(el, '[data-quiz-outcome="0"]', 'independent');
    change(el, '[data-quiz-outcome="1"]', 'unknown');
    change(el, '[data-quiz-observation]', 'Specific teacher observation');
    click(el, '[data-quiz-checked]');
    click(el, '[data-quiz-recheck]');
    expect(document.activeElement).toBe(el.querySelector('[data-quiz-retry-question]'));
    expect(group(el)).toEqual([1, 2]);
    expect(el.querySelector('[data-quiz-checked]').checked).toBe(false);
    expect(el.querySelector('[data-quiz-outcome="1"]').value).toBe('pending');
    expect(el.querySelector('[data-quiz-person="0"]').textContent).toContain('Previous check · Explained independently');
    expect(el.querySelector('[data-quiz-person="1"]').textContent).toContain('Previous check · Insufficient evidence');
    expect(el.querySelector('[data-quiz-observation]').value).toBe('');
    expect(el.querySelector('[data-quiz-private]').textContent).toContain('Specific teacher observation');
    expect(el.querySelector('[data-quiz-student-prompt]').textContent).not.toContain('Specific teacher observation');
    click(el, '[data-quiz-undo-group]');
    expect(group(el)).toEqual([0, 1, 2]);
  });

  it('shows the most recent verified result and separates review cases from resolved and current misses', () => {
    const el = mount([
      retry('a', 1, 1, stamp(1)), retry('a', 2, 0, stamp(4)),
      retry('b', 3, 0, stamp(1)), retry('b', 4, 1, stamp(5)),
      retry('c', 5, 1), retry('c', 6, 0)
    ]);
    const summary = el.querySelector('[data-quiz-step-summary]');
    expect(summary.textContent).toContain('Needs a check · 1');
    expect(summary.textContent).toContain('Later correct on this item · 1');
    expect(summary.textContent).toContain('Review evidence · 1');
    expect(el.querySelector('[data-quiz-counts]').textContent).toContain('3/6');
    click(el, '[data-quiz-review="0"]');
    expect(group(el)).toEqual([2]);
    const resolved = el.querySelector('[data-quiz-person="0"]');
    expect(resolved.querySelector('[data-quiz-step]').dataset.quizStep).toBe('laterCorrect');
    expect(resolved.querySelector('time').dateTime).toBe(new Date(stamp(4)).toISOString());
    expect(resolved.textContent).toContain('Latest · Submitted · Correct');
    change(el, '[data-quiz-filter]', 'review');
    expect(shown(el)).toEqual([4]);
    expect(el.querySelector('[data-quiz-person]').textContent).toContain('do not establish the order');
    expect(el.querySelector('[data-quiz-person]').textContent).not.toContain('Latest');
    expect(group(el)).toEqual([2]);
    change(el, '[data-quiz-filter]', 'laterCorrect');
    expect(shown(el)).toEqual([0]);
    expect(group(el)).toEqual([2]);
  });

  it('intersects two specific missed choices by distinct learner, even across retries, and never claims an overlap on a correct-only item', () => {
    const el = mount(overlapSample());
    const section = el.querySelector('[data-quiz-evidence]');
    expect(section.textContent).not.toMatch(/Same nickname|Private reasoning/);
    expect(section.querySelector('[data-quiz-counts]').textContent).toContain('7/9 scored');
    click(el, '[data-quiz-review="0"]');
    expect(group(el)).toEqual([0, 2, 3, 5]);
    expect(el.querySelector('[data-quiz-person="4"] [data-quiz-also-missed]')).toBeNull();
    expect(el.querySelector('[data-quiz-person="5"] [data-quiz-also-missed]').textContent).toContain('Later correct');
    expect(el.querySelector('[data-quiz-choice]').textContent).not.toContain('Private reasoning');
    selectWithText(el, '[data-quiz-choice]', 'B. 1/2 · 4');
    expect(shown(el)).toEqual([0, 2, 5, 7]);
    selectWithText(el, '[data-quiz-overlap]', '3 · Decimals');
    expect(shown(el)).toEqual([0, 2, 5]);
    selectWithText(el, '[data-quiz-other-choice]', 'C. 0.25 · 2');
    expect(shown(el)).toEqual([0, 5]);
    const counts = el.querySelector('[data-quiz-match-count]');
    expect(counts.getAttribute('role')).toBe('status');
    expect(counts.textContent).toContain('2 shown · 4 in group · 2 selected outside this list');
    change(el, '[data-quiz-filter]', 'check');
    selectWithText(el, '[data-quiz-choice]', 'B. 1/2 · 3');
    selectWithText(el, '[data-quiz-overlap]', '2 · Decimals');
    selectWithText(el, '[data-quiz-other-choice]', 'C. 0.25 · 1');
    expect(shown(el)).toEqual([0]);
    expect(group(el)).toEqual([0, 2, 3, 5]);
    click(el, '[data-quiz-apply]');
    expect(group(el)).toEqual([0]);
  });

  it('keeps manual selections until an explicit action, supports undo and addition, and restores them through scope and panel changes', () => {
    const send = vi.fn(), el = mount(overlapSample(), send);
    click(el, '[data-quiz-review="0"]');
    click(el, '[data-quiz-member="2"]');
    click(el, '[data-quiz-member="4"]');
    expect(group(el)).toEqual([0, 3, 4, 5]);
    selectWithText(el, '[data-quiz-choice]', 'C. 2/5');
    expect(group(el)).toEqual([0, 3, 4, 5]);
    click(el, '[data-quiz-apply]');
    expect(group(el)).toEqual([3]);
    click(el, '[data-quiz-undo-group]');
    expect(group(el)).toEqual([0, 3, 4, 5]);
    change(el, '[data-quiz-filter]', 'laterCorrect');
    click(el, '[data-quiz-add]');
    expect(group(el)).toEqual([0, 3, 4, 5, 7]);
    click(el, '[data-quiz-member="7"]');
    expect(el.querySelector('[data-quiz-undo-group]')).toBeNull();
    change(el, '[data-quiz-scope]', 'submitted');
    expect(el.querySelector('[data-quiz-filter]').value).toBe('all');
    expect(group(el)).toEqual([0, 3, 4, 5]);
    click(el, '[data-quiz-review="1"]');
    click(el, '[data-quiz-review="0"]');
    click(el, '[data-quiz-clear]');
    expect(group(el)).toEqual([]);
    click(el, '[data-quiz-undo-group]');
    expect(group(el)).toEqual([0, 3, 4, 5]);
    click(el, '[data-quiz-checked]');
    click(el, '[data-quiz-plan-directions]');
    expect(send).toHaveBeenCalledOnce();
    const payload = send.mock.calls[0][0];
    expect(Object.keys(payload)).toEqual(['title', 'body']);
    expect(JSON.stringify(payload)).not.toMatch(/Private reasoning|Same nickname|stable-learner|Decimals|Fractions|0\.25|1\/2|incorrect|missed/i);
    click(el, '[data-quiz-review="0"]');
    expect(el.querySelector('[data-quiz-evidence]').textContent).not.toMatch(/Same nickname|Private reasoning/);
  });

  it('locks observed groups, then lets a teacher focus a new check on the prior group still needing an independent explanation', () => {
    const data = sample(), el = mount(data);
    click(el, '[data-quiz-review="0"]');
    change(el, '[data-quiz-outcome="0"]', 'independent');
    change(el, '[data-quiz-outcome="1"]', 'cue');
    expect(el.querySelector('[data-quiz-apply]')).toBeNull();
    expect(el.querySelector('[data-quiz-add]')).toBeNull();
    change(el, '[data-quiz-filter]', 'check');
    expect(el.querySelector('[data-quiz-member="0"]').disabled).toBe(true);
    click(el, '[data-quiz-next-check]');
    change(el, '[data-quiz-filter]', 'followUp');
    expect(shown(el)).toEqual([1, 2]);
    expect(el.querySelector('[data-quiz-person="1"]').textContent).toContain('Previous check · Explained with a cue');
    expect(el.querySelector('[data-quiz-person="2"]').textContent).toContain('Previous check · Not checked');
    expect(group(el)).toEqual([0, 1, 2]);
    click(el, '[data-quiz-apply]');
    expect(group(el)).toEqual([1, 2]);
    change(el, '[data-quiz-outcome="1"]', 'independent');
    expect(el.querySelector('[data-quiz-outcome-summary]').textContent).toContain('1 explained independently this time and 0 did so on the previous check');
  });
});

describe('Teacher Dashboard question review and lesson handoff', () => {
  it('visibly distinguishes two quizzes bearing the same title and question', () => {
    const data = file(0, ['a', 'b'].map(id => ({ ...quiz(id, [fraction]), title: 'Weekly check' })), {
      a: attempt(fraction, 1), b: attempt(fraction, 1)
    });
    const el = mount([data]);
    const labels = [...el.querySelectorAll('[data-quiz-review]')].map(node => node.getAttribute('aria-label'));
    expect(labels).toHaveLength(2);
    expect(labels[0]).toContain('Weekly check · Quiz 1');
    expect(labels[1]).toContain('Weekly check · Quiz 2');
  });

  it('shows the exact choices and denominators, discloses the group privately and lets the teacher adjust it', () => {
    const el = mount(sample());
    const section = el.querySelector('[data-quiz-evidence]');
    expect(section.textContent).toContain('5 incorrect attempts across 3 distinct learners');
    expect(section.textContent).not.toContain('Reader 0');
    expect(section.textContent).toContain('3/10 scored attempts incorrect');
    expect(section.textContent).toContain('2/2 scored attempts incorrect');
    expect(section.textContent).toContain('B. 1/2');
    expect(section.textContent).toContain('A. 0.75');
    click(el, '[data-quiz-review="0"]');
    expect(section.querySelectorAll('[data-quiz-member]:checked')).toHaveLength(3);
    expect(section.textContent).toContain('Also missed · Decimals');
    click(el, '[data-quiz-member="1"]');
    click(el, '[data-quiz-member="5"]');
    click(el, '[data-quiz-review="1"]');
    expect(section.querySelectorAll('[data-quiz-member]:checked')).toHaveLength(2);
    expect(section.querySelector('[data-quiz-retry-question]').value).toContain('0.58');
    click(el, '[data-quiz-review="0"]');
    expect(section.querySelector('[data-quiz-member="1"]').checked).toBe(false);
    expect(section.querySelector('[data-quiz-member="5"]').checked).toBe(true);
    click(el, '[data-quiz-review="0"]');
    expect(section.querySelector('[data-quiz-private]')).toBeNull();
  });

  it('uses only the confirmed assignment audience and invalidates a rate on membership changes', () => {
    const el = mount(sample());
    click(el, '[data-quiz-review="1"]');
    const coverage = el.querySelector('[data-quiz-coverage]');
    expect(coverage.textContent).toContain('No submission rate');
    for (const id of [0, 1, 4]) click(el, '[data-quiz-assigned="' + id + '"]');
    expect(coverage.textContent).not.toContain('%');
    click(el, '[data-quiz-confirm-audience]');
    expect(coverage.textContent).toContain('2/3 submitted with this item version (67%)');
    click(el, '[data-quiz-assigned="1"]');
    expect(coverage.textContent).not.toContain('%');
    expect(el.querySelectorAll('[data-quiz-member]:checked')).toHaveLength(2);
  });

  it('sends only reviewed directions, keeps outcomes with the original question, and retains the plan on return', () => {
    const data = sample(), plan = vi.fn(), el = mount(data, plan);
    click(el, '[data-quiz-review="0"]');
    const student = el.querySelector('[data-quiz-student-prompt]');
    expect(student.textContent).toContain('2/3 or 3/5');
    expect(student.textContent).toContain('equal-size wholes');
    expect(student.textContent).toContain('on paper');
    expect(el.querySelector('[data-quiz-plan-directions]').disabled).toBe(true);
    click(el, '[data-quiz-checked]');
    change(el, '[data-quiz-retry-question]', 'Compare 2/3 and 3/5 on equal strips. Why?');
    expect(el.querySelector('[data-quiz-plan-directions]').disabled).toBe(true);
    change(el, '[data-quiz-observation]', 'Reader 1 scored 20%. Private marker.');
    click(el, '[data-quiz-checked]');
    click(el, '[data-quiz-plan-directions]');
    expect(plan).toHaveBeenCalledTimes(1);
    const payload = plan.mock.calls[0][0];
    expect(Object.keys(payload)).toEqual(['title', 'body']);
    expect(payload.body).toContain('Compare 2/3 and 3/5 on equal strips. Why?');
    expect(JSON.stringify(payload)).not.toMatch(/Reader|20%|marker|member|student-file|upload-|Fractions/);
    change(el, '[data-quiz-outcome="0"]', 'independent');
    change(el, '[data-quiz-outcome="1"]', 'cue');
    expect(el.querySelector('[data-quiz-outcome-summary]').textContent).toContain('1 explained independently, 1 used a cue');
    expect(el.querySelector('[data-quiz-member="0"]').disabled).toBe(true);
    mounts.pop()();
    const returned = mount(data);
    click(returned, '[data-quiz-review="0"]');
    expect(returned.querySelector('[data-quiz-outcome="0"]').value).toBe('independent');
    expect(returned.querySelector('[data-quiz-observation]').value).toContain('Private marker');
    click(returned, '[data-quiz-next-check]');
    // The generator skips its 3/8 vs 1/2 pair because 1/2 is on the original item.
    expect(returned.querySelector('[data-quiz-retry-question]').value).toContain('4/5 or 5/7');
    expect(returned.querySelector('[data-quiz-outcome="0"]').value).toBe('pending');
    expect(returned.querySelector('[data-quiz-private]').textContent).toContain('Private marker');
    expect(returned.querySelector('[data-quiz-student-prompt]').textContent).not.toContain('Private marker');
    change(returned, '[data-quiz-outcome="0"]', 'independent');
    change(returned, '[data-quiz-outcome="1"]', 'independent');
    expect(returned.querySelector('[data-quiz-outcome-summary]').textContent).toContain('2 explained independently this time and 1 did so on the previous check');
    mounts.pop()();
    const different = mount(sample());
    click(different, '[data-quiz-review="0"]');
    expect(different.querySelector('[data-quiz-observation]').value).toBe('');
    expect(different.querySelector('[data-quiz-private]').textContent).not.toContain('Private marker');
  });

  it('blocks copied learner labels and personal scores but accepts a math percentage', () => {
    const send = vi.fn(), el = mount(sample(), send);
    click(el, '[data-quiz-review="0"]');
    for (const text of ['Help READER 2 choose a fraction.', 'You scored 20% on this.']) {
      change(el, '[data-quiz-retry-question]', text);
      expect(el.querySelector('[data-quiz-checked]').disabled).toBe(true);
      expect(el.querySelector('[data-quiz-student-prompt]')).toBeNull();
      click(el, '[data-quiz-plan-directions]');
      expect(send).not.toHaveBeenCalled();
    }
    change(el, '[data-quiz-retry-question]', 'Is 20% greater than one quarter?');
    click(el, '[data-quiz-checked]');
    click(el, '[data-quiz-plan-directions]');
    expect(send.mock.calls[0][0].body).toContain('Is 20% greater');
  });

  it('keeps unmatched choices and incomplete versions out of the group planner', () => {
    const el = mount([one(0, decimal, attempt(fraction, 1, 'assessmentSubmitted', { question: 'Original question', response: 'Old 1/2' }))]);
    click(el, '[data-quiz-review="0"]');
    const section = el.querySelector('[data-quiz-evidence]');
    expect(section.textContent).toContain('Different version');
    expect(section.textContent).toContain('Original question');
    expect(section.textContent).toContain('Old 1/2');
    expect(section.textContent).not.toContain('0.75');
    expect(section.querySelector('[data-quiz-retry-question]')).toBeNull();
    expect(section.querySelector('[data-quiz-member]')).toBeNull();
  });

  it('does not carry a mismatched unsigned response into the student portfolio score', () => {
    const data = one(0, decimal, attempt(decimal, 1, 'assessmentSubmitted', { questionSignature: '', question: 'Earlier question', response: 'Earlier answer' }));
    const html = window.AlloModules.TeacherAdventureWritingInternals.buildStudentMasterPortfolioHtml(data, {});
    expect(html).not.toContain('Score 0%');
    expect(html).not.toContain('>0%</div><div class="stat-lbl">Quiz Avg');
  });

  it('retains long prompts beyond the top five and never passes source text to the student prompt', () => {
    const questions = Array.from({ length: 8 }, (_, i) => ({ ...fraction, question: 'Teacher-only context '.repeat(14) + ' marker ' + i }));
    const el = mount([file(1, [quiz('Many', questions)], { Many: { assessmentSubmitted: { items: questions.map(q => response(q, 1)) } } })]);
    expect(el.querySelectorAll('[data-quiz-item]')).toHaveLength(5);
    click(el, '[data-quiz-more]');
    expect(el.querySelectorAll('[data-quiz-item]')).toHaveLength(8);
    expect(el.querySelector('[data-quiz-item="7"]').textContent).toContain('marker 7');
    click(el, '[data-quiz-review="7"]');
    expect(el.querySelector('[data-quiz-student-prompt]').textContent).not.toContain('Teacher-only');
  });

  it.each([true, false])('keeps repeat uploads separate in file totals, group counts and the two reports (complete IDs %s)', async complete => {
    const first = retry('a', 1, 1, stamp(1)), later = retry('a', 2, 0, stamp(2));
    const files = [first, later, retry('b', 3, 1, stamp(3)), retry('c', 4, 1, stamp(2))];
    if (!complete) {
      files[2].studentFileId = 'short';
      delete files[3].studentFileId;
    }
    const el = mount(files);
    const header = el.querySelector('#teacher-dashboard-tab-students').textContent;
    expect(header).not.toContain('(4)');
    if (complete) expect(header).toContain('(3)');
    else expect(header).not.toContain('(');
    const overview = el.querySelector('[data-dashboard-identity-summary]');
    const summary = overview.querySelector('p').textContent;
    expect(summary).toContain('Uploaded files · 4');
    expect(summary).toContain('Learners by file ID · ' + (complete ? '3' : '1'));
    expect(overview.textContent).toContain('Repeated uploads');
    const quiz = el.querySelector('[data-quiz-evidence]').textContent;
    expect(quiz).toContain('3/4 scored attempts incorrect');
    if (complete) {
      expect(quiz).toContain('3 distinct learners');
    } else {
      expect(summary).toContain('Files without a usable learner ID · 2');
      expect(quiz).toContain('Learner total unknown');
      expect(quiz).not.toContain('distinct learners');
    }
    let pdf;
    window.jspdf = { jsPDF: class { html(node, { callback }) { pdf = node.cloneNode(true); callback(this); } save() {} } };
    for (const key of ['dashboard_export_pdf_btn','dashboard_export_research_btn']) {
      pdf = null;
      await act(async () => el.querySelector('[data-help-key="' + key + '"]').click());
      expect(pdf).toBeNull();
      await act(async () => el.querySelector('[data-report-pdf]').click());
      click(el, '[data-report-close]');
      expect(pdf?.textContent).toContain(summary);
      expect(pdf.textContent).not.toMatch(/N = 4 students|stable-learner-|upload-[1234]/);
    }
    click(el, '#teacher-dashboard-tab-students');
    const stats = el.querySelector('[data-dashboard-file-counts]').textContent;
    expect(stats).toContain('Learners by file ID · ' + (complete ? '3' : '1'));
    if (!complete) expect(stats).toContain('Files without a usable learner ID · 2');
  });

  it('updates the visible score scope and passes only escaped, aggregated item evidence to the teacher PDF', async () => {
    const title = '<img data-unsafe="true" src="bad">Fractions';
    const item = { ...fraction, options: ['3/4', '<svg data-unsafe="true">1/2'] };
    const data = [
      file(1, [quiz(title, [item])], { [title]: attempt(item, 1) }),
      file(2, [quiz(title, [item])], { [title]: attempt(item, 0, 'assessmentDraft') })
    ];
    const el = mount(data);
    expect(el.querySelector('[data-quiz-counts]').textContent).toContain('1/2');
    change(el, '[data-quiz-scope]', 'submitted');
    expect(el.querySelector('[data-quiz-counts]').textContent).toContain('1/1');
    click(el, '[data-quiz-review="0"]');
    change(el, '[data-quiz-observation]', 'Hidden team note.');
    let pdf;
    window.jspdf = { jsPDF: class { html(node, { callback }) { pdf = node.cloneNode(true); callback(this); } save() {} } };
    await act(async () => el.querySelector('[data-help-key="dashboard_export_pdf_btn"]').click());
    await act(async () => el.querySelector('[data-report-pdf]').click());
    expect(pdf.textContent).toContain('Submitted quizzes only');
    expect(pdf.textContent).toContain('1/1 scored attempts incorrect');
    expect(pdf.querySelector('[data-unsafe]')).toBeNull();
    expect(pdf.textContent).not.toContain('Hidden team note.');
  });
});

describe('printable staff reports in the local Dashboard', () => {
  const research = '[data-help-key="dashboard_export_research_btn"]';
  const analytics = '[data-help-key="dashboard_export_pdf_btn"]';
  const close = '[data-report-close]';
  const include = '[data-report-private]';
  const roster = '[data-testid="teacher-roster-search"]';
  const content = el => el.querySelector('[data-report-preview] iframe').getAttribute('srcdoc');
  const page = el => new DOMParser().parseFromString(content(el), 'text/html');
  const notebook = (n, text = 'I used two rods') => file(n, [{ type:'note-taking', id:'book', data:{ text } }], {});
  const showRoster = el => click(el, '#teacher-dashboard-tab-students');

  it('uses the same local preview without jsPDF and never auto-downloads or marks a cancelled print as saved', () => {
    const el = mount(sample());
    const anchor = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    click(el, analytics);
    const dialog = el.querySelector('[role="dialog"][data-report-preview="analytics"]');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.querySelector('[data-report-pdf]')).toBeNull();
    expect(dialog.querySelector('[data-report-html]').disabled).toBe(false);
    expect(dialog.querySelector('[data-report-print]').textContent).toContain('Print or save as PDF');
    const frame = dialog.querySelector('iframe');
    expect(frame.getAttribute('sandbox')).toBe('allow-same-origin allow-modals');
    expect(frame.getAttribute('referrerpolicy')).toBe('no-referrer');
    const doc = page(el);
    expect(doc.querySelector('meta[http-equiv]').content).toContain("default-src 'none'");
    expect(doc.querySelector('meta[http-equiv]').content).toContain("form-action 'none'");
    expect(doc.querySelector('main').textContent).toContain('3/10 scored attempts incorrect');
    expect(doc.querySelector('main').textContent).toContain('Needs a check · 3');
    expect(content(el)).not.toMatch(/Reader \d|student-file-|upload-|<script/i);
    click(el, close);
    expect(el.querySelector('[data-report-preview]')).toBeNull();
    expect(anchor).not.toHaveBeenCalled();
    expect(print).not.toHaveBeenCalled();
  });

  it('excludes individual rows entirely by default and honors search when the teacher includes an appendix', () => {
    const el = mount(sample());
    showRoster(el);
    change(el, roster, 'Reader 5');
    click(el, research);
    const first = content(el);
    expect(first).not.toMatch(/Reader \d|class="appendix"|student-file-/);
    expect(first).toContain('Uploaded files · 10');
    click(el, include);
    expect(page(el).querySelectorAll('section.record, div.record')).toHaveLength(1);
    expect(page(el).body.textContent).toContain('File 1 · Reader 5');
    expect(page(el).body.textContent).not.toMatch(/Reader [0-46-9]|student-file-/);
    click(el, include);
    expect(content(el)).toBe(first);
    click(el, include);
    click(el, close);
    click(el, research);
    expect(el.querySelector(include).checked).toBe(false);
    expect(content(el)).not.toContain('Reader 5');
    click(el, close);
    change(el, roster, 'None match this name');
    click(el, research);
    expect(el.querySelector(include)).toBeNull();
    expect(el.querySelector('[data-report-preview]').textContent).toContain('No files match');
    expect(content(el)).not.toMatch(/Reader \d/);
  });


  it('labels measurement denominators as files and distinguishes an absent Adventure level from measured zero', () => {
    const surveys = [{ construct: 'usefulness', score: 4 }];
    const el = mount([
      file(1, [], {}, { sessionCounter: 0, surveyResponses: surveys, probeHistory: { learner: [{ wcpm: 0 }] } }),
      file(2, [], {}, { sessionCounter: 4, surveyResponses: surveys, studentFileId: 'student-file-1', probeHistory: { learner: [] } })
    ]);
    expect(el.textContent).toContain('No saved Adventure levels in these files.');
    const stat = label => [...el.querySelectorAll('div')].find(n => n.textContent === label)?.previousElementSibling?.textContent;
    expect(stat('Average sessions per file with a recorded count')).toBe('2.0');
    expect(stat('Files with probes')).toBe('1');
    expect(stat('Files with survey responses')).toBe('2');
    click(el, analytics);
    const rows = page(el).querySelectorAll('.summary');
    expect(rows[0].lastElementChild.lastElementChild.textContent).toBe('—');
    click(el, close);
    click(el, research);
    expect(page(el).body.textContent).toContain('Average sessions per file with a recorded count');
    expect(page(el).body.textContent).toContain('Fluency and accuracy measures');
    expect(page(el).body.textContent).toContain('Uploaded files · 2 / Learners by file ID · 1');
  });

  it('removes the previous document and every save action if the roster changes', () => {
    const el = mount(sample());
    showRoster(el);
    click(el, research);
    click(el, include);
    expect(content(el)).toContain('Reader 1');
    change(el, roster, 'Reader 2');
    const dialog = el.querySelector('[data-report-preview]');
    expect(dialog.querySelector('[role="alert"]').textContent).toContain('changed');
    expect(dialog.querySelector('iframe, [data-report-html], [data-report-print], [data-report-pdf]')).toBeNull();
    click(el, close);
    click(el, research);
    expect(el.querySelector(include).checked).toBe(false);
  });

  it('keeps the preview available if the optional PDF renderer fails and cleans up the temporary output', async () => {
    let node;
    window.jspdf = { jsPDF: class { html(n) { node = n; throw new Error('Private file text'); } } };
    const el = mount(sample());
    click(el, analytics);
    await act(async () => el.querySelector('[data-report-pdf]').click());
    expect(node.isConnected).toBe(false);
    expect(el.querySelector('[data-report-preview] [role="alert"]').textContent).toContain('Print or save as PDF');
    expect(el.textContent).not.toContain('Private file text');
    expect(el.querySelector('[data-report-html]').disabled).toBe(false);
    expect(content(el)).toContain('3/10');
  });

  it('does not save late PDF callbacks after the teacher closes the preview', async () => {
    let release;
    const save = vi.fn();
    window.jspdf = { jsPDF: class { html(node, { callback }) { return new Promise(resolve => { release = () => { callback({ save }); resolve(); }; }); } } };
    const el = mount(sample());
    click(el, research);
    click(el, include);
    click(el, '[data-report-pdf]');
    expect(el.querySelector(include).disabled).toBe(true);
    click(el, close);
    await act(async () => { release(); });
    expect(save).not.toHaveBeenCalled();
  });

  it('removes private comments including their counts until requested and blocks active notebook markup', () => {
    const key = 'allo_teacher_comments';
    const original = localStorage.getItem(key);
    localStorage.setItem(key, JSON.stringify([['sf:student-file-9:book', [{ text: 'Private 99', timestamp: 1770300000000 }]]]));
    try {
      const el = mount([notebook(9)], undefined, {
        generateResourceHTML: () => '<section>Rods <strong>match</strong><img src="https://example.invalid/pixel"><a href="https://example.invalid">test</a><script>danger()</script><iframe srcdoc="bad"></iframe><div style="background:url(https://example.invalid)">two</div><input value="unwanted"></section>'
      });
      showRoster(el);
      click(el, '[data-report-trigger="notebook"]');
      expect(page(el).body.textContent).toContain('Rods match');
      expect(content(el)).not.toMatch(/Private 99|Teacher comments|<script|<iframe|<input|onerror|example\.invalid/i);
      click(el, include);
      expect(content(el)).toContain('Private 99');
      expect(content(el)).toContain('Staff copy');
      click(el, include);
      expect(content(el)).not.toMatch(/Private 99|Teacher comments|Staff copy/);
    } finally {
      if (original == null) localStorage.removeItem(key);
      else localStorage.setItem(key, original);
    }
  });

  it('keeps staff-only notices and generation errors out of feedback for learners', async () => {
    const callGemini = vi.fn().mockResolvedValueOnce('Your model showed equal parts.').mockRejectedValueOnce(new Error('Unable to generate'));
    const onSafetyFlag = vi.fn();
    const el = mount([notebook(1), notebook(2, 'I want to hurt myself'), notebook(3)], undefined, { callGemini, onSafetyFlag });
    showRoster(el);
    await act(async () => { el.querySelector('[data-report-trigger="feedback"]').click(); });
    expect(callGemini).toHaveBeenCalledTimes(2);
    expect(onSafetyFlag).toHaveBeenCalled();
    expect(el.querySelector('[data-report-preview]').textContent).toContain('without printable feedback (2)');
    expect(el.querySelector('[data-omitted-files]').textContent).toContain('Reader 2');
    expect(el.querySelector('[data-omitted-files]').textContent).toContain('Reader 3');
    expect(content(el)).toContain('Your model showed equal parts.');
    expect(content(el)).not.toMatch(/Reader [23]|hurt myself|could not generate|Unable to generate|safety|crisis|988/i);
    expect(page(el).querySelectorAll('.slip')).toHaveLength(1);
  });

  it('stops an in-flight batch when the teacher changes the filtered list', async () => {
    let release;
    const callGemini = vi.fn(() => new Promise(resolve => { release = resolve; }));
    const el = mount([notebook(1), notebook(2)], undefined, { callGemini });
    showRoster(el);
    click(el, '[data-report-trigger="feedback"]');
    change(el, roster, 'Reader 2');
    await act(async () => { release('Old note'); });
    expect(el.querySelector('[data-report-preview]')).toBeNull();
    expect(callGemini).toHaveBeenCalledTimes(1);
  });
});
