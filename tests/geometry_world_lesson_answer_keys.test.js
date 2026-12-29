// Geometry World guided lessons: every answer key must match the world the student
// actually measures.
//
// THE BUG (2026-09-23 audit): keys were written from the authored intent, not from the
// fills. The volumeExplorer pool's inside is 3 by 2 by 2, but the key said a 3 by 3
// floor (9) and 18 blocks, and marked the true floor area (6) WRONG. The fluency maze
// keyed 24 and "5 x 2 x 3 = 30" for fills of 18 and 18 (both shrunk to fit a 3-wide
// corridor), with 18 offered as a wrong answer. fractionVolume keyed "halfway between
// 2 and 4" as 2.5 and marked 3 wrong.
//
// The world here is rebuilt with the loader's own rules (engine.loadLesson/fillBlocks):
// fills are INCLUSIVE, the first fill owns a cell, the ground fill comes first, a flat
// fill at ground.y is the ground layer, and Measure (M) floods face-connected cells of
// ONE layer regardless of material. Keys are read from the ROTATED production presets
// (window.StemLab.geometryWorldWorksheets.presets()), which are what the app grades.
//
// PAIRS below is the pairing table: each question step (lesson/NPC#step, steps
// flattened main-then-followUp) maps to a derivation from the world, or, for a
// hypothetical the NPC states in words, from the numbers the text gives. CONCEPTUAL lists
// steps with no numeric answer. Every step of every lesson must be in exactly one list,
// so a new or renamed question fails here until someone pairs it.

import {afterAll, beforeAll, describe, expect, it, vi} from 'vitest';
import {readFileSync} from 'node:fs';

const source = readFileSync('stem_lab/stem_tool_geometryworld.js', 'utf8');
const originalLab = window.StemLab;
let lessons;
beforeAll(() => {
  window.StemLab = {registerTool: vi.fn()};
  new Function(source)();
  lessons = window.StemLab.geometryWorldWorksheets.presets();
}, 120000); // Parsing the 1.1 MB tool passes 10 s on a loaded machine.
afterAll(() => { window.StemLab = originalLab; });

// ── World model (mirrors loadLesson + fillBlocks + measureStructure) ──
const key = (x, y, z) => x + ',' + y + ',' + z;
const DIRS = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const worldCache = new Map();
function world(lesson) {
  if (worldCache.has(lesson)) return worldCache.get(lesson);
  const cells = new Map(), g = lesson.ground;
  if (g) for (let x = g.xMin; x <= g.xMax; x++) for (let z = g.zMin; z <= g.zMax; z++) cells.set(key(x, g.y, z), {x, y: g.y, z, type: g.type || 'grass', layer: 'ground'});
  for (const s of lesson.structures || []) {
    if (s.type !== 'fill') continue;
    const layer = g && s.y1 === g.y && s.y1 === s.y2 ? 'ground' : 'lesson';
    for (let x = Math.min(s.x1, s.x2); x <= Math.max(s.x1, s.x2); x++)
      for (let y = Math.min(s.y1, s.y2); y <= Math.max(s.y1, s.y2); y++)
        for (let z = Math.min(s.z1, s.z2); z <= Math.max(s.z1, s.z2); z++) {
          const k = key(x, y, z);
          if (!cells.has(k)) cells.set(k, {x, y, z, type: s.block, layer});
        }
  }
  worldCache.set(lesson, cells);
  return cells;
}
// What Measure reports when aimed at `seed`; sameMaterial restricts the flood to one
// block type (used where M would merge a structure with the walls it touches).
function flood(lesson, seed, sameMaterial) {
  const cells = world(lesson), start = cells.get(key(...seed));
  if (!start || start.layer !== 'lesson') throw Error('No lesson block at ' + seed + ' in ' + lesson.title);
  const seen = new Set([key(...seed)]), todo = [start], out = [];
  while (todo.length) {
    const c = todo.pop(); out.push(c);
    for (const d of DIRS) {
      const k = key(c.x + d[0], c.y + d[1], c.z + d[2]), n = cells.get(k);
      if (n && !seen.has(k) && n.layer === start.layer && (!sameMaterial || n.type === start.type)) { seen.add(k); todo.push(n); }
    }
  }
  return model(out);
}
// Squares in the view that keeps axes a and b: the shadow cast along the third axis.
function seen(m, a, b) { return new Set(m.cells.map(c => c[a] + ',' + c[b])).size; }
function model(cs) {
  const lo = a => Math.min(...cs.map(c => c[a])), hi = a => Math.max(...cs.map(c => c[a]));
  const mats = {}; cs.forEach(c => { mats[c.type] = (mats[c.type] || 0) + 1; });
  const m = {cells: cs, count: cs.length, L: hi('x') - lo('x') + 1, W: hi('z') - lo('z') + 1, H: hi('y') - lo('y') + 1, mats,
    min: {x: lo('x'), y: lo('y'), z: lo('z')}, max: {x: hi('x'), y: hi('y'), z: hi('z')}};
  m.bbox = m.L * m.W * m.H;
  m.longest = Math.max(m.L, m.W, m.H);
  m.layer = y => cs.filter(c => c.y === y).length;
  return m;
}
// Empty cells enclosed by a model's bounding box (a pool, room or reservoir inside).
function hollow(lesson, m) {
  const cells = world(lesson), out = [];
  for (let x = m.min.x; x <= m.max.x; x++) for (let y = m.min.y; y <= m.max.y; y++) for (let z = m.min.z; z <= m.max.z; z++)
    if (!cells.has(key(x, y, z))) out.push({x, y, z});
  return out.length ? model(out) : {count: 0};
}
function exposedFaces(cs) {
  const set = new Set(cs.map(c => key(c.x, c.y, c.z)));
  let n = 0; for (const c of cs) for (const d of DIRS) if (!set.has(key(c.x + d[0], c.y + d[1], c.z + d[2]))) n++;
  return n;
}
function box(L, W, H) { const out = []; for (let x = 0; x < L; x++) for (let y = 0; y < H; y++) for (let z = 0; z < W; z++) out.push({x, y, z}); return out; }

