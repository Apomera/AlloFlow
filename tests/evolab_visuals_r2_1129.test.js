// @vitest-environment jsdom
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// EvoLab visuals pass 2 (2026-11-29): the five 2D simulator canvases (Selection Sandbox,
// Antibiotic, Trait Divergence, Coevolution, Climate Pressure) now size their buffer from the
// measured box x devicePixelRatio, draw text at 12 CSS px or more, add a shape cue to color,
// stop their loop under reduced motion after one complete frame, and clean up on unmount.
// The canvas is a recording stub: every fillText is logged with its CSS size
// (font px x transform scale / devicePixelRatio).
// Fail-first: EVOLAB_VISUALS_SRC=C:/tmp/steam_visuals_1129/evolab/start_r2.js runs this file on
// the tool as it was before this pass.
const SRC = process.env.EVOLAB_VISUALS_SRC || 'stem_lab/stem_tool_evolab.js';
const { act } = React;
const VIEWS = [
  { view: 'selectionSandbox', LH: 280 },
  { view: 'antibioticLab', LH: 240 },
  { view: 'speciation', LH: 280 },
  { view: 'coevolution', LH: 280 },
  { view: 'climatePressure', LH: 280 },
];

let reduce = false, motionListeners = [], frames, nextId, clock, cancelled, ros, boxW, xp;
function stubMotion(r) {
  reduce = r; motionListeners = [];
  window.matchMedia = (q) => {
    const rm = /reduced-motion/.test(q);
    return { get matches() { return rm ? reduce : false; }, media: q, addEventListener(t, fn) { if (rm) motionListeners.push(fn); }, removeEventListener() {}, addListener(fn) { if (rm) motionListeners.push(fn); }, removeListener() {} };
  };
}
function setMotion(r) { reduce = r; motionListeners.forEach((fn) => fn({ matches: r })); }
function fakeCtx() {
  const st = { a: 1, font: '10px sans-serif', texts: [], ops: {} };
  const px = () => parseFloat(/([\d.]+)px/.exec(st.font)[1]);
  const log = (s) => st.texts.push({ text: String(s), css: px() * st.a / (window.devicePixelRatio || 1) });
  const base = {
    setTransform(a) { st.a = a; },
    measureText(s) { return { width: String(s).length * px() * 0.6 }; },
    fillText: log, strokeText: log,
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
  };
  return new Proxy(base, {
    get(o, k) {
      if (k === '__st') return st;
      if (k === 'font') return st.font;
      if (k in o) return o[k];
      if (typeof k === 'symbol') return undefined;
      return () => { st.ops[k] = (st.ops[k] || 0) + 1; };
    },
    set(o, k, v) { if (k === 'font') st.font = String(v); else o[k] = v; return true; },
  });
}
function stubBrowser() {
  frames = new Map(); nextId = 0; clock = 1000; cancelled = []; ros = [];
  window.requestAnimationFrame = globalThis.requestAnimationFrame = (fn) => { frames.set(++nextId, fn); return nextId; };
  window.cancelAnimationFrame = globalThis.cancelAnimationFrame = (id) => { cancelled.push(id); frames.delete(id); };
  class FakeRO { constructor(cb) { this.cb = cb; this.targets = []; this.disc = 0; ros.push(this); } observe(el) { this.targets.push(el); } unobserve() {} disconnect() { this.disc++; } }
  window.ResizeObserver = globalThis.ResizeObserver = FakeRO;
  Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true, writable: true });
  window.HTMLCanvasElement.prototype.getContext = function () { if (!this.__fake) this.__fake = fakeCtx(); return this.__fake; };
  window.HTMLCanvasElement.prototype.getBoundingClientRect = function () { return { width: boxW, height: 100, top: 0, left: 0, right: boxW, bottom: 100, x: 0, y: 0 }; };
}
function flush(n = 1) {
  for (let k = 0; k < n; k++) {
    const list = [...frames.values()];
    frames.clear();
    clock += 16;
    act(() => { list.forEach((fn) => fn(clock)); });
  }
}
function load({ reduceMotion = false, width = 358 } = {}) {
  boxW = width;
  stubMotion(reduceMotion);
  stubBrowser();
  window.localStorage.clear();
  resetStemLab();
  loadTool(SRC, 'evoLab');
}
function mount(view) {
  const cfg = window.StemLab._registry.evoLab;
  const container = document.createElement('div');
  document.body.appendChild(container);
  xp = vi.fn();
  function Host() {
    const [toolData, setToolData] = React.useState({ evoLab: { view } });
    const ctx = makeCtx({ toolData, awardXP: xp, update(id, key, val) { setToolData((prev) => Object.assign({}, prev, { [id]: Object.assign({}, prev[id] || {}, { [key]: val }) })); } });
    return cfg.render(ctx);
  }
  const root = ReactDOMClient.createRoot(container);
  act(() => root.render(React.createElement(Host)));
  return { container, root, canvas: container.querySelector('canvas') };
}
const click = (el) => act(() => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })));
const btn = (c, text) => [...c.querySelectorAll('button')].find((b) => ((b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '')).includes(text));
const setRange = (el, v) => act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new window.Event('input', { bubbles: true })); el.dispatchEvent(new window.Event('change', { bubbles: true })); });
const st = (canvas) => canvas.__fake.__st;
const freshTexts = (canvas) => { st(canvas).texts = []; st(canvas).ops = {}; };

