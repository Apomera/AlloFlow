// "Find the line" in stem_tool_geologyexplorer.js: one section, one map with four lines, and only one line fits.
import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data, toasts;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
beforeEach(() => { P.setScene('formations'); P.setGrid('standard'); P.setFormation({ id: 'slip' }); });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; });

function mount(saved) {
  data = { geologyExplorer: Object.assign({ scene: 'formations', challengeTab: 'cut' }, saved) }; toasts = [];
  const fill = (s, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => out.split('{' + k + '}').join(String(v)), s);
  const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb, vars) => fill(fb, vars), addToast: (m) => toasts.push(m), setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel), $$ = (sel) => [...box.querySelectorAll(sel)];
const click = (sel) => { const el = $(sel); expect(el, sel).toBeTruthy(); act(() => { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); }); };
const slide = (id, v) => { const el = $(`[data-geology-slider="${id}"]`); act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new window.Event('input', { bubbles: true })); }); };

const answer = (n) => P.cutCase(n).answer;

describe('the puzzles', () => {
  it('60 cases: four lines inside the block that differ on the map, and the answer is one of them', () => {
    const at = {};
    for (let n = 1; n <= 60; n++) {
      const c = P.cutCase(n); expect(c.lines, 'case ' + n).toHaveLength(4); at[c.answer] = (at[c.answer] || 0) + 1;
      c.lines.forEach((l) => { [l.x0, l.x1].forEach((v) => { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(P.WORLD ? P.WORLD.w : 14); }); expect(Math.hypot(l.x1 - l.x0, l.z1 - l.z0)).toBeCloseTo(P.CUT_LENGTH, 6); });
      c.walks.forEach((a, i) => { expect(a).not.toContain('void'); expect(P.cutSteps(a).length).toBeGreaterThan(1); c.walks.forEach((b, j) => { if (j > i) expect(a.filter((k, x) => k !== b[x]).length / a.length, 'case ' + n).toBeGreaterThanOrEqual(0.25); }); });
    }
    [0, 1, 2, 3].forEach((i) => expect(at[i], 'answer ' + (i + 1)).toBeGreaterThan(6));
  });

  it('the same number gives the same puzzle, and the open block does not change', () => {
    const before = P.sectionSignature ? P.sectionSignature() : JSON.stringify(P.sectionMap(12)); expect(JSON.stringify(P.cutCase(5))).toBe(JSON.stringify(P.cutCase(5))); expect(P.sectionSignature ? P.sectionSignature() : JSON.stringify(P.sectionMap(12))).toBe(before);
  });

  it('names what gives a wrong line away', () => {
    const k = { answer: 0, walks: [['a', 'a', 'a', 'b', 'b', 'b'], ['b', 'b', 'b', 'a', 'a', 'a'], ['a', 'a', 'c', 'c', 'b', 'b'], ['a', 'a', 'b', 'b', 'b', 'b']] }; expect([1, 2, 3].map((i) => P.cutWrong(k, i))).toEqual(['start', 'order', 'width']);
  });

  it('the map has no holes where the youngest layer runs out', () => {
    P.setFormation({ id: 'folds', p: P.normalizeFormation({ id: 'folds' }).p.map((v, i) => (P.FORMATIONS.folds.params[i].id === 'b' ? 24 : v)) }); expect(P.sectionMap(32).rows.flat().filter((r) => r[0] === 'void')).toHaveLength(0);
  });
});

describe('the panel', () => {
  it('shows the section, the map and four lines with the rocks in words', () => {
    mount(); expect($('[data-geology-cut-section]').getAttribute('aria-label')).toMatch(/\d+ m/); expect($$('[data-geology-cut-line]')).toHaveLength(4); expect($$('[data-geology-cut-option]')).toHaveLength(4);
    $$('[data-geology-cut-option]').forEach((b) => expect(b.getAttribute('aria-label')).toMatch(/From its dot you cross: .+ \d+ m/)); expect($('[data-geology-cut-result]')).toBeNull();
  });

  it('a wrong line says why, a right one is counted, kept and leads on', async () => {
    mount({ cutFinder: { n: 2, solved: 1 } }); const right = answer(2), wrong = (right + 1) % 4; click(`[data-geology-cut-option="${wrong}"]`); expect($('[data-geology-cut-result]').dataset.geologyCutResult).toBe(P.cutWrong(P.cutCase(2), wrong)); expect($(`[data-geology-cut-option="${wrong}"]`).disabled).toBe(true);
    click(`[data-geology-cut-line="${right}"]`); expect($('[data-geology-cut-result]').dataset.geologyCutResult).toBe('right'); expect($('[data-geology-cut-result]').textContent).toContain('2 of 3 stars'); expect(data.geologyExplorer.cutFinder).toEqual({ n: 3, solved: 2 });
    click('[data-geology-cut-next]'); expect($('[data-geology-cut-finder]').dataset.geologyCutFinder).toBe('3'); await act(async () => { await new Promise((r) => setTimeout(r, 20)); }); expect(document.activeElement).toBe($('[data-geology-cut-option="0"]')); expect($('[data-geology-cut-result]')).toBeNull(); expect(P.geologyProgress({ cutFinder: { n: 3, solved: 2 } })).toEqual({ cutFinder: { n: 3, solved: 2 } });
  });

  it('the solved line opens the studio on that block, along that line', () => {
    mount({ cutFinder: { n: 1, solved: 0 } }); const c = P.cutCase(1), l = c.lines[c.answer]; click(`[data-geology-cut-option="${c.answer}"]`); click('[data-geology-cut-show]');
    expect($('[data-geology-formation][aria-pressed="true"]').dataset.geologyFormation).toBe(c.f.id); expect(Number($('[data-geology-slider="section-az"], [data-geology-slider="section-turn"]').value)).toBe(l.az % 180);
  });
});
