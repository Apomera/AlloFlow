// Second round of follow-ups to docs/review-backlog-2026-10-27.md, 2026-12-14.
// Sequence order rules now reach everything that checks an order: the exported
//   page's Check Order, the printed answer key and list, and the inbox auto-score.
//   Before, only the in-app game knew that two steps could swap.
// The AI review may suggest that two steps are valid in either order. Nothing is
//   linked until the teacher accepts the suggestion on the step.
// Concept Sort: a teacher can ask for a reason on chosen cards. It is a prompt on
//   the card, never a gate and never part of the score.
// Names: the resource is "Writing Supports" and a rubric-met draft is logged as
//   "Supported Draft".
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';
import { loadAlloModule } from './setup.js';
import { loadGames, getGame } from './helpers/games_harness.js';

const require = createRequire(import.meta.url);
let React, createRoot, act, root, host, Rules, Utils, pipeline, inboxMeta, ConceptSortGame, ConceptSortView;
const t = k => k;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  ({ act } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils')));
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  loadAlloModule('timeline_revision_module.js');
  loadAlloModule('view_timeline_module.js');
  loadAlloModule('doc_pipeline_module.js');
  loadAlloModule('view_submission_inbox_module.js');
  loadAlloModule('view_concept_sort_module.js');
  loadGames();
  Rules = window.AlloModules.TimelineOrderRules;
  Utils = window.AlloModules.SequenceBuilderUtils;
  ConceptSortGame = getGame('ConceptSortGame');
  ConceptSortView = window.AlloModules.ConceptSortView;
  inboxMeta = window.AlloModules.SubmissionInbox._meta;
  const stub = async () => '{}';
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: stub, callGeminiVision: stub, callImagen: async () => null, addToast: () => {},
    t: key => key, isRtlLang: () => false, updateExportPreview: () => {}, getDefaultTitle: () => 'Document', state: {},
  });
}, 120000);
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  if (host) host.remove();
  host = null;
});
function render(Component, props) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(React.createElement(Component, props)));
  return host;
}

const steps = () => [
  { date: 'Step 1', event: 'Read the recipe' },
  { date: 'Step 2', event: 'Measure the flour' },
  { date: 'Step 3', event: 'Measure the sugar' },
  { date: 'Step 4', event: 'Crack the eggs' },
  { date: 'Step 5', event: 'Mix everything' },
];
const api = () => window.AlloModules.createTimelineRevision({});
const rule = (data, r) => api().applyTimelineOrderRule(data, r);
const sets = items => Rules.describe(items).steps.map(s => s.anyOrderWith);
// The order check the student game runs.
function gradedCorrect(data, order) {
  const norm = Utils.normalizeTimelineData(data, 'Order');
  const indexed = Utils.indexTimelineItems(norm.itemsArray);
  const graph = Utils.buildSequenceGraph(indexed, norm.structureType);
  return Utils.evaluateSequenceOrder(order.map(i => indexed[i]), graph).isCorrect;
}
function permutations(n) {
  const out = [];
  const walk = (rest, acc) => { if (!rest.length) out.push(acc); rest.forEach((v, i) => walk(rest.filter((_, j) => j !== i), acc.concat(v))); };
  walk(Array.from({ length: n }, (_, i) => i), []);
  return out;
}
// Either-order steps 2 and 3.
const eitherOrder = () => rule({ mode: 'procedural', items: steps() }, { index: 2, action: 'link' });
// Two parallel paths: A = steps 2 and 3 (in that order), B = step 4.
const twoPaths = () => {
  let data = { mode: 'procedural', items: steps() };
  data = rule(data, { index: 1, action: 'path', path: 'A', condition: 'Dry bowl' });
  data = rule(data, { index: 2, action: 'path', path: 'A', condition: 'Dry bowl' });
  return rule(data, { index: 3, action: 'path', path: 'B', condition: 'Wet bowl' });
};
// One path on its own: the game takes its steps in any order.
const onePath = () => {
  const data = rule({ mode: 'procedural', items: steps() }, { index: 1, action: 'path', path: 'A' });
  return rule(data, { index: 2, action: 'path', path: 'A' });
};

