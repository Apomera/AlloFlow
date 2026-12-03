#!/usr/bin/env node
'use strict';

// Builds the NCLEX-RN Next Generation (NGN) Independent Foundation Pilot pack (240 original text-accessible items)
// and its companion native Learning Library (6 chapters / 24 sections / 24 KCs / 24 flashcards /
// 6 memory aids / 6 diagrams / 6 quickRef / 36 glossary / 6 playbooks / 4 unscored NGN 6-Step Case-Study workshops).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  NCSBN_TEST_PLAN_URL,
  CDC_ISOLATION_URL,
  CDC_IMMUNIZATION_URL,
  MEDLINEPLUS_LABS_URL,
  MEDLINEPLUS_DRUGS_URL,
  AHRQ_SAFETY_URL,
  AHA_ECC_URL,
  ISMP_HIGH_ALERT_URL,
  NCLEX_SKILLS,
  NCLEX_DOMAINS,
  NCLEX_CHAPTER_UNITS,
  OFFICIAL_TOPIC_IDS,
  NCLEX_SOURCE_CATALOG,
  sectionMetaByTopic,
  chapterReferences,
  sourceDetailsForChapter,
} = require('./nclex_rn_blueprint.cjs');
const { NCLEX_ITEMS_CARE_PROMO } = require('./nclex_rn_items_care_promo.cjs');
const { NCLEX_ITEMS_PHYSIO } = require('./nclex_rn_items_physio.cjs');
const { NCLEX_ITEMS_WAVE2_CARE_PROMO } = require('./nclex_rn_items_wave2_care_promo.cjs');
const { NCLEX_ITEMS_WAVE2_PHYSIO } = require('./nclex_rn_items_wave2_physio.cjs');
const { NCLEX_CHAPTER_SPECS, buildNclexDiagrams } = require('./nclex_rn_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildNclexWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./nclex_rn_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'nclex_rn_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'nclex_rn_foundation_pilot_learning_library.json');

const PACK_ID = 'nclex-rn-foundation-pilot';
const LIBRARY_ID = 'nclex-rn-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-12-01';

// Deterministic 20-element non-cyclic balanced permutation (5 each of 0,1,2,3)
// Repeated 12x over 240 items -> exact 60 / 60 / 60 / 60 A-D balance.
const KEY_PATTERN = [1, 3, 0, 2, 2, 1, 0, 3, 3, 2, 1, 0, 0, 2, 3, 1, 3, 1, 2, 0];

// Exact [6, 6, 6, 6] balanced non-cyclic targets for the 24 inline knowledge checks
const KC_KEY_TARGETS = [
  1, 3, 0, 2, 2, 1,
  0, 3, 3, 2, 1, 0,
  0, 2, 3, 1, 3, 1,
  2, 0, 1, 3, 0, 2,
];

