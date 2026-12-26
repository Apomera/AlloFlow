// Student tools' Read / Define / Explain work like the reader's own toolbar.
//
// WHY (2026-09-24): the floating Student tools panel repeats the reader's
// reading modes so they can be reached from anywhere in a long passage. The
// reader keeps Both (original and adapted side by side) open for these tools and
// shows them pressed there; the floating copies closed Both and showed nothing
// pressed in it.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
let React, ReactDOMClient, act, FabStack, container, root;
const noop = () => {};

function props(extra = {}) {
  return { activeView: 'simplified', addToast: noop, focusMode: false, generatedContent: { id: 'a', type: 'simplified', data: 'Text.' }, handleSetIsSyntaxGameToTrue: noop, handleSetShowStudyTimerModalToTrue: noop, handleToggleFocusMode: noop, handleToggleIsFabExpanded: noop, handleToggleReadingRuler: noop, handleToggleShowSocraticChat: noop, handleToggleVisualSupports: noop, interactionMode: 'read', isCompareMode: true, isDictationMode: false, dictationStatus: null, isFabExpanded: true, isFluencyMode: false, isLineFocusMode: false, isStudyTimerRunning: false, isTeacherMode: false, readingRuler: false, runTour: false, setFocusedParagraphIndex: noop, setInteractionMode: vi.fn(), setIsCompareMode: vi.fn(), setIsDictationMode: noop, setIsFluencyMode: vi.fn(), setIsLineFocusMode: noop, setRevisionData: noop, setSelectionMenu: noop, showSocraticChat: false, showVisualSupports: false, stopPlayback: noop, studentProjectSettings: { allowSocraticTutor: false, allowDictation: false }, studentAiFeaturesHidden: false, t: key => key, ...extra };
}
async function mount(p, Component = FabStack) {
  container = document.createElement('div'); document.body.appendChild(container);
  root = ReactDOMClient.createRoot(container);
  await act(async () => root.render(React.createElement(Component, p)));
}
const tool = key => container.querySelector(`[data-help-key="${key}"]`);

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(resolve(modulesDir, 'react-dom/test-utils')));
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule(process.env.ALLO_FAB_CANDIDATE || 'view_fab_stack_module.js');
  FabStack = window.AlloModules.FabStack.FabStack;
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); });

it('waits for a lesson toolbar before promoting Reading tools and recovers inside the slot', async () => {
  const host = readFileSync('AlloFlowANTI.txt', 'utf8');
  const start = indexOfOrThrow(host, '// MODULE_GATE_WATCH_START');
  const gate = host.slice(start, indexOfOrThrow(host, '\n})();', { from: start }) + 6);
  const wrapper = indexOfOrThrow(host, 'function FabStack(props) {');
  const src = gate + '\n' + host.slice(wrapper, indexOfOrThrow(host, '\n}', { from: wrapper }) + 2);
  const code = require('@babel/core').transformSync(src, { plugins: ['@babel/plugin-transform-react-jsx'], configFile: false, babelrc: false }).code;
  const Hosted = new Function('React', code + '\nreturn FabStack;')(React);
  const modules = { ...window.AlloModules, FabStack: undefined };
  const registry = { FabStack: { status: 'pending' } };
  const promote = vi.fn(() => true);
  const slot = document.createElement('div');
  const { createPortal } = require(resolve(modulesDir, 'react-dom'));
  const p = props({ isTeacherMode: true, isFabExpanded: false, t: (_, fallback) => typeof fallback === 'string' ? fallback : '' });
  const render = () => act(async () => root.render(React.createElement(Hosted, { ...p, placeLauncher: node => createPortal(node, slot) })));
  vi.stubGlobal('AlloModules', modules);
  vi.stubGlobal('__alloModuleRegistry', registry);
  vi.stubGlobal('__alloPromoteModuleForKey', promote);
  try {
    await mount(p, Hosted);
    expect(promote).not.toHaveBeenCalled();
    await render();
    expect(promote).toHaveBeenCalledWith('FabStack.FabStack');
    expect(slot.childElementCount).toBe(0);
    registry.FabStack.status = 'failed';
    await act(async () => window.dispatchEvent(new Event('alloflow:module-registry-changed')));
    const retry = slot.querySelector('[data-lesson-tools-retry]');
    expect(retry.getAttribute('aria-label')).toContain('Reading tools');
    const previous = promote.mock.calls.length;
    await act(async () => retry.click());
    expect(promote.mock.calls.length).toBeGreaterThan(previous);
    modules.FabStack = { FabStack };
    registry.FabStack.status = 'loaded';
    await act(async () => window.dispatchEvent(new Event('alloflow:module-registry-changed')));
    const launcher = slot.querySelector('[data-help-key="fab_toggle"]');
    expect(launcher).toBeTruthy();
    expect(tool('fab_toggle')).toBeNull();
    await render();
    expect(slot.querySelector('[data-help-key="fab_toggle"]')).toBe(launcher);
    expect(slot.querySelector('[data-lesson-tools-retry]')).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});

describe('reading tools in Student tools, while Both is open', () => {
  it.each(['tool_read_mode', 'tool_define_mode', 'tool_phonics_mode', 'tool_explain_mode'])('%s keeps Both open', async key => {
    const p = props();
    await mount(p);
    await act(async () => tool(key).click());
    expect(p.setInteractionMode).toHaveBeenCalled();
    expect(p.setIsCompareMode).not.toHaveBeenCalled();
  });
  it('shows the active tool pressed and aligns labels with Adapted Text', async () => {
    await mount(props({ interactionMode: 'phonics' }));
    expect(tool('tool_phonics_mode').getAttribute('aria-pressed')).toBe('true');
    expect(tool('tool_define_mode').textContent).toContain('Word meaning');
    expect(tool('tool_phonics_mode').textContent).toContain('Word sounds');
    expect(tool('tool_read_mode').getAttribute('aria-pressed')).toBe('false');
    expect(tool('fab_line_focus').textContent).toContain('Paragraph spotlight');
    expect(tool('tool_syntax_game').textContent).toContain('Sentence scramble');
    expect(container.querySelector('#alloflow-student-tools-focus-heading').textContent).toBe('Reading aids');
  });
});
