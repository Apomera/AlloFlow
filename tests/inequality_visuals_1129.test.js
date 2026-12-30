// Inequality Grapher visuals pass (2026-11-29): the pictures must agree with the tool's own
// evaluator and solver, and must not show an answer before the student commits.
// Fail-first: INEQ_FILE=<path to the pre-pass copy> runs the same file against it.
import fs from 'node:fs';
import { sliceBetween } from './helpers/anchored_slice.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.INEQ_FILE || 'stem_lab/stem_tool_inequality.js';
const src = fs.readFileSync(FILE, 'utf8');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null;
beforeEach(() => { resetStemLab(); loadTool(FILE, 'inequality'); document.body.innerHTML = '<div id="root"></div>'; });
afterEach(async () => { vi.useRealTimers(); delete window.matchMedia; if (root) await React.act(() => root.unmount()); root = null; });

// The tool's own engine, sliced out of the source (parser, solver, exact rationals, intervals).
const E = (() => {
  return new Function(sliceBetween(src, 'var parseIneq = function', 'var zoomRange', { label: 'inequality engine' }) + '\nreturn { parseIneq, solveInequality, iqIntervals, iqContains, iqSplitCompare, iqLinear, iqLinEval, iqLetters, iqHolds, qCmp, qMake, qParse, qVal };')();
})();

async function mount(inequality, overrides) {
  const view = { state: null, toasts: [], announced: [], xp: [] };
  function App() {
    const [state, setState] = React.useState({ inequality });
    view.state = state;
    return window.StemLab._registry.inequality.render(makeCtx(Object.assign({
      toolData: state, setToolData: setState, addToast: (m) => view.toasts.push(m),
      awardXP: (...a) => view.xp.push(a), announceToSR: (m) => view.announced.push(m)
    }, overrides || {})));
  }
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(() => root.render(React.createElement(App)));
  return view;
}
async function remount(inequality, overrides) {
  if (root) await React.act(() => root.unmount());
  root = null;
  document.body.innerHTML = '<div id="root"></div>';
  return mount(inequality, overrides);
}
const buttons = () => [...document.querySelectorAll('button')];
const byText = (re) => buttons().find((b) => re.test(b.textContent.trim()));
async function click(el) { expect(el).toBeTruthy(); await React.act(() => el.click()); }
async function type(el, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  await React.act(() => { setter.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })); });
}
async function enter(el) { await React.act(() => el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))); }
const num = (el, a) => Number(el.getAttribute(a));
const noLeftovers = () => expect(document.getElementById('root').innerHTML).not.toMatch(/undefined|NaN|\[object Object\]/);
const mainSvg = () => document.querySelector('svg[data-inequality-graph="main"]');
const sweepBtn = () => buttons().find((b) => /^Sweep: test every number on the line/.test(b.getAttribute('aria-label') || ''));
// Membership as the picture shows it: inside a band, or on an endpoint drawn closed.
function pictured(svg, x) {
  const ends = [...svg.querySelectorAll('[data-iq-end]')].filter((c) => Math.abs(num(c, 'data-iq-end') - x) < 1e-9);
  if (ends.length) return ends.every((c) => c.getAttribute('data-closed') === 'true');
  return [...svg.querySelectorAll('[data-iq-band]')].some((r) => x > num(r, 'data-lo') - 1e-9 && x < num(r, 'data-hi') + 1e-9);
}

const PRESETS = ['x > 3', 'x < -2', 'x >= 0', 'x <= 5', '-3 < x <= 4', '1 <= x < 7', '-5 <= x <= 5', '0 < x < 10', '|x - 3| < 5', '|x + 2| <= 4'];
const EXTRA = ['x != 3', '|x| >= 2', 'x < -2 or x > 4', '|2x - 1| < 5', '|x - 3| < -1', '|x - 3| > -1', 'x >= 1/3'];

