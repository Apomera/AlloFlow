import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTool, resetStemLab, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';
import { runIsolatedAxe } from './helpers/isolated_axe_harness.js';

// "Paint a fish that hides": countershading as a light problem. The verdicts come from one small light model, so the
// science is checked there, and the page is checked for saying what the model says.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act, TOOL = process.env.CORALREEF_SOURCE || 'stem_lab/stem_tool_coralreef.js', mounted = []; let engine, X, here;
beforeEach(() => {
  resetStemLab(); window.__RR_TEST_EXPORTS__ = {}; window.THREE = { stub: true }; window.Reef3DSpecies = { version: '1.0.0', create: () => ({}) }; engine = null; here = () => true;
  window.Reef3DExplore = { version: '1.0.0', shifts: { day: ['parrotfish'], night: ['lionfish'] }, mount: vi.fn((canvas, options) => {
    let follow = null, state = { ready: true, paused: false, view: 'third', light: false, diver: { depthM: 8, headingDeg: 90 }, focused: null, nearby: [], moments: [] };
    const c = { canvas, options, dispose: vi.fn(), setInput: vi.fn(), resize: vi.fn(), getState: () => state, emit(patch) { state = { ...state, ...patch }; options.onState(state); }, focus: vi.fn(), swimTo: vi.fn(), focusNext: vi.fn(), focusPrevious: vi.fn(), clearFocus: vi.fn(), setTimeOfDay: vi.fn(), setView: vi.fn(), setPaused: vi.fn((paused) => c.emit({ paused })), setLight: vi.fn(),
      setPhotoMode: vi.fn(), checkFrame: vi.fn(() => null), captureImage: vi.fn(() => null), findSpecies: (id) => (here(id) ? { uid: id + ':1', speciesId: id, distanceM: 4 } : null), followPicks: () => [], setWeb: vi.fn(), getWeb: () => null, setFollow: vi.fn((uid) => { follow = uid ? { uid, speciesId: uid.split(':')[0], seconds: 0, act: 'swim', track: [[0, 'swim']] } : null; return !!uid; }), getFollow: () => follow };
    engine = c; options.onState(state); return c;
  }) };
  loadTool(TOOL, 'coralReef'); X = window.__RR_TEST_EXPORTS__.coralReef;
});
afterEach(async () => { while (mounted.length) { const m = mounted.pop(); await act(async () => m.root.unmount()); m.host.remove(); } delete window.Reef3DExplore; delete window.Reef3DSpecies; delete window.THREE; vi.restoreAllMocks(); });
async function mountTool(seed = {}) {
  let data = { coralReef: { section: 'explore', ...seed } }; const said = [], host = document.createElement('div'); document.body.appendChild(host); const root = ReactDOMClient.createRoot(host), cfg = window.StemLab._registry.coralReef;
  function Shell() { const [toolData, setToolData] = React.useState(data); data = toolData; return cfg.render({ React, toolData, setToolData, t: (k, f) => f || k, announceToSR: (m) => said.push(m) }); }
  const item = { host, root, said, get data() { return data.coralReef; }, q: (s) => host.querySelector(s), all: (s) => [...host.querySelectorAll(s)] }; mounted.push(item); await act(async () => root.render(React.createElement(Shell))); return item;
}
const click = (el) => act(async () => { expect(el).toBeTruthy(); el.click(); await Promise.resolve(); });
async function open(seed) { const t = await mountTool(seed); await click(t.all('button').find((b) => b.textContent.trim() === 'Start the dive')); await click(t.q('[data-dive-act="hide"]')); return t; }
const seen = (t) => t.all('[data-hide-view]').map((f) => f.dataset.hideSeen).join();

