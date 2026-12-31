import { describe, it, expect, beforeEach } from 'vitest';
import { resetStemLab, loadTool, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const ctxStub = new Proxy({}, { get: () => () => ctxStub });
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
      React, toolData, setToolData,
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

describe('STEAM Track 8 enhancements — interactive learner-evidence proof benches', () => {
  beforeEach(() => resetStemLab());

  it('Astronomy: proves Bortle limiting-magnitude drop & Pogson flux scaling, restores cleanly, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_astronomy.js', 'astronomy', { astronomy: { tab: 'tonight', bortleClass: 4 } });
    try {
      expect(m.host.querySelector('[data-astro-sky-bench]')).toBeTruthy();
      expect(m.host.querySelector('[data-astro-sky-svg]')).toBeTruthy();
      const xp0 = m.xpCalls.length;
      m.click('[data-astro-sky-trial="b1"]');
      m.click('[data-astro-sky-freeze]');
      m.click('[data-astro-sky-trial="b9"]');
      const delta = m.host.querySelector('[data-astro-sky-delta]').textContent;
      expect(delta).toContain('6.8');
      expect(delta).toContain('3.0');
      expect(delta).toContain('3.8 mag');
      m.click('[data-astro-sky-restore]');
      expect(m.host.querySelector('[data-astro-sky-delta]').textContent).toContain('6.8');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }
  });

  it('Plate Tectonics: proves deep-time d = v * t displacement scaling across rates and horizons, restores cleanly, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_platetectonics.js', 'plateTectonics', {
      plateTectonics: { simTab: 'sim', _ptPicked: true, _ptCategory: 'sim_quiz', speed: 1 }
    });
    try {
      expect(m.host.querySelector('[data-pt-rate-bench]')).toBeTruthy();
      expect(m.host.querySelector('[data-pt-rate-svg]')).toBeTruthy();
      const xp0 = m.xpCalls.length;
      m.click('[data-pt-rate-trial="mar"]');
      m.click('[data-pt-rate-freeze]');
      m.click('[data-pt-rate-trial="double"]');
      const delta = m.host.querySelector('[data-pt-rate-delta]').textContent;
      expect(delta).toContain('2.5');
      expect(delta).toContain('5.0 cm/yr');
      expect(delta).toContain('2.00×');
      expect(delta).toContain('500 km');
      m.click('[data-pt-rate-horizon="50"]');
      expect(m.host.querySelector('[data-pt-rate-delta]').textContent).toContain('2,500 km');
      m.click('[data-pt-rate-restore]');
      expect(m.host.querySelector('[data-pt-rate-delta]').textContent).toContain('250 km');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }
  });

  it('BridgeLab: proves Euler buckling 4x area scaling & truss depth force drop via live solver, restores cleanly, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_bridgelab.js', 'bridgeLab', { bridgeLab: { tab: 'stress' } });
    try {
      expect(m.host.querySelector('[data-bridge-scale-bench]')).toBeTruthy();
      expect(m.host.querySelector('[data-bridge-scale-svg]')).toBeTruthy();
      const xp0 = m.xpCalls.length;
      m.click('[data-bridge-scale-freeze]');
      const beforeTxt = m.host.querySelector('[data-bridge-scale-delta]').textContent;
      expect(beforeTxt).toContain('0.58');
      m.click('[data-bridge-scale-trial="thicker"]');
      const thickerTxt = m.host.querySelector('[data-bridge-scale-delta]').textContent;
      expect(thickerTxt).toContain('4.00×');
      m.click('[data-bridge-scale-restore]');
      expect(m.host.querySelector('[data-bridge-scale-delta]').textContent).toContain('1.00×');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }
  });

  it('TitrationLab: proves stoichiometric landmarks & hides completely in Challenge/Graded Unknown tab, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_titration.js', 'titrationLab', {
      titrationLab: { safetyChecked: true, labTab: 'titrate', presetId: 'sa_sb', volumeAdded: 0 }
    });
    try {
      expect(m.host.querySelector('[data-titr-curve-bench]')).toBeTruthy();
      expect(m.host.querySelector('[data-titr-curve-svg]')).toBeTruthy();
      const xp0 = m.xpCalls.length;
      m.click('[data-titr-curve-freeze]');
      m.click('[data-titr-curve-trial="half"]');
      expect(m.host.querySelector('[data-titr-curve-delta]').textContent).toContain('0.50 × Veq');
      m.click('[data-titr-curve-trial="equiv"]');
      const eqTxt = m.host.querySelector('[data-titr-curve-delta]').textContent;
      expect(eqTxt).toContain('1.00 × Veq');
      expect(eqTxt).toContain('7.00');
      m.click('[data-titr-curve-restore]');
      expect(m.host.querySelector('[data-titr-curve-delta]').textContent).toContain('0.0 mL');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }
    const ch = mountInteractive('stem_lab/stem_tool_titration.js', 'titrationLab', {
      titrationLab: { safetyChecked: true, labTab: 'challenge', presetId: 'sa_sb' }
    });
    try {
      expect(ch.host.querySelector('[data-titr-curve-bench]')).toBeNull();
    } finally {
      ch.close();
    }
  });

  it('3D Volume Explorer: proves exact k=2 -> 4x SA and 8x Volume square-cube law, Swap L<->W invariance, hides in challenge, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_volume.js', 'volume', { _volume: { mode: 'slider', dims: { l: 3, w: 2, h: 2 } } });
    try {
      expect(m.host.querySelector('[data-vol-scale-bench]')).toBeTruthy();
      expect(m.host.querySelector('[data-vol-scale-svg]')).toBeTruthy();
      const xp0 = m.xpCalls.length;
      m.click('[data-vol-scale-trial="base2"]');
      m.click('[data-vol-scale-freeze]');
      m.click('[data-vol-scale-trial="doubleAll"]');
      const cubeTxt = m.host.querySelector('[data-vol-scale-delta]').textContent;
      expect(cubeTxt).toContain('8.00×');
      expect(cubeTxt).toContain('4.00×');
      m.click('[data-vol-scale-restore]');
      m.click('[data-vol-scale-trial="swapLW"]');
      expect(m.host.querySelector('[data-vol-scale-delta]').textContent).toContain('1.00×');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }
    const ch = mountInteractive('stem_lab/stem_tool_volume.js', 'volume', {
      _volume: { mode: 'slider', dims: { l: 3, w: 2, h: 2 }, challenge: { q: 'Find volume', ans: 12 } }
    });
    try {
      expect(ch.host.querySelector('[data-vol-scale-bench]')).toBeNull();
    } finally {
      ch.close();
    }
  });
});
