// The physics lens, the ghost races and the test bench all teach from numbers, so those
// numbers are checked here against textbook results, not against the tool itself.
// These tests run the tool's own source.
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
const sum = list => list.reduce((a, b) => a + b, 0);

const lab = new Function('THREE', [
  'let TRAIN_CARS = 5, design, track, analysis, friction = true;',
  'const LIM = { gvMax: 6.0, gvMin: -1.5, glat: 1.3 }; const fmt = (x, d = 1) => x == null ? "" : x.toFixed(d);',
  line(/const M = \d+;/), line(/const G0\s*=[^;]+;/), line(/const LIFT_V = [^;]+;/), line(/const MU_ROLL = [^;]+;/),
  line(/const K_DRAG = [^;]+;/), line(/const BRAKE_LEN = [^;]+;/), line(/const BRAKE_DECEL = [^;]+;/),
  line(/const EMPTY_DRAG = [^;]+;/),
  cut('const WORLDS = {', 'const VISUAL_THEMES'),
  cut('function defaultDesign(){', '/* @clab-design-normalize-start */'),
  cut('/* @clab-design-normalize-start */', '/* @clab-design-normalize-end */'),
  cut('function computeTrackData(pts){', 'function frameAt('),
  cut('function idealV2(i){', 'function idealGV(i){'), cut('function idealGV(i){', 'const HEAT_RAMP'), cut('function idealGLat(i){', 'function rampColor'),
  cut('/* @clab-geometry-preflight-start', '/* @clab-geometry-preflight-end */'),
  cut('function analyze(){', '/* ---------------- certification UI'),
  cut('/* @clab-elements-start', '/* @clab-piece-plan-end */'),
  cut('/* @clab-lens-start */', '/* @clab-lens-end */'),
  cut('/* @clab-race-start */', '/* @clab-race-end */'),
  cut('const SOUND_V = ', 'const HORN_HZ'),
  cut('function raceTerms(', 'function setGhost('),
  cut('function firstValley(t){', 'function startQuestion(id){'), cut('const kmh = ', '/* The same answers for the youngest'),
  'function load(d){ design = normalizeDesign(JSON.parse(JSON.stringify(d))); track = computeTrackData(design.points); analysis = analyze(); }',
  'return { load, WORLDS, M, G0, LIFT_V, raceTerms, raceLap, newRacer, raceStep, sampleTrack, forecastTrack, brakeLen, firstValley, tallTrack, TEMPLATES, randomDesign, LAB_QUESTIONS, labTerms, setWorld(id){ world = WORLDS[id]; },',
  '  lensForces, lensKind, lensStory, lensMath, lensPicture, rampPath, rampTimes, loopShape, loopRide, levelTilt, hillDrop, hillSpeed, seatOverTop, floatAt, SOUND_V, noteAhead, noteBehind, passNote, stopAt: STOP_AT,',
  '  get design(){ return design; }, get track(){ return track; }, get analysis(){ return analysis; },',
  '  templates: { looper: defaultDesign, simple: simpleDesign, accelerator: acceleratorDesign } };'
].join('\n'))(THREE);
const { G0, WORLDS } = lab;
const race = terms => lab.raceLap(terms.track || lab.track, lab.raceTerms(terms));

describe('Coaster ghost races', () => {
  it('ties a full and an empty train exactly when nothing slows them', () => {
    for (const make of Object.values(lab.templates)) {
      lab.load(make());
      const full = race({ friction: false }), empty = race({ friction: false, empty: true });
      expect(full.status).toBe('complete');
      expect(empty.t).toBe(full.t);
      expect(empty.maxV).toBe(full.maxV);
    }
  });

  it('lets the full train win once there is friction and air', () => {
    for (const make of Object.values(lab.templates)) {
      lab.load(make());
      const full = race({ friction: true }), empty = race({ friction: true, empty: true });
      expect(empty.t).toBeGreaterThan(full.t + 0.1);
    }
  });

  it('turns height into speed as v = √(2gh) when friction is off', () => {
    lab.load(lab.templates.looper());
    const low = lab.firstValley(lab.track), terms = lab.raceTerms({ friction: false });
    terms.probeS = lab.track.s[low];
    const drop = lab.track.y[lab.track.crestIdx] - lab.track.y[low];
    expect(lab.raceLap(lab.track, terms).vProbe).toBeCloseTo(Math.sqrt(lab.LIFT_V ** 2 + 2 * G0 * drop), 1);
  });

  it('gives √2 times the speed for twice the drop', () => {
    lab.load(lab.templates.looper());
    const tall = lab.tallTrack(), speedAt = t => {
      const terms = lab.raceTerms({ friction: false, track: t });
      terms.probeS = t.s[t.foot != null ? t.foot : lab.firstValley(t)];
      return lab.raceLap(t, terms).vProbe;
    };
    const drop = t => t.y[t.crestIdx] - t.y[t.foot != null ? t.foot : lab.firstValley(t)];
    expect(drop(tall) / drop(lab.track)).toBeCloseTo(2, 1);
    expect(speedAt(tall) / speedAt(lab.track)).toBeGreaterThan(1.36);
    expect(speedAt(tall) / speedAt(lab.track)).toBeLessThan(1.45);
  });

  it('agrees with the separate forecast that the Build tab uses', () => {
    for (const make of [lab.templates.looper, lab.templates.simple]) {
      lab.load(make());
      const forecast = lab.forecastTrack(lab.track, true), fastest = Math.sqrt(Math.max(...forecast.v2));
      expect(Math.abs(race({ friction: true }).maxV / fastest - 1)).toBeLessThan(0.02);
    }
  });
});

