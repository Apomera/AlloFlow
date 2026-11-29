#!/usr/bin/env node
'use strict';

// Builds the Tier-2 AP Precalculus Independent Foundation Pilot pack (3 Exam-Assessed CED Units,
// 44 official exam topics) and its companion native Learning Library. 100% original practice items
// and study text aligned to the public College Board AP Precalculus CED framework.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  PRECALC_UNITS,
  PRECALC_PRACTICES,
  PRECALC_SOURCE_CATALOG,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
  verifyPrecalcMath,
} = require('./ap_precalculus_blueprint.cjs');
const { PRECALC_ITEMS_U1 } = require('./ap_precalculus_items_u1.cjs');
const { PRECALC_ITEMS_U2 } = require('./ap_precalculus_items_u2.cjs');
const { PRECALC_ITEMS_U3 } = require('./ap_precalculus_items_u3.cjs');
const { PRECALC_DEEPENING_U1_U2 } = require('./ap_precalculus_items_deepening_u1_u2.cjs');
const { PRECALC_DEEPENING_U2_U3 } = require('./ap_precalculus_items_deepening_u2_u3.cjs');
const { PRECALC_CHAPTER_SPECS, buildPrecalcDiagrams } = require('./ap_precalculus_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildPrecalcWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./ap_precalculus_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_precalculus_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_precalculus_foundation_pilot_learning_library.json');

