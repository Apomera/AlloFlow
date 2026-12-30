// Real React mounts for the first-open checker and inline fraction marker.
// Keep the number-line key out of the saved answer. On restore, evaluate
// learner positions with the current rubric instead of trusting a verdict.
import { afterEach, beforeAll, beforeEach, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';
import { React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';

let root, host, grader;
const target = { markers: [{ value: 3 / 8 }], range: { min: 0, max: 1 }, match: 'exact', divisions: 8 };
const problem = { id: 'mark', question: 'Place the stop.', answer: '0.375', manipulativeResponse: { tool: 'numberline', state: target } };
const resource = { id: 'trail', type: 'math', data: { problems: [problem, { id: 'walk', question: 'Find the distance.', answer: '0.025' }] } };
const row = () => host.querySelector('#math-problem-0');
const get = selector => row().querySelector(selector);
const slider = () => get('input[type="range"]');
const button = name => [...row().querySelectorAll('button')].find(b => (b.getAttribute('aria-label') || b.textContent.trim()) === name);
const press = async name => React.act(async () => button(name).click());
const progress = () => host.querySelector('[data-math-progress-bar]').textContent;
const render = async props => React.act(async () => {
  root.render(React.createElement(window.AlloModules.MathView, {
    t: () => '', generatedContent: resource, handleStudentInput: vi.fn(),
    onMathMarker: vi.fn(), handleCheckMathWork: vi.fn(), ...props
  }));
});

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = globalThis.React = React;
  loadAlloModule('math_manipulative_grader_module.js');
  loadAlloModule(process.env.MATH_REVIEW_HELPERS_MODULE || 'math_helpers_module.js');
  loadAlloModule(process.env.MATH_REVIEW_VIEW_MODULE || 'view_math_module.js');
  grader = window.AlloModules.MathManipulativeGrader;
});
beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
});
afterEach(async () => {
  await React.act(async () => root.unmount());
  host.remove();
  window.AlloModules.MathManipulativeGrader = grader;
  delete window.__alloEnsureLazyModule;
  delete window.__alloPromoteModule;
});

function withPosition(n, first, checked) {
  return { trail: { mark: n + '/8', _mathLineWork: { mark: { first, position: n, checked, parts: 8 } } } };
}

it('keeps the original check through a revision and clears old feedback while the marker moves', async () => {
  const changes = [], checkText = vi.fn();
  function Lesson() {
    const [answers, setAnswers] = React.useState({});
    return React.createElement(window.AlloModules.MathView, {
      generatedContent: resource, studentResponses: answers, handleStudentInput: vi.fn(), handleCheckMathWork: checkText,
      onMathMarker(key, data) {
        changes.push([key, data]);
        setAnswers({ trail: { [key]: data.position + '/' + data.parts, _mathLineWork: { [key]: data } } });
      }
    });
  }
  await React.act(async () => root.render(React.createElement(Lesson)));
  expect(button('Check marker').disabled).toBe(true);
  expect(row().textContent).not.toContain('0.375');
  for (let i = 0; i < 4; i++) await press('Move one space toward one');
  expect(slider().getAttribute('aria-valuetext')).toBe('4 of 8 spaces from zero');
  await press('Check marker');
  expect(get('[role="status"]').textContent).toMatch(/4\/8.*toward 0/);
  expect(row().textContent).not.toContain('3/8');
  expect(progress()).toContain('1 checked');
  await press('Revise marker');
  expect(document.activeElement).toBe(slider());
  expect(progress()).not.toContain('1 checked');
  await press('Move one space toward zero');
  expect(get('[role="status"]').textContent).toBe('');
  await press('Check marker');
  expect(get('[role="status"]').textContent).toMatch(/3\/8 = 0\.375.*first marker was at 4\/8/);
  expect(changes.at(-1)).toEqual(['mark', { parts: 8, position: 3, first: 4, checked: true }]);
  expect(checkText).not.toHaveBeenCalled();
  expect(slider().disabled).toBe(true);
  await press('Revise marker');
  expect(document.activeElement).toBe(slider());
});

it('starts at zero without submitting an answer and supports zero as an intentional first choice', async () => {
  const onMathMarker = vi.fn();
  await render({ onMathMarker });
  expect(onMathMarker).not.toHaveBeenCalled();
  await press('Choose zero');
  expect(onMathMarker).toHaveBeenCalledWith('mark', { parts: 8, position: 0, first: null, checked: false });
  await render({ studentResponses: withPosition(0, 0, true) });
  expect(get('[role="status"]').textContent).toMatch(/0\/8.*toward 1/);
});

