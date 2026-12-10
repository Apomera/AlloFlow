import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { makeWaterworksBoard, WATERWORKS_SOURCE } from '../lesson_board_demo.js';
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
  const ast = acorn.parse(code, { ecmaVersion: 2022 });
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
        if (obj === 'document') {
          domBtnTotal += 1;
        } else {
          reactBtnTotal += 1;
          const tc = countTypeProps(props);
          if (tc === 0) reactBtnUntyped += 1;
          if (tc > 1) reactBtnDupType += 1;
        }
      } else if (tag === 'input' && obj !== 'document' && props && props.type === 'ObjectExpression') {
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

function loadAlloModule(filename) {
  global.React = window.React = React;
  window.AlloIcons = window.AlloIcons || new Proxy({}, { get: () => () => null });
  window.AlloModules = window.AlloModules || {};
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  // eslint-disable-next-line no-new-func
  new Function('window', 'document', 'React', code)(window, document, React);
}

async function runAxe(node) {
  const result = await axe.run(node, {
    iframes: false,
    rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
    },
  });
  return result.violations;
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
  document.getElementById('allo-view-renderers-a11y-css')?.remove();
  document.getElementById('vo-cg3d-overlay')?.remove();
  document.head.querySelectorAll('style[data-lesson-board-style]').forEach((el) => el.remove());
  localStorage.clear();
  sessionStorage.clear();
});