describe('AI review: suggested either-order steps', () => {
  async function review(items, verdictExtras) {
    const state = { active: { id: 'tl-' + Math.random(), type: 'timeline', data: { mode: 'procedural', items } } };
    let prompt = '';
    const addToast = vi.fn();
    const revision = window.AlloModules.createTimelineRevision({
      callGemini: async p => {
        prompt = p;
        return JSON.stringify(items.map((_, i) => Object.assign({ index: i, isFactuallyAccurate: true, isPositionCorrect: true, concern: '', rationale: 'ok' }, (verdictExtras && verdictExtras[i]) || {})));
      }
    });
    await revision.handleVerifyTimelineAccuracy({
      generatedContent: state.active, t: () => '', cleanJson: s => s, addToast, setIsVerifyingTimeline: vi.fn(),
      setGeneratedContent: v => { state.active = typeof v === 'function' ? v(state.active) : v; }, setHistory: () => {},
    });
    return { prompt, addToast, items: state.active.data.items };
  }
  it('asks whether a step could swap with the one before it', async () => {
    const { prompt } = await review(steps());
    expect(prompt).toContain('"couldSwapWithPrevious"');
    expect(prompt).toContain('If one must come first, or you are unsure, false');
  });
  it('keeps a suggestion on the step and links nothing', async () => {
    const { items, addToast } = await review(steps(), { 2: { couldSwapWithPrevious: true, swapReason: 'Flour and sugar are   measured separately.' } });
    expect(items[2].verification.swapSuggestion).toEqual({ reason: 'Flour and sugar are measured separately.' });
    expect(items[2].verification.position).toBe(true);
    expect(items.some(it => 'parallelWith' in it)).toBe(false);
    expect(items[1].verification.swapSuggestion).toBeUndefined();
    const infoToasts = addToast.mock.calls.filter(call => call[1] === 'info');
    expect(infoToasts).toHaveLength(1);
    expect(infoToasts[0][0]).toContain('Nothing changes unless you accept');
  });
  it('ignores a suggestion it could not apply, or that is not a real boolean', async () => {
    const linked = eitherOrder().items;
    const onPath = rule({ items: steps() }, { index: 3, action: 'path', path: 'A' }).items;
    const yes = { couldSwapWithPrevious: true, swapReason: 'x' };
    expect((await review(steps(), { 0: yes })).items[0].verification.swapSuggestion).toBeUndefined();
    expect((await review(linked, { 2: yes })).items[2].verification.swapSuggestion).toBeUndefined();
    const pathResult = (await review(onPath, { 3: yes, 4: yes })).items;
    expect(pathResult[3].verification.swapSuggestion).toBeUndefined();
    expect(pathResult[4].verification.swapSuggestion).toBeUndefined();
    expect((await review(steps(), { 2: { couldSwapWithPrevious: 'true' } })).items[2].verification.swapSuggestion).toBeUndefined();
    // A linked set can still grow by one step.
    expect((await review(linked, { 3: yes })).items[3].verification.swapSuggestion).toEqual({ reason: 'x' });
  });
  it('does not ask on a sequence authored as a graph', async () => {
    const graph = steps().map((s, i) => Object.assign({}, s, { id: 's' + i, nextStepIds: i < 4 ? ['s' + (i + 1)] : [] }));
    const { prompt, items } = await review(graph, { 2: { couldSwapWithPrevious: true, swapReason: 'x' } });
    expect(prompt).not.toContain('couldSwapWithPrevious');
    expect(items[2].verification.swapSuggestion).toBeUndefined();
  });
  it('accepting links the two steps and clears the suggestion; the other verdicts stay', async () => {
    const { items } = await review(steps(), { 2: { couldSwapWithPrevious: true, swapReason: 'Either first.' } });
    const accepted = rule({ mode: 'procedural', items }, { index: 2, action: 'link' });
    expect(sets(accepted.items)).toEqual([[], [2], [1], [], []]);
    expect(accepted.items[2].verification.swapSuggestion).toBeUndefined();
    expect(accepted.items[2].verification.factual).toBe(true);
    expect(accepted.items[4].verification.factual).toBe(true);
    expect(gradedCorrect(accepted, [0, 2, 1, 3, 4])).toBe(true);
  });
  it('declining clears the suggestion and changes nothing else', async () => {
    const { items } = await review(steps(), { 2: { couldSwapWithPrevious: true, swapReason: 'Either first.' } });
    const data = { mode: 'procedural', items };
    const declined = rule(data, { index: 2, action: 'dismiss_swap' });
    expect(declined.items[2].verification.swapSuggestion).toBeUndefined();
    expect(declined.items[2].verification.rationale).toBe('ok');
    expect(sets(declined.items)).toEqual([[], [], [], [], []]);
    expect(rule(declined, { index: 2, action: 'dismiss_swap' })).toBe(declined);
    expect(gradedCorrect(declined, [0, 2, 1, 3, 4])).toBe(false);
  });
  it('the teacher sees the suggestion with its reason and both choices', () => {
    const items = steps();
    items[2].verification = { factual: true, position: true, rationale: 'ok', swapSuggestion: { reason: 'Either can be measured first.' } };
    const handleTimelineChange = vi.fn();
    const props = {
      t, isTeacherMode: true, isEditingTimeline: false, leveledTextLanguage: 'English',
      generatedContent: { id: 'seq', type: 'timeline', data: { items } },
      dismissedVerifications: new Set(), isGeneratingTimelineImage: {}, timelineRefinementInputs: {}, TIMELINE_MODE_DEFINITIONS: {}, timelineImageSize: 100,
      handleTimelineChange, setTimelineRefinementInputs: vi.fn(),
    };
    const el = render(window.AlloModules.TimelineView, props);
    const note = el.querySelector('[data-timeline-swap-suggestion="2"]');
    expect(note.textContent).toContain('this step and step 2 may be valid in either order');
    expect(el.querySelector('[data-timeline-swap-reason="2"]').textContent).toBe('Either can be measured first.');
    expect(el.querySelectorAll('[data-timeline-swap-suggestion]')).toHaveLength(1);
    act(() => el.querySelector('[data-timeline-swap-accept="2"]').click());
    expect(handleTimelineChange).toHaveBeenLastCalledWith(null, 'orderRule', { index: 2, action: 'link' });
    act(() => el.querySelector('[data-timeline-swap-dismiss="2"]').click());
    expect(handleTimelineChange).toHaveBeenLastCalledWith(null, 'orderRule', { index: 2, action: 'dismiss_swap' });
  });
  it('shows no suggestion once the steps are linked', () => {
    const items = eitherOrder().items.map((it, i) => (i === 2 ? Object.assign({}, it, { verification: { factual: true, position: true, swapSuggestion: { reason: 'old' } } }) : it));
    const el = render(window.AlloModules.TimelineView, {
      t, isTeacherMode: true, isEditingTimeline: false, leveledTextLanguage: 'English',
      generatedContent: { id: 'seq', type: 'timeline', data: { items } },
      dismissedVerifications: new Set(), isGeneratingTimelineImage: {}, timelineRefinementInputs: {}, TIMELINE_MODE_DEFINITIONS: {}, timelineImageSize: 100,
      handleTimelineChange: vi.fn(), setTimelineRefinementInputs: vi.fn(),
    });
    expect(el.querySelector('[data-timeline-swap-suggestion]')).toBeNull();
    expect(el.querySelector('[data-timeline-either-order="2"]')).not.toBeNull();
  });
});

