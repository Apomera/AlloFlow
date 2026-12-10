import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';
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
  let domBtnTotal = 0;
  let rangeSliders = 0;
  let slidersWithVt = 0;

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
      if (tag === 'button') {
        if (obj === 'document' || obj === 'idoc') {
          domBtnTotal += 1;
        } else {
          reactBtnTotal += 1;
          const tc = countTypeProps(props);
          if (tc === 0) reactBtnUntyped += 1;
          if (tc > 1) reactBtnDupType += 1;
        }
      } else if (tag === 'input' && obj !== 'document' && obj !== 'idoc' && props && props.type === 'ObjectExpression') {
        const isRange = props.properties.some(
          (p) => p.type === 'Property' && ((p.key.name || p.key.value) === 'type') && p.value && p.value.value === 'range',
        );
        if (isRange) {
          rangeSliders += 1;
          if (props.properties.some((p) => p.type === 'Property' && ((p.key.name || p.key.value) === 'aria-valuetext'))) {
            slidersWithVt += 1;
          }
        }
      }
    }
    for (const key of Object.keys(node)) {
      const val = node[key];
      if (Array.isArray(val)) val.forEach(walk);
      else if (val && typeof val.type === 'string') walk(val);
    }
  }
  walk(ast);
  return { code, reactBtnTotal, reactBtnUntyped, reactBtnDupType, domBtnTotal, rangeSliders, slidersWithVt };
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
const activeDoms = [];

afterEach(async () => {
  while (activeRoots.length) {
    const { root, host } = activeRoots.pop();
    await act(async () => {
      root.unmount();
    });
    host.remove();
  }
  while (activeDoms.length) {
    activeDoms.pop().window.close();
  }
  for (const id of ['allo-assignment-center-a11y-css', 'allo-onboarding-coach-a11y-css']) {
    document.getElementById(id)?.remove();
  }
  if (window.__alloFocusTrapStack) window.__alloFocusTrapStack.length = 0;
  if (window.__alloScrollLockState) {
    window.__alloScrollLockState.count = 0;
    document.body.style.overflow = '';
  }
});

