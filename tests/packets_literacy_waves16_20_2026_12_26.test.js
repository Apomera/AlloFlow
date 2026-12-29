import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const FamilyNote = require(path.join(ROOT, 'packets_family_note.js'));
const K5Bundle = require(path.join(ROOT, 'packets_k5_bundle.js'));
const CognateBridge = require(path.join(ROOT, 'packets_cognate_bridge.js'));
const HeartWords = require(path.join(ROOT, 'packets_heart_words_en.js'));
const SoundWallCard = require(path.join(ROOT, 'packets_sound_wall_card.js'));
const LessonBlock = require(path.join(ROOT, 'packets_lesson_block.js'));
const StationBilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));
const { webcrypto } = require('node:crypto');
function loadTakeHomeLoader() {
  const src = read('word_sounds_take_home_loader.js');
  const g = { crypto: webcrypto, AlloPacketStationBilingual: StationBilingual };
  g.window = g;
  new Function('window', src).call(g, g);
  return g.AlloWordSoundsTakeHome;
}
const Loader = loadTakeHomeLoader();
const Zip = require(path.join(ROOT, 'packets_zip.js'));
const CompBank = require(path.join(ROOT, 'packets_comp_passages.js'));
const CompBuilder = require(path.join(ROOT, 'packet_comprehension_builder.js'));
const MorphBank = require(path.join(ROOT, 'packets_morphology_bank.js'));
const MorphBuilder = require(path.join(ROOT, 'packet_morphology_builder.js'));
const ReadAlong = require(path.join(ROOT, 'packet_read_along_builder.js'));

