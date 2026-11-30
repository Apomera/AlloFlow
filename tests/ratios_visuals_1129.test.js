// Ratios Lab visuals pass (2026-11-29): tape bars to scale with values in their own column, equal-groups ratio
// table, hundred grid, "per 1" unit split, and the proportional graph's slope step / origin test line.
// Every picture is checked against the model that prints the numbers, and against the predict-first gates.
// RATIOS_VIS_FILE points the suite at another copy (fail-first: C:/tmp/steam_visuals_1129/ratios/start.js).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.RATIOS_VIS_FILE || 'stem_lab/stem_tool_ratios.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let tool;
let root = null;
beforeEach(() => { resetStemLab(); tool = loadTool(FILE, 'ratioLab'); document.body.innerHTML = '<div id="root"></div>'; });
afterEach(async () => { if (root) await React.act(async () => root.unmount()); root = null; vi.restoreAllMocks(); });

async function mount(initial, overrides) {
  const out = { latest: null, xp: [], errors: [] };
  vi.spyOn(console, 'error').mockImplementation((...a) => out.errors.push(a.map(String).join(' ').slice(0, 300)));
  function App() {
    const [state, setState] = React.useState(initial);
    out.latest = state;
    return tool.render(makeCtx(Object.assign({ toolData: state, setToolData: setState, awardXP: (...a) => out.xp.push(a), addToast: () => {}, announceToSR: () => {} }, overrides || {})));
  }
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(async () => { root.render(React.createElement(App)); });
  out.state = () => (out.latest && out.latest._ratioLab) || {};
  return out;
}
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const P = () => window.RatioLabPure;
async function click(el) { await React.act(async () => { el.click(); }); }
const num = (el, name) => Number(el.getAttribute(name));

// Text boxes from attributes (12 px bold digits are about 7.2 px wide).
function textBox(t) {
  const w = t.textContent.length * 7.2, x = num(t, 'x'), anchor = t.getAttribute('text-anchor') || 'start';
  const l = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
  return { l, r: l + w, y: num(t, 'y') };
}

describe('tape diagram: bars to scale, values never on a bar', () => {
  it('pure layout: every bar is units x one unit width, and the value column starts after the longest bar', () => {
    const L = P().tapeLayout([{ units: 1 }, { units: 7 }, { units: 3 }], 90, 500, 3);
    expect(L.bars.map((b) => b.units)).toEqual([1, 7, 3]);
    for (const b of L.bars) expect(b.w).toBeCloseTo(b.units * L.unitWidth, 9);
    expect(L.bars[1].w / L.bars[0].w).toBeCloseTo(7, 9);
    expect(L.barEnd).toBeLessThanOrEqual(480);
    expect(L.valueX).toBeGreaterThan(Math.max(...L.bars.map((b) => b.x + b.w)));
    // Hostile rows do not break it.
    const H = P().tapeLayout([{ units: 'x' }, null, { units: -4 }], 56, 500, 0);
    expect(H.maxUnits).toBe(1);
    expect(H.bars.every((b) => b.w === 0)).toBe(true);
  });

  it('the times-as-many tape the student builds: unit rects share one width, and no value text sits on a bar', async () => {
    const seed = P().defaultPracticeSeed('ratioTable', 'g45');
    const problem = P().generateProblem('ratioTable', 'g45', seed);
    expect(problem.kind).toBe('multCompare');
    await mount({ _ratioLab: {} }, { gradeLevel: '5th Grade' });
    const more = $('[data-tape-more="1"]');
    for (const target of [1, 3, problem.params.m]) {
      while (Number($('[data-tape-units="1"]').textContent.match(/\d+/)[0]) < target) await click(more);
      const svg = $('[data-ratio-tape-builder] [data-ratio-tape] svg');
      const rects = [...svg.querySelectorAll('rect')];
      expect(rects.length).toBe(1 + target);
      const widths = new Set(rects.map((r) => num(r, 'width').toFixed(4)));
      expect(widths.size, 'one unit is the same length in both bars').toBe(1);
      // Bars are drawn from the left edge, so a bar's right end is (units x unit width) past the first unit's x.
      const unitW = num(rects[0], 'width');
      const ends = rects.map((r) => num(r, 'x') + num(r, 'width'));
      const start = Math.min(...rects.map((r) => num(r, 'x')));
      expect(Math.max(...ends) - start).toBeCloseTo(target * unitW, 6);
      // Every text that is not a row label: either fully inside one unit rect, or clear of every rect on its row.
      for (const t of [...svg.querySelectorAll('text')].filter((n) => !n.hasAttribute('data-tape-label') && n.textContent.trim())) {
        const b = textBox(t);
        const row = rects.filter((r) => b.y > num(r, 'y') && b.y < num(r, 'y') + num(r, 'height'));
        const inside = row.some((r) => b.l >= num(r, 'x') - 0.5 && b.r <= num(r, 'x') + num(r, 'width') + 0.5);
        const clear = row.every((r) => b.l >= num(r, 'x') + num(r, 'width') + 2 || b.r <= num(r, 'x') - 2);
        expect(inside || clear, '"' + t.textContent + '" at x=' + t.getAttribute('x') + ' touches a bar end').toBe(true);
      }
    }
    // Before a check the unknown stays "?": the answer is nowhere in the model.
    expect($('[data-ratio-problem-model]').textContent).not.toContain(String(problem.answer));
    expect($('[data-ratio-tape-builder] svg').textContent).toContain('?');
  });

  it('the explorer tape draws its values in a column right of both bars', async () => {
    await mount({ _ratioLab: { mode: 'ratioTable', ratioA: 3, ratioB: 5, ratioFactor: 4, tapeTotal: 32 } }, { gradeLevel: '7th Grade' });
    const svg = $('[data-ratio-tape="ratio-tape-explorer"] svg');
    const bars = [...svg.querySelectorAll('[data-tape-bar]')];
    expect(bars.map((g) => g.getAttribute('data-bar-units'))).toEqual(['3', '5']);
    expect(num(bars[1], 'data-bar-width') / num(bars[0], 'data-bar-width')).toBeCloseTo(5 / 3, 2);
    const values = [...svg.querySelectorAll('[data-tape-value]')].map((t) => [t.textContent, num(t, 'x')]);
    expect(values.map((v) => v[0])).toEqual(['12', '20']);
    const maxEnd = Math.max(...[...svg.querySelectorAll('rect')].map((r) => num(r, 'x') + num(r, 'width')));
    for (const [, x] of values) expect(x).toBeGreaterThan(maxEnd);
    expect(svg.querySelectorAll('.allo-rl-shimmer, .allo-rl-beacon-pulse').length).toBe(0);
  });
});

