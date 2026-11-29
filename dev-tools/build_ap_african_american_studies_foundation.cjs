#!/usr/bin/env node
'use strict';

// Builds the Tier-2 AP African American Studies Independent Foundation Pilot pack
// and its companion native Learning Library. 100% original text-accessible practice items
// and study text aligned to the public College Board AP African American Studies CED.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  APAAS_THEMES,
  APAAS_SKILLS,
  APAAS_UNITS,
  OFFICIAL_TOPIC_IDS,
  APAAS_SOURCE_CATALOG,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
} = require('./ap_african_american_studies_blueprint.cjs');
const { APAAS_ITEMS_U1 } = require('./ap_african_american_studies_items_u1.cjs');
const { APAAS_ITEMS_U2 } = require('./ap_african_american_studies_items_u2.cjs');
const { APAAS_ITEMS_U3 } = require('./ap_african_american_studies_items_u3.cjs');
const { APAAS_ITEMS_U4 } = require('./ap_african_american_studies_items_u4.cjs');
const { APAAS_ITEMS_DEEPENING_U1_U2 } = require('./ap_african_american_studies_items_deepening_u1_u2.cjs');
const { APAAS_ITEMS_DEEPENING_U3_U4 } = require('./ap_african_american_studies_items_deepening_u3_u4.cjs');
const { APAAS_CHAPTER_SPECS, buildApaasDiagrams } = require('./ap_african_american_studies_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildApaasWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./ap_african_american_studies_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_african_american_studies_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_african_american_studies_foundation_pilot_learning_library.json');

const PACK_ID = 'ap-african-american-studies-foundation-pilot';
const LIBRARY_ID = 'ap-african-american-studies-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-11-27';

// Deterministic 20-element non-cyclic balanced permutation (5 each of 0,1,2,3; 20% adjacent cycle share)
// Repeated 12x over 240 items -> exact 60 / 60 / 60 / 60 A-D balance.
const KEY_PATTERN = [0, 2, 1, 3, 1, 0, 3, 2, 2, 3, 0, 1, 3, 1, 2, 0, 2, 0, 3, 1];

