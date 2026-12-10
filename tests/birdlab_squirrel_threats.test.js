// BirdLab free roam: the gray squirrel shares the clearing with the birds. A hawk
// gliding low freezes it flat until the hawk has passed; a bird bolting or
// alarm-calling nearby makes it sit up and look. With no threats it behaves
// exactly as before. The engine hands it the same hawk the birds see and the
// woodland's latest alarm.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it, vi } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
function load(files, name) {
  const scope = {};
  for (const file of files) new Function('window', readFileSync('stem_lab/' + file, 'utf8'))(scope);
  return scope[name];
}
const Mammals = load(['birdlab_3d_mammals.js'], 'BirdLab3DMammals');
function squirrel(seed = 5171) { const m = Mammals.create(THREE, new THREE.Scene(), { quality: 'low', seed }); m.setMode('free'); return m; }
const run = (m, from, seconds, each = () => {}) => { let f = from; for (; f < from + seconds * 30; f++) { each(f); m.update(f / 30, 1 / 30, null); } return f; };

describe('Bird Lab squirrel and the hawk', () => {
  it('freezes in place while a hawk glides low past, then carries on', () => {
    const m = squirrel();
    try {
      let f = run(m, 0, 20);
      const start = m.snapshot()[0].position, labels = [];
      let prev = null, moved = 0, frozenFrames = 0;
      f = run(m, f, 14, (k) => {
        const i = k - 20 * 30;
        m.setThreats({ hawk: { x: start[0] - 12 + i * .1, y: 4, z: start[2] + 1, flying: true }, alarm: null });
        const s = m.snapshot()[0];
        if (labels.at(-1) !== s.behavior) labels.push(s.behavior);
        if (s.behavior === 'Freezing as the hawk passes') { frozenFrames++; if (prev) moved = Math.max(moved, Math.hypot(s.position[0] - prev[0], s.position[2] - prev[2])); }
        prev = s.position;
      });
      expect(labels).toContain('Freezing as the hawk passes');
      expect(frozenFrames / 30, 'seconds frozen').toBeGreaterThan(4);
      expect(moved).toBe(0);
      expect(labels.at(-1)).not.toBe('Freezing as the hawk passes');
    } finally { m.dispose(); }
  });

  it('ignores a hawk that is high, far off or perched', () => {
    for (const hawk of [{ dy: 14, dx: 0, flying: true }, { dy: 4, dx: 12, flying: true }, { dy: 1, dx: 1, flying: false }]) {
      const m = squirrel(), seen = new Set();
      try {
        let f = run(m, 0, 20);
        const at = m.snapshot()[0].position;
        run(m, f, 10, () => { m.setThreats({ hawk: { x: at[0] + hawk.dx, y: hawk.dy, z: at[2], flying: hawk.flying } }); seen.add(m.snapshot()[0].behavior); });
        expect([...seen], JSON.stringify(hawk)).not.toContain('Freezing as the hawk passes');
      } finally { m.dispose(); }
    }
  });
});

describe('Bird Lab squirrel listens to the birds', () => {
  it('sits up once for each new alarm within 6 m while foraging, not for far or repeated ones', () => {
    const m = squirrel();
    try {
      let f = run(m, 0, 20);
      const result = {};
      for (const [label, dx, id] of [['near', 3, 1], ['far', 9, 2], ['repeat', 3, 2], ['new', 2, 3]]) {
        f = run(m, f, 8);
        // A running squirrel finishes its dash first, so raise each alarm while it forages.
        while (!/Sniffing|Handling/.test(m.snapshot()[0].behavior)) f = run(m, f, 1 / 30);
        const at = m.snapshot()[0].position, seen = new Set();
        m.setThreats({ alarm: { id, x: at[0] + dx, z: at[2] } });
        f = run(m, f, 4, () => seen.add(m.snapshot()[0].behavior));
        m.setThreats(null);
        result[label] = seen.has('Upright vigilance — the birds sounded an alarm');
      }
      expect(result).toEqual({ near: true, far: false, repeat: false, new: true });
    } finally { m.dispose(); }
  });

  it('does not react to an alarm raised before the visit began', () => {
    const m = Mammals.create(THREE, new THREE.Scene(), { quality: 'low', seed: 5171 }), seen = new Set();
    try {
      m.setThreats({ alarm: { id: 7, x: -2.4, z: -.4 } });
      m.setMode('free');
      run(m, 0, 6, () => seen.add(m.snapshot()[0].behavior));
      expect([...seen]).not.toContain('Upright vigilance — the birds sounded an alarm');
    } finally { m.dispose(); }
  });

  it('behaves exactly as before when nothing threatens it', () => {
    const a = squirrel(99), b = squirrel(99);
    try {
      for (let f = 0; f < 90 * 30; f++) {
        const observer = f > 40 * 30 && f < 50 * 30 ? { position: new THREE.Vector3(-1.2, 1.6, .2) } : null;
        b.setThreats(f % 2 ? null : { hawk: null, alarm: null });
        a.update(f / 30, 1 / 30, observer); b.update(f / 30, 1 / 30, observer);
        expect(b.snapshot()).toEqual(a.snapshot());
      }
    } finally { a.dispose(); b.dispose(); }
  }, 60000);
});

