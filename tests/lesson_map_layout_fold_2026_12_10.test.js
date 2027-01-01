import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

// Lesson Map layout, 2026-12-10 (view_lesson_map_source.jsx). Measured in a browser before the change: with a passage
// loaded on a phone, Step 1 began about a screen and a half down; about half of the text on the map was set under
// 12px; the quick level and language chips were 28px tall; and on a phone three rows let their buttons sit on top of
// their text. jsdom has no layout, so these cases pin the structure that produces the fix.
// 1. The start area folds once a connected lesson has its material, and opens again on request.
// 2. Nothing in the map is set under 12px.
// 3. The small chips are 36px tall.
// 4. The three rows give their text block a floor, so their buttons wrap under it.

const require = createRequire(import.meta.url);
const SOURCE = 'Photosynthesis is how plants turn sunlight and water into glucose and oxygen inside their leaves.';
const HISTORY = [
  { id: 'r1', type: 'simplified', title: 'Leveled reading', data: 'Plants make food from light.' },
  { id: 'r2', type: 'glossary', title: 'Vocabulary', data: [{ term: 'chlorophyll', def: 'Green pigment' }] },
];
let React, createRoot, act, host, root, LM;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule(process.env.ALLO_LESSON_MAP_CANDIDATE || 'view_lesson_map_module.js');
  LM = window.AlloModules.LessonMapView;
  if (!LM) throw new Error('Lesson Map module failed to load');
});
afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
  localStorage.clear();
});

function open(props = {}, asScroller = false) {
  host = document.createElement('div');
  if (asScroller) host.id = 'allo-resource';
  document.body.append(host);
  root = createRoot(host);
  act(() => { root.render(React.createElement(LM, { aiTextAvailable: true, callGemini: vi.fn(), addToast: vi.fn(), ...props })); });
}
const $ = (selector) => host.querySelector(selector);
const $$ = (selector) => [...host.querySelectorAll(selector)];
const text = (node) => node.textContent.replace(/\s+/g, ' ').trim();
const press = (selector) => act(() => $(selector).click());
const INTRO = 'Follow neat boxes step-by-step';
const CARD_LINE = 'Bring a reading, PDF, URL, or topic';
const BOT_LABEL = 'Or just tell AlloBot what you need';

