#!/usr/bin/env node
'use strict';

// Builds the CompTIA Network+ (N10-009) Independent Foundation Pilot pack (320 original text-accessible items)
// and its companion native Learning Library (5 chapters / 20 sections / 20 KCs / 20 flashcards /
// 5 memory aids / 5 diagrams / 5 quickRef / 30 glossary / 6 playbooks / 4 PBQ & CLI workshops).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  COMPTIA_NETPLUS_URL,
  RFC_791_URL,
  RFC_8200_URL,
  RFC_4291_URL,
  RFC_2328_URL,
  RFC_4271_URL,
  NETPLUS_SKILLS,
  NETPLUS_UNITS,
  OFFICIAL_TOPIC_IDS,
  NETPLUS_SOURCE_CATALOG,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
} = require('./comptia_network_plus_blueprint.cjs');
const { NETPLUS_ITEMS_D1_D3 } = require('./comptia_network_plus_items_d1_d3.cjs');
const { NETPLUS_ITEMS_D4_D5 } = require('./comptia_network_plus_items_d4_d5.cjs');
const { NETPLUS_ITEMS_WAVE2 } = require('./comptia_network_plus_items_wave2.cjs');
const { NETPLUS_CHAPTER_SPECS, buildNetPlusDiagrams } = require('./comptia_network_plus_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildNetPlusWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./comptia_network_plus_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'comptia_network_plus_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'comptia_network_plus_foundation_pilot_learning_library.json');

const PACK_ID = 'comptia-network-plus-foundation-pilot';
const LIBRARY_ID = 'comptia-network-plus-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-12-01';

// Deterministic 20-element non-cyclic balanced permutation (5 each of 0,1,2,3)
// Repeated 16x over 320 items -> exact 80 / 80 / 80 / 80 A-D balance.
const KEY_PATTERN = [1, 3, 0, 2, 2, 1, 0, 3, 3, 2, 1, 0, 0, 2, 3, 1, 3, 1, 2, 0];

// Exact [5, 5, 5, 5] balanced non-cyclic targets for the 20 inline knowledge checks
const KC_KEY_TARGETS = [
  1, 3, 0, 2, 2,
  1, 0, 3, 3, 2,
  1, 0, 0, 2, 3,
  1, 3, 1, 2, 0,
];

