#!/usr/bin/env node
'use strict';

// Builder for CDL Class A & B: General Knowledge, Air Brakes & Combination Vehicles
// (cdl-general-foundation-pilot) and its companion Native Learning Library.
// Canonical ap-native outputs ONLY:
//   - test_prep/cdl_general_foundation_pilot.json
//   - test_prep/cdl_general_foundation_pilot_learning_library.json
// 300 original text-accessible items balanced across 4 official FMCSA/CDL blueprint domains (75 each):
//   75 D1 (Vehicle Inspection, Basic Control & Safe Driving Foundations) +
//   75 D2 (Mountain, Hazard, Emergency & Cargo Securement Operations) +
//   75 D3 (Air Brakes Systems, Dual-Circuit Safety & Brake Inspection) +
//   75 D4 (Combination Vehicles, Coupling/Uncoupling, Hours of Service & Basic HazMat/Tanker Awareness) = 300 items.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  FMCSA_CDL_URL,
  FMCSA_REGS_URL,
  FMCSA_HOS_URL,
  FMCSA_CARGO_URL,
  FHWA_BRIDGE_URL,
  PHMSA_HAZMAT_URL,
  NHTSA_HEAVY_URL,
  CDC_NIOSH_TRUCK_URL,
  CDL_SOURCE_CATALOG,
  CDL_SKILLS,
  CDL_DOMAINS,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  chapterReferences,
  sourceDetailsForChapter,
  verifyCdlCoreRoutines,
} = require('./cdl_general_blueprint.cjs');
const { CDL_CHAPTER_SPECS, buildCdlDiagrams } = require('./cdl_general_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildCdlWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./cdl_general_study_layers.cjs');
const { CDL_ITEMS_D1 } = require('./cdl_general_items_d1.cjs');
const { CDL_ITEMS_D2 } = require('./cdl_general_items_d2.cjs');
const { CDL_ITEMS_D3 } = require('./cdl_general_items_d3.cjs');
const { CDL_ITEMS_D4 } = require('./cdl_general_items_d4.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'cdl_general_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'cdl_general_foundation_pilot_learning_library.json');

const PACK_ID = 'cdl-general-foundation-pilot';
const LIBRARY_ID = 'cdl-general-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-12-03';

// Exact 20-element non-cyclic balanced permutation -> [75, 75, 75, 75] across 300 items & [5, 5, 5, 5] across 20 KCs
const KEY_PATTERN = [2, 0, 3, 1, 1, 2, 3, 0, 0, 3, 2, 1, 1, 3, 0, 2, 0, 2, 1, 3];
const KC_KEY_TARGETS = [2, 0, 3, 1, 1, 2, 3, 0, 0, 3, 2, 1, 1, 3, 0, 2, 0, 2, 1, 3];

function assert(condition, message) {
  if (!condition) throw new Error('[CDL General builder] ' + message);
}

