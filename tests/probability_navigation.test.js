import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  React,
  ReactDOMClient,
  loadTool,
  makeCtx,
  resetStemLab,
} from './helpers/stem_widgets_smoke_harness.js';

const mounted = [];

function installBrowserStubs() {
  window.matchMedia = window.matchMedia || (() => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }));
  window.HTMLCanvasElement.prototype.getContext = function() {
    const noop = () => {};
    return {
      clearRect: noop, fillRect: noop, strokeRect: noop,
      beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop,
      arc: noop, fill: noop, stroke: noop, save: noop, restore: noop,
      translate: noop, rotate: noop, scale: noop, setTransform: noop,
      fillText: noop, measureText: () => ({ width: 0 }),
      createLinearGradient: () => ({ addColorStop: noop }),
      createRadialGradient: () => ({ addColorStop: noop }),
    };
  };
}

async function mountProbability(initialProbability, overrides = {}) {
  const config = window.StemLab._registry.probability;
  const container = document.createElement('div');
  document.body.appendChild(container);
  let latest = { probability: initialProbability };

  function Host() {
    const [toolData, setToolData] = React.useState({ probability: initialProbability });
    latest = toolData;
    return config.render(makeCtx({ toolData, setToolData, ...overrides }));
  }

  const root = ReactDOMClient.createRoot(container);
  await React.act(async () => root.render(React.createElement(Host)));
  mounted.push({ root, container });
  return { container, getState: () => latest };
}

beforeEach(() => {
  resetStemLab();
  document.body.innerHTML = '';
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  installBrowserStubs();
  loadTool('stem_lab/stem_tool_probability.js', 'probability');
});

afterEach(async () => {
  while (mounted.length) {
    const { root, container } = mounted.pop();
    await React.act(async () => root.unmount());
    container.remove();
  }
});


describe('Probability experiment navigation', () => {
 it('expands all experiments without resetting the current run', async () => {
  const runtime=await mountProbability({mode:'coin',trials:3,results:['H','T','H'],convergenceHistory:[]});
  const list=()=>runtime.container.querySelector('#probability-experiment-list');
  const more=()=>runtime.container.querySelector('[data-probability-more]');
  expect(list().querySelectorAll('button')).toHaveLength(5);
  const before=JSON.parse(JSON.stringify(runtime.getState().probability));
  await React.act(async()=>more().click());
  expect(list().querySelectorAll('button')).toHaveLength(13);
  expect(more().getAttribute('aria-expanded')).toBe('true');
  await React.act(async()=>more().click());
  expect(list().querySelectorAll('button')).toHaveLength(5);
  expect(runtime.getState().probability).toMatchObject(before);
 });
 it('keeps a saved advanced experiment visible when collapsed', async () => {
  const runtime=await mountProbability({mode:'tree',trials:0,results:[],convergenceHistory:[]});
  const list=runtime.container.querySelector('#probability-experiment-list');
  expect(list.querySelectorAll('button')).toHaveLength(6);
  expect(list.querySelector('[data-probability-mode="tree"]').getAttribute('aria-pressed')).toBe('true');
  await React.act(async()=>list.querySelector('[data-probability-mode="coin"]').click());
  expect(list.querySelectorAll('button')).toHaveLength(5);
  expect(runtime.getState().probability.mode).toBe('coin');
 });
});

