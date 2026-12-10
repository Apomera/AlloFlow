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
    'allo-teacher-history-tab-a11y-css',
    'allo-commands-a11y-css',
    'allo-video-ref-player-a11y-css',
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

describe('Wave 108 polish — TeacherHistoryTab, AlloCommands, KeyConceptMapView, VideoRefPlayerOverlay', () => {
  it('polishes view_teacher_history_tab_module.js with scoped a11y CSS, modifier-safe quick-add Escape, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_teacher_history_tab_module.js');
    const ast = auditModuleAst('view_teacher_history_tab_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(6);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_teacher_history_tab_module.js');
      const { TeacherHistoryTab } = window.AlloModules.TeacherHistoryTab;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(TeacherHistoryTab, {
          t: (k) => ({
            'roster.strip_title': 'Class Groups',
            'roster.title': 'Manage Roster',
            'roster.batch_generate': 'Differentiate by Group',
          }[k] || k),
          rosterKey: {
            classId: 'class-1',
            groups: {
              g1: { name: 'Blue Jays', color: '#4f46e5', profile: { gradeLevel: '4th Grade', leveledTextLanguage: 'English' } },
              g2: { name: 'Red Hawks', color: '#0f766e', profile: { gradeLevel: '5th Grade', leveledTextLanguage: 'Spanish' } },
            },
          },
          hasSourceOrAnalysis: true,
          handleApplyRosterGroup: () => {},
          setIsRosterKeyOpen: () => {},
          onDifferentiateByGroup: () => {},
          onQuickAddGroup: async () => 'added',
          defaultGrade: '4th Grade',
          defaultLanguage: 'English',
          gradeOptions: ['4th Grade', '5th Grade'],
          languageOptions: ['English', 'Spanish'],
        }));
      });

      const styleEl = document.getElementById('allo-teacher-history-tab-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

      // Open quick-add form and verify Ctrl+Escape does NOT close, while plain Escape does
      const toggleBtn = host.querySelector('[aria-controls="roster-quick-group-form"]');
      await act(async () => { toggleBtn.click(); });
      const form = host.querySelector('#roster-quick-group-form');
      expect(form).toBeTruthy();

      await act(async () => {
        form.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(host.querySelector('#roster-quick-group-form')).toBeTruthy();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      await act(async () => {
        form.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(host.querySelector('#roster-quick-group-form')).toBeNull();

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes allo_commands_module.js with scoped a11y CSS, modifier-safe Escape/Tab guards, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('allo_commands_module.js');
    const ast = auditModuleAst('allo_commands_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(5);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('allo_commands_module.js');
      const { AlloCommandPalette } = window.AlloModules.AlloCommands;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(AlloCommandPalette, { ctx: { t: () => null } }));
      });
      await act(async () => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }));
      });

      const styleEl = document.getElementById('allo-commands-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-allo-command-palette="true"]')).toBeTruthy();

      // Ctrl+Escape and Ctrl+Tab must NOT dismiss or hijack Tab
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(host.querySelector('[role="dialog"]')).toBeTruthy();

      const ctrlTabEvt = new KeyboardEvent('keydown', { key: 'Tab', ctrlKey: true, bubbles: true, cancelable: true });
      document.dispatchEvent(ctrlTabEvt);
      expect(ctrlTabEvt.defaultPrevented).toBe(false);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(host.querySelector('[role="dialog"]')).toBeNull();

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes key_concept_map_module.js with scoped touch-action/forced-colors/reduced-motion CSS, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('key_concept_map_module.js');
    const ast = auditModuleAst('key_concept_map_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(5);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('key_concept_map_module.js');
      const KeyConceptMapView = window.AlloModules.KeyConceptMapView;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      const BranchItem = ({ branch }) => React.createElement(
        'div',
        { className: 'rounded-xl border bg-white p-3' },
        React.createElement('p', { className: 'font-bold' }, branch.title),
        React.createElement('ul', null, (branch.items || []).map((it, idx) => React.createElement('li', { key: idx }, it))),
      );

      await act(async () => {
        root.render(React.createElement(KeyConceptMapView, {
          main: 'Water Cycle',
          branches: [
            { title: 'Evaporation', items: ['Sun heats surface water'] },
            { title: 'Condensation', items: ['Vapor cools into clouds'] },
            { title: 'Precipitation', items: ['Rain or snow falls'] },
          ],
          BranchItem,
          t: () => undefined,
        }));
      });

      const rootEl = host.querySelector('[data-key-concept-map="true"]');
      expect(rootEl).toBeTruthy();
      const styleEl = rootEl.querySelector('style');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

      const violations = await runAxe(host);
      expect(violations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_video_ref_player_module.js with scoped a11y CSS, modifier-safe Escape/Tab guards, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_video_ref_player_module.js');
    const ast = auditModuleAst('view_video_ref_player_module.js');
    // 12-09: 'Choose file' became a real <button> (was span role=button).
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(8);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_video_ref_player_module.js');
      const { VideoRefPlayerOverlay } = window.AlloModules.VideoRefPlayer;
      const onClose = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(VideoRefPlayerOverlay, {
          item: {
            id: 'v1',
            title: 'Lab Safety Demo',
            data: { title: 'Lab Safety Demo', durationSec: 95, hasCaptions: true, fileName: 'lab-safety.webm' },
          },
          onClose,
          addToast: () => {},
          t: () => '',
        }));
      });

      const styleEl = document.getElementById('allo-video-ref-player-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-video-ref-player="true"]')).toBeTruthy();

      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(onClose).not.toHaveBeenCalled();

      const ctrlTabEvt = new KeyboardEvent('keydown', { key: 'Tab', ctrlKey: true, bubbles: true, cancelable: true });
      document.dispatchEvent(ctrlTabEvt);
      expect(ctrlTabEvt.defaultPrevented).toBe(false);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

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
});
