// Particle Lab 3D: the second set of molecular processes (two particles, oil and water, folding, infrared light, heat
// flow, squeezing a gas). Each test runs the shipped engine and holds it to a law it was not told about, or to a
// comparison a student is asked to make. Margins come from measured runs.
import { beforeAll, describe, expect, it } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const STEP = 1 / 120;
let M;

function start(preset, options = {}, { seed = 2048, temperature, box } = {}) {
  const base = M.defaults[preset], opts = M.restoreOptions({ energy: base.energy, ...base.options, ...options });
  const T = temperature || M.startTemperature(preset, opts.substance), edge = box || base.boxSize;
  const sys = M.make(preset, opts, T, seed, edge);
  return { preset, opts, box: edge, T, sys, settings: M.stepSettings({ preset, molecular: opts, temperature: T, gravity: base.gravity || 0 }, edge, 0) };
}
function run(lab, seconds, each, every = 48) {
  for (let i = 1; i <= Math.round(seconds * 120); i += 1) { M.advance(lab.sys, lab.settings, STEP); if (each && i % every === 0) each(M.readout(lab.sys, lab.box)); }
  return M.readout(lab.sys, lab.box);
}
// A reading averaged over the end of a run, because a hundred atoms jitter.
function average(lab, seconds, pick) { let sum = 0, n = 0; run(lab, seconds, info => { const value = pick(info); if (value != null) { sum += value; n += 1; } M.record(lab.sys, info); }); return sum / n; }

beforeAll(() => { resetStemLab(); loadTool('stem_lab/stem_tool_particlelab3d.js', 'particleLab3d'); M = window.__alloParticleLabPure.molecular; });

describe('two particles', () => {
  it('has its valley at the resting distance, exactly as deep as the table says, with a force that is the slope', () => {
    for (const [id, pair] of Object.entries(M.pairs)) {
      for (const u of [0.85, 1, 1.4, 2.6]) expect(pair.slope(u), `${id} at ${u}`).toBeCloseTo((pair.law(u + 1e-5) - pair.law(u - 1e-5)) / 2e-5, 3);
      if (pair.repels) { expect(pair.slope(1.5)).toBeLessThan(0); continue; }
      expect(pair.law(1), id).toBeCloseTo(-1, 6);
      expect(pair.slope(1), id).toBeCloseTo(0, 6);
    }
    // Two unit charges 2.36 angstrom apart hold with about 552 kJ/mol; Coulomb alone gives 1389 / 2.36 = 589.
    expect(M.pairs.ions.depth).toBeGreaterThan(500); expect(M.pairs.ions.depth).toBeLessThan(589);
    expect(M.pairs.like.depth).toBeCloseTo(1389.35 / M.pairs.like.rest, 0);
  });

  it('keeps its total energy, and speeds up as it falls together', () => {
    for (const pair of ['argon', 'water', 'ions', 'bond']) {
      const lab = start('pair', { pair, gap: 1.6 }), totals = [], rows = []; const first = M.readout(lab.sys, lab.box).pair;
      run(lab, 6, info => { totals.push(info.pair.total); rows.push(info.pair); }, 4);
      for (const total of totals) expect(Math.abs(total - first.total) / M.pairs[pair].depth, pair).toBeLessThan(0.02);
      const fastest = rows.reduce((a, b) => (b.kinetic > a.kinetic ? b : a));
      expect(fastest.distance / M.pairs[pair].rest, `${pair} is fastest at the bottom of the valley`).toBeGreaterThan(0.85);
      expect(fastest.distance / M.pairs[pair].rest).toBeLessThan(1.15);
      expect(Math.max(...rows.map(r => r.distance))).toBeLessThan(first.distance * 1.02); // it never climbs higher than it started
    }
  }, 300000);

  it('lets room heat part argon but not water or salt, and flame heat part water but not salt', () => {
    const held = (pair, shove) => { const lab = start('pair', { pair, shove, gap: 1 }); return M.readout(lab.sys, lab.box).pair.bound; };
    expect([held('argon', 'rest'), held('argon', 'room')]).toEqual([true, false]);
    expect([held('water', 'room'), held('water', 'flame')]).toEqual([true, false]);
    expect([held('ions', 'flame'), held('bond', 'flame')]).toEqual([true, true]);
    expect(held('like', 'rest')).toBe(false);
  });

  it('follows its sliders without a new scene', () => {
    const lab = start('pair'); run(lab, 1);
    expect(M.pairFollow(lab.sys, lab.opts)).toBe(false);
    expect(M.pairFollow(lab.sys, { ...lab.opts, gap: 2.5 })).toBe(true);
    const info = M.readout(lab.sys, lab.box);
    expect(info.pair.distance).toBeCloseTo(2.5 * M.pairs.argon.rest, 6);
    expect(info.pair.kinetic).toBeCloseTo(0, 9);
    expect(info.time).toBe(0);
  });
});

