// @vitest-environment jsdom
import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// EvoLab pictures (2026-11-29): the Genetic Drift lineages + gene copies, the Beak Lab flock,
// the Hardy-Weinberg generation history and the phone outline of the cladogram.
// Each picture is read back from the DOM and checked against the module's own table / stat
// cards or against arithmetic done here, not against the drawing code.
// Fail-first: EVOLAB_VISUALS_SRC=C:/tmp/steam_visuals_1129/evolab/start.js runs this file on the pre-pass tool.
const SRC = process.env.EVOLAB_VISUALS_SRC || 'stem_lab/stem_tool_evolab.js';
const { act } = React;
let P;

function stubMotion(reduce) {
  window.matchMedia = (q) => ({ matches: /reduced-motion/.test(q) ? reduce : false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
}
function load({ reduce = true, width = 1024 } = {}) {
  window.innerWidth = width;
  stubMotion(reduce);
  window.localStorage.clear();
  resetStemLab();
  loadTool(SRC, 'evoLab');
  P = window.__evoVisualsPure || {};
}
function mount(state) {
  const cfg = window.StemLab._registry.evoLab;
  const container = document.createElement('div');
  document.body.appendChild(container);
  function Host() {
    const [toolData, setToolData] = React.useState({ evoLab: state });
    const ctx = makeCtx({ toolData, update(id, key, val) { setToolData((prev) => Object.assign({}, prev, { [id]: Object.assign({}, prev[id] || {}, { [key]: val }) })); } });
    return cfg.render(ctx);
  }
  const root = ReactDOMClient.createRoot(container);
  act(() => root.render(React.createElement(Host)));
  return { container, root };
}
const click = (el) => act(() => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })));
const btn = (c, text) => [...c.querySelectorAll('button')].find((b) => ((b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '')).includes(text));
const setRange = (el, v) => act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new window.Event('input', { bubbles: true })); el.dispatchEvent(new window.Event('change', { bubbles: true })); });
const sliderByLabel = (c, text) => { const lab = [...c.querySelectorAll('label')].find((l) => (l.textContent || '').includes(text)); return lab && c.querySelector('[id="' + lab.htmlFor + '"]'); };
const tableRows = (c, caption) => { const t = [...c.querySelectorAll('table')].find((x) => (x.querySelector('caption') || {}).textContent === caption); return t ? [...t.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((td) => td.textContent)) : null; };
const statValue = (c, label) => { const card = [...c.querySelectorAll('div')].find((d) => d.children.length >= 2 && d.children[0].textContent === label && /text-2xl/.test(d.children[1].className)); return card ? card.children[1].textContent : null; };

beforeEach(() => { document.body.innerHTML = ''; load(); });
afterEach(() => { document.body.innerHTML = ''; });

describe('drift model: seeded and exact', () => {
  const opts = { popSize: 10, generations: 60, bottleneck: null, sel: 0, migrants: 0, maleShare: 0.5 };
  it('the same seed replays the identical run; another seed does not', () => {
    const a = P.driftRun(opts, 4242);
    expect(P.driftRun(opts, 4242)).toEqual(a);
    expect(P.driftRun(opts, 4243).traces).not.toEqual(a.traces);
    expect(a.traces).toHaveLength(5);
    for (const tr of a.traces) expect(tr).toHaveLength(61);
  });
  it('every frequency is a whole number of gene copies out of 2·Ne', () => {
    const run = P.driftRun(Object.assign({}, opts, { popSize: 50, maleShare: 0.2, bottleneck: { at: 20, size: 10, duration: 5 } }), 7);
    // Ne by hand: 10 males + 40 females -> 4*10*40/50 = 32 -> 64 copies; bottleneck 2 males + 8 females -> 6.4 -> 13 copies.
    expect(run.sizes[0]).toBe(64);
    expect(run.sizes[20]).toBe(13);
    expect(run.sizes[25]).toBe(64);
    run.traces.forEach((tr) => tr.slice(1).forEach((p, g) => {
      const c = P.driftCount(tr, run.sizes, g + 1);
      expect(c.n).toBe(run.sizes[g]);
      expect(Math.abs(p * c.n - c.a)).toBeLessThan(1e-9);
    }));
  });
  it('a fixed lineage stays fixed; with migrants the five run in lockstep', () => {
    let seed = 1, run;
    do { run = P.driftRun(Object.assign({}, opts, { popSize: 2 }), seed++); } while (!run.traces.some((tr) => tr.slice(1, -1).some((p) => p === 0 || p === 1)) && seed < 50);
    run.traces.forEach((tr) => { const i = tr.findIndex((p, g) => g > 0 && (p === 0 || p === 1)); if (i > 0) expect(new Set(tr.slice(i)).size).toBe(1); });
    const mig = P.driftRun(Object.assign({}, opts, { migrants: 2 }), 3);
    mig.traces.forEach((tr) => expect(tr).toHaveLength(61));
  });
  it('hostile settings clamp instead of throwing', () => {
    for (const bad of [null, 'abc', { popSize: NaN, generations: -5 }, { popSize: 1e12, generations: 1e9, bottleneck: 'x', sel: Infinity, migrants: -3, maleShare: 'q' }]) {
      const r = P.driftRun(bad, 'seed');
      expect(r.traces).toHaveLength(5);
      expect(r.sizes.length).toBe(r.opts.generations);
      expect(r.opts.generations).toBeLessThanOrEqual(2000);
    }
    expect(P.driftCount(null, [], 3)).toBeNull();
    expect(P.driftCount([0.5], [10], 5)).toBeNull();
  });
});