describe('moving through a lesson and its resources', () => {
  const filter = '[data-lesson-map-activity-search]';
  const find = '[data-lesson-map-more-activities-toggle]';
  const historyField = '[data-lesson-map-history-search]';
  const browse = '[data-lesson-map-manage-built]';
  const key = (key, options = {}) => act(() => {
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options }));
  });
  const type = (selector, value) => act(() => {
    const field = $(selector);
    field.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });

  it.each([false, true])('opens a requested example once and respects focus moved while loading (%s)', async moved => {
    let complete;
    const pending = new Promise(resolve => { complete = resolve; });
    const onLoadFinishedExample = vi.fn(() => pending);
    const props = { aiTextAvailable: false, callGemini: vi.fn(), addToast: vi.fn(), onLoadFinishedExample };
    open(props);
    const example = '[data-lesson-map-finished-example]';
    press(example);
    expect(document.activeElement).toBe($(example));
    expect($(example).disabled).toBe(false);
    expect($(example).getAttribute('aria-disabled')).toBe('true');
    expect($(example).getAttribute('aria-busy')).toBe('true');
    press(example);
    expect(onLoadFinishedExample).toHaveBeenCalledOnce();
    if (moved) {
      host.tabIndex = -1;
      host.focus();
    }
    await act(async () => {
      root.render(React.createElement(LM, { ...props, inputText: SOURCE, history: HISTORY }));
      complete({ ok: true });
      await pending;
    });
    const firstResource = $('[data-lesson-map-shelf-open]');
    expect(firstResource).toBeTruthy();
    expect(firstResource.getAttribute('data-lesson-map-shelf-open')).toBe('simplified');
    expect(document.activeElement).toBe(moved ? host : firstResource);
  });

  it('keeps a teacher’s most recent resource first, and navigates to sharing without creating a link or exporting', () => {
    const createGuidedHomeworkShare = vi.fn(), openExportPreview = vi.fn();
    open({ history: HISTORY, createGuidedHomeworkShare, openExportPreview });
    expect($('[data-lesson-map-shelf-open]').getAttribute('data-lesson-map-shelf-open')).toBe('glossary');
    press('[data-lesson-map-branch="grab"]');
    press('[data-lesson-map-shelf-share]');
    expect(document.activeElement).toBe($('[data-lesson-map-step4-student-link]'));
    expect($('[data-lesson-map-step="4"] button')).toBe(document.activeElement);
    expect($('[data-lesson-map-step4-summary]').textContent).toBe('2 resources in this lesson.');
    expect($('.lm-steps [aria-current]')).toBe($('.lm-steps button:nth-of-type(4)'));
    expect(createGuidedHomeworkShare).not.toHaveBeenCalled();
    expect(openExportPreview).not.toHaveBeenCalled();
    press('[data-lesson-map-shelf-deliver]');
    expect(openExportPreview).toHaveBeenCalledWith('print');
    expect(createGuidedHomeworkShare).not.toHaveBeenCalled();
  });

  it('keeps the reading tools launcher in the Map header across branch changes', () => {
    const setLessonMapToolsSlot = vi.fn();
    open({ setLessonMapToolsSlot });
    const slot = $('.lm-map-header .lm-actions [data-lesson-map-tools-slot]');
    expect(slot).toBeTruthy();
    expect(setLessonMapToolsSlot).toHaveBeenCalledWith(slot);
    press('[data-lesson-map-branch="grab"]');
    expect($('[data-lesson-map-tools-slot]')).toBe(slot);
    expect(setLessonMapToolsSlot).toHaveBeenCalledTimes(1);
  });

  it('takes teachers straight to the live option when no student link is available', () => {
    const start = vi.fn();
    open({ history: HISTORY, setShowSessionStartOptions: start });
    press('[data-lesson-map-shelf-share]');
    expect(document.activeElement).toBe($('[data-lesson-map-step4-live]'));
    expect($('[data-lesson-map-step="4"] button')).toBe(document.activeElement);
    expect(start).not.toHaveBeenCalled();
  });

  it('keeps teacher delivery out of an independent workspace', () => {
    open({ isIndependentMode: true, history: HISTORY, createGuidedHomeworkShare: vi.fn(), setShowSessionStartOptions: vi.fn() });
    expect($('[data-lesson-map-step4-summary]').textContent).toMatch(/^2 resources to .*for studying\.$/);
    expect($('[data-lesson-map-shelf-share]')).toBeNull();
    expect($('[data-lesson-map-step4-student-link]')).toBeNull();
    expect($('[data-lesson-map-step4-live]')).toBeNull();
  });

  it('keeps family language and a correct count without claiming an empty draft is ready', () => {
    open({ isParentMode: true, history: [...HISTORY, { id: 'q', type: 'quiz', data: { questions: [] } }] });
    expect($('[data-lesson-map-step4-summary]').textContent).toBe('3 resources to read together, print, or translate at home.');
    expect($('[data-lesson-map-step4-live]')).toBeNull();
  });

  it('offers a single manual action first when a tool supports blank work without AI', () => {
    const handleGenerate = vi.fn();
    open({ aiTextAvailable: false, handleGenerate });
    press('[data-lesson-map-branch="grab"]');
    press('[data-lesson-map-grab-tool="quiz"]');
    expect($$('[data-lesson-map-grab-blank]')).toHaveLength(1);
    expect(document.activeElement).toBe($('[data-lesson-map-grab-blank="quiz"]'));
    expect($('[data-lesson-map-grab-run]').disabled).toBe(true);
    press('[data-lesson-map-change-tool]');
    press('[data-lesson-map-grab-tool="glossary"]');
    expect(document.activeElement).toBe($('#lesson-map-grab-input'));
    expect(handleGenerate).not.toHaveBeenCalled();
  });

  it.each([
    ['ui-tool-wordsounds', 'glossary'],
    ['quiz', 'quiz']
  ])('carries a short paste to an editable field after using %s', (previous, expected) => {
    const inputText = 'Water cycle intro';
    open({ inputText });
    press('[data-lesson-map-branch="grab"]');
    press('[data-lesson-map-grab-tool="' + previous + '"]');
    press('[data-lesson-map-branch="lesson"]');
    press('[data-lesson-map-source="paste"]');
    press('[data-lesson-map-short-paste-hint] button');
    expect(document.activeElement).toBe($('#lesson-map-grab-input'));
    expect(document.activeElement.value).toBe(inputText);
    expect($('[data-lesson-map-grab-tool="' + expected + '"]').getAttribute('aria-pressed')).toBe('true');
  });

  it('reveals the whole picker only when the lesson scrolls with the page', () => {
    host = document.createElement('div');
    host.id = 'allo-resource';
    document.body.append(host);
    root = createRoot(host);
    act(() => root.render(React.createElement(window.AlloModules.LessonMapRail, {
      history: HISTORY, activeResourceId: 'r1', aiTextAvailable: false
    })));
    const trigger = $('[data-lesson-map-rail-picker]');
    const prior = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView');
    const revealed = [];
    try {
      Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value(options) {
        if (this.matches('[role="menu"]')) revealed.push([this, options.block]);
      } });
      host.style.overflowY = 'auto';
      trigger.focus();
      key('ArrowDown');
      expect(revealed).toHaveLength(0);
      key('Escape');
      host.style.overflowY = 'visible';
      key('ArrowDown');
      expect(revealed).toEqual([[host.querySelector('[role="menu"]'), 'nearest']]);
      key('Escape');
      expect(document.activeElement).toBe(trigger);
    } finally {
      if (prior) Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', prior);
      else delete HTMLElement.prototype.scrollIntoView;
    }
  });

  it('opens the resource picker by keyboard, navigates enabled items, and returns focus on Escape', () => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    const onOpenResource = vi.fn();
    act(() => root.render(React.createElement(window.AlloModules.LessonMapRail, {
      history: HISTORY, activeResourceId: 'r1', aiTextAvailable: false, onOpenResource
    })));
    const trigger = $('[data-lesson-map-rail-picker]');
    trigger.focus();
    key('ArrowDown');
    const items = $$('[data-lesson-map-rail-switcher-menu] [role="menuitem"]');
    expect(items.length).toBe(2);
    expect(document.activeElement).toBe(items[0]);
    key('ArrowUp');
    expect(document.activeElement).toBe(items[1]);
    key('Home');
    expect(document.activeElement).toBe(items[0]);
    key('Escape');
    expect(document.activeElement).toBe(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    const more = $('[data-lesson-map-rail-more]');
    more.focus();
    key('ArrowDown');
    const choices = $$('[data-lesson-map-rail-more-menu] [role="menuitem"]:not(:disabled)');
    expect(choices.length).toBeGreaterThan(0);
    key('End');
    expect(document.activeElement).toBe(choices.at(-1));
    const refocus = vi.spyOn(more, 'focus');
    key('Escape');
    expect(document.activeElement).toBe(more);
    expect(more.getAttribute('aria-expanded')).toBe('false');
    expect(refocus.mock.calls.at(-1)?.[0]?.preventScroll).not.toBe(true);
    refocus.mockRestore();
    expect(onOpenResource).not.toHaveBeenCalled();
  });

  it.each([
    ['source', 'original', false],
    ['r1', 'adapted', false],
    ['source', 'drawer', true],
  ])('returns from %s to the visible %s button', (id, expected, drawerOpen) => {
    host = document.createElement('div');
    host.id = 'allo-resource';
    document.body.append(host);
    const map = document.createElement('div');
    map.setAttribute('data-lesson-map', 'true');
    const visible = () => [{}]; // jsdom has no layout.
    map.getClientRects = visible;
    const controls = {};
    for (const [name, attr, value] of [
      ['original', 'read-original', 'true'],
      ['adapted', 'shelf-open', 'simplified'],
      ['drawer', 'drawer-open', 'source'],
    ]) {
      const button = document.createElement('button');
      button.setAttribute('data-lesson-map-' + attr, value);
      if (name !== 'drawer' || drawerOpen) button.getClientRects = visible;
      controls[name] = button;
      map.append(button);
    }
    const mount = document.createElement('div');
    host.append(map, mount);
    root = createRoot(mount);
    const source = { id: 'source', type: 'simplified', title: 'Plants', instructionalText: { form: 'same-text-supported' } };
    act(() => root.render(React.createElement(window.AlloModules.LessonMapRail, {
      history: [source, ...HISTORY], activeResourceId: id, onBackToMap: () => root.render(null)
    })));
    const frames = [];
    vi.stubGlobal('requestAnimationFrame', cb => frames.push(cb));
    try {
      $('[data-lesson-map-back]').focus();
      press('[data-lesson-map-back]');
      act(() => frames.forEach(cb => cb()));
      expect(document.activeElement).toBe(controls[expected]);
    } finally { vi.unstubAllGlobals(); }
  });

  it('reserves space for the sticky bar and only resets scroll when the resource changes', () => {
    host = document.createElement('div');
    host.id = 'allo-resource';
    host.style.scrollPaddingBlockStart = '5px';
    host.scrollTop = 92;
    document.body.append(host);
    root = createRoot(host);
    const renderRail = activeResourceId => act(() => root.render(React.createElement(window.AlloModules.LessonMapRail, {
      history: HISTORY, activeResourceId, aiTextAvailable: false
    })));
    renderRail('r1');
    expect(host.scrollTop).toBe(0);
    const bar = $('[data-lesson-map-rail]');
    bar.style.position = 'sticky';
    bar.getBoundingClientRect = () => ({ bottom: 128 });
    host.getBoundingClientRect = () => ({ top: 40 });
    window.dispatchEvent(new Event('resize'));
    expect(parseFloat(host.style.scrollPaddingBlockStart)).toBeGreaterThanOrEqual(88);
    host.scrollTop = 312;
    renderRail('r1');
    expect(host.scrollTop).toBe(312);
    bar.style.position = 'relative';
    window.dispatchEvent(new Event('resize'));
    expect(host.style.scrollPaddingBlockStart).toBe('5px');
    renderRail('r2');
    expect(host.scrollTop).toBe(0);
    bar.style.position = 'sticky';
    window.dispatchEvent(new Event('resize'));
    act(() => root.render(null));
    expect(host.style.scrollPaddingBlockStart).toBe('5px');
  });

  it('keeps the current control visible across width changes only', () => {
    let notify;
    const disconnect = vi.fn();
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback) { this.callback = callback; }
      observe(el) { if (el === host) notify = this.callback; }
      disconnect() { disconnect(); }
    });
    try {
      open({ inputText: SOURCE, history: HISTORY }, true);
      let width = 1000;
      host.getBoundingClientRect = () => ({ top: 80, bottom: 720, width });
      const button = $('[data-lesson-map-to-activities]');
      button.focus();
      button.scrollIntoView = vi.fn();
      button.getBoundingClientRect = () => ({ top: 240, bottom: 284, height: 44 });
      notify();
      width = 390;
      notify();
      expect(button.scrollIntoView).not.toHaveBeenCalled();
      button.getBoundingClientRect = () => ({ top: 1020, bottom: 1064, height: 44 });
      notify();
      expect(button.scrollIntoView).not.toHaveBeenCalled();
      width = 320;
      notify();
      expect(button.scrollIntoView).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ block: 'nearest' }));
      expect(document.activeElement).toBe(button);
      act(() => root.unmount());
      root = null;
      expect(disconnect).toHaveBeenCalled();
    } finally { vi.unstubAllGlobals(); }
  });

  it('moves focus into each requested step and marks the current destination', () => {
    open({ inputText: SOURCE, history: HISTORY });
    for (const n of [2, 3, 4, 1]) {
      const stepper = '.lm-steps button:nth-of-type(' + n + ')';
      press(n === 3 ? '[data-lesson-map-to-activities]' : stepper);
      expect(document.activeElement).toBe($('[data-lesson-map-step="' + n + '"] h3'));
      expect($(stepper).getAttribute('aria-current')).toBe('step');
      expect($$('.lm-steps [aria-current]')).toHaveLength(1);
    }
    expect($('[data-lesson-map-edit-source]')).not.toBeNull();
    expect($('[data-lesson-map-paste-textarea]')).toBeNull();
    act(() => $('[data-lesson-map-to-activities]').focus());
    expect($('.lm-steps [aria-current]')).toBe($('.lm-steps button:nth-of-type(2)'));
    expect(document.activeElement).toBe($('[data-lesson-map-to-activities]'));
  });

  it('follows the section in view without stealing focus and lets a short pane scroll the steps away', () => {
    open({ inputText: SOURCE, history: HISTORY }, true);
    const path = $('.lm-step-bar');
    const flow = $('#lesson-map-steps');
    let height = 560;
    host.style.overflowY = 'auto';
    Object.defineProperty(host, 'clientHeight', { get: () => height });
    Object.defineProperty(path, 'offsetHeight', { value: 56 });
    host.getBoundingClientRect = () => ({ top: 40, bottom: 40 + height });
    const sections = $$('[data-lesson-map-step]');
    sections.forEach((section, i) => {
      section.getBoundingClientRect = () => {
        const top = 108 + i * 600 - host.scrollTop;
        return { top, height: 560, bottom: top + 560 };
      };
    });
    const frames = [];
    vi.stubGlobal('requestAnimationFrame', callback => frames.push(callback));
    const scroll = offset => act(() => {
      host.scrollTop = offset;
      host.dispatchEvent(new Event('scroll'));
      frames.splice(0).forEach(fn => fn());
    });
    try {
      act(() => window.dispatchEvent(new Event('resize')));
      expect(flow.hasAttribute('data-lm-pinned')).toBe(true);
      const edit = $('[data-lesson-map-edit-source]');
      act(() => edit.focus());
      for (const n of [2, 3, 4, 1]) {
        scroll((n - 1) * 600);
        expect($('.lm-steps [aria-current]')).toBe($('.lm-steps button:nth-of-type(' + n + ')'));
        expect(document.activeElement).toBe(edit);
      }
      const tune = $('[data-lesson-map-step="2"] h3');
      tune.getBoundingClientRect = () => ({ top: 728 - host.scrollTop, bottom: 756 - host.scrollTop, height: 28 });
      act(() => tune.focus());
      scroll(300);
      expect($('.lm-steps [aria-current]')).toBe($('.lm-steps button:nth-of-type(2)'));
      scroll(1200);
      expect($('.lm-steps [aria-current]')).toBe($('.lm-steps button:nth-of-type(3)'));
      expect(document.activeElement).toBe(tune);
      height = 240;
      act(() => window.dispatchEvent(new Event('resize')));
      expect(flow.hasAttribute('data-lm-pinned')).toBe(false);
      height = 560;
      host.style.overflowY = 'visible';
      act(() => window.dispatchEvent(new Event('resize')));
      expect(flow.hasAttribute('data-lm-pinned')).toBe(false);
      press('[data-lesson-map-branch="grab"]');
      act(() => host.dispatchEvent(new Event('scroll')));
      expect(frames).toHaveLength(0);
    } finally { vi.unstubAllGlobals(); }
  });

  it('lets quick tools with saved work reach delivery without a source passage', () => {
    open({ inputText: '', history: HISTORY });
    expect($('[data-lesson-map-step="2"]')).toBeNull();
    expect($('[data-lesson-map-step="3"]')).toBeNull();
    press('.lm-steps button:nth-of-type(4)');
    expect(document.activeElement).toBe($('[data-lesson-map-step="4"] h3'));
    expect($('.lm-steps [aria-current]')).toBe($('.lm-steps button:nth-of-type(4)'));
  });

  it('places search ahead of the cards, respects composition and never builds on Enter', () => {
    const handleGenerate = vi.fn();
    open({ inputText: SOURCE, handleGenerate });
    expect($(find).compareDocumentPosition($('[data-lesson-map-box]')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    press(find);
    expect(document.activeElement).toBe($(filter));
    type(filter, 'cornell');
    key('Enter', { isComposing: true });
    key('Enter', { ctrlKey: true });
    expect(document.activeElement).toBe($(filter));
    key('Enter');
    expect(document.activeElement).toBe($('[data-lesson-map-box="note-taking"] h4'));
    expect(handleGenerate).not.toHaveBeenCalled();
    type(filter, 'no results zzz');
    key('Enter');
    expect(document.activeElement).toBe($(filter));
    key('Escape');
    expect($(filter).value).toBe('');
    key('Escape');
    expect(document.activeElement).toBe($(find));
    expect($(filter)).toBeNull();
    press('[data-lesson-map-reset-activity-filter]');
    expect(document.activeElement).toBe($(find));
    expect($$('[data-lesson-map-box]')).toHaveLength(6);
  });

  it('shows the same recommended count as the cards when an extra tool is pinned', () => {
    open({ inputText: SOURCE, history: [...HISTORY, { id: 'extra', type: 'timeline', title: 'Plant cycle' }] });
    const count = $$('[data-lesson-map-box]').length;
    expect(count).toBe(7);
    press(find);
    expect(text($('[data-lesson-map-purpose-filter="essentials"]'))).toContain('(' + count + ')');
    press('[data-lesson-map-purpose-filter="essentials"]');
    expect($$('[data-lesson-map-box]')).toHaveLength(count);
    press('[data-lesson-map-more-activities-close]');
    expect(document.activeElement).toBe($(find));
  });

  it('filters individual versions by name, grade or language without losing their original identities', () => {
    const onClearBuiltResources = vi.fn(), onDeleteBuiltResource = vi.fn(), handleRestoreView = vi.fn();
    const history = [...HISTORY, { ...HISTORY[0], id: 'r3', title: 'Étude des feuilles', config: { grade: '6th Grade', language: 'French' } }];
    open({ history, inputText: SOURCE, onClearBuiltResources, onDeleteBuiltResource, handleRestoreView });
    press(browse);
    expect(document.activeElement).toBe($('#lesson-map-history-title'));
    expect($$('[data-lesson-map-drawer-item]')).toHaveLength(3);
    type(historyField, 'french etude 6th');
    expect($$('[data-lesson-map-drawer-item]')).toHaveLength(1);
    expect($('[data-lesson-map-clear-built]')).toBeNull();
    expect($('[data-lesson-map-drawer-open="r3"]').getAttribute('aria-label')).toContain('Étude des feuilles');
    key('Enter');
    expect(document.activeElement).toBe($('[data-lesson-map-drawer-open="r3"]'));
    expect(handleRestoreView).not.toHaveBeenCalled();
    key('Escape');
    expect($(historyField).value).toBe('');
    type(historyField, 'glossary');
    expect($$('[data-lesson-map-drawer-item]')).toHaveLength(1);
    press('[data-lesson-map-drawer-open="r2"]');
    expect(handleRestoreView).toHaveBeenCalledWith(history[1]);
    expect(onDeleteBuiltResource).not.toHaveBeenCalled();
    expect(onClearBuiltResources).not.toHaveBeenCalled();
  });

  it('closes narrow-screen lesson actions from either the toggle or one of its controls', () => {
    open({ history: HISTORY, inputText: SOURCE, onStartWalkthrough: vi.fn() });
    const toggle = '[data-lesson-map-shelf-options]';
    const button = $(toggle);
    // jsdom does not apply viewport media queries.
    button.style.display = 'block';
    for (const focusTarget of [button, $('#lesson-map-shelf-options button')]) {
      press(toggle);
      focusTarget.focus();
      key('Escape', { isComposing: true });
      expect(button.getAttribute('aria-expanded')).toBe('true');
      key('Escape');
      expect(button.getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(button);
    }
  });

  it('clears a missed search, cancels bulk removal safely and returns focus to the opener', () => {
    const onClearBuiltResources = vi.fn();
    open({ history: HISTORY, inputText: SOURCE, onClearBuiltResources });
    press(browse);
    type(historyField, 'not present');
    expect($$('[data-lesson-map-drawer-item]')).toHaveLength(0);
    expect(text($('#lesson-map-built-drawer [role="status"]'))).toContain('No matches');
    key('Escape', { isComposing: true });
    expect($(historyField).value).toBe('not present');
    press('[data-lesson-map-history-clear]');
    expect(document.activeElement).toBe($(historyField));
    expect($$('[data-lesson-map-drawer-item]')).toHaveLength(HISTORY.length);
    press('[data-lesson-map-clear-built]');
    expect(document.activeElement).toBe($('[data-lesson-map-clear-built-cancel]'));
    key('Escape');
    expect(document.activeElement).toBe($('[data-lesson-map-clear-built]'));
    expect(onClearBuiltResources).not.toHaveBeenCalled();
    key('Escape');
    expect($(historyField)).toBeNull();
    expect(document.activeElement).toBe($(browse));
  });
});

describe('starting and changing a task', () => {
  it.each([
    ['lesson', '[data-lesson-map-step="1"] h3'],
    ['grab', '[data-lesson-map-grab] h3'],
    ['packets', '[data-lesson-map-packets] h3'],
  ])('moves focus into %s and back to the selected choice', (branch, heading) => {
    open();
    const choice = '[data-lesson-map-branch="' + branch + '"]';
    press(choice);
    expect(document.activeElement).toBe($(heading));
    press('[data-lesson-map-return]');
    expect(document.activeElement).toBe($(choice));
  });

  it('opens the Library from either end, returns focus on Escape and runs the selected action', () => {
    const onOpenReadingLibrary = vi.fn();
    const onOpenCommunityCatalog = vi.fn();
    open({ onOpenReadingLibrary, onOpenCommunityCatalog });
    press('[data-lesson-map-branch="lesson"]');
    const trigger = '[data-lesson-map-step1-library]';
    const key = value => act(() => {
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true }));
    });
    press(trigger);
    expect(document.activeElement).toBe($('[data-lesson-map-step1-catalog]'));
    key('ArrowDown');
    expect(document.activeElement).toBe($('[data-lesson-map-step1-reading-library]'));
    key('ArrowDown');
    expect(document.activeElement).toBe($('[data-lesson-map-step1-catalog]'));
    key('Escape');
    expect(document.activeElement).toBe($(trigger));
    expect($('[data-lesson-map-step1-library-menu]')).toBeNull();
    key('ArrowUp');
    expect(document.activeElement).toBe($('[data-lesson-map-step1-reading-library]'));
    press('[data-lesson-map-step1-reading-library]');
    expect(onOpenReadingLibrary).toHaveBeenCalledOnce();
    expect(onOpenCommunityCatalog).not.toHaveBeenCalled();
    expect($(trigger).getAttribute('aria-expanded')).toBe('false');
    key('ArrowDown');
    act(() => $('[data-lesson-map-source="paste"]').focus());
    expect($('[data-lesson-map-step1-library-menu]')).toBeNull();
    expect(document.activeElement).toBe($('[data-lesson-map-source="paste"]'));
  });

  it('opens a single available Library directly', () => {
    const onOpenReadingLibrary = vi.fn();
    open({ onOpenReadingLibrary });
    press('[data-lesson-map-branch="lesson"]');
    press('[data-lesson-map-step1-library]');
    expect(onOpenReadingLibrary).toHaveBeenCalledOnce();
    expect($('[data-lesson-map-step1-library]').hasAttribute('aria-haspopup')).toBe(false);
    expect($('[data-lesson-map-step1-library-menu]')).toBeNull();
  });

  it('restores a lesson without taking focus, then focuses the requested input', () => {
    const previousFocus = document.activeElement;
    open({ inputText: SOURCE });
    expect(document.activeElement).toBe(previousFocus);
    press('[data-lesson-map-branch="grab"]');
    press('[data-lesson-map-grab-tool="glossary"]');
    expect(document.activeElement).toBe($('#lesson-map-grab-input'));
    press('[data-lesson-map-change-tool]');
    expect(document.activeElement).toBe($('[data-lesson-map-grab] h3'));
    expect(text(document.activeElement)).toBe('Use one tool');
  });

  it('keeps the editor visible when pasted text is long enough to start a lesson', () => {
    let setSource;
    function WithSource() {
      const [inputText, setInputText] = React.useState('');
      setSource = setInputText;
      return React.createElement(LM, { inputText, setInputText, aiTextAvailable: true });
    }
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    act(() => { root.render(React.createElement(WithSource)); });
    press('[data-lesson-map-branch="lesson"]');
    press('[data-lesson-map-source="url"]');
    expect(document.activeElement).toBe($('[data-lesson-map-url-input]'));
    press('[data-lesson-map-source="paste"]');
    const field = $('[data-lesson-map-paste-textarea]');
    expect(document.activeElement).toBe(field);
    act(() => { setSource(SOURCE); });
    expect($('[data-lesson-map-start]').getAttribute('data-lesson-map-start')).toBe('full');
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe(SOURCE);
    press('[data-lesson-map-use-material]');
    expect(document.activeElement).toBe($('[data-lesson-map-step="2"] h3'));
    expect($('.lm-steps [aria-current]')).toBe($('.lm-steps button:nth-of-type(2)'));
    expect($('[data-lesson-map-start]').getAttribute('data-lesson-map-start')).toBe('compact');
  });

  it('keeps composing text in search, then opens the selected tool on Enter', () => {
    open();
    const search = $('[data-lesson-map-tool-finder-input]');
    const key = (value, isComposing = false) => act(() => {
      search.dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true, isComposing }));
    });
    act(() => {
      search.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(search, 'quiz');
      search.dispatchEvent(new Event('input', { bubbles: true }));
    });
    key('Enter', true);
    expect(search.value).toBe('quiz');
    expect(document.activeElement).toBe(search);
    key('ArrowDown');
    expect(search.getAttribute('aria-activedescendant')).toBe('lm-finder-opt-1');
    key('ArrowUp');
    key('Enter');
    expect(document.activeElement).toBe($('#lesson-map-grab-input'));
    expect(search.value).toBe('');
  });

  it('reveals the selected activity even after filtering the lesson to zero matches', () => {
    open({ inputText: SOURCE });
    const type = (field, value) => act(() => {
      field.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field, value);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    press('[data-lesson-map-more-activities-toggle]');
    type($('[data-lesson-map-activity-search]'), 'no matches xyz');
    expect($('[data-lesson-map-box="glossary"]')).toBeNull();
    type($('[data-lesson-map-tool-finder-input]'), 'glossary');
    press('[data-lesson-map-finder-pick="box:glossary"]');
    expect(document.activeElement).toBe($('[data-lesson-map-box="glossary"] h4'));
    expect($('[data-lesson-map-activity-search]').value).toBe('');
  });

  it.each([
    [{ isParentMode: true }, 'Read together', 'Print an activity'],
    [{ isIndependentMode: true }, 'Study a topic', 'Work offline'],
  ])('uses task names for %o in both layouts', (props, lesson, offline) => {
    open({ ...props, inputText: SOURCE });
    for (const state of ['compact', 'full']) {
      if (state === 'full') press('[data-lesson-map-start-toggle]');
      expect(text($('[data-lesson-map-branch="lesson"]'))).toContain(lesson);
      expect(text($('[data-lesson-map-branch="grab"]'))).toContain('Practice a skill');
      expect(text($('[data-lesson-map-branch="packets"]'))).toContain(offline);
    }
  });

  it('counts an earlier version in lesson history without adding a third activity', () => {
    open({ inputText: SOURCE, history: [...HISTORY, { ...HISTORY[0], id: 'earlier' }] });
    expect(text($('[data-lesson-map-branch="lesson"]'))).toContain('2 activities ready');
    expect(text($('[data-lesson-map-built-shelf]'))).toContain('Lesson history (3)');
  });
});

