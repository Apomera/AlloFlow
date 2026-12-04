#!/usr/bin/env node
'use strict';

// Builder for NHA CCMA (Certified Clinical Medical Assistant) Independent Foundation Pilot Pack
// (nha-ccma-foundation-pilot) and its companion Native Learning Library (canonical ap-native schema).
// 300 original text-accessible items across 5 blueprint chapters covering all 7 official NHA CCMA domains
// (Foundational/A&P=50, Clinical Patient Care=80, Phlebotomy=60, EKG=50, Coordination/Law/Admin=60),
// exact [75,75,75,75] A-D balance, 60 five-item banks, >= 80 Node-verified clinical/phlebotomy/ECG routines.
// Canonical ap-native outputs: <stem>.json, <stem>_learning_library.json (NO _pack/_items).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  NHA_CCMA_URL,
  OSHA_BBP_URL,
  CDC_CLIA_URL,
  CCMA_UNITS,
  CCMA_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyCcmaCoreRoutines,
} = require('./nha_ccma_blueprint.cjs');
const { CCMA_CHAPTER_SPECS, buildCcmaDiagrams } = require('./nha_ccma_lessons.cjs');
const { buildCcmaStudyLayers } = require('./nha_ccma_study_layers.cjs');
const { CCMA_ITEMS_FOUND_CLIN } = require('./nha_ccma_items_found_clin.cjs');
const { CCMA_ITEMS_DIAG_ADMIN } = require('./nha_ccma_items_diag_admin.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = 'nha-ccma-foundation-pilot';
const LIBRARY_ID = 'nha-ccma-foundation-pilot-learning-library';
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
    listBlock(`${sectionId}-b3`, 'Worked NHA CCMA Clinical & Office Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and Ambulatory Safety Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'NHA CCMA Clinical Protocol & Workflow Decision Matrix',
      ['Clinical Concept / Protocol', 'Valid NHA / OSHA / CLSI / AHA Standard', 'High-Yield Trap to Avoid'],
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
  const coreChecks = verifyCcmaCoreRoutines();

  // 1. Build 5 Chapters x 4 sections = 20 sections, 20 balanced [5,5,5,5] inline KCs
  const sectionByKey = new Map();
  const KC_PATTERN_20 = [0, 3, 1, 2, 1, 0, 2, 3, 2, 1, 3, 0, 3, 2, 0, 1, 0, 2, 3, 1];
  let kcIndex = 0;

  const chapters = CCMA_CHAPTER_SPECS.map((spec) => {
    const unit = CCMA_UNITS[spec.unit - 1];
    const chapterId = `ccma-ch-${String(spec.unit).padStart(2, '0')}`;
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
          headers: ['Clinical Concept / Protocol', 'Valid NHA / OSHA / CLSI / AHA Standard', 'High-Yield Trap to Avoid'],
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

  const { diagrams, diagramPlacements } = buildCcmaDiagrams(chapters);

  // 2. Build Objective Catalog (20 topics)
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = TOPIC_SPECS.map((t) => {
    const unit = CCMA_UNITS[t.unit - 1];
    const chapter = chapters[t.unit - 1];
    const sec = sectionByKey.get(`${t.unit}:${t.sec}`);
    const obj = {
      id: `ccma-obj-${t.id.replace('.', '-')}`,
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

  // 3. Build 300 Original Items ordered cleanly by chapter (Units 1-5)
  const rawItems = [
    ...CCMA_ITEMS_FOUND_CLIN.filter((it) => it.unit === 1),
    ...CCMA_ITEMS_FOUND_CLIN.filter((it) => it.unit === 2),
    ...CCMA_ITEMS_DIAG_ADMIN.filter((it) => it.unit === 3),
    ...CCMA_ITEMS_DIAG_ADMIN.filter((it) => it.unit === 4),
    ...CCMA_ITEMS_DIAG_ADMIN.filter((it) => it.unit === 5),
  ];
  if (rawItems.length !== 300) {
    throw new Error(`Expected 300 NHA CCMA items, got ${rawItems.length}.`);
  }

  let itemMathChecks = 0;
  const KEY_PATTERN = [3, 2, 1, 0, 2, 1, 3, 2, 0, 3, 1, 0, 2, 0, 3, 1, 3, 2, 1, 0];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = CCMA_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown CCMA unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    if (typeof raw.mathCheck === 'function') {
      raw.mathCheck();
      itemMathChecks += 1;
    }
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `ccma-d${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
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
    throw new Error(`Expected >= 80 verified NHA CCMA routines, got ${totalVerifiedRoutines}.`);
  }

  // 4. Build 60 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = CCMA_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `ccma-bank-${String(bankNum).padStart(2, '0')}`,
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
  const domains = CCMA_UNITS.map((u) => ({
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
  const studyLayers = buildCcmaStudyLayers(chapters, items);

  // 7. Assemble Canonical ap-native Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: 'NHA CCMA (Certified Clinical Medical Assistant) Independent Pilot',
    shortTitle: 'NHA CCMA',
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
      'Unofficial independent NHA Certified Clinical Medical Assistant (CCMA) practice pack created natively for educational preparation. NHA and CCMA are registered trademarks of the National Healthcareer Association / Ascend Learning, which is not affiliated with, sponsoring, or endorsing this resource; scores are not official or predictive and do not replace licensed provider supervision or state scope-of-practice laws.',
    officialBlueprintUrl: NHA_CCMA_URL,
    officialCourseUrl: OSHA_BBP_URL,
    officialExamUrl: CDC_CLIA_URL,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: './test_prep/nha_ccma_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/nha_ccma_foundation_pilot_qa.json',
    domains,
    sections,
    items,
    blueprint: {
      examName: 'NHA Certified Clinical Medical Assistant (CCMA)',
      cedLabel:
        'NHA CCMA 5-Chapter Blueprint covering all 7 Official Domains (Foundational/A&P=50, Clinical Care=80, Phlebotomy=60, EKG=50, Coordination/Law/Admin=60; 20 Topics)',
      officialBlueprintUrl: NHA_CCMA_URL,
      officialCourseUrl: OSHA_BBP_URL,
      officialExamUrl: CDC_CLIA_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'NHA Public CCMA Test Plan & OSHA/CDC/CLSI/HHS/AHA Clinical Standards (20 Topics)',
        url: NHA_CCMA_URL,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Public NHA CCMA blueprint coverage and national clinical standards only; zero official NHA exam items are reproduced.',
      },
      practices: CCMA_PRACTICES,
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
      requiredReviewers: ['Certified Clinical Medical Assistant (CCMA) / RN Clinical Educator', 'Phlebotomy & ECG Reviewer', 'Accessibility Reviewer'],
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
    title: 'NHA CCMA (Clinical Medical Assistant) Independent Native Learning Library',
    shortTitle: 'NHA CCMA Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: 'NHA Certified Clinical Medical Assistant (CCMA)',
      officialBlueprintUrl: NHA_CCMA_URL,
      officialCourseUrl: OSHA_BBP_URL,
      officialExamUrl: CDC_CLIA_URL,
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

  const packOutPath = path.join(root, 'test_prep', 'nha_ccma_foundation_pilot.json');
  const libOutPath = path.join(root, 'test_prep', 'nha_ccma_foundation_pilot_learning_library.json');
  writeGeneratedFile(packOutPath, `${JSON.stringify(pack, null, 2)}\n`);
  writeGeneratedFile(libOutPath, `${JSON.stringify(library, null, 2)}\n`);

  process.stdout.write(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items ` +
    `(Found/A&P=${domainCounts['ccma-d1-foundational-ap'] || 0}, Clinical=${domainCounts['ccma-d2-clinical-patient-care'] || 0}, ` +
    `Phleb=${domainCounts['ccma-d3-phlebotomy-specimens'] || 0}, EKG=${domainCounts['ccma-d4-ekg-cardiovascular'] || 0}, ` +
    `Coord/Admin=${domainCounts['ccma-d5-coordination-law-admin'] || 0}), ${sections.length} banks, ${chapters.length} chapters ` +
    `(${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ${totalVerifiedRoutines} verified NHA CCMA clinical/phlebotomy/ECG routines.\n`
  );
}

main();
