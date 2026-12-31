// @vitest-environment jsdom
// Track 3 STEAM visual & interactive learner-evidence enhancements:
// Punnett Square Lab, Inequality Grapher, Area & Perimeter Lab,
// Epidemic Modeling Lab, and Coding Playground.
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

async function setInputValue(el, value) {
  expect(el).toBeTruthy();
  const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  await act(async () => {
    setter.call(el, String(value));
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

describe('Track 3 — Punnett Square Lab enhancements', () => {
  it('traces row & column gametes per square, compares 3 rules on the same parents, and resets on learner switch', async () => {
    const sibling = Object.freeze({ keep: 'untouched' });
    const tr = await mountTool('stem_lab/stem_tool_punnett.js', 'punnett', {
      siblingTool: sibling,
      punnett: { subtool: 'cross', inheritMode: 'complete', parent1: ['A', 'a'], parent2: ['A', 'a'] }
    });

    // Trace a square (row 1 x col 2 -> Aa)
    const traceBtn = host.querySelector('[data-pn-trace-btn="1"]');
    expect(traceBtn).toBeTruthy();
    expect(traceBtn.getAttribute('aria-pressed')).toBe('false');
    await click(traceBtn);
    expect(traceBtn.getAttribute('aria-pressed')).toBe('true');
    const readout = host.querySelector('[data-pn-trace-readout]');
    expect(readout.textContent).toContain('A');
    expect(readout.textContent).toContain('a');
    expect(readout.textContent).toContain('Aa');
    expect(readout.textContent).toContain('25%');

    // Open same-parents 3-rule comparison without awarding XP
    const cmpToggle = host.querySelector('[data-punnett-compare-toggle]');
    expect(cmpToggle.getAttribute('aria-expanded')).toBe('false');
    await click(cmpToggle);
    expect(cmpToggle.getAttribute('aria-expanded')).toBe('true');
    const panel = host.querySelector('[data-punnett-mode-compare]');
    expect(panel).toBeTruthy();
    expect(panel.textContent).toContain('1 AA : 2 Aa : 1 aa');
    expect(panel.querySelector('[data-punnett-compare-card="complete"]').textContent).toContain('3 : 1');
    expect(panel.querySelector('[data-punnett-compare-card="incomplete"]').textContent).toContain('1 : 2 : 1');
    expect(panel.querySelector('[data-punnett-compare-card="codominant"]').textContent).toContain('1 : 2 : 1');
    expect(tr.xp).toHaveLength(0);

    // Switch to Incomplete Dominance keeping exact parent alleles
    const switchBtn = panel.querySelector('[data-punnett-compare-card="incomplete"] button');
    await click(switchBtn);
    expect(tr.state.punnett.inheritMode).toBe('incomplete');
    expect(tr.state.punnett.parent1).toEqual(['A', 'a']);
    expect(tr.state.punnett.parent2).toEqual(['A', 'a']);
    expect(tr.state.siblingTool).toBe(sibling);

    // Learner switch closes transient comparison & clears cell highlight
    await act(async () => { tr.setProfile('learner-b'); });
    expect(host.querySelector('[data-punnett-mode-compare]')).toBeNull();
    expect(host.querySelector('[data-pn-trace-readout]')).toBeNull();
  });
});

describe('Track 3 — Inequality Grapher enhancements', () => {
  it('offers visual starters without false quest credit and compares boundary & reflection twins with a linked probe', async () => {
    const tr = await mountTool('stem_lab/stem_tool_inequality.js', 'inequality', { inequality: {} });
    const starters = host.querySelectorAll('[data-iq-visual-starters] button');
    expect(starters.length).toBe(4);
    expect(tr.state.inequality.studentGraphed).toBeFalsy();

    // Load x > 3 starter
    await click(starters[0]);
    expect(tr.state.inequality.expr).toBe('x > 3');
    expect(tr.state.inequality.studentGraphed).toBe(true);

    // Open Boundary comparison (x > 3 vs x >= 3) — defaults probe right to boundary x = 3
    await click(host.querySelector('[data-iq-compare-btn="boundary"]'));
    const cmpLab = host.querySelector('[data-iq-compare-lab="boundary"]');
    expect(cmpLab).toBeTruthy();
    const truthText = cmpLab.querySelector('[data-iq-compare-truth]').textContent;
    expect(truthText).toContain('✗ FALSE');
    expect(truthText).toContain('✓ TRUE');
    expect(cmpLab.textContent).toContain('Exact boundary difference at x = 3');

    // Slide probe away from boundary to x = 5: both agree (True)
    await setInputValue(host.querySelector('#iq-compare-probe'), 5);
    expect(cmpLab.textContent).toContain('both True');

    // Switch to × (−1) reflection comparison: x > 3 vs (-x) < -3
    await click(host.querySelector('[data-iq-compare-btn="reflect"]'));
    const refLab = host.querySelector('[data-iq-compare-lab="reflect"]');
    expect(refLab).toBeTruthy();
    expect(refLab.textContent).toContain('Mirror check: x = 4 reflects to −x = -4');
    expect(refLab.textContent).toContain('both True');

    // Profile switch clears transient comparison panel
    await act(async () => { tr.setProfile('learner-b'); });
    expect(host.querySelector('[data-iq-compare-lab]')).toBeNull();
  });
});

describe('Track 3 — Area & Perimeter Lab enhancements', () => {
  it('lifts challenge diagram above worked example, adds 0-100% rearrange proof scrubber, and adds Compare classic pairs + scaling bars', async () => {
    const tr = await mountTool('stem_lab/stem_tool_areaperimeter.js', 'areaPerimeter', {
      _areaPerimeter: { mode: 'challenge', genGrade: 6, genType: 'parallelogram_area', genSeed: 21 }
    }, { gradeLevel: '6th Grade' });

    // Problem prompt & SVG appear BEFORE Worked example in DOM order
    const promptEl = host.querySelector('#ap-challenge-prompt');
    const exampleEl = host.querySelector('[data-ap-example]');
    expect(promptEl).toBeTruthy();
    expect(exampleEl).toBeTruthy();
    expect(Boolean(promptEl.compareDocumentPosition(exampleEl) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);

    // Toggle rearrange -> ghost present immediately at 100%, scrubber allows 0% / 50% / 100%
    const rearrangeBtn = [...host.querySelectorAll('button')].find((b) => b.textContent.includes('Show how to rearrange it'));
    await click(rearrangeBtn);
    expect(host.querySelectorAll('[data-ap-ghost]').length).toBe(1);
    const scrubber = host.querySelector('[data-ap-proof-scrubber]');
    expect(scrubber).toBeTruthy();
    expect(host.querySelector('[data-ap-morph-piece]').getAttribute('data-ap-morph-piece')).toBe('100');

    const step50 = [...scrubber.querySelectorAll('button')].find((b) => b.textContent.includes('50%'));
    await click(step50);
    expect(host.querySelector('[data-ap-morph-piece]').getAttribute('data-ap-morph-piece')).toBe('50');
    expect(tr.xp).toHaveLength(0);

    // Compare mode: classic Double-sides pair proves 2x perimeter and 4x area
    await act(async () => { root.unmount(); });
    root = ReactDOMClient.createRoot(host);
    await mountTool('stem_lab/stem_tool_areaperimeter.js', 'areaPerimeter', {
      _areaPerimeter: { mode: 'compare', width: 6, height: 4, compareWidth: 8, compareHeight: 3 }
    });
    const doubleBtn = [...host.querySelectorAll('[data-ap-compare-presets] button')].find((b) => b.textContent.includes('Double sides'));
    await click(doubleBtn);
    const bars = host.querySelector('[data-ap-compare-bars]');
    expect(bars).toBeTruthy();
    expect(bars.textContent).toContain('Ratio 4×');
    expect(bars.textContent).toContain('Ratio 2×');
  });
});

describe('Track 3 — Epidemic Modeling Lab enhancements', () => {
  it('freezes baseline, runs 1-variable vaccination trial with exact delta scoreboard, and restores baseline cleanly', async () => {
    const tr = await mountTool('stem_lab/stem_tool_epidemic.js', 'epidemicSim', {
      epidemicSim: { tab: 'sir', r0: 2.5, vaccRate: 0, infectPeriod: 10, popSize: 100000, simDays: 300 }
    });

    const expBar = host.querySelector('[data-epi-experiment-bar]');
    expect(expBar).toBeTruthy();
    expect(host.querySelector('[data-epi-baseline-delta]')).toBeNull();

    // One-click +25% Vaccination auto-freezes baseline at 0% and compares 25% against it
    await click(host.querySelector('[data-epi-trial="vacc25"]'));
    expect(tr.state.epidemicSim.vaccRate).toBe(25);
    expect(tr.state.epidemicSim.lastRunParams.vaccRate).toBe(0);

    const delta = host.querySelector('[data-epi-baseline-delta]');
    expect(delta).toBeTruthy();
    expect(delta.textContent).toContain('2.50 → 1.87');
    expect(delta.textContent).toContain('▼');
    expect(delta.textContent).toContain('avoided');

    // Hit Herd Threshold drives R_eff <= 1
    await click(host.querySelector('[data-epi-trial="herd"]'));
    expect(tr.state.epidemicSim.vaccRate).toBe(60);
    expect(host.querySelector('[data-epi-baseline-delta]').textContent).toContain('2.50 → 1.00');

    // Restore baseline brings vaccRate back to 0
    const restoreBtn = [...expBar.querySelectorAll('button')].find((b) => b.textContent.includes('Restore baseline'));
    await click(restoreBtn);
    expect(tr.state.epidemicSim.vaccRate).toBe(0);
    expect(tr.xp).toHaveLength(0);
  });
});

describe('Track 3 — Coding Playground enhancements', () => {
  it('suppresses overlapping welcome strip when host tour is active, freezes ghost trails, tweaks loops, and protects existing blocks', async () => {
    // 1. When host tour returns an element, compact welcome strip does NOT collide
    await mountTool('stem_lab/stem_tool_coding.js', 'codingPlayground', {
      _codingPlayground: { codeMode: 'outline', tutorialDismissed: false, blocks: [] }
    }, {
      renderTutorial: () => React.createElement('div', { 'data-mock-host-tour': 'true' }, 'Step 1 of 5')
    });
    expect(host.querySelector('[data-mock-host-tour]')).toBeTruthy();
    expect(host.querySelector('[data-coding-welcome-strip]')).toBeNull();

    // 2. Without host tour, compact welcome strip renders and dismisses cleanly; Ghost Trail + Loop tweaks work
    await act(async () => { root.unmount(); });
    root = ReactDOMClient.createRoot(host);
    const squareBlocks = [{ type: 'repeat', times: 4, children: [{ type: 'forward', distance: 80 }, { type: 'right', angle: 90 }] }];
    const squareLines = [
      { x1: 250, y1: 250, x2: 250, y2: 170, color: '#6366f1', width: 2 },
      { x1: 250, y1: 170, x2: 330, y2: 170, color: '#6366f1', width: 2 },
      { x1: 330, y1: 170, x2: 330, y2: 250, color: '#6366f1', width: 2 },
      { x1: 330, y1: 250, x2: 250, y2: 250, color: '#6366f1', width: 2 }
    ];
    const tr = await mountTool('stem_lab/stem_tool_coding.js', 'codingPlayground', {
      _codingPlayground: { codeMode: 'outline', tutorialDismissed: true, blocks: squareBlocks, lines: squareLines }
    });

    // Turn-sum telemetry shows 4 x 90 = 360 (1x360)
    expect(host.querySelector('[data-coding-turn-sum]').textContent).toContain('4 × 90° = 360°');

    // Freeze Ghost Trail
    await click(host.querySelector('[data-coding-freeze-ghost]'));
    expect(tr.state._codingPlayground.ghostLines).toHaveLength(4);
    expect(host.querySelector('[data-coding-ghost-status]').textContent).toContain('4 × 90° = 360°');
    expect(host.querySelector('canvas').getAttribute('aria-label')).toContain('Ghost reference trail: 4 line segments');

    // Tweak repeat count +1 & angle -15°
    const repPlus = [...host.querySelectorAll('[data-coding-loop-tweaks] button')].find((b) => b.textContent.includes('Repeats +1'));
    await click(repPlus);
    expect(tr.state._codingPlayground.blocks[0].times).toBe(5);
    const angMinus = [...host.querySelectorAll('[data-coding-loop-tweaks] button')].find((b) => b.textContent.includes('Turn −15°'));
    await click(angMinus);
    expect(tr.state._codingPlayground.blocks[0].children[1].angle).toBe(75);
    expect(host.querySelector('[data-coding-turn-sum]').textContent).toContain('5 × 75° = 375°');

    // Quick starter protects existing work with confirmation dialog
    const starterBtn = [...host.querySelectorAll('button')].find((b) => b.textContent.includes('Five-Point Star'));
    await click(starterBtn);
    expect(host.querySelector('[role="alertdialog"]')).toBeTruthy();

    // Clear ghost trail
    await click(host.querySelector('[data-coding-clear-ghost]'));
    expect(tr.state._codingPlayground.ghostLines).toHaveLength(0);
  });
});
