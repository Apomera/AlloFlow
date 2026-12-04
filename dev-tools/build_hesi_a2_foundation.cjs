#!/usr/bin/env node
'use strict';

// Builder for HESI A2 Nursing Entrance Exam Independent Foundation Pilot (hesi-a2-foundation-pilot)
// and its companion Native Learning Library (canonical ap-native schema).
// 300 original text-accessible items across all 5 official HESI A2 domains (60 each),
// exact [75,75,75,75] A-D balance, 60 five-item banks, >= 120 Node-verified routines.
// Canonical ap-native outputs ONLY: <stem>.json, <stem>_learning_library.json (NO _pack/_items).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  HESI_A2_OVERVIEW_URL,
  OPENSTAX_AP_URL,
  MEDLINEPLUS_DRUG_INFO_URL,
  HESI_A2_UNITS,
  HESI_A2_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyHesiA2CoreRoutines,
} = require('./hesi_a2_blueprint.cjs');
const { HESI_A2_CHAPTER_SPECS, buildHesiA2Diagrams } = require('./hesi_a2_lessons.cjs');
const { buildHesiA2StudyLayers } = require('./hesi_a2_study_layers.cjs');
const { HESI_ITEMS_D1 } = require('./hesi_a2_items_d1_math.cjs');
const { HESI_ITEMS_D2 } = require('./hesi_a2_items_d2_reading.cjs');
const { HESI_ITEMS_D3 } = require('./hesi_a2_items_d3_vocab_grammar.cjs');
const { HESI_ITEMS_D4 } = require('./hesi_a2_items_d4_ap.cjs');
const { HESI_ITEMS_D5 } = require('./hesi_a2_items_d5_biochem.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = 'hesi-a2-foundation-pilot';
const LIBRARY_ID = 'hesi-a2-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const LAST_VERIFIED_AT = '2026-12-03';

function textRun(text, opts = {}) {
  return { text: String(text || ''), bold: Boolean(opts.bold), italic: Boolean(opts.italic) };
}

function paragraphBlock(id, text, boldPrefix) {
  const val = String(text || '');
  if (boldPrefix && val.startsWith(boldPrefix)) {
    return {
      id,
      type: 'paragraph',
      text: val,
      runs: [textRun(boldPrefix, { bold: true }), textRun(val.slice(boldPrefix.length))],
    };
  }
  return { id, type: 'paragraph', text: val, runs: [textRun(val)] };
}

function listBlock(id, heading, items) {
  return {
    id,
    type: 'list',
    heading,
    items: items.map((itemText, idx) => ({
      id: `${id}-item-${idx + 1}`,
      text: String(itemText),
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
    listBlock(`${sectionId}-b3`, 'Worked HESI A2 Clinical & Academic Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and High-Frequency HESI A2 Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'HESI A2 Nursing-Entrance Quick-Decision Matrix',
      ['Concept / Rule', 'Clinical & Academic Standard', 'Exam Trap to Avoid'],
      sec.dataRows
    ),
    listBlock(`${sectionId}-b7`, 'Active Retrieval Prompts', sec.retrieval),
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
      out.push(rationale);
    } else {
      const reason = String(wrongReasons[di] || '').replace(/^because\s+/i, '');
      out.push(`This option does not fit because ${reason.charAt(0).toLowerCase()}${reason.slice(1)}`);
      di += 1;
    }
  }
  return out;
}

function verifyAllHesiA2Routines() {
  const coreChecks = verifyHesiA2CoreRoutines();
  const rawItems = [...HESI_ITEMS_D1, ...HESI_ITEMS_D2, ...HESI_ITEMS_D3, ...HESI_ITEMS_D4, ...HESI_ITEMS_D5];
  const itemChecks = rawItems
    .filter((it) => typeof it.verify === 'function')
    .map((it) => ({
      topicId: it.topicId,
      label: it.prompt.slice(0, 70),
      ok: Boolean(it.verify()),
    }));
  return [...coreChecks, ...itemChecks];
}

function main() {
  const allRoutineChecks = verifyAllHesiA2Routines();
  const failedRoutines = allRoutineChecks.filter((r) => !r.ok);
  if (allRoutineChecks.length < 120) {
    throw new Error(`[HESI A2 builder] Expected >= 120 verified routines, got ${allRoutineChecks.length}.`);
  }
  if (failedRoutines.length > 0) {
    throw new Error(`[HESI A2 builder] ${failedRoutines.length} routine(s) failed: ${failedRoutines.map((f) => f.label).join(' | ')}`);
  }

  // 1. Build 5 Chapters x 4 sections = 20 sections, 20 balanced [5,5,5,5] inline KCs
  const sectionByKey = new Map();
  const KC_PATTERN_20 = [2, 0, 3, 1, 1, 2, 3, 0, 0, 3, 2, 1, 1, 3, 0, 2, 0, 2, 1, 3];
  let kcIndex = 0;

  const chapters = HESI_A2_CHAPTER_SPECS.map((spec) => {
    const unit = HESI_A2_UNITS[spec.unit - 1];
    const chapterId = `hesi-a2-ch-${String(spec.unit).padStart(2, '0')}`;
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
        contentComplete: true,
        contentBlocks: buildSectionBlocks(secId, sec),
        examples: sec.examples,
        nonExamples: sec.nonExamples,
        misconception: sec.misconception,
        commonMisconceptions: [sec.misconception],
        retrievalPrompts: sec.retrieval,
        transferCue: sec.transfer,
        transferMove: sec.transfer,
        workedDataExample: {
          headers: ['Concept / Rule', 'Clinical & Academic Standard', 'Exam Trap to Avoid'],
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
        type: 'single-choice',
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
      domain: unit.shortLabel,
      unitId: unit.id,
      unitNumber: unit.unitNumber,
      skillId: HESI_A2_PRACTICES[spec.unit - 1].id,
      title: unit.label,
      shortTitle: unit.shortLabel,
      summary: spec.summary,
      objective: spec.objective,
      objectives: [spec.objective],
      chapterTakeaways: spec.sections.map((s) => s.transfer),
      officialWeightRange: `${unit.officialWeightMin}%-${unit.officialWeightMax}%`,
      contentComplete: true,
      foundationPrototype: true,
      sections,
      knowledgeChecks,
      references: refs,
    };
  });

  const { diagrams, diagramPlacements } = buildHesiA2Diagrams(chapters);

  // 2. Build Objective Catalog (20 topics)
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = TOPIC_SPECS.map((t) => {
    const unit = HESI_A2_UNITS[t.unit - 1];
    const chapter = chapters[t.unit - 1];
    const sec = sectionByKey.get(`${t.unit}:${t.sec}`);
    const obj = {
      id: `hesi-a2-obj-${t.id.toLowerCase().replace('.', '-')}`,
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

  // 3. Build 300 Original Items ordered cleanly across Domains 1-5 (60 each)
  const rawItems = [
    ...HESI_ITEMS_D1,
    ...HESI_ITEMS_D2,
    ...HESI_ITEMS_D3,
    ...HESI_ITEMS_D4,
    ...HESI_ITEMS_D5,
  ];
  if (rawItems.length !== 300) {
    throw new Error(`[HESI A2 builder] Expected 300 HESI A2 items, got ${rawItems.length}.`);
  }

  const KEY_PATTERN = [2, 0, 3, 1, 1, 2, 3, 0, 0, 3, 2, 1, 1, 3, 0, 2, 0, 2, 1, 3];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = HESI_A2_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`[HESI A2 builder] Unknown unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `hesi-a2-d${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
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
      skillId: raw.practiceId,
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

  // 4. Build 60 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = HESI_A2_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `hesi-a2-bank-${String(bankNum).padStart(2, '0')}`,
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
  const domains = HESI_A2_UNITS.map((u) => ({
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
  const studyLayers = buildHesiA2StudyLayers(chapters, items);

  // 7. Assemble Canonical ap-native Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: 'HESI A2 Nursing Entrance Exam Independent Foundation Pilot',
    shortTitle: 'HESI A2',
    description:
      'An independently authored, 100% text-accessible 300-question HESI Admission Assessment (A2) nursing entrance foundation pilot spanning all 5 core academic domains (Mathematics 60, Reading Comprehension 60, Vocabulary & Grammar 60, Anatomy & Physiology 60, Biology & Chemistry Foundations 60; 20/20 topics), paired with a 5-chapter native learning library and 4 unscored nursing-entrance workshops.',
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
      'Independent, unofficial HESI Admission Assessment (A2) preparation material created natively for educational readiness. HESI and Evolve are registered trademarks of Elsevier Inc.; this resource is not affiliated with or endorsed by Elsevier / Evolve, zero proprietary or secure exam questions are reproduced, and practice results do not predict official nursing-school admission scores.',
    officialBlueprintUrl: HESI_A2_OVERVIEW_URL,
    officialCourseUrl: OPENSTAX_AP_URL,
    officialExamUrl: MEDLINEPLUS_DRUG_INFO_URL,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: './test_prep/hesi_a2_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/hesi_a2_foundation_pilot_qa.json',
    capabilities: {
      handsFreeContentCompatible: true,
    },
    domains,
    sections,
    items,
    blueprint: {
      examName: 'HESI Admission Assessment (A2) Nursing Entrance Exam (5 Core Domains)',
      cedLabel: 'HESI A2 5-Domain Academic Blueprint (60 items per domain; 20 Topics)',
      officialBlueprintUrl: HESI_A2_OVERVIEW_URL,
      officialCourseUrl: OPENSTAX_AP_URL,
      officialExamUrl: MEDLINEPLUS_DRUG_INFO_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'Public HESI A2 Subject Domains & OpenStax / NIH Pre-Nursing Academic Standards (20 Topics)',
        url: HESI_A2_OVERVIEW_URL,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Public academic subject outlines and peer-reviewed open science/clinical references only; zero proprietary Elsevier/Evolve items are used.',
      },
      practices: HESI_A2_PRACTICES,
      skills: HESI_A2_PRACTICES,
      learningObjectiveCatalog,
      verifiedMathRoutineCount: allRoutineChecks.length,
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
      requiredReviewers: ['Nurse Educator (MSN/DNP) Reviewer', 'Pre-Health Chemistry & Biology Specialist', 'Accessibility Reviewer'],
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
    title: 'HESI A2 Nursing Entrance Native Learning Library',
    shortTitle: 'HESI A2 Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: pack.blueprint.examName,
      officialBlueprintUrl: HESI_A2_OVERVIEW_URL,
      officialCourseUrl: OPENSTAX_AP_URL,
      officialExamUrl: MEDLINEPLUS_DRUG_INFO_URL,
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
    flashcards: studyLayers.flashcards,
    memoryAids: studyLayers.memoryAids,
    quickReference: studyLayers.quickReference,
    glossary: studyLayers.glossary,
    misconceptionRemediationPlaybooks: studyLayers.misconceptionRemediationPlaybooks,
    constructedResponseWorkshops: studyLayers.constructedResponseWorkshops,
    topicDiagnosticRoutes: studyLayers.topicDiagnosticRoutes,
    studySessionPlans: studyLayers.studySessionPlans,
    spacedReviewPlans: studyLayers.spacedReviewPlans,
    unitReviewRoutes: studyLayers.unitReviewRoutes,
    reviewLadders: studyLayers.reviewLadders,
    practiceForms: studyLayers.practiceForms,
    sourceCatalog: PUBLIC_SOURCES,
    rightsPolicy: pack.rightsPolicy,
    accessibility: {
      essentialVisualItems: 0,
      diagramsRequiredForComprehension: false,
      handsFreeContentCompatible: true,
    },
  };

  const packOut = path.join(root, 'test_prep', 'hesi_a2_foundation_pilot.json');
  const libOut = path.join(root, 'test_prep', 'hesi_a2_foundation_pilot_learning_library.json');
  writeGeneratedFile(packOut, `${JSON.stringify(pack, null, 2)}\n`);
  writeGeneratedFile(libOut, `${JSON.stringify(library, null, 2)}\n`);

  console.log(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items across ${domains.length} domains (${OFFICIAL_TOPIC_IDS.length} topics), ${chapters.length} chapters (20 sections), ${allRoutineChecks.length} verified HESI A2 routines, ${studyLayers.constructedResponseWorkshops.length} workshops.`
  );
}

if (require.main === module) {
  main();
}

module.exports = { verifyAllHesiA2Routines };
