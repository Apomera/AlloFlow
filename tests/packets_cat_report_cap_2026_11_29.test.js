// Adaptive Word Reading Check, 2026-11-29: a reporting cap. The reported tier (estimatedTier, "About Tier N") is never
// above the highest tier where the student read at least one word right (Tier 1 if none), so a student is never
// reported at a tier where every word was missed. Since the routing ceiling, a reader who read every word up to tier k
// was reported as Tier k+1 (k = 2..7). Routing, theta and se are not changed. The likely range is not capped; it is
// widened if needed so it always holds the reported tier. The next step is the first tier at or above the reported one
// with a missed word. Simulation behind it: C:\tmp\packets_merge_1129\notes_report_cap.md.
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
const near = (th) => cat.nearestTierForTheta(th).tier;

// A reader who reads every word up to tier k and misses every word above it.
function stepRun(p, opts, k) {
  const e = cat.createCatEngine({ pool: p, ...opts });
  let c;
  while ((c = e.currentItem())) e.record({ correct: c.tier <= k, ms: 1200 });
  return e.summary();
}

describe('Word Reading Check: never reported at a tier where every word was missed (2026-11-29)', () => {
  it('caps the reported tier at the highest tier with a word read right, and keeps the range around it', () => {
    expect(cat.reportCap([])).toBe(1);
    expect(cat.reportCap([h(3, false), h(2, false)])).toBe(1);
    expect(cat.reportCap([h(3, true), h(5, false), h(4, false)])).toBe(3);
    expect(cat.reportCap([h(3, true), h(6, true), h(7, false)])).toBe(6);
    // The estimate wins when it is lower than the cap.
    expect(cat.reportedTiers({ theta: -0.9, se: 0.4 }, [h(8, true)]).tier).toBe(3);
    // Capped: the tier comes down to the cap, the range keeps its top and reaches down to the tier.
    const r = cat.reportedTiers({ theta: 0.3, se: 0.5 }, [h(3, true), h(4, false), h(5, false)]);
    expect(r).toEqual({ tier: 3, low: 3, high: near(0.8) });
    expect(r.high).toBeGreaterThan(r.tier);
    // No word right: Tier 1.
    expect(cat.reportedTiers({ theta: -0.3, se: 0.6 }, [h(3, false), h(4, false)]).tier).toBe(1);
  });

  it('reports a reader who reads every word up to tier k as Tier k, with the next step k + 1', () => {
    for (const mode of ['student', 'adult']) {
      for (const startTier of [1, 3, 5]) {
        for (let n = 1; n <= 10; n++) {
          for (let k = 0; k <= 8; k++) {
            const s = stepRun(pool(n), { startTier, mode, rng: lcg(n * 31 + k) }, k);
            const at = `${mode} start ${startTier} pool ${n} reads to tier ${k}`;
            expect(s.estimatedTier, at).toBe(Math.max(1, k));
            expect(s.estimatedTierInfo.tier, at).toBe(s.estimatedTier);
            expect(s.tierLow, at).toBeLessThanOrEqual(s.estimatedTier);
            expect(s.tierHigh, at).toBeGreaterThanOrEqual(s.estimatedTier);
            expect(cat.tierLine(s).startsWith(`About Step ${Math.max(1, k)}: `), at).toBe(true);
            if (k >= 1 && k <= 7) expect(s.teachNext && s.teachNext.tier, at).toBe(k + 1);
            if (k === 8) expect(s.teachNext, at).toBeNull();
          }
        }
      }
    }
  });

  it('keeps theta and se, the range invariants and a next step that is not a tier read word for word', () => {
    for (const mode of ['student', 'adult']) {
      for (const startTier of [1, 3, 5]) {
        for (const theta of [-2.8, -1.5, -0.3, 0.9, 2.2, 2.8]) {
          for (let k = 0; k < 8; k++) {
            const ans = lcg(7000 + 100 * startTier + 10 * k + Math.round(theta * 10));
            const e = cat.createCatEngine({ pool: pool(1 + k), startTier, mode, rng: lcg(k + 3) });
            let c;
            while ((c = e.currentItem())) e.record({ correct: ans() < cat.probCorrect(theta, c.item.b, mode === 'student' ? cat.STUDENT_GUESSING : 0), ms: 1200 });
            const s = e.summary();
            const at = `${mode} start ${startTier} theta ${theta} run ${k}`;
            const eap = cat.estimateEap(s.history, 0, s.guessing, 4);
            expect(s.theta, at).toBe(eap.theta);
            expect(s.se, at).toBe(eap.se);
            const cap = cat.reportCap(s.history);
            expect(s.estimatedTier, at).toBe(Math.min(near(s.theta), cap));
            expect(s.tierLow, at).toBe(Math.min(s.estimatedTier, near(s.theta - s.se)));
            expect(s.tierHigh, at).toBe(Math.max(s.estimatedTier, near(s.theta + s.se)));
            const tierRow = (t) => s.tiersChecked.find((x) => x.tier === t);
            // Some word at or above the reported tier was read right (Tier 1 when none was).
            if (s.history.some((x) => x.correct)) expect(s.history.some((x) => x.correct && x.tier >= s.estimatedTier), at).toBe(true);
            if (s.teachNext) {
              const row = tierRow(s.teachNext.tier);
              expect(s.teachNext.tier, at).toBeGreaterThanOrEqual(s.estimatedTier);
              // A tier read word for word is the next step only as "accurate, building speed" (the engine's rule).
              if (row) expect(row.missed > 0 || row.status === 'accurate_slow', at).toBe(true);
            }
            const files = cat.buildResultsFiles(s, { codeName: 'Calm Otter', now: new Date(2026, 10, 29, 10, 0, 0) });
            expect(files.json.score.estimatedTier, at).toBe(s.estimatedTier);
            expect(files.json.score.tierLow, at).toBe(s.tierLow);
            expect(files.json.score.tierHigh, at).toBe(s.tierHigh);
            expect(files.json.score.teachNextTier, at).toBe(s.teachNext ? s.teachNext.tier : null);
            expect(files.csvText).toContain(`"estimated_tier=${s.estimatedTier}","tier_low=${s.tierLow}","tier_high=${s.tierHigh}"`);
          }
        }
      }
    }
  });

  it('the downloaded file reports the same as the engine', async () => {
    expect(cat.engineEmbedSource()).toContain('function reportCap(history)');
    expect(cat.engineEmbedSource()).toContain('function reportedTiers(e, history)');
    const p = pool(4);
    const tierOf = new Map(p.items.map((it) => [it.word, it.tier]));
    for (const k of [3, 6]) {
      const off = cat.buildOfflineHtml({ pool: p, startTier: 3, mode: 'adult', studentCode: 'Calm Otter' });
      const fileDraw = lcg(77);
      const refDraw = lcg(77);
      const saved = [];
      const dom = new JSDOM(off.html, {
        runScripts: 'dangerously',
        pretendToBeVisual: true,
        beforeParse(win) {
          Object.defineProperty(win, 'crypto', { configurable: true, value: { getRandomValues(a) { a[0] = Math.floor(fileDraw() * 4294967296); return a; } } });
          win.Audio = function () { this.pause = () => {}; this.play = () => Promise.resolve(); };
          const blobs = new Map();
          win.Blob = function (parts) { this.text = parts.join(''); };
          win.URL.createObjectURL = (b) => { const u = 'blob:' + blobs.size; blobs.set(u, b.text); return u; };
          win.URL.revokeObjectURL = () => {};
          win.__blobs = blobs;
        },
      });
      const win = dom.window, doc = win.document;
      const $ = (id) => doc.getElementById(id);
      win.HTMLAnchorElement.prototype.click = function () { if (this.download) saved.push(win.__blobs.get(this.href)); };
      $('b-start').click();
      const ref = cat.createCatEngine({ pool: p, startTier: 3, mode: 'adult', rng: refDraw });
      let guard = 0;
      while (!$('s-run').hidden && guard++ < 40) {
        const word = $('r-prompt').textContent;
        expect(word).toBe(ref.currentItem().item.word);
        const ok = tierOf.get(word) <= k;
        ref.record({ correct: ok, automatic: ok, ms: 100 });
        (ok ? $('b-quick') : $('b-miss')).click();
      }
      const s = ref.summary();
      expect(s.estimatedTier).toBe(k);
      expect($('s-done').hidden).toBe(false);
      expect($('d-lead').textContent).toContain(cat.tierLine(s) + '.');
      expect($('d-lead').textContent).toContain(`About Step ${k}: `);
      expect($('d-next').textContent).toContain(`Suggested next step: Step ${k + 1} `);
      $('b-json').click();
      const sc = JSON.parse(saved[0]).score;
      expect(sc.estimatedTier).toBe(k);
      expect(sc.tierLow).toBe(s.tierLow);
      expect(sc.tierHigh).toBe(s.tierHigh);
      expect(sc.tierHigh).toBeGreaterThanOrEqual(k);
      expect(sc.teachNextTier).toBe(k + 1);
      expect(sc.theta).toBe(s.theta);
      $('b-csv').click();
      expect(saved[1]).toContain(`"estimated_tier=${k}","tier_low=${s.tierLow}","tier_high=${s.tierHigh}","teach_next_tier=${k + 1}"`);
      await dom.window.close();
    }
  });
});