describe('infrared light', () => {
  it('finds as many vibrations as the 3N - 6 rule allows, and the ones light cannot reach', () => {
    const silent = {}; for (const [id, total] of [['N2', 1], ['CO2', 4], ['H2O', 3], ['CH4', 9]]) { const modes = M.normalModes(id); expect(modes.total, id).toBe(total); silent[id] = modes.groups.filter(g => !g.absorbs).map(g => g.id); }
    expect(silent).toEqual({ N2: ['stretch'], CO2: ['symmetric'], H2O: [], CH4: ['twist', 'symmetric'] });
  });

  it('warms a gas only at a frequency that moves its charges', () => {
    const rate = (molecule, light) => { const lab = start('infrared', { molecule, light }); run(lab, 4); return lab.sys.absorbed / lab.sys.molecules.length / 4; };
    const bend = rate('CO2', 675), dark = rate('CO2', 1325);
    expect(bend).toBeGreaterThan(0.8);
    expect(bend).toBeGreaterThan(dark * 5);
    expect(rate('CO2', 2350)).toBeGreaterThan(dark * 2);
    expect(rate('H2O', 1600)).toBeGreaterThan(rate('H2O', 2600) * 3);
    expect(Math.abs(rate('N2', 2350))).toBeLessThan(1e-9);
  }, 300000);

  it('turns exactly the light it absorbs into energy of the gas', () => {
    const lab = start('infrared', { molecule: 'CO2', light: 675 }); run(lab, 5);
    const e = lab.sys.energy, gained = e.kinetic + e.pair + e.charge + e.bond + e.field - lab.sys.startEnergy;
    expect(gained).toBeGreaterThan(50);
    expect(Math.abs(gained - lab.sys.absorbed) / lab.sys.absorbed).toBeLessThan(0.05);
  }, 300000);

  it('gives the ground its heat glow where Planck and Wien put it', () => {
    let best = 0; for (let cm = 100; cm < 3000; cm += 1) if (M.heatGlow(cm, 288) > M.heatGlow(best || 100, 288)) best = cm;
    expect(best).toBeGreaterThan(560); expect(best).toBeLessThan(568); // 1.961 per cm per kelvin
    expect(M.heatGlow(best, 288)).toBeCloseTo(1, 2);
  });
});

