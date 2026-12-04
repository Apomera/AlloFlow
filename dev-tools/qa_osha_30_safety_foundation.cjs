#!/usr/bin/env node
'use strict';

// Structural, blueprint, quality-gate, cross-pack zero-overlap (vs Workplace Safety demo,
// NHA CCMA, NREMT EMT, CompTIA A+, PMI PMP/CAPM, FINRA SIE, Cisco CCNA), text-hygiene,
// ap_blueprint_coverage_core, and programmatic safety-engineering QA validator for
// OSHA 30 / Industrial Safety & Trades Foundations (osha-30-safety-foundation-pilot).

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const { buildApBlueprintCoverage } = require('./ap_blueprint_coverage_core.cjs');
const { warningCodes, canonical } = require('./non_eppp_warning_checks.cjs');
const {
  OSHA_OUTREACH_URL,
  OSHA_1926_URL,
  OSHA_1910_URL,
  OSHA_FALL_URL,
  OSHA_TRENCH_URL,
  OSHA_HAZCOM_URL,
  ALLOWED_HOSTS,
  OSHA_UNITS,
  OSHA_PRACTICES,
  OFFICIAL_TOPIC_IDS,
  verifyOshaCoreRoutines,
} = require('./osha_30_safety_blueprint.cjs');
const { OSHA_ITEMS_RIGHTS_FOCUS4 } = require('./osha_30_safety_items_rights_focus4.cjs');
const { OSHA_ITEMS_HAZARDS_MGMT } = require('./osha_30_safety_items_hazards_mgmt.cjs');

const root = path.resolve(__dirname, '..');
const preMirrorMode = process.argv.includes('--pre-mirror');
const packPath = path.join(root, 'test_prep', 'osha_30_safety_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'osha_30_safety_foundation_pilot_learning_library.json');
const deployPackPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'osha_30_safety_foundation_pilot.json');
const deployLibraryPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'osha_30_safety_foundation_pilot_learning_library.json');
const reportPath = path.join(root, 'test_prep', 'osha_30_safety_foundation_pilot_qa.json');

const siblingPacks = [
  ['NHA CCMA', path.join(root, 'test_prep', 'nha_ccma_foundation_pilot.json')],
  ['NREMT EMT', path.join(root, 'test_prep', 'nremt_emt_foundation_pilot.json')],
  ['CompTIA A+', path.join(root, 'test_prep', 'comptia_a_plus_foundation_pilot.json')],
  ['PMI PMP/CAPM', path.join(root, 'test_prep', 'pmi_project_management_foundation_pilot.json')],
  ['FINRA SIE', path.join(root, 'test_prep', 'finra_sie_foundation_pilot.json')],
  ['Cisco CCNA', path.join(root, 'test_prep', 'cisco_ccna_foundation_pilot.json')],
];

const expectedUnits = OSHA_UNITS.map((u) => u.id);
const expectedUnitCounts = Object.fromEntries(OSHA_UNITS.map((u) => [u.id, u.targetItems]));
const expectedPractices = OSHA_PRACTICES.map((p) => p.id);

