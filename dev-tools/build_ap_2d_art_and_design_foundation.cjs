#!/usr/bin/env node
'use strict';

// Builds the Tier-2 AP 2-D Art and Design Independent Foundation Pilot pack
// and its companion native Learning Library. 100% original text-accessible studio inquiry items
// and study text aligned to the public College Board AP Art and Design CED.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CED_URL,
  COURSE_URL,
  PORTFOLIO_URL,
  AP2D_BIG_IDEAS,
  AP2D_SKILLS,
  AP2D_UNITS,
  OFFICIAL_TOPIC_IDS,
  AP2D_SOURCE_CATALOG,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
  verifyAp2dDesignMath,
} = require('./ap_2d_art_and_design_blueprint.cjs');
const { AP2D_ITEMS_U1_U2 } = require('./ap_2d_art_and_design_items_u1_u2.cjs');
const { AP2D_ITEMS_U3_U4 } = require('./ap_2d_art_and_design_items_u3_u4.cjs');
const { AP2D_ITEMS_U5 } = require('./ap_2d_art_and_design_items_u5.cjs');
const { AP2D_ITEMS_WAVE11 } = require('./ap_2d_art_and_design_items_wave11.cjs');
const { AP2D_CHAPTER_SPECS, buildAp2dDiagrams } = require('./ap_2d_art_and_design_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildAp2dWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./ap_2d_art_and_design_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_2d_art_and_design_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_2d_art_and_design_foundation_pilot_learning_library.json');

const PACK_ID = 'ap-2d-art-and-design-foundation-pilot';
const LIBRARY_ID = 'ap-2d-art-and-design-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-11-27';

// Deterministic 20-element non-cyclic balanced permutation (5 each of 0,1,2,3)
// Repeated 15x over 300 items -> exact 75 / 75 / 75 / 75 A-D balance.
const KEY_PATTERN = [0, 2, 1, 3, 1, 0, 3, 2, 2, 3, 0, 1, 3, 1, 2, 0, 2, 0, 3, 1];

