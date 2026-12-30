import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

// Writing Scaffolds review fixes (2026-09-27). Each env var swaps in a scratch
// copy of one file so the suite can be mutation-checked against pre-fix code.
const read = (envName, file) => fs.readFileSync(path.resolve(process.cwd(), process.env[envName] || file), 'utf8');
const SF_MODULE = read('FIX0927_SCAF_SF_MODULE', 'view_sentence_frames_module.js');
const SI_MODULE = read('FIX0927_SCAF_SI_MODULE', 'student_interaction_module.js');
const HOST_SOURCE = read('FIX0927_SCAF_HOST', 'host_handlers_source.jsx');
const DISPATCH_SOURCE = read('FIX0927_SCAF_DISPATCH', 'generate_dispatcher_source.jsx');

const require = createRequire(import.meta.url);
const modulesDir = path.resolve(process.cwd(), 'desktop/web-app/node_modules');
let React, createRoot, act, SentenceFramesView, DraftFeedbackInterface, Dispatcher;
const createHostHandlers = new Function(HOST_SOURCE + '\nreturn createHostHandlers;')();

beforeAll(() => {
  React = require(path.resolve(modulesDir, 'react'));
  ({ createRoot } = require(path.resolve(modulesDir, 'react-dom/client')));
  act = React.act || require(path.resolve(modulesDir, 'react-dom/test-utils')).act;
  global.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  const Stub = () => null;
  window.AlloIcons = new Proxy({}, { get: () => Stub, has: () => true });
  window.AlloLanguageContext = React.createContext({ t: key => key });
  window.AlloModules = {};
  delete window.__studentInteractionModuleLoaded;
  (0, eval)(SF_MODULE);
  (0, eval)(SI_MODULE);
  (0, eval)('(function(){\n' + DISPATCH_SOURCE + '\n})()');
  SentenceFramesView = window.AlloModules.SentenceFramesView;
  DraftFeedbackInterface = window.AlloModules.DraftFeedbackInterface;
  Dispatcher = window.AlloModules.GenDispatcher;
});

let container, root;
function render(Component, props) {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => { root.render(React.createElement(Component, props)); });
  return container;
}
afterEach(() => {
  if (root) act(() => root.unmount());
  if (container && container.parentNode) container.parentNode.removeChild(container);
  root = null; container = null;
});

const paragraph = (id, extra = {}) => ({ id, type: 'sentence-frames', data: { mode: 'paragraph', text: 'Plants need [a gas] to grow.', ...extra } });
function viewProps(overrides = {}) {
  return {
    t: key => key,
    generatedContent: paragraph('A'),
    isTeacherMode: false,
    gradingSession: { isOpen: false },
    studentResponses: {},
    setGradingSession: vi.fn(), setStudentWorkInput: vi.fn(),
    handleResetScaffolds: vi.fn(), launchGradingSession: vi.fn(), handleToggleIsEditingScaffolds: vi.fn(),
    submitGradingSession: vi.fn(), handleScaffoldChange: vi.fn(), handleStudentInput: vi.fn(),
    handleScaffoldTextChange: vi.fn(), handleGenerateRubric: vi.fn(), handleToggleRubricZoom: vi.fn(),
    handleAutoGrade: vi.fn(), handleSetGradingResultToNull: vi.fn(),
    getRows: () => 3, renderFormattedText: text => text, copyToClipboard: vi.fn(),
    DraftFeedbackInterface: props => React.createElement('div', { 'data-draft': props.draftText }),
    ErrorBoundary: props => props.children,
    ...overrides
  };
}
const buttonTexts = el => [...el.querySelectorAll('button')].map(button => button.textContent.trim());

