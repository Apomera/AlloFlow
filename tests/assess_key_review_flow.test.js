import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(resolve('package.json'));
const React = require('./desktop/web-app/node_modules/react');
const { createRoot } = require('./desktop/web-app/node_modules/react-dom/client');
const { act } = React;
const t = key => key;
const clone = value => JSON.parse(JSON.stringify(value));
const originalText = 'Compare the orbital distances in the table.';
const checkText = 'Mercury is the innermost planet. Venus is second.';
const disputed = '[[KEY:DISPUTED:1]]\n' + checkText;
const reviewSelector = '[data-quiz-change-review="1"]';
const editorSelector = '[data-quiz-reviewed-explanation]';
const suggestedSelector = '[data-quiz-use-suggested-key]';
const undoSelector = '[data-quiz-undo-change]';
const node = selector => document.querySelector(selector);
let QuizView, createHandlers, root, host;

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t });
  window.__alloT = t;
  window.AlloIcons = {};
  window.AlloModules = window.AlloModules || {};
  new Function('window', readFileSync(process.env.FIX0927_QUIZ_MODULE || 'view_quiz_module.js', 'utf8'))(window);
  new Function('window', readFileSync(process.env.FIX0927_HOST_MODULE || 'host_handlers_module.js', 'utf8'))(window);
  QuizView = window.AlloModules.QuizView;
  createHandlers = window.AlloModules.createHostHandlers;
});

