// Optics Lab — Mirror Paths, and the newer stations of Light Travel, Refraction Paths and
// the Instrument Bench: sun spots, light echoes, the view from under water, fibers, eyes, projectors.
// Physics is checked by tracing rays with vectors, not with the formulas that the tool uses.
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { React, ReactDOMServer, ReactDOMClient, resetStemLab, loadTool, renderTool, makeCtx } from './helpers/stem_widgets_smoke_harness.js';

const { act } = createRequire(import.meta.url)(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/test-utils'));
const FILE = 'stem_lab/stem_tool_optics.js', LONG = 180000, D = Math.PI / 180, SRC = readFileSync(resolve(process.cwd(), FILE), 'utf8');
let cfg, API, E, ST, GROUPS, W;
beforeAll(() => { resetStemLab(); cfg = loadTool(FILE, 'opticsLab'); API = window.AlloOptics.studios; E = API.engine; ST = API.stations; GROUPS = API.groups; W = window.AlloOptics.workshop; }, LONG);

const doc = (html) => { const el = document.createElement('div'); el.innerHTML = html; return el; };
const forget = () => { window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab; };
const page = (st) => { forget(); return doc(renderTool('opticsLab', { opticsLab: st })); };
const vals = (id, over) => API.values(ST[id], over);
function drawing(id, over, shown = true, W0 = 620, part = 'draw', t) { const st = ST[id], v = vals(id, over), src = part === 'inset' ? st.inset : st, p = API.pen(React.createElement, W0), H = src.height(W0); src.draw(p, st.model(v), v, W0, H, shown, t); return doc(ReactDOMServer.renderToStaticMarkup(p.svg(W0, H, 'x'))); }
const seg = (el) => ['x1', 'y1', 'x2', 'y2'].map((k) => +el.getAttribute(k));
const slope = (el) => { const [a, b, c, d] = seg(el); return (d - b) / (c - a); };
const reflect = (d, nx, ny) => { const k = 2 * (d[0] * nx + d[1] * ny); return [d[0] - k * nx, d[1] - k * ny]; };
const NEW = ['glass', 'turn', 'scope', 'pair', 'spoon', 'dish', 'leaf', 'echo', 'pond', 'fiber', 'eye', 'projector'];

describe('Mirror Paths: the physics', () => {
  it('a flat mirror shows as much of you at any distance, and half your height is enough', () => {
    for (const tall of [130, 170, 200]) for (const low of [20, 75, 100]) for (const far of [0.5, 3]) {
      const m = E.glass(tall, low), eye = tall - 11; let lowest = Infinity;
      for (let y = low; y < 250; y += 0.05) { const d = reflect([far * 100, y - eye], -1, 0), b = y + d[1] * (far * 100 / -d[0]); if (b >= 0 && b <= tall) lowest = Math.min(lowest, b); }
      expect(Math.abs(m.lowest - lowest), [tall, low, far].join()).toBeLessThan(0.11); expect(m.need).toBeCloseTo(tall / 2, 9);
    }
  });

  it('a turned mirror moves the beam by twice the angle, a turned lamp only once', () => {
    for (let x = 2; x <= 20; x += 2) { const by = (w) => E.turn(w, x).turn; expect(by('mirror')).toBeCloseTo(2 * x, 9); expect(by('lamp')).toBeCloseTo(x, 9); expect(by('both')).toBeCloseTo(x, 9); }
  });

  it('two mirrors at a right angle send every ray back the way it came', () => {
    for (const a of [-10, -5, 0, 5, 10]) for (const off of [-15, -5, 5, 15]) {
      const m = E.pair(90, a, off); expect(m.kind).toBe('back'); expect(m.hits).toBe(2); expect(m.out).toBeCloseTo(a, 6);
      // Every bounce obeys angle in = angle out at the mirror that it touches.
      const pts = m.pts; for (let i = 1; i < pts.length - 1; i++) { const u = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; }, L = Math.hypot(...pts[i]), n = [-pts[i][1] / L, pts[i][0] / L], inn = u(pts[i - 1], pts[i]), out = u(pts[i], pts[i + 1]), want = reflect(inn, n[0], n[1]); expect(out[0]).toBeCloseTo(want[0], 6); expect(out[1]).toBeCloseTo(want[1], 6); }
    }
    expect(E.pair(60, 5, 5).kind).toBe('flat'); expect(E.pair(45, 5, 5).kind).toBe('back'); expect(E.pair(120, 5, 5).kind).toBe('side');
  });

  it('curved mirrors: the image is where rays from a true sphere meet, close to the axis', () => {
    for (const kind of ['hollow', 'bulge']) for (const R of [10, 40, 80]) for (const d of [4, 18, 30, 55, 120]) {
      const m = E.curved(kind, R, d), s = kind === 'hollow' ? 1 : -1; if (m.none) { expect(kind).toBe('hollow'); expect(d).toBe(R / 2); continue; }
      const ray = (y) => { const x = s * (R - Math.sqrt(R * R - y * y)), o = reflect([x - d, y - 1e-3], (s * R - x) / R, -y / R); return [x, y, o[1] / o[0]]; }, a = ray(1e-4), b = ray(-1.7e-4), x = (b[1] - a[1] + a[2] * a[0] - b[2] * b[0]) / (a[2] - b[2]);
      expect(m.di / x, kind + R + ' ' + d).toBeCloseTo(1, 3); expect(m.m / ((a[1] + a[2] * (x - a[0])) / 1e-3)).toBeCloseTo(1, 3);
    }
  });

  it('a parabola gathers all parallel rays in one point, a sphere does not', () => {
    for (const f of [50, 100, 150]) for (const h of [5, 20, 45, 70]) {
      for (const shape of ['parabola', 'sphere']) { const q = E.dish(shape, f, h), e = 1e-4, sl = (E.dish(shape, f, h + e).x - E.dish(shape, f, h - e).x) / 2 / e, L = Math.hypot(1, sl), o = reflect([-1, 0], 1 / L, -sl / L); expect(q.cross).toBeCloseTo(q.x - h * o[0] / o[1], 2); }
      expect(E.dish('parabola', f, h).cross).toBeCloseTo(f, 6); expect(E.dish('sphere', f, h).cross).toBeLessThan(f);
    }
  });
});

