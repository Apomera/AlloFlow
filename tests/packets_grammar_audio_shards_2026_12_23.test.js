import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const shardBuilder = require('../dev-tools/build_packets_gram_audio_shards.cjs');
const fullAudio = require('../packets_gram_model_audio.js');

describe('Grammar Audio Lazy Zone Shards', () => {
  it('splits all 484 clips cleanly into 4 mirrored zone shards with zero data loss', () => {
    const mergedUnits = {};
    const mergedParas = {};
    const mergedItems = {};

    for (const z of shardBuilder.ZONES) {
      const rel = `packets_gram_audio_shards/${z}.js`;
      const rootBytes = readFileSync(rel);
      const pubBytes = readFileSync(`desktop/web-app/public/${rel}`);
      expect(pubBytes.equals(rootBytes), rel).toBe(true);
      expect(rootBytes.byteLength, rel).toBeLessThan(6 * 1024 * 1024);

      const shard = require(`../${rel}`);
      expect(shard.zone).toBe(z);
      expect(shard.provider).toBe('vertex-gemini');
      expect(shard.voice).toBe('Kore');
      Object.assign(mergedUnits, shard.units);
      Object.assign(mergedParas, shard.paragraphs);
      Object.assign(mergedItems, shard.items);
    }

    expect(Object.keys(mergedUnits).sort()).toEqual(Object.keys(fullAudio.units).sort());
    expect(Object.keys(mergedParas).sort()).toEqual(Object.keys(fullAudio.paragraphs).sort());
    expect(Object.keys(mergedItems).sort()).toEqual(Object.keys(fullAudio.items).sort());
  });

  it('merges loaded zone shards into globalThis.AlloGramModelAudio without overwriting earlier zones', () => {
    const prev = globalThis.AlloGramModelAudio;
    delete globalThis.AlloGramModelAudio;
    try {
      for (const z of shardBuilder.ZONES) {
        const rel = `../packets_gram_audio_shards/${z}.js`;
        delete require.cache[require.resolve(rel)];
        require(rel);
        expect(globalThis.AlloGramModelAudio.loadedZones[z]).toBe(true);
      }
      // 2026-12-27 reconciliation: elementary grammar audio added 7 elem units (31 units, 31 paragraphs, 360 items).
      expect(Object.keys(globalThis.AlloGramModelAudio.units)).toHaveLength(31);
      expect(Object.keys(globalThis.AlloGramModelAudio.paragraphs)).toHaveLength(31);
      expect(Object.keys(globalThis.AlloGramModelAudio.items)).toHaveLength(360);
    } finally {
      globalThis.AlloGramModelAudio = prev;
    }
  });

  it('removes blocking 14.4 MB script from packets-grammar.html while keeping strict CSP', () => {
    const html = readFileSync('packets-grammar.html', 'utf8');
    expect(html).not.toContain('src="packets_gram_model_audio.js"');
    expect(html).toContain("script-src 'self'");
    expect(html).toContain("connect-src 'none'");

    const js = readFileSync('packets-grammar.js', 'utf8');
    expect(js).toContain('packets_gram_audio_shards/');
    expect(js).toContain('itemAudio:');
  });
});
