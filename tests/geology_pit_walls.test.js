// Pit walls of stem_tool_geologyexplorer.js: weak rock crumbles, layers that slope into the pit slide, and the hole that is dug shows it.
import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data, toasts;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
beforeEach(() => { P.setScene('formations'); P.setGrid('standard'); P.setFormation({ id: 'slip' }); });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; });
const line = () => P.sectionLine(90, 0), design = (a, b, at = 7, depth = 5) => P.pitDesign(P.pitModel(line()), at, depth, [a, b]);

function mount(formation) {
  data = { geologyExplorer: { scene: 'formations', formation } }; toasts = [];
  const fill = (s, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => out.split('{' + k + '}').join(String(v)), s);
  const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb, vars) => fill(fb, vars), addToast: (m) => toasts.push(m), setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel), $$ = (sel) => [...box.querySelectorAll(sel)];
const click = (sel) => { const el = $(sel); expect(el, sel).toBeTruthy(); act(() => { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); }); };
const slide = (id, v) => { const el = $(`[data-geology-slider="${id}"]`); act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new window.Event('input', { bubbles: true })); }); };
const blocks = () => Number($('[data-geology-plan-kind="bench"]').textContent.match(/(\d+) blocks/)[1]);

describe('the model', () => {
  it('knows how steep every rock can stand', () => {
    Object.keys(P.FORMATION_ROCKS).filter((k) => k !== 'freshWater').forEach((k) => expect(P.PIT_STAND[k], k).toBeGreaterThanOrEqual(P.PIT_ANGLES.min));
    expect(P.PIT_STAND.volcanicAsh).toBeLessThan(P.PIT_STAND.mudstone); expect(P.PIT_STAND.mudstone).toBeLessThan(P.PIT_STAND.riverSandstone); expect(P.PIT_STAND.riverSandstone).toBeLessThan(P.PIT_STAND.graniteBody);
  });

  it('tilted layers: at the same angle one wall slides and the opposite wall holds', () => {
    const d = design(45, 45); expect(d.walls.map((w) => w.state)).toEqual(['slides', 'holds']); expect(Math.round(d.walls[0].dip)).toBe(25); expect(Math.round(d.walls[1].dip)).toBe(-25);
    expect(d.safe).toBe(false); expect(d.rest).toEqual([30, 45]); expect(design(30, 45)).toMatchObject({ safe: true, best: true });           // this gentle a wall never cuts the boundary
    P.setFormation({ id: 'slip', p: P.normalizeFormation({ id: 'slip' }).p.map((v, i) => (P.FORMATIONS.slip.params[i].id === 'b' ? 15 : v)) });
    expect(design(45, 45).walls[0].state).toBe('holds');                                                                                       // friction holds gentle layers
  });

  it('flat weak rock crumbles above its angle and names the rock', () => {
    P.setFormation({ id: 'canyon' }); const d = design(60, 45, 2, 5); expect(d.walls[0].state).toBe('crumbles'); expect(d.walls[0].limit).toBe(P.PIT_STAND[d.walls[0].rock]); expect(d.walls[0].limit).toBeLessThan(60); expect(d.walls[1].state).toBe('holds');
  });

  it('every formation can be mined safely, and a safe wall is always one that holds', () => {
    P.FORMATION_IDS.forEach((id) => {
      P.setFormation({ id }); [3.5, 7, 10.5].forEach((at) => {
        const d = design(70, 70, at), again = design(d.rest[0], d.rest[1], at), here = `${id} @${at}`;
        d.walls.concat(again.walls).forEach((w) => { expect(['holds', 'slides', 'crumbles'], here).toContain(w.state); if (w.slide) { expect(w.slide.dip, here).toBeLessThan(w.angle); expect(w.slide.slab.length, here).toBeGreaterThan(2); } });
        expect(again.safe, here).toBe(true); expect(again.best, here).toBe(true);
      });
    });
  });

  it('gentler walls move more rock, and 45° walls dig the same pit as before', () => {
    P.setFormation({ id: 'unconformity' }); const n = (a, b, l = line()) => P.excavationPlanCells('bench', l, 7, 4, [a, b]).length, ids = (w) => P.excavationPlanCells('bench', line(), 7, 4, w).map((c) => c.id).sort();
    expect(n(30, 30)).toBeGreaterThan(n(45, 45)); expect(n(45, 45)).toBeGreaterThan(n(65, 65)); expect(n(30, 60)).toBe(n(60, 30)); expect(ids([45, 45])).toEqual(ids());
    const cells = P.excavationPlanCells('bench', line(), 7, 5, [20, 20]), g = P.grid(); cells.forEach((c) => { expect(c.x >= 0 && c.x < g.NX && c.z >= 0 && c.z < g.NZ && c.y < g.NY).toBe(true); }); expect(new Set(cells.map((c) => c.id)).size).toBe(cells.length);
  });
});

