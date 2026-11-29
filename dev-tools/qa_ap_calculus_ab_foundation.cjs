'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const { buildApBlueprintCoverage } = require('./ap_blueprint_coverage_core.cjs');
const { round3U1U4, round4U1U4 } = require('./ap_calculus_ab_deepening_u1_u4.cjs');
const { round3U5U8, round4U5U8 } = require('./ap_calculus_ab_deepening_u5_u8.cjs');
const { verifyRound5Math } = require('./ap_calculus_ab_deepening_round5.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_calculus_ab_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_calculus_ab_foundation_pilot_learning_library.json');
const qaPath = path.join(root, 'test_prep', 'ap_calculus_ab_foundation_pilot_qa.json');
const deployPackPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_calculus_ab_foundation_pilot.json');
const deployLibraryPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_calculus_ab_foundation_pilot_learning_library.json');
const PRE_MIRROR = process.argv.includes('--pre-mirror');
const CROSS_PACK_PEERS = [
  ['AP Calculus BC', path.join(root, 'test_prep', 'ap_calculus_bc_foundation_pilot.json')],
  ['AP Precalculus', path.join(root, 'test_prep', 'ap_precalculus_foundation_pilot.json')],
];
const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
const library = JSON.parse(fs.readFileSync(libraryPath, 'utf8'));
const findings = [];

function check(condition, code, message, details) {
  if (!condition) findings.push({ code, message, ...(details || {}) });
}

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function countBy(values, selector) {
  const result = {};
  for (const value of values) {
    const key = selector(value);
    result[key] = (result[key] || 0) + 1;
  }
  return result;
}

const expectedUnitCounts = {
  'limits-and-continuity': 50,
  'differentiation-definition-and-fundamental-properties': 50,
  'differentiation-composite-implicit-inverse-functions': 50,
  'contextual-applications-of-differentiation': 50,
  'analytical-applications-of-differentiation': 50,
  'integration-and-accumulation-of-change': 50,
  'differential-equations': 50,
  'applications-of-integration': 50,
};
const expectedPractices = new Set(['MP1', 'MP2', 'MP3', 'MP4']);
const expectedRepresentations = new Set(['analytical', 'tabular', 'verbal', 'graphical-text']);
const expectedCalculatorModes = new Set(['calculator-not-required', 'calculator-permitted-practice']);
const items = Array.isArray(pack.items) ? pack.items : [];
const itemIds = new Set();
const answerCounts = [0, 0, 0, 0];
const unitCounts = countBy(items, (item) => item.domainId);
const practiceCounts = countBy(items, (item) => item.practiceId);
const representationCounts = countBy(items, (item) => item.representation);
const calculatorCounts = countBy(items, (item) => item.calculatorUse);
const topicCounts = countBy(items.flatMap((item) => item.topicIds || []), (topicId) => topicId);
const selectedTopicIds = new Set(pack.blueprint?.selectedFrameworkTopicIds || []);

check(pack.id === 'ap-calculus-ab-foundation-pilot' && pack.version === '0.2.0-internal-preview', 'pack-identity', 'Pack identity or version is invalid.');
check(pack.schemaVersion === 1 && pack.itemSchemaVersion === 2, 'pack-schema', 'Pack schema versions are invalid.');
check(pack.status === 'preview' && pack.visibility === 'internal' && pack.released === false && pack.releaseEligible === false, 'release-boundary', 'Pack must remain an unreleased internal preview.');
check(items.length === 400, 'item-count', 'The expanded foundation must contain 400 items.', { actual: items.length, expected: 400 });
check((pack.domains || []).length === 8, 'unit-count', 'The pack must declare eight units.');
check((pack.sections || []).length === 80 && (pack.sections || []).every((section) => section.itemIds?.length === 5), 'bank-inventory', 'The pack must contain eighty five-item internal banks.');
check(selectedTopicIds.size === 66 && pack.blueprint?.foundationTopicRouteCount === 40, 'topic-blueprint', 'The selected framework-topic and foundation-route inventory is invalid.', { selectedTopics: selectedTopicIds.size, routes: pack.blueprint?.foundationTopicRouteCount });

