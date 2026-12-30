import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// Pressing G on a rover used to cover the rover with a card of small text, and it reported a landmark
// "999 m" away when the nearest one was farther. The scan now maps the ground: height lines spread over
// the terrain, the card shows the same lines on paper, and a lab teaches what they mean.
const PATHS = process.env.SOLAR_SOURCE ? [process.env.SOLAR_SOURCE] : [
  'stem_lab/stem_tool_solarsystem.js',
  'desktop/web-app/public/stem_lab/stem_tool_solarsystem.js',
];

function slice(source, from, to) {
  const start = source.indexOf(from);
  expect(start, from).toBeGreaterThan(-1);
  const end = source.indexOf(to, start);
  expect(end, to).toBeGreaterThan(-1);
  return source.slice(start, end);
}
function load(source) {
  const noise = slice(source, 'var solarNoiseGrid = null;', '// shade(x, y, rgb) adds light');
  const kit = slice(source, '// ═══ Height lines ═══', '// ═══ Giant-planet cloudscapes ═══');
  // eslint-disable-next-line no-new-func
  return new Function(`${noise} ${kit} return { fbm: solarFbm, step: solarContourStep, grid: solarContourGrid, at: solarContourAt, levels: solarContourLevels, pieces: solarContourPieces, tags: solarContourTags, ahead: solarContourAhead, compass: solarCompassWord, steepest: solarContourSteepest, route: solarContourRoute, routes: solarContourRoutes, why: solarContourWhy, material: solarContourMaterial };`)();
}

