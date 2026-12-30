import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let axe;
let AlloCommandPalette;
let root;
let host;
let opener;
let outside;

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(resolve(modulesDir, 'react-dom/test-utils')));
  axe = require(resolve(modulesDir, 'axe-core'));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('allo_commands_module.js');
  AlloCommandPalette = window.AlloModules.AlloCommands.AlloCommandPalette;
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    root = null;
  }
  for (const node of [host, opener, outside]) node?.remove();
  localStorage.removeItem('allo_command_favorites_v1');
  localStorage.removeItem('allo_command_usage_v1');
  sessionStorage.removeItem('allo_command_recents_v1');
  host = opener = outside = null;
});

describe('AlloCommandPalette focus behavior', () => {
  it('moves focus inside, wraps Tab, recovers outside focus, and restores the opener', async () => {
    opener = document.createElement('button');
    opener.type = 'button';
    opener.textContent = 'Open commands';
    document.body.appendChild(opener);
    opener.focus();

    outside = document.createElement('button');
    outside.type = 'button';
    outside.textContent = 'Outside';
    document.body.appendChild(outside);

    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    act(() => root.render(React.createElement(AlloCommandPalette, { ctx: { t: () => null } })));

    act(() => window.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'k', ctrlKey: true, bubbles: true,
    })));
    await act(async () => { await Promise.resolve(); });

    const dialog = host.querySelector('[role="dialog"]');
    const input = dialog.querySelector('[role="combobox"]');
    const close = dialog.querySelector('button[aria-label*="Close"]');
    expect(document.activeElement).toBe(input);

    const axeResults = await axe.run(host, { rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
      'scrollable-region-focusable': { enabled: false },
    } });
    const serious = axeResults.violations
      .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
      .map((violation) => `${violation.id}: ${violation.help}`);
    expect(serious).toEqual([]);

    act(() => document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Tab', shiftKey: true, bubbles: true,
    })));
    expect(document.activeElement).toBe(close);

    act(() => document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Tab', bubbles: true,
    })));
    expect(document.activeElement).toBe(input);

    act(() => outside.focus());
    expect(document.activeElement).toBe(input);

    act(() => document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Escape', bubbles: true,
    })));
    await act(async () => { await Promise.resolve(); });
    expect(host.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('pins the selected command locally and promotes it to a Favorites group', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    act(() => root.render(React.createElement(AlloCommandPalette, { ctx: { t: () => null } })));

    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true })));
    await act(async () => { await Promise.resolve(); });
    const pin = host.querySelector('button[aria-label^="Pin selected command"]');
    expect(pin).toBeTruthy();
    const selectedLabel = host.querySelector('[role="option"][aria-selected="true"]')?.textContent;
    act(() => pin.click());
    expect(JSON.parse(localStorage.getItem('allo_command_favorites_v1'))).toHaveLength(1);
    expect(host.querySelector('button[aria-label^="Remove selected command"]')).toBeTruthy();

    act(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    await act(async () => { await Promise.resolve(); });
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true })));
    await act(async () => { await Promise.resolve(); });
    expect(host.querySelector('[role="dialog"]').textContent).toContain('Favorites');
    expect(host.querySelector('[role="dialog"]').textContent).toContain(selectedLabel.trim());
  });

  it('opens with a prefilled query from an external launcher and restores focus', async () => {
    opener = document.createElement('button');
    opener.type = 'button';
    opener.textContent = 'Atlas launcher';
    document.body.appendChild(opener);
    opener.focus();

    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    act(() => root.render(React.createElement(AlloCommandPalette, { ctx: { t: () => null } })));

    act(() => window.dispatchEvent(new window.CustomEvent('alloflow:open-command-palette', {
      detail: { query: 'stem lab', source: 'atlas' },
    })));
    await act(async () => { await Promise.resolve(); });

    const dialog = host.querySelector('[role="dialog"]');
    const input = dialog.querySelector('[role="combobox"]');
    expect(input.value).toBe('stem lab');
    expect(document.activeElement).toBe(input);
    expect(dialog.textContent).toContain('Open the STEAM Lab');

    act(() => document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Escape', bubbles: true,
    })));
    await act(async () => { await Promise.resolve(); });
    expect(host.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('collapses and removes listbox semantics when a search has no options', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    act(() => root.render(React.createElement(AlloCommandPalette, { ctx: { t: () => null } })));

    act(() => window.dispatchEvent(new window.CustomEvent('alloflow:open-command-palette', {
      detail: { query: 'zzzx-no-command-match', source: 'accessibility-test' },
    })));
    await act(async () => { await Promise.resolve(); });

    const dialog = host.querySelector('[role="dialog"]');
    const input = dialog.querySelector('[role="combobox"]');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.hasAttribute('aria-controls')).toBe(false);
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
    expect(dialog.querySelector('[role="listbox"]')).toBeNull();
    expect(dialog.querySelector('#allo-palette-empty')?.textContent).toContain('No matching command');
    expect(dialog.querySelector('#allo-palette-status')?.textContent).toBe('No matching commands.');

    const axeResults = await axe.run(dialog, { rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
    } });
    expect(axeResults.violations.map((violation) => violation.id)).not.toContain('aria-required-children');
  });

});

