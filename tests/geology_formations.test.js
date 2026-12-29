// Rock formations world of stem_tool_geologyexplorer.js: each structure must show the evidence a
// geologist would use to recognise it, at every slider setting and every detail level.
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

let P;
beforeAll(() => { resetStemLab(); loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
beforeEach(() => { P.setScene('formations'); P.setGrid('standard'); P.setFormation({ id: 'folds' }); });

const BEDS = ['mudstone', 'duneSandstone', 'darkShale', 'reefLimestone', 'coalSeam', 'riverSandstone'];
const OLD_TO_YOUNG = ['crystalline', ...[...BEDS].reverse()];
// rocks met straight down at X, Z today
const down = (id, X, Z = 7, p) => { P.setFormation({ id, p }); return P.sectionColumn(P.sceneColumnAt(X, Z), 0, 12).filter((r) => r[0] !== 'void'); };
const topOf = (runs, key) => { const r = runs.find((x) => x[0] === key); return r && r[1]; };

describe('the catalogue', () => {
  it('has thirteen complete formations, each with two sliders, three stages and a real example', () => {
    expect(P.FORMATION_IDS).toEqual(['folds', 'rift', 'thrust', 'slip', 'unconformity', 'intrusions', 'saltDome', 'karst', 'canyon', 'volcano', 'crater', 'glacier', 'delta']);
    expect(P.FORMATION_GROUPS.flatMap((g) => g.ids).sort()).toEqual([...P.FORMATION_IDS, 'custom'].sort());   // each card once
    P.FORMATION_IDS.forEach((id) => {
      const F = P.FORMATIONS[id];
      ['label', 'summary', 'read', 'note', 'evidence'].forEach((k) => expect(F[k], `${id}.${k}`).toBeTruthy());
      expect(F.note, id).toMatch(/^Real example: /);
      expect(F.stages, id).toHaveLength(3);
      expect(F.params, id).toHaveLength(2);
      F.params.forEach((q) => { expect(q.def).toBeGreaterThanOrEqual(q.min); expect(q.def).toBeLessThanOrEqual(q.max); });
    });
  });

  it('turns bad saved settings into a usable formation', () => {
    expect(P.normalizeFormation(null).id).toBe('folds');
    expect(P.normalizeFormation({ id: '__proto__' }).id).toBe('folds');
    expect(P.normalizeFormation({ id: 'thrust', p: [999, -5] }).p).toEqual([7, 20]);
    expect(P.normalizeFormation({ id: 'thrust', p: ['x', NaN] }).p).toEqual([5, 30]);
  });

  it('fills the block with known rocks only, at the ends of every slider and at every detail level', () => {
    ['low', 'standard', 'high'].forEach((res) => {
      P.setGrid(res); const g = P.grid();
      P.FORMATION_IDS.forEach((id) => {
        const [a, b] = P.FORMATIONS[id].params;
        [[a.min, b.min], [a.max, b.max], [a.min, b.max], [a.max, b.min]].forEach((p) => {
          P.setFormation({ id, p }); let solid = 0;
          for (let x = 0; x < g.NX; x++) for (let y = 0; y < g.NY; y++) for (let z = 0; z < g.NZ; z += 2) {
            const k = P.formationKeyAt(x, y, z); if (k === 'void') continue;
            solid++; if (!P.FORMATION_ROCKS[k]) throw new Error(`${id} ${p} made ${k}`);
          }
          expect(solid / (g.NX * g.NY * Math.ceil(g.NZ / 2)), `${id} ${p} ${res}`).toBeGreaterThan(0.45);   // the widest, deepest canyon empties about half
        });
      });
    });
  });
});

describe('each structure shows its evidence', () => {
  it('folds: the oldest surface rock is in the middle of the arch, the youngest in the trough', () => {
    const age = (X) => OLD_TO_YOUNG.indexOf(down('folds', X)[0][0]);
    expect(age(4.4)).toBeLessThan(age(1)); expect(age(4.4)).toBeLessThan(age(9.4));      // anticline
    expect(age(9.4)).toBeGreaterThan(age(4.4)); expect(age(9.4)).toBeGreaterThan(age(13.6)); // syncline
    expect(P.boreholeReading(down('folds', 9.4)).repeated).toEqual([]);                    // bent, never doubled
  });

  it('normal faults: the blocks beside the high block went DOWN, by the slider amount', () => {
    const high = topOf(down('rift', 7, 7, [3, 60]), 'duneSandstone'), low = topOf(down('rift', 1, 7, [3, 60]), 'duneSandstone');
    expect(low - high).toBeCloseTo(3, 1);
  });

  it('thrust fault: one borehole meets a layer twice and finds older rock above younger', () => {
    const read = P.boreholeReading(down('thrust', 9, 7));
    expect(read.repeated.length).toBeGreaterThan(0);
    expect(read.upside).toBeTruthy();
    expect(down('thrust', 9, 7).some((r) => r[0] === 'faultRock')).toBe(true);
    expect(P.boreholeReading(down('thrust', 1.5, 7)).repeated).toEqual([]);                 // in front of the slab all is normal
  });

  it('strike-slip fault: nothing moves up or down, the pattern is only shifted sideways', () => {
    const north = down('slip', 9 + 1.75, 2, [3.5, 25]), south = down('slip', 9 - 1.75, 11, [3.5, 25]);
    BEDS.concat('crystalline').forEach((k) => { const a = topOf(north, k), b = topOf(south, k); if (a != null && b != null) expect(a, k).toBeCloseTo(b, 1); });
    expect(topOf(down('slip', 9, 2, [3.5, 25]), 'coalSeam')).not.toBeCloseTo(topOf(down('slip', 9, 11, [3.5, 25]), 'coalSeam'), 1);
  });

  it('unconformity: flat young layers rest on gravel, then on tilted, cut-off old ones', () => {
    const at = (X) => down('unconformity', X, 7, [35, 4]);
    expect(topOf(at(2), 'conglomerate')).toBeCloseTo(topOf(at(12), 'conglomerate'), 0);     // young: flat
    const under = (X) => { const r = at(X); return r[r.findIndex((k) => k[0] === 'conglomerate') + 1][0]; };
    expect(under(1)).not.toBe(under(6));                                                    // old: a different rock under each place
  });

  it('dikes and sills: dolerite has baked rock above AND below it', () => {
    const runs = down('intrusions', 5, 7), i = runs.findIndex((r) => r[0] === 'dolerite');
    expect(runs[i - 1][0]).toBe('bakedRock'); expect(runs[i + 1][0]).toBe('bakedRock');
  });

  it('salt dome: salt stands high in the middle and lifts the layers above it on every side', () => {
    const mid = topOf(down('saltDome', 7, 7), 'rockSalt');
    [[1, 7], [13, 7], [7, 1], [7, 13]].forEach(([X, Z]) => expect(topOf(down('saltDome', X, Z), 'rockSalt')).toBeGreaterThan(mid + 3));
    expect(topOf(down('saltDome', 7, 7), 'reefLimestone')).toBeLessThan(topOf(down('saltDome', 1, 7), 'reefLimestone'));
  });

  it('caves: every opening is inside the limestone, dry above the water table and flooded below it', () => {
    P.setFormation({ id: 'karst', p: [4, 1.2] }); let dry = 0, wet = 0;
    for (let X = 0.25; X < 14; X += 0.5) for (let Z = 0.25; Z < 14; Z += 1) {
      const runs = P.sectionColumn(P.sceneColumnAt(X, Z), 0, 12);
      runs.forEach((r, i) => {
        if (r[0] === 'freshWater') { wet++; expect(r[1]).toBeGreaterThanOrEqual(3.95); expect(runs[i + 1][0]).toBe('reefLimestone'); }
        if (r[0] === 'void' && i > 0) { dry++; expect(r[2]).toBeLessThanOrEqual(4.05); }
      });
    }
    expect(dry).toBeGreaterThan(0); expect(wet).toBeGreaterThan(0);
  });

  it('canyon: the layers match on both walls and only the river cut is missing', () => {
    BEDS.slice(1).forEach((k) => expect(topOf(down('canyon', 0.5, 12), k), k).toBeCloseTo(topOf(down('canyon', 13.5, 12), k), 1));
    const river = down('canyon', 7 + 1.5 * Math.sin(12 * 0.45), 12);
    expect(river[0][0]).toBe('freshWater'); expect(river[0][1]).toBeCloseTo(6.5, 1);
  });

  it('volcano: the cone slopes away on every side at the chosen angle, over layers that stay flat', () => {
    P.setFormation({ id: 'volcano', p: [3.5, 30] });
    const cone = (r, side) => P.sectionColumn(P.sceneColumnAt(7 + side * r, 7, { q: 0.5 }), 0, 12).find((k) => k[0] !== 'void')[1];
    [1, -1].forEach((side) => expect((cone(4, side) - cone(2, side)) / 2).toBeCloseTo(Math.tan(Math.PI / 6), 1));
    [1, 4, 10, 13].forEach((X) => expect(topOf(down('volcano', X), 'reefLimestone'), String(X)).toBeCloseTo(6.8, 1));
    const pipe = down('volcano', 7); expect(pipe[0][0]).toBe('dolerite'); expect(pipe).toHaveLength(1);
    const share = (b) => { const runs = down('volcano', 4, 7, [3, b]), sum = (k) => runs.filter((r) => r[0] === k).reduce((n, r) => n + r[2] - r[1], 0); return sum('basaltLava') / sum('volcanicAsh'); };
    expect(share(10)).toBeGreaterThan(share(35) * 1.5);                                      // runny lava: flat; ash and cinders: steep
  });

  it('impact crater: older rock lies on younger at the edge, broken rock fills the bowl, the deep layers are untouched', () => {
    const edge = P.boreholeReading(down('crater', 1.5)); expect(edge.upside).toEqual(['duneSandstone', 'mudstone']); expect(edge.repeated).toContain('duneSandstone');
    const mid = down('crater', 7).map((r) => r[0]); expect(mid.slice(0, 2)).toEqual(['lakeMud', 'impactBreccia']); expect(mid).not.toContain('dolerite');
    [1.5, 4, 7, 10].forEach((X) => expect(topOf(down('crater', X), 'coalSeam')).toBeCloseTo(topOf(down('crater', 13.9), 'coalSeam'), 1));
    expect(down('crater', 7, 7, [10, 3]).map((r) => r[0])).toContain('impactBreccia');        // worn flat, but the broken rock still gives it away
    expect(P.boreholeReading(down('crater', 1.5, 7, [10, 3])).upside).toBe(null);
  });

  it('glacier: a wide U where the river had cut a V, ice in the north, a moraine that holds back a lake', () => {
    const wide = (q) => { P.setFormation({ id: 'glacier', p: [5, 14] }); const F = P.FORMATIONS.glacier, p = P.formation().p; let n = 0; for (let X = 0; X < 14; X += 0.1) if (F.at(p, X, 7, q)[0] > 3) n += 0.1; return n; };
    expect(wide(1)).toBeGreaterThan(5); expect(wide(0.12)).toBeLessThan(2);
    const north = down('glacier', 7, 2), lake = down('glacier', 7, 9), ridge = down('glacier', 7.4, 12.6);
    expect(north[0][0]).toBe('glacierIce'); expect(lake.map((r) => r[0]).slice(0, 3)).toEqual(['freshWater', 'lakeMud', 'glacialTill']);
    expect(ridge[0][0]).toBe('glacialTill'); expect(ridge[0][1]).toBeLessThan(lake[0][1]);     // the ridge stands higher than the lake
    [3, 8].forEach((b) => expect(down('glacier', 7, 13.5 - b, [5, b])[0][0], String(b)).toBe('glacierIce'));
    expect(down('glacier', 7, 0.2, [5, 14]).map((r) => r[0])).not.toContain('glacierIce');
  });

  it('delta: sloping sand between flat gravel and flat mud, and a borehole that never cries fault', () => {
    const hole = down('delta', 4.9).map((r) => r[0]); expect(hole[0]).toBe('conglomerate'); expect(hole.filter((k) => k === 'deltaSand').length).toBeGreaterThan(1);
    expect(P.boreholeReading(down('delta', 4.9), { id: 'delta', p: [] })).toEqual({ repeated: [], upside: null, missing: [] });
    const dip = P.sectionDip(P.sectionLine(90, 0), 11); expect(dip.trueDip).toBe(25); expect(dip.bearing).toBeCloseTo(90, 0);
    const across = P.sectionDip(P.sectionLine(0, 4), 7); expect(across.apparentDip).toBeLessThan(6); expect(across.trueDip).toBeGreaterThan(20);
    [2, 6, 10].forEach((a) => { P.setFormation({ id: 'delta', p: [a, 25] }); expect(P.FORMATIONS.delta.front(P.formation().p, 7, 1)).toBeGreaterThan(a * 0.85); });
  });
});

describe('history', () => {
  it('every formation begins as flat layers and ends as the block of today', () => {
    P.FORMATION_IDS.forEach((id) => {
      P.setFormation({ id });
      const start = (X) => P.sectionColumn(P.sceneColumnAt(X, 7, { q: 0 }), -6, 12).filter((r) => r[0] === 'coalSeam').map((r) => r[1].toFixed(1));
      if (id !== 'unconformity') expect(start(3), id).toEqual(start(11));
      expect(P.sectionColumn(P.sceneColumnAt(5, 7, { q: 1 }), 0, 12), id).toEqual(P.sectionColumn(P.sceneColumnAt(5, 7), 0, 12));
    });
  });
});

describe('the evidence map beside the block', () => {
  it('draws the world on screen, never another world', () => {
    P.scenes().filter((id) => id !== 'crust').forEach((id) => {      // the layered crust has its own drawing
      const box = document.createElement('div'); box.innerHTML = renderTool('geologyExplorer', { geologyExplorer: { scene: id } });
      const map = box.querySelector(`[data-geology-scene-schematic="${id}"]`); expect(map, id).toBeTruthy();
      const drawn = [...map.querySelectorAll('[data-geology-schematic-material]')].map((n) => n.getAttribute('data-geology-schematic-material'));
      P.setScene(id); expect(drawn.length, id).toBeGreaterThan(3);
      expect(drawn.filter((k) => !P.sceneVoxelKeys(id).includes(k)), id).toEqual([]);
    });
  });

  it('follows the chosen formation, as closed shapes that cover the same area as the section', () => {
    P.FORMATION_IDS.forEach((id) => {
      P.setScene('formations'); P.setFormation({ id });
      const model = P.sectionModel(P.sectionLine(90, 0), { cols: 140 }), bands = P.sectionBands(model, 1, 1);
      Object.entries(model.areas).forEach(([k, area]) => {
        const shapes = (bands[k] || '').split('Z').filter(Boolean).map((d) => d.replace(/^M/, '').split('L').map((p) => p.split(' ').map(Number)));
        const sum = shapes.reduce((n, pts) => n + Math.abs(pts.reduce((a, p, i) => { const q = pts[(i + 1) % pts.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2, 0);
        expect(Math.abs(sum - area), `${id} ${k}`).toBeLessThan(0.6 + area * 0.06);
      });
    });
  });
});
