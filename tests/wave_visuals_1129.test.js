// Wave Lab visuals pass (2026-11-30): pictures that agree with the readouts.
// - Ripple tank: the canvas draws the model's 400 x 210 tank at ONE uniform scale, so
//   the drawn source gap / wavelength (and nodal-line count) match
//   computeRippleInterferenceGeometry and the probe / caliper readouts at every width.
//   Before, the gap was a fixed pixel size while lambda grew with width: a wide screen
//   drew NO nodal lines while the readout said 2.
// - Canvas text is at least 12 CSS px; badges sit below the HTML cards and above the chips.
// - Spectrum: the readout chips no longer cover the frequency plot; the timbre note
//   is a caption under the canvas.
// Fail-first: WAVE_VIS_SRC=C:/tmp/steam_visuals_1129/wave/start.js runs this file against
// the copy saved before the pass.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const SRC = process.env.WAVE_VIS_SRC || 'stem_lab/stem_tool_wave.js';
let api, cfg;
beforeEach(() => { resetStemLab(); cfg = loadTool(SRC, 'wave'); api = window.StemLab._wave; });

// Canvas sizes in canvas px (the canvas is 2x its CSS box): wide desktop, phone,
// the 800 x 420 frame the probe readout assumes, and a very wide short strip.
const SIZES = [[2300, 920], [730, 720], [800, 420], [3000, 700]];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

describe('ripple tank: drawn geometry = model geometry', () => {
  it('drawn source gap / wavelength equals the readout d / lambda at every canvas size', () => {
    for (const [cW, cH] of SIZES) {
      for (const f of [0.5, 2, 3.5, 10]) {
        for (const sep of [20, 80, 200]) {
          const g = api.computeRippleInterferenceGeometry({ waveMode: 'ripple', frequency: f, rippleSeparation: sep });
          const src = api.rippleSourcesPx(sep, null, null, cW, cH);
          const lam = api.rippleLambdaPx(f, cW, cH);
          // The readout rounds its px values to 0.01, hence 2 decimals here.
          expect(dist(src.s1, src.s2) / lam).toBeCloseTo(g.dSepPx / g.lambdaPx, 2);
        }
      }
    }
  });

  it('the default scene (f = 2 Hz, gap 80) draws the 2 nodal lines the readout reports, on desktop too', () => {
    const g = api.computeRippleInterferenceGeometry({ waveMode: 'ripple', frequency: 2, rippleSeparation: 80 });
    expect(g.nodalLineCount).toBe(2);
    for (const [cW, cH] of SIZES) {
      const src = api.rippleSourcesPx(80, null, null, cW, cH);
      const lam = api.rippleLambdaPx(2, cW, cH);
      const ratio = dist(src.s1, src.s2) / lam;
      // Nodal lines exist where |r1 - r2| = (n + 1/2) lambda < d: count both sides.
      let drawn = 0;
      for (let n = 0; (n + 0.5) < ratio; n++) drawn += 2;
      expect(drawn).toBe(g.nodalLineCount);
    }
  });

  it('dragged sources: saved fractions map into the tank and back, and their gap in lambda matches the model', () => {
    const s1 = { x: 0.3, y: 0.2 }, s2 = { x: 0.7, y: 0.85 };
    const g = api.computeRippleInterferenceGeometry({ waveMode: 'ripple', frequency: 3, rippleSrc1: s1, rippleSrc2: s2 });
    for (const [cW, cH] of SIZES) {
      const src = api.rippleSourcesPx(80, { fx: s1.x, fy: s1.y }, { fx: s2.x, fy: s2.y }, cW, cH);
      expect(dist(src.s1, src.s2) / api.rippleLambdaPx(3, cW, cH)).toBeCloseTo(g.dSepPx / g.lambdaPx, 2);
      const back = api.canvasToFrac('ripple', src.s1.x, src.s1.y, cW, cH);
      expect(back.fx).toBeCloseTo(0.3, 12);
      expect(back.fy).toBeCloseTo(0.2, 12);
      // The whole tank fits on the canvas, so every saved spot is visible.
      const corner = api.fracToCanvas('ripple', 1, 1, cW, cH);
      expect(corner.x).toBeLessThanOrEqual(cW + 1e-9);
      expect(corner.y).toBeLessThanOrEqual(cH + 1e-9);
    }
  });

  it('the probe crosshair is drawn where the probe readout measures: same path difference in lambda', () => {
    for (const [px, py] of [[0.5, 0.5], [0.5625, 0.5], [0.8, 0.2], [0.15, 0.9]]) {
      const st = { waveMode: 'ripple', probeEnabled: true, frequency: 2, rippleSeparation: 80, probeX: px, probeY: py };
      const pr = api.computeProbeReadout(st);
      for (const [cW, cH] of SIZES) {
        const p = api.fracToCanvas('ripple', px, py, cW, cH);
        const src = api.rippleSourcesPx(80, null, null, cW, cH);
        const dR = Math.abs(dist(p, src.s1) - dist(p, src.s2)) / api.rippleLambdaPx(2, cW, cH);
        expect(dR).toBeCloseTo(pr.deltaRLambda, 9);
      }
    }
  });

  it('caliper jaws in the tank span the cycles the ruler readout reports', () => {
    const st = { waveMode: 'ripple', frequency: 2.5, rulerX1: 0.2, rulerX2: 0.65 };
    const rr = api.computeRulerReadout(st);
    for (const [cW, cH] of SIZES) {
      const x1 = api.fracToCanvas('ripple', 0.2, 0, cW, cH).x, x2 = api.fracToCanvas('ripple', 0.65, 0, cW, cH).x;
      expect((x2 - x1) / api.rippleLambdaPx(2.5, cW, cH)).toBeCloseTo(rr.spanCycles, 9);
    }
  });

  it('lead fix: the ripple caliper metres = its cycles x the wavelength shown (was half: "2.00 lambda (171.5 m)" beside lambda = 171.5 m)', () => {
    for (const f of [0.5, 2, 2.5, 7]) {
      const rr = api.computeRulerReadout({ waveMode: 'ripple', frequency: f, rulerX1: 0.25, rulerX2: 0.75 });
      expect(rr.spanMeters).toBeCloseTo(rr.spanCycles * rr.wavelength, 0);
    }
  });

  it('non-ripple modes keep whole-canvas fractions (free-mode probe drag unchanged)', () => {
    expect(api.fracToCanvas('free', 0.62, 0.32, 2300, 920)).toEqual({ x: 0.62 * 2300, y: 0.32 * 920 });
    expect(api.canvasToFrac('standing', 1150, 460, 2300, 920)).toEqual({ fx: 0.5, fy: 0.5 });
  });
});

