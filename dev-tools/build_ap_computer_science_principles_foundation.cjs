#!/usr/bin/env node
'use strict';

// Builds the Tier-2 AP Computer Science Principles Independent Foundation Pilot pack
// and its companion native Learning Library. 100% original practice items and
// study text aligned to the public College Board AP CSP CED framework.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  CSP_UNITS,
  CSP_BIG_IDEAS,
  CSP_PRACTICES,
  CSP_SOURCE_CATALOG,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
  verifyCspQuantitativeAndTracing,
} = require('./ap_computer_science_principles_blueprint.cjs');
const { CSP_ITEMS_BI1_BI2 } = require('./ap_computer_science_principles_items_bi1_bi2.cjs');
const { CSP_ITEMS_BI3 } = require('./ap_computer_science_principles_items_bi3.cjs');
const { CSP_ITEMS_BI4_BI5 } = require('./ap_computer_science_principles_items_bi4_bi5.cjs');
const { CSP_DEEPENING_BI1_BI3 } = require('./ap_computer_science_principles_items_deepening_bi1_bi3.cjs');
const { CSP_DEEPENING_BI3_BI5 } = require('./ap_computer_science_principles_items_deepening_bi3_bi5.cjs');
const { CSP_CHAPTER_SPECS, buildCspDiagrams } = require('./ap_computer_science_principles_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildCspWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./ap_computer_science_principles_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_computer_science_principles_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_computer_science_principles_foundation_pilot_learning_library.json');

const PACK_ID = 'ap-computer-science-principles-foundation-pilot';
const LIBRARY_ID = 'ap-computer-science-principles-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-11-26';

