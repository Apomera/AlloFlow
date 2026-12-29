// Follow a single response through Directions, local save, practice and a
// downloaded hand-in. No real learner files, network or model calls.
import { beforeAll, afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';

const host = readFileSync(process.env.MATH_REVIEW_HOST || 'AlloFlowANTI.txt', 'utf8');
function section(start, end) {
  const a = host.indexOf(start), b = host.indexOf(end, a + start.length);
  if (a < 0 || b < 0) throw Error('Missing section ' + start);
  return host.slice(a, b);
}
const identity = section('// BEGIN ALLO_ARTIFACT_INSTANCE_IDENTITY', '// END ALLO_ARTIFACT_INSTANCE_IDENTITY');
const goals = section('function _alloNormalizeDirectionsData(', 'let globalAudioCtx');
const { api, record, evaluate } = new Function('window', identity + goals +
  '\nreturn { api:window.AlloArtifactIdentity, record:_alloWithMathPractice, evaluate:_alloEvaluateObjectives };')({});
const originalApi = window.AlloArtifactIdentity;
const item = { id: 'garden', type: 'math', title: 'Trail', _artifactInstanceId: 'artifact-lesson-first',
  data: { problems: [{ id: 'mark', question: 'Where?', answer: '3/8' }, { question: 'Distance?', answer: '0.025' }] } };
const owner = api.getArtifactResponseId(item);
const [, gap] = api.mathProblemKeys(item, owner);
const status = (resource, work) => evaluate([{ id: 'goal', kind: 'responded', resourceRef: resource.id }],
  { resources: [resource], studentResponses: work }, {})[0];
const checked = (work = '1/40') => record({ [gap]: work }, gap, { kind: 'check', work, hintsUsed: 1, credited: true });
const all = window.AlloModules = window.AlloModules || {};
let el, root, math;
beforeAll(() => {
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t: key => key });
  window.AlloArtifactIdentity = api;
  window.AlloIcons = window.AlloIcons || {};
  for (const file of ['math_helpers', 'view_math', 'host_handlers', 'teacher']) {
    new Function(readFileSync((process.env.MATH_REVIEW_DIR || '') + file + '_module.js', 'utf8'))();
  }
  math = all.MathView;
});
afterEach(async () => {
  if (root) await React.act(async () => root.unmount());
  el?.remove();
  root = null;
  all.MathView = math;
  vi.restoreAllMocks();
});
afterAll(() => { window.AlloArtifactIdentity = originalApi; });
async function mount(component, props) {
  if (!root) {
    el = document.createElement('div');
    document.body.appendChild(el);
    root = ReactDOMClient.createRoot(el);
  }
  await React.act(async () => root.render(React.createElement(component, props)));
  return el;
}

describe('Math goals and project ownership', () => {
  it('agrees with the active view key and keeps two copies of the same worksheet distinct', () => {
    const other = { ...item, _artifactInstanceId: 'artifact-lesson-other' };
    expect(gap).toBe(math.helpers.mathProblemKey(item.data.problems[1], 1, owner));
    const work = { [owner]: { ...checked(), mark: '0' } };
    expect(status(item, work)).toMatchObject({ done: true, progressText: '2/2' });
    expect(status({ ...item, id: owner }, work).done).toBe(true);
    expect(status(other, work).done).toBe(false);
    expect(status(item, { [owner]: { ...work[owner], [gap]: '  ' } }).progressText).toBe('1/2');
    expect(status(item, { [owner]: { _mathPractice: checked()._mathPractice, _mathLineWork: {}, mark: {} } }).progressText).toBe('0/2');
  });
  it('keeps legacy numeric rows, explicit numeric ids, zero and duplicate ids unambiguous', () => {
    const res = { ...item, data: { problems: [{}, { id: '0' }, { id: '0' }] } };
    const keys = api.mathProblemKeys(res, owner);
    expect(status(res, { [owner]: { 0: 'zero' } }).progressText).toBe('1/3');
    expect(status(res, { [owner]: { [keys[0]]: 0, 0: 'a', [keys[2]]: 'b' } }).progressText).toBe('3/3');
    expect(status(item, { [owner]: { 0: 0, 1: '1/40' } }).done).toBe(true);
    expect(status({ ...item, data: { problem: 'One plus two?', answer: '3' } }, { [owner]: { 0: 3 } }).done).toBe(true);
  });
  it('migrates nested evidence with legacy keys and leaves the original object untouched', () => {
    const first = api.projectResponseHistory([item], {})[0];
    const [, legacy] = api.mathProblemKeys(item, item.id);
    const old = { [item.id]: { [legacy]: '1/40', _mathPractice: { [legacy]: checked()._mathPractice[gap] } } };
    const moved = api.mathWorkForHistory([item], old);
    expect(moved[owner]?.[gap]).toBe('1/40');
    expect(api.mathPracticeFor(moved[owner], gap)).toMatchObject({ checked: true, checks: 1 });
    expect(Object.keys(old.garden._mathPractice)).toEqual([legacy]);
    expect(first.type).toBe('math');
  });
});

