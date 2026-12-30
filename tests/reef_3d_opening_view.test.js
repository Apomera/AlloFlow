import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { runtime, toolExports, toolSite } from './helpers/reef_life_harness.js';

// The first thing a diver sees: living reef a few meters off with open water behind it, never a bare wall of rock.
// And the visits to large colonies in "The race for space": the camera ends close by, above the reef, with a free view.
vi.setConfig({ testTimeout: 240000 });
const live = [], SITES = ['healthy', 'heatwave', 'damaged', 'restoration'];
afterEach(() => { while (live.length) live.pop().dispose(); });
function reef(id, options = {}, few = false) { const site = toolSite(id); if (few) site.population = site.population.filter((p) => ['brain_coral', 'parrotfish', 'reef_manta'].includes(p.id)); const t = runtime({ site, ...options }, { species: 'real' }); live.push(t); t.step(50); return t; }
const plan = {}; new Function('window', readFileSync(process.env.REEF3D_EXPLORE_SOURCE || 'stem_lab/reef_3d_explore.js', 'utf8').replace('global.Reef3DExplore = { version:', 'global.P = { createTerrain, placeBommies }; global.Reef3DExplore = { version:'))(plan);
// How steeply the rock rises above the eye, in one direction, up to `reach` meters away.
function rise(site, d, deg, reach) {
  const patch = site.restoration ? Math.max(4, Math.min(9.5, Math.sqrt(site.restoration.units * 1.5 / Math.PI) + 1.4)) : 4.5, G = site.ground || (site.ground = (() => { const terrain = plan.P.createTerrain(site.seed, site.depthM, patch); return { terrain, heads: plan.P.placeBommies(site.seed, terrain) }; })());
  let top = -9; for (let r = 0.8; r <= reach; r += 0.2) { const x = d.x + Math.sin(deg * Math.PI / 180) * r, z = d.z - Math.cos(deg * Math.PI / 180) * r, y = Math.max(G.terrain.floorY(x, z), ...G.heads.map((b) => b.heightAt(x, z))); top = Math.max(top, (y - d.y - 0.1) / r); } return Math.atan(top) * 180 / Math.PI;
}

describe('the opening view', () => {
  for (const id of SITES) it('shows reef and open water at the ' + id + ' site, the same on both tiers', () => {
    const t = reef(id, { quality: 'high' }), a = t.controller.getState().diver, b = reef(id, { quality: 'low' }).controller.getState().diver; expect(b).toEqual(a); t.run(9); expect(t.controller.getState().diver, 'nothing pushes a diver who only looks').toEqual(a);
    expect(t.controller.getState().buoyancy, 'and no fin rests on the coral behind').toMatchObject({ reefContacts: 0, sandContacts: 0, touching: false, calmS: 9 });
    const site = toolSite(id), near = [-20, -10, 0, 10, 20].map((o) => rise(site, a, a.headingDeg + o, 3)), all = [-20, -10, 0, 10, 20].map((o) => rise(site, a, a.headingDeg + o, 15));
    expect(near.reduce((p, q) => p + q, 0) / 5, 'no wall of rock in front of the mask').toBeLessThan(8); expect(Math.min(...all), 'water above the reef').toBeLessThan(15); expect(Math.max(...all), 'and a reef to look at').toBeGreaterThan(-25);
  });
});

describe('a visit to a large colony', () => {
  it('ends close to it, above the reef, and gives the dive back', () => {
    const t = reef('healthy', {}, true), c = t.controller, spot = () => { const d = c.getState().diver; return [d.x, d.y, d.z, d.headingDeg]; }, before = spot(), sizes = c.colonies(); expect(Object.keys(sizes)).toEqual(['table', 'staghorn', 'boulder', 'brain']); Object.values(sizes).forEach((w) => { expect(w).toBeGreaterThan(35); expect(w).toBeLessThan(320); }); expect(c.colonies(), 'the same ones every time').toEqual(sizes);
    const seen = []; Object.keys(sizes).forEach((k) => { expect(c.visitColony(k)).toBe(true); t.run(8); const p = t.camera.position; seen.push([p.x, p.y, p.z].map((v) => v.toFixed(1)).join()); expect(p.y).toBeLessThan(-0.2); expect(c.getFollow()).toMatchObject({ uid: null, speciesId: null }); }); expect(new Set(seen).size, 'four different places').toBe(4);
    expect(c.setFollow(null)).toBe(false); expect(c.getFollow()).toBeNull(); expect(spot()).toEqual(before); expect(c.visitColony('sponge')).toBe(false);
  });
  it('keeps the colony in the part of the view that the caption leaves free', () => {
    const t = reef('healthy', {}, true), c = t.controller, up = {}; c.colonies(); [0, 0.3, 0.5].forEach((cover) => { c.setFollow(null); c.visitColony('boulder', cover); t.run(9); up[cover] = t.camera.getWorldDirection(new t.camera.position.constructor()).y; });
    expect(up[0.3], 'the more is covered, the lower the camera looks').toBeLessThan(up[0] - 0.05); expect(up[0.5]).toBeLessThan(up[0.3] - 0.05); const n = c.getFollow().seconds; c.visitColony('boulder', 0.2); expect(c.getFollow().seconds, 'a new box size does not start the visit again').toBe(n);
  });
  it('leaves bleached colonies out, and waits while an experiment runs', () => {
    const t = reef('healthy', {}, true), c = t.controller; c.setWhatIf(toolExports().dive.whatIf.spec('grazers')); expect(c.visitColony('table')).toBe(false); c.setWhatIf(null); expect(c.visitColony('table')).toBe(true);
    const site = toolSite('healthy'); site.population = [{ id: 'brain_coral', count: 2 }]; site.health = { ...site.health, bleaching: 1 }; const w = runtime({ site }, { species: 'real' }); live.push(w); w.step(50); const n = Object.keys(w.controller.colonies()).length; expect(n, 'hardly any colony is left to visit').toBeLessThanOrEqual(1);
  });
});
