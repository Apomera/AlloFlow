#!/usr/bin/env node
'use strict';

// Builder for the AP Physics C: Electricity and Magnetism Independent Foundation Pilot Pack
// (ap-physics-c-em-foundation-pilot, 1.0.0-internal-preview — Revised Fall 2024/2025/2026 6-Unit Calculus CED, Units 8-13)
// and its companion Native Learning Library (ap-physics-c-em-foundation-pilot-learning-library).
// 100% original calculus-based E&M items (0 duplicates vs AP Physics 2), lessons, diagrams, study layers, and 4 unscored FRQ workshops.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  PHYS_C_EM_UNITS,
  PHYS_C_EM_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyPhysCEmMath,
} = require('./ap_physics_c_em_blueprint.cjs');
const { PHYS_C_EM_CHAPTER_SPECS, buildPhysCEmDiagrams } = require('./ap_physics_c_em_lessons.cjs');
const { buildPhysCEmStudyLayers } = require('./ap_physics_c_em_study_layers.cjs');
const { PHYS_C_EM_ITEMS_U8_U9 } = require('./ap_physics_c_em_items_u8_u9.cjs');
const { PHYS_C_EM_ITEMS_U10_U11 } = require('./ap_physics_c_em_items_u10_u11.cjs');
const { PHYS_C_EM_ITEMS_U12_U13 } = require('./ap_physics_c_em_items_u12_u13.cjs');
const { PHYS_C_EM_ITEMS_DEEPENING_U8_U10 } = require('./ap_physics_c_em_items_deepening_u8_u10.cjs');
const { PHYS_C_EM_ITEMS_DEEPENING_U11_U13 } = require('./ap_physics_c_em_items_deepening_u11_u13.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = 'ap-physics-c-em-foundation-pilot';
const LIBRARY_ID = 'ap-physics-c-em-foundation-pilot-learning-library';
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
    listBlock(`${sectionId}-b3`, 'Worked Calculus E&M Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and Common Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'Electromagnetism Model and Limiting-Case Matrix',
      ['E&M Scenario', 'Valid Calculus Method / Result', 'Boundary or Trap to Avoid'],
      sec.dataRows
    ),
    listBlock(`${sectionId}-b7`, 'Active Recall and FRQ Derivation Prompts', sec.retrieval),
    paragraphBlock(`${sectionId}-b8`, `Exam Transfer Heuristic: ${sec.transfer}`, 'Exam Transfer Heuristic:'),
  ];
}

function rotateKey(answer, distractors, targetIdx) {
  const choices = [];
  const d = distractors.slice();
  let di = 0;
  for (let i = 0; i < 4; i += 1) {
    if (i === targetIdx) choices.push(answer);
    else {
      choices.push(d[di]);
      di += 1;
    }
  }
  return choices;
}

