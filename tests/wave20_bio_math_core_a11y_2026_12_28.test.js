// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const MODULES_DIR = ['desktop/web-app/node_modules', 'node_modules']
  .map((p) => path.resolve(ROOT, p))
  .find((p) => fs.existsSync(path.resolve(p, 'react')));
if (!MODULES_DIR) throw new Error('wave20_bio_math_core_a11y: no vendored React found');

const React = require(path.resolve(MODULES_DIR, 'react'));
const { createRoot } = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const { renderToStaticMarkup } = require(path.resolve(MODULES_DIR, 'react-dom/server'));
const testUtils = require(path.resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = typeof React.act === 'function' ? React.act : testUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const EXPECTED_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'";

const ctxStub = new Proxy({
  createLinearGradient: () => ({ addColorStop() {} }),
  createRadialGradient: () => ({ addColorStop() {} }),
  measureText: () => ({ width: 0 }),
  getImageData: () => ({ data: new Uint8ClampedArray(4) })
}, { get: (target, key) => target[key] || (() => ctxStub) });

if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = function () { return ctxStub; };
}
if (!global.requestAnimationFrame) global.requestAnimationFrame = () => 0;
if (!global.cancelAnimationFrame) global.cancelAnimationFrame = () => {};
if (!global.ResizeObserver) {
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.ResizeObserver = global.ResizeObserver;
}
if (!window.matchMedia) {
  window.matchMedia = () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {}
  });
}

const Icons = new Proxy({}, {
  get: () => () => React.createElement('span', { 'aria-hidden': 'true' })
});

function mountNode(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => { root.render(element); });
  return {
    container,
    unmount() {
      act(() => { root.unmount(); });
      container.remove();
    }
  };
}

function loadStemTool(filename) {
  const reg = {
    _registry: {},
    _order: [],
    registerTool(id, cfg) { cfg.id = id; this._registry[id] = cfg; this._order.push(id); },
    isRegistered(id) { return !!this._registry[id]; },
    getRegisteredTools() { return this._order.map((id) => this._registry[id]); },
    renderTool(id, ctx) { return this._registry[id].render(ctx); },
    loadScriptResilient() { return new Promise(() => {}); },
    ensureThree() { return new Promise(() => {}); },
    makeBayViewer() {
      return { attach() {}, sync() {}, nudge() {}, zoom() {}, reset() {}, status() { return 'idle'; } };
    },
    makeOrbitViewer() {
      return { attach() {}, push() {}, onStatusChange() {}, dispose() {}, status() { return 'idle'; } };
    },
    screenCrisisText() { return null; }
  };
  window.StemLab = reg;
  globalThis.StemLab = reg;
  window.React = React;
  globalThis.React = React;
  const src = fs.readFileSync(path.join(ROOT, 'stem_lab', filename), 'utf8');
  // eslint-disable-next-line no-new-func
  new Function(src)();
  return reg;
}

function baseCtx(overrides = {}) {
  const noop = () => {};
  return {
    React,
    t: (_k, fb) => (fb != null ? fb : _k),
    theme: 'light',
    isDark: false,
    isContrast: false,
    toolData: {},
    setToolData: vi.fn(),
    update: vi.fn(),
    updateMulti: vi.fn(),
    setStemLabTool: noop,
    setStemLabTab: noop,
    setToolSnapshots: vi.fn(),
    toolSnapshots: [],
    addToast: vi.fn(),
    announceToSR: vi.fn(),
    awardXP: noop,
    getXP: () => 0,
    beep: noop,
    celebrate: noop,
    canvasNarrate: noop,
    canvasA11yDesc: noop,
    a11yClick: (fn) => ({ onClick: fn, role: 'button', tabIndex: 0 }),
    icons: Icons,
    gradeLevel: '8th Grade',
    props: {},
    srOnly: {},
    ...overrides
  };
}

async function readBlobText(blob) {
  if (!blob) return '';
  if (typeof blob.text === 'function') return await blob.text();
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsText(blob);
  });
}

function captureHtmlExport(runClick) {
  let capturedBlob = null;
  let capturedDownload = '';
  const origCreate = URL.createObjectURL;
  const origRevoke = URL.revokeObjectURL;
  const origClick = HTMLAnchorElement.prototype.click;
  URL.createObjectURL = vi.fn((b) => { capturedBlob = b; return 'blob:wave20'; });
  URL.revokeObjectURL = vi.fn();
  HTMLAnchorElement.prototype.click = function () {
    capturedDownload = this.download || '';
  };
  try {
    runClick();
  } finally {
    URL.createObjectURL = origCreate;
    URL.revokeObjectURL = origRevoke;
    HTMLAnchorElement.prototype.click = origClick;
  }
  return { blob: capturedBlob, download: capturedDownload };
}