const signalDefinitions = [
  ['asset-identity', 'Pack/library identity, workforce-vocational category, batchSize=5, version, and companion cross-links are consistent.'],
  ['blueprint-and-unit-coverage', 'All 5 Core OSHA 30 domains (50/85/55/60/50; 300 items), 60 banks, 20 topics, and 5 practices are covered.'],
  ['one-best-answer', 'Every item and KC has 4 distinct choices, valid key, exact [75,75,75,75] item & [5,5,5,5] KC A-D balance, 0% KC tied rate, 0 warningCodes, and < 1.25x choice-length parity.'],
  ['substantive-feedback', 'Every item has unique rationale >= 110 chars and 4 distinct option-specific explanations >= 10 words; every KC rationale >= 85 chars; every flashcard back >= 80 chars.'],
  ['learning-alignment', 'Every item resolves to an internal objective, topic, chapter, section route, and practice.'],
  ['library-inventory', 'All native study layers (5 ch, 20 sec, 20 KCs, 20 cards, 5 aids, 5 diagrams, 5 quickRef, 30 glossary, 6 playbooks, 4 workshops, 20 routes, 10 sessions, 5 spaced, 5 unit routes, 3 ladders, 3 forms) match exact counts.'],
  ['library-content-structure', 'Native chapters, sections, diagrams, and 4 unscored OSHA 30 workshops meet structural, accessibility, and uniqueness invariants.'],
  ['source-and-provenance', 'Reputable public HTTPS references (OSHA / U.S. DOL) and native-original provenance markers are complete.'],
  ['rights-boundary', 'Non-official OSHA 30 disclaimer (no official DOL card), zero proprietary course items, and release gates remain closed pending review.'],
  ['accessibility-boundary', 'Text-first, linear-reading-order, handsFreeContentCompatible=true, and essentialVisual=false gates are declared.'],
  ['expert-review-boundary', 'Independent subject-expert review remains pending and release-blocking.'],
  ['psychometric-boundary', 'Pilot remains uncalibrated, unreleased, non-predictive, and unofficial.'],
  ['text-hygiene', 'Zero ? mojibake, zero replacement characters, zero broken punctuation, and zero doubled-word defects.'],
  ['quantitative-verification', 'Programmatic Node verification of >= 95 OSHA 30 regulatory-threshold & safety-engineering routines passes 100%.'],
  ['prompt-originality', 'Zero exact or high-similarity duplicate prompts (Jaccard >= 0.80) within OSHA 30 AND zero overlaps with Workplace Safety demo & Workforce/Trades/Healthcare siblings.'],
  ['blueprint-core-integrity', 'ap_blueprint_coverage_core reports structurally-complete with zero unresolved refs, empty layers, or test-wiseness advisories.'],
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
  const brokenPunctHits = [];
  const doubledWordHits = [];
  const brokenPunctRe = /(?<!\.)\.\.(?!\.)|,,|\?\.|!\./;
  const doubledWordRe = /\b([a-z]{4,})\s+\1\b/i;
  function walk(value, keyPath) {
    if (typeof value === 'string') {
      if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('./test_prep/')) return;
      if (/\uFFFD|[A-Za-z]\?[A-Za-z]|\s\?\s/.test(value)) {
        mojibakeHits.push({ asset: assetName, path: keyPath, sample: value.slice(0, 120) });
      }
      if (brokenPunctRe.test(value)) {
        brokenPunctHits.push({ asset: assetName, path: keyPath, sample: value.slice(0, 120) });
      }
      if (doubledWordRe.test(value)) {
        doubledWordHits.push({ asset: assetName, path: keyPath, match: value.match(doubledWordRe)[0] });
      }
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((entry, idx) => walk(entry, `${keyPath}[${idx}]`));
    } else if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) walk(v, keyPath ? `${keyPath}.${k}` : k);
    }
  }
  walk(obj, '');
  return { mojibakeHits, brokenPunctHits, doubledWordHits };
}

