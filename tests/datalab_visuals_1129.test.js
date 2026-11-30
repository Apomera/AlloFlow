// Data Lab visuals pass (2026-11-29).
//   1. Workbench "Outlier & Simpson's Paradox": a scatter plot and a number line
//      drawn from analyzeSensitivity, the same object the bars and table read.
//   2. Launcher: a finished investigation can show its data again ("See the data
//      again"), with the facts the pop-up reveals, computed the same way.
//   Fail-first: DL_SRC=C:/tmp/steam_visuals_1129/datalab/start.js runs this file
//   against the tool as it was before the pass.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const SRC = process.env.DL_SRC || 'stem_lab/stem_tool_datalab.js';
const source = fs.readFileSync(path.resolve(process.cwd(), SRC), 'utf8');
const T = (k, fb) => fb;

function internals() {
  const anchor = "  window.StemLab.registerTool('dataLab', {";
  const expose = '  window.__dlInt = function () { function f(n) { try { return eval(n); } catch (e) { return null; } } return { buildCatalog: f("buildCatalog"), engine: f("_getDataLabPureEngine")(), scatter: f("_dlScatterGeometry"), dist: f("_dlDistGeometry"), unmap: f("_dlUnmap"), picture: f("_dlInvestigationPicture"), facts: f("_dlPictureFacts"), peng: f("_dlParsePenguinsNumeric"), stats: f("_dlComputeSummaryStats") }; };\n';
  const inst = source.replace(anchor, () => expose + anchor);
  expect(inst).not.toBe(source);
  const win = { location: { hostname: 'example.test', pathname: '/', href: 'https://example.test/', origin: 'https://example.test' }, StemLab: { registerTool() {} } };
  win.window = win;
  vm.runInNewContext(inst, { window: win, URL, console: { log() {} } });
  return win.__dlInt();
}

// The pop-up's own functions (data_lab/data_lab.html), cut out by name.
function popupFns() {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'data_lab/data_lab.html'), 'utf8');
  const names = ['ranks', 'spearman', 'trendDirection', 'attrIndex', 'column', 'evaluateTrend', 'evaluateMax', 'numericPairs', 'median', 'evaluateGroup', 'groupLabels', 'finiteColumn', 'meanOf', 'attrLabel', 'evaluateMode', 'modeFact', 'revealFacts'];
  const parts = names.map((n) => {
    const start = html.indexOf('  function ' + n + '(');
    expect(start, 'pop-up function ' + n).toBeGreaterThan(-1);
    let i = html.indexOf('{', start), depth = 0;
    for (; i < html.length; i += 1) {
      if (html[i] === '{') depth += 1;
      else if (html[i] === '}') { depth -= 1; if (depth === 0) break; }
    }
    return html.slice(start, i + 1);
  });
  const ctx = {};
  vm.runInNewContext(parts.join('\n') + '\nthis.fns = { ' + names.map((n) => n + ': ' + n).join(', ') + ' };', ctx);
  return ctx.fns;
}

let I;
let P;
let catalog;
beforeAll(() => { I = internals(); P = popupFns(); catalog = I.buildCatalog(T, null); });
const close = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(b));