describe('Exported sequence: Check Order follows the order rules', () => {
  const stripsConfig = { timelineDisplayMode: 'cuttable-strips', timelineInteractive: true, annotations: [] };
  function runtimeDom(html) {
    const errors = [];
    const virtualConsole = new VirtualConsole();
    virtualConsole.on('jsdomError', error => {
      const message = String((error && (error.stack || error.message)) || error || '');
      if (/SyntaxError|Uncaught/i.test(message)) errors.push(message);
    });
    const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.test/sequence-export.html?nickname=TestLearner', virtualConsole });
    return { dom, errors };
  }
  async function ready(dom) {
    await new Promise(done => {
      if (dom.window.document.readyState === 'complete') dom.window.setTimeout(done, 0);
      else dom.window.addEventListener('DOMContentLoaded', () => dom.window.setTimeout(done, 0), { once: true });
    });
  }
  // Puts the strips in `order` (canonical indexes) and presses Check Order.
  function checkOrder(doc, order) {
    const strips = Array.from(doc.querySelectorAll('.alloflow-tl-strip'));
    const container = strips[0].parentElement;
    order.forEach(original => container.appendChild(strips.find(s => s.getAttribute('data-original-index') === String(original))));
    doc.querySelector('.alloflow-tl-check-btn').click();
    return doc.querySelectorAll('.alloflow-tl-strip.alloflow-tl-correct').length;
  }
  async function exported(data) {
    const html = pipeline.generateFullPackHTML([{ type: 'timeline', id: 'seq-export', title: 'Bake', data }], 'Sequence', false, {}, stripsConfig);
    const { dom, errors } = runtimeDom(html);
    await ready(dom);
    expect(errors).toEqual([]);
    return dom.window.document;
  }
  it.each([
    ['either-order steps', eitherOrder],
    ['two parallel paths', twoPaths],
    ['one path on its own', onePath],
    ['a plain sequence', () => ({ mode: 'procedural', items: steps() })],
  ])('agrees with the in-app game on every order of %s', async (_label, build) => {
    const data = build();
    const doc = await exported(data);
    let accepted = 0;
    for (const order of permutations(5)) {
      const allInPlace = checkOrder(doc, order) === 5;
      expect(allInPlace, 'order ' + order.join(',')).toBe(gradedCorrect(data, order));
      if (allInPlace) accepted++;
    }
    expect(accepted).toBeGreaterThan(0);
  }, 120000);
  it('still counts only the steps that are in a valid place', async () => {
    const doc = await exported(eitherOrder());
    // Sugar before flour is allowed; eggs and mix swapped is not.
    expect(checkOrder(doc, [0, 2, 1, 4, 3])).toBe(3);
    expect(doc.querySelector('.alloflow-tl-results').textContent).toContain('3');
  });
  it('writes the rule data only where a student may check their own order', () => {
    const item = { type: 'timeline', id: 'seq-a', title: 'Bake', data: eitherOrder() };
    const practice = pipeline.generateFullPackHTML([item], 'Sequence', false, {}, stripsConfig);
    expect(practice).toMatch(/ data-tl-order-block="1-2" data-tl-order-lane="s1"/);
    const graded = pipeline.generateFullPackHTML([item], 'Sequence', false, {}, Object.assign({}, stripsConfig, { assessmentMode: true }));
    expect(graded).not.toContain(' data-tl-order-block="');
    expect(graded).not.toContain('alloflow-tl-order-note');
    const plain = pipeline.generateFullPackHTML([{ type: 'timeline', id: 'seq-p', title: 'Bake', data: { items: steps() } }], 'Sequence', false, {}, stripsConfig);
    expect(plain).not.toContain(' data-tl-order-block="');
  });
});

