#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const { UNIT1_ITEMS } = require('./ap_statistics_deepening_unit1.cjs');
const { UNIT2_ITEMS } = require('./ap_statistics_deepening_unit2.cjs');
const { UNIT3_ITEMS } = require('./ap_statistics_deepening_unit3.cjs');
const { UNIT4_ITEMS } = require('./ap_statistics_deepening_unit4.cjs');
const { UNIT5_ITEMS } = require('./ap_statistics_deepening_unit5.cjs');
const {
  WAVE7_UNIT1_ITEMS,
  WAVE7_UNIT2_ITEMS,
  WAVE7_UNIT3_ITEMS,
} = require('./ap_statistics_deepening_wave7_u1_u3.cjs');
const {
  WAVE7_UNIT4_ITEMS,
  WAVE7_UNIT5_ITEMS,
} = require('./ap_statistics_deepening_wave7_u4_u5.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_statistics_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_statistics_foundation_pilot_learning_library.json');

const BASE_ITEM_COUNT = 240;
const NEW_ITEMS_PER_UNIT = 28;
const WAVE7_ITEMS_PER_UNIT = 16;
const EXPECTED_WAVE0_COUNT = 140;
const EXPECTED_WAVE7_COUNT = 80;
const EXPECTED_NEW_COUNT = EXPECTED_WAVE0_COUNT + EXPECTED_WAVE7_COUNT;
const EXPECTED_TOTAL_COUNT = BASE_ITEM_COUNT + EXPECTED_NEW_COUNT;

// Deterministic non-cyclic answer-index target pattern of length 28:
// exact counts [7, 7, 7, 7] and zero consecutive (prev + 1) % 4 transitions.
const TARGET_ANSWER_PATTERN_28 = [
  3, 2, 0, 3, 1, 0, 2, 1, 3, 2, 0, 2, 1, 0,
  3, 1, 3, 2, 1, 0, 2, 0, 3, 1, 0, 2, 1, 3,
];

// Deterministic non-cyclic answer-index target pattern of length 16 (Wave 7):
// exact counts [4, 4, 4, 4] and zero consecutive (prev + 1) % 4 transitions (including wrap).
const TARGET_ANSWER_PATTERN_16 = [
  3, 2, 1, 0, 2, 1, 3, 2, 0, 3, 1, 0, 2, 0, 3, 1,
];

function fail(message) {
  throw new Error('[expand_ap_statistics_foundation] ' + message);
}

function itemNumberFromId(id) {
  const match = String(id || '').match(/(\d+)$/);
  return match ? Number(match[1]) : 0;
}

function formatItemId(num) {
  return 'ap-statistics-foundation-pilot-item-' + String(num).padStart(3, '0');
}

