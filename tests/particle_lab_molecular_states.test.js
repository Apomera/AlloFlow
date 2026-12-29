// Particle Lab 3D: pulling one particle out by hand, how far atoms get in a solid, a liquid and a gas, and the map of
// states. The hand must obey the energy books, the liquid must spread as real liquid argon does, and the dashed boundary
// on the map must match measured densities.
import { beforeAll, describe, expect, it } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const SALT_SEED = 21, SALT_IONS = [1, 6, 12];
const STEP = 1 / 120, say = (key, english) => english;
let M;

function start(preset, options = {}, { seed = 2048, temperature, box, selected = 0 } = {}) {
  const base = M.defaults[preset], opts = M.restoreOptions({ energy: base.energy, ...base.options, ...options });
  const T = temperature || M.startTemperature(preset, opts.substance), edge = box || base.boxSize;
  const sys = M.make(preset, opts, T, seed, edge); sys.run = seed; sys.tallies = {};
  const lab = { preset, opts, box: edge, T, sys, choose(index) { this.settings = M.stepSettings({ preset, molecular: opts, temperature: T, gravity: base.gravity || 0, selectedParticle: index }, edge, 0); } };
  lab.choose(selected); return lab;
}
function run(lab, seconds, each) {
  for (let i = 1; i <= Math.round(seconds * 120); i += 1) { M.advance(lab.sys, lab.settings, STEP); if (each && each(lab.sys) === false) break; }
  return M.readout(lab.sys, lab.box);
}
const total = sys => sys.energy.kinetic + sys.energy.pair + sys.energy.charge + sys.energy.bond + sys.energy.field;
const pulling = { energy: 'bath', probe: true, pull: true };
const pullOut = (lab, index) => { lab.choose(index); run(lab, 27, sys => !sys.pull || sys.pull.state === 'pulling'); return lab.sys.pull; };

beforeAll(() => { resetStemLab(); loadTool('stem_lab/stem_tool_particlelab3d.js', 'particleLab3d'); M = window.__alloParticleLabPure.molecular; });