describe('sweep: every tested number agrees with the evaluator and with the shading', () => {
  for (const expr of PRESETS.concat(EXTRA)) {
    it(expr, async () => {
      const view = await remount({ expr, range: { min: -10, max: 10 } });
      // (Graphing a compound or absolute-value inequality already earns its badge on mount.)
      const before = JSON.stringify(view.state), xpBefore = JSON.stringify(view.xp);
      await click(sweepBtn());
      const dots = [...document.querySelectorAll('[data-iq-sweep-dot]')];
      expect(dots.length).toBeGreaterThanOrEqual(11);
      expect(dots.length).toBeLessThanOrEqual(48);
      const iv = E.iqIntervals(E.parseIneq(expr));
      // Every finite boundary inside the window is itself tested.
      for (const r of iv) for (const b of [r.lo, r.hi]) if (isFinite(b) && b >= -10 && b <= 10) expect(dots.some((d) => Math.abs(num(d, 'data-x') - b) < 1e-9)).toBe(true);
      const svg = mainSvg();
      for (const d of dots) {
        const x = num(d, 'data-x'), ok = d.getAttribute('data-ok') === 'true';
        expect(ok, expr + ' at ' + x).toBe(E.iqContains(iv, x));
        expect(ok, 'picture at ' + x).toBe(pictured(svg, x));
        expect(d.tagName.toLowerCase()).toBe(ok ? 'circle' : 'path'); // shape, not only color
      }
      // Display only: no test counted, no XP, nothing saved.
      expect(JSON.stringify(view.state)).toBe(before);
      expect(JSON.stringify(view.xp)).toBe(xpBefore);
      expect(view.announced.some((m) => /^Tested \d+ numbers from -10 to 10/.test(m))).toBe(true);
      noLeftovers();
    });
  }

  it('a dot that is inside the shading in pixels is a true dot, and the reverse', async () => {
    await mount({ expr: '-3 < x <= 4', range: { min: -10, max: 10 } });
    await click(sweepBtn());
    const svg = mainSvg();
    const bands = [...svg.querySelectorAll('[data-iq-band]')].map((r) => [num(r, 'x'), num(r, 'x') + num(r, 'width')]);
    for (const d of svg.querySelectorAll('[data-iq-sweep-dot]')) {
      const px = d.tagName.toLowerCase() === 'circle' ? num(d, 'cx') : Number(/^M([-\d.]+)/.exec(d.getAttribute('d'))[1]) + 3.6;
      const strictlyIn = bands.some(([a, b]) => px > a + 0.5 && px < b - 0.5);
      if (strictlyIn) expect(d.getAttribute('data-ok')).toBe('true');
      if (!bands.some(([a, b]) => px >= a - 0.5 && px <= b + 0.5)) expect(d.getAttribute('data-ok')).toBe('false');
    }
  });

  it('a huge saved range still tests a bounded number of values', async () => {
    await mount({ expr: 'x > 3', range: { min: -1e9, max: 1e9 } });
    await click(sweepBtn());
    const dots = document.querySelectorAll('[data-iq-sweep-dot]');
    expect(dots.length).toBeGreaterThan(0);
    expect(dots.length).toBeLessThanOrEqual(48);
    noLeftovers();
  });
});

describe('tested numbers stay on the line as marks', () => {
  it('each tested value is drawn where the evaluator puts it, and testCount counts as before', async () => {
    const view = await mount({ expr: 'x < 4' });
    const box = document.querySelector('input[aria-label="Test a value against the inequality"]');
    await type(box, '7'); await enter(box);
    await type(box, '2'); await enter(box);
    const marks = [...document.querySelectorAll('[data-iq-mark]')].map((m) => [num(m, 'data-x'), m.getAttribute('data-ok')]);
    expect(marks).toEqual(expect.arrayContaining([[7, 'false'], [2, 'true']]));
    expect(view.state.inequality.testCount).toBe(2);
    expect(view.announced).toContain('7 is NOT in the solution set');
    expect(mainSvg().getAttribute('aria-label')).toContain('7 is not in the set');
    noLeftovers();
    // Clear marks empties the picture rows but keeps the counted tests.
    await click(sweepBtn());
    await click(byText(/^Clear marks$/));
    expect(document.querySelector('[data-iq-mark],[data-iq-sweep-dot]')).toBeNull();
    expect(view.state.inequality.testCount).toBe(2);
  });

  it('a new inequality starts with no marks from the old one', async () => {
    await mount({ expr: 'x < 4' });
    const box = document.querySelector('input[aria-label="Test a value against the inequality"]');
    await type(box, '7'); await enter(box);
    await click(byText(/^x ≥ 0$/));
    const marks = [...document.querySelectorAll('[data-iq-mark]')];
    // Only the value still in the box, judged against the NEW inequality.
    expect(marks.map((m) => [num(m, 'data-x'), m.getAttribute('data-ok')])).toEqual([[7, 'true']]);
  });
});

