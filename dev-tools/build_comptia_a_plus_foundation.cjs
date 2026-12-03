#!/usr/bin/env node
'use strict';

// Builder for CompTIA A+ Core 1 & Core 2 Independent Foundation Pilot Pack (comptia-a-plus-foundation-pilot)
// and its companion Native Learning Library (comptia-a-plus-foundation-pilot-learning-library).
// 220 original text-accessible items (Core 1 = 110, Core 2 = 110), exact [55,55,55,55] A-D balance,
// 44 five-item banks, >= 40 Node-verified IT/hardware/networking/OS routines.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  COMPTIA_APLUS_URL,
  COMPTIA_OBJECTIVES_URL,
  APLUS_UNITS,
  APLUS_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyAplusCoreRoutines,
} = require('./comptia_a_plus_blueprint.cjs');
const { APLUS_CHAPTER_SPECS, buildAplusDiagrams } = require('./comptia_a_plus_lessons.cjs');
const { buildAplusStudyLayers } = require('./comptia_a_plus_study_layers.cjs');
const { APLUS_ITEMS_CORE1 } = require('./comptia_a_plus_items_core1.cjs');
const { APLUS_ITEMS_CORE2 } = require('./comptia_a_plus_items_core2.cjs');
const { APLUS_ITEMS_WAVE2_CORE1 } = require('./comptia_a_plus_items_wave2_core1.cjs');
const { APLUS_ITEMS_WAVE2_CORE2 } = require('./comptia_a_plus_items_wave2_core2.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = 'comptia-a-plus-foundation-pilot';
const LIBRARY_ID = 'comptia-a-plus-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const LAST_VERIFIED_AT = '2026-12-01';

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
    listBlock(`${sectionId}-b3`, 'Worked CompTIA A+ Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and Common Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'CompTIA A+ Decision Matrix and Field Troubleshooting Reference',
      ['Concept / Task', 'Valid Standard or Rule', 'High-Yield Trap to Avoid'],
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
  const coreChecks = verifyAplusCoreRoutines();

  // 1. Build 5 Chapters x 4 sections = 20 sections, 20 balanced [5,5,5,5] inline KCs
  const sectionByKey = new Map();
  const KC_PATTERN_20 = [0, 3, 1, 2, 1, 0, 2, 3, 2, 1, 3, 0, 3, 2, 0, 1, 0, 2, 3, 1];
  let kcIndex = 0;

  const chapters = APLUS_CHAPTER_SPECS.map((spec) => {
    const unit = APLUS_UNITS[spec.unit - 1];
    const chapterId = `aplus-ch-${String(spec.unit).padStart(2, '0')}`;
    const refs = unitReferences(spec.unit);
    const sections = spec.sections.map((sec, sIdx) => {
      const secId = `${chapterId}-sec-${String(sIdx + 1).padStart(2, '0')}`;
      const record = {
        id: secId,
        chapterId,
        domainId: unit.id,
        unitId: unit.id,
        heading: sec.heading,
        title: sec.heading,
        keyTerms: sec.keyTerms,
        content: sec.content,
        contentBlocks: buildSectionBlocks(secId, sec),
        examples: sec.examples,
        nonExamples: sec.nonExamples,
        misconception: sec.misconception,
        retrievalPrompts: sec.retrieval,
        transferCue: sec.transfer,
        workedDataExample: {
          headers: ['Concept / Task', 'Valid Standard or Rule', 'High-Yield Trap to Avoid'],
          rows: sec.dataRows,
        },
        references: refs,
      };
      sectionByKey.set(`${spec.unit}:${sIdx}`, record);
      return record;
    });

    const knowledgeChecks = spec.sections.map((sec, sIdx) => {
      const ck = sec.check;
      const targetIdx = KC_PATTERN_20[kcIndex];
      kcIndex += 1;
      const answer = ck.choices[ck.answerIndex];
      const distractors = ck.choices.filter((_, idx) => idx !== ck.answerIndex);
      const rotated = rotateKey(answer, distractors, targetIdx);
      return {
        id: `${chapterId}-check-${String(sIdx + 1).padStart(2, '0')}`,
        chapterId,
        sectionId: sections[sIdx].id,
        domainId: unit.id,
        unitId: unit.id,
        prompt: ck.prompt,
        choices: rotated,
        answerIndex: targetIdx,
        rationale: ck.rationale,
        references: refs,
      };
    });

    return {
      id: chapterId,
      domainId: unit.id,
      unitId: unit.id,
      unitNumber: unit.unitNumber,
      title: unit.label,
      shortTitle: unit.shortLabel,
      summary: spec.summary,
      objective: spec.objective,
      officialWeightRange: `${unit.officialWeightMin}%-${unit.officialWeightMax}%`,
      foundationPrototype: true,
      sections,
      knowledgeChecks,
      references: refs,
    };
  });

  const { diagrams, diagramPlacements } = buildAplusDiagrams(chapters);

  // 2. Build Objective Catalog (20 A+ Core 1 & Core 2 topics)
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = TOPIC_SPECS.map((t) => {
    const unit = APLUS_UNITS[t.unit - 1];
    const chapter = chapters[t.unit - 1];
    const sec = sectionByKey.get(`${t.unit}:${t.sec}`);
    const obj = {
      id: `aplus-obj-${t.id.replace('.', '-')}`,
      topicId: t.id,
      domainId: unit.id,
      unitId: unit.id,
      label: `Topic ${t.id}: ${t.label}`,
      chapterId: chapter.id,
      sectionId: sec.id,
      sectionLabel: sec.heading,
      practiceIds: t.practices,
      status: 'internal-remediation-route',
      releaseEligible: false,
    };
    objectiveByTopicId.set(t.id, obj);
    return obj;
  });

  // 3. Build 320 Original Items (Core 1 = 160 + Core 2 = 160) preserving 220 original IDs/keys verbatim, exact [80,80,80,80] A-D balance
  const rawItems = [...APLUS_ITEMS_CORE1, ...APLUS_ITEMS_CORE2, ...APLUS_ITEMS_WAVE2_CORE1, ...APLUS_ITEMS_WAVE2_CORE2];
  if (rawItems.length !== 320) {
    throw new Error(`Expected 320 CompTIA A+ items, got ${rawItems.length}.`);
  }

  let itemMathChecks = 0;
  const KEY_PATTERN = [3, 2, 1, 0, 2, 1, 3, 2, 0, 3, 1, 0, 2, 0, 3, 1, 3, 2, 1, 0];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = APLUS_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown CompTIA A+ unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    if (typeof raw.mathCheck === 'function') {
      raw.mathCheck();
      itemMathChecks += 1;
    }
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `aplus-d${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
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
  if (totalVerifiedRoutines < 80) {
    throw new Error(`Expected >= 80 verified CompTIA A+ technical/math routines, got ${totalVerifiedRoutines}.`);
  }

  // 4. Build 64 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = APLUS_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `aplus-bank-${String(bankNum).padStart(2, '0')}`,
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
  const domains = APLUS_UNITS.map((u) => ({
    id: u.id,
    label: u.label,
    shortLabel: u.shortLabel,
    unitNumber: u.unitNumber,
    weight: u.weight,
    officialWeightMin: u.officialWeightMin,
    officialWeightMax: u.officialWeightMax,
    itemCount: domainCounts[u.id] || 0,
  }));

  // 6. Study Layers
  const studyLayers = buildAplusStudyLayers(chapters, items);

  // 7. Assemble Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: 'CompTIA A+ Core 1 & Core 2 Independent Foundation Pilot',
    shortTitle: 'CompTIA A+',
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
    disclaimer: 'Unofficial independent CompTIA A+ Core 1 and Core 2 foundation practice pack created natively for IT support certification preparation. CompTIA and CompTIA A+ are registered trademarks of the Computing Technology Industry Association (CompTIA), which is not affiliated with, sponsoring, or endorsing this resource; scores are not official or predictive.',
    officialBlueprintUrl: COMPTIA_OBJECTIVES_URL,
    officialCourseUrl: COMPTIA_APLUS_URL,
    officialExamUrl: COMPTIA_APLUS_URL,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: './test_prep/comptia_a_plus_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/comptia_a_plus_foundation_pilot_qa.json',
    domains,
    sections,
    items,
    blueprint: {
      examName: 'CompTIA A+ Core 1 & Core 2 IT Support Certification',
      cedLabel: 'CompTIA A+ Core 1 & Core 2 Public Objective Blueprint (5 Unified Domains, 20 Topics)',
      officialBlueprintUrl: COMPTIA_OBJECTIVES_URL,
      officialCourseUrl: COMPTIA_APLUS_URL,
      officialExamUrl: COMPTIA_APLUS_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'CompTIA A+ Public Exam Objectives Overview (Core 1 = 110 items, Core 2 = 110 items; 20 Topics)',
        url: COMPTIA_OBJECTIVES_URL,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Public CompTIA A+ objective structure only; zero official CompTIA questions or PBQ items are reproduced.',
      },
      practices: APLUS_PRACTICES,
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
      requiredReviewers: ['CompTIA A+ / Enterprise IT Support Specialist', 'Accessibility Reviewer', 'Rights/Policy Reviewer'],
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

  // 8. Assemble Native Learning Library JSON
  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    title: 'CompTIA A+ Core 1 & Core 2 Independent Native Learning Library',
    shortTitle: 'CompTIA A+ Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: 'CompTIA A+ Core 1 & Core 2 IT Support Certification',
      officialBlueprintUrl: COMPTIA_OBJECTIVES_URL,
      officialCourseUrl: COMPTIA_APLUS_URL,
      officialExamUrl: COMPTIA_APLUS_URL,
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

  const packPath = path.join(root, 'test_prep', 'comptia_a_plus_foundation_pilot.json');
  const libraryPath = path.join(root, 'test_prep', 'comptia_a_plus_foundation_pilot_learning_library.json');
  writeGeneratedFile(packPath, JSON.stringify(pack, null, 2) + '\n');
  writeGeneratedFile(libraryPath, JSON.stringify(library, null, 2) + '\n');

  process.stdout.write(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items (Core1=160, Core2=160), ` +
    `${sections.length} banks, ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ` +
    `${totalVerifiedRoutines} verified CompTIA A+ technical/math routines.\n`
  );
}

main();
