// Companion Planting visuals pass (2026-11-30): the Three Sisters mode gets a working season.
// Before this pass nothing in the Sisters mode ever advanced a day: growthTime, day, the synergy meters, pests and
// weeds never changed, the 1x/2x/5x speed buttons did nothing, and harvest could not be reached. Now one model
// (companionSistersDay, built from numbers the tool already had) drives:
// - the season lab mound cross-section (Three Sisters bed vs. corn alone) and its readings table,
// - the season chart (one metric, both beds), the meters, the synergy bars, the canvas and the harvest report,
// - a forecast that is committed before the season runs (water after 30 days), checked against the model.
// Also fixed: care actions read a dry bed (0) as 60 and a dead bed (health 0) as 100; the garden canvas restarted its
// animation loop on every render; unreadable slate-200 synergy text; corn-alone readings came from a fixed curve.
// Fail-first: CP_VIS_SRC=C:/tmp/steam_visuals_1129/companionplanting/start.js runs this file against the copy saved
// before the pass.
import { describe, it, expect, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadTool, renderTool, resetStemLab, newStore, makeCtx, React } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.CP_VIS_SRC || 'stem_lab/stem_tool_companionplanting.js';
const TOOL_ID = 'companionPlanting';
const SOURCE = readFileSync(resolve(process.cwd(), FILE), 'utf8');

function cfg() { resetStemLab(); return loadTool(FILE, TOOL_ID); }
function api() { const S = cfg()._sisters; expect(S, 'the tool exposes its Three Sisters season model').toBeTruthy(); return S; }
function render(data) { resetStemLab(); loadTool(FILE, TOOL_ID); return renderTool(TOOL_ID, { companionPlanting: data || {} }); }
// Element-tree harness: clicks call the real handlers against a live store.
function app(seed) {
  const config = cfg();
  const store = newStore({ companionPlanting: seed });
  const awardXP = vi.fn();
  const tree = () => config.render(makeCtx({ toolData: store.toolData, awardXP }, store));
  const all = (pred) => {
    const out = [];
    const visit = (node) => {
      if (Array.isArray(node)) { node.forEach(visit); return; }
      if (!React.isValidElement(node)) return;
      if (pred(node)) out.push(node);
      visit(node.props.children);
    };
    visit(tree());
    return out;
  };
  const find = (key, value = true) => { const hit = all((n) => n.props[key] === value)[0]; if (!hit) throw new Error('missing ' + key + '=' + value); return hit; };
  return { store, awardXP, find, all, cp: () => store.toolData.companionPlanting, patch: (p) => Object.assign(store.toolData.companionPlanting, p) };
}
const MILPA = ['corn', 'beans', 'squash'];
const MONO = ['corn', 'corn', 'corn'];

describe('the Sisters season model reuses the tool\'s own numbers', () => {
  it('crop days, N effects, legume share and pair bonuses match CG_PLANTS / CG_COMPANIONS', () => {
    const M = api().model;
    for (const id of MILPA) {
      const row = new RegExp(id + ':\\s+\\{[^\\n]*?days: (\\d+),[^\\n]*?nEffect: (-?\\d+)').exec(SOURCE);
      expect(row, id).toBeTruthy();
      expect(M.days[id]).toBe(Number(row[1]));
      expect(M.nEffect[id]).toBe(Number(row[2]));
    }
    expect(SOURCE).toContain('var CG_LEGUME_IN_SEASON_SHARE = ' + M.legumeInSeasonShare + ';');
    for (const [pair, bonus] of Object.entries(M.pair)) {
      const [a, b] = pair.split('|');
      expect(SOURCE).toContain("{ a: '" + a + "', b: '" + b + "', bonus: " + bonus + ", evidence: 'tested'");
    }
  });

  it('season factors match the Sisters seasonFactors table', () => {
    const M = api().model;
    M.seasons.forEach((s) => {
      expect(SOURCE).toContain('{ growth: ' + s.growth.toFixed(1) + ', pestRate: ' + s.pestRate + ', moistureDecay: ' + s.moistureDecay.toFixed(1) + ', ambientTemp: ' + s.ambientTemp + ' }');
    });
  });
});

