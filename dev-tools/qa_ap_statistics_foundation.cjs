'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const { buildApBlueprintCoverage } = require('./ap_blueprint_coverage_core.cjs');
const { UNIT1_ITEMS } = require('./ap_statistics_deepening_unit1.cjs');
const { UNIT2_ITEMS } = require('./ap_statistics_deepening_unit2.cjs');
const { UNIT3_ITEMS } = require('./ap_statistics_deepening_unit3.cjs');
const { UNIT4_ITEMS } = require('./ap_statistics_deepening_unit4.cjs');
const { UNIT5_ITEMS } = require('./ap_statistics_deepening_unit5.cjs');
const {
  WAVE7_UNIT1_ITEMS,
  WAVE7_UNIT2_ITEMS,
  WAVE7_UNIT3_ITEMS,
} = require('./ap_statistics_deepening_wave7_u1_u3.cjs');
const {
  WAVE7_UNIT4_ITEMS,
  WAVE7_UNIT5_ITEMS,
} = require('./ap_statistics_deepening_wave7_u4_u5.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_statistics_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_statistics_foundation_pilot_learning_library.json');
const qaPath = path.join(root, 'test_prep', 'ap_statistics_foundation_pilot_qa.json');
const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
const library = JSON.parse(fs.readFileSync(libraryPath, 'utf8'));

function fail(message) {
  throw new Error('[AP Statistics foundation QA] ' + message);
}

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function tokenize(text) {
  return new Set(
    String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter((w) => w.length >= 3)
  );
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter += 1;
  return inter / (a.size + b.size - inter);
}

const findings = [];
const expectedUnitCounts = {
  'exploring-one-variable-data-and-collecting-data': 92,
  'probability-random-variables-and-probability-distributions': 92,
  'inference-for-categorical-data-proportions': 92,
  'inference-for-quantitative-data-means': 92,
  'regression-analysis': 92,
};
// Run all programmatic statistical mathCheck routines across Wave-0 and Wave-7 modules
const allDeepeningItems = [
  ...UNIT1_ITEMS, ...UNIT2_ITEMS, ...UNIT3_ITEMS, ...UNIT4_ITEMS, ...UNIT5_ITEMS,
  ...WAVE7_UNIT1_ITEMS, ...WAVE7_UNIT2_ITEMS, ...WAVE7_UNIT3_ITEMS, ...WAVE7_UNIT4_ITEMS, ...WAVE7_UNIT5_ITEMS,
];
let verifiedMathRoutineCount = 0;
let wave7MathRoutineCount = 0;
const wave7Set = new Set([
  ...WAVE7_UNIT1_ITEMS, ...WAVE7_UNIT2_ITEMS, ...WAVE7_UNIT3_ITEMS, ...WAVE7_UNIT4_ITEMS, ...WAVE7_UNIT5_ITEMS,
]);
for (const raw of allDeepeningItems) {
  if (typeof raw.mathCheck === 'function') {
    try {
      raw.mathCheck();
      verifiedMathRoutineCount += 1;
      if (wave7Set.has(raw)) wave7MathRoutineCount += 1;
    } catch (err) {
      findings.push({ code: 'math-verification', topicId: raw.topicId, message: err.message });
    }
  }
}
if (verifiedMathRoutineCount < 95 || wave7MathRoutineCount < 25) {
  findings.push({ code: 'math-routine-count', verifiedMathRoutineCount, wave7MathRoutineCount });
}
const topics = new Set((pack.domains || []).flatMap((domain) => {
  const unit = (pack.blueprint && pack.blueprint.officialFrameworkTopicIds || []).filter((id) => String(id).startsWith(String(domain.id).slice(0, 1)));
  return unit;
}));
const itemIds = new Set();
const seenPrompts = new Map();
const answerCounts = [0, 0, 0, 0];
for (const item of pack.items || []) {
  if (itemIds.has(item.id)) findings.push({ code: 'duplicate-item-id', itemId: item.id });
  itemIds.add(item.id);
  const normalizedPrompt = String(item.prompt || '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (seenPrompts.has(normalizedPrompt)) {
    findings.push({ code: 'duplicate-prompt', itemId: item.id, duplicateOf: seenPrompts.get(normalizedPrompt) });
  } else {
    seenPrompts.set(normalizedPrompt, item.id);
  }
  {
    const textFields = [
      item.prompt,
      ...(Array.isArray(item.choices) ? item.choices : []),
      item.rationale,
      ...(Array.isArray(item.choiceRationales) ? item.choiceRationales : []),
    ];
    const hasMojibake = textFields.some((value) => /\s\?\s|\d\?\d|[a-zA-Z]\?[a-zA-Z]|\uFFFD/.test(String(value || '')));
    if (hasMojibake) findings.push({ code: 'mojibake-question-mark', itemId: item.id });
  }
  if (!Array.isArray(item.choices) || item.choices.length !== 4) findings.push({ code: 'choice-count', itemId: item.id });
  if (item.answerIndex < 0 || item.answerIndex > 3) findings.push({ code: 'answer-index', itemId: item.id });
  else answerCounts[item.answerIndex] += 1;
  // Option-level feedback must be specific to each distractor: three distinct
  // notes, none a generic placeholder, none a copy of the key's rationale.
  {
    const notes = Array.isArray(item.choiceRationales) ? item.choiceRationales.filter((_, index) => index !== item.answerIndex).map((value) => String(value || '').replace(/\s+/g, ' ').trim()) : [];
    const keyNote = String(item.rationale || '').replace(/\s+/g, ' ').trim();
    const specific = notes.length === 3 && new Set(notes).size === 3 && notes.every((note) => note.length >= 30 && note !== keyNote && !/does not match the statistical definition, calculation, or scope/i.test(note));
    if (!specific) findings.push({ code: 'feedback-specificity', itemId: item.id });
  }
  // A key that runs much longer than every distractor is a length cue: the
  // elaborated option can be picked without reading the statistics. The key may
  // still be the longest, but not by a quarter of its length.
  {
    const choiceLengths = (Array.isArray(item.choices) ? item.choices : []).map((choice) => String(choice || '').length);
    const keyLength = choiceLengths[item.answerIndex] || 0;
    const longestDistractor = choiceLengths.filter((_, index) => index !== item.answerIndex).reduce((max, value) => Math.max(max, value), 0);
    if (!(longestDistractor > 0 && keyLength < longestDistractor * 1.25)) findings.push({ code: 'choice-length-parity', itemId: item.id });
  }
}

