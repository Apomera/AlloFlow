// Ecosystem visuals pass (2026-11-29): the "Look further ahead" long run (time chart, prey-alone
// carrying-capacity curve, phase plot with balance lines), the food-web ripple on the network and
// the biomass-by-feeding-level pyramid. Every picture must be a pure replay of the tool's own model
// output, hide its outcome until the student predicts, honor reduced motion and clean up its loop.
//
// Fail-first: ECOSYSTEM_VISUALS_SOURCE=<path to the pre-pass copy> runs this same file against the
// old source, where every test below fails (no window.StemLab.ecosystemVisuals, no long run, no
// ripple, no pyramid, 7-9 unit chart text).
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const SOURCE_PATH = process.env.ECOSYSTEM_VISUALS_SOURCE || 'stem_lab/stem_tool_ecosystem.js';
const source = readFileSync(SOURCE_PATH, 'utf8');

const DEFAULTS = { prey0: 80, pred0: 12, preyBirth: 0.1, preyDeath: 0.005, predBirth: 0.005, predDeath: 0.1, carryingCapacity: 100 };
const MEADOW = { prey0: 40, pred0: 10, preyBirth: 0.12, preyDeath: 0.006, predBirth: 0.004, predDeath: 0.12, carryingCapacity: 100 };
const SHARED_PREY = { soil: { enabled: false }, enabled: { rabbits: true, voles: true, foxes: true, owls: true }, initial: {}, event: 'remove', target: 'foxes', capacity: 160, cover: 0, eventStep: 80 };
let V, W;

function load() {
  resetStemLab();
  new Function(source)();
  V = window.StemLab.ecosystemVisuals;
  W = window.StemLab.ecosystemFoodWeb;
}

describe('long run: the same equations, run longer', () => {
  beforeEach(load);

  it('is exactly the tool model run for 1000 steps, and its first 101 steps are the student run', () => {
    for (const params of [DEFAULTS, MEADOW]) {
      const long = V.longRun(params, V.longRunSteps);
      expect(V.longRunSteps).toBe(1000);
      expect(long.data).toEqual(V.runModel(params, { steps: 1000 }).data);
      expect(long.data.slice(0, 101)).toEqual(V.runModel(params).data);
      expect(V.matchesRun(long.data, V.runModel(params).data)).toBe(true);
    }
  });

  it('draws carrying capacity from the same model with no predators: a logistic rise that levels off at K', () => {
    for (const K of [60, 100, 180]) {
      const params = { ...DEFAULTS, carryingCapacity: K };
      const long = V.longRun(params, 1000);
      expect(long.alone).toEqual(V.runModel({ ...params, pred0: 0 }, { steps: 1000 }).data);
      expect(long.alone.every((p) => p.pred === 0)).toBe(true);
      // Moves toward K from either side and never overshoots it (logistic, no predators).
      const sign = Math.sign(K - params.prey0);
      for (let i = 1; i < long.alone.length; i++) {
        expect(sign * (long.alone[i].prey - long.alone[i - 1].prey)).toBeGreaterThanOrEqual(0);
        expect(sign * (K - long.alone[i].prey)).toBeGreaterThanOrEqual(-1e-9);
      }
      expect(Math.abs(long.alone.at(-1).prey - K) / K).toBeLessThan(0.01);
      expect(long.K).toBe(K);
    }
  });

  it('maps every prediction choice to the tool classifier, and refuses to judge a numerical-range run', () => {
    const map = { cycle: 'keep', damped: 'shrink', stable: 'settle', transition: 'settle', prey_collapse: 'dropout', predator_collapse: 'dropout', both_low: 'dropout', numerical: '', out_of_range: '' };
    for (const [key, choice] of Object.entries(map)) expect(V.choiceKey({ key })).toBe(choice);
    expect(V.longRunChoices.map((c) => c.id)).toEqual(['keep', 'shrink', 'settle', 'dropout']);
    const long = V.longRun(DEFAULTS, 1000);
    expect(long.summary.label).toBe('Damped oscillation');
    expect(long.choice).toBe('shrink');
  });

  it('time-chart points invert back to the model values', () => {
    const long = V.longRun(MEADOW, 1000), maxY = V.maxY(long), box = { x0: 44, x1: 288, y0: 14, y1: 178 };
    expect(maxY).toBeGreaterThanOrEqual(long.K);
    for (const i of [0, 1, 250, 500, 999, 1000]) {
      const p = V.timePoint(i, long.data[i].prey, long.data.length, maxY, box);
      expect(p.x).toBeCloseTo(box.x0 + i / 1000 * (box.x1 - box.x0), 9);
      expect((box.y1 - p.y) / (box.y1 - box.y0) * maxY).toBeCloseTo(long.data[i].prey, 9);
    }
  });

  it('balance lines are where the tool derivative is zero, and the balance point is where they cross', () => {
    for (const params of [DEFAULTS, MEADOW, { ...DEFAULTS, carryingCapacity: 60 }]) {
      const lines = V.phaseLines(params);
      for (const prey of [1, 10, 25, 50]) {
        const pred = lines.preyLine(prey);
        if (pred > 0) expect(V.derivative(prey, pred, params).prey).toBeCloseTo(0, 9);
      }
      for (const pred of [1, 10, 40]) expect(V.derivative(lines.predLinePrey, pred, params).pred).toBeCloseTo(0, 9);
      const b = lines.balance;
      const d = V.derivative(b.prey, b.pred, params);
      expect(Math.abs(d.prey) + Math.abs(d.pred)).toBeLessThan(1e-9);
    }
    // No positive balance point when predators need more prey than K allows.
    expect(V.phaseLines({ ...DEFAULTS, predDeath: 0.3, predBirth: 0.002 }).balance).toBe(null);
    expect(V.phaseLines({ ...DEFAULTS, preyDeath: 0 })).toBe(null);
  });

  it('play cursor walks forward in time and reduced motion gives the last step at once', () => {
    expect(V.playCursor(0, 9000, 0, 1000, false)).toBe(0);
    expect(V.playCursor(4500, 9000, 0, 1000, false)).toBe(500);
    expect(V.playCursor(99999, 9000, 0, 1000, false)).toBe(1000);
    expect(V.playCursor(900, 9000, 300, 1000, false)).toBe(400);
    expect(V.playCursor(0, 9000, 0, 1000, true)).toBe(1000);
  });
});

