// Optics Lab — AP Workshop: data labs with a hidden unknown, and free-response
// questions with scoring guides. A careful student must always be able to get the
// right answer, and a careless one must be told what went wrong.
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { React, ReactDOMServer, ReactDOMClient, resetStemLab, loadTool, renderTool, makeCtx } from './helpers/stem_widgets_smoke_harness.js';

const { act } = createRequire(import.meta.url)(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/test-utils'));
const FILE = 'stem_lab/stem_tool_optics.js', RAD = Math.PI / 180;
let cfg, A;
beforeAll(() => { resetStemLab(); cfg = loadTool(FILE, 'opticsLab'); A = window.AlloOptics.workshop; });
const doc = (html) => { const el = document.createElement('div'); el.innerHTML = html; return el; };
const state = (w) => ({ opticsLab: { mode: 'apworkshop', opWorkshop: w } });
const page = (w) => doc(renderTool('opticsLab', state(w)));
const axis = (L, id) => L.axes.find((a) => a.id === id);
const spread = (L, n) => Array.from({ length: n }, (_, i) => +(L.dial.min + Math.round((L.dial.max - L.dial.min) * i / (n - 1) / L.dial.step) * L.dial.step).toFixed(4));
function student(id, seed, h, v, n = 7) {
  const L = A.labs[id], rows = spread(L, n).map((x, i) => [x, A.reading(id, seed, i, x)]), fit = A.fit(rows.map((r) => [axis(L, h).f(r[0], r[1]), axis(L, v).f(r[0], r[1])]));
  return { seed, n, rows, h, v, line: [fit.icpt, fit.slope], route: '' };
}
// 1 = perfectly straight. Uses readings without any error.
function straightness(id, seed, h, v) {
  const L = A.labs[id], t = A.truth(id, seed), pts = spread(L, 12).map((x) => { const y = L.exact(t, x); return [axis(L, h).f(x, y), axis(L, v).f(x, y)]; }), f = A.fit(pts);
  if (!f) return 0;
  const mean = pts.reduce((s, p) => s + p[1], 0) / pts.length, miss = pts.reduce((s, p) => s + (p[1] - f.icpt - f.slope * p[0]) ** 2, 0), all = pts.reduce((s, p) => s + (p[1] - mean) ** 2, 0);
  return all < 1e-20 ? 0 : 1 - miss / all;
}

describe('AP Workshop — the data labs', () => {
  it('readings follow the physics, worked out separately here', () => {
    const own = {
      slits: (t, x) => 10 * (x * t / 0.25e-3) * 1000, liquid: (t, x) => Math.asin(Math.sin(x * RAD) / t) / RAD, disc: (t, x) => Math.asin(x * 1e-9 / t) / RAD,
      lamp: (t, x) => t / (4 * Math.PI * x ** 2), lens: (t, x) => { const f = t * 100; return f * x / (x - f); }, speed: (t, x) => { const trip = 2 * x * 1000 / t; return 0.5 / 720 / trip; },
      // Tube: a quarter wave fits, 1.2 cm of it outside the tube. Planck: eV = hc/λ − φ for cesium.
      // Hollow mirror: focal length = half of the radius, and |M| = dᵢ/dₒ from the mirror equation.
      bowl: (t, x) => { const f = t * 100 / 2; return 1 / (1 / f - 1 / x) / x; },
      tube: (t, x) => 100 * (t / x / 4 - 0.012), planck: (t, x) => (t * 299792458 / (x * 1e-9) - 2.1 * 1.602176634e-19) / 1.602176634e-19,
    };
    expect(A.labOrder.slice().sort()).toEqual(Object.keys(own).sort()); expect(Object.keys(A.labs).sort()).toEqual(Object.keys(own).sort());
    for (const id of A.labOrder) for (const seed of [1, 7, 99, 12345, 40000001, 73456789, 98765432]) for (const x of spread(A.labs[id], 9)) {
      const L = A.labs[id], t = A.truth(id, seed), y = own[id](t, x);
      expect(L.exact(t, x) / y, id).toBeCloseTo(1, 6); expect(Math.abs(A.reading(id, seed, 3, x) - y), id).toBeLessThanOrEqual(2.5 * L.error(y) + 0.51 * 10 ** -L.read.digits);
    }
  });

  it('measurement error is repeatable, centered on zero and bell-shaped', () => {
    const all = Array.from({ length: 6000 }, (_, i) => A.noise(1 + (i % 60) * 977, Math.floor(i / 60))), mean = all.reduce((a, b) => a + b) / all.length, sd = Math.sqrt(all.reduce((s, x) => s + (x - mean) ** 2, 0) / all.length);
    expect(Math.abs(mean)).toBeLessThan(0.05); expect(sd).toBeGreaterThan(0.88); expect(sd).toBeLessThan(1.05); expect(all.filter((x) => Math.abs(x) < 1).length / 6000).toBeCloseTo(0.68, 1);
    expect(A.reading('lens', 5, 2, 40)).toBe(A.reading('lens', 5, 2, 40)); expect(new Set([0, 1, 2, 3, 4, 5].map((i) => A.reading('lens', 5, i, 40))).size).toBeGreaterThan(2);
  });

  it('the pairs of axes called straight are straight, and no straight pair is left out', () => {
    for (const id of A.labOrder) { const L = A.labs[id];
      for (const h of L.axes) for (const v of L.axes) {
        const listed = L.lines.some((q) => q.h === h.id && q.v === v.id), r = Math.min(...[2, 31, 404].map((seed) => straightness(id, seed, h.id, v.id)));
        if (listed) expect(r, id + ' ' + h.name + ' / ' + v.name).toBeGreaterThan(0.999999);
        else if (h !== v && (h.of !== v.of || h.of === 'xy')) expect(r, id + ' ' + h.name + ' / ' + v.name).toBeLessThan(0.99999);
      }
      for (const q of L.lines) expect(L.routes.some((r) => r.id === q.route)).toBe(true);
    }
  });

  it('a careful student finds the unknown with every straight pair of axes', () => {
    for (const id of A.labOrder) for (const q of A.labs[id].lines) {
      let good = 0; const N = 80, off = [];
      for (let s = 1; s <= N; s++) { const J = A.judge(id, { ...student(id, s * 131, q.h, q.v, 8), route: q.route }); if (J.why === 'good') good++; off.push(Math.abs(J.off)); expect(J.best / J.value).toBeCloseTo(1, 6); }
      expect(good / N, id + ' ' + q.h + '/' + q.v + ' worst ' + Math.max(...off)).toBeGreaterThanOrEqual(0.93);
    }
  });

  it('a wrong relation is never accepted, and never looks right by accident', () => {
    for (const id of A.labOrder) for (const q of A.labs[id].lines) for (const r of A.labs[id].routes.filter((x) => x.id !== q.route)) for (let s = 1; s <= 25; s++) {
      const J = A.judge(id, { ...student(id, s * 71, q.h, q.v), route: r.id }); expect(J.why).toBe('wrong'); expect(Math.abs(J.off), id + ' ' + r.text).toBeGreaterThan(0.08);
    }
  });

  it('names the actual problem, in the order a teacher would', () => {
    const ok = { ...student('liquid', 9, 'sb', 'sa'), route: 'a' }, why = (patch) => A.judge('liquid', { ...ok, ...patch }).why;
    expect(why({})).toBe('good'); expect(why({ rows: ok.rows.slice(0, 4) })).toBe('few'); expect(why({ rows: [20, 22, 24, 26, 28].map((x) => [x, 14]) })).toBe('narrow');
    expect(why({ h: '' })).toBe('axes'); expect(why({ h: 'a', v: 'sa' })).toBe('same'); expect(why({ h: 'b', v: 'a' })).toBe('curve'); expect(why({ line: null })).toBe('line'); expect(why({ route: '' })).toBe('route'); expect(why({ route: 'b' })).toBe('wrong');
    expect(why({ line: [0.2, ok.line[1]] })).toBe('good');
    // Badly scattered readings: the best possible line is still far off, and the advice says so.
    const wild = { ...ok, rows: ok.rows.map(([x, y], i) => [x, y * (i > 3 ? 0.8 : 1)]) }, f = A.fit(wild.rows.map(([x, y]) => [Math.sin(y * RAD), Math.sin(x * RAD)])); expect(A.judge('liquid', { ...wild, line: [f.icpt, f.slope] }).why).toBe('scatter');
    expect(why({ h: 'sa', v: 'sa' })).toBe('same'); expect(why({ line: [0, ok.line[1] * 1.2] })).toBe('off');
  });

  it('keeps the unknown out of the page until it is found or the student asks', () => {
    for (const id of A.labOrder) { const L = A.labs[id], q = L.lines[0], rec = { ...student(id, 77, q.h, q.v), line: null }, truth = A.num(A.truth(id, 77) * L.find.scale, L.find.digits) + L.find.unit;
      const before = page({ part: 'data', lab: id, labs: { [id]: rec } }); expect(before.textContent).not.toContain('The true value is'); expect(before.querySelector('[data-opw-working]')).toBeNull(); expect(before.querySelectorAll('[data-opw-point]').length).toBe(7);
      const after = page({ part: 'data', lab: id, labs: { [id]: { ...student(id, 77, q.h, q.v), route: q.route, checked: true } } });
      expect(after.querySelector('[data-opw-verdict]').getAttribute('data-opw-verdict'), id).toBe('good'); expect(after.textContent).toContain('The true value is ' + truth); expect(after.querySelector('[data-opw-best]')).not.toBeNull();
      expect(before.innerHTML + after.innerHTML).not.toMatch(/NaN|undefined|Infinity|\[object/);
    }
  });

  it('writes numbers a person can read', () => {
    expect([A.num(1.4712), A.num(0.00316), A.num(6.33e-7), A.num(-2.5e6), A.num(0), A.num(633.2, 0), A.num(NaN), A.num(12345)]).toEqual(['1.47', '0.00316', '6.33 × 10⁻⁷', '−2.50 × 10⁶', '0', '633', '—', '12300']);
  });

  it('draws every setup inside its frame, over the whole dial', () => {
    for (const W of [340, 620]) for (const id of A.labOrder) for (const seed of [3, 88]) for (const x of spread(A.labs[id], 5)) {
      const p = window.AlloOptics.studios.pen(React.createElement, W); A.labs[id].draw(p, x, A.truth(id, seed), W, 176); const svg = doc(ReactDOMServer.renderToStaticMarkup(p.svg(W, 176, 'x')));
      svg.querySelectorAll('text').forEach((t) => { const w = t.textContent.length * 6.7, at = +t.getAttribute('x'), a = t.getAttribute('text-anchor'), left = a === 'end' ? at - w : a === 'middle' ? at - w / 2 : at; expect(left, id + ' ' + t.textContent).toBeGreaterThan(-4); expect(left + w, id + ' ' + t.textContent).toBeLessThan(W + 4); expect(+t.getAttribute('y')).toBeGreaterThan(8); expect(+t.getAttribute('y')).toBeLessThan(177); });
      svg.querySelectorAll('line').forEach((l) => ['x1', 'x2'].forEach((k) => { expect(+l.getAttribute(k), id + ' x=' + x).toBeGreaterThan(-2); expect(+l.getAttribute(k), id + ' x=' + x).toBeLessThan(W + 2); }));
    }
  });
});

describe('AP Workshop — the free-response questions', () => {
  const NUM = {
    screen: { a: (v) => 1 / (1 / v.f - 1 / v.o), b: (v) => v.h * v.f / (v.o - v.f) },
    fiber: { a: (v) => 90 - Math.acos(v.b / v.a) / RAD, b: (v) => { const inside = Math.PI / 2 - Math.asin(v.b / v.a); return Math.asin(v.a * Math.sin(inside)) / RAD; }, c: (v) => v.L * 1000 / (2.99792458e8 / v.a) * 1e6 },
    shave: { a: (v) => 1 / (2 / v.R - 1 / v.d), b: (v) => 1 / (1 - v.d / (v.R / 2)) }, hair: { d: (v) => v.w }, filter: { d: (v) => v.I },
    pipes: { a: (v) => 340 / (4 * v.L), b: (v) => v.m * 1e-3 * (2 * v.s * 340 / (4 * v.L)) ** 2, c: (v) => 340 / (4 * v.L) + v.b }, gas: { b: (v) => 1239.84 / (13.6057 * (1 / 4 - 1 / v.a ** 2)) },
  };
  it('every scoring guide adds up to the points promised, as on the exam', () => {
    const totals = { 'Mathematical Routines': 10, 'Translation Between Representations': 12, 'Experimental Design and Analysis': 10, 'Qualitative/Quantitative Translation': 8 };
    expect(A.frqOrder.length).toBe(12); expect(A.frqOrder.slice().sort()).toEqual(Object.keys(A.frqs).sort());
    for (const id of A.frqOrder) { const Q = A.frqs[id], v = A.numbers(id, 5); expect(Q.parts.reduce((s, q) => s + q.earns(v).length, 0), id).toBe(Q.points); expect(Q.points, id).toBe(totals[Q.label]); expect(Q.scope).toContain(Q.points + ' points'); }
    expect(Object.values(totals).map((_, i) => A.frqOrder.filter((id) => A.frqs[id].label === Object.keys(totals)[i]).length)).toEqual([4, 3, 2, 3]);
  });

  it('number answers agree with a separate calculation, for many versions', () => {
    for (const id of A.frqOrder) for (const q of A.frqs[id].parts.filter((p) => p.kind === 'number')) for (let s = 1; s <= 90; s++) {
      const v = A.numbers(id, s < 31 ? s * 37 : s * 1111111), a = q.answer(v), want = NUM[id][q.id](v); expect(Math.abs(a / want - 1), id + q.id + JSON.stringify(v)).toBeLessThan(id === 'hair' || id === 'filter' ? 0.06 : id === 'gas' ? 2e-3 : 1e-6);
      const says = [...q.earns(v), ...q.sample(v)].join(' '), short = [0, 1, 2].map((n) => Math.abs(a).toFixed(n)); if (a < 0) expect(says, id + q.id).toContain('−' + Math.abs(a).toFixed(1)); expect(short.some((x) => says.includes(x)), id + q.id + ' ' + a).toBe(true);
      const rec = (x) => ({ num: { [q.id]: x } }); expect(A.right(q, v, rec(String(a.toPrecision(3))))).toBe(true); expect(A.right(q, v, rec(String(a * 1.2)))).toBe(false); expect(A.right(q, v, rec(''))).toBe(false);
    }
  });

  it('the fiber delay, the magnification of the convex mirror and the ray diagrams are right', () => {
    for (let s = 1; s < 40; s++) { const v = A.numbers('fiber', s * 2500003), t = v.a * v.L * 1000 / 299792458 * 1e6, path = v.L * 1000 / Math.sin(Math.asin(v.b / v.a)), late = path * v.a / 299792458 * 1e6 - t; expect(A.frqs.fiber.parts[3].sample(v).join(' ')).toContain(late.toFixed(2) + ' µs'); }
    const c = A.numbers('corner', 3), di = 1 / (-1 / c.f - 1 / c.o); expect(A.frqs.corner.parts[1].sample(c).join(' ')).toContain(Math.abs(di / c.o).toFixed(3));
    for (const o of [1.5, 1.6, 1.75, 0.5, 0.6]) { const i = 1 / (1 - 1 / o), text = A.frqs.graph.parts[o > 1 ? 0 : 1].sample({ a: o, b: o }).join(' '); expect(text).toContain(Math.abs(i).toFixed(1) + ' f'); expect(text).toContain(Math.abs(i / o).toFixed(1) + ' times'); }
  });

  it('reads the ways people type a number', () => { expect(['36', ' 36 cm', '36,5', '−12', '3.6e1', '.5', 'about 7.5 cm', 'x', ''].map((s) => A.read(s))).toEqual([36, 36, 36.5, -12, 36, 0.5, 7.5, NaN, NaN]); });

  it('shows no scoring point, answer or model drawing before the guide is opened', () => {
    for (const id of A.frqOrder) for (const seed of [4, 21, 12345678, 40000001, 56789012, 73456789, 98765432]) {
      const Q = A.frqs[id], v = A.numbers(id, seed), shut = page({ part: 'write', frq: id, frqs: { [id]: { seed } } }), open = page({ part: 'write', frq: id, frqs: { [id]: { seed, open: true, text: { a: 'mine' } } } });
      expect(shut.querySelector('[data-opw-guide],[data-opw-model],[data-opw-tick]')).toBeNull(); expect(open.querySelectorAll('[data-opw-tick]').length).toBe(Q.points); expect(open.querySelectorAll('[data-opw-model]').length).toBe(Q.parts.filter((q) => q.draw).length);
      for (const q of Q.parts) { for (const s of [...q.earns(v), ...q.sample(v)]) { expect(shut.textContent, id + q.id).not.toContain(s); expect(open.textContent, id + q.id).toContain(s); } expect(shut.textContent).toContain(q.ask(v)); }
      expect(open.innerHTML + shut.innerHTML).not.toMatch(/NaN|undefined|Infinity|\[object/);
    }
  }, 120000);

  it('model drawings: rays meet at the image, wavefronts are closer in glass and square to the ray', () => {
    for (const [id, part] of [['graph', 'a'], ['graph', 'b']]) { const el = page({ part: 'write', frq: id, frqs: { [id]: { seed: 6, open: true } } }).querySelector('[data-opw-model="' + part + '"]'), n = (e, k) => +e.getAttribute(k);
      const at = (e, x) => n(e, 'y1') + (n(e, 'y2') - n(e, 'y1')) * (x - n(e, 'x1')) / (n(e, 'x2') - n(e, 'x1')), im = el.querySelector('[data-opw-image]'), x = n(im, 'x1'); expect(at(el.querySelector('[data-opw-ray="focus"]'), x)).toBeCloseTo(n(im, 'y2'), 0); expect(at(el.querySelector('[data-opw-ray="center"]'), x)).toBeCloseTo(n(im, 'y2'), 0); }
    const v = A.numbers('block', 8), el = page({ part: 'write', frq: 'block', frqs: { block: { seed: 8, open: true } } }).querySelector('[data-opw-model="b"]');
    const vec = (e) => [+e.getAttribute('x2') - +e.getAttribute('x1'), +e.getAttribute('y2') - +e.getAttribute('y1')], mid = (e) => [(+e.getAttribute('x2') + +e.getAttribute('x1')) / 2, (+e.getAttribute('y2') + +e.getAttribute('y1')) / 2];
    const gap = {}; for (const [m, ray] of [['air', 'in'], ['glass', 'glass']]) { const f = [...el.querySelectorAll('[data-opw-front="' + m + '"]')], r = vec(el.querySelector('[data-opw-ray="' + ray + '"]')); expect(f.length).toBeGreaterThanOrEqual(3); f.forEach((e) => { const w = vec(e); expect((w[0] * r[0] + w[1] * r[1]) / Math.hypot(...w) / Math.hypot(...r)).toBeCloseTo(0, 2); }); const [p, q] = [mid(f[0]), mid(f[1])]; gap[m] = Math.hypot(p[0] - q[0], p[1] - q[1]); }
    expect(gap.air / gap.glass).toBeCloseTo(v.n, 1);
  });
});

describe('AP Workshop — ideas to test, and the topic map', () => {
  const pic = (id) => page({ part: 'ideas', idea: id, ideas: { [id]: { say: 'FS' } } }).querySelector('[data-opw-evidence="' + id + '"]'), n = (el, k) => +el.getAttribute(k);
  it('calls each idea true or false as the physics engine does', () => {
    const E = window.AlloOptics.studios.engine, ST = window.AlloOptics.studios.stations, S = (id, v) => ST[id].model(window.AlloOptics.studios.values(ST[id], v));
    const fact = {
      twice: E.intensity(12, 2) / E.intensity(12, 1) > 0.49, tir: E.layer(1, 1.52, 1.52, 5, 89).blockedAt === 1, bulge: S('shape', { shape: 'biconvex', n: 1, nO: 1.52 }).power > 0, vanish: S('shape', { shape: 'biconvex', n: 1.52, nO: 1.52 }).power === 0,
      power: Math.abs(ST.telescope.rows(S('telescope', { fe: 10 }), window.AlloOptics.studios.values(ST.telescope, { fe: 10 })).find((r) => r.label.startsWith('Finest')).value.localeCompare(ST.telescope.rows(S('telescope', { fe: 20 }), window.AlloOptics.studios.values(ST.telescope, { fe: 20 })).find((r) => r.label.startsWith('Finest')).value)) > 0,
      narrow: E.oneSlit(8, 0, 550).first < E.oneSlit(16, 0, 550).first, black: E.film(1.33, 1, 10, 550).R < 0.01, dark: E.glare(1.33, 53).p > 0.01, behind: E.dropBow(1.33, 1).away < 90, sea: E.airDepth(450, 0) / E.airDepth(650, 0) < 4,
      edge: E.shadow(8, 6, 60, 40).outer - E.shadow(8, 6, 60, 40).umbra === E.shadow(3, 6, 60, 40).outer - E.shadow(3, 6, 60, 40).umbra,
      photo: false, half: false, mirror: true, color: true,
      // Mirror: only the distance from the glass changes its sign. Right stays right.
      swap: ((x, z) => [x, -z])(1, 2)[0] < 0, tint: S('dish', { shape: 'parabola', f: 150, D: 140 }).edge !== 150, leaf: 10 > 8000 / 107.4, circle: 2 * Math.asin(1 / 1.333) / RAD < 180, cable: 299792.458 / 1.47 > 299000,
      glasses: ST.eye.outcome(S('eye', { err: '-1.5', look: 'star', age: '15', g: 1.5 }), window.AlloOptics.studios.values(ST.eye, { err: '-1.5', look: 'star', age: '15', g: 1.5 })) === 'on',
      loud: false, pass: false, siren: false, bright: E.photon(650) > Math.min(...ST.kick.controls.find((c) => c.k === 'metal').options.map((o) => ST.kick.model(window.AlloOptics.studios.values(ST.kick, { metal: o.v })).e - ST.kick.model(window.AlloOptics.studios.values(ST.kick, { metal: o.v })).k)),
      star: E.glow(9000).peak < E.glow(4000).peak, wiggle: Math.abs(Math.asin(E.matter('electron', 54) / 0.215) * 180 / Math.PI - 50) < 1.5,      // the angle that Davisson and Germer measured was 50°
      exact: [2, 3, 4, 5, 6, 7].some((n) => Math.abs(E.hydrogen(1, n).e - 11) < 0.1),      // 11.0 eV is more than the step of 10.2 eV, but no level fits
     
    };
    expect(Object.keys(fact).sort()).toEqual(A.ideaOrder.slice().sort()); expect(Object.keys(A.ideas).sort()).toEqual(A.ideaOrder.slice().sort());
    for (const id of A.ideaOrder) expect(A.ideas[id].truth, id).toBe(fact[id]);
    const yes = A.ideaOrder.filter((id) => A.ideas[id].truth).length; expect(yes).toBeGreaterThanOrEqual(4); expect(yes).toBeLessThan(A.ideaOrder.length - 4);
  });

  it('the evidence drawn just for an idea is geometrically right', () => {
    const half = pic('half'), tip = half.querySelector('[data-opw-image]'); half.querySelectorAll('[data-opw-ray="through"]').forEach((r) => { expect(n(r, 'x2')).toBeCloseTo(n(tip, 'x2'), 1); expect(n(r, 'y2')).toBeCloseTo(n(tip, 'y2'), 1); }); expect(half.querySelectorAll('[data-opw-ray="stopped"]').length).toBe(4);
    const mirror = pic('mirror'), strip = mirror.querySelector('[data-opw-mirror]'); expect(+strip.getAttribute('data-opw-mirror')).toBeCloseTo(0.5, 3);
    for (const who of ['near', 'far']) { expect(n(mirror.querySelector('[data-opw-ray="' + who + '-foot"]'), 'y2')).toBeCloseTo(n(strip, 'y1'), 1); expect(n(mirror.querySelector('[data-opw-ray="' + who + '-head"]'), 'y2')).toBeCloseTo(n(strip, 'y2'), 1); }
    const wide = [...pic('color').querySelectorAll('[data-opw-length]')].map((l) => n(l, 'x2') - n(l, 'x1')); expect(wide[0] / wide[1]).toBeCloseTo(1.5, 1); expect(660 / 440).toBeCloseTo(1.5, 9);
  });

  it('shows nothing but the statement and four answers until one is chosen', () => {
    for (const id of A.ideaOrder) { const shut = page({ part: 'ideas', idea: id }); expect(shut.querySelectorAll('[data-opw-say]').length).toBe(4); expect(shut.querySelector('[data-opw-idea-verdict],[data-opw-evidence]')).toBeNull(); expect(shut.textContent).toContain(A.ideas[id].text); expect(shut.textContent).not.toContain(A.ideas[id].why()); expect(shut.textContent).not.toContain(A.ideas[id].idea);
      for (const say of ['TS', 'TT', 'FF', 'FS']) { const el = page({ part: 'ideas', idea: id, ideas: { [id]: { say } } }), right = (say[0] === 'T') === A.ideas[id].truth; expect(el.querySelector('[data-opw-idea-verdict]').getAttribute('data-opw-idea-verdict')).toBe(right ? 'right' : 'wrong'); expect(el.textContent).toContain(A.ideas[id].why()); expect(el.textContent).toContain(A.ideas[id].truth ? 'This idea is true.' : 'This idea is false.'); expect(el.innerHTML).not.toMatch(/NaN|undefined|Infinity|\[object/); } }
  }, 60000);

  it('the map names all 21 official topics, reaches everything in the workshop and studios, and counts what is done', () => {
    expect(A.topics.map((t) => t.id + ' ' + t.title)).toEqual(['13.1 Reflection', '13.2 Images Formed by Mirrors', '13.3 Refraction', '13.4 Images Formed by Lenses', '14.1 Properties of Wave Pulses and Waves', '14.2 Periodic Waves', '14.3 Boundary Behavior of Waves and Polarization', '14.4 Electromagnetic Waves', '14.5 The Doppler Effect', '14.6 Wave Interference and Standing Waves', '14.7 Diffraction', '14.8 Double-Slit Interference and Diffraction Gratings', '14.9 Thin-Film Interference',
      '15.1 Quantum Theory and Wave-Particle Duality', '15.2 The Bohr Model of Atomic Structure', '15.3 Emission and Absorption Spectra', '15.4 Blackbody Radiation', '15.5 The Photoelectric Effect', '15.6 Compton Scattering', '15.7 Fission, Fusion, and Nuclear Decay', '15.8 Types of Radioactive Decay']);
    const codes = new Set(A.topics.flatMap((t) => t.list)), all = [...Object.keys(window.AlloOptics.studios.stations).map((s) => 's:' + s), ...A.labOrder.map((s) => 'l:' + s), ...A.frqOrder.map((s) => 'q:' + s), ...A.ideaOrder.map((s) => 'i:' + s)]; expect(all.filter((c) => !codes.has(c))).toEqual([]);
    for (const t of A.topics) { expect(new Set(t.list).size, t.id).toBe(t.list.length); t.list.forEach((c) => expect(A.item({}, c).label.length, c).toBeGreaterThan(2)); }
    const el = page({ part: 'map', labs: { lamp: { done: true } }, ideas: { twice: { done: true } } }); expect(el.querySelector('[data-opw-topic="14.1"] [data-opw-topic-done]').getAttribute('data-opw-topic-done')).toBe('2/5'); for (const id of ['15.7', '15.8']) expect(el.querySelector('[data-opw-topic="' + id + '"]').textContent).toContain('Not covered in this lab: this topic is about the nuclei of atoms, not about light.'); expect(el.querySelector('[data-opw-first]').getAttribute('data-opw-first')).toBe('s:glass');
    const s = state({ part: 'map' }); s.opticsLab.opStudio = { stations: { glass: { hits: 1 }, turn: { hits: 1 }, pair: { hits: 1 }, leaf: { hits: 1 }, shadow: { hits: 1 }, corner: { hits: 2 } } }; expect(doc(renderTool('opticsLab', s)).querySelector('[data-opw-first]').getAttribute('data-opw-first')).toBe('i:edge');
    expect(page({}).querySelector('[data-opw-map]')).not.toBeNull();
  });
});

describe('AP Workshop — guided lessons', () => {
  it('every step opens something that belongs to the topics of its lesson, in a class period', () => {
    const codes = new Set();
    for (const id of A.lessonOrder) { const L = A.lessons[id], topics = L.topics.map((t) => A.topics.find((q) => q.id === t)), here = topics.flatMap((t) => t.list), minutes = L.steps.reduce((a, q) => a + q.min, 0); expect(topics.every(Boolean), id).toBe(true); expect(minutes, id).toBeGreaterThanOrEqual(40); expect(minutes, id).toBeLessThanOrEqual(50);
      expect(['i', 'w']).toContain(L.steps[0].code[0]); expect(L.steps.some((q) => 'lq'.includes(q.code[0])), id).toBe(true); expect(new Set(L.steps.map((q) => q.code)).size).toBe(L.steps.length);
      for (const q of L.steps) { codes.add(q.code); expect(A.item({}, q.code).label, q.code).toBeTruthy(); expect(q.task.length).toBeGreaterThan(20); expect(here, id + ' ' + q.code).toContain(q.code); } expect(L.topics.every((t, i) => L.steps.some((q) => topics[i].list.includes(q.code))), id).toBe(true); expect(L.near()).toContain('Ask: '); }
    expect(Object.keys(A.lessons).sort()).toEqual([...A.lessonOrder].sort()); expect(new Set(A.lessonOrder.flatMap((id) => A.lessons[id].topics)).size).toBeGreaterThanOrEqual(11); expect([...codes].filter((c) => c[0] === 'w').length).toBe(7);
  });
});

describe('AP Workshop — the page', () => {
  function mount(w, over) {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab;
    const awardXP = vi.fn(), host = document.body.appendChild(document.createElement('div')), root = ReactDOMClient.createRoot(host), saved = {};
    function Host() { const [data, set] = React.useState(state(w)); saved.now = data; return cfg.render(makeCtx({ toolData: data, setToolData: set, labToolData: data, setLabToolData: set, awardXP, ...over })); }
    const q = (s) => host.querySelector(s), click = (s) => act(async () => { (typeof s === 'string' ? q(s) : s).click(); });
    const type = (s, value) => act(async () => { const el = q(s), proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement; Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, String(value)); el.dispatchEvent(new Event('input', { bubbles: true })); });
    return { start: () => act(async () => { root.render(React.createElement(Host)); }), end: async () => { await act(async () => { root.unmount(); }); host.remove(); }, q, click, type, awardXP, work: () => saved.now.opticsLab.opWorkshop, lab: () => saved.now.opticsLab, host };
  }

  it('measure → choose axes → draw the line → answer, by hand, and it is saved', async () => {
    const p = mount({ part: 'data', lab: 'slits', labs: { slits: { seed: 50 } } }); await p.start();
    for (const x of [0.5, 1, 1.5, 2, 2.5, 3]) { await p.type('[data-opw-dial]', x); await p.click('[data-opw-take]'); }
    expect(p.work().labs.slits.rows.length).toBe(6); expect(p.q('[data-opw-graph]')).toBeNull();
    await p.click('[data-opw-check]'); expect(p.q('[data-opw-verdict]').getAttribute('data-opw-verdict')).toBe('axes'); expect(p.awardXP).not.toHaveBeenCalled();
    await p.click('[data-opw-axis="v:W"]'); await p.click('[data-opw-axis="h:L"]'); expect(p.q('[data-opw-graph]')).not.toBeNull(); expect(p.q('[data-opw-verdict]')).toBeNull();
    // Lay the line with the two sliders, as a student would, from the points on the graph.
    const L = A.labs.slits, rows = p.work().labs.slits.rows, fit = A.fit(rows), h = 3 * 1.08, v = Math.max(...rows.map((r) => r[1])) * 1.25;
    await p.type('[data-opw-end="0"]', (fit.icpt / v).toFixed(3)); await p.type('[data-opw-end="1"]', ((fit.icpt + fit.slope * h) / v).toFixed(3));
    expect(+p.q('[data-opw-read="slope"]').textContent).toBeCloseTo(fit.slope, 0); expect(p.host.querySelectorAll('[data-opw-miss]').length).toBe(6);
    await p.click('[data-opw-route="b"]'); await p.click('[data-opw-check]'); expect(p.q('[data-opw-verdict]').getAttribute('data-opw-verdict')).toBe('wrong'); expect(p.q('[data-opw-show]')).not.toBeNull();
    await p.click('[data-opw-route="a"]'); await p.click('[data-opw-check]'); expect(p.q('[data-opw-verdict]').getAttribute('data-opw-verdict')).toBe('good');
    expect(p.awardXP).toHaveBeenCalledTimes(1); expect(p.q('[data-opw-count]').getAttribute('data-opw-count')).toBe('1'); await p.click('[data-opw-check]'); expect(p.awardXP).toHaveBeenCalledTimes(1);
    await p.click('[data-opw-remove="0"]'); expect(p.work().labs.slits.rows.length).toBe(5); expect(p.q('[data-opw-verdict]')).toBeNull();
    await p.click('[data-opw-fresh]'); expect(p.work().labs.slits.rows).toEqual([]); expect(p.work().labs.slits.seed).not.toBe(50); expect(p.work().labs.slits.done).toBe(true); expect(p.q('[data-opw-row]')).toBeNull(); expect(L.find.unit).toBe(' nm');
    await p.end();
  });

  it('dragging an end of the line moves that end only, and saves when let go', async () => {
    const p = mount({ part: 'data', lab: 'liquid', labs: { liquid: { ...student('liquid', 9, 'sb', 'sa') } } }); await p.start();
    const svg = p.q('[data-opw-graph]'); svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 620, height: 300 });
    const before = p.work().labs.liquid.line, fire = (type, y) => act(async () => { const e = new Event(type, { bubbles: true }); Object.assign(e, { clientX: 60, clientY: y, pointerId: 1, button: 0 }); p.q('[data-opw-grip="0"]').dispatchEvent(e); });
    const y0 = +p.q('[data-opw-grip="0"]').getAttribute('cy'), right = () => +p.q('[data-opw-line]').getAttribute('y2'), r0 = right();
    await fire('pointerdown', y0); await fire('pointermove', y0 - 30); expect(p.work().labs.liquid.line).toEqual(before); expect(+p.q('[data-opw-grip="0"]').getAttribute('cy')).toBeCloseTo(y0 - 30, 0); expect(right()).toBeCloseTo(r0, 0);
    await fire('pointerup', y0 - 30); expect(p.work().labs.liquid.line[0]).toBeGreaterThan(before[0]); expect(p.work().labs.liquid.line[1]).toBeLessThan(before[1]); await p.end();
  });

  it('asking for the solution gives no points for that unknown', async () => {
    const s = { ...student('lamp', 5, 'ir2', 'I'), route: 'b', tries: 2, checked: true }, p = mount({ part: 'data', lab: 'lamp', labs: { lamp: s } }); await p.start();
    await p.click('[data-opw-show]'); expect(p.q('[data-opw-working]').textContent).toContain('The true value is'); await p.click('[data-opw-route="a"]'); await p.click('[data-opw-check]');
    expect(p.q('[data-opw-verdict]').getAttribute('data-opw-verdict')).toBe('good'); expect(p.awardXP).not.toHaveBeenCalled(); expect(p.work().labs.lamp.done).toBe(false); await p.end();
  });

  it('write → open the guide → score → try again with new numbers', async () => {
    const p = mount({ part: 'write', frq: 'screen', frqs: { screen: { seed: 12 } } }); await p.start(); const v = A.numbers('screen', 12);
    await p.click('[data-opw-grade]'); expect(p.q('[data-opw-guide]')).toBeNull(); expect(p.host.textContent).toContain('Write at least one answer first.');
    await p.type('[data-opw-number="a"]', A.frqs.screen.parts[0].answer(v).toFixed(1) + ' cm'); await p.type('[data-opw-number="b"]', '999'); await p.type('[data-opw-text="c"]', 'dᵢ = 3dₒ …'); await p.click('[data-opw-grade]');
    expect(p.host.querySelectorAll('[data-opw-tick]').length).toBe(10); expect(p.q('[data-opw-tick="a2"]').checked).toBe(true); expect(p.host.querySelectorAll('[data-opw-tick]:checked').length).toBe(1); expect(p.q('[data-opw-part="b"] [data-opw-right]').getAttribute('data-opw-right')).toBe('false');
    expect(p.awardXP).toHaveBeenCalledTimes(1); await p.click('[data-opw-tick="a0"]'); await p.click('[data-opw-tick="c0"]'); expect(p.host.textContent).toContain('Your score: 3 of 10'); expect(p.work().frqs.screen.best).toBe(3);
    await p.click('[data-opw-tick="c0"]'); expect(p.host.textContent).toContain('Your score: 2 of 10'); expect(p.q('[data-opw-best-score]').getAttribute('data-opw-best-score')).toBe('3');
    await p.click('[data-opw-again]'); expect(p.q('[data-opw-guide]')).toBeNull(); expect(p.q('[data-opw-text="c"]').value).toBe(''); expect(p.work().frqs.screen.seed).not.toBe(12); expect(p.q('[data-opw-best-score]').getAttribute('data-opw-best-score')).toBe('3');
    await p.type('[data-opw-text="d"]', 'again'); await p.click('[data-opw-grade]'); expect(p.awardXP).toHaveBeenCalledTimes(1); await p.end();
  });

  it('copies question, answers and score for a teacher', async () => {
    const written = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (s) => { written.push(s); } } });
    const p = mount({ part: 'write', frq: 'underwater', frqs: { underwater: { seed: 3, open: true, num: { a: 'down' }, text: { a: 'shorter waves' }, ticks: { a: [true, true, false] } } } }); await p.start(); await p.click('[data-opw-copy]');
    expect(written[0]).toContain('Two slits, now under water'); expect(written[0]).toContain('Decreases\nshorter waves'); expect(written[0]).toContain('2 / 8'); expect(p.host.textContent).toContain('Copied.'); await p.end();
  });

  it('ideas: sure answers are counted, points come once, and the next idea is one not settled yet', async () => {
    const p = mount({ part: 'ideas', idea: 'twice', ideas: { half: { done: true } } }); await p.start();
    await p.click('[data-opw-say="TS"]'); expect(p.q('[data-opw-idea-verdict]').getAttribute('data-opw-idea-verdict')).toBe('wrong'); expect(p.work().trust).toEqual({ sure: 1, right: 0 }); await p.click('[data-opw-say="FS"]'); expect(p.work().ideas.twice.say).toBe('TS'); expect(p.awardXP).not.toHaveBeenCalled();
    await p.click('[data-opw-reask]'); expect(p.q('[data-opw-idea-verdict]')).toBeNull(); await p.click('[data-opw-say="FF"]'); expect(p.work().trust).toEqual({ sure: 1, right: 0 }); expect(p.work().ideas.twice.done).toBe(false);
    await p.click('[data-opw-reask]'); await p.click('[data-opw-say="FS"]'); expect(p.work().ideas.twice.done).toBe(true); expect(p.work().trust).toEqual({ sure: 2, right: 1 }); expect(p.awardXP).toHaveBeenCalledTimes(1); expect(p.q('[data-opw-count]').getAttribute('data-opw-count')).toBe('2');
    await p.click('[data-opw-reask]'); await p.click('[data-opw-say="FS"]'); expect(p.awardXP).toHaveBeenCalledTimes(1); expect(p.q('[data-opw-trust]').getAttribute('data-opw-trust')).toBe('2/3');
    await p.click('[data-opw-next]'); expect(p.work().idea).toBe('mirror'); await p.end();
    const last = mount({ part: 'ideas', idea: A.ideaOrder[A.ideaOrder.length - 1], ideas: Object.fromEntries(A.ideaOrder.map((id) => [id, { done: true, say: 'FS' }])) }); await last.start(); await last.click('[data-opw-next]'); expect(last.work().idea).toBe('twice'); await last.end();
  });

  it('ideas and map open the right page with the right setup', async () => {
    let p = mount({ part: 'ideas', idea: 'bulge', ideas: { bulge: { say: 'TT' } } }); await p.start(); await p.click('[data-opw-see]'); expect(p.lab().mode).toBe('refractlab'); expect(p.lab().opStudio.active.refractlab).toBe('shape'); expect(p.q('[data-ops-studio="refractlab"]').textContent).toContain('Around: n = 1.52'); await p.end();
    p = mount({ part: 'ideas', idea: 'half', ideas: { half: { say: 'TT' } } }); await p.start(); await p.click('[data-opw-see]'); expect(p.lab().mode).toBe('lenses'); await p.end();
    for (const [code, check] of [['l:disc', (w) => w.part === 'data' && w.lab === 'disc'], ['q:fiber', (w) => w.part === 'write' && w.frq === 'fiber'], ['i:sea', (w) => w.part === 'ideas' && w.idea === 'sea']]) { p = mount({ part: 'map' }); await p.start(); await p.click('[data-opw-open="' + code + '"]'); expect(check(p.work()), code).toBe(true); await p.end(); }
    p = mount({ part: 'map' }); await p.start(); await p.click('[data-opw-open="s:glare"]'); expect(p.lab().mode).toBe('wavestudio'); expect(p.q('[data-ops-studio="wavestudio"]').textContent).toContain('How polarized glasses remove glare'); await p.end();
    p = mount({ part: 'map' }); await p.start(); await p.click('[data-opw-open="m:reflection"]'); expect(p.lab().mode).toBe('reflection'); await p.end();
  });

  it('a guided lesson leads through every page and back, and is ticked at the end', async () => {
    for (const id of A.lessonOrder) {
      const steps = A.lessons[id].steps, p = mount({ part: 'lessons', lesson: id }, { opMotionEnabled: false }); await p.start(); expect(p.q('[data-opw-bar]')).toBeNull(); await p.click('[data-opw-start]');
      for (let i = 0; i < steps.length; i++) { expect(p.host.querySelectorAll('[data-opw-bar]').length).toBe(1); expect(p.q('[data-opw-bar]').getAttribute('data-opw-bar')).toBe(id + ':' + i); expect(p.q('[data-opw-bar-task]').textContent).toBe(steps[i].task); expect(A.at(p.lab(), A.item(p.lab(), steps[i].code)), steps[i].code).toBe(true); expect(p.q('[data-opw-bar-return]')).toBeNull(); expect(p.q('#op-panel-' + p.lab().mode).textContent.length).toBeGreaterThan(200);
        if (i < steps.length - 1) await p.click('[data-opw-bar-next]'); }
      expect(p.q('[data-opw-bar-next]')).toBeNull(); await p.click('[data-opw-bar-finish]'); expect(p.lab().mode).toBe('apworkshop'); expect(p.work()).toMatchObject({ part: 'lessons', lesson: id, guide: null, lessons: { [id]: true } }); expect(p.q('[data-opw-bar]')).toBeNull(); expect(p.q('[data-opw-pick="' + id + '"]').textContent).toContain('✓'); await p.end();
    }
  }, 120000);

  it('a student who wanders off can return to the step, go back, or close the lesson without the tick', async () => {
    const p = mount({ part: 'lessons', lesson: 'dark' }); await p.start(); await p.click('[data-opw-open="l:slits"]'); expect(p.q('[data-opw-bar]').getAttribute('data-opw-bar')).toBe('dark:2'); await p.click('#op-tab-quiz'); expect(p.lab().mode).toBe('quiz'); await p.click('[data-opw-bar-return]'); expect(p.lab().mode).toBe('apworkshop'); expect(p.work().lab).toBe('slits');
    await p.click('[data-opw-bar-back]'); expect(p.lab().mode).toBe('interference'); await p.click('[data-opw-bar-back]'); expect(p.q('[data-opk-page="slit2"]')).not.toBeNull(); expect(p.q('[data-opw-bar-back]')).toBeNull(); await p.click('[data-opw-bar-close]'); expect(p.work().guide).toBeNull(); expect(p.work().lessons).toBeUndefined(); expect(p.q('[data-opw-lesson="dark"]')).not.toBeNull(); await p.end();
  });

  it('lab report: readings, graph, result and conclusion, and the true value only once it is found', async () => {
    const written = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (s) => { written.push(s); } } });
    const g = { ...student('slits', 77, 'L', 'W'), route: 'a' }, truth = Math.round(A.truth('slits', 77) * 1e9) + ' nm', p = mount({ part: 'data', lab: 'slits', labs: { slits: g } }); await p.start(); await p.type('[data-opw-words]', 'It comes from the slope.'); expect(p.work().labs.slits.words).toBe('It comes from the slope.'); await p.click('[data-opw-report-open]'); const text = () => p.q('[data-opw-report-text]').value;
    g.rows.forEach((r) => expect(text()).toContain(r[0].toFixed(1) + ' m | ' + r[1].toFixed(1) + ' mm')); expect(text()).toContain('Graph: W (mm) up the side, L (m) along the bottom'); expect(text()).toMatch(/My line: slope 2?\d/); expect(text()).toContain('λ = slope × d / 10'); expect(text()).toContain('My result: Wavelength λ = '); expect(text()).toContain('My conclusion:\nIt comes from the slope.'); expect(text()).not.toContain('True value');
    await p.click('[data-opw-check]'); expect(text()).toContain('True value: ' + truth); await p.click('[data-opw-report-copy]'); expect(written).toEqual([text()]); expect(p.q('[data-opw-report]').textContent).toContain('Copied.'); await p.click('[data-opw-fresh]'); expect(p.work().labs.slits.words).toBe(''); await p.end();
    const none = mount({ part: 'data', lab: 'lens' }); await none.start(); await none.click('[data-opw-report-open]'); expect(none.q('[data-opw-report-text]').value).toContain('No readings yet.'); expect(none.q('[data-opw-report-text]').value).not.toMatch(/undefined|NaN|null/); await none.end();
  });

  it('progress report adds up what is saved', async () => {
    const p = mount({ part: 'map', labs: { slits: { done: true } }, frqs: { hair: { best: 6 } }, ideas: { half: { done: true }, tir: { done: true } }, trust: { sure: 5, right: 3 } }); await p.start(); await p.click('[data-opw-report-open]'); const text = p.q('[data-opw-report-text]').value;
    ['Stations predicted correctly: 0 of 46', 'Wave tank scenes predicted correctly: 0 of 7', 'Light Table missions solved: 0 of 16', 'Unknowns found in the data labs: 1 of 9', 'Ideas settled: 2 of 28', 'Quiz questions mastered: 0 of 122', 'Situations matched with the right equation: 0 of 24', 'Times I was sure: 5. Times I was sure and right: 3', A.frqs.hair.title + ': 6 / 10', '14.8 Double-Slit Interference and Diffraction Gratings: 1 / 6'].forEach((s) => expect(text).toContain(s)); expect(text).not.toContain('15.7'); await p.end();
  });

  it('survives hostile saved state', () => {
    for (const bad of ['x', 7, [], { part: 5, lab: '__proto__', frq: 'constructor' }, { part: 'data', lab: 'lens', labs: 'x' }, { part: 'data', lab: 'lens', labs: { lens: { seed: NaN, rows: [[1], 'x', [30, 'a'], [30, -4], [30, 20], [40, Infinity]], h: 'zz', v: {}, line: [NaN, 2], route: 9, n: -5, x: 1e9, tries: 'x' } } },
      { part: 'data', lab: 'lens', labs: { lens: { rows: [[30, 20], [30, 20]], h: 'io', v: 'ii', line: [1e300, -1e300], route: 'b', checked: true } } }, { part: 'write', frq: 'hair', frqs: { hair: { seed: 'q', text: [], num: { d: {} }, ticks: { a: 'x', b: [1, 'true'] }, best: 1e9, open: 'yes' } } }, { part: 'ideas', idea: 'toString', ideas: 'x', trust: [] }, { part: 'ideas', idea: 'half', ideas: { half: { say: 'maybe', done: 'yes' } }, trust: { sure: -4, right: 1e9 } }, { part: 'map', ideas: 7, labs: null, frqs: 'q' }, { part: 'lessons', lesson: 'toString', guide: { id: 'constructor', step: 1 }, lessons: 'x' }, { part: 'lessons', guide: { id: 'fade', step: 1e9 } }, { part: 'lessons', guide: { id: 'fade', step: 'x' } }, { part: 'data', lab: 'slits', labs: { slits: { words: { a: 1 } } } }]) {
      const html = renderTool('opticsLab', state(bad)); expect(html).toContain('data-ops-studio="apworkshop"'); expect(html).not.toMatch(/NaN|\[object|undefined/);
    }
    expect(A.frq({ opWorkshop: { frqs: { hair: { best: 1e9 } } } }, 'hair').best).toBe(10); expect(A.lab({ opWorkshop: { labs: { lens: { rows: Array(500).fill([30, 20]) } } } }, 'lens').rows.length).toBe(14);
  });

  it('quests count finds and scored questions, and the bench is reachable', () => {
    const c = cfg.questHooks.find((q) => q.id === 'op_ideas'), ten = A.ideaOrder.slice(0, 10).map((id) => [id, { done: true }]); expect(c.check({})).toBe(false); expect(c.check({ opWorkshop: { ideas: Object.fromEntries(ten.slice(1)) } })).toBe(false); expect(c.check({ opWorkshop: { ideas: Object.fromEntries(ten) } })).toBe(true); expect(c.progress({ opWorkshop: { ideas: Object.fromEntries(ten.slice(1)) } })).toBe('9/10 ideas');
    const [a, b] = ['op_data_lab', 'op_free_response'].map((id) => cfg.questHooks.find((q) => q.id === id)), done = { done: true }, s = { best: 0 };
    expect(a.check({})).toBe(false); expect(a.check({ opWorkshop: { labs: { slits: done, lens: done } } })).toBe(false); expect(a.check({ opWorkshop: { labs: { slits: done, lens: done, disc: done } } })).toBe(true); expect(a.progress({ opWorkshop: { labs: { slits: done } } })).toBe('1/3 unknowns');
    expect(b.check({ opWorkshop: { frqs: { hair: s, block: s } } })).toBe(false); expect(b.check({ opWorkshop: { frqs: { hair: s, block: s, fiber: s } } })).toBe(true); expect(b.progress({})).toBe('0/3 questions');
    const home = doc(renderTool('opticsLab', { opticsLab: { mode: 'home' } })); expect(home.querySelector('#op-tab-apworkshop')).not.toBeNull(); expect(home.textContent).toContain('AP Workshop'); expect(home.textContent).toContain('14 benches');
  });
});