// Deterministic 20-element non-cyclic balanced permutation (exact 80/80/80/80 over 320 items)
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
  for (const unit of CSP_UNITS) {
    const chapterSpec = CSP_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for AP CSP topic ${topicId}`);
      catalog.push({
        id: `ap-csp-lo-${topicId.replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply this reasoning to ${topicName.toLowerCase()}.`,
        practiceIds: CSP_PRACTICES.map((p) => p.id),
        nextStep: 'Review the linked Big Idea lesson section, verify the trace or calculation, then retry a targeted pilot set.',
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
  return CSP_CHAPTER_SPECS.map((chapterSpec, unitIdx) => {
    const unit = CSP_UNITS[unitIdx];
    const chapterId = `ap-csp-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = unitReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Computing Observation', 'Supports', 'Does Not Establish'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP Computer Science Principles native lesson section; independent subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'ap-csp-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Examples.', 'Use these computing scenarios to verify abstractions, tracing conventions, and engineering trade-offs.'),
          bulletList(secSpec.examples),
          labeledParagraph('Nonexamples and boundaries.', 'Avoid treating these nearby claims as computationally equivalent.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Worked data moment.', 'Identify the conclusion supported by the computing evidence and the overreach it cannot establish.'),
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
      reviewNote: 'Original AP Computer Science Principles inline retrieval check; independent subject-expert and psychometric review remain pending.',
    }));

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: CSP_PRACTICES[unitIdx % CSP_PRACTICES.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `Big Idea ${unit.number} (${unit.shortLabel}) connects foundational computing abstractions directly to system behavior and user impact.`,
        'Follow Exam Reference Sheet conventions strictly: 1-based list indices, REPEAT UNTIL stops on TRUE, and n bits represent 2^n values (0 to 2^n - 1).',
        'Evaluate every computing innovation across reliability, scalability, efficiency, privacy, and societal equity trade-offs.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Computer Science Principles native chapter; independent subject-expert validation remains pending.',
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
    ...CSP_ITEMS_BI1_BI2,
    ...CSP_ITEMS_BI3,
    ...CSP_ITEMS_BI4_BI5,
    ...CSP_DEEPENING_BI1_BI3,
    ...CSP_DEEPENING_BI3_BI5,
  ];
  assert(allRaw.length === 320, `Expected exactly 320 AP CSP items, found ${allRaw.length}.`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `ap-csp-u${spec.unit}-${itemNumber}`;
    const unit = CSP_UNITS[spec.unit - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for AP CSP topic ${spec.topicId} on ${itemId}`);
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
  const mathChecks = verifyCspQuantitativeAndTracing();
  const learningObjectiveCatalog = buildObjectiveCatalog();
  const objectiveByTopic = new Map(learningObjectiveCatalog.map((obj) => [obj.topicId, obj]));
  const chapters = buildChapters();
  const items = buildItems(objectiveByTopic);
  const { diagrams, diagramPlacements } = buildCspDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildCspWorkshops();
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
    authoringBasis: 'Independent original wording aligned to public AP Computer Science Principles CED framework metadata and verified against NIST, W3C, IETF, and OpenStax public standards.',
    publicSourceUse: 'Blueprint alignment and technical verification only (NIST, W3C, IETF, OpenStax); no source prose, figures, or official assessment content reproduced.',
    status: 'pending-independent-rights-review',
  };

  const releaseGates = {
    internalStructuralValidation: 'pending-build-qa',
    independentRightsReview: 'pending',
    independentAccessibilityReview: 'pending',
    apComputerSciencePrinciplesSubjectExpertReview: 'pending',
    productionValidation: 'pending',
    fieldTesting: 'not-started',
    psychometricCalibration: 'not-started',
    cedAndPolicyReverification: 'required-before-release',
    releaseEligible: false,
  };

  const expertReviewGate = {
    requiredRole: 'Independent computer science educator or CS faculty reviewer with current AP CSP CED and Create Performance Task expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify the current AP Computer Science Principles CED, Exam Reference Sheet conventions, Create Performance Task written-response policy, and public-use boundaries before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'AP Computer Science Principles Foundation Pilot Learning Library',
    description: 'An independently authored AP Computer Science Principles Tier-2 foundation pilot with 320 original multiple-choice items across all 5 CED Big Ideas and 35 topics, 5 structured multi-section chapters (15 lessons), 15 inline knowledge checks, 15 flashcards, 5 memory aids, 5 quick-reference cards, 25 glossary terms, 6 misconception playbooks, 5 unscored Create PT / Written-Response workshops, 8 study sessions, and 5 accessible concept-flow diagrams. Unofficial, unreleased, and non-predictive.',
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    blueprint: {
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2023',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: CED_URL,
      officialCourseUrl: COURSE_URL,
      pilotVersion: 'ap-computer-science-principles-foundation-v1',
      pilotNote: 'Foundation pilot only: 320 original selected-response items covering all 35 AP CSP CED topics, 5 three-section native chapters, full study layers, and 5 unscored Create PT / Written-Response workshops. Not official or release-ready pending subject-expert, rights, accessibility, and psychometric gates.',
      bigIdeas: CSP_BIG_IDEAS,
      computationalThinkingPractices: CSP_PRACTICES,
      learningObjectiveCatalogVersion: 'ap-computer-science-principles-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: CSP_UNITS.map((unit) => ({
        id: unit.id,
        label: unit.label,
        officialWeightRange: [unit.officialWeightMin, unit.officialWeightMax],
      })),
    },
    reviewStandard: 'Independent source and editorial review against the public AP Computer Science Principles Course and Exam Description and public standards references (NIST, W3C, IETF, OpenStax). Independent CS subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial AP Computer Science Principles preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. AP and Advanced Placement are trademarks of College Board. No secure AP Classroom, Question Bank, Progress Check, official exam, or official Create PT rubric was used or reproduced. Does not provide official scores or score predictions.',
    prerequisiteNote: 'College Board recommends successful completion of a first-year high school algebra course; no prior programming language experience is required.',
    sourceCatalog: CSP_SOURCE_CATALOG,
    skills: CSP_PRACTICES,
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
      contentVersion: 'ap-computer-science-principles-foundation-v1',
      sections: 15,
      completeSections: 15,
      richLessonPrototypes: 5,
      status: 'foundation-prototype',
      note: 'All five AP CSP Big Idea chapters ship with three navigable topic-grouped sections, structured examples, boundaries, misconceptions, worked tables, retrieval prompts, and transfer moves; independent review remains pending.',
    },
  };

  const domains = CSP_UNITS.map((unit) => ({
    id: unit.id,
    label: unit.label,
    weight: unit.weight,
    officialWeightMin: unit.officialWeightMin,
    officialWeightMax: unit.officialWeightMax,
    itemCount: items.filter((item) => item.domainId === unit.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item Big Idea sampler`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'AP Computer Science Principles Independent Foundation Pilot',
    shortTitle: 'AP Computer Science Principles Foundation Pilot',
    description: 'An independently authored 320-question AP Computer Science Principles foundation pilot spanning all 5 current CED Big Ideas and all 35 official topics. Includes programmatically verified binary/hex/compression math, AP CSP 1-based list and REPEAT UNTIL pseudocode tracing, robot grids, binary search bounds, parallel speedup, fault-tolerant routing, full 5-chapter native learning library, and 5 unscored Create PT / Written-Response workshops.',
    disclaimer: 'Independent, unofficial AP Computer Science Principles preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. This pilot does not provide official scores, score predictions, or official Create Performance Task grading.',
    credentialOwner: 'College Board',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    accent: 'cyan',
    itemSchemaVersion: 2,
    responseTypes: ['single-choice'],
    examModes: ['fully-digital'],
    contentReview: 'Three hundred twenty original source-aligned draft multiple-choice items across all 5 AP CSP Big Ideas and all 35 CED topics, with all 6 Computational Thinking Practices represented, 65 programmatically verified calculation and pseudocode-tracing routines, and 5 structured three-section native lessons. Independent subject-expert, rights, accessibility, and psychometric review remain pending.',
    blueprintLabel: 'AP Computer Science Principles Course and Exam Description, Effective Fall 2023, Course Framework V.1',
    blueprintEffective: `Fall 2023 CED; current official public reference reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: CED_URL,
    clarificationsUrl: '',
    officialExamUrl: EXAM_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/ap_computer_science_principles_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_computer_science_principles_foundation_pilot_qa.json',
    sourceCatalog: CSP_SOURCE_CATALOG,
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
        'This foundation pilot is not a complete AP Computer Science Principles exam simulation and does not reproduce the official Bluebook exam experience.',
        'Create Performance Task written-response prompts are supported as unscored planning workshops only; no automated scoring or rubric claims are made.',
        'No official score, readiness, or college-credit inference is supported.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        cedLabel: 'AP Computer Science Principles Course and Exam Description, Effective Fall 2023',
        url: CED_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public framework topic numbering only (35 topics across 5 Big Ideas); no CED prose, titles, or learning objectives are reproduced.',
      },
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2023',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      targetExamYear: null,
      examModeReference: 'fully-digital',
      officialSectionOne: '70 multiple-choice questions in 2 hours (single-select, reading passage, and multi-select); 70% of the official exam score.',
      officialSectionTwo: 'Create Performance Task (program, video, Personalized Project Reference) plus 4 end-of-course written-response prompts in 60 minutes; 30% of the official exam score.',
      pilotAlignment: '320-item foundation bank across all 5 Big Ideas and all 35 CED topics; 64 five-item banks; all 6 Computational Thinking Practices represented; 65 verified computation/tracing routines; 5 unscored Create PT workshops.',
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      bigIdeas: CSP_BIG_IDEAS,
      computationalThinkingPractices: CSP_PRACTICES,
      learningObjectiveCatalogVersion: 'ap-computer-science-principles-foundation-v1',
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
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} Big Ideas (${OFFICIAL_TOPIC_IDS.length} CED topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${mathChecks.length} verified computation/tracing routines.`
  );
}

main();
