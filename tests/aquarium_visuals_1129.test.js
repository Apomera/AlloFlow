// Aquarium visuals pass (2026-11-30): every new picture is drawn from the same model values as the readout beside it.
// - Living Tank: nitrogen beakers = the chemistry cards; arrow numbers = the last tick's stored exchange flows.
// - Water Lab: the same beakers from the sliders, and the oxygen-holding curve from estimateOxygenSaturationMgL.
// - Ocean Ecology: population as % of each species' own K (the old stacked bars used one 1000 scale for all three),
//   and "where the fish went" from the SAME one-year step that advanceOceanYears now calls.
// - Designer: tank, fish and plants at one inch scale (the old box was 600 x 300 for every tank size).
// - Marine Science: the five zones drawn to depth scale.
// Fail-first: AQUARIUM_VIS_SRC=C:/tmp/steam_visuals_1129/aquarium/start.js runs this file against the copy saved
// before the pass (the helpers and figures do not exist there).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, newStore, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const SRC = process.env.AQUARIUM_VIS_SRC || 'stem_lab/stem_tool_aquarium.js';
const mounted = [];
afterEach(() => { for (const { root, host } of mounted.splice(0)) { act(() => root.unmount()); host.remove(); } vi.restoreAllMocks(); });

function api() {
  resetStemLab();
  loadTool(SRC, 'aquarium');
  return { vis: window.AquariumVisuals1129, core: window.AquariumEcosystemCore };
}

async function mount(patch = {}) {
  resetStemLab();
  const tool = loadTool(SRC, 'aquarium'), store = newStore();
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host); mounted.push({ root, host });
  const awardXP = vi.fn(); let latest, update;
  function Host() {
    const [data, setData] = React.useState({ _aquarium: {
      mode: 'ocean', selectedTank: 'freshwater', tutorialDismissed: true, soundEnabled: false, simRunning: false,
      fishIdentityVersion: 3, tankFish: [], fishInstanceIds: [], nextFishInstanceId: 1, tankPlants: [], habitatLayout: [],
      waterChem: { temp: 76, pH: 7, ammonia: 0, nitrite: 0, nitrate: 10, salinity: 0, dissolvedO2: 7, co2: 3 },
      lightsOn: true, equipment: { filter: 0, heater: 0, light: 0, airPump: 0 }, equipmentCondition: {}, equipmentFaults: {}, coins: 42,
      ...patch
    } });
    latest = data._aquarium; update = values => setData(old => ({ ...old, _aquarium: { ...old._aquarium, ...values } }));
    return tool.render(makeCtx({ toolData: data, setToolData: setData, awardXP }, store));
  }
  await act(async () => root.render(React.createElement(Host)));
  return { host, state: () => latest, awardXP, update: async values => act(async () => update(values)) };
}
const click = async (el) => act(async () => { el.click(); });
const OCEAN_SPECIES = [{ id: 'sardines', r: 0.4, K: 1000, value: 1 }, { id: 'tuna', r: 0.15, K: 400, value: 8 }, { id: 'sharks', r: 0.05, K: 100, value: 3 }];

// The one-year rule exactly as start.js wrote it inside advanceOceanYears (independent copy for the equivalence check).
function referenceYear(pop, s) {
  const newPop = Object.assign({}, pop);
  const rate = typeof s.harvestRate === 'number' && isFinite(s.harvestRate) ? s.harvestRate : 20;
  const protectedPercent = typeof s.mpaPercent === 'number' && isFinite(s.mpaPercent) ? s.mpaPercent : 10;
  const harvestFactor = s.isOpenSeason !== false ? rate / 100 : 0, mpaFactor = 1 - protectedPercent / 100;
  const size = s.meshSize || 'medium', bycatchMult = size === 'small' ? 0.15 : size === 'medium' ? 0.05 : 0.02;
  let revenue = 0;
  OCEAN_SPECIES.forEach((sp) => {
    const N = newPop[sp.id], growth = sp.r * N * (1 - N / sp.K);
    let predation = 0;
    if (sp.id === 'sardines') predation = 0.003 * N * newPop.tuna;
    if (sp.id === 'tuna') predation = 0.004 * N * newPop.sharks;
    const harvest = sp.id !== 'sharks' ? harvestFactor * mpaFactor * N * 0.1 : harvestFactor * mpaFactor * N * 0.03;
    const bycatch = sp.id === 'sharks' ? harvest * bycatchMult * 3 : 0;
    revenue += harvest * sp.value;
    newPop[sp.id] = Math.max(0, Math.round(N + growth - predation - harvest - bycatch));
  });
  return { pop: newPop, revenue, collapsed: newPop.sardines < 50 || newPop.tuna < 20 };
}
function rng(seed) { let x = seed >>> 0; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }

