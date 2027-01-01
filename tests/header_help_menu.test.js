// 2026-11-10: a teacher's "?" opens a short Help menu (explain the screen, the
// tour, past tips). The tour and tips were unlabelled icons in the expanded
// header only. Students keep the one-click Help Mode switch.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act, HeaderBar, root, host;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloRoleContext = React.createContext({});
  window.AlloActiveViewContext = React.createContext({ activeView: 'simplified' });
  window.AlloThemeContext = React.createContext({ theme: 'light', colorOverlay: 'none' });
  loadAlloModule(process.env.ALLO_HEADER_CANDIDATE || 'view_header_module.js');
  ({ HeaderBar } = window.AlloModules.HeaderBar);
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove(); root = null; host = null;
  localStorage.clear();
});

const TEACHER = { isTeacherMode: true, isIndependentMode: false, isParentMode: false };
const STUDENT = { isTeacherMode: false, isIndependentMode: false, isParentMode: false };

function mount(role, extra = {}, collapsed = true) {
  localStorage.setItem('allo_header_collapsed', collapsed ? 'true' : 'false');
  const base = { t: key => key, APP_CONFIG: {}, isStudentLinkMode: false, history: [], ...extra };
  // The expanded header also takes components from the host (AnimatedNumber and the like).
  const Blank = () => null;
  const props = new Proxy(base, { get: (o, k) => k in o ? o[k] : typeof k !== 'string' ? undefined : /^[A-Z][a-z]/.test(k) ? Blank : /^(set|handle|on|toggle|open|close|start|join|dismiss)/.test(k) ? () => {} : undefined });
  const Shell = () => React.createElement(window.AlloRoleContext.Provider, { value: role }, React.createElement(() => HeaderBar(props)));
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  act(() => root.render(React.createElement(Shell)));
}
const helpButton = () => host.querySelector('[data-help-menu-toggle]');
const menu = () => host.querySelector('[data-help-menu]');

