import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// Samples used to be glowing see-through shapes hanging in the air, the rover stood in front of its own
// drill, and "Press F to collect" was switched off again by every other sample in the same frame. Rocks now
// lie on the ground beside a flag, a side view watches the drill, and a cut through the rock shows its skin.
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const PATHS = process.env.SOLAR_SOURCE ? [process.env.SOLAR_SOURCE] : [
  'stem_lab/stem_tool_solarsystem.js',
  'desktop/web-app/public/stem_lab/stem_tool_solarsystem.js',
];
const WORLDS = { Mercury: 'cratered', Venus: 'volcanic', Mars: 'desert', Pluto: 'iceworld' };

function slice(source, from, to) {
  const start = source.indexOf(from);
  expect(start, from).toBeGreaterThan(-1);
  const end = source.indexOf(to, start);
  expect(end, to).toBeGreaterThan(-1);
  return source.slice(start, end);
}
function load(source) {
  // eslint-disable-next-line no-new-func
  return new Function(`${slice(source, 'function __alloRockDeform(', '// ═══════════════════════════════════════════\n\n// Average')}
    ${slice(source, 'function __alloSmoothRockNormals(geo)', '\n}\n')}\n}
    ${slice(source, 'function solarDroneSurfaceHash(', 'function solarDroneSurfaceNoise(')}
    ${slice(source, 'var solarNoiseGrid = null;', '// shade(x, y, rgb) adds light')}
    ${slice(source, '// ═══ Field specimens ═══', '// ═══ Giant-planet cloudscapes ═══')}
    return { kinds: SOLAR_SPECIMENS, drill: SOLAR_DRILL, shapes: solarSpecimenShapes, look: solarSpecimenLook, heap: solarDustHeap, cut: solarDrillCut, merge: solarMergeParts };`)();
}
const light = (hex) => ((hex >> 16) & 255) * 0.3 + ((hex >> 8) & 255) * 0.59 + (hex & 255) * 0.11;

