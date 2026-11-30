// Adaptive Word Reading Check, 2026-11-29: a routing ceiling. The next word is never more than one tier above the
// highest tier where the student has read two words right (or the starting tier, if that is higher). Before this, a
// weak reader who guesses (4 choices, so 1 in 4 right by chance) was sent above Tier 4 in about 13-24 runs in 100
// and as high as Tier 7. It changes which word comes next, never how the score is worked out from the answers.
// Simulation behind the rule: C:\tmp\packets_merge_1129\notes_ceiling.md.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const cat = require('../packet_cat_builder.js');
const read = (f) => readFileSync(f, 'utf8');
const pool = (n) => JSON.parse(read(`packets_cat_pools/pool-${String(n).padStart(2, '0')}.json`));
const lcg = (seed) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const h = (tier, correct) => ({ tier, correct });

describe('Word Reading Check: one lucky guess does not open the next tier (2026-11-29)', () => {
  it('works out the ceiling from two right answers at a tier, never below the starting tier', () => {
    expect(cat.CEILING_RIGHT).toBe(2);
    expect(cat.routeCeiling([], 3)).toBe(3);
    expect(cat.routeCeiling([h(3, true)], 3)).toBe(3);
    expect(cat.routeCeiling([h(3, true), h(3, false), h(3, true)], 3)).toBe(4);
    // Two right at Tier 5 open Tier 6 even if Tier 4 was not passed; wrong answers never count.
    expect(cat.routeCeiling([h(3, true), h(3, true), h(5, true), h(5, true), h(6, false), h(6, false)], 3)).toBe(6);
    // One right at each tier is not enough.
    expect(cat.routeCeiling([h(3, true), h(4, true), h(5, true)], 3)).toBe(3);
    // Low tiers read right never lower the start: the first words stay where the teacher started.
    expect(cat.routeCeiling([h(1, true), h(1, true)], 5)).toBe(5);
    expect(cat.routeCeiling([h(1, true), h(1, true)], 1)).toBe(2);
    expect(cat.routeCeiling([h(8, true), h(8, true)], 3)).toBe(9);
  });

  it('never gives a word above the ceiling, and works out the score from the answers alone', () => {
    for (const mode of ['student', 'adult']) {
      for (const startTier of [1, 3, 5, 8]) {
        for (const theta of [-2.8, -1.5, 0, 1.5, 2.8]) {
          for (let k = 0; k < 6; k++) {
            const ans = lcg(1000 * startTier + k + Math.round(theta * 10));
            const e = cat.createCatEngine({ pool: pool(1 + (k % 10)), startTier, mode, rng: lcg(k + 7) });
            let c;
            while ((c = e.currentItem())) {
              const before = e.summary().history;
              expect(c.tier, `${mode} start ${startTier} theta ${theta} word ${c.itemNumber}`).toBeLessThanOrEqual(cat.routeCeiling(before, startTier));
              if (!before.length) expect(c.tier).toBe(startTier);
              e.record({ correct: ans() < cat.probCorrect(theta, c.item.b, mode === 'student' ? cat.STUDENT_GUESSING : 0), ms: 1200 });
            }
            // Routing only: the reported theta is the neutral-prior estimate of the answers given.
            const s = e.summary();
            const again = cat.estimateEap(s.history, 0, s.guessing, 4);
            expect(s.theta).toBe(again.theta);
            expect(s.se).toBe(again.se);
          }
        }
      }
    }
  });

  it('keeps weak readers who guess at or below Tier 4 nearly always, and strong readers still reach Tier 8', () => {
    // 200 checks per reader, fixed seeds (so it repeats), every word answered as the 1PL model with 1-in-4 guessing says.
    const pools = Array.from({ length: 10 }, (_, i) => pool(i + 1));
    const simulate = (theta, ansSeed) => {
      const ans = lcg(ansSeed);
      const out = { above4: 0, tier7: 0, est: [], stops: [], items: 0 };
      for (let k = 0; k < 200; k++) {
        const e = cat.createCatEngine({ pool: pools[k % 10], startTier: 3, mode: 'student', rng: lcg(k + 1) });
        let c, top = 0;
        while ((c = e.currentItem())) {
          top = Math.max(top, c.tier);
          e.record({ correct: ans() < cat.probCorrect(theta, cat.TIERS[c.tier - 1].b, cat.STUDENT_GUESSING), ms: 1200 });
        }
        const s = e.summary();
        if (top > 4) out.above4++;
        if (top >= 7) out.tier7++;
        out.est.push(s.estimatedTier); out.stops.push(s.stopReason); out.items += s.itemsGiven;
      }
      return out;
    };
    // Before the ceiling, on these seeds: 13% (theta -2.8) and 17.5% (theta -2.2) of checks went above Tier 4,
    // and some reached Tier 7. Now 2% and 6%, none above Tier 6.
    for (const [theta, seed] of [[-2.8, 20261129 - 280], [-2.2, 20261129 - 220]]) {
      const r = simulate(theta, seed);
      expect(r.above4 / 200, `theta ${theta}`).toBeLessThan(0.1);
      expect(r.tier7, `theta ${theta}`).toBe(0);
      expect(r.est.filter((t) => t <= 2).length / 200).toBeGreaterThan(0.85);
      // The floor stop still ends some checks of the weakest readers.
      if (theta === -2.8) expect(r.stops).toContain('floor_reached');
    }
    const strong = simulate(2.8, 99);
    expect(strong.est.filter((t) => t === 8).length / 200).toBeGreaterThan(0.7);
    expect(strong.items / 200).toBeLessThanOrEqual(18);
  });

  it('moves a reader who reads every word up to a tier one tier past it, and no further', () => {
    for (const k of [0, 1, 2, 4, 6]) {
      for (const n of [1, 5, 9]) {
        const e = cat.createCatEngine({ pool: pool(n), startTier: 3, mode: 'student', rng: lcg(n) });
        const seen = [];
        let c;
        while ((c = e.currentItem())) { seen.push(c.tier); e.record({ correct: c.tier <= k, ms: 1200 }); }
        expect(Math.max(...seen), `reads to tier ${k}, pool ${n}`).toBe(Math.max(3, k + 1));
        const s = e.summary();
        if (k === 0) expect(s.stopReason).toBe('floor_reached');
        if (k > 0 && k < 8) expect(s.teachNext && s.teachNext.tier).toBe(k + 1);
      }
    }
  });

  it('runs the same ceiling inside the downloaded file', async () => {
    const p = pool(2);
    const off = cat.buildOfflineHtml({ pool: p, startTier: 3, mode: 'student', studentCode: 'Calm Otter' });
    expect(off.html).toContain('function routeCeiling(history, startTier)');
    expect(off.html).toContain('var CEILING_RIGHT=2;');
    // The embedded engine on its own: same words as the module engine for a guessing reader.
    const embedded = new Function('return (' + cat.engineEmbedSource() + ')();')();
    const walk = (mod) => {
      const ans = lcg(5);
      const e = mod.createCatEngine({ pool: p, startTier: 3, mode: 'student', rng: lcg(11) });
      const ids = [];
      let c;
      while ((c = e.currentItem())) { ids.push(c.item.id); e.record({ correct: ans() < 0.3, ms: 1200 }); }
      return ids.join(',');
    };
    expect(walk(embedded)).toBe(walk(cat));

    // The file itself, answered as a reader who reads Tier 1 and 2 words only: the file and the reference engine
    // draw from one fixed sequence, take one path, and the file never shows a word above Tier 3.
    const seq = (seed) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed; };
    const fileDraw = seq(31);
    const refDraw = seq(31);
    const dom = new JSDOM(off.html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      beforeParse(win) {
        Object.defineProperty(win, 'crypto', { configurable: true, value: { getRandomValues(a) { a[0] = fileDraw(); return a; } } });
        win.Audio = function () { this.pause = () => {}; this.play = () => Promise.resolve(); };
        win.URL.createObjectURL = () => 'blob:x';
        win.URL.revokeObjectURL = () => {};
      },
    });
    const doc = dom.window.document;
    const $ = (id) => doc.getElementById(id);
    $('b-start').click();
    const warm = cat.createCatEngine({ pool: p, startTier: 3, mode: 'student' }).warmupItem().item.word;
    [...doc.querySelectorAll('#r-choices button')].find((b) => b.textContent === warm).click();
    const ref = cat.createCatEngine({ pool: p, startTier: 3, mode: 'student', rng: () => refDraw() / 4294967296 });
    const shown = [];
    let guard = 0;
    while (!$('s-run').hidden && guard++ < 40) {
      const c = ref.currentItem();
      expect($('r-head').textContent).toBe(`Word ${c.itemNumber} of up to ${c.maxItems}`);
      const buttons = [...doc.querySelectorAll('#r-choices button')];
      expect(buttons.map((b) => b.textContent)).toEqual(c.choices);
      shown.push(c.tier);
      const ok = c.tier <= 2;
      ref.record({ correct: ok, ms: 100 });
      buttons.find((b) => (b.textContent === c.item.word) === ok).click();
    }
    expect($('s-done').hidden).toBe(false);
    expect(shown.length).toBe(ref.summary().itemsGiven);
    expect(Math.max(...shown)).toBe(3);
    expect($('d-lead').textContent).toContain(cat.tierLine(ref.summary()));
    await dom.window.close();
  });
});
