import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTool, resetStemLab, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';
import { runIsolatedAxe } from './helpers/isolated_axe_harness.js';

// "Ride along with one atom": the student picks every step, the sourced food web decides who can take part. Driven
// against a stub engine, so what is checked is which steps are offered, what is counted, saved, modelled and reported.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act, TOOL = process.env.CORALREEF_SOURCE || 'stem_lab/stem_tool_coralreef.js';
const mounted = []; let engine, X, near;
beforeEach(() => {
  resetStemLab(); window.__RR_TEST_EXPORTS__ = {}; window.THREE = { stub: true }; window.Reef3DSpecies = { version: '1.0.0', create: () => ({}) }; engine = null; near = () => true;
  window.Reef3DExplore = { version: '1.0.0', shifts: { day: ['parrotfish'], night: ['lionfish'] }, mount: vi.fn((canvas, options) => {
    let follow = null, trial = null, speck = null, state = { ready: true, paused: false, view: 'third', light: false, diver: { depthM: 8, headingDeg: 90 }, focused: null, nearby: [], moments: [] };
    const c = {
      canvas, options, dispose: vi.fn(), setInput: vi.fn(), resize: vi.fn(), getState: () => state, emit(patch) { state = { ...state, ...patch }; options.onState(state); },
      focus: vi.fn(), swimTo: vi.fn(), focusNext: vi.fn(), focusPrevious: vi.fn(), clearFocus: vi.fn(), setTimeOfDay: vi.fn(), setView: vi.fn((view) => c.emit({ view })), setPaused: vi.fn((paused) => c.emit({ paused })), setLight: vi.fn(),
      setPhotoMode: vi.fn(), checkFrame: vi.fn(() => null), captureImage: vi.fn(() => null), findSpecies: (id) => ({ uid: id + ':1', speciesId: id, distanceM: 4 }), followPicks: () => [],
      startTrial: vi.fn((id, mps) => { trial = { id, uid: 'e', mps, phase: 'swim', distanceM: 7.9, at: null }; c.emit({ trial }); return true; }), endTrial: vi.fn(() => { trial = null; c.emit({ trial }); return true; }), getTrial: () => trial, trialKinds: () => ({ spotted_garden_eel: 6 }),
      setFollow: vi.fn((uid) => { if (speck) { speck = null; c.emit({ speck }); } follow = uid ? { uid, speciesId: uid.split(':')[0], seconds: 0, act: 'swim', track: [[0, 'swim']] } : null; return !!uid; }), getFollow: () => follow,
      speckNear: vi.fn((ids) => { const id = ids.find((x) => near(x)); return id ? { uid: id + ':1', speciesId: id, distanceM: 3 } : null; }), getSpeck: () => speck,
      setSpeck: vi.fn((spec) => { if (!spec) { const was = !!speck; speck = null; c.emit({ speck }); return was; } speck = { uid: spec.uid || null, speciesId: null, place: spec.place || null, hops: spec.start ? 0 : speck.hops + 1, moving: true }; c.emit({ speck }); return true; }),
      land() { speck = { ...speck, moving: false }; c.emit({ speck }); }
    };
    engine = c; options.onState(state); return c;
  }) };
  loadTool(TOOL, 'coralReef'); X = window.__RR_TEST_EXPORTS__.coralReef;
});
afterEach(async () => {
  while (mounted.length) { const m = mounted.pop(); await act(async () => m.root.unmount()); m.host.remove(); }
  delete window.Reef3DExplore; delete window.Reef3DSpecies; delete window.THREE; vi.restoreAllMocks();
});
async function mountTool(seed = {}) {
  let data = { coralReef: { section: 'explore', ...seed } }; const said = [], host = document.createElement('div'); document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host), cfg = window.StemLab._registry.coralReef;
  function Shell() { const [toolData, setToolData] = React.useState(data); data = toolData; return cfg.render({ React, toolData, setToolData, t: (k, f) => f || k, announceToSR: (m) => said.push(m) }); }
  const item = { host, root, said, get data() { return data.coralReef; }, q: (s) => host.querySelector(s), all: (s) => [...host.querySelectorAll(s)] }; mounted.push(item);
  await act(async () => root.render(React.createElement(Shell))); return item;
}
const click = (el) => act(async () => { expect(el).toBeTruthy(); el.click(); await Promise.resolve(); }), land = () => act(async () => { engine.land(); });
async function open(seed) { const t = await mountTool(seed); await click(t.all('button').find((b) => b.textContent.trim() === 'Start the dive')); await click(t.q('[data-dive-act="atom"]')); return t; }
async function step(t, k) { await click(t.q('[data-ride-to="' + k + '"]')); await land(); }
const site = (id) => X.EXPLORE_SITES.find((s) => s.id === id), ids = (id) => X.populationFor(site(id)).map((p) => p.id), kinds = (l) => l.map((o) => o.k);

