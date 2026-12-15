// Follow-ups to the 2026-10-27 review backlog (docs/review-backlog-2026-10-27.md), 2026-12-14.
// Sequence Builder: the game already graded branching data, but nothing in the app
//   could author it. A teacher can now mark steps as valid in either order and put
//   steps on named paths; the editor stores what the game grades.
// FAQ: the supporting-text toggle read the passage from fields the app never sets,
//   so it never appeared for a generated FAQ. Generation now also records a quote.
// Writing Supports: the built-in English no longer says "Mastery Achieved".
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
import { loadGames } from './helpers/games_harness.js';

const require = createRequire(import.meta.url);
let React, createRoot, act, root, host, Rules, Utils, createHostHandlers;
const t = k => k;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  ({ act } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils')));
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('timeline_revision_module.js');
  loadAlloModule('view_timeline_module.js');
  loadAlloModule('view_faq_module.js');
  loadAlloModule('student_interaction_module.js');
  loadGames();
  Rules = window.AlloModules.TimelineOrderRules;
  Utils = window.AlloModules.SequenceBuilderUtils;
  // host_handlers_source.jsx is plain JS inside createHostHandlers(__d).
  createHostHandlers = new Function(readFileSync(resolve('host_handlers_source.jsx'), 'utf8') + '\nreturn createHostHandlers;')(); // eslint-disable-line no-new-func
});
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
// The order check the student game runs, on the data the editor saved.
function gradedCorrect(data, order) {
  const norm = Utils.normalizeTimelineData(data, 'Order');
  const indexed = Utils.indexTimelineItems(norm.itemsArray);
  const graph = Utils.buildSequenceGraph(indexed, norm.structureType);
  return Utils.evaluateSequenceOrder(order.map(i => indexed[i]), graph).isCorrect;
}

