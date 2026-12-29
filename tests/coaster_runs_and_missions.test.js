// "What did your change do?" and the mission coach explain rides to students, so what they
// say has to follow from the numbers. These tests run the tool's own source.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
const source = readFileSync('stem_lab/stem_tool_coasterlab.js', 'utf8');
const cut = (from, to) => {
  const start = source.indexOf(from), end = source.indexOf(to, start);
  if (start < 0 || end < 0) throw new Error('coaster source moved: ' + from);
  return source.slice(start, end);
};
const G0 = 9.81, LIFT_V = 3.5;
const make = () => new Function('G0', 'LIFT_V', 'lensYoung', cut('const RUNS_KEPT = 8;', 'function renderReport(tele){') +
  'return { runChanges, runStory, runBendWhy, runPlotSvg, runDiffHtml, runTable, RUN_ROWS, RUN_AXES, set log(l){ runLog = l; }, set base(n){ runBase = n; } };')(G0, LIFT_V, () => false);
const api = make();
const points = () => Array.from({ length: 12 }, (_, i) => ({ x: i * 10, y: 5 + (i === 3 ? 25 : 0), z: 0, bank: 0 }));
// a ride whose fastest spot lies `drop` below the crest after losing `lost` metres of energy height
const ride = (n, more = {}) => {
  const drop = more.drop ?? 25, lost = more.lost ?? 1, v = Math.sqrt(LIFT_V ** 2 + 2 * G0 * (drop - lost));
  const spot = (s, sv, k) => ({ s, along: s / 400, v: sv, y: 5, k, section: 'Drop' });
  return { n, done: true, end: { s: 390, y: 3, section: 'Station' }, points: points(), cars: 5, mode: 'chain', accel: 0, friction: true,
    top: v * 3.6, push: 1 + v * v * 0.05 / G0, light: -0.4, side: 0.6, air: 2, time: 40, fun: 6, drop, lost,
    fast: spot(90, v, 0), heavy: spot(100, v, 0.05), soft: spot(200, 12, -0.08), ...more };
};

