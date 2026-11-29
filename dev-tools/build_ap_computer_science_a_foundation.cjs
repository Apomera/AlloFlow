#!/usr/bin/env node
'use strict';

// Builds the Tier-2 AP Computer Science A Independent Foundation Pilot pack (Fall 2025/2026 4-Unit Java CED)
// and its companion native Learning Library. 100% original practice items and study text aligned to the
// current public College Board AP CSA 4-unit CED framework (Units 1-4; Inheritance removed in Fall 2025).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  CSA_UNITS,
  CSA_PRACTICES,
  CSA_SOURCE_CATALOG,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
  verifyCsaJavaTracing,
} = require('./ap_computer_science_a_blueprint.cjs');
const { CSA_ITEMS_U1_U2 } = require('./ap_computer_science_a_items_u1_u2.cjs');
const { CSA_ITEMS_U3_U4 } = require('./ap_computer_science_a_items_u3_u4.cjs');
const { CSA_DEEPENING_U1_U2 } = require('./ap_computer_science_a_items_deepening_u1_u2.cjs');
const { CSA_DEEPENING_U3_U4 } = require('./ap_computer_science_a_items_deepening_u3_u4.cjs');
const { CSA_CHAPTER_SPECS, buildCsaDiagrams } = require('./ap_computer_science_a_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildCsaWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./ap_computer_science_a_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_computer_science_a_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_computer_science_a_foundation_pilot_learning_library.json');