function extractWorkplaceSafetyDemoPrompts() {
  const hubPath = path.join(root, 'test_prep_hub_source.jsx');
  if (!fs.existsSync(hubPath)) return [];
  const src = fs.readFileSync(hubPath, 'utf8');
  const startIdx = src.indexOf('workplace-safety');
  if (startIdx < 0) return [];
  const slice = src.slice(startIdx, startIdx + 25000);
  const prompts = [];
  const re = /prompt\s*:\s*(['"`])((?:\\.|(?!\1).)*)\1/g;
  let m;
  while ((m = re.exec(slice)) !== null) {
    if (m[2].length >= 25) prompts.push({ id: `ws-demo-${prompts.length + 1}`, prompt: m[2] });
    if (prompts.length >= 20) break;
  }
  return prompts;
}

function checkDeployParity(label, source, deployPath) {
  if (!fs.existsSync(deployPath)) {
    return { asset: label, status: 'not-present-prebuild', blocking: false, sourceSha256: source.sha256, deploySha256: null };
  }
  const deploy = readAsset(deployPath);
  const match = deploy.sha256 === source.sha256;
  return { asset: label, status: match ? 'pass' : 'mismatch', blocking: !match, sourceSha256: source.sha256, deploySha256: deploy.sha256 };
}

function main() {
  const packAsset = readAsset(packPath);
  const libraryAsset = readAsset(libraryPath);
  const pack = packAsset.json;
  const library = libraryAsset.json;

  const findings = [];
  const addFinding = (signal, severity, detail) => findings.push({ signal, severity, detail });

  // 1. Asset identity
  if (pack.id !== 'osha-30-safety-foundation-pilot') addFinding('asset-identity', 'hard', `Unexpected pack id: ${pack.id}`);
  if (library.libraryId !== 'osha-30-safety-foundation-pilot-learning-library') addFinding('asset-identity', 'hard', `Unexpected libraryId: ${library.libraryId}`);
  if (library.packId !== pack.id) addFinding('asset-identity', 'hard', 'library.packId mismatch');
  if (!Array.isArray(pack.portfolioCategories) || !pack.portfolioCategories.includes('workforce-vocational')) {
    addFinding('asset-identity', 'hard', 'Missing workforce-vocational portfolioCategory');
  }
  if (pack.learningLibraryUrl !== './test_prep/osha_30_safety_foundation_pilot_learning_library.json') addFinding('asset-identity', 'hard', 'Unexpected learningLibraryUrl');
  if (pack.nativeQaUrl !== './test_prep/osha_30_safety_foundation_pilot_qa.json') addFinding('asset-identity', 'hard', 'Unexpected nativeQaUrl');
  if (pack.status !== 'preview' || pack.released !== false || pack.releaseEligible !== false) addFinding('asset-identity', 'hard', 'Internal preview flags must stay closed');
  if (pack.batchSize !== 5) addFinding('asset-identity', 'hard', `Expected batchSize=5, got ${pack.batchSize}`);

  // 2. Blueprint & 5 domains (20 topics)
  const domainIds = (pack.domains || []).map((d) => d.id);
  if (JSON.stringify(domainIds) !== JSON.stringify(expectedUnits)) {
    addFinding('blueprint-and-unit-coverage', 'hard', `Expected units ${expectedUnits.join(',')}, got ${domainIds.join(',')}`);
  }
  const items = Array.isArray(pack.items) ? pack.items : [];
  if (items.length !== 300) addFinding('blueprint-and-unit-coverage', 'hard', `Expected 300 items, got ${items.length}`);
  if (!Array.isArray(pack.sections) || pack.sections.length !== 60) {
    addFinding('blueprint-and-unit-coverage', 'hard', `Expected 60 five-item banks, got ${(pack.sections || []).length}`);
  }
  const unitCounts = countBy(items, (it) => it.domainId);
  for (const [uid, exp] of Object.entries(expectedUnitCounts)) {
    if ((unitCounts[uid] || 0) !== exp) {
      addFinding('blueprint-and-unit-coverage', 'hard', `Domain ${uid}: expected ${exp} items, got ${unitCounts[uid] || 0}`);
    }
  }
  const seenTopics = new Set();
  for (const it of items) for (const tid of (it.topicIds || [])) seenTopics.add(tid);
  const missingTopics = OFFICIAL_TOPIC_IDS.filter((tid) => !seenTopics.has(tid));
  if (missingTopics.length) addFinding('blueprint-and-unit-coverage', 'hard', `Missing OSHA 30 topics: ${missingTopics.join(', ')}`);
  const practiceCounts = countBy(items, (it) => it.practiceId);
  for (const p of expectedPractices) {
    if (!practiceCounts[p]) addFinding('blueprint-and-unit-coverage', 'hard', `Missing OSHA 30 practice ${p}`);
  }

  // 3 & 4. One best answer, exact [75,75,75,75] balance, rationales & choiceRationales
  const ansDist = [0, 0, 0, 0];
  const ratCounts = new Map();
  const crCounts = new Map();
  for (const it of items) {
    const rk = canonical(it.rationale || '');
    ratCounts.set(rk, (ratCounts.get(rk) || 0) + 1);
    for (const cr of (it.choiceRationales || [])) {
      const ck = canonical(cr);
      crCounts.set(ck, (crCounts.get(ck) || 0) + 1);
    }
  }
  for (const it of items) {
    if (!Array.isArray(it.choices) || it.choices.length !== 4) {
      addFinding('one-best-answer', 'hard', `${it.id} must have 4 choices`);
      continue;
    }
    if (new Set(it.choices.map((c) => String(c || '').trim())).size !== 4) {
      addFinding('one-best-answer', 'hard', `${it.id} has duplicate choices`);
    }
    const ans = Number(it.answerIndex);
    if (!Number.isInteger(ans) || ans < 0 || ans > 3) {
      addFinding('one-best-answer', 'hard', `${it.id} invalid answerIndex ${it.answerIndex}`);
      continue;
    }
    ansDist[ans] += 1;
    const kl = String(it.choices[ans] || '').length;
    const md = Math.max(...it.choices.filter((_, i) => i !== ans).map((c) => String(c || '').length));
    if (md >= 15 && kl >= md * 1.25) {
      addFinding('one-best-answer', 'hard', `${it.id} severe choice-length cue (key=${kl}, maxDist=${md})`);
    }
    const rat = String(it.rationale || '').trim();
    if (rat.length < 110) addFinding('substantive-feedback', 'hard', `${it.id} rationale < 110 chars (${rat.length})`);
    if ((ratCounts.get(canonical(rat)) || 0) > 1) addFinding('substantive-feedback', 'hard', `${it.id} duplicate rationale`);
    const crs = Array.isArray(it.choiceRationales) ? it.choiceRationales : [];
    if (crs.length !== 4 || new Set(crs.map((r) => String(r).trim().toLowerCase())).size !== 4) {
      addFinding('substantive-feedback', 'hard', `${it.id} must have 4 distinct choiceRationales`);
    }
    for (let i = 0; i < crs.length; i += 1) {
      if (wordCount(crs[i]) < 10) addFinding('substantive-feedback', 'hard', `${it.id} choiceRationale[${i}] < 10 words`);
      if ((crCounts.get(canonical(crs[i])) || 0) > 3) addFinding('substantive-feedback', 'hard', `${it.id} choiceRationale[${i}] repeated > 3 times`);
    }
    if (it.accessibility?.handsFreeContentCompatible !== true || it.accessibility?.essentialVisual !== false) {
      addFinding('accessibility-boundary', 'hard', `${it.id} missing handsFreeContentCompatible=true or essentialVisual=false`);
    }
  }
  if (JSON.stringify(ansDist) !== JSON.stringify([75, 75, 75, 75])) {
    addFinding('one-best-answer', 'hard', `Expected exact [75,75,75,75] A-D distribution, got ${JSON.stringify(ansDist)}`);
  }

  // Inline KCs & Flashcards
  const chapters = Array.isArray(library.chapters) ? library.chapters : [];
  let kcTotal = 0;
  let kcTied = 0;
  const kcAnsDist = [0, 0, 0, 0];
  const kcPromptSet = new Set();
  const kcRatSet = new Set();
  for (const ch of chapters) {
    for (const ck of (ch.knowledgeChecks || [])) {
      kcTotal += 1;
      kcAnsDist[ck.answerIndex] += 1;
      if (!Array.isArray(ck.choices) || ck.choices.length !== 4 || new Set(ck.choices).size !== 4) {
        addFinding('one-best-answer', 'hard', `KC ${ck.id} must have 4 distinct choices`);
        continue;
      }
      const codes = warningCodes(ck);
      if (codes.length) addFinding('one-best-answer', 'hard', `KC ${ck.id} warningCodes: ${codes.join(', ')}`);
      const kl = String(ck.choices[ck.answerIndex] || '').length;
      const md = Math.max(...ck.choices.filter((_, i) => i !== ck.answerIndex).map((c) => String(c || '').length));
      if (kl >= md) kcTied += 1;
      if (kl >= md * 1.25) addFinding('one-best-answer', 'hard', `KC ${ck.id} severe length cue (key=${kl}, maxDist=${md})`);
      const rat = String(ck.rationale || '').trim();
      if (rat.length < 85) addFinding('substantive-feedback', 'hard', `KC ${ck.id} rationale < 85 chars (${rat.length})`);
      const cp = canonical(ck.prompt);
      const cr = canonical(rat);
      if (kcPromptSet.has(cp)) addFinding('prompt-originality', 'hard', `Duplicate KC prompt: ${ck.id}`);
      if (kcRatSet.has(cr)) addFinding('substantive-feedback', 'hard', `Duplicate KC rationale: ${ck.id}`);
      kcPromptSet.add(cp);
      kcRatSet.add(cr);
    }
  }
  if (JSON.stringify(kcAnsDist) !== JSON.stringify([5, 5, 5, 5])) {
    addFinding('one-best-answer', 'hard', `Expected KC answer balance [5,5,5,5], got ${JSON.stringify(kcAnsDist)}`);
  }
  const kcTiedRate = kcTotal ? kcTied / kcTotal : 0;
  if (kcTied > 0) {
    addFinding('one-best-answer', 'hard', `KC tied-or-longer rate ${(kcTiedRate * 100).toFixed(1)}% (${kcTied}/${kcTotal}) must be 0.0%`);
  }

  const fcFronts = new Set();
  const fcBacks = new Set();
  for (const fc of (library.flashcards || [])) {
    const fk = canonical(fc.front || '');
    const bk = canonical(fc.back || '');
    if (String(fc.back || '').trim().length < 80) {
      addFinding('substantive-feedback', 'hard', `Flashcard ${fc.id} back < 80 chars (${String(fc.back || '').trim().length})`);
    }
    if (fc.reviewStatus !== 'source-reviewed-editorial-pass') {
      addFinding('library-content-structure', 'hard', `Flashcard ${fc.id} missing reviewStatus: 'source-reviewed-editorial-pass'`);
    }
    if (fcFronts.has(fk)) addFinding('library-content-structure', 'hard', `Duplicate flashcard front: ${fc.id}`);
    if (fcBacks.has(bk)) addFinding('library-content-structure', 'hard', `Duplicate flashcard back: ${fc.id}`);
    fcFronts.add(fk);
    fcBacks.add(bk);
  }

  // 5. Learning alignment
  const objIds = new Set((pack.blueprint?.learningObjectiveCatalog || []).map((o) => o.id));
  const chapterIds = new Set(chapters.map((c) => c.id));
  const sectionIds = new Set(chapters.flatMap((c) => (c.sections || []).map((s) => s.id)));
  for (const it of items) {
    if (!objIds.has(it.learningObjectiveId)) addFinding('learning-alignment', 'hard', `${it.id} unresolved learningObjectiveId`);
    if (!sectionIds.has(it.learningSectionId)) addFinding('learning-alignment', 'hard', `${it.id} unresolved learningSectionId`);
    if (!(it.chapterIds || []).every((cid) => chapterIds.has(cid))) addFinding('learning-alignment', 'hard', `${it.id} unresolved chapterId`);
  }

  // 6 & 7. Library inventory & structure
  const expectedInventory = [
    ['chapters', chapters.length, 5],
    ['sections', chapters.reduce((s, c) => s + (c.sections || []).length, 0), 20],
    ['knowledgeChecks', kcTotal, 20],
    ['flashcards', (library.flashcards || []).length, 20],
    ['memoryAids', (library.memoryAids || []).length, 5],
    ['diagrams', (library.diagrams || []).length, 5],
    ['diagramPlacements', (library.diagramPlacements || []).length, 5],
    ['quickReference', (library.quickReference || []).length, 5],
    ['glossary', (library.glossary || []).length, 30],
    ['misconceptionRemediationPlaybooks', (library.misconceptionRemediationPlaybooks || []).length, 6],
    ['constructedResponseWorkshops', (library.constructedResponseWorkshops || []).length, 4],
    ['topicDiagnosticRoutes', (library.topicDiagnosticRoutes || []).length, 20],
    ['studySessionPlans', (library.studySessionPlans || []).length, 10],
    ['spacedReviewPlans', (library.spacedReviewPlans || []).length, 5],
    ['unitReviewRoutes', (library.unitReviewRoutes || []).length, 5],
    ['reviewLadders', (library.reviewLadders || []).length, 3],
    ['practiceForms', (library.practiceForms || []).length, 3],
  ];
  for (const [name, actual, expected] of expectedInventory) {
    if (actual !== expected) addFinding('library-inventory', 'hard', `Expected ${expected} ${name}, got ${actual}`);
  }
  const allSecs = chapters.flatMap((c) => c.sections || []);
  for (const sec of allSecs) {
    if (!nativeBlocksAreValid(sec.contentBlocks)) addFinding('library-content-structure', 'hard', `Section ${sec.id} invalid contentBlocks`);
    if (wordCount(sec.content) < 60) addFinding('library-content-structure', 'hard', `Section ${sec.id} content too short (${wordCount(sec.content)} words)`);
  }
  if (new Set(allSecs.map((s) => JSON.stringify(s.keyTerms))).size !== allSecs.length) {
    addFinding('library-content-structure', 'hard', 'Section keyTerms must be 100% unique');
  }
  const ws = library.constructedResponseWorkshops || [];
  for (const w of ws) {
    if (w.scored !== false || w.officialPrompt !== false) addFinding('rights-boundary', 'hard', `Workshop ${w.id} must be unscored and unofficial`);
    if (!Array.isArray(w.planningFrame) || !w.planningFrame.length || !Array.isArray(w.successCriteria) || !w.successCriteria.length || !Array.isArray(w.sampleOutline) || !w.sampleOutline.length) {
      addFinding('library-content-structure', 'hard', `Workshop ${w.id} missing planningFrame/successCriteria/sampleOutline`);
    }
  }
  for (const field of ['prompt', 'taskParts', 'planningFrame', 'successCriteria', 'sampleOutline', 'commonPitfalls']) {
    if (new Set(ws.map((w) => JSON.stringify(w[field]))).size !== ws.length) {
      addFinding('library-content-structure', 'hard', `Workshops must have unique ${field}`);
    }
  }

  // 8-12. Sources & governance
  const urls = new Set();
  for (const s of (pack.sourceCatalog || [])) urls.add(s.url);
  for (const it of items) for (const u of (it.references || [])) urls.add(u);
  for (const reqUrl of [OSHA_OUTREACH_URL, OSHA_1926_URL, OSHA_1910_URL, OSHA_FALL_URL, OSHA_TRENCH_URL, OSHA_HAZCOM_URL]) {
    if (!urls.has(reqUrl)) addFinding('source-and-provenance', 'hard', `Missing core OSHA 30 public reference URL: ${reqUrl}`);
  }
  for (const u of urls) {
    if (!validHttpsUrl(u) || !ALLOWED_HOSTS.has(new URL(u).hostname)) {
      addFinding('source-and-provenance', 'hard', `Disallowed or invalid URL: ${u}`);
    }
  }
  if (!/unofficial/i.test(pack.disclaimer || '') || !/not affiliated/i.test(pack.disclaimer || '')) {
    addFinding('rights-boundary', 'hard', 'Missing clear non-official OSHA 30 disclaimer');
  }
  if (pack.rightsPolicy?.secureOfficialContentUsed !== false || pack.rightsPolicy?.copiedOrRephrasedOfficialQuestions !== false) {
    addFinding('rights-boundary', 'hard', 'Rights policy flags must remain false');
  }
  if (pack.accessibilityGate?.textFirst !== true || pack.accessibilityGate?.essentialVisualItems !== 0) {
    addFinding('accessibility-boundary', 'hard', 'Accessibility gate must declare textFirst=true and essentialVisualItems=0');
  }
  if (pack.expertReviewGate?.status !== 'pending' || pack.expertReviewGate?.releaseBlocked !== true) {
    addFinding('expert-review-boundary', 'hard', 'Expert review gate must stay pending/releaseBlocked');
  }
  if (pack.calibrated !== false || pack.officialItem !== false) {
    addFinding('psychometric-boundary', 'hard', 'Pack must remain uncalibrated and unofficial');
  }

  // 13. Text hygiene
  const packHygiene = scanTextHygiene(pack, 'pack');
  const libHygiene = scanTextHygiene(library, 'library');
  for (const h of [...packHygiene.mojibakeHits, ...libHygiene.mojibakeHits]) {
    addFinding('text-hygiene', 'hard', `Mojibake in ${h.asset} ${h.path}: ${h.sample}`);
  }
  for (const h of [...packHygiene.brokenPunctHits, ...libHygiene.brokenPunctHits]) {
    addFinding('text-hygiene', 'hard', `Broken punctuation in ${h.asset} ${h.path}: ${h.sample}`);
  }
  for (const h of [...packHygiene.doubledWordHits, ...libHygiene.doubledWordHits]) {
    addFinding('text-hygiene', 'hard', `Doubled word in ${h.asset} ${h.path}: ${h.match}`);
  }

  // 14. Programmatic verification of >= 95 OSHA 30 routines directly in Node
  let verifiedRoutineCount = verifyOshaCoreRoutines().length;
  for (const raw of [...OSHA_ITEMS_RIGHTS_FOCUS4, ...OSHA_ITEMS_HAZARDS_MGMT]) {
    if (typeof raw.mathCheck === 'function') {
      try {
        raw.mathCheck();
        verifiedRoutineCount += 1;
      } catch (err) {
        addFinding('quantitative-verification', 'hard', err.message);
      }
    }
  }
  if (verifiedRoutineCount < 95) {
    addFinding('quantitative-verification', 'hard', `Expected >= 95 verified OSHA 30 routines, got ${verifiedRoutineCount}`);
  }

  // 15. Prompt originality within OSHA 30 AND vs Workplace Safety demo & sibling packs
  const promptExact = new Map();
  for (let i = 0; i < items.length; i += 1) {
    const norm = normalizeText(items[i].prompt);
    if (promptExact.has(norm)) {
      addFinding('prompt-originality', 'hard', `Exact duplicate prompt: ${promptExact.get(norm)} and ${items[i].id}`);
    } else {
      promptExact.set(norm, items[i].id);
    }
    for (let j = i + 1; j < items.length; j += 1) {
      if (jaccardSimilarity(items[i].prompt, items[j].prompt) >= 0.80) {
        addFinding('prompt-originality', 'hard', `High-similarity prompts (>=0.80): ${items[i].id} and ${items[j].id}`);
      }
    }
  }
  let crossPackOverlaps = 0;
  const checkedPeers = [];
  const wsDemoItems = extractWorkplaceSafetyDemoPrompts();
  if (wsDemoItems.length) {
    let wsCount = 0;
    for (const it of items) {
      const norm = normalizeText(it.prompt);
      for (const s of wsDemoItems) {
        if (norm === normalizeText(s.prompt) || jaccardSimilarity(it.prompt, s.prompt) >= 0.80) {
          crossPackOverlaps += 1;
          wsCount += 1;
          addFinding('prompt-originality', 'hard', `Overlap with Workplace Safety Demo (${s.id}): ${it.id}`);
          break;
        }
      }
    }
    checkedPeers.push(`Workplace Safety Demo(${wsDemoItems.length}):${wsCount}`);
  }
  for (const [label, sibPath] of siblingPacks) {
    if (!fs.existsSync(sibPath)) {
      checkedPeers.push(`${label}:missing`);
      continue;
    }
    const sibItems = JSON.parse(fs.readFileSync(sibPath, 'utf8')).items || [];
    let peerCount = 0;
    for (const it of items) {
      const norm = normalizeText(it.prompt);
      for (const s of sibItems) {
        if (norm === normalizeText(s.prompt) || jaccardSimilarity(it.prompt, s.prompt) >= 0.80) {
          crossPackOverlaps += 1;
          peerCount += 1;
          addFinding('prompt-originality', 'hard', `Overlap with ${label} (${s.id}): ${it.id}`);
          break;
        }
      }
    }
    checkedPeers.push(`${label}(${sibItems.length}):${peerCount}`);
  }

  // 16. Core blueprint coverage integrity
  const coverageCore = buildApBlueprintCoverage({ pack, library });
  if (coverageCore.assessment !== 'structurally-complete') {
    addFinding('blueprint-core-integrity', 'hard', `ap_blueprint_coverage_core assessment=${coverageCore.assessment}; gaps=${JSON.stringify(coverageCore.gaps)}`);
  }
  if (coverageCore.crossReferences.unresolvedCount > 0) {
    addFinding('blueprint-core-integrity', 'hard', `Unresolved cross-references: ${coverageCore.crossReferences.unresolvedCount}`);
  }
  if (coverageCore.emptyLibraryLayers.length > 0) {
    addFinding('blueprint-core-integrity', 'hard', `Empty library layers: ${coverageCore.emptyLibraryLayers.join(', ')}`);
  }
  if (coverageCore.testWiseness.advisories.length > 0) {
    addFinding('blueprint-core-integrity', 'hard', `Test-wiseness advisories: ${coverageCore.testWiseness.advisories.join('; ')}`);
  }

  // 17. Deployment parity
  const parity = [
    checkDeployParity('pack', packAsset, deployPackPath),
    checkDeployParity('learning-library', libraryAsset, deployLibraryPath),
  ];
  if (!preMirrorMode) {
    for (const entry of parity) {
      if (entry.blocking) {
        addFinding('deployment-parity', 'hard', `${entry.asset} mirror mismatch`);
      }
    }
  }

  const hardFindings = findings.filter((f) => f.severity === 'hard');
  const signals = signalDefinitions.map(([id, description]) => {
    const sigFindings = findings.filter((f) => f.signal === id);
    return {
      id,
      description,
      status: sigFindings.length === 0 ? 'pass' : 'fail',
      findingCount: sigFindings.length,
    };
  });

  const report = {
    schemaVersion: 1,
    packId: pack.id,
    libraryId: library.libraryId,
    version: pack.version,
    status: hardFindings.length === 0 ? 'pass' : 'fail',
    summary: {
      itemCount: items.length,
      unitCount: pack.domains.length,
      unitCounts,
      officialTopicCount: OFFICIAL_TOPIC_IDS.length,
      coveredTopicCount: seenTopics.size,
      bankCount: pack.sections.length,
      chapterCount: chapters.length,
      sectionCount: allSecs.length,
      knowledgeCheckCount: kcTotal,
      kcAnswerDistribution: kcAnsDist,
      kcTiedOrLongerCount: kcTied,
      kcTiedOrLongerRate: Number(kcTiedRate.toFixed(4)),
      flashcardCount: (library.flashcards || []).length,
      workshopCount: ws.length,
      verifiedQuantitativeRoutineCount: verifiedRoutineCount,
      crossPackOverlapCount: crossPackOverlaps,
      checkedPeers,
      answerDistribution: ansDist,
      hardFindingCount: hardFindings.length,
      totalFindingCount: findings.length,
    },
    assets: {
      packSha256: packAsset.sha256,
      librarySha256: libraryAsset.sha256,
    },
    deploymentParity: parity,
    signals,
    findings,
  };

  writeGeneratedFile(reportPath, JSON.stringify(report, null, 2) + '\n');

  if (hardFindings.length > 0) {
    process.stderr.write(`OSHA 30 QA FAILED (${hardFindings.length} hard findings):\n`);
    for (const f of hardFindings.slice(0, 40)) {
      process.stderr.write(`  - [${f.signal}] ${f.detail}\n`);
    }
    if (hardFindings.length > 40) {
      process.stderr.write(`  ... and ${hardFindings.length - 40} more\n`);
    }
    process.exit(1);
  }

  process.stdout.write(
    `OSHA 30 QA PASSED: ${items.length} items ` +
    `(Rights/Mgmt=${unitCounts['osha-d1-act-rights-mgmt'] || 0}, Focus4=${unitCounts['osha-d2-focus-four-hazards'] || 0}, ` +
    `PPE/IH=${unitCounts['osha-d3-ppe-respiratory-ih'] || 0}, Mach/Scaff/CS=${unitCounts['osha-d4-machinery-scaffolds-confined'] || 0}, ` +
    `Fire/EAP=${unitCounts['osha-d5-fire-materials-ergo-eap'] || 0}), ` +
    `${OFFICIAL_TOPIC_IDS.length}/${OFFICIAL_TOPIC_IDS.length} topics, ${pack.sections.length} banks, ` +
    `${kcTotal} KCs (${(kcTiedRate * 100).toFixed(1)}% tied), ${verifiedRoutineCount} verified routines, ` +
    `${crossPackOverlaps} cross-pack overlaps [${checkedPeers.join(', ')}], 0 hard findings.\n` +
    `Deployment parity: ${parity.map((p) => `${p.asset}:${p.status}`).join(', ')}\n`
  );
}

main();