describe('absolute value as a distance', () => {
  const cases = [
    ['|x - 3| < 5', 3, -2, 8, 'x is less than 5 away from 3'],
    ['|x + 2| <= 4', -2, -6, 2, 'x is at most 4 away from -2'],
    ['|2x - 1| < 5', 0.5, -2, 3, 'x is less than 2.5 away from 0.5'],
    ['|3x - 1| <= 5', 1 / 3, -4 / 3, 2, 'x is at most 5/3 away from 1/3'],
    ['|x| >= 2', 0, -2, 2, 'x is at least 2 away from 0']
  ];
  for (const [expr, c, lo, hi, words] of cases) {
    it(expr, async () => {
      await remount({ expr, range: { min: -10, max: 10 } });
      const arrows = [...document.querySelectorAll('[data-iq-abs-arrow]')];
      expect(arrows.length).toBe(2);
      for (const a of arrows) expect(num(a, 'data-from')).toBeCloseTo(c, 9);
      const tos = arrows.map((a) => num(a, 'data-to')).sort((p, q) => p - q);
      expect(tos[0]).toBeCloseTo(lo, 9); expect(tos[1]).toBeCloseTo(hi, 9);
      expect(tos[1] - c).toBeCloseTo(c - tos[0], 9); // both arrows the same length: the distance
      // Each arrow ends exactly at its boundary circle on the line.
      const svg = mainSvg();
      for (const a of arrows) {
        const end = [...svg.querySelectorAll('[data-iq-end]')].find((e) => num(e, 'data-iq-end') === num(a, 'data-to'));
        expect(num(a.querySelector('line'), 'x2')).toBeCloseTo(num(end, 'cx'), 6);
      }
      expect(document.querySelector('[data-iq-abs-caption]').textContent).toContain(words);
    });
  }
  it('no distance picture when there is no band (empty set, all reals, x != 3)', async () => {
    for (const expr of ['|x - 3| < -1', '|x - 3| > -1', 'x != 3', 'x > 3']) {
      await remount({ expr });
      expect(document.querySelector('[data-iq-abs-arrow]')).toBeNull();
    }
  });
});

describe('Flip Lab: arrows map each point to the model\'s new value', () => {
  const apply = (v, op, k) => op === 'add' ? v + k : op === 'sub' ? v - k : op === 'mul' ? v * k : v / k;
  const grid = [];
  for (const op of ['add', 'sub', 'mul', 'div']) for (const k of [-3, -1, 2, 5]) grid.push([2, 5, op, k], [4, -6, op, k]);
  for (const [a, b, op, k] of grid) {
    it(a + ', ' + b + ' ' + op + ' ' + k, async () => {
      await remount({ _ineqHunt: { a, b, op, k } });
      await click(byText(/^flip$/));
      await click(byText(/^✔ Check$/));
      const arrows = [...document.querySelectorAll('[data-iq-flip-arrow]')];
      expect(arrows.map((g) => num(g, 'data-from'))).toEqual([a, b]);
      arrows.forEach((g, i) => expect(num(g, 'data-to')).toBeCloseTo(apply([a, b][i], op, k), 9));
      // The arrowhead tip sits on the moved point, which is drawn at the model's value.
      const afters = [...document.querySelectorAll('[data-iq-flip-after]')];
      afters.forEach((c, i) => {
        expect(num(c, 'data-iq-flip-after')).toBeCloseTo(apply([a, b][i], op, k), 9);
        const tip = arrows[i].querySelector('polygon').getAttribute('points').split(' ')[0].split(',').map(Number);
        expect(tip[0]).toBeCloseTo(num(c, 'cx'), 6);
      });
      // Arrows cross exactly when the sign flips (multiply or divide by a negative).
      const flips = (op === 'mul' || op === 'div') && k < 0;
      const lab = document.querySelector('[data-inequality-fliplab]').textContent;
      expect(lab).toContain(flips ? 'the sign flipped' : 'the sign stayed the same');
      expect(document.querySelector('[data-iq-flip-caption]').textContent).toMatch(flips ? /arrows cross/ : /do not cross/);
      noLeftovers();
    });
  }

  it('a solution set: the new shading points the way the model\'s new sign says, and holds every moved point', async () => {
    for (const [setOp, op, k, dir] of [['>=', 'div', -2, 'left'], ['<', 'mul', 3, 'left'], ['>', 'mul', -1, 'left'], ['<=', 'add', -4, 'left'], ['>', 'sub', 2, 'right']]) {
      await remount({ _ineqHunt: { mode: 'set', setOp, setV: 1, op, k } });
      await click(byText(/^flip$/));
      await click(byText(/^✔ Check$/));
      const band = document.querySelector('[data-iq-flip-band="after"]');
      expect(band.getAttribute('data-dir')).toBe(dir);
      const b = num(band, 'data-from');
      for (const c of document.querySelectorAll('[data-iq-flip-after]')) {
        const v = num(c, 'data-iq-flip-after');
        expect(dir === 'right' ? v >= b - 1e-9 : v <= b + 1e-9).toBe(true);
      }
    }
  });
});