it('keeps saved positions, ignores saved verdicts and isolates two copies of one worksheet', async () => {
  const work = withPosition(3, 4, true);
  const saved = JSON.parse(JSON.stringify(work.trail));
  saved._mathLineWork.mark.verdict = 'incorrect';
  const props = { mathResourceId: 'copy-A', studentResponses: { 'copy-A': saved } };
  await render(props);
  expect(get('[role="status"]').textContent).toMatch(/3\/8 = 0.375.*4\/8/);
  await render({ ...props, mathResourceId: 'copy-B' });
  expect(progress()).toContain('0 / 2');
  expect(slider().value).toBe('0');
  expect(get('[role="status"]').textContent).toBe('');
  const changed = { ...problem, answer: '1/2', manipulativeResponse: { tool: 'numberline', state: { ...target, markers: [0.5] } } };
  await render({ ...props, generatedContent: { ...resource, data: { problems: [changed] } } });
  expect(get('[role="status"]').textContent).toContain('toward 1');
  expect(get('[role="status"]').textContent).not.toContain('0.375');
});

it('keeps conflicting written and visual keys out of grading, including when an old position was checked', async () => {
  const work = withPosition(3, 4, true);
  const conflict = { ...problem, answer: '0.38' };
  const yesterday = { ...resource, data: { problems: [conflict] } };
  await render({ generatedContent: yesterday, studentResponses: work });
  expect(slider()).toBeNull();
  expect(get('textarea').value).toBe('3/8');
  expect(row().textContent).toContain('needs a written answer');
  expect(row().textContent).not.toContain('0.38');
  expect(row().textContent).not.toContain('first marker');
  await render({ generatedContent: yesterday, isTeacherMode: true });
  expect(row().textContent).toContain('8 equal spaces');
  const position = window.AlloModules.MathHelpers.unitLinePosition;
  expect(position('1/3', 3)).toBe(1);
  expect(position('0.3333333333333333', 3)).toBeNull();
  expect(position('5/0', 8)).toBeNull();
  expect(position('0', 8)).toBe(0);
  expect(position('100%', 8)).toBe(8);
  expect(position('١٢٫٥٪', 8)).toBe(1);
  expect(position('0,625', 8)).toBe(5);
  expect(position('0.38', 8)).toBeNull();
});

it('loads localized answer notation on a cold start and keeps a focused field even when the parser finishes', async () => {
  const parser = window.AlloModules.MathHelpers;
  const withKey = answer => ({ ...resource, data: { problems: [{
    ...problem, answer, manipulativeResponse: { tool: 'numberline', state: { ...target, markers: [0.5] } }
  }] } });
  let done;
  const pending = new Promise(resolve => { done = resolve; });
  window.__alloEnsureLazyModule = vi.fn(() => pending);
  delete window.AlloModules.MathHelpers;
  try {
    await render({ generatedContent: withKey('1/2') });
    expect(slider()).not.toBeNull();
    expect(window.__alloEnsureLazyModule).not.toHaveBeenCalled();
    await render({ generatedContent: withKey('٥٠٪') });
    expect(window.__alloEnsureLazyModule.mock.calls[0][0]).toBe('MathHelpersModule');
    const input = get('textarea');
    expect(get('[data-math-checker-loading]')).not.toBeNull();
    await React.act(async () => input.focus());
    await React.act(async () => {
      window.AlloModules.MathHelpers = parser;
      done(parser);
      await pending;
    });
    expect(document.activeElement).toBe(input);
    await press('Use the interactive tool');
    expect(document.activeElement).toBe(slider());
  } finally {
    window.AlloModules.MathHelpers = parser;
  }
});

it('retargets compatible teacher edits in history and on screen, and clears only this learner marker', () => {
  const original = { ...resource, data: { problems: [problem] } };
  let active = original, history = [original], work = withPosition(3, 4, true);
  work.trail._mathLineWork.second = { first: 2, position: 2, parts: 3, checked: true };
  work.trail.second = '2/3';
  const untouched = JSON.parse(JSON.stringify(work));
  const probe = new Function('window', readFileSync('host_handlers_source.jsx', 'utf8') + '\nreturn createHostHandlers;')(window);
  const handlers = probe({
    get generatedContent() { return active; }, isTeacherMode: true,
    getMathResourceStateKey: res => res.id, mathActiveResourceKeyRef: { current: 'trail' },
    setGeneratedContent: fn => { active = fn(active); }, setHistory: fn => { history = fn(history); },
    setStudentResponses: fn => { work = fn(work); }, setMathCheckResults: vi.fn(), setMathHintData: vi.fn(), setMathStudentAnswers: vi.fn()
  });
  handlers.handleMathProblemEdit(0, 'answer', '5/8', null, 'mark', 'trail');
  expect(active.data.problems[0].manipulativeResponse.state.markers).toEqual([{ value: 0.625 }]);
  expect(history[0]).toEqual(active);
  expect(original.data.problems[0].manipulativeResponse.state.markers).toEqual([{ value: 0.375 }]);
  expect(work.trail).toEqual({ second: '2/3', _mathLineWork: { second: untouched.trail._mathLineWork.second } });
  handlers.handleMathProblemEdit(0, 'answer', '0.38', null, 'mark', 'trail');
  expect(active.data.problems[0].answer).toBe('0.38');
  handlers.handleMathProblemEdit(0, 'answer', '0', null, 'mark', 'trail');
  expect(active.data.problems[0].manipulativeResponse.state.markers).toEqual([{ value: 0 }]);
  expect(history[0]).toEqual(active);
});

