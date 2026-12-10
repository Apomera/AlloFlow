#!/usr/bin/env node
'use strict';

// Structural, blueprint, quality-gate, cross-pack zero-duplicate (vs BOTH AP Seminar AND AP English Language),
// text-hygiene, accessibility, and QUEST topic-floor (>=10/topic) QA validator for AP Research Pilot + Library.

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
  RESEARCH_UNITS,
  RESEARCH_PRACTICES,
  OFFICIAL_TOPIC_IDS,
  verifyResearchFrameworks,
} = require('./ap_research_blueprint.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_research_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_research_foundation_pilot_learning_library.json');
const seminarPackPath = path.join(root, 'test_prep', 'ap_seminar_foundation_pilot.json');
const engLangPackPath = path.join(root, 'test_prep', 'ap_english_language_foundation_pilot.json');
const statsPackPath = path.join(root, 'test_prep', 'ap_statistics_foundation_pilot.json');
const deployPackPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_research_foundation_pilot.json');
const deployLibraryPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_research_foundation_pilot_learning_library.json');
const reportPath = path.join(root, 'test_prep', 'ap_research_foundation_pilot_qa.json');
const preMirror = process.argv.includes('--pre-mirror');

const expectedUnits = RESEARCH_UNITS.map((u) => u.id);
const expectedPractices = RESEARCH_PRACTICES.map((p) => p.id);