describe('teacher Help menu, compact header', () => {
  it('"?" opens three labelled rows and does not switch Help Mode on by itself', () => {
    const handleToggleIsHelpMode = vi.fn();
    mount(TEACHER, { handleToggleIsHelpMode });
    expect(menu()).toBeNull();
    expect(helpButton().getAttribute('aria-label')).toBe('Help');
    expect(helpButton().getAttribute('aria-expanded')).toBe('false');
    act(() => helpButton().click());
    expect(menu()).not.toBeNull();
    expect(helpButton().getAttribute('aria-expanded')).toBe('true');
    const rows = Array.from(menu().querySelectorAll('button')).map(b => b.textContent);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toContain('What does this do?');
    expect(rows[1]).toContain('Take the app tour');
    expect(rows[2]).toContain('Past tips and messages');
    expect(handleToggleIsHelpMode).not.toHaveBeenCalled();
    expect(document.activeElement, 'focus moves into the menu').toBe(menu().querySelector('button'));
  });

  it('"What does this do?" turns Help Mode on and closes the menu', () => {
    const handleToggleIsHelpMode = vi.fn();
    mount(TEACHER, { handleToggleIsHelpMode });
    act(() => helpButton().click());
    act(() => menu().querySelector('[data-help-menu-explain]').click());
    expect(handleToggleIsHelpMode).toHaveBeenCalledTimes(1);
    expect(menu()).toBeNull();
  });

  it('the tour row starts the tour at step 0', () => {
    const setRunTour = vi.fn(), setTourStep = vi.fn();
    mount(TEACHER, { setRunTour, setTourStep });
    act(() => helpButton().click());
    act(() => menu().querySelector('[data-help-menu-tour]').click());
    expect(setTourStep).toHaveBeenCalledWith(0);
    expect(setRunTour).toHaveBeenCalledWith(true);
    expect(menu()).toBeNull();
  });

  it('the tips row opens the tips and messages log', () => {
    const handleSetShowHintsModalToTrue = vi.fn();
    mount(TEACHER, { handleSetShowHintsModalToTrue });
    act(() => helpButton().click());
    act(() => menu().querySelector('[data-help-menu-tips]').click());
    expect(handleSetShowHintsModalToTrue).toHaveBeenCalledTimes(1);
    expect(menu()).toBeNull();
  });

  it('with Help Mode on, one click on "?" turns it off and opens no menu', () => {
    const handleToggleIsHelpMode = vi.fn();
    mount(TEACHER, { handleToggleIsHelpMode, isHelpMode: true });
    expect(helpButton().getAttribute('aria-label')).toBe('help_mode.deactivate');
    act(() => helpButton().click());
    expect(handleToggleIsHelpMode).toHaveBeenCalledTimes(1);
    expect(menu()).toBeNull();
  });

  it('Escape closes the menu and returns focus to "?"', () => {
    mount(TEACHER);
    act(() => helpButton().click());
    act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    expect(menu()).toBeNull();
    expect(document.activeElement).toBe(helpButton());
  });

  it('keeps a large Help menu on screen after the toolbar wraps and can scroll in landscape', () => {
    mount(TEACHER);
    act(() => helpButton().click());
    const panel = menu();
    const anchor = panel.parentElement;
    // jsdom has no layout. Model a 17.5rem menu at 24px next to a wrapped trigger.
    let x = 30;
    const y = window.innerHeight - 135;
    anchor.getBoundingClientRect = () => ({ left: x, right: x + 89, top: y, bottom: y + 44, height: 44 });
    panel.getBoundingClientRect = () => ({ width: 420 });
    act(() => window.dispatchEvent(new Event('resize')));
    expect(x + parseFloat(panel.style.left)).toBeGreaterThanOrEqual(0);
    expect(panel.style.overflowY).toBe('auto');
    expect(y + parseFloat(panel.style.top) + parseFloat(panel.style.maxHeight)).toBeLessThan(window.innerHeight);

    x = window.innerWidth - 100;
    anchor.style.direction = 'rtl';
    act(() => window.dispatchEvent(new Event('resize')));
    expect(x + parseFloat(panel.style.left) + 420).toBeLessThanOrEqual(window.innerWidth);
    expect(document.activeElement).toBe(panel.querySelector('button'));
  });

  it('a click elsewhere closes the menu', () => {
    mount(TEACHER);
    act(() => helpButton().click());
    act(() => { document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); });
    expect(menu()).toBeNull();
  });

  // 2026-11-23: hiding AlloBot left no labelled way back in the compact header. Its
  // toggle is an icon in the expanded header only, so the menu offers it while hidden.
  it('offers "Show AI Assistant" only while AlloBot is hidden', () => {
    mount(TEACHER, { isBotVisible: true });
    act(() => helpButton().click());
    expect(menu().querySelector('[data-help-menu-bot]')).toBeNull();
    expect(menu().querySelectorAll('button')).toHaveLength(3);
    act(() => root.unmount()); host.remove(); root = null;

    const handleToggleIsBotVisible = vi.fn();
    mount(TEACHER, { isBotVisible: false, handleToggleIsBotVisible });
    act(() => helpButton().click());
    const rows = Array.from(menu().querySelectorAll('button'));
    expect(rows).toHaveLength(4);
    const row = menu().querySelector('[data-help-menu-bot]');
    expect(row).toBe(rows[3]);
    expect(row.textContent).toBe('Show AI Assistant');
    expect(row.className).toBe(rows[0].className);
    act(() => row.click());
    expect(handleToggleIsBotVisible).toHaveBeenCalledTimes(1);
    expect(menu(), 'the menu closes').toBeNull();
    expect(document.activeElement, 'focus returns to "?" instead of falling to the page').toBe(helpButton());
  });

  it('the dot shows on "?" only when there are tips or messages to read again', () => {
    mount(TEACHER, { hintHistory: [], toastHistoryCount: 0 });
    expect(host.querySelector('[data-help-dot]')).toBeNull();
    act(() => root.unmount()); host.remove(); root = null;
    mount(TEACHER, { hintHistory: [], toastHistoryCount: 2 });
    expect(host.querySelector('[data-help-dot]')).not.toBeNull();
  });
});

describe('students', () => {
  it('"?" stays a one-click Help Mode switch with no menu', () => {
    const handleToggleIsHelpMode = vi.fn();
    mount(STUDENT, { handleToggleIsHelpMode, hintHistory: [{}] });
    expect(helpButton().getAttribute('aria-label')).toBe('help_mode.activate');
    expect(helpButton().hasAttribute('aria-expanded')).toBe(false);
    expect(host.querySelector('[data-help-dot]')).toBeNull();
    act(() => helpButton().click());
    expect(handleToggleIsHelpMode).toHaveBeenCalledTimes(1);
    expect(menu()).toBeNull();
  });

  it('uses a concise visible Help label in the expanded mobile header while preserving the full aria-label', () => {
    mount(STUDENT, { isHelpMode: false }, false);
    expect(helpButton().querySelector('.allo-expanded-help-label').textContent).toBe('Help');
    expect(helpButton().getAttribute('aria-label')).toBe('help_mode.activate');
    act(() => root.unmount()); host.remove(); root = null;
    mount(STUDENT, { isHelpMode: true }, false);
    expect(helpButton().querySelector('.allo-expanded-help-label').textContent).toBe('Help');
    expect(helpButton().getAttribute('aria-label')).toBe('help_mode.deactivate');
  });
});