for (const [unitId, expected] of Object.entries(expectedUnitCounts)) {
  check(unitCounts[unitId] === expected, 'unit-balance', 'Each unit must contain fifty items.', { unitId, actual: unitCounts[unitId] || 0, expected });
}

const seenPrompts = new Map();
for (const item of items) {
  check(!itemIds.has(item.id), 'duplicate-item-id', 'Item IDs must be unique.', { itemId: item.id });
  itemIds.add(item.id);
  const normPrompt = String(item.prompt || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  check(!seenPrompts.has(normPrompt), 'duplicate-prompt', 'Item prompts must be unique after normalization.', { itemId: item.id, duplicateOf: seenPrompts.get(normPrompt) });
  seenPrompts.set(normPrompt, item.id);
  const textFields = [item.prompt, item.rationale, ...(item.choices || []), ...(item.choiceRationales || [])];
  check(textFields.every((t) => !/\uFFFD/.test(String(t || '')) && !/[A-Za-z0-9]\?[A-Za-z0-9]/.test(String(t || ''))), 'mojibake-clean', 'Item text must not contain mojibake.', { itemId: item.id });
  check(item.type === 'single-choice' && item.taskForm === 'multiple-choice', 'item-type', 'Items must use the supported single-choice task form.', { itemId: item.id });
  check(Array.isArray(item.choices) && item.choices.length === 4 && new Set(item.choices).size === 4, 'choice-shape', 'Each item must have four unique choices.', { itemId: item.id });
  check(Number.isInteger(item.answerIndex) && item.answerIndex >= 0 && item.answerIndex <= 3, 'answer-index', 'Answer index must be between zero and three.', { itemId: item.id });
  if (Number.isInteger(item.answerIndex) && item.answerIndex >= 0 && item.answerIndex <= 3) answerCounts[item.answerIndex] += 1;
  check(String(item.prompt || '').length >= 24 && String(item.rationale || '').length >= 30, 'editorial-depth', 'Prompt or rationale is too short for the foundation standard.', { itemId: item.id });
  check(Array.isArray(item.choiceRationales) && item.choiceRationales.length === 4 && item.choiceRationales.every((value) => String(value).length >= 40), 'choice-feedback', 'Every choice needs substantive feedback.', { itemId: item.id });
  // Option-level feedback must be specific to each distractor: three distinct
  // notes, none a generic topic-move placeholder, none a copy of the key rationale.
  {
    const notes = Array.isArray(item.choiceRationales)
      ? item.choiceRationales.filter((_, index) => index !== item.answerIndex).map((value) => String(value || '').replace(/\s+/g, ' ').trim())
      : [];
    const keyNote = String(item.rationale || '').replace(/\s+/g, ' ').trim();
    const specific = notes.length === 3
      && new Set(notes).size === 3
      && notes.every((note) => note.length >= 40 && note !== keyNote && !/Recheck this topic move:/i.test(note));
    check(specific, 'feedback-specificity', 'Every distractor needs its own non-generic error explanation.', { itemId: item.id });
  }
  // A key that runs much longer than every distractor is a length cue: a
  // test-wise learner can pick the elaborated option without reading it. The
  // key may still be the longest, but not by a quarter of its length.
  {
    const choiceLengths = (Array.isArray(item.choices) ? item.choices : []).map((choice) => String(choice || '').length);
    const keyLength = choiceLengths[item.answerIndex] || 0;
    const longestDistractor = choiceLengths.filter((_, index) => index !== item.answerIndex).reduce((max, value) => Math.max(max, value), 0);
    check(longestDistractor > 0 && keyLength < longestDistractor * 1.25, 'choice-length-parity', 'Each item must keep its distractors within a quarter of the key length.', { itemId: item.id });
  }
  check(expectedPractices.has(item.practiceId), 'practice-id', 'Item practice ID is invalid.', { itemId: item.id, practiceId: item.practiceId });
  check(expectedRepresentations.has(item.representation), 'representation', 'Item representation is invalid.', { itemId: item.id, representation: item.representation });
  check(expectedCalculatorModes.has(item.calculatorUse), 'calculator-mode', 'Item calculator route is invalid.', { itemId: item.id, calculatorUse: item.calculatorUse });
  check(Array.isArray(item.topicIds) && item.topicIds.length > 0 && item.topicIds.every((topicId) => selectedTopicIds.has(topicId)), 'topic-link', 'Item topic links must resolve to selected public framework IDs.', { itemId: item.id });
  check(Boolean(item.learningObjectiveId && item.learningSectionId && item.chapterIds?.length === 1), 'learning-route-link', 'Item learning-route metadata is incomplete.', { itemId: item.id });
  check(item.officialItem === false && item.releaseEligible === false && item.psychometricStatus === 'not-calibrated', 'item-release-boundary', 'Item must remain original, uncalibrated, and unreleased.', { itemId: item.id });
  check(item.provenance?.officialContentReproduced === false && item.provenance?.sourceQuestionReproduced === false && item.rights?.secureCollegeBoardContentUsed === false, 'item-rights-boundary', 'Item provenance or rights metadata is invalid.', { itemId: item.id });
  check(item.accessibility?.essentialVisual === false && item.accessibility?.textEquivalentProvided === true && item.accessibility?.mathNotationPlainTextCompatible === true && item.accessibility?.linearReadingOrder === true, 'item-accessibility', 'Item accessibility metadata is incomplete.', { itemId: item.id });
}

check(answerCounts.every((count) => count === 100), 'answer-balance', 'Correct-answer positions must be balanced.', { actual: answerCounts, expected: [100, 100, 100, 100] });
check(calculatorCounts['calculator-not-required'] === 280 && calculatorCounts['calculator-permitted-practice'] === 120, 'calculator-balance', 'Calculator routing must contain 280 no-calculator and 120 calculator-permitted items.', { actual: calculatorCounts });
for (const practiceId of expectedPractices) check((practiceCounts[practiceId] || 0) > 0, 'practice-coverage', 'Every declared practice must be represented.', { practiceId });
for (const representation of expectedRepresentations) check((representationCounts[representation] || 0) > 0, 'representation-coverage', 'Every declared representation must be represented.', { representation });
for (const topicId of selectedTopicIds) check((topicCounts[topicId] || 0) >= 10, 'topic-depth', 'Every selected framework topic ID must have at least ten routed items.', { topicId, actual: topicCounts[topicId] || 0 });

// Programmatic Node math verification across deepening routines (Rounds 3-4 + Round 5)
const round34Checks = [...round3U1U4, ...round3U5U8, ...round4U1U4, ...round4U5U8].filter((s) => typeof s.verify === 'function').map((s) => ({ prompt: s.prompt, ok: s.verify() === true }));
const round5Checks = verifyRound5Math();
const allMathChecks = [...round34Checks, ...round5Checks];
const failedMathChecks = allMathChecks.filter((c) => !c.ok);
check(round5Checks.length >= 25 && failedMathChecks.length === 0, 'math-verification', 'All programmatic AB calculus math verification routines must pass (>= 25 new Round 5 routines).', { round5Count: round5Checks.length, totalVerifiedCount: allMathChecks.length, failedCount: failedMathChecks.length });

// Cross-pack zero-overlap originality check vs AP Calculus BC & AP Precalculus
const normPromptText = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const promptTokenSet = (v) => new Set((normPromptText(v).match(/[a-z0-9]+/g) || []).filter((t) => t.length > 2));
const promptJaccard = (a, b) => { const x = promptTokenSet(a); const y = promptTokenSet(b); let hit = 0; for (const tok of x) if (y.has(tok)) hit += 1; const u = x.size + y.size - hit; return u ? hit / u : 0; };
const crossPackOverlaps = [];
const crossPackPeerSummary = [];
for (const [peerLabel, peerPath] of CROSS_PACK_PEERS) {
  if (!fs.existsSync(peerPath)) { crossPackPeerSummary.push({ peer: peerLabel, status: 'missing', items: 0, maxSimilarity: null }); continue; }
  const peerItems = JSON.parse(fs.readFileSync(peerPath, 'utf8')).items || [];
  const peerNorms = new Map(peerItems.map((it) => [normPromptText(it.prompt), it.id]));
  let maxSim = 0;
  for (const it of items) {
    const np = normPromptText(it.prompt);
    if (peerNorms.has(np)) crossPackOverlaps.push({ peer: peerLabel, left: it.id, right: peerNorms.get(np), similarity: 1 });
    for (const peer of peerItems) {
      const sim = promptJaccard(it.prompt, peer.prompt);
      if (sim > maxSim) maxSim = sim;
      if (sim >= 0.80) crossPackOverlaps.push({ peer: peerLabel, left: it.id, right: peer.id, similarity: Number(sim.toFixed(3)) });
    }
  }
  crossPackPeerSummary.push({ peer: peerLabel, status: 'checked', items: peerItems.length, maxSimilarity: Number(maxSim.toFixed(3)) });
}
check(crossPackOverlaps.length === 0 && crossPackPeerSummary.every((p) => p.status === 'checked'), 'cross-pack-originality', 'Zero overlaps (>= 0.80 or exact) allowed with AP Calculus BC and AP Precalculus.', { overlapCount: crossPackOverlaps.length, sample: crossPackOverlaps.slice(0, 5) });

const chapters = library.chapters || [];
const sections = chapters.flatMap((chapter) => chapter.sections || []);
const practiceRoutes = sections.map((section) => section.practiceRoute).filter(Boolean);
const routedItemIds = practiceRoutes.flatMap((route) => route.itemIds || []);
const chapterIds = new Set(chapters.map((chapter) => chapter.id));
const sectionIds = new Set(sections.map((section) => section.id));
const learningObjectiveIds = new Set(library.blueprint?.learningObjectiveCatalog?.map((objective) => objective.id) || []);
const localTopicRouteIds = new Set(library.blueprint?.learningObjectiveCatalog?.map((objective) => objective.topicRouteId) || []);
const diagnosticRoutes = library.topicDiagnosticRoutes || [];
const diagnosticSets = diagnosticRoutes.flatMap((route) => route.diagnosticSets || []);
const remediationPlaybooks = library.topicRemediationPlaybooks || [];
const diagnosticRouteIds = new Set(diagnosticRoutes.map((route) => route.id));
const remediationPlaybookIds = new Set(remediationPlaybooks.map((playbook) => playbook.id));
const remediationById = new Map(remediationPlaybooks.map((playbook) => [playbook.id, playbook]));

check(library.packId === pack.id && library.version === pack.version && library.status === 'preview' && library.releaseEligible === false, 'library-identity', 'Learning-library identity or release boundary is invalid.');
check(library.sourceCatalog?.length === 4 && library.sourceCatalog.every((source) => /^https:\/\//.test(source.url || '')), 'source-catalog', 'Learning library must declare four public HTTPS sources.');
check(chapters.length === 8 && sections.length === 24 && chapters.every((chapter) => chapter.sections?.length === 3), 'chapter-inventory', 'Library must contain eight chapters and twenty-four sections.');
check(library.summary?.knowledgeChecks === 24 && library.flashcards?.length === 40 && library.memoryAids?.length === 16, 'retrieval-inventory', 'Knowledge-check, flashcard, or memory-aid inventory is invalid.');
check(practiceRoutes.length === 24 && library.studyRoutes?.length === 4 && library.quickReference?.length === 8, 'route-inventory', 'Practice, study, or quick-reference inventory is invalid.');
check(library.diagrams?.length === 8 && library.diagramPlacements?.length === 8, 'diagram-inventory', 'Optional reasoning-flow inventory is invalid.');
check(library.constructedResponseWorkshops?.length === 8, 'workshop-inventory', 'Eight response-planning workshops are required.');
check(library.summary?.topicRoutes === 40 && learningObjectiveIds.size === 40, 'objective-inventory', 'Forty topic routes and learning objectives are required.');
check(routedItemIds.length === 400 && new Set(routedItemIds).size === 400 && routedItemIds.every((itemId) => itemIds.has(itemId)), 'practice-route-coverage', 'Section routes must cover every item exactly once.', { routed: routedItemIds.length, unique: new Set(routedItemIds).size });
check(diagnosticRoutes.length === 40 && diagnosticRouteIds.size === 40 && diagnosticSets.length === 120, 'diagnostic-inventory', 'The library must contain forty unique diagnostic routes and one hundred twenty diagnostic sets.', { routes: diagnosticRoutes.length, sets: diagnosticSets.length });
check(remediationPlaybooks.length === 40 && remediationPlaybookIds.size === 40, 'remediation-inventory', 'The library must contain forty unique remediation playbooks.', { playbooks: remediationPlaybooks.length });
check(library.summary?.diagnosticRoutes === 40 && library.summary?.diagnosticSets === 120 && library.summary?.remediationPlaybooks === 40, 'diagnostic-summary', 'Diagnostic and remediation summary counts are invalid.');
check(pack.diagnosticRouteCount === 40 && pack.diagnosticSetCount === 120 && pack.remediationPlaybookCount === 40, 'diagnostic-pack-counts', 'Pack diagnostic and remediation counts are invalid.');

for (const section of sections) {
  check(section.blocks?.length >= 5 && section.workedExample?.steps?.length >= 2 && section.misconceptionGuidance?.length >= 1, 'section-depth', 'Section lesson content is incomplete.', { sectionId: section.id });
  check(section.knowledgeCheck?.itemIds?.length >= 2 && section.knowledgeCheck?.unscored === true && section.knowledgeCheck?.releaseEligible === false, 'knowledge-check-boundary', 'Section knowledge check is incomplete or incorrectly scored.', { sectionId: section.id });
  check(section.practiceRoute?.itemIds?.length >= 2 && section.practiceRoute?.releaseEligible === false, 'practice-route-boundary', 'Section practice route is incomplete.', { sectionId: section.id });
}

for (const item of items) {
  check(chapterIds.has(item.chapterIds?.[0]) && sectionIds.has(item.learningSectionId) && learningObjectiveIds.has(item.learningObjectiveId), 'item-route-resolution', 'Item references an unknown chapter, section, or objective.', { itemId: item.id });
}

for (const topicRouteId of localTopicRouteIds) {
  const routeItems = items.filter((item) => item.topicRouteId === topicRouteId);
  check(routeItems.length === 10, 'ten-item-topic-route', 'Each local topic route must contain ten items.', { topicRouteId, actual: routeItems.length });
  check(routeItems.map((item) => item.difficulty).join('|') === 'foundational|moderate|moderate|advanced-foundation|foundational|moderate|moderate|advanced-foundation|foundational|moderate', 'topic-difficulty-progression', 'Topic routes must progress from foundation through depth to transfer.', { topicRouteId, actual: routeItems.map((item) => item.difficulty) });
  check(routeItems.map((item) => item.cognitiveDemand).join('|') === 'low|moderate|moderate|high|low|moderate|moderate|high|low|moderate', 'topic-demand-progression', 'Topic routes must declare the intended cognitive-demand progression.', { topicRouteId, actual: routeItems.map((item) => item.cognitiveDemand) });
}

for (const route of diagnosticRoutes) {
  const routeItemIds = route.itemIds || [];
  const sets = route.diagnosticSets || [];
  const flattenedSetItems = sets.flatMap((set) => set.itemIds || []);
  check(routeItemIds.length === 10 && new Set(routeItemIds).size === 10 && routeItemIds.every((itemId) => itemIds.has(itemId)), 'diagnostic-route-items', 'A diagnostic route must contain ten unique known items.', { routeId: route.id });
  check(sets.length === 3 && sets.map((set) => set.stage).join('|') === 'foundation|depth|transfer' && sets.map((set) => set.itemIds?.length).join('|') === '3|5|2', 'diagnostic-stage-shape', 'Diagnostic routes must use ordered three-five-two foundation, depth, and transfer sets.', { routeId: route.id });
  check(flattenedSetItems.join('|') === routeItemIds.join('|'), 'diagnostic-set-coverage', 'Diagnostic sets must cover the route items exactly once and in order.', { routeId: route.id });
  check(sets.every((set) => set.unscored === true && set.automatedScoring === false && set.officialScore === false && set.readinessInference === false && set.releaseEligible === false), 'diagnostic-set-boundary', 'Diagnostic sets must remain unscored, non-inferential, and unreleased.', { routeId: route.id });
  check(route.unscored === true && route.automatedScoring === false && route.officialScore === false && route.readinessInference === false && route.psychometricInference === false && route.releaseEligible === false, 'diagnostic-route-boundary', 'Diagnostic route boundaries are invalid.', { routeId: route.id });
  const playbook = remediationById.get(route.remediationPlaybookId);
  check(Boolean(playbook) && playbook?.diagnosticRouteId === route.id, 'diagnostic-remediation-link', 'Diagnostic route must resolve to its remediation playbook.', { routeId: route.id, remediationPlaybookId: route.remediationPlaybookId });
}

for (const playbook of remediationPlaybooks) {
  check(diagnosticRouteIds.has(playbook.diagnosticRouteId), 'remediation-diagnostic-link', 'Remediation playbook references an unknown diagnostic route.', { playbookId: playbook.id });
  check(playbook.steps?.length === 5 && playbook.steps.map((step) => step.phase).join('|') === 'recognize|repair|contrast|practice|retry-transfer-reflect', 'remediation-depth', 'Remediation playbook must contain the five required phases.', { playbookId: playbook.id });
  check(['foundation', 'depth', 'transfer'].every((stage) => Array.isArray(playbook.retryByStage?.[stage]) && playbook.retryByStage[stage].length >= 1), 'remediation-retry-routing', 'Remediation playbook must provide retry items for every diagnostic stage.', { playbookId: playbook.id });
  check(playbook.unscored === true && playbook.automatedScoring === false && playbook.officialScore === false && playbook.readinessInference === false && playbook.releaseEligible === false, 'remediation-boundary', 'Remediation playbook must remain unscored, non-inferential, and unreleased.', { playbookId: playbook.id });
}

for (const route of library.studyRoutes || []) {
  check(route.itemIds?.length >= 20 && route.itemIds.every((itemId) => itemIds.has(itemId)) && route.unscored === true && route.releaseEligible === false, 'study-route-boundary', 'Study route is incomplete or references unknown items.', { routeId: route.id });
}

for (const reference of library.quickReference || []) {
  check(reference.formulas?.length >= 3 && reference.decisionRules?.length === 5 && reference.cautions?.length >= 3 && reference.checklist?.length >= 3, 'quick-reference-depth', 'Quick reference is incomplete.', { referenceId: reference.id });
  check(reference.originalStudyAid === true && reference.officialExamReference === false && reference.releaseEligible === false, 'quick-reference-boundary', 'Quick reference must remain original and unofficial.', { referenceId: reference.id });
}

const diagramIds = new Set((library.diagrams || []).map((diagram) => diagram.id));
for (const diagram of library.diagrams || []) {
  check(diagram.spec?.nodes?.length === 4 && diagram.spec?.edges?.length === 3 && diagram.accessibility?.textEquivalent?.length === 4 && diagram.accessibility?.fallbackMode === 'ordered-text-equivalent', 'diagram-shape', 'Reasoning flow or text equivalent is invalid.', { diagramId: diagram.id });
  check(diagram.unscored === true && diagram.officialItem === false && diagram.releaseEligible === false, 'diagram-boundary', 'Reasoning flow must remain unscored and unofficial.', { diagramId: diagram.id });
}
for (const placement of library.diagramPlacements || []) {
  check(diagramIds.has(placement.diagramId) && sectionIds.has(placement.sectionId) && placement.requiredForComprehension === false, 'diagram-placement', 'Diagram placement is invalid.', { placementId: placement.id });
}

for (const workshop of library.constructedResponseWorkshops || []) {
  check(workshop.parts?.length === 4 && workshop.responsePlanning?.length === 4 && workshop.selfCheck?.length === 5, 'workshop-depth', 'Workshop planning structure is incomplete.', { workshopId: workshop.id });
  check(workshop.unscored === true && workshop.automatedScoring === false && workshop.officialItem === false && workshop.officialRubricUsed === false && workshop.releaseEligible === false, 'workshop-boundary', 'Workshop must remain unscored, original, and unreleased.', { workshopId: workshop.id });
}

check(pack.blueprint?.targetExamYear === 2027 && pack.blueprint?.examModeReference === 'hybrid-digital' && /42 multiple-choice questions in 100 minutes/.test(pack.blueprint?.officialSectionOne || '') && /6 free-response questions in 90 minutes/.test(pack.blueprint?.officialSectionTwo || ''), 'exam-format-boundary', 'Current public May 2027 exam-format metadata is incomplete.');
check(pack.capabilities?.constructedResponseIncluded === false && pack.capabilities?.frqWorkshopsIncluded === true && pack.capabilities?.calculatorRoutingIncluded === true && pack.capabilities?.diagnosticRoutingIncluded === true && pack.capabilities?.remediationPlaybooksIncluded === true && pack.capabilities?.readinessInferenceIncluded === false, 'capabilities', 'Pack capability boundaries are invalid.');
check(pack.rightsPolicy?.secureCollegeBoardContentUsed === false && pack.releaseGates?.releaseEligible === false && library.rightsPolicy?.secureCollegeBoardContentUsed === false && library.releaseGates?.releaseEligible === false, 'rights-release-gates', 'Rights or release gates are invalid.');

const deploymentParity = (() => {
  const inspect = (assetName, srcPath, depPath) => {
    const srcSha = sha256(srcPath);
    if (!fs.existsSync(depPath)) return { asset: assetName, status: 'not-present-prebuild', blocking: false, sourceSha256: srcSha, deploySha256: null };
    const depSha = sha256(depPath);
    const ok = depSha === srcSha;
    if (!ok && PRE_MIRROR) return { asset: assetName, status: 'pending-mirror', blocking: false, sourceSha256: srcSha, deploySha256: depSha };
    if (!ok) check(false, 'deployment-parity', assetName + ' deployment mirror is not byte-identical to source.');
    return { asset: assetName, status: ok ? 'pass' : 'mismatch', blocking: !ok, sourceSha256: srcSha, deploySha256: depSha };
  };
  return [inspect('pack', packPath, deployPackPath), inspect('learning-library', libraryPath, deployLibraryPath)];
})();

const report = {
  blueprintCoverage: buildApBlueprintCoverage({ pack, library }),
  schemaVersion: 1,
  qaVersion: 'ap-calculus-ab-foundation-qa-v2',
  reportId: 'ap-calculus-ab-foundation-qa',
  generatedAt: '2026-08-30T00:00:00.000Z',
  packId: pack.id,
  version: pack.version,
  status: findings.length ? 'fail' : 'pass',
  automatedAssessment: findings.length ? 'fail' : 'pass',
  structuralFindings: findings,
  advisories: [
    'Automated QA does not establish AP Calculus AB content validity, fairness, accessibility conformance, rights clearance, production readiness, score meaning, or psychometric quality.',
    'Independent AP Calculus AB subject-expert, rights, accessibility, field-testing, and psychometric review remain release-blocking.',
    'The 400-item expanded foundation, its unscored diagnostic routes, and its remediation playbooks are not a complete AP exam form, official score, readiness measure, or psychometrically calibrated bank.',
  ],
  metrics: {
    itemCount: items.length,
    unitCount: pack.domains.length,
    unitCounts,
    selectedFrameworkTopicCount: selectedTopicIds.size,
    foundationTopicRouteCount: library.summary?.topicRoutes || 0,
    minimumItemsPerSelectedTopic: Math.min(...Array.from(selectedTopicIds, (topicId) => topicCounts[topicId] || 0)),
    practiceCounts,
    representationCounts,
    calculatorCounts,
    answerPositionCounts: answerCounts,
    chapterCount: chapters.length,
    sectionCount: sections.length,
    knowledgeCheckCount: library.summary?.knowledgeChecks || 0,
    flashcardCount: library.flashcards?.length || 0,
    memoryAidCount: library.memoryAids?.length || 0,
    practiceRouteCount: practiceRoutes.length,
    diagnosticRouteCount: diagnosticRoutes.length,
    diagnosticSetCount: diagnosticSets.length,
    remediationPlaybookCount: remediationPlaybooks.length,
    studyRouteCount: library.studyRoutes?.length || 0,
    quickReferenceCount: library.quickReference?.length || 0,
    diagramCount: library.diagrams?.length || 0,
    diagramPlacementCount: library.diagramPlacements?.length || 0,
    constructedResponseWorkshopCount: library.constructedResponseWorkshops?.length || 0,
    verifiedMathRoutineCount: allMathChecks.length,
    round5VerifiedMathRoutineCount: round5Checks.length,
    crossPackOverlapCount: crossPackOverlaps.length,
    crossPackPeers: crossPackPeerSummary,
  },
  coverage: {
    allSelectedTopicsRepresented: Array.from(selectedTopicIds).every((topicId) => (topicCounts[topicId] || 0) >= 10),
    allUnitsRepresented: Object.values(unitCounts).every((count) => count > 0),
    everyItemSectionRouted: routedItemIds.length === items.length && new Set(routedItemIds).size === items.length,
    everyTopicHasDiagnosticAndRemediation: diagnosticRoutes.length === 40 && remediationPlaybooks.length === 40,
  },
  inputs: {
    packSha256: sha256(packPath),
    learningLibrarySha256: sha256(libraryPath),
    officialBlueprintUrl: pack.officialBlueprintUrl,
    officialExamUrl: pack.officialExamUrl,
    reviewedAt: '2026-08-25',
  },
  deploymentParity,
  rightsBoundary: { officialItemsUsed: false, officialStimuliUsed: false, officialRubricsUsed: false, status: 'pending-independent-rights-review' },
  reviewBoundary: { subjectExpert: 'pending', accessibility: 'pending', production: 'pending', psychometric: 'not-started', releaseEligible: false },
};

writeGeneratedFile(qaPath, JSON.stringify(report, null, 2) + '\n');
if (findings.length) {
  throw new Error('[AP Calculus AB foundation QA] ' + findings.length + ' structural findings detected: ' + findings.slice(0, 5).map((finding) => finding.code).join(', '));
}
console.log('AP Calculus AB foundation QA pass: ' + items.length + ' items, ' + selectedTopicIds.size + ' selected framework topics, ' + chapters.length + ' chapters, ' + allMathChecks.length + ' verified math routines (' + round5Checks.length + ' new in Round 5), 0 cross-pack overlaps, 0 structural findings.');
