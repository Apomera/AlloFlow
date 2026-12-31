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

function mountInteractive(file, id, seed) {
  resetStemLab();
  const cfg = loadTool(file, id);
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const xpCalls = [];
  const Icons = new Proxy({}, { get: () => () => React.createElement('span', { 'aria-hidden': 'true' }) });
  function Harness() {
    const [toolData, setToolData] = React.useState(seed);
    return cfg.render({
      React, toolData, setToolData, labToolData: toolData, setLabToolData: setToolData,
      update: (bucket, key, val) => setToolData((prev) => ({ ...prev, [bucket]: { ...(prev[bucket] || {}), [key]: val } })),
      updateMulti: (bucket, patch) => setToolData((prev) => ({ ...prev, [bucket]: { ...(prev[bucket] || {}), ...patch } })),
      setStemLabTool: () => {}, setStemLabTab: () => {}, setToolSnapshots: () => {},
      addToast: () => {}, announceToSR: () => {},
      awardXP: (...args) => xpCalls.push(args),
      beep: () => {}, celebrate: () => {}, canvasNarrate: () => {}, canvasA11yDesc: () => {},
      callGemini: null, callTTS: null, aiAvailable: false, aiHintsEnabled: false,
      gradeLevel: '8th Grade', icons: Icons, props: {}, srOnly: {},
      a11yClick: (fn) => ({ onClick: fn, role: 'button', tabIndex: 0 }),
      t: (k, fb) => fb || k
    });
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

describe('STEAM Track 10 enhancements — interactive learner-evidence proof benches', () => {
  beforeEach(() => resetStemLab());

  it('Microbiology: moves topic library button inline in header, proves N(t) = N0 * 2^(t/g) scaling, hides in Quiz/Mystery, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_microbiology.js', 'microbiology', { microbiology: { tab: 'home' } });
    try {
      expect(m.host.querySelector('.micro-header-shell .micro-library-toggle')).toBeTruthy();
      expect(m.host.querySelector('[data-micro-growth-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-micro-growth-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-micro-growth-trial="ecoli"]');
      expect(m.host.querySelector('[data-micro-growth-delta="gen"]').textContent).toContain('9.00 gen');
      expect(m.host.querySelector('[data-micro-growth-delta="mult"]').textContent).toContain('512×');

      m.click('[data-micro-growth-action="freeze"]');
      m.click('[data-micro-growth-trial="double-time"]');
      expect(m.host.querySelector('[data-micro-growth-delta="gen"]').textContent).toContain('18.00 gen');
      expect(m.host.querySelector('[data-micro-growth-delta="delta"]').textContent).toContain('+9.00 gen (512×)');

      m.click('[data-micro-growth-action="restore"]');
      expect(m.host.querySelector('[data-micro-growth-delta="gen"]').textContent).toContain('9.00 gen');
      m.click('[data-micro-growth-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    for (const tab of ['quiz', 'mystery']) {
      const q = mountInteractive('stem_lab/stem_tool_microbiology.js', 'microbiology', { microbiology: { tab } });
      try {
        expect(q.host.querySelector('[data-micro-growth-bench]')).toBeNull();
      } finally {
        q.close();
      }
    }
  });

  it('Rocks & Minerals: proves intensive density (2x mass -> 2x volume, 1.00x rho), hides in Quiz/Mystery/Fieldwork, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_rocks.js', 'rocks', { rocks: { mode: 'landscape' } });
    try {
      expect(m.host.querySelector('[data-rocks-density-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-rocks-density-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-rocks-density-trial="quartz"]');
      expect(m.host.querySelector('[data-rocks-density-delta="rho"]').textContent).toContain('2.65 g/cm³');
      m.click('[data-rocks-density-action="freeze"]');
      m.click('[data-rocks-density-trial="double-mass"]');
      expect(m.host.querySelector('[data-rocks-density-delta="ratio"]').textContent).toContain('ρ 1.00× · V 2.00×');

      m.click('[data-rocks-density-trial="gold"]');
      expect(m.host.querySelector('[data-rocks-density-delta="rho"]').textContent).toContain('19.32 g/cm³');
      m.click('[data-rocks-density-action="restore"]');
      expect(m.host.querySelector('[data-rocks-density-delta="rho"]').textContent).toContain('2.65 g/cm³');
      m.click('[data-rocks-density-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    for (const mode of ['quiz', 'mystery', 'fieldwork']) {
      const q = mountInteractive('stem_lab/stem_tool_rocks.js', 'rocks', { rocks: { mode } });
      try {
        expect(q.host.querySelector('[data-rocks-density-bench]')).toBeNull();
      } finally {
        q.close();
      }
    }
  });

  it('Galaxy Explorer: proves Hubble linear v = H0*d scaling (2x distance -> 2.00x velocity & redshift), hides in Quiz, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_galaxy.js', 'galaxy', { galaxy: { simMode: 'galaxy', quizMode: false } });
    try {
      expect(m.host.querySelector('[data-gal-hubble-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-gal-hubble-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-gal-hubble-trial="coma"]');
      expect(m.host.querySelector('[data-gal-hubble-delta="vel"]').textContent).toContain('7,000 km/s');
      m.click('[data-gal-hubble-action="freeze"]');
      m.click('[data-gal-hubble-trial="double-dist"]');
      expect(m.host.querySelector('[data-gal-hubble-delta="vel"]').textContent).toContain('14,000 km/s');
      expect(m.host.querySelector('[data-gal-hubble-delta="ratio"]').textContent).toContain('2.00×');

      m.click('[data-gal-hubble-action="restore"]');
      expect(m.host.querySelector('[data-gal-hubble-delta="vel"]').textContent).toContain('7,000 km/s');
      m.click('[data-gal-hubble-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const q = mountInteractive('stem_lab/stem_tool_galaxy.js', 'galaxy', { galaxy: { simMode: 'galaxy', quizMode: true } });
    try {
      expect(q.host.querySelector('[data-gal-hubble-bench]')).toBeNull();
    } finally {
      q.close();
    }
  });

  it('Moon Mission: proves Tsiolkovsky dv = Isp*g0*ln(MR) logarithmic MR vs linear Isp scaling, hides outside Phase 0, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_moonmission.js', 'moonMission', { moonMission: { missionPhase: 0 } });
    try {
      expect(m.host.querySelector('[data-moon-dv-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-moon-dv-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-moon-dv-trial="saturn_sic"]');
      expect(m.host.querySelector('[data-moon-dv-delta="dv"]').textContent).toContain('3,156 m/s');
      m.click('[data-moon-dv-action="freeze"]');
      m.click('[data-moon-dv-trial="double-mr"]');
      // +263 * 9.80665 * ln(2) = +1788 m/s -> 4944 m/s (1.57x, proving logarithmic, not 2x)
      expect(m.host.querySelector('[data-moon-dv-delta="delta"]').textContent).toContain('1.57×');

      m.click('[data-moon-dv-action="restore"]');
      m.click('[data-moon-dv-trial="upgrade-lh2"]');
      // 421 / 263 = 1.60x linear Isp scaling
      expect(m.host.querySelector('[data-moon-dv-delta="delta"]').textContent).toContain('1.60×');
      m.click('[data-moon-dv-action="restore"]');
      expect(m.host.querySelector('[data-moon-dv-delta="dv"]').textContent).toContain('3,156 m/s');
      m.click('[data-moon-dv-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    for (const missionPhase of [1, 3, 7]) {
      const q = mountInteractive('stem_lab/stem_tool_moonmission.js', 'moonMission', { moonMission: { missionPhase } });
      try {
        expect(q.host.querySelector('[data-moon-dv-bench]')).toBeNull();
      } finally {
        q.close();
      }
    }
  });

  it('Data Studio: proves outlier mean-leverage, +10 constant-range shift, and x2 scaling directly on live dataset, hides in Data Literacy, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_datastudio.js', 'dataStudio', { dataStudio: { workspaceTab: 'chart' } });
    try {
      expect(m.host.querySelector('[data-ds-stat-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-ds-stat-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-ds-stat-trial="symmetric"]');
      expect(m.host.querySelector('[data-ds-stat-delta="center"]').textContent).toContain('40.0 / 40.0');
      expect(m.host.querySelector('[data-ds-stat-delta="spread"]').textContent).toContain('40.0');

      m.click('[data-ds-stat-action="freeze"]');
      m.click('[data-ds-stat-trial="shift-10"]');
      expect(m.host.querySelector('[data-ds-stat-delta="center"]').textContent).toContain('50.0 / 50.0');
      expect(m.host.querySelector('[data-ds-stat-delta="delta"]').textContent).toContain('Range 1.00×');

      m.click('[data-ds-stat-action="restore"]');
      m.click('[data-ds-stat-trial="scale-2"]');
      expect(m.host.querySelector('[data-ds-stat-delta="center"]').textContent).toContain('80.0 / 80.0');
      expect(m.host.querySelector('[data-ds-stat-delta="delta"]').textContent).toContain('Range 2.00×');

      m.click('[data-ds-stat-action="restore"]');
      m.click('[data-ds-stat-trial="outlier"]');
      // Mean jumps to (20+30+40+50+60+240)/6 = 73.3, median only shifts to 45.0
      expect(m.host.querySelector('[data-ds-stat-delta="center"]').textContent).toContain('73.3 / 45.0');
      m.click('[data-ds-stat-action="restore"]');
      expect(m.host.querySelector('[data-ds-stat-delta="center"]').textContent).toContain('40.0 / 40.0');
      m.click('[data-ds-stat-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const lit = mountInteractive('stem_lab/stem_tool_datastudio.js', 'dataStudio', { _dataStudio: { workspaceTab: 'literacy' } });
    try {
      expect(lit.host.querySelector('[data-ds-stat-bench]')).toBeNull();
    } finally {
      lit.close();
    }
  });
});
