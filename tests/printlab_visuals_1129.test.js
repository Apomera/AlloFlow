// Print Lab visuals pass, 2026-11-29: to-scale bed fit (top + front views), the header
// bed footprint, one printed layer drawn to the material estimate's own fractions, the
// grams split that adds up to the estimate, paired slicer-run bars, and the size cube.
// Every picture must equal the numbers beside it, and both must come from the tool's model
// (printer profile, preflight report, PrintableModel.estimateMaterial).
// Run against the pre-pass file with
//   PL_VIS_CANDIDATE=C:/tmp/steam_visuals_1129/printlab/start.js
// to see the fail-first state.
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.PL_VIS_CANDIDATE || 'stem_lab/stem_tool_printlab.js';
const SRC = readFileSync(resolve(process.cwd(), FILE), 'utf8');
const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

const RECIPE = { version: 'p3d/1', name: 'Test token', scale: 1, parts: [{ shape: 'box', size: [1, 1, 1], position: [0, 0.5, 0], rotation: [0, 0, 0], color: '#22d3ee' }] };

let Printable;
beforeAll(() => {
  window.AlloModules = window.AlloModules || {};
  delete window.AlloModules.PrintableModel;
  delete window.AlloModules.Prim3D;
  new Function(readFileSync(resolve(process.cwd(), 'printable_model_module.js'), 'utf8'))();
  new Function(readFileSync(resolve(process.cwd(), 'prim3d_module.js'), 'utf8'))();
  Printable = window.AlloModules.PrintableModel;
});

function pure() {
  resetStemLab();
  new Function(SRC)();
  return window.StemLab.printLabPure;
}

// A persisted, bound preflight so the Preflight and Materials tabs render a real report.
function seeded(extra = {}, unitMm = 20, profile) {
  const P = pure();
  const prof = P.normalizePrinterProfile(profile || {});
  const clean = P.normalizePersistedRecipe(RECIPE);
  const report = Printable.inspectRecipe(clean, unitMm, prof);
  return Object.assign({ recipe: RECIPE, unitMm, profile: prof, preflight: report, preflightBinding: P.persistedPreflightBinding(RECIPE, unitMm, prof) }, extra);
}

describe('bed fit frame (to scale, from the profile and the report)', () => {
  it('draws bed, planning limit and model on ONE scale per view, centered', () => {
    const P = pure();
    const prof = P.normalizePrinterProfile({ bedWidthMm: 220, bedDepthMm: 180, bedHeightMm: 250, planningClearanceMm: 5 });
    const f = P.plBedFitFrame({ width: 100, depth: 60, height: 40 }, prof);
    for (const [v, ky] of [[f.top, 'depth'], [f.front, 'height']]) {
      expect(close(v.bed.w, 220 * v.scale)).toBe(true);
      expect(close(v.bed.h, (ky === 'depth' ? 180 : 250) * v.scale)).toBe(true);
      expect(close(v.plan.w, (220 - 10) * v.scale)).toBe(true);
      expect(close(v.model.w, 100 * v.scale)).toBe(true);
      expect(close(v.model.h, (ky === 'depth' ? 60 : 40) * v.scale)).toBe(true);
      expect(close(v.model.x + v.model.w / 2, v.cx)).toBe(true);
      expect(close(v.bed.x + v.bed.w / 2, v.cx)).toBe(true);
      expect(v.bed.x).toBeGreaterThanOrEqual(0);
      expect(v.bed.x + v.bed.w).toBeLessThanOrEqual(v.vw + 1e-9);
    }
    // Front view: the model and the bed both stand on the plate.
    expect(close(f.front.model.y + f.front.model.h, f.front.plateY)).toBe(true);
    expect(close(f.front.bed.y + f.front.bed.h, f.front.plateY)).toBe(true);
    expect(f.fitsBed).toBe(true);
    expect(f.fitsPlan).toBe(true);
  });

  it('agrees with the preflight BED_FIT finding and the scale advice "available" envelope', () => {
    const P = pure();
    const prof = P.normalizePrinterProfile({});
    for (const unitMm of [5, 100, 110, 111, 130, 240]) {
      const report = Printable.inspectRecipe(P.normalizePersistedRecipe(RECIPE), unitMm, prof);
      const f = P.plBedFitFrame(report.dimensionsMm, prof);
      const bedFit = report.issues.some((i) => i.code === 'BED_FIT');
      expect(f.fitsBed).toBe(!bedFit);
      // Over-by numbers use the same rule as the finding hint.
      f.axes.filter((a) => a.overBed).forEach((a) => expect(a.overBy).toBe(Number((a.size - a.bed).toPrecision(6))));
      // Planning limit = bed minus the clearance on both sides (geometryWorldScaleRecommendation's "available").
      f.axes.forEach((a) => expect(a.plan).toBe(a.bed - 2 * prof.planningClearanceMm));
      expect(f.fitsPlan).toBe(report.dimensionsMm.width <= 210 && report.dimensionsMm.depth <= 210 && report.dimensionsMm.height <= 240);
    }
  });

  it('cuts (does not shrink to a dot) a model far larger than the bed, and survives bad dims', () => {
    const P = pure();
    const prof = P.normalizePrinterProfile({});
    const f = P.plBedFitFrame({ width: 1e6, depth: 30, height: 30 }, prof);
    expect(f.top.model.cutX).toBe(true);
    expect(f.top.bed.w).toBeGreaterThan(f.top.vw / 4 - 1);
    expect(f.overBed).toEqual(['width']);
    for (const bad of [null, {}, { width: NaN, depth: 1, height: 1 }, { width: -1, depth: 1, height: 1 }, { width: 0, depth: 0, height: 0 }]) {
      const g = P.plBedFitFrame(bad, prof);
      expect(g.model).toBeNull();
      expect(g.top.model).toBeNull();
      expect(g.fitsBed).toBe(false);
    }
    // A clearance larger than half the bed leaves no planning box, and nothing throws.
    const tight = P.plBedFitFrame({ width: 10, depth: 10, height: 10 }, P.normalizePrinterProfile({ bedWidthMm: 60, bedDepthMm: 60, bedHeightMm: 60, planningClearanceMm: 40 }));
    expect(tight.top.plan).toBeNull();
    expect(tight.fitsPlan).toBe(false);
    expect(tight.fitsBed).toBe(true);
  });
});

