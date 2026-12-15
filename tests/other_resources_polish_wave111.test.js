import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const ReactDOMClient = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;
const acorn = require('acorn');
const axe = require('axe-core');

const ROOT = process.cwd();
const MIRRORS = presentCopies([
  '',
  path.join('desktop', 'web-app', 'public'),
  path.join('desktop', 'web-app', 'build'),
  path.join('desktop', 'app-build'),
]);

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function assertFourWayParity(filename) {
  const hashes = MIRRORS.map((dir) => sha256(path.join(ROOT, dir, filename)));
  expect(new Set(hashes).size).toBe(1);
}

function countTypeProps(arg) {
  if (!arg) return 0;
  if (arg.type === 'ObjectExpression') {
    return arg.properties.filter(
      (p) => p.type === 'Property' && ((p.key.name || p.key.value) === 'type'),
    ).length;
  }
  if (arg.type === 'CallExpression' && arg.callee && arg.callee.name === '_extends') {
    return arg.arguments.reduce((acc, a) => acc + countTypeProps(a), 0);
  }
  return 0;
}

function auditModuleAst(filename) {
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script' });
  let reactBtnTotal = 0;
  let reactBtnUntyped = 0;
  let reactBtnDupType = 0;

  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (
      node.type === 'CallExpression' &&
      node.callee &&
      node.callee.type === 'MemberExpression' &&
      node.callee.object &&
      node.callee.object.name === 'React' &&
      node.callee.property &&
      node.callee.property.name === 'createElement' &&
      node.arguments[0] &&
      node.arguments[0].type === 'Literal' &&
      node.arguments[0].value === 'button'
    ) {
      reactBtnTotal += 1;
      const tc = countTypeProps(node.arguments[1]);
      if (tc === 0) reactBtnUntyped += 1;
      if (tc > 1) reactBtnDupType += 1;
    }
    for (const key of Object.keys(node)) {
      const val = node[key];
      if (Array.isArray(val)) val.forEach(walk);
      else if (val && typeof val.type === 'string') walk(val);
    }
  }
  walk(ast);
  return { code, reactBtnTotal, reactBtnUntyped, reactBtnDupType };
}

function loadModule(filename) {
  globalThis.React = window.React = React;
  window.AlloIcons = window.AlloIcons || new Proxy({}, { get: () => () => null });
  window.AlloModules = window.AlloModules || {};
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  // eslint-disable-next-line no-new-func
  new Function('window', 'document', 'React', code)(window, document, React);
}

async function runAxe(node) {
  let violations = [];
  await act(async () => {
    const result = await axe.run(node, {
      iframes: false,
      rules: {
        'color-contrast': { enabled: false },
        region: { enabled: false },
      },
    });
    violations = result.violations;
  });
  return violations;
}

const activeRoots = [];

afterEach(async () => {
  while (activeRoots.length) {
    const { root, host } = activeRoots.pop();
    await act(async () => {
      root.unmount();
    });
    host.remove();
  }
  for (const id of [
    'allo-sidebar-tabs-nav-a11y-css',
    'allo-global-level-up-a11y-css',
    'allo-udl-guide-button-a11y-css',
    'allo-xp-modal-a11y-css',
  ]) {
    document.getElementById(id)?.remove();
  }
  if (window.__alloFocusTrapStack) window.__alloFocusTrapStack.length = 0;
  if (window.__alloScrollLockState) {
    window.__alloScrollLockState.count = 0;
    document.body.style.overflow = '';
  }
  localStorage.clear();
  sessionStorage.clear();
});

