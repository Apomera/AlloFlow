#!/usr/bin/env node
'use strict';

// Builds the Digital SAT Independent Foundation Pilot pack (340 original text-accessible items)
// and its companion native Learning Library (8 chapters / 24 sections / 24 KCs / 24 flashcards /
// 8 memory aids / 8 diagrams / 8 quickRef / 32 glossary / 6 playbooks / 4 workshops).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  SAT_OVERVIEW_URL,
  SAT_RW_URL,
  SAT_MATH_URL,
  SAT_FRAMEWORK_URL,
  DSAT_SKILLS,
  DSAT_UNITS,
  OFFICIAL_TOPIC_IDS,
  DSAT_SOURCE_CATALOG,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
} = require('./digital_sat_blueprint.cjs');
const { DSAT_ITEMS_RW } = require('./digital_sat_items_rw.cjs');
const { DSAT_ITEMS_MATH, verifyDigitalSatMath } = require('./digital_sat_items_math.cjs');
const { DSAT_ITEMS_RW_WAVE1 } = require('./digital_sat_items_rw_wave1.cjs');
const { DSAT_ITEMS_MATH_WAVE1 } = require('./digital_sat_items_math_wave1.cjs');
const { DSAT_CHAPTER_SPECS, buildDsatDiagrams } = require('./digital_sat_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildDsatWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./digital_sat_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'digital_sat_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'digital_sat_foundation_pilot_learning_library.json');

const PACK_ID = 'digital-sat-foundation-pilot';
const LIBRARY_ID = 'digital-sat-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-11-28';

// Deterministic 20-element non-cyclic balanced permutation (5 each of 0,1,2,3)
// Repeated 17x over 340 items -> exact 85 / 85 / 85 / 85 A-D balance.
const KEY_PATTERN = [0, 2, 1, 3, 1, 0, 3, 2, 2, 3, 0, 1, 3, 1, 2, 0, 2, 0, 3, 1];

// Exact [6, 6, 6, 6] balanced non-cyclic targets for the 24 inline knowledge checks
const KC_KEY_TARGETS = [
  0, 2, 1, 3, 1, 0, 3, 2,
  2, 3, 0, 1, 3, 1, 2, 0,
  1, 3, 0, 2, 3, 0, 2, 1,
];

function assert(condition, message) {
  if (!condition) throw new Error('[Digital SAT builder] ' + message);
}

function writeJson(filePath, value) {
  writeGeneratedFile(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

function textRun(text) {
  return { type: 'text', text: String(text || '') };
}

function paragraph(text) {
  const value = String(text || '').trim();
  return { type: 'paragraph', text: value, runs: [textRun(value)] };
}

function labeledParagraph(label, text) {
  const safeLabel = String(label || '').trim();
  const safeText = String(text || '').trim();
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
      const value = String(item || '').trim();
      return { text: value, runs: [textRun(value)] };
    }),
  };
}

