import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const MODULES_DIR = ['desktop/web-app/node_modules', 'node_modules']
  .map((p) => path.resolve(ROOT, p))
  .find((p) => fs.existsSync(path.resolve(p, 'react')));
if (!MODULES_DIR) throw new Error('wave19_stem_cvd_final12: no vendored React found');

const React = require(path.resolve(MODULES_DIR, 'react'));
const { createRoot } = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const testUtils = require(path.resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = typeof React.act === 'function' ? React.act : testUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const EXPECTED_CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";

const ctxStub = new Proxy({
  createLinearGradient: () => ({ addColorStop() {} }),
  createRadialGradient: () => ({ addColorStop() {} }),
  measureText: () => ({ width: 20 }),
  getImageData: () => ({ data: new Uint8ClampedArray(4) })
}, { get: (target, key) => target[key] || (() => ctxStub) });

if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = function () { return ctxStub; };
}
if (!global.requestAnimationFrame) global.requestAnimationFrame = () => 0;
if (!global.cancelAnimationFrame) global.cancelAnimationFrame = () => {};
if (!global.ResizeObserver) {
  global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
}
if (!global.IntersectionObserver) {
  global.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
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
    makeBayViewer() { return { attach() {}, sync() {}, nudge() {}, zoom() {}, reset() {}, status() { return 'idle'; } }; },
    makeOrbitViewer() { return { attach() {}, push() {}, onStatusChange() {}, dispose() {}, status() { return 'idle'; } }; },
    studyLights() {},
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

describe('Wave 19 Final 12 Color-Critical STEM Tools: Okabe-Ito CVD Modes & 6 Strict-CSP Zero-PII Printable Lab Sheets', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  it('1. astronomy toggles Okabe-Ito spectral/orbit symbol cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_astronomy.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('astronomy', baseCtx({
        toolData: { astronomy: { tab: 'tonight' } },
        announceToSR
      })))
    );
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-astronomy-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('.selh-astronomy');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-astronomy-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('SPEC-OB');
      expect(legend.textContent).toContain('Inner Orbit');
      expect(legend.textContent).toContain('\u25CF');
      expect(legend.textContent).toContain('\u2605');
      expect(announceToSR).toHaveBeenCalled();

      announceToSR.mockClear();
      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('standard');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('2. birdLab toggles Okabe-Ito plumage/song/habitat badge cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_birdlab.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('birdLab', baseCtx({ announceToSR })))
    );
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-birdlab-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('.birdlab-shell');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-birdlab-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('[WOD]');
      expect(legend.textContent).toContain('[PLM]');
      expect(legend.textContent).toContain('[SNG]');
      expect(legend.textContent).toContain('\u266A');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('3. companionPlanting toggles Okabe-Ito guild/benefit/conflict icon cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_companionplanting.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('companionPlanting', baseCtx({ announceToSR })))
    );
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-companionplanting-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-companion-tool]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-companionplanting-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Nitrogen Fixer');
      expect(legend.textContent).toContain('Beneficial Guild');
      expect(legend.textContent).toContain('Conflict');
      expect(legend.textContent).toContain('\u2715');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('4. coordinate (coordgrid) toggles Okabe-Ito quadrant/point marker shapes AND exports strict-CSP zero-PII Lab Sheet (.html)', async () => {
    const lab = loadStemTool('stem_tool_coordgrid.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('coordinate', baseCtx({
        toolData: {
          _coordGrid: {
            gridPoints: [{ x: 3, y: 4, label: 'A' }, { x: -2, y: 5, label: 'B' }],
            studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK'
          }
        },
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
      const rootEl = container.querySelector('[data-coordgrid-tool="true"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-coordgrid-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Quadrant I');
      expect(legend.textContent).toContain('Quadrant III');
      expect(legend.textContent).toContain('\u25CF');
      expect(legend.textContent).toContain('\u25B2');
      expect(legend.textContent).toContain('\u25A0');
      expect(announceToSR).toHaveBeenCalled();

      const expBtn = container.querySelector('[data-coordgrid-export="sheet"]');
      expect(expBtn).toBeTruthy();
      announceToSR.mockClear();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Coordinate Grid Lab Sheet');
      expect(html).toContain('(3, 4)');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('5. dataLab toggles Okabe-Ito series markers AND exports strict-CSP zero-PII Lab Sheet (.html)', async () => {
    const lab = loadStemTool('stem_tool_datalab.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('dataLab', baseCtx({
        toolData: { dataLab: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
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
      const rootEl = container.querySelector('[data-datalab-launcher="true"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-datalab-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Series A');
      expect(legend.textContent).toContain('Outlier');
      expect(legend.textContent).toContain('\u25CF');
      expect(legend.textContent).toContain('\u25B2');
      expect(announceToSR).toHaveBeenCalled();

      const expBtn = container.querySelector('[data-datalab-export="sheet"]');
      expect(expBtn).toBeTruthy();
      announceToSR.mockClear();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Data Lab Investigation Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('6. galaxy toggles Okabe-Ito Hubble class/spectral symbols AND exports strict-CSP zero-PII Lab Sheet (.html)', async () => {
    const lab = loadStemTool('stem_tool_galaxy.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('galaxy', baseCtx({
        toolData: { galaxy: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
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
      const rootEl = container.querySelector('[data-galaxy-root="true"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-galaxy-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('[SPIRAL]');
      expect(legend.textContent).toContain('[ELLIP]');
      expect(legend.textContent).toContain('[SPEC]');
      expect(announceToSR).toHaveBeenCalled();

      const expBtn = container.querySelector('[data-galaxy-export="sheet"]');
      expect(expBtn).toBeTruthy();
      announceToSR.mockClear();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Galaxy Explorer Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('7. geologyExplorer toggles Okabe-Ito strata/mineral pattern cues AND exports strict-CSP zero-PII Lab Sheet (.html)', async () => {
    const lab = loadStemTool('stem_tool_geologyexplorer.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('geologyExplorer', baseCtx({
        toolData: { geologyExplorer: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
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
      const rootEl = container.querySelector('[data-geology-tool="true"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-geologyexplorer-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Sedimentary Strata');
      expect(legend.textContent).toContain('Igneous Intrusion');
      expect(legend.textContent).toContain('[MIN]');
      expect(announceToSR).toHaveBeenCalled();

      const expBtn = container.querySelector('[data-geologyexplorer-export="sheet"]');
      expect(expBtn).toBeTruthy();
      announceToSR.mockClear();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Geology Explorer Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('8. musicSynth toggles Okabe-Ito note/interval/chord symbol cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_music.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('musicSynth', baseCtx({ announceToSR })))
    );
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-music-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('.allo-music-tool');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-music-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Tonic / Root');
      expect(legend.textContent).toContain('Perfect 5th');
      expect(legend.textContent).toContain('Chord Voicing');
      expect(legend.textContent).toContain('\u266A');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('9. nuclearLab toggles Okabe-Ito alpha/beta/gamma particle badges AND exports strict-CSP zero-PII Lab Sheet (.html)', async () => {
    const lab = loadStemTool('stem_tool_nuclearlab.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('nuclearLab', baseCtx({
        toolData: { nuclearLab: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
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
      const rootEl = container.querySelector('[data-nuclear-lab="true"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-nuclearlab-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('\u03B1 Alpha');
      expect(legend.textContent).toContain('\u03B2 Beta');
      expect(legend.textContent).toContain('\u03B3 Gamma');
      expect(announceToSR).toHaveBeenCalled();

      const expBtn = container.querySelector('[data-nuclearlab-export="sheet"]');
      expect(expBtn).toBeTruthy();
      announceToSR.mockClear();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Nuclear &amp; Radiation Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('10. raptorHunt toggles Okabe-Ito thermal/wind/prey marker cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_raptorhunt.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('raptorHunt', baseCtx({ announceToSR })))
    );
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-raptorhunt-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-raptorhunt-root="true"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-raptorhunt-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('[THM]');
      expect(legend.textContent).toContain('[WND]');
      expect(legend.textContent).toContain('[PRY]');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('11. renewablesLab toggles Okabe-Ito solar/wind/hydro/grid dash & icon cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_renewables.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('renewablesLab', baseCtx({ announceToSR })))
    );
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-renewables-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-renewables-root="true"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-renewables-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Solar PV');
      expect(legend.textContent).toContain('Wind Turbine');
      expect(legend.textContent).toContain('Hydro');
      expect(legend.textContent).toContain('Grid Demand');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('12. rocks toggles Okabe-Ito igneous/sedimentary/metamorphic texture symbols, stays direct-render safe, AND exports strict-CSP zero-PII Lab Sheet (.html)', async () => {
    const lab = loadStemTool('stem_tool_rocks.js');
    const announceToSR = vi.fn();
    // Verify 0-hook direct render(ctx) outside React stays safe
    expect(() => lab._registry.rocks.render(baseCtx())).not.toThrow();

    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('rocks', baseCtx({
        toolData: { rocks: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } },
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
      const rootEl = container.querySelector('[data-rk-explorer]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-rocks-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Igneous');
      expect(legend.textContent).toContain('Sedimentary');
      expect(legend.textContent).toContain('Metamorphic');
      expect(legend.textContent).toContain('[IGN]');
      expect(legend.textContent).toContain('[SED]');
      expect(legend.textContent).toContain('[MET]');
      expect(announceToSR).toHaveBeenCalled();

      const expBtn = container.querySelector('[data-rocks-export="sheet"]');
      expect(expBtn).toBeTruthy();
      announceToSR.mockClear();
      const { blob, download } = captureHtmlExport(() => { act(() => { expBtn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspHtml(html, 'Rocks &amp; Minerals Lab Sheet');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });
});