describe('long run, mounted in Explore', () => {
  let root, host, state, xp, said, frames, cancelSpy, reduce;

  function mount(eco) {
    state = { ecosystem: { tutorialDismissed: true, tab: 'explore', ...eco } };
    xp = []; said = [];
    const tool = window.StemLab._registry.ecosystem;
    function Host() {
      const [data, setData] = React.useState(state);
      state = data;
      return tool.render(makeCtx({ toolData: data, setToolData: setData, awardXP: (...a) => xp.push(a), announceToSR: (m) => said.push(String(m)) }));
    }
    host = document.createElement('div'); document.body.append(host);
    root = ReactDOMClient.createRoot(host);
    act(() => root.render(React.createElement(Host)));
  }
  const lab = () => host.querySelector('[data-eco-longrun]');
  const runState = (params) => ({ ...params, data: V.runModel(params).data, steps: 101, replayStep: 100 });
  const flush = (ms) => act(() => { const due = frames.splice(0); due.forEach((cb) => cb(ms)); });
  const choose = (id) => act(() => host.querySelector('[data-eco-longrun-choice="' + id + '"]').click());
  const reveal = () => act(() => host.querySelector('[data-eco-longrun-reveal]').click());
  const time = () => Number(host.querySelector('[data-eco-longrun-time]').value);

  beforeEach(() => {
    load();
    frames = []; reduce = false;
    window.requestAnimationFrame = (cb) => { frames.push(cb); return frames.length; };
    cancelSpy = vi.fn();
    window.cancelAnimationFrame = cancelSpy;
    window.matchMedia = (q) => ({ get matches() { return /reduce/.test(q) && reduce; }, media: q, addEventListener() {}, removeEventListener() {} });
  });
  afterEach(() => { if (root) act(() => root.unmount()); host?.remove(); root = null; delete window.matchMedia; });

  it('shows nothing of the long run until a prediction is chosen and committed', () => {
    mount(runState(DEFAULTS));
    expect(lab().getAttribute('data-eco-longrun')).toBe('predict');
    expect(lab().querySelector('svg')).toBe(null);
    expect(lab().textContent).not.toMatch(/Damped oscillation|balance point/);
    expect(host.querySelector('[data-eco-longrun-reveal]').disabled).toBe(true);
    choose('keep');
    expect(lab().querySelector('svg')).toBe(null);
    expect(host.querySelector('[data-eco-longrun-reveal]').disabled).toBe(false);
    reveal();
    expect(lab().getAttribute('data-eco-longrun')).toBe('shown');
    expect(lab().querySelector('[data-eco-longrun-result]').textContent).toContain('Damped oscillation');
    expect(lab().querySelector('[data-eco-longrun-result]').textContent).toContain('differs from the model');
    expect(said.at(-1)).toContain('Damped oscillation');
    // the choice is locked after the reveal
    expect([...host.querySelectorAll('[data-eco-longrun-choice]')].every((b) => b.disabled)).toBe(true);
  });

  it('plays forward frame by frame from the start, drawing the curves only up to the cursor', () => {
    mount(runState(MEADOW));
    choose('shrink'); reveal();
    expect(time()).toBe(0);
    flush(1000); flush(1000 + 4500);
    expect(time()).toBe(500);
    const prey = lab().querySelector('[data-eco-series="prey"]').getAttribute('points').split(' ');
    expect(prey).toHaveLength(501);
    // the future is not drawn while playing
    expect(lab().querySelectorAll('[data-eco-longrun-chart="time"] polyline').length).toBe(3);
    flush(1000 + 99999);
    expect(time()).toBe(1000);
    expect(frames).toHaveLength(0);
    expect(lab().querySelectorAll('[data-eco-longrun-chart="time"] polyline').length).toBe(6);
  });

  it('chart and bars equal the model at the cursor', () => {
    mount(runState(MEADOW));
    choose('shrink'); reveal();
    flush(0); flush(9000 * 0.37);
    const i = time(), long = V.longRun(MEADOW, 1000), maxY = V.maxY(long), box = { x0: 44, x1: 288, y0: 14, y1: 178 };
    const marker = lab().querySelector('[data-eco-marker="prey"]');
    expect(Number(marker.getAttribute('cy'))).toBeCloseTo(V.timePoint(i, long.data[i].prey, 1001, maxY, box).y, 6);
    const pts = lab().querySelector('[data-eco-series="pred"]').getAttribute('points').split(' ');
    const [, y] = pts[i].split(',').map(Number);
    expect((box.y1 - y) / (box.y1 - box.y0) * maxY).toBeCloseTo(long.data[i].pred, 0);
    const bars = lab().querySelector('[data-eco-longrun-bars]').textContent;
    expect(bars).toContain(String(Math.round(long.data[i].prey)));
    expect(bars).toContain(String(Math.round(long.alone[i].prey)));
    const ring = lab().querySelector('[data-eco-balance="point"]');
    expect(ring).toBeTruthy();
  });

  it('reduced motion shows the final state at once, and switching it on mid-play jumps to the end', () => {
    reduce = true;
    mount(runState(DEFAULTS));
    choose('shrink'); reveal();
    expect(time()).toBe(1000);
    expect(frames).toHaveLength(0);
    act(() => root.unmount()); host.remove(); root = null;

    reduce = false;
    mount(runState(DEFAULTS));
    choose('shrink'); reveal();
    flush(0); flush(2000);
    expect(time()).toBeGreaterThan(0);
    expect(time()).toBeLessThan(1000);
    reduce = true;
    flush(2100);
    expect(time()).toBe(1000);
  });

  it('cancels its animation frame when the student leaves mid-play', () => {
    mount(runState(DEFAULTS));
    choose('keep'); reveal();
    flush(0);
    expect(frames.length).toBe(1);
    act(() => root.unmount()); root = null;
    expect(cancelSpy).toHaveBeenCalled();
  });

  it('awards no XP and writes nothing to saved progress', () => {
    mount(runState(DEFAULTS));
    const before = JSON.stringify(state);
    choose('settle'); reveal(); flush(0); flush(500);
    act(() => [...lab().querySelectorAll('button')].find((b) => b.textContent === 'End').click());
    expect(xp).toEqual([]);
    expect(JSON.stringify(state)).toBe(before);
  });

  it('hostile or stale saved runs fall back to "run again" without throwing', () => {
    // Null and string samples used to throw in analyzeKeyMoments and blank the whole tool.
    mount({ ...DEFAULTS, data: [null, 'x', { prey: 5, pred: 2 }], steps: 3 });
    expect(host.querySelector('[data-ecosystem-tool]')).toBeTruthy();
    expect(lab()).toBe(null);
    act(() => root.unmount()); host.remove(); root = null;
    mount({ ...DEFAULTS, data: 'not a run', steps: 9 });
    expect(host.querySelector('[data-ecosystem-tool]')).toBeTruthy();
    act(() => root.unmount()); host.remove(); root = null;
    for (const data of [
      [{ step: 0, prey: 80, pred: 12 }, { step: 1, prey: 79, pred: 13 }],
      [null, { step: 0, prey: 80, pred: 12 }, 'x', { step: 1, prey: 79, pred: 13 }],
      V.runModel({ ...DEFAULTS, prey0: 60 }).data,
    ]) {
      mount({ ...DEFAULTS, data, steps: data.length });
      expect(lab().getAttribute('data-eco-longrun')).toBe('mismatch');
      expect(lab().textContent).toContain('run the model again');
      act(() => root.unmount()); host.remove(); root = null;
    }
    expect(V.matchesRun(V.runModel(DEFAULTS, { steps: 1000 }).data, 'nope')).toBe(false);
  });

  it('population chart text is readable at phone width and predators are dashed with square markers', () => {
    mount(runState(DEFAULTS));
    const svg = host.querySelector('#eco-analysis-panel-population svg');
    const sizes = [...svg.querySelectorAll('text')].map((t) => Number(t.getAttribute('font-size')));
    // viewBox 420 wide shown about 300 px wide on a phone inside the dark host frame: 17 units is about 12 px.
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(17);
    const lines = [...svg.querySelectorAll('polyline')];
    expect(lines.filter((l) => l.getAttribute('stroke-dasharray'))).toHaveLength(1);
    // the long-run text is 14 units in a 300-unit viewBox (about 274 px wide in the dark host frame)
    choose('keep'); reveal();
    const longSizes = [...lab().querySelectorAll('svg text')].map((t) => Number(t.getAttribute('font-size')));
    expect(Math.min(...longSizes)).toBeGreaterThanOrEqual(14);
  });
});