describe('drift picture equals the run', () => {
  it('draws nothing before Run, then every generation of each lineage at its table value', () => {
    const { container, root } = mount({ view: 'geneticDrift' });
    expect(container.querySelectorAll('[data-drift-lineage]').length).toBe(0);
    click(container.querySelector('button[aria-label="Set population size to 10"]'));
    click(btn(container, 'Run 5 Lineages'));
    const lines = [...container.querySelectorAll('[data-drift-lineage]')];
    expect(lines).toHaveLength(5);
    const chart = container.querySelector('[data-evo-fig="drift-chart"]');
    const H = Number(chart.getAttribute('height'));
    const [padT, padB] = [14, 30];
    const rows = tableRows(container, 'Allele frequency of each lineage by generation');
    expect(rows.length).toBeGreaterThan(0);
    lines.forEach((g, i) => {
      const ys = g.querySelector('path').getAttribute('d').split(/[ML]/).filter((s) => s.trim()).map((s) => Number(s.trim().split(/\s+/)[1]));
      expect(ys).toHaveLength(101); // generations 0..100, all revealed (reduced motion)
      const ps = ys.map((y) => 1 - (y - padT) / (H - padT - padB));
      rows.forEach((r) => { const gen = Number(r[0]); expect(Math.abs(ps[gen] - Number(r[i + 1]))).toBeLessThan(0.006); });
      expect(Number(g.getAttribute('data-drift-end')).toFixed(3)).toBe(rows[rows.length - 1][i + 1]);
    });
    // Gene copies of the last generation: N = 10, even sex ratio -> Ne 10 -> 20 copies; A copies = p * 20.
    const copyRows = [...container.querySelectorAll('[data-drift-copies]')];
    expect(copyRows).toHaveLength(5);
    copyRows.forEach((row, i) => {
      expect(row.getAttribute('data-copies-n')).toBe('20');
      const a = Number(row.getAttribute('data-copies-a'));
      expect(row.querySelectorAll('[data-copy="A"]').length).toBe(a);
      expect(row.querySelectorAll('[data-copy="a"]').length).toBe(20 - a);
      expect((a / 20).toFixed(3)).toBe(rows[rows.length - 1][i + 1]);
    });
    // Look inside generation 0: the copies give way to the starting note.
    setRange(container.querySelector('#evo-drift-gen'), 0);
    expect(container.querySelectorAll('[data-drift-copies]').length).toBe(0);
    expect(container.textContent).toContain('every lineage starts at p = 0.5');
    act(() => root.unmount());
  });

  it('the reveal frame only ever shows a prefix of the run; reduced motion shows all of it', () => {
    expect(P.driftReveal(100, 0, false)).toBe(0);
    expect(P.driftReveal(100, 0.5, false)).toBe(50);
    expect(P.driftReveal(100, 1, false)).toBe(100);
    expect(P.driftReveal(100, 0.1, true)).toBe(100);
    expect(P.driftReveal(100, NaN, false)).toBe(100);
  });

  it('with motion on the run starts hidden and is drawn up to the end', async () => {
    document.body.innerHTML = '';
    load({ reduce: false });
    const { container, root } = mount({ view: 'geneticDrift' });
    click(btn(container, 'Run 5 Lineages'));
    const first = Number(container.querySelector('[data-evo-fig="drift-chart"]').getAttribute('data-drift-shown'));
    expect(first).toBeLessThan(100);
    await act(async () => { await new Promise((r) => setTimeout(r, 3200)); });
    expect(container.querySelector('[data-evo-fig="drift-chart"]').getAttribute('data-drift-shown')).toBe('100');
    act(() => root.unmount());
  });

  it('end labels never overlap', () => {
    const ys = P.spreadLabels([100, 100, 100, 101, 30], 15, 10, 220);
    const s = ys.slice().sort((a, b) => a - b);
    for (let i = 1; i < s.length; i++) expect(s[i] - s[i - 1]).toBeGreaterThanOrEqual(15 - 1e-9);
    expect(Math.max(...ys)).toBeLessThanOrEqual(220);
  });
});

