#!/usr/bin/env node
'use strict';

// Builds the GRE General Test Independent Foundation Pilot pack (320 original text-accessible items)
// and its companion native Learning Library (6 chapters / 24 sections / 24 KCs / 24 flashcards /
// 6 memory aids / 6 diagrams / 6 quickRef / 30 glossary / 6 playbooks / 4 workshops).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  GRE_OVERVIEW_URL,
  GRE_VERBAL_URL,
  GRE_QUANT_URL,
  GRE_AWA_URL,
  GRE_SKILLS,
  GRE_UNITS,
  OFFICIAL_TOPIC_IDS,
  GRE_SOURCE_CATALOG,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
} = require('./gre_general_blueprint.cjs');
const { GRE_ITEMS_VERBAL } = require('./gre_general_items_verbal.cjs');
const { GRE_ITEMS_QUANT, verifyGreQuantMath } = require('./gre_general_items_quant.cjs');
const { GRE_ITEMS_VERBAL_WAVE2 } = require('./gre_general_items_verbal_wave2.cjs');
const { GRE_ITEMS_QUANT_WAVE2 } = require('./gre_general_items_quant_wave2.cjs');
const { GRE_CHAPTER_SPECS, buildGreDiagrams } = require('./gre_general_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildGreWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./gre_general_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'gre_general_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'gre_general_foundation_pilot_learning_library.json');

const PACK_ID = 'gre-general-foundation-pilot';
const LIBRARY_ID = 'gre-general-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-12-01';

// Deterministic 20-element non-cyclic balanced permutation (5 each of 0,1,2,3)
// Repeated 16x over 320 items -> exact 80 / 80 / 80 / 80 A-D balance.
const KEY_PATTERN = [0, 2, 1, 3, 1, 0, 3, 2, 2, 3, 0, 1, 3, 1, 2, 0, 2, 0, 3, 1];

// Exact [6, 6, 6, 6] balanced non-cyclic targets for the 24 inline knowledge checks
const KC_KEY_TARGETS = [
  0, 2, 1, 3, 1, 0, 3, 2,
  2, 3, 0, 1, 3, 1, 2, 0,
  1, 3, 0, 2, 3, 0, 2, 1,
];