describe('Coasters on other worlds', () => {
  it('slows down with weaker gravity by the square root of g', () => {
    lab.load(lab.templates.looper());
    const home = race({ friction: false }).maxV;
    for (const id of ['moon', 'mars', 'titan', 'jupiter']) {
      const there = race({ friction: false, world: WORLDS[id] }).maxV;
      // the chain adds the same small push everywhere, which weighs more where gravity is weak
      expect(Math.abs(there / home / Math.sqrt(WORLDS[id].g / G0) - 1), id).toBeLessThan(0.08);
    }
  });

  it('presses the riders about as hard, counted in their weight there', () => {
    lab.load(lab.templates.looper());
    const home = race({ friction: false }).maxG;
    for (const id of ['mars', 'jupiter']) {
      const there = race({ friction: false, world: WORLDS[id] }).maxG / (WORLDS[id].g / G0);
      expect(Math.abs(there / home - 1), id).toBeLessThan(0.12);
    }
  });

  it('keeps Earth exactly as the rest of the lab has it', () => {
    expect(WORLDS.earth.g).toBe(G0);
    expect(WORLDS.earth.air).toBe(1);
  });
});

describe('Coaster double-drop race on every kind of track', () => {
  const question = lab.LAB_QUESTIONS.find(q => q.id === 'drop');
  const answer = design => {
    lab.load(design.design || design);
    if (lab.design.propulsion.mode === 'launch' || lab.track.sCrest == null) return null;
    const terms = lab.labTerms(question), result = { main: lab.raceLap(lab.track, terms.main), ghost: lab.raceLap(terms.side, terms.ghost) };
    return result.main.status === 'complete' ? result : null;
  };

  it('finds the bottom of the first drop on each built-in track, and the ghost is about 1.4 times as fast there', () => {
    let raced = 0;
    for (const [name, make] of Object.entries(lab.TEMPLATES)) {
      const result = answer(make());
      if (!result) continue;
      raced++;
      const { main, ghost } = result;
      expect(main.vProbe, name).toBeGreaterThan(5);
      expect(ghost.vProbe / main.vProbe, name).toBeGreaterThan(1.3);
      expect(ghost.vProbe / main.vProbe, name).toBeLessThan(1.45);
      expect(question.truth(result), name).toBe(1);
    }
    expect(raced).toBeGreaterThanOrEqual(5);
  });

  it('never lets a stuck train win the race through air', () => {
    const air = lab.LAB_QUESTIONS.find(q => q.id === 'air'), run = (status, t) => ({ status, t });
    // a stalled train stops its clock early, which must not count as arriving first
    expect(air.truth({ main: run('complete', 38), ghost: run('stalled', 21) })).toBe(0);
    expect(air.truth({ main: run('complete', 38), ghost: run('complete', 39) })).toBe(0);
    expect(air.truth({ main: run('complete', 38), ghost: run('complete', 38.01) })).toBe(2);
    // raise one later hill bit by bit until only the empty train cannot pass, and ask the same thing of real runs
    let stuck = 0;
    for (let y = 17.5; y < 20 && !stuck; y += 0.25) {
      const design = lab.TEMPLATES.family(); design.points[7].y = y;
      lab.load(design);
      const terms = lab.labTerms(air), result = { main: lab.raceLap(lab.track, terms.main), ghost: lab.raceLap(terms.side, terms.ghost) };
      if (result.main.status !== 'complete' || result.ghost.status === 'complete') continue;
      stuck++;
      expect(result.ghost.t).toBeLessThan(result.main.t);   // the trap: its clock stopped first
      expect(air.truth(result)).toBe(0);
      expect(air.why(result)).toContain('got stuck');
    }
    expect(stuck).toBeGreaterThan(0);
  });

  it('agrees on generated tracks too', () => {
    let raced = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const result = answer(lab.randomDesign(seed * 7 + 1));
      if (!result) continue;
      raced++;
      expect(question.truth(result), 'seed ' + (seed * 7 + 1)).toBe(1);
    }
    expect(raced).toBeGreaterThan(15);
  });
});