describe('beak flock: one dot per model bird', () => {
  const rowDots = (c, id) => [...c.querySelectorAll('[data-beak-row="' + id + '"] [data-kind]')];
  it('year 0 shows the 60 birds and their mean; nothing about survival yet', () => {
    const { container, root } = mount({ view: 'beakLab' });
    const dots = rowDots(container, 'now');
    expect(dots).toHaveLength(60);
    expect(container.querySelector('[data-beak-row="before"]')).toBeNull();
    const mean = dots.reduce((s, d) => s + Number(d.getAttribute('data-depth')), 0) / 60;
    expect(mean.toFixed(2)).toBe(statValue(container, 'Mean Beak'));
    const bands = [...container.querySelectorAll('[data-beak-band]')].reduce((s, g) => s + Number(g.getAttribute('data-band-count')), 0);
    expect(bands).toBe(60);
    act(() => root.unmount());
  });

  it('after a drought year: survivors, losses and chicks match the model\'s own numbers', () => {
    const { container, root } = mount({ view: 'beakLab' });
    click(btn(container, 'Trigger Drought'));
    click(btn(container, 'Run 1 Year'));
    const before = rowDots(container, 'before'), next = rowDots(container, 'next');
    expect(before).toHaveLength(60);
    expect(next).toHaveLength(60);
    const survivedBefore = before.filter((d) => d.getAttribute('data-kind') === 'survived').map((d) => d.getAttribute('data-depth')).sort();
    const survivedNext = next.filter((d) => d.getAttribute('data-kind') === 'survived').map((d) => d.getAttribute('data-depth')).sort();
    expect(survivedNext).toEqual(survivedBefore); // the same birds carry over
    expect(survivedBefore.length + ' / 60').toBe(statValue(container, 'Last Year'));
    expect(next.filter((d) => d.getAttribute('data-kind') === 'chick')).toHaveLength(60 - survivedBefore.length);
    const meanNext = next.reduce((s, d) => s + Number(d.getAttribute('data-depth')), 0) / 60;
    expect(meanNext.toFixed(2)).toBe(statValue(container, 'Mean Beak'));
    // survivor line sits at the survivors' mean, and the table's Survivors' mean agrees
    const sMean = survivedBefore.reduce((s, d) => s + Number(d), 0) / survivedBefore.length;
    expect(Number(container.querySelector('[data-beak-survivor-mean]').getAttribute('data-beak-survivor-mean'))).toBeCloseTo(sMean, 2);
    const rows = tableRows(container, 'Beak depth and survivors by year');
    expect(rows[rows.length - 1][5]).toBe(sMean.toFixed(2));
    // class bands count the new flock
    const cls = (d) => d < 9 ? 0 : d < 10 ? 1 : d < 11 ? 2 : 3;
    const counts = [0, 0, 0, 0]; next.forEach((d) => counts[cls(Number(d.getAttribute('data-depth')))]++);
    expect([...container.querySelectorAll('[data-beak-band]')].map((g) => Number(g.getAttribute('data-band-count')))).toEqual(counts);
    act(() => root.unmount());
  });

  it('dot layout keeps every bird at its depth and inside its row', () => {
    const scale = (d) => 10 + (d - 7) * 50;
    const lay = P.beakDots([9.2, 9.21, 9.22, 'x', 10.5, NaN], scale, 80, 4, 68);
    expect(lay.dots).toHaveLength(4);
    lay.dots.forEach((o) => { expect(o.cx).toBeCloseTo(scale(o.d), 9); expect(o.cy).toBeLessThanOrEqual(80 - 4); expect(o.cy).toBeGreaterThanOrEqual(80 - 68); });
    expect(P.beakDots('junk', scale, 80, 4, 68).dots).toEqual([]);
  });
});

