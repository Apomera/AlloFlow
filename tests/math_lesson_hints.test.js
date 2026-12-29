// Local hints must work in the real handler without exposing a worked
// solution. These tests use only teaching examples and local fixtures.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';
import { React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';

let math, MathView, seq = 0;
beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = globalThis.React = React;
  loadAlloModule(process.env.MATH_REVIEW_HELPERS_MODULE || 'math_helpers_module.js');
  loadAlloModule(process.env.MATH_REVIEW_VIEW_MODULE || 'view_math_module.js');
  math = window.AlloModules.MathHelpers;
  MathView = window.AlloModules.MathView;
});

const steps = [
  { explanation: 'The answer is four.', hint: 'Draw a ten frame.' },
  { explanation: '6 and 4 make 10.', hint: 'Touch each empty box once.' },
  { explanation: 'The missing partner is 4.' }
];
const problem = { id: 'partner', question: 'What goes with six to make ten?', answer: '4', steps };
function hintHarness(config = {}) {
  const id = 'hint-test-' + (++seq);
  const deps = {
    mathHintData: {}, onPractice: vi.fn(), addToast: vi.fn(), warnLog: vi.fn(),
    setMathHintData(update) { deps.mathHintData = update(deps.mathHintData); },
    inlineFeedback: true, ...config
  };
  const hint = async (item = problem) => {
    await math.handleGetMathHint(id, 'a', item.question, item.answer, item.steps, deps);
    return deps.mathHintData[id]?.a;
  };
  return { id, hint, deps };
}

describe('progressive math hints', () => {
  it('offers the exact two optional hints online and offline and only records each once', async () => {
    for (const callGemini of [undefined, vi.fn()]) {
      const { hint, deps } = hintHarness({ callGemini });
      expect(math.mathHintLimit(steps, problem.question, problem.answer, !!callGemini)).toBe(2);
      expect((await hint()).hints).toEqual([steps[0].hint]);
      expect((await hint()).hints).toEqual([steps[0].hint, steps[1].hint]);
      expect((await hint()).count).toBe(2);
      expect(deps.onPractice.mock.calls.map(([event]) => event.hintsUsed)).toEqual([1, 2]);
      if (callGemini) expect(callGemini).not.toHaveBeenCalled();
      expect(deps.addToast).not.toHaveBeenCalled();
    }
  });

  it.each([
    ['Find the area of the rug.', 'shape'], ['Find the median.', 'data'],
    ['What fraction is shown?', 'fraction'], ['What is the unit rate?', 'rate'],
    ['Solve for x.', 'equation'], ['How much altogether?', 'plan']
  ])('uses localized follow-up questions, never the old worked solution for %s', async (question, topic) => {
    const { hint } = hintHarness({ t: key => 'local ' + key });
    const old = { question, answer: '4', steps: [{ explanation: 'There are four.', latex: 'x=4' }] };
    expect((await hint(old)).hints).toEqual(['local math.strategy_' + topic + '_1']);
    expect((await hint(old)).hints[1]).toEqual('local math.strategy_' + topic + '_2');
    expect((await hint(old)).count).toBe(2);
  });

  it('ignores invalid hints, answers and duplicates without moving them into the solution', async () => {
    const old = {
      ...problem, steps: [null, { hint: 4 }, { hint: 'The answer is four.' },
        { hint: '4.' }, { hint: 'Try x = 4' }, { hint: 'not short '.repeat(140) },
        ...steps, steps[1]]
    };
    const { hint } = hintHarness();
    expect((await hint(old)).hints).toEqual([steps[0].hint]);
    expect((await hint(old)).hints).toEqual([steps[0].hint, steps[1].hint]);
    expect(old.steps[6]).toEqual(steps[0]);
  });

  it.each(['x = 4', 'The answer is 4.', '4.0', 'La respuesta es cuatro.'])('rejects a direct service answer (%s) with no penalty', async answer => {
    const { hint, deps } = hintHarness({ callGemini: vi.fn(async () => JSON.stringify({ hint: answer })) });
    const result = await hint({ ...problem, steps: [] });
    expect(result).toMatchObject({ loading: false, hints: [], count: 0 });
    expect(deps.onPractice).not.toHaveBeenCalled();
    expect(deps.addToast).toHaveBeenCalledWith(expect.any(String), 'error');
  });

  it('delivers the two distinct author prompts in every illustrated lesson through the public handler', async () => {
    let n = 0;
    for (const slug of ['area_perimeter_grade4', 'data_and_typical_grade6', 'equal_groups_grade3',
      'fractions_number_line_grade4', 'linear_equations_grade8', 'making_ten_grade1', 'place_value_grade2',
      'proportional_relationships_grade7', 'ratios_real_life_grade6', 'volume_grade5']) {
      const pack = JSON.parse(readFileSync('allopacks/current/' + slug + '.allopack.json', 'utf8'));
      for (const item of pack.history.find(x => x.type === 'math').data.problems) {
        const { hint } = hintHarness();
        const wanted = item.steps.map(x => x.hint).filter(Boolean);
        expect(new Set(wanted).size, item.question).toBe(2);
        expect(wanted.some(x => item.steps.find(s => s.explanation === x))).toBe(false);
        expect((await hint(item)).hints).toEqual([wanted[0]]);
        expect((await hint(item)).hints).toEqual(wanted);
        expect((await hint(item)).hints).toEqual(wanted);
        n++;
      }
    }
    expect(n).toBe(57);
  });
});

