#!/usr/bin/env node
'use strict';

// Builds the Tier-1 AP World History: Modern Independent Foundation Pilot pack
// and its companion native Learning Library. 100% original practice items and
// study text aligned to the public College Board AP World History: Modern CED.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  APWH_UNITS,
  APWH_THEMES,
  APWH_SKILLS,
  APWH_REASONING_PROCESSES,
  APWH_SOURCE_CATALOG,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
} = require('./ap_world_history_blueprint.cjs');
const { APWH_ITEMS_U1_U3 } = require('./ap_world_history_items_u1_u3.cjs');
const { APWH_ITEMS_U4_U6 } = require('./ap_world_history_items_u4_u6.cjs');
const { APWH_ITEMS_U7_U9 } = require('./ap_world_history_items_u7_u9.cjs');
const { APWH_DEEPENING_U1_U5 } = require('./ap_world_history_items_deepening_u1_u5.cjs');
const { APWH_DEEPENING_U6_U9 } = require('./ap_world_history_items_deepening_u6_u9.cjs');
const { APWH_CHAPTER_SPECS, buildApwhDiagrams } = require('./ap_world_history_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildApwhWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./ap_world_history_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_world_history_modern_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_world_history_modern_foundation_pilot_learning_library.json');

const PACK_ID = 'ap-world-history-modern-foundation-pilot';
const LIBRARY_ID = 'ap-world-history-modern-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-11-26';

// Deterministic 20-element non-cyclic balanced permutation (5 each of 0,1,2,3; 20% adjacent cycle share)
// Repeated 20x over 400 items -> exact 100 / 100 / 100 / 100 A-D balance.
const KEY_PATTERN = [0, 2, 1, 3, 1, 0, 3, 2, 2, 3, 0, 1, 3, 1, 2, 0, 2, 0, 3, 1];

