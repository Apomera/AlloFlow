#!/usr/bin/env node
'use strict';

// Structural, blueprint, SOC/DFIR quantitative verification (>= 115 routines),
// cross-pack originality (CompTIA Security+ SY0-701, Network+ N10-009, A+, Cisco CCNA, AWS SAA-C03,
// and CompTIA Data+ when present), text-hygiene, and Vitest quality-gate validator for CompTIA CySA+ (CS0-003).

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const { buildApBlueprintCoverage } = require('./ap_blueprint_coverage_core.cjs');
const { warningCodes, canonical } = require('./non_eppp_warning_checks.cjs');
const {
  ALLOWED_HOSTS,
  CYSA_SKILLS,
  OFFICIAL_TOPIC_IDS,
} = require('./comptia_cysa_plus_blueprint.cjs');
const { verifyAllCysaRoutines } = require('./build_comptia_cysa_plus_foundation.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'comptia_cysa_plus_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'comptia_cysa_plus_foundation_pilot_learning_library.json');
const deployPackPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'comptia_cysa_plus_foundation_pilot.json');
const deployLibraryPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'comptia_cysa_plus_foundation_pilot_learning_library.json');
const reportPath = path.join(root, 'test_prep', 'comptia_cysa_plus_foundation_pilot_qa.json');
const PRE_MIRROR = process.argv.includes('--pre-mirror');

const PEER_PACK_REGEX = /^(?:comptia_security|comptia_network|comptia_a_plus|comptia_data_plus|cisco_ccna|aws_saa_c03).*\.json$/i;

const expectedDomainCounts = {
  'cysa-d1-secops': 99,
  'cysa-d2-vuln': 90,
  'cysa-d3-ir': 60,
  'cysa-d4-reporting': 51,
};
const expectedSkills = CYSA_SKILLS.map((s) => s.id);

