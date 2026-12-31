// @vitest-environment jsdom
// Track 7 STEAM visual & interactive learner-evidence enhancements:
// Magnetism Lab, Cell Simulator, Chemistry Lab, Number Line, Area Model.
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

describe('Track 7 — Magnetism Lab dipole 1/r³ & 2:1 symmetry proof bench', () => {
  it('proves exact 0.125× inverse-cube falloff, 0.50× equatorial 180° reversal, 2.00× dipole moment scaling, and restores cleanly', async () => {
    const sibling = Object.freeze({ keep: 'untouched' });
    const tr = await mountTool('stem_lab/stem_tool_magnetism.js', 'magnetism', {
      siblingTool: sibling,
      magnetism: { tab: 'field', fieldView: '2d' }
    });

    expect(host.querySelector('[data-mag-dipole-bench]')).toBeTruthy();
    expect(host.querySelector('[data-mag-dipole-svg]')).toBeTruthy();

    // Axial 1× (d=72), freeze as baseline
    await click(host.querySelector('[data-mag-dipole-trial="axial1"]'));
    await click(host.querySelector('[data-mag-dipole-freeze]'));

    // Axial 2× (d=144) -> exact 1/8 = 0.125×
    await click(host.querySelector('[data-mag-dipole-trial="axial2"]'));
    expect(host.querySelector('[data-mag-dipole-delta]').textContent).toContain('0.125×');

    // Equatorial 90° (d=72) -> exact 0.500× and 180° reversed direction
    await click(host.querySelector('[data-mag-dipole-trial="equatorial"]'));
    const eqTxt = host.querySelector('[data-mag-dipole-delta]').textContent;
    expect(eqTxt).toContain('0.500×');
    expect(eqTxt).toContain('180°');

    // Double Moment (2× m) -> exact 2.000×
    await click(host.querySelector('[data-mag-dipole-trial="doubleM"]'));
    expect(host.querySelector('[data-mag-dipole-delta]').textContent).toContain('2.000×');

    // Restore brings compass & strength back to baseline with zero bench XP
    await click(host.querySelector('[data-mag-dipole-restore]'));
    expect(tr.state.magnetism.compass).toEqual({ x: 72, y: 0 });
    expect(tr.state.magnetism.magnets[0].strength).toBe(1);
    expect(tr.state.siblingTool).toBe(sibling);
    expect(tr.xp).toHaveLength(0);
  });
});

describe('Track 7 — Cell Simulator scale & SA:V = 6/d proof bench', () => {
  it('compares biological scale specimens, proves 2× diameter -> 4× SA, 8× Vol, 0.50× SA:V, restores, and hides in quiz', async () => {
    const tr = await mountTool('stem_lab/stem_tool_cell.js', 'cell', {
      cell: { mode: 'observe' }
    });

    expect(host.querySelector('[data-cell-scale-bench]')).toBeTruthy();
    expect(host.querySelector('[data-cell-scale-svg]')).toBeTruthy();

    // Freeze Animal Cell (15 µm, SA:V = 0.400)
    await click(host.querySelector('[data-cell-scale-freeze]'));

    // Double Diameter -> 30 µm, SA 4.00×, Vol 8.00×, SA:V 0.50×
    await click(host.querySelector('[data-cell-scale-trial="doubleD"]'));
    const dblTxt = host.querySelector('[data-cell-scale-delta]').textContent;
    expect(dblTxt).toContain('15 → 30 µm');
    expect(dblTxt).toContain('SA 4.00× · Vol 8.00×');
    expect(dblTxt).toContain('0.50×');

    // Switch to Bacterium (1 µm -> SA:V = 6.00 µm⁻¹, 15× animal cell)
    await click(host.querySelector('[data-cell-scale-trial="bacteria"]'));
    expect(host.querySelector('[data-cell-scale-delta]').textContent).toContain('6.00 µm⁻¹');

    // Restore brings back 15 µm
    await click(host.querySelector('[data-cell-scale-restore]'));
    expect(tr.state.cell._scaleBench.d).toBe(15);
    expect(tr.xp).toHaveLength(0);

    // Anti-spoiler: hidden during quiz mode
    await act(async () => { root.unmount(); });
    root = ReactDOMClient.createRoot(host);
    await mountTool('stem_lab/stem_tool_cell.js', 'cell', {
      cell: { mode: 'quiz', quizMode: true }
    });
    expect(host.querySelector('[data-cell-scale-bench]')).toBeNull();
  });
});