describe('What did your change do?', () => {
  it('names every change once: a node, a stretch, a new piece, a setting', () => {
    const a = ride(1), b = ride(2);
    expect(api.runChanges(a, b)).toEqual([]);
    b.points[3].y += 4;
    expect(api.runChanges(a, b)).toEqual(['Node 3: 4.0 m higher']);
    b.points[3].bank = -12;
    expect(api.runChanges(a, b)).toEqual(['Node 3: 4.0 m higher', 'Node 3: tilted 12° more']);
    b.points[7].y -= 1; b.points[8].y -= 2; b.cars = 8; b.friction = false; b.mode = 'launch';
    expect(api.runChanges(a, b)).toEqual(['Node 3: 4.0 m higher', 'Node 3: tilted 12° more', 'Nodes 7 to 8: 1.5 m lower on average', 'Train: 5 cars, now 8', 'Start: chain lift, now a launch', 'Friction: on, now off']);
    const c = ride(3);
    c.points.splice(5, 0, { x: 42, y: 8, z: 1, bank: 0 }, { x: 45, y: 9, z: 1, bank: 0 });
    expect(api.runChanges(a, c)).toEqual(['Added 2 nodes after node 4']);
    expect(api.runChanges(c, a)).toEqual(['Took out 2 nodes after node 4']);
    const d = ride(4); d.points = d.points.map(p => ({ ...p, x: p.x + 50, y: p.y + 3 }));
    expect(api.runChanges(a, d)).toEqual(['A different track']);
    const e = ride(5); e.points[6].bank = 9; e.points[7].bank = 14; e.points[9].y += 2; e.points[10].y -= 2;
    expect(api.runChanges(a, e)).toEqual(['Nodes 6 to 7: tilted differently', 'Nodes 9 to 10: reshaped']);
  });

  it('calls one change a fair test, and warns about more', () => {
    const a = ride(1), b = ride(2); b.points[3].y += 4;
    api.base = null; api.log = [a, b];
    expect(api.runDiffHtml()).toContain('data-fair="yes"');
    b.cars = 8;
    expect(api.runDiffHtml()).toContain('2 changes at once');
    // one line in the list, but nowhere near one change
    const other = ride(2); other.points = other.points.map(p => ({ ...p, x: p.x + 50, y: p.y + 3 }));
    api.log = [a, other];
    expect(api.runDiffHtml()).toContain('Too much is different'); expect(api.runDiffHtml()).not.toContain('data-fair="yes"');
    const tilted = ride(2); tilted.points[3].y += 4; tilted.points[3].bank = 10;
    api.log = [a, tilted];
    expect(api.runDiffHtml()).toContain('2 changes at once');
    api.log = [a, ride(2)];
    expect(api.runDiffHtml()).not.toContain('data-fair');
    expect(api.runDiffHtml()).toContain('Same track, same ride');
    api.log = [a];
    expect(api.runDiffHtml()).toContain('Change one thing about your coaster');
  });

  it('gives the reason for a new top speed that the energy numbers support', () => {
    const why = (from, to) => api.runStory(ride(1, from), ride(2, to), ['one'], false).say.join(' ');
    expect(why({ drop: 25 }, { drop: 32 })).toMatch(/went up by .*now 32\.0 m below the top of the lift\. Before, it was 25\.0 m\. A bigger drop/);
    expect(why({ drop: 32 }, { drop: 25 })).toMatch(/went down by .*A smaller drop turns less height into speed/);
    // the same drop, but less friction
    const slick = why({ lost: 4 }, { lost: 0 });
    expect(slick).toContain('loses less energy to friction and air');
    expect(slick).not.toContain('bigger drop');
    // a bigger drop that still ends up slower must not be praised for its drop
    const slower = why({ drop: 25, lost: 0 }, { drop: 26, lost: 6 });
    expect(slower).toMatch(/went down by/); expect(slower).toContain('loses more energy'); expect(slower).not.toContain('bigger drop');
    expect(why({}, {})).toContain('hardly moved');
    // a launched train has no lift to drop from
    const launched = why({ drop: 25, mode: 'launch', accel: 8 }, { drop: 32, mode: 'launch', accel: 8 });
    expect(launched).toContain('Top speed went up'); expect(launched).not.toMatch(/lift|bigger drop/);
    expect(why({ mode: 'launch', accel: 6 }, { drop: 27, mode: 'launch', accel: 9 })).toContain('The launch pushes harder');
  });

  it('only names speed or curve when that part pulled in the right direction', () => {
    let named = 0, silent = 0;
    for (let i = 0; i < 4000; i++) {
      const r = n => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
      const a = { v: 8 + 20 * r(1), k: 0.02 + 0.1 * r(2), along: 0.3, s: 120 }, b = { v: 8 + 20 * r(3), k: 0.02 + 0.1 * r(4), along: 0.31, s: 124 };
      const more = b.v ** 2 * b.k > a.v ** 2 * a.k, text = api.runBendWhy(a, b, more, false);
      if (/faster/.test(text)) expect(b.v).toBeGreaterThan(a.v);
      if (/slower/.test(text)) expect(b.v).toBeLessThan(a.v);
      if (/tightly/.test(text)) expect(b.k).toBeGreaterThan(a.k);
      if (/gently/.test(text)) expect(b.k).toBeLessThan(a.k);
      if (text) named++; else silent++;
    }
    expect(named).toBeGreaterThan(3500); expect(silent).toBeLessThan(500);
    expect(api.runBendWhy({ v: 20, k: 0.05, along: 0.2, s: 80 }, { v: 20, k: 0.05, along: 0.6, s: 240 }, true, false)).toContain('different spot now: 240 m along the track instead of 80 m');
    expect(api.runBendWhy({ v: 15, k: 0.05, along: 0.2, s: 80 }, { v: 20, k: 0.05, along: 0.2, s: 80 }, true, true)).not.toMatch(/\d/);
  });

  it('says where a train ran out of energy, and compares nothing it did not finish', () => {
    const a = ride(1), b = ride(2, { done: false, end: { s: 134.4, y: 26.2, section: 'Climb' } }); b.points[3].y -= 20;
    api.log = [a, b];
    const html = api.runDiffHtml();
    expect(html).toContain('ran out of energy 134 m along, 26 m up');
    expect(html).not.toContain('<table');
  });

  it('shows a change that equals the difference of the two numbers beside it', () => {
    for (let i = 0; i < 300; i++) {
      api.log = [ride(1, { push: 3 + i * 0.013, light: -0.7 + i * 0.007 }), ride(2, { push: 3.4 + i * 0.009, light: 0.2 - i * 0.004 })];
      for (const row of api.runDiffHtml().matchAll(/<td>([−\d.]+)<\/td><td>([−\d.]+)<\/td><td data-way="(\w+)">(.*?)<\/td>/g)) {
        const [was, is] = [row[1], row[2]].map(t => Number(t.replace('−', '-'))), by = row[3] === 'same' ? 0 : Number(row[4].match(/([\d.]+)$/)[1]);
        expect(by).toBeCloseTo(Math.abs(is - was), 6);
        expect(row[3]).toBe(is > was ? 'up' : is < was ? 'down' : 'same');
      }
    }
  });

  it('plots finished runs under the no-friction line, on any axes', () => {
    const runs = [ride(1, { drop: 20, lost: 1 }), ride(2, { drop: 26, lost: 2, cars: 7 }), ride(3, { drop: 26, lost: 2 }), ride(4, { drop: 33, lost: 3 })];
    api.log = runs;
    for (const x of Object.values(api.RUN_AXES)) for (const y of api.RUN_ROWS) {
      const svg = api.runPlotSvg(runs, x, y);
      expect(svg).not.toMatch(/NaN|Infinity|undefined/);
      for (const c of svg.matchAll(/cx="([\d.-]+)" cy="([\d.-]+)"/g)) { expect(+c[1]).toBeGreaterThan(40); expect(+c[1]).toBeLessThan(288); expect(+c[2]).toBeGreaterThan(12); expect(+c[2]).toBeLessThan(162); }
      expect(svg.includes('class="ideal"')).toBe(x.key === 'drop' && y.key === 'top');
    }
    // the dashed line at the last run's drop lies above its dot: friction only ever takes speed
    const svg = api.runPlotSvg(runs, api.RUN_AXES.drop, api.RUN_ROWS[0]);
    const curve = svg.match(/class="ideal" d="M([^"]+)"/)[1].split('L').map(p => p.split(' ').map(Number));
    for (const c of [...svg.matchAll(/cx="([\d.]+)" cy="([\d.]+)" r="(?:6|4.5)"/g)]) {
      const near = curve.reduce((best, p) => Math.abs(p[0] - c[1]) < Math.abs(best[0] - c[1]) ? p : best);
      expect(near[1]).toBeLessThan(+c[2] + 1);
    }
    expect(api.runPlotSvg(runs.map(r => ({ ...r, mode: 'launch' })), api.RUN_AXES.drop, api.RUN_ROWS[0])).not.toContain('class="ideal"');
    expect(api.runPlotSvg([runs[0], runs[0], runs[0]], api.RUN_AXES.n, api.RUN_ROWS[1])).not.toMatch(/NaN|Infinity/);   // three equal runs
  });

  it('copies a table a spreadsheet can read', () => {
    const b = ride(2); b.points[3].y += 4;
    api.log = [ride(1), b];
    const rows = api.runTable().split('\n').map(r => r.split('\t'));
    expect(rows).toHaveLength(3);
    expect(new Set(rows.map(r => r.length)).size).toBe(1);
    expect(rows[1][1]).toBe('first run'); expect(rows[2][1]).toBe('Node 3: 4.0 m higher');
    expect(rows[1][rows[0].indexOf('Lightest moment (g)')]).toBe('-0.4');   // a plain minus, so it is a number
  });
});

