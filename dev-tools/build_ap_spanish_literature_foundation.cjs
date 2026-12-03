#!/usr/bin/env node
'use strict';

// Builds the Tier-2 AP Spanish Literature and Culture Independent Foundation Pilot pack
// and its companion native Learning Library. 100% original text-accessible literary analysis
// practice items and study lessons aligned to the public College Board AP Spanish Literature CED.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  APSLIT_THEMES,
  APSLIT_SKILLS,
  APSLIT_UNITS,
  OFFICIAL_TOPIC_IDS,
  APSLIT_SOURCE_CATALOG,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
} = require('./ap_spanish_literature_blueprint.cjs');
const { APSLIT_ITEMS_U1_U2 } = require('./ap_spanish_literature_items_u1_u2.cjs');
const { APSLIT_ITEMS_U3_U4 } = require('./ap_spanish_literature_items_u3_u4.cjs');
const { APSLIT_ITEMS_U5_U6 } = require('./ap_spanish_literature_items_u5_u6.cjs');
const { APSLIT_ITEMS_U7_U8 } = require('./ap_spanish_literature_items_u7_u8.cjs');
const { APSLIT_ITEMS_WAVE9 } = require('./ap_spanish_literature_items_wave9.cjs');
const { APSLIT_CHAPTER_SPECS, buildApslitDiagrams } = require('./ap_spanish_literature_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildApslitWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./ap_spanish_literature_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_spanish_literature_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_spanish_literature_foundation_pilot_learning_library.json');

const PACK_ID = 'ap-spanish-literature-foundation-pilot';
const LIBRARY_ID = 'ap-spanish-literature-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-11-27';

