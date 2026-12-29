// "Draw the layers" of stem_tool_geologyexplorer.js: fair cases, an honest score, usable by slider, pointer and keyboard.
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; P.setScene('formations'); P.setGrid('standard'); });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; });

function mount(saved) {
  data = { geologyExplorer: Object.assign({ scene: 'formations', challengeTab: 'draw' }, saved) };
  const fill = (s, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => out.split('{' + k + '}').join(String(v)), s);
  const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb, vars) => fill(fb, vars), addToast() {}, setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel), $$ = (sel) => [...box.querySelectorAll(sel)];
const click = (sel) => { const el = $(sel); expect(el, sel).toBeTruthy(); act(() => { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); }); };
const slide = (i, v) => { const el = $(`[data-geology-slider="draw-${i}"]`); act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new window.Event('input', { bubbles: true })); }); };
const free = [1, 2, 3, 5, 6, 7];
const ruler = (c) => c.truth.map((d, i) => { const a = i < 4 ? 0 : 4; return c.truth[a] + (c.truth[a + 4] - c.truth[a]) * (i - a) / 4; });

describe('cases', () => {
  it('60 cases: every one can be solved, repeats exactly, and never starts out solved', () => {
    for (let n = 1; n <= 60; n++) {
      const c = P.drawCase(n), at = `case ${n}`; expect(c, at).toBeTruthy(); expect(P.drawCase(n).truth, at).toEqual(c.truth);
      expect(c.kind, at).toBe(['tilt', 'fold', 'fault', 'both'][(n - 1) % 4]); expect(P.DRAW_KINDS[c.kind], at).toBeTruthy();
      c.truth.forEach((d) => { expect(d, at).toBeGreaterThanOrEqual(1); expect(d, at).toBeLessThanOrEqual(10.4); });
      expect(P.drawScore(c, c.truth).stars, at).toBe(3); expect(P.drawScore(c, P.drawStart(c)).stars, at).toBeLessThan(3);
    }
  });

  it('the holes really tell the difference: a ruler solves a tilt, fails on a fold and misses a fault', () => {
    for (let n = 1; n <= 40; n++) {
      const c = P.drawCase(n), stars = P.drawScore(c, ruler(c)).stars, s = P.DRAW_HOLES.map((i) => c.slopes[i]), even = Math.max(...s) - Math.min(...s) < 0.06, at = `case ${n} ${c.kind}`;
      if (c.kind === 'tilt') { expect(stars, at).toBe(3); expect(even, at).toBe(true); expect(Math.abs(s[0]), at).toBeGreaterThan(0.2); }
      if (c.kind === 'fold') { expect(stars, at).toBe(0); expect(even, at).toBe(false); }
      if (c.kind === 'fault') { expect(even, at).toBe(true); expect(Math.abs(s[0]), at).toBeLessThan(0.03); expect(Math.max(...c.truth) - Math.min(...c.truth), at).toBeGreaterThan(1.5); }
      if (c.kind === 'both') { expect(even, at).toBe(true); expect(Math.abs(s[0]), at).toBeGreaterThan(0.1); const step = c.truth[4] - c.truth[0] - s[0] * 6, jump = c.truth[8] - c.truth[4] - s[0] * 6; expect(Math.max(Math.abs(step), Math.abs(jump)), at).toBeGreaterThan(1); }
    }
  });

  it('counts points within 60 m, accepts any depth inside the fault, and an extra hole costs a star', () => {
    const c = P.drawCase(1), off = (d) => c.truth.map((v, i) => (free.includes(i) ? v + d : v));
    expect(P.drawScore(c, off(0.55)).hits).toEqual(free); expect(P.drawScore(c, off(0.7)).hits).toEqual([]); expect(P.drawScore(c, off(0.7)).stars).toBe(0);
    expect(P.drawScore(c, c.truth, [2]).stars).toBe(2); expect(P.drawScore(c, c.truth, [2, 5]).stars).toBe(1); expect(P.drawScore(c, c.truth, [2, 5]).free).toEqual([1, 3, 6, 7]);
    let n = 3; while (P.drawCase(n).gap < 0) n += 4; const g = P.drawCase(n), line = g.truth.slice();
    [g.truth[g.gap - 1], g.truth[g.gap + 1]].forEach((d) => { line[g.gap] = d; expect(P.drawScore(g, line).hits).toContain(g.gap); });
  });
});

