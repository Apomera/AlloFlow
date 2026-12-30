// @vitest-environment jsdom
// Wave 69 (2026-12-01): Unified 10-language bilingual support (including so, ht, sw, fa RTL),
// visual glossary & SEL task-chunk card editors, universal 1-click Add to Unit Playlist handoff,
// Sound Check Level 1 -> Syllable Claps/Blending link, and 40 verified Starter Packs.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

const SB = require('../packets_station_bilingual.js');
const HO = require('../packets_handoff.js');
const DOCX = require('../packets_docx.js');
const ZIP = require('../packets_zip.js');
const SC = require('../packet_sound_check_builder.js');
const CAT = require('../packet_cat_builder.js');
const SP = require('../packets_starter_packs.js');
require('../word_sounds_take_home_loader.js');
const TH = globalThis.AlloWordSoundsTakeHome;
const SW = require('../packet_sort_write_adapters.js');
const CH = require('../packet_choice_builder.js');
const MZ = require('../packet_maze_builder.js');
const MP = require('../packet_math_practice_builder.js');
const MN = require('../packet_manipulative_builder.js');
const ST = require('../packet_stem_lab_builder.js');
const LS = require('../packet_life_skills_builder.js');
const AAC = require('../packet_aac_builder.js');
const SEL = require('../packet_sel_builder.js');
const PL = require('../packet_playlist_builder.js');
const SR = require('../packet_symbol_runner_builder.js');
const VERIFY = require('../packets_verify_core.js');
const wsTool = require('../dev-tools/make_word_sounds_packet.cjs');
const symTool = require('../dev-tools/build_word_sounds_symbols.cjs');

const ALL_10 = ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa'];
const PACK_DEPS = {
  loader: TH,
  stationBilingual: SB,
  mathPractice: MP,
  sortWrite: SW,
  choice: CH,
  maze: MZ,
  manipulatives: MN,
  stemLab: ST,
  lifeSkills: LS,
  aac: AAC,
  sel: SEL,
  playlist: PL,
};

function loadScriptsIntoDom(htmlFile, seedStorage = {}) {
  const html = read(htmlFile);
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/' + htmlFile,
  });
  const w = dom.window;
  w.URL.createObjectURL = () => 'blob:w69-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  Object.keys(seedStorage).forEach((k) => {
    const v = typeof seedStorage[k] === 'string' ? seedStorage[k] : JSON.stringify(seedStorage[k]);
    w.localStorage.setItem(k, v);
  });
  for (const src of headScripts) {
    if (!src || /^https?:/.test(src)) continue;
    vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return dom;
}