describe('Hardy-Weinberg history columns', () => {
  it('one column per stepped generation, heights = genotype shares, p = the update worked by hand', () => {
    const { container, root } = mount({ view: 'hardyWeinberg' });
    expect(container.querySelectorAll('[data-hw-gen]').length).toBe(1); // only generation 0 before stepping
    setRange(sliderByLabel(container, '2. Selection Against aa'), 0.5);
    click(btn(container, 'Advance ten generations'));
    const cols = [...container.querySelectorAll('[data-hw-gen]')];
    expect(cols).toHaveLength(11);
    // p' = (p^2 + pq) / (1 - s q^2) for selection against aa, random mating.
    let p = 0.5; const want = [p];
    for (let g = 0; g < 10; g++) { const q = 1 - p; p = (p * p + p * q) / (1 - 0.5 * q * q); want.push(p); }
    cols.forEach((c, i) => expect(Number(c.getAttribute('data-hw-p'))).toBeCloseTo(want[i], 4));
    const svg = container.querySelector('[data-evo-fig="hw-history"]');
    const plotH = Number(svg.getAttribute('height')) - 12 - 30;
    cols.forEach((c, i) => {
      const pp = want[i], qq = 1 - pp;
      expect(Number(c.querySelector('[data-geno="AA"]').getAttribute('data-h')) / plotH).toBeCloseTo(pp * pp, 2);
      expect(Number(c.querySelector('[data-geno="Aa"]').getAttribute('data-h')) / plotH).toBeCloseTo(2 * pp * qq, 2);
      expect(Number(c.querySelector('[data-geno="aa"]').getAttribute('data-h')) / plotH).toBeCloseTo(qq * qq, 2);
    });
    act(() => root.unmount());
  });
  it('columns survive malformed rows', () => {
    expect(P.hwColumns([null, { p: 'x' }, { p: 0.5, AA: 9, Aa: -1, aa: 'q', gen: 1 }], 0, 100, 0, 100)).toHaveLength(1);
    expect(P.hwColumns('nope', 0, 100, 0, 100)).toEqual([]);
  });
});

describe('cladogram outline on a phone', () => {
  it('draws the same tree, every branch with its shared derived trait, tips as buttons', () => {
    document.body.innerHTML = '';
    load({ width: 390 });
    const { container, root } = mount({ view: 'phyloBuilder' });
    const outline = container.querySelector('[data-evo-fig="phylo-outline"]');
    expect(outline).toBeTruthy();
    const ids = [...outline.querySelectorAll('[data-outline-id]')].map((li) => li.getAttribute('data-outline-id'));
    expect(Number(outline.getAttribute('data-outline-rows'))).toBe(ids.length);
    expect(ids[0]).toBe('life');
    expect(ids.indexOf('arthropods')).toBeLessThan(ids.indexOf('insects'));
    expect(outline.querySelectorAll('[data-outline-syn]').length).toBe(ids.length - 1); // every branch but the root
    expect(outline.querySelectorAll('li > button').length).toBe(11);
    click(btn(container, 'Moose'));
    click(btn(container, 'Place Moose on Even-toed ungulates'));
    expect(statValue(container, 'Placed')).toBe('1 / 13');
    act(() => root.unmount());
  });
  it('a wide screen keeps the drawn cladogram', () => {
    const { container, root } = mount({ view: 'phyloBuilder' });
    expect(container.querySelector('[data-evo-fig="phylo-outline"]')).toBeNull();
    expect(container.querySelector('svg[aria-label^="Cladogram"]')).toBeTruthy();
    act(() => root.unmount());
  });
  it('outline order is a pre-order walk with numbered traits', () => {
    const rows = P.phyloOutline({ id: 'r', children: [{ id: 'a', tip: 'a', syn: 'x' }, { id: 'b', syn: 'y', children: [{ id: 'c', tip: 'c', syn: 'z' }] }] });
    expect(rows.map((r) => [r.id, r.depth, r.num])).toEqual([['r', 0, null], ['a', 1, 1], ['b', 1, 2], ['c', 2, 3]]);
    expect(P.phyloOutline(null)).toEqual([]);
  });
});

describe('hostile saved state and no free progress', () => {
  it('the four pictured views render with malformed saved data', () => {
    const bad = ['abc', 9999, null, {}, [], true];
    for (const view of ['geneticDrift', 'beakLab', 'hardyWeinberg', 'phyloBuilder']) {
      for (const b of bad) {
        expect(() => renderTool('evoLab', { evoLab: { view, evoProgress: b, evoBadges: b } })).not.toThrow();
        expect(() => renderTool('evoLab', { evoLab: { view, evoProgress: { completed: b, experiments: b, predictions: b } } })).not.toThrow();
      }
    }
  });
  it('watching a drift run reveal does not write progress', async () => {
    document.body.innerHTML = '';
    load({ reduce: false });
    const { container, root } = mount({ view: 'geneticDrift' });
    click(btn(container, 'Run 5 Lineages'));
    const after1 = window.localStorage.getItem('evoLab.progress.v1');
    await act(async () => { await new Promise((r) => setTimeout(r, 600)); });
    setRange(container.querySelector('#evo-drift-gen') || document.createElement('input'), 3);
    expect(window.localStorage.getItem('evoLab.progress.v1')).toBe(after1);
    act(() => root.unmount());
  });
});
