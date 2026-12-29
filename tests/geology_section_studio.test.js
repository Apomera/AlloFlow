// Cross-section studio of stem_tool_geologyexplorer.js: the drawing must agree with the block it cuts,
// and every part of it must work from the keyboard and without WebGL.
import { readFileSync } from 'node:fs';
import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
beforeEach(() => { P.setScene('formations'); P.setGrid('standard'); P.setFormation({ id: 'folds' }); });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; });

function mount(seed) {                                        // a host that re-renders when the tool saves, as the app does
  data = { geologyExplorer: seed || {} };
  const Host = () => {
    const [, bump] = React.useState(0);
    return cfg.render({ React, isDark: false, toolData: data, t: (k, fb) => fb, addToast() {}, setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } });
  };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box);
  act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel);
const click = (sel) => act(() => $(sel).dispatchEvent(new window.MouseEvent('click', { bubbles: true })));
const slide = (id, v) => act(() => { const e = $(`[data-geology-slider="${id}"]`); Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(e, String(v)); e.dispatchEvent(new window.Event('input', { bubbles: true })); });

describe('section lines', () => {
  it('W→E runs the full block with the viewer in the south, and a diagonal is longer', () => {
    const l = P.sectionLine(90, 0);
    expect([l.x0, l.z0, l.x1, l.z1, l.len].map((v) => +v.toFixed(3))).toEqual([0, 7, 14, 7, 14]);
    expect(l.nz).toBeCloseTo(1); expect(P.sectionLine(45, 0).len).toBeCloseTo(14 * Math.SQRT2, 3);
    expect(P.sectionLine(90, 3).z0).toBeCloseTo(10);           // slid toward the viewer
  });

  it('draws in every world exactly the rock the block holds', () => {
    P.scenes().forEach((id) => {
      P.setScene(id); const g = P.grid(), line = P.sectionLine(90, 0.5), model = P.sectionModel(line, { cols: g.NX });
      const gen = { crust: P.rockKeyAt, geode: P.geodeKeyAt, deepEarth: P.deepEarthKeyAt, subduction: P.subductionKeyAt, ridge: P.ridgeKeyAt, hotspot: P.hotspotKeyAt, collision: P.collisionKeyAt, formations: P.formationKeyAt }[id];
      let same = 0, all = 0;
      model.cols.forEach((col, x) => { for (let y = 0; y < g.NY; y++) { const D = (y + (id === 'crust' ? 0.02 : 0.5)) * 12 / g.NY, r = col.runs.find((k) => D >= k[1] && D < k[2]); all++; if ((r[0] === 'cave' ? 'void' : r[0]) === gen(x, y, 7)) same++; } });
      expect(same / all, id).toBeGreaterThan(id === 'formations' ? 0.93 : 0.98);   // formations are drawn smoothly between voxels
    });
  });
});

describe('the cutaway from the front in 3D', () => {
  const source = readFileSync('stem_lab/stem_tool_geologyexplorer.js', 'utf8');
  it('the wall at the cut shows the last row of cells that is still there', () => {
    const NZ = 14;
    for (let slice = 0; slice < NZ; slice++) {
      const front = 14 * (NZ - slice) / NZ - 7, line = P.sectionLine(90, front - (slice ? 0.002 : 0));
      expect(line.len).toBeCloseTo(14); [0.1, 7, 13.9].forEach((d) => { const [x, z] = P.sectionPoint(line, d); expect(Math.floor(z)).toBe(NZ - 1 - slice); expect(x).toBeCloseTo(d, 5); });
    }
  });

  it('keeps the painted block, and a cut that is switched off leaves no wall behind', () => {
    expect(source).toContain('return blockCanPaint3d && !fp.active && !focusLens && showStage >= 99;');                     // no fallback to cubes when the front is cut away
    expect(source).toContain('slicePlane3d.constant = front + 0.002; renderer.localClippingEnabled = !!sectionCut3d || sliceZ > 0;');
    expect(source).toContain('if (!lightRebuild3d) paintSectionFace3d();'); expect(source).not.toContain('if (sectionCut3d && !lightRebuild3d) paintSectionFace3d();');   // it has to run without a cut too: that is what hides the wall
  });
});

