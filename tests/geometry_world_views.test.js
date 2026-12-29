// Geometry World: front, right and top views (P), the Blueprint Yard lesson and its plan.
//
// The Views tool draws a solid of whole cubes from three sides. Everything it says is
// checked here against a separate count: each view against the shadow of the cubes, the
// surface-area sentence against exposed faces, and the lesson's plan against its own world.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, makeCtx, resetStemLab, loadTool } from './helpers/stem_widgets_smoke_harness.js';

const FILE = 'stem_lab/stem_tool_geometryworld.js', SOURCE = readFileSync(FILE, 'utf8'), ENGINE_KEY = '__geoWorldEngine';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let cfg, coach, lessons;
beforeAll(() => {
  resetStemLab();
  cfg = loadTool(FILE, 'geometryWorld');
  coach = window.StemLab.geometryWorldAnswerCoaching || Object.values(window.StemLab).find((v) => v && v.viewSheet && v.planMatchText && v.objectiveStatus);
  lessons = window.StemLab.geometryWorldWorksheets.presets();
}, 120000);

const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const shadow = (cells, a, b) => new Set(cells.map((c) => c[a] + ',' + c[b])).size;
const exposed = (cells) => { const set = new Set(cells.map((c) => [c.x, c.y, c.z].join())); return cells.reduce((n, c) => n + DIRS.filter((d) => !set.has([c.x + d[0], c.y + d[1], c.z + d[2]].join())).length, 0); };
const box = (w, h, d) => { const out = []; for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) out.push({ x, y, z }); return out; };
function randomSolid(seed) {
  let s = seed; const next = (n) => { s = (s * 48271) % 2147483647; return s % n; };
  const cells = [{ x: 0, y: 1, z: 0 }], has = (c) => cells.some((o) => o.x === c.x && o.y === c.y && o.z === c.z);
  while (cells.length < 14) { const from = cells[next(cells.length)], d = DIRS[next(6)], c = { x: from.x + d[0], y: from.y + d[1], z: from.z + d[2] }; if (!has(c)) cells.push(c); }
  return cells;
}
// The lesson world, with loadLesson's rules: a flat fill at ground level is ground.
function flood(lesson, seed) {
  const cells = new Map();
  lesson.structures.forEach((s) => { if (s.y1 === 0 && s.y2 === 0) return; for (let x = s.x1; x <= s.x2; x++) for (let y = s.y1; y <= s.y2; y++) for (let z = s.z1; z <= s.z2; z++) if (!cells.has([x, y, z].join())) cells.set([x, y, z].join(), { x, y, z, type: s.block }); });
  const seen = new Set([seed.join()]), todo = [cells.get(seed.join())], out = [];
  while (todo.length) { const c = todo.pop(); out.push(c); DIRS.forEach((d) => { const k = [c.x + d[0], c.y + d[1], c.z + d[2]].join(); if (cells.has(k) && !seen.has(k)) { seen.add(k); todo.push(cells.get(k)); } }); }
  return out;
}