describe('Missions that coach', () => {
  const setup = (mode = 'chain') => new Function('localStorage', 'design', 'analysis', 'labAnswers',
    cut('const MISSIONS = [', 'function renderMissions(){') + 'return { MISSIONS, MISSION_HELP, missionParts, missionPart, nearestMission, set run(r){ missionRun = r; }, set done(d){ missionsDone = d; } };')(
    { getItem: () => null, setItem() {} }, { points: [], propulsion: { mode } }, null, { loop: {}, float: {} });
  const chance = seed => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

  it('every mission has a tip, and its links lead to real questions', () => {
    const { MISSIONS, MISSION_HELP } = setup(), ids = [...source.matchAll(/^  \{ id: '(\w+)', title: /gm)].map(m => m[1]);
    expect(ids.length).toBeGreaterThanOrEqual(13);
    expect(Object.keys(MISSION_HELP).sort()).toEqual(MISSIONS.map(m => m.id).sort());
    for (const help of Object.values(MISSION_HELP)) { expect(help.tip.length).toBeGreaterThan(40); if (help.lab) expect(ids).toContain(help.lab); }
  });

  it('"all goals met" always means the same as the mission\'s own rule', () => {
    const seen = {}, wrong = [];   // gathered first: one expect per case would take far longer than the check itself
    for (const mode of ['chain', 'launch']) {
      const api = setup(mode), r = chance(99);
      for (let i = 0; i < 6000; i++) {
        const rows = Array.from({ length: 3 + Math.floor(r() * 5) }, () => ({ minGV: r() * 1.4 - 0.5, airtime: r() * 3 }));
        const g = rows.map(x => x.minGV), near = (goal, spread) => r() < 0.1 ? goal : goal + (r() - 0.5) * spread;
        const x = { tele: { status: r() < 0.85 ? 'complete' : 'stalled', inversions: Math.floor(r() * 3), violations: r() < 0.7 ? [] : ['x'], airtime: near(3, 2), maxGV: near(3, 2) },
          sc: { excitement: near(r() < 0.5 ? 5 : 8.5, 3), nausea: near(5, 4), payback: Math.round(near(21, 12)) },
          seats: r() < 0.05 ? null : { n: rows.length, rows, gSpread: r() < 0.5 ? Math.max(...g) - Math.min(...g) : r() * 0.5 } };
        api.run = x;
        for (const m of api.MISSIONS.filter(m => m.ev === 'run')) {
          const parts = api.missionParts(m), all = parts.length > 0 && parts.every(p => p.ok);
          if (all !== !!m.check(x)) wrong.push(m.id + ' ' + JSON.stringify(x));
          seen[m.id] = seen[m.id] || {}; seen[m.id][all] = true;
          for (const p of parts) if (!(p.share >= 0 && p.share <= 1) || (p.share === 1) !== p.ok || /NaN|Infinity/.test(p.text)) wrong.push(m.id + ' ' + JSON.stringify(p));
        }
      }
    }
    expect(wrong.slice(0, 3)).toEqual([]);
    for (const id in seen) expect(Object.keys(seen[id]).sort(), id + ' was seen both ways').toEqual(['false', 'true']);
  });

  it('never tells a student that 3.0 is short of 3.0', () => {
    const { missionPart } = setup();
    expect(missionPart('Airtime', 2.96, 3, 's', 1)).toMatchObject({ ok: false, text: '2.96 s, needs 3.0 s or more' });
    expect(missionPart('Push', 3.04, 3, 'g', 1, true)).toMatchObject({ ok: false, text: '3.04 g, needs 3.0 g or less' });
    expect(missionPart('Airtime', 3, 3, 's', 1).ok).toBe(true);
    expect(missionPart('Airtime', NaN, 3, 's', 1).ok).toBe(false);
  });

  it('points at the unfinished mission the last ride came nearest to', () => {
    const api = setup();
    expect(api.nearestMission()).toBe(null);
    const seats = { n: 2, rows: [{ minGV: -1, airtime: 0 }, { minGV: -1, airtime: 0 }], gSpread: 0 };
    const x = { tele: { status: 'complete', inversions: 1, violations: [], airtime: 2.8, maxGV: 5 }, sc: { excitement: 4, nausea: 1, payback: 200 }, seats };
    api.run = x;
    expect(api.nearestMission().m.id).toBe('floater');
    expect(api.nearestMission().missing.map(p => p.label)).toEqual(['Airtime']);
    api.done = { floater: 1 };
    expect(api.nearestMission().m.id).not.toBe('floater');
    x.tele.status = 'stalled';
    expect(api.nearestMission()).toBe(null);
  });
});
