import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const MODULES_DIR = ['desktop/web-app/node_modules', 'node_modules']
  .map((p) => path.resolve(ROOT, p))
  .find((p) => fs.existsSync(path.resolve(p, 'react')));
if (!MODULES_DIR) throw new Error('wave18_stem_cvd: no vendored React found');

const React = require(path.resolve(MODULES_DIR, 'react'));
const { createRoot } = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const testUtils = require(path.resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = typeof React.act === 'function' ? React.act : testUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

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

describe('Wave 18 STEM Lab Okabe-Ito Colorblind-Safe + Pattern/Non-Color Cues (8 Tools)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  it('1. microbiology toggles Okabe-Ito Gram stain & colony shape/label cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_microbiology.js');
    const announceToSR = vi.fn();
    function MicroHost() {
      const [td, setTd] = React.useState({ microbiology: { tab: 'bacteria' } });
      return lab.renderTool('microbiology', baseCtx({ toolData: td, setToolData: setTd, announceToSR }));
    }
    const { container, unmount } = mountNode(React.createElement(MicroHost));
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-microbiology-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-microbiology-tool="true"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-microbiology-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Gram+');
      expect(legend.textContent).toContain('Gram\u2212');
      expect(legend.textContent).toContain('\u25CF');
      expect(legend.textContent).toContain('\u25B2');
      expect(legend.textContent).toContain('\u25A0');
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

  it('2. coralReef toggles Okabe-Ito reef health/bleaching tier texture & symbol cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_coralreef.js');
    const announceToSR = vi.fn();
    const { container, unmount } = mountNode(
      React.createElement(() => lab.renderTool('coralReef', baseCtx({ announceToSR })))
    );
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-coralreef-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-coralreef-root="true"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-coralreef-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Bleached');
      expect(legend.textContent).toContain('DHW');
      expect(legend.textContent).toContain('\u25CF');
      expect(legend.textContent).toContain('\u25B2');
      expect(legend.textContent).toContain('\u25C6');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('3. anatomy toggles Okabe-Ito organ system color keys + symbol/label cues, announces to SR, and stays direct-render safe', () => {
    const lab = loadStemTool('stem_tool_anatomy.js');
    const announceToSR = vi.fn();
    // Verify legacy direct render() outside React stays safe (no Invalid hook call)
    expect(() => lab._registry.anatomy.render(baseCtx())).not.toThrow();

    function AnatomyHost() {
      const [td, setTd] = React.useState({});
      return lab.renderTool('anatomy', baseCtx({ toolData: td, setToolData: setTd, announceToSR }));
    }
    const { container, unmount } = mountNode(React.createElement(AnatomyHost));
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-anatomy-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-anatomy-tool="true"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-anatomy-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('[CIR]');
      expect(legend.textContent).toContain('[NER]');
      expect(legend.textContent).toContain('[RES]');
      expect(legend.textContent).toContain('\u25CF');
      expect(legend.textContent).toContain('\u25B2');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('4. plateTectonics toggles Okabe-Ito boundary colors + dash/arrow cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_platetectonics.js');
    const announceToSR = vi.fn();
    function PlateHost() {
      const [td, setTd] = React.useState({});
      return lab.renderTool('plateTectonics', baseCtx({ toolData: td, setToolData: setTd, announceToSR }));
    }
    const { container, unmount } = mountNode(React.createElement(PlateHost));
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-platetectonics-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('.pt-sim-shell');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-platetectonics-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Convergent');
      expect(legend.textContent).toContain('Divergent');
      expect(legend.textContent).toContain('Transform');
      expect(legend.textContent).toContain('Dashed');
      expect(legend.textContent).toContain('\u25B6\u25C0');
      expect(legend.textContent).toContain('\u25C0\u25B6');
      expect(legend.textContent).toContain('\u21C4');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('5. waterCycle toggles Okabe-Ito flux arrows & reservoir states + dash/symbol cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_watercycle.js');
    const announceToSR = vi.fn();
    function WaterHost() {
      const [td, setTd] = React.useState({});
      return lab.renderTool('waterCycle', baseCtx({ toolData: td, setToolData: setTd, announceToSR }));
    }
    const { container, unmount } = mountNode(React.createElement(WaterHost));
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-watercycle-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('.wc-explorer-root');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-watercycle-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Evaporation');
      expect(legend.textContent).toContain('Precipitation');
      expect(legend.textContent).toContain('Dashed');
      expect(legend.textContent).toContain('\u2191');
      expect(legend.textContent).toContain('\u25BC');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('6. wave toggles Okabe-Ito interference/spectrum channel palette + dash/marker cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_wave.js');
    const announceToSR = vi.fn();
    function WaveHost() {
      const [td, setTd] = React.useState({});
      return lab.renderTool('wave', baseCtx({ toolData: td, setToolData: setTd, announceToSR }));
    }
    const { container, unmount } = mountNode(React.createElement(WaveHost));
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-wave-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-wave-tool="true"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-wave-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Solid');
      expect(legend.textContent).toContain('Dashed');
      expect(legend.textContent).toContain('Superposition');
      expect(legend.textContent).toContain('\u25CF');
      expect(legend.textContent).toContain('\u25A0');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('7. magnetism toggles Okabe-Ito North/South polarity + field-line arrow/symbol cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_magnetism.js');
    const announceToSR = vi.fn();
    function MagHost() {
      const [td, setTd] = React.useState({});
      return lab.renderTool('magnetism', baseCtx({ toolData: td, setToolData: setTd, announceToSR }));
    }
    const { container, unmount } = mountNode(React.createElement(MagHost));
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-magnetism-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-magnetism-tool="true"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-magnetism-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('North Pole');
      expect(legend.textContent).toContain('South Pole');
      expect(legend.textContent).toContain('Field Lines');
      expect(legend.textContent).toContain('\u25B2');
      expect(legend.textContent).toContain('\u25BC');
      expect(legend.textContent).toContain('\u2192');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('8. funcGrapher toggles Okabe-Ito multi-function curve colors + dash/marker cues and announces to SR', () => {
    const lab = loadStemTool('stem_tool_funcgrapher.js', ['stem_graph_access.js']);
    const announceToSR = vi.fn();
    function FuncGrapherHost() {
      const [td, setTd] = React.useState({
        funcGrapher: { type: 'quadratic', a: 1, b: 0, c: -1, showDeriv: true, compare: true }
      });
      return lab.renderTool('funcGrapher', baseCtx({ toolData: td, setToolData: setTd, announceToSR }));
    }
    const { container, unmount } = mountNode(React.createElement(FuncGrapherHost));
    try {
      const cvdBtn = container.querySelector('[data-cvd-toggle="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      expect(container.querySelector('[data-funcgrapher-cvd-legend="1"]')).toBeNull();

      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
      const rootEl = container.querySelector('[data-funcgrapher-tool="true"]');
      expect(rootEl && rootEl.getAttribute('data-cvd-palette')).toBe('okabe-ito');
      const legend = container.querySelector('[data-funcgrapher-cvd-legend="1"]');
      expect(legend).toBeTruthy();
      expect(legend.textContent).toContain('Solid');
      expect(legend.textContent).toContain('Dashed');
      expect(legend.textContent).toContain('Dash-Dot');
      expect(legend.textContent).toContain('\u25CF');
      expect(legend.textContent).toContain('\u25B2');
      expect(legend.textContent).toContain('\u25A0');

      const mainCurve = container.querySelector('[data-function-curve="main"]');
      expect(mainCurve && mainCurve.getAttribute('stroke')).toBe('#0072B2');
      const derivCurve = container.querySelector('[data-function-curve="derivative"]');
      expect(derivCurve && derivCurve.getAttribute('stroke')).toBe('#E69F00');
      const cmpCurve = container.querySelector('[data-function-curve="compare"]');
      expect(cmpCurve && cmpCurve.getAttribute('stroke')).toBe('#D55E00');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });
});
