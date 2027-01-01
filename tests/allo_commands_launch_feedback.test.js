import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { transformSync } from '@babel/core';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';
import { deliveredUI } from './helpers/delivered_ui.js';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const { act } = React;
const tools = [
  ['open_test_prep_hub', 'TestPrepHub', 'Test Prep Hub', 'openTestPrepHub'],
  ['open_timeline_studio', 'TimelineStudio', 'Timeline Studio', 'openTimelineStudio'],
  ['open_reading_library', 'ReadingLibrary', 'Reading Library', 'openReadingLibrary']
];
let api, Gate, root, host;
beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('allo_commands_module.js');
  loadAlloModule('allo_command_context_module.js');
  api = window.AlloModules.AlloCommands;
  // Exercise the actual gate and palette in one commit, including focus transfer.
  const source = readFileSync('AlloFlowANTI.txt', 'utf8');
  const code = sliceBetween(source, '// MODULE_GATE_WATCH_START', '// MODULE_GATE_WATCH_END') +
    sliceBetween(source, 'const CDNModuleGate =', '// NOTE_TAKING_HOST_READINESS_START');
  const js = transformSync(code, { configFile: false, babelrc: false,
    presets: [require.resolve(resolve('desktop/web-app/node_modules/@babel/preset-react'))] }).code;
  Gate = Function('React', js + '\nreturn CDNModuleGate;')(React);
});
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  for (const [, key] of tools) delete window.AlloModules[key];
  localStorage.removeItem('allo_command_usage_v1');
  sessionStorage.removeItem('allo_command_recents_v1');
  vi.unstubAllGlobals();
});

const key = (key, shiftKey = false) => act(() => {
  document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true }));
});
function mount(id, moduleKey, label, method, { LoadedPanel, gateFirst = false } = {}) {
  const entry = { status: 'pending' };
  const ctx = { addToast: vi.fn(), isTeacherMode: true, closeOtherPanels: vi.fn(), t: () => null };
  vi.stubGlobal('alloAnnounce', vi.fn());
  vi.stubGlobal('__alloFocusTrapStack', []);
  vi.stubGlobal('__alloModuleRegistry', { [moduleKey]: entry });
  function settle(status) {
    entry.status = status;
    if (status === 'loaded') window.AlloModules[moduleKey] = LoadedPanel || (() => React.createElement('button', { autoFocus: true }, 'Practice'));
    window.dispatchEvent(new Event('alloflow:module-registry-changed'));
  }
  vi.stubGlobal('__alloPromoteModuleForKey', () => {
    if (entry.status === 'failed') settle('pending');
    return true;
  });
  function Workspace() {
    const [open, setOpen] = React.useState(false);
    ctx[method] = () => setOpen(true);
    const palette = React.createElement(api.AlloCommandPalette, { ctx });
    const gate = React.createElement(Gate, { moduleKey, displayName: label, isOpen: open, onClose: () => setOpen(false) },
      Panel => React.createElement(Panel, { onClose: () => setOpen(false) }));
    return React.createElement(React.Fragment, null, gateFirst ? gate : palette, gateFirst ? palette : gate);
  }
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  act(() => root.render(React.createElement(Workspace)));
  const palette = () => {
    act(() => window.dispatchEvent(new CustomEvent('alloflow:open-command-palette', { detail: { query: label } })));
    const input = host.querySelector('[role="combobox"]');
    expect(input.getAttribute('aria-activedescendant')).toBe('allo-cmd-' + id);
    expect(document.activeElement).toBe(input);
  };
  return { ctx, palette, change: status => act(() => settle(status)) };
}

function voiceContext(state) {
  return window.AlloModules.buildAlloCommandContext({
    __live: { getSpeechLangCode: () => 'en-US' }, _contextualSuggestionRef: { current: null },
    _alloCmdCtxRef: { current: null }, _alloVoiceInputAvailable: () => true, _alloStudentSafeResources: items => items,
    history: [], hasSelectedMode: true, hasSelectedRole: true, isTeacherMode: true, ...state
  });
}

