// Rocks & Minerals round 6 (2026-11-30): the drawn pictures share one style.
// RK_ART holds the palette, line weights and label style once; the redrawn
// pictures (journey change, plate map, carved stones, test results, field
// sketches, rock-cycle badges, balance) build their gradients from it. Values
// the pictures show still come from the data and the models.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

vi.setConfig({ testTimeout: 60000 });
const ROCKS_FILE = 'stem_lab/stem_tool_rocks.js';
const SRC = readFileSync(ROCKS_FILE, 'utf8');
const act = React.act;
const mounts = [];

function literal(marker) {
  const i = SRC.indexOf(marker);
  let j = SRC.indexOf('[', i), d = 0;
  for (let k = j; k < SRC.length; k++) {
    const c = SRC[k];
    if (c === "'" || c === '"') { const qq = c; k++; while (SRC[k] !== qq) { if (SRC[k] === '\\') k++; k++; } continue; }
    if (c === '[') d++; else if (c === ']') { d--; if (!d) return SRC.slice(j, k + 1); }
  }
  throw new Error('literal not found: ' + marker);
}
const t = (k, fb) => fb || k; // eslint-disable-line no-unused-vars
const MIN = eval(literal('const MINERALS = ['));
const byId = (pool, id) => pool.find((r) => r.id === id);

beforeEach(() => {
  resetStemLab();
  delete window.matchMedia;
  loadTool(ROCKS_FILE, 'rocks');
  global.IS_REACT_ACT_ENVIRONMENT = true;
});
afterEach(() => {
  mounts.splice(0).forEach(({ root, host }) => { act(() => root.unmount()); host.remove(); });
  global.IS_REACT_ACT_ENVIRONMENT = false;
});

function mount(rocks) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const store = { rocks: Object.assign({}, rocks) };
  let redraw;
  function Harness() {
    const [, setTick] = React.useState(0);
    redraw = () => setTick((x) => x + 1);
    return window.StemLab._registry.rocks.render(makeCtx({ toolData: store, awardXP() {}, announceToSR() {},
      setToolData(update) { Object.assign(store, typeof update === 'function' ? update(store) : update); redraw(); } }));
  }
  act(() => root.render(React.createElement(Harness)));
  const m = { host, root, store };
  mounts.push(m);
  return m;
}
const q = (m, sel) => m.host.querySelector(sel);
const click = (m, sel) => { const el = q(m, sel); expect(el, sel).toBeTruthy(); act(() => el.click()); };
const fnBody = (name) => { const i = indexOfOrThrow(SRC, 'function ' + name + '('); return SRC.slice(i, indexOfOrThrow(SRC, '\n  }\n', { from: i })); };

