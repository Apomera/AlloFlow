// Map the sea floor: the echo time on screen gives the exact depth, a good plan finds the hidden thing and a blind
// guess does not, the depth is asked before it is told, each job is paid once, and a damaged save is repaired.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let P; let S; let cfg;
beforeEach(() => { resetStemLab(); delete window.__alloEchoTrainerPure; cfg = loadTool('stem_lab/stem_tool_echotrainer.js', 'echoTrainer'); P = window.__alloEchoTrainerPure; S = P.EchoSea; });

const snap = (job, v) => Math.max(0, Math.min(job.span, Math.round(v / job.step) * job.step));

describe('the hidden sea floors', () => {
  it('the time on the stopwatch gives back the exact depth, everywhere', () => {
    for (const job of S.JOBS) for (let seed = 1; seed <= 25; seed++) {
      const f = S.make(job.id, seed);
      for (let x = 0; x <= job.span; x += job.step) {
        const depth = f.at(x); const shown = Number(S.echoSec(depth).toFixed(job.digits));
        expect(1500 * shown / 2, `${job.id} ${seed} ${x}`).toBeCloseTo(depth, 6);
        expect(depth).toBeGreaterThan(0); expect(depth).toBeLessThan(job.max);
      }
    }
  });

  it('the marked place really is the top, the deepest spot and the ship', () => {
    for (let seed = 1; seed <= 150; seed++) {
      for (const [id, sign] of [['mount', 1], ['canyon', -1]]) {
        const f = S.make(id, seed); let best = Infinity;
        for (let x = 0; x <= f.job.span; x += 20) best = Math.min(best, sign * f.at(x));
        expect(sign * f.at(f.target), id + seed).toBe(best);
      }
      const w = S.make('wreck', seed); // it stands out from the floor on both sides
      for (const side of [-120, 120]) expect(w.at(w.target + side) - w.at(w.target), 'wreck' + seed).toBeGreaterThanOrEqual(24);
    }
  });

  it('a good plan finds it and a blind guess does not', () => {
    const better = (id, a, b) => (id === 'canyon' ? a > b : a < b);
    const plan = (f, first) => {
      const { job } = f; const p = [];
      const ping = (v) => { const k = snap(job, v); if (!p.includes(k) && p.length < job.pings) p.push(k); };
      const best = () => p.reduce((m, v) => (better(job.id, f.at(v), f.at(m)) ? v : m), p[0]);
      for (let i = 0; i < first; i++) ping(job.span * (i + 0.5) / first);
      for (let gap = job.span / first / 2, n = 0; p.length < job.pings && n < 30; n++) { ping(best() - gap); ping(best() + gap); gap = Math.max(job.step, gap / 1.6); }
      return best();
    };
    let s = 7; const rnd = () => { s = s * 16807 % 2147483647; return s / 2147483647; };
    for (const job of S.JOBS) {
      let good = 0; let blind = 0;
      for (let seed = 1; seed <= 200; seed++) {
        const f = S.make(job.id, seed);
        if (S.hit(f, plan(f, job.id === 'wreck' ? 16 : 6))) good++;
        if (S.hit(f, snap(job, rnd() * job.span))) blind++;
      }
      expect(good, job.id).toBeGreaterThan(job.id === 'wreck' ? 199 : 175); // pings 100 m apart cannot miss a ship of 140 m
      expect(blind, job.id).toBeLessThan(40);
    }
  });

  it('the student map goes through every ping and straight lines join them', () => {
    const f = S.make('canyon', 3); const p = [9000, 3000, 6000];
    p.forEach((x) => expect(S.mapAt(f, p, x)).toBe(f.at(x)));
    expect(S.mapAt(f, p, 4500)).toBeCloseTo((f.at(3000) + f.at(6000)) / 2, 6);
    expect(S.mapAt(f, p, 0)).toBe(f.at(3000)); expect(S.mapAt(f, p, 12000)).toBe(f.at(9000));
    expect(S.widestGap(f.job, p)).toBe(3000); expect(S.widestGap(f.job, [1000])).toBe(11000);
    const all = Array.from({ length: 121 }, (_, i) => i * 100);
    expect(S.off(f, all)).toBeLessThan(S.off(f, p)); expect(S.off(f, all)).toBeLessThan(15);
  });
});