describe('workbench pictures read the same numbers as the bars and table', () => {
  it('plots every penguin the tool computes with, and nothing else', () => {
    const s = I.engine.analyzeSensitivity({ datasetId: 'penguins' });
    const rows = I.peng();
    expect(Array.isArray(s.points)).toBe(true);
    expect(s.points.length).toBe(rows.length);
    expect(s.points.length).toBe(342);
    s.points.forEach((p, i) => { expect(p.x).toBe(rows[i].billLength); expect(p.y).toBe(rows[i].billDepth); expect(p.group).toBe(rows[i].species); expect(p.test).toBe(false); });
    expect(s.metricValues).toEqual(rows.map((r) => r.mass));
    // Same 342 rows as the starter catalog (blank rows are the two unmeasured penguins).
    const ds = catalog.find((d) => d.id === 'penguins');
    const measured = ds.rows.filter((r) => typeof r[2] === 'number' && typeof r[3] === 'number');
    expect(measured.map((r) => [r[2], r[3]])).toEqual(rows.map((r) => [r.billLength, r.billDepth]));
  });

  it('places each point where its numbers say, and draws each line with the slope the table reports', () => {
    ['penguins', 'olympic100'].forEach((id) => {
      [false, true].forEach((split) => {
        const s = I.engine.analyzeSensitivity({ datasetId: id, disaggregate: split, injectOutlier: split });
        const lines = [Object.assign({ group: 'all', slope: s.pooled.slopePerUnit }, s.pooled.line)].concat(split ? s.subgroups.map((g) => Object.assign({ group: g.label, slope: g.slopePerUnit }, g.line)) : []);
        const g = I.scatter({ w: 600, points: s.points, lines });
        expect(g.pts.length).toBe(s.points.length);
        g.pts.forEach((p, i) => {
          expect(close(I.unmap(g.xAxis, p.cx, g.x0, g.x1), s.points[i].x, 1e-3)).toBe(true);
          expect(close(I.unmap(g.yAxis, p.cy, g.y0, g.y1), s.points[i].y, 1e-3)).toBe(true);
          expect(p.cx).toBeGreaterThanOrEqual(g.x0 - 0.01); expect(p.cx).toBeLessThanOrEqual(g.x1 + 0.01);
          expect(p.cy).toBeLessThanOrEqual(g.y0 + 0.01); expect(p.cy).toBeGreaterThanOrEqual(g.y1 - 0.01);
        });
        g.lines.forEach((l, k) => {
          const x1 = I.unmap(g.xAxis, l.ax, g.x0, g.x1), x2 = I.unmap(g.xAxis, l.bx, g.x0, g.x1);
          const y1 = I.unmap(g.yAxis, l.ay, g.y0, g.y1), y2 = I.unmap(g.yAxis, l.by, g.y0, g.y1);
          expect(close((y2 - y1) / (x2 - x1), lines[k].slope, 2e-3)).toBe(true);
          // The line passes through the means of its own cases.
          const yAtMean = y1 + lines[k].slope * (lines[k].meanX - x1);
          expect(close(yAtMean, lines[k].meanY, 1e-3)).toBe(true);
        });
      });
    });
  });

  it('line anchors are the means and x range of the same cases r is computed from', () => {
    const s = I.engine.analyzeSensitivity({ datasetId: 'penguins', disaggregate: true });
    s.subgroups.forEach((g) => {
      const pts = s.points.filter((p) => p.group === g.label);
      expect(pts.length).toBe(g.n);
      expect(close(g.line.meanX, pts.reduce((a, p) => a + p.x, 0) / pts.length)).toBe(true);
      expect(close(g.line.meanY, pts.reduce((a, p) => a + p.y, 0) / pts.length)).toBe(true);
      expect(g.line.minX).toBe(Math.min(...pts.map((p) => p.x)));
      expect(g.line.maxX).toBe(Math.max(...pts.map((p) => p.x)));
      expect(g.pearsonR).toBeGreaterThan(0); // the reversal the picture shows
    });
    expect(s.pooled.pearsonR).toBeLessThan(0);
  });

  it('the made-up test point is the only marked point, and it moves with the scale', () => {
    const off = I.engine.analyzeSensitivity({ datasetId: 'olympic100' });
    expect(off.points.some((p) => p.test)).toBe(false);
    [0.5, 1, 3].forEach((scale) => {
      const on = I.engine.analyzeSensitivity({ datasetId: 'olympic100', injectOutlier: true, outlierScale: scale });
      const tests = on.points.filter((p) => p.test);
      expect(tests.length).toBe(1);
      expect(tests[0].y).toBe(Math.round((10 + 6.5 * scale) * 100) / 100);
      expect(on.metricValues[on.metricValues.length - 1]).toBe(tests[0].y);
    });
  });

  it('number-line marks sit exactly at the summary stats the bars print', () => {
    [['penguins', false], ['penguins', true], ['olympic100', false], ['olympic100', true]].forEach(([id, out]) => {
      const s = I.engine.analyzeSensitivity({ datasetId: id, injectOutlier: out });
      const st = s.active;
      const g = I.dist({ w: 520, values: s.metricValues, stats: st, sdBar: true, testIndex: out ? s.metricValues.length - 1 : -1 });
      const back = (px) => I.unmap(g.axis, px, g.x0, g.x1);
      expect(close(back(g.marks.mean), st.mean, 1e-3)).toBe(true);
      expect(close(back(g.marks.median), st.median, 1e-3)).toBe(true);
      expect(close(back(g.marks.q1), st.q1, 1e-3)).toBe(true);
      expect(close(back(g.marks.q3), st.q3, 1e-3)).toBe(true);
      expect(close(back(g.marks.sdLo), st.mean - st.sd, 1e-3)).toBe(true);
      expect(close(back(g.marks.sdHi), st.mean + st.sd, 1e-3)).toBe(true);
      // Every value is counted once, in the bin that holds it.
      expect(g.counts.reduce((a, b) => a + b, 0)).toBe(s.metricValues.length);
      expect(g.tests.length).toBe(out ? 1 : 0);
      expect(I.stats(s.metricValues)).toEqual(st);
    });
  });
});

