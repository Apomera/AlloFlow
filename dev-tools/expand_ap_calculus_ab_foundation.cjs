#!/usr/bin/env node
'use strict';

// Idempotent additive expansion for AP Calculus AB Foundation Pilot:
// Preserves all 160 existing curated items (001-160) and all learning-library
// enrichments byte-for-byte, verifies all new computational items
// programmatically, appends 160 original items (161-320) across all 8 units and
// 40 topic routes (8 items per topic route), and updates practice/diagnostic/
// study/unit routes cleanly.

const fs = require('node:fs');
const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const { round3U1U4, round4U1U4 } = require('./ap_calculus_ab_deepening_u1_u4.cjs');
const { round3U5U8, round4U5U8 } = require('./ap_calculus_ab_deepening_u5_u8.cjs');
const { round5U1U4, round5U5U8 } = require('./ap_calculus_ab_deepening_round5.cjs');

// Balanced 20-element non-cyclic permutation for Round 5 (items 321-400 -> exact 20/20/20/20)
const ROUND5_KEY_PATTERN = [0, 2, 1, 3, 1, 0, 3, 2, 2, 3, 0, 1, 3, 1, 2, 0, 2, 0, 3, 1];

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_calculus_ab_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_calculus_ab_foundation_pilot_learning_library.json');

function assert(condition, message) {
  if (!condition) throw new Error('[AP Calculus AB expander] ' + message);
}

