// The Build tab predicts a run before the student starts one: a forecast with friction,
// track pieces sized to the train's speed, and bank advice. These tests run the tool's own
// source, so a change to the physics shows up here and not only in the browser.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const source = readFileSync('stem_lab/stem_tool_coasterlab.js', 'utf8');
const cut = (from, to) => {
  const start = source.indexOf(from), end = source.indexOf(to, start);
  if (start < 0 || end < 0) throw new Error('coaster source moved: ' + from);
  return source.slice(start, end);
};
const line = pattern => source.match(pattern)[0];

function makeLab() {
  return new Function('THREE', [
    'let TRAIN_CARS = 5, design, track, analysis;',
    "const LIM = { gvMax: 6.0, gvMin: -1.5, glat: 1.3 }; const fmt = (x, d = 1) => (x == null || !isFinite(x)) ? '—' : x.toFixed(d);",
    line(/const M = \d+;/), line(/const G0\s*=[^;]+;/), line(/const LIFT_V = [^;]+;/), line(/const MU_ROLL = [^;]+;/),
    line(/const K_DRAG = [^;]+;/), 'const world = { g: G0, air: 1 };', line(/const BRAKE_LEN = [^;]+;/), line(/const BRAKE_DECEL = [^;]+;/),
    cut('function defaultDesign(){', 'const TEMPLATES = {'),
    cut('/* @clab-design-normalize-start */', '/* @clab-design-normalize-end */'),
    cut('function computeTrackData(pts){', 'function frameAt('),
    cut('function idealV2(i){', 'function idealGV(i){'), cut('function idealGV(i){', 'const HEAT_RAMP'), cut('function idealGLat(i){', 'function rampColor'),
    cut('/* @clab-geometry-preflight-start', '/* @clab-geometry-preflight-end */'),
    cut('function nearestNodeForSample(', 'function makeSafetySprite'),
    cut('function analyze(){', '/* ---------------- certification UI'),
    cut('function nodePhysics(idx){', 'function syncNodeLens'),
    cut('/* @clab-elements-start', '/* @clab-piece-plan-end */'),
    cut('function autoBankDesign(', '/* Would a REALISTIC run'), cut('function generatedRunStalls(){', 'let lastGeneratedSeed'),
    'function load(d){ design = normalizeDesign(JSON.parse(JSON.stringify(d))); track = computeTrackData(design.points); analysis = analyze(); }',
    'return { load, nodePhysics, planTrackElement, pieceSummary, forecastTrack, generatedRunStalls, predictSafetyFindings, computeTrackData, brakeLen, M, G0, LIM,',
    '  get design(){ return design; }, get track(){ return track; }, get analysis(){ return analysis; },',
    '  templates: { looper: defaultDesign, simple: simpleDesign, accelerator: acceleratorDesign } };'
  ].join('\n'))(THREE);
}
const lab = makeLab();
const { M, G0, LIM } = lab;
const kinds = list => list.map(f => f.kind);
const inserted = (plan, idx) => {
  const points = plan.moved.map(p => ({ ...p }));
  points.splice(idx + 1, 0, ...plan.added.map(p => ({ ...p })));
  return points;
};

