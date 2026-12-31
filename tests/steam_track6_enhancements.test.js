// @vitest-environment jsdom
// Track 6 STEAM visual & interactive learner-evidence enhancements:
// Circuit Builder, Optics Lab, Coordinate Grid, Data Plotter, Water Cycle.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  React,
  ReactDOMClient,
  loadTool,
  makeCtx,
  resetStemLab,
} from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let host = null;
let root = null;

beforeEach(() => {
  resetStemLab();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 0);
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => null);
});

afterEach(async () => {
  if (root) await act(async () => { root.unmount(); });
  root = null;
  if (host) host.remove();
  host = null;
  vi.restoreAllMocks();
});

async function mountTool(file, id, initialData, ctxOverrides = {}) {
  const cfg = loadTool(file, id);
  const tracker = { state: initialData, xp: [], announcements: [] };
  function Harness() {
    const [toolData, setToolData] = React.useState(initialData);
    tracker.state = toolData;
    return cfg.render(makeCtx(Object.assign({}, ctxOverrides, {
      toolData,
      setToolData,
      update: null,
      updateMulti: null,
      activeProfileId: ctxOverrides.activeProfileId || 'learner-a',
      awardXP: (...args) => tracker.xp.push(args),
      announceToSR: (msg) => tracker.announcements.push(msg),
    })));
  }
  await act(async () => { root.render(React.createElement(Harness)); });
  return tracker;
}

async function click(el) {
  expect(el).toBeTruthy();
  await act(async () => { el.click(); });
}

