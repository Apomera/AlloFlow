import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const sc = require('../packet_sound_check_builder.js');
const read = (f) => readFileSync(f, 'utf8');
const forms = ['A', 'B', 'C'];
const allItems = () => forms.flatMap((f) => [1, 2, 3, 4, 5, 6, 7].flatMap((lv) => sc.formItems(f, lv)));

// The CMU Pronouncing Dictionary (general American), stress marks left out: word -> its sounds (first reading).
const SOUNDS = {};
for (const line of read('data/vendor/cmudict/cmudict.dict').split('\n')) {
  const at = line.indexOf(' '); // allow-raw-slice: guarded by at > 0 on next line
  const word = at > 0 ? line.slice(0, at) : '';
  if (word && !SOUNDS[word]) SOUNDS[word] = line.slice(at + 1).replace(/#.*$/, '').trim().split(/\s+/).map((p) => p.replace(/\d/g, ''));
}
const COMMON = new Set(read('data/syllables/en_common_words.txt').split(/\r?\n/).map((s) => s.trim().toLowerCase()).filter(Boolean));
// A real word: a common word, or a compound of two (cupcake, backpack are not in the list as one word).
const isWord = (w) => COMMON.has(w) || [...Array(Math.max(0, w.length - 3)).keys()].some((i) => COMMON.has(w.slice(0, i + 2)) && COMMON.has(w.slice(i + 2)));
const ARPA = { s: 'S', k: 'K', f: 'F', t: 'T', d: 'D', g: 'G', p: 'P', b: 'B', l: 'L', n: 'N', m: 'M', j: 'JH', a: 'AE', e: 'EH', i: 'IH', o: 'AA', u: 'AH' };
const VOWELS = new Set(['AA', 'AE', 'AH', 'AO', 'AW', 'AY', 'EH', 'ER', 'EY', 'IH', 'IY', 'OW', 'OY', 'UH', 'UW']);
const rime = (ph) => { let v = ph.length - 1; while (v >= 0 && !VOWELS.has(ph[v])) v--; return ph.slice(Math.max(0, v)).join(' '); };

// The three forms should be equally hard at each level. These checks pin the slot-by-slot match
// that was set on 2026-11-29 (see the comment above FORMS), so a later word swap keeps it. The bundle's plan was
// applied to the local items of the same day (every Level 6 answer a real word, varied counting answers).
describe('Sound Skills Check: forms matched slot by slot', () => {
  it('Level 2 is rhyme recognition only on every form, and the answer is the one choice that rhymes (CMU)', () => {
    for (const f of forms) {
      for (const it of sc.formItems(f, 2)) {
        expect(it.prompt, it.id).toBe('Which word rhymes with "' + it.word + '"?');
        const target = rime(SOUNDS[it.word]);
        expect(rime(SOUNDS[it.answer]), it.id).toBe(target);
        for (const c of it.choices.filter((x) => x !== it.answer)) expect(rime(SOUNDS[c]), it.id + ' ' + c).not.toBe(target);
      }
    }
    expect(sc.LEVELS.find((l) => l.level === 2).description).toMatch(/same word family/);
  });

  it('Level 6 slots match on blend type and position', () => {
    const slot = [
      (it) => /^s[ptlk]/.test(it.word) && it.prompt.includes('without /s/'),
      (it) => /^[bcpkg]l/.test(it.word) && it.prompt.includes('without /' + (it.word[0] === 'c' ? 'k' : it.word[0]) + '/'),
      (it) => /^[tdbpgk]r/.test(it.word) && it.prompt.includes('without /' + it.word[0] + '/'),
      (it) => /l[a-z]$/.test(it.word) && it.prompt.includes('without /' + it.word[it.word.length - 1] + '/'),
    ];
    for (const f of forms) {
      sc.formItems(f, 6).forEach((it, i) => expect(slot[i](it), it.id).toBe(true));
    }
  });

  it('Level 6: each answer is the word with that one sound taken out (CMU), and it is a real word', () => {
    for (const it of forms.flatMap((f) => sc.formItems(f, 6))) {
      const m = /^Say "([a-z]+)" without \/([a-z])\/\.$/.exec(it.prompt);
      expect(m, it.id).toBeTruthy();
      const whole = SOUNDS[it.word], left = SOUNDS[it.answer], out = ARPA[m[2]];
      expect(whole && left && out, it.id).toBeTruthy();
      expect(whole.filter((p) => p === out), it.id).toHaveLength(1);
      expect(whole.filter((p) => p !== out), it.id).toEqual(left);
      expect(COMMON.has(it.answer), it.id + ' ' + it.answer).toBe(true);
    }
    // The bundle's slot 4 ("pond" without /d/ = "pon") would bring back a made-up answer: not used.
    expect(allItems().map((it) => it.answer)).not.toContain('pon');
  });

  it('Level 7 slots match on the position of the swapped sound, and each answer is one sound changed (CMU)', () => {
    for (const f of forms) {
      const [mid, last, inner, first] = sc.formItems(f, 7);
      expect(mid.prompt, mid.id).toMatch(/Change \/[aeiou]\//);
      expect(last.word.length, last.id).toBe(3);
      expect(last.prompt, last.id).toMatch(new RegExp('Change /' + last.word[2] + '/'));
      expect(inner.prompt, inner.id).toMatch(new RegExp('Change /' + inner.word[1] + '/'));
      expect(first.prompt, first.id).toMatch(new RegExp('Change /' + first.word[0] + '/'));
      expect(/(nd|nt|nk|mp)$/.test(first.word), first.id).toBe(true);
      for (const it of [mid, last, inner, first]) {
        const m = /^Say "([a-z]+)"\. Change \/([a-z])\/ to \/([a-z])\/\.$/.exec(it.prompt);
        expect(m, it.id).toBeTruthy();
        const from = ARPA[m[2]], to = ARPA[m[3]];
        const whole = SOUNDS[it.word];
        expect(whole.filter((p) => p === from), it.id).toHaveLength(1);
        expect(whole.map((p) => (p === from ? to : p)), it.id).toEqual(SOUNDS[it.answer]);
      }
    }
  });

  it('Level 5 has the same task mix on every form: two blends, then two counts (2 sounds, then 3 with a digraph)', () => {
    for (const f of forms) {
      const items = sc.formItems(f, 5);
      const tasks = items.map((it) => (/^Put these sounds/.test(it.prompt) ? 'blend' : 'count'));
      expect(tasks, f).toEqual(['blend', 'blend', 'count', 'count']);
      expect(items.slice(2).map((it) => it.answer), f).toEqual(['2', '3']);
      for (const it of items.slice(2)) expect(String(SOUNDS[it.word].length), it.id).toBe(it.answer);
    }
  });
});

describe('Sound Skills Check: no item gives its answer away', () => {
  it('no answer is the only non-word among its choices', () => {
    for (const it of allItems()) {
      if (!/^[a-z]+$/.test(it.answer)) continue; // sounds (/s/) and numbers have no word to stand out from
      const notWords = it.choices.filter((c) => /^[a-z]+$/.test(c) && !isWord(c));
      expect(notWords.length === 1 && notWords[0] === it.answer, it.id + ' ' + it.choices.join(',')).toBe(false);
      expect(isWord(it.answer), it.id + ' ' + it.answer).toBe(true);
    }
  });

  it('the "how many sounds" answers are not all the same, and none can be found by counting letters', () => {
    const counting = allItems().filter((it) => /^How many sounds are in /.test(it.prompt));
    expect(counting).toHaveLength(6);
    expect(new Set(counting.map((it) => it.answer)).size).toBeGreaterThan(1);
    for (const it of counting) expect(it.word.length, it.id).not.toBe(Number(it.answer));
  });

  it('every item keeps four different choices with the answer among them', () => {
    for (const it of allItems()) {
      expect(it.choices, it.id).toContain(it.answer);
      expect(new Set(it.choices).size, it.id).toBe(4);
    }
  });
});
