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
    'allo-image-view-a11y-css',
    'allo-admin-hub-a11y-css',
    'allo-live-aac-a11y-css',
  ]) {
    document.getElementById(id)?.remove();
  }
  if (window.__alloFocusTrapStack) window.__alloFocusTrapStack.length = 0;
  if (window.__alloScrollLockState) {
    window.__alloScrollLockState.count = 0;
    document.body.style.overflow = '';
  }
});

describe('Wave 103 polish — ImageView, AdminHub, LiveAac, PersonaWorkspace', () => {
  it('polishes view_image_module.js with scoped a11y CSS, modifier-safe Find Escape guard, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_image_module.js');
    const ast = auditModuleAst('view_image_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(11);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_image_module.js');
      const ImageView = window.AlloModules.ImageView;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(ImageView, {
          t: (k) => k,
          isTeacherMode: true,
          leveledTextLanguage: 'English',
          generatedContent: {
            id: 'img-wave103',
            type: 'image',
            data: {
              imageUrl: 'data:image/png;base64,aW1hZ2U=',
              altText: 'Diagram of a plant cell showing the nucleus and chloroplasts.',
              prompt: 'Plant cell diagram',
            },
          },
          imageRefinementInput: '',
          singleImageFileRef: React.createRef(),
          setImageRefinementInput: () => {},
          setGeneratedContent: () => {},
          setHistory: () => {},
          handleRefineImage: () => {},
          handleDownloadImage: () => {},
          handleRestoreImage: () => {},
        }));
      });

      const styleEl = document.getElementById('allo-image-view-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toMatch(/:focus-visible \{ outline: [23]px solid Highlight !important/);
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-image-view="true"]')).toBeTruthy();

      const findBtn = host.querySelector('button[aria-expanded]');
      expect(findBtn).toBeTruthy();
      await act(async () => { findBtn.click(); });
      const findSection = host.querySelector('section[aria-label]');
      expect(findSection).toBeTruthy();

      // Ctrl+Escape must NOT close Find section; plain Escape closes it
      await act(async () => {
        findSection.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(host.querySelector('section[aria-label]')).toBeTruthy();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      await act(async () => {
        findSection.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(host.querySelector('section[aria-label]')).toBeNull();
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes admin_hub_module.js with scoped a11y CSS, modifier-safe Escape guards, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('admin_hub_module.js');
    const ast = auditModuleAst('admin_hub_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(12);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      delete window.AlloModules?.AdminHub;
      loadModule('admin_hub_module.js');
      const { AdminHubPanel } = window.AlloModules.AdminHub;
      const onClose = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(AdminHubPanel, {
          onClose,
          t: () => '',
          openTool: () => {},
          addToast: () => {},
        }));
      });

      const styleEl = document.getElementById('allo-admin-hub-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-admin-hub="true"]')).toBeTruthy();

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

  it('polishes live_aac_module.js with scoped a11y CSS, modifier-safe dialog Escape guard, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('live_aac_module.js');
    const ast = auditModuleAst('live_aac_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(11);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('live_aac_module.js');
      const { LiveAac } = window.AlloModules;
      const payload = LiveAac.buildLive({
        type: 'board',
        id: 'aac-103',
        title: 'Core Words',
        cols: 2,
        words: [
          { word: 'help', category: 'verb' },
          { word: 'more', category: 'other' },
        ],
      });
      const onDismiss = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(LiveAac.LiveAacBoardDialog, {
          payload,
          onDismiss,
          onSpeak: () => true,
          t: (_k, fb) => fb || _k,
        }));
      });
      await act(async () => {
        await new Promise((r) => setTimeout(r, 10));
      });

      const styleEl = document.getElementById('allo-live-aac-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-live-aac="true"][role="dialog"]')).toBeTruthy();

      // Ctrl+Escape must NOT dismiss the AAC board
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(onDismiss).not.toHaveBeenCalled();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      // Plain Escape dismisses the AAC board
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(onDismiss).toHaveBeenCalledTimes(1);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_persona_workspace_module.js with scoped a11y CSS, modifier-safe Tab/Escape guards, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_persona_workspace_module.js');
    const ast = auditModuleAst('view_persona_workspace_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(15);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_persona_workspace_module.js');
      const { PersonaWorkspaceView } = window.AlloModules.PersonaWorkspace;
      const Icon = () => null;
      const setPersonaTeacherEditor = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(PersonaWorkspaceView, {
          ErrorBoundary: ({ children }) => children,
          t: (k) => k,
          isProcessing: false,
          isGeneratingPersona: false,
          History: Icon,
          Sparkles: Icon,
          MessageCircleQuestion: Icon,
          CheckCircle2: Icon,
          Plus: Icon,
          RefreshCw: Icon,
          Users: Icon,
          personaState: { mode: 'single', selectedCharacters: [] },
          setPersonaState: () => {},
          isTeacherMode: true,
          normalizePersonaResumeDays: () => 14,
          clearPersonaResumeSnapshots: async () => true,
          addToast: () => {},
          generatedContent: {
            id: 'p-103',
            type: 'persona',
            data: [{ name: 'Ada Lovelace', year: '1843', role: 'Mathematician', context: 'Analytical Engine notes.' }],
          },
          extractPersonaGroundingDisclosure: () => ({ links: [], queries: [] }),
          handleTogglePanelSelection: () => {},
          openPersonaTeacherEditor: () => {},
          handleSelectPersona: () => {},
          handleStartPanelChat: () => {},
          personaTeacherEditor: {
            candidateName: 'Ada Lovelace',
            role: 'Mathematician',
            voice: 'Default',
            context: 'Analytical Engine notes.',
            guardrails: 'Stay historically accurate.',
            quests: [{ id: 'q1', text: 'Ask about algorithms', difficulty: 20, isCompleted: false }],
          },
          setPersonaTeacherEditor,
          personaTeacherEditorRef: React.createRef(),
          updatePersonaTeacherEditor: () => {},
          getPersonaVoiceOptions: () => ['Default'],
          savePersonaTeacherEditor: () => {},
        }));
      });

      const wrapper = host.querySelector('[data-persona-workspace="true"]');
      expect(wrapper).toBeTruthy();
      const styleEl = wrapper.querySelector('style');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

      const dialog = host.querySelector('[role="dialog"]');
      expect(dialog).toBeTruthy();

      // Ctrl+Escape must NOT dismiss the teacher editor dialog
      await act(async () => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(setPersonaTeacherEditor).not.toHaveBeenCalled();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      // Plain Escape dismisses the teacher editor dialog
      await act(async () => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(setPersonaTeacherEditor).toHaveBeenCalledWith(null);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });
});
