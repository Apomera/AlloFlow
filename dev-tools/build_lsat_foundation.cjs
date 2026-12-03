#!/usr/bin/env node
'use strict';

// Builder for the LSAT Post-August 2024 Independent Foundation Pilot Pack (lsat-foundation-pilot)
// and its companion Native Learning Library (lsat-foundation-pilot-learning-library).
// 300 original text-accessible items (180 LR + 120 RC: LR Structure/Flaw 90, LR Assumptions/Eval 90,
// RC Single 75, RC Comparative 45; ZERO deprecated Logic Games / Analytical Reasoning items),
// exact [75,75,75,75] A-D balance, 60 five-item banks (batchSize: 5), >= 75 programmatically verified formal-logic routines.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  LSAT_OVERVIEW_URL,
  LSAT_ABOUT_URL,
  LSAT_LR_URL,
  LSAT_UNITS,
  LSAT_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyLsatCoreLogicRoutines,
} = require('./lsat_blueprint.cjs');
const { LSAT_CHAPTER_SPECS, buildLsatDiagrams } = require('./lsat_lessons.cjs');
const { buildLsatStudyLayers } = require('./lsat_study_layers.cjs');
const { LSAT_ITEMS_LR } = require('./lsat_items_lr.cjs');
const { LSAT_ITEMS_RC } = require('./lsat_items_rc.cjs');
const { LSAT_ITEMS_WAVE2_LR } = require('./lsat_items_wave2_lr.cjs');
const { LSAT_ITEMS_WAVE2_RC } = require('./lsat_items_wave2_rc.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = 'lsat-foundation-pilot';
const LIBRARY_ID = 'lsat-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const LAST_VERIFIED_AT = '2026-11-29';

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
    listBlock(`${sectionId}-b3`, 'Worked LSAT Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and Common Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'LSAT Reasoning Decision Matrix',
      ['Skill / Stem Family', 'Valid Deductive or Analytical Rule', 'Classic LSAT Trap to Avoid'],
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
  const coreLogicChecks = verifyLsatCoreLogicRoutines();

  // 1. Build 4 Chapters x 4 sections = 16 sections, 16 balanced [4,4,4,4] inline KCs
  const sectionByKey = new Map();
  const KC_PATTERN_16 = [3, 2, 1, 0, 2, 0, 3, 1, 1, 3, 0, 2, 0, 1, 2, 3];
  let kcIndex = 0;

  const chapters = LSAT_CHAPTER_SPECS.map((spec) => {
    const unit = LSAT_UNITS[spec.unit - 1];
    const chapterId = `lsat-ch-${String(spec.unit).padStart(2, '0')}`;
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
          headers: ['Skill / Stem Family', 'Valid Deductive or Analytical Rule', 'Classic LSAT Trap to Avoid'],
          rows: sec.dataRows,
        },
        references: refs,
      };
      sectionByKey.set(`${spec.unit}:${sIdx}`, record);
      return record;
    });

    const knowledgeChecks = spec.sections.map((sec, sIdx) => {
      const ck = sec.check;
      const targetIdx = KC_PATTERN_16[kcIndex % KC_PATTERN_16.length];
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

  const { diagrams, diagramPlacements } = buildLsatDiagrams(chapters);

  // 2. Build Objective Catalog (16 LSAT skill topics)
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = TOPIC_SPECS.map((t) => {
    const unit = LSAT_UNITS[t.unit - 1];
    const chapter = chapters[t.unit - 1];
    const sec = sectionByKey.get(`${t.unit}:${t.sec}`);
    const obj = {
      id: `lsat-obj-${t.id.replace('.', '-')}`,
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

  // 3. Build 300 Original Items preserving original 200 IDs/keys verbatim + Wave 2 100 items, exact [75,75,75,75] A-D balance
  const rawItems = [...LSAT_ITEMS_LR, ...LSAT_ITEMS_RC, ...LSAT_ITEMS_WAVE2_LR, ...LSAT_ITEMS_WAVE2_RC];
  if (rawItems.length !== 300) {
    throw new Error(`Expected 300 LSAT items, got ${rawItems.length}.`);
  }

  let itemLogicChecks = 0;
  const KEY_PATTERN = [3, 2, 1, 0, 2, 1, 3, 2, 0, 3, 1, 0, 2, 0, 3, 1, 3, 2, 1, 0];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = LSAT_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown LSAT unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    if (typeof raw.logicCheck === 'function') {
      raw.logicCheck();
      itemLogicChecks += 1;
    }
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `lsat-s${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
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

  const totalVerifiedLogicChecks = coreLogicChecks.length + itemLogicChecks;
  if (totalVerifiedLogicChecks < 75) {
    throw new Error(`Expected >= 75 verified LSAT formal-logic checks, got ${totalVerifiedLogicChecks}.`);
  }

  // 4. Build 60 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = LSAT_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `lsat-bank-${String(bankNum).padStart(2, '0')}`,
      title: `Practice Bank ${bankNum}: ${primaryUnit.shortLabel}`,
      domainId: primaryUnit.id,
      itemIds: chunk.map((it) => it.id),
    });
  }

  // 5. Build Domain Summaries
  const domainCounts = items.reduce((acc, it) => {
    acc[it.domainId] = (acc[it.domainId] || 0) + 1;
    return acc;
  }, {});
  const domains = LSAT_UNITS.map((u) => ({
    id: u.id,
    label: u.label,
    shortLabel: u.shortLabel,
    unitNumber: u.unitNumber,
    weight: u.weight,
    officialWeightMin: u.officialWeightMin,
    officialWeightMax: u.officialWeightMax,
    itemCount: domainCounts[u.id] || 0,
  }));

  // 6. Build Study Layers
  const studyLayers = buildLsatStudyLayers(chapters, items);

  // 7. Assemble Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: 'LSAT (Post-August 2024) Independent Foundation Pilot',
    shortTitle: 'LSAT (Post-Aug 2024)',
    category: 'Graduate & Professional Admissions',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    batchSize: 5,
    disclaimer: 'Unofficial independent LSAT (Post-August 2024 format: Logical Reasoning + Reading Comprehension, zero deprecated Logic Games) foundation practice pack created natively for legal-admissions preparation. LSAT is a registered trademark of the Law School Admission Council (LSAC), which is not affiliated with, sponsoring, or endorsing this resource; scores are not official or predictive.',
    officialBlueprintUrl: LSAT_ABOUT_URL,
    officialCourseUrl: LSAT_OVERVIEW_URL,
    officialExamUrl: LSAT_LR_URL,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: './test_prep/lsat_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/lsat_foundation_pilot_qa.json',
    domains,
    sections,
    items,
    blueprint: {
      examName: 'LSAT — Post-August 2024 Format',
      cedLabel: 'Post-August 2024 LSAT Blueprint (Two Scored LR + One Scored RC + Argumentative Writing; Zero Logic Games)',
      officialBlueprintUrl: LSAT_ABOUT_URL,
      officialCourseUrl: LSAT_OVERVIEW_URL,
      officialExamUrl: LSAT_LR_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'LSAC Public Post-August 2024 LSAT Structure (4 Skill Sections, 16 Skill Topics)',
        url: LSAT_ABOUT_URL,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Public LSAC post-August 2024 exam structure only (zero Analytical Reasoning / Logic Games); zero official LSAT items or passages are reproduced.',
      },
      practices: LSAT_PRACTICES,
      learningObjectiveCatalog,
      verifiedFormalLogicRoutineCount: totalVerifiedLogicChecks,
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
      requiredReviewers: ['Law School Admissions / Formal Logic Specialist', 'Accessibility Reviewer', 'Rights/Policy Reviewer'],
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
    title: 'LSAT (Post-August 2024) Independent Native Learning Library',
    shortTitle: 'LSAT Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: 'LSAT — Post-August 2024 Format',
      officialBlueprintUrl: LSAT_ABOUT_URL,
      officialCourseUrl: LSAT_OVERVIEW_URL,
      officialExamUrl: LSAT_LR_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      unitCount: 4,
      sectionCount: 16,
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

  const packPath = path.join(root, 'test_prep', 'lsat_foundation_pilot.json');
  const libraryPath = path.join(root, 'test_prep', 'lsat_foundation_pilot_learning_library.json');
  writeGeneratedFile(packPath, JSON.stringify(pack, null, 2) + '\n');
  writeGeneratedFile(libraryPath, JSON.stringify(library, null, 2) + '\n');

  process.stdout.write(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items (LR-Struct=90, LR-Assump=90, RC-Single=75, RC-Comp=45; 0 Logic Games), ` +
    `${sections.length} banks, ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ` +
    `${totalVerifiedLogicChecks} verified formal-logic checks.\n`
  );
}

main();
