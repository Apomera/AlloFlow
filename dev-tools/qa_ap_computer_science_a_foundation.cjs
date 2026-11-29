#!/usr/bin/env node
'use strict';

// Structural, blueprint, content-hygiene, quality-gate, and Java-tracing QA validator
// for the AP Computer Science A (Fall 2025/2026 4-Unit Java CED) Foundation Pilot pack & Learning Library.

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
  CSA_UNITS,
  CSA_PRACTICES,
  OFFICIAL_TOPIC_IDS,
  verifyCsaJavaTracing,
} = require('./ap_computer_science_a_blueprint.cjs');

const root = path.resolve(__dirname, '..');
const preMirrorMode = process.argv.includes('--pre-mirror');
const packPath = path.join(root, 'test_prep', 'ap_computer_science_a_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_computer_science_a_foundation_pilot_learning_library.json');
const cspPackPath = path.join(root, 'test_prep', 'ap_computer_science_principles_foundation_pilot.json');
const deployPackPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_computer_science_a_foundation_pilot.json');
const deployLibraryPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_computer_science_a_foundation_pilot_learning_library.json');
const reportPath = path.join(root, 'test_prep', 'ap_computer_science_a_foundation_pilot_qa.json');

const expectedUnits = CSA_UNITS.map((u) => u.id);
const expectedPractices = CSA_PRACTICES.map((p) => p.id);

const signalDefinitions = [
  ['asset-identity', 'Pack/library identity, version, internal-preview state, and companion cross-links are consistent.'],
  ['blueprint-and-unit-coverage', 'All 4 Fall 2025/2026 AP CSA units, 53 official topics, weight ranges, and 5 Computational Thinking Practices are represented (no legacy inheritance unit).'],
  ['one-best-answer', 'Every pilot item and chapter check has 4 distinct choices, valid key, exact 80/80/80/80 A-D distribution, zero KC lexical leakage, and choice-length parity (< 1.25x).'],
  ['substantive-feedback', 'Every item has unique rationale >= 115 chars and 4 distinct option-specific explanations >= 10 words; every KC has rationale >= 90 chars.'],
  ['learning-alignment', 'Every item resolves to an internal objective, topic, chapter, section route, and CTP practice.'],
  ['library-inventory', 'All native study layers (4 chapters, 16 sections, 16 checks, 16 cards, 4 aids, 4 diagrams, 4 quick ref, 24 glossary, 6 playbooks, 4 FRQ workshops, 8 sessions, routes) match declared counts.'],
  ['library-content-structure', 'Native chapters, sections, diagrams, and Java FRQ workshops meet structural, accessibility, uniqueness, and depth invariants.'],
  ['source-and-provenance', 'Reputable public HTTPS references (Oracle Java SE, NIST, OpenStax, College Board) and native-original provenance markers are complete.'],
  ['rights-boundary', 'Restricted College Board content, copied-question, and release flags remain closed pending independent review.'],
  ['accessibility-boundary', 'Text-first, linear-reading-order, hands-free, and non-essential-visual accessibility gates are declared.'],
  ['expert-review-boundary', 'Independent AP CSA subject-expert review remains pending and release-blocking.'],
  ['psychometric-boundary', 'Pilot remains uncalibrated, unreleased, non-predictive, and non-official.'],
  ['text-hygiene', 'Zero ? mojibake, zero replacement characters, zero broken punctuation, and zero glued-word prose defects across pack and library.'],
  ['quantitative-verification', 'Programmatic verification of >= 86 Java-equivalent code-tracing routines passes 100%.'],
  ['prompt-originality', 'Zero exact or conservative high-similarity (Jaccard >= 0.82) duplicate prompt pairs exist intra-pack or against AP CSP.'],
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
        // Allow Java ternary operator ` ? ` with surrounding expression context only if preceded by `)` or identifier/digit and followed by `:` later
        const looksLikeTernary = /\s\?\s[^?]+:/.test(value) && !/\uFFFD|[A-Za-z]\?[A-Za-z]/.test(value);
        if (!looksLikeTernary) {
          mojibakeHits.push({ asset: assetName, path: keyPath, sample: value.slice(0, 120) });
        }
      }
      if (brokenPunctRe.test(value)) {
        brokenPunctHits.push({ asset: assetName, path: keyPath, sample: value.slice(0, 120) });
      }
      const cleaned = value.replace(
        /\b(U\.S\.|St\.|Dr\.|Jr\.|Mr\.|Ms\.|e\.g\.|i\.e\.|vs\.|p\.m\.|a\.m\.|V\.1|Ph\.D\.|example\.org|Integer\.MAX_VALUE|Integer\.MIN_VALUE|Double\.MAX_VALUE|java\.util|java\.io|java\.lang|data\.txt|scores\.csv)\b/g,
        ''
      );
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
    pack.id === 'ap-computer-science-a-foundation-pilot' &&
    pack.version === '1.0.0-internal-preview' && pack.status === 'preview' && pack.visibility === 'internal',
  'asset-identity', 'Pack schema, identity, version, or internal-preview state is invalid.'
);
requireCondition(
  library.schemaVersion === 1 && library.librarySchemaVersion === 1 &&
    library.libraryId === 'ap-computer-science-a-foundation-pilot-learning-library' &&
    library.packId === pack.id && library.version === pack.version &&
    library.status === 'preview' && library.visibility === 'internal',
  'asset-identity', 'Learning-library schema, identity, version, or pack link is invalid.', { asset: 'learning-library' }
);
requireCondition(
  pack.learningLibraryUrl === './test_prep/ap_computer_science_a_foundation_pilot_learning_library.json' &&
    pack.nativeQaUrl === './test_prep/ap_computer_science_a_foundation_pilot_qa.json',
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
  'blueprint-and-unit-coverage', 'Pack and library must preserve current public AP CSA blueprint and course references.'
);

