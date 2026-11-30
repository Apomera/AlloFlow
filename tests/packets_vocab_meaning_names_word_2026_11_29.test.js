// Vocabulary, 2026-11-29: a meaning that uses the word itself gives the answer away (in Word to meaning the right
// choice is the only one holding the word; in Meaning to word the question holds its own answer). The bank's own
// meanings are checked when the bank is built; a meaning a teacher types was not. Now such a row makes no question
// of either kind, and says why, until the meaning is changed.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const V = require('../packet_vocab_builder.js');
const bank = require('./fixtures/packets_vocab_bank_fixture.js');
await bank.load();

const WORDS = 'habitat, predator, prey, cell, bat, adapt, camouflage, ancient';
const rowsOf = (edits) => V.draftRows({ words: V.parseWords(WORDS).words, bank, edits });

describe('a meaning that names its own word', () => {
  it('is left out of both question kinds, with a reason a teacher can act on', () => {
    // A bank word's meaning is changed through its sense; a word of the teacher's own carries its meaning itself.
    const plain = rowsOf();
    const senseOf = (key) => plain.find((r) => r.key === key).senseId;
    const rows = rowsOf({ senses: { [senseOf('habitat')]: { def: 'The habitat where an animal lives.' }, [senseOf('adapt')]: { def: 'Adapting to a new place.' } } });
    expect(rows.find((r) => r.key === 'habitat').def).toBe('The habitat where an animal lives.');
    const q = V.questions(rows, ['meaning', 'word']);
    for (const word of ['habitat', 'adapt']) {
      const row = rows.find((r) => r.key === word);
      for (const type of ['meaning', 'word']) {
        expect(V.rowStop(row, type), word + ' ' + type).toBe('Its meaning uses the word "' + row.word + '" itself. Change the meaning so it does not give the answer.');
        expect(q.items[type].some((item) => item.row.key === word), word + ' ' + type).toBe(false);
        expect(q.left.some((l) => l.word === row.word && l.type === type && /uses the word/.test(l.why)), word + ' ' + type).toBe(true);
      }
    }
    // The other words still make their questions.
    expect(q.items.meaning.length).toBeGreaterThanOrEqual(5);
  });

  it('leaves a meaning alone when it does not name the word, and no question shows the word in its right answer', () => {
    const plain = rowsOf();
    const rows = rowsOf({ senses: { [plain.find((r) => r.key === 'habitat').senseId]: { def: 'The place where an animal or plant lives.' } } });
    expect(rows.find((r) => r.key === 'habitat').def).toBe('The place where an animal or plant lives.');
    const row = rows.find((r) => r.key === 'habitat');
    expect(V.rowStop(row, 'meaning')).toBe('');
    expect(V.rowStop(row, 'word')).toBe('');
    const q = V.questions(rows, ['meaning', 'word']);
    const names = (text, word) => new RegExp('(^|[^a-z])' + word + '(s|es|d|ed|ing)?([^a-z]|$)', 'i').test(text);
    for (const item of q.items.meaning) expect(names(item.answer, item.row.key), item.row.word).toBe(false);
    for (const item of q.items.word) expect(names(item.ask, item.row.key), item.row.word).toBe(false);
  });

  it('is the same test the wrong answers already get', () => {
    const src = readFileSync('packet_vocab_builder.js', 'utf8');
    expect(src).toContain("namesWord([row.def], row.word, null)");
    expect(src).toContain("if (hasWord(def, row.word)) return 'It uses the word \"' + row.word + '\" itself.';");
  });
});
