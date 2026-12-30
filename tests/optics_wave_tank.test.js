// Optics Lab — the wave tank solves the wave equation live. Its waves must obey the
// same rules the rest of the lab teaches: λ/n, Snell, d sin θ = mλ, the focus of a dish.
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { React, ReactDOMServer, ReactDOMClient, resetStemLab, loadTool, renderTool, makeCtx } from './helpers/stem_widgets_smoke_harness.js';

const { act } = createRequire(import.meta.url)(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/test-utils'));
const RAD = Math.PI / 180, LONG = 300000;
let cfg, K, E;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_optics.js', 'opticsLab'); K = window.AlloOptics.studios.tank; E = K.engine; });
// Everything a screen reader is told, in order.
function listen() {
  document.getElementById('op-aria-live')?.remove(); const n = document.body.appendChild(document.createElement('div')), said = []; n.id = 'op-aria-live';
  new MutationObserver(() => { if (n.textContent) said.push(n.textContent); }).observe(n, { childList: true, characterData: true, subtree: true }); return said;
}
const pause = (ms) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const doc = (html) => { const el = document.createElement('div'); el.innerHTML = html; return el; };
const state = (t, more) => ({ opticsLab: { mode: 'wavestudio', opStudio: { tank: { on: true, ...t } }, ...more } });
const page = (t, more) => { window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab; return doc(renderTool('opticsLab', state(t, more))); };
const setup = (id, over) => { const v = {}; K.scenes[id].controls.forEach((c) => { v[c.k] = c.def; }); if (id === 'free') v.map = K.map(); return Object.assign(v, over); };
const scene = (id, over, steps) => { const v = setup(id, over), T = K.scenes[id], s = E.make(T.medium(v), T.source(v), v.lam); E.run(s, steps); return s; };
const C = 105;
// The direction and spacing of the crests at a point, from the phase of the wave there.
function crests(s, x, y, r = 8) {
  const at = (dx, dy) => s.u[E.at(s, x + dx, y + dy)], spots = [[-r, 0], [r, 0], [0, -r], [0, r], [0, 0]], a = spots.map((q) => at(...q)), lag = Math.round(s.long / 0.5 / 4), w = s.w * lag;
  E.run(s, lag); const ph = spots.map((q, i) => Math.atan2((at(...q) - a[i] * Math.cos(w)) / Math.sin(w), a[i])), wrap = (d) => d - 2 * Math.PI * Math.round(d / 2 / Math.PI);
  const half = (i, j) => wrap(ph[j] - ph[4]) - wrap(ph[i] - ph[4]), kx = half(0, 1) / 2 / r, ky = half(2, 3) / 2 / r; return { long: 2 * Math.PI / Math.hypot(kx, ky), deg: Math.atan2(ky, kx) / RAD };
}

describe('Wave tank — the physics', () => {
  it('an empty tank carries a flat, even wave of the right length', () => {
    for (const lam of [400, 700]) { const s = scene('free', { lam }, 2200), seen = []; for (let y = 5; y < 210; y += 20) for (let x = 30; x < 350; x += 16) seen.push(E.light(s, x, y)); expect(Math.min(...seen)).toBeGreaterThan(0.86); expect(Math.max(...seen)).toBeLessThan(1.14); expect(Math.abs(crests(s, 180, C, 5).long / (lam / 30) - 1)).toBeLessThan(0.03); }
  }, LONG);

  it('in glass the crests are λ/n apart and point where Snell’s law says', () => {
    for (const [from, n, th] of [['air', 1.5, 45], ['air', 1.8, 60], ['glass', 1.5, 30]]) {
      const s = scene('bend', { from, n, th }, 2600), out = Math.asin(from === 'air' ? Math.sin(th * RAD) / n : n * Math.sin(th * RAD)) / RAD, turn = th - out, inside = from === 'air' ? n : 1, c = crests(s, 180 + 70 * Math.cos(turn * RAD), C + 70 * Math.sin(turn * RAD), 5);
      expect(Math.abs(c.long / (600 / 30 / inside) - 1), from + n).toBeLessThan(0.04); expect(Math.abs(Math.abs(c.deg) - Math.abs(turn)), from + n + ' turned ' + c.deg).toBeLessThan(3);
      expect(+K.scenes.bend.rows(setup('bend', { from, n, th }))[1].value.replace('°', '')).toBeCloseTo(out, 1);
    }
  }, LONG);

  it('past the critical angle almost nothing travels on, but the wave reaches a little way out', () => {
    const s = scene('bend', { from: 'glass', n: 1.5, th: 55 }, 2600), off = (d) => E.light(s, 180 + d * Math.cos(55 * RAD), C + d * Math.sin(55 * RAD));
    expect(off(3)).toBeGreaterThan(0.2); expect(off(40)).toBeLessThan(off(3) / 20); expect(K.scenes.bend.out(setup('bend', { from: 'glass', n: 1.5, th: 55 }))).toBeNull();
  }, LONG);

  it('two openings: bright where the paths differ by mλ, dark halfway between', () => {
    const s = scene('slit2', {}, 2400), c = 30, x = 330 - 94, y = (m) => { const a = m * 20 / 2; return C + a * Math.sqrt(1 + x * x / (c * c - a * a)); };
    const mid = E.light(s, 330, C), dark = E.light(s, 330, y(0.5)), side = E.light(s, 330, y(1)); expect(dark).toBeLessThan(mid / 25); expect(side).toBeGreaterThan(mid * 0.6); expect(E.light(s, 330, 2 * C - y(1)) / side).toBeCloseTo(1, 1);
    expect(K.scenes.slit2.rows(setup('slit2')).map((r) => r.value)).toEqual(['19.5°', '5']);
  }, LONG);

  it('one opening: a narrow one fans out, a wide one makes a beam', () => {
    const side = (a) => { const s = scene('slit1', { a }, 2400); return E.light(s, 300, 15) / E.light(s, 300, C); }; expect(side(0.6)).toBeGreaterThan(0.55); expect(side(3)).toBeLessThan(0.15);
  }, LONG);

  it('a dish and a lens gather light near the focus of the ray rule', () => {
    const top = (s, a, b) => { let best = [0, 0]; for (let x = a; x < b; x++) best = E.light(s, x, C) > best[0] ? [E.light(s, x, C), x] : best; return best; };
    const dish = top(scene('mirror', {}, 2600), 80, 335), lens = top(scene('lens', {}, 2600), 135, 356), f = K.scenes.lens.focus(setup('lens'));
    expect(Math.abs(340 - dish[1] - 90)).toBeLessThan(8); expect(dish[0]).toBeGreaterThan(15); expect(f).toBeCloseTo(110, 0); expect(lens[1] - 108).toBeLessThan(f); expect(lens[1] - 108).toBeGreaterThan(0.65 * f); expect(lens[0]).toBeGreaterThan(4);
    const thin = scene('lens', { shape: 'concave' }, 2600); expect(E.light(thin, 330, C)).toBeLessThan(1);
  }, LONG);

  it('a glass strip leads light around its bend, and without glass it gets lost', () => {
    const kept = (n) => { const s = scene('pipe', { n }, 2400), at = (x, y) => { let q = 0; for (let k = -16; k <= 16; k++) q += E.light(s, x, y + k); return q; }; return at(345, C + 25) / at(30, C - 25); }; expect(kept(1.6)).toBeGreaterThan(0.6); expect(kept(1)).toBeLessThan(0.2);
  }, LONG);

  it('light fills in behind a small wall, most of all in the middle, and hardly notices a tiny one', () => {
    const s = scene('block', {}, 2400); expect(E.light(s, 110, C)).toBeLessThan(0.35); expect(E.light(s, 330, C)).toBeGreaterThan(E.light(s, 330, C + 26)); expect(E.light(s, 330, C)).toBeGreaterThan(0.1);
    const tiny = scene('block', { b: 0.2 }, 1800); expect(E.light(tiny, 330, C)).toBeGreaterThan(0.55);
  }, LONG);

  it('stays calm for a long time with the densest glass, and metal stays dark', () => {
    const map = K.map((x, y) => Math.hypot(x - 22, y - 17) < 9.5 ? 1 : x === 45 ? 2 : 0), s = scene('free', { n: 1.8, lam: 400, map }, 9000); let big = 0; for (const q of s.u) { expect(Number.isFinite(q)).toBe(true); big = Math.max(big, Math.abs(q)); } expect(big).toBeLessThan(12); expect(s.u[E.at(s, 272, 100)]).toBe(0); expect(E.light(s, 330, 100)).toBeLessThan(0.01);
  }, LONG);

  it('paints crests light, troughs dark and metal gray', () => {
    const s = scene('slit1', {}, 700), data = new Uint8ClampedArray(E.size.W * E.size.H * 4), sum = (x, y) => { const o = (y * E.size.W + x) * 4; return data[o] + data[o + 1] + data[o + 2]; }, along = []; E.shade(s, 'wave', [255, 150, 40], data);
    for (let x = 20; x < 80; x++) along.push([s.u[E.at(s, x, 60)], sum(x, 60)]); along.sort((a, b) => a[0] - b[0]); expect(along[0][1]).toBeLessThan(40); expect(along[59][1]).toBeGreaterThan(300); expect(sum(91, 20)).toBe(148 + 163 + 184);
    E.shade(s, 'light', [255, 150, 40], data); expect(sum(200, 4)).toBeLessThan(sum(40, 60)); for (let i = 3; i < data.length; i += 4) if (data[i] !== 255) throw new Error('see-through pixel');
  }, LONG);
});

describe('Wave tank — the page', () => {
  function mount(t, over) {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab;
    const awardXP = vi.fn(), said = listen(), host = document.body.appendChild(document.createElement('div')), root = ReactDOMClient.createRoot(host), saved = {};
    function Host() { const [data, set] = React.useState(state(t, { opMotionEnabled: false })); saved.now = data; return cfg.render(makeCtx({ toolData: data, setToolData: set, labToolData: data, setLabToolData: set, awardXP, ...over })); }
    const q = (s) => host.querySelector(s), click = (s) => act(async () => { q(s).click(); });
    const wait = async (test) => { for (let i = 0; i < 900 && !test(); i++) await act(async () => { await new Promise((r) => setTimeout(r, 25)); }); expect(test()).toBeTruthy(); };
    const fire = (el, ev) => act(async () => { el.dispatchEvent(ev); });
    return { start: () => act(async () => { root.render(React.createElement(Host)); }), end: async () => { await act(async () => { root.unmount(); }); host.remove(); }, q, click, wait, fire, awardXP, said, tank: () => saved.now.opticsLab.opStudio.tank, lab: () => saved.now.opticsLab, host };
  }

  it('is one click away in the Wave Studio, and the stations are still there', async () => {
    const p = mount({ on: false }); await p.start(); expect(p.q('[data-ops-station="film"]')).not.toBeNull(); expect(p.q('[data-opk-page]')).toBeNull();
    await p.click('[data-opk-on="yes"]'); expect(p.q('[data-opk-page="slit1"]')).not.toBeNull(); expect(p.q('[data-ops-station]')).toBeNull(); await p.click('[data-opk-on="no"]'); expect(p.q('[data-ops-station="film"]')).not.toBeNull(); await p.end();
    expect(doc(renderTool('opticsLab', { opticsLab: { mode: 'propagation', opStudio: { tank: { on: true } } } })).querySelector('[data-opk-page],[data-opk-on]')).toBeNull();
  });

  it('asks first and keeps the answer, the light and the controls back until then', () => {
    for (const id of K.order.filter((q) => q !== 'free')) {
      const T = K.scenes[id], held = page({ scene: id }), open = page({ scene: id, picks: { [id]: { pick: T.right, done: true } } });
      expect(T.options.filter((o) => o.id === T.right).length, id).toBe(1); expect(held.querySelectorAll('[data-opk-choice]').length, id).toBe(4); expect(held.textContent).not.toContain(T.why()); expect(held.querySelector('[data-opk-play],[data-opk-control],[data-opk-row]')).toBeNull(); expect(held.innerHTML).not.toContain('✓ ' + T.options.find((o) => o.id === T.right).label);
      expect(open.textContent).toContain(T.why()); expect(open.querySelector('[data-opk-verdict]').getAttribute('data-opk-verdict')).toBe('right'); expect(open.querySelectorAll('[data-opk-control]').length).toBe(T.controls.filter((c) => !c.options).length);
    }
    const longest = K.order.filter((id) => id !== 'free' && K.scenes[id].options.every((o) => o.label.length <= K.scenes[id].options.find((q) => q.id === K.scenes[id].right).label.length)); expect(longest.length).toBeLessThan(4);
  });

  it('a right answer lights the lamp, pays once and stays ticked; a wrong one can be asked again', async () => {
    const p = mount({ scene: 'pipe' }); await p.start(); await p.click('[data-opk-choice="out"]'); expect(p.q('[data-opk-verdict]').getAttribute('data-opk-verdict')).toBe('wrong'); expect(p.awardXP).not.toHaveBeenCalled(); expect(p.q('[data-opk-done]').getAttribute('data-opk-done')).toBe('0');
    await p.wait(() => p.said.includes('The light has settled.')); expect(parseFloat(p.q('[data-opk-clock]').textContent)).toBeGreaterThan(70); expect(p.q('[data-opk-graph]').getAttribute('d').length).toBeGreaterThan(300);
    await p.click('[data-opk-reask]'); expect(p.q('[data-opk-verdict]')).toBeNull(); await p.click('[data-opk-choice="follow"]'); expect(p.awardXP).toHaveBeenCalledTimes(1); expect(p.tank().picks.pipe).toEqual({ pick: 'follow', done: true }); expect(p.q('[data-opk-reask]')).toBeNull(); expect(p.q('[data-opk-scene="pipe"]').textContent).toContain('✓');
    const before = p.q('[data-opk-clock]').textContent; await p.wait(() => p.q('[data-opk-skip]').getAttribute('aria-disabled') !== 'true'); await p.click('[data-opk-step]'); expect(p.q('[data-opk-clock]').textContent).not.toBe(before); await p.click('[data-opk-again]'); expect(p.q('[data-opk-clock]').textContent).toBe('0.0 fs');
    await p.click('[data-opk-rule-toggle]'); expect(p.q('[data-opk-rule="pipe"]')).not.toBeNull(); await p.click('[data-opk-view="light"]'); expect(p.tank().view).toBe('light'); await p.end();
  }, LONG);

  it('drawing by keyboard and by pointer changes the map, and never blocks the lamp', async () => {
    const p = mount({ scene: 'free' }); await p.start(); const pad = p.q('[data-opk-tank] svg'), key = (k, shiftKey) => p.fire(pad, new KeyboardEvent('keydown', { key: k, shiftKey, bubbles: true, cancelable: true }));
    await key('ArrowRight', true); await key('ArrowDown'); expect(p.q('[data-opk-cursor]').getAttribute('data-opk-cursor')).toBe('15,18'); await pause(80); expect(p.said.at(-1)).toBe('Column 15, row 18: air'); await key(' '); expect(p.tank().map.charAt(18 * 60 + 15)).toBe('2');
    await p.click('[data-opk-tool="1"]'); await key('Enter'); expect(p.tank().map.charAt(18 * 60 + 15)).toBe('1'); for (let i = 0; i < 5; i++) await key('ArrowLeft', true); expect(p.q('[data-opk-cursor]').getAttribute('data-opk-cursor')).toBe('2,18');
    const box = pad.parentElement; box.getBoundingClientRect = () => ({ left: 0, top: 0, width: 620, height: 303 }); const at = (type, x, y) => { const e = new MouseEvent(type, { bubbles: true, clientX: x, clientY: y }); return p.fire(pad, e); }, q = (620 - 100) / 360 * 6;
    await p.click('[data-opk-tool="2"]'); await at('pointerdown', 20.5 * q, 5.5 * q); await at('pointermove', 20.5 * q, 12.5 * q); await at('pointerup', 20.5 * q, 12.5 * q); for (let y = 5; y <= 12; y++) expect(p.tank().map.charAt(y * 60 + 20), 'row ' + y).toBe('2');
    const same = p.tank().map; await at('pointerdown', 0.5 * q, 3.5 * q); await at('pointerup', 0.5 * q, 3.5 * q); expect(p.tank().map).toBe(same);
    await p.click('[data-opk-start="comb"]'); expect((p.tank().map.match(/2/g) || []).length).toBe(30); await p.click('[data-opk-start="empty"]'); expect(p.tank().map).toBe(K.map()); await p.end();
  }, LONG);

  it('survives hostile saved state', () => {
    for (const t of [{ scene: 'toString' }, { scene: 'slit1', v: { slit1: { a: 'x', lam: NaN } } }, { scene: 'free', map: '9'.repeat(2100) }, { scene: 'free', map: { length: 2100 } }, { scene: 'lens', v: [], picks: 'no' }, { scene: 'bend', v: { bend: { from: 'moon', th: 1e9, n: -4 } }, picks: { bend: { pick: 'constructor' } } }, { picks: { slit1: 7 }, view: 3, rule: 'yes' }, []]) { const el = page(t); expect(el.querySelector('[data-opk-page]')).not.toBeNull(); expect(el.innerHTML).not.toMatch(/NaN|undefined|Infinity|\[object/); }
    expect(K.state({ opStudio: { tank: { scene: 'free', map: '1' } } }).v.map).toBe(K.map()); expect(K.pick({}, 'free')).toEqual({ pick: '', right: false, done: false });
  });

  it('the rules on top stay inside the picture at both widths, at the ends of every slider', () => {
    for (const vw of [400, 1100]) for (const id of K.order.filter((q) => q !== 'free')) { const T = K.scenes[id], W = vw < 560 ? 340 : 620;
      for (const c of T.controls) for (const x of c.options ? c.options.map((o) => o.v) : [c.min, c.max]) { const el = page({ scene: id, rule: true, v: { [id]: { [c.k]: x } }, picks: { [id]: { pick: 'watch' } } }, { opViewportWidth: vw }), svg = el.querySelector('[data-opk-tank] svg'), H = +svg.getAttribute('viewBox').split(' ')[3];
        svg.querySelectorAll('line,circle,polyline').forEach((g) => { const pts = g.tagName === 'line' ? [[g.getAttribute('x1'), g.getAttribute('y1')], [g.getAttribute('x2'), g.getAttribute('y2')]] : g.tagName === 'circle' ? [[g.getAttribute('cx'), g.getAttribute('cy')]] : g.getAttribute('points').split(' ').map((q) => q.split(',')); pts.forEach(([a, b]) => { expect(+a, id + c.k + x).toBeGreaterThan(-2); expect(+a, id + c.k + x).toBeLessThan(W + 2); expect(+b, id + c.k + x).toBeGreaterThan(-12); expect(+b, id + c.k + x).toBeLessThan(H + 12); }); }); } }
  }, LONG);

  it('quest and topic map count the scenes', () => {
    const quest = cfg.questHooks.find((q) => q.id === 'op_wave_tank'), four = (n) => ({ opStudio: { tank: { picks: Object.fromEntries(K.order.slice(0, n).map((id) => [id, { done: true }])) } } }); expect(quest.check(four(3))).toBe(false); expect(quest.check(four(4))).toBe(true); expect(quest.progress(four(3))).toBe('3/4 scenes');
    const W = window.AlloOptics.workshop, listed = new Set(W.topics.flatMap((t) => t.list).filter((c) => c.startsWith('w:')).map((c) => c.slice(2))); expect(K.order.filter((id) => id !== 'free' && !listed.has(id))).toEqual([]); expect(W.item(four(1), 'w:slit1').done).toBe(true);
  });

  it('the topic map opens the tank, and a station link leaves it', async () => {
    const p = mount({ on: false }); await p.start(); await act(async () => {}); await p.end();
    const run = async (code) => { globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab; const host = document.body.appendChild(document.createElement('div')), root = ReactDOMClient.createRoot(host); let now; function Host() { const [data, set] = React.useState({ opticsLab: { mode: 'apworkshop', opMotionEnabled: false, opStudio: { tank: { on: true, scene: 'pipe' } }, opWorkshop: { part: 'map' } } }); now = data; return cfg.render(makeCtx({ toolData: data, setToolData: set, labToolData: data, setLabToolData: set })); }
      await act(async () => { root.render(React.createElement(Host)); }); await act(async () => { host.querySelector('[data-opw-open="' + code + '"]').click(); }); const got = [now.opticsLab.mode, !!host.querySelector('[data-opk-page="block"]'), !!host.querySelector('[data-ops-station="glare"]')]; await act(async () => { root.unmount(); }); host.remove(); return got; };
    expect(await run('w:block')).toEqual(['wavestudio', true, false]); expect(await run('s:glare')).toEqual(['wavestudio', false, true]);
  }, LONG);
});

describe('Wave tank — translation', () => {
  const words = JSON.parse(readFileSync(resolve(process.cwd(), 'i18n_src/en/stem/optics.json'), 'utf8')).optics;
  const fake = (s) => s.replace(/\{\w+\}|[a-z]|[A-Z]/g, (c) => c.length > 1 ? c : String.fromCharCode(c.charCodeAt(0) + 0x3cf)) + 'ж'.repeat(Math.ceil(s.length * 0.35));
  const asked = new Set(), t = (key, fb) => { const k = key.replace('stem.optics.', ''), w = words[k]; asked.add(k); return w ? fake(w) : fb; };
  const show = (w, over) => doc(ReactDOMServer.renderToStaticMarkup(React.createElement(() => cfg.render(makeCtx({ toolData: w, labToolData: w, t, ...over })))));
  const english = (s) => (s.replace(/\b(sin|nm)\b/g, '').match(/[A-Za-z]{3,}|\{\w*\}/g) || []);

  it('leaves no English and no empty slot, and nothing registered is unused', async () => {
    show({ opticsLab: { mode: 'home', opticsNavExpanded: true, showOpticsLibrary: true, opticsLibraryGroup: 'all' } }); const left = {};
    const note = (where, el) => { [el.innerHTML.replace(/<[^>]*>/g, ' ').replace(/&\w+;/g, ' '), ...[...el.querySelectorAll('[aria-label],[aria-valuetext],[title]')].flatMap((e) => ['aria-label', 'aria-valuetext', 'title'].map((a) => e.getAttribute(a) || ''))].forEach((s) => english(s).forEach((w) => { (left[w] = left[w] || new Set()).add(where); })); };
    const odd = { slit1: [{ a: 0.3, lam: 700 }, { a: 3 }], bend: [{ from: 'glass', th: 60 }], lens: [{ shape: 'concave' }, { n: 1 }] };
    for (const id of K.order) for (const v of [{}, ...(odd[id] || [])]) for (const pick of ['', 'watch', K.scenes[id].right, (K.scenes[id].options || [{}]).find((o) => o.id !== K.scenes[id].right)?.id]) for (const opMotionEnabled of [true, false]) note(id, show(state({ scene: id, rule: true, v: { [id]: v }, picks: { [id]: { pick } } }, { opMotionEnabled })).querySelector('[data-ops-studio]'));
    note('off', show(state({ on: false })).querySelector('[data-opk-on]').parentElement); note('map', show({ opticsLab: { mode: 'apworkshop', opWorkshop: { part: 'map' } } }).querySelector('[data-opw-map]')); const quest = cfg.questHooks.find((q) => q.id === 'op_wave_tank'); expect(english(quest.label + quest.progress({}))).toEqual([]);
    expect(Object.fromEntries(Object.entries(left).map(([k, s]) => [k, [...s].slice(0, 3)]))).toEqual({});
    // Sentences that are only spoken or shown for a moment.
    globalThis.IS_REACT_ACT_ENVIRONMENT = true; const said = listen(), awardXP = vi.fn(), host = document.body.appendChild(document.createElement('div')), root = ReactDOMClient.createRoot(host); window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab;
    function Host() { const [data, set] = React.useState(state({ scene: 'slit1' }, { opMotionEnabled: false })); return cfg.render(makeCtx({ toolData: data, setToolData: set, labToolData: data, setLabToolData: set, awardXP, t })); }
    const click = (s) => act(async () => { host.querySelector(s).click(); }); await act(async () => { root.render(React.createElement(Host)); }); await click('[data-opk-choice="fan"]'); await pause(60); note('busy', host.querySelector('[data-ops-studio]'));
    const settle = async () => { for (let i = 0; i < 900 && host.querySelector('[data-opk-skip]').getAttribute('aria-disabled') === 'true'; i++) await pause(25); }; await settle(); await pause(150);
    await click('[data-opk-scene="free"]'); await settle(); const key = async (k) => { await act(async () => { host.querySelector('[data-opk-tank] svg').dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); }); await pause(60); }; for (const c of ['1', '2', '0']) { await click('[data-opk-tool="' + c + '"]'); await key(' '); await settle(); await key('ArrowLeft'); await key('ArrowRight'); }
    await act(async () => { root.unmount(); }); host.remove(); expect(said.length).toBeGreaterThan(9); said.concat(awardXP.mock.calls.map((c) => c[1].replace('OpticsLab', ''))).forEach((m) => expect(english(m)).toEqual([])); expect(left).toEqual({});
    // A running tank that is stopped offers to go on.
    const media = window.matchMedia; window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    const pane = document.body.appendChild(document.createElement('div')), live = ReactDOMClient.createRoot(pane); window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab; function Moving() { const [data, set] = React.useState(state({ scene: 'slit1', picks: { slit1: { pick: 'watch' } } }, { opMotionEnabled: true })); return cfg.render(makeCtx({ toolData: data, setToolData: set, labToolData: data, setLabToolData: set, t })); }
    await act(async () => { live.render(React.createElement(Moving)); }); await act(async () => { pane.querySelector('[data-opk-play]').click(); }); note('stopped', pane.querySelector('[data-ops-studio]')); expect(left).toEqual({}); await act(async () => { live.unmount(); }); pane.remove(); window.matchMedia = media;
    show({ opticsLab: { mode: 'wavestudio' } }); expect(Object.keys(words).filter((k) => /^ops_tank_|quest_tank|of_scenes_predicted/.test(k) && !asked.has(k))).toEqual([]);
  }, LONG);
});
