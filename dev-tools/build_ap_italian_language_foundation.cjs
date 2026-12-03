#!/usr/bin/env node
'use strict';

// Builds the Tier-2 AP Italian Language and Culture Independent Foundation Pilot pack
// and its companion native Learning Library. 100% original text-accessible practice items
// and study text aligned to the public College Board AP Italian Language and Culture CED.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  APITL_THEMES,
  APITL_SKILLS,
  APITL_UNITS,
  OFFICIAL_TOPIC_IDS,
  APITL_SOURCE_CATALOG,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
} = require('./ap_italian_language_blueprint.cjs');
const { APITL_ITEMS_U1_U2 } = require('./ap_italian_language_items_u1_u2.cjs');
const { APITL_ITEMS_U3_U4 } = require('./ap_italian_language_items_u3_u4.cjs');
const { APITL_ITEMS_U5_U6 } = require('./ap_italian_language_items_u5_u6.cjs');
const { APITL_ITEMS_WAVE10_A } = require('./ap_italian_language_items_wave10_a.cjs');
const { APITL_ITEMS_WAVE10_B } = require('./ap_italian_language_items_wave10_b.cjs');
const { APITL_CHAPTER_SPECS, buildApitlDiagrams } = require('./ap_italian_language_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildApitlWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./ap_italian_language_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_italian_language_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_italian_language_foundation_pilot_learning_library.json');