describe('one day, two beds: the mechanisms the tool teaches', () => {
  it('after 30 spring days the Three Sisters bed keeps more water and N, and has fewer weeds and pests, than corn alone', () => {
    const S = api();
    let a = S.bed({}), b = S.bed({});
    for (let i = 0; i < 30; i++) { a = S.day(a, MILPA); b = S.day(b, MONO); }
    expect(a.day).toBe(30);
    expect(a.moisture).toBeGreaterThan(b.moisture + 3);
    expect(a.nitrogen).toBeGreaterThan(b.nitrogen);
    expect(a.weeds).toBeLessThan(b.weeds);
    expect(a.pests).toBeLessThan(b.pests);
    expect(a.growth.corn).toBeGreaterThan(b.growth.corn); // the corn-bean and corn-squash bonuses
  });

  it('nitrogen per day follows cgDailyNitrogen: three corn -0.9, the trio -0.48 (beans keep most of their N in season)', () => {
    const S = api();
    expect(S.day(S.bed({}), MONO).nitrogen).toBeCloseTo(35 - 0.9, 9);
    expect(S.day(S.bed({}), MILPA).nitrogen).toBeCloseTo(35 - 0.3 - 0.3 + 0.12, 9);
  });

  it('N held in the beans uses the cgLegumeResidueNitrogen rule: 2 x 0.3 x 0.8 per bean growing day', () => {
    const S = api();
    const r = S.readout({ growth: { beans: 40 } }, MILPA);
    expect(r.storedN).toBeCloseTo(0.48 * 40, 9);
    expect(S.readout({ growth: { beans: 40 } }, MONO).storedN).toBe(0);
  });

  it('nothing grows in winter, and the season ends with frost or when every sister is fully grown', () => {
    const S = api();
    const w = S.day({ day: 95, growth: { corn: 10 } }, MILPA);
    expect(w.growth.corn).toBe(10);
    expect(S.advance({ crops: MILPA, milpa: { day: 90 }, mono: { day: 90 } }, 5)).toMatchObject({ steps: 0, end: 'frost' });
    expect(S.advance({ crops: MILPA, milpa: { growth: { corn: 90, beans: 60, squash: 95 } }, mono: {} }, 5)).toMatchObject({ steps: 0, end: 'ready' });
    const run = S.advance({ crops: MILPA, milpa: {}, mono: {} }, 9999);
    expect(['ready', 'frost']).toContain(run.end);
    expect(run.history.length).toBe(run.steps + 1);
  });

  it('hostile saved state is clamped, and bad history entries are dropped', () => {
    const S = api();
    const bed = S.bed({ day: -5, moisture: 'x', nitrogen: 900, growth: { corn: Infinity, beans: -3 } });
    expect(bed).toMatchObject({ day: 0, moisture: 60, nitrogen: 100 });
    expect(bed.growth).toEqual({ corn: 0, beans: 0, squash: 0 });
    expect(S.history([null, 3, { day: 'x' }, { day: 1, m: 1, n: 1, w: 1, p: 1, g: 1, cm: 1, cn: 1, cw: 1, cp: 1, cg: 1 }]).length).toBe(1);
  });
});

