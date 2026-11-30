import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// Music Synthesizer visuals pass (2026-11-29). Five pictures, each drawn from the numbers the synth
// itself plays: "See the sound" (Play tab), wave + harmonic cards (Scales tab), the Harmonic Series
// rows and their sum (Theory tab), the two waves of an ear-training interval (after the guess only),
// and the metronome's beat time line. MUSIC_VIS_SRC points the suite at another copy: the start copy
// has none of this, so every block below fails there.

const FILE = process.env.MUSIC_VIS_SRC || 'stem_lab/stem_tool_music.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null;
let host = null;
let E = null;
let mq = null;

beforeEach(() => {
  resetStemLab();
  mq = { matches: false, listeners: [] };
  window.matchMedia = (q) => ({
    matches: /reduce/.test(q) ? mq.matches : false, media: q,
    addEventListener: (t, f) => mq.listeners.push(f), removeEventListener: () => {},
    addListener: (f) => mq.listeners.push(f), removeListener: () => {},
  });
  loadTool(FILE, 'musicSynth');
  E = window.__MusicSynthPure;
  Element.prototype.scrollIntoView = function () {};
});
afterEach(async () => {
  if (root) { await React.act(async () => { root.unmount(); }); root = null; }
  if (host) { host.remove(); host = null; }
  document.body.innerHTML = '';
  delete Element.prototype.scrollIntoView;
  vi.restoreAllMocks();
});

async function mount(seed, ctxOver) {
  const tool = window.StemLab._registry.musicSynth;
  const view = { awards: [], ann: [], data: null, set: null };
  function App() {
    const [td, setTd] = React.useState({ musicSynth: seed || {} });
    view.data = td.musicSynth; view.set = setTd;
    return tool.render(makeCtx(Object.assign({
      toolData: td, setToolData: setTd,
      update: (id, k, v) => setTd((p) => { const o = Object.assign({}, p[id] || {}); o[k] = v; const r = Object.assign({}, p); r[id] = o; return r; }),
      awardXP: (...a) => view.awards.push(a), announceToSR: (m) => view.ann.push(String(m)), addToast: () => {},
      activeProfileId: 'p1',
    }, ctxOver || {})));
  }
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  await React.act(async () => { root.render(React.createElement(App)); });
  return view;
}
const act = (fn) => React.act(async () => { await fn(); });
const q = (sel) => host.querySelector(sel);
const btn = (label) => [...host.querySelectorAll('button,[role=button]')].find((b) => ((b.getAttribute('aria-label') || '') + ' ' + b.textContent).includes(label));

/** Numbers along an SVG path "M x,y L x,y ..." */
const pathPts = (d) => [...String(d).matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);

describe('wave shapes (pure)', () => {
  it('the drawn polyline IS the oscillator: every segment midpoint equals amp x shape(freq x t)', () => {
    for (const type of ['sine', 'square', 'sawtooth', 'triangle']) {
      for (const [freqHz, amp] of [[261.63, 0.35], [130.81, 1], [987.77, 0.5], [3951.07, 0.2], [440, 0]]) {
        const pic = E.wavePicture({ type, freqHz, amp, windowSec: 0.01 });
        expect(pic.points.length).toBeGreaterThan(3);
        expect(pic.points[0][0]).toBe(0);
        expect(pic.points[pic.points.length - 1][0]).toBeCloseTo(0.01, 12);
        for (let i = 1; i < pic.points.length; i++) {
          const [t0, y0] = pic.points[i - 1];
          const [t1, y1] = pic.points[i];
          expect(t1).toBeGreaterThanOrEqual(t0);
          if (t1 - t0 < 1e-12) continue; // a jump
          const tm = (t0 + t1) / 2;
          const want = amp * E.oscSample(type, freqHz * tm);
          const tol = type === 'sine' ? 0.02 * Math.max(amp, 0.01) + 1e-9 : 1e-9;
          expect(Math.abs((y0 + y1) / 2 - want), type + ' ' + freqHz).toBeLessThanOrEqual(tol);
        }
        expect(pic.cycles).toBeCloseTo(freqHz * 0.01, 9);
      }
    }
  });

  it('matches the tool\'s own Fourier sums in direction (square/saw/triangle rise from their first zero)', () => {
    for (const type of ['square', 'sawtooth', 'triangle']) {
      const spec = E.computeFourierSpectrum({ waveform: type, f0Hz: 220, harmonicCount: 16, lpfCutoffHz: 12000 });
      // waveRaw holds one period in 65 samples; compare signs away from the jumps.
      for (const idx of [8, 16, 24, 40, 48, 56]) {
        const phase = idx / 64;
        expect(Math.sign(E.oscSample(type, phase)), type + '@' + phase).toBe(Math.sign(spec.waveRaw[idx]));
      }
    }
  });

  it('hostile inputs are clamped, never NaN', () => {
    const pic = E.wavePicture({ type: '<script>', freqHz: 'x', amp: 9, windowSec: -1 });
    expect(pic.type).toBe('sine');
    expect(pic.amp).toBe(1);
    expect(pic.points.every((p) => isFinite(p[0]) && isFinite(p[1]))).toBe(true);
  });
});

