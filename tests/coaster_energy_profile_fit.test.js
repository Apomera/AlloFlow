// Coaster Lab: Energy Profile view, physics forecast cross-check against stall/energy
// laws, friction-stall warning, energy CSV columns, and keyboard focus navigation.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const sourcePath = 'stem_lab/stem_tool_coasterlab.js';
const publicPath = 'desktop/web-app/public/stem_lab/stem_tool_coasterlab.js';
const source = readFileSync(sourcePath, 'utf8');

const cut = (from, to) => {
  const start = source.indexOf(from);
  const end = source.indexOf(to, start);
  if (start < 0 || end < 0) throw new Error('coaster source moved: ' + from);
  return source.slice(start, end);
};
const line = (pattern) => source.match(pattern)[0];

function makeLab() {
  // eslint-disable-next-line no-new-func
  return new Function('THREE', [
    'let TRAIN_CARS = 5, design, track, analysis;',
    "const LIM = { gvMax: 6.0, gvMin: -1.5, glat: 1.3 }; const fmt = (x, d = 1) => (x == null || !isFinite(x)) ? '—' : x.toFixed(d);",
    line(/const M = \d+;/),
    line(/const G0\s*=[^;]+;/),
    line(/const LIFT_V = [^;]+;/),
    line(/const MU_ROLL = [^;]+;/),
    line(/const K_DRAG = [^;]+;/),
    'const world = { g: G0, air: 1 };',
    line(/const BRAKE_LEN = [^;]+;/),
    line(/const BRAKE_DECEL = [^;]+;/),
    cut('function defaultDesign(){', 'const TEMPLATES = {'),
    cut('/* @clab-design-normalize-start */', '/* @clab-design-normalize-end */'),
    cut('function computeTrackData(pts){', 'function frameAt('),
    cut('function idealV2(i){', 'function idealGV(i){'),
    cut('function idealGV(i){', 'const HEAT_RAMP'),
    cut('function idealGLat(i){', 'function rampColor'),
    cut('/* @clab-geometry-preflight-start', '/* @clab-geometry-preflight-end */'),
    cut('function nearestNodeForSample(', 'function makeSafetySprite'),
    cut('function analyze(){', '/* ---------------- certification UI'),
    cut('function generatedRunStalls(){', 'let lastGeneratedSeed'),
    'function load(d){ design = normalizeDesign(JSON.parse(JSON.stringify(d))); track = computeTrackData(design.points); analysis = analyze(); }',
    'return { load, forecastTrack, forecastRun, generatedRunStalls, predictSafetyFindings, brakeLen, M, G0, LIM,',
    '  get design(){ return design; }, get track(){ return track; }, get analysis(){ return analysis; },',
    '  templates: { looper: defaultDesign, simple: simpleDesign, accelerator: acceleratorDesign } };'
  ].join('\n'))(THREE);
}

const lab = makeLab();
const { M, G0 } = lab;
const kinds = (list) => list.map((f) => f.kind);

describe('Coaster Lab physics forecast cross-check', () => {
  it('conserves energy without friction and monotonically loses energy to friction before brakes', () => {
    lab.load(lab.templates.looper());
    const real = lab.forecastTrack(lab.track, true);
    const ideal = lab.forecastTrack(lab.track, false);
    const crest = lab.track.crestIdx;
    let end = M - 1;
    while (lab.track.s[end] > lab.track.L - lab.brakeLen()) end--;

    expect(Math.abs(ideal.head[end] - ideal.head[crest + 1])).toBeLessThan(0.02);
    for (let i = crest + 2; i <= end; i++) {
      expect(real.head[i]).toBeLessThanOrEqual(real.head[i - 1] + 1e-9);
    }
    expect(ideal.head[end] - real.head[end]).toBeGreaterThan(1);
  });

  it('agrees with generatedRunStalls on every starter template and on an overly tall hill', () => {
    for (const make of Object.values(lab.templates)) {
      lab.load(make());
      expect(lab.forecastTrack(lab.track, true).stallIdx >= 0).toBe(lab.generatedRunStalls());
    }
    const tall = lab.templates.simple();
    tall.points[4].y = 19;
    lab.load(tall);
    expect(lab.generatedRunStalls()).toBe(true);
    expect(lab.forecastTrack(lab.track, true).stallIdx).toBeGreaterThan(lab.track.crestIdx);
  });

  it('identifies the tightest climb strictly after the first hill crest', () => {
    lab.load(lab.templates.looper());
    const { tight } = lab.forecastTrack(lab.track, true);
    expect(tight).toBeTruthy();
    expect(tight.idx).toBeGreaterThan(lab.track.crestIdx + 100);
    expect(tight.spare).toBeGreaterThan(0);
  });

  it('emits a friction-stall warning when ideal physics clears a hill but friction stops the train', () => {
    const d = lab.templates.simple();
    let found = null;
    for (let y = 10; y < 19 && !found; y += 0.25) {
      d.points[4].y = y;
      lab.load(d);
      const list = lab.predictSafetyFindings();
      if (kinds(list).includes('stall')) break;
      found = list.find((f) => f.kind === 'friction-stall') || null;
    }
    expect(found).toMatchObject({ kind: 'friction-stall', severity: 'warn' });
    expect(lab.forecastTrack(lab.track, false).stallIdx).toBe(-1);
  });
});

describe('Coaster Lab CSV evidence and Energy Profile keyboard/a11y markup', () => {
  it('exports per-kg energy columns after the original four columns', () => {
    // eslint-disable-next-line no-new-func
    const buildCsv = new Function('G0', cut('function buildCsv(tele){', 'function buildRideInsights') + '; return buildCsv;')(G0);
    const rows = buildCsv({
      trace: [
        { s: 1, v: 10, g: 1, gl: 0, y: 5, t: 2, heat: 3 },
        { s: 2, v: 9, g: 1 }
      ]
    }).split('\n');
    expect(rows[0]).toBe('s_m,v_ms,seat_g,side_g,height_m,time_s,kinetic_J_per_kg,potential_J_per_kg,heat_J_per_kg');
    expect(rows[1].split(',').slice(4)).toEqual(['5.00', '2.00', '50.0', (5 * G0).toFixed(1), '3.0']);
    expect(rows[2]).toBe('2.0,9.00,1.000,0.000,,,40.5,,');
    expect(rows.every((r) => r.split(',').length === 9)).toBe(true);
  });

  it('exposes the Energy Profile card with accessible vertical sliders, keyboard focus handlers, and mirror parity', () => {
    expect(source).toContain('id="clab-energyProfile"');
    expect(source).toContain('id="clab-profileSvg"');
    expect(source).toContain("['role', 'slider'], ['aria-orientation', 'vertical']");
    expect(source).toContain('ArrowUp: 0.5, ArrowDown: -0.5, PageUp: 2, PageDown: -2');
    expect(source).toContain('ArrowRight: 1, ArrowLeft: -1');
    expect(source).toContain('.focus({ preventScroll: true })');
    expect(source).toContain('.theme-contrast .clab-root .clab-profile-node:focus-visible .hit');
    expect(readFileSync(publicPath, 'utf8')).toBe(source);
  });
});
