#!/usr/bin/env node
'use strict';

// Structural, blueprint, math-verification, content-hygiene, and Vitest-quality-gate validator
// for the Digital SAT Independent Foundation Pilot pack and Learning Library.

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const { buildApBlueprintCoverage } = require('./ap_blueprint_coverage_core.cjs');
const { warningCodes, canonical } = require('./non_eppp_warning_checks.cjs');
const {
  SAT_OVERVIEW_URL,
  SAT_FRAMEWORK_URL,
  ALLOWED_HOSTS,
  DSAT_SKILLS,
  DSAT_UNITS,
  OFFICIAL_TOPIC_IDS,
} = require('./digital_sat_blueprint.cjs');
const { verifyDigitalSatMath } = require('./digital_sat_items_math.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'digital_sat_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'digital_sat_foundation_pilot_learning_library.json');
const deployPackPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'digital_sat_foundation_pilot.json');
const deployLibraryPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'digital_sat_foundation_pilot_learning_library.json');
const reportPath = path.join(root, 'test_prep', 'digital_sat_foundation_pilot_qa.json');
const PRE_MIRROR = process.argv.includes('--pre-mirror');

const expectedUnits = DSAT_UNITS.map((u) => u.id);
const expectedSkills = DSAT_SKILLS.map((s) => s.id);