const artifact = { type: 'math', id: 'box', data: { problems: [problem] } };
describe('hint editing and access', () => {
  let root, container;
  const render = async (overrides = {}) => React.act(async () => {
    root.render(React.createElement(MathView, {
      t: () => '', generatedContent: artifact, handleStudentInput: vi.fn(),
      handleGetMathHint: vi.fn(), handleCheckMathWork: vi.fn(), ...overrides
    }));
  });
  const find = query => container.querySelector(query);
  const click = async node => React.act(async () => { node.focus(); node.click(); });
  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = ReactDOMClient.createRoot(container);
  });
  afterEach(async () => {
    await React.act(async () => root.unmount());
    container.remove();
  });

  it('loads local field guidance before a first hint without replacing a focused draft', async () => {
    const saved = { offline: window.__alloOfflineOnly, load: window.__alloEnsureLazyModule };
    let release;
    const pending = new Promise(resolve => { release = resolve; });
    window.__alloOfflineOnly = true;
    window.__alloEnsureLazyModule = vi.fn(() => pending);
    delete window.AlloModules.MathHelpers;
    const measurement = { ...artifact, data: { problems: [{ ...problem, answer: '4 cm', question: 'Find the height.' }] } };
    try {
      await render({ generatedContent: measurement, mathSelfGradeMode: true });
      expect(window.__alloEnsureLazyModule).not.toHaveBeenCalled();
      await render({ generatedContent: measurement });
      const field = find('[data-math-practice-input]');
      await React.act(async () => field.focus());
      expect(window.__alloEnsureLazyModule.mock.calls[0][0]).toBe('MathHelpersModule');
      await React.act(async () => {
        window.AlloModules.MathHelpers = math;
        release(math);
        await pending;
      });
      expect(find('[data-math-practice-input]')).toBe(field);
      expect(document.activeElement).toBe(field);
      expect(field.placeholder).toMatch(/unit/);
    } finally {
      window.AlloModules.MathHelpers = math;
      if (saved.offline === undefined) delete window.__alloOfflineOnly;
      else window.__alloOfflineOnly = saved.offline;
      if (saved.load === undefined) delete window.__alloEnsureLazyModule;
      else window.__alloEnsureLazyModule = saved.load;
    }
  });

  it('moves focus to each delivered hint, then back to the answer, even after the last button disappears', async () => {
    await render();
    expect(container.textContent).not.toContain(steps[0].hint);
    for (let i = 0; i < 2; i++) {
      await click(find('[data-math-hint-request]'));
      await render({ mathHintData: { box: { partner: { count: i + 1, hints: steps.slice(0, i + 1).map(s => s.hint) } } } });
      expect(document.activeElement).toBe(find('[data-math-hint="' + i + '"]'));
      expect(document.activeElement.textContent).toContain(steps[i].hint);
      expect(container.textContent).not.toContain(steps[i].explanation);
    }
    expect(find('[data-math-hint-request]')).toBeNull();
    await click(find('[data-math-hint-return]'));
    expect(document.activeElement).toBe(find('[data-math-practice-input]'));
  });

  it('preserves focus after a move away and leaves the assessment free of practice hints', async () => {
    await render();
    await click(find('[data-math-hint-request]'));
    const input = find('[data-math-practice-input]');
    await React.act(async () => input.focus());
    const history = { mathHintData: { box: { partner: { count: 1, hints: [steps[0].hint] } } } };
    await render(history);
    expect(document.activeElement).toBe(input);
    await render({ ...history, mathSelfGradeMode: true });
    expect(find('[data-math-hint-request]')).toBeNull();
    expect(container.textContent).not.toContain(steps[0].hint);
    expect(container.textContent).not.toContain(steps[0].explanation);
  });

  it('sends the original step index and warns about a direct key in the prompt', async () => {
    const handleMathProblemEdit = vi.fn();
    const malformed = { ...problem, steps: [null, {}, { ...steps[0], hint: '4' }, steps[1]] };
    await render({ isTeacherMode: true, isMathEditing: () => true, handleMathProblemEdit,
      generatedContent: { ...artifact, data: { problems: [malformed] } } });
    const field = find('[data-math-step-hint] textarea');
    expect(field.getAttribute('aria-label')).toMatch(/step 1.*problem 1/i);
    expect(find('[data-math-step-hint]').textContent).toContain('hidden');
    await React.act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(field, 'Try drawing it.');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(handleMathProblemEdit).toHaveBeenCalledWith(0, 'step_hint', 'Try drawing it.', 2, 'partner', 'box');
  });

  it('keeps the key, a previous verification, attempts and the neighboring copy intact when a hint changes', () => {
    const build = new Function('window', readFileSync('host_handlers_source.jsx', 'utf8') + '\nreturn createHostHandlers;')(window);
    const other = { ...artifact, id: 'other' };
    const original = { ...artifact, data: { problems: [{ ...problem, _verification: { teacherReviewed: true } }] } };
    let active = original, history = [other, original];
    const reset = vi.fn();
    const deps = { get generatedContent() { return active; }, isTeacherMode: true,
      mathActiveResourceKeyRef: { current: 'box' }, getMathResourceStateKey: item => item.id,
      setGeneratedContent: fn => { active = fn(active); }, setHistory: fn => { history = fn(history); },
      setStudentResponses: reset, setMathCheckResults: reset, setMathStudentAnswers: reset,
      setMathHintData: reset
    };
    const host = build(deps);
    const edit = (value, index = 0, key = 'partner') => host.handleMathProblemEdit(0, 'step_hint', value, index, key, 'box');
    edit('Look at the empty boxes.');
    expect(active.data.problems[0]).toMatchObject({ question: problem.question, answer: '4', _verification: { teacherReviewed: true } });
    expect(active.data.problems[0].steps[0]).toEqual({ ...steps[0], hint: 'Look at the empty boxes.' });
    expect(history[0]).toBe(other);
    expect(history[1]).toEqual(active);
    expect(original.data.problems[0].steps[0].hint).toBe(steps[0].hint);
    edit('');
    const prior = active;
    expect(prior.data.problems[0].steps[0]).toEqual({ explanation: steps[0].explanation });
    edit('Invalid', 40); edit({}); edit('X'.repeat(1001)); edit('Wrong', 0, 'missing');
    deps.isTeacherMode = false;
    edit('Student');
    deps.isTeacherMode = true;
    deps.mathActiveResourceKeyRef.current = 'other';
    edit('Stale');
    expect(active).toBe(prior);
    expect(reset).not.toHaveBeenCalled();
  });
});
