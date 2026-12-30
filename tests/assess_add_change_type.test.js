// Assess authoring after generation: add an item (AI draft or blank) after any item,
// rewrite an item as another type, and keep the teacher's structural edits from being
// reported as "missing from the requested recipe".
//
// Mutation check: point the env vars at the pre-change modules and these tests fail.
//   ADDITEM_QUIZ_MODULE, ADDITEM_HOST_MODULE

import { beforeAll, afterEach, describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

const QUIZ_MODULE = process.env.ADDITEM_QUIZ_MODULE || 'view_quiz_module.js';
const HOST_MODULE = process.env.ADDITEM_HOST_MODULE || 'host_handlers_module.js';
// English from ui_strings.js, so buttons read as teachers see them; unknown keys come back as the key.
const _en = JSON.parse(readFileSync('ui_strings.js', 'utf8'));
const t = (key, params = {}) => { const v = key.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), _en); return typeof v === 'string' ? v.replace(/\{(\w+)\}/g, (m, n) => (params[n] ?? m)) : key; };
let QuizView, internals, createHandlers;

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t });
  window.__alloT = t;
  window.AlloIcons = {};
  window.AlloModules = window.AlloModules || {};
  const registration = '  window.AlloModules.QuizView = QuizView;';
  const quizSource = readFileSync(QUIZ_MODULE, 'utf8');
  if (!quizSource.includes(registration)) throw new Error('QuizView registration line not found');
  new Function('window', quizSource.replace(registration, registration + '\n window.AlloModules.__AddItem = { audit: _quizAuditAssessment, blank: typeof _quizBlankItem === "function" ? _quizBlankItem : null, types: typeof _QUIZ_AUTHOR_TYPES !== "undefined" ? _QUIZ_AUTHOR_TYPES : [] };'))(window);
  QuizView = window.AlloModules.QuizView;
  internals = window.AlloModules.__AddItem;
  new Function(readFileSync(HOST_MODULE, 'utf8'))();
  createHandlers = window.AlloModules.createHostHandlers;
});

let root, host;
async function render(element) {
  if (!root) { host = document.createElement('div'); document.body.append(host); root = createRoot(host); }
  await act(async () => root.render(element));
}
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove(); root = host = null;
  localStorage.clear(); vi.restoreAllMocks();
});
const buttons = text => [...host.querySelectorAll('button')].filter(el => el.textContent.trim() === text);
const setSelect = async (select, value) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
  await act(async () => { setter.call(select, value); select.dispatchEvent(new Event('change', { bubbles: true })); });
};
const click = async el => { await act(async () => { el.click(); }); };
const flush = async () => { await act(async () => { await new Promise(r => setTimeout(r, 0)); }); };

const mcq = (n, extra) => ({ type: 'mcq', question: 'Question ' + n + '?', options: ['A' + n, 'B' + n, 'C' + n, 'D' + n], correctAnswer: 'B' + n, conceptLabel: 'topic ' + n, ...extra });
const quizOf = (questions, extra) => ({ id: 'quiz-authoring', type: 'quiz', title: 'Rivers', data: { questions, requestedItemTypeMix: { mcq: questions.length }, ...extra } });
const quizBase = extra => ({
  t, isTeacherMode: true, isParentMode: false, isIndependentMode: false, studentProjectSettings: {}, activeSessionCode: null, sessionData: {},
  isPresentationMode: false, isReviewGame: false, isEditingQuiz: true, escapeRoomState: { isActive: false }, presentationState: {}, reviewGameState: {},
  isFactChecking: {}, showQuizAnswers: false, leveledTextLanguage: 'English', inputText: 'A lesson about how rivers carve valleys.', gradeLevel: '7th Grade',
  formatInlineText: v => v, renderFormattedText: v => v, getReviewCategories: () => [], getRows: () => 1, playSound: vi.fn(), addToast: vi.fn(),
  handleToggleIsPresentationMode: vi.fn(), handleToggleIsReviewGame: vi.fn(), handleToggleIsEditingQuiz: vi.fn(), handleToggleShowQuizAnswers: vi.fn(),
  handlePresentationOptionClick: vi.fn(), togglePresentationAnswer: vi.fn(), togglePresentationExplanation: vi.fn(), resetPresentation: vi.fn(),
  handleQuizChange: vi.fn(), handleFactCheck: vi.fn(), handleQuizQuestionAction: vi.fn(),
  ErrorBoundary: ({ children }) => children, TeacherLiveQuizControls: () => null, ConfettiExplosion: () => null, Stamp: ({ label }) => React.createElement('span', { 'data-stamp': label }),
  ...extra
});
function hostWith(quiz) {
  const state = { content: quiz, history: [quiz] };
  const deps = {
    generatedContent: quiz, isTeacherMode: true, history: state.history,
    setGeneratedContent: v => { state.content = typeof v === 'function' ? v(state.content) : v; },
    setHistory: v => { state.history = typeof v === 'function' ? v(state.history) : v; }
  };
  return { state, handlers: createHandlers(deps) };
}