describe('Sequence order rules: steps that may go in either order', () => {
  it('links a step with the one above, on both steps, with ids of their own', () => {
    const data = rule({ mode: 'procedural', items: steps() }, { index: 2, action: 'link' });
    const [, flour, sugar] = data.items;
    expect(flour.id).toBeTruthy();
    expect(sugar.id).toBeTruthy();
    expect(flour.id).not.toBe(sugar.id);
    expect(flour.parallelWith).toEqual([sugar.id]);
    expect(sugar.parallelWith).toEqual([flour.id]);
    expect(sets(data.items)).toEqual([[], [2], [1], [], []]);
    expect(Rules.describe(data.items).steps[2].linkedWithPrev).toBe(true);
    expect(Rules.describe(data.items).steps[1].linkedWithPrev).toBe(false);
    // Steps that were not linked are untouched.
    expect(data.items[0]).toEqual(steps()[0]);
    expect(data.mode).toBe('procedural');
  });
  it('grows a set when a third step is linked, and keeps the array shape', () => {
    let data = rule(steps(), { index: 2, action: 'link' });
    data = rule(data, { index: 3, action: 'link' });
    expect(Array.isArray(data)).toBe(true);
    expect(sets(data)).toEqual([[], [2, 3], [1, 3], [1, 2], []]);
    expect(data[1].parallelWith).toEqual([data[2].id, data[3].id]);
  });
  it('unlinks at the chosen step: each side keeps only its own members', () => {
    let data = rule(steps(), { index: 2, action: 'link' });
    data = rule(data, { index: 3, action: 'link' });
    data = rule(data, { index: 3, action: 'unlink' });
    expect(sets(data)).toEqual([[], [2], [1], [], []]);
    expect(data[3].parallelWith).toBeUndefined();
    data = rule(data, { index: 2, action: 'unlink' });
    expect(sets(data)).toEqual([[], [], [], [], []]);
    expect(data.some(it => 'parallelWith' in it)).toBe(false);
  });
  it('returns the same data when a rule does not apply', () => {
    const data = { items: steps() };
    expect(rule(data, { index: 0, action: 'link' })).toBe(data);
    expect(rule(data, { index: 2, action: 'unlink' })).toBe(data);
    expect(rule(data, { index: 9, action: 'link' })).toBe(data);
    expect(rule(data, { index: 1.5, action: 'link' })).toBe(data);
    expect(rule(data, { index: 1, action: 'explode' })).toBe(data);
    expect(rule(data, null)).toBe(data);
  });
  it('drops a link when its step is moved away or deleted', () => {
    const linked = rule({ items: steps() }, { index: 2, action: 'link' });
    // Move "Measure the sugar" to the end: it no longer sits next to the flour.
    const moved = linked.items.slice();
    moved.push(moved.splice(2, 1)[0]);
    const afterMove = api().reconcileManualTimelineEdit({ items: moved }, { moved: [2, 3, 4] });
    expect(sets(afterMove.items)).toEqual([[], [], [], [], []]);
    expect(afterMove.items.some(it => 'parallelWith' in it)).toBe(false);
    // Delete one member of a pair: the other stops pointing at a missing step.
    const afterDelete = api().reconcileManualTimelineEdit({ items: linked.items.filter((_, i) => i !== 1) }, {});
    expect(afterDelete.items.some(it => 'parallelWith' in it)).toBe(false);
  });
  it('keeps a set whose members moved together', () => {
    const linked = rule({ items: steps() }, { index: 2, action: 'link' });
    const reordered = [linked.items[1], linked.items[2], linked.items[0], linked.items[3], linked.items[4]];
    const next = api().reconcileManualTimelineEdit({ items: reordered }, { moved: [0, 1, 2] });
    expect(sets(next.items)).toEqual([[1], [0], [], [], []]);
  });
  it('does not rewrite a sequence authored as a graph', () => {
    const graph = { items: [{ id: 'a', event: 'A', date: '1', nextStepIds: ['b', 'c'] }, { id: 'b', event: 'B', date: '2' }, { id: 'c', event: 'C', date: '3', parallelWith: ['b'] }] };
    expect(Rules.describe(graph.items).custom).toBe(true);
    expect(rule(graph, { index: 1, action: 'link' })).toBe(graph);
    expect(api().reconcileManualTimelineEdit(graph, {}).items).toEqual(graph.items);
  });
  it('lets steps in one either-order set share a position, and still flags other duplicates', () => {
    const items = steps();
    items[2].date = 'Step 2';
    const before = api().validateSequenceStructure({ items }, 'sequence');
    expect(before.issues.map(i => i.code)).toContain('DUPLICATE_DATE');
    const linked = rule({ items }, { index: 2, action: 'link' });
    expect(linked.validationIssues).toBeUndefined();
    const stray = linked.items.map((it, i) => (i === 4 ? { ...it, date: 'Step 2' } : it));
    expect(api().validateSequenceStructure({ items: stray }, 'sequence').issues.map(i => i.code)).toContain('DUPLICATE_DATE');
  });
});

describe('Sequence order rules: named paths', () => {
  it('puts a step on a path with its condition, and takes it off again', () => {
    let data = rule({ items: steps() }, { index: 1, action: 'path', path: 'A', condition: 'If the dough is dry ' });
    expect(data.items[1].branchGroup).toBe('A');
    // The trailing space survives: the rule runs on every keystroke.
    expect(data.items[1].branchLabel).toBe('If the dough is dry ');
    expect(Rules.describe(data.items).steps[1]).toMatchObject({ path: 'A', condition: 'If the dough is dry' });
    data = rule(data, { index: 1, action: 'path', path: '' });
    expect('branchGroup' in data.items[1]).toBe(false);
    expect('branchLabel' in data.items[1]).toBe(false);
  });
  it('limits the length of a path name and a condition', () => {
    const data = rule({ items: steps() }, { index: 1, action: 'path', path: 'P'.repeat(200), condition: 'c'.repeat(500) });
    expect(data.items[1].branchGroup).toHaveLength(Rules.PATH_MAX);
    expect(data.items[1].branchLabel).toHaveLength(Rules.CONDITION_MAX);
  });
  it('a step put on a path leaves its either-order set, and a path step cannot be linked', () => {
    let data = rule({ items: steps() }, { index: 2, action: 'link' });
    data = rule(data, { index: 2, action: 'path', path: 'B' });
    expect(sets(data.items)).toEqual([[], [], [], [], []]);
    expect(data.items[2].branchGroup).toBe('B');
    expect(rule(data, { index: 2, action: 'link' })).toBe(data);
    expect(rule(data, { index: 3, action: 'link' })).toBe(data);
  });
});