describe('canvas labels: readable size and placement', () => {
  it('every canvas font is at least 12 CSS px (sizes are written as N * dpr)', () => {
    const src = readFileSync(resolve(process.cwd(), SRC), 'utf8');
    const sizes = [];
    src.split('\n').filter((l) => /\.font\s*=/.test(l)).forEach((l) => {
      for (const m of l.matchAll(/(\d+(?:\.\d+)?)\s*\*\s*dpr/g)) sizes.push(Number(m[1]));
    });
    expect(sizes.length).toBeGreaterThan(20);
    expect(sizes.filter((n) => n < 12)).toEqual([]);
  });

  it('badge rows start below the HTML "Live wave" card (about 86 CSS px tall)', () => {
    expect(api.hudRowTop(0, 2) / 2).toBeGreaterThanOrEqual(90);
    expect(api.hudRowTop(1, 2) - api.hudRowTop(0, 2)).toBeGreaterThanOrEqual(22 * 2);
  });

  it('free-mode lambda bar is one drawn wavelength (cW / f) and sits above the readout chips', () => {
    for (const [cW, cH] of [[2300, 920], [730, 720]]) {
      for (const f of [1, 2, 7.5]) {
        const bar = api.freeLambdaBar(cW, cH, f, 2);
        expect(bar.x1 - bar.x0).toBeCloseTo(cW / f, 9);
        // Chips cover the bottom ~58 CSS px; the bar's ticks (6 CSS px) stay clear.
        expect((cH - bar.y) / 2 - 6).toBeGreaterThanOrEqual(58);
      }
    }
  });
});

describe('spectrum: the bar plot is not covered', () => {
  const roots = [];
  afterEach(() => {
    while (roots.length) { const { root, host } = roots.pop(); try { React.act(() => root.unmount()); } catch (_) {} host.remove(); }
  });
  function mount(wave) {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    roots.push({ root, host });
    let state = { wave: { waveMode: 'free', waveType: 'sine', amplitude: 50, frequency: 2, waveSpeed: 343, paused: true, tourStep: -1, ...wave } };
    function Harness() {
      const [data, setData] = React.useState(state);
      return cfg.render({
        React, toolData: data, setToolData: setData, labToolData: data, setLabToolData: setData,
        setToolSnapshots: vi.fn(), addToast: vi.fn(), announceToSR: vi.fn(), awardXP: vi.fn(), getXP: vi.fn(() => 0),
        celebrate: vi.fn(), beep: vi.fn(), setStemLabTool: vi.fn(), stemLabTab: 'explore', setStemLabTab: vi.fn(), stemLabTool: 'wave',
        toolSnapshots: {}, canvasNarrate: vi.fn(), canvasA11yDesc: vi.fn(), callTTS: vi.fn(),
        srOnly: { position: 'absolute', width: 1, height: 1, overflow: 'hidden' }, a11yClick: (fn) => ({ onClick: fn, role: 'button', tabIndex: 0 }),
        icons: new Proxy({}, { get: () => () => React.createElement('span') }), gradeLevel: '8th Grade', props: {},
        t: (_k, fb) => (fb != null ? fb : _k),
      });
    }
    React.act(() => root.render(React.createElement(Harness)));
    return host;
  }

  it('spectrum mode: no chips over the canvas, the timbre note is a caption below it', () => {
    const host = mount({ waveMode: 'spectrum', waveType: 'square' });
    const stage = host.querySelector('[data-allo-fs-stage]');
    expect(stage).toBeTruthy();
    expect(stage.textContent).not.toMatch(/Wavelength|Energy|Timbre/);
    const note = host.querySelector('[data-wave-timbre-note]');
    expect(note).toBeTruthy();
    expect(stage.contains(note)).toBe(false);
    expect(note.textContent).toMatch(/odd harmonics/);
  });

  it('other modes keep their on-canvas readout chips', () => {
    const host = mount({ waveMode: 'free' });
    const stage = host.querySelector('[data-allo-fs-stage]');
    expect(stage.textContent).toMatch(/Wavelength/);
    expect(host.querySelector('[data-wave-timbre-note]')).toBeNull();
  });
});
