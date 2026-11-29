#!/usr/bin/env node
'use strict';

// Builds the Tier-1 AP Macroeconomics Independent Foundation Pilot pack
// and its companion native Learning Library. 100% original practice items and
// study text aligned to the public College Board AP Macroeconomics CED framework.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  MACRO_UNITS,
  MACRO_BIG_IDEAS,
  MACRO_PRACTICES,
  MACRO_SOURCE_CATALOG,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
  verifyMacroQuantitativeFormulas,
} = require('./ap_macroeconomics_blueprint.cjs');
const { MACRO_ITEMS_U1_U2 } = require('./ap_macroeconomics_items_u1_u2.cjs');
const { MACRO_ITEMS_U3_U4 } = require('./ap_macroeconomics_items_u3_u4.cjs');
const { MACRO_ITEMS_U5_U6 } = require('./ap_macroeconomics_items_u5_u6.cjs');
const { MACRO_DEEPENING_U1_U3 } = require('./ap_macroeconomics_items_deepening_u1_u3.cjs');
const { MACRO_DEEPENING_U4_U6 } = require('./ap_macroeconomics_items_deepening_u4_u6.cjs');
const { MACRO_CHAPTER_SPECS, buildMacroDiagrams } = require('./ap_macroeconomics_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildMacroWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./ap_macroeconomics_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_macroeconomics_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_macroeconomics_foundation_pilot_learning_library.json');

const PACK_ID = 'ap-macroeconomics-foundation-pilot';
const LIBRARY_ID = 'ap-macroeconomics-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-11-26';

// Deterministic 20-element non-cyclic balanced permutation (5 each of 0,1,2,3 -> exact 85/85/85/85 over 340 items)
const KEY_PATTERN = [0, 2, 1, 3, 1, 0, 3, 2, 2, 3, 0, 1, 3, 1, 2, 0, 2, 0, 3, 1];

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

