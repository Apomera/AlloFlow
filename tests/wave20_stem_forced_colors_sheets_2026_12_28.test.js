// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');
const MODULES_DIR = ['desktop/web-app/node_modules', 'node_modules']
  .map((p) => path.resolve(ROOT, p))
  .find((p) => fs.existsSync(path.resolve(p, 'react')));
if (!MODULES_DIR) throw new Error('wave20_stem_forced_colors_sheets: no vendored React found');

const React = require(path.resolve(MODULES_DIR, 'react'));
const { createRoot } = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const { renderToStaticMarkup } = require(path.resolve(MODULES_DIR, 'react-dom/server'));
const testUtils = require(path.resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = typeof React.act === 'function' ? React.act : testUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const EXPECTED_CSP_PREFIX = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'";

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

const WAVE20_ALL_18 = [
  { file: 'stem_lab/stem_tool_angles.js', styleId: 'allo-angles-forced-colors-css' },
  { file: 'stem_lab/stem_tool_assessmentliteracy.js', styleId: 'allo-assessmentliteracy-forced-colors-css' },
  { file: 'stem_lab/stem_tool_bikelab.js', styleId: 'allo-bikelab-forced-colors-css' },
  { file: 'stem_lab/stem_tool_coding.js', styleId: 'allo-coding-forced-colors-css' },
  { file: 'stem_lab/stem_tool_echolocation.js', styleId: 'allo-echolocation-forced-colors-css' },
  { file: 'stem_lab/stem_tool_echotrainer.js', styleId: 'allo-echotrainer-forced-colors-css' },
  { file: 'stem_lab/stem_tool_economicslab.js', styleId: 'allo-economicslab-forced-colors-css' },
  { file: 'stem_lab/stem_tool_funcgrapher.js', styleId: 'allo-funcgrapher-forced-colors-css' },
  { file: 'stem_lab/stem_tool_gamestudio.js', styleId: 'allo-gamestudio-forced-colors-css' },
  { file: 'stem_lab/stem_tool_geo.js', styleId: 'allo-geo-forced-colors-css' },
  { file: 'stem_lab/stem_tool_graphcalc.js', styleId: 'allo-graphcalc-forced-colors-css' },
  { file: 'stem_lab/stem_tool_llm_literacy.js', styleId: 'allo-llm-literacy-forced-colors-css' },
  { file: 'stem_lab/stem_tool_music.js', styleId: 'allo-music-forced-colors-css' },
  { file: 'stem_lab/stem_tool_nutritionlab.js', styleId: 'allo-nutritionlab-forced-colors-css' },
  { file: 'stem_lab/stem_tool_oratory.js', styleId: 'allo-oratory-forced-colors-css' },
  { file: 'stem_lab/stem_tool_papertrail.js', styleId: 'allo-papertrail-forced-colors-css' },
  { file: 'stem_lab/stem_tool_playlab.js', styleId: 'allo-playlab-forced-colors-css' },
  { file: 'stem_lab/stem_tool_wave.js', styleId: 'allo-wave-forced-colors-css' }
];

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

function loadStemTool(relPath) {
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
  const src = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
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

function assertStrictCspZeroPiiHtml(html, expectedTitleFragment) {
  expect(html).toContain('<!doctype html>');
  expect(html).toContain('<html lang="en">');
  expect(html).toContain('http-equiv="Content-Security-Policy"');
  expect(html).toContain(EXPECTED_CSP_PREFIX);
  expect(html).toContain("default-src 'none'");
  expect(html).toContain("script-src 'none'");
  expect(html).toContain('name="referrer" content="no-referrer"');
  expect(html).not.toMatch(/<script\b/i);
  expect(html).not.toMatch(/https?:\/\//i);
  expect(html).toMatch(/Zero-PII/i);
  expect(html).toContain('Name:');
  expect(html).toContain('Date:');
  expect(html).toContain('Class:');
  expect(html).not.toContain('PRIVATE_STUDENT_PII_DO_NOT_LEAK');
  expect(html).not.toContain('<img src=x onerror=alert(1)>');
  if (expectedTitleFragment) {
    expect(html).toContain(expectedTitleFragment);
  }
}

describe('Wave 20: 18-Tool Forced-Colors Parity & 9 Strict-CSP Zero-PII Printable Lab Sheets', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  // ── GROUP A: Syntax, Mirror Parity & Forced-Colors / Reduced-Motion / Focus-Visible (all 18 files) ──
  it.each(WAVE20_ALL_18)('A1. $file parses cleanly, matches public mirror, and has forced-colors + reduced-motion + focus-visible', ({ file, styleId }) => {
    const rootBuf = fs.readFileSync(path.join(ROOT, file));
    const pubBuf = fs.readFileSync(path.join(PUBLIC_ROOT, file));
    expect(Buffer.compare(rootBuf, pubBuf), `Mirror drift on ${file}`).toBe(0);

    const src = rootBuf.toString('utf8');
    expect(() => new vm.Script(src, { filename: file })).not.toThrow();
    expect(src).toContain('@media (forced-colors: active)');
    expect(src).toContain('prefers-reduced-motion');
    expect(src).toContain(':focus-visible');

    loadStemTool(file);
    const styleEl = document.getElementById(styleId);
    expect(styleEl, `${file} should inject #${styleId}`).toBeTruthy();
    const css = styleEl.textContent || '';
    expect(css).toContain('@media (forced-colors: active)');
    expect(css).toContain('forced-color-adjust: auto');
    expect(css).toContain('CanvasText');
    expect(css).toContain('ButtonText');
    expect(css).toContain('Highlight');
    expect(css).toContain('HighlightText');
    expect(css).toContain(':focus-visible');
    expect(css).toContain('aria-pressed="true"');
    expect(css).toContain('aria-selected="true"');
  });

  // ── GROUP B: 9 Lab Sheet Files (10 Registered Tools) — Strict-CSP, Zero-PII, Escaping, SSR Safety, announceToSR ──
  const SHEET_CASES = [
    {
      name: 'B1. bikeLab',
      file: 'stem_lab/stem_tool_bikelab.js',
      toolId: 'bikeLab',
      title: 'BikeLab: Physics &amp; Repair Lab Sheet',
      expectedContent: '48T front / 12T rear = 4.00x',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { bikeLab: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', frontTeeth: 48, rearTeeth: 12, repairsDone: 3 } }
      }
    },
    {
      name: 'B2. echolocation',
      file: 'stem_lab/stem_tool_echolocation.js',
      toolId: 'echolocation',
      title: 'Echolocation Lab Sheet',
      expectedContent: '35\u201395 kHz',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { echolocation: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', mothsCaught: 7, sweepHunt: { fmin: 35, fmax: 95, sweepMs: 28 } } }
      }
    },
    {
      name: 'B3. echoTrainer',
      file: 'stem_lab/stem_tool_echotrainer.js',
      toolId: 'echoTrainer',
      title: 'EchoTrainer Lab Sheet',
      expectedContent: 'Cane Tap',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { echoTrainer: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', clickType: 'cane', goalsFound: 4, multiBounce: true } }
      }
    },
    {
      name: 'B4. economicsLab',
      file: 'stem_lab/stem_tool_economicslab.js',
      toolId: 'economicsLab',
      title: 'Economics Lab Sheet',
      expectedContent: '&lt;img src=x onerror=alert(1)&gt;',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', econTab: '<img src=x onerror=alert(1)>', sdDemandShift: 15, sdSupplyShift: -5 }
      }
    },
    {
      name: 'B5. funcGrapher',
      file: 'stem_lab/stem_tool_funcgrapher.js',
      toolId: 'funcGrapher',
      title: 'Function Grapher Lab Sheet',
      expectedContent: 'a = 2, b = -3, c = 5',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { funcGrapher: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', type: 'quadratic', a: 2, b: -3, c: 5, showDeriv: true } }
      }
    },
    {
      name: 'B6. gameStudio',
      file: 'stem_lab/stem_tool_gamestudio.js',
      toolId: 'gameStudio',
      title: 'Game Design Studio Lab Sheet',
      expectedContent: '16 \u00D7 12 tiles',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { gameStudio: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', gameType: 'platformer', gridW: 16, gridH: 12 } }
      }
    },
    {
      name: 'B7a. geoQuiz',
      file: 'stem_lab/stem_tool_geo.js',
      toolId: 'geoQuiz',
      title: 'World Geography Lab Sheet',
      expectedContent: '&lt;img src=x onerror=alert(1)&gt;',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', geoRegionFilter: '<img src=x onerror=alert(1)>', geoScore: 120, geoStreak: 4 }
      }
    },
    {
      name: 'B7b. geometryProver',
      file: 'stem_lab/stem_tool_geo.js',
      toolId: 'geometryProver',
      title: 'Geometry Prover Lab Sheet',
      expectedContent: '&lt;img src=x onerror=alert(1)&gt;',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { geometryProver: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', mode: '<img src=x onerror=alert(1)>' } }
      }
    },
    {
      name: 'B8. oratory',
      file: 'stem_lab/stem_tool_oratory.js',
      toolId: 'oratory',
      title: 'Oratory &amp; Prosody Lab Sheet',
      expectedContent: 'Pacing:',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { oratory: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', warmUpsCompleted: 2, phrasesAnalyzed: 6 } }
      }
    },
    {
      name: 'B9. paperTrail',
      file: 'stem_lab/stem_tool_papertrail.js',
      toolId: 'paperTrail',
      title: 'PaperTrail: Official Documents Lab Sheet',
      expectedContent: 'Before-You-Sign Checklist',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { paperTrail: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', view: 'home' } }
      }
    }
  ];

  it.each(SHEET_CASES)('$name client-mounts strict-CSP zero-PII Lab Sheet (.html), escapes HTML, announces via announceToSR, and preserves SSR goldens', async ({ file, toolId, title, expectedContent, ctxOverrides }) => {
    const lab = loadStemTool(file);
    const announceToSR = vi.fn();
    const ctx = baseCtx({ ...ctxOverrides, announceToSR });

    // SSR golden safety: client-mounted button must emit 0 bytes during renderToStaticMarkup
    const ssrHtml = renderToStaticMarkup(React.createElement(() => lab.renderTool(toolId, ctx)));
    expect(ssrHtml).not.toContain('data-print-sheet="1"');

    // Client mount: button appears and exports strict-CSP zero-PII HTML
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool(toolId, ctx))
    );
    try {
      const btn = container.querySelector('[data-print-sheet="1"]');
      expect(btn, `${toolId} should render client-mounted [data-print-sheet="1"] button`).toBeTruthy();
      expect(btn.getAttribute('type')).toBe('button');
      expect(btn.getAttribute('aria-label')).toBeTruthy();

      const { blob, download } = captureHtmlExport(() => { act(() => { btn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/^alloflow-[a-z0-9-]+-lab-sheet\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspZeroPiiHtml(html, title);
      expect(html).toContain(expectedContent);
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });
});