// 2. Units (strictly 4 Fall 2025/2026 units!), Practices, Objectives
const domains = Array.isArray(pack.domains) ? pack.domains : [];
const items = Array.isArray(pack.items) ? pack.items : [];
const chapters = Array.isArray(library.chapters) ? library.chapters : [];
const sections = chapters.flatMap((ch) => Array.isArray(ch.sections) ? ch.sections : []);
const checks = chapters.flatMap((ch) => Array.isArray(ch.knowledgeChecks) ? ch.knowledgeChecks : []);
const objectiveCatalog = Array.isArray(pack.blueprint?.learningObjectiveCatalog) ? pack.blueprint.learningObjectiveCatalog : [];
const objectiveById = new Map(objectiveCatalog.map((obj) => [obj.id, obj]));

requireCondition(
  domains.length === 4 && new Set(domains.map((d) => d.id)).size === 4 &&
    expectedUnits.every((u) => domains.some((d) => d.id === u)) &&
    Math.abs(domains.reduce((sum, d) => sum + Number(d.weight || 0), 0) - 1) < 1e-10,
  'blueprint-and-unit-coverage', 'Exactly 4 unique Fall 2025/2026 AP CSA units with weights summing to 1.0 are required.'
);
for (const unitId of expectedUnits) {
  const domain = domains.find((d) => d.id === unitId);
  requireCondition(
    domain && Number(domain.itemCount) >= 50 && Number(domain.officialWeightMin) > 0 && Number(domain.officialWeightMax) > Number(domain.officialWeightMin),
    'blueprint-and-unit-coverage', `${unitId} must declare an official weight range and >= 50 items.`, { recordId: unitId }
  );
}
requireCondition(
  Array.isArray(pack.blueprint?.computationalThinkingPractices) && pack.blueprint.computationalThinkingPractices.length === 5 &&
    new Set(pack.blueprint.computationalThinkingPractices.map((p) => p.id)).size === 5,
  'blueprint-and-unit-coverage', 'All 5 AP CSA Computational Thinking Practices must be declared.'
);
requireCondition(
  objectiveCatalog.length === OFFICIAL_TOPIC_IDS.length && new Set(objectiveCatalog.map((o) => o.id)).size === OFFICIAL_TOPIC_IDS.length &&
    objectiveCatalog.every((o) => o.status === 'internal-remediation-route' && o.releaseEligible === false &&
      expectedUnits.includes(o.domainId) && Array.isArray(o.practiceIds) && o.practiceIds.length >= 1),
  'learning-alignment', `All ${OFFICIAL_TOPIC_IDS.length} Fall 2025/2026 CED topic remediation objectives must be declared cleanly.`
);

