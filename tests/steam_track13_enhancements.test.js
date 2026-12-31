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

describe('STEAM Track 13 enhancements — interactive learner-evidence proof benches', () => {
  beforeEach(() => resetStemLab());

  it('Singing Lab: proves octave (2.00x f, 0.50x lambda) and perfect fifth (1.50x f), hides in assessment tabs, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_singing.js', 'singing', { singing: {} });
    try {
      const bench = m.host.querySelector('[data-sing-pitch-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-sing-pitch-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-sing-pitch-trial="a4"]');
      expect(bench.textContent).toContain('440.0 Hz');

      m.click('[data-sing-pitch-action="freeze"]');
      m.click('[data-sing-pitch-trial="octave"]');
      expect(bench.textContent).toContain('880.0 Hz');
      expect(bench.textContent).toContain('f 2.00× · λ 0.50×');

      m.click('[data-sing-pitch-action="restore"]');
      expect(bench.textContent).toContain('440.0 Hz');
      m.click('[data-sing-pitch-trial="fifth"]');
      expect(bench.textContent).toContain('f 1.50×');

      m.click('[data-sing-pitch-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);

      m.clickByText('button', 'Interval Singer');
      expect(m.host.querySelector('[data-sing-pitch-bench]')).toBeNull();
    } finally {
      m.close();
    }
  });

  it('Companion Planting: proves Land Equivalent Ratio (LER invariant 1.00x & Yield 2.00x on 2x area), hides in quiz/pair-guess, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_companionplanting.js', 'companionPlanting', { companionPlanting: {} });
    try {
      const bench = m.host.querySelector('[data-cp-ler-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-cp-ler-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-cp-ler-trial="guild"]');
      expect(bench.textContent).toContain('LER = 1.30');

      m.click('[data-cp-ler-action="freeze"]');
      m.click('[data-cp-ler-trial="double-area"]');
      expect(bench.textContent).toContain('LER 1.00× · Yield 2.00×');
      expect(bench.textContent).toContain('2.60 ha');

      m.click('[data-cp-ler-action="restore"]');
      expect(bench.textContent).toContain('1.30 ha');
      m.click('[data-cp-ler-trial="boost-b"]');
      expect(bench.textContent).toContain('LER = 1.55');

      m.click('[data-cp-ler-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    const q = mountInteractive('stem_lab/stem_tool_companionplanting.js', 'companionPlanting', { companionPlanting: { showQuiz: true } });
    try {
      expect(q.host.querySelector('[data-cp-ler-bench]')).toBeNull();
    } finally {
      q.close();
    }

    const pg = mountInteractive('stem_lab/stem_tool_companionplanting.js', 'companionPlanting', { companionPlanting: { pairGuessMode: true } });
    try {
      expect(pg.host.querySelector('[data-cp-ler-bench]')).toBeNull();
    } finally {
      pg.close();
    }
  });

  it('GIS Studio: proves Mercator sec^2 latitude distortion (0 -> 60 deg gives Lin 2.00x & Area 4.00x) and NDVI drought drop, hides in review tabs, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_gisstudio.js', 'gisStudio', { gisStudio: {} });
    try {
      const bench = m.host.querySelector('[data-gis-scale-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-gis-scale-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-gis-scale-trial="equator"]');
      expect(bench.textContent).toContain('Linear 1.00× · Area 1.00×');

      m.click('[data-gis-scale-action="freeze"]');
      m.click('[data-gis-scale-trial="lat60"]');
      expect(bench.textContent).toContain('Linear 2.00× · Area 4.00×');
      expect(bench.textContent).toContain('Lin 2.00× · Area 4.00×');

      m.click('[data-gis-scale-action="restore"]');
      expect(bench.textContent).toContain('Area 1.00×');
      m.click('[data-gis-scale-trial="drought"]');
      expect(bench.textContent).toContain('NDVI = 0.00');

      m.click('[data-gis-scale-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);

      m.clickByText('button', 'Quality Review');
      expect(m.host.querySelector('[data-gis-scale-bench]')).toBeNull();
    } finally {
      m.close();
    }
  });

  it('Arithmetic Studio: proves distributive partial products (6x14=84, x10 shift -> 10.00x, 2x factor -> 2.00x), hides in practice/assessment tab, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_arithmetic.js', 'arithmeticStudio', { arithmeticStudio: {} });
    try {
      const bench = m.host.querySelector('[data-arith-area-bench]');
      expect(bench).toBeTruthy();
      const svg = m.host.querySelector('[data-arith-area-svg]');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-arith-area-trial="c6x14"]');
      expect(bench.textContent).toContain('6 × 14 = 60 + 24 = 84');

      m.click('[data-arith-area-action="freeze"]');
      m.click('[data-arith-area-trial="shift10"]');
      expect(bench.textContent).toContain('= 840');
      expect(bench.textContent).toContain('10.00×');

      m.click('[data-arith-area-action="restore"]');
      expect(bench.textContent).toContain('= 84');
      m.click('[data-arith-area-trial="double-a"]');
      expect(bench.textContent).toContain('= 168');
      expect(bench.textContent).toContain('2.00×');

      m.click('[data-arith-area-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);

      const practiceBtn = Array.from(m.host.querySelectorAll('[role="tab"], button')).find((n) => /Practice/i.test(n.textContent || ''));
      if (practiceBtn) {
        act(() => { practiceBtn.click(); });
        expect(m.host.querySelector('[data-arith-area-bench]')).toBeNull();
      }
    } finally {
      m.close();
    }
  });

  it('Music Synthesizer: proves Nyquist ceiling (2x fs -> Nyq 2.00x) and dB intensity (+10 dB -> I 10.00x), hides in theory/timbreHunt/intervalGame, zero unearned XP', () => {
    const m = mountInteractive('stem_lab/stem_tool_music.js', 'musicSynth', { musicSynth: {} });
    try {
      const bench = m.host.querySelector('[data-music-dsp-bench]');
      expect(bench).toBeTruthy();
      const svg = bench.querySelector('svg');
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toBe('0 0 460 66');

      const xp0 = m.xpCalls.length;
      m.click('[data-dsp-preset="phone"]');
      expect(m.host.querySelector('[data-dsp-readout]').textContent).toContain('4 kHz');
      expect(m.host.querySelector('[data-dsp-readout]').textContent).toContain('60 dB');

      m.click('[data-dsp-action="freeze"]');
      m.click('[data-dsp-action="plus10db"]');
      expect(m.host.querySelector('[data-dsp-delta]').textContent).toContain('I 10.00× · Nyq 1.00×');

      m.click('[data-dsp-action="restore"]');
      expect(m.host.querySelector('[data-dsp-readout]').textContent).toContain('60 dB');
      m.click('[data-dsp-action="double-fs"]');
      expect(m.host.querySelector('[data-dsp-delta]').textContent).toContain('I 1.00× · Nyq 2.00×');

      m.click('[data-dsp-action="clear"]');
      expect(m.xpCalls.length).toBe(xp0);
    } finally {
      m.close();
    }

    for (const assessSeed of [
      { musicSynth: { synthTab: 'theory' } },
      { musicSynth: { synthTab: 'timbreHunt' } },
      { musicSynth: { synthTab: 'play', intervalGame: { answered: false } } }
    ]) {
      const q = mountInteractive('stem_lab/stem_tool_music.js', 'musicSynth', assessSeed);
      try {
        expect(q.host.querySelector('[data-music-dsp-bench]')).toBeNull();
      } finally {
        q.close();
      }
    }
  });
});
