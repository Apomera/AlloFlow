#!/usr/bin/env node
'use strict';

// Builder for the AP Seminar Independent Foundation Pilot Pack
// (ap-seminar-foundation-pilot, 1.0.0-internal-preview — 5 Official QUEST Big Ideas / Units, 15 Topics 1.1-5.3)
// and its companion Native Learning Library (ap-seminar-foundation-pilot-learning-library).
// 100% original inquiry, argument analysis, credibility, synthesis, and presentation items (0 duplicates vs AP English Language),
// 5 chapters (15 sections), and 5 unscored EOC & Performance Task workshops.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  SEMINAR_UNITS,
  SEMINAR_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifySeminarFrameworks,
} = require('./ap_seminar_blueprint.cjs');
const { SEMINAR_CHAPTER_SPECS, buildSeminarDiagrams } = require('./ap_seminar_lessons.cjs');
const { buildSeminarStudyLayers } = require('./ap_seminar_study_layers.cjs');
const { SEMINAR_ITEMS_U1_U2 } = require('./ap_seminar_items_u1_u2.cjs');
const { SEMINAR_ITEMS_U3_U4 } = require('./ap_seminar_items_u3_u4.cjs');
const { SEMINAR_ITEMS_U5 } = require('./ap_seminar_items_u5.cjs');
const { SEMINAR_ITEMS_DEEPENING } = require('./ap_seminar_items_deepening.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = 'ap-seminar-foundation-pilot';
const LIBRARY_ID = 'ap-seminar-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const LAST_VERIFIED_AT = '2026-11-27';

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
    listBlock(`${sectionId}-b3`, 'Worked AP Seminar Inquiry & Analysis Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and Common Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'QUEST Inquiry, Evaluation, and Synthesis Matrix',
      ['Research Context', 'High-Rigor Standard', 'Pitfall to Avoid'],
      sec.dataRows
    ),
    listBlock(`${sectionId}-b7`, 'Active Recall and EOC / Performance Task Prompts', sec.retrieval),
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
  const frameworkChecks = verifySeminarFrameworks();

  // 1. Build 5 Chapters (QUEST Big Ideas) x 3 rich sections = 15 sections, 15 balanced inline KCs
  const sectionByKey = new Map();
  let kcIndex = 0;
  const chapters = SEMINAR_CHAPTER_SPECS.map((spec) => {
    const unit = SEMINAR_UNITS[spec.unit - 1];
    const chapterId = `ap-sem-ch-${String(spec.unit).padStart(2, '0')}`;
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
          headers: ['Research Context', 'High-Rigor Standard', 'Pitfall to Avoid'],
          rows: sec.dataRows,
        },
        references: refs,
      };
      sectionByKey.set(`${spec.unit}:${sIdx}`, record);
      return record;
    });

    const knowledgeChecks = spec.sections.map((sec, sIdx) => {
      const ck = sec.check;
      const targetIdx = kcIndex % 4;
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

  const { diagrams, diagramPlacements } = buildSeminarDiagrams(chapters);

  // 2. Build Objective Catalog (15 official QUEST topics 1.1-5.3)
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = TOPIC_SPECS.map((t) => {
    const unit = SEMINAR_UNITS[t.unit - 1];
    const chapter = chapters[t.unit - 1];
    const sec = sectionByKey.get(`${t.unit}:${t.sec}`);
    const obj = {
      id: `ap-sem-obj-${t.id.replace('.', '-')}`,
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

  // 3. Build 300 Original Items with exact 75/75/75/75 A-D balance (preserving existing 200 IDs)
  const rawItems = [
    ...SEMINAR_ITEMS_U1_U2,
    ...SEMINAR_ITEMS_U3_U4,
    ...SEMINAR_ITEMS_U5,
    ...SEMINAR_ITEMS_DEEPENING,
  ];
  if (rawItems.length !== 300) {
    throw new Error(`Expected 300 AP Seminar items, got ${rawItems.length}.`);
  }

  const KEY_PATTERN = [0, 2, 1, 3, 2, 0, 3, 1, 1, 3, 0, 2, 3, 1, 2, 0, 0, 3, 2, 1];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = SEMINAR_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown AP Seminar unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `ap-sem-u${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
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

  // 4. Build 40 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = SEMINAR_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `ap-sem-bank-${String(bankNum).padStart(2, '0')}`,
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
  const domains = SEMINAR_UNITS.map((u) => ({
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
  const studyLayers = buildSeminarStudyLayers(chapters, items);

  // 7. Assemble Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: 'AP Seminar Independent Foundation Pilot',
    shortTitle: 'AP Seminar',
    category: 'AP Capstone & English',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    disclaimer: 'Unofficial independent AP Seminar foundation practice pack created natively for educational preparation. Not affiliated with, sponsored by, or endorsed by the College Board or AP.',
    officialBlueprintUrl: CED_URL,
    officialCourseUrl: COURSE_URL,
    officialExamUrl: EXAM_URL,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: './test_prep/ap_seminar_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_seminar_foundation_pilot_qa.json',
    domains,
    sections,
    items,
    blueprint: {
      examName: 'AP Seminar',
      cedLabel: 'AP Seminar Course and Exam Description (5 Official QUEST Big Ideas / Units, 15 Enduring-Understanding Topics 1.1-5.3)',
      officialBlueprintUrl: CED_URL,
      officialCourseUrl: COURSE_URL,
      officialExamUrl: EXAM_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'AP Seminar Course and Exam Description (5 QUEST Big Ideas, 15 Topics)',
        url: CED_URL,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Public QUEST Big Idea and topic numbering only across Units 1-5 (15 topics); no CED prose or official questions are reproduced.',
      },
      questBigIdeas: SEMINAR_PRACTICES,
      learningObjectiveCatalog,
      verifiedFrameworkCheckCount: frameworkChecks.length,
    },
    sourceCatalog: PUBLIC_SOURCES,
    rightsPolicy: {
      secureCollegeBoardContentUsed: false,
      copiedOrRephrasedCollegeBoardQuestions: false,
      copiedCollegeBoardRubricText: false,
      originalAuthoringOnly: true,
    },
    expertReviewGate: {
      status: 'pending',
      releaseBlocked: true,
      requiredReviewers: ['AP Seminar / Capstone Subject-Matter Expert', 'Accessibility Reviewer', 'Rights/Policy Reviewer'],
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

  // 8. Assemble Learning Library JSON
  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    title: 'AP Seminar Native Learning Library',
    shortTitle: 'AP Seminar Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: 'AP Seminar',
      officialBlueprintUrl: CED_URL,
      officialCourseUrl: COURSE_URL,
      officialExamUrl: EXAM_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      unitCount: 5,
      sectionCount: 15,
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

  const packOut = path.join(root, 'test_prep', 'ap_seminar_foundation_pilot.json');
  const libOut = path.join(root, 'test_prep', 'ap_seminar_foundation_pilot_learning_library.json');
  writeGeneratedFile(packOut, `${JSON.stringify(pack, null, 2)}\n`);
  writeGeneratedFile(libOut, `${JSON.stringify(library, null, 2)}\n`);

  console.log(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items across ${domains.length} QUEST units (${OFFICIAL_TOPIC_IDS.length} topics 1.1-5.3), ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ${studyLayers.constructedResponseWorkshops.length} EOC/PT workshops.`
  );
}

main();
