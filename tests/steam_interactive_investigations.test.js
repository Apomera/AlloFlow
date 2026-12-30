// Exercise the same controls a learner uses and the tool data read by the host.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StubAudioContext } from './helpers/reef_audio_stub.js';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root, host;
const q = selector => host.querySelector(selector);
const all = selector => [...host.querySelectorAll(selector)];
const act = async fn => React.act(async () => { await fn(); });
const click = async selector => {
  const target = typeof selector === 'string' ? q(selector) : selector;
  expect(target, String(selector)).toBeTruthy();
  await act(() => target.click());
};
const change = (selector, value) => act(() => {
  const el = q(selector);
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, String(value));
  el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
});

beforeEach(() => {
  resetStemLab();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  vi.stubGlobal('__alloIsGlobalMuted', () => true);
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal('matchMedia', media => ({
    media, matches: media.includes('reduce'), addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {},
  }));
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(kind => kind !== '2d' ? null :
    new Proxy({ measureText: () => ({ width: 10 }), createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }) },
      { get: (ctx, key) => ctx[key] || (() => {}) }));
});
afterEach(async () => {
  await act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function mount(id, seed = {}, extra = {}) {
  const file = { musicSynth: 'music', spaceExplorer: 'spaceexplorer', logicLab: 'logiclab' }[id] || id;
  const field = id === 'volume' ? '_volume' : id;
  const cfg = loadTool('stem_lab/stem_tool_' + file + '.js', id);
  const view = { awardXP: vi.fn() };
  function Host() {
    const [toolData, setToolData] = React.useState({ [field]: seed, other: { saved: 42 } });
    view.data = toolData[field];
    view.other = toolData.other;
    const merge = (name, values) => setToolData(prev => ({ ...prev, [name]: { ...prev[name], ...values } }));
    view.patch = values => act(() => merge(field, values));
    return cfg.render(makeCtx({
      activeProfileId: 'local-test', toolData, setToolData, awardXP: view.awardXP,
      update: (name, key, value) => merge(name, { [key]: value }), updateMulti: merge, ...extra,
    }));
  }
  await act(() => root.render(React.createElement(Host)));
  return view;
}

describe('Space Explorer flight map', () => {
  it('starts a fresh landing prediction when the learner changes mid-drop', async () => {
    const learner = { activeProfileId: 'local-test' };
    const view = await mount('spaceExplorer', {}, learner);
    await click('[aria-label="Predict Earth lands first"]');
    await click('[data-se-first]');
    await click('[data-se-half="25"]');
    await click('[data-se-steps]');
    expect(all('[data-se-step]')).toHaveLength(4);
    learner.activeProfileId = 'local-next';
    await view.patch({});
    expect(q('[data-se-step], [data-se-first], [data-se-half]')).toBeNull();
    expect(q('[aria-label="Predict Earth lands first"]')).toBeTruthy();
  });

  it('steps through equal intervals on a shared clock, including exact third-quarter boundaries', async () => {
    const view = await mount('spaceExplorer');
    await change('[aria-label="Drop height"]', 20);
    await click('[aria-label="Predict Earth lands first"]');
    await click('[data-se-first]');
    expect(q('[data-se-steps]')).toBeNull();
    await click('[data-se-half="25"]');
    await click('[data-se-steps]');
    expect(q('[data-se-pace=earth]').getAttribute('aria-pressed')).toBe('true');
    expect(all('[data-se-step] i').map(el => el.children.length)).toEqual([1, 3, 5, 7]);
    expect(all('[data-se-step] small').map(el => parseFloat(el.textContent))).toEqual([1.25, 3.75, 6.25, 8.75]);
    for (const n of [1, 2, 3, 4]) {
      await click('[data-se-step="' + n + '"]');
      expect(q('[data-se-band]').dataset.seBand).toBe(String(n));
      expect(q('[data-se-step][aria-pressed=true]').dataset.seStep).toBe(String(n));
      const fall = 20 * n * n / 16;
      expect(Number(q('[data-rock=earth]').getAttribute('cy'))).toBeCloseTo(13 + 84 * fall / 20);
      expect(all('[data-grounded]')[1].textContent).toBe((20 - fall * 3.72 / 9.81).toFixed(2) + ' m above ground');
      expect(q('.se-steps [role=status]').textContent).toContain('Step ' + n);
    }
    expect(q('[data-grounded=true]').textContent).toBe('Landed');
    await click('[data-se-pace=mars]');
    expect(all('[data-grounded=true]')).toHaveLength(2);
    await click('[data-se-step="3"]');
    // Mars at 20 m is a case where dividing the third stop back gives 3.0000000000000004.
    expect(q('[data-se-band]').dataset.seBand).toBe('3');
    expect(q('.se-steps [role=status]').textContent).toContain('Mars');
    expect(q('.se-steps [role=status]').textContent).toContain('m/s');
    await click('[data-se-steps]');
    expect(q('.se-guides')).toBeNull();
    expect(q('[data-se-half="25"]').getAttribute('aria-pressed')).toBe('true');
    expect(q('.se-time b').textContent).toBe('1.01 / 3.28 s');
    expect(view.data).toEqual({});
  });

  it('clears an out-of-range step when scrubbing, resets on a new drop and keeps fractional distances', async () => {
    await mount('spaceExplorer');
    await change('[aria-label="Drop height"]', 1);
    await click('[aria-label="Predict Mars lands first"]');
    await click('[data-se-first]');
    await click('[data-se-half="50"]');
    await click('[data-se-steps]');
    expect(q('[data-se-step="1"] small').textContent).toBe('0.0625 m');
    await change('.se-time input', 100);
    expect(q('[data-se-band], [data-se-step][aria-pressed=true]')).toBeNull();
    expect(q('.se-steps [role=status]').textContent).toContain('Earth has landed');
    await change('.se-time input', 0);
    expect(q('.se-steps [role=status]').textContent).toContain('at rest');
    await change('[aria-label="Compare with"]', 'moon_base');
    expect(q('.se-guides,.se-steps')).toBeNull();
  });

  it('links the half-time question to the exact point on both fall curves', async () => {
    const view = await mount('spaceExplorer');
    await change('[aria-label="Compare with"]', 'moon_base');
    await change('[aria-label="Drop height"]', 20);
    expect(q('.se-plot, .se-half')).toBeNull();
    await click('[aria-label="Predict Mars lands first"]');
    await click('[data-se-first]');
    expect(all('.se-plot [data-rock]').map(r => r.dataset.rock)).toEqual(['moon_base', 'mars']);
    expect(q('.se-half [role=status]').textContent).toBe('');
    await click('[data-se-half="50"]');
    expect(q('.se-time b').textContent).toBe('1.64 / 4.97 s');
    expect(q('.se-half [role=status]').textContent).toContain('5 m out of 20 m');
    expect(all('[data-grounded]').map(el => el.textContent)).toEqual(['17.82 m above ground', '15.00 m above ground']);
    expect(q('.se-plot [data-rock="mars"]').getAttribute('transform')).toContain(' 34)');
    expect(q('.se-frame-note').textContent).toContain('2.82 m higher');
    await change('.se-time input', 100);
    expect(q('.se-plot [data-rock="moon_base"]').getAttribute('cy')).toBe('97');
    await click('[data-se-half="25"]');
    expect(q('.se-half [role=status]').textContent).toContain('Exactly!');
    expect(q('.se-time input').getAttribute('aria-valuetext')).toContain('Mars 15.00 m');
    await change('[aria-label="Compare with"]', 'enceladus');
    expect(q('.se-plot, .se-half')).toBeNull();
    await click('[aria-label="Predict Mars lands first"]');
    await click('[data-se-first]');
    expect(q('.se-half [role=status]').textContent).toBe('');
    await click('[data-se-half="25"]');
    expect(q('.se-time b').textContent).toBe('1.64 / 18.81 s');
    expect(view.data).toEqual({});
  });

  it('freezes both rocks at one physical time, scrubs quadratically and preserves the guess', async () => {
    const view = await mount('spaceExplorer');
    expect(q('[data-se-first],.se-time')).toBeNull();
    await click('[aria-label="Predict Mars lands first"]');
    await click('[data-se-first]');
    const altitudes = () => all('[data-grounded]').map(el => el.textContent);
    expect(altitudes()).toEqual(['Landed', '3.10 m above ground']);
    expect(q('.se-frame-note').textContent).toContain('Mars still has 3.10 m');
    expect(q('.se-time input').getAttribute('aria-valuetext')).toContain('Earth Landed');
    await change('.se-time input', 0);
    expect(altitudes()).toEqual(['5.00 m above ground', '5.00 m above ground']);
    expect(q('.se-frame-note').textContent).toContain('Both rocks start at rest');
    await change('.se-time input', 50);
    expect(altitudes()).toEqual(['1.70 m above ground', '3.75 m above ground']);
    expect(q('.se-frame-note').textContent).toContain('Mars is 2.05 m higher');
    expect(all('.se-still')[1].style.getPropertyValue('--se-distance')).toBe('15.000px');
    await change('.se-time input', 100);
    expect(altitudes()).toEqual(['Landed', 'Landed']);
    expect(q('.se-frame-note').textContent).toContain('Both rocks have landed');
    await click('.se-rewind-actions button:last-child');
    expect(q('.se-time')).toBeNull();
    expect(all('.se-landed')).toHaveLength(2);
    expect(q('.se-result').textContent).toContain('Check the times');
    await click('[data-se-first]');
    await change('[aria-label="Drop height"]', 1);
    expect(q('[data-se-first],.se-time,.se-still,.se-result')).toBeNull();
    expect(view.data).toEqual({});
  });

  it('uses real seconds for a sped-up low-gravity landing and resets the clock on a new world', async () => {
    await mount('spaceExplorer');
    await change('[aria-label="Compare with"]', 'moon_base');
    await change('[aria-label="Drop height"]', 20);
    await click('[aria-label="Predict Mars lands first"]');
    await click('[data-se-first]');
    expect(q('.se-time b').textContent).toBe('3.28 / 4.97 s');
    expect(q('[data-grounded=false]').textContent).toBe('11.29 m above ground');
    await change('[aria-label="Compare with"]', 'earth');
    expect(q('.se-time,.se-result')).toBeNull();
  });

  it('previews every locked world without starting a mission or spending progress', async () => {
    const view = await mount('spaceExplorer');
    const options = all('.se-destination-grid select option').filter(o => o.value);
    expect(options).toHaveLength(7);
    for (const { value } of options) {
      await change('.se-destination-grid select', value);
      expect(q('[data-spaceexplorer-drop]').dataset.spaceexplorerDrop).toBe(value);
      expect(q('.se-launch')).toBeNull();
      expect(q('.se-locked').textContent).toContain('unlock');
      expect(q('.se-viewport figure svg')).toBeTruthy();
    }
    expect(view.data.destination).toBeUndefined();
    expect(view.awardXP).not.toHaveBeenCalled();
    await click(all('.se-world').find(el => el.textContent.includes('Lunar Base')));
    expect(q('.se-launch').getAttribute('aria-label')).toContain('Lunar Base');
    expect(view.data.destination).toBeUndefined();
    await click('.se-launch');
    expect(view.data).toMatchObject({ destination: 'moon_base', missionPhase: 'briefing', turn: 0 });
    expect(q('[data-spaceexplorer-ux="briefing"]')).toBeTruthy();
  });

  it('compares free fall from five metres only after a guess, and resets per world', async () => {
    await mount('spaceExplorer');
    expect(q('.se-result')).toBeNull();
    await click('[aria-label="Predict Mars lands first"]');
    expect(q('.se-result').textContent).toContain('Earth 1.01 s · Mars 1.64 s');
    await click('[aria-label="Predict Earth lands first"]');
    expect(q('.se-result').textContent).toContain('Check the times');
    await click('.se-drop-options button:last-child');
    expect(document.activeElement).toBe(q('.se-drop-options button'));
    expect(q('.se-result')).toBeNull();
    await click('[aria-label="Predict Earth lands first"]');
    expect(q('.se-result').textContent).toContain('You predicted it');
    await click(all('.se-world')[1]);
    expect(q('.se-result')).toBeNull();
  });

  it('recomputes both drop times for another height or comparison world', async () => {
    await mount('spaceExplorer');
    expect(q('.se-setup option[value="mars"]')).toBeNull();
    await change('[aria-label="Compare with"]', 'moon_base');
    await click('[aria-label="Predict Mars lands first"]');
    expect(q('.se-result').textContent).toContain('You predicted it!');
    expect(q('.se-result').textContent).toContain('Lunar Base Alpha 2.48 s · Mars 1.64 s');
    await change('[aria-label="Drop height"]', 20);
    expect(q('.se-result')).toBeNull();
    await click('[aria-label="Predict Mars lands first"]');
    expect(q('.se-result').textContent).toContain('Lunar Base Alpha 4.97 s · Mars 3.28 s');
    expect(q('.se-result').textContent).toContain('sped up equally');
    await change('[aria-label="Compare with"]', 'earth');
    expect(q('.se-result')).toBeNull();
  });
});

describe('Logic Lab switches', () => {
  it('asks the new learner to predict before showing a previous switch result', async () => {
    const learner = { activeProfileId: 'local-test' };
    const view = await mount('logicLab', { expression: '(P ∧ Q) → ¬R' }, learner);
    await click('[data-ll-probe]');
    await click('[data-ll-vote=false]');
    await click('[data-ll-map]');
    expect(all('[data-ll-case]')).toHaveLength(4);
    learner.activeProfileId = 'local-next';
    await view.patch({});
    expect(q('[data-ll-case], [data-ll-affected]')).toBeNull();
    await click('[data-ll-probe]');
    expect(q('[data-ll-vote]')).toBeTruthy();
    expect(q('[data-ll-map]')).toBeNull();
  });

  it('maps every pair once, keeps the watched input on and returns to a fresh prediction', async () => {
    const view = await mount('logicLab', { expression: '(P ∧ Q) → ¬R', evalRow: 4 });
    await click('[data-ll-probe]');
    expect(q('[data-ll-map]')).toBeNull();
    await click('[data-ll-vote=false]');
    await click('[data-ll-map]');
    expect(q('[data-ll-vote]')).toBeNull();
    expect(all('[data-ll-case]').map(el => el.dataset.llCase)).toEqual(['0', '1', '2', '3']);
    expect(all('[data-ll-case][data-change=true]')).toHaveLength(1);
    const flip = q('[data-ll-case="3"]');
    expect(flip.getAttribute('aria-label')).toContain('P = False: True. P = True: False.');
    await click('[data-ll-filter]');
    expect(all('[data-ll-case]')).toHaveLength(1);
    expect(view.data.evalRow).toBe(7);
    expect(q('[data-ll-case][aria-pressed=true]').dataset.llCase).toBe('3');
    await click('[data-ll-filter]');
    await click('[data-ll-case="2"]');
    expect(view.data.evalRow).toBe(6);
    await click('[data-ll-map]');
    expect(q('[data-ll-affected], [data-ll-map]')).toBeNull();
    expect(document.activeElement).toBe(q('[data-ll-watch=P]'));
    expect(q('[data-ll-vote=true]').getAttribute('aria-pressed')).toBe('false');
    expect(view.awardXP).not.toHaveBeenCalled();
  });

  it('keeps all pairs visible when a switch has cleared the changes-only filter', async () => {
    const view = await mount('logicLab', { expression: '(P ∧ Q) → ¬R', evalRow: 4 });
    await click('[data-ll-probe]');
    await click('[data-ll-vote=false]');
    await click('[data-ll-map]');
    await click('[data-ll-filter]');
    expect(view.data.evalRow).toBe(7);
    expect(all('[data-ll-case]')).toHaveLength(1);
    // Switching R by hand takes the learner outside the filtered set.
    await click('[data-ll-input=R]');
    expect(view.data.evalRow).toBe(6);
    expect(q('[data-ll-filter]').getAttribute('aria-pressed')).toBe('false');
    expect(all('[data-ll-case]')).toHaveLength(4);
    await click('[data-ll-case="3"]');
    expect(view.data.evalRow).toBe(7);
    expect(q('[data-ll-filter]').getAttribute('aria-pressed')).toBe('false');
    expect(all('[data-ll-case]')).toHaveLength(4);
    await click('[data-ll-filter]');
    await click('[data-ll-input=P]');
    expect(q('[data-ll-filter]').getAttribute('aria-pressed')).toBe('true');
    expect(all('[data-ll-case]')).toHaveLength(1);
  });

  it('moves the pair map across pages and reaches the final change without evaluating a new formula', async () => {
    const view = await mount('logicLab', { expression: 'A ∧ B ∧ C ∧ D ∧ E ∧ F ∧ G ∧ H', evalRow: 0 });
    await click('[data-ll-probe]');
    await click('[data-ll-watch=H]');
    await click('[data-ll-vote=false]');
    await click('[data-ll-map]');
    expect(q('[data-ll-previous]').getAttribute('aria-disabled')).toBe('true');
    await click('[data-ll-more]');
    expect(q('[data-ll-case]').dataset.llCase).toBe('8');
    expect(q('.ll-map [role=status]').textContent).toContain('5–8 / 128');
    await click('[data-ll-filter]');
    expect(q('[data-ll-case]').dataset.llCase).toBe('254');
    expect(view.data.evalRow).toBe(254);
    await click('[data-ll-filter]');
    expect(q('[data-ll-more]').getAttribute('aria-disabled')).toBe('true');
    await click('[data-ll-previous]');
    expect(q('.ll-map [role=status]').textContent).toContain('121–124 / 128');
    await click('[data-ll-watch=A]');
    expect(q('.ll-map,[data-ll-map]')).toBeNull();
  });

  it('isolates one switch, keeps the other inputs fixed and seeks a contrasting pair', async () => {
    const view = await mount('logicLab', { expression: 'P ∧ Q', evalRow: 0 });
    await click('[data-ll-probe]');
    expect(q('.ll-fixed').textContent).toContain('Q = False');
    expect(q('[data-ll-affected]')).toBeNull();
    await click('[data-ll-vote=true]');
    expect(q('.ll-probe [role=status]').textContent).toContain('unchanged');
    expect(q('[data-ll-affected]').textContent).toContain('1 of 2');
    expect(all('[data-ll-pair]').map(button => button.dataset.llPair)).toEqual(['0', '2']);
    await click('[data-ll-pair="2"]');
    expect(view.data.evalRow).toBe(2);
    expect(q('[data-ll-vote=true]').getAttribute('aria-pressed')).toBe('true');
    await click('[data-ll-next-pair]');
    expect(view.data.evalRow).toBe(3);
    expect(q('.ll-fixed').textContent).toContain('Q = True');
    expect(q('[data-ll-affected]')).toBeNull();
    await click('[data-ll-vote=true]');
    expect(q('.ll-probe [role=status]').textContent).toContain('Correct!');
    expect(all('[data-ll-pair] b').map(b => b.dataset.on)).toEqual(['false', 'true']);
    await click('[data-ll-watch=Q]');
    expect(q('.ll-fixed').textContent).toContain('P = True');
    expect(q('[data-ll-pair]')).toBeNull();
    await view.patch({ predictMode: true, predictExpr: view.data.expression });
    expect(q('.ll-probe,[data-ll-probe]')).toBeNull();
    expect(view.awardXP).not.toHaveBeenCalled();
  });

  it('counts every matched truth-table pair once, including constant and nested rules', async () => {
    const view = await mount('logicLab', { expression: 'P ∨ ¬P', evalRow: 0 });
    for (const [expression, count, pairs] of [['P ∨ ¬P', 0, 1], ['P ⊕ Q', 2, 2], ['(P ∧ Q) → ¬R', 1, 4]]) {
      await view.patch({ expression });
      expect(q('.ll-probe')).toBeNull();
      await click('[data-ll-probe]');
      await click('[data-ll-vote=false]');
      expect(q('[data-ll-affected]').dataset).toMatchObject({ llAffected: String(count), llPairs: String(pairs) });
      expect(!!q('[data-ll-next-pair]')).toBe(pairs > 1);
    }
    await click('[data-ll-next-pair]');
    expect(view.data.evalRow).toBe(3);
    await click('[data-ll-vote=true]');
    expect(q('[data-ll-pair="7"] b').textContent).toContain('False');
  });

  it('locates the only pair that changes among 128 pairs, even for the last switch', async () => {
    const view = await mount('logicLab', { expression: 'A ∧ B ∧ C ∧ D ∧ E ∧ F ∧ G ∧ H', evalRow: 0 });
    await click('[data-ll-probe]');
    await click('[data-ll-watch=H]');
    await click('[data-ll-vote=false]');
    expect(q('[data-ll-affected]').textContent).toContain('1 of 128');
    await click('[data-ll-next-pair]');
    expect(view.data.evalRow).toBe(254);
    await click('[data-ll-vote=true]');
    expect(q('[data-ll-pair="255"] b').dataset.on).toBe('true');
    await click('[data-ll-pair="255"]');
    await click('[data-ll-watch=A]');
    await click('[data-ll-vote=true]');
    expect(q('[data-ll-pair="127"] b').dataset.on).toBe('false');
    expect(q('[data-ll-affected]').textContent).toContain('1 of 128');
  });

  it('locates a change inside a nested rule even when the answer remains true', async () => {
    const view = await mount('logicLab', { expression: '(P ∧ Q) → ¬R', evalRow: 0 });
    await click('[data-ll-compare]');
    expect(q('.ll-diff').open).toBe(true);
    await click('[data-ll-input="P"]');
    expect(view.data.evalRow).toBe(4);
    const changes = () => all('[data-ll-part][data-changed=true]').map(el => el.dataset.llPart);
    expect(changes()).toEqual(['P']);
    expect(q('.ll-row-reason').textContent).toContain('P ∧ Q');
    expect(q('.ll-row-reason').textContent).toContain('both sides');
    expect(q('.ll-switch-goal').textContent).toContain('stayed True');
    await click('[data-ll-input="Q"]');
    expect(changes()).toEqual(['P', 'Q', 'P ∧ Q']);
    await click('[data-ll-input="R"]');
    expect(changes()).toEqual(['P', 'Q', 'P ∧ Q', 'R', '¬R', '(P ∧ Q) → ¬R']);
    expect(q('.ll-switch-goal').textContent).toContain('changed to False');
    await click('.ll-switch-actions button:last-child');
    expect(changes()).toEqual([]);
    await view.patch({ predictMode: true, predictExpr: view.data.expression });
    expect(q('.ll-diff,[data-ll-compare]')).toBeNull();
    expect(view.awardXP).not.toHaveBeenCalled();
  });

  it('compares tautology rows without offering an impossible challenge or leaking stale rows', async () => {
    const view = await mount('logicLab', { expression: 'P ∨ ¬P' });
    await click('[data-ll-compare]');
    await click('[data-ll-input="P"]');
    expect(all('[data-ll-part]')).toHaveLength(3);
    expect(q('.ll-diff tbody tr:last-child').dataset.changed).toBe('false');
    expect(q('.ll-switch-actions')).toBeNull();
    await view.patch({ expression: 'P ∨ Q' });
    expect(q('.ll-diff')).toBeNull();
  });

  it('moves between the real truth rows and recognizes the minimum change', async () => {
    const view = await mount('logicLab', { expression: 'P ∧ Q', evalRow: 0 });
    const board = () => q('[data-ll-switchboard]');
    const result = () => q('.ll-output').dataset.result;
    expect(all('[data-ll-input]').map(el => el.getAttribute('aria-checked'))).toEqual(['false', 'false']);
    expect(q('.ll-why').textContent).toContain('both sides');
    expect(result()).toBe('false');
    await click('.ll-switch-actions button');
    await click('[data-ll-input="P"]');
    expect(view.data.evalRow).toBe(2);
    expect(q('[data-ll-values]').textContent).toBe('T ∧ F');
    expect(result()).toBe('false');
    await click('[data-ll-input="Q"]');
    expect(result()).toBe('true');
    expect(q('[data-ll-rule] code').textContent).toBe('T ∧ T = T');
    expect(board().textContent).toContain('fewest possible changes');
    await click('.ll-switch-actions button:last-child');
    expect(result()).toBe('false');
    expect(view.other).toEqual({ saved: 42 });
    await view.patch({ expression: 'P ∨ ¬P' });
    expect(board().textContent).toContain('Every row gives the same result');
    expect(q('.ll-switch-actions')).toBeNull();
  });

  it('never exposes an unrevealed prediction or guesses at incomplete input', async () => {
    const view = await mount('logicLab', { expression: 'P → Q', predictMode: true, predictExpr: 'P → Q' });
    expect(q('[data-ll-switchboard]')).toBeNull();
    await view.patch({ predictMode: false, expression: 'P ∧' });
    expect(q('[data-ll-switchboard]')).toBeNull();
  });
});

describe('Volume Explorer packing orders', () => {
  it('closes a saved face comparison when the learner changes, keeping the original boxes intact', async () => {
    const learner = { activeProfileId: 'local-test' };
    const boxes = [{ l: 6, w: 4, h: 2 }, { l: 4, w: 4, h: 3 }];
    const view = await mount('volume', { packingOrder: 2, dims: boxes[0],
      packingShapes: { profile: 'local-test', boxes } }, learner);
    await click('[data-vol-pin]');
    await click('[data-vol-collect]');
    await click('[data-vol-faces=saved]');
    expect(q('[data-vol-net-change]')).toBeTruthy();
    learner.activeProfileId = 'local-next';
    await view.patch({});
    expect(q('[data-vol-net-change], [data-vol-pick], [data-vol-shape], [data-vol-swap]')).toBeNull();
    expect(view.data.packingShapes).toEqual({ profile: 'local-test', boxes });
  });

  it('accounts for every square unit of a surface change and lights the corresponding faces', async () => {
    const view = await mount('volume', { dims: { l: 6, w: 4, h: 2 }, packingOrder: 2 });
    await click('[data-vol-pin]');
    await view.patch({ dims: { l: 4, w: 4, h: 3 } });
    const before = view.data;
    await click('[data-vol-faces=live]');
    const deltas = all('[data-vol-side] b').map(el => Number(el.textContent));
    expect(deltas).toEqual([-16, 0, 8]);
    expect(Number(q('[data-vol-net-change]').dataset.volNetChange)).toBe(deltas.reduce((a, b) => a + b));
    for (const [i, values] of [[0, [48, 32]], [1, [24, 24]], [2, [16, 24]]]) {
      await click('[data-vol-side="' + i + '"]');
      expect(all('[data-vol-factors]').map(b => Number(b.textContent.split(' = ')[1]))).toEqual(values);
      for (const svg of all('.vol-twin svg')) {
        expect(svg.querySelectorAll('[data-vol-lit]')).toHaveLength(1);
        expect(svg.querySelector('[data-vol-lit]')).toBe(svg.querySelectorAll('polygon')[2 - i]);
      }
      expect(q('.vol-faces [role=status]').textContent).toContain('Total change -8');
    }
    const topFace = all('.vol-twin svg polygon')[5];
    await act(() => topFace.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(q('[data-vol-side][aria-pressed=true]').dataset.volSide).toBe('0');
    expect(all('[data-vol-lit]')).toHaveLength(2);
    await click('[data-vol-side="2"]');
    expect(view.data).toEqual(before);
    await view.patch({ dims: { l: 4, w: 4, h: 4 } });
    expect(q('[data-vol-net-change]').dataset.volNetChange).toBe('8');
    expect(q('[data-vol-side][aria-pressed=true]').dataset.volSide).toBe('2');
    await click('[data-vol-faces=live]');
    expect(q('[data-vol-lit], [data-vol-factors], .vol-faces')).toBeNull();
  });

  it('lets the learner compare any two saved boxes and swap them without rebuilding or unpinning', async () => {
    const boxes = [{ l: 6, w: 4, h: 2 }, { l: 4, w: 4, h: 3 }, { l: 2, w: 3, h: 8 }];
    const view = await mount('volume', { packingOrder: 2, dims: boxes[0], packingShapes: { profile: 'local-test', boxes } });
    await click('[data-vol-pin]');
    await click('[data-vol-collect]');
    const before = JSON.stringify(view.data);
    expect(q('[data-vol-side]')).toBeNull();
    const opener = q('[data-vol-faces=saved]');
    opener.focus();
    await click(opener);
    expect(document.activeElement).toBe(opener);
    const pair = () => all('[data-vol-pick]').map(s => s.value);
    expect(pair()).toEqual(['2 × 3 × 8', '4 × 4 × 3']);
    await change('[data-vol-pick="0"]', '6 × 4 × 2');
    expect(q('[data-vol-net-change]').dataset.volNetChange).toBe('-8');
    await change('[data-vol-pick="1"]', '6 × 4 × 2');
    expect(pair()).toEqual(['4 × 4 × 3', '6 × 4 × 2']);
    expect(q('[data-vol-net-change]').dataset.volNetChange).toBe('8');
    expect(JSON.stringify(view.data)).toEqual(before);
    // A restored collection can remove just one of the two chosen shapes.
    await view.patch({ packingShapes: { profile: 'local-test', boxes: [boxes[1], boxes[2]] } });
    expect(pair()).toEqual(['4 × 4 × 3', '2 × 3 × 8']);
    expect(q('[data-vol-net-change]').dataset.volNetChange).toBe('12');
    opener.focus();
    await click(opener);
    expect(document.activeElement).toBe(opener);
    expect(q('.vol-faces')).toBeNull();
    await click('[data-vol-collect]');
    expect(q('.vol-twin b').textContent).toBe('6 × 4 × 2');
    expect(q('.vol-faces,[data-vol-pick]')).toBeNull();
    expect(view.awardXP).not.toHaveBeenCalled();
  });

  it('finds every 24-cube design once, preserves its orientation and keeps the pinned box', async () => {
    const view = await mount('volume', { dims: { l: 8, w: 1, h: 3 } });
    await click('[data-vol-pin]');
    await click('[data-vol-collect]');
    const progress = () => q('[data-vol-collect]').dataset.volCollect;
    expect(progress()).toBe('0/4');
    expect(all('.vol-order button').indexOf(q('[data-vol-save]'))).toBe(all('.vol-order button').indexOf(q('[data-vol-collect]')) + 1);
    await click('.vol-order-actions button');
    expect(q('.vol-help').textContent).toContain('multiply to 24');
    await click('[data-vol-save]');
    await view.patch({ dims: { l: 1, w: 3, h: 8 } });
    await click('[data-vol-save]');
    expect(progress()).toBe('1/4');
    expect(q('[data-vol-save]').textContent).toContain('already saved');
    for (const [l, w, h] of [[1, 4, 6], [2, 2, 6], [4, 3, 2]]) {
      await view.patch({ dims: { l, w, h } });
      await click('[data-vol-save]');
    }
    expect(progress()).toBe('4/4');
    expect(q('[data-vol-save]').getAttribute('aria-disabled')).toBe('true');
    expect(q('.vol-help').textContent).toContain('Rebuild two shapes');
    expect(all('[data-vol-shape] b').map(b => b.textContent)).toEqual(['52', '56', '68', '70']);
    expect(q('.vol-collection [role=status]').textContent).toContain('52');
    await view.patch({ showLayers: 1 });
    await click('[data-vol-shape="1x3x8"]');
    expect(view.data.dims).toEqual({ l: 8, w: 1, h: 3 });
    expect(q('#volume-dimension-l').value).toBe('8');
    expect(view.data.showLayers).toBeNull();
    await click('[data-vol-collect]');
    expect(q('.vol-twin b').textContent).toBe('8 × 1 × 3');
    await click('.vol-next');
    expect(progress()).toBe('0/5');
    await click('.vol-order-nav button');
    expect(progress()).toBe('4/4');
    expect(view.awardXP).not.toHaveBeenCalled();
  });

  it('distinguishes equal volumes from fitting the shelf or using little enough cardboard', async () => {
    const view = await mount('volume', { packingOrder: 1, dims: { l: 2, w: 3, h: 6 } });
    await click('[data-vol-collect]');
    await click('[data-vol-save]');
    expect(q('.vol-fit').dataset.fit).toBe('no');
    await view.patch({ dims: { l: 6, w: 3, h: 2 } });
    expect(q('.vol-fit').dataset.fit).toBe('yes');
    expect(q('[data-vol-save]').getAttribute('aria-disabled')).toBe('true');
    await click('.vol-next');
    expect(q('[data-vol-collect]').dataset.volCollect).toBe('0/4');
    await click('[data-vol-collect]');
    await click('[data-vol-save]');
    expect(q('[data-vol-shape]')).toBeNull();
    await change('#volume-dimension-w', 4);
    await click('[data-vol-save]');
    expect(q('.vol-fit').dataset.fit).toBe('no');
    await change('#volume-dimension-l', 4);
    await change('#volume-dimension-h', 3);
    await click('[data-vol-save]');
    expect(q('.vol-fit').dataset.fit).toBe('yes');
    expect(all('[data-vol-shape] b').map(b => b.textContent)).toEqual(['80', '88']);
    expect(view.data.packingShapes.boxes).toHaveLength(3);
    await click('[data-vol-shape="2x4x6"]');
    expect(q('.vol-fit').dataset.fit).toBe('no');
  });

  it('draws every saved box to scale, preserves its orientation and rebuilds the matching shape', async () => {
    const boxes = [{ l: 6, w: 4, h: 2 }, { l: 4, w: 4, h: 3 }, { l: 2, w: 3, h: 8 }];
    const view = await mount('volume', { packingOrder: 2, packingExplore: true, dims: boxes[0],
      packingShapes: { profile: 'local-test', boxes } });
    const shapes = all('[data-vol-shape]');
    expect(shapes).toHaveLength(3);
    const drawings = shapes.map(btn => btn.querySelector('svg'));
    const frames = drawings.map(svg => svg.getAttribute('viewBox'));
    expect(new Set(frames).size).toBe(1);
    const [, , width, height] = frames[0].split(' ').map(Number);
    const units = [];
    for (const [i, box] of [boxes[1], boxes[0], boxes[2]].entries()) {
      const svg = drawings[i], faces = [...svg.querySelectorAll('polygon')];
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(faces).toHaveLength(3);
      const points = faces.map(face => face.getAttribute('points').split(' ').map(p => p.split(',').map(Number)));
      expect(points.flat().every(([x, y]) => x >= 0 && y >= 0 && x <= width && y <= height)).toBe(true);
      const [front, left, , right] = points[2];
      units.push((right[0] - front[0]) / box.l, (front[0] - left[0]) / box.w);
      const rise = points[0][3][1] - front[1];
      expect(rise / box.h).toBeGreaterThan(0);
      expect(shapes[i].getAttribute('aria-label')).toContain([box.l, box.w, box.h].join(' × '));
    }
    expect(units[0]).toBeGreaterThan(0);
    expect(new Set(units).size).toBe(1);
    await click(shapes[2]);
    expect(view.data.dims).toEqual(boxes[2]);
    expect(q('[data-vol-shape][aria-current]').dataset.volShape).toEqual('2x3x8');
  });

  it('bounds saved shapes, rejects corrupt and other-profile designs, and respects masks and Reset', async () => {
    const box = { l: 4, w: 3, h: 2 };
    const packingShapes = { profile: 'other', boxes: [box] };
    const view = await mount('volume', { packingExplore: true, packingShapes });
    expect(q('[data-vol-shape]')).toBeNull();
    await view.patch({ packingShapes: { profile: 'local-test', boxes: [
      box, { l: 2, w: 4, h: 3 }, { l: 1, w: 1, h: 24 }, { l: 1.5, w: 2, h: 8 }, { l: '1', w: 3, h: 8 }, null, { l: 2, w: 4, h: 6 },
    ] } });
    expect(all('[data-vol-shape]')).toHaveLength(1);
    await view.patch({ _volPred: { phase: 'armed' } });
    expect(q('.vol-collection,[data-vol-collect]')).toBeNull();
    await view.patch({ _volPred: null });
    await click('[aria-label="Reset"]');
    expect(view.data.packingShapes).toBeNull();
    expect(q('.vol-collection')).toBeNull();
  });

  it('compares two boxes at the same scale and swaps equal-volume designs without losing the original', async () => {
    const view = await mount('volume', { dims: { l: 6, w: 4, h: 2 }, packingOrder: 2 });
    await click('[data-vol-pin]');
    expect(q('.vol-delta').textContent).toContain('keep the volume');
    await change('#volume-dimension-l', 4);
    expect(q('.vol-delta').textContent).toContain('Volume -16');
    await change('#volume-dimension-h', 3);
    const pair = all('.vol-twin svg');
    expect(pair).toHaveLength(2);
    expect(pair[0].getAttribute('viewBox')).toBe(pair[1].getAttribute('viewBox'));
    expect(all('.vol-twin span').map(el => el.textContent)).toEqual(['Volume 48', 'Surface Area 88', 'Volume 48', 'Surface Area 80']);
    expect(q('.vol-delta').textContent).toContain('saves 8');
    expect(q('.vol-fit').dataset.fit).toBe('yes');
    await click('[data-vol-swap]');
    expect(q('.vol-delta').textContent).toContain('8 more');
    expect(q('.vol-fit').dataset.fit).toBe('no');
    expect(view.data.dims).toEqual({ l: 6, w: 4, h: 2 });
    await click('[data-vol-swap]');
    expect(view.data.dims).toEqual({ l: 4, w: 4, h: 3 });
    await view.patch({ dims: { l: 4, w: 6, h: 2 } });
    expect(q('.vol-delta').textContent).toContain('rotated');
    await click('.vol-order-nav button');
    expect(q('.vol-twins')).toBeNull();
    expect(view.data.packingReference).toBeNull();
    expect(view.other).toEqual({ saved: 42 });
  });

  it('protects pinned designs across profiles, invalid restores, masks and Reset', async () => {
    const view = await mount('volume', { dims: { l: 1, w: 1, h: 1 } });
    await click('[data-vol-pin]');
    const saved = view.data.packingReference;
    expect(q('.vol-delta').textContent).toContain('Move a slider');
    for (const change of [{ l: 1.5 }, { w: 11 }, { profile: 'elsewhere' }, { order: 2 }, { h: '4' }]) {
      await view.patch({ packingReference: { ...saved, ...change } });
      expect(q('.vol-twins,[data-vol-swap]')).toBeNull();
    }
    await view.patch({ packingReference: saved, _volPred: { phase: 'armed' } });
    expect(q('.vol-twins,[data-vol-pin]')).toBeNull();
    await view.patch({ _volPred: null });
    expect(q('.vol-twins')).toBeTruthy();
    await click('[aria-label="Reset"]');
    expect(view.data.packingReference).toBeNull();
    expect(q('.vol-twins')).toBeNull();
  });

  it('uses the real sliders for volume, shelf height and surface-area constraints', async () => {
    await mount('volume');
    const input = (axis, number) => change('#volume-dimension-' + axis, number);
    const fit = () => q('.vol-fit').dataset.fit;
    expect(q('.vol-equation').textContent).toBe('3 × 2 × 2 = 12');
    expect(fit()).toBe('no');
    await click('.vol-order-actions button');
    expect(q('.vol-help')).toBeTruthy();
    await input('h', 4);
    expect(fit()).toBe('yes');
    await click('.vol-next');
    expect(q('[data-volume-order="2"]')).toBeTruthy();
    expect(q('.vol-help')).toBeNull();
    expect(document.activeElement).toBe(q('.vol-order-nav [aria-pressed="true"]'));
    await input('w', 3);
    expect(fit()).toBe('no');
    expect(q('.vol-feedback').textContent).toContain('make the height 2');
    await input('h', 2);
    await input('w', 6);
    expect(fit()).toBe('yes');
    await click('.vol-next');
    await input('l', 4);
    expect(q('.vol-equation').textContent).toBe('4 × 6 × 2 = 48');
    expect(fit()).toBe('no');
    expect(q('.vol-feedback').textContent).toContain('at least 8');
    await input('w', 4);
    await input('h', 3);
    expect(fit()).toBe('yes');
    expect(q('.vol-fit').textContent).toContain('80 / 80');
  });

  it('keeps the capacity and hint out of predictions, fractional and non-prism work', async () => {
    const view = await mount('volume', { packingHint: true, _volPred: { phase: 'armed' } });
    expect(q('.vol-order,.vol-help')).toBeNull();
    await view.patch({ _volPred: null, allowFractional: true });
    expect(q('.vol-order')).toBeNull();
    await view.patch({ allowFractional: false, shape: 'cylinder' });
    expect(q('.vol-order')).toBeNull();
    await view.patch({ shape: 'prism', showLayers: 1 });
    expect(q('.vol-fit').textContent).toContain('Capacity of the full box');
  });
});

describe('Probability Lab ten-trial forecasts', () => {
  it('keeps learner forecasts separate from the shared experiment on profile changes', async () => {
    const learner = { activeProfileId: 'local-test' };
    const view = await mount('probability', { mode: 'coin', muted: true }, learner);
    await change('.prob-ten-slider input', 9);
    await click('[data-probability-predict-ten]');
    await click('.prob-odds summary');
    await click('[data-odds-compare]');
    expect(q('[data-odds-other]')).toBeTruthy();
    expect(q('[data-probability-window]').textContent).toContain('You predicted 9.');
    const results = view.data.results.slice();
    learner.activeProfileId = 'local-next';
    await view.patch({});
    expect(q('[data-odds-other], [data-probability-window], [data-ten-start]')).toBeNull();
    expect(q('.prob-ten-slider input').value).toBe('5');
    expect(view.data.results).toEqual(results);
    learner.activeProfileId = 'local-test';
    await view.patch({});
    expect(q('[data-probability-window]').textContent).toContain('You predicted 9.');
    expect(q('[data-odds-other]')).toBeNull();
    learner.activeProfileId = 'local-next';
    await view.patch({});
    await change('.prob-ten-slider input', 2);
    await click('[data-probability-predict-ten]');
    expect(q('[data-probability-window]').textContent).toContain('You predicted 2.');
    expect(q('[data-ten-start]')).toBeNull();
    expect(view.data.results.slice(0, 10)).toEqual(results);
    expect(view.data.tenPrediction.profile).toBe('local-next');
    expect(view.data.tenPrediction.earlier).toBeUndefined();
    learner.activeProfileId = 'local-test';
    await view.patch({});
    expect(q('[data-probability-window], [data-ten-start]')).toBeNull();
    expect(q('.prob-ten-slider input').value).toBe('5');
  });

  it('keeps anonymous legacy forecasts usable without assigning them to a named learner', async () => {
    const learner = { activeProfileId: '' };
    const old = { mode: 'coin', outcome: 'H', guess: 4, start: 0 };
    const view = await mount('probability', { mode: 'coin', muted: true, trials: 10,
      results: Array(10).fill('H'), tenPrediction: old }, learner);
    expect(q('[data-probability-window]').textContent).toContain('You predicted 4.');
    learner.activeProfileId = 'local-next';
    await view.patch({});
    expect(q('[data-probability-window]')).toBeNull();
    await click('[data-probability-predict-ten]');
    expect(view.data.tenPrediction.earlier).toBeUndefined();
    learner.activeProfileId = '';
    await view.patch({});
    expect(q('[data-probability-window]')).toBeNull();
  });

  it('rejects other learners and unowned rows inside a restored forecast history', async () => {
    const old = { mode: 'coin', outcome: 'H', guess: 3, start: 0 };
    const row = { ...old, profile: 'local-test', start: 20, guess: 2 };
    const tenPrediction = { ...row, start: 30, guess: 4,
      earlier: [old, { ...old, profile: 'other', start: 10 }, row] };
    const view = await mount('probability', { mode: 'coin', muted: true, trials: 40,
      results: Array(40).fill('H'), tenPrediction });
    const starts = () => all('[data-ten-start]').map(el => el.dataset.tenStart);
    expect(starts()).toEqual(['20', '30']);
    await click('[data-probability-predict-ten]');
    expect(starts()).toEqual(['20', '30', '40']);
    expect(view.data.tenPrediction.earlier.map(e => e.profile)).toEqual(['local-test', 'local-test']);
  });

  it('compares two ten-trial models on one scale while preserving the recorded group and next draft', async () => {
    const results = [...Array(5).fill('H'), ...Array(5).fill('T')];
    const tenPrediction = { profile: 'local-test', mode: 'coin', outcome: 'H', guess: 4, start: 0 };
    const view = await mount('probability', { mode: 'coin', muted: true, trials: 10, results, tenPrediction });
    await change('.prob-ten-slider input', 8);
    const before = JSON.stringify(view.data);
    await click('.prob-odds summary');
    await click('[data-odds-type="1"]');
    await click('[data-odds-compare]');
    const other = () => q('[data-odds-hypothesis]').textContent;
    expect(q('[data-odds-other]').value).toBe('75');
    expect(q('[data-odds-chance]').textContent).toBe('62.3%');
    expect(other()).toBe('98.03%');
    expect(q('[data-odds-change]').textContent).toContain('36 more');
    expect(all('.prob-side em')).toHaveLength(11);
    expect(all('.prob-side em')[8].style.height).toBe('100%');
    expect(parseFloat(all('.prob-side i')[5].style.height)).toBeCloseTo(100 * (252 / 1024) / (45 * 0.75 ** 8 * 0.25 ** 2));
    await change('[data-odds-other]', 50);
    expect(other()).toBe('62.3%');
    expect(q('[data-odds-change]').textContent).toContain('same chance');
    expect(all('.prob-side em').map(el => el.style.height)).toEqual(all('.prob-side i').map(el => el.style.height));
    await change('[data-odds-other]', 0);
    expect(other()).toBe('0%');
    await change('.prob-odds input', 0);
    expect(other()).toBe('100%');
    expect(q('[data-odds-change]').textContent).toContain('same chance');
    await click('[data-odds-reset]');
    expect(q('.prob-side,[data-odds-hypothesis],[data-odds-other]')).toBeNull();
    expect(q('.prob-odds input').value).toBe('5');
    expect(q('.prob-ten-slider input').value).toBe('8');
    expect(JSON.stringify(view.data)).toBe(before);
    expect(view.awardXP).not.toHaveBeenCalled();
  });

  it('keeps possible tails distinct from certain or impossible outcomes in the second model', async () => {
    const view = await mount('probability', { mode: 'coin', muted: true, trials: 10, results: Array(10).fill('H'),
      tenPrediction: { profile: 'local-test', mode: 'coin', outcome: 'H', guess: 8, start: 0 } });
    await click('.prob-odds summary');
    await click('[data-odds-compare]');
    const other = () => q('[data-odds-hypothesis]').textContent;
    await change('[data-odds-other]', 1);
    expect(other()).toBe('<0.01%');
    await click('[data-odds-type="2"]');
    await change('.prob-odds input', 9);
    expect(other()).toBe('>99.99%');
    await change('[data-odds-other]', 100);
    expect(other()).toBe('0%');
    await click('[data-odds-compare]');
    expect(q('.prob-odds input').value).toBe('9');
    await view.patch({ mode: 'pi' });
    expect(q('.prob-odds')).toBeNull();
  });

  it('explores exact and cumulative model probabilities without changing any trials or the draft', async () => {
    const first = { profile: 'local-test', mode: 'coin', outcome: 'H', guess: 0, start: 0 };
    const results = [...Array(10).fill('T'), ...Array(5).fill('H'), ...Array(5).fill('T')];
    const view = await mount('probability', { mode: 'coin', muted: true, trials: results.length, results,
      tenPrediction: { ...first, earlier: [first], start: 10, guess: 4 } });
    const chance = () => q('[data-odds-chance]').textContent;
    // Both the hatching and the line below the counts follow this range.
    const included = () => all('.prob-odds-bars [data-included=true]').map(el => Number(el.textContent));
    await change('.prob-ten-slider input', 8);
    await click('.prob-odds summary');
    expect(q('.prob-odds').open).toBe(true);
    expect(q('.prob-odds input').value).toBe('5');
    expect(chance()).toBe('24.6%'); // 252 of the 1024 equally likely sequences
    expect(included()).toEqual([5]);
    const bars = all('.prob-odds-bars i').map(el => parseFloat(el.style.height));
    expect(bars).toHaveLength(11);
    expect(bars[5]).toBe(100);
    expect(bars).toEqual(bars.slice().reverse());
    expect(bars[0]).toBeCloseTo(100 / 252);
    await click('[data-odds-type="1"]');
    expect(chance()).toBe('62.3%');
    expect(included()).toEqual([5, 6, 7, 8, 9, 10]);
    await click('[data-odds-type="2"]');
    expect(chance()).toBe('62.3%');
    expect(included()).toEqual([0, 1, 2, 3, 4, 5]);
    await change('.prob-odds input', 0);
    expect(chance()).toBe('0.1%');
    expect(included()).toEqual([0]);
    await change('.prob-odds input', 10);
    expect(chance()).toBe('100%');
    expect(included()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(q('.prob-odds-bars [data-observed]').textContent).toBe('5');
    expect(q('.prob-odds-bars [data-pick]').textContent).toBe('10');
    await click('[data-odds-reset]');
    expect(chance()).toBe('24.6%');
    expect(included()).toEqual([5]);
    await click('[data-ten-start="0"]');
    expect(q('.prob-odds').open).toBe(true);
    expect(q('.prob-odds input').value).toBe('0');
    expect(q('.prob-odds-bars [data-observed]').textContent).toBe('0');
    expect(q('.prob-ten-slider input').value).toBe('8');
    expect(view.data.results).toEqual(results);
    expect(view.data.trials).toBe(20);
    expect(view.awardXP).not.toHaveBeenCalled();
    await click('[aria-label="Reset current run"]');
    expect(q('.prob-odds')).toBeNull();
  });

  it('keeps nonzero tails distinct from certainty for a twenty-sided die', async () => {
    const data = { profile: 'local-test', mode: 'dice', outcome: '1', guess: 1, start: 0 };
    await mount('probability', { mode: 'dice', diceSides: 20, followOutcome: '1', muted: true, trials: 10,
      results: Array(10).fill(2), tenPrediction: data });
    await click('.prob-odds summary');
    const chance = () => q('[data-odds-chance]').textContent;
    expect(chance()).toBe('59.9%');
    await change('.prob-odds input', 10);
    expect(chance()).toBe('<0.01%');
    await click('[data-odds-type="2"]');
    await change('.prob-odds input', 9);
    expect(chance()).toBe('>99.99%');
  });

  it('handles probabilities zero and one without dividing by zero or interpolating custom text', async () => {
    const label = 'A $&';
    const seed = p => ({ mode: 'custom', customSubMode: 'fraction', trials: 10, muted: true,
      tenPrediction: { profile: 'local-test', mode: 'custom', outcome: label, guess: 0, start: 0 },
      followOutcome: label, results: Array(10).fill(p ? label : 'B'),
      customOutcomes: [{ label, numerator: p, denominator: 1 }, { label: 'B', numerator: 1 - p, denominator: 1 }] });
    const view = await mount('probability', seed(0));
    await click('.prob-odds summary');
    expect(q('.prob-odds-body').textContent).toContain('A $&');
    for (const p of [0, 1]) {
      await view.patch(seed(p));
      expect(q('[data-odds-chance]').textContent).toBe('100%');
      expect(q('.prob-odds input').value).toBe(String(p * 10));
      await change('.prob-odds input', 5);
      expect(q('[data-odds-chance]').textContent).toBe('0%');
    }
  });

  it('compares only real forecasts, excluding unsampled gaps, without overwriting a new draft', async () => {
    const view = await mount('probability', { mode: 'coin', muted: true });
    await change('.prob-ten input', 7);
    await click('[data-probability-predict-ten]');
    const first = q('.prob-ten-record').textContent;
    await click('[data-probability-run="1"]');
    await change('.prob-ten input', 3);
    await click('[data-probability-predict-ten]');
    const history = () => all('[data-ten-start]').map(el => el.dataset.tenStart);
    expect(history()).toEqual(['0', '11']);
    expect(view.data.results).toHaveLength(21);
    const total = view.data.results.filter((r, i) => i !== 10 && r === 'H').length;
    expect(q('.prob-ten-log p').textContent).toContain(total + ' times in the 20 trials shown');
    expect(q('.prob-ten-record').textContent).toContain('You predicted 3.');
    await change('.prob-ten input', 1);
    await click('[data-ten-start="0"]');
    expect(q('.prob-ten-record').textContent).toBe(first);
    expect(q('.prob-ten input').value).toBe('1');
    await click('[data-probability-predict-ten]');
    expect(q('.prob-ten-record').textContent).toContain('You predicted 1.');
    expect(q('[data-ten-start="21"]').getAttribute('aria-pressed')).toBe('true');
    for (let i = 0; i < 3; i++) await click('[data-probability-predict-ten]');
    expect(history()).toEqual(['21', '31', '41', '51']);
    expect(view.data.tenPrediction.earlier).toHaveLength(3);
    expect(view.data.tenPrediction.earlier.every(item => !item.earlier)).toBe(true);
    await change('.prob-ten input', 9);
    await click('[aria-label="Reset current run"]');
    expect(q('.prob-ten-log,.prob-ten-record')).toBeNull();
    expect(q('.prob-ten input').value).toBe('5');
  });

  it('keeps different outcomes separate and skips overlapping or invalid saved samples', async () => {
    const old = { profile: 'local-test', mode: 'coin', outcome: 'H', guess: 10, start: 0 };
    const data = { ...old, guess: 0, start: 20, earlier: [old, { ...old, start: 10, guess: -1 }, { ...old, start: 12 }] };
    await mount('probability', { mode: 'coin', muted: true, tenPrediction: data, trials: 30,
      results: [...Array(10).fill('H'), ...Array(20).fill('T')] });
    const rows = () => all('[data-ten-start]').map(el => el.dataset.tenStart);
    expect(rows()).toEqual(['0', '20']);
    expect(q('.prob-ten input').value).toBe('0');
    await change('.prob-follow select', 'T');
    expect(q('.prob-ten-log,.prob-ten-record')).toBeNull();
    await click('[data-probability-predict-ten]');
    expect(q('.prob-ten-record').textContent).toContain('Trials 31–40');
    await change('.prob-follow select', 'H');
    expect(rows()).toEqual(['0', '20']);
    expect(q('.prob-ten-log p').textContent).toContain('Heads appeared 10 times in the 20 trials shown');
    expect(q('.prob-ten input').value).toBe('0');
  });

  it('counts a single hit across numeric outcomes without folding in unrelated trials', async () => {
    const first = { profile: 'local-test', mode: 'dice', outcome: '1', guess: 1, start: 0 };
    const results = [1, ...Array(9).fill(5), 1, 1, ...Array(10).fill(4)];
    await mount('probability', { mode: 'dice', muted: true, trials: 22, results, followOutcome: '1',
      tenPrediction: { ...first, start: 12, earlier: [first] } });
    expect(q('.prob-ten-log p').textContent).toContain('appeared 1 time in the 20 trials shown');
    expect(all('.prob-ten-marks [data-hit=true]')).toHaveLength(0);
    await click('[data-ten-start="0"]');
    expect(all('.prob-ten-marks [data-hit=true]')).toHaveLength(1);
  });

  it('freezes the sample from the actual experiment and separates it from the next guess', async () => {
    const view = await mount('probability', { mode: 'coin', muted: true, results: ['T', 'T'], trials: 2 });
    await change('.prob-ten input', 7);
    expect(all('.prob-guess-dots [data-guess="true"]')).toHaveLength(7);
    await click('[data-probability-predict-ten]');
    expect(view.data.tenPrediction).toEqual({ profile: 'local-test', mode: 'coin', outcome: 'H', start: 2, guess: 7 });
    expect(q('.prob-ten input').value).toBe('7');
    expect(view.data.results).toHaveLength(12);
    const hits = view.data.results.slice(2).filter(value => value === 'H').length;
    expect(all('.prob-ten-marks [data-hit]')).toHaveLength(10);
    expect(all('.prob-ten-marks [data-hit="true"]')).toHaveLength(hits);
    const record = () => q('[data-probability-window]');
    const report = record().textContent;
    expect(report).toContain('Trials 3–12');
    expect(report).toContain('You predicted 7. You got ' + hits + ' out of 10.');
    expect(report).toContain('average of 5 per 10');
    await change('.prob-ten input', 1);
    await click('[data-probability-run="1"]');
    expect(view.data.results).toHaveLength(13);
    expect(record().textContent).toBe(report);
    await change('.prob-follow select', 'T');
    expect(record()).toBeNull();
    await change('.prob-follow select', 'H');
    expect(record().textContent).toBe(report);
    expect(q('.prob-ten input').value).toBe('7');
    expect(all('.prob-guess-dots [data-guess="true"]')).toHaveLength(7);
    await click('[aria-label="Reset current run"]');
    expect(view.data.results).toEqual([]);
    expect(view.data.tenPrediction).toBeNull();
    expect(q('.prob-ten input').value).toBe('5');
    expect(record()).toBeNull();
  });

  it('explains dependent draws and rejects invalid, incomplete and inapplicable samples', async () => {
    const view = await mount('probability', { mode: 'marbleBag', muted: true, mbWithoutReplacement: true });
    await click('[data-probability-predict-ten]');
    expect(q('.prob-ten-record').textContent).toContain('bag refills');
    expect(q('.prob-odds')).toBeNull();
    const forecast = view.data.tenPrediction;
    await view.patch({ tenPrediction: { ...forecast, start: 1 } });
    expect(q('.prob-ten-record')).toBeNull();
    await view.patch({ tenPrediction: { ...forecast, guess: -1 } });
    expect(q('.prob-ten-record')).toBeNull();
    await view.patch({ mode: 'pi' });
    expect(q('.prob-ten')).toBeNull();
  });
});

describe('Music Synth melody practice', () => {
  const key = note => q('.mus-note[aria-label="' + note + '"]');
  const play = async note => {
    const target = key(note);
    for (const type of ['keydown', 'keyup']) {
      await act(() => target.dispatchEvent(new KeyboardEvent(type, { key: 'Enter', bubbles: true, cancelable: true })));
    }
  };
  function enableAudio() {
    vi.useFakeTimers();
    class SynthContext extends StubAudioContext {
      createOscillator() { const node = super.createOscillator(); node.detune = { value: 0 }; return node; }
      createDelay() { const node = this.createGain(); node.delayTime = node.gain; return node; }
      createWaveShaper() { return this.createGain(); }
      createConvolver() { return this.createGain(); }
      createAnalyser() {
        const node = this.createGain();
        node.kind = 'analyser';
        node.frequencyBinCount = 1024;
        node.getByteTimeDomainData = buf => buf.fill(128);
        node.getByteFrequencyData = buf => buf.fill(0);
        return node;
      }
    }
    vi.stubGlobal('AudioContext', SynthContext);
    vi.stubGlobal('__alloIsGlobalMuted', () => false);
    for (const name of ['Ctx', 'Gain', 'Analyser', 'Effects', 'ActiveNotes']) vi.stubGlobal('_alloSynth' + name, null);
    return SynthContext;
  }
  const melody = { profile: 'local-test', notes: [0, 4, 7, 12, 14, 7], beats: [0.5, 0.5, 1, 2, 0.5, 1] };
  const previewSources = ctx => ctx.started.filter(n => n !== window._alloSynthEffects.chorusLFO && n !== window._alloSynthEffects.tremoloLFO);
  it('stops both pitches and closes the comparison when another learner takes over', async () => {
    enableAudio();
    const learner = { activeProfileId: 'local-test' };
    const view = await mount('musicSynth', { synthTab: 'play', echoSketch: melody }, learner);
    await click('[data-echo-compose]');
    await click('[data-echo-transpose]');
    await click('[data-pitch-pair="3"]');
    const ctx = window._alloSynthCtx, notes = previewSources(ctx);
    expect(notes).toHaveLength(2);
    learner.activeProfileId = 'local-next';
    await view.patch({});
    expect(notes.every(n => n.stopAt <= ctx.currentTime)).toBe(true);
    expect(q('[data-demo], [data-melody-column], [data-pitch-pair]')).toBeNull();
    await click('[data-echo-compose]');
    expect(q('[data-echo-slot]')).toBeNull();
    expect(view.data.echoSketch).toEqual(melody);
  });

  it('auditions transposed pitches on the same beat clock and can accept and undo without scoring', async () => {
    enableAudio();
    const view = await mount('musicSynth', { synthTab: 'play', seqBPM: 120, echoSketch: melody });
    await click('[data-echo-compose]');
    await click('[data-echo-transpose]');
    expect(q('[data-semitones]').dataset.semitones).toBe('5');
    expect(all('[data-melody-line] polyline')).toHaveLength(2);
    const series = all('[data-melody-line] polyline').map(el => el.getAttribute('points').split(' ').map(pt => Number(pt.split(',')[1])));
    const deltas = series[0].map((y, i) => y - series[1][i]);
    expect(deltas[0]).toBeGreaterThan(0);
    for (const d of deltas) expect(d).toBeCloseTo(deltas[0]);
    await click('[data-play-shift]');
    const ctx = window._alloSynthCtx, voices = previewSources(ctx);
    expect(voices).toHaveLength(melody.notes.length);
    const start = voices[0].startAt;
    expect(q('[data-demo]')).toBe(key('F4'));
    expect(q('[data-shifted=true] [aria-current=step]').textContent).toBe('F4');
    expect(q('[data-echo-slot="0"]').textContent).toBe('C4');
    expect(q('[data-echo-slot="0"]').getAttribute('aria-label')).toContain('C4');
    expect(voices[3].startAt - start).toBeCloseTo(1);
    expect(voices[3].stopAt - start).toBeCloseTo(2);
    await click('[data-play-base]');
    expect(voices.every(n => n.stopAt <= ctx.currentTime)).toBe(true);
    expect(q('[data-demo]')).toBe(key('C4'));
    expect(q('[data-shifted=false] [aria-current=step]').textContent).toBe('C4');
    expect(view.data.echoSketch).toEqual(melody);
    await click('[data-accept-shift]');
    expect(q('[data-demo]')).toBeNull();
    expect(document.activeElement).toBe(q('[data-echo-transpose]'));
    expect(view.data.echoSketch).toEqual({ ...melody, notes: [5, 9, 12, 17, 19, 12] });
    await click('[data-undo-shift]');
    expect(view.data.echoSketch).toEqual(melody);
    expect(q('[data-undo-shift]')).toBeNull();
    expect(view.awardXP).not.toHaveBeenCalled();
    expect(view.data.notesPlayed || 0).toBe(0);
  });

  it('plays just one original and shifted note, keeping both lengths and the sketch intact', async () => {
    enableAudio();
    const view = await mount('musicSynth', { synthTab: 'play', seqBPM: 120, echoSketch: melody });
    await click('[data-echo-compose]');
    await click('[data-echo-transpose]');
    const fourth = '[data-pitch-pair="3"]';
    expect(q(fourth).getAttribute('aria-label')).toContain('C5 then F5 · 2 beats each');
    await click(fourth);
    const ctx = window._alloSynthCtx, voices = previewSources(ctx);
    expect(voices).toHaveLength(2);
    const origin = voices[0].startAt;
    expect(voices[0].stopAt - origin).toBeCloseTo(1);
    expect(voices[1].startAt - origin).toBeCloseTo(1);
    expect(voices[1].stopAt - origin).toBeCloseTo(2);
    expect(q('[data-demo]')).toBe(key('C5'));
    expect(q('[data-melody-column]').dataset.melodyColumn).toBe('3');
    expect(q('[data-echo-demo]').dataset.echoDemo).toBe('ready');
    ctx.advance(origin + 1.1);
    await act(() => vi.advanceTimersByTime(1100));
    expect(q('[data-demo]')).toBe(key('F5'));
    expect(q('[data-shifted=true] [aria-current=step]').textContent).toBe('F5');
    expect(q(fourth).getAttribute('aria-pressed')).toBe('true');
    await click(fourth);
    expect(q('[data-demo]')).toBeNull();
    expect(voices.every(n => n.stopAt <= ctx.currentTime)).toBe(true);
    expect(q('.mus-pair-hint').textContent).toBe('C5 then F5 · 2 beats each');
    await click('[data-play-base]');
    expect(q('[data-melody-column]')).toBeNull();
    expect(q('[data-demo]')).toBe(key('C4'));
    expect(view.data.echoSketch).toEqual(melody);
    expect(view.awardXP).not.toHaveBeenCalled();
    expect(view.data.notesPlayed || 0).toBe(0);
  });

  it('keeps both lights on the chosen note in silent mode and cancels the pair on a pitch change', async () => {
    vi.useFakeTimers();
    const view = await mount('musicSynth', { synthTab: 'play', seqBPM: 90, echoSketch: melody });
    await click('[data-echo-compose]');
    await click('[data-echo-transpose]');
    await click('[data-pitch-pair="0"]');
    expect(q('[data-demo]')).toBe(key('C4'));
    // Half a beat at 90 BPM ends between the 333rd and 334th milliseconds.
    await act(() => vi.advanceTimersByTime(333));
    expect(q('[data-demo]')).toBe(key('C4'));
    await act(() => vi.advanceTimersByTime(1));
    expect(q('[data-demo]')).toBe(key('F4'));
    expect(q('[data-echo-slot="0"]').textContent).toBe('C4');
    await act(() => vi.advanceTimersByTime(333));
    expect(q('[data-demo]')).toBeNull();
    expect(q('[data-pitch-pair="0"]').getAttribute('aria-pressed')).toBe('false');
    expect(q('.mus-pair-hint').textContent).toBe('C4 then F4 · Half a beat each');
    await click('[data-pitch-pair="4"]');
    await click('[data-shift-down]');
    expect(q('[data-demo]')).toBeNull();
    expect(q('.mus-pair-hint').textContent).toContain('D5 then F#5');
    await change('[data-shift-range]', 0);
    expect(all('[data-pitch-pair]:disabled')).toHaveLength(6);
    expect(q('[data-melody-column]')).toBeNull();
    await act(() => vi.advanceTimersByTime(1700));
    expect(q('[data-demo]')).toBeNull();
    expect(view.data.echoSketch).toEqual(melody);
  });

  it('offers only positions where every pitch fits Scale Lock and keeps the preview out of the sketch', async () => {
    const sketch = { profile: 'local-test', notes: [0, 4, 7], beats: [1, 0.5, 2] };
    const view = await mount('musicSynth', { synthTab: 'play', scaleLock: true, echoSketch: sketch });
    await click('[data-echo-compose]');
    await click('[data-echo-transpose]');
    const offset = () => Number(q('[data-semitones]').dataset.semitones);
    await change('[data-shift-range]', 0);
    expect(offset()).toBe(0);
    expect(q('[data-accept-shift]').disabled).toBe(true);
    await click('[data-shift-down]');
    expect(offset()).toBe(0);
    await click('[data-shift-up]');
    expect(offset()).toBe(5);
    await click('[data-shift-up]');
    expect(offset()).toBe(7);
    await click('[data-shift-up]');
    expect(offset()).toBe(12);
    expect(q('[data-shift-up]').getAttribute('aria-disabled')).toBe('true');
    expect(view.data.echoSketch).toEqual(sketch);
    await click('[data-accept-shift]');
    expect(view.data.echoSketch.notes).toEqual([12, 16, 19]);
    await view.patch({ echoSketch: { ...sketch, notes: [0, 2, 4] } });
    expect(q('[data-undo-shift], [data-semitones]')).toBeNull();
    expect(view.data.echoSketch.notes).toEqual([0, 2, 4]);
  });

  it('suggests a clear interval in either direction without skipping smaller available moves', async () => {
    const sketch = { profile: 'local-test', notes: [5, 22], beats: [1, 1] };
    const view = await mount('musicSynth', { synthTab: 'play', echoSketch: sketch });
    await click('[data-echo-compose]');
    await click('[data-echo-transpose]');
    expect(q('[data-semitones]').dataset.semitones).toBe('-5');
    await change('[data-shift-range]', q('[data-shift-range]').max);
    expect(q('[data-semitones]').dataset.semitones).toBe('1');
    expect(view.data.echoSketch).toEqual(sketch);
    await view.patch({ scaleLock: true, echoSketch: { ...sketch, notes: [11, 11, 23], beats: [1, 1, 1] } });
    await click('[data-echo-transpose]');
    expect(q('[data-semitones]').dataset.semitones).toBe('-4');
  });

  it('respects both keyboard edges and stops a silent demo when moving the pitch slider', async () => {
    vi.useFakeTimers();
    const sketch = { profile: 'local-test', notes: [0, 23], beats: [1, 1] };
    const view = await mount('musicSynth', { synthTab: 'play', echoSketch: sketch });
    await click('[data-echo-compose]');
    await click('[data-echo-transpose]');
    expect(q('.mus-shift [role=status]').textContent).toContain('whole keyboard');
    expect(q('[data-accept-shift]')).toBeNull();
    await view.patch({ echoSketch: { ...sketch, notes: [2, 23] } });
    await click('[data-echo-transpose]');
    expect(q('[data-semitones]').dataset.semitones).toBe('-2');
    await click('[data-play-shift]');
    expect(q('[data-demo]')).toBe(key('C4'));
    await change('[data-shift-range]', 1);
    expect(q('[data-semitones]').dataset.semitones).toBe('-1');
    await act(() => vi.advanceTimersByTime(4000));
    expect(q('[data-demo]')).toBeNull();
    await click('[data-accept-shift]');
    expect(view.data.echoSketch.notes).toEqual([1, 22]);
    await click('[data-echo-slot="0"]');
    await play('G4');
    expect(q('[data-undo-shift]')).toBeNull();
    expect(view.data.echoSketch.notes).toEqual([7, 22]);
  });

  it.each([['standard', 1], ['fm', 2], ['supersaw', 5], ['sub', 2], ['pad', 4], ['plucked', 3]])(
    'schedules every layer of the %s preview before the first paint and cancels future notes on mute', async (synthEngine, layers) => {
      enableAudio();
      const view = await mount('musicSynth', { synthTab: 'play', synthEngine, seqBPM: 120, echoSketch: melody });
      await click('[data-echo-compose]');
      await click('[data-echo-demo]');
      const ctx = window._alloSynthCtx, voices = previewSources(ctx);
      expect(voices).toHaveLength(6 * layers);
      const origin = voices[0].startAt;
      for (const [i, voice] of voices.entries()) {
        const chord = Math.floor(i / layers);
        expect(voice.startAt - origin).toBeCloseTo([0, 0.25, 0.5, 1, 2, 2.25][chord], 8);
        expect(voice.stopAt - origin).toBeCloseTo([0.25, 0.5, 1, 2, 2.25, 2.75][chord], 8);
      }
      // Let the sound pass two boundaries before the first delayed UI callback.
      ctx.advance(origin + 0.8);
      await act(() => vi.advanceTimersByTime(330));
      expect(q('[data-demo]')).toBe(key('G4'));
      expect(Object.keys(window._alloSynthActiveNotes)).toHaveLength(1);
      await act(() => window.dispatchEvent(new CustomEvent('alloflow-mute-changed', { detail: { muted: true } })));
      expect(voices.every(n => n.stopAt <= ctx.currentTime)).toBe(true);
      expect(Object.keys(window._alloSynthActiveNotes)).toHaveLength(0);
      await act(() => vi.advanceTimersByTime(5000));
      expect(q('[data-demo]')).toBeNull();
      expect(view.data.echoSketch).toEqual(melody);
      expect(view.data.notesPlayed || 0).toBe(0);
      expect(view.awardXP).not.toHaveBeenCalled();
    });

  it('keeps repeated notes separate and releases preview oscillators on stop, blur, tempo, real input and tab change', async () => {
    enableAudio();
    const view = await mount('musicSynth', { synthTab: 'play', seqBPM: 120, vibratoDepth: 1,
      echoSketch: { profile: 'local-test', notes: [0, 0, 0], beats: [0.5, 2, 1] } });
    await click('[data-echo-compose]');
    await click('[data-echo-start]');
    for (const exit of [() => click('[data-echo-even]'), () => act(() => window.dispatchEvent(new Event('blur'))),
      () => play('C4'), () => view.patch({ seqBPM: 100 }), () => view.patch({ synthTab: 'chords' })]) {
      await click('[data-echo-even]');
      const ctx = window._alloSynthCtx;
      const notes = previewSources(ctx).slice(-6);
      expect(notes).toHaveLength(6);
      const beat = 60 / view.data.seqBPM;
      for (let i = 0; i < notes.length; i++) {
        expect(notes[i].startAt - notes[0].startAt).toBeCloseTo(Math.floor(i / 2) * beat);
      }
      const gate = [...Object.values(window._alloSynthActiveNotes)[0].env.outs][0];
      expect(gate.gain.events.at(-1)[1]).toBe(0);
      expect(gate.gain.events.at(-1)[2]).toBeLessThan(notes[2].startAt);
      await exit();
      expect(notes.every(n => n.stopAt <= ctx.currentTime)).toBe(true);
      expect(gate.disconnected).toBe(true);
      expect(q('[data-demo]')).toBeNull();
    }
  });

  it('finishes a blocked preview visually without leaving queued sound for a later gesture', async () => {
    const SynthContext = enableAudio();
    vi.stubGlobal('AudioContext', class extends SynthContext {
      constructor() { super('suspended'); this.blockResume = true; }
    });
    await mount('musicSynth', { synthTab: 'play', seqBPM: 120, echoSketch: melody });
    await click('[data-echo-compose]');
    await click('[data-echo-demo]');
    const ctx = window._alloSynthCtx;
    await act(() => vi.advanceTimersByTime(340));
    expect(q('[data-demo]')).toBe(key('E4'));
    expect(previewSources(ctx).every(n => n.stopAt <= ctx.currentTime)).toBe(true);
    ctx.setState('running');
    await act(() => vi.advanceTimersByTime(3000));
    expect(q('[data-demo]')).toBeNull();
    expect(Object.keys(window._alloSynthActiveNotes)).toHaveLength(0);
  });

  it('keeps every note visible in silent mode when the page pauses during playback', async () => {
    vi.useFakeTimers();
    const view = await mount('musicSynth', { synthTab: 'play', seqBPM: 120, echoSketch: melody });
    await click('[data-echo-compose]');
    await click('[data-echo-demo]');
    expect(q('[data-demo]')).toBe(key('C4'));
    vi.setSystemTime(Date.now() + 900);
    for (const [ms, pitch] of [[250, 'E4'], [250, 'G4'], [500, 'C5'], [1000, 'D5'], [250, 'G4']]) {
      await act(() => vi.advanceTimersByTime(ms));
      expect(q('[data-demo]')).toBe(key(pitch));
    }
    await act(() => vi.advanceTimersByTime(500));
    expect(q('[data-demo]')).toBeNull();
    expect(view.data.notesPlayed || 0).toBe(0);
  });

  it('keeps the first tapped note and prevents a second click on controls that may have moved', async () => {
    const view = await mount('musicSynth', { synthTab: 'play', seqBPM: 120 });
    await click('[data-echo-compose]');
    const tempo = q('.mus-echo-tempo input'), lengths = q('.mus-lengths');
    expect(tempo?.value).toBe('120');
    expect(lengths).toBeTruthy();
    expect(q('[data-echo-total]').dataset.echoTotal).toBe('0');
    await change('.mus-echo-tempo input', 60);
    const first = key('C4');
    for (const type of ['pointerdown', 'pointerup', 'touchend']) {
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.assign(event, { pointerType: 'touch', pointerId: 1 });
      await act(() => { first.dispatchEvent(event); });
      if (type === 'touchend') expect(event.defaultPrevented).toBe(true);
    }
    expect(q('.mus-echo-tempo input')).toBe(tempo);
    expect(q('.mus-lengths')).toBe(lengths);
    expect(q('[data-echo-seconds]').textContent).toBe('1.00 s');
    expect(view.data.echoSketch.notes).toEqual([0]);
    expect(view.data.activeKeys).toEqual([]);
    await click('[data-echo-remove]');
    expect(view.data.echoSketch.notes).toEqual([]);
    expect(q('.mus-echo-tempo input')).toBe(tempo);
    expect(q('.mus-lengths')).toBe(lengths);
  });

  it('changes the shared tempo from the melody and keeps pitch, beat lengths and score intact', async () => {
    enableAudio();
    const view = await mount('musicSynth', { synthTab: 'play', seqBPM: 120, echoSketch: melody });
    await click('[data-echo-compose]');
    const tempo = '.mus-echo-tempo input';
    const seconds = () => q('[data-echo-seconds]').textContent;
    expect(q(tempo).getAttribute('aria-valuetext')).toBe('120 BPM');
    expect(seconds()).toBe('2.75 s');
    await click('[data-echo-demo]');
    const ctx = window._alloSynthCtx;
    const first = previewSources(ctx);
    await change(tempo, 60);
    expect(view.data.seqBPM).toBe(60);
    expect(q('[data-demo]')).toBeNull();
    expect(first.every(n => n.stopAt <= ctx.currentTime)).toBe(true);
    expect(seconds()).toBe('5.50 s');
    await click('[data-echo-even]');
    expect(seconds()).toBe('6.00 s');
    expect(all('.mus-beatline i').every(n => n.style.flexGrow === '1')).toBe(true);
    await click('[data-echo-demo]');
    const sounding = previewSources(ctx).slice(-6);
    expect(sounding.map(v => +(v.startAt - sounding[0].startAt).toFixed(3))).toEqual([0, 0.5, 1, 2, 4, 4.5]);
    expect(all('.mus-beatline i').map(n => Number(n.style.flexGrow))).toEqual(melody.beats);
    ctx.advance(6);
    await act(() => vi.advanceTimersByTime(600));
    expect(q('[data-demo]')).toBeNull();
    expect(Object.keys(window._alloSynthActiveNotes)).toHaveLength(0);
    expect(view.data.echoSketch).toEqual(melody);
    expect(view.data.notesPlayed || 0).toBe(0);
    expect(view.awardXP).not.toHaveBeenCalled();
  });

  it('keeps the oscilloscope on the audible path through the effects mix, including after a context restart', async () => {
    const SynthContext = enableAudio();
    await mount('musicSynth', { synthTab: 'play', echoSketch: { profile: 'local-test', notes: [0, 4], beats: [0.5, 2] } });
    await click('[data-echo-compose]');
    let previous;
    for (const selector of ['[data-echo-demo]', '[data-echo-even]']) {
      await click(selector);
      const ctx = window._alloSynthCtx;
      expect(ctx).toBeInstanceOf(SynthContext);
      expect(ctx).not.toBe(previous);
      const scope = window._alloSynthAnalyser;
      const compressors = ctx.nodes.filter(n => n.kind === 'limiter');
      expect(compressors).toHaveLength(1);
      expect([...compressors[0].outs]).toEqual([scope]);
      expect(ctx.nodes.filter(n => n.outs.has(ctx.destination))).toEqual([scope]);
      expect(Object.keys(window._alloSynthActiveNotes)).toHaveLength(1);
      const curve = window._alloSynthEffects.distortion.curve;
      expect(curve).toBeInstanceOf(Float32Array);
      await click(selector);
      expect(Object.keys(window._alloSynthActiveNotes)).toHaveLength(0);
      expect(window._alloSynthEffects.distortion.curve).toBe(curve);
      ctx.state = 'closed';
      previous = ctx;
    }
  });

  it('times each personal note in beats and gives the same visual cues in silent mode', async () => {
    vi.useFakeTimers();
    const view = await mount('musicSynth', { synthTab: 'play', seqBPM: 120,
      echoSketch: { profile: 'local-test', notes: [0, 4, 7] } });
    await click('[data-echo-compose]');
    expect(q('[data-echo-total]').textContent).toContain('3 beats');
    await click('[data-echo-slot="0"]');
    await click('[data-echo-beat="0.5"]');
    expect(q('[data-echo-slot="0"]').getAttribute('aria-label')).toContain('Half a beat');
    await click('[data-echo-slot="1"]');
    await click('[data-echo-beat="2"]');
    expect(q('[data-echo-total]').textContent).toBe('3.5 beats · 120 BPM');
    expect(view.data.echoSketch.beats).toEqual([0.5, 2, 1]);
    await click('[data-echo-demo]');
    const advance = ms => act(() => vi.advanceTimersByTime(ms));
    await advance(249);
    expect(q('[data-demo]')).toBe(key('C4'));
    await advance(1);
    expect(q('[data-demo]')).toBe(key('E4'));
    expect(q('.mus-lengths [data-current]').dataset.echoDuration).toBe('2');
    await advance(999);
    expect(q('[data-demo]')).toBe(key('E4'));
    await advance(1);
    expect(q('[data-demo]')).toBe(key('G4'));
    await advance(500);
    expect(q('[data-demo]')).toBeNull();
    expect(view.data.notesPlayed || 0).toBe(0);
    expect(view.awardXP).not.toHaveBeenCalled();
    await click('[data-echo-start]');
    for (const name of ['C4', 'E4', 'G4']) await play(name);
    expect(q('[data-music-echo="finished"]')).toBeTruthy();
  });

  it('compares an even pulse without mutating the original melody or self-scoring', async () => {
    vi.useFakeTimers();
    const sketch = { profile: 'local-test', notes: [0, 2, 4], beats: [0.5, 1, 2] };
    const view = await mount('musicSynth', { synthTab: 'play', seqBPM: 120, echoSketch: sketch });
    await click('[data-echo-compose]');
    await click('[data-echo-start]');
    await click('[data-echo-even]');
    expect(q('[data-echo-total]').dataset.echoTotal).toBe('3');
    expect(all('[data-echo-duration]').map(el => el.dataset.echoDuration)).toEqual(['1', '1', '1']);
    await act(() => vi.advanceTimersByTime(499));
    expect(q('[data-demo]')).toBe(key('C4'));
    await act(() => vi.advanceTimersByTime(1));
    expect(q('[data-demo]')).toBe(key('D4'));
    await click('[data-echo-demo]');
    expect(q('[data-echo-total]').dataset.echoTotal).toBe('3.5');
    await act(() => vi.advanceTimersByTime(250));
    expect(q('[data-demo]')).toBe(key('D4'));
    await click('[data-echo-even]');
    await view.patch({ seqBPM: 60 });
    expect(q('[data-demo]')).toBeNull();
    await act(() => vi.advanceTimersByTime(5000));
    expect(q('[data-mus-next]')).toBe(key('C4'));
    expect(view.data.echoSketch).toEqual(sketch);
    expect(view.data.notesPlayed || 0).toBe(0);
    expect(view.awardXP).not.toHaveBeenCalled();
  });

  it('keeps durations on replacement, removes the matching beat and stops on a rhythm-only restore', async () => {
    vi.useFakeTimers();
    const sketch = beats => ({ profile: 'local-test', notes: [0, 4, 7], beats });
    const view = await mount('musicSynth', { synthTab: 'play', seqBPM: 90, echoSketch: sketch([2, 0.5, 1]) });
    await click('[data-echo-compose]');
    await click('[data-echo-slot="1"]');
    await click('[data-echo-demo]');
    await click('[data-echo-beat="2"]');
    expect(q('[data-demo]')).toBeNull();
    await play('D4');
    expect(view.data.echoSketch).toMatchObject({ notes: [0, 2, 7], beats: [2, 2, 1] });
    await click('[data-echo-slot="0"]');
    await click('[data-echo-remove]');
    await play('B4');
    expect(view.data.echoSketch).toMatchObject({ notes: [2, 7, 11], beats: [2, 1, 1] });
    await click('[data-echo-start]');
    await click('[data-echo-demo]');
    await view.patch({ echoSketch: { ...view.data.echoSketch, beats: [0.5, 0.5, 2] } });
    expect(q('[data-demo]')).toBeNull();
    expect(q('[data-mus-next]')).toBe(key('D4'));
    for (const beats of [[1, 0.5], [2, '1', 1], [2, 8, 1], [0, 1, 1], null, { length: 3 }]) {
      await view.patch({ echoSketch: sketch(beats) });
      expect(all('[data-echo-duration]').map(el => el.dataset.echoDuration)).toEqual(['1', '1', '1']);
    }
  });

  it('writes a personal pattern, replaces and removes one note, then practices it across octave changes', async () => {
    const view = await mount('musicSynth', { synthTab: 'play' });
    await click('[data-echo-compose]');
    expect(q('[data-echo-start]').disabled).toBe(true);
    expect(q('[data-echo-demo]').disabled).toBe(true);
    await play('C4');
    await play('C4');
    expect(q('.mus-contour polyline').getAttribute('points')).not.toMatch(/NaN|Infinity/);
    expect(view.data.echoSketch.notes).toEqual([0, 0]);
    await click('[data-echo-slot="1"]');
    await play('F#4');
    expect(view.data.echoSketch.notes).toEqual([0, 6]);
    await play('B5');
    await click('[data-echo-slot="0"]');
    await click('[data-echo-remove]');
    expect(view.data.echoSketch.notes).toEqual([6, 23]);
    await click('[data-echo-start]');
    expect(q('[data-mus-next]')).toBe(key('F#4'));
    await play('F#4');
    await play('B5');
    expect(q('[data-music-echo="finished"]')).toBeTruthy();
    await click('[aria-label="Octave 5"]');
    await click('[data-echo-compose]');
    expect(all('[data-echo-slot]').map(el => el.textContent)).toEqual(['F#5', 'B6']);
    await click('[data-echo-remove]');
    expect(q('[data-echo-start]').disabled).toBe(true);
    expect(view.data.echoSketch.notes).toEqual([6]);
    expect(view.other).toEqual({ saved: 42 });
  });

  it('respects Scale Lock, keeps six slots, and never records its own preview', async () => {
    vi.useFakeTimers();
    const view = await mount('musicSynth', { synthTab: 'play', scaleLock: true,
      echoSketch: { profile: 'local-test', notes: [1, 4] } });
    await click('[data-echo-compose]');
    expect(q('[data-echo-slot="0"]').getAttribute('data-outside')).toBe('true');
    expect(q('[data-echo-start]').disabled).toBe(true);
    await click('[data-echo-slot="0"]');
    const typed = { target: key('C4'), key: 'z' };
    await act(() => window._alloSynthKeyDown(typed));
    await act(() => window._alloSynthKeyUp(typed));
    await click('[data-echo-demo]');
    await act(() => vi.advanceTimersByTime(2500));
    expect(view.data.echoSketch.notes).toEqual([0, 4]);
    expect(view.data.notesPlayed).toBe(1);
    for (const n of ['D4', 'E4', 'G4', 'C4', 'A4']) await play(n);
    expect(view.data.echoSketch.notes).toEqual([0, 4, 2, 4, 7, 0]);
    await click('[data-echo-start]');
    await change('[aria-label="Melody pattern"]', 0);
    expect(all('.mus-echo-track li')).toHaveLength(4);
    await change('[aria-label="Melody pattern"]', 3);
    expect(all('.mus-echo-track li')).toHaveLength(6);
    await view.patch({ intervalGame: { answer: 'Perfect 5th', answered: false } });
    expect(q('[data-echo-compose],[data-echo-slot]')).toBeNull();
    expect(view.awardXP).not.toHaveBeenCalled();
  });

  it('does not load corrupt or other-profile note positions', async () => {
    const view = await mount('musicSynth', { synthTab: 'play', echoSketch: { profile: 'elsewhere', notes: [4, 7] } });
    await click('[data-echo-compose]');
    expect(q('[data-echo-slot]')).toBeNull();
    for (const notes of [[-1, 0], [0, 24], [1, '4'], [6, null], Array(7).fill(3)]) {
      await view.patch({ echoSketch: { profile: 'local-test', notes } });
      expect(q('[data-echo-slot]')).toBeNull();
    }
  });

  it('restarts a restored personal melody safely even while a longer one is in progress', async () => {
    vi.useFakeTimers();
    const sketch = notes => ({ profile: 'local-test', notes });
    const view = await mount('musicSynth', { synthTab: 'play', echoSketch: sketch([0, 2, 4, 5, 7, 0]) });
    await click('[data-echo-compose]');
    await click('[data-echo-start]');
    for (const note of ['C4', 'D4', 'E4', 'F4']) await play(note);
    expect(q('[data-mus-next]')).toBe(key('G4'));
    await view.patch({ echoSketch: sketch([7, 4]) });
    expect(q('[data-music-echo="0"]')).toBeTruthy();
    expect(q('[data-mus-next]')).toBe(key('G4'));
    await click('[data-echo-demo]');
    expect(q('[data-demo]')).toBe(key('G4'));
    await view.patch({ echoSketch: sketch([2, 0]) });
    expect(q('[data-demo]')).toBeNull();
    expect(q('[data-mus-next]')).toBe(key('D4'));
    await act(() => vi.advanceTimersByTime(1500));
    expect(q('[data-demo]')).toBeNull();
    await view.patch({ echoSketch: null });
    expect(q('[data-music-echo="free"]')).toBeTruthy();
    expect(view.data.notesPlayed).toBe(4);
  });

  it('releases held keys and opens incomplete or out-of-scale restores in the editor', async () => {
    const sketch = notes => ({ profile: 'local-test', notes });
    const view = await mount('musicSynth', { synthTab: 'play', scaleLock: true, echoSketch: sketch([0, 2]) });
    await click('[data-echo-compose]');
    await click('[data-echo-start]');
    await act(() => window._alloSynthKeyDown({ key: 'z', target: key('C4') }));
    expect(view.data.activeKeys).toEqual(['C4']);
    await view.patch({ echoSketch: sketch([1, 2]) });
    expect(view.data.activeKeys).toEqual([]);
    expect(q('[data-music-echo="edit"]')).toBeTruthy();
    expect(q('[data-echo-slot="0"]').getAttribute('data-outside')).toBe('true');
    expect(q('[data-echo-start]').disabled).toBe(true);
    await click('[data-echo-slot="0"]');
    await play('C4');
    expect(view.data.echoSketch.notes).toEqual([0, 2]);
    await click('[data-echo-start]');
    await view.patch({ echoSketch: sketch([4]) });
    expect(q('[data-music-echo="edit"]')).toBeTruthy();
    expect(q('[data-echo-start]').disabled).toBe(true);
    await play('G4');
    await click('[data-echo-start]');
    expect(q('[data-mus-next]')).toBe(key('E4'));
    expect(view.data.echoSketch.notes).toEqual([4, 7]);
    expect(view.data.notesPlayed).toBe(3);
  });

  it('moves focus by pitch across octaves without playing, skipping disabled notes and preserving Tab', async () => {
    const view = await mount('musicSynth', { synthTab: 'play' });
    await click('[data-echo-compose]');
    async function pressKey(value, pitch, handled = true) {
      const event = new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true });
      await act(() => document.activeElement.dispatchEvent(event));
      expect(event.defaultPrevented).toBe(handled);
      expect(document.activeElement).toBe(key(pitch));
    }
    key('C4').focus();
    await pressKey('ArrowRight', 'C#4');
    await pressKey('Home', 'C4');
    await view.patch({ scaleLock: true });
    await pressKey('ArrowRight', 'D4');
    key('B4').focus();
    await pressKey('ArrowRight', 'C5');
    await pressKey('ArrowLeft', 'B4');
    await pressKey('End', 'B5');
    await pressKey('ArrowRight', 'B5');
    await pressKey('Tab', 'B5', false);
    expect(view.data.echoSketch).toBeUndefined();
    expect(view.data.notesPlayed || 0).toBe(0);
  });

  it('plays and releases on Enter and Space without double hits or out-of-scale notes', async () => {
    const view = await mount('musicSynth', { synthTab: 'play', scaleLock: true });
    await click('[data-echo-compose]');
    const fire = (el, type, value, repeat = false) => act(() => {
      el.dispatchEvent(new KeyboardEvent(type, { key: value, repeat, bubbles: true, cancelable: true }));
    });
    const outside = q('[aria-label="C#4 (out of scale)"]');
    for (const value of ['Enter', ' ']) {
      await fire(outside, 'keydown', value);
      await fire(outside, 'keyup', value);
      const note = key('C4');
      await fire(note, 'keydown', value);
      expect(note.getAttribute('aria-pressed')).toBe('true');
      await fire(note, 'keydown', value, true);
      expect(view.data.activeKeys).toEqual(['C4']);
      await fire(note, 'keyup', value);
      expect(note.getAttribute('aria-pressed')).toBe('false');
      expect(view.data.activeKeys).toEqual([]);
    }
    expect(view.data.echoSketch.notes).toEqual([0, 0]);
    expect(view.data.notesPlayed).toBe(2);
  });

  it('retains rapid notes in order even when they arrive before another render', async () => {
    const view = await mount('musicSynth', { synthTab: 'play' });
    await click('[data-echo-compose]');
    const target = key('C4');
    const type = keys => act(() => {
      for (const k of keys) {
        window._alloSynthKeyDown({ key: k, target });
        window._alloSynthKeyUp({ key: k, target });
      }
    });
    await type(['z', 'x', 'c']);
    expect(view.data.echoSketch.notes).toEqual([0, 2, 4]);
    expect(view.data).toMatchObject({ notesPlayed: 3, prevNote: 'D4', lastNote: 'E4' });
    expect(view.data.prevFreq).toBeCloseTo(293.66, 1);
    await click('[data-echo-slot="1"]');
    await click('[data-echo-beat="2"]');
    await type(['b', 'x']);
    expect(view.data.echoSketch.notes).toEqual([0, 7, 4, 2]);
    expect(view.data.echoSketch.beats).toEqual([1, 2, 1, 1]);
    expect(view.data).toMatchObject({ notesPlayed: 5, prevNote: 'G4', lastNote: 'D4' });
    expect(view.data.prevFreq).toBeCloseTo(392, 1);
    expect(view.data.activeKeys).toEqual([]);
  });

  it('shares the chosen root, octave and scale between switches, typed keys and the melody', async () => {
    const view = await mount('musicSynth', { synthTab: 'play', selectedRoot: 'D', scaleLock: true });
    expect(all('.mus-octave .mus-note')).toHaveLength(24);
    expect(key('D4').dataset.root).toBe('true');
    expect(key('D5').dataset.root).toBe('true');
    expect(q('[aria-label="C4 (out of scale)"]').getAttribute('aria-disabled')).toBe('true');
    expect(key('C#4').getAttribute('aria-disabled')).toBe('false');
    expect(key('D5').getAttribute('aria-keyshortcuts')).toBe('.');
    await click('[data-echo-start]');
    expect(all('.mus-echo-track li').map(el => el.textContent)).toEqual(['D4', 'E4', 'F#4', 'D4']);
    await play('A4');
    expect(q('.mus-echo-copy').textContent).toContain('Go lower to D4');
    expect(q('[data-mus-next]')).toBe(key('D4'));
    const typed = { target: key('D4'), key: 'x' };
    await act(() => window._alloSynthKeyDown(typed));
    await act(() => window._alloSynthKeyUp(typed));
    expect(q('[data-mus-next]')).toBe(key('E4'));
    for (const note of ['E4', 'F#4', 'D4']) await play(note);
    expect(q('[data-music-echo="finished"]')).toBeTruthy();
    expect(view.data.activeKeys).toEqual([]);
    expect(view.data.notesPlayed).toBe(5);
    await change('[aria-label="Melody pattern"]', 2);
    expect(all('.mus-echo-track li')).toHaveLength(6);
    await change('[aria-label="Root note"]', 'B');
    expect(q('[data-music-echo="free"]')).toBeTruthy();
    expect(key('B4').dataset.root).toBe('true');
    expect(key('C#5')).toBeTruthy();
    expect(view.other).toEqual({ saved: 42 });
  });

  it('offers silent visual playback, cancels on input or mute and never self-scores', async () => {
    vi.useFakeTimers();
    const view = await mount('musicSynth', { synthTab: 'play', octave: '5', seqBPM: 120 });
    expect(q('[data-echo-demo]').textContent).toContain('Watch');
    await click('[data-echo-start]');
    await click('[data-echo-demo]');
    expect(q('[data-demo]')).toBe(key('C4'));
    await act(() => vi.advanceTimersByTime(500));
    expect(q('[data-demo]')).toBe(key('D4'));
    expect(view.data.lastNote).toBeUndefined();
    await act(() => window.dispatchEvent(new CustomEvent('alloflow-mute-changed', { detail: { muted: true } })));
    await act(() => vi.advanceTimersByTime(2500));
    expect(q('[data-demo]')).toBeNull();
    expect(q('[data-mus-next]')).toBe(key('C4'));
    await click('[data-echo-demo]');
    await play('C4');
    expect(q('[data-demo]')).toBeNull();
    expect(q('[data-mus-next]')).toBe(key('D4'));
    await view.patch({ intervalGame: { answer: 'Perfect 5th', answered: false } });
    expect(q('[data-music-echo]')).toBeNull();
  });

  it('releases held keys on blur, octave changes and tab changes', async () => {
    const view = await mount('musicSynth', { synthTab: 'play' });
    const down = async () => act(() => window._alloSynthKeyDown({ key: 'z', target: q('.mus-note') }));
    await down();
    expect(view.data.activeKeys).toEqual(['C4']);
    await act(() => window.dispatchEvent(new Event('blur')));
    expect(view.data.activeKeys).toEqual([]);
    await down();
    await change('[aria-label="Root note"]', 'G');
    expect(view.data.activeKeys).toEqual([]);
    await down();
    await click('[aria-label="Octave 5"]');
    expect(view.data.activeKeys).toEqual([]);
    await down();
    expect(view.data.activeKeys).toEqual(['C5']);
    await click(all('[role=tab]').find(el => el.textContent.includes('Scales')));
    expect(view.data.activeKeys).toEqual([]);
    expect(q('.mus-note')).toBeNull();
  });
});
