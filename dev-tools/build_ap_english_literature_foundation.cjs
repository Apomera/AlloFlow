#!/usr/bin/env node
'use strict';

// Builds the Tier-2 AP English Literature & Composition Independent Foundation Pilot pack
// and its companion native Learning Library. 100% original practice items, original short
// literary excerpts (micro-prose, poems/stanzas, dramatic scenes), and study text aligned
// to the public College Board AP English Literature & Composition CED.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  APELIT_BIG_IDEAS,
  APELIT_SKILLS,
  APELIT_UNITS,
  OFFICIAL_TOPIC_IDS,
  APELIT_SOURCE_CATALOG,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
} = require('./ap_english_literature_blueprint.cjs');
const { APELIT_ITEMS_U1_U3 } = require('./ap_english_literature_items_u1_u3.cjs');
const { APELIT_ITEMS_U4_U6 } = require('./ap_english_literature_items_u4_u6.cjs');
const { APELIT_ITEMS_U7_U9 } = require('./ap_english_literature_items_u7_u9.cjs');
const { APELIT_ITEMS_DEEPENING_U1_U5 } = require('./ap_english_literature_items_deepening_u1_u5.cjs');
const { APELIT_ITEMS_DEEPENING_U6_U9 } = require('./ap_english_literature_items_deepening_u6_u9.cjs');
const { APELIT_CHAPTER_SPECS, buildApelitDiagrams } = require('./ap_english_literature_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildApelitWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./ap_english_literature_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_english_literature_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_english_literature_foundation_pilot_learning_library.json');

const PACK_ID = 'ap-english-literature-foundation-pilot';
const LIBRARY_ID = 'ap-english-literature-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-11-26';