const unitCounts = Object.fromEntries((pack.domains || []).map((domain) => [domain.id, (pack.items || []).filter((item) => item.domainId === domain.id).length]));
const representedTopicIds = new Set((pack.items || []).flatMap((item) => item.topicIds || []));
const declaredTopicIds = new Set(pack.blueprint && pack.blueprint.officialFrameworkTopicIds || []);
const topicCounts = Object.fromEntries((pack.items || []).flatMap((item) => item.topicIds || []).map((topicId) => [topicId, ((pack.items || []).filter((candidate) => (candidate.topicIds || []).includes(topicId))).length]));
for (const topicId of declaredTopicIds) if (!representedTopicIds.has(topicId)) findings.push({ code: 'missing-topic', topicId });
for (const [unitId, count] of Object.entries(unitCounts)) if (count !== expectedUnitCounts[unitId]) findings.push({ code: 'unit-balance', unitId, actual: count, expected: expectedUnitCounts[unitId] });
for (const topicId of declaredTopicIds) if ((topicCounts[topicId] || 0) < 5) findings.push({ code: 'topic-depth', topicId, actual: topicCounts[topicId] || 0, expectedMinimum: 5 });
if (answerCounts.some((count) => count !== 115)) findings.push({ code: 'answer-balance', actual: answerCounts, expected: [115, 115, 115, 115] });
if (pack.id !== 'ap-statistics-foundation-pilot') findings.push({ code: 'pack-identity' });
if ((pack.items || []).length !== 460) findings.push({ code: 'item-count', actual: (pack.items || []).length });
if ((pack.sections || []).length !== 92) findings.push({ code: 'bank-count', actual: (pack.sections || []).length, expected: 92 });
// Near-duplicate prompt check for all deepened items (241..460) against all 460 items (Jaccard >= 0.80)
{
  const tokenSets = (pack.items || []).map((it) => ({ id: it.id, toks: tokenize(it.prompt) }));
  for (let i = 0; i < tokenSets.length; i += 1) {
    for (let j = i + 1; j < tokenSets.length; j += 1) {
      if (i < 240 && j < 240) continue;
      const sim = jaccard(tokenSets[i].toks, tokenSets[j].toks);
      if (sim >= 0.80) {
        findings.push({ code: 'near-duplicate-prompt', a: tokenSets[i].id, b: tokenSets[j].id, similarity: Number(sim.toFixed(3)) });
      }
    }
  }
}
if ((pack.domains || []).length !== 5) findings.push({ code: 'unit-count', actual: (pack.domains || []).length });
if ((library.chapters || []).length !== 5) findings.push({ code: 'chapter-count', actual: (library.chapters || []).length });
if ((library.summary && library.summary.sections) !== 15) findings.push({ code: 'section-count', actual: library.summary && library.summary.sections });
if ((library.flashcards || []).length !== 30) findings.push({ code: 'flashcard-count', actual: (library.flashcards || []).length, expected: 30 });
if ((library.summary && library.summary.knowledgeChecks) !== 30) findings.push({ code: 'knowledge-check-count', actual: library.summary && library.summary.knowledgeChecks, expected: 30 });
if ((library.memoryAids || []).length !== 10) findings.push({ code: 'memory-aid-count', actual: (library.memoryAids || []).length, expected: 10 });
if ((library.constructedResponseWorkshops || []).length !== 9) findings.push({ code: 'workshop-count', actual: (library.constructedResponseWorkshops || []).length, expected: 9 });
if ((library.constructedResponseWorkshops || []).some((workshop) => workshop.unscored !== true)) findings.push({ code: 'workshop-score-boundary' });
const diagrams = library.diagrams || [];
const diagramPlacements = library.diagramPlacements || [];
const practiceRoutes = (library.chapters || []).flatMap((chapter) => (chapter.sections || []).map((section) => section.practiceRoute).filter(Boolean));
const studyRoutes = library.studyRoutes || [];
const quickReference = library.quickReference || [];
const packItemIds = new Set((pack.items || []).map((item) => item.id));
if (diagrams.length !== 5) findings.push({ code: 'diagram-count', actual: diagrams.length, expected: 5 });
if (diagramPlacements.length !== 5) findings.push({ code: 'diagram-placement-count', actual: diagramPlacements.length, expected: 5 });
if (practiceRoutes.length !== 15) findings.push({ code: 'practice-route-count', actual: practiceRoutes.length, expected: 15 });
if (studyRoutes.length !== 4) findings.push({ code: 'study-route-count', actual: studyRoutes.length, expected: 4 });
if (quickReference.length !== 5) findings.push({ code: 'quick-reference-count', actual: quickReference.length, expected: 5 });
const routedItemIds = practiceRoutes.flatMap((route) => route.itemIds || []);
if (routedItemIds.length !== pack.items.length || new Set(routedItemIds).size !== pack.items.length || routedItemIds.some((itemId) => !packItemIds.has(itemId))) findings.push({ code: 'practice-route-item-coverage', actual: { routed: routedItemIds.length, unique: new Set(routedItemIds).size, pack: pack.items.length } });
for (const route of practiceRoutes) {
  if (!route.foundationItemIds?.length || !route.depthItemIds?.length || !route.transferItemIds?.length) findings.push({ code: 'practice-route-depth', actual: route });
  if (!route.topicItemIds || Object.keys(route.topicItemIds).length === 0) findings.push({ code: 'practice-route-topic-map', actual: route });
}
for (const route of studyRoutes) {
  if (!route.itemIds?.length || route.itemIds.some((itemId) => !packItemIds.has(itemId)) || route.releaseEligible !== false) findings.push({ code: 'study-route-boundary', routeId: route.id });
}
for (const reference of quickReference) {
  if (!reference.originalStudyAid || reference.officialExamReference || reference.releaseEligible !== false) findings.push({ code: 'quick-reference-boundary', referenceId: reference.id });
  if (!reference.purpose || !Array.isArray(reference.checklist) || reference.checklist.length < 2 || !Array.isArray(reference.formulas) || reference.formulas.length < 2 || !Array.isArray(reference.decisionRules) || reference.decisionRules.length < 2 || !Array.isArray(reference.cautions) || reference.cautions.length < 2) findings.push({ code: 'quick-reference-structure', referenceId: reference.id });
}
for (const diagram of diagrams) {
  if (!diagram.unscored || diagram.officialItem || diagram.releaseEligible) findings.push({ code: 'diagram-score-boundary', diagramId: diagram.id });
  if (!diagram.accessibility || !Array.isArray(diagram.accessibility.textEquivalent) || diagram.accessibility.textEquivalent.length < 3) findings.push({ code: 'diagram-text-equivalent', diagramId: diagram.id });
  if (!diagram.accessibility || diagram.accessibility.fallbackMode !== 'ordered-text-equivalent') findings.push({ code: 'diagram-fallback-mode', diagramId: diagram.id });
  if (!diagram.spec || !Array.isArray(diagram.spec.nodes) || diagram.spec.nodes.length < 3 || !Array.isArray(diagram.spec.edges) || diagram.spec.edges.length !== diagram.spec.nodes.length - 1) findings.push({ code: 'diagram-flow-shape', diagramId: diagram.id });
}
const diagramIds = new Set(diagrams.map((diagram) => diagram.id));
const sectionIds = new Set((library.chapters || []).flatMap((chapter) => (chapter.sections || []).map((section) => section.id)));
for (const placement of diagramPlacements) {
  if (!diagramIds.has(placement.diagramId)) findings.push({ code: 'diagram-placement-target', placementId: placement.id });
  if (!sectionIds.has(placement.sectionId)) findings.push({ code: 'diagram-placement-section', placementId: placement.id });
  if (placement.fallbackMode !== 'diagram-text-equivalent' || placement.requiredForComprehension !== false) findings.push({ code: 'diagram-placement-boundary', placementId: placement.id });
}
if (pack.releaseEligible !== false || library.releaseEligible !== false) findings.push({ code: 'release-boundary' });

