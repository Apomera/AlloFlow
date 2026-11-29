#!/usr/bin/env node
'use strict';

// Structural, blueprint, content-hygiene, and Vitest-quality-gate validator for
// the AP Art History Independent Foundation Pilot pack and Learning Library.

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
  APAH_THEMES,
  APAH_SKILLS,
  APAH_UNITS,
  OFFICIAL_TOPIC_IDS,
} = require('./ap_art_history_blueprint.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_art_history_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_art_history_foundation_pilot_learning_library.json');
const deployPackPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_art_history_foundation_pilot.json');
const deployLibraryPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_art_history_foundation_pilot_learning_library.json');
const reportPath = path.join(root, 'test_prep', 'ap_art_history_foundation_pilot_qa.json');
const PRE_MIRROR = process.argv.includes('--pre-mirror');
// Wave 6 cross-pack originality peers (zero overlaps required at Jaccard >= 0.80 or exact match).
const CROSS_PACK_PEERS = [
  ['AP 2-D Art and Design', path.join(root, 'test_prep', 'ap_2d_art_and_design_foundation_pilot.json')],
  ['AP 3-D Art and Design', path.join(root, 'test_prep', 'ap_3d_art_and_design_foundation_pilot.json')],
  ['AP Drawing', path.join(root, 'test_prep', 'ap_drawing_foundation_pilot.json')],
  ['AP World History: Modern', path.join(root, 'test_prep', 'ap_world_history_modern_foundation_pilot.json')],
  ['AP European History', path.join(root, 'test_prep', 'ap_european_history_foundation_pilot.json')],
];

const expectedUnits = APAH_UNITS.map((u) => u.id);
const expectedSkills = APAH_SKILLS.map((s) => s.id);

