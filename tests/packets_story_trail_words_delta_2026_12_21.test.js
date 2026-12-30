import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

describe('Story Trail word-audio delta contract (lossless 6,637-clip parity)', () => {
  it('reconstructs 100% of packets_story_trail_words_1..10.js from word_audio_shards/ + packets_story_trail_words_delta.js', () => {
    const index = JSON.parse(readFileSync(resolve(ROOT, 'word_audio_shards/index.json'), 'utf8'));
    const shardCache = new Map();
    const getWordAudio = (word) => {
      const shardId = index.words && index.words[word];
      if (!shardId || !index.shards || !index.shards[shardId]) return undefined;
      const file = index.shards[shardId].file;
      if (!shardCache.has(file)) {
        const raw = JSON.parse(readFileSync(resolve(ROOT, 'word_audio_shards', file), 'utf8'));
        shardCache.set(file, raw.words || raw);
      }
      const map = shardCache.get(file);
      return Object.prototype.hasOwnProperty.call(map, word) ? map[word] : undefined;
    };

    const delta = require(resolve(ROOT, 'packets_story_trail_words_delta.js'));
    const deltaKeys = Object.keys(delta);
    expect(deltaKeys.length).toBeGreaterThan(0);
    expect(deltaKeys.length).toBeLessThan(200);

    // Confirm packRevision matches shard 1 and the bank
    const shard1Src = readFileSync(resolve(ROOT, 'packets_story_trail_words_1.js'), 'utf8');
    const deltaSrc = readFileSync(resolve(ROOT, 'packets_story_trail_words_delta.js'), 'utf8');
    const shardRev = shard1Src.match(/packRevision === '([^']+)'/)?.[1];
    const deltaRev = deltaSrc.match(/packRevision === '([^']+)'/)?.[1];
    expect(shardRev).toBeTruthy();
    expect(deltaRev).toBe(shardRev);

    const bankSrc = readFileSync(resolve(ROOT, 'packets_story_trail_kokoro_bank.js'), 'utf8');
    expect(bankSrc).toContain(`"packRevision":"${deltaRev}"`);

    const audioUriRe = /^data:audio\/(?:webm|ogg|mpeg|mp3|wav);base64,[A-Za-z0-9+/]+={0,2}$/;
    let total = 0;
    let identical = 0;
    let fromDelta = 0;
    let mismatches = 0;
    const missing = [];

    for (let i = 1; i <= 10; i++) {
      const clips = require(resolve(ROOT, `packets_story_trail_words_${i}.js`));
      for (const word of Object.keys(clips)) {
        total++;
        const expected = clips[word];
        const hasDelta = Object.prototype.hasOwnProperty.call(delta, word);
        const actual = hasDelta ? delta[word] : getWordAudio(word);
        if (hasDelta) {
          fromDelta++;
          expect(actual, `invalid audio URI for delta key ${word}`).toMatch(audioUriRe);
        } else {
          identical++;
        }
        if (actual === undefined) missing.push(word);
        else if (actual !== expected) mismatches++;
      }
    }

    // The base now carries 590 words so the first stop can play earlier.
    const initial = JSON.parse(bankSrc.match(/var bank = (\{.*\});/)[1]);
    expect(Object.keys(initial.words)).toHaveLength(590);
    expect(total).toBe(6047);
    expect(Object.keys(require(resolve(ROOT, 'packets_story_trail_kokoro_bank.js')).words)).toHaveLength(6637);
    expect(missing).toEqual([]);
    expect(mismatches).toBe(0);
    expect(fromDelta).toBe(deltaKeys.length);
    expect(identical + fromDelta).toBe(total);
  });

  it('keeps packets_story_trail_words_delta.js mirrored and compact (< 1 MiB)', () => {
    const rootBuf = readFileSync(resolve(ROOT, 'packets_story_trail_words_delta.js'));
    const pubBuf = readFileSync(resolve(ROOT, 'desktop/web-app/public/packets_story_trail_words_delta.js'));
    expect(rootBuf.length).toBeLessThan(1024 * 1024);
    expect(pubBuf.equals(rootBuf)).toBe(true);
  });
});