function buildObjectiveCatalog() {
  const catalog = [];
  for (const unit of MACRO_UNITS) {
    const chapterSpec = MACRO_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for AP Macroeconomics topic ${topicId}`);
      catalog.push({
        id: `ap-macro-lo-${topicId.replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply this reasoning to ${topicName.toLowerCase()}.`,
        practiceIds: MACRO_PRACTICES.map((p) => p.id),
        nextStep: 'Review the linked unit lesson section, verify the macroeconomic graph or calculation, then retry a targeted pilot set.',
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
  return MACRO_CHAPTER_SPECS.map((chapterSpec, unitIdx) => {
    const unit = MACRO_UNITS[unitIdx];
    const chapterId = `ap-macro-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = unitReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Macroeconomic Observation', 'Supports', 'Does Not Establish'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP Macroeconomics native lesson section; independent subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'ap-macro-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Examples.', 'Use these macroeconomic scenarios to trace policy transmission, multipliers, and market equilibrium.'),
          bulletList(secSpec.examples),
          labeledParagraph('Nonexamples and boundaries.', 'Avoid treating these nearby claims as economically equivalent.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Worked data moment.', 'Identify the conclusion supported by the macroeconomic evidence and the overreach it cannot establish.'),
          tableBlock(dataHeaders, secSpec.dataRows),
          labeledParagraph('Retrieval practice.', 'Answer from memory before launching the linked practice items.'),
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

    const knowledgeChecks = chapterSpec.sections.map((secSpec, secIdx) => ({
      id: `${chapterId}-check-${String(secIdx + 1).padStart(2, '0')}`,
      chapterId,
      sectionId: `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`,
      type: 'single-choice',
      prompt: secSpec.check.prompt,
      choices: secSpec.check.choices.slice(),
      answerIndex: secSpec.check.answerIndex,
      rationale: secSpec.check.rationale,
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Macroeconomics inline retrieval check; independent subject-expert and psychometric review remain pending.',
    }));

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: MACRO_PRACTICES[unitIdx % MACRO_PRACTICES.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `Unit ${unit.number} (${unit.shortLabel}) connects aggregate economic models directly to quantitative macroeconomic data.`,
        'Label every diagram axis carefully: nominal vs. real interest rates, price level vs. inflation rate, and foreign currency per domestic unit.',
        'Trace both short-run demand/supply impacts and long-run wage, capital, or open-economy adjustments before selecting an answer.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Macroeconomics native chapter; independent subject-expert validation remains pending.',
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
    ...MACRO_ITEMS_U1_U2,
    ...MACRO_ITEMS_U3_U4,
    ...MACRO_ITEMS_U5_U6,
    ...MACRO_DEEPENING_U1_U3,
    ...MACRO_DEEPENING_U4_U6,
  ];
  assert(allRaw.length === 340, `Expected exactly 340 AP Macroeconomics items, found ${allRaw.length}.`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `ap-macro-u${spec.unit}-${itemNumber}`;
    const unit = MACRO_UNITS[spec.unit - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for AP Macroeconomics topic ${spec.topicId} on ${itemId}`);
    assert(Array.isArray(spec.distractors) && spec.distractors.length === 3, `${itemId} needs 3 distractors.`);
    assert(Array.isArray(spec.wrongReasons) && spec.wrongReasons.length === 3, `${itemId} needs 3 wrongReasons.`);

    const answerIndex = KEY_PATTERN[index % KEY_PATTERN.length];
    const choices = spec.distractors.slice();
    const choiceRationales = spec.wrongReasons.map((reason) => `This option is not the best answer because ${reason}`);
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
      cognitiveProcess: spec.cognitiveProcess || 'apply',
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
  const mathChecks = verifyMacroQuantitativeFormulas();
  const learningObjectiveCatalog = buildObjectiveCatalog();
  const objectiveByTopic = new Map(learningObjectiveCatalog.map((obj) => [obj.topicId, obj]));
  const chapters = buildChapters();
  const items = buildItems(objectiveByTopic);
  const { diagrams, diagramPlacements } = buildMacroDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildMacroWorkshops();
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
    authoringBasis: 'Independent original wording aligned to public AP Macroeconomics CED framework metadata and verified against federal public economic agencies.',
    publicSourceUse: 'Blueprint alignment and factual verification only (FRED, Federal Reserve, BLS, BEA, OpenStax); no source prose, figures, or official assessment content reproduced.',
    status: 'pending-independent-rights-review',
  };

  const releaseGates = {
    internalStructuralValidation: 'pending-build-qa',
    independentRightsReview: 'pending',
    independentAccessibilityReview: 'pending',
    apMacroeconomicsSubjectExpertReview: 'pending',
    productionValidation: 'pending',
    fieldTesting: 'not-started',
    psychometricCalibration: 'not-started',
    cedAndPolicyReverification: 'required-before-release',
    releaseEligible: false,
  };

  const expertReviewGate = {
    requiredRole: 'Independent economics faculty or AP Macroeconomics teacher reviewer with current ample-reserves CED and assessment expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify the current AP Macroeconomics CED, ample-reserves monetary framework notation, calculator/exam policies, and public-use boundaries before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'AP Macroeconomics Foundation Pilot Learning Library',
    description: 'An independently authored AP Macroeconomics Tier-1 foundation pilot with 340 original multiple-choice items across all 6 CED units and 42 topics, 6 structured multi-section chapters (18 lessons), 18 inline knowledge checks, 18 flashcards, 6 memory aids, 6 quick-reference cards, 24 glossary terms, 6 misconception playbooks, 6 unscored FRQ workshops, 8 study sessions, and 6 accessible concept-flow diagrams (PPC, AD/AS, Money Market, Loanable Funds, Phillips Curve, Foreign Exchange). Unofficial, unreleased, and non-predictive.',
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    blueprint: {
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2022',
      cedFrameworkVersion: 'V.1 (Ample Reserves Updated)',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: CED_URL,
      officialCourseUrl: COURSE_URL,
      pilotVersion: 'ap-macroeconomics-foundation-v1',
      pilotNote: 'Foundation pilot only: 340 original selected-response items covering all 42 AP Macroeconomics CED topics, 6 three-section native chapters, full study layers, and 6 unscored FRQ workshops. Not official or release-ready pending subject-expert, rights, accessibility, and psychometric gates.',
      bigIdeas: MACRO_BIG_IDEAS,
      courseSkills: MACRO_PRACTICES,
      learningObjectiveCatalogVersion: 'ap-macroeconomics-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: MACRO_UNITS.map((unit) => ({
        id: unit.id,
        label: unit.label,
        officialWeightRange: [unit.officialWeightMin, unit.officialWeightMax],
      })),
    },
    reviewStandard: 'Independent source and editorial review against the public AP Macroeconomics Course and Exam Description and public federal economic sources (FRED, Federal Reserve, BLS, BEA, OpenStax). Independent economics subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial AP Macroeconomics preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. AP and Advanced Placement are trademarks of College Board. No secure AP Classroom, Question Bank, Progress Check, official exam, or official rubric was used or reproduced. Does not provide official scores, score predictions, or financial/investment advice.',
    prerequisiteNote: 'No formal prerequisite is required; solid comfort with high school algebra, percentage calculations, and linear graph shifts supports rapid progress.',
    sourceCatalog: MACRO_SOURCE_CATALOG,
    skills: MACRO_PRACTICES,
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
      contentVersion: 'ap-macroeconomics-foundation-v1',
      sections: 18,
      completeSections: 18,
      richLessonPrototypes: 6,
      status: 'foundation-prototype',
      note: 'All six AP Macroeconomics unit chapters ship with three navigable topic-grouped sections, structured examples, boundaries, misconceptions, worked data tables, retrieval prompts, and transfer moves; independent review remains pending.',
    },
  };

  const domains = MACRO_UNITS.map((unit) => ({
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
    title: 'AP Macroeconomics Independent Foundation Pilot',
    shortTitle: 'AP Macroeconomics Foundation Pilot',
    description: 'An independently authored 340-question AP Macroeconomics foundation pilot spanning all 6 current CED units and all 42 official topics. Includes 62 programmatically verified macroeconomic math routines (comparative advantage, real/nominal GDP, GDP deflator, CPI, unemployment/LFPR, spending/tax multipliers, fractional-reserve money multiplier, Fisher real rate, quantity theory, exchange rates, BOP), ample-reserves monetary policy, full 6-chapter native learning library, and 6 unscored FRQ planning workshops.',
    disclaimer: 'Independent, unofficial AP Macroeconomics preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. This pilot does not provide official scores, score predictions, college-credit predictions, or investment advice.',
    credentialOwner: 'College Board',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    accent: 'emerald',
    itemSchemaVersion: 2,
    responseTypes: ['single-choice'],
    examModes: ['hybrid-digital'],
    contentReview: 'Three hundred forty original source-aligned draft multiple-choice items across all 6 AP Macroeconomics units and all 42 CED topics (min 6/topic), balanced 85/85/85/85 answer keys, all 4 course skills represented, 62 verified quantitative macroeconomic routines, ample-reserves monetary policy coverage, and 6 structured three-section native lessons. Independent subject-expert, rights, accessibility, and psychometric review remain pending.',
    blueprintLabel: 'AP Macroeconomics Course and Exam Description, Effective Fall 2022 (Ample Reserves Updated)',
    blueprintEffective: `Fall 2022 CED (Ample Reserves Updated); current official public reference reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: CED_URL,
    clarificationsUrl: '',
    officialExamUrl: EXAM_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/ap_macroeconomics_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_macroeconomics_foundation_pilot_qa.json',
    sourceCatalog: MACRO_SOURCE_CATALOG,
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
        'This foundation pilot is not a complete AP Macroeconomics exam simulation and does not reproduce the official Bluebook/hybrid digital exam experience.',
        'The official AP Macroeconomics free-response graphing and policy tasks are supported as unscored planning workshops only; no automated FRQ scoring or rubric claims are made.',
        'No official score, readiness, college-credit, or financial advice inference is supported.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        cedLabel: 'AP Macroeconomics Course and Exam Description, Effective Fall 2022 (Ample Reserves Updated)',
        url: CED_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public framework topic numbering only (42 topics across 6 units); no CED prose, titles, or learning objectives are reproduced.',
      },
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2022',
      cedFrameworkVersion: 'V.1 (Ample Reserves Updated)',
      examFormatReferenceYear: 2026,
      targetExamYear: null,
      examModeReference: 'hybrid-digital',
      officialSectionOne: '60 multiple-choice questions in 70 minutes; 66.67% of the official exam score.',
      officialSectionTwo: '3 free-response questions in 60 minutes (1 long + 2 short graphing/policy questions, including 10-minute reading period); 33.33% of the official exam score.',
      pilotAlignment: '340-item foundation bank across all 6 units and all 42 CED topics; 68 five-item banks; all 4 course skills represented; 62 verified macroeconomic calculation routines; 6 unscored FRQ workshops.',
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      bigIdeas: MACRO_BIG_IDEAS,
      courseSkills: MACRO_PRACTICES,
      learningObjectiveCatalogVersion: 'ap-macroeconomics-foundation-v1',
      learningObjectiveCatalog,
      verifiedMathCheckCount: mathChecks.length,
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
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} units (${OFFICIAL_TOPIC_IDS.length} CED topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${mathChecks.length} verified math routines.`
  );
}

main();
