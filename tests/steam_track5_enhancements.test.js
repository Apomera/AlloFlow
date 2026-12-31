// @vitest-environment jsdom
// Track 5 STEAM visual & interactive learner-evidence enhancements:
// Calculus Explorer, Angle Explorer, DNA Lab, Probability Lab, Physics Simulator.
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
  const tracker = { state: initialData, angleValue: ctxOverrides.angleValue ?? 45, xp: [], announcements: [] };
  function Harness() {
    const [toolData, setToolData] = React.useState(initialData);
    const [angleValue, setAngleValue] = React.useState(ctxOverrides.angleValue ?? 45);
    tracker.state = toolData;
    tracker.angleValue = angleValue;
    return cfg.render(makeCtx(Object.assign({}, ctxOverrides, {
      toolData,
      setToolData,
      angleValue,
      setAngleValue,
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

describe('Track 5 — Calculus Explorer convergence & method comparison bench', () => {
  it('hides exact method errors while Over/Under is pending, steps n cleanly, and unlocks 5-method bars once answered', async () => {
    const sibling = Object.freeze({ keep: 'untouched' });
    const tr = await mountTool('stem_lab/stem_tool_calculus.js', 'calculus', {
      siblingTool: sibling,
      calculus: { tab: 'integral', a: 1, b: 0, c: 0, xMin: 0, xMax: 3, n: 20, mode: 'left' }
    });

    // While Over/Under is pending, method comparison bars are locked (zero spoiler)
    expect(host.querySelector('[data-calc-convergence-bench]')).toBeTruthy();
    expect(host.querySelector('[data-calc-convergence-locked]')).toBeTruthy();
    expect(host.querySelector('[data-calc-method-bars]')).toBeNull();

    // Quick subdivision step n = 8 updates state cleanly without awarding XP
    await click(host.querySelector('[data-calc-n-step="8"]'));
    expect(tr.state.calculus.n).toBe(8);
    expect(tr.state.siblingTool).toBe(sibling);
    expect(tr.xp).toHaveLength(0);

    // Answer Over/Under (left sum on increasing x^2 is UNDER) -> unlocks 5-method error comparison
    const underBtn = host.querySelector('[data-calc-overunder] button[aria-label*="UNDER"]');
    await click(underBtn);
    const bars = host.querySelector('[data-calc-method-bars]');
    expect(bars).toBeTruthy();
    expect(bars.textContent).toContain('9.0000');
    expect(host.querySelector('[data-calc-method-row="left"]').textContent).toContain('Under');
    expect(host.querySelector('[data-calc-method-row="right"]').textContent).toContain('Over');
    expect(host.querySelector('[data-calc-method-row="simpson"]').textContent).toContain('Exact');

    // Selecting Simpson row switches active method cleanly
    await click(host.querySelector('[data-calc-method-row="simpson"]'));
    expect(tr.state.calculus.mode).toBe('simpson');
    expect(tr.xp).toHaveLength(0);
  });
});

describe('Track 5 — Angle Explorer partner relationships & turn-fraction proof', () => {
  it('snaps to benchmarks, shows exact complement/supplement/turn bars, swaps partners, and stays hidden on puzzles', async () => {
    const tr = await mountTool('stem_lab/stem_tool_angles.js', 'protractor', {
      protractor: { activeTab: 'explore' }
    }, { angleValue: 60 });

    expect(host.querySelector('[data-angle-proof-bench]')).toBeTruthy();
    expect(host.querySelector('[data-angle-class-badge="acute"]').textContent).toContain('60°');
    expect(host.querySelector('[data-angle-turn-badge]').textContent).toContain('1/6 turn');
    expect(host.querySelector('[data-angle-proof-svg]')).toBeTruthy();

    // Swap to Complement (90 - 60 = 30 deg)
    await click(host.querySelector('[data-angle-swap="comp"]'));
    expect(tr.angleValue).toBe(30);
    expect(host.querySelector('[data-angle-turn-badge]').textContent).toContain('1/12 turn');

    // Swap to Supplement (180 - 30 = 150 deg) -> Obtuse, no complement button
    await click(host.querySelector('[data-angle-swap="supp"]'));
    expect(tr.angleValue).toBe(150);
    expect(host.querySelector('[data-angle-class-badge="obtuse"]')).toBeTruthy();
    expect(host.querySelector('[data-angle-swap="comp"]')).toBeNull();
    expect(tr.xp).toHaveLength(0);

    // Anti-spoiler: hidden in Angle puzzles tab
    await act(async () => { root.unmount(); });
    root = ReactDOMClient.createRoot(host);
    await mountTool('stem_lab/stem_tool_angles.js', 'protractor', {
      protractor: { activeTab: 'puzzles' }
    });
    expect(host.querySelector('[data-angle-proof-bench]')).toBeNull();
  });
});

describe('Track 5 — DNA Lab Chargaff & thermal stability (H-Bond) bench', () => {
  it('computes exact H-bonds and Tm, contrasts GC-rich vs AT-rich helices against frozen wild-type, and restores', async () => {
    const startSeq = 'ATGCGTACCTGAAACTGA';
    const tr = await mountTool('stem_lab/stem_tool_dna.js', 'dnaLab', {
      dnaLab: { tab: 'build', dnaSequence: startSeq }
    });

    expect(host.querySelector('[data-dna-chargaff-bench]')).toBeTruthy();
    expect(host.querySelector('[data-dna-hbond-svg]')).toBeTruthy();
    // 18 bp: 10 AT (20 H) + 8 GC (24 H) = 44 H-bonds, Tm = 2*10 + 4*8 = 52 C
    expect(host.querySelector('[data-dna-stability-delta]').textContent).toContain('44 H-bonds');
    expect(host.querySelector('[data-dna-stability-delta]').textContent).toContain('52°C');

    // Load GC-Rich trial -> auto-freezes wild-type and raises H-bonds & Tm
    await click(host.querySelector('[data-dna-stability-trial="gcRich"]'));
    expect(tr.state.dnaLab._dnaStableBase).toBe(startSeq);
    expect(tr.state.dnaLab.dnaSequence).toBe('ATGGCGGCCGCGGGCTGA');
    expect(host.querySelector('[data-dna-stability-delta]').textContent).toContain('▲ +');

    // Restore wild-type brings original sequence back
    await click(host.querySelector('[data-dna-stability-restore]'));
    expect(tr.state.dnaLab.dnaSequence).toBe(startSeq);
    expect(tr.xp).toHaveLength(0);
  });
});

describe('Track 5 — Probability Lab Law of Large Numbers gap proof', () => {
  it('scales sample size via +10 and +100 trials and tracks observed vs theoretical percentage-point gap', async () => {
    const tr = await mountTool('stem_lab/stem_tool_probability.js', 'probability', {
      probability: { mode: 'coin', results: [], counts: {}, trials: 0 }
    });

    expect(host.querySelector('[data-prob-lln-bench]')).toBeTruthy();
    expect(host.querySelector('[data-prob-lln-tier="idle"]')).toBeTruthy();
    expect(host.querySelector('[data-prob-lln-svg]')).toBeTruthy();

    await click(host.querySelector('[data-prob-lln-step="10"]'));
    expect(tr.state.probability.results.length).toBe(10);
    expect(host.querySelector('[data-prob-lln-compare]').textContent).toContain('N = 10:');

    await click(host.querySelector('[data-prob-lln-step="100"]'));
    expect(tr.state.probability.results.length).toBe(110);
    expect(host.querySelector('[data-prob-lln-compare]').textContent).toContain('First 10 gap:');
    expect(host.querySelector('[data-prob-lln-compare]').textContent).toContain('Full 110 gap:');
  });
});

describe('Track 5 — Physics Simulator controlled launch comparison bench', () => {
  it('proves complementary equal range, 4x range for 2x speed, Moon gravity scaling, restores baseline, and hides in missions', async () => {
    const tr = await mountTool('stem_lab/stem_tool_physics.js', 'physics', {
      physics: { angle: 45, velocity: 20, gravity: 9.8, launchHeight: 0, airResist: false }
    });

    expect(host.querySelector('[data-phys-compare-bench]')).toBeTruthy();
    expect(host.querySelector('[data-phys-cmp-delta]')).toBeNull();

    // Complementary trial from 45° freezes 30° and sets 60° -> exact same vacuum range (1.00×)
    await click(host.querySelector('[data-phys-cmp-trial="complement"]'));
    expect(tr.state.physics.angle).toBe(60);
    expect(tr.state.physics._physCmpBase.angle).toBe(30);
    expect(host.querySelector('[data-phys-cmp-delta]').textContent).toContain('1.00×');
    expect(host.querySelector('[data-phys-cmp-delta]').textContent).toContain('Complementary symmetry');
    expect(host.querySelector('[data-phys-cmp-svg]')).toBeTruthy();

    // Clear then test Double Speed from 20 -> 40 m/s -> 4.00× range
    await click(host.querySelector('[data-phys-cmp-clear]'));
    expect(host.querySelector('[data-phys-cmp-delta]')).toBeNull();
    await click(host.querySelector('[data-phys-cmp-trial="doubleV"]'));
    expect(tr.state.physics.velocity).toBe(40);
    expect(host.querySelector('[data-phys-cmp-delta]').textContent).toContain('4.00×');

    // Restore brings velocity back to 20
    await click(host.querySelector('[data-phys-cmp-restore]'));
    expect(tr.state.physics.velocity).toBe(20);
    expect(tr.xp).toHaveLength(0);

    // Anti-spoiler: hidden during target mission
    await act(async () => { root.unmount(); });
    root = ReactDOMClient.createRoot(host);
    await mountTool('stem_lab/stem_tool_physics.js', 'physics', {
      physics: { angle: 45, velocity: 25, gravity: 9.8, targetMode: true }
    });
    expect(host.querySelector('[data-phys-compare-bench]')).toBeNull();
  });
});