describe('Bird Lab woodland reports its latest alarm', () => {
  it('records a bird bolting from the observer, keeps it 2 s, and none in guided study', () => {
    const Wildlife = load(['avian_woodland_birds.js', 'birdlab_3d_wildlife.js'], 'BirdLab3DWildlife');
    const w = Wildlife.create(THREE, new THREE.Scene(), { quality: 'low', seed: 17391 });
    try {
      w.setMode('free'); w.setSeason('summer');
      let f = 0;
      for (; f < 30 * 30; f++) w.update(f / 30, 1 / 30, null);
      expect(w.latestAlarm()).toBeNull();
      const robin = w.snapshot().find((b) => b.id === 'robin');
      let alarm = null;
      for (let k = 0; k < 10 * 30 && !alarm; k++, f++) {
        const now = w.snapshot().find((b) => b.id === 'robin').position;
        w.update(f / 30, 1 / 30, { position: new THREE.Vector3(now[0] + .9 - k * .004, 1.6, now[2]) });
        alarm = w.latestAlarm();
      }
      expect(alarm).not.toBeNull();
      expect(Math.hypot(alarm.x - robin.position[0], alarm.z - robin.position[2])).toBeLessThan(4);
      for (let k = 0; k < 75; k++, f++) w.update(f / 30, 1 / 30, null);
      // Either the same alarm has expired or a neighbour raised a newer one.
      expect(w.latestAlarm() === null || w.latestAlarm().id !== alarm.id).toBe(true);
      w.setMode('guided');
      expect(w.latestAlarm()).toBeNull();
    } finally { w.dispose(); }
  }, 60000);
});

describe('Bird Lab engine hands the squirrel the hawk and the alarm', () => {
  it('passes the hawk the birds see and the woodland alarm in free roam, nothing in guided study', () => {
    const local = {
      THREE: { ...THREE, WebGLRenderer: class { constructor() { this.shadowMap = {}; this.info = { render: { calls: 1, triangles: 1 } }; } setPixelRatio() {} setSize() {} render() {} dispose() {} forceContextLoss() {} } },
      innerWidth: 900, devicePixelRatio: 1, frames: new Map(), serial: 0,
      requestAnimationFrame(callback) { const id = ++local.serial; local.frames.set(id, callback); return id; },
      cancelAnimationFrame(id) { local.frames.delete(id); },
      addEventListener() {}, removeEventListener() {},
      AvianWoodlandBirds: { create() {}, supports: () => true },
      BirdLab3DBird: { create() { return { root: new THREE.Group(), footOffsetY: -.18, update() {}, dispose() {} }; } },
      BirdLab3DHabitat: { create() { return { root: new THREE.Group(), perch: new THREE.Vector3(0, 3.2, 0), perches: [new THREE.Vector3(0, 3.2, 0)],
        groundHeight: () => 0, groundSurfaceHeight: () => 0, isBlocked: () => false, update() {}, dispose() {} }; } }
    };
    const predators = [], threats = [], alarm = { id: 4, x: 1, z: 2, at: 0 };
    local.BirdLab3DWildlife = { create() { return { root: new THREE.Group(), setPredator(v) { predators.push(v); }, latestAlarm: () => alarm,
      setMode() {}, update() {}, snapshot() { return []; }, getFocus() { return null; }, dispose() {} }; } };
    Function('window', readFileSync('stem_lab/birdlab_3d_mammals.js', 'utf8'))(local);
    const create = local.BirdLab3DMammals.create;
    local.BirdLab3DMammals.create = (...args) => { const m = create(...args); const set = m.setThreats; m.setThreats = (v) => { threats.push(v); set(v); }; return m; };
    Function('window', readFileSync('stem_lab/birdlab_3d_engine.js', 'utf8'))(local);
    const canvas = document.createElement('canvas'); canvas.tabIndex = 0;
    canvas.getBoundingClientRect = () => ({ width: 800, height: 500 }); canvas.requestPointerLock = vi.fn();
    document.body.appendChild(canvas);
    const c = local.BirdLab3D.mount(canvas, { quality: 'low', reducedMotion: true });
    let stamp = 0;
    const step = () => { stamp += 50; const queued = [...local.frames.values()]; local.frames.clear(); queued.forEach((cb) => cb(stamp)); };
    try {
      c.setPaused(false); for (let i = 0; i < 40; i++) step();
      expect(threats.length).toBeGreaterThan(0);
      expect(threats.every((v) => v === null), 'guided study').toBe(true);
      c.setMode('free'); c.setPaused(false); threats.length = 0; predators.length = 0;
      for (let i = 0; i < 200; i++) step();
      expect(threats.length).toBeGreaterThan(10);
      threats.forEach((v, i) => {
        expect(v.hawk).toBe(predators[predators.length - threats.length + i]);
        expect(v.alarm).toBe(alarm);
      });
    } finally { c.dispose(); canvas.remove(); }
  });
});