// Exercise the real read-only preview and the separate, guarded write. The
// editor must not replace the current or the saved item before confirmation.
async function saveReviewedEdit(props, action, initiate) {
  const original = props.generatedContent;
  const { state, handlers } = hostWith(original);
  const send = props.handleQuizQuestionAction;
  send.mockClear().mockImplementation(handlers.handleQuizQuestionAction);
  await initiate();
  expect(send.mock.calls).toEqual([[0, 'preview-change', expect.objectContaining({ action }),
    expect.objectContaining({ resourceId: original.id, questionIndex: 0, previewOnly: true })]]);
  expect(state.content).toBe(original);
  expect(state.history[0]).toBe(original);
  const save = document.querySelector('[data-quiz-save-changes]');
  expect(save?.disabled).toBe(false);
  await click(save);
  expect(send.mock.calls.map(([, kind]) => kind)).toEqual(['preview-change', action]);
  expect(state.content.data.questions[0]).toEqual(state.history[0].data.questions[0]);
  expect(state.content.data.questions.slice(1)).toEqual(original.data.questions.slice(1));
  props.generatedContent = state.content;
  await render(React.createElement(QuizView, props));
  expect(document.querySelector('[data-quiz-change-review]')).toBeNull();
  return send.mock.calls[1];
}

describe('host: insert, and structural edits become the recipe', () => {
  it('inserts after the chosen item, or first with -1, and clears any old check', async () => {
    const quiz = quizOf([mcq(1), mcq(2)]);
    const h = hostWith(quiz);
    await h.handlers.handleQuizQuestionAction(0, 'insert', { question: { type: 'numeric-response', question: 'How deep?', correctValue: 3, tolerance: 0, factCheck: 'old' } });
    const qs = h.state.content.data.questions;
    expect(qs.map(q => q.question)).toEqual(['Question 1?', 'How deep?', 'Question 2?']);
    expect(qs[1].factCheck).toBeNull();
    expect(h.state.content.data.requestedItemTypeMix).toEqual({ mcq: 2, 'numeric-response': 1 });
    expect(h.state.content.data.itemCountMismatch).toBe(false);
    expect(h.state.history[0].data.questions).toHaveLength(3);
    const empty = hostWith(quizOf([]));
    await empty.handlers.handleQuizQuestionAction(-1, 'insert', { question: mcq(9) });
    expect(empty.state.content.data.questions.map(q => q.question)).toEqual(['Question 9?']);
  });

  it('refuses inserts it cannot place', async () => {
    const quiz = quizOf([mcq(1)]);
    const h = hostWith(quiz);
    for (const [index, payload] of [[1, { question: mcq(2) }], [-2, { question: mcq(2) }], [0, null], [0, { question: 'text' }], [0, { question: [] }]]) {
      await h.handlers.handleQuizQuestionAction(index, 'insert', payload);
    }
    expect(h.state.content).toBe(quiz);
  });

  it('a deliberate delete no longer reads as a missing item; the audit stays clean', async () => {
    const quiz = quizOf([mcq(1), mcq(2), mcq(3)]);
    const h = hostWith(quiz);
    await h.handlers.handleQuizQuestionAction(1, 'delete');
    const data = h.state.content.data;
    expect(data.questions).toHaveLength(2);
    expect(data.requestedItemTypeMix).toEqual({ mcq: 2 });
    const codes = internals.audit(data).issues.map(issue => issue.code);
    expect(codes).not.toContain('missing-type');
  });

  it('a type change marked retargetMix updates the recipe; a plain regenerate does not', async () => {
    const original = mcq(1);
    const quiz = quizOf([original, mcq(2)]);
    const guard = { resourceId: 'quiz-authoring', questionIndex: 0, question: original, questionSignature: JSON.stringify(original) };
    const plain = hostWith(quiz);
    await plain.handlers.handleQuizQuestionAction(0, 'replace', { type: 'short-answer', question: 'Why?', expectedAnswer: 'Erosion' }, guard);
    expect(plain.state.content.data.requestedItemTypeMix).toEqual({ mcq: 2 });
    const retyped = hostWith(quiz);
    await retyped.handlers.handleQuizQuestionAction(0, 'replace', { type: 'short-answer', question: 'Why?', expectedAnswer: 'Erosion' }, { ...guard, retargetMix: true });
    expect(retyped.state.content.data.requestedItemTypeMix).toEqual({ mcq: 1, 'short-answer': 1 });
    expect(retyped.state.content.data.itemCountMismatch).toBe(false);
  });
});

