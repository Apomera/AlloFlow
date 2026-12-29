// "Let it rain" in stem_tool_geologyexplorer.js: where rain soaks in, where it stops, where it comes out, and what a well finds.
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data, toasts;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
beforeEach(() => { P.setScene('formations'); P.setGrid('standard'); P.setFormation({ id: 'folds' }); });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; });

function mount(saved, words) {
  data = { geologyExplorer: Object.assign({ scene: 'formations', formation: { id: 'folds' } }, saved) }; toasts = [];
  const fill = (s, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => out.split('{' + k + '}').join(String(v)), s);
  const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb, vars) => fill(words ? words(k, fb) : fb, vars), addToast: (m) => toasts.push(m), setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel), $$ = (sel) => [...box.querySelectorAll(sel)];
const click = (sel) => { const el = $(sel); expect(el, sel).toBeTruthy(); act(() => { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); }); };
const slide = (id, v) => { const el = $(`[data-geology-slider="${id}"]`); act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new window.Event('input', { bubbles: true })); }); };


const model = (id, az = 90, off = 0) => { P.setFormation({ id }); return P.waterModel(P.sectionLine(az, off)); };
const ids = () => P.FORMATION_IDS;

describe('the water in the rock', () => {
  it('every rock of the formations either lets water through or holds it back, with a reason', () => {
    Object.keys(P.FORMATION_ROCKS).filter((k) => k !== 'freshWater').forEach((k) => { expect(P.WATER_ROCKS[k], k).toBeTruthy(); expect(P.WATER_WHY[P.WATER_ROCKS[k]].body.length, k).toBeGreaterThan(20); });
    expect(['duneSandstone', 'reefLimestone', 'conglomerate'].every(P.waterOpen)).toBe(true); expect(['darkShale', 'rockSalt', 'crystalline'].some(P.waterOpen)).toBe(false);
  });

  it('water fills only open rock that rain can reach, and the water table falls toward every way out', () => {
    ids().forEach((id) => [90, 0].forEach((az) => {
      const M = model(id, az); P.waterWet(M).forEach(([i, from, to, s]) => { expect(M.stores[s].fed, id).toBe(true); expect(to).toBeGreaterThan(from); expect(P.waterOpen(M.rockAt(i, (from + to) / 2)), id + ' ' + i).toBe(true); });
      M.stores.forEach((s) => { if (!s.level) return; expect(s.fed).toBe(true); for (let i = 1; i < M.n; i++) expect(Math.abs(s.level[i] - s.level[i - 1]), id).toBeLessThan(0.02); s.exits.forEach((e) => expect(s.level[e.i], id).toBeLessThanOrEqual(e.D + 0.031)); });
    }));
  });

  it('a spring is a place where open rock that is full meets the air, never the edge of the block', () => {
    let count = 0; ids().forEach((id) => { const M = model(id); M.springs.forEach((s) => { count++; expect(s.D).toBeCloseTo(M.land[s.i], 6); expect(s.i).toBeGreaterThan(1); expect(s.i).toBeLessThan(M.n - 2); expect(P.waterOpen(M.cols[s.i][0][0]), id).toBe(true); }); }); expect(count).toBeGreaterThan(6);
    const canyon = model('canyon'); expect(canyon.springs).toHaveLength(4);
  });

  it('every drop finds an end, stays inside the block, and never crosses rock that holds water back', () => {
    const ends = ['edge', 'puddle', 'lake', 'cave', 'stays', 'beyond'], seen = {};
    ids().forEach((id) => { const M = model(id); for (let i = 0; i < M.n; i += 7) { const d = P.waterDrop(M, i), last = d.steps[d.steps.length - 1]; seen[last.id] = 1; expect(ends, id + ' ' + i + ' ' + last.id).toContain(last.id); d.pts.forEach(([x, D]) => { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(M.line.len + 1e-6); const c = Math.min(M.n - 1, Math.floor(x / M.dx)); if (D > M.land[c] + M.dD) expect(P.waterOpen(M.rockAt(c, D)), id + ' drop ' + i + ' in ' + M.rockAt(c, D)).toBe(true); }); } });
    expect(Object.keys(seen).length).toBeGreaterThanOrEqual(5);
  });

  it('wells tell apart tight rock, dry rock, water, pressure and water that no rain renews', () => {
    const folds = model('folds'), at = (M, x, deep) => P.waterWell(M, x * M.n, deep);
    expect(at(folds, 0.75, 4).state).toBe('rises'); expect(at(folds, 0.75, 4).lid).toBe('darkShale'); expect(at(folds, 0.75, 6).state).toBe('tight'); expect(at(folds, 0.75, 7).state).toBe('old'); expect(at(folds, 0.3, 10).state).toBe('tight');
    const karst = model('karst'); expect(at(karst, 0.8, 2).state).toBe('dry'); expect(at(karst, 0.8, 4.5).state).toBe('water'); const slip = model('slip'); let flows = 0; for (let i = 0; i < slip.n; i += 5) for (let d = 1; d < 9; d += 0.5) if (P.waterWell(slip, i, d).state === 'flows') flows++; expect(flows).toBeGreaterThan(0);
    const best = P.waterShortest(karst, 8); expect(best).toBeGreaterThan(1); for (let i = 0; i < karst.n; i += 2) expect(P.waterWell(karst, i, best - 0.5).state).not.toMatch(/water|rises|flows/);
  });
});