const signalDefinitions = [
  ['asset-identity', 'Pack/library identity, version, internal-preview state, and companion cross-links are consistent.'],
  ['blueprint-and-domain-coverage', 'All 8 official Digital SAT domains (42-43 each: 170 RW + 170 Math), all 24 topics (14-15/topic), and all 6 skills are covered.'],
  ['one-best-answer', 'Every item and inline KC has 4 distinct choices, valid key, exact [85,85,85,85] / [6,6,6,6] A-D balance, and choice-length parity.'],
  ['math-verification', 'At least 169 Digital SAT Math items pass direct programmatic verification in Node with 0 failures.'],
  ['substantive-feedback', 'Every item has a unique rationale >= 110 chars and 4 distinct option-specific explanations >= 10 words.'],
  ['learning-alignment', 'Every item resolves to an internal objective, topic, chapter, section route, and skill.'],
  ['library-inventory', 'All native study layers match declared summary counts (8 ch, 24 sec, 24 KCs, 24 flashcards >= 80c, 8 aids, 8 diagrams, 8 quickRef, 32 glossary, 6 playbooks, 4 workshops, 10 sessions).'],
  ['library-content-structure', 'Native chapters, sections, diagrams, KCs (0 warnings, 0.0% tied-or-longer), and 4 workshops satisfy all uniqueness and depth invariants.'],
  ['source-and-provenance', 'Reputable public HTTPS references and native-original provenance markers are complete.'],
  ['rights-boundary', 'Unofficial, non-affiliated disclaimer and zero copyrighted College Board content flags remain intact.'],
  ['accessibility-boundary', 'Text-first, linear-reading-order, hands-free, and non-essential-visual accessibility gates are declared.'],
  ['text-hygiene', 'Zero ?/U+FFFD mojibake, zero broken punctuation, and zero glued-word defects across pack and library.'],
  ['prompt-originality', 'Zero exact or high-similarity (Jaccard >= 0.80) duplicate prompt pairs exist within Digital SAT or across 8 admissions/AP peers.'],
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
function jaccard(a, b) {
  const x = tokenSet(a); const y = tokenSet(b);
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
      if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('./test_prep/')) return;
      if (/\uFFFD|[A-Za-z]\?[A-Za-z]|\s\?\s/.test(val)) mojibakeHits.push({ asset: assetName, path: kp, sample: val.slice(0, 120) });
      if (brokenPunctRe.test(val)) brokenPunctHits.push({ asset: assetName, path: kp, sample: val.slice(0, 120) });
      const cleaned = val.replace(/\b(U\.S\.|D\.C\.|St\.|Dr\.|Jr\.|Mr\.|Mrs\.|Ms\.|e\.g\.|i\.e\.|vs\.|c\.|Vol\.|Ph\.D\.|No\.|Fig\.|a\.m\.|p\.m\.)/g, '');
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
const findings = [];
const advisories = [];

function addFinding(check, message, detail = {}) {
  findings.push({ check, asset: detail.asset || 'pack', recordId: detail.recordId || '', message });
}
function requireCondition(cond, check, message, detail) { if (!cond) addFinding(check, message, detail); }
function checkReferences(recs, min = 3) {
  return Array.isArray(recs) && recs.length >= min && recs.every((u) => validHttpsUrl(u) && ALLOWED_HOSTS.has(new URL(u).hostname.toLowerCase()));
}

// 1. Identity & disclaimer
requireCondition(
  pack.schemaVersion === 1 && pack.itemSchemaVersion === 2 &&
    pack.id === 'digital-sat-foundation-pilot' &&
    pack.version === '1.0.0-internal-preview' && pack.status === 'preview' && pack.visibility === 'internal' &&
    pack.released === false && pack.releaseEligible === false && pack.officialItem === false,
  'asset-identity', 'Pack schema, identity, version, or internal-preview boundaries are invalid.'
);
requireCondition(
  library.schemaVersion === 1 && library.librarySchemaVersion === 1 &&
    library.libraryId === 'digital-sat-foundation-pilot-learning-library' &&
    library.packId === pack.id && library.version === pack.version &&
    library.released === false && library.releaseEligible === false && library.officialItem === false,
  'asset-identity', 'Learning library schema, identity, or boundaries are invalid.', { asset: 'learning-library' }
);
requireCondition(
  /unofficial/i.test(String(pack.disclaimer || '')) && /not affiliated with|not endorsed by/i.test(String(pack.disclaimer || '')),
  'rights-boundary', 'Pack must include a clear unofficial, non-affiliated disclaimer.'
);

// 2. Domains, skills, objectives, items
const domains = Array.isArray(pack.domains) ? pack.domains : [];
const items = Array.isArray(pack.items) ? pack.items : [];
const chapters = Array.isArray(library.chapters) ? library.chapters : [];
const sections = chapters.flatMap((ch) => ch.sections || []);
const checks = chapters.flatMap((ch) => ch.knowledgeChecks || []);
const objectiveCatalog = pack.blueprint?.learningObjectiveCatalog || [];
const objectiveById = new Map(objectiveCatalog.map((o) => [o.id, o]));

const expectedDomainCounts = [43, 43, 42, 42, 43, 43, 42, 42];
requireCondition(
  domains.length === 8 &&
    expectedUnits.every((u, idx) => domains.some((d) => d.id === u && d.itemCount === expectedDomainCounts[idx])) &&
    Math.abs(domains.reduce((s, d) => s + Number(d.weight || 0), 0) - 1) < 1e-10,
  'blueprint-and-domain-coverage', `Exactly 8 official Digital SAT domains with counts ${JSON.stringify(expectedDomainCounts)} (170 RW + 170 Math) and weights summing to 1.0 are required.`
);
const answerCounts = countBy(items, (i) => i.answerIndex);
const unitCounts = countBy(items, (i) => i.domainId);
const skillCounts = countBy(items, (i) => i.practiceId);
requireCondition(items.length === 340 && new Set(items.map((i) => i.id)).size === 340, 'asset-identity', 'Pack must contain 340 unique items.');
requireCondition(
  answerCounts[0] === 85 && answerCounts[1] === 85 && answerCounts[2] === 85 && answerCounts[3] === 85,
  'one-best-answer', `Answer keys must be balanced 85/85/85/85 across A-D, got ${JSON.stringify(answerCounts)}.`
);
requireCondition(
  Array.isArray(pack.sections) && pack.sections.length === 68 && pack.sections.every((s) => s.itemIds?.length === 5),
  'asset-identity', 'Pack must expose 68 complete five-item banks.'
);
requireCondition(expectedSkills.every((s) => (skillCounts[s] || 0) > 0), 'blueprint-and-domain-coverage', 'All 6 Digital SAT reasoning skills must be covered.');

// 3. Direct programmatic Math verification
const mathResults = verifyDigitalSatMath();
const mathFailures = mathResults.filter((r) => !r.ok);
requireCondition(
  mathResults.length >= 169 && mathFailures.length === 0,
  'math-verification', `Expected >= 169 verified Math routines with 0 failures; got ${mathResults.length} checked, ${mathFailures.length} failed.`
);

// 4. Item-level validation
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
  const normChoices = choices.map((c) => String(c || '').trim().toLowerCase());
  const crs = Array.isArray(item.choiceRationales) ? item.choiceRationales : [];
  const lens = choices.map((c) => String(c || '').length);
  const kl = lens[item.answerIndex] || 0;
  const maxD = lens.filter((_, i) => i !== item.answerIndex).reduce((m, v) => Math.max(m, v), 0);

  requireCondition(maxD > 0 && kl < maxD * 1.25, 'one-best-answer', `Choice-length parity violated (${kl} vs ${maxD}).`, { recordId });
  prompts.push({ id: recordId, prompt: item.prompt });
  requireCondition(
    /^dsat-d[1-8]-\d{3}$/.test(recordId) && item.type === 'single-choice' && normalizeText(item.prompt).length >= 24 &&
      choices.length === 4 && new Set(normChoices).size === 4 && Number.isInteger(item.answerIndex) && item.answerIndex >= 0 && item.answerIndex <= 3,
    'one-best-answer', 'Item prompt, 4 distinct choices, or answerIndex invalid.', { recordId }
  );
  requireCondition(
    String(item.rationale || '').trim().length >= 110 && wordCount(item.rationale) >= 15 &&
      (ratCounts.get(canonical(item.rationale || '')) || 0) === 1 &&
      crs.length === 4 && new Set(crs.map(normalizeText)).size === 4 &&
      crs.every((t) => wordCount(t) >= 10 && (crCounts.get(canonical(t)) || 0) <= 3),
    'substantive-feedback', `Item rationale (${String(item.rationale || '').trim().length}c) or choiceRationales failed depth/uniqueness.`, { recordId }
  );
  requireCondition(
    objective && objective.domainId === item.domainId && objective.topicId === item.topicIds?.[0] &&
      objective.chapterId === item.chapterIds?.[0] && objective.sectionId === item.learningSectionId,
    'learning-alignment', 'Item does not resolve cleanly to its objective, chapter, and section route.', { recordId }
  );
  requireCondition(checkReferences(item.references, 3) && item.provenance === 'native-original' && item.officialItem === false, 'source-and-provenance', 'Item references or provenance invalid.', { recordId });
  requireCondition(item.rights?.secureContentUsed === false && item.rights?.copiedOfficialQuestion === false && item.releaseEligible === false, 'rights-boundary', 'Item rights boundary regressed.', { recordId });
  requireCondition(item.accessibility?.textOnly === true && item.accessibility?.essentialVisual === false && item.accessibility?.linearReadingOrder === true && item.accessibility?.handsFreeContentCompatible === true, 'accessibility-boundary', 'Item accessibility declarations incomplete.', { recordId });
}