describe('drawing a solid from three sides', () => {
  it('counts the squares of every view the way its shadow does, from all four sides', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const cells = randomSolid(seed);
      [0, 1, 2, 3].forEach((facing) => {
        const s = coach.viewSheet(cells, facing), across = facing % 2 ? 'z' : 'x', deep = facing % 2 ? 'x' : 'z';
        expect([s.front.squares, s.right.squares, s.top.squares], seed + ' from ' + s.from).toEqual([shadow(cells, across, 'y'), shadow(cells, deep, 'y'), shadow(cells, 'x', 'z')]);
        expect(s.cubes).toBe(14);
      });
    }
  });
  it('puts left, right, near and far where the student sees them', () => {
    // A tall stack at the west end of a row that runs west to east.
    const row = [{ x: 0, y: 1, z: 0 }, { x: 0, y: 2, z: 0 }, { x: 1, y: 1, z: 0 }];
    const tall = (facing) => coach.viewSheet(row, facing).front.depth[0].map((d) => (d >= 0 ? '#' : '.')).join('');
    expect(tall(0), 'from the south, west is on the left').toBe('#.');
    expect(tall(2), 'from the north, west is on the right').toBe('.#');
    expect(coach.viewFacing(0, 1), 'looking south shows the north side').toBe(2);
    expect(coach.viewSheet(row, coach.viewFacing(0, -1)).from).toBe('south');
    // Right view: its left edge is the front. Top view: its bottom edge is the front.
    const nearLow = [{ x: 0, y: 1, z: 1 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 2, z: 0 }], s = coach.viewSheet(nearLow, 0);
    expect(coach.viewRows(s.right, 'right')).toEqual(['Top row: square 2', 'Bottom row: squares 1 to 2']);
    expect(coach.viewRows(coach.viewSheet([{ x: 0, y: 1, z: 1 }, { x: 0, y: 1, z: 0 }, { x: 1, y: 1, z: 0 }], 0).top, 'top')).toEqual(['Back row: squares 1 to 2', 'Front row: square 1']);
  });
  it('draws a bold line around the outline and wherever the surface steps back', () => {
    expect(coach.viewLines(coach.viewSheet(box(2, 2, 2), 0).front).edges).toHaveLength(8);
    const step = [{ x: 0, y: 1, z: 1 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 2, z: 0 }], front = coach.viewLines(coach.viewSheet(step, 0).front);
    expect(front.edges).toContainEqual([0, 1, 1, 1]); expect(front.grid).toEqual([]);
    expect(coach.viewLines(coach.viewSheet(box(1, 2, 1), 0).front).grid).toEqual([[0, 1, 1, 1]]);
  });
  it('refuses shapes it cannot draw as squares', () => {
    expect(coach.viewSheet([], 0)).toBeNull();
    expect(coach.viewSheet([{ x: 0, y: 1, z: 0, shape: 'halfA' }], 0)).toBeNull();
    expect(coach.viewSheet([{ x: NaN, y: 1, z: 0 }], 0)).toBeNull();
  });
  it('relates the doubled views to the surface area without overclaiming', () => {
    let dented = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const cells = randomSolid(seed), s = coach.viewSheet(cells, 0), area = exposed(cells), claim = coach.viewSurface(s, area);
      expect(claim.hidden).toBe(area - 2 * (shadow(cells, 'x', 'y') + shadow(cells, 'z', 'y') + shadow(cells, 'x', 'z')));
      expect(claim.hidden).toBeGreaterThanOrEqual(0);
      if (claim.hidden) dented++;
      expect(/whole surface area/.test(claim.text)).toBe(claim.hidden === 0);
    }
    expect(dented).toBeGreaterThan(0);
    expect(coach.viewSurface(coach.viewSheet(box(4, 2, 3), 0), 52).hidden).toBe(0);
  });
});