describe('nitrogen beakers and flows', () => {
  it('warning lines sit exactly where classifyWaterParameter stops calling a level ok', () => {
    const { vis, core } = api();
    const tank = { pH: 7, temp: 76 };
    for (const pool of vis.pools) {
      expect(core.classifyWaterParameter(pool.key, pool.warn - 1e-9, tank)).toBe('ok');
      expect(core.classifyWaterParameter(pool.key, pool.warn, tank)).not.toBe('ok');
    }
  });

  it('beaker fill is linear in the value, clamps at the top, and flags values above the scale', () => {
    const { vis } = api();
    const pool = vis.pools[0];
    expect(vis.beaker(0, pool, 40, 84).fillH).toBe(0);
    expect(vis.beaker(1, pool, 40, 84).fillH).toBeCloseTo(84 / 4, 9);
    expect(vis.beaker(4, pool, 40, 84).fillH).toBeCloseTo(84, 9);
    expect(vis.beaker(5, pool, 40, 84)).toMatchObject({ fillH: 84, over: true });
    expect(vis.beaker('x', pool, 40, 84).fillH).toBe(0);
    expect(vis.beaker(0, pool, 40, 84).warnY).toBeCloseTo(40 + 84 * (1 - 0.25 / 4), 9);
  });

  it('flows read the stored exchange fields; widths rank by size; no snapshot means no flow numbers', () => {
    const { vis } = api();
    expect(vis.nitrogenFlows(null)).toBeNull();
    const f = vis.nitrogenFlows({ fish: { ammoniaProduced: 0.12 }, plants: { decompositionAmmonia: 0.03, nitrateConsumed: 0.065 }, bacteria: { ammoniaToNitrite: 0.1, nitriteToNitrate: 0.05 } });
    expect(f.flows).toEqual({ added: 0.15, toNitrite: 0.1, toNitrate: 0.05, plantUptake: 0.065 });
    expect(f.widths.added).toBe(10);
    expect(f.widths.toNitrite).toBeGreaterThan(f.widths.plantUptake);
    expect(f.widths.plantUptake).toBeGreaterThan(f.widths.toNitrate);
    expect(vis.nitrogenFlows({ fish: {}, plants: {}, bacteria: {} }).widths).toEqual({ added: 0, toNitrite: 0, toNitrate: 0, plantUptake: 0 });
  });

  it('Living Tank: beaker readouts match the chemistry cards and arrow numbers match the stored snapshot', async () => {
    const exchange = { fish: { ammoniaProduced: 0.12 }, plants: { decompositionAmmonia: 0, nitrateConsumed: 0.065 }, bacteria: { ammoniaToNitrite: 0.118, nitriteToNitrate: 0.111 } };
    const t = await mount({ mode: 'tank', aquariumWorkspacePanel: 'observe', waterChem: { temp: 76, pH: 7, ammonia: 0.31, nitrite: 1.234, nitrate: 12.34, salinity: 0, dissolvedO2: 7, co2: 3 }, lastEcosystemExchange: exchange });
    const fig = t.host.querySelector('[data-aq-fig="nitrogen-tank"]');
    expect(fig).toBeTruthy();
    const text = fig.textContent;
    for (const s of ['0.31 ppm', '1.23 ppm', '12.3 ppm', '0.118', '0.111', '+0.120', '\u22120.065']) expect(text).toContain(s);
    // Same strings as the cards beside it.
    expect(t.host.querySelector('[data-aquarium-chem-toggle="ammonia"]').textContent).toContain('0.31 ppm');
    expect(t.host.querySelector('[data-aquarium-chem-toggle="nitrate"]').textContent).toContain('12.3 ppm');
    const fill = fig.querySelector('[data-aqv-fill="nitrite"]');
    expect(Number(fill.getAttribute('height'))).toBeCloseTo(84 * 1.234 / 4, 6);
    expect(fig.querySelector('svg').getAttribute('aria-label')).toContain('0.118 ppm ammonia into nitrite');
    expect(fig.querySelectorAll('.aqv-dot').length).toBe(8);
    await t.update({ aquariumVisualPaused: true });
    expect(t.host.querySelectorAll('[data-aq-fig="nitrogen-tank"] .aqv-dot').length).toBe(0);
    await t.update({ lastEcosystemExchange: null, aquariumVisualPaused: false });
    const waiting = t.host.querySelector('[data-aq-fig="nitrogen-tank"]');
    expect(waiting.querySelectorAll('.aqv-dot').length).toBe(0);
    expect(waiting.textContent).toContain('Run the tank for one hour');
    expect(t.awardXP).not.toHaveBeenCalled();
  });

  it('the motion CSS hides moving dots and the reveal cover under prefers-reduced-motion', async () => {
    const t = await mount({ mode: 'waterlab' });
    const css = t.host.querySelector('[data-aq-fig] style').textContent;
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)\{\.aqv-dot,\.aqv-cover\{display:none!important\}\}/);
  });
});