describe('pulling one particle free', () => {
  it('frees a corner atom, writes the pull down, and enters the work in the energy books', () => {
    const lab = start('melting', { ...pulling, energy: 'insulated' }, { temperature: 40 }); run(lab, 0.5);
    const near = lab.sys.particles.map((p, index) => [M.touching(lab.sys, [index]).count, index]).sort((a, b) => a[0] - b[0]), corner = near.find(row => row[0] >= 3)[1];
    const pull = pullOut(lab, corner);
    expect(pull.state).toBe('free'); expect(pull.last).toBeGreaterThan(11); // more than the strongest pull of one argon pair, 2.4 eps / sigma
    expect(pull.last).toBeLessThan(M.pullTop(lab.sys)); expect(pull.work).toBeGreaterThan(0);
    const row = lab.sys.tallies['melting|pullargon'][pull.neighbors]; expect(row.count).toBe(1); expect(row.sum).toBeCloseTo(pull.last, 6);
    expect(lab.sys.capped || 0).toBe(0);
    expect(Math.abs(total(lab.sys) - lab.sys.startEnergy - lab.sys.heatIn - lab.sys.wallWork - lab.sys.pullWork)).toBeLessThan(0.02 * lab.sys.particles.length);
  }, 300000);

  it('needs a stronger pull inside the crystal than at its corner', () => {
    const edge = [], deep = [];
    for (const seed of [1, 2]) {
      for (const [list, sign] of [[edge, 1], [deep, -1]]) {
        const lab = start('melting', pulling, { temperature: 40, seed }); lab.settings = { ...lab.settings, pull: false }; run(lab, 0.5);
        const order = lab.sys.particles.map((p, index) => [M.touching(lab.sys, [index]).count, index]).filter(row => row[0] >= 3).sort((a, b) => sign * (a[0] - b[0]));
        const pull = pullOut(lab, order[0][1]); expect(pull.state).toBe('free'); list.push(pull.last);
      }
    }
    expect(deep[0] + deep[1]).toBeGreaterThan(1.3 * (edge[0] + edge[1]));
  }, 300000);

  it('shows the pull as its own force, so the card still adds up', () => {
    const lab = start('molecules', { ...pulling, molecule: 'H2O' }); lab.choose(0); run(lab, 3);
    const forces = M.forcesOn(lab.sys, 0); expect(forces.hand).toBeGreaterThan(20); expect(forces.rest).toBeLessThan(0.5);
    for (const axis of [0, 1, 2]) expect(forces.rows.reduce((sum, row) => sum + row.force[axis], 0) + forces.hand * forces.handWay[axis]).toBeCloseTo(forces.net[axis], 1);
    expect(Math.hypot(...forces.handWay)).toBeCloseTo(1, 6); expect(forces.handWay[1]).toBeGreaterThan(0); // never down into the floor
  }, 300000);

  // The survey behind this lesson: 20 of 38 ions came out alone in the polar solvent, 5 of 40 in the nonpolar one. It is too
  // slow to repeat here, so one sample of each stands for it.
  it.each([['polar', true], ['nonpolar', false]])('counts ions that come out alone apart from those that bring a partner (%s solvent)', (solvent, mostlyAlone) => {
    const lab = start('dissolving', { ...pulling, solvent }, { seed: SALT_SEED }), seen = { free: 0, along: 0 };
    for (const ion of SALT_IONS) seen[pullOut(lab, ion).state] += 1;
    const count = series => Object.values(lab.sys.tallies['dissolving|' + series + solvent] || {}).reduce((sum, row) => sum + row.count, 0);
    expect(count('pull')).toBe(seen.free); expect(count('pair')).toBe(seen.along); expect(seen.free + seen.along).toBe(SALT_IONS.length);
    expect(seen.free > seen.along).toBe(mostlyAlone); expect(lab.sys.capped || 0).toBe(0);
  }, 600000);

  it('has nothing to pull against in a lone atom, and does nothing until asked', () => {
    const lab = start('evaporation', { ...pulling, lidOpen: false }); run(lab, 1);
    const alone = lab.sys.particles.findIndex((p, index) => M.touching(lab.sys, [index]).count === 0);
    if (alone >= 0) { lab.choose(alone); run(lab, 0.05); expect(lab.sys.pull.state).toBe('loose'); expect(lab.sys.pull.size).toBe(0); }
    for (const quiet of [{ probe: false, pull: true }, { probe: true, pull: false }]) { const other = start('melting', quiet); run(other, 0.2); expect(other.sys.pull).toBe(null); expect(other.sys.pullWork).toBe(0); }
    for (const preset of Object.keys(M.defaults)) expect(M.stepSettings({ preset, molecular: M.restoreOptions(pulling), temperature: 300, gravity: 0 }, 9, 0).pull, preset).toBe(['melting', 'evaporation', 'molecules', 'dissolving'].includes(preset));
  }, 300000);

  it('keeps hold of the same atom when others leave through the open lid', () => {
    const lab = start('evaporation', { ...pulling, lidOpen: true }, { temperature: 110 }); let target = null;
    run(lab, 12, sys => { if (!sys.pull) return true; target = target || sys.pull.target; expect(sys.pull.target).toBe(target); return true; });
    expect(target).toBeTruthy(); expect(lab.sys.escaped).toBeGreaterThan(0);
  }, 300000);
});

describe('how far neighbors drift apart', () => {
  it('stays level in a solid, although the small crystal slides and turns, and climbs in a liquid and a gas', () => {
    const solid = start('melting', { energy: 'bath' }, { temperature: 50 }), warm = start('melting', { energy: 'bath' }, { temperature: 95 });
    const cold = run(solid, 14).roam.solid, loose = run(warm, 22).roam, last = path => path[path.length - 1][1];
    expect(last(cold)).toBeLessThan(0.2 * 3.82); // a small part of the distance between neighbors
    expect(last(cold) - cold[Math.floor(cold.length / 2)][1]).toBeLessThan(0.15); // it has levelled off
    expect(last(loose.liquid)).toBeGreaterThan(2.5 * last(cold)); expect(last(loose.gas)).toBeGreaterThan(last(loose.liquid));
    expect(cold[0]).toEqual([0, 0]); expect(cold[cold.length - 1][0]).toBeGreaterThan(4); // trillionths of a second
  }, 300000);
});

describe('squeezing at another speed', () => {
  it('does the same work on the gas at 4x as at 1x', () => {
    const work = {};
    for (const speed of [1, 4]) {
      work[speed] = 0;
      for (const seed of [1, 2]) {
        // As the tool does it: the walls move once per frame, by the chamber time that passed since the last frame.
        const lab = start('squeeze', { energy: 'insulated' }, { temperature: 200, box: 13, seed }); let edge = 13, clock = 0;
        for (let frame = 0; frame < 540 / speed; frame += 1) {
          const wait = lab.sys.time - clock, move = Math.max(-0.5 * wait, 9 - edge); clock = lab.sys.time; edge += move;
          const settings = M.stepSettings({ preset: 'squeeze', molecular: lab.opts, temperature: 200, gravity: 0, selectedParticle: 0 }, edge, wait ? move / wait / 2 : 0);
          for (let i = 0; i < 2 * speed; i += 1) M.advance(lab.sys, settings, STEP);
        }
        expect(edge).toBeCloseTo(9, 6); expect(Math.abs(total(lab.sys) - lab.sys.startEnergy - lab.sys.wallWork)).toBeLessThan(0.05 * lab.sys.particles.length); work[speed] += lab.sys.wallWork;
      }
    }
    expect(work[4] / work[1]).toBeGreaterThan(0.94); expect(work[4] / work[1]).toBeLessThan(1.06); // walls that jumped did 10 % too much
  }, 300000);
});