describe('ratio table as equal groups', () => {
  it('row x k is k copies of the same first:second group, matching the table rows', async () => {
    await mount({ _ratioLab: { mode: 'ratioTable', ratioA: 3, ratioB: 5, ratioFactor: 4 } }, { gradeLevel: '6th Grade' });
    const fig = $('[data-ratio-groups]');
    expect(fig.getAttribute('data-ratio-groups')).toBe('3:5');
    const rows = [...fig.querySelectorAll('[data-groups-row]')];
    expect(rows.map((r) => Number(r.getAttribute('data-groups-row')))).toEqual([1, 2, 3, 4]);
    const table = Object.fromEntries($$('[data-ratio-row="multiply"]').map((tr) => { const td = tr.querySelectorAll('td'); return [tr.querySelector('th').textContent.match(/\d+/)[0], [td[0].textContent, td[1].textContent]]; }));
    for (const r of rows) {
      const k = Number(r.getAttribute('data-groups-row'));
      const copies = r.querySelectorAll('[data-group-copy]');
      expect(copies.length).toBe(k);
      for (const c of copies) {
        expect(c.querySelectorAll('[data-group-first]').length).toBe(3);
        expect(c.querySelectorAll('[data-group-second]').length).toBe(5);
      }
      expect(r.querySelector('[data-groups-total]').textContent).toBe(table[String(k)][0] + ' : ' + table[String(k)][1]);
    }
  });

  it('with predict first, the predicted row hides its second quantity until the prediction is checked', async () => {
    const app = await mount({ _ratioLab: { mode: 'ratioTable', ratioA: 3, ratioB: 5, ratioFactor: 7, explorePredictFirst: true } }, { gradeLevel: '6th Grade' });
    const row = () => $('[data-groups-row="7"]');
    expect(row().getAttribute('data-groups-hidden')).toBe('true');
    expect(row().querySelectorAll('[data-group-second]').length).toBe(0);
    expect(row().querySelector('[data-groups-total]').textContent).toBe('21 : ?');
    const fig = $('[data-ratio-groups]');
    expect(fig.textContent).not.toContain('35');
    expect([...fig.querySelectorAll('[aria-label]')].map((n) => n.getAttribute('aria-label')).join(' ')).not.toContain('35');
    // Other rows are not hidden.
    expect($('[data-groups-row="2"]').querySelectorAll('[data-group-second]').length).toBe(10);
    await click([...document.querySelectorAll('button')].find((b) => b.textContent === 'Show without predicting'));
    expect(row().getAttribute('data-groups-hidden')).toBeNull();
    expect(row().querySelectorAll('[data-group-second]').length).toBe(35);
    expect(app.xp).toEqual([]);
  });

  it('big ratios switch to numbered boxes; hostile saved values are clamped', async () => {
    await mount({ _ratioLab: { mode: 'ratioTable', ratioA: 12, ratioB: 18, ratioFactor: 2 } }, { gradeLevel: '6th Grade' });
    expect($('[data-ratio-groups]').getAttribute('data-groups-style')).toBe('chips');
    const m = P().ratioGroupsModel('nope', -3, 1e9, false);
    expect(m.a).toBe(1); expect(m.b).toBe(1);
    expect(m.rows.map((r) => r.factor)).toEqual([1, 2, 3, 12]);
    expect(m.rows[3].hidden).toBe(true);
  });
});