// 3. Item-level validation
const answerCounts = countBy(items, (i) => i.answerIndex);
const unitCounts = countBy(items, (i) => i.domainId);
const practiceCounts = countBy(items, (i) => i.practiceId);

requireCondition(items.length === 320 && new Set(items.map((i) => i.id)).size === 320, 'asset-identity', 'AP CSA pack must contain 320 uniquely identified items.');
requireCondition(expectedUnits.every((u) => unitCounts[u] >= 50), 'blueprint-and-unit-coverage', 'Every Fall 2025/2026 AP CSA unit must have at least 50 items.');
requireCondition(expectedPractices.every((p) => practiceCounts[p] > 0), 'blueprint-and-unit-coverage', 'All 5 AP CSA Computational Thinking Practices must be represented across items.');
requireCondition(
  answerCounts[0] === 80 && answerCounts[1] === 80 && answerCounts[2] === 80 && answerCounts[3] === 80,
  'one-best-answer', 'Answer keys must be balanced 80/80/80/80 across A-D.'
);
requireCondition(
  Array.isArray(pack.sections) && pack.sections.length === 64 &&
    pack.sections.every((sec) => Array.isArray(sec.itemIds) && sec.itemIds.length === 5),
  'asset-identity', 'Pack must expose 64 complete five-item banks.'
);

// Guard: verify no legacy Inheritance/Polymorphism tested items leaked into Fall 2025/2026 pack
const legacyInheritanceHits = items.filter((item) => /\b(extends|super\(|polymorphism|subclass|superclass|abstract class)\b/i.test(String(item.prompt || '')));
requireCondition(
  legacyInheritanceHits.length === 0,
  'blueprint-and-unit-coverage',
  `Fall 2025/2026 AP CSA CED removed Inheritance; found ${legacyInheritanceHits.length} item prompt(s) referencing inheritance keywords.`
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
    /^ap-csa-u[1-4]-\d{3}$/.test(recordId) && item.templateVersion === 1 && item.itemSchemaVersion === 2 &&
      item.type === 'single-choice' && normalizeText(item.prompt).length >= 24 && choices.length === 4 &&
      new Set(normalizedChoices).size === 4 && choices.every((c) => normalizeText(c).length >= 1) &&
      Number.isInteger(item.answerIndex) && item.answerIndex >= 0 && item.answerIndex <= 3,
    'one-best-answer', 'Item must have a substantive prompt, 4 distinct options, and valid answerIndex 0-3.', { recordId }
  );
  requireCondition(
    expectedUnits.includes(item.domainId) && item.unitId === item.domainId &&
      Array.isArray(item.topicIds) && item.topicIds.length === 1 && OFFICIAL_TOPIC_IDS.includes(item.topicIds[0]) &&
      expectedPractices.includes(item.practiceId) && Array.isArray(item.practiceIds) && item.practiceIds.includes(item.practiceId) &&
      Array.isArray(item.skillIds) && item.skillIds.includes(item.practiceId),
    'learning-alignment', 'Item unit/domain, topicId, or CTP practice metadata is incomplete.', { recordId }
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
      sourceDetails.every((s) => validHttpsUrl(s.url) && wordCount(s.credibility) >= 8),
    'source-and-provenance', 'Item references or sourceDetails are incomplete.', { recordId }
  );
  requireCondition(
    item.provenance === 'native-original' && item.officialItem === false && item.releaseEligible === false &&
      item.rights?.secureContentUsed === false && item.rights?.copiedOfficialQuestion === false &&
      item.expertReview?.status === 'pending' && item.expertReview?.releaseBlocked === true,
    'rights-boundary', 'Item provenance, rights, or expert-review boundary flags are open.', { recordId }
  );
  requireCondition(
    item.accessibility?.textOnly === true && item.accessibility?.essentialVisual === false &&
      item.accessibility?.linearReadingOrder === true && item.accessibility?.handsFreeContentCompatible === true,
    'accessibility-boundary', 'Item accessibility declarations are incomplete.', { recordId }
  );
}

