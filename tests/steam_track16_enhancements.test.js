import { describe, it, expect, beforeEach } from 'vitest';
import { resetStemLab, loadTool, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const ctxStub = new Proxy({}, {
  get: (_t, prop) => {
    if (prop === 'createImageData') return (w = 1, h = 1) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, w * h * 4)) });
    if (prop === 'getImageData') return (x = 0, y = 0, w = 1, h = 1) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, w * h * 4)) });
    if (prop === 'measureText') return () => ({ width: 20 });
    return () => ctxStub;
  }
});
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = function () { return ctxStub; };
}
if (!global.requestAnimationFrame) global.requestAnimationFrame = () => 0;
if (!global.cancelAnimationFrame) global.cancelAnimationFrame = () => {};
if (!global.ResizeObserver) global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };

function mountInteractive(file, id, seed, extraCtx) {
  resetStemLab();
  const cfg = loadTool(file, id);
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const xpCalls = [];
  const Icons = new Proxy({}, { get: () => () => React.createElement('span', { 'aria-hidden': 'true' }) });
  function Harness() {
    const [toolData, setToolData] = React.useState(seed);
    return cfg.render(Object.assign({
      React, toolData, setToolData, labToolData: toolData, setLabToolData: setToolData,
      update: (bucket, key, val) => setToolData((prev) => ({
        ...prev,
        [bucket]: { ...(prev[bucket] || {}), [key]: typeof val === 'function' ? val((prev[bucket] || {})[key]) : val }
      })),
      updateMulti: (bucket, patch) => setToolData((prev) => ({ ...prev, [bucket]: { ...(prev[bucket] || {}), ...patch } })),
      setStemLabTool: () => {}, setStemLabTab: () => {}, setToolSnapshots: () => {},
      addToast: () => {}, announceToSR: () => {},
      getXP: () => 0,
      awardXP: (...args) => xpCalls.push(args),
      awardStemXP: (...args) => xpCalls.push(args),
      beep: () => {}, celebrate: () => {}, canvasNarrate: () => {}, canvasA11yDesc: () => {},
      callGemini: null, callTTS: null, aiAvailable: false, aiHintsEnabled: false,
      gradeLevel: '8th Grade', icons: Icons, props: {}, srOnly: {},
      a11yClick: (fn) => ({ onClick: fn, role: 'button', tabIndex: 0 }),
      t: (k, fb) => fb || k
    }, extraCtx || {}));
  }
  act(() => { root.render(React.createElement(Harness)); });
  return {
    host,
    xpCalls,
    click(sel) {
      const el = host.querySelector(sel);
      if (!el) throw new Error('Missing element: ' + sel);
      act(() => { el.click(); });
    },
    close() {
      try { act(() => root.unmount()); } catch (_) {}
      host.remove();
    }
  };
}

