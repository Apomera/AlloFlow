// Optics Lab — Light Travel, Refraction Paths, Wave Studio and Instrument Bench.
// Physics is checked against independent calculations, drawings against the
// numbers printed beside them, and the shell against leaks and bad saves.
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { React, ReactDOMServer, ReactDOMClient, resetStemLab, loadTool, renderTool, makeCtx } from './helpers/stem_widgets_smoke_harness.js';

const { act } = createRequire(import.meta.url)(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/test-utils'));
const FILE = 'stem_lab/stem_tool_optics.js';
const RAD = Math.PI / 180;
let cfg, E, ST, GROUPS, API;
beforeAll(() => {
  resetStemLab();
  cfg = loadTool(FILE, 'opticsLab');
  API = window.AlloOptics.studios;
  E = API.engine; ST = API.stations; GROUPS = API.groups;
});

const modeOf = (id) => Object.keys(GROUPS).find((m) => GROUPS[m].stations.includes(id));
const studioState = (id, rec) => ({ opticsLab: { mode: modeOf(id), opStudio: { active: { [modeOf(id)]: id }, stations: { [id]: rec || {} } } } });
const keyOf = (st, v) => st.controls.filter((c) => !c.free).map((c) => c.k + '=' + v[c.k]).join('|');
const page = (id, rec) => renderTool('opticsLab', studioState(id, rec));
function doc(html) { const el = document.createElement('div'); el.innerHTML = html; return el; }
function drawing(id, v, shown, W = 620, part = 'draw') {
  const st = ST[id], src = part === 'inset' ? st.inset : st, p = API.pen(React.createElement, W), H = src.height(W);
  src.draw(p, st.model(v), v, W, H, shown);
  return doc(ReactDOMServer.renderToStaticMarkup(p.svg(W, H, 'x')));
}
const vals = (id, over) => API.values(ST[id], over);
const seg = (el) => ['x1', 'y1', 'x2', 'y2'].map((k) => +el.getAttribute(k));
const slope = (el) => { const [a, b, c, d] = seg(el); return (d - b) / (c - a); };
const fromVertical = (el) => { const [a, b, c, d] = seg(el); return Math.atan2(Math.abs(c - a), Math.abs(d - b)) / RAD; };
// Repeatable "random" numbers, so a failure can be reproduced.
function seeded(n) { return () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
function setups(id, count) {
  const st = ST[id], rnd = seeded(id.length * 7919 + 13), list = [vals(id, {})];
  st.presets.forEach((p) => list.push(vals(id, p.v)));
  ['min', 'max'].forEach((end) => list.push(vals(id, Object.fromEntries(st.controls.map((c) => [c.k, c.options ? c.options[0].v : c[end]])))));
  while (list.length < count) list.push(vals(id, Object.fromEntries(st.controls.map((c) => [c.k, c.options ? c.options[Math.floor(rnd() * c.options.length)].v
    : +(c.min + c.step * Math.round(rnd() * (c.max - c.min) / c.step)).toFixed(4)]))));
  return list;
}

describe('Optics studios — the physics matches independent calculations', () => {
  it('shadow edges agree with counting which lamp points each screen point can see', () => {
    for (const [S, D, a, b] of [[3, 6, 60, 40], [10, 4, 100, 40], [10, 4, 60, 80], [5, 5, 50, 50]]) {
      const m = E.shadow(S, D, a, b);
      for (let y = -12; y <= 12; y += 0.37) {
        let seen = 0; const N = 4000;
        for (let i = 0; i < N; i++) { const l = -S / 2 + S * (i + 0.5) / N, at = l + (y - l) * a / (a + b); if (Math.abs(at) > D / 2) seen++; }
        expect(m.visible(y)).toBeCloseTo(seen / N, 2);
      }
      expect(m.visible(m.outer / 2 + 0.01)).toBeCloseTo(1, 6);
      if (m.umbra > 0.1) expect(m.visible(m.umbra / 2 - 0.01)).toBeCloseTo(0, 6);
    }
  });

  it('intensity times sphere area returns the lamp power', () => {
    for (const r of [0.5, 1, 2, 6]) expect(E.intensity(12, r) * 4 * Math.PI * r * r).toBeCloseTo(12, 9);
  });

  it('the quickest crossing beats every other crossing and obeys Snell', () => {
    for (const [n1, n2] of [[1, 1.5], [2.4, 1], [1.5, 1.5], [1, 2.4]]) {
      const x = E.fastestCrossing(n1, n2, 1.2, 1.2, 4), t = E.travelTime(n1, n2, 1.2, 1.2, 4, x);
      for (let q = 0; q <= 4; q += 0.01) expect(E.travelTime(n1, n2, 1.2, 1.2, 4, q)).toBeGreaterThanOrEqual(t - 1e-12);
      expect(n1 * x / Math.hypot(1.2, x)).toBeCloseTo(n2 * (4 - x) / Math.hypot(1.2, 4 - x), 9);
    }
  });

  it('a layer never changes the final angle, and TIR is reported at the right face', () => {
    expect(E.layer(1, 1.52, 1.33, 6, 50).theta3Deg).toBeCloseTo(Math.asin(Math.sin(50 * RAD) / 1.33) / RAD, 9);
    expect(E.layer(1, 1.52, 1, 6, 50).theta3Deg).toBeCloseTo(50, 9);
    expect(E.layer(1.33, 1.52, 1, 6, 55).blockedAt).toBe(2);
    expect(E.layer(1.9, 1.2, 1.9, 6, 70).blockedAt).toBe(1);
  });

  it('apparent depth is where two neighbouring traced-back rays really cross', () => {
    for (const [nO, nV, d, view] of [[1.33, 1, 2, 0.001], [1.33, 1, 2, 65], [1, 1.33, 2, 15], [2.4, 1, 1, 40]]) {
      const ray = (deg) => { const tv = deg * RAD; return { x: d * Math.tan(Math.asin(nV * Math.sin(tv) / nO)), t: Math.tan(tv) }; };
      const a = ray(view - 0.001), b = ray(view + 0.001), depth = (b.x - a.x) / (b.t - a.t), m = E.apparentDepth(nO, nV, d, view);
      expect(m.seen).toBeCloseTo(depth, 4);
      expect(m.imageX).toBeCloseTo(ray(view).x - depth * Math.tan(view * RAD), 4);
    }
    expect(E.apparentDepth(1.33, 1, 2, 0).seen).toBeCloseTo(2 / 1.33, 9);
    expect(E.apparentDepth(1, 1.33, 2, 60).hidden).toBe(true);
  });

  it('prism minimum deviation agrees with a brute-force search', () => {
    for (const [n, A] of [[1.517, 60], [1.62, 45], [1.785, 60]]) {
      let best = Infinity, at = 0;
      for (let i = 0; i < 89.9; i += 0.01) { const p = E.prism(n, A, i); if (!p.blocked && p.deviation < best) { best = p.deviation; at = i; } }
      const m = E.prismMinimum(n, A);
      expect(m.deviation).toBeCloseTo(best, 3);
      expect(Math.abs(m.inDeg - at)).toBeLessThan(0.2);
    }
    expect(E.prismMinimum(1.785, 75)).toBeNull();
  });

  it('the 45° prism holds in air and leaks under water', () => {
    expect(E.cornerPrism(1.52, 1).tir).toBe(true);
    const wet = E.cornerPrism(1.52, 1.33);
    expect(wet.tir).toBe(false);
    expect(wet.criticalDeg).toBeCloseTo(61.04, 1);
    expect(wet.reflected).toBeLessThan(0.05);
  });

  it('magnifier, microscope and telescope reproduce the textbook results', () => {
    expect(E.magnifier(8, 8, 25)).toMatchObject({ state: 'clear', atF: true, power: 25 / 8 });
    const near = E.magnifier(8, 8 * 25 / 33, 25);
    expect(near.image).toBeCloseTo(25, 9); expect(near.power).toBeCloseTo(1 + 25 / 8, 9);
    expect(E.magnifier(8, 12, 25).state).toBe('norays'); expect(E.magnifier(8, 4, 25).state).toBe('tooclose');
    const mic = E.microscope(10, 0.25, 10, 550, 1);
    expect(mic.M).toBe(100); expect(mic.limitUm).toBeCloseTo(1.342, 3); expect(mic.state).toBe('merged');
    expect(1 / mic.fo).toBeCloseTo(1 / mic.objectMm + 1 / (160 + mic.fo), 9);
    const k = E.telescope('keplerian', 600, 30, 100), g = E.telescope('galilean', 600, 30, 100);
    expect([k.M, k.length, k.exitPupil]).toEqual([-20, 630, 5]); expect([g.M, g.length]).toEqual([20, 570]);
    expect(1 / k.fe).toBeCloseTo(1 / k.length + 1 / k.eyeRelief, 9);
    expect(k.rayleigh).toBeCloseTo(1.38, 2);
  });

  it('the Airy pattern has its peak, first zero and first bright ring in the right places', () => {
    expect(E.airy(0)).toBe(1); expect(E.airy(1)).toBeLessThan(1e-8); expect(E.airy(5.136 / 3.8317)).toBeCloseTo(0.0175, 4);
  });
});

describe('Optics studios — the newer stations, checked another way', () => {
  it('the toothed wheel reproduces Fizeau and agrees with stepping the wheel in time', () => {
    expect(E.toothWheel(720, 12.6, 8.633).dark).toBeCloseTo(12.06, 1);
    for (const [N, f, L] of [[720, 5, 8.6], [360, 41.3, 12], [200, 60, 15], [720, 30, 3.3]]) {
      const m = E.toothWheel(N, f, L), t = 2 * L * 1000 / 299792458, shift = N * f * t; let open = 0;
      for (let i = 0; i < 2000; i++) { const at = 0.5 * (i + 0.5) / 2000 - shift; if ((at - Math.floor(at)) < 0.5) open++; }   // gap = first half of each spacing
      expect(m.back).toBeCloseTo(open / 2000, 2); expect(m.micros).toBeCloseTo(t * 1e6, 6);
    }
  });

  it('the mirage ray agrees with Snell’s law through thousands of thin layers', () => {
    for (const [T, X] of [[-8, 800], [6, 1000], [-2, 500]]) {
      // Shoot from the eye at the printed angle and step through the air: n cos(angle to the ground) stays fixed.
      const m = E.airPath(T, X), n = (y) => 1.00027 - 0.93e-6 * T * y; let y = 0, a = -m.angleDeg * RAD; const dx = X / 20000;
      for (let i = 0; i < 20000; i++) { const dn = -0.93e-6 * T; y += Math.tan(a) * dx; a += dn / n(y) * dx; }
      expect(y).toBeCloseTo(0, 2); expect(-m.angleDeg * RAD * X).toBeCloseTo(-m.shift, 4); expect(m.height(X / 2)).toBeCloseTo(-m.sag, 6);
    }
  });

  it('the bow sits where a brute-force search finds the most light, and vanishes above index 2', () => {
    for (const [n, k] of [[1.3318, 1], [1.3435, 1], [1.52, 1], [1.93, 1], [1.3318, 2], [1.3435, 2], [1.52, 2]]) {
      // Turn the ray step by step with vectors rather than by the deviation formula, and find the stationary direction.
      const turn = (b) => { let [x, y] = [-Math.sqrt(1 - b * b), b], [dx, dy] = [1, 0], total = 0;
        const bend = (r, out) => { const c = -(dx * x + dy * y) * (out ? -1 : 1), s2 = r * r * (1 - c * c), k2 = r * c - Math.sqrt(1 - s2), sg = out ? -1 : 1, ox = dx, oy = dy; dx = r * dx + k2 * x * sg; dy = r * dy + k2 * y * sg; total += Math.atan2(ox * dy - oy * dx, ox * dx + oy * dy); };
        const go = () => { const h = -2 * (x * dx + y * dy); x += h * dx; y += h * dy; };
        bend(1 / n, false); go();
        for (let i = 0; i < k; i++) { const d = dx * x + dy * y, ox = dx, oy = dy; dx -= 2 * d * x; dy -= 2 * d * y; const q = Math.atan2(ox * dy - oy * dx, ox * dx + oy * dy); total += q > 0 ? q - 2 * Math.PI : q; go(); }
        bend(n, true); return Math.abs(total) / RAD; };
      let least = 1e9; for (let b = 0.002; b < 0.999; b += 0.001) least = Math.min(least, turn(b));
      const m = E.dropBow(n, k); expect(m.turn, n + ' ' + k).toBeCloseTo(least, 1); expect(E.dropRay(n, k, 0.5).turn).toBeCloseTo(turn(0.5), 6);
    }
    expect(E.dropBow(1.333, 1).away).toBeCloseTo(42.1, 1); expect(E.dropBow(1.333, 2).away).toBeCloseTo(50.9, 0);
    expect(E.dropBow(2.01, 1).bow).toBe(false); expect(E.dropBow(1.99, 1).bow).toBe(true);
  });

  it('every lens shape: a traced ray near the axis crosses at the printed focal length', () => {
    for (const shape of ST.shape.controls[0].options.map((o) => o.v)) for (const [n, nO] of [[1.52, 1], [1.52, 1.33], [1, 1.52], [2.4, 1.2]]) {
      const m = ST.shape.model(vals('shape', { shape, n, nO, R: 40 })), q = E.lensRay(n, nO, m.R1, m.R2, 0.02, 0.05);
      expect(-q.pts[1][1] / q.slope / m.f, shape + ' ' + n + '/' + nO).toBeCloseTo(1, 1);
    }
    expect(E.lensShape(1.5, 1, 20, -20).f).toBeCloseTo(20, 9); expect(E.lensShape(1.5, 1.5, 20, -20).f).toBe(Infinity);
  });

  it('camera blur follows similar triangles, and the sharp zone ends where blur reaches the limit', () => {
    for (const [f, N, s] of [[50, 2.8, 1], [85, 1.4, 1.5], [24, 5.6, 3], [200, 11, 9]]) {
      const m = E.camera(f, N, s, s * 4), v = 1 / (1 / f - 1 / (s * 1000)), vb = 1 / (1 / f - 1 / (s * 4000));
      expect(m.v).toBeCloseTo(v, 6); expect(m.blur).toBeCloseTo((v - vb) * (f / N) / vb, 6);
      expect(E.camera(f, N, s, m.near).blur).toBeCloseTo(0.03, 6); if (isFinite(m.far)) expect(E.camera(f, N, s, m.far).blur).toBeCloseTo(0.03, 6); else expect(E.camera(f, N, s, 1e7).blur).toBeLessThanOrEqual(0.03);
    }
  });

  it('spectrometer: adding up every grating line gives the same peak, width and split', () => {
    const m = E.spectrometer(300, 1, 2, 589, 589.6); expect(m.angleDeg).toBeCloseTo(Math.asin(589.3 * 300 / 1e6) / RAD, 6);
    expect([m.lit, Math.round(m.need)]).toEqual([600, 982]);
    // Sum 600 little waves at the angle that suits lam0, for light a bit off that wavelength.
    const sum = (off) => { const lam0 = 589.3, d = 1e6 / 300; let re = 0, im = 0; for (let i = 0; i < 600; i++) { const ph = 2 * Math.PI * i * lam0 / (lam0 + off); re += Math.cos(ph); im += Math.sin(ph); } return (re * re + im * im) / 360000 + 0 * d; };
    for (const u of [0, 0.3, 0.7, 1, 1.4]) expect(sum(u * m.finest)).toBeCloseTo(E.lineShape(u), 2);
    expect(E.spectrometer(1200, 2, 5, 589, 589.6).none).toBe(true);
  });

  it('interferometer brightness agrees with adding the two waves', () => {
    for (const [lam, d] of [[640, 160], [640, 320], [430, 160], [555, 1235], [700, 0]]) {
      let sum = 0; for (let i = 0; i < 400; i++) { const w = 2 * Math.PI * i / 400; sum += (Math.cos(w) + Math.cos(w + 2 * Math.PI * 2 * d / lam)) ** 2; }
      expect(E.michelson(lam, d).bright).toBeCloseTo(sum / 400 / 2, 6);
    }
  });

  it('thin film: adding up fifty echoes gives the same reflection, and the flip rule picks bright and dark', () => {
    for (const [n, nb, t, lam] of [[1.38, 1.52, 100, 550], [1.33, 1, 105, 560], [1.33, 1, 10, 560], [1.45, 1.33, 285, 550], [2, 1, 333, 470], [1.2, 2, 700, 690]]) {
      // Amplitudes at each surface; every trip down and back adds phase d.
      const r1 = (1 - n) / (1 + n), r2 = (n - nb) / (n + nb), t2 = 1 - r1 * r1, d = 4 * Math.PI * n * t / lam; let re = r1, im = 0;
      for (let k = 1; k <= 50; k++) { const a = t2 * r2 * Math.pow(-r1 * r2, k - 1); re += a * Math.cos(k * d); im += a * Math.sin(k * d); }
      expect(E.film(n, nb, t, lam).R).toBeCloseTo(re * re + im * im, 9);
    }
    const oneFlip = (k) => E.film(1.33, 1, (k + 0.5) * 560 / 2 / 1.33, 560), twoFlips = (k) => E.film(1.38, 1.52, k * 550 / 2 / 1.38, 550);
    for (const k of [0, 1, 2]) { expect(oneFlip(k).inStep).toBeCloseTo(1, 9); expect(oneFlip(k + 0.5).inStep).toBeCloseTo(0, 9); expect(twoFlips(k).inStep).toBeCloseTo(1, 9); expect(twoFlips(k + 0.5).inStep).toBeCloseTo(0, 9); }
    expect(E.film(1.52, 1.52, 300, 550).R).toBeCloseTo((0.52 / 2.52) ** 2, 9);
  });

  it('single slit: adding 4000 waves over their true distances gives the same brightness', () => {
    for (const [a, y, lam] of [[20, 27.5, 550], [20, 13.5, 550], [20, 41.5, 550], [50, 30, 400], [5, 80, 700], [33, 0, 600]]) {
      let re = 0, im = 0; const N = 4000, k = 2 * Math.PI / (lam * 1e-9);
      for (let i = 0; i < N; i++) { const q = a * 1e-6 * ((i + 0.5) / N - 0.5), far = Math.hypot(1, y * 1e-3 - q) - Math.hypot(1, y * 1e-3); re += Math.cos(k * far); im += Math.sin(k * far); }
      expect(E.oneSlit(a, y, lam).I).toBeCloseTo((re * re + im * im) / N / N, 3);
    }
    const m = E.oneSlit(20, 0, 550); expect(E.oneSlit(20, m.first, 550).I).toBeLessThan(1e-20);
  });

  it('glare: agrees with Fresnel’s sine and tangent laws and with energy conservation', () => {
    for (const n of [1.33, 1.52, 2.4]) for (const a of [5, 30, 53, 70, 85]) {
      const m = E.glare(n, a), i = a * RAD, r = Math.asin(Math.sin(i) / n), carry = n * Math.cos(r) / Math.cos(i);
      expect(m.s).toBeCloseTo((Math.sin(i - r) / Math.sin(i + r)) ** 2, 9); expect(m.p).toBeCloseTo((Math.tan(i - r) / Math.tan(i + r)) ** 2, 9);
      expect(m.s + carry * (2 * Math.cos(i) / (Math.cos(i) + n * Math.cos(r))) ** 2).toBeCloseTo(1, 9); expect(m.p + carry * (2 * Math.cos(i) / (n * Math.cos(i) + Math.cos(r))) ** 2).toBeCloseTo(1, 9);
      const b = E.glare(n, m.brewster); expect(b.p).toBeLessThan(1e-20); expect(b.bent + m.brewster).toBeCloseTo(90, 9);
    }
  });

  it('sky: the air crossed agrees with stepping through a curved, thinning atmosphere', () => {
    for (const up of [90, 45, 20, 10, 5]) {
      let sum = 0; const R = 6371, H = 8.4, ds = 0.05, u = up * RAD;
      for (let q = ds / 2; q < 1500; q += ds) sum += Math.exp(-(Math.hypot(q * Math.cos(u), R + q * Math.sin(u)) - R) / H) * ds;
      expect(E.airCrossed(up) / (sum / H), up + '°').toBeGreaterThan(0.97); expect(E.airCrossed(up) / (sum / H), up + '°').toBeLessThan(1.03);
    }
    expect(E.airCrossed(0)).toBeGreaterThan(35); expect(E.airCrossed(0)).toBeLessThan(40);
    expect((E.airDepth(450, 0) / E.airDepth(650, 0))).toBeCloseTo((650 / 450) ** 4, 0);
    const tint = [90, 45, 20, 10, 5, 2, 0].map((up) => E.sky(up, 0).sun); expect(tint[0].every((q) => q > 225)).toBe(true);
    for (let i = 1; i < tint.length; i++) { expect(tint[i][0]).toBe(255); expect(tint[i][1]).toBeLessThan(tint[i - 1][1]); expect(tint[i][2]).toBeLessThanOrEqual(tint[i - 1][2]); }
  });

  it('colors: a flat spectrum is white, and a draining soap film shows the known order of colors', () => {
    E.seenColor(() => 1).forEach((q) => expect(q).toBeGreaterThan(250));
    const film = (t) => E.seenColor((l) => E.film(1.33, 1, t, l).R / E.film(1.33, 1, 0, 500).most), [black, white, yellow, magenta, blue] = [5, 105, 150, 200, 250].map(film);
    expect(Math.max(...black)).toBeLessThan(40); expect(Math.min(...white)).toBeGreaterThan(200); expect(yellow[2]).toBeLessThan(0.5 * yellow[0]); expect(yellow[1]).toBeGreaterThan(150); expect(magenta[1]).toBeLessThan(20); expect(blue[2]).toBeGreaterThan(200); expect(blue[0]).toBeLessThan(20);
  });
});

describe('Optics studios — the drawing agrees with the numbers', () => {
  it('the newer drawings: gap fraction, mirage, lens rays, bokeh, rings and mirror slide', () => {
    let v = vals('wheel', { f: 9 }), m = ST.wheel.model(v);
    expect([...drawing('wheel', v, true).querySelectorAll('[data-ops-open]')].reduce((a, e) => a + +e.getAttribute('data-ops-open'), 0)).toBeCloseTo(m.back, 2);
    v = vals('air', { T: -8, X: 800 }); let svg = drawing('air', v, true); const y = (q) => +svg.querySelector('[data-ops-lamp="' + q + '"]').getAttribute('cy');
    expect(y('seen')).toBeGreaterThan(y('real')); svg = drawing('air', vals('air', { T: 6 }), true); expect(y('seen')).toBeLessThan(y('real'));
    v = vals('shape', {}); m = ST.shape.model(v); const focus = drawing('shape', v, true).querySelector('[data-ops-focus]'); expect((+focus.getAttribute('x1') - 620 * 0.32) / 6.2).toBeCloseTo(m.f, 1);
    v = vals('camera', { f: 85, N: '1.4', s: 1.5, b: 12 }); m = ST.camera.model(v); const lamps = drawing('camera', v, true).querySelectorAll('[data-ops-lamp]');
    expect(lamps.length).toBeGreaterThan(3); lamps.forEach((e) => expect(2 * e.getAttribute('r') * 36 / 620).toBeCloseTo(m.blur, 1));
    for (const [d, lam] of [[160, 640], [320, 640], [100, 500]]) { v = vals('michelson', { d, lam }); m = ST.michelson.model(v); const rings = [...drawing('michelson', v, true, 620, 'inset').querySelectorAll('[data-ops-ring]')].map((e) => +e.getAttribute('data-ops-ring')); expect(rings[0]).toBeGreaterThan(0.98); expect(rings[1]).toBeCloseTo(m.bright, 1); }
  });

  it('the wave drawings: summed waves, closing arrows, ray angles, filter and color bars', () => {
    const tall = (el) => { const y = el.getAttribute('points').split(' ').map((q) => +q.split(',')[1]); return Math.max(...y) - Math.min(...y); };
    for (const q of ST.film.presets) { const v = vals('film', q.v), m = ST.film.model(v), svg = drawing('film', v, true), one = tall(svg.querySelector('[data-ops-wave="1"]')); expect(tall(svg.querySelector('[data-ops-wave="sum"]')) / one / 2).toBeCloseTo(Math.sqrt(m.inStep), 1); }
    for (const q of ST.slit.presets) { const v = vals('slit', q.v), m = ST.slit.model(v), svg = drawing('slit', v, true, 620, 'inset'); expect(Math.pow(+svg.querySelector('[data-ops-sum]').getAttribute('data-ops-sum'), 2)).toBeCloseTo(m.I, 1); expect(svg.querySelectorAll('[data-ops-arrow]').length).toBe(12); }
    for (const q of ST.glare.presets.filter((x) => x.v.a)) { const v = vals('glare', q.v), m = ST.glare.model(v), svg = drawing('glare', v, true); expect(fromVertical(svg.querySelector('[data-ops-ray="back"]'))).toBeCloseTo(v.a, 0); expect(fromVertical(svg.querySelector('[data-ops-ray="bent"]'))).toBeCloseTo(m.bent, 0); expect(+svg.querySelector('[data-ops-left]').getAttribute('data-ops-left')).toBeCloseTo(m.left, 3); expect(!!svg.querySelector('[data-ops-right-angle]')).toBe(Math.abs(m.apart - 90) < 1.5); }
    const v = vals('sky', { up: 5 }), m = ST.sky.model(v); drawing('sky', v, true, 620, 'inset').querySelectorAll('[data-ops-bar]').forEach((e) => { const share = +e.getAttribute('height') / (184 - 36 - 18); expect(share).toBeCloseTo(m.through(+e.getAttribute('data-ops-bar')), 1); });
  });

  it('slab rays are drawn at the printed angles and the printed sideways shift', () => {
    for (const over of [{}, { n1: 1.6, n2: 1.1, n3: 1.6, th: 30 }, { n1: 1, n2: 1.47, n3: 1.33, th: 60 }]) {
      const v = vals('layer', over), m = ST.layer.model(v), svg = drawing('layer', v, true), q = (n) => svg.querySelector('[data-ops-ray="' + n + '"]');
      expect(fromVertical(q('in'))).toBeCloseTo(v.th, 0); expect(fromVertical(q('inside'))).toBeCloseTo(m.theta2Deg, 0); expect(fromVertical(q('out'))).toBeCloseTo(m.theta3Deg, 0);
      const s = svg.querySelector('[data-ops-shift]');
      if (m.shift != null) {
        const [x1, y1, x2, y2] = seg(s), [a, b, c, d] = seg(q('undeviated'));
        expect(Math.hypot(x2 - x1, y2 - y1) / 11).toBeCloseTo(Math.abs(m.shift), 1);
        expect(Math.abs((c - a) * (y2 - b) - (d - b) * (x2 - a)) / Math.hypot(c - a, d - b)).toBeLessThan(0.2);   // foot is on the dashed line
      }
    }
  });

  it('apparent depth: the traced-back lines pass through the drawn image', () => {
    for (const over of [{ view: 0 }, { view: 60 }, { nO: 1, nV: 1.33, view: 20 }]) {
      const v = vals('depth', over), svg = drawing('depth', v, true), im = svg.querySelector('[data-ops-image]');
      svg.querySelectorAll('[data-ops-ray="back"]').forEach((el) => expect(Math.hypot(+el.getAttribute('x2') - im.getAttribute('cx'), +el.getAttribute('y2') - im.getAttribute('cy'))).toBeLessThan(3));
    }
  });

  it('prism rays turn through the printed total bend', () => {
    const v = vals('prism', { th: 50 }), m = ST.prism.model(v), svg = drawing('prism', v, true);
    const a = Math.atan(slope(svg.querySelector('[data-ops-ray="in"]'))), b = Math.atan(slope(svg.querySelector('[data-ops-ray="out-green"]')));
    expect((b - a) / RAD).toBeCloseTo(m.deviation, 0);
  });

  it('refracted wavefront touches every wavelet, and no front is drawn for TIR', () => {
    const v = vals('wavelets', {}), m = ST.wavelets.model(v), svg = drawing('wavelets', v, true);
    const [x1, y1, x2, y2] = seg(svg.querySelector('[data-ops-front="refracted"]'));
    expect(Math.atan2(y1 - y2, x2 - x1) / RAD).toBeCloseTo(m.theta2Deg, 0);
    const waves = [...svg.querySelectorAll('[data-ops-wavelet]')];
    expect(waves.length).toBeGreaterThan(3);
    waves.forEach((w) => {
      const [, sx, cy, r] = w.getAttribute('d').match(/^M([\d.-]+) ([\d.-]+) A([\d.]+)/).map(Number), cx = sx + r;
      expect(Math.abs((x2 - x1) * (cy - y1) - (y2 - y1) * (cx - x1)) / Math.hypot(x2 - x1, y2 - y1)).toBeCloseTo(r, 0);
    });
    const tir = drawing('wavelets', vals('wavelets', { n1: 1.5, n2: 1, th: 60 }), true);
    expect(tir.querySelector('[data-ops-front="refracted"]')).toBeNull(); expect(tir.querySelector('[data-ops-front="reflected"]')).not.toBeNull();
  });

  it('instrument exit rays are parallel, and tilted by the printed magnification', () => {
    for (const type of ['keplerian', 'galilean', 'newtonian']) {
      const v = vals('telescope', { type }), m = ST.telescope.model(v), svg = drawing('telescope', v, true);
      const out = [...svg.querySelectorAll('[data-ops-ray="exit"]')].map((e) => +e.getAttribute('data-ops-slope'));
      out.forEach((s) => expect(s / Math.min(0.03, 0.55 / m.power)).toBeCloseTo(m.M, 1));
    }
    const slopes = [...drawing('microscope', vals('microscope', {}), true).querySelectorAll('[data-ops-ray="exit"]')].map((e) => +e.getAttribute('data-ops-slope'));
    expect(slopes[0]).toBeCloseTo(slopes[1], 5);
  });

  it('the Moon in the eyepiece is larger than the bare-eye Moon by the magnification', () => {
    const v = vals('telescope', {}), r = [...drawing('telescope', v, true, 620, 'inset').querySelectorAll('[data-ops-moon]')].map((e) => +e.getAttribute('data-ops-moon'));
    expect(r[1] / r[0]).toBeCloseTo(20, 1);
  });
});

const ids = ['shadow', 'falloff', 'wheel', 'wavelets', 'fermat', 'air', 'layer', 'depth', 'prism', 'corner', 'shape', 'bow', 'film', 'slit', 'glare', 'sky', 'magnifier', 'microscope', 'telescope', 'camera', 'spectrometer', 'michelson',
    'string', 'rope', 'stand', 'beats', 'doppler', 'glow', 'kick', 'dots', 'matter', 'orbit', 'ladder', 'compton',
  'leaf', 'echo', 'glass', 'turn', 'scope', 'pair', 'spoon', 'dish', 'pond', 'fiber', 'eye', 'projector'];

describe('Optics studios — every station, across its whole range', () => {
  it('covers exactly the registered stations', () => { expect(Object.keys(GROUPS).flatMap((m) => GROUPS[m].stations).sort()).toEqual(Object.keys(ST).sort()); expect(ids.slice().sort()).toEqual(Object.keys(ST).sort()); });

  it.each(ids)('%s: one right answer, finite text and drawing, nothing outside the frame', (id) => {
    const st = ST[id];
    for (const v of setups(id, 70)) {
      const m = st.model(v), choices = st.choices(m, v), out = st.outcome(m, v), tag = id + ' ' + JSON.stringify(v);
      expect(choices.filter((c) => c.id === out).length, tag).toBe(1);
      expect(new Set(choices.map((c) => c.label)).size, tag).toBe(choices.length);
      const words = [st.why(m, v), st.describe(m, v, true), st.describe(m, v, false), ...st.math(m, v), ...st.rows(m, v).map((r) => r.value), typeof st.takeaway === 'function' ? st.takeaway(m, v) : st.takeaway].join(' | ');
      expect(words, tag).not.toMatch(/NaN|undefined|null|Infinity|--|\[object/);
      for (const W of [340, 620]) for (const shown of [false, true]) for (const part of st.inset ? ['draw', 'inset'] : ['draw']) {
        const svg = drawing(id, v, shown, W, part), H = (part === 'inset' ? st.inset : st).height(W);
        expect(svg.innerHTML, tag).not.toMatch(/NaN|undefined|Infinity/);
        svg.querySelectorAll('text').forEach((t) => {
          const g = t.closest('g[transform]'), [dx, dy, sx, sy] = g ? g.getAttribute('transform').match(/^translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+) ([-\d.]+)\)$/).slice(1).map(Number) : [0, 0, 1, 1];
          const w = t.textContent.length * 6.7 * Math.abs(sx), x = dx + sx * t.getAttribute('x'), y = dy + sy * t.getAttribute('y'), anchor = t.getAttribute('text-anchor'), left = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
          const where = tag + ' W' + W + ' "' + t.textContent + '"';
          expect(left, where).toBeGreaterThan(-6); expect(left + w, where).toBeLessThan(W + 8);
          expect(y, where).toBeGreaterThan(8); expect(y, where).toBeLessThanOrEqual(H);
        });
      }
    }
  }, 90000);

  it('shows only these readings before a prediction (anything else would give the answer away)', () => {
    const live = Object.fromEntries(ids.map((id) => { const v = vals(id, {}); return [id, ST[id].rows(ST[id].model(v), v).filter((r) => !r.held).map((r) => r.label)]; }));
    expect(live).toEqual({
      shadow: [], falloff: ['Intensity at r₁'], wavelets: ['Speed in medium 1, c/n₁', 'Wavelength in medium 1', 'Frequency (both media)'], fermat: [],
      layer: ['n sin θ, kept all the way'], depth: ['True distance'], prism: ['Index (yellow light)'], corner: [],
      magnifier: ['Relaxed eye: N/f', 'Most possible: 1 + N/f'], microscope: ['Total magnification', 'Focal lengths: objective, eyepiece'],
      telescope: ['Lens or mirror to eyepiece', 'Finest detail (green light)', 'Light gathered vs a 7 mm pupil'],
      wheel: ['Path there and back', 'Travel time 2L/c'], air: ['Temperature difference over 5 m'], shape: ['Radii R₁ and R₂'], bow: ['Its angles θ₁ and θ₂'],
      camera: ['Width of the opening, f/N', 'Lens to sensor', 'Light compared with f/1.4'], spectrometer: ['Grating lines lit'], michelson: [],
      film: ['Wavelength inside the film', 'Extra distance (down and back)'], slit: ['Path difference, edge to edge'], glare: ['Light the surface reflects', 'Angle between reflected and bent ray'], sky: ['Air crossed, compared with straight down'],
      string: ['Speed before', 'Wavelength before'], rope: ['Speed beyond the boundary'], beats: ['Pitch that you hear'], stand: [], doppler: ['Distance between the two', 'Spacing from a siren at rest'], glow: [], kick: ['Work function φ'],
      dots: ['Points on the screen', 'Where one photon lands'], matter: [], orbit: ['Speed of the electron', 'Path once around, 2πr'], ladder: ['Energy of the start level', 'Energy of the end level'], compton: ['Photon energy before'],
      leaf: ['Width of the gap'], echo: ['Speed of the flash'], pond: ['Gaze in the water'], fiber: ['Angle to the axis inside the glass'], eye: ['Focal length of the glasses'], projector: ['Slide to lens, before'],
      glass: ['Height of your eyes'], turn: ['Angle of incidence before'], scope: ['Bounces'], pair: ['Slant of the arriving ray'], spoon: ['Focal length f'],
      dish: ['Rays near the middle cross at', 'Depth of the mirror', 'Light caught, compared with a mirror 10 cm wide'],
    });
  });

  it.each(ids)('%s: held results stay out of the page until a prediction is made', (id) => {
    const st = ST[id];
    for (const v of setups(id, 6)) {
      const m = st.model(v), el = doc(page(id, { v }));
      expect(el.querySelector('[data-ops-predict]').getAttribute('data-ops-predict')).toBe('held');
      expect(el.querySelector('[data-ops-verdict],[data-ops-takeaway]')).toBeNull();
      const held = st.rows(m, v).filter((r) => r.held);
      expect(held.length).toBeGreaterThan(0);
      expect(el.querySelectorAll('[data-ops-row="held"]').length).toBe(held.length);
      // Everything but the answer choices and controls: drawing, caption, readings.
      // A held value that merely equals one of the student's own settings is not a leak.
      const live = st.rows(m, v).filter((r) => !r.held).map((r) => r.value).concat(st.controls.filter((c) => !c.options).map((c) => v[c.k].toFixed(c.digits ?? 1) + (c.unit || ''))).join(' ');
      el.querySelectorAll('[data-ops-predict],[data-ops-control],nav').forEach((n) => n.remove());
      const text = el.querySelector('[data-ops-studio]').textContent;
      expect(text).not.toContain(st.why(m, v));
      held.filter((r) => /\d[\d.]{2,}/.test(r.value) && !live.includes(r.value)).forEach((r) => expect(text, id + ' leaks ' + r.label + ' ' + JSON.stringify(v)).not.toContain(r.value));
      const open = doc(page(id, { v, open: true, pick: st.outcome(m, v), key: keyOf(st, v), right: true, tries: 1, hits: 1 }));
      expect(open.querySelector('[data-ops-verdict="right"]').textContent).toContain(st.why(m, v));
      held.forEach((r) => expect(open.querySelector('[data-ops-studio]').textContent).toContain(r.value));
    }
  }, 240000);

  it.each(ids)('%s: "New setup" changes the setup and does not always give the same answer', (id) => {
    const st = ST[id], rnd = seeded(4242), seen = {};
    let v = vals(id, {});
    for (let i = 0; i < 60; i++) { const next = API.newSetup(st, v, rnd); expect(keyOf(st, next)).not.toBe(keyOf(st, v)); expect(vals(id, next)).toEqual(next); const o = st.outcome(st.model(next), next); seen[o] = (seen[o] || 0) + 1; v = next; }
    if (id !== 'falloff') { expect(Object.keys(seen).length).toBeGreaterThan(1); expect(Math.max(...Object.values(seen))).toBeLessThan(50); }
  });
});

describe('Optics studios — wiring, saving and hostile saves', () => {
  it('reaches all four studios from tabs, starters and home', () => {
    const el = doc(renderTool('opticsLab', { opticsLab: { mode: 'home' } }));
    for (const mode of Object.keys(GROUPS)) expect(el.querySelector('#op-tab-' + mode)).not.toBeNull();
    for (const sel of ['.op-starter-chip', '.opticslab-topic-shortcut']) {
      const text = [...el.querySelectorAll(sel)].map((b) => b.textContent).join('|');
      ['Light Travel', 'Refraction Paths', 'Wave Studio', 'Instrument Bench'].forEach((name) => expect(text, sel).toContain(name));
    }
    const lib = doc(renderTool('opticsLab', { opticsLab: { mode: 'propagation', showOpticsLibrary: true, opticsLibraryGroup: 'all' } }));
    for (const mode of Object.keys(GROUPS)) expect(lib.querySelector('#op-tab-' + mode)).not.toBeNull();
  });

  it('survives hostile saved state', () => {
    for (const bad of ['x', 7, [], [[]], { active: 'x', stations: 'y' }, { active: { propagation: { a: 1 } }, stations: { shadow: 5 } }, { active: { propagation: '__proto__' } },
      { stations: { shadow: { v: { S: 'big', D: NaN, a: Infinity, b: -1e9 }, open: 'yes', pick: {}, key: [], tries: -4, hits: 'x' } } }]) {
      const html = renderTool('opticsLab', { opticsLab: { mode: 'propagation', opStudio: bad } });
      expect(html).toContain('data-ops-station="shadow"'); expect(html).not.toMatch(/NaN|\[object/);
      expect(doc(html).querySelector('[data-ops-predict]').getAttribute('data-ops-predict')).toBe('held');
    }
  });

  it('offers no Play button when motion is off, but the wave can still be stepped', () => {
    const s = studioState('wavelets'); const play = (el) => [...el.querySelectorAll('.op-ops-btn')].filter((b) => /Play|Pause/.test(b.textContent)).length; expect(play(doc(renderTool('opticsLab', s)))).toBe(1);
    s.opticsLab.opMotionEnabled = false;
    const el = doc(renderTool('opticsLab', s));
    expect(play(el)).toBe(0); expect(el.textContent).toContain('Drag Time to step the wave');
  });

  it('gives quest credit only for correct predictions at every station', () => {
    const quest = cfg.questHooks.find((q) => q.id === 'op_studio_bench'), rec = { hits: 1 }, all = Object.fromEntries(GROUPS.instrumentbench.stations.map((id) => [id, rec]));
    expect(quest.check({})).toBe(false); expect(quest.check({ opStudio: 'x' })).toBe(false);
    expect(quest.check({ opStudio: { stations: { ...all, telescope: { tries: 3, hits: 0 } } } })).toBe(false);
    expect(quest.check({ opStudio: { stations: all } })).toBe(true); expect(quest.progress({ opStudio: { stations: all } })).toBe('8/8 stations');
  });

  it('predict → reveal → explore → new setup works by clicking, and is saved', async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab;
    const awardXP = vi.fn(), host = document.body.appendChild(document.createElement('div')), root = ReactDOMClient.createRoot(host);
    let current;
    function Host() {
      const [data, set] = React.useState(studioState('corner')); current = data;
      return cfg.render(makeCtx({ toolData: data, setToolData: set, labToolData: data, setLabToolData: set, awardXP }));
    }
    const q = (s) => host.querySelector(s), click = (s) => act(async () => { q(s).click(); });
    await act(async () => { root.render(React.createElement(Host)); });
    await click('[data-ops-choice="leaks"]');
    expect(q('[data-ops-verdict]').getAttribute('data-ops-verdict')).toBe('wrong'); expect(awardXP).not.toHaveBeenCalled();
    await click('[data-ops-choice="all"]');           // a second click cannot turn a wrong answer into a right one
    expect(current.opticsLab.opStudio.stations.corner).toMatchObject({ tries: 1, hits: 0, right: false });
    await click('[data-ops-preset="' + ST.corner.presets.findIndex((p) => p.label === 'Same prism under water') + '"]');
    expect(q('[data-ops-verdict]').getAttribute('data-ops-verdict')).toBe('exploring');
    await click('[data-ops-again]');
    expect(q('[data-ops-predict]').getAttribute('data-ops-predict')).toBe('held');
    expect(new Set([...host.querySelectorAll('[data-ops-choice]')].map((b) => b.style.borderColor)).size).toBe(1);   // no answer keeps its right or wrong marking
    const v = current.opticsLab.opStudio.stations.corner.v;
    await click('[data-ops-choice="' + ST.corner.outcome(ST.corner.model(v), v) + '"]');
    expect(q('[data-ops-verdict]').getAttribute('data-ops-verdict')).toBe('right'); expect(awardXP).toHaveBeenCalledTimes(1);
    const store = [window.localStorage, window.sessionStorage].map((s) => s && s.getItem('opticsLab.state.v1')).find(Boolean);
    expect(JSON.parse(store).opStudio.stations.corner).toMatchObject({ tries: 2, hits: 1 });
    await click('[data-ops-station="layer"]');
    expect(current.opticsLab.opStudio.active.refractlab).toBe('layer'); expect(current.opticsLab.opStudio.stations.corner.hits).toBe(1);
    await act(async () => { root.unmount(); }); host.remove();
  });
});

describe('Optics studios — translation', () => {
  const words = JSON.parse(readFileSync(resolve(process.cwd(), 'i18n_src/en/stem/optics.json'), 'utf8')).optics;
  // A made-up language: other letters, and longer than English, with the {slots} kept.
  const fake = (s) => s.replace(/\{\w+\}|[a-z]|[A-Z]/g, (c) => c.length > 1 ? c : String.fromCharCode(c.charCodeAt(0) + (c > 'Z' ? 0x3cf : 0x3cf))) + 'ж'.repeat(Math.ceil(s.length * 0.35));
  const asked = new Set();
  const t = (key, fb) => { const k = key.replace('stem.optics.', ''), w = words[k]; asked.add(k); return w ? fake(w) : fb; };
  const show = (state, over) => ReactDOMServer.renderToStaticMarkup(React.createElement(() => cfg.render(makeCtx({ toolData: state, labToolData: state, ...over }))));
  const plain = (el) => el.innerHTML.replace(/<[^>]*>/g, ' ').replace(/&\w+;/g, ' ');
  const partsOf = (st) => [...(st.draw ? ['draw'] : []), ...(st.inset ? ['inset'] : [])];
  // Symbols and units are the same in every language.
  const english = (s) => (s.replace(/\b(sin|cos|cm|mm|nm|ns|ps|ms|THz|keV|MeV)\b/g, '').match(/[A-Za-z]{3,}|\{\w*\}/g) || []);

  it('registers every studio string with exactly the English shown', () => {
    const src = readFileSync(resolve(process.cwd(), FILE), 'utf8'), calls = [...src.matchAll(/\b(?:__alloT|t)\('stem\.optics\.(ops_\w+)', '((?:[^'\\]|\\.)*)'\)/g)];
    expect(calls.length).toBe(src.split('stem.optics.ops_').length - 1);
    const used = new Set();
    for (const [, key, text] of calls) { used.add(key); expect(words[key], key).toBe(text.replace(/\\(.)/g, '$1')); }
    expect(Object.keys(words).filter((k) => k.startsWith('ops_') && !k.startsWith('ops_say_') && !used.has(k))).toEqual([]);   // ops_say_ texts: optics_core_language
  });

  it('leaves no English and no empty slot, at any setup, before or after predicting', () => {
    show({ opticsLab: { mode: 'home' } }, { t });                    // from here on the tool speaks the made-up language
    const left = {};
    const note = (where, s) => english(String(s == null ? '' : s)).forEach((w) => { (left[w] = left[w] || new Set()).add(where); });
    for (const id of Object.keys(ST)) {
      const st = ST[id]; let far = 0;
      for (const [i, v] of setups(id, 220).entries()) {
        const m = st.model(v), rare = id === 'prism' ? !m.min : id === 'depth' && m.seen > 8 && ++far < 6;
        [st.title, st.label, st.scope, st.idea, st.question, st.model_note, st.inset && st.inset.title, st.why(m, v), st.describe(m, v, false), st.describe(m, v, true),
          typeof st.takeaway === 'function' ? st.takeaway(m, v) : st.takeaway, ...st.math(m, v), ...st.choices(m, v).map((c) => c.label), ...st.rows(m, v).flatMap((r) => [r.label, r.value]),
          ...st.controls.flatMap((c) => [c.label, c.unit, ...(c.options || []).map((o) => o.label)]), ...st.presets.map((p) => p.label)].forEach((s) => note(id, s));
        if (i < 16 || rare) for (const shown of [false, true]) for (const part of partsOf(st)) drawing(id, v, shown, 620, part).querySelectorAll('text').forEach((e) => note(id + ' drawing', e.textContent));
      }
      for (const open of [false, true]) { const el = doc(show(studioState(id, { open }), { t })).querySelector('[data-ops-studio]'); el.querySelectorAll('style').forEach((s) => s.remove()); note(id + ' page', plain(el)); el.querySelectorAll('[aria-label],[aria-valuetext],[title]').forEach((e) => ['aria-label', 'aria-valuetext', 'title'].forEach((a) => note(id + ' ' + a, e.getAttribute(a)))); }
    }
    cfg.questHooks.filter((q) => q.id.startsWith('op_studio_')).forEach((q) => { note('quest', q.label); note('quest', q.progress({})); });
    expect(Object.entries(left).map(([w, at]) => w + ' in ' + [...at].slice(0, 3))).toEqual([]);
  }, 240000);

  it('translates what appears only after a click: verdicts, credit, tally, Play and Pause', async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab;
    const awardXP = vi.fn(), host = document.body.appendChild(document.createElement('div')), root = ReactDOMClient.createRoot(host);
    function Host() { const [data, set] = React.useState(studioState('corner')); return cfg.render(makeCtx({ toolData: data, setToolData: set, labToolData: data, setLabToolData: set, awardXP, t })); }
    const q = (s) => host.querySelector(s), click = (el) => act(async () => { el.click(); }), panel = () => q('[data-ops-studio]').textContent;
    await act(async () => { root.render(React.createElement(Host)); });
    await click(q('[data-ops-choice="leaks"]'));
    ['Not this time.', '(your choice)', '{hits} of {tries} predictions right here'].forEach((s) => expect(panel()).toContain(fake(s).replace('{hits}', 0).replace('{tries}', 1)));
    await click(q('[data-ops-station="layer"]')); await click(q('[data-ops-choice="same"]'));
    expect(panel()).toContain(fake('Correct.')); expect(awardXP.mock.calls[0][1]).toBe(fake('OpticsLab — {label}').replace('{label}', ST.layer.label));
    expect(english(plain(q('[data-ops-studio]')))).toEqual([]);
    await act(async () => { root.unmount(); }); host.remove();
    const wave = document.body.appendChild(document.createElement('div')), r2 = ReactDOMClient.createRoot(wave);
    await act(async () => { r2.render(React.createElement(() => cfg.render(makeCtx({ toolData: studioState('wavelets', { open: true }), labToolData: {}, t })))); });
    const play = [...wave.querySelectorAll('button')].find((b) => b.textContent === fake('▶ Play the wave'));
    await click(play); expect(play.textContent).toBe(fake('⏸ Pause')); await click(play); expect(play.textContent).toBe(fake('▶ Play the wave'));
    await act(async () => { r2.unmount(); }); wave.remove();
    const still = studioState('wavelets', { open: true }); still.opticsLab.opMotionEnabled = false;
    expect(doc(show(still, { t })).textContent).toContain(fake('Motion is off. Drag Time to step the wave.'));
  });

  it('keeps the sign in front of its number in right-to-left languages', () => {
    show({ opticsLab: { mode: 'home' } }, { t: (key, fb) => 'א ' + fb });
    const v = vals('prism', { th: 38 }), m = ST.prism.model(v);
    expect(m.change).toBeLessThan(0); expect(ST.prism.why(m, v)).toMatch(/\u2066−\d+\.\d+°\u2069/);
    show({ opticsLab: { mode: 'home' } }, {}); expect(ST.prism.why(m, v)).not.toMatch(/[\u2066\u2069]/);
  });

  it('changes language straight away, and changes back', () => {
    const at = (over) => doc(show(studioState('prism', { open: true }), over)).querySelector('[data-ops-studio]').textContent;
    const before = at({}), other = at({ t }), after = at({});
    expect(before).toContain('Take away:'); expect(other).not.toContain('Take away:'); expect(other).toContain(fake('Take away:')); expect(after).toBe(before);
  });

  it('names the studios in the chosen language in the tabs, quick buttons and home cards', () => {
    for (const mode of ['home', 'propagation']) {
      const text = doc(show({ opticsLab: { mode, opticsNavExpanded: true } }, { t })).textContent;
      ['Light Travel', 'Refraction Paths', 'Wave Studio', 'Instrument Bench'].forEach((n) => { expect(text, mode).toContain(fake(n)); expect(text, mode).not.toContain(n); });
    }
  });

  it.each(ids)('%s: keeps long translations inside the drawing', (id) => {
    show({ opticsLab: { mode: 'home' } }, { t });
    for (const W of [340, 620]) for (const v of setups(id, 8)) for (const part of [...partsOf(ST[id]), ...(ST[id].stage ? ['page'] : [])]) {
      const el = part === 'page' ? doc(show({ opticsLab: { ...studioState(id, { v, open: true }).opticsLab, opViewportWidth: W === 340 ? 400 : 1100 } }, { t })).querySelector('[data-ops-svg]') : drawing(id, v, true, W, part);
      if (id !== 'dots' && !(id === 'eye' && part === 'inset')) expect(el.querySelectorAll('text').length, id + ' ' + part).toBeGreaterThan(0);     // light that falls dot by dot, and what the eye sees, have no words
      el.querySelectorAll('text').forEach((e) => {
        if (e.closest('g[transform]')) return;                                                     // x counts from the moved group, not from the frame
        const size = +(e.getAttribute('font-size') || 12), w = e.textContent.length * size * 0.55, x = +e.getAttribute('x'), a = e.getAttribute('text-anchor'), left = a === 'end' ? x - w : a === 'middle' ? x - w / 2 : x;
        expect(size, id).toBeGreaterThanOrEqual(8); expect(left, id + ' ' + e.textContent).toBeGreaterThan(0); expect(left + w, id + ' ' + e.textContent).toBeLessThan(W);
      });
    }
  }, 240000);

  // Runs last: by now every page, reading, drawing and quest above has been shown.
  it('has no registered string that nothing ever shows', () => {
    const still = studioState('string', { open: true }); still.opticsLab.opMotionEnabled = false; show(still, { t });
    // Three texts belong to rare setups: an image beyond the left or right edge, and an eye that looks at a screen.
    drawing('spoon', vals('spoon', { kind: 'hollow', R: 10, d: 6 }), true, 340);
    drawing('spoon', vals('spoon', { kind: 'hollow', R: 10, d: 4 }), true, 340); drawing('eye', vals('eye', { err: '0', look: 'screen' }), true); show({ opticsLab: { mode: 'home', lastTopicTab: 'refraction', quizCompletedCount: 1 } }, { t });
    // The Light Table's own text is covered by optics_light_table.test.js.
    expect(Object.keys(words).filter((k) => k.startsWith('ops_') && !/^ops_(core|say|table|lt|scene|lab|frq|work|idea|topic|tank|lesson|eq|case|exam|home|path|lib|viz|job|desk|look)_|of_scenes_predicted|ui_no_sound|ui_ev$|lighttable|apworkshop|quest_(table|datalab|frq|ideas|tank|equations|path|jobs)/.test(k) && !asked.has(k))).toEqual([]);
  });
});