// ── Choice parsing ──
const FRAC = {'½': 0.5, '¼': 0.25, '¾': 0.75};
function num(text) {
  const m = String(text).match(/(\d+(?:\.\d+)?)([½¼¾])?|([½¼¾])/);
  if (!m) return null;
  if (m[3]) return FRAC[m[3]];
  return Number(m[1]) + (m[2] ? FRAC[m[2]] : 0);
}
const unitOf = text => /cubic/i.test(text) ? 'cubic' : /square/i.test(text) ? 'square' : null;
const pick = words => text => { const t = String(text).toLowerCase(); const w = words.find(x => t.includes(x)); return w === undefined ? null : w; };
const withBy = words => text => { const w = pick(words)(text); return w && w + (num(text) === null ? '' : ':' + num(text)); };

// ── The pairing table ──
// [lesson, 'NPC name#step', derive(lesson, stepQuestion) -> value, unit?, parse?]
// unit is the unit the true value is in: a distractor with the same number but a
// DIFFERENT unit (6 square units for a 6 cubic unit volume) is a legitimate units
// misconception; the same number in the same unit (or no unit) is a second right answer.
// Does a shape land on itself when these directions are reversed?
const flips = (m, ...axes) => { const has = new Set(m.cells.map(c => key(c.x, c.y, c.z))); return m.cells.every(c => { const p = {x: c.x, y: c.y, z: c.z}; axes.forEach(a => { p[a] = m.min[a] + m.max[a] - c[a]; }); return has.has(key(p.x, p.y, p.z)); }); };
const snowLine = l => l.structures.find(s => s.block === 'snow').x1;
const pair = p => '(' + p.map(n => String(n).replace('-', '−')).join(', ') + ')';
const onGrid = (l, block) => { const [ox, oz] = l.pointGrid.origin; return l.structures.filter(s => s.block === block && s.y1 === 1 && Math.abs(s.x1 - ox) <= 8 && Math.abs(s.z1 - oz) <= 8).map(s => [s.x1 - ox, oz - s.z1]); };
const spread = (l, i) => { const n = onGrid(l, 'copper').map(p => p[i]); return Math.max(...n) - Math.min(...n); };
const point = (l, block) => onGrid(l, block).map(pair).join(' and ');
const way = (l, at) => { const p = typeof at === 'string' ? onGrid(l, at)[0] : at; return Math.abs(p[0]) + (p[0] < 0 ? ' west' : ' east') + ', then ' + Math.abs(p[1]) + (p[1] < 0 ? ' south' : ' north'); };
const PAIRS = [
  // volumeExplorer: blue prism (10,1,2), pool walls (2,1,12), L-block (16,1,10)
  ['volumeExplorer', 'Quiz Master#0', l => flood(l, [10,1,2]).L],
  ['volumeExplorer', 'Quiz Master#1', l => flood(l, [10,1,2]).W],
  ['volumeExplorer', 'Quiz Master#2', l => flood(l, [10,1,2]).H],
  ['volumeExplorer', 'Quiz Master#3', l => flood(l, [10,1,2]).count, 'cubic'],
  ['volumeExplorer', 'Builder Bot#0', l => { const h = hollow(l, flood(l, [2,1,12])); return h.layer(h.min.y); }, 'square'],
  ['volumeExplorer', 'Builder Bot#1', l => hollow(l, flood(l, [2,1,12])).count],
  ['volumeExplorer', 'L-Block Sage#0', l => flood(l, [16,1,10]).mats.gold, 'cubic'],
  ['volumeExplorer', 'L-Block Sage#1', l => flood(l, [16,1,10]).mats.diamond, 'cubic'],
  ['volumeExplorer', 'L-Block Sage#2', l => flood(l, [16,1,10]).count, 'cubic'],
  // areaSurface: blue (2,1,2), gold (12,1,2), striped (2,1,10)
  ['areaSurface', 'Flat Prism Quiz#0', l => { const m = flood(l, [2,1,2]); return m.L * m.W; }, 'square'],
  ['areaSurface', 'Flat Prism Quiz#1', l => flood(l, [2,1,2]).H],
  ['areaSurface', 'Flat Prism Quiz#2', l => flood(l, [2,1,2]).count, 'cubic'],
  ['areaSurface', 'Tall Prism Quiz#0', l => flood(l, [12,1,2]).count, 'cubic'],
  ['areaSurface', 'Tall Prism Quiz#1', l => { const b = flood(l, [2,1,2]).count, g = flood(l, [12,1,2]).count; return b === g ? 'same' : g > b ? 'gold is bigger' : 'blue is bigger'; }, null, pick(['same', 'gold is bigger', 'blue is bigger'])],
  ['areaSurface', 'Layer Counter#0', l => { const m = flood(l, [2,1,10]); return m.L * m.W; }, 'square'],
  ['areaSurface', 'Layer Counter#1', l => flood(l, [2,1,10]).H],
  ['areaSurface', 'Layer Counter#2', l => flood(l, [2,1,10]).count, 'cubic'],
  // buildChallenge: example room (14,1,14); Volume Coach is a stated 8 by 6 by 4 room
  ['buildChallenge', 'Room Inspector#0', l => hollow(l, flood(l, [14,1,14])).L],
  ['buildChallenge', 'Room Inspector#1', l => hollow(l, flood(l, [14,1,14])).count, 'cubic'],
  ['buildChallenge', 'Volume Coach#0', () => 8 - 2],
  ['buildChallenge', 'Volume Coach#1', () => 6 - 2],
  ['buildChallenge', 'Volume Coach#2', () => (8 - 2) * (6 - 2) * 4, 'cubic'],
  // realWorld: container (2,1,2) holds its 2x2x2 boxes; crate (12,1,2) holds sand
  ['realWorld', 'Packing Expert#0', l => { const m = flood(l, [2,1,2]); return m.bbox - m.mats.wood; }, 'cubic'],
  ['realWorld', 'Packing Expert#1', l => { const m = flood(l, [2,1,2]); return (m.mats.gold + m.mats.diamond) / 8; }],
  ['realWorld', 'Packing Expert#2', l => { const m = flood(l, [2,1,2]); return m.bbox - m.mats.wood - m.mats.gold - m.mats.diamond; }, 'cubic'],
  ['realWorld', 'Inventory Checker#0', l => { const m = flood(l, [12,1,2]); return m.bbox - m.mats.wood; }, 'cubic'],
  ['realWorld', 'Inventory Checker#1', l => { const m = flood(l, [12,1,2]); return m.bbox - m.mats.wood - m.mats.sand; }, 'cubic'],
  // compositeVolume: T (2,1,2), pyramid (14,1,2)
  ['compositeVolume', 'T-Shape Quiz#0', l => flood(l, [2,1,2]).mats.diamond, 'cubic'],
  ['compositeVolume', 'T-Shape Quiz#1', l => flood(l, [2,1,2]).mats.gold, 'cubic'],
  ['compositeVolume', 'T-Shape Quiz#2', l => flood(l, [2,1,2]).count, 'cubic'],
  ['compositeVolume', 'Pyramid Guide#0', l => flood(l, [14,1,2]).layer(1), 'cubic'],
  ['compositeVolume', 'Pyramid Guide#1', l => flood(l, [14,1,2]).layer(2), 'cubic'],
  ['compositeVolume', 'Pyramid Guide#2', l => flood(l, [14,1,2]).layer(3), 'cubic'],
  ['compositeVolume', 'Pyramid Guide#3', l => flood(l, [14,1,2]).count, 'cubic'],
  // fractionVolume: blue (2,1,2), gold (10,1,2), glass container (2,1,10), towers (14,1,10) and (18,1,10).
  // "Halfway": between the two heights the question names, else between the blue and gold heights.
  ['fractionVolume', 'Between Quiz#0', (l, q) => { const m = q.text.match(/halfway between (\d+(?:\.\d+)?) and (\d+(?:\.\d+)?)/i); return m ? (Number(m[1]) + Number(m[2])) / 2 : (flood(l, [2,1,2]).H + flood(l, [10,1,2]).H) / 2; }],
  ['fractionVolume', 'Between Quiz#1', l => { const m = flood(l, [2,1,2]); return m.L * m.W * 2.5; }, 'cubic'],
  ['fractionVolume', 'Container Challenge#0', l => flood(l, [2,1,10]).mats.sand, 'cubic'],
  ['fractionVolume', 'Container Challenge#1', l => { const m = flood(l, [2,1,10]); return m.bbox - m.mats.glass - m.mats.sand; }, 'cubic'],
  ['fractionVolume', 'Height Detective#0', l => flood(l, [14,1,10]).count, 'cubic'],
  ['fractionVolume', 'Height Detective#1', l => flood(l, [18,1,10]).count, 'cubic'],
  ['fractionVolume', 'Height Detective#2', l => Math.round(flood(l, [18,1,10]).count / flood(l, [14,1,10]).count * 100) / 100],
  // volumeEstimation: small (6,1,2), medium (12,1,2), large (20,1,2), tower (4,1,10), slab (10,1,10)
  ['volumeEstimation', 'Small Quiz#0', l => flood(l, [6,1,2]).L],
  ['volumeEstimation', 'Small Quiz#1', l => { const m = flood(l, [6,1,2]); return m.W + ',' + m.H; }, null, t => { const m = String(t).match(/(\d+) wide, (\d+) tall/); return m && m[1] + ',' + m[2]; }],
  ['volumeEstimation', 'Small Quiz#2', l => flood(l, [6,1,2]).count, 'cubic'],
  ['volumeEstimation', 'Medium Quiz#0', l => flood(l, [12,1,2]).longest],
  ['volumeEstimation', 'Medium Quiz#1', l => flood(l, [12,1,2]).count, 'cubic'],
  ['volumeEstimation', 'Large Quiz#0', l => flood(l, [20,1,2]).longest],
  ['volumeEstimation', 'Large Quiz#1', l => flood(l, [20,1,2]).count, 'cubic'],
  ['volumeEstimation', 'Shape Illusion#0', l => flood(l, [4,1,10]).count, 'cubic'],
  ['volumeEstimation', 'Shape Illusion#1', l => flood(l, [10,1,10]).count, 'cubic'],
  ['volumeEstimation', 'Shape Illusion#2', l => { const t = flood(l, [4,1,10]).count, s = flood(l, [10,1,10]).count; return t === s ? 'same' : s > t ? 'slab' : 'tower'; }, null, pick(['slab', 'tower', 'same'])],
  // fractionBuilder: the 2x2x2 cube (12,1,2); the rest is stated half/quarter arithmetic
  ['fractionBuilder', 'Half Quiz#0', () => 0.5, 'cubic'],
  ['fractionBuilder', 'Half Quiz#1', () => 2 * 0.5, 'cubic'],
  ['fractionBuilder', 'Half Quiz#2', () => 6 * 0.5, 'cubic'],
  ['fractionBuilder', 'Whole Quiz#0', l => flood(l, [12,1,2]).count - 4],
  ['fractionBuilder', 'Whole Quiz#1', l => (flood(l, [12,1,2]).count - 4) + 4 * 0.5, 'cubic'],
  ['fractionBuilder', 'Challenge Master#0', () => 0.5 / 0.25],
  ['fractionBuilder', 'Challenge Master#1', () => 1 / 0.25],
  ['fractionBuilder', 'Pizza Professor#0', () => 3, 'cubic'],
  ['fractionBuilder', 'Pizza Professor#1', () => 3 + 2 * 0.25],
  // base10Blocks: unit (2,1,2), rod (8,1,2), flat (2,1,8), 234 = flats (16,1,8) + rods (16,1,19) + units (16,1,23)
  ['base10Blocks', 'Ones Expert#0', l => flood(l, [2,1,2]).count],
  ['base10Blocks', 'Ones Expert#1', () => 7],
  ['base10Blocks', 'Tens Teacher#0', l => flood(l, [8,1,2]).count],
  ['base10Blocks', 'Tens Teacher#1', l => 5 * flood(l, [8,1,2]).count],
  ['base10Blocks', 'Tens Teacher#2', l => 5 * flood(l, [8,1,2]).count],
  ['base10Blocks', 'Hundreds Hero#0', l => flood(l, [2,1,8]).count],
  ['base10Blocks', 'Hundreds Hero#1', l => { const m = flood(l, [2,1,8]); return m.L * m.W; }],
  ['base10Blocks', 'Number Builder#0', l => flood(l, [16,1,8]).count + flood(l, [16,1,19]).count + flood(l, [16,1,23]).count],
  ['base10Blocks', 'Number Builder#1', l => flood(l, [16,1,19]).count],
  ['base10Blocks', 'Number Builder#2', l => flood(l, [16,1,8]).count + flood(l, [16,1,19]).count + flood(l, [16,1,23]).count],
  ['base10Blocks', 'Build Challenge#0', () => 50, null, t => { const m = String(t).match(/\((\d+)\)/); return m && Number(m[1]); }],
  ['base10Blocks', 'Build Challenge#1', () => 100 + 50 + 6],
  // fluencyMaze: every prism stands clear of the walls, so Measure (M) reports it alone
  // (copper (8,1,4), marble (8,1,17), emerald (8,1,31)).
  ['fluencyMaze', 'Junction 1#0', l => flood(l, [8,1,4]).count],
  ['fluencyMaze', 'Junction 1#1', l => flood(l, [8,1,4]).count],
  ['fluencyMaze', 'Junction 2#0', l => flood(l, [8,1,17]).count, 'cubic'],
  ['fluencyMaze', 'Junction 3#0', l => flood(l, [8,1,31]).count],
  ['fluencyMaze', 'Junction 3#1', l => flood(l, [8,1,31]).count],
  // blueprintYard: copper steps (8,1,7), green (16,1,6), purple (21,1,6), white U (8,1,18).
  // The gold plates stand north, so left is +x, near is -z, and right is the west side.
  ['blueprintYard', 'Front Finder#0', l => seen(flood(l, [8,1,7]), 'x', 'y'), 'square'],
  ['blueprintYard', 'Front Finder#1', l => seen(flood(l, [8,1,7]), 'x', 'z'), 'square'],
  ['blueprintYard', 'Front Finder#2', l => seen(flood(l, [8,1,7]), 'z', 'y'), 'square'],
  ['blueprintYard', 'View Detective#0', l => { const g = flood(l, [16,1,6]), p = flood(l, [21,1,6]); return [['front', 'x', 'y'], ['right', 'z', 'y'], ['top', 'x', 'z']].filter(v => seen(g, v[1], v[2]) !== seen(p, v[1], v[2])).map(v => v[0]).join(); }, null, t => (String(t).match(/(front|right|top) view/) || [])[1]],
  ['blueprintYard', 'View Detective#1', l => flood(l, [21,1,6]).count],
  ['blueprintYard', 'Paint Planner#0', l => exposedFaces(flood(l, [8,1,7]).cells)],
  ['blueprintYard', 'Paint Planner#1', l => { const u = flood(l, [8,1,18]); return exposedFaces(u.cells) - 2 * (seen(u, 'x', 'y') + seen(u, 'z', 'y') + seen(u, 'x', 'z')); }],
  ['blueprintYard', 'Plan Keeper#0', l => { const h = l.blueprint.heights, top = Math.max(...h.flat()), r = h.findIndex(row => row.includes(top)); return (r === 0 ? 'Back' : 'Front') + ' ' + (h[r].indexOf(top) === 0 ? 'left' : 'right'); }, null, String],
  ['blueprintYard', 'Plan Keeper#1', l => l.blueprint.heights.flat().reduce((a, b) => a + b, 0)],
  // sliceBakery: loaf (4,1,5), cake (14,1,5), straight tower (6,1,16), leaning tower (4,1,16),
  // cheese (14,1,15). Front to back runs along z, so one front slice is the cubes at one z.
  ['sliceBakery', 'Loaf Slicer#0', l => flood(l, [4,1,5]).cells.filter(c => c.z === 5).length, 'square'],
  ['sliceBakery', 'Loaf Slicer#1', l => flood(l, [4,1,5]).count, 'cubic'],
  ['sliceBakery', 'Loaf Slicer#2', l => flood(l, [4,1,5]).cells.filter(c => c.z === 5).length * 8, 'cubic'],
  ['sliceBakery', 'Cake Cutter#0', l => [3, 2, 1].map(y => flood(l, [14,1,5]).cells.filter(c => c.y === y).length).join(', then '), null, String],
  ['sliceBakery', 'Cake Cutter#1', l => flood(l, [14,1,5]).count, 'cubic'],
  ['sliceBakery', 'Cheese Inspector#1', l => flood(l, [14,1,15]).count],
  ['sliceBakery', 'Order Desk#0', l => l.slicePlan.areas.reduce((a, b) => a + b, 0)],
  // mirrorMeadow: butterfly (3,5,24), letters A (20,5,24) F (24,5,24) H (28,5,24) S (32,5,24),
  // duck (-3,3,12) beside the snow line, whole gem (21,1,11), chipped gem (28,1,11). All face south.
  ['mirrorMeadow', 'Sign Painter#0', l => ['A', 'F', 'H', 'S'].filter((_, i) => { const m = flood(l, [20 + 4 * i, 5, 24]); return flips(m, 'x') && flips(m, 'y'); }).join(), null, String],
  ['mirrorMeadow', 'Sign Painter#1', l => ['A', 'F', 'H', 'S'].filter((_, i) => { const m = flood(l, [20 + 4 * i, 5, 24]); return !flips(m, 'x') && !flips(m, 'y') && flips(m, 'x', 'y'); }).join(), null, String],
  ['mirrorMeadow', 'Duck Watcher#0', l => snowLine(l) - flood(l, [-3,3,12]).max.x - 1],
  ['mirrorMeadow', 'Duck Watcher#1', l => 2 * (snowLine(l) - flood(l, [-3,3,12]).max.x) - 1],
  ['mirrorMeadow', 'Gem Cutter#0', l => ['x', 'y', 'z'].filter(a => flips(flood(l, [21,1,11]), a)).length],
  ['mirrorMeadow', 'Gem Cutter#1', l => ['x', 'y', 'z'].filter(a => flips(flood(l, [28,1,11]), a)).length],
  ['mirrorMeadow', 'Moth Mender#0', l => 2 * flood(l, [13,4,2]).count],
  // stargazerHill: corners (2,2,28) purple, (2,4,24) green, (2,1,20) blue; twins (30,5,18), (30,1,21);
  // fan (2,1,9); tent (30,1,5), (30,1,13), (30,5,9); the unfinished picture (14,2,0).
  ['stargazerHill', 'Corner Spotter#0', l => ['The purple star on the left', 'The green star in the middle', 'The blue star on the right'].filter((_, i) => turn(l, [[2,2,28], [2,4,24], [2,1,20]][i]) === 90).join(), null, String],
  ['stargazerHill', 'Corner Spotter#1', l => { const d = turn(l, [2,2,28]); return d < 90 ? 'It is smaller, so it is acute' : d > 90 ? 'It is bigger, so it is obtuse' : 'It is exactly a right angle'; }, null, String],
  ['stargazerHill', 'Twin Keeper#0', l => { const d = turn(l, [30,5,18]) - turn(l, [30,1,21]); return d > 0 ? 'The green star with the short arms' : d < 0 ? 'The blue star with the long arms' : 'Neither, both angles are the same size'; }, null, String],
  ['stargazerHill', 'Twin Keeper#2', l => 90 / turn(l, [30,5,18])],
  ['stargazerHill', 'Fan Maker#0', l => turn(l, [2,1,9], [2,1,5], [2,1,13])],
  ['stargazerHill', 'Fan Maker#1', l => turn(l, [2,1,9], [2,4,6], [2,6,9])],
  ['stargazerHill', 'Fan Maker#2', l => turn(l, [2,1,9], [2,4,6], [2,1,13])],
  ['stargazerHill', 'Tent Watcher#0', l => turn(l, [30,5,9])],
  ['stargazerHill', 'Tent Watcher#1', l => turn(l, [30,1,5]) + turn(l, [30,1,13]) + turn(l, [30,5,9])],
  ['stargazerHill', 'Tent Watcher#2', () => 180 - 60 - 70],
  ['stargazerHill', 'Star Builder#0', (l, q) => { const a = l.starMap.lines.find(n => n.slice(0, 3).join() === '14,2,0'), arm = [a[3] - a[0], a[4] - a[1]]; if (q.text.indexOf(arm[0] + ' right and ' + arm[1] + ' up') < 0) return null; return q.choices.filter(c => { const m = c.match(/^(\d) (left|right) and (\d) up$/); return arm[0] * (m[2] === 'left' ? -m[1] : +m[1]) + arm[1] * m[3] === 0; }).join(); }, null, String],
  ['stargazerHill', 'Star Builder#1', () => 360 / 90],
  ['stargazerHill', 'Star Builder#2', () => 360],
  // kiteHill: beds and lawn are painted on the ground; ropes run from ring to ring.
  ['kiteHill', 'Bed Planner#0', l => { const a = plot(l, 'gold'), b = plot(l, 'amethyst'); return a.L + a.W !== b.L + b.W ? null : a.L * a.W > b.L * b.W ? 'The square yellow bed' : 'The long purple bed'; }, null, String],
  ['kiteHill', 'Bed Planner#1', l => { const a = plot(l, 'gold'); return 2 * (a.L + a.W); }],
  ['kiteHill', 'Bed Planner#2', () => 5 * 3],
  ['kiteHill', 'Path Walker#0', l => { const a = plot(l, 'leaves'); return a.L + a.W - reach(l.rulerMarks[5], l.rulerMarks[6]); }],
  ['kiteHill', 'Path Walker#1', l => reach(l.rulerMarks[5], l.rulerMarks[6])],
  ['kiteHill', 'Path Walker#2', () => Math.hypot(3, 4)],
  ['kiteHill', 'Garden Cutter#0', l => { const a = plot(l, 'copper'); return a.L * a.W / 2; }],
  ['kiteHill', 'Garden Cutter#1', () => 5 * 8 / 2],
  ['kiteHill', 'Rope Cutter#0', l => reach(l.ropes.ropes[1].from, l.ropes.ropes[1].to)],
  ['kiteHill', 'Rope Cutter#2', (l, q) => q.choices.filter(c => c.split(' + ').reduce((s, t) => s + t.split(' × ').reduce((p, n) => p * n, 1), 0) === 17 * 17).join(), null, String],
  ['kiteHill', 'Kite Flyer#0', l => { const s = l.rulerSpots[1]; return Math.sqrt(s.length ** 2 - (s.from[1] - s.ground) ** 2); }],
  ['kiteHill', 'Kite Flyer#2', () => Math.sqrt(5 * 5 - 3 * 3)],
  // treasureCove: the origin is ground square (12, 12), x runs east and y north. Things on the
  // grid are found by their block; the copper posts are three corners of a rectangle.
  ['treasureCove', 'Lookout#0', l => point(l, 'brick'), null, String],
  ['treasureCove', 'Lookout#1', l => way(l, 'emerald'), null, String],
  ['treasureCove', 'Lookout#2', l => point(l, 'marble'), null, String],
  ['treasureCove', 'Treasure Hunter#0', l => way(l, l.pointGrid.finds[0].at), null, String],
  ['treasureCove', 'Reef Diver#0', l => way(l, l.pointGrid.finds[1].at), null, String],
  ['treasureCove', 'Reef Diver#1', l => point(l, 'obsidian'), null, String],
  ['treasureCove', 'Reef Diver#2', l => pair([-l.pointGrid.finds[1].at[0], l.pointGrid.finds[1].at[1]]), null, String],
  ['treasureCove', 'Rope Maker#0', l => spread(l, 0)],
  ['treasureCove', 'Rope Maker#1', l => spread(l, 1)],
  ['treasureCove', 'Fence Builder#1', l => 2 * (spread(l, 0) + spread(l, 1))],
  // geometryHarbor: cargo (-15,1,14), gold garden (-15,1,-9), cyan garden (-15,1,2),
  // reservoir walls (7,1,-8), cyan capacity model (7,1,3), gold (10,1,7), arch (29,1,-17)
  ['geometryHarbor', '1. Sora - Arrival Quay#0', l => flood(l, [-15,1,14]).count],
  ['geometryHarbor', '1. Sora - Arrival Quay#1', l => flood(l, [-15,1,14]).count, 'cubic'],
  ['geometryHarbor', '1. Sora - Arrival Quay#2', l => flood(l, [-15,1,14]).count, 'cubic'],
  ['geometryHarbor', '2. Ada - Garden Area#0', l => { const m = flood(l, [-15,1,-9]); return m.L * m.W; }, 'square'],
  ['geometryHarbor', '2. Ada - Garden Area#1', l => { const m = flood(l, [-15,1,-9]); return m.L * m.W; }],
  ['geometryHarbor', '3. Rowan - Garden Design#0', l => { const m = flood(l, [-15,1,2]); return m.L * m.W; }, 'square'],
  ['geometryHarbor', '3. Rowan - Garden Design#1', l => { const m = flood(l, [-15,1,2]); return 2 * (m.L + m.W); }],
  ['geometryHarbor', '3. Rowan - Garden Design#2', l => { const g = flood(l, [-15,1,-9]), c = flood(l, [-15,1,2]), pg = 2 * (g.L + g.W), pc = 2 * (c.L + c.W); return pg === pc ? 'same' : (pg < pc ? 'gold' : 'cyan') + ':' + Math.abs(pg - pc); }, null, withBy(['gold', 'cyan', 'same'])],
  ['geometryHarbor', '3. Rowan - Garden Design#3', () => 2 * (12 + 2)],
  ['geometryHarbor', '4. Nia - Reservoir Works#0', l => { const h = hollow(l, flood(l, [7,1,-8])); return h.layer(h.min.y); }],
  ['geometryHarbor', '4. Nia - Reservoir Works#1', l => hollow(l, flood(l, [7,1,-8])).count, 'cubic'],
  ['geometryHarbor', '4. Nia - Reservoir Works#2', l => { const h = hollow(l, flood(l, [7,1,-8])); return h.layer(h.max.y); }],
  ['geometryHarbor', '5. Ivo - Equal Capacity#0', l => flood(l, [7,1,3]).count, 'cubic'],
  ['geometryHarbor', '5. Ivo - Equal Capacity#1', l => flood(l, [10,1,7]).count, 'cubic'],
  ['geometryHarbor', '5. Ivo - Equal Capacity#2', l => { const c = flood(l, [7,1,3]), g = flood(l, [10,1,7]); return c.L * c.W === g.L * g.W && c.H === g.H ? c.L * c.W + ',' + c.H : 'differ'; }, null, t => { const m = String(t).match(/base area of (\d+) and (\d+) layers/); return m && m[1] + ',' + m[2]; }],
  ['geometryHarbor', '6. Mira - Makers Pavilion#0', () => 3 * 4 * 2],
  ['geometryHarbor', '6. Mira - Makers Pavilion#1', () => 3 * 4 * 2, null, t => { const m = String(t).match(/^(\d+) by (\d+) by (\d+)$/); return m && (m[1] <= 6 && m[2] <= 6 ? m[1] * m[2] * m[3] : null); }],
  ['geometryHarbor', '7. Tess - Arcade Patterns#0', l => 3 * flood(l, [29,1,-17]).count],
  ['geometryHarbor', '7. Tess - Arcade Patterns#1', l => 3 * flood(l, [29,1,-17]).L + 2],
  ['geometryHarbor', '8. Eli - Community Studio#0', () => 6 * 4 + 6 * 2, 'cubic'],
  ['geometryHarbor', '8. Eli - Community Studio#1', () => exposedFaces(box(6, 3, 2)), 'square'],
  ['geometryHarbor', '8. Eli - Community Studio#2', () => { const stepped = box(6, 4, 1).concat(box(6, 2, 1).map(c => ({...c, y: 1}))), s = exposedFaces(stepped), p = exposedFaces(box(6, 3, 2)); return s === p ? 'equal' : (p < s ? 'prism' : 'stepped model') + ':' + Math.abs(s - p); }, null, withBy(['prism', 'stepped model', 'equal'])],
  // scaleUp: prism A (2,1,2), B = A doubled (2,1,8), C = A tripled (2,1,16); cubes of
  // edge 1 (16,1,2) and 2 (18,1,2). Pattern Pro#2 is a stated 5-unit box, doubled.
  ['scaleUp', 'Scale Scout#0', l => flood(l, [2,1,8]).L],
  ['scaleUp', 'Scale Scout#1', l => flood(l, [2,1,8]).count / flood(l, [2,1,2]).count],
  ['scaleUp', 'Scale Scout#2', l => flood(l, [2,1,8]).count, 'cubic'],
  ['scaleUp', 'Surface Sage#0', l => exposedFaces(flood(l, [2,1,2]).cells), 'square'],
  ['scaleUp', 'Surface Sage#1', l => exposedFaces(flood(l, [2,1,8]).cells), 'square'],
  ['scaleUp', 'Surface Sage#2', l => exposedFaces(flood(l, [2,1,8]).cells) / exposedFaces(flood(l, [2,1,2]).cells)],
  ['scaleUp', 'Triple Tester#0', l => flood(l, [2,1,16]).count / flood(l, [2,1,2]).count],
  ['scaleUp', 'Triple Tester#1', l => flood(l, [2,1,16]).count, 'cubic'],
  ['scaleUp', 'Triple Tester#2', l => exposedFaces(flood(l, [2,1,16]).cells), 'square'],
  ['scaleUp', 'Pattern Pro#0', l => flood(l, [18,1,2]).count / flood(l, [16,1,2]).count],
  ['scaleUp', 'Pattern Pro#2', () => 5 * 2 * 2 * 2, 'cubic'],
];
// Steps with no numeric or world-derived answer (reasoning, self-checks with the
// verdict printed in the choice, or a question about fluency itself).
const CONCEPTUAL = [
  'realWorld/Packing Expert#3', 'realWorld/Design Challenge#0', 'realWorld/Design Challenge#1',
  'compositeVolume/U-Shape Sage#0', 'compositeVolume/U-Shape Sage#1', 'compositeVolume/Design Challenge#0',
  'fractionVolume/Between Quiz#2', 'fluencyMaze/Finish!#0',
  'geometryHarbor/2. Ada - Garden Area#2', 'geometryHarbor/6. Mira - Makers Pavilion#2',
  'scaleUp/Pattern Pro#1',
  'blueprintYard/View Detective#2', 'blueprintYard/Paint Planner#2',
  // Checked against the world in geometry_world_slices.test.js.
  'sliceBakery/Cake Cutter#2', 'sliceBakery/Tower Tester#0', 'sliceBakery/Tower Tester#1', 'sliceBakery/Tower Tester#2',
  'sliceBakery/Cheese Inspector#0', 'sliceBakery/Order Desk#1',
  'stargazerHill/Corner Spotter#2', 'stargazerHill/Twin Keeper#1',
  'kiteHill/Garden Cutter#2', 'kiteHill/Rope Cutter#1', 'kiteHill/Kite Flyer#1',
  'treasureCove/Treasure Hunter#1', 'treasureCove/Rope Maker#2', 'treasureCove/Fence Builder#0',
  // Checked against the world in geometry_world_mirror.test.js.
  'mirrorMeadow/Butterfly Watcher#0', 'mirrorMeadow/Butterfly Watcher#1', 'mirrorMeadow/Butterfly Watcher#2',
  'mirrorMeadow/Sign Painter#2', 'mirrorMeadow/Duck Watcher#2', 'mirrorMeadow/Gem Cutter#2', 'mirrorMeadow/Moth Mender#1',
];