describe('the light', () => {
  it('lets no paint hide a fish from below, in either place', () => { const H = X.dive.hide; ['deep', 'sand'].forEach((w) => ['dark', 'middle', 'pale'].forEach((belly) => ['middle', 'mirror'].forEach((side) => expect(H.seen({ back: 'dark', side, belly }, 'below', w)).toBe('dark')))); });
  it('hides a dark back over deep water and a medium one over pale sand', () => {
    const H = X.dive.hide, v = (back, w) => H.seen({ back, side: 'middle', belly: 'pale' }, 'above', w); expect(['dark', 'middle', 'pale'].map((b) => v(b, 'deep'))).toEqual(['hidden', 'pale', 'pale']); expect(['dark', 'middle', 'pale'].map((b) => v(b, 'sand'))).toEqual(['dark', 'hidden', 'pale']);
  });
  it('needs a pale belly to lift the shadow, and lets medium or mirror sides match the water', () => {
    const H = X.dive.hide, v = (side, belly) => H.seen({ back: 'dark', side, belly }, 'side', 'deep'); expect(['dark', 'middle', 'pale', 'mirror'].map((s) => v(s, 'pale'))).toEqual(['dark', 'hidden', 'pale', 'hidden']); expect(v('middle', 'dark')).toBe('shade'); expect(v('mirror', 'middle')).toBe('shade');
    const low = (belly) => H.light({ back: 'dark', side: 'middle', belly }, 2.6, 'deep'); expect(low('pale')).toBeGreaterThan(low('middle')); expect(low('middle')).toBeGreaterThan(low('dark')); expect(low('pale'), 'and still in shadow').toBeLessThan(H.K.side.deep);
  });
  it('says from the side what the drawing shows: a fish called hidden has no wide bright or dark edge', () => {
    const H = X.dive.hide, S = ['dark', 'middle', 'pale'], shows = (p, w) => { let n = 0; for (let i = 0; i < 200; i++) { const L = H.light(p, Math.acos(1 - (2 * i + 1) / 200), w); if (Math.abs(L / H.K.side[w] - 1) > H.K.close) n += 1; } return n / 200; }, counts = {}; let most = 0, least = 1;
    ['deep', 'sand'].forEach((w) => S.forEach((back) => [...S, 'mirror'].forEach((side) => S.forEach((belly) => { const p = { back, side, belly }, v = H.seen(p, 'side', w), n = shows(p, w), name = [w, back, side, belly, v, n].join(' '); counts[v] = (counts[v] || 0) + 1; if (v === 'hidden') { expect(n, name).toBeLessThan(0.2); most = Math.max(most, n); } if (v === 'pale' || v === 'dark') least = Math.min(least, n); if (back === 'pale') expect(v, name).not.toBe('hidden'); }))));
    expect(least, 'the plainest easy one stands out more than the worst hidden one').toBeGreaterThan(most + 0.05); expect(Object.keys(counts).sort()).toEqual(['dark', 'hidden', 'pale', 'ridge', 'shade', 'shine']);
  });
  it('is smooth around the body and never gives off more light than it gets', () => {
    const H = X.dive.hide; ['deep', 'sand'].forEach((w) => ['dark', 'middle', 'pale', 'mirror'].forEach((side) => { let last = null; for (let i = 0; i <= 60; i++) { const L = H.light({ back: 'pale', side, belly: 'dark' }, Math.PI * i / 60, w); expect(L).toBeGreaterThan(0); expect(L).toBeLessThanOrEqual(1); if (last !== null) expect(Math.abs(L - last), side + ' ' + i).toBeLessThan(0.13); last = L; } })); expect(H.colour(0.02)).toMatch(/^rgb\(\d+,\d+,\d+\)$/);
  });
});

