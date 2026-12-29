import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { openMaker } from './helpers/packets_maker_page.js';

// Different words in each activity (2026-12-09, owner: "should there be a way to make each word sounds activity use its
// own words instead of a shared pool?" ... "yes sounds good"). Off by default: the activities share the same words.
// - The builder (opts.splitWords): each activity gets its own words, dealt in turn; a word that does not fit an activity
//   goes to the next with room; an activity still short borrows words, so the file keeps its length. The boards it did
//   not get are not listed as left out. The file notes builder.splitWords, so "Open a file I made" reads it back.
// - The maker: a switch beside "Mix the activities"; with it on, a picked file uses the number of words for EACH
//   activity; with Check and the words shared, a hint under the help choices suggests it.
const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });
const verify = require('../packets_verify_core.js');
const reopen = require('../packets_reopen.js');

const ENV = { verify, creditLine: builder.creditLine, codeName: builder.codeName, activities: builder.SUPPORTED_ACTIVITIES, wordSounds: core.activityIds(), labels: dictionary.labels, seeds: { A: 1, B: 2, C: 3 } };
const wav = (tag) => { const b = Buffer.alloc(64); b.write('RIFF', 0); b.writeUInt32LE(56, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(24000, 24); b.writeUInt32LE(48000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(20, 40); b.write(String(tag).slice(-20), 44); return 'data:audio/wav;base64,' + b.toString('base64'); };
const toWav = async (uri) => wav(String(uri || ''));
const ACTS = builder.SUPPORTED_ACTIVITIES.filter((id) => ['isolation', 'blending', 'segmentation'].includes(id));
// 2026-12-12 (c241805296): the list had "jam". The builder now refuses its Blend Sounds board (the choice "dam" sounds
// like a blocked word), so it no longer fits every activity, which these tests take for granted. "jug" does.
const WORDS21 = ['cat', 'dog', 'sun', 'map', 'hat', 'pig', 'bed', 'cup', 'fan', 'net', 'log', 'rug', 'jug', 'kit', 'mop', 'bus', 'van', 'hen', 'pot', 'tub', 'pen'];
const build = (extra = {}) => builder.buildPacket({ words: WORDS21.slice(0, 7), activities: ACTS, seed: 1, title: 'Split', core, dictionary, banks: BANKS, loader, wordlist, toWav, ...extra });
const wordsBy = (lesson) => Object.fromEntries(lesson.blocks.map((b) => [b.activity, b.items.map((it) => it.word)]));
const lessonOf = (html) => JSON.parse(/var lesson=(.*);\nvar labels=/.exec(html)[1]);

describe('the builder: different words in each activity', () => {
  it('off (the default) gives the same file as before; on deals each activity its own words', async () => {
    const before = await build();
    const off = await build({ splitWords: false });
    expect(off.html).toBe(before.html);
    expect(off.manifest.split).toBeUndefined();
    expect(Object.values(wordsBy(before.lesson)).every((list) => list.length === 7)).toBe(true);

    const on = await build({ words: WORDS21, splitWords: { perActivity: 7 } });
    const by = wordsBy(on.lesson);
    const all = Object.values(by).flat();
    expect(Object.values(by).map((list) => list.length)).toEqual([7, 7, 7]);
    expect(new Set(all).size).toBe(21);
    // Dealt in turn, in the list's order, among the activities in the builder's order.
    ACTS.forEach((id, ai) => { expect(by[id][0]).toBe(WORDS21[ai]); });
    expect(on.manifest.split).toMatchObject({ perActivity: 7, shared: [], unused: [] });
    expect(on.manifest.split.byActivity).toEqual(by);
    // Nothing is listed as left out for the boards another activity has.
    expect(on.exceptions).toEqual([]);
    expect(on.lesson.lessonId).not.toBe((await build({ words: WORDS21 })).lesson.lessonId);
  }, 120000);

  it('with too few words, an activity borrows words so the file keeps its length', async () => {
    const on = await build({ splitWords: { perActivity: 3 } });
    const by = wordsBy(on.lesson);
    expect(Object.values(by).map((list) => list.length)).toEqual([3, 3, 3]);
    expect(new Set(Object.values(by).flat()).size).toBe(7);
    // Two places borrowed: two different words (shared least, then first in the list), so no word is in every activity.
    expect(on.manifest.split.shared).toEqual(['cat', 'dog']);
    expect(Object.values(by).flat().filter((w) => w === 'cat').length).toBe(2);
    expect(on.exceptions).toEqual([]);
    // In the mix, a shared word's two questions are a third of the file apart (9 questions: 3).
    const mixed = await build({ splitWords: { perActivity: 3 }, order: 'mixed' });
    const at = Object.fromEntries(mixed.lesson.sequence.map((id, i) => [String(id), i]));
    mixed.manifest.split.shared.forEach((word) => {
      const places = mixed.lesson.blocks.flatMap((b) => b.items.filter((it) => it.word === word).map((it) => at[String(it.id)]));
      expect(places.length).toBe(2);
      expect(Math.abs(places[0] - places[1])).toBeGreaterThanOrEqual(3);
    });
    // true: the words are shared out as they are (here 7 words, 3 activities: 3 each, one borrowed).
    const plain = await build({ splitWords: true });
    expect(plain.manifest.split.perActivity).toBe(3);
  }, 120000);

  it('each activity takes the words that suit it: Rhyming only words that rhyme, Sound Counting a spread of lengths', async () => {
    const words = ['cat', 'dog', 'sun', 'map', 'hat', 'pig', 'bed', 'cup', 'fan', 'ship', 'frog', 'stop', 'milk', 'fish', 'clap'];
    const acts = builder.SUPPORTED_ACTIVITIES.filter((id) => ['isolation', 'counting', 'rhyming'].includes(id));
    const shared = await build({ words, activities: acts });
    const rhymes = wordsBy(shared.lesson).rhyming;
    const noRhyme = words.filter((w) => !rhymes.includes(w));
    expect(noRhyme.length).toBeGreaterThan(0);
    const on = await build({ words, activities: acts, splitWords: { perActivity: 5 } });
    const by = wordsBy(on.lesson);
    expect(Object.values(by).map((list) => list.length)).toEqual([5, 5, 5]);
    expect(new Set(Object.values(by).flat()).size).toBe(15);
    // A word with no rhyme is never Rhyming's: it went where it fits.
    noRhyme.forEach((w) => { expect(by.rhyming).not.toContain(w); });
    const lengths = new Set(by.counting.map((w) => core.dictionarySounds(w).sounds.length));
    expect(lengths.size).toBeGreaterThanOrEqual(2);
    expect(on.exceptions).toEqual([]);
  }, 120000);

  it('with groups of words (New, Review), each activity gets its share of each group, and reopening keeps it', async () => {
    const words = WORDS21.slice(0, 12);
    // The Review words at places 1, 4, 7 and 10: dealt in turn they would all go to the first activity.
    const groups = { [words[0]]: 1, [words[3]]: 1, [words[6]]: 1, [words[9]]: 1 };
    const review = Object.keys(groups);
    const plain = await build({ words, splitWords: { perActivity: 4 } });
    expect(Object.values(wordsBy(plain.lesson)).map((list) => list.filter((w) => review.includes(w)).length).sort()).toEqual([0, 0, 4]);
    const fair = await build({ words, splitWords: { perActivity: 4, groups } });
    const counts = Object.values(wordsBy(fair.lesson)).map((list) => list.filter((w) => review.includes(w)).length);
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
    expect(new Set(Object.values(wordsBy(fair.lesson)).flat()).size).toBe(12);
    // The file keeps each word's group as a number (never the teacher's label), so making it again gives the same file.
    const back = reopen.read(fair.html, ENV);
    expect(back.splitGroups).toEqual(groups);
    expect((await build({ words: back.words, splitWords: { perActivity: back.splitWords, groups: back.splitGroups } })).html).toBe(fair.html);
  }, 120000);

  it("the printed worksheet follows the file: each activity's section has that activity's words", async () => {
    const on = await build({ words: WORDS21.slice(0, 9), splitWords: { perActivity: 3 } });
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' });
    dom.window.eval(read('packets-print-cards.js'));
    const src = { lesson: on.lesson, blocks: on.lesson.blocks, words: on.manifest.words.used, activities: on.lesson.blocks.map((b) => b.activity), title: 'Split', mode: 'practice' };
    const model = dom.window.AlloPacketPrintCards.normalizeWorksheetModel(src, { pictures: false });
    const byActivity = Object.fromEntries(model.sections.map((sec) => [sec.activity, [...new Set((JSON.stringify(sec).match(/"word":"([a-z]+)"/g) || []).map((w) => w.slice(8, -1)))]]));
    expect(byActivity).toEqual(wordsBy(on.lesson));
    dom.window.close();
  }, 120000);

  it('"Open a file I made" reads the switch and the words in the order they were dealt', async () => {
    const on = await build({ words: WORDS21, splitWords: { perActivity: 7 } });
    const r = reopen.read(on.html, ENV);
    expect(r.splitWords).toBe(7);
    expect(r.words).toEqual(WORDS21);
    const again = await build({ words: r.words, splitWords: true });
    expect(wordsBy(again.lesson)).toEqual(wordsBy(on.lesson));
    expect(again.html).toBe(on.html);
    // Words chosen for what suits each activity come back in the order the builder was given them (builder.splitOrder),
    // and with the same number for each activity the file is made again the same.
    const words = ['cat', 'dog', 'sun', 'map', 'hat', 'pig', 'bed', 'cup', 'fan', 'ship', 'frog', 'stop', 'milk', 'fish', 'clap'];
    const acts = builder.SUPPORTED_ACTIVITIES.filter((id) => ['isolation', 'counting', 'rhyming'].includes(id));
    const picky = await build({ words, activities: acts, splitWords: { perActivity: 5 }, order: 'mixed' });
    const back = reopen.read(picky.html, ENV);
    expect(back.words).toEqual(words);
    expect((await build({ words: back.words, activities: acts, splitWords: { perActivity: back.splitWords }, order: 'mixed' })).html).toBe(picky.html);
    // A file with shared words says 0, and keeps its usual word order.
    expect(reopen.read((await build()).html, ENV).splitWords).toBe(0);
  }, 120000);
});

describe('the maker: the switch', () => {
  const opened = [];
  const words = (page) => Object.values(wordsBy(lessonOf(page.built())));

  it('is off at first, sits beside "Mix the activities", and with Check suggests itself', async () => {
    const page = await openMaker({ firstVisit: true });
    opened.push(page);
    expect(page.$('f-split-words').checked).toBe(false);
    expect(page.$('f-split-words').closest('#mix-field')).not.toBeNull();
    expect(page.seen('split-check-hint')).toBe(false);
    page.choose('help-mode', 'check');
    expect(page.seen('split-check-hint')).toBe(true);
    page.$('f-split-words').click();
    expect(page.seen('split-check-hint')).toBe(false);
    page.dom.window.close();
  }, 60000);

  it('makes a file whose activities each have their own words, as many questions as before, and reopens it the same', async () => {
    const one = await openMaker();
    one.$('next-1').click();
    one.$('next-2').click();
    await one.ready();
    const shared = words(one);
    expect(new Set(shared.flat()).size).toBe(shared[0].length);
    const perActivity = shared[0].length;

    const two = await openMaker();
    two.$('f-split-words').click();
    expect(two.$('f-split-words').checked).toBe(true);
    two.$('next-1').click();
    expect(two.$('count-hint').textContent).toContain('for each activity');
    expect(two.$('pick-sub').textContent).toContain('Each activity gets its own ' + perActivity + ' words.');
    two.$('next-2').click();
    await two.ready();
    const first = two.built();
    const split = words(two);
    expect(split.map((list) => list.length)).toEqual(shared.map((list) => list.length));
    expect(new Set(split.flat()).size).toBe(split.flat().length);
    // Step 3 names each activity's words, and nothing is "left out" for the words another activity has.
    const lines = [...two.$('sum-activities').querySelectorAll('li')].map((li) => li.textContent);
    split.forEach((list, i) => { expect(lines[i]).toContain(': ' + list.join(', ') + '.'); });
    expect(two.$('sum-out').textContent).not.toMatch(/Every word is in every activity|already has its own words|one right answer/);
    expect(JSON.parse(/<script type="application\/json" id="packet-manifest">(.*?)<\/script>/.exec(first)[1]).builder.splitWords).toBe(perActivity);

    // Words typed with the switch on are shared out, and the page says so (the switch's hint says it too).
    expect(two.$('split-words-line').textContent).toContain('Words you type or choose are shared out, so the file is shorter.');
    two.$('back-3').click();
    two.$('back-2').click();
    two.choose('mode', 'own');
    two.set('f-own', 'cat dog sun map hat pig');
    await two.until(() => /each word is used once/.test(two.$('own-line').textContent), 'the note under the typed words');
    expect(two.$('own-line').textContent).toContain('Different words in each activity: each word is used once, so the file has about 6 questions.');
    // Kept between visits in teacher draft storage, and read back from the file (a page that starts with the switch off).
    expect(JSON.parse(two.dom.window.localStorage.getItem('alloflow-packets-teacher-draft/1/make')).lesson.options.splitWords).toBe(true);
    const three = await openMaker();
    expect(three.$('f-split-words').checked).toBe(false);
    await three.open('split.html', first);
    expect([...three.$('reopen-list').children].map((li) => li.textContent)).toContain('Different words in each activity.');
    expect(three.$('f-split-words').checked).toBe(true);
    three.$('next-1').click();
    three.$('next-2').click();
    await three.ready();
    expect(three.built()).toBe(first);
    [one, two, three].forEach((p) => p.dom.window.close());
  }, 180000);
});