describe('Sequence order rules reach the game, the host and the AI review', () => {
  it('the student game accepts either order of linked steps and still rejects a wrong order', () => {
    const data = rule({ items: steps() }, { index: 2, action: 'link' });
    expect(gradedCorrect(data, [0, 1, 2, 3, 4])).toBe(true);
    expect(gradedCorrect(data, [0, 2, 1, 3, 4])).toBe(true);
    expect(gradedCorrect(data, [1, 0, 2, 3, 4])).toBe(false);
    expect(gradedCorrect(data, [0, 1, 3, 2, 4])).toBe(false);
    // Without the rule the swapped order is wrong.
    expect(gradedCorrect({ items: steps() }, [0, 2, 1, 3, 4])).toBe(false);
  });
  it('two either-order sets side by side stay two sets in the game', () => {
    let data = rule({ items: steps() }, { index: 2, action: 'link' }); // flour + sugar
    data = rule(data, { index: 4, action: 'link' }); // eggs + mix
    expect(sets(data.items)).toEqual([[], [2], [1], [4], [3]]);
    expect(gradedCorrect(data, [0, 2, 1, 4, 3])).toBe(true);
    // A step may not cross from one set into the other.
    expect(gradedCorrect(data, [0, 1, 3, 2, 4])).toBe(false);
  });
  it('two paths side by side: each stays in order, and the two can be mixed', () => {
    let data = { items: [
      { date: '1', event: 'Test the water' },
      { date: '2', event: 'Add acid' }, { date: '3', event: 'Stir the acid in' },
      { date: '4', event: 'Add base' }, { date: '5', event: 'Stir the base in' },
      { date: '6', event: 'Record the result' },
    ] };
    data = rule(data, { index: 1, action: 'path', path: 'A', condition: 'If the water is basic' });
    data = rule(data, { index: 2, action: 'path', path: 'A' });
    data = rule(data, { index: 3, action: 'path', path: 'B', condition: 'If the water is acidic' });
    data = rule(data, { index: 4, action: 'path', path: 'B' });
    expect(gradedCorrect(data, [0, 1, 2, 3, 4, 5])).toBe(true);
    expect(gradedCorrect(data, [0, 3, 4, 1, 2, 5])).toBe(true);
    expect(gradedCorrect(data, [0, 1, 3, 2, 4, 5])).toBe(true);
    expect(gradedCorrect(data, [0, 2, 1, 3, 4, 5])).toBe(false);
    expect(gradedCorrect(data, [1, 0, 2, 3, 4, 5])).toBe(false);
  });
  it('the host applies an order rule in one write and repairs links after a move', () => {
    const state = { active: { id: 'seq', type: 'timeline', data: { mode: 'procedural', items: steps() } }, history: [] };
    const h = createHostHandlers({
      get generatedContent() { return state.active; },
      setGeneratedContent: v => { state.active = typeof v === 'function' ? v(state.active) : v; },
      setHistory: u => { state.history = u([state.active]); },
      setDraggedTimelineIndex: () => {}, draggedTimelineIndex: null,
      addToast: vi.fn(), warnLog: vi.fn(), t: () => undefined,
    });
    h.handleTimelineChange(null, 'orderRule', { index: 2, action: 'link' });
    expect(sets(state.active.data.items)).toEqual([[], [2], [1], [], []]);
    expect(state.history[0]).toBe(state.active);
    // A rule that changes nothing writes nothing.
    const before = state.active;
    h.handleTimelineChange(null, 'orderRule', { index: 0, action: 'link' });
    expect(state.active).toBe(before);
    // Move the sugar to the end with the editor's own handler.
    h.handleTimelineMove(2, 4);
    expect(state.active.data.items[4].event).toBe('Measure the sugar');
    expect(sets(state.active.data.items)).toEqual([[], [], [], [], []]);
  });
  it('the AI review is told which steps may swap, and only when rules exist', async () => {
    async function promptFor(items) {
      const resource = { id: 'tl-' + Math.random(), type: 'timeline', data: { items } };
      let prompt = '';
      const revision = window.AlloModules.createTimelineRevision({
        callGemini: async p => { prompt = p; return JSON.stringify(items.map((_, i) => ({ index: i, isFactuallyAccurate: true, isPositionCorrect: true, concern: '', rationale: 'ok' }))); }
      });
      await revision.handleVerifyTimelineAccuracy({ generatedContent: resource, t: () => '', cleanJson: s => s, addToast: vi.fn(), setIsVerifyingTimeline: vi.fn(), setGeneratedContent: () => {}, setHistory: () => {} });
      return prompt;
    }
    const plain = await promptFor(steps());
    expect(plain).not.toContain('anyOrderWith');
    const ruled = await promptFor(rule({ items: steps() }, { index: 2, action: 'link' }).items);
    expect(ruled).toContain('never mark a position incorrect only because the item could swap');
    expect(ruled).toMatch(/"anyOrderWith": \[\s*2\s*\]/);
  });
});

