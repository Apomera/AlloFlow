// Optics Lab — the Design Desk (choose parts, test, improve) and the Second Look
// (solved stations come back after some days). The numbers of the jobs are checked
// with calculations done another way: matrices, a search for the sharp zone, traced rays.
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { React, ReactDOMServer, ReactDOMClient, resetStemLab, loadTool, renderTool, makeCtx } from './helpers/stem_widgets_smoke_harness.js';

const { act } = createRequire(import.meta.url)(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/test-utils'));
const FILE = 'stem_lab/stem_tool_optics.js', LONG = 180000, D = Math.PI / 180;
let cfg, API, ST, W, J;
beforeAll(() => { resetStemLab(); cfg = loadTool(FILE, 'opticsLab'); API = window.AlloOptics.studios; ST = API.stations; W = window.AlloOptics.workshop; J = W.jobs; }, LONG);
afterEach(() => { vi.useRealTimers(); });

const IDS = ['ring', 'dog', 'germ', 'salt', 'car', 'cook'];
// One design that works, and for every demand one design that fails there and nowhere else.
const WORKS = { ring: { front: 380, eyepiece: 12, width: 65 }, dog: { focal: 100, stop: '5.6', time: '1000', iso: '400' }, germ: { lens: '40', eyepiece: 12, color: '450' }, salt: { lines: '300', lens: 200, beam: 12 }, car: { pulse: 1, rate: '400', energy: 0.2, width: 36 }, cook: { width: 95, focal: 65, shape: 'sphere' } };
const ONE_FAULT = {
  ring: { big: { front: 100, eyepiece: 11, width: 20 }, bright: { front: 180, eyepiece: 5, width: 20 }, sharp: { front: 220, eyepiece: 7, width: 65 }, weight: { front: 350, eyepiece: 11, width: 70 }, short: { front: 510, eyepiece: 17, width: 60 } },
  dog: { frame: { focal: 20, stop: '2', time: '1000', iso: '100' }, deep: { focal: 90, stop: '2', time: '1000', iso: '100' }, still: { focal: 90, stop: '4', time: '250', iso: '100' }, light: { focal: 90, stop: '4', time: '1000', iso: '800' }, grain: { focal: 90, stop: '5.6', time: '2000', iso: '1600' } },
  germ: { big: { lens: '40', eyepiece: 5, color: '450' }, fine: { lens: '40', eyepiece: 10, color: '550' }, honest: { lens: '40', eyepiece: 17, color: '450' }, space: { lens: '100', eyepiece: 5, color: '450' } },
  salt: { apart: { lines: '100', lens: 120, beam: 11 }, slits: { lines: '300', lens: 120, beam: 0.5 }, edge: { lines: '300', lens: 120, beam: 14 }, box: { lines: '300', lens: 210, beam: 6 }, fits: { lines: '600', lens: 140, beam: 3 } },
  car: { dots: { pulse: 0.5, rate: '100', energy: 0.2, width: 33 }, echo: { pulse: 0.5, rate: '300', energy: 0.02, width: 10 }, size: { pulse: 0.5, rate: '300', energy: 0.1, width: 46 }, safe: { pulse: 0.5, rate: '300', energy: 0.38, width: 24 }, apart: { pulse: 2.5, rate: '300', energy: 0.2, width: 33 }, pause: { pulse: 0.5, rate: '700', energy: 0.12, width: 40 } },
  cook: { boil: { width: 40, focal: 20, shape: 'parabola' }, hit: { width: 90, focal: 20, shape: 'sphere' }, price: { width: 90, focal: 30, shape: 'parabola' }, low: { width: 90, focal: 75, shape: 'sphere' } }
};
const doc = (html) => { const el = document.createElement('div'); el.innerHTML = html; return el; };
const forget = () => { window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab; };
const page = (st) => { forget(); return doc(renderTool('opticsLab', { opticsLab: st })); };
const desk = (job, rec, more) => page({ mode: 'apworkshop', ...more, opWorkshop: { part: 'design', job, design: rec ? { [job]: rec } : undefined } });
const bad = (id, v) => W.checks(J[id], v).filter((q) => !q.ok).map((q) => q.id);
const seeded = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
function designs(id, count) {
  const j = J[id], rnd = seeded(id.length * 977 + 5), pick = (c, r) => c.options ? c.options[Math.floor(r * c.options.length)].v : +(c.min + c.step * Math.round(r * (c.max - c.min) / c.step)).toFixed(4);
  const list = [API.values(j, {}), WORKS[id], ...Object.values(ONE_FAULT[id]), ...[0, 0.9999].map((r) => Object.fromEntries(j.controls.map((c) => [c.k, pick(c, r)])))];
  while (list.length < count) list.push(Object.fromEntries(j.controls.map((c) => [c.k, pick(c, rnd())])));
  return list;
}
const picture = (id, v, part, width) => { const p = API.pen(React.createElement, width), H = part === 'draw' ? J[id].height(width) : width < 420 ? 170 : 200; J[id][part](p, J[id].model(v), v, width, H); return { el: doc(ReactDOMServer.renderToStaticMarkup(p.svg(width, H, 'x'))), H }; };
const near = (a, b, rel, tag) => expect(Math.abs(a - b), tag + ' ' + a + ' ' + b).toBeLessThanOrEqual(Math.max(1e-9, Math.abs(b) * rel));

describe('Design desk: the physics of the jobs', () => {
  it('telescope: two lenses followed with ray matrices', () => {
    for (const v of designs('ring', 60)) {
      const m = J.ring.model(v), lens = ([y, a], f) => [y, a - y / f], through = (r) => { const a = lens(r, v.front), s = v.front + v.eyepiece; return lens([a[0] + s * a[1], a[1]], v.eyepiece); };
      near(m.power, -through([0, 1e-5])[1] / 1e-5, 1e-9, 'power'); near(m.beam, -2 * through([v.width / 2, 0])[0], 1e-9, 'beam'); near(m.apparent, 2 * Math.atan(0.003 / 60) / D * 60 * m.power, 1e-4, 'angle');
    }
  });
  it('camera: image from the lens equation, and the sharp zone found by looking for it', () => {
    for (const v of designs('dog', 60)) {
      const m = J.dog.model(v), f = v.focal, at = (s) => 1 / (1 / f - 1 / s), N = 2 ** ({ 2: 2, 2.8: 3, 4: 4, 5.6: 5, 8: 6, 11: 7, 16: 8 }[v.stop] / 2), blur = (s) => f / N * Math.abs(at(s) - at(8000)) / at(s);
      const edge = (sharp, soft) => { for (let i = 0; i < 80; i++) { const c = (sharp + soft) / 2; if (blur(c) > 0.03) soft = c; else sharp = c; } return sharp; };
      near(m.size, 800 * at(8000) / 8000, 1e-9, 'size'); near(m.smear, 4000 / +v.time * at(8000) / 8000, 1e-9, 'smear');
      if (blur(1e9) > 0.03) near(m.depth, (edge(8000, 1e9) - edge(8000, f * 1.01)) / 1000, 1e-3, 'zone ' + JSON.stringify(v)); else expect(m.depth).toBeGreaterThan(1e3);
      expect(Math.abs(m.steps - Math.log2(1 / +v.time / (+v.stop) ** 2 * +v.iso * 125 * 64 / 100))).toBeLessThan(0.2);
    }
  });
  it('spectrometer: angles found from d sin θ = λ, and 982 slits just split the pair', () => {
    for (const v of designs('salt', 60)) {
      const m = J.salt.model(v), th = (nm) => Math.asin(nm / (1e6 / v.lines)), pos = (nm) => v.lens * Math.sin(th(nm) - th(550)) / Math.cos(th(nm) - th(550));
      near(m.apart, (pos(589.6) - pos(589)) / 0.005, 1e-6, 'gap'); near(m.spread, pos(700) - pos(400), 1e-9, 'spread');
    }
    const light = (seen, line) => { let x = 0, y = 0; for (let i = 0; i < 982; i++) { x += Math.cos(2 * Math.PI * i * seen / line); y += Math.sin(2 * Math.PI * i * seen / line); } return (x * x + y * y) / 982 ** 2; };
    expect(light(589, 589)).toBeCloseTo(1, 9); expect(light(589, 589.6)).toBeLessThan(0.002);
  });
  it('light echo: photons counted from a matt surface, times from the speed of light', () => {
    let all = 0; for (let i = 0; i < 2000; i++) { const a = (i + 0.5) / 2000 * Math.PI / 2; all += Math.cos(a) * 2 * Math.PI * Math.sin(a) * Math.PI / 4000; }
    for (const v of designs('car', 60)) { const m = J.car.model(v); near(m.photons, v.energy * 1e-6 / (6.62607015e-34 * 299792458 / 905e-9) * 0.03 * Math.PI * (v.width / 2000) ** 2 / 250 ** 2 / all, 1e-4, 'photons'); near(m.apart, 29.9792458 * v.pulse / 2, 1e-9, 'gap'); near(m.back, 500 / 299.792458, 1e-9, 'back'); near(m.power, v.energy * +v.rate, 1e-9, 'power'); }
  });
  it('solar cooker: every ray is reflected with vectors', () => {
    for (const v of designs('cook', 60)) {
      const m = J.cook.model(v), f = v.focal, h = v.width / 2; if (v.shape === 'sphere' && h > 1.88 * f) { expect(m.later).toBe(Infinity); continue; }
      const z = (x) => v.shape === 'sphere' ? 2 * f - Math.sqrt(4 * f * f - x * x) : x * x / 4 / f;
      const land = (x, deg) => { const s = (z(x + 1e-5) - z(x - 1e-5)) / 2e-5, L = Math.hypot(1, s), nx = -s / L, nz = 1 / L, d = [Math.sin(deg * D), -Math.cos(deg * D)], k = 2 * (d[0] * nx + d[1] * nz), o = [d[0] - k * nx, d[1] - k * nz]; return o[1] <= 0.02 ? Infinity : Math.abs(x + o[0] * (f - z(x)) / o[1]); };
      const most = (deg) => Math.max(...Array.from({ length: 41 }, (_, i) => land(h * (i - 20) / 20, deg))), late = Math.max(most(2.767), most(-2.767));
      if (late < 1e4) near(m.later, late, 2e-3, JSON.stringify(v)); else expect(m.later).toBe(Infinity);
      near(m.minutes * 60 * 595 * Math.PI * (h / 100) ** 2, 4186 * 80, 1e-9, 'energy');
    }
  });
  it('microscope: diffraction sets the finest detail', () => { for (const v of designs('germ', 30)) near(J.germ.model(v).finest, 0.61 * +v.color / { 4: 0.1, 10: 0.25, 40: 0.65, 100: 1.25 }[v.lens], 1e-9, 'detail'); });
});

describe('Design desk: the jobs are fair', () => {
  it('has the six jobs, each in the topic map or at the bench', () => { expect(W.jobOrder).toEqual(IDS); expect(Object.keys(J).sort()).toEqual(IDS.slice().sort()); IDS.forEach((id) => expect(ST[J[id].go], id).toBeTruthy()); });
  it.each(IDS)('%s: can be solved, the start design cannot stay, and every demand can be the one that decides', (id) => {
    const j = J[id], start = API.values(j, {}), demands = W.checks(j, start).map((q) => q.id);
    expect(bad(id, WORKS[id])).toEqual([]); expect(bad(id, start).length).toBeGreaterThan(0);
    expect(Object.keys(ONE_FAULT[id]).sort()).toEqual(demands.slice().sort());
    for (const [fault, v] of Object.entries(ONE_FAULT[id])) { expect(API.values(j, v)).toEqual(v); expect(bad(id, v), id).toEqual([fault]); }
    // Guessing does not get you there.
    expect(designs(id, 400).filter((v) => !bad(id, v).length).length).toBeLessThan(45);
  });
  it.each(IDS)('%s: texts and drawings stay whole for any design', (id) => {
    for (const v of designs(id, 40)) {
      const j = J[id], m = j.model(v), tag = id + ' ' + JSON.stringify(v);
      const words = [j.describe(m, v), j.seen(m, v), j.after(), ...j.know(), ...j.brief(), ...j.limits(m, v).flatMap((q) => [q.label, q.need, q.value, q.fix])];
      words.forEach((s) => { expect(typeof s === 'string' && s.length > 1, tag).toBe(true); expect(s, tag).not.toMatch(/NaN|undefined|null|Infinity|\[object|\{\w*\}/); });
      for (const width of [340, 620]) for (const part of ['draw', 'view']) {
        const { el, H } = picture(id, v, part, width); expect(el.innerHTML, tag + part).not.toMatch(/NaN|undefined|Infinity/);
        el.querySelectorAll('text').forEach((t) => { const size = +t.getAttribute('font-size'), w = t.textContent.length * size * 0.56, x = +t.getAttribute('x'), y = +t.getAttribute('y'), a = t.getAttribute('text-anchor'), left = a === 'end' ? x - w : a === 'middle' ? x - w / 2 : x; if (/\p{Extended_Pictographic}/u.test(t.textContent)) return; expect(left, tag + t.textContent).toBeGreaterThan(-6); expect(left + w, tag + t.textContent).toBeLessThan(width + 8); expect(y, tag + t.textContent).toBeGreaterThan(7); expect(y, tag + t.textContent).toBeLessThanOrEqual(H - 1); });
      }
    }
  }, LONG);
  it('draws the light where the calculation says it goes', () => {
    const nums = (e) => ['x1', 'y1', 'x2', 'y2'].map((k) => +e.getAttribute(k));
    // Telescope: both edge rays cross the axis at the focus of the front lens.
    for (const v of [WORKS.ring, API.values(J.ring, {})]) { const { el } = picture('ring', v, 'draw', 620), long = [...el.querySelectorAll('line')].map(nums).filter(([a, b, c, d]) => Math.abs(c - a) > 60 && Math.abs(d - b) > 5); expect(long.length).toBe(2); const s = 550 / 850; long.forEach(([a, b, c, d]) => expect(a + (78 - b) * (c - a) / (d - b)).toBeCloseTo(24 + v.front * s, 0)); }
    // Spectrometer: red, green and violet meet the sensor line where the model puts them.
    for (const v of [WORKS.salt, ONE_FAULT.salt.fits]) { const { el } = picture('salt', v, 'draw', 620), m = J.salt.model(v), k = (620 * 0.68 - 46) / 300, end = (nm) => nums(el.querySelectorAll('[data-opw-ray="' + nm + '"]')[0])[3]; expect(74 - end(700)).toBeCloseTo(m.right * k, 0); expect(74 - end(400)).toBeCloseTo(m.left * k, 0); expect(end(700)).toBeLessThan(end(400)); }
    // Cooker: a parabola brings the rays to one point, a sphere does not.
    const land = (v) => [...picture('cook', v, 'draw', 620).el.querySelectorAll('[data-opw-ray]')].map((e) => nums(e)[2]), spread = (v) => { const x = land(v); return Math.max(...x) - Math.min(...x); };
    expect(spread({ width: 120, focal: 40, shape: 'parabola' })).toBeLessThan(0.05); expect(spread({ width: 120, focal: 40, shape: 'sphere' })).toBeGreaterThan(5);
  });
});

// The real shell builds the tool anew on every change of page.
async function live(start, over) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true; forget();
  const host = document.body.appendChild(document.createElement('div')), root = ReactDOMClient.createRoot(host), saved = {}, awardXP = vi.fn();
  const Tool = ({ data, set }) => cfg.render(makeCtx({ toolData: data, setToolData: set, labToolData: data, setLabToolData: set, awardXP, ...over }));
  const Host = () => { const [data, set] = React.useState({ opticsLab: start }); saved.now = data.opticsLab; return React.createElement(Tool, { key: (data.opticsLab || {}).mode, data, set }); };
  await act(async () => { root.render(React.createElement(Host)); });
  const q = (s) => host.querySelector(s), click = async (s) => { expect(q(s), s).toBeTruthy(); await act(async () => { q(s).click(); }); };
  return { host, q, click, saved, awardXP, end: async () => { await act(async () => { root.unmount(); }); host.remove(); } };
}

describe('Design desk: the page', () => {
  it('asks before it shows: no result and no picture of the result until the design is tested', () => {
    for (const id of IDS) {
      const el = desk(id), v = API.values(J[id], {}), m = J[id].model(v); expect(el.querySelector('[data-opw-job]').getAttribute('data-opw-job')).toBe(id);
      expect(el.querySelector('[data-opw-result],[data-opw-view],[data-opw-fix],[data-opw-after]')).toBeNull(); expect(el.textContent).not.toContain(J[id].seen(m, v));
      W.checks(J[id], v).forEach((q) => { expect(el.textContent).toContain(q.need); expect(el.textContent).not.toContain(q.fix); });
    }
  });
  it('test → what went wrong → better design → solved, with a notebook, and points only once', async () => {
    const p = await live({ mode: 'apworkshop', opStudio: { stations: { shadow: { tries: 1, hits: 1 } } }, opWorkshop: { part: 'design', job: 'germ', ideas: { swap: { done: true } } } });
    await p.click('[data-opw-test]');
    expect(p.q('[data-opw-result]').getAttribute('data-opw-result')).toBe('2/4'); expect([...p.host.querySelectorAll('[data-opw-fix]')].map((e) => e.getAttribute('data-opw-fix'))).toEqual(['big', 'fine']); expect(p.q('[data-opw-view]')).toBeTruthy(); expect(p.awardXP).not.toHaveBeenCalled();
    await p.click('[data-opw-test]'); expect(p.saved.now.opWorkshop.design.germ.tests).toBe(1);      // the same design again is not a new test
    await p.click('[data-opw-option="lens=40"]'); expect(p.q('[data-opw-result]')).toBeNull(); expect(p.q('[data-opw-changed]')).toBeTruthy();
    await p.click('[data-opw-option="color=450"]'); await p.click('[data-opw-test]');
    expect(p.q('[data-opw-result]').getAttribute('data-opw-result')).toBe('4/4'); expect(p.q('[data-opw-after]').textContent).toContain(J.germ.after()); expect(p.awardXP).toHaveBeenCalledTimes(1);
    expect(p.host.querySelectorAll('[data-opw-log]').length).toBe(2); expect(W.job(p.saved.now, 'germ')).toMatchObject({ done: true, first: 2, tests: 2 });
    await p.click('[data-opw-reuse="1"]'); expect(p.saved.now.opWorkshop.design.germ.v).toEqual(API.values(J.germ, {})); expect(p.q('[data-opw-result]').getAttribute('data-opw-result')).toBe('2/4');   // tested before: the result is there at once
    await p.click('[data-opw-option="lens=40"]'); await p.click('[data-opw-option="color=450"]'); expect(p.q('[data-opw-result]')).toBeTruthy(); expect(p.awardXP).toHaveBeenCalledTimes(1);
    // Nothing else that was saved is touched, here or on the way to the station.
    expect(p.saved.now.opWorkshop.ideas.swap.done).toBe(true); await p.click('[data-opw-see]'); expect(p.saved.now.mode).toBe('instrumentbench'); expect(p.saved.now.opStudio.active.instrumentbench).toBe('microscope'); expect(p.saved.now.opStudio.stations.shadow.hits).toBe(1); expect(W.job(p.saved.now, 'germ').done).toBe(true);
    await p.end();
  }, LONG);
  it('keeps the best design, not the latest one, and still counts a job as solved after a bad test', async () => {
    const good = { front: 380, eyepiece: 12, width: 65 }, best = { front: 300, eyepiece: 10, width: 60 }, long = { front: 480, eyepiece: 15, width: 65 }; [good, best, long].forEach((v) => expect(bad('ring', v), JSON.stringify(v)).toEqual([]));
    const p = await live({ mode: 'apworkshop', opWorkshop: { part: 'design', job: 'ring', design: { ring: { v: best, top: good, first: 3, tests: 3 } } } });
    await p.click('[data-opw-test]'); expect(W.job(p.saved.now, 'ring').top).toEqual(best); await p.end();
    const r = await live({ mode: 'apworkshop', opWorkshop: { part: 'design', job: 'ring', design: { ring: { v: long, top: best, first: 3, tests: 4 } } } });
    await r.click('[data-opw-test]'); expect(W.job(r.saved.now, 'ring')).toMatchObject({ top: best, first: 3, done: true }); expect(r.awardXP).not.toHaveBeenCalled(); await r.end();
  }, LONG);
  it('believes no saved result: a design counts only if it really works', () => {
    expect(W.job({ opWorkshop: { design: { ring: { top: { front: 700, eyepiece: 30, width: 40 }, done: true, first: 1 } } } }, 'ring').done).toBe(false);
    for (const x of ['x', 7, [], null, { ring: 'x' }, { ring: { v: 5, log: 'x', top: [], tests: -4, at: {} } }, { ring: { v: { front: NaN, eyepiece: 'a', width: 1e99 }, log: [null, 3, [], { n: 'x', v: { front: Infinity } }], tests: 1e99, first: NaN } }]) {
      const el = page({ mode: 'apworkshop', opWorkshop: { part: 'design', job: 'ring', design: x } }); expect(el.querySelector('[data-opw-job="ring"]')).toBeTruthy(); expect(el.innerHTML).not.toMatch(/NaN|\[object|undefined/);
    }
    expect(page({ mode: 'apworkshop', opWorkshop: { part: 'design', job: '__proto__' } }).querySelector('[data-opw-job]').getAttribute('data-opw-job')).toBe('ring');
  });
  it('can be reached from the workshop, the start page, the bench and the topic map', async () => {
    const at = async (state, sel, job) => { const p = await live(state); await p.click(sel); expect(p.saved.now.mode).toBe('apworkshop'); expect(p.saved.now.opWorkshop.part).toBe('design'); if (job) expect(p.q('[data-opw-job]').getAttribute('data-opw-job')).toBe(job); expect(p.saved.now.opWorkshop.ideas.swap.done).toBe(true); await p.end(); }, opWorkshop = { ideas: { swap: { done: true } } };
    await at({ mode: 'apworkshop', opWorkshop }, '[data-opw-go="design"]'); await at({ mode: 'home', opWorkshop }, '[data-oph-work="design"]'); await at({ mode: 'apworkshop', opWorkshop: { ...opWorkshop, part: 'map' } }, '[data-opw-open="j:cook"]', 'cook');
    const p = await live({ mode: 'instrumentbench', opWorkshop }), link = [...p.host.querySelectorAll('button')].find((b) => /Design an instrument/.test(b.textContent)); await act(async () => { link.click(); }); expect(p.q('[data-opw-job]')).toBeTruthy(); expect(p.saved.now.opWorkshop.ideas.swap.done).toBe(true); await p.end();
    expect(W.topics.flatMap((t) => t.list).filter((c) => c.startsWith('j:')).sort()).toEqual(['j:car', 'j:cook', 'j:dog', 'j:germ', 'j:ring', 'j:salt']);
    const quest = cfg.questHooks.find((q) => q.id === 'op_design_desk'), solved = (...a) => ({ opWorkshop: { design: Object.fromEntries(a.map((id) => [id, { top: WORKS[id] }])) } }); expect(quest.check({})).toBe(false); expect(quest.check(solved('ring'))).toBe(false); expect(quest.check(solved('ring', 'cook'))).toBe(true); expect(quest.progress(solved('dog'))).toBe('1/2 jobs');
  }, LONG);
  it('names every control, demand and picture for a screen reader', () => {
    for (const id of IDS) {
      const v = WORKS[id], key = J[id].controls.map((c) => c.k + '=' + v[c.k]).join('|'), el = desk(id, { v, top: v, tests: 1, first: 1, at: key, log: [{ n: 1, v }] }), ids = new Set([...el.querySelectorAll('[id]')].map((e) => e.id));
      expect(el.querySelector('[data-opw-result]')).toBeTruthy(); el.querySelectorAll('[aria-labelledby]').forEach((e) => e.getAttribute('aria-labelledby').split(' ').forEach((x) => expect(ids.has(x), id + ' ' + x).toBe(true)));
      el.querySelectorAll('[data-opw-job] input').forEach((e) => { expect(el.querySelector('label[for="' + e.id + '"]').textContent.length).toBeGreaterThan(3); expect(e.getAttribute('aria-valuetext')).toBeTruthy(); });
      expect(el.querySelectorAll('[data-opw-check]').length).toBe(W.checks(J[id], v).length); el.querySelectorAll('[data-opw-check]').forEach((e) => expect(e.textContent).toContain('Met:')); el.querySelectorAll('[data-opw-job] [data-ops-svg]').forEach((e) => expect(e.getAttribute('role')).toBe('img'));
    }
  });
});

describe('Second look: what was solved comes back', () => {
  const rec = (day, streak, hits = 1, tries = 1) => ({ tries, hits, day, streak });
  it('waits longer after every time you still know it, and one day after a miss', () => {
    const L = W.look; expect(Array.from(L.wait)).toEqual([1, 1, 3, 7, 21, 60]); let r = { tries: 1, hits: 0, day: 0, streak: 0 }, today = 20000; const waits = [];
    for (let i = 0; i < 7; i++) { Object.assign(r, L.answered(r, true, today)); expect(L.due(r, today)).toBe(false); let n = 0; while (!L.due(r, today)) { today++; n++; } waits.push(n); }
    expect(waits).toEqual([1, 3, 7, 21, 60, 60, 60]);
    expect(L.answered(rec(20000, 4), false, 20003)).toEqual({ day: 20003, streak: 0 });
    let same = rec(20000, 1); for (let i = 0; i < 10; i++) Object.assign(same, L.answered(same, true, 20000)); expect(same).toMatchObject({ day: 20000, streak: 1 });   // ten in a row on one day count once
    expect(L.due(rec(0, 0, 0, 0), 20000)).toBe(false); expect(L.due(rec(0, 0), 20000)).toBe(true);     // never tried; solved before days were kept
    expect(L.due(rec(29000, 5), 20000)).toBe(false); expect(L.answered(rec(29000, 5), true, 20000).day).toBe(20000);   // a clock that was wrong heals itself
  });
  it('offers the longest overdue first, three at a time, and nothing to a newcomer', () => {
    vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 27, 12)); const t = W.look.today();
    expect(page({ mode: 'home' }).querySelector('[data-oph-due]')).toBeNull(); expect(page({ mode: 'home', opStudio: { stations: { shadow: rec(t, 1), layer: rec(t - 2, 2) } } }).querySelector('[data-oph-due]')).toBeNull();
    const el = page({ mode: 'home', opStudio: { stations: { shadow: rec(t - 1, 1), layer: rec(t - 40, 2), glare: rec(t - 14, 3), slit: rec(t - 1, 0, 0), bow: rec(t, 1) } } });
    expect(el.querySelector('[data-oph-due]').getAttribute('data-oph-due')).toBe('4'); expect([...el.querySelectorAll('[data-oph-look]')].map((e) => e.getAttribute('data-oph-look')).slice(0, 2)).toEqual(['layer', 'glare']); expect(el.querySelectorAll('[data-oph-look]').length).toBe(3);
    vi.setSystemTime(new Date(2026, 11, 27, 23, 59)); expect(W.look.today()).toBe(t); vi.setSystemTime(new Date(2026, 11, 28, 0, 1)); expect(W.look.today()).toBe(t + 1);   // the day changes at the student's midnight
  });
  it('gives a new setup, never takes a success away, and says when the station comes back', async () => {
    vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 27, 12)); const t = W.look.today(), old = { v: API.values(ST.layer, {}), open: true, pick: 'x', right: true, tries: 4, hits: 2, day: t - 5, streak: 2 };
    const p = await live({ mode: 'home', opStudio: { stations: { layer: old, corner: rec(t - 9, 1), shadow: rec(t, 1) }, active: { wavestudio: 'film' } }, opWorkshop: { path: 'bend', ideas: { swap: { done: true } } } });
    await p.click('[data-oph-look="layer"]'); let now = p.saved.now.opStudio.stations.layer; expect(p.saved.now.mode).toBe('refractlab'); expect(now).toMatchObject({ open: false, tries: 4, hits: 2 }); expect(now.v).not.toEqual(old.v); expect(p.q('[data-ops-predict]').getAttribute('data-ops-predict')).toBe('held');
    expect(p.saved.now.opWorkshop).toMatchObject({ path: 'bend', ideas: { swap: { done: true } } }); expect(p.saved.now.opStudio.active.wavestudio).toBe('film');
    await p.click('[data-ops-choice="' + ST.layer.outcome(ST.layer.model(now.v), now.v) + '"]'); expect(p.saved.now.opStudio.stations.layer).toMatchObject({ tries: 5, hits: 3, day: t, streak: 3 }); expect(p.q('[data-oph-wait]').getAttribute('data-oph-wait')).toBe('7');
    await p.click('[data-oph-look="corner"]'); now = p.saved.now.opStudio.stations.corner; const out = ST.corner.outcome(ST.corner.model(now.v), now.v), miss = ST.corner.choices(ST.corner.model(now.v), now.v).find((c) => c.id !== out).id;
    await p.click('[data-ops-choice="' + miss + '"]'); expect(p.saved.now.opStudio.stations.corner).toMatchObject({ hits: 1, streak: 0, day: t }); expect(p.q('[data-oph-wait]').getAttribute('data-oph-wait')).toBe('1'); expect(p.q('[data-oph-look]')).toBeNull(); expect(p.saved.now.opStudio.stations.shadow.hits).toBe(1);
    await p.end();
  }, LONG);
  it('reads damaged records without harm', () => { for (const x of [{ day: 'x', streak: 'y' }, { day: -5, streak: 99 }, { day: NaN, streak: Infinity }, { day: 1e99, streak: -3 }]) { const el = page({ mode: 'home', opStudio: { stations: { layer: { tries: 1, hits: 1, ...x } } } }); expect(el.querySelector('[data-oph]')).toBeTruthy(); expect(el.innerHTML).not.toMatch(/NaN|undefined|\[object/); } });
});

