// Particle Lab 3D: the evidence a student collects. Forces on one chosen particle, how fast particles move, reactions
// counted both ways, and "Try this" steps that tick themselves off. Each reading is held to a law or to the engine's own
// forces, and no step may be ticked without the runs that support it.
import { beforeAll, describe, expect, it } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const STEP = 1 / 120, say = (key, english) => english;
let M;

function start(preset, options = {}, { seed = 2048, temperature, box } = {}) {
  const base = M.defaults[preset], opts = M.restoreOptions({ energy: base.energy, ...base.options, ...options });
  const T = temperature || M.startTemperature(preset, opts.substance), edge = box || base.boxSize;
  const sys = M.make(preset, opts, T, seed, edge); sys.run = seed;
  return { preset, opts, box: edge, T, seed, log: [], sys, settings: M.stepSettings({ preset, molecular: opts, temperature: T, gravity: base.gravity || 0 }, edge, 0) };
}
function run(lab, seconds, each, every = 24) {
  for (let i = 1; i <= Math.round(seconds * 120); i += 1) {
    M.advance(lab.sys, lab.settings, STEP);
    if (i % every === 0) { const info = M.readout(lab.sys, lab.box); lab.log = M.record(lab.sys, info) || lab.log; if (each) each(info); }
  }
  return M.readout(lab.sys, lab.box);
}

beforeAll(() => { resetStemLab(); loadTool('stem_lab/stem_tool_particlelab3d.js', 'particleLab3d'); M = window.__alloParticleLabPure.molecular; });

describe('forces on one particle', () => {
  it('lists pulls and pushes that add up to the force the engine moves it with', () => {
    for (const preset of ['molecules', 'reaction', 'brownian', 'infrared', 'squeeze']) {
      const lab = start(preset); run(lab, 1);
      for (const index of [0, 7, Math.floor(lab.sys.particles.length / 2)]) {
        const forces = M.forcesOn(lab.sys, index);
        for (const axis of [0, 1, 2]) expect(forces.rows.reduce((sum, row) => sum + row.force[axis], 0), `${preset} ${index}`).toBeCloseTo(forces.net[axis], 1);
        expect(forces.rest, `${preset}: nothing left unexplained`).toBeLessThan(0.5);
        expect(forces.netSize).toBeLessThanOrEqual(forces.pull + forces.push + 0.5);
      }
    }
  }, 300000);

  it('gives two neighbors equal and opposite forces', () => {
    const lab = start('squeeze'); run(lab, 2); let pairs = 0;
    for (let i = 0; i < lab.sys.particles.length; i += 1) for (const row of M.forcesOn(lab.sys, i).rows) {
      const back = M.forcesOn(lab.sys, row.j).rows.find(other => other.j === i); expect(back, `${row.j} answers ${i}`).toBeTruthy();
      for (const axis of [0, 1, 2]) expect(back.force[axis] + row.force[axis]).toBeCloseTo(0, 3);
      if ((pairs += 1) > 60) return;
    }
    expect(pairs).toBeGreaterThan(5);
  }, 300000);

  it('holds an atom inside a crystal harder than one at its corner', () => {
    const lab = start('melting', { energy: 'bath' }, { temperature: 20 }); run(lab, 2);
    const held = lab.sys.particles.map((p, index) => M.forcesOn(lab.sys, index)).sort((a, b) => a.near - b.near), few = held.slice(0, 8), many = held.slice(-8), mean = list => list.reduce((sum, item) => sum + item.hold, 0) / list.length;
    expect(many[0].near).toBeGreaterThan(few[7].near);
    expect(mean(many)).toBeGreaterThan(mean(few) * 1.3);
  }, 300000);
});

describe('how fast particles move', () => {
  it('spreads speeds as Maxwell says, at the average he predicts', () => {
    for (const [preset, options, temperature, mass] of [['molecules', { molecule: 'N2' }, 300, 28], ['molecules', { molecule: 'CH4' }, 300, 16]]) {
      const lab = start(preset, options, { temperature }), speeds = run(lab, 24).speeds, theory = Math.sqrt(8 * 8.314 * temperature / (Math.PI * mass / 1000)); // the textbook formula, in SI units
      expect(speeds.groups.all.mean / theory, options.molecule).toBeGreaterThan(0.93); expect(speeds.groups.all.mean / theory).toBeLessThan(1.07);
      const curve = v => { const row = speeds.theory.reduce((a, b) => (Math.abs(b[0] - v) < Math.abs(a[0] - v) ? b : a)); return row[1]; };
      for (const [v, share] of speeds.groups.all.points) expect(Math.abs(share - curve(v)), `${options.molecule} at ${v} m/s`).toBeLessThan(5);
    }
  }, 300000);

  it('finds atoms in a droplet moving as fast as the gas around them', () => {
    const lab = start('squeeze', { energy: 'bath' }, { temperature: 110, box: 8 }), groups = run(lab, 26).speeds.groups;
    expect(groups.dense.mean / groups.gas.mean).toBeGreaterThan(0.9);
    expect(groups.dense.mean / groups.gas.mean).toBeLessThan(1.1);
  }, 300000);
});

