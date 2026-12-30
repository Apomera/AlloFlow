import { afterEach, describe, expect, it, vi } from 'vitest';
import { runtime, toolExports, toolSite } from './helpers/reef_life_harness.js';

// The engine side of "What if they vanished?": who leaves, what follows, scrubbing both ways, and a reef
// that comes back exactly as it was. Nothing in the experiment may be focused, so nothing can be logged.
vi.setConfig({ testTimeout: 240000 });
const live = [];
afterEach(() => { while (live.length) live.pop().dispose(); });
const FEW = ['parrotfish', 'blue_tang', 'long_spined_urchin', 'cleaner_wrasse', 'clownfish', 'moorish_idol', 'anthias', 'whitetip_reef_shark', 'magnificent_anemone', 'brain_coral', 'staghorn_coral', 'boulder_coral'];
function reef(options = {}) {
  const site = toolSite('healthy'); site.population = site.population.filter((p) => FEW.includes(p.id));
  const t = runtime({ site, ...options }, { species: 'real' }); live.push(t); t.step(50); return t;
}
const spec = (id) => toolExports().dive.whatIf.spec(id);
const has = (c, id) => !!c.findSpecies(id);

describe('taking the grazers away', () => {
  it('leaves the reef as it is today, then lets seaweed in first and takes the coral after it', () => {
    const t = reef(), c = t.controller; expect(c.getWhatIf()).toBeNull();
    expect(c.setWhatIf(spec('grazers'))).toBe(true); t.step(50);
    expect(c.getWhatIf()).toMatchObject({ id: 'grazers', u: 0, playing: false, taken: 0, coral: 0.55, weed: 0.05 }); expect(has(c, 'parrotfish')).toBe(true);
    c.setWhatIfTime(0.25); const early = c.getWhatIf(); c.setWhatIfTime(1); const late = c.getWhatIf();
    expect(early.taken).toBeGreaterThan(5); ['parrotfish', 'blue_tang', 'long_spined_urchin'].forEach((id) => expect(has(c, id), id).toBe(false)); expect(has(c, 'clownfish')).toBe(true);
    expect(early.weed).toBeGreaterThan(0.3); expect(early.coral, 'the coral lags behind the seaweed').toBeGreaterThan(0.45);
    expect(late.weed).toBeGreaterThan(0.9); expect(late.coral).toBeLessThan(0.05); expect(late.fewer, 'the study did not count other fish').toBe(0);
  });
  it('can be scrubbed backwards to the same numbers, and ends with everyone back in the same order', () => {
    const t = reef(), c = t.controller, uids = () => c.getState().nearby.map((n) => n.uid).sort().join(); const before = uids();
    c.setWhatIf(spec('grazers')); const at = {}; [0, 0.3, 0.6, 1].forEach((u) => { c.setWhatIfTime(u); at[u] = JSON.stringify(c.getWhatIf()); });
    [0.6, 0.3, 0].forEach((u) => { c.setWhatIfTime(u); expect(JSON.stringify(c.getWhatIf()), String(u)).toBe(at[u]); });
    c.setWhatIfTime(1); t.run(1); expect(c.setWhatIf(null)).toBe(true); t.step(50);
    expect(c.getWhatIf()).toBeNull(); expect(c.getFollow()).toBeNull(); expect(uids()).toBe(before); ['parrotfish', 'blue_tang', 'long_spined_urchin'].forEach((id) => expect(has(c, id), id).toBe(true));
    expect(c.setWhatIf(null), 'nothing left to end').toBe(false);
  });
});

describe('what the fish do', () => {
  it('thins them by the share the study measured, and only the cleaner wrasse is taken', () => {
    const t = reef(), c = t.controller; c.setWhatIf(spec('cleaner')); c.setWhatIfTime(1); const s = c.getWhatIf();
    expect(s.taken).toBe(2); expect(s.fish).toBe(0.63); expect(s.coral).toBe(0.55); expect(s.fewer).toBeGreaterThan(1); expect(has(c, 'blue_tang'), 'thinned, not gone').toBe(true);
  });
  it('changes nothing else when the sharks go, because the studies disagree', () => {
    const t = reef(), c = t.controller; c.setWhatIf(spec('sharks')); c.setWhatIfTime(1);
    expect(c.getWhatIf()).toMatchObject({ taken: 1, fewer: 0, fish: 1, coral: 0.55, weed: 0.05 }); expect(has(c, 'whitetip_reef_shark')).toBe(false);
  });
});

describe('the clock and the rules', () => {
  it('runs forward by itself, stops at the end, waits while the reef is paused and starts over when asked', () => {
    const t = reef(), c = t.controller; c.setWhatIf(spec('coral')); expect(c.playWhatIf(true)).toBe(true); t.run(3); const a = c.getWhatIf().u; expect(a).toBeGreaterThan(0.1); expect(a).toBeLessThan(0.3);
    c.setPaused(true); t.run(2); expect(c.getWhatIf().u).toBe(a); c.setPaused(false); t.run(19); expect(c.getWhatIf()).toMatchObject({ u: 1, playing: false });
    expect(c.playWhatIf(true)).toBe(true); expect(c.getWhatIf().u).toBe(0);
  });
  it('lets nothing be focused, picked or reported, so an imagined reef never reaches a dive log', () => {
    const t = reef(), c = t.controller, uid = c.findSpecies('brain_coral').uid; expect(c.focus(uid)).toBe(true); c.setWhatIf(spec('grazers')); t.step(50);
    expect(c.getState().focused).toBeNull(); expect(c.focus(uid)).toBe(false); expect(c.focusNext()).toBeNull(); expect(c.getState().moments).toEqual([]);
    c.setWhatIf(null); expect(c.focus(uid)).toBe(true);
  });
  it('gives way to another animal to follow, and can be thrown away in the middle', () => {
    const t = reef(), c = t.controller; c.setWhatIf(spec('grazers')); const fish = c.findSpecies('clownfish').uid; expect(c.setFollow(fish)).toBe(true); c.setWhatIf(null); expect(c.getFollow().uid).toBe(fish);
    c.setFollow(null); c.setWhatIf(spec('coral')); c.setWhatIfTime(0.5); expect(() => c.dispose()).not.toThrow(); expect(c.setWhatIf(spec('coral'))).toBe(false);
  });
});
