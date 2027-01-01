import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const SHABBAT_PACK_PATH = path.join(ROOT, 'allopacks', 'cultural_traditions', 'welcoming_shabbat_hebrew_roots_grade2_4.allopack.json');
const TIKKUN_OLAM_PACK_PATH = path.join(ROOT, 'allopacks', 'cultural_traditions', 'tikkun_olam_jewish_values_hebrew_roots_grade5_7.allopack.json');
const ARABIC_PACK_PATH = path.join(ROOT, 'allopacks', 'cultural_traditions', 'arabic_roots_hospitality_knowledge_art_grade4_7.allopack.json');
const CULTURAL_DIR = path.join(ROOT, 'allopacks', 'cultural_traditions');
const COLLECTION_MANIFEST_PATH = path.join(CULTURAL_DIR, 'collection.json');

function loadGamesExports() {
  const code = fs.readFileSync(path.join(ROOT, 'games_module.js'), 'utf8');
  const win = {
    AlloModules: {},
    React: {
      memo: (c) => c,
      useState: () => [null, () => {}],
      useEffect: () => {},
      useRef: () => ({ current: null }),
      useMemo: (fn) => fn(),
      useCallback: (fn) => fn,
      useContext: () => ({ t: (k) => k }),
      createContext: () => ({}),
      createElement: () => null,
      Fragment: 'Fragment'
    },
    AlloIcons: new Proxy({}, { get: () => () => null }),
    LanguageContext: {},
    useReducedMotion: () => false
  };
  win.window = win;
  win.globalThis = win;
  vm.runInNewContext(code, win, { filename: 'games_module.js' });
  return win.AlloModules.GameTextUtils || {};
}