describe('harmonics add up (pure)', () => {
  it('the sum row is the sample-by-sample sum of the drawn partial rows; partial n is 1/n tall at n x the frequency', () => {
    for (const list of [[1], [1, 3, 5, 7], [1, 2, 3, 4, 5, 6, 7, 8], [8, 2, 2, 'x', -1]]) {
      const st = E.harmonicStack(list, { samples: 201, cycles: 2 });
      for (let s = 0; s < st.samples; s++) {
        const total = st.partials.reduce((a, p) => a + p.ys[s], 0);
        expect(st.sum[s]).toBeCloseTo(total, 12);
        for (const p of st.partials) {
          expect(p.ys[s]).toBeCloseTo((1 / p.n) * Math.sin(2 * Math.PI * p.n * 2 * (s / (st.samples - 1))), 12);
        }
      }
      expect(st.maxAbs).toBeCloseTo(Math.max(...st.sum.map(Math.abs)), 12);
    }
    expect(E.harmonicStack([8, 2, 2, 'x', -1]).harmonics).toEqual([2, 8]);
    expect(E.harmonicStack({}).harmonics).toEqual([1]);
    expect(E.harmonicStack([1, 3, 5]).oddOnly).toBe(true);
    expect(E.harmonicStack([1, 2]).oddOnly).toBe(false);
  });
});

describe('intervals as ratios (pure)', () => {
  it('uses the frequencies the tool played (noteFreq x 2^(s/12)); the line-up marks sit at whole numbers of low waves', () => {
    const base = E.noteFreq('C', 4);
    const cases = [['2:1', 12, 1, 2], ['3:2', 7, 2, 3], ['4:3', 5, 3, 4], ['5:4', 4, 4, 5], ['16:15', 1, 15, 16]];
    for (const [ratio, semis, den, num] of cases) {
      const top = base * Math.pow(2, semis / 12);
      const pic = E.intervalPicture({ lowHz: base, highHz: top, ratio });
      expect(pic.actualRatio).toBeCloseTo(top / base, 12);
      expect(pic.simpleRatio).toBeCloseTo(num / den, 12);
      expect(pic.den).toBe(den);
      for (const t of pic.lineUps) {
        const lowWaves = t * pic.lowHz;
        expect(Math.abs(lowWaves - Math.round(lowWaves))).toBeLessThan(1e-9);
        expect(Math.round(lowWaves) % den).toBe(0);
      }
      // the drawn high wave is the played top frequency
      const i = 100;
      const tt = pic.windowSec * i / (pic.low.length - 1);
      expect(pic.high[i]).toBeCloseTo(Math.sin(2 * Math.PI * top * tt), 9);
    }
    // the octave of equal temperament is exactly 2:1, so the waves line up exactly
    const oct = E.intervalPicture({ lowHz: base, highHz: base * 2, ratio: '2:1' });
    expect(oct.actualRatio).toBe(2);
    expect(E.intervalPicture({ lowHz: base, highHz: base * Math.SQRT2, ratio: '√2:1' }).simple).toBe(false);
  });
});

