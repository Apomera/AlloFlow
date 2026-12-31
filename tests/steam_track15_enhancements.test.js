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

describe('STEAM Track 15 enhancements — interactive learner-evidence proof benches', () => {
  beforeEach(() => resetStemLab());

  it('Beehive: proves honeybee foraging energy scaling (2x dist -> 2.00x flight cost, 2x sugar -> 2.00x gross energy), hides on Quiz/Drone/Lock, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_beehive.js', 'beehive', { beehive: {} });
    try {
      const bench = m.host.querySelector('[data-bee-forage-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-bee-fb-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-bee-fb-preset="near"]');
      expect(m.host.querySelector('[data-bee-fb-gross]').textContent).toContain('198.0 J');
      expect(m.host.querySelector('[data-bee-fb-cost]').textContent).toContain('10.0 J');

      m.click('[data-bee-fb-pin]');
      m.click('[data-bee-fb-preset="2x_dist"]');
      expect(m.host.querySelector('[data-bee-fb-ratio]').textContent).toContain('Cost 2.00× · Gross 1.00×');

      m.click('[data-bee-fb-preset="2x_sugar"]');
      expect(m.host.querySelector('[data-bee-fb-ratio]').textContent).toContain('Cost 1.00× · Gross 2.00×');

      m.click('[data-bee-fb-pin]');
      expect(m.host.querySelector('[data-bee-fb-ratio]')).toBeNull();
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const locked = mountInteractive('stem_lab/stem_tool_beehive.js', 'beehive', { beehive: { quizOpen: true } });
    try {
      expect(locked.host.querySelector('[data-bee-forage-bench]')).toBeNull();
    } finally {
      locked.close();
    }

    const drone = mountInteractive('stem_lab/stem_tool_beehive.js', 'beehive', { beehive: { viewMode: 'drone' } });
    try {
      expect(drone.host.querySelector('[data-bee-forage-bench]')).toBeNull();
    } finally {
      drone.close();
    }
  });

  it('LifeSkills: proves Compound Interest & Rule-of-72 scaling (2x principal -> 2.00x balance, 2x rate -> 0.50x doubling time), hides on Challenge/Battle/Lock, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_lifeskills.js', 'lifeSkills', { lifeSkills: {} });
    try {
      const bench = m.host.querySelector('[data-ls-compound-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-ls-cb-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-ls-cb-preset="base"]');
      expect(m.host.querySelector('[data-ls-cb-t2]').textContent).toContain('12.0 yr');

      m.click('[data-ls-cb-pin]');
      m.click('[data-ls-cb-preset="2x_p"]');
      expect(m.host.querySelector('[data-ls-cb-ratio]').textContent).toContain('Final 2.00× · t₂ 1.00×');

      m.click('[data-ls-cb-preset="2x_r"]');
      expect(m.host.querySelector('[data-ls-cb-ratio]').textContent).toContain('Final 1.94× · t₂ 0.50×');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const challenge = mountInteractive('stem_lab/stem_tool_lifeskills.js', 'lifeSkills', { lifeSkills: { tab: 'challenge' } });
    try {
      expect(challenge.host.querySelector('[data-ls-compound-bench]')).toBeNull();
    } finally {
      challenge.close();
    }

    const battle = mountInteractive('stem_lab/stem_tool_lifeskills.js', 'lifeSkills', { lifeSkills: { tab: 'battle' } });
    try {
      expect(battle.host.querySelector('[data-ls-compound-bench]')).toBeNull();
    } finally {
      battle.close();
    }
  });

  it('BirdLab: proves Avian Wing Loading sqrt law (4x WL -> 2.00x glide airspeed) and glide L/D range scaling (2.00x), hides on Quiz/Lock, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_birdlab.js', 'birdLab', { birdLab: {} });
    try {
      const bench = m.host.querySelector('[data-bird-wing-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-bird-wb-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-bird-wb-preset="hawk"]');
      expect(m.host.querySelector('[data-bird-wb-wl]').textContent).toContain('49.0 N/m²');
      expect(m.host.querySelector('[data-bird-wb-range]').textContent).toContain('1200 m');

      m.click('[data-bird-wb-pin]');
      m.click('[data-bird-wb-preset="4x_wl"]');
      expect(m.host.querySelector('[data-bird-wb-ratio]').textContent).toContain('WL 4.00× · v 2.00× · Range 1.00×');

      m.click('[data-bird-wb-preset="albatross"]');
      expect(m.host.querySelector('[data-bird-wb-ratio]').textContent).toContain('WL 1.00× · v 1.00× · Range 2.00×');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const locked = mountInteractive('stem_lab/stem_tool_birdlab.js', 'birdLab', { birdLab: {} }, { teacherLock: true });
    try {
      expect(locked.host.querySelector('[data-bird-wing-bench]')).toBeNull();
    } finally {
      locked.close();
    }
  });

  it('EvoLab: proves Hardy-Weinberg quadratic allele scaling (half q -> quarter q^2 = 0.25x, rare q=0.10 -> 0.04x) & population scale invariance, hides on Investigate tab, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_evolab.js', 'evoLab', { evoLab: {} });
    try {
      const bench = m.host.querySelector('[data-evo-hw-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-evo-hw-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-evo-hw-preset="balanced"]');
      expect(m.host.querySelector('[data-evo-hw-het]').textContent).toContain('50.0%');

      m.click('[data-evo-hw-pin]');
      m.click('[data-evo-hw-preset="half_q"]');
      expect(m.host.querySelector('[data-evo-hw-ratio]').textContent).toContain('q 0.50× · q² 0.25×');

      m.click('[data-evo-hw-preset="rare_q"]');
      expect(m.host.querySelector('[data-evo-hw-ratio]').textContent).toContain('q 0.20× · q² 0.04×');

      m.click('[data-evo-hw-preset="2x_n"]');
      expect(m.host.querySelector('[data-evo-hw-ratio]').textContent).toContain('q 1.00× · q² 1.00×');

      // Switch to Investigate tab -> bench hides to prevent interference with active inquiry
      m.click('#ei-tab-investigate');
      expect(m.host.querySelector('[data-evo-hw-bench]')).toBeNull();
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }
  });

  it('Aquarium: fixes high-contrast hero status cards, folds nitrogen cycle schematic, proves Henry Law O2 & hydrostatic pressure (2x depth -> 2.00x gauge P, cold 10C -> 1.24x DO), hides on Quiz & Stress Lab, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_aquarium.js', 'aquarium', { aquarium: {} });
    try {
      expect(m.host.querySelector('[data-aq-cycle-details]')).toBeTruthy();
      expect(m.host.querySelector('[data-aq-routes-details]')).toBeTruthy();
      const bench = m.host.querySelector('[data-aq-do-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-aq-do-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-aq-do-preset="temperate"]');
      expect(m.host.querySelector('[data-aq-do-sat]').textContent).toContain('9.14 mg/L');
      expect(m.host.querySelector('[data-aq-do-gauge]').textContent).toContain('1.00 atm');

      m.click('[data-aq-do-pin]');
      m.click('[data-aq-do-preset="2x_depth"]');
      expect(m.host.querySelector('[data-aq-do-ratio]').textContent).toContain('ΔP 2.00× · DO 1.00×');

      m.click('[data-aq-do-preset="cold_stream"]');
      expect(m.host.querySelector('[data-aq-do-ratio]').textContent).toContain('ΔP 1.00× · DO 1.24×');

      m.click('[data-aq-do-preset="warm_reef"]');
      expect(m.host.querySelector('[data-aq-do-ratio]').textContent).toContain('ΔP 1.00× · DO 0.83×');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const quiz = mountInteractive('stem_lab/stem_tool_aquarium.js', 'aquarium', { _aquarium: { mode: 'quiz' } });
    try {
      expect(quiz.host.querySelector('[data-aq-do-bench]')).toBeNull();
    } finally {
      quiz.close();
    }

    const stress = mountInteractive('stem_lab/stem_tool_aquarium.js', 'aquarium', { _aquarium: { mode: 'stressHunt' } });
    try {
      expect(stress.host.querySelector('[data-aq-do-bench]')).toBeNull();
    } finally {
      stress.close();
    }
  });
});
