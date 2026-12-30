// The five entry experiences use the production tool state and real React events.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const ids = { graphcalc: 'graphCalc', heatlab: 'heatLab', perception: 'perceptionLab', cellular: 'cellularLab', wave: 'wave' };
let root, host, state, award, actFlag;
const q = selector => host.querySelector(selector);
const all = selector => [...host.querySelectorAll(selector)];
const click = selector => React.act(() => q(selector).click());

function input(selector, value) {
  const el = q(selector);
  React.act(() => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, String(value));
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

beforeEach(() => {
  actFlag = globalThis.IS_REACT_ACT_ENVIRONMENT;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  resetStemLab();
  host = document.createElement('div');
  document.body.appendChild(host);
  award = vi.fn();
  vi.stubGlobal('matchMedia', vi.fn(media => ({
    media, matches: media.includes('reduced-motion'), addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
  })));
  vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(0);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (type) {
    if (type !== '2d') return null;
    const gradient = () => ({ addColorStop() {} });
    return new Proxy({ canvas: this, measureText: s => ({ width: String(s).length * 7 }), createLinearGradient: gradient, createRadialGradient: gradient },
      { get: (o, key) => key in o ? o[key] : () => {} });
  });
});

afterEach(() => {
  if (root) React.act(() => root.unmount());
  root = null;
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  globalThis.IS_REACT_ACT_ENVIRONMENT = actFlag;
});

function mount(name, initial = {}, options = {}) {
  const tool = loadTool('stem_lab/stem_tool_' + name + '.js', ids[name]);
  let replaceData;
  function Panel() {
    const [data, setData] = React.useState({ otherTool: { note: 'keep me' }, ...initial });
    state = data;
    replaceData = setData;
    return tool.render(makeCtx({ toolData: data, setToolData: setData, awardXP: award, reduceMotion: true, gradeLevel: '7th Grade', ...options }));
  }
  root = ReactDOMClient.createRoot(host);
  // Keep the same tool mounted while the host replaces the learner and saved work.
  const render = (activeProfileId, restoredData) => React.act(() => {
    if (restoredData) {
      options = { ...options, activeProfileId };
      replaceData(restoredData);
    }
    root.render(React.createElement(Panel));
  });
  render();
  return render;
}

