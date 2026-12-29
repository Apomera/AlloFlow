import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const MODULES_DIR = ['desktop/web-app/node_modules', 'node_modules']
  .map((p) => path.resolve(ROOT, p))
  .find((p) => fs.existsSync(path.resolve(p, 'react')));
if (!MODULES_DIR) throw new Error('wave17_stem_cvd_print: no vendored React found');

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
  URL.createObjectURL = vi.fn((b) => { capturedBlob = b; return 'blob:wave17'; });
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

describe('Wave 17 STEM Lab Okabe-Ito CVD Modes & Strict-CSP Zero-PII Printable Lab Sheets (11 Tools)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  // ── GROUP A: Okabe-Ito CVD + Pattern/Non-Color Cues (5 tools) ──

  it('1. titrationLab toggles Okabe-Ito pH indicator palette with numeric pH & shape cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_titration.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('titrationLab', baseCtx({
        toolData: { titrationLab: { safetyChecked: true } },
        announceToSR
      })))
    );
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-titration-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-titration-instance="lab"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-titration-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('\u25B2');
      expect(legend.textContent).toContain('pH');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('2. circuit toggles Okabe-Ito resistor color bands + polarity text/symbol cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_circuit.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('circuit', baseCtx({ announceToSR })))
    );
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-circuit-tool="1"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-circuit-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Positive');
      expect(legend.textContent).toContain('Negative');
      expect(legend.textContent).toContain('\u25B2');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('3. climateExplorer toggles Okabe-Ito warming bands/emissions cues AND exports strict-CSP zero-PII Lab Sheet (.html)', async () => {
    const lab = loadStemTool('stem_tool_climateExplorer.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('climateExplorer', baseCtx({
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        announceToSR
      })))
    );
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('.ce-explorer-root');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-climate-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('+1.5\u00B0C');
      expect(legend.textContent).toContain('dashed');
      expect(announceToSR).toHaveBeenCalled();

      const expBtn = container.querySelector('[data-climate-export="sheet"]');
      expect(expBtn).toBeTruthy();
      announceToSR.mockClear();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Climate Explorer Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('4. ecosystem toggles Okabe-Ito multi-species population palette with line-dash & marker cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_ecosystem.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('ecosystem', baseCtx({ announceToSR })))
    );
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-ecosystem-tool="true"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-ecosystem-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Solid');
      expect(legend.textContent).toContain('Dashed');
      expect(legend.textContent).toContain('\u25CF');
      expect(legend.textContent).toContain('\u25A0');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('5. evoLab toggles Okabe-Ito allele/trait curves palette with marker cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_evolab.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('evoLab', baseCtx({ announceToSR })))
    );
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-evolab-tool="1"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-evolab-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Allele A');
      expect(legend.textContent).toContain('\u25CF');
      expect(legend.textContent).toContain('\u25A0');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  // ── GROUP B: Strict-CSP Zero-PII Printable Lab Sheets (.html) (6 tools) ──

  it('6. aquarium exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_aquarium.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('aquarium', baseCtx({
        toolData: { aquarium: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-aquarium-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Aquarium &amp; Ocean Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('7. molecule exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_molecule.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('molecule', baseCtx({
        toolData: { molecule: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-molecule-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Molecule &amp; Bonding Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('8. physics exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_physics.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('physics', baseCtx({
        toolData: { physics: { angle: 55, velocity: 30, studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-physics-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Physics Projectile Lab Sheet');
      expect(html).toContain('55');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('9. opticsLab exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_optics.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('opticsLab', baseCtx({
        toolData: { opticsLab: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-optics-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Optics Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('10. numberline exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_numberline.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('numberline', baseCtx({
        toolData: { numberline: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-numberline-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Number Line Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('11. protractor (angles) exports strict-CSP zero-PII Lab Sheet (.html) with announceToSR', async () => {
    const lab = loadStemTool('stem_tool_angles.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('protractor', baseCtx({
        toolData: { protractor: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
        announceToSR
      })))
    );
    try {
      const expBtn = container.querySelector('[data-angles-export="sheet"]');
      expect(expBtn).toBeTruthy();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Angle &amp; Protractor Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });
});
