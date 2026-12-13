import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

// 2026-12-11. Owner's report: a student saw a rude string inside a longer word ("anal" from
// "analysis"). The builder (word_sounds_packet_builder.js) already kept blocked WORDS out of answer
// choices; these tests cover the STRINGS a student sees that are not words: the order of scramble
// tiles, the word a wrong missing letter spells, and the first letters shown while a word is built
// letter by letter (Word Scramble, Spelling Bee, Orthography).
const require = createRequire(import.meta.url);
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });
const B = builder._internals;
const silent = async () => 'data:audio/wav;base64,UklGRg==';
const build = (over) => builder.buildPacket({ seed: 7, core, dictionary, banks: BANKS, loader, wordlist,
  toWav: silent, speak: silent, noFile: true, choices: 'all', ...over });
const spelt = (item, letter) => item.letters.map((l, i) => (i === item.hiddenIndex ? letter : l)).join('').toLowerCase();

describe('rude strings in what a student sees', () => {
  it('finds rude letter runs inside longer text, and leaves ordinary words alone', () => {
    expect(B.rudeRun('analysis')).toBeTruthy();
    expect(B.rudeRun('sidh')).toBeFalsy();
    // "button" holds a run on purpose: runs are checked only in strings that are not words (tiles,
    // a wrong letter's spelling), so the word button itself still appears (see the next tests).
    for (const ok of ['title', 'hello', 'shoe', 'cat', 'duck', 'luck', 'sock']) expect(B.rudeRun(ok)).toBeFalsy();
    expect(B.rudePrefix('analysis')).toBeTruthy();
    expect(B.rudePrefix('button')).toBeFalsy();
    expect(B.rudePrefix('ass')).toBeFalsy(); // the word itself is the blocklist's job, not the prefix rule's
  });

  it('cleanTiles never returns the word itself or an order with a rude or blocked run', () => {
    const letters = ['s', 'a', 's', 'm'];
    const out = B.cleanTiles(letters, 'mass', wordlist.isBlocked);
    expect(out).toBeTruthy();
    expect(out.join('')).not.toBe('mass');
    expect(B.rudeRun(out.join(''))).toBeFalsy();
    expect(B.blockedRun(out.join(''), wordlist.isBlocked)).toBeFalsy();
    expect(B.cleanTiles(['a', 'a'], 'aa', wordlist.isBlocked)).toBeNull();
    const withGap = B.cleanTiles(['i', 'm', "'"], "I'm", wordlist.isBlocked);
    expect(withGap.join('').replace(/'/g, '')).not.toBe('im');
    expect(B.rudeRun('button', 'buttons')).toBeNull();
    expect(B.rudeRun('buttass', 'buttals')).toBe('ass');
  });

  it('drops a word from letter-by-letter activities when its first letters spell a rude word, and keeps it elsewhere', async () => {
    const r = await build({ words: ['analysis', 'assist', 'cat', 'button'], activities: ['word_scramble', 'spelling_bee', 'orthography', 'blending'] });
    const refused = (word, act) => r.exceptions.some((e) => e.word === word && e.activity === act);
    for (const act of ['word_scramble', 'spelling_bee', 'orthography']) {
      expect(refused('analysis', act)).toBe(true);
      expect(refused('assist', act)).toBe(true);
      expect(refused('cat', act)).toBe(false);
      expect(refused('button', act)).toBe(false);
    }
    expect(refused('analysis', 'blending')).toBe(false);
  });

  it('replaces flagged automatic picks before sampling, including mixed groups, without limiting other activities', () => {
    const ctx = { core, wordlist, dictionary, seed: 7 };
    const pick = (opts) => builder.pickWords({ count: 100000, ...opts }, ctx);
    const base = pick({});
    const spelling = { activities: ['blending', 'spelling_bee'] };
    const clean = pick(spelling);
    expect(base.words).toContain('assistant');
    expect(clean.words).not.toContain('assistant');
    expect(clean.reasons.wordStarts).toBe(builder.wordsToReview(base.words).length);
    expect(clean.pool + clean.reasons.wordStarts).toBe(base.pool);
    expect(pick({ ...spelling, count: 20 }).words).toHaveLength(20);
    expect(pick({ ...spelling, filterWordStarts: false }).words).toEqual(base.words);
    expect(pick({ activities: ['blending', 'missing_letter'] }).words).toEqual(base.words);
    const mixed = pick({ stages: ['advanced', 'challenging'], activities: ['orthography'] });
    expect(mixed.reasons.wordStarts).toBeGreaterThan(0);
    expect(builder.wordsToReview(mixed.words)).toEqual([]);
    expect(builder.wordStartActivities(builder.SUPPORTED_ACTIVITIES).sort()).toEqual(['orthography', 'spelling_bee', 'word_scramble']);
  }, 15000);

  it('keeps only reviewed targets unless disabled, while still protecting tiles and whole words', async () => {
    const words = ['analysis', 'assist', 'ass', 'cat'];
    const activities = ['word_scramble', 'spelling_bee', 'orthography'];
    for (const options of [{ reviewedWordStarts: ['analysis', 'ass'] }, { filterWordStarts: false }]) {
      const r = await build({ words, activities, ...options });
      for (const id of activities) {
        const items = r.lesson.blocks.filter(b => b.activity === id).flatMap(b => b.items);
        expect(items.map(i => i.word)).toContain('analysis');
        expect(items.some(i => i.word === 'assist')).toBe(options.filterWordStarts === false);
        expect(items.some(i => i.word === 'ass')).toBe(false);
        if (id === 'word_scramble') for (const item of items) {
          expect(B.rudeRun(item.letters.join(''))).toBeNull();
          expect(B.blockedRun(item.letters.join(''), wordlist.isBlocked)).toBeNull();
        }
      }
      expect(JSON.stringify(r.lesson)).not.toMatch(/reviewedWordStarts|filterWordStarts/);
    }
  });

  it.each(Array.from({ length: 12 }, (_, i) => i + 1))('screens wrong letters and shuffled tiles at seed %i', async seed => {
    const words = ['duck', 'dock', 'sit', 'shut', 'hit', 'pit', 'bunt', 'tick', 'luck', 'tuck', 'puck', 'kick', 'pass', 'mass', 'dish', 'pick', 'fork', 'sock', 'last', 'task', 'tusk', 'hunt'];
    const bad = [];
    let boards = 0;
    const r = await build({ words, activities: ['missing_letter', 'word_scramble'], seed });
    for (const blk of r.lesson.blocks) for (const it of blk.items) {
      boards++;
      if (blk.activity === 'missing_letter') {
        const own = spelt(it, it.target);
        for (const o of it.options) {
          if (o === it.target) continue;
          const t = spelt(it, o), row = wordlist.get(t);
          if ((row && (row.blocked || row.nearBlocked)) || B.rudeRun(t, own)) bad.push(seed + ' ' + t);
        }
      }
      if (blk.activity === 'word_scramble') {
        const t = it.letters.join('').toLowerCase();
        if (B.rudeRun(t) || B.blockedRun(t, wordlist.isBlocked)) bad.push(seed + ' ' + t);
      }
    }
    expect(boards).toBeGreaterThan(10);
    expect(bad).toEqual([]);
  });
});