describe('the routes', () => {
  it('lead only to stops that exist, and every stop can be reached and left', () => {
    const R = X.dive.ride, all = Object.keys(R.K); all.forEach((k) => R.K[k].forEach((n) => expect(all).toContain(n))); R.LIVE.forEach((k) => expect(all).toContain(k));
    const seen = new Set(['plankton']); for (let i = 0; i < 20; i++) [...seen].forEach((k) => R.K[k].forEach((n) => seen.add(n))); expect([...seen].sort()).toEqual(all.sort());
    ['healthy', 'restoration', 'heatwave', 'damaged'].forEach((s) => { const here = ids(s); all.filter((k) => k !== 'sea').forEach((k) => expect(R.options({ k, id: null }, here).length, s + ' ' + k).toBeGreaterThan(0)); });
  });
  it('take their eaters from the sourced food web, so nothing eats what it is not known to eat', () => {
    const R = X.dive.ride, here = ids('healthy'); R.options({ k: 'feeder', id: 'blue_green_chromis' }, here).find((o) => o.k === 'hunter').who.forEach((h) => expect(X.dive.eats(h, 'blue_green_chromis'), h).toBe(true));
    expect(R.who('picker', { k: 'crumbs', id: null }, here)).toContain('sea_cucumber'); expect(R.who('sponge', { k: 'slime', id: null }, here)).toEqual(['barrel_sponge']);
    expect(kinds(R.options({ k: 'hunter', id: 'blacktip_reef_shark' }, here))).not.toContain('hunter');
  });
  it('let only corals with algae partners take the atom from the water', () => {
    const R = X.dive.ride, here = ids('healthy'), w = R.who('coral', { k: 'water', id: null }, here), p = R.who('coral', { k: 'plankton', id: null }, here); expect(p).toContain('orange_cup_coral'); expect(w).not.toContain('orange_cup_coral'); w.forEach((id) => expect(X.dive.SUN_FED).toContain(id)); expect(w).not.toContain('giant_clam');
  });
  it('are fewer on the damaged reef', () => {
    const R = X.dive.ride, n = (s) => Object.keys(R.K).reduce((m, k) => m + R.K[k].reduce((q, to) => q + (R.who(to, { k, id: 'parrotfish' }, ids(s)) || [1]).length, 0), 0); expect(n('damaged')).toBeLessThan(n('healthy') * 0.6);
  });
});

describe('saved journeys', () => {
  it('survive a round trip, and broken or invented ones are dropped', () => {
    const R = X.dive.ride, good = 'plankton>feeder:blue_tang>water>algae>grazer:parrotfish>crumbs>picker:sea_cucumber>water>sea', p = R.path(good); expect(R.text(p)).toBe(good); expect(R.uses(p)).toBe(4);
    [null, 7, '', 'plankton', 'water>sea', 'plankton>shark', 'plankton>feeder>sea', 'plankton>feeder:nobody>water', 'plankton>feeder:parrotfish>water', 'plankton>sea:blue_tang', 'plankton>sea>water', 'plankton>' + Array(80).fill('coral:brain_coral>slime').join('>')].forEach((x) => expect(R.path(x), String(x)).toBeNull());
    expect(R.saved([good, 'nonsense', good])).toEqual([good, good]); expect(R.saved(Array(20).fill(good))).toHaveLength(8); expect(R.saved('x')).toEqual([]);
  });
});

describe('the 1,000 atoms', () => {
  it('always give the same answer, count every atom once, and lose reuse when a group goes', () => {
    const R = X.dive.ride, out = {}; ['healthy', 'restoration', 'heatwave', 'damaged'].forEach((s) => {
      const open = R.model(site(s), null); expect(R.model(site(s), null)).toEqual(open); expect(open.bins.reduce((a, b) => a + b, 0)).toBe(1000); expect(open.mean).toBeGreaterThan(1);
      out[s] = [open.mean]; R.SHUT.forEach((k) => { const m = R.model(site(s), k); expect(m.bins.reduce((a, b) => a + b, 0)).toBe(1000); expect(m.mean, s + ' without ' + k).toBeLessThan(open.mean - 0.05); out[s].push(m.mean); });
    }); console.log('RIDE MODEL', JSON.stringify(out));
  });
});