describe('Practice, revision and credit', () => {
  it('retains assistance through retry without recording work text, and ignores stale changes', () => {
    const first = record({ [gap]: '0.25' }, gap, { kind: 'check', work: '0.25', hintsUsed: 1 });
    const opened = record(first, gap, { kind: 'solution' });
    const again = record(opened, gap, { kind: 'retry' });
    expect(api.mathPracticeFor(again, gap)).toMatchObject({ checked: false, revised: false, solutionViewed: true });
    const draft = record({ ...again, [gap]: '1/40' }, gap, { kind: 'edit' });
    expect(record(draft, gap, { kind: 'check', work: '0.25' })).toBe(draft);
    const latest = record(draft, gap, { kind: 'check', work: '1/40', credited: true });
    expect(api.mathPracticeFor(latest, gap)).toEqual({
      version: 1, checks: 2, checked: true, hintsUsed: 1, solutionViewed: true, revised: true, credited: true
    });
    expect(JSON.stringify(latest._mathPractice)).not.toMatch(/0\.25|1\/40|feedback|score|verdict|answer/i);
    expect(first._mathPractice[gap].solutionViewed).toBe(false);
    expect(record(latest, gap, { kind: 'solution' })).toBe(latest);
    expect(record({}, gap, { kind: 'hint', hintsUsed: 1 })).toEqual({});
    expect(record({ _mathPractice: 'literal' }, '_mathPractice', { kind: 'edit' })).toEqual({ _mathPractice: 'literal' });
  });
  it('records help only on delivery, without repeating a success alert outside the activity', async () => {
    const onPractice = vi.fn(), addToast = vi.fn();
    let state = {};
    const hint = steps => all.MathHelpers.handleGetMathHint('lesson', 'gap', 'How far?', '2', steps, {
      inlineFeedback: true, mathHintData: state, onPractice, addToast, setMathHintData: update => { state = update(state); }
    });
    await hint([]);
    expect(onPractice).not.toHaveBeenCalled();
    await hint([{ hint: 'Compare the units.', explanation: 'There are two units.' }, { explanation: 'The solution.' }]);
    expect(onPractice).toHaveBeenCalledOnce();
    expect(onPractice.mock.calls[0][0]).toEqual({ kind: 'hint', hintsUsed: 1 });
    expect(state.lesson.gap.hints).toEqual(['Compare the units.']);
    expect(addToast).not.toHaveBeenCalled();
  });
  it('does not double-pay a saved check, restores the assistance floor and records a single event', async () => {
    for (const credited of [true, false]) {
      const scope = 'walk-' + credited;
      const onPractice = vi.fn(), handleScoreUpdate = vi.fn();
      await all.MathHelpers.handleCheckMathWork(scope, 'gap', 'Distance?', '0.025', [], '1/40', {
        practice: { hintsUsed: 1, solutionViewed: true, credited }, handleScoreUpdate, onPractice,
        setMathCheckResults: fn => { fn({}); fn({}); }
      });
      expect(onPractice).toHaveBeenCalledOnce();
      expect(onPractice.mock.calls[0][0]).toMatchObject({ credited: true, hintsUsed: 1, solutionViewed: true });
      if (credited) expect(handleScoreUpdate).not.toHaveBeenCalled();
      else expect(handleScoreUpdate.mock.calls[0][0]).toBe(3);
    }
  });
  it('restores an exact local match, without trusting an imported verdict or prompting the model', async () => {
    const check = vi.fn(), render = work => mount(math, { generatedContent: item, mathResourceId: owner,
      handleCheckMathWork: check, handleStudentInput: vi.fn(), studentResponses: { [owner]: work }, t: () => '' });
    await render(checked());
    expect(el.querySelector('[data-math-feedback]').textContent).toContain('saved answer');
    const wrong = checked('1/4');
    Object.assign(wrong._mathPractice[gap], { verdict: 'correct', score: 100, feedback: 'invented' });
    await render(wrong);
    expect(el.querySelector('[data-math-feedback]')).toBeNull();
    expect(el.querySelector('[data-math-practice-history]').textContent).toMatch(/check again/i);
    expect(el.textContent).not.toContain('invented');
    expect(check).not.toHaveBeenCalled();
    expect(all.MathHelpers.restoresExactMathPractice('0.38', '3/8', 'Distance?')).toBe(false);
    expect(all.MathHelpers.restoresExactMathPractice('4/6', '2/3', 'Simplify 4/6')).toBe(false);
    expect(all.MathHelpers.restoresExactMathPractice('red', 'red', 'What color?')).toBe(false);
  });
});

