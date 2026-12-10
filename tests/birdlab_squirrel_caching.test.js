// BirdLab free roam: the gray squirrel scatter-hoards. In autumn it keeps some
// nuts, carries each in its mouth to a new spot, digs, drops it in and pats the
// soil down, leaving a patch of turned soil. In winter it digs nuts back up and
// eats them. Spring and summer, and a squirrel never told the season, behave
// exactly as before. The engine passes the season on.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const scope = {};
new Function('window', readFileSync('stem_lab/birdlab_3d_mammals.js', 'utf8'))(scope);
const Mammals = scope.BirdLab3DMammals;
const slope = (x, z) => .04 * x - .03 * z + .2;
function squirrel(seed, season) {
  const m = Mammals.create(THREE, new THREE.Scene(), { quality: 'low', seed, groundHeight: slope });
  m.setMode('free'); if (season) m.setSeason(season); return m;
}
const named = (m, name) => m.root.getObjectByName(name);
const world = (object) => { object.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(object.matrixWorld); };
// Steps a squirrel; one row per frame.
function record(m, seconds, observerAt = () => null) {
  const kernel = named(m, 'squirrel-foraged-seed'), rows = [];
  const paws = ['front-left', 'front-right', 'hind-left', 'hind-right'].map((side) => named(m, 'squirrel-paw-' + side));
  for (let f = 0; f < seconds * 30; f++) {
    m.update(f / 30, 1 / 30, observerAt(f / 30));
    m.root.updateMatrixWorld(true);
    rows.push({ t: f / 30, label: m.snapshot()[0].behavior, nut: kernel.visible, paws: paws.map(world) });
  }
  return rows;
}
// Consecutive runs of one label.
function runs(rows) {
  const list = [];
  rows.forEach((row, i) => { if (!i || rows[i - 1].label !== row.label) list.push({ label: row.label, rows: [] }); list.at(-1).rows.push(row); });
  return list;
}
const marks = (m) => m.caches.userData.patches.filter((patch) => patch.visible);

