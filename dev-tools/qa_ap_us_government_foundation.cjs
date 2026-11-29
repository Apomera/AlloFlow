#!/usr/bin/env node
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const { buildApBlueprintCoverage } = require('./ap_blueprint_coverage_core.cjs');
const wave7U1U2Items = require('./ap_us_government_deepening_wave7_u1_u2.cjs');
const wave7U3U5Items = require('./ap_us_government_deepening_wave7_u3_u5.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_us_government_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_us_government_foundation_pilot_learning_library.json');
const qaPath = path.join(root, 'test_prep', 'ap_us_government_foundation_pilot_qa.json');
const deployPackPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_us_government_foundation_pilot.json');
const deployLibraryPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_us_government_foundation_pilot_learning_library.json');

const PACK_ID = 'ap-us-government-foundation-pilot';
const VERSION = '0.8.0-internal-preview';
const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-us-government-and-politics-course-and-exam-description.pdf';
const CLARIFICATIONS_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-us-government-and-politics-course-and-exam-description-clarifications-effective-fall-2026.pdf';
const COURSE_URL = 'https://apcentral.collegeboard.org/courses/ap-united-states-government-and-politics';
const OPENSTAX_URL = 'https://openstax.org/details/books/american-government-3e';
const expectedDomains = [
  ['foundations-of-american-democracy', 80],
  ['interactions-among-branches', 135],
  ['civil-liberties-and-civil-rights', 85],
  ['american-political-ideologies-and-beliefs', 70],
  ['political-participation', 110],
];
const expectedTopicIds = [
  ...Array.from({ length: 9 }, (_, index) => '1.' + (index + 1)),
  ...Array.from({ length: 15 }, (_, index) => '2.' + (index + 1)),
  ...Array.from({ length: 13 }, (_, index) => '3.' + (index + 1)),
  ...Array.from({ length: 10 }, (_, index) => '4.' + (index + 1)),
  ...Array.from({ length: 13 }, (_, index) => '5.' + (index + 1)),
];
const expectedFoundationalDocumentIds = [
  'articles-of-confederation',
  'brutus-no-1',
  'constitution-of-the-united-states',
  'declaration-of-independence',
  'emancipation-proclamation',
  'federalist-no-10',
  'federalist-no-39',
  'federalist-no-51',
  'federalist-no-70',
  'federalist-no-78',
  'gettysburg-address',
  'letter-from-a-birmingham-jail',
  'adam-smith-wealth-of-nations',
];
const expectedSkillIds = [
  ...['1.A', '1.B', '1.C', '1.D', '1.E'],
  ...['2.A', '2.B', '2.C', '2.D'],
  ...['3.A', '3.B', '3.C', '3.D', '3.E', '3.F'],
  ...['4.A', '4.B', '4.C', '4.D'],
  ...['5.A', '5.B', '5.C', '5.D'],
];
const allowedHosts = new Set(['apcentral.collegeboard.org', 'openstax.org']);

function readAsset(filePath) {
  const bytes = fs.readFileSync(filePath);
  return {
    bytes,
    json: JSON.parse(bytes.toString('utf8')),
    sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
  };
}

