// BirdLab free roam: towhees and ground sparrows double-scratch. Each round is a
// small hop forward, then a jump back with both feet together that rakes the leaf
// litter (snow in winter) and flings it behind; then the bird pecks at what it
// uncovered and hops on to a fresh patch. Not in the feeding study, and not for
// the junco while it follows the winter flock.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const PERCHES = [{ x: -3.6, y: .26, z: -3.5 }, { x: -3.1, y: .24, z: -3.7 }, { x: -4.1, y: .27, z: -3.4 }, { x: -2.2, y: 3.0, z: -.7 }, { x: 2.6, y: .3, z: 2.2 }];
const SCRATCHERS = ['easternTowhee', 'whiteThroatedSparrow', 'darkEyedJunco'];
const LITTER = 'Scratching in the leaf litter with both feet', SNOW = 'Scratching in the snow with both feet';
const EAT = 'Eating what it scratched up', HOP = 'Hopping to a fresh spot to scratch';
function create(seed) {
  const scope = {};
  for (const file of ['avian_woodland_birds.js', 'birdlab_3d_wildlife.js'])
    new Function('window', readFileSync('stem_lab/' + file, 'utf8'))(scope);
  return scope.BirdLab3DWildlife.create(THREE, new THREE.Scene(), { quality: 'low', seed });
}
// Leaves in view: how many, and the lowest above y = 0.
function leaves(mesh) {
  const m = new THREE.Matrix4(), at = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3();
  let shown = 0, low = Infinity, high = -Infinity;
  for (let k = 0; k < mesh.count; k++) {
    mesh.getMatrixAt(k, m); m.decompose(at, turn, size);
    if (size.x > .004) { shown++; low = Math.min(low, at.y); high = Math.max(high, at.y); }
  }
  return { shown, low, high };
}
function watch(season, seed, seconds, { setup = () => {} } = {}) {
  const wildlife = create(seed), rows = {}, flecks = [];
  try {
    wildlife.setPerches(PERCHES); wildlife.setMode('free'); wildlife.setSeason(season); setup(wildlife);
    for (let frame = 0; frame < seconds * 30; frame++) {
      wildlife.update(frame / 30, 1 / 30, null);
      for (const bird of wildlife.snapshot()) {
        const root = wildlife.root.getObjectByName('woodland-' + bird.id), feet = root ? ['woodland-left-foot', 'woodland-right-foot'].map((n) => root.getObjectByName(n)) : [];
        (rows[bird.id] ||= []).push({ t: frame / 30, label: bird.behavior, x: root ? root.position.x : 0, z: root ? root.position.z : 0, yaw: root ? root.rotation.y : 0,
          footZ: feet.length && feet[0] ? Math.min(...feet.map((f) => f.position.z)) : 0 });
      }
      const fx = wildlife.root.getObjectByName('scratched-leaf-litter'), snow = wildlife.root.getObjectByName('scratched-snow');
flecks.push(fx && fx.visible ? { tones: Array.from(fx.instanceColor.array), snow: !!(snow && snow.visible), ...leaves(fx) } : null);
    }
  } finally { wildlife.dispose(); }
  return { rows, flecks };
}
function runs(rows) {
  const list = [];
  rows.forEach((row, i) => { if (!i || rows[i - 1].label !== row.label) list.push({ label: row.label, rows: [] }); list.at(-1).rows.push(row); });
  return list;
}