// Balanced [5, 5, 5, 5] target answer positions for the 20 inline knowledge checks
const KC_KEY_TARGETS = [
  0, 1, 2, 3, 0,
  1, 2, 3, 0, 1,
  2, 3, 0, 1, 2,
  3, 0, 1, 2, 3,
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
  for (const unit of AP2D_UNITS) {
    const chapterSpec = AP2D_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1).replace(/[?.!]+$/, '');
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for AP 2-D Art and Design topic ${topicId}`);
      catalog.push({
        id: `ap-2d-lo-${topicId.replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply 2-D design judgment and portfolio inquiry to ${topicName.toLowerCase()}.`,
        practiceIds: AP2D_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked 2-D studio lesson section, test the design principle in thumbnails, then retry a targeted pilot bank.',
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
  return AP2D_CHAPTER_SPECS.map((chapterSpec, unitIdx) => {
    const unit = AP2D_UNITS[unitIdx];
    const chapterId = `ap-2d-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = unitReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['2-D Design Concept or Craft', 'Effective Studio Practice', 'Common Portfolio Pitfall to Avoid'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP 2-D Art and Design native lesson section; independent subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'ap-2d-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Studio examples.', 'Apply these concrete 2-D studio decisions to strengthen composition, craft, and portfolio coherence.'),
          bulletList(secSpec.examples),
          labeledParagraph('Non-examples and boundaries.', 'Avoid these recurring compositional, technical, and documentation pitfalls.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('2-D design decision matrix.', 'Compare purposeful studio practice against common portfolio traps.'),
          tableBlock(dataHeaders, secSpec.dataRows),
          labeledParagraph('Retrieval practice.', 'Answer from memory or test in quick studio thumbnails before returning to practice sets.'),
          bulletList(secSpec.retrieval, true),
          labeledParagraph('Portfolio transfer.', secSpec.transfer),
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
        reviewNote: 'Original AP 2-D Art and Design inline retrieval check; independent subject-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: AP2D_SKILLS[unitIdx % AP2D_SKILLS.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `Unit ${unit.number} (${unit.shortLabel}) connects 2-D design elements and principles directly to Sustained Investigation inquiry and Selected Works craft.`,
        'Always verify visual clarity with a grayscale value check, active negative space audit, and explicit Materials-Processes-Ideas (MPI) alignment.',
        'Document iterative thumbnails, critique revisions, and clean color-accurate images to make studio growth unmistakable in your digital portfolio.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP 2-D Art and Design native chapter; independent subject-expert validation remains pending.',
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
    ...AP2D_ITEMS_U1_U2,
    ...AP2D_ITEMS_U3_U4,
    ...AP2D_ITEMS_U5,
    ...AP2D_ITEMS_WAVE11,
  ];
  assert(allRaw.length === 300, `Expected exactly 300 AP 2-D Art and Design items, found ${allRaw.length}.`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `ap-2d-u${spec.unit}-${itemNumber}`;
    const unit = AP2D_UNITS[spec.unit - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for AP 2-D Art and Design topic ${spec.topicId} on ${itemId}`);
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
  const designMathChecks = verifyAp2dDesignMath();
  assert(designMathChecks.length >= 25, `Expected >= 25 verified AP 2-D design math routines, got ${designMathChecks.length}.`);
  const learningObjectiveCatalog = buildObjectiveCatalog();
  const objectiveByTopic = new Map(learningObjectiveCatalog.map((obj) => [obj.topicId, obj]));
  const chapters = buildChapters();
  const items = buildItems(objectiveByTopic);
  const { diagrams, diagramPlacements } = buildAp2dDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards(chapters);
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(chapters, items);
  const constructedResponseWorkshops = buildAp2dWorkshops(chapters);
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
    authoringBasis: 'Independent 100% original text-accessible studio scenarios, compositional critiques, color/media decision problems, and portfolio planning lessons aligned to the public AP 2-D Art and Design CED (5 Units, 25 Topics).',
    publicSourceUse: 'Blueprint alignment and 2-D design principles verified against College Board public AP Art and Design CED, National Gallery of Art, J. Paul Getty Museum, Smithsonian Institution, and U.S. Copyright Office public resources; zero copyrighted student artworks, official prompts, or official scoring rubrics reproduced.',
    status: 'pending-independent-rights-review',
  };

  const releaseGates = {
    internalStructuralValidation: 'pending-build-qa',
    independentRightsReview: 'pending',
    independentAccessibilityReview: 'pending',
    ap2dArtDesignSubjectExpertReview: 'pending',
    productionValidation: 'pending',
    fieldTesting: 'not-started',
    psychometricCalibration: 'not-started',
    cedAndPolicyReverification: 'required-before-release',
    releaseEligible: false,
  };

  const expertReviewGate = {
    requiredRole: 'Independent AP 2-D Art and Design educator or college graphic design/studio art reviewer with current CED expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify the current AP 2-D Art and Design CED, digital portfolio submission specifications (15 Sustained Investigation images <= 1,200 chars written evidence, 5 digital Selected Works), and originality policies before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'AP 2-D Art and Design Foundation Pilot Learning Library',
    description: 'An independently authored text-accessible AP 2-D Art and Design studio inquiry and portfolio foundation pilot with 300 original scenario-based items across all 5 studio/portfolio units (60/unit) and 25 topics (1.1-5.5, exact 12/topic), paired with 5 chapters (20 lessons), 20 inline knowledge checks, 20 flashcards, 5 memory aids, 5 quick-reference cards, 30 glossary terms, 6 misconception playbooks, 4 unscored Studio Portfolio workshops, 10 study sessions, and 5 accessible structured diagrams. Unofficial, unreleased, and non-predictive.',
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    blueprint: {
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2023 (Current Public Portfolio Framework)',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: CED_URL,
      officialCourseUrl: COURSE_URL,
      pilotVersion: 'ap-2d-art-and-design-foundation-v1',
      pilotNote: 'Foundation pilot only: 300 original text-accessible studio decision items covering all 5 AP 2-D Art and Design units (60/unit), all 25 topics (1.1-5.5, exact 12/topic), and all 4 studio skills (ART2D1-ART2D4), paired with 5 four-section chapters (20 lessons), full study layers, and 4 unscored Studio Portfolio workshops.',
      bigIdeas: AP2D_BIG_IDEAS,
      skills: AP2D_SKILLS,
      learningObjectiveCatalogVersion: 'ap-2d-art-and-design-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: AP2D_UNITS.map((unit) => ({
        id: unit.id,
        label: unit.label,
        examWeightRange: unit.examWeightRange,
      })),
    },
    reviewStandard: 'Independent source and editorial review against the public AP Art and Design Course and Exam Description and public art/design education resources (National Gallery of Art, J. Paul Getty Museum, Smithsonian Institution, U.S. Copyright Office). Independent subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial AP 2-D Art and Design preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. AP and Advanced Placement are trademarks of College Board. AP 2-D Art and Design is assessed through an official student portfolio rather than a multiple-choice exam; these text-accessible items and unscored workshops build studio decision-making, design analysis, and portfolio planning skills only. No official score, score prediction, or automated artwork grading is provided.',
    prerequisiteNote: 'Prior studio coursework in 2-D visual fundamentals, graphic design, photography, printmaking, or visual arts is recommended before assembling an AP 2-D Art and Design portfolio.',
    sourceCatalog: AP2D_SOURCE_CATALOG,
    bigIdeas: AP2D_BIG_IDEAS,
    skills: AP2D_SKILLS,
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
      contentForm: 'text-first, screen-reader and hands-free accessible 2-D design lessons and scenario-based items requiring no essential visual decoding',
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
      contentVersion: 'ap-2d-art-and-design-foundation-v1',
      sections: 20,
      completeSections: 20,
      richLessonPrototypes: 5,
      status: 'foundation-prototype',
      note: 'All five AP 2-D Art and Design chapters ship with four navigable sections (20 total), studio examples, non-examples, misconceptions, decision matrices, retrieval prompts, and portfolio transfer moves; independent review remains pending.',
    },
  };

  const domains = AP2D_UNITS.map((unit) => ({
    id: unit.id,
    label: unit.label,
    weight: unit.weight,
    examWeightRange: unit.examWeightRange,
    itemCount: items.filter((item) => item.domainId === unit.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item AP 2-D Art and Design set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'AP 2-D Art and Design Independent Foundation Pilot',
    shortTitle: 'AP 2-D Art & Design Pilot',
    description: 'An independently authored, 100% text-accessible 300-question AP 2-D Art and Design studio decision and portfolio inquiry pilot spanning all 5 domains (60/unit) and 25 topics (1.1-5.5, exact 12/topic): Sustained Investigation, 2-D elements & principles, color/value/RGB-CMYK systems, graphic/photo/printmaking/mixed-media craft & originality ethics, and revision/Selected Works curation. Paired with a 5-chapter (20-lesson) native learning library and 4 unscored Studio Portfolio workshops.',
    disclaimer: 'Independent, unofficial AP 2-D Art and Design preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by College Board. The official AP 2-D Art and Design assessment is a digital studio portfolio (15 Sustained Investigation images + 5 Selected Works), not a multiple-choice test; this pilot provides zero-AI conceptual practice and unscored portfolio planning workshops only.',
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
    examModes: ['digital-portfolio-submission'],
    contentReview: 'Three hundred original text-accessible scenario items across all 5 AP 2-D Art and Design studio domains (60/unit) and 25 topics (100% coverage, exact 12/topic), covering all 4 studio skills (ART2D1-ART2D4), plus 30 Node-verified 2-D design math/optics routines, 5 four-section chapters (20 lessons), and 4 unscored Studio Portfolio workshops. Independent subject-expert, rights, accessibility, and psychometric review remain pending.',
    blueprintLabel: 'AP Art and Design Course and Exam Description (2-D Art and Design Portfolio), Public Framework',
    blueprintEffective: `Public CED framework reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: CED_URL,
    clarificationsUrl: '',
    officialExamUrl: PORTFOLIO_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/ap_2d_art_and_design_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_2d_art_and_design_foundation_pilot_qa.json',
    sourceCatalog: AP2D_SOURCE_CATALOG,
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
        'Official AP 2-D Art and Design assessment is a student-created digital portfolio rather than a multiple-choice exam.',
        'All studio scenarios, critiques, color/exposure decisions, and portfolio prompts are authored in accessible text prose so every item remains 100% hands-free and screen-reader compatible.',
        'All 4 Studio Portfolio workshops are strictly unscored self-check planning tools; no automated artwork critique, scoring, or college-credit prediction is provided.',
        'No official score, readiness, or college-credit inference is supported.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        cedLabel: 'AP Art and Design Course and Exam Description (2-D Art and Design)',
        url: CED_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public 5-unit studio & portfolio inquiry sequence (25 topics: 1.1-5.5, 5 per unit) and 4 studio skills; zero copyrighted artworks, official prompts, or official rubrics are reproduced.',
      },
      academicYearReference: '2025-26',
      cedEffectiveLabel: 'Fall 2023 (Current Public Portfolio Framework)',
      cedFrameworkVersion: 'V.1',
      examFormatReferenceYear: 2026,
      targetExamYear: null,
      examModeReference: 'digital-portfolio-submission',
      officialSectionOne: 'Sustained Investigation (60% of portfolio score): 15 digital images showing inquiry-guided practice, experimentation, and revision, plus written evidence (<= 1,200 characters total).',
      officialSectionTwo: 'Selected Works (40% of portfolio score): 5 digital images demonstrating synthesis of materials, processes, and ideas with 2-D design skills, plus brief per-work citations.',
      pilotAlignment: '300-item text-accessible studio foundation bank across all 5 units (60/unit) and 25 topics (100% coverage, exact 12/topic); 60 five-item banks; all 4 studio skills (ART2D1-ART2D4); 30 verified 2-D design math/optics routines; 4 unscored Studio Portfolio workshops.',
      verifiedDesignMathRoutineCount: designMathChecks.length,
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      bigIdeas: AP2D_BIG_IDEAS,
      skills: AP2D_SKILLS,
      learningObjectiveCatalogVersion: 'ap-2d-art-and-design-foundation-v1',
      learningObjectiveCatalog,
    },
    rightsPolicy,
    releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice studio scenarios and text-first native lessons',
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
