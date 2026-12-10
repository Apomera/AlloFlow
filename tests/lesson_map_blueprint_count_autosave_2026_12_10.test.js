import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

// Lesson Map, Blueprint panel, 2026-12-10. Two things, both in view_lesson_map_source.jsx:
// 1. The resource count is a slider with an Auto switch (it was four buttons: Auto, 3, 5, Comprehensive). Auto is on at
//    first and the slider is faded and locked; with Auto off the slider sets the number, and its last stop is Comprehensive.
// 2. The panel keeps a draft in this browser when the browser allows it: the count, the focus and refine text, whether the
//    panel was open, a marker for a request that has not been seen to finish, and a Blueprint draft that was cancelled or
//    replaced before it was built (the host files only plans that have been run).
// Every case mounts the built module and drives it.

const require = createRequire(import.meta.url);
const KEY = 'alloflow_lesson_map_blueprint_draft';
const SOURCE = 'Photosynthesis is how plants turn sunlight and water into glucose and oxygen inside their leaves.';
const CRISIS = 'I want to kill myself';
const PLAN_A = { title: 'Draft A', steps: [{ tool: 'glossary' }] };
const PLAN_B = { title: 'Draft B', steps: [{ tool: 'quiz' }] };
let React, createRoot, act, host, root, LM;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_lesson_map_module.js');
  LM = window.AlloModules.LessonMapView;
  if (!LM) throw new Error('Lesson Map module failed to load');
});
beforeEach(() => { localStorage.clear(); });
afterEach(() => {
  leave();
  vi.restoreAllMocks();
  localStorage.clear();
});

// A stand-in for the Blueprint card: the panel hands it the config and its own cancel.
const Card = ({ config, onCancel }) => React.createElement('button', { type: 'button', 'data-test-card-cancel': config.title, onClick: onCancel }, 'Cancel ' + config.title);
const blueprintProp = (over = {}) => ({ activeBlueprint: null, InteractiveBlueprintCard: Card, onCreateBlueprint: vi.fn(async () => ({ ok: true })), onReviseBlueprint: vi.fn(async () => ({ ok: true })), onUpdate: vi.fn(), onCancel: vi.fn(), ...over });
const propsFor = (blueprint, extra = {}) => ({ inputText: SOURCE, sourceTopic: 'Photosynthesis', aiTextAvailable: true, callGemini: vi.fn(), addToast: vi.fn(), blueprint, ...extra });
function open(blueprint, extra) {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  const props = propsFor(blueprint, extra);
  act(() => { root.render(React.createElement(LM, props)); });
  return props;
}
const show = (blueprint, extra) => act(() => { root.render(React.createElement(LM, propsFor(blueprint, extra))); });
function leave() {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
}
const $ = (selector) => host.querySelector(selector);
const openPanel = () => act(() => $('[data-lesson-map-mode="blueprint"]').click());
const press = (selector) => act(async () => { $(selector).click(); });
function setValue(el, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  act(() => { setter.call(el, String(value)); el.dispatchEvent(new Event('input', { bubbles: true })); });
}
const stored = () => JSON.parse(localStorage.getItem(KEY) || 'null');
const lastCall = (fn) => fn.mock.calls[fn.mock.calls.length - 1][0];