describe('Bird Lab towhees and sparrows double-scratch', () => {
  it.each([['summer', 57], ['autumn', 17391]])('rake the litter, peck, and hop on (%s, seed %i)', (season, seed) => {
    const { rows, flecks } = watch(season, seed, 240);
    for (const id of SCRATCHERS) {
      const list = runs(rows[id]);
      const scratches = list.filter((run) => run.label === LITTER && run.rows.at(-1) !== rows[id].at(-1));
      expect(scratches.length, id).toBeGreaterThanOrEqual(3);
      list.forEach((run, i) => {
        if (run.label !== LITTER || run.rows.at(-1) === rows[id].at(-1)) return;
        // Pecks follow, at the same spot.
        expect(list[i + 1].label, id).toBe(EAT);
        // Hops forward a few centimetres and comes back down where it started.
        const first = run.rows[0], ahead = run.rows.map((row) => (row.x - first.x) * Math.sin(first.yaw) + (row.z - first.z) * Math.cos(first.yaw));
        expect(Math.max(...ahead), id).toBeGreaterThan(.02);
        expect(Math.abs(ahead.at(-1)), id).toBeLessThan(.005);
        // Both feet rake back behind their resting place during the kick.
        expect(Math.min(...run.rows.map((row) => row.footZ)), id).toBeLessThan(first.footZ - .02);
      });
      expect(list.filter((run) => run.label === HOP).length, id).toBeGreaterThanOrEqual(1);
    }
    // Leaves fly up from the kicks, land on the ground and lie a moment, then go.
    const scratching = (frame) => SCRATCHERS.some((id) => rows[id][frame].label === LITTER);
    const shown = flecks.map((f, i) => [f, i]).filter(([f]) => f);
    expect(shown.length).toBeGreaterThan(30);
    shown.forEach(([f, i]) => {
      let since = 0; while (since < 66 && i - since >= 0 && !scratching(i - since)) since++;
      expect(since, 't ' + i / 30).toBeLessThan(66);
      expect(f.low > -.02).toBe(true);
      expect(f.snow).toBe(false);
    });
    expect(Math.max(...shown.map(([f]) => f.high))).toBeGreaterThan(.03);
    expect(Math.max(...shown.map(([f]) => f.shown))).toBeGreaterThanOrEqual(7);
    expect(shown.some(([f]) => f.shown > 2 && f.high < .02), 'all lying on the ground').toBe(true);
    // Every leaf is a muted brown: red over green over blue, never bright.
    const tones = shown[0][0].tones;
    for (let k = 0; k < tones.length; k += 3) expect(tones[k] > tones[k + 1] && tones[k + 1] > tones[k + 2] && tones[k] < .2, 'leaf ' + k / 3).toBe(true);
    // Nobody else does it.
    for (const [id, list] of Object.entries(rows)) if (!SCRATCHERS.includes(id))
      expect(list.some((row) => [LITTER, SNOW, EAT, HOP].includes(row.label)), id).toBe(false);
  }, 180000);

  it('scratches in the snow in winter, except the junco following the flock', () => {
    const { rows, flecks } = watch('winter', 57, 200);
    expect(runs(rows.whiteThroatedSparrow).filter((run) => run.label === SNOW).length).toBeGreaterThanOrEqual(3);
    expect(rows.whiteThroatedSparrow.some((row) => row.label === LITTER)).toBe(false);
    expect(rows.darkEyedJunco.some((row) => [SNOW, LITTER, EAT, HOP].includes(row.label))).toBe(false);
    // Snow flies, with a few buried leaves.
    expect(flecks.filter(Boolean).some((f) => f.snow && f.shown >= 3)).toBe(true);
    expect(flecks.some(Boolean)).toBe(true);
  }, 180000);

  it('does not scratch in the feeding study', () => {
    const SOURCES = [{ id: 'feeder', kind: 'seed', label: 'Feeder', place: 'the feeder', eat: 'Eating seeds at the feeder', x: -1.5, z: 1.2, radius: .8, regrow: .03 }];
    const { rows, flecks } = watch('summer', 57, 150, { setup: (w) => w.setFeedingStudy(SOURCES) });
    for (const id of SCRATCHERS) expect(rows[id].some((row) => [LITTER, SNOW, EAT, HOP].includes(row.label)), id).toBe(false);
    expect(flecks.some(Boolean)).toBe(false);
  }, 120000);

  it('logs the scratching and pecking as foraging and the hop as moving', () => {
    const source = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    const entries = [...source.matchAll(/\{ id: '([a-z]+)',[^\n]*?match: \/(.+?)\/ \}/g)].map((m) => [m[1], new RegExp(m[2])]);
    const category = (label) => entries.find(([, re]) => re.test(label))[0];
    for (const label of [LITTER, SNOW, EAT]) expect(category(label), label).toBe('foraging');
    expect(category(HOP)).toBe('moving');
  });
});
