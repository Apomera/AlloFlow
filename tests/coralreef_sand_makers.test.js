import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTool, resetStemLab, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';
import { runIsolatedAxe } from './helpers/isolated_axe_harness.js';

// "Where does the sand come from?": the numbers on the page are worked out again here, then the page is walked the way a
// student would use it.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act, TOOL = process.env.CORALREEF_SOURCE || 'stem_lab/stem_tool_coralreef.js', mounted = []; let engine, X, watch, clock;
beforeEach(() => {
  resetStemLab(); window.__RR_TEST_EXPORTS__ = {}; window.THREE = { stub: true }; window.Reef3DSpecies = { version: '1.0.0', create: () => ({}) }; engine = null; clock = 100;
  watch = vi.fn((uid, since) => ({ uid: 'parrotfish:1', speciesId: 'parrotfish', t: clock, bites: uid && since < clock ? 9 : 0, clouds: uid && since < clock ? 1 : 0, feeding: false }));
  window.Reef3DExplore = { version: '1.0.0', shifts: { day: ['parrotfish'], night: ['lionfish'] }, mount: vi.fn((canvas, options) => {
    let follow = null, state = { ready: true, paused: false, view: 'third', light: false, diver: { depthM: 8, headingDeg: 90 }, focused: null, nearby: [], moments: [] };
    const c = { canvas, options, dispose: vi.fn(), setInput: vi.fn(), resize: vi.fn(), getState: () => state, emit(patch) { state = { ...state, ...patch }; options.onState(state); }, focus: vi.fn(), swimTo: vi.fn(), focusNext: vi.fn(), focusPrevious: vi.fn(), clearFocus: vi.fn(), setView: vi.fn(), setPaused: vi.fn(), setLight: vi.fn(), setVision: vi.fn(), setTimeOfDay: vi.fn(), setMagnification: vi.fn(), returnToStart: vi.fn(),
      setPhotoMode: vi.fn(), checkFrame: vi.fn(() => null), captureImage: vi.fn(() => null), findSpecies: (id) => ({ uid: id + ':1', speciesId: id, distanceM: 4 }), followPicks: () => [], setWeb: vi.fn(), getWeb: () => null, colonies: () => ({}), visitColony: vi.fn(() => true), grazeWatch: watch,
      setFollow: vi.fn((uid, o) => { if (o && o.keep) return !!follow; follow = uid ? { uid, speciesId: uid.split(':')[0], act: 'swim', seconds: 0, track: [] } : null; return !!uid; }), getFollow: () => follow };
    engine = c; options.onState(state); return c;
  }) };
  loadTool(TOOL, 'coralReef'); X = window.__RR_TEST_EXPORTS__.coralReef;
});
afterEach(async () => { vi.useRealTimers(); while (mounted.length) { const m = mounted.pop(); await act(async () => m.root.unmount()); m.host.remove(); } delete window.Reef3DExplore; delete window.Reef3DSpecies; delete window.THREE; vi.restoreAllMocks(); });
async function mountTool(seed = {}) {
  let data = { coralReef: { section: 'explore', ...seed } }; const said = [], host = document.createElement('div'); document.body.appendChild(host); const root = ReactDOMClient.createRoot(host), cfg = window.StemLab._registry.coralReef;
  function Shell() { const [toolData, setToolData] = React.useState(data); data = toolData; return cfg.render({ React, toolData, setToolData, t: (k, f) => f || k, announceToSR: (m) => said.push(m) }); }
  const item = { host, root, said, get data() { return data.coralReef; }, q: (s) => host.querySelector(s), all: (s) => [...host.querySelectorAll(s)] }; mounted.push(item); await act(async () => root.render(React.createElement(Shell))); return item;
}
const click = (el) => act(async () => { expect(el).toBeTruthy(); el.click(); await Promise.resolve(); });
async function open(seed) { const t = await mountTool(seed); await click(t.all('button').find((b) => b.textContent.trim() === 'Start the dive')); await click(t.q('[data-dive-act="sand"]')); return t; }
const type = (el, v) => act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); await Promise.resolve(); });
const S = () => X.dive.sand;