describe('nothing is revealed before the student commits', () => {
  it('Flip Lab: before Check the After row holds no points, no arrows and no shading', async () => {
    await mount({});
    const svg = document.querySelector('[data-inequality-flip-line]');
    expect(svg.querySelector('[data-iq-flip-arrow]')).toBeNull();
    // Every circle is on the Before row (the old faded After markers sat at the BEFORE values).
    const cys = [...svg.querySelectorAll('circle')].map((c) => num(c, 'cy'));
    expect(Math.max(...cys)).toBeLessThan(Math.min(...[...svg.querySelectorAll('line')].map((l) => num(l, 'y1')).filter((y) => y > 70)));
    expect(svg.getAttribute('aria-label')).toContain('hidden until you check');
    await click(byText(/^flip$/));
    expect(svg.querySelector('[data-iq-flip-arrow]')).toBeNull(); // a prediction alone shows nothing
  });

  it('Flip Lab: the window is symmetric about 0, so its size never hints at the sign', async () => {
    await mount({ _ineqHunt: { a: 2, b: 5, op: 'mul', k: -2 } });
    const labels = [...document.querySelectorAll('[data-inequality-flip-line] text')].map((t) => t.textContent.trim()).filter((s) => /^-?\d+$/.test(s)).map(Number);
    expect(Math.min(...labels)).toBe(-Math.max(...labels));
  });

  it('solver: the step-by-step number lines appear only once every step is revealed', async () => {
    await mount({ solverExpr: '4 - 2x > 10' });
    await click(document.querySelector('button[aria-label="Solve"]'));
    let guard = 0;
    while (document.querySelector('button[aria-label="Reveal next solver step"]') && guard++ < 20) {
      expect(document.querySelector('[data-iq-stage-strip]')).toBeNull();
      await click(document.querySelector('button[aria-label="Reveal next solver step"]'));
    }
    expect(document.querySelector('[data-iq-stage-strip]')).toBeTruthy();
  });

  it('solver practice: hidden while the student is still choosing moves', async () => {
    await mount({ solverExpr: '4 - 2x > 10', solverPractice: true });
    await click(document.querySelector('button[aria-label="Solve"]'));
    expect(document.querySelector('[data-iq-stage-strip]')).toBeNull();
    await click(byText(/^Subtract 4 from both sides$/));
    expect(document.querySelector('[data-iq-stage-strip]')).toBeNull();
    await click(byText(/^Divide both sides by -2$/));
    expect(document.querySelector('[data-iq-stage-strip]')).toBeNull();
  });

  it('Build and Read: no sweep, no marks, no distance picture', async () => {
    for (const st of [{ oneDMode: 'build', build: { target: 'x <= -2' }, expr: '|x - 3| < 5' }, { oneDMode: 'read', readG: { target: 'x > 3', opts: ['x > 3', 'x >= 3', 'x < 3', 'x <= 3'], answered: false, typed: '' }, expr: '|x - 3| < 5' }]) {
      await remount(st);
      expect(sweepBtn()).toBeUndefined();
      expect(document.querySelector('[data-iq-sweep],[data-iq-marks],[data-iq-abs]')).toBeNull();
    }
  });

  it('Challenge Mode: starting a question leaves the line on the student\'s own inequality', async () => {
    const view = await mount({ expr: 'x > 3' });
    await click(byText(/Challenge Mode/));
    expect(view.state.inequality.quiz.answered).toBe(false);
    expect(mainSvg().getAttribute('aria-label')).toMatch(/^Number line graph of x > 3\./);
  });
});

