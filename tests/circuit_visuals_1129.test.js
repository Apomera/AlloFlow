// Circuit Lab visuals pass (2026-11-30): pictures drawn from solveCircuit.
// Moving charge dots (speed proportional to each wire's current), the energy hill
// (voltage as height), and the Ohm's-law graph for one part.
// Fail-first: CIRCUIT_VIS_SRC=C:/tmp/steam_visuals_1129/circuit/start.js runs this file against the
// copy saved before the pass (every model test fails there: the functions did not exist).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const SRC = process.env.CIRCUIT_VIS_SRC || 'stem_lab/stem_tool_circuit.js';
let api, config;
beforeEach(() => { resetStemLab(); config = loadTool(SRC, 'circuit'); api = window.StemLab; });

const R = (id, value) => ({ id, type: 'resistor', value });
const series36 = { mode: 'series', voltage: 9, components: [R(1, 3), R(2, 6)] };
const parallel66 = { mode: 'parallel', voltage: 9, components: [R(1, 6), R(2, 6)] };
const wire = (plan, id) => plan.wires.find((w) => w.id === id);

describe('hand-worked circuits through the shared solver', () => {
  it('9 V across 3 Ω + 6 Ω in series gives 1 A with 3 V and 6 V drops', () => {
    const s = api.solveCircuit(series36);
    expect(s.current).toBeCloseTo(1, 12);
    expect(s.rows.map((r) => r.voltage)).toEqual([3, 6]);
  });
  it('two 6 Ω in parallel make 3 Ω and share 3 A', () => {
    const s = api.solveCircuit(parallel66);
    expect(s.totalR).toBeCloseTo(3, 12);
    expect(s.current).toBeCloseTo(3, 12);
    expect(s.rows.map((r) => r.current)).toEqual([1.5, 1.5]);
  });
});

describe('charge-flow dots follow the solver current', () => {
  it('series: one loop at the solver current, speed = current × (spacing ÷ packet)', () => {
    const s = api.solveCircuit(series36), plan = api.circuitFlowPlan(s);
    expect(plan.wires).toHaveLength(1);
    const loop = wire(plan, 'loop');
    expect(loop.amps).toBe(s.current);
    expect(plan.packet).toBe(0.1);
    expect(loop.speed).toBeCloseTo(s.current * plan.unitsPerAmp, 12);
    expect(loop.dur).toBeCloseTo(loop.length / loop.speed, 12);
    // The loop closes back through the battery: it starts and ends at the + terminal.
    expect(loop.path[0]).toEqual(loop.path[loop.path.length - 1]);
    expect(plan.dots).toHaveLength(loop.count);
  });

  it('parallel: the battery wire is twice as fast as each equal branch, and rails carry the running sums', () => {
    const s = api.solveCircuit(parallel66), plan = api.circuitFlowPlan(s);
    expect(wire(plan, 'in').amps).toBeCloseTo(3, 12);
    expect(wire(plan, 'out').amps).toBeCloseTo(3, 12);
    expect(wire(plan, 'branch-0').amps).toBe(1.5);
    expect(wire(plan, 'branch-1').amps).toBe(1.5);
    expect(wire(plan, 'left-1').amps).toBe(1.5);
    expect(wire(plan, 'right-1').amps).toBe(1.5);
    expect(wire(plan, 'in').speed / wire(plan, 'branch-0').speed).toBeCloseTo(2, 12);
  });

  it('every wire: speed ÷ current is one constant (speed is proportional to current)', () => {
    for (const state of [series36, parallel66,
      { mode: 'parallel', voltage: 12, components: [R(1, 6), R(2, 12), R(3, 4)] },
      { mode: 'parallel', voltage: 9, components: [R(1, 100), { id: 2, type: 'bulb', value: 50 }, { id: 3, type: 'switch', closed: false }] }]) {
      const plan = api.circuitFlowPlan(api.solveCircuit(state));
      for (const w of plan.wires.filter((x) => x.speed > 0)) expect(w.speed / w.amps).toBeCloseTo(plan.unitsPerAmp, 9);
      for (const w of plan.wires.filter((x) => x.amps <= 0.001)) expect(w.speed).toBe(0);
    }
  });

  it('junction rule: current into each junction equals current out, in amps and in dots per second', () => {
    const s = api.solveCircuit({ mode: 'parallel', voltage: 12, components: [R(1, 6), R(2, 12), R(3, 4)] });
    const plan = api.circuitFlowPlan(s), a = (id) => wire(plan, id).amps;
    expect(s.rows.map((r) => r.current)).toEqual([2, 1, 3]);
    expect(a('in')).toBeCloseTo(a('branch-0') + a('left-1'), 12);
    expect(a('left-1')).toBeCloseTo(a('branch-1') + a('left-2'), 12);
    expect(a('left-2')).toBeCloseTo(a('branch-2'), 12);
    expect(a('right-1') + a('branch-1')).toBeCloseTo(a('right-2'), 12);
    expect(a('right-2') + a('branch-2')).toBeCloseTo(a('out'), 12);
    const branchRate = [0, 1, 2].reduce((sum, k) => sum + wire(plan, 'branch-' + k).rate, 0);
    expect(Math.abs(wire(plan, 'in').rate - branchRate) / branchRate).toBeLessThan(0.06);
    expect(Math.abs(wire(plan, 'out').rate - branchRate) / branchRate).toBeLessThan(0.06);
  });

  it('keeps one packet for everyday currents, so more voltage visibly means faster dots', () => {
    const bulb = (v) => api.circuitFlowPlan(api.solveCircuit({ mode: 'series', voltage: v, components: [{ id: 1, type: 'bulb', value: 100 }] }));
    const a = bulb(9), b = bulb(12);
    expect(a.packet).toBe(b.packet);
    expect(wire(b, 'loop').speed / wire(a, 'loop').speed).toBeCloseTo(12 / 9, 9);
  });

  it('draws no dots for a short, an open loop, or zero volts', () => {
    expect(api.circuitFlowPlan(api.solveCircuit({ mode: 'series', voltage: 9, components: [{ id: 1, type: 'switch', closed: true }] })).dots).toHaveLength(0);
    expect(api.circuitFlowPlan(api.solveCircuit({ mode: 'series', voltage: 9, components: [R(1, 10), { id: 2, type: 'switch', closed: false }] })).dots).toHaveLength(0);
    expect(api.circuitFlowPlan(api.solveCircuit({ mode: 'series', voltage: 0, components: [R(1, 10)] })).dots).toHaveLength(0);
  });
});