describe('command search and the role chooser', () => {
  const shortcut = options => act(() => window.dispatchEvent(new KeyboardEvent('keydown', {
    key: 'k', ctrlKey: true, bubbles: true, cancelable: true, ...options,
  })));
  const request = query => act(() => window.dispatchEvent(new CustomEvent('alloflow:open-command-palette', { detail: { query } })));
  function show(ctx) {
    if (!root) {
      opener = document.createElement('button');
      host = document.createElement('div');
      document.body.append(opener, host);
      opener.focus();
      root = ReactDOMClient.createRoot(host);
    }
    act(() => root.render(React.createElement(AlloCommandPalette, { ctx })));
  }
  const palette = () => host.querySelector('[data-allo-command-palette]');
  const checkBlocked = () => {
    for (const keys of [{}, { ctrlKey: false, metaKey: true }, { key: 'p', shiftKey: true }]) {
      shortcut(keys);
      expect(palette()).toBeNull();
      expect(document.activeElement).toBe(opener);
    }
    request('Report Writer');
    expect(palette()).toBeNull();
    expect(document.activeElement).toBe(opener);
  };

  it('keeps focus on the chooser until the context and selected role are available', () => {
    show(null);
    checkBlocked();
    for (const onboardingStage of ['path', 'role']) {
      show({ isTeacherMode: true, onboardingStage });
      checkBlocked();
    }
    show({ isTeacherMode: true });
    expect(palette()).toBeNull();
    shortcut();
    expect(document.activeElement).toBe(palette().querySelector('[role="combobox"]'));
    expect(document.activeElement.value).toBe('');
  });

  it('honors the active launch pad during a context transition', () => {
    show({ isTeacherMode: true });
    document.body.classList.add('alloflow-launchpad-active');
    try { checkBlocked(); }
    finally { document.body.classList.remove('alloflow-launchpad-active'); }
    request('Report Writer');
    expect(palette().querySelector('#allo-cmd-open_report_writer')).not.toBeNull();
  });

  it('clears an open staff search on re-entry and restores only student commands after selection', () => {
    show({ isTeacherMode: true });
    request('Report Writer');
    expect(palette().querySelector('#allo-cmd-open_report_writer')).not.toBeNull();
    show({ isTeacherMode: true, onboardingStage: 'path' });
    expect(palette()).toBeNull();
    show({ isTeacherMode: false });
    expect(palette()).toBeNull();
    request('Report Writer');
    expect(palette().querySelector('#allo-cmd-open_report_writer')).toBeNull();
    request('Test Prep Hub');
    expect(palette().querySelector('#allo-cmd-open_test_prep_hub')).not.toBeNull();
  });
});

