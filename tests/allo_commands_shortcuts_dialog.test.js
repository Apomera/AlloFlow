import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modules = resolve('desktop/web-app/node_modules');
const React = require(resolve(modules, 'react'));
const { createRoot } = require(resolve(modules, 'react-dom/client'));
const { act } = React;
let root, host, opener, modal, palette;
const help = () => host.querySelector('[data-keyboard-shortcuts-modal]');
const search = () => host.querySelector('[data-allo-command-palette]');
const click = el => act(() => el.click());
const key = (k, opts = {}) => act(() => {
  document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...opts }));
});
const render = ctx => act(() => root.render(React.createElement(palette, { ctx: { t: k => k, ...ctx } })));

beforeEach(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('allo_commands_module.js');
  loadAlloModule('view_misc_modals_module.js');
  modal = window.AlloModules.KeyboardShortcutsModal;
  palette = window.AlloModules.AlloCommands.AlloCommandPalette;
  opener = document.createElement('button');
  host = document.createElement('div');
  document.body.append(opener, host);
  opener.focus();
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  opener.remove();
  host.remove();
  window.AlloModules.KeyboardShortcutsModal = modal;
  vi.unstubAllGlobals();
});

describe('Keyboard help from Search', () => {
  it('replaces Search with one real shortcuts dialog and restores the original opener', async () => {
    render();
    key('k', { ctrlKey: true });
    click(search().querySelector('[data-palette-open-shortcuts]'));
    expect(search()).toBeNull();
    expect(help()).toBeTruthy();
    expect(host.querySelectorAll('[role="dialog"]')).toHaveLength(1);
    await act(async () => { await new Promise(resolveFrame => requestAnimationFrame(resolveFrame)); });
    expect(document.activeElement).toBe(help().querySelector('[data-keyboard-shortcuts-close]'));
    key('Escape');
    expect(help()).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('supports both shortcut modifiers and keeps the role picker and IME in control', () => {
    render({ onboardingStage: 'role' });
    key('/', { ctrlKey: true });
    expect(help()).toBeNull();
    render();
    key('/', { ctrlKey: true, isComposing: true });
    key('/', { ctrlKey: true, altKey: true });
    expect(help()).toBeNull();
    key('/', { ctrlKey: true });
    expect(help()).toBeTruthy();
    key('/', { metaKey: true });
    expect(help()).toBeNull();
    key('/', { metaKey: true });
    expect(help()).toBeTruthy();
    render({ onboardingStage: 'path' });
    expect(help()).toBeNull();
  });

  it('runs the searchable command and gives focus back to the Search opener', async () => {
    render();
    act(() => window.dispatchEvent(new CustomEvent('alloflow:open-command-palette', { detail: { query: 'keyboard shortcuts' } })));
    const row = search().querySelector('[role="option"][aria-selected="true"]');
    expect(row.textContent).toMatch(/keyboard shortcuts/i);
    key('Enter');
    expect(help()).toBeTruthy();
    await act(async () => { await new Promise(resolveFrame => requestAnimationFrame(resolveFrame)); });
    click(help().querySelector('[data-keyboard-shortcuts-close]'));
    expect(document.activeElement).toBe(opener);
  });

  it('keeps the scrollable shortcut list in the Tab cycle alongside Close', async () => {
    render();
    key('/', { metaKey: true });
    await act(async () => { await new Promise(resolveFrame => requestAnimationFrame(resolveFrame)); });
    const close = help().querySelector('[data-keyboard-shortcuts-close]');
    const list = help().querySelector('[data-keyboard-shortcuts-list]');
    expect(list.tabIndex).toBe(0);
    expect(list.getAttribute('role')).toBe('region');
    expect(document.getElementById(list.getAttribute('aria-labelledby')).textContent).toMatch(/keyboard shortcuts/i);
    // jsdom has no layout. Expose only the two visible controls to the trap.
    for (const item of [close, list]) Object.defineProperty(item, 'offsetParent', { configurable: true, value: host });
    expect(document.activeElement).toBe(close);
    key('Tab', { shiftKey: true });
    expect(document.activeElement).toBe(list);
    const end = new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true });
    const outer = vi.fn();
    window.addEventListener('keydown', outer);
    try {
      act(() => list.dispatchEvent(end));
      expect(end.defaultPrevented).toBe(false);
      key('1');
      expect(outer).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener('keydown', outer);
    }
    key('Tab');
    expect(document.activeElement).toBe(close);
    key('Escape', { isComposing: true });
    expect(help()).toBeTruthy();
    key('Escape');
    expect(document.activeElement).toBe(opener);
  });

  it.each(['quiz', 'glossary', 'simplified', 'dbq', 'concept-sort', 'math'])('shows the %s group first, once, in the current theme', activeView => {
    act(() => root.render(React.createElement(palette, { ctx: { t: k => k }, activeView, theme: 'contrast' })));
    key('/', { ctrlKey: true });
    const groups = [...help().querySelectorAll('section')];
    expect(groups[0].getAttribute('data-shortcuts-context-group')).toBe(activeView);
    expect(help().classList.contains('bg-black')).toBe(true);
    expect(new Set(groups.map(g => g.querySelector('h3').textContent)).size).toBe(groups.length);
    expect(help().textContent).toContain('Open Search');
    expect(help().textContent).not.toContain('Quick Jump');
    expect(help().textContent).toContain('1 or 2 in review only');
    expect(help().textContent).toContain('answer in a flashcard quiz');
    expect(help().textContent).not.toContain('Shift + F');
    expect([...help().querySelectorAll('kbd')].every(k => k.dir === 'ltr')).toBe(true);
  });

  it('respects an empty Lesson Map context even with a quiz open behind it', () => {
    act(() => root.render(React.createElement(palette, { ctx: { t: k => k, activeView: 'quiz' }, activeView: '' })));
    key('/', { ctrlKey: true });
    expect(help().querySelector('[data-shortcuts-context-group]')).toBeNull();
    expect(help().querySelector('h3').textContent).toBe('Workspace');
  });

  it('uses translated actions and titles while retaining the actual key bindings', () => {
    render({ t: k => ({ 'shortcuts.title': 'Atajos de teclado', 'shortcuts.open_search': 'Abrir búsqueda' })[k] || k });
    key('/', { ctrlKey: true });
    expect(help().querySelector('h2').textContent).toBe('Atajos de teclado');
    expect(help().querySelector('dt').textContent).toBe('Abrir búsqueda');
    expect(help().querySelector('kbd').textContent).toBe('Ctrl+K · ⌘K');
  });

  it('recovers on the next request after a module load failure', async () => {
    const addToast = vi.fn();
    const ensure = vi.fn().mockRejectedValueOnce(new Error('offline')).mockImplementationOnce(async () => {
      window.AlloModules.KeyboardShortcutsModal = modal;
      return modal;
    });
    vi.stubGlobal('__alloEnsureLazyModule', ensure);
    delete window.AlloModules.KeyboardShortcutsModal;
    render({ addToast });
    key('/', { ctrlKey: true });
    await act(async () => { await Promise.resolve(); });
    expect(help()).toBeNull();
    expect(addToast).toHaveBeenCalledWith(expect.any(String), 'error');
    key('/', { ctrlKey: true });
    await act(async () => { await Promise.resolve(); });
    expect(help()).toBeTruthy();
    expect(ensure).toHaveBeenCalledTimes(2);
  });

  it('promotes the parked module and ignores a late response after dismissal', async () => {
    const promote = vi.fn();
    let done;
    const ensure = vi.fn((name, load) => {
      load();
      return new Promise(resolveModal => { done = resolveModal; });
    });
    vi.stubGlobal('__alloPromoteModule', promote);
    vi.stubGlobal('__alloEnsureLazyModule', ensure);
    delete window.AlloModules.KeyboardShortcutsModal;
    render();
    key('/', { ctrlKey: true });
    expect(promote).toHaveBeenCalledWith('MiscModals');
    key('Escape');
    await act(async () => {
      window.AlloModules.KeyboardShortcutsModal = modal;
      done(modal);
    });
    expect(help()).toBeNull();
  });
});
