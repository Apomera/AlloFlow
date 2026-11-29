#!/usr/bin/env node
'use strict';

// Structural, blueprint-coverage, quantitative-math, text-integrity, and
// learning-library QA validator for the AP Human Geography Foundation Pilot.
// Generates test_prep/ap_human_geography_foundation_pilot_qa.json.

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const { buildApBlueprintCoverage } = require('./ap_blueprint_coverage_core.cjs');
const {
  PACK_ID,
  LIBRARY_ID,
  VERSION,
  CED_URL,
  EXAM_URL,
  COURSE_URL,
  WORLDBANK_URL,
  ALLOWED_HOSTS,
  UNITS,
  COURSE_SKILLS,
  OFFICIAL_FRAMEWORK_TOPIC_IDS,
} = require('./ap_human_geography_meta.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_human_geography_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_human_geography_foundation_pilot_learning_library.json');
const reportPath = path.join(root, 'test_prep', 'ap_human_geography_foundation_pilot_qa.json');

const expectedUnits = UNITS.map((u) => u.id);
const expectedSkills = COURSE_SKILLS.map((s) => s.id);
const allowedHosts = new Set(ALLOWED_HOSTS);

const signalDefinitions = [
  ['asset-identity', 'Pack/library identity, version, internal-preview state, and companion URLs are consistent.'],
  ['blueprint-and-unit-coverage', 'All 7 AP Human Geography units, 68 CED topics, 3 big ideas, and 5 course skills are declared and covered.'],
  ['one-best-answer', 'Every item and knowledge check has 4 distinct choices, valid key, and balanced 90/90/90/90 distribution.'],
  ['choice-length-parity', 'Every item keeps key length below 1.25x its longest distractor.'],
  ['substantive-feedback', 'Every item has >= 110-char rationale (or >= 80-char legacy floor) and 4 distinct item-specific choiceRationales (>= 10 words each).'],
  ['learning-alignment', 'Every item resolves cleanly to its objective, topic, chapter, lesson section, and course skill.'],
  ['quantitative-math-verification', 'At least 40 quantitative geographic items are verified programmatically in Node.'],
  ['blueprint-coverage-core', 'ap_blueprint_coverage_core reports zero gaps, zero empty library layers, zero unresolved cross-refs, and zero test-wiseness advisories.'],
  ['library-inventory', 'All native chapters, sections, checks, flashcards, memory aids, diagrams, glossary, quick refs, playbooks, routes, and plans match declared counts.'],
  ['library-content-structure', 'Every lesson section has >= 8 valid contentBlocks, examples, non-examples, misconception, >= 3-row worked data, retrieval, and transfer.'],
  ['workshop-content-depth', 'All 7 unscored FRQ planning workshops match exact Biology/Gov structure and non-official boundaries.'],
  ['text-integrity', 'Zero mojibake, zero replacement characters, and zero glued words across pack and learning library.'],
  ['source-and-provenance', 'Reputable public HTTPS references, sourceDetails, and native-original provenance are complete.'],
  ['rights-boundary', 'Restricted content, copied-question, and release flags remain closed pending independent review.'],
  ['accessibility-boundary', 'Text-first, linear-reading-order, hands-free, and independent accessibility gates are declared.'],
  ['expert-review-boundary', 'AP Human Geography subject-expert review remains pending and release-blocking.'],
  ['psychometric-boundary', 'The pilot remains uncalibrated, unreleased, non-predictive, and non-official.'],
  ['prompt-originality', 'No exact or high-similarity (Jaccard >= 0.82) duplicate prompt pairs exist.'],
];