describe('the resource count: a slider with an Auto switch', () => {
  it('starts on Auto with the slider faded and locked, and sends Auto', async () => {
    const blueprint = blueprintProp();
    open(blueprint);
    openPanel();
    const auto = $('[data-lesson-map-blueprint-auto]'), slider = $('[data-lesson-map-blueprint-slider]');
    expect(auto.type).toBe('checkbox');
    expect(auto.checked).toBe(true);
    expect(slider.type).toBe('range');
    expect(slider.disabled).toBe(true);
    expect([slider.min, slider.max, slider.step, slider.value]).toEqual(['1', '13', '1', '6']);
    expect(slider.parentElement.className).toContain('opacity-50');
    expect($('[data-lesson-map-blueprint-count-readout]').textContent).toBe('Auto');
    expect($('[data-lesson-map-blueprint-count-hint]').textContent).toContain('usually 6 to 9');
    // The four buttons it replaces are gone.
    expect(host.querySelectorAll('[data-lesson-map-blueprint-count]')).toHaveLength(0);
    await press('[data-lesson-map-blueprint-create]');
    expect(lastCall(blueprint.onCreateBlueprint).targetCount).toBe('Auto');
  });

  it('with Auto off the slider sets the number, and its last stop is Comprehensive', async () => {
    const blueprint = blueprintProp();
    open(blueprint);
    openPanel();
    const slider = $('[data-lesson-map-blueprint-slider]');
    const readout = () => $('[data-lesson-map-blueprint-count-readout]').textContent;
    const hint = () => $('[data-lesson-map-blueprint-count-hint]').textContent;
    act(() => $('[data-lesson-map-blueprint-auto]').click());
    expect(slider.disabled).toBe(false);
    expect(slider.parentElement.className).not.toContain('opacity-50');
    expect(readout()).toBe('6 resources');
    expect(slider.getAttribute('aria-valuetext')).toBe('6 resources');
    expect(slider.getAttribute('aria-describedby')).toBe($('[data-lesson-map-blueprint-count-hint]').id);

    setValue(slider, 4);
    expect(readout()).toBe('4 resources');
    expect(hint()).toBe('AlloBot plans exactly this many.');
    await press('[data-lesson-map-blueprint-create]');
    expect(lastCall(blueprint.onCreateBlueprint).targetCount).toBe('4');

    setValue(slider, 1);
    expect(readout()).toBe('1 resource');
    setValue(slider, 11);
    expect(hint()).toContain('may be used more than once');
    await press('[data-lesson-map-blueprint-create]');
    expect(lastCall(blueprint.onCreateBlueprint).targetCount).toBe('11');

    setValue(slider, 13);
    expect(readout()).toBe('Comprehensive');
    await press('[data-lesson-map-blueprint-create]');
    expect(lastCall(blueprint.onCreateBlueprint).targetCount).toBe('All');

    // Back on Auto the slider keeps its place, faded, and Auto is what is sent.
    act(() => $('[data-lesson-map-blueprint-auto]').click());
    expect(slider.disabled).toBe(true);
    expect(slider.value).toBe('13');
    expect(readout()).toBe('Auto');
    await press('[data-lesson-map-blueprint-create]');
    expect(lastCall(blueprint.onCreateBlueprint).targetCount).toBe('Auto');
  });
});

describe('the draft the panel keeps in this browser', () => {
  it('keeps what was set and typed, and the map reopens on the panel', () => {
    open(blueprintProp({ activeBlueprint: PLAN_A }));
    expect($('[data-lesson-map-blueprint-panel]')).toBeNull();
    openPanel();
    expect($('[data-lesson-map-blueprint-autosave]').getAttribute('data-lesson-map-blueprint-autosave')).toBe('on');
    expect($('[data-lesson-map-blueprint-autosave]').textContent).toContain('Autosave is on');
    act(() => $('[data-lesson-map-blueprint-auto]').click());
    setValue($('[data-lesson-map-blueprint-slider]'), 9);
    setValue($('[data-lesson-map-blueprint-focus]'), 'visual supports');
    setValue($('[data-lesson-map-blueprint-refine-input]'), 'add a timeline');
    const saved = stored();
    expect(typeof saved.savedAt).toBe('number');
    delete saved.savedAt;
    expect(saved).toEqual({ v: 1, auto: false, manual: 9, focus: 'visual supports', refine: 'add a timeline', mode: true, pending: null, stash: null });

    // Leave the map and come back: no click on the mode button this time.
    leave();
    open(blueprintProp({ activeBlueprint: PLAN_A }));
    expect($('[data-lesson-map-blueprint-panel]')).not.toBeNull();
    expect($('[data-lesson-map-mode="blueprint"]').getAttribute('aria-pressed')).toBe('true');
    expect($('[data-lesson-map-blueprint-auto]').checked).toBe(false);
    expect($('[data-lesson-map-blueprint-slider]').value).toBe('9');
    expect($('[data-lesson-map-blueprint-focus]').value).toBe('visual supports');
    expect($('[data-lesson-map-blueprint-refine-input]').value).toBe('add a timeline');

    // Leaving the panel on purpose is kept too: the map then reopens on the steps.
    act(() => $('[data-lesson-map-mode="step"]').click());
    expect(stored().mode).toBe(false);
    leave();
    open(blueprintProp({ activeBlueprint: PLAN_A }));
    expect($('[data-lesson-map-blueprint-panel]')).toBeNull();
  });

  it('with nothing set or typed it stores nothing', () => {
    open(blueprintProp());
    expect(localStorage.getItem(KEY)).toBeNull();
    openPanel();
    expect(stored().mode).toBe(true);
    act(() => $('[data-lesson-map-mode="step"]').click());
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('never stores text that may be a crisis disclosure', () => {
    open(blueprintProp({ activeBlueprint: PLAN_A }));
    openPanel();
    setValue($('[data-lesson-map-blueprint-focus]'), CRISIS);
    setValue($('[data-lesson-map-blueprint-refine-input]'), CRISIS);
    expect(stored().focus).toBe('');
    expect(stored().refine).toBe('');
    expect(localStorage.getItem(KEY)).not.toContain('kill');
    setValue($('[data-lesson-map-blueprint-focus]'), 'more diagrams');
    expect(stored().focus).toBe('more diagrams');
  });

  it('says so when the browser does not allow saving, and keeps working', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('denied'); });
    const blueprint = blueprintProp();
    open(blueprint);
    openPanel();
    const line = $('[data-lesson-map-blueprint-autosave]');
    expect(line.getAttribute('data-lesson-map-blueprint-autosave')).toBe('off');
    expect(line.textContent).toContain('Autosave is off');
    setValue($('[data-lesson-map-blueprint-focus]'), 'still works');
    await press('[data-lesson-map-blueprint-create]');
    expect(lastCall(blueprint.onCreateBlueprint)).toEqual({ targetCount: 'Auto', focus: 'still works' });
  });

  it('ignores a damaged, out-of-range or expired stored draft', () => {
    localStorage.setItem(KEY, '{not json');
    open(blueprintProp());
    expect($('[data-lesson-map-blueprint-panel]')).toBeNull();
    leave();

    localStorage.setItem(KEY, JSON.stringify({ v: 1, auto: false, manual: 99, focus: 7, refine: null, mode: true, pending: { startedAt: 'soon' }, stash: { config: 'nope' }, savedAt: Date.now() }));
    open(blueprintProp());
    expect($('[data-lesson-map-blueprint-slider]').value).toBe('13');
    expect($('[data-lesson-map-blueprint-focus]').value).toBe('');
    expect($('[data-lesson-map-blueprint-interrupted]')).toBeNull();
    expect($('[data-lesson-map-blueprint-stash]')).toBeNull();
    leave();

    localStorage.setItem(KEY, JSON.stringify({ v: 1, auto: false, manual: 3, focus: 'old', refine: '', mode: true, pending: null, stash: null, savedAt: Date.now() - 31 * 24 * 60 * 60 * 1000 }));
    open(blueprintProp());
    expect($('[data-lesson-map-blueprint-panel]')).toBeNull();
    openPanel();
    expect($('[data-lesson-map-blueprint-auto]').checked).toBe(true);
    expect($('[data-lesson-map-blueprint-focus]').value).toBe('');
  });
});