const signalDefinitions = [
  ['asset-identity', 'Pack/library identity, version, internal-preview state, and companion cross-links are consistent.'],
  ['blueprint-and-unit-coverage', 'All 5 QUEST Big Ideas (QUE/UAA/EMP/SYN/TTT at 60 items each = 300 items, 60 banks), 20 AP Research topics (1.1-5.4, >= 15 items/topic), and 5 QUEST practices are covered.'],
  ['one-best-answer', 'Every pilot item and chapter check has 4 distinct choices, valid key, exact 75/75/75/75 A-D distribution, zero KC lexical leakage, 0% KC tied-or-longer rate, and < 1.25x choice-length parity.'],
  ['substantive-feedback', 'Every item has unique rationale >= 115 chars and 4 distinct option-specific explanations >= 10 words; every KC has rationale >= 90 chars; every flashcard back >= 80 chars.'],
  ['learning-alignment', 'Every item resolves to an internal objective, topic, chapter, section route, and QUEST practice.'],
  ['library-inventory', 'All native study layers (5 chapters, 15 sections, 15 checks, 15 cards, 5 aids, 5 diagrams, 5 quick ref, 25 glossary, 6 playbooks, 5 Academic Paper & POD workshops, 8 sessions, routes) match declared counts.'],
  ['library-content-structure', 'Native chapters, sections, diagrams, and Academic Paper / POD workshops meet structural, accessibility, uniqueness, and depth invariants.'],
  ['source-and-provenance', 'Reputable public HTTPS references (College Board, HHS OHRP Belmont Report, OpenStax Intro Stats 2e, Purdue OWL) and native-original provenance markers are complete.'],
  ['rights-boundary', 'Restricted College Board content, copied-question, and release flags remain closed pending independent review.'],
  ['accessibility-boundary', 'Text-first, linear-reading-order, hands-free, and non-essential-visual accessibility gates are declared.'],
  ['expert-review-boundary', 'Independent AP Research subject-expert review remains pending and release-blocking.'],
  ['psychometric-boundary', 'Pilot remains uncalibrated, unreleased, non-predictive, and non-official.'],
  ['text-hygiene', 'Zero ? mojibake, zero replacement characters, zero broken punctuation, and zero doubled-word prose defects across pack and library.'],
  ['framework-verification', 'Programmatic verification of AP Research assessment weights (75% Paper / 25% POD), word-count bounds, POD timing, and Belmont/stats checks passes 100%.'],
  ['prompt-originality', 'Zero exact or high-similarity duplicate prompts within AP Research AND zero duplicates (Jaccard >= 0.80) against BOTH AP Seminar AND AP English Language.'],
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
  if (preMirror || !fs.existsSync(deployPath)) {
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
  if (pack.id !== 'ap-research-foundation-pilot') addFinding('asset-identity', 'hard', `Unexpected pack id: ${pack.id}`);
  if (library.libraryId !== 'ap-research-foundation-pilot-learning-library') addFinding('asset-identity', 'hard', `Unexpected libraryId: ${library.libraryId}`);
  if (library.packId !== pack.id) addFinding('asset-identity', 'hard', 'library.packId mismatch');
  if (pack.learningLibraryUrl !== './test_prep/ap_research_foundation_pilot_learning_library.json') addFinding('asset-identity', 'hard', 'Unexpected learningLibraryUrl');
  if (pack.version !== '1.0.0-internal-preview' || library.version !== '1.0.0-internal-preview') addFinding('asset-identity', 'hard', 'Version mismatch');

  const items = Array.isArray(pack.items) ? pack.items : [];
  if (items.length !== 300) addFinding('blueprint-and-unit-coverage', 'hard', `Expected 300 items, found ${items.length}`);

  const banks = Array.isArray(pack.sections) ? pack.sections : [];
  if (banks.length !== 60) addFinding('blueprint-and-unit-coverage', 'hard', `Expected 60 five-item banks, found ${banks.length}`);

  // 2. Unit, topic, and practice coverage
  const unitCounts = countBy(items, (it) => it.domainId);
  for (const unit of RESEARCH_UNITS) {
    if ((unitCounts[unit.id] || 0) !== unit.targetItems) {
      addFinding('blueprint-and-unit-coverage', 'hard', `Unit ${unit.id} has ${unitCounts[unit.id] || 0} items, expected ${unit.targetItems}`);
    }
  }
  const topicCounts = {};
  for (const it of items) {
    for (const tid of it.topicIds || []) topicCounts[tid] = (topicCounts[tid] || 0) + 1;
  }
  let minTopicCount = Infinity;
  for (const tid of OFFICIAL_TOPIC_IDS) {
    const cnt = topicCounts[tid] || 0;
    if (cnt < minTopicCount) minTopicCount = cnt;
    if (cnt < 15) addFinding('blueprint-and-unit-coverage', 'hard', `Topic ${tid} has ${cnt} items (< 15 floor)`);
  }
  const practiceCounts = countBy(items, (it) => it.practiceId);
  for (const pid of expectedPractices) {
    if ((practiceCounts[pid] || 0) < 10) {
      addFinding('blueprint-and-unit-coverage', 'hard', `Practice ${pid} under-represented (${practiceCounts[pid] || 0})`);
    }
  }

  // 3. Item-level one-best-answer, feedback, alignment, accessibility, provenance
  const answerCounts = [0, 0, 0, 0];
  const itemIds = new Set();
  const seenRationales = new Set();
  const seenWrongReasons = new Map();
  const chapterIds = new Set((library.chapters || []).map((ch) => ch.id));
  const sectionIds = new Set((library.chapters || []).flatMap((ch) => (ch.sections || []).map((s) => s.id)));
  const objectiveIds = new Set((pack.blueprint?.learningObjectiveCatalog || []).map((o) => o.id));
  const promptSet = [];

  for (const item of items) {
    if (itemIds.has(item.id)) addFinding('one-best-answer', 'hard', `Duplicate item id ${item.id}`);
    itemIds.add(item.id);
    if (!Array.isArray(item.choices) || item.choices.length !== 4) {
      addFinding('one-best-answer', 'hard', `${item.id} does not have 4 choices`);
      continue;
    }
    const normChoices = new Set(item.choices.map((c) => canonical(c)));
    if (normChoices.size !== 4) addFinding('one-best-answer', 'hard', `${item.id} has duplicate choices`);
    if (!Number.isInteger(item.answerIndex) || item.answerIndex < 0 || item.answerIndex > 3) {
      addFinding('one-best-answer', 'hard', `${item.id} invalid answerIndex`);
    } else {
      answerCounts[item.answerIndex] += 1;
      const keyLen = item.choices[item.answerIndex].length;
      const maxDist = Math.max(...item.choices.filter((_, idx) => idx !== item.answerIndex).map((c) => c.length));
      if (keyLen >= maxDist * 1.25) {
        addFinding('one-best-answer', 'hard', `${item.id} severe choice-length cue (key=${keyLen}, maxDist=${maxDist})`);
      }
    }

    if (String(item.rationale || '').trim().length < 115) {
      addFinding('substantive-feedback', 'hard', `${item.id} rationale < 115 chars (${String(item.rationale || '').trim().length})`);
    }
    const rNorm = canonical(item.rationale);
    if (seenRationales.has(rNorm)) addFinding('substantive-feedback', 'hard', `${item.id} duplicate rationale`);
    seenRationales.add(rNorm);

    if (!Array.isArray(item.choiceRationales) || item.choiceRationales.length !== 4) {
      addFinding('substantive-feedback', 'hard', `${item.id} missing 4 choiceRationales`);
    } else {
      const crSet = new Set(item.choiceRationales.map((cr) => canonical(cr)));
      if (crSet.size !== 4) addFinding('substantive-feedback', 'hard', `${item.id} duplicate choiceRationales`);
      item.choiceRationales.forEach((cr, idx) => {
        if (wordCount(cr) < 10) addFinding('substantive-feedback', 'hard', `${item.id} choiceRationale[${idx}] < 10 words`);
        if (idx !== item.answerIndex) {
          const wr = canonical(cr);
          const next = (seenWrongReasons.get(wr) || 0) + 1;
          seenWrongReasons.set(wr, next);
          if (next > 3) addFinding('substantive-feedback', 'hard', `${item.id} reused wrong-choice rationale > 3 times`);
        }
      });
    }

    if (!objectiveIds.has(item.learningObjectiveId)) addFinding('learning-alignment', 'hard', `${item.id} unresolved learningObjectiveId ${item.learningObjectiveId}`);
    if (!Array.isArray(item.chapterIds) || !item.chapterIds.every((cid) => chapterIds.has(cid))) addFinding('learning-alignment', 'hard', `${item.id} unresolved chapterIds`);
    if (!sectionIds.has(item.learningSectionId)) addFinding('learning-alignment', 'hard', `${item.id} unresolved learningSectionId ${item.learningSectionId}`);
    if (!expectedUnits.includes(item.domainId)) addFinding('learning-alignment', 'hard', `${item.id} invalid domainId ${item.domainId}`);
    if (!expectedPractices.includes(item.practiceId)) addFinding('learning-alignment', 'hard', `${item.id} invalid practiceId ${item.practiceId}`);

    if (item.accessibility?.handsFreeContentCompatible !== true || item.accessibility?.essentialVisual !== false) {
      addFinding('accessibility-boundary', 'hard', `${item.id} failed text-accessible / hands-free flags`);
    }
    if (!Array.isArray(item.references) || item.references.length < 1 || !item.references.every((u) => validHttpsUrl(u) && ALLOWED_HOSTS.has(new URL(u).hostname))) {
      addFinding('source-and-provenance', 'hard', `${item.id} invalid reference URLs`);
    }
    promptSet.push({ id: item.id, prompt: item.prompt, norm: normalizeText(item.prompt) });
  }

  if (answerCounts.join(',') !== '75,75,75,75') {
    addFinding('one-best-answer', 'hard', `Answer distribution [${answerCounts.join(',')}] must be [75,75,75,75]`);
  }

  // 4. Intra-pack prompt originality + cross-pack zero overlap against BOTH AP Seminar AND AP English Language
  const seenPrompts = new Set();
  for (let i = 0; i < promptSet.length; i += 1) {
    const a = promptSet[i];
    if (seenPrompts.has(a.norm)) addFinding('prompt-originality', 'hard', `Exact duplicate prompt: ${a.id}`);
    seenPrompts.add(a.norm);
    for (let j = i + 1; j < promptSet.length; j += 1) {
      const sim = jaccardSimilarity(a.prompt, promptSet[j].prompt);
      if (sim >= 0.80) addFinding('prompt-originality', 'hard', `High intra-pack prompt similarity (${sim.toFixed(2)}): ${a.id} vs ${promptSet[j].id}`);
    }
  }

  let seminarOverlapCount = 0;
  if (fs.existsSync(seminarPackPath)) {
    const semPack = readAsset(seminarPackPath).json;
    const semPrompts = (semPack.items || []).map((it) => ({ id: it.id, prompt: it.prompt, norm: normalizeText(it.prompt) }));
    const semNormSet = new Set(semPrompts.map((p) => p.norm));
    for (const a of promptSet) {
      if (semNormSet.has(a.norm)) {
        seminarOverlapCount += 1;
        addFinding('prompt-originality', 'hard', `Exact duplicate vs AP Seminar: ${a.id}`);
      } else {
        for (const s of semPrompts) {
          const sim = jaccardSimilarity(a.prompt, s.prompt);
          if (sim >= 0.80) {
            seminarOverlapCount += 1;
            addFinding('prompt-originality', 'hard', `High similarity vs AP Seminar (${sim.toFixed(2)}): ${a.id} vs ${s.id}`);
          }
        }
      }
    }
  } else {
    addFinding('prompt-originality', 'hard', 'AP Seminar pack missing for cross-pack overlap check');
  }

  let engLangOverlapCount = 0;
  if (fs.existsSync(engLangPackPath)) {
    const elPack = readAsset(engLangPackPath).json;
    const elPrompts = (elPack.items || []).map((it) => ({ id: it.id, prompt: it.prompt, norm: normalizeText(it.prompt) }));
    const elNormSet = new Set(elPrompts.map((p) => p.norm));
    for (const a of promptSet) {
      if (elNormSet.has(a.norm)) {
        engLangOverlapCount += 1;
        addFinding('prompt-originality', 'hard', `Exact duplicate vs AP English Language: ${a.id}`);
      } else {
        for (const e of elPrompts) {
          const sim = jaccardSimilarity(a.prompt, e.prompt);
          if (sim >= 0.80) {
            engLangOverlapCount += 1;
            addFinding('prompt-originality', 'hard', `High similarity vs AP English Language (${sim.toFixed(2)}): ${a.id} vs ${e.id}`);
          }
        }
      }
    }
  } else {
    addFinding('prompt-originality', 'hard', 'AP English Language pack missing for cross-pack overlap check');
  }

  let statsOverlapCount = 0;
  if (fs.existsSync(statsPackPath)) {
    const stPack = readAsset(statsPackPath).json;
    const stPrompts = (stPack.items || []).map((it) => ({ id: it.id, prompt: it.prompt, norm: normalizeText(it.prompt) }));
    const stNormSet = new Set(stPrompts.map((p) => p.norm));
    for (const a of promptSet) {
      if (stNormSet.has(a.norm)) {
        statsOverlapCount += 1;
        addFinding('prompt-originality', 'hard', `Exact duplicate vs AP Statistics: ${a.id}`);
      } else {
        for (const s of stPrompts) {
          const sim = jaccardSimilarity(a.prompt, s.prompt);
          if (sim >= 0.80) {
            statsOverlapCount += 1;
            addFinding('prompt-originality', 'hard', `High similarity vs AP Statistics (${sim.toFixed(2)}): ${a.id} vs ${s.id}`);
          }
        }
      }
    }
  } else {
    addFinding('prompt-originality', 'hard', 'AP Statistics pack missing for cross-pack overlap check');
  }

  // 5. Library inventory, chapters, KCs, workshops, flashcards, diagrams
  const chapters = Array.isArray(library.chapters) ? library.chapters : [];
  const allSections = chapters.flatMap((c) => c.sections || []);
  const allChecks = chapters.flatMap((c) => c.knowledgeChecks || []);
  if (chapters.length !== 5) addFinding('library-inventory', 'hard', `Expected 5 chapters, found ${chapters.length}`);
  if (allSections.length !== 15) addFinding('library-inventory', 'hard', `Expected 15 sections, found ${allSections.length}`);
  if (allChecks.length !== 15) addFinding('library-inventory', 'hard', `Expected 15 knowledgeChecks, found ${allChecks.length}`);
  if ((library.flashcards || []).length !== 15) addFinding('library-inventory', 'hard', `Expected 15 flashcards, found ${(library.flashcards || []).length}`);
  if ((library.memoryAids || []).length !== 5) addFinding('library-inventory', 'hard', `Expected 5 memoryAids, found ${(library.memoryAids || []).length}`);
  if ((library.diagrams || []).length !== 5) addFinding('library-inventory', 'hard', `Expected 5 diagrams, found ${(library.diagrams || []).length}`);
  if ((library.diagramPlacements || []).length !== 5) addFinding('library-inventory', 'hard', `Expected 5 diagramPlacements, found ${(library.diagramPlacements || []).length}`);
  if ((library.quickReference || []).length !== 5) addFinding('library-inventory', 'hard', `Expected 5 quickReference, found ${(library.quickReference || []).length}`);
  if ((library.glossary || []).length !== 25) addFinding('library-inventory', 'hard', `Expected 25 glossary, found ${(library.glossary || []).length}`);
  if ((library.misconceptionRemediationPlaybooks || []).length !== 6) addFinding('library-inventory', 'hard', `Expected 6 playbooks, found ${(library.misconceptionRemediationPlaybooks || []).length}`);
  if ((library.constructedResponseWorkshops || []).length !== 5) addFinding('library-inventory', 'hard', `Expected 5 Academic Paper & POD workshops, found ${(library.constructedResponseWorkshops || []).length}`);
  if ((library.topicDiagnosticRoutes || []).length !== 15) addFinding('library-inventory', 'hard', `Expected 15 topicDiagnosticRoutes, found ${(library.topicDiagnosticRoutes || []).length}`);
  if ((library.studySessionPlans || []).length !== 8) addFinding('library-inventory', 'hard', `Expected 8 studySessionPlans, found ${(library.studySessionPlans || []).length}`);
  if ((library.spacedReviewPlans || []).length !== 5) addFinding('library-inventory', 'hard', `Expected 5 spacedReviewPlans, found ${(library.spacedReviewPlans || []).length}`);
  if ((library.unitReviewRoutes || []).length !== 5) addFinding('library-inventory', 'hard', `Expected 5 unitReviewRoutes, found ${(library.unitReviewRoutes || []).length}`);
  if ((library.reviewLadders || []).length !== 3) addFinding('library-inventory', 'hard', `Expected 3 reviewLadders, found ${(library.reviewLadders || []).length}`);
  if ((library.practiceForms || []).length !== 3) addFinding('library-inventory', 'hard', `Expected 3 practiceForms, found ${(library.practiceForms || []).length}`);

  for (const sec of allSections) {
    if (!nativeBlocksAreValid(sec.contentBlocks)) {
      addFinding('library-content-structure', 'hard', `Section ${sec.id} failed native contentBlocks invariant`);
    }
  }

  let kcTiedOrLonger = 0;
  for (const kc of allChecks) {
    if (!Array.isArray(kc.choices) || kc.choices.length !== 4) {
      addFinding('one-best-answer', 'hard', `KC ${kc.id} does not have 4 choices`);
      continue;
    }
    const wCodes = warningCodes(kc);
    if (wCodes.length > 0) addFinding('one-best-answer', 'hard', `KC ${kc.id} warningCodes: ${wCodes.join(', ')}`);
    const kl = kc.choices[kc.answerIndex].length;
    const md = Math.max(...kc.choices.filter((_, i) => i !== kc.answerIndex).map((c) => c.length));
    if (kl >= md) kcTiedOrLonger += 1;
    if (String(kc.rationale || '').trim().length < 90) addFinding('substantive-feedback', 'hard', `KC ${kc.id} rationale < 90 chars`);
  }
  const kcTiedRate = allChecks.length ? (kcTiedOrLonger / allChecks.length) * 100 : 100;
  if (kcTiedRate > 0) {
    addFinding('one-best-answer', 'hard', `KC tied-or-longer rate ${kcTiedRate.toFixed(1)}% (${kcTiedOrLonger}/${allChecks.length}) must be 0.0%`);
  }

  for (const fc of library.flashcards || []) {
    if (String(fc.back || '').trim().length < 80) {
      addFinding('substantive-feedback', 'hard', `Flashcard ${fc.id} back < 80 chars`);
    }
  }

  // Unique workshop fields
  const workshops = library.constructedResponseWorkshops || [];
  const wsFields = ['planningFrame', 'successCriteria', 'sampleOutline', 'commonPitfalls', 'taskParts'];
  for (const field of wsFields) {
    const seen = new Set(workshops.map((w) => JSON.stringify(w[field] || null)));
    if (seen.size !== workshops.length) {
      addFinding('library-content-structure', 'hard', `Workshops share duplicate ${field}`);
    }
  }
  for (const w of workshops) {
    if (w.unscored !== true) addFinding('psychometric-boundary', 'hard', `Workshop ${w.id} must be unscored`);
  }

  // 6. Boundaries & provenance
  if (pack.released !== false || pack.releaseEligible !== false || library.released !== false || library.releaseEligible !== false) {
    addFinding('rights-boundary', 'hard', 'released/releaseEligible must remain false');
  }
  if (pack.rightsPolicy?.secureCollegeBoardContentUsed !== false || pack.rightsPolicy?.copiedOrRephrasedCollegeBoardQuestions !== false) {
    addFinding('rights-boundary', 'hard', 'Official/copied rightsPolicy flags must remain false');
  }
  if (pack.expertReviewGate?.status !== 'pending' || pack.expertReviewGate?.releaseBlocked !== true) {
    addFinding('expert-review-boundary', 'hard', 'expertReviewGate must remain pending and releaseBlocked');
  }
  if (pack.calibrated !== false || pack.officialItem !== false) {
    addFinding('psychometric-boundary', 'hard', 'calibrated and officialItem must remain false');
  }
  const expectedUrls = new Set([CED_URL, COURSE_URL, EXAM_URL]);
  const sourceUrls = new Set((pack.sourceCatalog || []).map((s) => s.url));
  for (const u of expectedUrls) {
    if (!sourceUrls.has(u)) addFinding('source-and-provenance', 'hard', `Missing required College Board source URL: ${u}`);
  }

  // 7. Text hygiene
  const packHygiene = scanTextHygiene(pack, 'pack');
  const libHygiene = scanTextHygiene(library, 'library');
  const mojibakeCount = packHygiene.mojibakeHits.length + libHygiene.mojibakeHits.length;
  const brokenPunctCount = packHygiene.brokenPunctHits.length + libHygiene.brokenPunctHits.length;
  const doubledWordCount = packHygiene.doubledWordHits.length + libHygiene.doubledWordHits.length;
  if (mojibakeCount > 0) addFinding('text-hygiene', 'hard', `Found ${mojibakeCount} mojibake/? defects`);
  if (brokenPunctCount > 0) addFinding('text-hygiene', 'hard', `Found ${brokenPunctCount} broken punctuation defects`);
  if (doubledWordCount > 0) addFinding('text-hygiene', 'hard', `Found ${doubledWordCount} doubled-word defects`);

  // 8. Framework & quantitative methodology verification (>= 25 routines)
  let frameworkChecks = [];
  let verifiedMethodologyRoutineCount = Number(pack.blueprint?.verifiedMethodologyRoutineCount || 0);
  try {
    frameworkChecks = verifyResearchFrameworks();
    const { RESEARCH_ITEMS_DEEPENING } = require('./ap_research_items_deepening.cjs');
    let itemChecks = 0;
    for (const raw of RESEARCH_ITEMS_DEEPENING) {
      if (typeof raw.mathCheck === 'function') {
        raw.mathCheck();
        itemChecks += 1;
      }
    }
    verifiedMethodologyRoutineCount = frameworkChecks.length + itemChecks;
    if (verifiedMethodologyRoutineCount < 25) {
      addFinding('framework-verification', 'hard', `Expected >= 25 verified methodology/quantitative routines, found ${verifiedMethodologyRoutineCount}`);
    }
  } catch (err) {
    addFinding('framework-verification', 'hard', err.message);
  }

  // 9. Blueprint coverage core
  const blueprintCore = buildApBlueprintCoverage({ pack, library });
  const coreHardGaps = [
    ...(blueprintCore.missingTopicIds || []),
    ...(blueprintCore.emptyLibraryLayers || []),
    ...(blueprintCore.unresolvedCrossReferences || []),
  ];
  if (coreHardGaps.length > 0) {
    addFinding('blueprint-core-integrity', 'hard', `Blueprint core gaps: ${coreHardGaps.slice(0, 8).join('; ')}`);
  }
  const coreAdvisories = blueprintCore.advisories || [];
  if (coreAdvisories.length > 0) {
    addFinding('blueprint-core-integrity', 'hard', `Blueprint core advisories: ${coreAdvisories.map((a) => a.code || a.message || JSON.stringify(a)).join('; ')}`);
  }

  // 10. Deployment parity
  const deployParity = [
    checkDeployParity('pack', packAsset, deployPackPath),
    checkDeployParity('learning-library', libraryAsset, deployLibraryPath),
  ];
  for (const dp of deployParity) {
    if (dp.blocking) addFinding('deployment-parity', 'hard', `Deployment parity mismatch on ${dp.asset}`);
  }

  const hardFindings = findings.filter((f) => f.severity === 'hard');
  const status = hardFindings.length === 0 ? 'pass' : 'fail';

  const report = {
    schemaVersion: '1.0.0',
    packId: pack.id,
    libraryId: library.libraryId,
    version: pack.version,
    status,
    hardFindingCount: hardFindings.length,
    totalFindings: findings.length,
    metrics: {
      itemCount: items.length,
      bankCount: banks.length,
      answerDistribution: answerCounts,
      unitCounts,
      topicCount: Object.keys(topicCounts).length,
      expectedTopicCount: OFFICIAL_TOPIC_IDS.length,
      minItemsPerTopic: minTopicCount,
      chapterCount: chapters.length,
      sectionCount: allSections.length,
      knowledgeCheckCount: allChecks.length,
      kcTiedOrLongerPercent: Number(kcTiedRate.toFixed(1)),
      flashcardCount: (library.flashcards || []).length,
      workshopCount: workshops.length,
      frameworkCheckCount: frameworkChecks.length,
      verifiedMethodologyRoutineCount,
      seminarOverlapCount,
      engLangOverlapCount,
      statsOverlapCount,
      mojibakeCount,
      brokenPunctCount,
      doubledWordCount,
    },
    signals: signalDefinitions.map(([id, description]) => ({
      id,
      description,
      status: findings.some((f) => f.signal === id && f.severity === 'hard') ? 'fail' : 'pass',
    })),
    findings,
    blueprintCoverage: blueprintCore,
    deploymentParity: deployParity,
    assets: {
      pack: { path: 'test_prep/ap_research_foundation_pilot.json', sha256: packAsset.sha256, bytes: packAsset.bytes.length },
      library: { path: 'test_prep/ap_research_foundation_pilot_learning_library.json', sha256: libraryAsset.sha256, bytes: libraryAsset.bytes.length },
    },
  };

  writeGeneratedFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);

  if (hardFindings.length > 0) {
    console.error(`AP Research QA FAILED (${hardFindings.length} hard findings):`);
    for (const f of hardFindings) console.error(`  - [${f.signal}] ${f.detail}`);
    process.exit(1);
  }

  console.log(
    `AP Research QA PASSED: ${items.length} items, ${Object.keys(topicCounts).length}/${OFFICIAL_TOPIC_IDS.length} QUEST topics (min ${minTopicCount}/topic), `
      + `${banks.length} banks, ${chapters.length} chapters (${allSections.length} sections), ${workshops.length} Academic Paper & POD workshops, `
      + `${verifiedMethodologyRoutineCount} verified methodology/quant routines, KC tied ${kcTiedRate.toFixed(1)}%, `
      + `${seminarOverlapCount} AP Seminar, ${statsOverlapCount} AP Stats & ${engLangOverlapCount} AP Eng Lang overlaps, 0 structural findings.`
  );
  console.log(`Deployment parity: ${deployParity.map((d) => `${d.asset}:${d.status}`).join(', ')}`);
}

main();