it('does not claim a check for a draft or for a typed answer that differs from its saved position', async () => {
  const work = withPosition(5, 4, false);
  await render({ studentResponses: work });
  expect(slider().value).toBe('5');
  expect(progress()).not.toContain('1 checked');
  await render({ studentResponses: { trail: { ...work.trail, mark: '3/8' } } });
  expect(slider()).toBeNull();
  expect(get('textarea').value).toBe('3/8');
  expect(progress()).not.toContain('1 checked');
});

it('does not derive a denominator from the key, hide self-grade fields or replace a multi-marker task', async () => {
  for (const changes of [{ divisions: undefined }, { divisions: 3 }, { divisions: 100 }, { markers: [0.5, 0.375] }, { match: 'estimate' }]) {
    const line = { ...problem, manipulativeResponse: { tool: 'numberline', state: { ...target, ...changes } } };
    await render({ generatedContent: { ...resource, data: { problems: [line] } },
      setStemLabTool: vi.fn(), setShowStemLab: vi.fn(), setStemLabTab: vi.fn(), setLabToolData: vi.fn() });
    expect(slider()).toBeNull();
    expect(button('Open Number Line')).toBeTruthy();
  }
  await render({ mathSelfGradeMode: true, setMathStudentAnswers: vi.fn() });
  expect(slider()).toBeNull();
  expect(get('input[type="text"]')).not.toBeNull();
  expect(row().textContent).not.toContain('0.375');
});

it('lets keyboard users choose text or return to the line without losing focus', async () => {
  await render({});
  await press('Type an answer instead');
  expect(document.activeElement).toBe(get('textarea'));
  await press('Use the interactive tool');
  expect(document.activeElement).toBe(slider());
});

it('promotes the delayed checker only for relevant practice and leaves a focused fallback in place', async () => {
  delete window.AlloModules.MathManipulativeGrader;
  let release;
  const deferred = new Promise(resolve => { release = resolve; });
  window.__alloPromoteModule = vi.fn();
  window.__alloEnsureLazyModule = vi.fn((_name, load) => { load(); return deferred; });
  await render({ generatedContent: null });
  await render({ generatedContent: { ...resource, data: { problems: [resource.data.problems[1]] } } });
  await render({ mathSelfGradeMode: true });
  expect(window.__alloEnsureLazyModule).not.toHaveBeenCalled();
  await render({});
  expect(window.__alloPromoteModule).toHaveBeenCalledWith('MathManipulativeGraderModule');
  expect(get('[data-math-checker-loading]')).not.toBeNull();
  expect(get('[role="alert"]')).toBeNull();
  const field = get('textarea');
  await React.act(async () => field.focus());
  await React.act(async () => {
    window.AlloModules.MathManipulativeGrader = grader;
    release(grader);
    await deferred;
  });
  expect(get('textarea')).toBe(field);
  expect(document.activeElement).toBe(field);
  await render({ studentResponses: { trail: { mark: '3/8' } } });
  expect(get('textarea').value).toBe('3/8');
  expect(button('Use the interactive tool')).toBeUndefined();
  expect(window.__alloEnsureLazyModule).toHaveBeenCalledTimes(1);
});

it('recovers from a missing checker without scoring or losing the rest of the lesson', async () => {
  delete window.AlloModules.MathManipulativeGrader;
  const onMathMarker = vi.fn();
  window.__alloEnsureLazyModule = vi.fn().mockRejectedValueOnce(new Error('no module')).mockImplementationOnce(() => {
    window.AlloModules.MathManipulativeGrader = grader;
    return Promise.resolve(grader);
  });
  await render({ onMathMarker, studentResponses: { trail: { walk: '1/40' } } });
  expect(get('[role="alert"]').textContent).toContain('checker is unavailable');
  expect(get('textarea')).not.toBeNull();
  await press('Retry');
  expect(slider()).not.toBeNull();
  expect(host.querySelector('#math-problem-1 textarea').value).toBe('1/40');
  expect(onMathMarker).not.toHaveBeenCalled();
});