const signalDefinitions = [
  ['asset-identity', 'Pack/library identity, version, internal-preview state, and companion cross-links are consistent.'],
  ['blueprint-and-unit-coverage', 'All 10 AP Art History CED content areas, all 39 official topics (100% coverage, >= 4 items/topic), 5 big ideas, and all 8 skills (APAHS1-APAHS8) are represented.'],
  ['one-best-answer', 'Every pilot item and inline knowledge check has 4 distinct choices, valid key, balanced A-D distribution, and choice-length parity.'],
  ['substantive-feedback', 'Every item has a unique rationale >= 115 chars and 4 distinct option-specific explanations >= 10 words.'],
  ['learning-alignment', 'Every item resolves to an internal objective, topic, chapter, section route, and art historical thinking skill.'],
  ['library-inventory', 'All native study layers are populated, unique, and match declared summary counts (including flashcards back >= 80 chars).'],
  ['library-content-structure', 'Native chapters, sections, diagrams, flashcards, memory aids, inline checks (zero warningCodes, <= 10% tied-or-longer), and FRQ 1-6 workshops meet full depth invariants.'],
  ['source-and-provenance', 'Reputable public HTTPS references and native-original provenance markers are complete.'],
  ['rights-boundary', 'Restricted College Board content, copied-question, and release flags remain closed pending independent review.'],
  ['accessibility-boundary', 'Text-first, linear-reading-order, hands-free, and non-essential-visual accessibility gates are declared.'],
  ['expert-review-boundary', 'Independent AP Art History subject-expert review remains pending and release-blocking.'],
  ['psychometric-boundary', 'Pilot remains uncalibrated, unreleased, non-predictive, and non-official.'],
  ['text-hygiene', 'Zero ?/U+FFFD mojibake, zero broken punctuation, and zero glued-word defects across pack and library.'],
  ['prompt-originality', 'Zero exact or conservative high-similarity (Jaccard >= 0.82) duplicate prompt pairs exist within the pack, and zero cross-pack overlaps (exact or Jaccard >= 0.80) with AP 2-D, AP 3-D, AP Drawing, AP World History: Modern, and AP European History.'],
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
      const cleaned = value.replace(/\b(U\.S\.|D\.C\.|St\.|Dr\.|Jr\.|Mr\.|Mrs\.|Ms\.|e\.g\.|i\.e\.|vs\.|c\.|Vol\.|V\.1|Ph\.D\.|No\.|Fig\.|J\.M\.W\.|R\.\s*Mutt)/g, '');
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

function checkReferences(records, minimum = 3) {
  return Array.isArray(records) && records.length >= minimum && records.every((url) =>
    validHttpsUrl(url) && ALLOWED_HOSTS.has(new URL(url).hostname.toLowerCase())
  );
}

// 1. Identity & boundaries
requireCondition(
  pack.schemaVersion === 1 && pack.itemSchemaVersion === 2 &&
    pack.id === 'ap-art-history-foundation-pilot' &&
    pack.version === '1.0.0-internal-preview' && pack.status === 'preview' && pack.visibility === 'internal',
  'asset-identity', 'Pack schema, identity, version, or internal-preview state is invalid.'
);
requireCondition(
  library.schemaVersion === 1 && library.librarySchemaVersion === 1 &&
    library.libraryId === 'ap-art-history-foundation-pilot-learning-library' &&
    library.packId === pack.id && library.version === pack.version &&
    library.status === 'preview' && library.visibility === 'internal',
  'asset-identity', 'Learning-library schema, identity, version, or pack link is invalid.', { asset: 'learning-library' }
);
requireCondition(
  pack.learningLibraryUrl === './test_prep/ap_art_history_foundation_pilot_learning_library.json' &&
    pack.nativeQaUrl === './test_prep/ap_art_history_foundation_pilot_qa.json',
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
  'blueprint-and-unit-coverage', 'Pack and library must preserve current public AP Art History blueprint references.'
);

// 2. Units, Themes, Skills, Objectives
const domains = Array.isArray(pack.domains) ? pack.domains : [];
const items = Array.isArray(pack.items) ? pack.items : [];
const chapters = Array.isArray(library.chapters) ? library.chapters : [];
const sections = chapters.flatMap((ch) => Array.isArray(ch.sections) ? ch.sections : []);
const checks = chapters.flatMap((ch) => Array.isArray(ch.knowledgeChecks) ? ch.knowledgeChecks : []);
const objectiveCatalog = Array.isArray(pack.blueprint?.learningObjectiveCatalog) ? pack.blueprint.learningObjectiveCatalog : [];
const objectiveById = new Map(objectiveCatalog.map((obj) => [obj.id, obj]));

requireCondition(
  domains.length === 10 && new Set(domains.map((d) => d.id)).size === 10 &&
    expectedUnits.every((u) => domains.some((d) => d.id === u)) &&
    Math.abs(domains.reduce((sum, d) => sum + Number(d.weight || 0), 0) - 1) < 1e-10,
  'blueprint-and-unit-coverage', 'Exactly 10 unique AP Art History content areas with weights summing to 1.0 are required.'
);
for (const unitId of expectedUnits) {
  const domain = domains.find((d) => d.id === unitId);
  requireCondition(
    domain && Number(domain.itemCount) >= 18,
    'blueprint-and-unit-coverage', `${unitId} must have >= 18 items.`, { recordId: unitId }
  );
}
requireCondition(
  Array.isArray(pack.blueprint?.themes) && pack.blueprint.themes.length === 5 &&
    Array.isArray(pack.blueprint?.skills) && pack.blueprint.skills.length === 8,
  'blueprint-and-unit-coverage', 'All 5 Big Ideas and all 8 Art Historical Thinking Skills (APAHS1-APAHS8) must be declared.'
);
requireCondition(
  objectiveCatalog.length === OFFICIAL_TOPIC_IDS.length && new Set(objectiveCatalog.map((o) => o.id)).size === OFFICIAL_TOPIC_IDS.length &&
    objectiveCatalog.every((o) => o.status === 'internal-remediation-route' && o.releaseEligible === false &&
      expectedUnits.includes(o.domainId) && Array.isArray(o.practiceIds) && o.practiceIds.length >= 1),
  'learning-alignment', `All ${OFFICIAL_TOPIC_IDS.length} unit topic remediation objectives must be declared cleanly.`
);

// 3. Item-level validation
const answerCounts = countBy(items, (i) => i.answerIndex);
const unitCounts = countBy(items, (i) => i.domainId);
const skillCounts = countBy(items, (i) => i.practiceId);

requireCondition(items.length === 340 && new Set(items.map((i) => i.id)).size === 340, 'asset-identity', 'AP Art History pack must contain 340 uniquely identified items.');
requireCondition(expectedUnits.every((u) => unitCounts[u] >= 18), 'blueprint-and-unit-coverage', 'Every AP Art History content area must have >= 18 items.');
const missingSkills = expectedSkills.filter((s) => !skillCounts[s]);
requireCondition(missingSkills.length === 0, 'blueprint-and-unit-coverage', `All 8 Art Historical Thinking Skills (APAHS1-APAHS8) must be represented; missing: ${missingSkills.join(', ')}`);
requireCondition(
  answerCounts[0] === 85 && answerCounts[1] === 85 && answerCounts[2] === 85 && answerCounts[3] === 85,
  'one-best-answer', 'Answer keys must be balanced 85/85/85/85 across A-D.'
);
requireCondition(
  Array.isArray(pack.sections) && pack.sections.length === 68 &&
    pack.sections.every((sec) => Array.isArray(sec.itemIds) && sec.itemIds.length === 5),
  'asset-identity', 'Pack must expose 68 complete five-item banks.'
);

const ratCounts = new Map();
const crCounts = new Map();
for (const it of items) {
  const rk = canonical(it.rationale || '');
  ratCounts.set(rk, (ratCounts.get(rk) || 0) + 1);
  for (const cr of it.choiceRationales || []) {
    const ck = canonical(cr);
    crCounts.set(ck, (crCounts.get(ck) || 0) + 1);
  }
}

const prompts = [];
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
    /^ap-ah-u(?:10|[1-9])-\d{3}$/.test(recordId) && item.templateVersion === 1 && item.itemSchemaVersion === 2 &&
      item.type === 'single-choice' && normalizeText(item.prompt).length >= 24 && choices.length === 4 &&
      new Set(normalizedChoices).size === 4 && choices.every((c) => normalizeText(c).length >= 2) &&
      Number.isInteger(item.answerIndex) && item.answerIndex >= 0 && item.answerIndex <= 3,
    'one-best-answer', 'Item must have a substantive prompt, 4 distinct options, and valid answerIndex 0-3.', { recordId }
  );
  requireCondition(
    expectedUnits.includes(item.domainId) && item.unitId === item.domainId &&
      Array.isArray(item.topicIds) && item.topicIds.length === 1 && OFFICIAL_TOPIC_IDS.includes(item.topicIds[0]) &&
      expectedSkills.includes(item.practiceId) && Array.isArray(item.practiceIds) && item.practiceIds.includes(item.practiceId) &&
      Array.isArray(item.skillIds) && item.skillIds.includes(item.practiceId),
    'learning-alignment', 'Item unit/domain, topicId, or skill metadata is incomplete.', { recordId }
  );
  requireCondition(
    String(item.rationale || '').trim().length >= 115 && wordCount(item.rationale) >= 15 &&
      (ratCounts.get(canonical(item.rationale || '')) || 0) === 1 &&
      choiceRationales.length === 4 && new Set(normalizedChoiceRationales).size === 4 &&
      choiceRationales.every((t) => wordCount(t) >= 10 && (crCounts.get(canonical(t)) || 0) <= 3),
    'substantive-feedback', `Item must have unique rationale >= 115 chars / >= 15 words (got ${String(item.rationale || '').trim().length}c / ${wordCount(item.rationale)}w) and 4 distinct non-boilerplate choiceRationales >= 10 words.`, { recordId }
  );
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
requireCondition(nearDuplicatePairs.length === 0, 'prompt-originality', `Detected ${nearDuplicatePairs.length} duplicate or high-similarity prompt pairs.`);

