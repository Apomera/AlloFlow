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
    'allo-storybook-export-modal-a11y-css',
    'allo-research-hub-educator-a11y-css',
    'allo-confirm-dialog-a11y-css',
    'allo-kokoro-offer-modal-a11y-css',
  ]) {
    document.getElementById(id)?.remove();
  }
  if (window.__alloFocusTrapStack) window.__alloFocusTrapStack.length = 0;
  if (window.__alloScrollLockState) {
    window.__alloScrollLockState.count = 0;
    document.body.style.overflow = '';
  }
  delete window.ResearchHub;
  localStorage.clear();
  sessionStorage.clear();
});

describe('Wave 110 polish — StorybookExportModal, ResearchHubEducator, ConfirmDialog, KokoroOfferModal', () => {
  it('polishes view_storybook_export_modal_module.js with scoped a11y CSS, aria-valuetext progress, modifier-safe trap, 4-way parity, live ?v= pin sync, and 0 axe/console errors', async () => {
    const hash = assertFourWayParity('view_storybook_export_modal_module.js');
    const sha8 = hash.slice(0, 8);
    for (const hostFile of HOSTS) {
      const content = fs.readFileSync(path.join(ROOT, hostFile), 'utf8');
      expect(content, `${hostFile} should carry live ?v=${sha8}`).toContain(`view_storybook_export_modal_module.js?v=${sha8}`);
    }

    const ast = auditModuleAst('view_storybook_export_modal_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(3);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      delete window.AlloModules?.StorybookExportModal;
      loadModule('view_storybook_export_modal_module.js');
      const { StorybookExportModal } = window.AlloModules.StorybookExportModal;

      let resolveExport;
      const handleExportStorybook = vi.fn(({ onProgress }) => new Promise((resolve) => {
        onProgress({ phase: 'narration', completed: 3, total: 10, message: 'Preparing narration…' });
        resolveExport = resolve;
      }));
      const closeModal = vi.fn();
      const setModalOpen = vi.fn();

      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(StorybookExportModal, {
          handleExportStorybook,
          handleSetShowStorybookExportModalToFalse: closeModal,
          isProcessing: false,
          setShowStorybookExportModal: setModalOpen,
          t: (k) => ({
            'adventure.storybook': 'Export Storybook',
            'adventure.export_options': 'Choose format',
            'adventure.storybook_export_description': 'Pick an export mode.',
            'adventure.include_images': 'Include Images',
            'adventure.text_only': 'Text Only',
            'adventure.storybook_image_warning': 'Images increase file size.',
            'common.cancel': 'Cancel',
          }[k] || k),
        }));
      });

      const styleEl = document.getElementById('allo-storybook-export-modal-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-storybook-export-modal="true"]')).toBeTruthy();

      // Ctrl+Escape and Ctrl+Tab must NOT close or hijack Tab
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(closeModal).not.toHaveBeenCalled();

      const ctrlTabEvt = new KeyboardEvent('keydown', { key: 'Tab', ctrlKey: true, bubbles: true, cancelable: true });
      document.dispatchEvent(ctrlTabEvt);
      expect(ctrlTabEvt.defaultPrevented).toBe(false);

      const idleViolations = await runAxe(host);
      expect(idleViolations).toEqual([]);

      // Start export and verify <progress aria-valuetext> + 0 axe violations while busy
      const imgBtn = host.querySelector('button[data-help-key="export_storybook_images"]');
      await act(async () => {
        imgBtn.click();
        await Promise.resolve();
      });
      const progressEl = host.querySelector('progress');
      expect(progressEl).toBeTruthy();
      expect(progressEl.getAttribute('aria-valuetext')).toBe('3 of 10 segments (30%)');

      const busyViolations = await runAxe(host);
      expect(busyViolations).toEqual([]);

      await act(async () => {
        resolveExport(true);
        await Promise.resolve();
      });
      expect(setModalOpen).toHaveBeenCalledWith(false);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes research_hub_educator_module.js with scoped a11y CSS, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('research_hub_educator_module.js');
    const ast = auditModuleAst('research_hub_educator_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(2);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      let registeredView = null;
      window.ResearchHub = {
        registerEducatorView: (def) => { registeredView = def; },
        helpers: {
          researchStorageHealth: () => ({ percent: 24, status: 'healthy' }),
          assessResearchArtifactIntegration: () => ({ status: 'healthy', issues: [] }),
        },
      };
      delete window.AlloModules?.ResearchHubEducator;
      loadModule('research_hub_educator_module.js');
      expect(registeredView).toBeTruthy();
      expect(typeof registeredView.render).toBe('function');

      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      const now = Date.now();
      await act(async () => {
        root.render(registeredView.render({
          t: () => '',
          onExit: vi.fn(),
          journal: {
            activeLane: 'scientific',
            activeMethodPack: 'scientific_investigation',
            activeStage: 'model',
            questionTitle: 'How do clouds form in cooler air?',
            sessionStartedAt: now - 600000,
            modelSnapshots: [{ v: 1, ts: now - 300000, text: 'Warm moist air rises and condenses.', confidence: 'medium' }],
            claims: [{ text: 'Cooling air causes condensation.', label: 'supported' }],
            loopBacks: [{ whyChipId: 'evidence_gap', returnedToOrigin: true }],
            aiHistory: [{ touchpoint: 'probe', blocked: false }],
            sources: [],
            capturedArtifacts: [],
          },
        }));
      });

      const styleEl = document.getElementById('allo-research-hub-educator-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-research-hub-educator="true"]')).toBeTruthy();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_confirm_dialog_module.js with scoped a11y CSS, modifier/defaultPrevented-safe trap, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_confirm_dialog_module.js');
    const ast = auditModuleAst('view_confirm_dialog_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(2);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      delete window.AlloModules?.ConfirmDialog;
      loadModule('view_confirm_dialog_module.js');
      const { ConfirmDialog } = window.AlloModules.ConfirmDialog;
      const onCancel = vi.fn();
      const onConfirm = vi.fn();
      const setConfirmDialog = vi.fn();

      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(ConfirmDialog, {
          confirmDialog: {
            title: 'Discard draft?',
            message: 'Unsaved edits will be cleared.',
            detail: 'Your previous export remains untouched.',
            confirmText: 'Discard',
            cancelText: 'Keep editing',
            tone: 'warning',
            onConfirm,
            onCancel,
          },
          setConfirmDialog,
          t: () => '',
        }));
      });

      const styleEl = document.getElementById('allo-confirm-dialog-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-confirm-dialog="true"]')).toBeTruthy();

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
      expect(setConfirmDialog).toHaveBeenCalledWith(null);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_kokoro_offer_modal_module.js with scoped a11y CSS, modifier-safe Escape/Tab trap, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_kokoro_offer_modal_module.js');
    const ast = auditModuleAst('view_kokoro_offer_modal_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(2);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      delete window.AlloModules?.KokoroOfferModal;
      loadModule('view_kokoro_offer_modal_module.js');
      const { KokoroOfferModal } = window.AlloModules.KokoroOfferModal;
      const setShowKokoroOfferModal = vi.fn();

      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(KokoroOfferModal, {
          setShowKokoroOfferModal,
          setSelectedVoice: vi.fn(),
          addToast: vi.fn(),
        }));
      });

      const styleEl = document.getElementById('allo-kokoro-offer-modal-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-kokoro-offer-modal="true"]')).toBeTruthy();

      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(setShowKokoroOfferModal).not.toHaveBeenCalled();

      const ctrlTabEvt = new KeyboardEvent('keydown', { key: 'Tab', ctrlKey: true, bubbles: true, cancelable: true });
      document.dispatchEvent(ctrlTabEvt);
      expect(ctrlTabEvt.defaultPrevented).toBe(false);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(setShowKokoroOfferModal).toHaveBeenCalledWith(false);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });
});
