#!/usr/bin/env node
'use strict';

// Builder for CompTIA Data+ (DA0-001 / Data Analytics Foundations) Independent Pilot Pack
// (comptia-data-plus-foundation-pilot) and its companion Native Learning Library.
// 300 original items across 5 official Data+ domains (60 each), exact [75,75,75,75] A-D balance,
// 60 five-item banks, >= 135 Node-verified analytics, SQL & statistics routines.
// Canonical ap-native outputs ONLY: <stem>.json, <stem>_learning_library.json (NO _pack/_items).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  COMPTIA_DATA_URL,
  NIST_STATS_URL,
  NIST_PRIVACY_URL,
  COMPTIA_DATA_UNITS,
  COMPTIA_DATA_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyCompTiaDataPlusCoreRoutines,
} = require('./comptia_data_plus_blueprint.cjs');
const { COMPTIA_DATA_CHAPTER_SPECS, buildCompTiaDataPlusDiagrams } = require('./comptia_data_plus_lessons.cjs');
const { buildCompTiaDataPlusStudyLayers } = require('./comptia_data_plus_study_layers.cjs');
const { COMPTIA_DATA_ITEMS_PART1 } = require('./comptia_data_plus_items_concepts_mining_stats.cjs');
const { COMPTIA_DATA_ITEMS_PART2 } = require('./comptia_data_plus_items_viz_governance.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = 'comptia-data-plus-foundation-pilot';
const LIBRARY_ID = 'comptia-data-plus-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const LAST_VERIFIED_AT = '2026-12-03';

function textRun(text, opts = {}) {
  return { text, bold: Boolean(opts.bold), italic: Boolean(opts.italic) };
}

function paragraphBlock(id, text, boldPrefix) {
  if (boldPrefix && text.startsWith(boldPrefix)) {
    return {
      id,
      type: 'paragraph',
      text,
      runs: [textRun(boldPrefix, { bold: true }), textRun(text.slice(boldPrefix.length))],
    };
  }
  return { id, type: 'paragraph', text, runs: [textRun(text)] };
}

function listBlock(id, heading, items) {
  return {
    id,
    type: 'list',
    heading,
    items: items.map((itemText, idx) => ({
      id: `${id}-item-${idx + 1}`,
      text: itemText,
      runs: [textRun(itemText)],
    })),
  };
}

function tableBlock(id, title, headers, rows) {
  return {
    id,
    type: 'table',
    title,
    headers,
    rows: rows.map((cells, idx) => ({
      id: `${id}-row-${idx + 1}`,
      cells: cells.map((cell) => String(cell)),
    })),
  };
}

function buildSectionBlocks(sectionId, sec) {
  return [
    paragraphBlock(`${sectionId}-b1`, sec.content),
    paragraphBlock(`${sectionId}-b2`, `Key Terms: ${sec.keyTerms.join(', ')}.`, 'Key Terms:'),
    listBlock(`${sectionId}-b3`, 'Worked Data Analytics, SQL & Statistical Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and High-Frequency Data+ Exam Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'CompTIA Data+ Analytics, Visualization & Governance Matrix',
      ['Concept / Method', 'Best Practice / Formula', 'High-Frequency Exam Trap'],
      sec.dataRows
    ),
    listBlock(`${sectionId}-b7`, 'Active Recall Prompts', sec.retrieval),
    paragraphBlock(`${sectionId}-b8`, `Exam Transfer Heuristic: ${sec.transfer}`, 'Exam Transfer Heuristic:'),
  ];
}

function rotateKey(answer, distractors, targetIdx) {
  const choices = [];
  let di = 0;
  for (let i = 0; i < 4; i += 1) {
    if (i === targetIdx) choices.push(answer);
    else {
      choices.push(distractors[di]);
      di += 1;
    }
  }
  return choices;
}

function buildChoiceRationales(rationale, wrongReasons, targetIdx) {
  const out = [];
  let di = 0;
  for (let i = 0; i < 4; i += 1) {
    if (i === targetIdx) {
      out.push(`Correct: ${rationale}`);
    } else {
      const reason = wrongReasons[di];
      out.push(`Incorrect: ${reason.charAt(0).toUpperCase()}${reason.slice(1)}`);
      di += 1;
    }
  }
  return out;
}

function main() {
  const coreChecks = verifyCompTiaDataPlusCoreRoutines();

  // 1. Build 5 Native Chapters (20 Sections, 20 inline KCs rotated to exact [5,5,5,5])
  const kcTargets = [3, 1, 0, 2, 0, 2, 3, 1, 2, 0, 1, 3, 1, 3, 2, 0, 2, 0, 3, 1];
  let kcSeq = 0;

  const chapters = COMPTIA_DATA_CHAPTER_SPECS.map((spec) => {
    const unit = COMPTIA_DATA_UNITS[spec.unit - 1];
    const chapterId = `dp-ch-0${spec.unit}`;
    const unitTopics = TOPIC_SPECS.filter((t) => t.unit === spec.unit);
    const sections = spec.sections.map((sec, secIdx) => {
      const topic = unitTopics[secIdx];
      const sectionId = `${chapterId}-sec-0${secIdx + 1}`;
      return {
        id: sectionId,
        topicId: topic.id,
        heading: sec.heading,
        keyTerms: sec.keyTerms,
        content: sec.content,
        contentBlocks: buildSectionBlocks(sectionId, sec),
      };
    });
    const knowledgeChecks = spec.sections.map((sec, secIdx) => {
      const topic = unitTopics[secIdx];
      const targetIdx = kcTargets[kcSeq];
      kcSeq += 1;
      const origAns = sec.check.choices[sec.check.answerIndex];
      const origDists = sec.check.choices.filter((_, i) => i !== sec.check.answerIndex);
      const rotated = rotateKey(origAns, origDists, targetIdx);
      return {
        id: `${chapterId}-check-0${secIdx + 1}`,
        sectionId: sections[secIdx].id,
        topicId: topic.id,
        prompt: sec.check.prompt,
        choices: rotated,
        answerIndex: targetIdx,
        rationale: sec.check.rationale,
      };
    });
    return {
      id: chapterId,
      unitId: unit.id,
      unitNumber: spec.unit,
      title: spec.title,
      summary: spec.summary,
      references: unitReferences(spec.unit),
      sections,
      knowledgeChecks,
    };
  });

  const diagrams = buildCompTiaDataPlusDiagrams();
  const diagramPlacements = diagrams.map((d, idx) => ({
    diagramId: d.id,
    chapterId: chapters[idx].id,
    sectionId: chapters[idx].sections[0].id,
    placement: 'after-overview',
  }));

  // 2. Learning Objective Catalog
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = TOPIC_SPECS.map((t) => {
    const ch = chapters[t.unit - 1];
    const sec = ch.sections[t.sec];
    const obj = {
      id: `dp-lo-${t.id.replace('.', '-')}`,
      topicId: t.id,
      unitId: COMPTIA_DATA_UNITS[t.unit - 1].id,
      chapterId: ch.id,
      sectionId: sec.id,
      sectionLabel: sec.heading,
      label: `CompTIA Data+ ${t.id}: ${t.label}`,
      practiceIds: t.practices,
    };
    objectiveByTopicId.set(t.id, obj);
    return obj;
  });

  // 3. Build 300 Original Items ordered cleanly by domain (Units 1-5)
  const rawItems = [
    ...COMPTIA_DATA_ITEMS_PART1.filter((it) => it.unit === 1),
    ...COMPTIA_DATA_ITEMS_PART1.filter((it) => it.unit === 2),
    ...COMPTIA_DATA_ITEMS_PART1.filter((it) => it.unit === 3),
    ...COMPTIA_DATA_ITEMS_PART2.filter((it) => it.unit === 4),
    ...COMPTIA_DATA_ITEMS_PART2.filter((it) => it.unit === 5),
  ];
  if (rawItems.length !== 300) {
    throw new Error(`Expected 300 CompTIA Data+ items, got ${rawItems.length}.`);
  }

  let itemMathChecks = 0;
  const KEY_PATTERN = [3, 0, 2, 1, 2, 1, 0, 3, 1, 3, 0, 2, 0, 2, 3, 1, 2, 3, 1, 0];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = COMPTIA_DATA_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown CompTIA Data+ unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    if (typeof raw.mathCheck === 'function') {
      raw.mathCheck();
      itemMathChecks += 1;
    }
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `dp-d${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
    return {
      id,
      templateVersion: 1,
      itemSchemaVersion: 2,
      type: 'single-choice',
      domainId: unit.id,
      unitId: unit.id,
      topicIds: [raw.topicId],
      practiceId: raw.practiceId,
      practiceIds: [raw.practiceId],
      skillIds: [raw.practiceId],
      difficulty: raw.difficulty,
      cognitiveProcess: raw.cognitiveProcess,
      prompt: raw.prompt,
      choices,
      answerIndex: targetIdx,
      rationale: raw.rationale,
      choiceRationales,
      learningObjectiveId: obj.id,
      learningObjectiveLabel: obj.label,
      chapterIds: [obj.chapterId],
      learningSectionId: obj.sectionId,
      learningSectionLabel: obj.sectionLabel,
      references: refs,
      sourceDetails: refs.map((url) => {
        const s = sourceByUrl.get(url);
        return { title: s.title, organization: s.organization, url: s.url, credibility: s.credibility };
      }),
      provenance: 'native-original',
      officialItem: false,
      releaseEligible: false,
      rights: {
        secureContentUsed: false,
        copiedOfficialQuestion: false,
        copiedRubricText: false,
      },
      expertReview: {
        status: 'pending',
        releaseBlocked: true,
      },
      accessibility: {
        textOnly: true,
        essentialVisual: false,
        linearReadingOrder: true,
        handsFreeContentCompatible: true,
      },
    };
  });

  const totalVerifiedRoutines = coreChecks.length + itemMathChecks;
  if (totalVerifiedRoutines < 135) {
    throw new Error(`Expected >= 135 verified CompTIA Data+ routines, got ${totalVerifiedRoutines}.`);
  }

  // 4. Build 60 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = COMPTIA_DATA_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `dp-bank-${String(bankNum).padStart(2, '0')}`,
      title: `Practice Bank ${bankNum}: ${primaryUnit.shortLabel}`,
      domainId: primaryUnit.id,
      itemIds: chunk.map((it) => it.id),
    });
  }

  // 5. Domain Summaries
  const domainCounts = items.reduce((acc, it) => {
    acc[it.domainId] = (acc[it.domainId] || 0) + 1;
    return acc;
  }, {});
  const domains = COMPTIA_DATA_UNITS.map((u) => ({
    id: u.id,
    label: u.label,
    shortLabel: u.shortLabel,
    officialDomain: u.officialDomain,
    unitNumber: u.unitNumber,
    weight: u.weight,
    officialWeightMin: u.officialWeightMin,
    officialWeightMax: u.officialWeightMax,
    itemCount: domainCounts[u.id] || 0,
  }));

  // 6. Study Layers
  const studyLayers = buildCompTiaDataPlusStudyLayers(chapters, items);

  // 7. Assemble Canonical ap-native Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: 'CompTIA Data+ (DA0-001) Data Analytics Foundations Independent Pilot',
    shortTitle: 'CompTIA Data+',
    category: 'Workforce & Vocational Credentials',
    portfolioCategories: ['workforce-vocational'],
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    batchSize: 5,
    disclaimer:
      'Unofficial independent CompTIA Data+ (DA0-001 / Data Analytics Foundations) practice pack created natively for educational preparation. CompTIA and Data+ are trademarks of CompTIA, Inc.; this resource is not affiliated with or endorsed by CompTIA, Inc., and practice scores are not official certification exam results.',
    officialBlueprintUrl: COMPTIA_DATA_URL,
    officialCourseUrl: NIST_STATS_URL,
    officialExamUrl: NIST_PRIVACY_URL,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: './test_prep/comptia_data_plus_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/comptia_data_plus_foundation_pilot_qa.json',
    domains,
    sections,
    items,
    blueprint: {
      examName: 'CompTIA Data+ (DA0-001) — 5 Official Domains (Concepts, Mining/Cleaning, Analysis/Stats, Visualization, Governance/Privacy)',
      cedLabel: 'CompTIA Data+ 5-Domain Analytics Blueprint (60 items per domain; 20 Topics)',
      officialBlueprintUrl: COMPTIA_DATA_URL,
      officialCourseUrl: NIST_STATS_URL,
      officialExamUrl: NIST_PRIVACY_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'Public CompTIA Data+ Overview, NIST Stats/Privacy Frameworks, PostgreSQL Docs & W3C WCAG (20 Topics)',
        url: COMPTIA_DATA_URL,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Original educational data analytics, SQL, statistical, visualization, and governance scenarios; zero proprietary CompTIA items reproduced.',
      },
      practices: COMPTIA_DATA_PRACTICES,
      learningObjectiveCatalog,
      verifiedMathRoutineCount: totalVerifiedRoutines,
    },
    sourceCatalog: PUBLIC_SOURCES,
    rightsPolicy: {
      secureOfficialContentUsed: false,
      copiedOrRephrasedOfficialQuestions: false,
      copiedOfficialRubricText: false,
      originalAuthoringOnly: true,
    },
    expertReviewGate: {
      status: 'pending',
      releaseBlocked: true,
      requiredReviewers: ['Senior Analytics Engineer / SQL Reviewer', 'Applied Statistician & Data Governance Reviewer', 'Accessibility Reviewer'],
    },
    accessibilityGate: {
      textFirst: true,
      essentialVisualItems: 0,
      handsFreeContentCompatible: true,
      linearReadingOrder: true,
    },
    releaseGates: {
      releaseEligible: false,
      requiresIndependentSubjectReview: true,
      requiresPsychometricCalibration: true,
    },
  };

  // 8. Assemble Canonical ap-native Learning Library JSON
  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    title: 'CompTIA Data+ (DA0-001) Native Learning Library',
    shortTitle: 'CompTIA Data+ Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: pack.blueprint.examName,
      officialBlueprintUrl: COMPTIA_DATA_URL,
      officialCourseUrl: NIST_STATS_URL,
      officialExamUrl: NIST_PRIVACY_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      unitCount: 5,
      sectionCount: 20,
    },
    summary: {
      chapters: chapters.length,
      sections: chapters.reduce((sum, ch) => sum + ch.sections.length, 0),
      knowledgeChecks: chapters.reduce((sum, ch) => sum + ch.knowledgeChecks.length, 0),
      flashcards: studyLayers.flashcards.length,
      sourceReviewedFlashcards: studyLayers.flashcards.length,
      memoryAids: studyLayers.memoryAids.length,
      diagrams: diagrams.length,
      quickReference: studyLayers.quickReference.length,
      glossary: studyLayers.glossary.length,
      workshops: studyLayers.constructedResponseWorkshops.length,
    },
    chapters,
    diagrams,
    diagramPlacements,
    ...studyLayers,
    sourceCatalog: PUBLIC_SOURCES,
    accessibility: {
      textFirst: true,
      essentialVisualItems: 0,
      diagramsRequiredForComprehension: false,
      handsFreeContentCompatible: true,
    },
    expertReviewGate: {
      status: 'pending',
      releaseBlocked: true,
    },
    releaseGates: {
      releaseEligible: false,
    },
  };

  const packOutPath = path.join(root, 'test_prep', 'comptia_data_plus_foundation_pilot.json');
  const libOutPath = path.join(root, 'test_prep', 'comptia_data_plus_foundation_pilot_learning_library.json');
  writeGeneratedFile(packOutPath, `${JSON.stringify(pack, null, 2)}\n`);
  writeGeneratedFile(libOutPath, `${JSON.stringify(library, null, 2)}\n`);

  process.stdout.write(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items ` +
    `(D1=${domainCounts['data-plus-d1-concepts-environments'] || 0}, D2=${domainCounts['data-plus-d2-mining-cleaning'] || 0}, ` +
    `D3=${domainCounts['data-plus-d3-analysis-stats'] || 0}, D4=${domainCounts['data-plus-d4-viz-reporting'] || 0}, ` +
    `D5=${domainCounts['data-plus-d5-governance-privacy'] || 0}), ` +
    `${sections.length} banks, ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ` +
    `${totalVerifiedRoutines} verified CompTIA Data+ analytics, SQL & stats routines.\n`
  );
}

main();
