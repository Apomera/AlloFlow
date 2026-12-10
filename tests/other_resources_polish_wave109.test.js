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
const HOSTS = [
  'AlloFlowANTI.txt',
  path.join('desktop', 'web-app', 'src', 'AlloFlowANTI.txt'),
  path.join('desktop', 'web-app', 'src', 'App.jsx'),
];

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function assertFourWayParity(filename) {
  const hashes = MIRRORS.map((dir) => sha256(path.join(ROOT, dir, filename)));
  expect(new Set(hashes).size).toBe(1);
  return hashes[0];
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
    'allo-ui-language-selector-a11y-css',
    'allo-student-join-panel-a11y-css',
    'allo-prompt-dialog-a11y-css',
  ]) {
    document.getElementById(id)?.remove();
  }
  if (window.__alloFocusTrapStack) window.__alloFocusTrapStack.length = 0;
  if (window.__alloScrollLockState) {
    window.__alloScrollLockState.count = 0;
    document.body.style.overflow = '';
  }
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
});

describe('Wave 109 polish — UiLanguageSelector, StudentJoinPanel, PromptDialog, SpotlightTourView', () => {
  it('polishes ui_language_selector_module.js with scoped a11y CSS, aria-valuetext progressbar, modifier-safe keys, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('ui_language_selector_module.js');
    const ast = auditModuleAst('ui_language_selector_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(4);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      json: async () => ({ available: [{ display: 'French', endonym: 'Français' }] }),
    })));
    try {
      const LangCtx = React.createContext({});
      window.AlloLanguageContext = LangCtx;
      delete window.AlloModules?.UILanguageSelector;
      loadModule('ui_language_selector_module.js');
      const UiLanguageSelector = window.AlloModules.UILanguageSelector;

      const setUiLanguage = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      const baseCtx = {
        t: (k) => k,
        currentUiLanguage: 'French',
        setUiLanguage,
        isTranslating: false,
        progress: 64,
        statusMessage: 'Translating interface...',
        regenerateLanguage: vi.fn(),
        exportLanguagePack: vi.fn(),
        importLanguagePack: vi.fn(),
      };

      await act(async () => {
        root.render(React.createElement(LangCtx.Provider, { value: baseCtx }, React.createElement(UiLanguageSelector)));
      });

      const styleEl = document.getElementById('allo-ui-language-selector-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-ui-language-selector="true"]')).toBeTruthy();

      // Modifier-safe Enter on manual input
      const manualInput = host.querySelector('input[type="text"]');
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(manualInput, 'French');
        manualInput.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await act(async () => {
        manualInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
        manualInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, bubbles: true, cancelable: true }));
      });
      expect(setUiLanguage).not.toHaveBeenCalled();

      const pickerViolations = await runAxe(host);
      expect(pickerViolations).toEqual([]);

      await act(async () => {
        manualInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      });
      expect(setUiLanguage).toHaveBeenCalledWith('French');

      // Translating progressbar state with aria-valuetext
      await act(async () => {
        root.render(React.createElement(
          LangCtx.Provider,
          { value: { ...baseCtx, isTranslating: true, progress: 64 } },
          React.createElement(UiLanguageSelector),
        ));
      });
      expect(host.querySelector('[data-ui-language-selector="true"]')).toBeTruthy();
      const progressbar = host.querySelector('[role="progressbar"]');
      expect(progressbar).toBeTruthy();
      expect(progressbar.getAttribute('aria-valuenow')).toBe('64');
      expect(progressbar.getAttribute('aria-valuetext')).toBe('64%');

      const translatingViolations = await runAxe(host);
      expect(translatingViolations).toEqual([]);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_student_join_panel_module.js with scoped a11y CSS, modifier-safe code input keys, 4-way parity, live ?v= pin sync, and 0 axe/console errors', async () => {
    const hash = assertFourWayParity('view_student_join_panel_module.js');
    const sha8 = hash.slice(0, 8);
    for (const hostFile of HOSTS) {
      const content = fs.readFileSync(path.join(ROOT, hostFile), 'utf8');
      expect(content, `${hostFile} should carry live ?v=${sha8}`).toContain(`view_student_join_panel_module.js?v=${sha8}`);
    }

    const ast = auditModuleAst('view_student_join_panel_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(6);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      delete window.AlloModules?.StudentJoinPanel;
      loadModule('view_student_join_panel_module.js');
      const { StudentJoinPanel } = window.AlloModules.StudentJoinPanel;
      const joinClassSession = vi.fn(() => Promise.resolve());
      const setJoinCodeInput = vi.fn();
      const minimize = vi.fn();

      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      const dict = {
        'common.minimize': 'Minimize join panel',
        'session.join_panel_title': 'Join Class Session',
        'session.join_instructions': 'Enter your teacher 5-character code.',
        'session.host_id_optional': 'Host ID (optional)',
        'session.default_prefix': 'Default:',
        'common.enter_join_code_input': 'Class join code',
        'session.code_placeholder': 'ABCDE',
        'session.join_action': 'Join Session',
      };

      await act(async () => {
        root.render(React.createElement(StudentJoinPanel, {
          appId: 'alloflow-default',
          isJoinPanelExpanded: true,
          handleSetIsJoinPanelExpandedToFalse: minimize,
          handleSetIsJoinPanelExpandedToTrue: vi.fn(),
          joinAppIdInput: '',
          setJoinAppIdInput: vi.fn(),
          joinCodeInput: 'AB123',
          setJoinCodeInput,
          joinClassSession,
          t: (k) => dict[k] || k,
        }));
      });

      const styleEl = document.getElementById('allo-student-join-panel-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-student-join-panel="true"]')).toBeTruthy();

      const clearBtn = host.querySelector('button[aria-label="Clear join code"]');
      expect(clearBtn).toBeTruthy();
      expect(clearBtn.querySelector('span[aria-hidden="true"]')?.textContent).toBe('×');

      const codeInput = host.querySelector('#student-join-code');
      // Modified Enter/Escape must not trigger join or clear
      await act(async () => {
        codeInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
        codeInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, bubbles: true, cancelable: true }));
        codeInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(joinClassSession).not.toHaveBeenCalled();
      expect(setJoinCodeInput).not.toHaveBeenCalled();
      expect(minimize).not.toHaveBeenCalled();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      await act(async () => {
        codeInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(setJoinCodeInput).toHaveBeenCalledWith('');

      await act(async () => {
        codeInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      });
      expect(joinClassSession).toHaveBeenCalledWith('AB123');

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_prompt_dialog_module.js with scoped a11y CSS, modifier/defaultPrevented-safe trap, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_prompt_dialog_module.js');
    const ast = auditModuleAst('view_prompt_dialog_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(5);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      delete window.AlloModules?.PromptDialog;
      loadModule('view_prompt_dialog_module.js');
      const { PromptDialog } = window.AlloModules.PromptDialog;
      const onCancel = vi.fn();
      const onSubmit = vi.fn();
      const setPromptDialog = vi.fn();

      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(PromptDialog, {
          promptDialog: {
            title: 'Rename Section',
            message: 'Provide a concise section heading.',
            defaultValue: 'Water Cycle',
            confirmText: 'Save',
            cancelText: 'Cancel',
            onSubmit,
            onCancel,
          },
          setPromptDialog,
          t: () => '',
        }));
      });

      const styleEl = document.getElementById('allo-prompt-dialog-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-prompt-dialog="true"]')).toBeTruthy();

      // Ctrl+Escape and Ctrl+Tab must NOT dismiss or trap
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(onCancel).not.toHaveBeenCalled();

      const ctrlTabEvt = new KeyboardEvent('keydown', { key: 'Tab', ctrlKey: true, bubbles: true, cancelable: true });
      document.dispatchEvent(ctrlTabEvt);
      expect(ctrlTabEvt.defaultPrevented).toBe(false);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(onCancel).toHaveBeenCalledTimes(1);
      expect(setPromptDialog).toHaveBeenCalledWith(null);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_spotlight_tour_module.js with scoped a11y CSS, sequential h3->h4 heading order, modifier-safe Escape, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_spotlight_tour_module.js');
    const ast = auditModuleAst('view_spotlight_tour_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(4);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      delete window.AlloModules?.SpotlightTourView;
      loadModule('view_spotlight_tour_module.js');
      const SpotlightTourView = window.AlloModules.SpotlightTourView;
      const setIsSpotlightMode = vi.fn();
      const setSpotlightMessage = vi.fn();

      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(SpotlightTourView, {
          t: (k, o) => (o && o.defaultValue) || k,
          theme: 'light',
          tourRect: { top: 120, left: 100, right: 320, bottom: 180, width: 220, height: 60 },
          spotlightMessage: {
            title: 'Keyboard Help',
            text: 'Use the highlighted control.\n### Quick Tip\n- Press Enter to run.',
          },
          spotlightOpenTimeRef: { current: 0 },
          setIsSpotlightMode,
          setSpotlightMessage,
          onOpenInTour: vi.fn(),
        }));
      });

      const styleEl = host.querySelector('style');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('#spotlight-message-panel');
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 2px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

      // Sequential heading order: h3 title -> h4 subheading (no h5 skip)
      expect(host.querySelector('h3#spotlight-message-title')).toBeTruthy();
      expect(host.querySelector('#spotlight-message-body h4')?.textContent).toBe('Quick Tip');
      expect(host.querySelector('#spotlight-message-body h5')).toBeNull();

      // Ctrl+Escape must NOT dismiss
      const panel = host.querySelector('#spotlight-message-panel');
      await act(async () => {
        panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(setIsSpotlightMode).not.toHaveBeenCalled();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      await act(async () => {
        panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(setIsSpotlightMode).toHaveBeenCalledWith(false);
      expect(setSpotlightMessage).toHaveBeenCalledWith('');

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });
});