describe('Teacher review', () => {
  const handIn = async work => {
    const downloadSubmissionBackup = vi.fn(() => ({ ok: true }));
    const h = all.createHostHandlers({
      history: [item], generatedContent: item, getMathResourceStateKey: () => owner, studentResponses: { [owner]: work },
      t: key => key, sanitizeSubmissionData: items => items, studentNickname: 'Fox', pasteEvents: [], adventureState: { level: 1 },
      alloStableAssignmentId: () => 'lesson', _alloCheckpointRecordsRef: { current: [] }, _alloLedgerRef: { current: null },
      downloadSubmissionBackup, addToast: vi.fn(), setIsSaveActionPulsing: vi.fn()
    });
    expect(await h.handleSubmitAssignment('Fox', {})).toMatchObject({ ok: true, delivery: 'download' });
    return JSON.parse(JSON.stringify(downloadSubmissionBackup.mock.calls[0][0]));
  };
  const review = async result => mount(all.MathWorkReviewCard, {
    item: result.content[0], studentName: 'Fox', studentId: 'fox', studentResponses: result.answers,
    mathCheckResults: result.mathCheckResults
  });
  it('keeps receipt details separate from both response aliases and drops unknown, incomplete or malformed records', async () => {
    const sample = checked();
    Object.assign(sample._mathPractice[gap], { feedback: 'hidden', score: 100, selected: 'private', verdict: 'correct' });
    sample._mathPractice.other = sample._mathPractice[gap];
    const hand = await handIn(sample);
    expect(hand.answers[owner]).toEqual({ [gap]: '1/40' });
    expect(hand.responses).toEqual(hand.answers);
    expect(hand.mathCheckResults[owner]).toEqual({ [gap]: {
      practice: { checks: 1, checked: true, revised: false }, hintsUsed: 1, solutionViewed: false
    } });
    for (const patch of [{ version: 2 }, { checks: -1 }, { checks: 1.5 }, { hintsUsed: 9 }, { credited: 1 },
      { solutionViewed: 'true' }, { revised: {} }, { checked: 'yes' }]) {
      const bad = { ...sample, _mathPractice: { [gap]: { ...sample._mathPractice[gap], ...patch } } };
      expect((await handIn(bad)).mathCheckResults).toBeUndefined();
    }
    expect((await handIn({ ...sample, [gap]: '' })).mathCheckResults).toBeUndefined();
    expect((await handIn({ ...sample, _mathPractice: ['hidden'] })).answers).toEqual(hand.answers);
  });
  it.each([true, false])('shows useful guidance with no practice grade, including offline HTML (Math loaded = %s)', async loaded => {
    const sample = checked();
    Object.assign(sample._mathPractice[gap], { checks: 2, revised: true, solutionViewed: true });
    const hand = await handIn({ ...sample, mark: '3/8',
      _mathLineWork: { mark: { parts: 8, first: 4, position: 3, checked: true } } });
    // Student-supplied practice metadata is not a grade.
    Object.assign(hand.mathCheckResults[owner][gap], { score: 100, checked: true, verdict: 'correct' });
    if (!loaded) all.MathView = undefined;
    await review(hand);
    expect(el.textContent).toContain('Checked in practice');
    expect(el.textContent).toContain('First marker 4/8');
    expect(el.textContent).toContain('Revised after checking');
    expect(el.textContent).toContain('Hints recorded · 1');
    expect(el.textContent).toContain('Worked solution opened');
    expect(el.textContent).not.toMatch(/100%|Checked Avg|Unchecked/);
    expect(el.querySelector('[data-math-practice-summary]').textContent).toContain('similar problem');
    const orig = URL.createObjectURL, revoke = URL.revokeObjectURL;
    const download = vi.fn(() => 'blob:math');
    URL.createObjectURL = download;
    URL.revokeObjectURL = vi.fn();
    try {
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
      const save = Array.from(el.querySelectorAll('button')).find(n => /export|portfolio/i.test(n.textContent));
      expect(save).toBeTruthy();
      await React.act(async () => save.click());
      const file = download.mock.calls[0][0];
      const html = await new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.readAsText(file);
      });
      expect(html).toContain('similar problem');
      expect(html).toContain('Revised after checking');
      expect(html).toContain('First marker 4/8');
      expect(html).not.toContain('Checked Avg');
    } finally {
      if (orig) URL.createObjectURL = orig; else delete URL.createObjectURL;
      if (revoke) URL.revokeObjectURL = revoke; else delete URL.revokeObjectURL;
    }
  });
  it('leaves earlier checks visible when a learner reopens the answer for revision', async () => {
    const revised = record(checked(), gap, { kind: 'retry' });
    await review(await handIn(revised));
    expect(el.textContent).toContain('Latest answer needs a check');
    expect(el.textContent).toContain('Practice checks · 1');
    expect(el.textContent).not.toContain('No check recorded · Practice checks');
  });
  it('does not turn missing help records in older files into a zero', async () => {
    await review(await handIn({ [gap]: '1/40' }));
    expect(el.textContent).toContain('Hint history unavailable');
    expect(el.textContent).not.toContain('Hints Used: 0');
  });
});

it('renders plain source safely until the text formatter loads on a cold resume', async () => {
  const require = createRequire(import.meta.url);
  const { transformSync } = require('@babel/core');
  const jsx = section('const processMathHTML = (text) => {', 'const MissionReportCard = React.memo');
  const code = transformSync(jsx, { babelrc: false, configFile: false, plugins: [require('@babel/plugin-transform-react-jsx')] }).code;
  let release;
  const context = { AlloModules: {}, __alloEnsureLazyModule: () => new Promise(r => { release = r; }),
    AlloMathRenderer: { renderToString: () => null } };
  const Symbol = new Function('window', 'React', code + '\nreturn MathSymbol;')(context, React);
  const text = '<img src="not-an-image"> x^2';
  await mount(Symbol, { text });
  expect(el.textContent).toBe(text);
  expect(el.querySelector('img')).toBeNull();
  context.AlloModules.TextPipelineHelpers = { processMathHTML: () => 'x<sup>2</sup>' };
  await React.act(async () => release());
  expect(el.querySelector('sup').textContent).toBe('2');
});