// 5. Prompt originality (internal + 8 admissions/AP peer packs)
const nearDuplicatePairs = [];
for (let i = 0; i < prompts.length; i += 1) {
  for (let j = i + 1; j < prompts.length; j += 1) {
    const sim = jaccard(prompts[i].prompt, prompts[j].prompt);
    if (normalizeText(prompts[i].prompt) === normalizeText(prompts[j].prompt) || sim >= 0.80) {
      nearDuplicatePairs.push({ left: prompts[i].id, right: prompts[j].id, similarity: Number(sim.toFixed(3)) });
    }
  }
}
requireCondition(nearDuplicatePairs.length === 0, 'prompt-originality', `Detected ${nearDuplicatePairs.length} duplicate/near-duplicate prompt pairs.`);

const PEER_PACK_FILES = [
  'psat_nmsqt_foundation_pilot.json',
  'act_foundation_pilot.json',
  'gre_general_foundation_pilot.json',
  'gmat_focus_foundation_pilot.json',
  'ap_precalculus_foundation_pilot.json',
  'ap_calculus_ab_foundation_pilot.json',
  'ap_statistics_foundation_pilot.json',
  'ap_english_language_foundation_pilot.json',
];
const crossPackOverlaps = [];
let crossPackPeersChecked = 0;
const dsatPromptMeta = prompts.map((p) => ({ id: p.id, norm: normalizeText(p.prompt), tokens: tokenSet(p.prompt) }));
for (const peerFile of PEER_PACK_FILES) {
  const peerPath = path.join(root, 'test_prep', peerFile);
  if (!fs.existsSync(peerPath)) continue;
  crossPackPeersChecked += 1;
  const peerJson = JSON.parse(fs.readFileSync(peerPath, 'utf8'));
  const peerItems = Array.isArray(peerJson.items) ? peerJson.items : [];
  for (const peerItem of peerItems) {
    const pNorm = normalizeText(peerItem.prompt || '');
    const pToks = tokenSet(peerItem.prompt || '');
    for (const d of dsatPromptMeta) {
      if (d.norm === pNorm) {
        crossPackOverlaps.push({ dsatId: d.id, peerFile, peerId: peerItem.id, similarity: 1 });
        continue;
      }
      let hit = 0;
      for (const t of d.tokens) if (pToks.has(t)) hit += 1;
      const u = d.tokens.size + pToks.size - hit;
      const sim = u ? hit / u : 0;
      if (sim >= 0.80) {
        crossPackOverlaps.push({ dsatId: d.id, peerFile, peerId: peerItem.id, similarity: Number(sim.toFixed(3)) });
      }
    }
  }
}
requireCondition(
  crossPackPeersChecked === PEER_PACK_FILES.length && crossPackOverlaps.length === 0,
  'prompt-originality',
  `Cross-pack overlap check across ${crossPackPeersChecked}/${PEER_PACK_FILES.length} peers found ${crossPackOverlaps.length} overlap(s): ${JSON.stringify(crossPackOverlaps.slice(0, 5))}`
);

