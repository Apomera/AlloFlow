import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const { scan } = require('../dev-tools/check_stem_aria_i18n.cjs');
const ariaBaseline = JSON.parse(readFileSync('dev-tools/stem_aria_i18n_baseline.json', 'utf8'));

const FILES = {
  nutrition: 'stem_lab/stem_tool_nutritionlab.js',
  optics: 'stem_lab/stem_tool_optics.js',
  throwlab: 'stem_lab/stem_tool_throwlab.js',
  weather: 'stem_lab/stem_tool_weathersystems.js'
};

function installMockGraphAccess() {
  const calls = { describe: 0, sonify: 0, play: 0 };
  const ga = {
    describeGraph(pts, opts) {
      calls.describe += 1;
      const first = pts[0] || { x: 0, y: 0 };
      const last = pts[pts.length - 1] || first;
      return {
        text: `${(opts && opts.name) || 'Series'} (${pts.length} pts from ${first.y} to ${last.y}).`,
        points: pts
      };
    },
    sonifyPlan(pts) {
      calls.sonify += 1;
      return { notes: pts.map((p) => ({ f: 220 + Number(p.y || 0) })), durationMs: 600 };
    },
    playPlan() {
      calls.play += 1;
      return { stop() {} };
    },
    isPlaying() { return false; },
    stop() {},
    announceNow() {}
  };
  window.__alloGraphAccess = ga;
  if (window.StemLab) window.StemLab._graphAccess = ga;
  return calls;
}

