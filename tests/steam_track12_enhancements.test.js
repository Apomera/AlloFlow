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

describe('STEAM Track 12 enhancements — interactive learner-evidence proof benches', () => {
  beforeEach(() => resetStemLab());

  it('BikeLab: proves drivetrain gear ratio & climb torque tradeoff (2x front -> 2.00x speed & 0.50x torque), hides outside menu, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_bikelab.js', 'bikeLab', { bikeLab: {} });
    try {
      expect(m.host.querySelector('[data-bike-gear-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-bike-gear-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-bike-gear-trial="cruiser"]');
      expect(m.host.querySelector('[data-bike-gear-delta="ratio"]').textContent).toContain('2.00:1');

      m.click('[data-bike-gear-action="freeze"]');
      m.click('[data-bike-gear-trial="double-front"]');
      expect(m.host.querySelector('[data-bike-gear-delta="delta"]').textContent).toContain('v 2.00× · τ 0.50×');

      m.click('[data-bike-gear-action="restore"]');
      expect(m.host.querySelector('[data-bike-gear-delta="ratio"]').textContent).toContain('2.00:1');
      m.click('[data-bike-gear-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const q = mountInteractive('stem_lab/stem_tool_bikelab.js', 'bikeLab', { bikeLab: { view: 'gearing' } });
    try {
      expect(q.host.querySelector('[data-bike-gear-bench]')).toBeNull();
    } finally {
      q.close();
    }
  });

  it('Space Colony: proves closed-loop ECLSS water recovery (80% -> 98% gives 0.10x makeup water, 2x crew gives 2.00x), hides in science gate, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_spacecolony.js', 'spaceColony', {});
    try {
      expect(m.host.querySelector('[data-colony-eclss-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-colony-eclss-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-colony-eclss-trial="mars80"]');
      expect(m.host.querySelector('[data-colony-eclss-delta="water"]').textContent).toContain('4.20 kg/day');

      m.click('[data-colony-eclss-action="freeze"]');
      m.click('[data-colony-eclss-trial="eclss-98"]');
      expect(m.host.querySelector('[data-colony-eclss-delta="ratio"]').textContent).toContain('H₂O 0.10× · O₂ 1.00×');

      m.click('[data-colony-eclss-action="restore"]');
      m.click('[data-colony-eclss-trial="double-crew"]');
      expect(m.host.querySelector('[data-colony-eclss-delta="ratio"]').textContent).toContain('H₂O 2.00× · O₂ 2.00×');

      m.click('[data-colony-eclss-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const g = mountInteractive('stem_lab/stem_tool_spacecolony.js', 'spaceColony', { scienceGate: { domain: 'biology', mode: 'mcq', q: 'test', opts: ['A'] } });
    try {
      expect(g.host.querySelector('[data-colony-eclss-bench]')).toBeNull();
    } finally {
      g.close();
    }
  });

  it('Nuclear Lab: proves radioactive half-life decay (+1 -> 0.50x, +2 -> 0.25x) using single-source ISOTOPES, hides in decay mission & reactor, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_nuclearlab.js', 'nuclearLab', { _nuclearLab: {} });
    try {
      expect(m.host.querySelector('[data-nuclear-halflife-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-nuclear-halflife-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-nuclear-halflife-iso="c14"]');
      expect(m.host.querySelector('[data-nuclear-halflife-delta="rem"]').textContent).toContain('100.0%');

      m.click('[data-nuclear-halflife-action="freeze"]');
      m.click('[data-nuclear-halflife-trial="step1"]');
      expect(m.host.querySelector('[data-nuclear-halflife-delta="ratio"]').textContent).toContain('0.50× remaining');

      m.click('[data-nuclear-halflife-action="restore"]');
      m.click('[data-nuclear-halflife-trial="step2"]');
      expect(m.host.querySelector('[data-nuclear-halflife-delta="ratio"]').textContent).toContain('0.25× remaining');

      m.click('[data-nuclear-halflife-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const r = mountInteractive('stem_lab/stem_tool_nuclearlab.js', 'nuclearLab', { _nuclearLab: { nkView: 'reactor' } });
    try {
      expect(r.host.querySelector('[data-nuclear-halflife-bench]')).toBeNull();
    } finally {
      r.close();
    }

    const dm = mountInteractive('stem_lab/stem_tool_nuclearlab.js', 'nuclearLab', { _nuclearLab: { nkView: 'studio', nkStudio: { mission: 'decay' } } });
    try {
      expect(dm.host.querySelector('[data-nuclear-halflife-bench]')).toBeNull();
    } finally {
      dm.close();
    }
  });

  it('SwimLab: proves quadratic drag & cubic power (2x v -> 4.00x F & 8.00x P; 0.5x Cd -> 0.50x), hides outside menu, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_swimlab.js', 'swimLab', { swimLab: { consentAccepted: true, view: 'menu' } });
    try {
      expect(m.host.querySelector('[data-swim-drag-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-swim-drag-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-swim-drag-trial="cruise"]');
      expect(m.host.querySelector('[data-swim-drag-delta="drag"]').textContent).toContain('48.0 N');
      expect(m.host.querySelector('[data-swim-drag-delta="power"]').textContent).toContain('48 W');

      m.click('[data-swim-drag-action="freeze"]');
      m.click('[data-swim-drag-trial="double-v"]');
      expect(m.host.querySelector('[data-swim-drag-delta="ratio"]').textContent).toContain('F 4.00× · P 8.00×');

      m.click('[data-swim-drag-action="restore"]');
      m.click('[data-swim-drag-trial="half-cd"]');
      expect(m.host.querySelector('[data-swim-drag-delta="ratio"]').textContent).toContain('F 0.50× · P 0.50×');

      m.click('[data-swim-drag-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const lab = mountInteractive('stem_lab/stem_tool_swimlab.js', 'swimLab', { swimLab: { consentAccepted: true, view: 'coldShock' } });
    try {
      expect(lab.host.querySelector('[data-swim-drag-bench]')).toBeNull();
    } finally {
      lab.close();
    }
  });

  it('Renewables Lab: proves cubic wind speed (2x v -> 8.00x P) & quadratic blade radius (2x R -> 4.00x P & A), hides in quiz/modules, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_renewables.js', 'renewablesLab', { renewablesLab: {} });
    try {
      expect(m.host.querySelector('[data-renewables-wind-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-renewables-wind-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-renewables-wind-trial="breeze"]');
      m.click('[data-renewables-wind-action="freeze"]');
      m.click('[data-renewables-wind-trial="double-v"]');
      expect(m.host.querySelector('[data-renewables-wind-delta="ratio"]').textContent).toContain('P 8.00× · A 1.00×');

      m.click('[data-renewables-wind-action="restore"]');
      m.click('[data-renewables-wind-trial="double-r"]');
      expect(m.host.querySelector('[data-renewables-wind-delta="ratio"]').textContent).toContain('P 4.00× · A 4.00×');

      m.click('[data-renewables-wind-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const q = mountInteractive('stem_lab/stem_tool_renewables.js', 'renewablesLab', { renewablesLab: { view: 'quiz' } });
    try {
      expect(q.host.querySelector('[data-renewables-wind-bench]')).toBeNull();
    } finally {
      q.close();
    }
  });
});
