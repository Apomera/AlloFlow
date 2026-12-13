import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { loadGames, getGame } from './helpers/games_harness.js';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require2(resolve(MODULES_DIR, 'react-dom/client'));
const act = React.act;

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let ConceptSortGame;
let ConceptSortView;
const mounted = [];

const DATA = {
  categories: [
    { id: 'mammals', label: 'Mammals', color: 'bg-indigo-500' },
    { id: 'birds', label: 'Birds', color: 'bg-green-500' },
  ],
  items: [
    { id: 'dog', content: 'Dog', categoryId: 'mammals' },
    { id: 'whale', content: 'Whale', categoryId: 'mammals' },
    { id: 'robin', content: 'Robin', categoryId: 'birds' },
  ],
};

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

function click(el) {
  expect(el, 'expected clickable element').toBeTruthy();
  act(() => {
    el.click();
  });
}

function placeCard(host, itemId, bucketIndex) {
  const card = host.querySelector(`[data-concept-sort-item-id="${itemId}"]`);
  expect(card, `card ${itemId}`).toBeTruthy();
  click(card);
  const targets = host.querySelectorAll('button[data-move-here]');
  expect(targets.length).toBeGreaterThan(bucketIndex);
  click(targets[bucketIndex]);
}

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
  ConceptSortGame = getGame('ConceptSortGame');
  delete window.AlloModules.ConceptSortView;
  new Function(readFileSync(resolve(process.cwd(), 'view_concept_sort_module.js'), 'utf8'))();
  ConceptSortView = window.AlloModules.ConceptSortView;
}, 30_000);

afterEach(() => {
  while (mounted.length) {
    const { host, root } = mounted.pop();
    act(() => root.unmount());
    host.remove();
  }
  vi.restoreAllMocks();
  delete window.SelHub;
});