describe('Writing Supports editor and responses', () => {
  it.each([
    ['paragraph', { mode: 'list', items: [{ text: 'Plants need ___' }] }, { text: '' }],
    ['list', { mode: 'paragraph', text: 'Plants need [a gas].' }, { items: [] }],
  ])('switches to %s in both the open resource and history', (mode, data, initial) => {
    const resource = { id: 'A', type: 'sentence-frames', data };
    const other = paragraph('B');
    let active = resource, history = [other, resource];
    const scope = {
      generatedContent: resource,
      _resourceMutationStateRef: { current: { history, generatedContent: resource } },
      setGeneratedContent: update => { active = typeof update === 'function' ? update(active) : update; },
      setHistory: update => { history = update(history); },
    };
    const handlers = createHostHandlers(scope);
    scope.onUpdateResource = handlers.onUpdateResource;
    const el = render(SentenceFramesView, viewProps({
      generatedContent: resource, isTeacherMode: true, isEditingScaffolds: true,
      handleScaffoldTextChange: handlers.handleScaffoldTextChange,
    }));
    act(() => el.querySelector('[data-scaffolds-mode="' + mode + '"]').click());
    expect(active.data).toEqual({ ...data, mode, ...initial });
    expect(history[1]).toEqual(active);
    expect(history[0]).toBe(other);
  });

  const tiered = {
    id: 'A', type: 'sentence-frames',
    data: { mode: 'list', wordBank: ['water', 'heat'], items: [
      { text: 'First, ___', tier: 'emerging' },
      { text: 'Hidden prompt', selected: false },
      { text: 'Therefore, ___', tier: 'bridging' },
    ] },
  };
  it('edits one imported copy without replacing a sibling with the same public id', () => {
    const sibling = { ...tiered, _artifactInstanceId: 'artifact-original' };
    const active = { ...tiered, _artifactInstanceId: 'artifact-repeated' };
    const state = { history: [sibling, active], generatedContent: active };
    const scope = {
      generatedContent: active, _resourceMutationStateRef: { current: state },
      _alloArtifactMatchesInstanceId: (item, id) => item._artifactInstanceId === id,
      setHistory: update => { state.history = update(state.history); },
      setGeneratedContent: update => { state.generatedContent = typeof update === 'function' ? update(state.generatedContent) : update; },
    };
    const handlers = createHostHandlers(scope);
    scope.onUpdateResource = handlers.onUpdateResource;
    handlers.handleScaffoldChange(0, 'text', 'Revised starter');
    handlers.handleScaffoldTextChange('rubric', 'Revised rubric');
    expect(state.history[0]).toBe(sibling);
    expect(state.history[1]).toEqual(state.generatedContent);
    expect(state.generatedContent.data.items[0].text).toBe('Revised starter');
    expect(state.generatedContent.data.rubric).toBe('Revised rubric');
  });

  it.each([
    [0, { 1: 'third response' }],
    [1, { 0: 'first response', 1: 'third response' }],
    [2, { 0: 'first response' }],
  ])('keeps each answer with its prompt after removing row %i', (index, expected) => {
    const prompts = ['First', 'Second', 'Third'].map(text => ({ text }));
    const resource = { id: 'A', type: 'sentence-frames', data: { mode: 'list', items: prompts } };
    const other = { 0: 'another assignment' };
    const metadata = { 'paragraph-1': 'another mode', __masteryDraft: { draftCount: 2 } };
    const state = { history: [resource], generatedContent: resource };
    let responses = { A: { ...metadata, 0: 'first response', 2: 'third response' }, B: other };
    const scope = {
      generatedContent: resource, _resourceMutationStateRef: { current: state },
      setHistory: update => { state.history = update(state.history); },
      setGeneratedContent: update => { state.generatedContent = update(state.generatedContent); },
      setStudentResponses: update => { responses = update(responses); },
    };
    const handlers = createHostHandlers(scope);
    scope.onUpdateResource = handlers.onUpdateResource;
    const el = render(SentenceFramesView, viewProps({
      generatedContent: resource, isTeacherMode: true, isEditingScaffolds: true, studentResponses: responses,
      handleScaffoldTextChange: handlers.handleScaffoldTextChange, handleScaffoldChange: handlers.handleScaffoldChange,
    }));
    act(() => el.querySelector('[data-scaffolds-remove="' + index + '"]').click());
    expect(state.generatedContent.data.items).toEqual(prompts.filter((_, i) => i !== index));
    expect(state.history[0]).toEqual(state.generatedContent);
    expect(responses.A).toEqual({ ...metadata, ...expected });
    expect(responses.B).toBe(other);
  });

  it('does not shift answers when the corresponding prompt edit was rejected', () => {
    const scope = { generatedContent: tiered, onUpdateResource: vi.fn(() => false), setStudentResponses: vi.fn() };
    createHostHandlers(scope).handleScaffoldTextChange('items', tiered.data.items.slice(1), { removedIndex: 0 });
    expect(scope.onUpdateResource).toHaveBeenCalledOnce();
    expect(scope.setStudentResponses).not.toHaveBeenCalled();
  });

  it.each([true, false])('inserts into the visible tier even after focusing a different prompt (%s)', focusFirst => {
    const handleStudentInput = vi.fn();
    const el = render(SentenceFramesView, viewProps({
      generatedContent: tiered, handleStudentInput, studentResponses: { A: { 0: 'ice', 2: 'liquid' } },
    }));
    if (focusFirst) act(() => el.querySelector('textarea').focus());
    act(() => el.querySelector('[data-tier-filter="bridging"]').click());
    act(() => el.querySelector('[data-scaffold-word-bank] button').click());
    expect(handleStudentInput).toHaveBeenCalledExactlyOnceWith('A', 2, 'liquid water');
  });

  it('counts the same words as the portfolio, excluding unselected prompts and other modes', () => {
    const responses = { 0: 'ice', 1: 'water', 'paragraph-1': 'heat' };
    const el = render(SentenceFramesView, viewProps({ generatedContent: tiered, studentResponses: { A: responses } }));
    expect(SentenceFramesView.helpers.scaffoldAuditDraft(tiered.data, responses).usedWordBank).toEqual([]);
    expect(el.querySelector('[data-scaffold-word-bank-count]').textContent).toContain('0/2');
  });

  it('inserts a word into the open revision without editing a hidden response', () => {
    const handleStudentInput = vi.fn();
    const session = { isOpen: true, status: 'revision', resourceId: 'A', sessionId: 's1', draftText: 'Use ice now' };
    const setGradingSession = vi.fn();
    const el = render(SentenceFramesView, viewProps({
      generatedContent: tiered, handleStudentInput, gradingSession: session, setGradingSession, DraftFeedbackInterface,
    }));
    const draft = el.querySelector('[data-help-key="mastery_draft_input"]');
    draft.setSelectionRange(4, 7);
    act(() => el.querySelector('[data-scaffold-word-bank] button').click());
    expect(handleStudentInput).not.toHaveBeenCalled();
    const update = setGradingSession.mock.calls[0][0];
    expect(update(session).draftText).toBe('Use water now');
    const newer = { ...session, sessionId: 's2' };
    expect(update(newer)).toBe(newer);
  });

  it.each([{ score: 0, grade: 'B' }, { grade: 0 }])('exports a numeric zero teacher override (%j)', teacherOverride => {
    const html = SentenceFramesView.helpers.scaffoldBuildPortfolioHtml({ data: tiered.data, teacherOverride });
    const page = new DOMParser().parseFromString(html, 'text/html');
    expect(page.querySelector('.override-card')?.textContent).toContain('Final Grade: 0');
  });
});