const signalDefinitions = [
  ['asset-identity', 'Pack/library identity, version, batchSize 5, workforce-vocational category, and internal-preview boundaries are consistent.'],
  ['blueprint-and-domain-coverage', 'All 4 official CS0-003 domains (99/90/60/51 = 300 items), all 20 topics, 60 five-item banks, and all 5 skills are covered.'],
  ['one-best-answer', 'Every item and inline KC has 4 distinct choices, valid key, exact [75,75,75,75] / [5,5,5,5] A-D balance, and choice-length parity.'],
  ['quantitative-verification', 'At least 115 SOC/DFIR routines (CVSS v3.1/v4.0, UTC correlation, MTTD/MTTR/dwell math, Base64/hex/HTTP triage, YARA/Sigma, CIDR, EPSS/ALE) pass in Node with 0 failures.'],
  ['substantive-feedback', 'Every item has a unique rationale >= 110 chars and 4 distinct option-specific explanations >= 10 words; KC rationale >= 90 chars; flashcard back >= 80 chars.'],
  ['learning-alignment', 'Every item resolves to an internal objective, topic, chapter, section route, and CS0-003 skill.'],
  ['library-inventory', 'All native study layers match declared summary counts (4 ch, 20 sec, 20 KCs, 20 flashcards, 4 aids, 4 diagrams, 4 quickRef, 30 glossary, 6 playbooks, 4 CySA+ workshops, 20 routes, 10 sessions, 4 spaced, 4 unit routes, 3 ladders, 3 forms).'],
  ['library-content-structure', 'Native chapters, sections, diagrams, KCs (0 warnings, 0.0% tied-or-longer), and 4 CySA+ SOC/IR workshops satisfy all uniqueness and depth invariants.'],
  ['source-and-provenance', 'Reputable public HTTPS references (CompTIA, NIST, MITRE, OWASP, CISA) and native-original provenance markers are complete.'],
  ['rights-boundary', 'Explicit non-affiliated CompTIA, Inc. disclaimer and zero copyrighted exam content flags remain intact.'],
  ['accessibility-boundary', 'Text-first, linear-reading-order, hands-free, and non-essential-visual accessibility gates are declared.'],
  ['expert-review-boundary', 'Independent subject-expert review remains pending and release-blocking.'],
  ['psychometric-boundary', 'Pilot remains uncalibrated, unreleased, non-predictive, and unofficial.'],
  ['text-hygiene', 'Zero ?/U+FFFD mojibake, zero broken punctuation, zero doubled words, and zero glued-word defects across pack and library.'],
  ['prompt-originality', 'Zero internal or cross-pack (CompTIA Security+, Network+, A+, Data+, Cisco CCNA, AWS SAA-C03) exact/near-duplicate prompt pairs (Jaccard >= 0.80) exist.'],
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
  const mojibakeHits = []; const gluedHits = []; const brokenPunctHits = []; const doubledWordHits = [];
  const brokenPunctRe = /(?<!\.)\.\.(?!\.)|,,|\?\.|!\./;
  const doubledWordRe = /\b([a-z]{4,})\s+\1\b/i;
  function walk(val, kp) {
    if (typeof val === 'string') {
      if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('./test_prep/') || kp.endsWith('.svgMarkup')) return;
      const noCode = val.replace(/`[^`]*`/g, '');
      if (/\uFFFD/.test(val) || /[A-Za-z]\?[A-Za-z]|\s\?\s/.test(noCode)) mojibakeHits.push({ asset: assetName, path: kp, sample: val.slice(0, 120) });
      if (brokenPunctRe.test(val)) brokenPunctHits.push({ asset: assetName, path: kp, sample: val.slice(0, 120) });
      if (doubledWordRe.test(val)) doubledWordHits.push({ asset: assetName, path: kp, match: val.match(doubledWordRe)[0] });
      const cleaned = val
        .replace(/`[^`]*`/g, '')
        .replace(/\b(U\.S\.|D\.C\.|St\.|Dr\.|Jr\.|Mr\.|Mrs\.|Ms\.|e\.g\.|i\.e\.|vs\.|c\.|Vol\.|Ph\.D\.|No\.|Fig\.|a\.m\.|p\.m\.|Rev\.|Inc\.|Corp\.|sp\.|Req\.|FIRST\.org|Node\.js|ASP\.NET|Net\.WebClient|Mail\.ReadWrite|Files\.Read|System\.Net|Win32_Process\.Create|Amcache\.hve|SRUDB\.dat|setupapi\.dev|Responder\.py|secretsdump\.py|psexec\.py|ld\.so|amsi\.dll|comsvcs\.dll|ntds\.dit|package-lock\.json|pom\.xml|strings\.xml|AndroidManifest\.xml|testssl\.sh|crt\.sh|shodan\.io)\b/gi, '');
      if (/[a-z]{2,}\.[A-Z][a-z]+/.test(cleaned)) gluedHits.push({ asset: assetName, path: kp, sample: val.slice(0, 140) });
      return;
    }
    if (Array.isArray(val)) { val.forEach((v, i) => walk(v, `${kp}[${i}]`)); return; }
    if (val && typeof val === 'object') for (const [k, v] of Object.entries(val)) walk(v, kp ? `${kp}.${k}` : k);
  }
  walk(obj, '');
  return { mojibakeHits, gluedHits, brokenPunctHits, doubledWordHits };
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

// 1. Identity, rights, accessibility, expert & psychometric gates
requireCondition(
  pack.id === 'comptia-cysa-plus-foundation-pilot' &&
    library.packId === pack.id &&
    library.libraryId === 'comptia-cysa-plus-foundation-pilot-learning-library' &&
    pack.version === library.version &&
    pack.batchSize === 5 &&
    Array.isArray(pack.portfolioCategories) && pack.portfolioCategories.includes('workforce-vocational') &&
    pack.learningLibraryUrl === './test_prep/comptia_cysa_plus_foundation_pilot_learning_library.json' &&
    pack.nativeQaUrl === './test_prep/comptia_cysa_plus_foundation_pilot_qa.json' &&
    pack.status === 'preview' && pack.visibility === 'internal' &&
    pack.released === false && pack.releaseEligible === false && pack.officialItem === false &&
    library.released === false && library.releaseEligible === false && library.officialItem === false,
  'asset-identity', 'CompTIA CySA+ pack/library identity, batchSize 5, workforce-vocational category, or internal-preview flags are invalid.'
);