for (const path of PATHS) describe(path + ': height lines', () => {
  const source = readFileSync(path, 'utf8');
  const map = load(source);
  const hills = (seed) => map.grid((x, z) => 3.4 * map.fbm(x * 0.09 + 20 + seed * 31, z * 0.09 + 44 + seed * 17, 3), 0, 0, 12, 61, 50);

  it('picks a round step that gives a readable number of lines', () => {
    expect([0, 0.3, 1, 1.2, 2, 3.4, 5, 7, 11, 24, 60].map(map.step)).toEqual([1, 1, 1, 2, 2, 5, 5, 10, 20, 50, 100]);
    for (let seed = 0; seed < 12; seed++) { const count = map.levels(hills(seed)).length; expect(count).toBeGreaterThan(3); expect(count).toBeLessThan(18); }
    // One steep corner does not empty the rest of the map: the gentle part keeps its own lines.
    const corner = map.grid((x, z) => (x + z) * 0.012 + (x > 8 && z < -8 ? (x - 8) * 0.25 : 0), 0, 0, 12, 61, 50), gentle = map.levels(corner).filter((level) => map.pieces(corner, level).some(([u, v]) => u < 0.6 && v > 0.4));
    expect(gentle.length).toBeGreaterThan(2);
  });

  it('draws each line exactly where the ground has that height', () => {
    // A cone 100 m high: the 60 m line is a circle four tenths of the way out.
    const cone = map.grid((x, z) => 2 - Math.hypot(x, z) / 6, 0, 0, 12, 121, 50);
    const ring = map.pieces(cone, 60);
    expect(ring.length).toBeGreaterThan(60);
    for (const [u0, v0, u1, v1] of ring) for (const [u, v] of [[u0, v0], [u1, v1]]) expect(Math.hypot(u - 0.5, v - 0.5) * 24).toBeCloseTo(4.8, 1);
    for (let seed = 0; seed < 4; seed++) {
      const grid = hills(seed);
      for (const level of map.levels(grid)) for (const [u0, v0, u1, v1] of map.pieces(grid, level)) {
        expect(Math.abs(map.at(grid, u0, v0) - level)).toBeLessThan(0.01); expect(Math.abs(map.at(grid, u1, v1) - level)).toBeLessThan(0.01);
      }
    }
  });

  it('never leaves a loose end inside the map', () => {
    for (let seed = 0; seed < 4; seed++) {
      const grid = hills(seed), key = (u, v) => `${u.toFixed(6)},${v.toFixed(6)}`;
      for (const level of map.levels(grid)) {
        const ends = new Map();
        for (const [u0, v0, u1, v1] of map.pieces(grid, level)) for (const [u, v] of [[u0, v0], [u1, v1]]) if (Math.min(u, v, 1 - u, 1 - v) > 1e-6) ends.set(key(u, v), (ends.get(key(u, v)) || 0) + 1);
        for (const [where, count] of ends) expect(count % 2, `${level} m at ${where}`).toBe(0);
      }
    }
  });

  it('keeps north at the top and east on the right, on paper and in words', () => {
    // North is -z in the scene. Ground rising to the east puts the higher line on the right.
    const east = map.grid((x) => x / 10, 0, 0, 12, 61, 50);
    expect(map.at(east, 0.9, 0.5)).toBeGreaterThan(map.at(east, 0.1, 0.5));
    const north = map.grid((x, z) => -z / 10, 0, 0, 12, 61, 50);
    expect(map.at(north, 0.5, 0.1)).toBeGreaterThan(map.at(north, 0.5, 0.9));
    expect(map.route(north, 0, 500).rise).toBeCloseTo(50, 1); expect(map.route(east, Math.PI / 2, 500).rise).toBeCloseTo(50, 1); expect(map.route(east, 0, 500).rise).toBeCloseTo(0, 5);
    expect([map.compass(0, 1), map.compass(1, 1), map.compass(1, 0), map.compass(0, -1), map.compass(-1, 0), map.compass(-1, 1)]).toEqual(['north', 'north-east', 'east', 'south', 'west', 'north-west']);
    // A slope of one in ten is 5.7 degrees, whatever the direction.
    expect(map.steepest(east).degrees).toBeCloseTo(5.71, 1);
    // A steep bank off to the south-west is found and named.
    const bank = map.grid((x, z) => 1.5 / (1 + Math.exp((Math.hypot(x + 7, z - 7) - 2) * 3)), 0, 0, 12, 61, 50);
    expect(map.steepest(bank).where).toBe('south-west'); expect(map.steepest(bank).under).toBe(false);
  });

  it('places numbers on their own line and apart from each other', () => {
    for (let seed = 0; seed < 6; seed++) {
      const grid = hills(seed), tags = map.tags(grid, 6);
      expect(tags.length).toBeGreaterThan(1);
      tags.forEach((tag, i) => {
        expect(Math.abs(map.at(grid, tag.u, tag.v) - tag.level)).toBeLessThan(grid.step * 0.12);
        expect(Math.hypot(tag.u - 0.5, tag.v - 0.5)).toBeGreaterThan(0.16); // clear of the rover
        tags.slice(0, i).forEach((other) => expect(Math.hypot((other.u - tag.u) * 0.7, other.v - tag.v)).toBeGreaterThan(0.12));
      });
      for (const heading of [0, 1.1, 2.6, 4.4]) for (const tag of map.ahead(grid, heading, 4)) {
        expect(Math.abs(map.at(grid, tag.u, tag.v) - tag.level)).toBeLessThan(grid.step * 0.35);
        expect((tag.u - 0.5) * Math.sin(heading) - (tag.v - 0.5) * Math.cos(heading), 'in front of the rover').toBeGreaterThan(0);
      }
    }
  });

  it('offers three routes with one clear answer, and explains it with counts that are right', () => {
    const answers = new Set(); let asked = 0;
    for (let seed = 0; seed < 24; seed++) {
      const grid = hills(seed), plan = map.routes(grid, 500), sign = plan.climb ? 1 : -1, rises = plan.routes.map((r) => r.rise * sign);
      expect(plan.routes.length).toBe(3);
      expect(Math.max(...rises)).toBe(rises[plan.answer]);
      const second = [...rises].sort((a, b) => b - a)[1];
      expect(rises[plan.answer] - second, `seed ${seed}: the winner is ahead by most of a line or more`).toBeGreaterThan(grid.step * 0.5);
      expect(rises[plan.answer], 'the winner really goes that way').toBeGreaterThan(0);
      for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const gap = Math.abs(plan.routes[a].heading - plan.routes[b].heading); expect(Math.min(gap, Math.PI * 2 - gap)).toBeGreaterThan(1); }
      // Count the crossings again, the slow way.
      const best = plan.routes[plan.answer]; let crossed = 0;
      for (const level of map.levels(grid)) for (let i = 1; i <= 50; i++) if ((best.heights[i - 1] < level) !== (best.heights[i] < level)) crossed++;
      expect(best.lines).toBe(crossed);
      expect(map.why(plan)).toContain(`crosses ${best.lines} line`); expect(map.why(plan)).toContain('Route ' + 'ABC'[plan.answer]);
      answers.add(plan.answer); asked++;
    }
    expect(asked).toBe(24); expect(answers.size, 'the right letter moves around').toBe(3);
  });

  it('keeps the lines a constant width on screen, and hides them where they would merge', () => {
    class Holder { constructor(...a) { Object.assign(this, a.length === 1 && typeof a[0] === 'object' ? a[0] : { args: a }); } }
    const ink = map.material({ ShaderMaterial: Holder, Vector2: Holder, Color: Holder });
    expect(ink.fragmentShader).toContain('fwidth(n)'); expect(ink.fragmentShader).toContain('crowd');
    expect(ink.depthWrite).toBe(false); expect(ink.polygonOffset).toBe(true); expect(ink.extensions.derivatives).toBe(true);
    for (const name of [...ink.fragmentShader.matchAll(/uniform \w+ ([^;]+);/g)].flatMap((m) => m[1].split(',').map((n) => n.trim().replace(/\[\d\]/, '')))) expect(Object.keys(ink.uniforms)).toContain(name);
  });

  it('shows the scan beside the rover, not over it, and never on a timer that beats the reader', () => {
    const scan = slice(source, 'function openScanCard(title)', '// Offer the next prediction');
    expect(scan).toContain("scanCard.style.display = 'none'"); // hidden means gone, not see-through and still clickable
    expect(scan).toContain('var nearestPOIDist2 = Infinity;'); expect(source).not.toContain('var nearestPOIDist2 = 999;');
    const fold = slice(source, 'Auto-dismiss after 7 seconds', '}, 7000);');
    expect(fold).toContain('playerPos.distanceTo(scanSpot)'); expect(fold).toContain('scanCard.contains(document.activeElement)'); expect(fold).toContain("scanCard.matches(':hover')");
    expect(source).toContain('aria-label="Close scan"');
    expect(source).toMatch(/if \(e\.key === 'Escape' && scanCard\.hasAttribute\('data-drone-lab'\)\)/);
    const card = slice(source, 'function doEnvironmentScan() {', 'Auto-dismiss after 7 seconds') + slice(source, 'function buildScanHistoryHTML(history)', 'var pendingPrediction = null;');
    for (const size of [...card.matchAll(/font-size[=:]"?([\d.]+)/g)]) expect(+size[1]).toBeGreaterThanOrEqual(12);
  });

  it('aims the camera once per frame, so signs and picture agree', () => {
    // three.js freezes the inverse camera matrix inside lookAt: aiming twice left the signs reckoning from the first aim.
    const fluid = slice(source, '// Fluid modes keep their familiar fixed chase composition.', '} else {');
    expect(fluid.match(/camera\.lookAt\(/g)).toHaveLength(2);
    expect(fluid).toMatch(/if \(scanCard\.hasAttribute\('data-drone-lab'\)\) camera\.lookAt\([^\n]+\n\s*\/\/[^\n]+\n\s*else camera\.lookAt\(/);
  });

  it('teaches the lines before it asks about them, and cleans up when the lab or the drive ends', () => {
    const lab = slice(source, '// ── Height map lab ──', '// ── Ground radar lab ──');
    expect(lab).toContain('data-lab-go disabled>Predict first<');
    expect(lab).toContain('like the shore of a lake filled to that height');
    expect(lab).toContain("range.setAttribute('aria-valuetext'"); expect(lab).toContain("canvas.setAttribute('aria-label'");
    expect(lab).toContain('droneReduceMotion ? 1 : Math.min(1,'); expect(lab).not.toMatch(/setTimeout|setInterval/);
    expect(source).toContain("if (fieldLab.id === 'map') leaveMapLab();");
    expect(source).toMatch(/radarRig = null; \}\s*disposeMapLines\(\);/);
    expect(slice(source, 'function disposeMapLines()', 'function mapWords()')).toContain('geometry.dispose()');
    // Redrawing swaps the geometry, so the old one must go first.
    expect(source).toMatch(/mapLines\.mesh\.geometry\.dispose\(\);\s*mapLines\.mesh\.geometry = solarCreateTerrainOverlay/);
  });
});