describe('heat flow', () => {
  it('settles to an even slope in a solid, with as much heat leaving as entering', () => {
    const lab = start('conduction', { filling: 'solid' }); run(lab, 14);
    const before = { hot: lab.sys.hotIn, cold: lab.sys.coldOut }, info = run(lab, 16), profile = info.profile;
    const into = lab.sys.hotIn - before.hot, out = lab.sys.coldOut - before.cold;
    expect(out / into).toBeGreaterThan(0.75); expect(out / into).toBeLessThan(1.25);
    // Fourier's law in a uniform bar is a straight line from 600 K to 100 K.
    const xs = profile.map((_, i) => i), mean = v => v.reduce((a, b) => a + b, 0) / v.length, mx = mean(xs), my = mean(profile);
    const slope = xs.reduce((s, x, i) => s + (x - mx) * (profile[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0), left = profile.reduce((s, t, i) => s + (t - my - slope * (i - mx)) ** 2, 0), all = profile.reduce((s, t) => s + (t - my) ** 2, 0);
    expect(slope).toBeLessThan(-35);
    expect(1 - left / all).toBeGreaterThan(0.95);
  }, 300000);

  it('carries most heat through a solid, little through a gas and almost none across a vacuum', () => {
    const flow = {}; for (const filling of ['solid', 'gas', 'gap']) { const lab = start('conduction', { filling }); run(lab, 24); const row = M.tallyRows(lab.sys.tallies, 'conduction', filling, 3)[0]; expect(row.x).toBe(600); flow[filling] = row.sum / row.time; }
    expect(flow.solid).toBeGreaterThan(flow.gas * 5);
    expect(flow.gas).toBeGreaterThan(flow.gap * 3);
  }, 300000);
});

describe('oil, water and soap', () => {
  it('lets like gather with like, but keeps alcohol mixed', () => {
    const mixed = liquids => { let sum = 0; for (const seed of [2048, 2051]) { const lab = start('mixing', { liquids }, { seed }); run(lab, 14); sum += average(lab, 4, info => info.mix.mixed) / 2; } return sum; };
    const oil = mixed('oil'), alcohol = mixed('alcohol');
    expect(oil).toBeLessThan(0.6);
    expect(alcohol).toBeGreaterThan(0.88);
  }, 300000);

  it('puts soap at the border, touching both liquids', () => {
    const lab = start('mixing', { liquids: 'soap' }); run(lab, 14);
    const share = average(lab, 4, info => info.mix.bridged / info.mix.soaps);
    expect(M.readout(lab.sys, lab.box).mix.soaps).toBe(26);
    expect(share).toBeGreaterThan(0.45);
  }, 300000);
});

describe('folding', () => {
  it('folds from a random coil when it is cool, and comes apart when it is hot', () => {
    const cool = start('folding'), opened = M.readout(cool.sys, cool.box).fold.folded; run(cool, 9);
    const folded = average(cool, 5, info => info.fold.folded), hot = start('folding', {}, { temperature: 800 }); run(hot, 6);
    expect(opened).toBeLessThan(0.6);
    expect(folded).toBeGreaterThan(0.72);
    expect(average(hot, 5, info => info.fold.folded)).toBeLessThan(folded - 0.35);
  }, 300000);

  it('cannot hold its helices together once the mutation takes their contacts', () => {
    const packed = chain => { let sum = 0; for (const seed of [2048, 2049]) { const lab = start('folding', { chain }, { seed }); run(lab, 9); sum += average(lab, 5, info => info.fold.packed) / 2; } return sum; };
    expect(packed('normal')).toBeGreaterThan(packed('mutant') + 0.3);
  }, 300000);
});

describe('squeezing a gas', () => {
  // Every run squeezes the chamber from edge 16 the way the lab does, so the walls do real work.
  function squeeze(options, temperature, edge) {
    const lab = start('squeeze', options, { temperature }); let box = lab.box;
    while (box > edge + 1e-9) { const next = Math.max(edge, box - 0.5 * STEP), wall = (next - box) / 2 / STEP; box = next; Object.assign(lab.settings, { boxSize: box, wallVelocity: wall }); lab.box = box; M.advance(lab.sys, lab.settings, STEP); }
    lab.settings.wallVelocity = 0; run(lab, 5); return lab;
  }
  it('obeys the ideal gas law while it is thin', () => {
    const lab = start('squeeze', {}, { temperature: 300 }); run(lab, 2);
    let p = 0, ideal = 0; run(lab, 10, info => { p += info.pressure; ideal += info.ideal; M.record(lab.sys, info); });
    expect(p / ideal).toBeGreaterThan(0.85); expect(p / ideal).toBeLessThan(1.15);
  }, 300000);

  it('turns to liquid below the critical temperature, and its pressure falls far short of the ideal gas law', () => {
    const cold = squeeze({}, 110, 8), hot = squeeze({}, 300, 8);
    const measure = lab => { let p = 0, ideal = 0, gas = 0, n = 0; run(lab, 6, info => { p += info.pressure; ideal += info.ideal; gas += info.phase.gas; n += 1; M.record(lab.sys, info); }); return { ratio: p / ideal, gas: gas / n }; };
    const c = measure(cold), h = measure(hot);
    expect(c.gas).toBeLessThan(0.65);
    expect(c.ratio).toBeLessThan(0.6);
    expect(h.ratio).toBeGreaterThan(0.8); // above it the same squeeze only makes a denser gas
    expect(h.gas).toBeGreaterThan(0.8);
  }, 300000);
});

describe('readings collected over several runs', () => {
  it('puts the share of energetic hits near exp(-Ea / kT)', () => {
    const store = {};
    for (const T of [300, 450, 900]) for (const seed of [7, 8, 9]) { const lab = start('reaction', { barrier: 'medium' }, { seed, temperature: 300 }); lab.sys.tallies = store; lab.settings.temperature = T; run(lab, 14); }
    const rows = M.tallyRows(store, 'reaction', M.reactionSeries({ barrier: 'medium' }));
    expect(rows.map(r => r.x)).toEqual([300, 450, 900]);
    for (const row of rows) { const theory = Math.exp(-M.barriers.medium / (M.kB * row.x)), spread = Math.sqrt(theory * (1 - theory) / row.count); expect(row.count).toBeGreaterThan(80); expect(Math.abs(row.sum / row.count - theory), `${row.x} K`).toBeLessThan(3.5 * spread + 0.02); }
  }, 300000);

  it('shows the straight line behind a Brownian zigzag', () => {
    const at = {}; for (const seed of [911, 1822, 2733]) { const lab = start('brownian', { bead: 'small' }, { seed }); const wander = run(lab, 40).wander; for (const [lag, value] of wander) at[lag.toFixed(1)] = (at[lag.toFixed(1)] || 0) + value / 3; }
    // Einstein: once the bead has forgotten its first speed, twice the wait means twice the distance squared (not four times).
    expect(at['4.0'] / at['2.0']).toBeGreaterThan(1.5); expect(at['4.0'] / at['2.0']).toBeLessThan(3);
    expect(at['0.4'] / at['0.2']).toBeGreaterThan(2.6);
  }, 300000);
});