requireCondition(
  /not affiliated with or endorsed by CompTIA,\s*Inc\./i.test(String(pack.disclaimer || '')) &&
    /not affiliated with or endorsed by CompTIA,\s*Inc\./i.test(String(library.disclaimer || '')) &&
    pack.rightsPolicy?.secureOfficialContentUsed === false &&
    pack.rightsPolicy?.copiedOrRephrasedOfficialQuestions === false &&
    library.rightsPolicy?.secureOfficialContentUsed === false,
  'rights-boundary', 'Explicit non-affiliated CompTIA, Inc. disclaimer or zero-copyrighted-content rights flags are missing.'
);

requireCondition(
  pack.capabilities?.handsFreeContentCompatible === true &&
    pack.accessibilityGate?.essentialVisualItems === 0 &&
    library.accessibility?.essentialVisualItems === 0 &&
    library.accessibility?.diagramsRequiredForComprehension === false,
  'accessibility-boundary', 'Text-first / hands-free accessibility boundary is incomplete.'
);

requireCondition(
  pack.expertReviewGate?.status === 'pending' && pack.expertReviewGate?.releaseBlocked === true,
  'expert-review-boundary', 'Expert review gate must stay pending and release-blocking.'
);

requireCondition(
  pack.calibrated === false && pack.officialItem === false && library.officialItem === false,
  'psychometric-boundary', 'Psychometric boundary must stay uncalibrated and unofficial.'
);

// 2. Blueprint & domain coverage (99 / 90 / 60 / 51 = 300)
const domainCounts = countBy(items, (i) => i.domainId);
const topicCounts = countBy(items, (i) => (i.topicIds || [])[0] || '');
const skillCounts = countBy(items, (i) => i.skillId || '');
requireCondition(items.length === 300, 'blueprint-and-domain-coverage', `Expected 300 CompTIA CySA+ items, found ${items.length}.`);
requireCondition((pack.sections || []).length === 60 && pack.sections.every((s) => (s.itemIds || []).length === 5), 'blueprint-and-domain-coverage', 'Expected 60 five-item banks.');
for (const [domId, exp] of Object.entries(expectedDomainCounts)) {
  requireCondition((domainCounts[domId] || 0) === exp, 'blueprint-and-domain-coverage', `Domain ${domId} expected ${exp} items, found ${domainCounts[domId] || 0}.`);
}
for (const tid of OFFICIAL_TOPIC_IDS) {
  requireCondition((topicCounts[tid] || 0) >= 10, 'blueprint-and-domain-coverage', `Topic ${tid} expected >= 10 items, found ${topicCounts[tid] || 0}.`);
}
for (const sid of expectedSkills) {
  requireCondition((skillCounts[sid] || 0) >= 25, 'blueprint-and-domain-coverage', `Skill ${sid} expected >= 25 items, found ${skillCounts[sid] || 0}.`);
}

// 3. Programmatic SOC/DFIR verification (>= 115 routines)
const routineResults = verifyAllCysaRoutines();
const failedRoutines = routineResults.filter((r) => !r.ok);
requireCondition(routineResults.length >= 115, 'quantitative-verification', `Expected >= 115 verified CySA+ routines, found ${routineResults.length}.`);
requireCondition(failedRoutines.length === 0, 'quantitative-verification', `${failedRoutines.length} CySA+ verification routine(s) failed.`);

// 4. Item structure, [75,75,75,75] A-D balance, choice-length parity, feedback, alignment, references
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
    requireCondition(ansLen <= Math.round(maxDist * 1.25) + 5 && !(maxDist >= 15 && ansLen >= maxDist * 1.25), 'one-best-answer', `Choice-length parity violated (${ansLen} vs ${maxDist}).`, { recordId: it.id });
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
    Array.isArray(it.references) && it.references.length >= 3 &&
      it.references.every((u) => validHttpsUrl(u) && ALLOWED_HOSTS.has(new URL(u).hostname)) &&
      it.provenance === 'native-original' && it.officialItem === false &&
      it.accessibility?.handsFreeContentCompatible === true && it.accessibility?.essentialVisual === false,
    'source-and-provenance', 'Item references, provenance, or accessibility metadata invalid.', { recordId: it.id }
  );
  promptMap.set(it.id, { norm: normalizeText(it.prompt), tokens: tokenSet(it.prompt) });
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
const allTestPrepFiles = fs.readdirSync(path.join(root, 'test_prep'))
  .filter((f) => PEER_PACK_REGEX.test(f) && !f.endsWith('_learning_library.json') && !f.endsWith('_qa.json') && !f.endsWith('_pack.json') && !f.endsWith('_items.json'));