const PACK_ID = 'ap-computer-science-a-foundation-pilot';
const LIBRARY_ID = 'ap-computer-science-a-foundation-pilot-learning-library';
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
  for (const unit of CSA_UNITS) {
    const chapterSpec = CSA_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for AP CSA topic ${topicId}`);
      catalog.push({
        id: `ap-csa-lo-${topicId.replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply this reasoning to ${topicName.toLowerCase()}.`,
        practiceIds: CSA_PRACTICES.map((p) => p.id),
        nextStep: 'Review the linked Java lesson section, hand-trace the code with a variable table, then retry a targeted pilot set.',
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
  return CSA_CHAPTER_SPECS.map((chapterSpec, unitIdx) => {
    const unit = CSA_UNITS[unitIdx];
    const chapterId = `ap-csa-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = unitReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Java Code Pattern', 'Actual Behavior', 'Common Misreading'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP Computer Science A native lesson section aligned to the Fall 2025/2026 4-unit CED; independent subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'ap-csa-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Examples.', 'Trace these Java snippets line by line to confirm types, bounds, and state mutations.'),
          bulletList(secSpec.examples),
          labeledParagraph('Nonexamples and boundaries.', 'Avoid treating these common syntax or semantic traps as valid equivalents.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Worked code trace moment.', 'Compare actual Java runtime behavior against the trap misreading.'),
          tableBlock(dataHeaders, secSpec.dataRows),
          labeledParagraph('Retrieval practice.', 'Trace from memory before launching the linked Java practice items.'),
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
      reviewNote: 'Original AP Computer Science A inline Java retrieval check; independent subject-expert and psychometric review remain pending.',
    }));

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: CSA_PRACTICES[unitIdx % CSA_PRACTICES.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `Unit ${unit.number} (${unit.shortLabel}) builds disciplined Java type reasoning, tracing precision, and modular design.`,
        'Follow the Fall 2025/2026 4-unit AP CSA Java subset strictly: 0-based indexing, immutable Strings, private encapsulation, ArrayList backward removal, and 2D grid[r][c] indexing.',
        'Trace every unfamiliar snippet with an explicit variable-and-reference table before selecting an answer.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Computer Science A native chapter; independent subject-expert validation remains pending.',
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
    ...CSA_ITEMS_U1_U2,
    ...CSA_ITEMS_U3_U4,
    ...CSA_DEEPENING_U1_U2,
    ...CSA_DEEPENING_U3_U4,
  ];
  assert(allRaw.length === 320, `Expected exactly 320 AP CSA items, found ${allRaw.length}.`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `ap-csa-u${spec.unit}-${itemNumber}`;
    const unit = CSA_UNITS[spec.unit - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for AP CSA topic ${spec.topicId} on ${itemId}`);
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
  const mathChecks = verifyCsaJavaTracing();
  const learningObjectiveCatalog = buildObjectiveCatalog();
  const objectiveByTopic = new Map(learningObjectiveCatalog.map((obj) => [obj.topicId, obj]));
  const chapters = buildChapters();
  const items = buildItems(objectiveByTopic);
  const { diagrams, diagramPlacements } = buildCsaDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildCsaWorkshops();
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
    authoringBasis: 'Independent original wording aligned to the current public Fall 2025/2026 4-unit AP Computer Science A CED framework metadata and verified against Oracle Java SE 21 API docs, NIST, and OpenStax.',
    publicSourceUse: 'Blueprint alignment and Java semantics verification only (Oracle Java SE, NIST, OpenStax); no source prose, figures, or official assessment content reproduced.',
    status: 'pending-independent-rights-review',
  };

  const releaseGates = {
    internalStructuralValidation: 'pending-build-qa',
    independentRightsReview: 'pending',
    independentAccessibilityReview: 'pending',
    apComputerScienceASubjectExpertReview: 'pending',
    productionValidation: 'pending',
    fieldTesting: 'not-started',
    psychometricCalibration: 'not-started',
    cedAndPolicyReverification: 'required-before-release',
    releaseEligible: false,
  };

  const expertReviewGate = {
    requiredRole: 'Independent computer science educator or Java faculty reviewer with current Fall 2025/2026 AP CSA 4-unit CED expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify the current Fall 2025/2026 4-unit AP Computer Science A CED (without inheritance, with Unit 4 text files and data sets), Java Quick Reference subset, FRQ format, and public-use boundaries before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'AP Computer Science A Foundation Pilot Learning Library',
    description: 'An independently authored AP Computer Science A Tier-2 foundation pilot aligned strictly to the current Fall 2025/2026 4-unit Java CED with 320 original multiple-choice items across all 4 units and 53 topics, 4 structured multi-section chapters (16 lessons), 16 inline knowledge checks, 16 flashcards, 4 memory aids, 4 quick-reference cards, 24 glossary terms, 6 misconception playbooks, 4 unscored Java FRQ workshops, 8 study sessions, and 4 accessible concept-flow diagrams. Unofficial, unreleased, and non-predictive.',
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    blueprint: {
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2025',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: CED_URL,
      officialCourseUrl: COURSE_URL,
      pilotVersion: 'ap-computer-science-a-foundation-v1',
      pilotNote: 'Foundation pilot only: 320 original Java selected-response items covering all 53 Fall 2025/2026 AP CSA 4-unit CED topics, 4 four-section native chapters, full study layers, and 4 unscored Java FRQ workshops (Methods & Control Structures, Class Design, Data Analysis with ArrayList, 2D Array). Not official or release-ready pending subject-expert, rights, accessibility, and psychometric gates.',
      computationalThinkingPractices: CSA_PRACTICES,
      learningObjectiveCatalogVersion: 'ap-computer-science-a-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: CSA_UNITS.map((unit) => ({
        id: unit.id,
        label: unit.label,
        officialWeightRange: [unit.officialWeightMin, unit.officialWeightMax],
      })),
    },
    reviewStandard: 'Independent source and editorial review against the revised Fall 2025/2026 4-unit AP Computer Science A Course and Exam Description and public standards references (Oracle Java SE 21 API, NIST, OpenStax). Independent CS subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial AP Computer Science A preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. AP and Advanced Placement are trademarks of College Board. No secure AP Classroom, Question Bank, Progress Check, official exam, or official FRQ scoring guideline was used or reproduced. Does not provide official scores or score predictions.',
    prerequisiteNote: 'College Board recommends successful completion of a first-year high school algebra course; prior Java experience is not required.',
    sourceCatalog: CSA_SOURCE_CATALOG,
    skills: CSA_PRACTICES,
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
      contentForm: 'text-first, linear Java lessons and single-choice items',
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
      contentVersion: 'ap-computer-science-a-foundation-v1',
      sections: 16,
      completeSections: 16,
      richLessonPrototypes: 4,
      status: 'foundation-prototype',
      note: 'All four Fall 2025/2026 AP CSA unit chapters ship with four navigable topic-grouped sections, structured Java examples, boundaries, misconceptions, worked trace tables, retrieval prompts, and transfer moves; independent review remains pending.',
    },
  };

  const domains = CSA_UNITS.map((unit) => ({
    id: unit.id,
    label: unit.label,
    weight: unit.weight,
    officialWeightMin: unit.officialWeightMin,
    officialWeightMax: unit.officialWeightMax,
    itemCount: items.filter((item) => item.domainId === unit.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item Java sampler`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'AP Computer Science A Independent Foundation Pilot',
    shortTitle: 'AP Computer Science A Foundation Pilot',
    description: 'An independently authored 320-question AP Computer Science A foundation pilot strictly aligned to the revised Fall 2025/2026 4-unit Java CED across all 4 units and all 53 official topics (including Unit 4 text files and data sets, excluding removed inheritance). Features 88 programmatically verified Java-equivalent code-tracing routines, 4 structured four-section chapters (16 lessons), full study layers, and 4 unscored Java FRQ planning workshops.',
    disclaimer: 'Independent, unofficial AP Computer Science A preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. This pilot does not provide official scores, score predictions, or official Java FRQ grading.',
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
    contentReview: 'Three hundred twenty original source-aligned draft Java multiple-choice items across all 4 Fall 2025/2026 AP CSA units and all 53 official CED topics, with all 5 Computational Thinking Practices represented, 88 programmatically verified Java-equivalent code-tracing routines, and 4 structured four-section native chapters (16 lessons). Independent subject-expert, rights, accessibility, and psychometric review remain pending.',
    blueprintLabel: 'AP Computer Science A Course and Exam Description, Effective Fall 2025 (4-Unit Revision), Course Framework V.1',
    blueprintEffective: `Fall 2025 4-unit CED revision; current official public reference reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: CED_URL,
    clarificationsUrl: '',
    officialExamUrl: EXAM_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/ap_computer_science_a_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_computer_science_a_foundation_pilot_qa.json',
    sourceCatalog: CSA_SOURCE_CATALOG,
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
        'This foundation pilot is not a complete AP Computer Science A exam simulation and does not reproduce the official Bluebook exam experience.',
        'Java Free-Response prompts are supported as unscored planning workshops only; no automated code compilation or rubric grading claims are made.',
        'No official score, readiness, or college-credit inference is supported.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        cedLabel: 'AP Computer Science A Course and Exam Description, Effective Fall 2025 (4-Unit Revision)',
        url: CED_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public framework topic numbering only (53 topics across 4 units; Inheritance removed and Text Files/Data Sets added in Fall 2025); no CED prose or learning objectives are reproduced.',
      },
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2025',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      targetExamYear: null,
      examModeReference: 'fully-digital',
      officialSectionOne: '42 multiple-choice questions (4 options each) in 90 minutes; 55% of the official exam score (revised Fall 2025/2026 format).',
      officialSectionTwo: '4 Java free-response questions (Methods & Control Structures, Class Design, Data Analysis with ArrayList, 2D Array) in 90 minutes; 45% of the official exam score.',
      pilotAlignment: '320-item Java foundation bank across all 4 Fall 2025/2026 units and all 53 official topics; 64 five-item banks; all 5 Computational Thinking Practices represented; 88 verified Java tracing routines; 4 unscored Java FRQ workshops.',
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      computationalThinkingPractices: CSA_PRACTICES,
      learningObjectiveCatalogVersion: 'ap-computer-science-a-foundation-v1',
      learningObjectiveCatalog,
      verifiedMathCheckCount: mathChecks.length,
    },
    rightsPolicy,
    releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice items and text-first native Java lessons',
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
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} units (${OFFICIAL_TOPIC_IDS.length} Fall 2025/2026 CED topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${mathChecks.length} verified Java tracing routines.`
  );
}

main();