const report = {
  blueprintCoverage: buildApBlueprintCoverage({ pack, library }),
  schemaVersion: 1,
  qaVersion: 'ap-statistics-foundation-qa-v4',
  reportId: 'ap-statistics-foundation-qa',
  generatedAt: '2026-08-20T00:00:00.000Z',
  packId: pack.id,
  version: pack.version,
  automatedAssessment: findings.length ? 'fail' : 'pass',
  structuralFindings: findings,
  advisories: [
    'Automated QA does not establish AP Statistics content validity, fairness, accessibility conformance, rights clearance, production readiness, score meaning, or psychometric quality.',
    'Independent AP Statistics subject-expert, rights, accessibility, field-testing, and psychometric review remain release-blocking.',
  ],
  metrics: {
    itemCount: pack.items.length,
    unitCount: pack.domains.length,
    unitCounts,
    declaredTopicCount: declaredTopicIds.size,
    representedTopicCount: representedTopicIds.size,
    minimumItemsPerTopic: Math.min(...Array.from(declaredTopicIds, (topicId) => topicCounts[topicId] || 0)),
    answerPositionCounts: answerCounts,
    verifiedMathRoutineCount,
    wave7MathRoutineCount,
    chapterCount: library.chapters.length,
    sectionCount: library.summary.sections,
    knowledgeCheckCount: library.summary.knowledgeChecks,
    flashcardCount: library.summary.flashcards,
    memoryAidCount: library.summary.memoryAids,
    practiceRouteCount: practiceRoutes.length,
    studyRouteCount: studyRoutes.length,
    quickReferenceCount: quickReference.length,
    practiceRoutedItemCount: routedItemIds.length,
    studyRouteReferenceCount: studyRoutes.reduce((sum, route) => sum + route.itemIds.length, 0),
    diagramCount: diagrams.length,
    diagramPlacementCount: diagramPlacements.length,
    constructedResponseWorkshopCount: library.constructedResponseWorkshops.length,
  },
  coverage: {
    allDeclaredTopicsRepresented: findings.every((finding) => finding.code !== 'missing-topic'),
    allUnitsRepresented: Object.values(unitCounts).every((count) => count > 0),
    nativeLearningRoutes: pack.items.filter((item) => item.learningSectionId && item.chapterIds && item.chapterIds.length).length,
  },
  inputs: {
    packSha256: sha256(packPath),
    learningLibrarySha256: sha256(libraryPath),
    officialBlueprintUrl: pack.officialBlueprintUrl,
    reviewedAt: '2026-08-20',
  },
  deploymentParity: { sourceAndDeployCopiesCheckedByManifestBuilder: true, status: 'pending-manifest-build' },
  rightsBoundary: { officialItemsUsed: false, officialStimuliUsed: false, officialRubricsUsed: false, status: 'pending-independent-rights-review' },
  reviewBoundary: { subjectExpert: 'pending', accessibility: 'pending', production: 'pending', psychometric: 'not-started', releaseEligible: false },
};

if (findings.length) fail(findings.length + ' structural findings detected.');
writeGeneratedFile(qaPath, JSON.stringify(report, null, 2) + '\n');
console.log('AP Statistics foundation QA pass: ' + pack.items.length + ' items, ' + representedTopicIds.size + '/' + declaredTopicIds.size + ' topics, ' + library.chapters.length + ' chapters.');