describe('Mastery Check draft stays with its own scaffold', () => {
  it('hides a draft started on scaffold A while scaffold B is shown', () => {
    const session = { isOpen: true, status: 'writing', draftText: 'Draft for A', resourceId: 'A', sessionId: 's1' };
    const onB = render(SentenceFramesView, viewProps({ generatedContent: paragraph('B'), gradingSession: session }));
    expect(onB.querySelector('[data-draft]')).toBeNull();
    expect(onB.querySelector('input')).not.toBeNull();
    act(() => root.render(React.createElement(SentenceFramesView, viewProps({ generatedContent: paragraph('A'), gradingSession: session }))));
    expect(container.querySelector('[data-draft]').getAttribute('data-draft')).toBe('Draft for A');
  });

  it('launch records the scaffold id and a relaunch does not wipe an open draft', () => {
    const setGradingSession = vi.fn();
    const scope = { generatedContent: paragraph('A'), studentResponses: {}, gradingSession: { isOpen: false }, setGradingSession };
    createHostHandlers(scope).launchGradingSession();
    expect(setGradingSession).toHaveBeenCalledWith(expect.objectContaining({ isOpen: true, resourceId: 'A', draftCount: 1 }));
    setGradingSession.mockClear();
    createHostHandlers({ ...scope, gradingSession: { isOpen: true, status: 'revision', resourceId: 'A', draftText: 'half done' } }).launchGradingSession();
    expect(setGradingSession).not.toHaveBeenCalled();
  });
});

