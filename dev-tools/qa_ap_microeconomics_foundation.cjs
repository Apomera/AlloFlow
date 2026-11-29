#!/usr/bin/env node
'use strict';

// Structural, blueprint, content-hygiene, quality-gate, and quantitative QA validator
// for the AP Microeconomics Independent Foundation Pilot pack and Learning Library.

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const { buildApBlueprintCoverage } = require('./ap_blueprint_coverage_core.cjs');
const { warningCodes, canonical } = require('./non_eppp_warning_checks.cjs');
const {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  ALLOWED_HOSTS,
  MICRO_UNITS,
  MICRO_PRACTICES,
  OFFICIAL_TOPIC_IDS,
  verifyMicroQuantitativeFormulas,
} = require('./ap_microeconomics_blueprint.cjs');

const root = path.resolve(__dirname, '..');
const preMirrorMode = process.argv.includes('--pre-mirror');
const packPath = path.join(root, 'test_prep', 'ap_microeconomics_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_microeconomics_foundation_pilot_learning_library.json');
const macroPackPath = path.join(root, 'test_prep', 'ap_macroeconomics_foundation_pilot.json');
const deployPackPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_microeconomics_foundation_pilot.json');
const deployLibraryPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_microeconomics_foundation_pilot_learning_library.json');
const reportPath = path.join(root, 'test_prep', 'ap_microeconomics_foundation_pilot_qa.json');

const expectedUnits = MICRO_UNITS.map((u) => u.id);
const expectedPractices = MICRO_PRACTICES.map((p) => p.id);

const signalDefinitions = [
  ['asset-identity', 'Pack/library identity, version, internal-preview state, and companion cross-links are consistent.'],
  ['blueprint-and-unit-coverage', 'All 6 AP Microeconomics CED units, 36 official topics, public weight ranges, 4 big ideas, and 4 course skills are represented.'],
  ['one-best-answer', 'Every pilot item and chapter check has 4 distinct choices, valid key, exact 85/85/85/85 A-D distribution, zero KC lexical leakage, and choice-length parity (< 1.25x).'],
  ['substantive-feedback', 'Every item has rationale >= 115 chars, unique rationales, and 4 distinct option-specific explanations >= 10 words; every KC has rationale >= 90 chars.'],
  ['learning-alignment', 'Every item resolves to an internal objective, topic, chapter, section route, and course skill.'],
  ['library-inventory', 'All native study layers (chapters, sections, checks, cards, memory aids, diagrams, quick ref, glossary, playbooks, sessions, workshops, routes) are populated and match summary counts.'],
  ['library-content-structure', 'Native chapters, sections, diagrams, and FRQ workshops meet structural, accessibility, uniqueness, and depth invariants.'],
  ['source-and-provenance', 'Reputable public HTTPS references and native-original provenance markers are complete.'],
  ['rights-boundary', 'Restricted College Board content, copied-question, and release flags remain closed pending independent review.'],
  ['accessibility-boundary', 'Text-first, linear-reading-order, hands-free, and non-essential-visual accessibility gates are declared.'],
  ['expert-review-boundary', 'Independent AP Microeconomics subject-expert review remains pending and release-blocking.'],
  ['psychometric-boundary', 'Pilot remains uncalibrated, unreleased, non-predictive, and non-official.'],
  ['text-hygiene', 'Zero ? mojibake, zero replacement characters, zero broken punctuation, and zero glued-word punctuation defects across pack and library.'],
  ['quantitative-verification', 'Programmatic verification of >= 62 AP Microeconomics quantitative math routines passes 100%.'],
  ['prompt-originality', 'Zero exact or conservative high-similarity (Jaccard >= 0.82) duplicate prompt pairs exist intra-pack or against AP Macroeconomics.'],
  ['blueprint-core-integrity', 'ap_blueprint_coverage_core reports zero structural gaps, zero empty library layers, zero unresolved cross-references, and zero test-wiseness advisories.'],
  ['deployment-parity', 'Source and deployment mirrors are byte-identical when present.'],
];

function readAsset(filePath) {
  const bytes = fs.readFileSync(filePath);
  return {
    bytes,
    json: JSON.parse(bytes.toString('utf8')),
    sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
  };
}

function wordCount(value) {
  return String(value || '').trim().split(/\s+/).filter(Boolean).length;
}

