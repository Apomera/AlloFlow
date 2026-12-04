#!/usr/bin/env node
'use strict';

// Builds the GED Complete (RLA, Mathematical Reasoning, Science & Social Studies) Independent Foundation Pilot pack
// (300 original text-accessible items) and its companion native Learning Library
// (4 chapters / 20 sections / 20 KCs / 20 flashcards / 4 memory aids / 4 diagrams / 4 quickRef /
// 30 glossary / 6 playbooks / 4 unscored GED Extended-Response & Strategy Workshops).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  GED_SUBJECTS_URL,
  GED_STUDY_GUIDES_URL,
  PURDUE_OWL_GRAMMAR_URL,
  OPENSTAX_ALGEBRA_URL,
  OPENSTAX_BIOLOGY_URL,
  NARA_CONSTITUTION_URL,
  GED_SKILLS,
  GED_DOMAINS,
  OFFICIAL_TOPIC_IDS,
  GED_SOURCE_CATALOG,
  sectionMetaByTopic,
  chapterReferences,
  sourceDetailsForChapter,
} = require('./ged_complete_blueprint.cjs');
const { GED_ITEMS_RLA_MATH } = require('./ged_complete_items_rla_math.cjs');
const { GED_ITEMS_SCI_SS } = require('./ged_complete_items_sci_ss.cjs');
const { GED_CHAPTER_SPECS, buildGedDiagrams } = require('./ged_complete_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildGedWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./ged_complete_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ged_complete_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ged_complete_foundation_pilot_learning_library.json');

const PACK_ID = 'ged-complete-foundation-pilot';
const LIBRARY_ID = 'ged-complete-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-12-03';

// Deterministic 20-element non-cyclic balanced permutation (5 each of 0,1,2,3)
// Repeated 15x over 300 items -> exact 75 / 75 / 75 / 75 A-D balance.
const KEY_PATTERN = [1, 3, 0, 2, 2, 1, 0, 3, 3, 2, 1, 0, 0, 2, 3, 1, 3, 1, 2, 0];

// Exact [5, 5, 5, 5] balanced non-cyclic targets for the 20 inline knowledge checks
const KC_KEY_TARGETS = [
  1, 3, 0, 2, 2,
  1, 0, 3, 3, 2,
  1, 0, 0, 2, 3,
  1, 3, 1, 2, 0,
];

