import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const build = require('../dev-tools/build_packets_cat_pools.cjs');
const read = (f) => JSON.parse(readFileSync(f, 'utf8'));

const pools = Array.from({ length: 10 }, (_, i) => read(`packets_cat_pools/pool-${String(i + 1).padStart(2, '0')}.json`));
const all = pools.flatMap((p) => p.items);

// Starting difficulties come from research (word frequency in children's books plus spelling-pattern
// steps), centered on each tier's value. They are a first guess until real responses are calibrated.
describe('Word Reading CAT: research-based starting difficulty', () => {
  it('keeps every tier centered on its tier value, with words spread inside the tier', () => {
    for (const t of build.TIERS) {
      const b = all.filter((it) => it.tier === t.tier).map((it) => it.b);
      const mean = b.reduce((a, c) => a + c, 0) / b.length;
      expect(Math.abs(mean - t.b), `tier ${t.tier} mean`).toBeLessThan(0.02);
      expect(Math.min(...b), `tier ${t.tier} min`).toBeGreaterThanOrEqual(t.b - 0.55);
      expect(Math.max(...b), `tier ${t.tier} max`).toBeLessThanOrEqual(t.b + 0.55);
      expect(Math.max(...b) - Math.min(...b), `tier ${t.tier} spread`).toBeGreaterThan(0.4);
    }
  });

  it('makes common words easier than rare words with the same pattern in the same tier', () => {
    const t1 = all.filter((it) => it.tier === 1);
    const byB = t1.slice().sort((a, b) => a.b - b.b);
    expect(['not', 'had', 'but', 'him', 'did', 'can']).toContain(byB[0].word);
  });

  it('adds pattern steps where research gives a direction', () => {
    const known = new Map([['care', 4], ['careful', 4], ['disappear', 4], ['quiet', 4], ['appear', 4], ['cover', 4], ['under', 4], ['til', 4]]);
    expect(build.patternStep({ word: 'lamp', shape: 'CVCC' }, 3, known)).toBe(0.2);
    expect(build.patternStep({ word: 'stop', shape: 'CCVC' }, 3, known)).toBe(0);
    expect(build.patternStep({ word: 'bread', shape: 'CCVC' }, 5, known)).toBe(0.2);
    expect(build.patternStep({ word: 'rain', shape: 'CVC' }, 5, known)).toBe(0);
    expect(build.affixCount('carefully', known)).toBe(2);
    expect(build.affixCount('quietly', known)).toBe(1);
    expect(build.affixCount('disappeared', known)).toBe(2);
    expect(build.affixCount('until', known), 'a stem must be a real, common word of 4+ letters').toBe(0);
  });

  it('keeps the hand-fixed choices for "just" on every rebuild', () => {
    const justItem = all.find((it) => it.word === 'just');
    expect(justItem.choices).toEqual(['just', 'jug', 'jut', 'jump']);
    expect(build.DISTRACTOR_OVERRIDES.just).toEqual(['jug', 'jut', 'jump']);
  });

  // Merged 2026-11-29 with the local MP3 work: the difficulty rebuild kept the MP3 recordings.
  it('keeps the MP3 recordings with each pool\'s source digest', () => {
    for (const p of pools) {
      expect(p.audioFormat, p.poolId).toBe('audio/mpeg');
      expect(p.audioSourceSha256, p.poolId).toMatch(/^[0-9a-f]{64}$/);
      for (const it of p.items) expect(it.audio.startsWith('data:audio/mpeg;base64,'), it.word).toBe(true);
    }
  });
});