function normalizeText(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

function tokenSet(value) {
  return new Set((normalizeText(value).match(/[a-z0-9]+/g) || []).filter((token) => token.length > 2));
}

function jaccardSimilarity(left, right) {
  const a = tokenSet(left);
  const b = tokenSet(right);
  let intersection = 0;
  for (const token of a) if (b.has(token)) intersection += 1;
  const union = a.size + b.size - intersection;
  return union ? intersection / union : 0;
}

function validHttpsUrl(value) {
  try { return new URL(value).protocol === 'https:'; } catch (_) { return false; }
}

function countBy(records, getter) {
  return records.reduce((counts, record) => {
    const key = String(getter(record));
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {});
}

function nativeBlocksAreValid(blocks) {
  if (!Array.isArray(blocks) || blocks.length < 8) return false;
  return blocks.every((block) => {
    if (!block || typeof block !== 'object') return false;
    if (block.type === 'paragraph') return wordCount(block.text) >= 3 && Array.isArray(block.runs) && block.runs.length > 0;
    if (block.type === 'list') return Array.isArray(block.items) && block.items.length >= 2 && block.items.every((item) => wordCount(item?.text) >= 3);
    if (block.type === 'table') return Array.isArray(block.rows) && block.rows.length >= 3 && block.rows.every((row) => Array.isArray(row.cells) && row.cells.length >= 2);
    return false;
  });
}

function scanTextHygiene(obj, assetName) {
  const mojibakeHits = [];
  const gluedHits = [];
  const brokenPunctHits = [];
  const brokenPunctRe = /(?<!\.)\.\.(?!\.)|,,|\?\.|!\./;
  function walk(value, keyPath) {
    if (typeof value === 'string') {
      if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('./test_prep/')) return;
      if (/\uFFFD|[A-Za-z]\?[A-Za-z]|\s\?\s/.test(value)) {
        mojibakeHits.push({ asset: assetName, path: keyPath, sample: value.slice(0, 120) });
      }
      if (brokenPunctRe.test(value)) {
        brokenPunctHits.push({ asset: assetName, path: keyPath, sample: value.slice(0, 120) });
      }
      const cleaned = value.replace(/\b(U\.S\.|St\.|Dr\.|Jr\.|Mr\.|Ms\.|e\.g\.|i\.e\.|vs\.|p\.m\.|a\.m\.|V\.1|Ph\.D\.)/g, '');
      if (/[a-z]{2,}\.[A-Z][a-z]+/.test(cleaned)) {
        gluedHits.push({ asset: assetName, path: keyPath, sample: value.slice(0, 140) });
      }
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((v, i) => walk(v, `${keyPath}[${i}]`));
      return;
    }
    if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) walk(v, keyPath ? `${keyPath}.${k}` : k);
    }
  }
  walk(obj, '');
  return { mojibakeHits, gluedHits, brokenPunctHits };
}

const packAsset = readAsset(packPath);
const libraryAsset = readAsset(libraryPath);
const pack = packAsset.json;
const library = libraryAsset.json;
const findings = [];
const advisories = [];

function addFinding(check, message, detail = {}) {
  findings.push({ check, asset: detail.asset || 'pack', recordId: detail.recordId || '', message });
}

function addAdvisory(check, message, detail = {}) {
  advisories.push({ check, asset: detail.asset || 'pack', recordId: detail.recordId || '', message, requiresHumanJudgment: true });
}

function requireCondition(condition, check, message, detail) {
  if (!condition) addFinding(check, message, detail);
}

function checkReferences(records, minimum = 2) {
  return Array.isArray(records) && records.length >= minimum && records.every((url) =>
    validHttpsUrl(url) && ALLOWED_HOSTS.has(new URL(url).hostname.toLowerCase())
  );
}

// 1. Identity & boundaries
requireCondition(
  pack.schemaVersion === 1 && pack.itemSchemaVersion === 2 &&
    pack.id === 'ap-microeconomics-foundation-pilot' &&
    pack.version === '1.0.0-internal-preview' && pack.status === 'preview' && pack.visibility === 'internal',
  'asset-identity', 'Pack schema, identity, version, or internal-preview state is invalid.'
);
requireCondition(
  library.schemaVersion === 1 && library.librarySchemaVersion === 1 &&
    library.libraryId === 'ap-microeconomics-foundation-pilot-learning-library' &&
    library.packId === pack.id && library.version === pack.version &&
    library.status === 'preview' && library.visibility === 'internal',
  'asset-identity', 'Learning-library schema, identity, version, or pack link is invalid.', { asset: 'learning-library' }
);
requireCondition(
  pack.learningLibraryUrl === './test_prep/ap_microeconomics_foundation_pilot_learning_library.json' &&
    pack.nativeQaUrl === './test_prep/ap_microeconomics_foundation_pilot_qa.json',
  'asset-identity', 'Pack companion URLs are incomplete or point to wrong pilot assets.'
);
requireCondition(
  pack.released === false && pack.releaseEligible === false && pack.officialItem === false && pack.calibrated === false &&
    library.released === false && library.releaseEligible === false && library.officialItem === false,
  'psychometric-boundary', 'Internal pilot assets must remain unreleased, unofficial, uncalibrated, and release-ineligible.'
);
requireCondition(
  /unofficial/i.test(String(pack.disclaimer || '')) && /not affiliated with|not endorsed by/i.test(String(pack.disclaimer || '')),
  'asset-identity', 'Pack must carry a clear unofficial, non-affiliated disclaimer.'
);
requireCondition(
  pack.officialBlueprintUrl === CED_URL && pack.officialExamUrl === EXAM_URL &&
    library.blueprint?.officialBlueprintUrl === CED_URL && library.blueprint?.officialCourseUrl === COURSE_URL,
  'blueprint-and-unit-coverage', 'Pack and library must preserve current public AP Microeconomics blueprint and course references.'
);