describe('command launch narration', () => {
  it.each(tools)('uses one informational message on a warm %s launch', (...args) => {
    const { ctx, palette, change } = mount(...args);
    change('loaded');
    palette();
    key('Enter');
    expect(host.textContent).toBe('Practice');
    expect(ctx.addToast).toHaveBeenCalledExactlyOnceWith('Opening ' + args[2] + '.', 'info');
    expect(window.alloAnnounce).not.toHaveBeenCalled();
    expect(document.activeElement.textContent).toBe('Practice');
  });

  it.each(tools)('hands %s to a single pending, failed and retried dialog', (...args) => {
    const { ctx, palette, change } = mount(...args);
    palette();
    key('Enter');
    const dialog = host.querySelector('[role="dialog"]');
    expect(document.activeElement).toBe(dialog);
    expect(dialog.querySelector('[role="status"]').textContent).toContain('Loading ' + args[2]);
    change('failed');
    expect(host.querySelectorAll('[role="status"]')).toHaveLength(1);
    expect(dialog.textContent).toContain(args[2] + ' could not load.');
    expect(dialog.textContent).not.toMatch(/\bopened\b/i);
    const [retry, close] = dialog.querySelectorAll('button');
    expect(retry.textContent).toBe('Retry loading');
    expect(close.textContent).toBe('Close');
    if (args[1] === 'TestPrepHub') {
      const voice = voiceContext({ isTestPrepHubOpen: true });
      expect(voice.describeCurrentScreen()).toMatch(/could not load.*Retry loading.*Close/);
      expect(voice.listCurrentActions()).toEqual(['close']);
      expect(voice.requestTestPrepVoiceControl()).toMatchObject({ state: 'failed', ready: false });
    }
    key('Tab');
    expect(document.activeElement).toBe(retry);
    palette();
    key('Tab', true);
    expect(document.activeElement.closest('[data-allo-command-palette]')).not.toBeNull();
    key('Escape');
    expect(document.activeElement).toBe(retry);
    act(() => retry.click());
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(dialog.textContent).toContain('Loading');
    key('Escape');
    expect(host.querySelector('[role="dialog"]')).toBeNull();
    palette();
    key('Enter');
    expect(host.querySelectorAll('[role="dialog"]')).toHaveLength(1);
    change('loaded');
    expect(host.textContent).toBe('Practice');
    expect(document.activeElement.textContent).toBe('Practice');
    expect(window.__alloFocusTrapStack).toHaveLength(0);
    expect(ctx.addToast).not.toHaveBeenCalled();
    expect(window.alloAnnounce).not.toHaveBeenCalled();
  });

  it('returns to the correct triggering control on Escape or Close and yields to a loaded panel', () => {
    const { palette, change } = mount(...tools[0]);
    const header = document.createElement('button');
    const keyboardOrigin = document.createElement('input');
    document.body.append(header, keyboardOrigin);
    try {
      for (const origin of [header, keyboardOrigin]) {
        origin.focus();
        palette();
        key('Enter');
        change('failed');
        const dialog = host.querySelector('[role="dialog"]');
        expect(document.activeElement).toBe(dialog);
        if (origin === header) key('Escape');
        else act(() => dialog.querySelector('button:last-child').click());
        expect(document.activeElement).toBe(origin);
        change('pending');
      }
      header.focus();
      palette();
      key('Enter');
      const focusHeader = vi.spyOn(header, 'focus');
      change('loaded');
      expect(document.activeElement.textContent).toBe('Practice');
      expect(focusHeader).not.toHaveBeenCalled();
    } finally {
      header.remove();
      keyboardOrigin.remove();
    }
  });

  it('does not redirect focus when a warm panel has already focused a control', () => {
    const { palette, change } = mount(...tools[0], { gateFirst: true });
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    try {
      change('loaded');
      opener.focus();
      palette();
      const focusOpener = vi.spyOn(opener, 'focus');
      key('Enter');
      expect(document.activeElement.textContent).toBe('Practice');
      expect(focusOpener).not.toHaveBeenCalled();
    } finally { opener.remove(); }
  });

  it.each(tools)('keeps the %s return target through delayed and warm mounts', (...args) => {
    // The production panels remember their launcher in a passive mount effect.
    function Panel({ onClose }) {
      const close = React.useRef(null);
      React.useEffect(() => {
        const launcher = document.activeElement;
        close.current.focus();
        return () => { if (launcher?.isConnected) launcher.focus(); };
      }, []);
      return React.createElement('button', { ref: close, onClick: onClose }, 'Leave practice');
    }
    const { palette, change } = mount(...args, { LoadedPanel: Panel });
    const header = document.createElement('button');
    const origin = document.createElement('input');
    document.body.append(header, origin);
    try {
      for (const trigger of [header, origin]) {
        trigger.focus();
        palette();
        key('Enter');
        if (trigger === header) change('loaded');
        const close = host.querySelector('button');
        expect(close.textContent).toBe('Leave practice');
        expect(document.activeElement).toBe(close);
        act(() => close.click());
        expect(document.activeElement).toBe(trigger);
      }
    } finally { header.remove(); origin.remove(); }
  });

  it.each([
    ['open_study_timer', 'openStudyTimer'],
    ['open_translate', 'openTranslateModal'],
    ['open_assessment_builder', 'openAssessmentBuilder'],
    ['open_source_input', 'openSourceInput'],
    ['read_this_page', 'startReadThisPage'],
    ['read_page_aloud', 'startReadThisPage'],
    ['open_live_poll', 'openLivePoll'],
    ['open_quick_check', 'openQuickCheck']
  ])('does not claim %s has finished when dispatching the request', (id, method) => {
    const ctx = { isTeacherMode: true, [method]: vi.fn(), activeSessionCode: 'local-fixture' };
    const response = api.runCommandById(ctx, id, {}, { via: 'voice' });
    expect(ctx[method]).toHaveBeenCalledOnce();
    expect(response.narration).toMatch(/^Opening /);
    if (id === 'open_live_poll' || id === 'open_quick_check') {
      expect(response.narration).toContain('Nothing has been sent.');
    }
  });

  it('reports rejected tools as unavailable and never falls through to an unintended panel', () => {
    vi.stubGlobal('ALLO_TOOL_INDEX', { tools: [{ id: 'fractionViz', label: 'Fraction Lab' }] });
    const ctx = { isTeacherMode: true, openStemTool: vi.fn(() => false), openStemLab: vi.fn() };
    const rejected = api.runCommandById(ctx, 'open_stem_tool', { tool: 'fractionViz' });
    expect(rejected.ok).toBe(false);
    expect(rejected.narration).not.toMatch(/\b(opening|opened)\b/i);
    expect(ctx.openStemLab).not.toHaveBeenCalled();
    ctx.openStemTool.mockReturnValue(true);
    expect(api.runCommandById(ctx, 'open_stem_tool', { tool: 'fractionViz' }).narration).toBe('Opening Fraction Lab.');
  });

  it('keeps Reading Library search guidance without claiming that a book has loaded', () => {
    const ctx = voiceContext({ setIsReadingLibraryOpen: vi.fn() });
    const response = ctx.findReadingBooks({ topic: 'climate' });
    expect(response).toContain('Opening Reading Library.');
    expect(response).toContain('index is still loading');
    expect(response).not.toMatch(/\bopened\b/i);
  });

  it('ships fallback labels for the teacher commands looked up when Search opens', () => {
    const { t, pack } = deliveredUI('en');
    const lookup = vi.fn(t);
    api.buildAlloCommands({ isTeacherMode: true, t: lookup });
    const keys = new Set(lookup.mock.calls.map(([key]) => key).filter(key => key.startsWith('cmd.')));
    expect(keys).toContain('cmd.ws_pace_next');
    expect(keys).toContain('cmd.live_poll_toggle_projector_hint');
    const missing = [...keys].filter(key => !key.split('.').reduce((obj, part) => obj?.[part], pack));
    expect(missing).toEqual([]);
  });

  it.each(['arabic', 'spanish_latin_america'])('uses the %s opening phrase for voice and chat', slug => {
    const { t } = deliveredUI(slug);
    const ctx = { t, openTestPrepHub: vi.fn(), isTeacherMode: true };
    for (const via of ['voice', 'chat']) {
      const result = api.runCommandById(ctx, 'open_test_prep_hub', {}, { via });
      expect(result.narration).toBe(t('socratic.opening_view', { label: t('learning_hub.test_prep_title') }));
      expect(result.narration).not.toBe(t('cmd.open_test_prep_hub_done'));
    }
    expect(ctx.openTestPrepHub).toHaveBeenCalledTimes(2);
  });
});
