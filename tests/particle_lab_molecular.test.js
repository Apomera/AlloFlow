// Particle Lab 3D: the molecular processes, first set (melting, evaporation, molecules, dissolving, reactions, Brownian
// motion), and the checks that every process must pass. The second set is in particle_lab_molecular_processes.test.js.
// The physics tests run the shipped engine and compare it with what theory says it should do. Margins come from
// measured runs, wide enough for the jitter of about a hundred particles and far too narrow for a wrong force law. Time limits are long because they must pass on a busy laptop.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const STEP = 1 / 120;
let M;

function start(preset, options = {}, seed = 2048, temperature) {
  const opts = M.restoreOptions({ energy: M.defaults[preset].energy, ...M.defaults[preset].options, ...options });
  const T = temperature || M.startTemperature(preset, opts.substance), box = M.defaults[preset].boxSize;
  const sys = M.make(preset, opts, T, seed, box);
  return { preset, opts, box, sys, settings: M.stepSettings({ preset, molecular: opts, temperature: T, gravity: M.defaults[preset].gravity || 0 }, box, 0) };
}
function run(lab, seconds, each) {
  for (let i = 1; i <= Math.round(seconds * 120); i += 1) {
    M.advance(lab.sys, lab.settings, STEP);
    if (each && i % 24 === 0) each(M.readout(lab.sys, lab.box));
    if (i % 48 === 0) M.record(lab.sys, M.readout(lab.sys, lab.box));
  }
  return M.readout(lab.sys, lab.box);
}
const energyOf = sys => sys.energy.kinetic + sys.energy.pair + sys.energy.charge + sys.energy.bond + sys.energy.field;

beforeAll(() => {
  resetStemLab();
  loadTool('stem_lab/stem_tool_particlelab3d.js', 'particleLab3d');
  M = window.__alloParticleLabPure.molecular;
});

