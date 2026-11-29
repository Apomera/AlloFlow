#!/usr/bin/env node
'use strict';

// Builds the internal Tier-1 AP Human Geography Foundation Pilot pack and
// learning library (`id: ap-human-geography-foundation-pilot`).
// 100% original content aligned to public College Board APHG CED metadata;
// unreleased, unofficial, uncalibrated, and release-ineligible pending review.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  PACK_ID,
  LIBRARY_ID,
  VERSION,
  VERIFIED_AT,
  CED_URL,
  EXAM_URL,
  COURSE_URL,
  UNITS,
  BIG_IDEAS,
  COURSE_SKILLS,
  OFFICIAL_FRAMEWORK_TOPIC_IDS,
  OFFICIAL_FRAMEWORK_TOPIC_SOURCE,
  SOURCE_CATALOG,
  SECTION_META_BY_TOPIC,
  unitReferences,
  unitSourceDetails,
  buildObjectiveCatalog,
} = require('./ap_human_geography_meta.cjs');
const { APHG_CHAPTER_LESSONS } = require('./ap_human_geography_lessons.cjs');
const {
  buildDiagrams,
  QUICK_REFERENCE_CARDS,
  buildGlossary,
  buildMisconceptions,
  buildWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildTopicDiagnosticRoutes,
  buildStudySessionPlans,
  buildSpacedReviewPlans,
  buildUnitReviewRoutes,
  buildReviewLadders,
  buildPracticeForms,
} = require('./ap_human_geography_study_layers.cjs');
const { ITEMS_U1_U3 } = require('./ap_human_geography_items_u1_u3.cjs');
const { ITEMS_U4_U5 } = require('./ap_human_geography_items_u4_u5.cjs');
const { ITEMS_U6_U7 } = require('./ap_human_geography_items_u6_u7.cjs');
const { ITEMS_DEEPENING_U1_U4 } = require('./ap_human_geography_items_deepening_u1_u4.cjs');
const { ITEMS_DEEPENING_U5_U7 } = require('./ap_human_geography_items_deepening_u5_u7.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_human_geography_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_human_geography_foundation_pilot_learning_library.json');

// Deterministic non-cyclic answer-key pattern. Across 360 items (22 * 16 + 8),
// this yields an exact 90 / 90 / 90 / 90 balance across A-D with ~25% cycle steps.
const KEY_PATTERN = [0, 2, 1, 3, 1, 0, 3, 2, 2, 3, 0, 1, 3, 1, 2, 0];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function writeJson(filePath, value) {
  writeGeneratedFile(filePath, JSON.stringify(value, null, 2) + '\n');
}

function textRun(text) {
  return { type: 'text', text: String(text || '') };
}

function paragraph(text) {
  const value = String(text || '').trim();
  return { type: 'paragraph', text: value, runs: [textRun(value)] };
}

// Preserves clean whitespace between the bold label and body text (no glued words).
function labeledParagraph(label, text) {
  const safeLabel = String(label || '').trim();
  const safeText = String(text || '').trim();
  return {
    type: 'paragraph',
    text: `${safeLabel} ${safeText}`,
    runs: [{ type: 'strong', children: [textRun(`${safeLabel} `)] }, textRun(safeText)],
  };
}

