// Tunnel supports of stem_tool_geologyexplorer.js: the right support for each rock, what it costs, and what falls when the roof is too weak.
import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data, toasts;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
beforeEach(() => { P.setScene('formations'); P.setGrid('standard'); P.setFormation({ id: 'slip' }); });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; });
const line = () => P.sectionLine(90, 0), bores = (depth = 4, at = 10.5) => P.tunnelStretches(line(), at, P.tunnelLevel(depth)), design = (chosen, depth = 4) => P.tunnelDesign(bores(depth), chosen, P.tunnelLevel(depth));
const right = (d) => Object.fromEntries(d.rocks.map((r) => [r.k, r.need]));

function mount(formation) {
  data = { geologyExplorer: { scene: 'formations', formation } }; toasts = [];
  const fill = (s, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => out.split('{' + k + '}').join(String(v)), s);
  const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb, vars) => fill(fb, vars), addToast: (m) => toasts.push(m), setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel), $$ = (sel) => [...box.querySelectorAll(sel)];
const click = (sel) => { const el = $(sel); expect(el, sel).toBeTruthy(); act(() => { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); }); };
const slide = (id, v) => { const el = $(`[data-geology-slider="${id}"]`); act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new window.Event('input', { bubbles: true })); }); };

const open = (saved) => { mount(saved || { id: 'slip' }); click('[data-geology-open-plan]'); click('[data-geology-plan-kind="tunnel"]'); slide('section-marker', 0.75); slide('plan-depth', 3); };
const needs = () => $$('[data-geology-tunnel-rock]').map((e) => e.dataset.geologyTunnelRock).map((k) => [k, P.TUNNEL_NEEDS[k].need]);
const pick = (k, v) => click(`[data-geology-tunnel-support="${k}:${P.TUNNEL_SUPPORTS[v].id}"]`);
const state = () => $('[data-geology-tunnel]').dataset.geologyTunnel, cost = () => Number($('[data-geology-tunnel-cost]').dataset.geologyTunnelCost);

describe('the model', () => {
  it('has an answer and a reason for every solid rock', () => {
    Object.keys(P.FORMATION_ROCKS).filter((k) => k !== 'freshWater').forEach((k) => { expect(P.TUNNEL_NEEDS[k], k).toBeTruthy(); expect([0, 1, 2]).toContain(P.TUNNEL_NEEDS[k].need); expect(P.TUNNEL_NEEDS[k].why.length).toBeGreaterThan(30); });
    expect(P.TUNNEL_NEEDS.crystalline.need).toBe(0); expect(P.TUNNEL_NEEDS.riverSandstone.need).toBe(1); expect(P.TUNNEL_NEEDS.faultRock.need).toBe(2);
    expect(P.TUNNEL_SUPPORTS.map((s) => s.cost)).toEqual([...P.TUNNEL_SUPPORTS.map((s) => s.cost)].sort((a, b) => a - b));
  });

  it('stretches cover the tunnel from start to end without gaps', () => {
    Object.keys(P.FORMATIONS).filter((id) => id !== 'custom').forEach((id) => { P.setFormation({ id }); const s = bores(5); expect(s[0].from, id).toBe(0); expect(s[s.length - 1].to, id).toBeCloseTo(10.5, 6); s.forEach((x, i) => { if (i) { expect(x.from).toBeCloseTo(s[i - 1].to, 9); expect(x.k).not.toBe(s[i - 1].k); } }); });
  });

  it('too weak is not safe, too strong costs more, the right choice is best', () => {
    const none = design({}), good = design(right(none)), strong = design(Object.fromEntries(none.rocks.map((r) => [r.k, 2])));
    expect(none.safe).toBe(false); expect(good).toMatchObject({ safe: true, best: true }); expect(good.cost).toBeCloseTo(good.least, 9); expect(strong).toMatchObject({ safe: true, best: false }); expect(strong.cost).toBeGreaterThan(good.cost); expect(none.cost).toBeLessThan(good.cost);
  });

  it('deeper costs more, and the cheapest level is really the cheapest', () => {
    expect(design({}, 6).down).toBeGreaterThan(design({}, 3).down); const best = P.tunnelCheapest(line(), 10.5, 11); expect(best).toBeTruthy();
    for (let row = 0; row < 11; row++) { const d = P.tunnelDesign(P.tunnelStretches(line(), 10.5, row), null, row); if (d.rocks.length && d.open <= 0.05 && d.water <= 0.05) expect(d.least).toBeGreaterThanOrEqual(best.cost - 1e-6); }
  });

  it('a weak roof drops blocks from above the tunnel, a good one none', () => {
    const b = bores(4), tube = P.excavationPlanCells('tunnel', line(), 10.5, 4), row = P.tunnelLevel(4), fall = P.tunnelFall(line(), 10.5, 4, b, {}); expect(P.tunnelFall(line(), 10.5, 4, b, right(design({})))).toHaveLength(tube.length);
    expect(fall.length).toBeGreaterThan(tube.length); fall.slice(tube.length).forEach((c) => { expect(c.y).toBeLessThan(row); expect(c.y).toBeGreaterThanOrEqual(row - 2); }); expect(new Set(fall.map((c) => c.id)).size).toBe(fall.length);
  });
});

describe('the panel', () => {
  it('asks about every rock and says nothing before the check', () => {
    open(); expect($$('[data-geology-tunnel-rock]').length).toBeGreaterThan(1); expect(state()).toBe('open'); expect($('[data-geology-tunnel-why]')).toBeNull(); expect($('[data-geology-tunnel-tube]')).toBeTruthy();
    $$('[data-geology-tunnel-rock]').forEach((li) => expect(li.querySelectorAll('[aria-pressed="true"]')).toHaveLength(1));
  });

  it('bare rock everywhere fails and gives the reason, the right supports pass', () => {
    open(); click('[data-geology-tunnel-check]'); expect(state()).toBe('unsafe'); const bad = needs().filter((n) => n[1] > 0); expect($$('[data-geology-tunnel-why="falls"]')).toHaveLength(bad.length); expect($(`[data-geology-tunnel-rock="${bad[0][0]}"]`).textContent).toContain(P.TUNNEL_NEEDS[bad[0][0]].why);
    const before = cost(); needs().forEach((n) => pick(n[0], n[1])); expect(state()).toBe('open'); expect(cost()).toBeGreaterThan(before); click('[data-geology-tunnel-check]'); expect(state()).toBe('best'); expect($$('[data-geology-tunnel-why="falls"]')).toHaveLength(0);
  });

  it('rings everywhere are safe but not best, and another level opens the question again', () => {
    open(); needs().forEach((n) => pick(n[0], 2)); click('[data-geology-tunnel-check]'); expect(state()).toBe('safe'); slide('plan-depth', 5); expect(state()).toBe('open');
  });

  it('digging with a weak roof moves more blocks and says so', () => {
    open(); const planned = Number($('[data-geology-plan-kind="tunnel"]').textContent.match(/(\d+) blocks/)[1]); click('[data-geology-dig-plan]'); expect(toasts.join(' ')).toContain('dropped out of a roof that was too weak'); expect(Number(toasts.join(' ').match(/(\d+) blocks moved/)[1])).toBeGreaterThan(planned);
  });

  it('other kinds of dig have no tunnel questions', () => { open(); click('[data-geology-plan-kind="shaft"]'); expect($('[data-geology-tunnel]')).toBeNull(); expect($('[data-geology-tunnel-tube]')).toBeNull(); });
});