describe('the solution set at every step agrees with each step, evaluated directly', () => {
  const holds = (stmt, x) => {
    const sp = E.iqSplitCompare(stmt);
    const v = E.iqLetters(sp.parts.join(' '))[0];
    const vals = sp.parts.map((p) => E.iqLinEval(E.iqLinear(p, v), { [v]: x }));
    return sp.ops.every((op, i) => E.iqHolds(E.qCmp(vals[i], vals[i + 1]), op));
  };
  for (const raw of ['4 - 2x > 10', '-3 < -2x + 1 <= 7', '3x - 7 >= 5', '2(x + 3) < x + 10', 'x/2 > 3', '-x/3 <= 2', '3x - 1 < 0', '5 > 2x + 1', '1 < 3x + 2 < 4']) {
    it(raw, async () => {
      await remount({ solverExpr: raw });
      await click(document.querySelector('button[aria-label="Solve"]'));
      let guard = 0;
      while (document.querySelector('button[aria-label="Reveal next solver step"]') && guard++ < 30) await click(document.querySelector('button[aria-label="Reveal next solver step"]'));
      const strip = document.querySelector('[data-iq-stage-strip]');
      expect(strip).toBeTruthy();
      const min = num(strip, 'data-min'), max = num(strip, 'data-max');
      const rows = [...strip.querySelectorAll('[data-iq-stage]')];
      expect(rows[0].getAttribute('data-iq-stage')).toBe(raw);
      expect(rows.length).toBeGreaterThanOrEqual(2);
      for (const row of rows) {
        const stmt = row.getAttribute('data-iq-stage');
        expect(row.getAttribute('data-iq-stage-same')).toBe('true');
        // Every quarter across the window, plus each drawn endpoint exactly.
        const xs = [];
        for (let n = Math.ceil(min * 12) + 1; n < max * 12; n++) xs.push(E.qMake(n, 12));
        for (const e of row.querySelectorAll('[data-iq-end]')) xs.push(E.qParse(String(e.getAttribute('data-iq-end'))) || E.qMake(Math.round(num(e, 'data-iq-end') * 12), 12));
        for (const q of xs) expect(pictured(row, E.qVal(q)), stmt + ' at ' + E.qVal(q)).toBe(holds(stmt, q));
      }
      const flips = solveFlipCount(raw);
      expect(strip.querySelectorAll('[data-iq-stage-flip]').length).toBe(flips);
      noLeftovers();
    });
  }
  function solveFlipCount(raw) { return E.solveInequality(raw).filter((s) => s.warning).length; }
});

describe('bugs fixed in this pass', () => {
  it('the header no longer claims "x > 3" when no inequality is entered', async () => {
    await mount({ expr: '' });
    const code = [...document.querySelectorAll('[data-inequality-command] code')][0];
    expect(code.textContent).not.toContain('x > 3');
    expect(code.textContent.trim()).toBe('—');
  });

  it('the empty number line says what to do instead of looking broken', async () => {
    await mount({ expr: '' });
    expect(mainSvg().textContent).toMatch(/Type an inequality or tap a preset/);
  });
});

describe('reduced motion and hostile saved state', () => {
  it('reduced motion: the sweep and the flip arrows appear finished, with no animation classes', async () => {
    window.matchMedia = () => ({ matches: true, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    await mount({ expr: 'x > 3' });
    await click(sweepBtn());
    const svg = mainSvg();
    expect(svg.querySelector('.iq-sweep-pop, .iq-sweep-probe, .iq-sweep-reveal')).toBeNull();
    expect(svg.querySelectorAll('[data-iq-sweep-dot]').length).toBeGreaterThan(0);
    await click(byText(/^flip$/));
    await click(byText(/^✔ Check$/));
    const fl = document.querySelector('[data-inequality-flip-line]');
    expect(fl.querySelector('.iq-flip-arrow, .iq-flip-drop')).toBeNull();
    expect(fl.querySelector('[data-iq-flip-result]').style.transition).toBe('none');
  });

  it('old or hostile saved values render without errors and stay inside the sliders\' ranges', async () => {
    const bad = [
      { expr: 42, range: { min: 'a', max: NaN } },
      { expr: 'x > 3', testVal: {}, _ineqHunt: { a: 1e300, b: -Infinity, k: 'x', op: '__proto__', mode: 'set', setV: 1e9, setOp: {}, checked: true, pred: 'flips', log: 'nope' } },
      { _ineqHunt: { a: 2.6, b: 99, k: -77, op: 'mul', checked: true, pred: 'flips' } },
      { solverSteps: [{ text: 5 }, null, { text: 'x > 1', highlight: true }], solverSolution: 'x > 1', solverRevealIdx: 99, solverExpr: 'x > 1' },
      { solverSteps: { length: 3 }, solverRevealIdx: -4 },
      { expr: '|x - 3| < 5', range: { min: 3, max: 3 } }
    ];
    for (const st of bad) {
      await remount(st);
      noLeftovers();
      const sliders = [...document.querySelectorAll('[data-inequality-fliplab] input[type="range"]')];
      for (const s of sliders) { expect(Number(s.value)).toBeGreaterThanOrEqual(Number(s.min)); expect(Number(s.value)).toBeLessThanOrEqual(Number(s.max)); }
      if (sweepBtn()) { await click(sweepBtn()); noLeftovers(); }
    }
  });
});