describe('Coaster physics lens', () => {
  it('never says something its own numbers deny, on any track or world', () => {
    let checked = 0;
    for (const [name, make] of Object.entries(lab.TEMPLATES)) {
      lab.load(make());
      const t = lab.track;
      for (const id of ['earth', 'moon', 'jupiter']) {
        lab.setWorld(id);
        const { v2 } = lab.forecastTrack(t, true);
        for (let i = t.crestIdx + 3; t.s[i] < t.L - lab.brakeLen(t); i += 9) {
          if (!(v2[i] > 0)) continue;
          const f = lab.lensForces(lab.sampleTrack(t, t.s[i], {}), Math.sqrt(v2[i]), WORLDS[id].g, G0), kind = lab.lensKind(f, {}), says = lab.lensStory(kind, f, false), where = `${name} on ${id} at ${t.s[i].toFixed(0)} m`;
          checked++;
          if (kind === 'level') {
            expect(Math.abs(f.seat - f.weight) / Math.max(1, f.weight), where).toBeLessThan(0.16);
            expect(Math.abs(f.side) / Math.max(1, f.weight), where).toBeLessThan(0.36);
          }
          // less seat force than resting weight is what makes a crest feel light, also on the sides of a loop
          if (kind === 'crest') expect(f.seat, where).toBeLessThan(f.weight + 0.02);
          if (kind === 'turn' && /hardly notice/.test(lab.lensStory(kind, f, true))) expect(f.seat / Math.max(1, f.weight), where).toBeLessThan(1.7);
          if (kind === 'tipped') expect(Math.abs(f.sideY), where).toBeGreaterThan(0.8);
          if (/seat pushes you toward the inside/.test(says)) { expect(Math.abs(f.sideY), where).toBeGreaterThan(0.1); expect(f.seat, where).toBeGreaterThan(0); }
          expect(says, where).not.toMatch(/NaN|undefined/);
        }
      }
      lab.setWorld('earth');
    }
    expect(checked).toBeGreaterThan(300);
  });

  it('explains why the circle and the sum can show two different radii', () => {
    // a turn with half its bend toward the seat and half toward the side
    const f = lab.lensForces({ y: 5, Ty: 0, upY: 0.8, sideY: -0.6, kUp: 0.02, kSide: 0.04 }, 15, G0, G0), rows = lab.lensMath(f, G0);
    expect(rows.some(([name]) => name.startsWith('Why r is not the circle'))).toBe(true);
    const plain = lab.lensForces({ y: 5, Ty: 0, upY: 1, sideY: 0, kUp: 0.05, kSide: 0 }, 15, G0, G0);
    expect(lab.lensMath(plain, G0).some(([name]) => name.startsWith('Why r'))).toBe(false);
  });

  it('blames the side of the car, not the seat, on a flat turn', () => {
    const flat = lab.lensForces({ y: 5, Ty: 0, upY: 1, sideY: 0, kUp: 0, kSide: 1 / 20 }, 15, G0, G0);
    expect(lab.lensKind(flat, {})).toBe('turn');
    expect(lab.lensStory('turn', flat, false)).toContain('This turn is flat, so the side of the car has to push you around it');
  });

  const at = (more = {}) => ({ y: 5, Ty: 0, upY: 1, sideY: 0, kUp: 0, kSide: 0, ...more });

  it('adds up the push from the seat the way a textbook does', () => {
    expect(lab.lensForces(at(), 10, G0, G0).seat).toBeCloseTo(1, 9);                                        // flat and straight
    expect(lab.lensForces(at({ kUp: 1 / 20 }), 15, G0, G0).seat).toBeCloseTo(1 + 225 / (20 * G0), 9);         // a valley, r = 20 m
    expect(lab.lensForces(at({ kUp: -1 / 20 }), Math.sqrt(20 * G0), G0, G0).seat).toBeCloseTo(0, 9);          // floating over a crest
    const top = lab.lensForces(at({ upY: -1, kUp: 1 / 8 }), Math.sqrt(8 * G0), G0, G0);
    expect(top.seat).toBeCloseTo(0, 9);                                                                     // just fast enough for the loop
    expect(top.radius).toBeCloseTo(8, 9);
  });

  it('feels no side push when the bank matches the speed', () => {
    const r = 22, v = 20, tilt = lab.levelTilt(v, r, G0) * Math.PI / 180;
    // banked into the turn: part of the bend is along "up", part along "side"
    const f = lab.lensForces(at({ upY: Math.cos(tilt), sideY: -Math.sin(tilt), kUp: Math.sin(tilt) / r, kSide: Math.cos(tilt) / r }), v, G0, G0);
    expect(f.side).toBeCloseTo(0, 9);
    expect(f.seat).toBeCloseTo(1 / Math.cos(tilt), 9);
    expect(lab.lensKind(f, {})).toBe('turn');
  });

  it('names each spot, and tells young riders the same thing in fewer words', () => {
    const cases = [
      ['crest', at({ kUp: -0.04 }), 14], ['valley', at({ kUp: 0.05 }), 18], ['upside', at({ upY: -0.95, kUp: 0.12 }), 11],
      ['drop', at({ Ty: -0.6, upY: 0.8 }), 9], ['climb', at({ Ty: 0.5, upY: 0.86 }), 9], ['level', at(), 9]
    ];
    for (const [kind, spot, v] of cases) {
      const f = lab.lensForces(spot, v, G0, G0);
      expect(lab.lensKind(f, {})).toBe(kind);
      const older = lab.lensStory(kind, f, false), young = lab.lensStory(kind, f, true);
      expect(young.length).toBeGreaterThan(15);
      expect(young).not.toMatch(/\d/);
      expect(older).not.toBe(young);
    }
    expect(lab.lensKind(lab.lensForces(at(), 3.5, G0, G0), { lift: true })).toBe('lift');
  });

  it('shows sums that come out to the number on the panel', () => {
    const f = lab.lensForces(at({ upY: 0.9, kUp: 1 / 18 }), 16, G0, G0), rows = Object.fromEntries(lab.lensMath(f, G0));
    expect(rows['Holding you up']).toBe('0.90 g');
    expect(rows['Seat force']).toContain(`= ${f.seat.toFixed(2)} g`);
    expect(rows['Turning you']).toContain('16.0²');
  });

  it('draws gravity straight down the page even when the train is upside down', () => {
    const f = lab.lensForces(at({ upY: -1, kUp: 1 / 8 }), 12, G0, G0);
    for (const view of ['side', 'back']) {
      const shaft = lab.lensPicture(f, view).match(/<g class="gravity"><path class="shaft" d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)"/).slice(1).map(Number);
      expect(shaft[2]).toBeCloseTo(shaft[0], 1);
      expect(shaft[3]).toBeGreaterThan(shaft[1]);
    }
  });
});