describe('Concept Sort optional per-card placement reasoning (ConceptSortGame)', () => {
  it('hides the prompt in the unsorted deck and never blocks students who skip it', () => {
    const completions = [];
    const { host } = mount(React.createElement(ConceptSortGame, {
      data: DATA,
      onClose: vi.fn(),
      playSound: vi.fn(),
      onScoreUpdate: vi.fn(),
      onGameComplete: (type, payload) => completions.push({ type, payload }),
      allowAddItems: false,
    }));

    // Unsorted cards in deck have no placement-reasoning prompt yet.
    expect(host.querySelector('[data-concept-sort-reason-toggle]')).toBeNull();
    expect(host.querySelector('details')).toBeNull();

    // Place all cards cleanly without writing any notes.
    placeCard(host, 'dog', 0);
    placeCard(host, 'whale', 0);
    placeCard(host, 'robin', 1);

    // Toggle appears on each placed card with readable English fallback (no raw dotted key).
    const toggles = host.querySelectorAll('[data-concept-sort-reason-toggle]');
    expect(toggles).toHaveLength(3);
    expect(toggles[0].textContent).toContain('Why does this fit here?');
    expect(toggles[0].textContent).not.toContain('concept_sort.placement_reason_prompt');
    expect(toggles[0].closest('[role="button"]')).toBeNull();

    // Check Answers is immediately enabled and finishes with normal score & clean payload.
    const checkBtn = host.querySelector('[data-help-key="concept_sort_check_answers"]');
    expect(checkBtn.disabled).toBe(false);
    click(checkBtn);

    expect(completions).toHaveLength(1);
    expect(completions[0].type).toBe('conceptSort');
    expect(completions[0].payload.isPerfect).toBe(true);
    expect(completions[0].payload.correctPlacements).toBe(3);
    expect(completions[0].payload.placementReasons).toBeUndefined();
    expect(host.querySelector('[data-game-review="true"]').textContent).not.toContain('Your note:');
  });

  it('supports keyboard-accessible note editing, Escape without closing the modal, persistence, check/retry, review summary, and reset', () => {
    const onClose = vi.fn();
    const onPlacementReasonsChange = vi.fn();
    const completions = [];
    const { host } = mount(React.createElement(ConceptSortGame, {
      data: DATA,
      onClose,
      playSound: vi.fn(),
      onScoreUpdate: vi.fn(),
      onGameComplete: (type, payload) => completions.push({ type, payload }),
      onPlacementReasonsChange,
      allowAddItems: false,
    }));

    // Place Dog -> Mammals, Whale -> Mammals, Robin -> Mammals (deliberate mistake).
    placeCard(host, 'dog', 0);
    placeCard(host, 'whale', 0);
    placeCard(host, 'robin', 0);

    // Open "Why does this fit here?" on Dog.
    const dogToggle = host.querySelector('[data-concept-sort-reason-toggle="dog"]');
    expect(dogToggle.getAttribute('aria-expanded')).toBe('false');
    expect(dogToggle.className).toContain('min-h-11');
    click(dogToggle);

    expect(dogToggle.getAttribute('aria-expanded')).toBe('true');
    const panel = host.querySelector('[data-concept-sort-reason-panel="dog"]');
    const input = host.querySelector('[data-concept-sort-reason-input="dog"]');
    expect(panel).toBeTruthy();
    expect(input).toBeTruthy();
    expect(document.activeElement).toBe(input);
    expect(panel.querySelector(`label[for="${input.id}"]`).textContent).toContain('Mammals');

    // Type reasoning note; persists via callback.
    setFieldValue(input, 'Dogs are warm-blooded and nurse their young with milk.');
    expect(onPlacementReasonsChange).toHaveBeenLastCalledWith({
      dog: 'Dogs are warm-blooded and nurse their young with milk.',
    });

    // Pressing Escape inside the reasoning panel closes ONLY the note editor (never calls onClose).
    const esc = new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    act(() => {
      input.dispatchEvent(esc);
    });
    expect(esc.defaultPrevented).toBe(true);
    expect(onClose).not.toHaveBeenCalled();
    expect(host.querySelector('[data-concept-sort-reason-panel="dog"]')).toBeNull();
    expect(document.activeElement).toBe(host.querySelector('[data-concept-sort-reason-toggle="dog"]'));

    // Collapsed card displays saved reasoning summary.
    expect(host.querySelector('[data-concept-sort-reason-summary="dog"]').textContent)
      .toContain('Dogs are warm-blooded and nurse their young with milk.');

    // Add a note on Robin, then test Clear + re-add + Done button focus return.
    click(host.querySelector('[data-concept-sort-reason-toggle="robin"]'));
    setFieldValue(host.querySelector('[data-concept-sort-reason-input="robin"]'), 'Temporary guess');
    click(host.querySelector('[data-concept-sort-reason-clear="robin"]'));
    expect(host.querySelector('[data-concept-sort-reason-input="robin"]').value).toBe('');
    setFieldValue(host.querySelector('[data-concept-sort-reason-input="robin"]'), 'Initially thought warm-blooded');
    click(host.querySelector('[data-concept-sort-reason-done="robin"]'));
    expect(document.activeElement).toBe(host.querySelector('[data-concept-sort-reason-toggle="robin"]'));

    // Check Answers with 1 mistake (Robin).
    click(host.querySelector('[data-help-key="concept_sort_check_answers"]'));
    expect(completions.at(-1).type).toBe('conceptSortAttempt');
    expect(completions.at(-1).payload.correctPlacements).toBe(2);
    expect(completions.at(-1).payload.placementReasons).toEqual({
      dog: 'Dogs are warm-blooded and nurse their young with milk.',
      robin: 'Initially thought warm-blooded',
    });
    // Saved note stays visible on checked card without using <details>.
    expect(host.querySelector('details')).toBeNull();
    expect(host.querySelector('[data-concept-sort-reason-summary="dog"]').textContent)
      .toContain('nurse their young');

    // Retry incorrect: Dog & Whale stay locked (Dog keeps its note visible); Robin returns to deck.
    click(host.querySelector('[data-help-key="concept_sort_retry_incorrect"]'));
    expect(host.querySelector('[data-concept-sort-reason-summary="dog"]').textContent)
      .toContain('nurse their young');
    expect(host.querySelector('[data-concept-sort-reason-toggle="robin"]')).toBeNull();

    // Move Robin to Birds and revise its note, leaving Whale with no note.
    placeCard(host, 'robin', 1);
    click(host.querySelector('[data-concept-sort-reason-toggle="robin"]'));
    expect(host.querySelector('[data-concept-sort-reason-input="robin"]').value)
      .toBe('Initially thought warm-blooded');
    setFieldValue(host.querySelector('[data-concept-sort-reason-input="robin"]'), 'Robins have feathers and lay eggs.');
    click(host.querySelector('[data-concept-sort-reason-done="robin"]'));

    // Final check -> GameReviewScreen displays notes for Dog & Robin, omits note for Whale.
    click(host.querySelector('[data-help-key="concept_sort_check_answers"]'));
    expect(completions.at(-1).type).toBe('conceptSort');
    expect(completions.at(-1).payload.placementReasons).toEqual({
      dog: 'Dogs are warm-blooded and nurse their young with milk.',
      robin: 'Robins have feathers and lay eggs.',
    });
    const review = host.querySelector('[data-game-review="true"]');
    expect(review).toBeTruthy();
    expect(review.textContent).toContain('Your note: Dogs are warm-blooded and nurse their young with milk.');
    expect(review.textContent).toContain('Your note: Robins have feathers and lay eggs.');

    // Reset clears placement reasons and notifies parent.
    click(host.querySelector('[data-help-key="concept_sort_reset"]'));
    expect(onPlacementReasonsChange).toHaveBeenLastCalledWith({});
    expect(host.querySelector('[data-concept-sort-reason-summary]')).toBeNull();
  });

  it('flags crisis language entered in a placement note', () => {
    const showCrisisModal = vi.fn();
    window.SelHub = { showCrisisModal };
    const { host } = mount(React.createElement(ConceptSortGame, {
      data: DATA,
      onClose: vi.fn(),
      allowAddItems: false,
    }));

    placeCard(host, 'dog', 0);
    click(host.querySelector('[data-concept-sort-reason-toggle="dog"]'));
    setFieldValue(host.querySelector('[data-concept-sort-reason-input="dog"]'), 'I want to kill myself');

    expect(host.querySelector('[data-cs-reason-crisis="true"]')?.textContent).toContain('988');
    expect(showCrisisModal).toHaveBeenCalledTimes(1);
  });
});

