// Learning Lab STEAM visuals pass (2026-11-29).
// Each new picture must draw the module's OWN data (no new numbers), say it is a
// model or which stated numbers it plots, reveal nothing before the student
// commits, survive hostile saved state, and award nothing for looking.
// LL_VISUALS_FILE points the suite at an older copy to show that it fails there:
//   LL_VISUALS_FILE=C:/tmp/steam_visuals_1129/learning_lab/start.js npx vitest run tests/learning_lab_visuals_1129.test.js
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const FILE = process.env.LL_VISUALS_FILE || 'stem_lab/stem_tool_learning_lab.js';

let config;
let V;
let host;
let root;
let xp;
let toasts;
let latest;

beforeEach(() => {
  resetStemLab();
  delete window.LearningLabVisuals;
  config = loadTool(FILE, 'learningLab');
  V = window.LearningLabVisuals;
  xp = [];
  toasts = [];
});

afterEach(() => {
  if (root) act(() => root.unmount());
  if (host) host.remove();
  root = null; host = null;
});

async function mount(state) {
  const Component = () => {
    const [toolData, setToolData] = React.useState({ learningLab: state });
    latest = toolData.learningLab;
    const ctx = makeCtx({
      toolData,
      update: (id, k, v) => setToolData((p) => ({ ...p, [id]: { ...(p[id] || {}), [k]: v } })),
      updateMulti: (id, o) => setToolData((p) => ({ ...p, [id]: { ...(p[id] || {}), ...o } })),
      awardXP: (...a) => xp.push(a),
      addToast: (m) => toasts.push(String(m)),
    });
    return config.render(ctx);
  };
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  await act(async () => { root.render(React.createElement(Component)); await Promise.resolve(); });
}

async function clickText(text) {
  const btn = Array.from(host.querySelectorAll('button')).find((b) => ((b.getAttribute('aria-label') || '') + ' ' + b.textContent).includes(text));
  if (!btn) throw new Error('no button: ' + text);
  await act(async () => { btn.click(); await Promise.resolve(); });
}