function buildChoiceRationales(answer, distractors, rationale, wrongReasons, targetIdx) {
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
  const mathChecks = verifyPhysCEmMath();
  if (mathChecks.length < 99) {
    throw new Error(`Expected >= 99 verified AP Physics C: E&M routines, got ${mathChecks.length}.`);
  }

  // 1. Build 6 Chapters (Units 8-13) x 3 rich sections = 18 sections, 18 balanced inline KCs
  const sectionByKey = new Map();
  let kcIndex = 0;
  const chapters = PHYS_C_EM_CHAPTER_SPECS.map((spec) => {
    const unit = PHYS_C_EM_UNITS[spec.unit - 8];
    const chapterId = `ap-physc-em-ch-${String(spec.unit).padStart(2, '0')}`;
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
          headers: ['E&M Scenario', 'Valid Calculus Method / Result', 'Boundary or Trap to Avoid'],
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

  const { diagrams, diagramPlacements } = buildPhysCEmDiagrams(chapters);

  // 2. Build Objective Catalog (28 official AP Physics C: E&M revised CED topics 8.1-13.6)
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = TOPIC_SPECS.map((t) => {
    const unit = PHYS_C_EM_UNITS[t.unit - 8];
    const chapter = chapters[t.unit - 8];
    const sec = sectionByKey.get(`${t.unit}:${t.sec}`);
    const obj = {
      id: `ap-physc-em-obj-${t.id.replace('.', '-')}`,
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

  // 3. Build 320 Original Calculus-Based Items with exact 80/80/80/80 A-D answer balance
  const rawItems = [
    ...PHYS_C_EM_ITEMS_U8_U9,
    ...PHYS_C_EM_ITEMS_U10_U11,
    ...PHYS_C_EM_ITEMS_U12_U13,
    ...PHYS_C_EM_ITEMS_DEEPENING_U8_U10,
    ...PHYS_C_EM_ITEMS_DEEPENING_U11_U13,
  ];
  if (rawItems.length !== 320) {
    throw new Error(`Expected 320 AP Physics C: E&M items, got ${rawItems.length}.`);
  }

  const KEY_PATTERN = [0, 2, 1, 3, 2, 0, 3, 1, 1, 3, 0, 2, 3, 1, 2, 0, 0, 3, 2, 1];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = PHYS_C_EM_UNITS[raw.unit - 8];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown AP Physics C: E&M unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.answer, raw.distractors, raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `ap-physc-em-u${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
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

  // 4. Build 44 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = PHYS_C_EM_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `ap-physc-em-bank-${String(bankNum).padStart(2, '0')}`,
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
  const domains = PHYS_C_EM_UNITS.map((u) => ({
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
  const studyLayers = buildPhysCEmStudyLayers(chapters, items);

  // 7. Assemble Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: 'AP Physics C: Electricity and Magnetism Independent Foundation Pilot',
    shortTitle: 'AP Physics C: E&M',
    category: 'AP Sciences',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    disclaimer: 'Unofficial independent AP Physics C: Electricity and Magnetism foundation practice pack created natively for educational preparation. Not affiliated with, sponsored by, or endorsed by the College Board or AP.',
    officialBlueprintUrl: CED_URL,
    officialCourseUrl: COURSE_URL,
    officialExamUrl: EXAM_URL,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: './test_prep/ap_physics_c_em_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_physics_c_em_foundation_pilot_qa.json',
    domains,
    sections,
    items,
    blueprint: {
      examName: 'AP Physics C: Electricity and Magnetism',
      cedLabel: 'AP Physics C: Electricity and Magnetism Course and Exam Description, Effective Fall 2024 (6 Calculus Units, Units 8-13)',
      officialBlueprintUrl: CED_URL,
      officialCourseUrl: COURSE_URL,
      officialExamUrl: EXAM_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'AP Physics C: Electricity and Magnetism Course and Exam Description, Effective Fall 2024 (Units 8-13)',
        url: CED_URL,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Public framework topic numbering only across revised Units 8-13 (28 official calculus-based E&M topics); no CED prose or official questions are reproduced.',
      },
      sciencePractices: PHYS_C_EM_PRACTICES,
      learningObjectiveCatalog,
      verifiedMathRoutineCount: mathChecks.length,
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
      requiredReviewers: ['AP Physics C: E&M Subject-Matter Expert', 'Accessibility Reviewer', 'Rights/Policy Reviewer'],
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
    title: 'AP Physics C: Electricity and Magnetism Native Learning Library',
    shortTitle: 'AP Physics C: E&M Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: 'AP Physics C: Electricity and Magnetism',
      officialBlueprintUrl: CED_URL,
      officialCourseUrl: COURSE_URL,
      officialExamUrl: EXAM_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      unitCount: 6,
      sectionCount: 18,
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

  const packOut = path.join(root, 'test_prep', 'ap_physics_c_em_foundation_pilot.json');
  const libOut = path.join(root, 'test_prep', 'ap_physics_c_em_foundation_pilot_learning_library.json');
  writeGeneratedFile(packOut, `${JSON.stringify(pack, null, 2)}\n`);
  writeGeneratedFile(libOut, `${JSON.stringify(library, null, 2)}\n`);

  console.log(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items across ${domains.length} revised calculus units (Units 8-13, ${OFFICIAL_TOPIC_IDS.length} official topics), ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ${mathChecks.length} verified calculus-E&M routines.`
  );
}

main();