// 4b. Cross-pack originality scan vs AP 2-D, AP 3-D, AP Drawing, AP World History: Modern, AP European History
const crossPackOverlaps = [];
const crossPackPeerSummary = [];
for (const [peerLabel, peerPath] of CROSS_PACK_PEERS) {
  if (!fs.existsSync(peerPath)) { crossPackPeerSummary.push({ peer: peerLabel, status: 'missing', items: 0, maxSimilarity: null }); continue; }
  const peerItems = JSON.parse(fs.readFileSync(peerPath, 'utf8')).items || [];
  const peerNorms = new Map(peerItems.map((it) => [normalizeText(it.prompt), it.id]));
  let maxSim = 0;
  for (const it of prompts) {
    const norm = normalizeText(it.prompt);
    if (peerNorms.has(norm)) crossPackOverlaps.push({ peer: peerLabel, left: it.id, right: peerNorms.get(norm), similarity: 1 });
    for (const peer of peerItems) {
      const sim = jaccardSimilarity(it.prompt, peer.prompt);
      if (sim > maxSim) maxSim = sim;
      if (sim >= 0.80) crossPackOverlaps.push({ peer: peerLabel, left: it.id, right: peer.id, similarity: Number(sim.toFixed(3)) });
    }
  }
  crossPackPeerSummary.push({ peer: peerLabel, status: 'checked', items: peerItems.length, maxSimilarity: Number(maxSim.toFixed(3)) });
}
requireCondition(crossPackOverlaps.length === 0, 'prompt-originality', `Detected ${crossPackOverlaps.length} cross-pack prompt overlaps: ${JSON.stringify(crossPackOverlaps.slice(0, 5))}`);
requireCondition(crossPackPeerSummary.every((p) => p.status === 'checked'), 'prompt-originality', `Cross-pack peer packs missing: ${crossPackPeerSummary.filter((p) => p.status !== 'checked').map((p) => p.peer).join(', ')}`);

