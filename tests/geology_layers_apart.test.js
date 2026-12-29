// The 3D block lifted apart into its layers (stem_tool_geologyexplorer.js): whole pieces, nothing lost, nothing passing through anything.
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

let P;
beforeAll(() => { resetStemLab(); loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
beforeEach(() => { P.setScene('formations'); P.setGrid('standard'); });
const model = (id, n = 24) => { P.setFormation({ id }); return P.apartModel(n); };
const big = (m) => m.pieces.filter((p) => p.n > 0.02 * m.m * m.m);

describe('the pieces', () => {
  it('every formation: all rock belongs to exactly one piece, and the volumes add up', () => {
    Object.keys(P.FORMATIONS).filter((id) => id !== 'custom').forEach((id) => {
      const m = model(id), runs = m.cols.flat(); expect(m.cols, id).toHaveLength(m.m * m.m); expect(runs.every((r) => m.pieces[r.id] && m.pieces[r.id].k === r.k), id).toBe(true);
      expect(m.pieces.reduce((s, p) => s + p.volume, 0)).toBeCloseTo(runs.reduce((s, r) => s + r.b - r.a, 0), 6);
      expect(m.steps, id).toBeGreaterThan(0); expect(m.lift * m.steps, id).toBeLessThanOrEqual(8.51); expect(big(m).length, id).toBeGreaterThan(2);
    });
  }, 60000);

  it('folds: deep layers stay whole sheets, and where the arch is worn away a layer is left in two troughs', () => {
    const list = big(model('folds')).map((p) => p.k); const count = (k) => list.filter((x) => x === k).length; expect(['reefLimestone', 'coalSeam', 'riverSandstone', 'crystalline'].map(count)).toEqual([1, 1, 1, 1]); expect(['mudstone', 'duneSandstone', 'darkShale'].map(count)).toEqual([2, 2, 2]);
  });

  it('rift: the faults cut the upper layers into pieces, the deep rock stays whole', () => {
    const m = model('rift', 56), count = {}; big(m).forEach((p) => { count[p.k] = (count[p.k] || 0) + 1; }); expect(count.duneSandstone).toBe(3); expect(count.mudstone).toBeGreaterThanOrEqual(3); expect(count.crystalline).toBe(1); expect(count.faultRock).toBeGreaterThanOrEqual(2);
  });

  it('younger layers rise higher than the older ones below them', () => {
    const step = {}; big(model('canyon')).forEach((p) => { step[p.k] = Math.max(step[p.k] || 0, p.step); });
    expect(step.crystalline).toBe(0); ['riverSandstone', 'coalSeam', 'reefLimestone', 'darkShale', 'duneSandstone'].reduce((below, k) => { expect(step[k], k).toBeGreaterThan(step[below]); return k; }, 'crystalline');
  });

  it('thrust: the pushed slab rises above the younger rock it lies on', () => {
    const m = model('thrust'), shale = big(m).filter((p) => p.k === 'darkShale'); expect(shale.length).toBeGreaterThanOrEqual(2); expect(new Set(shale.map((p) => p.step)).size).toBeGreaterThan(1);
  });
});

describe('the shapes', () => {
  it('surfaces and walls hold only finite numbers inside the block', () => {
    ['folds', 'intrusions', 'karst'].forEach((id) => {
      const m = model(id, 16), wall = P.apartSkin(m, P.sectionLine(90, 0), 40); let corners = 0;
      m.pieces.forEach((p) => { const b = P.apartBody(m, p.id); expect(b.pos.length % 12, id).toBe(0); expect(b.tint).toHaveLength(b.pos.length / 3); corners += b.tint.length; for (let i = 0; i < b.pos.length; i++) if (!(Math.abs(b.pos[i]) <= 7.001)) throw new Error(id + ' ' + p.k + ' ' + b.pos[i]); });
      expect(corners).toBeGreaterThan(1000);
      Object.keys(wall).forEach((k) => { expect(m.pieces[k], id).toBeTruthy(); expect(wall[k].uv).toHaveLength(wall[k].pos.length / 3 * 2); expect(wall[k].pos.every(Number.isFinite)).toBe(true); });
    });
  });

  it('every formation says what to look for', () => {
    const notes = Object.values(P.FORMATIONS).map((f) => f.apart); notes.forEach((n) => { expect(n.length).toBeGreaterThan(40); expect(n).not.toMatch(/\u2014/); }); expect(new Set(notes).size).toBe(notes.length);
  });

  it('these notes follow the language of the app', () => {
    const english = P.FORMATIONS.folds.apart; P.localizeGeologyAll((k, fb) => 'xx ' + fb); expect(P.FORMATIONS.folds.apart).toBe('xx ' + english); expect(P.TUNNEL_NEEDS.coalSeam.why.startsWith('xx ')).toBe(true); P.localizeGeologyAll(null); expect(P.FORMATIONS.folds.apart).toBe(english);
  });
});
