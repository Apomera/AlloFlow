// Baking Lab visuals pass (2026-11-29): the mixing cup, jar, gluten network, pan time-lapse,
// oven cutaway and caramel observation map are all drawn from the tool's own model. These tests
// pin three things: (1) a picture's numbers equal the model's numbers, (2) an animation's last
// frame is the settled picture and reduced motion goes straight to it, (3) the bugs fixed on the
// way (a saved "running" flag that locked the Mix button; action buttons that announced the
// result while a Predict-Before-Bake prediction was still locked).
//
// BK_TOOL_FILE lets the same file run against an older copy of the tool to show what was red.

import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadTool, resetStemLab, makeCtx, renderTool, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const { act } = require(resolve(process.cwd(), 'desktop/web-app/node_modules', 'react-dom/test-utils'));
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const TOOL_FILE = process.env.BK_TOOL_FILE || 'stem_lab/stem_tool_bakingscience.js';
const SRC = readFileSync(resolve(process.cwd(), TOOL_FILE), 'utf8');

let cfg, E, V;
beforeAll(() => {
  resetStemLab();
  cfg = loadTool(TOOL_FILE, 'bakingScience');
  E = window.BakingSciencePure;
  V = window.BakingScienceVisuals;
});

// ── a clock the test owns: requestAnimationFrame only fires when tick() is called ──
let now, queue, nextId, cancelled, mounted;
function installClock() {
  now = 1000; queue = new Map(); nextId = 1; cancelled = [];
  const raf = (cb) => { const id = nextId++; queue.set(id, cb); return id; };
  const caf = (id) => { cancelled.push(id); queue.delete(id); };
  window.requestAnimationFrame = raf; globalThis.requestAnimationFrame = raf;
  window.cancelAnimationFrame = caf; globalThis.cancelAnimationFrame = caf;
}
function tick(ms) {
  now += ms;
  const cbs = [...queue.values()];
  queue.clear();
  act(() => { cbs.forEach((cb) => cb(now)); });
}
function advance(total, step = 50) { for (let t = 0; t < total; t += step) tick(step); }

function mount(seed, extra) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const spies = { toasts: [], xp: [], sr: [] };
  let latest = null, setter = null;
  function Harness() {
    const st = React.useState({ bakingScience: seed || {} });
    latest = st[0]; setter = st[1];
    const ctx = makeCtx(Object.assign({
      toolData: st[0], setToolData: st[1],
      addToast: (m) => { spies.toasts.push(String(m)); },
      awardXP: (...a) => { spies.xp.push(a); },
      announceToSR: (m) => { spies.sr.push(String(m)); },
    }, extra || {}));
    return cfg.render(ctx);
  }
  act(() => { root.render(React.createElement(Harness)); });
  const api = {
    host, spies,
    data: () => latest.bakingScience,
    patch: (p) => act(() => { setter((prev) => Object.assign({}, prev, { bakingScience: Object.assign({}, prev.bakingScience, p) })); }),
    button: (text) => [...host.querySelectorAll('button')].find((b) => (b.textContent || '').includes(text)),
    click: (text) => { const b = api.button(text); if (!b) throw new Error('no button: ' + text); act(() => { b.click(); }); return b; },
    stage: () => host.querySelector('[data-bk-stage]'),
    unmount: () => { act(() => { root.unmount(); }); host.remove(); },
  };
  mounted.push(api);
  return api;
}

beforeEach(() => { installClock(); mounted = []; delete window.matchMedia; });
afterEach(() => { mounted.forEach((m) => { try { m.unmount(); } catch (e) { /* already gone */ } }); delete window.matchMedia; });

const AMOUNTS = [10, 25, 40, 50, 55, 60, 75, 90, 100];