for (const [key, count] of seenWrongRationales.entries()) {
  if (count >= 3) {
    addFinding('substantive-feedback', `Repeated generic distractor rationale (${count}x): ${key.slice(0, 80)}`);
  }
}

// 4. Prompt originality check
const promptNorms = new Map();
let highSimPairs = 0;
for (let i = 0; i < prompts.length; i += 1) {
  const norm = normalizeText(prompts[i].prompt);
  if (promptNorms.has(norm)) {
    addFinding('prompt-originality', `Duplicate prompt matches ${promptNorms.get(norm)}.`, { recordId: prompts[i].id });
  } else {
    promptNorms.set(norm, prompts[i].id);
  }
  for (let j = i + 1; j < prompts.length; j += 1) {
    const sim = jaccardSimilarity(prompts[i].prompt, prompts[j].prompt);
    if (sim >= 0.82) {
      highSimPairs += 1;
      addFinding('prompt-originality', `Prompt similarity ${sim.toFixed(2)} >= 0.82 with ${prompts[j].id}.`, { recordId: prompts[i].id });
    }
  }
}

// 4b. Cross-pack zero-overlap check against AP Computer Science Principles
const crossPackOverlaps = [];
if (fs.existsSync(cspPackPath)) {
  const cspPack = JSON.parse(fs.readFileSync(cspPackPath, 'utf8'));
  const cspItems = Array.isArray(cspPack.items) ? cspPack.items : [];
  for (const left of prompts) {
    const leftNorm = normalizeText(left.prompt);
    for (const right of cspItems) {
      const rightNorm = normalizeText(right.prompt);
      const sim = jaccardSimilarity(left.prompt, right.prompt);
      if (leftNorm === rightNorm || sim >= 0.82) {
        crossPackOverlaps.push({ csaId: left.id, cspId: right.id, similarity: Number(sim.toFixed(3)) });
      }
    }
  }
}
requireCondition(crossPackOverlaps.length === 0, 'prompt-originality', `Detected ${crossPackOverlaps.length} cross-pack prompt overlaps with AP CSP: ${JSON.stringify(crossPackOverlaps.slice(0, 5))}`);

// 5. Library inventory & deep structure
const flashcards = Array.isArray(library.flashcards) ? library.flashcards : [];
const memoryAids = Array.isArray(library.memoryAids) ? library.memoryAids : [];
const diagrams = Array.isArray(library.diagrams) ? library.diagrams : [];
const diagramPlacements = Array.isArray(library.diagramPlacements) ? library.diagramPlacements : [];
const quickReference = Array.isArray(library.quickReference) ? library.quickReference : [];
const glossary = Array.isArray(library.glossary) ? library.glossary : [];
const playbooks = Array.isArray(library.misconceptionRemediationPlaybooks) ? library.misconceptionRemediationPlaybooks : [];
const workshops = Array.isArray(library.constructedResponseWorkshops) ? library.constructedResponseWorkshops : [];
const topicRoutes = Array.isArray(library.topicDiagnosticRoutes) ? library.topicDiagnosticRoutes : [];
const studySessions = Array.isArray(library.studySessionPlans) ? library.studySessionPlans : [];
const spacedPlans = Array.isArray(library.spacedReviewPlans) ? library.spacedReviewPlans : [];
const unitRoutes = Array.isArray(library.unitReviewRoutes) ? library.unitReviewRoutes : [];
const reviewLadders = Array.isArray(library.reviewLadders) ? library.reviewLadders : [];
const practiceForms = Array.isArray(library.practiceForms) ? library.practiceForms : [];

requireCondition(
  chapters.length === 4 && sections.length === 16 && checks.length === 16 && flashcards.length === 16 &&
    memoryAids.length === 4 && diagrams.length === 4 && diagramPlacements.length === 4 &&
    quickReference.length === 4 && glossary.length === 24 && playbooks.length === 6 &&
    workshops.length === 4 && topicRoutes.length === 16 && studySessions.length === 8 &&
    spacedPlans.length === 4 && unitRoutes.length === 4 && reviewLadders.length === 3 && practiceForms.length === 3,
  'library-inventory', 'Native learning library inventory counts do not match the AP CSA Tier-2 4-unit target.',
  { asset: 'learning-library' }
);

