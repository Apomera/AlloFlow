// Optics Lab — Light Table: a ray tracer students build with.
// The tracer is checked against textbook formulas and against its own reversed
// light, every mission against its own rules, and the page against bad saves.
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { React, ReactDOMServer, ReactDOMClient, resetStemLab, loadTool, renderTool, makeCtx } from './helpers/stem_widgets_smoke_harness.js';

const { act } = createRequire(import.meta.url)(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/test-utils'));
const FILE = 'stem_lab/stem_tool_optics.js', RAD = Math.PI / 180;
let cfg, API, E;
beforeAll(() => { resetStemLab(); cfg = loadTool(FILE, 'opticsLab'); API = window.AlloOptics.table; E = API.engine; });

const trace = (list, around = 'air', opt = {}) => E.trace(E.clean(list), around, opt);
const deg = (e) => Math.atan2(-e.dy, e.dx) / RAD;
const table = (opTable, more) => ({ opticsLab: { mode: 'lighttable', opTable, ...more } });
const solvedTable = (id, more) => table({ at: id, tables: { [id]: API.missions[id].layout }, ...more });
const sceneTable = (id, more) => table({ at: 'free', scene: id, around: API.scenes[id].around, ghosts: API.scenes[id].ghosts, tables: { free: API.scenes[id].pieces }, ...more });
const check = (id, own) => { const m = API.missions[id], all = API.all(m, E.clean(own)); return API.check(m, E.trace(all, m.around || 'air', {}).hits); };
const won = (id, own) => check(id, own).every((c) => c.ok);
function doc(html) { const el = document.createElement('div'); el.innerHTML = html; return el; }
function seeded(n) { return () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; }

describe('Light table — the light obeys the laws', () => {
  it('bends by Snell’s law and reflects at equal angles, measured from the drawn lines', () => {
    const rnd = seeded(77); let bends = 0, mirrors = 0;
    for (let n = 0; n < 300; n++) {
      const a = rnd() * 360, mat = ['water', 'acrylic', 'crown', 'flint', 'diamond'][n % 5], glass = n % 3;
      const src = { t: 'laser', id: 's', x: 60 - 45 * Math.cos((a + 5 * rnd()) * RAD), y: 36 + 30 * Math.sin(a * RAD), a, nm: 540 };
      const piece = glass ? { t: 'block', id: 'b', x: 60, y: 36, a: rnd() * 360, len: 40, thick: 14, mat } : { t: 'mirror', id: 'b', x: 60, y: 36, a: rnd() * 360, len: 50 };
      const r = trace([src, piece], 'air', { follow: { id: 's', ray: 0 } }), path = r.segs.filter((s) => s.told), step = r.story[0];
      if (step.k === 'out' || path.length < 2) continue;
      // Angles of the two drawn lines from the face they meet; the face's normal comes from the piece, not from the tracer.
      const p = piece.a * RAD, faces = [[Math.cos(p), -Math.sin(p)], [-Math.sin(p), -Math.cos(p)]];
      const unit = (s) => { const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1); return [(s.x2 - s.x1) / L, (s.y2 - s.y1) / L]; }, u = unit(path[0]), w = unit(path[1]);
      const at = [path[0].x2 - 60, path[0].y2 - 36], half = glass ? [20, 7] : [0, 25];
      const face = glass && Math.abs(Math.abs(at[0] * faces[0][0] + at[1] * faces[0][1]) - half[0]) > 1e-6 ? faces[1] : faces[0];
      const across = (v) => Math.abs(v[0] * face[1] - v[1] * face[0]), through = (v) => v[0] * face[0] + v[1] * face[1];
      if (glass) { expect(across(u)).toBeCloseTo(E.index(mat, 540) * across(w), 9); expect(Math.sign(through(u))).toBe(Math.sign(through(w))); bends++; }
      else { expect(across(u)).toBeCloseTo(across(w), 9); expect(through(u)).toBeCloseTo(-through(w), 9); mirrors++; }
    }
    expect(bends).toBeGreaterThan(100); expect(mirrors).toBeGreaterThan(50);
  });

  it('runs backwards: light sent back along its last line returns to where it started', () => {
    const rnd = seeded(4242); let checked = 0;
    const kinds = ['mirror', 'bowl', 'lens', 'glens', 'block', 'prism', 'corner', 'dome', 'ball'];
    for (let n = 0; n < 250; n++) {
      const list = Array.from({ length: 4 }, (_, i) => ({ t: kinds[Math.floor(rnd() * kinds.length)], id: 'q' + i, x: 30 + 22 * i, y: 20 + 32 * rnd(), a: Math.floor(360 * rnd()), mat: ['crown', 'flint', 'water'][i % 3], R: rnd() > 0.5 ? 40 : -30, f: rnd() > 0.5 ? 25 : -25 }));
      const y = 24 + 24 * rnd(), out = trace([{ t: 'laser', id: 's', x: 4, y, a: 0, nm: 590 }, ...list], 'air', { follow: { id: 's', ray: 0 } });
      const end = out.ends[0]; if (!end || end.hops < 1 || end.hops > 14 || list.some((p) => E.kinds[p.t].glass && E.inside(E.clean([p])[0], 4, y))) continue;
      const last = out.segs[out.segs.length - 1];
      const back = trace([{ t: 'laser', id: 's', x: last.x2, y: last.y2, a: deg({ dx: -end.dx, dy: -end.dy }), nm: 590 }, ...list]).segs;
      // The start need not be at the table's edge, so look for a line that passes through it.
      const near = Math.min(...back.map((s) => { const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1), t = Math.max(0, Math.min(L, ((4 - s.x1) * (s.x2 - s.x1) + (y - s.y1) * (s.y2 - s.y1)) / L)); return Math.hypot(4 - s.x1 - t * (s.x2 - s.x1) / L, y - s.y1 - t * (s.y2 - s.y1) / L); }));
      expect(near, JSON.stringify(list)).toBeLessThan(0.02); checked++;
    }
    expect(checked).toBeGreaterThan(80);
  });

  it('never makes light: what leaves is at most what the lamp sent', () => {
    const rnd = seeded(9);
    for (let n = 0; n < 60; n++) {
      const r = trace([{ t: 'laser', x: 4, y: 36, a: 0 }, { t: 'split', x: 30, y: 36, a: 30 }, { t: 'ball', x: 60, y: 36 + 10 * rnd(), len: 26, mat: 'flint' }, { t: 'block', x: 96, y: 36, a: 360 * rnd() }], 'air', { ghosts: true });
      const total = r.ends.reduce((s, e) => s + e.I, 0); expect(total).toBeLessThanOrEqual(1 + 1e-9); expect(total).toBeGreaterThan(0.75);
    }
  });

  it('focuses where the mirror and lensmaker formulas say, near the axis', () => {
    const meetX = (p, nm = 590) => E.meet(trace([{ t: 'beam', x: 6, y: 36, count: 3, wide: 2, nm }, p]).ends);
    expect(80 - meetX({ t: 'bowl', x: 80, y: 36, a: 180, R: 60, len: 20 }).x).toBeCloseTo(30, 1);
    expect(meetX({ t: 'lens', x: 40, y: 36, f: 25 }).x).toBeCloseTo(65, 6);
    const behind = meetX({ t: 'lens', x: 60, y: 36, f: -25 }); expect(behind.state).toBe('virtual'); expect(behind.x).toBeCloseTo(35, 6);
    for (const R of [30, 60, -50]) {
      const n = E.index('crown', 590), lens = { t: 'glens', x: 50, y: 36, R, len: 6 }, thick = 2 * (R > 0 ? Math.abs(R) - Math.sqrt(R * R - 9) + 0.3 : 0.4);
      const f = 1 / ((n - 1) * (2 / R - (n - 1) * thick / (n * R * R))), principal = f * (n - 1) * thick / (n * R);     // thick-lens formula
      expect(meetX(lens).x - 50, 'R ' + R).toBeCloseTo(f - principal + thick / 2, 0);
    }
  });

  it('gives the least prism deviation, the grating angles and the rainbow angles of the textbooks', () => {
    const n = E.index('flint', 590); let least = 999;
    for (let a = 0; a < 120; a += 0.5) { const r = trace([{ t: 'laser', x: 10, y: 44, nm: 590 }, { t: 'prism', x: 50, y: 36, a, len: 40, mat: 'flint' }], 'air', { follow: { id: 'p0', ray: 0 } }); if (r.story.length === 3 && r.story[1].k === 'bend') least = Math.min(least, Math.abs(deg(r.ends[0]))); }
    expect(least).toBeCloseTo(2 * Math.asin(n / 2) / RAD - 60, 1);
    const g = trace([{ t: 'laser', x: 10, y: 36, nm: 633 }, { t: 'grating', x: 40, y: 36, lines: 600 }]).ends.map((e) => +deg(e).toFixed(3)).sort((a, b) => a - b);
    expect(g).toEqual([-2, -1, 0, 1, 2].map((m) => +(Math.asin(m * 0.633 * 0.6) / RAD).toFixed(3)));
    for (const nm of [650, 430]) {
      let steep = 0;
      for (let b = 8; b < 12; b += 0.05) trace([{ t: 'laser', x: 1, y: 36 - b, nm }, { t: 'ball', x: 60, y: 36, len: 24, mat: 'water' }], 'air', { ghosts: true }).ends.forEach((e) => { if (e.hops === 3 && e.dx < 0) steep = Math.max(steep, Math.atan2(e.dy, -e.dx) / RAD); });
      const w = E.index('water', nm), i = Math.acos(Math.sqrt((w * w - 1) / 3)), bow = 4 * Math.asin(Math.sin(i) / w) - 2 * i;
      expect(steep).toBeCloseTo(bow / RAD, 1);
    }
  });

  it('brings every path to a focus at the same moment, through ideal and real glass', () => {
    for (const [lens, screen, slack] of [[{ t: 'lens', x: 60, y: 36, f: 30, len: 20 }, 90, 1e-9], [{ t: 'glens', x: 60, y: 36, R: 60, len: 20 }, 117.5, 0.01], [{ t: 'bowl', x: 100, y: 36, a: 180, R: 90, len: 20 }, 55, 0.01]]) {
      const times = trace([{ t: 'beam', x: 6, y: 36, count: 5, wide: 8, nm: 590 }, lens, { t: 'screen', id: 'k', x: screen, y: 36, a: 180, len: 2 }]).hits.k.filter((e) => lens.t !== 'bowl' || Math.abs(e.heading) > 90).map((e) => e.t);
      expect(times.length).toBeGreaterThan(1); expect(Math.max(...times) - Math.min(...times), lens.t).toBeLessThan(slack);
    }
  });

  it('makes glass vanish in oil of the same index, and only there', () => {
    const list = [{ t: 'beam', id: 's', x: 6, y: 36, count: 9, wide: 20 }, { t: 'ball', x: 60, y: 36, len: 26 }];
    expect(trace(list, 'oil', { ghosts: true }).ends.every((e) => e.dy === 0 && e.I === 1)).toBe(true);
    expect(trace(list, 'air', { ghosts: true }).ends.length).toBeGreaterThan(9);
  });
});