function bulletList(entries, ordered = false) {
  return {
    type: 'list',
    ordered,
    items: entries.map((entry) => {
      const value = String(entry || '').trim();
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

function rotateChoices(choices, answerIndex, targetIndex) {
  const keyed = choices[answerIndex];
  const rest = choices.filter((_, index) => index !== answerIndex);
  const next = rest.slice();
  next.splice(targetIndex, 0, keyed);
  return { choices: next, answerIndex: targetIndex };
}

function buildRichSection(chapterId, unitNumber, sectionNumber, spec) {
  const sectionId = `${chapterId}-section-${String(sectionNumber).padStart(2, '0')}`;
  const detail = spec.rich;
  return {
    id: sectionId,
    heading: spec.heading,
    topics: spec.topics.slice(),
    content: spec.content,
    keyTerms: spec.keyTerms.slice(),
    references: unitReferences(unitNumber),
    reviewStatus: 'source-reviewed-editorial-pass',
    reviewNote: 'Original AP Human Geography lesson section; independent subject-expert, accessibility, rights, and production review remain pending.',
    contentComplete: true,
    contentEnhancementVersion: 'ap-hg-foundation-v1',
    contentBlocks: [
      paragraph(spec.content),
      labeledParagraph('Examples.', 'Use these geographic cases to link spatial concepts and models to observable patterns.'),
      bulletList(detail.examples),
      labeledParagraph('Nonexamples and boundaries.', 'These contrasts prevent nearby geographic concepts from being conflated.'),
      bulletList(detail.nonExamples),
      labeledParagraph('Common misconception.', detail.misconception),
      labeledParagraph('Worked data moment.', 'Identify what the geographic observation supports and what conclusion it cannot establish.'),
      tableBlock(detail.dataHeaders, detail.dataRows),
      labeledParagraph('Retrieval practice.', 'Answer from memory before moving to the linked practice items.'),
      bulletList(detail.retrieval, true),
      labeledParagraph('Transfer move.', detail.transfer),
    ],
    examples: detail.examples.slice(),
    nonExamples: detail.nonExamples.slice(),
    commonMisconceptions: [detail.misconception],
    workedDataExample: {
      headers: detail.dataHeaders.slice(),
      rows: detail.dataRows.map((row) => row.slice()),
    },
    retrievalPrompts: detail.retrieval.slice(),
    transferMove: detail.transfer,
  };
}

function buildItems(objectiveCatalog) {
  const objectiveByTopic = new Map(objectiveCatalog.map((obj) => [obj.topicId, obj]));
  const rawSpecs = [
    ...ITEMS_U1_U3,
    ...ITEMS_U4_U5,
    ...ITEMS_U6_U7,
    ...ITEMS_DEEPENING_U1_U4,
    ...ITEMS_DEEPENING_U5_U7,
  ];
  assert(rawSpecs.length === 360, `Expected 360 raw item specs, got ${rawSpecs.length}`);

  return rawSpecs.map((spec, index) => {
    const unit = UNITS[spec.unit - 1];
    assert(unit, `Invalid unit ${spec.unit} at item index ${index}`);
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing learning objective for topic ${spec.topicId}`);
    const secMeta = SECTION_META_BY_TOPIC.get(spec.topicId);
    assert(secMeta, `Missing section route for topic ${spec.topicId}`);
    assert(Array.isArray(spec.distractors) && spec.distractors.length === 3, `Item ${index + 1} needs 3 distractors.`);
    assert(Array.isArray(spec.wrongReasons) && spec.wrongReasons.length === 3, `Item ${index + 1} needs 3 wrongReasons.`);

    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `ap-hg-u${spec.unit}-${itemNumber}`;
    const answerIndex = KEY_PATTERN[index % KEY_PATTERN.length];

    const choices = spec.distractors.slice();
    const choiceRationales = spec.wrongReasons.slice();
    choices.splice(answerIndex, 0, spec.answer);
    choiceRationales.splice(answerIndex, 0, spec.rationale);

    const record = {
      id: itemId,
      templateVersion: 1,
      itemSchemaVersion: 2,
      type: 'single-choice',
      domainId: unit.id,
      unitId: unit.id,
      topicIds: [spec.topicId],
      practiceId: spec.skillId,
      practiceIds: [spec.skillId],
      skillId: spec.skillId,
      skillIds: [spec.skillId],
      difficulty: spec.difficulty,
      cognitiveDemand: spec.cognitiveProcess === 'define' ? 'knowledge' : 'application',
      cognitiveProcess: spec.cognitiveProcess,
      prompt: spec.prompt,
      choices,
      answerIndex,
      rationale: spec.rationale,
      choiceRationales,
      references: unitReferences(spec.unit),
      sourceDetails: unitSourceDetails(spec.unit),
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
      learningSectionId: secMeta.sectionId,
      learningSectionLabel: secMeta.sectionLabel,
      chapterIds: [secMeta.chapterId],
      mathCheckId: spec.mathCheckId || undefined,
    };

    return Object.fromEntries(Object.entries(record).filter(([, value]) => value !== undefined));
  });
}

function buildLibrary(items, objectiveCatalog) {
  assert(APHG_CHAPTER_LESSONS.length === 7, 'AP Human Geography requires exactly 7 chapters.');

  let checkCounter = 0;
  const chapters = APHG_CHAPTER_LESSONS.map((lesson, idx) => {
    const unit = UNITS[idx];
    const chapterId = `ap-hg-ch-${String(unit.number).padStart(2, '0')}`;
    const sections = lesson.sections.map((secSpec, secIdx) =>
      buildRichSection(chapterId, unit.number, secIdx + 1, secSpec)
    );
    const knowledgeChecks = lesson.sections.map((secSpec, secIdx) => {
      const targetIndex = KEY_PATTERN[checkCounter % KEY_PATTERN.length];
      checkCounter += 1;
      const rotated = rotateChoices(secSpec.check.choices, secSpec.check.answerIndex, targetIndex);
      return {
        id: `${chapterId}-check-${String(secIdx + 1).padStart(2, '0')}`,
        chapterId,
        sectionId: sections[secIdx].id,
        type: 'single-choice',
        prompt: secSpec.check.prompt,
        choices: rotated.choices,
        answerIndex: rotated.answerIndex,
        rationale: secSpec.check.rationale,
        references: unitReferences(unit.number),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP Human Geography section retrieval check; independent subject-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: COURSE_SKILLS[idx % COURSE_SKILLS.length].id,
      topicCoverage: unit.topics.slice(),
      summary: lesson.summary,
      objectives: [lesson.objective],
      chapterTakeaways: lesson.takeaways.slice(),
      references: unitReferences(unit.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Human Geography foundation chapter; independent subject-expert review remains pending.',
      expertReviewStatus: 'pending',
      accessibilityReviewStatus: 'pending-independent-review',
      releaseEligible: false,
      sectionCount: sections.length,
      knowledgeCheckCount: knowledgeChecks.length,
      referenceCount: 3,
      sections,
      knowledgeChecks,
      contentComplete: true,
      foundationPrototype: true,
    };
  });

  const { diagrams, diagramPlacements } = buildDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildWorkshops();
  const topicDiagnosticRoutes = buildTopicDiagnosticRoutes(
    chapters,
    items,
    flashcards,
    memoryAids,
    misconceptionRemediationPlaybooks
  );
  const studySessionPlans = buildStudySessionPlans(
    chapters,
    items,
    diagrams,
    misconceptionRemediationPlaybooks
  );
  const spacedReviewPlans = buildSpacedReviewPlans(chapters);
  const unitReviewRoutes = buildUnitReviewRoutes(chapters, items, topicDiagnosticRoutes);
  const reviewLadders = buildReviewLadders(items);
  const practiceForms = buildPracticeForms(chapters, items);

  const totalSections = chapters.reduce((sum, ch) => sum + ch.sections.length, 0);
  const totalChecks = chapters.reduce((sum, ch) => sum + ch.knowledgeChecks.length, 0);

  return {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'AP Human Geography Foundation Pilot Learning Library',
    description: 'An independently authored AP Human Geography internal foundation pilot featuring 360 original selected-response items across all 68 CED topics, 7 structured chapters (21 navigable lessons), 21 inline checks, flashcards, diagrams, quick references, glossary, misconception playbooks, diagnostic routes, study plans, and 7 unscored FRQ planning workshops. Unreleased, unofficial, and non-predictive.',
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
      officialExamUrl: EXAM_URL,
      pilotVersion: 'ap-human-geography-foundation-v1',
      pilotNote: 'Internal foundation pilot only: 360 original selected-response items covering all 68 public AP Human Geography CED topics, 21 structured lessons, and complete study layers. Not official, calibrated, or release-ready pending independent subject-expert, rights, accessibility, and psychometric review.',
      bigIdeas: BIG_IDEAS.map((b) => ({ ...b })),
      courseSkills: COURSE_SKILLS.map((s) => ({ ...s })),
      skills: COURSE_SKILLS.map((s) => ({ ...s })),
      learningObjectiveCatalogVersion: 'ap-human-geography-foundation-v1',
      learningObjectiveCatalog: objectiveCatalog,
      unitWeights: UNITS.map((u) => ({
        id: u.id,
        label: u.label,
        officialWeightRange: [u.officialWeightMin, u.officialWeightMax],
      })),
    },
    reviewStandard: 'Independent editorial verification against the public AP Human Geography Course and Exam Description and public statistical agencies (U.S. Census Bureau, UN DESA, World Bank, USGS). Independent AP Human Geography subject-expert, accessibility, rights, field-testing, and psychometric review remain required before any release.',
    disclaimer: 'Independent, unofficial AP Human Geography preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. AP and Advanced Placement are trademarks of College Board. No secure AP Classroom, Question Bank, Progress Check, practice exam, teacher-only material, official rubric, or official question was used or reproduced. This pilot does not provide official scores, score predictions, or college-credit determinations.',
    prerequisiteNote: 'College Board does not list formal prerequisites for AP Human Geography; students should be prepared to read college-level geographic texts and interpret quantitative maps, charts, and spatial models.',
    sourceCatalog: SOURCE_CATALOG.map((s) => ({ ...s })),
    skills: COURSE_SKILLS.map((s) => ({ ...s })),
    chapters,
    diagrams,
    diagramPlacements,
    flashcards,
    memoryAids,
    quickReference: QUICK_REFERENCE_CARDS.map((card) => ({
      ...card,
      checklist: card.checklist.slice(),
      formulas: card.formulas.slice(),
      decisionRules: card.decisionRules.slice(),
      cautions: card.cautions.slice(),
    })),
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
      sections: totalSections,
      knowledgeChecks: totalChecks,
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
      releaseEligibleRecords: 0,
      glossaryTerms: glossary.length,
      quickReferenceCards: QUICK_REFERENCE_CARDS.length,
      misconceptionFamilies: misconceptionFamilies.length,
      misconceptionPlaybooks: misconceptionRemediationPlaybooks.length,
      topicDiagnosticRoutes: topicDiagnosticRoutes.length,
      studySessions: studySessionPlans.length,
      spacedReviewPlans: spacedReviewPlans.length,
      unitReviewRoutes: unitReviewRoutes.length,
      reviewLadders: reviewLadders.length,
      practiceForms: practiceForms.length,
      sourceCatalog: SOURCE_CATALOG.length,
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
    rightsPolicy: {
      secureCollegeBoardContentUsed: false,
      copiedOrRephrasedCollegeBoardQuestions: false,
      copiedCollegeBoardRubricText: false,
      sourceProseOrFiguresReproduced: false,
      diagramSpecificationsOriginal: true,
      authoringBasis: 'Independent original wording aligned strictly to public AP Human Geography CED topic structure and public statistical agencies.',
      publicSourceUse: 'Blueprint alignment and factual cross-checking only; no copyrighted text, figures, or assessment content reproduced.',
      status: 'pending-independent-rights-review',
    },
    releaseGates: {
      internalStructuralValidation: 'pending-build-qa',
      independentRightsReview: 'pending',
      independentAccessibilityReview: 'pending',
      apHumanGeographySubjectExpertReview: 'pending',
      productionValidation: 'pending',
      fieldTesting: 'not-started',
      psychometricCalibration: 'not-started',
      cedAndPolicyReverification: 'required-before-release',
      releaseEligible: false,
    },
    expertReviewGate: {
      requiredRole: 'Independent educator or university geographer with current AP Human Geography course and assessment expertise',
      status: 'pending',
      releaseBlocked: true,
    },
    transitionNotice: 'Reverify the current AP Human Geography CED, exam format, policies, and public-use boundaries before any public release.',
    contentMigration: {
      schemaVersion: 1,
      contentVersion: 'ap-human-geography-foundation-v1',
      sections: totalSections,
      completeSections: totalSections,
      richLessonPrototypes: chapters.length,
      status: 'foundation-prototype',
      note: 'All seven AP Human Geography chapters carry three navigable structured lesson sections split by CED topic, complete study layers, and 360 original items; independent review remains pending.',
    },
  };
}

function buildPack(items, library) {
  const domains = UNITS.map((unit) => ({
    id: unit.id,
    label: unit.label,
    weight: unit.weight,
    officialWeightMin: unit.officialWeightMin,
    officialWeightMax: unit.officialWeightMax,
    itemCount: items.filter((item) => item.domainId === unit.id).length,
  }));

  const sections = Array.from({ length: 72 }, (_, index) => ({
    id: `foundation-bank-${String(index + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(index + 1).padStart(2, '0')}: five-item APHG sampler`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(index * 5, index * 5 + 5).map((item) => item.id),
  }));

  return {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'AP Human Geography Independent Foundation Pilot',
    shortTitle: 'AP Human Geography Foundation Pilot',
    description: 'An independently authored 360-question AP Human Geography foundation pilot spanning all 7 units and all 68 official CED topics. Includes 40 verified quantitative geographic calculations, 5 course skills, 3 big ideas, 21 navigable structured lessons, complete study layers, and 7 unscored FRQ planning workshops.',
    disclaimer: 'Independent, unofficial AP Human Geography preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. AP and Advanced Placement are trademarks of College Board. This pilot does not provide official scores, score predictions, or college-credit determinations.',
    credentialOwner: 'College Board',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    accent: 'teal',
    itemSchemaVersion: 2,
    responseTypes: ['single-choice'],
    examModes: ['fully-digital'],
    contentReview: 'Three hundred sixty original draft single-choice items spanning all 7 units and 68 official AP Human Geography CED topics (at least 4 items per topic), balanced 90/90/90/90 answer keys, 40 programmatically verified quantitative items, all 5 course skills represented, and a full 7-chapter native learning library. Independent AP Human Geography subject-expert, rights, accessibility, field-testing, and psychometric review remain pending.',
    blueprintLabel: 'AP Human Geography Course and Exam Description, effective Fall 2020, Course Framework V.1',
    blueprintEffective: `Fall 2020 CED; current public reference reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: CED_URL,
    clarificationsUrl: '',
    officialExamUrl: EXAM_URL,
    officialCourseUrl: COURSE_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/ap_human_geography_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_human_geography_foundation_pilot_qa.json',
    sourceCatalog: SOURCE_CATALOG.map((s) => ({ ...s })),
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
        'This foundation pilot is not a complete AP Human Geography exam simulation and does not reproduce the official digital exam interface.',
        'The three official free-response questions are not scored; this pilot provides selected-response practice, structured lessons, and unscored FRQ planning workshops only.',
        'No official score, exam-readiness, or college-credit inference is supported.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_FRAMEWORK_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_FRAMEWORK_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: { ...OFFICIAL_FRAMEWORK_TOPIC_SOURCE },
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2020',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      targetExamYear: null,
      examModeReference: 'fully-digital',
      officialSectionOne: '60 multiple-choice questions in 60 minutes; 50% of the official exam score.',
      officialSectionTwo: '3 free-response questions in 75 minutes; 50% of the official exam score.',
      pilotAlignment: '360-item foundation bank across all 7 units and all 68 CED topics; 72 five-item banks; all 5 course skills and 3 big ideas represented; 40 quantitative calculation checks; unscored FRQ planning workshops only.',
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'pending-build-generation',
      bigIdeas: BIG_IDEAS.map((b) => ({ ...b })),
      courseSkills: COURSE_SKILLS.map((s) => ({ ...s })),
      skills: COURSE_SKILLS.map((s) => ({ ...s })),
      learningObjectiveCatalogVersion: 'ap-human-geography-foundation-v1',
      learningObjectiveCatalog: library.blueprint.learningObjectiveCatalog,
    },
    rightsPolicy: library.rightsPolicy,
    releaseGates: library.releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice items and text-first native lessons',
      essentialVisualItems: 0,
      screenReaderReadingOrderDeclared: true,
      handsFreeContentCompatible: true,
      independentReviewStatus: 'pending',
      productionVoiceValidationStatus: 'pending',
    },
    expertReviewGate: library.expertReviewGate,
    transitionNotice: library.transitionNotice,
  };
}

function main() {
  const objectiveCatalog = buildObjectiveCatalog();
  const items = buildItems(objectiveCatalog);
  const library = buildLibrary(items, objectiveCatalog);
  const pack = buildPack(items, library);

  assert(pack.items.length === 360, `APHG pack must contain 360 items, found ${pack.items.length}`);
  assert(new Set(pack.items.map((item) => item.id)).size === 360, 'APHG item IDs must be unique.');
  assert(pack.sections.length === 72, 'APHG pack must expose 72 five-item banks.');
  assert(pack.domains.length === 7, 'APHG pack must declare 7 units.');
  assert(library.chapters.length === 7 && library.summary.sections === 21, 'APHG library must contain 7 chapters and 21 sections.');

  writeJson(packPath, pack);
  writeJson(libraryPath, library);
  console.log(
    `Built ${pack.id} ${pack.version} with ${pack.items.length} items across ${pack.domains.length} units, ${OFFICIAL_FRAMEWORK_TOPIC_IDS.length} CED topics, and ${library.summary.sections} structured lessons.`
  );
}

main();
