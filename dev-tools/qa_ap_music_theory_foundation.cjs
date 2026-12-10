#!/usr/bin/env node
'use strict';

// Structural, blueprint, quality-gate, text-hygiene, accessibility, and programmatic
// music-theory math QA validator for AP Music Theory Independent Foundation Pilot + Library.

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
  MUSIC_THEORY_UNITS,
  MUSIC_THEORY_PRACTICES,
  OFFICIAL_TOPIC_IDS,
  verifyMusicTheoryMath,
} = require('./ap_music_theory_blueprint.cjs');

const root = path.resolve(__dirname, '..');
const preMirror = process.argv.includes('--pre-mirror');
const packPath = path.join(root, 'test_prep', 'ap_music_theory_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_music_theory_foundation_pilot_learning_library.json');
const artHistoryPackPath = path.join(root, 'test_prep', 'ap_art_history_foundation_pilot.json');
const art2dPackPath = path.join(root, 'test_prep', 'ap_2d_art_and_design_foundation_pilot.json');
const art3dPackPath = path.join(root, 'test_prep', 'ap_3d_art_and_design_foundation_pilot.json');
const drawingPackPath = path.join(root, 'test_prep', 'ap_drawing_foundation_pilot.json');
const deployPackPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_music_theory_foundation_pilot.json');
const deployLibraryPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_music_theory_foundation_pilot_learning_library.json');
const reportPath = path.join(root, 'test_prep', 'ap_music_theory_foundation_pilot_qa.json');

const expectedUnits = MUSIC_THEORY_UNITS.map((u) => u.id);
const expectedPractices = MUSIC_THEORY_PRACTICES.map((p) => p.id);