// 2. Units, Big Ideas, Course Skills, Objectives
const domains = Array.isArray(pack.domains) ? pack.domains : [];
const items = Array.isArray(pack.items) ? pack.items : [];
const chapters = Array.isArray(library.chapters) ? library.chapters : [];
const sections = chapters.flatMap((ch) => Array.isArray(ch.sections) ? ch.sections : []);
const checks = chapters.flatMap((ch) => Array.isArray(ch.knowledgeChecks) ? ch.knowledgeChecks : []);
const objectiveCatalog = Array.isArray(pack.blueprint?.learningObjectiveCatalog) ? pack.blueprint.learningObjectiveCatalog : [];
const objectiveById = new Map(objectiveCatalog.map((obj) => [obj.id, obj]));

requireCondition(
  domains.length === 6 && new Set(domains.map((d) => d.id)).size === 6 &&
    expectedUnits.every((u) => domains.some((d) => d.id === u)) &&
    Math.abs(domains.reduce((sum, d) => sum + Number(d.weight || 0), 0) - 1) < 1e-10,
  'blueprint-and-unit-coverage', 'Exactly 6 unique AP Microeconomics units with weights summing to 1.0 are required.'
);
for (const unitId of expectedUnits) {
  const domain = domains.find((d) => d.id === unitId);
  requireCondition(
    domain && Number(domain.itemCount) >= 40 && Number(domain.officialWeightMin) > 0 && Number(domain.officialWeightMax) > Number(domain.officialWeightMin),
    'blueprint-and-unit-coverage', `${unitId} must declare an official weight range and >= 40 items.`, { recordId: unitId }
  );
}
requireCondition(
  Array.isArray(pack.blueprint?.bigIdeas) && pack.blueprint.bigIdeas.length === 4 &&
    Array.isArray(pack.blueprint?.courseSkills) && pack.blueprint.courseSkills.length === 4 &&
    new Set(pack.blueprint.courseSkills.map((p) => p.id)).size === 4,
  'blueprint-and-unit-coverage', 'All 4 AP Microeconomics Big Ideas and 4 Course Skills must be declared.'
);
requireCondition(
  objectiveCatalog.length === OFFICIAL_TOPIC_IDS.length && new Set(objectiveCatalog.map((o) => o.id)).size === OFFICIAL_TOPIC_IDS.length &&
    objectiveCatalog.every((o) => o.status === 'internal-remediation-route' && o.releaseEligible === false &&
      expectedUnits.includes(o.domainId) && Array.isArray(o.practiceIds) && o.practiceIds.length >= 1),
  'learning-alignment', `All ${OFFICIAL_TOPIC_IDS.length} CED topic remediation objectives must be declared cleanly.`
);

// 3. Item-level validation
const answerCounts = countBy(items, (i) => i.answerIndex);
const unitCounts = countBy(items, (i) => i.domainId);
const practiceCounts = countBy(items, (i) => i.practiceId);

requireCondition(items.length === 340 && new Set(items.map((i) => i.id)).size === 340, 'asset-identity', 'AP Microeconomics pack must contain 340 uniquely identified items.');
requireCondition(expectedUnits.every((u) => unitCounts[u] >= 40), 'blueprint-and-unit-coverage', 'Every AP Microeconomics unit must have at least 40 items.');
requireCondition(expectedPractices.every((p) => practiceCounts[p] > 0), 'blueprint-and-unit-coverage', 'All 4 AP Microeconomics course skills must be represented across items.');
requireCondition(
  answerCounts[0] === 85 && answerCounts[1] === 85 && answerCounts[2] === 85 && answerCounts[3] === 85,
  'one-best-answer', 'Answer keys must be balanced 85/85/85/85 across A-D.'
);
requireCondition(
  Array.isArray(pack.sections) && pack.sections.length === 68 &&
    pack.sections.every((sec) => Array.isArray(sec.itemIds) && sec.itemIds.length === 5),
  'asset-identity', 'Pack must expose 68 complete five-item banks.'
);