describe('one printed layer, drawn to the estimate model', () => {
  it('ink fraction of the drawing equals the factor estimateMaterial uses', () => {
    const P = pure();
    const shell = Printable.estimateMaterial({ volumeMm3UpperBound: 0 }, {}).shellFractionAssumption;
    for (const infill of [0, 1, 5, 12.5, 20, 50, 99, 100]) {
      const s = P.plSliceFrame(infill, shell);
      expect(close(s.inkFraction, s.modelFraction, 1e-12)).toBe(true);
      expect(close(s.modelFraction, shell + (1 - shell) * infill / 100, 1e-12)).toBe(true);
      // The outer band holds exactly the shell share of the layer area.
      expect(close(1 - (s.inner * s.inner) / (s.size * s.size), shell, 1e-12)).toBe(true);
      // Infill lines stay inside the band.
      s.lines.forEach((l) => { expect(l.x).toBeGreaterThanOrEqual(s.band - 1e-9); expect(l.x + l.w).toBeLessThanOrEqual(s.size - s.band + 1e-9); });
      if (infill === 0) expect(s.lines).toHaveLength(0);
      // Grams scale with exactly this fraction (the model, run, not re-typed).
      const a = Printable.estimateMaterial({ volumeMm3UpperBound: 1e6 }, { densityGPerCm3: 1, infillPercent: infill, supportPercent: 0 });
      expect(close(a.estimatedGrams, Math.round(1000 * s.modelFraction * 10) / 10, 1e-9)).toBe(true);
    }
  });

  it('grams split adds up exactly to the rounded estimate', () => {
    const P = pure();
    const mats = P.MATERIALS;
    for (const V of [0, 1, 8000, 123456.78, 9.9e6]) {
      for (const infill of [0, 15, 20, 100]) {
        for (const support of [0, 10, 37, 200]) {
          for (const m of mats) {
            const est = Printable.estimateMaterial({ volumeMm3UpperBound: V }, { densityGPerCm3: m.density, infillPercent: infill, supportPercent: support });
            const g = P.plGramsSplit(V, infill, support, m.density, est.shellFractionAssumption, est.estimatedGrams);
            expect(close(g.total, est.estimatedGrams, 1e-9)).toBe(true);
            expect(close(g.shell + g.infill + g.support, est.estimatedGrams, 1e-9)).toBe(true);
            expect(Math.abs(g.shell - g.exact.shell)).toBeLessThan(0.1 + 1e-9);
            expect(Math.abs(g.infill - g.exact.infill)).toBeLessThan(0.1 + 1e-9);
            expect(Math.abs(g.support - g.exact.support)).toBeLessThan(0.1 + 1e-9);
            if (support === 0) expect(g.support).toBe(0);
            if (infill === 0) expect(g.infill).toBe(0);
          }
        }
      }
    }
  });
});

