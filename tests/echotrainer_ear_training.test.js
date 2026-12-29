// Ear training: honest cues, a level that settles, and no way to read the answer off a pattern.
import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

let M, E;
beforeAll(() => {
  window.StemLab = { _registry: {}, isRegistered: () => false, registerTool() {} };
  (0, eval)(fs.readFileSync('stem_lab/stem_tool_echotrainer.js', 'utf8'));
  M = window.__alloEchoNavModel; E = M.ear;
});
const KINDS = ['side', 'nearer', 'gap', 'count'];
const rng = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const back = (hits) => hits.filter((h) => h.px < M.RANGE_PX);

// A listener with perfect ears who uses only what the sound carries: delays, levels and directions of the echoes.
const IDEAL = {
  side: (c) => { const eg = M.echogram(c[0]); return eg.taps.reduce((s, x) => s + x.r - x.l, 0) > 0 ? 'right' : 'left'; },
  nearer: (c) => { const ms = c.map((h) => Math.min(...back(h).map((x) => x.px))); return ms[0] < ms[1] ? 'first' : 'second'; },
  gap: (c) => { const late = back(c[0]).filter((h) => h.px > 200); const mean = late.reduce((s, h) => s + h.rel, 0) / late.length; return Math.abs(mean) < 0.2 ? 'ahead' : mean < 0 ? 'left' : 'right'; },
  count: (c) => { const keys = new Set(back(c[0]).map((h) => h.key)); return keys.size > 1 ? 'two' : 'one'; }
};

describe('every try can be answered from the sound alone', () => {
  it('a perfect listener is right at every level of every exercise', () => {
    KINDS.forEach((kind) => E.LEVELS[kind].forEach((v, level) => E.CHOICES[kind].forEach((answer) => {
      for (let s = 1; s <= 12; s++) {
        const tr = E.trial(kind, level, answer, rng(s * 7919));
        expect(tr.clicks.every((c) => back(c).length > 0), `${kind} ${v} ${answer}`).toBe(true);
        expect(IDEAL[kind](tr.clicks), `${kind} at ${v}, seed ${s}`).toBe(answer);
      }
    })));
  });

  it('the numbers in the explanation are the numbers in the echoes', () => {
    const ms = (m) => M.delaySec(m) * 1000;
    for (let s = 1; s < 30; s++) for (let lv = 0; lv < 8; lv++) {
      const side = E.trial('side', lv, 'left', rng(s)); const first = M.echogram(side.clicks[0]).surfaces[0].first;
      expect(Math.abs(first.ms - ms(side.facts.m))).toBeLessThan(1.5);
      expect(Math.abs(Math.abs(first.deg) - side.facts.deg)).toBeLessThan(6); // rays are about 4 degrees apart
      const n = E.trial('nearer', lv, 'second', rng(s));
      [n.facts.m1, n.facts.m2].forEach((m, i) => expect(Math.abs(Math.min(...n.clicks[i].map((h) => M.delaySecFromPx(h.px) * 1000)) - ms(m))).toBeLessThan(0.1));
      const two = E.trial('count', lv, 'two', rng(s)), eg = M.echogram(two.clicks[0]);
      expect(eg.surfaces).toHaveLength(2);
      expect(Math.abs(eg.surfaces[1].first.ms - eg.surfaces[0].first.ms - two.facts.gapMs)).toBeLessThan(0.6);
    }
  });

  it('distance alone does not give away left, right or how many', () => {
    // The same seed gives the same distance whichever side is right, so nothing but the direction differs.
    for (let s = 1; s < 20; s++) {
      expect(E.trial('side', 3, 'left', rng(s)).facts.m).toBe(E.trial('side', 3, 'right', rng(s)).facts.m);
      const ones = E.trial('count', 3, 'one', rng(s)).facts.m1, two = E.trial('count', 3, 'two', rng(s)).facts;
      expect([two.m1, two.m2]).toContain(ones);
    }
  });
});

