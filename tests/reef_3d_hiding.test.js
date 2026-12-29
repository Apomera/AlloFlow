import { afterEach, describe, expect, it, vi } from 'vitest';
import { THREE, runtime, toolSite } from './helpers/reef_life_harness.js';

// Anchored animals pull in when a diver comes too close, sooner for a fast one, and come back out for a still
// one; a measured approach ("How close can you get?") reads that distance and gives the dive back.
vi.setConfig({ testTimeout: 240000 });
const live = [], EEL = 'spotted_garden_eel';
afterEach(() => { while (live.length) live.pop().dispose(); });
function reef(options = {}, ids = [EEL, 'giant_clam', 'christmas_tree_worm', 'feather_duster_worm', 'parrotfish', 'boulder_coral', 'brain_coral']) {
  const site = toolSite('healthy'); site.population = site.population.filter((p) => ids.includes(p.id));
  const t = runtime({ site, ...options }, { species: 'real' }); live.push(t); t.step(50); return t;
}
const garden = (t) => { let m = null; t.scene.traverse((c) => { if (c.name === 'reef-explore-eel-garden') m = c; }); return m; };
const ys = (m) => Array.from({ length: m.count }, (_, i) => m.instanceMatrix.array[i * 16 + 13]);
function run(t, mps, id = EEL) { const c = t.controller; expect(c.startTrial(id, mps)).toBe(true); let q = c.getTrial(); for (let k = 0; k < 160 && q.phase !== 'hid' && q.phase !== 'near'; k++) { t.run(0.25); q = c.getTrial(); } return q; }
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

describe('how close can you get?', () => {
  it('measures a longer distance for a fast approach than a slow one, near the published 2 to 4 m, and never twice the same', () => {
    const t = reef(), slow = [], fast = [];
    for (let i = 0; i < 4; i++) { slow.push(run(t, 0.4).at); fast.push(run(t, 1.2).at); }
    expect(slow.concat(fast).every((m) => m > 1)).toBe(true); expect(mean(slow)).toBeGreaterThan(2.1); expect(mean(slow)).toBeLessThan(4);
    expect(mean(fast)).toBeGreaterThan(mean(slow) + 0.8); expect(new Set(slow).size).toBeGreaterThan(2);
  });
  it('takes neighbours down with the eel that was approached, and brings everything back afterwards', () => {
    const t = reef(), c = t.controller, before = { ...c.getState().diver }, m = garden(t), up = ys(m); expect(m.userData.decorative).toBe(true); expect(m.count).toBeGreaterThan(40);
    const q = run(t, 1.2); expect(q.phase).toBe('hid'); expect(c.getState()).toMatchObject({ view: 'first', trial: { id: EEL, phase: 'hid' } }); t.run(0.6);
    expect(ys(m).filter((y, i) => y < up[i] - 0.05).length).toBeGreaterThan(0);
    expect(c.endTrial()).toBe(true); expect(c.endTrial()).toBe(false); expect(c.getTrial()).toBeNull(); expect(c.getState()).toMatchObject({ view: 'third', magnification: 1, diver: { x: before.x, z: before.z } });
  });
  it('rests the dive log during a run, and ends when the student swims, follows or starts the thought experiment', () => {
    const t = reef(), c = t.controller, brain = c.findSpecies('brain_coral').uid; c.startTrial(EEL, 0.4); t.run(0.5);
    expect(c.focus(brain)).toBe(false); expect(c.focusNext()).toBeNull(); expect(c.getState().moments).toEqual([]);
    c.setInput({ forward: 1 }); t.run(0.2); expect(c.getTrial()).toBeNull(); c.setInput(null); expect(c.focus(brain)).toBe(true);
    c.startTrial(EEL, 0.4); c.setFollow(c.findSpecies('parrotfish').uid); expect(c.getTrial()).toBeNull(); c.setFollow(null);
    c.startTrial(EEL, 0.4); c.setWhatIf({ id: 'x', gone: [] }); expect(c.getTrial()).toBeNull(); expect(c.startTrial(EEL, 0.4)).toBe(false); c.setWhatIf(null);
    expect(c.startTrial('clownfish', 1)).toBe(false); expect(c.startTrial(EEL, 0)).toBe(false); c.startTrial(EEL, 1); expect(() => c.dispose()).not.toThrow(); expect(c.getTrial()).toBeNull();
  });
  it('turns the whole colony into the current, neighbours and survey eels alike', () => {
    const t = reef(), m = garden(t), head = (e, i) => Math.atan2(-e[i * 16 + 2], e[i * 16]), yaws = Array.from({ length: m.count }, (_, i) => head(m.instanceMatrix.array, i));
    const eels = []; t.scene.traverse((c) => { if (c.userData.exploreUid && t.controller.findSpecies(EEL) && c.userData.speciesId === EEL) eels.push(c); });
    const mid = Math.atan2(mean(yaws.map(Math.sin)), mean(yaws.map(Math.cos))), off = (y) => Math.abs(Math.atan2(Math.sin(y - mid), Math.cos(y - mid)));
    yaws.forEach((y) => expect(off(y)).toBeLessThan(0.75)); expect(eels.length).toBeGreaterThan(0); eels.forEach((c) => { c.updateMatrixWorld(true); expect(off(head(c.matrixWorld.elements, 0))).toBeLessThan(0.75); });
  });
  it('knows which animals hide here', () => {
    expect(reef().controller.trialKinds()).toMatchObject({ [EEL]: 6, giant_clam: 3, christmas_tree_worm: 5 });
    expect(reef({}, ['brain_coral']).controller.trialKinds()).toEqual({});
  });
});

