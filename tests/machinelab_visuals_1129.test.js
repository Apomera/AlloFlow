// Machine Lab visuals pass (2026-11-30): "Forces drawn to scale", one side view per simple-machine bench.
// Before this pass the Machine Shop had no 2D picture of the forces: the station sliders sat far below the 3D
// bench, and the only 2D drawing was the no-WebGL fallback, which was not to scale, carried no values, and coloured
// the wedge's strike (the effort) in the load colour. Now benchFigure() draws each bench from the SAME ma / effort /
// load the readout prints: geometry on one metre scale, arrows on one newton scale. It sits in "Tune this station"
// beside the sliders (3D ready) or in the fallback card (3D not ready), and the effort arrow waits until Prove it has
// checked an answer for the current settings, so the picture never answers the question first.
// Fail-first: ML_VIS_SRC=C:/tmp/steam_visuals_1129/machinelab/start.js runs this file against the pre-pass copy.
import { beforeEach, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.ML_VIS_SRC || 'stem_lab/stem_tool_machinelab.js';
let cfg;
beforeEach(() => { resetStemLab(); cfg = loadTool(FILE, 'machineLab'); });

const M = () => cfg._math;
function fig(benchId, d, showEffort = true) {
  expect(typeof cfg._benchFigure, 'the tool exposes its force-figure geometry').toBe('function');
  const ma = { lever: M().leverMA(d.leverEffortArm, d.leverLoadArm), pulley: M().pulleyMA(d.pulleySegments),
    windlass: M().windlassMA(d.windlassHandleR, d.windlassDrumR), ramp: M().rampMA(d.rampLength, d.rampHeight),
    wedge: M().wedgeMA(d.wedgeLength, d.wedgeThickness), screw: M().screwMA(d.screwHandleR, d.screwPitch) }[benchId];
  const load = d[{ lever: 'leverLoad', pulley: 'pulleyLoad', windlass: 'windlassLoad', ramp: 'rampLoad', wedge: 'wedgeLoad', screw: 'screwLoad' }[benchId]];
  return { f: cfg._benchFigure(benchId, d, { ma, load, effort: M().effortForce(load, ma), showEffort }), ma, load, effort: M().effortForce(load, ma) };
}
const CASES = [
  ['lever', { leverEffortArm: 2, leverLoadArm: 1, leverLoad: 400 }],
  ['lever', { leverEffortArm: 0.2, leverLoadArm: 4, leverLoad: 1000 }],
  ['lever', { leverEffortArm: 4, leverLoadArm: 0.2, leverLoad: 10 }],
  ['pulley', { pulleySegments: 1, pulleyLoad: 400 }],
  ['pulley', { pulleySegments: 6, pulleyLoad: 1000 }],
  ['windlass', { windlassHandleR: 0.45, windlassDrumR: 0.1, windlassLoad: 400 }],
  ['windlass', { windlassHandleR: 0.05, windlassDrumR: 0.4, windlassLoad: 1000 }],
  ['ramp', { rampLength: 4, rampHeight: 1, rampLoad: 400 }],
  ['ramp', { rampLength: 4.1, rampHeight: 4, rampLoad: 1000 }],
  ['ramp', { rampLength: 8, rampHeight: 0.2, rampLoad: 10 }],
  ['wedge', { wedgeLength: 0.3, wedgeThickness: 0.06, wedgeLoad: 800 }],
  ['wedge', { wedgeLength: 0.05, wedgeThickness: 0.2, wedgeLoad: 2000 }],
  ['screw', { screwHandleR: 0.15, screwPitch: 0.005, screwLoad: 2000 }],
  ['screw', { screwHandleR: 0.5, screwPitch: 0.001, screwLoad: 5000 }],
  ['screw', { screwHandleR: 0.02, screwPitch: 0.02, screwLoad: 50 }]
];
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);

