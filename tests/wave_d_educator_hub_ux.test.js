// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve('desktop/web-app/node_modules');
const React = require(resolve(modulesDir, 'react'));
const { act } = React;
const { createRoot } = require(resolve(modulesDir, 'react-dom/client'));
let axe;
try { axe = require(resolve(modulesDir, 'axe-core')); } catch (_) { axe = require('axe-core'); }

let Hub;
let host;
let root;

const find = (selector) => host.querySelector(selector);
const all = (selector) => Array.from(host.querySelectorAll(selector));
const click = (selector) => act(() => {
  const el = find(selector);
  expect(el, selector).toBeTruthy();
  expect(el.closest('[hidden]'), `${selector} should be visible`).toBeNull();
  el.click();
});
const write = (selector, value) => act(() => {
  const input = find(selector);
  expect(input, selector).toBeTruthy();
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set;
  setter.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
});
const keydown = (selector, key, extra = {}) => act(() => {
  const el = find(selector);
  expect(el, selector).toBeTruthy();
  el.focus();
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra }));
});

function mount(overrides = {}) {
  const props = {
    showEducatorHub: true,
    isTeacherMode: true,
    setShowEducatorHub: vi.fn(),
    startLessonFlow: vi.fn(),
    openTeacherDashboard: vi.fn(),
    openTeachingWorkspace: vi.fn(),
    openDirectionsComposer: vi.fn(),
    openTextAdaptation: vi.fn(),
    openSubmissionInbox: vi.fn(),
    openCommunicationsStudio: vi.fn(),
    openFamilyConversation: vi.fn(),
    setBridgeSendOpen: vi.fn(),
    openWhiteboard: vi.fn(),
    setShowClassAnalytics: vi.fn(),
    t: () => '',
    ...overrides,
  };
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  const render = (next) => act(() => root.render(React.createElement(Hub, { ...props, ...next })));
  render({});
  return { props, render };
}

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = globalThis.React = React;
  loadAlloModule('view_educator_hub_modal_module.js');
  Hub = window.AlloModules.EducatorHubModal.EducatorHubModal;
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    host.remove();
    root = null;
  }
  window.__alloFocusTrapStack = [];
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
});

