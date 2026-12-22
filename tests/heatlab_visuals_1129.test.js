import fs from 'node:fs';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  React, ReactDOMClient, loadTool, makeCtx, resetStemLab,
} from './helpers/stem_widgets_smoke_harness.js';

// STEAM visuals pass, 2026-11-29: the conduction particles, the section 10
// convection cross-section, the section 11 radiation diagram and the phone
// text floor. Every picture is checked against the model that makes the
// numbers on screen.
// Fail-first: HEATLAB_SRC=C:/tmp/steam_visuals_1129/heatlab/start.js npx vitest run tests/heatlab_visuals_1129.test.js --maxWorkers=1
const FILE = process.env.HEATLAB_SRC || 'stem_lab/stem_tool_heatlab.js';
vi.setConfig({ testTimeout: 120000 });

let cfg, M, host, root, previousAct, reduce, frames, mqListeners, texts, fonts, widthCss;

beforeEach(() => {
  previousAct = globalThis.IS_REACT_ACT_ENVIRONMENT;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  resetStemLab();
  window.StemLab.makeBayViewer = () => ({ attach() {}, sync() {}, nudge() {}, zoom() {}, reset() {}, status() { return 'idle'; } });
  reduce = false;
  frames = [];
  mqListeners = new Set();
  texts = [];
  fonts = [];
  widthCss = 0;
  const contexts = new WeakMap();
  vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (kind) {
    if (kind !== '2d') return null;
    if (!contexts.has(this)) {
      const target = {
        canvas: this, measureText: (text) => ({ width: String(text).length * 6.5 }),
        fillText: (text, x, y) => { texts.push({ text: String(text), x, y, font: target._font, canvas: target.canvas }); },
        createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }),
      };
      Object.defineProperty(target, 'font', {
        get() { return target._font; },
        set(v) { target._font = v; fonts.push({ font: v, canvas: target.canvas }); },
      });
      contexts.set(this, new Proxy(target, { get: (t, key) => (key in t ? t[key] : () => {}), set: (t, key, v) => { t[key] = v; return true; } }));
    }
    return contexts.get(this);
  });
  vi.spyOn(window.HTMLCanvasElement.prototype, 'offsetWidth', 'get').mockImplementation(() => widthCss);
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((f) => { frames.push(f); return frames.length; });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  window.matchMedia = (q) => ({
    get matches() { return reduce && /reduce/.test(q); },
    media: q,
    addListener(fn) { mqListeners.add(fn); }, removeListener(fn) { mqListeners.delete(fn); },
    addEventListener(_, fn) { mqListeners.add(fn); }, removeEventListener(_, fn) { mqListeners.delete(fn); },
  });
  cfg = loadTool(FILE, 'heatLab');
  M = cfg.models;
  host = document.createElement('div');
  document.body.appendChild(host);
});

afterEach(() => {
  if (root) React.act(() => root.unmount());
  root = null;
  host?.remove();
  globalThis.IS_REACT_ACT_ENVIRONMENT = previousAct;
  vi.restoreAllMocks();
});

