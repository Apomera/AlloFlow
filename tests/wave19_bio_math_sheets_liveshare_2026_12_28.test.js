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
if (!MODULES_DIR) throw new Error('wave19_bio_math_sheets_liveshare: no vendored React found');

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

function loadStemTool(filename, extraDeps = []) {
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
  for (const dep of extraDeps) {
    const depSrc = fs.readFileSync(path.join(ROOT, 'stem_lab', dep), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(depSrc)();
  }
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
  URL.createObjectURL = vi.fn((b) => { capturedBlob = b; return 'blob:wave19'; });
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

describe('Wave 19: 9 Strict-CSP Zero-PII Bio/Math Lab Sheets & Live Share Reduced-Motion/A11y Polish', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  // ── Syntax check on all 10 modified JS deliverables ──
  it.each([
    'stem_lab/stem_tool_cellatlas.js',
    'stem_lab/stem_tool_cephalopodlab.js',
    'stem_lab/stem_tool_beehive.js',
    'stem_lab/stem_tool_organismid.js',
    'stem_lab/stem_tool_areamodel.js',
    'stem_lab/stem_tool_areaperimeter.js',
    'stem_lab/stem_tool_arithmetic.js',
    'stem_lab/stem_tool_butterfly.js',
    'stem_lab/stem_tool_decomposer.js',
    'live_share_module.js'
  ])('parses %s cleanly without syntax errors', (relPath) => {
    const src = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    expect(() => new vm.Script(src, { filename: relPath })).not.toThrow();
  });

  // ── GROUP A: 9 Strict-CSP Zero-PII Printable Lab Sheets (.html) with announceToSR ──
  it('A1. cellAtlasLab exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_cellatlas.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('cellAtlasLab', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { cellAtlasLab: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', tissue: 'pancreas' } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-cellatlas-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Cell Atlas Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('A2. cephalopodLab exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_cephalopodlab.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('cephalopodLab', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { cephalopodLab: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', huntsSuccessful: 3 } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-cephalopodlab-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Cephalopod Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('A3. beehive exports strict-CSP zero-PII Lab Sheet (.html) without leaking colonyName and calls announceToSR', async () => {
    const lab = loadStemTool('stem_tool_beehive.js', ['stem_sim_meadow.js']);
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('beehive', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: {
          beehive: {
            studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
            colonyName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
            queenName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK'
          }
        },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-beehive-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Beehive Colony Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('A4. organismId exports strict-CSP zero-PII Lab Sheet (.html) and preserves PHOTO_ID_ENABLED=false & zero timetree.org', async () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab/stem_tool_organismid.js'), 'utf8');
    expect(src).toContain('var PHOTO_ID_ENABLED = false;');
    expect(src.toLowerCase()).not.toContain('timetree.org');

    const lab = loadStemTool('stem_tool_organismid.js');
    expect(lab._registry.organismId.testHooks.photoIdEnabled()).toBe(false);
    expect(lab._registry.organismId.testHooks.time.splits).toBeTruthy();

    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('organismId', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: {
          organismId: {
            studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
            journal: [{ note: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' }]
          }
        },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-organismid-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Taxonomy Explorer Lab Sheet');
      expect(html.toLowerCase()).not.toContain('timetree.org');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('A5. areamodel exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_areamodel.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('areamodel', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { areamodel: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', dims: { rows: 5, cols: 7 } } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-areamodel-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Area Model Lab Sheet');
      expect(html).toContain('24 square units');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('A6. areaPerimeter exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_areaperimeter.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('areaPerimeter', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { areaPerimeter: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-areaperimeter-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Area &amp; Perimeter Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('A7. arithmeticStudio exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_arithmetic.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('arithmeticStudio', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { arithmeticStudio: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-arithmetic-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Arithmetic Strategy Studio Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('A8. butterfly exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_butterfly.js', ['stem_sim_meadow.js']);
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('butterfly', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { butterfly: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-butterfly-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Butterfly Habitat Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('A9. decomposer exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_decomposer.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('decomposer', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { decomposer: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-decomposer-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Material Decomposer Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  // ── GROUP B: Live Share Reduced-Motion, Forced-Colors & Polite ARIA Status Polish ──
  describe('Group B: live_share_module.js & live_share_source.jsx Reduced-Motion, Forced-Colors & Polite ARIA Status', () => {
    beforeEach(() => {
      if (window.AlloModules) delete window.AlloModules.LiveShareView;
      document.getElementById('allo-live-share-a11y-css')?.remove();
      document.getElementById('allo-live-share-status')?.remove();
      window.React = React;
      globalThis.React = React;
      const src = fs.readFileSync(path.join(ROOT, 'live_share_module.js'), 'utf8');
      // eslint-disable-next-line no-new-func
      new Function(src)();
    });

    afterEach(() => {
      document.getElementById('allo-live-share-a11y-css')?.remove();
      document.getElementById('allo-live-share-status')?.remove();
      delete window.announceToSR;
    });

    it('B1. injects scoped @media (prefers-reduced-motion: reduce), @media (forced-colors: active), and :focus-visible CSS', () => {
      const LS = window.AlloModules.LiveShareView;
      expect(LS).toBeTruthy();
      expect(typeof LS.ensureA11yCss).toBe('function');

      const style = document.getElementById('allo-live-share-a11y-css') || LS.ensureA11yCss();
      expect(style).toBeTruthy();
      expect(style.textContent).toContain('.allo-live-share-dialog');
      expect(style.textContent).toContain('[data-live-share-student-workspace]');
      expect(style.textContent).toContain('[data-live-share-student-bar]');
      expect(style.textContent).toContain(':focus-visible');
      expect(style.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(style.textContent).toContain('@media (forced-colors: active)');
    });

    it('B2. provides polite aria-live="polite" role="status" announcements via ensureStatusRegion & announceStatus', () => {
      const LS = window.AlloModules.LiveShareView;
      const srSpy = vi.fn();
      window.announceToSR = srSpy;

      const region = LS.ensureStatusRegion();
      expect(region).toBeTruthy();
      expect(region.getAttribute('role')).toBe('status');
      expect(region.getAttribute('aria-live')).toBe('polite');
      expect(region.getAttribute('aria-atomic')).toBe('true');

      const msg = LS.announceStatus('Live Share room ready for 4 students.');
      expect(msg).toBe('Live Share room ready for 4 students.');
      expect(region.textContent).toBe(msg);
      expect(srSpy).toHaveBeenCalledWith(msg);
    });

    it('B3. keeps live_share_source.jsx and live_share_module.js coherent with zero role="status" elements missing aria-live', () => {
      for (const rel of ['live_share_source.jsx', 'live_share_module.js']) {
        const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
        expect(src).toContain('@media (prefers-reduced-motion: reduce)');
        expect(src).toContain('@media (forced-colors: active)');
        expect(src).toContain('function ensureLiveShareA11yCss');
        expect(src).toContain('function ensureLiveShareStatusRegion');
        expect(src).toContain('function announceLiveShareStatus');
        const lines = src.split(/\r?\n/);
        const missing = [];
        lines.forEach((line, idx) => {
          if (/role="status"|role:\s*"status"/.test(line)) {
            const win = lines.slice(Math.max(0, idx - 1), Math.min(lines.length, idx + 4)).join(' ');
            if (!/aria-live/.test(win)) missing.push(idx + 1);
          }
        });
        expect(missing).toEqual([]);
      }
    });
  });
});
