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
    'allo-dispro-analyzer-a11y-css',
    'allo-brand-profile-editor-a11y-css',
    'allo-sped-timelines-a11y-css',
    'allo-cold-path-screens-a11y-css',
  ]) {
    document.getElementById(id)?.remove();
  }
});

describe('Other Resources Polish — Wave 96 (DisproAnalyzer, BrandProfileEditor, SpedTimelines, ColdPathScreens)', () => {
  it('dispro_analyzer_module.js: 4-way parity, AST 19/19 typed buttons, live DisproAnalyzerPanel WCAG CSS, Escape/tab guards, and 0 axe violations', async () => {
    assertFourWayParity('dispro_analyzer_module.js');
    const ast = auditModuleAst('dispro_analyzer_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(19);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('dispro_analyzer_module.js');
    const { DisproAnalyzerPanel } = window.AlloModules.DisproAnalyzer;
    expect(typeof DisproAnalyzerPanel).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onClose = vi.fn();
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(React.createElement(DisproAnalyzerPanel, { onClose, addToast: vi.fn(), t: () => '' }));
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('[data-dispro-analyzer="true"][role="dialog"]');
    expect(dialog).toBeTruthy();

    const styleEl = document.getElementById('allo-dispro-analyzer-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    const analyzeTab = dialog.querySelector('#dispro-tab-analyze');
    expect(analyzeTab).toBeTruthy();
    expect(analyzeTab.getAttribute('aria-selected')).toBe('true');

    await act(async () => {
      analyzeTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true, cancelable: true }));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      document.dispatchEvent(imeEsc);
    });
    expect(analyzeTab.getAttribute('aria-selected')).toBe('true');
    expect(onClose).not.toHaveBeenCalled();

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);

    await act(async () => {
      analyzeTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    });
    expect(dialog.querySelector('#dispro-tab-saved').getAttribute('aria-selected')).toBe('true');

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('brand_profile_editor_module.js: 4-way parity, AST 18/18 typed buttons, live BrandProfileEditor WCAG CSS, Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('brand_profile_editor_module.js');
    const ast = auditModuleAst('brand_profile_editor_module.js');
    expect(ast.reactBtnTotal).toBe(18);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('brand_profile_module.js');
    loadAlloModule('brand_profile_editor_module.js');
    const { BrandProfileEditor } = window.AlloModules;
    expect(typeof BrandProfileEditor).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onClose = vi.fn();
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(React.createElement(BrandProfileEditor, { onClose, addToast: vi.fn() }));
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('[data-brand-profile-editor="true"][role="dialog"]');
    expect(dialog).toBeTruthy();

    const styleEl = document.getElementById('allo-brand-profile-editor-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      document.dispatchEvent(imeEsc);
    });
    expect(onClose).not.toHaveBeenCalled();

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('sped_timelines_module.js: 4-way parity, AST 16/16 typed buttons, live SpedTimelinesPanel WCAG CSS, Escape/tab guards, and 0 axe violations', async () => {
    assertFourWayParity('sped_timelines_module.js');
    const ast = auditModuleAst('sped_timelines_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(16);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('sped_timelines_module.js');
    const { SpedTimelinesPanel } = window.AlloModules.SpedTimelines;
    expect(typeof SpedTimelinesPanel).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onClose = vi.fn();
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(React.createElement(SpedTimelinesPanel, { onClose, addToast: vi.fn(), t: () => '' }));
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('[data-sped-timelines="true"][role="dialog"]');
    expect(dialog).toBeTruthy();

    const styleEl = document.getElementById('allo-sped-timelines-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    const dashTab = dialog.querySelector('#spedtl-tab-dashboard');
    expect(dashTab).toBeTruthy();
    expect(dashTab.getAttribute('aria-selected')).toBe('true');

    await act(async () => {
      dashTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true, cancelable: true }));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      document.dispatchEvent(imeEsc);
    });
    expect(dashTab.getAttribute('aria-selected')).toBe('true');
    expect(onClose).not.toHaveBeenCalled();

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);

    await act(async () => {
      dashTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    });
    expect(dialog.querySelector('#spedtl-tab-cases').getAttribute('aria-selected')).toBe('true');

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_cold_path_screens_module.js: 4-way parity, AST 14/14 typed buttons, live TranslateModalView WCAG CSS, Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('view_cold_path_screens_module.js');
    const ast = auditModuleAst('view_cold_path_screens_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(14);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('view_cold_path_screens_module.js');
    const { TranslateModalView } = window.AlloModules;
    expect(typeof TranslateModalView).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onClose = vi.fn();
    const Icon = () => React.createElement('svg', { 'aria-hidden': 'true', width: 16, height: 16 });
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(TranslateModalView, {
          Languages: Icon,
          X: Icon,
          currentUiLanguage: 'English',
          generatedContent: { type: 'simplified' },
          handleSetIsTranslateModalOpenToFalse: onClose,
          handleTranslateAction: vi.fn(),
          headerTranslationMode: 'off',
          isProcessing: false,
          resolveTranslationPolicy: () => ({ mode: 'off', enabled: false, target: '' }),
          selectedLanguages: [],
          setHeaderTranslationMode: vi.fn(),
          setTargetTranslationLang: vi.fn(),
          setTranslateScope: vi.fn(),
          t: () => '',
          targetTranslationLang: 'Spanish',
          translationMode: 'off',
          translationTargetChoices: () => ['French'],
        }),
      );
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('[data-cold-path-screen="true"][role="dialog"]');
    expect(dialog).toBeTruthy();

    const styleEl = document.getElementById('allo-cold-path-screens-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      document.dispatchEvent(imeEsc);
    });
    expect(onClose).not.toHaveBeenCalled();

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