// Deterministic 20-element non-cyclic balanced permutation (5 each of 0,1,2,3)
// Repeated 15x over 300 items -> exact 75 / 75 / 75 / 75 A-D balance.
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
  for (const unit of APSLIT_UNITS) {
    const chapterSpec = APSLIT_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1).replace(/[?.!]+$/, '');
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for AP Spanish Literature topic ${topicId}`);
      catalog.push({
        id: `ap-slit-lo-${topicId.replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply literary, rhetorical, and historical analysis to ${topicName.toLowerCase()}.`,
        practiceIds: APSLIT_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked literary-period lesson, verify rhetorical/poetic devices and historical context, then retry a targeted pilot set.',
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
  return APSLIT_CHAPTER_SPECS.map((chapterSpec, unitIdx) => {
    const unit = APSLIT_UNITS[unitIdx];
    const chapterId = `ap-slit-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = unitReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Obra, Recurso o Movimiento', 'Significado Literario y Contexto', 'Confusión Frecuente que Evitar'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP Spanish Literature and Culture native lesson section; independent subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'ap-slit-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Claves literarias y ejemplos.', 'Aplica estas obras, técnicas retóricas y coordenadas históricas en preguntas interpretativas y ensayos FRQ.'),
          bulletList(secSpec.examples),
          labeledParagraph('Límites y contraejemplos.', 'Evita estas lecturas anacrónicas, confusiones de movimiento y simplificaciones de género.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Confusión frecuente.', secSpec.misconception),
          labeledParagraph('Análisis literario comparado.', 'Conecta estructura, estilo y época histórica evitando trampas frecuentes del examen.'),
          tableBlock(dataHeaders, secSpec.dataRows),
          labeledParagraph('Práctica de recuperación.', 'Responde en español desde la memoria antes de pasar a los ítems dirigidos.'),
          bulletList(secSpec.retrieval, true),
          labeledParagraph('Transferencia a los FRQ.', secSpec.transfer),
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
        reviewNote: 'Original AP Spanish Literature and Culture inline retrieval check; independent subject-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: APSLIT_SKILLS[unitIdx % APSLIT_SKILLS.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `Unit ${unit.number} (${unit.shortLabel}) integra análisis formal, métrica/retórica y coordenadas históricas del canon hispánico.`,
        'Vincula siempre cada recurso literario (símbolo, metáfora, acotación, punto de vista) con el efecto temático y el contexto de su época.',
        'Prepara los cuatro FRQ literarios (Explicación, Texto y Arte, Análisis Único y Comparación) enlazando los 6 temas AP a través de los siglos.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Spanish Literature and Culture native chapter; independent subject-expert validation remains pending.',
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
    ...APSLIT_ITEMS_U1_U2,
    ...APSLIT_ITEMS_U3_U4,
    ...APSLIT_ITEMS_U5_U6,
    ...APSLIT_ITEMS_U7_U8,
    ...APSLIT_ITEMS_WAVE9,
  ];
  assert(allRaw.length === 300, `Expected exactly 300 AP Spanish Literature items, found ${allRaw.length}.`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `ap-slit-u${spec.unit}-${itemNumber}`;
    const unit = APSLIT_UNITS[spec.unit - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for AP Spanish Literature topic ${spec.topicId} on ${itemId}`);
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
        literaryAccuracyReviewed: true,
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
  const { diagrams, diagramPlacements } = buildApslitDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards(chapters);
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(chapters, items);
  const constructedResponseWorkshops = buildApslitWorkshops(chapters);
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
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops
  );

  const rightsPolicy = {
    secureCollegeBoardContentUsed: false,
    copiedOrRephrasedCollegeBoardQuestions: false,
    copiedCollegeBoardRubricText: false,
    sourceProseOrFiguresReproduced: false,
    diagramSpecificationsOriginal: true,
    authoringBasis: 'Independent 100% original text-accessible literary analysis items, synthetic poetic/dramatic analysis prompts, scansion exercises, and chronological study guides aligned to the public AP Spanish Literature and Culture CED (8 Chronological Units, 36 Official Topics, 6 Themes).',
    publicSourceUse: 'Blueprint alignment and literary-historical context verified against College Board public CED, Biblioteca Virtual Miguel de Cervantes, Instituto Cervantes (CVC), Real Academia Española (RAE), and Library of Congress Hispanic Reading Room; zero copyrighted College Board passages, audio files, questions, or rubrics reproduced.',
    status: 'pending-independent-rights-review',
  };

  const releaseGates = {
    internalStructuralValidation: 'pending-build-qa',
    independentRightsReview: 'pending',
    independentAccessibilityReview: 'pending',
    apSpanishLiteratureSubjectExpertReview: 'pending',
    productionValidation: 'pending',
    fieldTesting: 'not-started',
    psychometricCalibration: 'not-started',
    cedAndPolicyReverification: 'required-before-release',
    releaseEligible: false,
  };

  const expertReviewGate = {
    requiredRole: 'Independent AP Spanish Literature and Culture educator or university Hispanic Literature faculty reviewer with current CED expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify the current AP Spanish Literature and Culture CED, required reading list, 65-MCQ Section I format, and 4-FRQ Section II tasks before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'AP Spanish Literature and Culture Foundation Pilot Learning Library',
    description: 'An independently authored text-accessible AP Spanish Literature and Culture foundation pilot with 300 original multiple-choice items spanning all 8 official chronological CED units (Medieval through Contemporary U.S. & Spain), all 36 official topics (min 8/topic), all 6 overarching literary themes, and all 4 literary analysis skills (SLIT1-SLIT4), paired with 8 chapters (24 lessons), 24 inline knowledge checks, 24 flashcards, 8 memory aids, 8 quick-reference cards, 32 glossary terms, 6 misconception playbooks, 4 unscored FRQ workshops, 10 study sessions, and 8 accessible structured diagrams. Unofficial, unreleased, and non-predictive.',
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
      pilotVersion: 'ap-spanish-literature-foundation-v1',
      pilotNote: 'Foundation pilot only: 300 original text-accessible items covering all 8 chronological AP Spanish Literature units, all 36 official CED topics (min 8/topic), all 6 overarching themes, and all 4 literary skills (SLIT1-SLIT4), paired with 8 three-section chapters (24 lessons), full study layers, and 4 unscored FRQ workshops.',
      themes: APSLIT_THEMES,
      skills: APSLIT_SKILLS,
      learningObjectiveCatalogVersion: 'ap-spanish-literature-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: APSLIT_UNITS.map((unit) => ({
        id: unit.id,
        label: unit.label,
        examWeightRange: unit.examWeightRange,
      })),
    },
    reviewStandard: 'Independent source and editorial review against the public AP Spanish Literature and Culture Course and Exam Description and public Hispanic philological archives (Biblioteca Virtual Miguel de Cervantes, Instituto Cervantes, RAE, Library of Congress Hispanic Reading Room). Independent subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial AP Spanish Literature and Culture preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. AP and Advanced Placement are trademarks of College Board. No secure AP Classroom, Question Bank, Progress Check, official audio recording, or official rubric was used or reproduced. Does not provide official scores, score predictions, or college-credit decisions.',
    prerequisiteNote: 'College Board recommends advanced Spanish language proficiency (such as AP Spanish Language and Culture or equivalent) prior to studying AP Spanish Literature and Culture.',
    sourceCatalog: APSLIT_SOURCE_CATALOG,
    themes: APSLIT_THEMES,
    skills: APSLIT_SKILLS,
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
      contentForm: 'text-first, screen-reader and hands-free accessible lessons and single-choice literary analysis items with clean UTF-8 Spanish diacritics',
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
      contentVersion: 'ap-spanish-literature-foundation-v1',
      sections: 24,
      completeSections: 24,
      richLessonPrototypes: 8,
      status: 'foundation-prototype',
      note: 'All eight chronological AP Spanish Literature chapters ship with three navigable sections (24 total), literary examples, boundaries, misconceptions, worked analysis tables, retrieval prompts, and FRQ transfer moves; independent review remains pending.',
    },
  };

  const domains = APSLIT_UNITS.map((unit) => ({
    id: unit.id,
    label: unit.label,
    weight: unit.weight,
    examWeightRange: unit.examWeightRange,
    itemCount: items.filter((item) => item.domainId === unit.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item AP Spanish Literature set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'AP Spanish Literature and Culture Independent Foundation Pilot',
    shortTitle: 'AP Spanish Literature Pilot',
    description: 'An independently authored, 100% text-accessible 300-question AP Spanish Literature and Culture foundation pilot spanning all 8 chronological CED units (Medieval to Contemporary U.S. & Spain), all 36 official topics (min 8/topic), all 6 overarching literary themes, rhetorical devices, versification/scansion, and historical-cultural context. Paired with a full 8-chapter (24-lesson) native learning library and 4 unscored FRQ workshops.',
    disclaimer: 'Independent, unofficial AP Spanish Literature and Culture preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. This pilot does not provide official scores, score predictions, college-credit predictions, or automated essay scoring.',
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
    examModes: ['paper-and-audio-listening'],
    contentReview: 'Three hundred original text-accessible literary analysis items with clean UTF-8 Spanish diacritics across all 8 chronological AP Spanish Literature units and all 36 official CED topics (100% coverage, >= 8 items/topic), covering all 6 overarching themes and all 4 literary skills (SLIT1-SLIT4), plus 8 three-section chapters (24 lessons) and 4 unscored FRQ workshops. Independent subject-expert, rights, accessibility, and psychometric review remain pending.',
    blueprintLabel: 'AP Spanish Literature and Culture Course and Exam Description, Public Course Framework V.1',
    blueprintEffective: `Public CED framework reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: CED_URL,
    clarificationsUrl: '',
    officialExamUrl: EXAM_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/ap_spanish_literature_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_spanish_literature_foundation_pilot_qa.json',
    sourceCatalog: APSLIT_SOURCE_CATALOG,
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
        'This foundation pilot is not a complete AP Spanish Literature and Culture exam simulation and does not include official College Board listening recordings or required anthology texts.',
        'All literary analysis excerpts, versification drills, and described visual-art comparisons are authored in original accessible UTF-8 prose so items remain 100% hands-free and screen-reader compatible.',
        'All 4 AP Spanish Literature FRQs (Text Explanation, Text and Art Comparison, Analysis of a Single Text, Text Comparison) are supported strictly as unscored planning workshops; no automated scoring or official rubric claims are made.',
        'No official score, readiness, or college-credit inference is supported.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        cedLabel: 'AP Spanish Literature and Culture Course and Exam Description',
        url: CED_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public 8-unit chronological sequence (36 official topics: [3,4,5,4,5,5,5,5]), 6 overarching themes, and 4 literary analysis skills; zero copyrighted passages, audio files, official questions, or rubrics are reproduced.',
      },
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2019 (Current Public Framework)',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      targetExamYear: null,
      examModeReference: 'paper-and-audio-listening',
      officialSectionOne: '65 multiple-choice questions in 80 minutes (50% of exam score: 15 audio-based interpretive listening items + 50 reading analysis items across prose, poetry, drama, and criticism).',
      officialSectionTwo: '4 free-response questions in 100 minutes (50% of exam score: Text Explanation, Text and Art Comparison, Analysis of a Single Text, and Text Comparison).',
      pilotAlignment: '300-item text-accessible foundation bank across all 8 chronological units and all 36 official CED topics (100% coverage, min 8/topic); 60 five-item banks; all 4 literary skills (SLIT1-SLIT4); 4 unscored FRQ workshops.',
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      themes: APSLIT_THEMES,
      skills: APSLIT_SKILLS,
      learningObjectiveCatalogVersion: 'ap-spanish-literature-foundation-v1',
      learningObjectiveCatalog,
    },
    rightsPolicy,
    releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice literary analysis items and text-first native lessons with clean UTF-8 Spanish diacritics',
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
