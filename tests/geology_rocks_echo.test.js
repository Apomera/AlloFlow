// Hand lens, postcards, "Name that rock" and the echo picture of stem_tool_geologyexplorer.js.
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; P.setScene('formations'); P.setGrid('standard'); });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; });

function mount(saved) {
  data = { geologyExplorer: Object.assign({ scene: 'formations' }, saved) };
  const fill = (s, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => out.split('{' + k + '}').join(String(v)), s);
  const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb, vars) => fill(fb, vars), addToast() {}, setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel), $$ = (sel) => [...box.querySelectorAll(sel)];
const click = (sel) => { const el = $(sel); expect(el, sel).toBeTruthy(); act(() => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))); };
const picture = (f, traces = 60) => P.withFormation(f, () => { const m = P.sectionModel(P.sectionLine(90, 0), { cols: 180, top: 0 }); return { m, e: P.echoPicture(m, 24, 24, traces) }; });

describe('rock cards', () => {
  it('has a card for every rock of the formations, and none for water', () => {
    const rocks = Object.keys(P.FORMATION_ROCKS).filter((k) => k !== 'freshWater');
    expect(Object.keys(P.ROCK_CARDS).sort()).toEqual(rocks.sort());
    Object.entries(P.ROCK_CARDS).forEach(([k, c]) => { for (const f of ['hint', 'title', 'body', 'position']) expect(c[f], `${k}.${f}`).toMatch(/\S{3}/); expect(c.cm, k).toBeGreaterThan(0); });
  });

  it('draws a lens and a postcard for each, the same every time and without broken numbers', () => {
    Object.entries(P.ROCK_CARDS).forEach(([k, c]) => {
      const lens = P.rockLens(c.lens), card = P.rockPostcard(k);
      expect(lens.length, k).toBeGreaterThan(3); expect(card.items.length, k).toBeGreaterThan(6); expect(card.sky, k).toHaveLength(2);
      [...lens, ...card.items].forEach((s) => { expect(s.d, k).not.toMatch(/NaN|undefined|Infinity/); expect(s.fill, k).toMatch(/^(none|#[0-9a-f]{6})$/i); });
      expect(P.rockLens(c.lens)).toEqual(lens);
    });
  });

  it('opens under the rock buttons for the chosen rock and closes with it', () => {
    mount({ formation: { id: 'folds' } }); expect($('[data-geology-rock-card]')).toBeNull();
    click('[data-geology-section-legend="reefLimestone"]'); expect($('[data-geology-rock-card]').dataset.geologyRockCard).toBe('reefLimestone');
    expect($('[data-geology-rock-card]').textContent).toContain('Great Barrier Reef'); expect($('[data-geology-postcard]')).toBeTruthy();
    click('[data-geology-section-legend="reefLimestone"]'); expect($('[data-geology-rock-card]')).toBeNull();
  });
});

describe('name that rock', () => {
  it('asks for every rock once in twenty rounds, always with four different names', () => {
    const n = Object.keys(P.ROCK_CARDS).length, asked = Array.from({ length: n }, (_, i) => P.rockRound(i));
    expect(new Set(asked.map((r) => r.rock)).size).toBe(n);
    asked.forEach((r) => { expect(new Set(r.options).size).toBe(4); expect(r.options).toContain(r.rock); });
    expect(new Set(asked.map((r) => r.options.indexOf(r.rock))).size).toBeGreaterThan(2);
  });

  it('describes the wrong rock, then shows where the right one formed, and saves it', () => {
    mount({ challengeTab: 'rocks' }); const r = P.rockRound(0), wrong = r.options.find((k) => k !== r.rock);
    expect($('[data-geology-rock-lab] svg[role="img"]').getAttribute('aria-label')).toContain(P.ROCK_CARDS[r.rock].hint);   // the same clue for people who cannot see the picture
    click(`[data-geology-rock-option="${wrong}"]`); expect($('[data-geology-rock-result="wrong"]').textContent).toContain(P.ROCK_CARDS[wrong].hint);
    expect($('[data-geology-rock-result="right"]')).toBeNull();
    click(`[data-geology-rock-option="${r.rock}"]`); expect($('[data-geology-rock-result="right"]').textContent).toContain(P.ROCK_CARDS[r.rock].title);
    expect(data.geologyExplorer.rockLab).toEqual({ n: 1, known: { [r.rock]: 2 } });
    click('[data-geology-rock-next]'); expect($('[data-geology-rock-lab]').dataset.geologyRockLab).toBe('1');
  });
});

describe('echo picture', () => {
  it('echoes grow with the difference between two rocks', () => {
    expect(P.echoOf('reefLimestone', 'reefLimestone')).toBe(0); expect(P.echoOf('darkShale', 'reefLimestone')).toBeGreaterThan(0.3);
    expect(P.echoOf('reefLimestone', 'coalSeam')).toBeCloseTo(-P.echoOf('coalSeam', 'reefLimestone')); expect(Math.abs(P.echoOf('mudstone', 'duneSandstone'))).toBeLessThan(0.1);
    Object.keys(P.FORMATION_ROCKS).forEach((k) => expect(P.echoOf(k, 'crystalline'), k).not.toBeNaN());
  });

  it('puts its dark bands where rocks meet, and hardly any on a steep edge', () => {
    const { m, e } = picture({ id: 'custom', p: P.normalizeEvents([{ e: 'layer', r: 'reefLimestone', a: 3 }, { e: 'layer', r: 'darkShale', a: 3 }]) });
    expect(e.line + e.fill).not.toMatch(/NaN|undefined/);
    const edge = m.cols[90].runs.find((r) => r[0] === 'reefLimestone')[1] * 24, ys = [...e.fill.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].filter((q) => Math.abs(q[2] - edge) < 6);
    expect(ys.length).toBeGreaterThan(100);
    const wide = (f, key) => { const p = picture(f), out = []; for (const area of p.e.fill.split('Z')) { const pts = [...area.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((q) => [+q[1], +q[2]]); if (pts.length) out.push([pts[0][0] / 24, pts[0][1] / 24, Math.max(...pts.map((q) => q[0])) - pts[0][0]]); } return key(out); };
    const shale = { e: 'layer', r: 'darkShale', a: 3 }, layers = P.normalizeEvents([shale, shale]), dike = P.normalizeEvents([shale, shale, { e: 'dike', a: 1, b: 7 }]);
    const near = (list) => Math.max(0, ...list.filter((a) => Math.abs(a[0] - 7) < 1 && a[1] > 1 && a[1] < 4.5).map((a) => a[2]));
    expect(wide({ id: 'custom', p: layers }, near)).toBe(0); expect(wide({ id: 'custom', p: dike }, near)).toBeLessThan(3);
  });

  it('is a curtain in the studio: echoes left of the marker, rock right of it, only for today', () => {
    mount({ formation: { id: 'rift' } }); expect($('[data-geology-echo]')).toBeNull();
    click('[data-geology-echo-toggle]'); expect($('[data-geology-echo] path')).toBeTruthy(); expect($('[data-geology-echo-text]').textContent).toMatch(/echo/i);
    const rects = ['clip', 'clipe'].map((end) => $(`[data-geology-section] [id$="${end}"] rect`)).map((r) => [Number(r.getAttribute('x')), Number(r.getAttribute('width'))]);
    expect(rects[0][0]).toBeCloseTo(rects[1][1]);                               // the rock starts where the echoes end
    click('[data-geology-history-play]'); expect($('[data-geology-echo]')).toBeNull(); expect($('[data-geology-echo-toggle]').disabled).toBe(true);
  });

  it('works as a clue: every case has four sections that differ in the depths told to a screen reader', () => {
    for (let n = 401; n <= 430; n++) { const c = P.mapMatchCase(n); expect(new Set(c.options.map((f) => JSON.stringify(P.edgeDepths(f)))).size, `case ${n}`).toBe(4); }
    mount({ challengeTab: 'match' }); click('[data-geology-match-clue="echo"]'); const c = P.mapMatchCase(401);
    const label = $('[data-geology-match-echo]').getAttribute('aria-label'), option = $(`[data-geology-match-option="${c.answer}"]`).getAttribute('aria-label');
    expect(option.split('West:')[1]).toBe(label.split('West:')[1]);
    click(`[data-geology-match-option="${(c.answer + 1) % 4}"]`); expect($('[data-geology-match-result]').dataset.geologyMatchResult).toBe('wrong');
    click(`[data-geology-match-option="${c.answer}"]`); expect($('[data-geology-match-result]').dataset.geologyMatchResult).toBe('right'); expect(data.geologyExplorer.mapMatch.solved).toBe(1);
  });
});