describe('reading a section', () => {
  it('a section never shows more than the true tilt, and shows none along the strike', () => {
    P.setFormation({ id: 'slip', p: [0, 30] });
    [0, 30, 45, 60, 90, 120, 150].forEach((az) => { const d = P.sectionDip(P.sectionLine(az, 3), P.sectionLine(az, 3).len / 2); if (!d) return; expect(d.trueDip, `az ${az}`).toBeGreaterThanOrEqual(28); expect(d.trueDip).toBeLessThanOrEqual(32); expect(d.apparentDip).toBeLessThanOrEqual(d.trueDip); });
    expect(P.sectionDip(P.sectionLine(0, 1.5), 9).apparentDip).toBeLessThan(3);
    expect(P.sectionDip(P.sectionLine(90, 3), 8).apparentDip).toBeGreaterThan(27);
  });

  it('names missing layers, repeated layers and older rock on top', () => {
    const run = (...k) => k.map((x, i) => [x, i, i + 1]);
    expect(P.boreholeReading(run('mudstone', 'darkShale')).missing).toEqual(['duneSandstone']);
    expect(P.boreholeReading(run('darkShale', 'reefLimestone', 'faultRock', 'darkShale')).repeated).toEqual(['darkShale']);
    expect(P.boreholeReading(run('reefLimestone', 'faultRock', 'darkShale')).upside).toEqual(['reefLimestone', 'darkShale']);
    expect(P.boreholeReading(run('mudstone', 'duneSandstone', 'darkShale'))).toEqual({ repeated: [], upside: null, missing: [] });
  });

  it('shows holes that were dug, and cuts the globe right through', () => {
    const line = P.sectionLine(90, 0.5), plan = P.excavationPlanCells('shaft', line, 7, 4), state = {}; plan.forEach((c) => { state[c.id] = '0'; });
    const mid = P.sectionModel(line, { cols: 14, digState: state }).cols[7].runs;
    expect(mid.filter((r) => r[0] === 'dug').reduce((n, r) => n + r[2] - r[1], 0)).toBeGreaterThan(3);
    P.setScene('deepEarth'); expect(P.sectionDistance(12)).toBe('12,742 km');
    P.setScene('formations'); expect(P.sectionDistance(12)).toBe('1,200 m');
  });
});

describe('the studio on screen (no 3D needed)', () => {
  it('appears in every world and describes the section in words', () => {
    P.scenes().forEach((id) => {
      mount({ scene: id });
      expect($('[data-geology-section]').getAttribute('aria-label'), id).toMatch(/Cross-section from A .* Straight down at the marker: \S/);
      expect(!!$('[data-geology-formation-history]'), id).toBe(id === 'formations');
      act(() => root.unmount()); box.remove(); root = box = null;
    });
  });

  it('moves the line and the marker with real sliders, and saves the view', async () => {
    mount({ scene: 'formations' });
    const before = $('[data-geology-section]').getAttribute('aria-label');
    click('[data-geology-section-preset="0"]');
    expect($('[data-geology-section]').getAttribute('aria-label')).not.toBe(before);
    expect($('[data-geology-slider="section-turn"]').value).toBe('0');
    slide('section-marker', 0.2); await act(async () => { await new Promise((r) => setTimeout(r, 450)); });
    expect(data.geologyExplorer.section).toMatchObject({ az: 0, off: 0, at: 0.2 });
  });

  it('steps back through the history of a formation without showing negative depths', () => {
    mount({ scene: 'formations', formation: { id: 'folds' } });
    slide('history-time', 0.5);
    expect($('[data-geology-formation-history]').textContent).toContain('Squeeze');
    expect($('[data-geology-borehole]').textContent).toContain('thick');
    expect($('[data-geology-borehole]').textContent).not.toMatch(/-\d/);
    slide('history-time', 1); expect($('[data-geology-borehole]').textContent).toContain('–');
  });

  it('switches formation from the picker, keeps it, and marks it as explored', () => {
    mount({ scene: 'formations' });
    click('[data-geology-formation="thrust"]');
    expect(data.geologyExplorer.formation).toEqual({ id: 'thrust', p: [5, 30] });
    expect(data.geologyExplorer.formationsSeen).toMatchObject({ thrust: 1 });
    expect($('[data-geology-formation="thrust"]').getAttribute('aria-pressed')).toBe('true');
    slide('formation-a', 2); expect(data.geologyExplorer.formation.p[0]).toBe(2);
  });
});