describe('Water Lab pictures', () => {
  it('beakers use the slider scales and the stage the chips report', async () => {
    const { vis } = api();
    const t = await mount({ mode: 'waterlab', waterParams: { pH: 7, ammonia: 0, nitrite: 3.5, nitrate: 20, KH: 6, GH: 8, TDS: 250, temp: 78, DO: 8, CO2: 3 } });
    for (const pool of vis.pools) expect(Number(t.host.querySelector('[data-aquarium-water-param="' + pool.key + '"]').getAttribute('max'))).toBe(pool.max);
    const fig = t.host.querySelector('[data-aq-fig="nitrogen-lab"]');
    expect(fig.textContent).toContain('3.50 ppm');
    expect(fig.textContent).toContain('20.0 ppm');
    // Stage 2 (nitrite spike): the highlight sits on the nitrite column, the chip says NO2 spike.
    const hl = fig.querySelector('rect[stroke="#6d28d9"]');
    expect(Number(hl.getAttribute('x')) + 43).toBe(180);
    expect(t.awardXP).not.toHaveBeenCalled();
  });

  it('oxygen curve is the tool model; the readout agrees with the plotted point', async () => {
    const { vis, core } = api();
    const g = vis.oxygenGeometry(78, 8, { tMin: 60, tMax: 86, dMax: 12 });
    for (const p of g.points) expect(p.sat).toBe(core.estimateOxygenSaturationMgL(p.t, 0));
    expect(g.points[0].t).toBe(60); expect(g.points[g.points.length - 1].t).toBe(86);
    expect(g.sat).toBe(core.estimateOxygenSaturationMgL(78, 0));
    expect(g.percent).toBe(Math.round(8 / g.sat * 100));
    expect(g.px).toBeCloseTo(46 + (78 - 60) / 26 * 280, 9);
    expect(g.py).toBeCloseTo(168 - 8 / 12 * 152, 9);
    // Supersaturated reading: above the curve on the drawing AND in the words.
    const hot = vis.oxygenGeometry(86, 12, {});
    expect(hot.above).toBe(true);
    expect(hot.py).toBeLessThan(hot.yOf(hot.sat));
    const t = await mount({ mode: 'waterlab', waterParams: { pH: 7, ammonia: 0, nitrite: 0, nitrate: 10, KH: 6, GH: 8, TDS: 250, temp: 86, DO: 12, CO2: 3 } });
    const text = t.host.querySelector('[data-aq-fig="oxygen"]').textContent;
    expect(text).toContain('At 86.0 °F the model says water can hold about ' + core.estimateOxygenSaturationMgL(86, 0).toFixed(1) + ' mg/L');
    expect(text).toContain('Your 12.0 mg/L is above that line');
  });
});