describe('Newer stations: the physics', () => {
  it('sun spots, echoes, ponds and fibers', () => {
    expect(E.pin(10, 8).image).toBeCloseTo(8000 * 1.3927e6 / 149.6e6, 0); expect([E.pin(10, 8).state, E.pin(60, 0.8).state, E.pin(40, 4).state]).toEqual(['sun', 'hole', 'both']);
    expect(E.echo(200, 1).far).toBeCloseTo(29.98, 2); expect(E.echo(1500, 1.47).far).toBeCloseTo(152.96, 1);
    expect(E.pond(30, 1.333).up).toBeCloseTo(41.8, 1); expect(E.pond(48, 1.333).state).toBe('shore'); expect(E.pond(49, 1.333).state).toBe('floor'); expect(E.pond(10, 1.333).limit).toBeCloseTo(48.6, 1);
    for (const core of [1.45, 1.5, 1.62]) for (const coat of [1, 1.33, 1.44]) for (let a = 0; a <= 70; a += 5) { const m = E.guide(core, coat, a), wall = 90 - Math.asin(Math.sin(a * D) / core) / D; expect(m.wall).toBeCloseTo(wall, 6); expect(m.stays).toBe(core * Math.sin(wall * D) >= coat); expect(m.stays).toBe(a <= m.most + 1e-9); expect(m.keep === 1).toBe(m.stays); }
  });

  it('eyes: diverging glasses for near-sighted eyes, converging ones for reading at 65', () => {
    const at = (err, near, g, most) => E.eye(err, near, g, most).state;
    expect([at(-1.5, 0, 0, 12), at(-1.5, 0, 1.5, 12), at(-1.5, 0, -1.5, 12)]).toEqual(['front', 'front', 'on']); expect([at(0, 4, 0, 1), at(0, 4, -3, 1), at(0, 4, 3, 1)]).toEqual(['behind', 'behind', 'on']); expect(at(3, 0, 0, 12)).toBe('on'); expect(at(-1.5, 2.5, 0, 4)).toBe('on');
    for (const err of [0, -1.5, -5, 3]) for (const near of [0, 1, 2.5, 4]) for (const g of [-5, 0, 3]) { const m = E.eye(err, near, g, 4), meets = 1336 / (60 + m.uses + g - near); expect(m.at).toBeCloseTo(meets, 9); expect(m.disc).toBeCloseTo(4 * Math.abs(meets - m.long) / meets, 1); }
    expect(E.eye(-1.5, 0, 0, 12).farthest).toBeCloseTo(0.667, 3);
  });

  it('projector: a farther screen needs the slide closer to the lens, never at the focal point', () => {
    for (const f of [50, 100, 150]) for (const s of [1000, 2500, 6000]) { const m = E.project(f, s); expect(1 / m.d + 1 / s).toBeCloseTo(1 / f, 12); expect(m.d).toBeGreaterThan(f); expect(E.project(f, s + 500).d).toBeLessThan(m.d); }
  });
});

