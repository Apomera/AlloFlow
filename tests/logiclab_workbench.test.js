// Interactive checks for the Logic Lab expression → prediction → row → circuit flow.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root, cfg;
beforeEach(() => {
  resetStemLab();
  cfg = loadTool('stem_lab/stem_tool_logiclab.js', 'logicLab');
  document.body.innerHTML = '<div id="root"></div>';
  root = ReactDOMClient.createRoot(document.getElementById('root'));
});
afterEach(async () => {
  await React.act(() => root.unmount());
  vi.useRealTimers();
});

async function mount(logicLab = {}, extra = {}) {
  const view = { awardXP: vi.fn(), announceToSR: vi.fn() };
  function Host() {
    const [toolData, setToolData] = React.useState({ logicLab, other: { saved: 42 } });
    view.data = toolData;
    return cfg.render(makeCtx({ ...view, ...extra, toolData, setToolData }));
  }
  await React.act(() => root.render(React.createElement(Host)));
  return view;
}
const find = (selector) => document.querySelector(selector);
const field = () => find('[data-logic-expression-builder] input');
const button = (label) => [...document.querySelectorAll('button')].find(
  b => (b.getAttribute('aria-label') || b.textContent).includes(label),
);
async function click(label) {
  const b = button(label);
  expect(b, label).toBeTruthy();
  await React.act(() => b.click());
}
async function type(text) {
  await React.act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field(), text);
    field().dispatchEvent(new Event('input', { bubbles: true }));
  });
}
const key = (name) => React.act(() => {
  document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
});

describe('Building a formula', () => {
  it('offers an explicit conversion and explains incomplete or ambiguous input without guessing', async () => {
    const view = await mount({ expression: 'p -> q' });
    const hint = () => document.getElementById(field().getAttribute('aria-describedby')).textContent;
    expect(field().value).toBe('p -> q');
    expect(find('[data-ll-rows]')).toBeNull();
    expect(cfg._engine.genTable(field().value)).toBeNull();
    await click('Use P → Q');
    expect(field().value).toBe('P → Q');
    expect(hint()).toContain('4 rows');
    for (const [input, message] of [['P ∧', 'after ∧'], ['P Q', 'between P and Q'], ['∧ Q', 'before ∧'], ['P)', 'no matching'], ['()', 'before the closing'], ['P ? Q', 'symbol 2']]) {
      await type(input);
      expect(hint(), input).toContain(message);
      expect(field().getAttribute('aria-invalid')).toBe('true');
      expect(find('[data-ll-rows]')).toBeNull();
      expect(button('Claim XP')).toBeFalsy();
    }
    await type('¬(P ∨ Q');
    await click('Use ¬(P ∨ Q)');
    expect(find('[data-ll-rows] tbody').rows).toHaveLength(4);
    await click('Clear');
    expect(field().value).toBe('');
    expect(hint()).toContain('Start with a letter');
    expect(view.awardXP).not.toHaveBeenCalled();
    expect(view.data.other).toEqual({ saved: 42 });
  });

  it('keeps grouping in words and refuses to translate only the valid prefix of a formula', async () => {
    await mount({ expression: '(A ∨ B) ∧ C' });
    const text = () => find('[data-logic-expression-builder]').textContent;
    await click('In words');
    expect(text()).toContain('(A OR B) AND C');
    for (const bad of ['(A ∨ B) ∧ C D', '(A ∨ B) ∧ C ?', '(A ∨ B) ∧ C →']) {
      await type(bad);
      expect(cfg._engine.parseFormula(bad)).toBeNull();
      expect(text()).not.toContain('A OR B');
      expect(find('[data-ll-rows]')).toBeNull();
    }
    await type('A ∨ (B ∧ C)');
    expect(text()).toContain('A OR (B AND C)');
  });

  it('replaces the selection, preserves the next insertion point and deletes a whole trailing symbol', async () => {
    await mount();
    field().select();
    await click('Insert variable P');
    await click('Insert AND');
    await click('Insert variable S');
    expect(field().value).toBe('P ∧ S');
    field().setSelectionRange(2, 3);
    await click('Insert OR');
    expect(field().value).toBe('P ∨ S');
    await click('Backspace last symbol');
    await click('Insert AND');
    await click('Backspace last symbol');
    expect(field().value).toBe('P ∨');
    expect(find('[data-ll-eval-tree]')).toBeNull();
  });

  it('keeps a tile sequence in order if the app clears the blurred selection, and honors a deliberate start position', async () => {
    await mount();
    field().focus();
    field().select();
    for (const label of ['Insert variable P', 'Insert AND', 'Insert variable S']) {
      button(label).focus();
      // The app can collapse the inactive field's selection after a focus change.
      field().setSelectionRange(0, 0);
      await click(label);
    }
    expect(field().value).toBe('P ∧ S');
    field().focus();
    field().setSelectionRange(0, 0);
    button('Insert NOT').focus();
    await click('Insert NOT');
    expect(field().value).toBe('¬P ∧ S');
    expect(document.activeElement).toBe(button('Insert NOT'));
  });

  it('ignores an old explanation even when the original text has been retyped', async () => {
    let finish;
    const callGemini = vi.fn(() => new Promise(resolve => { finish = resolve; }));
    const view = await mount({ expression: 'P ∧ Q' }, { callGemini, aiAvailable: true, aiHintsEnabled: true });
    await click('AI explain truth table expression');
    expect(callGemini).toHaveBeenCalledTimes(1);
    await type('P ∨ Q');
    await type('P ∧ Q');
    await React.act(async () => { finish('OLD EXPLANATION'); });
    expect(view.data.logicLab.aiExplain).toBe('');
    expect(document.body.textContent).not.toContain('OLD EXPLANATION');
  });
});