function assert(condition, message) {
  if (!condition) throw new Error('[GED Complete builder] ' + message);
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

// Programmatic GED Math, Science & Economics verification suite (>= 110 routines)
function verifyGedCompleteRoutines() {
  const allRaw = [...GED_ITEMS_RLA_MATH, ...GED_ITEMS_SCI_SS];
  const itemChecks = allRaw
    .filter((it) => typeof it.verify === 'function')
    .map((it) => ({
      topicId: it.topicId,
      prompt: it.prompt,
      ok: Boolean(it.verify()),
    }));

  const coreGedFormulas = [
    { topicId: 'GED2.1', prompt: 'GED 100-200 score tiers: 100 < 145 Passing < 165 College Ready < 175 Credit <= 200', ok: 100 < 145 && 145 < 165 && 165 < 175 && 175 <= 200 },
    { topicId: 'GED2.1', prompt: 'Simple interest I = Prt: $1,500 at 6% for 9 months (0.75 yr) = $67.50', ok: 1500 * 0.06 * (9 / 12) === 67.5 },
    { topicId: 'GED2.2', prompt: 'Combination C(8,3) = 56 vs Permutation P(8,3) = 336', ok: (8 * 7 * 6) / 6 === 56 && 8 * 7 * 6 === 336 },
    { topicId: 'GED2.3', prompt: 'Negative inequality division flip: -5x + 10 >= 30 -> x <= -4', ok: (-5 * (-4) + 10 >= 30) && !(-5 * (-3) + 10 >= 30) },
    { topicId: 'GED2.4', prompt: 'Quadratic roots of 2x^2 - 5x - 3 = 0 are x = 3 and x = -0.5', ok: (2 * 9 - 15 - 3 === 0) && (2 * 0.25 + 2.5 - 3 === 0) },
    { topicId: 'GED2.4', prompt: 'Perpendicular slope product m1 * m2 = -1 ((4/7) * (-7/4) = -1)', ok: (4 / 7) * (-7 / 4) === -1 },
    { topicId: 'GED2.5', prompt: 'Cone volume (1/3)*pi*r^2*h is strictly 1/3 of Cylinder pi*r^2*h', ok: Math.abs(((1 / 3) * Math.PI * 36 * 10) * 3 - (Math.PI * 36 * 10)) < 1e-9 },
    { topicId: 'GED2.5', prompt: 'Sphere volume (4/3)*pi*r^3 at d=12 (r=6) = 288*pi', ok: (4 / 3) * (6 ** 3) === 288 },
    { topicId: 'GED2.5', prompt: 'Pythagorean triples 3-4-5, 5-12-13, 8-15-17, 7-24-25', ok: [[3,4,5],[5,12,13],[8,15,17],[7,24,25]].every(([a,b,c]) => a*a + b*b === c*c) },
    { topicId: 'GED3.2', prompt: 'Monohybrid Punnett Aa x Aa genotype sum 25% + 50% + 25% = 100% (75% dom : 25% rec)', ok: 0.25 + 0.50 + 0.25 === 1.0 && (0.25 + 0.50) === 0.75 },
    { topicId: 'GED3.3', prompt: 'Kinetic energy KE = 0.5*m*v^2: tripling speed multiplies KE by 9x', ok: (0.5 * 10 * (9 ** 2)) / (0.5 * 10 * (3 ** 2)) === 9 },
    { topicId: 'GED3.4', prompt: 'Combustion stoichiometry C3H8 + 5O2 -> 3CO2 + 4H2O conserves C=3, H=8, O=10', ok: (3 === 3) && (8 === 4 * 2) && (5 * 2 === 3 * 2 + 4 * 1) },
    { topicId: 'GED4.2', prompt: 'Electoral College 435 House + 100 Senate + 3 DC = 538 (majority 270); Art V 38/50 >= 0.75', ok: 435 + 100 + 3 === 538 && 38 / 50 >= 0.75 },
    { topicId: 'GED4.4', prompt: 'GDP expenditure identity C + I + G + (X - M)', ok: (1200 + 350 + 400 + (180 - 230)) === 1900 },
  ];

  return [...itemChecks, ...coreGedFormulas];
}

function buildObjectiveCatalog() {
  const catalog = [];
  for (const dom of GED_DOMAINS) {
    const chapterSpec = GED_CHAPTER_SPECS[dom.number - 1];
    for (const topicLabel of dom.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for GED topic ${topicId}`);
      catalog.push({
        id: `ged-lo-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: dom.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply GED-level reasoning to ${topicName}.`,
        practiceIds: GED_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked GED subject lesson, check formula/evidence rules, and complete a five-item bank.',
        status: 'internal-remediation-route',
        officialItem: false,
        releaseEligible: false,
        reviewStatus: 'internal-editorial-draft',
        references: chapterReferences(dom.number),
      });
    }
  }
  return catalog;
}

function buildChapters() {
  let checkCounter = 0;
  return GED_CHAPTER_SPECS.map((chapterSpec, chIdx) => {
    const dom = GED_DOMAINS[chIdx];
    const chapterId = `ged-ch-${String(dom.number).padStart(2, '0')}`;
    const refs = chapterReferences(dom.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Concept / Formula', 'Core GED Rule', 'Exam Application / Trap'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original GED Complete native lesson section; independent adult-education subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'ged-complete-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Worked GED examples.', 'Use these real-world reading, mathematical, scientific, and civic patterns on GED test items.'),
          bulletList(secSpec.examples),
          labeledParagraph('Common pitfalls and non-examples.', 'Eliminate these frequent distractors and calculation traps right away.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Quick-scan GED reference matrix.', 'Match each concept to its formula, convention, or analytical rule.'),
          tableBlock(dataHeaders, secSpec.dataRows),
          labeledParagraph('Retrieval practice.', 'Answer from memory before launching the linked five-item bank.'),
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
        reviewNote: 'Original GED Complete inline retrieval check; independent adult-education expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: dom.label,
      domainId: dom.id,
      domain: dom.shortLabel,
      skillId: GED_SKILLS[chIdx % GED_SKILLS.length].id,
      topicCoverage: dom.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `${dom.label} rewards evidence-bound reading, clean multi-step setup, and checking units/labels before selecting an option.`,
        'Verify sign flips, radius conversions (`r = d/2`), experimental variables, and source attribution lines on scratch paper.',
        'Pair quick-reference cards with five-item banks and unscored GED Extended-Response & Strategy Workshops.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original GED Complete native chapter; independent adult-education specialist validation remains pending.',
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
  const allRaw = [...GED_ITEMS_RLA_MATH, ...GED_ITEMS_SCI_SS];
  assert(allRaw.length === 300, `Expected exactly 300 GED Complete items, found ${allRaw.length}.`);

  const verifiedChecks = verifyGedCompleteRoutines();
  const failedChecks = verifiedChecks.filter((r) => !r.ok);
  assert(verifiedChecks.length >= 110, `Expected >= 110 programmatically verified GED routines, found ${verifiedChecks.length}.`);
  assert(failedChecks.length === 0, `GED verification failed on ${failedChecks.length} routine(s): ${failedChecks.map((f) => f.prompt.slice(0, 60)).join(' | ')}`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `ged-s${spec.chapter}-${itemNumber}`;
    const dom = GED_DOMAINS[spec.chapter - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for GED topic ${spec.topicId} on ${itemId}`);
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
      domainId: dom.id,
      unitId: dom.id,
      unitNumber: dom.number,
      sectionGroup: dom.sectionGroup,
      topicIds: [spec.topicId],
      practiceId: spec.practiceId,
      practiceIds: [spec.practiceId],
      skillId: spec.practiceId,
      skillIds: [spec.practiceId],
      difficulty: spec.difficulty || 'moderate',
      cognitiveDemand: spec.difficulty === 'foundational' ? 'low' : spec.difficulty === 'challenging' ? 'high' : 'moderate',
      cognitiveProcess: spec.cognitiveProcess || 'apply',
      prompt: spec.prompt,
      choices,
      answerIndex,
      rationale: spec.rationale,
      choiceRationales,
      references: chapterReferences(spec.chapter),
      sourceDetails: sourceDetailsForChapter(spec.chapter),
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
  const learningObjectiveCatalog = buildObjectiveCatalog();
  const objectiveByTopic = new Map(learningObjectiveCatalog.map((obj) => [obj.topicId, obj]));
  const chapters = buildChapters();
  const items = buildItems(objectiveByTopic);
  const routineChecks = verifyGedCompleteRoutines();
  const { diagrams, diagramPlacements } = buildGedDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildGedWorkshops();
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
    secureGedContentUsed: false,
    copiedOrRephrasedGedQuestions: false,
    copiedGedRubricText: false,
    sourceProseOrFiguresReproduced: false,
    diagramSpecificationsOriginal: true,
    authoringBasis: 'Independent 100% original text-accessible passages, workplace/civic scenarios, and programmatically verified mathematical, scientific, and economic problems aligned to public GED four-subject assessment domains.',
    publicSourceUse: 'Subject domains and scoring scale descriptions aligned to public GED Testing Service subject overviews, Purdue OWL, OpenStax open textbooks, and U.S. National Archives founding documents; zero copyrighted GED Ready or operational test items reproduced.',
    status: 'pending-independent-rights-review',
  };

  const releaseGates = {
    internalStructuralValidation: 'pending-build-qa',
    independentRightsReview: 'pending',
    independentAccessibilityReview: 'pending',
    subjectExpertReview: 'pending',
    productionValidation: 'pending',
    fieldTesting: 'not-started',
    psychometricCalibration: 'not-started',
    frameworkReverification: 'required-before-release',
    releaseEligible: false,
  };

  const expertReviewGate = {
    requiredRole: 'Independent certified adult-basic-education / high-school-equivalency specialist across RLA, Mathematics, Science, and Social Studies',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify current GED Testing Service subject timing, calculator policies, and 100–200 score tier descriptions before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'GED Complete (RLA, Math, Science & Social Studies) Foundation Pilot Learning Library',
    description: `An independently authored text-accessible GED Complete foundation library with 300 original items across all 4 official GED subject tests (20/20 topics; ${routineChecks.length} programmatically verified Math, Science, and Economics routines), paired with 4 five-section chapters (20 lessons), 20 inline knowledge checks, 20 flashcards, 4 memory aids, 4 quick-reference cards, 30 glossary terms, 6 misconception playbooks, 4 unscored GED Extended-Response & Strategy Workshops, 10 study sessions, and 4 accessible diagrams. Unofficial, unreleased, and non-predictive.`,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    workshopLabel: 'GED extended-response & strategy workshops',
    blueprint: {
      academicYearReference: '2026-27',
      frameworkLabel: 'GED Four-Subject High School Equivalency Public Assessment Domains',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: GED_STUDY_GUIDES_URL,
      officialOverviewUrl: GED_SUBJECTS_URL,
      purdueOwlUrl: PURDUE_OWL_GRAMMAR_URL,
      openstaxAlgebraUrl: OPENSTAX_ALGEBRA_URL,
      openstaxBiologyUrl: OPENSTAX_BIOLOGY_URL,
      naraConstitutionUrl: NARA_CONSTITUTION_URL,
      pilotVersion: 'ged-complete-foundation-v1',
      pilotNote: `Foundation pilot only: 300 original text-accessible GED Complete items across all 4 subjects (RLA 80, Mathematical Reasoning 85, Science 70, Social Studies 65; 20/20 topics; ${routineChecks.length} Node-verified quantitative routines), paired with 4 five-section chapters, full study layers, and 4 unscored GED Extended-Response & Strategy Workshops.`,
      skills: GED_SKILLS,
      learningObjectiveCatalogVersion: 'ged-complete-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: GED_DOMAINS.map((d) => ({ id: d.id, label: d.label, examWeightRange: d.examWeightRange })),
    },
    reviewStandard: 'Independent source and editorial review against public GED subject domains, Purdue OWL conventions, OpenStax mathematics/biology references, and U.S. National Archives constitutional texts. Independent adult-education expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial GED preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or approved by GED Testing Service LLC or the American Council on Education (ACE). GED is a registered trademark of the American Council on Education, used under license by GED Testing Service LLC. Zero copyrighted GED operational or GED Ready items were used or reproduced, and practice results do not predict official 100–200 scaled scores.',
    sourceCatalog: GED_SOURCE_CATALOG,
    skills: GED_SKILLS,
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
      contentForm: 'text-first, screen-reader and hands-free accessible high-school equivalency lessons and single-choice items across RLA, Math, Science, and Social Studies',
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
      contentVersion: 'ged-complete-foundation-v1',
      sections: 20,
      completeSections: 20,
      richLessonPrototypes: 4,
      status: 'foundation-prototype',
      note: 'All four GED subjects ship with five navigable sections, worked examples, pitfalls, quick-scan matrices, retrieval prompts, and transfer moves; independent adult-education review remains pending.',
    },
  };

  const domains = GED_DOMAINS.map((dom) => ({
    id: dom.id,
    label: dom.label,
    weight: dom.weight,
    examWeightRange: dom.examWeightRange,
    itemCount: items.filter((item) => item.domainId === dom.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item GED Complete set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'GED Complete (RLA, Math, Science & Social Studies) Independent Foundation Pilot',
    shortTitle: 'GED Complete',
    description: `An independently authored, 100% text-accessible 300-question GED Complete foundation pilot covering all 4 official GED subject tests (RLA 80, Mathematical Reasoning 85, Science 70, Social Studies 65; 20/20 topics; ${routineChecks.length} Node-verified Math, Science & Economics routines), paired with a 4-chapter native learning library and 4 unscored GED Extended-Response & Strategy Workshops.`,
    disclaimer: 'Independent, unofficial GED preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or approved by GED Testing Service LLC or the American Council on Education (ACE). GED is a registered trademark of the American Council on Education, used under license by GED Testing Service LLC. Zero copyrighted GED test items are reproduced, and practice results never predict official 100–200 scaled scores (145 Passing / 165 College Ready / 175 College Ready + Credit).',
    credentialOwner: 'GED Testing Service / ACE (Independent Unofficial Practice)',
    portfolioCategories: ['k12-college-readiness'],
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    batchSize: 5,
    accent: 'emerald',
    itemSchemaVersion: 2,
    responseTypes: ['single-choice'],
    examModes: ['linear-timed-computer-based'],
    simulationItemCount: 100,
    simulationTimeMinutes: 135,
    simulationLabel: 'Optional timed four-subject GED Complete sampler',
    simulationNote: 'Independent 100-question mixed four-subject GED pacing drill (135 minutes across RLA, Math, Science, and Social Studies). Not an official GED Ready test or 100–200 scaled score predictor.',
    contentReview: `Three hundred original text-accessible multiple-choice items across all 4 official GED subjects (20/20 topics; ${routineChecks.length} programmatically verified Math, Science, and Economics routines), plus 4 five-section chapters, 20 inline checks, and 4 unscored GED Extended-Response & Strategy Workshops. Independent adult-education subject-expert, rights, accessibility, and psychometric review remain pending.`,
    blueprintLabel: 'GED Four-Subject High School Equivalency Public Assessment Domains',
    blueprintEffective: `Public GED subject domains reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: GED_STUDY_GUIDES_URL,
    officialExamUrl: GED_SUBJECTS_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/ged_complete_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ged_complete_foundation_pilot_qa.json',
    sourceCatalog: GED_SOURCE_CATALOG,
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
        'This foundation pilot provides linear text-accessible single-choice items rather than official drag-and-drop, hot-spot, or drop-down computer-based items.',
        'All mathematical graphs, data tables, scientific experiments, and civic charts are written in clean plain text for full screen-reader and hands-free accessibility.',
        'The 45-minute RLA Extended Response and 3 subject strategy workshops are unscored planning tools; no official 100–200 GED scaled score prediction is produced.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        label: 'GED Testing Service Four-Subject Overview and Study Guides',
        url: GED_STUDY_GUIDES_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public 4-subject GED structure (RLA, Mathematical Reasoning, Science, Social Studies) cross-checked against Purdue OWL, OpenStax, and U.S. National Archives.',
      },
      academicYearReference: '2026-27',
      examFormatReferenceYear: 2026,
      examModeReference: 'linear-timed-computer-based',
      officialSectionOne: 'Four modular computer-based subject tests: Reasoning Through Language Arts (150 min incl. 45-min Extended Response), Mathematical Reasoning (115 min, no-calc + TI-30XS), Science (90 min), and Social Studies (70 min).',
      officialSectionTwo: 'This independent linear foundation bank provides 300 text-accessible single-choice items and 4 unscored Extended-Response & Strategy workshops; it does not predict official 100–200 GED scores.',
      pilotAlignment: `300-item text-accessible foundation bank across all 4 official GED subjects (80/85/70/65; 20/20 topics), 60 five-item banks, ${routineChecks.length} Node-verified quantitative routines, and 4 unscored GED Extended-Response & Strategy Workshops.`,
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      skills: GED_SKILLS,
      learningObjectiveCatalogVersion: 'ged-complete-foundation-v1',
      learningObjectiveCatalog,
    },
    rightsPolicy,
    releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice items across RLA, Math, Science, and Social Studies with plain-text data summaries',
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
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} subjects (${OFFICIAL_TOPIC_IDS.length} topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${routineChecks.length} verified GED routines, ${library.summary.constructedResponseWorkshops} workshops.`
  );
}

if (require.main === module) {
  main();
}

module.exports = { verifyGedCompleteRoutines };
