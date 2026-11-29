#!/usr/bin/env node
'use strict';

// Idempotent additive expansion for AP U.S. Government & Politics:
// Preserves the original 260 shipped items (indices 0..259, IDs ap-usg-u*-001..-260)
// 100% byte-for-byte intact and preserves ALL post-build learning-library enrichments,
// while appending 120 new original items (+2 per topic across all 60 official CED topics:
// 1 depth-slice + 1 transfer-slice each) to reach 380 items (100 foundation / 160 depth / 120 transfer).

const fs = require('node:fs');
const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'ap_us_government_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'ap_us_government_foundation_pilot_learning_library.json');

const u1Items = require('./ap_us_government_deepening_u1.cjs');
const u2Items = require('./ap_us_government_deepening_u2.cjs');
const u3Items = require('./ap_us_government_deepening_u3.cjs');
const u4Items = require('./ap_us_government_deepening_u4.cjs');
const u5Items = require('./ap_us_government_deepening_u5.cjs');
const wave7U1U2Items = require('./ap_us_government_deepening_wave7_u1_u2.cjs');
const wave7U3U5Items = require('./ap_us_government_deepening_wave7_u3_u5.cjs');

const rawWave0Items = [...u1Items, ...u2Items, ...u3Items, ...u4Items, ...u5Items];
const rawWave7Items = [...wave7U1U2Items, ...wave7U3U5Items];

// Verified non-cyclic 20-element target answer pattern: exact [5,5,5,5],
// zero consecutive repeats and zero (prev + 1) % 4 transitions (including wrap).
const WAVE7_ANSWER_PATTERN_20 = [
  3, 2, 1, 0, 2, 1, 3, 2, 0, 3, 1, 0, 2, 0, 3, 1, 3, 2, 1, 0,
];

const STANDARD_REFERENCES = [
  'https://apcentral.collegeboard.org/media/pdf/ap-us-government-and-politics-course-and-exam-description.pdf',
  'https://apcentral.collegeboard.org/courses/ap-united-states-government-and-politics',
  'https://openstax.org/details/books/american-government-3e',
];

const STANDARD_SOURCE_DETAILS = [
  {
    title: 'AP U.S. Government and Politics Course and Exam Description',
    organization: 'College Board',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-us-government-and-politics-course-and-exam-description.pdf',
    credibility: 'The public framework supplies the current topic and skill crosswalk. The question is independently authored and uses the CED for blueprint alignment only.',
  },
  {
    title: 'American Government 3e',
    organization: 'OpenStax, Rice University',
    url: 'https://openstax.org/details/books/american-government-3e',
    credibility: 'OpenStax is used for factual cross-checking and public reference links. No textbook prose, figure, or assessment content is reproduced.',
  },
];

function extractNumericSuffix(itemId) {
  const match = /-(\d{3})$/.exec(String(itemId || ''));
  return match ? Number(match[1]) : NaN;
}

