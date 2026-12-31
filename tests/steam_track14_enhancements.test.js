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
      update: (bucket, key, val) => setToolData((prev) => ({ ...prev, [bucket]: { ...(prev[bucket] || {}), [key]: val } })),
      updateMulti: (bucket, patch) => setToolData((prev) => ({ ...prev, [bucket]: { ...(prev[bucket] || {}), ...patch } })),
      setStemLabTool: () => {}, setStemLabTab: () => {}, setToolSnapshots: () => {},
      addToast: () => {}, announceToSR: () => {},
      getXP: () => 0,
      awardXP: (...args) => xpCalls.push(args),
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
    clickByText(tag, text) {
      const el = Array.from(host.querySelectorAll(tag)).find((n) => (n.textContent || '').includes(text));
      if (!el) throw new Error(`Missing ${tag} with text: ${text}`);
      act(() => { el.click(); });
    },
    close() {
      try { act(() => root.unmount()); } catch (_) {}
      host.remove();
    }
  };
}

describe('STEAM Track 14 enhancements — interactive learner-evidence proof benches', () => {
  beforeEach(() => resetStemLab());

  it('NutritionLab: proves cellular fuel density (2.25x lipid vs glucose) & mass scaling (2.00x E, 1.00x density), hides when locked, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_nutritionlab.js', 'nutritionLab', { nutritionLab: {} });
    try {
      const bench = m.host.querySelector('[data-nl-atp-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-nl-atp-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-nl-atp-trial="glucose"]');
      expect(m.host.querySelector('[data-nl-atp-delta="energy"]').textContent).toContain('167 kJ');

      m.click('[data-nl-atp-action="freeze"]');
      m.click('[data-nl-atp-trial="swap-lipid"]');
      expect(m.host.querySelector('[data-nl-atp-delta="ratio"]').textContent).toContain('Energy 2.25× · Density 2.25×');

      m.click('[data-nl-atp-action="restore"]');
      m.click('[data-nl-atp-trial="double-mass"]');
      expect(m.host.querySelector('[data-nl-atp-delta="ratio"]').textContent).toContain('Energy 2.00× · Density 1.00×');

      m.click('[data-nl-atp-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const locked = mountInteractive('stem_lab/stem_tool_nutritionlab.js', 'nutritionLab', { nutritionLab: {} }, { quizLock: true });
    try {
      expect(locked.host.querySelector('[data-nl-atp-bench]')).toBeNull();
    } finally {
      locked.close();
    }
  });

  it('CityLab: proves Urban Heat Island albedo & runoff retrofit (0.50x heat & runoff) and 2x irradiance (2.00x heat, 1.00x runoff), hides on Memo/Class tabs, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_citylab.js', 'cityLab', { _cityLab: {} });
    try {
      const bench = m.host.querySelector('[data-city-albedo-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-city-albedo-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-city-albedo-trial="asphalt"]');
      expect(m.host.querySelector('[data-city-albedo-delta="heat"]').textContent).toContain('900 W/m²');

      m.click('[data-city-albedo-action="freeze"]');
      m.click('[data-city-albedo-trial="retrofit-cool"]');
      expect(m.host.querySelector('[data-city-albedo-delta="ratio"]').textContent).toContain('Heat 0.50× · Runoff 0.50×');

      m.click('[data-city-albedo-action="restore"]');
      m.click('[data-city-albedo-trial="double-sun"]');
      expect(m.host.querySelector('[data-city-albedo-delta="ratio"]').textContent).toContain('Heat 2.00× · Runoff 1.00×');

      m.click('[data-city-albedo-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);

      m.click('#citylab-tab-memo');
      expect(m.host.querySelector('[data-city-albedo-bench]')).toBeNull();
    } finally {
      m.close();
    }
  });

  it('SkateLab: proves mechanical energy scaling (4x height -> 2.00x v & 4.00x E; 2x mass -> 1.00x v & 2.00x E), hides during active mission, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_skatelab.js', 'skatelab', { skatelab: {} });
    try {
      const bench = m.host.querySelector('[data-skate-energy-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-skate-energy-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-skate-energy-trial="drop1"]');
      expect(m.host.querySelector('[data-skate-energy-delta="speed"]').textContent).toContain('4.43 m/s');

      m.click('[data-skate-energy-action="freeze"]');
      m.click('[data-skate-energy-trial="quad-height"]');
      expect(m.host.querySelector('[data-skate-energy-delta="ratio"]').textContent).toContain('v 2.00× · E 4.00×');

      m.click('[data-skate-energy-action="restore"]');
      m.click('[data-skate-energy-trial="double-mass"]');
      expect(m.host.querySelector('[data-skate-energy-delta="ratio"]').textContent).toContain('v 1.00× · E 2.00×');

      m.click('[data-skate-energy-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const locked = mountInteractive('stem_lab/stem_tool_skatelab.js', 'skatelab', { skatelab: { activeMission: 'spin_540' } });
    try {
      expect(locked.host.querySelector('[data-skate-energy-bench]')).toBeNull();
    } finally {
      locked.close();
    }
  });

  it('WeatherSystems: proves Clausius-Clapeyron (+10C -> 1.91x vapor capacity) & adiabatic uplift (2x lift -> 2.00x cooling), hides on Forecast Mission & Teacher Guide, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_weathersystems.js', 'weatherSystems', { weatherSystems: {} });
    try {
      const bench = m.host.querySelector('[data-wx-lapse-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-wx-lapse-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-wx-lapse-trial="cool"]');
      expect(m.host.querySelector('[data-wx-lapse-delta="vapor"]').textContent).toContain('12.3 hPa');

      m.click('[data-wx-lapse-action="freeze"]');
      m.click('[data-wx-lapse-trial="warm10"]');
      expect(m.host.querySelector('[data-wx-lapse-delta="ratio"]').textContent).toContain('e_s 1.90× · ΔT 1.00×');

      m.click('[data-wx-lapse-action="restore"]');
      m.click('[data-wx-lapse-trial="double-lift"]');
      expect(m.host.querySelector('[data-wx-lapse-delta="ratio"]').textContent).toContain('e_s 1.00× · ΔT 2.00×');

      m.click('[data-wx-lapse-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    for (const tab of ['forecast', 'teacher']) {
      const q = mountInteractive('stem_lab/stem_tool_weathersystems.js', 'weatherSystems', { weatherSystems: { tab } });
      try {
        expect(q.host.querySelector('[data-wx-lapse-bench]')).toBeNull();
      } finally {
        q.close();
      }
    }
  });

  it('MachineLab: proves Mechanical Advantage & Work Conservation (2x distance -> F_in 0.50x & W 1.00x; 2x load -> F_in 2.00x & W 2.00x), hides outside Machine Shop, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_machinelab.js', 'machineLab', { machineLab: {} });
    try {
      const bench = m.host.querySelector('[data-machine-ma-bench]');
      expect(bench).toBeTruthy();
      const imgWrap = bench.querySelector('[role="img"]');
      expect(imgWrap).toBeTruthy();
      expect((imgWrap.getAttribute('aria-label') || '').length).toBeGreaterThan(10);
      const svg = m.host.querySelector('[data-machine-ma-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-machine-ma-trial="balanced"]');
      expect(m.host.querySelector('[data-machine-ma-delta="effort"]').textContent).toContain('200.0 N');
      expect(m.host.querySelector('[data-machine-ma-delta="work"]').textContent).toContain('200 J');

      m.click('[data-machine-ma-action="freeze"]');
      m.click('[data-machine-ma-trial="double-dist"]');
      expect(m.host.querySelector('[data-machine-ma-delta="ratio"]').textContent).toContain('F_in 0.50× · W 1.00×');

      m.click('[data-machine-ma-action="restore"]');
      m.click('[data-machine-ma-trial="double-load"]');
      expect(m.host.querySelector('[data-machine-ma-delta="ratio"]').textContent).toContain('F_in 2.00× · W 2.00×');

      m.click('[data-machine-ma-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const r = mountInteractive('stem_lab/stem_tool_machinelab.js', 'machineLab', { machineLab: { view: 'range' } });
    try {
      expect(r.host.querySelector('[data-machine-ma-bench]')).toBeNull();
    } finally {
      r.close();
    }
  });
});
