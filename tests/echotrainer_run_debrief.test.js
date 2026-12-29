// The run debrief: compact route, honest efficiency, one suggestion taken from the run's own numbers.
import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

let M, R, W;
beforeAll(() => {
  window.StemLab = { _registry: {}, isRegistered: () => false, registerTool() {} };
  (0, eval)(fs.readFileSync('stem_lab/stem_tool_echotrainer.js', 'utf8'));
  M = window.__alloEchoNavModel; R = M.route; W = M.world;
});
const ROOMS = ['simple_room', 'corridor', 'cave', 'forest', 'urban', 'school', 'grocery', 'park', 'challenge'];
const goalOf = (map) => map.objects.find((o) => o.isGoal);
function walk(rec, pts) { pts.forEach(([x, y]) => { const n = Math.max(1, Math.ceil(Math.hypot(x - rec.x, y - rec.y) / 3)), x0 = rec.x, y0 = rec.y; for (let i = 1; i <= n; i++) R.move(rec, x0 + (x - x0) * i / n, y0 + (y - y0) * i / n); }); }
const plain = () => ({ W: 800, H: 800, walls: [], objects: [{ x: 400, y: 100, r: 18, isGoal: true }] });

describe('the recorder', () => {
  it('never grows past its caps, and still knows the exact distance walked', () => {
    const rec = R.start(400, 400); let true_ = 0, x = 400, y = 400;
    for (let i = 0; i < 60000; i++) { const nx = 400 + 300 * Math.cos(i / 90), ny = 400 + 300 * Math.sin(i / 70); true_ += Math.hypot(nx - x, ny - y); x = nx; y = ny; R.move(rec, x, y); if (i % 50 === 0) R.click(rec, i); if (i % 90 === 0) R.bump(rec); }
    expect(rec.pts.length).toBeLessThanOrEqual(R.MAX_PTS); expect(rec.pts.length).toBeGreaterThan(R.MAX_PTS / 3);
    expect(rec.clicks).toHaveLength(R.MAX_CLICKS); expect(rec.nClicks).toBe(1200);
    expect(rec.bumps).toHaveLength(R.MAX_BUMPS); expect(rec.nBumps).toBe(667);
    expect(rec.w).toBeCloseTo(true_, 4);
    expect(rec.pts[0]).toEqual([400, 400]);
    expect(JSON.stringify(rec).length).toBeLessThan(12000);
  });

  it('keeps one point per step, not one per frame, and ignores junk', () => {
    const rec = R.start(100, 100);
    walk(rec, [[500, 100]]);
    expect(rec.pts.length).toBeLessThan(25); expect(rec.w).toBeCloseTo(400, 6);
    R.move(rec, NaN, 3); R.move(rec, undefined, undefined); R.move(null, 1, 1); R.click(null, 1); R.bump(null);
    expect(rec.w).toBeCloseTo(400, 6);
  });
});

describe('the shortest way', () => {
  it('is a straight line in an empty room and goes round a wall when there is one', () => {
    const map = plain(), goal = goalOf(map);
    expect(R.shortest(map, [400, 700], goal, 30).px).toBeCloseTo(570, 0);
    map.walls.push({ x1: 200, y1: 400, x2: 600, y2: 400 });
    const round = R.shortest(map, [400, 700], goal, 30);
    expect(round.px).toBeGreaterThan(660); expect(round.px).toBeLessThan(760);
    map.walls.push({ x1: 0, y1: 400, x2: 800, y2: 400 });
    expect(R.shortest(map, [400, 700], goal, 30)).toBe(null);
  });

  it('exists in every place, can really be walked, and beats any route a student took', () => {
    ROOMS.forEach((env) => [1, 42, 5150].forEach((seed) => {
      const map = W.generateEnvironment(env, seed), at = W.spawnPoint(map), goal = goalOf(map), reach = goal.r + 12;
      const way = R.shortest(map, [at.x, at.y], goal, reach);
      expect(way, `${env} ${seed}`).not.toBe(null);
      for (let i = 1; i < way.pts.length; i++) expect(R.clear(map, way.pts[i - 1], way.pts[i]), `${env} ${seed} leg ${i}`).toBe(true);
      const end = way.pts[way.pts.length - 1];
      expect(Math.hypot(end[0] - goal.x, end[1] - goal.y)).toBeLessThanOrEqual(reach + 0.01);
      expect(way.px).toBeGreaterThanOrEqual(Math.hypot(at.x - goal.x, at.y - goal.y) - reach - 10);
    }));
  });
});