const signalDefinitions = [
  ['asset-identity', 'Pack/library identity, version, internal-preview state, and companion cross-links are consistent.'],
  ['blueprint-and-unit-coverage', 'All 8 official AP Music Theory CED units (1-8), 48 official topics (1.1-8.3, >= 6 items/topic), public weight ranges, and 4 Course Skills are covered.'],
  ['one-best-answer', 'Every pilot item and chapter check has 4 distinct choices, valid key, exact 75/75/75/75 A-D distribution, zero KC lexical leakage, 0% KC tied-or-longer rate, and < 1.25x choice-length parity.'],
  ['substantive-feedback', 'Every item has unique rationale >= 115 chars and 4 distinct option-specific explanations >= 10 words; every KC has rationale >= 90 chars; every flashcard back >= 80 chars.'],
  ['learning-alignment', 'Every item resolves to an internal objective, topic, chapter, section route, and Course Skill.'],
  ['library-inventory', 'All native study layers (8 chapters, 24 sections, 24 checks, 24 cards, 8 aids, 8 diagrams, 8 quick ref, 32 glossary, 6 playbooks, 5 FRQ workshops, 10 sessions, routes) match declared counts.'],
  ['library-content-structure', 'Native chapters, sections, diagrams, and FRQ workshops meet structural, accessibility, uniqueness, and depth invariants.'],
  ['source-and-provenance', 'Reputable public HTTPS references (College Board, Open Music Theory, Library of Congress) and native-original provenance markers are complete.'],
  ['rights-boundary', 'Restricted College Board content, copied-question, and release flags remain closed pending independent review.'],
  ['accessibility-boundary', '100% text-accessible (essentialVisual: false, handsFreeContentCompatible: true) and linear-reading-order gates are declared on pack and every item.'],
  ['expert-review-boundary', 'Independent AP Music Theory subject-expert review remains pending and release-blocking.'],
  ['psychometric-boundary', 'Pilot remains uncalibrated, unreleased, non-predictive, and non-official.'],
  ['text-hygiene', 'Zero ? mojibake, zero replacement characters, zero broken punctuation, and zero doubled-word prose defects across pack and library.'],
  ['quantitative-verification', 'Programmatic verification of >= 105 AP Music Theory pitch-class/semitone/SATB routines passes 100%.'],
  ['prompt-originality', 'Zero exact or high-similarity duplicate prompts (>= 0.80 Jaccard) across all 300 items and zero overlaps with AP Art History/2-D/3-D/Drawing.'],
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
  return String(value || '').toLowerCase().replace(/[^a-z0-9#]+/g, ' ').trim().replace(/\s+/g, ' ');
}

function tokenSet(value) {
  return new Set((normalizeText(value).match(/[a-z0-9#]+/g) || []).filter((token) => token.length > 2));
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

function checkDeployParity(label, source, deployPath) {
  if (!fs.existsSync(deployPath)) {
    return { asset: label, status: 'not-present-prebuild', blocking: false, sourceSha256: source.sha256, deploySha256: null };
  }
  const deploy = readAsset(deployPath);
  const match = deploy.sha256 === source.sha256;
  if (!match && preMirror) {
    return { asset: label, status: 'pre-mirror-pending', blocking: false, sourceSha256: source.sha256, deploySha256: deploy.sha256 };
  }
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
  if (pack.id !== 'ap-music-theory-foundation-pilot') addFinding('asset-identity', 'hard', `Unexpected pack id: ${pack.id}`);
  if (library.libraryId !== 'ap-music-theory-foundation-pilot-learning-library') addFinding('asset-identity', 'hard', `Unexpected libraryId: ${library.libraryId}`);
  if (library.packId !== pack.id) addFinding('asset-identity', 'hard', 'library.packId mismatch');
  if (pack.learningLibraryUrl !== './test_prep/ap_music_theory_foundation_pilot_learning_library.json') addFinding('asset-identity', 'hard', 'Unexpected learningLibraryUrl');
  if (pack.nativeQaUrl !== './test_prep/ap_music_theory_foundation_pilot_qa.json') addFinding('asset-identity', 'hard', 'Unexpected nativeQaUrl');
  if (pack.status !== 'preview' || pack.released !== false || pack.releaseEligible !== false) addFinding('asset-identity', 'hard', 'Internal preview flags must stay closed');

  // 2. Blueprint, 8 units, 48 official topics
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
  for (const u of MUSIC_THEORY_UNITS) {
    if ((unitCounts[u.id] || 0) !== u.targetItems) {
      addFinding('blueprint-and-unit-coverage', 'hard', `Unit ${u.id} has ${unitCounts[u.id] || 0} items, expected ${u.targetItems}`);
    }
  }
  const topicCounts = {};
  const seenTopics = new Set();
  for (const it of items) for (const tid of (it.topicIds || [])) { seenTopics.add(tid); topicCounts[tid] = (topicCounts[tid] || 0) + 1; }
  const missingTopics = OFFICIAL_TOPIC_IDS.filter((tid) => !seenTopics.has(tid));
  if (missingTopics.length) {
    addFinding('blueprint-and-unit-coverage', 'hard', `Missing ${missingTopics.length} official CED topics: ${missingTopics.join(', ')}`);
  }
  for (const tid of OFFICIAL_TOPIC_IDS) {
    if ((topicCounts[tid] || 0) < 6) {
      addFinding('blueprint-and-unit-coverage', 'hard', `Topic ${tid} has ${topicCounts[tid] || 0} items (< 6 floor)`);
    }
  }
  const practiceCounts = countBy(items, (it) => it.practiceId);
  for (const p of expectedPractices) {
    if (!practiceCounts[p]) addFinding('blueprint-and-unit-coverage', 'hard', `Missing Course Skill ${p}`);
  }

  // 3 & 4. One best answer, exact 55/55/55/55 balance, rationales & choiceRationales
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
    if (new Set(it.choices.map((c) => normalizeText(c))).size !== 4) {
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
    if (it.accessibility?.essentialVisual !== false || it.accessibility?.handsFreeContentCompatible !== true) {
      addFinding('accessibility-boundary', 'hard', `${it.id} must declare essentialVisual=false and handsFreeContentCompatible=true`);
    }

    const rat = String(it.rationale || '').trim();
    if (rat.length < 115) addFinding('substantive-feedback', 'hard', `${it.id} rationale < 115 chars (${rat.length})`);
    if ((ratCounts.get(canonical(rat)) || 0) > 1) addFinding('substantive-feedback', 'hard', `${it.id} duplicate rationale`);
    const crs = Array.isArray(it.choiceRationales) ? it.choiceRationales : [];
    if (crs.length !== 4 || new Set(crs.map((r) => String(r).trim().toLowerCase())).size !== 4) {
      addFinding('substantive-feedback', 'hard', `${it.id} must have 4 distinct choiceRationales`);
    }
    for (let i = 0; i < crs.length; i += 1) {
      if (wordCount(crs[i]) < 10) addFinding('substantive-feedback', 'hard', `${it.id} choiceRationale[${i}] < 10 words`);
      if ((crCounts.get(canonical(crs[i])) || 0) > 3) addFinding('substantive-feedback', 'hard', `${it.id} choiceRationale[${i}] repeated > 3 times`);
    }
  }
  if (JSON.stringify(ansDist) !== JSON.stringify([75, 75, 75, 75])) {
    addFinding('one-best-answer', 'hard', `Expected exact [75,75,75,75] A-D distribution, got ${JSON.stringify(ansDist)}`);
  }

  // Inline KCs & Flashcards
  const chapters = Array.isArray(library.chapters) ? library.chapters : [];
  let kcTotal = 0;
  let kcTied = 0;
  const kcPromptSet = new Set();
  const kcRatSet = new Set();
  for (const ch of chapters) {
    for (const ck of (ch.knowledgeChecks || [])) {
      kcTotal += 1;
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
      if (rat.length < 90) addFinding('substantive-feedback', 'hard', `KC ${ck.id} rationale < 90 chars (${rat.length})`);
      const cp = canonical(ck.prompt);
      const cr = canonical(rat);
      if (kcPromptSet.has(cp)) addFinding('prompt-originality', 'hard', `Duplicate KC prompt: ${ck.id}`);
      if (kcRatSet.has(cr)) addFinding('substantive-feedback', 'hard', `Duplicate KC rationale: ${ck.id}`);
      kcPromptSet.add(cp);
      kcRatSet.add(cr);
    }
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
    ['chapters', chapters.length, 8],
    ['sections', chapters.reduce((s, c) => s + (c.sections || []).length, 0), 24],
    ['knowledgeChecks', kcTotal, 24],
    ['flashcards', (library.flashcards || []).length, 24],
    ['memoryAids', (library.memoryAids || []).length, 8],
    ['diagrams', (library.diagrams || []).length, 8],
    ['diagramPlacements', (library.diagramPlacements || []).length, 8],
    ['quickReference', (library.quickReference || []).length, 8],
    ['glossary', (library.glossary || []).length, 32],
    ['misconceptionRemediationPlaybooks', (library.misconceptionRemediationPlaybooks || []).length, 6],
    ['constructedResponseWorkshops', (library.constructedResponseWorkshops || []).length, 5],
    ['topicDiagnosticRoutes', (library.topicDiagnosticRoutes || []).length, 24],
    ['studySessionPlans', (library.studySessionPlans || []).length, 10],
    ['spacedReviewPlans', (library.spacedReviewPlans || []).length, 8],
    ['unitReviewRoutes', (library.unitReviewRoutes || []).length, 8],
    ['reviewLadders', (library.reviewLadders || []).length, 3],
    ['practiceForms', (library.practiceForms || []).length, 3],
  ];
  for (const [name, actual, expected] of expectedInventory) {
    if (actual !== expected) addFinding('library-inventory', 'hard', `Expected ${expected} ${name}, got ${actual}`);
  }
  for (const ch of chapters) {
    for (const sec of (ch.sections || [])) {
      if (!nativeBlocksAreValid(sec.contentBlocks)) {
        addFinding('library-content-structure', 'hard', `Section ${sec.id} invalid contentBlocks`);
      }
      if (wordCount(sec.content) < 60) {
        addFinding('library-content-structure', 'hard', `Section ${sec.id} content too short (${wordCount(sec.content)} words)`);
      }
    }
  }
  for (const ws of (library.constructedResponseWorkshops || [])) {
    if (ws.scored !== false || ws.officialPrompt !== false) {
      addFinding('rights-boundary', 'hard', `Workshop ${ws.id} must be unscored and unofficial`);
    }
    if (!Array.isArray(ws.planningFrame) || !ws.planningFrame.length || !Array.isArray(ws.successCriteria) || !ws.successCriteria.length || !Array.isArray(ws.sampleOutline) || !ws.sampleOutline.length || !Array.isArray(ws.commonPitfalls) || !ws.commonPitfalls.length || !Array.isArray(ws.taskParts) || !ws.taskParts.length) {
      addFinding('library-content-structure', 'hard', `Workshop ${ws.id} missing required rubric/planning arrays`);
    }
  }

  // 8. Source & provenance
  const urls = new Set();
  for (const s of (pack.sourceCatalog || [])) urls.add(s.url);
  for (const it of items) for (const u of (it.references || [])) urls.add(u);
  if (!urls.has(CED_URL) || !urls.has(COURSE_URL) || !urls.has(EXAM_URL)) {
    addFinding('source-and-provenance', 'hard', 'Missing core College Board CED/Course/Exam URLs');
  }
  for (const u of urls) {
    if (!validHttpsUrl(u) || !ALLOWED_HOSTS.has(new URL(u).hostname)) {
      addFinding('source-and-provenance', 'hard', `Disallowed or invalid URL: ${u}`);
    }
  }

  // 9-12. Governance boundaries
  if (pack.rightsPolicy?.secureCollegeBoardContentUsed !== false || pack.rightsPolicy?.copiedOrRephrasedCollegeBoardQuestions !== false) {
    addFinding('rights-boundary', 'hard', 'Rights policy flags must remain false');
  }
  if (pack.accessibilityGate?.textFirst !== true || pack.accessibilityGate?.essentialVisualItems !== 0 || pack.accessibilityGate?.handsFreeContentCompatible !== true) {
    addFinding('accessibility-boundary', 'hard', 'Accessibility gate must declare textFirst=true, essentialVisualItems=0, handsFreeContentCompatible=true');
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

  // 14. Quantitative verification
  const mathChecks = verifyMusicTheoryMath();
  if (mathChecks.length < 105) {
    addFinding('quantitative-verification', 'hard', `Expected >= 105 verified music-theory routines, got ${mathChecks.length}`);
  }

  // 15. Prompt originality within Music Theory + cross-pack zero-overlap vs Arts peers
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
  let crossPackOverlapCount = 0;
  for (const [label, cmpPath] of [
    ['AP Art History', artHistoryPackPath],
    ['AP 2-D Art and Design', art2dPackPath],
    ['AP 3-D Art and Design', art3dPackPath],
    ['AP Drawing', drawingPackPath],
  ]) {
    if (!fs.existsSync(cmpPath)) continue;
    const cmp = readAsset(cmpPath).json;
    const cmpItems = Array.isArray(cmp.items) ? cmp.items : [];
    for (const left of items) {
      const lNorm = normalizeText(left.prompt);
      for (const right of cmpItems) {
        const sim = jaccardSimilarity(left.prompt, right.prompt);
        if (lNorm === normalizeText(right.prompt) || sim >= 0.78) {
          crossPackOverlapCount += 1;
          addFinding('prompt-originality', 'hard', `Overlap vs ${label} (${sim.toFixed(2)}): ${left.id} vs ${right.id}`);
        }
      }
    }
  }

  // 16. Blueprint core integrity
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
  const deploymentParity = [
    checkDeployParity('pack', packAsset, deployPackPath),
    checkDeployParity('learning-library', libraryAsset, deployLibraryPath),
  ];
  for (const dp of deploymentParity) {
    if (dp.blocking) addFinding('deployment-parity', 'hard', `${dp.asset} source/deploy SHA-256 mismatch`);
  }

  const hardFindings = findings.filter((f) => f.severity === 'hard');
  const signalStatus = signalDefinitions.map(([id, description]) => {
    const sigFindings = findings.filter((f) => f.signal === id);
    return { id, description, status: sigFindings.length === 0 ? 'pass' : 'fail', findingCount: sigFindings.length };
  });

  const report = {
    schemaVersion: 1,
    packId: pack.id,
    libraryId: library.libraryId,
    version: pack.version,
    status: hardFindings.length === 0 ? 'pass' : 'fail',
    summary: {
      itemCount: items.length,
      unitCount: (pack.domains || []).length,
      officialTopicCount: OFFICIAL_TOPIC_IDS.length,
      coveredTopicCount: OFFICIAL_TOPIC_IDS.length - missingTopics.length,
      bankCount: (pack.sections || []).length,
      chapterCount: chapters.length,
      sectionCount: chapters.reduce((s, c) => s + (c.sections || []).length, 0),
      knowledgeCheckCount: kcTotal,
      kcTiedOrLongerCount: kcTied,
      kcTiedOrLongerRate: Number((kcTiedRate * 100).toFixed(2)),
      flashcardCount: (library.flashcards || []).length,
      workshopCount: (library.constructedResponseWorkshops || []).length,
      verifiedMathRoutineCount: mathChecks.length,
      crossPackOverlapCount,
      minItemsPerTopic: Math.min(...OFFICIAL_TOPIC_IDS.map((tid) => topicCounts[tid] || 0)),
      answerDistribution: ansDist,
      hardFindingCount: hardFindings.length,
      totalFindingCount: findings.length,
    },
    assets: {
      packSha256: packAsset.sha256,
      librarySha256: libraryAsset.sha256,
    },
    blueprintCoverage: coverageCore,
    deploymentParity,
    signals: signalStatus,
    findings,
  };

  writeGeneratedFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);

  if (hardFindings.length > 0) {
    console.error(`AP Music Theory QA FAILED (${hardFindings.length} hard findings):`);
    for (const f of hardFindings.slice(0, 40)) {
      console.error(`  - [${f.signal}] ${f.detail}`);
    }
    if (hardFindings.length > 40) console.error(`  ... and ${hardFindings.length - 40} more`);
    process.exitCode = 1;
    return;
  }

  console.log(
    `AP Music Theory QA PASSED: ${items.length} items, ${OFFICIAL_TOPIC_IDS.length}/${OFFICIAL_TOPIC_IDS.length} CED topics (1.1-8.3), ${mathChecks.length} verified music-theory routines, ${chapters.length} chapters (${report.summary.sectionCount} sections), ${report.summary.workshopCount} FRQ workshops, KC tied ${(kcTiedRate * 100).toFixed(1)}%, 0 structural findings.`
  );
  console.log(`Deployment parity: ${deploymentParity.map((d) => `${d.asset}:${d.status}`).join(', ')}`);
}

main();