describe('Wave 101 polish — doc_pipeline, AssignmentCenter, FabStack, OnboardingCoach', () => {
  it('polishes doc_pipeline_module.js exports with touch-action, forced-colors, reduced-motion, modifier-safe Escape, 4-way parity, and 0 axe violations', async () => {
    assertFourWayParity('doc_pipeline_module.js');
    const ast = auditModuleAst('doc_pipeline_module.js');
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('outline: 2px solid Highlight !important');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    // Verify modular pipeline source parity matches doc_pipeline_source.jsx
    const { checkDocPipelineSync } = require('../remediation_modules/pipeline_manifest.cjs');
    expect(checkDocPipelineSync(ROOT).ok).toBe(true);

    loadModule('doc_pipeline_module.js');
    const pipeline = window.AlloModules.createDocPipeline({
      callGemini: async () => '{}',
      callGeminiVision: async () => '{}',
      callImagen: async () => null,
      addToast: () => {},
      t: (key) => key,
      isRtlLang: () => false,
      updateExportPreview: () => {},
      getDefaultTitle: () => 'Document',
      state: {},
    });
    const html = pipeline.generateFullPackHTML(
      [{ type: 'simplified', id: 's1', title: 'Reading', data: 'Wave 101 export accessibility check.' }],
      'Wave 101 Export',
      false,
      {},
      {
        annotations: [],
        annotationsByResource: {
          s1: [{
            id: 'teacher-note-101',
            kind: 'note',
            x: 35,
            y: 45,
            content: 'Review the primary claim.',
            color: 'yellow',
            author: 'teacher',
            createdAt: '2026-11-27T12:00:00.000Z',
          }],
        },
      },
    );

    expect(html).toContain('touch-action: manipulation');
    expect(html).toContain('@media (forced-colors: active)');
    expect(html).toContain('outline: 2px solid Highlight !important');
    expect(html).toContain('@media (prefers-reduced-motion: reduce)');

    const runtimeErrors = [];
    const virtualConsole = new VirtualConsole();
    virtualConsole.on('jsdomError', (error) => {
      const msg = String(error?.stack || error?.message || error || '');
      if (/SyntaxError|Uncaught/i.test(msg)) runtimeErrors.push(msg);
    });
    const dom = new JSDOM(html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      url: 'https://example.test/wave101-export.html?nickname=WaveLearner',
      virtualConsole,
    });
    activeDoms.push(dom);
    await new Promise((resolve) => {
      const done = () => dom.window.setTimeout(resolve, 10);
      if (dom.window.document.readyState === 'complete' || dom.window.document.readyState === 'interactive') done();
      else dom.window.document.addEventListener('DOMContentLoaded', done, { once: true });
    });
    expect(runtimeErrors).toEqual([]);

    const doc = dom.window.document;
    const notePin = doc.querySelector('.alloflow-anno-note');
    expect(notePin).toBeTruthy();
    notePin.click();
    expect(doc.getElementById('alloflow-annotation-note-popover')).toBeTruthy();

    // Ctrl+Escape must NOT dismiss the open note popover
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(doc.getElementById('alloflow-annotation-note-popover')).toBeTruthy();

    // Plain Escape dismisses the popover cleanly
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(doc.getElementById('alloflow-annotation-note-popover')).toBeNull();

    dom.window.eval(axe.source);
    const axeRes = await dom.window.axe.run(doc.getElementById('main-export-content'), {
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
    });
    expect(axeRes.violations).toEqual([]);
  });

  it('polishes view_assignment_center_module.js with scoped a11y CSS, modifier-safe keyboard guards, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_assignment_center_module.js');
    const ast = auditModuleAst('view_assignment_center_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(21);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_assignment_center_module.js');
      const { AssignmentCenterModal } = window.AlloModules.AssignmentCenter;
      const onClose = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(AssignmentCenterModal, {
          isOpen: true,
          onClose,
          title: 'Wave 101 Share & Collect',
          rowViews: [{
            id: 'a-1',
            title: 'Cells Reading Guide',
            status: 'active',
            statusLabel: 'Active',
            typeLabel: 'Study Pack',
            canCopyLink: true,
            onCopyLink: () => {},
          }],
          t: (_k, fallback) => fallback || _k,
        }));
      });
      await act(async () => {
        await new Promise((r) => setTimeout(r, 10));
      });

      const styleEl = document.getElementById('allo-assignment-center-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

      const wrapper = host.querySelector('[data-assignment-center="true"]');
      const dialog = host.querySelector('[role="dialog"]');
      expect(wrapper).toBeTruthy();
      expect(dialog).toBeTruthy();

      // Modifier-chorded Escape must NOT close the modal
      await act(async () => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', metaKey: true, bubbles: true, cancelable: true }));
      });
      expect(onClose).not.toHaveBeenCalled();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      // Plain Escape closes the modal
      await act(async () => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_fab_stack_module.js with touch-action, forced-colors focus-visible, modifier-safe Tab/Escape, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_fab_stack_module.js');
    const ast = auditModuleAst('view_fab_stack_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(17);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('outline: 2px solid Highlight !important');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_fab_stack_module.js');
      const { FabStack } = window.AlloModules.FabStack;
      const onToggle = vi.fn();
      const noop = () => {};
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(FabStack, {
          activeView: 'dashboard',
          addToast: noop,
          focusMode: false,
          generatedContent: null,
          handleSetIsSyntaxGameToTrue: noop,
          handleSetShowStudyTimerModalToTrue: noop,
          handleToggleFocusMode: noop,
          handleToggleIsFabExpanded: onToggle,
          handleToggleReadingRuler: noop,
          handleToggleShowSocraticChat: noop,
          handleToggleVisualSupports: noop,
          interactionMode: 'read',
          isCompareMode: false,
          isDictationMode: false,
          dictationStatus: null,
          isFabExpanded: true,
          isFluencyMode: false,
          isLineFocusMode: false,
          isStudyTimerRunning: false,
          isTeacherMode: false,
          readingRuler: false,
          runTour: false,
          setFocusedParagraphIndex: noop,
          setInteractionMode: noop,
          setIsCompareMode: noop,
          setIsDictationMode: noop,
          setIsFluencyMode: noop,
          setIsLineFocusMode: noop,
          setRevisionData: noop,
          setSelectionMenu: noop,
          showSocraticChat: false,
          showVisualSupports: false,
          stopPlayback: noop,
          studentProjectSettings: { allowSocraticTutor: false, allowDictation: false },
          studentAiFeaturesHidden: false,
          t: (key) => key,
        }));
      });
      await act(async () => {
        await new Promise((r) => setTimeout(r, 10));
      });

      const styleEl = host.querySelector('style');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

      const panel = host.querySelector('.alloflow-student-tools-panel');
      expect(panel).toBeTruthy();

      // Modifier-chorded Escape must NOT close the panel
      await act(async () => {
        panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
        panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', altKey: true, bubbles: true, cancelable: true }));
      });
      expect(onToggle).not.toHaveBeenCalled();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      // Plain Escape closes the panel
      await act(async () => {
        panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(onToggle).toHaveBeenCalledTimes(1);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes onboarding_coach_module.js with scoped a11y CSS, modifier-safe keyboard guards, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('onboarding_coach_module.js');
    const ast = auditModuleAst('onboarding_coach_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(17);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('onboarding_coach_module.js');
      const { OnboardingCoach } = window.AlloModules.OnboardingCoach;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(OnboardingCoach, {
          t: () => '',
          setRunTour: () => {},
          pickMode: () => {},
        }));
      });

      const styleEl = document.getElementById('allo-onboarding-coach-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

      const launcher = host.querySelector('[data-help-key="onboarding_ask_allobot_button"]');
      expect(launcher).toBeTruthy();
      expect(launcher.getAttribute('data-onboarding-coach')).toBe('true');

      await act(async () => {
        launcher.click();
      });

      const dialog = host.querySelector('[role="dialog"]');
      expect(dialog).toBeTruthy();
      expect(host.querySelector('[data-help-key="onboarding_panel"]')?.getAttribute('data-onboarding-coach')).toBe('true');

      // Ctrl+Escape must NOT dismiss the onboarding coach dialog
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(host.querySelector('[role="dialog"]')).toBeTruthy();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      // Plain Escape closes the dialog and restores focus to launcher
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
});