for (const fname of allTestPrepFiles) {
  const fpath = path.join(root, 'test_prep', fname);
  const other = JSON.parse(fs.readFileSync(fpath, 'utf8'));
  if (!Array.isArray(other.items) || other.items.length === 0) continue;
  scannedPeerPacks.push(fname);
  for (const o of other.items) {
    const oNorm = normalizeText(o.prompt || o.stem || '');
    const oTok = tokenSet(o.prompt || o.stem || '');
    for (const [id, data] of entries) {
      if (data.norm === oNorm || jaccardSets(data.tokens, oTok) >= 0.80) {
        crossPackOverlaps.push({ id, otherPack: fname, otherId: o.id });
      }
    }
  }
}
requireCondition(nearDuplicatePairs.length === 0, 'prompt-originality', `Detected ${nearDuplicatePairs.length} internal duplicate/near-duplicate prompt pairs: ${JSON.stringify(nearDuplicatePairs.slice(0, 5))}`);
requireCondition(crossPackOverlaps.length === 0, 'prompt-originality', `Detected ${crossPackOverlaps.length} cross-pack overlap(s): ${JSON.stringify(crossPackOverlaps.slice(0, 5))}`);

// 6. Text hygiene
const packH = scanTextHygiene(pack, 'pack');
const libH = scanTextHygiene(library, 'learning-library');
const allMoj = [...packH.mojibakeHits, ...libH.mojibakeHits];
const allGlued = [...packH.gluedHits, ...libH.gluedHits];
const allPunct = [...packH.brokenPunctHits, ...libH.brokenPunctHits];
const allDoubled = [...packH.doubledWordHits, ...libH.doubledWordHits];
requireCondition(allMoj.length === 0, 'text-hygiene', `Detected ${allMoj.length} mojibake hits: ${JSON.stringify(allMoj.slice(0, 3))}`);
requireCondition(allGlued.length === 0, 'text-hygiene', `Detected ${allGlued.length} glued-word hits: ${JSON.stringify(allGlued.slice(0, 3))}`);
requireCondition(allPunct.length === 0, 'text-hygiene', `Detected ${allPunct.length} broken-punctuation hits: ${JSON.stringify(allPunct.slice(0, 3))}`);
requireCondition(allDoubled.length === 0, 'text-hygiene', `Detected ${allDoubled.length} doubled-word hits: ${JSON.stringify(allDoubled.slice(0, 3))}`);

// 7. Library inventory & Vitest quality gates
const diagrams = library.diagrams || [];
const diagramPlacements = library.diagramPlacements || [];
const workshops = library.constructedResponseWorkshops || [];
const flashcards = library.flashcards || [];
const memoryAids = library.memoryAids || [];

