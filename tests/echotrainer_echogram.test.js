// The echo picture and the slow replay are the click itself, not a drawing of an echo in general.
import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

let M;
beforeAll(() => {
  window.StemLab = { _registry: {}, isRegistered: () => false, registerTool() {} };
  (0, eval)(fs.readFileSync('stem_lab/stem_tool_echotrainer.js', 'utf8'));
  M = window.__alloEchoNavModel;
});
const ROOMS = ['simple_room', 'corridor', 'cave', 'forest', 'urban', 'school', 'grocery', 'park', 'challenge'];
function clickIn(env, seed) {
  const map = M.world.generateEnvironment(env, seed), at = M.world.spawnPoint(map);
  return M.castFan(map, [], at.x, at.y, -Math.PI / 2);
}

describe('the echogram is the click that was played', () => {
  it('has one tap per ray that came back, at that ray\'s own delay, gain and direction, in every place', () => {
    let seen = 0;
    ROOMS.forEach((env) => [3, 42, 977].forEach((seed) => {
      const hits = clickIn(env, seed), back = hits.filter((h) => h.px < M.RANGE_PX), eg = M.echogram(hits);
      expect(eg.taps).toHaveLength(back.length);
      back.forEach((h, i) => {
        const tap = eg.taps[i]; seen++;
        expect(tap.ms).toBeCloseTo(M.delaySecFromPx(h.px) * 1000, 9);
        expect(tap.gain).toBe(M.gainFromPx(h.px, h.ref));
        expect(tap.m).toBeCloseTo(M.metersFromPx(h.px), 9);
        expect(tap.rel).toBe(h.rel);
        // Both lanes together carry the whole echo: equal power, louder on the side it came from.
        expect(Math.hypot(tap.l, tap.r)).toBeCloseTo(tap.gain, 9);
        if (Math.abs(h.rel) > 0.05) expect(tap.l > tap.r).toBe(h.rel < 0);
      });
    }));
    expect(seen).toBeGreaterThan(300);
  });

  it('groups taps by surface, first echo first, and agrees with the read-out above it', () => {
    const hits = clickIn('simple_room', 42), eg = M.echogram(hits), sum = M.fanSummary(hits);
    eg.surfaces.forEach((s, i) => {
      expect(s.n).toBe(i + 1);
      const own = eg.taps.filter((x) => x.key === s.key);
      expect(s.rays).toBe(own.length);
      expect(s.first.px).toBe(Math.min(...own.map((x) => x.px)));
      if (i) expect(s.first.px).toBeGreaterThanOrEqual(eg.surfaces[i - 1].first.px);
    });
    const soonest = Math.min(...['left', 'ahead', 'right'].filter((k) => sum[k]).map((k) => sum[k].ms));
    expect(Math.round(eg.surfaces[0].first.ms)).toBe(soonest);
  });

  it('survives an empty or broken list', () => {
    [null, undefined, [], [null], [{ px: Infinity, rel: 0, ref: 1 }], 'x'].forEach((v) => {
      const eg = M.echogram(v, [null, { sec: NaN, level: 1 }]);
      expect(eg.surfaces).toEqual([]); expect(eg.bounces).toEqual([]);
    });
  });

  it('magnifies faint bars, never past the lane, and by one amount for pictures shown together', () => {
    const near = M.echogram([{ px: 20, rel: 0, ref: 0.98, mat: 'concrete', key: 'a' }]), far = M.echogram([{ px: 400, rel: 0, ref: 0.98, mat: 'concrete', key: 'a' }]);
    const top = (eg) => Math.max(...eg.taps.map((x) => Math.max(x.l, x.r)));
    [[near], [far], [near, far]].forEach((set) => {
      const z = M.traceZoom(set);
      expect([1, 2, 4, 8]).toContain(z);
      set.forEach((eg) => expect(top(eg) * z).toBeLessThanOrEqual(1));
    });
    expect(M.traceZoom([far])).toBeGreaterThan(M.traceZoom([near]));
    expect(M.traceZoom([near, far])).toBe(M.traceZoom([near]));
  });
});

describe('the slow replay', () => {
  it('stretches every wait by the same factor and keeps order, level, side and material', () => {
    ROOMS.forEach((env) => {
      const eg = M.echogram(clickIn(env, 42)), plan = M.slowSchedule(eg);
      expect(plan).toHaveLength(eg.surfaces.length);
      plan.forEach((p, i) => {
        const f = eg.surfaces[i].first;
        expect(p.at).toBeCloseTo(M.delaySecFromPx(f.px) * M.SLOW_FACTOR, 9);
        expect(p.level).toBeCloseTo(M.gainFromPx(f.px, eg.surfaces[i].first.gain && hitRef(env, f)) * M.ECHO_LEVEL, 9);
        expect(p.pan).toBeCloseTo(Math.sin(f.rel), 9);
        expect(p.mat).toBe(f.mat);
        if (i) expect(p.at).toBeGreaterThanOrEqual(plan[i - 1].at);
      });
      // The longest echo is 146 ms, so the replay is never longer than 3 seconds.
      if (plan.length) expect(plan[plan.length - 1].at).toBeLessThan(3);
    });
    function hitRef(env, f) { return clickIn(env, 42).find((h) => h.px === f.px && h.rel === f.rel).ref; }
  });
});
