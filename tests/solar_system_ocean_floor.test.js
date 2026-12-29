import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');

// Earth's dive used to sit on one floor about 8,500 m down, so the reef, the kelp, the vents and
// the wreck were all in the hadal zone. The floor is now a real ocean profile, and each site
// stands at the depth it has in nature.
const PATHS = ['stem_lab/stem_tool_solarsystem.js', 'desktop/web-app/public/stem_lab/stem_tool_solarsystem.js'];
const slice = (source, from, to) => { const a = source.indexOf(from), b = source.indexOf(to, a); if (a < 0 || b < 0) throw new Error('missing ' + (a < 0 ? from : to)); return source.slice(a, b); };

for (const path of PATHS) {
  const source = readFileSync(path, 'utf8');
  // eslint-disable-next-line no-new-func
  const S = new Function(`${slice(source, 'var SOLAR_OCEAN_DEPTH_KNOTS', "// Saturn's rings seen from above its cloud tops")}
    return { floor: solarSeaFloorY, at: solarOceanConditions, look: solarSeaLook, sonar: solarSonar, draw: solarDrawSonar, animal: solarSeaAnimal, swim: SOLAR_SEA_SWIM, lap: solarSeaLap, material: solarSeaMaterial, ground: SOLAR_SEA_GROUND };`)();
  const depth = (x, z, grain = 0) => S.at(S.floor(x, z, grain)).depthM;
  const sites = [...slice(source, "'Earth': [\n\n                            { x:", '],').matchAll(/\{ x: (-?\d+), z: (-?\d+), name: (?:__alloT\('[^']+', )?'([^']+)'/g)].map((m) => ({ x: +m[1], z: +m[2], name: m[3] }));
  const site = (name) => sites.find((s) => s.name === name);

  describe('the sea floor: ' + path, () => {
    it('puts every site at the depth it has in nature', () => {
      expect(sites.map((s) => s.name)).toEqual(['Mariana Trench', 'Hydrothermal Vent Field', 'Coral Reef Colony', 'Shipwreck', 'Kelp Forest']);
      const near = (name, low, high) => { const s = site(name); for (const grain of [-0.8, 0, 0.8]) { const d = depth(s.x, s.z, grain); expect(d, `${name} with grain ${grain}`).toBeGreaterThan(low); expect(d, `${name} with grain ${grain}`).toBeLessThan(high); } };
      near('Mariana Trench', 10850, 11000); // Challenger Deep is about 10,935 m
      near('Coral Reef Colony', 10, 50); // reef-building corals need bright light
      near('Kelp Forest', 15, 60);
      near('Shipwreck', 2800, 3200); // the Endurance was found at 3,008 m
      near('Hydrothermal Vent Field', 2000, 3600);
    });
    it('keeps sunlit corals and kelp in the sunlit zone and off the deep plain', () => {
      for (let turn = 0; turn < 6.28; turn += 0.5) {
        expect(depth(-25 + Math.cos(turn) * 9, -32 + Math.sin(turn) * 9), 'kelp bank').toBeLessThan(200);
        expect(depth(44 + Math.cos(turn) * 5, 2 + Math.sin(turn) * 8), 'reef top').toBeLessThan(200);
      }
      expect(depth(0, 0), 'the plain under the start').toBeGreaterThan(4000);
      expect(depth(0, 0)).toBeLessThan(6500);
    });
    it('has no cliffs a mesh cell cannot follow, and no breaks', () => {
      let steepest = 0;
      for (let x = -120; x <= 120; x += 3) for (let z = -120; z <= 120; z += 3) {
        const y = S.floor(x, z, 0); expect(Number.isFinite(y)).toBe(true); expect(y).toBeGreaterThan(-31.5); expect(y).toBeLessThan(7);
        steepest = Math.max(steepest, Math.abs(S.floor(x + 0.5, z, 0) - y) / 0.5, Math.abs(S.floor(x, z + 0.5, 0) - y) / 0.5);
      }
      expect(steepest).toBeLessThan(5);
    });
    it('darkens smoothly with depth instead of in steps', () => {
      let last = S.look(8.5);
      expect(last.light).toBe(1);
      for (let y = 8.4; y >= -31; y -= 0.1) { const now = S.look(y); expect(now.light).toBeLessThanOrEqual(last.light); expect(last.light - now.light, `light at ${y.toFixed(1)}`).toBeLessThan(0.03); expect(Math.abs(now.b - last.b)).toBeLessThan(0.03); last = now; }
      expect(S.look(-12).light).toBe(0);
    });
    it('sinks the sonar floor and times the echo at 1,500 m/s', () => {
      const here = S.sonar(4, S.floor(0, 0, 0)), metres = depth(0, 0) - S.at(4).depthM;
      expect(here.below).toBeCloseTo(metres, 6);
      expect(here.seconds).toBeCloseTo(2 * metres / 1500, 9);
      expect(S.sonar(-20, -10).below, 'never a floor above the sub').toBe(0);
    });
    it('lifts the sub over rising ground, and needs a real dive to find a deep site', () => {
      const move = slice(source, '// Rising ground lifts the sub.', '// Gentle ocean current drift');
      // eslint-disable-next-line no-new-func
      const run = new Function('playerPos', '_terrainHeightAt', move + '; return playerPos.y;');
      expect(run({ x: 0, y: -20, z: 0 }, () => -5)).toBe(-4);
      expect(run({ x: 0, y: 3, z: 0 }, () => -5)).toBe(3);
      expect(run({ x: 0, y: 12, z: 0 }, () => 9), 'never above the water').toBeLessThanOrEqual(8);
      const rule = /if \((poiDist < 4 && [^{]+)\) \{/.exec(source)[1];
      // eslint-disable-next-line no-new-func
      const finds = new Function('poiDist', 'discoveredPOIs', 'pi2', 'poi', 'playerPos', 'return ' + rule);
      expect(finds(1, {}, 0, { floorY: -29.8 }, { y: 5 }), 'passing 10 km above the trench').toBe(false);
      expect(finds(1, {}, 0, { floorY: -29.8 }, { y: -27 })).toBe(true);
      expect(finds(1, {}, 0, {}, { y: 1.6 }), 'rovers are unchanged').toBe(true);
    });
  });

  describe('sea life: ' + path, () => {
    const box = (kind) => { const g = S.animal(THREE, kind); g.computeBoundingBox(); return { g, size: g.boundingBox.getSize(new THREE.Vector3()) }; };
    it('builds every animal as a finite, coloured shape, longer than it is tall', () => {
      for (const kind of ['whale', 'dolphin', 'shark', 'turtle', 'manta', 'angler', 'reef', 'shoal', 'lantern']) {
        const { g, size } = box(kind), { position, normal, color } = g.attributes;
        expect(position.count, kind).toBeGreaterThan(100);
        expect(position.count, kind + ' stays cheap to draw').toBeLessThan(12000);
        for (const a of [position, normal, color]) { expect(a.count).toBe(position.count); expect([...a.array].every(Number.isFinite), kind).toBe(true); }
        expect(size.z, kind).toBeGreaterThan(size.y);
      }
    });
    it('gives mammals level tail flukes and fish upright tails, and bends each the right way', () => {
      const tail = (kind) => { const { g, size } = box(kind), p = g.attributes.position, end = g.boundingBox.max.z - size.z * 0.12; let wide = 0, tall = 0; for (let i = 0; i < p.count; i++) if (p.getZ(i) > end) { wide = Math.max(wide, Math.abs(p.getX(i))); tall = Math.max(tall, Math.abs(p.getY(i))); } return wide / tall; };
      expect(tail('whale')).toBeGreaterThan(3); expect(tail('dolphin')).toBeGreaterThan(3);
      expect(tail('shark')).toBeLessThan(0.3); expect(tail('shoal')).toBeLessThan(0.3);
      expect(S.swim.whale).toContain('transformed.y'); expect(S.swim.dolphin).toContain('transformed.y');
      expect(S.swim.shark).toContain('transformed.x'); expect(S.swim.fish).toContain('transformed.x');
    });
    it('points the nose along the path', () => {
      const path2 = { x: 3, z: -4, long: 20, wide: 8 };
      for (let turn = 0; turn < 6.3; turn += 0.4) {
        const a = S.lap(path2, turn), b = S.lap(path2, turn + 0.001), move = Math.hypot(b.x - a.x, b.z - a.z);
        expect(-Math.sin(a.yaw) * (b.x - a.x) / move - Math.cos(a.yaw) * (b.z - a.z) / move).toBeGreaterThan(0.999);
      }
    });
    it('holds still when a student asks for less motion', () => {
      expect(source).toContain('moveSeaLife(droneReduceMotion ? 0 : 1);');
      expect(source).toContain('seaState.value.set(droneReduceMotion ? 0 : tick3d * 0.018,');
    });
    it('compiles each water effect separately, so one body cannot borrow another\'s bend', () => {
      const keys = Object.values(S.swim).map((swim) => S.material(new THREE.MeshStandardMaterial(), { value: null }, '', swim).customProgramCacheKey());
      keys.push(S.material(new THREE.MeshStandardMaterial(), { value: null }, S.ground).customProgramCacheKey(), S.material(new THREE.MeshStandardMaterial(), { value: null }).customProgramCacheKey());
      expect(new Set(keys).size).toBe(keys.length);
    });
  });
}