describe('building to a plan', () => {
  const heights = [[3, 1, 1], [1, 0, 0]], cells = () => coach.planCells(heights);
  it('accepts the build from any side, but not its mirror image or a near miss', () => {
    const turn = (c) => ({ x: -c.z, y: c.y, z: c.x });
    let build = cells();
    for (let i = 0; i < 4; i++) { expect(coach.planMatch(heights, build, 0).met, i + ' quarter turns').toBe(true); build = build.map(turn); }
    expect(coach.planMatch(heights, cells().map((c) => ({ ...c, x: -c.x })), 0).met).toBe(false);
    expect(coach.planMatch(heights, cells().filter((c) => c.y < 2), 0).met).toBe(false);
    // The cube at the foot of the tall stack is hidden from all three sides, so leaving it out still matches.
    expect(coach.planMatch(heights, cells().slice(1), 0).met).toBe(true);
    const extra = coach.planMatch(heights, cells().concat({ x: 2, y: 1, z: 0 }), 0);
    expect(extra.views.front).toMatchObject({ ok: false, add: 0, remove: 1 });
    expect(coach.planMatchText(extra)).toMatch(/^Front: 1 square to take away\. Right: .*\. Top: .*\.$/);
  });
  it('notices a step that the outline alone does not show', () => {
    // Same outlines from all three sides, but one stack stands nearer than the plan has it.
    const plan = [[2, 1], [1, 2]], other = coach.planCells([[1, 2], [2, 1]]), m = coach.planMatch(plan, other, 0);
    const flat = coach.planMatch([[2, 2], [2, 2]], coach.planCells(plan).concat([{ x: 1, y: 1, z: 0 }]), 0);
    expect(m.met, 'a quarter turn of this plan is the other one').toBe(true);
    expect(flat.met).toBe(false);
    expect(coach.planMatchText(flat)).toMatch(/lines inside differ|square/);
  });
  it('gives the objective its evidence from the student build', () => {
    const rule = { blueprint: true }, status = (blocks) => coach.objectiveStatus(rule, { plan: { heights }, builds: coach.studentBuilds(blocks, true) });
    expect(status([])).toEqual({ done: false, evidence: 'Build it from unit cubes, then use Views (P) on it' });
    expect(status(cells().slice(1)).done).toBe(false);
    expect(status(cells().slice(1)).evidence).toMatch(/^Closest build\. Front: /);
    expect(status(cells())).toEqual({ done: true, evidence: 'Your build matches every view of the plan' });
    expect(status(cells().map((c, i) => (i ? c : { ...c, shape: 'halfB' })))).toMatchObject({ done: false, evidence: 'Use whole unit cubes, not part blocks' });
    const viewsRule = lessons.blueprintYard.objectiveEvidence.find((r) => r.viewsOf);
    expect(coach.objectiveStatus(viewsRule, { views: ['copper', 'emerald'] })).toEqual({ done: false, evidence: 'Purple shape still to draw with Views (P)' });
    expect(coach.objectiveStatus(viewsRule, { views: ['amethyst', 'emerald'] }).done).toBe(true);
  });
});

describe('Blueprint Yard', () => {
  it('hides the difference between the green and purple shapes from the front and the top only', () => {
    const L = lessons.blueprintYard, green = coach.viewSheet(flood(L, [16, 1, 6]), 2), purple = coach.viewSheet(flood(L, [21, 1, 6]), 2);
    for (const id of ['front', 'top']) expect(coach.viewLines(purple[id])).toEqual(coach.viewLines(green[id]));
    expect(purple.right.squares).not.toBe(green.right.squares);
  });
  it('leaves open floor for the tower, in front of a board that shows its plan', () => {
    const L = lessons.blueprintYard, pad = L.structures.find((s) => s.id === 'build-pad'), wide = L.blueprint.heights[0].length, deep = L.blueprint.heights.length;
    expect(pad.x2 - pad.x1 + 1).toBeGreaterThanOrEqual(wide + 2); expect(pad.z2 - pad.z1 + 1).toBeGreaterThanOrEqual(deep + 2);
    const inPad = L.structures.filter((s) => s.y2 > 0 && s.x1 <= pad.x2 && s.x2 >= pad.x1 && s.z1 <= pad.z2 && s.z2 >= pad.z1);
    expect(inPad).toEqual([]);
    const b = L.blueprint.board;
    expect(b.faces).toBe('north'); expect(b.z).toBeGreaterThan(pad.z2);
    expect(L.structures.filter((s) => s.y2 > 0 && s.x1 <= b.x + 2.6 && s.x2 + 1 >= b.x - 2.6 && s.z1 <= b.z + 0.5 && s.z2 + 1 >= b.z - 0.5)).toEqual([]);
  });
  it('stands every shape apart from the scenery, so Views and Measure see that shape alone', () => {
    const L = lessons.blueprintYard;
    expect([[8, 1, 7], [16, 1, 6], [21, 1, 6], [8, 1, 18]].map((s) => [...new Set(flood(L, s).map((c) => c.type))])).toEqual([['copper'], ['emerald'], ['amethyst'], ['marble']]);
  });
});