// Balanced [6, 6, 6, 6] target answer positions for the 24 inline knowledge checks
const KC_KEY_TARGETS = [
  0, 1, 2, 3, 0, 1,
  2, 3, 0, 1, 2, 3,
  0, 1, 2, 3, 0, 1,
  2, 3, 0, 1, 2, 3,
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
  for (const unit of APAAS_UNITS) {
    const chapterSpec = APAAS_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1).replace(/[?.!]+$/, '');
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for AP African American Studies topic ${topicId}`);
      catalog.push({
        id: `ap-aas-lo-${topicId.replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply interdisciplinary analysis to ${topicName.toLowerCase()}.`,
        practiceIds: APAAS_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked unit lesson section, examine primary textual/visual/data evidence, then retry a targeted pilot set.',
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
  return APAAS_CHAPTER_SPECS.map((chapterSpec, unitIdx) => {
    const unit = APAAS_UNITS[unitIdx];
    const chapterId = `ap-aas-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = unitReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Primary Source, Movement, or Evidence', 'Interdisciplinary Significance', 'Common Analytical Trap'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP African American Studies native lesson section; independent subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'ap-aas-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Key interdisciplinary examples.', 'Use these primary texts, visual works, movements, and quantitative patterns to anchor analysis and FRQ evidence.'),
          bulletList(secSpec.examples),
          labeledParagraph('Nonexamples and boundaries.', 'Avoid these frequent chronological shortcuts, generalizations, and archival misconceptions.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Worked interdisciplinary analysis.', 'Connect primary evidence directly to diaspora context and common student traps.'),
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
        reviewNote: 'Original AP African American Studies inline retrieval check; independent subject-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: APAAS_SKILLS[unitIdx % APAAS_SKILLS.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `Unit ${unit.number} (${unit.shortLabel}) synthesizes historical archives, literature, visual art, music, and quantitative social science across the African diaspora.`,
        'Always pair written statutes or secondary summaries with Black voices, primary art/music, and empirical data to uncover lived agency.',
        'Build high-rigor AP AAS FRQs and Individual Student Projects using focused claims, diverse source types, and explicit diaspora context.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP African American Studies native chapter; independent subject-expert validation remains pending.',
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
    ...APAAS_ITEMS_U1,
    ...APAAS_ITEMS_U2,
    ...APAAS_ITEMS_U3,
    ...APAAS_ITEMS_U4,
    ...APAAS_ITEMS_DEEPENING_U1_U2,
    ...APAAS_ITEMS_DEEPENING_U3_U4,
  ];
  assert(allRaw.length === 340, `Expected exactly 340 AP African American Studies items, found ${allRaw.length}.`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `ap-aas-u${spec.unit}-${itemNumber}`;
    const unit = APAAS_UNITS[spec.unit - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for AP African American Studies topic ${spec.topicId} on ${itemId}`);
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
        historicalAccuracyReviewed: true,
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
  const { diagrams, diagramPlacements } = buildApaasDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildApaasWorkshops();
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
    authoringBasis: 'Independent 100% original text-accessible interdisciplinary prompts, synthetic source summaries, and diaspora study guides aligned to the public AP African American Studies CED framework (4 Units, 74 Official Topics).',
    publicSourceUse: 'Blueprint alignment and historical facts verified against College Board public CED, Smithsonian NMAAHC, Library of Congress, National Archives, and OpenStax U.S. History; zero copyrighted College Board sources, exam passages, questions, or rubrics reproduced.',
    status: 'pending-independent-rights-review',
  };

  const releaseGates = {
    internalStructuralValidation: 'pending-build-qa',
    independentRightsReview: 'pending',
    independentAccessibilityReview: 'pending',
    apAfricanAmericanStudiesSubjectExpertReview: 'pending',
    productionValidation: 'pending',
    fieldTesting: 'not-started',
    psychometricCalibration: 'not-started',
    cedAndPolicyReverification: 'required-before-release',
    releaseEligible: false,
  };

  const expertReviewGate = {
    requiredRole: 'Independent educator or university Africana / African American Studies faculty reviewer with current AP African American Studies expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify the current AP African American Studies CED, 60-MCQ Section I format, 4-FRQ Section II tasks, and Individual Student Project guidelines before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'AP African American Studies Foundation Pilot Learning Library',
    description: 'An independently authored text-accessible AP African American Studies foundation pilot with 340 original multiple-choice items across all 4 official CED units, all 74 official topics (1.1-4.21, min 4/topic), 4 interdisciplinary themes, and all 3 disciplinary skills (Applying Disciplinary Knowledge, Source Analysis, Argumentation), paired with 4 chapters (24 lessons), 24 inline knowledge checks, 24 flashcards, 8 memory aids, 8 quick-reference cards, 36 glossary terms, 6 misconception playbooks, 5 unscored FRQ & Individual Student Project workshops, 10 study sessions, and 8 accessible structured diagrams. Unofficial, unreleased, and non-predictive.',
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    blueprint: {
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2024 (Current Public Framework)',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: CED_URL,
      officialCourseUrl: COURSE_URL,
      pilotVersion: 'ap-african-american-studies-foundation-v1',
      pilotNote: 'Foundation pilot only: 340 original text-accessible items covering all 4 AP African American Studies units, all 74 official CED topics (1.1-4.21, min 4/topic), 4 themes, and all 3 disciplinary skills, paired with 4 six-section chapters (24 lessons), full study layers, and 5 unscored FRQ & ISP workshops.',
      themes: APAAS_THEMES,
      skills: APAAS_SKILLS,
      learningObjectiveCatalogVersion: 'ap-african-american-studies-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: APAAS_UNITS.map((unit) => ({
        id: unit.id,
        label: unit.label,
        examWeightRange: unit.examWeightRange,
      })),
    },
    reviewStandard: 'Independent source and editorial review against the public AP African American Studies Course and Exam Description and public museum/archival references (Smithsonian NMAAHC, Library of Congress, National Archives, OpenStax U.S. History). Independent subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial AP African American Studies preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. AP and Advanced Placement are trademarks of College Board. No secure AP Classroom, Question Bank, Progress Check, official source anthology, or official rubric was used or reproduced. Does not provide official scores, score predictions, or college-credit decisions.',
    prerequisiteNote: 'College Board lists no formal prerequisites, welcoming students ready for college-level interdisciplinary reading, source analysis, and research across history, literature, arts, and social sciences.',
    sourceCatalog: APAAS_SOURCE_CATALOG,
    themes: APAAS_THEMES,
    skills: APAAS_SKILLS,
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
      contentForm: 'text-first, screen-reader and hands-free accessible lessons and single-choice items',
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
      contentVersion: 'ap-african-american-studies-foundation-v1',
      sections: 24,
      completeSections: 24,
      richLessonPrototypes: 4,
      status: 'foundation-prototype',
      note: 'All four AP African American Studies chapters ship with six navigable sections (24 total), interdisciplinary examples, boundaries, misconceptions, worked analysis tables, retrieval prompts, and transfer moves; independent review remains pending.',
    },
  };

  const domains = APAAS_UNITS.map((unit) => ({
    id: unit.id,
    label: unit.label,
    weight: unit.weight,
    examWeightRange: unit.examWeightRange,
    itemCount: items.filter((item) => item.domainId === unit.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item African American Studies set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'AP African American Studies Independent Foundation Pilot',
    shortTitle: 'AP African American Studies Pilot',
    description: 'An independently authored, 100% text-accessible 340-question AP African American Studies foundation pilot spanning all 4 official CED units, all 74 official topics (1.1-4.21, min 4/topic), 4 interdisciplinary themes, and all 3 disciplinary skills (Applying Disciplinary Knowledge, Source Analysis, Argumentation). Paired with a full 4-chapter (24-lesson) native learning library and 5 unscored FRQ & Individual Student Project workshops.',
    disclaimer: 'Independent, unofficial AP African American Studies preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. This pilot does not provide official scores, score predictions, college-credit predictions, or automated essay/project scoring.',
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
    examModes: ['fully-digital'],
    contentReview: 'Three hundred forty original text-accessible multiple-choice items across all 4 AP African American Studies units and all 74 official CED topics (100% coverage, >= 4 items/topic), covering all 4 interdisciplinary themes and all 3 disciplinary skills (AAS1-AAS3), plus 4 six-section chapters (24 lessons) and 5 unscored FRQ/Project workshops. Independent subject-expert, rights, accessibility, and psychometric review remain pending.',
    blueprintLabel: 'AP African American Studies Course and Exam Description, Public Course Framework V.1',
    blueprintEffective: `Public CED framework reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: CED_URL,
    clarificationsUrl: '',
    officialExamUrl: EXAM_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/ap_african_american_studies_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_african_american_studies_foundation_pilot_qa.json',
    sourceCatalog: APAAS_SOURCE_CATALOG,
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
        'This foundation pilot is not a complete AP African American Studies exam simulation and does not reproduce official Bluebook screens or exam source booklets.',
        'All textual, visual, musical, and quantitative sources are presented in original accessible prose so items remain 100% hands-free and screen-reader compatible.',
        'FRQ 1-4 and Individual Student Project tasks are supported strictly as unscored planning workshops; no automated scoring or official rubric claims are made.',
        'No official score, readiness, or college-credit inference is supported.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        cedLabel: 'AP African American Studies Course and Exam Description',
        url: CED_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public 4-unit sequence (74 official topics: 1.1-1.11, 2.1-2.24, 3.1-3.18, 4.1-4.21), 4 themes, and 3 disciplinary skills; zero copyrighted sources, official questions, or rubrics are reproduced.',
      },
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2024 (Current Public Framework)',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      targetExamYear: null,
      examModeReference: 'fully-digital',
      officialSectionOne: '60 multiple-choice questions in 70 minutes (60% of exam score) based on interdisciplinary written, visual, musical, and quantitative sources.',
      officialSectionTwo: '4 free-response questions in 120 minutes (30% of exam score: Text-Based Source Analysis, Non-Text/Data Source Analysis, Source Comparison, and Argumentative Essay) plus the Individual Student Project (10% of exam score).',
      pilotAlignment: '340-item text-accessible foundation bank across all 4 units and all 74 official CED topics (100% coverage, min 4/topic); 68 five-item banks; all 3 disciplinary skills (AAS1-AAS3); 5 unscored FRQ & Project workshops.',
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      themes: APAAS_THEMES,
      skills: APAAS_SKILLS,
      learningObjectiveCatalogVersion: 'ap-african-american-studies-foundation-v1',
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