describe('the panel', () => {
  it('asks first and shows the water only after the rain', () => {
    vi.useFakeTimers(); try {
      mount(); click('[data-geology-open-rain]'); expect($('[data-geology-rain]').dataset.geologyRain).toBe('dry'); expect($('[data-geology-drop]')).toBeNull(); expect($('[data-geology-rain-panel]').textContent).toMatch(/which rock/);
      click('[data-geology-rain-start]'); for (let i = 0; i < 100 && !$('[data-geology-rain="done"]'); i++) act(() => { vi.advanceTimersByTime(200); }); expect($('[data-geology-rain]').dataset.geologyRain).toBe('done'); expect($('[data-geology-water-table]')).toBeTruthy(); $('[data-geology-water-table]').getAttribute('d').split('M').slice(1).forEach((part) => { const ys = part.split('L').map((p) => Number(p.trim().split(' ')[1])); ys.forEach((y, i) => { if (i) expect(Math.abs(y - ys[i - 1])).toBeLessThan(4); }); }); expect($('[data-geology-rain-summary]').textContent).toContain('Reef limestone');
      slide('section-marker', 0.75); slide('well-depth', 4); expect($('[data-geology-well-result]').dataset.geologyWellResult).toBe('rises'); expect($('[data-geology-well-result]').textContent).toMatch(/Dark shale.*\d+ m/); expect($('[data-geology-well-best]').textContent).toMatch(/only \d+ m/); slide('well-depth', 7); expect($('[data-geology-well-result]').dataset.geologyWellResult).toBe('old'); expect($('[data-geology-well-best]')).toBeNull();
      const steps = $('[data-geology-drop]').dataset.geologyDrop; slide('section-marker', 0.5); expect($('[data-geology-drop]').dataset.geologyDrop).not.toBe(steps); expect($$('[data-geology-drop] li').length).toBe($('[data-geology-drop]').dataset.geologyDrop.split(' ').length);
      click('[data-geology-formation="canyon"]'); expect($('[data-geology-rain]').dataset.geologyRain).toBe('dry'); expect(box.textContent).not.toMatch(/undefined|NaN|\{\w+\}/);
    } finally { vi.useRealTimers(); }
  });

  it('separates names with the comma of the language', () => {
    const rain = () => { click('[data-geology-open-rain]'); click('[data-geology-rain-start]'); for (let i = 0; i < 100 && !$('[data-geology-rain="done"]'); i++) act(() => { vi.advanceTimersByTime(200); }); return $('[data-geology-rain-summary]').textContent; };
    vi.useFakeTimers(); try {
      mount({}, (k, fb) => (k.startsWith('stem.geology.name.') ? '\u0635 ' + fb : fb)); expect(rain()).toMatch(/\u0635 [^,]+\u060C \u0635 /);
      act(() => root.unmount()); box.remove(); root = null; mount(); expect(rain()).toMatch(/sandstone, Reef limestone/);
    } finally { vi.useRealTimers(); }
  });

  it('indents every list on the side where reading starts', () => {
    const lists = readFileSync('stem_lab/stem_tool_geologyexplorer.js', 'utf8').match(/list-(?:decimal|disc)[^']*/g);
    expect(lists.length).toBeGreaterThan(5); lists.forEach((c) => expect(c).not.toMatch(/ p[lr]-\d/));
  });
});