describe('Coaster ride forecast', () => {
  it('carries exactly the energy lost to friction, and none without it', () => {
    lab.load(lab.templates.looper());
    const real = lab.forecastTrack(lab.track, true), ideal = lab.forecastTrack(lab.track, false);
    const crest = lab.track.crestIdx;
    let end = M - 1;
    while (lab.track.s[end] > lab.track.L - lab.brakeLen()) end--;
    expect(Math.abs(ideal.head[end] - ideal.head[crest + 1])).toBeLessThan(0.02);
    for (let i = crest + 2; i <= end; i++) expect(real.head[i]).toBeLessThanOrEqual(real.head[i - 1] + 1e-9);
    expect(ideal.head[end] - real.head[end]).toBeGreaterThan(1);
  });

  it('agrees with the lab’s own stall check on every template and on a hill that is too tall', () => {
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

  it('names the hardest climb after the first hill, never the lift hill itself', () => {
    lab.load(lab.templates.looper());
    const { tight } = lab.forecastTrack(lab.track, true);
    expect(tight.idx).toBe(lab.analysis.C.idx);
    expect(tight.idx).toBeGreaterThan(lab.track.crestIdx + 100);
  });

  it('warns when only friction stops the train', () => {
    const d = lab.templates.simple();
    let found = null;
    for (let y = 10; y < 19 && !found; y += 0.25) {
      d.points[4].y = y;
      lab.load(d);
      const list = lab.predictSafetyFindings();
      if (kinds(list).includes('stall')) break;
      found = list.find(f => f.kind === 'friction-stall') || null;
    }
    expect(found).toMatchObject({ severity: 'warn' });
    expect(lab.forecastTrack(lab.track, false).stallIdx).toBe(-1);
  });
});

describe('Coaster track geometry', () => {
  it('keeps hills and loops their built size when nodes are added elsewhere', () => {
    lab.load(lab.templates.looper());
    const crest = lab.analysis.A.h, top = lab.analysis.C.h;
    const d = lab.templates.looper();
    for (let n = 0; n < 12; n++) {          // 28 → 40 nodes, all on the run home
      const at = d.points.length - 3, a = d.points[at], b = d.points[at + 1];
      d.points.splice(at + 1, 0, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2, bank: (a.bank + b.bank) / 2 });
    }
    lab.load(d);
    expect(lab.design.points).toHaveLength(40);
    expect(lab.analysis.A.h).toBeCloseTo(crest, 0);
    expect(Math.abs(lab.analysis.C.h - top)).toBeLessThan(0.15);
    expect(kinds(lab.predictSafetyFindings())).not.toContain('loop');
  });

  it('holds riders level on level, unbanked track after a turn, instead of carrying the roll along', () => {
    lab.load(lab.templates.looper());
    const { T, upY } = lab.track;
    const flat = lab.design.points.map((p, i) => ({ p, i: Math.round(i * M / lab.design.points.length) }))
      .filter(({ p, i }) => p.bank === 0 && Math.abs(T[i].y) < 0.1 && upY[i] > 0);
    expect(flat.length).toBeGreaterThan(2);
    for (const { i } of flat) expect(upY[i]).toBeGreaterThan(0.97);
  });
});

describe('Coaster track pieces', () => {
  it('fits every kind of piece within the ride limits on a good segment, and the preflight agrees', () => {
    for (const [kind, idx] of [['hill', 3], ['drop', 3], ['turn-left', 3], ['turn-right', 3], ['roll', 3]]) {
      lab.load(lab.templates.simple());
      const plan = lab.planTrackElement(kind, idx);
      expect(plan.ok, kind + ': ' + plan.problems.join(' ')).toBe(true);
      expect(plan.peaks.hi).toBeLessThanOrEqual(LIM.gvMax);
      expect(plan.peaks.lat).toBeLessThanOrEqual(LIM.glat);
      lab.load({ ...lab.templates.simple(), points: inserted(plan, idx) });
      expect(kinds(lab.predictSafetyFindings()), kind).toEqual([]);
    }
  });

  it('gives a beginner a loop that works anywhere past the first hill of the starter circuit', () => {
    for (const idx of [2, 3, 4]) {
      lab.load(lab.templates.simple());
      const plan = lab.planTrackElement('loop', idx);
      expect(plan.ok, plan.problems.join(' ')).toBe(true);
      expect(plan.added).toHaveLength(10);
      expect(plan.peaks.idealLo).toBeGreaterThan(0);           // pressed into the seat at the top
      expect(plan.after.real.stallIdx).toBe(-1);               // and home again with friction on
      expect(Math.min(...plan.after.t.upY.slice(plan.start, plan.end))).toBeLessThan(-0.9);
      lab.load({ ...lab.templates.simple(), points: inserted(plan, idx) });
      expect(kinds(lab.predictSafetyFindings())).toEqual([]);
    }
  });

  it('sizes a piece to the speed there: more energy makes a taller hill', () => {
    const rise = y => {
      const d = lab.templates.simple();
      d.points[2].y = y;
      lab.load(d);
      const plan = lab.planTrackElement('hill', 3);
      return Math.max(...plan.added.map(p => p.y));
    };
    expect(rise(22)).toBeGreaterThan(rise(14) + 1);
  });

  it('leaves the station side alone and never edits the design while previewing', () => {
    lab.load(lab.templates.simple());
    const before = JSON.stringify(lab.design);
    const plan = lab.planTrackElement('turn-left', 3);
    expect(JSON.stringify(lab.design)).toBe(before);
    expect(plan.moved[0]).toMatchObject({ x: 0, z: 0 });
    expect(plan.moved).toHaveLength(lab.design.points.length);
  });

  it('says plainly why a loop will not work where the train has too little energy', () => {
    const d = lab.templates.simple();
    d.points[2].y = 10;
    lab.load(d);
    const plan = lab.planTrackElement('loop', 3);
    expect(plan.ok).toBe(false);
    expect(lab.pieceSummary(plan)).toMatch(/a loop needs about 10 m|run out of energy/);
    expect(plan.problems.join(' ')).not.toMatch(/NaN|undefined/);
  });
});

describe('Coaster bank advice', () => {
  // mirror a circuit left-right: every suggestion should flip sign with it
  const mirrored = d => ({ ...d, points: d.points.map(p => ({ ...p, z: -p.z, bank: -p.bank })) });
  it('leans into the turn in both directions', () => {
    lab.load(lab.templates.simple());
    const right = [3, 4, 5].map(i => lab.nodePhysics(i).suggestedSignedBank);
    lab.load(mirrored(lab.templates.simple()));
    const left = [3, 4, 5].map(i => lab.nodePhysics(i).suggestedSignedBank);
    right.forEach((bank, i) => {
      expect(bank).toBeGreaterThan(5);
      expect(left[i]).toBeCloseTo(-bank, 1);
    });
  });
  it('does not mistake a crest or a loop for a turn', () => {
    lab.load(lab.templates.looper());
    expect(Math.abs(lab.nodePhysics(2).suggestedSignedBank)).toBeLessThan(5);
    expect(lab.nodePhysics(10).levelTurn).toBe(false);
    expect(lab.nodePhysics(12).levelTurn).toBe(false);
  });
  it('gives beginners a starter circuit that passes its own preflight', () => {
    lab.load(lab.templates.simple());
    expect(lab.predictSafetyFindings()).toEqual([]);
  });
});

describe('Coaster evidence', () => {
  it('exports energy columns that add up, after the original four', () => {
    const buildCsv = new Function('G0', cut('function buildCsv(tele){', 'function buildRideInsights') + '; return buildCsv;')(G0);
    const rows = buildCsv({ trace: [{ s: 1, v: 10, g: 1, gl: 0, y: 5, t: 2, heat: 3 }, { s: 2, v: 9, g: 1 }] }).split('\n');
    expect(rows[0]).toBe('s_m,v_ms,seat_g,side_g,height_m,time_s,kinetic_J_per_kg,potential_J_per_kg,heat_J_per_kg');
    expect(rows[1].split(',').slice(4)).toEqual(['5.00', '2.00', '50.0', (5 * G0).toFixed(1), '3.0']);
    expect(rows[2]).toBe('2.0,9.00,1.000,0.000,,,40.5,,');
    expect(rows.every(r => r.split(',').length === 9)).toBe(true);
  });
});