describe('the mound picture is drawn from the model, with the readout rounding', () => {
  it('weeds, bugs, N dots, nodules and the water line equal the model values', () => {
    const S = api(), G = { ground: 128, soilTop: 134, rootBot: 174, soilBot: 238 };
    let a = S.bed({}), b = S.bed({});
    for (let i = 0; i < 45; i++) {
      a = S.day(a, MILPA); b = S.day(b, MONO);
      if (i % 9 !== 0) continue;
      for (const [bed, crops, kind] of [[a, MILPA, 'milpa'], [b, MONO, 'mono']]) {
        const r = S.readout(bed, crops), g = S.bedGeom(r, kind);
        expect(g.weeds.length).toBe(Math.min(10, Math.round(bed.weeds / 10)));
        expect(g.bugs.length).toBe(Math.min(10, Math.round(bed.pests / 10)));
        expect(g.nDots.length).toBe(Math.min(20, Math.round(bed.nitrogen / 5)));
        expect(g.values).toEqual({ water: Math.round(bed.moisture), n: Math.round(bed.nitrogen) });
        expect(g.waterTop).toBeCloseTo(G.soilBot - (G.soilBot - G.soilTop) * bed.moisture / 100, 9);
        expect(g.nodules).toBe(kind === 'milpa' ? Math.round(r.pct.beans / 100 * 8) : 0);
        expect(g.stalks.length).toBe(kind === 'mono' ? 3 : 1);
        // N dots sit below the root band, inside the soil and the bed.
        g.nDots.forEach((d) => { expect(d.y - 3.4).toBeGreaterThan(G.rootBot); expect(d.y + 3.4).toBeLessThan(G.soilBot); expect(d.x).toBeGreaterThan(3); expect(d.x).toBeLessThan(167); });
        g.stalks.forEach((s) => { expect(s.top).toBeGreaterThan(20); });
        if (kind === 'milpa') {
          // The vine climbs only as high as the corn holds it up.
          expect(G.ground - g.beans.top).toBeCloseTo(100 * Math.min(r.pct.beans, r.pct.corn) / 100, 9);
          expect(g.coverW).toBe(Math.round(r.cover * 154));
        }
      }
    }
  });

  it('the season chart ends on the readout values, labels stay apart and inside the frame', () => {
    const S = api();
    const run = S.advance({ crops: MILPA, milpa: {}, mono: {} }, 40);
    for (const metric of ['m', 'n', 'w', 'p', 'g']) {
      const g = S.chartGeom(run.history, metric, 0);
      const last = run.history[run.history.length - 1];
      const keys = { m: ['m', 'cm'], n: ['n', 'cn'], w: ['w', 'cw'], p: ['p', 'cp'], g: ['g', 'cg'] }[metric];
      expect(g.a.value).toBe(Math.round(last[keys[0]]));
      expect(g.b.value).toBe(Math.round(last[keys[1]]));
      expect(Math.abs(g.a.labelY - g.b.labelY)).toBeGreaterThanOrEqual(17);
      for (const y of [g.a.labelY, g.b.labelY]) { expect(y).toBeGreaterThanOrEqual(24); expect(y).toBeLessThanOrEqual(158); }
      for (const pt of (g.milpa + ' ' + g.mono).split(' ')) { const [x, y] = pt.split(',').map(Number); expect(x).toBeGreaterThanOrEqual(36); expect(x).toBeLessThanOrEqual(252); expect(y).toBeGreaterThanOrEqual(14); expect(y).toBeLessThanOrEqual(146); }
    }
    // Both lines at the same value: labels still separated.
    const flat = [0, 1].map((day) => ({ day, m: 100, n: 1, w: 1, p: 1, g: 1, cm: 100, cn: 1, cw: 1, cp: 1, cg: 1 }));
    const f = S.chartGeom(flat, 'm', 0);
    expect(Math.abs(f.a.labelY - f.b.labelY)).toBeGreaterThanOrEqual(17);
  });
});