describe('energy hill (voltage as height)', () => {
  it('series: rise 9 V, drops equal the solver drops and add back to the rise', () => {
    const s = api.solveCircuit(series36), hill = api.circuitEnergyHill(s);
    expect(hill.rise).toBe(9);
    expect(hill.steps.map((x) => x.drop)).toEqual(s.rows.map((r) => r.voltage));
    expect(hill.sum).toBeCloseTo(9, 12);
    expect(hill.end).toBeCloseTo(0, 12);
  });

  it('the drawn ramps fall exactly by each drop (pixels ÷ scale) and the last level is 0 V', () => {
    for (const narrow of [true, false]) {
      const s = api.solveCircuit({ mode: 'series', voltage: 12, components: [R(1, 200), R(2, 100), { id: 3, type: 'bulb', value: 300 }] });
      const g = api.circuitEnergyHillGeometry(api.circuitEnergyHill(s), narrow);
      expect(g.ramps).toHaveLength(3);
      g.ramps.forEach((r, i) => expect((r.y2 - r.y1) / g.k).toBeCloseTo(s.rows[i].voltage, 9));
      expect(g.base - g.yRise).toBeCloseTo(12 * g.k, 9);
      const last = g.flats[g.flats.length - 1];
      expect(last[1]).toBeCloseTo(g.base, 9);
    }
  });

  it('LED in series: the forward drop is part of the hill and Kirchhoff still balances', () => {
    const s = api.solveCircuit({ mode: 'series', voltage: 9, components: [R(1, 100), { id: 2, type: 'led', ledColor: '#ef4444' }] });
    const hill = api.circuitEnergyHill(s);
    expect(hill.steps[1].drop).toBeCloseTo(2 + 10 * s.current, 12);
    expect(hill.sum).toBeCloseTo(9, 12);
  });

  it('parallel: every branch drops the full supply, so each branch loop sums to zero', () => {
    const s = api.solveCircuit(parallel66), hill = api.circuitEnergyHill(s);
    for (const step of hill.steps) { expect(step.drop).toBe(9); expect(hill.rise - step.drop).toBe(0); }
    const g = api.circuitEnergyHillGeometry(hill, true);
    g.ramps.forEach((r) => { expect(r.y1).toBeCloseTo(g.yRise, 9); expect(r.y2).toBeCloseTo(g.base, 9); });
  });

  it('open series switch: the whole supply sits across the gap; two gaps are marked unknown', () => {
    const one = api.circuitEnergyHill(api.solveCircuit({ mode: 'series', voltage: 9, components: [R(1, 10), { id: 2, type: 'switch', closed: false }] }));
    expect(one.steps.map((x) => x.drop)).toEqual([0, 9]);
    expect(one.sum).toBe(9);
    const two = api.circuitEnergyHill(api.solveCircuit({ mode: 'series', voltage: 9, components: [{ id: 1, type: 'switch', closed: false }, { id: 2, type: 'switch', closed: false }] }));
    expect(two.unknown).toBe(true);
    expect(two.sum).toBeNull();
    expect(api.circuitEnergyHillGeometry(two, true).outline).toBeNull();
  });
});