// 6. Text hygiene
const packH = scanTextHygiene(pack, 'pack');
const libH = scanTextHygiene(library, 'learning-library');
const allMoj = [...packH.mojibakeHits, ...libH.mojibakeHits];
const allGlued = [...packH.gluedHits, ...libH.gluedHits];
const allPunct = [...packH.brokenPunctHits, ...libH.brokenPunctHits];
requireCondition(allMoj.length === 0, 'text-hygiene', `Detected ${allMoj.length} mojibake hits.`);
requireCondition(allGlued.length === 0, 'text-hygiene', `Detected ${allGlued.length} glued-word hits: ${JSON.stringify(allGlued.slice(0, 3))}`);
requireCondition(allPunct.length === 0, 'text-hygiene', `Detected ${allPunct.length} broken-punctuation hits.`);

// 7. Library inventory & Vitest quality gates
const diagrams = library.diagrams || [];
const diagramPlacements = library.diagramPlacements || [];
const workshops = library.constructedResponseWorkshops || [];
const flashcards = library.flashcards || [];
const memoryAids = library.memoryAids || [];

requireCondition(
  chapters.length === 8 && sections.length === 24 && checks.length === 24 &&
    flashcards.length === 24 && memoryAids.length === 8 &&
    diagrams.length === 8 && diagramPlacements.length === 8 &&
    (library.quickReference || []).length === 8 && (library.glossary || []).length === 32 &&
    (library.misconceptionRemediationPlaybooks || []).length === 6 && workshops.length === 4 &&
    (library.topicDiagnosticRoutes || []).length === 24 && (library.studySessionPlans || []).length === 10 &&
    (library.spacedReviewPlans || []).length === 8 && (library.unitReviewRoutes || []).length === 8 &&
    (library.reviewLadders || []).length === 3 && (library.practiceForms || []).length === 3,
  'library-inventory', 'Native Digital SAT learning library inventory counts do not match specification.', { asset: 'learning-library' }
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
    flashcards.every((c) => String(c.back || '').trim().length >= 80),
  'library-inventory', 'All 24 flashcards must have unique fronts, unique backs, and back >= 80 chars.', { asset: 'learning-library' }
);
requireCondition(new Set(memoryAids.map((m) => canonical(m.content))).size === memoryAids.length, 'library-inventory', 'All 8 memory aids must be unique.', { asset: 'learning-library' });
for (const field of ['keyTerms', 'examples', 'commonMisconceptions', 'workedDataExample', 'retrievalPrompts', 'transferMove']) {
  requireCondition(new Set(sections.map((s) => JSON.stringify(s[field]))).size === sections.length, 'library-content-structure', `Section field ${field} must be 100% unique across all 24 sections.`, { asset: 'learning-library' });
}
for (const field of ['prompt', 'stimulus', 'taskParts', 'planningFrame', 'successCriteria', 'commonPitfalls', 'sampleOutline']) {
  requireCondition(new Set(workshops.map((w) => JSON.stringify(w[field]))).size === workshops.length, 'library-content-structure', `Workshop field ${field} must be 100% unique across all 4 workshops.`, { asset: 'learning-library' });
}
requireCondition(chapters.every((ch) => ch.sections?.length === 3 && ch.sections.every((sec) => nativeBlocksAreValid(sec.contentBlocks))), 'library-content-structure', 'Every chapter section must satisfy native block depth.', { asset: 'learning-library' });

// 8. Blueprint core check
const blueprintCoverage = buildApBlueprintCoverage({ pack, library });
requireCondition(
  blueprintCoverage.gaps.length === 0 &&
    blueprintCoverage.emptyLibraryLayers.length === 0 &&
    blueprintCoverage.crossReferences.unresolvedCount === 0 &&
    blueprintCoverage.testWiseness.advisories.length === 0 &&
    blueprintCoverage.topics.coveragePercent === 100 &&
    blueprintCoverage.topics.minItemsPerDeclaredTopic >= 14,
  'blueprint-core-integrity',
  `Blueprint core failed: gaps=${JSON.stringify(blueprintCoverage.gaps)}, empty=${JSON.stringify(blueprintCoverage.emptyLibraryLayers)}, unresolved=${blueprintCoverage.crossReferences.unresolvedCount}, adv=${JSON.stringify(blueprintCoverage.testWiseness.advisories)}`
);