describe('double number line: ticks line up with the model ratio', () => {
  it('each top value k x top sits straight above k x bottom', async () => {
    await mount({ _ratioLab: { mode: 'numberLine', lineTopUnit: 3, lineBottomUnit: 7, lineSteps: 5 } }, { gradeLevel: '6th Grade' });
    const svg = $('svg[aria-labelledby="ratio-line-title ratio-line-desc"]');
    const texts = [...svg.querySelectorAll('text')].map((t) => [t.textContent, num(t, 'x'), num(t, 'y')]);
    for (let k = 0; k <= 5; k++) {
      const top = texts.find((t) => t[0] === String(3 * k) && t[2] < 60);
      const bottom = texts.find((t) => t[0] === String(7 * k) && t[2] > 140);
      expect(top, 'top ' + 3 * k).toBeTruthy();
      expect(bottom, 'bottom ' + 7 * k).toBeTruthy();
      expect(top[1]).toBeCloseTo(bottom[1], 9);
    }
  });
});

describe('percent: hundred grid', () => {
  it('pure: one square per percent, partial square for a fraction, capped at one whole', () => {
    const g = P().percentGridModel(37.5);
    expect(g.cells.filter((c) => c === 1).length).toBe(37);
    expect(g.cells[37]).toBeCloseTo(0.5, 9);
    expect(g.cells.slice(38).every((c) => c === 0)).toBe(true);
    const over = P().percentGridModel(250);
    expect(over.over).toBe(true);
    expect(over.cells.every((c) => c === 1)).toBe(true);
    expect(P().percentGridModel('x').cells.every((c) => c === 0)).toBe(true);
  });

  it('shades the same percent the result shows, names the whole, and stays hidden until the prediction', async () => {
    const state = { mode: 'percent', percentKind: 'findPart', percentWhole: 80, percentValue: 25, percentPart: 20 };
    await mount({ _ratioLab: Object.assign({ explorePredictFirst: true }, state) }, { gradeLevel: '6th Grade' });
    expect($('[data-percent-grid]')).toBeNull();
    await click([...document.querySelectorAll('button')].find((b) => b.textContent === 'Show without predicting'));
    const grid = $('[data-percent-grid]');
    expect(grid.getAttribute('data-percent-grid')).toBe('25');
    expect(grid.querySelectorAll('[data-grid-fill="1"]').length).toBe(25);
    expect(grid.textContent).toContain('Whole: 80');
    expect(grid.textContent).toContain('Part: 20');
    expect($('#ratio-percent-result-value').textContent).toBe('20');
  });
});