describe('Wave D — Educator Hub 2-Second Quick Tools Discovery UX', () => {
  it('tags all 23 Quick Tools cleanly across 4 workflow categories (4–7 per bucket) with All (23) default', () => {
    mount();
    click('[data-educator-view="quick-tools"]');

    const bar = find('[data-quick-tools-category-bar="true"]');
    expect(bar).toBeTruthy();
    expect(bar.getAttribute('role')).toBe('group');

    const pills = all('[data-quick-tools-category]').map((btn) => ({
      id: btn.dataset.quickToolsCategory,
      pressed: btn.getAttribute('aria-pressed'),
      text: btn.textContent.replace(/\s+/g, ' ').trim(),
    }));
    expect(pills).toEqual([
      { id: 'all', pressed: 'true', text: 'All(23)' },
      { id: 'plan', pressed: 'false', text: 'Plan & Differentiate(7)' },
      { id: 'assess', pressed: 'false', text: 'Assess & Feedback(7)' },
      { id: 'family', pressed: 'false', text: 'Families & Multilingual(4)' },
      { id: 'sped', pressed: 'false', text: 'SpEd / IEP & Student Rooms(5)' },
    ]);

    const cards = all('#educator-quick-tools-results [data-quick-tool-id]');
    expect(cards).toHaveLength(23);
    const categories = cards.map((btn) => btn.closest('[data-quick-tool-category]')?.dataset.quickToolCategory);
    expect(categories.every((c) => ['plan', 'assess', 'family', 'sped'].includes(c))).toBe(true);
    expect(all('[data-quick-tools-group="student-rooms"] [data-student-room-preset]')).toHaveLength(5);
  });

  it('narrows Quick Tools on category pill click, keeps Student Rooms under SpEd, supports toggle & arrow keys', () => {
    mount();
    click('[data-educator-view="quick-tools"]');

    // Plan & Differentiate (7)
    click('[data-quick-tools-category="plan"]');
    expect(find('[data-quick-tools-category="plan"]').getAttribute('aria-pressed')).toBe('true');
    expect(find('[data-quick-tools-category="all"]').getAttribute('aria-pressed')).toBe('false');
    expect(all('#educator-quick-tools-results [data-quick-tool-id]')).toHaveLength(7);
    expect(find('[data-quick-tools-group="student-rooms"]')).toBeNull();
    expect(find('[data-quick-tools-status="true"]').textContent).toContain('7 of 23');

    // Assess & Feedback (7)
    click('[data-quick-tools-category="assess"]');
    expect(all('#educator-quick-tools-results [data-quick-tool-id]')).toHaveLength(7);
    expect(find('[data-quick-tool-id="fast-rubric"]')).toBeTruthy();
    expect(find('[data-quick-tool-id="writing-feedback"]')).toBeTruthy();
    expect(find('[data-quick-tool-id="gradebook"]')).toBeTruthy();

    // Families & Multilingual (4)
    click('[data-quick-tools-category="family"]');
    expect(all('#educator-quick-tools-results [data-quick-tool-id]')).toHaveLength(4);
    expect(find('[data-quick-tool-id="family-email"]')).toBeTruthy();
    expect(find('[data-quick-tool-id="family-bridge"]')).toBeTruthy();

    // SpEd / IEP & Student Rooms (5 tools + 5 Student Room presets)
    click('[data-quick-tools-category="sped"]');
    expect(all('#educator-quick-tools-results [data-quick-tool-id]')).toHaveLength(5);
    expect(find('[data-quick-tool-id="accommodations-504"]')).toBeTruthy();
    expect(find('[data-quick-tool-id="iep-planning"]')).toBeTruthy();
    expect(all('[data-quick-tools-group="student-rooms"] [data-student-room-preset]')).toHaveLength(5);

    // Clicking active pill toggles back to All (23)
    click('[data-quick-tools-category="sped"]');
    expect(find('[data-quick-tools-category="all"]').getAttribute('aria-pressed')).toBe('true');
    expect(all('#educator-quick-tools-results [data-quick-tool-id]')).toHaveLength(23);

    // Keyboard navigation across category pills (ArrowRight, End, Home, ArrowLeft)
    keydown('[data-quick-tools-category="all"]', 'ArrowRight');
    expect(document.activeElement).toBe(find('[data-quick-tools-category="plan"]'));
    keydown('[data-quick-tools-category="plan"]', 'End');
    expect(document.activeElement).toBe(find('[data-quick-tools-category="sped"]'));
    keydown('[data-quick-tools-category="sped"]', 'Home');
    expect(document.activeElement).toBe(find('[data-quick-tools-category="all"]'));
    keydown('[data-quick-tools-category="all"]', 'ArrowLeft');
    expect(document.activeElement).toBe(find('[data-quick-tools-category="sped"]'));
  });

  it('combines category filter pills seamlessly with keyword search, Escape clear, Enter single-match launch, and Browse search', () => {
    mount();
    // Typing in the existing Browse search box carries seamlessly into Quick Tools
    write('#educator-hub-search', 'rubric');
    click('[data-educator-view="quick-tools"]');
    expect(find('#educator-quick-tools-search').value).toBe('rubric');
    expect(find('[data-quick-tools-category-count="all"]').textContent).toBe('(2)');
    expect(find('[data-quick-tools-category-count="assess"]').textContent).toBe('(2)');
    expect(find('[data-quick-tools-category-count="plan"]').textContent).toBe('(0)');

    // Selecting a category with 0 matches shows empty state and Clear filters button
    click('[data-quick-tools-category="plan"]');
    expect(find('[data-quick-tools-empty="true"]')).toBeTruthy();
    click('[data-quick-tools-clear-filters="true"]');
    expect(find('#educator-quick-tools-search').value).toBe('');
    expect(find('[data-quick-tools-category="all"]').getAttribute('aria-pressed')).toBe('true');
    expect(all('#educator-quick-tools-results [data-quick-tool-id]')).toHaveLength(23);

    // Escape clears Quick Tools search without closing modal
    write('#educator-quick-tools-search', 'jeopardy');
    expect(all('#educator-quick-tools-results [data-quick-tool-id]').map((b) => b.dataset.quickToolId)).toEqual(['bell-ringer-review']);
    keydown('#educator-quick-tools-search', 'Escape');
    expect(find('[role="dialog"]')).toBeTruthy();
    expect(find('#educator-quick-tools-search').value).toBe('');

    // Enter launches when exactly 1 Quick Tool matches
    write('#educator-quick-tools-search', 'jeopardy');
    keydown('#educator-quick-tools-search', 'Enter');
    expect(find('[data-educator-task="bell-ringer-review"]')).toBeTruthy();
  });

  it('renders the Start Here — Top 4 Teacher Favorites strip by default and switches cleanly to pinned favorites when starred', () => {
    const { props } = mount();
    click('[data-educator-view="quick-tools"]');

    const strip = find('[data-quick-tools-start-here="true"]');
    expect(strip).toBeTruthy();
    expect(strip.dataset.quickToolsDefaultFavorites).toBe('true');
    expect(strip.textContent).toContain('Start Here — Top 4 Teacher Favorites');

    const defaultIds = all('[data-quick-tools-start-here="true"] [data-start-here-tool-id]').map((el) => el.dataset.startHereToolId);
    expect(defaultIds).toEqual(['writing-feedback', 'fast-rubric', 'family-email', 'lesson']);

    // 1-click launch for a task tool directly from Start Here strip
    click('[data-start-here-tool-id="writing-feedback"]');
    expect(find('[data-educator-task="writing-feedback"]')).toBeTruthy();
    click('[data-task-back]');

    // 1-click launch for Lesson Builder directly from Start Here strip
    click('[data-start-here-tool-id="lesson"]');
    expect(props.startLessonFlow).toHaveBeenCalledTimes(1);

    // Pinning a Quick Tool replaces defaults with teacher's pinned favorites
    click('[data-quick-tool-pin="dok-spiraler"]');
    expect(find('[data-quick-tools-pinned="true"] [data-pinned-tool-id="dok-spiraler"]')).toBeTruthy();
    expect(find('[data-quick-tools-default-favorites="true"]')).toBeNull();

    // Unpinning restores the 4 default Top Teacher Favorites
    click('[data-quick-tool-pin="dok-spiraler"]');
    expect(find('[data-quick-tools-default-favorites="true"]')).toBeTruthy();
    expect(all('[data-quick-tools-start-here="true"] [data-start-here-tool-id]')).toHaveLength(4);
  });

  it('enforces strict staff-gating on role switch and resets category filter', () => {
    const { render } = mount();
    click('[data-educator-view="quick-tools"]');
    click('[data-quick-tools-category="family"]');
    expect(find('[data-quick-tools-category="family"]').getAttribute('aria-pressed')).toBe('true');

    for (const mode of [{ isParentMode: true }, { isIndependentMode: true }, { isTeacherMode: false }]) {
      render(mode);
      expect(find('[data-quick-tools-start-here="true"]')).toBeNull();
      expect(find('[data-quick-tools-category-bar="true"]')).toBeNull();
    }

    render({ isParentMode: false, isIndependentMode: false, isTeacherMode: true });
    click('[data-educator-view="quick-tools"]');
    expect(find('[data-quick-tools-category="all"]').getAttribute('aria-pressed')).toBe('true');
  });

  it('passes axe-core accessibility checks across default, category-filtered, search-filtered, and pinned states', async () => {
    mount();
    click('[data-educator-view="quick-tools"]');
    const dialog = find('[role="dialog"]');
    const axeOpts = { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } };

    // 1. Default All (23) + Start Here Top 4
    let res = await axe.run(dialog, axeOpts);
    expect(res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

    // 2. Narrowed to SpEd / IEP & Student Rooms
    click('[data-quick-tools-category="sped"]');
    res = await axe.run(dialog, axeOpts);
    expect(res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

    // 3. Combined with keyword search + empty state
    write('#educator-quick-tools-search', 'rubric');
    res = await axe.run(dialog, axeOpts);
    expect(res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

    // 4. Pinned favorites state
    click('[data-quick-tools-clear-filters="true"]');
    click('[data-quick-tool-pin="fast-rubric"]');
    res = await axe.run(dialog, axeOpts);
    expect(res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });
});