const createHandlers = new Function('window', readFileSync('host_handlers_source.jsx', 'utf8') + '\nreturn createHostHandlers;')({ AlloModules: {} });

async function getReceipt(work, t = key => key) {
  const resourceKey = 'trail::artifact:copy2';
  const item = { ...resource, _artifactInstanceId: 'copy2' };
  const downloadSubmissionBackup = vi.fn().mockReturnValue({ ok: true });
  const handlers = createHandlers({
    history: [item], generatedContent: item, getMathResourceStateKey: () => resourceKey,
    studentResponses: { [resourceKey]: work, trail: { mark: 'another copy' } }, t,
    sanitizeSubmissionData: items => items, studentNickname: 'Fox', pasteEvents: [], adventureState: { level: 1 },
    alloStableAssignmentId: () => 'assignment', _alloCheckpointRecordsRef: { current: [] }, _alloLedgerRef: { current: null },
    downloadSubmissionBackup, addToast: vi.fn(), setIsSaveActionPulsing: vi.fn()
  });
  expect(await handlers.handleSubmitAssignment('Fox', {})).toMatchObject({ ok: true, delivery: 'download' });
  const payload = JSON.parse(JSON.stringify(downloadSubmissionBackup.mock.calls[0][0]));
  expect(payload.content.map(item => item.id)).toEqual([resourceKey]);
  expect(payload.responses).toEqual(payload.answers);
  expect(Object.keys(payload.answers)).toEqual([resourceKey]);
  return { receipt: payload, id: resourceKey };
}

it('delivers first and latest positions for the right lesson copy as evidence, with exactly one answer and no grade', async () => {
  const work = withPosition(3, 4, true).trail;
  Object.assign(work._mathLineWork.mark, { verdict: 'correct', score: 100, target: 0.375, feedback: 'untrusted' });
  const { receipt, id } = await getReceipt(work);
  expect(receipt.answers[id]).toEqual({ mark: '3/8' });
  expect(receipt.mathCheckResults).toEqual({
    [id]: { mark: { marker: { position: 3, parts: 8, first: 4, checked: true }, feedback: 'First marker 4/8. Latest marker 3/8.' } }
  });
  expect(work._mathLineWork.mark.first).toBe(4);
  const audit = window.AlloModules.MathView.helpers.mathAuditWork(resource.data.problems, receipt.answers[id], receipt.mathCheckResults[id], {}, id);
  expect(audit.rows[0]).toMatchObject({ studentWork: '3/8', feedback: 'First marker 4/8. Latest marker 3/8.', verdict: null, score: null });
  expect(audit).toMatchObject({ attemptedCount: 1, checkedCount: 0, correctCount: 0 });
});

it('distinguishes a revised draft from a check and preserves a first position at zero', async () => {
  const { receipt, id } = await getReceipt(withPosition(5, 0, false).trail, key => key === 'math.line_draft' ? 'Inicio {first}. Borrador {current}.' : key);
  expect(receipt.mathCheckResults[id].mark.feedback).toBe('Inicio 0/8. Borrador 5/8.');
  expect(receipt.mathCheckResults[id].mark.marker.checked).toBe(false);
  const fresh = await getReceipt(withPosition(5, null, false).trail);
  expect(fresh.receipt.mathCheckResults).toBeUndefined();
  expect(fresh.receipt.answers[id]).toEqual({ mark: '5/8' });
});

it('drops stale and invalid marker metadata and preserves a literal legacy question with the reserved name', async () => {
  const work = { mark: '3/8', a: '1/8', b: '0/1', c: '1/8', d: '1/8', e: '25/8', _mathLineWork: {} };
  const valid = { position: 1, first: 0, parts: 8, checked: true };
  work._mathLineWork = { mark: valid, a: { ...valid, first: -1 }, b: { ...valid, parts: 1, position: 0 },
    c: { ...valid, first: 0.4 }, d: { ...valid, checked: 'yes' }, e: { ...valid, position: 25 }, missing: valid };
  const { receipt, id } = await getReceipt(work);
  expect(receipt.mathCheckResults).toBeUndefined();
  expect(receipt.answers[id]).not.toHaveProperty('_mathLineWork');
  const old = await getReceipt({ _mathLineWork: 'the answer' });
  expect(old.receipt.answers[id]).toEqual({ _mathLineWork: 'the answer' });
});