beforeEach(() => { document.body.innerHTML = ''; load(); });
afterEach(() => { document.body.innerHTML = ''; });

describe('pure sizing helpers', () => {
  it('buffer = CSS width x devicePixelRatio; a narrow box adds a status strip under the world', () => {
    const P = window.__evoCanvasPure;
    const L = P.layout(358, 800, 280, 2, 3);
    expect(L.bw).toBe(1074);
    expect(L.worldH).toBe(Math.round(280 * 358 / 800));
    expect(L.cssH).toBe(L.worldH + 2 * 18 + 10);
    expect(L.bh).toBe(Math.round(L.cssH * 3));
    const wide = P.layout(1118, 800, 280, 2, 1);
    expect(wide.narrow).toBe(false);
    expect(wide.cssH).toBe(Math.round(280 * 1118 / 800)); // status sits on the world on a wide box
    expect(P.layout(0, 800, 280, 1, NaN).cssW).toBe(800); // unmeasured box falls back to the world width
    expect(P.layout(358, 800, 280, 1, 9).dpr).toBe(3); // devicePixelRatio capped
  });
  it('fonts never render under 12 CSS px, and a wide box keeps the drawn size', () => {
    const P = window.__evoCanvasPure;
    for (const w of [240, 320, 358, 500, 700, 1118, 2400]) {
      const L = P.layout(w, 800, 280, 1, 2);
      for (const px of [9, 10, 11, 12, 14, 18]) expect(P.fontL(L, px) * L.s).toBeGreaterThanOrEqual(12 - 1e-9);
    }
    const L = P.layout(1118, 800, 280, 0, 1);
    expect(P.fontL(L, 14)).toBe(14);
  });
  it('status lines wrap inside the strip and never start or end on a separator', () => {
    const P = window.__evoCanvasPure;
    const measure = (s) => s.length * 7;
    const out = P.wrapHud([{ text: 'Pop 150 · 30 resist A · 10 resist B · 3 both', at: 'bottom' }], measure, 150);
    expect(out.length).toBeGreaterThan(1);
    out.forEach((l) => { expect(measure(l.text)).toBeLessThanOrEqual(150); expect(l.text).not.toMatch(/^·|·$/); });
    expect(out.map((l) => l.text).join(' ').replace(/ · /g, ' ')).toBe('Pop 150 30 resist A 10 resist B 3 both');
    expect(P.wrapHud('junk', measure, 100)).toEqual([]);
  });
  it('the stage cancels its frame and drops its observer, resize listener and motion subscription', () => {
    const P = window.__evoCanvasPure;
    const canvas = document.createElement('canvas');
    document.body.appendChild(canvas);
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const draw = vi.fn();
    const stage = P.stage(canvas, { LW: 800, LH: 280, step() {}, draw, hud: () => [{ text: 'Generation 4', at: 'bottom' }], busy: () => false });
    expect(frames.size).toBe(1);
    flush(1);
    expect(draw).toHaveBeenCalledTimes(1);
    expect(canvas.width).toBe(716);
    expect(canvas.style.height).toBe(stage.layout.cssH + 'px');
    const ro = ros.find((r) => r.targets.includes(canvas));
    expect(ro).toBeTruthy();
    stage.dispose();
    expect(frames.size).toBe(0);
    expect(cancelled.length).toBeGreaterThan(0);
    expect(ro.disc).toBe(1);
    expect(removeSpy.mock.calls.some((c) => c[0] === 'resize')).toBe(true);
    setMotion(true); setMotion(false);
    expect(frames.size).toBe(0); // no motion listener left to wake it
    removeSpy.mockRestore();
  });
});