describe('a finished investigation shows the facts the pop-up reveals, computed the same way', () => {
  const all = () => catalog.flatMap((ds) => ds.investigations.map((inv) => ({ ds, inv })));

  it('draws a picture for every starter investigation that has data', () => {
    const missing = all().filter(({ ds, inv }) => ds.rows.length && !I.picture(ds, inv)).map(({ inv }) => inv.id);
    expect(missing).toEqual([]);
    // The class survey has no rows in this file (the class collects them in CODAP): no picture.
    const survey = catalog.find((d) => d.id === 'classSurvey');
    survey.investigations.forEach((inv) => expect(I.picture(survey, inv)).toBeNull());
  });

  it('every plotted value is a value from the dataset row it came from', () => {
    all().forEach(({ ds, inv }) => {
      const pic = I.picture(ds, inv);
      if (!pic) return;
      const ix = ds.attributes.findIndex((a) => a.key === inv.graph.x);
      const iy = inv.graph.y ? ds.attributes.findIndex((a) => a.key === inv.graph.y) : -1;
      if (pic.type === 'scatter') {
        expect(pic.points.length).toBe(P.numericPairs(ds, inv.graph.x, inv.graph.y).length);
        pic.points.forEach((p) => { expect(p.x).toBe(ds.rows[p.row][ix]); expect(p.y).toBe(ds.rows[p.row][iy]); });
      } else if (pic.type === 'dist') {
        expect(pic.values).toEqual(P.finiteColumn(ds, inv.graph.x));
      } else if (pic.type === 'groups') {
        const total = pic.groups.reduce((a, g) => a + g.n, 0);
        expect(total).toBe(ds.rows.filter((r) => r[ix] !== '' && typeof r[iy] === 'number').length);
      }
    });
  });

  it('trend: the same Spearman rank correlation the pop-up reveals (to the two decimals both show)', () => {
    all().filter(({ inv }) => inv.kind === 'trend').forEach(({ ds, inv }) => {
      const pic = I.picture(ds, inv);
      const popup = P.evaluateTrend(ds, inv).rho;
      expect(pic.rho == null).toBe(popup == null);
      expect(Number(pic.rho).toFixed(2)).toBe(popup.toFixed(2));
    });
  });

  it('free questions: rates, centers, near-the-mean counts, extremes and group trends match the pop-up facts', () => {
    let checked = 0;
    all().filter(({ inv }) => Array.isArray(inv.facts) && inv.facts.length).forEach(({ ds, inv }) => {
      if (!ds.rows.length) return;
      const pic = I.picture(ds, inv);
      const facts = P.revealFacts(ds, inv);
      const rates = facts.filter((f) => f.key === 'fact_rate');
      rates.forEach((f, k) => { expect(pic.segments[k].rate).toBe(f.map.rate); expect(String(pic.segments[k].x1)).toBe(f.map.from); expect(String(pic.segments[k].x2)).toBe(f.map.to); checked += 1; });
      const center = facts.find((f) => f.key === 'fact_center');
      if (center) { expect(pic.center.median).toBe(center.map.median); expect(close(pic.center.mean, center.map.mean, 1e-12)).toBe(true); checked += 1; }
      const near = facts.find((f) => f.key === 'fact_near_mean');
      if (near) { expect(pic.near.count).toBe(near.map.n); expect(pic.n).toBe(near.map.total); checked += 1; }
      const ext = facts.find((f) => f.key === 'fact_extremes');
      if (ext) { expect(pic.extremes.maxLabel).toBe(ext.map.maxLabel); expect(pic.extremes.max).toBe(ext.map.max); expect(pic.extremes.minLabel).toBe(ext.map.minLabel); expect(pic.extremes.min).toBe(ext.map.min); checked += 1; }
      const all1 = facts.find((f) => f.key === 'fact_all_rho');
      if (all1) {
        expect(pic.rho.toFixed(2)).toBe(all1.map.rho.toFixed(2));
        facts.filter((f) => f.key === 'fact_group_rho').forEach((f) => {
          const mine = pic.rhoByGroup.find((g) => g.group === f.map.group);
          expect(mine.rho.toFixed(2)).toBe(f.map.rho.toFixed(2));
        });
        checked += 1;
      }
    });
    expect(checked).toBeGreaterThanOrEqual(8);
  });

  it('max and group questions: the labelled case and the medians match the pop-up', () => {
    all().filter(({ inv }) => inv.kind === 'max').forEach(({ ds, inv }) => {
      const pic = I.picture(ds, inv);
      const top = P.evaluateMax(ds, inv);
      expect(pic.max.label).toBe(top.label);
      expect(pic.max.value).toBe(top.value);
    });
    all().filter(({ inv }) => inv.kind === 'group').forEach(({ ds, inv }) => {
      const pic = I.picture(ds, inv);
      const g = P.evaluateGroup(ds, inv);
      g.groups.forEach((row) => { const mine = pic.groups.find((x) => x.label === row.label); expect(mine.median).toBe(row.median); expect(mine.n).toBe(row.n); });
    });
  });

  it('log axes only where the values span 100 times or more, and the words say so', () => {
    const planets = catalog.find((d) => d.id === 'planets');
    const kepler = I.picture(planets, planets.investigations.find((i) => i.id === 'planets_kepler'));
    expect(kepler.yLog).toBe(true); // 88 to 59,800 Earth days
    expect(kepler.xLog).toBe(false); // 57.9 to 4,515 million km is under 100 times
    expect(I.facts(kepler, T, 'g912').join(' ')).toContain('log-scale');
    const gravity = I.picture(planets, planets.investigations.find((i) => i.id === 'planets_gravity'));
    expect(gravity.xLog || gravity.yLog).toBe(false);
  });
});