describe('expanded header', () => {
  it('has the same menu, keeps Start & setup, and no longer has the two loose icons', () => {
    const handleSetShowHintsModalToTrue = vi.fn();
    mount(TEACHER, { handleSetShowHintsModalToTrue }, false);
    expect(host.querySelector('[data-compact-help-toggle]'), 'expanded header is mounted').toBeNull();
    expect(host.querySelector('[data-help-key="header_rerun_wizard"]')).not.toBeNull();
    expect(host.querySelector('[data-help-key="hints_recall"]')).toBeNull();
    expect(host.querySelector('[data-help-key="header_tour_start"]')).toBeNull();
    act(() => helpButton().click());
    expect(menu().querySelectorAll('button')).toHaveLength(3);
    act(() => menu().querySelector('[data-help-key="hints_recall"]').click());
    expect(handleSetShowHintsModalToTrue).toHaveBeenCalledTimes(1);
  });

  it('keeps its own AlloBot toggle, so the Help menu does not repeat it', () => {
    mount(TEACHER, { isBotVisible: false }, false);
    const toggle = host.querySelector('[data-help-key="header_bot_toggle"]');
    expect(toggle).not.toBeNull();
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    act(() => helpButton().click());
    expect(menu().querySelector('[data-help-menu-bot]')).toBeNull();
    expect(menu().querySelectorAll('button')).toHaveLength(3);
  });

  it('supports RTL arrow, Home, and End navigation across More sections', () => {
    mount(TEACHER, {}, false);
    const nav = host.querySelector('.allo-more-nav');
    const shell = host.querySelector('.allo-expanded-shell');
    const btn = (id) => nav.querySelector(`[data-more-section="${id}"]`);
    nav.style.direction = 'rtl';
    expect(shell.getAttribute('data-more-current')).toBe('tools');
    act(() => {
      btn('tools').focus();
      btn('tools').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    });
    expect(shell.getAttribute('data-more-current')).toBe('reading');
    expect(document.activeElement).toBe(btn('reading'));
    act(() => {
      btn('reading').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    });
    expect(shell.getAttribute('data-more-current')).toBe('tools');
    expect(document.activeElement).toBe(btn('tools'));
    act(() => {
      btn('tools').dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    });
    expect(shell.getAttribute('data-more-current')).toBe('setup');
    expect(document.activeElement).toBe(btn('setup'));
    act(() => {
      btn('setup').dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    });
    expect(shell.getAttribute('data-more-current')).toBe('tools');
    expect(document.activeElement).toBe(btn('tools'));
    // Two-row 2x2 grid: ArrowDown moves by 2 columns.
    Object.defineProperty(btn('tools'), 'offsetTop', { value: 0, configurable: true });
    Object.defineProperty(btn('reading'), 'offsetTop', { value: 0, configurable: true });
    Object.defineProperty(btn('language'), 'offsetTop', { value: 48, configurable: true });
    Object.defineProperty(btn('setup'), 'offsetTop', { value: 48, configurable: true });
    act(() => {
      btn('tools').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    });
    expect(shell.getAttribute('data-more-current')).toBe('language');
    expect(document.activeElement).toBe(btn('language'));
  });

  it('reveals every group simultaneously during the tour without losing the active tab choice', () => {
    mount(TEACHER, { tourRevealHeader: true }, false);
    const shell = host.querySelector('.allo-expanded-shell');
    expect(shell.getAttribute('data-more-current')).toBe('all');
    expect(host.querySelector('.allo-more-nav')).toBeNull();
    for (const pane of ['tools', 'reading', 'language', 'setup']) {
      expect(host.querySelector(`[data-more-pane="${pane}"]`), `missing pane ${pane}`).not.toBeNull();
    }
  });

  it('moves focus to the collapse toggle when More navigation hides on resize and switches pane on focus capture', () => {
    mount(TEACHER, {}, false);
    const nav = host.querySelector('.allo-more-nav');
    const shell = host.querySelector('.allo-expanded-shell');
    const setupBtn = nav.querySelector('[data-more-section="setup"]');
    const collapseBtn = host.querySelector('[data-help-key="header_settings_toggle"]');
    setupBtn.focus();
    nav.checkVisibility = () => false;
    act(() => {
      setupBtn.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
    });
    expect(document.activeElement).toBe(collapseBtn);
    act(() => {
      host.querySelector('[data-help-key="header_settings_theme"]').focus();
    });
    expect(shell.getAttribute('data-more-current')).toBe('reading');
  });

  it('keeps a tall Documents panel inside a short landscape viewport with a scrollable list', () => {
    const prevW = window.innerWidth, prevH = window.innerHeight;
    Object.defineProperty(window, 'innerWidth', { value: 568, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 320, configurable: true });
    try {
      mount(TEACHER, { showExportMenu: true }, false);
      const dialog = document.querySelector('[aria-labelledby="header-documents-dialog-title"]');
      expect(dialog).not.toBeNull();
      expect(dialog.className).toContain('allo-header-sheet');
      const scrollBody = dialog.querySelector('.allo-sheet-scroll');
      expect(scrollBody).not.toBeNull();
      expect(scrollBody.className).toContain('allo-sheet-list');
      const closeBtn = dialog.querySelector('[aria-label="common.close"]');
      expect(closeBtn).not.toBeNull();
      expect(scrollBody.contains(closeBtn)).toBe(false);
      Object.defineProperty(dialog, 'offsetWidth', { value: 384, configurable: true });
      Object.defineProperty(dialog, 'scrollHeight', { value: 640, configurable: true });
      act(() => window.dispatchEvent(new Event('resize')));
      expect(parseFloat(dialog.style.maxHeight)).toBeLessThanOrEqual(296);
      expect(dialog.style.overflowY).toBe('auto');
      expect(dialog.style.translate).toBe('0 -50%');
    } finally {
      Object.defineProperty(window, 'innerWidth', { value: prevW, configurable: true });
      Object.defineProperty(window, 'innerHeight', { value: prevH, configurable: true });
    }
  });

  it('exposes a visible Command Palette trigger for teachers in compact and expanded headers', () => {
    const opened = vi.fn();
    const promote = vi.fn();
    window.__alloPromoteModule = promote;
    window.addEventListener('alloflow:open-command-palette', opened);
    try {
      mount(TEACHER, {}, true);
      const compactBtn = host.querySelector('[data-header-command-palette]');
      expect(compactBtn).not.toBeNull();
      expect(host.querySelectorAll('[data-header-command-palette], [data-help-key="header_quick_jump"]')).toHaveLength(1);
      expect(compactBtn.getAttribute('data-help-key')).toBe('header_command_palette');
      expect(compactBtn.getAttribute('aria-keyshortcuts')).toBe('Control+K Meta+K');
      act(() => compactBtn.click());
      expect(promote).toHaveBeenCalledWith('AlloCommands');
      expect(opened).toHaveBeenCalledTimes(1);

      act(() => root.unmount());
      host.remove(); root = null; host = null;
      mount(TEACHER, {}, false);
      const expandedBtn = host.querySelector('[data-header-command-palette]');
      expect(expandedBtn).not.toBeNull();
      act(() => expandedBtn.click());
      expect(opened).toHaveBeenCalledTimes(2);
    } finally {
      window.removeEventListener('alloflow:open-command-palette', opened);
      delete window.__alloPromoteModule;
    }
  });

  it('hides Re-run Setup Wizard from Family and Independent modes inside Start & setup', () => {
    mount({ isTeacherMode: true, isParentMode: true, isIndependentMode: false }, {}, true);
    act(() => host.querySelector('[data-help-key="header_rerun_wizard"]').click());
    expect(document.querySelector('[data-help-key="header_quickstart_setup"]')).toBeNull();

    act(() => root.unmount());
    host.remove(); root = null; host = null;
    mount({ isTeacherMode: true, isParentMode: false, isIndependentMode: true }, {}, true);
    act(() => host.querySelector('[data-help-key="header_rerun_wizard"]').click());
    expect(document.querySelector('[data-help-key="header_quickstart_setup"]')).toBeNull();

    act(() => root.unmount());
    host.remove(); root = null; host = null;
    mount(TEACHER, {}, true);
    act(() => host.querySelector('[data-help-key="header_rerun_wizard"]').click());
    expect(document.querySelector('[data-help-key="header_quickstart_setup"]')).not.toBeNull();
  });
});