describe('molecular engine', () => {
  it('opens every process at its setpoint, from any starting arrangement', () => {
    // Seed 2076 once placed two solvent molecules nose to tail; they fell into each other and the salt chamber
    // opened at a hundred million kelvin.
    // A pair has no temperature, and a heat-flow bar starts cold between its two walls.
    for (const preset of M.presets.filter(id => id !== 'pair' && id !== 'conduction')) for (const seed of [2048, 2076, 2100]) {
      const lab = start(preset, {}, seed), T = lab.settings.temperature;
      const info = run(lab, 0.5);
      expect(info.temperature, `${preset} seed ${seed}`).toBeGreaterThan(T * 0.6);
      expect(info.temperature, `${preset} seed ${seed}`).toBeLessThan(T * 1.5);
      expect(lab.sys.particles.every(p => [p.x, p.y, p.z, p.vx, p.vy, p.vz].every(Number.isFinite))).toBe(true);
    }
  }, 300000);

  it('conserves energy in an insulated, closed chamber', () => {
    for (const preset of M.presets.filter(id => id !== 'conduction')) { // its walls add and remove heat by design
      const lab = start(preset, { energy: 'insulated', lidOpen: false });
      run(lab, 4);
      const drift = energyOf(lab.sys) - lab.sys.startEnergy - lab.sys.heatIn - lab.sys.wallWork - (lab.sys.absorbed || 0);
      expect(Math.abs(drift) / lab.sys.energy.kinetic, preset).toBeLessThan(0.03);
      expect(lab.sys.capped || 0, `${preset} never needs the speed safety net`).toBe(0);
    }
  }, 300000);

  it('melts and boils a crystal, and the heat then goes into separating atoms before speeding them up', () => {
    const lab = start('melting', { substance: 'argon' });
    expect(run(lab, 2).phase.solid).toBeGreaterThan(0.85);
    run(lab, 48);
    const log = lab.sys.log, last = log[log.length - 1], boiling = log.filter(r => r.gas > 0.1 && r.gas < 0.8), steam = log.filter(r => r.gas > 0.95);
    expect(Math.max(...log.map(r => r.liquid || 0))).toBeGreaterThan(0.3); // it passes through a liquid
    expect(last.gas).toBeGreaterThan(0.95);
    expect(boiling.length).toBeGreaterThan(8);
    expect(steam.length).toBeGreaterThan(3);
    const slope = rows => (rows[rows.length - 1].T - rows[0].T) / (rows[rows.length - 1].q - rows[0].q);
    expect(slope(steam)).toBeGreaterThan(slope(boiling) * 1.5);
  }, 300000);

  it('cools a liquid by letting its fastest atoms leave, more than a closed chamber cools', () => {
    const open = start('evaporation', { lidOpen: true }), shut = start('evaporation', { lidOpen: false });
    const a = run(open, 40), b = run(shut, 40), late = lab => lab.sys.log.slice(-25).reduce((sum, row) => sum + row.T / 25, 0); // ten-second means
    expect(b.count).toBe(120);
    expect(a.escaped).toBeGreaterThan(5);
    expect(a.count).toBe(120 - a.escaped);
    expect(late(open)).toBeLessThan(late(shut) - 4);
    expect(a.escapedEnergy).toBeGreaterThan(a.temperature * 1.5 * M.kB); // leavers carry more than the average atom
  }, 300000);

  it('shares energy equally between every way a molecule can move', () => {
    for (const molecule of ['N2', 'CO2', 'H2O', 'CH4']) {
      const lab = start('molecules', { molecule }), sum = { travel: 0, tumble: 0, vibrate: 0 }; let n = 0;
      run(lab, 12, info => { n += 1; for (const key of Object.keys(sum)) sum[key] += info.motion[key]; });
      const theory = M.motionExpected(molecule, 300);
      for (const key of Object.keys(sum)) expect(sum[key] / n / theory[key], `${molecule} ${key}`).toBeCloseTo(1, 0.7);
    }
  }, 300000);

  it('dissolves salt in a polar solvent and not in a nonpolar one', () => {
    const polar = run(start('dissolving', { solvent: 'polar' }), 20).dissolved, oily = run(start('dissolving', { solvent: 'nonpolar' }), 20).dissolved;
    expect(polar.ions).toBe(24);
    expect(polar.shell).toBeGreaterThan(oily.shell * 3);
    expect(polar.contacts).toBeLessThan(oily.contacts);
    expect(polar.free).toBeGreaterThan(oily.free);
  }, 600000); // the slowest chamber: 192 particles with charges

  it('reacts more often when it is hotter or catalysed, and never loses an atom', () => {
    const trial = (options, T) => { const lab = start('reaction', options, 2048, 300); lab.settings.temperature = T; const r = run(lab, 20); expect(r.species.AB + r.species.BC).toBe(36); expect(r.species.A).toBe(r.species.BC); return r.energetic / r.hits; };
    const cold = trial({}, 300), hot = trial({}, 600), catalysed = trial({ catalyst: true }, 300);
    expect(hot).toBeGreaterThan(cold * 2);
    expect(catalysed).toBeGreaterThan(cold * 2);
  }, 300000);

  it('gives a heavy bead the same average energy as a molecule, so it moves more slowly', () => {
    let bead = 0, molecule = 0, speed = 0, moleculeSpeed = 0, mass = 0;
    for (const seed of [911, 1822, 2733, 3644]) run(start('brownian', { bead: 'medium' }, seed), 15, info => { bead += info.bead.energy; molecule += info.bead.moleculeEnergy; speed += info.bead.speed; moleculeSpeed += info.bead.moleculeSpeed; mass = info.bead.mass; });
    expect(bead / molecule).toBeGreaterThan(0.6);
    expect(bead / molecule).toBeLessThan(1.5);
    expect(moleculeSpeed / speed).toBeGreaterThan(Math.sqrt(mass) * 0.7);
  }, 300000);

  it('shows a saved moment and returns to the live one unchanged', () => {
    const lab = start('evaporation'), sys = lab.sys;
    const early = M.snapshot(sys), firstX = sys.particles[0].x;
    run(lab, 3);
    const live = sys.particles.map(p => [p.x, p.vx]);
    M.showSnapshot(sys, early);
    expect(sys.particles.length).toBe(early.length);
    expect(sys.particles[0].x).toBe(firstX);
    M.showLive(sys);
    expect(sys.particles.map(p => [p.x, p.vx])).toEqual(live);
    run(lab, 0.2);
    expect(sys.particles[0].x).not.toBe(live[0][0]);
  });

  it('adds no log row while the chamber is paused', () => {
    const lab = start('melting'); run(lab, 1);
    const rows = lab.sys.log.length;
    M.record(lab.sys, M.readout(lab.sys, lab.box)); M.record(lab.sys, M.readout(lab.sys, lab.box));
    expect(lab.sys.log.length).toBeLessThanOrEqual(rows + 1);
  });

  it('keeps only known options from saved data', () => {
    const clean = M.restoreOptions(null);
    expect(clean).toMatchObject({ substance: 'argon', molecule: 'H2O', solvent: 'polar', lidOpen: true, forces: true, catalyst: false });
    for (const bad of ['x', 7, [], { substance: 'plutonium', molecule: {}, energy: '__proto__', colors: 3, catalyst: 'yes', pair: 'constructor', gap: 'far', light: -5, chain: [] }]) expect(M.restoreOptions(bad)).toEqual(clean);
    expect(M.restoreOptions({ substance: 'xenon', lidOpen: false }).substance).toBe('xenon');
    expect(M.restoreOptions({ gap: 99, light: 1e9 })).toMatchObject({ gap: 3, light: 4000 });
  });
});