describe('efficiency', () => {
  it('is shortest / walked, in meters the student can check', () => {
    const map = plain(), rec = R.start(400, 700);
    walk(rec, [[400, 400], [600, 400], [400, 400], [400, 130]]);
    const r = R.debrief(rec, map, [{ x: 400, y: 100, reach: 30 }]);
    expect(r.walkedM).toBe(48.5); expect(r.shortestM).toBe(28.5);
    expect(r.effPct).toBe(Math.round(28.5 / 48.5 * 100));
  });

  it('is 100% for the shortest way itself and never more, in every place', () => {
    ROOMS.forEach((env) => {
      const map = W.generateEnvironment(env, 42), at = W.spawnPoint(map), goal = goalOf(map), t = [{ x: goal.x, y: goal.y, reach: goal.r + 12 }];
      const rec = R.start(at.x, at.y); walk(rec, R.shortest(map, [at.x, at.y], t[0], t[0].reach).pts.slice(1));
      expect(R.debrief(rec, map, t).effPct, env).toBe(100);
    });
  });

  it('adds up the legs of a waypoint route, and says nothing about efficiency when there is no way', () => {
    const map = plain(), rec = R.start(100, 700);
    walk(rec, [[100, 100], [700, 100]]);
    const r = R.debrief(rec, map, [{ x: 100, y: 100, reach: 25 }, { x: 700, y: 100, reach: 25 }]);
    expect(r.effPct).toBeGreaterThan(90); expect(r.walkedM).toBe(60);
    map.walls.push({ x1: 0, y1: 400, x2: 800, y2: 400 });
    const none = R.debrief(rec, map, [{ x: 100, y: 100, reach: 25 }]);
    expect(none.effPct).toBe(null); expect(none.shortest).toEqual([]);
    expect(R.debrief(null, map, [])).toBe(null);
  });
});

describe('one suggestion, from this run', () => {
  const run = (script) => { const map = plain(), rec = R.start(400, 700); script(rec); return R.debrief(rec, map, [{ x: 400, y: 100, reach: 30 }]); };
  const M_ = (px) => Math.round(px * 0.05 * 10) / 10;
  it('names the longest walk without a click, by click number', () => {
    const r = run((rec) => { R.click(rec, 0); walk(rec, [[400, 600]]); R.click(rec, 0); walk(rec, [[400, 540]]); R.click(rec, 0); walk(rec, [[700, 540], [700, 500], [400, 400]]); R.click(rec, 0); walk(rec, [[400, 130]]); });
    expect(r.tip.id).toBe('gap'); expect(r.tip.vars).toMatchObject({ a: 3, b: 4 });
    expect(r.tip.vars.m).toBe(M_(300 + 40 + Math.hypot(300, 100)));
    expect(r.gap).toMatchObject({ from: 3, to: 4 });
  });
  it('covers the other cases with the run\'s own numbers', () => {
    expect(run((rec) => walk(rec, [[400, 130]])).tip).toEqual({ id: 'no_clicks', vars: { m: 28.5 } });
    const blind = run((rec) => { R.click(rec, 0); walk(rec, [[500, 700]]); R.bump(rec); walk(rec, [[500, 600]]); R.bump(rec); walk(rec, [[400, 130]]); });
    expect(blind.tip.id).toBe('blind_bumps'); expect(blind.tip.vars.n).toBe(2);
    expect(run((rec) => { R.click(rec, 0); walk(rec, [[700, 700], [700, 400], [400, 130]]); }).tip.id).toBe('gap_end');
    expect(run((rec) => { walk(rec, [[700, 700], [700, 400]]); R.click(rec, 0); walk(rec, [[400, 130]]); }).tip.id).toBe('gap_start');
    const step = (rec, list) => list.forEach((p) => { walk(rec, [p]); R.click(rec, Math.random() * 6); });
    expect(run((rec) => { for (let i = 0; i < 9; i++) R.click(rec, 1); step(rec, [[500, 650], [600, 600], [650, 500], [600, 400], [500, 300], [450, 200], [400, 130]]); }).tip.id).toBe('still');
    expect(run((rec) => { R.click(rec, 0); step(rec, [[400, 600], [400, 500], [400, 400], [400, 300], [400, 200], [400, 130]]); }).tip.id).toBe('great');
  });
  it('does not blame the student for being walked into', () => {
    const rec = R.start(400, 700); walk(rec, [[400, 500]]); R.bump(rec, true); R.bump(rec, true);
    expect(rec.nBumps).toBe(2); expect(rec.blindBumps).toBe(0);
  });
});
