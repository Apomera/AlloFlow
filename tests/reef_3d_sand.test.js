import { vi, afterEach, describe, expect, it } from 'vitest';
vi.setConfig({ testTimeout: 300000 });
import { runtime, cleanup, toolSite, THREE } from './helpers/reef_clearance_perf_harness.js';

// Counting bites, the marks they leave on the rock, and the sand that sinks behind a parrotfish.
afterEach(() => cleanup());
const grains = (t) => t.scene.getObjectByName('reef-explore-grains');
// Heights of the drawn grains; grains whose time is over wait far below the reef.
const heights = (p) => { const a = p.geometry.attributes.position, out = []; for (let i = 0; i < p.geometry.drawRange.count; i++) out.push(a.getY(i) > -60 ? a.getY(i) : null); return out; };
const drawn = (l) => l.filter((y) => y !== null), mean = (l) => drawn(l).reduce((a, b) => a + b, 0) / drawn(l).length;

describe('grazeWatch', () => {
  it('finds a parrotfish that bites often and leaves sand soon, and counts only what happened since', () => {
    for (const id of ['healthy', 'damaged']) {
      const t = runtime({ quality: 'low', site: toolSite(id) }), w = t.controller.grazeWatch(null);
      expect(w && w.speciesId, id).toBe('parrotfish'); expect([w.bites, w.clouds], id).toEqual([0, 0]);
      let last = 0, steps = 0, bites = 0;
      for (let i = 0; i < 50; i++) { t.run(1); const n = t.controller.grazeWatch(w.uid, w.t); expect(n.bites, 'never goes back').toBeGreaterThanOrEqual(last); if (n.bites > last) steps++; last = n.bites; bites = n; }
      expect(bites.bites, id + ' bites').toBeGreaterThan(3); expect(bites.clouds, id + ' clouds').toBeGreaterThan(0); expect(steps, 'one by one').toBeGreaterThan(3);
      expect(t.controller.grazeWatch(w.uid, bites.t)).toMatchObject({ bites: 0, clouds: 0 });
      cleanup();
    }
  });
  it('says no for animals that do not graze', () => {
    const t = runtime({ quality: 'low', site: toolSite('healthy') });
    expect(t.controller.grazeWatch('nobody', 0)).toBeNull(); const other = t.controller.findSpecies('brain_coral'); expect(t.controller.grazeWatch(other.uid, 0)).toBeNull();
    t.controller.dispose(); expect(t.controller.grazeWatch(null)).toBeNull();
  });
  it('keeps the same animal in view when only the caption height changes', () => {
    const t = runtime({ quality: 'low', site: toolSite('healthy') }), w = t.controller.grazeWatch(null);
    expect(t.controller.setFollow(w.uid, { cover: 0.4, keep: true }), 'nothing to keep yet').toBe(false);
    expect(t.controller.setFollow(w.uid, { still: true, glide: true, cover: 0.3 })).toBe(true); t.run(2); const s = t.controller.getFollow().seconds;
    expect(t.controller.setFollow(w.uid, { cover: 0.5, keep: true })).toBe(true); expect(t.controller.getFollow().seconds, 'the visit goes on').toBe(s); expect(t.controller.setFollow('nobody', { cover: 0.5, keep: true })).toBe(false); expect(t.controller.getFollow().uid).toBe(w.uid);
  });
});