// ── Rendered behavior ──────────────────────────────────────────────────────
describe('rendered', () => {
  let root = null;
  let xp = [];
  beforeEach(() => {
    resetStemLab();
    loadTool(SRC, 'dataLab');
    document.body.innerHTML = '<div id="root"></div>';
    xp = [];
  });
  afterEach(async () => {
    if (root) await React.act(() => root.unmount());
    root = null;
    if (window.StemLab.dataLab && window.StemLab.dataLab._reset) window.StemLab.dataLab._reset();
  });
  async function mount(seed, extra) {
    const out = { latest: null };
    function App() {
      const [state, setState] = React.useState(seed || {});
      out.latest = state;
      return window.StemLab._registry.dataLab.render(makeCtx(Object.assign({ toolData: state, setToolData: setState, announceToSR() {}, awardXP: (...a) => xp.push(a), setStemLabTool() {}, gradeBand: 'g68' }, extra || {})));
    }
    root = ReactDOMClient.createRoot(document.getElementById('root'));
    await React.act(async () => root.render(React.createElement(App)));
    return out;
  }
  const click = async (el) => { await React.act(async () => { el.click(); }); };
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  it('workbench: pooled picture first; species shapes and lines only when split; no XP for looking', async () => {
    const out = await mount({});
    const before = JSON.stringify(out.latest);
    await click($('[data-datalab-workbench-toggle]'));
    const svg = $('[data-dl-svg="sens-scatter"]');
    expect(svg).not.toBeNull();
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toContain('r = -0.235');
    expect(Number($('[data-dl-points]').getAttribute('data-dl-points'))).toBe(342);
    expect($$('[data-dl-line]').length).toBe(1);
    expect($$('[data-dl-points] path').length).toBe(0); // every point a circle: no species shapes yet
    // Before the forecast is locked, splitting must not show up in the picture (it would answer the forecast).
    await click($('[data-wb-disagg-toggle]'));
    expect($$('[data-dl-line]').length).toBe(1);
    expect($$('[data-dl-points] path').length).toBe(0);
    expect($('[data-dl-pic-held]')).not.toBeNull();
    expect($('[data-dl-legend]').textContent).not.toContain('Adelie');
    await click($('[data-wb-outlier-toggle]'));
    expect($('[data-dl-test]')).toBeNull();
    expect(xp).toEqual([]);
    expect(JSON.stringify(out.latest)).toBe(before);
    // Lock a forecast: now the picture shows the split and the test point.
    await click($('input[name="datalab-wb-forecast-penguins"]'));
    await click($('[data-wb-forecast-submit]'));
    expect($('[data-dl-pic-held]')).toBeNull();
    expect($$('[data-dl-line]').length).toBe(4);
    expect($('[data-dl-legend]').textContent).toContain('Adelie: slopes up');
    expect($$('[data-dl-points] path').length).toBeGreaterThan(0); // Chinstrap triangles
    expect($$('[data-dl-points] rect').length).toBeGreaterThan(0); // Gentoo squares
    expect($$('[data-dl-test]').length).toBe(2); // scatter + number line
    expect($('[data-wb-outlier-scale]')).not.toBeNull();
  });

  it('workbench: the number-line marks agree with the bar values', async () => {
    await mount({});
    await click($('[data-datalab-workbench-toggle]'));
    const fig = $('[data-dl-fig="sens-dist"] svg');
    const label = fig.getAttribute('aria-label');
    expect(label).toContain('Median 4050');
    expect(label).toContain('Mean 4201.754');
    expect(document.body.textContent).toContain('4201.754 (+0%)');
  });

  it('launcher: no picture before a claim is finished, even after the graph was checked', async () => {
    await mount({ _dataLab: { opened: true, graphsMade: ['penguins_mass', 'planets_gravity'] } });
    expect($$('[data-datalab-recap]').length).toBe(0);
    expect($$('[data-datalab-launcher] svg').length).toBe(0);
  });

  it('launcher: a finished step offers its data; opening it draws the investigation graph with the revealed facts', async () => {
    await mount({ _dataLab: { opened: true, completedInvestigations: ['penguins_mass'] } });
    const hero = $('[data-datalab-hero]');
    expect(hero.getAttribute('data-datalab-hero')).toBe('planets_gravity');
    const btn = hero.querySelector('[data-recap-toggle="penguins_mass"]');
    expect(btn).not.toBeNull();
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(hero.querySelector('svg')).toBeNull(); // nothing drawn until asked
    // Start stays the first control after Back.
    expect([...$('[data-datalab-launcher]').querySelectorAll('button')][1]).toBe(hero.querySelector('[data-path-hero]'));
    await click(btn);
    const svg = hero.querySelector('[data-dl-svg="recap-scatter"]');
    expect(svg.getAttribute('aria-label')).toContain('342 points');
    expect(hero.textContent).toContain('ρ = 0.84');
    await click([...hero.querySelectorAll('button')].find((b) => /as a table/.test(b.textContent)));
    expect(hero.querySelectorAll('tbody tr').length).toBe(342);
  });

  it('launcher: a teacher who hid the comparison hides the picture for that dataset', async () => {
    await mount({ _dataLab: { opened: true, completedInvestigations: ['penguins_mass', 'planets_gravity'], assignment: { datasetId: 'penguins', investigationId: 'penguins_flippers', allowReveal: false } } });
    expect($$('[data-datalab-recap="penguins_mass"]').length).toBe(0);
    await click([...document.querySelectorAll('summary')].find((s) => /Every step on your path/.test(s.textContent)));
    expect($$('[data-datalab-recap="planets_gravity"]').length).toBeGreaterThan(0);
  });

  it('hostile saved state still renders, and unknown ids draw nothing', async () => {
    const hostile = { _dataLab: { opened: 'yes', completedInvestigations: ['__proto__', 'constructor', 42, null, 'x'.repeat(5000), 'no_such_id'], graphsMade: { length: 3 }, workbenchOpen: 'true', assignment: { datasetId: { toString: null }, allowReveal: 'no' }, survey: { question: 7, columns: 'x' } } };
    await mount(hostile);
    expect($('[data-datalab-launcher]')).not.toBeNull();
    expect($$('[data-datalab-recap]').length).toBe(0);
    await click($('[data-datalab-workbench-toggle]'));
    expect($('[data-dl-svg="sens-scatter"]')).not.toBeNull();
  });
});