describe('Track 7 — Chemistry Lab stoichiometric scaling & mass-conservation proof bench', () => {
  it('proves ×2 scaling preserves balanced Δ = 0.00 g while flagging GCD = 2, reduces by ÷GCD, and never reveals unsolved answers', async () => {
    const tr = await mountTool('stem_lab/stem_tool_chembalance.js', 'chemBalance', {
      chemBalance: {
        subtool: 'balance',
        _everPicked: true,
        _activeCategory: 'core',
        coefficients: [2, 1, 2],
      }
    });

    expect(host.querySelector('[data-chem-mass-bench]')).toBeTruthy();
    expect(host.querySelector('[data-chem-mass-svg]')).toBeTruthy();
    expect(host.querySelector('[data-chem-mass-delta]').textContent).toContain('2 : 1 : 2');
    expect(host.querySelector('[data-chem-mass-delta]').textContent).toContain('0.00 g');

    // Freeze balanced 2:1:2, then Scale ×2 -> 4:2:4 (still Δ = 0.00 g, 2.00× mass, GCD = 2)
    await click(host.querySelector('[data-chem-mass-freeze]'));
    await click(host.querySelector('[data-chem-mass-trial="double"]'));
    const dblTxt = host.querySelector('[data-chem-mass-delta]').textContent;
    expect(dblTxt).toContain('4 : 2 : 4');
    expect(dblTxt).toContain('GCD = 2');
    expect(dblTxt).toContain('2.00×');
    expect(dblTxt).toContain('0.00 g');

    // Reduce ÷GCD returns simplest whole-number ratio 2:1:2
    await click(host.querySelector('[data-chem-mass-trial="reduce"]'));
    expect(tr.state.chemBalance.coefficients).toEqual([2, 1, 2]);
    expect(host.querySelector('[data-chem-mass-delta]').textContent).toContain('GCD = 1');

    // Reset to All 1s makes equation unbalanced (Δ > 0), then Restore brings back 2:1:2
    await click(host.querySelector('[data-chem-mass-trial="ones"]'));
    expect(tr.state.chemBalance.coefficients).toEqual([1, 1, 1]);
    expect(host.querySelector('[data-chem-mass-delta]').textContent).not.toContain('Δ = 0.00 g');
    await click(host.querySelector('[data-chem-mass-restore]'));
    expect(tr.state.chemBalance.coefficients).toEqual([2, 1, 2]);
    expect(tr.xp).toHaveLength(0);
  });
});

describe('Track 7 — Number Line signed distance, opposites & absolute-value proof bench', () => {
  it('proves additive inverses sum to 0, crossing zero adds magnitudes, swapping preserves |B − A|, and restores cleanly', async () => {
    const tr = await mountTool('stem_lab/stem_tool_numberline.js', 'numberline', {
      _numberline: { tab: 'explore', range: { min: -10, max: 10 }, markers: [] }
    });

    expect(host.querySelector('[data-nl-distance-bench]')).toBeTruthy();

    // Opposites (-5 & +5) -> jump +10, distance 10, Mid 0, A+B = 0
    await click(host.querySelector('[data-nl-dist-trial="opposites"]'));
    expect(host.querySelector('[data-nl-distance-svg]')).toBeTruthy();
    const oppTxt = host.querySelector('[data-nl-dist-delta]').textContent;
    expect(oppTxt).toContain('+10');
    expect(oppTxt).toContain('Mid 0 · A+B = 0');

    // Cross Zero (-3 to +5) -> jump +8, distance 8; freeze then Swap A <-> B -> jump -8, same distance 8
    await click(host.querySelector('[data-nl-dist-trial="crossZero"]'));
    await click(host.querySelector('[data-nl-dist-freeze]'));
    await click(host.querySelector('[data-nl-dist-trial="swap"]'));
    const swapTxt = host.querySelector('[data-nl-dist-delta]').textContent;
    expect(swapTxt).toContain('−8');
    expect(swapTxt).toContain('Base +8');
    expect(swapTxt).toContain('Base 8');

    // Restore brings back (-3, +5) cleanly with zero XP
    await click(host.querySelector('[data-nl-dist-restore]'));
    expect(tr.state._numberline.markers.map((m) => m.value)).toEqual([-3, 5]);
    expect(tr.xp).toHaveLength(0);
  });
});

describe('Track 7 — Area Model binomial identity & place-value equivalence proof bench', () => {
  it('proves base-10 x=10 equivalence, x=1 coefficient sum, commutative factor swap 1.00×, restores, and hides in challenges', async () => {
    const tr = await mountTool('stem_lab/stem_tool_areamodel.js', 'areamodel', {
      _areamodel: { band: 'g6', viewMode: 'algebra', algMode: 'multiply', alg: { f1: { x: 1, c: 3 }, f2: { x: 1, c: 2 }, x: 5 } }
    });

    expect(host.querySelector('[data-areamodel-proof-bench]')).toBeTruthy();
    expect(host.querySelector('[data-am-proof-svg]')).toBeTruthy();

    // Base-10 Check (x=10): (10+3)(10+2) = 13 × 12 = 156 = 100 + 50 + 6
    await click(host.querySelector('[data-am-proof-trial="base10"]'));
    const b10Txt = host.querySelector('[data-am-proof-delta]').textContent;
    expect(b10Txt).toContain('156');
    expect(b10Txt).toContain('13 × 12 = 156');

    // Freeze at x=10 (156), then Swap Factors -> exact same expanded polynomial & 1.00× area
    await click(host.querySelector('[data-am-proof-freeze]'));
    await click(host.querySelector('[data-am-proof-trial="swap"]'));
    const swTxt = host.querySelector('[data-am-proof-delta]').textContent;
    expect(swTxt).toContain('156 → 156');
    expect(swTxt).toContain('1.00×');

    // Coefficient Sum (x=1): (1+3)(1+2) = 12 = 1 + 5 + 6
    await click(host.querySelector('[data-am-proof-trial="coefSum"]'));
    expect(host.querySelector('[data-am-proof-delta]').textContent).toContain('1 + 5 + 6 = 12');

    // Restore brings back x=10, (x+3)(x+2) with zero XP
    await click(host.querySelector('[data-am-proof-restore]'));
    expect(tr.state._areamodel.alg.x).toBe(10);
    expect(tr.xp).toHaveLength(0);

    // Anti-spoiler: hidden when predictFirst is active and not yet revealed
    await act(async () => { root.unmount(); });
    root = ReactDOMClient.createRoot(host);
    await mountTool('stem_lab/stem_tool_areamodel.js', 'areamodel', {
      _areamodel: { band: 'g6', viewMode: 'algebra', algMode: 'multiply', predictFirst: true }
    });
    expect(host.querySelector('[data-areamodel-proof-bench]')).toBeNull();
  });
});