describe('Exported sequence: the answer key and the list name the rules', () => {
  const notesIn = html => Array.from(new DOMParser().parseFromString(html, 'text/html').querySelectorAll('.alloflow-tl-order-note')).map(n => n.textContent.trim());
  it('marks either-order steps and paths in the teacher answer key', () => {
    let data = eitherOrder();
    data = rule(data, { index: 4, action: 'path', path: 'A', condition: 'If there is time' });
    const html = pipeline.generateResourceHTML({ type: 'timeline', id: 'seq-key', title: 'Bake', data }, true, {}, { timelineDisplayMode: 'cuttable-strips', annotations: [] });
    expect(html).toContain('Answer Key (teacher reference)');
    expect(notesIn(html)).toEqual(['Either order with the step above', 'Path A: If there is time']);
  });
  it('marks them in the list view, and not on a mixed-order assessment list', () => {
    const item = { type: 'timeline', id: 'seq-list', title: 'Bake', data: eitherOrder() };
    expect(notesIn(pipeline.generateResourceHTML(item, false, {}, { annotations: [] }))).toEqual(['Either order with the step above']);
    expect(notesIn(pipeline.generateResourceHTML(item, false, {}, { annotations: [], assessmentMode: true }))).toEqual([]);
  });
  it('adds nothing to a plain sequence or to one authored as a graph', () => {
    const graph = steps().map((s, i) => Object.assign({}, s, { id: 's' + i, parallelWith: i === 1 ? ['s2'] : [], nextStepIds: i < 4 ? ['s' + (i + 1)] : [] }));
    for (const items of [steps(), graph]) {
      const html = pipeline.generateResourceHTML({ type: 'timeline', id: 'seq-none', title: 'Bake', data: { items } }, true, {}, { timelineDisplayMode: 'cuttable-strips', timelineInteractive: true, annotations: [] });
      expect(notesIn(html)).toEqual([]);
      expect(html).not.toContain(' data-tl-order-block="');
    }
  });
});

