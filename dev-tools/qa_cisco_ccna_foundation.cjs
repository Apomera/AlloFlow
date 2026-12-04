#!/usr/bin/env node
'use strict';

// Structural, blueprint, Cisco IOS/VLSM/wildcard/OSPF/STP/JSON quantitative verification,
// cross-pack originality, content hygiene, and Vitest quality-gate validator for Cisco CCNA (200-301 v1.1).

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const { buildApBlueprintCoverage } = require('./ap_blueprint_coverage_core.cjs');
const { warningCodes, canonical } = require('./non_eppp_warning_checks.cjs');
const {
  ALLOWED_HOSTS,
  CCNA_SKILLS,
  OFFICIAL_TOPIC_IDS,
} = require('./cisco_ccna_blueprint.cjs');
const { verifyCiscoCcnaRoutines } = require('./build_cisco_ccna_foundation.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'cisco_ccna_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'cisco_ccna_foundation_pilot_learning_library.json');
const deployPackPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'cisco_ccna_foundation_pilot.json');
const deployLibraryPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'cisco_ccna_foundation_pilot_learning_library.json');
const reportPath = path.join(root, 'test_prep', 'cisco_ccna_foundation_pilot_qa.json');
const PRE_MIRROR = process.argv.includes('--pre-mirror');

const CROSS_PACK_FILES = [
  'comptia_network_plus_foundation_pilot.json',
  'comptia_security_plus_foundation_pilot.json',
  'comptia_a_plus_foundation_pilot.json',
  'aws_cloud_practitioner_foundation_pilot.json',
  'azure_fundamentals_foundation_pilot.json',
  'ap_computer_science_principles_foundation_pilot.json',
  'ap_computer_science_a_foundation_pilot.json',
  'pmi_project_management_foundation_pilot.json',
  'finra_sie_foundation_pilot.json',
  'osha_30_safety_foundation_pilot.json',
];

const expectedDomainCounts = {
  'ccna-network-fundamentals': 60,
  'ccna-network-access': 60,
  'ccna-ip-connectivity': 75,
  'ccna-ip-services': 30,
  'ccna-security-fundamentals': 45,
  'ccna-automation-programmability': 30,
};
const expectedSkills = CCNA_SKILLS.map((s) => s.id);

const signalDefinitions = [
  ['asset-identity', 'Pack/library identity, version, batchSize 5, workforce-vocational category, and internal-preview boundaries are consistent.'],
  ['blueprint-and-domain-coverage', 'All 6 official Cisco CCNA 200-301 v1.1 domains (60/60/75/30/45/30 = 300 items), all 24 topics, 60 five-item banks, and all 6 skills are covered.'],
  ['one-best-answer', 'Every item and inline KC has 4 distinct choices, valid key, exact [75,75,75,75] / [6,6,6,6] A-D balance, and choice-length parity.'],
  ['technical-verification', 'At least 100 Cisco IOS/VLSM/routing/wildcard/STP/JSON quantitative routines pass direct programmatic verification in Node with 0 failures.'],
  ['substantive-feedback', 'Every item has a unique rationale >= 110 chars and 4 distinct option-specific explanations >= 10 words.'],
  ['learning-alignment', 'Every item resolves to an internal objective, topic, chapter, section route, and CCNA skill.'],
  ['library-inventory', 'All native study layers match declared summary counts (6 ch, 24 sec, 24 KCs, 24 flashcards >= 80c, 6 aids, 6 diagrams, 6 quickRef, 36 glossary, 6 playbooks, 4 IOS workshops, 12 sessions).'],
  ['library-content-structure', 'Native chapters, sections, diagrams, KCs (0 warnings, 0.0% tied-or-longer), and 4 IOS CLI workshops satisfy all uniqueness and depth invariants.'],
  ['source-and-provenance', 'Reputable public HTTPS references (Cisco, IETF RFC, IANA) and native-original provenance markers are complete.'],
  ['rights-boundary', 'Unofficial, non-affiliated Cisco/CCNA disclaimer and zero copyrighted exam content flags remain intact.'],
  ['accessibility-boundary', 'Text-first, linear-reading-order, hands-free, and non-essential-visual accessibility gates are declared.'],
  ['text-hygiene', 'Zero ?/U+FFFD mojibake, zero broken punctuation, and zero glued-word defects across pack and library.'],
  ['prompt-originality', 'Zero internal or cross-pack (Network+, Security+, A+, AWS, Azure, AP CSP, AP CSA, PMI, FINRA, OSHA) exact/near-duplicate prompt pairs (Jaccard >= 0.80) exist.'],
  ['blueprint-core-integrity', 'ap_blueprint_coverage_core reports zero structural gaps, zero empty library layers, zero unresolved cross-references, and zero test-wiseness advisories.'],
  ['deployment-parity', 'Source and deployment mirrors are byte-identical when present.'],
];

