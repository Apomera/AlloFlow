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
  let rangeTotal = 0;
  let rangeWithValuetext = 0;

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
      node.arguments[0].type === 'Literal'
    ) {
      const tag = node.arguments[0].value;
      const props = node.arguments[1];
      if (tag === 'button') {
        reactBtnTotal += 1;
        const tc = countTypeProps(props);
        if (tc === 0) reactBtnUntyped += 1;
        if (tc > 1) reactBtnDupType += 1;
      } else if (tag === 'input' && props && props.type === 'ObjectExpression') {
        const isRange = props.properties.some(
          (p) => p.type === 'Property' && (p.key.name || p.key.value) === 'type' && p.value && p.value.type === 'Literal' && p.value.value === 'range',
        );
        if (isRange) {
          rangeTotal += 1;
          const hasValuetext = props.properties.some(
            (p) => p.type === 'Property' && (p.key.name || p.key.value) === 'aria-valuetext',
          );
          if (hasValuetext) rangeWithValuetext += 1;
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
  return { code, reactBtnTotal, reactBtnUntyped, reactBtnDupType, rangeTotal, rangeWithValuetext };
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
    'allo-phase-k-inline-a11y-css',
    'allo-image-asset-editor-a11y-css',
    'allo-cloze-panel-a11y-css',
    'allo-alignment-report-a11y-css',
  ]) {
    document.getElementById(id)?.remove();
  }
});