describe('the season runs in the app', () => {
  function plantAndGrow() {
    const a = app({});
    for (const label of ['Corn', 'Beans', 'Squash']) a.find('aria-label', label).props.onClick();
    a.find('aria-label', 'Grow!').props.onClick();
    return a;
  }

  it('Grow starts a clean season; the run buttons wait for a forecast; stepping moves the model and awards no XP', () => {
    const a = plantAndGrow();
    expect(a.cp()).toMatchObject({ phase: 'grow', sisHistory: [], sisForecast: null, growthTime: 0 });
    expect(a.find('data-cp-sis-step', 1).props.disabled).toBe(true);
    a.find('data-cp-sis-pick', 'sisters').props.onClick();
    expect(a.find('data-cp-sis-step', 1).props.disabled).toBe(false);
    a.find('data-cp-sis-step', 10).props.onClick();
    a.find('data-cp-sis-step', 10).props.onClick();
    a.find('data-cp-sis-step', 10).props.onClick();
    const cp = a.cp();
    expect(cp.day).toBe(30);
    expect(cp.sisHistory.length).toBe(31);
    expect(cp.growthTime).toBeGreaterThan(20);
    expect(cp.synSquashAll).toBeGreaterThan(50);
    expect(cp.sisSay).toMatch(/^Day 30 since planting\. Three Sisters bed: water \d+%/);
    expect(a.awardXP).not.toHaveBeenCalled();
    // The day-30 forecast check compares the model's own day-30 water values.
    const check = a.find('data-cp-sis-check', 'match');
    expect(check.props.children).toContain('Three Sisters bed ' + Math.round(cp.sisHistory[30].m) + '% water, corn-alone bed ' + Math.round(cp.sisHistory[30].cm) + '%');
  });

  it('the readings table shows the same rounded numbers as the model state', () => {
    const a = plantAndGrow();
    a.find('data-cp-sis-pick', 'corn').props.onClick();
    a.find('data-cp-sis-step', 10).props.onClick();
    const cp = a.cp();
    const row = (id) => a.find('data-cp-sis-row', id).props.children;
    expect(row('water')[1].props.children).toBe(Math.round(cp.moisture) + '%');
    expect(row('water')[2].props.children).toBe(Math.round(cp.sisMono.moisture) + '%');
    expect(row('n')[1].props.children).toBe(Math.round(cp.nitrogenLevel) + '%');
    expect(row('weeds')[2].props.children).toBe(Math.round(cp.sisMono.weeds) + '%');
    expect(row('growth')[1].props.children).toBe(Math.round(cp.growthTime) + '%');
  });

  it('a care action changes both beds the same way, and a dry bed (0) gets +30 water, not 90', () => {
    const a = plantAndGrow();
    a.find('data-cp-sis-pick', 'sisters').props.onClick();
    a.find('data-cp-sis-step', 1).props.onClick();
    a.patch({ moisture: 0, plantHealth: 0, sisMono: Object.assign({}, a.cp().sisMono, { moisture: 0 }) });
    a.find('aria-label', 'Water garden action').props.onClick();
    expect(a.cp().moisture).toBe(30);
    expect(a.cp().sisMono.moisture).toBe(30);
    a.find('aria-label', 'Inspect garden action').props.onClick();
    expect(a.cp().plantHealth).toBe(5); // was (0 || 100) + 5 -> 100
    // The care jump is recorded on the chart as a second point for the same day.
    const h = a.cp().sisHistory;
    expect(h[h.length - 1].day).toBe(h[h.length - 2].day);
  });

  it('the season ends at harvest; the report adds the beans\' stored N to next season and restarts in spring', () => {
    const a = plantAndGrow();
    a.find('data-cp-sis-pick', 'same').props.onClick();
    a.find('data-cp-sis-step', 'end').props.onClick();
    const cp = a.cp();
    expect(cp.phase).toBe('harvest');
    expect(['ready', 'frost']).toContain(cp.sisEnd);
    const stored = Math.round(0.48 * cp.sisGrowth.beans), carry = Math.round(Math.min(30, cp.nitrogenLevel * 0.3));
    const note = a.find('data-cp-sis-residue').props.children;
    expect(note).toBe('Next season starts with soil N ' + (35 + carry + stored) + '%: 35% base, +' + carry + ' kept from this soil, and +' + stored + ' from bean roots and leftovers breaking down.');
    a.find('aria-label', 'Harvest and start next season').props.onClick();
    expect(a.cp()).toMatchObject({ phase: 'plant', nitrogenLevel: 35 + carry + stored, day: 120, sisHistory: [] });
    expect(a.awardXP.mock.calls.map((c) => c[0])).toEqual(['companion_planting_harvest']);
  });

  it('renders the lab, its picture text alternative, and the canvas legend; hostile saved state does not crash', () => {
    const html = render({});
    expect(html).toContain('data-cp-sisters-lab');
    expect(html).toMatch(/role="img" aria-label="Two garden beds, 0 days since planting\. Three Sisters bed: corn 0% grown/);
    const hostile = render({ phase: 'grow', cornPlanted: true, beansPlanted: true, squashPlanted: true, sisHistory: [null, { day: 'x' }], sisGrowth: 'bad', sisMono: [1], sisForecast: { pick: 'zzz' }, sisMetric: '__proto__', sisSay: { a: 1 } });
    expect(hostile).toContain('data-cp-sisters-lab');
    expect(hostile).toContain('data-cp-sis-forecast="open"');
  });
});

describe('fixes beside the lab', () => {
  it('the garden canvas keeps its loop across renders instead of restarting it', () => {
    expect(SOURCE).toContain('if (!canvasEl) { _lastGardenCanvas = null; return; }');
    expect(SOURCE).toContain("canvasEl.setAttribute('data-growth-mono', sisMono.growthPct);");
  });

  it('synergy labels are no longer slate-200 on a light panel, and corn-alone readings come from the model', () => {
    const start = indexOfOrThrow(SOURCE, 'companion_synergies');
    expect(SOURCE.slice(start, start + 2500)).not.toContain('text-slate-200');
    expect(SOURCE).toContain("gauge('Moisture', sisMono.bed.moisture, 'red'");
  });
});