describe('blank items', () => {
  it('offers every type the editor supports, and each blank renders and is flagged, never "unsupported"', async () => {
    const types = internals.types.map(entry => entry[0]);
    expect(types).toEqual(['mcq', 'multi-select', 'fill-blank', 'short-answer', 'self-explanation', 'numeric-response', 'answer-evidence', 'sequence-sense', 'relation-mismatch', 'likert', 'opinion-mcq']);
    const blanks = types.map(type => internals.blank(type));
    blanks.forEach((item, i) => expect(item).toMatchObject({ type: types[i], question: '' }));
    const audit = internals.audit({ questions: blanks });
    expect(audit.issues.some(issue => issue.code === 'unsupported-type')).toBe(false);
    types.forEach((_, i) => expect(audit.issues.some(issue => issue.questionIdx === i && issue.severity === 'error'), types[i]).toBe(true));
    await render(React.createElement(QuizView, quizBase({ generatedContent: quizOf(blanks) })));
    expect(host.querySelectorAll('[data-assess-add-toggle]')).toHaveLength(types.length);
    expect(host.querySelectorAll('[data-assess-change-type]')).toHaveLength(types.length);
  });
});

describe('writing a multiple-choice question', () => {
  it('goes straight from a new prompt to its choices, then the key and item management', async () => {
    const props = quizBase({ generatedContent: quizOf([internals.blank('mcq'), mcq(2)]) });
    await render(React.createElement(QuizView, props));
    const item = host.querySelector('#assessment-question-0');
    const controls = [...item.querySelectorAll('button,textarea,input,select')];
    const prompt = item.querySelector('[data-assess-mcq-prompt]');
    const choices = [...item.querySelectorAll('[data-assess-mcq-choice]')];
    expect(prompt.placeholder).toBe('Write your question');
    expect(choices).toHaveLength(4);
    expect(choices.every(field => field.placeholder === 'Enter a choice')).toBe(true);
    expect(controls[controls.indexOf(prompt) + 1]).toBe(choices[0]);
    const allFields = [...host.querySelectorAll('[data-assess-mcq-prompt],[data-assess-mcq-choice]')];
    expect(new Set(allFields.map(field => field.getAttribute('aria-label'))).size).toBe(10);
    const key = item.querySelector('[data-assess-mcq-key] select');
    expect(controls.indexOf(key)).toBeGreaterThan(controls.indexOf(choices[3]));
    expect([...key.options].slice(1).every(option => option.disabled)).toBe(true);
    for (const selector of ['[aria-label="Fact Check"]', '[data-assess-change-type]', '[data-assess-add-toggle]', '[data-assess-regenerate]']) {
      expect(controls.indexOf(item.querySelector(selector)), selector).toBeGreaterThan(controls.indexOf(key));
    }
  });

  it('updates both the answer and its index when changing or clearing an imported key', async () => {
    const props = quizBase({ generatedContent: quizOf([mcq(1, { options: ['Leaf', 'Root', 'Stem'], correctAnswer: 'Root', correctIndex: 1 })]) });
    await render(React.createElement(QuizView, props));
    for (const [correctAnswer, correctIndex] of [['Stem', 2], ['', null]]) {
      const change = await saveReviewedEdit(props, 'patch', () =>
        setSelect(host.querySelector('[data-assess-mcq-key] select'), correctAnswer));
      const retained = correctAnswer ? {} : { optionFeedback: [] };
      expect(change[2]).toEqual({ correctAnswer, correctIndex, ...retained });
      expect(props.generatedContent.data.questions[0]).toMatchObject({ correctAnswer, correctIndex });
    }
  });

  it('shows choice letters in the key, keeps answer text as the value and preserves verification in preview', async () => {
    const props = quizBase({ generatedContent: quizOf([mcq(1, { options: ['Leaf', 'Root', '', '  '], correctAnswer: 'Root' })]) });
    await render(React.createElement(QuizView, props));
    const select = host.querySelector('[data-assess-mcq-key] select');
    expect(select.selectedOptions[0].textContent).toBe('B. Root');
    expect([...select.options].map(option => option.disabled)).toEqual([false, false, false, true, true]);
    const change = await saveReviewedEdit(props, 'patch', () => setSelect(select, 'Leaf'));
    expect(change[2]).toEqual({ correctAnswer: 'Leaf' });
    expect(props.generatedContent.data.questions[0].correctAnswer).toBe('Leaf');
    await render(React.createElement(QuizView, { ...props, isEditingQuiz: false }));
    const item = host.querySelector('#assessment-question-0');
    expect(item.querySelector('[data-assess-item-actions],[data-assess-mcq-prompt],[data-assess-mcq-choice]')).toBeNull();
    expect(item.querySelectorAll('[aria-label="Fact Check"]')).toHaveLength(1);
  });
});

