import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..');
const readRaw = rel => readFileSync(resolve(root, rel), 'utf8');
const readJson = rel => JSON.parse(readRaw(rel));

const guidedPath = 'dev-tools/pae-study/guided_learning_paths.json';
const guidedRaw = readRaw(guidedPath);
const guided = JSON.parse(guidedRaw);

const prelit = readJson('dev-tools/pae-study/preliterate_phonics.json');
const phrasebook = readJson('dev-tools/pae-study/phrasebook_12lang.json');
const esolRoleplays = readJson('dev-tools/pae-study/esol_roleplays.json');
const casasDocs = readJson('dev-tools/pae-study/casas_authentic_docs.json');
const diglitSandboxes = readJson('dev-tools/pae-study/diglit_sandboxes.json');
const digitalLiteracy = readJson('dev-tools/pae-study/digital_literacy.json');
const nmrcInterview = readJson('dev-tools/pae-study/nmrc_interview.json');
const civics = readJson('dev-tools/pae-study/civics.json');
const uscisPrep = readJson('dev-tools/pae-study/uscis_english_n400.json');
const workforceSpecials = readJson('dev-tools/pae-study/workforce_specials.json');
const diagnosticTvm = readJson('dev-tools/pae-study/diagnostic_and_tvm.json');
const uiI18n = readJson('dev-tools/pae-study/ui_i18n.json');
const studyHtml = readRaw('dev-tools/pae-study/study.html');

const EXPECTED_LANGS = ['en', 'fr', 'pt', 'es', 'ar', 'so', 'sw', 'ht', 'vi', 'zh', 'ln', 'rw', 'km', 'rn', 'ps', 'fa'];
const EXPECTED_PATH_IDS = ['newcomer-starter', 'work-portland-life', 'citizenship-driving'];
const VALID_STUDIO_TABS = new Set([
  'tab-dashboard',
  'tab-esol',
  'tab-hiset',
  'tab-casas',
  'tab-uscis',
  'tab-diglit',
  'tab-career',
  'tab-hours',
]);
const VALID_SANDBOX_KINDS = new Set(['email', 'portal', 'files']);
const URL_PATTERN = /https?:\/\/|www\./i;
const SENSITIVE_PATTERNS = [
  /allo-518703/i,
  /gserviceaccount\.com/i,
  /BEGIN PRIVATE KEY/i,
  /C:\\Users\\/i,
];

const REQUIRED_I18N_KEYS = [
  'sectionTitle',
  'sectionSubtitle',
  'tagline',
  'startLesson',
  'continueLesson',
  'stepOf4',
  'back',
  'nextStep',
  'completeLesson',
  'lessonComplete',
  'browseAllTabs',
  'printProgressSlip',
  'openFullActivity',
  'dayLabel',
  'statusCompleted',
  'statusCurrent',
  'statusUpNext',
  'listenEnglish',
  'listenNative',
  'minutesShort',
  'tvmUnitLabel',
  'intakeSignOff',
  'practiceOnly',
];