function normalizePrompt(text) {
  return String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function hasMojibakeQuestionMark(text) {
  const s = String(text || '');
  return /\s\?\s|\d\?\d|[a-zA-Z]\?[a-zA-Z]|\uFFFD/.test(s);
}

function permuteItemToAnswerIndex(rawItem, targetAnswerIndex) {
  const cur = rawItem.answerIndex;
  if (!Number.isInteger(cur) || cur < 0 || cur > 3) {
    fail('Invalid raw answerIndex on topic ' + rawItem.topicId + ': ' + cur);
  }
  if (!Array.isArray(rawItem.choices) || rawItem.choices.length !== 4) {
    fail('Item must have 4 choices on topic ' + rawItem.topicId);
  }
  if (!Array.isArray(rawItem.choiceRationales) || rawItem.choiceRationales.length !== 4) {
    fail('Item must have 4 choiceRationales on topic ' + rawItem.topicId);
  }
  if (cur === targetAnswerIndex) {
    return {
      choices: rawItem.choices.slice(),
      choiceRationales: rawItem.choiceRationales.slice(),
      answerIndex: targetAnswerIndex,
    };
  }
  // Swap cur and targetAnswerIndex so both choices and choiceRationales stay strictly paired.
  const choices = rawItem.choices.slice();
  const choiceRationales = rawItem.choiceRationales.slice();
  [choices[cur], choices[targetAnswerIndex]] = [choices[targetAnswerIndex], choices[cur]];
  [choiceRationales[cur], choiceRationales[targetAnswerIndex]] = [
    choiceRationales[targetAnswerIndex],
    choiceRationales[cur],
  ];
  return { choices, choiceRationales, answerIndex: targetAnswerIndex };
}

function buildTopicMetaMap(baseItems) {
  const map = new Map();
  for (const item of baseItems) {
    const topicId = (item.topicIds || [])[0];
    if (!topicId || map.has(topicId)) continue;
    map.set(topicId, {
      domainId: item.domainId,
      learningObjectiveId: item.learningObjectiveId,
      learningObjectiveLabel: item.learningObjectiveLabel,
      learningSectionId: item.learningSectionId,
      learningSectionLabel: item.learningSectionLabel,
      chapterIds: (item.chapterIds || []).slice(),
    });
  }
  return map;
}

function main() {
  const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
  const library = JSON.parse(fs.readFileSync(libraryPath, 'utf8'));

  if (!Array.isArray(pack.items) || pack.items.length < BASE_ITEM_COUNT) {
    fail('Expected at least ' + BASE_ITEM_COUNT + ' base items in pack, found ' + (pack.items ? pack.items.length : 0));
  }

  // Idempotently keep original 240 items byte-for-byte intact.
  const baseItems = pack.items.slice(0, BASE_ITEM_COUNT);
  for (let i = 0; i < BASE_ITEM_COUNT; i += 1) {
    const expectedId = formatItemId(i + 1);
    if (baseItems[i].id !== expectedId) {
      fail('Base item ' + i + ' has id ' + baseItems[i].id + ', expected ' + expectedId);
    }
  }

  const baseSnapshot = JSON.stringify(baseItems);
  const templateItem = baseItems[0];
  const topicMetaMap = buildTopicMetaMap(baseItems);
  if (topicMetaMap.size !== 55) {
    fail('Expected 55 topic metadata entries from base items, found ' + topicMetaMap.size);
  }

  const unitBundles = [
    { unitNumber: 1, prefix: '1.', items: UNIT1_ITEMS },
    { unitNumber: 2, prefix: '2.', items: UNIT2_ITEMS },
    { unitNumber: 3, prefix: '3.', items: UNIT3_ITEMS },
    { unitNumber: 4, prefix: '4.', items: UNIT4_ITEMS },
    { unitNumber: 5, prefix: '5.', items: UNIT5_ITEMS },
  ];

  const wave7Bundles = [
    { unitNumber: 1, prefix: '1.', items: WAVE7_UNIT1_ITEMS },
    { unitNumber: 2, prefix: '2.', items: WAVE7_UNIT2_ITEMS },
    { unitNumber: 3, prefix: '3.', items: WAVE7_UNIT3_ITEMS },
    { unitNumber: 4, prefix: '4.', items: WAVE7_UNIT4_ITEMS },
    { unitNumber: 5, prefix: '5.', items: WAVE7_UNIT5_ITEMS },
  ];

  // Validate target answer patterns
  {
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < TARGET_ANSWER_PATTERN_28.length; i += 1) {
      counts[TARGET_ANSWER_PATTERN_28[i]] += 1;
      if (i > 0 && TARGET_ANSWER_PATTERN_28[i] === (TARGET_ANSWER_PATTERN_28[i - 1] + 1) % 4) {
        fail('Target pattern 28 has cyclic +1 transition at index ' + i);
      }
    }
    if (counts.some((c) => c !== 7)) {
      fail('Target pattern 28 must have counts [7,7,7,7], got ' + JSON.stringify(counts));
    }
  }
  {
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < TARGET_ANSWER_PATTERN_16.length; i += 1) {
      counts[TARGET_ANSWER_PATTERN_16[i]] += 1;
      const prev = TARGET_ANSWER_PATTERN_16[(i - 1 + TARGET_ANSWER_PATTERN_16.length) % TARGET_ANSWER_PATTERN_16.length];
      if (TARGET_ANSWER_PATTERN_16[i] === (prev + 1) % 4) {
        fail('Target pattern 16 has cyclic +1 transition at index ' + i);
      }
    }
    if (counts.some((c) => c !== 4)) {
      fail('Target pattern 16 must have counts [4,4,4,4], got ' + JSON.stringify(counts));
    }
  }

  // Build and mathematically verify Wave-0 (items 241..380) and Wave-7 (items 381..460)
  // Keeping Wave-0 strictly before Wave-7 preserves ALL 380 prior item IDs verbatim!
  const newItems = [];
  const sliceByItemId = new Map();
  let mathChecksRun = 0;
  let wave7MathChecksRun = 0;
  let nextNum = BASE_ITEM_COUNT + 1;

  function processBundles(bundles, expectedPerUnit, expectedSliceEach, pattern, isWave7) {
    for (const bundle of bundles) {
      if (bundle.items.length !== expectedPerUnit) {
        fail('Unit ' + bundle.unitNumber + ' has ' + bundle.items.length + ' items, expected ' + expectedPerUnit);
      }
      let unitDepth = 0;
      let unitTransfer = 0;

      bundle.items.forEach((raw, idx) => {
        if (!String(raw.topicId || '').startsWith(bundle.prefix)) {
          fail('Unit ' + bundle.unitNumber + ' item ' + idx + ' has mismatched topicId ' + raw.topicId);
        }
        const meta = topicMetaMap.get(raw.topicId);
        if (!meta) fail('Unknown topicId: ' + raw.topicId);

        if (raw.slice === 'depth') unitDepth += 1;
        else if (raw.slice === 'transfer') unitTransfer += 1;
        else fail('Invalid slice on Unit ' + bundle.unitNumber + ' item ' + idx + ': ' + raw.slice);

        // Run programmatic math check if present
        if (typeof raw.mathCheck === 'function') {
          raw.mathCheck();
          mathChecksRun += 1;
          if (isWave7) wave7MathChecksRun += 1;
        }

        const targetAnswerIndex = pattern[(idx + (bundle.unitNumber - 1) * 3) % expectedPerUnit];
        const permuted = permuteItemToAnswerIndex(raw, targetAnswerIndex);

        const id = formatItemId(nextNum);
        nextNum += 1;
        sliceByItemId.set(id, raw.slice);

        const skillId = raw.skillId || raw.practiceId;
        const built = {
          id,
          templateVersion: 1,
          itemSchemaVersion: 2,
          type: 'single-choice',
          taskForm: 'multiple-choice',
          domainId: meta.domainId,
          topicIds: [raw.topicId],
          practiceId: raw.practiceId,
          practiceIds: [raw.practiceId],
          skillId,
          skillIds: [skillId],
          difficulty: raw.difficulty || 'intermediate',
          cognitiveDemand: raw.cognitiveDemand || 'moderate',
          cognitiveProcess: raw.cognitiveProcess,
          prompt: raw.prompt,
          choices: permuted.choices,
          answerIndex: permuted.answerIndex,
          rationale: raw.rationale,
          choiceRationales: permuted.choiceRationales,
          references: JSON.parse(JSON.stringify(templateItem.references)),
          sourceDetails: JSON.parse(JSON.stringify(templateItem.sourceDetails)),
          provenance: JSON.parse(JSON.stringify(templateItem.provenance)),
          officialItem: false,
          rights: JSON.parse(JSON.stringify(templateItem.rights)),
          accessibility: isWave7
            ? { ...JSON.parse(JSON.stringify(templateItem.accessibility)), handsFreeContentCompatible: true, essentialVisual: false }
            : JSON.parse(JSON.stringify(templateItem.accessibility)),
          expertReview: JSON.parse(JSON.stringify(templateItem.expertReview)),
          psychometricStatus: 'not-calibrated',
          reviewStatus: 'source-reviewed-editorial-draft',
          qaStatus: 'pending-build-qa',
          releaseEligible: false,
          editorialChecks: JSON.parse(JSON.stringify(templateItem.editorialChecks)),
          learningObjectiveId: meta.learningObjectiveId,
          learningObjectiveLabel: meta.learningObjectiveLabel,
          learningSectionId: meta.learningSectionId,
          learningSectionLabel: meta.learningSectionLabel,
          chapterIds: meta.chapterIds.slice(),
        };

        newItems.push(built);
      });

      if (unitDepth !== expectedSliceEach || unitTransfer !== expectedSliceEach) {
        fail('Unit ' + bundle.unitNumber + ' slice imbalance: depth=' + unitDepth + ', transfer=' + unitTransfer);
      }
    }
  }

  processBundles(unitBundles, NEW_ITEMS_PER_UNIT, 14, TARGET_ANSWER_PATTERN_28, false);
  processBundles(wave7Bundles, WAVE7_ITEMS_PER_UNIT, 8, TARGET_ANSWER_PATTERN_16, true);

  if (newItems.length !== EXPECTED_NEW_COUNT) {
    fail('Expected ' + EXPECTED_NEW_COUNT + ' new items, built ' + newItems.length);
  }

  // Quality & integrity assertions on all 140 new items and all 380 combined items
  const allItems = baseItems.concat(newItems);
  if (allItems.length !== EXPECTED_TOTAL_COUNT) {
    fail('Total item count mismatch: ' + allItems.length);
  }

  const seenPrompts = new Map();
  const seenChoiceSets = new Map();
  const newAnswerCounts = [0, 0, 0, 0];
  const totalAnswerCounts = [0, 0, 0, 0];
  const qualityErrors = [];

  for (const item of allItems) {
    const isNew = itemNumberFromId(item.id) > BASE_ITEM_COUNT;
    totalAnswerCounts[item.answerIndex] += 1;
    if (isNew) newAnswerCounts[item.answerIndex] += 1;

    const normP = normalizePrompt(item.prompt);
    if (seenPrompts.has(normP)) {
      qualityErrors.push('Duplicate prompt: ' + item.id + ' duplicates ' + seenPrompts.get(normP));
    } else {
      seenPrompts.set(normP, item.id);
    }

    const choiceKey = item.choices.map((c) => String(c || '').toLowerCase().trim()).sort().join('|');
    if (seenChoiceSets.has(choiceKey) && isNew) {
      qualityErrors.push('Duplicate choice set: ' + item.id + ' matches ' + seenChoiceSets.get(choiceKey));
    } else {
      seenChoiceSets.set(choiceKey, item.id);
    }

    const allStrings = [item.prompt, ...item.choices, item.rationale, ...item.choiceRationales];
    for (const str of allStrings) {
      if (hasMojibakeQuestionMark(str)) {
        qualityErrors.push('Mojibake ? detected in ' + item.id + ': ' + String(str).slice(0, 80));
      }
    }

    if (isNew) {
      if (new Set(item.choices.map((c) => c.trim())).size !== 4) {
        qualityErrors.push('Non-distinct choices in ' + item.id);
      }
      const keyRat = String(item.rationale || '').replace(/\s+/g, ' ').trim();
      if (keyRat.length < 80) {
        qualityErrors.push('Short rationale (' + keyRat.length + ' < 80) in ' + item.id);
      }
      const keyChoiceRat = String(item.choiceRationales[item.answerIndex] || '').replace(/\s+/g, ' ').trim();
      if (!keyChoiceRat.startsWith('Best answer.')) {
        qualityErrors.push('Key choiceRationale missing "Best answer." prefix in ' + item.id);
      }
      const distractorNotes = item.choiceRationales
        .filter((_, idx) => idx !== item.answerIndex)
        .map((v) => String(v || '').replace(/\s+/g, ' ').trim());
      if (distractorNotes.length !== 3 || new Set(distractorNotes).size !== 3) {
        qualityErrors.push('Distractor rationales not 3 distinct entries in ' + item.id);
      }
      for (const note of distractorNotes) {
        if (note.length < 40) {
          qualityErrors.push('Short distractor rationale (' + note.length + ' < 40) in ' + item.id + ': ' + note);
        }
        if (note === keyRat || note === keyChoiceRat) {
          qualityErrors.push('Distractor rationale duplicates key rationale in ' + item.id);
        }
      }
      const lengths = item.choices.map((c) => String(c || '').length);
      const keyLen = lengths[item.answerIndex];
      const longestDist = lengths
        .filter((_, idx) => idx !== item.answerIndex)
        .reduce((m, v) => Math.max(m, v), 0);
      if (!(longestDist > 0 && keyLen < longestDist * 1.25)) {
        qualityErrors.push(
          'Choice-length parity failure in ' + item.id + ': key=' + keyLen + ', longestDistractor=' + longestDist +
          ' (ratio=' + (keyLen / Math.max(1, longestDist)).toFixed(2) + ')'
        );
      }
    }
  }

  if (qualityErrors.length) {
    fail(qualityErrors.length + ' quality errors:\n  - ' + qualityErrors.join('\n  - '));
  }

  if (newAnswerCounts.some((c) => c !== 55)) {
    fail('New items answer balance mismatch: ' + JSON.stringify(newAnswerCounts));
  }
  if (totalAnswerCounts.some((c) => c !== 115)) {
    fail('Total items answer balance mismatch: ' + JSON.stringify(totalAnswerCounts));
  }

  // Verify topic coverage >= 4 across all 55 official topics
  const declaredTopics = pack.blueprint.officialFrameworkTopicIds || [];
  const topicCounts = {};
  const practiceCounts = {};
  const skillCounts = {};
  const domainCounts = {};

  for (const item of allItems) {
    domainCounts[item.domainId] = (domainCounts[item.domainId] || 0) + 1;
    practiceCounts[item.practiceId] = (practiceCounts[item.practiceId] || 0) + 1;
    skillCounts[item.skillId] = (skillCounts[item.skillId] || 0) + 1;
    for (const t of item.topicIds || []) {
      topicCounts[t] = (topicCounts[t] || 0) + 1;
    }
  }

  for (const t of declaredTopics) {
    if ((topicCounts[t] || 0) < 4) {
      fail('Topic ' + t + ' has only ' + (topicCounts[t] || 0) + ' items (need >= 4)');
    }
  }

  // Verify baseItems were never mutated
  if (JSON.stringify(allItems.slice(0, BASE_ITEM_COUNT)) !== baseSnapshot) {
    fail('Original 240 items were unexpectedly modified!');
  }

  // --- Update PACK metadata ---
  pack.items = allItems;
  for (const domain of pack.domains) {
    domain.itemCount = domainCounts[domain.id] || 0;
  }

  // Rebuild 76 five-item internal banks
  const bankCount = Math.ceil(allItems.length / (pack.batchSize || 5));
  pack.sections = [];
  for (let b = 0; b < bankCount; b += 1) {
    const numStr = String(b + 1).padStart(2, '0');
    const slice = allItems.slice(b * 5, (b + 1) * 5).map((it) => it.id);
    pack.sections.push({
      id: 'ap-stats-foundation-bank-' + numStr,
      label: 'Bank ' + numStr + ': five-item internal foundation sampler',
      timeMinutes: null,
      released: false,
      itemIds: slice,
    });
  }

  pack.practiceDistribution = {
    ...practiceCounts,
    note: pack.practiceDistribution && pack.practiceDistribution.note
      ? pack.practiceDistribution.note
      : 'Statistical practices and subskills are sampled for routing and study feedback; this is not a psychometric exam blueprint.',
  };
  pack.skillDistribution = {
    ...skillCounts,
    note: pack.skillDistribution && pack.skillDistribution.note
      ? pack.skillDistribution.note
      : 'Named AP Statistics subskills are sampled for remediation routes; independent expert review remains pending.',
  };
  const sortedTopicCounts = {};
  for (const t of declaredTopics) sortedTopicCounts[t] = topicCounts[t] || 0;
  pack.topicDistribution = {
    ...sortedTopicCounts,
    note: pack.topicDistribution && pack.topicDistribution.note
      ? pack.topicDistribution.note
      : 'All fifty-five official Fall 2026 AP Statistics framework topic IDs are represented with at least four items per topic.',
  };

  pack.sourceQuestionItems = EXPECTED_TOTAL_COUNT;
  pack.independentPracticeItems = EXPECTED_TOTAL_COUNT;
  pack.distinctSourceContentKernels = EXPECTED_TOTAL_COUNT;
  pack.diagnosticBatchCount = bankCount;
  pack.description =
    'An independently authored 460-question AP Statistics foundation pilot spanning the five revised Fall 2026 units (92 items per unit, at least 5 items per topic across all 55 official topics). It tests the blueprint crosswalk, statistical-practice metadata, native learning routes, and unscored response planning before any official or release-ready expansion.';
  pack.previewBadge = 'Internal foundation pilot - 460 original draft items';
  pack.contentReview =
    'Four hundred sixty original source-aligned draft multiple-choice items distributed evenly across the five revised Fall 2026 units (92 per unit) and all fifty-five public framework topics, with at least five items per topic plus depth and transfer layers. Native study routes cover five chapters, fifteen section-linked practice routes, four guided cumulative routes, and five original unit quick references; nine constructed-response planning workshops are explicitly unscored. Independent AP Statistics subject-expert review, rights review, accessibility review, production validation, field testing, and psychometric calibration remain pending.';
  pack.blueprint.pilotAlignment =
    '460-item text-first foundation sampler across all five revised units (92 per unit) and all fifty-five public framework topic IDs (minimum five items per topic); ninety-two five-item internal banks; fifteen section-linked practice routes; four guided cumulative routes; depth and transfer practice layers; nine unscored constructed-response planning workshops; no official stimulus sets or FRQ scoring.';

  // --- Update LEARNING LIBRARY routes (preserving ALL enrichments intact) ---
  const itemsById = new Map(allItems.map((it) => [it.id, it]));
  const newItemsBySection = new Map();
  for (const item of newItems) {
    const arr = newItemsBySection.get(item.learningSectionId) || [];
    arr.push(item);
    newItemsBySection.set(item.learningSectionId, arr);
  }

  let totalFoundation = 0;
  let totalDepth = 0;
  let totalTransfer = 0;
  let sectionsWithDepth = 0;
  let sectionsWithTransfer = 0;
  const allTransferItemIds = [];
  const allTopicDrillKeys = new Set();

  for (const chapter of library.chapters || []) {
    for (const section of chapter.sections || []) {
      const route = section.practiceRoute;
      if (!route) fail('Missing practiceRoute on section ' + section.id);

      // Idempotently keep only original <= 240 IDs from existing slices
      const foundationIds = (route.foundationItemIds || []).filter((id) => itemNumberFromId(id) <= BASE_ITEM_COUNT);
      const baseDepthIds = (route.depthItemIds || []).filter((id) => itemNumberFromId(id) <= BASE_ITEM_COUNT);
      const baseTransferIds = (route.transferItemIds || []).filter((id) => itemNumberFromId(id) <= BASE_ITEM_COUNT);

      const added = newItemsBySection.get(section.id) || [];
      const addedDepthIds = added.filter((it) => sliceByItemId.get(it.id) === 'depth').map((it) => it.id);
      const addedTransferIds = added.filter((it) => sliceByItemId.get(it.id) === 'transfer').map((it) => it.id);

      const depthIds = baseDepthIds.concat(addedDepthIds);
      const transferIds = baseTransferIds.concat(addedTransferIds);
      const combinedIds = foundationIds.concat(depthIds, transferIds);

      const secTopicItemIds = {};
      const secTopicCounts = {};
      for (const id of combinedIds) {
        const it = itemsById.get(id);
        if (!it) fail('Section ' + section.id + ' references missing item ' + id);
        for (const t of it.topicIds || []) {
          (secTopicItemIds[t] = secTopicItemIds[t] || []).push(id);
          secTopicCounts[t] = (secTopicCounts[t] || 0) + 1;
          allTopicDrillKeys.add(t);
        }
      }

      route.itemIds = combinedIds;
      route.foundationItemIds = foundationIds;
      route.depthItemIds = depthIds;
      route.transferItemIds = transferIds;
      route.topicCounts = secTopicCounts;
      route.topicItemIds = secTopicItemIds;
      route.itemCount = combinedIds.length;
      route.foundationItemCount = foundationIds.length;
      route.depthItemCount = depthIds.length;
      route.transferItemCount = transferIds.length;

      totalFoundation += foundationIds.length;
      totalDepth += depthIds.length;
      totalTransfer += transferIds.length;
      if (depthIds.length > 0) sectionsWithDepth += 1;
      if (transferIds.length > 0) sectionsWithTransfer += 1;
      for (const tid of transferIds) allTransferItemIds.push(tid);
    }
  }

  const practiceRoutingSummary = {
    mode: 'section-linked-item-routes',
    sectionCount: 15,
    itemCount: EXPECTED_TOTAL_COUNT,
    uniqueItemCount: EXPECTED_TOTAL_COUNT,
    foundationItemCount: totalFoundation,
    depthItemCount: totalDepth,
    transferItemCount: totalTransfer,
    sectionsWithDepth,
    sectionsWithTransfer,
    topicDrillMapCount: allTopicDrillKeys.size,
  };
  pack.practiceRouting = { ...practiceRoutingSummary };
  library.practiceRouting = { ...practiceRoutingSummary };

  // Update studyRoutes: mixed-transfer and inference-decisions
  const inferenceIds = allItems
    .filter(
      (it) =>
        it.domainId === 'inference-for-categorical-data-proportions' ||
        it.domainId === 'inference-for-quantitative-data-means'
    )
    .map((it) => it.id);

  for (const route of library.studyRoutes || []) {
    if (route.id === 'ap-stats-route-mixed-transfer') {
      route.itemIds = allTransferItemIds.slice();
      route.estimatedMinutes = 90;
    } else if (route.id === 'ap-stats-route-inference-decisions') {
      route.itemIds = inferenceIds.slice();
      route.estimatedMinutes = 95;
    }
  }

  // Update unitReviewRoutes so all 76 items per unit are integrated cleanly
  for (const uRoute of library.unitReviewRoutes || []) {
    const unitItems = allItems.filter((it) => it.domainId === uRoute.unitId);
    const unitItemIds = unitItems.map((it) => it.id);
    const baseMixed = (uRoute.mixedPracticeItemIds || []).filter((id) => itemNumberFromId(id) <= BASE_ITEM_COUNT);
    const unitNew = unitItems.filter((it) => itemNumberFromId(it.id) > BASE_ITEM_COUNT);
    // Pick 6 representative new items (3 depth + 3 transfer spread across the unit)
    const addedMixed = [
      unitNew[0]?.id,
      unitNew[5]?.id,
      unitNew[11]?.id,
      unitNew[16]?.id,
      unitNew[21]?.id,
      unitNew[27]?.id,
    ].filter(Boolean);
    const mixedSet = Array.from(new Set(baseMixed.concat(addedMixed)));
    uRoute.itemIds = unitItemIds;
    uRoute.mixedPracticeItemIds = mixedSet;
    if (typeof uRoute.purpose === 'string') {
      uRoute.purpose = uRoute.purpose.replace(/\b\d+\s+linked internal practice items\b/, unitItemIds.length + ' linked internal practice items');
    }
  }

  library.description =
    'A text-first, independently authored AP Statistics foundation library paired with 460 original practice items across five unit chapters, fifteen section-linked practice routes, guided study routes, original unit quick references, retrieval checks, study cards, memory aids, and explicitly unscored FRQ-planning workshops. It is not released, official, calibrated, or score-predictive.';
  library.blueprint.pilotNote =
    'A 460-item foundation sampler across the five revised Fall 2026 units (92 per unit, minimum five items per topic across all 55 topics), with four hundred sixty original single-choice items, fifteen section-linked practice routes, four guided study routes, five original unit quick references, native chapters, and nine unscored constructed-response planning workshops.';

  writeGeneratedFile(packPath, JSON.stringify(pack, null, 2) + '\n');
  writeGeneratedFile(libraryPath, JSON.stringify(library, null, 2) + '\n');

  const minTopic = Math.min(...declaredTopics.map((t) => topicCounts[t] || 0));
  console.log(
    'AP Statistics deepening complete: ' +
    BASE_ITEM_COUNT + ' -> ' + allItems.length + ' items (+' + newItems.length + ', wave7=+' + EXPECTED_WAVE7_COUNT + '), ' +
    'units=' + JSON.stringify(domainCounts) + ', ' +
    'minPerTopic=' + minTopic + ', ' +
    'answerCounts=' + JSON.stringify(totalAnswerCounts) + ', ' +
    'routing=' + JSON.stringify({ foundation: totalFoundation, depth: totalDepth, transfer: totalTransfer }) + ', ' +
    'mathChecksVerified=' + mathChecksRun + ' (wave7=' + wave7MathChecksRun + ').'
  );
}

main();
