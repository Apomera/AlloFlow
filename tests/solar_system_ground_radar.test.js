import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// The field traverse used to ask for an "automatic survey" that showed nothing. The rover now
// carries ground radar: echoes draw while it drives, and a lab reads the slice under the route.
const PATHS = process.env.SOLAR_SOURCE ? [process.env.SOLAR_SOURCE] : [
  'stem_lab/stem_tool_solarsystem.js',
  'desktop/web-app/public/stem_lab/stem_tool_solarsystem.js',
];
const WORLDS = ['desert', 'cratered', 'volcanic', 'iceworld'];

function slice(source, from, to) {
  const start = source.indexOf(from);
  expect(start, from).toBeGreaterThan(-1);
  const end = source.indexOf(to, start);
  expect(end, to).toBeGreaterThan(-1);
  return source.slice(start, end);
}
function load(source) {
  const noise = slice(source, 'var solarNoiseGrid = null;', '// shade(x, y, rgb) adds light');
  const kit = slice(source, '// ═══ Ground radar ═══', '// ═══ Giant-planet cloudscapes ═══');
  // eslint-disable-next-line no-new-func
  return new Function(`${noise} ${kit} return { worlds: SOLAR_RADAR, depth: solarEchoDepth, tops: solarRadarTops, plan: solarRadarPlan, echo: solarRadarEcho, moment: solarRadarMoment, at: solarRadarLayerAt, spots: solarRadarLetterSpots, tint: solarRadarTint };`)();
}
const straight = (flag, n = 60) => Array.from({ length: n + 1 }, (_, i) => [flag[0] * i / n, flag[1] * i / n]);