describe('the falling sand', () => {
  // Follow the fish until its first cloud.
  function toCloud(o = {}) { const t = runtime({ quality: 'low', site: toolSite('healthy'), ...o }), w = t.controller.grazeWatch(null); t.controller.setFollow(w.uid, { still: true }); let n = 0; while (!t.controller.grazeWatch(w.uid, w.t).clouds && n++ < 130) t.run(0.5); expect(n, 'a cloud comes').toBeLessThan(130); return { t, w }; }
  it('leaves the fish, sinks, spreads out by grain size and comes to rest', () => {
    const { t } = toCloud(); t.run(1); const p = grains(t); expect(p && p.visible).toBe(true); expect(p.userData.decorative).toBe(true);
    const a = heights(p); t.run(1); const b = heights(p); expect(drawn(a).length).toBeGreaterThan(20); expect(b.length, 'the same grains').toBe(a.length); expect(mean(b), 'lower').toBeLessThan(mean(a) - 0.02);
    const falls = a.map((y, i) => y === null || b[i] === null ? null : y - b[i]).filter((d) => d !== null).sort((x, y) => x - y), at = (q) => falls[Math.floor(q * (falls.length - 1))];
    expect(falls[0], 'no grain rises').toBeGreaterThan(-0.03); expect(at(0.9), 'coarse grains run ahead of fine ones').toBeGreaterThan(Math.max(0.03, at(0.1) * 1.4)); for (const y of drawn(b)) expect(Number.isFinite(y)).toBe(true);
    t.run(5); const c = heights(p), n = Math.min(b.length, c.length); if (c.length === b.length) { t.run(0.5); const d = heights(p); let rest = 0; for (let i = 0; i < n; i++) if (c[i] !== null && d[i] !== null && Math.abs(c[i] - d[i]) < 0.004) rest++; expect(rest, 'most have come to rest').toBeGreaterThan(drawn(d).length * 0.3); }
  });
  it('draws the same picture for the same dive', () => {
    const one = toCloud(), A = (one.t.run(1.5), Array.from(grains(one.t).geometry.attributes.position.array)); cleanup(); const two = toCloud(); two.t.run(1.5); expect(Array.from(grains(two.t).geometry.attributes.position.array)).toEqual(A);
  });
  it('shares the drifting specks\' shader instead of adding one', () => {
    const { t } = toCloud(); expect(grains(t).material.customProgramCacheKey()).toBe(t.scene.getObjectByName('reef-explore-motes').material.customProgramCacheKey());
  });
});

describe('the bite marks', () => {
  const marks = (t) => t.scene.getObjectByName('reef-explore-bite-marks'), shade = (m, i) => m.instanceColor.getX(i) + m.instanceColor.getY(i) + m.instanceColor.getZ(i);
  it('lie on the rock as it is drawn, on both quality levels', () => {
    for (const quality of ['high', 'low']) {
      const t = runtime({ quality, site: toolSite('healthy') }); t.run(0.5); const m = marks(t); expect(m && m.count, quality).toBeGreaterThan(20); t.scene.updateMatrixWorld(true);
      const ground = []; t.scene.traverse((o) => { if (o.name === 'reef-explore-floor' || /^reef-explore-bommies/.test(o.name)) ground.push(o); });
      const M = new THREE.Matrix4(), at = new THREE.Vector3(), q = new THREE.Quaternion(), size = new THREE.Vector3(), up = new THREE.Vector3(), ray = new THREE.Raycaster();
      for (let i = 0; i < m.count; i += Math.ceil(m.count / 8)) {
        m.getMatrixAt(i, M); M.decompose(at, q, size); ray.set(new THREE.Vector3(at.x, at.y + 0.3, at.z), new THREE.Vector3(0, -1, 0)); const hit = ray.intersectObjects(ground, false)[0];
        expect(hit, quality + ' ' + i).toBeTruthy(); expect(Math.abs(at.y - hit.point.y), quality + ' height ' + i).toBeLessThan(0.004); expect(up.set(0, 1, 0).applyQuaternion(q).dot(hit.face.normal.clone().multiplyScalar(Math.sign(hit.face.normal.y))), quality + ' slope ' + i).toBeGreaterThan(0.999); expect(size.x, 'a few centimeters').toBeLessThan(0.06);
      }
      cleanup();
    }
  });
  it('are half grown over at first, and turn pale where the fish has just bitten', () => {
    const t = runtime({ quality: 'low', site: toolSite('healthy') }), w = t.controller.grazeWatch(null); t.controller.setFollow(w.uid, { still: true }); t.run(0.5); const m = marks(t), before = m.userData.marks.map((_, i) => shade(m, i)), old = m.userData.marks.map((k) => k.bitten < 0); expect(old.some(Boolean)).toBe(true);
    let n = 0; while (t.controller.grazeWatch(w.uid, w.t).bites < 4 && n++ < 120) t.run(0.5); t.run(0.5); let fresh = 0;
    m.userData.marks.forEach((k, i) => { if (!old[i]) return; if (k.bitten >= 0) { fresh++; expect(shade(m, i), 'mark ' + i).toBeGreaterThan(before[i] * 1.5); } else expect(shade(m, i)).toBe(before[i]); }); expect(fresh).toBeGreaterThan(3);
  });
  it('use the coral material, so no new shader has to be built', () => { const t = runtime({ quality: 'low', site: toolSite('healthy') }); t.run(0.5); let shared = false; t.scene.traverse((o) => { if (/^reef-explore-decor/.test(o.name) && o.material === marks(t).material) shared = true; }); expect(shared).toBe(true); });
});