describe('Wave 106 polish — PhaseKHelpers, ImageAssetEditor, ClozeInteractionPanel, AlignmentReportView', () => {
  it('polishes phase_k_helpers_module.js with explicit type="button" on resource-link buttons, scoped a11y CSS, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('phase_k_helpers_module.js');
    const ast = auditModuleAst('phase_k_helpers_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(2);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      globalThis.ExternalLink = window.ExternalLink = () => null;
      loadModule('phase_k_helpers_module.js');
      const { formatInlineText } = window.AlloModules.PhaseKHelpers;
      const restored = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      const deps = {
        history: [{ id: 'guide-1', type: 'lesson-plan', title: 'Study Guide' }],
        t: (k) => ({ 'common.open_in_new_tab': 'Open Study Guide', 'common.click_to_open': 'Open resource' }[k] || k),
        handleRestoreView: restored,
        addToast: () => {},
        getDefaultTitle: () => 'Resource',
        warnLog: () => {},
        highlightGlossaryTerms: (s) => s,
        MathSymbol: ({ text }) => React.createElement('span', null, text),
      };

      await act(async () => {
        root.render(React.createElement('p', null, formatInlineText('See [Study Guide](resource:guide-1) for details.', false, false, deps)));
      });

      const styleEl = document.getElementById('allo-phase-k-inline-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

      const btn = host.querySelector('button[data-phase-k-resource-link="true"]');
      expect(btn).toBeTruthy();
      expect(btn.getAttribute('type')).toBe('button');
      await act(async () => { btn.click(); });
      expect(restored).toHaveBeenCalledTimes(1);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes image_asset_editor_module.js with scoped a11y CSS, 3/3 range aria-valuetext, modifier-safe Escape, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('image_asset_editor_module.js');
    const ast = auditModuleAst('image_asset_editor_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(7);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.rangeTotal).toBe(3);
    expect(ast.rangeWithValuetext).toBe(3);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('image_asset_editor_module.js');
      const ImageAssetEditor = window.AlloModules.ImageAssetEditor;
      const onCancel = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(ImageAssetEditor, {
          sourceDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
          sourceName: 'diagram.png',
          initialSettings: { mode: 'crop', aspect: 'square', zoom: 125, focalX: 40, focalY: 60 },
          onApply: vi.fn(),
          onCancel,
        }));
      });

      const styleEl = document.getElementById('allo-image-asset-editor-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      const section = host.querySelector('section[data-image-asset-editor="true"]');
      expect(section).toBeTruthy();

      expect(host.querySelector('[aria-label="Image zoom"]')?.getAttribute('aria-valuetext')).toBe('125%');
      expect(host.querySelector('[aria-label="Horizontal image focus"]')?.getAttribute('aria-valuetext')).toBe('40%');
      expect(host.querySelector('[aria-label="Vertical image focus"]')?.getAttribute('aria-valuetext')).toBe('60%');

      // Ctrl+Escape must NOT cancel
      await act(async () => {
        section.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(onCancel).not.toHaveBeenCalled();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      // Plain Escape cancels
      await act(async () => {
        section.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(onCancel).toHaveBeenCalledTimes(1);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_cloze_interaction_panel_module.js with scoped a11y CSS, modifier-safe reset Escape, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_cloze_interaction_panel_module.js');
    const ast = auditModuleAst('view_cloze_interaction_panel_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(10);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_cloze_interaction_panel_module.js');
      const { ClozeInteractionPanel } = window.AlloModules.ClozeInteractionPanel;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(ClozeInteractionPanel, {
          t: (k) => ({
            'simplified.word_bank': 'Word Bank',
            'simplified.reset_activity': 'Reset completed answers',
            'simplified.exit_cloze': 'Exit fill-in-the-blank mode',
            'simplified.cloze_instructions_tap': 'Tap a word, then tap a blank.',
            'common.close': 'Close word bank',
          }[k] || k),
          activeView: 'simplified',
          interactionMode: 'cloze',
          latestGlossary: [{ term: 'photosynthesis' }, { term: 'chloroplast' }],
          leveledTextLanguage: 'English',
          activityScope: 'wave106-cloze',
          completedBlankCount: 1,
          setClozeCompletedSet: () => {},
          setClozeInstanceSet: () => {},
          playSound: () => {},
          handleBankMouseDown: () => {},
          handleSetInteractionModeToRead: () => {},
          wordBankPosition: null,
          wordBankRef: React.createRef(),
        }));
      });

      const styleEl = document.getElementById('allo-cloze-panel-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-cloze-interaction-panel="true"]')).toBeTruthy();

      // Open reset confirmation and verify Ctrl+Escape does NOT dismiss, while plain Escape does
      const resetBtn = host.querySelector('[data-cloze-reset]');
      await act(async () => { resetBtn.click(); });
      const confirmGroup = host.querySelector('[data-cloze-reset-confirmation]');
      expect(confirmGroup).toBeTruthy();

      await act(async () => {
        confirmGroup.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(host.querySelector('[data-cloze-reset-confirmation]')).toBeTruthy();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      await act(async () => {
        confirmGroup.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(host.querySelector('[data-cloze-reset-confirmation]')).toBeNull();

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_alignment_report_module.js with scoped a11y CSS, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_alignment_report_module.js');
    const ast = auditModuleAst('view_alignment_report_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(9);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_alignment_report_module.js');
      const AlignmentReportView = window.AlloModules.AlignmentReportView;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(AlignmentReportView, {
          t: (k) => (k === 'a11y.curriculum_audit_summary' ? 'Curriculum audit summary' : undefined),
          history: [{ id: 'a1', type: 'quiz', title: 'Fractions Quiz', timestamp: '2026-09-01T00:00:00.000Z' }],
          isProcessing: false,
          onRerunAudit: () => {},
          onApplyFixes: () => {},
          generatedContent: {
            id: 'wave106-audit',
            type: 'alignment-report',
            timestamp: '2026-09-01T00:00:00.000Z',
            data: {
              reports: [],
              comprehensive: {
                auditLanguage: 'English',
                auditLanguageTag: 'en',
                auditMetadata: { generatedAt: '2026-09-01T00:00:00.000Z' },
                auditScope: {
                  selectionMode: 'explicit artifact IDs',
                  requestedArtifactIds: ['a1'],
                  includedArtifactIds: ['a1'],
                  includedTypes: ['quiz'],
                },
                overall: {
                  score: 88,
                  label: 'Strong alignment',
                  dimensionsEvaluated: 2,
                  dimensionsApplicable: 9,
                  totalDimensions: 9,
                  perDimensionPercent: { standards: 90, vocabulary: 86 },
                  blockingIssues: [],
                },
                standards: {
                  status: 'Aligned',
                  perStandard: [{ standard: 'CCSS.MATH.4.NF.A.1', overallDetermination: 'Aligned', analysis: {} }],
                },
                vocabulary: { status: 'Aligned', summary: 'Appropriate academic vocabulary.' },
              },
            },
          },
        }));
      });

      const styleEl = document.getElementById('allo-alignment-report-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('.curriculum-audit-report')).toBeTruthy();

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