function normalizePrompt(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

function hasMojibake(text) {
  const s = String(text || '');
  return /\uFFFD/.test(s) || /[A-Za-z0-9]\?[A-Za-z0-9]/.test(s);
}

function rotateChoices(answer, distractors, answerIndex) {
  const result = [];
  let d = 0;
  for (let i = 0; i < 4; i += 1) {
    result.push(i === answerIndex ? answer : distractors[d++]);
  }
  return result;
}

function countBy(values, selector) {
  const result = {};
  for (const value of values) {
    const key = selector(value);
    result[key] = (result[key] || 0) + 1;
  }
  return result;
}

const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
const library = JSON.parse(fs.readFileSync(libraryPath, 'utf8'));

// Preserve original 160 curated items byte-for-byte (idempotent if re-run).
const originalItems = pack.items.slice(0, 160);
assert(originalItems.length === 160, 'Expected at least 160 original items in pack.');
assert(originalItems[0].id === 'ap-calculus-ab-foundation-pilot-item-001', 'Unexpected first item ID.');
assert(originalItems[159].id === 'ap-calculus-ab-foundation-pilot-item-160', 'Unexpected 160th item ID.');

// Build template metadata lookup by topicRouteId from existing items.
const routeTemplateByTopic = new Map();
for (const item of originalItems) {
  if (!routeTemplateByTopic.has(item.topicRouteId)) {
    routeTemplateByTopic.set(item.topicRouteId, {
      domainId: item.domainId,
      unitNumber: item.unitNumber,
      topicIds: item.topicIds,
      topicRouteId: item.topicRouteId,
      misconceptionTags: item.misconceptionTags,
      references: item.references,
      sourceDetails: item.sourceDetails,
      learningObjectiveId: item.learningObjectiveId,
      learningObjectiveLabel: item.learningObjectiveLabel,
      learningSectionId: item.learningSectionId,
      chapterIds: item.chapterIds,
    });
  }
}
assert(routeTemplateByTopic.size === 40, 'Expected 40 unique topic routes in original items.');

const newSpecs = [...round3U1U4, ...round3U5U8, ...round4U1U4, ...round4U5U8, ...round5U1U4, ...round5U5U8];
assert(newSpecs.length === 240, 'Expected 240 new Calculus AB specs (160 Rounds 3-4 + 80 Round 5), got ' + newSpecs.length);

// Programmatic math verification across all computational specs.
let mathChecksRun = 0;
for (let i = 0; i < newSpecs.length; i += 1) {
  const spec = newSpecs[i];
  const itemNum = 161 + i;
  if (typeof spec.verify === 'function') {
    const ok = spec.verify();
    assert(ok === true, 'Programmatic math verification FAILED on new item #' + itemNum + ': ' + spec.prompt);
    mathChecksRun += 1;
  }
}

// Track existing normalized prompts to guarantee zero duplicates.
const seenPrompts = new Map();
for (const item of originalItems) {
  seenPrompts.set(normalizePrompt(item.prompt), item.id);
}

const routeCountSoFar = new Map();
for (const item of originalItems) {
  routeCountSoFar.set(item.topicRouteId, (routeCountSoFar.get(item.topicRouteId) || 0) + 1);
}

const newItems = newSpecs.map((spec, offset) => {
  const index = 160 + offset;
  const itemId = 'ap-calculus-ab-foundation-pilot-item-' + String(index + 1).padStart(3, '0');
  const template = routeTemplateByTopic.get(spec.topicId);
  assert(template && template.unitNumber === spec.unit, 'Invalid unit/topicRouteId on ' + itemId + ': ' + spec.unit + '/' + spec.topicId);

  const normPrompt = normalizePrompt(spec.prompt);
  assert(!seenPrompts.has(normPrompt), 'Duplicate prompt on ' + itemId + ' (matches ' + seenPrompts.get(normPrompt) + '): ' + spec.prompt);
  seenPrompts.set(normPrompt, itemId);

  const seqIndex = routeCountSoFar.get(spec.topicId) || 0;
  assert(seqIndex < 10, 'Topic route ' + spec.topicId + ' exceeds 10 items.');
  routeCountSoFar.set(spec.topicId, seqIndex + 1);

  assert(Array.isArray(spec.distractors) && spec.distractors.length === 3, itemId + ' needs 3 distractors.');
  assert(Array.isArray(spec.distractorFeedback) && spec.distractorFeedback.length === 3, itemId + ' needs 3 distractor feedback entries.');

  const answerIndex = offset < 160 ? (index % 4) : ROUND5_KEY_PATTERN[(offset - 160) % ROUND5_KEY_PATTERN.length];
  const choices = rotateChoices(spec.answer, spec.distractors, answerIndex);
  assert(new Set(choices).size === 4, itemId + ' has duplicate choices.');

  // Choice-length parity check (< 1.25x longest distractor).
  const keyLength = String(spec.answer).length;
  const longestDistractor = Math.max(...spec.distractors.map((d) => String(d).length));
  assert(longestDistractor > 0 && keyLength < longestDistractor * 1.25,
    itemId + ' fails choice-length-parity: key=' + keyLength + ', maxDistractor=' + longestDistractor + ' (' + spec.answer + ')');

  // Map choiceRationales in rotated order.
  const distractorMap = new Map(spec.distractors.map((d, idx) => [d, spec.distractorFeedback[idx]]));
  const choiceRationales = choices.map((choice, choiceIdx) => {
    if (choiceIdx === answerIndex) return 'Best answer. ' + spec.rationale;
    const fb = distractorMap.get(choice);
    assert(fb && fb.length >= 40, itemId + ' distractor feedback too short: ' + fb);
    return fb;
  });

  // Distinctness and mojibake checks.
  const dNotes = choiceRationales.filter((_, idx) => idx !== answerIndex).map((v) => v.replace(/\s+/g, ' ').trim());
  assert(new Set(dNotes).size === 3, itemId + ' distractor feedback entries must all be distinct.');
  for (const field of [spec.prompt, spec.rationale, ...choices, ...choiceRationales]) {
    assert(!hasMojibake(field), itemId + ' contains mojibake in: ' + field);
  }

  const localIndex = index % 10;
  const calculatorUse = [3, 7, 9].includes(localIndex) ? 'calculator-permitted-practice' : 'calculator-not-required';
  const stageMod = seqIndex % 4;

  return {
    id: itemId,
    templateVersion: 1,
    itemSchemaVersion: 2,
    type: 'single-choice',
    taskForm: 'multiple-choice',
    domainId: template.domainId,
    unitNumber: template.unitNumber,
    topicIds: template.topicIds,
    topicRouteId: template.topicRouteId,
    practiceId: spec.practiceId,
    practiceIds: [spec.practiceId],
    skillId: spec.practiceId,
    skillIds: [spec.practiceId],
    representation: spec.representation,
    calculatorUse,
    difficulty: ['foundational', 'moderate', 'moderate', 'advanced-foundation'][stageMod],
    cognitiveDemand: stageMod === 0 ? 'low' : stageMod === 3 ? 'high' : 'moderate',
    cognitiveProcess: spec.cognitiveProcess,
    prompt: spec.prompt,
    choices,
    answerIndex,
    rationale: spec.rationale,
    choiceRationales,
    misconceptionTags: template.misconceptionTags,
    references: template.references,
    sourceDetails: template.sourceDetails,
    provenance: {
      authoringBasis: 'Original internal item authored from public AP Calculus AB framework metadata and independent factual cross-checks.',
      officialContentReproduced: false,
      sourceQuestionReproduced: false,
      stimulusOriginal: true,
    },
    officialItem: false,
    rights: {
      secureCollegeBoardContentUsed: false,
      copiedOrRephrasedCollegeBoardQuestion: false,
      sourceProseOrFiguresReproduced: false,
      status: 'pending-independent-rights-review',
    },
    accessibility: {
      essentialVisual: false,
      textEquivalentProvided: true,
      mathNotationPlainTextCompatible: true,
      linearReadingOrder: true,
      handsFreeContentCompatible: true,
      screenReaderReviewStatus: 'pending-independent-review',
    },
    expertReview: { status: 'pending', required: true },
    psychometricStatus: 'not-calibrated',
    reviewStatus: 'source-reviewed-editorial-draft',
    qaStatus: 'pending-build-qa',
    releaseEligible: false,
    editorialChecks: {
      singleBestAnswer: true,
      parallelPlausibleOptions: true,
      noKeywordGiveaway: true,
      completeOptionFeedback: true,
      originalWording: true,
    },
    learningObjectiveId: template.learningObjectiveId,
    learningObjectiveLabel: template.learningObjectiveLabel,
    learningSectionId: template.learningSectionId,
    chapterIds: template.chapterIds,
  };
});

const allItems = [...originalItems, ...newItems];
assert(allItems.length === 400, 'Expected 400 total items.');

// Helper lookups
const itemsByTopicRoute = new Map();
for (const item of allItems) {
  if (!itemsByTopicRoute.has(item.topicRouteId)) itemsByTopicRoute.set(item.topicRouteId, []);
  itemsByTopicRoute.get(item.topicRouteId).push(item);
}
for (const [topicRouteId, list] of itemsByTopicRoute.entries()) {
  assert(list.length === 10, 'Topic route ' + topicRouteId + ' expected 10 items, got ' + list.length);
}

// 1. Update Learning Library section practiceRoutes (preserving all chapter/section content blocks & enrichments).
for (const chapter of library.chapters) {
  for (const section of chapter.sections) {
    const sectionItems = allItems.filter((item) => item.learningSectionId === section.id);
    const topicItemIds = {};
    for (const topicRouteId of section.topicRouteIds || []) {
      topicItemIds[topicRouteId] = (itemsByTopicRoute.get(topicRouteId) || []).map((it) => it.id);
    }
    section.practiceRoute = {
      ...section.practiceRoute,
      itemIds: sectionItems.map((it) => it.id),
      topicItemIds,
      representationModes: Array.from(new Set(sectionItems.map((it) => it.representation))),
      calculatorModes: Array.from(new Set(sectionItems.map((it) => it.calculatorUse))),
    };
  }
}

const practiceRoutes = library.chapters.flatMap((ch) => ch.sections.map((sec) => sec.practiceRoute));
library.practiceRouting = {
  ...library.practiceRouting,
  routes: practiceRoutes,
};

// 2. Update topicDiagnosticRoutes (10 items per topic route -> foundation:3, depth:5, transfer:2) and remediation playbooks.
for (const route of library.topicDiagnosticRoutes) {
  const routeItems = itemsByTopicRoute.get(route.topicRouteId);
  assert(routeItems && routeItems.length === 10, 'Missing 10 items for diagnostic route ' + route.id);
  const stageItemMap = {
    foundation: [routeItems[0].id, routeItems[4].id, routeItems[8].id],
    depth: [routeItems[1].id, routeItems[2].id, routeItems[5].id, routeItems[6].id, routeItems[9].id],
    transfer: [routeItems[3].id, routeItems[7].id],
  };
  for (const set of route.diagnosticSets) {
    set.itemIds = stageItemMap[set.stage];
  }
  route.itemIds = [
    ...stageItemMap.foundation,
    ...stageItemMap.depth,
    ...stageItemMap.transfer,
  ];
}

const diagRouteById = new Map(library.topicDiagnosticRoutes.map((r) => [r.id, r]));
for (const playbook of library.topicRemediationPlaybooks) {
  const route = diagRouteById.get(playbook.diagnosticRouteId);
  assert(route, 'Missing diagnostic route for playbook ' + playbook.id);
  playbook.retryByStage = Object.fromEntries(route.diagnosticSets.map((set) => [set.stage, set.itemIds]));
}

// 3. Update studyRoutes cleanly.
const studyUnitSets = {
  'ap-calc-ab-study-limits-and-derivative-foundations': [1, 2],
  'ap-calc-ab-study-derivative-methods-and-applications': [3, 4, 5],
  'ap-calc-ab-study-integration-models-and-applications': [6, 7, 8],
};
for (const route of library.studyRoutes || []) {
  if (studyUnitSets[route.id]) {
    const unitNums = studyUnitSets[route.id];
    route.itemIds = allItems.filter((it) => unitNums.includes(it.unitNumber)).map((it) => it.id);
  }
}

// 4. Update unitReviewRoutes cleanly if present.
if (Array.isArray(library.unitReviewRoutes)) {
  for (const urr of library.unitReviewRoutes) {
    const unitItems = allItems.filter((it) => it.unitNumber === urr.unitNumber);
    urr.itemIds = unitItems.map((it) => it.id);
    if (typeof urr.purpose === 'string') {
      urr.purpose = urr.purpose.replace(/\b\d+ linked internal practice items\b/, unitItems.length + ' linked internal practice items');
    }
  }
}

// 5. Update library narrative counts while preserving everything else.
library.description = 'A text-first, independently authored AP Calculus AB expanded foundation library with eight chapters, 400 original multiple-choice items, ten-item topic routes, deterministic unscored diagnostics, remediation playbooks, quick references, retrieval checks, study cards, memory aids, optional text-equivalent reasoning flows, and eight unscored response-planning workshops.';
library.blueprint.pilotNote = 'A 400-item expanded foundation across eight units, forty ten-item topic routes, forty diagnostic routes, one hundred twenty diagnostic sets, forty remediation playbooks, twenty-four section routes, four study routes, and eight unscored response-planning workshops.';
if (library.contentMigration && typeof library.contentMigration.note === 'string') {
  library.contentMigration.note = 'All eight chapters and twenty-four structured sections are navigable, with ten items, three diagnostic sets, and one remediation playbook per topic route; independent review remains pending.';
}

// 6. Update pack fields cleanly.
pack.items = allItems;
pack.domains = pack.domains.map((domain) => ({
  ...domain,
  itemCount: allItems.filter((item) => item.domainId === domain.id).length,
}));
pack.sections = Array.from({ length: 80 }, (_, index) => ({
  id: 'ap-calc-ab-foundation-bank-' + String(index + 1).padStart(2, '0'),
  label: 'Bank ' + String(index + 1).padStart(2, '0') + ': five-item internal foundation sampler',
  timeMinutes: null,
  released: false,
  itemIds: allItems.slice(index * 5, index * 5 + 5).map((item) => item.id),
}));
pack.practiceRouting = library.practiceRouting;
pack.practiceDistribution = {
  ...countBy(allItems, (it) => it.practiceId),
  note: pack.practiceDistribution?.note || 'Practice counts support routing only and are not a psychometric blueprint.',
};
pack.representationDistribution = {
  ...countBy(allItems, (it) => it.representation),
  note: pack.representationDistribution?.note || 'Text-described graphical tasks avoid essential visual dependence in this initial seed.',
};
pack.calculatorDistribution = {
  ...countBy(allItems, (it) => it.calculatorUse),
  note: pack.calculatorDistribution?.note || 'Calculator routing reflects the public 70/30 no-calculator-to-calculator split.',
};
pack.topicDistribution = {
  ...countBy(allItems.flatMap((it) => it.topicIds || []), (id) => id),
  note: 'Every selected framework topic ID is represented by at least ten internal items.',
};
pack.description = 'An independently authored 400-question AP Calculus AB expanded foundation spanning all eight units and forty ten-item topic routes. It pairs deterministic unscored diagnostics and remediation playbooks with calculus-specific blueprint metadata, representation and calculator routing, native learning chapters, and response planning.';
pack.previewBadge = 'Internal expanded foundation - 400 original draft items';
pack.contentReview = 'Four hundred original draft multiple-choice items are distributed evenly across all eight units and forty selected topic routes, with ten items per route. The learning library pairs forty deterministic unscored diagnostic routes, one hundred twenty diagnostic sets, and forty remediation playbooks with eight chapters, twenty-four sections, forty study cards, sixteen memory aids, eight quick references, four cumulative study routes, and eight unscored constructed-response planning workshops. Independent subject-expert, rights, accessibility, production, field-testing, and psychometric review remain pending.';
pack.blueprint.pilotAlignment = '400-item text-first expanded foundation across all eight units, forty ten-item topic routes, eighty five-item banks, forty diagnostic routes, one hundred twenty diagnostic sets, forty remediation playbooks, twenty-four section routes, four cumulative routes, and eight unscored response workshops; no official items, official scores, readiness inference, or FRQ scoring.';
pack.sourceQuestionItems = allItems.length;
pack.independentPracticeItems = allItems.length;
pack.distinctSourceContentKernels = allItems.length;
pack.diagnosticBatchCount = pack.sections.length;

writeGeneratedFile(packPath, JSON.stringify(pack, null, 2) + '\n');
writeGeneratedFile(libraryPath, JSON.stringify(library, null, 2) + '\n');

console.log('Expanded AP Calculus AB: 160 -> ' + allItems.length + ' items across 8 units (50/unit, 80 banks), ' + mathChecksRun + ' computational items programmatically verified in Node.');