describe('AP Workshop — translation', () => {
  const words = JSON.parse(readFileSync(resolve(process.cwd(), 'i18n_src/en/stem/optics.json'), 'utf8')).optics;
  const fake = (s) => s.replace(/\{\w+\}|[a-z]|[A-Z]/g, (c) => c.length > 1 ? c : String.fromCharCode(c.charCodeAt(0) + 0x3cf)) + 'ж'.repeat(Math.ceil(s.length * 0.35));
  const asked = new Set(), t = (key, fb) => { const k = key.replace('stem.optics.', ''), w = words[k]; asked.add(k); return w ? fake(w) : fb; };
  const show = (w, over) => doc(ReactDOMServer.renderToStaticMarkup(React.createElement(() => cfg.render(makeCtx({ toolData: w, labToolData: w, t, ...over })))));
  // Symbols and units are the same in every language, and so is a person's own text.
  const english = (s) => (s.replace(/\b(sin|cos|lux|cm|mm|nm|THz)\b/g, '').match(/[A-Za-z]{3,}|\{\w*\}/g) || []);

  it('leaves no English and no empty slot anywhere', () => {
    show({ opticsLab: { mode: 'home' } }); const left = {};
    const note = (where, el) => { el.querySelectorAll('style, bdi').forEach((s) => s.remove()); [el.innerHTML.replace(/<[^>]*>/g, ' ').replace(/&\w+;/g, ' '), ...[...el.querySelectorAll('[aria-label],[aria-valuetext],[title]')].flatMap((e) => ['aria-label', 'aria-valuetext', 'title'].map((a) => e.getAttribute(a) || ''))].forEach((s) => english(s).forEach((w) => { (left[w] = left[w] || new Set()).add(where); })); };
    const at = (w) => show(state(w)).querySelector('[data-ops-studio]');
    for (const id of A.labOrder) { const L = A.labs[id], q = L.lines[0], good = { ...student(id, 77, q.h, q.v), route: q.route, checked: true }, bad = L.axes.find((x) => x.of === 'y' && !L.lines.some((l) => l.v === x.id && l.h === L.axes[0].id));
      [{}, { rows: good.rows.slice(0, 3) }, good, { ...good, tries: 3, route: L.routes.find((r) => r.id !== q.route).id }, { ...good, shown: true, route: '' , checked: true }, { ...good, line: [good.line[0], good.line[1] * 1.3] }, { ...good, rows: good.rows.concat(good.rows) }, { ...good, line: null }, { ...good, h: '' }, { ...good, v: q.h }, { ...good, rows: good.rows.slice(0, 5).map((r) => [r[0] / 100 + L.dial.min, r[1]]) }, ...(bad ? [{ ...good, h: L.axes[0].id, v: bad.id }] : [])]
        .forEach((rec, i) => note(id + i, at({ part: 'data', lab: id, labs: { [id]: rec } }))); }
    for (const id of A.frqOrder) for (const seed of [2, 73456789]) for (const open of [false, true]) note(id, at({ part: 'write', frq: id, frqs: { [id]: { seed, open, best: open ? 2 : -1 } } }));
    for (const id of A.ideaOrder) for (const say of ['', 'TS', 'TT', 'FF', 'FS']) note('idea ' + id + say, at({ part: 'ideas', idea: id, ideas: { [id]: { say, done: say === 'FS' } }, trust: say === 'TT' ? { sure: 5, right: 5 } : { sure: 5, right: 1 } })); note('map', at({ part: 'map', ideas: { half: { done: true } } }));
    for (const id of A.lessonOrder) { note('lesson ' + id, at({ part: 'lessons', lesson: id, lessons: { [id]: true } })); note('lesson on ' + id, at({ part: 'lessons', lesson: id, guide: { id, step: 1 } })); A.lessons[id].steps.forEach((q, step) => note('bar ' + id + step, show(state({ part: 'lessons', guide: { id, step } })).querySelector('[data-opw-bar]'))); }
    cfg.questHooks.filter((q) => ['op_data_lab', 'op_free_response', 'op_ideas'].includes(q.id)).forEach((q) => { const el = document.createElement('div'); el.textContent = q.label + ' ' + q.progress({}); note('quest', el); });
    const wild = { ...student('liquid', 9, 'sb', 'sa'), route: 'a', checked: true }; wild.rows = wild.rows.map(([x, y], i) => [x, y * (i > 3 ? 0.8 : 1)]); const f = A.fit(wild.rows.map(([x, y]) => [Math.sin(y * RAD), Math.sin(x * RAD)])); wild.line = [f.icpt, f.slope];
    note('scatter', at({ part: 'data', lab: 'liquid', labs: { liquid: wild } })); note('right number', at({ part: 'write', frq: 'screen', frqs: { screen: { seed: 2, open: true, num: { a: String(A.frqs.screen.parts[0].answer(A.numbers('screen', 2))) } } } }));
    // Equation trainer, questions at exam pace, and every version of the hydrogen question.
    for (const c of A.cases) for (const pick of [null, ...c.eqs]) note('case ' + c.id, at({ part: 'sheet', caseAt: c.id, cases: { [c.id]: { pick, done: pick === c.eqs[0] } } }));
    const set = A.examSet('all', () => 0.37), exam = { bank: A.bank.length, set, ans: { 0: 1 }, flags: { 2: true }, used: 1300, best: 3 }; for (const E of [{}, { best: 4 }, exam, { ...exam, clock: false }, { ...exam, at: 9 }, { ...exam, done: true }]) note('exam', at({ part: 'exam', exam: E }));
    for (const seed of [1, 40000001, 56789012, 73456789, 98765432]) note('gas ' + seed, at({ part: 'write', frq: 'gas', frqs: { gas: { seed, open: true } } }));
    expect(Object.entries(left).map(([w, where]) => w + ' in ' + [...where].slice(0, 3))).toEqual([]);
  }, 180000);

  it('messages that appear after a click are translated too', async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true; const awardXP = vi.fn(), said = [], reports = []; document.getElementById('op-aria-live')?.remove(); const live = document.body.appendChild(document.createElement('div')); live.id = 'op-aria-live'; new MutationObserver(() => { if (live.textContent) said.push(live.textContent); }).observe(live, { childList: true, characterData: true, subtree: true });
    const run = async (w, steps) => { window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab; const host = document.body.appendChild(document.createElement('div')), root = ReactDOMClient.createRoot(host);
      function Host() { const [data, set] = React.useState(state(w)); return cfg.render(makeCtx({ toolData: data, setToolData: set, labToolData: data, setLabToolData: set, awardXP, t })); }
      await act(async () => { root.render(React.createElement(Host)); }); for (const s of steps) await act(async () => { host.querySelector(s).click(); await new Promise((r) => setTimeout(r, 60)); }); const text = host.querySelector('[data-ops-studio]').textContent, box = host.querySelector('[data-opw-report-text]'); if (box) reports.push(box.value); await act(async () => { root.unmount(); }); host.remove(); return text; };
    const g = { ...student('disc', 77, 'l', 's'), route: 'a' };
    await run({ part: 'data', lab: 'disc', labs: { disc: g } }, ['[data-opw-check]']); await run({ part: 'data', lab: 'disc', labs: { disc: { ...g, route: 'b' } } }, ['[data-opw-take]', '[data-opw-check]']); await run({ part: 'data', lab: 'disc', labs: { disc: { rows: [[500, 20]], h: 'l', v: 's' } } }, ['[data-opw-check]']);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } }); expect(await run({ part: 'write', frq: 'corner' }, ['[data-opw-copy]'])).toContain(fake('Copied. Paste it into a message or a document.'));
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw new Error('no'); } } }); expect(await run({ part: 'write', frq: 'corner' }, ['[data-opw-copy]'])).toContain(fake('Copying is blocked here. Select your text and copy it by hand.'));
    expect(await run({ part: 'write', frq: 'corner' }, ['[data-opw-grade]'])).toContain(fake('Write at least one answer first. On the exam, a blank earns nothing, and a good start often earns a point.'));
    await run({ part: 'write', frq: 'corner' }, ['[data-opw-option="up"]', '[data-opw-grade]']); await run({ part: 'ideas', idea: 'twice' }, ['[data-opw-say="FS"]']); expect(awardXP.mock.calls.length).toBe(3);
    const before = said.length; await run({ part: 'lessons', guide: { id: 'fade', step: 2 } }, ['[data-opw-bar-next]', '[data-opw-bar-finish]', '[data-opw-start]', '[data-opw-bar-close]']); expect(said.length).toBeGreaterThan(before + 2);
    const text = []; for (const w of [{ part: 'data', lab: 'disc' }, { part: 'data', lab: 'disc', labs: { disc: { ...g, checked: true } } }, { part: 'map', trust: { sure: 3, right: 2 }, frqs: { hair: { best: 4 } } }]) { const got = await run(w, ['[data-opw-report-open]', '[data-opw-report-copy]']); text.push(got); expect(got).toContain(fake('Copying is blocked here. The text is selected: copy it by hand.')); }
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } }); text.push(await run({ part: 'map' }, ['[data-opw-report-open]', '[data-opw-report-copy]'])); expect(text.flatMap(english)).toEqual([]); expect(reports.length).toBe(4); reports.forEach((r) => expect(english(r)).toEqual([])); awardXP.mock.calls.forEach((c) => expect(english(c[1])).toEqual(['OpticsLab'].filter((w) => c[1].includes(w))));
    const set = A.examSet('all', () => 0.61), E = { bank: A.bank.length, set, ans: { 1: set[1][1].indexOf(A.bank[set[1][0]].correct) } }, cheers = awardXP.mock.calls.length; await run({ part: 'exam', exam: E }, ['[data-opw-exam-choice="0"]', '[data-opw-exam-flag]', '[data-opw-exam-next]', '[data-opw-exam-finish]', '[data-opw-exam-again]']); expect(awardXP.mock.calls.length).toBe(cheers + 1); await run({ part: 'map', exam: { best: 4 } }, ['[data-opw-report-open]']); await run({ part: 'sheet' }, ['[data-opw-choose]', '[data-opw-case-next]', '[data-opw-choose="' + A.cases[1].eqs[0] + '"]']);
    expect(said.length).toBeGreaterThan(8); said.forEach((m) => expect(english(m)).toEqual([]));
  }, 60000);

  it('keeps long translations inside the drawings', () => {
    for (const vw of [400, 1100]) for (const w of [...A.labOrder.map((id) => { const q = A.labs[id].lines[0]; return { part: 'data', lab: id, labs: { [id]: student(id, 77, q.h, q.v) } }; }), ...A.frqOrder.map((id) => ({ part: 'write', frq: id, frqs: { [id]: { seed: 2, open: true } } })), ...A.ideaOrder.map((id) => ({ part: 'ideas', idea: id, ideas: { [id]: { say: 'TS' } } }))]) {
      const s = state(w); s.opticsLab.opViewportWidth = vw; const W = vw < 560 ? 340 : 620;
      show(s).querySelectorAll('[data-ops-studio] [data-ops-svg] text').forEach((e) => { if (e.closest('g[transform]')) return; const size = +(e.getAttribute('font-size') || 12), len = e.textContent.length * size * 0.55, x = +e.getAttribute('x'), a = e.getAttribute('text-anchor'), left = a === 'end' ? x - len : a === 'middle' ? x - len / 2 : x; expect(size).toBeGreaterThanOrEqual(8); expect(left, e.textContent).toBeGreaterThan(-3); expect(left + len, e.textContent).toBeLessThan(W + 3); });
    }
  }, 60000);

  // Runs last: by now everything above has been shown.
  it('has no registered workshop string that nothing ever shows', () => {
    for (const mode of ['home', 'apworkshop']) show({ opticsLab: { mode, opticsNavExpanded: true, showOpticsLibrary: true, opticsLibraryGroup: 'all' } });
    show({ opticsLab: { mode: 'apworkshop', opWorkshop: { part: 'design' } } });
    expect(Object.keys(words).filter((k) => /^ops_(work|lab|frq|idea|topic|lesson)_|apworkshop|quest_(datalab|frq|ideas)/.test(k) && !asked.has(k))).toEqual([]);
  });
});