function readAsset(filePath) {
  const bytes = fs.readFileSync(filePath);
  return { bytes, json: JSON.parse(bytes.toString('utf8')), sha256: crypto.createHash('sha256').update(bytes).digest('hex') };
}
function wordCount(v) { return String(v || '').trim().split(/\s+/).filter(Boolean).length; }
function normalizeText(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' '); }
function tokenSet(v) { return new Set((normalizeText(v).match(/[a-z0-9]+/g) || []).filter((t) => t.length > 2)); }
function jaccardSets(x, y) {
  let hit = 0; for (const t of x) if (y.has(t)) hit += 1;
  const u = x.size + y.size - hit; return u ? hit / u : 0;
}
function validHttpsUrl(v) { try { return new URL(v).protocol === 'https:'; } catch (_) { return false; } }
function countBy(arr, fn) { return arr.reduce((m, r) => { const k = String(fn(r)); m[k] = (m[k] || 0) + 1; return m; }, {}); }

function nativeBlocksAreValid(blocks) {
  if (!Array.isArray(blocks) || blocks.length < 8) return false;
  return blocks.every((b) => {
    if (!b || typeof b !== 'object') return false;
    if (b.type === 'paragraph') return wordCount(b.text) >= 3 && Array.isArray(b.runs) && b.runs.length > 0;
    if (b.type === 'list') return Array.isArray(b.items) && b.items.length >= 2 && b.items.every((it) => wordCount(it?.text) >= 3);
    if (b.type === 'table') return Array.isArray(b.rows) && b.rows.length >= 3 && b.rows.every((r) => Array.isArray(r.cells) && r.cells.length >= 2);
    return false;
  });
}

function scanTextHygiene(obj, assetName) {
  const mojibakeHits = []; const gluedHits = []; const brokenPunctHits = [];
  const brokenPunctRe = /(?<!\.)\.\.(?!\.)|,,|\?\.|!\./;
  function walk(val, kp) {
    if (typeof val === 'string') {
      if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('./test_prep/') || kp.endsWith('.svgMarkup')) return;
      if (/\uFFFD|[A-Za-z]\?[A-Za-z]|\s\?\s/.test(val)) mojibakeHits.push({ asset: assetName, path: kp, sample: val.slice(0, 120) });
      if (brokenPunctRe.test(val)) brokenPunctHits.push({ asset: assetName, path: kp, sample: val.slice(0, 120) });
      const cleaned = val.replace(/\b(U\.S\.|D\.C\.|St\.|Dr\.|Jr\.|Mr\.|Mrs\.|Ms\.|e\.g\.|i\.e\.|vs\.|c\.|Vol\.|Ph\.D\.|No\.|Fig\.|a\.m\.|p\.m\.|Rev\.|Inc\.|Corp\.|sp\.)/g, '');
      if (/[a-z]{2,}\.[A-Z][a-z]+/.test(cleaned)) gluedHits.push({ asset: assetName, path: kp, sample: val.slice(0, 140) });
      return;
    }
    if (Array.isArray(val)) { val.forEach((v, i) => walk(v, `${kp}[${i}]`)); return; }
    if (val && typeof val === 'object') for (const [k, v] of Object.entries(val)) walk(v, kp ? `${kp}.${k}` : k);
  }
  walk(obj, '');
  return { mojibakeHits, gluedHits, brokenPunctHits };
}

