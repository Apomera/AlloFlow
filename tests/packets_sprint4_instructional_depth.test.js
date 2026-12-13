import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { loader, core, dictionary: phonemes, wordlist, builder: packetBuilder } = tool.loadParts();
const RA = require('../packet_read_along_builder.js');
const verify = require('../packets_verify_core.js');
const kit = require('../packets_class.js');
const settings = require('../packets_class_settings.js');
const pronunciations = require('../word_sounds_pronunciations.js');

const read = (file) => readFileSync(file, 'utf8');

describe('Sprint 4 (Spec 06): Read-Along fluency path, preview words + gloss, gist frame & Talk-about-it', () => {
  it('embeds teacher preview words with home-language gloss, gist frame, and 3-step fluency routine in Practice mode, and round-trips via readBack()', async () => {
    const made = RA.lessonFromReadAlong({
      loader,
      title: 'Fox at Dusk',
      text: 'The red fox ran into the tall grass.\n\nIt watched the stars come out at dusk.',
      lang: 'en',
      previewWords: 'dusk | the quiet time right after sunset\nhabitat | the natural home of an animal',
      bilingualGlossary: { dusk: { es: 'anochecer', ar: 'الغسق' } },
      gistFrame: true,
      fluencyPath: true
    });
    expect(made.fluencyPath).toBe(true);
    expect(made.gistPrompt).toBe('This part is mostly about...');
    expect(made.previewWords).toHaveLength(2);
    expect(made.previewWords[0].bg).toContain('ES: anochecer');

    const built = RA.buildReadAlongPacket({ made, loader });
    expect(built.manifest.readAlong.fluencyPath).toBe(true);
    expect(built.manifest.readAlong.gistFrame).toBe(true);
    expect(built.manifest.readAlong.previewWords).toBe(2);

    const back = RA.readBack(verify.readParts(built.html));
    expect(back.ok).toBe(true);
    expect(back.fluencyPath).toBe(true);
    expect(back.gistPrompt).toBe('This part is mostly about...');
    expect(back.previewWords.map((p) => p.w)).toEqual(['dusk', 'habitat']);

    // Run real student HTML in JSDOM to verify rendered preteach, gist frame, and 3-step fluency routine
    const dom = new JSDOM(built.html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/fox.html' });
    const d = dom.window.document;
    if (d.getElementById('learner-name')) d.getElementById('learner-name').value = 'BlueFox';
    const startBtn = d.querySelector('#app button.primary');
    expect(startBtn).toBeTruthy();
    startBtn.click();
    for (let i = 0; i < 40 && !d.querySelector('[data-ra-preteach="1"]'); i++) {
      await new Promise((r) => setTimeout(r, 10));
    }
    const pre = d.querySelector('[data-ra-preteach="1"]');
    expect(pre).toBeTruthy();
    expect(pre.hasAttribute('open')).toBe(true);
    expect(pre.textContent).toContain('dusk');
    expect(pre.textContent).toContain('ES: anochecer');
    const gist = d.querySelector('[data-read-along-gist="1"]');
    expect(gist).toBeTruthy();
    expect(gist.textContent).toContain('This part is mostly about...');
    const fl = d.querySelector('[data-read-along-fluency="1"]');
    expect(fl).toBeTruthy();
    expect(fl.querySelectorAll('input[data-fluency-step]').length).toBe(3);
    expect(fl.textContent).toContain('Read aloud on your own to a partner or teacher');
    expect(fl.textContent).toContain('No microphone score');
    dom.window.close();
  });

  it('omits preview words, gist frame, and fluency routine in Check mode', () => {
    const made = RA.lessonFromReadAlong({
      loader,
      title: 'Check Passage',
      text: 'The river flows south.',
      lang: 'en',
      helpPlan: { mode: 'check' },
      previewWords: 'flows | moves smoothly',
      gistFrame: true,
      fluencyPath: true
    });
    expect(made.fluencyPath).toBe(false);
    expect(made.gistPrompt).toBe('');
    expect(made.previewWords).toEqual([]);
  });

  it('surfaces preview words, gist frame, 3-step fluency controls and Talk-about-it button on packets-read-along.html with strict CSP', () => {
    const html = read('packets-read-along.html');
    const doc = new JSDOM(html).window.document;
    expect(doc.getElementById('f-preview-words')).toBeTruthy();
    expect(doc.getElementById('f-gist-frame')).toBeTruthy();
    expect(doc.getElementById('f-fluency-path')?.checked).toBe(true);
    expect(doc.getElementById('download-talk-sheet')).toBeTruthy();
    expect(doc.querySelectorAll('style, [style]').length).toBe(0);
    const raJs = read('packets-read-along.js');
    expect(raJs).toContain('08-Talk-About-It-and-Listener-Tally.html');
    expect(raJs).toContain('buildTalkAboutItHtml');
  });
});

describe('Sprint 4 (Spec 07): Vocabulary 4-day week generator & Playlist handoff', () => {
  it('exposes 5-8 word weekly guidance, 4-day week ZIP button, earlier-week review input, and Playlist button on packets-vocab.html without adding scripts or inline styles', () => {
    const html = read('packets-vocab.html');
    const doc = new JSDOM(html).window.document;
    expect(doc.getElementById('words-hint')?.textContent).toContain('Five to eight words');
    expect(doc.getElementById('download-week-zip')).toBeTruthy();
    expect(doc.getElementById('week-prior-fold')).toBeTruthy();
    expect(doc.getElementById('f-prior-words')).toBeTruthy();
    expect(doc.getElementById('send-to-playlist')).toBeTruthy();
    expect(doc.querySelectorAll('style, [style]').length).toBe(0);

    const js = read('packets-vocab.js');
    expect(js).toContain('00-Teacher-Week-Guide.html');
    expect(js).toContain('01-Day1-Meet-the-Words.html');
    expect(js).toContain('02-Day2-Words-in-Sentences.html');
    expect(js).toContain('03-Day3-Say-It-and-Write-It-Half-Page.html');
    expect(js).toContain('04-Day4-Mixed-Review.html');
    expect(js).toContain('05-Day5-Optional-Informal-Check.html');
    expect(js).toContain('sendToPlaylist');
  });
});

describe('Sprint 4 (Spec 05 Phase 2 & Spec 06 Explore): Independent Word Stage & Vocab-to-Read-Along handoff in Class', () => {
  it('validates optional wordStage cleanly without altering defaults or splitting shared variants in plan()', () => {
    expect(Object.keys(kit.wordStage)).toEqual(['', 'K early', 'K late', 'G1 early', 'G1 late', 'G2', 'G3+']);
    expect(kit.defaults.wordStage).toBeUndefined();

    const g1 = kit.roster({
      kind: kit.kind,
      version: 1,
      defaults: { focus: 'blending', difficulty: 'medium', wordStage: 'G1 early' },
      students: [
        { code: 'BlueFox', profile: {} },
        { code: 'RedPanda', profile: { wordStage: 'K early' } }
      ]
    });
    expect(g1.defaults.wordStage).toBe('G1 early');
    expect(g1.students[1].profile.wordStage).toBe('K early');

    // wordStage is orthogonal to choice-support difficulty and does not create redundant duplicate variants for shared word lists
    const variants = kit.plan(g1);
    expect(variants).toHaveLength(1);
    expect(variants[0].codes).toEqual(['BlueFox', 'RedPanda']);

    // Unknown wordStage fails closed
    expect(() => kit.profile({ wordStage: 'invalid-stage' })).toThrow();

    // Settings diff reports wordStage changes without altering Difficulty wording
    const g2 = kit.roster(g1);
    g2.defaults.wordStage = 'G2';
    const diff = settings.compare(g1, g2);
    expect(diff.defaults.some((line) => line.includes('Word stage'))).toBe(true);
  });

  it('picks verified phonics stage words cleanly and wires #fill-stage-words + Read-Along preview handoff', async () => {
    const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { runScripts: 'outside-only' });
    const w = dom.window;
    w.AlloPacketClass = kit;
    w.AlloPacketClassLevels = require('../packets_class_levels.js');
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketBuilder = packetBuilder;
    w.AlloPacketReadAlong = RA;
    w.AlloPacketVocab = require('../packet_vocab_builder.js');
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketClassRecordings = require('../packets_class_recordings.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketAudioKit = { getMp3: async () => {}, wavUriToMp3Uri: (u) => u };
    w.AlloPacketZip = require('../packets_zip.js');
    w.AlloVocabBank = {
      load: async () => {},
      ensureForWords: async () => {},
      ready: () => true,
      head: (word) => word,
      senses: (word) => word === 'fox' ? [{ id: 's1', word: 'fox', def: 'a small wild animal with a bushy tail', example: 'The fox hid in the grass.' }] : []
    };
    w.createWordSoundsCore = () => core;
    w.AlloModules = {
      WordSoundsPhonemes: phonemes,
      WordSoundsPronunciations: pronunciations,
      WordSoundsWordlist: wordlist
    };
    w.eval(read('packets_class_build.js'));

    const picked = await w.AlloPacketClassBuild.pickStageWords('K early', 6, 42);
    expect(picked.length).toBe(6);
    expect(picked.every((wd) => typeof wd === 'string' && /^[a-z]+$/.test(wd))).toBe(true);

    // Vocab words in input.words automatically become Read-Along preview words + 3-step fluency routine
    const built = await w.AlloPacketClassBuild.make(
      { focus: 'read_along', difficulty: 'medium', count: 5, language: 'en' },
      { passage: 'The red fox ran into the tall grass.', lang: 'en', words: 'fox' }
    );
    expect(built.html).toContain('This file');
    const back = RA.readBack(verify.readParts(built.html));
    expect(back.ok).toBe(true);
    expect(back.fluencyPath).toBe(true);
    expect(back.previewWords.map((pw) => pw.w)).toContain('fox');

    const clsHtml = read('packets-class.html');
    expect(clsHtml).toContain('id="fill-stage-words"');
    dom.window.close();
  });
});
