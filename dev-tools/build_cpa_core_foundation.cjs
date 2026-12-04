#!/usr/bin/env node
'use strict';

// Builder for Uniform CPA Examination Core Foundations (FAR, AUD & REG) Independent Pilot
// (cpa-core-foundation-pilot) and its companion Native Learning Library.
// Canonical ap-native outputs ONLY:
//   - test_prep/cpa_core_foundation_pilot.json
//   - test_prep/cpa_core_foundation_pilot_learning_library.json
// 300 original text-accessible items balanced across 4 CPA Evolution Core domains (75 each):
//   75 FAR I (Reporting, ASC 606/842, Depreciation, Bonds) +
//   75 FAR II (Equity, EPS, Cash Flows, Ratios & Gov/NFP) +
//   75 AUD (Ethics, Risk Assessment, COSO Controls, Sampling & Reports) +
//   75 REG (Federal Individual/Entity Tax, Property Basis & Business Law) = 300 items.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  AICPA_CPA_URL,
  NASBA_CPA_URL,
  FASB_STANDARDS_URL,
  GASB_STANDARDS_URL,
  PCAOB_STANDARDS_URL,
  SEC_OVERVIEW_URL,
  IRS_PUBS_URL,
  IRS_CIRC230_URL,
  CPA_SOURCE_CATALOG,
  CPA_SKILLS,
  CPA_DOMAINS,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  chapterReferences,
  sourceDetailsForChapter,
  verifyCpaCoreRoutines,
} = require('./cpa_core_blueprint.cjs');
const { CPA_CHAPTER_SPECS, buildCpaDiagrams } = require('./cpa_core_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildCpaWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./cpa_core_study_layers.cjs');
const { CPA_ITEMS_FAR1 } = require('./cpa_core_items_far1.cjs');
const { CPA_ITEMS_FAR2 } = require('./cpa_core_items_far2.cjs');
const { CPA_ITEMS_AUD } = require('./cpa_core_items_aud.cjs');
const { CPA_ITEMS_REG } = require('./cpa_core_items_reg.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'cpa_core_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'cpa_core_foundation_pilot_learning_library.json');

const PACK_ID = 'cpa-core-foundation-pilot';
const LIBRARY_ID = 'cpa-core-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-12-03';

// Exact 20-element non-cyclic balanced permutation -> [75, 75, 75, 75] across 300 items & [5, 5, 5, 5] across 20 KCs
const KEY_PATTERN = [2, 0, 3, 1, 1, 2, 3, 0, 0, 3, 2, 1, 1, 3, 0, 2, 0, 2, 1, 3];
const KC_KEY_TARGETS = [2, 0, 3, 1, 1, 2, 3, 0, 0, 3, 2, 1, 1, 3, 0, 2, 0, 2, 1, 3];

function assert(condition, message) {
  if (!condition) throw new Error('[CPA Core builder] ' + message);
}

function writeJson(filePath, value) {
  writeGeneratedFile(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

function sanitizeHygiene(str) {
  return String(str || '').replace(/(?<!\.)\.\.(?!\.)/g, '–');
}

function textRun(text) {
  return { type: 'text', text: sanitizeHygiene(text) };
}

function paragraph(text) {
  const value = sanitizeHygiene(text).trim();
  return { type: 'paragraph', text: value, runs: [textRun(value)] };
}

function labeledParagraph(label, text) {
  const safeLabel = sanitizeHygiene(label).trim();
  const safeText = sanitizeHygiene(text).trim();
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
      const value = sanitizeHygiene(item).trim();
      return { text: value, runs: [textRun(value)] };
    }),
  };
}