describe.each(VIEWS)('$view canvas', ({ view, LH }) => {
  it('phone: buffer = box x DPR, every drawn text >= 12 CSS px, status in a strip under the world', () => {
    const { container, root, canvas } = mount(view);
    flush(2);
    const L = canvas.__evoStage.layout;
    expect(canvas.width).toBe(358 * 2);
    expect(canvas.height).toBe(Math.round(L.cssH * 2));
    expect(canvas.style.height).toBe(L.cssH + 'px');
    expect(L.worldH).toBe(Math.round(LH * 358 / 800));
    expect(L.hudH).toBeGreaterThan(0);
    const texts = st(canvas).texts;
    expect(texts.length).toBeGreaterThan(0);
    texts.forEach((tx) => expect(tx.css, tx.text).toBeGreaterThanOrEqual(12 - 1e-6));
    expect(container.querySelector('[data-evo-key]')).toBeTruthy();
    expect(canvas.getAttribute('role')).toBe('img');
    act(() => root.unmount());
  });
  it('desktop: buffer follows the box, text still >= 12 CSS px, no strip', () => {
    document.body.innerHTML = '';
    load({ width: 1118 });
    const { root, canvas } = mount(view);
    flush(2);
    expect(canvas.width).toBe(1118 * 2);
    expect(canvas.__evoStage.layout.hudH).toBe(0);
    st(canvas).texts.forEach((tx) => expect(tx.css, tx.text).toBeGreaterThanOrEqual(12 - 1e-6));
    act(() => root.unmount());
  });
  it('the loop is cancelled when the student leaves the view and on unmount', () => {
    const { container, root, canvas } = mount(view);
    flush(3);
    expect(frames.size).toBe(1);
    const ro = ros.find((r) => r.targets.includes(canvas));
    click(btn(container, 'Back to EvoLab menu'));
    expect(container.querySelector('canvas')).toBeNull();
    expect(frames.size).toBe(0);
    expect(ro.disc).toBe(1);
    flush(5);
    expect(frames.size).toBe(0);
    act(() => root.unmount());
    // and a plain unmount from inside the view
    const second = mount(view);
    flush(2);
    expect(frames.size).toBe(1);
    act(() => second.root.unmount());
    expect(frames.size).toBe(0);
  });
  it('reduced motion: one complete frame, then the loop stops; turning it off wakes the loop live', () => {
    document.body.innerHTML = '';
    load({ reduceMotion: true });
    const { root, canvas } = mount(view);
    flush(1);
    const s0 = st(canvas);
    expect(frames.size).toBe(0); // stopped after the frame
    expect(s0.texts.length).toBeGreaterThan(0); // the status text was drawn
    expect((s0.ops.fill || 0) + (s0.ops.fillRect || 0)).toBeGreaterThan(5);
    const painted = canvas.__evoStage.frames();
    flush(3);
    expect(canvas.__evoStage.frames()).toBe(painted);
    act(() => setMotion(false));
    expect(frames.size).toBe(1);
    flush(2);
    expect(frames.size).toBe(1);
    act(() => setMotion(true)); // read inside the frame: the next frame is the last
    flush(1);
    expect(frames.size).toBe(0);
    act(() => root.unmount());
  });
  it('watching the animation awards nothing', () => {
    const { root } = mount(view);
    flush(60);
    expect(xp).not.toHaveBeenCalled();
    act(() => root.unmount());
  });
});