describe('a ride', () => {
  it('goes step by step, waits for the atom, counts living things only, saves at the end and gives the dive back', async () => {
    const t = await open({ diveTime: 'dusk' }); expect(t.q('[data-ride-model]')).toBeNull(); await click(t.q('[data-ride-start]')); expect(engine.setSpeck.mock.calls.at(-1)[0]).toEqual({ start: true }); expect(t.data.diveTime).toBe('day');
    const bar = () => t.q('[data-ride-bar]'); expect(bar().dataset.rideMoving).toBe('true'); await click(t.q('[data-ride-to="feeder"]')); expect(bar().dataset.rideBar).toBe('plankton'); // too early: nothing happens
    await land(); expect(kinds(t.all('[data-ride-to]').map((b) => ({ k: b.dataset.rideTo })))).toEqual(['feeder', 'coral', 'sponge', 'sea']);
    await click(t.q('[data-ride-to="feeder"]')); expect(engine.setSpeck.mock.calls.at(-1)[0].uid).toMatch(/:1$/); expect(document.activeElement.textContent).toContain('Eaten by a plankton eater'); expect(t.q('[data-ride-used]').dataset.rideUsed).toBe('1');
    await land(); expect(bar().textContent).toContain('an animal you have not identified yet'); await step(t, 'water'); expect(t.q('[data-ride-used]').dataset.rideUsed).toBe('1'); expect(bar().textContent).toContain('through the gills'); await step(t, 'algae'); expect(t.q('[data-ride-used]').textContent).toBe('Used 2 times');
    expect(t.data.diveAtoms).toBeUndefined(); await click(t.q('[data-ride-to="sea"]')); expect(t.data.diveAtoms).toHaveLength(1); expect(t.q('[data-ride-read]')).toBeNull(); await land(); expect(bar().textContent).toContain('used it before it left: 2');
    await click(t.q('[data-ride-read]')); expect(bar()).toBeNull(); expect(engine.getSpeck()).toBeNull(); expect(t.data.diveTime).toBe('dusk'); expect(t.q('[data-ride-path]').dataset.ridePath).toBe('5'); expect(t.q('[data-ride-idea]').textContent).toContain('atoms are never used up'); expect(t.data.diveAtoms).toHaveLength(1);
    await act(async () => new Promise((r) => setTimeout(r, 120))); expect(document.activeElement.id).toBe('cr-ride-path');
  });
  it('names an animal once it is in the log', async () => {
    const t = await open({ exploreFound: { blue_tang: 1 }, speciesLog: { blue_tang: 1 } }), log = X.dive.ride.stop((k, f) => f, [{ k: 'plankton', id: null }, { k: 'feeder', id: 'blue_tang' }], 1, 'Palette surgeonfish'); expect(log[0]).toBe('Inside: Palette surgeonfish'); expect(t.q('[data-dive-ride]')).toBeTruthy();
  });
  it('offers no step that nobody on the reef can take', async () => {
    near = (id) => !X || !['barrel_sponge'].includes(id); const t = await open(); await click(t.q('[data-ride-start]')); await land(); expect(t.q('[data-ride-to="sponge"]')).toBeNull(); expect(t.q('[data-ride-to="coral"]')).toBeTruthy();
  });
  it('ends when another camera or activity takes over, keeps a long ride and drops a short one', async () => {
    const t = await open(); await click(t.q('[data-ride-start]')); await land(); await step(t, 'coral'); await act(async () => { engine.setFollow(null); }); expect(t.q('[data-ride-bar]')).toBeNull(); expect(t.data.diveAtoms).toBeUndefined();
    await click(t.q('[data-ride-start]')); await land(); await step(t, 'coral'); await step(t, 'slime'); await step(t, 'sand'); await click(t.q('[data-dive-act="tour"]')); await click(t.q('[data-tour-start]')); expect(t.q('[data-ride-bar]')).toBeNull(); expect(t.q('[data-dive-tour]')).toBeTruthy(); expect(t.data.diveAtoms).toHaveLength(1);
  });
  it('and the other experiments make room for each other', async () => {
    const t = await open({ diveApproach: { guess: 'far', slow: [], fast: [] } }); await click(t.q('[data-ride-start]')); await land(); await click(t.q('[data-close-start="fast"]')); expect(t.q('[data-ride-bar]')).toBeNull(); expect(t.q('[data-close-bar]')).toBeTruthy(); await click(t.q('[data-ride-start]')); expect(t.q('[data-close-bar]')).toBeNull(); expect(t.q('[data-ride-bar]')).toBeTruthy();
  });
  it('keeps reef moments quiet and uncounted while their card is put away, and lets them back afterwards', async () => {
    const M = [{ kind: 'cleaning', uids: ['a'], speciesIds: ['cleaner_wrasse'], distanceM: 3, bearingDeg: 0 }], heard = (t) => t.said.filter((m) => /^Reef moment/.test(m)).length, wait = (ms) => act(async () => new Promise((r) => setTimeout(r, ms)));
    const t = await open(); await click(t.q('[data-ride-start]')); await land(); await act(async () => { engine.emit({ moments: M }); }); await wait(2300); expect(t.q('[data-reef-moment]')).toBeNull(); expect(heard(t)).toBe(0); expect((t.data.momentLog || {}).cleaning).toBeUndefined();
    await click(t.q('[data-ride-end]')); await act(async () => { engine.emit({ moments: M }); }); expect(t.q('[data-reef-moment]')).toBeTruthy(); expect(heard(t)).toBe(1); await wait(2300); expect(t.data.momentLog.cleaning).toBeTruthy();
  });
  it('gives the keyboard back to the dive when it is stopped', async () => {
    const t = await open(); await click(t.q('[data-ride-start]')); await land(); t.q('[data-ride-end]').focus(); await click(t.q('[data-ride-end]')); await act(async () => new Promise((r) => setTimeout(r, 160))); expect(document.activeElement).toBe(t.q('canvas[role="application"]'));
  });
});