describe('Hebrew Shabbat AlloPack & Cultural Traditions Pool QA', () => {
  const pack = JSON.parse(fs.readFileSync(SHABBAT_PACK_PATH, 'utf8'));
  const tikkunPack = JSON.parse(fs.readFileSync(TIKKUN_OLAM_PACK_PATH, 'utf8'));
  const arabicPack = JSON.parse(fs.readFileSync(ARABIC_PACK_PATH, 'utf8'));
  const glossary = pack.history.find((r) => r.type === 'glossary');
  const tikkunGlossary = tikkunPack.history.find((r) => r.type === 'glossary');
  const arabicGlossary = arabicPack.history.find((r) => r.type === 'glossary');

  it('keeps cultural_traditions packs strictly separated from the public-school core catalog and declares NCSS C3 framing metadata', () => {
    const manifest = JSON.parse(fs.readFileSync(COLLECTION_MANIFEST_PATH, 'utf8'));
    expect(manifest.excludedFromCorePublicCatalog).toBe(true);
    expect(manifest.pool).toBe('opt-in-cultural-traditions');
    expect(Array.isArray(manifest.entries) && manifest.entries.length).toBeGreaterThanOrEqual(3);
    expect(Array.isArray(manifest.plannedTraditions) && manifest.plannedTraditions.length).toBeGreaterThanOrEqual(3);

    const diskPacks = fs.readdirSync(CULTURAL_DIR).filter((f) => f.endsWith('.allopack.json')).sort();
    const manifestPaths = manifest.entries.map((e) => e.path).sort();
    expect(manifestPaths).toEqual(diskPacks.map((f) => `allopacks/cultural_traditions/${f}`));

    // Neither pack may exist in allopacks/ root, allopacks/current/, published_allopacks.json, or catalog/index.json
    const published = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalog', 'published_allopacks.json'), 'utf8'));
    const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalog', 'index.json'), 'utf8'));
    const pubPaths = new Set([...published.map((p) => p.path), ...index.entries.map((e) => e.path)]);
    for (const file of diskPacks) {
      expect(fs.existsSync(path.join(ROOT, 'allopacks', file))).toBe(false);
      expect(fs.existsSync(path.join(ROOT, 'allopacks', 'current', file))).toBe(false);
      expect(pubPaths.has(`allopacks/cultural_traditions/${file}`)).toBe(false);
      expect(pubPaths.has(`allopacks/${file}`)).toBe(false);

      const loaded = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, file), 'utf8'));
      expect(loaded.allopack.collection).toBe('cultural-linguistic-religious-studies');
      expect(loaded.allopack.catalogPool).toBe('opt-in-cultural-traditions');
      expect(loaded.allopack.reviewStatus).toBe('draft-awaiting-cultural-broker-and-translator');
      expect(loaded.allopack.reviewGate?.status).toBe('awaiting-cultural-broker-and-translator');
      expect(loaded.allopack.reviewGate?.notice).toMatch(/cultural broker/i);
      expect(loaded.allopack.reviewGate?.notice).toMatch(/translator/i);
      expect(Array.isArray(loaded.allopack.reviewGate?.requiredReviewers) && loaded.allopack.reviewGate.requiredReviewers.length).toBeGreaterThanOrEqual(2);
      expect(Array.isArray(loaded.allopack.reviewGate?.verificationChecklist) && loaded.allopack.reviewGate.verificationChecklist.length).toBeGreaterThanOrEqual(3);
      const dirRes = loaded.history.find((r) => r.type === 'directions');
      expect(dirRes?.data?.body || '').toMatch(/Cultural Broker.*Translator/i);
      const udlRes = loaded.history.find((r) => r.type === 'udl-advice');
      expect(udlRes?.data || '').toMatch(/Cultural Broker.*Translator/i);
      // Verify quiz answer positions are not all stuck at index 0
      const quizRes = loaded.history.find((r) => r.type === 'quiz');
      const mcqs = (quizRes?.data?.questions || []).filter((q) => q.type === 'mcq');
      const correctPositions = mcqs.map((q) => (q.options || []).indexOf(q.correctAnswer));
      expect(correctPositions.every((idx) => idx >= 0), `${file} valid correctAnswer indices`).toBe(true);
      expect(new Set(correctPositions).size, `${file} balanced MCQ answer positions`).toBeGreaterThan(1);
      expect(typeof loaded.allopack.pedagogicalFraming).toBe('string');
      expect(loaded.allopack.pedagogicalFraming.length).toBeGreaterThan(0);
      expect(typeof loaded.allopack.publicSchoolGuidance).toBe('string');
      expect(loaded.allopack.publicSchoolGuidance.length).toBeGreaterThan(30);
    }
  });

  it('passes native AlloPack schema, media validation, answer integrity, and concept-sort integrity for all cultural_traditions packs', () => {
    const core = require(path.join(ROOT, 'agent_core_resource_pack_module.js'));
    const media = require(path.join(ROOT, 'agent_core_pack_media_module.js'));
    const ans = require(path.join(ROOT, 'dev-tools', 'lib', 'allopack_answer_integrity.cjs'));
    const sortGuard = require(path.join(ROOT, 'dev-tools', 'check_concept_sort_image_integrity.cjs'));

    const diskPacks = fs.readdirSync(CULTURAL_DIR).filter((f) => f.endsWith('.allopack.json')).sort();
    expect(diskPacks.length).toBeGreaterThanOrEqual(32);

    for (const label of diskPacks) {
      const targetPack = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, label), 'utf8'));
      const val = core.validatePack(targetPack, { profile: 'native' });
      expect(val.ok, `${label} native validation`).toBe(true);
      expect(val.errors, `${label} native errors`).toEqual([]);

      const mVal = media.validatePackMedia(targetPack, { profile: 'native' });
      expect(mVal.ok, `${label} media validation`).toBe(true);
      expect(mVal.errors, `${label} media errors`).toEqual([]);

      const answerIssues = ans.validateAnswers(targetPack);
      expect(Array.isArray(answerIssues) ? answerIssues : answerIssues?.errors || [], `${label} answer integrity`).toEqual([]);

      const sortRes = sortGuard.checkPackConceptSortImages(targetPack, label);
      expect(sortRes.errors, `${label} concept-sort integrity`).toEqual([]);
    }

    // Standalone opt-in preview exists and references all 14 packs, tradition filters, and Matching demo
    const previewHtml = fs.readFileSync(path.join(CULTURAL_DIR, 'preview.html'), 'utf8');
    for (const label of diskPacks) {
      expect(previewHtml).toContain(label);
    }
    expect(previewHtml).toContain('id="filter-bar"');
    expect(previewHtml).toContain('id="tab-flashcards"');
    expect(previewHtml).toContain('id="tab-matching"');
    expect(previewHtml).toContain('id="tab-wordsearch"');
    expect(previewHtml).toContain('id="tab-reading-quiz"');
    expect(previewHtml).toContain('id="btn-export-all-reviews"');
    expect(previewHtml).toContain('id="btn-import-reviews"');
    expect(previewHtml).toContain('data-review-gate-banner="1"');
    expect(previewHtml).toContain('Awaiting Cultural Broker');

    // Verify all 5 new global cultural packs carry authentic script & morphological metadata
    const dharmic = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'dharmic_ahimsa_seva_diwali_sanskrit_roots_grade3_6.allopack.json'), 'utf8'));
    const dharmicGlossary = dharmic.history.find((r) => r.type === 'glossary').data;
    expect(dharmicGlossary.every((g) => /[\u0900-\u097F]/.test(g.translations?.Hindi?.term || ''))).toBe(true);

    const eastAsian = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'east_asian_lunar_new_year_radicals_grade2_5.allopack.json'), 'utf8'));
    const eaGlossary = eastAsian.history.find((r) => r.type === 'glossary').data;
    expect(eaGlossary.every((g) => /[\u4E00-\u9FFF]/.test(g.translations?.['Chinese (Simplified)']?.term || ''))).toBe(true);

    const greek = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'classical_greek_roots_ethics_music_grade5_8.allopack.json'), 'utf8'));
    const grGlossary = greek.history.find((r) => r.type === 'glossary').data;
    expect(grGlossary.every((g) => /[\u0370-\u03FF]/.test(g.translations?.Greek?.term || ''))).toBe(true);

    const swahili = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'swahili_ubuntu_ujamaa_community_grade3_6.allopack.json'), 'utf8'));
    const swGlossary = swahili.history.find((r) => r.type === 'glossary').data;
    expect(swGlossary.every((g) => typeof g.translations?.Swahili?.term === 'string' && g.translations.Swahili.term.length > 0)).toBe(true);

    const indigenous = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'indigenous_stewardship_reciprocity_grade3_6.allopack.json'), 'utf8'));
    const indGlossary = indigenous.history.find((r) => r.type === 'glossary').data;
    expect(indGlossary.every((g) => typeof g.translations?.['Spanish (Latin America)']?.term === 'string' && g.translations['Spanish (Latin America)'].term.length > 0)).toBe(true);

    const jpKr = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'japanese_korean_aesthetics_scripts_grade3_6.allopack.json'), 'utf8'));
    const jpKrGlossary = jpKr.history.find((r) => r.type === 'glossary').data;
    expect(jpKrGlossary.every((g) => /[\u3040-\u30FF\u4E00-\u9FFF]/.test(g.translations?.Japanese?.term || ''))).toBe(true);
    expect(jpKrGlossary.every((g) => /[\uAC00-\uD7AF]/.test(g.translations?.Korean?.term || ''))).toBe(true);

    const persian = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'persian_nowruz_poetry_gardens_grade4_7.allopack.json'), 'utf8'));
    const faGlossary = persian.history.find((r) => r.type === 'glossary').data;
    expect(faGlossary.every((g) => /[\u0600-\u06FF]/.test(g.translations?.Farsi?.term || ''))).toBe(true);

    const westAfrican = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'west_african_sankofa_griots_adinkra_grade3_6.allopack.json'), 'utf8'));
    const waGlossary = westAfrican.history.find((r) => r.type === 'glossary').data;
    expect(waGlossary.every((g) => typeof g.translations?.French?.term === 'string' && g.translations.French.term.length > 0)).toBe(true);

    const ethiopian = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'ethiopian_amharic_geez_fidel_hospitality_grade4_7.allopack.json'), 'utf8'));
    const amGlossary = ethiopian.history.find((r) => r.type === 'glossary').data;
    expect(amGlossary.every((g) => /[\u1200-\u137F]/.test(g.translations?.Amharic?.term || ''))).toBe(true);

    const pacific = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'pacific_wayfinding_star_compass_stewardship_grade3_6.allopack.json'), 'utf8'));
    const hawGlossary = pacific.history.find((r) => r.type === 'glossary').data;
    expect(hawGlossary.every((g) => typeof g.translations?.Hawaiian?.term === 'string' && g.translations.Hawaiian.term.length > 0)).toBe(true);

    const celticNordic = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'celtic_nordic_folklore_calendars_sealora_grade4_7.allopack.json'), 'utf8'));
    const gaGlossary = celticNordic.history.find((r) => r.type === 'glossary').data;
    expect(gaGlossary.every((g) => typeof g.translations?.Irish?.term === 'string' && g.translations.Irish.term.length > 0)).toBe(true);

    const yiLa = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'yiddish_ladino_diaspora_proverbs_music_grade4_7.allopack.json'), 'utf8'));
    const yiGlossary = yiLa.history.find((r) => r.type === 'glossary').data;
    expect(yiGlossary.every((g) => /[\u0590-\u05FF]/.test(g.translations?.Yiddish?.term || ''))).toBe(true);

    const trPack = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'turkish_ebru_marbling_vowel_harmony_grade4_7.allopack.json'), 'utf8'));
    const trGlossary = trPack.history.find((r) => r.type === 'glossary').data;
    expect(trGlossary.every((g) => typeof g.translations?.Turkish?.term === 'string' && g.translations.Turkish.term.length > 0)).toBe(true);

    const htPack = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'caribbean_haitian_creole_proverbs_ecology_grade3_6.allopack.json'), 'utf8'));
    const htGlossary = htPack.history.find((r) => r.type === 'glossary').data;
    expect(htGlossary.every((g) => typeof g.translations?.['Haitian Creole']?.term === 'string' && g.translations['Haitian Creole'].term.length > 0)).toBe(true);

    const yoIgPack = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'yoruba_igbo_proverbs_talking_drums_ethics_grade3_6.allopack.json'), 'utf8'));
    const yoIgGlossary = yoIgPack.history.find((r) => r.type === 'glossary').data;
    expect(yoIgGlossary.every((g) => typeof g.translations?.Yoruba?.term === 'string' && g.translations.Yoruba.term.length > 0)).toBe(true);
    expect(yoIgGlossary.every((g) => typeof g.translations?.Igbo?.term === 'string' && g.translations.Igbo.term.length > 0)).toBe(true);

    const taPack = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'tamil_kolam_geometry_sangam_poetry_pongal_grade4_7.allopack.json'), 'utf8'));
    const taGlossary = taPack.history.find((r) => r.type === 'glossary').data;
    expect(taGlossary.every((g) => /[\u0B80-\u0BFF]/.test(g.translations?.Tamil?.term || ''))).toBe(true);

    const ptPack = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, 'brazilian_portuguese_capoeira_choro_amazon_ecology_grade3_6.allopack.json'), 'utf8'));
    const ptGlossary = ptPack.history.find((r) => r.type === 'glossary').data;
    expect(ptGlossary.every((g) => typeof g.translations?.['Portuguese (Brazil)']?.term === 'string' && g.translations['Portuguese (Brazil)'].term.length > 0)).toBe(true);
  });

  it('uses strict Academy nikud and clean structured Hebrew translations across both packs', () => {
    const shoresh = glossary.data.find((d) => d.term === 'Shoresh');
    expect(shoresh.translations.Hebrew.term).toBe('שֹׁרֶשׁ');
    expect(shoresh.translations.Hebrew.definition).toContain('שָׁרָשִׁים');

    for (const targetGlossary of [glossary, tikkunGlossary]) {
      expect(targetGlossary.data.length).toBe(10);
      for (const item of targetGlossary.data) {
        const he = item.translations?.Hebrew;
        expect(he).toBeTruthy();
        expect(typeof he.term).toBe('string');
        expect(typeof he.definition).toBe('string');
        expect(typeof he.transliteration).toBe('string');
        expect(he.term).toBe(he.term.normalize('NFC'));
        expect(/[\u05B0-\u05C7]/.test(he.term)).toBe(true);
        expect(he.transliteration.trim().length).toBeGreaterThan(0);
      }
    }

    const btzelem = tikkunGlossary.data.find((d) => d.term === "B'tzelem Elohim");
    expect(btzelem.translations.Hebrew.term).toBe('בְּצֶלֶם אֱלֹהִים');
    const achrayut = tikkunGlossary.data.find((d) => d.term === 'Achrayut');
    expect(achrayut.roots[0].root).toBe('א-ח-ר');

    // Arabic pack carries NFC harakat + structured transliteration + triliteral jadhr roots
    expect(arabicGlossary.data.length).toBe(10);
    for (const item of arabicGlossary.data) {
      const ar = item.translations?.Arabic;
      expect(ar).toBeTruthy();
      expect(ar.term).toBe(ar.term.normalize('NFC'));
      expect(/[\u064B-\u065F]/.test(ar.term)).toBe(true);
      expect(ar.transliteration.trim().length).toBeGreaterThan(0);
    }
    expect(arabicGlossary.data.find((d) => d.term === 'Kitab').roots[0].root).toBe('ك-ت-ب');
  });

  it('builds RTL Hebrew and Arabic crosswords cleanly from structured { term, definition, transliteration } objects', () => {
    const games = loadGamesExports();
    expect(typeof games.buildCrosswordWords).toBe('function');

    const heRes = games.buildCrosswordWords(glossary.data, 'Hebrew');
    expect(heRes.script).toBe('hebrew');
    expect(heRes.isRtl).toBe(true);
    expect(heRes.skippedNoTranslation).toBe(0);
    expect(heRes.skippedLength).toBe(0);
    expect(heRes.words.length).toBe(10);
    const words = heRes.words.map((w) => w.word);
    expect(words).toContain('שלומ');
    expect(words).toContain('אור');
    expect(words).toContain('שרש');

    const tikkunHeRes = games.buildCrosswordWords(tikkunGlossary.data, 'Hebrew');
    expect(tikkunHeRes.script).toBe('hebrew');
    expect(tikkunHeRes.isRtl).toBe(true);
    expect(tikkunHeRes.skippedNoTranslation).toBe(0);
    expect(tikkunHeRes.words.length).toBeGreaterThanOrEqual(8);

    const arRes = games.buildCrosswordWords(arabicGlossary.data, 'Arabic');
    expect(arRes.script).toBe('arabic');
    expect(arRes.isRtl).toBe(true);
    expect(arRes.skippedNoTranslation).toBe(0);
    expect(arRes.words.length).toBeGreaterThanOrEqual(8);

    const enRes = games.buildCrosswordWords(glossary.data, 'English');
    expect(enRes.script).toBe('latin');
    expect(enRes.isRtl).toBe(false);
    expect(enRes.words.length).toBe(9); // 'Or' (2 letters) cleanly skipped by Latin 3-letter floor
    expect(enRes.skippedLength).toBe(1);
  });

  it('defines all glossary transliteration, vowel-marks, and previously missing Hebrew UI strings in lang/hebrew.js', () => {
    const he = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', 'hebrew.js'), 'utf8'));
    const requiredGlossary = [
      'study_sheet_transliteration',
      'study_sheet_vowel_marks',
      'transliteration_label',
      'transliteration_edit_aria',
      'transliteration_on',
      'transliteration_off',
      'vowel_marks_on',
      'vowel_marks_off',
      'edit_transliteration_lang_aria',
      'transliteration_placeholder',
      'copied_word_list',
      'blend_word',
      'copy_word_list',
      'open_packets',
      'study_reset',
      'hide_meaning',
      'reveal_translation'
    ];
    for (const key of requiredGlossary) {
      expect(typeof he.glossary[key]).toBe('string');
      expect(he.glossary[key].trim().length).toBeGreaterThan(0);
      expect(/[\u0590-\u05FF]/.test(he.glossary[key])).toBe(true);
    }
    const requiredFlashcards = [
      'field_transliteration',
      'keyboard_hint_quiz',
      'keyboard_hint_study',
      'tooltip_shuffle',
      'unshuffle',
      'shuffle',
      'shuffled',
      'shuffle_short'
    ];
    for (const key of requiredFlashcards) {
      expect(typeof he.flashcards[key]).toBe('string');
      expect(he.flashcards[key].trim().length).toBeGreaterThan(0);
      expect(/[\u0590-\u05FF]/.test(he.flashcards[key])).toBe(true);
    }
    expect(he.export.word_list_col_transliteration).toBe('תעתיק הגייה');
    expect(he.flashcards.field_vowel_marks).toBe('ניקוד');
    expect(he.glossary.edit_transliteration_lang_aria).toContain('{lang}');
    expect(he.glossary.edit_transliteration_lang_aria).toContain('{term}');
    expect(he.glossary.transliteration_edit_aria).toContain('{term}');
    expect(he.glossary_health.vocabulary_tiers).toBe('רמות אוצר מילים');

    const ar = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', 'arabic.js'), 'utf8'));
    expect(ar.glossary.vowel_marks_on).toBe('التشكيل: مفعّل');
    expect(ar.glossary.vowel_marks_off).toBe('التشكيل: متوقف');
    expect(ar.glossary.transliteration_on).toBe('النطق اللاتيني: مفعّل');
    expect(ar.flashcards.field_vowel_marks).toBe('التشكيل');
    expect(ar.flashcards.field_transliteration).toBe('النطق اللاتيني');
    expect(ar.export.word_list_col_transliteration).toBe('النطق اللاتيني');

    // Non-Latin UI packs carry localized transliteration, vowel-mark, and matching language keys
    for (const slug of ['farsi', 'urdu', 'dari', 'pashto', 'hindi', 'chinese_simplified', 'chinese_traditional', 'greek', 'japanese', 'korean', 'russian', 'ukrainian', 'bengali', 'punjabi', 'tamil', 'telugu', 'gujarati', 'marathi', 'thai', 'amharic']) {
      const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', `${slug}.js`), 'utf8'));
      expect(typeof p.glossary.transliteration_on, `${slug} transliteration_on`).toBe('string');
      expect(typeof p.glossary.vowel_marks_on, `${slug} vowel_marks_on`).toBe('string');
      expect(typeof p.flashcards.field_transliteration, `${slug} field_transliteration`).toBe('string');
      expect(typeof p.matching.language_instructions, `${slug} matching.language_instructions`).toBe('string');
    }
    expect(typeof he.matching.language_instructions).toBe('string');
    expect(typeof ar.matching.language_instructions).toBe('string');
  });

  it('Phase 2: glossary prompts request structured transliteration + nikud for Hebrew and preserve structured objects across parse and translate', async () => {
    const gdCode = fs.readFileSync(path.join(ROOT, 'generate_dispatcher_module.js'), 'utf8');
    const gdWin = { AlloModules: {}, React: { createElement: () => null } };
    gdWin.window = gdWin;
    gdWin.globalThis = gdWin;
    const gdCtx = vm.createContext(gdWin);
    vm.runInContext(gdCode, gdCtx, { filename: 'generate_dispatcher_module.js' });
    const gd = gdWin.AlloModules.GenDispatcher;

    const inGd = (obj) => vm.runInContext('JSON.parse(' + JSON.stringify(JSON.stringify(obj)) + ')', gdCtx);
    const nativePrompt = gd.buildNativeGlossaryPrompt(inGd({
      languagePlan: { baseLanguage: 'English', translationLanguages: ['Hebrew', 'Spanish'] },
      grade: '3rd Grade',
      tier2Count: 2,
      tier3Count: 3,
      text: 'Shalom means peace.'
    }));
    expect(nativePrompt).toContain('"transliteration"');
    expect(nativePrompt).toContain('nikud');
    expect(nativePrompt).toContain('"Spanish":"Term: Definition"');

    const wlSeed = inGd({ kind: 'word-list', terms: ['Shalom'], termLanguage: 'English' });
    const wlPrompt = gd.buildWordListGlossaryPrompt(wlSeed, inGd({
      languagePlan: { baseLanguage: 'English', translationLanguages: ['Hebrew'] },
      grade: '3rd Grade'
    }));
    expect(wlPrompt).toContain('"transliteration"');
    expect(wlPrompt).toContain('nikud');

    const parsedWl = gd.parseWordListGlossary(inGd([
      {
        id: 0,
        term: 'Shalom',
        def: 'Peace and hello.',
        tier: 'Domain-Specific',
        pos: 'noun',
        translations: {
          Hebrew: { term: 'שָׁלוֹם', definition: 'שלום וברכה.', transliteration: 'sha-LOM' }
        }
      }
    ]), wlSeed, inGd({ languagePlan: { baseLanguage: 'English', translationLanguages: ['Hebrew'] } }));
    expect(JSON.parse(JSON.stringify(parsedWl[0].translations.Hebrew))).toEqual({
      term: 'שָׁלוֹם',
      definition: 'שלום וברכה.',
      transliteration: 'sha-LOM'
    });

    // PhaseKHelpers.translateResourceItem accepts & preserves structured Hebrew translation objects
    const pkCode = fs.readFileSync(path.join(ROOT, 'phase_k_helpers_module.js'), 'utf8');
    const pkWin = { AlloModules: {}, React: { createElement: () => null }, console };
    pkWin.window = pkWin;
    pkWin.globalThis = pkWin;
    vm.runInNewContext(pkCode, pkWin, { filename: 'phase_k_helpers_module.js' });
    const translate = pkWin.AlloModules.PhaseKHelpers.translateResourceItem;

    let capturedPrompt = '';
    const translated = await translate(
      {
        type: 'glossary',
        title: 'Word Bank',
        data: [{ term: 'Shalom', def: 'Peace and hello.', translations: {} }]
      },
      'Hebrew',
      {
        callGemini: async (p) => {
          capturedPrompt = p;
          return JSON.stringify({
            translatedTitle: 'מילון מונחים',
            translatedData: [{
              term: 'Shalom',
              def: 'Peace and hello.',
              translations: {
                Hebrew: { term: 'שָׁלוֹם', definition: 'שלום וברכה.', transliteration: 'sha-LOM' }
              }
            }]
          });
        },
        cleanJson: (s) => s,
        warnLog: () => {}
      }
    );
    expect(capturedPrompt).toContain('"transliteration"');
    expect(capturedPrompt).toContain('nikud');
    expect(translated.data[0].translations.Hebrew).toEqual({
      term: 'שָׁלוֹם',
      definition: 'שלום וברכה.',
      transliteration: 'sha-LOM'
    });
  });

  it('extracts and sanitizes allopack.reviewGate in MiscHandlers for live AlloFlow banner and clears it when community-reviewed', () => {
    const miscCode = fs.readFileSync(path.join(ROOT, 'misc_handlers_module.js'), 'utf8');
    const mWin = { AlloModules: {}, console };
    mWin.window = mWin;
    mWin.globalThis = mWin;
    vm.runInNewContext(miscCode, mWin, { filename: 'misc_handlers_module.js' });
    const extract = mWin.AlloModules.MiscHandlers.extractPackReviewGate;
    expect(typeof extract).toBe('function');

    // All 14 cultural_traditions draft packs produce a full reviewGate object
    const diskPacks = fs.readdirSync(CULTURAL_DIR).filter((f) => f.endsWith('.allopack.json')).sort();
    for (const file of diskPacks) {
      const loaded = JSON.parse(fs.readFileSync(path.join(CULTURAL_DIR, file), 'utf8'));
      const gate = extract(loaded);
      expect(gate, `${file} extracted reviewGate`).toBeTruthy();
      expect(gate.status).toBe('awaiting-cultural-broker-and-translator');
      expect(gate.label).toMatch(/Cultural Broker/i);
      expect(gate.notice).toMatch(/Translator/i);
      expect(gate.requiredReviewers.length).toBeGreaterThanOrEqual(2);
      expect(gate.verificationChecklist.length).toBeGreaterThanOrEqual(3);
    }

    // Promoted community-reviewed / reviewed / approved packs return null (banner cleared)
    expect(extract({ allopack: { title: 'Shabbat', reviewStatus: 'community-reviewed', reviewGate: { status: 'community-reviewed', label: 'Reviewed' } } })).toBeNull();
    expect(extract({ allopack: { title: 'Shabbat', reviewStatus: 'approved' } })).toBeNull();

    // Core secular pack without draft reviewStatus returns null
    const corePack = JSON.parse(fs.readFileSync(path.join(ROOT, 'allopacks', 'current', 'photosynthesis_grade7.allopack.json'), 'utf8'));
    expect(extract(corePack)).toBeNull();

    // Legacy draft pack with only reviewStatus synthesizes a clean default gate
    const legacyDraft = extract({ allopack: { title: 'Legacy Draft', reviewStatus: 'draft-educator-review-pending' } });
    expect(legacyDraft).toBeTruthy();
    expect(legacyDraft.label).toMatch(/Review/i);

    // Hostile / malformed inputs are rejected or sanitized safely
    expect(extract(null)).toBeNull();
    expect(extract({ allopack: [] })).toBeNull();
    const noisy = extract({ allopack: { title: 'X', reviewGate: { status: 'awaiting-review', requiredReviewers: [123, null, '  Rabbi  '], verificationChecklist: [{}] } } });
    expect(noisy.requiredReviewers).toEqual(['Rabbi']);
    expect(noisy.verificationChecklist).toEqual([]);

    // Live app shell & synced desktop App.jsx render the dismissible amber banner
    const anti = fs.readFileSync(path.join(ROOT, 'AlloFlowANTI.txt'), 'utf8');
    const appJsx = fs.readFileSync(path.join(ROOT, 'desktop', 'web-app', 'src', 'App.jsx'), 'utf8');
    for (const src of [anti, appJsx]) {
      expect(src).toContain('data-allopack-review-gate="1"');
      expect(src).toContain('data-dismiss-review-gate="1"');
      expect(src).toContain('setLoadedPackReviewGate');
    }

    // Cultural Broker Review Guide exists and is linked from README & preview.html
    const guidePath = path.join(CULTURAL_DIR, 'CULTURAL_BROKER_REVIEW_GUIDE.md');
    expect(fs.existsSync(guidePath)).toBe(true);
    const guide = fs.readFileSync(guidePath, 'utf8');
    expect(guide).toContain('5-Point Cultural Broker & Native Translator Review Rubric');
    expect(guide).toContain('Template A');
    expect(guide).toContain('Template B');
    expect(guide).toContain('community-reviewed');
    expect(fs.readFileSync(path.join(CULTURAL_DIR, 'README.md'), 'utf8')).toContain('CULTURAL_BROKER_REVIEW_GUIDE.md');
    expect(fs.readFileSync(path.join(CULTURAL_DIR, 'preview.html'), 'utf8')).toContain('CULTURAL_BROKER_REVIEW_GUIDE.md');
  });

  it('enforces dual-role Cultural Broker + Native Translator governance in apply_cultural_review_signoff.cjs (in-memory)', () => {
    const signoffTool = require(path.join(ROOT, 'dev-tools', 'apply_cultural_review_signoff.cjs'));
    const core = require(path.join(ROOT, 'agent_core_resource_pack_module.js'));
    const media = require(path.join(ROOT, 'agent_core_pack_media_module.js'));
    const ans = require(path.join(ROOT, 'dev-tools', 'lib', 'allopack_answer_integrity.cjs'));
    const sortGuard = require(path.join(ROOT, 'dev-tools', 'check_concept_sort_image_integrity.cjs'));

    const allPassRubric = { orthography: 'pass', translit: 'pass', cultural: 'pass', visuals: 'pass', ncss: 'pass' };
    const checklistLen = pack.allopack.reviewGate.verificationChecklist.length;
    const allChecked = Object.fromEntries(Array.from({ length: checklistLen }, (_, i) => [String(i), true]));

    // 1. Single-role sign-off (Cultural Broker only) MUST be rejected
    const singleRole = signoffTool.promotePackInMemory(pack, [
      { review: { reviewerName: 'Rabbi Sample', reviewerRole: 'Cultural Broker', rubric: allPassRubric, checklist: allChecked } }
    ]);
    expect(singleRole.ok).toBe(false);
    expect(singleRole.evaluation.reasons.some((r) => /Native Speaker \/ Translator/i.test(r))).toBe(true);

    // 2. Dual-role sign-off with a Needs Edit rubric flag MUST be rejected
    const needsEdit = signoffTool.promotePackInMemory(pack, [
      { review: { reviewerName: 'Rabbi Sample', reviewerRole: 'Cultural Broker', rubric: allPassRubric, checklist: allChecked } },
      { review: { reviewerName: 'Native Translator', reviewerRole: 'Native Speaker / Translator', rubric: { ...allPassRubric, orthography: 'edit' }, checklist: allChecked } }
    ]);
    expect(needsEdit.ok).toBe(false);
    expect(needsEdit.evaluation.reasons.some((r) => /orthography.*Needs Edit/i.test(r))).toBe(true);

    // 3. Dual-role sign-off missing a checklist item MUST be rejected
    const partialChecklist = { ...allChecked };
    delete partialChecklist['0'];
    const incompleteChk = signoffTool.promotePackInMemory(pack, [
      { review: { reviewerName: 'Rabbi Sample', reviewerRole: 'Cultural Broker', rubric: allPassRubric, checklist: partialChecklist } },
      { review: { reviewerName: 'Native Translator', reviewerRole: 'Native Speaker / Translator', rubric: allPassRubric, checklist: partialChecklist } }
    ]);
    expect(incompleteChk.ok).toBe(false);
    expect(incompleteChk.evaluation.reasons.some((r) => /checklist item #1/i.test(r))).toBe(true);

    // 4. Complete dual-role passing sign-off promotes in-memory copy cleanly & passes all 4 validation gates
    const promoted = signoffTool.promotePackInMemory(pack, [
      { review: { reviewerName: 'Rabbi Sample', reviewerRole: 'Cultural Broker', rubric: allPassRubric, checklist: allChecked } },
      { review: { reviewerName: 'Native Hebrew Translator', reviewerRole: 'Native Speaker / Translator', rubric: allPassRubric, checklist: allChecked } }
    ]);
    expect(promoted.ok).toBe(true);
    expect(promoted.pack.allopack.reviewStatus).toBe('community-reviewed');
    expect(promoted.pack.allopack.reviewGate.status).toBe('community-reviewed');
    expect(promoted.pack.allopack.reviewGate.reviewers.length).toBe(2);
    // Original pack in memory stays completely untouched
    expect(pack.allopack.reviewStatus).toBe('draft-awaiting-cultural-broker-and-translator');

    // Promoted pack passes all 4 native validation gates
    expect(core.validatePack(promoted.pack, { profile: 'native' }).ok).toBe(true);
    expect(media.validatePackMedia(promoted.pack, { profile: 'native' }).ok).toBe(true);
    const ansRes = ans.validateAnswers(promoted.pack);
    expect(Array.isArray(ansRes) ? ansRes : ansRes?.errors || []).toEqual([]);
    expect(sortGuard.checkPackConceptSortImages(promoted.pack, 'promoted_shabbat').errors).toEqual([]);
  });
});