describe('Submission inbox: a submitted order is scored with the order rules', () => {
  // The id the exported page saves for each strip.
  const fnv = text => { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const idsFor = (resource) => resource.data.items.map((te, i) => fnv(resource.id + ':' + i + ':' + te.event));
  function score(data, order) {
    const resource = { id: 'seq-inbox', type: 'timeline', title: 'Bake', data };
    const ids = idsFor(resource);
    const grades = inboxMeta.exportedQuizAutoGrades({ responses: { 'allo-response:seq-inbox:timeline-order': JSON.stringify(order.map(i => ids[i])) }, content: [] }, [resource]);
    const keys = Object.keys(grades);
    expect(keys).toHaveLength(1);
    return grades[keys[0]];
  }
  it('uses the ids the exported page writes', () => {
    const html = pipeline.generateFullPackHTML([{ type: 'timeline', id: 'seq-inbox', title: 'Bake', data: { items: steps() } }], 'Sequence', false, {}, { timelineDisplayMode: 'cuttable-strips', timelineInteractive: true, annotations: [] });
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const exportedIds = Array.from(doc.querySelectorAll('.alloflow-tl-strip')).sort((a, b) => a.getAttribute('data-original-index') - b.getAttribute('data-original-index')).map(s => s.getAttribute('data-tl-response-id'));
    expect(exportedIds).toEqual(idsFor({ id: 'seq-inbox', data: { items: steps() } }));
  });
  it.each([
    ['either-order steps', eitherOrder],
    ['two parallel paths', twoPaths],
    ['one path on its own', onePath],
    ['a plain sequence', () => ({ mode: 'procedural', items: steps() })],
  ])('gives full marks exactly when the game would, for %s', (_label, build) => {
    const data = build();
    for (const order of permutations(5)) {
      const grade = score(data, order);
      expect(grade.status === 'correct', 'order ' + order.join(',')).toBe(gradedCorrect(data, order));
      expect(grade.origin).toBe('answer-key');
    }
  });
  it('gives part marks for the steps in a valid place', () => {
    const grade = score(eitherOrder(), [0, 2, 1, 4, 3]);
    expect(grade.score).toBe(60);
    expect(grade.status).toBe('partially-correct');
    expect(score({ items: steps() }, [0, 2, 1, 3, 4]).score).toBe(60);
  });
});

describe('Concept Sort: a teacher can ask for a reason on chosen cards', () => {
  const DATA = () => ({
    categories: [{ id: 'mammals', label: 'Mammals', color: 'bg-indigo-500' }, { id: 'birds', label: 'Birds', color: 'bg-green-500' }],
    items: [
      { id: 'dog', content: 'Dog', categoryId: 'mammals' },
      { id: 'whale', content: 'Whale', categoryId: 'mammals', askReason: true },
      { id: 'robin', content: 'Robin', categoryId: 'birds' },
    ],
  });
  const click = el => { expect(el, 'expected clickable element').toBeTruthy(); act(() => el.click()); };
  function placeCard(el, itemId, bucketIndex) {
    click(el.querySelector(`[data-concept-sort-item-id="${itemId}"]`));
    click(el.querySelectorAll('button[data-move-here]')[bucketIndex]);
  }
  it('prompts on the asked card only, and never blocks checking or changes the score', () => {
    const completions = [];
    const onScoreUpdate = vi.fn();
    const el = render(ConceptSortGame, { data: DATA(), onClose: vi.fn(), playSound: vi.fn(), onScoreUpdate, onGameComplete: (type, payload) => completions.push({ type, payload }), allowAddItems: false });
    placeCard(el, 'dog', 0);
    placeCard(el, 'whale', 0);
    placeCard(el, 'robin', 1);
    const asked = el.querySelectorAll('[data-concept-sort-reason-requested]');
    expect(asked).toHaveLength(1);
    expect(asked[0].getAttribute('data-concept-sort-reason-requested')).toBe('whale');
    expect(asked[0].textContent).toContain('Teacher asked');
    expect(el.querySelector('[data-concept-sort-reason-toggle="whale"]').getAttribute('aria-label')).toContain('Teacher asked');
    expect(el.querySelector('[data-concept-sort-reason-toggle="dog"]').textContent).toContain('Optional');
    expect(el.querySelector('[data-concept-sort-reason-toggle="dog"]').getAttribute('aria-label')).not.toContain('Teacher asked');
    click(el.querySelector('[data-concept-sort-reason-toggle="whale"]'));
    const panel = el.querySelector('[data-concept-sort-reason-panel="whale"]');
    expect(panel.textContent).toContain('Your teacher asked for a reason on this card. It does not change your score.');
    expect(el.querySelector('[data-concept-sort-reason-input="whale"]').getAttribute('placeholder')).not.toContain('Optional');
    // No reason written: checking still works and the score is full.
    const checkBtn = el.querySelector('[data-help-key="concept_sort_check_answers"]');
    expect(checkBtn.disabled).toBe(false);
    click(checkBtn);
    expect(completions).toHaveLength(1);
    expect(completions[0].payload.isPerfect).toBe(true);
    expect(completions[0].payload.correctPlacements).toBe(3);
  });
  it('the editor button turns the request on and off for one card', () => {
    const csSetItemAskReason = vi.fn();
    const el = render(ConceptSortView, {
      t, isTeacherMode: true, isIndependentMode: false, isConceptSortGame: false,
      generatedContent: { id: 'cs1', type: 'concept-sort', title: 'Animals', data: DATA() },
      ErrorBoundary: p => p.children, ConceptSortGame, playSound: () => {}, csSetItemAskReason,
    });
    const whale = el.querySelector('[data-concept-sort-ask-reason="whale"]');
    const dog = el.querySelector('[data-concept-sort-ask-reason="dog"]');
    expect(whale.getAttribute('aria-pressed')).toBe('true');
    expect(dog.getAttribute('aria-pressed')).toBe('false');
    expect(dog.getAttribute('aria-label')).toBe('Ask students why this card fits: Dog');
    // The editor's own stylesheet forces a transparent background on its action buttons, so a
    // background colour alone never showed. "On" is a tick, the words and an outline instead.
    expect(whale.querySelector('[data-concept-sort-ask-reason-on]').textContent).toBe('✓');
    expect(whale.textContent).toContain('Ask why');
    expect(whale.style.boxShadow).toContain('currentColor');
    expect(whale.querySelector('span.hidden')).toBeNull();
    expect(dog.querySelector('[data-concept-sort-ask-reason-on]')).toBeNull();
    expect(dog.style.boxShadow).toBe('');
    expect(dog.querySelector('span.hidden').textContent).toBe('Ask why');
    click(dog);
    expect(csSetItemAskReason).toHaveBeenLastCalledWith('dog', true);
    click(whale);
    expect(csSetItemAskReason).toHaveBeenLastCalledWith('whale', false);
  });
  it('the app defines the setter and passes it to the view, in the source and both built copies', () => {
    for (const file of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const text = readFileSync(resolve(file), 'utf8');
      expect(text, file).toContain('const csSetItemAskReason = useCallback((itemId, ask) => {');
      expect(text, file).toContain('if (ask) next.askReason = true; else delete next.askReason;');
      expect(text, file).toContain('csUpdateCategoryLabel, csUpdateItemText, csMoveItem, csSetItemAskReason,');
    }
  });
});

describe('Names: Writing Supports and Supported Draft', () => {
  const strings = JSON.parse(readFileSync(resolve('ui_strings.js'), 'utf8'));
  const flat = {};
  (function walk(o, p) { for (const k of Object.keys(o)) { const v = o[k]; const q = p ? p + '.' + k : k; if (v && typeof v === 'object') walk(v, q); else flat[q] = v; } })(strings, '');
  it('the registered English names the resource Writing Supports everywhere', () => {
    for (const key of ['sidebar.tool_scaffolds', 'scaffolds.title', 'tour.scaffolds_title', 'roster.type_frames', 'source_start.scaffolds', 'blueprint.tools.scaffolds', 'lesson_map.grab_frames_title', 'about.fg.writing_scaffolds.title']) {
      expect(flat[key], key).toBe('Writing Supports');
    }
    expect(flat['cmd.generate_sentence_frames']).toBe('Make writing supports');
    expect(flat['about.udl_action_p2_label']).toBe('Writing supports:');
    expect(flat['source_start.create_scaffolds']).toBe('Create writing supports');
    const leftovers = Object.keys(flat).filter(k => typeof flat[k] === 'string' && /Writing Scaffolds|Sentence Frames/.test(flat[k]));
    expect(leftovers).toEqual([]);
  });
  it('audience names for the same resource are unchanged', () => {
    expect(flat['sidebar.tool_scaffolds_parent']).toBe('Writing Help');
    expect(flat['scaffolds.title_independent']).toBe('Writing Practice');
  });
  it('the built-in English in the app sources agrees', () => {
    const sources = ['teacher_source.jsx', 'view_sentence_frames_source.jsx', 'view_sidebar_panels_source.jsx', 'view_lesson_map_source.jsx', 'udl_chat_source.jsx', 'guided_mode_config_source.jsx', 'phase_o_misc_handlers_source.jsx', 'view_export_preview_source.jsx', 'persona_ui_source.jsx', 'concept_map_handlers_source.jsx', 'resource_clarity_footer_source.jsx', 'prompts_library_source.jsx'];
    for (const file of sources) {
      const code = readFileSync(resolve(file), 'utf8').split('\n').filter(line => !/^\s*(\/\/|\/\*|\*)/.test(line)).join('\n');
      expect(code, file).not.toMatch(/'Writing Scaffolds|"Writing Scaffolds|'Sentence Frames'|Writing Scaffolds\b(?! \()/);
    }
    // Built-in fallbacks agree with the registered English, so a missing string still shows the new name.
    const sidebar = readFileSync(resolve('view_sidebar_panels_source.jsx'), 'utf8');
    expect(sidebar).toContain("say(t('source_start.create_scaffolds'), 'Create writing supports')");
    expect(sidebar).toContain("'sentence-frames': 'writing supports scaffolds sentence starters frames',");
    const lessonMap = readFileSync(resolve('view_lesson_map_source.jsx'), 'utf8');
    expect(lessonMap).not.toContain("tr('lesson_map.grab_frames_title', 'Writing Starters')");
    expect(lessonMap).toContain("'sentence-frames': 'writing supports scaffolds sentence frames starters");
    expect(readFileSync(resolve('view_info_modal_source.jsx'), 'utf8')).toContain("t('about.udl_action_p2_label') || 'Writing supports:'");
    expect(readFileSync(resolve('teacher_source.jsx'), 'utf8')).not.toMatch(/writing scaffolds grade override/i);
    // The old names still find the tool in help search and the command palette.
    expect(readFileSync(resolve('view_info_modal_source.jsx'), 'utf8')).toMatch(/"title": "Writing Supports",[\s\S]{0,400}"Sentence Frames",\s+"Writing Scaffolds",/);
    expect(readFileSync(resolve('allo_commands_source.jsx'), 'utf8')).toContain("aliases: ['writing supports', 'writing scaffolds', 'make sentence frames', 'sentence frames',");
  });
  it('the export pipeline labels the resource Writing Supports', () => {
    const html = pipeline.generateFullPackHTML([{ type: 'sentence-frames', id: 'sf1', title: '', data: { mode: 'list', items: [{ text: 'I think ___ because ___.' }] } }], 'Pack', false, {}, { annotations: [] });
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script, style').forEach(node => node.remove());
    expect(doc.body.textContent).toContain('Writing Supports');
    expect(doc.body.textContent).not.toContain('Sentence Frames');
  });
  it('a draft that meets the rubric is logged as a Supported Draft', () => {
    const code = readFileSync(resolve('host_handlers_source.jsx'), 'utf8');
    expect(code).toContain('__d.handleScoreUpdate(100, "Supported Draft", resourceId)');
    expect(code).not.toContain('Mastery Writing');
    expect(readFileSync(resolve('host_handlers_module.js'), 'utf8')).not.toContain('Mastery Writing');
  });
});