describe('Wave 69 — 10-Language Bilingual Parity (including Somali, Haitian Creole, Swahili, and Farsi/Dari RTL)', () => {
  it('exposes all 10 languages across HTML selectors, Sound Skills Check, and Word Reading CAT with RTL for ar and fa', () => {
    const selectors = [
      ['packets-packs.html', 'f-packs-lang'],
      ['packets-results.html', 'f-report-lang'],
      ['packets-sound-check.html', 'sc-lang'],
      ['packets-cat.html', 'cat-lang'],
      ['packets-aac.html', 'f-board-lang'],
    ];
    for (const [file, id] of selectors) {
      const dom = new JSDOM(read(file));
      const sel = dom.window.document.getElementById(id);
      expect(sel, `${file} #${id}`).toBeTruthy();
      const vals = [...sel.options].map((o) => o.value);
      for (const code of ALL_10) {
        expect(vals, `${file} #${id} should include ${code}`).toContain(code);
      }
      dom.window.close();
    }

    // 2026-12-28 (Wave 4): expanded to all 22 non-English home languages + 4 RTL (ar, fa, ps, ur).
    const ALL_22 = [...ALL_10, 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
    expect(SC.HOME_LANGUAGES.map((l) => l.code)).toEqual(ALL_22);
    expect(CAT.HOME_LANGUAGES.map((l) => l.code)).toEqual(ALL_22);
    expect(SC.HOME_LANGUAGES.filter((l) => l.dir === 'rtl').map((l) => l.code)).toEqual(['ar', 'fa', 'ps', 'ur']);
    expect(CAT.HOME_LANGUAGES.filter((l) => l.dir === 'rtl').map((l) => l.code)).toEqual(['ar', 'fa', 'ps', 'ur']);

    const scOffline = SC.buildOfflineHtml({ form: 'A', homeLang: 'fa', loader: TH });
    expect(scOffline.html).toContain('فارسی / دری');
    expect(scOffline.html).toContain('rtl');
  });

  it('builds Word .docx bilingual boxes & Family Conference Summaries in so, ht, sw, and fa (RTL bidi)', () => {
    for (const code of ['so', 'ht', 'sw', 'fa']) {
      const frayer = DOCX.buildVocabFrayerDocx({
        title: 'Water Cycle',
        words: [{ word: 'evaporation', meaning: 'Liquid turning to vapor.' }],
        bilingualLang: code,
      }, { zip: ZIP });
      const frayerXml = new TextDecoder().decode(ZIP.readZip(frayer.bytes).find((e) => e.name === 'word/document.xml').bytes);
      if (code === 'fa') {
        expect(frayerXml).toContain('<w:bidi/>');
        expect(frayerXml).toContain('Directions (Farsi / Dari)');
      } else {
        expect(frayerXml).toMatch(/Tilmaamaha|Enstriksyon|Maelekezo/);
      }

      const conf = DOCX.buildProgressReportDocx({
        title: 'Student Progress Summary',
        singleLearner: 'BlueFox4',
        familyLang: code,
        rows: [{ learner: 'BlueFox4', title: 'Word Sounds', domain: 'Phonics', pct: 85, given: 10, correct: 8, date: '2026-12-01' }],
      }, { zip: ZIP, familyLang: code });
      const confXml = new TextDecoder().decode(ZIP.readZip(conf.bytes).find((e) => e.name === 'word/document.xml').bytes);
      if (code === 'fa') {
        expect(confXml).toContain('<w:bidi/>');
        expect(confXml).toContain('خلاصه برای خانواده');
      } else {
        expect(confXml).toMatch(/Koobidda qoyska|Rezime pou fanmi an|Muhtasari kwa familia/);
      }
    }
  });

  it('propagates fa (RTL) through shared UDL defaults into packets-print-cards and preserves all 10 languages in builders', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-make.html',
    });
    dom.window.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({
      fontFamily: 'lexend',
      pageSize: 'a4',
      form: 'B',
      bilingualLang: 'fa',
    }));
    dom.window.eval(read('packets_station_bilingual.js'));
    dom.window.eval(read('packets-print-cards.js'));
    const cards = dom.window.AlloPacketPrintCards;
    const sampleLesson = {
      title: 'CVC Practice',
      blocks: [{ activity: 'blending', items: [{ word: 'cat', sounds: ['k', 'ae', 't'] }] }],
    };
    const model = cards.normalizeWorksheetModel(sampleLesson, { pictures: false });
    expect(model.bilingualLang).toBe('fa');
    const html = cards.buildWordSoundsWorksheetHtml(sampleLesson, { pictures: false });
    expect(html).toContain('data-bilingual-lang="fa"');
    expect(html).toContain('dir="rtl"');
    dom.window.close();

    // Builders preserve all 10 languages (including so, ht, sw, fa) without truncating to 6
    const lsBuilt = LS.buildLifeSkillsPacket({
      loader: TH,
      stationBilingual: SB,
      starterId: 'ls_community_signs',
      homeLanguages: ALL_10,
      bilingualGlossary: { Exit: { so: 'Bixid', ht: 'Sòti', sw: 'Kutoka', fa: 'خروج' } },
    });
    const lsParts = VERIFY.readParts(lsBuilt.html);
    expect(lsParts.lesson.bilingual.codes).toEqual(ALL_10);
    expect(lsParts.lesson.bilingual.glossary.Exit).toMatchObject({ so: 'Bixid', ht: 'Sòti', sw: 'Kutoka', fa: 'خروج' });

    const srBuilt = SR.buildSymbolRunnerPacket({
      loader: TH,
      stationBilingual: SB,
      mode: 'confusable_letters',
      homeLanguages: ['so', 'ht', 'sw', 'fa'],
    });
    const srParts = VERIFY.readParts(srBuilt.html);
    expect(srParts.manifest.symbolRunner.homeLanguages).toEqual(['so', 'ht', 'sw', 'fa']);
  });
});