describe('the Views card', () => {
  function fakeEngine() {
    const v = () => ({ x: 0, y: 0, z: 0, distanceTo: () => 99, set() {}, clone() { return v(); }, toArray: () => [0, 0, 0], copy() { return this; }, sub() { return this; }, normalize() { return this; }, multiplyScalar() { return this; }, applyQuaternion() { return this; } });
    return { clearWorld() {}, scene: { remove() {}, add() {}, children: [], background: { setRGB() {} }, fog: { color: { setRGB() {} } } }, renderer: { dispose() {}, domElement: document.createElement('canvas') },
      camera: { position: v(), quaternion: { x: 0, y: 0, z: 0, w: 1, toArray: () => [0, 0, 0, 1] }, rotation: { x: 0, y: 0, z: 0 }, getWorldDirection: (o) => o || v(), updateProjectionMatrix() {}, lookAt() {} },
      blocks: {}, npcs: [], _particles: [], _dimLines: [], _selectionGlows: [], _layerGhosts: [], moveState: {}, lookState: {}, euler: { x: 0, y: 0, z: 0, setFromQuaternion() {} },
      isLocked: false, isInputActive: () => false, blockUnderCrosshair: () => null, loadLesson() {}, placeBlock() {}, removeBlock() {}, releaseInput() {}, getBlocksArr: () => [],
      clock: { getElapsedTime: () => 0, getDelta: () => 0.016 }, logEvent() {}, sessionLog: [], geometryHomeLessons: [], setViewsUnfolded: vi.fn(), clearViews: vi.fn() };
  }
  let root;
  beforeEach(() => { window.THREE = new Proxy({}, { get: (_t, p) => (typeof p === 'symbol' ? undefined : function () { return {}; }) }); localStorage.clear(); });
  afterEach(() => { if (root) React.act(() => root.unmount()); root = null; delete window[ENGINE_KEY]; document.body.innerHTML = ''; });
  function mount(state, engineSheet) {
    const eng = fakeEngine(); eng._viewsSheet = engineSheet === undefined ? state.viewsSheet : engineSheet; window[ENGINE_KEY] = eng;
    const host = document.body.appendChild(document.createElement('div'));
    const toolData = { _threeLoaded: true, geometryWorld: { worldActive: true, activeLesson: 'blueprintYard', _introShownOnce: true, tutorialDismissed: true, showLessonIntro: false, touchMode: false, ...state } };
    const ctx = makeCtx({ toolData, update: (b, k, val) => { toolData[b] = { ...toolData[b], [k]: val }; }, updateMulti: (b, patch) => { toolData[b] = { ...toolData[b], ...patch }; } });
    root = ReactDOMClient.createRoot(host);
    React.act(() => root.render(React.createElement(() => cfg.render(ctx))));
    return { eng, card: () => host.querySelector('.gw-views-card') };
  }
  const sheetFor = (cells, extra) => Object.assign(coach.viewSheet(cells, 2), { id: 'views-1', targetKey: 'gw-structure:test', surfaceArea: exposed(cells), match: null }, extra);

  it('draws the three views, names the sides and offers the same facts as text', () => {
    const { card, eng } = mount({ viewsSheet: sheetFor(box(3, 2, 2)) });
    expect(card().textContent).toContain('Front is the north side, facing you. Right is the west side.');
    expect([...card().querySelectorAll('.gw-views-list li')].map((n) => n.textContent)).toEqual(['Front6 squares', 'Right4 squares', 'Top6 squares']);
    expect(card().querySelector('.gw-views-sheet').getAttribute('aria-label')).toMatch(/front view 6 squares, right view 4 squares, top view 6 squares/);
    expect(card().querySelector('.gw-views-text').textContent).toContain('Top row: squares 1 to 3');
    const unfold = card().querySelector('[data-gw-views-unfold]');
    expect([unfold.textContent, unfold.getAttribute('aria-pressed')]).toEqual(['Unfold the box', 'false']);
    React.act(() => unfold.click()); expect(eng.setViewsUnfolded).toHaveBeenCalledWith(true);
    React.act(() => card().querySelector('.gw-measure-close').click()); expect(eng.clearViews).toHaveBeenCalledTimes(1);
  });
  it('asks for a surface-area prediction first, and gives the number only once it is measured', () => {
    const sheet = sheetFor(box(3, 2, 2)), before = mount({ viewsSheet: sheet }).card().querySelector('[data-gw-views-surface]');
    expect(before.dataset.gwViewsSurface).toBe('predict'); expect(before.textContent).not.toContain('32');
    React.act(() => root.unmount()); root = null;
    const after = mount({ viewsSheet: sheet, volumeEstimateObservedTargets: ['gw-structure:test'] }).card().querySelector('[data-gw-views-surface]');
    expect(after.dataset.gwViewsSurface).toBe('measured'); expect(after.textContent).toContain('2 × 16 = 32');
  });
  it('compares a build with the plan in words, and says when every view matches', () => {
    const heights = lessons.blueprintYard.blueprint.heights, cells = coach.planCells(heights), short = cells.filter((c) => c.y < 2);
    const revise = mount({ viewsSheet: sheetFor(short, { match: coach.planMatch(heights, short, 0) }) }).card();
    expect(revise.dataset.viewsPlan).toBe('revise'); expect(revise.querySelector('[role="status"]').textContent).toContain('Compared with the plan');
    expect(revise.querySelectorAll('.gw-views-sheet')).toHaveLength(2);
    React.act(() => root.unmount()); root = null;
    const met = mount({ viewsSheet: sheetFor(cells, { match: coach.planMatch(heights, cells, 0) }) }).card();
    expect(met.dataset.viewsPlan).toBe('met'); expect(met.textContent).toContain('Every view matches the plan.');
    expect([...met.querySelectorAll('.gw-views-list li')].map((n) => n.textContent)).toEqual(['✓ Frontmatches', '✓ Rightmatches', '✓ Topmatches']);
  });
  it('steps out of the way of the unfolded drawing, but keeps the plan sheet in full', () => {
    const sheet = sheetFor(box(2, 1, 1));
    expect(mount({ viewsSheet: sheet, viewsUnfolded: true }).card().dataset.viewsUnfolded).toBe('true');
    React.act(() => root.unmount()); root = null;
    expect(mount({ viewsSheet: sheet, viewsUnfolded: false }).card().dataset.viewsUnfolded).toBeUndefined();
    expect(SOURCE).toContain('.gw-views-card[data-views-unfolded="true"]>:is(.gw-views-sheet,p){display:none}');
    // Free Build hides measurement cards beside its dock; this one has to stay, clear of the block bar.
    expect(SOURCE).toContain('[data-geometry-mode="sandbox"][data-builder-panel] .gw-views-card{display:flex!important;right:auto!important;left:12px!important');
  });
  it('does not show a drawing left over from another world', () => {
    expect(mount({ viewsSheet: sheetFor(box(1, 1, 1)) }, null).card()).toBeNull();
  });
});

describe('the glass box is cleaned up', () => {
  it('on a new lesson, on teardown, and when a measurement replaces it', () => {
    const body = (from, to) => SOURCE.slice(SOURCE.indexOf(from), SOURCE.indexOf(to, SOURCE.indexOf(from)));
    const clear = body('engine.clearWorld = function() {', 'engine.blocks = {};');
    expect(clear).toContain('engine.clearViews()'); expect(clear).toContain('engine.disposePlanBoard()');
    expect(body('engine.performMeasurement = function(inputMode) {', 'sfxMeasure();')).toContain('engine.clearViews()');
    const teardown = SOURCE.slice(SOURCE.indexOf('_dispGeo(engine._netHelpers)'));
    expect(teardown.slice(0, 600)).toContain('engine.disposeViewsBox()'); expect(teardown.slice(0, 600)).toContain('engine.disposePlanBoard()');
  });
});