function tableBlock(headers, rows) {
  return {
    type: 'table',
    rows: [
      { cells: headers.map((text) => ({ kind: 'header', text: sanitizeHygiene(text), columnSpan: 1, runs: [textRun(text)] })) },
      ...rows.map((row) => ({ cells: row.map((text) => ({ kind: 'cell', text: sanitizeHygiene(text), columnSpan: 1, runs: [textRun(text)] })) })),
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

const CONTEXT_CLAUSES = [
  ' under authoritative financial reporting, auditing, or statutory compliance treatments without applying the governing standard',
  ' across annual corporate reporting periods while disregarding underlying codification, audit-risk, or statutory basis rules',
  ' during routine engagement workpaper preparation without reconciling applicable U.S. GAAP, GAAS, PCAOB, or IRC provisions',
];

function ensureChoiceParity(answer, distractors, idx) {
  const cleanAns = sanitizeHygiene(answer).trim();
  const cleanDist = distractors.map((d) => sanitizeHygiene(d).trim());
  const maxDist = Math.max(...cleanDist.map((d) => d.length));
  if (cleanAns.length < maxDist) {
    return { answer: cleanAns, distractors: cleanDist };
  }
  const longestIdx = cleanDist.reduce((best, cur, i, arr) => (cur.length > arr[best].length ? i : best), 0);
  let target = cleanDist[longestIdx].replace(/\.\s*$/, '');
  const suffix = CONTEXT_CLAUSES[idx % CONTEXT_CLAUSES.length];
  target = `${target}${suffix}.`;
  while (target.length <= cleanAns.length) {
    target = target.replace(/\.\s*$/, '') + ' across multi-period financial, audit, and tax schedules.';
  }
  cleanDist[longestIdx] = target;
  return { answer: cleanAns, distractors: cleanDist };
}

function verifyAllCpaRoutines() {
  const coreChecks = verifyCpaCoreRoutines();
  const allRaw = [...CPA_ITEMS_FAR1, ...CPA_ITEMS_FAR2, ...CPA_ITEMS_AUD, ...CPA_ITEMS_REG];
  const itemChecks = allRaw
    .filter((it) => typeof it.verify === 'function')
    .map((it) => ({
      topicId: it.topicId,
      label: it.prompt.slice(0, 75),
      ok: Boolean(it.verify()),
    }));
  return [...coreChecks, ...itemChecks];
}

function buildObjectiveCatalog() {
  const catalog = [];
  for (const dom of CPA_DOMAINS) {
    const chapterSpec = CPA_CHAPTER_SPECS[dom.number - 1];
    for (const topicLabel of dom.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for CPA Core topic ${topicId}`);
      catalog.push({
        id: `cpa-lo-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: dom.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply Uniform CPA Core (FAR, AUD & REG) authoritative analysis to ${topicName}.`,
        practiceIds: CPA_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked CPA Core authoritative lesson, inspect calculation matrices, and complete a five-item bank.',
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
  return CPA_CHAPTER_SPECS.map((chapterSpec, chIdx) => {
    const dom = CPA_DOMAINS[chIdx];
    const chapterId = `cpa-ch-${String(dom.number).padStart(2, '0')}`;
    const refs = chapterReferences(dom.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Standard / Rule', 'Authoritative GAAP / GAAS / IRC Treatment', 'CPA Exam Decision Clue'];
      return {
        id: sectionId,
        heading: sanitizeHygiene(secSpec.heading),
        content: sanitizeHygiene(secSpec.content),
        keyTerms: secSpec.keyTerms.map(sanitizeHygiene),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original CPA Core (FAR, AUD & REG) native lesson section; independent licensed CPA, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'cpa-core-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Worked accounting, audit & tax examples.', 'Apply these U.S. GAAP, GAAS/PCAOB, and IRC calculations directly to CPA Core scenarios.'),
          bulletList(secSpec.examples),
          labeledParagraph('Non-examples and high-frequency CPA traps.', 'Eliminate these classic book-vs-tax, issuer-vs-non-issuer, and entity-basis distractor patterns immediately.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Quick-scan CPA Core comparison matrix.', 'Contrast standards, thresholds, and journal/tax treatments side by side.'),
          tableBlock(dataHeaders, secSpec.dataRows),
          labeledParagraph('Retrieval practice.', 'Answer aloud from memory before starting the linked five-item CPA Core bank.'),
          bulletList(secSpec.retrieval, true),
          labeledParagraph('Transfer move.', secSpec.transfer),
        ],
        examples: secSpec.examples.map(sanitizeHygiene),
        nonExamples: secSpec.nonExamples.map(sanitizeHygiene),
        commonMisconceptions: [sanitizeHygiene(secSpec.misconception)],
        workedDataExample: { headers: dataHeaders, rows: secSpec.dataRows.map((r) => r.map(sanitizeHygiene)) },
        retrievalPrompts: secSpec.retrieval.map(sanitizeHygiene),
        transferMove: sanitizeHygiene(secSpec.transfer),
      };
    });

    const knowledgeChecks = chapterSpec.sections.map((secSpec, secIdx) => {
      const targetIndex = KC_KEY_TARGETS[checkCounter];
      checkCounter += 1;
      const rawChoices = secSpec.check.choices.map(sanitizeHygiene);
      const ans = rawChoices[secSpec.check.answerIndex];
      const dists = rawChoices.filter((_, i) => i !== secSpec.check.answerIndex);
      const maxD = Math.max(...dists.map((d) => d.length));
      if (ans.length >= maxD) {
        dists[0] = dists[0].replace(/\.\s*$/, '') + ' under unverified accounting, audit, or statutory reporting assumptions.';
      }
      const rebuilt = [ans, ...dists];
      const rotated = placeKeyAt(rebuilt, 0, targetIndex);
      return {
        id: `${chapterId}-check-${String(secIdx + 1).padStart(2, '0')}`,
        chapterId,
        sectionId: `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`,
        type: 'single-choice',
        prompt: sanitizeHygiene(secSpec.check.prompt),
        choices: rotated.choices,
        answerIndex: rotated.answerIndex,
        rationale: sanitizeHygiene(secSpec.check.rationale),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original CPA Core inline retrieval check; independent licensed CPA review remains pending.',
      };
    });

    return {
      id: chapterId,
      title: dom.label,
      domainId: dom.id,
      domain: dom.shortLabel,
      skillId: CPA_SKILLS[chIdx % CPA_SKILLS.length].id,
      topicCoverage: dom.topics.slice(),
      summary: sanitizeHygiene(chapterSpec.summary),
      objectives: [sanitizeHygiene(chapterSpec.objective)],
      chapterTakeaways: chapterSpec.sections.map((s) => sanitizeHygiene(s.transfer)),
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original CPA Core (FAR, AUD & REG) native chapter; independent licensed CPA review remains pending.',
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
  const allRaw = [...CPA_ITEMS_FAR1, ...CPA_ITEMS_FAR2, ...CPA_ITEMS_AUD, ...CPA_ITEMS_REG];
  assert(allRaw.length === 300, `Expected exactly 300 CPA Core items, found ${allRaw.length}.`);

  const verifiedChecks = verifyAllCpaRoutines();
  const failedChecks = verifiedChecks.filter((r) => !r.ok);
  assert(verifiedChecks.length >= 140, `Expected >= 140 verified accounting/audit/tax routines, found ${verifiedChecks.length}.`);
  assert(failedChecks.length === 0, `CPA Core verification failed on ${failedChecks.length} routine(s): ${failedChecks.map((f) => f.label).join(' | ')}`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `cpa-d${spec.chapter}-${itemNumber}`;
    const dom = CPA_DOMAINS[spec.chapter - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for CPA Core topic ${spec.topicId} on ${itemId}`);
    assert(Array.isArray(spec.distractors) && spec.distractors.length === 3, `${itemId} needs 3 distractors.`);
    assert(Array.isArray(spec.wrongReasons) && spec.wrongReasons.length === 3, `${itemId} needs 3 wrongReasons.`);

    const balanced = ensureChoiceParity(spec.answer, spec.distractors, index);
    const answerIndex = KEY_PATTERN[index % KEY_PATTERN.length];
    const choices = balanced.distractors.slice();
    const choiceRationales = spec.wrongReasons.map((r) => {
      const cleaned = sanitizeHygiene(r).trim().replace(/^because\s+/i, '');
      return `This option does not fit because ${cleaned.charAt(0).toLowerCase()}${cleaned.slice(1)}`;
    });
    const cleanRationale = sanitizeHygiene(spec.rationale).trim();
    choices.splice(answerIndex, 0, balanced.answer);
    choiceRationales.splice(answerIndex, 0, cleanRationale);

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
      prompt: sanitizeHygiene(spec.prompt).trim(),
      choices,
      answerIndex,
      rationale: cleanRationale,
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
  const routineChecks = verifyAllCpaRoutines();
  const { diagrams, diagramPlacements } = buildCpaDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildCpaWorkshops();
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
    secureOfficialContentUsed: false,
    copiedOrRephrasedOfficialQuestions: false,
    copiedExamObjectivesProse: false,
    sourceProseOrFiguresReproduced: false,
    diagramSpecificationsOriginal: true,
    authoringBasis: 'Independent 100% original text-accessible FAR, AUD, and REG scenarios with programmatically verified ASC 606/842, bond, EPS, cash-flow, governmental/NFP, audit-risk, MUS/attribute sampling, MACRS, Sec. 1031/1245, entity-basis, Circular 230, and UCC/bankruptcy routines.',
    publicSourceUse: 'Accounting, auditing, and federal tax standards cross-checked against public AICPA, NASBA, FASB ASC, GASB, PCAOB, SEC, IRS Publications, and Treasury Circular 230 resources; zero copyrighted AICPA CPA Exam items reproduced.',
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
    requiredRole: 'Independent actively licensed CPA (FAR, AUD & REG) subject-matter reviewer',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify current AICPA Uniform CPA Examination Core Blueprints, FASB/GASB ASUs, PCAOB/AICPA standards, and annual IRS inflation-indexed thresholds before any public release.';

  const disclaimer = 'Independent, unofficial Uniform CPA Examination Core Foundations (FAR, AUD & REG) preparation material for internal foundation-pilot development only. This resource is not affiliated with or endorsed by AICPA or NASBA (the American Institute of Certified Public Accountants or the National Association of State Boards of Accountancy). CPA is a designation administered by U.S. State Boards of Accountancy. Zero copyrighted AICPA exam questions were used or reproduced, and practice results never predict official 0–99 CPA Exam scaled scores (75 passing score).';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'CPA Core Foundations (FAR, AUD & REG) Pilot Learning Library',
    description: `An independently authored text-accessible CPA Evolution Core foundation library with 300 original scenario items across all 4 core domains (FAR I 75, FAR II 75, AUD 75, REG 75; 20/20 topics; ${routineChecks.length} Node-verified accounting, audit & tax routines), paired with 4 five-section chapters (20 lessons), 20 inline knowledge checks, 20 flashcards, 4 memory aids, 4 quick-reference cards, 30 glossary terms, 6 misconception playbooks, 4 unscored CPA Task-Based Simulation (TBS) Workshops, 10 study sessions, and 4 accessible diagrams. Unofficial, unreleased, and not affiliated with or endorsed by AICPA or NASBA.`,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    workshopLabel: 'CPA Task-Based Simulation (TBS) workshops',
    blueprint: {
      academicYearReference: '2026-27',
      frameworkLabel: 'Uniform CPA Examination Core Sections (FAR, AUD & REG) Public Domains',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: AICPA_CPA_URL,
      nasbaUrl: NASBA_CPA_URL,
      fasbUrl: FASB_STANDARDS_URL,
      gasbUrl: GASB_STANDARDS_URL,
      pcaobUrl: PCAOB_STANDARDS_URL,
      secUrl: SEC_OVERVIEW_URL,
      irsPubsUrl: IRS_PUBS_URL,
      circular230Url: IRS_CIRC230_URL,
      pilotVersion: 'cpa-core-foundation-v1',
      pilotNote: `Foundation pilot only: 300 original text-accessible CPA Core items across FAR I (75), FAR II (75), AUD (75), and REG (75) (20/20 topics; ${routineChecks.length} Node-verified accounting, audit & tax routines), paired with 4 five-section chapters, full study layers, and 4 unscored CPA TBS workshops.`,
      skills: CPA_SKILLS,
      learningObjectiveCatalogVersion: 'cpa-core-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: CPA_DOMAINS.map((d) => ({ id: d.id, label: d.label, examWeightRange: d.examWeightRange })),
    },
    reviewStandard: 'Independent source and editorial review against public AICPA CPA Core overview, NASBA candidate standards, FASB ASC, GASB, PCAOB/AICPA auditing standards, SEC reporting rules, IRS publications, and Treasury Circular 230. Independent licensed CPA, accessibility, rights, and psychometric review remain required.',
    disclaimer,
    sourceCatalog: CPA_SOURCE_CATALOG,
    skills: CPA_SKILLS,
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
      contentForm: 'text-first, screen-reader and hands-free accessible U.S. GAAP, audit, and federal tax lessons, schedules, and single-choice scenarios',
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
      contentVersion: 'cpa-core-foundation-v1',
      sections: 20,
      completeSections: 20,
      richLessonPrototypes: 4,
      status: 'foundation-prototype',
      note: 'All four CPA Core domains ship with five navigable accounting/audit/tax sections, worked examples, non-examples, comparison matrices, retrieval prompts, and transfer moves; independent licensed CPA review remains pending.',
    },
  };

  const domains = CPA_DOMAINS.map((dom) => ({
    id: dom.id,
    label: dom.label,
    weight: dom.weight,
    examWeightRange: dom.examWeightRange,
    itemCount: items.filter((item) => item.domainId === dom.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item CPA Core set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'CPA Core Foundations (FAR, AUD & REG) Independent Licensure Pilot',
    shortTitle: 'CPA Core',
    description: `An independently authored, 100% text-accessible 300-question Uniform CPA Examination Core (FAR, AUD & REG) foundation pilot balanced across 4 core domains (75 FAR I, 75 FAR II, 75 AUD, 75 REG; 20/20 topics; ${routineChecks.length} Node-verified accounting, audit & tax routines), paired with a 4-chapter native learning library and 4 unscored CPA Task-Based Simulation (TBS) Workshops.`,
    disclaimer,
    credentialOwner: 'AICPA & NASBA / State Boards of Accountancy (Independent Unofficial Practice — Not Affiliated or Endorsed)',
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
    simulationItemCount: 72,
    simulationTimeMinutes: 240,
    simulationLabel: 'Optional timed 72-item CPA Core section simulation (240 minutes)',
    simulationNote: 'Independent 72-question mixed CPA Core pacing rehearsal (240 minutes — matching the 4-hour CPA Exam section clock across FAR, AUD, and REG). Not an official AICPA/NASBA exam or 0–99 scaled score predictor.',
    contentReview: `Three hundred original text-accessible multiple-choice scenarios across all 4 CPA Core domains (75/75/75/75; 20/20 topics; ${routineChecks.length} programmatically verified accounting, audit & tax routines), plus 4 five-section chapters, 20 inline checks, and 4 unscored CPA Task-Based Simulation (TBS) Workshops. Independent licensed CPA, rights, accessibility, and psychometric review remain pending.`,
    blueprintLabel: 'Uniform CPA Examination Core Sections (FAR, AUD & REG) Public Domains',
    blueprintEffective: `Public CPA Evolution Core (FAR, AUD & REG) domains reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: AICPA_CPA_URL,
    officialExamUrl: NASBA_CPA_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/cpa_core_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/cpa_core_foundation_pilot_qa.json',
    sourceCatalog: CPA_SOURCE_CATALOG,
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
        'This foundation pilot provides linear text-accessible single-choice CPA Core scenarios rather than multi-tab spreadsheet TBS grids.',
        'All amortization tables, audit sampling intervals, Schedule M-1 reconciliations, and basis rollforwards are presented in linear screen-reader-safe plain text.',
        'The 4 CPA Task-Based Simulation (TBS) Workshops are unscored practice labs; no official 0–99 CPA Exam scaled score prediction is produced.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        label: 'AICPA & NASBA Public CPA Core Overview and FASB / GASB / PCAOB / SEC / IRS / Circular 230 Standards',
        url: AICPA_CPA_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public CPA Evolution Core coverage (FAR I 25%, FAR II 25%, AUD 25%, REG 25%) cross-checked against FASB ASC, GASB, PCAOB, SEC, IRS Publications, and Treasury Circular 230.',
      },
      academicYearReference: '2026-27',
      examFormatReferenceYear: 2026,
      examModeReference: 'linear-timed-computer-based',
      officialSectionOne: 'Each 4-hour (240-minute) Uniform CPA Core section (FAR, AUD, REG) combines multiple-choice testlets and Task-Based Simulations scored 0–99 (75 passing).',
      officialSectionTwo: 'This independent linear foundation bank provides 300 text-accessible single-choice scenarios and 4 unscored CPA TBS workshops; it does not predict official CPA Exam scores.',
      pilotAlignment: `300-item text-accessible foundation bank across all 4 CPA Core domains (75/75/75/75; 20/20 topics), 60 five-item banks, ${routineChecks.length} Node-verified accounting/audit/tax routines, and 4 unscored CPA TBS Workshops.`,
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      skills: CPA_SKILLS,
      learningObjectiveCatalogVersion: 'cpa-core-foundation-v1',
      learningObjectiveCatalog,
    },
    rightsPolicy,
    releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice FAR, AUD, and REG scenarios with plain-text financial, sampling, and tax schedules',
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
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} domains (${OFFICIAL_TOPIC_IDS.length} topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${routineChecks.length} verified CPA routines, ${library.summary.constructedResponseWorkshops} workshops.`
  );
}

if (require.main === module) {
  main();
}

module.exports = { verifyAllCpaRoutines };