describe('Newer stations: the pictures show the numbers', () => {
  it('no picture gives the answer away before the prediction', () => {
    const secret = '[data-ops-seen],[data-ops-image],[data-ops-ray="air"],[data-ops-ray="mirror"],[data-ops-ray="core"],[data-ops-ray="leak"],[data-ops-ray="eye"],[data-ops-focus],[data-ops-edge],[data-ops-window],[data-ops-cone],[data-ops-copies],[data-ops-blur],[data-ops-now]';
    for (const id of NEW) for (const pr of ST[id].presets) for (const part of ST[id].inset ? ['draw', 'inset'] : ['draw']) { const el = drawing(id, pr.v, false, 620, part); expect(el.querySelector(secret), id + ' ' + part).toBeNull(); expect(el.innerHTML).not.toMatch(/NaN|Infinity|undefined/); }
  });

  it('a glass lens in front of the eye bends light the right way, and air does not bend it at all', () => {
    for (const look of ['star', 'screen', 'phone', 'print']) for (const g of [-5, -1.5, 0, 1.5, 5]) {
      const el = drawing('eye', { err: '0', look, age: '45', g }), come = slope(el.querySelector('[data-ops-ray="come"]')), then = slope(el.querySelector('[data-ops-ray="glasses"]'));      // upper ray: a negative slope runs away from the axis
      if (g === 0) expect(then, look).toBeCloseTo(come, 2); else if (g < 0) expect(then, look + g).toBeLessThan(come); else expect(then, look + g).toBeGreaterThan(come);
    }
  });

  it('pond, fiber and sun spot are drawn at the angles that the station reports', () => {
    const steep = (el) => { const [a, b, c, d] = seg(el); return Math.atan2(Math.abs(c - a), Math.abs(d - b)) / D; };
    for (const a of [10, 30, 45]) { const el = drawing('pond', { a }), m = E.pond(a, 1.333); expect(steep(el.querySelector('[data-ops-ray="water"]'))).toBeCloseTo(a, 0); expect(steep(el.querySelector('[data-ops-ray="air"]'))).toBeCloseTo(m.up, 0); }
    for (const w of [340, 620]) { const [x1, y1, x2, y2] = seg(drawing('pond', { a: 60 }, true, w).querySelector('[data-ops-ray="mirror"]')); expect(steep({ getAttribute: (k) => ({ x1, y1, x2, y2 })[k] })).toBeCloseTo(60, 0); expect(x2).toBeLessThan(w); }
    const f = drawing('fiber', { a: 20 }); expect(90 - steep(f.querySelector('[data-ops-ray="core"]'))).toBeCloseTo(E.guide(1.48, 1.44, 20).inside, 0); expect(f.querySelector('[data-ops-ray="leak"]') === null).toBe(E.guide(1.48, 1.44, 20).stays);
    const [up, down] = [...drawing('leaf', {}).querySelectorAll('[data-ops-ray]')]; expect(seg(up)[2] > seg(down)[2], 'the beams cross in the gap').toBe(+up.getAttribute('data-ops-ray') < 0);
  });

  it('each station explains itself in plain numbers for many settings', () => {
    let n = 11; const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
    for (const id of NEW) { const st = ST[id]; for (let i = 0; i < 40; i++) { const v = vals(id, Object.fromEntries(st.controls.map((c) => [c.k, c.options ? c.options[Math.floor(rnd() * c.options.length)].v : +(c.min + c.step * Math.floor(rnd() * ((c.max - c.min) / c.step + 1))).toFixed(4)]))), m = st.model(v), ch = st.choices(m, v), text = [st.why(m, v), st.describe(m, v, true), ...st.math(m, v), ...st.rows(m, v).map((r) => r.label + r.value)].join(' ');
      expect(text, id).not.toMatch(/NaN|undefined|Infinity|\{\w+\}/); expect(ch.map((c) => c.id), id).toContain(st.outcome(m, v)); expect(new Set(ch.map((c) => c.label)).size, id).toBe(ch.length); } }
  });
});

