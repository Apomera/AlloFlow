// 2026-12-14: teaching lines up with the student's practice file.
//  - Add up results: "Direct sound teaching" opens Teach sounds on the sound it names (sound=, not sounds=).
//  - The practice file's warm-up takes the sounds a teacher taught (soundWarmupSounds) instead of its own pick.
//  - Teach sounds hands those sounds to the maker; the maker keeps them and says which they are.
//  - Lesson Block carries focus words into the Phonics & Sounds Studio.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const read = (p) => readFileSync(p, 'utf8');
const makeParts = require('../dev-tools/make_word_sounds_packet.cjs').loadParts();
const lessonBlock = require('../packets_lesson_block.js');

const tinyWav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const banks = () => ({
  words: { cat: tinyWav, sun: tinyWav, map: tinyWav },
  phonemes: { k: tinyWav, a: tinyWav, t: tinyWav, s: tinyWav, u: tinyWav, n: tinyWav, m: tinyWav, p: tinyWav, g: tinyWav },
  instructions: { inst_spelling_bee: tinyWav, inst_missing_letter: tinyWav, mapping: tinyWav },
  isolation: {}, teach: {}, nonwords: {},
});
const build = (extra) => makeParts.builder.buildPacket(Object.assign({
  core: makeParts.core, dictionary: makeParts.dictionary, wordlist: makeParts.wordlist, loader: makeParts.loader,
  words: ['cat', 'sun'], activities: ['spelling_bee'], title: 'Warm-up', seed: 7, soundWarmup: true, banks: banks(),
}, extra));

describe('the warm-up of a practice file uses the sounds the teacher taught', () => {
  it('takes exactly the chosen sounds, in order, each with a word of the file that has it', async () => {
    const made = await build({ soundWarmupSounds: ['s', 'g', 'k'] });
    const rows = made.lesson.soundWarmup.sounds;
    expect(rows.map((r) => r.sound)).toEqual(['s', 'g', 'k']);
    expect(rows[0].example).toBe('sun');   // the first word of the file with /s/
    expect(rows[1].example).toBe('');      // no word of this file has /g/: the sound alone
    expect(rows[2].example).toBe('cat');
    expect(rows.every((r) => r.audio)).toBe(true);
  });

  it('keeps 4 at most, and falls back to its own pick when no list (or an empty one) is given', async () => {
    const many = await build({ soundWarmupSounds: ['s', 'g', 'k', 'a', 't', 'n'] });
    expect(many.lesson.soundWarmup.sounds.map((r) => r.sound)).toEqual(['s', 'g', 'k', 'a']);
    const auto = await build({});
    const empty = await build({ soundWarmupSounds: [] });
    expect(auto.lesson.soundWarmup.sounds.map((r) => r.sound)).toEqual(['k', 'a', 't', 's']);
    expect(empty.lesson.soundWarmup.sounds.map((r) => r.sound)).toEqual(auto.lesson.soundWarmup.sounds.map((r) => r.sound));
  });

  it('never puts a warm-up in a Check, chosen sounds or not', async () => {
    const chk = await build({ soundWarmupSounds: ['s'], helpPlan: { mode: 'check', before: false, afterMiss: false, afterItem: false, ladder: 'none' } });
    expect(chk.lesson.soundWarmup).toBeUndefined();
  });
});

describe('the pages pass the chosen sounds along', () => {
  it('Add up results names the sound with the part of the link the maker reads', () => {
    const src = read('packets_results_reader.js');
    expect(src).toContain("'packets-make.html#teach=1&sound=' + encodeURIComponent(r.sound)");
    expect(src).not.toContain('teach=1&sounds=');
    // The maker reads sound= and ignores any part it does not know.
    expect(read('packets-make.js')).toMatch(/key === 'sound' \|\| key === 'help'/);
  });

  it('Teach sounds offers the taught sounds to the maker: Ask again first, then practiced, else the one on screen', () => {
    const src = read('packets_sound_teach_studio.js');
    const body = src.slice(indexOfOrThrow(src, 'function taughtSoundsForWarmup()'), indexOfOrThrow(src, 'function practicedSoundCount()'));
    const ui = { missedSounds: {}, practicedSounds: {}, target: 'sh' };
    const taught = new Function('ui', 'cleanLabel', body + '\nreturn taughtSoundsForWarmup;')(ui, (raw) => String(raw == null ? '' : raw).trim().replace(/^\/+|\/+$/g, '').trim().toLowerCase());
    expect(taught()).toEqual(['sh']);
    ui.practicedSounds = { k: true, a: true, g: true };
    ui.missedSounds = { g: '/g/' };
    expect(taught()).toEqual(['g', 'k', 'a']);
    ui.practicedSounds = { k: true, a: true, g: true, t: true, m: true };
    expect(taught()).toHaveLength(4);
    expect(src).toContain("useSoundsBtn.id = 'sts-use-sounds'");
    expect(src).toContain("typeof ui.sourceState.onUseSounds === 'function'");
  });

  it('the maker keeps the chosen sounds, sends them to the builder, and offers the way back', () => {
    const js = read('packets-make.js');
    expect(js).toContain('options.soundWarmupSounds = cleanWarmupSounds(state.warmupSounds)');
    expect(js).toContain('payload.warmupSounds = cleanWarmupSounds(state.warmupSounds)');
    expect(js).toContain('fresh.warmupSounds = cleanWarmupSounds(saved.warmupSounds)');
    expect(js.split("onUseSounds: state.helpMode === 'check' ? null : useTaughtSounds,").length - 1).toBe(2);
    const body = js.slice(indexOfOrThrow(js, 'function cleanWarmupSounds(list) {'), indexOfOrThrow(js, '// Teach sounds hands over the sounds taught there'));
    const clean = new Function(body + '\nreturn cleanWarmupSounds;')();
    expect(clean(['/k/', 'k', ' sh ', '<b>', 'oo_short', 'a', 'e'])).toEqual(['k', 'sh', 'oo_short', 'a']);
    expect(clean(null)).toEqual([]);
    const html = read('packets-make.html');
    expect(html).toContain('id="sound-warmup-chosen" hidden');
    expect(html).toContain('id="sound-warmup-clear"');
  });

  it('Lesson Block carries focus words into Phonics as the words to teach, and leaves the link alone without them', () => {
    expect(lessonBlock.resolveStudioHref('phonics', ['BlueFox'], ['cat', 'map']).href).toBe('packets-make.html#teach=1&rehearse=cat%2Cmap');
    expect(lessonBlock.resolveStudioHref('phonics', ['BlueFox'], []).href).toBe('packets-make.html#teach=1');
    expect(lessonBlock.resolveStudioHref('spelling', [], ['cat', 'map']).href).toBe('packets-spelling-teach.html#words=cat%2Cmap');
    expect(read('packets-lesson-block.html')).toContain('carry into Phonics, Spelling &amp; Vocabulary studios');
  });
});