describe('Bird Lab squirrel buries nuts in autumn and digs them up in winter', () => {
  it('keeps spring and summer, and an unseasoned squirrel, exactly as before', () => {
    for (const seed of [5171, 99]) {
      const plain = squirrel(seed), labels = new Set();
      const seasons = ['spring', 'summer'].map((season) => squirrel(seed, season));
      try {
        for (let f = 0; f < 150 * 30; f++) {
          const observer = f > 60 * 30 && f < 70 * 30 ? { position: new THREE.Vector3(-1.2, 1.6, .2) } : null;
          [plain, ...seasons].forEach((m) => m.update(f / 30, 1 / 30, observer));
          const expected = JSON.stringify(plain.snapshot());
          seasons.forEach((m) => expect(JSON.stringify(m.snapshot())).toBe(expected));
          labels.add(plain.snapshot()[0].behavior);
        }
        expect([...labels].filter((label) => /nut|bury|Digging/i.test(label))).toEqual([]);
        expect(marks(plain)).toEqual([]);
      } finally { [plain, ...seasons].forEach((m) => m.dispose()); }
    }
  }, 120000);

  it.each([5171, 99, 4242])('in autumn carries kept nuts off, buries each and leaves turned soil (seed %i)', (seed) => {
    const m = squirrel(seed, 'autumn');
    try {
      const list = runs(record(m, 240)), burials = list.filter((run) => run.label === 'Burying a nut for winter');
      expect(burials.length).toBeGreaterThanOrEqual(5);
      // The nut rides in the mouth on the way, and is gone once buried.
      const carries = list.filter((run) => run.label === 'Carrying a nut to bury');
      expect(carries.length).toBeGreaterThanOrEqual(3);
      carries.forEach((run) => expect(run.rows.every((row) => row.nut)).toBe(true));
      burials.forEach((run) => {
        expect(run.rows[0].nut).toBe(true);
        expect(run.rows.at(-1).nut).toBe(false);
        const hind = run.rows.map((row) => row.paws.slice(2));
        // The first 0.4 s is the usual settle after a run (as fast as before this
        // behaviour existed); after it the scratching itself is checked.
        const settled = run.rows[0].t + .4, start = run.rows.find((row) => row.t >= run.rows[0].t + .5) || run.rows[0];
        run.rows.forEach((row, i) => {
          // Forepaws scratch on, never through, the slope and stay near the hole;
          // the hind feet stay planted.
          row.paws.forEach((paw) => expect(paw.y).toBeGreaterThan(slope(paw.x, paw.z) + .0045 - .0006));
          if (row.t >= start.t) row.paws.slice(0, 2).forEach((paw, side) => expect(paw.distanceTo(start.paws[side])).toBeLessThan(.05));
          if (i && row.t > settled) row.paws.forEach((paw, side) => expect(paw.distanceTo(run.rows[i - 1].paws[side]), 'no paw jumps').toBeLessThan(.015));
          if (row.t >= start.t) hind[i].forEach((paw, side) => expect(paw.distanceTo(start.paws[2 + side])).toBeLessThan(1e-6));
        });
      });
      // At most six patches, each lying on the ground.
      const soil = marks(m);
      expect(soil.length).toBeGreaterThan(0);
      expect(soil.length).toBeLessThanOrEqual(6);
      soil.forEach((mark) => expect(mark.position.y).toBeCloseTo(slope(mark.position.x, mark.position.z) + .002, 6));
      // Every vertex of every patch lies on the slope, just above it.
      const array = m.caches.getObjectByName('squirrel-cache-soil').geometry.attributes.position.array;
      for (let i = 0; i < array.length; i += 3) expect(array[i + 1]).toBeCloseTo(slope(array[i], array[i + 2]) + .002, 6);
    } finally { m.dispose(); }
  }, 120000);

  it('in winter digs a buried nut up, then eats it', () => {
    const m = squirrel(5171, 'winter');
    try {
      const list = runs(record(m, 120)), digs = list.map((run, i) => [run, i]).filter(([run]) => run.label === 'Digging up a buried nut');
      expect(digs.length).toBeGreaterThanOrEqual(3);
      for (const [run, i] of digs) {
        expect(run.rows.some((row) => row.nut)).toBe(false);
        expect(list[i + 1].label).toBe('Handling a seed');
        expect(list[i + 1].rows.some((row) => row.nut)).toBe(true);
      }
      expect(list.some((run) => /bury/i.test(run.label))).toBe(false);
      expect(marks(m).length).toBeGreaterThan(0);
    } finally { m.dispose(); }
  }, 120000);

  it('stops digging for an approaching observer and for a low hawk', () => {
    const m = squirrel(5171, 'autumn');
    try {
      let f = 0, at = null;
      for (; f < 240 * 30 && !at; f++) { m.update(f / 30, 1 / 30, null); if (m.snapshot()[0].behavior === 'Burying a nut for winter') at = m.snapshot()[0].position; }
      expect(at).not.toBeNull();
      const observer = { position: new THREE.Vector3(at[0] + .9, 1.6, at[2]) }, labels = new Set();
      for (let k = 0; k < 30; k++, f++) { m.update(f / 30, 1 / 30, observer); labels.add(m.snapshot()[0].behavior); }
      expect([...labels].some((label) => /Watching the observer|Upright vigilance|preparing to move|Scurrying to cover/.test(label))).toBe(true);
      expect(m.snapshot()[0].behavior).not.toBe('Burying a nut for winter');
      // Later, a hawk low overhead mid-dig freezes it.
      let dig = null;
      for (; f < 600 * 30 && !dig; f++) { m.update(f / 30, 1 / 30, null); if (m.snapshot()[0].behavior === 'Burying a nut for winter') dig = m.snapshot()[0].position; }
      expect(dig).not.toBeNull();
      m.setThreats({ hawk: { x: dig[0] + 2, y: 4, z: dig[2], flying: true }, alarm: null });
      m.update(f / 30, 1 / 30, null);
      expect(m.snapshot()[0].behavior).toBe('Freezing as the hawk passes');
    } finally { m.dispose(); }
  }, 120000);

  it('hides the soil patches when the visit restarts', () => {
    const m = squirrel(99, 'autumn');
    try {
      record(m, 120);
      expect(marks(m).length).toBeGreaterThan(0);
      m.setMode('guided'); m.setMode('free', 777);
      expect(marks(m)).toEqual([]);
    } finally { m.dispose(); }
  }, 120000);

  it('draws all soil patches as one mesh beside the squirrel, shown and removed with it', () => {
    const scene = new THREE.Scene(), m = Mammals.create(THREE, scene, { quality: 'high', seed: 99, groundHeight: slope });
    const own = []; m.root.traverse((object) => { if (object.isMesh) own.push(object); });
    expect(own.filter((mesh) => /cache|soil/.test(mesh.name))).toEqual([]);
    const patches = []; m.caches.traverse((object) => { if (object.isMesh) patches.push(object); });
    expect(patches.map((mesh) => mesh.name)).toEqual(['squirrel-cache-soil']);
    expect(m.caches.parent).toBe(scene);
    expect(m.caches.visible).toBe(false);
    m.setMode('free'); m.setSeason('autumn');
    expect(m.caches.visible).toBe(true);
    m.setMode('guided');
    expect(m.caches.visible).toBe(false);
    m.dispose();
    expect(m.caches.parent).toBeNull();
  });

  it('gets the season from the engine', () => {
    const engine = readFileSync('stem_lab/birdlab_3d_engine.js', 'utf8');
    expect(engine).toContain('isBlocked:habitat.isBlocked});\n      if(mammals&&mammals.setSeason)mammals.setSeason(season);');
    expect(engine).toContain('if(wildlife.setSeason)wildlife.setSeason(value);if(mammals&&mammals.setSeason)mammals.setSeason(value);');
  });
});