describe('around it', () => {
  const seed = { diveAtoms: ['plankton>coral:brain_coral>slime>sponge:barrel_sponge>crumbs>picker:sea_cucumber>water>sea'] };
  it('asks for a prediction before it shows what a missing group does, and says what the model cannot tell', async () => {
    const t = await open(seed), m = () => t.q('[data-ride-model]'); expect(m().dataset.rideModel).toBe('open'); await click(t.q('[data-ride-shut="fish"]')); expect(t.q('[data-ride-found]').dataset.rideFound).toBe('none'); await click(t.q('[data-ride-guess="more"]'));
    expect(t.q('[data-ride-found]').dataset.rideFound).toBe('less'); expect(t.q('[data-ride-found]').textContent).toContain('not what you predicted'); expect(m().textContent).toContain('trust the pattern, not the exact numbers'); expect(t.all('[data-ride-bin]')).toHaveLength(9); await click(t.q('[data-ride-shut="fish"]')); expect(m().dataset.rideModel).toBe('open');
  });
  it('is in the report, beside the other activities, without key clashes', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {}), r = await mountTool({ section: 'report', ...seed, diveChains: ['algae>parrotfish>giant_moray'], diveApproach: { guess: 'far', slow: [3, 3, 3], fast: [5, 5, 5] } });
    expect(r.q('[data-rep-atom]').textContent).toContain('Used 3 times: plankton → coral → slime → sponge → crumbs → crumb eater → water → open sea'); expect(r.q('[data-rep-chains]')).toBeTruthy(); expect(r.q('[data-rep-close]')).toBeTruthy(); expect(err.mock.calls.filter((c) => /same key/.test(String(c[0])))).toEqual([]);
  });
  it('is on the start page and the teacher page', async () => {
    const s = await mountTool({ section: 'start' }); await click(s.q('[data-hub-act="atom"]')); expect([s.data.section, s.data.diveAct]).toEqual(['explore', 'atom']); const m = await mountTool({ section: 'teacher' }); await click(m.q('[data-teacher-mini-open="atom"]')); expect([m.data.section, m.data.diveAct]).toEqual(['explore', 'atom']);
  });
  it('is among the keys the lab saves, in every copy, and names its sources', async () => { const { readFileSync } = await import('node:fs'); ['stem_lab/stem_lab_module.js', 'desktop/web-app/public/stem_lab/stem_lab_module.js'].forEach((f) => expect(readFileSync(f, 'utf8'), f).toContain("'diveAtoms'")); X.dive.ride.SOURCES.forEach((s) => expect(s.url).toMatch(/^https:\/\//)); });
  it('shares no id on the page while riding', async () => { const t = await open(seed); await click(t.q('[data-ride-shut="sponge"]')); await click(t.q('[data-ride-guess="less"]')); await click(t.q('[data-ride-start]')); await land(); const ids = t.all('[id]').map((n) => n.id).filter(Boolean); expect(ids.length).toBeGreaterThan(20); expect(ids.filter((x, i) => ids.indexOf(x) !== i)).toEqual([]); });
  it('has no accessibility faults while riding or after', async () => {
    const t = await open(seed); await click(t.q('[data-ride-shut="sponge"]')); await click(t.q('[data-ride-guess="less"]')); await click(t.q('[data-ride-start]')); await land(); const res = await runIsolatedAxe('<main>' + t.q('[data-ride-bar]').outerHTML + t.q('[data-dive-ride]').outerHTML + '</main>'); expect(res.violations.map((v) => v.id + ' ' + v.nodes[0].html.slice(0, 120))).toEqual([]);
  });
});