describe('Sequence editor: order rule controls', () => {
  const viewProps = (items, extra = {}) => ({
    t, isTeacherMode: true, isEditingTimeline: true, leveledTextLanguage: 'English',
    generatedContent: { id: 'seq', type: 'timeline', data: { items } },
    dismissedVerifications: new Set(), isGeneratingTimelineImage: {}, timelineRefinementInputs: {}, TIMELINE_MODE_DEFINITIONS: {}, timelineImageSize: 100,
    handleTimelineChange: vi.fn(), setTimelineRefinementInputs: vi.fn(), ...extra,
  });
  const change = (el, value) => {
    const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    act(() => { Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value); el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); });
  };
  it('offers "either order with the step above" on every step but the first, and sends the rule', () => {
    const props = viewProps(steps());
    const el = render(window.AlloModules.TimelineView, props);
    expect(el.querySelectorAll('[data-timeline-order-rule]')).toHaveLength(5);
    expect(el.querySelector('[data-timeline-either-order-toggle="0"]')).toBeNull();
    const toggle = el.querySelector('[data-timeline-either-order-toggle="2"]');
    expect(toggle.checked).toBe(false);
    expect(toggle.getAttribute('aria-label')).toContain('Either order with the step above');
    act(() => toggle.click());
    expect(props.handleTimelineChange).toHaveBeenCalledWith(null, 'orderRule', { index: 2, action: 'link' });
  });
  it('shows a linked step as checked with a note, and unlinks it', () => {
    const linked = rule({ items: steps() }, { index: 2, action: 'link' }).items;
    const props = viewProps(linked);
    const el = render(window.AlloModules.TimelineView, props);
    const toggle = el.querySelector('[data-timeline-either-order-toggle="2"]');
    expect(toggle.checked).toBe(true);
    expect(el.querySelector('[data-timeline-either-order-toggle="1"]').checked).toBe(false);
    expect(el.querySelector('[data-timeline-either-order-note="2"]').textContent).toContain('before or after step 2');
    expect(el.querySelector('[data-timeline-either-order-note="1"]').textContent).toContain('before or after step 3');
    act(() => toggle.click());
    expect(props.handleTimelineChange).toHaveBeenCalledWith(null, 'orderRule', { index: 2, action: 'unlink' });
  });
  it('sets a path and its condition, warns when a path stands alone, and blocks either-order on a path', () => {
    const props = viewProps(steps());
    let el = render(window.AlloModules.TimelineView, props);
    expect(el.querySelector('[data-timeline-path-condition]')).toBeNull();
    change(el.querySelector('[data-timeline-path-select="1"]'), 'A');
    expect(props.handleTimelineChange).toHaveBeenCalledWith(null, 'orderRule', { index: 1, action: 'path', path: 'A', condition: '' });
    act(() => root.unmount()); host.remove();

    const onePath = rule({ items: steps() }, { index: 1, action: 'path', path: 'A', condition: 'If it is dry' }).items;
    const props2 = viewProps(onePath);
    el = render(window.AlloModules.TimelineView, props2);
    expect(el.querySelector('[data-timeline-path-warning="1"]')).toBeTruthy();
    expect(el.querySelector('[data-timeline-path-condition="1"]').value).toBe('If it is dry');
    expect(el.querySelector('[data-timeline-either-order-toggle="1"]').disabled).toBe(true);
    expect(el.querySelector('[data-timeline-either-order-toggle="2"]').disabled).toBe(true);
    expect(el.querySelector('[data-timeline-either-order-toggle="3"]').disabled).toBe(false);
    change(el.querySelector('[data-timeline-path-condition="1"]'), 'If it is wet');
    expect(props2.handleTimelineChange).toHaveBeenCalledWith(null, 'orderRule', { index: 1, action: 'path', path: 'A', condition: 'If it is wet' });
    act(() => root.unmount()); host.remove();

    const twoPaths = rule({ items: onePath }, { index: 2, action: 'path', path: 'B' }).items;
    el = render(window.AlloModules.TimelineView, viewProps(twoPaths));
    expect(el.querySelector('[data-timeline-path-warning]')).toBeNull();
    expect(el.querySelector('[data-timeline-path-help="1"]')).toBeTruthy();
  });
  it('leaves a hand-authored graph read-only', () => {
    const graph = [{ id: 'a', event: 'A', date: '1', nextStepIds: ['b'] }, { id: 'b', event: 'B', date: '2' }];
    const el = render(window.AlloModules.TimelineView, viewProps(graph));
    expect(el.querySelector('[data-timeline-order-custom]')).toBeTruthy();
    expect(el.querySelector('[data-timeline-either-order-toggle]')).toBeNull();
    expect(el.querySelector('[data-timeline-path-select]')).toBeNull();
  });
  it('shows the rules as badges outside edit mode, and nothing on a plain sequence', () => {
    let data = rule({ items: steps() }, { index: 2, action: 'link' });
    data = rule(data, { index: 4, action: 'path', path: 'A', condition: 'If there is time' });
    let el = render(window.AlloModules.TimelineView, viewProps(data.items, { isEditingTimeline: false }));
    expect(el.querySelector('[data-timeline-either-order="1"]').textContent).toContain('Either order with step 3');
    expect(el.querySelector('[data-timeline-either-order="2"]').textContent).toContain('Either order with step 2');
    expect(el.querySelector('[data-timeline-path-badge="4"]').textContent).toContain('Path A: If there is time');
    expect(el.querySelector('[data-timeline-order-badges="0"]')).toBeNull();
    act(() => root.unmount()); host.remove();
    el = render(window.AlloModules.TimelineView, viewProps(steps(), { isEditingTimeline: false }));
    expect(el.querySelector('[data-timeline-order-badges]')).toBeNull();
  });
});