describe('beat time line (pure)', () => {
  it('beat k sits at k x 60/BPM seconds, the same step startMetronome adds to nextBeatSec', () => {
    for (const bpm of [40, 60, 97, 120, 208]) {
      const tl = E.beatTimeline(bpm, 3, 4);
      expect(tl.secPerBeat).toBeCloseTo(60 / bpm, 12);
      tl.beats.forEach((b, k) => {
        expect(b.tSec).toBeCloseTo(k * 60 / bpm, 12);
        expect(b.downbeat).toBe(k % 3 === 0);
      });
      expect(tl.beats[tl.beats.length - 1].tSec).toBeLessThanOrEqual(4 + 1e-9);
      expect((tl.beats.length) * 60 / bpm).toBeGreaterThan(4);
    }
    expect(E.beatTimeline('fast', 4, 4).bpm).toBe(120);
    expect(E.beatTimeline(9999, 4, 4).bpm).toBe(208);
    // the tool's metronome takes its step from 60 / tempoBPM
    const src = require('node:fs').readFileSync(FILE, 'utf8');
    expect(src).toMatch(/var secPerBeat = 60 \/ tempoBPM;/);
  });
});

describe('the pictures in the tool', () => {
  it('See the sound draws the played key with the shape, frequency and height the synth uses', async () => {
    const v = await mount({ synthTab: 'play', waveType: 'square', volume: 0.6, sustain: 0.5, lastNote: 'E4', lastFreq: 329.6276, prevNote: 'C4', prevFreq: 261.6256 });
    const fig = q('[data-mus-fig="sound-picture"]');
    expect(fig).toBeTruthy();
    const svg = fig.querySelector('svg');
    expect(svg.getAttribute('aria-label')).toContain('E4, 329.6 hertz, 3.3 waves');
    expect(svg.getAttribute('aria-label')).toContain('C4, 261.6 hertz, 2.6 waves');
    expect(fig.textContent).toContain('Volume 60% × sustain 50% = 30%');
    // path heights: square at 30% of full scale -> 22 px unit x 0.3
    const paths = [...svg.querySelectorAll('path')];
    const ys = pathPts(paths[0].getAttribute('d')).map((p) => p[1]);
    const span = Math.max(...ys) - Math.min(...ys);
    expect(span).toBeCloseTo(2 * 22 * 0.3, 1);
    // changing the shape from inside the picture writes the same field the Effects panel writes
    await act(() => [...fig.querySelectorAll('button')].find((b) => b.textContent === 'triangle').click());
    expect(v.data.waveType).toBe('triangle');
  });

  it('playing a second key moves the first into Note B', async () => {
    const v = await mount({ synthTab: 'play' });
    expect(q('[data-mus-fig="sound-picture"]').textContent).toContain('Play another key to compare.');
    const key = (n) => [...host.querySelectorAll('[role=button]')].find((b) => b.getAttribute('aria-label') === n);
    // jsdom has no Web Audio: the app-wide mute makes playNote return before touching audio.
    window.__alloIsGlobalMuted = () => true;
    try {
      for (const n of ['C4', 'G4']) {
        await act(() => key(n).dispatchEvent(new MouseEvent('mousedown', { bubbles: true })));
        await act(() => key(n).dispatchEvent(new MouseEvent('mouseup', { bubbles: true })));
      }
    } finally { delete window.__alloIsGlobalMuted; }
    expect(v.data.lastNote).toBe('G4');
    expect(v.data.prevNote).toBe('C4');
    expect(v.data.prevFreq).toBeCloseTo(E.noteFreq('C', 4), 6);
    const label = q('[data-mus-fig="sound-picture"] svg').getAttribute('aria-label');
    expect(label).toContain('Note A: G4, 392.0 hertz');
    expect(label).toContain('Note B: C4, 261.6 hertz');
  });

  it('untouched ADSR sliders show the values the synth plays (sustain 0.70, not 0.00)', async () => {
    await mount({ synthTab: 'play' });
    const val = (name) => host.querySelector('input[aria-label="' + name + '"]').value;
    expect(Number(val('Attack'))).toBeCloseTo(0.02, 5);
    expect(Number(val('Decay'))).toBeCloseTo(0.1, 5);
    expect(Number(val('Sustain'))).toBeCloseTo(0.7, 5);
    expect(Number(val('Release'))).toBeCloseTo(0.3, 5);
    // and the sound picture uses the same 70 %
    expect(q('[data-mus-fig="sound-picture"]').textContent).toContain('sustain 70%');
  });

  it('the Harmonic Series rows and their sum come from harmonicStack; hostile saved lists do not crash', async () => {
    await mount({ synthTab: 'theory', activeHarmonics: [1, 3, 5] });
    const fig = q('[data-mus-fig="harmonic-stack"]');
    expect(fig).toBeTruthy();
    const paths = [...fig.querySelectorAll('path')];
    expect(paths.length).toBe(4);
    expect(fig.textContent).toContain('Odd harmonics only');
    const st = E.harmonicStack([1, 3, 5], { samples: 241, cycles: 2 });
    const sumY = pathPts(paths[3].getAttribute('d')).map((p) => p[1]);
    const sumMid = 4 + 3 * 32 + 22 + Math.max(13, Math.ceil(st.maxAbs * 13)) + 4;
    expect(sumY.length).toBe(st.sum.length);
    // one height unit (13) for every row: the drawn sum, read back off the picture, is the model's sum
    sumY.forEach((y, i) => expect(Math.abs((sumMid - y) / 13 - st.sum[i])).toBeLessThan(0.001));
    const p3 = pathPts(paths[1].getAttribute('d')).map((p) => p[1]);
    const mid3 = 4 + 32 + 16;
    expect(Math.max(...p3.map((y) => Math.abs(mid3 - y))) / 13).toBeCloseTo(1 / 3, 2);
    // a shape is named only for its whole series: 1,3,5 is square-like, 1,2,3,4 sawtooth-like, 1,7 neither
    for (const [list, word] of [[[1, 2, 3, 4], 'sawtooth'], [[1, 7], 'gaps'], [[1, 2, 5], 'gaps']]) {
      if (root) { await React.act(async () => { root.unmount(); }); root = null; host.remove(); host = null; }
      await mount({ synthTab: 'theory', activeHarmonics: list });
      expect(q('[data-mus-fig="harmonic-stack"]').textContent, list.join()).toContain(word);
    }
    for (const bad of [{}, 'abc', 7, [99, -3, 'x'], null]) {
      if (root) { await React.act(async () => { root.unmount(); }); root = null; host.remove(); host = null; }
      await mount({ synthTab: 'theory', activeHarmonics: bad });
      expect(q('[data-mus-fig="harmonic-stack"] svg').getAttribute('aria-label')).toContain('Active harmonics: 1');
    }
  });

  it('nothing about the interval is drawn before the guess; after it, the two played frequencies are', async () => {
    const base = E.noteFreq('C', 4), top = base * Math.pow(2, 7 / 12);
    const v = await mount({ synthTab: 'theory', intervalGame: { answer: 'Perfect 5th', base, top, answered: false, chosen: null, score: 0, streak: 0 } });
    expect(q('[data-mus-fig="interval-waves"]')).toBeNull();
    // (the static Intervals table elsewhere on the tab lists every ratio, so check for this game's own numbers)
    expect(host.textContent).not.toMatch(/392\.0 Hz|÷/);
    expect(host.querySelector('[aria-label*="392.0"]')).toBeNull();
    await act(() => btn('Guess: Major 3rd').click());
    expect(v.data.intervalGame.answered).toBe(true);
    const fig = q('[data-mus-fig="interval-waves"]');
    expect(fig).toBeTruthy();
    expect(fig.textContent).toContain('392.0 Hz ÷ 261.6 Hz = 1.498');
    expect(fig.textContent).toContain('3:2');
    expect(v.awards).toEqual([]);
  });

  it('a hostile saved interval game draws nothing and does not crash', async () => {
    await mount({ synthTab: 'theory', intervalGame: { answer: 'Perfect 5th', base: 'x', top: {}, answered: true } });
    expect(q('[data-mus-fig="interval-waves"]')).toBeNull();
  });

  it('the beat time line follows the tempo and metre the metronome uses', async () => {
    await mount({ synthTab: 'play', seqBPM: 90, timeSig: '3/4' });
    const fig = q('[data-mus-fig="beat-timeline"]');
    expect(fig).toBeTruthy();
    expect(fig.textContent).toContain('At 90 BPM there are 90 beats in 60 seconds, so one beat lasts 0.67 seconds. A bar has 3 beats.');
    // the drawn ticks sit at k x 0.667 s on a 336-wide, 4-second axis starting at x = 12
    const beatX = [...fig.querySelectorAll('svg > g > line')].filter((l) => l.getAttribute('y1') === '14' || l.getAttribute('y1') === '24').map((l) => Number(l.getAttribute('x1')));
    const want = E.beatTimeline(90, 3, 4).beats.map((b) => 12 + b.tSec / 4 * 336);
    expect(beatX.length).toBe(want.length);
    beatX.forEach((x, i) => expect(x).toBeCloseTo(want[i], 6));
    expect(fig.querySelectorAll('rect').length).toBe(3); // beats 1, 4, 7 = downbeats (square markers)
  });

  it('7/8, which the Metre menu offers, is kept (it used to snap back to 4/4)', async () => {
    await mount({ synthTab: 'play', seqBPM: 120, timeSig: '7/8' });
    expect(host.querySelector('select[aria-label="Time signature"]').value).toBe('7/8');
    expect(q('[data-mus-fig="beat-timeline"]').textContent).toContain('A bar has 7 beats.');
  });

  it('wave cards draw one cycle from the oscillator function and the Fourier strengths', async () => {
    await mount({ synthTab: 'scales' });
    for (const w of ['sine', 'square', 'sawtooth', 'triangle']) {
      const svg = q('[data-mus-fig="wave-card-' + w + '"]');
      expect(svg, w).toBeTruthy();
      const spec = E.computeFourierSpectrum({ waveform: w, f0Hz: 220, harmonicCount: 9, lpfCutoffHz: 12000 });
      expect(svg.getAttribute('aria-label')).toContain(spec.harmonics.map((hk) => hk.rawAmp.toFixed(2)).join(', '));
      expect(svg.querySelectorAll('rect').length).toBe(9);
    }
  });

  it('reduced motion: every picture is static and complete at first paint, with no animation loop', async () => {
    mq.matches = true;
    const raf = vi.spyOn(window, 'requestAnimationFrame');
    await mount({ synthTab: 'theory', activeHarmonics: [1, 2], intervalGame: { answer: 'Octave', base: 220, top: 440, answered: true, chosen: 'Octave', score: 1, streak: 1 } });
    for (const f of ['harmonic-stack', 'interval-waves']) {
      const fig = q('[data-mus-fig="' + f + '"]');
      expect(fig, f).toBeTruthy();
      expect(fig.querySelector('animate, animateTransform, animateMotion')).toBeNull();
    }
    const calls = raf.mock.calls.length;
    expect(q('[data-mus-fig="interval-waves"]').textContent).toContain('2:1');
    expect(calls).toBe(raf.mock.calls.length);
  });

  it('looking at the pictures awards no XP and writes no progress', async () => {
    const v = await mount({ synthTab: 'play', notesPlayed: 3, earCorrect: 2 });
    await act(() => [...q('[data-mus-fig="sound-picture"]').querySelectorAll('button')].find((b) => b.textContent === 'sawtooth').click());
    expect(v.awards).toEqual([]);
    expect(v.data.notesPlayed).toBe(3);
    expect(v.data.earCorrect).toBe(2);
  });
});