describe('Teacher search for a named STEAM activity', () => {
  const fraction = { id: 'fractionViz', label: 'Fraction Lab', section: 'Math Fundamentals' };
  const numberLine = { id: 'numberline', label: 'Number Line', section: 'Math Fundamentals' };
  const open = (query = '') => act(() => window.dispatchEvent(new window.CustomEvent('alloflow:open-command-palette', { detail: { query } })));
  const option = () => host.querySelector('[role="option"][aria-selected="true"]');
  const enter = () => act(() => host.querySelector('[role="combobox"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })));
  function mount(overrides = {}, tools = [numberLine, fraction]) {
    vi.stubGlobal('ALLO_TOOL_INDEX', { tools });
    const ctx = { t: (key, fallback) => fallback, isTeacherMode: true, openStemTool: vi.fn(), openStemLab: vi.fn(), closeOtherPanels: vi.fn(), ...overrides };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    act(() => root.render(React.createElement(AlloCommandPalette, { ctx })));
    return ctx;
  }
  afterEach(() => vi.unstubAllGlobals());

  it('launches with the canonical tool ID and reopens the same tool from a saved favorite', () => {
    const ctx = mount();
    open('Open  FRACTION  Lab');
    expect(option()?.textContent).toContain('Fraction Lab');
    expect(host.querySelector('[role="combobox"]').getAttribute('aria-activedescendant')).toBe(option().id);
    act(() => host.querySelector('button[aria-label^="Pin selected command"]').click());
    expect(JSON.parse(localStorage.getItem('allo_command_favorites_v1'))).toEqual(['open_stem_tool-fractionviz']);
    enter();
    expect(ctx.openStemTool).toHaveBeenCalledWith('fractionViz');
    expect(ctx.closeOtherPanels).toHaveBeenCalledWith('stemLab');
    expect(ctx.openStemLab).not.toHaveBeenCalled();
    act(() => root.unmount());
    host.remove();
    const next = mount();
    open();
    expect(option()?.textContent).toContain('Fraction Lab');
    expect(host.querySelectorAll('#allo-cmd-open_stem_tool-fractionviz')).toHaveLength(1);
    enter();
    expect(next.openStemTool).toHaveBeenCalledWith('fractionViz');
  });

  it('matches a unique leading word, keeps recent tools distinct, and leaves the command registry unchanged', () => {
    const ctx = mount();
    open('fraction');
    enter();
    open('Number Line');
    enter();
    expect(ctx.openStemTool.mock.calls).toEqual([['fractionViz'], ['numberline']]);
    open();
    expect(host.querySelector('#allo-cmd-open_stem_tool-numberline')?.textContent).toContain('Number Line');
    expect(host.querySelector('#allo-cmd-open_stem_tool-fractionviz')?.textContent).toContain('Fraction Lab');
    expect(window.AlloModules.AlloCommands.buildAlloCommands(ctx).some(c => c.id.startsWith('open_stem_tool-'))).toBe(false);
  });

  it('never guesses between labels, unlisted tools, or an existing exact command', () => {
    const ctx = mount({}, [fraction, { ...fraction, id: 'split', label: 'Fraction Cards' },
      { ...numberLine, section: '' }, { ...fraction, id: 'other', label: 'Open the STEAM Lab' }]);
    for (const q of ['fraction', 'Number Line', 'Open the STEAM Lab']) {
      open(q);
      expect(host.querySelector('[id^="allo-cmd-open_stem_tool-"]')).toBeNull();
    }
    enter();
    expect(ctx.openStemLab).toHaveBeenCalledOnce();
    expect(ctx.openStemTool).not.toHaveBeenCalled();
  });

  it('rechecks the current catalog before opening a result', () => {
    const ctx = mount();
    open('Fraction Lab');
    expect(option()?.textContent).toContain('Fraction Lab');
    window.ALLO_TOOL_INDEX.tools = [{ ...fraction, id: 'fractionVariant' }];
    enter();
    expect(ctx.openStemTool).not.toHaveBeenCalled();
    expect(ctx.openStemLab).not.toHaveBeenCalled();
  });

  it.each([{ isTeacherMode: false }, { commandAudience: 'parent' }, { isStudentLinkMode: true }, { openStemTool: undefined }])(
    'keeps saved and searched teacher shortcuts out of unsupported contexts %o', settings => {
      localStorage.setItem('allo_command_favorites_v1', '["open_stem_tool-fractionviz"]');
      mount(settings);
      open();
      expect(host.textContent).not.toContain('Fraction Lab');
      open('Fraction Lab');
      expect(host.querySelector('#allo-cmd-open_stem_tool-fractionviz')).toBeNull();
    });
});