describe('FAQ supporting text in the app', () => {
  const passage = 'Rivers carve valleys through erosion over thousands of years.\n\nGlaciers shape wide U-shaped valleys as heavy ice moves downhill.';
  // The props the app passes (AlloFlowANTI.txt, activeView === 'faq'): no sourceText and no inputText.
  const appProps = generatedContent => ({ t: () => '', generatedContent, isTeacherMode: true, isEditingFaq: false, getRows: () => 2, splitTextToSentences: s => [s], formatInteractiveText: s => s });

  it('finds the passage where generation saves it on the resource', () => {
    const { faqResolveSourceText } = window.AlloModules.FaqView.helpers;
    expect(faqResolveSourceText({}, { config: { sourceSnapshot: { text: passage } } })).toBe(passage);
    expect(faqResolveSourceText({}, { config: { generationInputText: 'Chosen input.', sourceSnapshot: { text: passage } } })).toBe('Chosen input.');
    expect(faqResolveSourceText({}, { sourceSnapshot: { text: passage } })).toBe(passage);
    expect(faqResolveSourceText({ inputText: 'From props.' }, { config: { sourceSnapshot: { text: passage } } })).toBe('From props.');
    // A topic-only FAQ has no passage.
    expect(faqResolveSourceText({}, { config: { sourceSnapshot: null } })).toBe('');
    expect(faqResolveSourceText(null, null)).toBe('');
  });
  it('shows the toggle and a checked quote for a generated FAQ, with only the props the app passes', async () => {
    const generatedContent = {
      id: 'faq-app-1', type: 'faq',
      data: [{ question: 'How do glaciers shape valleys?', answer: 'Moving ice carves wide valleys.', evidence: 'Glaciers shape wide U-shaped valleys as heavy ice moves downhill.' }],
      config: { sourceSnapshot: { text: passage } },
    };
    const el = render(window.AlloModules.FaqView, appProps(generatedContent));
    await act(async () => { el.querySelector('[data-faq-toggle-all]').click(); });
    const toggle = el.querySelector('[data-faq-supporting-toggle]');
    expect(toggle).toBeTruthy();
    await act(async () => { toggle.click(); });
    const panel = el.querySelector('[data-faq-supporting-panel="0"]');
    expect(panel.getAttribute('data-supporting-kind')).toBe('verified_excerpt');
    expect(panel.textContent).toContain('Glaciers shape wide U-shaped valleys');
  });
  it('says so when a recorded quote is not in the passage', async () => {
    const generatedContent = {
      id: 'faq-app-2', type: 'faq',
      data: [{ question: 'How do glaciers shape valleys?', answer: 'Moving ice carves wide valleys.', evidence: 'Glaciers melt every summer and vanish.' }],
      config: { sourceSnapshot: { text: passage } },
    };
    const el = render(window.AlloModules.FaqView, appProps(generatedContent));
    await act(async () => { el.querySelector('[data-faq-toggle-all]').click(); });
    await act(async () => { el.querySelector('[data-faq-supporting-toggle]').click(); });
    expect(el.querySelector('[data-faq-supporting-panel="0"]').getAttribute('data-supporting-kind')).toBe('recorded_unmatched');
  });
  it('generation asks for a quote from the passage and keeps it', () => {
    loadAlloModule('generate_dispatcher_module.js');
    const { normalizeFaqItems } = window.AlloModules.GenDispatcher;
    expect(normalizeFaqItems([{ question: 'Why?', answer: 'Because.', evidence: '  The text says so.  ' }]))
      .toEqual([{ question: 'Why?', answer: 'Because.', evidence: 'The text says so.' }]);
    // No quote, an empty quote or a non-text quote adds no field.
    expect(normalizeFaqItems([{ question: 'Why?', answer: 'Because.' }, { question: 'How?', answer: 'So.', evidence: '' }, { question: 'When?', answer: 'Now.', evidence: { a: 1 } }]))
      .toEqual([{ question: 'Why?', answer: 'Because.' }, { question: 'How?', answer: 'So.' }, { question: 'When?', answer: 'Now.' }]);
    expect(normalizeFaqItems([{ question: 'Q', answer: 'A', evidence: 'x'.repeat(900) }])[0].evidence).toHaveLength(400);
    const built = readFileSync(resolve('generate_dispatcher_module.js'), 'utf8');
    expect(built).toContain('copied word for word from the text');
    // A topic-only FAQ has no passage to quote, so the request is left out.
    expect(built).toMatch(/_faqTopic \? '' : 'For each item also give "evidence"/);
  });
});

describe('Writing Supports: a supported draft is not called mastery', () => {
  it('the success screen says the draft met the criteria, also when strings are missing', () => {
    const { DraftFeedbackInterface } = window.AlloModules;
    // t echoes its key, as the app does for a key that has not loaded: the built-in English shows.
    const el = render(DraftFeedbackInterface, { status: 'mastery', t, draftText: 'My draft.', draftCount: 2, finalScore: 90, gradingDetails: { rawScore: 90 }, onCancel: () => {}, onSubmit: () => {} });
    expect(el.textContent).toContain('Draft Criteria Met');
    expect(el.textContent).toContain('does not by itself establish independent mastery');
    expect(el.textContent).not.toContain('Mastery Achieved');
    expect(el.textContent).not.toContain('met the mastery standard');
  });
  it('the registered English agrees', () => {
    const strings = JSON.parse(readFileSync(resolve('ui_strings.js'), 'utf8'));
    expect(strings.mastery.mastery_achieved).toBe('Draft Criteria Met');
    expect(strings.mastery.mastery_desc).toContain('does not by itself establish independent mastery');
    expect(strings.timeline.order_rules.either_order).toBe('Either order with the step above');
  });
});
