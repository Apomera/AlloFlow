import { afterEach, describe, expect, it, vi } from 'vitest';
import { runtime, toolExports, toolSite } from './helpers/reef_life_harness.js';

// The engine side of "Ride along with one atom": the speck reaches the animal it is sent to and stays with it, the camera
// rides along, a pause holds everything, reduced motion skips the journey, and the dive comes back as it was.
vi.setConfig({ testTimeout: 240000 });
const live = [];
afterEach(() => { while (live.length) live.pop().dispose(); });
const FEW = ['parrotfish', 'blue_tang', 'peacock_grouper', 'sea_cucumber', 'barrel_sponge', 'brain_coral', 'reef_manta', 'whitetip_reef_shark', 'clownfish'];
function reef(options = {}) { const site = toolSite('healthy'); site.population = site.population.filter((p) => FEW.includes(p.id)); const t = runtime({ site, ...options }, { species: 'real' }); live.push(t); t.step(50); return t; }
const dot = (t) => { let p = null; t.scene.traverse((o) => { if (o.name === 'reef-explore-speck') p = o; }); return p; };
const head = (t) => { const a = dot(t).geometry.attributes.position, i = a.count - 1; return [a.getX(i), a.getY(i), a.getZ(i)]; };
const at = (t, uid) => { let r = null; t.scene.traverse((o) => { if (o.userData && o.userData.exploreUid === uid && !r) { o.updateWorldMatrix(true, false); r = [o.matrixWorld.elements[12], o.matrixWorld.elements[13], o.matrixWorld.elements[14]]; } }); return r; };
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('the ride', () => {
  it('starts in the water, reaches the animal it is sent to, and stays with it while it swims', () => {
    const t = reef(), c = t.controller; expect(c.getSpeck()).toBeNull(); expect(c.setSpeck({ uid: c.findSpecies('blue_tang').uid }), 'no atom yet').toBe(false);
    expect(c.setSpeck({ start: true })).toBe(true); expect(c.getSpeck()).toMatchObject({ uid: null, place: 'plankton', hops: 0, moving: true }); t.run(4); expect(c.getSpeck().moving).toBe(false); expect(dot(t).visible).toBe(true); expect(head(t)[1]).toBeLessThan(0);
    const fish = c.speckNear(['blue_tang', 'parrotfish']); expect(['blue_tang', 'parrotfish']).toContain(fish.speciesId); expect(c.setSpeck({ uid: fish.uid })).toBe(true); expect(c.getSpeck()).toMatchObject({ uid: fish.uid, hops: 1, moving: true }); t.run(6);
    expect(c.getSpeck().moving).toBe(false); [0, 3, 3].forEach((s) => { t.run(s); expect(far(head(t), at(t, fish.uid)), 'inside the fish').toBeLessThan(0.6); }); const cam = t.camera.position; expect(far([cam.x, cam.y, cam.z], head(t))).toBeLessThan(6);
  });
  it('sinks to the bottom, stays under water, and fades out at sea without dragging the camera along', () => {
    const t = reef(), c = t.controller; c.setSpeck({ start: true }); t.run(4); const high = head(t)[1]; c.setSpeck({ place: 'crumbs' }); t.run(5); const low = head(t)[1]; expect(low).toBeLessThan(high); c.setSpeck({ place: 'water' }); t.run(4); expect(head(t)[1]).toBeGreaterThan(low);
    c.setSpeck({ place: 'algae' }); t.run(5); c.setSpeck({ place: 'sea' }); const from = head(t); t.run(7); expect(far(head(t), from)).toBeGreaterThan(8); expect(head(t)[1]).toBeLessThanOrEqual(-0.4); expect(dot(t).material.uniforms.fade.value).toBeLessThan(0.02); const p = t.camera.position; expect(far([p.x, p.y, p.z], from)).toBeLessThan(9);
  });
  it('never offers the animal that holds it, a species that is not there, or a made-up one', () => {
    const t = reef(), c = t.controller; c.setSpeck({ start: true }); t.run(4); const a = c.speckNear(['parrotfish']); c.setSpeck({ uid: a.uid }); t.run(5); const b = c.speckNear(['parrotfish']); expect(b === null || b.uid !== a.uid).toBe(true); expect(c.speckNear(['anthias'])).toBeNull(); expect(c.speckNear(null)).toBeNull(); expect(c.setSpeck({ uid: 'nobody' })).toBe(false); expect(c.getSpeck().uid).toBe(a.uid);
  });
  it('waits while the reef is paused, and with reduced motion is there at once', () => {
    const t = reef(), c = t.controller; c.setSpeck({ start: true }); t.run(1); c.setPaused(true); const p = head(t); t.run(4); expect(head(t)).toEqual(p); expect(c.getSpeck().moving).toBe(true); c.setPaused(false); t.run(4); expect(c.getSpeck().moving).toBe(false);
    const q = reef({ reducedMotion: true }), d = q.controller; d.setSpeck({ start: true }); q.step(50); expect(d.getSpeck().moving).toBe(false); d.setSpeck({ uid: d.findSpecies('brain_coral').uid }); q.step(50); expect(d.getSpeck()).toMatchObject({ speciesId: 'brain_coral', moving: false });
  });
  it('gives the dive back, gives way to another animal to follow, and logs nothing', () => {
    const t = reef(), c = t.controller, was = JSON.stringify(c.getState().diver); c.setSpeck({ start: true }); t.run(4); expect(c.getState().speck).toMatchObject({ hops: 0 }); expect(c.getState().focused).toBeNull(); expect(c.setSpeck(null)).toBe(true); expect(c.getSpeck()).toBeNull(); expect(c.getFollow()).toBeNull(); expect(dot(t).visible).toBe(false); t.run(1); expect(JSON.stringify(c.getState().diver)).toBe(was); expect(c.setSpeck(null)).toBe(false);
    c.setSpeck({ start: true }); t.run(1); const uid = c.findSpecies('clownfish').uid; c.setFollow(uid); expect(c.getSpeck()).toBeNull(); expect(c.getFollow().uid).toBe(uid); expect(c.setSpeck(null)).toBe(false); expect(c.getFollow().uid, 'an old ride does not end the new view').toBe(uid);
  });
  it('makes room for the other experiments, and refuses to start inside one', () => {
    const t = reef(), c = t.controller; c.setWhatIf(toolExports().dive.whatIf.spec('grazers')); expect(c.setSpeck({ start: true })).toBe(false); c.setWhatIf(null); expect(c.setSpeck({ start: true })).toBe(true); t.step(50); t.dispose(); live.pop(); expect(c.setSpeck({ start: true })).toBe(false);
  });
});

describe('a swimmer from three sides', () => {
  it('is seen from well above, from its own height, and from underneath', () => {
    const t = reef(), c = t.controller, uid = c.findSpecies('reef_manta').uid, L = { above: 1.15, side: 0.03, below: -0.95 }, up = {};
    Object.keys(L).forEach((k) => { c.setFollow(uid, { still: true, level: L[k] }); t.run(4); const a = at(t, uid), p = t.camera.position; up[k] = (p.y - a[1]) / far([p.x, p.y, p.z], a); });
    expect(up.above).toBeGreaterThan(0.6); expect(Math.abs(up.side)).toBeLessThan(0.4); expect(up.below).toBeLessThan(-0.35);
  });
});
