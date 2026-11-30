import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ladder = require('../word_sounds_take_home/help_ladder.js');
const lines = require('../packets_sound_teach_lines_en.js');
const dict = require('../word_sounds_phonemes_en.js');

// Teaching the missed sound in the last help step (Practice and Dynamic check).
describe('Teach the missed sound: which sound, whether to contrast, and the report list', () => {
  it('names the sound to teach for each sound activity, and none for Sound Counting', () => {
    expect(ladder.teachTarget('isolation', { target: 'f', position: 0 }, 'v')).toEqual({ sound: 'f', picked: 'v', at: 0 });
    expect(ladder.teachTarget('segmentation', { sounds: ['m', 'a', 'p'] }, 'm o p')).toEqual({ sound: 'a', picked: 'o', at: 1 });
    const blend = { phonemes: ['m', 'a', 'p'], choices: [{ text: 'map', phonemes: ['m', 'a', 'p'] }, { text: 'mop', phonemes: ['m', 'o', 'p'] }] };
    expect(ladder.teachTarget('blending', blend, 'mop')).toEqual({ sound: 'a', picked: 'o', at: 1 });
    const swap = { targetPhonemes: ['m', 'o', 'p'], choices: [{ text: 'mop', phonemes: ['m', 'o', 'p'] }, { text: 'top', phonemes: ['t', 'o', 'p'] }] };
    expect(ladder.teachTarget('manipulation', swap, 'top')).toEqual({ sound: 'm', picked: 't', at: 0 });
    expect(ladder.teachTarget('counting', { target: '3' }, '4')).toBeNull();
  });

  it('gives no sound when the choice has no sound breakdown, so the step stays as today', () => {
    expect(ladder.teachTarget('blending', { phonemes: ['m', 'a', 'p'], choices: [{ text: 'mop' }] }, 'mop')).toBeNull();
  });

  it('contrasts two sounds only when they are a usual confusion', () => {
    expect(ladder.shouldContrast('f', 'v', lines.CONFUSIONS)).toBe(true);
    expect(ladder.shouldContrast('v', 'f', lines.CONFUSIONS)).toBe(true);
    expect(ladder.shouldContrast('f', 'm', lines.CONFUSIONS)).toBe(false);
    expect(ladder.shouldContrast('f', null, lines.CONFUSIONS)).toBe(false);
  });

  it('lists sounds taught on 2 or more items, most first, with what was picked instead', () => {
    const recs = [
      { teach: { sound: 'a', picked: 'o' } }, { teach: { sound: 'a', picked: 'o' } }, { teach: { sound: 'a', picked: 'e' } },
      { teach: { sound: 'f', picked: 'v' } }, { correct: true },
    ];
    expect(ladder.soundsToWorkOn(recs)).toEqual([{ sound: 'a', times: 3, picked: [{ sound: 'o', times: 2 }, { sound: 'e', times: 1 }] }]);
  });

  it('has a line and a key word for every sound label in the sound dictionary', () => {
    for (const label of dict.labels) {
      expect(lines.LINES[label], label).toBeTruthy();
      expect(lines.LINES[label].say.length, label).toBeLessThan(80);
      expect(lines.LINES[label].key, label).toMatch(/^[a-z]+$/);
    }
    expect(Object.keys(lines.LINES).length).toBe(dict.labels.length);
    for (const [k, list] of Object.entries(lines.CONFUSIONS)) {
      expect(dict.labels, k).toContain(k);
      for (const c of list) expect(lines.CONFUSIONS[c], `${k}/${c} two-way`).toContain(k);
    }
    expect(lines.audioTexts()).toContain('Say it with me.');
  });
});