describe('the panel', () => {
  let host; let root; let saved; let done; let played;
  const F = (k, fb, v) => fb.replace(/\{(\w+)\}/g, (m, n) => (n in v ? String(v[n]) : m));
  const ui = { ink: '#000', soft: '#333', panel: '#fff', well: '#fff', line: '#999', faint: '#ddd', good: '#060', warn: '#840', path: '#036', bw: '1px solid ', btn: () => ({}), card: {}, p: {}, small: {} };
  async function mount(state, extra) {
    saved = state; done = []; played = [];
    host = document.createElement('div'); document.body.appendChild(host); root = ReactDOMClient.createRoot(host);
    function Host() {
      const [v, setV] = React.useState(saved); saved = v;
      return React.createElement(P.EchoSeaMap, { React, t: (k, fb) => fb, tFmt: F, ui, saved: v, ready: true, onSave: setV, onDone: (id) => done.push(id), onPlay: (sec) => { played.push(sec); return true; }, onStop() {}, ...extra });
    }
    await act(async () => { root.render(React.createElement(Host)); });
  }
  const unmount = async () => { if (root) await act(async () => root.unmount()); if (host) host.remove(); root = host = null; };
  afterEach(unmount);
  const q = (s) => host.querySelector(s);
  const click = async (s) => { expect(q(s), s).toBeTruthy(); await act(async () => { q(s).click(); }); };
  const type = async (s, v) => { await act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(q(s), String(v)); q(s).dispatchEvent(new Event('input', { bubbles: true })); }); };
  const pingAt = async (x) => { await type('[data-echo-sea-boat]', x); await click('[data-echo-sea-ping]'); };
  const says = () => q('[data-echo-sea-says]');
  const rows = () => [...host.querySelectorAll('[data-echo-sea-row]')].map((r) => r.textContent);

  it('asks for the first depth, helps with the usual mistake, and pays for it once', async () => {
    await mount(undefined); const f = S.make('mount', 11); const depth = f.at(2000);
    await pingAt(2000);
    expect(says().textContent).toBe(`At 2000 m, the echo came back after ${S.echoSec(depth).toFixed(2)} seconds. How deep is it there?`);
    expect(document.activeElement.id).toBe('echo-sea-answer');
    expect(host.textContent).not.toContain(`${depth} m`); expect(rows()[0]).toMatch(/\?$/); expect(q('[data-echo-sea-chart]').dataset.echoSeaChart).toBe('0');
    await pingAt(4000); expect(saved.jobs.mount.p).toEqual([2000]); // first things first
    await click('[data-echo-sea-check]'); expect(says().dataset.echoSeaSays).toBe('empty');
    await type('#echo-sea-answer', depth * 2); await click('[data-echo-sea-check]'); expect(says().textContent).toMatch(/whole trip, down and back up/);
    await type('#echo-sea-answer', 7); await click('[data-echo-sea-check]'); expect(says().textContent).toMatch(/Not yet/); expect(done).toEqual([]);
    await type('#echo-sea-answer', depth); await click('[data-echo-sea-check]'); expect(says().textContent).toContain(`÷ 2 = ${depth} m`);
    expect(done).toEqual(['calc']); expect(saved.done).toEqual({ calc: 1 });
    await pingAt(4000); expect(says().dataset.echoSeaSays).toBe('ping'); expect(q('#echo-sea-answer')).toBeNull(); expect(done).toEqual(['calc']);
    expect(rows()[1]).toContain(`${f.at(4000)} m`);
  });

  it('"Show me" explains one depth without paying, and the next ping asks again', async () => {
    await mount(undefined);
    await pingAt(1000); await click('[data-echo-sea-show]'); expect(says().textContent).toMatch(/÷ 2 = \d+ m\. Try the next one yourself/);
    expect(done).toEqual([]); await pingAt(3000); expect(says().dataset.echoSeaSays).toBe('ask');
  });

  it('keeps to the number of pings, wants three before a mark, and shows the real floor only at the end', async () => {
    await mount({ done: { calc: 1 } }); const f = S.make('mount', 11); const top = snap(f.job, f.target);
    await pingAt(1000); await click('[data-echo-sea-ping]'); expect(saved.jobs.mount.p).toEqual([1000]); // the same place twice does not cost a ping
    expect(host.textContent).toMatch(/already have a ping here/);
    await click('[data-echo-sea-mark]'); expect(saved.jobs.mount.end).toBeNull();
    for (let i = 2; i <= 11; i++) await pingAt(i * 1000);
    expect(saved.jobs.mount.p).toHaveLength(10); expect(q('[data-echo-sea-left]').textContent).toMatch(/No pings left/);
    expect(host.querySelectorAll('polygon')).toHaveLength(0);
    await type('[data-echo-sea-boat]', top); await click('[data-echo-sea-mark]');
    expect(host.querySelectorAll('polygon')).toHaveLength(1); expect(q('[data-echo-sea-end]').dataset.echoSeaEnd).toBe('hit');
    expect(done).toEqual(['mount']); expect(saved.done.mount).toBe(1);
    const old = saved.jobs.mount.s; await click('[data-echo-sea-again]');
    expect(saved.jobs.mount).toEqual({ s: old + 1, p: [], x: 0, end: null }); expect(saved.done.mount).toBe(1);
  });

  it('a miss says how far off it was, and a second win is not paid again', async () => {
    const f = S.make('wreck', 13); const ship = snap(f.job, f.target); const far = f.target > 800 ? 0 : 1600;
    await mount({ at: 'wreck', jobs: { wreck: { s: 13, p: [10, 20, 30], x: far, end: null } }, done: { calc: 1 } });
    await click('[data-echo-sea-mark]'); expect(q('[data-echo-sea-end]').textContent).toContain(`Your mark is ${Math.round(Math.abs(far - f.target))} m from the real spot`);
    expect(done).toEqual([]); expect(q('[data-echo-sea-next]')).toBeNull();
    await unmount();
    await mount({ at: 'wreck', jobs: { wreck: { s: 13, p: [10, 20, 30], x: ship, end: null } }, done: { calc: 1, wreck: 1 } });
    await click('[data-echo-sea-mark]'); expect(q('[data-echo-sea-end]').dataset.echoSeaEnd).toBe('hit'); expect(done).toEqual([]);
    await click('[data-echo-sea-next]'); expect(q('[data-echo-sea]').dataset.echoSea).toBe('mount'); expect(saved.jobs.wreck.end).toBe(ship);
  });

  it('plays the last ping with its real wait, waits for the safety notice, and says so without sound', async () => {
    const state = { at: 'canyon', jobs: { canyon: { s: 12, p: [500, 7000], x: 0, end: null } }, done: { calc: 1 } };
    await mount(state); await click('[data-echo-sea-play]'); expect(played).toEqual([S.make('canyon', 12).at(7000) / 750]);
    await unmount(); await mount(state, { ready: false }); expect(q('[data-echo-sea-play]').disabled).toBe(true); expect(host.textContent).toMatch(/accept the safety notice/);
    await unmount(); await mount(state, { onPlay: () => null }); await click('[data-echo-sea-play]'); expect(host.textContent).toMatch(/Sound is not available right now/);
  });

  it('an open question goes away with its ping', async () => {
    await mount(undefined); await pingAt(2000); expect(q('#echo-sea-answer')).toBeTruthy();
    await click('[data-echo-sea-job="canyon"]'); expect(q('#echo-sea-answer')).toBeNull(); expect(says().dataset.echoSeaSays).toBe('none');
    await click('[data-echo-sea-job="mount"]'); expect(q('#echo-sea-answer')).toBeNull(); expect(rows()).toHaveLength(1); // the ping itself is kept
    await pingAt(5000); expect(says().dataset.echoSeaSays).toBe('ask');
  });

  it('repairs a damaged save', () => {
    const fresh = S.clean(null);
    for (const bad of [5, 'x', [], { at: 'constructor', jobs: 7, done: 'x' }, { jobs: { mount: { s: -4, p: 'x', x: 55, end: 'q' }, canyon: { s: NaN, p: [50, -100, 99999, null], x: null, end: 100 } }, done: { nope: 1 } }]) expect(S.clean(bad)).toEqual(fresh);
    const ok = { at: 'canyon', jobs: { ...fresh.jobs, canyon: { s: 40, p: [100, 200, 300], x: 300, end: 200 } }, done: { canyon: 1, calc: 1 } };
    expect(S.clean(ok)).toEqual(ok);
    expect(S.clean({ jobs: { mount: { p: Array.from({ length: 50 }, (_, i) => i * 100) } } }).jobs.mount.p).toHaveLength(10);
    expect(P.cleanSavedField('sea', ok, {})).toEqual(ok); expect(P.cleanSavedField('sea', 'junk', {})).toBeUndefined();
    expect(P.cleanEchoState({ sea: 'junk' }).sea).toBeNull(); expect(P.ECHO_PERSIST_FIELDS).toContain('sea');
    const quest = cfg.questHooks.find((x) => x.id === 'sea_map');
    expect([quest.check({}), quest.progress({}), quest.check({ sea: { done: { calc: 1 } } }), quest.check({ sea: ok })]).toEqual([false, '0/3', false, true]);
  });
});