function countBy(records, getter) {
  return records.reduce((counts, record) => {
    const key = String(getter(record));
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {});
}

function hasText(value, minimum = 1) {
  return typeof value === 'string' && value.trim().length >= minimum;
}

function wordCount(value) {
  return String(value || '').trim().split(/\s+/).filter(Boolean).length;
}

function validHttpsUrl(value) {
  try {
    return new URL(value).protocol === 'https:' && allowedHosts.has(new URL(value).hostname.toLowerCase());
  } catch (_) {
    return false;
  }
}

function normalizeText(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

function nativeBlocksAreValid(blocks) {
  return Array.isArray(blocks) && blocks.length >= 8 && blocks.every((block) => {
    if (!block || typeof block !== 'object') return false;
    if (block.type === 'paragraph') return wordCount(block.text) >= 3 && Array.isArray(block.runs) && block.runs.length > 0;
    if (block.type === 'list') return typeof block.ordered === 'boolean' && Array.isArray(block.items) && block.items.length >= 2 &&
      block.items.every((item) => wordCount(item?.text) >= 3 && Array.isArray(item.runs) && item.runs.length > 0);
    if (block.type === 'table') return Array.isArray(block.rows) && block.rows.length >= 3 &&
      block.rows.every((row) => Array.isArray(row.cells) && row.cells.length >= 2);
    return false;
  });
}

function hasMojibake(value) {
  const text = String(value || '');
  return /\uFFFD/.test(text) || /[A-Za-z0-9]\?[A-Za-z0-9]/.test(text) || /â€|Ã[\x80-\xBF]/.test(text);
}

function parity(asset, deployPath) {
  const sourceSha256 = asset === 'pack' ? packAsset.sha256 : libraryAsset.sha256;
  if (!fs.existsSync(deployPath)) {
    return {
      asset,
      status: 'not-present-prebuild',
      blocking: false,
      sourceSha256,
      deploySha256: null,
      note: 'Deployment mirror is absent before the manifest build; this is a sequencing state, not a content failure.',
    };
  }
  const deployBytes = fs.readFileSync(deployPath);
  const deploySha256 = crypto.createHash('sha256').update(deployBytes).digest('hex');
  const matches = deploySha256 === sourceSha256;
  return {
    asset,
    status: matches ? 'pass' : 'pending-manifest-build',
    blocking: false,
    sourceSha256,
    deploySha256,
    note: matches
      ? 'Source and deployment bytes are identical.'
      : 'Deployment mirror differs from updated source; pending manifest build and mirror sync.',
  };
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
function requireCondition(condition, check, message, detail = {}) {
  if (!condition) addFinding(check, message, detail);
}

requireCondition(
  pack.schemaVersion === 1 && pack.itemSchemaVersion === 2 && pack.id === PACK_ID &&
  pack.version === VERSION && pack.status === 'preview' && pack.visibility === 'internal' &&
  pack.released === false && pack.releaseEligible === false && pack.officialItem === false &&
  pack.calibrated === false,
  'asset-identity', 'Pack schema, identity, version, or internal-preview state is invalid.'
);
requireCondition(
  library.schemaVersion === 1 && library.librarySchemaVersion === 1 &&
  library.libraryId === PACK_ID + '-learning-library' && library.packId === PACK_ID &&
  library.version === VERSION && library.status === 'preview' && library.visibility === 'internal' &&
  library.released === false && library.releaseEligible === false,
  'asset-identity', 'Learning-library identity or internal-preview state is invalid.', { asset: 'learning-library' }
);
requireCondition(
  pack.learningLibraryUrl === './test_prep/ap_us_government_foundation_pilot_learning_library.json' &&
  pack.nativeQaUrl === './test_prep/ap_us_government_foundation_pilot_qa.json',
  'asset-identity', 'Pack companion URLs are incomplete or incorrect.'
);
requireCondition(
  pack.officialBlueprintUrl === CED_URL &&
  pack.blueprint?.officialFrameworkTopicCount === 60 &&
  pack.blueprint?.officialFrameworkTopicIds?.length === 60 &&
  pack.blueprint?.officialFrameworkTopicIds?.every((topicId) => expectedTopicIds.includes(topicId)),
  'blueprint-and-topic-coverage', 'The current five-unit, sixty-topic public framework declaration is incomplete.'
);
const packFoundationalDocuments = Array.isArray(pack.blueprint?.foundationalDocumentCatalog) ? pack.blueprint.foundationalDocumentCatalog : [];
const libraryFoundationalDocuments = Array.isArray(library.blueprint?.foundationalDocumentCatalog) ? library.blueprint.foundationalDocumentCatalog : [];
const packFoundationalDocumentRoutes = Array.isArray(pack.blueprint?.foundationalDocumentRoutes) ? pack.blueprint.foundationalDocumentRoutes : [];
const libraryFoundationalDocumentRoutes = Array.isArray(library.blueprint?.foundationalDocumentRoutes) ? library.blueprint.foundationalDocumentRoutes : [];
requireCondition(pack.blueprint?.foundationalDocumentCatalogVersion === 'ap-us-government-foundation-v8' && pack.blueprint?.foundationalDocumentCount === 13 && pack.foundationalDocumentCount === 13 && packFoundationalDocuments.length === 13 && libraryFoundationalDocuments.length === 13 && JSON.stringify(packFoundationalDocuments) === JSON.stringify(libraryFoundationalDocuments), 'foundational-document-crosswalk', 'The pack and library must carry the same thirteen-document public foundational-document crosswalk.');
requireCondition(pack.blueprint?.foundationalDocumentRouteVersion === 'ap-us-government-foundation-v8' && pack.blueprint?.foundationalDocumentRouteCount === 13 && pack.foundationalDocumentRouteCount === 13 && packFoundationalDocumentRoutes.length === 13 && libraryFoundationalDocumentRoutes.length === 13 && JSON.stringify(packFoundationalDocumentRoutes) === JSON.stringify(libraryFoundationalDocumentRoutes) && JSON.stringify(pack.foundationalDocumentRoutes) === JSON.stringify(packFoundationalDocumentRoutes) && JSON.stringify(library.foundationalDocumentRoutes) === JSON.stringify(libraryFoundationalDocumentRoutes), 'foundational-document-routing', 'The pack and library must carry the same thirteen foundational-document study routes at both top level and blueprint level.');
requireCondition(new Set(packFoundationalDocuments.map((document) => document.id)).size === 13 && expectedFoundationalDocumentIds.every((documentId) => packFoundationalDocuments.some((document) => document.id === documentId)), 'foundational-document-crosswalk', 'The current thirteen foundational-document IDs are incomplete or duplicated.');
for (const document of packFoundationalDocuments) {
  requireCondition(Array.isArray(document.topicIds) && document.topicIds.length > 0 && document.topicIds.every((topicId) => expectedTopicIds.includes(topicId)) && Array.isArray(document.unitNumbers) && document.unitNumbers.length > 0 && document.unitNumbers.every((unitNumber) => unitNumber >= 1 && unitNumber <= 5) && document.requiredForAcademicYear === '2026-27' && document.requirementSource === CED_URL && document.clarificationSource === CLARIFICATIONS_URL && document.officialItem === false && document.reproducedText === false && document.releaseEligible === false && document.reviewStatus === 'source-reviewed-editorial-pass' && document.independentExpertReviewStatus === 'pending', 'foundational-document-crosswalk', document.id + ' has an incomplete public-document crosswalk.');
}
requireCondition(pack.clarificationsUrl === CLARIFICATIONS_URL && pack.sourceCatalog?.some((source) => source.url === CLARIFICATIONS_URL) && library.sourceCatalog?.some((source) => source.url === CLARIFICATIONS_URL), 'source-and-provenance', 'The Fall 2026 foundational-document clarification source must be present in the pack and both source catalogs.');
requireCondition(
  /unofficial/i.test(pack.disclaimer || '') && /not affiliated with|not endorsed by|not authored by/i.test(pack.disclaimer || '') &&
  /official scores|score predictions/i.test(pack.disclaimer || ''),
  'psychometric-boundary', 'The pack must carry clear unofficial and non-predictive boundary language.'
);
requireCondition(
  pack.rightsPolicy?.secureCollegeBoardContentUsed === false &&
  pack.rightsPolicy?.copiedOrRephrasedCollegeBoardQuestions === false &&
  pack.releaseGates?.releaseEligible === false &&
  pack.expertReviewGate?.releaseBlocked === true,
  'rights-and-review-boundary', 'Restricted-content, release, and expert-review gates are not closed.'
);

const items = Array.isArray(pack.items) ? pack.items : [];
const domains = Array.isArray(pack.domains) ? pack.domains : [];
const chapters = Array.isArray(library.chapters) ? library.chapters : [];
const sections = chapters.flatMap((chapter) => Array.isArray(chapter.sections) ? chapter.sections : []);
const checks = chapters.flatMap((chapter) => Array.isArray(chapter.knowledgeChecks) ? chapter.knowledgeChecks : []);
const objectiveCatalog = Array.isArray(pack.blueprint?.learningObjectiveCatalog) ? pack.blueprint.learningObjectiveCatalog : [];
const objectiveById = new Map(objectiveCatalog.map((objective) => [objective.id, objective]));
const foundationalDocumentIdSet = new Set(expectedFoundationalDocumentIds);

const domainCounts = countBy(items, (item) => item.domainId);
const topicCounts = countBy(items.flatMap((item) => item.topicIds || []), (topicId) => topicId);
const skillCounts = countBy(items, (item) => item.skillId);
const practiceCounts = countBy(items, (item) => item.practiceId);
const answerCounts = countBy(items, (item) => item.answerIndex);
const practiceSliceCounts = countBy(items, (item) => item.practiceSlice);
const transferTopicCounts = countBy(items.filter((item) => item.practiceSlice === 'transfer-slice').flatMap((item) => item.topicIds || []), (topicId) => topicId);
const foundationalDocumentCounts = countBy(items.flatMap((item) => item.foundationalDocumentIds || []), (documentId) => documentId);

requireCondition(items.length === 480 && new Set(items.map((item) => item.id)).size === 480, 'item-inventory', 'The pilot must contain exactly 480 uniquely identified items.');
requireCondition(domains.length === 5 && Math.abs(domains.reduce((sum, domain) => sum + Number(domain.weight || 0), 0) - 1) < 1e-10, 'blueprint-and-unit-balance', 'Five unique domains with midpoint weights totaling 1.0 are required.');
for (const [domainId, expectedCount] of expectedDomains) {
  requireCondition(domainCounts[domainId] === expectedCount, 'blueprint-and-unit-balance', domainId + ' should contain ' + expectedCount + ' items; found ' + (domainCounts[domainId] || 0) + '.', { recordId: domainId });
}
const missingTopics = expectedTopicIds.filter((topicId) => !topicCounts[topicId]);
const shallowTopics = expectedTopicIds.filter((topicId) => (topicCounts[topicId] || 0) < 6);
const unexpectedTopics = Object.keys(topicCounts).filter((topicId) => !expectedTopicIds.includes(topicId));
requireCondition(missingTopics.length === 0 && shallowTopics.length === 0 && unexpectedTopics.length === 0, 'framework-topic-coverage', 'Every current topic ID must have at least six practice items; missing ' + (missingTopics.join(', ') || 'none') + ', shallow ' + (shallowTopics.join(', ') || 'none') + ', unexpected ' + (unexpectedTopics.join(', ') || 'none') + '.');
requireCondition(pack.depthCoverage?.baseItemCount === 100 && pack.depthCoverage?.depthItemCount === 210 && pack.depthCoverage?.transferItemCount === 170 && pack.depthCoverage?.topicsWithAtLeastTwoItems === 60 && pack.depthCoverage?.topicsWithAtLeastThreeItems === 60 && pack.depthCoverage?.topicsWithAtLeastFiveItems === 60 && pack.depthCoverage?.topicCount === 60, 'depth-coverage', 'The deepened coverage declaration must report 100 foundation, 210 depth, 170 transfer items, and 60 topics covered at least six times.');
requireCondition(practiceSliceCounts['foundation-slice'] === 100 && practiceSliceCounts['depth-slice'] === 210 && practiceSliceCounts['transfer-slice'] === 170 && items.every((item) => (item.practiceSlice === 'foundation-slice' && item.practiceAngle === 'foundation') || (item.practiceSlice === 'depth-slice' && item.practiceAngle === 'depth') || (item.practiceSlice === 'transfer-slice' && item.practiceAngle === 'transfer')), 'practice-slice-coverage', 'The pack must label exactly 100 foundation-slice, 210 depth-slice, and 170 transfer-slice items with matching practice angles.');
requireCondition(Object.keys(transferTopicCounts).length === 60 && expectedTopicIds.every((topicId) => transferTopicCounts[topicId] >= 2), 'transfer-topic-coverage', 'The transfer layer must contain at least two items for each of the sixty current topics.');
requireCondition(Object.keys(foundationalDocumentCounts).length === 13 && expectedFoundationalDocumentIds.every((documentId) => foundationalDocumentCounts[documentId] > 0), 'foundational-document-crosswalk', 'Every required foundational document must route to at least one generated practice item.');
requireCondition(packFoundationalDocumentRoutes.every((route) => expectedFoundationalDocumentIds.includes(route.documentId) && route.id === 'ap-usg-document-route-' + route.documentId && route.title === packFoundationalDocuments.find((document) => document.id === route.documentId)?.title && route.academicYearReference === '2026-27' && Array.isArray(route.itemIds) && route.itemIds.length === route.itemCount && route.itemCount > 0 && Array.isArray(route.chapterIds) && route.chapterIds.length > 0 && Array.isArray(route.sectionIds) && route.sectionIds.length > 0 && Array.isArray(route.references) && route.references.includes(CED_URL) && route.references.includes(COURSE_URL) && route.references.includes(CLARIFICATIONS_URL) && route.officialItem === false && route.reproducedText === false && route.releaseEligible === false && route.reviewStatus === 'source-reviewed-editorial-pass' && route.independentExpertReviewStatus === 'pending'), 'foundational-document-routing', 'Each foundational document route must carry usable item, lesson, source, and review metadata.');
requireCondition(pack.learningRouteMode === 'section-linked-item-routes' && pack.practiceRouting?.sectionCount === 15 && pack.practiceRouting?.itemCount === 480 && pack.practiceRouting?.uniqueItemCount === 480 && pack.practiceRouting?.foundationItemCount === 100 && pack.practiceRouting?.depthItemCount === 210 && pack.practiceRouting?.transferItemCount === 170 && pack.practiceRouting?.topicDrillMapCount === 60, 'study-routing', 'The pack must declare complete section-linked, three-angle, and topic-level practice routing.');
requireCondition(pack.sections?.length === 96 && pack.sections.every((section) => Array.isArray(section.itemIds) && section.itemIds.length === 5), 'bank-inventory', 'The ninety-six five-item internal banks are incomplete.');
requireCondition(answerCounts[0] === 120 && answerCounts[1] === 120 && answerCounts[2] === 120 && answerCounts[3] === 120, 'answer-balance', 'Answer positions must be balanced at 120/120/120/120.');
requireCondition(expectedSkillIds.every((skillId) => skillCounts[skillId] > 0), 'subskill-coverage', 'Every current course subskill must be represented by at least one item.');
requireCondition(['C1', 'C2', 'C3', 'C4', 'C5'].every((practiceId) => practiceCounts[practiceId] > 0), 'skill-category-coverage', 'Every current course skill category must be represented.');
requireCondition(objectiveCatalog.length === 60 && new Set(objectiveCatalog.map((objective) => objective.topicId)).size === 60, 'learning-alignment', 'The sixty-topic learning-objective catalog is incomplete.');

// Verify Wave 7 quantitative political-science routines directly in QA
let verifiedQuantRoutineCount = 0;
for (const raw of [...wave7U1U2Items, ...wave7U3U5Items]) {
  if (typeof raw.mathCheck === 'function') {
    try {
      raw.mathCheck();
      verifiedQuantRoutineCount += 1;
    } catch (err) {
      addFinding('quant-verification', err.message, { recordId: raw.id });
    }
  }
}
requireCondition(verifiedQuantRoutineCount >= 12, 'quant-verification', 'Expected at least 12 verified quantitative U.S. Government routines; found ' + verifiedQuantRoutineCount + '.');

// Verify zero exact or near-duplicate prompts (Jaccard >= 0.80) for Wave 7 items within AP Gov and against AP Comp Gov & APUSH
{
  const tokenize = (s) => new Set(normalizeText(s).split(' ').filter((w) => w.length >= 3));
  const jaccard = (a, b) => {
    if (!a.size || !b.size) return 0;
    let inter = 0;
    for (const w of a) if (b.has(w)) inter += 1;
    return inter / (a.size + b.size - inter);
  };
  const govToks = items.map((it) => ({ id: it.id, norm: normalizeText(it.prompt), toks: tokenize(it.prompt) }));
  for (let i = 0; i < govToks.length; i += 1) {
    for (let j = Math.max(i + 1, 380); j < govToks.length; j += 1) {
      const sim = jaccard(govToks[i].toks, govToks[j].toks);
      if (sim >= 0.80) addFinding('prompt-originality', govToks[j].id + ' is near-duplicate of ' + govToks[i].id + ' (Jaccard=' + sim.toFixed(3) + ').', { recordId: govToks[j].id });
    }
  }
  const siblingPaths = [
    path.join(root, 'test_prep', 'ap_comparative_government_foundation_pilot.json'),
    path.join(root, 'test_prep', 'ap_us_history_foundation_pilot.json'),
  ];
  for (const sibPath of siblingPaths) {
    if (!fs.existsSync(sibPath)) continue;
    const sibItems = JSON.parse(fs.readFileSync(sibPath, 'utf8')).items || [];
    const sibToks = sibItems.map((it) => ({ id: it.id, norm: normalizeText(it.prompt), toks: tokenize(it.prompt) }));
    for (let j = 380; j < govToks.length; j += 1) {
      for (const s of sibToks) {
        if (govToks[j].norm === s.norm || jaccard(govToks[j].toks, s.toks) >= 0.80) {
          addFinding('cross-pack-originality', govToks[j].id + ' overlaps sibling pack item ' + s.id + '.', { recordId: govToks[j].id });
        }
      }
    }
  }
}

const prompts = new Map();
for (const item of items) {
  const record = { recordId: item.id };
  const choices = Array.isArray(item.choices) ? item.choices : [];
  const normalizedChoices = choices.map(normalizeText);
  const objective = objectiveById.get(item.learningObjectiveId);
  requireCondition(/^ap-usg-u[1-5]-\d{3}$/.test(String(item.id || '')) && item.templateVersion === 1 && item.itemSchemaVersion === 2, 'item-identity', item.id + ' has an invalid identity or schema.', record);
  requireCondition(item.type === 'single-choice' && item.taskForm === 'single-choice-foundation' && hasText(item.prompt, 20) && /\?$/.test(item.prompt), 'prompt-coherence', item.id + ' must be a complete single-choice question.', record);
  requireCondition(choices.length === 4 && new Set(choices).size === 4 && normalizedChoices.every((choice) => choice.length >= 8), 'one-best-answer', item.id + ' must have four distinct substantive choices.', record);
  requireCondition(Number.isInteger(item.answerIndex) && item.answerIndex >= 0 && item.answerIndex < 4, 'one-best-answer', item.id + ' has an invalid answer index.', record);
  requireCondition(hasText(item.rationale, 30) && Array.isArray(item.choiceRationales) && item.choiceRationales.length === 4 && item.choiceRationales.every((value) => hasText(value, 30)), 'substantive-feedback', item.id + ' must have item and option-level feedback.', record);
  // Option-level feedback must be specific to each distractor: no shared
  // boilerplate sentence, no repeat of the key's rationale, and no two
  // distractors explained by the same text.
  const distractorNotes = Array.isArray(item.choiceRationales) ? item.choiceRationales.filter((_, index) => index !== item.answerIndex).map((value) => normalizeText(value)) : [];
  requireCondition(distractorNotes.length === 3 && new Set(distractorNotes).size === 3 && !distractorNotes.includes(normalizeText(item.rationale)) && distractorNotes.every((note) => !/not the best answer because it does not match/i.test(note)), 'feedback-specificity', item.id + ' must explain each distractor with its own specific feedback.', record);
  // A key that runs much longer than every distractor is a length cue: a
  // test-wise learner can pick the elaborated option without reading it. The
  // key may still be the longest, but not by a quarter of its length.
  const choiceLengths = Array.isArray(item.choices) ? item.choices.map((choice) => String(choice || '').length) : [];
  const keyLength = choiceLengths[item.answerIndex] || 0;
  const longestDistractor = choiceLengths.filter((_, index) => index !== item.answerIndex).reduce((max, value) => Math.max(max, value), 0);
  requireCondition(longestDistractor > 0 && keyLength < longestDistractor * 1.25, 'choice-length-parity', item.id + ' must keep its distractors within a quarter of the key length.', record);
  requireCondition(Array.isArray(item.references) && item.references.includes(CED_URL) && item.references.every(validHttpsUrl), 'source-and-provenance', item.id + ' must include the official CED and valid public references.', record);
  requireCondition(Array.isArray(item.sourceDetails) && item.sourceDetails.length >= 2 && item.sourceDetails.every((source) => hasText(source.title) && hasText(source.organization) && validHttpsUrl(source.url)), 'source-and-provenance', item.id + ' must include source details.', record);
  requireCondition(item.provenance === 'native-original' && item.officialItem === false && item.releaseEligible === false && item.rights?.secureContentUsed === false && item.rights?.copiedOfficialQuestion === false, 'rights-boundary', item.id + ' must remain original and unreleased.', record);
  requireCondition(item.accessibility?.textOnly === true && item.accessibility?.linearReadingOrder === true && item.accessibility?.handsFreeContentCompatible === true, 'accessibility-boundary', item.id + ' must remain text-first and linear.', record);
  requireCondition(item.expertReview?.status === 'pending' && item.expertReview?.releaseBlocked === true && item.psychometricStatus === 'not-calibrated', 'review-boundary', item.id + ' must remain review-blocked and uncalibrated.', record);
  requireCondition(Array.isArray(item.topicIds) && item.topicIds.length === 1 && expectedTopicIds.includes(item.topicIds[0]) && objective && objective.topicId === item.topicIds[0] && objective.domainId === item.domainId && item.learningSectionId === objective.sectionId && Array.isArray(item.foundationalDocumentIds) && item.foundationalDocumentIds.every((documentId) => foundationalDocumentIdSet.has(documentId)), 'learning-alignment', item.id + ' has an incomplete topic or learning route.', record);
  requireCondition(/^C[1-5]$/.test(String(item.practiceId || '')) && /^[1-5]\.[A-F]$/.test(String(item.skillId || '')) && item.skillId.startsWith(item.practiceId.slice(1) + '.'), 'subskill-coverage', item.id + ' has an invalid category/subskill pairing.', record);
  const normalizedPrompt = normalizeText(item.prompt);
  if (prompts.has(normalizedPrompt)) addFinding('prompt-originality', item.id + ' duplicates ' + prompts.get(normalizedPrompt) + ' after normalization.', record);
  else prompts.set(normalizedPrompt, item.id);
  const itemTextFields = [item.prompt, ...choices, item.rationale, ...(Array.isArray(item.choiceRationales) ? item.choiceRationales : [])];
  requireCondition(itemTextFields.every((text) => !hasMojibake(text)), 'text-encoding-integrity', item.id + ' contains corrupted character encoding or ? mojibake.', record);
}

requireCondition(chapters.length === 5 && sections.length === 15 && checks.length === 15, 'library-inventory', 'The native library must contain five chapters, fifteen sections, and fifteen checks.', { asset: 'learning-library' });
requireCondition(library.flashcards?.length === 15 && library.memoryAids?.length === 5, 'library-inventory', 'The native library flashcard and memory-aid inventory is incomplete.', { asset: 'learning-library' });
requireCondition(library.summary?.chapters === 5 && library.summary?.sections === 15 && library.summary?.knowledgeChecks === 15 && library.summary?.flashcards === 15 && library.summary?.memoryAids === 5 && library.summary?.constructedResponseWorkshops === 5 && library.summary?.sourceReviewedConstructedResponseWorkshops === 5 && library.summary?.foundationalDocuments === 13 && library.summary?.sourceReviewedFoundationalDocuments === 13 && library.summary?.foundationalDocumentRoutes === 13 && library.summary?.sourceReviewedFoundationalDocumentRoutes === 13 && library.summary?.richLessonPrototypes === 5 && library.summary?.releaseEligibleRecords === 0, 'library-inventory', 'The declared learning-library summary does not match the generated inventory.', { asset: 'learning-library' });
const workshops = Array.isArray(library.constructedResponseWorkshops) ? library.constructedResponseWorkshops : [];
requireCondition(pack.capabilities?.frqWorkshopsIncluded === true && pack.constructedResponseWorkshopCount === 5 && library.workshopLabel && /unscored/i.test(library.workshopPracticeNote || ''), 'workshop-unscored-safeguards', 'The pack and library must declare five unscored response-planning workshops.', { asset: 'learning-library' });
requireCondition(workshops.length === 5 && new Set(workshops.map((workshop) => workshop.id)).size === 5, 'workshop-unscored-safeguards', 'The native library must contain five uniquely identified response-planning workshops.', { asset: 'learning-library' });
for (const workshop of workshops) {
  const record = { asset: 'learning-library', recordId: workshop.id };
  requireCondition(hasText(workshop.title, 20) && hasText(workshop.prompt, 80) && hasText(workshop.stimulus, 240) && workshop.type === 'unscored-planning-workshop', 'workshop-content-depth', workshop.id + ' must contain a substantive original planning workshop.', record);
  requireCondition(Array.isArray(workshop.taskParts) && workshop.taskParts.length === 3 && workshop.taskParts.every((part) => hasText(part, 20)) && Array.isArray(workshop.planningFrame) && workshop.planningFrame.length === 4 && workshop.planningFrame.every((step) => hasText(step?.label, 3) && hasText(step?.guidance, 20)), 'workshop-content-depth', workshop.id + ' must contain three task parts and four planning-frame steps.', record);
  requireCondition(Array.isArray(workshop.successCriteria) && workshop.successCriteria.length === 4 && workshop.successCriteria.every((criterion) => hasText(criterion, 20)) && Array.isArray(workshop.commonPitfalls) && workshop.commonPitfalls.length === 4 && workshop.commonPitfalls.every((pitfall) => hasText(pitfall, 20)) && Array.isArray(workshop.sampleOutline) && workshop.sampleOutline.length === 3 && workshop.sampleOutline.every((point) => hasText(point, 20)), 'workshop-content-depth', workshop.id + ' must contain self-check criteria, pitfalls, and a sample outline.', record);
  requireCondition(workshop.syntheticStimulus === true && workshop.unscored === true && workshop.automatedScoring === false && workshop.scorePrediction === false && workshop.officialItem === false && workshop.expertReviewStatus === 'pending' && workshop.releaseEligible === false, 'workshop-unscored-safeguards', workshop.id + ' must remain synthetic, unscored, non-predictive, and review-blocked.', record);
  requireCondition(Array.isArray(workshop.foundationalDocumentIds) && workshop.foundationalDocumentIds.every((documentId) => foundationalDocumentIdSet.has(documentId)) && workshop.rights?.secureCollegeBoardContentUsed === false && workshop.rights?.copiedOrRephrasedOfficialPrompt === false && workshop.rights?.copiedOfficialRubric === false && workshop.rights?.originalStimulus === true && workshop.accessibility?.stimulusFormat === 'plain text' && workshop.accessibility?.essentialVisualContent === false && workshop.accessibility?.readingOrder === 'linear' && workshop.accessibility?.independentReviewStatus === 'pending', 'workshop-unscored-safeguards', workshop.id + ' must declare original rights-safe and text-first accessibility boundaries.', record);
  requireCondition(Array.isArray(workshop.references) && workshop.references.includes(CED_URL) && workshop.references.includes(COURSE_URL) && workshop.reviewStatus === 'source-reviewed-editorial-pass' && /not an official College Board prompt/i.test(workshop.reviewNote || ''), 'source-and-provenance', workshop.id + ' must carry public framework references and an explicit unofficial boundary.', record);
}
const itemById = new Map(items.map((item) => [item.id, item]));
for (const route of packFoundationalDocumentRoutes) {
  const record = { recordId: route.id };
  const routeIds = Array.isArray(route.itemIds) ? route.itemIds : [];
  const foundationIds = Array.isArray(route.foundationItemIds) ? route.foundationItemIds : [];
  const depthIds = Array.isArray(route.depthItemIds) ? route.depthItemIds : [];
  const transferIds = Array.isArray(route.transferItemIds) ? route.transferItemIds : [];
  const routeDocumentId = route.documentId;
  requireCondition(new Set(routeIds).size === routeIds.length && routeIds.every((itemId) => itemById.has(itemId) && itemById.get(itemId).foundationalDocumentIds.includes(routeDocumentId)) && foundationIds.length + depthIds.length + transferIds.length === routeIds.length && foundationIds.every((itemId) => routeIds.includes(itemId) && itemById.get(itemId).practiceSlice === 'foundation-slice') && depthIds.every((itemId) => routeIds.includes(itemId) && itemById.get(itemId).practiceSlice === 'depth-slice') && transferIds.every((itemId) => routeIds.includes(itemId) && itemById.get(itemId).practiceSlice === 'transfer-slice') && route.practiceSliceCounts?.['foundation-slice'] === foundationIds.length && route.practiceSliceCounts?.['depth-slice'] === depthIds.length && route.practiceSliceCounts?.['transfer-slice'] === transferIds.length, 'foundational-document-routing', route.id + ' must link valid, uniquely partitioned practice items.', record);
  requireCondition(Array.isArray(route.chapterIds) && Array.isArray(route.sectionIds) && Array.isArray(route.workshopIds) && route.chapterIds.every((chapterId) => chapters.some((chapter) => chapter.id === chapterId)) && route.sectionIds.every((sectionId) => sections.some((section) => section.id === sectionId && route.chapterIds.includes(sectionId.split('-section-')[0]))) && route.workshopIds.every((workshopId) => workshops.some((workshop) => workshop.id === workshopId)), 'foundational-document-routing', route.id + ' must link existing chapters, lesson sections, and workshops.', record);
}
const practiceRoutes = sections.map((section) => section.practiceRoute);
const routedItemIds = practiceRoutes.flatMap((route) => Array.isArray(route?.itemIds) ? route.itemIds : []);
const routesAreComplete = practiceRoutes.length === 15 && practiceRoutes.every((route) => {
  const foundationIds = Array.isArray(route?.foundationItemIds) ? route.foundationItemIds : [];
  const depthIds = Array.isArray(route?.depthItemIds) ? route.depthItemIds : [];
  const transferIds = Array.isArray(route?.transferItemIds) ? route.transferItemIds : [];
  const routeIds = Array.isArray(route?.itemIds) ? route.itemIds : [];
  const topicCountsForRoute = route?.topicCounts && typeof route.topicCounts === 'object' ? Object.values(route.topicCounts) : [];
  const topicItemIds = route?.topicItemIds && typeof route.topicItemIds === 'object' ? route.topicItemIds : {};
  const topicMappedIds = Object.values(topicItemIds).flatMap((ids) => Array.isArray(ids) ? ids : []);
  return routeIds.length === route?.itemCount &&
    new Set(routeIds).size === routeIds.length &&
    foundationIds.length + depthIds.length + transferIds.length === routeIds.length &&
    foundationIds.every((id) => itemById.get(id)?.practiceSlice === 'foundation-slice') &&
    depthIds.every((id) => itemById.get(id)?.practiceSlice === 'depth-slice') &&
    transferIds.every((id) => itemById.get(id)?.practiceSlice === 'transfer-slice') &&
    routeIds.every((id) => itemById.has(id)) &&
    topicCountsForRoute.length > 0 &&
    topicCountsForRoute.every((count) => count >= 5) &&
    Object.keys(topicItemIds).length === topicCountsForRoute.length &&
    Object.entries(topicItemIds).every(([topicId, ids]) => Array.isArray(ids) && ids.length === route.topicCounts[topicId] && ids.every((id) => routeIds.includes(id) && itemById.get(id)?.topicIds?.[0] === topicId)) &&
    new Set(topicMappedIds).size === routeIds.length;
});
requireCondition(routesAreComplete && new Set(routedItemIds).size === 480 && routedItemIds.every((id) => itemById.has(id)) &&
  library.practiceRouting?.mode === 'section-linked-item-routes' &&
  library.practiceRouting?.sectionCount === 15 &&
  library.practiceRouting?.itemCount === 480 &&
  library.practiceRouting?.uniqueItemCount === 480 &&
  library.practiceRouting?.foundationItemCount === 100 &&
  library.practiceRouting?.depthItemCount === 210 &&
  library.practiceRouting?.transferItemCount === 170 &&
  library.practiceRouting?.topicDrillMapCount === 60,
  'study-routing', 'Every native lesson section must link unique, slice-labeled foundation, depth, and transfer practice items.', { asset: 'learning-library' });
for (const chapter of chapters) {
  requireCondition(Array.isArray(chapter.sections) && chapter.sections.length === 3 && chapter.foundationPrototype === true, 'library-content-structure', chapter.id + ' must contain three structured sections.', { asset: 'learning-library', recordId: chapter.id });
  for (const section of chapter.sections || []) {
    requireCondition(nativeBlocksAreValid(section.contentBlocks) && section.contentComplete === true && section.releaseEligible === false, 'library-content-structure', section.id + ' must contain linear structured lesson blocks.', { asset: 'learning-library', recordId: section.id });
  }
}
for (const check of checks) {
  requireCondition(Array.isArray(check.choices) && check.choices.length === 4 && Number.isInteger(check.answerIndex) && hasText(check.rationale, 30) && Array.isArray(check.references) && check.references.includes(CED_URL), 'library-content-structure', check.id + ' is incomplete.', { asset: 'learning-library', recordId: check.id });
}

advisories.push({
  check: 'expert-review-boundary',
  asset: 'pack',
  recordId: '',
  message: 'AP U.S. Government subject-expert, rights, accessibility, production, field-testing, and psychometric review remain pending.',
  requiresHumanJudgment: true,
});

const deploymentParity = [parity('pack', deployPackPath), parity('learning-library', deployLibraryPath)];
for (const result of deploymentParity) {
  if (result.status === 'pending-manifest-build') {
    advisories.push({
      check: 'deployment-parity',
      asset: result.asset,
      recordId: '',
      status: 'pending-manifest-build',
      message: result.asset + ' deployment mirror is pending manifest build and mirror sync.',
      requiresHumanJudgment: false,
    });
  }
}

const report = {
  blueprintCoverage: buildApBlueprintCoverage({ pack, library }),
  schemaVersion: 1,
  qaVersion: 'ap-usg-foundation-qa-v9',
  packId: PACK_ID,
  version: VERSION,
  generatedAt: '2026-08-20T00:00:00.000Z',
  automatedAssessment: findings.length === 0 ? 'pass' : 'fail',
  structuralFindings: findings,
  advisories,
  metrics: {
    itemCount: items.length,
    unitCount: domains.length,
    topicCount: expectedTopicIds.length,
    representedTopicCount: expectedTopicIds.filter((topicId) => topicCounts[topicId] > 0).length,
    topicsWithAtLeastTwoItems: expectedTopicIds.filter((topicId) => topicCounts[topicId] >= 2).length,
    topicsWithAtLeastThreeItems: expectedTopicIds.filter((topicId) => topicCounts[topicId] >= 3).length,
    topicsWithAtLeastFiveItems: expectedTopicIds.filter((topicId) => topicCounts[topicId] >= 5).length,
    topicsWithAtLeastSixItems: expectedTopicIds.filter((topicId) => topicCounts[topicId] >= 6).length,
    verifiedQuantRoutineCount,
    chapterCount: chapters.length,
    sectionCount: sections.length,
    knowledgeCheckCount: checks.length,
    flashcardCount: library.flashcards?.length || 0,
    memoryAidCount: library.memoryAids?.length || 0,
    constructedResponseWorkshopCount: workshops.length,
    foundationalDocumentCount: packFoundationalDocuments.length,
    representedFoundationalDocumentCount: Object.keys(foundationalDocumentCounts).length,
    foundationalDocumentRouteCount: packFoundationalDocumentRoutes.length,
    representedFoundationalDocumentRouteCount: new Set(packFoundationalDocumentRoutes.map((route) => route.documentId)).size,
    skillCategoryCount: Object.keys(practiceCounts).length,
    subskillCount: Object.keys(skillCounts).length,
    practiceSliceCounts,
    transferItemCount: practiceSliceCounts['transfer-slice'] || 0,
    transferTopicCount: Object.keys(transferTopicCounts).length,
    topicDrillMapCount: practiceRoutes.reduce((sum, route) => sum + Object.keys(route?.topicItemIds || {}).length, 0),
    answerPositionCounts: answerCounts,
  },
  coverage: {
    domains: domainCounts,
    topics: topicCounts,
    practiceCategories: practiceCounts,
    subskills: skillCounts,
  },
  deploymentParity,
  rightsBoundary: {
    secureCollegeBoardContentUsed: false,
    copiedOrRephrasedCollegeBoardQuestions: false,
    officialRubricTextUsed: false,
    releaseEligible: false,
  },
  reviewBoundary: {
    subjectExpertReview: 'pending',
    accessibilityReview: 'pending',
    psychometricCalibration: 'not-started',
    releaseBlocked: true,
  },
};

writeGeneratedFile(qaPath, JSON.stringify(report, null, 2) + '\n');
console.log('AP U.S. Government QA ' + report.automatedAssessment + ': ' + findings.length + ' structural findings, ' + report.metrics.itemCount + ' items, ' + report.metrics.representedTopicCount + '/' + report.metrics.topicCount + ' topics represented.');
if (findings.length > 0) process.exitCode = 1;