describe('pure scenes: the picture equals the model', () => {
  it('exposes the scene functions and uses no Math.random inside the visuals block', () => {
    expect(typeof V.leavenScene).toBe('function');
    const a = SRC.indexOf('// <bk-visuals-block>'), b = SRC.indexOf('// </bk-visuals-block>');
    expect(a).toBeGreaterThan(-1);
    expect(b).toBeGreaterThan(a);
    expect(SRC.slice(a, b)).not.toMatch(/Math\.random|Date\.now|setInterval\(/);
  });

  it('leavening: the last frame shows exactly the model CO2, lift level and a bubble count that follows it', () => {
    const C = V.CUP;
    for (const acid of E.ACIDS) for (const base of E.BASES) for (const amt of AMOUNTS) {
      const m = E.computeLeavening(acid.id, base.id, amt);
      const end = V.leavenScene(m, 1);
      const tag = acid.id + '+' + base.id + '@' + amt;
      expect(end.co2Now, tag).toBe(m.yieldPct);
      expect(end.levelY, tag).toBeCloseTo(C.startY - (m.yieldPct / 100) * (C.startY - C.fullY), 1);
      expect(end.bubbles.length, tag).toBe(Math.round(m.yieldPct / 100 * 30));
      expect(end.bubbles.length, tag).toBe(end.bubbleTotal);
      for (const bb of end.bubbles) {
        expect(bb.y - bb.r, tag).toBeGreaterThanOrEqual(end.levelY);
        expect(bb.y + bb.r, tag).toBeLessThanOrEqual(C.bottom);
        expect(bb.x - bb.r, tag).toBeGreaterThanOrEqual(C.x0);
        expect(bb.x + bb.r, tag).toBeLessThanOrEqual(C.x1);
      }
      const start = V.leavenScene(m, 0);
      expect(start.co2Now, tag).toBe(0);
      expect(start.bubbles.length, tag).toBe(0);
      let prev = 0;
      for (let p = 0; p <= 1.0001; p += 0.05) {
        const sc = V.leavenScene(m, p);
        expect(sc.co2Now, tag + ' p=' + p.toFixed(2)).toBeGreaterThanOrEqual(prev);
        expect(sc.co2Now).toBeLessThanOrEqual(m.yieldPct);
        prev = sc.co2Now;
      }
    }
  });

  it('leavening: the four cases the model tells apart look different', () => {
    const noAcid = E.computeLeavening('none_acid', 'baking_soda', 60);
    const soda = E.computeLeavening('lemon', 'baking_soda', 60);
    const powder = E.computeLeavening('none_acid', 'baking_powder', 50);
    const yeast = E.computeLeavening('none_acid', 'yeast', 65);
    expect(V.leavenKind(noAcid)).toBe('noacid');
    expect(V.leavenKind(soda)).toBe('fizz');
    expect(V.leavenKind(powder)).toBe('double');
    expect(V.leavenKind(yeast)).toBe('yeast');
    // no acid: the model makes no gas, so the cup shows no bubbles and the soda grains stay
    const flat = V.leavenScene(noAcid, 1);
    expect(noAcid.yieldPct).toBe(0);
    expect(flat.bubbles.length).toBe(0);
    expect(flat.grainOpacity).toBe(1);
    expect(V.leavenScene(soda, 1).grainOpacity).toBe(0);
    // double-acting powder: two bursts with a pause, and the heat only comes on for the second
    expect(V.leavenRise('double', 0.3)).toBeCloseTo(0.5, 5);
    expect(V.leavenRise('double', 0.47)).toBeCloseTo(0.5, 5);
    expect(V.leavenScene(powder, 0.4).heatOn).toBe(false);
    expect(V.leavenScene(powder, 0.6).heatOn).toBe(true);
    expect(V.leavenScene(powder, 0.4).phase).toBe('rest');
    expect(V.leavenScene(soda, 0.6).heatOn).toBe(false);
    // yeast is the slow one
    expect(V.leavenRise('yeast', 0.3)).toBeLessThan(V.leavenRise('fizz', 0.3));
    expect(V.LEAVEN_MS.yeast).toBeGreaterThan(V.LEAVEN_MS.fizz);
    // every kind ends complete
    for (const k of ['fizz', 'noacid', 'double', 'yeast']) expect(V.leavenRise(k, 1)).toBe(1);
  });

  it('leavening: the baked slice tier is the model verdict, and an over-leavened slice is sunken', () => {
    const heights = [];
    for (const acid of E.ACIDS) for (const base of E.BASES) for (const amt of AMOUNTS) {
      const m = E.computeLeavening(acid.id, base.id, amt);
      const s = V.crumbSpec(m);
      expect('baking.leavening.verdict_' + s.tier).toBe(m.verdictKey);
      expect(s.over).toBe(m.overLeavened);
      if (m.overLeavened) { expect(s.dip).toBeGreaterThan(0); expect(s.dome).toBe(0); }
      else { expect(s.dip).toBe(0); heights.push([m.yieldPct, s.height, s.holes.length]); }
    }
    heights.sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < heights.length; i++) {
      expect(heights[i][1]).toBeGreaterThanOrEqual(heights[i - 1][1]);
      expect(heights[i][2]).toBeGreaterThanOrEqual(heights[i - 1][2]);
    }
  });

  it('gluten: strands, links and tears come from the model; the stretch test tears at the score', () => {
    const S = V.STRETCH;
    for (let protein = 7; protein <= 15; protein += 0.5) for (const hyd of [30, 45, 65, 75, 110]) for (let knead = 0; knead <= 20; knead++) {
      const m = E.computeGlutenNetwork(protein, hyd, knead);
      const sc = V.glutenScene(m);
      const tag = protein + '/' + hyd + '/' + knead;
      expect(sc.strandCount, tag).toBe(m.strandCount);
      expect(sc.strands.length, tag).toBe(m.strandCount);
      expect(sc.linkCount, tag).toBe(m.crosslinkCount);
      expect(sc.tornCount > 0, tag).toBe(knead > 15);
      expect(sc.strands.filter((s) => s.torn).length, tag).toBe(sc.tornCount);
      expect(sc.drops.length, tag).toBe(Math.round(hyd / 10));
      for (const st of sc.strands) for (const pt of st.pts) {
        expect(pt[0], tag).toBeGreaterThanOrEqual(0);
        expect(pt[0], tag).toBeLessThanOrEqual(V.GLU.W);
        expect(pt[1], tag).toBeGreaterThanOrEqual(V.GLU.top - 2);
        expect(pt[1], tag).toBeLessThanOrEqual(V.GLU.bottom + 2);
      }
      const end = V.stretchScene(m.strength, 1);
      expect(end.score).toBe(m.strength);
      expect((end.tearX - S.x0) / (S.x1 - S.x0) * 100).toBeCloseTo(m.strength, 0);
      expect(end.gripX).toBe(end.tearX);
      expect(end.torn).toBe(m.strength < 100);
      expect(V.stretchScene(m.strength, 0).gripX).toBe(S.x0);
    }
  });

  it('gluten: more kneading lines the strands up (until over-kneading tears them)', () => {
    const spread = (knead) => {
      const sc = V.glutenScene(E.computeGlutenNetwork(13, 65, knead));
      // how far each strand wanders up and down: tangled coils wander, kneaded strands run flat
      return sc.strands.reduce((sum, s) => { const ys = s.pts.map((p) => p[1]); return sum + (Math.max(...ys) - Math.min(...ys)); }, 0) / sc.strands.length;
    };
    expect(spread(0)).toBeGreaterThan(spread(5));
    expect(spread(5)).toBeGreaterThan(spread(10));
    expect(spread(10)).toBeLessThan(6);
    const run = V.glutenRunState(0.3, 8);
    expect(run.phase).toBe('knead');
    expect(run.stretchQ).toBe(0);
    expect(V.glutenRunState(0.6, 8).kneadQ).toBe(1);
    expect(V.glutenRunState(1, 8)).toEqual({ kneadQ: 1, stretchQ: 1, phase: 'done' });
    expect(V.glutenRunState(0.5, 0).phase).toBe('stretch');
  });

  it('emulsion: the settled jar shows the model status (layers when broken, coated drops when lecithin is present)', () => {
    const J = V.JAR, H = J.bottom - J.top;
    for (const goal of E.EMULSION_GOALS) for (const oil of [0, 20, 35, 50, 60, 75, 80, 100]) for (const water of [0, 6, 22, 45, 100]) for (const yolk of [0, 1, 3, 14, 25]) {
      const m = E.computeEmulsion(oil, water, yolk, goal.id);
      const sc = V.emulsionScene(m, 1);
      const tag = goal.id + ':' + oil + '/' + water + '/' + yolk;
      expect(sc.status, tag).toBe(m.status);
      expect(sc.angle, tag).toBe(0);
      expect(sc.empty, tag).toBe(m.total <= 0);
      expect(sc.dropTotal, tag).toBe(m.total > 0 ? Math.round(m.oilPct / 100 * 26) : 0);
      if (m.status === 'broken') {
        expect(sc.layerAlpha, tag).toBe(1);
        expect(sc.oilH, tag).toBeCloseTo(H * m.oilPct / 100, 1);
        for (const d of sc.drops) expect(d.alpha, tag).toBe(0);
      } else {
        expect(sc.layerAlpha, tag).toBe(0);
        for (const d of sc.drops) {
          expect(d.alpha, tag).toBe(1);
          expect(d.coat, tag).toBe(m.hasLecithin ? 1 : 0);
          expect(d.r, tag).toBe(m.status === 'stable' ? 4.2 : 6.4);
          expect(d.x - d.r).toBeGreaterThanOrEqual(J.x0);
          expect(d.x + d.r).toBeLessThanOrEqual(J.x1);
          expect(d.y - d.r).toBeGreaterThanOrEqual(J.top);
          expect(d.y + d.r).toBeLessThanOrEqual(J.bottom);
        }
      }
    }
  });

  it('emulsion: the shake is gentle (under 3 swings a second) and starts from separate layers', () => {
    const m = E.computeEmulsion(80, 6, 14, 'mayo');
    let crossings = 0, last = 0, peak = 0;
    for (let p = 0; p <= 0.42; p += 0.002) {
      const a = V.emulsionScene(m, p).angle;
      peak = Math.max(peak, Math.abs(a));
      if (a !== 0 && last !== 0 && Math.sign(a) !== Math.sign(last)) crossings++;
      if (a !== 0) last = a;
    }
    const seconds = V.EMULSION_MS * 0.42 / 1000;
    expect(crossings / 2 / seconds).toBeLessThan(3);
    expect(peak).toBeLessThanOrEqual(7);
    expect(V.emulsionScene(m, 0).layerAlpha).toBe(1);
    expect(V.emulsionScene(m, 0).phase).toBe('shake');
    expect(V.emulsionScene(m, 0.7).phase).toBe('settle');
  });

  it('browning: every frame of the time-lapse is the engine at that minute, and the rate chart is sampled from the engine', () => {
    for (const food of E.BROWN_FOODS) for (const temp of [150, 210, 250, 300, 350, 400, 450]) for (const mins of [0, 3, 10, 20]) for (const dry of [true, false]) {
      const m = E.computeBrowningBalance(food.id, temp, mins, dry);
      expect(V.browningFrame(food.id, temp, mins, dry, 1).foodColor).toBe(m.foodColor);
      expect(V.browningFrame(food.id, temp, mins, dry, 0.5).foodColor).toBe(E.computeBrowningBalance(food.id, temp, mins / 2, dry).foodColor);
      const strip = V.browningStrip(food.id, temp, mins, dry);
      expect(strip.length).toBe(mins > 0 ? 5 : 1);
      expect(strip[strip.length - 1].color).toBe(m.foodColor);
      expect(strip[strip.length - 1].minute).toBe(mins);
      expect(strip[strip.length - 1].isBurnt).toBe(m.isBurnt);
      expect(strip[strip.length - 1].isPerfect).toBe(m.isPerfect);
      expect(strip[0].color).toBe(E.computeBrowningBalance(food.id, temp, 0, dry).foodColor);
    }
    const pts = V.browningRateCurve('bread', 8, true);
    expect(pts.length).toBe(61);
    for (const pt of pts) {
      const f = E.computeBrowningBalance('bread', pt.t, 8, true);
      expect([pt.m, pt.c, pt.b]).toEqual([f.maillardRate, f.caramelRate, f.burnRate]);
    }
  });

  it('oven: each change in the cut loaf happens at the temperature the tool lists for it', () => {
    const at = (t) => V.ovenLoafSpec(E.ovenEventsAtTemp(t, 'F'));
    const flips = [
      [90, (s) => s.butterMelted], [140, (s) => !s.yeastAlive], [160, (s) => s.proteinSet], [180, (s) => s.crumbSet],
      [285, (s) => s.crust === 'firm'], [310, (s) => s.crust === 'golden'], [340, (s) => s.crust === 'deep'], [400, (s) => s.crust === 'burnt'],
    ];
    for (const [temp, is] of flips) {
      expect(E.OVEN_EVENTS.some((e) => e.temp === temp), 'event ' + temp).toBe(true);
      expect(is(at(temp - 1)), 'below ' + temp).toBe(false);
      expect(is(at(temp)), 'at ' + temp).toBe(true);
    }
    for (const t of [32, 72, 150, 212, 300, 409, 410, 450]) {
      const m = E.ovenEventsAtTemp(t, 'F');
      const s = V.ovenLoafSpec(m);
      expect(s.rise).toBe(m.domeRise);
      expect(s.crustColor).toBe(m.foodColor);
      expect(s.steam).toBe(m.hasSteam);
      expect(s.smoke).toBe(m.hasSmoke);
    }
  });

  it('caramel map: plots only what was logged, never the model, and drops hostile entries', () => {
    expect(V.caramelMapPoints([])).toEqual([]);
    expect(V.caramelMapPoints(null)).toEqual([]);
    const log = [
      { t: 400, m: 15, w: 'dry', stage: 'raw' },          // the model would call this burnt: the map must keep what was logged
      { t: 350, m: 5, w: 'dry', stage: 'perfect' },
      { t: 350, m: 5, w: 'wet', stage: 'light' },
      { t: 'x', m: 3, w: 'dry', stage: 'raw' }, { t: 300, m: NaN, w: 'dry', stage: 'raw' },
      { t: 300, m: 3, w: 'dry', stage: '<b>' }, null, 'junk', { t: 9999, m: -4, w: 'dry', stage: 'burnt' },
    ];
    const pts = V.caramelMapPoints(log);
    expect(pts.map((p) => p.stage)).toEqual(['raw', 'perfect', 'light', 'burnt']);
    expect(E.computeCaramelStage(400, 15, 'dry').stage).toBe('burnt');
    // same settings logged dry and wet sit side by side instead of hiding each other
    expect(pts[2].x - pts[1].x).toBe(12);
    expect(pts[2].y).toBe(pts[1].y);
    expect(pts[2].wet).toBe(true);
    // out-of-range values are clamped onto the plot
    const M = V.CMAP;
    expect(pts[3].x).toBeLessThanOrEqual(M.x1 + 6);
    expect(pts[3].y).toBe(M.y0);
  });
});