const prompts = [];
const seenItemRationales = new Set();
const seenWrongRationales = new Map();
for (const item of items) {
  const recordId = String(item.id || '');
  const objective = objectiveById.get(item.learningObjectiveId);
  const choices = Array.isArray(item.choices) ? item.choices : [];
  const normalizedChoices = choices.map(normalizeText);
  const choiceRationales = Array.isArray(item.choiceRationales) ? item.choiceRationales : [];
  const normalizedChoiceRationales = choiceRationales.map(normalizeText);
  const references = Array.isArray(item.references) ? item.references : [];
  const sourceDetails = Array.isArray(item.sourceDetails) ? item.sourceDetails : [];

  const choiceLengths = choices.map((c) => String(c || '').length);
  const keyLength = choiceLengths[item.answerIndex] || 0;
  const longestDistractor = choiceLengths.filter((_, idx) => idx !== item.answerIndex).reduce((m, v) => Math.max(m, v), 0);
  requireCondition(
    longestDistractor > 0 && keyLength < longestDistractor * 1.25,
    'one-best-answer', `Choice-length parity violated (${keyLength} vs longest distractor ${longestDistractor}).`, { recordId }
  );

  prompts.push({ id: recordId, prompt: item.prompt });
  requireCondition(
    /^ap-micro-u[1-6]-\d{3}$/.test(recordId) && item.templateVersion === 1 && item.itemSchemaVersion === 2 &&
      item.type === 'single-choice' && normalizeText(item.prompt).length >= 24 && choices.length === 4 &&
      new Set(normalizedChoices).size === 4 && choices.every((c) => normalizeText(c).length >= 2) &&
      Number.isInteger(item.answerIndex) && item.answerIndex >= 0 && item.answerIndex <= 3,
    'one-best-answer', 'Item must have a substantive prompt, 4 distinct options, and valid answerIndex 0-3.', { recordId }
  );
  requireCondition(
    expectedUnits.includes(item.domainId) && item.unitId === item.domainId &&
      Array.isArray(item.topicIds) && item.topicIds.length === 1 && OFFICIAL_TOPIC_IDS.includes(item.topicIds[0]) &&
      expectedPractices.includes(item.practiceId) && Array.isArray(item.practiceIds) && item.practiceIds.includes(item.practiceId) &&
      Array.isArray(item.skillIds) && item.skillIds.includes(item.practiceId),
    'learning-alignment', 'Item unit/domain, topicId, or course-skill metadata is incomplete.', { recordId }
  );
  const ratStr = String(item.rationale || '').trim();
  const canonRat = canonical(ratStr);
  requireCondition(
    ratStr.length >= 115 && wordCount(ratStr) >= 16 && !seenItemRationales.has(canonRat) &&
      choiceRationales.length === 4 && new Set(normalizedChoiceRationales).size === 4 &&
      choiceRationales.every((t) => wordCount(t) >= 10),
    'substantive-feedback', `Item must have unique rationale >= 115 chars (got ${ratStr.length}) and 4 distinct option-specific rationales >= 10 words.`, { recordId }
  );
  seenItemRationales.add(canonRat);
  choiceRationales.forEach((cr, idx) => {
    if (idx === item.answerIndex) return;
    const key = canonical(cr);
    seenWrongRationales.set(key, (seenWrongRationales.get(key) || 0) + 1);
  });

  requireCondition(
    objective && objective.domainId === item.domainId && objective.topicId === item.topicIds[0] &&
      objective.id === item.learningObjectiveId && objective.label === item.learningObjectiveLabel &&
      objective.chapterId === item.chapterIds?.[0] && objective.sectionId === item.learningSectionId &&
      objective.sectionLabel === item.learningSectionLabel && objective.practiceIds.includes(item.practiceId),
    'learning-alignment', 'Item does not resolve cleanly to its objective, chapter, and section route.', { recordId }
  );
  requireCondition(
    references.includes(CED_URL) && checkReferences(references, 3) && sourceDetails.length >= 1 &&
      sourceDetails.every((s) => wordCount(s.title) >= 2 && wordCount(s.organization) >= 1 &&
        wordCount(s.credibility) >= 8 && validHttpsUrl(s.url) && references.includes(s.url) &&
        ALLOWED_HOSTS.has(new URL(s.url).hostname.toLowerCase())) &&
      item.provenance === 'native-original' && item.officialItem === false && item.reviewStatus === 'internal-editorial-draft',
    'source-and-provenance', 'Item references, sourceDetails, provenance, or reviewStatus are incomplete.', { recordId }
  );
  requireCondition(
    item.rights?.secureContentUsed === false && item.rights?.copiedOfficialQuestion === false &&
      item.rights?.sourceUse === 'facts-and-blueprint-only' && item.releaseEligible === false,
    'rights-boundary', 'Item rights or release boundary regressed.', { recordId }
  );
  requireCondition(
    item.accessibility?.textOnly === true && item.accessibility?.essentialVisual === false &&
      item.accessibility?.linearReadingOrder === true && item.accessibility?.handsFreeContentCompatible === true,
    'accessibility-boundary', 'Item accessibility declarations are incomplete.', { recordId }
  );
  requireCondition(item.expertReview?.status === 'pending' && item.expertReview?.releaseBlocked === true, 'expert-review-boundary', 'Expert review must remain pending and release-blocking.', { recordId });
  requireCondition(item.psychometricStatus === 'not-calibrated' && item.releaseEligible === false, 'psychometric-boundary', 'Item must remain uncalibrated and release-ineligible.', { recordId });
}