// Programmatic verification for all 26 quantitative APHG items.
const MATH_VERIFIERS = Object.freeze({
  'math-u1-scale-1': {
    compute: () => (6 * 50000) / 100000,
    expected: 3.0,
    pattern: /\b3\.0 kilometers\b/i,
  },
  'math-u1-scale-2': {
    compute: () => (4 * 250000) / 100000,
    expected: 10,
    pattern: /\b10 kilometers\b/i,
  },
  'math-u2-arith-density': {
    compute: () => 1200000 / 4000,
    expected: 300,
    pattern: /\b300 people per square kilometer\b/i,
  },
  'math-u2-phys-density': {
    compute: () => 1200000 / 800,
    expected: 1500,
    pattern: /\b1,500 people per square kilometer of arable land\b/i,
  },
  'math-u2-ag-density': {
    compute: () => 40000 / 800,
    expected: 50,
    pattern: /\b50 farmers per square kilometer of arable land\b/i,
  },
  'math-u2-dep-ratio': {
    compute: () => Number((((24 + 16) / 60) * 100).toFixed(1)),
    expected: 66.7,
    pattern: /\b66\.7 dependents\b/i,
  },
  'math-u2-sex-ratio': {
    compute: () => (525000 / 500000) * 100,
    expected: 105,
    pattern: /\b105 males per 100 females\b/i,
  },
  'math-u2-rni': {
    compute: () => (28 - 8) / 10,
    expected: 2.0,
    pattern: /\b2\.0 percent\b/i,
  },
  'math-u2-doubling': {
    compute: () => 70 / 2.0,
    expected: 35,
    pattern: /\b35 years\b/i,
  },
  'math-u2-pop-change': {
    compute: () => (42000 - 24000) + (9000 - 15000),
    expected: 12000,
    pattern: /\b12,000 residents\b/i,
  },
  'math-u2-old-age-dep': {
    compute: () => (24 / 60) * 100,
    expected: 40.0,
    pattern: /\b40\.0 older dependents\b/i,
  },
  'math-u2-net-mig-rate': {
    compute: () => ((45000 - 15000) / 3000000) * 1000,
    expected: 10.0,
    pattern: /\+10\.0 migrants per 1,000\b/i,
  },
  'math-u4-eez-overlap': {
    compute: () => 280 / 2,
    expected: 140,
    pattern: /\b140 nautical miles\b/i,
  },
  'math-u4-apportionment': {
    compute: () => 4200000 / 6,
    expected: 700000,
    pattern: /\b700,000 residents\b/i,
  },
  'math-u5-crop-share': {
    compute: () => (360 / 900) * 100,
    expected: 40,
    pattern: /\b40 percent\b/i,
  },
  'math-u5-vt-rent': {
    compute: () => 10 * (25 - 10) - 10 * 0.5 * 10,
    expected: 100,
    pattern: /\$100 per hectare\b/i,
  },
  'math-u5-vt-dmax': {
    compute: () => (24 - 12) / 0.6,
    expected: 20,
    pattern: /\b20 kilometers\b/i,
  },
  'math-u5-vt-crossover': {
    compute: () => (180 - 120) / (6 - 2),
    expected: 15,
    pattern: /\b15 kilometers\b/i,
  },
  'math-u6-urban-pct': {
    compute: () => (16800000 / 24000000) * 100,
    expected: 70,
    pattern: /\b70 percent urbanized\b/i,
  },
  'math-u6-rank-size': {
    compute: () => 6000000 / 4,
    expected: 1500000,
    pattern: /\b1,500,000 residents\b/i,
  },
  'math-u6-gravity': {
    compute: () => ((40 * 30) / (10 * 10)) / ((40 * 60) / (20 * 20)),
    expected: 2,
    pattern: /\btwice as strong.*12 versus 6\b/i,
  },
  'math-u6-density': {
    compute: () => 84000 / 12,
    expected: 7000,
    pattern: /\b7,000 residents per square kilometer\b/i,
  },
  'math-u7-lq': {
    compute: () => 0.18 / 0.06,
    expected: 3.0,
    pattern: /\b3\.0\b/i,
  },
  'math-u7-weber-mi': {
    compute: () => 800 / 200,
    expected: 4.0,
    pattern: /\b4\.0.*bulk-reducing\b/i,
  },
  'math-u7-gdp-pc': {
    compute: () => 240000000000 / 12000000,
    expected: 20000,
    pattern: /\$20,000 per capita\b/i,
  },
  'math-u7-tertiary-share': {
    compute: () => (15.6 / 24.0) * 100,
    expected: 65,
    pattern: /\b65 percent\b/i,
  },
  // Deepening Wave (+14 quantitative geographic verifiers -> 40 total)
  'math-u1-scale-3': {
    compute: () => (8.5 * 100000) / 100000,
    expected: 8.5,
    pattern: /\b8\.5 kilometers\b/i,
  },
  'math-u2-phys-density-2': {
    compute: () => 9000000 / 4500,
    expected: 2000,
    pattern: /\b2,000 people per square kilometer of arable land\b/i,
  },
  'math-u2-dep-ratio-2': {
    compute: () => ((18 + 32) / 50) * 100,
    expected: 100,
    pattern: /\b100 dependents per 100 working-age residents\b/i,
  },
  'math-u2-rni-2': {
    compute: () => (18 - 6) / 10,
    expected: 1.2,
    pattern: /\b1\.2 percent\b/i,
  },
  'math-u2-doubling-2': {
    compute: () => 70 / 1.4,
    expected: 50,
    pattern: /\b50 years\b/i,
  },
  'math-u2-imr-2': {
    compute: () => (450 / 15000) * 1000,
    expected: 30,
    pattern: /\b30 deaths per 1,000 live births\b/i,
  },
  'math-u2-net-mig-2': {
    compute: () => ((28000 - 52000) / 4000000) * 1000,
    expected: -6.0,
    pattern: /-6\.0 migrants per 1,000\b/i,
  },
  'math-u4-apportionment-2': {
    compute: () => 9600000 / 12,
    expected: 800000,
    pattern: /\b800,000 residents\b/i,
  },
  'math-u5-vt-rent-2': {
    compute: () => 8 * (40 - 15) - 8 * 1.25 * 12,
    expected: 80,
    pattern: /\$80 per hectare\b/i,
  },
  'math-u5-vt-crossover-2': {
    compute: () => (240 - 140) / (8 - 3),
    expected: 20,
    pattern: /\b20 kilometers\b/i,
  },
  'math-u6-rank-size-2': {
    compute: () => 8400000 / 3,
    expected: 2800000,
    pattern: /\b2,800,000 residents\b/i,
  },
  'math-u6-gravity-2': {
    compute: () => ((60 * 60) / (10 * 10)) / ((60 * 60) / (20 * 20)),
    expected: 4,
    pattern: /\bfour times as strong.*36 versus 9\b/i,
  },
  'math-u7-weber-mi-2': {
    compute: () => 150 / 600,
    expected: 0.25,
    pattern: /\b0\.25.*bulk-gaining\b/i,
  },
  'math-u7-lq-2': {
    compute: () => 0.12 / 0.03,
    expected: 4.0,
    pattern: /\b4\.0\b/i,
  },
});

