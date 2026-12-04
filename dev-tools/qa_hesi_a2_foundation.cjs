#!/usr/bin/env node
'use strict';

// Structural, blueprint, quality-gate, cross-pack zero-overlap (vs ATI TEAS 7, NCLEX-RN,
// NCLEX-PN, NHA CCMA, MCAT, AP Bio, AP Chem, plus NHA CPT & AAPC CPC when present),
// text-hygiene, ap_blueprint_coverage_core, and programmatic >= 120 routine validator
// for HESI A2 Nursing Entrance Exam (hesi-a2-foundation-pilot).

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const { buildApBlueprintCoverage } = require('./ap_blueprint_coverage_core.cjs');
const { warningCodes, canonical } = require('./non_eppp_warning_checks.cjs');
const {
  ALLOWED_HOSTS,
  HESI_A2_UNITS,
  HESI_A2_PRACTICES,
  OFFICIAL_TOPIC_IDS,
} = require('./hesi_a2_blueprint.cjs');
const { verifyAllHesiA2Routines } = require('./build_hesi_a2_foundation.cjs');

const root = path.resolve(__dirname, '..');
const preMirrorMode = process.argv.includes('--pre-mirror');
const packPath = path.join(root, 'test_prep', 'hesi_a2_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'hesi_a2_foundation_pilot_learning_library.json');
const deployPackPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'hesi_a2_foundation_pilot.json');
const deployLibraryPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'hesi_a2_foundation_pilot_learning_library.json');
const reportPath = path.join(root, 'test_prep', 'hesi_a2_foundation_pilot_qa.json');

const siblingPacks = [
  ['ATI TEAS 7', path.join(root, 'test_prep', 'teas_7_foundation_pilot.json')],
  ['NCLEX-RN', path.join(root, 'test_prep', 'nclex_rn_foundation_pilot.json')],
  ['NCLEX-PN', path.join(root, 'test_prep', 'nclex_pn_foundation_pilot.json')],
  ['NHA CCMA', path.join(root, 'test_prep', 'nha_ccma_foundation_pilot.json')],
  ['MCAT', path.join(root, 'test_prep', 'mcat_foundation_pilot.json')],
  ['AP Biology', path.join(root, 'test_prep', 'ap_biology_foundation_pilot.json')],
  ['AP Chemistry', path.join(root, 'test_prep', 'ap_chemistry_foundation_pilot.json')],
  ['NHA CPT', path.join(root, 'test_prep', 'nha_cpt_foundation_pilot.json')],
  ['AAPC CPC', path.join(root, 'test_prep', 'aapc_cpc_foundation_pilot.json')],
];

const expectedUnits = HESI_A2_UNITS.map((u) => u.id);
const expectedUnitCounts = Object.fromEntries(HESI_A2_UNITS.map((u) => [u.id, u.targetItems]));
const expectedPractices = HESI_A2_PRACTICES.map((p) => p.id);