describe('food-web ripple and biomass pyramid', () => {
  beforeEach(load);

  it('ripple rows are experiment minus baseline at the cursor, straight from the comparison', () => {
    const pair = W.compare(SHARED_PREY), config = W.normalize(SHARED_PREY);
    for (const c of [0, 79, 80, 150, 240]) {
      const rows = V.webRipple(pair, config, c);
      expect(rows.map((r) => r.id)).toEqual(['plants', 'rabbits', 'voles', 'foxes', 'owls']);
      for (const r of rows) {
        expect(r.baseline).toBe(pair.baseline[c].values[r.id]);
        expect(r.experiment).toBe(pair.experiment[c].values[r.id]);
        expect(r.delta).toBe(r.experiment - r.baseline);
        expect(r.direction).toBe(Math.abs(r.delta) < 0.05 ? 'same' : r.delta > 0 ? 'up' : 'down');
      }
      if (c < 80) expect(rows.every((r) => r.direction === 'same' && !r.removed)).toBe(true);
      else expect(rows.find((r) => r.id === 'foxes')).toMatchObject({ removed: true, experiment: 0, source: true });
    }
  });

  it('link distances come from the tool food-web links, in either direction', () => {
    const config = W.normalize(SHARED_PREY);
    expect(V.webHops('foxes', config.enabled)).toEqual({ foxes: 0, rabbits: 1, voles: 1, plants: 2, owls: 2 });
    expect(V.webHops('plants', config.enabled)).toEqual({ plants: 0, rabbits: 1, voles: 1, foxes: 2, owls: 2 });
    const chain = W.normalize({ ...SHARED_PREY, enabled: { voles: false, owls: false } });
    expect(V.webHops('foxes', chain.enabled)).toEqual({ foxes: 0, rabbits: 1, plants: 2 });
    expect(V.webHops('owls', chain.enabled)).toEqual({});
    expect(V.webRippleSource({ event: 'drought' })).toBe('plants');
    expect(V.webRippleSource({ event: 'restoreCover' })).toBe(null);
  });

  it('pyramid bars are the summed biomass of each feeding level, on one shared scale', () => {
    const pair = W.compare(SHARED_PREY), config = W.normalize(SHARED_PREY);
    for (const c of [0, 120, 240]) {
      const v = pair.experiment[c].values;
      const levels = V.webPyramid(v, config.enabled);
      expect(levels.map((l) => l.id)).toEqual(['top', 'mid', 'base']);
      expect(levels[0].total).toBeCloseTo(v.foxes + v.owls, 12);
      expect(levels[1].total).toBeCloseTo(v.rabbits + v.voles, 12);
      expect(levels[2].total).toBe(v.plants);
    }
    expect(V.webPyramidWidth(50, 200)).toBe(25);
    expect(V.webPyramidWidth(5, 0)).toBe(0);
    expect(V.webPyramid({ plants: 'x', rabbits: -4, foxes: NaN }, { plants: true, rabbits: true, foxes: true }).map((l) => l.total)).toEqual([0, 0, 0]);
  });

  describe('mounted food-web lab', () => {
    let root, host, state;
    function mount(foodWeb) {
      state = { ecosystem: { tutorialDismissed: true, tab: 'foodweb', foodWeb } };
      const tool = window.StemLab._registry.ecosystem;
      function Host() { const [data, setData] = React.useState(state); state = data; return tool.render(makeCtx({ toolData: data, setToolData: setData })); }
      host = document.createElement('div'); document.body.append(host);
      root = ReactDOMClient.createRoot(host);
      act(() => root.render(React.createElement(Host)));
    }
    afterEach(() => { if (root) act(() => root.unmount()); host?.remove(); root = null; });

    it('shows no ripple or pyramid before the comparison is run', () => {
      mount({ ...SHARED_PREY, focus: 'plants' });
      expect(host.querySelectorAll('.efw-node')).toHaveLength(5);
      expect(host.querySelector('.efw-ripple')).toBe(null);
      expect(host.querySelector('.efw-hop')).toBe(null);
      expect(host.querySelector('[data-efw-pyramid]')).toBe(null);
    });

    it('network badges, link numbers and pyramid widths match the comparison at the cursor', () => {
      for (const cursor of [40, 200]) {
        mount({ ...SHARED_PREY, focus: 'plants', run: { config: SHARED_PREY, prediction: '' }, cursor });
        const pair = W.compare(SHARED_PREY);
        for (const id of ['plants', 'rabbits', 'voles', 'owls']) {
          const delta = pair.experiment[cursor].values[id] - pair.baseline[cursor].values[id];
          const node = host.querySelector('[data-efw-node="' + id + '"]');
          expect(node.querySelector('.efw-ripple').textContent).toContain(Math.abs(delta) < 0.05 ? '=' : delta > 0 ? '▲' : '▼');
          expect(node.getAttribute('aria-label')).toContain('versus baseline');
        }
        const fox = host.querySelector('[data-efw-node="foxes"] .efw-ripple');
        expect(fox.getAttribute('data-efw-ripple')).toBe(cursor >= 80 ? 'removed' : 'same');
        expect([...host.querySelectorAll('.efw-hop')].map((n) => n.textContent).sort()).toEqual(['1', '1', '2', '2', '2']);
        const levels = [pair.baseline[cursor].values, pair.experiment[cursor].values].map((v) => V.webPyramid(v, W.normalize(SHARED_PREY).enabled));
        const max = Math.max(...levels.flat().map((l) => l.total));
        const widths = [...host.querySelectorAll('[data-efw-pyramid] .efw-pyramid-bar')].map((b) => Number(b.getAttribute('data-efw-width')));
        expect(widths).toEqual(levels.flat().map((l) => Number((l.total / max * 100).toFixed(2))));
        act(() => root.unmount()); host.remove(); root = null;
      }
    });

    it('flags an upside-down level instead of claiming upper levels always hold less', () => {
      mount({ ...SHARED_PREY, focus: 'plants', run: { config: SHARED_PREY, prediction: '' }, cursor: 240 });
      const pair = W.compare(SHARED_PREY);
      const base = V.webPyramid(pair.baseline[240].values, W.normalize(SHARED_PREY).enabled);
      expect(base[0].total).toBeGreaterThan(base[1].total);
      expect(host.querySelector('[data-efw-pyramid-flipped]').getAttribute('data-efw-pyramid-flipped')).toContain('baseline');
      act(() => root.unmount()); host.remove(); root = null;
      mount({ ...SHARED_PREY, focus: 'plants', run: { config: SHARED_PREY, prediction: '' }, cursor: 0 });
      expect(host.querySelector('[data-efw-pyramid-flipped]')).toBe(null);
    });
  });
});