describe('Coaster test bench', () => {
  it('times the ramps to match the exact formulas', () => {
    const w = 9, d = 6, time = kind => { const t = lab.rampTimes(lab.rampPath(kind, w, d), G0); return t[t.length - 1]; };
    // a straight ramp is constant acceleration g·sin(slope)
    const length = Math.hypot(w, d);
    expect(time('straight')).toBeCloseTo(Math.sqrt(2 * length / (G0 * d / length)), 2);
    // a cycloid from a wheel of radius R takes angle × √(R/g)
    let lo = 0.01, hi = 6.27;
    for (let i = 0; i < 80; i++) { const a = (lo + hi) / 2; if ((a - Math.sin(a)) / (1 - Math.cos(a)) < w / d) lo = a; else hi = a; }
    expect(time('cycloid')).toBeCloseTo(lo * Math.sqrt(d / (1 - Math.cos(lo)) / G0), 2);
    expect(time('cycloid')).toBeLessThan(time('straight'));
    expect(time('late')).toBeGreaterThan(time('straight'));
  });

  it('builds a circle and a clothoid of the same height that both come back to the ground', () => {
    for (const kind of ['circle', 'teardrop']) {
      const { pts } = lab.loopShape(kind, 20), last = pts[pts.length - 1];
      expect(Math.max(...pts.map(p => p.y))).toBeCloseTo(20, 2);
      expect(last.y).toBeCloseTo(0, 2);
      expect(last.th).toBeCloseTo(2 * Math.PI, 6);
    }
    const drop = lab.loopShape('teardrop', 20).pts;
    expect(drop[0].k).toBe(0);                                     // it starts straight
    const curves = drop.slice(0, 361).map(p => p.k);
    expect(curves.every((k, i) => i === 0 || k > curves[i - 1])).toBe(true);   // and tightens all the way up
  });

  it('gives a circle six g more at the bottom than at the top, whatever the speed', () => {
    const circle = lab.loopShape('circle', 20);
    for (const v of [21, 22.2, 28]) {
      const ride = lab.loopRide(circle, v, G0);
      expect(ride.g[0] - ride.topG).toBeCloseTo(6, 2);
    }
  });

  it('shows the teardrop pressing less hard, with the same speed over the top', () => {
    const v = 80 / 3.6, circle = lab.loopRide(lab.loopShape('circle', 20), v, G0), drop = lab.loopRide(lab.loopShape('teardrop', 20), v, G0);
    expect(circle.maxG).toBeCloseTo(6.03, 1);
    expect(drop.maxG).toBeLessThan(4);
    expect(drop.topV).toBeCloseTo(circle.topV, 2);
    expect(drop.topG).toBeGreaterThan(circle.topG);
  });

  it('stops both trains at the same height when they are too slow', () => {
    const v = 65 / 3.6, height = v * v / (2 * G0);
    for (const kind of ['circle', 'teardrop']) {
      const shape = lab.loopShape(kind, 20), ride = lab.loopRide(shape, v, G0);
      expect(ride.stop).toBeGreaterThan(0);
      expect(ride.topG).toBe(null);
      expect(Math.abs(shape.pts[ride.stop].y - height)).toBeLessThan(0.1);
    }
  });

  it('tilts a turn by tan(tilt) = v² ÷ (r × g)', () => {
    expect(lab.levelTilt(10, 22, G0)).toBeCloseTo(24.9, 1);
    expect(lab.levelTilt(20, 22, G0)).toBeCloseTo(61.7, 1);
    expect(lab.levelTilt(Math.sqrt(22 * G0), 22, G0)).toBeCloseTo(45, 6);
  });
});

