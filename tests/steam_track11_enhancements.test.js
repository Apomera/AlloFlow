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
      getXP: () => 0,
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

describe('STEAM Track 11 enhancements — interactive learner-evidence proof benches', () => {
  beforeEach(() => resetStemLab());

  it('Solar System: proves Kepler P=a^(3/2) & S=1361/a^2 scaling (2x a -> 2.83x P & 0.25x S), hides in active quiz, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_solarsystem.js', 'solarSystem', { solarSystem: {} });
    try {
      expect(m.host.querySelector('[data-solar-kepler-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-solar-kepler-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-solar-kepler-trial="earth"]');
      expect(m.host.querySelector('[data-solar-kepler-delta="period"]').textContent).toContain('1.00 yr');
      expect(m.host.querySelector('[data-solar-kepler-delta="flux"]').textContent).toContain('1,361 W/m²');

      m.click('[data-solar-kepler-action="freeze"]');
      m.click('[data-solar-kepler-trial="double-a"]');
      expect(m.host.querySelector('[data-solar-kepler-delta="ratio"]').textContent).toContain('P 2.83× · S 0.25×');

      m.click('[data-solar-kepler-action="restore"]');
      expect(m.host.querySelector('[data-solar-kepler-delta="period"]').textContent).toContain('1.00 yr');
      m.click('[data-solar-kepler-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const q = mountInteractive('stem_lab/stem_tool_solarsystem.js', 'solarSystem', { solarSystem: { quiz: { active: true } } });
    try {
      expect(q.host.querySelector('[data-solar-kepler-bench]')).toBeNull();
    } finally {
      q.close();
    }
  });

  it('Space Station: proves v=sqrt(mu/r), T=2pi*sqrt(r^3/mu), g(420km)=88.0% g0 and 2x r -> v 0.71x & T 2.83x, hides in Orbit/Quiz tabs, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_spacestation.js', 'spaceStation', { spaceStation: { tab: 'map' } });
    try {
      expect(m.host.querySelector('[data-iss-orbit-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-iss-orbit-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-iss-orbit-trial="iss"]');
      expect(m.host.querySelector('[data-iss-orbit-delta="vel"]').textContent).toContain('7.66 km/s');
      expect(m.host.querySelector('[data-iss-orbit-delta="period"]').textContent).toContain('88.0%');

      m.click('[data-iss-orbit-action="freeze"]');
      m.click('[data-iss-orbit-trial="double-r"]');
      expect(m.host.querySelector('[data-iss-orbit-delta="ratio"]').textContent).toContain('v 0.71× · T 2.83×');

      m.click('[data-iss-orbit-action="restore"]');
      expect(m.host.querySelector('[data-iss-orbit-delta="vel"]').textContent).toContain('7.66 km/s');
      m.click('[data-iss-orbit-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    for (const tab of ['orbit', 'quiz']) {
      const q = mountInteractive('stem_lab/stem_tool_spacestation.js', 'spaceStation', { spaceStation: { tab } });
      try {
        expect(q.host.querySelector('[data-iss-orbit-bench]')).toBeNull();
      } finally {
        q.close();
      }
    }
  });

  it('Cyber Defense: proves cryptographic entropy H = L*log2(N) & exponential +4 length gain, hides in timed Triage & Social quiz, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_cyberdefense.js', 'cyberDefense', { cyberDefense: { cyberTab: 'phish', triageActive: false } });
    try {
      expect(m.host.querySelector('[data-cyber-entropy-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-cyber-entropy-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-cyber-entropy-trial="lower8"]');
      expect(m.host.querySelector('[data-cyber-entropy-delta="bits"]').textContent).toContain('37.6 bits');

      m.click('[data-cyber-entropy-action="freeze"]');
      m.click('[data-cyber-entropy-trial="plus4"]');
      expect(m.host.querySelector('[data-cyber-entropy-delta="bits"]').textContent).toContain('56.4 bits');
      expect(m.host.querySelector('[data-cyber-entropy-delta="gain"]').textContent).toContain('+18.8 bits');

      m.click('[data-cyber-entropy-action="restore"]');
      expect(m.host.querySelector('[data-cyber-entropy-delta="bits"]').textContent).toContain('37.6 bits');
      m.click('[data-cyber-entropy-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    for (const seed of [{ cyberTab: 'phish', triageActive: true }, { cyberTab: 'social' }, { cyberTab: 'warroom' }]) {
      const q = mountInteractive('stem_lab/stem_tool_cyberdefense.js', 'cyberDefense', { cyberDefense: seed });
      try {
        expect(q.host.querySelector('[data-cyber-entropy-bench]')).toBeNull();
      } finally {
        q.close();
      }
    }
  });

  it('ThrowLab: proves complementary-angle symmetry (30 vs 60: 1.00x R & 3.00x H) and quadratic speed (2x v0 -> 4.00x R & H), hides during Fix-a-Miss/Drills, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_throwlab.js', 'throwlab', { throwlab: { mode: 'pitching' } });
    try {
      expect(m.host.querySelector('[data-throw-range-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-throw-range-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-throw-range-trial="deg30"]');
      m.click('[data-throw-range-action="freeze"]');
      m.click('[data-throw-range-trial="deg60"]');
      expect(m.host.querySelector('[data-throw-range-delta="ratio"]').textContent).toContain('R 1.00× · H 3.00×');

      m.click('[data-throw-range-action="restore"]');
      m.click('[data-throw-range-trial="double-v"]');
      expect(m.host.querySelector('[data-throw-range-delta="ratio"]').textContent).toContain('R 4.00× · H 4.00×');

      m.click('[data-throw-range-action="restore"]');
      m.click('[data-throw-range-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    for (const seed of [{ mode: 'pitching', drillActive: true }, { mode: 'pitching', fixMiss: { mode: 'pitching', done: false } }]) {
      const q = mountInteractive('stem_lab/stem_tool_throwlab.js', 'throwlab', { throwlab: seed });
      try {
        expect(q.host.querySelector('[data-throw-range-bench]')).toBeNull();
      } finally {
        q.close();
      }
    }
  });

  it('Echolocation: proves round-trip ranging d=c*dt/2 (2x dt -> 2.00x d) and inverse wavelength (2x f -> 0.50x lam), hides outside Sonar tab, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_echolocation.js', 'echolocation', { echolocation: { tab: 'sonar' } });
    try {
      expect(m.host.querySelector('[data-echo-sonar-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-echo-sonar-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-echo-sonar-trial="bat"]');
      expect(m.host.querySelector('[data-echo-sonar-delta="dist"]').textContent).toContain('3.43 m');
      expect(m.host.querySelector('[data-echo-sonar-delta="lam"]').textContent).toContain('6.86 mm');

      m.click('[data-echo-sonar-action="freeze"]');
      m.click('[data-echo-sonar-trial="double-dt"]');
      expect(m.host.querySelector('[data-echo-sonar-delta="ratio"]').textContent).toContain('d 2.00× · λ 1.00×');

      m.click('[data-echo-sonar-action="restore"]');
      m.click('[data-echo-sonar-trial="double-f"]');
      expect(m.host.querySelector('[data-echo-sonar-delta="ratio"]').textContent).toContain('d 1.00× · λ 0.50×');

      m.click('[data-echo-sonar-action="restore"]');
      m.click('[data-echo-sonar-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    for (const tab of ['doppler', 'ecology', 'sweepHunt']) {
      const q = mountInteractive('stem_lab/stem_tool_echolocation.js', 'echolocation', { echolocation: { tab } });
      try {
        expect(q.host.querySelector('[data-echo-sonar-bench]')).toBeNull();
      } finally {
        q.close();
      }
    }
  });
});