const packAsset = readAsset(packPath);
const libraryAsset = readAsset(libraryPath);
const pack = packAsset.json;
const library = libraryAsset.json;
const items = Array.isArray(pack.items) ? pack.items : [];
const chapters = Array.isArray(library.chapters) ? library.chapters : [];
const sections = chapters.flatMap((c) => c.sections || []);
const checks = chapters.flatMap((c) => c.knowledgeChecks || []);
const objectiveIds = new Set((pack.blueprint?.learningObjectiveCatalog || []).map((o) => o.id));
const chapterIds = new Set(chapters.map((c) => c.id));
const sectionIds = new Set(sections.map((s) => s.id));
const skillIds = new Set((pack.blueprint?.skills || []).map((s) => s.id));

const findings = [];
const signalStats = Object.fromEntries(signalDefinitions.map(([id, description]) => [id, { id, description, passedChecks: 0, failedChecks: 0 }]));

function recordFinding(check, message, extra = {}) {
  findings.push({ check, severity: extra.severity || 'hard', asset: extra.asset || 'pack', recordId: extra.recordId || '', message });
}
function requireCondition(cond, check, message, extra = {}) {
  const s = signalStats[check];
  if (cond) { if (s) s.passedChecks += 1; return true; }
  if (s) s.failedChecks += 1;
  recordFinding(check, message, extra);
  return false;
}

// 1. Identity, rights, accessibility
requireCondition(
  pack.id === 'cisco-ccna-foundation-pilot' &&
    library.packId === pack.id &&
    library.libraryId === 'cisco-ccna-foundation-pilot-learning-library' &&
    pack.version === library.version &&
    pack.batchSize === 5 &&
    Array.isArray(pack.portfolioCategories) && pack.portfolioCategories.includes('workforce-vocational') &&
    pack.status === 'preview' && pack.visibility === 'internal' &&
    pack.released === false && pack.releaseEligible === false && pack.officialItem === false &&
    library.released === false && library.releaseEligible === false && library.officialItem === false,
  'asset-identity', 'Cisco CCNA pack/library identity, batchSize 5, workforce-vocational category, or internal-preview flags are invalid.'
);

requireCondition(
  /unofficial|not affiliated|independent/i.test(String(pack.disclaimer || '')) &&
    /Cisco|CCNA/i.test(String(pack.disclaimer || '')) &&
    pack.rightsPolicy?.secureCiscoContentUsed === false &&
    pack.rightsPolicy?.copiedOrRephrasedCiscoQuestions === false &&
    library.rightsPolicy?.secureCiscoContentUsed === false,
  'rights-boundary', 'Non-affiliated Cisco/CCNA disclaimer or zero-copyrighted-content rights flags are missing.'
);

requireCondition(
  pack.capabilities?.handsFreeContentCompatible === true &&
    pack.accessibilityGate?.essentialVisualItems === 0 &&
    library.accessibility?.essentialVisualItems === 0 &&
    library.accessibility?.diagramsRequiredForComprehension === false,
  'accessibility-boundary', 'Text-first / hands-free accessibility boundary is incomplete.'
);

// 2. Blueprint & domain coverage
const domainCounts = countBy(items, (i) => i.domainId);
const topicCounts = countBy(items, (i) => (i.topicIds || [])[0] || '');
const skillCounts = countBy(items, (i) => i.skillId || '');
requireCondition(items.length === 300, 'blueprint-and-domain-coverage', `Expected 300 Cisco CCNA items, found ${items.length}.`);
requireCondition((pack.sections || []).length === 60 && pack.sections.every((s) => (s.itemIds || []).length === 5), 'blueprint-and-domain-coverage', 'Expected 60 five-item banks.');
for (const [domId, exp] of Object.entries(expectedDomainCounts)) {
  requireCondition((domainCounts[domId] || 0) === exp, 'blueprint-and-domain-coverage', `Domain ${domId} expected ${exp} items, found ${domainCounts[domId] || 0}.`);
}
for (const tid of OFFICIAL_TOPIC_IDS) {
  requireCondition((topicCounts[tid] || 0) >= 7, 'blueprint-and-domain-coverage', `Topic ${tid} expected >= 7 items, found ${topicCounts[tid] || 0}.`);
}
for (const sid of expectedSkills) {
  requireCondition((skillCounts[sid] || 0) >= 20, 'blueprint-and-domain-coverage', `Skill ${sid} expected >= 20 items, found ${skillCounts[sid] || 0}.`);
}