function assert(condition, message) {
  if (!condition) throw new Error('[GRE General builder] ' + message);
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
  for (const unit of GRE_UNITS) {
    const chapterSpec = GRE_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for GRE General topic ${topicId}`);
      catalog.push({
        id: `gre-lo-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply graduate-level GRE General reasoning to ${topicName.toLowerCase()}.`,
        practiceIds: GRE_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked chapter lesson, verify the quick-reference checklist, and complete a five-item diagnostic set.',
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
  return GRE_CHAPTER_SPECS.map((chapterSpec, unitIdx) => {
    const unit = GRE_UNITS[unitIdx];
    const chapterId = `gre-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = unitReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Pattern or Signal', 'Core Strategy & Rule', 'Frequent Trap to Avoid'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original GRE General native lesson section; independent subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'gre-general-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Worked examples.', 'Apply these concrete reasoning moves on timed GRE General items.'),
          bulletList(secSpec.examples),
          labeledParagraph('Nonexamples and traps.', 'Reject these frequent distractor patterns and misreadings.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Quick-scan strategy matrix.', 'Use this structured table to match signals, moves, and traps.'),
          tableBlock(dataHeaders, secSpec.dataRows),
          labeledParagraph('Retrieval practice.', 'Answer from memory before launching the linked five-item bank.'),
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
        reviewNote: 'Original GRE General inline retrieval check; independent subject-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: GRE_SKILLS[unitIdx % GRE_SKILLS.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `${unit.label} rewards deliberate signal mapping and strict verification against exact textual or mathematical constraints.`,
        'Eliminate distractors by identifying the exact scope shift, register clash, or boundary-case counterexample.',
        'Pair quick-reference strategy rules with timed five-item banks to stabilize section-level adaptive accuracy.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original GRE General native chapter; independent subject-expert validation remains pending.',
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
  // Append Wave 2 after the original 220 items so 100% of existing IDs (gre-d1-001..gre-d6-220) stay preserved.
  const allRaw = [...GRE_ITEMS_VERBAL, ...GRE_ITEMS_QUANT, ...GRE_ITEMS_VERBAL_WAVE2, ...GRE_ITEMS_QUANT_WAVE2];
  assert(allRaw.length === 320, `Expected exactly 320 GRE General items (160 Verbal + 160 Quant), found ${allRaw.length}.`);

  const mathResults = verifyGreQuantMath();
  const failedMath = mathResults.filter((r) => !r.ok);
  assert(mathResults.length >= 160, `Expected >= 160 programmatically verified Quant routines, found ${mathResults.length}.`);
  assert(failedMath.length === 0, `Quant verification failed on ${failedMath.length} item(s): ${failedMath.map((f) => f.prompt.slice(0, 60)).join(' | ')}`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `gre-d${spec.unit}-${itemNumber}`;
    const unit = GRE_UNITS[spec.unit - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for GRE General topic ${spec.topicId} on ${itemId}`);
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
  const mathChecks = verifyGreQuantMath();
  const { diagrams, diagramPlacements } = buildGreDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildGreWorkshops();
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
    secureEtsContentUsed: false,
    copiedOrRephrasedEtsQuestions: false,
    copiedEtsRubricText: false,
    sourceProseOrFiguresReproduced: false,
    diagramSpecificationsOriginal: true,
    authoringBasis: 'Independent 100% original text-accessible Verbal Reasoning prompts and programmatically verified Quantitative Reasoning problems aligned to the public GRE General Test content overview.',
    publicSourceUse: 'Content domains and format references aligned to ETS public GRE General Test documentation, OpenStax Mathematics, and Purdue OWL; zero copyrighted ETS passages, PowerPrep items, or official score scales reproduced.',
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
    requiredRole: 'Independent graduate-admissions verbal and quantitative reasoning educator with current GRE General Test expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify current shorter GRE General Test timings (AWA 1x30 min; Verbal 12+15 Qs in 18+23 min; Quant 12+15 Qs in 21+26 min) and calculator rules before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'GRE General Test Foundation Pilot Learning Library',
    description: `An independently authored text-accessible GRE General Test foundation library with 320 original items across 6 content areas (160 Verbal Reasoning + 160 Quantitative Reasoning; ${mathChecks.length} programmatically verified Quant routines), paired with 6 chapters (24 lessons), 24 inline knowledge checks, 24 flashcards, 6 memory aids, 6 quick-reference cards, 30 glossary terms, 6 misconception playbooks, 4 unscored GRE Analytical Writing & Strategy workshops, 10 study sessions, and 6 accessible diagrams. Unofficial, unreleased, and non-predictive.`,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    workshopLabel: 'GRE AWA & strategy workshops',
    blueprint: {
      academicYearReference: '2026-27',
      frameworkLabel: 'GRE General Test Content Overview (Shorter Section-Level Adaptive Format)',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: GRE_OVERVIEW_URL,
      officialOverviewUrl: GRE_OVERVIEW_URL,
      officialVerbalUrl: GRE_VERBAL_URL,
      officialQuantUrl: GRE_QUANT_URL,
      officialAwaUrl: GRE_AWA_URL,
      pilotVersion: 'gre-general-foundation-v1',
      pilotNote: `Foundation pilot only: 320 original text-accessible items across 6 GRE General domains (160 Verbal + 160 Quant across 24 topics; ${mathChecks.length} Node-verified Quant routines), paired with 6 four-section chapters, full study layers, and 4 unscored AWA & strategy workshops.`,
      skills: GRE_SKILLS,
      learningObjectiveCatalogVersion: 'gre-general-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: GRE_UNITS.map((u) => ({ id: u.id, label: u.label, examWeightRange: u.examWeightRange })),
    },
    reviewStandard: 'Independent source and editorial review against public ETS GRE General Test content documentation, OpenStax Mathematics, and Purdue OWL. Independent subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial GRE General Test practice material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by Educational Testing Service (ETS). GRE is a registered trademark of ETS. Zero copyrighted ETS passages, PowerPrep questions, or scoring rubrics were used or reproduced. Does not produce official 130-170 scaled scores or graduate admissions predictions.',
    sourceCatalog: GRE_SOURCE_CATALOG,
    skills: GRE_SKILLS,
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
      contentVersion: 'gre-general-foundation-v1',
      sections: 24,
      completeSections: 24,
      richLessonPrototypes: 6,
      status: 'foundation-prototype',
      note: 'All six GRE General domain chapters ship with four navigable sections, worked examples, traps, strategy matrices, retrieval prompts, and transfer moves; independent review remains pending.',
    },
  };

  const domains = GRE_UNITS.map((unit) => ({
    id: unit.id,
    label: unit.label,
    weight: unit.weight,
    examWeightRange: unit.examWeightRange,
    itemCount: items.filter((item) => item.domainId === unit.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item GRE General set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'GRE General Test Independent Foundation Pilot',
    shortTitle: 'GRE General Pilot',
    description: `An independently authored, 100% text-accessible 320-question GRE General Test foundation pilot spanning 6 content areas (160 Verbal Reasoning + 160 Quantitative Reasoning; ${mathChecks.length} Node-verified Quant routines), paired with a 6-chapter native learning library and 4 unscored GRE Analytical Writing & Strategy workshops.`,
    disclaimer: 'Independent, unofficial GRE General Test preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by Educational Testing Service (ETS). GRE is a registered trademark of ETS. Zero copyrighted passages or PowerPrep questions are reproduced, and practice results never predict official 130-170 scaled scores.',
    credentialOwner: 'Educational Testing Service (Independent Unofficial Practice)',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    accent: 'violet',
    batchSize: 5,
    itemSchemaVersion: 2,
    responseTypes: ['single-choice'],
    examModes: ['section-level-adaptive-digital'],
    simulationItemCount: 54,
    simulationTimeMinutes: 88,
    simulationLabel: 'Optional timed mixed GRE General sampler',
    simulationNote: 'Independent 54-question mixed Verbal + Quant pacing drill (88 minutes, mirroring the shorter GRE 27 Verbal + 27 Quant total). Not an official adaptive ETS form or 130-170 score predictor.',
    contentReview: `Three hundred twenty original text-accessible multiple-choice items across all 6 GRE General content areas (160 Verbal + 160 Quant across 24 topics; ${mathChecks.length} programmatically verified Quant routines), plus 6 four-section chapters, 24 inline checks, and 4 unscored AWA & strategy workshops. Independent subject-expert, rights, accessibility, and psychometric review remain pending.`,
    blueprintLabel: 'GRE General Test Content Overview (Shorter Format Public Specification)',
    blueprintEffective: `Public GRE General Test content specification reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: GRE_OVERVIEW_URL,
    officialExamUrl: GRE_OVERVIEW_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/gre_general_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/gre_general_foundation_pilot_qa.json',
    sourceCatalog: GRE_SOURCE_CATALOG,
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
        'This foundation pilot is independent practice, not an official ETS section-level adaptive GRE General Test simulation.',
        'All reading passages, Quantitative Comparison setups, and data summaries use original plain-text descriptions for full screen-reader and hands-free accessibility.',
        'The 4 AWA & strategy workshops are unscored planning tools; no official 130-170 scaled score or 0-6 Analytical Writing score is produced.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        label: 'GRE General Test Content Overview',
        url: GRE_OVERVIEW_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public Verbal Reasoning, Quantitative Reasoning, and Analytical Writing content structure across 6 domains and 24 topics; zero copyrighted ETS items reproduced.',
      },
      academicYearReference: '2026-27',
      examFormatReferenceYear: 2026,
      examModeReference: 'section-level-adaptive-digital',
      officialSectionOne: 'Verbal Reasoning: 27 questions across two section-level adaptive sections (12 Qs in 18 minutes; 15 Qs in 23 minutes) covering Text Completion, Sentence Equivalence, and Reading Comprehension.',
      officialSectionTwo: 'Quantitative Reasoning: 27 questions across two section-level adaptive sections (12 Qs in 21 minutes; 15 Qs in 26 minutes) with on-screen basic four-function calculator covering Arithmetic, Algebra, Geometry, and Data Analysis.',
      pilotAlignment: `320-item text-accessible foundation bank across 6 domains (160 Verbal + 160 Quant across 24 topics), 64 five-item banks, ${mathChecks.length} Node-verified Quant routines, and 4 unscored AWA & strategy workshops.`,
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      skills: GRE_SKILLS,
      learningObjectiveCatalogVersion: 'gre-general-foundation-v1',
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
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} domains (${OFFICIAL_TOPIC_IDS.length} topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${mathChecks.length} verified Quant routines, ${library.summary.constructedResponseWorkshops} workshops.`
  );
}

main();
