// One teaching-focus rule for two scripts (2026-12-07).
// The main app's lesson script (word_sounds_di_loader.js) and the Packets Teacher script (packets-print-cards.js) used
// to decide "what is this lesson about" separately and disagreed. Both now embed word_sounds_teaching_focus.js.
// These tests run both generators on the same word lists; they do not read source text for behaviour.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { core } from './helpers/word_sounds_core.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const createFocus = require('../word_sounds_teaching_focus.js');
const DI = require('../word_sounds_di_loader.js');
const cards = require('../packets-print-cards.js');

let prevTeach, prevL1;
beforeAll(() => {
  prevTeach = globalThis.AlloSoundTeachLines;
  prevL1 = globalThis.AlloPacketL1Phonology;
  globalThis.AlloSoundTeachLines = require('../packets_sound_teach_lines_en.js');
  globalThis.AlloPacketL1Phonology = require('../packets_l1_phonology.js');
});
afterAll(() => {
  globalThis.AlloSoundTeachLines = prevTeach;
  globalThis.AlloPacketL1Phonology = prevL1;
});

// The six lists the two generators were compared on before the merge. They agreed on four.
const LISTS = {
  'sh (digraph)': [['ship', ['sh', 'i', 'p']], ['shop', ['sh', 'o', 'p']], ['shell', ['sh', 'e', 'l']], ['fish', ['f', 'i', 'sh']], ['brush', ['b', 'r', 'u', 'sh']], ['wish', ['w', 'i', 'sh']]],
  'short a': [['cat', ['k', 'a', 't']], ['map', ['m', 'a', 'p']], ['bat', ['b', 'a', 't']], ['sad', ['s', 'a', 'd']], ['pig', ['p', 'i', 'g']], ['van', ['v', 'a', 'n']]],
  'long a, three spellings': [['rain', ['r', 'ay', 'n']], ['mail', ['m', 'ay', 'l']], ['day', ['d', 'ay']], ['hay', ['h', 'ay']], ['cake', ['k', 'ay', 'k']], ['game', ['g', 'ay', 'm']]],
  'ck endings': [['duck', ['d', 'u', 'k']], ['sock', ['s', 'o', 'k']], ['back', ['b', 'a', 'k']], ['pick', ['p', 'i', 'k']], ['neck', ['n', 'e', 'k']], ['lock', ['l', 'o', 'k']]],
  'short oo': [['book', ['b', 'oo_short', 'k']], ['look', ['l', 'oo_short', 'k']], ['foot', ['f', 'oo_short', 't']], ['good', ['g', 'oo_short', 'd']], ['wet', ['w', 'e', 't']]],
  'mixed, no pattern': [['cat', ['k', 'a', 't']], ['dog', ['d', 'o', 'g']], ['sun', ['s', 'u', 'n']], ['pen', ['p', 'e', 'n']], ['lip', ['l', 'i', 'p']]],
};
const EXPECTED_FOCUS = {
  'sh (digraph)': ['sh', 'i'],
  'short a': ['a'],
  'long a, three spellings': ['ay'],
  'ck endings': ['k'],
  'short oo': ['oo_short'],
  'mixed, no pattern': [],
};