describe('one shared illustration style', () => {
  it('defines the palette, line weights and label style once', () => {
    expect(SRC.split('var RK_ART = {').length - 1).toBe(1);
    const A = window.RocksArt.style;
    expect(A.ink).toMatch(/^#[0-9a-f]{6}$/);
    expect(Object.keys(A.w)).toEqual(['bold', 'line', 'detail', 'hair']);
  });

  it('builds every redrawn picture from the shared recipes', () => {
    ['rkTaPic', 'rkJourneyFigure', 'rkJourneyPlaceMap', 'rkJobStoneSvg', 'rkFieldContextScene', 'rkCycleNodeArt', 'rkBalSvg'].forEach((name) => {
      expect(fnBody(name), name).toContain('rkArtDefs(');
    });
  });

  it('draws the rock-cycle families instead of showing emoji', () => {
    const m = mount({ mode: 'landscape' });
    const nodes = m.host.querySelectorAll('[data-rk-cyc-node]');
    expect(nodes.length).toBe(3);
    nodes.forEach((n) => {
      expect(n.querySelector('clipPath'), n.getAttribute('data-rk-cyc-node')).toBeTruthy();
      // The only text left in a node is its family name.
      const texts = [...n.querySelectorAll('text')].map((x) => x.textContent);
      expect(texts.length).toBe(1);
      texts.forEach((s) => expect(s).not.toMatch(/\p{Extended_Pictographic}/u));
    });
  });
});

describe('specimen outlines', () => {
  const lcg = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  it('rest on a flattened underside and stay inside the tile', () => {
    const { silhouettePts } = window.RocksArt;
    ['angular', 'blocky', 'rounded', 'tabular'].forEach((kind) => {
      for (let s = 1; s < 40; s++) {
        const S = 96, pts = silhouettePts(kind, S, lcg(s));
        const ry = kind === 'tabular' ? S * 0.27 : S * 0.39;
        const floor = S / 2 + ry * (kind === 'tabular' ? 0.86 : 0.78);
        pts.forEach(([x, y]) => {
          expect(x).toBeGreaterThanOrEqual(S * 0.04 - 1e-9); expect(x).toBeLessThanOrEqual(S * 0.96 + 1e-9);
          expect(y).toBeLessThanOrEqual(floor + 0.3 * S * 0.2);
        });
      }
    });
  });
  it('keeps straight edges for broken rock and curves for water-worn rock', () => {
    const { silhouettePts, silhouetteD } = window.RocksArt;
    expect(silhouetteD('angular', silhouettePts('angular', 60, lcg(3)))).toMatch(/^M[\d.,\sL]+Z$/);
    expect(silhouetteD('rounded', silhouettePts('rounded', 60, lcg(3)))).toMatch(/Q/);
  });
});

describe('test-result pictures keep the data', () => {
  it('paints the streak powder in each mineral\'s own streak colour', () => {
    const TA = window.RocksTellApart;
    const pairs = TA.pairs('minerals', MIN);
    const i = pairs.findIndex((p) => p.splits.indexOf('streak') !== -1);
    expect(i).toBeGreaterThan(-1);
    const m = mount({ mode: 'compare', tellApart: { kind: 'minerals', mi: i } });
    click(m, '[data-rk-ta-test="streak"]');
    click(m, '[data-rk-ta-run]');
    const pics = [...m.host.querySelectorAll('[data-rk-ta-pic^="streak:"]')];
    expect(pics.length).toBe(2);
    const powder = pics.map((p) => { const el = p.querySelector('path[stroke-width="6.5"]'); return el ? el.getAttribute('stroke') : 'plate'; });
    // The two results differ (the test splits them), so the two pictures differ.
    expect(powder[0]).not.toBe(powder[1]);
    pics.forEach((p) => expect(p.getAttribute('aria-hidden')).toBe('true'));
  });

  it('floats or sinks the stone by the water result', () => {
    const TA = window.RocksTellApart;
    const ROCKS = eval(literal('var RK_ROCKS = ['));
    const pairs = TA.pairs('rocks', ROCKS);
    const i = pairs.findIndex((p) => p.splits.indexOf('water') !== -1);
    expect(i).toBeGreaterThan(-1);
    const m = mount({ mode: 'compare', tellApart: { kind: 'rocks', ri: i } });
    click(m, '[data-rk-ta-test="water"]');
    click(m, '[data-rk-ta-run]');
    const kinds = [...m.host.querySelectorAll('[data-rk-ta-pic^="water:"]')].map((p) => p.getAttribute('data-rk-ta-pic')).sort();
    expect(kinds).toEqual(['water:float', 'water:sink']);
    const p = pairs[i];
    const want = [p.a, p.b].map((id) => TA.result('rocks', 'water', byId(ROCKS, id))).map((r) => 'water:' + r).sort();
    expect(kinds).toEqual(want);
  });
});

describe('carved stones and the plate map', () => {
  it('fades the lettering with the model\'s chemical score', () => {
    const J = window.RocksStoneJob;
    const r = J.run('city', 'limestone');
    const m = mount({ mode: 'weathHunt', stoneJob: { p: 'city', guess: 'limestone', ran: true } });
    r.all.forEach((x) => {
      const svg = q(m, '[data-rk-job-stone^="' + x.stone + ':' + x.fade.toFixed(2) + ':"]');
      expect(svg, x.stone).toBeTruthy();
      const op = Number(svg.querySelector('line').getAttribute('opacity'));
      expect(op).toBeCloseTo(1 - 0.85 * x.fade, 5);
    });
  });

  it('keeps map text at 17 units or more in its 480-wide picture (12 px at 390 px)', () => {
    const m = mount({ mode: 'journey', journey: { by: 'place', place: 'ridge' } });
    const map = q(m, '[data-rk-place-map]');
    expect(map.getAttribute('viewBox')).toBe('0 0 480 220');
    const sizes = [...map.querySelectorAll('text')].map((x) => Number(x.getAttribute('font-size')));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(17);
    expect(map.querySelectorAll('[data-rk-place-dot]').length).toBe(6);
  });
});