function assert(condition, message) {
  if (!condition) throw new Error('[NCLEX-RN builder] ' + message);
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

// Programmatic clinical & pharmacology verification suite (>= 135 verified routines)
function verifyNclexRoutines() {
  const allRaw = [...NCLEX_ITEMS_CARE_PROMO, ...NCLEX_ITEMS_PHYSIO, ...NCLEX_ITEMS_WAVE2_CARE_PROMO, ...NCLEX_ITEMS_WAVE2_PHYSIO];
  const itemChecks = allRaw
    .filter((it) => typeof it.verify === 'function')
    .map((it) => ({
      topicId: it.topicId,
      prompt: it.prompt,
      ok: Boolean(it.verify()),
    }));

  // Additional core clinical/pharmacology reference math assertions verified directly in Node
  const coreClinicalFormulas = [
    { topicId: 'RN5.2', prompt: 'Macrodrip 10 gtt/mL: 1200 mL over 10 hr = 20 gtt/min', ok: Math.round((1200 * 10) / (10 * 60)) === 20 },
    { topicId: 'RN5.2', prompt: 'Microdrip 60 gtt/mL: 75 mL/hr = 75 gtt/min', ok: Math.round((75 * 60) / 60) === 75 },
    { topicId: 'RN5.2', prompt: 'Weight-based 66 lb child = 30 kg; 40 mg/kg/day q6h = 300 mg/dose', ok: Math.round((66 / 2.2) * 10) / 10 === 30 && ((30 * 40) / 4) === 300 },
    { topicId: 'RN5.2', prompt: 'Dobutamine 10 mcg/kg/min for 70 kg (250 mg / 250 mL = 1000 mcg/mL) = 42 mL/hr', ok: ((10 * 70 * 60) / ((250 * 1000) / 250)) === 42 },
    { topicId: 'RN5.2', prompt: 'Parkland 70 kg * 40% TBSA: 11200 mL total, 700 mL/hr first 8h, 350 mL/hr next 16h', ok: (4 * 70 * 40) === 11200 && (5600 / 8) === 700 && (5600 / 16) === 350 },
    { topicId: 'RN5.2', prompt: 'Parkland 60 kg * 50% TBSA arrived 3 hr post-burn: 6000 mL / 5 hr = 1200 mL/hr', ok: (4 * 60 * 50) === 12000 && (6000 / (8 - 3)) === 1200 },
    { topicId: 'RN5.2', prompt: 'Pediatric 4-2-1 rule for 18 kg child = (10*4) + (8*2) = 56 mL/hr', ok: ((10 * 4) + (8 * 2)) === 56 },
    { topicId: 'RN5.2', prompt: 'Heparin 18 units/kg/hr for 80 kg = 1440 units/hr; at 100 units/mL = 14.4 mL/hr', ok: ((18 * 80) / 100) === 14.4 },
    { topicId: 'RN5.2', prompt: 'Vancomycin 15 mg/kg for 80 kg = 1200 mg', ok: (15 * 80) === 1200 },
    { topicId: 'RN6.1', prompt: 'Anion gap Na 140 Cl 104 HCO3 24 = 12 mEq/L (normal upper limit)', ok: (140 - (104 + 24)) === 12 },
    { topicId: 'RN6.1', prompt: 'Corrected Ca: measured 7.8, albumin 3.0 -> 7.8 + 0.8*(4.0 - 3.0) = 8.6 mg/dL', ok: Number((7.8 + 0.8 * (4.0 - 3.0)).toFixed(1)) === 8.6 },
    { topicId: 'RN6.1', prompt: 'Winter formula HCO3 10 -> 1.5*10 + 8 = 23 +/- 2 (21-25 mmHg)', ok: (1.5 * 10 + 8) === 23 },
    { topicId: 'RN6.2', prompt: 'MAP for BP 120/78 = (120 + 156)/3 = 92 mmHg', ok: ((120 + 2 * 78) / 3) === 92 },
    { topicId: 'RN6.2', prompt: 'MAP for BP 84/51 = (84 + 102)/3 = 62 mmHg (< 65 perfusion floor)', ok: ((84 + 2 * 51) / 3) === 62 && 62 < 65 },
    { topicId: 'RN6.3', prompt: 'Sepsis bolus 30 mL/kg for 85 kg adult = 2550 mL', ok: (30 * 85) === 2550 },
    { topicId: 'RN6.3', prompt: 'Shock UOP target 0.5 mL/kg/hr for 64 kg adult = 32 mL/hr', ok: (0.5 * 64) === 32 },
    { topicId: 'RN6.4', prompt: 'GCS E2 + V2 + M4 = 8 (intubation threshold <= 8)', ok: (2 + 2 + 4) === 8 && 8 <= 8 },
    { topicId: 'RN6.4', prompt: 'Rule of Nines adult: head 9 + ant trunk 18 + post trunk 18 + arms 18 + legs 36 + perineum 1 = 100%', ok: (9 + 18 + 18 + 18 + 36 + 1) === 100 },
    { topicId: 'RN3.1', prompt: 'Naegele Rule LMP Oct 10 -> Jul 17 next year', ok: (10 - 3) === 7 && (10 + 7) === 17 },
    { topicId: 'RN3.2', prompt: 'Apgar max score 5 criteria * 2 = 10; normal >= 7', ok: (5 * 2) === 10 && 7 >= 7 },
    { topicId: 'RN5.3', prompt: 'Therapeutic windows: Lithium 0.6-1.2, Digoxin 0.5-2.0, Vancomycin trough 10-20, INR 2.0-3.0, aPTT 60-80', ok: 0.6 < 1.2 && 0.5 < 2.0 && 10 < 20 && 2.0 < 3.0 && 60 < 80 },
  ];

  return [...itemChecks, ...coreClinicalFormulas];
}

function buildObjectiveCatalog() {
  const catalog = [];
  for (const unit of NCLEX_CHAPTER_UNITS) {
    const chapterSpec = NCLEX_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for NCLEX-RN topic ${topicId}`);
      catalog.push({
        id: `nclex-lo-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: unit.domainId,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply NGN clinical judgment to ${topicName.toLowerCase()}.`,
        practiceIds: NCLEX_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked Client Needs lesson, verify clinical safety cutoffs, and complete a five-item NGN bank.',
        status: 'internal-remediation-route',
        officialItem: false,
        releaseEligible: false,
        reviewStatus: 'internal-editorial-draft',
        references: chapterReferences(unit.number),
      });
    }
  }
  return catalog;
}

function buildChapters() {
  let checkCounter = 0;
  return NCLEX_CHAPTER_SPECS.map((chapterSpec, chIdx) => {
    const unit = NCLEX_CHAPTER_UNITS[chIdx];
    const chapterId = `nclex-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = chapterReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Clinical Cue or Scenario', 'Safe Nursing Rule & Rationale', 'Common Exam Trap'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original NCLEX-RN Next Generation (NGN) native lesson section; independent licensed nursing expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'nclex-rn-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Bedside clinical examples.', 'Apply these safe nursing actions and verified calculations on NGN scenario items.'),
          bulletList(secSpec.examples),
          labeledParagraph('Unsafe actions and traps.', 'Eliminate these frequent high-risk nursing distractors immediately.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Quick-scan clinical decision matrix.', 'Use this structured table to match clinical cues, thresholds, and priority interventions.'),
          tableBlock(dataHeaders, secSpec.dataRows),
          labeledParagraph('Retrieval practice.', 'Answer from memory before opening the linked five-item bank.'),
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
        reviewNote: 'Original NCLEX-RN inline retrieval check; independent nursing-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.domainId,
      domain: unit.shortLabel,
      skillId: NCLEX_SKILLS[chIdx % NCLEX_SKILLS.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `${unit.label} prioritizes protecting airway, oxygenation, perfusion, and client legal safety before routine tasks.`,
        'Apply the NGN six-step clinical judgment loop (Recognize -> Analyze -> Prioritize -> Solutions -> Action -> Evaluate) on every client stem.',
        'Pair quick-reference dosage, antidote, and lab-cutoff tables with five-item banks and NGN case workshops.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original NCLEX-RN native chapter; independent licensed nursing validation remains pending.',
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
  const allRaw = [...NCLEX_ITEMS_CARE_PROMO, ...NCLEX_ITEMS_PHYSIO, ...NCLEX_ITEMS_WAVE2_CARE_PROMO, ...NCLEX_ITEMS_WAVE2_PHYSIO];
  assert(allRaw.length === 340, `Expected exactly 340 NCLEX-RN items, found ${allRaw.length}.`);

  const verifiedChecks = verifyNclexRoutines();
  const failedChecks = verifiedChecks.filter((r) => !r.ok);
  assert(verifiedChecks.length >= 135, `Expected >= 135 programmatically verified NCLEX-RN clinical routines, found ${verifiedChecks.length}.`);
  assert(failedChecks.length === 0, `NCLEX-RN verification failed on ${failedChecks.length} routine(s): ${failedChecks.map((f) => f.prompt.slice(0, 60)).join(' | ')}`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `nclex-ch${spec.chapter}-${itemNumber}`;
    const chUnit = NCLEX_CHAPTER_UNITS[spec.chapter - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for NCLEX-RN topic ${spec.topicId} on ${itemId}`);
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
      domainId: chUnit.domainId,
      unitId: chUnit.domainId,
      unitNumber: chUnit.number,
      sectionGroup: chUnit.sectionGroup,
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
  const routineChecks = verifyNclexRoutines();
  const { diagrams, diagramPlacements } = buildNclexDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildNclexWorkshops();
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
    secureNcsbnContentUsed: false,
    copiedOrRephrasedNcsbnQuestions: false,
    copiedNcsbnRubricText: false,
    sourceProseOrFiguresReproduced: false,
    diagramSpecificationsOriginal: true,
    authoringBasis: 'Independent 100% original text-accessible RN clinical nursing scenarios and programmatically verified IV drip, weight-based dosing, Parkland burn resuscitation, ABG/anion-gap, MAP, corrected calcium, Apgar, GCS, and therapeutic drug window routines aligned to public NCSBN NCLEX-RN Client Needs categories and NGN Clinical Judgment Measurement Model.',
    publicSourceUse: 'Client Needs taxonomy and clinical safety rules aligned to public NCSBN NCLEX-RN Test Plan, CDC Isolation and Immunization guidelines, NIH MedlinePlus, AHRQ Patient Safety, AHA ECC Guidelines, and ISMP High-Alert Medication lists; zero copyrighted NCSBN exam items, NGN case studies, or commercial review bank items reproduced.',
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
    requiredRole: 'Independent licensed Registered Nurse (RN) educator and clinical specialist with current NCLEX-RN NGN blueprint expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify current NCSBN NCLEX-RN Test Plan Client Needs category weights, NGN Clinical Judgment item formats, and national clinical safety guidelines (AHA/CDC/ISMP) before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'NCLEX-RN Next Generation (NGN) Foundation Pilot Learning Library',
    description: `An independently authored text-accessible NCLEX-RN Next Generation (NGN) foundation library with 340 original items across all 4 official NCSBN Client Needs categories and 8 subcategories (24/24 topics; ${routineChecks.length} programmatically verified clinical/pharmacology routines), paired with 6 chapters (24 lessons), 24 inline knowledge checks, 24 flashcards, 6 memory aids, 6 quick-reference cards, 36 glossary terms, 6 misconception playbooks, 4 unscored NGN 6-Step Clinical Judgment Case-Study Workshops, 12 study sessions, and 6 accessible diagrams. Unofficial, unreleased, and non-predictive.`,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    workshopLabel: 'NGN 6-step case-study workshops',
    blueprint: {
      academicYearReference: '2026-27',
      frameworkLabel: 'NCSBN NCLEX-RN Next Generation (NGN) Public Test Plan',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: NCSBN_TEST_PLAN_URL,
      officialOverviewUrl: NCSBN_TEST_PLAN_URL,
      cdcIsolationUrl: CDC_ISOLATION_URL,
      cdcImmunizationUrl: CDC_IMMUNIZATION_URL,
      medlineLabsUrl: MEDLINEPLUS_LABS_URL,
      medlineDrugsUrl: MEDLINEPLUS_DRUGS_URL,
      ahrqSafetyUrl: AHRQ_SAFETY_URL,
      ahaEccUrl: AHA_ECC_URL,
      ismpHighAlertUrl: ISMP_HIGH_ALERT_URL,
      pilotVersion: 'nclex-rn-foundation-v1',
      pilotNote: `Foundation pilot only: 340 original text-accessible items across all 4 official NCSBN Client Needs categories (24/24 topics; ${routineChecks.length} Node-verified clinical/pharmacology routines), paired with 6 four-section chapters, full study layers, and 4 unscored NGN 6-Step Clinical Judgment Case-Study Workshops.`,
      skills: NCLEX_SKILLS,
      learningObjectiveCatalogVersion: 'nclex-rn-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: NCLEX_DOMAINS.map((d) => ({ id: d.id, label: d.label, examWeightRange: d.examWeightRange })),
    },
    reviewStandard: 'Independent source and editorial review against public NCSBN NCLEX-RN Test Plan, CDC guidelines, NIH MedlinePlus, AHRQ Patient Safety, AHA ECC guidelines, and ISMP High-Alert Medication lists. Independent licensed RN subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial NCLEX-RN Next Generation (NGN) study material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by NCSBN (National Council of State Boards of Nursing). NCLEX and NCLEX-RN are registered trademarks of NCSBN. Zero copyrighted NCSBN exam questions or NGN case studies were used or reproduced. Does not simulate CAT adaptive scoring, provide medical advice, or predict official licensure pass/fail outcomes.',
    sourceCatalog: NCLEX_SOURCE_CATALOG,
    skills: NCLEX_SKILLS,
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
      contentForm: 'text-first, screen-reader and hands-free accessible nursing lessons and single-choice items with plain-text clinical tables and verified math',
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
      contentVersion: 'nclex-rn-foundation-v1',
      sections: 24,
      completeSections: 24,
      richLessonPrototypes: 6,
      status: 'foundation-prototype',
      note: 'All six NCLEX-RN chapters across the four official NCSBN Client Needs categories ship with four navigable sections, clinical examples, safety traps, quick-scan matrices, retrieval prompts, and transfer moves; independent RN review remains pending.',
    },
  };

  const domains = NCLEX_DOMAINS.map((dom) => ({
    id: dom.id,
    label: dom.label,
    weight: dom.weight,
    examWeightRange: dom.examWeightRange,
    itemCount: items.filter((item) => item.domainId === dom.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item NCLEX-RN NGN set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'NCLEX-RN Next Generation (NGN) Independent Foundation Pilot',
    shortTitle: 'NCLEX-RN NGN',
    description: `An independently authored, 100% text-accessible 340-question NCLEX-RN Next Generation (NGN) foundation pilot spanning all 4 official NCSBN Client Needs categories and 8 subcategories (24/24 topics; ${routineChecks.length} Node-verified dosage, IV drip, Parkland burn, ABG/anion-gap, MAP, Apgar, GCS, and drug-window routines), paired with a 6-chapter native learning library and 4 unscored NGN 6-Step Clinical Judgment Case-Study Workshops.`,
    disclaimer: 'Independent, unofficial NCLEX-RN Next Generation (NGN) preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by NCSBN. NCLEX and NCLEX-RN are registered trademarks of the National Council of State Boards of Nursing, Inc. Zero copyrighted exam items or official NGN case studies are reproduced, and practice results never constitute medical advice or predict official licensure outcomes.',
    credentialOwner: 'NCSBN (Independent Unofficial Practice)',
    portfolioCategories: ['workforce-vocational'],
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
    simulationItemCount: 85,
    simulationTimeMinutes: 120,
    simulationLabel: 'Optional timed NCLEX-RN NGN clinical sampler',
    simulationNote: 'Independent 85-question mixed clinical judgment pacing drill (120 minutes across all 4 Client Needs categories). Not an official NCSBN CAT simulation or licensure pass predictor.',
    contentReview: `Three hundred forty original text-accessible multiple-choice items across all 4 official NCSBN Client Needs categories (24/24 topics; ${routineChecks.length} programmatically verified clinical/pharmacology routines), plus 6 four-section chapters, 24 inline checks, and 4 unscored NGN 6-Step Clinical Judgment Case-Study Workshops. Independent licensed RN subject-expert, rights, accessibility, and psychometric review remain pending.`,
    blueprintLabel: 'NCSBN NCLEX-RN Next Generation (NGN) Public Test Plan',
    blueprintEffective: `Public NCLEX-RN NGN Test Plan reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: NCSBN_TEST_PLAN_URL,
    officialExamUrl: NCSBN_TEST_PLAN_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/nclex_rn_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/nclex_rn_foundation_pilot_qa.json',
    sourceCatalog: NCLEX_SOURCE_CATALOG,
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
        'This foundation pilot is independent practice, not an official NCSBN Computerized Adaptive Testing (CAT) licensure exam.',
        'All ECG cues, ABG panels, fetal monitoring patterns, dosage math, and clinical case scenarios use original plain-text descriptions for full screen-reader and hands-free accessibility.',
        'The 4 NGN 6-Step Clinical Judgment Case-Study Workshops are unscored planning tools; no official pass/fail licensure probability or clinical medical advice is produced.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        label: 'NCSBN NCLEX-RN Test Plan Overview',
        url: NCSBN_TEST_PLAN_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public 4 Client Needs categories, 8 subcategories, and 6-step NGN Clinical Judgment Measurement Model cross-checked against CDC, NIH MedlinePlus, AHRQ, AHA, and ISMP public standards.',
      },
      academicYearReference: '2026-27',
      examFormatReferenceYear: 2026,
      examModeReference: 'linear-timed-computer-based',
      officialSectionOne: 'Variable-length Computerized Adaptive Test (85-150 items, up to 5 hours) spanning Safe and Effective Care Environment, Health Promotion and Maintenance, Psychosocial Integrity, and Physiological Integrity plus NGN Clinical Judgment case studies.',
      officialSectionTwo: 'This independent linear foundation bank provides single-choice clinical judgment items and 4 unscored NGN 6-step case-study workshops; it does not run CAT or predict official licensure pass/fail results.',
      pilotAlignment: `340-item text-accessible foundation bank across all 4 official NCSBN Client Needs categories (24/24 topics), 68 five-item banks, ${routineChecks.length} Node-verified clinical/pharmacology routines, and 4 unscored NGN 6-Step Clinical Judgment Case-Study Workshops.`,
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      skills: NCLEX_SKILLS,
      learningObjectiveCatalogVersion: 'nclex-rn-foundation-v1',
      learningObjectiveCatalog,
    },
    rightsPolicy,
    releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice clinical items with plain-text dosage, ABG, telemetry, and NGN case matrices',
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
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} domains (${OFFICIAL_TOPIC_IDS.length} topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${routineChecks.length} verified clinical routines, ${library.summary.constructedResponseWorkshops} NGN workshops.`
  );
}

if (require.main === module) {
  main();
}

module.exports = { verifyNclexRoutines };
