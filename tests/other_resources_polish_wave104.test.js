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
    'allo-directions-result-a11y-css',
    'allo-end-session-preview-a11y-css',
    'allo-word-sounds-preview-a11y-css',
  ]) {
    document.getElementById(id)?.remove();
  }
  if (window.__alloFocusTrapStack) window.__alloFocusTrapStack.length = 0;
  if (window.__alloScrollLockState) {
    window.__alloScrollLockState.count = 0;
    document.body.style.overflow = '';
  }
});

describe('Wave 104 polish — DirectionsResult, EndSessionPreview, StudentSaveAdventure, WordSoundsPreview', () => {
  it('polishes view_directions_result_module.js with scoped a11y CSS, progressbar aria-valuetext, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_directions_result_module.js');
    const ast = auditModuleAst('view_directions_result_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(9);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_directions_result_module.js');
      const { DirectionsResultView } = window.AlloModules.DirectionsResult;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(DirectionsResultView, {
          t: () => '',
          title: 'Wave 104 Lesson Directions',
          bodyHtml: '<p>Read the passage first, then answer the check.</p>',
          showQuestMap: true,
          stationViews: [
            { id: 's1', title: 'Reading', typeLabel: 'Reading', icon: '📖', shape: 'circle', fill: '#f8fafc', stroke: '#64748b', visited: true },
            { id: 's2', title: 'Quiz', typeLabel: 'Quiz', icon: '❓', shape: 'square', fill: '#f8fafc', stroke: '#64748b', visited: false },
          ],
          goalViews: [
            { id: 'g1', label: 'Read the passage', kind: 'manual', done: true },
            { id: 'g2', label: 'Complete the check', kind: 'manual', done: false, resourceRef: 's2' },
          ],
          recommendationView: { nextId: 's2', alternateIds: [], nextGoalLabel: 'Complete the check' },
          onToggleMap: () => {},
          onTravel: () => {},
          onChoose: () => {},
          onToggleManual: () => {},
        }));
      });

      const styleEl = document.getElementById('allo-directions-result-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-directions-result="true"]')).toBeTruthy();

      const progressbar = host.querySelector('[role="progressbar"]');
      expect(progressbar).toBeTruthy();
      expect(progressbar.getAttribute('aria-valuetext')).toBe('1 of 2 (50%)');

      const violations = await runAxe(host);
      expect(violations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_end_session_preview_module.js with scoped a11y CSS, modifier-safe Escape guard, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_end_session_preview_module.js');
    const ast = auditModuleAst('view_end_session_preview_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(10);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_end_session_preview_module.js');
      const { EndSessionPreview } = window.AlloModules.EndSessionPreview;
      const onKeepOpen = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(EndSessionPreview, {
          preview: {
            summary: {
              participants: { 'Azure Fox': {}, 'Green Owl': {} },
              absentCodenames: [],
              unmatchedCodenames: [],
            },
            busy: false,
            followUpBusy: '',
          },
          note: '',
          canSaveSummary: true,
          groupNamesById: {},
          copyToClipboard: () => {},
          getConnectedCount: () => 2,
          onNoteChange: () => {},
          onKeepOpen,
          onComplete: () => {},
        }));
      });
      await act(async () => {
        await new Promise((r) => setTimeout(r, 10));
      });

      const styleEl = document.getElementById('allo-end-session-preview-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-end-session-preview="true"]')).toBeTruthy();

      // Ctrl+Escape must NOT close the dialog
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(onKeepOpen).not.toHaveBeenCalled();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      // Plain Escape calls onKeepOpen
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(onKeepOpen).toHaveBeenCalledTimes(1);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_student_save_adventure_module.js with scoped a11y CSS, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_student_save_adventure_module.js');
    const ast = auditModuleAst('view_student_save_adventure_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(10);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('outline: 2px solid Highlight !important');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_student_save_adventure_module.js');
      const { StudentSaveAdventurePanel } = window.AlloModules.StudentSaveAdventurePanel;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(StudentSaveAdventurePanel, {
          activeSessionCode: '',
          globalPoints: 40,
          handleResumeAdventure: () => {},
          handleSetShowSubmitModalToTrue: () => {},
          handleStartAdventure: () => {},
          hasSavedAdventure: false,
          isAdventureAvailable: true,
          hasSaveableWork: true,
          initiateSaveStudentProject: () => {},
          isResumingAdventure: false,
          isSaveActionPulsing: false,
          projectFileInputRef: React.createRef(),
          sessionData: null,
          studentProjectSettings: { adventureUnlockXP: 100 },
          t: () => '',
        }));
      });

      const styleEl = host.querySelector('style');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelectorAll('[data-student-save-adventure="true"]').length).toBe(2);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_word_sounds_preview_module.js with scoped a11y CSS, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_word_sounds_preview_module.js');
    const ast = auditModuleAst('view_word_sounds_preview_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(9);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_word_sounds_preview_module.js');
      const WordSoundsPreviewView = window.AlloModules.WordSoundsPreviewView;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(WordSoundsPreviewView, {
          t: () => '',
          isTeacherMode: true,
          generatedContent: {
            id: 'ws-104',
            title: 'Short A Word Family',
            data: [{ word: 'cat' }, { word: 'hat' }, { word: 'map' }],
            sessionConfig: { language: 'English' },
          },
          wsActivitySequence: ['counting', 'blending'],
          setWordSoundsActivity: () => {},
          setIsWordSoundsMode: () => {},
          setWordSoundsAutoReview: () => {},
          wordSoundsAudioCoverage: { complete: true, ready: 3, total: 3, embedded: 3, online: 0, deviceOnly: 0 },
        }));
      });

      const styleEl = document.getElementById('allo-word-sounds-preview-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-word-sounds-preview="true"]')).toBeTruthy();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });
});