// 5. Text hygiene scan
const packHygiene = scanTextHygiene(pack, 'pack');
const libHygiene = scanTextHygiene(library, 'learning-library');
const allMojibake = [...packHygiene.mojibakeHits, ...libHygiene.mojibakeHits];
const allGlued = [...packHygiene.gluedHits, ...libHygiene.gluedHits];
const allBrokenPunct = [...packHygiene.brokenPunctHits, ...libHygiene.brokenPunctHits];
requireCondition(allMojibake.length === 0, 'text-hygiene', `Detected ${allMojibake.length} mojibake/? defects: ${JSON.stringify(allMojibake.slice(0, 3))}`);
requireCondition(allGlued.length === 0, 'text-hygiene', `Detected ${allGlued.length} glued-word defects: ${JSON.stringify(allGlued.slice(0, 3))}`);
requireCondition(allBrokenPunct.length === 0, 'text-hygiene', `Detected ${allBrokenPunct.length} broken-punctuation defects: ${JSON.stringify(allBrokenPunct.slice(0, 3))}`);

// 6. Learning library inventory, uniqueness, and Vitest quality-gate checks
const diagrams = Array.isArray(library.diagrams) ? library.diagrams : [];
const diagramPlacements = Array.isArray(library.diagramPlacements) ? library.diagramPlacements : [];
const diagramIds = new Set(diagrams.map((d) => d.id));
const sectionIdSet = new Set(sections.map((s) => s.id));
const workshops = Array.isArray(library.constructedResponseWorkshops) ? library.constructedResponseWorkshops : [];
const flashcards = Array.isArray(library.flashcards) ? library.flashcards : [];
const memoryAids = Array.isArray(library.memoryAids) ? library.memoryAids : [];

requireCondition(
  chapters.length === 10 && sections.length === 30 && checks.length === 30 &&
    flashcards.length === 30 && memoryAids.length === 10 &&
    diagrams.length === 10 && diagramPlacements.length === 10 &&
    Array.isArray(library.quickReference) && library.quickReference.length === 10 &&
    Array.isArray(library.glossary) && library.glossary.length === 40 &&
    Array.isArray(library.misconceptionFamilies) && library.misconceptionFamilies.length === 6 &&
    Array.isArray(library.misconceptionRemediationPlaybooks) && library.misconceptionRemediationPlaybooks.length === 6 &&
    workshops.length === 6 &&
    Array.isArray(library.topicDiagnosticRoutes) && library.topicDiagnosticRoutes.length === 30 &&
    Array.isArray(library.studySessionPlans) && library.studySessionPlans.length === 10 &&
    Array.isArray(library.spacedReviewPlans) && library.spacedReviewPlans.length === 10 &&
    Array.isArray(library.unitReviewRoutes) && library.unitReviewRoutes.length === 10 &&
    Array.isArray(library.reviewLadders) && library.reviewLadders.length === 3 &&
    Array.isArray(library.practiceForms) && library.practiceForms.length === 3 &&
    library.summary?.chapters === 10 && library.summary?.sections === 30 && library.summary?.knowledgeChecks === 30 &&
    library.summary?.flashcards === 30 && library.summary?.memoryAids === 10 && library.summary?.diagrams === 10 &&
    library.summary?.diagramPlacements === 10 && library.summary?.constructedResponseWorkshops === 6 &&
    library.summary?.glossaryTerms === 40 && library.summary?.quickReferenceCards === 10 &&
    library.summary?.misconceptionPlaybooks === 6 && library.summary?.studySessions === 10,
  'library-inventory', 'Native AP Art History learning library inventory does not match declared counts.', { asset: 'learning-library' }
);