describe('Wave 69 — Visual Glossary & SEL Task-Chunk Card Editors', () => {
  it('supports optional 0-row glossaries, card add/edit/remove, and lossless multi-language sync via mountGlossaryEditor', () => {
    const dom = new JSDOM('<!doctype html><html><body><div><textarea id="f-glossary"></textarea></div></body></html>');
    const doc = dom.window.document;
    const ta = doc.getElementById('f-glossary');
    const ed = HO.mountGlossaryEditor(ta);
    expect(ed).toBeTruthy();
    expect(doc.querySelector('[data-pipe-editor-for="f-glossary"]')).toBeTruthy();
    expect(doc.querySelectorAll('.pipe-card').length).toBe(0);
    expect(doc.querySelector('.pipe-editor-count').textContent).toBe('No glossary terms yet (optional)');

    // Add a term card, then edit and preserve 4+ languages losslessly
    doc.querySelector('[data-pipe-add="f-glossary"]').click();
    expect(doc.querySelectorAll('.pipe-card').length).toBe(1);
    expect(ta.value).toBe('word | es:palabra');

    // Remove down to 0 (enabled because minRows: 0)
    const rmBtn = doc.querySelector('.pipe-card-actions button[aria-label^="Remove"]');
    expect(rmBtn.disabled).toBe(false);
    rmBtn.click();
    expect(doc.querySelectorAll('.pipe-card').length).toBe(0);
    expect(ta.value).toBe('');

    // Programmatic multi-language line preserves 4th+ language in extra cell
    ta.value = 'Solid | es:Sólido | ar:صلب | fa:جامد | so:Adke';
    ta.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    expect(doc.querySelectorAll('.pipe-card').length).toBe(1);
    const inputs = [...doc.querySelectorAll('.pipe-card input')];
    expect(inputs.length).toBe(4);
    expect(inputs[3].value).toBe('fa:جامد | so:Adke');
    dom.window.close();
  });

  it('mounts visual glossary editors on Choice & SEL makers and visual task-chunk editor (#f-ck-steps) on SEL', () => {
    const selDom = loadScriptsIntoDom('packets-sel.html');
    const selDoc = selDom.window.document;
    selDoc.getElementById('next-1').click();
    expect(selDoc.querySelector('[data-pipe-editor-for="f-glossary"]')).toBeTruthy();
    expect(selDoc.querySelector('[data-pipe-editor-for="f-ck-steps"]')).toBeTruthy();
    selDom.window.close();

    const chDom = loadScriptsIntoDom('packets-choice.html');
    const chDoc = chDom.window.document;
    chDoc.getElementById('next-1').click();
    expect(chDoc.querySelector('[data-pipe-editor-for="f-glossary"]')).toBeTruthy();
    chDom.window.close();
  });
});

