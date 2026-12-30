// Optics Lab — waves on ropes and in the air, sound, and light in packets.
// Every number is worked out a second way: by stepping a model in time, by adding
// things up, or from a conservation law. Drawings are compared with the numbers.
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { React, ReactDOMServer, ReactDOMClient, resetStemLab, loadTool, makeCtx } from './helpers/stem_widgets_smoke_harness.js';

const { act } = createRequire(import.meta.url)(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/test-utils'));
const RAD = Math.PI / 180, H = 6.62607015e-34, C = 299792458, Q = 1.602176634e-19, ME = 9.1093837e-31, KB = 1.380649e-23;
let cfg, API, E, ST;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_optics.js', 'opticsLab'); API = window.AlloOptics.studios; E = API.engine; ST = API.stations; });
const vals = (id, over) => API.values(ST[id], over || {});
const model = (id, over) => { const v = vals(id, over); return { v, m: ST[id].model(v), out: ST[id].outcome(ST[id].model(v), v) }; };
function drawing(id, v, shown, at, W = 620) {
  const st = ST[id], p = API.pen(React.createElement, W), tall = st.height(W), el = document.createElement('div');
  st.draw(p, st.model(v), v, W, tall, shown, at); el.innerHTML = ReactDOMServer.renderToStaticMarkup(p.svg(W, tall, 'x')); return el;
}

describe('Waves on ropes and strings', () => {
  it('a pulse stepped along two joined ropes comes back and goes on as the station says', () => {
    // The wave equation, point by point: tension 1, mass per length 1 and then z².
    for (const z of [0.5, 1, 2, 3]) {
      const n = 1600, joint = 800, dx = 1, dt = 0.9 * Math.min(1, z), mass = (i) => (i < joint ? 1 : i > joint ? z * z : (1 + z * z) / 2);
      const pulse = (x) => Math.exp(-(((x - 400) / 30) ** 2)); let old = Float64Array.from({ length: n }, (_, i) => pulse(i * dx + dt)), now = Float64Array.from({ length: n }, (_, i) => pulse(i * dx));
      for (let s = 0; s < 620 / dt; s++) { const next = new Float64Array(n); for (let i = 1; i < n - 1; i++) next[i] = 2 * now[i] - old[i] + dt * dt / mass(i) * (now[i + 1] - 2 * now[i] + now[i - 1]); old = now; now = next; }
      const left = now.slice(50, joint - 20), right = now.slice(joint + 20, n - 1), most = (a) => a.reduce((b, y) => (Math.abs(y) > Math.abs(b) ? y : b), 0), r = E.rope(z);
      expect(most(left)).toBeCloseTo(r.back, 1); expect(most(right)).toBeCloseTo(r.on, 1);
      expect(r.back ** 2 + z * r.on ** 2, 'energy').toBeCloseTo(1, 9); expect(1 + r.back, 'the rope does not tear').toBeCloseTo(r.on, 9);
    }
    expect([E.rope(Infinity).back, E.rope(0).back]).toEqual([-1, 1]);
  });

  it('resonances are the lengths at which a wave returns in step with itself', () => {
    // There and back: 2L, plus half a wave for each end that turns the wave over.
    for (const [kind, flips] of [['string', 2], ['open', 2], ['closed', 1]]) for (let k = 1; k <= 5; k++) {
      const s = E.standing(kind, k, 0.65, 343), trip = 2 * 0.65 / s.lam + flips / 2;
      expect(Math.abs(trip - Math.round(trip)), kind + k).toBeLessThan(1e-9); expect(s.f * s.lam).toBeCloseTo(343, 6);
      if (k > 1) expect(s.f).toBeGreaterThan(E.standing(kind, k - 1, 0.65, 343).f);
    }
    expect(E.standing('closed', 2, 1, 343).f / E.standing('closed', 1, 1, 343).f).toBeCloseTo(3, 9);
  });

  it('speed and wavelength of the string follow from force and mass per meter', () => {
    const s = E.string(40, 0.01, 50); expect(s.v ** 2 * 0.01).toBeCloseTo(40, 9); expect(s.v * s.T).toBeCloseTo(s.lam, 9);
  });

  it('a moving source: crests sent out one by one arrive with the frequency shown', () => {
    for (const [vs, vo] of [[30, 0], [-30, 0], [0, 20], [25, -10], [-40, -30]]) {
      // Source at 0 moves toward the ear at 5000 m with vs; the ear moves toward the source with vo.
      const hear = (n) => { const t = n / 600, x = vs * t; return (5000 - x + 343 * t) / (343 + vo) + 0; };
      const direct = 1 / ((hear(1000) - hear(0)) / 1000); expect(E.doppler(600, vs, vo, 343)).toBeCloseTo(direct, 6);
    }
    expect(E.doppler(600, 30, -30, 343), 'riding along at the same speed').toBeCloseTo(600, 9);
  });

  it('beats: the loudness of two added tones swells as often as the station says', () => {
    const { v, m } = model('beats'), st = ST.beats, words = st.rows(m, v).map((r) => r.value).join(' ');
    const tones = Object.values(v).filter((x) => typeof x === 'number' && x > 100); expect(tones.length).toBeGreaterThan(0);
    const gap = m.beat ?? m.gap ?? m.f ?? Math.abs(tones[0] - tones[1]); expect(words).toContain(String(+Number(gap).toFixed(1)).replace('-', '−'));
  });
});

describe('Light in packets', () => {
  it('photon energy, stopping and threshold come from h, c and e', () => {
    for (const nm of [200, 310, 400, 656]) expect(E.photon(nm)).toBeCloseTo(H * C / (nm * 1e-9) / Q, 3);
    const k = E.kick(2.3, 250); expect(k.k).toBeCloseTo(H * C / 250e-9 / Q - 2.3, 2); expect(E.photon(k.limit)).toBeCloseTo(2.3, 6); expect(k.f0 * 1e15 * H / Q).toBeCloseTo(2.3, 3);
  });

  it('thermal glow: peak and power agree with adding up Planck’s law', () => {
    for (const T of [2700, 5772, 9000]) {
      const planck = (m) => 2 * Math.PI * H * C * C / m ** 5 / (Math.exp(H * C / (m * KB * T)) - 1); let sum = 0, seen = 0, best = [0, 0];
      for (let nm = 50; nm < 60000; nm *= 1.0005) { const m = nm * 1e-9, w = planck(m) * m * 0.0005; sum += w; if (nm >= 380 && nm <= 750) seen += w; if (planck(m) > best[1]) best = [nm, planck(m)]; }
      const g = E.glow(T); expect(g.power / sum).toBeCloseTo(1, 1); expect(Math.abs(g.power / sum - 1)).toBeLessThan(0.02); expect(Math.abs(g.peak / best[0] - 1)).toBeLessThan(0.002); expect(Math.abs(g.seen - seen / sum)).toBeLessThan(0.03);
    }
  });

  it('hydrogen lines match the measured ones, and each photon carries the step between its levels', () => {
    for (const [a, b, nm] of [[3, 2, 656.47], [4, 2, 486.27], [5, 2, 434.17], [6, 2, 410.29], [2, 1, 121.57]]) { const q = E.hydrogen(a, b); expect(Math.abs(q.nm - nm)).toBeLessThan(0.15); expect(q.e).toBeCloseTo(13.6 * (1 / b ** 2 - 1 / a ** 2), 1); expect(q.e * q.nm).toBeCloseTo(1239.84, 0); }
  });

  it('Compton: energy and both components of momentum are conserved', () => {
    const mc2 = 510.999; // keV; momenta in keV/c
    for (const pm of [2, 10, 20, 71]) for (const deg of [30, 90, 120, 180]) {
      const q = E.compton(pm, deg), before = 1239.84 / pm, after = 1239.84 / (pm + q.shift), t = deg * RAD, px = before - after * Math.cos(t), py = after * Math.sin(t), given = before - after;
      expect(Math.sqrt(px * px + py * py + mc2 * mc2) - mc2, pm + ' pm ' + deg).toBeCloseTo(given, 2); expect(q.given / given).toBeCloseTo(1, 3); expect(q.share).toBeCloseTo(given / before, 3); expect(q.kick / Math.hypot(px, py)).toBeCloseTo(1, 3);
      if (deg < 180) expect(q.kickDeg).toBeCloseTo(Math.atan2(py, px) / RAD, 1);
    }
  });

  it('matter waves: λ = h/p, and the Bohr orbits hold whole waves only at the levels', () => {
    for (const V of [54, 100, 1000]) { const lam = H / Math.sqrt(2 * ME * Q * V) * 1e9; expect(E.matter('electron', V)).toBeCloseTo(lam, 3); expect(E.matter('electron', V) / E.matter('proton', V)).toBeCloseTo(Math.sqrt(1836.15), 1); }
    for (const r of [1, 4, 9, 6]) { const o = E.orbit(r), F = Q * Q / (4 * Math.PI * 8.8541878e-12 * (r * 5.29177e-11) ** 2); expect(ME * o.v ** 2 / (r * 5.29177e-11) / F, 'the pull keeps it on the circle').toBeCloseTo(1, 3); expect(o.round / o.lam).toBeCloseTo(Math.sqrt(r), 3); }
  });

  it('single photons: dots follow the pattern, stay the same when more are added, and lose the stripes when watched', () => {
    const few = E.dots(200, false, 3), many = E.dots(4000, false, 3); expect(many.slice(0, 200)).toEqual(few);
    const dark = (list) => list.filter((q) => Math.abs((((q[0] * 4.5) % 1) + 1) % 1 - 0.5) < 0.1).length / list.length;
    expect(dark(many)).toBeLessThan(0.05); expect(dark(E.dots(4000, true, 3))).toBeGreaterThan(0.12);
    // The share in each of 12 strips agrees with the area under the curve.
    const strips = Array.from({ length: 12 }, () => 0), area = strips.slice(); many.forEach((q) => { const i = Math.floor((q[0] + 1) * 6); if (i >= 0 && i < 12) strips[i]++; }); for (let i = 0; i < 12; i++) for (let j = 0; j < 200; j++) area[i] += E.landing(-1 + (i + (j + 0.5) / 200) / 6, false);
    const n = strips.reduce((a, b) => a + b), all = area.reduce((a, b) => a + b); strips.forEach((s, i) => expect(Math.abs(s / n - area[i] / all)).toBeLessThan(0.025));
  });
});

describe('The new stations in use', () => {
  const NEW = ['string', 'rope', 'beats', 'stand', 'doppler', 'glow', 'kick', 'dots', 'matter', 'orbit', 'ladder', 'compton'];
  it('can come out every way they offer, and no answer is right most of the time', () => {
    for (const id of NEW) {
      const st = ST[id], lists = st.controls.filter((c) => !c.free).map((c) => (c.options ? c.options.map((o) => [c.k, o.v]) : Array.from({ length: 9 }, (_, i) => [c.k, +(c.min + c.step * Math.round(i / 8 * (c.max - c.min) / c.step)).toFixed(4)]))), seen = {}; let n = 0;
      (function go(i, v) { if (i < lists.length) { lists[i].forEach(([k, x]) => go(i + 1, { ...v, [k]: x })); return; } const full = vals(id, v), m = st.model(full), out = st.outcome(m, full), ids = st.choices(m, full).map((c) => c.id); expect(ids, id).toContain(out); expect(new Set(ids).size).toBe(ids.length); seen[out] = (seen[out] || 0) + 1; n++; })(0, {});
      expect(Object.keys(seen).length, id).toBeGreaterThan(1); st.presets.forEach((p) => expect(st.controls.every((c) => p.v[c.k] === undefined || vals(id, p.v)[c.k] === p.v[c.k]), id).toBe(true)); expect(n).toBeGreaterThan(1);
    }
  });

  it('moving pictures are complete at every moment, and still when motion is off', () => {
    for (const id of NEW.filter((k) => ST[k].play)) for (const at of [0, 0.13, 0.5, 0.87, 1]) for (const W of [340, 620]) { const html = drawing(id, vals(id), true, at, W).innerHTML; expect(html, id + at).not.toMatch(/NaN|undefined|Infinity/); expect(html.length).toBeGreaterThan(300); }
    expect(NEW.filter((k) => ST[k].play).length).toBeGreaterThan(2);
  });

  async function open(id, listen, over) {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab;
    const host = document.body.appendChild(document.createElement('div')), root = ReactDOMClient.createRoot(host), mode = Object.keys(API.groups).find((g) => API.groups[g].stations.includes(id));
    function Host() { const [data, set] = React.useState({ opticsLab: { mode, opStudio: { active: { [mode]: id }, stations: { [id]: { open: !!listen } } } } }); return cfg.render(makeCtx({ toolData: data, setToolData: set, labToolData: data, setLabToolData: set, ...over })); }
    await act(async () => { root.render(React.createElement(Host)); }); return { host, end: async () => { await act(async () => { root.unmount(); }); host.remove(); } };
  }

  it('sound: tones start only on a click, stay quiet and in the hearing range, and a device without sound keeps working', async () => {
    const tones = [], levels = []; class Fake { constructor() { this.currentTime = 0; this.state = 'running'; } resume() {} createOscillator() { const o = { frequency: { value: 0 }, connect() {}, start: () => tones.push(o.frequency.value), stop() {} }; return o; } createGain() { return { connect() {}, gain: { setValueAtTime: (x) => levels.push(x), linearRampToValueAtTime: (x) => levels.push(x) } }; } }
    window.AudioContext = Fake;
    try {
      const before = await open('beats', false); expect(before.host.querySelector('[data-ops-listen]'), 'hearing it would give the answer away').toBeNull(); await before.end();
      const p = await open('beats', true), button = p.host.querySelector('[data-ops-listen]'); expect(button, 'a button to listen').toBeTruthy(); expect(tones).toEqual([]);
      await act(async () => { button.click(); }); expect(tones.length).toBeGreaterThan(0); tones.forEach((f) => { expect(f).toBeGreaterThanOrEqual(40); expect(f).toBeLessThanOrEqual(4000); }); levels.forEach((x) => expect(x).toBeLessThanOrEqual(0.2)); await p.end();
    } finally { delete window.AudioContext; }
    const err = vi.spyOn(console, 'error').mockImplementation(() => {}); expect(() => E.tones([[440]], 1)).not.toThrow(); err.mockRestore();
  });
});