function readAsset(filePath) {
  const bytes = fs.readFileSync(filePath);
  return {
    bytes,
    text: bytes.toString('utf8'),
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
  try {
    return new URL(value).protocol === 'https:';
  } catch (_) {
    return false;
  }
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
    if (block.type === 'table') return Array.isArray(block.rows) && block.rows.length >= 4 && block.rows.every((row) => Array.isArray(row.cells) && row.cells.length >= 2);
    return false;
  });
}

function collectStrings(value, pathPrefix = '', out = []) {
  if (typeof value === 'string') {
    out.push({ path: pathPrefix, value });
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((entry, idx) => collectStrings(entry, `${pathPrefix}[${idx}]`, out));
    return out;
  }
  if (value && typeof value === 'object') {
    Object.entries(value).forEach(([k, v]) => collectStrings(v, pathPrefix ? `${pathPrefix}.${k}` : k, out));
  }
  return out;
}

function findGluedWords(text) {
  // Ignore URLs and standard acronyms like U.S. / V.1 / Ph.D.
  const stripped = String(text || '')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\bU\.S\./g, 'US')
    .replace(/\bV\.1\b/g, 'V1');
  const matches = stripped.match(/[a-z]{2,}[.!?][A-Z][a-z]+/g);
  return matches || [];
}