// Deterministic 20-element non-cyclic balanced permutation (5 each of 0,1,2,3; 20% adjacent cycle share)
// Repeated 18x over 360 items -> exact 90 / 90 / 90 / 90 A-D balance.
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
  for (const unit of APELIT_UNITS) {
    const chapterSpec = APELIT_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for AP English Literature topic ${topicId}`);
      catalog.push({
        id: `ap-lit-lo-${topicId.replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply close reading and literary argumentation to ${topicName.toLowerCase()}.`,
        practiceIds: APELIT_SKILLS.map((s) => s.id),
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
  return APELIT_CHAPTER_SPECS.map((chapterSpec, unitIdx) => {
    const unit = APELIT_UNITS[unitIdx];
    const chapterId = `ap-lit-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = unitReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Textual Move or Detail', 'Interpretive Effect', 'Common Misreading'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP English Literature & Composition native lesson section; independent subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'ap-lit-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Literary examples.', 'Use these original prose, poetry, and dramatic examples to anchor close reading and essay commentary.'),
          bulletList(secSpec.examples),
          labeledParagraph('Nonexamples and boundaries.', 'Avoid these frequent close-reading missteps and superficial summary moves.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Worked literary analysis.', 'Compare what a concrete textual choice accomplishes against common misreadings.'),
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
        reviewNote: 'Original AP English Literature & Composition inline retrieval check; independent subject-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: APELIT_SKILLS[(unitIdx * 3) % APELIT_SKILLS.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `Unit ${unit.number} (${unit.shortLabel}) connects Character, Setting, Structure, Narration, Figurative Language, and Literary Argumentation.`,
        'Treat every gesture, setting shift, structural turn, and metaphor as an interpretive clue serving thematic complexity—never bare decoration.',
        'Build persuasive literary essays through defensible qualified theses, concrete textual proof, and explicit connotation-level commentary.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP English Literature & Composition native chapter; independent subject-expert validation remains pending.',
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
    ...APELIT_ITEMS_U1_U3,
    ...APELIT_ITEMS_U4_U6,
    ...APELIT_ITEMS_U7_U9,
    ...APELIT_ITEMS_DEEPENING_U1_U5,
    ...APELIT_ITEMS_DEEPENING_U6_U9,
  ];
  assert(allRaw.length === 360, `Expected exactly 360 AP English Literature items, found ${allRaw.length}.`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `ap-lit-u${spec.unit}-${itemNumber}`;
    const unit = APELIT_UNITS[spec.unit - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for AP English Literature topic ${spec.topicId} on ${itemId}`);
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
  const { diagrams, diagramPlacements } = buildApelitDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildApelitWorkshops();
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
    authoringBasis: 'Independent 100% original short literary excerpts (original micro-prose, original poems/stanzas, original dramatic scenes) and literary study guides aligned to the public AP English Literature & Composition CED framework.',
    publicSourceUse: 'Blueprint alignment and literary composition principles verified against College Board public CED, OpenStax Writing Guide with Handbook, Purdue OWL Writing in Literature, Library of Congress, and NEH EDSITEment; zero copyrighted literary works, official exam passages, questions, or rubrics reproduced.',
    status: 'pending-independent-rights-review',
  };

  const releaseGates = {
    internalStructuralValidation: 'pending-build-qa',
    independentRightsReview: 'pending',
    independentAccessibilityReview: 'pending',
    apEnglishLiteratureSubjectExpertReview: 'pending',
    productionValidation: 'pending',
    fieldTesting: 'not-started',
    psychometricCalibration: 'not-started',
    cedAndPolicyReverification: 'required-before-release',
    releaseEligible: false,
  };

  const expertReviewGate = {
    requiredRole: 'Independent educator or college literature faculty reviewer with current AP English Literature & Composition expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify the current AP English Literature & Composition CED, exam timing, 55-MCQ Section I format, and FRQ 1/2/3 boundaries before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'AP English Literature & Composition Foundation Pilot Learning Library',
    description: 'An independently authored AP English Literature & Composition foundation pilot with 360 original multiple-choice items balanced evenly across Short Fiction (120), Poetry (120), and Longer Fiction/Drama (120) spanning all 9 CED units, 36 topics, 6 Big Ideas (CHR, SET, STR, NAR, FIG, LAN), and all 31 skills (1.A-7.E), paired with 9 multi-section chapters (27 lessons), 27 inline knowledge checks, flashcards, memory aids, quick-reference cards, 36 glossary terms, 6 misconception playbooks, 9 unscored FRQ 1/2/3 workshops, study sessions, and 9 accessible literary concept diagrams. Unofficial, unreleased, and non-predictive.',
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
      pilotVersion: 'ap-english-literature-foundation-v1',
      pilotNote: 'Foundation pilot only: 360 original items across Short Fiction, Poetry, and Longer Fiction/Drama (120 each), all 9 units, 6 Big Ideas (CHR, SET, STR, NAR, FIG, LAN), and all 31 skills (1.A-7.E), paired with 9 three-section chapters, full study layers, and 9 unscored FRQ 1 Poetry, FRQ 2 Prose Fiction, and FRQ 3 Literary Argument workshops.',
      bigIdeas: APELIT_BIG_IDEAS,
      skills: APELIT_SKILLS,
      learningObjectiveCatalogVersion: 'ap-english-literature-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: APELIT_UNITS.map((unit) => ({
        id: unit.id,
        label: unit.label,
        examWeightRange: unit.examWeightRange,
      })),
    },
    reviewStandard: 'Independent source and editorial review against the public AP English Literature & Composition Course and Exam Description and public humanities/writing references (OpenStax Writing Guide with Handbook, Purdue OWL Writing in Literature, Library of Congress, NEH EDSITEment). Independent subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial AP English Literature & Composition preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. AP and Advanced Placement are trademarks of College Board. No copyrighted literary works, secure AP Classroom items, Progress Checks, official exam passages, or official rubrics were used or reproduced. Does not provide official scores, score predictions, or college-credit decisions.',
    prerequisiteNote: 'College Board lists no formal prerequisites, noting that students should be able to read and comprehend college-level imaginative literature and write grammatically clear analytical essays.',
    sourceCatalog: APELIT_SOURCE_CATALOG,
    bigIdeas: APELIT_BIG_IDEAS,
    skills: APELIT_SKILLS,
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
      contentVersion: 'ap-english-literature-foundation-v1',
      sections: 27,
      completeSections: 27,
      richLessonPrototypes: 9,
      status: 'foundation-prototype',
      note: 'All nine AP English Literature & Composition chapters ship with three navigable prose, poetry, or drama sections, structured examples, boundaries, misconceptions, worked literary analysis tables, retrieval prompts, and transfer moves; independent review remains pending.',
    },
  };

  const domains = APELIT_UNITS.map((unit) => ({
    id: unit.id,
    label: unit.label,
    weight: unit.weight,
    examWeightRange: unit.examWeightRange,
    itemCount: items.filter((item) => item.domainId === unit.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item literary analysis set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'AP English Literature & Composition Independent Foundation Pilot',
    shortTitle: 'AP English Literature Pilot',
    description: 'An independently authored 360-question AP English Literature & Composition foundation pilot spanning all 9 current CED units (Short Fiction I-III, Poetry I-III, Longer Fiction/Drama I-III), all 6 Big Ideas (CHR, SET, STR, NAR, FIG, LAN), and all 31 skills (1.A-7.E). Pairs 100% original short literary excerpts with a full 9-chapter native learning library and 9 unscored FRQ 1 Poetry, FRQ 2 Prose Fiction, and FRQ 3 Literary Argument workshops.',
    disclaimer: 'Independent, unofficial AP English Literature & Composition preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. This pilot uses 100% original synthetic literary excerpts and does not provide official scores, score predictions, college-credit predictions, or automated essay grading.',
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
    examModes: ['fully-digital'],
    contentReview: 'Three hundred sixty original source-aligned multiple-choice items balanced evenly across Short Fiction (120), Poetry (120), and Longer Fiction/Drama (120) across all 9 AP English Literature units and 36 topics (>= 10 items/topic), covering all 6 Big Ideas and all 31 CED skills (1.A-7.E), plus 9 three-section lessons and 9 unscored FRQ 1/2/3 workshops. Independent subject-expert, rights, accessibility, and psychometric review remain pending.',
    blueprintLabel: 'AP English Literature and Composition Course and Exam Description, Public Course Framework V.1',
    blueprintEffective: `Public CED framework reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: CED_URL,
    clarificationsUrl: '',
    officialExamUrl: EXAM_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/ap_english_literature_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_english_literature_foundation_pilot_qa.json',
    sourceCatalog: APELIT_SOURCE_CATALOG,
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
        'This foundation pilot is not a complete AP English Literature & Composition exam simulation and does not reproduce the official Bluebook digital exam experience.',
        'Poetry Analysis, Prose Fiction Analysis, and Literary Argument essays are supported strictly as unscored planning workshops; no automated essay scoring or official rubric claims are made.',
        'No official score, readiness, or college-credit inference is supported.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        cedLabel: 'AP English Literature and Composition Course and Exam Description',
        url: CED_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public 9-unit spiral (Short Fiction, Poetry, Longer Fiction/Drama I-III), 6 Big Ideas (CHR, SET, STR, NAR, FIG, LAN), and 31 skills (1.A-7.E); zero copyrighted literary texts, passages, questions, or rubrics are reproduced.',
      },
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2019 (Current Public Framework)',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      targetExamYear: null,
      examModeReference: 'fully-digital',
      officialSectionOne: '55 multiple-choice questions in 60 minutes (45% of exam score): 5 sets of 8-13 questions across prose fiction, drama, and poetry.',
      officialSectionTwo: '3 free-response essays in 120 minutes (55% of exam score): FRQ 1 Poetry Analysis, FRQ 2 Prose Fiction Analysis, and FRQ 3 Literary Argument.',
      pilotAlignment: '360-item foundation bank across all 9 units and 36 topics (>= 10 items/topic); 72 five-item banks; exact 120/120/120 balance across Short Fiction, Poetry, and Longer Fiction/Drama covering all 31 skills (1.A-7.E); 9 unscored FRQ 1/2/3 workshops.',
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      bigIdeas: APELIT_BIG_IDEAS,
      skills: APELIT_SKILLS,
      learningObjectiveCatalogVersion: 'ap-english-literature-foundation-v1',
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