for (const path of PATHS) describe(path + ': field specimens', () => {
  const source = readFileSync(path, 'utf8'), kit = load(source);
  const samples = slice(source, 'var ROCK_SAMPLES = {', 'var planetSamples = ROCK_SAMPLES');
  const listed = (planet) => [...slice(samples, `${planet}: [`, '\n                            ]').matchAll(/\{ name: (?:__alloT\('[^']+', )?'([^']+)'/g)].map((m) => m[1]);
  const every = Object.values(kit.kinds).flatMap((list, w) => list.map((kind, i) => [Object.keys(kit.kinds)[w], kind, i]));

  it('gives every sample on every rocky world a rock of its own', () => {
    for (const [planet, world] of Object.entries(WORLDS)) {
      expect(kit.kinds[world].length, planet).toBe(listed(planet).length);
      expect(kit.drill[world].words.length, planet).toBeGreaterThan(40);
    }
    // At -230 C water ice is hard as rock, but nitrogen ice still flows: Pluto's glaciers are made of it.
    expect(kit.drill.iceworld.scoop).toMatch(/water ice, as hard as rock.*Nitrogen ice is much softer, so it flows/);
  });

  it('lists only samples that could lie there', () => {
    // Methane freezes at -182 C and Mars never gets below about -150 C. Venus's ground is 462 C, and sulfuric acid boils at 337 C.
    expect(listed('Mars')).not.toContain('Methane Ice'); expect(listed('Mars')).toContain('Carbon Dioxide Frost');
    expect(listed('Venus')).not.toContain('Sulfuric Acid Crystal'); expect(listed('Venus')).toContain('Anhydrite Crust');
  });

  it('builds sound shapes that rest on the ground, the same way every time', () => {
    for (const [world, kind, i] of every) for (const seed of [i * 2 + 1, i * 2 + 2]) {
      const name = `${world} ${kind} ${seed}`, made = kit.shapes(THREE, kind, seed), again = seed % 2 ? kit.shapes(THREE, kind, seed) : made;
      let triangles = 0, low = Infinity, high = -Infinity, wide = 0;
      for (const part of ['host', 'main']) {
        const p = made[part].attributes.position, n = made[part].attributes.normal; triangles += p.count / 3;
        expect(p.count % 3, name).toBe(0); expect(n.count, name).toBe(p.count);
        expect(p.array.every(Number.isFinite) && n.array.every(Number.isFinite), name).toBe(true);
        const twin = again[part].attributes.position.array; expect(twin.length === p.array.length && p.array.every((v, k) => v === twin[k]), name).toBe(true);
        for (let k = 0; k < p.count; k++) { low = Math.min(low, p.getY(k)); high = Math.max(high, p.getY(k)); wide = Math.max(wide, Math.hypot(p.getX(k), p.getZ(k))); }
      }
      expect(low, name + ' touches the ground').toBeLessThan(0.01); expect(low, name).toBeGreaterThan(-0.4);
      expect(high, name).toBeGreaterThan(0.15); expect(high, name + ' is no taller than its flag').toBeLessThan(0.75); expect(wide, name + ' stays inside its ring').toBeLessThan(0.8);
      expect(triangles, name).toBeLessThan(14000);
    }
  }, 120000);

  it('leaves the middle free, so the drill always meets rock', () => {
    for (const [world, kind, i] of every) {
      const made = kit.shapes(THREE, kind, i * 2 + 1), meshes = [made.host, made.main].map((g) => new THREE.Mesh(g, new THREE.MeshBasicMaterial()));
      const tops = [[0.01, 0.01], [0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]].map(([x, z]) => { const hit = new THREE.Raycaster(new THREE.Vector3(x, 4, z), new THREE.Vector3(0, -1, 0)).intersectObjects(meshes)[0]; return hit ? hit.point.y : NaN; });
      for (const top of tops) { expect(top, `${world} ${kind}`).toBeGreaterThan(0.1); expect(top, `${world} ${kind}`).toBeLessThan(0.62); }
      expect(Math.max(...tops) - Math.min(...tops), `${world} ${kind}: no crystal or pebble stands in the hole`).toBeLessThan(0.09);
    }
  });

  it('heaps the drill dust round the hole without covering it', () => {
    for (const seed of [0, 12.3, -40.7]) {
      const p = kit.heap(THREE, seed).attributes.position; let near = Infinity, far = 0, tall = 0, low = Infinity;
      for (let i = 0; i < p.count; i++) { const out = Math.hypot(p.getX(i), p.getY(i)); near = Math.min(near, out); far = Math.max(far, out); tall = Math.max(tall, p.getZ(i)); }
      for (let turn = 0; turn < 40; turn++) { let crest = 0; for (let k = 0; k <= 9; k++) crest = Math.max(crest, p.getZ(k * 41 + turn)); low = Math.min(low, crest); }
      expect(near).toBeGreaterThan(0.06); expect(far).toBeLessThan(0.3); expect(tall).toBeLessThan(0.09); expect(low, 'uneven, but closed all the way round').toBeGreaterThan(0.008); expect(tall).toBeGreaterThan(low * 1.4);
    }
  });

  it('paints the skin and the fresh rock the way each world weathers', () => {
    const { desert, cratered, iceworld } = kit.drill;
    expect((desert.skin >> 16) - (desert.skin & 255), 'Mars is rusty outside').toBeGreaterThan(80);
    expect(Math.abs((desert.core >> 16) - (desert.core & 255)), 'and grey inside').toBeLessThan(12);
    expect(light(cratered.core)).toBeGreaterThan(light(cratered.skin) + 40); expect(light(iceworld.core)).toBeGreaterThan(light(iceworld.skin) + 40);
  });

  it('sinks the bit as the drill turns, and lifts it clear afterwards', () => {
    const draw = (part, up) => {
      const rects = [], words = []; let style = '';
      const ctx = new Proxy({ canvas: { width: 552, height: 168 } }, { get: (t, k) => (k in t ? t[k] : k === 'fillRect' ? (...r) => rects.push([style, ...r]) : k === 'fillText' ? (w) => words.push(w) : () => {}), set: (t, k, v) => { if (k === 'fillStyle') style = v; return true; } });
      kit.cut(ctx, 'desert', part, up);
      return { hole: rects.filter((r) => r[0] === '#05080d')[0][4], bit: rects.filter((r) => r[0] === '#cbd5e1')[0][4], words };
    };
    const start = draw(0), half = draw(0.5), end = draw(1), out = draw(1, true);
    expect(start.hole).toBe(0); expect(half.hole).toBeGreaterThan(20); expect(end.hole).toBeGreaterThan(half.hole + 20);
    expect(end.bit).toBeGreaterThan(start.bit + 60); expect(out.hole).toBe(end.hole); expect(out.bit).toBeLessThan(start.bit);
    expect(end.words).toEqual(['Weathered skin', 'Fresh rock']);
  });

  it('shows the label of the nearest sample, and no other sample can switch it off', () => {
    const loop = slice(source, '// ── Geological Sample Collection (rocky planets) ──', 'updateDroneSampling();');
    expect(loop).toContain('if (gDist < nearSample.far) { nearSample.far = gDist; nearSample.orb = orb; }');
    const inside = loop.slice(loop.indexOf('geoSampleOrbs.forEach'), loop.indexOf('labelNearSample(')); expect(inside).not.toContain("style.opacity = '0'");
    expect(source).toContain("'Press F to collect'"); expect(source).toContain("'Tap Collect'");
  });

  it('answers F when nothing is in reach, and says where to go', () => {
    const start = slice(source, 'function startDroneSampling() {', "sampleStartButton.addEventListener('click',startDroneSampling);");
    expect(start).toContain('Look for a yellow flag'); expect(start).toContain('solarCompassWord(');
  });

  it('watches from the side only while the arm works or its finding is on screen', () => {
    const view = slice(source, 'function samplingInView()', 'function frameSampling()');
    expect(view).toContain("droneCameraView === 'follow'"); expect(view).toContain('!!sampleOperation || performance.now() < sampleHoldUntil');
    const step = slice(source, 'function updateDroneSampling() {', 'updateSurveyFraming();');
    expect(step).toMatch(/moveState\.forward \|\| moveState\.back \|\| moveState\.left \|\| moveState\.right \|\| fieldLab \|\| scanCard\.hasAttribute\('data-drone-lab'\)\)\) \{ sampleHoldUntil = 0;/);
    expect(step, 'a rover on a slope stays put while it drills').toMatch(/roverDrive\.speed = 0; playerPos\.x = samplePark\.x; playerPos\.z = samplePark\.z;/);
    expect(step).toContain('if (!droneReduceMotion) throwDrillDust('); expect(slice(source, 'function frameSampling()', 'var sampleMount')).toContain('droneReduceMotion');
    expect(slice(source, 'function cancelDroneSampling()', 'function startDroneSampling')).toContain('orb._hole.visible = false');
  });
});