describe('the page', () => {
  it('starts with a fish that shows, praises a match, explains it, and keeps both places apart', async () => {
    const t = await open(); expect(seen(t)).toBe('pale,pale,dark'); expect(t.q('[data-hide-why]')).toBeNull(); await click(t.q('[data-hide-paint="back:dark"]')); await click(t.q('[data-hide-paint="side:middle"]')); expect(seen(t)).toBe('hidden,hidden,dark'); expect(t.q('[data-dive-hide]').dataset.diveHide).toBe('won'); expect(t.q('[data-dive-hide]').textContent).toContain('countershading'); expect(t.said.filter((s) => s.includes('hides from above'))).toHaveLength(1);
    await click(t.q('[data-hide-where="sand"]')); expect(seen(t)).toBe('dark,ridge,dark'); expect(t.q('[data-hide-view="side"]').textContent).toContain('~'); expect(t.q('[data-hide-where="deep"]').textContent).toContain('✓'); expect(t.q('[data-hide-why]'), 'the explanation stays').toBeTruthy(); await click(t.q('[data-hide-paint="back:middle"]')); expect(t.q('[data-dive-hide]').textContent).toContain('depend on where an animal lives');
  });
  it('shows a real swimmer from three sides by day, then gives the dive back', async () => {
    const t = await open({ diveTime: 'dusk' }); await click(t.q('[data-hide-peek="above"]')); expect(engine.setFollow.mock.calls.at(-1)).toEqual(['reef_manta:1', { still: true, glide: true, level: 1.15 }]); expect(t.data.diveTime).toBe('day'); expect(t.q('[data-peek-bar]').dataset.peekBar).toBe('above');
    await click(t.q('[data-peek-to="below"]')); expect(engine.setFollow.mock.calls.at(-1)[1].level).toBe(-0.95); expect(t.q('[data-peek-bar]').textContent).toContain('brighter still'); t.q('[data-peek-end]').focus(); await click(t.q('[data-peek-end]')); expect(t.q('[data-peek-bar]')).toBeNull(); expect(engine.getFollow()).toBeNull(); expect(t.data.diveTime).toBe('dusk'); await act(async () => new Promise((r) => setTimeout(r, 160))); expect(document.activeElement).toBe(t.q('canvas[role="application"]'));
  });
  it('makes way for the guided dive without stopping it, and for the connections lens', async () => {
    const t = await open(); await click(t.q('[data-hide-peek="side"]')); await click(t.q('[data-dive-act="tour"]')); await click(t.q('[data-tour-start]')); expect(t.q('[data-peek-bar]')).toBeNull(); expect(t.q('[data-dive-tour]')).toBeTruthy(); expect(engine.getFollow()).toBeTruthy(); await click(t.q('[data-tour-end]'));
    await click(t.q('[data-hide-peek="side"]')); await click(t.q('[data-dive-web]')); expect(t.q('[data-peek-bar]')).toBeNull(); expect(engine.getFollow()).toBeNull();
  });
  it('leaves the real one out on a reef without large swimmers', async () => { here = (id) => !X || !X.dive.hide.SEEN.includes(id); const t = await open(); expect(t.q('[data-hide-peek]')).toBeNull(); expect(t.all('[data-hide-view]')).toHaveLength(3); });
  it('paints every part of each drawing, and shares no id on the page', async () => {
    const t = await open(); await click(t.q('[data-hide-peek="side"]')); const ids = t.all('[id]').map((n) => n.id).filter(Boolean); expect(ids.filter((x, i) => ids.indexOf(x) !== i)).toEqual([]);
    const paints = t.all('[data-hide-view] [fill]').filter((n) => n.getAttribute('fill').startsWith('url(')); expect(paints.length).toBe(5); paints.forEach((n) => { const id = n.getAttribute('fill').slice(5, -1); expect(document.getElementById(id) && document.getElementById(id).tagName, id).toMatch(/Gradient$/); });
    expect(t.all('[data-dive-hide] [role="group"][aria-labelledby]').map((n) => document.getElementById(n.getAttribute('aria-labelledby')).textContent)).toEqual(['Back', 'Sides', 'Belly', 'Now look at a real one']);
  });
  it('has no accessibility faults, and names its sources', async () => {
    const t = await open(); await click(t.q('[data-hide-paint="back:dark"]')); await click(t.q('[data-hide-paint="side:mirror"]')); await click(t.q('[data-hide-peek="side"]')); const res = await runIsolatedAxe('<main>' + t.q('[data-peek-bar]').outerHTML + t.q('[data-dive-hide]').outerHTML + '</main>'); expect(res.violations.map((v) => v.id + ' ' + v.nodes[0].html.slice(0, 120))).toEqual([]); X.dive.hide.SOURCES.forEach((s) => expect(s.url).toMatch(/^https:\/\//));
  });
});