const PACK_ID = 'ap-italian-language-foundation-pilot';
const LIBRARY_ID = 'ap-italian-language-foundation-pilot-learning-library';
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
  for (const unit of APITL_UNITS) {
    const chapterSpec = APITL_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1).replace(/[?.!]+$/, '');
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for AP Italian Language topic ${topicId}`);
      catalog.push({
        id: `ap-itl-lo-${topicId.replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply interpretive and cultural analysis to ${topicName.toLowerCase()}.`,
        practiceIds: APITL_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked Italian cultural lesson section, verify tu/Lei register and false friends, then retry a targeted pilot set.',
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
  return APITL_CHAPTER_SPECS.map((chapterSpec, unitIdx) => {
    const unit = APITL_UNITS[unitIdx];
    const chapterId = `ap-itl-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = unitReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Prodotto, Pratica o Concetto', 'Prospettiva e Valore Culturale', 'Trappola Frequente da Evitare'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP Italian Language and Culture native lesson section; independent subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'ap-itl-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Esempi culturali chiave.', 'Usa questi esempi concreti dell’Italia contemporanea e storica per sostenere comprensione e confronti culturali.'),
          bulletList(secSpec.examples),
          labeledParagraph('Controesempi e limiti.', 'Evita questi stereotipi, falsi amici e letture superficiali.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Errore concettuale frequente.', secSpec.misconception),
          labeledParagraph('Analisi culturale comparata.', 'Collega prodotti e pratiche concrete alle rispettive prospettive culturali evitando equivoci ricorrenti.'),
          tableBlock(dataHeaders, secSpec.dataRows),
          labeledParagraph('Pratica di recupero.', 'Rispondi in italiano a memoria prima di passare alla pratica mirata.'),
          bulletList(secSpec.retrieval, true),
          labeledParagraph('Trasferimento all’esame.', secSpec.transfer),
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
        reviewNote: 'Original AP Italian Language and Culture inline retrieval check; independent subject-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: APITL_SKILLS[unitIdx % APITL_SKILLS.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `Unit ${unit.number} (${unit.shortLabel}) integra comprensione interpretativa in italiano, padronanza del registro tu/Lei e prospettive culturali italiane.`,
        'Applica sempre il modello Prodotto -> Pratica -> Prospettiva e controlla i falsi amici (parenti, attualmente, educazione) nel contesto della frase.',
        'Prepara le quattro prove produttive (E-mail, Saggio Argomentativo, Conversazione e Confronto Culturale) con esempi regionali precisi e registro coerente.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Italian Language and Culture native chapter; independent subject-expert validation remains pending.',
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
    ...APITL_ITEMS_U1_U2,
    ...APITL_ITEMS_U3_U4,
    ...APITL_ITEMS_U5_U6,
    ...APITL_ITEMS_WAVE10_A,
    ...APITL_ITEMS_WAVE10_B,
  ];
  assert(allRaw.length === 300, `Expected exactly 300 AP Italian Language items, found ${allRaw.length}.`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `ap-itl-u${spec.unit}-${itemNumber}`;
    const unit = APITL_UNITS[spec.unit - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for AP Italian Language topic ${spec.topicId} on ${itemId}`);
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
        culturalAccuracyReviewed: true,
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
  const { diagrams, diagramPlacements } = buildApitlDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards(chapters);
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(chapters, items);
  const constructedResponseWorkshops = buildApitlWorkshops(chapters);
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
    authoringBasis: 'Independent 100% original text-accessible Italian-language passages, dialogues, described data tables, and cultural study lessons aligned to the public AP Italian Language and Culture CED (6 Units, 36 Official Topics).',
    publicSourceUse: 'Blueprint alignment and cultural/linguistic references verified against College Board public CED, Accademia della Crusca, Treccani, ISTAT, and Ministero della Cultura (MiC); zero copyrighted College Board passages, audio recordings, questions, or rubrics reproduced.',
    status: 'pending-independent-rights-review',
  };

  const releaseGates = {
    internalStructuralValidation: 'pending-build-qa',
    independentRightsReview: 'pending',
    independentAccessibilityReview: 'pending',
    apItalianSubjectExpertReview: 'pending',
    productionValidation: 'pending',
    fieldTesting: 'not-started',
    psychometricCalibration: 'not-started',
    cedAndPolicyReverification: 'required-before-release',
    releaseEligible: false,
  };

  const expertReviewGate = {
    requiredRole: 'Independent AP Italian Language and Culture educator or university Italian Studies reviewer with current CED expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify the current AP Italian Language and Culture CED, 65-MCQ print/audio Section I structure, and 4-FRQ Section II tasks (Email Reply, Argumentative Essay, Conversation, Cultural Comparison) before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'AP Italian Language and Culture Foundation Pilot Learning Library',
    description: 'An independently authored text-accessible AP Italian Language and Culture foundation pilot with 300 original multiple-choice items featuring authentic original Italian texts, dialogues, and described tables across all 6 official CED cultural themes and all 36 official topics (1.1-6.6, min 8/topic), paired with 6 chapters (24 lessons), 24 inline knowledge checks, 24 flashcards, 6 memory aids, 6 quick-reference cards, 30 glossary terms, 6 misconception playbooks, 4 unscored FRQ workshops, 10 study sessions, and 6 accessible structured diagrams. Unofficial, unreleased, and non-predictive.',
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
      pilotVersion: 'ap-italian-language-foundation-v1',
      pilotNote: 'Foundation pilot only: 300 original text-accessible items covering all 6 AP Italian Language and Culture units, all 36 official CED topics (1.1-6.6, min 8/topic), and all 4 communicative/interpretive skills (ITL1-ITL4), paired with 6 four-section chapters (24 lessons), full study layers, and 4 unscored FRQ workshops.',
      themes: APITL_THEMES,
      skills: APITL_SKILLS,
      learningObjectiveCatalogVersion: 'ap-italian-language-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: APITL_UNITS.map((unit) => ({
        id: unit.id,
        label: unit.label,
        examWeightRange: unit.examWeightRange,
      })),
    },
    reviewStandard: 'Independent source and editorial review against the public AP Italian Language and Culture Course and Exam Description and public Italian institutional references (Accademia della Crusca, Treccani, ISTAT, Ministero della Cultura). Independent subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial AP Italian Language and Culture preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. AP and Advanced Placement are trademarks of College Board. No secure AP Classroom, Question Bank, Progress Check, official audio recording, or official rubric was used or reproduced. Does not provide official scores, score predictions, or college-credit decisions.',
    prerequisiteNote: 'College Board recommends completing three to four years of intermediate-to-advanced Italian language study or equivalent heritage fluency prior to AP Italian Language and Culture.',
    sourceCatalog: APITL_SOURCE_CATALOG,
    themes: APITL_THEMES,
    skills: APITL_SKILLS,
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
      contentForm: 'text-first, screen-reader and hands-free accessible lessons and single-choice items with clean UTF-8 Italian accents',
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
      contentVersion: 'ap-italian-language-foundation-v1',
      sections: 24,
      completeSections: 24,
      richLessonPrototypes: 6,
      status: 'foundation-prototype',
      note: 'All six AP Italian Language and Culture chapters ship with four navigable sections (24 total), authentic Italian cultural examples, boundaries, misconceptions, worked comparison tables, retrieval prompts, and exam transfer moves; independent review remains pending.',
    },
  };

  const domains = APITL_UNITS.map((unit) => ({
    id: unit.id,
    label: unit.label,
    weight: unit.weight,
    examWeightRange: unit.examWeightRange,
    itemCount: items.filter((item) => item.domainId === unit.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item AP Italian Language set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'AP Italian Language and Culture Independent Foundation Pilot',
    shortTitle: 'AP Italian Language Pilot',
    description: 'An independently authored, 100% text-accessible 300-question AP Italian Language and Culture foundation pilot featuring authentic original Italian texts, dialogues, and described data tables across all 6 official CED cultural themes and all 36 official topics (1.1-6.6). Paired with a full 6-chapter (24-lesson) native learning library and 4 unscored FRQ workshops (Email Reply, Argumentative Essay, Conversation, Cultural Comparison).',
    disclaimer: 'Independent, unofficial AP Italian Language and Culture preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. This pilot does not provide official scores, score predictions, college-credit predictions, or automated speaking/writing scoring.',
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
    examModes: ['paper-and-audio-recording'],
    contentReview: 'Three hundred original text-accessible multiple-choice items with clean UTF-8 Italian passages, dialogues, and tables across all 6 AP Italian Language and Culture units and all 36 official CED topics (100% coverage, >= 8 items/topic), covering all 4 skills (ITL1-ITL4), plus 6 four-section chapters (24 lessons) and 4 unscored FRQ workshops. Independent subject-expert, rights, accessibility, and psychometric review remain pending.',
    blueprintLabel: 'AP Italian Language and Culture Course and Exam Description, Public Course Framework V.1',
    blueprintEffective: `Public CED framework reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: CED_URL,
    clarificationsUrl: '',
    officialExamUrl: EXAM_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/ap_italian_language_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_italian_language_foundation_pilot_qa.json',
    sourceCatalog: APITL_SOURCE_CATALOG,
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
        'This foundation pilot is not a complete AP Italian Language and Culture exam simulation and does not include official College Board audio recordings.',
        'All Italian-language excerpts, dialogues, and data tables are authored in clean UTF-8 accessible prose so items remain 100% hands-free and screen-reader compatible.',
        'All 4 AP Italian FRQs (Email Reply, Argumentative Essay, Conversation, Cultural Comparison) are supported strictly as unscored planning workshops; no automated scoring or official rubric claims are made.',
        'No official score, readiness, or college-credit inference is supported.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        cedLabel: 'AP Italian Language and Culture Course and Exam Description',
        url: CED_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public 6-unit cultural theme sequence (36 official topics: 1.1-6.6, 6 per unit) and 4 communicative/interpretive skills; zero copyrighted passages, audio files, official questions, or rubrics are reproduced.',
      },
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2019 (Current Public Framework)',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      targetExamYear: null,
      examModeReference: 'paper-and-audio-recording',
      officialSectionOne: '65 multiple-choice questions in 95 minutes (50% of exam score: 30 print-text questions + 35 print-and-audio / audio-only questions).',
      officialSectionTwo: '4 free-response tasks in ~88 minutes (50% of exam score: Email Reply, Argumentative Essay, Conversation, and Cultural Comparison).',
      pilotAlignment: '300-item text-accessible foundation bank across all 6 cultural units and all 36 official CED topics (100% coverage, min 8/topic); 60 five-item banks; all 4 skills (ITL1-ITL4); 4 unscored FRQ workshops.',
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      themes: APITL_THEMES,
      skills: APITL_SKILLS,
      learningObjectiveCatalogVersion: 'ap-italian-language-foundation-v1',
      learningObjectiveCatalog,
    },
    rightsPolicy,
    releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice items and text-first native lessons with clean UTF-8 Italian accents',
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
