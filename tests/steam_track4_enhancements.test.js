// @vitest-environment jsdom
// Track 4 STEAM visual & interactive learner-evidence enhancements:
// Fraction Lab, Ratios/Rates/Proportions Lab, Molecule Lab,
// Ecosystem Simulator, and Function Grapher.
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
  const tracker = { state: initialData, xp: [], announcements: [], setProfile: null };
  function Harness() {
    const [toolData, setToolData] = React.useState(initialData);
    const [profileId, setProfileId] = React.useState(ctxOverrides.activeProfileId || 'learner-a');
    tracker.state = toolData;
    tracker.setProfile = setProfileId;
    return cfg.render(makeCtx(Object.assign({
      toolData,
      setToolData,
      activeProfileId: profileId,
      awardXP: (...args) => tracker.xp.push(args),
      announceToSR: (msg) => tracker.announcements.push(msg),
    }, ctxOverrides)));
  }
  await act(async () => { root.render(React.createElement(Harness)); });
  return tracker;
}

async function click(el) {
  expect(el).toBeTruthy();
  await act(async () => { el.click(); });
}

async function changeSelect(el, value) {
  expect(el).toBeTruthy();
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
  await act(async () => {
    setter.call(el, String(value));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

describe('Track 4 — Fraction Lab equivalence & benchmark proof', () => {
  it('proves equivalent fractions with aligned bars, benchmark badge, apply & simplify, and hides during open identify quiz', async () => {
    const sibling = Object.freeze({ keep: 'untouched' });
    const tr = await mountTool('stem_lab/stem_tool_fractions.js', 'fractionViz', {
      siblingTool: sibling,
      _fractions: { tab: 'practice', pieces: { numerator: 3, denominator: 4 } }
    });

    const bench = host.querySelector('[data-frac-equiv-bench]');
    expect(bench).toBeTruthy();
    expect(host.querySelector('[data-frac-benchmark-badge]').textContent).toContain('> 1/2');
    expect(host.querySelector('[data-frac-equiv-svg]')).toBeTruthy();
    expect(host.querySelector('[data-frac-equiv-readout]').textContent).toContain('3/4 = 3/4');

    // Split ×3 -> 3/4 = 9/12, no XP awarded
    await click(host.querySelector('[data-frac-equiv-k="3"]'));
    expect(host.querySelector('[data-frac-equiv-readout]').textContent).toContain('3/4 = 9/12');
    expect(tr.xp).toHaveLength(0);

    // Apply 9/12 to sliders, then Simplify ÷3 back to 3/4
    await click(host.querySelector('[data-frac-equiv-apply]'));
    expect(tr.state._fractions.pieces.numerator).toBe(9);
    expect(tr.state._fractions.pieces.denominator).toBe(12);
    expect(tr.state.siblingTool).toBe(sibling);

    const simplifyBtn = host.querySelector('[data-frac-equiv-simplify]');
    expect(simplifyBtn).toBeTruthy();
    await click(simplifyBtn);
    expect(tr.state._fractions.pieces.numerator).toBe(3);
    expect(tr.state._fractions.pieces.denominator).toBe(4);
    expect(tr.xp).toHaveLength(0);

    // Anti-spoiler guard: when Identify Challenge is open (idOpen: true), proof bench hides
    await act(async () => { root.unmount(); });
    root = ReactDOMClient.createRoot(host);
    await mountTool('stem_lab/stem_tool_fractions.js', 'fractionViz', {
      _fractions: { tab: 'practice', pieces: { numerator: 3, denominator: 4 }, challenge: { type: 'identify', answered: false, target: [3, 4] } }
    });
    expect(host.querySelector('[data-frac-equiv-bench]')).toBeNull();
  });
});

describe('Track 4 — Ratios, Rates & Proportions Lab starting-fee comparator', () => {
  it('tests adding a starting fee (+b) vs pure proportional and graphs y ÷ x bars across rows', async () => {
    const tr = await mountTool('stem_lab/stem_tool_ratios.js', 'ratioLab', {
      _ratioLab: { view: 'practice', mode: 'proportional', predictFirst: false, propX: '1, 2, 4', propY: '3, 6, 12' }
    });

    const feeLab = host.querySelector('[data-ratio-fee-lab]');
    expect(feeLab).toBeTruthy();
    expect(host.querySelector('[data-ratio-k-bars]').textContent).toContain('constant rate k = 3');

    // Click +$3 Starting fee -> breaks proportionality and shifts y ÷ x bars
    await click(host.querySelector('[data-ratio-fee-btn="3"]'));
    expect(tr.state._ratioLab.propY).not.toBe('3, 6, 12');
    const kBarsShift = host.querySelector('[data-ratio-k-bars]');
    expect(kBarsShift).toBeTruthy();
    expect(kBarsShift.textContent).toContain('shifts y ÷ x');
    expect(tr.xp).toHaveLength(0);

    // Click +$0 Pure proportional -> restores constant unit rate k
    await click(host.querySelector('[data-ratio-fee-btn="0"]'));
    expect(host.querySelector('[data-ratio-k-bars]').textContent).toContain('constant rate k =');
  });
});

describe('Track 4 — Molecule Lab side-by-side VSEPR & polarity contrast bench', () => {
  it('loads classic contrast pairs with exact bond-angle delta and non-color-only polarity cues', async () => {
    const tr = await mountTool('stem_lab/stem_tool_molecule.js', 'molecule', {
      molecule: { moleculeMode: 'viewer', tutorialDismissed: true, preset: 'H2O' }
    });

    const bench = host.querySelector('[data-mol-compare-bench]');
    expect(bench).toBeTruthy();
    expect(host.querySelector('[data-mol-compare-panel]')).toBeNull();

    // Load classic H2O vs CO2 contrast pair
    await click(host.querySelector('[data-mol-pair="H2O-CO2"]'));
    const panel = host.querySelector('[data-mol-compare-panel]');
    expect(panel).toBeTruthy();
    expect(tr.state.molecule.formula).toBe('H₂O');
    expect(host.querySelector('[data-mol-angle-delta]').textContent).toContain('75.5°');
    expect(host.querySelector('[data-mol-compare-card="active"]').textContent).toContain('Bent');
    expect(host.querySelector('[data-mol-compare-card="active"]').textContent).toContain('⚡ Polar');
    expect(host.querySelector('[data-mol-compare-card="partner"]').textContent).toContain('Linear');
    expect(host.querySelector('[data-mol-compare-card="partner"]').textContent).toContain('◯ Nonpolar');

    // Switch partner molecule via select dropdown -> NH₃ (107° vs 104.5° => Δ 2.5°)
    await changeSelect(host.querySelector('#mol-compare-partner'), 'NH₃');
    expect(host.querySelector('[data-mol-angle-delta]').textContent).toContain('2.5°');
    expect(host.querySelector('[data-mol-compare-card="partner"]').textContent).toContain('Trigonal pyramidal');
    expect(tr.xp).toHaveLength(0);

    // Toggle closes panel cleanly
    await click(host.querySelector('[data-mol-compare-toggle]'));
    expect(host.querySelector('[data-mol-compare-panel]')).toBeNull();
  });
});

describe('Track 4 — Ecosystem Simulator controlled shock comparison', () => {
  it('auto-freezes baseline, runs Drought shock with exact RK4 delta & dual-trajectory SVG, and restores baseline', async () => {
    const tr = await mountTool('stem_lab/stem_tool_ecosystem.js', 'ecosystem', {
      ecosystem: { tab: 'explore', tutorialDismissed: true, carryingCapacity: 200, prey0: 40, pred0: 9 }
    });

    const shockBar = host.querySelector('[data-eco-shock-bar]');
    expect(shockBar).toBeTruthy();
    expect(host.querySelector('[data-eco-shock-delta]')).toBeNull();

    // Run Drought (-35% K): auto-freezes baseline at K=200 and drops K to 130
    await click(host.querySelector('[data-eco-shock-trial="drought"]'));
    expect(tr.state.ecosystem.carryingCapacity).toBe(130);
    expect(tr.state.ecosystem._ecoShockBase.carryingCapacity).toBe(200);
    expect(host.querySelector('[data-eco-shock-delta]').textContent).toContain('Peak Prey');
    expect(host.querySelector('[data-eco-shock-delta]').textContent).toContain('Model Regime');
    expect(host.querySelector('[data-eco-shock-svg]')).toBeTruthy();

    // Restore baseline brings K back to 200
    await click(host.querySelector('[data-eco-shock-restore]'));
    expect(tr.state.ecosystem.carryingCapacity).toBe(200);

    // Clear removes frozen baseline & scoreboard
    await click(host.querySelector('[data-eco-shock-clear]'));
    expect(tr.state.ecosystem._ecoShockBase).toBeNull();
    expect(host.querySelector('[data-eco-shock-delta]')).toBeNull();
    expect(tr.xp).toHaveLength(0);
  });
});

describe('Track 4 — Function Grapher transform vs parent lab', () => {
  it('auto-enables parent g(x), shifts & reflects with live delta cards, resets to parent, and hides during open quiz', async () => {
    const tr = await mountTool('stem_lab/stem_tool_funcgrapher.js', 'funcGrapher', {
      funcGrapher: { type: 'quadratic', a: 1, b: 0, c: 0, compare: false, traceX: 1 }
    });

    const lab = host.querySelector('[data-fg-transform-lab]');
    expect(lab).toBeTruthy();
    expect(host.querySelector('[data-fg-transform-diff]')).toBeNull();

    // Shift +2 auto-enables parent comparison and shifts c from 0 -> 2
    await click(host.querySelector('[data-fg-xform="shiftUp"]'));
    expect(tr.state.funcGrapher.compare).toBe(true);
    expect(tr.state.funcGrapher.c).toBe(2);
    const diff = host.querySelector('[data-fg-transform-diff]');
    expect(diff).toBeTruthy();
    expect(diff.textContent).toContain('Δy = +2');
    expect(diff.textContent).toContain('Vertical shift +2');

    // Reflect flips a to -1
    await click(host.querySelector('[data-fg-xform="reflect"]'));
    expect(tr.state.funcGrapher.a).toBe(-1);
    expect(host.querySelector('[data-fg-transform-diff]').textContent).toContain('Reflected across x-axis');

    // Reset to Parent restores a=1, b=0, c=0
    await click(host.querySelector('[data-fg-xform="resetParent"]'));
    expect(tr.state.funcGrapher.a).toBe(1);
    expect(tr.state.funcGrapher.c).toBe(0);
    expect(host.querySelector('[data-fg-transform-diff]').textContent).toContain('Matches parent curve');
    expect(tr.xp).toHaveLength(0);

    // Anti-spoiler guard: during an open Name That Graph quiz, transform lab is hidden
    await act(async () => { root.unmount(); });
    root = ReactDOMClient.createRoot(host);
    await mountTool('stem_lab/stem_tool_funcgrapher.js', 'funcGrapher', {
      funcGrapher: { type: 'quadratic', a: 1, b: 0, c: 0, fgQuiz: { mode: 'name', type: 'quadratic', a: 1, b: 0, c: 0, answered: false } }
    });
    expect(host.querySelector('[data-fg-transform-lab]')).toBeNull();
  });
});