describe('Ocean Ecology pictures', () => {
  it('the shared one-year step reproduces the original rule for many settings', () => {
    const { vis } = api();
    const r = rng(7);
    for (let i = 0; i < 400; i++) {
      const pop = { sardines: Math.round(r() * 1100), tuna: Math.round(r() * 450), sharks: Math.round(r() * 120) };
      const s = { harvestRate: Math.round(r() * 100), mpaPercent: Math.round(r() * 80), meshSize: ['small', 'medium', 'large'][i % 3], isOpenSeason: r() > 0.2 };
      const mine = vis.oceanYearStep(pop, s, OCEAN_SPECIES), ref = referenceYear(pop, s);
      expect(mine.pop).toEqual(ref.pop);
      expect(mine.revenue).toBeCloseTo(ref.revenue, 9);
      expect(mine.collapsed).toBe(ref.collapsed);
    }
  });

  it('budget parts are whole fish, keep their signs, and add up to the population change', () => {
    const { vis } = api();
    const r = rng(11);
    let inexact = 0;
    for (let i = 0; i < 600; i++) {
      const pop = { sardines: Math.round(r() * 1300), tuna: Math.round(r() * 500), sharks: Math.round(r() * 130) };
      const s = { harvestRate: Math.round(r() * 100), mpaPercent: Math.round(r() * 80), meshSize: ['small', 'medium', 'large'][i % 3] };
      const step = vis.oceanYearStep(pop, s, OCEAN_SPECIES);
      for (const sp of OCEAN_SPECIES) {
        const b = vis.oceanBudgetParts(step.flows[sp.id]), p = b.parts;
        expect(p.born).toBeGreaterThanOrEqual(0);
        for (const k of ['crowding', 'eaten', 'caught', 'bycatch']) expect(p[k]).toBeLessThanOrEqual(0);
        for (const k of Object.keys(p)) expect(Number.isInteger(p[k])).toBe(true);
        expect(b.net).toBe(step.pop[sp.id] - pop[sp.id]);
        if (b.exact) expect(p.born + p.crowding + p.eaten + p.caught + p.bycatch).toBe(b.net);
        else { inexact++; expect(step.pop[sp.id]).toBe(0); }
      }
    }
    // Only populations the model floors at 0 may miss (the picture then says so); the sweep must test some.
    expect(inexact).toBeGreaterThan(0);
  });

  it('advancing stores the year flows; the trend shows each species as the same % of K as the cards', async () => {
    const t = await mount();
    await click(t.host.querySelector('[data-aquarium-ocean-advance="5"]'));
    const st = t.state();
    expect(st.oceanLastFlows.year).toBe(5);
    expect(st.oceanLastFlows.flows.sardines.after).toBe(st.oceanPop.sardines);
    const trend = t.host.querySelector('[data-aq-fig="ocean-trend"]');
    const last = st.oceanHistory[st.oceanHistory.length - 1];
    expect(trend.querySelector('[title="Yr 5 — Sardines: ' + last.sardines + '"]')).toBeTruthy();
    expect(trend.querySelector('svg').getAttribute('aria-label')).toContain('Sardines ' + Math.round(st.oceanPop.sardines / 1000 * 100) + '%');
    expect(trend.querySelector('svg').getAttribute('aria-label')).toContain('Tuna ' + Math.round(st.oceanPop.tuna / 400 * 100) + '%');
    const budget = t.host.querySelector('[data-aq-fig="ocean-budget"]');
    expect(budget.querySelector('[data-aqv-budget="tuna"]').textContent).toContain(st.oceanLastFlows.flows.tuna.before + ' \u2192 ' + st.oceanPop.tuna);
    await click(t.host.querySelector('[aria-label="Reset ocean simulation"]'));
    expect(t.state().oceanLastFlows).toBeNull();
    expect(t.host.querySelector('[data-aq-fig="ocean-budget"]').textContent).toContain('Advance one year');
    expect(t.host.querySelector('[data-aq-fig="ocean-trend"]')).toBeNull();
  });

  it('equal fractions of K draw at equal heights (the old bars put 50% sharks at 1/20 of 50% sardines)', () => {
    const { vis } = api();
    const g = vis.oceanTrend([{ year: 1, sardines: 500, tuna: 200, sharks: 50 }, { year: 2, sardines: 1000, tuna: 400, sharks: 100 }], [{ id: 'sardines', name: 'Sardines', K: 1000 }, { id: 'tuna', name: 'Tuna', K: 400 }, { id: 'sharks', name: 'Sharks', K: 100 }]);
    const ys = g.series.map((s) => s.points.map((p) => p.y));
    expect(ys[0]).toEqual(ys[1]); expect(ys[1]).toEqual(ys[2]);
    expect(g.series[2].points[1].y).toBeCloseTo(g.yOf(100), 9);
    expect(vis.collapse.sardines / 1000).toBe(vis.collapse.tuna / 400);
  });
});