describe('molecular processes in the lab', () => {
  let host, root, saved, spoken;
  const button = text => Array.from(host.querySelectorAll('button')).find(b => b.textContent.trim().endsWith(text));
  const click = async element => { await act(async () => { element.dispatchEvent(new MouseEvent('click', { bubbles: true })); await new Promise(r => setTimeout(r, 10)); }); };
  async function mount(state = {}, extra = {}) {
    resetStemLab();
    const config = loadTool('stem_lab/stem_tool_particlelab3d.js', 'particleLab3d'); spoken = [];
    const Lab = () => { const [toolData, setToolData] = React.useState({ particleLab3d: state }); saved = toolData.particleLab3d; return config.render(makeCtx({ toolData, setToolData, announceToSR: text => spoken.push(text), addToast: vi.fn(), ...extra })); };
    host = document.createElement('div'); document.body.appendChild(host); root = ReactDOMClient.createRoot(host);
    await act(async () => { root.render(React.createElement(Lab)); await new Promise(r => setTimeout(r, 20)); });
  }
  beforeEach(() => { host = root = null; });
  afterEach(() => { if (root) act(() => root.unmount()); if (host) host.remove(); });

  it('opens from one button, offers twelve processes in three families and gives the classic chamber its conditions back', async () => {
    await mount({ temperature: 450, boxSize: 13 });
    expect(host.querySelector('#particle-process-row')).toBeNull();
    await click(button('Molecular'));
    expect(saved).toMatchObject({ preset: 'melting', temperature: 50, boxSize: 10 });
    expect(host.querySelectorAll('#particle-process-row button').length).toBe(12);
    expect(Array.from(host.querySelectorAll('#particle-process-row [role="group"]')).map(g => g.querySelectorAll('button').length)).toEqual([4, 4, 4]);
    expect(host.querySelector('#particle-molecular-bench')).not.toBeNull();
    for (const [label, id] of [['Evaporate', 'evaporation'], ['Spin and vibrate', 'molecules'], ['Dissolve salt', 'dissolving'], ['React', 'reaction'], ['Brownian motion', 'brownian'], ['Two particles', 'pair'], ['Oil and water', 'mixing'], ['Fold a chain', 'folding'], ['Infrared light', 'infrared'], ['Heat flow', 'conduction'], ['Squeeze a gas', 'squeeze']]) {
      await click(button(label));
      expect(saved.preset).toBe(id);
      expect(host.querySelectorAll('#particle-preset-row [aria-pressed="true"]').length).toBe(1);
      expect(host.querySelectorAll('#particle-process-row [aria-pressed="true"]').length).toBe(1);
      expect(host.querySelectorAll('.particle-mol-chart').length).toBeGreaterThanOrEqual(2);
      expect(host.querySelector('#particle-molecular-bench ol').children.length, id).toBe(['reaction', 'melting', 'evaporation', 'dissolving', 'squeeze'].includes(id) ? 4 : 3); // things to try, for every process
      expect(saved.gravity, 'only the liquids need gravity').toBe(id === 'mixing' ? 1 : 0);
    }
    await click(button('Gas'));
    expect(saved).toMatchObject({ preset: 'gas', temperature: 450, boxSize: 13 });
    expect(host.querySelector('#particle-molecular-bench')).toBeNull();
  }, 90000); // opens and settles thirteen chambers

  it('saves each choice, and moving the temperature slider takes over from the burner', async () => {
    await mount({ preset: 'melting' });
    await click(button('Xenon'));
    expect(saved.molecular.substance).toBe('xenon');
    expect(saved.temperature).toBe(100);
    await click(button('Cool'));
    expect(saved.molecular.energy).toBe('cool');
    const slider = host.querySelector('.particle-mol-controls input[type="range"]');
    await act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(slider, '200'); slider.dispatchEvent(new Event('input', { bubbles: true })); slider.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 10)); });
    expect(saved.molecular.energy).toBe('bath');
  });

  it('sets the light from a vibration, and shows only controls that mean something', async () => {
    await mount({ preset: 'infrared', molecular: { molecule: 'CO2' } });
    await click(button('Shine 2349'));
    expect(saved.molecular.light).toBe(2350);
    expect(button('Shine 2349').getAttribute('aria-pressed')).toBe('true');
    expect(button('Shine 667').getAttribute('aria-pressed')).toBe('false');
    await click(button('Two particles'));
    expect(button('Burner on')).toBeUndefined();
    await click(button('Na\u207A and Cl\u207B'));
    expect(saved.molecular.pair).toBe('ions');
    expect(host.querySelector('#particle-molecular-title').textContent).toContain('Na\u207A and Cl\u207B');
    await click(button('Heat flow'));
    expect(host.querySelector('.particle-mol-controls').textContent).toContain('Hot wall: 600 K');
    expect(button('Hold temperature')).toBeUndefined();
    await click(button('Squeeze a gas'));
    await click(button('Squeeze'));
    expect(host.querySelector('.particle-mol-controls').textContent).toContain('Container edge: 8 u');
  });

  it('explains why gas-law tools are off here instead of recording a misleading trial', async () => {
    await mount({ preset: 'reaction' });
    await click(button('Record this trial'));
    expect(saved.trials || []).toEqual([]);
    expect(spoken.join(' ')).toContain('Keep this run to compare');
    expect(button('Pump +8').getAttribute('aria-disabled')).toBe('true');
    await click(button('Keep this run to compare'));
    expect(spoken.join(' ')).toContain('Run the chamber for a few seconds');
  });

  it('reports the process that was run, not an ideal gas, to the lab report and the coach', async () => {
    const coach = vi.fn().mockResolvedValue('What changed when you moved the light?'), copied = []; window.alloCopyText = text => { copied.push(text); return true; };
    try {
      await mount({ preset: 'infrared', molecular: { molecule: 'CO2', light: 675, energy: 'insulated' }, prediction: 'The gas will warm.' }, { aiHintsEnabled: true, callGemini: coach });
      await click(button('Ask lab coach'));
      expect(coach).toHaveBeenCalledTimes(1);
      expect(coach.mock.calls[0][0]).toContain('Infrared light. Carbon dioxide');
      expect(coach.mock.calls[0][0]).not.toContain('Chamber gas');
      await click(button('Copy complete lab report'));
      expect(copied[0]).toContain('# Particle Lab 3D: Infrared light');
      expect(copied[0]).toContain('The gas will warm.');
      expect(copied[0]).toContain('Real molecules absorb in fixed quantum steps');
      expect(copied[0]).not.toContain('Compressibility');
    } finally { delete window.alloCopyText; }
  });

  it('shows what a student measured under each step, in the report and to the coach, until they start again', async () => {
    const coach = vi.fn().mockResolvedValue('Why did argon let go?'), copied = []; window.alloCopyText = text => { copied.push(text); return true; };
    try {
      await mount({ preset: 'pair', molResults: { pair: { fastest: 3.81, 'argon.held': 0, 'water.held': 1, 'ions.held': 1 }, infrared: 'x' } }, { aiHintsEnabled: true, callGemini: coach });
      const steps = () => Array.from(host.querySelectorAll('.particle-mol-steps li')).map(li => li.classList.contains('is-done'));
      expect(steps()).toEqual([true, true, false]);
      expect(host.querySelector('.particle-mol-steps').textContent).toContain('You measured: came apart: two argon atoms. Held: two water molecules, Na\u207A and Cl\u207B.');
      expect(host.querySelector('.particle-mol-count').textContent).toBe('2 of 3 measured');
      await click(button('Copy complete lab report')); expect(copied[0]).toContain('You measured: fastest when 3.81 \u00C5 apart.');
      await click(button('Ask lab coach')); expect(coach.mock.calls[0][0]).toContain('and measured: came apart: two argon atoms');
      await click(button('Start these steps again'));
      expect(steps()).toEqual([false, false, false]); expect(saved.molResults).toEqual({}); expect(host.querySelector('.particle-mol-count')).toBeNull();
    } finally { delete window.alloCopyText; }
  });

  it('shows the forces on one particle on request, for every process that has more than two', async () => {
    await mount({ preset: 'melting', selectedParticle: 9999 });
    await click(button('Forces on one particle'));
    expect(saved.molecular.probe).toBe(true); expect(saved.selectedParticle).toBeLessThan(200); // a particle that is there
    expect(button('Forces on one particle').getAttribute('aria-pressed')).toBe('true');
    expect(spoken.join(' ')).toContain('Showing the forces on particle');
    expect(host.querySelector('.particle-mol-chart').textContent).toContain('Forces on particle ' + (saved.selectedParticle + 1));
    await click(button('Two particles')); expect(button('Forces on one particle')).toBeUndefined();
  });

  it('never counts more than five of five chambers explored', () => {
    resetStemLab();
    const quest = loadTool('stem_lab/stem_tool_particlelab3d.js', 'particleLab3d').questHooks.find(q => q.id === 'particle_presets'), presetsSeen = {};
    for (const id of ['gas', 'melting', 'pair', 'folding']) presetsSeen[id] = true;
    expect([quest.check({ presetsSeen }), quest.progress({ presetsSeen })]).toEqual([false, '4/5']);
    presetsSeen.infrared = presetsSeen.squeeze = true;
    expect([quest.check({ presetsSeen }), quest.progress({ presetsSeen })]).toEqual([true, '5/5']);
  });

  it('survives hostile saved data', async () => {
    await mount({ preset: 'dissolving', molecular: { solvent: '<b>', energy: null, colors: {} }, processesRun: 'x', temperature: 'hot', molResults: { dissolving: { first: 'x', 'warm.polar': NaN }, pair: [] }, molTallies: { 'reaction|medium': 'x', '<b>|x': {} }, selectedParticle: -4 });
    expect(host.querySelector('#particle-molecular-title').textContent).toContain('Polar solvent');
  });
});