describe('pure helpers draw only the module data', () => {
  it('Ebbinghaus bars are exactly the three amounts the summary states, plus the starting full bar', () => {
    expect(V).toBeTruthy();
    const summary = V.data.FORGETTING_CURVE.summary;
    for (const s of V.LL_EBBINGHAUS_STATED) expect(summary).toContain(s.phrase);
    const bars = V.llEbbinghausBars(V.LL_EBBINGHAUS_STATED);
    expect(bars.map((b) => b.kept)).toEqual([1, 1 / 2, 1 / 3, 1 / 4]);
    // taller bar = more kept, measured on the same baseline
    for (let i = 1; i < bars.length; i++) expect(bars[i].height).toBeLessThan(bars[i - 1].height);
    for (const b of bars) expect(b.y + b.height).toBeCloseTo(b.base, 6);
  });

  it('spacing bars follow the schedule gaps in order and only grow', () => {
    const schedule = V.data.FORGETTING_CURVE.schedule;
    const rows = V.llSpacingRows(schedule);
    expect(rows.map((r) => r.gap)).toEqual(schedule.map((s) => s.gap));
    for (let i = 1; i < rows.length; i++) expect(rows[i].len).toBeGreaterThan(rows[i - 1].len);
    expect(V.llSpacingRows('junk')).toEqual([]);
  });

  it('worksheet model items come from the cognitive-load examples', () => {
    const M = V.LL_WORKSHEET_MODEL;
    const types = Object.fromEntries(V.data.COGNITIVE_LOAD_TYPES.map((t) => [t.id, t]));
    for (const x of M.extraneous) expect(types.extraneous.example).toContain(x.phrase);
    for (const g of M.germane) expect(types.germane.example).toContain(g.phrase);
    expect(types.extraneous.example).toContain(M.intrinsic.phrase);
    const start = V.llWorksheetLoad({}, {});
    expect(start.free).toBe(0);
    expect(start.blocks.map((b) => b.kind)).toEqual(['intrinsic', 'extraneous', 'extraneous', 'extraneous']);
    // learning work only fits where clutter was removed
    expect(V.llWorksheetLoad({}, { explain: true, vary: true }).blocks.some((b) => b.kind === 'germane')).toBe(false);
    const clean = V.llWorksheetLoad({ tiny: true, busy: true, cartoons: true }, { explain: true, vary: true });
    expect(clean.used).toBeLessThanOrEqual(clean.room);
    expect(clean.blocks.filter((b) => b.kind === 'germane')).toHaveLength(2);
    expect(V.llWorksheetLoad('x', null).used).toBe(start.used);
  });

  it('Bloom stairs list every level in order with that level\'s first three verbs', () => {
    const rows = V.llBloomStairs(V.data.BLOOMS_LEVELS);
    expect(rows.map((r) => r.id)).toEqual(V.data.BLOOMS_LEVELS.map((l) => l.id));
    rows.forEach((r, i) => expect(r.verbs).toEqual(V.data.BLOOMS_LEVELS[i].verbs.slice(0, 3)));
    // higher level = higher on the picture
    for (let i = 1; i < rows.length; i++) expect(rows[i].y).toBeLessThan(rows[i - 1].y);
  });

  it('Bloom ladder places pick and answer and measures the gap', () => {
    const L = V.llBloomLadder(V.data.BLOOMS_LEVELS, 'apply', 'create');
    expect(L.pick).toBe(2); expect(L.answer).toBe(5); expect(L.gap).toBe(3); expect(L.direction).toBe('lower');
    expect(V.llBloomLadder(V.data.BLOOMS_LEVELS, 'create', 'create').direction).toBe('same');
    expect(V.llBloomLadder(V.data.BLOOMS_LEVELS, '__proto__', 'apply').gap).toBe(null);
  });

  it('every scaffolding strategy yields its own stated fading steps, with help shrinking each step', () => {
    for (const s of V.data.SCAFFOLDING_STRATEGIES) {
      const steps = V.llFadeSteps(s);
      expect(steps.length, s.id).toBeGreaterThanOrEqual(2);
      const source = (s.fade + ' ' + s.what + ' ' + s.example).toLowerCase();
      for (const step of steps) expect(source, s.id + ': ' + step).toContain(step.toLowerCase());
      const m = V.llFadeModel(steps, 0);
      expect(m.rows[0].help).toBe(1);
      expect(m.rows[m.n - 1].help).toBe(0);
      for (let i = 1; i < m.n; i++) expect(m.rows[i].help).toBeLessThan(m.rows[i - 1].help);
    }
    const gr = V.data.SCAFFOLDING_STRATEGIES.find((s) => s.id === 'i-do-we-do-you-do');
    expect(V.llFadeSteps(gr)).toEqual(['Teacher modeling', 'Joint construction', 'Student independent work']);
    expect(V.llFadeModel(['a', 'b', 'c'], 99).step).toBe(0);
    expect(V.llFadeModel(['a', 'b', 'c'], '2').step).toBe(0);
    expect(V.llFadeModel(['a', 'b', 'c'], 2).step).toBe(2);
  });
});