describe('edit bar: add item below', () => {
  it('focuses the new prompt in the editor when an attached preview shares its question ID', async () => {
    const preview = document.createElement('div');
    preview.id = 'assessment-question-1';
    preview.append(document.createElement('textarea'));
    document.body.append(preview);
    try {
      const first = mcq(1);
      const props = quizBase({ generatedContent: quizOf([first]) });
      await render(React.createElement(QuizView, props));
      await click(host.querySelector('[data-assess-add-toggle]'));
      await click(host.querySelector('[data-assess-add-blank]'));
      const [, action, { question }] = props.handleQuizQuestionAction.mock.calls[0];
      expect(action).toBe('insert');
      await render(React.createElement(QuizView, { ...props, generatedContent: quizOf([first, question]) }));
      const field = host.querySelector('[id="assessment-question-1"] [data-assess-mcq-prompt]');
      expect(field).toBeTruthy();
      expect(document.activeElement).toBe(field);
    } finally {
      preview.remove();
    }
  });

  it('Start blank inserts an empty item of the chosen type after that item', async () => {
    const props = quizBase({ generatedContent: quizOf([mcq(1), mcq(2)]) });
    await render(React.createElement(QuizView, props));
    await click(host.querySelectorAll('[data-assess-add-toggle]')[1]);
    const panel = host.querySelector('[data-assess-add-panel]');
    expect(panel.getAttribute('aria-label')).toBe('Add an item after question 2');
    await setSelect(panel.querySelector('[data-assess-add-type]'), 'answer-evidence');
    await click(panel.querySelector('[data-assess-add-blank]'));
    expect(props.handleQuizQuestionAction).toHaveBeenCalledWith(1, 'insert', { question: expect.objectContaining({ type: 'answer-evidence', question: '', answerOptions: ['', '', '', ''] }) });
    expect(props.addToast).toHaveBeenCalledWith(expect.stringContaining('question 3'), 'success');
    expect(host.querySelector('[data-assess-add-panel]')).toBeNull();
  });

  it('Write it for me drafts a new item of that type from the source and the other items', async () => {
    let resolve;
    const callGemini = vi.fn(() => new Promise(done => { resolve = done; }));
    const props = quizBase({ generatedContent: quizOf([mcq(1), mcq(2)]), callGemini });
    await render(React.createElement(QuizView, props));
    await click(host.querySelectorAll('[data-assess-add-toggle]')[0]);
    await setSelect(host.querySelector('[data-assess-add-type]'), 'fill-blank');
    await click(host.querySelector('[data-assess-add-ai]'));
    expect(callGemini).toHaveBeenCalledTimes(1);
    const prompt = callGemini.mock.calls[0][0];
    expect(prompt).toContain('Write ONE new assessment item');
    expect(prompt).toContain('{type:"fill-blank",question:"sentence with ___",expectedFill');
    expect(prompt).toContain('"Question 1?","Question 2?"');
    expect(prompt).toContain('rivers carve valleys');
    expect(prompt).toContain('7th Grade');
    expect(host.querySelector('[data-assess-add-ai]').textContent).toBe('Writing item…');
    await act(async () => { resolve(JSON.stringify({ type: 'mcq', question: 'Rivers carve ___.', expectedFill: 'valleys', acceptableAlternatives: [] })); });
    await flush();
    const insert = props.handleQuizQuestionAction.mock.calls.find(call => call[1] === 'insert');
    expect(insert[0]).toBe(0);
    expect(insert[2].question).toMatchObject({ type: 'fill-blank', question: 'Rivers carve ___.', expectedFill: 'valleys' });
    expect(insert[2].question.id).toMatch(/^assessment-item-/);
    expect(props.addToast).toHaveBeenCalledWith('Fill-in-the-Blank item added as question 2. Review it before sharing.', 'success');
  });

  it('drops an AI draft when the anchor item changed while it was written', async () => {
    let resolve;
    const callGemini = vi.fn(() => new Promise(done => { resolve = done; }));
    const quiz = quizOf([mcq(1), mcq(2)]);
    const props = quizBase({ generatedContent: quiz, callGemini });
    await render(React.createElement(QuizView, props));
    await click(host.querySelectorAll('[data-assess-add-toggle]')[0]);
    await click(host.querySelector('[data-assess-add-ai]'));
    const edited = quizOf([mcq(1, { question: 'Edited?' }), mcq(2)]);
    await render(React.createElement(QuizView, { ...props, generatedContent: edited }));
    await act(async () => { resolve(JSON.stringify(mcq(7))); });
    await flush();
    expect(props.handleQuizQuestionAction.mock.calls.some(call => call[1] === 'insert')).toBe(false);
    expect(props.addToast).toHaveBeenCalledWith(expect.stringContaining('was not added'), 'info');
  });

  it('an empty assessment offers its first item', async () => {
    const props = quizBase({ generatedContent: quizOf([]) });
    await render(React.createElement(QuizView, props));
    const panel = host.querySelector('[data-assess-empty-add]');
    expect(panel).toBeTruthy();
    const settings = host.querySelector('[data-assessment-settings-drawer]');
    expect(panel.compareDocumentPosition(settings) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await click([...panel.querySelectorAll('button')].find(b => b.textContent === 'Start blank'));
    expect(props.handleQuizQuestionAction).toHaveBeenCalledWith(-1, 'insert', { question: expect.objectContaining({ type: 'mcq' }) });
  });

  it('does not offer the first item over a live class', async () => {
    const props = quizBase({ generatedContent: quizOf([]), activeSessionCode: 'TEST', sessionData: { quizState: { isActive: true } } });
    await render(React.createElement(QuizView, props));
    expect(host.querySelector('[data-assess-empty-add]')).toBeNull();
  });

  it('keeps the focused field above a phone keyboard without recentering a visible field', async () => {
    const original = Object.getOwnPropertyDescriptor(window, 'visualViewport');
    const viewport = Object.assign(new window.EventTarget(), { offsetTop: 0, height: 844 });
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport });
    const editor = isEditingQuiz => React.createElement('main', { id: 'allo-resource' },
      React.createElement(QuizView, quizBase({ generatedContent: quizOf([mcq(1)]), isEditingQuiz })));
    try {
      await render(editor(true));
      const pane = host.querySelector('#allo-resource');
      const field = pane.querySelector('[data-assess-mcq-prompt]');
      pane.style.scrollPaddingBlockStart = '64px';
      pane.getBoundingClientRect = () => ({ top: 120, bottom: 778 });
      field.getBoundingClientRect = () => ({ top: 322 - pane.scrollTop, bottom: 409 - pane.scrollTop, height: 87 });
      field.focus();
      window.dispatchEvent(new Event('resize'));
      expect(pane.scrollTop).toBe(0);
      viewport.height = 406;
      viewport.dispatchEvent(new Event('resize'));
      expect(pane.scrollTop).toBe(11);
      expect(document.activeElement).toBe(field);
      viewport.height = 844;
      viewport.dispatchEvent(new Event('resize'));
      expect(pane.scrollTop).toBe(11);
      pane.scrollTop = 155;
      window.dispatchEvent(new Event('resize'));
      expect(pane.scrollTop).toBe(130);
      field.blur();
      pane.scrollTop = 0;
      viewport.height = 406;
      viewport.dispatchEvent(new Event('resize'));
      expect(pane.scrollTop).toBe(0);
      const remove = vi.spyOn(viewport, 'removeEventListener');
      await render(editor(false));
      expect(remove).toHaveBeenCalledWith('resize', expect.any(Function));
    } finally {
      if (original) Object.defineProperty(window, 'visualViewport', original);
      else delete window.visualViewport;
    }
  });

  it('keeps the active question steady when the first or last speakable text changes the audio toolbar', async () => {
    const kr = window.AlloModules.KaraokeResourceReadAloud;
    try {
      window.AlloModules.KaraokeResourceReadAloud = {
        collectParts: item => item.data.questions.filter(q => q.question.trim()),
        buildEntries: entries => ({ entries, firstIndexByGroup: {}, entriesByGroup: {} }),
        useKaraokeResourceAudio: ({ entries }) => ({ totalCount: entries.length }),
        KaraokeAudioControls: () => React.createElement('button', null, 'Listen')
      };
      const base = quizBase({});
      function Editor() {
        const [question, setQuestion] = React.useState('');
        return React.createElement('main', { id: 'allo-resource' }, React.createElement(QuizView, {
          ...base, generatedContent: quizOf([mcq(1, { question })]),
          handleQuizChange: (i, k, text) => setQuestion(text)
        }));
      }
      await render(React.createElement(Editor));
      const pane = host.querySelector('#allo-resource');
      const field = pane.querySelector('#assessment-question-0 textarea');
      const bar = () => pane.querySelector('[data-quiz-karaoke-bar]');
      const type = text => act(async () => {
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(field, text);
        field.dispatchEvent(new Event('input', { bubbles: true }));
      });
      pane.scrollTop = 800;
      field.getBoundingClientRect = vi.fn(() => ({ top: 1173 + (bar() ? 120 : 0) - pane.scrollTop }));
      field.focus();
      expect(bar()).toBeNull();
      await type('H');
      expect(bar()).toBeTruthy();
      expect(pane.scrollTop).toBe(920);
      field.getBoundingClientRect.mockClear();
      await type('How does a river change?');
      expect(field.getBoundingClientRect).not.toHaveBeenCalled();
      expect(pane.scrollTop).toBe(920);
      await type('');
      expect(bar()).toBeNull();
      expect(pane.scrollTop).toBe(800);
      expect(document.activeElement).toBe(field);
    } finally {
      if (kr) window.AlloModules.KaraokeResourceReadAloud = kr;
      else delete window.AlloModules.KaraokeResourceReadAloud;
    }
  });

  it('keeps setup optional and reveals the new prompt even when the edit card is taller than the screen', async () => {
    const quiz = quizOf([]);
    const { handlers, state } = hostWith(quiz);
    const props = quizBase({ generatedContent: quiz, handleQuizQuestionAction: handlers.handleQuizQuestionAction, callGemini: vi.fn() });
    const scrolls = [];
    const prev = HTMLElement.prototype.scrollIntoView;
    const door = window.__alloAiSetupDoorway;
    const notice = window.AlloAiSetupNotice;
    try {
      HTMLElement.prototype.scrollIntoView = function (opts) { scrolls.push({ el: this, opts }); };
      window.__alloAiSetupDoorway = () => ({ disabled: true, onDoorway: vi.fn() });
      window.AlloAiSetupNotice = () => React.createElement('button', { 'data-ai-setup-doorway': '' }, 'Connect');
      await render(React.createElement(QuizView, props));
      const setup = host.querySelector('[data-assess-first-ai-setup]');
      expect(setup.open).toBe(false);
      expect(setup.querySelector('[data-ai-setup-doorway]')).toBeTruthy();
      await click(host.querySelector('[data-assess-first-blank]'));
      await render(React.createElement(QuizView, { ...props, generatedContent: state.content }));
      const prompt = host.querySelector('#assessment-question-0 textarea');
      expect(prompt).toBeTruthy();
      expect(document.activeElement).toBe(prompt);
      expect(scrolls.some(({ el, opts }) => el === prompt && opts?.block === 'center')).toBe(true);
      expect(props.callGemini).not.toHaveBeenCalled();
      scrolls.length = 0;
      await render(React.createElement(QuizView, { ...props, generatedContent: quizOf([mcq(1)]) }));
      expect(scrolls.some(({ el }) => el === prompt)).toBe(false);
    } finally {
      if (prev) HTMLElement.prototype.scrollIntoView = prev;
      else delete HTMLElement.prototype.scrollIntoView;
      window.__alloAiSetupDoorway = door;
      window.AlloAiSetupNotice = notice;
    }
  });
});