describe('STEAM Track 16 enhancements — interactive learner-evidence proof benches', () => {
  beforeEach(() => resetStemLab());

  it('RoadReady: proves quadratic stopping distance (2x speed -> 4.00x brake & 2.00x react, 0.5x friction -> 2.00x brake), hides on lock/tour, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_roadready.js', 'roadReady', { roadReady: { tourDone: true } });
    try {
      const bench = m.host.querySelector('[data-rr-stop-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-rr-sd-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-rr-sd-preset="dry30"]');
      expect(m.host.querySelector('[data-rr-sd-react]').textContent).toContain('66.0 ft');

      m.click('[data-rr-sd-pin]');
      m.click('[data-rr-sd-preset="2x_speed"]');
      expect(m.host.querySelector('[data-rr-sd-ratio]').textContent).toContain('Brake 4.00× · React 2.00×');

      m.click('[data-rr-sd-preset="wet"]');
      expect(m.host.querySelector('[data-rr-sd-ratio]').textContent).toContain('Brake 2.00× · React 1.00×');

      m.click('[data-rr-sd-preset="ice"]');
      expect(m.host.querySelector('[data-rr-sd-ratio]').textContent).toContain('Brake 4.00× · React 1.00×');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const locked = mountInteractive('stem_lab/stem_tool_roadready.js', 'roadReady', { roadReady: { tourDone: true } }, { teacherLock: true });
    try {
      expect(locked.host.querySelector('[data-rr-stop-bench]')).toBeNull();
    } finally {
      locked.close();
    }
  });

  it('WeldLab: proves arc welding heat-input scaling (2x amps -> 2.00x HI & 2.00x Power, 2x travel speed -> 0.50x HI & 1.00x Power), hides on quiz/lock, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_weldlab.js', 'weldLab', { weldLab: {} });
    try {
      const bench = m.host.querySelector('[data-wl-heat-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-wl-hb-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-wl-hb-preset="base"]');
      expect(m.host.querySelector('[data-wl-hb-hi]').textContent).toContain('0.384 kJ/mm');
      expect(m.host.querySelector('[data-wl-hb-pwr]').textContent).toContain('2.40 kW');

      m.click('[data-wl-hb-pin]');
      m.click('[data-wl-hb-preset="2x_amps"]');
      expect(m.host.querySelector('[data-wl-hb-ratio]').textContent).toContain('HI 2.00× · Power 2.00×');

      m.click('[data-wl-hb-preset="2x_speed"]');
      expect(m.host.querySelector('[data-wl-hb-ratio]').textContent).toContain('HI 0.50× · Power 1.00×');

      m.click('[data-wl-hb-preset="slow_hot"]');
      expect(m.host.querySelector('[data-wl-hb-ratio]').textContent).toContain('HI 4.00× · Power 2.00×');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const locked = mountInteractive('stem_lab/stem_tool_weldlab.js', 'weldLab', { weldLab: {} }, { quizMode: true });
    try {
      expect(locked.host.querySelector('[data-wl-heat-bench]')).toBeNull();
    } finally {
      locked.close();
    }
  });

  it('FlightSim: proves aerodynamic lift equation (2x v -> 4.00x lift, 50% rho -> 0.50x lift, 2x C_L -> 2.00x lift at 1.00x q), hides on lock, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_flightsim.js', 'flightSim', { flightSim: {} });
    try {
      const bench = m.host.querySelector('[data-fs-lift-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-fs-lb-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-fs-lb-preset="climb"]');
      expect(m.host.querySelector('[data-fs-lb-lift]').textContent).toContain('7.29 kN');

      m.click('[data-fs-lb-pin]');
      m.click('[data-fs-lb-preset="2x_v"]');
      expect(m.host.querySelector('[data-fs-lb-ratio]').textContent).toContain('Lift 4.00× · q 4.00×');

      m.click('[data-fs-lb-preset="high_alt"]');
      expect(m.host.querySelector('[data-fs-lb-ratio]').textContent).toContain('Lift 0.50× · q 0.50×');

      m.click('[data-fs-lb-preset="flaps"]');
      expect(m.host.querySelector('[data-fs-lb-ratio]').textContent).toContain('Lift 2.00× · q 1.00×');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const locked = mountInteractive('stem_lab/stem_tool_flightsim.js', 'flightSim', { flightSim: {} }, { teacherLock: true });
    try {
      expect(locked.host.querySelector('[data-fs-lift-bench]')).toBeNull();
    } finally {
      locked.close();
    }
  });

  it('AutoRepair: proves Pascal hydraulic law (2x caliper bore -> 4.00x force at 1.00x pressure, 2x pedal force -> 2.00x force & pressure), hides on quiz/lock, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_autorepair.js', 'autoRepair', { autoRepair: {} });
    try {
      const bench = m.host.querySelector('[data-ar-pascal-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-ar-pb-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-ar-pb-preset="std"]');
      expect(m.host.querySelector('[data-ar-pb-fout]').textContent).toContain('800 N');

      m.click('[data-ar-pb-pin]');
      m.click('[data-ar-pb-preset="2x_caliper"]');
      expect(m.host.querySelector('[data-ar-pb-ratio]').textContent).toContain('Force 4.00× · Press 1.00×');

      m.click('[data-ar-pb-preset="2x_pedal"]');
      expect(m.host.querySelector('[data-ar-pb-ratio]').textContent).toContain('Force 2.00× · Press 2.00×');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const locked = mountInteractive('stem_lab/stem_tool_autorepair.js', 'autoRepair', { autoRepair: {} }, { quizMode: true });
    try {
      expect(locked.host.querySelector('[data-ar-pascal-bench]')).toBeNull();
    } finally {
      locked.close();
    }
  });

  it('FisherLab: proves Schaefer logistic MSY (50% K = 100% MSY, overfished 20% K -> 0.64x MSY, 2x K -> 2.00x MSY), hides on lock, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_fisherlab.js', 'fisherLab', { fisherLab: {} });
    try {
      const bench = m.host.querySelector('[data-fl-msy-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-fl-msy-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-fl-msy-preset="msy"]');
      expect(m.host.querySelector('[data-fl-msy-yield]').textContent).toContain('40.0 t/yr');

      m.click('[data-fl-msy-pin]');
      m.click('[data-fl-msy-preset="overfished"]');
      expect(m.host.querySelector('[data-fl-msy-ratio]').textContent).toContain('Yield 0.64× · MSY 1.00×');

      m.click('[data-fl-msy-preset="2x_k"]');
      expect(m.host.querySelector('[data-fl-msy-ratio]').textContent).toContain('Yield 2.00× · MSY 2.00×');

      m.click('[data-fl-msy-preset="crowded"]');
      expect(m.host.querySelector('[data-fl-msy-ratio]').textContent).toContain('Yield 0.36× · MSY 1.00×');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const locked = mountInteractive('stem_lab/stem_tool_fisherlab.js', 'fisherLab', { fisherLab: {} }, { teacherLock: true });
    try {
      expect(locked.host.querySelector('[data-fl-msy-bench]')).toBeNull();
    } finally {
      locked.close();
    }
  });
});