describe('Predict First', () => {
  it.each(['P ∨ ¬P', 'P ∧ ¬P'])('hides answer-bearing controls and cached results for %s until submission', async expression => {
    await mount({ expression, aiExplain: 'old result', aiExplainSource: 'offline', showTutor: true });
    expect(button('Claim XP')).toBeTruthy();
    await click('Predict First');
    expect(document.activeElement).toBe(find('[data-logic-predict-lab] h3'));
    expect(find('[data-ll-rows], [data-ll-rule], [data-logic-offline-tutor]')).toBeNull();
    expect(find('[data-ll-density]').getAttribute('data-ll-density')).toBe('hidden');
    expect(document.body.textContent).not.toMatch(/old result|Always TRUE!|Always FALSE!/);
    expect(button('Claim XP')).toBeFalsy();
    expect(button('Load preset: Tautology')).toBeFalsy();
    expect(button('Explain this formula')).toBeFalsy();
    expect(button('Unlock and check').disabled).toBe(true);
    await click('Exit practice');
    expect(button('Claim XP')).toBeTruthy();
    expect(find('[data-logic-offline-tutor]')).toBeTruthy();
  });

  it('checks the selected question once, traces its target and resets on every new formula', async () => {
    const view = await mount({ expression: 'P → Q', evalRow: 3 });
    await click('Predict First');
    expect(button('Karnaugh Map')).toBeFalsy();
    for (let i = 0; i < 2; i++) {
      await click('Predict classification: Contingency');
      expect(button('Unlock and check').disabled).toBe(true);
      await click('Predict row output: T');
      await click('Unlock and check');
      expect(find('[data-ll-target]')).toBe(find('[data-ll-eval-row]'));
      expect(find('[data-ll-rule] code').textContent).toBe('F → T = T');
      expect(document.activeElement).toBe(find('[data-logic-predict-lab] [role=status]'));
      if (!i) await click('Reset prediction');
    }
    expect(view.awardXP.mock.calls).toEqual([['logicLab', 5, 'Truth table prediction mastered']]);
    await type('P ∨ Q');
    await type('P → Q');
    expect(find('[data-ll-rows]')).toBeNull();
    expect(button('Unlock and check').disabled).toBe(true);
    await click('Predict row output: F');
    await click('Next formula');
    expect(field().value).not.toBe('P → Q');
    expect(find('[data-logic-predict-lab] [aria-pressed=true]')).toBeNull();
    expect(find('[data-ll-rule]')).toBeNull();
    expect(view.awardXP).toHaveBeenCalledTimes(1);
  });

  it('explains both mistakes on the target row without paying XP, even after reloading an older attempt', async () => {
    const view = await mount({
      expression: 'P → Q', predictMode: true, predictExpr: 'P ∨ Q',
      predictRevealed: true, predictType: 'contingency', predictRowVal: true,
    });
    expect(button('Unlock and check').disabled).toBe(true);
    expect(find('[data-ll-rows]')).toBeNull();
    await click('Predict classification: Tautology');
    await click('Predict row output: F');
    await click('Unlock and check');
    const feedback = find('[data-logic-predict-lab] [role=status]').textContent;
    expect(feedback).toContain('Why not Tautology?');
    expect(feedback).toContain('Why not F');
    expect(find('[data-ll-target]')).toBe(find('[data-ll-eval-row]'));
    expect(find('[data-ll-rule] code').textContent).toBe('F → T = T');
    expect(view.awardXP).not.toHaveBeenCalled();
  });

  it('does not announce the end of a previous playback while the answer is hidden', async () => {
    vi.useFakeTimers();
    const view = await mount();
    await click('Work out this row');
    await click('Predict First');
    await React.act(() => { vi.advanceTimersByTime(5000); });
    expect(view.announceToSR.mock.calls.flat().join(' ')).not.toContain('on this row');
    expect(find('[data-ll-rule]')).toBeNull();
  });
});

describe('Following the same row', () => {
  it('supports arrow keys, keeps one row in the tab order and carries the inputs into the circuit and back', async () => {
    const view = await mount({ expression: 'P → Q' });
    const active = () => find('[data-ll-eval-row] button');
    expect(document.querySelectorAll('[data-ll-rows] button[tabindex="0"]')).toHaveLength(1);
    active().focus();
    await key('End');
    expect(active().textContent).toBe('4');
    await key('Home');
    await key('ArrowDown');
    await key('ArrowDown');
    expect(document.activeElement).toBe(active());
    expect(find('[data-ll-rule] code').textContent).toBe('T → F = F');
    await click('Open this formula as a circuit');
    expect(find('[data-ll-circuit] [role=status]').textContent).toContain('Truth table row 3 says F');
    await click('Input Q is 0');
    await click('Change the formula in Truth Tables');
    expect(active().textContent).toBe('4');
    expect(find('[data-ll-rule] code').textContent).toBe('T → T = T');
    expect(view.awardXP).not.toHaveBeenCalled();
  });
});