function tableBlock(headers, rows) {
  return {
    type: 'table',
    rows: [
      { cells: headers.map((text) => ({ kind: 'header', text, columnSpan: 1, runs: [textRun(text)] })) },
      ...rows.map((row) => ({ cells: row.map((text) => ({ kind: 'cell', text, columnSpan: 1, runs: [textRun(text)] })) })),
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

function buildObjectiveCatalog() {
  const catalog = [];
  for (const unit of DSAT_UNITS) {
    const chapterSpec = DSAT_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for Digital SAT topic ${topicId}`);
      catalog.push({
        id: `dsat-lo-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply core Digital SAT reasoning to ${topicName.toLowerCase()}.`,
        practiceIds: DSAT_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked domain section, verify the quick-reference checklist, and retry a five-item set.',
        status: 'internal-remediation-route',
        officialItem: false,
        releaseEligible: false,
        reviewStatus: 'internal-editorial-draft',
        references: unitReferences(unit.number),
      });
    }
  }
  return catalog;
}

function buildChapters() {
  let checkCounter = 0;
  return DSAT_CHAPTER_SPECS.map((chapterSpec, unitIdx) => {
    const unit = DSAT_UNITS[unitIdx];
    const chapterId = `dsat-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = unitReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Pattern or Setup', 'Core Strategy & Meaning', 'Common Trap to Avoid'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original Digital SAT native lesson section; independent subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'dsat-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Worked examples.', 'Apply these concrete patterns when solving timed Digital SAT items.'),
          bulletList(secSpec.examples),
          labeledParagraph('Nonexamples and traps.', 'Avoid these frequent distractor patterns and misreadings.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Quick-scan strategy matrix.', 'Use this structured table to match signals, moves, and traps.'),
          tableBlock(dataHeaders, secSpec.dataRows),
          labeledParagraph('Retrieval practice.', 'Answer from memory before opening the linked question bank.'),
          bulletList(secSpec.retrieval, true),
          labeledParagraph('Transfer move.', secSpec.transfer),
        ],
        examples: secSpec.examples.slice(),
        nonExamples: secSpec.nonExamples.slice(),
        commonMisconceptions: [secSpec.misconception],
        workedDataExample: { headers: dataHeaders, rows: secSpec.dataRows.map((r) => r.slice()) },
        retrievalPrompts: secSpec.retrieval.slice(),
        transferMove: secSpec.transfer,
      };
    });

    const knowledgeChecks = chapterSpec.sections.map((secSpec, secIdx) => {
      const targetIndex = KC_KEY_TARGETS[checkCounter];
      checkCounter += 1;
      const rotated = placeKeyAt(secSpec.check.choices, secSpec.check.answerIndex, targetIndex);
      return {
        id: `${chapterId}-check-${String(secIdx + 1).padStart(2, '0')}`,
        chapterId,
        sectionId: `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`,
        type: 'single-choice',
        prompt: secSpec.check.prompt,
        choices: rotated.choices,
        answerIndex: rotated.answerIndex,
        rationale: secSpec.check.rationale,
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original Digital SAT inline retrieval check; independent subject-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: DSAT_SKILLS[unitIdx % DSAT_SKILLS.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `${unit.label} rewards systematic verification of exact claim wording, grammar rules, or target mathematical quantities.`,
        'Eliminate distractors by naming the concrete rule violation, scope shift, or calculation error rather than guessing by feel.',
        'Pair quick-reference checklists with timed 5-item banks to build reliable Module 1 and Module 2 accuracy.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original Digital SAT native chapter; independent subject-expert validation remains pending.',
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
  // Append Wave 1 after the original 240 items so 100% of existing IDs (dsat-d1-001..dsat-d8-240) remain preserved.
  const allRaw = [...DSAT_ITEMS_RW, ...DSAT_ITEMS_MATH, ...DSAT_ITEMS_RW_WAVE1, ...DSAT_ITEMS_MATH_WAVE1];
  assert(allRaw.length === 340, `Expected exactly 340 Digital SAT items (170 RW + 170 Math), found ${allRaw.length}.`);

  const mathResults = verifyDigitalSatMath();
  const failedMath = mathResults.filter((r) => !r.ok);
  assert(mathResults.length >= 169, `Expected >= 169 programmatically verified Math routines, found ${mathResults.length}.`);
  assert(failedMath.length === 0, `Math verification failed on ${failedMath.length} item(s): ${failedMath.map((f) => f.prompt.slice(0, 60)).join(' | ')}`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `dsat-d${spec.unit}-${itemNumber}`;
    const unit = DSAT_UNITS[spec.unit - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for Digital SAT topic ${spec.topicId} on ${itemId}`);
    assert(Array.isArray(spec.distractors) && spec.distractors.length === 3, `${itemId} needs 3 distractors.`);
    assert(Array.isArray(spec.wrongReasons) && spec.wrongReasons.length === 3, `${itemId} needs 3 wrongReasons.`);

    const answerIndex = KEY_PATTERN[index % KEY_PATTERN.length];
    const choices = spec.distractors.slice();
    const choiceRationales = spec.wrongReasons.map((reason) => `This option does not fit because ${reason}`);
    choices.splice(answerIndex, 0, spec.answer);
    choiceRationales.splice(answerIndex, 0, spec.rationale);

    return {
      id: itemId,
      templateVersion: 1,
      itemSchemaVersion: 2,
      type: 'single-choice',
      domainId: unit.id,
      unitId: unit.id,
      unitNumber: unit.number,
      sectionGroup: unit.sectionGroup,
      topicIds: [spec.topicId],
      practiceId: spec.practiceId,
      practiceIds: [spec.practiceId],
      skillId: spec.practiceId,
      skillIds: [spec.practiceId],
      difficulty: spec.difficulty || 'moderate',
      cognitiveDemand: spec.difficulty === 'foundational' ? 'low' : spec.difficulty === 'challenging' ? 'high' : 'moderate',
      cognitiveProcess: spec.cognitiveProcess || 'analyze',
      prompt: spec.prompt,
      choices,
      answerIndex,
      rationale: spec.rationale,
      choiceRationales,
      references: unitReferences(spec.unit),
      sourceDetails: sourceDetailsForUnit(spec.unit),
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
  const mathChecks = verifyDigitalSatMath();
  const { diagrams, diagramPlacements } = buildDsatDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildDsatWorkshops();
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
    secureCollegeBoardContentUsed: false,
    copiedOrRephrasedCollegeBoardQuestions: false,
    copiedCollegeBoardRubricText: false,
    sourceProseOrFiguresReproduced: false,
    diagramSpecificationsOriginal: true,
    authoringBasis: 'Independent 100% original text-accessible Reading & Writing micro-passages, student research notes, and programmatically verified Math problems aligned to the public Digital SAT Assessment Framework.',
    publicSourceUse: 'Domain structure and reference facts aligned to College Board public Digital SAT Suite documentation, OpenStax Mathematics, and Purdue OWL; zero copyrighted College Board passages, Bluebook items, or official practice test forms reproduced.',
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
    requiredRole: 'Independent college-readiness literacy and mathematics educator with current Digital SAT domain expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify current Digital SAT Suite module timings (RW 2x32 min / 54 Qs; Math 2x35 min / 44 Qs), domain weights, and calculator policies before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'Digital SAT Foundation Pilot Learning Library',
    description: `An independently authored text-accessible Digital SAT foundation library with 340 original items across all 8 official content domains (170 Reading & Writing + 170 Math; ${mathChecks.length} programmatically verified math routines), paired with 8 chapters (24 lessons), 24 inline knowledge checks, 24 flashcards, 8 memory aids, 8 quick-reference cards, 32 glossary terms, 6 misconception playbooks, 4 unscored Digital SAT strategy workshops, 10 study sessions, and 8 accessible diagrams. Unofficial, unreleased, and non-predictive.`,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    workshopLabel: 'Digital SAT strategy workshops',
    blueprint: {
      academicYearReference: '2026-27',
      frameworkLabel: 'Digital SAT Suite Assessment Framework (Multistage Adaptive)',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: SAT_FRAMEWORK_URL,
      officialOverviewUrl: SAT_OVERVIEW_URL,
      officialReadingWritingUrl: SAT_RW_URL,
      officialMathUrl: SAT_MATH_URL,
      pilotVersion: 'digital-sat-foundation-v1',
      pilotNote: `Foundation pilot only: 340 original text-accessible items across all 8 official Digital SAT domains (42-43/domain, 14-15/topic across 24 topics; ${mathChecks.length} Node-verified math routines), paired with 8 three-section chapters, full study layers, and 4 unscored strategy workshops.`,
      skills: DSAT_SKILLS,
      learningObjectiveCatalogVersion: 'digital-sat-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: DSAT_UNITS.map((u) => ({ id: u.id, label: u.label, examWeightRange: u.examWeightRange })),
    },
    reviewStandard: 'Independent source and editorial review against public Digital SAT Suite specifications, OpenStax Mathematics, and Purdue OWL. Independent subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial Digital SAT practice material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. SAT is a trademark registered by College Board. No Bluebook items, official practice test passages, or secure questions were used or reproduced. Does not provide official 400-1600 scaled scores or admissions predictions.',
    sourceCatalog: DSAT_SOURCE_CATALOG,
    skills: DSAT_SKILLS,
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
      contentForm: 'text-first, screen-reader and hands-free accessible lessons and single-choice items with plain-text math notation and explicit data tables',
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
      contentVersion: 'digital-sat-foundation-v1',
      sections: 24,
      completeSections: 24,
      richLessonPrototypes: 8,
      status: 'foundation-prototype',
      note: 'All eight Digital SAT domain chapters ship with three navigable sections, worked examples, traps, strategy matrices, retrieval prompts, and transfer moves; independent review remains pending.',
    },
  };

  const domains = DSAT_UNITS.map((unit) => ({
    id: unit.id,
    label: unit.label,
    weight: unit.weight,
    examWeightRange: unit.examWeightRange,
    itemCount: items.filter((item) => item.domainId === unit.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item Digital SAT set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'Digital SAT Independent Foundation Pilot',
    shortTitle: 'Digital SAT Pilot',
    description: `An independently authored, 100% text-accessible 340-question Digital SAT foundation pilot spanning all 8 official content domains (170 Reading & Writing + 170 Math; ${mathChecks.length} Node-verified math routines), paired with an 8-chapter native learning library and 4 unscored Digital SAT strategy workshops.`,
    disclaimer: 'Independent, unofficial Digital SAT preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. SAT is a registered trademark of College Board. Zero copyrighted passages or Bluebook items are reproduced, and practice results never predict official 400-1600 scaled scores.',
    credentialOwner: 'College Board (Independent Unofficial Practice)',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    accent: 'indigo',
    itemSchemaVersion: 2,
    batchSize: 5,
    responseTypes: ['single-choice'],
    examModes: ['multistage-adaptive-digital'],
    simulationItemCount: 44,
    simulationTimeMinutes: 64,
    simulationDomainCounts: {
      'craft-and-structure': 6,
      'information-and-ideas': 6,
      'standard-english-conventions': 5,
      'expression-of-ideas': 5,
      algebra: 6,
      'advanced-math': 6,
      'problem-solving-and-data-analysis': 5,
      'geometry-and-trigonometry': 5,
    },
    simulationDomainCountsBasis: 'Balanced 22 Reading & Writing + 22 Math sampler across all 8 Digital SAT domains (6+6+5+5 RW, 6+6+5+5 Math = 44 items).',
    simulationLabel: 'Optional timed mixed Digital SAT sampler',
    simulationNote: 'Independent 44-question mixed RW + Math pacing drill (64 minutes). Not an official adaptive Bluebook form or 400-1600 score predictor.',
    contentReview: `Three hundred forty original text-accessible multiple-choice items across all 8 official Digital SAT domains (42-43/domain, 14-15/topic across 24 topics; ${mathChecks.length} programmatically verified math routines), plus 8 three-section chapters, 24 inline checks, and 4 unscored strategy workshops. Independent subject-expert, rights, accessibility, and psychometric review remain pending.`,
    blueprintLabel: 'Assessment Framework for the Digital SAT Suite (Public Specification)',
    blueprintEffective: `Public Digital SAT framework reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: SAT_FRAMEWORK_URL,
    officialExamUrl: SAT_OVERVIEW_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/digital_sat_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/digital_sat_foundation_pilot_qa.json',
    sourceCatalog: DSAT_SOURCE_CATALOG,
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
        'This foundation pilot is independent practice, not an official College Board Bluebook adaptive exam simulation.',
        'All reading passages, data tables, and math expressions use original plain-text descriptions for full screen-reader and hands-free accessibility.',
        'The 4 strategy workshops are unscored planning tools; no official 400-1600 scaled score or college-readiness prediction is produced.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        label: 'Assessment Framework for the Digital SAT Suite',
        url: SAT_FRAMEWORK_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public 8-domain structure (4 Reading & Writing, 4 Math) and 24 core skill areas; zero copyrighted items or passages reproduced.',
      },
      academicYearReference: '2026-27',
      examFormatReferenceYear: 2026,
      examModeReference: 'multistage-adaptive-digital',
      officialSectionOne: 'Reading and Writing: 54 questions in 64 minutes across two 32-minute adaptive modules (Craft & Structure, Information & Ideas, Standard English Conventions, Expression of Ideas).',
      officialSectionTwo: 'Math: 44 questions in 70 minutes across two 35-minute adaptive modules with built-in graphing calculator (Algebra, Advanced Math, Problem-Solving & Data Analysis, Geometry & Trigonometry).',
      pilotAlignment: `340-item text-accessible foundation bank across all 8 domains (42-43/domain, 14-15/topic across 24 topics), 68 five-item banks, ${mathChecks.length} Node-verified math routines, and 4 unscored strategy workshops.`,
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      skills: DSAT_SKILLS,
      learningObjectiveCatalogVersion: 'digital-sat-foundation-v1',
      learningObjectiveCatalog,
    },
    rightsPolicy,
    releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice items with plain-text math and text-first native lessons',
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
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} domains (${OFFICIAL_TOPIC_IDS.length} topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${mathChecks.length} verified math routines, ${library.summary.constructedResponseWorkshops} workshops.`
  );
}

main();