describe('Ohm\'s law graph for one part', () => {
  it('the operating point is the solver reading and lies on the line I = V ÷ R', () => {
    const s = api.solveCircuit(series36), iv = api.circuitPartIV(s, 1);
    expect(iv.kind).toBe('ohmic');
    expect(iv.point).toEqual({ v: 6, i: 1 });
    expect(iv.at(iv.point.v)).toBeCloseTo(iv.point.i, 12);
    const g = api.circuitPartIVGeometry(iv, true);
    const [a, b] = g.line, t = (g.dot[0] - a[0]) / (b[0] - a[0]);
    expect(a[1] + t * (b[1] - a[1])).toBeCloseTo(g.dot[1], 9);
  });
  it('LED: flat until the forward voltage, and the point sits on the bend model', () => {
    const s = api.solveCircuit({ mode: 'series', voltage: 9, components: [R(1, 100), { id: 2, type: 'led', ledColor: '#ef4444' }] });
    const iv = api.circuitPartIV(s, 1);
    expect(iv.kind).toBe('led');
    expect(iv.at(1.9)).toBe(0);
    expect(iv.point.i).toBeCloseTo(s.rows[1].current, 12);
    expect(iv.at(iv.point.v)).toBeCloseTo(iv.point.i, 12);
  });
  it('a switch, a meter or an open gap gets words, not a fake line', () => {
    const s = api.solveCircuit({ mode: 'series', voltage: 9, components: [R(1, 10), { id: 2, type: 'switch', closed: true }, { id: 3, type: 'bulb', value: 50, unscrewed: true }] });
    expect(api.circuitPartIV(s, 1).kind).toBe('none');
    expect(api.circuitPartIV(s, 2).kind).toBe('blocked');
    expect(api.circuitPartIV(s, 1).curve).toEqual([]);
  });
});