function gradingHost({ session, active, history, result, awarded }) {
  const state = { session, responses: { A: { 'paragraph-1': 'oxygen' }, B: { 'paragraph-1': 'carbon dioxide' } } };
  const scope = {
    gradingSession: session, generatedContent: active, sourceTopic: 'Plants',
    _resourceMutationStateRef: { current: { history, generatedContent: active, get gradingSession() { return state.session; } } },
    setStudentResponses: update => { state.responses = update(state.responses); },
    setConfirmDialog: dialog => { state.confirm = dialog.onConfirm; },
    setGradingSession: value => { state.session = typeof value === 'function' ? value(state.session) : value; },
    handleMasteryGrading: vi.fn(async (text, rubric, topic, draftCount) => ({ ...result, draftCount })),
    handleScoreUpdate: vi.fn(() => awarded),
    playSound: vi.fn(), addToast: vi.fn(), warnLog: vi.fn(), t: key => key
  };
  return { state, scope, submit: createHostHandlers(scope).submitGradingSession };
}

describe('Mastery Check grading uses the session scaffold, counts drafts and reports the real award', () => {
  const A = paragraph('A', { rubric: 'RUBRIC-A' });
  const B = paragraph('B', { rubric: 'RUBRIC-B' });

  it('keeps a draft and rubric on the selected copy when two imports reuse an id', async () => {
    const source = fs.readFileSync('AlloFlowANTI.txt', 'utf8');
    const api = new Function('window', sliceBetween(source, '// BEGIN ALLO_ARTIFACT_INSTANCE_IDENTITY', '// END ALLO_ARTIFACT_INSTANCE_IDENTITY') + '\nreturn window.AlloArtifactIdentity;')({ crypto });
    const [first, second] = api.normalizeArtifactInstanceIds([{ ...A }, { ...B, id: A.id }]);
    const key = api.getArtifactResponseId(second);
    const h = gradingHost({ session: { isOpen: false }, active: second, history: [first, second], result: { status: 'mastery', rawScore: 93 } });
    h.scope.getArtifactResponseId = api.getArtifactResponseId;
    h.state.responses = { A: h.state.responses.A, [key]: h.state.responses.B };
    h.scope.studentResponses = h.state.responses;
    createHostHandlers(h.scope).launchGradingSession();
    h.scope.gradingSession = h.state.session;
    expect(h.state.session.draftText).toBe('Plants need carbon dioxide to grow.');
    const el = render(SentenceFramesView, viewProps({ generatedContent: first, gradingSession: h.state.session }));
    expect(el.querySelector('[data-draft]')).toBeNull();
    await h.submit();
    expect(h.scope.handleMasteryGrading.mock.calls[0][1]).toBe('RUBRIC-B');
    expect(h.scope.handleScoreUpdate).toHaveBeenCalledWith(100, 'Supported Draft', key);
    expect(h.state.responses[key].__masteryDraft.draftText).toBe('Plants need carbon dioxide to grow.');
    expect(h.state.responses.A).toEqual({ 'paragraph-1': 'oxygen' });
    createHostHandlers(h.scope).handleResetScaffolds();
    h.state.confirm();
    expect(h.state.responses).toEqual({ A: { 'paragraph-1': 'oxygen' } });
  });

  it('grades a revision against its own rubric, as attempt 2, and awards XP to that scaffold', async () => {
    const session = { isOpen: true, status: 'revision', draftText: 'Plants need carbon dioxide.', draftCount: 1, resourceId: 'A', sessionId: 's1' };
    const h = gradingHost({ session, active: B, history: [A, B], result: { status: 'mastery', rawScore: 91, gradingDetails: { rawScore: 91 } }, awarded: 0 });
    await h.submit();
    expect(h.scope.handleMasteryGrading).toHaveBeenCalledWith('Plants need carbon dioxide.', 'RUBRIC-A', 'Plants', { draftCount: 2, previousDraft: '' });
    expect(h.scope.handleScoreUpdate).toHaveBeenCalledWith(100, 'Supported Draft', 'A');
    expect(h.state.session).toMatchObject({ status: 'mastery', draftCount: 2, finalScore: 91, xpAwarded: 0 });
    expect(h.scope.addToast.mock.calls.map(call => call[0]).join(' ')).not.toContain('+100 XP');
  });

  it('keeps the submitted draft in the revision box and advances the draft number', async () => {
    const session = { isOpen: true, status: 'writing', draftText: 'First try.', draftCount: 1, resourceId: 'A', sessionId: 's1' };
    const h = gradingHost({ session, active: A, history: [A], result: { status: 'revision', rawScore: 60, gradingDetails: { rawScore: 60 } } });
    await h.submit();
    expect(h.state.session).toMatchObject({ status: 'revision', draftCount: 1, previousDraft: 'First try.', draftText: 'First try.' });
    const second = gradingHost({ session: { ...h.state.session, draftText: 'Second try.' }, active: A, history: [A], result: { status: 'revision', rawScore: 70, gradingDetails: { rawScore: 70 } } });
    await second.submit();
    expect(second.scope.handleMasteryGrading.mock.calls[0][3]).toEqual({ draftCount: 2, previousDraft: 'First try.' });
    expect(second.state.session).toMatchObject({ draftCount: 2, previousDraft: 'Second try.' });
  });

  it('drops a late grade for a session that was replaced meanwhile', async () => {
    const session = { isOpen: true, status: 'writing', draftText: 'Old draft.', draftCount: 1, resourceId: 'A', sessionId: 's1' };
    const h = gradingHost({ session, active: A, history: [A], result: { status: 'mastery', rawScore: 95, gradingDetails: { rawScore: 95 } } });
    const pending = h.submit();
    const replacement = { isOpen: true, status: 'writing', draftText: 'New scaffold draft', draftCount: 1, resourceId: 'B', sessionId: 's2' };
    h.state.session = replacement;
    await pending;
    expect(h.state.session).toBe(replacement);
    expect(h.state.responses.A.__masteryDraft).toBeUndefined();
    expect(h.scope.handleScoreUpdate).not.toHaveBeenCalled();
    expect(h.scope.addToast).not.toHaveBeenCalled();
  });

  it.each(['cleared', 'closed', 'edited', 'failed'])('ignores a late reply after the draft was %s', async change => {
    const session = { isOpen: true, status: 'writing', draftText: 'Plants need oxygen.', resourceId: 'A', sessionId: 's1' };
    const h = gradingHost({ session, active: A, history: [A], result: { status: 'mastery', rawScore: 97 } });
    if (change === 'failed') h.scope.handleMasteryGrading.mockRejectedValueOnce(new Error('Service unavailable'));
    const pending = h.submit();
    expect(h.scope.handleMasteryGrading).toHaveBeenCalledOnce();
    h.state.session = change === 'cleared' ? null : change === 'edited'
      ? { ...session, draftText: 'A different response.' } : { ...session, isOpen: false };
    const current = h.state.session;
    await pending;
    expect(h.state.session).toBe(current);
    expect(h.state.responses.A).toEqual({ 'paragraph-1': 'oxygen' });
    expect(h.scope.handleScoreUpdate).not.toHaveBeenCalled();
    expect(h.scope.addToast).not.toHaveBeenCalled();
    expect(h.scope.playSound).not.toHaveBeenCalled();
  });

  it.each(['removed', 'reopened'])('ignores a late grade and reset when a same-id assignment was %s', async reason => {
    const active = { ...A, _artifactInstanceId: 'artifact-original' };
    const session = { isOpen: true, status: 'writing', draftText: 'Plants need oxygen.', resourceId: 'A', instanceId: active._artifactInstanceId, sessionId: 's1' };
    const h = gradingHost({ session, active, history: [active], result: { status: 'mastery', rawScore: 97 } });
    h.scope.workspaceReplacementGenerationRef = { current: 1 };
    const pending = h.submit();
    createHostHandlers(h.scope).handleResetScaffolds();
    const live = h.scope._resourceMutationStateRef.current;
    if (reason === 'reopened') h.scope.workspaceReplacementGenerationRef.current++;
    else {
      live.generatedContent = { ...active, _artifactInstanceId: 'artifact-replaced' };
      live.history = [live.generatedContent];
    }
    h.state.responses = { A: { 'paragraph-1': 'new work' } };
    h.state.confirm();
    await pending;
    expect(h.state.responses).toEqual({ A: { 'paragraph-1': 'new work' } });
    expect(h.scope.handleScoreUpdate).not.toHaveBeenCalled();
    expect(h.scope.addToast).not.toHaveBeenCalled();
  });

  it('a confirmed reset clears only this draft and a delayed grade cannot restore it', async () => {
    const session = { isOpen: true, status: 'writing', draftText: 'Plants need oxygen.', resourceId: 'A', sessionId: 's1' };
    const h = gradingHost({ session, active: A, history: [A, B], result: { status: 'mastery', rawScore: 97 } });
    const pending = h.submit();
    createHostHandlers(h.scope).handleResetScaffolds();
    expect(h.state.responses.A).toBeDefined();
    h.state.confirm();
    await pending;
    expect(h.state.responses).toEqual({ B: { 'paragraph-1': 'carbon dioxide' } });
    expect(h.state.session).toMatchObject({ isOpen: false, draftText: '', feedback: null });
    expect(h.scope.handleScoreUpdate).not.toHaveBeenCalled();
    expect(h.scope.addToast).toHaveBeenCalledTimes(1);
  });

  it('resetting B leaves the open draft for A alone', () => {
    const session = { isOpen: true, status: 'revision', draftText: 'In progress.', resourceId: 'A', sessionId: 's1' };
    const h = gradingHost({ session, active: B, history: [A, B] });
    createHostHandlers(h.scope).handleResetScaffolds();
    h.state.confirm();
    expect(h.state.session).toBe(session);
    expect(h.state.responses.B).toBeUndefined();
  });
});