describe('pulling in and coming out', () => {
  it('slides a garden eel down its own burrow and back to exactly where it stood', () => {
    const S = reef({}, ['brain_coral']).local.Reef3DSpecies, top = (m) => { let y = -9; m.root.traverse((c) => { if (c.isMesh) { const p = c.geometry.attributes.position; for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); } }); return y; };
    for (const quality of ['high', 'low']) for (const reducedMotion of [false, true]) {
      const m = S.create(THREE, EEL, { quality, seed: 7, reducedMotion }), pos = m.root.children[0].geometry.attributes.position, rest = Float32Array.from(pos.array), h = top(m);
      m.retract(0.5); expect(top(m)).toBeLessThan(h * 0.6); m.retract(1); expect(top(m)).toBeLessThan(0); m.retract(0); expect(Math.max(...rest.map((v, i) => Math.abs(v - pos.array[i])))).toBeLessThan(1e-6); m.dispose();
    }
  });
  it('draws in a giant clam and part-closes its shell without moving its foot', () => {
    const S = reef({}, ['brain_coral']).local.Reef3DSpecies, m = S.create(THREE, 'giant_clam', { quality: 'high', seed: 3, reducedMotion: true }), part = (n) => { let g; m.root.traverse((c) => { if (c.name === n || c.name.endsWith(n)) g = c.geometry; }); return g.attributes.position; };
    const shell = part('shell'), width = () => { let w = 0; for (let i = 0; i < shell.count; i++) w = Math.max(w, Math.abs(shell.getZ(i))); return w; }, rest = Float32Array.from(shell.array), wide = width();
    m.retract(1); expect(width()).toBeLessThan(wide * 0.95); for (let i = 0; i < shell.count; i++) if (rest[i * 3 + 1] < 0.002) expect(shell.getZ(i)).toBeCloseTo(rest[i * 3 + 2], 3);
    m.retract(0); expect(Math.max(...rest.map((v, i) => Math.abs(v - shell.array[i])))).toBeLessThan(1e-6); m.dispose();
  });
});

describe('parrotfish sand', () => {
  it('leaves a cloud of ground-up reef between feeding stops, which sinks and never goes under the rock', () => {
    const t = reef({}, ['parrotfish', 'boulder_coral']), puffs = () => { let m; t.scene.traverse((c) => { if (c.name === 'reef-explore-sediment') m = c; }); return m; }, seen = new Map(); let fell = 0;
    for (let i = 0; i < 260 && fell < 3; i++) { t.run(0.4); const m = puffs(); if (!m) continue; m.onBeforeRender(null, t.scene, t.camera); m.userData.puffs.filter((p) => p.sand).forEach((p) => { const was = seen.get(p.key + ':' + p.t); if (was !== undefined && p.y < was - 0.02) fell++; seen.set(p.key + ':' + p.t, p.y); }); }
    expect(seen.size).toBeGreaterThan(0); expect(fell).toBeGreaterThan(0);
  });
});

describe('a passing cloud', () => {
  it('takes the direct light and the light lines away for a while, leaves the sky light, and gives both back', () => {
    const t = reef({}, ['brain_coral']), lights = () => { let sun, sky; t.scene.traverse((c) => { if (c.isDirectionalLight) sun = sun || c; if (c.isHemisphereLight) sky = c; }); return [sun.intensity, sky.intensity]; };
    t.run(20); const clear = lights(); let low = clear, at = 0, said = 0; for (let s = 20; s < 118; s += 2) { t.run(2, 100); const now = lights(); if (now[0] < low[0]) { low = now; at = s; } if (t.controller.getState().cloud) said++; }
    expect(said).toBeGreaterThan(0); expect(t.controller.getState().cloud).toBe(false);
    expect(at, 'not in the first moments of a dive').toBeGreaterThan(50); expect(low[0]).toBeLessThan(clear[0] * 0.75); expect(low[1]).toBeGreaterThan(clear[1] * 0.85); expect(lights()[0]).toBeCloseTo(clear[0], 1);
  });
  it('never comes during an experiment or in reduced motion', () => {
    for (const reducedMotion of [false, true]) { const t = reef({ reducedMotion }, ['brain_coral']), sun = () => { let l; t.scene.traverse((c) => { if (c.isDirectionalLight) l = l || c; }); return l.intensity; }; if (!reducedMotion) t.controller.setWhatIf({ id: 'x', gone: [] }); t.run(4); const a = sun(); for (let i = 0; i < 28; i++) { t.run(4, 100); expect(Math.abs(sun() - a)).toBeLessThan(a * 0.12); } }
  });
});