const signalDefinitions = [
  ['asset-identity', 'Pack/library identity, workforce-vocational category, batchSize=5, version, and companion cross-links are consistent.'],
  ['blueprint-and-unit-coverage', 'All 5 official HESI A2 domains (60 each; 300 items), 60 banks, 20 topics, and 5 practices are covered.'],
  ['one-best-answer', 'Every item and KC has 4 distinct choices, valid key, exact [75,75,75,75] item & [5,5,5,5] KC A-D balance, 0% KC tied rate, 0 warningCodes, and < 1.25x choice-length parity.'],
  ['substantive-feedback', 'Every item has unique rationale >= 110 chars and 4 distinct option-specific explanations >= 10 words; every KC rationale >= 85 chars; every flashcard back >= 80 chars.'],
  ['learning-alignment', 'Every item resolves to an internal objective, topic, chapter, section route, and practice.'],
  ['library-inventory', 'All native study layers (5 ch, 20 sec, 20 KCs, 20 cards, 5 aids, 5 diagrams, 5 quickRef, 30 glossary, 6 playbooks, 4 workshops, 20 routes, 10 sessions, 5 spaced, 5 unit routes, 3 ladders, 3 forms) match exact counts.'],
  ['library-content-structure', 'Native chapters, sections, diagrams, and 4 unscored HESI A2 workshops meet structural, accessibility, and uniqueness invariants.'],
  ['source-and-provenance', 'Reputable public HTTPS references and native-original provenance markers are complete.'],
  ['rights-boundary', 'Non-affiliated Elsevier / Evolve disclaimer, zero official exam items, and release gates remain closed pending review.'],
  ['accessibility-boundary', 'Text-first, linear-reading-order, handsFreeContentCompatible=true, and essentialVisual=false gates are declared.'],
  ['expert-review-boundary', 'Independent subject-expert review remains pending and release-blocking.'],
  ['psychometric-boundary', 'Pilot remains uncalibrated, unreleased, non-predictive, and unofficial.'],
  ['text-hygiene', 'Zero ? mojibake, zero replacement characters, zero broken punctuation, and zero doubled/glued-word defects.'],
  ['quantitative-verification', 'Programmatic Node verification of >= 120 HESI A2 math, conversion, chemistry & physiology routines passes 100%.'],
  ['prompt-originality', 'Zero exact or high-similarity duplicate prompts (Jaccard >= 0.80) within HESI A2 AND zero overlaps with Nursing/Allied-Health/Science sibling packs.'],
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

function jaccardSets(a, b) {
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
      if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('./test_prep/') || keyPath.endsWith('.svgMarkup')) return;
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
    return {
      asset: label,
      status: preMirrorMode ? 'deferred-pre-mirror' : 'missing',
      blocking: !preMirrorMode,
      sourceSha256: source.sha256,
      deploySha256: null,
    };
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
  const signalStats = Object.fromEntries(
    signalDefinitions.map(([id, description]) => [id, { id, description, passedChecks: 0, failedChecks: 0 }])
  );

  function requireCondition(cond, signal, detail) {
    const s = signalStats[signal];
    if (cond) {
      if (s) s.passedChecks += 1;
      return true;
    }
    if (s) s.failedChecks += 1;
    findings.push({ signal, severity: 'hard', detail });
    return false;
  }

  // 1. Asset identity & Rights & Accessibility
  requireCondition(
    pack.id === 'hesi-a2-foundation-pilot' &&
      library.libraryId === 'hesi-a2-foundation-pilot-learning-library' &&
      library.packId === pack.id &&
      Array.isArray(pack.portfolioCategories) &&
      pack.portfolioCategories.includes('workforce-vocational') &&
      pack.learningLibraryUrl === './test_prep/hesi_a2_foundation_pilot_learning_library.json' &&
      pack.nativeQaUrl === './test_prep/hesi_a2_foundation_pilot_qa.json' &&
      pack.status === 'preview' &&
      pack.released === false &&
      pack.releaseEligible === false &&
      pack.batchSize === 5,
    'asset-identity',
    'HESI A2 pack/library identity, workforce-vocational category, batchSize=5, or internal preview flags invalid.'
  );

  requireCondition(
    /not affiliated with or endorsed by Elsevier\s*\/\s*Evolve/i.test(String(pack.disclaimer || '')) &&
      pack.rightsPolicy?.secureOfficialContentUsed === false &&
      pack.rightsPolicy?.copiedOrRephrasedOfficialQuestions === false,
    'rights-boundary',
    'Non-affiliated Elsevier / Evolve disclaimer or rights flags missing.'
  );

  requireCondition(
    pack.accessibilityGate?.handsFreeContentCompatible === true &&
      pack.accessibilityGate?.essentialVisualItems === 0 &&
      library.accessibility?.essentialVisualItems === 0 &&
      library.accessibility?.diagramsRequiredForComprehension === false,
    'accessibility-boundary',
    'Accessibility text-first / hands-free flags incomplete.'
  );

  requireCondition(
    pack.expertReviewGate?.status === 'pending' && pack.expertReviewGate?.releaseBlocked === true,
    'expert-review-boundary',
    'Expert review gate must stay pending and release-blocking.'
  );

  requireCondition(
    pack.calibrated === false && pack.officialItem === false && library.officialItem === false,
    'psychometric-boundary',
    'Psychometric boundary must stay uncalibrated and unofficial.'
  );

  // 2. Blueprint & 5 domains (60 each = 300)
  const items = Array.isArray(pack.items) ? pack.items : [];
  const domainIds = (pack.domains || []).map((d) => d.id);
  const unitCounts = countBy(items, (it) => it.domainId);
  const topicCounts = countBy(items, (it) => (it.topicIds || [])[0] || '');
  const practiceCounts = countBy(items, (it) => it.practiceId || '');

  requireCondition(
    JSON.stringify(domainIds) === JSON.stringify(expectedUnits) &&
      items.length === 300 &&
      Array.isArray(pack.sections) &&
      pack.sections.length === 60 &&
      pack.sections.every((s) => (s.itemIds || []).length === 5),
    'blueprint-and-unit-coverage',
    `Expected 5 domains, 300 items, and 60 five-item banks (found ${items.length} items, ${(pack.sections || []).length} banks).`
  );
  for (const [uid, exp] of Object.entries(expectedUnitCounts)) {
    requireCondition((unitCounts[uid] || 0) === exp, 'blueprint-and-unit-coverage', `Domain ${uid} expected ${exp} items, got ${unitCounts[uid] || 0}.`);
  }
  for (const tid of OFFICIAL_TOPIC_IDS) {
    requireCondition((topicCounts[tid] || 0) === 15, 'blueprint-and-unit-coverage', `Topic ${tid} expected 15 items, got ${topicCounts[tid] || 0}.`);
  }
  for (const pid of expectedPractices) {
    requireCondition((practiceCounts[pid] || 0) === 60, 'blueprint-and-unit-coverage', `Practice ${pid} expected 60 items, got ${practiceCounts[pid] || 0}.`);
  }

  // 3. Quantitative verification (>= 120 routines)
  const routineResults = verifyAllHesiA2Routines();
  const failedRoutines = routineResults.filter((r) => !r.ok);
  requireCondition(
    routineResults.length >= 120 && failedRoutines.length === 0,
    'quantitative-verification',
    `Expected >= 120 passing HESI A2 routines, got ${routineResults.length} total and ${failedRoutines.length} failed.`
  );

  // 4. Items: one-best-answer, [75,75,75,75], parity, rationales, alignment, provenance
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

  const objIds = new Set((pack.blueprint?.learningObjectiveCatalog || []).map((o) => o.id));
  const chapters = Array.isArray(library.chapters) ? library.chapters : [];
  const chapterIds = new Set(chapters.map((c) => c.id));
  const sectionIds = new Set(chapters.flatMap((c) => (c.sections || []).map((s) => s.id)));
  const itemPromptEntries = [];

  for (const it of items) {
    const choices = Array.isArray(it.choices) ? it.choices : [];
    const ans = Number(it.answerIndex);
    requireCondition(
      choices.length === 4 && new Set(choices.map(normalizeText)).size === 4 && Number.isInteger(ans) && ans >= 0 && ans <= 3,
      'one-best-answer',
      `${it.id} invalid choices or answerIndex.`
    );
    if (Number.isInteger(ans) && ans >= 0 && ans <= 3) {
      ansDist[ans] += 1;
      const kl = String(choices[ans] || '').length;
      const md = Math.max(...choices.filter((_, i) => i !== ans).map((c) => String(c || '').length));
      requireCondition(
        kl <= Math.round(md * 1.25) + 5 && !(md >= 15 && kl >= md * 1.25),
        'one-best-answer',
        `${it.id} choice-length parity cue (key=${kl} vs maxDist=${md}).`
      );
    }
    const rat = String(it.rationale || '').trim();
    const crs = Array.isArray(it.choiceRationales) ? it.choiceRationales : [];
    requireCondition(
      rat.length >= 110 &&
        (ratCounts.get(canonical(rat)) || 0) === 1 &&
        crs.length === 4 &&
        new Set(crs.map(normalizeText)).size === 4 &&
        crs.every((r) => wordCount(r) >= 10 && (crCounts.get(canonical(r)) || 0) <= 2),
      'substantive-feedback',
      `${it.id} failed rationale (${rat.length}c) or choiceRationales depth/uniqueness.`
    );
    requireCondition(
      objIds.has(it.learningObjectiveId) && sectionIds.has(it.learningSectionId) && (it.chapterIds || []).every((c) => chapterIds.has(c)),
      'learning-alignment',
      `${it.id} unresolved objective/section/chapter alignment.`
    );
    requireCondition(
      Array.isArray(it.references) &&
        it.references.length >= 3 &&
        it.references.every((u) => validHttpsUrl(u) && ALLOWED_HOSTS.has(new URL(u).hostname)) &&
        it.provenance === 'native-original' &&
        it.officialItem === false &&
        it.accessibility?.handsFreeContentCompatible === true &&
        it.accessibility?.essentialVisual === false,
      'source-and-provenance',
      `${it.id} invalid references, provenance, or item accessibility.`
    );
    itemPromptEntries.push({ id: it.id, norm: normalizeText(it.prompt), tok: tokenSet(it.prompt) });
  }
  requireCondition(JSON.stringify(ansDist) === JSON.stringify([75, 75, 75, 75]), 'one-best-answer', `Expected [75,75,75,75] A-D balance, got ${JSON.stringify(ansDist)}.`);

  // 5. Inline KCs & Flashcards & Library Inventory
  const allSecs = chapters.flatMap((c) => c.sections || []);
  const allChecks = chapters.flatMap((c) => c.knowledgeChecks || []);
  const flashcards = library.flashcards || [];
  const workshops = library.constructedResponseWorkshops || [];
  const diagrams = library.diagrams || [];
  const diagramPlacements = library.diagramPlacements || [];

  requireCondition(
    chapters.length === 5 &&
      allSecs.length === 20 &&
      allChecks.length === 20 &&
      flashcards.length === 20 &&
      (library.memoryAids || []).length === 5 &&
      diagrams.length === 5 &&
      diagramPlacements.length === 5 &&
      (library.quickReference || []).length === 5 &&
      (library.glossary || []).length === 30 &&
      (library.misconceptionRemediationPlaybooks || []).length === 6 &&
      workshops.length === 4 &&
      (library.topicDiagnosticRoutes || []).length === 20 &&
      (library.studySessionPlans || []).length === 10 &&
      (library.spacedReviewPlans || []).length === 5 &&
      (library.unitReviewRoutes || []).length === 5 &&
      (library.reviewLadders || []).length === 3 &&
      (library.practiceForms || []).length === 3,
    'library-inventory',
    'HESI A2 learning library inventory counts do not match specification.'
  );

  const kcAnsDist = [0, 0, 0, 0];
  let kcTied = 0;
  const kcPrompts = new Set();
  const kcRats = new Set();
  for (const ck of allChecks) {
    kcAnsDist[ck.answerIndex] += 1;
    const codes = warningCodes(ck);
    requireCondition(codes.length === 0, 'library-content-structure', `Inline KC ${ck.id} warningCodes: ${codes.join(', ')}`);
    const kl = String(ck.choices[ck.answerIndex] || '').length;
    const md = Math.max(...ck.choices.filter((_, i) => i !== ck.answerIndex).map((c) => String(c || '').length));
    if (kl >= md) kcTied += 1;
    requireCondition(kl < md, 'one-best-answer', `Inline KC ${ck.id} key (${kl}c) must be strictly shorter than longest distractor (${md}c).`);
    const rat = String(ck.rationale || '').trim();
    requireCondition(rat.length >= 90, 'substantive-feedback', `Inline KC ${ck.id} rationale < 90 chars.`);
    requireCondition(!kcPrompts.has(canonical(ck.prompt)) && !kcRats.has(canonical(rat)), 'library-content-structure', `Duplicate KC prompt/rationale at ${ck.id}.`);
    kcPrompts.add(canonical(ck.prompt));
    kcRats.add(canonical(rat));
  }
  requireCondition(JSON.stringify(kcAnsDist) === JSON.stringify([5, 5, 5, 5]), 'one-best-answer', `Expected KC [5,5,5,5] balance, got ${JSON.stringify(kcAnsDist)}.`);
  requireCondition(kcTied === 0, 'one-best-answer', `Expected 0/20 KC tied-or-longer keys, got ${kcTied}/20.`);

  requireCondition(
    new Set(flashcards.map((f) => canonical(f.front))).size === 20 &&
      new Set(flashcards.map((f) => canonical(f.back))).size === 20 &&
      flashcards.every((f) => String(f.back || '').trim().length >= 80 && f.reviewStatus === 'source-reviewed-editorial-pass'),
    'substantive-feedback',
    'All 20 flashcards must have unique fronts, unique backs >= 80 chars, and source-reviewed-editorial-pass status.'
  );

  requireCondition(
    allSecs.every((s) => nativeBlocksAreValid(s.contentBlocks)) &&
      diagrams.every((d) => d.originalDiagram === true && d.essentialVisual === false && String(d.svgMarkup || '').startsWith('<svg') && Array.isArray(d.textEquivalent) && d.textEquivalent.length >= 3) &&
      new Set(workshops.map((w) => JSON.stringify(w.planningFrame))).size === 4 &&
      new Set(workshops.map((w) => JSON.stringify(w.successCriteria))).size === 4 &&
      new Set(workshops.map((w) => JSON.stringify(w.sampleOutline))).size === 4,
    'library-content-structure',
    'Sections, diagrams, or workshops failed structural/uniqueness checks.'
  );

  // 6. Internal & Cross-Pack Originality (Jaccard >= 0.80)
  const internalDupes = [];
  for (let i = 0; i < itemPromptEntries.length; i += 1) {
    for (let j = i + 1; j < itemPromptEntries.length; j += 1) {
      if (itemPromptEntries[i].norm === itemPromptEntries[j].norm || jaccardSets(itemPromptEntries[i].tok, itemPromptEntries[j].tok) >= 0.80) {
        internalDupes.push([itemPromptEntries[i].id, itemPromptEntries[j].id]);
      }
    }
  }
  const crossOverlaps = [];
  const scannedSiblings = [];
  for (const [label, sPath] of siblingPacks) {
    if (!fs.existsSync(sPath)) continue;
    const other = JSON.parse(fs.readFileSync(sPath, 'utf8'));
    const oItems = Array.isArray(other.items) ? other.items : [];
    scannedSiblings.push(`${label}(${oItems.length})`);
    for (const o of oItems) {
      const oNorm = normalizeText(o.prompt || o.stem || '');
      const oTok = tokenSet(o.prompt || o.stem || '');
      for (const cur of itemPromptEntries) {
        if (cur.norm === oNorm || jaccardSets(cur.tok, oTok) >= 0.80) {
          crossOverlaps.push({ id: cur.id, sibling: label, siblingId: o.id });
        }
      }
    }
  }
  requireCondition(internalDupes.length === 0, 'prompt-originality', `Detected ${internalDupes.length} internal near-duplicate pairs: ${JSON.stringify(internalDupes.slice(0, 5))}`);
  requireCondition(crossOverlaps.length === 0, 'prompt-originality', `Detected ${crossOverlaps.length} cross-pack overlaps: ${JSON.stringify(crossOverlaps.slice(0, 5))}`);

  // 7. Text hygiene
  const packH = scanTextHygiene(pack, 'pack');
  const libH = scanTextHygiene(library, 'library');
  const moj = [...packH.mojibakeHits, ...libH.mojibakeHits];
  const punct = [...packH.brokenPunctHits, ...libH.brokenPunctHits];
  const dbl = [...packH.doubledWordHits, ...libH.doubledWordHits];
  requireCondition(moj.length === 0 && punct.length === 0 && dbl.length === 0, 'text-hygiene', `Text hygiene hits: moj=${moj.length}, punct=${JSON.stringify(punct.slice(0, 3))}, dbl=${JSON.stringify(dbl.slice(0, 3))}`);

  // 8. Blueprint core integrity
  const blueprintCoverage = buildApBlueprintCoverage({ pack, library });
  requireCondition(
    blueprintCoverage.gaps.length === 0 &&
      blueprintCoverage.emptyLibraryLayers.length === 0 &&
      blueprintCoverage.crossReferences.unresolvedCount === 0 &&
      blueprintCoverage.testWiseness.advisories.length === 0 &&
      blueprintCoverage.topics.coveragePercent === 100 &&
      blueprintCoverage.topics.minItemsPerDeclaredTopic >= 15,
    'blueprint-core-integrity',
    `Blueprint core failed: gaps=${JSON.stringify(blueprintCoverage.gaps)}, empty=${JSON.stringify(blueprintCoverage.emptyLibraryLayers)}, unresolved=${blueprintCoverage.crossReferences.unresolvedCount}, adv=${JSON.stringify(blueprintCoverage.testWiseness.advisories)}`
  );

  // 9. Deployment parity
  const deploymentParity = [
    checkDeployParity('pack', packAsset, deployPackPath),
    checkDeployParity('learning-library', libraryAsset, deployLibraryPath),
  ];
  for (const dp of deploymentParity) {
    requireCondition(!dp.blocking, 'deployment-parity', `Deployment parity failed on ${dp.asset}: ${dp.status}`);
  }

  const status = findings.length === 0 ? 'pass' : 'fail';
  const report = {
    schemaVersion: 1,
    packId: pack.id,
    libraryId: library.libraryId,
    version: pack.version,
    status,
    generatedAt: '2026-12-03',
    preMirrorMode,
    metrics: {
      itemCount: items.length,
      unitCounts,
      topicCount: OFFICIAL_TOPIC_IDS.length,
      minItemsPerTopic: Math.min(...OFFICIAL_TOPIC_IDS.map((t) => topicCounts[t] || 0)),
      answerDistribution: ansDist,
      verifiedHesiRoutines: routineResults.length,
      verifiedRoutinesPassed: routineResults.filter((r) => r.ok).length,
      chapterCount: chapters.length,
      sectionCount: allSecs.length,
      knowledgeCheckCount: allChecks.length,
      knowledgeCheckAnswerDistribution: kcAnsDist,
      knowledgeCheckTiedOrLongerCount: kcTied,
      flashcardCount: flashcards.length,
      workshopCount: workshops.length,
      internalNearDuplicates: internalDupes.length,
      crossPackOverlaps: crossOverlaps.length,
      scannedSiblings,
    },
    blueprintCoverage,
    signals: Object.values(signalStats),
    deploymentParity,
    structuralFindings: findings,
  };

  writeGeneratedFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log(
    `HESI A2 foundation QA ${status}: ${items.length} items, 5 domains, 20/20 topics (15/topic), ${routineResults.length} verified routines, ${kcTied}/20 KC tied, ${crossOverlaps.length} cross-pack overlaps (${scannedSiblings.join(', ')}), ${findings.length} structural findings.`
  );
  if (findings.length > 0) {
    console.error('Hard findings:', JSON.stringify(findings.slice(0, 25), null, 2));
    process.exit(1);
  }
}

main();