describe('mounted builder', () => {
  let host, root, latest, writes, xp, mq, savedMatchMedia;
  beforeEach(() => {
    savedMatchMedia = window.matchMedia;
    const ctx2d = new Proxy({ createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), measureText: () => ({ width: 0 }) }, { get(t, k) { if (!(k in t)) t[k] = () => {}; return t[k]; }, set(t, k, v) { t[k] = v; return true; } });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx2d);
    const listeners = new Set();
    mq = { matches: false, listeners, set(v) { this.matches = v; listeners.forEach((fn) => fn({ matches: v })); } };
    window.matchMedia = (q) => ({ get matches() { return /reduced-motion/.test(q) ? mq.matches : false; }, media: q, addEventListener: (e, fn) => listeners.add(fn), removeEventListener: (e, fn) => listeners.delete(fn), addListener: (fn) => listeners.add(fn), removeListener: (fn) => listeners.delete(fn) });
    host = document.createElement('div'); document.body.appendChild(host); root = ReactDOMClient.createRoot(host);
    writes = 0; xp = [];
  });
  afterEach(async () => { await act(async () => root.unmount()); host.remove(); vi.restoreAllMocks(); window.matchMedia = savedMatchMedia; });
  async function mount(circuit) {
    function Harness() {
      const [toolData, setToolData] = React.useState({ _circuit: Object.assign({ mode: 'series', voltage: 9 }, circuit) });
      latest = toolData._circuit;
      const counted = (fn) => { writes++; setToolData(fn); };
      return config.render(makeCtx({ toolData, setToolData: counted, awardXP: (...a) => xp.push(a) }));
    }
    await act(async () => { root.render(React.createElement(Harness)); await Promise.resolve(); });
  }
  const motions = () => [...host.querySelectorAll('[data-circuit-flow-dot] animateMotion')];

  it('draws every planned dot with its wire\'s duration', async () => {
    await mount({ mode: 'parallel', components: [R(1, 6), R(2, 6)] });
    const plan = api.circuitFlowPlan(api.solveCircuit(Object.assign({}, parallel66)));
    expect(motions()).toHaveLength(plan.dots.length);
    const durs = new Set(plan.wires.filter((w) => w.dur).map((w) => w.dur.toFixed(2) + 's'));
    for (const m of motions()) expect(durs.has(m.getAttribute('dur'))).toBe(true);
    expect(host.querySelector('[data-circuit-flow-key]').getAttribute('data-circuit-flow-key')).toBe(String(plan.packet));
  });

  it('the flow key names the split at the junction from the solver currents', async () => {
    await mount({ mode: 'parallel', components: [R(1, 6), R(2, 6)] });
    expect(host.querySelector('[data-circuit-flow-key]').textContent).toContain('At the junction 3.000 A splits into 1.500 A + 1.500 A, then joins again.');
  });

  it('Mixed circuits: the selected part\'s branch gets its own hill, numbered like the editor, adding to the supply', async () => {
    const mixed = { mode: 'mixed', voltage: 12, selectedPart: 2, components: [{ id: 1, type: 'resistor', value: 200, branch: 1 }, { id: 2, type: 'resistor', value: 100, branch: 1 }, { id: 3, type: 'bulb', value: 300, branch: 2 }, { id: 4, type: 'switch', closed: true, branch: 2 }] };
    function Harness() {
      const [toolData, setToolData] = React.useState({ _circuit: { mixedWorkbench: true }, _circuitMixed: mixed });
      return config.render(makeCtx({ toolData, setToolData }));
    }
    await act(async () => { root.render(React.createElement(Harness)); await Promise.resolve(); });
    const hill = host.querySelector('.circuit-mixed-root [data-circuit-energy-hill="series"]');
    expect(hill.querySelector('h3').textContent).toBe('Energy hill for branch B');
    const s = api.solveCircuit(mixed), b = s.branches[1];
    const drops = [...hill.querySelectorAll('[data-circuit-hill-drop]')].map((g) => Number(g.getAttribute('data-circuit-hill-drop')));
    expect(drops).toEqual(b.solved.rows.map((r) => r.voltage));
    expect(drops.reduce((a, x) => a + x, 0)).toBeCloseTo(12, 9);
    expect(hill.querySelector('svg').getAttribute('aria-label')).toContain('Part 3 bulb');
    expect([...hill.querySelectorAll('svg text')].map((t) => t.textContent)).toEqual(expect.arrayContaining(['B3', 'S4']));
  });

  it('reduced motion, read live: dots stop where they are and the picture stays complete', async () => {
    await mount({ components: [R(1, 3), R(2, 6)] });
    const plan = api.circuitFlowPlan(api.solveCircuit(series36));
    expect(motions()).toHaveLength(plan.dots.length);
    const before = writes;
    await act(async () => { mq.set(true); await Promise.resolve(); });
    expect(motions()).toHaveLength(0);
    const still = [...host.querySelectorAll('svg circle[aria-hidden="true"]')].filter((c) => c.getAttribute('fill') === '#06b6d4');
    expect(still).toHaveLength(plan.dots.length);
    expect(host.querySelector('[data-circuit-energy-hill="series"]')).not.toBeNull();
    expect(host.querySelector('[data-circuit-flow-key]').textContent).toContain('Motion is off');
    expect(writes).toBe(before);
    await act(async () => { mq.set(false); await Promise.resolve(); });
    expect(motions()).toHaveLength(plan.dots.length);
  });

  it('the hill and the part graph print the solver numbers', async () => {
    await mount({ components: [R(1, 3), R(2, 6)], selectedPart: 1 });
    const hill = host.querySelector('[data-circuit-energy-hill="series"]');
    expect([...hill.querySelectorAll('[data-circuit-hill-drop]')].map((g) => Number(g.getAttribute('data-circuit-hill-drop')))).toEqual([3, 6]);
    expect(hill.querySelector('.circuit-energy-sum').textContent).toBe('Up 9.00V at the battery. Down 3.00V + 6.00V = 9.00V. Back to 0 V.');
    expect(hill.querySelector('svg').getAttribute('role')).toBe('img');
    expect(hill.querySelector('svg').getAttribute('aria-label')).toContain('Part 2 resistor: down 6.00V');
    const iv = host.querySelector('[data-circuit-part-iv="ohmic"]');
    expect(iv.querySelector('[data-circuit-iv-point]').getAttribute('data-circuit-iv-point')).toBe('6,1');
    expect(iv.querySelector('.circuit-iv-law').textContent).toBe('I = V ÷ R = 6.00V ÷ 6 Ω = 1.000 A');
  });

  it('predict first: a guided experiment shows only the circuit on the bench, never the outcome', async () => {
    const start = api.circuitLessonStart({}, 'bulbs');
    await mount(Object.assign({}, start, { lessonChoice: null }));
    const hill = host.querySelector('[data-circuit-energy-hill]');
    expect(hill.querySelectorAll('[data-circuit-hill-drop]')).toHaveLength(1);
    const pictures = [hill, host.querySelector('[data-circuit-flow-key]'), host.querySelector('.circuit-part-iv')].map((el) => el.textContent + ' ' + [...el.querySelectorAll('[aria-label]')].map((x) => x.getAttribute('aria-label')).join(' ')).join(' ');
    expect(pictures).not.toMatch(/4\.50|45\.0|0\.045/);
    expect(pictures).toContain('9.00V');
  });

  it('watching earns nothing and saves nothing', async () => {
    await mount({ components: [R(1, 3), R(2, 6)] });
    const before = writes, saved = JSON.stringify(latest);
    await act(async () => { await new Promise((r) => setTimeout(r, 120)); });
    await act(async () => { mq.set(true); await Promise.resolve(); });
    expect(xp).toEqual([]);
    expect(writes).toBe(before);
    expect(JSON.stringify(latest)).toBe(saved);
  });

  it('a short circuit shows a warning instead of a hill and moves no dots', async () => {
    await mount({ components: [{ id: 1, type: 'switch', closed: true }] });
    expect(host.querySelector('[data-circuit-energy-hill="short"]')).not.toBeNull();
    expect(motions()).toHaveLength(0);
    expect(host.querySelector('[data-circuit-flow-key]').textContent).toContain('Short circuit');
  });

  it('survives hostile saved state', async () => {
    const hostile = [
      { mode: 'weird', voltage: 'x', components: [R(1, 0), R(2, -5), R(3, 'abc'), { id: 4, type: 'bulb', value: 1e12 }] },
      { mode: 'parallel', voltage: 1e9, components: [null, 7, { id: 1, type: 'toaster' }, R(2, NaN), { id: 3, type: 'led', ledColor: '__proto__' }] },
      { mode: 'parallel', voltage: -3, components: [R(1, 1), R(2, 1), R(3, 1), R(4, 1), R(5, 1), R(6, 1), R(7, 1), R(8, 1)] },
      { mode: 'series', voltage: 24, components: 'nope', selectedPart: 99 },
      { mode: 'parallel', voltage: 24, components: [R(1, 1), R(2, 1), R(3, 1), R(4, 1), R(5, 1), R(6, 1), R(7, 1), R(8, 1)], selectedPart: -4 },
    ];
    for (const state of hostile) {
      const s = api.solveCircuit(state), plan = api.circuitFlowPlan(s), hill = api.circuitEnergyHill(s);
      for (const w of plan.wires) { expect(Number.isFinite(w.speed)).toBe(true); expect(w.speed).toBeGreaterThanOrEqual(0); }
      for (const d of plan.dots) expect(Number.isFinite(d.dur) && d.dur > 0).toBe(true);
      if (plan.wires.length) expect(Math.max(...plan.wires.map((w) => w.amps)) / plan.packet).toBeLessThanOrEqual(15 + 1e-9);
      if (hill) for (const st of hill.steps) expect(st.drop === null || Number.isFinite(st.drop)).toBe(true);
      await mount(state);
      expect(host.querySelector('[data-circuit-builder-root]')).not.toBeNull();
      await act(async () => root.render(null));
    }
  });
});
