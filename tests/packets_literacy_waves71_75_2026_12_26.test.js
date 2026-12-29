import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';

const ROOT = process.cwd();
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

function loadTakeHomeLoader(stationBilingual) {
  const src = read('word_sounds_take_home_loader.js');
  const g = { crypto: webcrypto };
  if (stationBilingual) g.AlloPacketStationBilingual = stationBilingual;
  g.window = g;
  new Function('window', src).call(g, g);
  return g.AlloWordSoundsTakeHome;
}

const K5Bundle = require(path.join(ROOT, 'packets_k5_bundle.js'));
const ZipApi = require(path.join(ROOT, 'packets_zip.js'));
const CompBank = require(path.join(ROOT, 'packets_comp_passages.js'));
const CompBuilder = require(path.join(ROOT, 'packet_comprehension_builder.js'));
const MorphBank = require(path.join(ROOT, 'packets_morphology_bank.js'));
const MorphBuilder = require(path.join(ROOT, 'packet_morphology_builder.js'));
const HeartWords = require(path.join(ROOT, 'packets_heart_words_en.js'));
const ReadAlong = require(path.join(ROOT, 'packet_read_along_builder.js'));
const CognateBridge = require(path.join(ROOT, 'packets_cognate_bridge.js'));
const FamilyNote = require(path.join(ROOT, 'packets_family_note.js'));
const DeskCards = require(path.join(ROOT, 'packets_literacy_desk_cards.js'));
const StationBilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));

describe('AlloFlow Packets — Deep Literacy Enhancements Waves 71–75', () => {
  it('Wave 71: Quick Naming adds 5 Structured Literacy Quick-Fill Automaticity Sets (Heart Words, Vowel Teams, Roots & Cognates)', () => {
    const srHtml = read('packets-symbol-runner.html');
    const srJs = read('packets-symbol-runner.js');
    expect(srHtml).toContain('id="sr-literacy-presets"');
    expect(srHtml).toContain('data-sr-lit-preset="lit_heart_words_k"');
    expect(srHtml).toContain('data-sr-lit-preset="lit_heart_words_12"');
    expect(srHtml).toContain('data-sr-lit-preset="lit_vowel_teams"');
    expect(srHtml).toContain('data-sr-lit-preset="lit_greek_latin_roots"');
    expect(srHtml).toContain('data-sr-lit-preset="lit_acad_cognates"');
    expect(srJs).toContain('SR_LITERACY_PRESETS');
    expect(srJs).toContain('applyLiteracyPreset');
  });

  it('Wave 72: Morphology & Grammar Makers both expose 1-click Multilingual Family Slips', () => {
    expect(read('packets-morphology.html')).toContain('id="btn-morph-family-slip"');
    expect(read('packets-morphology.js')).toContain("loadScriptOnce('packets_family_note.js')");
    expect(read('packets-morphology.js')).toContain("literacySkill: 'deep_vocab'");
    expect(read('packets-grammar.html')).toContain('id="btn-grammar-family-slip"');
    const gramJs = read('packets-grammar.js');
    expect((gramJs.match(/if \(\$\('btn-grammar-family-slip'\)\)/g) || []).length).toBe(1);
    expect(gramJs).toContain("loadScriptOnce('packets_family_note.js')");
    expect(gramJs).toContain("literacySkill: 'comprehension_talk'");
  });

  it('Wave 73: K–5 Literacy Unit Bundle ZIP automatically includes Printable Unit Frayer Cards & 3-Up Fluency Bookmarks when deskCards supplied', () => {
    const loader = loadTakeHomeLoader(StationBilingual);
    const elemPass = CompBank.PASSAGES.find((p) => p.zone === 'elem_45');
    expect(elemPass).toBeTruthy();
    const bundle = K5Bundle.buildK5UnitBundleZip({
      zipApi: ZipApi,
      loader,
      compBuilder: CompBuilder,
      compBank: CompBank,
      morphBank: MorphBank,
      morphBuilder: MorphBuilder,
      heartWords: HeartWords,
      readAlongBuilder: ReadAlong,
      cognateBridge: CognateBridge,
      familyNote: FamilyNote,
      deskCards: DeskCards,
      stationBilingual: StationBilingual,
      passageId: elemPass.id,
      homeLanguages: ['es'],
    });
    expect(bundle.files).toContain('07-Unit-Frayer-Vocabulary-Cards.html');
    expect(bundle.files).toContain('08-Unit-Fluency-and-Prosody-Bookmarks-3up.html');
    expect(bundle.files).toContain('TEACHER-ONLY-Guide-and-Answer-Key.txt');
    expect(bundle.summary.frayerCards).toMatch(/Frayer cards/i);
    expect(bundle.summary.fluencyBookmarks).toMatch(/bookmarks/i);

    const compJs = read('packets-comprehension.js');
    expect(compJs).toContain("loadScriptOnce('packets_literacy_desk_cards.js')");
    expect(compJs).toContain('deskCards: window.AlloPacketLiteracyDeskCards');
  });

  it('Wave 74: Choice, Sort & Write (Structured Writing Studio) exposes 1-click Multilingual Family Writing Slip', () => {
    expect(read('packets-choice.html')).toContain('id="btn-writing-family-slip"');
    const chJs = read('packets-choice.js');
    expect(chJs).toContain("loadLocalScript('packets_family_note.js'");
    expect(chJs).toContain('buildFamilyPracticeNoteHtml');
  });

  it('Wave 75: Site manifest registers all Waves 71–74 lazy scripts cleanly and preserves packets-comprehension.html file-count pin', () => {
    const siteCjs = read('dev-tools/build_packets_site.cjs');
    expect(siteCjs).toContain("'packets_family_note.js'");
    expect(siteCjs).toContain("'packets_literacy_desk_cards.js'");
    expect(read('packets-comprehension.html')).toContain('id="file-count"');
  });
});