describe('a Blueprint request that did not finish', () => {
  it('is marked while it runs and offered again after the map was left', async () => {
    const never = blueprintProp({ onCreateBlueprint: vi.fn(() => new Promise(() => {})) });
    open(never);
    openPanel();
    act(() => $('[data-lesson-map-blueprint-auto]').click());
    setValue($('[data-lesson-map-blueprint-slider]'), 5);
    setValue($('[data-lesson-map-blueprint-focus]'), 'hands-on');
    await press('[data-lesson-map-blueprint-create]');
    expect(never.onCreateBlueprint).toHaveBeenCalledOnce();
    expect(typeof stored().pending.startedAt).toBe('number');
    // While it is under way there is nothing to offer.
    expect($('[data-lesson-map-blueprint-interrupted]')).toBeNull();
    expect($('[data-lesson-map-blueprint-create]').textContent).toBe('Designing Blueprint…');

    // The map is left mid-request. Coming back with nothing under way and no Blueprint: the request is offered again.
    leave();
    const back = blueprintProp();
    open(back);
    const notice = $('[data-lesson-map-blueprint-interrupted]');
    expect(notice.getAttribute('role')).toBe('status');
    expect(notice.textContent).toContain('Your last Blueprint request did not finish.');
    await press('[data-lesson-map-blueprint-resume]');
    expect(lastCall(back.onCreateBlueprint)).toEqual({ targetCount: '5', focus: 'hands-on' });
    expect($('[data-lesson-map-blueprint-interrupted]')).toBeNull();
    expect(stored().pending).toBeNull();
  });

  it('is not offered while the host is still working, and is forgotten once a Blueprint is here', async () => {
    const now = Date.now();
    const draft = (pending) => JSON.stringify({ v: 1, auto: true, manual: 6, focus: '', refine: '', mode: true, pending, stash: null, savedAt: now });
    localStorage.setItem(KEY, draft({ startedAt: now - 5000 }));
    open(blueprintProp({ isChatProcessing: true }));
    expect($('[data-lesson-map-blueprint-interrupted]')).toBeNull();
    expect($('[data-lesson-map-blueprint-create]').textContent).toBe('Designing Blueprint…');
    // The host finishes: the Blueprint arrives and the marker goes.
    show(blueprintProp({ activeBlueprint: PLAN_A }));
    expect($('[data-lesson-map-blueprint-interrupted]')).toBeNull();
    expect(stored().pending).toBeNull();
    leave();

    // Dismiss puts the marker away.
    localStorage.setItem(KEY, draft({ startedAt: now - 5000 }));
    open(blueprintProp());
    await press('[data-lesson-map-blueprint-interrupted-dismiss]');
    expect($('[data-lesson-map-blueprint-interrupted]')).toBeNull();
    expect(stored().pending).toBeNull();
    leave();

    // A marker more than a day old is not raised again.
    localStorage.setItem(KEY, draft({ startedAt: now - 25 * 60 * 60 * 1000 }));
    open(blueprintProp());
    expect($('[data-lesson-map-blueprint-interrupted]')).toBeNull();
  });
});