describe('rendered pictures', () => {
  it('module views sit on the dark workbench surface', async () => {
    await mount({ view: 'zpd' });
    const main = host.querySelector('#learning-lab-current-view');
    expect(main.classList.contains('ll-workbench')).toBe(true);
  });

  it('Spaced: the sim is labeled a model, and the Ebbinghaus bars are the stated amounts', async () => {
    await mount({ view: 'spaced' });
    expect(host.querySelector('[data-ll-model-note="forgetting-sim"]').textContent).toMatch(/Model, not data/);
    const fig = host.querySelector('[data-ll-fig="ebbinghaus"]');
    expect(fig.textContent).toContain('Stated numbers only');
    const kept = Array.from(fig.querySelectorAll('[data-ll-kept]')).map((g) => Number(g.getAttribute('data-ll-kept')));
    expect(kept.map((k) => Math.round(k * 1000) / 1000)).toEqual([1, 0.5, 0.333, 0.25]);
    expect(fig.querySelector('svg').getAttribute('role')).toBe('img');
    expect(fig.querySelector('svg').getAttribute('aria-label')).toMatch(/about a quarter left/);
    const sp = host.querySelector('[data-ll-fig="spacing-plan"]');
    expect(sp.textContent).toContain('Illustration, not to scale');
    expect(xp).toEqual([]);
  });

  it('Cognitive load: makeover refuses learning work until clutter is removed, and clutter crowds it back out', async () => {
    await mount({ view: 'cogload' });
    const fig = () => host.querySelector('[data-ll-fig="worksheet-load"]');
    const svg = () => fig().querySelector('svg');
    expect(fig().textContent).toContain('Model, not data');
    expect(svg().getAttribute('data-ll-wm-free')).toBe('0');
    await clickText('Add: Self-explanation');
    expect(svg().getAttribute('data-ll-wm-free')).toBe('0');
    expect(fig().querySelector('[data-ll-wm-status]').textContent).toMatch(/No free room/);
    await clickText('Remove: Tiny text');
    expect(svg().getAttribute('data-ll-wm-free')).toBe('1');
    await clickText('Add: Self-explanation');
    expect(svg().getAttribute('data-ll-wm-free')).toBe('0');
    expect(fig().querySelectorAll('[data-ll-block^="germane:"]')).toHaveLength(1);
    await clickText('Put back: Tiny text');
    expect(fig().querySelectorAll('[data-ll-block^="germane:"]')).toHaveLength(0);
    expect(fig().querySelector('[data-ll-wm-status]').textContent).toMatch(/pushed out Self-explanation/);
    expect(xp).toEqual([]);
    expect(latest).toEqual({ view: 'cogload' });
  });

  it('Bloom: stairs show all six levels and highlight the picked one', async () => {
    await mount({ view: 'bloom', bloomPicked: 'analyze' });
    const svg = host.querySelector('[data-ll-fig="bloom-stairs"] svg');
    expect(svg.querySelectorAll('[data-ll-step]')).toHaveLength(6);
    expect(svg.getAttribute('aria-label')).toMatch(/Selected: level 4, Analyze/);
  });

  it('Bloom sorter: no ladder before the pick, ladder with pick and answer after', async () => {
    await mount({ view: 'bloom' });
    expect(host.querySelector('[data-ll-fig="bloom-ladder"]')).toBeNull();
    await clickText('L6');
    const svg = host.querySelector('[data-ll-fig="bloom-ladder"] svg');
    expect(svg.getAttribute('data-ll-ladder-pick')).toBe('create');
    expect(svg.getAttribute('data-ll-ladder-answer')).toBe('remember');
    expect(svg.getAttribute('aria-label')).toMatch(/5 levels lower than your pick/);
  });

  it('Bloom Match: nothing placed before commit; after commit pick and right level share one picture', async () => {
    await mount({ view: 'bloomMatch', bmIdx: 3, bmShown: [3] });
    expect(host.querySelector('[data-ll-fig="bloom-ladder"]')).toBeNull();
    expect(host.textContent).not.toMatch(/The level is/);
    await clickText('Create');
    const svg = host.querySelector('[data-ll-fig="bloom-ladder"] svg');
    expect(svg.getAttribute('data-ll-ladder-pick')).toBe('create');
    expect(svg.getAttribute('data-ll-ladder-answer')).toBe('analyze');
    expect(xp).toEqual([]);
  });

  it('Bloom Match survives hostile saved state instead of blanking the view', async () => {
    await mount({ view: 'bloomMatch', bmIdx: 99, bmShown: 'oops', bmScore: '5', bmSeed: -3 });
    expect(host.querySelector('[role="alert"]')).toBeNull();
    expect(host.textContent).toMatch(/Start/);
  });

  it('ZPD: zones are the module names; the fade stepper moves and clamps hostile steps', async () => {
    await mount({ view: 'zpd', zpdFadeSteps: { 'i-do-we-do-you-do': 99, constructor: 'x' } });
    const zones = Array.from(host.querySelectorAll('[data-ll-fig="zpd-zones"] [data-ll-zone]')).map((t) => t.textContent);
    expect(zones.sort()).toEqual(V.data.ZPD_ZONES.map((z) => z.name).sort());
    const fade = () => host.querySelector('[data-ll-fade-steps]');
    expect(fade().getAttribute('data-ll-fade-steps')).toBe('3');
    expect(fade().getAttribute('data-ll-fade-now')).toBe('0');
    await clickText('Fade the help');
    expect(fade().getAttribute('data-ll-fade-now')).toBe('1');
    expect(fade().getAttribute('aria-label')).toMatch(/Joint construction/);
    expect(latest.zpdFadeSteps['i-do-we-do-you-do']).toBe(1);
    await clickText('Cognitive apprenticeship');
    expect(fade().getAttribute('data-ll-fade-steps')).toBe('5');
    expect(host.querySelector('[data-ll-fig="scaffold-fade"]').textContent).toContain('Model');
    expect(xp).toEqual([]);
  });

  it('Metacognition: the loop is the three module phases in order', async () => {
    await mount({ view: 'metacog', metaPhase: 'monitor' });
    const svg = host.querySelector('[data-ll-fig="metacog-loop"] svg');
    expect(svg.getAttribute('data-ll-loop')).toBe(V.data.METACOG_PHASES.map((p) => p.id).join(','));
  });
});