describe('the planner', () => {
  it('shows both walls, answers at once and praises the steepest safe pit', () => {
    mount({ id: 'slip' }); click('[data-geology-open-plan]'); expect($('[data-geology-pit]')).toBeNull(); click('[data-geology-plan-kind="bench"]'); slide('plan-depth', 5);
    expect($('[data-geology-pit]').dataset.geologyPit).toBe('unsafe'); slide('pit-0', 45); slide('pit-1', 45);
    expect($('[data-geology-pit-walls]').dataset.geologyPitWalls).toBe('slides holds'); expect($('[data-geology-pit-slab="0"]')).toBeTruthy(); expect($$('[data-geology-pit-wall]').map((e) => e.textContent).join(' ')).toMatch(/Wall on side A: slides!.*25° into the pit.*Wall on side A′: holds at 45°\. The layers slope away/);
    expect(Number($('[data-geology-pit-more]').dataset.geologyPitMore)).toBeGreaterThan(5); const steep = blocks();
    slide('pit-0', 20); expect($('[data-geology-pit]').dataset.geologyPit).toBe('safe'); expect($('[data-geology-pit-verdict]').textContent).toMatch(/Could be steeper: Wall on side A\./); expect(blocks()).toBeGreaterThan(steep);
    slide('pit-0', 30); expect($('[data-geology-pit]').dataset.geologyPit).toBe('best'); expect($('[data-geology-pit-slab]')).toBeNull();
  });

  it('a pit that is too steep comes down: the crew clears the extra rock, in one step of undo', () => {
    mount({ id: 'slip' }); click('[data-geology-open-plan]'); click('[data-geology-plan-kind="bench"]'); slide('plan-depth', 5); slide('pit-0', 45); slide('pit-1', 45);
    const more = Number($('[data-geology-pit-more]').dataset.geologyPitMore), all = blocks() + more; click('[data-geology-dig-plan]');
    expect(toasts.join(' ')).toContain(`${all} blocks moved.`); expect(toasts.join(' ')).toContain(`${more} of them came down from walls that were too steep.`);
    const dug = () => Object.values(data.geologyExplorer.excavationByWorld || {}).filter((v) => v.history.length); expect(dug()).toHaveLength(1); expect(dug()[0].history).toHaveLength(1); expect(Object.keys(dug()[0].history[0].c)).toHaveLength(all);
    expect($('[data-geology-pit-walls]')).toBeNull(); click('[data-geology-undo-plan]'); expect(dug()).toHaveLength(0); expect($('[data-geology-pit-walls]')).toBeTruthy();
  });

  it('a safe pit moves exactly the planned blocks and says nothing about falling walls', () => {
    mount({ id: 'slip' }); click('[data-geology-open-plan]'); click('[data-geology-plan-kind="bench"]'); slide('plan-depth', 5); slide('pit-0', 25); slide('pit-1', 45); const n = blocks(); click('[data-geology-dig-plan]');
    expect(toasts.join(' ')).toContain(`${n} blocks moved.`); expect(toasts.join(' ')).not.toContain('came down');
  });
});