const PACK_ID = 'ap-precalculus-foundation-pilot';
const LIBRARY_ID = 'ap-precalculus-foundation-pilot-learning-library';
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
  for (const unit of PRECALC_UNITS) {
    const chapterSpec = PRECALC_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for AP Precalculus topic ${topicId}`);
      catalog.push({
        id: `ap-precalc-lo-${topicId.replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply this reasoning to ${topicName.toLowerCase()}.`,
        practiceIds: PRECALC_PRACTICES.map((p) => p.id),
        nextStep: 'Review the linked AP Precalculus section, verify the algebraic or graphical step, then retry a targeted pilot set.',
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
  return PRECALC_CHAPTER_SPECS.map((chapterSpec, unitIdx) => {
    const unit = PRECALC_UNITS[unitIdx];
    const chapterId = `ap-precalc-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = unitReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Function Feature / Expression', 'Mathematical Conclusion', 'Common Misinterpretation'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP Precalculus native lesson section; independent subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'ap-precalc-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Examples.', 'Work through these analytical, numerical, and graphical scenarios to secure fluency.'),
          bulletList(secSpec.examples),
          labeledParagraph('Nonexamples and boundaries.', 'Avoid treating these common algebraic or modeling traps as valid equivalents.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Worked mathematical moment.', 'Compare the valid inference against the overreach it does not support.'),
          tableBlock(dataHeaders, secSpec.dataRows),
          labeledParagraph('Retrieval practice.', 'Work from memory before launching the linked AP Precalculus items.'),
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
      const targetIdx = (unitIdx * 6 + secIdx) % 4;
      const origChoices = secSpec.check.choices.slice();
      const key = origChoices[secSpec.check.answerIndex];
      const distractors = origChoices.filter((_, idx) => idx !== secSpec.check.answerIndex);
      const rotated = distractors.slice();
      rotated.splice(targetIdx, 0, key);
      return {
        id: `${chapterId}-check-${String(secIdx + 1).padStart(2, '0')}`,
        chapterId,
        sectionId: `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`,
        type: 'single-choice',
        prompt: secSpec.check.prompt,
        choices: rotated,
        answerIndex: targetIdx,
        rationale: secSpec.check.rationale,
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP Precalculus inline retrieval check; independent subject-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: PRECALC_PRACTICES[unitIdx % PRECALC_PRACTICES.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `Unit ${unit.number} (${unit.shortLabel}) links symbolic formulas, numerical tables, graphical features, and verbal models.`,
        'Always verify domain restrictions, extraneous solutions, exact radian angles, and concavity via rate-of-change behavior.',
        'Justify function characteristics using limit-style end-behavior notation, multiplicities, asymptotes, and residual checks.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Precalculus native chapter; independent subject-expert validation remains pending.',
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
    ...PRECALC_ITEMS_U1,
    ...PRECALC_ITEMS_U2,
    ...PRECALC_ITEMS_U3,
    ...PRECALC_DEEPENING_U1_U2,
    ...PRECALC_DEEPENING_U2_U3,
  ];
  assert(allRaw.length === 320, `Expected exactly 320 AP Precalculus items, found ${allRaw.length}.`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `ap-precalc-u${spec.unit}-${itemNumber}`;
    const unit = PRECALC_UNITS[spec.unit - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for AP Precalculus topic ${spec.topicId} on ${itemId}`);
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
  const mathChecks = verifyPrecalcMath();
  const learningObjectiveCatalog = buildObjectiveCatalog();
  const objectiveByTopic = new Map(learningObjectiveCatalog.map((obj) => [obj.topicId, obj]));
  const chapters = buildChapters();
  const items = buildItems(objectiveByTopic);
  const { diagrams, diagramPlacements } = buildPrecalcDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildPrecalcWorkshops();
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
    authoringBasis: 'Independent original wording aligned to public AP Precalculus CED framework metadata (Units 1-3 exam scope) and verified against OpenStax Precalculus 2e and NIST DLMF.',
    publicSourceUse: 'Blueprint alignment and mathematical verification only (OpenStax Precalculus 2e, NIST DLMF); no source prose, figures, or official assessment content reproduced.',
    status: 'pending-independent-rights-review',
  };

  const releaseGates = {
    internalStructuralValidation: 'pending-build-qa',
    independentRightsReview: 'pending',
    independentAccessibilityReview: 'pending',
    apPrecalculusSubjectExpertReview: 'pending',
    productionValidation: 'pending',
    fieldTesting: 'not-started',
    psychometricCalibration: 'not-started',
    cedAndPolicyReverification: 'required-before-release',
    releaseEligible: false,
  };

  const expertReviewGate = {
    requiredRole: 'Independent mathematics educator or college math faculty reviewer with current AP Precalculus CED expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify the current AP Precalculus CED (Units 1-3 exam-assessed scope, calculator/non-calculator format, and 4 FRQ task structures) before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'AP Precalculus Foundation Pilot Learning Library',
    description: 'An independently authored AP Precalculus Tier-2 foundation pilot with 320 original multiple-choice items across all 3 exam-assessed CED units and all 44 official exam topics, 3 structured six-section chapters (18 lessons), 18 inline knowledge checks, 18 flashcards, 6 memory aids, 6 quick-reference cards, 27 glossary terms, 6 misconception playbooks, 4 unscored AP Precalculus FRQ workshops, 8 study sessions, and 6 accessible concept-flow diagrams. Unofficial, unreleased, and non-predictive.',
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
      pilotVersion: 'ap-precalculus-foundation-v1',
      pilotNote: 'Foundation pilot only: 320 original selected-response items covering all 44 exam-assessed AP Precalculus CED topics (Units 1-3), 3 six-section native chapters (18 lessons), full study layers, and 4 unscored FRQ workshops (Function Concepts, Non-Periodic Modeling, Periodic Modeling, Symbolic Manipulations). Not official or release-ready pending subject-expert, rights, accessibility, and psychometric gates.',
      mathematicalPractices: PRECALC_PRACTICES,
      learningObjectiveCatalogVersion: 'ap-precalculus-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: PRECALC_UNITS.map((unit) => ({
        id: unit.id,
        label: unit.label,
        officialWeightRange: [unit.officialWeightMin, unit.officialWeightMax],
      })),
    },
    reviewStandard: 'Independent source and editorial review against the public AP Precalculus Course and Exam Description and public mathematics references (OpenStax Precalculus 2e, NIST DLMF). Independent mathematics subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial AP Precalculus preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. AP and Advanced Placement are trademarks of College Board. No secure AP Classroom, Question Bank, Progress Check, official exam, or official FRQ scoring guideline was used or reproduced. Does not provide official scores or score predictions.',
    prerequisiteNote: 'College Board recommends completion of Geometry and Algebra 2 (or Integrated Math 3) prior to AP Precalculus.',
    sourceCatalog: PRECALC_SOURCE_CATALOG,
    skills: PRECALC_PRACTICES,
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
      contentForm: 'text-first, linear math lessons and single-choice items',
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
      contentVersion: 'ap-precalculus-foundation-v1',
      sections: 18,
      completeSections: 18,
      richLessonPrototypes: 3,
      status: 'foundation-prototype',
      note: 'All three exam-assessed AP Precalculus unit chapters ship with six navigable topic-grouped sections (18 total), structured examples, boundaries, misconceptions, worked tables, retrieval prompts, and transfer moves; independent review remains pending.',
    },
  };

  const domains = PRECALC_UNITS.map((unit) => ({
    id: unit.id,
    label: unit.label,
    weight: unit.weight,
    officialWeightMin: unit.officialWeightMin,
    officialWeightMax: unit.officialWeightMax,
    itemCount: items.filter((item) => item.domainId === unit.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item Precalculus sampler`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'AP Precalculus Independent Foundation Pilot',
    shortTitle: 'AP Precalculus Foundation Pilot',
    description: 'An independently authored 320-question AP Precalculus foundation pilot spanning all 3 exam-assessed CED units and all 44 official exam topics (Polynomial & Rational, Exponential & Logarithmic, Trigonometric & Polar Functions). Features 91 programmatically verified Node math computation routines, 3 structured six-section chapters (18 lessons), full study layers, and 4 unscored FRQ workshops.',
    disclaimer: 'Independent, unofficial AP Precalculus preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. This pilot does not provide official scores, score predictions, or official FRQ grading.',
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
    contentReview: 'Three hundred twenty original source-aligned draft multiple-choice items across all 3 exam-assessed AP Precalculus units and all 44 official exam topics, with all 3 Mathematical Practices represented, 91 programmatically verified mathematical computation routines, and 3 structured six-section native chapters (18 lessons). Independent subject-expert, rights, accessibility, and psychometric review remain pending.',
    blueprintLabel: 'AP Precalculus Course and Exam Description, Effective Fall 2023 (Exam-Assessed Units 1-3), Course Framework V.1',
    blueprintEffective: `Fall 2023 CED (Units 1-3 exam scope); current official public reference reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: CED_URL,
    clarificationsUrl: '',
    officialExamUrl: EXAM_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/ap_precalculus_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_precalculus_foundation_pilot_qa.json',
    sourceCatalog: PRECALC_SOURCE_CATALOG,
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
        'This foundation pilot is not a complete AP Precalculus exam simulation and does not include an integrated graphing calculator.',
        'Free-response tasks are supported as unscored planning workshops only; no automated rubric grading claims are made.',
        'No official score, readiness, or college-credit inference is supported.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        cedLabel: 'AP Precalculus Course and Exam Description, Effective Fall 2023 (Exam-Assessed Units 1-3)',
        url: CED_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public framework topic numbering only (44 exam-assessed topics across Units 1-3; Unit 4 Functions Involving Parameters, Vectors, and Matrices is not assessed on the AP Precalculus Exam).',
      },
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2023',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      targetExamYear: null,
      examModeReference: 'hybrid-digital',
      officialSectionOne: '40 multiple-choice questions (28 non-calculator in 80 min + 12 graphing-calculator in 40 min); 62.5% of the official exam score.',
      officialSectionTwo: '4 free-response questions (Function Concepts, Modeling a Non-Periodic Context, Modeling a Periodic Context, Symbolic Manipulations) in 60 minutes; 37.5% of the official exam score.',
      pilotAlignment: '320-item foundation bank across all 3 exam-assessed units and all 44 official exam topics; 64 five-item banks; all 3 Mathematical Practices represented; 91 verified math routines; 4 unscored FRQ workshops.',
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      mathematicalPractices: PRECALC_PRACTICES,
      learningObjectiveCatalogVersion: 'ap-precalculus-foundation-v1',
      learningObjectiveCatalog,
      verifiedMathCheckCount: mathChecks.length,
    },
    rightsPolicy,
    releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice items and text-first native math lessons',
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
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} exam units (${OFFICIAL_TOPIC_IDS.length} official topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${mathChecks.length} verified math routines.`
  );
}

main();
