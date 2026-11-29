import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// 2026-11-28: the Vocabulary maker (packets-vocab.js) and Present & print (packets-present-export.js) look words up in
// the extended list (packets_vocab_ext/<letter>.json) as well as the core list, one letter's file at a time, as
// Read along and the symbol runner already did. A meaning the teacher typed (or a starter set gave) for a word that only
// the extended list has is kept (row.keptOwn) until they pick a meaning of the list or clear their own.
const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');
const bank = require('../packets_vocab_bank_en.js');
const V = require('../packet_vocab_builder.js');
const starters = require('../packets_word_starters.js');
['packets_vocab/en-1.json', 'packets_vocab/en-2.json'].forEach((file, i) => bank.add(JSON.parse(read(file)), i + 1));
const coreHas = (w) => bank.has(w);
const rowsFor = (words, edits) => V.draftRows({ words: V.parseWords(words.join('\n')).words, bank, edits: edits || { words: {}, senses: {} } });

describe('the extended list in the makers', () => {
  it('finds a word only the extended list has, once its letter is loaded, and marks those meanings ext', () => {
    expect(coreHas('landlord')).toBe(false);
    expect(rowsFor(['landlord'])[0].inBank).toBe(false);
    bank.addExt(JSON.parse(read(bank.extShards.l.url)), 'l');
    const row = rowsFor(['landlord'])[0];
    expect(row.inBank).toBe(true);
    expect(row.own).toBe(false);
    expect(row.def.length).toBeGreaterThan(10);
    expect(row.sense.ext).toBe(true);
    expect(bank.senses('habitat')[0].ext).toBe(undefined);
  });

  it('keeps a meaning the teacher typed for such a word, until they clear it', () => {
    const edits = { words: { landlord: { def: 'The person you pay rent to' } }, senses: {} };
    let row = rowsFor(['landlord'], edits)[0];
    expect(row.keptOwn).toBe(true);
    expect(row.own).toBe(true);
    expect(row.inBank).toBe(true);
    expect(row.def).toBe('The person you pay rent to');
    expect(row.senseId).toBe('own:landlord');
    delete edits.words.landlord.def;
    row = rowsFor(['landlord'], edits)[0];
    expect(row.keptOwn).toBe(undefined);
    expect(row.own).toBe(false);
  });

  it('leaves a core word as before: its own list meaning is used', () => {
    const row = rowsFor(['habitat'], { words: { habitat: { def: 'typed' } }, senses: {} })[0];
    expect(row.keptOwn).toBe(undefined);
    expect(row.own).toBe(false);
    expect(row.def).not.toBe('typed');
  });

  it('gives every starter set word a meaning with the whole extended list loaded, the set\'s own for extended-only words', () => {
    Object.keys(bank.extShards).forEach((key) => bank.addExt(JSON.parse(read(bank.extShards[key].url)), key));
    let total = 0;
    starters.LIST.forEach((set) => {
      const edits = { words: {}, senses: {} };
      const words = set.words.map((w) => w.word);
      let rows = rowsFor(words, edits);
      set.words.forEach((it) => {
        const key = V.keyOf(it.word), row = rows.find((r) => r.key === key);
        if (row && (row.own || (row.senses.length && row.senses.every((s) => s.ext === true)))) edits.words[key] = { def: it.definition, example: it.example };
      });
      rows = rowsFor(words, edits);
      set.words.forEach((it) => {
        const row = rows.find((r) => r.key === V.keyOf(it.word));
        expect(!!(row && row.def), set.id + ' ' + it.word).toBe(true);
        if (row.keptOwn) expect(row.def).toBe(it.definition);
        total++;
      });
    });
    expect(total).toBe(469);
  }, 60000);

  it('the pages ask the bank for the extended letters, with no fetch of their own', () => {
    const vocab = read('packets-vocab.js'), present = read('packets-present-export.js');
    expect(vocab).toMatch(/bank\.ensureForWords\(want\)/);
    expect(vocab).toMatch(/stillLooking\(row\) \? 'Looking it up\.'/);
    expect(vocab).toMatch(/pendingStarterSet/);
    expect(vocab).not.toMatch(/\bfetch\s*\(/);
    expect(present).toMatch(/vocabBank\.ensureForWords\(list\)/);
    expect(present).toMatch(/ensureVocabBankFor\(list\)/);
    expect(present).toMatch(/Promise\.all\(\[myWords\.getMany\(words\),\s*ensureVocabBankFor\(words\)\]\)/);
  });
});