describe('the map of states', () => {
  it('draws the boundary where measured densities put it', () => {
    // Saturated argon at 100 K and 130 K and krypton at 150 K (NIST webbook): liquid and vapor density, kg per cubic meter
    for (const [id, mass, T, liquid, vapor] of [['argon', 39.948, 100, 1313.7, 16.859], ['argon', 39.948, 130, 1068.1, 103.56], ['krypton', 83.798, 150, 2165.9, 49.891]]) {
      const edge = M.boundary(id, T, 160), volume = density => 160 * mass * 1.66054 / density;
      expect(edge.liquid / volume(liquid), `${id} liquid`).toBeGreaterThan(0.95); expect(edge.liquid / volume(liquid), `${id} liquid`).toBeLessThan(1.05);
      expect(edge.gas / volume(vapor), `${id} vapor`).toBeGreaterThan(0.7); expect(edge.gas / volume(vapor), `${id} vapor`).toBeLessThan(1.4);
    }
    expect(M.boundary('argon', 151, 160)).toBe(null);
    const top = M.boundary('argon', 150.69, 160); expect(top.liquid).toBeLessThan(M.criticalVolume('argon', 160)); expect(top.gas).toBeGreaterThan(M.criticalVolume('argon', 160));
  });

  it('places a dot once the walls rest, and packs atoms together only below the critical temperature', () => {
    const tallies = {}, share = {};
    for (const T of [110, 220]) {
      const lab = start('squeeze', { energy: 'bath' }, { temperature: T, box: 8 }); lab.sys.tallies = tallies; // dense enough for droplets to form within seconds
      run(lab, 3.5); expect(M.mapDots(tallies, 'argon').filter(dot => dot.T === T)).toEqual([]);
      run(lab, 10); const dots = M.mapDots(tallies, 'argon').filter(dot => dot.T === T); expect(dots).toHaveLength(1); share[T] = dots[0];
    }
    expect(share[110].inside).toBe(true); expect(share[220].inside).toBe(false);
    expect(share[110].share).toBeGreaterThan(share[220].share + 0.25);
    expect(M.mapDots(tallies, 'xenon')).toEqual([]);
  }, 300000);

  it('ticks its step only with three temperatures and six dots, and survives a saved project', () => {
    const dot = (time, sum) => ({ x: 0, time, sum, count: time }), tallies = {};
    for (const T of [100, 130, 200]) tallies[`squeeze|argon${T}`] = { 40: { ...dot(6, T < 150 ? 4 : 1), x: 40 }, 90: { ...dot(6, T < 150 ? 3 : 0), x: 90 } };
    const saved = M.restoreTallies(JSON.parse(JSON.stringify(tallies))); expect(M.mapDots(saved, 'argon')).toHaveLength(6);
    expect(M.stepResults('squeeze', {}, saved, {}, say)[3]).toMatch(/dots under the line/);
    delete saved['squeeze|argon200']; expect(M.stepResults('squeeze', {}, saved, {}, say)[3]).toBe('');
  });

  it('compares pulls only when both kinds have been tried', () => {
    const row = (x, force) => ({ x, time: 5, sum: force, count: 1 });
    expect(M.stepResults('evaporation', {}, { 'evaporation|pullargon': { 5: row(5, 25), 6: row(6, 26) } }, {}, say)[3]).toBe('');
    expect(M.stepResults('evaporation', {}, { 'evaporation|pullargon': { 5: row(5, 25), 11: row(11, 50) } }, {}, say)[3]).toBe('an atom held by few neighbors (5) came free at 25 pN, one held by many (11) at 50 pN');
    const ions = (alone, along) => ({ ...(alone && { 'dissolving|pullpolar': { 3: { x: 3, time: 5, sum: 400, count: alone } } }), ...(along && { 'dissolving|pairnonpolar': { 3: { x: 3, time: 5, sum: 400, count: along } } }) });
    expect(M.stepResults('dissolving', {}, ions(3, 0), {}, say)[3]).toBe(''); expect(M.stepResults('dissolving', {}, ions(3, 2), {}, say)[3]).toBe('');
    expect(M.stepResults('dissolving', {}, ions(4, 3), {}, say)[3]).toBe('ions that came out alone: 4 of 4 in the polar solvent, 0 of 3 in the nonpolar one');
  });
});