const repeatedChoiceRationales = [...seenWrongRationales.entries()].filter(([, count]) => count >= 3);
requireCondition(
  repeatedChoiceRationales.length === 0,
  'substantive-feedback',
  `Detected ${repeatedChoiceRationales.length} repeated choice-rationale boilerplate strings (>= 3 occurrences).`
);

// 4. Duplicate / near-duplicate prompt scan
const nearDuplicatePairs = [];
for (let i = 0; i < prompts.length; i += 1) {
  for (let j = i + 1; j < prompts.length; j += 1) {
    const sim = jaccardSimilarity(prompts[i].prompt, prompts[j].prompt);
    if (normalizeText(prompts[i].prompt) === normalizeText(prompts[j].prompt) || sim >= 0.82) {
      nearDuplicatePairs.push({ left: prompts[i].id, right: prompts[j].id, similarity: Number(sim.toFixed(3)) });
    }
  }
}
requireCondition(nearDuplicatePairs.length === 0, 'prompt-originality', `Detected ${nearDuplicatePairs.length} duplicate or high-similarity prompt pairs: ${JSON.stringify(nearDuplicatePairs.slice(0, 5))}`);

// 4b. Cross-pack zero-overlap check against AP Macroeconomics
const crossPackMacroOverlaps = [];
if (fs.existsSync(macroPackPath)) {
  const macroPack = JSON.parse(fs.readFileSync(macroPackPath, 'utf8'));
  const macroItems = Array.isArray(macroPack.items) ? macroPack.items : [];
  for (const left of prompts) {
    const leftNorm = normalizeText(left.prompt);
    for (const right of macroItems) {
      const rightNorm = normalizeText(right.prompt);
      const sim = jaccardSimilarity(left.prompt, right.prompt);
      if (leftNorm === rightNorm || sim >= 0.82) {
        crossPackMacroOverlaps.push({ microId: left.id, macroId: right.id, similarity: Number(sim.toFixed(3)) });
      }
    }
  }
}
requireCondition(
  crossPackMacroOverlaps.length === 0,
  'prompt-originality',
  `Detected ${crossPackMacroOverlaps.length} cross-pack prompt overlaps with AP Macroeconomics: ${JSON.stringify(crossPackMacroOverlaps.slice(0, 5))}`
);

// 5. Programmatic math verification
let verifiedMathChecks = [];
try {
  verifiedMathChecks = verifyMicroQuantitativeFormulas();
  requireCondition(verifiedMathChecks.length >= 62, 'quantitative-verification', 'Expected >= 62 verified quantitative AP Microeconomics math routines.');
} catch (err) {
  addFinding('quantitative-verification', err.message);
}

// 6. Text hygiene scan (mojibake + glued words + broken punctuation)
const packHygiene = scanTextHygiene(pack, 'pack');
const libHygiene = scanTextHygiene(library, 'learning-library');
const allMojibake = [...packHygiene.mojibakeHits, ...libHygiene.mojibakeHits];
const allGlued = [...packHygiene.gluedHits, ...libHygiene.gluedHits];
const allBrokenPunct = [...packHygiene.brokenPunctHits, ...libHygiene.brokenPunctHits];
requireCondition(allMojibake.length === 0, 'text-hygiene', `Detected ${allMojibake.length} mojibake/? defects: ${JSON.stringify(allMojibake.slice(0, 3))}`);
requireCondition(allGlued.length === 0, 'text-hygiene', `Detected ${allGlued.length} glued-word defects: ${JSON.stringify(allGlued.slice(0, 3))}`);
requireCondition(allBrokenPunct.length === 0, 'text-hygiene', `Detected ${allBrokenPunct.length} broken-punctuation defects: ${JSON.stringify(allBrokenPunct.slice(0, 3))}`);

// 7. Learning library inventory, deep structure, and strict KC quality gate
const diagrams = Array.isArray(library.diagrams) ? library.diagrams : [];
const diagramPlacements = Array.isArray(library.diagramPlacements) ? library.diagramPlacements : [];
const diagramIds = new Set(diagrams.map((d) => d.id));
const sectionIdSet = new Set(sections.map((s) => s.id));
const workshops = Array.isArray(library.constructedResponseWorkshops) ? library.constructedResponseWorkshops : [];

