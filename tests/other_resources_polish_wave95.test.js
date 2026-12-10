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

function auditModuleAst(filename) {
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  const ast = acorn.parse(code, { ecmaVersion: 2022 });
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
      const props = node.arguments[1];
      if (!props || props.type !== 'ObjectExpression') {
        reactBtnUntyped += 1;
      } else {
        const types = props.properties.filter(
          (p) => p.type === 'Property' && ((p.key.name || p.key.value) === 'type'),
        );
        if (types.length === 0) reactBtnUntyped += 1;
        if (types.length > 1) reactBtnDupType += 1;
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

function loadAlloModule(filename) {
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  // eslint-disable-next-line no-new-func
  new Function('window', 'document', 'React', code)(window, document, React);
}

async function runAxe(node) {
  const result = await axe.run(node, {
    rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
    },
  });
  return result.violations;
}

function setNativeInputValue(el, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

let mountEl = null;
let root = null;
let errorSpy = null;

afterEach(async () => {
  if (root) {
    await act(async () => {
      root.unmount();
    });
    root = null;
  }
  if (mountEl) {
    mountEl.remove();
    mountEl = null;
  }
  if (errorSpy) {
    errorSpy.mockRestore();
    errorSpy = null;
  }
  for (const id of [
    'allo-canvas-recovery-a11y-css',
    'allo-concept-quest-solo-a11y-css',
    'allo-live-lesson-run-a11y-css',
    'allo-concept-quest-teacher-a11y-css',
  ]) {
    document.getElementById(id)?.remove();
  }
});

describe('Other Resources Polish — Wave 95 (CanvasRecoveryDialog, ConceptQuestSolo, LiveLessonRun, ConceptQuestTeacher)', () => {
  it('view_canvas_recovery_dialog_module.js: 4-way parity, AST 41/41 typed buttons, live WCAG CSS, Escape/IME guard, and 0 axe violations', async () => {
    assertFourWayParity('view_canvas_recovery_dialog_module.js');
    const ast = auditModuleAst('view_canvas_recovery_dialog_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(41);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('view_canvas_recovery_dialog_module.js');
    const { CanvasRecoveryDialogView } = window.AlloModules;
    expect(typeof CanvasRecoveryDialogView).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const closeDialog = vi.fn();
    const Icon = (p) => React.createElement('svg', { 'aria-hidden': 'true', className: p?.className, width: 16, height: 16 });
    const noop = () => {};
    const snapshots = [1, 2, 3, 4].map((i) => ({
      id: `snap-${i}`,
      title: `Watershed Lesson ${i}`,
      resourceCount: i,
      savedAt: Date.now() - i * 60000,
      approximateBytes: 1024 * i,
      assetPolicy: 'full',
      pinned: i === 1,
    }));

    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(CanvasRecoveryDialogView, {
          ALLO_WORKSPACE_RECOVERY: {
            retentionStatus: () => ({
              policyId: 'standard',
              effectivePolicyId: 'standard',
              count: 4,
              maxSnapshots: 20,
              bytes: 10240,
              overTarget: false,
            }),
            totalBytes: () => 10240,
          },
          RefreshCw: Icon,
          _alloFormatWorkspaceBytes: (b) => `${b} B`,
          alloModelStatus: { whisper: true, kokoro: true, bytes: 0 },
          canvasRecoveryDecisionMade: true,
          canvasRecoveryDialogMode: 'manage',
          canvasRecoveryStore: { snapshots },
          canvasRecoveryStoreAuthoritative: true,
          canvasRecoveryVaultState: { enabled: false },
          closeCanvasRecoveryDialog: closeDialog,
          isCanvas: false,
          pdfRemediationCacheEntries: [],
          refreshStorageManagerInventory: noop,
          restoreCanvasWorkspaceSnapshot: noop,
          setCanvasRecoverySnapshotPinned: noop,
          setStorageRetentionPolicy: noop,
          exportCanvasRecoverySnapshot: noop,
          requestCanvasRecoveryErase: noop,
          storageManagerInventory: {
            origin: { persisted: true, usage: 10240, quota: 1048576 },
            managed: [],
            deviceNamespaces: [],
          },
          t: () => '',
        }),
      );
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('[data-canvas-recovery-dialog="true"][role="dialog"]');
    expect(dialog).toBeTruthy();

    const styleEl = document.getElementById('allo-canvas-recovery-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    const searchInput = dialog.querySelector('#canvas-recovery-workspace-search');
    expect(searchInput).toBeTruthy();
    await act(async () => {
      setNativeInputValue(searchInput, 'Lesson 2');
    });
    expect(searchInput.value).toBe('Lesson 2');

    await act(async () => {
      searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      searchInput.dispatchEvent(imeEsc);
    });
    expect(searchInput.value).toBe('Lesson 2');
    expect(closeDialog).not.toHaveBeenCalled();

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);

    await act(async () => {
      searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(searchInput.value).toBe('');
    expect(closeDialog).not.toHaveBeenCalled();

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(closeDialog).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('concept_quest_solo_module.js: 4-way parity, AST 32/32 typed buttons, live ConceptQuestSolo WCAG CSS, progressbar aria-valuetext, and 0 axe violations', async () => {
    assertFourWayParity('concept_quest_solo_module.js');
    const ast = auditModuleAst('concept_quest_solo_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(32);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('aria-valuetext');

    loadAlloModule('concept_quest_solo_module.js');
    const { ConceptQuestSolo } = window.AlloModules;
    expect(typeof ConceptQuestSolo).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(ConceptQuestSolo, {
          generatedContent: {
            id: 'quiz-w95',
            title: 'Water Cycle Check',
            data: {
              questions: [
                {
                  type: 'mcq',
                  question: 'Which process forms clouds?',
                  options: ['Condensation', 'Evaporation'],
                  correctAnswer: 'Condensation',
                  explanation: 'Water vapor cools and condenses into cloud droplets.',
                },
              ],
            },
          },
          inputText: 'Water vapor cools into clouds through condensation.',
          user: { uid: 'learner-w95' },
          appId: 'alloflow-w95',
          t: (k) => k,
          onClose: vi.fn(),
        }),
      );
      await Promise.resolve();
    });

    const section = mountEl.querySelector('[data-concept-quest-solo="true"]');
    expect(section).toBeTruthy();

    const styleEl = document.getElementById('allo-concept-quest-solo-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_live_lesson_run_module.js: 4-way parity, AST 21/21 typed buttons, live LiveLessonRunPanel WCAG CSS, filter Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('view_live_lesson_run_module.js');
    const ast = auditModuleAst('view_live_lesson_run_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(21);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('view_live_lesson_run_module.js');
    const { LiveLessonRunPanel } = window.AlloModules.LiveLessonRun;
    expect(typeof LiveLessonRunPanel).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const history = [1, 2, 3, 4, 5, 6].map((n) => ({
      id: `step-${n}`,
      type: 'simplified',
      title: `Step ${n} Reading`,
    }));

    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(LiveLessonRunPanel, {
          history,
          getStudentSafeResources: (items) => items,
          currentItemId: 'step-1',
          currentResourceId: 'step-1',
          roster: { u1: { name: 'Maya', viewingResourceId: 'step-1' } },
          onOpenResource: vi.fn(),
          t: () => '',
        }),
      );
      await Promise.resolve();
    });

    const panel = mountEl.querySelector('section[data-live-lesson-run]');
    expect(panel).toBeTruthy();

    const styleEl = document.getElementById('allo-live-lesson-run-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    const filterInput = panel.querySelector('input[type="search"]');
    expect(filterInput).toBeTruthy();
    await act(async () => {
      setNativeInputValue(filterInput, 'Step 3');
    });
    expect(filterInput.value).toBe('Step 3');

    await act(async () => {
      filterInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      filterInput.dispatchEvent(imeEsc);
    });
    expect(filterInput.value).toBe('Step 3');

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);

    await act(async () => {
      filterInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(filterInput.value).toBe('');
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('concept_quest_teacher_module.js: 4-way parity, AST 18/18 typed buttons, live ConceptQuestTeacherControls WCAG CSS, End-dialog Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('concept_quest_teacher_module.js');
    const ast = auditModuleAst('concept_quest_teacher_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(18);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    const engine = require('../concept_quest_engine.js');
    window.AlloModules = window.AlloModules || {};
    window.AlloModules.ConceptQuestEngine = engine;
    loadAlloModule('concept_quest_teacher_module.js');
    const { ConceptQuestTeacherControls } = window.AlloModules;
    expect(ConceptQuestTeacherControls).toBeTruthy();

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const quest = engine.createSession({
      questions: [
        {
          type: 'mcq',
          question: 'What powers photosynthesis?',
          options: ['Sunlight', 'Gravity'],
          correctAnswer: 'Sunlight',
        },
      ],
    });

    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(ConceptQuestTeacherControls, {
          sessionData: {
            escapeRoomState: {
              isActive: true,
              mode: 'concept-quest',
              isPaused: false,
              conceptQuest: quest,
              teamProgress: { All: {} },
            },
            roster: { u1: { name: 'Ada' } },
          },
          activeSessionCode: 'W95',
          appId: 'app',
          addToast: vi.fn(),
          t: () => '',
        }),
      );
      await Promise.resolve();
    });

    const container = mountEl.querySelector('[data-concept-quest-teacher="true"]');
    expect(container).toBeTruthy();

    const styleEl = document.getElementById('allo-concept-quest-teacher-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    const mainViolations = await runAxe(mountEl);
    expect(mainViolations).toEqual([]);

    const endBtn = Array.from(container.querySelectorAll('button')).find((b) => /End quest/i.test(b.textContent));
    expect(endBtn).toBeTruthy();
    await act(async () => {
      endBtn.click();
    });

    const alertDialog = mountEl.querySelector('[role="alertdialog"][data-concept-quest-teacher="true"]');
    expect(alertDialog).toBeTruthy();

    await act(async () => {
      alertDialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      alertDialog.dispatchEvent(imeEsc);
    });
    expect(mountEl.querySelector('[role="alertdialog"]')).toBeTruthy();

    const dialogViolations = await runAxe(alertDialog);
    expect(dialogViolations).toEqual([]);

    await act(async () => {
      alertDialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(mountEl.querySelector('[role="alertdialog"]')).toBeNull();
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