describe('Wave 69 — Universal 1-Click Add to Unit Playlist Handoff', () => {
  it('mounts Add to Unit Playlist on Step 3 and produces a packet accepted by Unit Playlist importPacketAsStage', async () => {
    const chDom = loadScriptsIntoDom('packets-choice.html');
    const w = chDom.window;
    const d = w.document;

    let staged = null;
    w.AlloPacketHandoff.sendToPlaylist = async (file) => {
      staged = file;
      return true;
    };

    d.getElementById('next-1').click();
    d.getElementById('next-2').click();
    const plBtn = d.querySelector('#step-3 .actions-file [data-add-to-playlist]');
    expect(plBtn, 'Choice Step 3 should mount Add to Unit Playlist button').toBeTruthy();
    expect(plBtn.hidden).toBe(false);

    plBtn.click();
    expect(staged).toBeTruthy();
    expect(staged.name).toMatch(/\.html$/);
    expect(typeof staged.bytes).toBe('string');

    const imported = PL.importPacketAsStage(new TextEncoder().encode(staged.bytes), { verifyCore: VERIFY });
    expect(imported.ok).toBe(true);
    expect(imported.stage && imported.stage.importedPacket).toBe(true);
    chDom.window.close();
  });
});

describe('Wave 69 — 40 Verified Starter Packs & Sound Check Level 1 Syllable Handoff', () => {
  it('routes Sound Check Level 1 directly to Syllable Claps (syllable_counting) and Syllable Blending (syllable_blending)', () => {
    const lvl1 = SC.LEVELS.find((l) => l.level === 1);
    expect(lvl1.activities).toEqual(['syllable_counting', 'syllable_blending']);
    expect(lvl1.activityNames).toEqual(['Syllable Claps', 'Syllable Blending']);
  });

  it('ships verified Starter Packs including 14-language Family Kit, 3 new direct-download packs, and 3 Wave 68 Word Sounds packs', async () => {
    // Expanded to 64 packs; stays >= 60.
    expect(SP.PACKS.length).toBeGreaterThanOrEqual(60);

    // 14-language Family Kit + 3 new direct-download packs verify closed
    for (const id of [
      'oer_multilingual_family_kit',
      'oer_science_water_cycle_g35',
      'oer_stem_simple_machines_g35',
      'oer_life_skills_community_signs_g612',
    ]) {
      const pack = SP.packById(id);
      expect(pack, `pack ${id}`).toBeTruthy();
      expect(pack.directDownload).toBe(true);
      const built = SP.buildPackFile(pack, PACK_DEPS);
      const report = VERIFY.verifyPacket(built.html);
      expect(report.result, `${id} verifyPacket`).toBe('closed');
      expect(report.counts.notExpected, `${id} notExpected`).toBe(0);
      expect(report.counts.look, `${id} look`).toBe(0);
      if (id === 'oer_multilingual_family_kit') {
        const parts = VERIFY.readParts(built.html);
        expect(parts.lesson.bilingual.codes).toEqual([...ALL_10, 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl']);
      }
    }

    // 3 new Word Sounds starter packs build 10/10 items cleanly with zero left-out words
    const { dictionary, core, loader, wordlist, builder } = wsTool.loadParts();
    const symbols = symTool.loadSymbols();
    const banks = wsTool.loadBanks({ shards: false });
    const fakeWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(String(uri || '').slice(-32))]).toString('base64');

    for (const [id, expectedAct, needPics] of [
      ['oer_word_sounds_syllable_claps_k2', 'syllable_counting', false],
      ['oer_word_sounds_compound_blend_k2', 'syllable_blending', false],
      ['oer_word_sounds_read_match_cvc_k2', 'decoding', true],
    ]) {
      const pack = SP.packById(id);
      expect(pack, `Word Sounds pack ${id}`).toBeTruthy();
      expect(pack.draft.activities).toEqual([expectedAct]);
      expect(pack.draft.words).toHaveLength(10);
      const res = await builder.buildPacket({
        words: pack.draft.words,
        activities: pack.draft.activities,
        banks,
        dictionary,
        core,
        loader,
        wordlist,
        symbols: needPics ? symbols : undefined,
        pictures: needPics,
        toWav: fakeWav,
      });
      expect(res.lesson.blocks[0].activity).toBe(expectedAct);
      expect(res.lesson.blocks[0].items).toHaveLength(10);
    }
  });
});