const expectedFrqTags = ['FRQ 1:', 'FRQ 2:', 'FRQ 3:', 'FRQ 4:', 'FRQ 5:', 'FRQ 6:'];
requireCondition(
  expectedFrqTags.every((tag) => workshops.some((w) => String(w.taskType || '').startsWith(tag))),
  'library-content-structure', 'Workshops must cover all 6 official AP Art History FRQ tasks (FRQ 1-6).', { asset: 'learning-library' }
);

// Inline knowledge check quality-gate parity (strict <= 10% tied-or-longer as specified in #72)
const kcPromptSet = new Set();
const kcRatSet = new Set();
const kcAnsDist = [0, 0, 0, 0];
let kcTiedOrLonger = 0;
for (const ck of checks) {
  const codes = warningCodes(ck);
  requireCondition(codes.length === 0, 'library-content-structure', `Inline check ${ck.id} triggered warningCodes: ${codes.join(', ')}`, { asset: 'learning-library', recordId: ck.id });
  const kl = String(ck.choices[ck.answerIndex] || '').length;
  const md = Math.max(...ck.choices.filter((_, i) => i !== ck.answerIndex).map((c) => String(c || '').length));
  if (kl >= md) kcTiedOrLonger += 1;
  requireCondition(kl < md * 1.25, 'one-best-answer', `Inline check ${ck.id} choice-length parity violated (${kl} vs ${md}).`, { asset: 'learning-library', recordId: ck.id });
  const ratText = String(ck.rationale || '').trim();
  requireCondition(ratText.length >= 90, 'substantive-feedback', `Inline check ${ck.id} rationale < 90 chars (${ratText.length}).`, { asset: 'learning-library', recordId: ck.id });
  const cp = canonical(ck.prompt);
  const cr = canonical(ratText);
  requireCondition(!kcPromptSet.has(cp) && !kcRatSet.has(cr), 'library-content-structure', `Duplicate inline check prompt or rationale at ${ck.id}.`, { asset: 'learning-library', recordId: ck.id });
  kcPromptSet.add(cp);
  kcRatSet.add(cr);
  kcAnsDist[ck.answerIndex] += 1;
}
requireCondition(
  kcAnsDist[0] === 8 && kcAnsDist[1] === 8 && kcAnsDist[2] === 7 && kcAnsDist[3] === 7,
  'one-best-answer', `Inline knowledge check answer balance must be [8,8,7,7], got ${JSON.stringify(kcAnsDist)}.`, { asset: 'learning-library' }
);
requireCondition(
  kcTiedOrLonger / checks.length <= 0.10,
  'one-best-answer', `Too many inline checks have key >= longest distractor (${kcTiedOrLonger}/${checks.length}, require <= 10%).`, { asset: 'learning-library' }
);