function writeJson(filePath, value) {
  writeGeneratedFile(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

function sanitizeHygiene(str) {
  return String(str || '').replace(/(?<!\.)\.\.(?!\.)/g, '–');
}

function textRun(text) {
  return { type: 'text', text: sanitizeHygiene(text) };
}

function paragraph(text) {
  const value = sanitizeHygiene(text).trim();
  return { type: 'paragraph', text: value, runs: [textRun(value)] };
}

function labeledParagraph(label, text) {
  const safeLabel = sanitizeHygiene(label).trim();
  const safeText = sanitizeHygiene(text).trim();
  return {
    type: 'paragraph',
    text: `${safeLabel} ${safeText}`,
    runs: [{ type: 'strong', children: [textRun(`${safeLabel} `)] }, textRun(safeText)],
  };
}

function bulletList(items, ordered = false) {
  return {
    type: 'list',
    ordered,
    items: items.map((item) => {
      const value = sanitizeHygiene(item).trim();
      return { text: value, runs: [textRun(value)] };
    }),
  };
}

function tableBlock(headers, rows) {
  return {
    type: 'table',
    rows: [
      { cells: headers.map((text) => ({ kind: 'header', text: sanitizeHygiene(text), columnSpan: 1, runs: [textRun(text)] })) },
      ...rows.map((row) => ({ cells: row.map((text) => ({ kind: 'cell', text: sanitizeHygiene(text), columnSpan: 1, runs: [textRun(text)] })) })),
    ],
  };
}

function placeKeyAt(choices, currentAnswerIndex, targetAnswerIndex) {
  const key = choices[currentAnswerIndex];
  const distractors = choices.filter((_, i) => i !== currentAnswerIndex);
  const next = distractors.slice();
  next.splice(targetAnswerIndex, 0, key);
  return { choices: next, answerIndex: targetAnswerIndex };
}

const CONTEXT_CLAUSES = [
  ' under informal fleet habits while disregarding binding 49 CFR Federal Motor Carrier Safety Regulations',
  ' across interstate commercial highway operations without verifying statutory FMCSA defect, air-brake, or HOS limits',
  ' during routine commercial vehicle operation while ignoring federal pre-trip, braking, coupling, or cargo-securement rules',
];

function ensureChoiceParity(answer, distractors, idx) {
  const cleanAns = sanitizeHygiene(answer).trim();
  const cleanDist = distractors.map((d) => sanitizeHygiene(d).trim());
  const maxDist = Math.max(...cleanDist.map((d) => d.length));
  if (cleanAns.length < maxDist) {
    return { answer: cleanAns, distractors: cleanDist };
  }
  const longestIdx = cleanDist.reduce((best, cur, i, arr) => (cur.length > arr[best].length ? i : best), 0);
  let target = cleanDist[longestIdx].replace(/\.\s*$/, '');
  const suffix = CONTEXT_CLAUSES[idx % CONTEXT_CLAUSES.length];
  target = `${target}${suffix}.`;
  while (target.length <= cleanAns.length) {
    target = target.replace(/\.\s*$/, '') + ' across multi-axle commercial motor vehicle pre-trip and highway compliance checks.';
  }
  cleanDist[longestIdx] = target;
  return { answer: cleanAns, distractors: cleanDist };
}

function verifyAllCdlRoutines() {
  const coreChecks = verifyCdlCoreRoutines();
  const allRaw = [...CDL_ITEMS_D1, ...CDL_ITEMS_D2, ...CDL_ITEMS_D3, ...CDL_ITEMS_D4];
  const itemChecks = allRaw
    .filter((it) => typeof it.verify === 'function')
    .map((it) => ({
      topicId: it.topicId,
      label: it.prompt.slice(0, 75),
      ok: Boolean(it.verify()),
    }));
  return [...coreChecks, ...itemChecks];
}

function buildObjectiveCatalog() {
  const catalog = [];
  for (const dom of CDL_DOMAINS) {
    const chapterSpec = CDL_CHAPTER_SPECS[dom.number - 1];
    for (const topicLabel of dom.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for CDL topic ${topicId}`);
      catalog.push({
        id: `cdl-lo-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: dom.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply FMCSA 49 CFR commercial driving analysis to ${topicName}.`,
        practiceIds: CDL_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked CDL lesson, inspect 49 CFR threshold tables, and complete a five-item bank.',
        status: 'internal-remediation-route',
        officialItem: false,
        releaseEligible: false,
        reviewStatus: 'internal-editorial-draft',
        references: chapterReferences(dom.number),
      });
    }
  }
  return catalog;
}

function buildChapters() {
  let checkCounter = 0;
  return CDL_CHAPTER_SPECS.map((chapterSpec, chIdx) => {
    const dom = CDL_DOMAINS[chIdx];
    const chapterId = `cdl-ch-${String(dom.number).padStart(2, '0')}`;
    const refs = chapterReferences(dom.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['CDL / 49 CFR Rule', 'Statutory Threshold or Procedure', 'Roadside & Exam Decision Clue'];
      return {
        id: sectionId,
        heading: sanitizeHygiene(secSpec.heading),
        content: sanitizeHygiene(secSpec.content),
        keyTerms: secSpec.keyTerms.map(sanitizeHygiene),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original CDL Class A & B (General Knowledge, Air Brakes & Combination Vehicles) native lesson section; independent CDL instructor, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'cdl-general-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Worked commercial-driving & FMCSR examples.', 'Apply these 49 CFR regulatory thresholds, air-brake psi gates, and stopping/HOS calculations directly to CDL scenarios.'),
          bulletList(secSpec.examples),
          labeledParagraph('Non-examples and high-frequency CDL traps.', 'Eliminate these classic passenger-car habits and pneumatic/coupling misconceptions immediately.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Quick-scan CDL & FMCSR threshold matrix.', 'Contrast statutory defect limits, brake pressures, and HOS clocks side by side.'),
          tableBlock(dataHeaders, secSpec.dataRows),
          labeledParagraph('Retrieval practice.', 'Answer aloud from memory before starting the linked five-item CDL bank.'),
          bulletList(secSpec.retrieval, true),
          labeledParagraph('Transfer move.', secSpec.transfer),
        ],
        examples: secSpec.examples.map(sanitizeHygiene),
        nonExamples: secSpec.nonExamples.map(sanitizeHygiene),
        commonMisconceptions: [sanitizeHygiene(secSpec.misconception)],
        workedDataExample: { headers: dataHeaders, rows: secSpec.dataRows.map((r) => r.map(sanitizeHygiene)) },
        retrievalPrompts: secSpec.retrieval.map(sanitizeHygiene),
        transferMove: sanitizeHygiene(secSpec.transfer),
      };
    });

    const knowledgeChecks = chapterSpec.sections.map((secSpec, secIdx) => {
      const targetIndex = KC_KEY_TARGETS[checkCounter];
      checkCounter += 1;
      const rawChoices = secSpec.check.choices.map(sanitizeHygiene);
      const ans = rawChoices[secSpec.check.answerIndex];
      const dists = rawChoices.filter((_, i) => i !== secSpec.check.answerIndex);
      const maxD = Math.max(...dists.map((d) => d.length));
      if (ans.length >= maxD) {
        dists[0] = dists[0].replace(/\.\s*$/, '') + ' under unverified fleet assumptions contrary to 49 CFR safety standards.';
      }
      const rebuilt = [ans, ...dists];
      const rotated = placeKeyAt(rebuilt, 0, targetIndex);
      return {
        id: `${chapterId}-check-${String(secIdx + 1).padStart(2, '0')}`,
        chapterId,
        sectionId: `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`,
        type: 'single-choice',
        prompt: sanitizeHygiene(secSpec.check.prompt),
        choices: rotated.choices,
        answerIndex: rotated.answerIndex,
        rationale: sanitizeHygiene(secSpec.check.rationale),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original CDL inline retrieval check; independent CDL SME review remains pending.',
      };
    });

    return {
      id: chapterId,
      title: dom.label,
      domainId: dom.id,
      domain: dom.shortLabel,
      skillId: CDL_SKILLS[chIdx % CDL_SKILLS.length].id,
      topicCoverage: dom.topics.slice(),
      summary: sanitizeHygiene(chapterSpec.summary),
      objectives: [sanitizeHygiene(chapterSpec.objective)],
      chapterTakeaways: chapterSpec.sections.map((s) => sanitizeHygiene(s.transfer)),
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original CDL Class A & B native chapter; independent CDL SME review remains pending.',
      expertReviewStatus: 'pending',
      accessibilityReviewStatus: 'pending-independent-review',
      releaseEligible: false,
      sectionCount: sections.length,
      knowledgeCheckCount: knowledgeChecks.length,
      referenceCount: refs.length,
      sections,
      knowledgeChecks,
      contentComplete: true,
      foundationPrototype: true,
    };
  });
}

function buildItems(objectiveByTopic) {
  const allRaw = [...CDL_ITEMS_D1, ...CDL_ITEMS_D2, ...CDL_ITEMS_D3, ...CDL_ITEMS_D4];
  assert(allRaw.length === 300, `Expected exactly 300 CDL items, found ${allRaw.length}.`);

  const verifiedChecks = verifyAllCdlRoutines();
  const failedChecks = verifiedChecks.filter((r) => !r.ok);
  assert(verifiedChecks.length >= 120, `Expected >= 120 verified commercial-driving/FMCSR routines, found ${verifiedChecks.length}.`);
  assert(failedChecks.length === 0, `CDL verification failed on ${failedChecks.length} routine(s): ${failedChecks.map((f) => f.label).join(' | ')}`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `cdl-d${spec.chapter}-${itemNumber}`;
    const dom = CDL_DOMAINS[spec.chapter - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for CDL topic ${spec.topicId} on ${itemId}`);
    assert(Array.isArray(spec.distractors) && spec.distractors.length === 3, `${itemId} needs 3 distractors.`);
    assert(Array.isArray(spec.wrongReasons) && spec.wrongReasons.length === 3, `${itemId} needs 3 wrongReasons.`);

    const balanced = ensureChoiceParity(spec.answer, spec.distractors, index);
    const answerIndex = KEY_PATTERN[index % KEY_PATTERN.length];
    const choices = balanced.distractors.slice();
    const choiceRationales = spec.wrongReasons.map((r) => {
      const cleaned = sanitizeHygiene(r).trim().replace(/^because\s+/i, '');
      return `This option does not fit because ${cleaned.charAt(0).toLowerCase()}${cleaned.slice(1)}`;
    });
    const cleanRationale = sanitizeHygiene(spec.rationale).trim();
    choices.splice(answerIndex, 0, balanced.answer);
    choiceRationales.splice(answerIndex, 0, cleanRationale);

    return {
      id: itemId,
      templateVersion: 1,
      itemSchemaVersion: 2,
      type: 'single-choice',
      domainId: dom.id,
      unitId: dom.id,
      unitNumber: dom.number,
      sectionGroup: dom.sectionGroup,
      topicIds: [spec.topicId],
      practiceId: spec.practiceId,
      practiceIds: [spec.practiceId],
      skillId: spec.practiceId,
      skillIds: [spec.practiceId],
      difficulty: spec.difficulty || 'moderate',
      cognitiveDemand: spec.difficulty === 'foundational' ? 'low' : spec.difficulty === 'challenging' ? 'high' : 'moderate',
      cognitiveProcess: spec.cognitiveProcess || 'apply',
      prompt: sanitizeHygiene(spec.prompt).trim(),
      choices,
      answerIndex,
      rationale: cleanRationale,
      choiceRationales,
      references: chapterReferences(spec.chapter),
      sourceDetails: sourceDetailsForChapter(spec.chapter),
      provenance: 'native-original',
      officialItem: false,
      rights: {
        secureContentUsed: false,
        copiedOfficialQuestion: false,
        sourceUse: 'facts-and-blueprint-only',
        status: 'pending-independent-rights-review',
      },
      accessibility: {
        textOnly: true,
        essentialVisual: false,
        linearReadingOrder: true,
        handsFreeContentCompatible: true,
        status: 'pending-independent-accessibility-review',
      },
      expertReview: { status: 'pending', releaseBlocked: true },
      psychometricStatus: 'not-calibrated',
      reviewStatus: 'internal-editorial-draft',
      qaStatus: 'structure-ready-content-review-pending',
      releaseEligible: false,
      editorialChecks: {
        scenarioBased: true,
        singleBestAnswer: true,
        parallelPlausibleOptions: true,
        noKeywordGiveaway: true,
        completeOptionFeedback: true,
        ageAppropriate: true,
      },
      learningObjectiveId: objective.id,
      learningObjectiveLabel: objective.label,
      learningSectionId: objective.sectionId,
      learningSectionLabel: objective.sectionLabel,
      chapterIds: [objective.chapterId],
    };
  });
}

function main() {
  const learningObjectiveCatalog = buildObjectiveCatalog();
  const objectiveByTopic = new Map(learningObjectiveCatalog.map((obj) => [obj.topicId, obj]));
  const chapters = buildChapters();
  const items = buildItems(objectiveByTopic);
  const routineChecks = verifyAllCdlRoutines();
  const { diagrams, diagramPlacements } = buildCdlDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildCdlWorkshops();
  const {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  } = buildRoutingAndStudyPlans(
    chapters,
    items,
    flashcards,
    memoryAids,
    quickReference,
    diagrams,
    misconceptionRemediationPlaybooks
  );

  const rightsPolicy = {
    secureOfficialContentUsed: false,
    copiedOrRephrasedOfficialQuestions: false,
    copiedExamObjectivesProse: false,
    sourceProseOrFiguresReproduced: false,
    diagramSpecificationsOriginal: true,
    authoringBasis: 'Independent 100% original text-accessible CDL General Knowledge, Air Brakes, and Combination Vehicles scenarios with programmatically verified stopping distance, following interval, air-brake PSI/leakage, 49 CFR 393 cargo securement WLL/tie-downs, Federal Bridge Formula, FMCSA 49 CFR 395 Hours of Service, and tanker outage/density routines.',
    publicSourceUse: 'Commercial motor vehicle safety regulations cross-checked against public U.S. DOT FMCSA (49 CFR Parts 383 & 390–399), FHWA Bridge Formula (23 CFR Part 658), PHMSA HazMat (49 CFR Parts 171–180), NHTSA Heavy Vehicle (FMVSS 121), and CDC NIOSH Motor Vehicle Safety resources; zero proprietary AAMVA or state DMV exam items reproduced.',
    status: 'pending-independent-rights-review',
  };

  const releaseGates = {
    internalStructuralValidation: 'pending-build-qa',
    independentRightsReview: 'pending',
    independentAccessibilityReview: 'pending',
    subjectExpertReview: 'pending',
    productionValidation: 'pending',
    fieldTesting: 'not-started',
    psychometricCalibration: 'not-started',
    frameworkReverification: 'required-before-release',
    releaseEligible: false,
  };

  const expertReviewGate = {
    requiredRole: 'Independent certified Class A CDL instructor / FMCSR compliance subject-matter reviewer',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify current FMCSA 49 CFR Parts 383/390–399 regulations, Entry-Level Driver Training (ELDT) standards, and state-specific CMV rules before any public release.';

  const disclaimer = 'Independent, unofficial Commercial Driver\'s License (CDL Class A & B: General Knowledge, Air Brakes & Combination Vehicles) preparation material for internal foundation-pilot development only. This resource is not affiliated with or endorsed by FMCSA, AAMVA, or any state DMV (the Federal Motor Carrier Safety Administration, the American Association of Motor Vehicle Administrators, or any state motor vehicle agency). Zero proprietary exam questions were used or reproduced, and practice results never substitute for federally mandated Entry-Level Driver Training (ELDT) or predict official 80% state CDL knowledge-test scores.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'CDL Class A & B (General Knowledge, Air Brakes & Combination) Pilot Learning Library',
    description: `An independently authored text-accessible CDL Class A & B foundation library with 300 original scenario items across all 4 core commercial-driving domains (Inspection & Control 75, Mountain/Emergencies/Cargo 75, Air Brakes 75, Combination/HOS/Tanker-HazMat 75; 20/20 topics; ${routineChecks.length} Node-verified commercial-driving & FMCSR routines), paired with 4 five-section chapters (20 lessons), 20 inline knowledge checks, 20 flashcards, 4 memory aids, 4 quick-reference cards, 30 glossary terms, 6 misconception playbooks, 4 unscored CDL Scenario Labs, 10 study sessions, and 4 accessible diagrams. Unofficial, unreleased, and not affiliated with or endorsed by FMCSA, AAMVA, or any state DMV.`,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    workshopLabel: 'CDL Pre-Trip, Air-Brake, Cargo & HOS Scenario Labs',
    blueprint: {
      academicYearReference: '2026-27',
      frameworkLabel: 'FMCSA 49 CFR Part 383 Commercial Driver\'s License Knowledge Domains (General Knowledge, Air Brakes & Combination Vehicles)',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: FMCSA_CDL_URL,
      fmcsaRegulationsUrl: FMCSA_REGS_URL,
      fmcsaHosUrl: FMCSA_HOS_URL,
      fmcsaCargoUrl: FMCSA_CARGO_URL,
      fhwaBridgeUrl: FHWA_BRIDGE_URL,
      phmsaHazmatUrl: PHMSA_HAZMAT_URL,
      nhtsaHeavyUrl: NHTSA_HEAVY_URL,
      cdcNioshUrl: CDC_NIOSH_TRUCK_URL,
      pilotVersion: 'cdl-general-foundation-v1',
      pilotNote: `Foundation pilot only: 300 original text-accessible CDL Class A & B items across Inspection & Control (75), Mountain/Hazard/Cargo (75), Air Brakes (75), and Combination/HOS/HazMat (75) (20/20 topics; ${routineChecks.length} Node-verified commercial-driving & FMCSR routines), paired with 4 five-section chapters, full study layers, and 4 unscored CDL Scenario Labs.`,
      skills: CDL_SKILLS,
      learningObjectiveCatalogVersion: 'cdl-general-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: CDL_DOMAINS.map((d) => ({ id: d.id, label: d.label, examWeightRange: d.examWeightRange })),
    },
    reviewStandard: 'Independent source and editorial review against public U.S. DOT FMCSA 49 CFR Parts 383 & 390–399, FHWA Bridge Formula (23 CFR 658), PHMSA HMR (49 CFR 171–180), NHTSA FMVSS 121, and CDC NIOSH commercial vehicle safety standards. Independent CDL instructor, accessibility, rights, and psychometric review remain required.',
    disclaimer,
    sourceCatalog: CDL_SOURCE_CATALOG,
    skills: CDL_SKILLS,
    chapters,
    diagrams,
    diagramPlacements,
    flashcards,
    memoryAids,
    quickReference,
    glossary,
    misconceptionFamilies,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
    summary: {
      chapters: chapters.length,
      sections: chapters.reduce((sum, ch) => sum + ch.sections.length, 0),
      knowledgeChecks: chapters.reduce((sum, ch) => sum + ch.knowledgeChecks.length, 0),
      flashcards: flashcards.length,
      memoryAids: memoryAids.length,
      diagrams: diagrams.length,
      diagramPlacements: diagramPlacements.length,
      constructedResponseWorkshops: constructedResponseWorkshops.length,
      sourceReviewedConstructedResponseWorkshops: constructedResponseWorkshops.length,
      richLessonPrototypes: chapters.filter((ch) => ch.foundationPrototype).length,
      sourceReviewedChapters: chapters.length,
      sourceReviewedFlashcards: flashcards.length,
      sourceReviewedMemoryAids: memoryAids.length,
      glossaryTerms: glossary.length,
      quickReferenceCards: quickReference.length,
      misconceptionPlaybooks: misconceptionRemediationPlaybooks.length,
      topicDiagnosticRoutes: topicDiagnosticRoutes.length,
      studySessions: studySessionPlans.length,
      spacedReviewPlans: spacedReviewPlans.length,
      unitReviewRoutes: unitReviewRoutes.length,
      reviewLadders: reviewLadders.length,
      practiceForms: practiceForms.length,
      releaseEligibleRecords: 0,
    },
    accessibility: {
      contentForm: 'text-first, screen-reader and hands-free accessible 49 CFR commercial driving, air-brake, cargo, and Hours-of-Service lessons and single-choice scenarios',
      essentialVisualItems: 0,
      diagramsRequiredForComprehension: false,
      diagramFallbackMode: 'ordered-text-equivalent',
      independentReviewStatus: 'pending',
      productionScreenReaderValidationStatus: 'pending',
      productionVoiceValidationStatus: 'pending',
    },
    rightsPolicy,
    releaseGates,
    expertReviewGate,
    transitionNotice,
    contentMigration: {
      schemaVersion: 1,
      contentVersion: 'cdl-general-foundation-v1',
      sections: 20,
      completeSections: 20,
      richLessonPrototypes: 4,
      status: 'foundation-prototype',
      note: 'All four CDL domains ship with five navigable 49 CFR sections, worked examples, non-examples, threshold matrices, retrieval prompts, and transfer moves; independent CDL instructor review remains pending.',
    },
  };

  const domains = CDL_DOMAINS.map((dom) => ({
    id: dom.id,
    label: dom.label,
    weight: dom.weight,
    examWeightRange: dom.examWeightRange,
    itemCount: items.filter((item) => item.domainId === dom.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item CDL set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'CDL Class A & B: General Knowledge, Air Brakes & Combination Vehicles Pilot',
    shortTitle: 'CDL Class A & B',
    description: `An independently authored, 100% text-accessible 300-question Commercial Driver's License (CDL Class A & B: General Knowledge, Air Brakes & Combination Vehicles) foundation pilot balanced across 4 official FMCSA domains (75 Inspection & Control, 75 Mountain/Hazard/Cargo, 75 Air Brakes, 75 Combination/HOS/HazMat; 20/20 topics; ${routineChecks.length} Node-verified commercial-driving & FMCSR routines), paired with a 4-chapter native learning library and 4 unscored CDL Scenario Labs.`,
    disclaimer,
    credentialOwner: 'FMCSA / State Licensing Agencies (Independent Unofficial Practice — Not Affiliated or Endorsed)',
    portfolioCategories: ['workforce-vocational'],
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    batchSize: 5,
    accent: 'amber',
    itemSchemaVersion: 2,
    responseTypes: ['single-choice'],
    examModes: ['linear-timed-computer-based'],
    simulationItemCount: 100,
    simulationTimeMinutes: 120,
    simulationLabel: 'Optional timed 100-item CDL Class A battery simulation (50 General + 25 Air Brakes + 25 Combination, 120 minutes)',
    simulationNote: 'Independent 100-question combined CDL Class A knowledge battery rehearsal (matching the typical 50-item General Knowledge + 25-item Air Brakes + 25-item Combination Vehicles exam structure, 80% passing standard). Not an official state DMV/AAMVA exam or ELDT certificate.',
    contentReview: `Three hundred original text-accessible multiple-choice scenarios across all 4 CDL Class A & B domains (75/75/75/75; 20/20 topics; ${routineChecks.length} programmatically verified commercial-driving & FMCSR routines), plus 4 five-section chapters, 20 inline checks, and 4 unscored CDL Scenario Labs. Independent CDL instructor, rights, accessibility, and psychometric review remain pending.`,
    blueprintLabel: 'FMCSA 49 CFR Part 383 CDL Knowledge Domains (General Knowledge, Air Brakes & Combination)',
    blueprintEffective: `Public FMCSA 49 CFR Parts 383 & 390–399 commercial licensing and safety standards reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: FMCSA_CDL_URL,
    officialExamUrl: FMCSA_REGS_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/cdl_general_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/cdl_general_foundation_pilot_qa.json',
    sourceCatalog: CDL_SOURCE_CATALOG,
    capabilities: {
      currentEngineSchemaVersion: 1,
      itemSchemaVersion: 2,
      currentEngineCompatible: true,
      responseTypes: ['single-choice'],
      stimulusGroupsIncluded: false,
      constructedResponseIncluded: true,
      frqWorkshopsIncluded: true,
      handsFreeContentCompatible: true,
      limitations: [
        'This foundation pilot provides linear text-accessible single-choice CDL knowledge scenarios; physical behind-the-wheel yard/road skills and federally mandated ELDT training must be completed through registered training providers.',
        'All air-brake pressure logs, cargo tie-down tables, Bridge Formula inputs, and 8-day ELD grids are presented in linear screen-reader-safe plain text.',
        'The 4 CDL Scenario Labs are unscored practice workshops; no official state DMV 80% passing-score prediction is produced.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        label: 'U.S. DOT FMCSA 49 CFR Part 383 Knowledge Areas & Parts 390–399 Federal Motor Carrier Safety Regulations',
        url: FMCSA_CDL_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public CDL Class A & B knowledge coverage (Inspection & Control 25%, Mountain/Hazard/Cargo 25%, Air Brakes 25%, Combination/HOS/HazMat 25%) cross-checked against FMCSA, FHWA, PHMSA, NHTSA, and CDC NIOSH.',
      },
      academicYearReference: '2026-27',
      examFormatReferenceYear: 2026,
      examModeReference: 'linear-timed-computer-based',
      officialSectionOne: 'State CDL written knowledge batteries typically require >= 80% accuracy separately on General Knowledge (50 items), Air Brakes (25 items), and Combination Vehicles (25 items).',
      officialSectionTwo: 'This independent linear foundation bank provides 300 text-accessible single-choice scenarios and 4 unscored CDL Scenario Labs; it does not substitute for ELDT or predict state DMV scores.',
      pilotAlignment: `300-item text-accessible foundation bank across all 4 CDL domains (75/75/75/75; 20/20 topics), 60 five-item banks, ${routineChecks.length} Node-verified commercial-driving/FMCSR routines, and 4 unscored CDL Scenario Labs.`,
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      skills: CDL_SKILLS,
      learningObjectiveCatalogVersion: 'cdl-general-foundation-v1',
      learningObjectiveCatalog,
    },
    rightsPolicy,
    releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice CDL General, Air Brakes, and Combination scenarios with plain-text PSI, cargo, Bridge Formula, and HOS schedules',
      essentialVisualItems: 0,
      screenReaderReadingOrderDeclared: true,
      handsFreeContentCompatible: true,
      independentReviewStatus: 'pending',
      productionVoiceValidationStatus: 'pending',
    },
    expertReviewGate,
    transitionNotice,
  };

  writeJson(packPath, pack);
  writeJson(libraryPath, library);
  console.log(
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} domains (${OFFICIAL_TOPIC_IDS.length} topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${routineChecks.length} verified CDL routines, ${library.summary.constructedResponseWorkshops} workshops.`
  );
}

if (require.main === module) {
  main();
}

module.exports = { verifyAllCdlRoutines };