// 9. Deployment parity
function inspectParity(assetName, srcAsset, depPath) {
  if (!fs.existsSync(depPath)) {
    return { asset: assetName, status: PRE_MIRROR ? 'pending-mirror' : 'not-present-prebuild', blocking: false, sourceSha256: srcAsset.sha256, deploySha256: null };
  }
  const depSha = crypto.createHash('sha256').update(fs.readFileSync(depPath)).digest('hex');
  const ok = depSha === srcAsset.sha256;
  if (!ok && PRE_MIRROR) return { asset: assetName, status: 'pending-mirror', blocking: false, sourceSha256: srcAsset.sha256, deploySha256: depSha };
  if (!ok) addFinding('deployment-parity', `${assetName} deployment mirror is not byte-identical to source.`);
  return { asset: assetName, status: ok ? 'pass' : 'mismatch', blocking: !ok, sourceSha256: srcAsset.sha256, deploySha256: depSha };
}
const deploymentParity = [
  inspectParity('pack', packAsset, deployPackPath),
  inspectParity('learning-library', libraryAsset, deployLibraryPath),
];

const checksBySignal = new Map(signalDefinitions.map(([id]) => [id, { id, status: 'pass', findingCount: 0 }]));
for (const f of findings) {
  const sig = checksBySignal.get(f.check);
  if (sig) { sig.status = 'fail'; sig.findingCount += 1; }
}
const automatedAssessment = findings.length === 0 ? 'pass' : 'fail';

const report = {
  blueprintCoverage,
  reportId: 'digital-sat-foundation-qa',
  schemaVersion: 1,
  generatedAt: '2026-11-28T00:00:00.000Z',
  packId: pack.id,
  version: pack.version,
  status: automatedAssessment,
  automatedAssessment,
  structuralFindings: findings,
  editorialAdvisories: advisories,
  signals: signalDefinitions.map(([id, description]) => ({ ...checksBySignal.get(id), description })),
  metrics: {
    itemCount: items.length,
    domainCount: domains.length,
    officialTopicCount: OFFICIAL_TOPIC_IDS.length,
    topicCoveragePercent: blueprintCoverage.topics.coveragePercent,
    minItemsPerDeclaredTopic: blueprintCoverage.topics.minItemsPerDeclaredTopic,
    unitCounts,
    skillCounts,
    answerCounts: { A: Number(answerCounts[0] || 0), B: Number(answerCounts[1] || 0), C: Number(answerCounts[2] || 0), D: Number(answerCounts[3] || 0) },
    verifiedMathRoutineCount: mathResults.length,
    chapterCount: chapters.length,
    sectionCount: sections.length,
    knowledgeCheckCount: checks.length,
    kcAnswerDist: kcAnsDist,
    kcTiedOrLongerCount: kcTied,
    flashcardCount: flashcards.length,
    memoryAidCount: memoryAids.length,
    diagramCount: diagrams.length,
    quickReferenceCount: (library.quickReference || []).length,
    glossaryTermCount: (library.glossary || []).length,
    misconceptionPlaybookCount: (library.misconceptionRemediationPlaybooks || []).length,
    workshopCount: workshops.length,
    studySessionCount: (library.studySessionPlans || []).length,
    nearDuplicatePairCount: nearDuplicatePairs.length,
    crossPackPeersChecked,
    crossPackOverlapCount: crossPackOverlaps.length,
    mojibakeCount: allMoj.length,
    gluedWordCount: allGlued.length,
    brokenPunctCount: allPunct.length,
  },
  inputs: {
    packSha256: packAsset.sha256,
    learningLibrarySha256: libraryAsset.sha256,
    officialBlueprintUrl: SAT_FRAMEWORK_URL,
    officialOverviewUrl: SAT_OVERVIEW_URL,
  },
  deploymentParity,
  releaseBlockers: [
    'Independent Digital SAT literacy and mathematics subject-expert review',
    'Independent accessibility and production validation',
    'Rights review and framework reverification',
    'Field testing and psychometric calibration',
  ],
};

writeGeneratedFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(
  `Digital SAT foundation QA ${automatedAssessment}: ${items.length} items, ${domains.length} domains, ${OFFICIAL_TOPIC_IDS.length}/${OFFICIAL_TOPIC_IDS.length} topics (min ${blueprintCoverage.topics.minItemsPerDeclaredTopic}/topic), ${mathResults.length} verified math routines, ${kcTied}/${checks.length} KC tied, ${findings.length} structural findings.`
);
if (findings.length) {
  console.error('Hard findings:', JSON.stringify(findings.slice(0, 20), null, 2));
  process.exitCode = 1;
}