// Flashcards (back >= 80 chars), memory aids, sections, and workshops uniqueness checks
requireCondition(
  new Set(flashcards.map((c) => canonical(c.front))).size === flashcards.length &&
    new Set(flashcards.map((c) => canonical(c.back))).size === flashcards.length &&
    flashcards.every((c) => String(c.back || '').trim().length >= 80),
  'library-inventory', 'Flashcards must have 100% unique fronts, unique backs, and back length >= 80 chars.', { asset: 'learning-library' }
);
requireCondition(
  new Set(memoryAids.map((m) => canonical(m.content))).size === memoryAids.length,
  'library-inventory', 'All memory aids must be 100% unique.', { asset: 'learning-library' }
);
for (const field of ['keyTerms', 'examples', 'commonMisconceptions', 'workedDataExample', 'retrievalPrompts', 'transferMove']) {
  const uniq = new Set(sections.map((s) => JSON.stringify(s[field]))).size;
  requireCondition(uniq === sections.length, 'library-content-structure', `Section field ${field} must be 100% unique across all 30 sections.`, { asset: 'learning-library' });
}
for (const field of ['prompt', 'taskParts', 'planningFrame', 'successCriteria', 'commonPitfalls', 'sampleOutline']) {
  const uniq = new Set(workshops.map((w) => JSON.stringify(w[field]))).size;
  requireCondition(uniq === workshops.length, 'library-content-structure', `Workshop field ${field} must be 100% unique across all 6 workshops.`, { asset: 'learning-library' });
}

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
  chapters.every((ch, idx) => ch.id === `ap-ah-ch-${String(idx + 1).padStart(2, '0')}` &&
    expectedUnits.includes(ch.domainId) && ch.sections?.length === 3 && ch.knowledgeChecks?.length === 3 &&
    ch.contentComplete === true && ch.foundationPrototype === true && ch.releaseEligible === false &&
    checkReferences(ch.references, 3) &&
    ch.sections.every((sec) => sec.contentComplete === true && nativeBlocksAreValid(sec.contentBlocks) &&
      Array.isArray(sec.examples) && sec.examples.length >= 2 &&
      Array.isArray(sec.nonExamples) && sec.nonExamples.length >= 2 &&
      Array.isArray(sec.commonMisconceptions) && sec.commonMisconceptions.length >= 1 &&
      Array.isArray(sec.retrievalPrompts) && sec.retrievalPrompts.length >= 3 &&
      Boolean(sec.transferMove) && sec.workedDataExample?.rows?.length >= 3)),
  'library-content-structure', 'Every AP Art History chapter and all 30 sections must satisfy full rich native lesson invariants.', { asset: 'learning-library' }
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
    'library-content-structure', `${ws.id} failed AP Art History FRQ workshop depth or boundary check.`, { asset: 'learning-library', recordId: ws.id }
  );
}
requireCondition(
  Array.isArray(library.sourceCatalog) && library.sourceCatalog.length >= 7 &&
    library.sourceCatalog.every((s) => validHttpsUrl(s.url) && ALLOWED_HOSTS.has(new URL(s.url).hostname.toLowerCase())),
  'source-and-provenance', 'Learning-library source catalog is incomplete or contains an unapproved host.', { asset: 'learning-library' }
);
requireCondition(
  library.rightsPolicy?.secureCollegeBoardContentUsed === false &&
    library.rightsPolicy?.copiedOrRephrasedCollegeBoardQuestions === false &&
    library.accessibility?.independentReviewStatus === 'pending' &&
    library.expertReviewGate?.status === 'pending' &&
    library.releaseGates?.releaseEligible === false &&
    library.contentMigration?.richLessonPrototypes === 10,
  'rights-boundary', 'Learning-library rights, accessibility, expert, release, or migration boundaries regressed.', { asset: 'learning-library' }
);

// 7. Blueprint core coverage check
const blueprintCoverage = buildApBlueprintCoverage({ pack, library });
requireCondition(
  blueprintCoverage.gaps.length === 0 &&
    blueprintCoverage.emptyLibraryLayers.length === 0 &&
    blueprintCoverage.crossReferences.unresolvedCount === 0 &&
    blueprintCoverage.testWiseness.advisories.length === 0 &&
    blueprintCoverage.topics.coveragePercent === 100 &&
    blueprintCoverage.topics.minItemsPerDeclaredTopic >= 4,
  'blueprint-core-integrity',
  `Blueprint core check failed: gaps=${JSON.stringify(blueprintCoverage.gaps)}, emptyLayers=${JSON.stringify(blueprintCoverage.emptyLibraryLayers)}, unresolvedRefs=${blueprintCoverage.crossReferences.unresolvedCount}, advisories=${JSON.stringify(blueprintCoverage.testWiseness.advisories)}, topicCoverage=${blueprintCoverage.topics.coveragePercent}%, minItemsPerTopic=${blueprintCoverage.topics.minItemsPerDeclaredTopic}`
);

// 8. Deployment mirror parity (non-blocking pre-manifest)
function inspectParity(assetName, sourceAsset, deployPath) {
  if (!fs.existsSync(deployPath)) {
    return { asset: assetName, status: 'not-present-prebuild', blocking: false, sourceSha256: sourceAsset.sha256, deploySha256: null };
  }
  const deployBytes = fs.readFileSync(deployPath);
  const deploySha256 = crypto.createHash('sha256').update(deployBytes).digest('hex');
  const matches = deploySha256 === sourceAsset.sha256;
  if (!matches && PRE_MIRROR) {
    return { asset: assetName, status: 'pending-mirror', blocking: false, sourceSha256: sourceAsset.sha256, deploySha256 };
  }
  if (!matches) addFinding('deployment-parity', `${assetName} deployment mirror is not byte-identical to source.`);
  return { asset: assetName, status: matches ? 'pass' : 'mismatch', blocking: !matches, sourceSha256: sourceAsset.sha256, deploySha256 };
}