describe('Where the new studio appears', () => {
  it('is offered on the start page and in the tabs, and opens with its own name in the header', () => {
    expect(GROUPS.mirrorlab.stations).toEqual(['glass', 'turn', 'scope', 'pair', 'spoon', 'dish']); const home = page({ mode: 'home' }); expect(home.querySelector('#op-tab-mirrorlab')).not.toBeNull(); expect(home.textContent).toContain('14 benches');
    const el = page({ mode: 'mirrorlab' }); expect(el.querySelectorAll('[data-ops-station]').length).toBe(6); expect(el.querySelector('[data-op-regime]').getAttribute('data-op-regime')).toBe('ray'); expect(el.textContent).toContain('Mirror Paths');
    const c = cfg.questHooks.find((q) => q.id === 'op_studio_mirrors'), st = (list) => ({ opStudio: { stations: Object.fromEntries(list.map((s) => [s, { hits: 1 }])) } }); expect(c.check(st(GROUPS.mirrorlab.stations))).toBe(true); expect(c.check(st(GROUPS.mirrorlab.stations.slice(1)))).toBe(false);
  });

  it('the header names the right part of physics, and nothing where no part fits', () => {
    const of = (mode) => page({ mode }).querySelector('[data-op-regime]')?.getAttribute('data-op-regime') || '';
    expect(['refraction', 'mirrorlab', 'wavestudio', 'diffraction', 'polarization', 'photonlab', 'home', 'quiz', 'apworkshop'].map(of)).toEqual(['ray', 'ray', 'wave', 'wave', 'polar', 'photon', '', '', '']);
  });

  it('the start page opens with the paths, before the grid of topics', () => {
    const el = page({ mode: 'home' }); expect(el.querySelector('.opticslab-focus-panel').className).toContain('opticslab-focus-panel--compact'); expect(el.querySelectorAll('[data-oph-path]').length).toBe(8);
  });

  it('no text of the new parts is fixed in English', () => {
    const words = JSON.parse(readFileSync(resolve(process.cwd(), 'i18n_src/en/stem/optics.json'), 'utf8')).optics, part = SRC.slice(SRC.indexOf('function _opsMinus'), SRC.indexOf('// ── Studios and the shared shell')), keys = [...part.matchAll(/stem\.optics\.(ops_\w+)/g)].map((m) => m[1]);
    expect(keys.length).toBeGreaterThan(300); for (const k of keys) expect(words[k], k).toBeTruthy(); expect(SRC).not.toContain("' quiz questions mastered'");
  });
});

describe('Links inside a studio', () => {
  // One link used to replace the whole record of the studios, so every solved station was lost.
  it('never cost a student any progress', async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true; const tick = () => new Promise((done) => setTimeout(done, 5)); let checked = 0;
    for (const mode of Object.keys(GROUPS)) for (let i = 0; i < GROUPS[mode].links.length; i++) {
      forget(); const link = GROUPS[mode].links[i], stations = { shadow: { hits: 1 }, spoon: { hits: 2 }, dots: { hits: 1 } }, busy = { on: false }, saved = {}, host = document.body.appendChild(document.createElement('div')), root = ReactDOMClient.createRoot(host);
      const Tool = ({ data, set }) => { busy.on = true; try { return cfg.render(makeCtx({ toolData: data, setToolData: set, labToolData: data, setLabToolData: set, awardXP: vi.fn(), opMotionEnabled: false })); } finally { busy.on = false; } };
      const Host = () => { const [data, setData] = React.useState({ opticsLab: { mode, opStudio: { active: { [mode]: GROUPS[mode].stations[1] }, stations }, opWorkshop: { part: 'ideas', ideas: { swap: { done: true } }, labs: { lens: { done: true } } } } }), set = (x) => { if (busy.on) setTimeout(() => setData(x), 0); else setData(x); }; saved.now = data.opticsLab; return React.createElement(Tool, { key: (data.opticsLab || {}).mode, data, set }); };
      await act(async () => { root.render(React.createElement(Host)); }); await act(tick);
      const b = [...host.querySelectorAll('button')].find((q) => q.textContent.trim() === link.label); expect(b, mode + ': ' + link.label).toBeTruthy(); await act(async () => { b.click(); }); await act(tick);
      expect(saved.now.mode, link.label).toBe(link.patch.mode); for (const id of Object.keys(stations)) expect(saved.now.opStudio.stations[id]?.hits, link.label + ' keeps ' + id).toBe(stations[id].hits); expect(saved.now.opWorkshop.ideas?.swap?.done, link.label).toBe(true); expect(saved.now.opWorkshop.labs?.lens?.done, link.label).toBe(true);
      if (link.patch.opStudio) for (const m of Object.keys(link.patch.opStudio.active)) expect(saved.now.opStudio.active[m]).toBe(link.patch.opStudio.active[m]);
      await act(async () => { root.unmount(); }); host.remove(); checked++;
    }
    expect(checked).toBeGreaterThan(8);
  }, LONG);
});