const seenKcRationales = new Set();
for (const chapter of chapters) {
  requireCondition(
    chapter.sections.length === 4 && chapter.knowledgeChecks.length === 4 && checkReferences(chapter.references, 3),
    'library-content-structure', 'Chapter must include 4 sections, 4 checks, and >= 3 public references.',
    { asset: 'learning-library', recordId: chapter.id }
  );
  for (const sec of chapter.sections) {
    requireCondition(
      wordCount(sec.content) >= 95 && nativeBlocksAreValid(sec.contentBlocks) &&
        Array.isArray(sec.keyTerms) && sec.keyTerms.length >= 4 &&
        Array.isArray(sec.examples) && sec.examples.length >= 2 &&
        Array.isArray(sec.nonExamples) && sec.nonExamples.length >= 2 &&
        Array.isArray(sec.retrievalPrompts) && sec.retrievalPrompts.length >= 2 &&
        sec.workedDataExample?.rows?.length >= 3,
      'library-content-structure', 'Section must meet full rich-contentBlocks, examples, table, and depth criteria.',
      { asset: 'learning-library', recordId: sec.id }
    );
  }
  for (const ck of chapter.knowledgeChecks) {
    const kcCodes = warningCodes(ck);
    const kcRat = String(ck.rationale || '').trim();
    const lens = (ck.choices || []).map((c) => String(c || '').length);
    const kl = lens[ck.answerIndex] || 0;
    const md = lens.filter((_, i) => i !== ck.answerIndex).reduce((m, v) => Math.max(m, v), 0);
    requireCondition(
      Array.isArray(ck.choices) && ck.choices.length === 4 && new Set(ck.choices.map(normalizeText)).size === 4 &&
        Number.isInteger(ck.answerIndex) && ck.answerIndex >= 0 && ck.answerIndex <= 3 &&
        kcRat.length >= 90 && !seenKcRationales.has(canonical(kcRat)) &&
        md > 0 && kl < md * 1.25 && kcCodes.length === 0,
      'one-best-answer', `Knowledge check failed quality/leakage check (${kcCodes.join(', ') || `rat=${kcRat.length}, kl=${kl}/${md}`}).`,
      { asset: 'learning-library', recordId: ck.id }
    );
    seenKcRationales.add(canonical(kcRat));
  }
}

for (const diag of diagrams) {
  requireCondition(
    diag.originalSpecification === true && diag.essentialVisual === false &&
      Array.isArray(diag.nodes) && diag.nodes.length === 4 &&
      Array.isArray(diag.edges) && diag.edges.length >= 3 &&
      wordCount(diag.altText) >= 8 && wordCount(diag.textEquivalent) >= 16,
    'library-content-structure', 'Diagram specification or accessible text equivalent is incomplete.',
    { asset: 'learning-library', recordId: diag.id }
  );
}

for (const ws of workshops) {
  requireCondition(
    ws.scored === false && ws.automatedGrading === false && ws.officialPrompt === false &&
      wordCount(ws.prompt) >= 24 && Array.isArray(ws.planningChecklist) && ws.planningChecklist.length >= 4 &&
      wordCount(ws.modelOutline) >= 24 && Array.isArray(ws.commonPitfalls) && ws.commonPitfalls.length >= 2,
    'library-content-structure', 'Java FRQ workshop must be unscored, unofficial, and complete.',
    { asset: 'learning-library', recordId: ws.id }
  );
}

// 6. Governance & release boundaries
requireCondition(
  pack.rightsPolicy?.secureCollegeBoardContentUsed === false &&
    pack.rightsPolicy?.copiedOrRephrasedCollegeBoardQuestions === false &&
    pack.rightsPolicy?.copiedCollegeBoardRubricText === false &&
    pack.releaseGates?.releaseEligible === false && library.releaseGates?.releaseEligible === false,
  'rights-boundary', 'Rights policy or release gates are not cleanly closed.'
);
requireCondition(
  pack.expertReviewGate?.status === 'pending' && pack.expertReviewGate?.releaseBlocked === true &&
    library.expertReviewGate?.status === 'pending' && library.expertReviewGate?.releaseBlocked === true,
  'expert-review-boundary', 'Expert review gate must remain pending and release-blocking.'
);
requireCondition(
  pack.accessibilityGate?.essentialVisualItems === 0 && pack.accessibilityGate?.handsFreeContentCompatible === true &&
    library.accessibility?.essentialVisualItems === 0 && library.accessibility?.diagramsRequiredForComprehension === false,
  'accessibility-boundary', 'Pack or library accessibility boundaries are incomplete.'
);