describe('Coaster seats and floating hills', () => {
  const seat = (i, cars, v0 = 3) => lab.seatOverTop(i, cars, 2.6, 10, v0, G0);

  it('takes the front over at the speed of the chain and the back over faster', () => {
    expect(seat(0, 7).v).toBe(3);
    expect(seat(0, 7).seat).toBeCloseTo(1 - 9 / (10 * G0), 9);
    expect(seat(3, 7).v).toBe(3);                       // the middle is where the chain lets go
    expect(seat(6, 7).v).toBeGreaterThan(6.5);
    expect(seat(6, 7).seat).toBeLessThan(0.6);
  });

  it('keeps all of the energy: what the cars lose in height the train gains in speed', () => {
    const cars = 7, gap = 2.6, r = 10, mean = s => sum(Array.from({ length: cars }, (_, i) => lab.hillDrop(s - i * gap, r))) / cars;
    for (const s of [9, 12, 15.6]) expect(lab.hillSpeed(s, cars, gap, r, 3, G0) ** 2 / 2 - G0 * mean(s)).toBeCloseTo(4.5 - G0 * mean(7.8), 6);
  });

  it('makes the back wilder with every extra car', () => {
    const back = [3, 5, 7, 9, 12].map(n => seat(n - 1, n).seat);
    expect(back.every((g, i) => i === 0 || g < back[i - 1])).toBe(true);
    expect(back[0]).toBeGreaterThan(0.75);
    expect(back[4]).toBeLessThan(0);
  });

  it('has no corner where the round top meets the slope', () => {
    const slope = s => (lab.hillDrop(s + 1e-4, 10) - lab.hillDrop(s - 1e-4, 10)) / 2e-4;
    expect(slope(8.72)).toBeCloseTo(slope(8.74), 2);
  });

  it('floats all the way down a hill shaped like the throw', () => {
    for (const x of [-9, 0, 3, 8, 14]) expect(lab.floatAt(x, 10, 10, G0).seat).toBeCloseTo(0, 9);
    // the ball: after t seconds it is v·t along and ½·g·t² down, right on the track
    for (const t of [0.4, 0.9, 1.3]) expect(lab.floatAt(10 * t, 10, 10, G0).y).toBeCloseTo(G0 * t * t / 2, 9);
  });

  it('lifts the riders when the train is faster, and presses them when it is slower', () => {
    expect(lab.floatAt(0, 14, 10, G0).seat).toBeCloseTo(1 - 1.96, 9);
    expect(lab.floatAt(0, 6, 10, G0).seat).toBeCloseTo(1 - 0.36, 9);
  });
});

