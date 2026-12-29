// Fix a noisy room: every job can be solved within its points but not by accident, the numbers follow Sabine's formula,
// the sound really has the ring time on screen, and a damaged save is repaired.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let P; let N; let cfg;
beforeEach(() => { resetStemLab(); delete window.__alloEchoTrainerPure; cfg = loadTool('stem_lab/stem_tool_echotrainer.js', 'echoTrainer'); P = window.__alloEchoTrainerPure; N = P.EchoNoise; });

function* plans(room) { for (let f = 0; f < 4; f++) for (let c = 0; c < 4; c++) for (let q = 0; q <= 4; q++) if (N.planOk(room, [f, c, q])) yield [f, c, q]; }
const wins = (room) => [...plans(room)].filter((p) => N.calc(room, p).ok);

describe('the four jobs', () => {
  it('all start too noisy, can be solved in more than one way, and most plans do not work', () => {
    for (const room of N.ROOMS) {
      const all = [...plans(room)], good = wins(room);
      expect(N.calc(room, [0, 0, 0]).long, room.id).toBeGreaterThan(2);
      expect(good.length, room.id).toBeGreaterThanOrEqual(2);
      expect(good.length / all.length, room.id).toBeLessThan(0.15);
    }
  });

  it('no single change fixes the first two rooms', () => {
    for (const id of ['classroom', 'cafeteria']) {
      const room = N.roomOf(id);
      for (const p of wins(room)) expect(p.filter((v) => v > 0).length === 1 && p[2] < 4, id + p).toBe(false);
    }
  });

  it('use Sabine: ring time is 0.161 × volume ÷ soaked-up area, in each band', () => {
    const r = N.calc(N.roomOf('classroom'), [1, 3, 2]); // wood, hung tiles, half curtains, worked out by hand
    expect(r.volume).toBe(189); expect(r.wall).toBe(96);
    expect(r.soak[1]).toBeCloseTo(63 * 0.2 + 63 * 0.7 + 48 * 0.07 + 48 * 0.7, 8);
    r.rt.forEach((v, i) => expect(v).toBeCloseTo(0.161 * 189 / r.soak[i], 10));
    expect(r.cost).toBe(3 + 7 + 4); expect(r.long).toBe(Math.max(...r.rt));
    // The same formula as the older panel.
    expect(P.computeRoomAcousticsAndEcho({ roomVolM3: 189, surfaceAreaM2: 222, avgAbsorption: r.soak[1] / 222 }).rt60S).toBeCloseTo(r.rt[1], 8);
  });

  it('too dull is wrong too: the music room fails with every soft thing in it', () => {
    const room = N.roomOf('music'), r = N.calc(room, [3, 2, 4]);
    expect(r.short).toBeLessThan(room.lo); expect(r.ok).toBe(false);
  });
});

