// The practice checker has an inline result. Offline coaching should help
// with the next attempt without disclosing a key or overriding the rubric.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadAlloModule } from './setup.js';
import { React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';

let helpers, sequence = 0;
beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = globalThis.React = React;
  loadAlloModule(process.env.MATH_REVIEW_HELPERS_MODULE || 'math_helpers_module.js');
  loadAlloModule(process.env.MATH_REVIEW_VIEW_MODULE || 'view_math_module.js');
  helpers = window.AlloModules.MathHelpers;
});

function practice(options = {}) {
  const id = 'walk-' + (++sequence);
  const deps = {
    mathCheckResults: {}, mathHintData: {}, inlineFeedback: true,
    handleScoreUpdate: vi.fn(), addToast: vi.fn(), warnLog: vi.fn(), t: () => '',
    setMathCheckResults(change) { deps.mathCheckResults = change(deps.mathCheckResults); },
    ...options
  };
  const check = async (work, key = '0.025', prompt = 'Give the exact distance in kilometers.') => {
    await helpers.handleCheckMathWork(id, 'gap', prompt, key, [], work, deps);
    return deps.mathCheckResults[id]?.gap;
  };
  return { check, deps, id };
}

describe('guided practice with and without a connection', () => {
  it.each([
    ['-0.025', '0.025', 'sign'], ['−٠٫٠٢٥', '1/40', 'sign'],
    ['4/3', '3/4', 'fraction'], ['8 / 3', '0.375', 'fraction'],
    ['0,25', '0.025', 'place'], ['٠٫٠٠٢٥', '1/40', 'place'], ['2.5', '0.025', 'place'],
    ['0.375%', '0.375', 'percent'], ['37.5', '37.5%', 'percent'],
    ['0.333', '1/3', 'rounding'], ['0,67', '2/3', 'rounding'], ['0.38', '3/8', 'rounding'],
    ['1/0', '1/3', 'denominator'], ['x = 2', 'y = 2', 'variable']
  ])('gives an actionable %s cue against %s (%s)', async (work, key, cue) => {
    const { check, deps } = practice({ t: k => k.startsWith('math.coach_') ? 'localized ' + k : k });
    const result = await check(work, key);
    expect(result).toMatchObject({ score: 0, checked: true, verdict: 'incorrect', feedback: 'localized math.coach_' + cue });
    expect(deps.handleScoreUpdate).not.toHaveBeenCalled();
    expect(deps.addToast).not.toHaveBeenCalled();
  });

  it.each([
    ['4', '7'], ['0', '0.025'], ['1.1', '1.25'], ['-3/4', '4/3'], ['3/2', '3/4'],
    ['0.33', '0.34'],
    ['.7', '2/3'], ['.333', '1/3', 'Round to two decimal places.']
  ])('avoids diagnosing an ambiguous error for %s against %s', async (work, key, prompt) => {
    const { check } = practice({ t: k => k.startsWith('math.coach_') ? 'localized ' + k : k });
    const result = await check(work, key, prompt);
    expect(result.feedback).not.toMatch(/localized math.coach_/);
    expect(result.score).toBe(0);
  });

  it.each([
    ['3/0', 'undefined'], ['0.375', 'x+y'], ['(2, 1)', '(1, 2)'], ['0.4 - 0.375 = 0.025', '0.025']
  ])('avoids a zero for work it cannot compare, %s against %s', async (work, key) => {
    const { check } = practice({ t: k => k.startsWith('math.coach_') ? 'localized ' + k : k });
    const result = await check(work, key);
    expect(result.feedback).not.toMatch(/localized math.coach_/);
    expect(result).toMatchObject({ checked: false, score: null, verdict: 'review' });
  });

  it('includes a unit the question requests, even with a numeric key', async () => {
    expect(await practice().check('0.025 km')).toMatchObject({ checked: true, score: 100, verdict: 'correct' });
  });

  it('keeps exact grading and feedback on the requested form separate from estimates', async () => {
    const { check } = practice();
    expect((await check('0.25')).feedback).toMatch(/place value|decimal point/i);
    expect((await check('0.25')).feedback).not.toContain('0.025');
    expect((await check('0.375', '37.5%', 'Convert to a percent.')).feedback).toMatch(/requested form/);
    expect((await check('0.38', '3/8')).feedback).toMatch(/round/i);
    expect(helpers.gradeMathSelfAssessment([{ id: 'p', answer: '3/8' }], { p: '0.38' }).score).toBe(0);
  });

  it('keeps assistance and XP history, while retiring old effort and scoring flags', async () => {
    const { check, deps, id } = practice();
    deps.mathCheckResults[id] = { gap: { capsApplied: ['form_mismatch_cap'], solutionViewed: true } };
    deps.mathHintData[id] = { gap: { count: 1, hints: ['Check the unit.'] } };
    const first = await check('idk');
    expect(first.nonEffort).toBe(true);
    expect(first.capsApplied).toBeUndefined();
    const second = await check('0.25');
    expect(second.nonEffort).toBeUndefined();
    expect(first.nonEffort).toBe(true);
    const revised = await check('1/40');
    expect(revised).toMatchObject({ verdict: 'correct', score: 100, solutionViewed: true, hintsUsed: 1, xpAwarded: true, xpEarned: 3 });
    expect(revised.nonEffort).toBeUndefined();
    expect(revised.capsApplied).toBeUndefined();
    expect((await check('٠٫٠٢٥')).xpEarned).toBe(0);
    expect(deps.handleScoreUpdate).toHaveBeenCalledOnce();
    expect(deps.addToast).not.toHaveBeenCalled();
  });

  it.each(['yes', 'no', 'none'])('respects a short teacher key of %s', async key => {
    const { check } = practice();
    const result = await check(key.toUpperCase(), key, 'Answer the question.');
    expect(result).toMatchObject({ score: 100, verdict: 'correct' });
    expect(result.nonEffort).toBeUndefined();
    expect((await check('idk', key)).nonEffort).toBe(true);
    expect((await check('idk', 'idk')).nonEffort).toBe(true);
  });

  it('keeps blank, failure and non-inline notices and suppresses the second verdict for inline work', async () => {
    const { deps, check } = practice();
    await check(' ');
    expect(deps.addToast).toHaveBeenCalledWith(expect.any(String), 'info');
    deps.addToast.mockClear();
    deps.callGemini = vi.fn(async () => JSON.stringify({ verdict: 'partial', score: 45, feedback: 'Check the number of equal spaces.' }));
    expect((await check('The gap looks smaller than one space.')).verdict).toBe('partial');
    expect(deps.addToast).not.toHaveBeenCalled();
    deps.callGemini.mockRejectedValueOnce(new Error('offline'));
    expect((await check('The gap looks smaller than a step.')).verdict).toBe('error');
    expect(deps.addToast).toHaveBeenCalledWith(expect.any(String), 'error');
    const alternate = practice({ inlineFeedback: false });
    await alternate.check('0.025');
    expect(alternate.deps.addToast).toHaveBeenCalledWith(expect.any(String), 'success');
  });
});