describe('Light table — missions', () => {
  it('lists every mission once, and every one is unsolved until its own layout solves it', () => {
    expect(API.groups.flatMap((g) => g.list).sort()).toEqual(Object.keys(API.missions).sort()); expect(Object.keys(API.missions)).toHaveLength(16);
    for (const [id, m] of Object.entries(API.missions)) {
      expect(won(id, []), id + ' must not start solved').toBe(false); expect(won(id, m.layout), id + ' layout').toBe(true);
      const used = {}; m.layout.forEach((p) => { used[p.t] = (used[p.t] || 0) + 1; expect(used[p.t], id).toBeLessThanOrEqual(m.parts[p.t] || 0); });
      expect(E.clean(m.layout).map((p) => m.layout.map((q) => q).length)).toHaveLength(m.layout.length);
      m.layout.forEach((p, i) => { const c = E.clean([p])[0]; Object.keys(p).forEach((k) => expect(c[k], id + ' ' + k + ' is a value the sliders can reach').toBe(p[k])); });
      // Every part matters: take any one away and the mission is open again.
      m.layout.forEach((_, i) => expect(won(id, m.layout.filter((q, j) => j !== i)), id + ' without part ' + (i + 1)).toBe(false));
    }
  });

  it('asks fair questions: one right answer, not always in the same place or the longest', () => {
    const place = [0, 0, 0]; let longest = 0;
    for (const [id, m] of Object.entries(API.missions)) {
      const c = m.choices(), i = c.findIndex((q) => q.id === m.answer); expect(c).toHaveLength(3); expect(i, id).toBeGreaterThanOrEqual(0); place[i]++;
      if (c.every((q, j) => j === i || q.label.length < c[i].label.length)) longest++;
      expect(m.hints()).toHaveLength(2); expect(m.why().length).toBeGreaterThan(80);
    }
    expect(Math.min(...place)).toBeGreaterThanOrEqual(4); expect(longest).toBeLessThanOrEqual(5);
  });

  it('cannot be cheated with extra or forbidden parts in a saved table', () => {
    const own = API.own(API.state({ opTable: { at: 'bend', tables: { bend: [{ t: 'target', id: 't1', x: 60, y: 54, a: 180, len: 40 }, { t: 'mirror', id: 's1' }, { t: 'mirror', id: 'a', x: 1 }, { t: 'mirror', id: 'b', x: 2 }, { t: 'lens' }] } } }), 'bend');
    expect(own.map((p) => p.t)).toEqual(['mirror']);
  });

  it('gives credit through the quest for six different missions', () => {
    const q = cfg.questHooks.find((x) => x.id === 'op_light_table'), ids = Object.keys(API.missions), done = (n, v = true) => ({ opTable: { done: Object.fromEntries(ids.slice(0, n).map((k) => [k, v])) } });
    expect(q.check({})).toBe(false); expect(q.check(done(5))).toBe(false); expect(q.check(done(16, 'yes'))).toBe(false); expect(q.check(done(6))).toBe(true); expect(q.check({ opTable: { done: { a: true, b: true, c: true, d: true, e: true, f: true } } })).toBe(false);
  });
});