describe('unit rates: per 1, drawn', () => {
  it('the package, one unit and the scaled amount share one scale across both options', async () => {
    await mount({ _ratioLab: { mode: 'unitRates', amountA: 10, costA: 4, amountB: 16, costB: 5.6, unitCompareQuantity: 10 } }, { gradeLevel: '6th Grade' });
    const w = (i, id) => num($('[data-unit-split="' + i + '"] [data-split-row="' + id + '"]'), 'data-split-width');
    expect(w(0, 'pack') / w(0, 'one')).toBeCloseTo(10, 2);
    expect(w(1, 'pack') / w(1, 'one')).toBeCloseTo(16, 2);
    expect(w(0, 'one')).toBeCloseTo(w(1, 'one'), 6);
    expect(w(0, 'scaled')).toBeCloseTo(w(1, 'scaled'), 6);
    expect($('[data-unit-split="0"]').textContent).toContain('1 unit: $0.4');
    expect($('[data-unit-split="1"]').textContent).toContain('10 units: $3.5');
    const s = P().unitSplitModel(2.5, 1, 0);
    expect(s.cells).toBe(0);
    expect(s.widths.one * 2.5).toBeCloseTo(s.widths.pack, 9);
  });

  it('with predict first, the pictures wait for the comparison', async () => {
    await mount({ _ratioLab: { mode: 'unitRates', unitPredictFirst: true, amountA: 10, costA: 4, amountB: 16, costB: 5.6 } }, { gradeLevel: '6th Grade' });
    expect($('[data-unit-split]')).toBeNull();
  });
});

describe('proportional graph', () => {
  const points = () => $$('[data-graph-point]').map((g) => g.getAttribute('data-graph-point')).sort();
  const tableRows = () => $$('table').find((t) => /unit-rate evidence/.test(t.querySelector('caption') ? t.querySelector('caption').textContent : '')).querySelectorAll('tbody tr');

  it('plots exactly the table, and before the prediction shows no ray, no slope step, no test line', async () => {
    await mount({ _ratioLab: { mode: 'proportional', propX: '0, 1, 3, 5', propY: '0, 2, 6, 10', explorePredictFirst: true } }, { gradeLevel: '7th Grade' });
    const rows = [...tableRows()].map((tr) => { const td = tr.querySelectorAll('td'); return td[0].textContent + ',' + td[1].textContent; }).sort();
    expect(points()).toEqual(rows);
    expect($('[data-proportional-ray]')).toBeNull();
    expect($('[data-slope-step]')).toBeNull();
    expect($('[data-origin-test-line]')).toBeNull();
    expect($('[data-graph-note]')).toBeNull();
  });

  it('after the prediction: a proportional table gets its slope step with k = y / x', async () => {
    await mount({ _ratioLab: { mode: 'proportional', propX: '0, 1, 3, 5', propY: '0, 2, 6, 10' } }, { gradeLevel: '7th Grade' });
    expect($('[data-proportional-ray]')).toBeTruthy();
    expect($('[data-slope-step]').getAttribute('data-slope-step')).toBe('2');
    expect($('[data-graph-note]').textContent).toContain('k = y ÷ x = 2');
    expect($('[data-origin-test-line]')).toBeNull();
    // Picture text is 12 px or more (it was 9 px).
    for (const t of $$('[data-rl-fig="prop-graph"] text')) expect(parseFloat(t.style.fontSize)).toBeGreaterThanOrEqual(12);
  });

  it('a table that is not proportional gets the line through (0, 0) and its first point, and no ray', async () => {
    await mount({ _ratioLab: { mode: 'proportional', propX: '0, 1, 2, 3', propY: '0, 2, 5, 6' } }, { gradeLevel: '7th Grade' });
    expect($('[data-proportional-ray]')).toBeNull();
    expect($('[data-origin-test-line]')).toBeTruthy();
    expect($('[data-graph-note]').textContent).toContain('(1, 2)');
  });
});

describe('hostile saved state', () => {
  it('every mode renders without errors or NaN from garbage values', async () => {
    const junk = { ratioA: 'x', ratioB: -5, ratioFactor: 1e12, tapeTotal: 'NaN', lineTopUnit: {}, lineBottomUnit: [], lineSteps: -1,
      amountA: 'a', costA: null, amountB: 1e30, costB: -2, unitCompareQuantity: 'q', percentKind: 'bogus', percentValue: 'p', percentWhole: Infinity,
      propX: '1,,x', propY: '[]', modelBuild: { junk: { units: ['a', -9, 1e9] } }, explorePredictions: 'nope' };
    for (const mode of ['ratioTable', 'numberLine', 'unitRates', 'percent', 'proportional']) {
      const app = await mount({ _ratioLab: Object.assign({ mode }, junk) }, { gradeLevel: '6th Grade' });
      expect(app.errors, mode).toEqual([]);
      expect(document.body.innerHTML, mode).not.toMatch(/NaN|Infinity/);
      await React.act(async () => root.unmount()); root = null; document.body.innerHTML = '<div id="root"></div>';
    }
  });
});