// A field painted on the ground, and the straight way between two rings.
function plot(l, block) { const s = l.structures.filter(b => b.y1 === 0 && b.y2 === 0 && b.block === block); if (s.length !== 1) throw Error(block + ' is not one field'); return {L: s[0].x2 - s[0].x1 + 1, W: s[0].z2 - s[0].z1 + 1}; }
function reach(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
// The angle at a star, between two of the lines that are drawn from it.
function turn(l, corner, a, b) {
  const c = corner.join(), ends = l.starMap.lines.flatMap(n => { const p = n.slice(0, 3), q = n.slice(3, 6); return p.join() === c ? [q] : q.join() === c ? [p] : []; });
  const pick = a ? [a, b] : ends; if (pick.length !== 2 || !pick.every(p => ends.some(e => e.join() === p.join()))) return null;
  const [p, q] = pick.map(e => e.map((v, i) => v - corner[i])), dot = p.reduce((s, v, i) => s + v * q[i], 0), cross = Math.hypot(p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]);
  return +(Math.atan2(cross, dot) * 180 / Math.PI).toFixed(6);
}

function steps(lessonKey) {
  const out = [];
  for (const npc of lessons[lessonKey].npcs || []) {
    const flat = q => q ? [q, ...(q.followUp || []).flatMap(flat)] : [];
    flat(npc.question).forEach((q, i) => out.push([lessonKey + '/' + npc.name + '#' + i, q]));
  }
  return out;
}
function allSteps() { return Object.keys(lessons).flatMap(steps); }
const same = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-9 : a === b;