describe('panel', () => {
  it('hides the ground until it is uncovered, then explains it, saves and moves on', () => {
    mount(); const c = P.drawCase(1); expect($('[data-geology-draw]').dataset.geologyDraw).toBe('1');
    expect($$('[data-geology-draw-hole]')).toHaveLength(3); expect($$('[data-geology-draw-point]')).toHaveLength(6); expect($$('[data-geology-slider^="draw-"]')).toHaveLength(6);
    expect($$('[data-geology-draw] ul[aria-label="What the boreholes show"] li').map((e) => e.textContent)[0]).toMatch(/^Hole 1: top of the layer at .+ m, sinks 25° toward the west$/);
    free.forEach((i) => slide(i, c.truth[i].toFixed(1))); click('[data-geology-draw-check]');
    expect($('[data-geology-draw-result]').dataset.geologyDrawResult).toBe('3'); expect($('[data-geology-draw-result]').textContent).toContain('All 6 points lie on the layer!'); expect($('[data-geology-draw-result]').textContent).toContain(P.DRAW_KINDS.tilt.title);
    expect($$('[data-geology-draw-hole]')).toHaveLength(0); expect($$('[data-geology-slider^="draw-"]')).toHaveLength(0); expect(data.geologyExplorer.layerDraw).toEqual({ n: 2, solved: 1 });
    click('[data-geology-draw-next]'); expect($('[data-geology-draw]').dataset.geologyDraw).toBe('2'); expect($$('[data-geology-draw-hole]')).toHaveLength(3); expect($('[data-geology-draw-result]')).toBeNull();
  });

  it('a wrong line earns no star but still shows the answer', () => {
    mount({ layerDraw: { n: 2, solved: 1 } }); click('[data-geology-draw-check]');
    expect($('[data-geology-draw-result]').dataset.geologyDrawResult).toBe('0'); expect($('[data-geology-draw-result]').textContent).toContain(P.DRAW_KINDS.fold.title); expect(data.geologyExplorer.layerDraw).toEqual({ n: 3, solved: 1 });
  });

  it('drills at most two extra holes, and each one fixes its point', () => {
    mount({ layerDraw: { n: 2, solved: 0 } }); click('[data-geology-draw-drill="2"]');
    expect($$('[data-geology-draw-hole]')).toHaveLength(4); expect($('[data-geology-slider="draw-2"]')).toBeNull(); expect($('[data-geology-draw-point="2"]')).toBeNull();
    click('[data-geology-draw-drill="6"]'); expect($$('[data-geology-draw-hole]')).toHaveLength(5); expect($$('[data-geology-draw-drill]')).toHaveLength(0);
  });

  it('one sweep of the pointer draws the whole line', () => {
    mount(); const svg = $('[data-geology-draw-picture]'); svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 396, height: 326 });
    const send = (type, X, D) => act(() => { const e = new window.MouseEvent(type, { bubbles: true, clientX: 52 + X * 24, clientY: 20 + D * 24, buttons: 1 }); svg.dispatchEvent(e); });
    send('pointermove', 7, 9); expect($('[data-geology-slider="draw-1"]').value).not.toBe('9');         // moving without pressing does nothing
    send('pointerdown', 1.6, 3); for (let x = 1.6; x < 13; x += 0.3) send('pointermove', x, 3); send('pointerup', 13, 3); send('pointermove', 4, 8);
    expect($$('[data-geology-slider^="draw-"]').map((e) => Number(e.value))).toEqual([3, 3, 3, 3, 3, 3]);
  });

  it('names every control and keeps the picture running west to east', () => {
    mount(); expect($$('[data-geology-draw-drill]').map((b) => b.getAttribute('aria-label')).every((l) => /^Drill a hole at point \d\. This costs one star\.$/.test(l))).toBe(true);
    expect($('[data-geology-draw-picture]').getAttribute('aria-label')).toMatch(/west to east/); expect($('[data-geology-draw-picture]').style.direction).toBe('ltr');
    expect(P.geologyProgress({ layerDraw: { n: 4, solved: 3 } })).toEqual({ layerDraw: { n: 4, solved: 3 } });
  });
});