// 7. Text hygiene scan
const packHygiene = scanTextHygiene(pack, 'pack');
const libHygiene = scanTextHygiene(library, 'learning-library');
const totalMojibake = packHygiene.mojibakeHits.length + libHygiene.mojibakeHits.length;
const totalGlued = packHygiene.gluedHits.length + libHygiene.gluedHits.length;
const totalBrokenPunct = packHygiene.brokenPunctHits.length + libHygiene.brokenPunctHits.length;
requireCondition(
  totalMojibake === 0 && totalGlued === 0 && totalBrokenPunct === 0,
  'text-hygiene',
  `Text hygiene scan failed: mojibake=${totalMojibake}, glued=${totalGlued}, brokenPunct=${totalBrokenPunct}.`
);
if (totalMojibake > 0) console.error('Mojibake samples:', [...packHygiene.mojibakeHits, ...libHygiene.mojibakeHits].slice(0, 5));
if (totalGlued > 0) console.error('Glued samples:', [...packHygiene.gluedHits, ...libHygiene.gluedHits].slice(0, 5));
if (totalBrokenPunct > 0) console.error('Broken punct samples:', [...packHygiene.brokenPunctHits, ...libHygiene.brokenPunctHits].slice(0, 5));

// 8. Programmatic Java tracing verification
let verifiedChecks = [];
try {
  verifiedChecks = verifyCsaJavaTracing();
  requireCondition(verifiedChecks.length >= 86, 'quantitative-verification', `Expected >= 86 verified Java tracing routines, got ${verifiedChecks.length}.`);
} catch (err) {
  addFinding('quantitative-verification', err.message);
}

// 9. Blueprint core coverage & integrity check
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

// 10. Deployment parity (when mirrors exist)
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
  'Before public release, obtain independent AP Computer Science A subject-expert, rights, accessibility, production, field-testing, psychometric, and current Fall 2025/2026 4-unit CED review.'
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
  reportId: 'ap-computer-science-a-foundation-qa',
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
    flashcardCount: flashcards.length,
    memoryAidCount: memoryAids.length,
    diagramCount: diagrams.length,
    quickReferenceCount: quickReference.length,
    glossaryTermCount: glossary.length,
    misconceptionPlaybookCount: playbooks.length,
    workshopCount: workshops.length,
    topicDiagnosticRouteCount: topicRoutes.length,
    studySessionCount: studySessions.length,
    spacedReviewPlanCount: spacedPlans.length,
    richLessonPrototypeCount: chapters.filter((ch) => ch.foundationPrototype).length,
    nearDuplicatePairCount: highSimPairs,
    crossPackCspOverlapCount: crossPackOverlaps.length,
    verifiedJavaTracingCheckCount: verifiedChecks.length,
    mojibakeCount: totalMojibake,
    gluedWordCount: totalGlued,
    brokenPunctCount: totalBrokenPunct,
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
    'Independent AP Computer Science A subject-expert review',
    'Independent accessibility and production validation',
    'Rights review and current Fall 2025/2026 4-unit CED/policy reverification',
    'Field testing and psychometric calibration',
  ],
};

writeGeneratedFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(
  `AP Computer Science A foundation QA ${automatedAssessment}: ${items.length} items, ${OFFICIAL_TOPIC_IDS.length}/${OFFICIAL_TOPIC_IDS.length} topics (${blueprintCoverage.topics.coveragePercent}%), ${verifiedChecks.length} verified Java tracing routines, ${chapters.length} chapters (${sections.length} sections), ${findings.length} structural findings.`
);
if (findings.length > 0) {
  console.error('Hard findings:', JSON.stringify(findings.slice(0, 20), null, 2));
  process.exitCode = 1;
}