describe('keyboard practice', () => {
  let host, root;
  const resource = { id: 'garden', type: 'math', data: { problems: [
    { id: 'gap', question: 'What is the gap?', answer: '0.025' },
    { id: 'walk', question: 'How far to the end?', answer: '0.6' },
    { id: 'pond', question: 'How far to the pond?', answer: '1' }
  ] } };
  const answered = { checked: true, verdict: 'incorrect', feedback: 'Compare the place value of each digit.' };
  const correct = { checked: true, verdict: 'correct', feedback: 'Correct.', score: 100 };
  const render = async (state, extra = {}) => React.act(async () => {
    root.render(React.createElement(window.AlloModules.MathView, {
      t: () => '', generatedContent: resource, studentResponses: { garden: { gap: '0.25' } },
      handleCheckMathWork: vi.fn(), handleResetMathCheck: vi.fn(), handleStudentInput: vi.fn(),
      mathCheckResults: { garden: state }, ...extra
    }));
  });
  const get = q => host.querySelector(q);
  const press = async selector => React.act(async () => {
    const button = get(selector);
    button.focus();
    button.click();
  });
  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
  });
  afterEach(async () => {
    await React.act(async () => root.unmount());
    host.remove();
  });

  it('moves focus with a jump and includes status in the accessible label without revealing the key', async () => {
    await render({ gap: answered, walk: correct });
    const first = get('[data-math-jump="0"]');
    expect(first.getAttribute('aria-label')).toMatch(/problem 1.*Try Again/i);
    expect(first.textContent).not.toContain('0.025');
    expect(get('[data-math-jump="1"]').getAttribute('aria-label')).toMatch(/problem 2.*Correct/i);
    await press('[data-math-jump="1"]');
    expect(document.activeElement).toBe(get('#math-problem-1'));
  });

  it('keeps the answer on retry and focuses the inline verdict then the unlocked field', async () => {
    await render({});
    await press('[data-help-key="math_check_work"]');
    await render({ gap: answered });
    expect(document.activeElement).toBe(get('[data-math-feedback]'));
    expect(document.activeElement.textContent).toContain(answered.feedback);
    expect(get('[data-math-continue]')).toBeNull();
    await press('[data-math-revise]');
    await render({});
    expect(document.activeElement).toBe(get('#math-problem-0 textarea'));
    expect(document.activeElement.value).toBe('0.25');
  });

  it('keeps comparison guidance editable, keyboard reachable and outside scores and the assessment', async () => {
    const reset = vi.fn(), input = vi.fn(), open = vi.fn();
    const options = {
      handleResetMathCheck: reset, handleStudentInput: input, onMathSolutionViewed: open,
      generatedContent: { ...resource, data: { problems: [
        { ...resource.data.problems[0], steps: [{ explanation: 'One possible method.' }] },
        ...resource.data.problems.slice(1)
      ] } }
    };
    const review = { checked: false, score: null, verdict: 'review', feedback: 'Trace the step that supports your idea.' };
    await render({}, options);
    await press('[data-help-key="math_check_work"]');
    await render({ gap: review, walk: correct }, options);
    expect(document.activeElement).toBe(get('[data-math-compare]'));
    expect(document.activeElement.textContent).toContain(review.feedback);
    expect(document.activeElement.textContent).not.toMatch(/0%|incorrect|try again/i);
    expect(get('#math-problem-0 textarea').disabled).toBe(false);
    expect(get('[data-math-jump="0"]').getAttribute('aria-label')).toMatch(/no score/i);
    expect(get('[data-math-continue]').textContent).toContain('problem 3');
    expect(get('[data-math-progress-bar]').textContent).toMatch(/1 checked/);
    const { mathAuditWork } = window.AlloModules.MathView.helpers;
    const audit = mathAuditWork(resource.data.problems, { gap: 'My work' }, { gap: review }, {}, 'garden');
    expect(audit).toMatchObject({ attemptedCount: 1, checkedCount: 0, scoredCount: 0, avgScore: null });
    const details = get('#math-problem-0 details');
    expect(details.open).toBe(false);
    expect(open).not.toHaveBeenCalled();
    await React.act(async () => {
      details.open = true;
      details.dispatchEvent(new Event('toggle'));
    });
    expect(open).toHaveBeenCalledWith('gap');
    await press('[data-math-revise]');
    expect(reset).toHaveBeenCalledWith('garden', 'gap');
    await render({}, options);
    expect(document.activeElement).toBe(get('#math-problem-0 textarea'));
    expect(document.activeElement.value).toBe('0.25');
    expect(get('[data-math-compare]')).toBeNull();
    await render({ gap: review }, { ...options, mathSelfGradeMode: true });
    expect(get('[data-math-compare]')).toBeNull();
    expect(host.textContent).not.toContain(review.feedback);
    expect(host.textContent).not.toContain('One possible method.');
  });

  it('clears a comparison when editing directly', async () => {
    const reset = vi.fn(), input = vi.fn();
    await render({ gap: { checked: false, verdict: 'review', feedback: 'Check your steps.' } },
      { handleResetMathCheck: reset, handleStudentInput: input });
    const field = get('#math-problem-0 textarea');
    await React.act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(field, '1/40');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(reset).toHaveBeenCalledWith('garden', 'gap');
    expect(input).toHaveBeenCalledWith('garden', 'gap', '1/40');
  });

  it('offers a jump to the next open problem, skipping correct ones and removing it when all are right', async () => {
    await render({ gap: correct, walk: correct });
    expect(get('[data-math-continue]').textContent).toContain('problem 3');
    await press('[data-math-continue]');
    expect(document.activeElement).toBe(get('#math-problem-2'));
    await render({ gap: correct, walk: correct, pond: correct });
    expect(get('[data-math-continue]')).toBeNull();
  });

  it('leaves focus alone after moving elsewhere or changing resources before a delayed verdict', async () => {
    await render({});
    await press('[data-help-key="math_check_work"]');
    const next = get('#math-problem-1 textarea');
    await React.act(async () => next.focus());
    await render({ gap: answered });
    expect(document.activeElement).toBe(next);
    await render({});
    await press('[data-help-key="math_check_work"]');
    await render({}, { mathResourceId: 'copy', mathCheckResults: { copy: { gap: correct } } });
    expect(document.activeElement).not.toBe(get('[data-math-feedback]'));
  });

  it('asks for the final value offline only for number keys and preserves written-response wording for prose', async () => {
    const offline = window.__alloOfflineOnly;
    try {
      window.__alloOfflineOnly = true;
      await render({}, { generatedContent: { ...resource, data: { problems: [
        resource.data.problems[0],
        { id: 'reason', question: 'Describe a method.', answer: 'I compared the distances.' }
      ] } } });
      const first = get('#math-problem-0 textarea');
      expect(first.placeholder).toBe('Enter your final answer');
      expect(first.getAttribute('aria-label')).toMatch(/problem 1/);
      expect(first.getAttribute('aria-description')).toContain('value');
      expect(get('#math-problem-1 textarea').placeholder).toContain('Show your work');
    } finally {
      if (offline === undefined) delete window.__alloOfflineOnly;
      else window.__alloOfflineOnly = offline;
    }
  });

  it('allows a draft download only after entering a self-grade response, even with completed practice', async () => {
    const original = URL.createObjectURL;
    URL.createObjectURL = vi.fn();
    try {
      const answers = { mathSelfGradeMode: true, mathHintData: { garden: { gap: { count: 3 } } } };
      await render({ gap: correct }, answers);
      expect(get('[data-math-download-portfolio]').disabled).toBe(true);
      await render({ gap: correct }, { ...answers, mathStudentAnswers: { walk: '0' } });
      expect(get('[data-math-download-portfolio]').disabled).toBe(false);
    } finally {
      if (original === undefined) delete URL.createObjectURL;
      else URL.createObjectURL = original;
    }
  });

  it('keeps practice feedback, even a supplied audit and teacher key, out of an assessment portfolio', () => {
    const { mathBuildPortfolioHtml, mathAuditWork } = window.AlloModules.MathView.helpers;
    const problems = resource.data.problems;
    const checkResults = { gap: { ...correct, feedback: 'Earlier guidance' }, walk: { ...answered, solutionViewed: true } };
    const hintData = { gap: { count: 2 } };
    const audit = mathAuditWork(problems, { gap: 'Prior response' }, checkResults, hintData, resource.id);
    const options = { problems, checkResults, hintData, audit, includeAnswerKey: true, studentAnswers: { pond: 'My draft' },
      teacherOverride: { score: 'Old mark', note: 'Teacher note' } };
    for (const savedAudit of [undefined, audit]) {
      const html = mathBuildPortfolioHtml({ ...options, audit: savedAudit, selfGradeMode: true });
      expect(html).toContain('My draft');
      expect(html).not.toMatch(/Verified Answer|Prior response|Earlier guidance|0\.025|0\.6<|Coaching Feedback|Worked solution viewed|2 hints|Checked Avg|Teacher note|Old mark/i);
    }
    expect(mathBuildPortfolioHtml(options)).toContain('Earlier guidance');
  });

  it('prevents a previously revealed teacher key from entering a copied self-grade worksheet', async () => {
    const copyToClipboard = vi.fn();
    await render({}, { isTeacherMode: true, mathSelfGradeMode: true, showMathAnswers: true, copyToClipboard });
    await press('[aria-label="Copy math problems"]');
    expect(copyToClipboard).toHaveBeenCalledTimes(1);
    expect(copyToClipboard.mock.calls[0][0]).not.toContain('0.025');
  });

  it('leaves practice cues and outcomes out of self-grade', async () => {
    await render({ gap: answered, walk: correct }, { mathSelfGradeMode: true });
    expect(get('[data-math-feedback], [data-math-continue], [data-math-revise]')).toBeNull();
    expect(get('[data-math-jump="1"]').getAttribute('aria-label')).not.toMatch(/Correct/i);
    expect(host.textContent).not.toContain(answered.feedback);
  });
});