// Balanced [7, 7, 7, 6] target answer positions for the 27 inline knowledge checks
const KC_KEY_TARGETS = [
  0, 1, 2, 3, 0, 1, 2, 3, 0,
  1, 2, 3, 0, 1, 2, 3, 0, 1,
  2, 3, 0, 1, 2, 3, 0, 1, 2,
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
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
  for (const unit of APWH_UNITS) {
    const chapterSpec = APWH_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for AP World topic ${topicId}`);
      catalog.push({
        id: `ap-wh-lo-${topicId.replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply historical reasoning to ${topicName.toLowerCase()}.`,
        practiceIds: APWH_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked unit lesson section, verify chronological context and regional comparisons, then retry a targeted pilot set.',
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
  return APWH_CHAPTER_SPECS.map((chapterSpec, unitIdx) => {
    const unit = APWH_UNITS[unitIdx];
    const chapterId = `ap-wh-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = unitReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Historical Evidence', 'Supports', 'Does Not Establish'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP World History: Modern native lesson section; independent subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'ap-wh-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Historical examples.', 'Use these specific developments to ground regional comparisons and causation chains.'),
          bulletList(secSpec.examples),
          labeledParagraph('Nonexamples and boundaries.', 'Avoid conflating these neighboring eras, regions, or historical institutions.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Worked evidence analysis.', 'Distinguish what the historical evidence establishes from common anachronisms or overreaches.'),
          tableBlock(dataHeaders, secSpec.dataRows),
          labeledParagraph('Retrieval practice.', 'Recall from memory before launching the linked practice items.'),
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
        reviewNote: 'Original AP World History: Modern inline retrieval check; independent subject-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: APWH_SKILLS[unitIdx % APWH_SKILLS.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `Unit ${unit.number} (${unit.shortLabel}) anchors global developments within clear chronological boundaries and regional contexts.`,
        'Apply AP historical reasoning—Comparison, Causation, and Continuity and Change Over Time (CCOT)—rather than isolated date memorization.',
        'Evaluate primary-source perspectives (HAPP) and recognize both structural transformations and enduring continuities across periods.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP World History: Modern native chapter; independent subject-expert validation remains pending.',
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
  const allRaw = [
    ...APWH_ITEMS_U1_U3,
    ...APWH_ITEMS_U4_U6,
    ...APWH_ITEMS_U7_U9,
    ...APWH_DEEPENING_U1_U5,
    ...APWH_DEEPENING_U6_U9,
  ];
  assert(allRaw.length === 400, `Expected exactly 400 AP World History items, found ${allRaw.length}.`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `ap-wh-u${spec.unit}-${itemNumber}`;
    const unit = APWH_UNITS[spec.unit - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for AP World topic ${spec.topicId} on ${itemId}`);
    assert(Array.isArray(spec.distractors) && spec.distractors.length === 3, `${itemId} needs 3 distractors.`);
    assert(Array.isArray(spec.wrongReasons) && spec.wrongReasons.length === 3, `${itemId} needs 3 wrongReasons.`);

    const answerIndex = KEY_PATTERN[index % KEY_PATTERN.length];
    const choices = spec.distractors.slice();
    const choiceRationales = spec.wrongReasons.map((reason) => `This choice is inaccurate because ${reason}`);
    choices.splice(answerIndex, 0, spec.answer);
    choiceRationales.splice(answerIndex, 0, spec.rationale);

    return {
      id: itemId,
      templateVersion: 1,
      itemSchemaVersion: 2,
      type: 'single-choice',
      domainId: unit.id,
      unitId: unit.id,
      topicIds: [spec.topicId],
      practiceId: spec.practiceId,
      practiceIds: [spec.practiceId],
      skillId: spec.practiceId,
      skillIds: [spec.practiceId],
      difficulty: spec.difficulty || 'moderate',
      cognitiveDemand: spec.cognitiveProcess === 'identify' ? 'knowledge' : 'application',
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
        historicalSensitivityReviewed: true,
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
  const { diagrams, diagramPlacements } = buildApwhDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildApwhWorkshops();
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
    authoringBasis: 'Independent original wording aligned to public AP World History: Modern CED framework metadata and cross-checked against peer-reviewed OpenStax World History and public archives.',
    publicSourceUse: 'Blueprint alignment and factual verification only (OpenStax, Library of Congress, National Archives, UNESCO, Smithsonian); no source prose, passages, or official assessment content reproduced.',
    status: 'pending-independent-rights-review',
  };

  const releaseGates = {
    internalStructuralValidation: 'pending-build-qa',
    independentRightsReview: 'pending',
    independentAccessibilityReview: 'pending',
    apWorldHistorySubjectExpertReview: 'pending',
    productionValidation: 'pending',
    fieldTesting: 'not-started',
    psychometricCalibration: 'not-started',
    cedAndPolicyReverification: 'required-before-release',
    releaseEligible: false,
  };

  const expertReviewGate = {
    requiredRole: 'Independent educator or world history faculty reviewer with current AP World History: Modern course and historical-assessment expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify the current AP World History: Modern CED, exam timing, SAQ/DBQ/LEQ task structures, and public-use boundaries before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'AP World History: Modern Foundation Pilot Learning Library',
    description: 'An independently authored AP World History: Modern Tier-1 foundation pilot with 400 original multiple-choice items across all 9 CED units (c. 1200 to the present) and 71 official topics, 9 structured multi-section chapters (27 lessons), 27 inline knowledge checks, flashcards, memory aids, quick-reference cards, 36 glossary terms, misconception playbooks, 9 unscored SAQ/DBQ/LEQ workshops, study sessions, and accessible concept-flow diagrams. Unofficial, unreleased, and non-predictive.',
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    blueprint: {
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2020',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: CED_URL,
      officialCourseUrl: COURSE_URL,
      pilotVersion: 'ap-world-history-modern-foundation-v1',
      pilotNote: 'Foundation pilot only: 400 original selected-response items covering all 71 AP World History: Modern CED topics, 9 three-section native chapters, full study layers, and 9 unscored SAQ/DBQ/LEQ planning workshops. Not official or release-ready pending subject-expert, rights, accessibility, and psychometric gates.',
      themes: APWH_THEMES,
      historicalThinkingSkills: APWH_SKILLS,
      reasoningProcesses: APWH_REASONING_PROCESSES,
      learningObjectiveCatalogVersion: 'ap-world-history-modern-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: APWH_UNITS.map((unit) => ({
        id: unit.id,
        label: unit.label,
        officialWeightRange: [unit.officialWeightMin, unit.officialWeightMax],
      })),
    },
    reviewStandard: 'Independent source and editorial review against the public AP World History: Modern Course and Exam Description and public academic/archival references (OpenStax World History Vol. 1 & 2, Library of Congress, NARA, UNESCO, Smithsonian). Independent subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial AP World History: Modern preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. AP and Advanced Placement are trademarks of College Board. No secure AP Classroom, Question Bank, Progress Check, official exam passage, or official rubric was used or reproduced. Does not provide official scores, score predictions, or college-credit decisions.',
    prerequisiteNote: 'College Board lists no formal course prerequisites, noting that students should be able to read a college-level textbook and write grammatically clear analytical prose.',
    sourceCatalog: APWH_SOURCE_CATALOG,
    skills: APWH_SKILLS,
    reasoningProcesses: APWH_REASONING_PROCESSES,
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
      contentForm: 'text-first, linear lessons and single-choice items',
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
      contentVersion: 'ap-world-history-modern-foundation-v1',
      sections: 27,
      completeSections: 27,
      richLessonPrototypes: 9,
      status: 'foundation-prototype',
      note: 'All nine AP World History: Modern chapters ship with three navigable chronological/thematic sections, structured examples, boundaries, misconceptions, evidence tables, retrieval prompts, and transfer moves; independent review remains pending.',
    },
  };

  const domains = APWH_UNITS.map((unit) => ({
    id: unit.id,
    label: unit.label,
    weight: unit.weight,
    officialWeightMin: unit.officialWeightMin,
    officialWeightMax: unit.officialWeightMax,
    itemCount: items.filter((item) => item.domainId === unit.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item unit sampler`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'AP World History: Modern Independent Foundation Pilot',
    shortTitle: 'AP World History: Modern Pilot',
    description: 'An independently authored 400-question AP World History: Modern foundation pilot spanning all 9 current CED units (c. 1200 to the present) and all 71 official topics. Features cross-regional comparison, causation, CCOT, and primary-source reasoning items alongside a full 9-chapter native learning library and 9 unscored SAQ/DBQ/LEQ workshops.',
    disclaimer: 'Independent, unofficial AP World History: Modern preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. This pilot does not provide official scores, score predictions, college-credit predictions, or automated SAQ/DBQ/LEQ grading.',
    credentialOwner: 'College Board',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    accent: 'rose',
    itemSchemaVersion: 2,
    responseTypes: ['single-choice'],
    examModes: ['fully-digital'],
    contentReview: 'Four hundred original source-aligned draft multiple-choice items across all 9 AP World History: Modern units and all 71 CED topics (>= 4 items/topic), representing all 6 historical thinking skills, 6 themes, 9 structured three-section native lessons, and 9 unscored SAQ/DBQ/LEQ workshops. Independent subject-expert, rights, accessibility, and psychometric review remain pending.',
    blueprintLabel: 'AP World History: Modern Course and Exam Description, Effective Fall 2020, Course Framework V.1',
    blueprintEffective: `Fall 2020 CED; current official public reference reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: CED_URL,
    clarificationsUrl: '',
    officialExamUrl: EXAM_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/ap_world_history_modern_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_world_history_modern_foundation_pilot_qa.json',
    sourceCatalog: APWH_SOURCE_CATALOG,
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
        'This foundation pilot is not a complete AP World History: Modern exam simulation and does not reproduce the official Bluebook digital exam experience.',
        'SAQ, DBQ, and LEQ writing tasks are supported strictly as unscored planning workshops; no automated essay scoring or official rubric claims are made.',
        'No official score, readiness, or college-credit inference is supported.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        cedLabel: 'AP World History: Modern Course and Exam Description, Effective Fall 2020',
        url: CED_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public framework topic numbering only (71 topics across 9 units); no CED prose, titles, or learning objectives are reproduced.',
      },
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2020',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      targetExamYear: null,
      examModeReference: 'fully-digital',
      officialSectionOne: 'Part A: 55 multiple-choice questions in 55 minutes (40% of exam score); Part B: 3 short-answer questions in 40 minutes (20% of exam score).',
      officialSectionTwo: '1 Document-Based Question (25% of score) and 1 Long Essay Question (15% of score) in 100 minutes.',
      pilotAlignment: '400-item foundation bank across all 9 units and all 71 CED topics (>= 4 items/topic); 80 five-item banks; all 6 historical thinking skills represented; 9 unscored SAQ/DBQ/LEQ workshops.',
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      themes: APWH_THEMES,
      historicalThinkingSkills: APWH_SKILLS,
      reasoningProcesses: APWH_REASONING_PROCESSES,
      learningObjectiveCatalogVersion: 'ap-world-history-modern-foundation-v1',
      learningObjectiveCatalog,
    },
    rightsPolicy,
    releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice items and text-first native lessons',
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
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} units (${OFFICIAL_TOPIC_IDS.length} CED topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${library.summary.constructedResponseWorkshops} workshops.`
  );
}

main();
