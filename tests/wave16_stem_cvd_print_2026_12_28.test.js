import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const MODULES_DIR = ['desktop/web-app/node_modules', 'node_modules']
  .map((p) => path.resolve(ROOT, p))
  .find((p) => fs.existsSync(path.resolve(p, 'react')));
if (!MODULES_DIR) throw new Error('wave16_stem_cvd_print: no vendored React found');

const React = require(path.resolve(MODULES_DIR, 'react'));
const { createRoot } = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const testUtils = require(path.resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = typeof React.act === 'function' ? React.act : testUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const EXPECTED_CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";

const ctxStub = new Proxy({}, { get: () => () => ctxStub });
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = function () { return ctxStub; };
}
if (!global.requestAnimationFrame) global.requestAnimationFrame = () => 0;
if (!global.cancelAnimationFrame) global.cancelAnimationFrame = () => {};
if (!window.matchMedia) {
  window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} });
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
    ensureThree() { return new Promise(() => {}); }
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
    setToolSnapshots: noop,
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
  URL.createObjectURL = vi.fn((b) => { capturedBlob = b; return 'blob:wave16'; });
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
  if (expectedTitleFragment) {
    expect(html).toContain(expectedTitleFragment);
  }
}

describe('Wave 16 STEM Lab CVD Palettes, Focus-Visible CSS & Strict-CSP HTML Exports (9 Tools)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  it('1. dnaLab toggles Okabe-Ito colorblind-safe base-pair palette with shape cues and exports strict-CSP Lab Notebook (.html)', async () => {
    const lab = loadStemTool('stem_tool_dna.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('dnaLab', baseCtx({ announceToSR })))
    );
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-dna-tool]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-dna-base-legend="cvd"]');
      expect(legend && legend.textContent).toContain('\u25B2');
      expect(legend && legend.textContent).toContain('\u25A0');
      expect(announceToSR).toHaveBeenCalled();

      const expBtn = container.querySelector('[data-dna-export="notebook"]');
      expect(expBtn).toBeTruthy();
      announceToSR.mockClear();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'DNA &amp; Genetics Lab Notebook');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('2. cell toggles Okabe-Ito colorblind-safe organelle palette with shape cues and exports strict-CSP Lab Notebook (.html)', async () => {
    const lab = loadStemTool('stem_tool_cell.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('cell', baseCtx({ announceToSR })))
    );
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-cell-tool]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-cell-cvd-legend="1"]');
      expect(legend && legend.textContent).toContain('Mitochondria');
      expect(legend && legend.textContent).toContain('\u25B2');
      expect(announceToSR).toHaveBeenCalled();

      const expBtn = container.querySelector('[data-cell-export="notebook"]');
      expect(expBtn).toBeTruthy();
      announceToSR.mockClear();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Cell Biology Lab Notebook');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('3. a11yAuditor injects scoped :focus-visible + forced-colors CSS, provides polite aria-live feedback, and exports strict-CSP Report (.html)', async () => {
    const lab = loadStemTool('stem_tool_a11yauditor.js');
    const css = document.getElementById('allo-a11yauditor-css');
    expect(css).toBeTruthy();
    expect(css.textContent).toContain(':focus-visible');
    expect(css.textContent).toContain('@media (forced-colors: active)');

    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('a11yAuditor', baseCtx({ announceToSR })))
    );
    try {
      const liveRegion = container.querySelector('[data-a11y-live-status="1"][aria-live="polite"]');
      expect(liveRegion).toBeTruthy();

      const expBtn = container.querySelector('[data-a11yauditor-export="html"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Digital Accessibility Lab Report');
      expect(liveRegion.textContent).toContain('Report');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('4. dataStudio injects scoped :focus-visible + forced-colors CSS, provides polite aria-live feedback, and exports strict-CSP Report (.html)', async () => {
    const lab = loadStemTool('stem_tool_datastudio.js');
    const css = document.getElementById('allo-datastudio-focus-css');
    expect(css).toBeTruthy();
    expect(css.textContent).toContain(':focus-visible');
    expect(css.textContent).toContain('@media (forced-colors: active)');

    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('dataStudio', baseCtx({ announceToSR })))
    );
    try {
      const liveRegion = container.querySelector('[data-datastudio-live-status="1"][aria-live="polite"]');
      expect(liveRegion).toBeTruthy();

      const expBtn = container.querySelector('[data-datastudio-export="html"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Data Studio Analytics Report');
      expect(liveRegion.textContent).toContain('Report');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('5. brainAtlas exports strict-CSP zero-PII Study Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_brainatlas.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('brainAtlas', baseCtx({ announceToSR })))
    );
    try {
      const expBtn = container.querySelector('[data-brainatlas-export="study-sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Brain Atlas Study Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('6. graphCalc exports strict-CSP zero-PII Study Sheet / Worked Steps (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_graphcalc.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('graphCalc', baseCtx({ announceToSR })))
    );
    try {
      const expBtn = container.querySelector('[data-graphcalc-export="study-sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Graphing Calculator Study Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('7. algebraCAS exports strict-CSP zero-PII Worked Steps (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_algebracas.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('algebraCAS', baseCtx({
        toolData: { algebraCAS: { input: '3x - 4 = 11', _solveCount: 2 } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-algebracas-export="worked-steps"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Algebra CAS Worked Steps');
      expect(html).toContain('3x - 4 = 11');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('8. playlab toggles Okabe-Ito Colorblind-Safe Sprite & HUD Palette with distinct shape cues on hazards, goals, and collectibles', () => {
    const lab = loadStemTool('stem_tool_playlab.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('playlab', baseCtx({ announceToSR })))
    );
    try {
      const cvdBtn = container.querySelector('[data-playlab-cvd="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-playlab-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('.playlab-root');
      expect(rootEl && rootEl.getAttribute('data-playlab-cvd-active')).toBe('1');

      const legend = container.querySelector('[data-playlab-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.querySelector('[data-playlab-cvd-cue="hazard"]')).toBeTruthy();
      expect(legend.querySelector('[data-playlab-cvd-cue="goal"]')).toBeTruthy();
      expect(legend.querySelector('[data-playlab-cvd-cue="collectible"]')).toBeTruthy();
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('9. worldBuilder exports strict-CSP zero-PII World Atlas & Lore Sheet (.html)', async () => {
    const lab = loadStemTool('stem_tool_worldbuilder.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('worldBuilder', baseCtx({
        toolData: { worldBuilder: { characterName: 'PRIVATE_STUDENT_NAME_DO_NOT_LEAK', writingPower: 42, totalXP: 120 } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-worldbuilder-export="atlas"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'World Atlas &amp; Lore Sheet');
      expect(html).not.toContain('PRIVATE_STUDENT_NAME_DO_NOT_LEAK');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });
});
