// Maze wrong choices must not give the answer away by word length (review 2026-11-29: "always pick the shortest
// word" scored 55.6%, 73.9% without the word list, against 33% chance). Runs every starter passage, with and without
// the bundled word list, and scores simple guessing rules that need no reading.
import { describe, expect, it } from 'vitest';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const MZ = require(path.join(ROOT, 'packet_maze_builder.js'));
const WL = require(path.join(ROOT, 'word_sounds_wordlist_en.js'));

// Score of a guessing rule: full point when it picks only the answer, a share when it ties the answer with others.
function measure(wordlist) {
  const score = { shortest: 0, longest: 0, pos1: 0, pos2: 0, pos3: 0 };
  let blanks = 0, onlyShortest = 0, onlyLongest = 0;
  const pick = (choices, key, dir) => {
    const k = choices.map(key);
    const m = dir > 0 ? Math.max(...k) : Math.min(...k);
    return choices.filter((_, i) => k[i] === m);
  };
  for (const p of MZ.passages()) {
    const g = MZ.generateMaze(p.passage, { everyN: p.everyN, wordlist });
    for (const it of g.items) {
      blanks++;
      const c = it.choices;
      expect(c).toHaveLength(3);
      expect(new Set(c.map((w) => w.toLowerCase())).size, p.id + ' ' + it.id).toBe(3);
      expect(c).toContain(it.answer);
      const credit = (set) => (set.includes(it.answer) ? 1 / set.length : 0);
      const s = pick(c, (w) => w.length, -1);
      const l = pick(c, (w) => w.length, 1);
      score.shortest += credit(s);
      score.longest += credit(l);
      if (s.length === 1 && s[0] === it.answer) onlyShortest++;
      if (l.length === 1 && l[0] === it.answer) onlyLongest++;
      score.pos1 += credit([c[0]]);
      score.pos2 += credit([c[1]]);
      score.pos3 += credit([c[2]]);
    }
  }
  const pct = (n) => (100 * n) / blanks;
  const out = { blanks, onlyShortest: pct(onlyShortest), onlyLongest: pct(onlyLongest) };
  for (const k of Object.keys(score)) out[k] = pct(score[k]);
  return out;
}

describe('Maze: word length does not point at the answer (2026-11-29)', () => {
  for (const [label, wordlist] of [['without the word list', undefined], ['with the word list', WL]]) {
    it('starter passages ' + label, () => {
      const m = measure(wordlist);
      expect(m.blanks).toBeGreaterThan(10000);
      expect(m.shortest, 'always pick the shortest').toBeLessThanOrEqual(38);
      expect(m.longest, 'always pick the longest').toBeLessThanOrEqual(38);
      expect(m.shortest).toBeGreaterThanOrEqual(28);
      expect(m.longest).toBeGreaterThanOrEqual(28);
      expect(m.onlyShortest, 'answer is the only shortest choice').toBeLessThanOrEqual(15);
      expect(m.onlyLongest, 'answer is the only longest choice').toBeLessThanOrEqual(15);
      for (const k of ['pos1', 'pos2', 'pos3']) {
        expect(m[k], 'always pick choice ' + k.slice(3)).toBeGreaterThanOrEqual(28);
        expect(m[k], 'always pick choice ' + k.slice(3)).toBeLessThanOrEqual(38);
      }
    });
  }

  it('gives the same choices for the same passage and seed', () => {
    const p = MZ.passages()[7];
    const a = MZ.generateMaze(p.passage, { everyN: p.everyN, wordlist: WL });
    const b = MZ.generateMaze(p.passage, { everyN: p.everyN, wordlist: WL });
    expect(b.items.map((it) => it.choices)).toEqual(a.items.map((it) => it.choices));
  });

  it('short words get wrong choices of about the same length', () => {
    const g = MZ.generateMaze('The class went outside. We sat on the grass and looked up at the clouds with our friends from school.', { everyN: 5 });
    for (const it of g.items) {
      for (const c of it.choices) expect(Math.abs(c.length - it.answer.length), it.choices.join('/')).toBeLessThanOrEqual(1);
    }
  });
});