describe('mastery screen shows the actual score and award', () => {
  it('shows the graded score and +0 XP on a repeat mastery, not 100 and +200', () => {
    const el = render(DraftFeedbackInterface, { status: 'mastery', gradingDetails: { rawScore: 88, feedback: {} }, draftCount: 2, finalScore: 88, xpEarned: 0, onCancel: vi.fn(), setDraftText: vi.fn(), draftText: '' });
    const text = el.textContent;
    expect(text).toContain('88');
    expect(text).toContain('+0');
    expect(text).not.toContain('+200');
    expect(text).not.toMatch(/mastery\.final_score100/);
  });
});

describe('rubric generation is teacher-only and bound to its scaffold', () => {
  it('students and parents get no Generate or Regenerate Rubric button; teachers do', () => {
    const withRubric = paragraph('A', { rubric: '| a | b |' });
    const student = render(SentenceFramesView, viewProps({ generatedContent: withRubric, isTeacherMode: false }));
    expect(buttonTexts(student).some(text => /Rubric|Checklist/.test(text))).toBe(false);
    act(() => root.render(React.createElement(SentenceFramesView, viewProps({ generatedContent: withRubric, isTeacherMode: true, isParentMode: true }))));
    expect(buttonTexts(container).some(text => /Regenerate/.test(text))).toBe(false);
    act(() => root.render(React.createElement(SentenceFramesView, viewProps({ generatedContent: withRubric, isTeacherMode: true, t: key => key === 'scaffolds.regenerate_rubric' ? 'REGEN-X' : key }))));
    expect(buttonTexts(container)).toContain('REGEN-X');
  });

  it('the handler refuses to run for a student', async () => {
    const callGemini = vi.fn();
    await createHostHandlers({ generatedContent: paragraph('A'), isTeacherMode: false, callGemini, setIsGeneratingRubric: vi.fn(), addToast: vi.fn(), t: k => k, warnLog: vi.fn(), setError: vi.fn() }).handleGenerateRubric();
    expect(callGemini).not.toHaveBeenCalled();
  });

  function rubricHost(A, B) {
    const state = { history: [A, B], generatedContent: A };
    const ref = { current: state };
    let release;
    const scope = {
      _resourceMutationStateRef: ref, isTeacherMode: true, generatedContent: A, gradeLevel: '5th Grade',
      _alloArtifactMatchesInstanceId: (item, id) => item._artifactInstanceId === id,
      setHistory: fn => { state.history = fn(state.history); },
      setGeneratedContent: value => { state.generatedContent = typeof value === 'function' ? value(state.generatedContent) : value; },
      setIsGeneratingRubric: vi.fn(), addToast: vi.fn(), t: k => k, warnLog: vi.fn(), setError: vi.fn(),
      callGemini: vi.fn(() => new Promise(resolve => { release = resolve; }))
    };
    scope.onUpdateResource = createHostHandlers(scope).onUpdateResource;
    return { state, scope, run: () => createHostHandlers(scope).handleGenerateRubric(), release: value => release(value) };
  }

  it('a late rubric lands on its own scaffold without pulling the view back', async () => {
    const A = paragraph('A'), B = paragraph('B');
    const h = rubricHost(A, B);
    const pending = h.run();
    h.state.generatedContent = B;
    h.release('| Criteria | 1 |');
    await pending;
    expect(h.state.generatedContent.id).toBe('B');
    expect(h.state.history[0].data.rubric).toBe('| Criteria | 1 |');
    expect(h.state.history[1].data.rubric).toBeUndefined();
  });

  it('applies a generated rubric to only the requested copy of identical imported prompts', async () => {
    const first = { ...paragraph('A'), _artifactInstanceId: 'artifact-original' };
    const second = { ...paragraph('A'), _artifactInstanceId: 'artifact-repeated' };
    const h = rubricHost(first, second);
    const pending = h.run();
    h.state.generatedContent = second;
    h.release('New rubric');
    await pending;
    expect(h.state.history[0].data.rubric).toBe('New rubric');
    expect(h.state.history[1]).toBe(second);
    expect(h.state.generatedContent).toBe(second);
  });

  it('a late rubric is discarded when the teacher edited that scaffold meanwhile', async () => {
    const A = paragraph('A'), B = paragraph('B');
    const h = rubricHost(A, B);
    const pending = h.run();
    h.state.generatedContent = B;
    h.state.history = [{ ...A, data: { ...A.data, text: 'Plants need [a gas] and [water].' } }, B];
    h.release('| Criteria | 1 |');
    await pending;
    expect(h.state.history[0].data.text).toBe('Plants need [a gas] and [water].');
    expect(h.state.history[0].data.rubric).toBeUndefined();
    expect(h.state.generatedContent.id).toBe('B');
    expect(h.scope.addToast).toHaveBeenCalledWith(expect.any(String), 'warning');
  });
});

