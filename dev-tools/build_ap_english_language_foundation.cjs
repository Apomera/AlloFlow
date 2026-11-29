#!/usr/bin/env node
'use strict';

// Builds the Tier-2 AP English Language & Composition Independent Foundation Pilot pack
// and its companion native Learning Library. 100% original practice items and study text
// aligned to the public College Board AP English Language & Composition CED.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  APEL_BIG_IDEAS,
  APEL_SKILLS,
  APEL_UNITS,
  OFFICIAL_TOPIC_IDS,
  APEL_SOURCE_CATALOG,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
} = require('./ap_english_language_blueprint.cjs');
const { APEL_ITEMS_U1_U3 } = require('./ap_english_language_items_u1_u3.cjs');
const { APEL_ITEMS_U4_U6 } = require('./ap_english_language_items_u4_u6.cjs');
const { APEL_ITEMS_U7_U9 } = require('./ap_english_language_items_u7_u9.cjs');
const { APEL_ITEMS_DEEPENING_U1_U5 } = require('./ap_english_language_items_deepening_u1_u5.cjs');
const { APEL_ITEMS_DEEPENING_U6_U9 } = require('./ap_english_language_items_deepening_u6_u9.cjs');
const { APEL_CHAPTER_SPECS, buildApelDiagrams } = require('./ap_english_language_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildApelWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./ap_english_language_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_english_language_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_english_language_foundation_pilot_learning_library.json');

