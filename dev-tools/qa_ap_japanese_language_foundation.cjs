#!/usr/bin/env node
'use strict';

// Structural, blueprint, quality-gate, UTF-8 Japanese (hiragana/katakana/kanji) hygiene (0 mojibake),
// cross-pack zero-overlap (vs AP Chinese), accessibility, and 36-topic floor (>=6/topic)
// QA validator for AP Japanese Language & Culture Pilot + Native Learning Library.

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
  JAPANESE_UNITS,
  JAPANESE_PRACTICES,
  OFFICIAL_TOPIC_IDS,
  verifyJapaneseFramework,
} = require('./ap_japanese_language_blueprint.cjs');

const root = path.resolve(__dirname, '..');
const preMirror = process.argv.includes('--pre-mirror');
const packPath = path.join(root, 'test_prep', 'ap_japanese_language_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_japanese_language_foundation_pilot_learning_library.json');
const chinesePackPath = path.join(root, 'test_prep', 'ap_chinese_language_foundation_pilot.json');
const spanishPackPath = path.join(root, 'test_prep', 'ap_spanish_language_foundation_pilot.json');
const spanishLitPackPath = path.join(root, 'test_prep', 'ap_spanish_literature_foundation_pilot.json');
const frenchPackPath = path.join(root, 'test_prep', 'ap_french_language_foundation_pilot.json');
const germanPackPath = path.join(root, 'test_prep', 'ap_german_language_foundation_pilot.json');
const italianPackPath = path.join(root, 'test_prep', 'ap_italian_language_foundation_pilot.json');
const deployPackPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_japanese_language_foundation_pilot.json');
const deployLibraryPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'ap_japanese_language_foundation_pilot_learning_library.json');
const reportPath = path.join(root, 'test_prep', 'ap_japanese_language_foundation_pilot_qa.json');

const expectedUnits = JAPANESE_UNITS.map((u) => u.id);
const expectedPractices = JAPANESE_PRACTICES.map((p) => p.id);

const signalDefinitions = [
  ['asset-identity', 'Pack/library identity, version, internal-preview state, and companion cross-links are consistent.'],
  ['blueprint-and-unit-coverage', 'All 6 Cultural Themes/Units (50 items each), 36 CED topics (1.1-6.6, >= 8 items/topic), and 4 course skills are covered.'],
  ['one-best-answer', 'Every pilot item and chapter check has 4 distinct choices, valid key, exact 75/75/75/75 A-D distribution, zero KC lexical leakage, 0% KC tied-or-longer rate, and < 1.25x choice-length parity.'],
  ['substantive-feedback', 'Every item has unique rationale >= 115 chars and 4 distinct option-specific explanations >= 10 words; every KC has rationale >= 90 chars; every flashcard back >= 80 chars.'],
  ['learning-alignment', 'Every item resolves to an internal objective, topic, chapter, section route, and course skill.'],
  ['library-inventory', 'All native study layers (6 chapters, 24 sections, 24 checks, 24 cards, 6 aids, 6 diagrams, 6 quick ref, 30 glossary, 6 playbooks, 4 FRQ workshops, 10 sessions, routes) match declared counts.'],
  ['library-content-structure', 'Native chapters, sections, diagrams, and FRQ workshops meet structural, accessibility, uniqueness, and depth invariants.'],
  ['source-and-provenance', 'Reputable public HTTPS references (College Board, Japan Foundation, NHK World-Japan, National Diet Library) and native-original provenance markers are complete.'],
  ['rights-boundary', 'Restricted College Board content, copied-question, and release flags remain closed pending independent review.'],
  ['accessibility-boundary', 'Text-first, linear-reading-order, hands-free, and non-essential-visual accessibility gates are declared.'],
  ['expert-review-boundary', 'Independent AP Japanese subject-expert review remains pending and release-blocking.'],
  ['psychometric-boundary', 'Pilot remains uncalibrated, unreleased, non-predictive, and non-official.'],
  ['text-hygiene', 'Authentic UTF-8 Japanese (hiragana/katakana/kanji), zero mojibake, zero replacement characters, zero broken punctuation, and zero doubled-word defects.'],
  ['framework-verification', 'Programmatic verification of AP Japanese exam weights, 36-topic matrix, and UTF-8 kana/kanji scripts passes 100%.'],
  ['prompt-originality', 'Zero duplicate/high-similarity prompts within AP Japanese AND zero overlaps (Jaccard >= 0.80) against AP Chinese.'],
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
  return String(value || '')
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^a-z0-9\u00c0-\u024f\u3040-\u30ff\u4e00-\u9fff]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function tokenSet(value) {
  const norm = normalizeText(value);
  const tokens = new Set();
  const latin = norm.match(/[a-z0-9\u00c0-\u024f]{3,}/g) || [];
  for (const t of latin) tokens.add(t);
  const cjkChars = norm.match(/[\u3040-\u30ff\u4e00-\u9fff]/g) || [];
  for (let i = 0; i < cjkChars.length - 1; i += 1) {
    tokens.add(cjkChars[i] + cjkChars[i + 1]);
  }
  return tokens;
}