const deploymentParity = [
  inspectParity('pack', packAsset, deployPackPath),
  inspectParity('learning-library', libraryAsset, deployLibraryPath),
];

addAdvisory(
  'independent-human-review',
  'Before public release, obtain independent AP Art History subject-expert, visual-accessibility, rights, production, field-testing, psychometric, and current-CED review.'
);

const checksBySignal = new Map(signalDefinitions.map(([id]) => [id, { id, status: 'pass', findingCount: 0 }]));
for (const finding of findings) {
  const signal = checksBySignal.get(finding.check);
  if (signal) { signal.status = 'fail'; signal.findingCount += 1; }
}

const automatedAssessment = findings.length === 0 ? 'pass' : 'fail';
const generatedAt = /^\d{4}-\d{2}-\d{2}$/.test(String(pack.blueprint?.lastVerifiedAt || ''))
  ? `${pack.blueprint.lastVerifiedAt}T00:00:00.000Z` : '2026-11-27T00:00:00.000Z';

const report = {
  blueprintCoverage,
  reportId: 'ap-art-history-foundation-qa',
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
    minItemsPerDeclaredTopic: blueprintCoverage.topics.minItemsPerDeclaredTopic,
    unitCounts,
    skillCounts,
    skillCountCovered: Object.keys(skillCounts).length,
    answerCounts: { A: Number(answerCounts[0] || 0), B: Number(answerCounts[1] || 0), C: Number(answerCounts[2] || 0), D: Number(answerCounts[3] || 0) },
    chapterCount: chapters.length,
    sectionCount: sections.length,
    knowledgeCheckCount: checks.length,
    kcAnswerDist: kcAnsDist,
    kcTiedOrLongerCount: kcTiedOrLonger,
    flashcardCount: flashcards.length,
    minFlashcardBackChars: Math.min(...flashcards.map((c) => String(c.back || '').trim().length)),
    memoryAidCount: memoryAids.length,
    diagramCount: diagrams.length,
    quickReferenceCount: library.quickReference?.length || 0,
    glossaryTermCount: library.glossary?.length || 0,
    misconceptionPlaybookCount: library.misconceptionRemediationPlaybooks?.length || 0,
    workshopCount: workshops.length,
    topicDiagnosticRouteCount: library.topicDiagnosticRoutes?.length || 0,
    studySessionCount: library.studySessionPlans?.length || 0,
    spacedReviewPlanCount: library.spacedReviewPlans?.length || 0,
    unitReviewRouteCount: library.unitReviewRoutes?.length || 0,
    reviewLadderCount: library.reviewLadders?.length || 0,
    practiceFormCount: library.practiceForms?.length || 0,
    richLessonPrototypeCount: chapters.filter((ch) => ch.foundationPrototype).length,
    nearDuplicatePairCount: nearDuplicatePairs.length,
    crossPackOverlapCount: crossPackOverlaps.length,
    crossPackPeers: crossPackPeerSummary,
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
    'Independent AP Art History subject-expert review',
    'Independent visual-accessibility and production validation',
    'Rights review and current-CED/policy reverification',
    'Field testing and psychometric calibration',
  ],
};

writeGeneratedFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(
  `AP Art History foundation QA ${automatedAssessment}: ${items.length} items, ${Object.keys(skillCounts).length}/8 skills, ${OFFICIAL_TOPIC_IDS.length}/${OFFICIAL_TOPIC_IDS.length} topics (min ${blueprintCoverage.topics.minItemsPerDeclaredTopic}/topic), ${chapters.length} chapters (${sections.length} sections), ${kcTiedOrLonger}/${checks.length} KC tied-or-longer, ${findings.length} structural findings.`
);
if (findings.length) {
  console.error('Hard findings:', JSON.stringify(findings.slice(0, 25), null, 2));
  process.exitCode = 1;
}