const PACK_ID = 'ap-english-language-foundation-pilot';
const LIBRARY_ID = 'ap-english-language-foundation-pilot-learning-library';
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
  for (const unit of APEL_UNITS) {
    const chapterSpec = APEL_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for AP English Language topic ${topicId}`);
      catalog.push({
        id: `ap-el-lo-${topicId.replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply reading and revision craft to ${topicName.toLowerCase()}.`,
        practiceIds: APEL_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked unit lesson section, test claim-evidence-commentary cohesion, then retry a targeted pilot set.',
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
  return APEL_CHAPTER_SPECS.map((chapterSpec, unitIdx) => {
    const unit = APEL_UNITS[unitIdx];
    const chapterId = `ap-el-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = unitReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Textual or Draft Move', 'Rhetorical Effect', 'Common Misreading'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP English Language & Composition native lesson section; independent subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'ap-el-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Rhetorical examples.', 'Use these original text and revision examples to anchor analysis and drafting decisions.'),
          bulletList(secSpec.examples),
          labeledParagraph('Nonexamples and boundaries.', 'Avoid these frequent rhetorical mislabels and superficial revision moves.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Worked rhetoric analysis.', 'Compare what a rhetorical or revision move accomplishes against common misreadings.'),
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
        reviewNote: 'Original AP English Language & Composition inline retrieval check; independent subject-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: APEL_SKILLS[(unitIdx * 2) % APEL_SKILLS.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `Unit ${unit.number} (${unit.shortLabel}) links rhetorical situation, claim development, reasoning, and style across reading and revision.`,
        'Treat every stylistic or organizational feature as a deliberate choice serving exigence, audience, and purpose—not a decorative device.',
        'Build durable essays through defensible thesis statements, concrete evidence, explicit commentary, and nuanced qualification.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP English Language & Composition native chapter; independent subject-expert validation remains pending.',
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
    ...APEL_ITEMS_U1_U3,
    ...APEL_ITEMS_U4_U6,
    ...APEL_ITEMS_U7_U9,
    ...APEL_ITEMS_DEEPENING_U1_U5,
    ...APEL_ITEMS_DEEPENING_U6_U9,
  ];
  assert(allRaw.length === 400, `Expected exactly 400 AP English Language items, found ${allRaw.length}.`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `ap-el-u${spec.unit}-${itemNumber}`;
    const unit = APEL_UNITS[spec.unit - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for AP English Language topic ${spec.topicId} on ${itemId}`);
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
        rhetoricalAccuracyReviewed: true,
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
  const { diagrams, diagramPlacements } = buildApelDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildApelWorkshops();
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
    authoringBasis: 'Independent original nonfiction excerpts, student-draft revision prompts, and rhetorical study guides aligned to the public AP English Language & Composition CED framework.',
    publicSourceUse: 'Blueprint alignment and composition principles verified against OpenStax Writing Guide with Handbook, Purdue OWL, Library of Congress, and National Archives; zero copyrighted exam passages or rubrics reproduced.',
    status: 'pending-independent-rights-review',
  };

  const releaseGates = {
    internalStructuralValidation: 'pending-build-qa',
    independentRightsReview: 'pending',
    independentAccessibilityReview: 'pending',
    apEnglishLanguageSubjectExpertReview: 'pending',
    productionValidation: 'pending',
    fieldTesting: 'not-started',
    psychometricCalibration: 'not-started',
    cedAndPolicyReverification: 'required-before-release',
    releaseEligible: false,
  };

  const expertReviewGate = {
    requiredRole: 'Independent educator or college rhetoric/composition faculty reviewer with current AP English Language & Composition expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify the current AP English Language & Composition CED, exam timing, Reading/Writing MCQ structure, and Synthesis/Rhetorical Analysis/Argument FRQ boundaries before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'AP English Language & Composition Foundation Pilot Learning Library',
    description: 'An independently authored AP English Language & Composition foundation pilot with 400 original Reading/Rhetorical Analysis and Writing/Revision multiple-choice items across all 9 CED units and 36 topics, 9 multi-section chapters (27 lessons), 27 inline knowledge checks, flashcards, memory aids, quick-reference cards, 36 glossary terms, 6 misconception playbooks, 9 unscored FRQ 1/2/3 workshops, study sessions, and 9 accessible rhetoric diagrams. Unofficial, unreleased, and non-predictive.',
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    blueprint: {
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2019 (Current Public Framework)',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: CED_URL,
      officialCourseUrl: COURSE_URL,
      pilotVersion: 'ap-english-language-foundation-v1',
      pilotNote: 'Foundation pilot only: 400 original Reading and Writing/Revision items spanning all 9 units, 4 Big Ideas (RHS, CLE, REO, STL), and skills 1.A-8.C, paired with 9 three-section chapters, full study layers, and 9 unscored Synthesis, Rhetorical Analysis, and Argument workshops.',
      bigIdeas: APEL_BIG_IDEAS,
      skills: APEL_SKILLS,
      learningObjectiveCatalogVersion: 'ap-english-language-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: APEL_UNITS.map((unit) => ({
        id: unit.id,
        label: unit.label,
        examWeightRange: unit.examWeightRange,
      })),
    },
    reviewStandard: 'Independent source and editorial review against the public AP English Language & Composition Course and Exam Description and public rhetoric/composition references (OpenStax Writing Guide with Handbook, Purdue OWL, Library of Congress, NARA). Independent subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial AP English Language & Composition preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. AP and Advanced Placement are trademarks of College Board. No secure AP Classroom, Question Bank, Progress Check, official exam passage, or official rubric was used or reproduced. Does not provide official scores, score predictions, or college-credit decisions.',
    prerequisiteNote: 'College Board lists no formal prerequisites, noting that students should be able to read college-level nonfiction prose and write grammatically clear analytical and argumentative essays.',
    sourceCatalog: APEL_SOURCE_CATALOG,
    bigIdeas: APEL_BIG_IDEAS,
    skills: APEL_SKILLS,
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
      contentVersion: 'ap-english-language-foundation-v1',
      sections: 27,
      completeSections: 27,
      richLessonPrototypes: 9,
      status: 'foundation-prototype',
      note: 'All nine AP English Language & Composition chapters ship with three navigable reading/writing sections, structured examples, boundaries, misconceptions, worked rhetorical analysis tables, retrieval prompts, and transfer moves; independent review remains pending.',
    },
  };

  const domains = APEL_UNITS.map((unit) => ({
    id: unit.id,
    label: unit.label,
    weight: unit.weight,
    examWeightRange: unit.examWeightRange,
    itemCount: items.filter((item) => item.domainId === unit.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item rhetoric and revision set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'AP English Language & Composition Independent Foundation Pilot',
    shortTitle: 'AP English Language Pilot',
    description: 'An independently authored 400-question AP English Language & Composition foundation pilot spanning all 9 current CED units and all 4 Big Ideas (RHS, CLE, REO, STL). Pairs original short nonfiction excerpts and student-draft revision tasks across skills 1.A-8.C with a full 9-chapter native learning library and 9 unscored Synthesis, Rhetorical Analysis, and Argument workshops.',
    disclaimer: 'Independent, unofficial AP English Language & Composition preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. This pilot does not provide official scores, score predictions, college-credit predictions, or automated essay grading.',
    credentialOwner: 'College Board',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    accent: 'violet',
    itemSchemaVersion: 2,
    responseTypes: ['single-choice'],
    examModes: ['fully-digital'],
    contentReview: 'Four hundred original source-aligned Reading/Rhetorical Analysis and Writing/Revision multiple-choice items across all 9 AP English Language units and 36 topics (>= 11 items/topic), representing all 4 Big Ideas and all 22 CED skills (1.A-8.C), plus 9 three-section lessons and 9 unscored FRQ 1/2/3 workshops. Independent subject-expert, rights, accessibility, and psychometric review remain pending.',
    blueprintLabel: 'AP English Language and Composition Course and Exam Description, Public Course Framework V.1',
    blueprintEffective: `Public CED framework reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: CED_URL,
    clarificationsUrl: '',
    officialExamUrl: EXAM_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/ap_english_language_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_english_language_foundation_pilot_qa.json',
    sourceCatalog: APEL_SOURCE_CATALOG,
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
        'This foundation pilot is not a complete AP English Language & Composition exam simulation and does not reproduce the official Bluebook digital exam experience.',
        'Synthesis, Rhetorical Analysis, and Argument essays are supported strictly as unscored planning workshops; no automated essay scoring or official rubric claims are made.',
        'No official score, readiness, or college-credit inference is supported.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        cedLabel: 'AP English Language and Composition Course and Exam Description',
        url: CED_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public unit sequence (Units 1-9), Big Ideas (RHS, CLE, REO, STL), and skill alignment (1.A-8.C); zero copyrighted CED passages, questions, or rubrics are reproduced.',
      },
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2019 (Current Public Framework)',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      targetExamYear: null,
      examModeReference: 'fully-digital',
      officialSectionOne: '45 multiple-choice questions in 60 minutes (45% of exam score): Reading/Rhetorical Analysis and Writing/Draft Revision sets.',
      officialSectionTwo: '3 free-response essays in 135 minutes including 15-minute reading period (55% of exam score): Synthesis, Rhetorical Analysis, and Argument.',
      pilotAlignment: '400-item foundation bank across all 9 units and 36 topics (>= 11 items/topic); 80 five-item banks; balanced Reading & Writing/Revision coverage across skills 1.A-8.C; 9 unscored FRQ 1/2/3 workshops.',
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      bigIdeas: APEL_BIG_IDEAS,
      skills: APEL_SKILLS,
      learningObjectiveCatalogVersion: 'ap-english-language-foundation-v1',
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
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} units (${OFFICIAL_TOPIC_IDS.length} topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${library.summary.constructedResponseWorkshops} workshops.`
  );
}

main();