describe('Wave 12 Physics & Nutrition Polish', () => {
  beforeEach(() => {
    resetStemLab();
    delete window.__alloGraphAccess;
  });

  it('meets or beats ARIA-i18n baselines across all 4 polished tools', () => {
    const limits = [
      ['stem_tool_nutritionlab.js', ariaBaseline['stem_tool_nutritionlab.js'] ?? 16],
      ['stem_tool_optics.js', ariaBaseline['stem_tool_optics.js'] ?? 33],
      ['stem_tool_throwlab.js', ariaBaseline['stem_tool_throwlab.js'] ?? 29],
      ['stem_tool_weathersystems.js', ariaBaseline['stem_tool_weathersystems.js'] ?? 57]
    ];
    for (const [file, limit] of limits) {
      const hits = scan(readFileSync(`stem_lab/${file}`, 'utf8'));
      expect(hits.length, `${file} ARIA count (${hits.length}) > baseline (${limit})`).toBeLessThanOrEqual(limit);
    }
  });

  it('wires NutritionLab describeWave12Graph, preserves __alloNutritionPure, and renders 44px GraphAccess bars', () => {
    loadTool(FILES.nutrition, 'nutritionLab');
    const calls = installMockGraphAccess();
    expect(window.__alloNutritionPure).toBeTruthy();
    expect(window.__alloNutritionLabPure).toBeTruthy();
    expect(typeof window.__alloNutritionLabPure.describeWave12Graph).toBe('function');
    expect(typeof window.__alloNutritionPure.simulatePostprandialGlucose).toBe('function');

    const g = window.__alloNutritionLabPure.describeWave12Graph({ preset: 'balanced' });
    expect(g.points.length).toBeGreaterThan(10);
    expect(g.description).toContain('Postprandial blood glucose');
    expect(g.sonifyPlan).toBeTruthy();
    expect(calls.describe).toBeGreaterThanOrEqual(1);
    expect(calls.sonify).toBeGreaterThanOrEqual(1);

    const html = renderTool('nutritionLab', { nutritionLab: { view: 'digestion' } });
    expect(html).toContain('data-nl-graph-access="glucose"');
    expect(html).toContain('data-nl-ga-describe="glucose"');
    expect(html).toContain('data-nl-ga-sonify="glucose"');
    expect(html).toContain('min-height:44px');
    expect(html).toContain('aria-labelledby="nl-glucose-heading"');
  });

  it('wires OpticsLab describeWave12Graph, preserves __alloOpticsEngine, and renders 44px GraphAccess bars', () => {
    loadTool(FILES.optics, 'opticsLab');
    const calls = installMockGraphAccess();
    expect(window.__alloOpticsEngine).toBeTruthy();
    expect(window.__alloOpticsPure).toBeTruthy();
    expect(typeof window.__alloOpticsPure.describeWave12Graph).toBe('function');
    expect(typeof window.__alloOpticsEngine.gratingIrradiance).toBe('function');
    expect(window.StemLab._registry.opticsLab.themeMode).toBe('native');

    const diff = window.__alloOpticsPure.describeWave12Graph({ kind: 'diffraction', N: 16 });
    const snell = window.__alloOpticsPure.describeWave12Graph({ kind: 'snell', n1: 1, n2: 1.52 });
    expect(diff.points.length).toBeGreaterThan(20);
    expect(snell.points.length).toBeGreaterThan(10);
    expect(diff.sonifyPlan).toBeTruthy();
    expect(calls.describe).toBeGreaterThanOrEqual(2);

    const diffHtml = renderTool('opticsLab', { opticsLab: { mode: 'diffraction', diffMode: 'grating', diffSlitCount: 16 } });
    expect(diffHtml).toContain('data-op-graph-access="diffraction"');
    expect(diffHtml).toContain('data-op-ga-sonify="diffraction"');
    expect(diffHtml).toContain('min-height:44px');

    const thickHtml = renderTool('opticsLab', { opticsLab: { mode: 'lenses', lensModel: 'thick' } });
    expect(thickHtml).toContain('data-op-graph-access="thick-lens"');
    expect(thickHtml).toContain('aria-labelledby="op-thick-lens-svg-title"');
  });

  it('wires ThrowLab describeWave12Graph, preserves __throwLabPure, and renders 44px GraphAccess bars', () => {
    loadTool(FILES.throwlab, 'throwlab');
    const calls = installMockGraphAccess();
    expect(window.__throwLabPure).toBeTruthy();
    expect(window.__alloThrowLabPure).toBeTruthy();
    expect(typeof window.__alloThrowLabPure.describeWave12Graph).toBe('function');
    expect(typeof window.__throwLabPure.computeDragMagnusComparison).toBe('function');
    expect(window.StemLab._registry.throwlab.themeMode).toBe('native');

    const res = window.__alloThrowLabPure.describeWave12Graph({ ballId: 'baseball', speedMs: 42, launchAngleDeg: 35, spinRpm: 1800 });
    expect(res.points.length).toBeGreaterThan(10);
    expect(res.rangeM).toBeGreaterThan(10);
    expect(res.sonifyPlan).toBeTruthy();
    expect(calls.describe).toBeGreaterThanOrEqual(1);

    const html = renderTool('throwlab', { throwlab: { mode: 'pitching' } });
    expect(html).toContain('data-tl-graph-access="trajectory"');
    expect(html).toContain('data-tl-ga-sonify="trajectory"');
    expect(html).toContain('min-height:44px');
    expect(html).toContain('aria-labelledby="tl-atmosphere-mode-label"');
  });

  it('wires WeatherSystems describeWave12Graph, preserves WeatherSystemsVisuals1129, and renders 44px GraphAccess bars', () => {
    loadTool(FILES.weather, 'weatherSystems');
    const calls = installMockGraphAccess();
    expect(window.WeatherSystemsVisuals1129).toBeTruthy();
    expect(window.__alloWeatherSystemsPure).toBeTruthy();
    expect(typeof window.__alloWeatherSystemsPure.describeWave12Graph).toBe('function');
    expect(typeof window.__alloWeatherSystemsPure.fitUnits).toBe('function');
    expect(window.StemLab._registry.weatherSystems.themeMode).toBe('native');

    const front = window.__alloWeatherSystemsPure.describeWave12Graph({ kind: 'front' });
    const sounding = window.__alloWeatherSystemsPure.describeWave12Graph({ kind: 'sounding' });
    expect(front.points.length).toBeGreaterThan(5);
    expect(sounding.points.length).toBeGreaterThan(5);
    expect(front.sonifyPlan).toBeTruthy();
    expect(calls.describe).toBeGreaterThanOrEqual(2);

    const mapHtml = renderTool('weatherSystems', { weatherSystems: { tab: 'map' } });
    expect(mapHtml).toContain('data-ws-graph-access="front-series"');
    expect(mapHtml).toContain('data-ws-ga-sonify="front-series"');
    expect(mapHtml).toContain('min-height:44px');

    const atmHtml = renderTool('weatherSystems', { weatherSystems: { tab: 'atmosphere' } });
    expect(atmHtml).toContain('data-ws-graph-access="sounding"');
  });

  it('guards HiDPI DPR [1, 2.5], partial canvas stubs, .reduce-motion, and document.hidden', () => {
    for (const [name, file] of Object.entries(FILES)) {
      const src = readFileSync(file, 'utf8');
      expect(src, `${name} DPR clamp`).toMatch(/Math\.max\(1,\s*Math\.min\(2\.5,/);
      expect(src, `${name} .reduce-motion`).toContain("classList.contains('reduce-motion')");
      expect(src, `${name} document.hidden`).toContain('document.hidden');
    }
    for (const key of ['nutrition', 'throwlab', 'weather']) {
      const src = readFileSync(FILES[key], 'utf8');
      for (const method of ['fillRect', 'beginPath', 'stroke', 'arc', 'save', 'restore']) {
        expect(src, `${key} canvas stub guard ${method}`).toContain(`.${method} !== 'function'`);
      }
    }
  });

  it('gracefully falls back when window.__alloGraphAccess is absent across all 4 describeWave12Graph exports', () => {
    delete window.__alloGraphAccess;
    loadTool(FILES.nutrition, 'nutritionLab');
    loadTool(FILES.optics, 'opticsLab');
    loadTool(FILES.throwlab, 'throwlab');
    loadTool(FILES.weather, 'weatherSystems');

    const results = [
      window.__alloNutritionLabPure.describeWave12Graph({ kind: 'energy', preset: 'run400' }),
      window.__alloOpticsPure.describeWave12Graph({ kind: 'diffraction', N: 8 }),
      window.__alloThrowLabPure.describeWave12Graph({ ballId: 'golf', speedMs: 55 }),
      window.__alloWeatherSystemsPure.describeWave12Graph({ kind: 'sounding' })
    ];
    for (const r of results) {
      expect(r.points.length).toBeGreaterThan(2);
      expect(typeof r.description).toBe('string');
      expect(r.description.length).toBeGreaterThan(20);
      expect(r.sonifyPlan).toBeNull();
      for (const p of r.points) {
        expect(Number.isFinite(p.x)).toBe(true);
        expect(Number.isFinite(p.y)).toBe(true);
      }
    }
  });

  it('renders secondary quantitative GraphAccess bars for NutritionLab EnergySystems and ThrowLab DragMagnusLab', () => {
    loadTool(FILES.nutrition, 'nutritionLab');
    const enHtml = renderTool('nutritionLab', { nutritionLab: { view: 'energyBalance', em_tab: 'systems' } });
    expect(enHtml).toContain('data-nl-graph-access="energy"');
    expect(enHtml).toContain('aria-labelledby="nl-energy-heading"');

    resetStemLab();
    loadTool(FILES.throwlab, 'throwlab');
    const dmHtml = renderTool('throwlab', { throwlab: { mode: 'golf' } });
    expect(dmHtml).toContain('data-tl-graph-access="drag-magnus"');
    expect(dmHtml).toContain('data-tl-ga-sonify="drag-magnus"');
  });
});