describe('Exploring recorded trials', () => {
  async function run(state) {
    const host = await mountProbability(state);
    const el = selector => host.container.querySelector(selector);
    const click = async selector => {
      expect(el(selector), selector).toBeTruthy();
      await React.act(() => el(selector).click());
    };
    const set = async (control, value) => {
      const native = control.tagName === 'SELECT' ? HTMLSelectElement : HTMLInputElement;
      await React.act(() => {
        Object.getOwnPropertyDescriptor(native.prototype, 'value').set.call(control, String(value));
        control.dispatchEvent(new Event(native === HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
      });
    };
    const picker = () => el('[data-probability-study] select');
    const sample = () => el('[data-probability-study] input[type="range"]');
    const share = name => el('[data-probability-share="' + name + '"]');
    return { el, click, pick: value => set(picker(), value), compare: n => set(sample(), n),
      picker, sample, share, data: () => host.getState().probability };
  }

  it('starts with the actual model and no invented data, even for a counter-only save', async () => {
    const r = await run({ mode: 'coin', trials: 100 });
    expect(r.share('model').textContent).toContain('50%');
    expect(r.share('run').textContent).toContain('No trials yet');
    expect(r.el('[data-probability-command] svg')).toBeNull();
    expect(r.el('[data-probability-frequencies]')).toBeNull();
    expect(r.el('[data-probability-study]').textContent).toContain('no individual results');
    expect(r.sample()).toBeNull();
    expect(r.el('[data-probability-stage-card]').compareDocumentPosition(r.el('[data-probability-command]')) &
      Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('compares a prefix against the whole run without changing the sample, progress or reward history', async () => {
    const results = ['H', 'H', 'T', 'H', 'T', 'T', 'H', 'T'];
    const r = await run({ mode: 'coin', trials: 8, results, totalTrials: 128, muted: true, _completedChallenges: ['streak'] });
    await r.pick('T');
    expect(r.share('earlier').textContent).toContain('1 / 4');
    expect(r.share('run').textContent).toContain('4 / 8');
    expect(r.el('.prob-takeaway').textContent).toContain('closer');
    await r.compare(2);
    expect(r.share('earlier').textContent).toContain('0 / 2');
    expect(r.sample().getAttribute('aria-valuetext')).toContain('Tails 0 / 2');
    expect(r.el('[data-probability-marker]').getAttribute('data-probability-marker')).toBe('2');
    expect(r.el('[aria-labelledby="probability-sampling-uncertainty-title"]').textContent).toContain('Tails');
    await r.pick('H');
    expect(r.share('earlier').textContent).toContain('2 / 2');
    expect(r.data()).toMatchObject({ results, trials: 8, totalTrials: 128, muted: true, _completedChallenges: ['streak'] });
    expect(r.data().results).toBe(results);
    expect(r.el('[data-probability-outcome="H"] .prob-track-fill').style.width).toBe('50%');
    expect(r.el('[data-probability-outcome="T"] .prob-target').style.left).toBe('50%');
  });

  it('keeps a rare sum on scale, including when it is the first roll', async () => {
    const r = await run({ mode: 'dice2', diceSides: 6, results: [12, 4, 4, 5, 7], trials: 5 });
    expect(r.picker().value).toBe('7');
    await r.pick(12);
    expect(r.share('model').textContent).toContain('1 / 36');
    expect(r.share('run').textContent).toContain('1 / 5');
    const chart = r.el('[data-probability-chart]');
    expect(chart.getAttribute('aria-label')).toContain('observed 20.0 percent, expected 2.78 percent');
    expect(chart.querySelector('polyline').getAttribute('points').split(' ')[0]).toBe('48.0,34.0');
    expect(r.el('[aria-labelledby="probability-sampling-uncertainty-title"]').textContent).toContain('sum 12');
    expect(r.el('[data-probability-outcome="2"] .prob-track-fill').style.width).toBe('0%');
  });

  it('keeps a rare trace readable and draws a peak between evenly spaced points', async () => {
    // With a 5-roll stride, roll 19 (5.26%) is between plotted rolls 16 and 21 (4.76%).
    const results = Array(1000).fill(7);
    results[18] = 12;
    const r = await run({ mode: 'dice2', diceSides: 6, trials: results.length, results, followOutcome: '12' });
    const ticks = () => [...r.el('[data-probability-chart]').querySelectorAll('text')].map(node => node.textContent);
    expect(ticks()).toEqual(expect.arrayContaining(['10%', '0%', '2.78% expected']));
    expect(r.share('model').textContent).toContain('2.78%');
    const points = () => r.el('[data-probability-chart] polyline').getAttribute('points').split(' ');
    expect(points()).toContain('53.0,70.0');
    await r.compare(19);
    expect(points().filter(point => point === '53.0,70.0')).toHaveLength(1);
    expect(r.share('earlier').textContent).toContain('5.26%');
    expect(ticks()).toContain('10%');
    await r.pick(7);
    expect(ticks()).toContain('100%');
    expect(r.share('model').textContent).toContain('16.7%');
  });

  it('keeps a rare outcome precise and draws the chosen trial in the line of a long run', async () => {
    const results = [40, ...Array(999).fill(20)];
    const r = await run({ mode: 'dice2', diceSides: 20, trials: 1200, results, followOutcome: '40', compareAt: 2 });
    const chart = r.el('[data-probability-chart]');
    expect(r.share('model').textContent).toContain('0.25%');
    expect(chart.getAttribute('aria-label')).toContain('expected 0.25 percent after 1000 trials');
    expect(r.el('[aria-labelledby="probability-sampling-uncertainty-title"]').textContent).toContain('0.25%');
    expect(chart.querySelector('polyline').getAttribute('points').split(' ')[1]).toBe('48.3,72.0');
  });

  it('surfaces a move away from the model and an equal distance without promising steady convergence', async () => {
    const r = await run({ mode: 'coin', trials: 4, results: ['T', 'H', 'T', 'T'] });
    expect(r.el('.prob-takeaway').textContent).toContain('farther');
    const q = await run({ mode: 'coin', trials: 4, results: ['T', 'H', 'T', 'H'] });
    expect(q.el('.prob-takeaway').textContent).toContain('equally close');
  });

  it('distinguishes the full bag, the remaining bag and the refill before the next draw', async () => {
    const bag = { mode: 'marbleBag', mbWithoutReplacement: true, followOutcome: 'Red',
      customOutcomes: [{ label: 'Red', count: 2 }, { label: 'Blue', count: 1 }] };
    const r = await run({ ...bag, trials: 2, results: ['Red', 'Red'], _mbRemaining: ['Blue'] });
    expect(r.share('model').textContent).toContain('2 / 3');
    expect(r.el('.prob-takeaway').textContent).toContain('0 / 1 (0%)');
    await r.pick('Blue');
    expect(r.el('.prob-takeaway').textContent).toContain('1 / 1 (100%)');
    const q = await run({ ...bag, trials: 3, results: ['Red', 'Red', 'Blue'], _mbRemaining: [] });
    expect(q.el('.prob-takeaway').textContent).toContain('refills');
    expect(q.el('.prob-takeaway').textContent).toContain('2 / 3 (66.7%)');
  });

  it('keeps a deliberate choice on reset but clears the comparison when the model itself changes', async () => {
    const r = await run({ mode: 'dice', diceSides: 6, trials: 5, results: [6, 6, 1, 3, 5], followOutcome: '6', compareAt: 2 });
    await r.click('[data-probability-mode="dice"]');
    await r.click('button[aria-label="d6, P equals one over 6"]');
    expect(r.data().results).toHaveLength(5);
    expect(r.picker().value).toBe('6');
    await r.click('button[aria-label="Reset current run"]');
    expect(r.data().results).toEqual([]);
    expect(r.sample()).toBeNull();
    expect(r.picker().value).toBe('6');
    await r.click('button[aria-label="d4, P equals one over 4"]');
    expect(r.data()).toMatchObject({ diceSides: 4, compareAt: null, followOutcome: null, _autoRunning: false });
    expect(r.picker().value).toBe('1');
  });

  it('saves the selected comparison with playback paused and leaves the active run alone', async () => {
    let snapshots = [];
    const results = ['T', 'T', 'T', 'H', 'H'];
    const host = await mountProbability(
      { mode: 'coin', results, trials: 5, muted: true, followOutcome: 'T', compareAt: 2 },
      { setToolSnapshots: update => { snapshots = update(snapshots); } }
    );
    const auto = host.container.querySelector('button[aria-label="Automatic simulation"]');
    // Keep real clock speed from deciding how many outcomes are saved.
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    try {
      await React.act(() => auto.click());
      expect(auto.getAttribute('aria-pressed')).toBe('true');
      await React.act(() => host.container.querySelector('button[aria-label="Snapshot"]').click());
      expect(snapshots).toHaveLength(1);
      await React.act(() => { vi.advanceTimersByTime(250); });
      expect(host.getState().probability.results).toHaveLength(6);
      expect(snapshots[0].data).toMatchObject({ results, followOutcome: 'T', compareAt: 2, _autoRunning: false, _piSlowRunning: false });
      expect(auto.getAttribute('aria-pressed')).toBe('true');
      await React.act(() => auto.click());
    } finally {
      vi.useRealTimers();
    }
    const reopened = await run(snapshots[0].data);
    expect(reopened.picker().value).toBe('T');
    expect(reopened.sample().value).toBe('2');
    expect(reopened.share('earlier').textContent).toContain('2 / 2');
    expect(reopened.share('run').textContent).toContain('3 / 5');
  });

  it('uses a valid default for a stale selection and hides legacy history when the learner switches outcomes', async () => {
    const r = await run({ mode: 'dice2', diceSides: 20, trials: 9, followOutcome: '__proto__', compareAt: 999,
      convergenceHistory: [{ t: 3, pct: 0 }, { t: 9, pct: 11.1 }] });
    expect(r.picker().value).toBe('21');
    expect(r.el('[data-probability-chart]')).toBeTruthy();
    await r.pick(40);
    expect(r.el('[data-probability-chart]')).toBeNull();
    expect(r.share('model').textContent).toContain('1 / 400');
    expect(r.share('model').textContent).toContain('0.25%');
    expect(r.share('earlier')).toBeNull();
  });
});