describe('every arrow is drawn on one newton scale from the readout model', () => {
  for (const [bench, d] of CASES) it(bench + ' ' + JSON.stringify(d), () => {
    const { f, ma, load, effort } = fig(bench, d);
    expect(f.valid).toBe(true);
    const byId = Object.fromEntries(f.arrows.map((a) => [a.id, a]));
    expect(byId.load.force).toBe(load);
    expect(byId.effort.force).toBe(effort);
    for (const a of f.arrows) {
      expect(a.len).toBeCloseTo(a.force * f.forceScale, 9);
      expect(dist(a.x1, a.y1, a.x2, a.y2)).toBeCloseTo(a.len, 6);
    }
    // Effort is load / MA, so the two arrows keep the same ratio as the numbers.
    expect(byId.load.len / byId.effort.len).toBeCloseTo(ma, 6);
    // The larger force gets the picture's full arrow length; the other is to scale, never stretched.
    expect(Math.max(byId.load.len, byId.effort.len)).toBeCloseTo(f.forceScale * Math.max(load, effort), 9);
    if (bench === 'pulley') {
      const strands = f.arrows.filter((a) => a.id.startsWith('tension'));
      expect(strands.length).toBe(ma);
      // n equal strand tensions hold the load: n x (load / n) = load.
      expect(strands.reduce((s, a) => s + a.force, 0)).toBeCloseTo(load, 9);
    }
  });
});

describe('machine geometry is drawn on one metre scale', () => {
  const shape = (f, id) => f.shapes.find((s) => s.id === id);
  it('lever arms keep the ratio of the sliders', () => {
    for (const [, d] of CASES.filter((c) => c[0] === 'lever')) {
      const { f } = fig('lever', d);
      const e = shape(f, 'dim-effort'), l = shape(f, 'dim-load');
      expect((e.x2 - e.x1) / (l.x2 - l.x1)).toBeCloseTo(d.leverEffortArm / d.leverLoadArm, 9);
      expect(e.x2 - e.x1).toBeCloseTo(d.leverEffortArm * f.lengthScale, 9);
    }
  });
  it('windlass handle and drum radii keep R : r', () => {
    for (const [, d] of CASES.filter((c) => c[0] === 'windlass')) {
      const { f } = fig('windlass', d);
      const c = shape(f, 'crank'), r = shape(f, 'drum-radius');
      expect((c.x2 - c.x1) / (r.x1 - r.x2)).toBeCloseTo(d.windlassHandleR / d.windlassDrumR, 9);
    }
  });
  it('ramp slope and rise keep L : H', () => {
    for (const [, d] of CASES.filter((c) => c[0] === 'ramp')) {
      const { f } = fig('ramp', d);
      const s = shape(f, 'dim-effort'), h = shape(f, 'dim-load');
      expect(dist(s.x1, s.y1, s.x2, s.y2) / Math.abs(h.y2 - h.y1)).toBeCloseTo(d.rampLength / d.rampHeight, 6);
    }
  });
  it('wedge length and thickness keep l : t', () => {
    for (const [, d] of CASES.filter((c) => c[0] === 'wedge')) {
      const { f } = fig('wedge', d);
      const p = shape(f, 'wedge').pts;
      expect((p[2][1] - p[0][1]) / (p[1][0] - p[0][0])).toBeCloseTo(d.wedgeLength / d.wedgeThickness, 9);
    }
  });
});

describe('everything stays inside the frame and labels use the readout rounding', () => {
  for (const [bench, d] of CASES) it(bench + ' ' + JSON.stringify(d), () => {
    const { f, load, effort } = fig(bench, d);
    for (const a of f.arrows) for (const [x, y] of [[a.x1, a.y1], [a.x2, a.y2]]) {
      expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(f.W);
      expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThanOrEqual(f.H);
    }
    for (const t of f.texts) {
      const left = t.anchor === 'end' ? t.x - t.w : t.anchor === 'middle' ? t.x - t.w / 2 : t.x;
      expect(left).toBeGreaterThanOrEqual(0); expect(left + t.w).toBeLessThanOrEqual(f.W);
      expect(t.y).toBeGreaterThanOrEqual(14); expect(t.y).toBeLessThanOrEqual(f.H);
    }
    const amount = (v) => (v !== 0 && Math.abs(v) < 0.1 ? String(Number(v.toPrecision(4))) : String(Number(v.toFixed(3))));
    const label = (id) => (f.texts.find((t) => t.id === id) || {}).s;
    expect(label('load-value')).toBe(amount(load) + ' N');
    expect(label('effort-value')).toBe(amount(effort) + ' N');
  });

  it('rejects settings the readout rejects, and hostile saved values, without throwing', () => {
    expect(fig('ramp', { rampLength: 1, rampHeight: 3, rampLoad: 400 }).f.valid).toBe(false);
    for (const bad of [null, 'abc', NaN, -1, [], {}]) {
      expect(cfg._benchFigure('lever', { leverEffortArm: bad, leverLoadArm: 1 }, { ma: null, load: 400, effort: null, showEffort: true }).valid).toBe(false);
      expect(cfg._benchFigure('lever', { leverEffortArm: 2, leverLoadArm: 1 }, { ma: 2, load: bad, effort: 200, showEffort: true }).valid).toBe(false);
    }
    expect(cfg._benchFigure('nope', {}, { ma: 2, load: 4, effort: 2, showEffort: true }).valid).toBe(false);
  });
});