describe('ConceptSortView placement reasoning persistence & print portfolio export', () => {
  it('persists placementReasons through handleStudentInput, displays them in the launch reasoning panel, and includes them in exported HTML', () => {
    const resource = { id: 'cs-bio-1', type: 'concept-sort', title: 'Vertebrates Sort', data: DATA };
    const handleStudentInputCalls = [];

    function HostHarness() {
      const [isGame, setIsGame] = React.useState(true);
      const [responses, setResponses] = React.useState({});
      const handleStudentInput = (resId, key, val) => {
        handleStudentInputCalls.push({ resId, key, val });
        setResponses(prev => ({
          ...prev,
          [resId]: { ...(prev[resId] || {}), [key]: val },
        }));
      };
      return React.createElement(ConceptSortView, {
        t: (k) => k,
        isTeacherMode: false,
        isIndependentMode: true,
        generatedContent: resource,
        isConceptSortGame: isGame,
        closeConceptSort: () => setIsGame(false),
        handleSetIsConceptSortGameToTrue: () => setIsGame(true),
        studentResponses: responses,
        handleStudentInput,
        ErrorBoundary: (p) => p.children,
        ConceptSortGame,
        playSound: () => {},
      });
    }

    const { host } = mount(React.createElement(HostHarness));

    // Place Dog in Mammals and add a placement note inside ConceptSortGame.
    placeCard(host, 'dog', 0);
    click(host.querySelector('[data-concept-sort-reason-toggle="dog"]'));
    setFieldValue(
      host.querySelector('[data-concept-sort-reason-input="dog"]'),
      'Dogs have fur and feed milk to puppies.'
    );
    expect(handleStudentInputCalls.at(-1)).toEqual({
      resId: 'cs-bio-1',
      key: 'placementReasons',
      val: { dog: 'Dogs have fur and feed milk to puppies.' },
    });

    // Close game modal -> student launch screen -> open Explain your sorting panel.
    click(host.querySelector('button[aria-label="concept_sort.close_aria"]'));
    click(host.querySelector('[data-concept-sort-reasoning-toggle]'));

    const notesSection = host.querySelector('[data-concept-sort-placement-notes="true"]');
    expect(notesSection).toBeTruthy();
    expect(notesSection.textContent).toContain('Card placement notes (1)');
    expect(notesSection.textContent).toContain('Dog');
    const launchInput = notesSection.querySelector('input[type="text"]');
    expect(launchInput.value).toBe('Dogs have fur and feed milk to puppies.');

    // Portfolio download is enabled even when the global reasoning textarea is empty.
    const dlBtn = host.querySelector('[data-concept-sort-download-portfolio]');
    expect(dlBtn.disabled).toBe(false);

    // Edit note from the launch panel and confirm persistence updates.
    setFieldValue(launchInput, 'Dogs produce milk and have fur.');
    expect(handleStudentInputCalls.at(-1)).toEqual({
      resId: 'cs-bio-1',
      key: 'placementReasons',
      val: { dog: 'Dogs produce milk and have fur.' },
    });
  });

  it('builds safe printable portfolio HTML with escaped placement notes and zero answer-key leakage in student mode', () => {
    const normalized = ConceptSortView.helpers.conceptSortNormalizePlacementReasons({
      dog: 'Has fur and milk',
      whale: '   ',
      robin: 'x'.repeat(600),
      __proto__: 'bad',
      constructor: 'bad',
    });
    expect(Object.keys(normalized)).toEqual(['dog', 'robin']);
    expect(normalized.robin).toHaveLength(500);

    const studentHtml = ConceptSortView.helpers.conceptSortBuildPortfolioHtml({
      title: 'Vertebrates Sort',
      studentName: 'Alex',
      data: DATA,
      reasoningText: '',
      placementReasons: {
        dog: 'Warm-blooded with fur <img src=x onerror=alert(1)>',
        robin: 'Feathers and wings',
      },
      includeAnswerKey: false,
    });
    expect(studentHtml).toContain('data-placement-reasons="true"');
    expect(studentHtml).toContain('Card Placement Reasoning Notes (2)');
    expect(studentHtml).toContain('<strong>Dog</strong>');
    expect(studentHtml).toContain('Warm-blooded with fur &lt;img src=x onerror=alert(1)&gt;');
    expect(studentHtml).not.toContain('<img src=x');
    // Student export must not leak answer-key category pill next to each card.
    expect(studentHtml).not.toContain('<strong>Dog</strong> <span class="pill">Mammals</span>');
    expect(studentHtml).toContain('@media print');

    const teacherHtml = ConceptSortView.helpers.conceptSortBuildPortfolioHtml({
      title: 'Vertebrates Sort',
      data: DATA,
      reasoningText: 'Grouped by traits.',
      placementReasons: { dog: 'Warm-blooded with fur' },
      includeAnswerKey: true,
    });
    expect(teacherHtml).toContain('<strong>Dog</strong> <span class="pill">Mammals</span>');

    const emptyHtml = ConceptSortView.helpers.conceptSortBuildPortfolioHtml({
      title: 'Vertebrates Sort',
      data: DATA,
      reasoningText: 'Grouped by traits.',
      placementReasons: {},
      includeAnswerKey: false,
    });
    expect(emptyHtml).not.toContain('data-placement-reasons="true"');
  });
});
