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

describe('STEAM Track 9 enhancements — interactive learner-evidence proof benches', () => {
  beforeEach(() => resetStemLab());

  it('Anatomy: proves CO = HR * SV and V_E = RR * V_T scaling, moves CVD toggle into topbar, hides in Quiz/Spotter, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_anatomy.js', 'anatomy', { anatomy: { system: 'skeletal', view: 'anterior', _activeTab: 'explore' } });
    try {
      expect(m.host.querySelector('.anatomy-topbar [data-anatomy-cvd-bar="1"]')).toBeTruthy();
      expect(m.host.querySelector('[data-anat-phys-bench]')).toBeTruthy();
      const svg = m.host.querySelector('[data-anat-phys-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-anat-phys-trial="rest"]');
      m.click('[data-anat-phys-freeze]');
      m.click('[data-anat-phys-trial="double-hr"]');
      expect(m.host.querySelector('[data-anat-phys-delta="co"]').textContent).toContain('9.80 L/min');
      expect(m.host.querySelector('[data-anat-phys-delta="ratio"]').textContent).toContain('CO ×2.00');

      m.click('[data-anat-phys-trial="sprint"]');
      expect(m.host.querySelector('[data-anat-phys-delta="co"]').textContent).toContain('21.00 L/min');
      m.click('[data-anat-phys-restore]');
      expect(m.host.querySelector('[data-anat-phys-delta="co"]').textContent).toContain('4.90 L/min');
      m.click('[data-anat-phys-clear]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    for (const tab of ['quiz', 'spotter']) {
      const q = mountInteractive('stem_lab/stem_tool_anatomy.js', 'anatomy', { anatomy: { system: 'skeletal', _activeTab: tab, quizMode: tab === 'quiz' } });
      try {
        expect(q.host.querySelector('[data-anat-phys-bench]')).toBeNull();
      } finally {
        q.close();
      }
    }
  });

  it('Logic Lab: proves Contrapositive equivalence & Converse counterexample, hides while Predict First is locked or in Challenges, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_logiclab.js', 'logicLab', { logicLab: { mode: 'truth', expression: 'P → Q', predictMode: false } });
    try {
      expect(m.host.querySelector('[data-ll-law-bench]')).toBeTruthy();
      expect(m.host.querySelector('[data-ll-law-svg]')).toBeTruthy();
      const xp0 = m.xpCalls.length;
      m.click('[data-ll-law-freeze]');
      m.click('[data-ll-law-trial="contra"]');
      expect(m.host.querySelector('[data-ll-law-delta="equiv"]').textContent).toContain('Equivalent (0 counterexamples)');
      expect(m.host.querySelector('[data-ll-law-delta="density"]').textContent).toContain('75%');

      m.click('[data-ll-law-trial="conv"]');
      expect(m.host.querySelector('[data-ll-law-delta="equiv"]').textContent).toContain('Not equivalent');

      m.click('[data-ll-law-trial="taut"]');
      expect(m.host.querySelector('[data-ll-law-delta="density"]').textContent).toContain('100%');
      m.click('[data-ll-law-restore]');
      expect(m.host.querySelector('[data-ll-law-delta="equiv"]').textContent).toContain('Equivalent (0 counterexamples)');
      m.click('[data-ll-law-clear]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const locked = mountInteractive('stem_lab/stem_tool_logiclab.js', 'logicLab', { logicLab: { mode: 'truth', expression: 'P → Q', predictMode: true, predictRevealed: false } });
    try {
      expect(locked.host.querySelector('[data-ll-law-bench]')).toBeNull();
    } finally {
      locked.close();
    }

    const chall = mountInteractive('stem_lab/stem_tool_logiclab.js', 'logicLab', { logicLab: { mode: 'challenges', expression: 'P → Q' } });
    try {
      expect(chall.host.querySelector('[data-ll-law-bench]')).toBeNull();
    } finally {
      chall.close();
    }
  });

  it('Unit Converter: hides while Predict-First masks result, proves 10x linear scaling & Swap reciprocal once revealed, zero unearned XP', () => {
    const masked = mountInteractive('stem_lab/stem_tool_unitconvert.js', 'unitConvert', {
      unitConvert: { tab: 'convert', category: 'length', fromUnit: 'm', toUnit: 'cm', value: 1, predictBeforeConvert: true }
    });
    try {
      expect(masked.host.querySelector('[data-uc-scale-bench]')).toBeNull();
    } finally {
      masked.close();
    }

    const m = mountInteractive('stem_lab/stem_tool_unitconvert.js', 'unitConvert', {
      unitConvert: { tab: 'convert', category: 'length', fromUnit: 'm', toUnit: 'cm', value: 1, guessFirst: false, predictBeforeConvert: false }
    });
    try {
      expect(m.host.querySelector('[data-uc-scale-bench]')).toBeTruthy();
      expect(m.host.querySelector('[data-uc-scale-svg]')).toBeTruthy();
      const xp0 = m.xpCalls.length;
      m.click('[data-uc-scale-freeze]');
      m.click('[data-uc-scale-trial="x10"]');
      expect(m.host.querySelector('[data-uc-scale-delta="ratio"]').textContent).toContain('Out ×10');
      expect(m.host.querySelector('[data-uc-scale-delta="ratio"]').textContent).toContain('In ×10');

      m.click('[data-uc-scale-trial="swap"]');
      expect(m.host.querySelector('[data-uc-scale-delta="rule"]').textContent).toContain('Larger target unit');
      m.click('[data-uc-scale-restore]');
      expect(m.host.querySelector('[data-uc-scale-delta="factor"]').textContent).toContain('100');
      m.click('[data-uc-scale-clear]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }
  });

  it('Multiplication Table: proves commutative invariance & distributive 7x8 split, hides when answers hidden or Speed Run active, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_multtable.js', 'multtable', {
      _multExt: { mtTab: 'practice', visualA: 7, visualB: 8 }
    });
    try {
      expect(m.host.querySelector('[data-mt-dist-bench]')).toBeTruthy();
      expect(m.host.querySelector('[data-mt-dist-svg]')).toBeTruthy();
      const xp0 = m.xpCalls.length;
      expect(m.host.querySelector('[data-mt-dist-delta="split"]').textContent).toContain('35 + 21 = 56');
      m.click('[data-mt-dist-freeze]');
      m.click('[data-mt-dist-trial="swap"]');
      const twinTxt = m.host.querySelector('[data-mt-dist-delta="ratio"]').textContent;
      expect(twinTxt).toContain('×1.00');
      expect(twinTxt).toContain('Commutative twin');

      m.click('[data-mt-dist-restore]');
      m.click('[data-mt-dist-trial="classic-7x8"]');
      m.click('[data-mt-dist-split]');
      expect(m.host.querySelector('[data-mt-dist-delta="split"]').textContent).toContain('28 + 28 = 56');
      m.click('[data-mt-dist-clear]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const speed = mountInteractive('stem_lab/stem_tool_multtable.js', 'multtable', {
      _multExt: { mtTab: 'practice', visualA: 7, visualB: 8 },
      _multTimer: { active: true, timeLeft: 90, score: 0, total: 0 }
    });
    try {
      expect(speed.host.querySelector('[data-mt-dist-bench]')).toBeNull();
    } finally {
      speed.close();
    }
  });

  it('Semiconductor Lab: proves Varshni heating gap drop & carrier surge, GaN UV cutoff, hides in Challenge/Battle, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_semiconductor.js', 'semiconductor', {
      semiconductor: { mode: 'explore', subtool: 'bandgap', material: 'silicon', temperature: 300 }
    });
    try {
      expect(m.host.querySelector('[data-semi-gap-bench]')).toBeTruthy();
      expect(m.host.querySelector('[data-semi-gap-svg]')).toBeTruthy();
      const xp0 = m.xpCalls.length;
      m.click('[data-semi-gap-freeze]');
      m.click('[data-semi-gap-trial="si-600"]');
      expect(m.host.querySelector('[data-semi-gap-delta="eg"]').textContent).toContain('-0.');
      expect(m.host.querySelector('[data-semi-gap-delta="carriers"]').textContent).toContain('vs base');

      m.click('[data-semi-gap-trial="gan-300"]');
      expect(m.host.querySelector('[data-semi-gap-delta="cutoff"]').textContent).toContain('Ultraviolet');
      m.click('[data-semi-gap-restore]');
      expect(m.host.querySelector('[data-semi-gap-delta="eg"]').textContent).toContain('1.12');
      m.click('[data-semi-gap-clear]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    for (const mode of ['challenge', 'battle']) {
      const ch = mountInteractive('stem_lab/stem_tool_semiconductor.js', 'semiconductor', { semiconductor: { mode } });
      try {
        expect(ch.host.querySelector('[data-semi-gap-bench]')).toBeNull();
      } finally {
        ch.close();
      }
    }
  });
});