requireCondition(
  chapters.length === 4 && sections.length === 20 && checks.length === 20 &&
    flashcards.length === 20 && memoryAids.length === 4 &&
    diagrams.length === 4 && diagramPlacements.length === 4 &&
    (library.quickReference || []).length === 4 && (library.glossary || []).length === 30 &&
    (library.misconceptionRemediationPlaybooks || []).length === 6 && workshops.length === 4 &&
    (library.topicDiagnosticRoutes || []).length === 20 && (library.studySessionPlans || []).length === 10 &&
    (library.spacedReviewPlans || []).length === 4 && (library.unitReviewRoutes || []).length === 4 &&
    (library.reviewLadders || []).length === 3 && (library.practiceForms || []).length === 3,
  'library-inventory', 'Native CompTIA CySA+ learning library inventory counts do not match specification.', { asset: 'learning-library' }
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
requireCondition(kcAnsDist.every((n) => n === 5), 'one-best-answer', `Inline KC answer balance must be [5,5,5,5], got ${JSON.stringify(kcAnsDist)}.`, { asset: 'learning-library' });
requireCondition(kcTied === 0, 'one-best-answer', `Inline KCs must have 0.0% tied-or-longer keys, got ${kcTied}/${checks.length}.`, { asset: 'learning-library' });

requireCondition(
  new Set(flashcards.map((c) => canonical(c.front))).size === flashcards.length &&
    new Set(flashcards.map((c) => canonical(c.back))).size === flashcards.length &&
    flashcards.every((c) => String(c.back || '').trim().length >= 80 && c.reviewStatus === 'source-reviewed-editorial-pass'),
  'library-inventory', 'All 20 flashcards must have unique fronts, unique backs >= 80 chars, and source-reviewed-editorial-pass status.', { asset: 'learning-library' }
);
requireCondition(new Set(memoryAids.map((m) => canonical(m.content))).size === memoryAids.length, 'library-inventory', 'All 4 memory aids must be unique.', { asset: 'learning-library' });
for (const field of ['keyTerms', 'examples', 'commonMisconceptions', 'workedDataExample', 'retrievalPrompts', 'transferMove']) {
  requireCondition(new Set(sections.map((s) => JSON.stringify(s[field]))).size === sections.length, 'library-content-structure', `Section field ${field} must be 100% unique across all 20 sections.`, { asset: 'learning-library' });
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
    blueprintCoverage.topics.minItemsPerDeclaredTopic >= 10,
  'blueprint-core-integrity',
  `Blueprint core failed: gaps=${JSON.stringify(blueprintCoverage.gaps)}, empty=${JSON.stringify(blueprintCoverage.emptyLibraryLayers)}, unresolved=${blueprintCoverage.crossReferences.unresolvedCount}, adv=${JSON.stringify(blueprintCoverage.testWiseness.advisories)}`
);

// 9. Deployment parity
const deploymentParity = [];
for (const [assetName, srcAsset, dstPath] of [['pack', packAsset, deployPackPath], ['learning-library', libraryAsset, deployLibraryPath]]) {
  if (!fs.existsSync(dstPath)) {
    deploymentParity.push({ asset: assetName, status: PRE_MIRROR ? 'deferred-pre-mirror' : 'missing', sha256: srcAsset.sha256, blocking: !PRE_MIRROR });
    if (!PRE_MIRROR) requireCondition(false, 'deployment-parity', `Missing deployment mirror ${dstPath}.`, { asset: assetName });
  } else {
    const dstAsset = readAsset(dstPath);
    const same = dstAsset.sha256 === srcAsset.sha256;
    deploymentParity.push({ asset: assetName, status: same ? 'pass' : 'mismatch', sha256: srcAsset.sha256, blocking: !same });
    requireCondition(same, 'deployment-parity', `Deployment mirror mismatch on ${assetName}.`, { asset: assetName });
  }
}

const status = findings.length === 0 ? 'pass' : 'fail';
const report = {
  schemaVersion: 1,
  packId: pack.id,
  libraryId: library.libraryId,
  version: pack.version,
  status,
  generatedAt: '2026-12-03',
  preMirrorMode: PRE_MIRROR,
  metrics: {
    itemCount: items.length,
    domainCounts,
    topicCoverageCount: OFFICIAL_TOPIC_IDS.filter((t) => (topicCounts[t] || 0) > 0).length,
    minItemsPerTopic: Math.min(...OFFICIAL_TOPIC_IDS.map((t) => topicCounts[t] || 0)),
    skillCounts,
    answerDistribution: answerDist,
    verifiedCysaRoutines: routineResults.length,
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
    blueprintCoreStatus: blueprintCoverage.gaps.length === 0 && blueprintCoverage.testWiseness.advisories.length === 0 ? 'pass' : 'fail',
  },
  blueprintCoverage,
  signals: Object.values(signalStats),
  deploymentParity,
  structuralFindings: findings,
};

writeGeneratedFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(
  `CompTIA CySA+ foundation QA ${status}: ${items.length} items, 4 domains (${JSON.stringify(domainCounts)}), ${report.metrics.topicCoverageCount}/20 topics (min ${report.metrics.minItemsPerTopic}/topic), ${routineResults.length} verified routines, ${kcTied}/20 KC tied, ${crossPackOverlaps.length} cross-pack overlaps (${scannedPeerPacks.length} peers), ${findings.length} structural findings.`
);
if (findings.length > 0) {
  console.error('Hard findings:', JSON.stringify(findings.slice(0, 25), null, 2));
  process.exit(1);
}
