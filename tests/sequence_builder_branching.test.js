import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { loadGames, getGame } from './helpers/games_harness.js';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require2(resolve(MODULES_DIR, 'react-dom/client'));
const act = React.act;

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let TimelineGame;
let Utils;
const mounted = [];

function mount(element) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  mounted.push({ host, root });
  act(() => {
    root.render(element);
  });
  return { host, root };
}

function click(el) {
  expect(el, 'expected clickable element').toBeTruthy();
  act(() => {
    el.click();
  });
}

function setFieldValue(el, value) {
  const proto = el.tagName === 'TEXTAREA'
    ? HTMLTextAreaElement.prototype
    : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  act(() => {
    setter.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

function currentStepIds(host) {
  return Array.from(host.querySelectorAll('[data-sequence-step-id]')).map((el) =>
    el.getAttribute('data-sequence-step-id')
  );
}

// Reorder rendered items into targetIdOrder using the accessible Move Up / Move Down buttons.
function reorderToIds(host, targetIdOrder) {
  for (let targetPos = 0; targetPos < targetIdOrder.length; targetPos++) {
    const wantedId = targetIdOrder[targetPos];
    let guard = 0;
    while (guard++ < 30) {
      const ids = currentStepIds(host);
      const curPos = ids.indexOf(wantedId);
      expect(curPos, `step ${wantedId} should exist`).toBeGreaterThanOrEqual(0);
      if (curPos === targetPos) break;
      const rows = host.querySelectorAll('[data-sequence-step-id]');
      const row = rows[curPos];
      const btnKey = curPos > targetPos ? 'timeline_move_up' : 'timeline_move_down';
      click(row.querySelector(`[data-help-key="${btnKey}"]`));
    }
  }
  expect(currentStepIds(host)).toEqual(targetIdOrder);
}

const WATER_CYCLE = {
  structureType: 'cycle',
  progressionLabel: 'Water Cycle',
  items: [
    { id: 'evap', date: 'Stage 1', event: 'Evaporation heats surface water' },
    { id: 'cond', date: 'Stage 2', event: 'Condensation forms clouds' },
    { id: 'precip', date: 'Stage 3', event: 'Precipitation falls as rain' },
    { id: 'collect', date: 'Stage 4', event: 'Collection refills rivers and oceans' },
  ],
};

const BRANCHING_DIAMOND = {
  structureType: 'branching',
  progressionLabel: 'Watershed Paths',
  items: [
    { id: 'rain', date: 'Start', event: 'Rain falls on mountain', nextStepIds: ['river', 'aquifer'] },
    { id: 'river', date: 'Branch A', event: 'Surface runoff enters river', branchGroup: 'Surface Path', nextStepIds: ['ocean'] },
    { id: 'aquifer', date: 'Branch B', event: 'Water soaks into aquifer', branchGroup: 'Groundwater Path', nextStepIds: ['ocean'] },
    { id: 'ocean', date: 'Merge', event: 'Water returns to ocean' },
  ],
};

const LINEAR_DATA = {
  progressionLabel: 'Chronological',
  items: [
    { date: '1900', event: 'First event' },
    { date: '1950', event: 'Second event' },
    { date: '2000', event: 'Third event' },
  ],
};

beforeAll(() => {
  window.React = React;
  globalThis.React = React;
  window.AlloModules = window.AlloModules || {};
  window.matchMedia = window.matchMedia || (() => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  loadGames();
  TimelineGame = getGame('TimelineGame');
  Utils = window.AlloModules.SequenceBuilderUtils;
}, 30_000);

afterEach(() => {
  while (mounted.length) {
    const { host, root } = mounted.pop();
    act(() => root.unmount());
    host.remove();
  }
  vi.restoreAllMocks();
  delete window.SelHub;
  delete window.__alloStudentAiDisabled;
});

describe('SequenceBuilderUtils — pure graph, cycle, branching, and normalization semantics', () => {
  it('defaults plain linear sequences (items or steps) to linear exact-order grading', () => {
    const normItems = Utils.normalizeTimelineData(LINEAR_DATA, 'Sequential Order');
    expect(normItems.structureType).toBe('linear');
    expect(normItems.itemsArray).toHaveLength(3);

    const normSteps = Utils.normalizeTimelineData({
      progressionLabel: 'Process',
      steps: [{ title: 'Step A' }, { title: 'Step B' }],
    }, 'Sequential Order');
    expect(normSteps.structureType).toBe('linear');
    expect(normSteps.itemsArray).toHaveLength(2);
    const indexedSteps = Utils.indexTimelineItems(normSteps.itemsArray);
    expect(indexedSteps.map((s) => s.event)).toEqual(['Step A', 'Step B']);
    const graph = Utils.buildSequenceGraph(indexedSteps, 'linear');
    expect(Utils.evaluateSequenceOrder(indexedSteps, graph).isCorrect).toBe(true);
    expect(Utils.evaluateSequenceOrder([indexedSteps[1], indexedSteps[0]], graph).isCorrect).toBe(false);
  });

  it('auto-detects cycle from wrap-back nextStepIds and accepts any valid cyclic rotation', () => {
    const wrapped = {
      items: [
        { id: 'a', event: 'Evaporate', nextStepIds: ['b'] },
        { id: 'b', event: 'Condense', nextStepIds: ['c'] },
        { id: 'c', event: 'Precipitate', nextStepIds: ['d'] },
        { id: 'd', event: 'Collect', nextStepIds: ['a'] },
      ],
    };
    const norm = Utils.normalizeTimelineData(wrapped, 'Order');
    expect(norm.structureType).toBe('cycle');
    const indexed = Utils.indexTimelineItems(norm.itemsArray);
    const graph = Utils.buildSequenceGraph(indexed, norm.structureType);

    // Every cyclic rotation is valid (4/4).
    for (let r = 0; r < 4; r++) {
      const rotated = [...indexed.slice(r), ...indexed.slice(0, r)];
      const ev = Utils.evaluateSequenceOrder(rotated, graph);
      expect(ev.isCorrect, `rotation ${r}`).toBe(true);
      expect(ev.correctCount).toBe(4);
      expect(ev.stepCorrect).toEqual([true, true, true, true]);
    }

    // Swapping two adjacent stages breaks the cycle honestly.
    const broken = [indexed[1], indexed[3], indexed[2], indexed[0]];
    const evBroken = Utils.evaluateSequenceOrder(broken, graph);
    expect(evBroken.isCorrect).toBe(false);
    expect(evBroken.correctCount).toBe(2);
    expect(evBroken.stepCorrect).toEqual([true, false, false, true]);

    // Reversed order is invalid.
    const reversed = [...indexed].reverse();
    expect(Utils.evaluateSequenceOrder(reversed, graph).isCorrect).toBe(false);

    // Derangement never starts already solved on a 4-stage cycle.
    for (let trial = 0; trial < 20; trial++) {
      const dealt = Utils.createSequenceDerangement(indexed, graph);
      expect(Utils.evaluateSequenceOrder(dealt, graph).isCorrect).toBe(false);
    }
  });

  it('grades diamond nextStepIds forks/merges honestly and flags only genuinely violated steps', () => {
    const indexed = Utils.indexTimelineItems(BRANCHING_DIAMOND.items);
    const graph = Utils.buildSequenceGraph(indexed, 'branching');
    const [rain, river, aquifer, ocean] = indexed;

    // Both branch orderings are valid.
    expect(Utils.evaluateSequenceOrder([rain, river, aquifer, ocean], graph)).toMatchObject({
      isCorrect: true,
      correctCount: 4,
      stepCorrect: [true, true, true, true],
    });
    expect(Utils.evaluateSequenceOrder([rain, aquifer, river, ocean], graph)).toMatchObject({
      isCorrect: true,
      correctCount: 4,
      stepCorrect: [true, true, true, true],
    });

    // Putting river before rain violates only rain & river; aquifer & ocean remain valid.
    const badStart = Utils.evaluateSequenceOrder([river, rain, aquifer, ocean], graph);
    expect(badStart.isCorrect).toBe(false);
    expect(badStart.correctCount).toBe(2);
    expect(badStart.stepCorrect).toEqual([false, false, true, true]);

    // Putting ocean before aquifer violates ocean & aquifer.
    const badEnd = Utils.evaluateSequenceOrder([rain, river, ocean, aquifer], graph);
    expect(badEnd.isCorrect).toBe(false);
    expect(badEnd.correctCount).toBe(2);
    expect(badEnd.stepCorrect).toEqual([true, true, false, false]);
  });

  it('supports multi-step parallel branches with distinct branchGroup lanes (with or without nextStepIds)', () => {
    const laneData = {
      items: [
        { id: 'design', event: 'Design experiment' },
        { id: 'c1', event: 'Prepare control group', branchGroup: 'Control' },
        { id: 'c2', event: 'Measure control group', branchGroup: 'Control' },
        { id: 't1', event: 'Add fertilizer to test group', branchGroup: 'Test' },
        { id: 't2', event: 'Measure test group', branchGroup: 'Test' },
        { id: 'compare', event: 'Compare both results' },
      ],
    };
    const norm = Utils.normalizeTimelineData(laneData, 'Order');
    expect(norm.structureType).toBe('branching');
    const indexed = Utils.indexTimelineItems(norm.itemsArray);
    const graph = Utils.buildSequenceGraph(indexed, norm.structureType);
    const [design, c1, c2, t1, t2, compare] = indexed;

    // Valid interleavings across independent lanes.
    expect(Utils.evaluateSequenceOrder([design, c1, c2, t1, t2, compare], graph).isCorrect).toBe(true);
    expect(Utils.evaluateSequenceOrder([design, t1, t2, c1, c2, compare], graph).isCorrect).toBe(true);
    expect(Utils.evaluateSequenceOrder([design, c1, t1, c2, t2, compare], graph).isCorrect).toBe(true);
    expect(Utils.evaluateSequenceOrder([design, t1, c1, t2, c2, compare], graph).isCorrect).toBe(true);

    // Invalid: reversing order WITHIN Control lane.
    const badLane = Utils.evaluateSequenceOrder([design, c2, c1, t1, t2, compare], graph);
    expect(badLane.isCorrect).toBe(false);
    expect(badLane.stepCorrect).toEqual([true, false, false, true, true, true]);
  });

  it('supports symmetric parallelWith and single shared branchGroup interchangeable peers', () => {
    // Only declared on one side (boil -> parallelWith: ['sauce']) — must symmetrize!
    const parallelData = {
      items: [
        { id: 'gather', event: 'Gather ingredients' },
        { id: 'boil', event: 'Boil water', parallelWith: ['sauce'] },
        { id: 'sauce', event: 'Simmer sauce' },
        { id: 'serve', event: 'Combine and serve' },
      ],
    };
    const norm = Utils.normalizeTimelineData(parallelData, 'Order');
    expect(norm.structureType).toBe('branching');
    const indexed = Utils.indexTimelineItems(norm.itemsArray);
    expect(indexed[2].parallelWith).toEqual(['boil']);
    const graph = Utils.buildSequenceGraph(indexed, norm.structureType);
    const [gather, boil, sauce, serve] = indexed;

    expect(Utils.evaluateSequenceOrder([gather, boil, sauce, serve], graph).isCorrect).toBe(true);
    expect(Utils.evaluateSequenceOrder([gather, sauce, boil, serve], graph).isCorrect).toBe(true);
    expect(Utils.evaluateSequenceOrder([boil, gather, sauce, serve], graph).isCorrect).toBe(false);

    // Single shared branchGroup without parallelWith/nextStepIds also treats peers as interchangeable.
    const sharedGroup = {
      items: [
        { id: 's1', event: 'Plant seed' },
        { id: 's2', event: 'Water soil', branchGroup: 'Daily Care' },
        { id: 's3', event: 'Give sunlight', branchGroup: 'Daily Care' },
        { id: 's4', event: 'Sprout grows' },
      ],
    };
    const sgNorm = Utils.normalizeTimelineData(sharedGroup, 'Order');
    const sgIndexed = Utils.indexTimelineItems(sgNorm.itemsArray);
    const sgGraph = Utils.buildSequenceGraph(sgIndexed, sgNorm.structureType);
    expect(Utils.evaluateSequenceOrder([sgIndexed[0], sgIndexed[2], sgIndexed[1], sgIndexed[3]], sgGraph).isCorrect).toBe(true);
    expect(Utils.evaluateSequenceOrder([sgIndexed[1], sgIndexed[0], sgIndexed[2], sgIndexed[3]], sgGraph).isCorrect).toBe(false);
  });

  it('breaks accidental cycles in branching graphs and converges via hints without fighting valid branch choices', () => {
    const cyclicBranch = {
      structureType: 'branching',
      items: [
        { id: 'a', event: 'A', nextStepIds: ['b'] },
        { id: 'b', event: 'B', nextStepIds: ['c', 'a'] }, // accidental back-edge to a
        { id: 'c', event: 'C' },
      ],
    };
    const indexed = Utils.indexTimelineItems(cyclicBranch.items);
    const graph = Utils.buildSequenceGraph(indexed, 'branching');
    expect(Utils.evaluateSequenceOrder(indexed, graph).isCorrect).toBe(true);

    // Hint on diamond preserves student's aquifer-before-river choice while fixing misplaced end step.
    const dIndexed = Utils.indexTimelineItems(BRANCHING_DIAMOND.items);
    const dGraph = Utils.buildSequenceGraph(dIndexed, 'branching');
    const [rain, river, aquifer, ocean] = dIndexed;
    let state = [rain, aquifer, ocean, river];
    const move = Utils.computeSequenceHintMove(state, dGraph);
    expect(move).toEqual({ fromIdx: 3, toIdx: 2 });
    const next = [...state];
    const [moved] = next.splice(move.fromIdx, 1);
    next.splice(move.toIdx, 0, moved);
    expect(next.map((s) => s.id)).toEqual(['rain', 'aquifer', 'river', 'ocean']);
    expect(Utils.evaluateSequenceOrder(next, dGraph).isCorrect).toBe(true);
  });

  it('sanitizes stepReasons against prototype keys, blank values, and >500-char strings', () => {
    const clean = Utils.normalizeSequenceStepReasons({
      rain: 'Water starts as precipitation.',
      river: '   ',
      ocean: 'x'.repeat(650),
      __proto__: 'evil',
      constructor: 'evil',
      prototype: 'evil',
    });
    expect(Object.keys(clean)).toEqual(['rain', 'ocean']);
    expect(clean.ocean).toHaveLength(500);
  });
});

describe('TimelineGame — branching, cycle, linear backwards-compat, and step justification UX', () => {
  it('keeps linear sequences 100% backwards-compatible with no branch/cycle chrome and optional non-blocking notes', () => {
    const completions = [];
    const { host } = mount(React.createElement(TimelineGame, {
      data: LINEAR_DATA,
      onClose: vi.fn(),
      playSound: vi.fn(),
      onScoreUpdate: vi.fn(),
      onGameComplete: (type, payload) => completions.push({ type, payload }),
    }));

    expect(host.querySelector('[data-sequence-structure]')).toBeNull();
    expect(host.querySelector('[data-seq-branch-badge]')).toBeNull();
    expect(host.querySelector('[data-seq-cycle-loop]')).toBeNull();

    // Optional note toggles appear on every step with readable English fallback and are never nested inside buttons.
    const toggles = host.querySelectorAll('[data-sequence-reason-toggle]');
    expect(toggles).toHaveLength(3);
    expect(toggles[0].textContent).toContain('Why does this step come here?');
    expect(toggles[0].textContent).not.toContain('timeline.game.step_reason_prompt');
    expect(toggles[0].className).toContain('min-h-11');
    expect(toggles[0].closest('[role="button"]')).toBeNull();
    expect(host.innerHTML).not.toContain('opacity-60');
    expect(host.innerHTML).not.toContain('opacity-70');

    // Solve linearly without writing any notes -> clean legacy payload.
    reorderToIds(host, ['evt-0', 'evt-1', 'evt-2']);
    click(host.querySelector('[data-help-key="timeline_check_btn"]'));

    expect(completions).toHaveLength(1);
    expect(completions[0].type).toBe('timeline');
    expect(completions[0].payload.structureType).toBeUndefined();
    expect(completions[0].payload.stepReasons).toBeUndefined();
    expect(host.querySelector('[data-game-review="true"]').textContent).not.toContain('Your note:');
  });

  it('renders branching badges & connectors and grades alternate parallel branch orderings as 100% correct', () => {
    const completions = [];
    const explainSpy = vi.fn(async () => 'Check the cause.');
    const { host } = mount(React.createElement(TimelineGame, {
      data: BRANCHING_DIAMOND,
      onClose: vi.fn(),
      playSound: vi.fn(),
      onScoreUpdate: vi.fn(),
      onGameComplete: (type, payload) => completions.push({ type, payload }),
      onExplainIncorrect: explainSpy,
    }));

    expect(host.querySelector('[data-sequence-structure="branching"]')?.textContent)
      .toContain('Branching — parallel steps can be ordered either way');
    expect(host.querySelector('[data-seq-branch-badge="Surface Path"]')?.textContent).toContain('Surface Path');
    expect(host.querySelector('[data-seq-branch-badge="Groundwater Path"]')?.textContent).toContain('Groundwater Path');
    expect(host.querySelectorAll('[data-seq-parallel-badge="true"]').length).toBe(2);
    expect(host.querySelector('[data-seq-fork-badge="true"]')?.textContent).toContain('Splits into 2 paths');
    expect(host.querySelector('[data-seq-merge-badge="true"]')?.textContent).toContain('Joins 2 paths');

    // Check an INVALID order first: [river, rain, aquifer, ocean] -> 2/4 correct, Why? only on river & rain.
    reorderToIds(host, ['river', 'rain', 'aquifer', 'ocean']);
    click(host.querySelector('[data-help-key="timeline_check_btn"]'));
    expect(completions).toHaveLength(0);
    const whyBtns = host.querySelectorAll('[data-org-why-btn="true"]');
    expect(whyBtns).toHaveLength(2);
    expect(host.querySelector('[data-sequence-step-id="aquifer"] [data-org-why-btn="true"]')).toBeNull();
    expect(host.querySelector('[data-sequence-step-id="ocean"] [data-org-why-btn="true"]')).toBeNull();

    // Now place into the ALTERNATE valid parallel order: [rain, aquifer, river, ocean].
    reorderToIds(host, ['rain', 'aquifer', 'river', 'ocean']);
    click(host.querySelector('[data-help-key="timeline_check_btn"]'));

    expect(completions).toHaveLength(1);
    expect(completions[0].payload.structureType).toBe('branching');
    expect(completions[0].payload.score).toBeGreaterThan(0);

    // Post-win explicit connectors & review screen mark ALL 4 steps correct!
    const connectors = Array.from(host.querySelectorAll('[data-seq-next-connector="true"]')).map((el) => el.textContent);
    expect(connectors.some((txt) => txt.includes('Surface runoff enters river') && txt.includes('Water soaks into aquifer'))).toBe(true);
    const review = host.querySelector('[data-game-review="true"]');
    expect(review.querySelectorAll('[data-review-row="correct"]')).toHaveLength(4);
    expect(review.querySelectorAll('[data-review-row="incorrect"]')).toHaveLength(0);
  });

  it('renders cycle badges & loop connector and accepts any valid cyclic rotation', () => {
    const completions = [];
    const { host } = mount(React.createElement(TimelineGame, {
      data: WATER_CYCLE,
      onClose: vi.fn(),
      playSound: vi.fn(),
      onScoreUpdate: vi.fn(),
      onGameComplete: (type, payload) => completions.push({ type, payload }),
    }));

    expect(host.querySelector('[data-sequence-structure="cycle"]')?.textContent)
      .toContain('Cycle — any valid starting stage works in order');
    expect(host.querySelector('[data-seq-cycle-loop="true"]')?.textContent)
      .toContain('Loops back to Step 1 (Cycle)');

    // Reorder into a rotated valid cycle starting at Condensation: cond -> precip -> collect -> evap.
    reorderToIds(host, ['cond', 'precip', 'collect', 'evap']);
    click(host.querySelector('[data-help-key="timeline_check_btn"]'));

    expect(completions).toHaveLength(1);
    expect(completions[0].payload.structureType).toBe('cycle');
    expect(host.querySelector('[data-seq-cycle-connector="true"]')?.textContent)
      .toContain('Cycles back to: Condensation forms clouds');
    const review = host.querySelector('[data-game-review="true"]');
    expect(review.querySelectorAll('[data-review-row="correct"]')).toHaveLength(4);
    expect(review.textContent).toContain('Cycles back to: Condensation forms clouds');
  });

  it('supports keyboard-accessible step reasoning, Escape without closing modal, persistence, review display, reset, and crisis screening', () => {
    const onClose = vi.fn();
    const onStepReasonsChange = vi.fn();
    const completions = [];
    const showCrisisModal = vi.fn();
    window.SelHub = { showCrisisModal };

    const { host } = mount(React.createElement(TimelineGame, {
      data: BRANCHING_DIAMOND,
      onClose,
      playSound: vi.fn(),
      onScoreUpdate: vi.fn(),
      onGameComplete: (type, payload) => completions.push({ type, payload }),
      stepReasons: { rain: 'Precipitation starts both watershed routes.' },
      onStepReasonsChange,
    }));

    // Seeded note appears collapsed on the rain step.
    expect(host.querySelector('[data-sequence-reason-summary="rain"]')?.textContent)
      .toContain('Precipitation starts both watershed routes.');

    // Open "Why does this step come here?" on river step.
    const riverToggle = host.querySelector('[data-sequence-reason-toggle="river"]');
    expect(riverToggle.getAttribute('aria-expanded')).toBe('false');
    click(riverToggle);

    expect(riverToggle.getAttribute('aria-expanded')).toBe('true');
    const panel = host.querySelector('[data-sequence-reason-panel="river"]');
    const input = host.querySelector('[data-sequence-reason-input="river"]');
    expect(panel).toBeTruthy();
    expect(input).toBeTruthy();
    expect(document.activeElement).toBe(input);
    expect(panel.querySelector(`label[for="${input.id}"]`)?.textContent).toContain('Why does this step come here?');
    // While editing a note, the card disables native drag so text selection works smoothly.
    expect(host.querySelector('[data-sequence-step-id="river"]').getAttribute('draggable')).toBe('false');

    // Crisis screening flags self-harm language immediately.
    setFieldValue(input, 'I want to kill myself');
    expect(host.querySelector('[data-seq-reason-crisis="true"]')?.textContent).toContain('988');
    expect(showCrisisModal).toHaveBeenCalledTimes(1);

    // Clear and replace with valid science reasoning -> crisis banner clears and callback persists.
    click(host.querySelector('[data-sequence-reason-clear="river"]'));
    expect(input.value).toBe('');
    expect(host.querySelector('[data-seq-reason-crisis="true"]')).toBeNull();
    setFieldValue(input, 'Gravity pulls surface water downhill into streams after rain.');
    expect(onStepReasonsChange).toHaveBeenLastCalledWith({
      rain: 'Precipitation starts both watershed routes.',
      river: 'Gravity pulls surface water downhill into streams after rain.',
    });

    // Pressing Escape inside the textarea closes ONLY the note editor and restores focus to toggle (never calls onClose!).
    const esc = new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    act(() => {
      input.dispatchEvent(esc);
    });
    expect(esc.defaultPrevented).toBe(true);
    expect(onClose).not.toHaveBeenCalled();
    expect(host.querySelector('[data-sequence-reason-panel="river"]')).toBeNull();
    expect(document.activeElement).toBe(host.querySelector('[data-sequence-reason-toggle="river"]'));
    expect(host.querySelector('[data-sequence-reason-summary="river"]')?.textContent)
      .toContain('Gravity pulls surface water downhill');

    // Open aquifer note and close via Done button -> restores focus to aquifer toggle.
    click(host.querySelector('[data-sequence-reason-toggle="aquifer"]'));
    setFieldValue(host.querySelector('[data-sequence-reason-input="aquifer"]'), 'Permeable soil lets rainwater soak down.');
    click(host.querySelector('[data-sequence-reason-done="aquifer"]'));
    expect(document.activeElement).toBe(host.querySelector('[data-sequence-reason-toggle="aquifer"]'));

    // Solve sequence -> notes appear in GameReviewScreen and in onGameComplete payload.
    reorderToIds(host, ['rain', 'aquifer', 'river', 'ocean']);
    click(host.querySelector('[data-help-key="timeline_check_btn"]'));

    expect(completions).toHaveLength(1);
    expect(completions[0].payload.stepReasons).toEqual({
      rain: 'Precipitation starts both watershed routes.',
      aquifer: 'Permeable soil lets rainwater soak down.',
      river: 'Gravity pulls surface water downhill into streams after rain.',
    });
    const review = host.querySelector('[data-game-review="true"]');
    expect(review.textContent).toContain('Your note: Precipitation starts both watershed routes.');
    expect(review.textContent).toContain('Your note: Gravity pulls surface water downhill into streams after rain.');
    expect(review.textContent).toContain('Your note: Permeable soil lets rainwater soak down.');

    // Reset clears all notes and notifies parent.
    click(host.querySelector('[data-help-key="timeline_reset_btn"]'));
    expect(onStepReasonsChange).toHaveBeenLastCalledWith({});
    expect(host.querySelector('[data-sequence-reason-summary]')).toBeNull();
  });

  it('includes 7-theme contrast CSS rules for branching badges, cycle connectors, and step-reason editors', () => {
    const css = window.AlloModules.GameTextUtils.GAME_HOVER_CSS;
    for (const selector of [
      '[data-sequence-reason-panel]',
      '[data-sequence-reason-summary]',
      '[data-seq-branch-badge]',
      '[data-seq-parallel-badge="true"]',
      '[data-seq-fork-badge="true"]',
      '[data-seq-merge-badge="true"]',
      '[data-seq-next-connector="true"]',
      '[data-seq-cycle-connector="true"]',
      '[data-seq-cycle-loop="true"]',
      '[data-seq-reason-crisis="true"]',
    ]) {
      // Appears in tinted/dim reading themes, dark theme, AND high contrast theme (3 blocks).
      const occurrences = css.split(selector).length - 1;
      expect(occurrences, `${selector} should be styled in all 3 theme blocks`).toBeGreaterThanOrEqual(3);
    }
  });
});