describe('Graph examples', () => {
  it('keeps the empty graph visible when a learner saved a different window', () => {
    const bounds = { xmin: -10, xmax: 10, ymin: -10, ymax: 25 };
    mount('graphcalc', { graphCalc: { funcs: [{ expr: '' }], window: bounds } });
    expect(q('.gc-preview')).toBeNull();
    click('[data-gc-examples]');
    input('.gc-try input', 2);
    click('.gc-preview-head button');
    expect(state.graphCalc.window).toEqual(bounds);
    expect(state.graphCalc.funcs).toEqual([{ expr: '' }]);
    expect(award).not.toHaveBeenCalled();
  });

  it('respects a dismissed preview when the default window is saved', () => {
    const bounds = { xmin: -10, xmax: 10, ymin: -10, ymax: 10 };
    mount('graphcalc', { graphCalc: { window: bounds, _example: false } });
    expect(q('.gc-preview')).toBeNull();
    click('[data-gc-examples]');
    expect(q('.gc-preview')).toBeTruthy();
    click('.gc-preview-head button');
    expect(q('.gc-preview')).toBeNull();
    expect(state.graphCalc.window).toEqual(bounds);
  });

  it('lets the learner try a coefficient before appending to free rows, even offline', () => {
    vi.stubGlobal('math', undefined);
    const funcs = ['x+2', '', 'x+3', 'x-9', '', 'x+5'].map((expr, i) => ({ expr, custom: i }));
    mount('graphcalc', { graphCalc: { funcs, sliderA: 6, _challengesDone: [3], window: { xmin: -7, xmax: 7, ymin: -8, ymax: 8 } } });
    click('[data-gc-examples]');
    expect(all('[data-gc-example] svg')).toHaveLength(4);
    expect(q('.gc-intro').textContent).toContain('Parabola');
    expect(q('.graphcalc-header-actions').textContent).toContain('−5 ≤ x ≤ 5');
    input('.gc-try input', 2);
    expect(q('.gc-try [role=status]').textContent).toContain('from 0 to 4');
    expect(state.graphCalc.funcs).toEqual(funcs);
    expect(award).not.toHaveBeenCalled();
    click('[data-gc-add="compare"]');
    expect(state.graphCalc.funcs.map(f => f.expr)).toEqual(['x+2', 'x^2 - 4', 'x+3', 'x-9', '2*x^2 - 4', 'x+5']);
    expect(state.graphCalc.funcs.map(f => f.custom)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(state.graphCalc).toMatchObject({ sliderA: 6, _challengesDone: [3], window: { xmin: -7 } });
    expect(q('canvas')._gcMotion.ptLen[4]).toBeGreaterThan(0);
    expect(q('.graphcalc-header-actions').textContent).toContain('[-7,7]');
    click('[data-gc-examples]');
    click('[data-gc-example="trig"]');
    expect(q('.gc-intro').textContent).toContain('Trig wave');
    expect(q('.graphcalc-header-actions').textContent).toContain('−7 ≤ x ≤ 7');
    expect(q('[data-gc-add]')).toBeNull();
    expect(q('.gc-actions [role=status]').textContent).toContain('All six rows are in use');
    expect(state.otherTool.note).toBe('keep me');
  });

  it('keeps a preview out of the editable graph and never partially loads a pair', () => {
    const funcs = ['x', 'x+1', 'x+2', 'x+3', 'x+4', ''].map(expr => ({ expr }));
    mount('graphcalc', { graphCalc: { funcs } });
    click('[data-gc-examples]');
    click('[data-gc-example="cross"]');
    expect(q('[data-gc-add]')).toBeNull();
    expect(q('.gc-actions [role=status]').textContent).toContain('two empty rows');
    expect(state.graphCalc.funcs).toEqual(funcs);
    click('.gc-preview-head button');
    expect(state.graphCalc.funcs).toEqual(funcs);
  });

  it('expands a short saved list only on append and can plot the examples without math.js', () => {
    vi.stubGlobal('math', undefined);
    const funcs = [{ expr: 'log(x)' }, { expr: '-x^2' }, { expr: '.5x' }, { expr: 'sin(x' }];
    mount('graphcalc', { graphCalc: { funcs } });
    expect(q('[data-gc-example]')).toBeNull();
    click('[data-gc-examples]');
    click('[data-gc-example="exp"]');
    expect(q('.gc-try [role=status]').textContent).toContain('At x = 0, y goes from 1 to 0.5');
    click('[data-gc-example="trig"]');
    expect(q('.gc-try [role=status]').textContent).toContain('At x = π/2, y goes from 1 to 0.5');
    expect(state.graphCalc.funcs).toEqual(funcs);
    click('[data-gc-add="preset"]');
    expect(state.graphCalc.funcs.map(f => f.expr)).toEqual([...funcs.map(f => f.expr), 'sin(x)', 'cos(x)']);
    expect(Array.from(q('canvas')._gcMotion.ptLen, len => len > 0)).toEqual([true, true, true, false, true, true]);
    expect(award).not.toHaveBeenCalled();
  });
});

describe('Heat race', () => {
  it('requires a prediction, advances the solver and logs the explanation with the measured times', () => {
    mount('heatlab', { _heatLab: { log: [{ kind: 'earlier', at: 15 }] } });
    expect(q('[data-ht-fr-start]').disabled).toBe(true);
    expect(q('[data-ht-fr-result]')).toBeNull();
    click('[data-ht-fr-opt="b"] input');
    click('[data-ht-fr-start]');
    expect(all('[data-ht-lane]')).toHaveLength(2);
    expect(q('#ht-fr-explain')).toBeNull();
    click('[data-ht-finish]');
    const sample = q('[data-ht-stage] canvas')._heatSnapshot();
    expect(state._heatLab.firstRace).toMatchObject({ winner: 'a', correct: false, reachA: sample.a.reach, reachB: sample.b.reach });
    expect(sample.a.reach).toBeLessThan(sample.b.reach);
    input('#ht-fr-explain', 'The copper midpoint reached 50 degrees first.');
    click('[data-ht-save-explain]');
    expect(q('[data-ht-save-explain]').disabled).toBe(true);
    const log = state._heatLab.log;
    expect(log[0].kind).toBe('earlier');
    expect(log[1]).toMatchObject({ guess: 'b', first: 'a', reachA_s: sample.a.reach, reachB_s: sample.b.reach, explanation: 'The copper midpoint reached 50 degrees first.' });
    click('[data-ht-fr-next]');
    expect(state._heatLab.log).toEqual(log);
    expect(q('[data-ht-fr-start]').disabled).toBe(true);
    expect(award).not.toHaveBeenCalled();
  });

  it('moves keyboard focus to the selected probe and withholds a mixed-temperature verdict', () => {
    mount('heatlab');
    click('[data-ht-sensors] button:nth-child(2)');
    expect(document.activeElement.id).toBe('heat-probe-1');
    click('[data-ht-fr-opt="a"] input');
    click('[data-ht-fr-start]');
    const canvas = q('[data-ht-stage] canvas');
    React.act(() => canvas._heatStep());
    input('#heat-hot-end', 120);
    React.act(() => canvas._heatStep(true));
    expect(q('[data-ht-fr-result]')).toBeNull();
    expect(q('[data-ht-fr-again]')).toBeTruthy();
  });

  it('keeps a pending explanation and the oldest record when the log is full', () => {
    const log = Array.from({ length: 200 }, (_, at) => ({ kind: 'conduction', at }));
    const firstRace = { stage: 'done', pick: 'a', correct: true, winner: 'a', reachA: 22.5, reachB: 22200 };
    mount('heatlab', { _heatLab: { log, firstRace } });
    input('#ht-fr-explain', 'My draft still matters');
    expect(q('[data-ht-save-explain]').disabled).toBe(true);
    expect(q('[data-ht-fr-next]').disabled).toBe(true);
    expect(q('[data-ht-first-race] [role=status]').textContent).toContain('log is full');
    expect(state._heatLab.log).toEqual(log);
    expect(state._heatLab.firstRace.explanation).toBe('My draft still matters');
  });

  it('saves the times and pending explanation exactly once on moving to a new prediction', () => {
    const firstRace = { stage: 'done', pick: 'b', correct: false, winner: 'a', reachA: 22.5, reachB: 22200 };
    mount('heatlab', { _heatLab: { firstRace } });
    input('#ht-fr-explain', 'I measured a faster rise in copper.');
    click('[data-ht-fr-next]');
    expect(state._heatLab.log).toHaveLength(1);
    expect(state._heatLab.log[0]).toMatchObject({ reachA_s: 22.5, reachB_s: 22200, explanation: 'I measured a faster rise in copper.' });
    expect(state._heatLab.firstRace).toMatchObject({ a: 'aluminium', b: 'steel', pick: null, stage: 'predict' });
    expect(q('[data-ht-fr-result]')).toBeNull();
  });
});

describe('Perception comparisons', () => {
  it('shows the impression beside the drawing values only on reveal and keeps work across experiments', () => {
    mount('perception', { perceptionLab: { models: { brightness: { target: 91, note: 'Try swapping' } } } });
    expect(q('[data-perception-evidence]')).toBeNull();
    click('[data-perception-reveal]');
    click('[data-perception-reveal]');
    expect(award).not.toHaveBeenCalled();
    click('[data-perception-choice="Left"]');
    expect(q('[data-perception-evidence]')).toBeNull();
    click('[data-perception-reveal]');
    expect(all('[data-perception-evidence] dd').map(d => d.textContent)).toEqual(['Left', 'Both squares: RGB 91, 91, 91.']);
    // The existing exploration milestone rewards making an observation
    // before revealing. Reopening the same result cannot earn it again.
    expect(award).toHaveBeenCalledWith('perceptionLab', 10, expect.any(String));
    click('[data-perception-reveal]');
    click('[data-perception-reveal]');
    expect(award).toHaveBeenCalledTimes(1);
    click('[data-perception-reveal]');
    expect(q('[data-perception-evidence]')).toBeNull();
    click('[data-perception-experiment="necker"]');
    click('[data-perception-choice="It changes"]');
    click('[data-perception-reveal]');
    expect(q('[data-perception-evidence]').textContent).toContain('no unique front face');
    click('[data-perception-experiment="brightness"]');
    expect(state.perceptionLab.models.brightness).toMatchObject({ prediction: 'Left', note: 'Try swapping', reveal: false });
  });

  it('reports the actual drawing for each type of illusion alongside the selected response', () => {
    mount('perception');
    const experiments = [
      ['ebbinghaus', 'Right', '48 drawing units'],
      ['mullerLyer', 'Top', '400 drawing units'],
      ['cafeWall', 'Tilted', 'identical start and end height'],
      ['moire', 'Fine lines', '5°'],
      ['ponzo', 'Upper', '240 drawing units'],
    ];
    for (const [id, impression, measurement] of experiments) {
      click('[data-perception-experiment="' + id + '"]');
      click('[data-perception-choice="' + impression + '"]');
      expect(q('[data-perception-evidence]')).toBeNull();
      click('[data-perception-reveal]');
      const values = all('[data-perception-evidence="' + id + '"] dd');
      expect(values[0].textContent).toBe(impression);
      expect(values[1].textContent).toContain(measurement);
    }
  });
});

describe('Life step evidence', () => {
  const gridKey = (key, ctrlKey = false) => React.act(() => q('[data-life-grid]').dispatchEvent(
    new KeyboardEvent('keydown', { key, ctrlKey, bubbles: true })));
  const markCell = () => gridKey(' ');

  it('uses the selected edge rule to explain a corner birth or three isolated deaths', () => {
    mount('cellular');
    click('#cell-life-step + button + button'); // Clear
    // Leave the top left empty. The other three corners all touch it when the edges wrap.
    gridKey('Home', true);
    gridKey('End');
    markCell();
    gridKey('End', true);
    markCell();
    gridKey('Home');
    markCell();
    click('#cell-life-step');
    const evidence = () => q('[data-life-review] [role="status"]').textContent;
    expect(evidence()).toMatch(/Row 1, column 1.*3.*came alive/);
    expect(all('[data-life-counted]')).toHaveLength(3);
    click('#cell-life-step + button'); // Rewind
    click('[data-life-more="world"] summary');
    React.act(() => all('[data-life-more="world"] button').find(el => el.textContent === 'Wrapping edges').click());
    click('#cell-life-step');
    expect(evidence()).toMatch(/Row 1, column 40.*0.*died/);
    expect(all('[data-life-counted]')).toHaveLength(0);
    expect(q('[data-life-review]').textContent).toContain('Cell 1 of 3');
    expect(award).not.toHaveBeenCalled();
  });

  it('locks starters during a pending prediction and releases them after a result', () => {
    mount('cellular');
    click('[data-life-starter="blinker"]');
    click('input[name="cell-life-predict"]');
    click('#cell-predict-lock');
    expect(q('[data-life-predict]').dataset.lifePredict).toBe('locked');
    expect(q('[data-life-starter="block"]').disabled).toBe(true);
    expect(q('[data-life-review]')).toBeNull();
    click('#cell-predict-skip');
    expect(q('[data-life-predict]').dataset.lifePredict).toBe('done');
    expect(q('[data-life-starter="block"]').disabled).toBe(false);
    click('#cell-life-step');
    expect(q('[data-life-review]')).toBeTruthy();
    expect(award).not.toHaveBeenCalled();
  });

  it('counts the previous cells of a blinker, showing births, deaths and survivors without looking ahead', () => {
    mount('cellular');
    expect(all('[data-life-starter] svg').map(svg => svg.querySelectorAll('rect').length - 1)).toEqual([5, 3, 4, 48]);
    click('[data-life-starter="blinker"]');
    expect(q('[data-life-review]')).toBeNull();
    click('#cell-life-step');
    const evidence = () => q('[data-life-review] [role="status"]').textContent;
    expect(evidence()).toMatch(/Row 19, column 20.*3.*came alive.*B3/);
    expect(q('[data-life-trace]').dataset.lifeTrace).toBe(String(18 * 40 + 19));
    expect(all('[data-life-counted]').map(t => t.textContent)).toEqual(['1', '2', '3']);
    click('button[aria-label="Next cell"]');
    click('button[aria-label="Next cell"]');
    expect(evidence()).toMatch(/1.*died.*S23/);
    expect(all('[data-life-counted]')).toHaveLength(1);
    click('button[aria-label="Next cell"]');
    click('button[aria-label="Next cell"]');
    expect(evidence()).toMatch(/2.*stayed alive.*S23/);
    expect(all('[data-life-counted]')).toHaveLength(2);
    markCell();
    expect(q('[data-life-review]')).toBeNull();
    expect(q('[data-life-trace]')).toBeNull();
    click('#cell-tab-practice');
    expect(q('[data-life-starter]')).toBeNull();
    expect(q('[data-life-review]')).toBeNull();
    expect(award).not.toHaveBeenCalled();
  });

  it('returns to the original drawing with its generation and undo history intact', () => {
    mount('cellular');
    markCell();
    const describe = () => q('#cell-life-grid-desc').textContent;
    const drawing = describe();
    click('#cell-life-step');
    const afterStep = describe();
    click('[data-life-starter="block"]');
    click('#cell-life-step');
    expect(q('[data-life-review]').textContent).toContain('stayed alive');
    click('[data-life-starter="pulsar"]');
    markCell();
    click('#cell-return-grid');
    expect(q('#cell-keep-grid')).toBeTruthy();
    click('#cell-keep-grid');
    expect(describe()).not.toBe(drawing);
    click('#cell-return-grid');
    click('#cell-keep-grid + button');
    expect(describe()).toBe(afterStep);
    click('#cell-life-step + button');
    expect(describe()).toBe(drawing);
    expect(q('[data-life-review]')).toBeNull();
    click('#cell-challenges button');
    expect(q('[data-life-starter]')).toBeNull();
    expect(award).not.toHaveBeenCalled();
  });
});

describe('Free wave reference', () => {
  it('leaves an intentionally small saved wave at its original amplitude and frequency', () => {
    mount('wave', { wave: { amplitude: 1, frequency: 1, paused: true } });
    const canvas = q('[data-wave-canvas]');
    expect(canvas.dataset.amp).toBe('1');
    expect(canvas.dataset.freq).toBe('1');
    click('[data-wave-freeze]');
    input('#wave-control-amplitude', 45);
    click('[data-wave-reset-sliders]');
    expect(state.wave).toMatchObject({ amplitude: 1, frequency: 1 });
    expect(award).not.toHaveBeenCalled();
  });

  it('holds the selected frame and uses the actual speed for before and after measurements', () => {
    mount('wave', { wave: { amplitude: 50, frequency: 2, waveSpeed: 343, paused: true, tourStep: -1 } });
    const canvas = q('[data-wave-canvas]');
    React.act(() => canvas._waveStep(8));
    click('[data-wave-freeze]');
    const before = canvas._waveReference;
    expect(before).toMatchObject({ tick: 8, amplitude: 50, frequency: 2, waveSpeed: 343 });
    const measurement = id => q('[data-wave-measure="' + id + '"]').textContent;
    input('#wave-control-frequency', 3);
    expect(measurement('frequency')).toContain('2 → 3 Hz');
    expect(q('[data-wave-tone]').textContent).toBe('3 Hz × 100 = 300 Hz');
    expect(measurement('wavelength')).toContain('171.5 → 114.33 m');
    expect(q('.wav-difference').textContent).toContain('closer together');
    input('#wave-control-amplitude', 100);
    expect(q('.wav-difference').textContent).toContain('Both sliders moved');
    click('[data-wave-reset-sliders]');
    input('#wave-control-amplitude', 100);
    expect(q('.wav-difference').textContent).toContain('taller');
    expect(measurement('wavelength')).toBe('Wavelength171.5 m');
    React.act(() => canvas._waveStep(8));
    expect(canvas._waveReference).toBe(before);
    expect(before.tick).toBe(8);
    click('[data-wave-freeze]');
    expect(canvas._waveReference).toBeNull();
    expect(state.wave).toMatchObject({ amplitude: 100, frequency: 2, waveSpeed: 343, paused: true, experimentLog: [] });
    expect(award).not.toHaveBeenCalled();
  });

  it('pauses when capturing and releases the trace outside the single-wave experiment', () => {
    mount('wave', { wave: { paused: false, waveSpeed: 1500, frequency: 6 } });
    click('[data-wave-freeze]');
    expect(state.wave.paused).toBe(true);
    input('#wave-control-frequency', 3);
    expect(q('[data-wave-measure="wavelength"]').textContent).toContain('250 → 500 m');
    const canvas = q('[data-wave-canvas]');
    click('button[data-wave-mode="standing"]');
    expect(canvas._waveReference).toBeNull();
    expect(q('[data-wave-freeze]')).toBeNull();
    click('button[data-wave-mode="free"]');
    expect(q('[data-wave-reference]').dataset.waveReference).toBe('off');
    expect(state.wave.frequency).toBe(3);
    expect(state.otherTool.note).toBe('keep me');
  });

  it('keeps the overlay separate from waveform assessment targets', () => {
    mount('wave', { wave: { matchTarget: { amp: 51, freq: 4, isEquation: true } } });
    expect(q('[data-wave-freeze]')).toBeNull();
    expect(q('[data-wave-canvas]').dataset.targetIsEquation).toBe('true');
    expect(award).not.toHaveBeenCalled();
  });
});

describe('Comparing measurements without changing earlier work', () => {
  it('keeps the probe fixed across coefficient changes and flags clipped values', () => {
    mount('graphcalc');
    click('[data-gc-x="0"]');
    input('.gc-try input', 2);
    expect(q('.gc-try').textContent).toContain('Both vertices');
    expect(q('[data-gc-delta]').dataset.gcDelta).toBe('0');
    input('#gc-preview-x', 4); // x = 2
    expect(q('[data-gc-delta]').textContent).toContain('+4');
    input('#gc-preview-x', 8); // x = 4
    expect(q('.gc-try').textContent).toContain('beyond the graph');
    expect(q('[data-gc-marker]')).toBeNull();
    input('.gc-try input', 0);
    expect(q('[data-gc-marker="adjusted"]')).toBeTruthy();
    expect(state.graphCalc.funcs).toBeUndefined();
    expect(award).not.toHaveBeenCalled();
  });

  it('samples exact sine landmarks, a fixed intercept and a scaled exponential', () => {
    mount('graphcalc');
    click('[data-gc-example=trig]');
    click('[data-gc-x="π"]');
    input('.gc-try input', -1);
    expect(q('#gc-preview-x').getAttribute('aria-valuetext')).toContain('At x = π, both curves have y = 0');
    expect(q('[data-gc-delta]').dataset.gcDelta).toBe('0');
    input('#gc-preview-x', -2);
    expect(q('#gc-preview-x').getAttribute('aria-valuetext')).toContain('At x = −π/2, y goes from -1 to 1');
    click('[data-gc-example=cross]');
    click('[data-gc-x="0"]');
    expect(q('.gc-try').textContent).toContain('(0, 5)');
    input('.gc-try input', 0);
    expect(q('.gc-try').textContent).toContain('horizontal line at y = 5');
    click('[data-gc-example=exp]');
    input('.gc-try input', 2);
    expect(q('.gc-try').textContent).toContain('the new y-intercept is a');
    click('[data-gc-x="1"]');
    expect(q('.gc-try').textContent).toContain('from 2 to 4');
    expect(award).not.toHaveBeenCalled();
  });

  it('previews the exact pair from each thumbnail and returns to the same coefficient', () => {
    const funcs = [{ expr: 'x-7', metadata: 'keep' }];
    mount('graphcalc', { graphCalc: { funcs } });
    click('[data-gc-examples]');
    for (const [id, x, y] of [['cross', '3', '2'], ['exp', '0', '1'], ['trig', 'π/4', '0.71']]) {
      click('[data-gc-example="' + id + '"]');
      input('.gc-try input', 1.75);
      click('[data-gc-pair]');
      expect(q('.gc-try input')).toBeNull();
      click('[data-gc-x="' + x + '"]');
      expect(q('[data-gc-delta]').dataset.gcDelta).toBe('0');
      expect(q('.gc-try').textContent).toContain('both curves have y = ' + y + '.');
      expect(q('.gc-try').textContent).toContain('intersection');
      click('[data-gc-pair]');
      expect(q('.gc-try input').value).toBe('1.75');
      // The quick choices differ between modes. Check the probe itself.
      expect(q('#gc-preview-x').getAttribute('aria-valuetext')).toContain('x = ' + x + ',');
      expect(state.graphCalc.funcs).toEqual(funcs);
    }
    click('[data-gc-pair]');
    click('[data-gc-add=preset]');
    expect(state.graphCalc.funcs[0]).toEqual(funcs[0]);
    expect(state.graphCalc.funcs.slice(1, 3).map(f => f.expr)).toEqual(['sin(x)', 'cos(x)']);
    expect(award).not.toHaveBeenCalled();
  });

  it('keeps an independent reading of both bars at the first crossing, even when a step covers both finishes', () => {
    mount('heatlab', { _heatLab: { firstRace: { a: 'steel', b: 'aluminium', stage: 'predict' }, hotEnd: 250 } });
    expect(q('#ht-compare-cm')).toBeNull();
    click('[data-ht-fr-opt=a] input');
    click('[data-ht-fr-start]');
    click('[data-ht-fr-advance]');
    expect(q('#ht-compare-cm')).toBeNull();
    click('[data-ht-finish]');
    const fr = state._heatLab.firstRace;
    const lens = fr.firstProfile;
    expect(lens.time).toBe(fr.reachB);
    expect(lens.time).toBeLessThan(fr.reachA);
    expect(lens.a[10]).toBeLessThan(50);
    expect(lens.b[10]).toBe(50);
    for (const row of [lens.a, lens.b]) {
      expect(row).toHaveLength(21);
      expect(row[0]).toBe(250);
      expect(row[20]).toBe(20);
      expect(row.every((v, i) => i === 0 || v <= row[i - 1])).toBe(true);
    }
    const live = q('[data-ht-stage] canvas')._heatSnapshot();
    expect(live.a.mid).toBeGreaterThanOrEqual(50);
    input('#ht-compare-cm', 2);
    expect(q('#ht-compare-cm').getAttribute('aria-valuetext')).toContain('2 cm');
    expect(q('[data-ht-frozen=b] strong').textContent).toBe((Math.round(lens.b[2] * 10) / 10).toLocaleString() + ' °C');
    expect(q('[data-ht-stage] canvas')._heatSnapshot()).toEqual(live);
    input('#ht-fr-explain', 'steel warmed later');
    click('[data-ht-save-explain]');
    expect(state._heatLab.log).toHaveLength(1);
    expect(state._heatLab.log[0]).toMatchObject({ first: 'b', guess: 'a', hotC: 250, reachB_s: fr.reachB });
    expect(state._heatLab.log[0].firstProfile).toBeUndefined();
    click('[data-ht-fr-next]');
    expect(q('#ht-compare-cm')).toBeNull();
    expect(award).not.toHaveBeenCalled();
  });

  it('never pairs a saved race with readings from a different race', () => {
    const firstRace = { a: 'wood', b: 'copper', stage: 'done', pick: 'a', winner: 'b', correct: false,
      reachA: 22200, reachB: 22.5, hotC: 200, explanation: 'keep my draft',
      firstProfile: { aId: 'copper', bId: 'wood', hot: 200, time: 22.5, a: Array(21).fill(50), b: Array(21).fill(20) } };
    mount('heatlab', { _heatLab: { firstRace } });
    expect(q('#ht-compare-cm')).toBeNull();
    expect(q('#ht-fr-explain').value).toBe('keep my draft');
    expect(q('[data-ht-fr-result]').textContent).toContain('22.5 s');
  });

  it('compares a second impression without modifying a first observation or credit', () => {
    mount('perception', { perceptionLab: { models: { brightness: { target: 137, contrast: 72, note: 'Original note' } } } });
    expect(q('[data-perception-look]')).toBeNull();
    click('[data-perception-choice=Left]');
    click('[data-perception-reveal]');
    const first = state.perceptionLab;
    click('[data-perception-look]');
    const second = () => q('[data-perception-look-stage]');
    expect(second().querySelector('[data-perception-context]')).toBeNull();
    expect(second().querySelector('[data-perception-guide]')).toBeNull();
    expect(second().querySelector('[data-perception-target]').getAttribute('fill')).toBe('rgb(137,137,137)');
    click('[data-perception-second-choice=Same]');
    expect(q('[data-perception-look-result]').textContent).toMatch(/Left.*Same/);
    click('[data-perception-look-view="0"]');
    expect(second().querySelectorAll('[data-perception-context]')).toHaveLength(2);
    expect(q('[data-perception-second-choice]')).toBeNull();
    expect(state.perceptionLab).toBe(first);
    click('[data-perception-keep-look]');
    click('[data-perception-keep-look]');
    const updated = state.perceptionLab.models.brightness;
    expect(updated.note.split('\n')).toEqual(['Original note', q('[data-perception-look-result]').textContent]);
    expect(updated).toMatchObject({ prediction: 'Left', target: 137, context: true, reveal: true });
    expect(state.perceptionLab.studies).toHaveLength(0);
    input('#perception-contrast', 45);
    expect(q('[data-perception-look-result]')).toBeNull();
    expect(state.perceptionLab.models.brightness.note).toBe(updated.note);
    expect(award).toHaveBeenCalledTimes(1);
  });

  it('does not truncate a full note or resolve an ambiguous cube to a single answer', () => {
    const note = 'n'.repeat(498);
    mount('perception', { perceptionLab: { experiment: 'necker', models: { necker: { note } } } });
    click('[data-perception-choice="It changes"]');
    click('[data-perception-reveal]');
    click('[data-perception-look]');
    expect(q('[data-perception-look-stage] polygon')).toBeTruthy();
    click('[data-perception-second-choice="Lower left"]');
    expect(q('.pl-look-answer').textContent).toContain('no unique front face');
    expect(q('[data-perception-keep-look]')).toBeNull();
    expect(q('.pl-look-body').textContent).toContain('too little space');
    expect(state.perceptionLab.models.necker.note).toBe(note);
    click('[data-perception-reveal]');
    expect(q('.pl-look')).toBeNull();
  });

  it('uses aligned tiles and a single line grid without changing the original settings', () => {
    mount('perception', { perceptionLab: { experiment: 'cafeWall', models: { cafeWall: { offset: 45 }, moire: { angle: 0, spacing: 18 } } } });
    click('[data-perception-choice="Tilted"]');
    click('[data-perception-reveal]');
    click('[data-perception-look]');
    const stage = () => q('[data-perception-look-stage]');
    expect(stage().getAttribute('aria-label')).toContain('Row offset 0%');
    expect(stage().querySelectorAll('[data-perception-context]').length).toBeGreaterThan(10);
    click('[data-perception-second-choice="Level"]');
    expect(q('[data-perception-look-result]').textContent).toMatch(/45%.*Tilted.*0%.*Level/);
    click('[data-perception-experiment="moire"]');
    expect(q('[data-perception-look-result]')).toBeNull();
    click('[data-perception-choice="Unsure"]');
    click('[data-perception-reveal]');
    click('[data-perception-look]');
    expect(stage().querySelectorAll('[data-perception-grid]')).toHaveLength(1);
    expect(stage().getAttribute('aria-label')).toContain('One set');
    click('[data-perception-second-choice="Fine lines"]');
    expect(q('.pl-look-answer').textContent).toMatch(/18 units.*0°/);
    click('[data-perception-look-view="0"]');
    expect(stage().querySelectorAll('[data-perception-grid]')).toHaveLength(2);
    expect(state.perceptionLab.models.cafeWall).toMatchObject({ offset: 45, prediction: 'Tilted' });
    expect(state.perceptionLab.models.moire).toMatchObject({ context: true, angle: 0, prediction: 'Unsure' });
  });

  it('switches to a read-only grid cursor, inspects unmoving empty cells and restores editing', () => {
    mount('cellular');
    const key = (key, ctrlKey = false) => React.act(() => q('#cell-life-grid').dispatchEvent(
      new KeyboardEvent('keydown', { key, ctrlKey, bubbles: true, cancelable: true })));
    click('[data-life-starter=blinker]');
    click('#cell-life-step');
    const after = q('#cell-life-grid-desc').textContent;
    expect(all('[data-life-phase-view] rect')).toHaveLength(18);
    expect(all('[data-life-outcome]').map(b => b.textContent)).toEqual(['Born · 2', 'Died · 2', 'Survived · 1']);
    click('[data-life-outcome=survived]');
    expect(q('[data-life-review] [role=status]').textContent).toContain('stayed alive');
    click('#cell-life-inspect');
    expect(q('#cell-life-grid').getAttribute('aria-readonly')).toBe('true');
    expect(all('[data-life-previous]')).toHaveLength(2);
    key('Home', true);
    for (const k of [' ', 'Delete', 'Enter', 'Backspace']) key(k);
    expect(q('[data-life-review] [role=status]').textContent).toMatch(/Row 1, column 1.*0.*stayed empty.*Opposite edges/);
    expect(q('[data-life-trace]').dataset.lifeTrace).toBe('0');
    expect(q('#cell-life-active-cell').textContent).toContain('stayed empty');
    key('ArrowRight');
    expect(q('[data-life-trace]').dataset.lifeTrace).toBe('1');
    click('[data-life-outcome=died]');
    expect(q('[data-life-review] [role=status]').textContent).toContain('died');
    expect(all('[data-life-previous]')).toHaveLength(1);
    expect(q('#cell-life-grid-desc').textContent).toBe(after);
    key('Escape');
    expect(q('#cell-life-grid').hasAttribute('aria-readonly')).toBe(false);
    key(' ');
    expect(q('[data-life-review]')).toBeNull();
    expect(award).not.toHaveBeenCalled();
  });

  it('follows one blinker square through birth, death and rebirth only when inspecting', () => {
    mount('cellular');
    click('[data-life-starter=blinker]');
    click('#cell-life-step');
    click('#cell-life-inspect');
    const position = () => q('[data-life-trace]').dataset.lifeTrace;
    const read = () => q('[data-life-review] [role=status]').textContent;
    const cell = position();
    expect(read()).toMatch(/3.*came alive/);
    click('#cell-life-step');
    expect(position()).toBe(cell);
    expect(read()).toMatch(/1.*died/);
    expect(all('[data-life-previous]')).toHaveLength(1);
    click('#cell-life-step');
    expect(position()).toBe(cell);
    expect(read()).toMatch(/3.*came alive/);
    click('#cell-life-inspect');
    click('#cell-life-step');
    expect(position()).not.toBe(cell);
    expect(read()).toMatch(/3.*came alive/);
    expect(award).not.toHaveBeenCalled();
  });

  it('uses the previous board for all three wrapped neighbours at the corner', () => {
    mount('cellular');
    const press = (key, ctrlKey = false) => React.act(() => q('#cell-life-grid').dispatchEvent(
      new KeyboardEvent('keydown', { key, ctrlKey, bubbles: true })));
    click('#cell-life-step + button + button');
    press('Home', true); press('End'); press(' '); press('End', true); press(' '); press('Home'); press(' ');
    click('#cell-life-step');
    click('#cell-life-inspect');
    expect(all('[data-life-previous]').map(el => +el.dataset.lifePrevious).sort((a, b) => a - b)).toEqual([39, 1560, 1599]);
    click('#cell-life-step + button');
    expect(q('#cell-life-inspect')).toBeNull();
    expect(q('[data-life-previous]')).toBeNull();
    expect(q('#cell-life-grid').hasAttribute('aria-readonly')).toBe(false);
  });

  it('compares one wave variable at a time and releases a stale reference when work is restored', () => {
    mount('wave', { wave: { amplitude: 50, frequency: 2, paused: true, waveSpeed: 343 } });
    click('[data-wave-freeze]');
    const canvas = q('[data-wave-canvas]'), frame = canvas._waveReference;
    click('[data-wave-trial=amplitude]');
    expect(state.wave).toMatchObject({ amplitude: 100, frequency: 2, paused: true });
    expect(q('[data-wave-change]').textContent).toContain('A × 2');
    expect(q('[data-wave-measure=amplitude] circle').getAttribute('cx')).toBe('50');
    input('#wave-control-amplitude', 89);
    click('[data-wave-trial=frequency]');
    expect(state.wave).toMatchObject({ amplitude: 50, frequency: 4, waveSpeed: 343, experimentLog: [] });
    expect(q('[data-wave-change]').textContent).toContain('λ × 0.5');
    expect(q('[data-wave-change]').textContent).toContain('0.5 → 0.25 s');
    expect(q('[data-wave-measure=wavelength]').textContent).toContain('171.5 → 85.75 m');
    expect(q('[data-wave-measure=wavelength] circle').getAttribute('cx')).toBe('100');
    expect(canvas._waveReference).toBe(frame);
    React.act(() => window.dispatchEvent(new Event('alloflow-state-restored')));
    expect(canvas._waveReference).toBeNull();
    expect(q('[data-wave-trial]')).toBeNull();
    expect(state.wave.frequency).toBe(4);
    expect(award).not.toHaveBeenCalled();
  });

  it('stays within slider ranges at their upper limits and avoids a false claim for a silent custom wave', () => {
    mount('wave', { wave: { amplitude: 100, frequency: 10, waveType: 'custom', harmonicWeights: [0, 0, 0, 0, 0, 0] } });
    click('[data-wave-freeze]');
    click('[data-wave-trial=frequency]');
    expect(state.wave).toMatchObject({ amplitude: 100, frequency: 5 });
    click('[data-wave-trial=amplitude]');
    expect(state.wave).toMatchObject({ amplitude: 50, frequency: 10 });
    expect(q('.wav-difference').textContent).toContain('trace stays flat');
    click('[data-wave-reset-sliders]');
    expect(state.wave).toMatchObject({ amplitude: 100, frequency: 10 });
    expect(award).not.toHaveBeenCalled();
  });
});

describe('Free Wave motion and input', () => {
  it('responds to reduced motion during playback, leaves work intact and releases the listener', async () => {
    const handlers = new Set();
    const motion = {
      matches: false,
      addEventListener(type, fn) { if (type === 'change') handlers.add(fn); },
      removeEventListener(type, fn) { if (type === 'change') handlers.delete(fn); },
    };
    vi.mocked(window.matchMedia).mockImplementation(media => media.includes('reduced-motion') ? motion : { matches: false });
    const saved = { amplitude: 39, frequency: 3, paused: false, experimentLog: [{ note: 'keep this' }] };
    mount('wave', { wave: saved });
    const canvas = q('[data-wave-canvas]');
    const setMotion = matches => React.act(() => {
      motion.matches = matches;
      handlers.forEach(fn => fn({ matches }));
    });
    expect(canvas.dataset.paused).toBe('false');
    setMotion(true);
    expect(canvas.dataset.paused).toBe('true');
    expect(state.wave).toEqual({ ...saved, paused: true });
    setMotion(false);
    expect(canvas.dataset.paused).toBe('true');
    expect(award).not.toHaveBeenCalled();
    await React.act(async () => { root.unmount(); await Promise.resolve(); });
    root = null;
    expect(handlers.size).toBe(0);
  });

  it('sleeps between paused frames and redraws a step, slider and cleared overlay', () => {
    const callbacks = new Map();
    let sequence = 0;
    vi.mocked(window.requestAnimationFrame).mockImplementation(fn => {
      callbacks.set(++sequence, fn);
      return sequence;
    });
    const render = mount('wave', { wave: { amplitude: 50, frequency: 2, paused: true } });
    const canvas = q('[data-wave-canvas]');
    const paint = () => {
      const frame = callbacks.get(canvas._waveAnim);
      expect(frame).toBeTypeOf('function');
      React.act(() => frame(16));
      expect(canvas._waveAnim).toBeNull();
    };
    paint();
    // Re-rendering the surrounding lesson must not wake a parked diagram.
    render();
    expect(canvas._waveAnim).toBeNull();
    host.classList.add('theme-contrast');
    render();
    paint();
    host.classList.remove('theme-contrast');
    render();
    paint();
    React.act(() => canvas.dispatchEvent(new KeyboardEvent('keydown', { key: '.', bubbles: true })));
    paint();
    click('[data-wave-freeze]');
    paint();
    expect(canvas._waveReference.tick).toBe(8);
    render();
    expect(canvas._waveAnim).toBeNull();
    input('#wave-control-amplitude', 60);
    paint();
    click('[data-wave-freeze]');
    paint();
    expect(canvas._waveReference).toBeNull();
    expect(state.wave.amplitude).toBe(60);
  });

  it('lets a touch over open water scroll the lesson and still captures a probe drag', () => {
    mount('wave', { wave: { probeEnabled: true, probeX: 0.5, probeY: 0.5, paused: true } });
    const canvas = q('[data-wave-canvas]');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({ top: 0, left: 0, width: 400, height: 210 });
    function touch(x, y) {
      const event = new Event('touchstart', { cancelable: true, bubbles: true });
      Object.defineProperty(event, 'touches', { value: [{ clientX: x, clientY: y }] });
      canvas.dispatchEvent(event);
      return event.defaultPrevented;
    }
    expect(touch(25, 20)).toBe(false);
    expect(touch(200, 105)).toBe(true);
    expect(canvas._drag.activeHandle).toBe('probe');
    React.act(() => window.dispatchEvent(new Event('touchend')));
    expect(canvas._drag.activeHandle).toBeNull();
  });
});

describe('Wave session interruptions', () => {
  it('opens a previously playing activity at rest for reduced motion, then honours explicit Play', () => {
    const saved = { amplitude: 65, frequency: 3, paused: false, cerClaim: 'my claim' };
    mount('wave', { wave: saved });
    const canvas = q('[data-wave-canvas]');
    expect(canvas.dataset.paused).toBe('true');
    expect(state.wave).toEqual({ ...saved, paused: true });
    React.act(() => canvas.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })));
    expect(canvas.dataset.paused).toBe('false');
    // A learner action fills in the other default controls for an older save.
    expect(state.wave).toMatchObject(saved);
    expect(state.otherTool.note).toBe('keep me');
    expect(award).not.toHaveBeenCalled();
  });

  it('discards an interrupted probe drag and lets a later swipe scroll without moving the probe', () => {
    const saved = { probeEnabled: true, probeX: 0.5, probeY: 0.5, paused: true };
    mount('wave', { wave: saved });
    const canvas = q('[data-wave-canvas]');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({ top: 0, left: 0, width: 400, height: 210 });
    const touch = (type, x, y, count = 1) => {
      const event = new Event(type, { cancelable: true, bubbles: true });
      Object.defineProperty(event, 'touches', { value: Array.from({ length: count }, () => ({ clientX: x, clientY: y })) });
      React.act(() => canvas.dispatchEvent(event));
      return event.defaultPrevented;
    };
    for (const interruption of ['touchcancel', 'multitouch', 'blur']) {
      expect(touch('touchstart', 200, 105)).toBe(true);
      expect(touch('touchmove', 312, 148)).toBe(true);
      expect(canvas._drag.probe.fx).toBeGreaterThan(0.6);
      if (interruption === 'multitouch') expect(touch('touchstart', 240, 115, 2)).toBe(false);
      else if (interruption === 'blur') React.act(() => window.dispatchEvent(new Event('blur')));
      else touch('touchcancel', 0, 0, 0);
      expect(canvas._drag.activeHandle).toBeNull();
      expect(canvas._drag.probe).toEqual({ fx: 0.5, fy: 0.5 });
      expect(touch('touchmove', 22, 25)).toBe(false);
      touch('touchend', 0, 0, 0);
      expect(state.wave).toEqual(saved);
    }
    expect(touch('touchstart', 200, 105)).toBe(true);
    touch('touchmove', 275, 105);
    touch('touchend', 0, 0, 0);
    expect(state.wave.probeX).toBeGreaterThan(0.5);
    expect(state.otherTool.note).toBe('keep me');
    expect(award).not.toHaveBeenCalled();
  });
});