requireCondition(
  chapters.length === 6 && sections.length === 18 && checks.length === 18 &&
    Array.isArray(library.flashcards) && library.flashcards.length === 18 &&
    Array.isArray(library.memoryAids) && library.memoryAids.length === 6 &&
    diagrams.length === 6 && diagramPlacements.length === 6 &&
    Array.isArray(library.quickReference) && library.quickReference.length === 6 &&
    Array.isArray(library.glossary) && library.glossary.length === 24 &&
    Array.isArray(library.misconceptionFamilies) && library.misconceptionFamilies.length === 6 &&
    Array.isArray(library.misconceptionRemediationPlaybooks) && library.misconceptionRemediationPlaybooks.length === 6 &&
    workshops.length === 6 &&
    Array.isArray(library.topicDiagnosticRoutes) && library.topicDiagnosticRoutes.length === 18 &&
    Array.isArray(library.studySessionPlans) && library.studySessionPlans.length === 8 &&
    Array.isArray(library.spacedReviewPlans) && library.spacedReviewPlans.length === 6 &&
    Array.isArray(library.unitReviewRoutes) && library.unitReviewRoutes.length === 6 &&
    Array.isArray(library.reviewLadders) && library.reviewLadders.length === 3 &&
    Array.isArray(library.practiceForms) && library.practiceForms.length === 3 &&
    library.summary?.chapters === 6 && library.summary?.sections === 18 && library.summary?.knowledgeChecks === 18 &&
    library.summary?.flashcards === 18 && library.summary?.memoryAids === 6 && library.summary?.diagrams === 6 &&
    library.summary?.diagramPlacements === 6 && library.summary?.constructedResponseWorkshops === 6 &&
    library.summary?.glossaryTerms === 24 && library.summary?.quickReferenceCards === 6 &&
    library.summary?.misconceptionPlaybooks === 6 && library.summary?.studySessions === 8,
  'library-inventory', 'Native AP Microeconomics learning library inventory does not match declared counts.', { asset: 'learning-library' }
);

for (const diagram of diagrams) {
  requireCondition(
    diagram.spec?.nodes?.length === 4 && diagram.spec?.edges?.length === 3 &&
      diagram.accessibility?.textEquivalent?.length === 4 &&
      diagram.accessibility?.fallbackMode === 'ordered-text-equivalent' &&
      diagram.unscored === true && diagram.officialItem === false && diagram.releaseEligible === false,
    'library-content-structure', 'Each diagram must provide 4 nodes, 3 edges, ordered text equivalent, and unscored boundaries.', { asset: 'learning-library', recordId: diagram.id }
  );
}
for (const placement of diagramPlacements) {
  requireCondition(
    diagramIds.has(placement.diagramId) && sectionIdSet.has(placement.sectionId) &&
      placement.fallbackMode === 'diagram-text-equivalent' && placement.requiredForComprehension === false && placement.releaseEligible === false,
    'library-content-structure', 'Each diagram placement must resolve cleanly without visual dependency.', { asset: 'learning-library', recordId: placement.id }
  );
}
requireCondition(
  chapters.every((ch, idx) => ch.id === `ap-micro-ch-${String(idx + 1).padStart(2, '0')}` &&
    expectedUnits.includes(ch.domainId) && ch.sections?.length === 3 && ch.knowledgeChecks?.length === 3 &&
    ch.contentComplete === true && ch.foundationPrototype === true && ch.releaseEligible === false &&
    checkReferences(ch.references, 3) &&
    ch.sections.every((sec) => sec.contentComplete === true && nativeBlocksAreValid(sec.contentBlocks) &&
      Array.isArray(sec.examples) && sec.examples.length >= 2 &&
      Array.isArray(sec.nonExamples) && sec.nonExamples.length >= 2 &&
      Array.isArray(sec.commonMisconceptions) && sec.commonMisconceptions.length >= 1 &&
      Array.isArray(sec.retrievalPrompts) && sec.retrievalPrompts.length >= 3 &&
      Boolean(sec.transferMove) && sec.workedDataExample?.rows?.length >= 3)),
  'library-content-structure', 'Every AP Microeconomics chapter and all 18 sections must satisfy full rich native lesson invariants.', { asset: 'learning-library' }
);

// Strict KC checks matching test_prep_learning_library_checks_quality.test.js
const kcPrompts = new Set();
const kcRationales = new Set();
for (const ck of checks) {
  const kl = String(ck.choices?.[ck.answerIndex] || '').length;
  const md = Math.max(...(ck.choices || []).filter((_, i) => i !== ck.answerIndex).map((c) => String(c || '').length));
  const codes = warningCodes(ck);
  const rat = String(ck.rationale || '').trim();
  requireCondition(
    ck.choices?.length === 4 && new Set(ck.choices.map(normalizeText)).size === 4 &&
      Number.isInteger(ck.answerIndex) && ck.answerIndex >= 0 && ck.answerIndex <= 3 &&
      rat.length >= 90 && !kcPrompts.has(canonical(ck.prompt)) && !kcRationales.has(canonical(rat)) &&
      kl < md * 1.25 && codes.length === 0 && ck.reviewStatus === 'source-reviewed-editorial-pass',
    'one-best-answer',
    `Inline check ${ck.id} failed quality gate: ratLen=${rat.length}, kl=${kl}, md=${md}, warnings=${JSON.stringify(codes)}`,
    { asset: 'learning-library', recordId: ck.id }
  );
  kcPrompts.add(canonical(ck.prompt));
  kcRationales.add(canonical(rat));
}