describe('the numbers', () => {
  it('follow the growth rule in the study (erosion = 0.0475 x length to the power of 2.258)', () => { S().K.kg.forEach((kg, i) => { const rule = 0.0475 * Math.pow(14.5 + 10 * i, 2.258); expect(Math.abs(rule / kg - 1), S().K.cm[i] + ' cm').toBeLessThan(0.18); }); });
  it('support every claim about size and fishing', () => {
    const K = S().K; expect(Math.round(K.kg[4] / K.kg[1])).toBe(6); expect(S().group()).toHaveLength(20); expect(S().half(true)).toBe(4); expect(S().half(false)).toBe(17);
    const four = S().left(4, true); expect(four.all - four.left, 'the four largest make more than the other 16').toBeGreaterThan(four.left); expect(S().left(3, true).lost).toBeLessThan(50); expect(S().left(0, true).lost).toBe(0); expect(S().left(20, false).left).toBe(0);
  });
  it('reads saved work carefully', () => {
    expect(S().saved(null)).toEqual({ guess: null, times: null, counts: [], half: [], grains: [] }); expect(S().saved({ guess: 'x', times: 6, counts: ['3:4', 'a', '1:2:3'], half: 'big', grains: ['coral', 'gold'] })).toEqual({ guess: null, times: null, counts: [[3, 4]], half: [], grains: ['coral'] });
    const v = { guess: 'fish', times: '6', counts: [[8, 9]], half: ['big', 'small'], grains: ['weed', 'coral'] }; expect(S().saved(JSON.parse(JSON.stringify(S().text(v))))).toEqual(v);
  });
});

describe('the picture', () => {
  it('shows six grains that differ in shape, not only in color', () => {
    const area = (k) => { let n = 0, tall = 0; for (let y = -1; y <= 1; y += 0.05) for (let x = -1; x <= 1; x += 0.05) { const p = S().point(k, x, y, 4, [0, 0]); if (p) { n++; tall = Math.max(tall, p[0]); p.forEach((v) => expect(Number.isFinite(v)).toBe(true)); } } return [n / 1681, tall]; };
    const a = Object.fromEntries(S().K.grains.map((k) => [k, area(k)])); expect(a.urchin[0], 'a thin rod').toBeLessThan(0.2); expect(a.foram[0], 'a star is slimmer than a lump').toBeLessThan(a.coral[0] * 0.8); expect(a.weed[1], 'a flat plate').toBeLessThan(a.coral[1] * 0.5); Object.values(a).forEach((v) => expect(v[0]).toBeGreaterThan(0.05));
  });
  it('draws without a browser canvas and stays quiet when there is none', () => {
    let img = null; const c = { getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), putImageData: (i) => { img = i; } }) };
    expect(S().draw(c)).toBe(true); expect(new Set(img.data).size).toBeGreaterThan(120); expect(S().draw(null)).toBe(false); expect(S().draw({ getContext: () => null })).toBe(false);
  });
});