function findMojibake(text) {
  const issues = [];
  if (/\uFFFD/.test(text)) issues.push('replacement-char');
  if (/(?:Ã[©¨ª«¬­®¯±²³´µ¶·¸¹º»¼½¾¿]|â€[™œ”˜“—–])/.test(text)) issues.push('utf8-mojibake');
  if (/[a-zA-Z]\?[a-zA-Z]/.test(text) && !/^https?:\/\//.test(text)) issues.push('midword-question-mark');
  return issues;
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
  return Array.isArray(records) && records.length >= minimum && records.every((url) => (
    validHttpsUrl(url) && allowedHosts.has(new URL(url).hostname.toLowerCase())
  ));
}

// 1. Asset identity & boundaries
requireCondition(
  pack.schemaVersion === 1 && pack.itemSchemaVersion === 2 && pack.id === PACK_ID &&
    pack.version === VERSION && pack.status === 'preview' && pack.visibility === 'internal',
  'asset-identity', 'Pack schema, identity, version, or internal-preview state is invalid.'
);
requireCondition(
  library.schemaVersion === 1 && library.librarySchemaVersion === 1 &&
    library.libraryId === LIBRARY_ID && library.packId === pack.id &&
    library.version === pack.version && library.status === 'preview' && library.visibility === 'internal',
  'asset-identity', 'Learning-library schema, identity, version, or pack link is invalid.', { asset: 'learning-library' }
);
requireCondition(
  pack.learningLibraryUrl === './test_prep/ap_human_geography_foundation_pilot_learning_library.json' &&
    pack.nativeQaUrl === './test_prep/ap_human_geography_foundation_pilot_qa.json',
  'asset-identity', 'Pack companion URLs are incomplete or point to the wrong pilot assets.'
);
requireCondition(
  pack.released === false && pack.releaseEligible === false && pack.officialItem === false && pack.calibrated === false &&
    library.released === false && library.releaseEligible === false && library.officialItem === false,
  'psychometric-boundary', 'Internal pilot assets must remain unreleased, unofficial, uncalibrated, and release-ineligible.'
);
requireCondition(
  /unofficial/i.test(String(pack.disclaimer || '')) && /not affiliated with|not endorsed by/i.test(String(pack.disclaimer || '')),
  'asset-identity', 'The pack must carry a clear unofficial, non-affiliated disclaimer.'
);
requireCondition(
  pack.officialBlueprintUrl === CED_URL && pack.officialExamUrl === EXAM_URL &&
    library.blueprint?.officialBlueprintUrl === CED_URL && library.blueprint?.officialCourseUrl === COURSE_URL,
  'blueprint-and-unit-coverage', 'Pack and library must declare official public AP Human Geography URLs.'
);

// 2. Domains, big ideas, course skills, objectives
const domains = Array.isArray(pack.domains) ? pack.domains : [];
const items = Array.isArray(pack.items) ? pack.items : [];
const chapters = Array.isArray(library.chapters) ? library.chapters : [];
const sections = chapters.flatMap((ch) => Array.isArray(ch.sections) ? ch.sections : []);
const checks = chapters.flatMap((ch) => Array.isArray(ch.knowledgeChecks) ? ch.knowledgeChecks : []);
const objectiveCatalog = Array.isArray(pack.blueprint?.learningObjectiveCatalog) ? pack.blueprint.learningObjectiveCatalog : [];
const objectiveById = new Map(objectiveCatalog.map((obj) => [obj.id, obj]));

requireCondition(
  domains.length === 7 && new Set(domains.map((d) => d.id)).size === 7 &&
    expectedUnits.every((unitId) => domains.some((d) => d.id === unitId)) &&
    Math.abs(domains.reduce((sum, d) => sum + Number(d.weight || 0), 0) - 1) < 1e-10,
  'blueprint-and-unit-coverage', 'Exactly 7 unique AP Human Geography units with weights summing to 1.0 are required.'
);
for (const unit of UNITS) {
  const domain = domains.find((d) => d.id === unit.id);
  const minItems = unit.number === 1 ? 40 : 50;
  requireCondition(
    domain && Number(domain.itemCount) >= minItems && Number(domain.officialWeightMin) > 0 && Number(domain.officialWeightMax) > Number(domain.officialWeightMin),
    'blueprint-and-unit-coverage', `${unit.id} must declare an official weight range and at least ${minItems} items.`, { recordId: unit.id }
  );
}
requireCondition(
  Array.isArray(pack.blueprint?.bigIdeas) && pack.blueprint.bigIdeas.length === 3 &&
    Array.isArray(pack.blueprint?.courseSkills) && pack.blueprint.courseSkills.length === 5 &&
    new Set(pack.blueprint.courseSkills.map((s) => s.id)).size === 5,
  'blueprint-and-unit-coverage', 'The 3 big ideas and 5 course skills are incomplete.'
);
requireCondition(
  objectiveCatalog.length === 68 && new Set(objectiveCatalog.map((obj) => obj.id)).size === 68 &&
    objectiveCatalog.every((obj) => obj.status === 'internal-remediation-route' && obj.releaseEligible === false &&
      expectedUnits.includes(obj.domainId) && Array.isArray(obj.practiceIds) && obj.practiceIds.length === 5),
  'learning-alignment', 'The 68-topic internal remediation catalog is incomplete.'
);

// 3. Item counts, banks, keys, skills, topic coverage
const answerCounts = countBy(items, (it) => it.answerIndex);
const unitCounts = countBy(items, (it) => it.domainId);
const skillCounts = countBy(items, (it) => it.skillId);
const topicCounts = countBy(items, (it) => it.topicIds?.[0]);

requireCondition(
  items.length === 360 && new Set(items.map((it) => it.id)).size === 360,
  'asset-identity', 'Pack must contain exactly 360 uniquely identified items.'
);
requireCondition(
  unitCounts['thinking-geographically'] >= 40 &&
    expectedUnits.slice(1).every((u) => unitCounts[u] >= 50),
  'blueprint-and-unit-coverage', 'Unit 1 must have >= 40 items and Units 2-7 must each have >= 50 items.'
);
requireCondition(
  OFFICIAL_FRAMEWORK_TOPIC_IDS.every((topicId) => (topicCounts[topicId] || 0) >= 4),
  'blueprint-and-unit-coverage', 'Every one of the 68 official CED topics must have at least 4 items.'
);
requireCondition(
  expectedSkills.every((sk) => (skillCounts[sk] || 0) > 0),
  'blueprint-and-unit-coverage', 'All 5 AP Human Geography course skills (SK1-SK5) must be represented.'
);
requireCondition(
  answerCounts[0] === 90 && answerCounts[1] === 90 && answerCounts[2] === 90 && answerCounts[3] === 90,
  'one-best-answer', 'Answer keys must be balanced at exactly 90/90/90/90 across A-D.'
);
requireCondition(
  Array.isArray(pack.sections) && pack.sections.length === 72 &&
    pack.sections.every((sec) => Array.isArray(sec.itemIds) && sec.itemIds.length === 5),
  'asset-identity', 'The 360-item pack must expose exactly 72 complete five-item banks.'
);

// 4. Per-item validation + quantitative math verification
const prompts = [];
const allDistractorRationales = new Map();
let mathVerifiedCount = 0;

for (const item of items) {
  const recordId = String(item.id || '');
  const objective = objectiveById.get(item.learningObjectiveId);
  const choices = Array.isArray(item.choices) ? item.choices : [];
  const normalizedChoices = choices.map(normalizeText);
  const choiceRationales = Array.isArray(item.choiceRationales) ? item.choiceRationales : [];
  const references = Array.isArray(item.references) ? item.references : [];
  const sourceDetails = Array.isArray(item.sourceDetails) ? item.sourceDetails : [];

  prompts.push({ id: recordId, prompt: item.prompt });

  const choiceLengths = choices.map((c) => String(c || '').length);
  const keyLength = choiceLengths[item.answerIndex] || 0;
  const longestDistractor = choiceLengths
    .filter((_, idx) => idx !== item.answerIndex)
    .reduce((max, val) => Math.max(max, val), 0);

  requireCondition(
    longestDistractor > 0 && keyLength < longestDistractor * 1.25,
    'choice-length-parity',
    `Key length (${keyLength}) must be < 1.25 * longest distractor (${longestDistractor}).`,
    { recordId }
  );

  requireCondition(
    /^ap-hg-u[1-7]-\d{3}$/.test(recordId) && item.templateVersion === 1 && item.itemSchemaVersion === 2 &&
      item.type === 'single-choice' && normalizeText(item.prompt).length >= 24 && choices.length === 4 &&
      new Set(normalizedChoices).size === 4 && choices.every((c) => normalizeText(c).length >= 2) &&
      Number.isInteger(item.answerIndex) && item.answerIndex >= 0 && item.answerIndex <= 3,
    'one-best-answer', 'Item must have a substantive prompt, 4 distinct choices, and one valid answer key.', { recordId }
  );

  requireCondition(
    expectedUnits.includes(item.domainId) && item.unitId === item.domainId &&
      Array.isArray(item.topicIds) && item.topicIds.length === 1 &&
      OFFICIAL_FRAMEWORK_TOPIC_IDS.includes(item.topicIds[0]) &&
      expectedSkills.includes(item.practiceId) && item.skillId === item.practiceId &&
      Array.isArray(item.practiceIds) && item.practiceIds.includes(item.practiceId) &&
      Array.isArray(item.skillIds) && item.skillIds.includes(item.skillId),
    'learning-alignment', 'Item domainId, unitId, topicIds, or course-skill metadata is incomplete.', { recordId }
  );

  const itemNum = Number(recordId.slice(-3));
  const minRationaleChars = itemNum > 220 ? 110 : 80;
  const uniqueChoiceRationales = new Set(choiceRationales.map((r) => normalizeText(r)));
  requireCondition(
    String(item.rationale || '').trim().length >= minRationaleChars && wordCount(item.rationale) >= 12 &&
      choiceRationales.length === 4 && uniqueChoiceRationales.size === 4 &&
      choiceRationales.every((text) => wordCount(text) >= 10),
    'substantive-feedback',
    `Item requires rationale >= ${minRationaleChars} chars and 4 distinct item-specific choiceRationales (>= 10 words each).`,
    { recordId }
  );

  choiceRationales.forEach((text, idx) => {
    if (idx === item.answerIndex) return;
    const norm = normalizeText(text);
    allDistractorRationales.set(norm, (allDistractorRationales.get(norm) || 0) + 1);
  });

  requireCondition(
    objective && objective.domainId === item.domainId && objective.topicId === item.topicIds?.[0] &&
      objective.id === item.learningObjectiveId && objective.label === item.learningObjectiveLabel &&
      objective.chapterId === item.chapterIds?.[0] && objective.sectionId === item.learningSectionId &&
      objective.sectionLabel === item.learningSectionLabel && objective.practiceIds.includes(item.practiceId),
    'learning-alignment', 'Item does not resolve cleanly to its matching objective/chapter/section route.', { recordId }
  );

  requireCondition(
    references.includes(CED_URL) && checkReferences(references, 2) && sourceDetails.length >= 1 &&
      sourceDetails.every((src) => wordCount(src.title) >= 2 && wordCount(src.organization) >= 1 &&
        wordCount(src.credibility) >= 8 && validHttpsUrl(src.url) && references.includes(src.url) &&
        allowedHosts.has(new URL(src.url).hostname.toLowerCase())) &&
      item.provenance === 'native-original' && item.officialItem === false && item.reviewStatus === 'internal-editorial-draft',
    'source-and-provenance', 'Item references, sourceDetails, provenance, or reviewStatus are incomplete.', { recordId }
  );

  requireCondition(
    item.rights?.secureContentUsed === false && item.rights?.copiedOfficialQuestion === false &&
      item.rights?.sourceUse === 'facts-and-blueprint-only' && item.releaseEligible === false,
    'rights-boundary', 'Item rights or release declarations regressed.', { recordId }
  );

  requireCondition(
    item.accessibility?.textOnly === true && item.accessibility?.essentialVisual === false &&
      item.accessibility?.linearReadingOrder === true && item.accessibility?.handsFreeContentCompatible === true,
    'accessibility-boundary', 'Item accessibility declarations are incomplete.', { recordId }
  );

  requireCondition(
    item.expertReview?.status === 'pending' && item.expertReview?.releaseBlocked === true,
    'expert-review-boundary', 'Item expert review must remain pending and release-blocking.', { recordId }
  );

  requireCondition(
    item.psychometricStatus === 'not-calibrated' && item.releaseEligible === false,
    'psychometric-boundary', 'Item must remain uncalibrated and release-ineligible.', { recordId }
  );

  if (item.mathCheckId) {
    const verifier = MATH_VERIFIERS[item.mathCheckId];
    const computed = verifier ? verifier.compute() : NaN;
    const keyedChoice = choices[item.answerIndex] || '';
    const passed = Boolean(
      verifier && Math.abs(computed - verifier.expected) < 1e-9 && verifier.pattern.test(keyedChoice)
    );
    requireCondition(
      passed,
      'quantitative-math-verification',
      `Quantitative item ${item.mathCheckId} failed programmatic verification (computed=${computed}, choice="${keyedChoice}").`,
      { recordId }
    );
    if (passed) mathVerifiedCount += 1;
  }
}

requireCondition(
  mathVerifiedCount >= 40 && mathVerifiedCount === Object.keys(MATH_VERIFIERS).length,
  'quantitative-math-verification',
  `Expected >= 40 (and all ${Object.keys(MATH_VERIFIERS).length}) verified quantitative items; verified ${mathVerifiedCount}.`
);

const maxRepeatedDistractorRationale = Math.max(0, ...allDistractorRationales.values());
requireCondition(
  maxRepeatedDistractorRationale <= 1,
  'substantive-feedback',
  `Detected repeated boilerplate distractor rationale (max count = ${maxRepeatedDistractorRationale}).`
);

// 5. Prompt originality (Jaccard < 0.82)
const nearDuplicatePairs = [];
for (let left = 0; left < prompts.length; left += 1) {
  for (let right = left + 1; right < prompts.length; right += 1) {
    const similarity = jaccardSimilarity(prompts[left].prompt, prompts[right].prompt);
    if (normalizeText(prompts[left].prompt) === normalizeText(prompts[right].prompt) || similarity >= 0.82) {
      nearDuplicatePairs.push({ left: prompts[left].id, right: prompts[right].id, similarity: Number(similarity.toFixed(3)) });
    }
  }
}
requireCondition(
  nearDuplicatePairs.length === 0,
  'prompt-originality',
  `Found ${nearDuplicatePairs.length} duplicate or near-duplicate prompts (Jaccard >= 0.82).`
);

// 6. Blueprint coverage core invariants
const blueprintCoverage = buildApBlueprintCoverage({ pack, library });
requireCondition(
  blueprintCoverage.gaps.length === 0,
  'blueprint-coverage-core',
  `buildApBlueprintCoverage reported gaps: ${blueprintCoverage.gaps.join(', ')}.`
);
requireCondition(
  blueprintCoverage.emptyLibraryLayers.length === 0,
  'blueprint-coverage-core',
  `buildApBlueprintCoverage reported empty library layers: ${blueprintCoverage.emptyLibraryLayers.join(', ')}.`,
  { asset: 'learning-library' }
);
requireCondition(
  blueprintCoverage.crossReferences.unresolvedCount === 0,
  'blueprint-coverage-core',
  `buildApBlueprintCoverage reported ${blueprintCoverage.crossReferences.unresolvedCount} unresolved cross-references: ${blueprintCoverage.crossReferences.examples.join('; ')}.`,
  { asset: 'learning-library' }
);
requireCondition(
  blueprintCoverage.testWiseness.advisories.length === 0,
  'blueprint-coverage-core',
  `buildApBlueprintCoverage reported test-wiseness advisories: ${blueprintCoverage.testWiseness.advisories.join(', ')}.`
);
requireCondition(
  blueprintCoverage.testWiseness.keyCycleSharePercent !== null && blueprintCoverage.testWiseness.keyCycleSharePercent < 60,
  'one-best-answer',
  `keyCycleSharePercent (${blueprintCoverage.testWiseness.keyCycleSharePercent}%) must remain < 60%.`
);

// 7. Learning library inventory & deep structure checks
const diagrams = Array.isArray(library.diagrams) ? library.diagrams : [];
const diagramPlacements = Array.isArray(library.diagramPlacements) ? library.diagramPlacements : [];
const diagramIds = new Set(diagrams.map((d) => d.id));
const sectionIdSet = new Set(sections.map((s) => s.id));
const workshops = Array.isArray(library.constructedResponseWorkshops) ? library.constructedResponseWorkshops : [];

requireCondition(
  chapters.length === 7 && sections.length === 21 && checks.length === 21 &&
    Array.isArray(library.flashcards) && library.flashcards.length >= 21 &&
    Array.isArray(library.memoryAids) && library.memoryAids.length >= 7 &&
    diagrams.length === 7 && diagramPlacements.length === 7 &&
    Array.isArray(library.quickReference) && library.quickReference.length === 7 &&
    Array.isArray(library.glossary) && library.glossary.length === 28 &&
    Array.isArray(library.misconceptionFamilies) && library.misconceptionFamilies.length === 6 &&
    Array.isArray(library.misconceptionRemediationPlaybooks) && library.misconceptionRemediationPlaybooks.length === 6 &&
    workshops.length === 7 &&
    Array.isArray(library.topicDiagnosticRoutes) && library.topicDiagnosticRoutes.length === 21 &&
    Array.isArray(library.studySessionPlans) && library.studySessionPlans.length === 9 &&
    Array.isArray(library.spacedReviewPlans) && library.spacedReviewPlans.length === 7 &&
    Array.isArray(library.unitReviewRoutes) && library.unitReviewRoutes.length === 7 &&
    Array.isArray(library.reviewLadders) && library.reviewLadders.length === 3 &&
    Array.isArray(library.practiceForms) && library.practiceForms.length === 3 &&
    library.summary?.chapters === 7 && library.summary?.sections === 21 && library.summary?.knowledgeChecks === 21 &&
    library.summary?.flashcards === library.flashcards.length && library.summary?.memoryAids === library.memoryAids.length &&
    library.summary?.diagrams === 7 && library.summary?.diagramPlacements === 7 &&
    library.summary?.quickReferenceCards === 7 && library.summary?.glossaryTerms === 28 &&
    library.summary?.misconceptionPlaybooks === 6 && library.summary?.constructedResponseWorkshops === 7 &&
    library.summary?.topicDiagnosticRoutes === 21 && library.summary?.studySessions === 9 &&
    library.summary?.spacedReviewPlans === 7 && library.summary?.unitReviewRoutes === 7 &&
    library.summary?.reviewLadders === 3 && library.summary?.practiceForms === 3,
  'library-inventory', 'Learning library inventory or summary counts do not match APHG foundation targets.', { asset: 'learning-library' }
);

for (const diagram of diagrams) {
  requireCondition(
    diagram.spec?.nodes?.length === 4 && diagram.spec?.edges?.length === 3 &&
      diagram.accessibility?.textEquivalent?.length === 4 && diagram.accessibility?.fallbackMode === 'ordered-text-equivalent' &&
      diagram.unscored === true && diagram.officialItem === false && diagram.releaseEligible === false,
    'library-content-structure', 'Each diagram must carry 4 nodes, 3 edges, 4-step ordered textEquivalent, and unscored release-blocked bounds.',
    { asset: 'learning-library', recordId: diagram.id }
  );
}
for (const placement of diagramPlacements) {
  requireCondition(
    diagramIds.has(placement.diagramId) && sectionIdSet.has(placement.sectionId) &&
      placement.fallbackMode === 'diagram-text-equivalent' && placement.requiredForComprehension === false && placement.releaseEligible === false,
    'library-content-structure', 'Diagram placement must resolve cleanly without requiring visuals for comprehension.',
    { asset: 'learning-library', recordId: placement.id }
  );
}

for (let i = 0; i < chapters.length; i += 1) {
  const ch = chapters[i];
  requireCondition(
    ch.id === `ap-hg-ch-${String(i + 1).padStart(2, '0')}` && expectedUnits.includes(ch.domainId) &&
      ch.sections?.length === 3 && ch.knowledgeChecks?.length === 3 && ch.contentComplete === true &&
      ch.releaseEligible === false && checkReferences(ch.references, 3),
    'library-content-structure', 'Chapter metadata, section count, check count, or references are invalid.',
    { asset: 'learning-library', recordId: ch.id }
  );
  for (const sec of ch.sections || []) {
    requireCondition(
      sec.contentComplete === true && nativeBlocksAreValid(sec.contentBlocks) &&
        Array.isArray(sec.examples) && sec.examples.length >= 2 &&
        Array.isArray(sec.nonExamples) && sec.nonExamples.length >= 2 &&
        Array.isArray(sec.commonMisconceptions) && sec.commonMisconceptions.length >= 1 &&
        Array.isArray(sec.workedDataExample?.rows) && sec.workedDataExample.rows.length >= 3 &&
        Array.isArray(sec.retrievalPrompts) && sec.retrievalPrompts.length >= 3 &&
        typeof sec.transferMove === 'string' && sec.transferMove.trim().length >= 20,
      'library-content-structure', 'Lesson section is missing required rich blocks, examples, boundaries, worked data (>= 3 rows), retrieval, or transfer.',
      { asset: 'learning-library', recordId: sec.id }
    );
  }
}

const checkKeySet = new Set(checks.map((c) => c.answerIndex));
requireCondition(
  checks.every((chk) => chk.choices?.length === 4 && Number.isInteger(chk.answerIndex) &&
    chk.answerIndex >= 0 && chk.answerIndex <= 3 && wordCount(chk.rationale) >= 10 &&
    chk.reviewStatus === 'source-reviewed-editorial-pass') && checkKeySet.size === 4,
  'one-best-answer', 'All 21 inline knowledgeChecks must have 4 choices, varied answerIndex across A-D, rationale >= 10 words, and source-reviewed status.',
  { asset: 'learning-library' }
);

for (const pb of library.misconceptionRemediationPlaybooks || []) {
  requireCondition(
    Array.isArray(pb.stages) && pb.stages.length === 4 && pb.releaseEligible === false,
    'library-content-structure', 'Each misconception remediation playbook must contain 4 stages and remain release-blocked.',
    { asset: 'learning-library', recordId: pb.id }
  );
}

for (const route of library.topicDiagnosticRoutes || []) {
  requireCondition(
    Boolean(route.chapterId) && Array.isArray(route.sectionIds) && route.sectionIds.length >= 1 &&
      Array.isArray(route.flashcardIds) && route.flashcardIds.length >= 1 &&
      Array.isArray(route.memoryAidIds) && route.memoryAidIds.length >= 1 &&
      Array.isArray(route.knowledgeCheckIds) && route.knowledgeCheckIds.length >= 1 &&
      Array.isArray(route.itemIds) && route.itemIds.length >= 3 &&
      Array.isArray(route.diagnosticSets) && route.diagnosticSets.length === 3 &&
      route.diagnosticSets.every((s) => sectionIdSet.has(s.sectionId) && Array.isArray(s.itemIds) && s.itemIds.length >= 1),
    'library-content-structure', 'Diagnostic route must carry valid chapter, section, flashcard, memory aid, check, item, and set links.',
    { asset: 'learning-library', recordId: route.id }
  );
}

// 8. Constructed-response workshops (exact Biology/Gov shape)
for (const workshop of workshops) {
  const hasText = (val, min) => typeof val === 'string' && val.trim().length >= min;
  requireCondition(
    hasText(workshop.title, 10) && hasText(workshop.prompt, 40) && hasText(workshop.stimulus, 80) && hasText(workshop.taskType, 5),
    'workshop-content-depth', `${workshop.id} must carry title, prompt, stimulus, and taskType.`,
    { asset: 'learning-library', recordId: workshop.id }
  );
  requireCondition(
    Array.isArray(workshop.taskParts) && workshop.taskParts.length === 3 && workshop.taskParts.every((p) => hasText(p, 20)) &&
      Array.isArray(workshop.planningFrame) && workshop.planningFrame.length === 4 &&
      workshop.planningFrame.every((step) => hasText(step?.label, 3) && hasText(step?.guidance, 20)),
    'workshop-content-depth', `${workshop.id} must contain 3 taskParts and 4 planningFrame steps.`,
    { asset: 'learning-library', recordId: workshop.id }
  );
  requireCondition(
    Array.isArray(workshop.successCriteria) && workshop.successCriteria.length === 4 && workshop.successCriteria.every((c) => hasText(c, 20)) &&
      Array.isArray(workshop.commonPitfalls) && workshop.commonPitfalls.length === 4 && workshop.commonPitfalls.every((p) => hasText(p, 20)) &&
      Array.isArray(workshop.sampleOutline) && workshop.sampleOutline.length === 3 && workshop.sampleOutline.every((o) => hasText(o, 20)),
    'workshop-content-depth', `${workshop.id} must contain 4 successCriteria, 4 commonPitfalls, and 3 sampleOutline items.`,
    { asset: 'learning-library', recordId: workshop.id }
  );
  requireCondition(
    workshop.unscored === true && workshop.automatedScoring === false && workshop.scorePrediction === false &&
      workshop.officialItem === false && workshop.releaseEligible === false,
    'workshop-content-depth', `${workshop.id} must remain unscored, non-automated, unofficial, and release-blocked.`,
    { asset: 'learning-library', recordId: workshop.id }
  );
}

// 9. Source catalog & policy gates
requireCondition(
  Array.isArray(library.sourceCatalog) && library.sourceCatalog.length >= 4 &&
    library.sourceCatalog.every((src) => validHttpsUrl(src.url) && allowedHosts.has(new URL(src.url).hostname.toLowerCase())),
  'source-and-provenance', 'Learning-library sourceCatalog is incomplete or contains an unapproved host.', { asset: 'learning-library' }
);
requireCondition(
  library.rightsPolicy?.secureCollegeBoardContentUsed === false &&
    library.rightsPolicy?.copiedOrRephrasedCollegeBoardQuestions === false &&
    library.accessibility?.independentReviewStatus === 'pending' &&
    library.expertReviewGate?.status === 'pending' &&
    library.releaseGates?.releaseEligible === false,
  'rights-boundary', 'Learning-library rights, accessibility, expert, or release boundaries regressed.', { asset: 'learning-library' }
);

// 10. Text integrity (zero mojibake / replacement chars / glued words)
let mojibakeCount = 0;
let gluedWordCount = 0;
for (const [assetName, payload] of [['pack', pack], ['learning-library', library]]) {
  for (const entry of collectStrings(payload)) {
    const moj = findMojibake(entry.value);
    if (moj.length) {
      mojibakeCount += 1;
      addFinding('text-integrity', `Mojibake or replacement char (${moj.join(', ')}) at ${entry.path}: "${entry.value.slice(0, 80)}"`, { asset: assetName, recordId: entry.path });
    }
    const glued = findGluedWords(entry.value);
    if (glued.length) {
      gluedWordCount += 1;
      addFinding('text-integrity', `Glued word(s) (${glued.join(', ')}) at ${entry.path}`, { asset: assetName, recordId: entry.path });
    }
  }
}

addAdvisory(
  'independent-human-review',
  'Before any public release, obtain independent AP Human Geography subject-expert, rights, accessibility, field-testing, psychometric, and current-CED review.'
);

const checksBySignal = new Map(signalDefinitions.map(([id]) => [id, { id, status: 'pass', findingCount: 0 }]));
for (const finding of findings) {
  const signal = checksBySignal.get(finding.check);
  if (signal) {
    signal.status = 'fail';
    signal.findingCount += 1;
  }
}

const automatedAssessment = findings.length === 0 ? 'pass' : 'fail';
const generatedAt = /^\d{4}-\d{2}-\d{2}$/.test(String(pack.blueprint?.lastVerifiedAt || ''))
  ? `${pack.blueprint.lastVerifiedAt}T00:00:00.000Z`
  : '2026-09-20T00:00:00.000Z';

const report = {
  blueprintCoverage,
  reportId: 'ap-human-geography-foundation-qa',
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
    bankCount: pack.sections?.length || 0,
    unitCount: domains.length,
    declaredTopicCount: OFFICIAL_FRAMEWORK_TOPIC_IDS.length,
    representedTopicCount: blueprintCoverage.topics.representedCount,
    minItemsPerTopic: blueprintCoverage.topics.minItemsPerDeclaredTopic,
    unitCounts,
    skillCounts,
    answerCounts: {
      A: Number(answerCounts[0] || 0),
      B: Number(answerCounts[1] || 0),
      C: Number(answerCounts[2] || 0),
      D: Number(answerCounts[3] || 0),
    },
    keyCycleSharePercent: blueprintCoverage.testWiseness.keyCycleSharePercent,
    quantitativeVerifiedCount: mathVerifiedCount,
    chapterCount: chapters.length,
    sectionCount: sections.length,
    knowledgeCheckCount: checks.length,
    flashcardCount: library.flashcards?.length || 0,
    memoryAidCount: library.memoryAids?.length || 0,
    diagramCount: diagrams.length,
    diagramPlacementCount: diagramPlacements.length,
    quickReferenceCount: library.quickReference?.length || 0,
    glossaryCount: library.glossary?.length || 0,
    misconceptionFamilyCount: library.misconceptionFamilies?.length || 0,
    misconceptionPlaybookCount: library.misconceptionRemediationPlaybooks?.length || 0,
    workshopCount: workshops.length,
    topicDiagnosticRouteCount: library.topicDiagnosticRoutes?.length || 0,
    studySessionPlanCount: library.studySessionPlans?.length || 0,
    spacedReviewPlanCount: library.spacedReviewPlans?.length || 0,
    unitReviewRouteCount: library.unitReviewRoutes?.length || 0,
    reviewLadderCount: library.reviewLadders?.length || 0,
    practiceFormCount: library.practiceForms?.length || 0,
    nearDuplicatePairCount: nearDuplicatePairs.length,
    mojibakeCount,
    gluedWordCount,
  },
  inputs: {
    packSha256: packAsset.sha256,
    learningLibrarySha256: libraryAsset.sha256,
    officialBlueprintUrl: CED_URL,
    officialCourseUrl: COURSE_URL,
    officialExamUrl: EXAM_URL,
    factualCrossCheckUrl: WORLDBANK_URL,
  },
  releaseBlockers: [
    'Independent AP Human Geography subject-expert review',
    'Independent accessibility and production validation',
    'Rights review and current-CED/policy reverification',
    'Field testing and psychometric calibration',
  ],
};

writeGeneratedFile(reportPath, JSON.stringify(report, null, 2) + '\n');
console.log(
  `AP Human Geography foundation QA ${automatedAssessment}: ${items.length} items, ${blueprintCoverage.topics.representedCount}/68 topics, ${mathVerifiedCount} verified math items, ${chapters.length} chapters (${sections.length} sections), ${findings.length} structural findings.`
);
if (findings.length) {
  for (const f of findings.slice(0, 25)) {
    console.error(`  FAIL [${f.check}] ${f.recordId || f.asset}: ${f.message}`);
  }
  process.exitCode = 1;
}