// 3. Programmatic Cisco IOS / VLSM / routing / wildcard / STP / JSON verification
const routineResults = verifyCiscoCcnaRoutines();
const failedRoutines = routineResults.filter((r) => !r.ok);
requireCondition(routineResults.length >= 100, 'technical-verification', `Expected >= 100 verified Cisco CCNA routines, found ${routineResults.length}.`);
requireCondition(failedRoutines.length === 0, 'technical-verification', `${failedRoutines.length} Cisco CCNA verification routine(s) failed.`);

// 4. Item structure, A-D balance, choice-length parity, feedback, alignment, references
const answerDist = [0, 0, 0, 0];
const itemIds = new Set();
const promptMap = new Map();
const rationaleSet = new Set();
for (const it of items) {
  requireCondition(!itemIds.has(it.id), 'one-best-answer', `Duplicate item id ${it.id}.`, { recordId: it.id });
  itemIds.add(it.id);
  const choices = Array.isArray(it.choices) ? it.choices : [];
  requireCondition(choices.length === 4 && new Set(choices.map(normalizeText)).size === 4, 'one-best-answer', 'Item must have 4 distinct choices.', { recordId: it.id });
  const validIdx = Number.isInteger(it.answerIndex) && it.answerIndex >= 0 && it.answerIndex <= 3;
  requireCondition(validIdx, 'one-best-answer', 'Invalid answerIndex.', { recordId: it.id });
  if (validIdx) {
    answerDist[it.answerIndex] += 1;
    const ansLen = String(choices[it.answerIndex] || '').length;
    const maxDist = Math.max(...choices.filter((_, i) => i !== it.answerIndex).map((c) => String(c || '').length));
    requireCondition(ansLen <= Math.round(maxDist * 1.25) + 5, 'one-best-answer', `Choice-length parity violated (${ansLen} vs ${maxDist}).`, { recordId: it.id });
  }
  const rat = String(it.rationale || '').trim();
  const cRats = Array.isArray(it.choiceRationales) ? it.choiceRationales : [];
  requireCondition(
    rat.length >= 110 && !rationaleSet.has(canonical(rat)) && cRats.length === 4 &&
      new Set(cRats.map(normalizeText)).size === 4 && cRats.every((r) => wordCount(r) >= 10),
    'substantive-feedback', `Item rationale (${rat.length}c) or choiceRationales failed depth/uniqueness.`, { recordId: it.id }
  );
  rationaleSet.add(canonical(rat));
  requireCondition(
    objectiveIds.has(it.learningObjectiveId) && sectionIds.has(it.learningSectionId) &&
      (it.chapterIds || []).every((c) => chapterIds.has(c)) && skillIds.has(it.skillId),
    'learning-alignment', 'Item alignment to objective/section/chapter/skill failed.', { recordId: it.id }
  );
  requireCondition(
    Array.isArray(it.references) && it.references.length >= 2 &&
      it.references.every((u) => validHttpsUrl(u) && ALLOWED_HOSTS.has(new URL(u).hostname)) &&
      it.provenance === 'native-original' && it.officialItem === false &&
      it.accessibility?.handsFreeContentCompatible === true && it.accessibility?.essentialVisual === false,
    'source-and-provenance', 'Item references, provenance, or accessibility metadata invalid.', { recordId: it.id }
  );
  const normP = normalizeText(it.prompt);
  promptMap.set(it.id, { norm: normP, tokens: tokenSet(it.prompt) });
}
requireCondition(answerDist.every((n) => n === 75), 'one-best-answer', `Expected exact [75,75,75,75] answer balance, got ${JSON.stringify(answerDist)}.`);

