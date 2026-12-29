// The depth map in stem_tool_geologyexplorer.js: how deep one layer lies under the whole block, as colors and lines.
import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data, toasts;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
beforeEach(() => { P.setScene('formations'); P.setGrid('standard'); P.setFormation({ id: 'folds' }); });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; });

function mount(saved) {
  data = { geologyExplorer: Object.assign({ scene: 'formations', formation: { id: 'folds' } }, saved) }; toasts = [];
  const fill = (s, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => out.split('{' + k + '}').join(String(v)), s);
  const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb, vars) => fill(fb, vars), addToast: (m) => toasts.push(m), setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel), $$ = (sel) => [...box.querySelectorAll(sel)];
const click = (sel) => { const el = $(sel); expect(el, sel).toBeTruthy(); act(() => { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); }); };
const slide = (id, v) => { const el = $(`[data-geology-slider="${id}"]`); act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new window.Event('input', { bubbles: true })); }); };


const map = (id, rock, n) => { P.setFormation({ id }); return P.depthMap(rock, n); };

describe('the map', () => {
  it('its depths are the depths of the rock model', () => {
    const M = map('folds', 'reefLimestone'), n = M.n; [[3, 5], [20, 20], [33, 9], [11, 37]].forEach(([i, j]) => { const X = i / n * 14, Z = j / n * 14, runs = P.sectionColumn(P.sceneColumnAt ? P.sceneColumnAt(X, Z) : P.formationColumn(X, Z), 0, 12), r = runs.find((q) => q[0] === 'reefLimestone'); expect(M.top[j * (n + 1) + i]).toBeCloseTo(r[1], 1); });
    expect(M.max).toBeGreaterThan(M.min + 2); expect(M.missing).toBe(0);
  });

  it('every line stays at its own depth', () => {
    ['folds', 'saltDome', 'slip', 'crater'].forEach((id) => { const M = map(id, 'reefLimestone'), lines = P.depthLines(M, 1); lines.forEach((l) => { expect(Math.abs(l.D - Math.round(l.D))).toBeLessThan(1e-9); l.pts.filter((p, i) => i % 5 === 0).forEach(([x, z]) => { const here = P.depthAt('reefLimestone', Math.min(13.98, Math.max(0.02, x)), Math.min(13.98, Math.max(0.02, z))); if (here && Math.abs(here.D - l.D) < 1.2) expect(Math.abs(here.D - l.D), id).toBeLessThan(0.4); }); }); });
    expect(P.depthLines(map('folds', 'reefLimestone'), 1).length).toBeGreaterThan(5);
  });

  it('a dome gives closed rings, a flat layer gives none', () => {
    const rings = P.depthLines(map('saltDome', 'reefLimestone'), 1).filter((l) => Math.hypot(l.pts[0][0] - l.pts[l.pts.length - 1][0], l.pts[0][1] - l.pts[l.pts.length - 1][1]) < 0.02 && l.pts.length > 8); expect(rings.length).toBeGreaterThan(0); expect(P.depthLines(map('canyon', 'riverSandstone'), 1)).toHaveLength(0);
  });

  it('says where a layer is missing, open at the surface, or there twice', () => {
    expect(map('canyon', 'mudstone').missing).toBeGreaterThan(0.1); expect(map('canyon', 'mudstone').open).toBeGreaterThan(0.1); expect(map('canyon', 'riverSandstone').open).toBe(0); expect(map('thrust', 'reefLimestone').twice).toBe(true); expect(map('canyon', 'riverSandstone').twice).toBe(false);
  });

  it('the arrow points down the slope, and the two cuts show the steepest and the flattest view', () => {
    P.setFormation({ id: 'folds' }); const X = 3, Z = 7, here = P.depthAt('reefLimestone', X, Z), rad = here.bearing * Math.PI / 180, next = P.depthAt('reefLimestone', X + 0.4 * Math.sin(rad), Z - 0.4 * Math.cos(rad)); expect(here.drop).toBeGreaterThan(0.2); expect(next.D).toBeGreaterThan(here.D + 0.05);
    const down = P.depthLineThrough(X, Z, here.bearing), along = P.depthLineThrough(X, Z, here.bearing + 90), slope = (L) => { const l = P.sectionLine(L.az, L.off), a = P.sectionPoint(l, L.at * l.len - 0.4), b = P.sectionPoint(l, L.at * l.len + 0.4); return Math.abs(P.depthAt('reefLimestone', b[0], b[1]).D - P.depthAt('reefLimestone', a[0], a[1]).D) / 0.8; }; expect(slope(down)).toBeGreaterThan(0.2); expect(slope(along)).toBeLessThan(slope(down) / 4);
    const l = P.sectionLine(down.az, down.off), p = P.sectionPoint(l, down.at * l.len); expect(Math.hypot(p[0] - X, p[1] - Z)).toBeLessThan(0.3);
  });
});

describe('the panel', () => {
  it('shows the map with numbers, moves the marker, and turns the section', () => {
    mount(); click('[data-geology-open-depth]'); click('[data-geology-depth-rock="reefLimestone"]'); expect($('[data-geology-depth-map]').getAttribute('aria-label')).toMatch(/Reef limestone.*\d+ m/); expect($$('[data-geology-depth-line]').length).toBeGreaterThan(3); expect($('[data-geology-depth-key]').textContent).toMatch(/\d+ m/);
    slide('section-marker', 0.2); expect(Number($('[data-geology-depth-here]').dataset.geologyDepthHere)).toBeGreaterThan(0); expect($('[data-geology-depth-drop]').textContent).toMatch(/\d+ m for every 100 m/); expect($('[data-geology-depth-arrow]')).toBeTruthy(); const turn = () => Number($('[data-geology-slider="section-turn"]').value), was = turn(); click('[data-geology-depth-cut="along"]'); expect(Math.abs(turn() - was)).toBeGreaterThan(60);
    click('[data-geology-depth-rock="coalSeam"]'); expect($('[data-geology-depth-panel]').dataset.geologyDepthPanel).toBe('coalSeam'); expect($('[data-geology-section-legend="coalSeam"]').getAttribute('aria-pressed')).toBe('false'); expect($('[data-geology-depth-goal]')).toBeTruthy(); expect(box.textContent).not.toMatch(/undefined|NaN|\{\w+\}/);
  });
  it('starts with a layer that has something to show, and says so when a layer is flat', () => {
    P.setFormation({ id: 'crater' }); const rocks = ['lakeMud', 'reefLimestone', 'duneSandstone', 'crystalline']; expect(P.depthBest(rocks)).toBe('duneSandstone');
    mount(); click('[data-geology-formation="crater"]'); click('[data-geology-open-depth]'); expect($('[data-geology-depth-level]')).toBeNull(); expect($$('[data-geology-depth-line], [data-geology-depth-break]').length).toBeGreaterThan(0); click('[data-geology-depth-rock="reefLimestone"]'); expect($('[data-geology-depth-level]')).toBeTruthy(); expect($('[data-geology-depth-goal]')).toBeNull();
  });
  it('a layer that is missing in the next block gives way to one that is there', () => {
    mount(); click('[data-geology-open-depth]'); click('[data-geology-depth-rock="mudstone"]'); P.FORMATION_IDS.filter((id) => id !== 'custom').forEach((id) => { click('[data-geology-formation="' + id + '"]'); expect($('[data-geology-depth-map]'), id).toBeTruthy(); expect(box.textContent, id).not.toMatch(/undefined|NaN|Infinity/); });
  });
});