describe('Light table — ready-made tables show what their notes say', () => {
  const run = (id) => { const s = API.scenes[id]; return trace(s.pieces, s.around || 'air', { ghosts: s.ghosts, follow: { id: 'p0', ray: 0 } }); };
  const at = (r, nm) => { const h = Object.values(r.hits).flat().filter((q) => q.nm === nm && q.I > 0.1).map((q) => q.at); return h.reduce((a, b) => a + b, 0) / h.length; };
  it('half disk: the beam bends once only, at the flat face', () => { const s = run('disk').story; expect(s.map((q) => q.k)).toEqual(['bend', 'bend', 'out']); expect(s[0].inDeg).toBeCloseTo(0, 6); expect(s[1].inDeg).toBeCloseTo(25, 6); });
  it('raindrop: the returning light lands on the screen with red and violet apart', () => {
    const h = run('raindrop').hits.p2, mid = (nm) => { const q = h.filter((e) => e.nm === nm); return q.reduce((a, b) => a + b.at, 0) / q.length; };
    expect(h.length).toBeGreaterThan(20); expect(Math.abs(mid(650) - mid(430))).toBeGreaterThan(0.6);
  });
  it('spectrometer: each color lands at one place whatever ray it came from', () => {
    const r = run('spectrometer'), spots = E.white.map((nm) => r.hits.p4.filter((q) => q.nm === nm));
    spots.forEach((s) => { expect(s.length).toBeGreaterThan(2); expect(Math.max(...s.map((q) => q.at)) - Math.min(...s.map((q) => q.at))).toBeLessThan(0.1); });
    const order = spots.map((s) => s[0].at); expect([...order].sort((a, b) => a - b)).toEqual(order[0] < order[6] ? order : [...order].reverse()); expect(Math.abs(order[0] - order[6])).toBeGreaterThan(3);
  });
  it('two glasses: colors meet at least five times closer than with the first lens alone', () => {
    const focus = (list, nm) => E.meet(trace([{ ...list[0], nm }, ...list.slice(1, -1)]).ends).x, two = API.scenes.doublet.pieces, one = [two[0], two[1], two[3]];
    const gap = (l) => Math.abs(focus(l, 650) - focus(l, 430)); expect(gap(one)).toBeGreaterThan(5 * gap(two));
    expect(Math.abs(focus(two, 540) - two[3].x)).toBeLessThan(1);
  });
  it('real lens: outer rays cross at least 3 cm before inner rays', () => { const s = API.scenes.edges.pieces, x = (w) => E.meet(trace([{ ...s[0], count: 3, wide: w }, s[1]]).ends.filter((e) => Math.abs(e.dy) > 1e-9)).x; expect(x(2) - x(21)).toBeGreaterThan(3); });
  it('Galileo: a parallel beam comes out three times narrower, and a 2° tilt becomes 6°', () => {
    const s = API.scenes.galileo.pieces, r = trace(s), ys = r.ends.map((e) => e.y); expect(E.meet(r.ends).state).toBe('parallel'); expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(6, 6);
    const tilted = trace([{ ...s[0], a: 2 }, ...s.slice(1)]).ends.filter((e) => e.hops === 2).map((e) => Math.tan(deg(e) * RAD) / Math.tan(2 * RAD)); expect(tilted.length).toBeGreaterThan(3); tilted.forEach((q) => expect(q).toBeCloseTo(3, 6));
  });
  it('pinhole: the upper lamp lands below the lower one', () => { const h = run('pinhole').hits.p3, up = (src) => h.find((q) => q.src === src).at; expect(up('p0') * up('p1')).toBeLessThan(0); const y = (src) => 36 - up(src) * Math.cos(Math.PI); expect(y('p0')).toBeGreaterThan(y('p1')); });
  it('cooker: the middle rays cross at half the radius', () => { const s = API.scenes.cooker.pieces, m = E.meet(trace([{ ...s[0], count: 3, wide: 2 }, s[1]]).ends); expect(s[1].x - m.x).toBeCloseTo(s[1].R / 2, 1); });
  it('color fringes: violet focuses at least 1 cm closer than red', () => { const s = API.scenes.fringes.pieces, x = (nm) => E.meet(trace([{ ...s[0], nm }, s[1]]).ends).x; expect(x(650) - x(430)).toBeGreaterThan(1); expect(s[2].x).toBeGreaterThan(x(430) - 1); expect(s[2].x).toBeLessThan(x(650) + 2); });
});