// 5. Internal & cross-pack prompt originality (Jaccard >= 0.80)
const nearDuplicatePairs = [];
const entries = [...promptMap.entries()];
for (let i = 0; i < entries.length; i += 1) {
  for (let j = i + 1; j < entries.length; j += 1) {
    if (entries[i][1].norm === entries[j][1].norm || jaccardSets(entries[i][1].tokens, entries[j][1].tokens) >= 0.80) {
      nearDuplicatePairs.push([entries[i][0], entries[j][0]]);
    }
  }
}
const crossPackOverlaps = [];
const scannedPeerPacks = [];
for (const fname of CROSS_PACK_FILES) {
  const fpath = path.join(root, 'test_prep', fname);
  if (!fs.existsSync(fpath)) continue;
  scannedPeerPacks.push(fname);
  const other = JSON.parse(fs.readFileSync(fpath, 'utf8'));
  const otherItems = Array.isArray(other.items) ? other.items : [];
  for (const o of otherItems) {
    const oNorm = normalizeText(o.prompt || o.stem || '');
    const oTok = tokenSet(o.prompt || o.stem || '');
    for (const [id, data] of entries) {
      if (data.norm === oNorm || jaccardSets(data.tokens, oTok) >= 0.80) {
        crossPackOverlaps.push({ id, otherPack: fname, otherId: o.id });
      }
    }
  }
}
requireCondition(nearDuplicatePairs.length === 0, 'prompt-originality', `Detected ${nearDuplicatePairs.length} internal duplicate/near-duplicate prompt pairs.`);
requireCondition(crossPackOverlaps.length === 0, 'prompt-originality', `Detected ${crossPackOverlaps.length} cross-pack overlap(s): ${JSON.stringify(crossPackOverlaps.slice(0, 5))}`);

// 6. Text hygiene
const packH = scanTextHygiene(pack, 'pack');
const libH = scanTextHygiene(library, 'learning-library');
const allMoj = [...packH.mojibakeHits, ...libH.mojibakeHits];
const allGlued = [...packH.gluedHits, ...libH.gluedHits];
const allPunct = [...packH.brokenPunctHits, ...libH.brokenPunctHits];
requireCondition(allMoj.length === 0, 'text-hygiene', `Detected ${allMoj.length} mojibake hits: ${JSON.stringify(allMoj.slice(0, 3))}`);
requireCondition(allGlued.length === 0, 'text-hygiene', `Detected ${allGlued.length} glued-word hits: ${JSON.stringify(allGlued.slice(0, 3))}`);
requireCondition(allPunct.length === 0, 'text-hygiene', `Detected ${allPunct.length} broken-punctuation hits: ${JSON.stringify(allPunct.slice(0, 3))}`);

// 7. Library inventory & Vitest quality gates
const diagrams = library.diagrams || [];
const diagramPlacements = library.diagramPlacements || [];
const workshops = library.constructedResponseWorkshops || [];
const flashcards = library.flashcards || [];
const memoryAids = library.memoryAids || [];

requireCondition(
  chapters.length === 6 && sections.length === 24 && checks.length === 24 &&
    flashcards.length === 24 && memoryAids.length === 6 &&
    diagrams.length === 6 && diagramPlacements.length === 6 &&
    (library.quickReference || []).length === 6 && (library.glossary || []).length === 36 &&
    (library.misconceptionRemediationPlaybooks || []).length === 6 && workshops.length === 4 &&
    (library.topicDiagnosticRoutes || []).length === 24 && (library.studySessionPlans || []).length === 12 &&
    (library.spacedReviewPlans || []).length === 6 && (library.unitReviewRoutes || []).length === 6 &&
    (library.reviewLadders || []).length === 3 && (library.practiceForms || []).length === 3,
  'library-inventory', 'Native Cisco CCNA learning library inventory counts do not match specification.', { asset: 'learning-library' }
);