function mainApp(list) {
  const items = list.map(([word, phonemes]) => ({ word, phonemes }));
  const analysis = DI.analyzeWordSet(items, { language: 'en' });
  const script = DI.buildLessonScript(analysis, { activities: [{ id: 'isolation', count: list.length }, { id: 'blending', count: list.length }] }, {});
  return { analysis, script, text: DI.scriptToText(script) };
}
function packets(list, extra) {
  const state = Object.assign({
    title: 'List', words: list.map((x) => x[0]), activities: ['isolation', 'blending'], helpMode: 'practice', core,
    lesson: { blocks: [
      { activity: 'isolation', items: list.map(([word, phonemes]) => ({ word, phonemes, position: 0, target: phonemes[0] })) },
      { activity: 'blending', items: list.map(([word, phonemes]) => ({ word, phonemes, target: word })) },
    ] },
  }, extra || {});
  const model = cards.buildDirectInstructionScriptModel(state);
  return { model, text: cards.directInstructionScriptToText(model) };
}
// The two words the Packets script models Blend Sounds on, in order.
function packetsBlendModelWords(text) {
  return text.split('\n').filter((line) => line.includes('My turn. Listen: /')).map((line) => {
    const said = line.trim().replace(/"$/, '').replace(/\.$/, '');
    return said.slice(said.lastIndexOf(' ') + 1).toLowerCase();
  });
}

describe('the embedded copies', () => {
  it('are current in both generators', () => {
    const out = execFileSync(process.execPath, [path.join(ROOT, 'dev-tools', 'sync_word_sounds_teaching_focus.cjs'), '--check'], { cwd: ROOT, encoding: 'utf8' });
    expect(out).toContain('embedded copies are current');
  });

  it('hold the canonical rule text, once each', () => {
    const canonical = readFileSync(path.join(ROOT, 'word_sounds_teaching_focus.js'), 'utf8').replace(/\r\n/g, '\n');
    const rule = sliceBetween(canonical, '// BEGIN TEACHING FOCUS RULE\n', '// END TEACHING FOCUS RULE').slice('// BEGIN TEACHING FOCUS RULE\n'.length).trim();
    expect(rule.length).toBeGreaterThan(1500);
    ['word_sounds_di_loader.js', 'packets-print-cards.js'].forEach((file) => {
      const source = readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');
      expect(source.split('function createWordSoundsTeachingFocus()').length - 1, file).toBe(1);
      expect(source.includes(rule), file + ' holds the canonical text').toBe(true);
    });
  });
});

describe('the rule', () => {
  const focus = createFocus();
  const words = (list) => list.map(([, sounds, spellings]) => ({ sounds, spellings }));

  it('needs a third of the words and at least two', () => {
    const six = words(LISTS['short a']);
    expect(focus.plan(six).floor).toBe(3);
    expect(focus.plan(six.slice(0, 2)).floor).toBe(2);
    // /i/ is in one word of six: not a focus. /a/ is in five.
    expect(focus.plan(six).focusKeys).toEqual(['a']);
  });

  it('never makes a lone consonant the focus, however often it comes up', () => {
    const plan = focus.plan(words([['tap', ['t', 'a', 'p']], ['tip', ['t', 'i', 'p']], ['top', ['t', 'o', 'p']], ['ten', ['t', 'e', 'n']]]));
    expect(plan.focusKeys).toEqual([]);
  });

  it('lets the sound decide: three spellings of one sound are one focus, with the spellings listed', () => {
    const plan = focus.plan(words([
      ['rain', ['r', 'ay', 'n'], ['r', 'ai', 'n']], ['mail', ['m', 'ay', 'l'], ['m', 'ai', 'l']],
      ['day', ['d', 'ay'], ['d', 'ay']], ['hay', ['h', 'ay'], ['h', 'ay']], ['cake', ['k', 'ay', 'k'], ['c', 'a_e', 'k']],
    ]));
    expect(plan.focusKeys).toEqual(['ay']);
    expect(plan.focus[0].wordCount).toBe(5);
    expect(plan.focus[0].spellings).toEqual([{ letters: 'ai', wordCount: 2 }, { letters: 'ay', wordCount: 2 }, { letters: 'a_e', wordCount: 1 }]);
  });

  it('counts a consonant only where it is spelled with more than one letter', () => {
    const ck = [['duck', ['d', 'u', 'k'], ['d', 'u', 'ck']], ['sock', ['s', 'o', 'k'], ['s', 'o', 'ck']], ['back', ['b', 'a', 'k'], ['b', 'a', 'ck']]];
    const plain = [['kit', ['k', 'i', 't'], ['k', 'i', 't']], ['cat', ['k', 'a', 't'], ['c', 'a', 't']], ['kid', ['k', 'i', 'd'], ['k', 'i', 'd']]];
    const withCk = focus.plan(words(ck.concat(plain)));
    expect(withCk.focusKeys).toContain('k');
    expect(withCk.focus.find((f) => f.sound === 'k').spellings).toEqual([{ letters: 'ck', wordCount: 3 }]);
    expect(focus.plan(words(plain.concat(plain))).focusKeys).not.toContain('k');
    // No spellings known (sounds only): /k/ is a lone consonant.
    expect(focus.plan(ck.map(([, sounds]) => ({ sounds }))).focusKeys).toEqual([]);
  });

  it('puts a sound the words were picked for before everything else, when a word has it', () => {
    const list = words(LISTS['sh (digraph)']);
    expect(focus.plan(list, { chosenSound: 'i' }).focusKeys).toEqual(['i']);
    expect(focus.plan(list, { chosenSound: 'zh' }).focusKeys).toEqual(['sh', 'i']);
  });

  it('orders words by most focus sounds, then fewest sounds, then list order', () => {
    const plan = focus.plan(words(LISTS['sh (digraph)']));
    // ship, fish and wish have /sh/ and /i/; brush has four sounds.
    expect(plan.order.map((i) => LISTS['sh (digraph)'][i][0])).toEqual(['ship', 'fish', 'wish', 'shop', 'shell', 'brush']);
  });

  it('is not confused by sound labels that are also object property names', () => {
    const plan = focus.plan([{ sounds: ['constructor', 'a'] }, { sounds: ['constructor', 'a'] }]);
    expect(plan.focusKeys).toEqual(['a', 'constructor']);
  });

  it('writes the three labels that are not their own spelling in words, and gives the way back', () => {
    expect(focus.soundLabel('sh')).toBe('/sh/');
    expect(focus.soundLabel(' OO_SHORT ')).toBe('/oo/ (as in book)');
    expect(focus.soundLabel('dh')).toBe('/th/ (as in this)');
    expect(focus.soundLabel('schwa')).toBe('/uh/');
    expect(focus.labelKeys()).toEqual({ '/oo/ (as in book)': 'oo_short', '/th/ (as in this)': 'dh', '/uh/': 'schwa' });
  });
});

describe('the two generators on the same lists', () => {
  Object.keys(LISTS).forEach((name) => {
    it(name + ': same focus sounds and the same two model words', () => {
      const app = mainApp(LISTS[name]);
      const pk = packets(LISTS[name]);
      const appFocus = app.analysis.focusSounds.map((f) => f.soundKey);
      expect(appFocus).toEqual(EXPECTED_FOCUS[name]);
      expect(pk.model.focusSounds).toEqual(EXPECTED_FOCUS[name]);
      const appModel = app.script.sections.find((s) => s.id === 'model').items.map((i) => i.primary);
      expect(appModel).toHaveLength(2);
      expect(packetsBlendModelWords(pk.text).slice(0, 2)).toEqual(appModel);
    });
  });

  it('a list chosen for a sound keeps that sound as the only focus in Packets', () => {
    const pk = packets(LISTS['sh (digraph)'], { sound: 'sh' });
    expect(pk.model.focusSounds).toEqual(['sh']);
  });

  it('Packets without the page core still works, on sounds alone', () => {
    const pk = packets(LISTS['ck endings'], { core: null });
    expect(pk.model.focusSounds).toEqual([]);
    expect(packets(LISTS['long a, three spellings'], { core: null }).model.focusSounds).toEqual(['ay']);
  });
});

describe('the main app script', () => {
  it('names one focus for a sound spelled three ways, lists the spellings, and drops the "no pattern" note', () => {
    const { script, analysis } = mainApp(LISTS['long a, three spellings']);
    expect(script.focusText).toBe('the /ay/ sound spelled a_e, ai and ay');
    expect(script.objective).toContain('Given 6 words built on the /ay/ sound spelled a_e, ai and ay, students will');
    expect(script.caveats.join(' ')).not.toMatch(/No single pattern repeats/);
    // The warm-up leads with the focus sound.
    expect(script.sections.find((s) => s.id === 'warmup').items[0].primary).toBe('/ay/');
    // Every spelling of the focus sound is a focus spelling.
    expect(analysis.focusGpcs.map((g) => g.grapheme).sort()).toEqual(['a', 'ai', 'ay']);
  });

  it('reads as before when the focus sound has one spelling', () => {
    expect(mainApp(LISTS['ck endings']).script.focusText).toBe('the /k/ sound spelled ck');
    expect(mainApp(LISTS['short a']).script.focusText).toBe('the /a/ sound spelled a');
    expect(mainApp(LISTS['sh (digraph)']).script.focusText).toBe('the /sh/ sound spelled sh, the /i/ sound spelled i');
  });

  it('still says so when nothing repeats', () => {
    const { script } = mainApp(LISTS['mixed, no pattern']);
    expect(script.caveats.join(' ')).toMatch(/No single pattern repeats/);
  });

  it('names the long vowel of a silent-e word a_e, and only there', () => {
    const list = [['cake', ['k', 'ay', 'k']], ['game', ['g', 'ay', 'm']], ['late', ['l', 'ay', 't']], ['made', ['m', 'ay', 'd']]];
    expect(mainApp(list).script.focusText).toBe('the /ay/ sound spelled a_e');
    const open = [['me', ['m', 'ee']], ['he', ['h', 'ee']], ['we', ['w', 'ee']], ['be', ['b', 'ee']]];
    expect(mainApp(open).script.focusText).toBe('the /ee/ sound spelled e');
  });

  it('writes oo_short, dh and schwa the way a teacher reads them, and says which sound each label is', () => {
    const { script, text } = mainApp(LISTS['short oo']);
    expect(text).toContain('/oo/ (as in book)');
    expect(text).not.toContain('oo_short');
    expect(script.soundLabels).toEqual({ '/oo/ (as in book)': 'oo_short' });
    const voiced = mainApp([['this', ['dh', 'i', 's']], ['that', ['dh', 'a', 't']], ['about', ['schwa', 'b', 'ow', 't']], ['then', ['dh', 'e', 'n']]]);
    expect(voiced.text).toContain('/th/ (as in this)');
    expect(voiced.text).toContain('/uh/');
    expect(voiced.text).not.toMatch(/\/dh\/|\/schwa\//);
    expect(voiced.script.soundLabels).toEqual({ '/th/ (as in this)': 'dh', '/uh/': 'schwa' });
  });

  it('adds no label map to a script that needs none', () => {
    const { script } = mainApp(LISTS['short a']);
    expect(Object.prototype.hasOwnProperty.call(script, 'soundLabels')).toBe(false);
  });
});

describe('the Packets Teacher script', () => {
  it('writes sounds with the same labels as the main app', () => {
    const { text } = packets(LISTS['short oo']);
    expect(text).toContain('/oo/ (as in book)');
    expect(text).not.toContain('oo_short');
  });

  it('names /k/ for a ck list when the page core can match letters to sounds', () => {
    const { model } = packets(LISTS['ck endings']);
    expect(model.focusSounds).toEqual(['k']);
    expect(model.objective).toContain('/k/');
  });
});