function assertStrictCspLabSheet(html, expectedTitleFragment) {
  expect(html).toContain('<!doctype html>');
  expect(html).toContain('http-equiv="Content-Security-Policy"');
  expect(html).toContain(EXPECTED_CSP);
  expect(html).toContain('name="referrer" content="no-referrer"');
  expect(html).not.toMatch(/<script\b/i);
  expect(html).not.toMatch(/https?:\/\//i);
  expect(html).toMatch(/Zero-PII/i);
  expect(html).toContain('Student: ________________________');
  expect(html).not.toContain('PRIVATE_STUDENT_PII_DO_NOT_LEAK');
  if (expectedTitleFragment) {
    expect(html).toContain(expectedTitleFragment);
  }
}

describe('Wave 20: 10 Strict-CSP Bio/Earth/Math Printable Lab Sheets & 5 Core UI Module WCAG 2.2 AA Polish', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    'stem_lab/stem_tool_alphafold.js',
    'stem_lab/stem_tool_punnett.js',
    'stem_lab/stem_tool_treelab.js',
    'stem_lab/stem_tool_fireecology.js',
    'stem_lab/stem_tool_weathersystems.js',
    'stem_lab/stem_tool_statslab.js',
    'stem_lab/stem_tool_probability.js',
    'stem_lab/stem_tool_ratios.js',
    'stem_lab/stem_tool_money.js',
    'stem_lab/stem_tool_logiclab.js',
    'math_fluency_module.js',
    'view_teaching_workspace_module.js',
    'view_resource_context_module.js',
    'view_sidebar_practice_module.js',
    'view_sidebar_activities_module.js'
  ])('parses %s cleanly without syntax errors', (relPath) => {
    const src = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    expect(() => new vm.Script(src, { filename: relPath })).not.toThrow();
  });

  // ── GROUP A: 10 Flagship Bio/Earth/Math Strict-CSP Printable Lab Sheets ──
  const STEM_LAB_CASES = [
    {
      name: 'A1. alphaFoldExplorer',
      file: 'stem_tool_alphafold.js',
      id: 'alphaFoldExplorer',
      title: 'AlphaFold Explorer — Printable Lab Sheet',
      stateFragment: 'ΔpLDDT',
      toolData: { _alphaFoldExplorer: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } }
    },
    {
      name: 'A2. punnett',
      file: 'stem_tool_punnett.js',
      id: 'punnett',
      title: 'Punnett Square — Printable Lab Sheet',
      stateFragment: 'Aa × Aa',
      toolData: { punnett: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', p1: 'Aa', p2: 'Aa', mode: 'complete' } }
    },
    {
      name: 'A3. treeLab',
      file: 'stem_tool_treelab.js',
      id: 'treeLab',
      title: 'Tree Life Lab — Printable Lab Sheet',
      stateFragment: 'Selected Species',
      toolData: { treeLab: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } }
    },
    {
      name: 'A4. fireEcology',
      file: 'stem_tool_fireecology.js',
      id: 'fireEcology',
      title: 'Fire Ecology &amp; Indigenous Stewardship — Printable Lab Sheet',
      stateFragment: 'Burn-Window Bench Conditions',
      toolData: { fireEcology: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } }
    },
    {
      name: 'A5. weatherSystems',
      file: 'stem_tool_weathersystems.js',
      id: 'weatherSystems',
      title: 'Weather Systems &amp; Forecasting — Printable Lab Sheet',
      stateFragment: 'Surface Temperature &amp; Dew Point',
      toolData: { weatherSystems: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } }
    },
    {
      name: 'A6. statsLab',
      file: 'stem_tool_statslab.js',
      id: 'statsLab',
      title: 'Statistics Lab — Printable Lab Sheet',
      stateFragment: 'Significance Threshold',
      toolData: { statsLab: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', interpretationDraft: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', testsRun: 2 } }
    },
    {
      name: 'A7. probability',
      file: 'stem_tool_probability.js',
      id: 'probability',
      title: 'Probability Lab — Printable Lab Sheet',
      stateFragment: 'Active Experiment Mode',
      toolData: { probability: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', mode: 'dice', trials: 25, counts: { '1': 4, '6': 6 } } }
    },
    {
      name: 'A8. ratioLab',
      file: 'stem_tool_ratios.js',
      id: 'ratioLab',
      title: 'Ratios, Rates &amp; Proportions — Printable Lab Sheet',
      stateFragment: 'Base Ratio (A : B)',
      toolData: { ratioLab: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', a: 3, b: 5, scale: 4 } }
    },
    {
      name: 'A9. moneyMath',
      file: 'stem_tool_money.js',
      id: 'moneyMath',
      title: 'Money Math — Printable Lab Sheet',
      stateFragment: 'Compound vs. Simple Interest Lab',
      toolData: { moneyMath: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', compInquiry: { hypothesis: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } } }
    },
    {
      name: 'A10. logicLab',
      file: 'stem_tool_logiclab.js',
      id: 'logicLab',
      title: 'Logic Lab — Printable Lab Sheet',
      stateFragment: 'Truth Table Practice Grid',
      toolData: { logicLab: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', expression: '(P ∧ Q) → R', score: 40 } }
    }
  ];

  for (const tc of STEM_LAB_CASES) {
    it(`${tc.name} client-mounts data-print-sheet="1" (SSR-safe) and exports strict-CSP zero-PII Lab Sheet with announceToSR`, async () => {
      const lab = loadStemTool(tc.file);
      const announceToSR = vi.fn();
      const ctx = baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: tc.toolData,
        announceToSR
      });

      // SSR Golden Safety: static markup must NOT emit the client-mounted print-sheet button
      const ssrHtml = renderToStaticMarkup(React.createElement(() => lab.renderTool(tc.id, ctx)));
      expect(ssrHtml).not.toContain('data-print-sheet="1"');

      // Client mount: button renders and exports strict-CSP zero-PII HTML Blob
      const { container, unmount } = mountNode(React.createElement(() => lab.renderTool(tc.id, ctx)));
      try {
        const btn = container.querySelector('[data-print-sheet="1"]');
        expect(btn).toBeTruthy();
        const { blob, download } = captureHtmlExport(() => { act(() => { btn.click(); }); });
        expect(blob).toBeTruthy();
        expect(download).toMatch(/^alloflow-.*-lab-sheet\.html$/);
        const html = await readBlobText(blob);
        assertStrictCspLabSheet(html, tc.title);
        expect(html).toContain(tc.stateFragment);
        expect(announceToSR).toHaveBeenCalled();
      } finally {
        unmount();
      }
    });
  }

  it('A11. alphaFoldExplorer preserves Okabe-Ito CVD toggle and Missense ΔpLDDT Lab tab', () => {
    const lab = loadStemTool('stem_tool_alphafold.js');
    const { container, unmount } = mountNode(React.createElement(() => lab.renderTool('alphaFoldExplorer', baseCtx())));
    try {
      const cvdBtn = container.querySelector('[data-alphafold-cvd="1"]');
      const varTab = container.querySelector('#af-stage-tab-variant');
      expect(cvdBtn).toBeTruthy();
      expect(varTab).toBeTruthy();
      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      act(() => { varTab.click(); });
      expect(varTab.getAttribute('aria-selected')).toBe('true');
      expect(container.querySelector('[data-alphafold-variant-lab]')).toBeTruthy();
    } finally {
      unmount();
    }
  });

  it('A12. weatherSystems injects :focus-visible, prefers-reduced-motion, and forced-colors: active CSS', () => {
    loadStemTool('stem_tool_weathersystems.js');
    const st = document.getElementById('allo-weathersystems-hc-extra-css');
    expect(st).toBeTruthy();
    expect(st.textContent).toContain(':focus-visible');
    expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
    expect(st.textContent).toContain('@media (forced-colors: active)');
  });

  // ── GROUP B: 5 Core Interactive UI Modules WCAG 2.2 AA Polish ──
  describe('Group B: 5 Core Interactive UI Modules (Reduced-Motion, Forced-Colors, Focus-Visible & ARIA Live)', () => {
    it('B1. math_fluency_module.js injects prefers-reduced-motion, forced-colors: active, and :focus-visible CSS', () => {
      document.getElementById('mf-a11y-css')?.remove();
      window.React = React;
      const src = fs.readFileSync(path.join(ROOT, 'math_fluency_module.js'), 'utf8');
      // eslint-disable-next-line no-new-func
      new Function(src)();
      const st = document.getElementById('mf-a11y-css');
      expect(st).toBeTruthy();
      expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(st.textContent).toContain('@media (forced-colors: active)');
      expect(st.textContent).toContain(':focus-visible');
      expect(st.textContent).toContain('Highlight');
    });

    it('B2. view_teaching_workspace_module.js injects prefers-reduced-motion, forced-colors: active, and :focus-visible CSS', () => {
      document.getElementById('alloflow-teaching-workspace-theme-css')?.remove();
      window.React = React;
      window.AlloModules = window.AlloModules || {};
      const src = fs.readFileSync(path.join(ROOT, 'view_teaching_workspace_module.js'), 'utf8');
      // eslint-disable-next-line no-new-func
      new Function(src)();
      const st = document.getElementById('alloflow-teaching-workspace-theme-css');
      expect(st).toBeTruthy();
      expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(st.textContent).toContain('@media (forced-colors: active)');
      expect(st.textContent).toContain(':focus-visible');
      expect(st.textContent).toContain('Highlight');
    });

    it('B3. view_resource_context_module.js injects prefers-reduced-motion, forced-colors: active, and :focus-visible CSS and matches source build', () => {
      document.getElementById('allo-resource-context-a11y-css')?.remove();
      window.React = React;
      window.AlloModules = {};
      const src = fs.readFileSync(path.join(ROOT, 'view_resource_context_module.js'), 'utf8');
      // eslint-disable-next-line no-new-func
      new Function(src)();
      const st = document.getElementById('allo-resource-context-a11y-css');
      expect(st).toBeTruthy();
      expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(st.textContent).toContain('@media (forced-colors: active)');
      expect(st.textContent).toContain(':focus-visible');
      expect(typeof window.AlloModules.ResourceContext.ensureA11yCss).toBe('function');

      const { buildFirstWaveModule } = require(path.join(ROOT, '_build_first_wave_view_modules.js'));
      expect(buildFirstWaveModule('ResourceContext')).toBe(src);
    });

    it('B4. view_sidebar_practice_module.js injects prefers-reduced-motion, forced-colors: active, and :focus-visible CSS on render and matches source build', () => {
      document.getElementById('allo-sidebar-practice-a11y-css')?.remove();
      window.React = React;
      const DummyIcon = () => React.createElement('span', { 'aria-hidden': 'true' });
      window.AlloModules = {
        SidebarPanels: {
          activityHelpers: {
            useAiTextAvailable: () => true,
            SIDEBAR_PANEL_UI: { settingsSurface: '', label: '', control: '', textarea: '', checkbox: '', primaryAction: '', help: '' },
            ResourceCustomInstructions: () => null,
            AiSetupNotice: () => null,
            Sparkles: DummyIcon, ArrowRight: DummyIcon, Settings2: DummyIcon, ChevronDown: DummyIcon,
            CheckCircle: DummyIcon, BookOpen: DummyIcon, ListOrdered: DummyIcon, ImageIcon: DummyIcon,
            FileText: DummyIcon, Ban: DummyIcon,
            useBuiltInDictionaryChoice: () => [false, () => {}],
            _spIsEnglish: () => true,
            BuiltInDictionaryOption: () => null,
            _spSafeJsonReviver: (_k, v) => v
          }
        }
      };
      const src = fs.readFileSync(path.join(ROOT, 'view_sidebar_practice_module.js'), 'utf8');
      // eslint-disable-next-line no-new-func
      new Function(src)();
      const { MathPanel } = window.AlloModules.SidebarPractice;
      expect(typeof MathPanel).toBe('function');

      const { container, unmount } = mountNode(React.createElement(MathPanel, {
        expandedTools: ['math'],
        mathSubject: 'General Math',
        mathMode: 'Problem Set Generator',
        mathQuantity: 5,
        mathInput: '',
        setMathSubject: vi.fn(),
        setMathMode: vi.fn(),
        setMathQuantity: vi.fn(),
        setMathInput: vi.fn(),
        setIsMathGraphEnabled: vi.fn(),
        setUseMathSourceContext: vi.fn(),
        handleGenerateMath: vi.fn(),
        t: (k) => k
      }));
      try {
        expect(container.querySelector('[data-sidebar-practice-panel="true"]')).toBeTruthy();
        const st = document.getElementById('allo-sidebar-practice-a11y-css');
        expect(st).toBeTruthy();
        expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
        expect(st.textContent).toContain('@media (forced-colors: active)');
        expect(st.textContent).toContain(':focus-visible');
      } finally {
        unmount();
      }

      const rebuiltPractice = execFileSync(process.execPath, ['-e',
        "const fs=require('fs');process.stdout.write(require('./_build_view_sidebar_panels_module.js').buildSidebarPracticeModule(fs.readFileSync('view_sidebar_panels_source.jsx','utf8')));"
      ], { cwd: ROOT, encoding: 'utf8' });
      expect(rebuiltPractice).toBe(src);
    });

    it('B5. view_sidebar_activities_module.js injects WCAG CSS and provides polite aria-live announcements on mode changes', () => {
      document.getElementById('allo-sidebar-activities-a11y-css')?.remove();
      document.getElementById('allo-sidebar-activities-status')?.remove();
      window.React = React;
      const srSpy = vi.fn();
      window.announceToSR = srSpy;
      const DummyIcon = () => React.createElement('span', { 'aria-hidden': 'true' });
      window.AlloModules = {
        SidebarPanels: {
          activityHelpers: {
            useAiTextAvailable: () => true,
            SIDEBAR_PANEL_UI: { settingsSurface: '', label: '', control: '', textarea: '', checkbox: '', primaryAction: '', help: '', iconButton: '' },
            ResourceCustomInstructions: () => null,
            _spAiKindUsable: () => true,
            AiSetupNotice: () => null,
            Sparkles: DummyIcon, ArrowRight: DummyIcon, Plus: DummyIcon, X: DummyIcon, RefreshCw: DummyIcon
          }
        }
      };
      const src = fs.readFileSync(path.join(ROOT, 'view_sidebar_activities_module.js'), 'utf8');
      // eslint-disable-next-line no-new-func
      new Function(src)();
      const { DbqPanel, BrainstormPanel } = window.AlloModules.SidebarActivities;
      expect(typeof DbqPanel).toBe('function');
      expect(typeof BrainstormPanel).toBe('function');

      const { container, unmount } = mountNode(React.createElement(React.Fragment, null,
        React.createElement(DbqPanel, {
          expandedTools: ['dbq'],
          hasSourceOrAnalysis: true,
          handleGenerate: vi.fn(),
          setDbqMode: vi.fn(),
          setDbqCustomInstructions: vi.fn(),
          t: (_k) => ''
        }),
        React.createElement(BrainstormPanel, {
          expandedTools: ['brainstorm'],
          hasSourceOrAnalysis: true,
          handleGenerate: vi.fn(),
          setBrainstormCustomInstructions: vi.fn(),
          t: (_k) => ''
        })
      ));
      try {
        const st = document.getElementById('allo-sidebar-activities-a11y-css');
        expect(st).toBeTruthy();
        expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
        expect(st.textContent).toContain('@media (forced-colors: active)');
        expect(st.textContent).toContain(':focus-visible');

        const dbqLive = container.querySelector('[data-sidebar-activities-live="dbq"]');
        const bsLive = container.querySelector('[data-sidebar-activities-live="brainstorm"]');
        expect(dbqLive).toBeTruthy();
        expect(dbqLive.getAttribute('aria-live')).toBe('polite');
        expect(dbqLive.getAttribute('role')).toBe('status');
        expect(bsLive).toBeTruthy();
        expect(bsLive.getAttribute('aria-live')).toBe('polite');

        const perspBtn = container.querySelector('[data-help-key="dbq_mode_perspectives"]');
        expect(perspBtn).toBeTruthy();
        act(() => { perspBtn.click(); });

        const globalLive = document.getElementById('allo-sidebar-activities-status');
        expect(globalLive).toBeTruthy();
        expect(globalLive.getAttribute('aria-live')).toBe('polite');
        expect(globalLive.textContent).toContain('perspectives');
        expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('perspectives'));

        const jigsawBtn = Array.from(container.querySelectorAll('[data-help-key="brainstorm_mode_picker"] button')).find((b) => /Jigsaw/i.test(b.textContent || ''));
        expect(jigsawBtn).toBeTruthy();
        act(() => { jigsawBtn.click(); });
        expect(bsLive.textContent).toContain('Jigsaw');
        expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('Jigsaw'));
      } finally {
        unmount();
        delete window.announceToSR;
      }

      const rebuiltActivities = execFileSync(process.execPath, ['-e',
        "const fs=require('fs');process.stdout.write(require('./_build_view_sidebar_panels_module.js').buildSidebarActivitiesModule(fs.readFileSync('view_sidebar_panels_source.jsx','utf8')));"
      ], { cwd: ROOT, encoding: 'utf8' });
      expect(rebuiltActivities).toBe(src);
    });
  });
});