afterEach(async () => {
  if (root) await act(async () => { root.unmount(); });
  host?.remove();
  host = root = null;
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

function planetQuiz(withExplanation) {
  const target = {
    id: 'near', type: 'mcq', question: 'Which planet is closest to the Sun?',
    options: ['Mercury', 'Venus', 'Earth', 'Mars'], correctAnswer: 'Venus', correctIndex: 1,
    answer: 'Venus', correct: 1, conceptLabel: 'planet orbits', factCheck: disputed,
    optionFeedback: ['Shortest orbit.', 'Second orbit.', 'Third orbit.', 'Fourth orbit.'],
    ...(withExplanation ? { explanation: originalText } : {}),
  };
  target.keyCheck = QuizView.keyQuality.readFactCheck(disputed, target);
  const first = {
    id: 'home', type: 'mcq', question: 'Which planet is home to humans?',
    options: ['Mars', 'Mercury', 'Earth', 'Saturn'], correctAnswer: 'Earth', correctIndex: 2,
    explanation: 'Our home planet is Earth.', factCheck: '[[KEY:CONFIRMED]]\nEarth is home to humans.',
  };
  const last = {
    id: 'red', type: 'mcq', question: 'Which is the red planet?',
    options: ['Venus', 'Earth', 'Mercury', 'Mars'], correctAnswer: 'Mars', correctIndex: 3,
    explanation: 'Iron oxides give Mars its color.', optionFeedback: ['A', 'B', 'C', 'D'],
  };
  return {
    id: 'planets', type: 'quiz', _artifactInstanceId: 'planets-original', title: 'Planets',
    data: { questions: [first, target, last], requestedItemTypeMix: { mcq: 3 },
      actualItemTypeMix: { mcq: 3 }, itemCountMismatch: false, deliverySettings: { feedbackTiming: 'after-submit' } },
  };
}

// Exercise the actual module pair using independent React state for the open
// resource and its saved copy. Observe only values React has committed.
async function mount({ teacher = true, legacy = false, withExplanation = true, legacyNote, bareEditor = false, callGemini, recheck = false } = {}) {
  const initial = planetQuiz(withExplanation);
  if (legacyNote) initial.data.questions[1][legacyNote] = originalText;
  if (bareEditor) {
    for (const field of ['factCheck', 'keyCheck', 'optionFeedback', 'explanation']) delete initial.data.questions[1][field];
  }
  const saved = clone(initial);
  const original = clone(initial);
  const observed = {};
  const writes = vi.fn();
  let handlers;
  const action = vi.fn((...args) => {
    if (legacy && args[1] === 'preview-change') return Promise.resolve(undefined);
    return handlers.handleQuizQuestionAction(...args);
  });
  const manual = vi.fn((...args) => handlers.handleQuizChange(...args));
  const props = {
    t, callGemini, isTeacherMode: teacher, isParentMode: false, isIndependentMode: false,
    studentProjectSettings: {}, activeSessionCode: null, sessionData: {}, isPresentationMode: false,
    isReviewGame: false, isEditingQuiz: bareEditor, escapeRoomState: { isActive: false },
    presentationState: {}, reviewGameState: {}, isFactChecking: {}, showQuizAnswers: false,
    leveledTextLanguage: 'English', formatInlineText: v => v, renderFormattedText: v => v,
    getReviewCategories: () => [], getRows: () => 1, playSound: vi.fn(), addToast: vi.fn(),
    handleToggleIsPresentationMode: vi.fn(), handleToggleIsReviewGame: vi.fn(),
    handleToggleIsEditingQuiz: vi.fn(), handleToggleShowQuizAnswers: vi.fn(),
    handlePresentationOptionClick: vi.fn(), togglePresentationAnswer: vi.fn(),
    togglePresentationExplanation: vi.fn(), resetPresentation: vi.fn(), handleFactCheck: vi.fn(),
    handleQuizChange: manual, handleQuizQuestionAction: action,
    ErrorBoundary: ({ children }) => children, TeacherLiveQuizControls: () => null,
    ConfettiExplosion: () => null, Stamp: ({ label }) => React.createElement('span', { 'data-stamp': label }),
  };
  function Harness() {
    const [current, setCurrent] = React.useState(initial);
    const [showKey, setShowKey] = React.useState(false);
    const [history, setHistory] = React.useState([saved]);
    observed.edit = (index, patch, instance) => {
      const update = item => ({
        ...item, _artifactInstanceId: instance || item._artifactInstanceId,
        data: { ...item.data, questions: item.data.questions.map((q, i) => i === index ? { ...q, ...patch } : q) }
      });
      setCurrent(update);
      setHistory(items => items.map(update));
    };
    handlers = createHandlers({
      t, isTeacherMode: teacher, generatedContent: current, history,
      callGemini, translationTargetChoices: () => [], resolveTranslationPolicy: () => ({ enabled: false }),
      setIsFactChecking: vi.fn(), addToast: props.addToast, warnLog: (_message, cause) => { throw cause; },
      setGeneratedContent: update => { writes('current'); setCurrent(update); },
      setHistory: update => { writes('history'); setHistory(update); },
    });
    React.useLayoutEffect(() => {
      observed.current = current;
      observed.saved = history[0];
    }, [current, history]);
    return React.createElement(QuizView, { ...props, generatedContent: current, history,
      showQuizAnswers: showKey, handleToggleShowQuizAnswers: () => setShowKey(v => !v),
      handleFactCheck: recheck ? handlers.handleFactCheck : props.handleFactCheck });
  }
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(async () => { root.render(React.createElement(Harness)); });
  return { action, manual, writes, original, initial, saved, observed, props, edit: (...args) => observed.edit(...args) };
}

async function click(selector) {
  const button = node(selector);
  expect(button, selector).toBeTruthy();
  expect(button.disabled).toBe(false);
  await act(async () => { button.click(); });
}
async function editExplanation(text) {
  const editor = node(editorSelector);
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(editor), 'value').set;
  await act(async () => {
    setter.call(editor, text);
    editor.dispatchEvent(new Event('input', { bubbles: true }));
  });
  expect(node(editorSelector).value).toBe(text);
}
function expectUntouched(h) {
  expect(h.writes).not.toHaveBeenCalled();
  expect(h.manual).not.toHaveBeenCalled();
  expect(h.observed.current).toEqual(h.original);
  expect(h.observed.saved).toEqual(h.original);
}
function expectOnlyTargetChanged(h, explanation) {
  const expected = clone(h.original);
  const optionFeedback = h.original.data.questions[1].optionFeedback ?? [];
  Object.assign(expected.data.questions[1], {
    correctAnswer: 'Mercury', correctIndex: 0, answer: 'Mercury', correct: 0,
    explanation, optionFeedback, factCheck: null, keyCheck: null,
    ...(explanation !== originalText ? { reviewedExplanationField: 'explanation' } : {}),
  });
  for (const current of [h.observed.current, h.observed.saved]) {
    expect(current).toEqual(expected);
    expect(current.data.questions[1].optionFeedback).toEqual(optionFeedback);
  }
  for (const index of [0, 2]) {
    expect(h.observed.current.data.questions[index]).toBe(h.initial.data.questions[index]);
    expect(h.observed.saved.data.questions[index]).toBe(h.saved.data.questions[index]);
  }
  expect(h.initial).toEqual(h.original);
  expect(h.saved).toEqual(h.original);
  expect(h.manual).not.toHaveBeenCalled();
}
async function openSuggestion(h) {
  expect(node(suggestedSelector)?.textContent.trim()).toBe('Use suggested key');
  await click(suggestedSelector);
  expect(h.action.mock.calls[0]).toMatchObject([
    1, 'preview-change', { action: 'patch', value: { correctAnswer: 'Mercury' } },
    { previewOnly: true, questionIndex: 1, resourceId: h.initial.id, questionSignature: JSON.stringify(h.original.data.questions[1]) },
  ]);
  expect(h.action.mock.calls.every(args => args[1] === 'preview-change')).toBe(true);
  expectUntouched(h);
}

describe('Assess review of one disputed answer key', () => {
  it('keeps a focused explanation in the review pane through edits and reflow without moving other focus', async () => {
    const observers = [];
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback) {
        this.update = callback;
        this.nodes = [];
        observers.push(this);
      }
      observe(el) { this.nodes.push(el); }
      unobserve(el) { this.nodes = this.nodes.filter(node => node !== el); }
      disconnect() { this.nodes = []; }
    });
    try {
      const h = await mount();
      await openSuggestion(h);
      const field = node(editorSelector);
      const pane = field.closest('[data-review-scroll]');
      let offset = 410;
      vi.spyOn(pane, 'getBoundingClientRect').mockReturnValue({ top: 80, bottom: 350, height: 270 });
      vi.spyOn(field, 'getBoundingClientRect').mockImplementation(() => ({
        top: offset - pane.scrollTop, bottom: offset + 82 - pane.scrollTop, height: 82
      }));
      field.focus();
      const draft = 'An explanation with a longer comparison above it.';
      await editExplanation(draft);
      expect(field.getBoundingClientRect().bottom).toBeLessThanOrEqual(350);
      const observer = observers.find(item => item.nodes.includes(pane));
      expect(observer).toBeTruthy();
      field.setSelectionRange(3, 9);
      // Text spacing can wrap the comparison without resizing the pane
      // or the textarea. Only the elements that changed size get a callback.
      const pair = pane.querySelector('[data-quiz-change-item]');
      expect(pair).toBeTruthy();
      offset = 930;
      for (const entry of observers) {
        if (entry.nodes.includes(pair)) entry.update([{ target: pair }]);
      }
      expect(field.getBoundingClientRect().bottom).toBeLessThanOrEqual(350);
      expect(field.getBoundingClientRect().top).toBeGreaterThanOrEqual(80);
      offset = 250;
      observer.update([]);
      expect(field.getBoundingClientRect().top).toBeGreaterThanOrEqual(80);
      expect(document.activeElement).toBe(field);
      expect([field.selectionStart, field.selectionEnd, field.value]).toEqual([3, 9, draft]);
      const save = node('[data-quiz-save-changes]');
      save.focus();
      const prior = pane.scrollTop;
      offset = 1400;
      observer.update([]);
      expect(pane.scrollTop).toBe(prior);
      expect(document.activeElement).toBe(save);
      await click('[data-quiz-keep-original]');
      expect(observer.nodes).toHaveLength(0);
      expectUntouched(h);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('keeps the editor and draft in place if shared highlighting arrives after the comparison opens', async () => {
    const original = window.AlloModules.TextChangeReview;
    const oldEnsure = window.__alloEnsureLazyModule;
    let resolveLoad;
    delete window.AlloModules.TextChangeReview;
    const ensure = window.__alloEnsureLazyModule = vi.fn(() => new Promise(resolve => { resolveLoad = resolve; }));
    try {
      const h = await mount();
      expect(ensure).not.toHaveBeenCalledWith('MiscPanels', '__alloLazyMiscPanels', 'TextChangeReview');
      await openSuggestion(h);
      expect(ensure).toHaveBeenCalledWith('MiscPanels', '__alloLazyMiscPanels', 'TextChangeReview');
      const field = node(editorSelector);
      await editExplanation('Keep my note while loading.');
      field.focus();
      await act(async () => {
        const Compare = window.AlloModules.TextChangeReview = () => React.createElement('span', { 'data-highlight-ready': '' });
        Compare.Dialog = ({ children }) => React.createElement('div', { 'data-late-dialog': '' }, children);
        resolveLoad(Compare);
      });
      expect(node('[data-highlight-ready]')).toBeTruthy();
      expect(node('[data-late-dialog]')).toBeNull();
      expect(node(editorSelector)).toBe(field);
      expect(document.activeElement).toBe(field);
      expect(field.value).toBe('Keep my note while loading.');
      await click('[data-quiz-keep-original]');
      expectUntouched(h);
    } finally {
      if (original === undefined) delete window.AlloModules.TextChangeReview;
      else window.AlloModules.TextChangeReview = original;
      if (oldEnsure === undefined) delete window.__alloEnsureLazyModule;
      else window.__alloEnsureLazyModule = oldEnsure;
    }
  });

  it('preserves the undo for this teacher across preview and hides it from students', async () => {
    const h = await mount();
    await openSuggestion(h);
    const feedback = node('[data-quiz-retained-feedback]');
    expect(feedback.textContent).toContain('Shortest orbit.');
    await click('[data-quiz-save-changes]');
    expect(node(undoSelector)).toBeTruthy();
    await click('[data-quiz-answer-key-toggle]');
    expect(node('[data-quiz-key-explanation="1"]').textContent).toContain(originalText);
    const settings = '[data-assessment-settings-toggle]';
    if (node(settings)?.getAttribute('aria-expanded') === 'false') await click(settings);
    await click('[data-assessment-settings-drawer] [data-assessment-preview-toggle]');
    expect(node(undoSelector)).toBeNull();
    expect(node('[data-quiz-change-history]')).toBeNull();
    expect(node('[data-quiz-key-explanation]')).toBeNull();
    expect(host.textContent).not.toContain(originalText);
    await click('[data-assessment-preview-controls] [data-assessment-preview-toggle]');
    await click(undoSelector);
    expect(h.observed.current).toEqual(h.original);
    expect(h.observed.saved).toEqual(h.original);
  });

  it.each(['rationale', 'answerExplanation'])('edits the older %s field and restores it exactly', async field => {
    const h = await mount({ withExplanation: false, legacyNote: field });
    await openSuggestion(h);
    expect(node(editorSelector).value).toBe(originalText);
    await editExplanation('Updated orbit guidance.');
    await click('[data-quiz-save-changes]');
    for (const item of [h.observed.current, h.observed.saved]) {
      expect(item.data.questions[1][field]).toBe('Updated orbit guidance.');
      expect(item.data.questions[1]).not.toHaveProperty('explanation');
    }
    await click(undoSelector);
    expect(h.observed.current).toEqual(h.original);
    expect(h.observed.saved).toEqual(h.original);
  });

  it.each(['explanation', 'rationale', 'answerExplanation'])('keeps the reviewed %s when a teacher lesson file is reopened', async field => {
    const envelope = require('./lesson_file_envelope_module.js');
    const h = await mount({ withExplanation: false, legacyNote: field });
    await openSuggestion(h);
    const note = 'Mercury orbits closer than Venus.  Compare the distances.\nعطارد أقرب إلى الشمس من الزهرة.';
    await editExplanation(note);
    await click('[data-quiz-save-changes]');
    const saved = h.observed.saved;
    const lesson = envelope.buildLessonOnlyPayload({
      title: 'Comparing orbits',
      history: [{ ...saved, data: { ...saved.data, studentResponses: { sample: 'test-only response' } } }],
    });
    const file = envelope.build(JSON.stringify(lesson), { kind: 'lesson', title: lesson.allopack.title });
    // A later undo in the open workspace must not affect the file already saved.
    await click(undoSelector);
    expect(h.observed.saved).toEqual(h.original);
    const reopened = envelope.read(file);
    expect(reopened.ok).toBe(true);
    const [quiz] = JSON.parse(reopened.text).history;
    expect(quiz.data).not.toHaveProperty('studentResponses');
    const items = quiz.data.questions;
    expect(items).toHaveLength(3);
    for (const i of [0, 2]) expect(items[i]).toEqual(h.original.data.questions[i]);
    expect(items[1]).toMatchObject({
      correctAnswer: 'Mercury', correctIndex: 0, [field]: note,
      optionFeedback: h.original.data.questions[1].optionFeedback,
    });
    if (field !== 'explanation') expect(items[1]).not.toHaveProperty('explanation');
    expect(items[1]).toEqual(saved.data.questions[1]);
  });

  it('shows the original and proposed keys, then keeps the original without changing either copy', async () => {
    const h = await mount();
    await openSuggestion(h);
    const dialog = node(reviewSelector);
    expect(dialog).toBeTruthy();
    expect(dialog.textContent).toContain('Venus');
    expect(dialog.textContent).toContain('Mercury');
    expect(dialog.querySelector('[data-text-change-row="correctIndex"]')).toBeNull();
    expect(dialog.querySelector('[data-text-change-row="correctAnswer"]').textContent).toContain('2. Venus');
    expect(dialog.querySelector('[data-text-change-row="correctAnswer"]').textContent).toContain('1. Mercury');
    expect(dialog.querySelector('[data-quiz-retired-check]')?.textContent).toContain(checkText);
    expect(dialog.querySelector('[data-quiz-retired-check]')?.textContent).not.toContain('[[KEY:');
    expect(dialog.querySelector('[data-text-change-row="factCheck"]')).toBeNull();
    expect(dialog.querySelector('[data-text-change-row="keyCheck"]')).toBeNull();
    expect(dialog.querySelector('[data-quiz-accept-removal]')).toBeNull();
    expect(node(editorSelector).value).toBe(originalText);
    await editExplanation('A draft that the teacher decided against.');
    await click('[data-quiz-keep-original]');
    expect(node(reviewSelector)).toBeNull();
    expect(node(undoSelector)).toBeNull();
    expectUntouched(h);
  });

  it.each([
    ['a matching number and a differently capitalized key', 1, false],
    ['a conflicting choice number', 3, true],
    ['a choice number outside the options', 19, true],
  ])('reviews %s without changing grading or concealing a mismatch', async (_label, index, separate) => {
    const matches = vi.fn((option, answer) => String(option).trim().toLowerCase() === String(answer).trim().toLowerCase());
    vi.stubGlobal('quizAnswerMatches', matches);
    try {
      const h = await mount();
      await act(async () => h.edit(1, { correctIndex: index, correctAnswer: 'vENUS' }));
      const original = clone(h.observed.current);
      await click(suggestedSelector);
      const dialog = node(reviewSelector);
      expect(dialog).toBeTruthy();
      expect(!!dialog.querySelector('[data-text-change-row="correctIndex"]')).toBe(separate);
      const answer = dialog.querySelector('[data-text-change-row="correctAnswer"]');
      expect(answer.textContent).toContain(separate ? 'vENUS' : '2. vENUS');
      if (!separate) expect(matches).toHaveBeenCalledWith('Venus', 'vENUS');
      await click('[data-quiz-keep-original]');
      expect(h.observed.current).toEqual(original);
      expect(h.observed.saved).toEqual(original);
      expect(h.writes).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('shows saved explanations with the teacher key without repeating the check or showing a disputed note', async () => {
    const h = await mount();
    const toggle = '[data-quiz-answer-key-toggle]';
    const note = '[data-quiz-key-explanation="1"]';
    expect(node('[data-quiz-key-explanation]')).toBeNull();
    await click(toggle);
    expect(node(toggle).getAttribute('aria-pressed')).toBe('true');
    expect(node('[data-quiz-key-explanation="0"]')).toBeNull();
    expect(node(note)).toBeNull();
    expect(node('[data-quiz-key-explanation="2"]').textContent).toContain('Iron oxides');
    await openSuggestion(h);
    const wording = 'Compare the planets in order from the Sun.';
    await editExplanation(wording);
    await click('[data-quiz-save-changes]');
    expect(node(note).textContent).toContain(wording);
    await click(toggle);
    expect(node(toggle).getAttribute('aria-pressed')).toBe('false');
    expect(node('[data-quiz-key-explanation]')).toBeNull();
    expectOnlyTargetChanged(h, wording);
  });

  it('includes an answer-and-evidence explanation in the teacher key only until the key is hidden', async () => {
    const h = await mount();
    const explanation = 'Mars looks reddish because its surface contains iron oxides.';
    await act(async () => h.edit(2, {
      type: 'answer-evidence', question: 'Which is the red planet?',
      answerOptions: ['Mars', 'Venus'], correctAnswer: 'Mars',
      evidenceOptions: ['red surface', 'thick clouds'], correctEvidence: 'red surface',
      explanation, reviewedExplanationField: 'explanation', factCheck: null, keyCheck: null,
    }));
    expect(host.textContent).not.toContain(explanation);
    await click('[data-quiz-answer-key-toggle]');
    expect(node('[data-quiz-key-explanation="2"]').textContent).toContain(explanation);
    expect(host.textContent.split(explanation)).toHaveLength(2);
    await click('[data-quiz-answer-key-toggle]');
    expect(host.textContent).not.toContain(explanation);
    expect(h.writes).not.toHaveBeenCalled();
  });

  it('does not offer teacher key notes in the student activity', async () => {
    await mount({ teacher: false });
    expect(node('[data-quiz-key-explanation]')).toBeNull();
    expect(host.textContent).not.toContain('Iron oxides');
  });

  it('saves the reviewed explanation and undoes only that item, restoring its complete disputed check', async () => {
    const h = await mount();
    await openSuggestion(h);
    expect(node(editorSelector).value).toBe(originalText);
    const reviewed = 'Mercury orbits the Sun inside the orbit of Venus.';
    await editExplanation(reviewed);
    expectUntouched(h);
    await click('[data-quiz-save-changes]');
    expect(node(reviewSelector)).toBeNull();
    expectOnlyTargetChanged(h, reviewed);
    const mutations = () => h.action.mock.calls.filter(args => args[1] !== 'preview-change');
    expect(mutations()).toHaveLength(1);
    expect(mutations()[0]).toMatchObject([1, 'patch', { correctAnswer: 'Mercury', explanation: reviewed },
      { questionIndex: 1, resourceId: h.original.id, questionSignature: JSON.stringify(h.original.data.questions[1]) }]);
    const applied = h.observed.current.data.questions[1];
    await click(undoSelector);
    expect(mutations().map(args => args[1])).toEqual(['patch', 'restore-question']);
    expect(mutations()[1][3].question).toBe(applied);
    expect(mutations()[1][3].questionSignature).toBe(JSON.stringify(applied));
    expect(h.observed.current).toEqual(h.original);
    expect(h.observed.saved).toEqual(h.original);
    expect(node('[data-quiz-key-check="disputed"]')).toBeTruthy();
    expect(node(undoSelector)).toBeNull();
  });

  it('retains an authored explanation and aligned option feedback when only the answer changes', async () => {
    const h = await mount();
    await openSuggestion(h);
    expect(node(editorSelector).value).toBe(originalText);
    await click('[data-quiz-save-changes]');
    expectOnlyTargetChanged(h, originalText);
  });

  it('requires confirmation before removing an explanation and resets that choice after editing', async () => {
    const h = await mount();
    await openSuggestion(h);
    await editExplanation('');
    const save = '[data-quiz-save-changes]';
    const confirm = '[data-quiz-accept-removal]';
    expect(node(save).disabled).toBe(true);
    await click(confirm);
    expect(node(save).disabled).toBe(false);
    await editExplanation('A new draft.');
    await editExplanation('');
    expect(node(confirm).checked).toBe(false);
    expect(node(save).disabled).toBe(true);
    await click('[data-quiz-keep-original]');
    expectUntouched(h);
  });

  it('offers the readable fact-check text as an editable draft when the question has no explanation', async () => {
    const h = await mount({ withExplanation: false });
    await openSuggestion(h);
    expect(node(editorSelector).value).toBe(checkText);
    expect(node(editorSelector).value).not.toContain('[[KEY');
    const reviewed = 'Use the diagram to compare the first two orbits.';
    await editExplanation(reviewed);
    await click('[data-quiz-save-changes]');
    expectOnlyTargetChanged(h, reviewed);
    await click(undoSelector);
    expect(h.observed.current).toEqual(h.original);
    expect(h.observed.saved).toEqual(h.original);
    expect(h.observed.saved.data.questions[1]).not.toHaveProperty('explanation');
  });

  it('recognizes a saved manual key and first explanation when preview and save add fields in different orders', async () => {
    const h = await mount({ bareEditor: true });
    const select = node('#assessment-question-1 [data-assess-mcq-key] select');
    expect(select?.value).toBe('Venus');
    await act(async () => {
      const set = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      set.call(select, 'Mercury');
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(node(reviewSelector)).toBeTruthy();
    expect(node(editorSelector).value).toBe('');
    const reviewed = 'The orbit of Mercury is inside the orbit of Venus.';
    await editExplanation(reviewed);
    expectUntouched(h);
    await click('[data-quiz-save-changes]');
    expectOnlyTargetChanged(h, reviewed);
    expect(node(undoSelector)?.getAttribute('data-quiz-undo-change')).toBe('1');
    await click(undoSelector);
    expect(h.observed.current).toEqual(h.original);
    expect(h.observed.saved).toEqual(h.original);
  });

  it('does not fall back to writing the key if an older host ignores the preview action', async () => {
    const h = await mount({ legacy: true });
    await openSuggestion(h);
    expect(node('[data-quiz-change-history]')?.textContent).toContain('Your current work was kept');
    expect(node('[data-quiz-save-changes]:not(:disabled)')).toBeNull();
    expect(node(undoSelector)).toBeNull();
    expectUntouched(h);
  });

  it.each(['student', 'preview'])('hides the teacher comparison and actions in %s mode', async mode => {
    const h = await mount({ teacher: mode === 'preview' });
    if (mode === 'preview') {
      expect(node(suggestedSelector)).toBeTruthy();
      const settings = '[data-assessment-settings-toggle]';
      if (node(settings)?.getAttribute('aria-expanded') === 'false') await click(settings);
      await click('[data-assessment-settings-drawer] [data-assessment-preview-toggle]');
      expect(node('[data-assessment-preview-controls]')).toBeTruthy();
    }
    for (const selector of [suggestedSelector, reviewSelector, editorSelector, undoSelector,
      '[data-quiz-save-changes]', '[data-quiz-keep-original]', '[data-quiz-key-check="disputed"]']) {
      expect(node(selector), selector).toBeNull();
    }
    expect(host.textContent).not.toContain(checkText);
    expect(host.textContent).not.toContain(originalText);
    expect(h.action).not.toHaveBeenCalled();
    expectUntouched(h);
  });
});

describe('Scoped repair and whole-assessment review', () => {
  const all = '[data-quiz-repair-all]';
  const repair = all + ' [data-help-key="quiz_quality_repair"]';
  const save = '[data-quiz-save-changes]';
  function newItem(n) {
    return { type: 'mcq', question: 'Which of the following is the red planet? ' + n,
      options: ['Mars', 'Venus', 'Earth', 'Mercury'], correctAnswer: 'Mars', conceptLabel: 'mars',
      explanation: 'Iron in the rocks gives Mars its color.' };
  }
  async function checkAgain(h) {
    const controls = node('[data-quiz-repair-item="1"]');
    const button = [...controls.querySelectorAll('button')].find(b => /Check Q2 only/.test(b.textContent));
    expect(button?.disabled).toBe(false);
    await act(async () => { button.click(); });
    expect(h.observed.current.data.questions).toEqual(h.observed.saved.data.questions);
  }
  const compareChecks = '[data-quiz-compare-checks="1"]';
  const priorCheck = '[data-quiz-use-earlier-note]';
  const freshCheck = '[[KEY:DISPUTED:1]]\nMercury orbits closer to the Sun than any other planet.';
  it('uses the saved teacher wording after a confirmed recheck without losing the independent verdict', async () => {
    const latestText = 'Check the distance column in the new table.';
    const confirmed = '[[KEY:CONFIRMED]]\n' + latestText;
    const h = await mount({ withExplanation: false, recheck: true, callGemini: vi.fn(async () => confirmed) });
    const quality = QuizView.keyQuality;
    await checkAgain(h);
    const checked = clone(h.observed.current);
    const latest = checked.data.questions[1];
    expect(latest.keyCheck.status).toBe('confirmed');
    expect(quality.studentExplanation(latest)).toBe(latestText);
    expect(quality.studentExplanation(checked.data.questions[0])).toBe('Earth is home to humans.');
    await click(compareChecks);
    await click(priorCheck);
    const wording = 'Trace the orbit in the diagram.\nCompare the distances.';
    await editExplanation(wording);
    await click(save);
    await click('[data-quiz-answer-key-toggle]');
    expect(node('[data-quiz-key-explanation="1"]').textContent).toContain('Trace the orbit');
    expect(node('[data-quiz-key-check="confirmed"]')).toBeTruthy();
    await click('[data-quiz-answer-key-toggle]');
    for (const actual of [h.observed.current, h.observed.saved]) {
      const { data } = clone(actual);
      const row = data.questions[1];
      expect(row.explanation).toBe(wording);
      expect(row.keyCheck).toEqual(latest.keyCheck);
      expect(row.factCheck).toBe(confirmed);
      expect(row.correctAnswer).toBe(latest.correctAnswer);
      expect(quality.studentExplanation(row, false)).toBe(wording);
      expect(quality.studentExplanation(row, true)).toBe(wording);
      expect(quality.feedbackSignature(data)).toBe(quality.feedbackSignature(checked.data));
      expect(quality.releaseKeyVersion(data)).not.toBe(quality.releaseKeyVersion(checked.data));
      const released = quality.releaseKeyPayload(data, 'planets');
      expect(released.questions[1].explanation).toBe(wording);
      expect(JSON.stringify(released)).not.toContain(latestText);
      expect(quality.studentExplanation({ ...row, keyCheck: { ...row.keyCheck, status: 'disputed' } })).toBe('');
      expect(quality.studentExplanation({ ...row, keyCheck: { ...row.keyCheck, status: 'stale' } }, true)).toBe('');
      expect(quality.studentExplanation({ ...row, keyWithheld: true })).toBe('');
      expect(quality.studentExplanation({ ...row, question: 'A new question?' }, true)).toBe('');
      for (const index of [0, 2]) expect(data.questions[index]).toEqual(checked.data.questions[index]);
    }
    await click(undoSelector);
    expect(h.observed.current).toEqual(checked);
    expect(h.observed.saved).toEqual(checked);
    expect(quality.studentExplanation(h.observed.current.data.questions[1])).toBe(latestText);
  });

  it.each(['explanation', 'rationale', 'answerExplanation'])('retains a teacher choice in %s through a second check', async field => {
    const reply = '[[KEY:CONFIRMED]]\nA new observation.';
    const h = await mount({ withExplanation: false, legacyNote: field, recheck: true, callGemini: vi.fn(async () => reply) });
    await checkAgain(h);
    await click(compareChecks);
    expect(node(editorSelector).value).toBe(originalText);
    await click(priorCheck);
    await click(save);
    const reviewed = h.observed.current.data.questions[1];
    const quality = QuizView.keyQuality;
    expect(reviewed[field]).toBe(checkText);
    if (field !== 'explanation') expect(reviewed).not.toHaveProperty('explanation');
    const rechecked = { ...reviewed, factCheck: '[[KEY:CONFIRMED]]\nChanged verification.' };
    expect(quality.studentExplanation(rechecked)).toBe(checkText);
    expect(quality.studentExplanation({ ...rechecked, reviewedExplanationField: 'teacherNotes', teacherNotes: 'Private' })).toBe('Changed verification.');
    await click(undoSelector);
    expect(h.observed.current.data.questions[1][field]).toBe(originalText);
    expect(quality.studentExplanation(h.observed.current.data.questions[1])).toBe('A new observation.');
  });

  it('compares consecutive checks and reuses the earlier note without reversing the latest verdict', async () => {
    const h = await mount({ withExplanation: false, recheck: true, callGemini: vi.fn(async () => freshCheck) });
    await checkAgain(h);
    const checked = clone(h.observed.current);
    const latest = checked.data.questions[1];
    expect(latest.factCheck).toBe(freshCheck);
    expect(latest.keyCheck.status).toBe('disputed');
    expect(JSON.stringify(checked)).not.toContain(checkText);
    expect(latest.explanation).toBeUndefined();
    await click(compareChecks);
    const wording = node('[data-quiz-check-wording]');
    expect(wording.textContent).toContain(checkText);
    expect(wording.textContent).toContain('Mercury orbits closer');
    expect(wording.textContent).not.toContain('[[KEY:');
    expect(node(save).disabled).toBe(true);
    await click(priorCheck);
    expect(node(editorSelector).value).toBe(checkText);
    await click('[data-quiz-use-latest-note]');
    expect(node(editorSelector).value).toBe(freshCheck.split('\n')[1]);
    await click('[data-quiz-keep-original]');
    expect(h.observed.current).toEqual(checked);
    await click(compareChecks);
    await click(priorCheck);
    await click(save);
    for (const actual of [h.observed.current, h.observed.saved]) {
      expect(actual.data.questions[1]).toEqual({ ...latest, explanation: checkText, reviewedExplanationField: 'explanation' });
      expect(QuizView.keyQuality.studentExplanation(actual.data.questions[1])).toBe('');
      for (const index of [0, 2]) expect(actual.data.questions[index]).toEqual(h.original.data.questions[index]);
    }
    await click(undoSelector);
    for (const actual of [h.observed.current, h.observed.saved]) expect(actual.data.questions).toEqual(checked.data.questions);
  });
  it('lets a teacher reuse older wording while correcting a key and invalidates the comparison on a copy switch', async () => {
    const h = await mount({ recheck: true, callGemini: vi.fn(async () => freshCheck) });
    await checkAgain(h);
    await click(suggestedSelector);
    expect(node(editorSelector).value).toBe(originalText);
    await click(priorCheck);
    expect(node(editorSelector).value).toBe(checkText);
    await click(save);
    expect(h.observed.current.data.questions[1]).toMatchObject({ correctAnswer: 'Mercury', correctIndex: 0, explanation: checkText });
    expect(node(compareChecks)).toBeNull();
    await click(undoSelector);
    expect(node(compareChecks)).toBeTruthy();
    await act(async () => h.edit(1, {}, 'different-teacher-copy'));
    expect(node(compareChecks)).toBeNull();
    expect(node(undoSelector)).toBeNull();
  });
  it('keeps the earlier dispute and explanation when the provider sends an unrecognized text error', async () => {
    const h = await mount({ withExplanation: false, recheck: true, callGemini: vi.fn(async () => 'Service temporarily unavailable.') });
    await checkAgain(h);
    expect(node(compareChecks)).toBeNull();
    expectUntouched(h);
  });
  it('checks one key independently of a rewrite and opens a review for only the requested rewrite', async () => {
    const callGemini = vi.fn(async () => JSON.stringify(newItem(2)));
    const h = await mount({ callGemini });
    expect(node(all)?.open).toBe(false);
    const controls = node('[data-quiz-repair-item="1"]');
    expect(controls).toBeTruthy();
    const check = [...controls.querySelectorAll('button')].find(b => /Check Q2 only/.test(b.textContent));
    expect(check?.disabled).toBe(false);
    await act(async () => check.click());
    expect(h.props.handleFactCheck).toHaveBeenCalledWith(1);
    expect(h.props.handleFactCheck).toHaveBeenCalledOnce();
    expect(callGemini).not.toHaveBeenCalled();
    await click('[data-quiz-rewrite-one="1"]');
    expect(callGemini).toHaveBeenCalledOnce();
    const prompt = callGemini.mock.calls[0][0];
    expect(prompt).toContain(h.original.data.questions[1].question);
    expect(prompt).not.toContain(h.original.data.questions[0].question);
    expect(prompt).not.toContain(h.original.data.questions[2].question);
    expect(node(reviewSelector)).toBeTruthy();
    expectUntouched(h);
    expect(node('[data-quiz-accept-removal]')).toBeTruthy();
    await click('[data-quiz-accept-removal]');
    await click(save);
    expect(h.observed.current.data.questions[1].question).toBe(newItem(2).question);
    for (const i of [0, 2]) expect(h.observed.current.data.questions[i]).toBe(h.initial.data.questions[i]);
    expect(h.observed.current).toEqual(h.observed.saved);
    await click(undoSelector);
    expect(h.observed.current).toEqual(h.original);
    expect(h.observed.saved).toEqual(h.original);
  });
  it.each([
    [newItem(1)],
    [newItem(1), null, newItem(3)],
    [newItem(1), newItem(2), { ...newItem(3), correctAnswer: 'missing' }],
    [newItem(1), newItem(2), { question: 'Write', type: 'short-answer' }]
  ].map(questions => ({ questions })))('keeps both copies on incomplete, malformed or wrong-mix responses %#', async ({ questions }) => {
    const h = await mount({ callGemini: vi.fn(async () => JSON.stringify({ questions })) });
    await act(async () => node(all + ' summary').click());
    await click(repair);
    expect(h.props.callGemini).toHaveBeenCalledOnce();
    expect(node('[data-quiz-change-review]')).toBeNull();
    expect(h.props.addToast.mock.calls.some(call => call[1] === 'error')).toBe(true);
    expectUntouched(h);
  });
  it('protects a single missing feedback entry even if the rest of the list still exists', async () => {
    const questions = planetQuiz(true).data.questions;
    questions[1] = { ...newItem(2), optionFeedback: ['Red.', ' ', 'Earth.', 'Closest.'] };
    const h = await mount({ callGemini: vi.fn(async () => JSON.stringify({ questions })) });
    await act(async () => node(all + ' summary').click());
    await click(repair);
    expect(node('[data-quiz-change-review="all"]')).toBeTruthy();
    expect(node(save).disabled).toBe(true);
    await click('[data-quiz-accept-removal]');
    expect(node(save).disabled).toBe(false);
    await click('[data-quiz-keep-original]');
    expectUntouched(h);
  });
  it('holds a complete repair for approval and restores the full answer key when undone', async () => {
    const questions = planetQuiz(true).data.questions;
    questions[1] = newItem(2);
    // The provider can omit teacher-only notes from an unchanged item.
    delete questions[0].explanation;
    delete questions[2].optionFeedback;
    const h = await mount({ callGemini: vi.fn(async () => JSON.stringify({ questions })) });
    await act(async () => node(all + ' summary').click());
    await click(repair);
    expect(node('[data-quiz-change-review="all"]')).toBeTruthy();
    expectUntouched(h);
    expect(node(save).disabled).toBe(true);
    await click('[data-quiz-accept-removal]');
    await click(save);
    expect(h.observed.current.data.questions[1].question).toBe(newItem(2).question);
    for (const i of [0, 2]) expect(h.observed.current.data.questions[i]).toEqual(h.original.data.questions[i]);
    expect(h.observed.saved).toEqual(h.observed.current);
    await click('[data-quiz-undo-change="all"]');
    expect(h.observed.current).toEqual(h.original);
    expect(h.observed.saved).toEqual(h.original);
  });
  it('will not overwrite a manual edit made during review or after saving', async () => {
    const h = await mount();
    await openSuggestion(h);
    await act(async () => h.edit(1, { explanation: 'A more recent explanation.' }));
    expect(node(save).disabled).toBe(true);
    expect(h.writes).not.toHaveBeenCalled();
    await click('[data-quiz-keep-original]');
    await click(suggestedSelector);
    await click(save);
    expect(node(undoSelector)).toBeTruthy();
    await act(async () => h.edit(1, { question: 'A later prompt' }));
    expect(node(undoSelector)).toBeNull();
    expect(h.observed.current.data.questions[1].question).toBe('A later prompt');
    expect(h.observed.current.data.questions[1].explanation).toBe('A more recent explanation.');
  });
  it('leaves a later, unrelated edit intact when undoing another item', async () => {
    const h = await mount();
    await openSuggestion(h);
    await click(save);
    await act(async () => h.edit(0, { question: 'A later first question' }));
    await click(undoSelector);
    expect(h.observed.current.data.questions[0].question).toBe('A later first question');
    expect(h.observed.current.data.questions[1]).toEqual(h.original.data.questions[1]);
    expect(h.observed.current).toEqual(h.observed.saved);
  });
  it('dismisses private proposals as soon as an identically named workspace is opened', async () => {
    const h = await mount();
    await openSuggestion(h);
    await act(async () => h.edit(1, { explanation: 'Unrelated copy' }, 'copy-2'));
    expect(node(reviewSelector)).toBeNull();
    expect(node(undoSelector)).toBeNull();
    expect(h.writes).not.toHaveBeenCalled();
  });
  it('rejects ambiguous choices and checks legacy indices and evidence-linked keys', () => {
    const key = QuizView.keyQuality;
    const q = planetQuiz(true).data.questions[1];
    expect(key.readFactCheck(disputed, { ...q, options: ['Mercury', 'Venus', 'mercury '] }).suggestedAnswer).toBe('');
    expect(key.readFactCheck(disputed, { ...q, correctAnswer: '', correctIndex: 0 }).suggestedAnswer).toBe('');
    expect(key.auditAssessment({ questions: [{ ...q, factCheck: null, keyCheck: null, correctIndex: 3 }] }).issues.map(i => i.code)).toContain('key-index-conflict');
    const ae = { type: 'answer-evidence', question: 'Which planet?', answerOptions: ['Mars', 'Venus'], correctAnswer: 'Mars',
      evidenceOptions: ['red', 'blue'], correctEvidence: 'red', factCheck: disputed };
    expect(key.auditAssessment({ questions: [ae] }).issues.map(i => i.code)).toContain('key-disputed');
  });
});
