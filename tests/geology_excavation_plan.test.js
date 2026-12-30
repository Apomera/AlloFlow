// Planned digs of stem_tool_geologyexplorer.js: the preview, the report and the hole must agree,
// nothing undiggable is removed, and one dig is one step of undo.
import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data, toasts;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
beforeEach(() => { P.setScene('formations'); P.setGrid('standard'); P.setFormation({ id: 'folds' }); });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; });
const KINDS = ['shaft', 'pit', 'trench', 'bench', 'tunnel'];
const plan = (kind, depth = 4, at = 7, line = P.sectionLine(90, 0)) => { const cells = P.excavationPlanCells(kind, line, at, depth); return { cells, report: P.excavationPlanReport(kind, cells, {}) }; };

describe('plan shapes', () => {
  it('stay inside the block, without repeats, in every world', () => {
    P.scenes().forEach((id) => {
      P.setScene(id); const g = P.grid();
      KINDS.forEach((kind) => [0.1, 7, 13.9].forEach((at) => {
        const { cells } = plan(kind, 6, at);
        expect(new Set(cells.map((c) => c.id)).size, `${id} ${kind}`).toBe(cells.length);
        cells.forEach((c) => { expect(c.x >= 0 && c.x < g.NX && c.y >= 0 && c.y < g.NY && c.z >= 0 && c.z < g.NZ).toBe(true); });
      }));
    });
  });

  it('a shaft, trench or tunnel on the section line is never hidden by the 3D cut along that line', () => {
    [0, 45, 90, 135, 180, 270].forEach((az) => [-3, -0.5, 0, 0.5, 3].forEach((off) => {
      const line = P.sectionLine(az, off), { NX, NZ } = P.grid(), half = 0.5 * (Math.abs(line.nx) + Math.abs(line.nz));
      ['shaft', 'trench', 'tunnel'].forEach((kind) => plan(kind, 4, line.len / 2, line).cells.forEach((c) => {
        const ahead = ((c.x + 0.5) * 14 / NX - line.x0) * line.nx + ((c.z + 0.5) * 14 / NZ - line.z0) * line.nz;   // same rule as sectionHides3d, in block widths
        expect(ahead * NX / 14, `${kind} az ${az} off ${off} ${c.id}`).toBeLessThan(half - 1e-6);
      }));
    }));
  });

  it('a shaft moves least and a stepped pit most; the pit narrows with depth', () => {
    P.setFormation({ id: 'unconformity' });                    // level ground
    const n = Object.fromEntries(KINDS.map((k) => [k, plan(k, 4).cells.length]));
    expect(n.shaft).toBe(4); expect(n.shaft).toBeLessThan(n.pit); expect(n.pit).toBeLessThan(n.bench);
    const perRow = {}; plan('bench', 4).cells.forEach((c) => { perRow[c.y] = (perRow[c.y] || 0) + 1; });
    expect(Object.keys(perRow).map(Number).sort((a, b) => a - b).map((y) => perRow[y])).toEqual([49, 25, 9, 1]);
  });

  it('a tunnel is level and leaves the rock above it', () => {
    const { cells } = plan('tunnel', 6, 8); expect(new Set(cells.map((c) => c.y))).toEqual(new Set([5]));
  });
});