describe('reactions counted both ways', () => {
  it('keeps reacting at balance, about as often one way as the other', () => {
    const lab = start('reaction', { catalyst: true }, { temperature: 600 }); run(lab, 20); const from = lab.log[lab.log.length - 1]; run(lab, 25); const to = lab.log[lab.log.length - 1];
    const forward = to.on - from.on, back = to.back - from.back;
    expect(forward).toBeGreaterThan(5); expect(back).toBeGreaterThan(5);
    expect(Math.abs(forward - back) / (forward + back)).toBeLessThan(0.35);
  }, 300000);

  it('frees single ions in a polar solvent and next to none in oil', () => {
    const polar = start('dissolving', { solvent: 'polar' }), oily = start('dissolving', { solvent: 'nonpolar' }); let a = 0, b = 0;
    run(polar, 18, info => { if (polar.sys.time > 10) a += info.dissolved.fraction; }); run(oily, 18, info => { if (oily.sys.time > 10) b += info.dissolved.fraction; });
    expect(a).toBeGreaterThan(b * 3);
  }, 300000);
});

describe('steps that check themselves', () => {
  // Follows a run the way the lab does: every new reading is handed to the collector, which returns numbers to keep.
  function follow(lab, seconds, results, memo, more = {}) {
    run(lab, seconds, info => { const found = M.collect({ preset: lab.preset, options: lab.opts, temperature: lab.settings.temperature, info, log: lab.log, run: lab.seed, trace: false, selected: 0, results: results[lab.preset], ...more }, memo); results[lab.preset] = { ...results[lab.preset], ...found }; });
    return M.stepResults(lab.preset, results, {}, {}, say);
  }

  it('starts with nothing ticked, whatever the experiment', () => {
    for (const preset of Object.keys(M.defaults)) { const got = M.stepResults(preset, {}, {}, {}, say); expect(got.length, preset).toBe(['reaction', 'melting', 'evaporation', 'dissolving', 'squeeze'].includes(preset) ? 4 : 3); expect(got.filter(Boolean), preset).toEqual([]); }
  });

  it('ticks each pair step only once its own run has been made', () => {
    const results = {}, memo = {};
    expect(follow(start('pair', { pair: 'argon', gap: 1.6 }, { seed: 1 }), 5, results, memo).map(Boolean)).toEqual([true, false, false]);
    expect(Math.abs(results.pair.fastest - 3.82)).toBeLessThan(0.3); // argon's resting distance, in angstrom
    follow(start('pair', { pair: 'argon', shove: 'room', gap: 1 }, { seed: 2 }), 4, results, memo);
    expect(follow(start('pair', { pair: 'water', shove: 'room', gap: 1 }, { seed: 3 }), 4, results, memo)[1]).toBe(''); // two pairs are not yet a comparison
    const got = follow(start('pair', { pair: 'ions', shove: 'room', gap: 1 }, { seed: 4 }), 4, results, memo);
    expect(got[1]).toMatch(/came apart: two argon atoms\. Held: two water molecules, Na⁺ and Cl⁻/);
    expect(M.stepResults('pair', results, {}, { conclusion: 'too short' }, say)[2]).toBe('');
    expect(M.stepResults('pair', results, {}, { conclusion: 'Water holds on because its pull is deeper than room heat.' }, say)[2]).not.toBe('');
  }, 300000);

  it('does not count a lid that was moved halfway through', () => {
    const results = {}, lab = start('evaporation', { lidOpen: true }, { seed: 5 }), memo = {}; follow(lab, 15, results, memo);
    lab.opts = { ...lab.opts, lidOpen: false }; lab.settings = M.stepSettings({ preset: 'evaporation', molecular: lab.opts, temperature: 100, gravity: 0 }, lab.box, 0);
    const got = follow(lab, 20, results, memo); expect(got[0]).toBe(''); expect(got[1]).toBe('');
  }, 300000);

  it('ignores a reading left over from the chamber before', () => {
    const lab = start('pair', { pair: 'ions', shove: 'room', gap: 1 }), info = run(lab, 4);
    expect(M.collect({ preset: 'pair', options: lab.opts, temperature: 300, info, log: lab.log, run: lab.seed + 1 }, {})).toEqual({});
    expect(M.collect({ preset: 'mixing', options: lab.opts, temperature: 300, info, log: lab.log, run: lab.seed }, {})).toEqual({});
  });

  it('keeps only plain numbers from a saved project', () => {
    expect(M.restoreResults({ pair: { fastest: 3.8, bad: 'text', nan: NaN, 'a|b': 1, ['x'.repeat(40)]: 1 }, unknown: { a: 1 }, mixing: [1, 2], melting: null, __proto__: { folding: { hot: 1 } } })).toEqual({ pair: { fastest: 3.8 } });
    for (const bad of [null, undefined, 7, 'text', [], [{}]]) { expect(M.restoreResults(bad)).toEqual({}); expect(M.restoreTallies(bad)).toEqual({}); }
    const kept = M.restoreTallies({ 'reaction|medium': { 300: { time: 1, sum: 2, count: 20 }, 600: { time: -1, sum: 2, count: 3 }, no: { time: 1, sum: 1, count: 1 } }, 'reaction|medium|x': { 300: { time: 1, sum: 2, count: 20 } }, 'gas|a': { 1: { time: 1, sum: 1, count: 1 } }, 'pair|<b>': { 1: { time: 1, sum: 1, count: 1 } } });
    expect(kept).toEqual({ 'reaction|medium': { 300: { x: 300, time: 1, sum: 2, count: 20 } } });
    expect(M.restoreOptions({ probe: 'yes' }).probe).toBe(false); expect(M.restoreOptions({ probe: true }).probe).toBe(true);
  });
});