describe('Geometry World answer keys match the measured world', () => {
  it('classifies every question step of every lesson exactly once', () => {
    const ids = allSteps().map(([id]) => id);
    expect(new Set(ids).size, 'duplicate lesson/NPC#step ids').toBe(ids.length);
    const paired = PAIRS.map(p => p[0] + '/' + p[1]);
    const classified = paired.concat(CONCEPTUAL);
    expect(new Set(classified).size, 'an id is listed twice').toBe(classified.length);
    expect(ids.filter(id => !classified.includes(id)), 'unclassified steps: pair them or mark them conceptual').toEqual([]);
    expect(classified.filter(id => !ids.includes(id)), 'stale entries that match no step').toEqual([]);
    expect(PAIRS.length).toBeGreaterThanOrEqual(90);
  });

  it.each(PAIRS.map(p => [p[0] + '/' + p[1], ...p]))('%s: keyed choice equals the world value and no distractor does', (id, lessonKey, stepId, derive, unit, parse) => {
    const q = steps(lessonKey).find(([sid]) => sid === id)[1];
    const read = parse || num;
    const truth = derive(lessons[lessonKey], q);
    expect(truth === null || truth === undefined || Number.isNaN(truth), id + ' derivation failed').toBe(false);
    const keyed = q.choices[q.correct];
    expect(same(read(keyed), truth), id + ' keyed "' + keyed + '" but the world gives ' + truth).toBe(true);
    if (unit) expect([unit, null], id + ' keyed unit').toContain(unitOf(keyed));
    q.choices.forEach((choice, i) => {
      if (i === q.correct) return;
      const v = read(choice), u = unitOf(choice);
      const secondRightAnswer = same(v, truth) && (!unit || !u || u === unit);
      expect(secondRightAnswer, id + ' distractor "' + choice + '" is also the true value ' + truth).toBe(false);
    });
  });

  it('pins the three audited worlds to their real fills', () => {
    const v = lessons.volumeExplorer, pool = hollow(v, flood(v, [2,1,12]));
    expect([pool.L, pool.W, pool.H, pool.count]).toEqual([3, 2, 2, 12]);
    const maze = lessons.fluencyMaze;
    expect([12, 18, 24]).toEqual([[8,1,4], [8,1,17], [8,1,31]].map(s => flood(maze, s).count));
    const f = lessons.fractionVolume;
    expect([flood(f, [2,1,2]).H, flood(f, [10,1,2]).H]).toEqual([2, 4]);
  });

  it('stands every maze prism clear of the walls, so Measure reports that prism alone', () => {
    // The prisms used to touch the brick, and M reported the whole maze.
    const maze = lessons.fluencyMaze;
    for (const seed of [[8,1,4], [8,1,17], [8,1,31]]) {
      const m = flood(maze, seed);
      expect(m.count).toBe(flood(maze, seed, true).count);
      expect(m.count, 'a solid prism at ' + seed).toBe(m.L * m.W * m.H);
    }
  });

  it('keeps each NPC dialogue consistent with the dimensions it states', () => {
    // Dialogue lines that quote a structure's dimensions.
    const v = lessons.volumeExplorer, pool = hollow(v, flood(v, [2,1,12]));
    expect(v.npcs.find(n => n.name === 'Builder Bot').dialogue).toContain(pool.L + ' long, ' + pool.W + ' wide, ' + pool.H + ' tall');
    const b = lessons.buildChallenge, room = flood(b, [14,1,14]);
    for (const name of ['Architect', 'Room Inspector']) expect(b.npcs.find(n => n.name === name).dialogue, name).toContain(room.L + '×' + room.W + '×' + room.H);
    const m = lessons.fluencyMaze, j1 = flood(m, [8,1,4]), j3 = flood(m, [8,1,31]);
    expect(m.npcs.find(n => n.name === 'Junction 1').dialogue).toContain(j1.L + ' long, ' + j1.W + ' wide, ' + j1.H + ' tall');
    expect(m.npcs.find(n => n.name === 'Junction 3').dialogue).toContain(j3.H + ' tall');
  });
});