describe('Light table — page, saving and hostile saves', () => {
  it('is reachable from the tabs, quick buttons and home', () => {
    const home = doc(renderTool('opticsLab', { opticsLab: { mode: 'home' } })); expect(home.querySelector('#op-tab-lighttable')).not.toBeNull();
    for (const sel of ['.op-starter-chip', '.opticslab-topic-shortcut']) expect([...home.querySelectorAll(sel)].map((b) => b.textContent).join('|')).toContain('Light Table');
  });

  it('draws every mission and scene without broken numbers, and marks solved ones', () => {
    for (const id of Object.keys(API.missions)) {
      const open = renderTool('opticsLab', table({ at: id })), full = renderTool('opticsLab', solvedTable(id));
      expect(open).not.toMatch(/NaN|Infinity|undefined|\[object/); expect(full).not.toMatch(/NaN|Infinity|undefined|\[object/);
      expect(doc(open).querySelector('[data-opt-won]'), id).toBeNull(); expect(doc(full).querySelector('[data-opt-won]'), id).not.toBeNull();
      expect(doc(full).querySelectorAll('[data-opt-check="open"]'), id).toHaveLength(0);
      expect(doc(open).querySelector('[data-opt-mission] [data-opt-choice]'), id).toBeNull();     // the question waits for the build
    }
    for (const id of Object.keys(API.scenes)) { const html = renderTool('opticsLab', sceneTable(id)); expect(html, id).not.toMatch(/NaN|Infinity|undefined|\[object/); expect(doc(html).querySelector('[data-opt-notes="' + id + '"]')).not.toBeNull(); }
  }, 90000);

  it('survives hostile saved tables', () => {
    const junk = [null, 5, 'x', {}, { t: '__proto__' }, { t: 'constructor' }, { t: 'lens', f: NaN, x: 'a', len: -5 }, { t: 'glens', R: 0, len: 1e9 }, { t: 'beam', count: 1e9, wide: Infinity, nm: 'red' }, { t: 'prism', mat: 'toString', id: {} }, { t: 'lamp', count: 2.5, nm: -4 }, { t: 'grating', lines: 1e7, a: -725 }];
    for (const bad of [null, 'x', [], 7, { at: 'x' }, { at: '__proto__' }, { at: 'free', tables: 'x' }, { at: 'free', tables: { free: junk } }, { at: 'bend', tables: { bend: junk }, hints: { bend: 1e9 }, asked: { bend: {} }, done: 4 }, { at: 'free', scene: 'constructor', around: 'lava', tables: { free: junk } }]) {
      const html = renderTool('opticsLab', table(bad)); expect(html).toContain('data-opt-svg'); expect(html, JSON.stringify(bad)).not.toMatch(/NaN|Infinity|undefined|\[object/);
    }
    E.clean(junk).forEach((p) => Object.values(p).forEach((v) => { if (typeof v === 'number') expect(Number.isFinite(v)).toBe(true); }));
    expect(E.clean(Array.from({ length: 500 }, () => ({ t: 'laser' }))).length).toBeLessThan(30); expect(new Set(E.clean([{ t: 'laser', id: 'a' }, { t: 'laser', id: 'a' }]).map((p) => p.id)).size).toBe(2);
  });

  it('stays quick and finite on random crowded tables', () => {
    const rnd = seeded(31337), kinds = Object.keys(E.kinds); let worst = 0;
    for (let n = 0; n < 60; n++) {
      const list = Array.from({ length: 16 }, () => { const t = kinds[Math.floor(rnd() * kinds.length)], p = { t, x: 120 * rnd(), y: 72 * rnd(), a: 360 * rnd(), nm: 0, mat: Object.keys({ water: 1, flint: 1, diamond: 1 })[Math.floor(3 * rnd())] }; Object.entries(E.kinds[t].set).forEach(([k, s]) => { p[k] = s[0] + rnd() * (s[1] - s[0]); }); return p; });
      const t0 = performance.now(), r = trace(list, 'air', { ghosts: true }); worst = Math.max(worst, performance.now() - t0);
      expect(r.segs.length).toBeLessThanOrEqual(5000); r.segs.forEach((s) => { if (!Number.isFinite(s.x2 + s.y2 + s.I + s.t)) throw new Error('broken ray ' + JSON.stringify(s)); });
    }
    expect(worst).toBeLessThan(2500);
  });

  it('table codes carry a build to a classmate and refuse anything else', () => {
    const list = E.clean(API.scenes.spectrometer.pieces), code = API.toCode(list, 'water', true), back = API.fromCode(' ' + code.slice(0, 30) + '\n' + code.slice(30));
    const bare = (l) => l.map(({ id, fixed, ...p }) => p); expect(bare(back.pieces)).toEqual(bare(list)); expect([back.around, back.ghosts]).toEqual(['water', true]);
    for (const bad of ['', 'LT1.', 'LT1.%%%', 'hello', null, 'LT1.' + btoa('[]'), 'LT1.' + btoa('{"p":[{"t":"bomb"}]}'), 'LT1.' + 'A'.repeat(20000), code.slice(0, 40)]) expect(API.fromCode(bad), String(bad).slice(0, 20)).toBeNull();
  });

  async function live(start, body, over = {}) {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab;
    const host = document.body.appendChild(document.createElement('div')), root = ReactDOMClient.createRoot(host), box = { host };
    function Host() { const [data, set] = React.useState(start); box.data = data; return cfg.render(makeCtx({ toolData: data, setToolData: set, labToolData: data, setLabToolData: set, ...over })); }
    box.q = (s) => host.querySelector(s); box.click = (s) => act(async () => { box.q(s).click(); });
    box.slide = (k, v) => act(async () => { const el = box.q('[data-opt-control="' + k + '"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); });
    box.key = (s, key, shiftKey) => act(async () => { box.q(s).dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true })); });
    box.point = (s, type, x, y) => act(async () => { const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y }); e.pointerId = 1; box.q(s).dispatchEvent(e); });
    box.table = () => box.data.opticsLab.opTable;
    await act(async () => { root.render(React.createElement(Host)); }); await body(box); await act(async () => { root.unmount(); }); host.remove();
  }

  it('a mission can be built, solved, explained, saved and followed by the next', async () => {
    const awardXP = vi.fn();
    await live(table(undefined), async (p) => {
      await p.click('[data-opt-add="mirror"]'); await p.slide('x', 78); await p.slide('up', 18);
      expect(p.q('[data-opt-won]')).toBeNull(); expect(awardXP).not.toHaveBeenCalled();
      await p.slide('a', 135); expect(p.q('[data-opt-won]')).not.toBeNull(); expect(awardXP).toHaveBeenCalledTimes(1); expect(p.table().done).toEqual({ bend: true });
      await p.click('[data-opt-choice="one"]'); expect(p.q('[data-opt-why]').getAttribute('data-opt-why')).toBe('wrong');
      await p.click('[data-opt-choice="two"]'); expect(p.table().asked.bend).toBe('one');       // no second pick without trying again
      const store = [window.localStorage, window.sessionStorage].map((s) => s && s.getItem('opticsLab.state.v1')).find(Boolean); expect(JSON.parse(store).opTable.done.bend).toBe(true);
      await p.slide('a', 0); expect(p.q('[data-opt-won]')).toBeNull(); expect(p.q('[data-opt-choice]')).not.toBeNull();   // solved once stays solved
      await p.slide('a', 135); expect(awardXP).toHaveBeenCalledTimes(1);
      await p.click('[data-opt-next]'); expect(p.table().at).toBe('periscope'); await p.click('[data-opt-more]'); await p.click('[data-opt-more]'); await p.click('[data-opt-more]');
      expect(p.host.querySelectorAll('[data-opt-hint]')).toHaveLength(3); expect(p.q('[data-opt-more]')).toBeNull(); expect(p.q('[data-opt-hint="3"]').textContent).toContain('across 40 cm, up 12 cm, turned to 135°');
      await p.click('[data-opt-menu]'); await p.click('[data-opt-go="bend"]'); expect(p.table().tables.bend).toHaveLength(1);
    }, { awardXP });
  });

  it('parts move with the mouse and the keyboard, and undo brings them back', async () => {
    await live(table({ at: 'free', tables: { free: [{ t: 'mirror', id: 'm1', x: 60, y: 36, a: 0 }, { t: 'laser', id: 'm2', x: 10, y: 36 }] } }), async (p) => {
      const g = '[data-opt-piece="m1"]', svg = p.q('[data-opt-svg]'), now = () => p.table().tables.free[0]; svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1200, height: 720 });
      await p.point(g, 'pointerdown', 600, 360); await p.point(g, 'pointermove', 700, 303); expect(now().x).toBe(60); expect(p.q(g).getAttribute('transform')).toContain('translate(501.67 218.58');   // drawn at once, saved on release
      await p.point(g, 'pointerup', 700, 303); expect(now()).toMatchObject({ x: 70, y: 30.5, a: 0 });
      const knob = '[data-opt-turn]'; await p.point(knob, 'pointerdown', 790, 305); await p.point(knob, 'pointermove', 700, 200); await p.point(knob, 'pointerup', 700, 200); expect(now().a).toBe(90);
      await p.key(g, 'ArrowLeft'); await p.key(g, 'ArrowUp', true); await p.key(g, ']'); await p.key(g, '{'); expect(now()).toMatchObject({ x: 69.5, y: 25.5, a: 104 });
      for (let i = 0; i < 6; i++) await p.click('[data-opt-undo]'); expect(now()).toMatchObject({ x: 60, y: 36, a: 0 });
      await p.key(g, 'Delete'); expect(p.table().tables.free).toHaveLength(1); await p.click('[data-opt-undo]'); expect(p.table().tables.free).toHaveLength(2);
    });
  });

  it('fixed parts cannot be dragged, turned or deleted', async () => {
    await live(table({ at: 'bend' }), async (p) => {
      const g = '[data-opt-piece="s1"]', where = p.q(g).getAttribute('transform'); await p.point(g, 'pointerdown', 10, 10); await p.point(g, 'pointermove', 300, 300); await p.point(g, 'pointerup', 300, 300);
      await p.key(g, 'ArrowUp'); await p.key(g, '['); await p.key(g, 'Delete'); expect(p.q(g).getAttribute('transform')).toBe(where); expect(p.q('[data-opt-turn]')).toBeNull(); expect(p.q('[data-opt-remove]')).toBeNull();
    });
  });

  it('focal length and radius step across zero instead of sticking', async () => {
    await live(table({ at: 'free', tables: { free: [{ t: 'lens', id: 'm1', x: 60, y: 36, f: 5 }, { t: 'glens', id: 'm2', x: 80, y: 36, len: 24, R: -12.5 }] } }), async (p) => {
      await p.click('[data-opt-pick="m1"]'); await p.slide('f', 4); expect(p.table().tables.free[0].f).toBe(-5); await p.slide('f', -4); expect(p.table().tables.free[0].f).toBe(5);
      await p.click('[data-opt-pick="m2"]'); await p.slide('R', -12); expect(p.table().tables.free[1].R).toBe(12.5);
    });
  });

  it('flash of light: the clock moves the light, and motion off removes Play but keeps the slider', async () => {
    await live(sceneTable('edges'), async (p) => {
      const time = (v) => act(async () => { const el = p.q('[data-opt-time]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); });
      expect(p.q('[data-opt-front]')).toBeNull(); await time(20); expect(p.q('[data-opt-front]')).not.toBeNull(); const early = p.q('[data-opt-light]').innerHTML; await time(40); expect(p.q('[data-opt-light]').innerHTML).not.toBe(early);
      await p.click('[data-opt-steady]'); expect(p.q('[data-opt-clock]').getAttribute('data-opt-clock')).toBe('off');
    });
    delete window.__alloflowOpticsLab; window.localStorage?.clear?.(); window.sessionStorage?.clear?.();
    const still = doc(renderTool('opticsLab', sceneTable('edges'))), off = sceneTable('edges'); off.opticsLab.opMotionEnabled = false; const el = doc(renderTool('opticsLab', off));
    expect(still.querySelector('[data-opt-play]')).not.toBeNull(); expect(el.querySelector('[data-opt-play]')).toBeNull(); expect(el.querySelector('[data-opt-time]')).not.toBeNull();
  });

  it('keeps labels, sizes and names usable: no nameless control, no text under 10 px in the table', () => {
    for (const state of [table({ at: 'free' }), table({ at: 'unmix' }), solvedTable('newton', { done: { newton: true } })]) {
      const el = doc(renderTool('opticsLab', state)).querySelector('[data-opt-table]');
      el.querySelectorAll('button').forEach((b) => { expect(b.textContent.trim().length).toBeGreaterThan(1); expect(parseFloat(b.style.minHeight)).toBeGreaterThanOrEqual(44); });
      el.querySelectorAll('input, textarea').forEach((i) => expect(i.closest('label') || el.querySelector('label[for="' + i.id + '"]'), i.outerHTML).toBeTruthy());
      el.querySelectorAll('[aria-labelledby]').forEach((n) => n.getAttribute('aria-labelledby').split(' ').forEach((id) => expect(el.querySelector('#' + id), id).not.toBeNull()));
      const ids = [...el.querySelectorAll('[id]')].map((n) => n.id); expect(new Set(ids).size).toBe(ids.length);
    }
  });

  describe('translation', () => {
    const words = JSON.parse(readFileSync(resolve(process.cwd(), 'i18n_src/en/stem/optics.json'), 'utf8')).optics;
    const fake = (s) => s.replace(/\{\w+\}|[a-z]|[A-Z]/g, (c) => c.length > 1 ? c : String.fromCharCode(c.charCodeAt(0) + 0x3cf)) + 'ж'.repeat(Math.ceil(s.length * 0.35));
    const asked = new Set(), t = (key, fb) => { const k = key.replace('stem.optics.', ''), w = words[k]; asked.add(k); return w ? fake(w) : fb; };
    const show = (state) => doc(ReactDOMServer.renderToStaticMarkup(React.createElement(() => cfg.render(makeCtx({ toolData: state, labToolData: state, t }))))).querySelector('[data-opt-table]');
    const english = (s) => (s.replace(/\b(sin|cm|mm|nm|ns|rad)\b/g, '').match(/[A-Za-z]{3,}|\{\w*\}/g) || []), left = {};
    const note = (where, el) => { el.querySelectorAll('[aria-label],[aria-valuetext],[title]').forEach((e) => ['aria-label', 'aria-valuetext', 'title'].forEach((a) => english(e.getAttribute(a) || '').forEach((w) => { (left[w] = left[w] || new Set()).add(where); }))); english(el.innerHTML.replace(/<textarea[^]*?<\/textarea>/g, ' ').replace(/<[^>]*>/g, ' ').replace(/&\w+;/g, ' ')).forEach((w) => { (left[w] = left[w] || new Set()).add(where); }); };

    it('leaves no English on the page, in any mission, scene, hint, step or message', async () => {
      const said = []; show(table({}));
      for (const id of Object.keys(API.missions)) {
        note(id, show(table({ at: id, hints: { [id]: 3 } }))); note(id, show(table({ at: id, hints: { [id]: 1 } }))); note(id, show(table({ at: id, hints: { [id]: 2 } })));
        for (const c of API.missions[id].choices()) note(id + ' solved', show(solvedTable(id, { done: { [id]: true }, asked: { [id]: c.id } })));
      }
      note('all done', show(solvedTable('bend', { done: Object.fromEntries(Object.keys(API.missions).map((k) => [k, true])) })));
      for (const id of Object.keys(API.scenes)) note(id, show(sceneTable(id)));
      // The wrong angle, a stray color, and a block of light too busy to draw.
      note('off', show(table({ at: 'periscope', tables: { periscope: [{ t: 'mirror', x: 40, y: 60, a: 109, len: 60 }] } }))); note('off', show(table({ at: 'sidestep', tables: { sidestep: [{ t: 'block', x: 60, y: 32, a: 0, mat: 'crown', len: 20, thick: 40 }] } })));
      note('stray', show(table({ at: 'onecolor', tables: { onecolor: [{ t: 'grating', x: 40, y: 36, len: 10, lines: 600 }] } })));
      note('searchlight', show(table({ at: 'searchlight', tables: { searchlight: [{ t: 'lens', x: 45, y: 36, f: 20, len: 30 }] } })));
      const busy = Array.from({ length: 6 }, (_, i) => ({ t: 'lamp', x: 20 * i + 10, y: 36, count: 41, fan: 360, nm: 0 })).concat(Array.from({ length: 6 }, (_, i) => ({ t: 'ball', x: 20 * i + 16, y: 20, mat: 'diamond' })));
      const full = show(table({ at: 'free', ghosts: true, tables: { free: busy } })); note('busy', full); expect(full.textContent).toContain(fake('There is too much light to draw it all. Use fewer rays or turn off the faint reflections.'));
      note('many steps', show(table({ at: 'pipe', tables: { pipe: [{ t: 'block', x: 58, y: 36, len: 100, thick: 2, mat: 'acrylic' }] } })));
      note('empty', show(table({ at: 'free', tables: { free: [] } }))); note('two lamps', show(sceneTable('pinhole')));
      const still = sceneTable('edges'); still.opticsLab.opMotionEnabled = false; note('still', show(still));
      // Every part, with its settings open; every button's message.
      await live(table({ at: 'free', tables: { free: [] } }), async (p) => {
        const panel = () => p.q('[data-opt-table]');
        for (const kind of Object.keys(E.kinds).filter((k) => k !== 'target')) { await p.click('[data-opt-add="' + kind + '"]'); note('part ' + kind, panel()); await p.click('[data-opt-remove]'); }
        await p.click('[data-opt-menu]'); note('menu', panel()); await p.click('[data-opt-around="water"]'); note('water', panel()); await p.click('[data-opt-load]'); note('bad code', panel());
        await p.click('[data-opt-scene="disk"]'); await p.click('[data-opt-make]'); note('code', panel()); await p.click('[data-opt-load]'); note('loaded', panel()); await p.click('[data-opt-play]'); note('playing', panel());
        await p.click('[data-opt-go="bend"]'); await p.click('[data-opt-pick="s1"]'); note('fixed', panel()); await p.click('[data-opt-pick="t1"]'); note('fixed', panel()); await p.click('[data-opt-add="mirror"]'); await p.slide('x', 78); await p.slide('up', 18); await p.slide('a', 135); await p.click('[data-opt-choice="half"]'); note('done', panel()); await act(async () => { [...panel().querySelectorAll('button')].find((b) => b.textContent === fake('Try the question again')).click(); }); await p.click('[data-opt-choice="two"]'); note('right', panel());
      }, { t, awardXP: (n, w) => said.push(w) });
      expect(said).toEqual([fake('Light table — {title}').replace('{title}', fake('Around the corner'))]);
      expect(Object.entries(left).map(([w, at]) => w + ' in ' + [...at].slice(0, 3))).toEqual([]);
    }, 60000);

    it('has no registered light-table string that nothing ever shows', () => {
      expect(Object.keys(words).filter((k) => /^ops_(table|lt|scene)_/.test(k) && !asked.has(k))).toEqual([]);
    });
  });
});
