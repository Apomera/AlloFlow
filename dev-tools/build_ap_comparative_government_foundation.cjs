#!/usr/bin/env node
'use strict';

// Builder for the AP Comparative Government and Politics Independent Foundation Pilot Pack
// (ap-comparative-government-foundation-pilot, 1.0.0-internal-preview — 5 Official CED Units across 6 Core Countries)
// and its companion Native Learning Library (ap-comparative-government-foundation-pilot-learning-library).
// 100% original comparative items (0 duplicates vs AP U.S. Government), lessons, 6-country matrix diagram,
// study layers, 24 verified quantitative comparative-data routines, and 4 unscored official-type FRQ workshops.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  CORE_COUNTRIES,
  COMP_GOV_UNITS,
  COMP_GOV_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyCompGovQuant,
} = require('./ap_comparative_government_blueprint.cjs');
const { COMP_GOV_CHAPTER_SPECS, buildCompGovDiagrams } = require('./ap_comparative_government_lessons.cjs');
const { buildCompGovStudyLayers } = require('./ap_comparative_government_study_layers.cjs');
const { COMP_GOV_ITEMS_U1_U2 } = require('./ap_comparative_government_items_u1_u2.cjs');
const { COMP_GOV_ITEMS_U3_U4 } = require('./ap_comparative_government_items_u3_u4.cjs');
const { COMP_GOV_ITEMS_U5 } = require('./ap_comparative_government_items_u5.cjs');
const { COMP_GOV_ITEMS_DEEPENING_U1_U3 } = require('./ap_comparative_government_items_deepening_u1_u3.cjs');
const { COMP_GOV_ITEMS_DEEPENING_U4_U5 } = require('./ap_comparative_government_items_deepening_u4_u5.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = 'ap-comparative-government-foundation-pilot';
const LIBRARY_ID = 'ap-comparative-government-foundation-pilot-learning-library';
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
    listBlock(`${sectionId}-b3`, 'Core Country Comparative Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and Common Country Mix-Ups', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'Six-Country Comparative Evidence Matrix',
      ['Comparative Dimension', 'Core Country Pattern / Mechanism', 'Critical Boundary or Trap'],
      sec.dataRows
    ),
    listBlock(`${sectionId}-b7`, 'Active Recall and Comparative FRQ Prompts', sec.retrieval),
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
  const quantChecks = verifyCompGovQuant();
  if (quantChecks.length < 40) {
    throw new Error(`Expected >= 40 verified AP Comparative Government quantitative routines, got ${quantChecks.length}.`);
  }

  // 1. Build 5 Chapters x 3 rich sections = 15 sections, 15 balanced inline KCs
  const sectionByKey = new Map();
  let kcIndex = 0;
  const chapters = COMP_GOV_CHAPTER_SPECS.map((spec) => {
    const unit = COMP_GOV_UNITS[spec.unit - 1];
    const chapterId = `ap-comp-gov-ch-${String(spec.unit).padStart(2, '0')}`;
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
          headers: ['Comparative Dimension', 'Core Country Pattern / Mechanism', 'Critical Boundary or Trap'],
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

  const { diagrams, diagramPlacements } = buildCompGovDiagrams(chapters);

  // 2. Build Objective Catalog (43 official AP Comparative Government CED topics 1.1-5.9)
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = TOPIC_SPECS.map((t) => {
    const unit = COMP_GOV_UNITS[t.unit - 1];
    const chapter = chapters[t.unit - 1];
    const sec = sectionByKey.get(`${t.unit}:${t.sec}`);
    const obj = {
      id: `ap-comp-gov-obj-${t.id.replace('.', '-')}`,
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

  // 3. Build 300 Original Items with exact 75/75/75/75 A-D answer balance
  const rawItems = [
    ...COMP_GOV_ITEMS_U1_U2,
    ...COMP_GOV_ITEMS_U3_U4,
    ...COMP_GOV_ITEMS_U5,
    ...COMP_GOV_ITEMS_DEEPENING_U1_U3,
    ...COMP_GOV_ITEMS_DEEPENING_U4_U5,
  ];
  if (rawItems.length !== 300) {
    throw new Error(`Expected 300 AP Comparative Government items, got ${rawItems.length}.`);
  }

  const KEY_PATTERN = [0, 2, 1, 3, 2, 0, 3, 1, 1, 3, 0, 2, 3, 1, 2, 0, 0, 3, 2, 1];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = COMP_GOV_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown AP Comp Gov unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.answer, raw.distractors, raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `ap-comp-gov-u${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
    return {
      id,
      templateVersion: 1,
      itemSchemaVersion: 2,
      type: 'single-choice',
      domainId: unit.id,
      unitId: unit.id,
      topicIds: [raw.topicId],
      coreCountries: raw.countries,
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
    const primaryUnit = COMP_GOV_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `ap-comp-gov-bank-${String(bankNum).padStart(2, '0')}`,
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
  const domains = COMP_GOV_UNITS.map((u) => ({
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
  const studyLayers = buildCompGovStudyLayers(chapters, items);

  // 7. Assemble Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: 'AP Comparative Government and Politics Independent Foundation Pilot',
    shortTitle: 'AP Comparative Gov',
    category: 'AP History & Social Sciences',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    disclaimer: 'Unofficial independent AP Comparative Government and Politics foundation practice pack created natively for educational preparation. Not affiliated with, sponsored by, or endorsed by the College Board or AP.',
    officialBlueprintUrl: CED_URL,
    officialCourseUrl: COURSE_URL,
    officialExamUrl: EXAM_URL,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: './test_prep/ap_comparative_government_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/ap_comparative_government_foundation_pilot_qa.json',
    domains,
    sections,
    items,
    blueprint: {
      examName: 'AP Comparative Government and Politics',
      cedLabel: 'AP Comparative Government and Politics Course and Exam Description (5 Units, 6 Core Countries)',
      officialBlueprintUrl: CED_URL,
      officialCourseUrl: COURSE_URL,
      officialExamUrl: EXAM_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      coreCountries: CORE_COUNTRIES,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'AP Comparative Government and Politics Course and Exam Description (Units 1-5)',
        url: CED_URL,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Public framework topic numbering only across Units 1-5 (43 official Comparative Government topics); no CED prose or official questions are reproduced.',
      },
      disciplinaryPractices: COMP_GOV_PRACTICES,
      learningObjectiveCatalog,
      verifiedQuantitativeRoutineCount: quantChecks.length,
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
      requiredReviewers: ['AP Comparative Government Subject-Matter Expert', 'Accessibility Reviewer', 'Rights/Policy Reviewer'],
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
    title: 'AP Comparative Government and Politics Native Learning Library',
    shortTitle: 'AP Comparative Gov Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: 'AP Comparative Government and Politics',
      officialBlueprintUrl: CED_URL,
      officialCourseUrl: COURSE_URL,
      officialExamUrl: EXAM_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      coreCountries: CORE_COUNTRIES,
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

  const packOut = path.join(root, 'test_prep', 'ap_comparative_government_foundation_pilot.json');
  const libOut = path.join(root, 'test_prep', 'ap_comparative_government_foundation_pilot_learning_library.json');
  writeGeneratedFile(packOut, `${JSON.stringify(pack, null, 2)}\n`);
  writeGeneratedFile(libOut, `${JSON.stringify(library, null, 2)}\n`);

  console.log(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items across ${domains.length} units (${OFFICIAL_TOPIC_IDS.length} official topics, 6 core countries), ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ${quantChecks.length} verified quantitative comparative-data routines.`
  );
}

main();
