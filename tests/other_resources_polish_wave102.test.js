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
      node.callee.property &&
      node.callee.property.name === 'createElement' &&
      node.arguments[0] &&
      node.arguments[0].type === 'Literal'
    ) {
      const obj = node.callee.object && node.callee.object.name;
      const tag = node.arguments[0].value;
      const props = node.arguments[1];
      if (tag === 'button' && obj !== 'document' && obj !== 'idoc') {
        reactBtnTotal += 1;
        const tc = countTypeProps(props);
        if (tc === 0) reactBtnUntyped += 1;
        if (tc > 1) reactBtnDupType += 1;
      }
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
  window.__alloShared = window.__alloShared || new Proxy({}, {
    get: (_target, prop) => (typeof prop === 'string' && /^[A-Z]/.test(prop) ? () => null : undefined),
  });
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
    'allo-famann-a11y-css',
    'allo-student-interaction-a11y-css',
    'allo-mtss-triage-a11y-css',
    'allo-cold-path-surfaces-a11y-css',
  ]) {
    document.getElementById(id)?.remove();
  }
  if (window.__alloFocusTrapStack) window.__alloFocusTrapStack.length = 0;
  if (window.__alloScrollLockState) {
    window.__alloScrollLockState.count = 0;
    document.body.style.overflow = '';
  }
});