describe('Cellular step direction', () => {
  it.each(['ltr', 'rtl'])('keeps the explanation and cell controls in %s reading order', dir => {
    host.dir = dir;
    mount('cellular', {}, { dir });
    click('[data-life-starter="blinker"]');
    click('#cell-life-step');
    const forward = dir === 'rtl' ? '←' : '→';
    const back = dir === 'rtl' ? '→' : '←';
    expect(q('.cell-step-pair > span').textContent).toBe(forward);
    expect(q('button[aria-label="Next cell"]').textContent).toBe(forward);
    expect(q('button[aria-label="Previous cell"]').textContent).toBe(back);
    const before = q('[data-life-review] [role=status]').textContent;
    click('button[aria-label="Next cell"]');
    expect(q('[data-life-review]').textContent).toContain('Cell 2 of 5');
    click('button[aria-label="Previous cell"]');
    expect(q('[data-life-review] [role=status]').textContent).toBe(before);
    expect(all('[data-life-counted]')).toHaveLength(3);
    expect(award).not.toHaveBeenCalled();
  });
});

describe('Changing the learner in an open lab', () => {
  it('leaves the first grid and the board it can return to with their owner', () => {
    const render = mount('cellular', {}, { activeProfileId: 'first' });
    const describeGrid = () => q('#cell-life-grid-desc').textContent;
    const initial = describeGrid();
    React.act(() => q('[data-life-grid]').dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })));
    click('[data-life-starter="blinker"]');
    click('#cell-life-step');
    render();
    expect(q('#cell-return-grid')).toBeTruthy();
    expect(q('[data-life-review]')).toBeTruthy();
    expect(describeGrid()).not.toBe(initial);
    render('second', { otherTool: { note: 'restored work' } });
    expect(q('#cell-return-grid')).toBeNull();
    expect(q('[data-life-review]')).toBeNull();
    expect(q('#cell-life-step + button').disabled).toBe(true);
    expect(describeGrid()).toBe(initial);
    expect(state.otherTool.note).toBe('restored work');
    expect(award).not.toHaveBeenCalled();
  });

  it.each(['first', 'second'])('requires new readings when reopening a pending race for the %s learner', profile => {
    const render = mount('heatlab', {}, { activeProfileId: 'first' });
    click('[data-ht-fr-opt=a] input');
    click('[data-ht-fr-start]');
    const pending = { ...state._heatLab, firstRace: { ...state._heatLab.firstRace, pick: 'b' } };
    click('[data-ht-fr-advance]');
    click('[data-ht-finish]');
    input('#ht-fr-explain', 'Only the first observation');
    expect(state._heatLab.firstRace.stage).toBe('done');
    const original = state._heatLab.firstRace;
    input('#ht-compare-cm', 5);
    render();
    expect(q('#ht-compare-cm').value).toBe('5');
    expect(q('#ht-fr-explain').value).toBe('Only the first observation');
    award.mockClear();
    render(profile, { _heatLab: pending, otherTool: { note: 'restored work' } });
    expect(state._heatLab.firstRace.stage).toBe('racing');
    expect(q('[data-ht-fr-result]')).toBeNull();
    expect(q('[data-ht-first-snapshot]')).toBeNull();
    expect(state._heatLab.firstRace.pick).toBe('b');
    expect(award).not.toHaveBeenCalled();
    click('[data-ht-finish]');
    expect(q('#ht-compare-cm').value).toBe('10');
    expect(q('#ht-fr-explain').value).toBe('');
    expect(state._heatLab.firstRace.correct).toBe(false);
    expect(original.explanation).toBe('Only the first observation');
    expect(state.otherTool.note).toBe('restored work');
  });

  it('drops a frozen wave on a learner change with identical slider settings', () => {
    const wave = { amplitude: 50, frequency: 2, paused: true, waveSpeed: 343 };
    const render = mount('wave', { wave }, { activeProfileId: 'first' });
    click('[data-wave-freeze]');
    render();
    expect(q('[data-wave-trial]')).toBeTruthy();
    expect(q('[data-wave-canvas]')._waveReference).toBeTruthy();
    render('second', { wave: { ...wave } });
    expect(q('[data-wave-trial]')).toBeNull();
    expect(q('[data-wave-canvas]')._waveReference).toBeFalsy();
    expect(award).not.toHaveBeenCalled();
  });

  it('keeps a second look private even with identical starting choices', () => {
    const render = mount('perception', {}, { activeProfileId: 'first' });
    click('[data-perception-choice=Left]');
    click('[data-perception-reveal]');
    const sameChoice = JSON.parse(JSON.stringify(state.perceptionLab));
    click('[data-perception-look]');
    click('[data-perception-second-choice=Same]');
    render();
    expect(q('[data-perception-look-result]').textContent).toMatch(/Left.*Same/);
    award.mockClear();
    render('second', { perceptionLab: sameChoice });
    expect(q('[data-perception-look-result]')).toBeNull();
    expect(q('[data-perception-look]')).toBeTruthy();
    expect(award).not.toHaveBeenCalled();
  });

  it('uses the restored graph instead of an earlier preview', () => {
    const render = mount('graphcalc', {}, { activeProfileId: 'first' });
    click('[data-gc-example=trig]');
    input('.gc-try input', 2);
    render();
    expect(q('.gc-try input').value).toBe('2');
    const next = { funcs: [{ expr: '3*x+1' }], _challengesDone: [1], _graphsDrawn: 1 };
    render('second', { graphCalc: next });
    expect(q('.gc-preview')).toBeNull();
    expect(q('[data-gc-row="0"]').value).toBe('3*x+1');
    expect(state.graphCalc).toEqual(next);
    expect(award).not.toHaveBeenCalled();
  });
});