describe('answers are balanced', () => {
  it('each answer comes up equally often, never more than three times in a row, and its order changes', () => {
    KINDS.forEach((kind) => {
      const orders = new Set(), firsts = {};
      for (let s = 1; s <= 200; s++) {
        const list = E.start(kind, s * 104729).answers, n = {};
        list.forEach((a) => { n[a] = (n[a] || 0) + 1; });
        E.CHOICES[kind].forEach((c) => expect(n[c]).toBe(E.TRIALS / E.CHOICES[kind].length));
        expect(/(\w+)(,\1){3}/.test(list.join(','))).toBe(false);
        orders.add(list.join()); firsts[list[0]] = (firsts[list[0]] || 0) + 1;
      }
      expect(orders.size).toBeGreaterThan(150);
      E.CHOICES[kind].forEach((c) => expect(firsts[c]).toBeGreaterThan(200 / E.CHOICES[kind].length * 0.6));
    });
  });

  it('always pressing the same button scores no better than chance', () => {
    KINDS.forEach((kind) => {
      const ses = E.start(kind, 5), pick = E.CHOICES[kind][0];
      while (E.next(ses)) E.answer(ses, pick);
      const r = E.result(ses);
      expect(r.right / r.n).toBeCloseTo(1 / E.CHOICES[kind].length, 5);
      expect(r.guessing).toBe(true);
    });
  });
});

describe('the staircase', () => {
  it('goes harder on every right answer until the first miss, then two right up and one miss down', () => {
    let st = { level: 1, streak: 0, missed: false };
    const path = [true, true, true, false, true, true, true, false].map((ok) => { st = E.step(st, ok, 7); return st.level; });
    expect(path).toEqual([2, 3, 4, 3, 3, 4, 4, 3]);
    expect(E.step({ level: 7, streak: 1, missed: true }, true, 7).level).toBe(7);
    expect(E.step({ level: 0, streak: 0, missed: true }, false, 7).level).toBe(0);
  });

  // A simulated student who hears everything easier than `limit` and guesses at the rest.
  function play(kind, limit, seed, trials) {
    const ses = E.start(kind, seed, trials), luck = rng(seed * 31 + 11), c = E.CHOICES[kind];
    let tr; while ((tr = E.next(ses))) E.answer(ses, tr.level <= limit ? tr.answer : c[Math.floor(luck() * c.length)]);
    return E.result(ses);
  }
  it('settles near the student: better ears end on harder levels, in 12 tries and in 60', () => {
    KINDS.forEach((kind) => {
      const mean = (limit, n) => { let s = 0; for (let k = 1; k <= 60; k++) s += play(kind, limit, k * 7717, n).level; return s / 60; };
      [12, 60].forEach((n) => {
        const got = [1, 3, 5].map((limit) => mean(limit, n));
        expect(got[0]).toBeLessThan(got[1]); expect(got[1]).toBeLessThan(got[2]);
        [1, 3, 5].forEach((limit, i) => expect(Math.abs(got[i] - limit), `${kind} limit ${limit} in ${n}: ${got[i]}`).toBeLessThan(1.5));
      });
    });
  });

  it('is repeatable from its seed and ends after its fixed number of tries', () => {
    const run = () => { const ses = E.start('gap', 77); let n = 0; const seen = []; while (E.next(ses)) { n++; seen.push(JSON.stringify(ses.now.clicks[0].map((h) => Math.round(h.px * 10)))); E.answer(ses, 'left'); } return { n, seen: seen.join() }; };
    expect(run()).toEqual(run()); expect(run().n).toBe(E.TRIALS);
    const ses = E.start('side', 3); E.next(ses);
    expect(E.answer(ses, 'up')).toBe(null);                 // not one of the choices
    expect(E.answer(ses, 'left')).not.toBe(null);
    expect(E.answer(ses, 'left')).toBe(null);               // one answer per try
    expect(E.start('size', 3)).toBe(null);
  });
});

describe('saved results are input', () => {
  it('keeps known exercises with numbers in range and drops everything else', () => {
    expect(E.cleanSaved({ side_ear: { last: 2.5, best: 4 }, gap_eye: { last: 1, best: 1, extra: 'x' }, side_eye: { last: 99, best: 1 }, count_ear: { last: 'a', best: 2 }, nope_ear: { last: 1, best: 1 }, nearer_ear: null }))
      .toEqual({ side_ear: { last: 2.5, best: 4 }, gap_eye: { last: 1, best: 1 } });
    [null, 3, 'x', [], undefined].forEach((v) => expect(E.cleanSaved(v)).toEqual({}));
  });
});
