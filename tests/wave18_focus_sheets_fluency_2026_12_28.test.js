// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const MODULES_DIR = ['desktop/web-app/node_modules', 'node_modules']
  .map((p) => path.resolve(ROOT, p))
  .find((p) => fs.existsSync(path.resolve(p, 'react')));
if (!MODULES_DIR) throw new Error('wave18_focus_sheets_fluency: no vendored React found');

const React = require(path.resolve(MODULES_DIR, 'react'));
const { createRoot } = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const testUtils = require(path.resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = typeof React.act === 'function' ? React.act : testUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const EXPECTED_CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";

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
  URL.createObjectURL = vi.fn((b) => { capturedBlob = b; return 'blob:wave18'; });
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

function assertStrictCspHtml(html, expectedTitleFragment) {
  expect(html).toContain('<!doctype html>');
  expect(html).toContain('http-equiv="Content-Security-Policy"');
  expect(html).toContain(EXPECTED_CSP);
  expect(html).toContain('name="referrer" content="no-referrer"');
  expect(html).not.toMatch(/<script\b/i);
  expect(html).toMatch(/Zero-PII/i);
  expect(html).not.toContain('PRIVATE_STUDENT_PII_DO_NOT_LEAK');
  if (expectedTitleFragment) {
    expect(html).toContain(expectedTitleFragment);
  }
}

describe('Wave 18: Syntax, 152/152 STEM Focus-Visible & Keyboard Parity, 6 Strict-CSP Lab Sheets & Fluency A11y', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  // ── Syntax check on all 9 modified deliverables ──
  it.each([
    'stem_lab/stem_tool_bakingscience.js',
    'stem_lab/stem_tool_lifeskills.js',
    'stem_lab/stem_tool_calculus.js',
    'stem_lab/stem_tool_inequality.js',
    'stem_lab/stem_tool_chembalance.js',
    'stem_lab/stem_tool_epidemic.js',
    'stem_lab/stem_tool_coding.js',
    'stem_lab/stem_tool_dataplot.js',
    'fluency_module.js'
  ])('parses %s cleanly without syntax errors', (relPath) => {
    const src = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    expect(() => new vm.Script(src, { filename: relPath })).not.toThrow();
  });

  // ── GROUP A: 4 Final :focus-visible + forced-colors Injections + 152/152 Static Audit ──
  it('A1. bakingScience injects scoped :focus-visible and @media (forced-colors: active) CSS', () => {
    const lab = loadStemTool('stem_tool_bakingscience.js');
    const style = document.getElementById('allo-baking-focus-a11y-css');
    expect(style).toBeTruthy();
    expect(style.textContent).toContain('[data-baking-theme]');
    expect(style.textContent).toContain(':focus-visible');
    expect(style.textContent).toContain('@media (forced-colors: active)');

    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('bakingScience', baseCtx()))
    );
    try {
      expect(container.querySelector('[data-baking-theme]')).toBeTruthy();
    } finally {
      unmount();
    }
  });

  it('A2. lifeSkills injects scoped :focus-visible and @media (forced-colors: active) CSS', () => {
    const lab = loadStemTool('stem_tool_lifeskills.js');
    const style = document.getElementById('allo-lifeskills-focus-a11y-css');
    expect(style).toBeTruthy();
    expect(style.textContent).toContain('[data-lifeskills-root]');
    expect(style.textContent).toContain('[data-stem-tool-shell="lifeSkills"]');
    expect(style.textContent).toContain(':focus-visible');
    expect(style.textContent).toContain('@media (forced-colors: active)');

    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('lifeSkills', baseCtx()))
    );
    try {
      expect(container.querySelector('[data-lifeskills-root="true"]')).toBeTruthy();
    } finally {
      unmount();
    }
  });

  it('A3. calculus injects scoped :focus-visible + forced-colors CSS AND exports strict-CSP zero-PII Lab Sheet (.html)', async () => {
    const lab = loadStemTool('stem_tool_calculus.js');
    const style = document.getElementById('allo-calculus-focus-a11y-css');
    expect(style).toBeTruthy();
    expect(style.textContent).toContain('[data-calculus-root]');
    expect(style.textContent).toContain(':focus-visible');
    expect(style.textContent).toContain('@media (forced-colors: active)');

    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('calculus', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { calculus: { mode: 'midpoint', n: 16, studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
        announceToSR
      })))
    );
    try {
      expect(container.querySelector('[data-calculus-root="true"]')).toBeTruthy();
      const expBtn = container.querySelector('[data-calculus-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Calculus Explorer Lab Sheet');
      expect(html).toContain('16');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('A4. inequality injects scoped :focus-visible + forced-colors CSS AND exports strict-CSP zero-PII Lab Sheet (.html)', async () => {
    const lab = loadStemTool('stem_tool_inequality.js');
    const style = document.getElementById('ineq-keyframes');
    expect(style).toBeTruthy();
    expect(style.textContent).toContain('[data-inequality-root]');
    expect(style.textContent).toContain(':focus-visible');
    expect(style.textContent).toContain('@media (forced-colors: active)');

    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('inequality', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { inequality: { expr: 'x >= -2', studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
        announceToSR
      })))
    );
    try {
      expect(container.querySelector('[data-inequality-root="true"]')).toBeTruthy();
      const expBtn = container.querySelector('[data-inequality-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Inequality Grapher Lab Sheet');
      expect(html).toContain('x &gt;= -2');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('A5. Static audit: ALL 152/152 stem_lab/stem_tool_*.js have both focus-visible and keyboard handlers', () => {
    const stemDir = path.join(ROOT, 'stem_lab');
    const files = fs.readdirSync(stemDir).filter((f) => /^stem_tool_.*\.js$/.test(f)).sort();
    expect(files.length).toBe(152);

    const missingFocus = [];
    const missingKeyboard = [];
    for (const file of files) {
      const src = fs.readFileSync(path.join(stemDir, file), 'utf8');
      if (!/focus-visible/.test(src)) missingFocus.push(file);
      if (!/(onKeyDown|keydown|addEventListener\(['"]key)/i.test(src)) missingKeyboard.push(file);
    }
    expect(missingFocus).toEqual([]);
    expect(missingKeyboard).toEqual([]);
  });

  // ── GROUP B: 4 Remaining Strict-CSP Zero-PII Lab Sheets (.html) ──
  it('B1. chemBalance exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_chembalance.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('chemBalance', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { chemBalance: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-chembalance-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Chemistry &amp; Equation Balancing Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('B2. epidemicSim exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_epidemic.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('epidemicSim', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { epidemicSim: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-epidemic-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Epidemic Modeling Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('B3. codingPlayground exports strict-CSP zero-PII Lab Sheet (.html) without leaking projectName and calls announceToSR', async () => {
    const lab = loadStemTool('stem_tool_coding.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('codingPlayground', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: {
          _codingPlayground: {
            projectName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
            blocks: [{ id: 'b1', type: 'forward', val: 50 }, { id: 'b2', type: 'right', val: 90 }]
          }
        },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-coding-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Coding Playground Lab Sheet');
      expect(html).toContain('forward');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('B4. dataPlot exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_dataplot.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('dataPlot', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: {
          dataPlot: {
            studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
            points: [{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 6 }]
          }
        },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-dataplot-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Data Plotter &amp; Regression Lab Sheet');
      expect(html).toContain('1.000');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  // ── GROUP C: Oral Reading Fluency Accessibility Polish ──
  describe('Group C: fluency_module.js ARIA live status, scoped CSS & Space/Escape keyboard controls', () => {
    let fluencyRoot;

    beforeEach(() => {
      if (window.__alloFluencyKeyboardHandler) {
        document.removeEventListener('keydown', window.__alloFluencyKeyboardHandler);
        delete window.__alloFluencyKeyboardHandler;
      }
      delete window.__alloFluencyKeyboardInstalled;
      if (window.AlloModules) delete window.AlloModules.Fluency;
      document.getElementById('allo-fluency-a11y-css')?.remove();
      document.getElementById('allo-live-fluency')?.remove();

      const src = fs.readFileSync(path.join(ROOT, 'fluency_module.js'), 'utf8');
      // eslint-disable-next-line no-new-func
      new Function(src)();
    });

    afterEach(() => {
      fluencyRoot?.remove();
      fluencyRoot = null;
      if (window.__alloFluencyKeyboardHandler) {
        document.removeEventListener('keydown', window.__alloFluencyKeyboardHandler);
        delete window.__alloFluencyKeyboardHandler;
      }
      delete window.__alloFluencyKeyboardInstalled;
    });

    it('C1. injects scoped :focus-visible, forced-colors, and prefers-reduced-motion CSS', () => {
      const Fluency = window.AlloModules.Fluency;
      expect(Fluency).toBeTruthy();
      expect(typeof Fluency.ensureA11yCss).toBe('function');

      const style = document.getElementById('allo-fluency-a11y-css') || Fluency.ensureA11yCss();
      expect(style).toBeTruthy();
      expect(style.textContent).toContain('[data-fluency-root]');
      expect(style.textContent).toContain('[data-help-key="fluency_mode_panel"]');
      expect(style.textContent).toContain(':focus-visible');
      expect(style.textContent).toContain('@media (forced-colors: active)');
      expect(style.textContent).toContain('@media (prefers-reduced-motion: reduce)');
    });

    it('C2. provides polite aria-live="polite" role="status" announcements for WPM and timer updates', () => {
      const Fluency = window.AlloModules.Fluency;
      const region = Fluency.ensureStatusRegion();
      expect(region).toBeTruthy();
      expect(region.getAttribute('role')).toBe('status');
      expect(region.getAttribute('aria-live')).toBe('polite');

      const wpmMsg = Fluency.announceWpm(114, 96, { readingLevel: 'Independent' });
      expect(wpmMsg).toContain('114 words correct per minute');
      expect(wpmMsg).toContain('96 percent accuracy');
      expect(region.textContent).toBe(wpmMsg);

      const timerMsg = Fluency.announceTimer(30, 'listening');
      expect(timerMsg).toContain('30 seconds remaining');
      expect(region.textContent).toBe(timerMsg);

      const doneMsg = Fluency.announceTimer(0, 'complete');
      expect(doneMsg).toContain('complete');
      expect(region.textContent).toBe(doneMsg);
    });

    it('C3. handles Space & Escape cleanly while ignoring typing targets and preserving Space on buttons/links', () => {
      const Fluency = window.AlloModules.Fluency;
      Fluency.installKeyboardControls();

      fluencyRoot = document.createElement('div');
      fluencyRoot.setAttribute('data-fluency-root', 'true');
      fluencyRoot.setAttribute('tabindex', '-1');

      const passage = document.createElement('p');
      passage.textContent = 'The swift fox jumped across the river.';
      const recBtn = document.createElement('button');
      recBtn.type = 'button';
      recBtn.setAttribute('data-fluency-record-toggle', 'true');
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.setAttribute('data-fluency-close', 'true');
      const link = document.createElement('a');
      link.href = '#help';
      link.textContent = 'Help';
      const input = document.createElement('input');
      const textarea = document.createElement('textarea');
      const select = document.createElement('select');
      const editable = document.createElement('div');
      editable.setAttribute('contenteditable', 'true');

      fluencyRoot.append(passage, recBtn, closeBtn, link, input, textarea, select, editable);
      document.body.appendChild(fluencyRoot);

      const onRec = vi.fn();
      const onClose = vi.fn();
      recBtn.addEventListener('click', onRec);
      closeBtn.addEventListener('click', onClose);

      // Space on passage text toggles recording
      const spPassage = new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true });
      passage.dispatchEvent(spPassage);
      expect(spPassage.defaultPrevented).toBe(true);
      expect(onRec).toHaveBeenCalledTimes(1);

      // Space on buttons and links is preserved natively (not intercepted)
      for (const el of [recBtn, link]) {
        const ev = new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true });
        el.dispatchEvent(ev);
        expect(ev.defaultPrevented).toBe(false);
      }
      expect(onRec).toHaveBeenCalledTimes(1);

      // Space and Escape ignored inside input, textarea, select, contentEditable
      for (const el of [input, textarea, select, editable]) {
        const spEv = new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true });
        el.dispatchEvent(spEv);
        expect(spEv.defaultPrevented).toBe(false);

        const escEv = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
        el.dispatchEvent(escEv);
        expect(escEv.defaultPrevented).toBe(false);
      }
      expect(onRec).toHaveBeenCalledTimes(1);
      expect(onClose).toHaveBeenCalledTimes(0);

      // Escape stops recording first when data-fluency-recording="true"
      fluencyRoot.setAttribute('data-fluency-recording', 'true');
      const escStop = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      passage.dispatchEvent(escStop);
      expect(escStop.defaultPrevented).toBe(true);
      expect(onRec).toHaveBeenCalledTimes(2);
      expect(onClose).toHaveBeenCalledTimes(0);

      // Escape closes panel when not recording
      fluencyRoot.removeAttribute('data-fluency-recording');
      const escClose = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      passage.dispatchEvent(escClose);
      expect(escClose.defaultPrevented).toBe(true);
      expect(onClose).toHaveBeenCalledTimes(1);

      // Pure metrics API stays intact
      const m = Fluency.calculateLocalFluencyMetrics([{ status: 'correct' }, { status: 'correct' }], 60, 2);
      expect(m.accuracy).toBe(100);
      expect(m.wcpm).toBe(2);
    });
  });
});