describe('what the pictures say', () => {
  it('Selection Sandbox: the shape counts add up to the population the label states', () => {
    const { container, root, canvas } = mount('selectionSandbox');
    flush(1);
    const n = Number(/(\d+) creatures/.exec(canvas.getAttribute('aria-label'))[1]);
    const m = /circles (\d+), diamonds (\d+), triangles (\d+)/.exec(container.querySelector('[data-evo-summary="sandbox"]').textContent);
    expect(Number(m[1]) + Number(m[2]) + Number(m[3])).toBe(n);
    expect(canvas.getAttribute('aria-label')).toContain(m[0]);
    // one marker per creature: diamonds and triangles are closed polygons
    freshTexts(canvas);
    act(() => setMotion(false));
    flush(1);
    expect(st(canvas).ops.closePath || 0).toBeGreaterThanOrEqual(Number(m[2]) + Number(m[3]));
    act(() => root.unmount());
  });
  it('Antibiotic: circles + squares = bacteria, squares = the resistant count', () => {
    const { container, root, canvas } = mount('antibioticLab');
    flush(1);
    const m = /circles (\d+), squares (\d+), blue rings (\d+)/.exec(container.querySelector('[data-evo-summary="antibiotic"]').textContent);
    const n = Number(/with (\d+) bacteria/.exec(canvas.getAttribute('aria-label'))[1]);
    expect(Number(m[1]) + Number(m[2])).toBe(n);
    const pct = Number(/(\d+) percent resistant/.exec(canvas.getAttribute('aria-label'))[1]);
    expect(Math.round(100 * Number(m[2]) / n)).toBe(pct);
    expect(st(canvas).texts.some((t) => /No drug in the dish/.test(t.text))).toBe(true);
    act(() => root.unmount());
  });
  it('Coevolution: predators are triangles, so shape alone tells them from prey', () => {
    const { root, canvas } = mount('coevolution');
    flush(1);
    const preds = Number(/(\d+) red predators/.exec(canvas.getAttribute('aria-label'))[1]);
    expect(preds).toBeGreaterThan(0);
    expect(st(canvas).ops.closePath || 0).toBeGreaterThanOrEqual(preds);
    expect(canvas.getAttribute('aria-label')).toContain('triangles');
    act(() => root.unmount());
  });
  it('Climate: the status line counts generations as they happen (it froze at the mount value)', () => {
    const { container, root, canvas } = mount('climatePressure');
    flush(1);
    for (let i = 0; i < 3; i++) click(btn(container, 'Step 1 Generation'));
    freshTexts(canvas);
    flush(1);
    expect(st(canvas).texts.map((t) => t.text).join(' | ')).toMatch(/Gen 3\b/);
    act(() => root.unmount());
  });
  it('Climate: a creature wears the sky color of the temperature it is built for', () => {
    const P = window.__evoCanvasPure;
    const rgb = (s) => s.match(/\d+/g).map(Number);
    const hot = rgb(P.climateInk(0.9)), cool = rgb(P.climateInk(0.1));
    expect(hot[0]).toBeGreaterThan(hot[2]); // built for heat = red
    expect(cool[2]).toBeGreaterThan(cool[0]); // built for cool = blue
    expect(P.climateInk(0.5)).toBe('rgb(138,91,128)'); // the old sky formula at 0.5: lerp(220,56,.5), lerp(60,122,.5), lerp(35,220,.5)
  });
  it('Climate: a population wiped out to the last creature stays extinct on screen', () => {
    const { container, root, canvas } = mount('climatePressure');
    flush(1);
    setRange(container.querySelector('#evolab-temperature-slider'), 0.95);
    click(btn(container, 'Step 1 Generation'));
    flush(1);
    const label = container.querySelector('canvas').getAttribute('aria-label');
    expect(label).toContain('EXTINCTION OCCURRED');
    expect(label).toMatch(/with 0 creatures/);
    expect(st(canvas).texts.some((t) => /EXTINCTION/.test(t.text))).toBe(true);
    act(() => root.unmount());
  });
  it('Beak Lab: the four stat cards use two columns on a phone (Drought overflowed 390 px)', () => {
    const { container, root } = mount('beakLab');
    const grid = [...container.querySelectorAll('div')].find((d) => /\bgrid\b/.test(d.className) && [...d.children].some((c) => (c.textContent || '').includes('Mean Beak')));
    expect(grid.className).toMatch(/\bgrid-cols-2\b/);
    expect(grid.className).toMatch(/\bsm:grid-cols-4\b/);
    act(() => root.unmount());
  });
});

describe('hostile saved state', () => {
  it('the five simulator views render with malformed saved data', () => {
    const bad = ['abc', 9999, null, {}, [], true];
    for (const { view } of VIEWS) {
      for (const b of bad) {
        expect(() => renderTool('evoLab', { evoLab: { view, evoProgress: b, evoBadges: b } })).not.toThrow();
      }
    }
  });
});