describe("Track 6 — Circuit Builder Ohm's Law & series vs. parallel proof bench", () => {
  it('solves real single/series/parallel/doubleV circuits, proves exact ratios, restores baseline, and hides in missions', async () => {
    const sibling = Object.freeze({ keep: 'untouched' });
    const tr = await mountTool('stem_lab/stem_tool_circuit.js', 'circuit', {
      siblingTool: sibling,
    });

    expect(host.querySelector('[data-circuit-ohms-bench]')).toBeTruthy();

    // Load 1 Bulb (9V, 50Ω): I = 180 mA, P = 1.62 W, R_eq = 50.0 Ω
    await click(host.querySelector('[data-circuit-proof-trial="single"]'));
    expect(host.querySelector('[data-circuit-proof-delta]').textContent).toContain('180 mA');
    expect(host.querySelector('[data-circuit-proof-delta]').textContent).toContain('1.62 W');
    expect(host.querySelector('[data-circuit-proof-delta]').textContent).toContain('50.0 Ω');
    expect(host.querySelector('[data-circuit-proof-svg]')).toBeTruthy();

    // Freeze single-bulb baseline, then compare 2 in Series -> 90 mA (0.50×), 0.81 W (0.50×), 100.0 Ω
    await click(host.querySelector('[data-circuit-proof-freeze]'));
    await click(host.querySelector('[data-circuit-proof-trial="series"]'));
    const seriesTxt = host.querySelector('[data-circuit-proof-delta]').textContent;
    expect(seriesTxt).toContain('90 mA');
    expect(seriesTxt).toContain('0.50×');
    expect(seriesTxt).toContain('100.0 Ω');

    // Compare 2 in Parallel -> 360 mA (2.00×), 3.24 W (2.00×), 25.0 Ω
    await click(host.querySelector('[data-circuit-proof-trial="parallel"]'));
    const parTxt = host.querySelector('[data-circuit-proof-delta]').textContent;
    expect(parTxt).toContain('360 mA');
    expect(parTxt).toContain('2.00×');
    expect(parTxt).toContain('25.0 Ω');

    // Compare Double Voltage (18V, 50Ω) -> 360 mA (2.00×), 6.48 W (4.00×)
    await click(host.querySelector('[data-circuit-proof-trial="doubleV"]'));
    const dblTxt = host.querySelector('[data-circuit-proof-delta]').textContent;
    expect(dblTxt).toContain('360 mA');
    expect(dblTxt).toContain('6.48 W');
    expect(dblTxt).toContain('4.00×');

    // Restore baseline returns 180 mA circuit cleanly without touching sibling state or awarding XP
    await click(host.querySelector('[data-circuit-proof-restore]'));
    expect(host.querySelector('[data-circuit-proof-delta]').textContent).toContain('180 mA');
    expect(tr.state.siblingTool).toBe(sibling);
    expect(tr.xp).toHaveLength(0);

    // Clear removes baseline comparison
    await click(host.querySelector('[data-circuit-proof-clear]'));
    expect(host.querySelector('[data-circuit-proof-restore]')).toBeNull();

    // Anti-spoiler: opening a mission hides the proof bench
    const missionsBtn = [...host.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Missions' || b.textContent.includes('Missions'));
    await click(missionsBtn);
    const loadGapBtn = [...host.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Load the gap puzzle' || b.textContent.includes('Load the gap puzzle'));
    await click(loadGapBtn);
    expect(host.querySelector('[data-circuit-ohms-bench]')).toBeNull();
  });
});

describe("Track 6 — Optics Lab empty-state fallback & Snell's Law proof bench", () => {
  it('merges OPTICS_DEFAULTS when opticsLab is empty object and renders home hub cleanly', async () => {
    await mountTool('stem_lab/stem_tool_optics.js', 'opticsLab', { opticsLab: {} });
    expect(host.querySelector('[data-optics-hero-deck]')).toBeTruthy();
    expect(host.textContent).toContain('Optics Lab');
    expect(host.textContent).toContain('Refraction');
  });

  it("gates Snell's Law proof behind prediction-first lock, then unlocks invariant bars and TIR comparison", async () => {
    const tr = await mountTool('stem_lab/stem_tool_optics.js', 'opticsLab', {
      opticsLab: { mode: 'refraction', refrN1: 1.0, refrN2: 1.52, refrTheta1: 30 }
    });

    // Prediction-first lock active by default: zero spoiler leakage
    expect(host.querySelector('[data-optics-snell-bench]')).toBeTruthy();
    expect(host.querySelector('[data-optics-snell-badge="locked"]')).toBeTruthy();
    expect(host.querySelector('[data-optics-snell-locked]')).toBeTruthy();
    expect(host.querySelector('[data-optics-snell-svg]')).toBeNull();

    // Save a prediction via the real prediction notebook controls
    const prelab = host.querySelector('#op-prelab-refraction');
    expect(prelab).toBeTruthy();
    const ta = prelab.querySelector('textarea');
    expect(ta).toBeTruthy();
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, 'Ray bends toward the normal in glass.');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const saveBtn = [...prelab.querySelectorAll('button')].find((b) => b.textContent.includes('Save prediction'));
    await click(saveBtn);

    // Unlocked: exact Snell invariant bars (n1 sin 30° = 0.500 = n2 sin θ2) and θ2 ≈ 19.2°
    expect(host.querySelector('[data-optics-snell-locked]')).toBeNull();
    expect(host.querySelector('[data-optics-snell-svg]')).toBeTruthy();
    expect(host.querySelector('[data-optics-snell-svg]').textContent).toContain('0.500');
    expect(host.querySelector('[data-optics-snell-delta]').textContent).toContain('19.2°');

    // Freeze baseline, then switch to Glass -> Air TIR (50°): locks again for new setup until predicted
    await click(host.querySelector('[data-optics-snell-freeze]'));
    await click(host.querySelector('[data-optics-snell-trial="glassAirTir"]'));
    expect(tr.state.opticsLab.refrN1).toBe(1.52);
    expect(tr.state.opticsLab.refrN2).toBe(1.0);
    expect(tr.state.opticsLab.refrTheta1).toBe(50);
    expect(host.querySelector('[data-optics-snell-locked]')).toBeTruthy();
    expect(host.querySelector('[data-optics-snell-svg]')).toBeNull();

    // Save prediction for TIR setup -> unlocks TIR overflow bar and critical angle 41.1°
    const saveBtn2 = [...host.querySelector('#op-prelab-refraction').querySelectorAll('button')].find((b) => b.textContent.includes('Save prediction'));
    await click(saveBtn2);
    expect(host.querySelector('[data-optics-snell-svg]').textContent).toContain('TIR');
    expect(host.querySelector('[data-optics-snell-delta]').textContent).toContain('100% reflected');
    expect(host.querySelector('[data-optics-snell-delta]').textContent).toContain('41.1°');

    // Restore brings back Air -> Glass (30°) without awarding any bench XP
    const xpBeforeRestore = tr.xp.length;
    await click(host.querySelector('[data-optics-snell-restore]'));
    expect(tr.state.opticsLab.refrN1).toBe(1.0);
    expect(tr.state.opticsLab.refrN2).toBe(1.52);
    expect(tr.state.opticsLab.refrTheta1).toBe(30);
    expect(tr.xp.length).toBe(xpBeforeRestore);
  });
});

describe('Track 6 — Coordinate Grid slope, distance & midpoint geometry proof bench', () => {
  it('plots 3-4-5 triangle, horizontal reflection, and negative slope proofs, freezes/restores, and hides during challenges', async () => {
    const tr = await mountTool('stem_lab/stem_tool_coordgrid.js', 'coordinate', {
      coordinate: { gridMode: '4quad' }
    });

    expect(host.querySelector('[data-coord-geometry-bench]')).toBeTruthy();
    expect(host.querySelector('[data-coord-slope-badge="idle"]')).toBeTruthy();

    // 3-4-5 Right Triangle: (0,0) -> (3,4) => Δx=3, Δy=4, d=5.00, m=4/3, M=(1.5, 2)
    await click(host.querySelector('[data-coord-proof-trial="tri345"]'));
    expect(host.querySelector('[data-coord-slope-badge="rising"]')).toBeTruthy();
    const readout1 = host.querySelector('[data-coord-proof-readout]').textContent;
    expect(readout1).toContain('Δy=4 · Δx=3');
    expect(readout1).toContain('5.00 = √(25)');
    expect(readout1).toContain('(1.5, 2)');
    expect(host.querySelector('[data-coord-proof-svg]')).toBeTruthy();

    // Freeze pair, load Horizontal Reflection -> m=0, d=8.00 (+3.00 vs base)
    await click(host.querySelector('[data-coord-proof-freeze]'));
    await click(host.querySelector('[data-coord-proof-trial="reflectY"]'));
    expect(host.querySelector('[data-coord-slope-badge="horizontal"]')).toBeTruthy();
    expect(host.querySelector('[data-coord-proof-readout]').textContent).toContain('8.00 = √(64)');
    expect(host.querySelector('[data-coord-proof-readout]').textContent).toContain('▲ +3.00 vs base');

    // Negative Slope -> falling badge, m=-1
    await click(host.querySelector('[data-coord-proof-trial="negSlope"]'));
    expect(host.querySelector('[data-coord-slope-badge="falling"]')).toBeTruthy();

    // Restore pair returns 3-4-5 triangle
    await click(host.querySelector('[data-coord-proof-restore]'));
    expect(host.querySelector('[data-coord-proof-readout]').textContent).toContain('5.00 = √(25)');
    expect(tr.xp).toHaveLength(0);

    // Anti-spoiler: starting a real challenge hides the geometry proof bench
    const plotChallengeBtn = host.querySelector('button[aria-label="Plot a Point"]');
    await click(plotChallengeBtn);
    expect(host.querySelector('[data-coord-geometry-bench]')).toBeNull();
  });
});

describe('Track 6 — Data Plotter outlier sensitivity & translation invariance bench', () => {
  it('proves mean pulls toward extreme outlier more than median, proves +5 shift invariance, restores baseline, and never leaks r/R²', async () => {
    const tr = await mountTool('stem_lab/stem_tool_dataplot.js', 'dataPlot', {
      dataPlot: {
        tab: 'chart',
        band: '6-8',
        points: [
          { x: 1, y: 10 },
          { x: 2, y: 12 },
          { x: 3, y: 14 },
          { x: 4, y: 16 },
          { x: 5, y: 18 },
        ],
      },
    });

    const bench = host.querySelector('[data-dataplot-outlier-bench]');
    expect(bench).toBeTruthy();
    // Respects modelHidden on default 6-8 band: never leaks r or R²
    expect(bench.textContent).not.toMatch(/R²|Pearson|r\s*=/i);

    // Freeze baseline (Mean = 14, Median = 14)
    await click(host.querySelector('[data-dp-outlier-freeze]'));

    // Inject High Outlier: mean jumps sharply while median barely shifts
    await click(host.querySelector('[data-dp-outlier-trial="highOutlier"]'));
    expect(host.querySelector('[data-dp-outlier-svg]')).toBeTruthy();
    const outTxt = host.querySelector('[data-dp-outlier-delta]').textContent;
    expect(outTxt).toContain('14 →');
    expect(tr.state.dataPlot.points.length).toBe(6);

    // Shift All y + 5: Mean & Median both move +5 while ΔIQR = 0 and Δσ = 0
    await click(host.querySelector('[data-dp-outlier-trial="shift5"]'));
    const shiftTxt = host.querySelector('[data-dp-outlier-delta]').textContent;
    expect(shiftTxt).toContain('14 → 19');
    expect(shiftTxt).toContain('▲ +5');
    expect(shiftTxt).toContain('ΔIQR = 0');
    expect(shiftTxt).toContain('Δσ = 0');

    // Restore baseline returns 5 points (y = 10..18)
    await click(host.querySelector('[data-dp-outlier-restore]'));
    expect(tr.state.dataPlot.points).toHaveLength(5);
    expect(tr.state.dataPlot.points[0].y).toBe(10);
    expect(tr.xp).toHaveLength(0);
  });
});

describe('Track 6 — Water Cycle controlled watershed contrast bench', () => {
  it('contrasts Heat Wave, Urban Pavement, and Forest cover against frozen baseline with explicit independent-index scope', async () => {
    const tr = await mountTool('stem_lab/stem_tool_watercycle.js', 'waterCycle', {
      waterCycle: {}
    });

    const bench = host.querySelector('[data-wc-contrast-bench]');
    expect(bench).toBeTruthy();
    expect(bench.textContent).toContain('Independent qualitative teaching indices (not measured percentages)');
    expect(host.querySelector('[data-wc-contrast-svg]')).toBeTruthy();

    // Heat Wave boosts solar + temp -> evaporation increases
    await click(host.querySelector('[data-wc-contrast-trial="heatwave"]'));
    expect(tr.state.waterCycle.climSolar).toBe(1.8);
    expect(tr.state.waterCycle.climTemp).toBe(34);
    expect(host.querySelector('[data-wc-contrast-delta]').textContent).toContain('▲ +');

    // Urban Pavement boosts runoff and reduces infiltration
    await click(host.querySelector('[data-wc-contrast-trial="urban"]'));
    expect(tr.state.waterCycle.landCover).toBe('urban');
    expect(tr.state.waterCycle.landPermeability).toBe('low');
    expect(host.querySelector('[data-wc-contrast-delta]').textContent).toContain('▼');

    // Forest cover lowers runoff and boosts infiltration
    await click(host.querySelector('[data-wc-contrast-trial="forest"]'));
    expect(tr.state.waterCycle.landCover).toBe('forest');
    expect(tr.state.waterCycle.landPermeability).toBe('high');

    // Restore baseline returns initial watershed settings cleanly
    await click(host.querySelector('[data-wc-contrast-restore]'));
    expect(tr.state.waterCycle.landCover).toBe('grass');
    expect(tr.xp).toHaveLength(0);
  });
});