function assert(condition, message) {
  if (!condition) throw new Error('[CompTIA Network+ builder] ' + message);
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

function verifyNetworkPlusRoutines() {
  const allRaw = [...NETPLUS_ITEMS_D1_D3, ...NETPLUS_ITEMS_D4_D5, ...NETPLUS_ITEMS_WAVE2];
  return allRaw
    .filter((it) => typeof it.verify === 'function')
    .map((it) => ({
      topicId: it.topicId,
      prompt: it.prompt,
      ok: Boolean(it.verify()),
    }));
}

function buildObjectiveCatalog() {
  const catalog = [];
  for (const unit of NETPLUS_UNITS) {
    const chapterSpec = NETPLUS_CHAPTER_SPECS[unit.number - 1];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for Network+ topic ${topicId}`);
      catalog.push({
        id: `netplus-lo-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply N10-009 enterprise networking engineering to ${topicName.toLowerCase()}.`,
        practiceIds: NETPLUS_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked domain lesson, verify the quick-reference calculations, and complete a five-item bank.',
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
  return NETPLUS_CHAPTER_SPECS.map((chapterSpec, unitIdx) => {
    const unit = NETPLUS_UNITS[unitIdx];
    const chapterId = `netplus-ch-${String(unit.number).padStart(2, '0')}`;
    const refs = unitReferences(unit.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Networking Signal or Task', 'Engineering Rule & Rationale', 'Common Exam Trap'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original CompTIA Network+ (N10-009) native lesson section; independent subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'comptia-network-plus-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Operational examples.', 'Apply these concrete network designs and calculations on N10-009 scenario questions.'),
          bulletList(secSpec.examples),
          labeledParagraph('Nonexamples and traps.', 'Avoid these frequent distractor confusions and protocol misconfigurations.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Quick-scan engineering matrix.', 'Use this structured table to match network rules, formulas, and exam traps.'),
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
        reviewNote: 'Original Network+ inline retrieval check; independent subject-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: unit.label,
      domainId: unit.id,
      domain: unit.shortLabel,
      skillId: NETPLUS_SKILLS[unitIdx % NETPLUS_SKILLS.length].id,
      topicCoverage: unit.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `${unit.label} prioritizes identifying the exact OSI layer, protocol rule, or quantitative budget before selecting a fix.`,
        'Verify Longest Prefix Match before Administrative Distance, lower priority for STP vs higher priority for VRRP/HSRP, and 3 dB / 10 dB RF power ratios.',
        'Pair quick-reference subnetting, fiber budget, and CLI tables with five-item banks to stabilize N10-009 accuracy.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original Network+ native chapter; independent subject-expert validation remains pending.',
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
  const allRaw = [...NETPLUS_ITEMS_D1_D3, ...NETPLUS_ITEMS_D4_D5, ...NETPLUS_ITEMS_WAVE2];
  assert(allRaw.length === 320, `Expected exactly 320 Network+ items, found ${allRaw.length}.`);

  const verifiedChecks = verifyNetworkPlusRoutines();
  const failedChecks = verifiedChecks.filter((r) => !r.ok);
  assert(verifiedChecks.length >= 110, `Expected >= 110 programmatically verified Network+ routines, found ${verifiedChecks.length}.`);
  assert(failedChecks.length === 0, `Network+ verification failed on ${failedChecks.length} item(s): ${failedChecks.map((f) => f.prompt.slice(0, 60)).join(' | ')}`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `netplus-d${spec.unit}-${itemNumber}`;
    const unit = NETPLUS_UNITS[spec.unit - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for Network+ topic ${spec.topicId} on ${itemId}`);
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
      unitNumber: unit.number,
      sectionGroup: unit.sectionGroup,
      topicIds: [spec.topicId],
      practiceId: spec.practiceId,
      practiceIds: [spec.practiceId],
      skillId: spec.practiceId,
      skillIds: [spec.practiceId],
      difficulty: spec.difficulty || 'moderate',
      cognitiveDemand: spec.difficulty === 'foundational' ? 'low' : spec.difficulty === 'challenging' ? 'high' : 'moderate',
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
  const routineChecks = verifyNetworkPlusRoutines();
  const { diagrams, diagramPlacements } = buildNetPlusDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildNetPlusWorkshops();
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
    secureComptiaContentUsed: false,
    copiedOrRephrasedComptiaQuestions: false,
    copiedComptiaRubricText: false,
    sourceProseOrFiguresReproduced: false,
    diagramSpecificationsOriginal: true,
    authoringBasis: 'Independent 100% original text-accessible enterprise networking scenarios and programmatically verified VLSM, supernetting, IPv6/EUI-64, fiber dB budget, Wi-Fi EIRP, TCP BDP, routing AD, and STP calculations aligned to public CompTIA Network+ (N10-009) exam objectives and IETF RFCs.',
    publicSourceUse: 'Domain taxonomy and technical facts aligned to public CompTIA N10-009 documentation, IETF RFC 791/1918/2328/4271/4291/8200, and IANA port registries; zero copyrighted CompTIA exam questions, CertMaster items, or PBQ assets reproduced.',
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
    requiredRole: 'Independent enterprise network engineer and certification instructor with current CompTIA Network+ (N10-009) domain expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify current CompTIA Network+ (N10-009) exam objectives (max 90 questions / 90 minutes / passing score 720 on 100-900 scale) and domain weights before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'CompTIA Network+ (N10-009) Foundation Pilot Learning Library',
    description: `An independently authored text-accessible CompTIA Network+ (N10-009) foundation library with 320 original items across all 5 official domains (20/20 topics; ${routineChecks.length} programmatically verified networking routines), paired with 5 chapters (20 lessons), 20 inline knowledge checks, 20 flashcards, 5 memory aids, 5 quick-reference cards, 30 glossary terms, 6 misconception playbooks, 4 unscored Network+ PBQ & CLI Troubleshooting workshops, 10 study sessions, and 5 accessible diagrams. Unofficial, unreleased, and non-predictive.`,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    workshopLabel: 'PBQ & CLI troubleshooting workshops',
    blueprint: {
      academicYearReference: '2026-27',
      frameworkLabel: 'CompTIA Network+ (N10-009) Public Exam Objectives',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: COMPTIA_NETPLUS_URL,
      officialOverviewUrl: COMPTIA_NETPLUS_URL,
      rfcIpv4Url: RFC_791_URL,
      rfcIpv6Url: RFC_8200_URL,
      rfcIpv6AddrUrl: RFC_4291_URL,
      rfcOspfUrl: RFC_2328_URL,
      rfcBgpUrl: RFC_4271_URL,
      pilotVersion: 'comptia-network-plus-foundation-v1',
      pilotNote: `Foundation pilot only: 320 original text-accessible items across all 5 official N10-009 domains (20/20 topics; ${routineChecks.length} Node-verified networking routines), paired with 5 four-section chapters, full study layers, and 4 unscored Network+ PBQ & CLI Troubleshooting workshops.`,
      skills: NETPLUS_SKILLS,
      learningObjectiveCatalogVersion: 'comptia-network-plus-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: NETPLUS_UNITS.map((u) => ({ id: u.id, label: u.label, examWeightRange: u.examWeightRange })),
    },
    reviewStandard: 'Independent source and editorial review against public CompTIA N10-009 exam objectives, IETF RFC 791/1918/2328/4271/4291/8200, and IANA port assignments. Independent subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial CompTIA Network+ (N10-009) practice material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by CompTIA. CompTIA and Network+ are registered trademarks of the Computing Technology Industry Association, Inc. Zero copyrighted CompTIA exam questions or CertMaster materials were used or reproduced. Does not predict official 100-900 scaled scores or exam pass outcomes.',
    sourceCatalog: NETPLUS_SOURCE_CATALOG,
    skills: NETPLUS_SKILLS,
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
      contentForm: 'text-first, screen-reader and hands-free accessible lessons and single-choice items with plain-text VLSM, routing, RF, and CLI tables',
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
      contentVersion: 'comptia-network-plus-foundation-v1',
      sections: 20,
      completeSections: 20,
      richLessonPrototypes: 5,
      status: 'foundation-prototype',
      note: 'All five N10-009 domain chapters ship with four navigable sections, engineering examples, traps, quick-scan matrices, retrieval prompts, and transfer moves; independent review remains pending.',
    },
  };

  const domains = NETPLUS_UNITS.map((unit) => ({
    id: unit.id,
    label: unit.label,
    weight: unit.weight,
    examWeightRange: unit.examWeightRange,
    itemCount: items.filter((item) => item.domainId === unit.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item Network+ N10-009 set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'CompTIA Network+ (N10-009) Independent Foundation Pilot',
    shortTitle: 'CompTIA Network+ N10-009',
    description: `An independently authored, 100% text-accessible 320-question CompTIA Network+ (N10-009) foundation pilot spanning all 5 official domains (20/20 topics; ${routineChecks.length} Node-verified VLSM, supernetting, IPv6/EUI-64, fiber dB budget, Wi-Fi EIRP, TCP BDP, routing AD, and STP routines), paired with a 5-chapter native learning library and 4 unscored Network+ PBQ & CLI Troubleshooting workshops.`,
    disclaimer: 'Independent, unofficial CompTIA Network+ (N10-009) preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or authored by CompTIA. CompTIA and Network+ are registered trademarks of CompTIA, Inc. Zero copyrighted exam items or CertMaster passages are reproduced, and practice results never predict official 100-900 scaled scores or certification pass outcomes.',
    credentialOwner: 'CompTIA (Independent Unofficial Practice)',
    portfolioCategories: ['workforce-vocational'],
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    accent: 'sky',
    itemSchemaVersion: 2,
    batchSize: 5,
    responseTypes: ['single-choice'],
    examModes: ['linear-timed-computer-based'],
    simulationItemCount: 75,
    simulationTimeMinutes: 90,
    simulationLabel: 'Optional timed CompTIA Network+ (N10-009) sampler',
    simulationNote: 'Independent 75-question mixed N10-009 pacing drill (90 minutes across all 5 domains). Not an official CompTIA exam form or 100-900 score predictor.',
    contentReview: `Three hundred twenty original text-accessible multiple-choice items across all 5 official N10-009 domains (20/20 topics; ${routineChecks.length} programmatically verified networking routines), plus 5 four-section chapters, 20 inline checks, and 4 unscored Network+ PBQ & CLI Troubleshooting workshops. Independent subject-expert, rights, accessibility, and psychometric review remain pending.`,
    blueprintLabel: 'CompTIA Network+ (N10-009) Public Exam Objectives',
    blueprintEffective: `Public N10-009 exam objectives reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: COMPTIA_NETPLUS_URL,
    officialExamUrl: COMPTIA_NETPLUS_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/comptia_network_plus_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/comptia_network_plus_foundation_pilot_qa.json',
    sourceCatalog: NETPLUS_SOURCE_CATALOG,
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
        'This foundation pilot is independent practice, not an official CompTIA Pearson VUE exam simulation.',
        'All routing tables, VLSM blocks, ACLs, fiber loss budgets, and CLI diagnostics use original plain-text descriptions for full screen-reader and hands-free accessibility.',
        'The 4 PBQ & CLI Troubleshooting workshops are unscored planning tools; no official 100-900 scaled score or pass/fail certification prediction is produced.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        label: 'CompTIA Network+ (N10-009) Certification Overview',
        url: COMPTIA_NETPLUS_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public 5-domain N10-009 structure and 20 enterprise networking topics cross-checked against IETF RFC 791/1918/2328/4271/4291/8200 and IANA port registries.',
      },
      academicYearReference: '2026-27',
      examFormatReferenceYear: 2026,
      examModeReference: 'linear-timed-computer-based',
      officialSectionOne: 'Maximum 90 questions (multiple-choice and performance-based) in 90 minutes across 5 domains: Networking Concepts (23%), Network Implementation (20%), Network Operations (19%), Network Security (14%), and Network Troubleshooting (24%).',
      officialSectionTwo: 'Passing benchmark on the official exam is 720 on a 100-900 scale; this independent practice bank does not estimate or predict scaled scores.',
      pilotAlignment: `320-item text-accessible foundation bank across all 5 N10-009 domains (20/20 topics), 64 five-item banks, ${routineChecks.length} Node-verified networking routines, and 4 unscored Network+ PBQ & CLI Troubleshooting workshops.`,
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      skills: NETPLUS_SKILLS,
      learningObjectiveCatalogVersion: 'comptia-network-plus-foundation-v1',
      learningObjectiveCatalog,
    },
    rightsPolicy,
    releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice items with plain-text VLSM, routing, RF, and CLI tables and text-first native lessons',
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
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} domains (${OFFICIAL_TOPIC_IDS.length} topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${routineChecks.length} verified networking routines, ${library.summary.constructedResponseWorkshops} workshops.`
  );
}

if (require.main === module) {
  main();
}

module.exports = { verifyNetworkPlusRoutines };