describe('the page', () => {
  it('asks first, then shows who makes the sand', async () => {
    const t = await open(); expect(t.q('[data-dive-sand]').dataset.diveSand).toBe('off'); expect(t.q('[data-sand-answer]')).toBeNull(); await click(t.q('[data-sand-guess="waves"]')); expect(t.q('[data-sand-answer]').dataset.sandAnswer).toBe('miss'); expect(t.q('[data-sand-answer]').textContent).toContain('85 percent'); expect(t.q('[data-sand-guess="fish"]').disabled).toBe(true); expect(t.q('[data-sand-size]')).toBeNull();
  });
  it('counts bites over the dive and keeps the result', async () => {
    const t = await open({ diveSand: { guess: 'fish' } }); await click(t.q('[data-sand-watch]')); expect(engine.setFollow).toHaveBeenCalledWith('parrotfish:1', expect.objectContaining({ still: true, glide: true })); expect(t.q('[data-sand-bar-state]').dataset.sandBarState).toBe('ready');
    vi.useFakeTimers(); await click(t.q('[data-sand-start]')); expect(t.q('[data-sand-bar-state]').dataset.sandBarState).toBe('on'); for (let i = 0; i < 8; i++) await click(t.q('[data-sand-bite]')); expect(t.q('[data-sand-bite]').textContent).toContain('8');
    clock += 20; await act(async () => { vi.advanceTimersByTime(300); }); expect(t.q('[data-sand-bar-state]').textContent).toContain('25 seconds left'); expect(t.q('[data-sand-bar-state]').textContent).toContain('new sand');
    clock += 26; await act(async () => { vi.advanceTimersByTime(300); }); vi.useRealTimers(); expect(t.q('[data-sand-bar-state]').dataset.sandBarState).toBe('done'); expect(t.data.diveSand.counts).toEqual(['8:9']); expect(t.said.join(' ')).toContain('You counted 8 bites. The fish took 9.');
    await click(t.q('[data-sand-end]')); expect(t.q('[data-sand-bar-state]')).toBeNull(); expect(engine.getFollow()).toBeNull(); expect(t.q('[data-sand-counts]').textContent).toContain('careful count');
  });
  it('says so when no parrotfish is feeding', async () => { const t = await open({ diveSand: { guess: 'fish' } }); watch.mockReturnValue(null); await click(t.q('[data-sand-watch]')); expect(t.q('[data-sand-bar-state]')).toBeNull(); expect(t.said.join(' ')).toContain('No parrotfish is feeding'); });
  it('lets the student find that four large fish matter more than sixteen others', async () => {
    const t = await open({ diveSand: { guess: 'fish', times: '3' } }); expect(t.q('[data-sand-size]').dataset.sandSize).toBe('miss'); expect(t.all('[data-sand-bar]')).toHaveLength(6); expect(t.q('[data-sand-bar]').closest('svg').getAttribute('aria-label')).toContain('25 cm: 66 kg. 35 cm: 146 kg'); expect(t.q('[data-sand-bar]').closest('svg').getAttribute('aria-label')).toContain('60+ cm: 553 kg'); expect(t.all('[data-sand-fish="here"]')).toHaveLength(20);
    await type(t.q('[data-sand-slider]'), 3); expect(t.q('[data-sand-half]')).toBeNull(); await type(t.q('[data-sand-slider]'), 4); expect(t.q('[data-sand-half]').textContent).toContain('only 4 fish'); expect(t.all('[data-sand-fish="caught"]')).toHaveLength(4);
    await click(t.q('[data-sand-first="small"]')); expect(t.all('[data-sand-fish="caught"]')).toHaveLength(0); await type(t.q('[data-sand-slider]'), 17); expect(t.q('[data-sand-half]').textContent).toContain('it takes 17 fish'); expect(t.q('[data-sand-half]').textContent).toContain('more sand than the other 16'); expect(t.data.diveSand.half).toEqual(['big', 'small']);
  });
  it('names the grains one after another', async () => {
    const t = await open({ diveSand: { guess: 'fish', times: '6' } }); expect(t.q('[data-sand-ring]').dataset.sandRing).toBe('weed'); await click(t.q('[data-sand-grain="coral"]')); expect(t.q('[data-sand-hint]').textContent).toContain('Look again'); expect(t.data.diveSand && t.data.diveSand.grains || []).toEqual([]);
    for (const g of ['weed', 'coral', 'foram', 'shell', 'pink', 'urchin']) { expect(t.q('[data-sand-ring]').dataset.sandRing).toBe(g); await click(t.q('[data-sand-grain="' + g + '"]')); } expect(t.q('[data-sand-ring]').dataset.sandRing).toBe('done'); expect(t.data.diveSand.grains).toHaveLength(6); expect(t.q('.cr-sm-ring')).toBeNull();
  });
  it('reaches the lab report and has no accessibility faults', async () => {
    const lines = S().lines((k, f) => f, (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]), S().saved({ guess: 'fish', times: '6', counts: ['8:9'], half: ['big', 'small'], grains: ['coral'] })); expect(lines).toHaveLength(4); expect(lines[0]).toContain('45 seconds: 8. Bites it took: 9');
    const t = await open({ diveSand: { guess: 'fish', times: '6', counts: ['8:9'], half: ['big', 'small'], grains: ['coral'] } }), r = await runIsolatedAxe(t.q('[data-dive-sand]').outerHTML); expect((r.violations || r).map((v) => v.id)).toEqual([]);
  });
  it('gives a source for every study it names', () => { const text = S().SOURCES.map((s) => s.text).join(' '); ['Perry', 'Lange', 'Yarlett', 'Liang', 'Harney', 'NOAA'].forEach((n) => expect(text).toContain(n)); S().SOURCES.forEach((s) => expect(s.url).toMatch(/^https:\/\//)); });
});