// Section/flashcard/workshop uniqueness checks
for (const field of ['keyTerms', 'examples', 'commonMisconceptions', 'workedDataExample', 'retrievalPrompts', 'transferMove']) {
  const uniq = new Set(sections.map((s) => JSON.stringify(s[field]))).size;
  requireCondition(uniq === sections.length, 'library-content-structure', `Section ${field} must be 100% unique across all 18 sections.`, { asset: 'learning-library' });
}
const cardFronts = new Set((library.flashcards || []).map((c) => canonical(c.front)));
const cardBacks = new Set((library.flashcards || []).map((c) => canonical(c.back)));
requireCondition(
  cardFronts.size === 18 && cardBacks.size === 18 && (library.flashcards || []).every((c) => String(c.back || '').trim().length >= 55),
  'library-content-structure', 'All 18 flashcards must have unique fronts, unique backs, and back length >= 55 chars.', { asset: 'learning-library' }
);
for (const ws of workshops) {
  const hasText = (v, min) => typeof v === 'string' && v.trim().length >= min;
  requireCondition(
    hasText(ws.title, 10) && hasText(ws.prompt, 40) && hasText(ws.stimulus, 80) && hasText(ws.taskType, 5) &&
      Array.isArray(ws.taskParts) && ws.taskParts.length === 3 && ws.taskParts.every((p) => hasText(p, 20)) &&
      Array.isArray(ws.planningFrame) && ws.planningFrame.length === 4 && ws.planningFrame.every((s) => hasText(s?.label, 3) && hasText(s?.guidance, 20)) &&
      Array.isArray(ws.successCriteria) && ws.successCriteria.length === 4 && ws.successCriteria.every((c) => hasText(c, 20)) &&
      Array.isArray(ws.commonPitfalls) && ws.commonPitfalls.length === 4 && ws.commonPitfalls.every((p) => hasText(p, 20)) &&
      Array.isArray(ws.sampleOutline) && ws.sampleOutline.length === 3 && ws.sampleOutline.every((o) => hasText(o, 20)) &&
      ws.unscored === true && ws.automatedScoring === false && ws.scorePrediction === false && ws.officialItem === false && ws.releaseEligible === false,
    'library-content-structure', `${ws.id} failed FRQ workshop depth or boundary check.`, { asset: 'learning-library', recordId: ws.id }
  );
}
for (const field of ['prompt', 'taskParts', 'planningFrame', 'successCriteria', 'commonPitfalls', 'sampleOutline']) {
  const uniq = new Set(workshops.map((w) => JSON.stringify(w[field]))).size;
  requireCondition(uniq === workshops.length, 'library-content-structure', `Workshop ${field} must be 100% unique across all 6 workshops.`, { asset: 'learning-library' });
}

requireCondition(
  Array.isArray(library.sourceCatalog) && library.sourceCatalog.length >= 6 &&
    library.sourceCatalog.every((s) => validHttpsUrl(s.url) && ALLOWED_HOSTS.has(new URL(s.url).hostname.toLowerCase())),
  'source-and-provenance', 'Learning-library source catalog is incomplete or contains an unapproved host.', { asset: 'learning-library' }
);
requireCondition(
  library.rightsPolicy?.secureCollegeBoardContentUsed === false &&
    library.rightsPolicy?.copiedOrRephrasedCollegeBoardQuestions === false &&
    library.accessibility?.independentReviewStatus === 'pending' &&
    library.expertReviewGate?.status === 'pending' &&
    library.releaseGates?.releaseEligible === false &&
    library.contentMigration?.richLessonPrototypes === 6,
  'rights-boundary', 'Learning-library rights, accessibility, expert, release, or migration boundaries regressed.', { asset: 'learning-library' }
);

// 8. Blueprint core coverage check
const blueprintCoverage = buildApBlueprintCoverage({ pack, library });
requireCondition(
  blueprintCoverage.gaps.length === 0 &&
    blueprintCoverage.emptyLibraryLayers.length === 0 &&
    blueprintCoverage.crossReferences.unresolvedCount === 0 &&
    blueprintCoverage.testWiseness.advisories.length === 0 &&
    blueprintCoverage.topics.coveragePercent === 100,
  'blueprint-core-integrity',
  `Blueprint core check failed: gaps=${JSON.stringify(blueprintCoverage.gaps)}, emptyLayers=${JSON.stringify(blueprintCoverage.emptyLibraryLayers)}, unresolvedRefs=${blueprintCoverage.crossReferences.unresolvedCount}, advisories=${JSON.stringify(blueprintCoverage.testWiseness.advisories)}, topicCoverage=${blueprintCoverage.topics.coveragePercent}%`
);