describe('Design desk and second look: translation', () => {
  const words = JSON.parse(readFileSync(resolve(process.cwd(), 'i18n_src/en/stem/optics.json'), 'utf8')).optics;
  const fake = (s) => s.replace(/\{\w+\}|[a-zA-Z]/g, (c) => c.length > 1 ? c : String.fromCharCode(c.charCodeAt(0) + 0x3cf)) + 'ж'.repeat(Math.ceil(s.length * 0.35)), asked = new Set();
  const t = (key, fb) => { const k = key.replace('stem.optics.', ''); asked.add(k); return words[k] ? fake(words[k]) : fb; };
  const show = (state, over) => { forget(); return doc(ReactDOMServer.renderToStaticMarkup(React.createElement(() => cfg.render(makeCtx({ toolData: { opticsLab: state }, labToolData: { opticsLab: state }, t, ...over }))))); };
  const english = (el) => el.innerHTML.replace(/<[^>]*>/g, ' ').replace(/&\w+;/g, ' ').replace(/\b(sin|cos|cm|mm|nm|ns|ISO|NA)\b/g, '').match(/[A-Za-z]{3,}/g) || [];
  it('shows every text of the new pages in the chosen language, and no text goes unused', () => {
    for (const id of IDS) for (const v of designs(id, 14)) for (const opViewportWidth of [400, 1100]) {
      const key = J[id].controls.map((c) => c.k + '=' + v[c.k]).join('|'), top = WORKS[id];
      for (const r of [{ v }, { v, top, first: 1, tests: 1, at: key, log: [{ n: 1, v }, { n: 2, v: top }] }, { v, top, first: 3, tests: 3, at: 'x', log: [{ n: 3, v: top }] }]) { const el = show({ mode: 'apworkshop', opViewportWidth, opWorkshop: { part: 'design', job: id, design: { [id]: r } } }).querySelector('[data-ops-studio]'); expect(english(el), id + JSON.stringify(v)).toEqual([]); }
    }
    vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 27, 12)); const d = W.look.today(), due = Object.fromEntries(['shadow', 'layer', 'corner', 'glare'].map((id) => [id, { tries: 1, hits: 1, day: d - 90, streak: 2 }]));
    expect(english(show({ mode: 'home', opStudio: { stations: due } }).querySelector('[data-oph-due]'))).toEqual([]);
    expect(english(show({ mode: 'home', opStudio: { stations: { layer: due.layer } } }).querySelector('[data-oph-due]'))).toEqual([]);
    const v = API.values(ST.prism, {}), key = ST.prism.controls.filter((c) => !c.free).map((c) => c.k + '=' + v[c.k]).join('|');
    for (const streak of [1, 3]) expect(english(show({ mode: 'refractlab', opStudio: { look: true, active: { refractlab: 'prism' }, stations: { ...due, prism: { v, open: true, key, pick: 'x', tries: 1, day: d, streak } } } }).querySelector('[data-ops-predict]'))).toEqual([]);
    show({ mode: 'instrumentbench' });
    // Said aloud, or shown while something happens: these are found in the code instead.
    const src = readFileSync(resolve(process.cwd(), FILE), 'utf8'), mine = Object.keys(words).filter((k) => /^ops_(job|desk|look)_/.test(k)); expect(mine.length).toBeGreaterThan(200);
    const silent = mine.filter((k) => !asked.has(k)); silent.forEach((k) => expect(src).toContain("'stem.optics." + k + "'")); expect(silent.map((k) => words[k]).sort()).toEqual(['OpticsLab — a design that works', 'Second look: {label}']);
  }, LONG);
  it('keeps long translations inside the pictures', () => {
    show({ mode: 'home' });
    for (const id of IDS) for (const v of designs(id, 12)) for (const width of [340, 620]) for (const part of ['draw', 'view']) picture(id, v, part, width).el.querySelectorAll('text').forEach((e) => {
      const size = +e.getAttribute('font-size'), w = e.textContent.length * size * 0.55, x = +e.getAttribute('x'), a = e.getAttribute('text-anchor'), left = a === 'end' ? x - w : a === 'middle' ? x - w / 2 : x; if (/\p{Extended_Pictographic}|K7|×/u.test(e.textContent)) return;
      expect(size, id + e.textContent).toBeGreaterThanOrEqual(8); expect(left, id + e.textContent).toBeGreaterThan(-1); expect(left + w, id + e.textContent).toBeLessThan(width + 1);
    });
  }, LONG);
  it('prints the design jobs and the second looks in the progress report', async () => {
    const p = await live({ mode: 'apworkshop', opStudio: { stations: { shadow: { tries: 3, hits: 3, day: 20000, streak: 2 }, layer: { tries: 1, hits: 1, day: 20000, streak: 1 } } }, opWorkshop: { part: 'map', design: { cook: { top: WORKS.cook } } } });
    await p.click('[data-opw-report="opw-progress"] [data-opw-report-open]'); const text = p.q('[data-opw-report="opw-progress"] textarea').value; expect(text).toContain('Design jobs solved: 1 of 6'); expect(text).toContain('Stations still known after a pause: 1 of 46'); await p.end();
  }, LONG);
});