describe('Other Resources Polish — Wave 98 (LessonBoard, EducatorEvaluation, GuidedModeBanner, ViewRenderers)', { timeout: 60000 }, () => {
  it('lesson_board_module.js: 4-way parity, AST 231/231 typed buttons, live LessonBoardTeacher WCAG CSS, IME/modifier Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('lesson_board_module.js');
    const ast = auditModuleAst('lesson_board_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(231);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action:manipulation');
    expect(ast.code).toContain('forced-colors:active');
    expect(ast.code).toContain('prefers-reduced-motion:reduce');
    expect(ast.code).toMatch(/isComposing[\s\S]{0,120}ctrlKey[\s\S]{0,120}metaKey[\s\S]{0,120}altKey/);

    delete window.AlloModules?.LessonBoardModule;
    delete window.AlloModules?.LessonBoardTeacher;
    loadAlloModule('lesson_board_module.js');
    const { LessonBoardTeacher, LessonBoardEngine } = window.AlloModules;
    expect(typeof LessonBoardTeacher).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    const board = makeWaterworksBoard();
    const session = LessonBoardEngine.createSession(board, 'host-w98', {});

    await act(async () => {
      root.render(
        React.createElement(LessonBoardTeacher, {
          sessionData: { escapeRoomState: session, roster: {} },
          user: { uid: 'host-w98' },
          appId: 'alloflow-w98',
          activeSessionCode: 'W98',
          t: (k) => k,
        }),
      );
      await Promise.resolve();
    });

    const lbRoot = mountEl.querySelector('.lb');
    expect(lbRoot).toBeTruthy();
    const stylesText = Array.from(document.head.querySelectorAll('style[data-lesson-board-style]'))
      .map((s) => s.textContent || '')
      .join('\n');
    expect(stylesText).toContain('touch-action:manipulation');
    expect(stylesText).toContain('@media(forced-colors:active)');
    expect(stylesText).toContain('Highlight');
    expect(stylesText).toContain('@media(prefers-reduced-motion:reduce)');

    // Open Confirmation group (wired to useBoardEscape) and test IME/modifier Escape guards.
    const restartBtn = Array.from(mountEl.querySelectorAll('button')).find((b) =>
      (b.textContent || '').includes('Restart shared board'),
    );
    expect(restartBtn).toBeTruthy();
    await act(async () => {
      restartBtn.click();
      await Promise.resolve();
    });
    const confirmGroup = mountEl.querySelector('[role="group"][aria-label*="Restart"]');
    expect(confirmGroup).toBeTruthy();

    await act(async () => {
      confirmGroup.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      confirmGroup.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(mountEl.querySelector('[role="group"][aria-label*="Restart"]')).toBeTruthy();

    let violations;
    await act(async () => {
      violations = await runAxe(mountEl);
    });
    expect(violations).toEqual([]);

    await act(async () => {
      confirmGroup.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(mountEl.querySelector('[role="group"][aria-label*="Restart"]')).toBeNull();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('educator_evaluation_module.js + standalone: 4-way parity, AST 200/200 typed buttons, live WCAG CSS, IME/modifier keyboard guards, and 0 axe violations', async () => {
    assertFourWayParity('educator_evaluation_module.js');
    assertFourWayParity('educator_evaluation_standalone.js');
    const ast = auditModuleAst('educator_evaluation_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(200);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    delete window.AlloModules?.EducatorEvaluation;
    loadAlloModule('educator_evaluation_module.js');
    const { EducatorEvaluationPanel } = window.AlloModules.EducatorEvaluation;
    expect(typeof EducatorEvaluationPanel).toBe('function');

    const onClose = vi.fn();
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(EducatorEvaluationPanel, {
          onClose,
          addToast: vi.fn(),
        }),
      );
      await Promise.resolve();
    });

    const sampleBtn = Array.from(mountEl.querySelectorAll('button')).find((b) =>
      (b.textContent || '').includes('Start a guided sample tour'),
    );
    expect(sampleBtn).toBeTruthy();
    await act(async () => {
      sampleBtn.click();
      await Promise.resolve();
    });

    const stylesText = Array.from(mountEl.querySelectorAll('style'))
      .map((s) => s.textContent || '')
      .join('\n');
    expect(stylesText).toContain('touch-action:manipulation');
    expect(stylesText).toContain('@media(forced-colors:active)');
    expect(stylesText).toContain('outline:3px solid Highlight!important');
    expect(stylesText).toContain('@media(prefers-reduced-motion:reduce)');

    // Modified and IME ArrowRight on tablist must NOT switch tabs; plain ArrowRight must switch.
    const activeTab = mountEl.querySelector('.ae-tab[aria-selected="true"]');
    expect(activeTab).toBeTruthy();
    const initialTabId = activeTab.id;
    await act(async () => {
      activeTab.focus();
      activeTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true, cancelable: true }));
      activeTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', keyCode: 229, bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(mountEl.querySelector('.ae-tab[aria-selected="true"]').id).toBe(initialTabId);

    await act(async () => {
      activeTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(mountEl.querySelector('.ae-tab[aria-selected="true"]').id).not.toBe(initialTabId);

    // Modified and IME Escape must NOT close the dialog; plain Escape must invoke onClose.
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 60));
    });
    expect(onClose).not.toHaveBeenCalled();

    let violations;
    await act(async () => {
      violations = await runAxe(mountEl);
    });
    expect(violations).toEqual([]);

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_guided_mode_banner_module.js: 4-way parity, AST 130/130 typed buttons, live GuidedModeBanner WCAG CSS, and 0 axe violations', async () => {
    assertFourWayParity('view_guided_mode_banner_module.js');
    const ast = auditModuleAst('view_guided_mode_banner_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(130);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    delete window.AlloModules?.GuidedModeBanner;
    loadAlloModule('view_guided_mode_banner_module.js');
    const { GuidedModeBanner } = window.AlloModules.GuidedModeBanner;
    expect(typeof GuidedModeBanner).toBe('function');

    const steps = [
      { id: 'source-input', label: 'Source Material', action: 'Paste or type text.', success: 'Source captured.' },
      { id: 'analysis', label: 'Analyze Source Material', action: 'Run Analyze.', success: 'Analysis done.' },
      { id: 'faq', label: 'FAQ Generator', action: 'Generate an FAQ.', success: 'FAQ ready.' },
    ];

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(GuidedModeBanner, {
          GUIDED_STEPS: steps,
          allGuidedSteps: steps,
          guidedSelectedIds: null,
          toggleGuidedStepId: null,
          GUIDED_TOUR_MAP: { 'source-input': 'tour-input-panel', analysis: 'tour-tool-analysis', faq: 'tour-tool-faq' },
          guidedStep: 1,
          guidedRect: null,
          guidedEngaged: false,
          wizardOpen: false,
          handleExitGuidedMode: vi.fn(),
          handleGuidedSkip: vi.fn(),
          setGuidedStep: vi.fn(),
          setShowGuidedTip: vi.fn(),
          showGuidedTip: false,
          t: () => '',
          tourSteps: [{ id: 'tour-tool-analysis', title: 'About Analysis', text: 'Scans reading level.' }],
          history: [],
          getDefaultTitle: (type) => type,
          inputText: 'Plants need sunlight and water.',
          setInputText: vi.fn(),
          guidedCompletedIds: ['source-input'],
          guidedSkippedIds: [],
          guidedCreatedHistoryIds: [],
          wordSoundsHistory: [],
          markGuidedStepDone: vi.fn(),
        }),
      );
      await Promise.resolve();
    });

    const banner = mountEl.querySelector('.allo-guided-banner');
    expect(banner).toBeTruthy();
    const stylesText = Array.from(mountEl.querySelectorAll('style'))
      .map((s) => s.textContent || '')
      .join('\n');
    expect(stylesText).toContain('touch-action:manipulation');
    expect(stylesText).toContain('@media (forced-colors:active)');
    expect(stylesText).toContain('outline:3px solid Highlight!important');
    expect(stylesText).toContain('@media (prefers-reduced-motion: reduce)');
    for (const btn of mountEl.querySelectorAll('button')) {
      expect(btn.getAttribute('type')).toBe('button');
    }

    let violations;
    await act(async () => {
      violations = await runAxe(mountEl);
    });
    expect(violations).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_renderers_module.js: 4-way parity, AST 207 React + 5 DOM typed buttons, 1/1 slider aria-valuetext, live TableChartTools & OrganizerReviewPanel WCAG CSS, IME/modifier Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('view_renderers_module.js');
    const ast = auditModuleAst('view_renderers_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(207);
    expect(ast.domBtnTotal).toBeGreaterThanOrEqual(5);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.rangeSliders).toBe(1);
    expect(ast.slidersWithVt).toBe(1);
    expect(ast.code).toContain('closeBtn.type = "button"');
    expect(ast.code).toContain('rsBtn.type = "button"');
    expect(ast.code).toContain('snapBtn.type = "button"');
    expect(ast.code).toContain('resetArrBtn.type = "button"');
    expect(ast.code).toContain('aiBtn.type = "button"');

    const t = (k) => k;
    window.AlloLanguageContext = React.createContext({ t });
    window.__alloT = t;
    delete window.AlloModules?.ViewRenderers;
    loadAlloModule('view_renderers_module.js');
    const { TableChartTools, OrganizerReviewPanel } = window.AlloModules.ViewRenderers;
    expect(typeof TableChartTools).toBe('function');
    expect(typeof OrganizerReviewPanel).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(
          'div',
          null,
          React.createElement(TableChartTools, {
            t,
            getText: () => '',
            onChange: vi.fn(),
            tone: 'indigo',
          }),
          React.createElement(OrganizerReviewPanel, {
            t,
            sessionCode: 'W98',
            request: async () => ({ reflections: [] }),
          }),
        ),
      );
      await Promise.resolve();
    });

    const styleEl = document.getElementById('allo-view-renderers-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors:active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion:reduce)');
    expect(mountEl.querySelector('[data-view-renderer="true"]')).toBeTruthy();

    // Open TableChartTools panel and verify modified/IME Escape does NOT close, while plain Escape DOES.
    const tableBtn = mountEl.querySelector('[data-tc-open="table"]');
    expect(tableBtn).toBeTruthy();
    await act(async () => {
      tableBtn.click();
      await Promise.resolve();
    });
    const panel = mountEl.querySelector('[data-tc-panel="table"]');
    expect(panel).toBeTruthy();

    await act(async () => {
      panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(mountEl.querySelector('[data-tc-panel="table"]')).toBeTruthy();

    let violations;
    await act(async () => {
      violations = await runAxe(mountEl);
    });
    expect(violations).toEqual([]);

    await act(async () => {
      panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(mountEl.querySelector('[data-tc-panel="table"]')).toBeNull();
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