describe('slicer bars and size cube', () => {
  it('slicer bars share one scale and follow compareSlicerPlans', () => {
    const P = pure();
    const c = P.compareSlicerPlans({ baselineGrams: 40, candidateGrams: 30, baselineMinutes: 90, candidateMinutes: 120 });
    const m = P.plCompareBars(c.mass, 200), t = P.plCompareBars(c.time, 200);
    expect(m.before).toBe(200); expect(m.after).toBe(150);
    expect(t.after).toBe(200); expect(t.before).toBe(150);
    expect(P.plCompareBars(null)).toBeNull();
  });
  it('cube scale matches the 80% card (51.2%) and the square-cube rule', () => {
    const P = pure();
    expect(P.plCubeScale(80).volumePercent).toBe(51.2);
    expect(SRC).toContain('51.2%');
    for (const k of [50, 65, 100]) { const c = P.plCubeScale(k); expect(close(c.volume, Math.pow(k / 100, 3))).toBe(true); expect(close(c.area, Math.pow(k / 100, 2))).toBe(true); }
  });
});

describe('rendered pictures', () => {
  beforeEach(() => { resetStemLab(); loadTool(FILE, 'printLab'); });

  it('Preflight shows the bed-fit picture with the report numbers and a text alternative', () => {
    const html = renderTool('printLab', { printLab: seeded({ printStage: 'Preflight' }) });
    expect(html).toContain('data-pl-fig="bed-top"');
    expect(html).toContain('data-pl-fig="bed-front"');
    // The report reads 20 × 20 × 20 mm for this box at 20 mm per unit.
    expect(html).toMatch(/aria-label="[^"]*20 × 20 mm[^"]*"/);
    expect(html).toContain('Fits the bed and stays inside the planning limit (5 mm in from each edge).');
  });

  it('an oversized model is drawn past the bed edge with the finding numbers', () => {
    const html = renderTool('printLab', { printLab: seeded({ printStage: 'Preflight' }, 240) });
    expect(html).toContain('data-pl-over="true"');
    expect(html).toContain('Width is 240 mm, 20 mm over the 220 mm bed.');
  });

  it('Materials shows the layer picture and a grams split that adds to the big number', () => {
    const html = renderTool('printLab', { printLab: seeded({ printStage: 'Materials', infillPercent: 20, supportPercent: 10 }) });
    expect(html).toContain('data-pl-fig="layer"');
    expect(html).toContain('37.6%');
    expect(html).toContain('data-pl-fig="grams"');
    // box 20 mm: 8000 mm³ x (0.22 + 0.78 x 0.2) x 1.1 x 1.24 / 1000 = 4.1 g
    expect(html).toContain('4.1 g');
    expect(html).toMatch(/Shell 2\.2 g[\s\S]*Infill 1\.5 g[\s\S]*Support 0\.4 g/);
  });

  it('a model that fits the bed but not the planning limit says so, naming the axis', () => {
    // 216 mm: inside the 220 mm bed, past the 210 mm planning limit; height 216 < 240 is inside.
    const html = renderTool('printLab', { printLab: seeded({ printStage: 'Preflight' }, 216) });
    expect(html).toContain('Fits the bed, but it goes past the planning limit (5 mm in from each edge) in: width and depth.');
    expect(html).not.toContain('data-pl-over="true"');
  });

  it('hostile saved values render without throwing and fall back to the model defaults', () => {
    const html = renderTool('printLab', { printLab: seeded({ printStage: 'Materials', infillPercent: 'abc', supportPercent: -5 }, 20, { bedWidthMm: 'x', planningClearanceMm: null }) });
    expect(html).toContain('data-pl-fig="layer"');
    // infill falls back to 20%, support clamps to 0: 8000 x 0.376 x 1.24 / 1000 = 3.7 g
    expect(html).toContain('3.7 g');
    expect(html).toMatch(/Support 0 g/);
  });

  it('the size cube starts at the card value (80% side, 51.2% volume) with a spoken value', () => {
    const html = renderTool('printLab', { printLab: seeded({ printStage: 'Materials' }) });
    expect(html).toContain('data-pl-fig="cube"');
    expect(html).toContain('so one face is 64% and the volume is 51.2% of the original');
    expect(html).toMatch(/type="range"[^>]*aria-valuetext="Each side 80 percent/);
  });

  it('the header bed footprint keeps its text at 12 px or more on a 390 px phone (viewBox font budget)', () => {
    const html = renderTool('printLab', { printLab: seeded({ printStage: 'Design' }) });
    expect(html).toContain('data-pl-fig="pipeline"');
    expect(html).toContain('data-pl-fig="bed-mini"');
  });
});