describe('rendered stations', () => {
  it('every station renders its picture in all three themes without throwing', () => {
    for (const sub of ['leavening', 'emulsion', 'gluten', 'browning', 'oven', 'caramelHunt']) {
      for (const theme of [{}, { isDark: true }, { isContrast: true }]) {
        const html = renderTool('bakingScience', { bakingScience: { subtool: sub } }, theme);
        expect(html.length, sub).toBeGreaterThan(2000);
        if (sub === 'oven') expect(html).toContain('data-bk-oven-crust="pale"');
        else if (sub === 'caramelHunt') expect(html).toContain('data-bk-caramel-map="0"');
        else expect(html).toContain('data-bk-stage="' + sub + '"');
      }
    }
  });

  it('new picture text carries an English fallback and is at least 12 units tall in a 300-wide drawing', () => {
    const a = SRC.indexOf('// <bk-visuals-block>'), b = SRC.indexOf('// </bk-visuals-block>');
    const block = SRC.slice(a, b);
    const calls = block.match(/tr\('stem\.bakingscience\.viz_[a-z0-9_]+'[^)]{0,6}/g) || [];
    expect(calls.length).toBeGreaterThan(40);
    for (const c of calls) expect(c, c).toMatch(/^tr\('stem\.bakingscience\.viz_[a-z0-9_]+', ['{]/);
    const sizes = [...block.matchAll(/fontSize: ([0-9.]+)/g)].map((m) => Number(m[1]));
    expect(sizes.length).toBeGreaterThan(20);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(12);
  });

  it('oven: the cutaway and its state chips follow the slider', () => {
    const html = renderTool('bakingScience', { bakingScience: { subtool: 'oven', ovenTemp: 320 } });
    expect(html).toContain('data-bk-oven-crust="golden"');
    expect(html).toContain('butter melted|yeast dead|crumb set|crust golden|steam');
    expect(html).toContain('Now: Maillard browning');
    const cold = renderTool('bakingScience', { bakingScience: { subtool: 'oven', ovenTemp: 72 } });
    expect(cold).toContain('butter solid|yeast alive|crumb still soft dough|crust pale');
    expect(cold).not.toContain('Now: ');
  });

  it('caramel discovery: the map is empty until the student logs, whatever stage the pan shows', () => {
    const raw = renderTool('bakingScience', { bakingScience: { subtool: 'caramelHunt', caramelHunt: { temp: 220, time: 1, moisture: 'wet' } } });
    const burnt = renderTool('bakingScience', { bakingScience: { subtool: 'caramelHunt', caramelHunt: { temp: 400, time: 15, moisture: 'dry' } } });
    for (const html of [raw, burnt]) {
      expect(html).toContain('data-bk-caramel-map="0"');
      expect(html).not.toContain('data-bk-map-point');
      expect(html).toContain('Log an observation to plot it here.');
    }
    const logged = renderTool('bakingScience', { bakingScience: { subtool: 'caramelHunt', caramelHunt: { temp: 300, time: 5, moisture: 'dry', log: [{ t: 340, m: 4, w: 'dry', stage: 'light' }, { t: 400, m: 12, w: 'dry', stage: 'burnt' }] } } });
    expect(logged).toContain('data-bk-caramel-map="2"');
    expect((logged.match(/data-bk-map-point=/g) || []).length).toBe(2);
    expect(logged).toContain('no reveal');
  });
});

describe('running a simulation', () => {
  const co2 = (m) => Number(m.host.querySelector('[data-bk-co2]').getAttribute('data-bk-co2'));
  const progress = (m) => m.stage().getAttribute('data-bk-progress');

  it('a saved "running" flag from an interrupted run no longer locks the Mix button', () => {
    const m = mount({ subtool: 'leavening', leavRunning: true });
    const btn = m.button('Mix & React');
    expect(btn, 'Mix & React button').toBeTruthy();
    expect(btn.disabled).toBe(false);
  });

  it('Mix & React plays the reaction from zero and ends on the model result, then counts the run once', () => {
    const m = mount({ subtool: 'leavening', leavAcid: 'lemon', leavBase: 'baking_soda', leavAmount: 60 });
    const model = E.computeLeavening('lemon', 'baking_soda', 60);
    expect(progress(m)).toBe('settled');
    expect(co2(m)).toBe(model.yieldPct);
    expect(m.host.querySelector('[data-bk-slice]').getAttribute('data-bk-slice')).toBe(model.verdictKey.split('verdict_')[1]);
    m.click('Mix & React');
    tick(16);
    expect(progress(m)).toBe('running');
    expect(co2(m)).toBe(0);
    expect(m.button('Skip to the result')).toBeTruthy();
    expect(m.host.querySelector('[data-bk-slice]')).toBeNull();          // the baked slice waits for the end
    expect(m.spies.sr.length).toBe(0);                                   // nothing announced before it ends
    let prev = 0;
    for (let t = 0; t < V.LEAVEN_MS.fizz - 200; t += 100) {
      tick(100);
      expect(co2(m)).toBeGreaterThanOrEqual(prev);
      prev = co2(m);
    }
    expect(prev).toBeGreaterThan(0);
    expect(progress(m)).toBe('running');
    advance(400);
    expect(progress(m)).toBe('settled');
    expect(co2(m)).toBe(model.yieldPct);
    expect(m.button('Mix & React')).toBeTruthy();
    expect(m.data()._bakingExt.leaveningRuns).toBe(1);
    expect(m.spies.xp).toEqual([['bakingScience', 10, 'Mixed a leavening reaction']]);
    expect(m.spies.sr.join(' ')).toContain(model.yieldPct + ' percent rise');
    expect(queue.size).toBe(0);                                          // the loop stopped itself
    // a second run of the same mix replays but earns nothing new
    m.click('Mix & React');
    advance(V.LEAVEN_MS.fizz + 200);
    expect(progress(m)).toBe('settled');
    expect(m.data()._bakingExt.leaveningRuns).toBe(1);
    expect(m.spies.xp.length).toBe(1);
  });

  it('the button skips to the result while a run is playing', () => {
    const m = mount({ subtool: 'leavening', leavAcid: 'none_acid', leavBase: 'yeast', leavAmount: 65 });
    const model = E.computeLeavening('none_acid', 'yeast', 65);
    m.click('Mix & React');
    advance(600);
    expect(progress(m)).toBe('running');
    expect(co2(m)).toBeLessThan(model.yieldPct);
    m.click('Skip to the result');
    tick(16);
    expect(progress(m)).toBe('settled');
    expect(co2(m)).toBe(model.yieldPct);
    expect(m.data()._bakingExt.leaveningRuns).toBe(1);
  });

  it('reduced motion (host flag or system setting) shows the finished result at once, complete', () => {
    const model = E.computeLeavening('none_acid', 'baking_powder', 50);
    const viaHost = mount({ subtool: 'leavening', leavAcid: 'none_acid', leavBase: 'baking_powder', leavAmount: 50 }, { reduceMotion: true });
    viaHost.click('Mix & React');
    expect(progress(viaHost)).toBe('settled');
    expect(co2(viaHost)).toBe(model.yieldPct);
    expect(viaHost.host.querySelector('[data-bk-slice]')).toBeTruthy();
    expect(viaHost.data()._bakingExt.leaveningRuns).toBe(1);
    expect(queue.size).toBe(0);
    viaHost.unmount();

    window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
    const viaOs = mount({ subtool: 'leavening', leavAcid: 'none_acid', leavBase: 'baking_powder', leavAmount: 50 });
    viaOs.click('Mix & React');
    expect(progress(viaOs)).toBe('settled');
    expect(co2(viaOs)).toBe(model.yieldPct);
    expect(queue.size).toBe(0);
  });

  it('reduced motion is read live: switching it on mid-run jumps to the finished result', () => {
    const listeners = [];
    const mq = { matches: false, addEventListener: (ev, fn) => listeners.push(fn), removeEventListener: (ev, fn) => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); } };
    window.matchMedia = () => mq;
    const m = mount({ subtool: 'leavening', leavAcid: 'none_acid', leavBase: 'yeast', leavAmount: 65 });
    expect(listeners.length).toBe(1);
    m.click('Mix & React');
    advance(500);
    expect(progress(m)).toBe('running');
    mq.matches = true;
    act(() => { listeners.forEach((fn) => fn()); });
    tick(16);
    expect(progress(m)).toBe('settled');
    expect(co2(m)).toBe(E.computeLeavening('none_acid', 'yeast', 65).yieldPct);
    m.unmount();
    expect(listeners.length).toBe(0);                                     // the media listener is removed on unmount
  });

  it('leaving the station mid-run cancels the loop; coming back finishes the run once', () => {
    const m = mount({ subtool: 'leavening', leavAcid: 'lemon', leavBase: 'baking_soda', leavAmount: 60 });
    m.click('Mix & React');
    advance(500);
    expect(queue.size).toBe(1);
    m.patch({ subtool: 'gluten' });
    expect(queue.size).toBe(0);
    expect(cancelled.length).toBeGreaterThan(0);
    advance(V.LEAVEN_MS.fizz + 500);
    expect((m.data()._bakingExt || {}).leaveningRuns || 0).toBe(0);
    m.patch({ subtool: 'leavening' });
    advance(V.LEAVEN_MS.fizz + 500);
    expect(progress(m)).toBe('settled');
    expect(m.data()._bakingExt.leaveningRuns).toBe(1);
    expect(m.button('Mix & React').disabled).toBe(false);
  });

  it('unmounting the tool mid-run cancels the animation frame', () => {
    const m = mount({ subtool: 'emulsion', emulOil: 80, emulWater: 6, emulYolk: 14, emulGoal: 'mayo' });
    m.click('Shake & check');
    advance(300);
    expect(queue.size).toBe(1);
    m.unmount();
    expect(queue.size).toBe(0);
  });

  it('emulsion: the verdict toast and credit come when the jar settles, not on the click', () => {
    const m = mount({ subtool: 'emulsion', emulOil: 80, emulWater: 6, emulYolk: 14, emulGoal: 'mayo' });
    const status = () => m.host.querySelector('[data-bk-status]').getAttribute('data-bk-status');
    expect(status()).toBe('stable');
    m.click('Shake & check');
    tick(16);
    expect(status()).toBe('shaking');
    expect(m.spies.toasts.length).toBe(0);
    advance(V.EMULSION_MS + 200);
    expect(status()).toBe('stable');
    expect(m.spies.toasts.length).toBe(1);
    expect(m.spies.toasts[0]).toContain('Stable');
    expect(m.data()._bakingExt.emulsionsSolvedIds).toEqual(['mayo']);
    expect(m.spies.xp).toEqual([['bakingScience', 15, 'Stabilized Mayonnaise']]);
  });

  it('browning: mid-cook the pan shows the engine color for that minute, and the verdict waits for the end', () => {
    const seed = { subtool: 'browning', brownFood: 'bread', brownTemp: 380, brownTime: 10, brownDry: true };
    const m = mount(seed);
    const color = () => m.host.querySelector('[data-bk-food-color]').getAttribute('data-bk-food-color');
    const final = E.computeBrowningBalance('bread', 380, 10, true);
    expect(color()).toBe(final.foodColor);
    m.click('Cook it');
    tick(16);                       // the loop's clock starts on this frame
    advance(V.BROWNING_MS / 2, 50);
    const minute = Number(m.host.querySelector('[data-bk-minute]').getAttribute('data-bk-minute'));
    expect(minute).toBeGreaterThan(4);
    expect(minute).toBeLessThan(6);
    expect(color()).toBe(E.computeBrowningBalance('bread', 380, 10 * (now - 1016) / V.BROWNING_MS, true).foodColor);
    expect(m.spies.toasts.length).toBe(0);
    expect(m.host.querySelectorAll('[data-bk-swatch="pending"]').length).toBe(2);
    advance(V.BROWNING_MS / 2 + 200);
    expect(color()).toBe(final.foodColor);
    expect(m.host.querySelectorAll('[data-bk-swatch="pending"]').length).toBe(0);
    expect(m.spies.toasts.length).toBe(1);
    expect(m.data()._bakingExt.browningAttempts).toBe(1);
  });

  it('gluten: the kneading replay counts up to the model score and ends on the settled picture', () => {
    const m = mount({ subtool: 'gluten', glutenProtein: 13, glutenHydration: 70, glutenKnead: 8 });
    const score = () => Number(m.host.querySelector('[data-bk-score]').getAttribute('data-bk-score'));
    const final = E.computeGlutenNetwork(13, 70, 8);
    expect(score()).toBe(final.strength);
    expect(m.host.querySelector('[data-bk-tear]').getAttribute('data-bk-tear')).toBe(String(final.strength));
    m.click('Knead and stretch');
    tick(16);
    expect(score()).toBe(E.computeGlutenNetwork(13, 70, 0).strength);
    expect(m.host.querySelector('[data-bk-tear]')).toBeNull();
    let prev = 0;
    for (let t = 0; t < V.GLUTEN_MS * 0.6; t += 200) { tick(200); expect(score()).toBeGreaterThanOrEqual(prev); prev = score(); }
    advance(V.GLUTEN_MS);
    expect(score()).toBe(final.strength);
    expect(m.host.querySelector('[data-bk-tear]').getAttribute('data-bk-tear')).toBe(String(final.strength));
    expect(m.spies.xp.length).toBe(0);                                    // watching earns nothing
  });
});

describe('Predict-Before-Bake stays sealed until the prediction is locked in', () => {
  const locked = (sub, setup) => Object.assign({ subtool: sub, predictMode: { [sub]: true }, predictIdx: { [sub]: 0 }, predictChoice: { [sub]: null }, predictRevealed: { [sub]: false } }, setup);

  it.each([
    ['leavening', 'Mix & React'],
    ['emulsion', 'Shake & check'],
    ['browning', 'Cook it'],
  ])('%s: the action button cannot reveal the outcome while the prediction is locked', async (sub, label) => {
    const ch = E.getPredictChallenges(sub)[0];
    const m = mount(locked(sub, ch.setup));
    expect(m.stage(), 'picture hidden while locked').toBeNull();
    const btn = m.button(label);
    expect(btn, label).toBeTruthy();
    act(() => { btn.click(); });
    advance(7000);
    // The old leavening button announced the result from a 1.6 s timer, so wait past it.
    if (sub === 'leavening') await act(async () => { await new Promise((r) => setTimeout(r, 1750)); });
    expect(m.spies.toasts).toEqual([]);
    expect(m.spies.sr).toEqual([]);
    expect(m.spies.xp).toEqual([]);
    expect(btn.disabled).toBe(true);
  });

  it('locking in a prediction replays the test in the picture without counting it as a run', () => {
    const ch = E.getPredictChallenges('leavening')[0];
    const m = mount(locked('leavening', ch.setup));
    const opts = E.getShuffledPredictOptions(ch.id, 'baking-lab-v1');
    const right = opts.find((o) => o.correct);
    m.click(right.text.slice(0, 30));
    m.click('Lock Prediction');
    expect(m.stage()).toBeTruthy();
    tick(16);
    expect(m.stage().getAttribute('data-bk-progress')).toBe('running');
    advance(7000);
    expect(m.stage().getAttribute('data-bk-progress')).toBe('settled');
    expect((m.data()._bakingExt || {}).leaveningRuns || 0).toBe(0);
    expect(m.spies.xp.map((x) => x[2])).toEqual(['Predicted ' + ch.title]);
    expect(m.spies.sr.join(' ')).not.toContain('Reaction complete');
  });
});