const kcPromptSet = new Set(); const kcRatSet = new Set(); const kcAnsDist = [0, 0, 0, 0]; let kcTied = 0;
for (const ck of checks) {
  const codes = warningCodes(ck);
  requireCondition(codes.length === 0, 'library-content-structure', `Inline KC ${ck.id} triggered warningCodes: ${codes.join(', ')}`, { asset: 'learning-library', recordId: ck.id });
  const kl = String(ck.choices[ck.answerIndex] || '').length;
  const md = Math.max(...ck.choices.filter((_, i) => i !== ck.answerIndex).map((c) => String(c || '').length));
  if (kl >= md) kcTied += 1;
  requireCondition(kl < md, 'one-best-answer', `Inline KC ${ck.id} key (${kl}c) must be strictly shorter than longest distractor (${md}c).`, { asset: 'learning-library', recordId: ck.id });
  const ratText = String(ck.rationale || '').trim();
  requireCondition(ratText.length >= 90, 'substantive-feedback', `Inline KC ${ck.id} rationale < 90 chars.`, { asset: 'learning-library', recordId: ck.id });
  const cp = canonical(ck.prompt); const cr = canonical(ratText);
  requireCondition(!kcPromptSet.has(cp) && !kcRatSet.has(cr), 'library-content-structure', `Duplicate KC prompt/rationale at ${ck.id}.`, { asset: 'learning-library', recordId: ck.id });
  kcPromptSet.add(cp); kcRatSet.add(cr); kcAnsDist[ck.answerIndex] += 1;
}
requireCondition(kcAnsDist.every((n) => n === 6), 'one-best-answer', `Inline KC answer balance must be [6,6,6,6], got ${JSON.stringify(kcAnsDist)}.`, { asset: 'learning-library' });
requireCondition(kcTied === 0, 'one-best-answer', `Inline KCs must have 0.0% tied-or-longer keys, got ${kcTied}/${checks.length}.`, { asset: 'learning-library' });

requireCondition(
  new Set(flashcards.map((c) => canonical(c.front))).size === flashcards.length &&
    new Set(flashcards.map((c) => canonical(c.back))).size === flashcards.length &&
    flashcards.every((c) => String(c.back || '').trim().length >= 80 && c.reviewStatus === 'source-reviewed-editorial-pass'),
  'library-inventory', 'All 24 flashcards must have unique fronts, unique backs >= 80 chars, and source-reviewed-editorial-pass status.', { asset: 'learning-library' }
);
requireCondition(new Set(memoryAids.map((m) => canonical(m.content))).size === memoryAids.length, 'library-inventory', 'All 6 memory aids must be unique.', { asset: 'learning-library' });
for (const field of ['keyTerms', 'examples', 'commonMisconceptions', 'workedDataExample', 'retrievalPrompts', 'transferMove']) {
  requireCondition(new Set(sections.map((s) => JSON.stringify(s[field]))).size === sections.length, 'library-content-structure', `Section field ${field} must be 100% unique across all 24 sections.`, { asset: 'learning-library' });
}
requireCondition(sections.every((s) => nativeBlocksAreValid(s.contentBlocks)), 'library-content-structure', 'Every section must contain valid native contentBlocks.', { asset: 'learning-library' });
requireCondition(
  diagrams.every((d) => d.originalDiagram === true && d.essentialVisual === false && String(d.svgMarkup || '').startsWith('<svg') && Array.isArray(d.textEquivalent) && d.textEquivalent.length >= 3),
  'library-content-structure', 'Diagrams must have original non-essential SVG + ordered textEquivalent.', { asset: 'learning-library' }
);
for (const wf of ['planningFrame', 'successCriteria', 'sampleOutline']) {
  requireCondition(new Set(workshops.map((w) => JSON.stringify(w[wf]))).size === workshops.length, 'library-content-structure', `Workshop field ${wf} must be unique across all 4 workshops.`, { asset: 'learning-library' });
}