describe('Coaster sound of a passing train', () => {
  it('matches the textbook note of a siren that comes closer and one that leaves', () => {
    // 440 waves each second, 30 m/s, sound at 343 m/s
    expect(440 * lab.noteAhead(30)).toBeCloseTo(482.2, 1);
    expect(440 * lab.noteBehind(30)).toBeCloseTo(404.6, 1);
    expect(lab.noteAhead(0)).toBe(1);
    expect(lab.noteBehind(0)).toBe(1);
  });

  it('slides from the high note to the low one for a listener beside the track', () => {
    const v = 250 / 3.6, notes = [-40, -1, -0.1, 0, 0.1, 1, 40].map(t => lab.passNote(t, v, 6));
    expect(notes[0].note).toBeCloseTo(lab.noteAhead(v), 4);
    expect(notes[3].note).toBe(1);                       // the sound sent from right beside you is not shifted
    expect(notes[6].note).toBeCloseTo(lab.noteBehind(v), 4);
    for (let i = 1; i < notes.length; i++) {
      expect(notes[i].note).toBeLessThan(notes[i - 1].note);
      expect(notes[i].at).toBeGreaterThan(notes[i - 1].at); // sounds arrive in the order they were sent
    }
    expect(notes[3].loud).toBe(1);
  });

  it('counts the same waves the note promises', () => {
    // send one wave every 1/440 s while the train comes straight on, and count arrivals
    const v = 60, gap = lab.passNote(-9 + 1 / 440, v, 1e-6).at - lab.passNote(-9, v, 1e-6).at;
    expect(1 / gap).toBeCloseTo(440 * lab.noteAhead(v), 3);
  });
});

describe('Teardrop and round loop panel', () => {
  const { sim, say } = new Function(cut('  function _clabClampNum(', '  function computeTrackEnergyBudget(') + '; return { sim: simulateClothoidLoop, say: explainLoopPair };')();

  it('says the teardrop is gentler only where it really is', () => {
    const seen = new Set();
    for (let entryHeightM = 15; entryHeightM <= 90; entryHeightM += 5) for (let loopHeightM = 10; loopHeightM <= 50; loopHeightM += 4) for (const loopShape of ['clothoid', 'circular']) {
      const run = sim({ entryHeightM, loopHeightM, loopShape }), { clothoid: tear, circular: round } = run.comparison, text = say(run), where = entryHeightM + ' m drop, ' + loopHeightM + ' m loop';
      expect(text, where).not.toMatch(/undefined|NaN|astm|stall-risk/i);
      if (/wide at the bottom/.test(text)) { seen.add('gentler'); expect(tear.peakNormalG, where).toBeLessThan(round.peakNormalG); }
      else if (/far too fast/.test(text)) { seen.add('harder'); expect(tear.peakNormalG, where).toBeGreaterThanOrEqual(round.peakNormalG); }
      else if (/too slow for the round one/.test(text)) { seen.add('only teardrop'); expect([tear.clearsLoop, round.clearsLoop], where).toEqual([true, false]); }
      else { seen.add('neither'); expect([tear.clearsLoop, round.clearsLoop], where).toEqual([false, false]); }
      expect(/past the 6 g limit/.test(text), where).toBe(run.clearsLoop && !run.astmEnvelope.verticalSafe);
    }
    expect([...seen].sort()).toEqual(['gentler', 'harder', 'neither', 'only teardrop']);
  });
});

