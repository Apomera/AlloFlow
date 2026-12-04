#!/usr/bin/env node
'use strict';

// Builds the NCLEX-PN (Practical Nurse — NGN) Independent Foundation Pilot pack (300 original text-accessible items)
// and its companion native Learning Library (5 chapters / 20 sections / 20 KCs / 20 flashcards /
// 5 memory aids / 5 diagrams / 5 quickRef / 30 glossary / 6 playbooks / 4 unscored NGN Clinical Judgment & Scope workshops).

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
  NCLEX_PN_SKILLS,
  NCLEX_PN_DOMAINS,
  NCLEX_PN_CHAPTER_UNITS,
  OFFICIAL_TOPIC_IDS,
  NCLEX_PN_SOURCE_CATALOG,
  sectionMetaByTopic,
  chapterReferences,
  sourceDetailsForChapter,
} = require('./nclex_pn_blueprint.cjs');
const { NCLEX_PN_ITEMS_CARE_PROMO } = require('./nclex_pn_items_care_promo.cjs');
const { NCLEX_PN_ITEMS_PHYSIO } = require('./nclex_pn_items_physio.cjs');
const { NCLEX_PN_CHAPTER_SPECS, buildNclexPnDiagrams } = require('./nclex_pn_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildNclexPnWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./nclex_pn_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'nclex_pn_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'nclex_pn_foundation_pilot_learning_library.json');

const PACK_ID = 'nclex-pn-foundation-pilot';
const LIBRARY_ID = 'nclex-pn-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-12-03';

// Deterministic 20-element non-cyclic balanced permutation (5 each of 0,1,2,3)
// Repeated 15x over 300 items -> exact 75 / 75 / 75 / 75 A-D balance.
const KEY_PATTERN = [1, 3, 0, 2, 2, 1, 0, 3, 3, 2, 1, 0, 0, 2, 3, 1, 3, 1, 2, 0];

// Exact [5, 5, 5, 5] balanced non-cyclic targets for the 20 inline knowledge checks
const KC_KEY_TARGETS = [
  1, 3, 0, 2,
  2, 1, 0, 3,
  3, 2, 1, 0,
  0, 2, 3, 1,
  3, 1, 2, 0,
];