describe('Wave 102 polish — FamilyAnnouncements, StudentInteraction, MtssTriage, ColdPathSurfaces', () => {
  it('polishes family_announcements_module.js with scoped a11y CSS, modifier-safe Escape/tablist guards, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('family_announcements_module.js');
    const ast = auditModuleAst('family_announcements_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(15);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('family_announcements_module.js');
      const { FamilyAnnouncementsPanel } = window.AlloModules.FamilyAnnouncements;
      const onClose = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(FamilyAnnouncementsPanel, {
          onClose,
          addToast: () => {},
          t: (key) => key,
        }));
      });

      const styleEl = document.getElementById('allo-famann-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

      const wrapper = host.querySelector('[data-famann-root="true"]');
      expect(wrapper).toBeTruthy();
      const composeTab = host.querySelector('#famann-tab-compose');
      expect(composeTab?.getAttribute('aria-selected')).toBe('true');

      // Ctrl+ArrowRight must NOT switch tabs; plain ArrowRight switches to Saved
      await act(async () => {
        composeTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(host.querySelector('#famann-tab-compose')?.getAttribute('aria-selected')).toBe('true');
      await act(async () => {
        composeTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      });
      expect(host.querySelector('#famann-tab-saved')?.getAttribute('aria-selected')).toBe('true');

      // Ctrl+Escape must NOT close the dialog
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(onClose).not.toHaveBeenCalled();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      // Plain Escape closes the dialog
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes student_interaction_module.js with scoped a11y CSS, modifier-safe dialog guards, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('student_interaction_module.js');
    const ast = auditModuleAst('student_interaction_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(15);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('student_interaction_module.js');
      const { StudentSubmitModal, DraftFeedbackInterface } = window.AlloModules;
      const onClose = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      const langValue = {
        t: (key) => {
          if (key === 'codenames.adjectives') return ['Bright', 'Calm'];
          if (key === 'codenames.animals') return ['Otter', 'Falcon'];
          return key;
        },
      };
      const LangCtx = window.AlloLanguageContext;
      const wrapLang = (el) => (LangCtx ? React.createElement(LangCtx.Provider, { value: langValue }, el) : el);

      await act(async () => {
        root.render(wrapLang(React.createElement(StudentSubmitModal, {
          isOpen: true,
          onClose,
          onSubmit: async () => ({ ok: true, delivery: 'download' }),
          history: [{ type: 'quiz' }, { type: 'simplified' }],
          currentNickname: 'Bright Otter',
        })));
      });
      await act(async () => {
        await new Promise((r) => setTimeout(r, 10));
      });

      const styleEl = document.getElementById('allo-student-interaction-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-student-interaction="true"]')).toBeTruthy();

      const dialog = host.querySelector('[role="dialog"]');
      expect(dialog).toBeTruthy();

      // Modifier-chorded Escape must NOT close the dialog
      await act(async () => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', altKey: true, bubbles: true, cancelable: true }));
      });
      expect(onClose).not.toHaveBeenCalled();

      const submitViolations = await runAxe(host);
      expect(submitViolations).toEqual([]);

      // Plain Escape closes the dialog
      await act(async () => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(onClose).toHaveBeenCalledTimes(1);

      // Also verify DraftFeedbackInterface mounts with scoped wrapper + 0 axe violations
      await act(async () => {
        root.render(wrapLang(React.createElement(DraftFeedbackInterface, {
          status: 'writing',
          rubricCriteria: ['Clear claim', 'Supporting evidence'],
          draftText: 'Photosynthesis converts light energy into chemical energy.',
          setDraftText: () => {},
          onSubmit: () => {},
          onCancel: () => {},
          draftCount: 1,
        })));
      });
      expect(host.querySelector('[data-student-interaction="true"]')).toBeTruthy();
      const draftViolations = await runAxe(host);
      expect(draftViolations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes mtss_triage_module.js with scoped a11y CSS, modifier-safe Escape/tablist guards, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('mtss_triage_module.js');
    const ast = auditModuleAst('mtss_triage_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(14);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('mtss_triage_module.js');
      const { MtssTriagePanel } = window.AlloModules.MtssTriage;
      const onClose = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(MtssTriagePanel, {
          onClose,
          addToast: () => {},
          t: () => '',
        }));
      });

      const styleEl = document.getElementById('allo-mtss-triage-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-mtss-triage="true"]')).toBeTruthy();

      const screenTab = host.querySelector('#mtss-tab-screen');
      expect(screenTab?.getAttribute('aria-selected')).toBe('true');

      // Ctrl+ArrowRight must NOT switch tabs; plain ArrowRight switches to Groups
      await act(async () => {
        screenTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(host.querySelector('#mtss-tab-screen')?.getAttribute('aria-selected')).toBe('true');
      await act(async () => {
        screenTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      });
      expect(host.querySelector('#mtss-tab-groups')?.getAttribute('aria-selected')).toBe('true');

      // Ctrl+Escape must NOT close the dialog
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(onClose).not.toHaveBeenCalled();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      // Plain Escape closes the dialog
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_cold_path_surfaces_module.js across all 3 views with scoped a11y CSS, modifier-safe Escape, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_cold_path_surfaces_module.js');
    const ast = auditModuleAst('view_cold_path_surfaces_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(12);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_cold_path_surfaces_module.js');
      const { AiBackendSettingsView, LmsAuditBannerView, ReadThisPagePanelView } = window.AlloModules;
      const Icon = () => null;
      const setShowAIBackendModal = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(AiBackendSettingsView, {
          GEMINI_MODELS: [],
          Settings: Icon,
          X: Icon,
          _isCanvasEnv: false,
          openCanvasRecoveryManager: () => {},
          setShowAIBackendModal,
          t: () => '',
        }));
      });
      await act(async () => {
        await new Promise((r) => setTimeout(r, 10));
      });

      const styleEl = document.getElementById('allo-cold-path-surfaces-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

      const backdrop = host.querySelector('[data-cold-path-surface="true"]');
      expect(backdrop).toBeTruthy();

      // Ctrl+Escape must NOT dismiss the modal; plain Escape DOES
      await act(async () => {
        backdrop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(setShowAIBackendModal).not.toHaveBeenCalled();

      const aiViolations = await runAxe(host);
      expect(aiViolations).toEqual([]);

      await act(async () => {
        backdrop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(setShowAIBackendModal).toHaveBeenCalledWith(false);

      // Verify LmsAuditBannerView & ReadThisPagePanelView mount cleanly with scoped attribute + 0 axe violations
      await act(async () => {
        root.render(React.createElement(React.Fragment, null,
          React.createElement(LmsAuditBannerView, {
            addToast: () => {},
            lmsAuditUrls: ['https://canvas.example.edu/files/syllabus.pdf'],
            setLmsAuditUrls: () => {},
            t: () => '',
          }),
          React.createElement(ReadThisPagePanelView, {
            Ear: Icon,
            _readThisPageItemAt: () => {},
            closeReadThisPage: () => {},
            focusNarrationEnabled: false,
            getReadableContent: () => [{ type: 'heading', text: 'Unit Overview' }],
            readAllReadThisPage: () => {},
            rtpCurrentIndex: 0,
            rtpPlaybackState: 'idle',
            setFocusNarrationEnabled: () => {},
            stopReadThisPage: () => {},
            t: () => '',
            theme: 'dark',
          }),
        ));
      });
      expect(host.querySelectorAll('[data-cold-path-surface="true"]').length).toBe(2);
      const comboViolations = await runAxe(host);
      expect(comboViolations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });
});