describe('Wave 111 polish — SidebarTabsNav, GlobalLevelUpModal, UDLGuideButton, XPModal', () => {
  it('polishes view_sidebar_tabs_nav_module.js with scoped a11y CSS, modifier-safe arrow/Home/End keys, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_sidebar_tabs_nav_module.js');
    const ast = auditModuleAst('view_sidebar_tabs_nav_module.js');
    // Two tabs, two recovery actions, a checkpoint invitation and a return to Create, plus the three
    // WorkspacePaneTabs tabs (Create / Preview / Materials) that cf737513fd (2026-12-12) moved into this module.
    expect(ast.reactBtnTotal).toBe(9);
    for (const id of ['workspace-tab-create', 'workspace-tab-preview', 'workspace-tab-history']) {
      expect(ast.code, id).toContain(`id:"${id}"`);
    }
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      delete window.AlloModules?.SidebarTabsNav;
      loadModule('view_sidebar_tabs_nav_module.js');
      const { SidebarTabsNav } = window.AlloModules.SidebarTabsNav;

      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(
          React.Fragment,
          null,
          React.createElement(SidebarTabsNav, {
            activeSidebarTab: 'create',
            handleSetActiveSidebarTabToCreate: vi.fn(),
            isHistoryPulsing: true,
            setActiveSidebarTab: vi.fn(),
            setIsHistoryPulsing: vi.fn(),
            t: () => '',
          }),
          React.createElement('div', { id: 'sidebar-create-panel', role: 'tabpanel', 'aria-labelledby': 'tab-create' }, 'Create tools'),
          React.createElement('div', { id: 'sidebar-history-panel', role: 'tabpanel', 'aria-labelledby': 'tab-history', hidden: true }, 'History list'),
        ));
      });

      const styleEl = document.getElementById('allo-sidebar-tabs-nav-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-sidebar-tabs-nav="true"]')).toBeTruthy();

      const createTab = host.querySelector('#tab-create');
      const historyTab = host.querySelector('#tab-history');
      createTab.focus();
      // Alt+ArrowLeft / Ctrl+ArrowRight must NOT hijack browser history shortcuts
      const altLeft = new KeyboardEvent('keydown', { key: 'ArrowLeft', altKey: true, bubbles: true, cancelable: true });
      const ctrlRight = new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true, cancelable: true });
      await act(async () => {
        createTab.dispatchEvent(altLeft);
        createTab.dispatchEvent(ctrlRight);
      });
      expect(altLeft.defaultPrevented).toBe(false);
      expect(ctrlRight.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(createTab);

      await act(async () => {
        createTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      });
      expect(document.activeElement).toBe(historyTab);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_global_level_up_module.js with scoped a11y CSS, modifier/defaultPrevented-safe trap, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_global_level_up_module.js');
    const ast = auditModuleAst('view_global_level_up_module.js');
    expect(ast.reactBtnTotal).toBe(1);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      delete window.AlloModules?.GlobalLevelUpModal;
      loadModule('view_global_level_up_module.js');
      const { GlobalLevelUpModal } = window.AlloModules.GlobalLevelUpModal;
      const closeModal = vi.fn();

      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(GlobalLevelUpModal, {
          AnimatedNumber: ({ value }) => React.createElement('span', null, value),
          ConfettiExplosion: () => null,
          adventureState: { level: 5, xp: 60, xpToNextLevel: 100 },
          handleSetShowGlobalLevelUpToFalse: closeModal,
          t: (k, v) => ({
            'common.new_badge': 'New',
            'common.xp': 'XP',
            'feedback.level_up_title': 'Level Up!',
            'feedback.level_reached': `You reached level ${v?.level}`,
            'feedback.next_milestone': 'Next milestone',
            'feedback.continue_learning': 'Continue learning',
          }[k] || ''),
        }));
      });

      const styleEl = document.getElementById('allo-global-level-up-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-global-level-up="true"]')).toBeTruthy();

      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(closeModal).not.toHaveBeenCalled();

      const ctrlTabEvt = new KeyboardEvent('keydown', { key: 'Tab', ctrlKey: true, bubbles: true, cancelable: true });
      document.dispatchEvent(ctrlTabEvt);
      expect(ctrlTabEvt.defaultPrevented).toBe(false);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(closeModal).toHaveBeenCalledTimes(1);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_udl_guide_button_module.js with hook-free scoped a11y CSS, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_udl_guide_button_module.js');
    const ast = auditModuleAst('view_udl_guide_button_module.js');
    expect(ast.reactBtnTotal).toBe(1);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      delete window.AlloModules?.UDLGuideButton;
      loadModule('view_udl_guide_button_module.js');
      const { UDLGuideButton } = window.AlloModules.UDLGuideButton;

      // Direct non-React call must remain hook-free
      expect(() => UDLGuideButton({ showUDLGuide: false, t: (k) => k })).not.toThrow();

      const toggle = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(UDLGuideButton, {
          handleToggleShowUDLGuide: toggle,
          showUDLGuide: false,
          t: (k) => ({
            'sidebar.ai_guide': 'AI Guide & Assistant',
            'sidebar.ai_guide_sub_plain': 'Help choosing supports',
          }[k] || k),
        }));
      });

      const styleEl = document.getElementById('allo-udl-guide-button-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

      const btn = host.querySelector('button[data-udl-guide-button="true"]');
      expect(btn).toBeTruthy();
      await act(async () => { btn.click(); });
      expect(toggle).toHaveBeenCalledTimes(1);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_xp_modal_module.js with scoped a11y CSS, modifier-safe Escape/Tab trap, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_xp_modal_module.js');
    const ast = auditModuleAst('view_xp_modal_module.js');
    expect(ast.reactBtnTotal).toBe(3);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      delete window.AlloModules?.XPModal;
      loadModule('view_xp_modal_module.js');
      const { XPModal } = window.AlloModules.XPModal;
      const closeModal = vi.fn();

      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(XPModal, {
          currentLevelXP: 120,
          globalLevel: 3,
          globalPoints: 620,
          globalProgress: 48,
          globalXPNext: 250,
          handleSetShowXPModalToFalse: closeModal,
          pointHistory: [
            { id: '1', activity: 'Completed Quiz', points: 40, timestamp: Date.now() },
            { id: '2', activity: 'Vocabulary Match', points: 25, timestamp: Date.now() - 60000 },
          ],
          t: (k) => ({
            'common.close': 'Close level progress',
            'common.progress': 'Level progress',
            'common.xp': 'XP',
            'learner.level': 'Level',
            'student_dashboard.level_abbr': 'LVL',
            'student_dashboard.level_progress': 'Level Progress',
            'student_dashboard.total_xp': 'Total XP',
            'modals.xp_history': 'Recent Activity',
          }[k] || k),
        }));
      });

      const styleEl = document.getElementById('allo-xp-modal-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-xp-modal="true"]')).toBeTruthy();

      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(closeModal).not.toHaveBeenCalled();

      const ctrlTabEvt = new KeyboardEvent('keydown', { key: 'Tab', ctrlKey: true, bubbles: true, cancelable: true });
      document.dispatchEvent(ctrlTabEvt);
      expect(ctrlTabEvt.defaultPrevented).toBe(false);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(closeModal).toHaveBeenCalledTimes(1);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });
});