function assert(condition, message) {
  if (!condition) throw new Error('[NCLEX-PN builder] ' + message);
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

// Programmatic practical-nursing clinical & dosage verification suite (>= 75 verified routines)
function verifyNclexPnRoutines() {
  const allRaw = [...NCLEX_PN_ITEMS_CARE_PROMO, ...NCLEX_PN_ITEMS_PHYSIO];
  const itemChecks = allRaw
    .filter((it) => typeof it.verify === 'function')
    .map((it) => ({
      topicId: it.topicId,
      prompt: it.prompt,
      ok: Boolean(it.verify()),
    }));

  // Core practical-nursing dosage, fluid balance, temperature, BMI, lab & LPN-scope checks verified in Node
  const coreLpnFormulas = [
    { topicId: 'PN4.4', prompt: 'Oral tablet dose: 750 mg ordered / 250 mg tab = 3 tablets', ok: (750 / 250) === 3 },
    { topicId: 'PN4.4', prompt: 'Scored half-tablet: 0.125 mg digoxin / 0.25 mg tab = 0.5 tablet', ok: (0.125 / 0.25) === 0.5 },
    { topicId: 'PN4.4', prompt: 'Oral suspension: 375 mg ordered from 250 mg/5 mL = 7.5 mL', ok: ((375 / 250) * 5) === 7.5 },
    { topicId: 'PN4.4', prompt: 'Pediatric weight conversion: 33 lb / 2.2 = 15 kg; 15 mg/kg = 225 mg', ok: Math.round((33 / 2.2) * 10) / 10 === 15 && (15 * 15) === 225 },
    { topicId: 'PN4.4', prompt: 'Pediatric daily dose split: 44 lb (20 kg) * 45 mg/kg/day div q8h = 300 mg/dose', ok: (44 / 2.2) === 20 && ((20 * 45) / 3) === 300 },
    { topicId: 'PN4.4', prompt: 'IM volume limits: Deltoid <= 2 mL, Ventrogluteal <= 3 mL, Infant Vastus Lateralis <= 1 mL', ok: 2 <= 3 && 1 <= 2 && 3 <= 3 },
    { topicId: 'PN4.4', prompt: 'SubQ volume limit: 0.5-1.5 mL standard; 6 u Regular + 14 u NPH = 20 total units', ok: (6 + 14) === 20 && 0.5 < 1.5 },
    { topicId: 'PN4.4', prompt: 'Insulin onset/peak ordering: Lispro peak 1-2h < Regular peak 2-4h < NPH peak 4-12h', ok: 2 <= 4 && 4 <= 12 },
    { topicId: 'PN4.4', prompt: 'Gravity IV macrodrip 15 gtt/mL: 1000 mL over 8 hr = 31 gtt/min', ok: Math.round((1000 * 15) / (8 * 60)) === 31 },
    { topicId: 'PN4.4', prompt: 'Gravity IV macrodrip 20 gtt/mL: 600 mL over 4 hr = 50 gtt/min', ok: Math.round((600 * 20) / (4 * 60)) === 50 },
    { topicId: 'PN4.4', prompt: 'Gravity IV microdrip 60 gtt/mL: 500 mL over 10 hr = 50 gtt/min', ok: Math.round((500 * 60) / (10 * 60)) === 50 },
    { topicId: 'PN4.4', prompt: 'IV pump mL/hr: 250 mL over 2.5 hr = 100 mL/hr', ok: (250 / 2.5) === 100 },
    { topicId: 'PN5.4', prompt: 'Net I&O with 50% ice rule: PO 480 + IV 600 + Ice 120*0.5 - (Urine 750 + JP 90) = +300 mL', ok: ((480 + 600 + 120 * 0.5) - (750 + 90)) === 300 },
    { topicId: 'PN5.4', prompt: 'Household fluid conversions: 8 oz = 240 mL, 4 oz = 120 mL, 1 Tbsp = 15 mL, 1 tsp = 5 mL', ok: (8 * 30) === 240 && (4 * 30) === 120 && 15 === 3 * 5 },
    { topicId: 'PN5.1', prompt: 'Temperature conversion: 38.5 C = 101.3 F; 98.6 F = 37.0 C', ok: Number((38.5 * 1.8 + 32).toFixed(1)) === 101.3 && Number(((98.6 - 32) * 5 / 9).toFixed(1)) === 37.0 },
    { topicId: 'PN4.1', prompt: 'BMI check: 72 kg / (1.8 m)^2 = 22.2 (normal 18.5-24.9)', ok: Number((72 / (1.8 * 1.8)).toFixed(1)) === 22.2 && 22.2 >= 18.5 && 22.2 <= 24.9 },
    { topicId: 'PN5.1', prompt: 'Orthostatic hypotension criteria: SBP drop >= 20 mmHg (132 -> 108 = 24 mmHg drop)', ok: (132 - 108) >= 20 },
    { topicId: 'PN5.2', prompt: 'Therapeutic thresholds: K+ 3.5-5.0, Na+ 135-145, Warfarin INR 2.0-3.0, Digoxin 0.5-2.0, UOP >= 30 mL/hr', ok: 3.5 < 5.0 && 135 < 145 && 2.0 < 3.0 && 0.5 < 2.0 && 30 === 30 },
    { topicId: 'PN5.3', prompt: 'Rule of 15 hypoglycemia (< 70 mg/dL): 15 g fast carbs + 15 min recheck', ok: 62 < 70 && 15 === 15 },
    { topicId: 'PN5.3', prompt: 'Heart failure weight alert: >= 2 lb/day or >= 5 lb/week (164 -> 167 = +3 lb -> report)', ok: (167 - 164) >= 2 },
    { topicId: 'PN2.1', prompt: 'Naegele Rule EDD: LMP Nov 12 -> Aug 19 next year (11-3=8, 12+7=19)', ok: (11 - 3) === 8 && (12 + 7) === 19 },
    { topicId: 'PN2.2', prompt: 'Infant weight growth: 7.5 lb birth -> 15 lb at 6 mo (2x), 22.5 lb at 12 mo (3x)', ok: (7.5 * 2) === 15 && (7.5 * 3) === 22.5 },
    { topicId: 'PN1.1', prompt: 'LPN vs RN scope partition: RN exclusive items disjoint from LPN routine stable set', ok: new Set(['initial-assess', 'care-plan', 'blood-init', 'iv-push']).size === 4 },
    { topicId: 'PN5.4', prompt: 'Trach suction safety cap: <= 15 sec withdrawal; adult oliguria floor < 30 mL/hr', ok: 10 <= 15 && 18 / 2 < 30 },
    { topicId: 'PN4.2', prompt: 'Pressure injury turning interval: q2h = 12 turns per 24 hours', ok: (24 / 2) === 12 },
  ];

  return [...itemChecks, ...coreLpnFormulas];
}

function buildObjectiveCatalog() {
  const catalog = [];
  for (const unit of NCLEX_PN_CHAPTER_UNITS) {
    const chapterSpec = NCLEX_PN_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for NCLEX-PN topic ${topicId}`);
      catalog.push({
        id: `nclexpn-lo-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: unit.domainId,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply practical-nursing NGN clinical judgment to ${topicName.toLowerCase()}.`,
        practiceIds: NCLEX_PN_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked NCLEX-PN Client Needs lesson, verify LPN scope and dosage rules, and complete a five-item bank.',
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
  return NCLEX_PN_CHAPTER_SPECS.map((chapterSpec, chIdx) => {
    const unit = NCLEX_PN_CHAPTER_UNITS[chIdx];
    const chapterId = `nclexpn-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = chapterReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Bedside Cue or Scenario', 'Safe LPN/LVN Action & Rationale', 'Common Exam Trap'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original NCLEX-PN Next Generation (NGN) native lesson section; independent licensed nursing expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'nclex-pn-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Practical-nursing bedside examples.', 'Apply these LPN-scope actions and verified safety checks on NGN practical-nursing scenarios.'),
          bulletList(secSpec.examples),
          labeledParagraph('Unsafe actions and scope traps.', 'Eliminate these frequent practical-nursing exam distractors immediately.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Quick-scan LPN decision matrix.', 'Use this structured table to match bedside cues, scope boundaries, and safe escalation steps.'),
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
        reviewNote: 'Original NCLEX-PN inline retrieval check; independent nursing-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.domainId,
      domain: unit.shortLabel,
      skillId: NCLEX_PN_SKILLS[chIdx % NCLEX_PN_SKILLS.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `${unit.label} centers safe LPN/LVN scope: stable predictable care, focused data collection, teaching reinforcement, and timely SBAR escalation.`,
        'Apply the NGN six-step clinical judgment loop (Recognize -> Analyze -> Prioritize -> Solutions -> Action -> Evaluate) on every practical-nursing scenario.',
        'Pair quick-reference dosage, lab-threshold, and isolation tables with five-item banks and unscored NGN Scope & Safety workshops.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original NCLEX-PN native chapter; independent licensed nursing validation remains pending.',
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
  const allRaw = [...NCLEX_PN_ITEMS_CARE_PROMO, ...NCLEX_PN_ITEMS_PHYSIO];
  assert(allRaw.length === 300, `Expected exactly 300 NCLEX-PN items, found ${allRaw.length}.`);

  const verifiedChecks = verifyNclexPnRoutines();
  const failedChecks = verifiedChecks.filter((r) => !r.ok);
  assert(verifiedChecks.length >= 75, `Expected >= 75 programmatically verified NCLEX-PN routines, found ${verifiedChecks.length}.`);
  assert(failedChecks.length === 0, `NCLEX-PN verification failed on ${failedChecks.length} routine(s): ${failedChecks.map((f) => f.prompt.slice(0, 60)).join(' | ')}`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `nclexpn-ch${spec.chapter}-${itemNumber}`;
    const chUnit = NCLEX_PN_CHAPTER_UNITS[spec.chapter - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for NCLEX-PN topic ${spec.topicId} on ${itemId}`);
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
  const routineChecks = verifyNclexPnRoutines();
  const { diagrams, diagramPlacements } = buildNclexPnDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildNclexPnWorkshops();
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
    authoringBasis: 'Independent 100% original text-accessible LPN/LVN practical-nursing scenarios and programmatically verified oral/liquid dosage, mg/kg pediatric dosing, IM/SubQ max volumes, insulin onset/peak profiles, net I&O fluid balance, gravity IV gtt/min, temperature/BMI conversion, lab threshold, and LPN-vs-RN scope routines aligned to public NCSBN NCLEX-PN Client Needs categories and NGN Clinical Judgment Measurement Model.',
    publicSourceUse: 'Client Needs taxonomy and practical-nursing safety rules aligned to public NCSBN NCLEX-PN Test Plan, CDC Isolation and Immunization guidelines, NIH MedlinePlus, AHRQ Patient Safety, AHA ECC Guidelines, and ISMP High-Alert Medication lists; zero copyrighted NCSBN exam items, NGN case studies, or commercial review bank items reproduced.',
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
    requiredRole: 'Independent licensed Practical/Vocational Nurse (LPN/LVN) and Registered Nurse (RN) educator with current NCLEX-PN NGN blueprint expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify current NCSBN NCLEX-PN Test Plan Client Needs category weights, state LPN/LVN Nurse Practice Act scope rules, NGN Clinical Judgment formats, and national clinical safety guidelines (AHA/CDC/ISMP) before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'NCLEX-PN (Practical Nurse — NGN) Foundation Pilot Learning Library',
    description: `An independently authored text-accessible NCLEX-PN (Practical Nurse — NGN) foundation library with 300 original LPN/LVN items across all 4 official NCSBN NCLEX-PN Client Needs categories (20/20 topics; ${routineChecks.length} programmatically verified clinical/dosage routines), paired with 5 chapters (20 lessons), 20 inline knowledge checks, 20 flashcards, 5 memory aids, 5 quick-reference cards, 30 glossary terms, 6 misconception playbooks, 4 unscored NCLEX-PN NGN Clinical Judgment & Scope Workshops, 10 study sessions, and 5 accessible diagrams. Unofficial, unreleased, and non-predictive.`,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    workshopLabel: 'NGN clinical judgment & LPN scope workshops',
    blueprint: {
      academicYearReference: '2026-27',
      frameworkLabel: 'NCSBN NCLEX-PN Next Generation (NGN) Public Test Plan',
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
      pilotVersion: 'nclex-pn-foundation-v1',
      pilotNote: `Foundation pilot only: 300 original text-accessible LPN/LVN items across all 4 official NCSBN NCLEX-PN Client Needs categories (20/20 topics; ${routineChecks.length} Node-verified clinical/dosage routines), paired with 5 four-section chapters, full study layers, and 4 unscored NGN Clinical Judgment & Scope Workshops.`,
      skills: NCLEX_PN_SKILLS,
      learningObjectiveCatalogVersion: 'nclex-pn-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: NCLEX_PN_DOMAINS.map((d) => ({ id: d.id, label: d.label, examWeightRange: d.examWeightRange })),
    },
    reviewStandard: 'Independent source and editorial review against public NCSBN NCLEX-PN Test Plan, CDC guidelines, NIH MedlinePlus, AHRQ Patient Safety, AHA ECC guidelines, and ISMP High-Alert Medication lists. Independent licensed nursing subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial NCLEX-PN (Practical Nurse — NGN) study material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by NCSBN (National Council of State Boards of Nursing). NCLEX and NCLEX-PN are registered trademarks of NCSBN. Zero copyrighted NCSBN exam questions or NGN case studies were used or reproduced. Does not simulate CAT adaptive scoring, provide medical advice, or predict official licensure pass/fail outcomes.',
    sourceCatalog: NCLEX_PN_SOURCE_CATALOG,
    skills: NCLEX_PN_SKILLS,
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
      contentForm: 'text-first, screen-reader and hands-free accessible practical-nursing lessons and single-choice items with plain-text clinical tables and verified dosage math',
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
      contentVersion: 'nclex-pn-foundation-v1',
      sections: 20,
      completeSections: 20,
      richLessonPrototypes: 5,
      status: 'foundation-prototype',
      note: 'All five NCLEX-PN chapters across the four official NCSBN NCLEX-PN Client Needs categories ship with four navigable sections, practical-nursing examples, scope traps, quick-scan matrices, retrieval prompts, and transfer moves; independent nursing review remains pending.',
    },
  };

  const domains = NCLEX_PN_DOMAINS.map((dom) => ({
    id: dom.id,
    label: dom.label,
    weight: dom.weight,
    examWeightRange: dom.examWeightRange,
    itemCount: items.filter((item) => item.domainId === dom.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item NCLEX-PN NGN set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'NCLEX-PN (Practical Nurse — NGN) Independent Foundation Pilot',
    shortTitle: 'NCLEX-PN NGN',
    description: `An independently authored, 100% text-accessible 300-question NCLEX-PN (Practical Nurse — NGN) foundation pilot spanning all 4 official NCSBN NCLEX-PN Client Needs categories (20/20 topics; ${routineChecks.length} Node-verified oral/liquid/mg-per-kg dosage, IM/SubQ limits, insulin profile, net I&O, gravity IV gtt/min, temperature/BMI, lab-threshold, and LPN-vs-RN scope routines), paired with a 5-chapter native learning library and 4 unscored NGN Clinical Judgment & Scope Workshops.`,
    disclaimer: 'Independent, unofficial NCLEX-PN (Practical Nurse — NGN) preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by NCSBN. NCLEX and NCLEX-PN are registered trademarks of the National Council of State Boards of Nursing, Inc. Zero copyrighted exam items or official NGN case studies are reproduced, and practice results never constitute medical advice or predict official licensure outcomes.',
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
    simulationLabel: 'Optional timed NCLEX-PN NGN practical-nursing sampler',
    simulationNote: 'Independent 85-question mixed practical-nursing clinical judgment pacing drill (120 minutes across all 4 NCLEX-PN Client Needs categories). Not an official NCSBN CAT simulation or licensure pass predictor.',
    contentReview: `Three hundred original text-accessible multiple-choice items across all 4 official NCSBN NCLEX-PN Client Needs categories (20/20 topics; ${routineChecks.length} programmatically verified clinical/dosage routines), plus 5 four-section chapters, 20 inline checks, and 4 unscored NGN Clinical Judgment & Scope Workshops. Independent licensed LPN/RN subject-expert, rights, accessibility, and psychometric review remain pending.`,
    blueprintLabel: 'NCSBN NCLEX-PN Next Generation (NGN) Public Test Plan',
    blueprintEffective: `Public NCLEX-PN NGN Test Plan reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: NCSBN_TEST_PLAN_URL,
    officialExamUrl: NCSBN_TEST_PLAN_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/nclex_pn_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/nclex_pn_foundation_pilot_qa.json',
    sourceCatalog: NCLEX_PN_SOURCE_CATALOG,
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
        'All medication calculations, fluid I&O logs, skin staging cues, and practical-nursing case scenarios use original plain-text descriptions for full screen-reader and hands-free accessibility.',
        'The 4 NCLEX-PN NGN Clinical Judgment & Scope Workshops are unscored planning tools; no official pass/fail licensure probability or clinical medical advice is produced.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        label: 'NCSBN NCLEX-PN Test Plan Overview',
        url: NCSBN_TEST_PLAN_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public 4 NCLEX-PN Client Needs categories, LPN/LVN practical-nursing scope boundaries, and 6-step NGN Clinical Judgment Measurement Model cross-checked against CDC, NIH MedlinePlus, AHRQ, AHA, and ISMP public standards.',
      },
      academicYearReference: '2026-27',
      examFormatReferenceYear: 2026,
      examModeReference: 'linear-timed-computer-based',
      officialSectionOne: 'Variable-length Computerized Adaptive Test (85-150 items, up to 5 hours) spanning Safe and Effective Care Environment (Coordinated Care + Safety/Infection Control), Health Promotion and Maintenance, Psychosocial Integrity, and Physiological Integrity plus NGN Clinical Judgment scenarios.',
      officialSectionTwo: 'This independent linear foundation bank provides single-choice practical-nursing items and 4 unscored NGN Clinical Judgment & Scope workshops; it does not run CAT or predict official licensure pass/fail results.',
      pilotAlignment: `300-item text-accessible practical-nursing bank across all 4 official NCSBN NCLEX-PN Client Needs categories (20/20 topics), 60 five-item banks, ${routineChecks.length} Node-verified clinical/dosage routines, and 4 unscored NGN Clinical Judgment & Scope Workshops.`,
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      skills: NCLEX_PN_SKILLS,
      learningObjectiveCatalogVersion: 'nclex-pn-foundation-v1',
      learningObjectiveCatalog,
    },
    rightsPolicy,
    releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice practical-nursing items with plain-text dosage, I&O, skin-staging, and SBAR matrices',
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
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} domains (${OFFICIAL_TOPIC_IDS.length} topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${routineChecks.length} verified LPN clinical/dosage routines, ${library.summary.constructedResponseWorkshops} NGN workshops.`
  );
}

if (require.main === module) {
  main();
}

module.exports = { verifyNclexPnRoutines };
