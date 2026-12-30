import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;
let root, host, LessonMapView, AlloCommandProgress;

beforeAll(() => {
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule(process.env.ALLO_LESSON_MAP_CANDIDATE || 'view_lesson_map_module.js');
  loadAlloModule(process.env.ALLO_COMMANDS_CANDIDATE || 'allo_commands_module.js');
  LessonMapView = window.AlloModules.LessonMapView;
  AlloCommandProgress = window.AlloModules.AlloCommands.AlloCommandProgress;
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = host = null;
  localStorage.clear();
  sessionStorage.clear();
});

function mount(component, props) {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(React.createElement(component, props)));
}
const find = selector => host.querySelector(selector);
const click = el => act(() => el.click());
const key = (el, key, extra = {}) => act(async () => {
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra }));
});
const type = (el, value) => act(() => {
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
});

function blueprint(onReviseBlueprint, extra = {}) {
  const onOpenAlloBotChat = vi.fn();
  mount(LessonMapView, {
    inputText: 'Plants use sunlight to make sugars from water and carbon dioxide.',
    sourceTopic: 'Plant life', aiTextAvailable: true, callGemini: vi.fn(), addToast: vi.fn(), onOpenAlloBotChat,
    blueprint: { activeBlueprint: { title: 'Plant life', steps: [] }, onCreateBlueprint: vi.fn(), onReviseBlueprint, ...extra },
  });
  click(find('[data-lesson-map-mode="blueprint"]'));
  return {
    details: find('details[data-lesson-map-blueprint-refine]'),
    summary: find('summary[data-lesson-map-blueprint-refine-summary]'),
    input: find('[data-lesson-map-blueprint-refine-input]'),
    onOpenAlloBotChat,
  };
}

describe('Lesson Map Blueprint refinement', () => {
  it('starts folded, shows one chat action and a draft cue, and returns focus on Escape', async () => {
    const revise = vi.fn(async () => ({ ok: true }));
    const { details, summary, input, onOpenAlloBotChat } = blueprint(revise);
    expect(details.open).toBe(false);
    expect(summary.textContent).toContain('Refine with AlloBot');
    expect(host.querySelectorAll('[data-lesson-map-blueprint-open-chat],[data-lesson-map-blueprint-continue-chat]')).toHaveLength(1);
    click(find('[data-lesson-map-blueprint-open-chat]'));
    expect(onOpenAlloBotChat).toHaveBeenCalledOnce();
    click(summary);
    expect(details.open).toBe(true);
    expect(input.classList.contains('min-w-0')).toBe(true);
    input.focus();
    type(input, 'Add diagrams');
    await key(input, 'Enter', { isComposing: true });
    await key(input, 'Escape', { isComposing: true });
    expect(details.open).toBe(true);
    expect(revise).not.toHaveBeenCalled();
    await key(input, 'Escape');
    expect(details.open).toBe(false);
    expect(document.activeElement).toBe(summary);
    expect(summary.querySelector('[data-lesson-map-blueprint-refine-draft]').textContent).toBe('Draft');
    expect(summary.textContent).not.toContain('Add diagrams');
    click(summary);
    expect(input.value).toBe('Add diagrams');
    await key(input, 'Enter');
    expect(revise).toHaveBeenCalledWith('Add diagrams');
    expect(input.value).toBe('');
    expect(find('[data-lesson-map-blueprint-refine-draft]')).toBeNull();
  });

  it('keeps a second note typed while the previous refinement is being applied', async () => {
    let complete;
    const revise = vi.fn(() => new Promise(resolve => { complete = resolve; }));
    const { summary, input } = blueprint(revise);
    click(summary);
    type(input, 'Add a timeline');
    click(find('[data-lesson-map-blueprint-refine-btn]'));
    type(input, 'Make the first step shorter');
    await key(input, 'Escape');
    await act(async () => { complete({ ok: true }); });
    expect(input.value).toBe('Make the first step shorter');
    expect(find('[data-lesson-map-blueprint-refine-draft]')).toBeTruthy();
  });

  it('keeps the running-plan guard when the form is expanded', async () => {
    const revise = vi.fn();
    const { summary, input } = blueprint(revise, { isExecutingBlueprint: true });
    click(summary);
    type(input, 'Add a timeline');
    await key(input, 'Enter');
    expect(find('[data-lesson-map-blueprint-refine-btn]').disabled).toBe(true);
    expect(revise).not.toHaveBeenCalled();
  });

  it('still offers chat when the inline revision callback is unavailable', () => {
    const { details, onOpenAlloBotChat } = blueprint(undefined);
    expect(details).toBeNull();
    click(find('[data-lesson-map-blueprint-open-chat]'));
    expect(onOpenAlloBotChat).toHaveBeenCalledOnce();
  });
});