// 9. Deployment mirror parity (non-blocking pre-manifest)
function inspectParity(assetName, sourceAsset, deployPath) {
  if (!fs.existsSync(deployPath)) {
    return { asset: assetName, status: 'not-present-prebuild', blocking: false, sourceSha256: sourceAsset.sha256, deploySha256: null };
  }
  const deployBytes = fs.readFileSync(deployPath);
  const deploySha256 = crypto.createHash('sha256').update(deployBytes).digest('hex');
  if (deploySha256 !== sourceAsset.sha256) {
    if (preMirrorMode) {
      return { asset: assetName, status: 'deferred-pre-mirror', blocking: false, sourceSha256: sourceAsset.sha256, deploySha256 };
    }
    addFinding('deployment-parity', `${assetName} deployment mirror is not byte-identical to source.`);
  }
  return { asset: assetName, status: deploySha256 === sourceAsset.sha256 ? 'pass' : 'mismatch', blocking: deploySha256 !== sourceAsset.sha256, sourceSha256: sourceAsset.sha256, deploySha256 };
}

const deploymentParity = [
  inspectParity('pack', packAsset, deployPackPath),
  inspectParity('learning-library', libraryAsset, deployLibraryPath),
];

addAdvisory(
  'independent-human-review',
  'Before public release, obtain independent AP Microeconomics subject-expert, rights, accessibility, production, field-testing, psychometric, and current-CED review.'
);

const checksBySignal = new Map(signalDefinitions.map(([id]) => [id, { id, status: 'pass', findingCount: 0 }]));
for (const finding of findings) {
  const signal = checksBySignal.get(finding.check);
  if (signal) { signal.status = 'fail'; signal.findingCount += 1; }
}

const automatedAssessment = findings.length === 0 ? 'pass' : 'fail';
const generatedAt = /^\d{4}-\d{2}-\d{2}$/.test(String(pack.blueprint?.lastVerifiedAt || ''))
  ? `${pack.blueprint.lastVerifiedAt}T00:00:00.000Z` : '2026-11-26T00:00:00.000Z';

const report = {
  blueprintCoverage,
  reportId: 'ap-microeconomics-foundation-qa',
  schemaVersion: 1,
  generatedAt,
  packId: pack.id,
  version: pack.version,
  status: automatedAssessment,
  automatedAssessment,
  structuralFindings: findings,
  editorialAdvisories: advisories,
  signals: signalDefinitions.map(([id, description]) => ({ ...checksBySignal.get(id), description })),
  metrics: {
    itemCount: items.length,
    unitCount: domains.length,
    officialTopicCount: OFFICIAL_TOPIC_IDS.length,
    topicCoveragePercent: blueprintCoverage.topics.coveragePercent,
    unitCounts,
    practiceCounts,
    answerCounts: { A: Number(answerCounts[0] || 0), B: Number(answerCounts[1] || 0), C: Number(answerCounts[2] || 0), D: Number(answerCounts[3] || 0) },
    chapterCount: chapters.length,
    sectionCount: sections.length,
    knowledgeCheckCount: checks.length,
    flashcardCount: library.flashcards?.length || 0,
    memoryAidCount: library.memoryAids?.length || 0,
    diagramCount: diagrams.length,
    quickReferenceCount: library.quickReference?.length || 0,
    glossaryTermCount: library.glossary?.length || 0,
    misconceptionPlaybookCount: library.misconceptionRemediationPlaybooks?.length || 0,
    workshopCount: workshops.length,
    topicDiagnosticRouteCount: library.topicDiagnosticRoutes?.length || 0,
    studySessionCount: library.studySessionPlans?.length || 0,
    spacedReviewPlanCount: library.spacedReviewPlans?.length || 0,
    richLessonPrototypeCount: chapters.filter((ch) => ch.foundationPrototype).length,
    nearDuplicatePairCount: nearDuplicatePairs.length,
    crossPackMacroOverlapCount: crossPackMacroOverlaps.length,
    verifiedMathCheckCount: verifiedMathChecks.length,
    mojibakeCount: allMojibake.length,
    gluedWordCount: allGlued.length,
    brokenPunctCount: allBrokenPunct.length,
  },
  inputs: {
    packSha256: packAsset.sha256,
    learningLibrarySha256: libraryAsset.sha256,
    officialBlueprintUrl: CED_URL,
    officialCourseUrl: COURSE_URL,
    officialExamUrl: EXAM_URL,
  },
  deploymentParity,
  releaseBlockers: [
    'Independent AP Microeconomics subject-expert review',
    'Independent accessibility and production validation',
    'Rights review and current-CED/policy reverification',
    'Field testing and psychometric calibration',
  ],
};

writeGeneratedFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(
  `AP Microeconomics foundation QA ${automatedAssessment}: ${items.length} items, ${OFFICIAL_TOPIC_IDS.length}/${OFFICIAL_TOPIC_IDS.length} topics (${blueprintCoverage.topics.coveragePercent}%), ${verifiedMathChecks.length} verified math routines, ${chapters.length} chapters (${sections.length} sections), ${findings.length} structural findings.`
);
if (findings.length) {
  console.error('Hard findings:', JSON.stringify(findings.slice(0, 15), null, 2));
  process.exitCode = 1;
}