describe('Designer tank at one scale', () => {
  it('different tank sizes draw at the same inches-to-units scale', () => {
    const { vis } = api();
    const small = vis.designerTank(16, 10), big = vis.designerTank(72, 25);
    expect(small.scale).toBe(big.scale);
    expect(small.w / big.w).toBeCloseTo(16 / 72, 9);
    expect(small.h / big.h).toBeCloseTo(10 / 25, 9);
    expect(big.x).toBeGreaterThanOrEqual(96 - 1e-9); expect(big.x + big.w).toBeLessThanOrEqual(594 + 1e-9);
    // Hostile saved sizes still fit the frame.
    const odd = vis.designerTank('wide', -5);
    expect(odd.widthIn).toBe(30); expect(odd.heightIn).toBe(8);
    const huge = vis.designerTank(200, 100);
    expect(huge.w).toBeLessThanOrEqual(498 + 1e-9); expect(huge.h).toBeLessThanOrEqual(180 + 1e-9);
  });

  it('fish are drawn at adult length inside their swim band', () => {
    const { vis } = api();
    const tank = vis.designerTank(36, 16);
    for (const zone of ['top', 'mid', 'bottom']) {
      for (let k = 0; k < 20; k++) {
        const b = vis.designerFishBox(tank, zone, 2, k), band = (tank.h - 8) / 3, i = ['top', 'mid', 'bottom'].indexOf(zone);
        expect(b.len).toBeCloseTo(2 * tank.scale, 9);
        expect(b.y).toBeGreaterThanOrEqual(tank.y + 4 + i * band - 1e-9);
        expect(b.y + b.ht).toBeLessThanOrEqual(tank.y + 4 + (i + 1) * band + 1e-9);
        expect(b.x).toBeGreaterThanOrEqual(tank.x);
        expect(b.x + b.len).toBeLessThanOrEqual(tank.x + tank.w + 1e-9);
      }
    }
  });

  it('the gauge reads the same capacity percent as the stats line', async () => {
    const t = await mount({ mode: 'designer', designerTankSize: 20, designerStock: [{ id: 'neon-tetra', qty: 8 }, { id: 'angelfish', qty: 2 }], designerPlants: [{ id: 'vallisneria', qty: 2 }] });
    const gauge = t.host.querySelector('[data-aqv-gauge]').getAttribute('data-aqv-gauge');
    const stats = t.host.querySelector('[data-aquarium-designer]').textContent;
    expect(stats).toContain('Capacity: ' + gauge + '%');
    expect(gauge).toBe(String(Math.round((8 * 1.5 + 2 * 6) / 20 * 100)));
    expect(t.host.querySelectorAll('[data-aqv-fish="neon-tetra"]').length).toBe(8);
    expect(t.host.querySelector('[data-aq-fig="designer-tank"] svg').getAttribute('aria-label')).toContain('24 by 16 inches, 20 gallons');
    expect(t.awardXP).not.toHaveBeenCalled();
  });
});

describe('Marine depth column', () => {
  it('parses zone depths and draws them to scale with readable, ordered labels', async () => {
    const { vis } = api();
    expect(vis.parseDepthRange('200-1000m')).toEqual({ top: 200, bottom: 1000 });
    expect(vis.parseDepthRange('6,000-11,000 m')).toEqual({ top: 6000, bottom: 11000 });
    expect(vis.parseDepthRange('deep')).toBeNull();
    const zones = [{ id: 'a', depth: '0-200m' }, { id: 'b', depth: '200-1000m' }, { id: 'c', depth: '1000-4000m' }, { id: 'd', depth: '4000-6000m' }, { id: 'e', depth: '6000-11000m' }];
    const L = vis.depthLayout(zones, { top: 14, bottom: 286, gap: 40 });
    const px = (L.bottom - L.top) / 11000;
    L.rows.forEach((r) => expect(r.y1 - r.y0).toBeCloseTo((r.range.bottom - r.range.top) * px, 9));
    for (let i = 1; i < L.rows.length; i++) expect(L.rows[i].labelY - L.rows[i - 1].labelY).toBeGreaterThanOrEqual(40 - 1e-9);
    expect(L.rows[L.rows.length - 1].labelY + 16).toBeLessThanOrEqual(296);
    const t = await mount({ mode: 'marine', selectedZone: 'twilight' });
    const fig = t.host.querySelector('[data-aq-fig="depth"]');
    expect(fig.textContent).toContain('only 1.8% of the 11,000 m column');
    expect(fig.querySelector('[data-aqv-zone="twilight"]').textContent).toContain('\u25C0');
    expect(t.awardXP).not.toHaveBeenCalled();
  });
});