describe('Literacy Enhancements Waves 16-20 (2026-12-26)', () => {
  it('Wave 16a: packets_family_note.js provides 7 skill-tailored multilingual literacy home tips and zero-script 2-up slips', () => {
    const skills = ['heart_words', 'sound_box_dictation', 'word_chain', 'phrase_fluency', 'deep_vocab', 'cognate_bridge', 'comprehension_talk'];
    const langs = ['en', 'es', 'fr', 'pt', 'ar', 'zh', 'vi'];
    for (const sk of skills) {
      for (const lg of langs) {
        const tip = FamilyNote.getLiteracyHomeTip(sk, lg);
        expect(tip.length, `${sk}/${lg}`).toBeGreaterThan(20);
      }
    }
    const htmlEs = FamilyNote.buildFamilyPracticeNoteHtml({
      title: 'Solar Energy Systems',
      studioLabel: 'AlloFlow K-5 Literacy Unit',
      homeLang: 'es',
      literacySkill: 'comprehension_talk',
      items: [{ primary: 'energy', secondary: 'power used to do work' }]
    });
    expect(htmlEs).toContain("script-src 'none'");
    expect(htmlEs).toContain("connect-src 'none'");
    expect(htmlEs).toContain('idea principal');
    expect(htmlEs).toContain('retell the main idea');
    expect((htmlEs.match(/class="slip"/g) || []).length).toBe(2);
    expect(htmlEs).not.toContain('<script');
  });

  it('Wave 16b: K-5 Literacy Unit Bundle includes Cognate Detective and Family Reading Conversation Slip when provided', () => {
    const customText = 'Students analyze natural energy, observe important information in the laboratory, and organize evidence about plant biology and temperature changes across different regions.';
    const bundle = K5Bundle.buildK5UnitBundleZip({
      zipApi: Zip,
      loader: Loader,
      compBuilder: CompBuilder,
      compBank: CompBank,
      morphBank: MorphBank,
      morphBuilder: MorphBuilder,
      heartWords: HeartWords,
      readAlongBuilder: ReadAlong,
      cognateBridge: CognateBridge,
      familyNote: FamilyNote,
      stationBilingual: StationBilingual,
      title: 'Natural Energy & Plant Biology',
      text: customText,
      homeLanguages: ['es'],
    });
    expect(bundle.files).toContain('05-Bilingual-Cognate-Detective.html');
    expect(bundle.files).toContain('06-Family-Reading-Conversation-Slip.html');
    expect(bundle.files).toContain('TEACHER-ONLY-Guide-and-Answer-Key.txt');
    expect(bundle.summary.cognateBridge).toMatch(/academic cognate & false-friend checks \(ES\)/);
    expect(bundle.summary.familySlip).toMatch(/2-up zero-script printable family slip \(ES/);

    const compJs = read('packets-comprehension.js');
    expect(compJs).toContain("loadScriptOnce('packets_cognate_bridge.js')");
    expect(compJs).toContain("loadScriptOnce('packets_family_note.js')");
  });

  it('Wave 17: Maze Reading exposes 1-click Phrase-Cued Read-Along bridge', () => {
    const mazeHtml = read('packets-maze.html');
    const mazeJs = read('packets-maze.js');
    expect(mazeHtml).toContain('id="btn-maze-read-along"');
    expect(mazeJs).toContain("btn-maze-read-along");
    expect(mazeJs).toContain("'packet_read_along_builder.js'");
    expect(mazeJs).toContain('phraseCues: true');
    expect(mazeJs).toContain('fluencyPath: true');
  });

  it('Wave 18: Guided Reading Pathway exposes 1-click Offline Decodable Mini-Book Packet download', () => {
    const pwJs = read('packets-pathway.js');
    expect(pwJs).toContain("dlBkBtn.id = 'pw-download-minibook'");
    expect(pwJs).toContain("'packets_heart_words_en.js'");
    expect(pwJs).toContain("'packet_read_along_builder.js'");
    expect(pwJs).toContain("'packets_decodable_studio.js'");
    expect(pwJs).toContain('buildDecodableMiniBookPacket');
    expect(pwJs).toContain("if ($('pw-download-minibook')) $('pw-download-minibook').hidden = state.zenMode;");
  });

  it('Wave 19: Lesson Block Runner includes 3 new structured literacy presets and valid studio keys', () => {
    expect(LessonBlock.STUDIO_CATALOG.comprehension).toBeTruthy();
    expect(LessonBlock.STUDIO_CATALOG.writing_studio).toBeTruthy();
    const ids = LessonBlock.PRESETS.map((p) => p.id);
    expect(ids).toContain('sor_orthographic_20');
    expect(ids).toContain('elem_bridge_20');
    expect(ids).toContain('multilingual_literacy_20');
    for (const id of ['sor_orthographic_20', 'elem_bridge_20', 'multilingual_literacy_20']) {
      const preset = LessonBlock.PRESETS.find((p) => p.id === id);
      const totalMins = preset.steps.reduce((acc, s) => acc + s.minutes, 0);
      expect(totalMins).toBe(20);
      expect(LessonBlock.findUnknownStudioKeys(preset.steps)).toEqual([]);
    }
  });

  it('Wave 20: Printable Sound-Wall & Heart-Word Desk Reference Card builds strict zero-script 2-up strips with explicit heart markers', () => {
    const res = SoundWallCard.buildSoundWallDeskCardHtml({
      tier: 'k',
      heartWords: HeartWords,
      heartWordCount: 24,
    });
    expect(res.groupCount).toBe(5);
    expect(res.heartWordCount).toBe(24);
    expect(res.copies).toBe(2);
    expect(res.html).toContain("script-src 'none'");
    expect(res.html).toContain("connect-src 'none'");
    expect(res.html).not.toContain('<script');
    expect(res.html).toContain('Short Vowels');
    expect(res.html).toContain('Consonant Digraphs');
    expect(res.html).toContain('R-Controlled Vowels');
    expect(res.html).toContain('class="hw-heart"');
    expect(res.html).toContain('&#9829;');
    expect((res.html.match(/class="desk-card"/g) || []).length).toBe(2);

    const makeHtml = read('packets-make.html');
    const makeJs = read('packets-make.js');
    expect(makeHtml).toContain('id="btn-sor-sound-wall"');
    expect((makeHtml.match(/id="btn-sor-sound-wall"/g) || []).length).toBe(1);
    expect(makeJs).toContain("loadSorScript('packets_sound_wall_card.js')");
    expect(makeJs).toContain('buildSoundWallDeskCardHtml');
  });
});