describe('predict first: the effort arrow waits for a checked answer', () => {
  const state = (o) => ({ machineLab: Object.assign({ view: 'machines', bench: 'lever', bandOverride: 'g68' }, o) });
  it('geometry hides the effort arrow until asked', () => {
    const { f } = fig('lever', CASES[0][1], false);
    expect(f.arrows.map((a) => a.id)).toEqual(['load']);
    expect(f.texts.some((t) => t.id === 'effort-value')).toBe(false);
    expect(f.effortPoint).toBeTruthy();
    const p = fig('pulley', CASES[3][1], false).f;
    expect(p.arrows.some((a) => a.id.startsWith('tension'))).toBe(false);
  });
  it('the rendered Machine Shop shows the figure once, effort hidden before Check', () => {
    const html = renderTool('machineLab', state({}));
    expect((html.match(/data-ml-force-figure="lever"/g) || []).length).toBe(1);
    expect(html).toContain('data-ml-effort-shown="false"');
    expect(html).not.toContain('data-ml-fig-arrow="effort"');
    expect(html).toContain('Check your answer in Prove it to see the effort arrow.');
  });
  it('an empty Check ("Enter a number first") does not reveal it; a checked answer does', () => {
    const empty = renderTool('machineLab', state({ benchResult: { ok: false, message: 'Enter a number first.', showCalculation: false } }));
    expect(empty).toContain('data-ml-effort-shown="false"');
    const checked = renderTool('machineLab', state({ benchResult: { ok: false, message: 'Not yet.', showCalculation: true } }));
    expect(checked).toContain('data-ml-effort-shown="true"');
    expect(checked).toContain('data-ml-fig-arrow="effort"');
    const k2 = renderTool('machineLab', state({ bandOverride: 'k2', benchChoice: 'a', benchResult: { ok: true, message: 'x', showCalculation: false } }));
    expect(k2).toContain('data-ml-effort-shown="true"');
  });
  it('the figure legend prints the same effort value as the readout beside it', () => {
    for (const o of [{ bench: 'lever' }, { bench: 'windlass' }, { bench: 'screw' }, { bench: 'ramp', rampLength: 3, rampHeight: 0.7 }]) {
      const html = renderTool('machineLab', state(Object.assign({ benchResult: { ok: false, message: 'x', showCalculation: true } }, o)));
      const readout = /data-ml-readout-metric="effort"[^>]*>.*?<dd[^>]*>([^<]+)<\/dd>/.exec(html);
      const legend = /data-ml-fig-legend="effort"[^>]*>.*?<span[^>]*>◆<\/span><span[^>]*>[^<:]+: ([^<]+)<\/span>/.exec(html);
      expect(readout, o.bench + ' readout').toBeTruthy(); expect(legend, o.bench + ' legend').toBeTruthy();
      expect(legend[1]).toBe(readout[1]);
    }
  });
  it('the wedge figure colours the strike (effort) as effort, not as load', () => {
    const { f } = fig('wedge', CASES[10][1]);
    expect(f.arrows.find((a) => a.id === 'effort').ink).toBe('effort');
    expect(f.arrows.filter((a) => a.id.startsWith('load')).every((a) => a.ink === 'load')).toBe(true);
  });
  it('every bench renders the figure with an image label and no NaN', () => {
    for (const bench of ['lever', 'pulley', 'windlass', 'ramp', 'wedge', 'screw']) {
      const html = renderTool('machineLab', state({ bench, benchResult: { ok: true, message: 'x', showCalculation: true } }));
      expect(html).toContain('data-ml-force-figure="' + bench + '"');
      expect(html).toMatch(/role="img" aria-label="[^"]*Forces drawn to scale/);
      expect(html).not.toMatch(/NaN|Infinity|undefined/);
    }
  });
});