// 8. Blueprint coverage core integrity
const blueprintCoverage = buildApBlueprintCoverage({ pack, library });
requireCondition(
  blueprintCoverage.gaps.length === 0 &&
    blueprintCoverage.emptyLibraryLayers.length === 0 &&
    blueprintCoverage.crossReferences.unresolvedCount === 0 &&
    blueprintCoverage.testWiseness.advisories.length === 0 &&
    blueprintCoverage.topics.coveragePercent === 100 &&
    blueprintCoverage.topics.minItemsPerDeclaredTopic >= 7,
  'blueprint-core-integrity',
  `Blueprint core failed: gaps=${JSON.stringify(blueprintCoverage.gaps)}, empty=${JSON.stringify(blueprintCoverage.emptyLibraryLayers)}, unresolved=${blueprintCoverage.crossReferences.unresolvedCount}, adv=${JSON.stringify(blueprintCoverage.testWiseness.advisories)}`
);

// 9. Deployment parity
const deploymentParity = [];
for (const [assetName, srcAsset, dstPath] of [['pack', packAsset, deployPackPath], ['learning-library', libraryAsset, deployLibraryPath]]) {
  if (!fs.existsSync(dstPath)) {
    deploymentParity.push({ asset: assetName, status: PRE_MIRROR ? 'deferred-pre-mirror' : 'missing', blocking: !PRE_MIRROR });
    if (!PRE_MIRROR) requireCondition(false, 'deployment-parity', `Missing deployment mirror ${dstPath}.`, { asset: assetName });
  } else {
    const dstAsset = readAsset(dstPath);
    const match = dstAsset.sha256 === srcAsset.sha256;
    deploymentParity.push({ asset: assetName, status: match ? 'pass' : (PRE_MIRROR ? 'deferred-pre-mirror' : 'mismatch'), blocking: !PRE_MIRROR && !match, sourceSha256: srcAsset.sha256, deploySha256: dstAsset.sha256 });
    if (!PRE_MIRROR) requireCondition(match, 'deployment-parity', `Deployment mirror mismatch for ${assetName}.`, { asset: assetName });
  }
}

const hardFindings = findings.filter((f) => f.severity === 'hard');
const report = {
  schemaVersion: 1,
  packId: pack.id,
  libraryId: library.libraryId,
  version: pack.version,
  status: hardFindings.length === 0 ? 'pass' : 'fail',
  generatedAt: '2026-12-03',
  preMirrorMode: PRE_MIRROR,
  metrics: {
    itemCount: items.length,
    domainCounts,
    topicCoverageCount: Object.keys(topicCounts).length,
    minItemsPerTopic: Math.min(...OFFICIAL_TOPIC_IDS.map((t) => topicCounts[t] || 0)),
    skillCounts,
    answerDistribution: answerDist,
    verifiedCcnaRoutines: routineResults.length,
    verifiedRoutinesPassed: routineResults.filter((r) => r.ok).length,
    chapterCount: chapters.length,
    sectionCount: sections.length,
    knowledgeCheckCount: checks.length,
    knowledgeCheckAnswerDistribution: kcAnsDist,
    knowledgeCheckTiedOrLongerCount: kcTied,
    flashcardCount: flashcards.length,
    workshopCount: workshops.length,
    nearDuplicatePromptPairs: nearDuplicatePairs.length,
    crossPackOverlaps: crossPackOverlaps.length,
    scannedPeerPacks,
    blueprintCoreStatus: blueprintCoverage.gaps.length === 0 ? 'pass' : 'fail',
  },
  blueprintCoverage,
  signals: Object.values(signalStats).map((s) => ({
    ...s,
    status: s.failedChecks === 0 ? 'pass' : 'fail',
  })),
  deploymentParity,
  structuralFindings: hardFindings,
};

writeGeneratedFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);

console.log(
  `Cisco CCNA 200-301 v1.1 foundation QA ${report.status}: ${items.length} items, ${Object.keys(domainCounts).length} domains, ${report.metrics.topicCoverageCount}/24 topics (min ${report.metrics.minItemsPerTopic}/topic), ${routineResults.length} verified routines, ${kcTied}/24 KC tied, ${crossPackOverlaps.length} cross-pack overlaps (${scannedPeerPacks.length} peers), ${hardFindings.length} structural findings.`
);
if (hardFindings.length > 0) {
  console.error('Hard findings:', JSON.stringify(hardFindings.slice(0, 20), null, 2));
  process.exit(1);
}