describe('teacher shortcuts and the resource title', () => {
  const guide = () => ({
    firstVisit: true, quickStart: vi.fn(), dashboard: vi.fn(), inbox: vi.fn(), educator: vi.fn(), share: vi.fn(),
  });
  const toggle = '[data-lesson-guide-toggle]';
  const task = key => '[data-lesson-guide-task="' + key + '"]';
  const action = key => '[data-lesson-guide-action="' + key + '"]';
  const move = '[data-lesson-map-move]';
  const close = () => { act(() => root.unmount()); root = null; host.remove(); };
  const title = (id = 'r1', onOpenResource = vi.fn()) => {
    host = document.createElement('div');
    host.id = 'workspace-preview-pane';
    host.innerHTML = '<div data-lesson-map-bar="title"></div><div id="allo-resource"><input value="draft"></div>';
    document.body.append(host);
    const resourceRef = { current: $('#allo-resource') };
    root = createRoot($('[data-lesson-map-bar]'));
    const render = activeResourceId => act(() => root.render(React.createElement(window.AlloModules.LessonMapRail, {
      history: HISTORY, resourceRef, activeResourceId, onOpenResource, aiTextAvailable: false,
    })));
    render(id);
    return render;
  };

  it('starts with the material, single tool and no-AI lesson before the optional tasks', async () => {
    const onLoadFinishedExample = vi.fn(async () => ({ ok: false })), onExitToFullWorkspace = vi.fn(), callGemini = vi.fn();
    open({ teacherGuide: guide(), onLoadFinishedExample, onExitToFullWorkspace, aiTextAvailable: false, callGemini });
    const start = $('[data-lesson-map-start="teacher"]');
    expect([...start.querySelectorAll('button')].map(b => b.dataset.lessonMapBranch || 'example')).toEqual(['lesson', 'grab', 'example']);
    expect(text(start)).toContain('Create a lesson');
    expect(text(start)).toContain('See a finished lesson (no AI needed)');
    expect($('[data-lesson-guide-task]')).toBeNull();
    expect(text($(toggle))).toContain('More teaching tasks');
    expect($('[data-lesson-map-exit]').closest('details')).toBeNull();
    press('[data-lesson-map-exit]');
    expect(onExitToFullWorkspace).toHaveBeenCalledOnce();
    await act(async () => $('[data-lesson-map-finished-example]').click());
    expect(onLoadFinishedExample).toHaveBeenCalledOnce();
    expect(callGemini).not.toHaveBeenCalled();
    for (const branch of ['grab', 'packets', 'lesson']) {
      const choice = '[data-lesson-map-branch="' + branch + '"]';
      press(choice);
      const destination = branch === 'lesson' ? '[data-lesson-map-step="1"]' : '[data-lesson-map-' + branch + ']';
      expect(document.activeElement).toBe($(destination + ' h3'));
      press('[data-lesson-map-return]');
      expect(document.activeElement).toBe($(choice));
      expect($('[data-lesson-map-start="teacher"]')).toBeTruthy();
    }
  });

  it('opens a blank passage in one action without starting the keyboard or losing the other sources', () => {
    const teacherGuide = guide(), callGemini = vi.fn(), setInputText = vi.fn();
    open({ teacherGuide, callGemini, setInputText, onOpenReadingLibrary: vi.fn(), onOpenSavedLesson: vi.fn(), onLoadFinishedExample: vi.fn() });
    expect($('[data-lesson-map-paste-textarea]')).toBeNull();
    press('[data-lesson-map-branch="lesson"]');
    const field = $('[data-lesson-map-paste-textarea]');
    expect(document.activeElement).toBe($('[data-lesson-map-step="1"] h3'));
    expect(field.value).toBe('');
    expect(text($('#' + field.getAttribute('aria-describedby')))).toContain('5+');
    expect($('[data-lesson-map-use-material]').disabled).toBe(true);
    expect($$('[data-lesson-map-source]').map(b => b.dataset.lessonMapSource)).toEqual(['paste', 'upload', 'url', 'write_ai']);
    expect($('[data-lesson-map-source="paste"]').getAttribute('aria-pressed')).toBe('true');
    expect($$('[data-lesson-map-starter]')).toHaveLength(3);
    for (const option of ['step1-library', 'step1-open-saved', 'step1-wizard', 'finished-example-step1']) {
      expect($('[data-lesson-map-' + option + ']')).toBeTruthy();
    }
    press('[data-lesson-map-source="write_ai"]');
    expect(document.activeElement).toBe($('[data-lesson-map-write-ai] input'));
    press('[data-lesson-map-source="url"]');
    press('[data-lesson-map-return]');
    press('[data-lesson-map-branch="lesson"]');
    expect($('[data-lesson-map-source="url"]').getAttribute('aria-pressed')).toBe('true');
    expect($('[data-lesson-map-url-input]')).toBeTruthy();
    expect(setInputText).not.toHaveBeenCalled();
    expect(callGemini).not.toHaveBeenCalled();
  });

  it('keeps the paste shortcut, passage and both ways to read the original without AI', () => {
    const handleGenerate = vi.fn(), callGemini = vi.fn(), onReadOriginal = vi.fn();
    const teacherGuide = guide();
    function Teacher() {
      const [inputText, setInputText] = React.useState('');
      return React.createElement(LM, { teacherGuide, inputText, setInputText, onReadOriginal, handleGenerate, callGemini, aiTextAvailable: false });
    }
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    act(() => root.render(React.createElement(Teacher)));
    press('[data-lesson-map-branch="lesson"]');
    press('[data-lesson-map-source="paste"]');
    const field = $('[data-lesson-map-paste-textarea]');
    expect(document.activeElement).toBe(field);
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(field, SOURCE);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(document.activeElement).toBe(field);
    press('[data-lesson-map-use-material]');
    expect(document.activeElement).toBe($('[data-lesson-map-step="2"] h3'));
    expect(text(document.activeElement)).toBe('Class settings');
    expect(text($('.lm-steps button:nth-child(2)'))).toContain('Class settings');
    press('[data-lesson-map-to-activities]');
    expect(document.activeElement).toBe($('[data-lesson-map-step="3"] h3'));
    expect(onReadOriginal).not.toHaveBeenCalled();
    press('[data-lesson-map-step3-read-original]');
    expect(onReadOriginal).toHaveBeenCalledOnce();
    press('[data-lesson-map-card-read-original]');
    expect(onReadOriginal).toHaveBeenCalledTimes(2);
    press('[data-lesson-map-edit-source]');
    expect($('[data-lesson-map-paste-textarea]').value).toBe(SOURCE);
    expect(handleGenerate).not.toHaveBeenCalled();
    expect(callGemini).not.toHaveBeenCalled();
  });

  it.each([
    ['two words', [], '[data-lesson-map-paste-textarea]'],
    [SOURCE, [], '[data-lesson-map-step="3"] h3'],
    [SOURCE, HISTORY, '[data-lesson-map-shelf-open]'],
  ])('resumes a teacher draft or ready resource on request (#%#)', (inputText, history, destination) => {
    const setInputText = vi.fn(), onLoadFinishedExample = vi.fn(), handleGenerate = vi.fn();
    const before = document.activeElement;
    open({ teacherGuide: guide(), inputText, history, setInputText, onLoadFinishedExample, handleGenerate, autoLoadFinishedExample: true });
    expect(document.activeElement).toBe(before);
    expect($('[data-lesson-map-start="teacher"]')).toBeNull();
    expect($('[data-lesson-map-finished-example-step3]')).toBeNull();
    press('[data-lesson-map-resume]');
    expect(document.activeElement).toBe($(destination));
    expect(onLoadFinishedExample).not.toHaveBeenCalled();
    expect(setInputText).not.toHaveBeenCalled();
    expect(handleGenerate).not.toHaveBeenCalled();
  });

  it('keeps four non-duplicate teaching tasks behind the disclosure, exposes Setup wizard in Lesson options & Step 1, and returns focus on Back and Hide', () => {
    const teacherGuide = guide();
    const popup = vi.spyOn(window, 'open').mockReturnValue({ opener: null });
    try {
      open({ teacherGuide, resolvePacketsPageUrl: path => '/static/' + path });
      expect($(toggle).getAttribute('aria-expanded')).toBe('false');
      press(toggle);
      expect($$('[data-lesson-guide-task]').map(text)).toEqual([
        'Adapt materials', 'Assign practice', 'Review work', 'Plan next steps',
      ]);
      expect($(task('wizard'))).toBeNull();
      expect($(task('create'))).toBeNull();
      press('[data-lesson-map-open-wizard]');
      expect(teacherGuide.quickStart).toHaveBeenCalledOnce();
      press('[data-lesson-map-branch="lesson"]');
      expect(document.activeElement).toBe($('[data-lesson-map-step="1"] h3'));
      press('[data-lesson-map-step1-wizard]');
      expect(teacherGuide.quickStart).toHaveBeenCalledTimes(2);
      press(task('adapt'));
      press(action('find'));
      expect(document.activeElement).toBe($('[data-lesson-map-tool-finder] input'));
      press(task('assign'));
      press(action('share'));
      expect(teacherGuide.share).toHaveBeenCalledOnce();
      press(task('review'));
      press(action('results'));
      expect(popup).toHaveBeenCalledWith('/static/packets-results.html', '_blank');
      press(action('inbox'));
      press(action('dashboard'));
      expect(teacherGuide.inbox).toHaveBeenCalledOnce();
      expect(teacherGuide.dashboard).toHaveBeenCalledOnce();
      press(task('plan'));
      press(action('educator'));
      expect(teacherGuide.educator).toHaveBeenCalledOnce();
      press('[data-lesson-guide-back]');
      expect(document.activeElement).toBe($(task('plan')));
      press(toggle);
      expect($(toggle).getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe($(toggle));
    } finally { popup.mockRestore(); }
  });

  it('honors explicit show and hide across visits, keeps saved work and opens the actual delivery selector', () => {
    const teacherGuide = guide(), edit = vi.fn(), restore = vi.fn();
    const saved = { teacherGuide, inputText: SOURCE, history: HISTORY, setInputText: edit, handleRestoreView: restore };
    open(saved);
    expect($(toggle).getAttribute('aria-expanded')).toBe('false');
    press(toggle);
    close();
    open(saved);
    press(task('adapt'));
    press(action('tune'));
    expect(document.activeElement).toBe($('[data-lesson-map-step="2"] h3'));
    press(task('assign'));
    press(action('delivery'));
    expect($('[data-lesson-delivery] details').open).toBe(true);
    expect(document.activeElement).toBe($('[data-lesson-delivery] select'));
    expect(restore).not.toHaveBeenCalled();
    expect(edit).not.toHaveBeenCalled();
    expect($$('[data-lesson-map-shelf-open]').length).toBe(2);
    press(toggle);
    close();
    open({ teacherGuide });
    expect($('[data-lesson-guide-task]')).toBeNull();
    expect($(toggle).getAttribute('aria-expanded')).toBe('false');
  });

  it.each(['isParentMode', 'isIndependentMode', 'isSpecialistMode', 'student'])('excludes the %s role even with a saved guide', role => {
    localStorage.setItem('alloflow_lesson_map_teacher_guide', 'show');
    open({ teacherGuide: guide(), [role]: true, isTeacherMode: role !== 'student' });
    expect($(toggle)).toBeNull();
    expect($('[data-lesson-map-start="teacher"]')).toBeNull();
    expect($$('[data-lesson-map-start="full"] [data-lesson-map-branch]')).toHaveLength(3);
  });

  it('does not enroll existing teachers or change a Full Workspace choice', () => {
    localStorage.setItem('alloflow_teacher_workspace', 'full');
    open({ teacherGuide: { ...guide(), firstVisit: false } });
    expect($(toggle).getAttribute('aria-expanded')).toBe('false');
    expect(localStorage.getItem('alloflow_lesson_map_teacher_guide')).toBeNull();
    press(toggle);
    expect(localStorage.getItem('alloflow_teacher_workspace')).toBe('full');
  });

  it('keeps scroll, focus and unsaved input while moving, and restores both position and expansion separately', () => {
    const onOpen = vi.fn();
    localStorage.setItem('alloflow_lesson_map_teacher_guide', 'show');
    const render = title('r1', onOpen);
    const pane = $('#allo-resource'), input = $('input');
    input.value = 'unsaved image prompt';
    pane.scrollTop = 370;
    expect($('[data-lesson-map-rail-expand]')).toBeTruthy();
    press('[data-lesson-map-rail-expand]');
    press(move);
    expect(document.activeElement).toBe($(move));
    expect($('[data-lesson-map-side]')).toBeTruthy();
    expect(pane.scrollTop).toBe(370);
    expect(input.value).toBe('unsaved image prompt');
    render('r2');
    expect(pane.scrollTop).toBe(0);
    close();
    title('r2', onOpen);
    expect($('[data-lesson-map-side]')).toBeTruthy();
    press(move);
    expect(document.activeElement).toBe($(move));
    expect($('[data-lesson-map-rail-collapse]')).toBeTruthy();
    press('[data-lesson-map-rail-prev]');
    expect(onOpen).toHaveBeenCalledWith(HISTORY[0]);
    expect(localStorage.getItem('alloflow_lesson_map_teacher_guide')).toBe('show');
    close();
    title();
    expect($('[data-lesson-map-side]')).toBeNull();
  });

  it.each(['ltr', 'rtl'])('accepts a pointer drag only at the correct %s edge or title, and supports cancellation', direction => {
    title();
    host.style.direction = direction;
    const edge = direction === 'rtl' ? 780 : 20;
    host.getBoundingClientRect = () => ({ left: 0, right: 800, top: 0, bottom: 600, width: 800 });
    $('[data-lesson-map-bar]').getBoundingClientRect = () => ({ left: 0, right: 800, top: 0, bottom: 70, width: 800 });
    const pointer = (type, clientX, clientY) => {
      const target = $(move);
      target.setPointerCapture = vi.fn();
      const event = new MouseEvent(type, { bubbles: true, clientX, clientY, detail: 1 });
      Object.defineProperty(event, 'pointerId', { value: 4 });
      act(() => target.dispatchEvent(event));
    };
    for (const cancel of ['pointercancel', 'lostpointercapture', 'Escape', 'miss']) {
      pointer('pointerdown', 400, 20);
      pointer('pointermove', edge, 160);
      expect(host.hasAttribute('data-map-drop-ready')).toBe(true);
      if (cancel === 'Escape') act(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
      else if (cancel !== 'miss') pointer(cancel, edge, 160);
      pointer('pointerup', 800 - edge, 150);
      pointer('click', 800 - edge, 150);
      expect(host.hasAttribute('data-map-drop')).toBe(false);
      expect($('[data-lesson-map-side]')).toBeNull();
    }
    pointer('pointerdown', 400, 20);
    pointer('pointermove', edge, 160);
    pointer('pointerup', edge, 160);
    expect($('[data-lesson-map-side]')).toBeTruthy();
    pointer('pointerdown', edge, 160);
    pointer('pointermove', 350, 30);
    pointer('pointerup', 350, 30);
    expect($('[data-lesson-map-side]')).toBeNull();
    expect(document.activeElement).toBe($(move));
  });

  it('keeps the position and guide for the tab when storage rejects writing', () => {
    const blocked = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    try {
      open({ teacherGuide: guide() });
      press(toggle);
      close();
      open({ teacherGuide: guide() });
      expect($(toggle).getAttribute('aria-expanded')).toBe('true');
      press(toggle);
      close();
      open({ teacherGuide: guide() });
      expect($(toggle).getAttribute('aria-expanded')).toBe('false');
      close();
      title();
      press(move);
      close();
      title();
      expect($('[data-lesson-map-side]')).toBeTruthy();
    } finally {
      blocked.mockRestore();
      if ($(move)) press(move);
      close();
      open({ teacherGuide: guide() });
      press(toggle);
    }
  });
});

describe('the start area folds once a connected lesson has its material', () => {
  it('with nothing loaded the full cards, the intro and the AlloBot label are on show, and there is nothing to fold', () => {
    open();
    expect($('[data-lesson-map-start]').getAttribute('data-lesson-map-start')).toBe('full');
    expect($('[data-lesson-map-start-toggle]')).toBeNull();
    expect(text(host)).toContain(INTRO);
    expect(text($('[data-lesson-map-branch="lesson"]'))).toContain(CARD_LINE);
    expect($('label[for="lesson-map-bot-input"]').className).not.toContain('sr-only');
    expect($('[data-lesson-map-bot-prompts]').hasAttribute('data-lesson-map-one-row')).toBe(false);
  });

  it('with a passage loaded it is one row of small buttons, and every control is still there', () => {
    open({ inputText: SOURCE, sourceTopic: 'Photosynthesis' });
    const start = $('[data-lesson-map-start]');
    expect(start.getAttribute('data-lesson-map-start')).toBe('compact');
    expect(start.getAttribute('role')).toBe('group');
    // The three paths, by their simplified names, with the active one marked.
    const paths = $$('[data-lesson-map-start] > [data-lesson-map-branch]');
    expect(paths.map((button) => [button.getAttribute('data-lesson-map-branch'), button.getAttribute('aria-pressed'), button.getAttribute('title')])).toEqual([
      ['lesson', 'true', 'Create a lesson'], ['grab', 'false', 'Use one tool'], ['packets', 'false', 'Offline packets'],
    ]);
    for (const path of paths) expect(path.querySelector('svg[aria-hidden="true"] path')).not.toBeNull();
    expect(text(paths[0])).toBe('Create a lesson Material loaded');
    expect(text(paths[1])).toBe('Use one tool');
    expect(text(paths[2])).toBe('Offline packets');
    expect(text(host)).not.toContain(INTRO);
    expect(text(host)).not.toContain(CARD_LINE);
    // AlloBot keeps its field and its button. The long label is kept for a screen reader; the prompts take one row.
    const label = $('label[for="lesson-map-bot-input"]');
    expect(label.className).toBe('sr-only');
    expect(text(label)).toContain(BOT_LABEL);
    expect($('#lesson-map-bot-input')).not.toBeNull();
    expect($('[data-lesson-map-bot-submit]')).not.toBeNull();
    expect($('[data-lesson-map-bot-prompts]').getAttribute('data-lesson-map-one-row')).toBe('true');
    expect($$('[data-lesson-map-bot-prompt-chip]').length).toBeGreaterThanOrEqual(2);
    // The steps follow.
    expect($$('h3').map(text).filter((title) => /^Step \d/.test(title)).length).toBeGreaterThanOrEqual(3);
  });

  it('the count of built resources shows on the folded path button', () => {
    open({ inputText: SOURCE, history: HISTORY });
    expect(text($('[data-lesson-map-start] > [data-lesson-map-branch="lesson"]'))).toBe('Create a lesson 2 activities ready');
  });

  it('"Show start options" opens the full cards, and "Hide start options" folds them again', () => {
    open({ inputText: SOURCE });
    const toggle = () => $('[data-lesson-map-start-toggle]');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(text(toggle())).toBe('Show start options ▾');
    press('[data-lesson-map-start-toggle]');
    expect($('[data-lesson-map-start]').getAttribute('data-lesson-map-start')).toBe('full');
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(text(toggle())).toBe('Hide start options ▴');
    expect(text(host)).toContain(INTRO);
    expect(text($('[data-lesson-map-branch="lesson"]'))).toContain(CARD_LINE);
    expect($('label[for="lesson-map-bot-input"]').className).not.toContain('sr-only');
    expect($('[data-lesson-map-bot-prompts]').hasAttribute('data-lesson-map-one-row')).toBe(false);
    press('[data-lesson-map-start-toggle]');
    expect($('[data-lesson-map-start]').getAttribute('data-lesson-map-start')).toBe('compact');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
  });

  it('a folded path button still changes path, and the other paths are not folded', () => {
    open({ inputText: SOURCE });
    press('[data-lesson-map-start] > [data-lesson-map-branch="grab"]');
    expect($('[data-lesson-map-start]').getAttribute('data-lesson-map-start')).toBe('full');
    expect($('[data-lesson-map-branch="grab"]').getAttribute('aria-pressed')).toBe('true');
    expect($('[data-lesson-map-start-toggle]')).toBeNull();
    press('[data-lesson-map-branch="lesson"]');
    expect($('[data-lesson-map-start]').getAttribute('data-lesson-map-start')).toBe('compact');
  });
});

describe('sizes', () => {
  it('nothing in the map is set under 12px, and a folded prompt row scrolls sideways', () => {
    open({ inputText: SOURCE });
    const css = document.getElementById('allo-lesson-map-css').textContent;
    expect(css).toContain('[data-lesson-map="true"] .text-\\[9px\\],[data-lesson-map="true"] .text-\\[10px\\],[data-lesson-map="true"] .text-\\[11px\\],[data-lesson-map-rail="true"] .text-\\[9px\\],[data-lesson-map-rail="true"] .text-\\[10px\\],[data-lesson-map-rail="true"] .text-\\[11px\\]{font-size:0.75rem;line-height:1rem}');
    expect(css).toContain('[data-lesson-map="true"] [data-lesson-map-one-row="true"]{flex-wrap:nowrap;overflow-x:auto;padding-bottom:2px}');
    // The rule is scoped to the map, which is the root of what is drawn.
    expect($('[data-lesson-map="true"]')).not.toBeNull();
    // No size under 12px is written into the styles the map adds.
    expect(css).not.toMatch(/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/);
  });

  // 2026-12-13: the 44px touch-target pass made these chips min-h-11; this test still asked for the earlier 36px.
  it('the quick level and language chips are 44px tall', () => {
    open({ inputText: SOURCE });
    const chips = [...$$('[data-lesson-map-grade-chip]'), ...$$('[data-lesson-map-lang-chip]')];
    expect(chips.length).toBeGreaterThanOrEqual(5);
    for (const chip of chips) {
      expect(chip.className, chip.textContent).toContain('min-h-11');
      expect(chip.className, chip.textContent).not.toMatch(/min-h-(?:7|9)\b/);
    }
    // Nothing in the source is left at the old 28px height (the AlloBot length presets were the last).
    const source = readFileSync('view_lesson_map_source.jsx', 'utf8');
    const small = source.split('\n').filter((line) => /\bmin-h-7\b/.test(line));
    expect(small).toHaveLength(0);
  });
});

describe('on a phone, buttons wrap under their text instead of sitting on it', () => {
  it('the header, the Built bar and the "words ready" strip give their text block a floor of 200px', () => {
    open({ inputText: SOURCE, sourceTopic: 'Photosynthesis', history: HISTORY });
    const floor = (node) => node.className.split(/\s+/).includes('min-w-[200px]') && node.className.split(/\s+/).includes('flex-1') && !node.className.split(/\s+/).includes('min-w-0');
    // The header: the block that holds the title, beside View latest / Open Full Workspace.
    const titleBlock = $('h2').parentElement.parentElement;
    expect(floor(titleBlock)).toBe(true);
    expect(titleBlock.nextElementSibling.querySelector('[data-lesson-map-view-latest]')).not.toBeNull();
    // The Built bar: the chips, beside Preview & manage / Print / Share.
    const chips = $('[data-lesson-map-built-shelf] [data-lesson-map-shelf-open]').parentElement;
    expect(floor(chips)).toBe(true);
    // Step 1: the summary, beside Preview text / Start new.
    const summary = $('.lm-ready-banner').firstElementChild;
    expect(text(summary)).toContain('words ready');
    expect(floor(summary)).toBe(true);
    // The level pill in that summary stays on one line.
    expect(readFileSync('view_lesson_map_source.jsx', 'utf8')).toMatch(/data-lesson-map-reading-level[\s\S]{0,260}className="lm-pill ms-2 whitespace-nowrap /);
  });
});