describe('scaffold content and presentation', () => {
  it('citations and Markdown links are not blanks', () => {
    const parts = SentenceFramesView.paragraphParts('Water [boils] at 100 C [1] and [see this](https://example.org) [2, 3].');
    expect(parts.filter(part => part.responseKey).map(part => part.text)).toEqual(['[boils]']);
    expect(SentenceFramesView.paragraphParts('The [first] and [second] ideas.').filter(part => part.responseKey).map(part => part.responseKey)).toEqual(['paragraph-1', 'paragraph-3']);
  });

  it('discussion prompts get a response placeholder, not "complete the sentence"', () => {
    const content = { id: 'D', type: 'sentence-frames', meta: 'Discussion Prompts - English', data: { mode: 'list', items: [{ text: 'Why do leaves change color?' }] } };
    const el = render(SentenceFramesView, viewProps({ generatedContent: content }));
    expect(el.querySelector('textarea').getAttribute('placeholder')).toBe('Write your response to the question...');
  });

  it('students do not see the teacher UDL banner', () => {
    const el = render(SentenceFramesView, viewProps({ isTeacherMode: false }));
    expect(el.textContent).not.toContain('Action & Expression');
    act(() => root.render(React.createElement(SentenceFramesView, viewProps({ isTeacherMode: true }))));
    expect(container.textContent).toContain('Action & Expression');
  });

  it('cloud scaffold output is normalized and an empty list is an error', () => {
    const normalize = Dispatcher && Dispatcher.normalizeScaffoldContent;
    expect(typeof normalize).toBe('function');
    expect(normalize({ mode: 'list', items: ['Why?', { prompt: 'How?' }, { text: 'What?', text_en: 'What?' }] }, 'Discussion Prompts'))
      .toEqual({ mode: 'list', items: [{ text: 'Why?' }, { prompt: 'How?', text: 'How?' }, { text: 'What?', text_en: 'What?' }], frameType: 'Discussion Prompts' });
    expect(() => normalize({ mode: 'list', items: [null, {}] }, 'Sentence Starters')).toThrow(/Scaffolds JSON/);
    expect(() => normalize({ mode: 'paragraph', text: '  ' }, 'Paragraph Frame')).toThrow(/Scaffolds JSON/);
    // 07ab565373 parses with the prototype-key-stripping _GD_SAFE_JSON_REVIVER before normalizing.
    expect(DISPATCH_SOURCE).toMatch(/content = normalizeScaffoldContent\(JSON\.parse\(cleanJson\(result\), _GD_SAFE_JSON_REVIVER\), frameType\);/);
  });
});