for (const path of PATHS) describe(path + ': ground radar', () => {
  const source = readFileSync(path, 'utf8');
  const radar = load(source);

  it('turns echo time into depth by halving the round trip', () => {
    // 100 billionths of a second at 10 cm each is 10 m of travel: 5 m down and 5 m back.
    expect(radar.depth(radar.worlds.desert, 100)).toBeCloseTo(5, 6);
    // Radar is faster in ice (about 17 cm in a billionth of a second) than in rock (about 10).
    expect(radar.worlds.iceworld.pace).toBeGreaterThan(radar.worlds.desert.pace * 1.5);
    for (const world of WORLDS) { expect(radar.worlds[world].pace).toBeLessThan(30); expect(radar.depth(radar.worlds[world], Math.round(radar.worlds[world].deep * 200 / radar.worlds[world].pace))).toBeCloseTo(radar.worlds[world].deep, 0); }
  });

  it('keeps every layer in order, with a real thickness, wherever the rover goes', () => {
    for (const world of WORLDS) for (let x = -110; x <= 110; x += 11) for (let z = -110; z <= 110; z += 11) for (const across of [-30, -6, -2, 0, 3, 12]) {
      const tops = radar.tops(world, x, z, across);
      expect(tops[0]).toBe(0);
      for (let i = 1; i < tops.length; i++) expect(tops[i] - tops[i - 1], `${world} ${x},${z}`).toBeGreaterThanOrEqual(0.8 - 1e-9);
      expect(tops[tops.length - 1], world).toBeLessThan(radar.worlds[world].deep * 0.97);
    }
  });

  it('puts the hidden feature under any route from the start to the flag, even a winding one', () => {
    const flag = [-6, -22], wander = straight(flag, 120).map(([x, z], i) => [x + 9 * Math.sin(i / 120 * Math.PI), z]);
    for (const route of [straight(flag), wander]) {
      const mars = radar.plan('desert', route, [0, 0], flag, 10, 160), lava = mars.cols.map((c) => c.tops[2]);
      const deepest = lava.indexOf(Math.max(...lava));
      expect(deepest, 'the hollow sits in the middle').toBeGreaterThan(40); expect(deepest).toBeLessThan(120);
      const mercury = radar.plan('cratered', route, [0, 0], flag, 10, 160).cols;
      const bowl = Math.max(...mercury.map((c) => c.tops[2])), rim = Math.min(...mercury.map((c) => c.tops[2]));
      expect(bowl - rim, 'a bowl with a raised rim').toBeGreaterThan(5);
      for (const world of ['volcanic', 'iceworld']) expect(radar.plan(world, route, [0, 0], flag, 10, 160).cols.some((c) => Math.abs(c.across) < 0.5), world).toBe(true);
    }
    // The slice is as long as the drive, in metres.
    expect(radar.plan('desert', straight(flag), [0, 0], flag, 10, 160).metres).toBeCloseTo(Math.hypot(...flag) * 10, 3);
  });

  it('answers strongly at the edges of layers and weakly in between', () => {
    for (const world of WORLDS) {
      const { deep, layers } = radar.worlds[world], cols = radar.plan(world, straight([0, -24]), [0, 0], [0, -24], 10, 160).cols.filter((c) => Math.abs(c.across) > 7);
      const loud = (depthOf) => { let sum = 0; for (const col of cols) { let peak = 0; for (let d = -0.02; d <= 0.02; d += 0.005) peak = Math.max(peak, Math.abs(radar.echo(world, col, depthOf(col) + d * deep))); sum += peak; } return sum / cols.length; };
      const last = layers.length - 1;
      expect(loud((c) => c.tops[last]), `${world}: the deepest edge`).toBeGreaterThan(loud((c) => (c.tops[last] + deep) / 2 + deep * 0.05) * 1.8);
    }
    // The empty tunnel is the loudest thing down there, and nothing leaves the range the colours cover.
    const venus = radar.plan('volcanic', straight([0, -24]), [0, 0], [0, -24], 10, 160).cols, mid = venus.reduce((a, b) => (Math.abs(b.across) < Math.abs(a.across) ? b : a)), { hidden } = radar.worlds.volcanic;
    const roof = Math.max(...[-0.2, 0, 0.2, 0.4].map((d) => radar.echo('volcanic', mid, hidden.at - hidden.half + d)));
    expect(roof).toBeGreaterThan(0.8);
    for (const col of venus) for (let d = 0; d < 18; d += 0.5) expect(Math.abs(radar.echo('volcanic', col, d))).toBeLessThanOrEqual(1);
  });

  it('builds the ground up in the order the verdict gives', () => {
    for (const world of WORLDS) {
      const w = radar.worlds[world], plan = radar.plan(world, straight([0, -24]), [0, 0], [0, -24], 10, 60), n = w.story.length;
      // It starts empty and ends as the slice the radar saw.
      radar.moment(plan, 0).tops.forEach((tops) => tops.forEach((top) => expect(top).toBeCloseTo(w.deep, 6)));
      radar.moment(plan, n).tops.forEach((tops, i) => tops.forEach((top, k) => expect(top, world).toBeCloseTo(plan.cols[i].tops[k], 6)));
      // Layers never cross while it plays, and no layer exists before the one beneath it.
      for (let when = 0; when <= n; when += 0.13) for (const tops of radar.moment(plan, when).tops) for (let i = 1; i < tops.length; i++) expect(tops[i], `${world} at ${when.toFixed(2)}`).toBeGreaterThanOrEqual(tops[i - 1] - 1e-6);
      w.story.forEach(([words, tops]) => { expect(words.length).toBeLessThan(90); expect(tops.length).toBe(w.layers.length); });
    }
    // Lava floods Mercury's bowl level, the way a liquid does.
    const plan = radar.plan('cratered', straight([0, -24]), [0, 0], [0, -24], 10, 160), half = radar.moment(plan, 2.25).tops, flooded = half.filter((tops, i) => tops[1] < plan.cols[i].tops[2] - 0.01).map((tops) => tops[1]);
    expect(flooded.length).toBeGreaterThan(10);
    expect(Math.max(...flooded) - Math.min(...flooded)).toBeLessThan(1e-6);
    // The bowl is cut before the newer lava arrives, which is the answer to the question.
    expect(radar.worlds.cratered.answer).toBe('between');
    expect(radar.worlds.cratered.story.findIndex(([t]) => /space rock/.test(t))).toBeLessThan(radar.worlds.cratered.story.findIndex(([t]) => /New lava/.test(t)));
  });

  it('asks one question per world with one right answer, and says which grounds are models', () => {
    for (const world of WORLDS) {
      const w = radar.worlds[world], ids = w.choices.map((c) => c[0]);
      expect(ids).toContain(w.answer); expect(new Set(ids).size).toBe(3);
      expect(w.basis).toMatch(/model/i);
      if (world !== 'desert') expect(w.basis).toMatch(/^No rover has been to /);
      expect(w.why.length).toBeLessThan(260);
    }
    expect(new Set(WORLDS.map((w) => radar.worlds[w].choices.findIndex((c) => c[0] === radar.worlds[w].answer))).size, 'the right answer moves around').toBeGreaterThan(1);
  });

  it('letters every layer inside the picture without stacking the letters', () => {
    for (const world of WORLDS) for (const flag of [[0, -24], [9, -20], [-8, 21], [23, 3]]) {
      const spots = radar.spots(radar.plan(world, straight(flag), [0, 0], flag, 10, 160)).map((v) => Math.max(1, Math.min(163, v * 180 - 8)));
      for (let i = 1; i < spots.length; i++) expect(spots[i] - spots[i - 1], world).toBeGreaterThan(14);
    }
  });

  it('listens from the landing zone to the flag, and hands the slice to the lab', () => {
    const live = slice(source, 'function startRoverRadar()', 'function readyRoverTraverseMission(');
    const paints = [], screen = { fillRect() {}, set fillStyle(v) {} };
    const columns = [];
    // eslint-disable-next-line no-new-func
    const run = new Function('playerPos', 'roverTraverse', 'roverRadarScreen', 'solarRadarColumn', 'solarRadarPaint', `var roverRadar = null, scaleFactor = 10, sel = { terrainType: 'desert' }; ${live} return { start: startRoverRadar, track: trackRoverRadar, now: function () { return roverRadar; } };`);
    const pos = { x: 2, z: 3 }, mission = { startX: 2, startZ: 3, waypointX: 2, waypointZ: -20 };
    const api = run(pos, mission, { querySelector: () => ({ getContext: () => screen }) }, (type, x, z, start, dx, dz, reach, at) => { columns.push([x, z]); return { at }; }, (ctx, x, width, height, type, pick) => { if (width > 0) { paints.push([x, width]); expect(pick(x)).toBeTruthy(); } });
    api.start();
    for (let i = 0; i < 400; i++) { pos.z -= 0.0575; pos.x = 2 + Math.sin(i / 50); api.track(); }
    const kept = api.now();
    expect(kept.route.length).toBeGreaterThan(60); expect(kept.route.length).toBeLessThan(200);
    expect(kept.run).toBeGreaterThan(22.5);
    // Standing still adds nothing, and the strip covers the screen with no gap.
    const before = kept.route.length; for (let i = 0; i < 50; i++) api.track(); expect(kept.route.length).toBe(before);
    let edge = 0; for (const [x, width] of paints) { expect(x).toBeLessThanOrEqual(edge); edge = Math.max(edge, x + width); expect(edge).toBeLessThanOrEqual(284); }
    // A long detour still fits.
    for (let i = 0; i < 900; i++) { pos.x += 0.17; api.track(); }
    expect(api.now().run).toBeLessThanOrEqual(api.now().span);
    for (const [x, width] of paints) expect(x + width).toBeLessThanOrEqual(284);
    expect(source).toMatch(/if \(nextStep === 'return'\) \{\s*roverRadarSlice = roverRadar; roverRadar = null;/);
  });

  it('can be read without driving, by keyboard, with no deadline, and leaves nothing behind', () => {
    const lab = slice(source, '// ── Ground radar lab ──', 'function updateFieldLabs()');
    expect(lab).toContain('data-lab-go disabled>Predict first<');
    expect(lab).toContain('practice: true');
    expect(lab).not.toMatch(/setTimeout|setInterval/);
    expect(lab).toContain('each: droneReduceMotion ? 0.02 : 3');
    expect(lab).toContain('rockySceneryResources.push(texture, face, geo)');
    expect(source).toContain('if (radarRig) { scene.remove(radarRig.group); radarRig = null; }');
    for (const size of [...lab.matchAll(/font-size[=:]"?(\d+)/g)]) expect(+size[1]).toBeGreaterThanOrEqual(12);
    // The slider speaks both numbers, and the picture says what is in it.
    expect(lab).toContain("range.setAttribute('aria-valuetext'"); expect(lab).toContain("picture.setAttribute('aria-label'");
  });
});
