// Round 3 (2026-11-29): Water Worlds "Valley goals". A verdict comes only from the kernel: a completed,
// fair replay of the pinned baseline storm (K.comparison) with changed ground, judged on K.result.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));
let container, root, K, latest, goals;

function load(path) { new Function('window', readFileSync(path, 'utf8'))(window); }
const finish = (s, replay) => K.advance(K.begin(s, replay), 240);
function cells(s, pred) { return s.world.cells.map((c, i) => (pred(c) ? i : -1)).filter((i) => i >= 0); }
function mount(saved) {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(React.createElement(window.WaterWorldsView, { React, saved, onSave: (state) => { latest = state; }, onGoal: (id, title) => goals.push([id, title]) })));
}
const panel = () => container.querySelector('.ww-goals');
const pick = (id) => act(() => panel().querySelector('[data-ww-goal="' + id + '"]').click());
const check = () => act(() => [...panel().querySelectorAll('button')].find((b) => b.textContent === 'Check my valley').click());
const verdict = () => panel().querySelector('.ww-goal-verdict');

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  load('stem_lab/water_worlds_kernel.js');
  load('stem_lab/water_worlds_view.js');
  K = window.WaterWorldsKernel;
  goals = []; latest = null;
});
afterEach(() => {
  if (root) act(() => root.unmount());
  container?.remove();
  document.getElementById('water-worlds-style')?.remove();
  vi.restoreAllMocks();
  delete globalThis.IS_REACT_ACT_ENVIRONMENT;
});

describe('Water Worlds valley goals', () => {
  it('waits for a pinned baseline, then for a fair replay with changed ground', () => {
    mount(K.initial());
    check();
    expect(verdict().textContent).toMatch(/pin it as your baseline/);
    let s = K.record(finish(K.initial(), false));
    act(() => root.unmount()); container.remove();
    mount({ ...finish(s, false), running: false });
    check();
    expect(verdict().textContent).toMatch(/Replay baseline weather/);
    act(() => root.unmount()); container.remove();
    // A fair replay that changed nothing is not a redesign.
    mount({ ...finish(s, true), running: false });
    check();
    expect(verdict().textContent).toMatch(/same ground as the baseline/);
    expect(goals).toEqual([]);
  });

  it('judges "Slow the flood" from the kernel peaks and awards it once', () => {
    let s = K.record(finish(K.initial(), false));
    s = finish(K.edit(s, cells(s, (c) => c.cover === 'paved'), 'basin'), true);
    const r = K.result(s.world, s.run), b = K.result(s.baseline.world, s.baseline.run);
    expect(K.comparison(s).fair).toBe(true);
    expect(r.peakM3s).toBeLessThan(b.peakM3s);
    mount({ ...s, running: false });
    pick('lower'); check();
    expect(verdict().getAttribute('data-ww-goal-state')).toBe('pass');
    expect(verdict().textContent).toContain(r.peakM3s.toFixed(3));
    expect(verdict().textContent).toContain(b.peakM3s.toFixed(3));
    check();
    expect(goals).toEqual([['lower', 'Slow the flood']]);
    expect(latest.goalsSolved).toEqual({ lower: true });
    // The same run does not meet "make it worse", and the miss names the reading without an answer.
    pick('worse'); check();
    expect(verdict().getAttribute('data-ww-goal-state')).toBe('miss');
    expect(verdict().textContent).toMatch(/Peak streamflow/);
  });

  it('judges the one-quarter outflow goal against 0.75 of the baseline outflow', () => {
    let s = K.record(finish(K.initial(), false));
    const small = finish(K.edit(s, cells(s, (c) => c.cover === 'paved'), 'basin'), true);
    const big = finish(K.edit(s, cells(s, (c) => c.cover === 'grass'), 'forest'), true);
    const b = K.result(s.baseline.world, s.baseline.run);
    const rs = K.result(small.world, small.run), rb = K.result(big.world, big.run);
    expect(rs.outflowM3).toBeGreaterThan(0.75 * b.outflowM3);
    expect(rb.outflowM3).toBeLessThanOrEqual(0.75 * b.outflowM3);
    mount({ ...small, running: false, goal: 'quarter' }); check();
    expect(verdict().getAttribute('data-ww-goal-state')).toBe('miss');
    act(() => root.unmount()); container.remove();
    mount({ ...big, running: false, goal: 'quarter' }); check();
    expect(verdict().getAttribute('data-ww-goal-state')).toBe('pass');
    expect(goals.map((g) => g[0])).toEqual(['quarter']);
  });

  it('paving can make it worse, and hostile saved goal fields are ignored', () => {
    let s = K.record(finish(K.initial(), false));
    s = finish(K.edit(s, cells(s, (c) => c.cover === 'grass'), 'paved'), true);
    mount({ ...s, running: false, goal: 'worse', goalsSolved: { worse: 'yes', __proto__: { lower: true }, nope: true } });
    expect(panel().textContent).toContain('0 of 3 met');
    check();
    expect(verdict().getAttribute('data-ww-goal-state')).toBe('pass');
    expect(goals).toEqual([['worse', 'Make it worse on purpose']]);
  });

  it('keeps every caveat in one About this model disclosure', () => {
    mount(K.initial());
    const about = container.querySelector('details#ww-about-model');
    expect(about.textContent).toContain('Each cell is 20 m across. Terrain, soil bands, plants, and visible water depth are illustrative, not to scale.');
    expect(about.textContent).toContain('Teaching model, not a flood forecast.');
    expect(container.textContent.split('Each cell is 20 m across').length - 1).toBe(1);
  });
});