function countBy(records, getter) {
  const counts = {};
  for (const record of records) {
    const key = String(getter(record));
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

function buildSectionLabelMap(baseItems) {
  const map = new Map();
  for (const item of baseItems) {
    if (item.learningSectionId && item.learningSectionLabel && !map.has(item.learningSectionId)) {
      map.set(item.learningSectionId, item.learningSectionLabel);
    }
  }
  return map;
}

function hydrateNewItem(raw, objectiveByTopic, sectionLabelById, docCatalog) {
  const objective = objectiveByTopic.get(raw.topicId);
  if (!objective) {
    throw new Error('Unknown topicId in deepening item ' + raw.id + ': ' + raw.topicId);
  }
  const unitNumber = Number(String(raw.topicId).split('.')[0]);
  const foundationalDocumentIds = docCatalog
    .filter((doc) => Array.isArray(doc.topicIds) && doc.topicIds.includes(raw.topicId))
    .map((doc) => doc.id);

  const choiceRationales = raw.choiceRationales.slice();
  if (choiceRationales[raw.answerIndex] !== raw.rationale) {
    throw new Error('Key choiceRationale must equal rationale on ' + raw.id);
  }

  return {
    id: raw.id,
    templateVersion: 1,
    itemSchemaVersion: 2,
    type: 'single-choice',
    taskForm: 'single-choice-foundation',
    domainId: objective.domainId,
    topicIds: [raw.topicId],
    foundationalDocumentIds,
    practiceId: raw.practiceId,
    practiceIds: [raw.practiceId],
    skillId: raw.skillId,
    skillIds: [raw.skillId],
    practiceSlice: raw.practiceSlice,
    practiceAngle: raw.practiceAngle,
    difficulty: 'intermediate',
    cognitiveDemand: raw.cognitiveDemand,
    cognitiveProcess: raw.cognitiveProcess,
    prompt: raw.prompt,
    choices: raw.choices.slice(),
    answerIndex: raw.answerIndex,
    rationale: raw.rationale,
    choiceRationales,
    references: STANDARD_REFERENCES.slice(),
    sourceDetails: STANDARD_SOURCE_DETAILS.map((entry) => ({ ...entry })),
    provenance: 'native-original',
    officialItem: false,
    rights: {
      secureContentUsed: false,
      copiedOfficialQuestion: false,
      sourceUse: 'public-blueprint-and-factual-sources-only',
      status: 'pending-independent-rights-review',
    },
    accessibility: {
      textOnly: true,
      essentialVisual: false,
      linearReadingOrder: true,
      handsFreeContentCompatible: true,
      status: 'pending-independent-accessibility-review',
    },
    expertReview: {
      status: 'pending',
      releaseBlocked: true,
    },
    psychometricStatus: 'not-calibrated',
    reviewStatus: 'internal-editorial-draft',
    qaStatus: 'structure-ready-content-review-pending',
    releaseEligible: false,
    editorialChecks: {
      scenarioBased: true,
      singleBestAnswer: true,
      parallelPlausibleOptions: true,
      noKeywordGiveaway: true,
      completeOptionFeedback: true,
      ageAppropriate: true,
      nonpartisanFraming: true,
    },
    learningObjectiveId: objective.id,
    learningObjectiveLabel: objective.label,
    learningSectionId: objective.sectionId,
    learningSectionLabel: sectionLabelById.get(objective.sectionId) || objective.sectionLabel || '',
    chapterIds: ['ap-usg-ch-0' + unitNumber],
  };
}

function main() {
  const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
  const library = JSON.parse(fs.readFileSync(libraryPath, 'utf8'));

  // Idempotently keep ONLY the original 260 items (indices 0..259, IDs -001..-260) untouched
  const baseItems = pack.items.filter((item) => {
    const n = extractNumericSuffix(item.id);
    return Number.isInteger(n) && n >= 1 && n <= 260;
  });
  if (baseItems.length !== 260) {
    throw new Error('Expected exactly 260 original base items (001-260); found ' + baseItems.length);
  }
  if (rawWave0Items.length !== 120) {
    throw new Error('Expected exactly 120 Wave-0 deepening items; found ' + rawWave0Items.length);
  }
  if (rawWave7Items.length !== 100) {
    throw new Error('Expected exactly 100 Wave-7 deepening items; found ' + rawWave7Items.length);
  }

  // Validate Wave-7 answer pattern
  {
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < WAVE7_ANSWER_PATTERN_20.length; i += 1) {
      counts[WAVE7_ANSWER_PATTERN_20[i]] += 1;
      const prev = WAVE7_ANSWER_PATTERN_20[(i - 1 + WAVE7_ANSWER_PATTERN_20.length) % WAVE7_ANSWER_PATTERN_20.length];
      if (WAVE7_ANSWER_PATTERN_20[i] === (prev + 1) % 4) {
        throw new Error('Wave 7 answer pattern has cyclic +1 transition at ' + i);
      }
    }
    if (counts.some((c) => c !== 5)) {
      throw new Error('Wave 7 answer pattern must be [5,5,5,5], got ' + JSON.stringify(counts));
    }
  }

  const objectiveCatalog = pack.blueprint?.learningObjectiveCatalog || [];
  const objectiveByTopic = new Map(objectiveCatalog.map((lo) => [lo.topicId, lo]));
  const sectionLabelById = buildSectionLabelMap(baseItems);
  const docCatalog = pack.blueprint?.foundationalDocumentCatalog || [];

  const hydratedWave0Items = rawWave0Items.map((raw) =>
    hydrateNewItem(raw, objectiveByTopic, sectionLabelById, docCatalog)
  );

  let wave7QuantChecksRun = 0;
  const hydratedWave7Items = rawWave7Items.map((raw, idx) => {
    if (typeof raw.mathCheck === 'function') {
      raw.mathCheck();
      wave7QuantChecksRun += 1;
    }
    const targetIdx = WAVE7_ANSWER_PATTERN_20[idx % WAVE7_ANSWER_PATTERN_20.length];
    const choices = raw.choices.slice();
    const choiceRationales = raw.choiceRationales.slice();
    if (raw.answerIndex !== targetIdx) {
      [choices[raw.answerIndex], choices[targetIdx]] = [choices[targetIdx], choices[raw.answerIndex]];
      [choiceRationales[raw.answerIndex], choiceRationales[targetIdx]] = [
        choiceRationales[targetIdx],
        choiceRationales[raw.answerIndex],
      ];
    }
    return hydrateNewItem(
      { ...raw, choices, choiceRationales, answerIndex: targetIdx },
      objectiveByTopic,
      sectionLabelById,
      docCatalog
    );
  });

  const allItems = [...baseItems, ...hydratedWave0Items, ...hydratedWave7Items];

  if (allItems.length !== 480) {
    throw new Error('Expected 480 combined items; found ' + allItems.length);
  }

  // 1. Update pack.items and unit domain counts
  pack.items = allItems;
  const domainCounts = countBy(allItems, (item) => item.domainId);
  pack.domains = pack.domains.map((domain) => ({
    ...domain,
    itemCount: domainCounts[domain.id] || 0,
  }));

  // 2. Rebuild 76 five-item internal banks (preserving banks 01..52 item order and adding 53..76)
  const banks = [];
  for (let i = 0; i < allItems.length; i += 5) {
    const bankNum = String(i / 5 + 1).padStart(2, '0');
    banks.push({
      id: 'ap-usg-foundation-bank-' + bankNum,
      label: 'Bank ' + bankNum + ': five-item internal foundation sampler',
      timeMinutes: null,
      released: false,
      itemIds: allItems.slice(i, i + 5).map((item) => item.id),
    });
  }
  pack.sections = banks;

  // 3. Recompute practiceDistribution, skillDistribution, topicDistribution
  const practiceCounts = countBy(allItems, (item) => item.practiceId);
  const practiceNote = pack.practiceDistribution?.note || 'The five course skill categories are sampled across this internal foundation; this is not a psychometric exam blueprint.';
  pack.practiceDistribution = { ...practiceCounts, note: practiceNote };

  const skillCounts = countBy(allItems, (item) => item.skillId);
  const skillNote = pack.skillDistribution?.note || 'Named AP course subskills are sampled for routing and study feedback; independent expert review remains pending.';
  pack.skillDistribution = { ...skillCounts, note: skillNote };

  const topicCounts = {};
  for (const topicId of pack.blueprint.officialFrameworkTopicIds) {
    topicCounts[topicId] = 0;
  }
  for (const item of allItems) {
    const t = item.topicIds[0];
    topicCounts[t] = (topicCounts[t] || 0) + 1;
  }
  pack.topicDistribution = topicCounts;

  // 4. Update depthCoverage and top-level item counts
  const sliceCounts = countBy(allItems, (item) => item.practiceSlice);
  const allTopicValues = Object.values(topicCounts);
  pack.depthCoverage = {
    baseItemCount: sliceCounts['foundation-slice'] || 0,
    depthItemCount: sliceCounts['depth-slice'] || 0,
    transferItemCount: sliceCounts['transfer-slice'] || 0,
    topicsWithAtLeastTwoItems: allTopicValues.filter((c) => c >= 2).length,
    topicsWithAtLeastThreeItems: allTopicValues.filter((c) => c >= 3).length,
    topicsWithAtLeastFiveItems: allTopicValues.filter((c) => c >= 5).length,
    topicCount: pack.blueprint.officialFrameworkTopicIds.length,
    status: 'deepened-five-plus-topic-coverage',
  };

  pack.sourceQuestionItems = allItems.length;
  pack.independentPracticeItems = allItems.length;
  pack.distinctSourceContentKernels = allItems.length;
  pack.diagnosticBatchCount = banks.length;

  pack.description =
    'An independently authored 480-question AP U.S. Government and Politics foundation pilot spanning all five current units and all 60 current public framework topic IDs. Every topic has at least six practice items across foundation, depth, and transfer/application slices, with a thirteen-document foundational-document crosswalk, expanded constitutional, institutional, source, data, argumentation, and item-linked study-route coverage for internal QA and study-route testing.';
  pack.contentReview =
    'Four hundred eighty original, source-aligned draft multiple-choice items: all five current units and all sixty current public framework topics are represented at least six times (100 foundation-slice, 210 depth-slice, and 170 transfer-slice items), with all five course skill categories and twenty-three named subskills sampled. Each of the fifteen native lesson sections carries a linked foundation/depth/transfer study route and topic-level drill map; a thirteen-document public foundational-document list is crosswalked by title and topic with deterministic item, section, and workshop study routes without reproducing document text; and the learning library adds five explicitly unscored response-planning workshops. This is an internal foundation, not an official exam form or calibrated readiness measure.';
  pack.blueprint.pilotAlignment =
    '480-item text-first foundation across all five units and all 60 current public framework topic IDs, with at least six practice items per topic across foundation, depth, and transfer slices; thirteen required public foundational documents crosswalked by title and topic with item, section, and workshop study routes; fifteen native lesson sections carry linked foundation/depth/transfer routes and sixty topic-level drill maps; 96 five-item internal banks; five unscored response-planning workshops; all five course skill categories represented; no official stimulus sets or FRQ scoring.';

  // 5. Rebuild library.chapters[*].sections[*].practiceRoute preserving each section's exact topic membership
  const itemsByTopic = new Map();
  for (const item of allItems) {
    const t = item.topicIds[0];
    if (!itemsByTopic.has(t)) itemsByTopic.set(t, []);
    itemsByTopic.get(t).push(item);
  }

  let totalRoutedCount = 0;
  let totalTopicDrillMaps = 0;
  for (const chapter of library.chapters) {
    for (const section of chapter.sections) {
      const existingRoute = section.practiceRoute || {};
      const sectionTopicIds = Object.keys(existingRoute.topicItemIds || existingRoute.topicCounts || {});
      const sectionItems = [];
      const topicCountsMap = {};
      const topicItemIdsMap = {};

      for (const topicId of sectionTopicIds) {
        const tItems = itemsByTopic.get(topicId) || [];
        topicCountsMap[topicId] = tItems.length;
        topicItemIdsMap[topicId] = tItems.map((it) => it.id);
        for (const it of tItems) sectionItems.push(it);
      }

      // Preserve chronological item order (by numeric suffix) inside section route arrays
      sectionItems.sort((a, b) => extractNumericSuffix(a.id) - extractNumericSuffix(b.id));

      const foundationItemIds = sectionItems.filter((it) => it.practiceSlice === 'foundation-slice').map((it) => it.id);
      const depthItemIds = sectionItems.filter((it) => it.practiceSlice === 'depth-slice').map((it) => it.id);
      const transferItemIds = sectionItems.filter((it) => it.practiceSlice === 'transfer-slice').map((it) => it.id);

      section.practiceRoute = {
        ...existingRoute,
        itemIds: sectionItems.map((it) => it.id),
        foundationItemIds,
        depthItemIds,
        transferItemIds,
        topicCounts: topicCountsMap,
        topicItemIds: topicItemIdsMap,
        itemCount: sectionItems.length,
        foundationItemCount: foundationItemIds.length,
        depthItemCount: depthItemIds.length,
        transferItemCount: transferItemIds.length,
      };
      totalRoutedCount += sectionItems.length;
      totalTopicDrillMaps += sectionTopicIds.length;
    }
  }

  // 6. Sync practiceRouting on both pack and library
  const syncedPracticeRouting = {
    mode: 'section-linked-item-routes',
    sectionCount: 15,
    itemCount: totalRoutedCount,
    uniqueItemCount: allItems.length,
    foundationItemCount: sliceCounts['foundation-slice'] || 0,
    depthItemCount: sliceCounts['depth-slice'] || 0,
    transferItemCount: sliceCounts['transfer-slice'] || 0,
    sectionsWithDepth: 15,
    sectionsWithTransfer: 15,
    topicDrillMapCount: totalTopicDrillMaps,
  };
  pack.practiceRouting = { ...syncedPracticeRouting };
  library.practiceRouting = { ...syncedPracticeRouting };

  // 7. Recompute all 13 foundationalDocumentRoutes cleanly from all 380 items (identical across all 4 locations)
  const existingDocRoutes = pack.blueprint?.foundationalDocumentRoutes || pack.foundationalDocumentRoutes || [];
  const updatedDocRoutes = existingDocRoutes.map((route) => {
    const docId = route.documentId;
    const matchedItems = allItems.filter((item) => Array.isArray(item.foundationalDocumentIds) && item.foundationalDocumentIds.includes(docId));
    const foundationItemIds = matchedItems.filter((it) => it.practiceSlice === 'foundation-slice').map((it) => it.id);
    const depthItemIds = matchedItems.filter((it) => it.practiceSlice === 'depth-slice').map((it) => it.id);
    const transferItemIds = matchedItems.filter((it) => it.practiceSlice === 'transfer-slice').map((it) => it.id);

    return {
      ...route,
      itemIds: matchedItems.map((it) => it.id),
      foundationItemIds,
      depthItemIds,
      transferItemIds,
      itemCount: matchedItems.length,
      practiceSliceCounts: {
        'foundation-slice': foundationItemIds.length,
        'depth-slice': depthItemIds.length,
        'transfer-slice': transferItemIds.length,
      },
    };
  });

  const cloneRoutes = () => JSON.parse(JSON.stringify(updatedDocRoutes));
  pack.foundationalDocumentRoutes = cloneRoutes();
  pack.blueprint.foundationalDocumentRoutes = cloneRoutes();
  library.foundationalDocumentRoutes = cloneRoutes();
  library.blueprint.foundationalDocumentRoutes = cloneRoutes();

  // 8. Update library.unitReviewRoutes so all 380 items are cleanly integrated with zero dead refs
  if (Array.isArray(library.unitReviewRoutes)) {
    const allItemIdSet = new Set(allItems.map((it) => it.id));
    library.unitReviewRoutes = library.unitReviewRoutes.map((route) => {
      const unitItems = allItems.filter((it) => it.domainId === route.unitId);
      const unitItemIds = unitItems.map((it) => it.id);
      const existingMixed = Array.isArray(route.mixedPracticeItemIds)
        ? route.mixedPracticeItemIds.filter((id) => allItemIdSet.has(id))
        : [];
      const purpose = typeof route.purpose === 'string'
        ? route.purpose.replace(/\b\d+\s+linked internal practice items\b/, unitItemIds.length + ' linked internal practice items')
        : route.purpose;
      return {
        ...route,
        itemIds: unitItemIds,
        mixedPracticeItemIds: existingMixed.length ? existingMixed : unitItemIds.slice(0, 12),
        purpose,
      };
    });
  }

  // 9. Update library metadata notes while preserving every enrichment field untouched
  library.description =
    'A text-first, independently authored AP U.S. Government and Politics foundation library paired with a 480-item bank across five unit chapters, structured lessons, item-linked study routes, thirteen foundational-document study routes, retrieval checks, study cards, reasoning aids, and five explicitly unscored response-planning workshops. It is not released, official, calibrated, or score-predictive.';
  if (library.blueprint) {
    library.blueprint.pilotNote =
      'A 480-item foundation across all five units and all 60 current public framework topic IDs, with at least six practice items per topic across foundation, depth, and transfer slices, a thirteen-document foundational-document crosswalk with deterministic study routes, item-linked study routes for all fifteen lesson sections, topic-level drill maps, and five explicitly unscored response-planning workshops. It is a study and architecture foundation, not a complete exam simulation.';
  }
  if (library.contentMigration) {
    library.contentMigration.note =
      'All five unit chapters and fifteen structured sections are navigable; the companion 480-item bank provides at least six practice items across foundation, depth, and transfer/application slices for every current topic, the thirteen-document public foundational-document list is crosswalked without reproducing document text, and five synthetic response-planning workshops remain explicitly unscored; independent review remains pending.';
  }

  writeGeneratedFile(packPath, JSON.stringify(pack, null, 2) + '\n');
  writeGeneratedFile(libraryPath, JSON.stringify(library, null, 2) + '\n');

  const answerCounts = countBy(allItems, (it) => it.answerIndex);
  console.log(
    'Expanded AP U.S. Government foundation bank: ' +
      baseItems.length +
      ' -> ' +
      allItems.length +
      ' items (domains: ' +
      pack.domains.map((d) => d.itemCount).join('/') +
      ', slices: ' +
      sliceCounts['foundation-slice'] +
      '/' +
      sliceCounts['depth-slice'] +
      '/' +
      sliceCounts['transfer-slice'] +
      ', answers: ' +
      [0, 1, 2, 3].map((i) => answerCounts[i] || 0).join('/') +
      ', banks: ' +
      banks.length +
      ', wave7QuantChecks: ' +
      wave7QuantChecksRun +
      ').'
  );
}

main();