describe('Coaster Lab tab', () => {
  const ids = [...cut('const LAB_QUESTIONS = [', 'const WORLD_NOTES').matchAll(/\{ id: '(\w+)', title/g), ...cut('const BENCH = [', 'function syncBenchSlides').matchAll(/\{ id: '(\w+)', title/g)].map(m => m[1]);

  it('asks thirteen different questions and the meter counts all of them', () => {
    expect(new Set(ids).size).toBe(13);
    expect(ids.length).toBe(13);
    expect(source).toContain('<meter id="clab-labMeter" min="0" max="13"');
    expect(source).toContain('const LAB_TOTAL = LAB_QUESTIONS.length + BENCH.length;');
  });

  it('shows the sums behind every answer', () => {
    const blocks = [cut('const LAB_QUESTIONS = [', 'const WORLD_NOTES'), cut('const BENCH = [', 'function syncBenchSlides')];
    expect(sum(blocks.map(block => (block.match(/\n?\s*math: /g) || []).length))).toBe(13);
  });

  it('has a short answer with no formulas for the youngest students', () => {
    const short = new Function('design', 'world', 'G0', 'graphLab', cut('const LAB_SHORT = {', 'const labWhy') + 'return LAB_SHORT;');
    const run = { status: 'complete' }, all = short({ propulsion: { mode: 'chain' } }, WORLDS.moon, G0, { order: [2, 0, 1] });
    expect(Object.keys(all).sort()).toEqual([...ids].sort());
    for (const [id, say] of Object.entries(all)) {
      const text = say(/^(graph|tilt|seat|float)$/.test(id) ? 1 : { main: run, ghost: run });
      expect(text.length, id).toBeGreaterThan(40);
      expect(text.length, id).toBeLessThan(230);
      expect(text, id).not.toMatch(/[√×²÷=]|km\/h|undefined/);
    }
  });

  it('asks the youngest students the same thing in fewer words, with the choices in the same order', () => {
    const text = cut('const LAB_QUESTIONS = [', 'const WORLD_NOTES') + cut('const BENCH = [', 'function syncBenchSlides');
    // each simple version sits right above the full one it replaces
    const pairs = [...text.matchAll(/\n    young: (\{.*\}),\n    lead: ('(?:[^'\\]|\\.)*'),\n    ask: (.*?), options: (\[.*?\])/g)];
    expect(pairs.length).toBe((text.match(/\n    young: /g) || []).length);
    expect(pairs.length).toBeGreaterThanOrEqual(6);
    for (const [, young, lead, , options] of pairs) {
      const say = new Function('return ' + young)(), full = new Function('return ' + options)(), long = new Function('return ' + lead)();
      expect(say.lead.length, say.lead).toBeLessThanOrEqual(long.length);
      expect(JSON.stringify(say)).not.toMatch(/km\/h|\d+ m\b|°|[√×²÷]/);
      if (say.options) { expect(say.options.length).toBe(full.length); expect(new Set(say.options).size).toBe(full.length); }
    }
    // the verdict quotes the words the student chose from
    expect(source.split('lowerFirst(labText(q).options[truth])').length - 1).toBe(2);
    expect(source).not.toContain('lowerFirst(q.options[truth])');
  });

  it('asks for each idea again in a new place, with a hint and never the answer', () => {
    const next = new Function('design', cut('const LAB_NEXT = {', 'const labNext') + 'return LAB_NEXT;');
    for (const mode of ['chain', 'launch']) {
      const all = next({ propulsion: { mode } });
      expect(Object.keys(all).sort()).toEqual([...ids].sort());
      for (const [id, entry] of Object.entries(all)) {
        const q = typeof entry === 'function' ? entry() : entry;
        expect(q.options.length, id).toBe(3);
        expect(q.options[q.right], id).toBeTruthy();
        expect(q.hint.toLowerCase(), id).not.toContain(q.options[q.right].toLowerCase());
        expect(q.yes.length, id).toBeGreaterThan(20);
      }
    }
    // the numbers in the questions are right
    expect(Math.sqrt(2 * G0 * 10) * 3.6).toBeCloseTo(50, 0);
    expect(Math.sqrt(2 * G0 * 40) * 3.6).toBeCloseTo(100, -1);
  });

  it('brings every idea back in everyday life, with new questions and right numbers', () => {
    const all = new Function(cut('const LAB_REVIEW = {', 'const REVIEW_FROM') + 'return LAB_REVIEW;')();
    const next = new Function('design', cut('const LAB_NEXT = {', 'const labNext') + 'return LAB_NEXT;')({ propulsion: { mode: 'chain' } });
    expect(Object.keys(all).sort()).toEqual([...ids].sort());
    for (const [id, entry] of Object.entries(all)) {
      const [ask, right, wrongA, wrongB, why] = entry;
      expect(entry.length, id).toBe(5);
      expect(new Set([right, wrongA, wrongB]).size, id).toBe(3);
      expect(why.length, id).toBeGreaterThan(40);
      const card = typeof next[id] === 'function' ? next[id]() : next[id];
      expect(ask, id).not.toBe(card.ask);
      // all choices about equally long, so the right one does not stand out
      expect(right.length, id).toBeLessThan(1.8 * Math.max(wrongA.length, wrongB.length));
    }
    expect(Math.sqrt(2 * G0 * 4) / Math.sqrt(2 * G0 * 1)).toBe(2);   // slide: four times the height
    expect(WORLDS.moon.g / G0).toBeCloseTo(1 / 6, 2);
    expect((60 / 30) ** 2 * 10).toBe(40);   // wet road
    const v = 10 / 3.6 * 3, brake = v * v / (2 * 10);   // 30 km/h in 10 m is believable wet braking
    expect(brake).toBeGreaterThan(3); expect(brake).toBeLessThan(6);
  });

  it('does not ask for the grade while the tool is still starting', () => {
    // the grade setting is a `let` further down, so reading it this early stops the whole tool from opening
    const wiring = source.indexOf(".innerHTML = LAB_QUESTIONS.map(questionCard)");
    expect(wiring).toBeGreaterThan(0);
    expect(wiring).toBeLessThan(source.indexOf('let rideGradeSel = '));
    for (const early of [cut('function questionCard(q){', '/* The bottom of the first drop'), cut('function syncLabProgress(){', '/* The youngest students'), cut('function syncReview(){', 'function startReview')]) {
      expect(early).not.toMatch(/labText|rideBand|lensYoung|rideGradeSel|wordsBox|nextBox/);
    }
  });

  it('suggests an untested question that fits the ride, until none are left', () => {
    const suggest = (tele, mode, answers) => new Function('design', 'labAnswers', cut('function questionForRide(tele){', 'function syncReview') + 'return questionForRide;')({ propulsion: { mode } }, answers)(tele);
    expect(suggest({ inversions: 1, airtime: 3 }, 'chain', {})).toBe('loop');
    expect(suggest({ inversions: 1, airtime: 3 }, 'chain', { loop: {} })).toBe('float');
    expect(suggest({ inversions: 0, airtime: 0 }, 'chain', {})).toBe('loss');
    // whatever has been tested, every suggestion exists and is new; the double drop needs a chain lift
    for (const mode of ['chain', 'launch']) {
      const answers = {}, order = [];
      for (let id; (id = suggest({ inversions: 1, airtime: 2 }, mode, answers));) { expect(ids).toContain(id); expect(order).not.toContain(id); order.push(id); answers[id] = {}; }
      expect(order.length).toBe(mode === 'chain' ? 13 : 12);
      expect(order.includes('drop')).toBe(mode === 'chain');
    }
  });

  it('works out what a real marble lost on the way to the top of a foam loop', () => {
    const say = new Function(cut('function marbleLoopText(loop, start){', "for(const id of ['clab-tableLoop'") + 'return marbleLoopText;')();
    // energy of a rolling marble (a fifth of m v² sits in its spin) that just stays on the track at the top
    const g = 9.81, loop = 20, R = loop / 200, v2 = g * R, least = (2 * R + (v2 / 2 + v2 / 5) / g) * 100;
    expect(least).toBeCloseTo(27, 6);
    expect(say(loop, 36)).toContain('could start at 27 (1.35 × 20)');
    expect(say(loop, 36)).toContain(`About ${Math.round((1 - least / 36) * 100)}%`);
    expect(say(loop, 27)).toContain('Almost none of its energy');
    expect(say(loop, 20)).toContain('too low without a push');
    // the units cancel, so inches give the same share
    const share = text => text.match(/About (\d+)%/)[1];
    expect(share(say(20 / 2.54, 36 / 2.54))).toBe(share(say(20, 36)));
    for (const [a, b] of [[0, 30], [20, 0], [NaN, NaN], [-5, 10]]) expect(say(a, b)).toBe('');
  });

  it('reads saved answers safely, whatever they hold', () => {
    const read = saved => new Function('localStorage', 'LAB_KEY', 'LAB_WORDS_MAX', 'LAB_QUESTIONS', 'BENCH', cut('let labAnswers = ', 'const LAB_TOTAL') + 'return labAnswers;')({ getItem: () => saved }, 'k', 400, [{ id: 'mass' }], [{ id: 'stop' }]);
    expect(read('{"mass":{"matched":true,"used":1,"words":"  "},"stop":{"words":"it is heat","again":true},"other":{"matched":true}}')).toEqual({ mass: { matched: true, used: false }, stop: { matched: false, used: false, again: true, words: 'it is heat' } });
    expect(read(JSON.stringify({ stop: { words: 'x'.repeat(5000) } })).stop.words.length).toBe(400);
    for (const bad of ['', 'null', '[]', '7', '{"mass":5}', '{"stop":{"words":{"a":1}}}', 'not json']) expect(() => read(bad)).not.toThrow();
    expect(read('{"stop":{"words":{"a":1}}}').stop).toEqual({ matched: false, used: false });
  });

  it('quotes real coasters that obey the drop they fall through', () => {
    const real = new Function('return ' + cut('const REAL_COASTERS = [', '];').replace('const REAL_COASTERS = ', '') + ']')();
    expect(real.length).toBeGreaterThanOrEqual(6);
    for (const c of real.filter(c => !c.launched)) expect(c.speed, c.name).toBeLessThanOrEqual(Math.sqrt(2 * G0 * c.drop) * 3.6 + 6);
  });
});