describe('the sound of a room', () => {
  // Measure the ring time in the made sound, one pitch at a time, the way Sabine's curve is read: a straight line
  // through the loudness from -5 to -25 decibels.
  function ringOf(x, fs, hz) {
    const w = 2 * Math.PI * hz / fs, al = Math.sin(w) / 16, a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const e = new Float64Array(x.length + 1), y = x.map((v) => { const o = b0 * (v - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; return o; });
    for (let i = x.length - 1; i >= 0; i--) e[i] = e[i + 1] + y[i] * y[i];
    const at = (db) => { let i = 0; while (i < x.length && 10 * Math.log10(e[i] / e[0]) > db) i++; return i / fs; };
    return (at(-25) - at(-5)) * 3;
  }
  it('fades in the ring time that the chart shows', () => {
    const fs = 16000, room = N.roomOf('classroom');
    for (const p of [[0, 0, 0], [0, 2, 1]]) {
      const rt = N.calc(room, p).rt;
      N.BANDS.forEach((hz, i) => {
        let sum = 0; for (let k = 0; k < 4; k++) sum += ringOf(N.impulse(fs, room, rt), fs, hz) / 4;
        expect(sum / rt[i], hz + ' Hz ' + rt[i]).toBeGreaterThan(0.75); expect(sum / rt[i]).toBeLessThan(1.3);
      });
    }
  });

  it('is quieter overall in a softer room, and never too long to hold', () => {
    const energy = (a) => a.reduce((s, v) => s + v * v, 0), room = N.roomOf('cafeteria');
    const hard = N.impulse(16000, room, N.calc(room, [0, 0, 0]).rt), soft = N.impulse(16000, room, N.calc(room, [0, 2, 1]).rt);
    expect(energy(hard)).toBeGreaterThan(0.7); expect(energy(hard)).toBeLessThan(1.4);
    expect(energy(soft)).toBeLessThan(energy(hard) / 3);
    expect(hard.length / 16000).toBeLessThan(4.7);
    for (const kind of ['clap', 'notes']) { const d = N.dry(kind, 16000); expect(d.every(Number.isFinite)).toBe(true); expect(Math.max(...d)).toBeLessThanOrEqual(2); }
  });
});

describe('the panel', () => {
  let host; let root; let saved; let done; let played; let stopped;
  const T = (k, fb) => fb, F = (k, fb, v) => fb.replace(/\{(\w+)\}/g, (m, n) => (n in v ? String(v[n]) : m));
  const ui = { ink: '#000', soft: '#333', well: '#fff', line: '#999', faint: '#ddd', good: '#060', warn: '#840', path: '#036', bw: '1px solid ', btn: () => ({}), card: {}, p: {}, small: {} };
  async function mount(state, extra) {
    saved = state; done = []; played = []; stopped = 0;
    host = document.createElement('div'); document.body.appendChild(host); root = ReactDOMClient.createRoot(host);
    function Host() {
      const [v, setV] = React.useState(saved); saved = v;
      return React.createElement(P.EchoNoisyRoom, Object.assign({ React, t: T, tFmt: F, ui, saved: v, ready: true, onSave: setV, onDone: (id) => done.push(id), onPlay: (...a) => { played.push(a); return true; }, onStop: () => { stopped += 1; } }, extra || {}));
    }
    await act(async () => { root.render(React.createElement(Host)); });
  }
  afterEach(async () => { if (root) await act(async () => root.unmount()); if (host) host.remove(); root = host = null; });
  const q = (s) => host.querySelector(s);
  const click = async (s) => { const e = typeof s === 'string' ? q(s) : s; expect(e, String(s)).toBeTruthy(); await act(async () => { e.click(); }); };
  const plan = async (p) => { for (let i = 0; i < 3; i++) await click(`[data-echo-noise-pick="${i}-${p[i]}"]`); };
  const verdict = () => q('[data-echo-noise-verdict]');

  it('nothing is judged before a test; then the plan is tried, explained, improved and paid once', async () => {
    await mount(undefined);
    expect(verdict().dataset.echoNoiseVerdict).toBe('none'); expect(q('[data-echo-noise-play="after"]').disabled).toBe(true);
    await plan([0, 2, 0]); expect(q('[data-echo-noise-cost]').textContent).toMatch(/costs 6 of your 9 points/);
    await click('[data-echo-noise-test]');
    expect(verdict().dataset.echoNoiseVerdict).toBe('no'); expect(verdict().textContent).toMatch(/Still too much ring: 0\.62 seconds at the pitch "High/);
    expect(verdict().getAttribute('role')).toBe('status');
    await plan([0, 2, 1]); expect(verdict().textContent).toMatch(/You changed the plan after this test/);
    await click('[data-echo-noise-test]');
    expect(verdict().dataset.echoNoiseVerdict).toBe('ok'); expect(verdict().textContent).toMatch(/It works! The longest ring is 0\.49 seconds, and you spent 8 of 9 points/);
    expect(verdict().textContent).toMatch(/about 8 decibels quieter/);
    expect(host.querySelectorAll('[data-echo-noise-row="test"]')).toHaveLength(2);
    await click('[data-echo-noise-test]'); expect(done).toEqual(['classroom']); expect(saved.done).toEqual({ classroom: 1 });
    await click('[data-echo-noise-next]'); expect(q('[data-echo-noise]').dataset.echoNoise).toBe('cafeteria');
    expect(q('[data-echo-noise-pick="0-2"]').disabled).toBe(true); // no carpet where food gets spilled
    await click('[data-echo-noise-room="classroom"]'); expect(saved.rooms.classroom.p).toEqual([0, 2, 1]);
  });

  it('a plan that is too expensive or too dull says so', async () => {
    await mount({ at: 'classroom', rooms: {}, done: {} });
    await plan([3, 2, 4]); expect(q('[data-echo-noise-cost]').textContent).toMatch(/too many, but you can still test it/);
    await click('[data-echo-noise-test]'); expect(verdict().textContent).toMatch(/The sound is right, but it costs 20 points and you have 9/); expect(done).toEqual([]);
    await click('[data-echo-noise-room="music"]'); await plan([3, 2, 4]); await click('[data-echo-noise-test]');
    expect(verdict().textContent).toMatch(/Now it is too dull/);
  });

  it('plays the room before and after with its own ring times, and the math adds up', async () => {
    await mount({ at: 'classroom', rooms: { classroom: { p: [0, 2, 1], t: [[0, 2, 1]] } }, done: {} });
    await click('[data-echo-noise-play="before"]'); await click('[data-echo-noise-sound="clap"]'); await click('[data-echo-noise-play="after"]');
    expect(played.map((a) => [a[0], a[1].id])).toEqual([['notes', 'classroom'], ['clap', 'classroom']]);
    expect(played[0][2][1]).toBeCloseTo(2.59, 2); expect(played[1][2][1]).toBeCloseTo(0.41, 2);
    const rows = [...host.querySelectorAll('[data-echo-noise-row="math"]')].map((r) => Number(r.lastChild.textContent));
    expect(rows).toHaveLength(5); expect(rows[0] + rows[1] + rows[2] + rows[3]).toBeCloseTo(rows[4], 0);
    const m = /0\.161 × 189 ÷ ([\d.]+) = ([\d.]+) seconds/.exec(q('[data-echo-noise-math]').textContent);
    expect(0.161 * 189 / Number(m[1])).toBeCloseTo(Number(m[2]), 1);
    expect(q('[data-echo-noise-chart]').getAttribute('aria-label')).toMatch(/2\.59 seconds before, 0\.41 seconds in your last test.*Target: 0\.6 seconds or less/);
  });

  it('waits for the safety notice and says so when there is no sound', async () => {
    await mount(null, { ready: false }); expect(q('[data-echo-noise-play="before"]').disabled).toBe(true); expect(host.textContent).toMatch(/accept the safety notice/);
    await act(async () => root.unmount()); host.remove();
    await mount(null, { onPlay: () => null }); await click('[data-echo-noise-play="before"]'); expect(host.textContent).toMatch(/Sound is not available right now/);
  });

  it('repairs a damaged save', () => {
    const fresh = N.clean(null);
    for (const bad of [5, 'x', [], { at: 'constructor', rooms: 7, done: 'x' }, { rooms: { classroom: { p: [9, 0, 0], t: 'x' }, cafeteria: { p: [3, 0, 0], t: [[2, 0, 0], [0.5, 0, 0], null] } }, done: { nope: 1 } }]) expect(N.clean(bad)).toEqual(fresh);
    const ok = { at: 'music', rooms: { ...fresh.rooms, music: { p: [1, 0, 1], t: [[1, 0, 1]] } }, done: { music: 1 } };
    expect(N.clean(ok)).toEqual(ok);
    expect(P.cleanSavedField('noisy', ok, {})).toEqual(ok); expect(P.cleanSavedField('noisy', 'junk', {})).toBeUndefined();
    expect(P.cleanEchoState({ noisy: 'junk' }).noisy).toBeNull(); expect(P.ECHO_PERSIST_FIELDS).toContain('noisy');
    const quest = cfg.questHooks.find((x) => x.id === 'noisy_room');
    expect([quest.check({}), quest.progress({}), quest.check({ noisy: ok })]).toEqual([false, '0/4', true]);
  });
});