const progress = (extra = {}) => act(() => {
  window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', { detail: {
    runId: 'plant-plan', phase: 'generating', total: 10, doneCount: 2, failedCount: 0, remainingCount: 8,
    currentIndex: 3, currentLabel: 'Glossary', cancellable: true,
    rows: [{ uiId: 'resource-3', tool: 'glossary', label: 'Glossary', status: 'running' }], ...extra,
  } }));
});
const command = detail => act(() => {
  window.dispatchEvent(new CustomEvent('alloflow:command-state', { detail }));
});
const minimize = () => find('[data-allo-progress-toggle="minimize"]');
const expand = () => find('[data-allo-progress-toggle="expand"]');

describe('Minimized Blueprint progress', () => {
  it('shows a count and chevron with full status, restores focus and reopens all controls', async () => {
    mount(AlloCommandProgress, { ctx: {} });
    command({ commandId: 'run_lesson_blueprint', label: 'Plant life', status: 'pending', startedAt: 2000, cancellable: true });
    progress();
    expect(find('[data-allo-progress-edge]')).toBeNull();
    click(minimize());
    const tab = expand();
    expect(find('[data-allo-progress-edge="true"]')).toBeTruthy();
    expect(document.activeElement).toBe(tab);
    expect(tab.getAttribute('aria-expanded')).toBe('false');
    expect(tab.querySelector('svg[aria-hidden="true"]')).toBeTruthy();
    expect(tab.querySelector('[data-allo-progress-step-count]').textContent).toBe('3/10');
    expect(find('[data-allo-progress-details-badge]')).toBeNull();
    const full = '3/10 · 8 left · Glossary';
    expect(tab.getAttribute('aria-label')).toContain(full);
    expect(tab.title).toBe(full);
    expect(tab.querySelector('.sr-only').textContent).toBe(full);
    expect(find('[data-allo-progress-live-status][role="status"]').textContent).toBe(full);
    progress({ currentIndex: 4, doneCount: 3, remainingCount: 7, currentLabel: 'Quiz' });
    expect(tab.title).toBe('4/10 · 7 left · Quiz');
    expect(document.activeElement).toBe(tab);
    click(tab);
    expect(document.activeElement).toBe(minimize());
    expect(find('[data-allo-progress-rows]').textContent).toContain('Glossary');
    expect(find('button[aria-label="Cancel Plant life"]')).toBeTruthy();
    await key(minimize(), 'Escape');
    expect(document.activeElement).toBe(expand());
    command({ commandId: 'run_lesson_blueprint', label: 'Plant life', status: 'error', startedAt: 2000, retryable: true });
    expect(find('[data-allo-progress-minimized]')).toBeNull();
    expect(find('button[aria-label="Retry Plant life"]')).toBeTruthy();
  });

  it('leaves a stopped standalone pack visible and dismissible after minimizing', () => {
    sessionStorage.setItem('allo_cmd_progress_minimized_v1', '1');
    mount(AlloCommandProgress, { ctx: {} });
    progress({ source: 'lesson-map-pack' });
    expect(find('[data-allo-progress-step-count]').textContent).toBe('3/10');
    progress({ source: 'lesson-map-pack', phase: 'stopped' });
    expect(find('[data-allo-progress-edge]')).toBeNull();
    expect(find('[data-allo-progress-details-badge]')).toBeTruthy();
    expect(expand().textContent).toContain('2/10 · Stopped');
    click(find('button[aria-label^="Dismiss progress"]'));
    expect(find('[data-allo-command-progress]')).toBeNull();
  });

  it('keeps ordinary commands visible, with theme and safe-area rules scoped to the new tab', () => {
    mount(AlloCommandProgress, { ctx: {} });
    command({ commandId: 'other_command', status: 'pending', label: 'Other action', startedAt: 2000 });
    click(minimize());
    expect(expand().textContent).toContain('Other action');
    expect(find('[data-allo-progress-edge]')).toBeNull();
    expect(find('[data-allo-progress-details-badge]')).toBeTruthy();
    const css = document.getElementById('allo-commands-a11y-css').textContent;
    expect(css).toContain('[data-allo-progress-edge]:dir(rtl)');
    expect(css).toContain('env(safe-area-inset-left');
    expect(css).toContain('env(safe-area-inset-right');
    // The late mobile button[class*="p-1"] rule also matches gap-1.
    expect(css).toContain('[data-allo-command-progress][data-allo-progress-edge] button { min-height: 44px; min-width: 44px');
    expect(css).toContain('border: 1px solid ButtonText');
  });
});