function jaccardSimilarity(left, right) {
  const a = tokenSet(left);
  const b = tokenSet(right);
  let inter = 0;
  for (const t of a) if (b.has(t)) inter += 1;
  const union = a.size + b.size - inter;
  return union ? inter / union : 0;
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
  const badUtf8Re = /\uFFFD|Ã[¤¶¼„–œŸ]|â€[™“”–—]|[A-Za-z]\?[A-Za-z]|\s\?\s/;
  function walk(value, keyPath) {
    if (typeof value === 'string') {
      if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('./test_prep/')) return;
      if (badUtf8Re.test(value)) {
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

  if (pack.id !== 'ap-japanese-language-foundation-pilot') addFinding('asset-identity', 'hard', `Unexpected pack id: ${pack.id}`);
  if (library.libraryId !== 'ap-japanese-language-foundation-pilot-learning-library') addFinding('asset-identity', 'hard', `Unexpected libraryId: ${library.libraryId}`);
  if (library.packId !== pack.id) addFinding('asset-identity', 'hard', 'library.packId mismatch');
  if (pack.learningLibraryUrl !== './test_prep/ap_japanese_language_foundation_pilot_learning_library.json') addFinding('asset-identity', 'hard', 'Unexpected learningLibraryUrl');
  if (pack.version !== '1.0.0-internal-preview' || library.version !== '1.0.0-internal-preview') addFinding('asset-identity', 'hard', 'Version mismatch');

  const items = Array.isArray(pack.items) ? pack.items : [];
  if (items.length !== 300) addFinding('blueprint-and-unit-coverage', 'hard', `Expected 300 items, found ${items.length}`);

  const banks = Array.isArray(pack.sections) ? pack.sections : [];
  if (banks.length !== 60) addFinding('blueprint-and-unit-coverage', 'hard', `Expected 60 five-item banks, found ${banks.length}`);

  const unitCounts = countBy(items, (it) => it.domainId);
  for (const unit of JAPANESE_UNITS) {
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
    if (cnt < 8) addFinding('blueprint-and-unit-coverage', 'hard', `Topic ${tid} has ${cnt} items (< 8 floor)`);
  }
  const practiceCounts = countBy(items, (it) => it.practiceId);
  for (const pid of expectedPractices) {
    if ((practiceCounts[pid] || 0) < 15) {
      addFinding('blueprint-and-unit-coverage', 'hard', `Skill ${pid} under-represented (${practiceCounts[pid] || 0})`);
    }
  }

  const answerCounts = [0, 0, 0, 0];
  const itemIds = new Set();
  const seenRationales = new Set();
  const seenWrongReasons = new Map();
  const chapterIds = new Set((library.chapters || []).map((ch) => ch.id));
  const sectionIds = new Set((library.chapters || []).flatMap((ch) => (ch.sections || []).map((s) => s.id)));
  const objectiveIds = new Set((pack.blueprint?.learningObjectiveCatalog || []).map((o) => o.id));
  const promptSet = [];
  let japaneseScriptItems = 0;

  for (const item of items) {
    const blob = item.prompt + ' ' + (item.choices || []).join(' ');
    if ((blob.match(/[\u3040-\u309f]/g) || []).length >= 3 && /[\u4e00-\u9fff\u30a0-\u30ff]/.test(blob)) japaneseScriptItems += 1;
    if (itemIds.has(item.id)) addFinding('one-best-answer', 'hard', `Duplicate item id ${item.id}`);
    itemIds.add(item.id);
    if (!Array.isArray(item.choices) || item.choices.length !== 4) {
      addFinding('one-best-answer', 'hard', `${item.id} does not have 4 choices`);
      continue;
    }
    const normChoices = new Set(item.choices.map((c) => normalizeText(c)));
    if (normChoices.size !== 4) addFinding('one-best-answer', 'hard', `${item.id} has duplicate choices`);
    if (!Number.isInteger(item.answerIndex) || item.answerIndex < 0 || item.answerIndex > 3) {
      addFinding('one-best-answer', 'hard', `${item.id} invalid answerIndex`);
    } else {
      answerCounts[item.answerIndex] += 1;
      const keyLen = item.choices[item.answerIndex].length;
      const maxDist = Math.max(...item.choices.filter((_, idx) => idx !== item.answerIndex).map((c) => c.length));
      if (maxDist >= 15 && keyLen >= maxDist * 1.25) {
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
  if (japaneseScriptItems < 280) {
    addFinding('text-hygiene', 'hard', `Expected authentic UTF-8 Japanese kana+kanji across >= 280 items, found ${japaneseScriptItems}`);
  }

  const seenPrompts = new Set();
  for (let i = 0; i < promptSet.length; i += 1) {
    const a = promptSet[i];
    if (seenPrompts.has(a.norm)) addFinding('prompt-originality', 'hard', `Exact duplicate prompt: ${a.id}`);
    seenPrompts.add(a.norm);
    for (let j = i + 1; j < promptSet.length; j += 1) {
      const sim = jaccardSimilarity(a.prompt, promptSet[j].prompt);
      if (sim >= 0.80) addFinding('prompt-originality', 'hard', `High intra-pack similarity (${sim.toFixed(2)}): ${a.id} vs ${promptSet[j].id}`);
    }
  }

  let chineseOverlapCount = 0;
  let crossPackOverlapCount = 0;
  for (const [label, cmpPath] of [
    ['AP Chinese', chinesePackPath],
    ['AP Spanish Lang', spanishPackPath],
    ['AP Spanish Lit', spanishLitPackPath],
    ['AP French', frenchPackPath],
    ['AP German', germanPackPath],
    ['AP Italian', italianPackPath],
  ]) {
    if (!fs.existsSync(cmpPath)) continue;
    const cmp = readAsset(cmpPath).json;
    const cmpPrompts = (cmp.items || []).map((it) => ({ id: it.id, prompt: it.prompt, norm: normalizeText(it.prompt) }));
    const cmpSet = new Set(cmpPrompts.map((p) => p.norm));
    for (const a of promptSet) {
      if (cmpSet.has(a.norm)) {
        crossPackOverlapCount += 1;
        if (label === 'AP Chinese') chineseOverlapCount += 1;
        addFinding('prompt-originality', 'hard', `Exact duplicate vs ${label}: ${a.id}`);
      } else {
        for (const c of cmpPrompts) {
          const sim = jaccardSimilarity(a.prompt, c.prompt);
          if (sim >= 0.80) {
            crossPackOverlapCount += 1;
            if (label === 'AP Chinese') chineseOverlapCount += 1;
            addFinding('prompt-originality', 'hard', `High similarity vs ${label} (${sim.toFixed(2)}): ${a.id} vs ${c.id}`);
          }
        }
      }
    }
  }

  const chapters = Array.isArray(library.chapters) ? library.chapters : [];
  const allSections = chapters.flatMap((c) => c.sections || []);
  const allChecks = chapters.flatMap((c) => c.knowledgeChecks || []);
  if (chapters.length !== 6) addFinding('library-inventory', 'hard', `Expected 6 chapters, found ${chapters.length}`);
  if (allSections.length !== 24) addFinding('library-inventory', 'hard', `Expected 24 sections, found ${allSections.length}`);
  if (allChecks.length !== 24) addFinding('library-inventory', 'hard', `Expected 24 knowledgeChecks, found ${allChecks.length}`);
  if ((library.flashcards || []).length !== 24) addFinding('library-inventory', 'hard', `Expected 24 flashcards, found ${(library.flashcards || []).length}`);
  if ((library.memoryAids || []).length !== 6) addFinding('library-inventory', 'hard', `Expected 6 memoryAids, found ${(library.memoryAids || []).length}`);
  if ((library.diagrams || []).length !== 6) addFinding('library-inventory', 'hard', `Expected 6 diagrams, found ${(library.diagrams || []).length}`);
  if ((library.diagramPlacements || []).length !== 6) addFinding('library-inventory', 'hard', `Expected 6 diagramPlacements, found ${(library.diagramPlacements || []).length}`);
  if ((library.quickReference || []).length !== 6) addFinding('library-inventory', 'hard', `Expected 6 quickReference, found ${(library.quickReference || []).length}`);
  if ((library.glossary || []).length !== 30) addFinding('library-inventory', 'hard', `Expected 30 glossary, found ${(library.glossary || []).length}`);
  if ((library.misconceptionRemediationPlaybooks || []).length !== 6) addFinding('library-inventory', 'hard', `Expected 6 playbooks, found ${(library.misconceptionRemediationPlaybooks || []).length}`);
  if ((library.constructedResponseWorkshops || []).length !== 4) addFinding('library-inventory', 'hard', `Expected 4 FRQ workshops, found ${(library.constructedResponseWorkshops || []).length}`);
  if ((library.topicDiagnosticRoutes || []).length !== 24) addFinding('library-inventory', 'hard', `Expected 24 topicDiagnosticRoutes, found ${(library.topicDiagnosticRoutes || []).length}`);
  if ((library.studySessionPlans || []).length !== 10) addFinding('library-inventory', 'hard', `Expected 10 studySessionPlans, found ${(library.studySessionPlans || []).length}`);
  if ((library.spacedReviewPlans || []).length !== 6) addFinding('library-inventory', 'hard', `Expected 6 spacedReviewPlans, found ${(library.spacedReviewPlans || []).length}`);
  if ((library.unitReviewRoutes || []).length !== 6) addFinding('library-inventory', 'hard', `Expected 6 unitReviewRoutes, found ${(library.unitReviewRoutes || []).length}`);
  if ((library.reviewLadders || []).length !== 3) addFinding('library-inventory', 'hard', `Expected 3 reviewLadders, found ${(library.reviewLadders || []).length}`);
  if ((library.practiceForms || []).length !== 3) addFinding('library-inventory', 'hard', `Expected 3 practiceForms, found ${(library.practiceForms || []).length}`);

  for (const sec of allSections) {
    if (!nativeBlocksAreValid(sec.contentBlocks)) {
      addFinding('library-content-structure', 'hard', `Section ${sec.id} failed native contentBlocks invariant`);
    }
  }

  const kcPromptCanonSet = new Set();
  let kcTiedOrLonger = 0;
  for (const kc of allChecks) {
    if (!Array.isArray(kc.choices) || kc.choices.length !== 4) {
      addFinding('one-best-answer', 'hard', `KC ${kc.id} does not have 4 choices`);
      continue;
    }
    const cPrompt = canonical(kc.prompt);
    if (!cPrompt || kcPromptCanonSet.has(cPrompt)) addFinding('one-best-answer', 'hard', `KC ${kc.id} duplicate/empty canonical prompt`);
    kcPromptCanonSet.add(cPrompt);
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

  const fcFrontCanon = new Set();
  const fcBackCanon = new Set();
  for (const fc of library.flashcards || []) {
    if (String(fc.back || '').trim().length < 80) {
      addFinding('substantive-feedback', 'hard', `Flashcard ${fc.id} back < 80 chars`);
    }
    const fk = canonical(fc.front);
    const bk = canonical(fc.back);
    if (!fk || fcFrontCanon.has(fk)) addFinding('substantive-feedback', 'hard', `Flashcard ${fc.id} duplicate/empty canonical front`);
    if (!bk || fcBackCanon.has(bk)) addFinding('substantive-feedback', 'hard', `Flashcard ${fc.id} duplicate/empty canonical back`);
    fcFrontCanon.add(fk);
    fcBackCanon.add(bk);
  }

  const workshops = library.constructedResponseWorkshops || [];
  for (const field of ['planningFrame', 'successCriteria', 'sampleOutline', 'commonPitfalls', 'taskParts']) {
    const seen = new Set(workshops.map((w) => JSON.stringify(w[field] || null)));
    if (seen.size !== workshops.length) addFinding('library-content-structure', 'hard', `Workshops share duplicate ${field}`);
  }
  for (const w of workshops) {
    if (w.unscored !== true) addFinding('psychometric-boundary', 'hard', `Workshop ${w.id} must be unscored`);
  }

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
  const sourceUrls = new Set((pack.sourceCatalog || []).map((s) => s.url));
  for (const u of [CED_URL, COURSE_URL, EXAM_URL]) {
    if (!sourceUrls.has(u)) addFinding('source-and-provenance', 'hard', `Missing required College Board URL: ${u}`);
  }

  const packHygiene = scanTextHygiene(pack, 'pack');
  const libHygiene = scanTextHygiene(library, 'library');
  const mojibakeCount = packHygiene.mojibakeHits.length + libHygiene.mojibakeHits.length;
  const brokenPunctCount = packHygiene.brokenPunctHits.length + libHygiene.brokenPunctHits.length;
  const doubledWordCount = packHygiene.doubledWordHits.length + libHygiene.doubledWordHits.length;
  if (mojibakeCount > 0) addFinding('text-hygiene', 'hard', `Found ${mojibakeCount} mojibake defects`);
  if (brokenPunctCount > 0) addFinding('text-hygiene', 'hard', `Found ${brokenPunctCount} broken punctuation defects`);
  if (doubledWordCount > 0) addFinding('text-hygiene', 'hard', `Found ${doubledWordCount} doubled-word defects`);

  let frameworkChecks = [];
  try {
    frameworkChecks = verifyJapaneseFramework();
  } catch (err) {
    addFinding('framework-verification', 'hard', err.message);
  }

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
      japaneseScriptItems,
      chapterCount: chapters.length,
      sectionCount: allSections.length,
      knowledgeCheckCount: allChecks.length,
      kcTiedOrLongerPercent: Number(kcTiedRate.toFixed(1)),
      flashcardCount: (library.flashcards || []).length,
      workshopCount: workshops.length,
      frameworkCheckCount: frameworkChecks.length,
      chineseOverlapCount,
      crossPackOverlapCount,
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
      pack: { path: 'test_prep/ap_japanese_language_foundation_pilot.json', sha256: packAsset.sha256, bytes: packAsset.bytes.length },
      library: { path: 'test_prep/ap_japanese_language_foundation_pilot_learning_library.json', sha256: libraryAsset.sha256, bytes: libraryAsset.bytes.length },
    },
  };

  writeGeneratedFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);

  if (hardFindings.length > 0) {
    console.error(`AP Japanese Language QA FAILED (${hardFindings.length} hard findings):`);
    for (const f of hardFindings) console.error(`  - [${f.signal}] ${f.detail}`);
    process.exit(1);
  }

  console.log(
    `AP Japanese Language QA PASSED: ${items.length} items (${japaneseScriptItems} UTF-8 Japanese texts), ${Object.keys(topicCounts).length}/${OFFICIAL_TOPIC_IDS.length} CED topics (min ${minTopicCount}/topic), `
      + `${chapters.length} chapters (${allSections.length} sections), ${workshops.length} FRQ workshops, `
      + `KC tied ${kcTiedRate.toFixed(1)}%, ${chineseOverlapCount} AP Chinese overlaps, 0 structural findings.`
  );
  console.log(`Deployment parity: ${deployParity.map((d) => `${d.asset}:${d.status}`).join(', ')}`);
}

main();
