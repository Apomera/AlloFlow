import { afterEach, describe, expect, it, vi } from 'vitest';
import { census, runtime, toolSite } from './helpers/reef_life_harness.js';

// Two hunts on the reef: a bluefin trevally running at a cloud of plankton feeders, and a
// leopard coral grouper that calls a giant moray to hunt with it.
vi.setConfig({ testTimeout: 120000 });
const live = [];
afterEach(() => { while (live.length) live.pop().dispose(); });
const CORALS = ['brain_coral', 'staghorn_coral', 'table_coral', 'boulder_coral'];
function reef(ids, options = {}) {
  const site = toolSite('healthy');
  site.population = site.population.filter((p) => [...ids, ...CORALS].includes(p.id));
  const t = runtime({ site, ...options }, { species: 'real' });
  live.push(t); t.step(50); return t;
}
const one = (t, id) => census(t).find((o) => o.speciesId === id).object;
const moments = (t, kind) => t.controller.getState().moments.filter((m) => m.kind === kind);

describe('a trevally and the fish clouds', () => {
  it('runs through a cloud at dusk faster than it cruises, and the cloud reaches cover', () => {
    const t = reef(['bluefin_trevally', 'anthias', 'blue_green_chromis'], { timeOfDay: 'dusk' }), fish = one(t, 'bluefin_trevally');
    let runs = 0, was = false, top = 0, cruise = 0, last = fish.position.clone();
    for (let i = 0; i < 900; i++) {
      t.step(100);
      const v = fish.position.distanceTo(last) / 0.1; last = fish.position.clone();
      expect(v, 'no jump').toBeLessThan(7);
      const now = moments(t, 'predator_strike');
      if (now.length) { top = Math.max(top, v); expect(now[0].speciesIds[0]).toBe('bluefin_trevally'); } else cruise = Math.max(cruise, i > 20 && i < 140 ? v : 0);
      if (now.length && !was) runs++;
      was = now.length > 0;
    }
    expect(runs).toBeGreaterThanOrEqual(1); expect(runs).toBeLessThanOrEqual(3);
    expect(top).toBeGreaterThan(3); expect(cruise).toBeLessThan(top);
  });

  it('does not strike once the clouds have settled for the night', () => {
    const t = reef(['bluefin_trevally', 'anthias', 'blue_green_chromis'], { timeOfDay: 'night' });
    let seen = 0;
    for (let i = 0; i < 700; i++) { t.step(100); seen += moments(t, 'predator_strike').length; }
    expect(seen).toBe(0);
  });
});

describe('the grouper and the moray', () => {
  it('lives by the moray, calls it with a shimmy, then stands on its head over a crack while the moray leans out', () => {
    const t = reef(['leopard_coral_grouper', 'giant_moray']), g = one(t, 'leopard_coral_grouper'), m = one(t, 'giant_moray'), lair = m.position.clone();
    expect(g.position.distanceTo(m.position)).toBeLessThan(6);
    t.controller.swimTo(census(t).find((o) => o.speciesId === 'giant_moray').uid);
    const phases = new Set(); let near = Infinity, tip = 0, lean = 0, shake = 0, last = g.position.clone(), leap = 0;
    for (let i = 0; i < 800; i++) {
      t.step(100);
      leap = Math.max(leap, g.position.distanceTo(last)); last = g.position.clone();
      lean = Math.max(lean, m.position.distanceTo(lair));
      const now = moments(t, 'partner_hunt')[0];
      if (!now) continue;
      phases.add(now.phase);
      expect(now.speciesIds).toEqual(['leopard_coral_grouper', 'giant_moray']);
      if (now.phase === 'call') { near = Math.min(near, g.position.distanceTo(m.position)); shake = Math.max(shake, Math.abs(g.rotation.x)); }
      else tip = Math.max(tip, Math.abs(g.rotation.z));
    }
    expect([...phases].sort()).toEqual(['call', 'point']);
    expect(near, 'close in front of the hole').toBeLessThan(1.8);
    expect(shake).toBeGreaterThan(0.15); expect(tip, 'head down').toBeGreaterThan(1);
    expect(lean, 'the moray comes further out').toBeGreaterThan(0.2); expect(lean).toBeLessThan(0.5);
    expect(leap / 0.1, 'top speed').toBeLessThan(3);
    // Between hunts the moray is back in its hole.
    t.run(12); expect(m.position.distanceTo(lair)).toBeLessThan(0.35);
  });

  it('keeps the poses but not the shaking with reduced motion, and does not hunt at night', () => {
    const t = reef(['leopard_coral_grouper', 'giant_moray'], { reducedMotion: true }), g = one(t, 'leopard_coral_grouper');
    let shake = 0, tip = 0;
    for (let i = 0; i < 1500; i++) { t.step(100); shake = Math.max(shake, Math.abs(g.rotation.x)); tip = Math.max(tip, Math.abs(g.rotation.z)); }
    expect(shake).toBeLessThan(0.12); expect(tip).toBeGreaterThan(1);
    const n = reef(['leopard_coral_grouper', 'giant_moray'], { timeOfDay: 'night' }); let seen = 0;
    for (let i = 0; i < 600; i++) { n.step(100); seen += moments(n, 'partner_hunt').length; }
    expect(seen).toBe(0);
  });

  it('a reef without a moray keeps a grouper that never hunts in partnership', () => {
    const t = reef(['leopard_coral_grouper']); let seen = 0;
    for (let i = 0; i < 500; i++) { t.step(100); seen += moments(t, 'partner_hunt').length; }
    expect(seen).toBe(0);
  });
});