function mount(initial, overrides) {
  const box = { data: null, xp: [], announced: [] };
  function Panel() {
    const [toolData, setToolData] = React.useState(initial || {});
    box.data = toolData;
    return cfg.render(makeCtx(Object.assign({
      toolData, setToolData, theme: 'light', isDark: false, isContrast: false,
      awardXP: (id, pts, why) => box.xp.push([id, pts, why]),
      announceToSR: (msg) => box.announced.push(msg),
    }, overrides || {})));
  }
  React.act(() => {
    root = ReactDOMClient.createRoot(host);
    root.render(React.createElement(Panel));
  });
  box.d = () => (box.data && box.data._heatLab) || {};
  return box;
}
const click = (node) => React.act(() => node.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const sec = (id) => host.querySelector('#htsec-' + id);
const canvas = () => sec('conduction').querySelector('canvas[role="img"]');
let MATS = null;
function materials() {
  if (!MATS) {
    const src = fs.readFileSync(FILE, 'utf8');
    const a = indexOfOrThrow(src, 'var MATERIALS = [', { file: FILE });
    const b = indexOfOrThrow(src, '\n  ];', { from: a, file: FILE });
    MATS = new Function('return ' + src.slice(a + 'var MATERIALS = ['.length - 1, b) + '\n  ]')();
  }
  return MATS;
}
const m = (id) => materials().find((x) => x.id === id);
function runFrame(ts) {
  const list = frames;
  frames = [];
  React.act(() => list.forEach((f) => f(ts)));
}
function setRange(el, value) {
  const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  React.act(() => { set.call(el, String(value)); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
}
const interp = (T, f) => { const pos = f * (T.length - 1), i0 = Math.floor(pos), i1 = Math.min(T.length - 1, i0 + 1); return T[i0] + (T[i1] - T[i0]) * (pos - i0); };

describe('conduction: the particles are the model', () => {
  it('reads every particle temperature off the bar profile, and sizes its jiggle as the square root of kelvin', () => {
    const st = M.raceState();
    M.raceAdvance(st, m('steel'), 250, 60);
    const parts = M.barParticles(st.T, { cols: 30, rows: 2 });
    expect(parts).toHaveLength(60);
    parts.forEach((p) => {
      expect(p.T).toBeCloseTo(interp(st.T, p.f), 9);
      expect(p.amp).toBeCloseTo(Math.sqrt((p.T + 273.15) / 293.15), 12);
    });
    // hot end jiggles more than the cold end, and the 20 C end jiggles at 1
    expect(parts[0].amp).toBeGreaterThan(parts[parts.length - 1].amp);
    expect(M.barParticles(new Float64Array(91).fill(20), { cols: 4, rows: 1 }).every((p) => Math.abs(p.amp - 1) < 1e-12)).toBe(true);
  });

  it('draws, at each moment, the particles of the bar the race model is holding', () => {
    reduce = true;
    mount({ _heatLab: { raceOn: true, matId: 'copper', matBId: 'wood', timeScale: 10 } });
    const el = canvas();
    for (let i = 0; i < 3; i++) React.act(() => el._heatStep());
    const drawn = el._heatParticles();
    const snap = el._heatSnapshot();
    expect(drawn.a.length).toBeGreaterThan(10);
    expect(drawn.b.length).toBeGreaterThan(10);
    // the profile the picture read IS the race model's (its midpoint is the
    // snapshot's), and every particle reads that profile at its own place
    const mid = (drawn.aT.length - 1) / 2;
    expect(drawn.aT[mid]).toBe(snap.a.mid);
    expect(drawn.bT[mid]).toBe(snap.b.mid);
    drawn.a.forEach((p) => expect(p.T).toBeCloseTo(interp(drawn.aT, p.f), 12));
    drawn.b.forEach((p) => expect(p.T).toBeCloseTo(interp(drawn.bT, p.f), 12));
    // and that profile is the heat equation's: an independent run agrees to 0.001 °C
    const fresh = M.raceState();
    M.raceAdvance(fresh, m('copper'), 200, snap.clock);
    drawn.a.forEach((p) => expect(Math.abs(p.T - interp(fresh.T, p.f))).toBeLessThan(1e-3));
    // reduced motion: every particle sits at its home (no jiggle offset)
    drawn.a.concat(drawn.b).forEach((p) => { expect(p.dx).toBe(0); expect(p.dy).toBe(0); });
  });

  it('jiggles when motion is allowed, by an amount that follows the local temperature', () => {
    mount({ _heatLab: { matId: 'copper', hotEnd: 300 } });
    const el = canvas();
    runFrame(1000); runFrame(1600); runFrame(2200);
    const drawn = el._heatParticles().a;
    const moved = drawn.filter((p) => p.dx !== 0 || p.dy !== 0);
    expect(moved.length).toBeGreaterThan(drawn.length / 2);
    drawn.forEach((p) => expect(Math.hypot(p.dx, p.dy)).toBeLessThanOrEqual(p.ampPx * Math.SQRT2 + 1e-9));
    const hot = drawn[0], cold = drawn[drawn.length - 1];
    expect(hot.ampPx / cold.ampPx).toBeCloseTo(hot.amp / cold.amp, 9);
  });

  it('shows the finish in the picture exactly when the model reaches it', () => {
    reduce = true;
    mount({ _heatLab: { raceOn: true, matId: 'copper', matBId: 'aluminium', timeScale: 10 } });
    const el = canvas();
    let n = 0;
    while (n++ < 20) {
      React.act(() => el._heatStep());
      texts.length = 0;
      React.act(() => el._heatDraw());
      const snap = el._heatSnapshot();
      const hits = texts.filter((x) => /^middle hit/.test(x.text));
      expect(hits.length).toBe((snap.a.reach !== null ? 1 : 0) + (snap.b.reach !== null ? 1 : 0));
      const flags = el._heatParticles().finished;
      expect(flags).toEqual({ a: snap.a.reach !== null, b: snap.b.reach !== null });
      if (snap.a.reach !== null && snap.b.reach !== null) break;
    }
    const snap = el._heatSnapshot();
    expect(Math.abs(snap.a.reach - M.midReachTime(m('copper'), 200)) / snap.a.reach).toBeLessThan(0.02);
    expect(Math.abs(snap.b.reach - M.midReachTime(m('aluminium'), 200)) / snap.b.reach).toBeLessThan(0.02);
  });

  it('reveals nothing about the first race before the guess is locked', () => {
    const box = mount({});
    expect(box.d().firstRace == null || box.d().firstRace.stage !== 'done').toBe(true);
    const el = canvas();
    texts.length = 0;
    React.act(() => el._heatDraw());
    const text = sec('conduction').textContent + ' ' + texts.map((x) => x.text).join(' ');
    // one bar only, no times, no "should reach ... sooner" ranking, no second material on the canvas
    expect(el._heatParticles().b).toEqual([]);
    expect(text).not.toMatch(/middle hit|sooner than|reached it in|Wood\s+\d/);
    expect(texts.some((x) => x.text === 'Wood')).toBe(false);
    expect(box.xp).toEqual([]);
  });
});

describe('section 10: the convection cross-section follows the model', () => {
  const pic = () => sec('convection3d').querySelector('[data-ht-vis="convection"]');
  it('draws ten rolls in the 1 cm dish and two in the 10 cm tank, looping at the model speed', () => {
    mount({ _heatLab: { htTopic: 'convection3d', cvFluid: 'water', cvDepth: 0.01, cvPowerExp: 0 } });
    const cv = M.convection({ fluid: 'water', powerW: 1, depthM: 0.01, from: 'below' });
    const p = M.convectionPicture(cv);
    expect(cv.regime).toBe('rolls');
    expect(p.cells).toBe(10);
    expect(pic().getAttribute('data-ht-vis-cells')).toBe('10');
    const motions = pic().querySelectorAll('animateMotion');
    expect(motions.length).toBeGreaterThan(0);
    expect(motions[0].getAttribute('dur')).toBe(p.shownPeriodS.toFixed(2) + 's');
    expect(p.realPeriodS).toBeCloseTo(p.perimeterM / cv.speedMs, 9);
    expect(Number(pic().querySelector('[data-ht-vis-speed]').getAttribute('data-ht-vis-speed'))).toBeCloseTo(p.timeFactor, 3);
    click([...sec('convection3d').querySelectorAll('button')].find((b) => /10 cm tank/.test(b.textContent)));
    expect(pic().getAttribute('data-ht-vis-cells')).toBe('2');
  });

  it('keeps a still layer still, and a layer heated from above still whatever the power', () => {
    mount({ _heatLab: { htTopic: 'convection3d', cvFluid: 'oil', cvDepth: 0.01, cvPowerExp: -1 } });
    expect(M.convection({ fluid: 'oil', powerW: 0.1, depthM: 0.01 }).regime).toBe('conduction');
    expect(pic().getAttribute('data-ht-vis-moving')).toBe('false');
    expect(pic().querySelectorAll('animateMotion')).toHaveLength(0);
    click([...sec('convection3d').querySelectorAll('button')].find((b) => /Heater on top/.test(b.textContent)));
    setRange(host.querySelector('#heat-cv-power'), 2);
    expect(pic().getAttribute('data-ht-vis-moving')).toBe('false');
    expect(pic().textContent).toMatch(/nothing moves/);
  });

  it('draws the loops still under reduced motion, and follows the setting live', () => {
    reduce = true;
    mount({ _heatLab: { htTopic: 'convection3d', cvFluid: 'water', cvDepth: 0.1, cvPowerExp: 0 } });
    expect(pic().querySelectorAll('animateMotion')).toHaveLength(0);
    expect(pic().querySelectorAll('circle').length).toBeGreaterThan(4);
    reduce = false;
    React.act(() => mqListeners.forEach((fn) => fn({ matches: false })));
    expect(pic().querySelectorAll('animateMotion').length).toBeGreaterThan(0);
  });
});

describe('section 11: the radiation diagram is the Stefan-Boltzmann model', () => {
  const pic = () => sec('radiation').querySelector('[data-ht-vis="radiation"]');
  it.each([[-20], [20], [33], [300], [900]])('draws both streams on one scale at %s °C', (T) => {
    mount({ _heatLab: { htTopic: 'radiation', radT: T } });
    const r = M.radiation(T, 20, 1.8, 0.98);
    const big = Math.max(r.emittedW, r.absorbedW);
    expect(Number(pic().getAttribute('data-ht-vis-out'))).toBeCloseTo(r.emittedW / big, 4);
    expect(Number(pic().getAttribute('data-ht-vis-back'))).toBeCloseTo(r.absorbedW / big, 4);
    const label = pic().querySelector('svg').getAttribute('aria-label');
    expect(label).toContain('at ' + T.toLocaleString() + ' °C');
    if (T === 20) expect(pic().textContent).toContain('net 0 W');
  });

  it('plots the model curve and puts the dot on it', () => {
    const p = M.radiationPicture(300, 0.95);
    p.curve.forEach(([T, w]) => expect(w).toBeCloseTo(M.radiation(T, 20, 1.8, 0.95).emittedW, 6));
    expect(p.yMax).toBeCloseTo(M.radiation(900, 20, 1.8, 0.95).emittedW, 6);
    expect(p.model.emittedW / p.yMax).toBeCloseTo(Math.pow(573.15 / 1173.15, 4), 9);
  });
});

describe('phone text and hostile saves', () => {
  it('draws no canvas text under 12 px on a 330 px wide canvas, in every section 1 mode', () => {
    widthCss = 330;
    const box = mount({ _heatLab: { raceOn: true, matId: 'copper', matBId: 'wood' } });
    const el = canvas();
    ['conduction', 'convection', 'radiation'].forEach((mode) => {
      click([...sec('conduction').querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || '') === 'Show ' + mode[0].toUpperCase() + mode.slice(1)));
      fonts.length = 0;
      React.act(() => el._heatDraw());
      const px = fonts.filter((f) => f.canvas === el).map((f) => parseFloat(/(\d+(?:\.\d+)?)px/.exec(f.font)[1]));
      expect(px.length, mode).toBeGreaterThan(0);
      expect(Math.min(...px), mode).toBeGreaterThanOrEqual(12);
    });
    expect(box.d().mode).toBe('radiation');
  });

  it('keeps the line charts at 12 px or more on a phone', () => {
    widthCss = 330;
    mount({ _heatLab: { htTopic: 'conduction' } });
    const chart = sec('conduction').querySelector('[data-ht-probes] canvas');
    fonts.length = 0;
    React.act(() => canvas()._heatDraw());
    const px = fonts.filter((f) => f.canvas === chart).map((f) => parseFloat(/(\d+(?:\.\d+)?)px/.exec(f.font)[1]));
    expect(px.length).toBeGreaterThan(0);
    expect(Math.min(...px)).toBeGreaterThanOrEqual(12);
  });

  it.each([
    [{ radT: NaN, cvPowerExp: 'x', cvDepth: 7, cvFluid: '<b>', probes: 'nope', hotEnd: -1e9 }],
    [{ radT: 1e9, cvPowerExp: Infinity, cvFrom: 5, raceOn: 'yes', matId: 'unobtainium', matBId: null }],
    [{ radT: '33', mode: 'nonsense', firstRace: { stage: 'done', pick: null, a: 'x', b: 'y' } }],
  ])('renders every picture with clean numbers from a hostile save %#', (bad) => {
    ['conduction', 'convection3d', 'radiation'].forEach((topic) => {
      const box = mount({ _heatLab: Object.assign({ htTopic: topic }, bad) });
      const s = sec(topic);
      const vis = [...s.querySelectorAll('[data-ht-vis]')];
      if (topic !== 'conduction') expect(vis.length, topic).toBe(1);
      vis.forEach((v) => {
        expect(v.textContent).not.toMatch(/NaN|Infinity|undefined/);
        expect(v.querySelector('svg').getAttribute('aria-label')).not.toMatch(/NaN|Infinity|undefined/);
      });
      expect(box.xp).toEqual([]);
      React.act(() => root.unmount());
      root = null;
    });
    if (bad.radT === 1e9) {
      mount({ _heatLab: { htTopic: 'radiation', radT: 1e9 } });
      expect(host.querySelector('#heat-radt').value).toBe('900');
    }
  });

  it('awards nothing and changes no mastery data for watching the pictures', () => {
    const box = mount({ _heatLab: { raceOn: true, matId: 'copper', matBId: 'wood' } });
    const before = JSON.stringify(box.d());
    for (let i = 0; i < 6; i++) runFrame(1000 + i * 250);
    expect(box.xp).toEqual([]);
    expect(JSON.stringify(box.d())).toBe(before);
  });
});