describe('the report', () => {
  it('counts exactly the blocks that will go, and leaves water, magma and old holes alone', () => {
    P.setScene('subduction'); const wet = plan('shaft', 3, 1).report; expect(wet.water).toBeGreaterThan(0); expect(wet.notes).toContain('water');
    P.setScene('crust'); const hot = plan('shaft', 12, 1).report; expect(hot.molten).toBeGreaterThan(0); expect(hot.notes).toContain('molten');
    hot.ids.forEach((id) => { const [x, y, z] = id.split(',').map(Number); expect(P.rockKeyAt(x, y, z)).not.toBe('magma'); });
    P.setScene('formations'); const { cells, report } = plan('pit', 3); expect(Object.values(report.byKey).reduce((a, b) => a + b, 0)).toBe(report.ids.length);
    const again = P.excavationPlanReport('pit', cells, Object.fromEntries(report.ids.map((id) => [id, '0']))); expect(again.ids).toEqual([]); expect(again.already).toBe(report.ids.length);
  });

  it('unrolls the walls of a dig: four around a shaft or pit, two along a trench, all in the block', () => {
    const line = P.sectionLine(90, 0), walls = (kind) => P.excavationWalls(kind, line, 7, 5);
    expect(['shaft', 'pit', 'trench'].map((k) => walls(k).walls.length)).toEqual([4, 4, 2]); expect(P.excavationWalls('tunnel', line, 7, 5)).toBeNull();
    expect(walls('shaft').walls.map((w) => w.side)).toEqual([0, 90, 180, 270]); expect(walls('pit').bottom).toBeGreaterThan(walls('pit').top);
    ['shaft', 'pit', 'trench'].forEach((k) => walls(k).walls.forEach((w) => [w.line.x0, w.line.z0, w.line.x1, w.line.z1].forEach((n) => { expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThanOrEqual(14); })));
  });

  it('shows the true tilt only down the slope, and none across it', () => {
    expect(P.apparentDip(30, 90, 90)).toBe(30); expect(P.apparentDip(30, 90, 270)).toBe(30); expect(P.apparentDip(30, 90, 0)).toBe(0);
    expect(P.apparentDip(30, 90, 45)).toBeGreaterThan(0); expect(P.apparentDip(30, 90, 45)).toBeLessThan(30);
  });

  it('counts truck loads that grow with the dig', () => {
    expect(P.mineTruckLoads(0)).toBe(0); expect(P.mineTruckLoads(10)).toBeGreaterThan(P.mineTruckLoads(1));
  });

  it('warns about steep walls in soft rock, but not for a stepped pit', () => {
    P.setFormation({ id: 'canyon' });
    expect(plan('pit', 5, 1).report.notes).toContain('walls');
    expect(plan('bench', 5, 1).report.notes).toContain('stepped'); expect(plan('bench', 5, 1).report.notes).not.toContain('walls');
  });
});

describe('digging a plan', () => {
  it('is one undo step that restores every block', () => {
    const { report } = plan('trench', 3), saved = P.excavationWithPlan({ history: [], redo: [] }, report.ids);
    expect(saved.history).toHaveLength(1); expect(Object.keys(saved.history[0].c).sort()).toEqual([...report.ids].sort());
    const back = P.excavationUndoSaved(saved); expect(back.history).toHaveLength(0); expect(back.redo).toHaveLength(1);
    expect(P.excavationWithPlan(saved, report.ids).history).toHaveLength(1);              // digging air adds no step
  });

  it('works from the panel without 3D: preview, dig, journal, undo; each formation keeps its own holes', () => {
    data = { geologyExplorer: { scene: 'formations' } }; toasts = [];
    const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb) => fb, addToast: (m) => toasts.push(m), setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
    box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
    const $ = (sel) => box.querySelector(sel), click = (sel) => act(() => $(sel).dispatchEvent(new window.MouseEvent('click', { bubbles: true })));
    const worlds = () => Object.entries(data.geologyExplorer.excavationByWorld || {}).filter(([, v]) => v.history.length).map(([k]) => k);
    click('[data-geology-open-plan]'); click('[data-geology-plan-kind="pit"]'); expect($('[data-geology-section-plan]')).toBeTruthy();
    const announced = +$('[data-geology-plan-kind="pit"]').textContent.match(/(\d+) blocks/)[1];
    click('[data-geology-dig-plan]');
    const key = worlds()[0]; expect(key).toMatch(/^formations@standard@folds:/);
    expect(Object.keys(data.geologyExplorer.excavationByWorld[key].history[0].c)).toHaveLength(announced);
    expect(toasts.join(' ')).toContain(`${announced} blocks moved`); expect(toasts.join(' ')).toContain('New in your journal');
    expect(data.geologyExplorer.plannedDigs).toBe(1); expect($('[data-geology-section-dug]')).toBeTruthy();
    click('[data-geology-formation="canyon"]'); expect($('[data-geology-section-dug]')).toBeNull();
    click('[data-geology-formation="folds"]'); expect($('[data-geology-section-dug]')).toBeTruthy();
    click('[data-geology-undo-plan]'); expect(worlds()).toEqual([]); expect($('[data-geology-section-dug]')).toBeNull();
  });
});