describe('PAE Guided Learning Paths Data — 3 Paths × 12 Lessons × 4 Steps + 16-Lang i18n', () => {
  it('contains 0 external URLs, 0 sensitive strings, and no duplicated bulk content blobs', () => {
    expect(URL_PATTERN.test(guidedRaw), 'guided_learning_paths.json must contain 0 external URLs').toBe(false);
    for (const pat of SENSITIVE_PATTERNS) {
      expect(pat.test(guidedRaw), `guided_learning_paths.json must not match ${pat}`).toBe(false);
    }
    // Verify reference-only design (no duplicated bulk bank fields)
    for (const forbiddenKey of ['"audioScript":', '"sampleAnswer":', '"workedSteps":', '"turns":', '"questions":']) {
      expect(guidedRaw.includes(forbiddenKey), `must not duplicate bulk field ${forbiddenKey}`).toBe(false);
    }
  });

  it('validates top-level metadata and complete 16-language i18n parity including Arabic, Pashto, and Dari/Farsi RTL', () => {
    expect(guided.version).toBe('1.0.0');
    expect(guided.defaultLang).toBe('en');
    expect(guided.order).toEqual(EXPECTED_LANGS);
    expect(guided.order).toEqual(uiI18n.order);
    expect(guided.intakeAddress).toContain('14 Locust St');
    expect(guided.honestTranslationNote.trim().length).toBeGreaterThan(30);
    expect(Object.keys(guided.i18n).sort()).toEqual([...EXPECTED_LANGS].sort());

    expect(guided.i18n.en.strings.intakeSignOff).toMatch(/share .*only if you want/i);
    expect(guided.i18n.en.strings.practiceOnly).toMatch(/practice/i);
    const seenSectionTitles = new Set();
    for (const code of EXPECTED_LANGS) {
      const entry = guided.i18n[code];
      const uiLang = uiI18n.languages[code];
      expect(entry.code).toBe(code);
      expect(entry.nativeName).toBe(uiLang.nativeName);
      expect(entry.dir).toBe(['ar', 'ps', 'fa'].includes(code) ? 'rtl' : 'ltr');
      expect(entry.dir).toBe(uiLang.dir);

      for (const key of REQUIRED_I18N_KEYS) {
        expect(typeof entry.strings[key], `${code}.${key} must be a string`).toBe('string');
        expect(entry.strings[key].trim().length, `${code}.${key} must be non-empty`).toBeGreaterThan(0);
      }

      expect(seenSectionTitles.has(entry.strings.sectionTitle), `${code}.sectionTitle must be localized`).toBe(false);
      seenSectionTitles.add(entry.strings.sectionTitle);

      expect(entry.strings.stepOf4).toContain('{step}');
      expect(entry.strings.stepOf4).toContain('4');
      expect(entry.strings.dayLabel).toContain('{n}');
      expect(entry.strings.listenNative).toContain('{lang}');
      expect(entry.strings.minutesShort).toContain('{min}');
      expect(entry.strings.intakeSignOff).toContain('14 Locust St');
      for (const key of ['printProgressSlip', 'tvmUnitLabel', 'intakeSignOff', 'practiceOnly']) {
        expect(entry.strings[key]).not.toMatch(/\b(?:TVM|WIOA|MaineSTARS|MSG)\b/i);
      }

      for (const pathId of EXPECTED_PATH_IDS) {
        const pStrings = entry.strings.paths?.[pathId];
        expect(pStrings, `${code}.strings.paths.${pathId} must exist`).toBeTruthy();
        expect(pStrings.title.trim().length).toBeGreaterThan(4);
        expect(pStrings.summary.trim().length).toBeGreaterThan(15);
        expect(pStrings.levelBadge.trim().length).toBeGreaterThan(3);
      }

      expect(uiLang.strings.phrasebookTitle, `${code}.phrasebookTitle must reflect 16 languages`).toMatch(/(?:16|១៦|۱۶)/);
      expect(uiLang.strings.phrasebookTitle, `${code}.phrasebookTitle must not have stale 12-language copy`).not.toMatch(/(?:12|១២|۱۲)/);
      const newcomerSummary = entry.strings.paths['newcomer-starter'].summary;
      expect(newcomerSummary, `${code}.newcomer-starter.summary must reflect 16 languages`).toMatch(/(?:16|១៦|۱۶)/);
      expect(newcomerSummary, `${code}.newcomer-starter.summary must not have stale 12-language copy`).not.toMatch(/(?:12|១២|۱۲)/);
    }
  });

  it('defines exactly 3 paths × 12 lessons = 36 lessons and 4 steps each = 144 steps with valid studio targets', () => {
    expect(Array.isArray(guided.paths)).toBe(true);
    expect(guided.paths.map(p => p.id)).toEqual(EXPECTED_PATH_IDS);

    const validPlaylists = new Set(diagnosticTvm.cohortPlaylists.map(p => p.id));
    const validTvmUnits = new Set(diagnosticTvm.tvmCatalog.units.map(u => u.unitId));

    const lessonIds = new Set();
    let totalLessons = 0;
    let totalSteps = 0;

    for (const p of guided.paths) {
      expect(p.title.trim().length).toBeGreaterThan(5);
      expect(p.summary.trim().length).toBeGreaterThan(15);
      expect(p.estimatedMinutesPerLesson).toBe(15);
      expect(validPlaylists.has(p.recommendedPlaylistId), `invalid playlist ${p.recommendedPlaylistId}`).toBe(true);
      expect(VALID_STUDIO_TABS.has(p.defaultTab), `invalid defaultTab ${p.defaultTab}`).toBe(true);
      expect(p.lessons).toHaveLength(12);

      p.lessons.forEach((lesson, idx) => {
        totalLessons += 1;
        expect(lesson.day).toBe(idx + 1);
        expect(lessonIds.has(lesson.id), `duplicate lesson id ${lesson.id}`).toBe(false);
        lessonIds.add(lesson.id);
        expect(lesson.title.trim().length).toBeGreaterThan(5);
        expect(lesson.focus.trim().length).toBeGreaterThan(10);
        expect(lesson.estimatedMinutes).toBe(15);
        expect(validTvmUnits.has(lesson.tvmUnitId), `invalid tvmUnitId ${lesson.tvmUnitId} in ${lesson.id}`).toBe(true);
        expect(lesson.steps).toHaveLength(4);

        const stepMinSum = lesson.steps.reduce((acc, st) => acc + st.estimatedMinutes, 0);
        expect(stepMinSum, `step minutes must sum to 15 in ${lesson.id}`).toBe(15);

        lesson.steps.forEach((step, sIdx) => {
          totalSteps += 1;
          expect(step.stepNumber).toBe(sIdx + 1);
          expect(typeof step.kind).toBe('string');
          expect(step.title.trim().length).toBeGreaterThan(3);
          expect(step.prompt.trim().length).toBeGreaterThan(10);
          expect(VALID_STUDIO_TABS.has(step.targetTab), `invalid targetTab ${step.targetTab} in ${lesson.id}`).toBe(true);
          expect(
            studyHtml.includes(`id="${step.targetSection}"`),
            `targetSection "${step.targetSection}" in ${lesson.id} must exist in study.html`
          ).toBe(true);
        });
      });
    }

    expect(totalLessons).toBe(36);
    expect(totalSteps).toBe(144);
    expect(guided.paths[0].summary).toContain('16-language');
    expect(guided.paths[0].summary).not.toMatch(/\b12-language\b/i);
    for (const lesson of guided.paths[0].lessons) {
      expect(lesson.steps[1].title).toBe('16-Language Portland Phrases');
    }
  });

  it('verifies EVERY single referenced ID exists in the real PAE JSON files', () => {
    const validAlphabet = new Set(prelit.alphabet.map(x => x.id));
    const validSightWords = new Set(prelit.sightWords.map(x => x.id));
    const validSurvivalSigns = new Set(prelit.survivalSigns.map(x => x.id));
    const validDrills = new Set(prelit.audioMatchDrills.map(x => x.id));
    const validPhrases = new Set(phrasebook.phrases.map(x => x.id));
    const validRoleplays = new Set(esolRoleplays.roleplays.map(x => x.id));
    const validShadowing = new Set(esolRoleplays.shadowingDrills.map(x => x.id));
    const validCasasDocs = new Set(casasDocs.documents.map(x => x.id));
    const validNorthstar = new Set(digitalLiteracy.modules.map(x => x.id));
    const validNmrc = new Set(nmrcInterview.questions.map(x => x.id));
    const validCivics = new Map(civics.map(x => [x.id, x]));
    const validReading = new Set(uscisPrep.readingSentences.map(x => x.id));
    const validWriting = new Set(uscisPrep.writingSentences.map(x => x.id));
    const validN400 = new Set(uscisPrep.n400Practice.map(x => x.id));
    const validRoadSigns = new Set(workforceSpecials.roadSigns.map(x => x.id));

    expect(diglitSandboxes.emailInbox?.emails?.length).toBe(8);
    expect(diglitSandboxes.portalForms?.jobApplication?.fields?.length).toBe(6);
    expect(diglitSandboxes.fileOrganizer?.files?.length).toBe(12);

    let refCount = 0;

    for (const p of guided.paths) {
      for (const lesson of p.lessons) {
        for (const step of lesson.steps) {
          const checkArray = (arr, validSet, label) => {
            if (!arr) return;
            expect(Array.isArray(arr) && arr.length > 0, `${lesson.id} step ${step.stepNumber} ${label} must be non-empty array`).toBe(true);
            for (const id of arr) {
              expect(validSet.has(id), `missing ${label} ID "${id}" in ${lesson.id}`).toBe(true);
              refCount += 1;
            }
          };

          checkArray(step.alphabetIds, validAlphabet, 'alphabetIds');
          checkArray(step.sightWordIds, validSightWords, 'sightWordIds');
          checkArray(step.survivalSignIds, validSurvivalSigns, 'survivalSignIds');
          checkArray(step.drillIds, validDrills, 'drillIds');
          checkArray(step.phraseIds, validPhrases, 'phraseIds');
          checkArray(step.shadowingIds, validShadowing, 'shadowingIds');
          checkArray(step.nmrcQuestionIds, validNmrc, 'nmrcQuestionIds');
          checkArray(step.uscisReadingIds, validReading, 'uscisReadingIds');
          checkArray(step.uscisWritingIds, validWriting, 'uscisWritingIds');
          checkArray(step.n400Ids, validN400, 'n400Ids');
          checkArray(step.roadSignIds, validRoadSigns, 'roadSignIds');

          if (step.roleplayId !== undefined) {
            expect(validRoleplays.has(step.roleplayId), `missing roleplayId "${step.roleplayId}"`).toBe(true);
            refCount += 1;
          }
          if (step.casasDocId !== undefined) {
            expect(validCasasDocs.has(step.casasDocId), `missing casasDocId "${step.casasDocId}"`).toBe(true);
            refCount += 1;
          }
          if (step.northstarModuleId !== undefined) {
            expect(validNorthstar.has(step.northstarModuleId), `missing northstarModuleId "${step.northstarModuleId}"`).toBe(true);
            refCount += 1;
          }
          if (step.sandboxKind !== undefined) {
            expect(VALID_SANDBOX_KINDS.has(step.sandboxKind), `invalid sandboxKind "${step.sandboxKind}"`).toBe(true);
            refCount += 1;
          }
          if (step.civicsIds !== undefined) {
            expect(Array.isArray(step.civicsIds) && step.civicsIds.length >= 8 && step.civicsIds.length <= 10).toBe(true);
            let actual6520 = 0;
            for (const id of step.civicsIds) {
              expect(validCivics.has(id), `missing civicsId ${id}`).toBe(true);
              if (validCivics.get(id).is6520) actual6520 += 1;
              refCount += 1;
            }
            expect(step.has6520Count, `has6520Count mismatch in ${lesson.id}`).toBe(actual6520);
          }
        }
      }
    }

    expect(refCount).toBeGreaterThan(450);
  });

  it('guarantees full curriculum coverage across all 3 paths (26 alpha, 30 sight, 18 signs, 12 CASAS, 24 NMRC, 100 civics, 24+24 USCIS, 18 N-400, 18 road signs)', () => {
    const [newcomer, work, citizenship] = guided.paths;

    // Path 1: newcomer-starter
    const seenAlpha = new Set();
    const seenSight = new Set();
    const seenSigns = new Set();
    const seenDrills = new Set();
    const seenNewcomerPhrases = new Set();

    for (const lesson of newcomer.lessons) {
      expect(lesson.steps.map(s => s.kind)).toEqual(['prelit_learn', 'phrasebook', 'practice_drill', 'quick_check']);
      for (const st of lesson.steps) {
        (st.alphabetIds || []).forEach(id => seenAlpha.add(id));
        (st.sightWordIds || []).forEach(id => seenSight.add(id));
        (st.survivalSignIds || []).forEach(id => seenSigns.add(id));
        (st.drillIds || []).forEach(id => seenDrills.add(id));
        (st.phraseIds || []).forEach(id => seenNewcomerPhrases.add(id));
      }
    }
    expect(seenAlpha.size).toBe(26);
    expect(seenSight.size).toBe(30);
    expect(seenSigns.size).toBe(18);
    expect(seenDrills.size).toBe(12);
    expect(seenNewcomerPhrases.size).toBeGreaterThanOrEqual(45);

    // Path 2: work-portland-life
    const seenRoleplays = new Set();
    const seenCasas = new Set();
    const seenNorthstar = new Set();
    const seenSandboxes = new Map();
    const seenNmrc = new Set();

    for (const lesson of work.lessons) {
      expect(lesson.steps.map(s => s.kind)).toEqual(['roleplay', 'casas_doc', 'diglit_practice', 'nmrc_check']);
      for (const st of lesson.steps) {
        if (st.roleplayId) seenRoleplays.add(st.roleplayId);
        if (st.casasDocId) seenCasas.add(st.casasDocId);
        if (st.northstarModuleId) seenNorthstar.add(st.northstarModuleId);
        if (st.sandboxKind) seenSandboxes.set(st.sandboxKind, (seenSandboxes.get(st.sandboxKind) || 0) + 1);
        (st.nmrcQuestionIds || []).forEach(id => seenNmrc.add(id));
      }
    }
    expect(seenRoleplays.size).toBe(6);
    expect(seenCasas.size).toBe(12);
    expect(seenNorthstar.size).toBe(12);
    expect(seenSandboxes.get('email')).toBe(4);
    expect(seenSandboxes.get('portal')).toBe(4);
    expect(seenSandboxes.get('files')).toBe(4);
    expect(seenNmrc.size).toBe(24);

    // Path 3: citizenship-driving
    const allCivicsIds = [];
    let total6520 = 0;
    const seenReading = new Set();
    const seenWriting = new Set();
    const seenN400 = new Set();
    const seenRoadSigns = new Set();

    for (const lesson of citizenship.lessons) {
      expect(lesson.steps.map(s => s.kind)).toEqual([
        'civics_batch',
        'uscis_reading_writing',
        'n400_interview',
        'road_signs_check',
      ]);
      for (const st of lesson.steps) {
        if (st.civicsIds) {
          allCivicsIds.push(...st.civicsIds);
          total6520 += st.has6520Count;
        }
        (st.uscisReadingIds || []).forEach(id => seenReading.add(id));
        (st.uscisWritingIds || []).forEach(id => seenWriting.add(id));
        (st.n400Ids || []).forEach(id => seenN400.add(id));
        (st.roadSignIds || []).forEach(id => seenRoadSigns.add(id));
      }
    }
    expect(allCivicsIds).toHaveLength(100);
    expect(new Set(allCivicsIds).size).toBe(100);
    expect(total6520).toBe(20);
    expect(seenReading.size).toBe(24);
    expect(seenWriting.size).toBe(24);
    expect(seenN400.size).toBe(18);
    expect(seenRoadSigns.size).toBe(18);
  });
});