describe('edit bar: change type', () => {
  it('asks first, then rewrites the item as the new type and keeps its picture', async () => {
    let resolve;
    const callGemini = vi.fn(() => new Promise(done => { resolve = done; }));
    const pictured = mcq(1, { imageUrl: 'data:image/png;base64,AAAA', imageAltText: 'A river valley' });
    const props = quizBase({ generatedContent: quizOf([pictured, mcq(2)]), callGemini });
    await render(React.createElement(QuizView, props));
    const select = host.querySelectorAll('[data-assess-change-type]')[0];
    const convert = () => host.querySelectorAll('[data-assess-convert]')[0];
    expect(convert().disabled).toBe(true);                    // same type: nothing to do
    await setSelect(select, 'answer-evidence');
    expect(convert().textContent).toBe('Rewrite as Answer + Evidence');
    await click(convert());
    expect(callGemini).not.toHaveBeenCalled();                // confirmation first
    const confirm = host.querySelector('[data-assess-convert-confirm]');
    expect(confirm.closest('[role="group"]').textContent).toContain('Replace question 1 with an AI rewrite as Answer + Evidence?');
    await click(confirm);
    expect(callGemini).toHaveBeenCalledTimes(1);
    const prompt = callGemini.mock.calls[0][0];
    expect(prompt).toContain('Rewrite one assessment item as a different item type');
    expect(prompt).toContain('The type must be "answer-evidence"');
    expect(prompt).toContain('Question 1?');
    const replace = await saveReviewedEdit(props, 'replace', async () => {
      await act(async () => { resolve(JSON.stringify({ type: 'mcq', question: 'Which claim fits?', answerOptions: ['W', 'X', 'Y', 'Z'], correctAnswer: 'X', evidencePrompt: 'Why?', evidenceOptions: ['P', 'Q', 'R', 'S'], correctEvidence: 'Q' })); });
      await flush();
    });
    expect(replace[0]).toBe(0);
    expect(replace[2]).toMatchObject({ type: 'answer-evidence', question: 'Which claim fits?', imageUrl: 'data:image/png;base64,AAAA', imageAltText: 'A river valley' });
    expect(replace[3]).toMatchObject({ resourceId: 'quiz-authoring', questionIndex: 0, retargetMix: true });
  });

  it('Regenerate item still keeps the type and leaves the recipe alone', async () => {
    let resolve;
    const callGemini = vi.fn(() => new Promise(done => { resolve = done; }));
    const props = quizBase({ generatedContent: quizOf([mcq(1)]), callGemini });
    await render(React.createElement(QuizView, props));
    await click(buttons('Regenerate item')[0]);
    expect(callGemini.mock.calls[0][0]).toContain('The type must remain "mcq"');
    const replace = await saveReviewedEdit(props, 'replace', async () => {
      await act(async () => { resolve(JSON.stringify(mcq(5))); });
      await flush();
    });
    expect(replace[3].retargetMix).toBe(false);
  });
});

describe('live quiz', () => {
  it('offers no structure changes while students are answering live, and offers them again after', async () => {
    const live = quizBase({ generatedContent: quizOf([mcq(1), mcq(2)]), activeSessionCode: 'ROOM1', sessionData: { quizState: { isActive: true } } });
    await render(React.createElement(QuizView, live));
    for (const control of ['[data-assess-add-toggle]', '[data-assess-change-type]', '[data-assess-empty-add]']) expect(host.querySelector(control), control).toBeNull();
    expect(buttons('Delete')).toHaveLength(0);
    const ended = quizBase({ generatedContent: quizOf([mcq(1), mcq(2)]), activeSessionCode: 'ROOM1', sessionData: { quizState: { isActive: false } } });
    await render(React.createElement(QuizView, ended));
    expect(host.querySelectorAll('[data-assess-add-toggle]')).toHaveLength(2);
    expect(host.querySelector('[data-assess-add-toggle]').disabled).toBe(false);
  });
});