describe('a Blueprint draft cancelled or replaced before it was built', () => {
  it('is kept when cancelled, survives leaving the map, and can be brought back', async () => {
    const withPlan = blueprintProp({ activeBlueprint: PLAN_A });
    open(withPlan);
    openPanel();
    expect($('[data-lesson-map-blueprint-stash]')).toBeNull();
    await press('[data-test-card-cancel="Draft A"]');
    expect(withPlan.onCancel).toHaveBeenCalledOnce();
    expect(stored().stash).toEqual({ config: PLAN_A, why: 'cancelled' });

    leave();
    const empty = blueprintProp();
    open(empty);
    const notice = $('[data-lesson-map-blueprint-stash="cancelled"]');
    expect(notice.textContent).toContain('You cancelled a Blueprint draft before building it.');
    await press('[data-lesson-map-blueprint-restore]');
    expect(empty.onUpdate).toHaveBeenCalledOnce();
    expect(empty.onUpdate.mock.calls[0][0]).toEqual(PLAN_A);
    expect($('[data-lesson-map-blueprint-stash]')).toBeNull();
    expect(stored().stash).toBeNull();
  });

  it('is not kept while a plan is building or once it has been run; a run plan is filed by the host instead', async () => {
    const building = blueprintProp({ activeBlueprint: PLAN_A, isExecutingBlueprint: true });
    open(building);
    openPanel();
    await press('[data-test-card-cancel="Draft A"]');
    // The host refuses a cancel while building; the panel keeps nothing and says nothing.
    expect(building.onCancel).toHaveBeenCalledOnce();
    expect(stored().stash).toBeNull();
    expect($('[data-lesson-map-blueprint-filed]')).toBeNull();
    leave();

    const ran = blueprintProp({ activeBlueprint: PLAN_A, blueprintExecutionResult: { rows: { 'step-1': { status: 'landed' } } } });
    open(ran);
    await press('[data-test-card-cancel="Draft A"]');
    expect(ran.onCancel).toHaveBeenCalledOnce();
    expect(stored().stash).toBeNull();
    show(blueprintProp());
    expect($('[data-lesson-map-blueprint-stash]')).toBeNull();
    expect($('[data-lesson-map-blueprint-filed]').textContent).toContain('look under Previous plans');
  });

  it('is kept when a new draft replaces it, and the two can be switched', async () => {
    const first = blueprintProp({ activeBlueprint: PLAN_A });
    open(first);
    openPanel();
    await press('[data-lesson-map-blueprint-create]');
    expect(stored().stash).toEqual({ config: PLAN_A, why: 'replaced' });

    const second = blueprintProp({ activeBlueprint: PLAN_B });
    show(second);
    expect($('[data-lesson-map-blueprint-stash="replaced"]').textContent).toContain('Your earlier draft was replaced by this one.');
    await press('[data-lesson-map-blueprint-restore]');
    expect(second.onUpdate.mock.calls[0][0]).toEqual(PLAN_A);
    // The one that was on screen is kept in its place, so the teacher can switch back again.
    expect(stored().stash).toEqual({ config: PLAN_B, why: 'replaced' });

    // Once the plan on screen is being built, the earlier draft is no longer offered or kept.
    show(blueprintProp({ activeBlueprint: PLAN_A, blueprintExecutionResult: { rows: { 'step-1': { status: 'running' } } } }));
    expect($('[data-lesson-map-blueprint-stash]')).toBeNull();
    expect(stored().stash).toBeNull();
  });

  it('a failed request keeps nothing, and Forget it puts a kept draft away', async () => {
    const failing = blueprintProp({ activeBlueprint: PLAN_A, onCreateBlueprint: vi.fn(async () => ({ ok: false })) });
    open(failing);
    openPanel();
    await press('[data-lesson-map-blueprint-create]');
    expect(stored().stash).toBeNull();
    await press('[data-test-card-cancel="Draft A"]');
    show(blueprintProp());
    await press('[data-lesson-map-blueprint-stash-dismiss]');
    expect($('[data-lesson-map-blueprint-stash]')).toBeNull();
    expect(stored().stash).toBeNull();
  });
});
