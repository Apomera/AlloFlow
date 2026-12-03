#!/usr/bin/env node
'use strict';

// Builder for the DAT (Dental Admission Test) Independent Foundation Pilot Pack (dat-foundation-pilot)
// and its companion Native Learning Library (dat-foundation-pilot-learning-library).
// 320 original text-accessible items (70 Biology, 65 General Chemistry, 65 Organic Chemistry,
// 60 Reading Comprehension, 60 Quantitative Reasoning), exact [80,80,80,80] A-D balance,
// 64 five-item banks (batchSize: 5), >= 140 programmatically verified Chem/Bio/QR calculation routines.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  ADA_DAT_OVERVIEW_URL,
  ADA_DAT_PREPARE_URL,
  OPENSTAX_BIO_URL,
  DAT_UNITS,
  DAT_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyDatCoreRoutines,
} = require('./dat_blueprint.cjs');
const { DAT_CHAPTER_SPECS, buildDatDiagrams } = require('./dat_lessons.cjs');
const { buildDatStudyLayers } = require('./dat_study_layers.cjs');
const { DAT_ITEMS_SNS } = require('./dat_items_sns.cjs');
const { DAT_ITEMS_RC_QR } = require('./dat_items_rc_qr.cjs');
const { DAT_ITEMS_WAVE2_SNS } = require('./dat_items_wave2_sns.cjs');
const { DAT_ITEMS_WAVE2_RC_QR } = require('./dat_items_wave2_rc_qr.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = 'dat-foundation-pilot';
const LIBRARY_ID = 'dat-foundation-pilot-learning-library';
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
    listBlock(`${sectionId}-b3`, 'Worked DAT Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and Common Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'DAT Decision Matrix and Trap Reference',
      ['Concept / Mechanism', 'Valid Principle or Rule', 'High-Yield Trap to Avoid'],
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
  const coreChecks = verifyDatCoreRoutines();

  // 1. Build 5 Chapters x 4 sections = 20 sections, 20 balanced [5,5,5,5] inline KCs
  const sectionByKey = new Map();
  const KC_PATTERN_20 = [3, 2, 1, 0, 2, 1, 3, 2, 0, 3, 1, 0, 2, 0, 3, 1, 3, 2, 1, 0];
  let kcIndex = 0;

  const chapters = DAT_CHAPTER_SPECS.map((spec) => {
    const unit = DAT_UNITS[spec.unit - 1];
    const chapterId = `dat-ch-${String(spec.unit).padStart(2, '0')}`;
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
          headers: ['Concept / Mechanism', 'Valid Principle or Rule', 'High-Yield Trap to Avoid'],
          rows: sec.dataRows,
        },
        references: refs,
      };
      sectionByKey.set(`${spec.unit}:${sIdx}`, record);
      return record;
    });

    const knowledgeChecks = spec.sections.map((sec, sIdx) => {
      const ck = sec.check;
      const targetIdx = KC_PATTERN_20[kcIndex % KC_PATTERN_20.length];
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

  const { diagrams, diagramPlacements } = buildDatDiagrams(chapters);

  // 2. Build Objective Catalog (20 DAT skill topics)
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = TOPIC_SPECS.map((t) => {
    const unit = DAT_UNITS[t.unit - 1];
    const chapter = chapters[t.unit - 1];
    const sec = sectionByKey.get(`${t.unit}:${t.sec}`);
    const obj = {
      id: `dat-obj-${t.id.replace('.', '-')}`,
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

  // 3. Build 320 Original Items preserving original 220 IDs/keys verbatim + Wave 2 100 items, exact [80,80,80,80] A-D balance
  const rawItems = [...DAT_ITEMS_SNS, ...DAT_ITEMS_RC_QR, ...DAT_ITEMS_WAVE2_SNS, ...DAT_ITEMS_WAVE2_RC_QR];
  if (rawItems.length !== 320) {
    throw new Error(`Expected 320 DAT items, got ${rawItems.length}.`);
  }

  let itemMathChecks = 0;
  const KEY_PATTERN = [3, 2, 1, 0, 2, 1, 3, 2, 0, 3, 1, 0, 2, 0, 3, 1, 3, 2, 1, 0];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = DAT_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown DAT unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    if (typeof raw.mathCheck === 'function') {
      raw.mathCheck();
      itemMathChecks += 1;
    }
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `dat-d${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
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
  if (totalVerifiedRoutines < 140) {
    throw new Error(`Expected >= 140 verified DAT Chem/Bio/QR routines, got ${totalVerifiedRoutines}.`);
  }

  // 4. Build 64 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = DAT_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `dat-bank-${String(bankNum).padStart(2, '0')}`,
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
  const domains = DAT_UNITS.map((u) => ({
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
  const studyLayers = buildDatStudyLayers(chapters, items);

  // 7. Assemble Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: 'DAT (Dental Admission Test) Independent Foundation Pilot',
    shortTitle: 'DAT',
    category: 'Graduate & Professional Admissions',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    batchSize: 5,
    disclaimer: 'Unofficial independent DAT (Dental Admission Test) foundation practice pack created natively for pre-dental educational preparation. DAT is a registered trademark of the American Dental Association (ADA), which is not affiliated with, sponsoring, or endorsing this resource; visual Perceptual Ability (PAT) strategy is covered via text-accessible workshops, and scores are not official or predictive.',
    officialBlueprintUrl: ADA_DAT_OVERVIEW_URL,
    officialCourseUrl: ADA_DAT_PREPARE_URL,
    officialExamUrl: OPENSTAX_BIO_URL,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: './test_prep/dat_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/dat_foundation_pilot_qa.json',
    domains,
    sections,
    items,
    blueprint: {
      examName: 'DAT (Dental Admission Test)',
      cedLabel: 'ADA DAT Five Text-Accessible Domains (Bio, Gen Chem, Orgo, Reading Comp, Quantitative Reasoning) + PAT Strategy Workshop',
      officialBlueprintUrl: ADA_DAT_OVERVIEW_URL,
      officialCourseUrl: ADA_DAT_PREPARE_URL,
      officialExamUrl: OPENSTAX_BIO_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'ADA DAT Public Candidate Specifications (5 Text-Accessible Domains, 20 Skill Topics)',
        url: ADA_DAT_PREPARE_URL,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Public ADA DAT content outlines only; zero official ADA questions, passages, or PAT figures are reproduced.',
      },
      practices: DAT_PRACTICES,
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
      requiredReviewers: ['Dental Admissions / DAT Subject Specialist', 'Accessibility Reviewer', 'Rights/Policy Reviewer'],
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
    title: 'DAT Independent Native Learning Library',
    shortTitle: 'DAT Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: 'DAT (Dental Admission Test)',
      officialBlueprintUrl: ADA_DAT_OVERVIEW_URL,
      officialCourseUrl: ADA_DAT_PREPARE_URL,
      officialExamUrl: OPENSTAX_BIO_URL,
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

  const packPath = path.join(root, 'test_prep', 'dat_foundation_pilot.json');
  const libraryPath = path.join(root, 'test_prep', 'dat_foundation_pilot_learning_library.json');
  writeGeneratedFile(packPath, JSON.stringify(pack, null, 2) + '\n');
  writeGeneratedFile(libraryPath, JSON.stringify(library, null, 2) + '\n');

  process.stdout.write(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items (Bio=70, GC=65, OC=65, RC=60, QR=60), ` +
    `${sections.length} banks, ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ` +
    `${totalVerifiedRoutines} verified DAT Chem/Bio/QR routines.\n`
  );
}

main();
