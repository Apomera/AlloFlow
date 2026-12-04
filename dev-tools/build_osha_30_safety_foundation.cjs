#!/usr/bin/env node
'use strict';

// Builder for OSHA 30 / Industrial Safety & Trades Foundations Independent Pilot Pack
// (osha-30-safety-foundation-pilot) and its companion Native Learning Library (canonical ap-native schema).
// 300 original text-accessible items across all 5 Core OSHA 30 Construction (29 CFR 1926) &
// General Industry (29 CFR 1910) domains (50/85/55/60/50 = 300), exact [75,75,75,75] A-D balance,
// 60 five-item banks, >= 95 Node-verified safety-engineering & regulatory routines.
// Canonical ap-native outputs: <stem>.json, <stem>_learning_library.json (NO _pack/_items).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  OSHA_OUTREACH_URL,
  OSHA_1926_URL,
  OSHA_1910_URL,
  OSHA_UNITS,
  OSHA_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyOshaCoreRoutines,
} = require('./osha_30_safety_blueprint.cjs');
const { OSHA_CHAPTER_SPECS, buildOshaDiagrams } = require('./osha_30_safety_lessons.cjs');
const { buildOshaStudyLayers } = require('./osha_30_safety_study_layers.cjs');
const { OSHA_ITEMS_RIGHTS_FOCUS4 } = require('./osha_30_safety_items_rights_focus4.cjs');
const { OSHA_ITEMS_HAZARDS_MGMT } = require('./osha_30_safety_items_hazards_mgmt.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = 'osha-30-safety-foundation-pilot';
const LIBRARY_ID = 'osha-30-safety-foundation-pilot-learning-library';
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
    listBlock(`${sectionId}-b3`, 'Worked OSHA 30 Job-Site & Industrial Safety Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and OSHA Compliance Violations', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'OSHA 29 CFR 1926 / 1910 Threshold & Hazard-Control Decision Matrix',
      ['Safety Concept / Standard', 'Valid OSHA 29 CFR Requirement', 'High-Yield Field Trap to Avoid'],
      sec.dataRows
    ),
    listBlock(`${sectionId}-b7`, 'Active Recall Prompts', sec.retrieval),
    paragraphBlock(`${sectionId}-b8`, `Field & Exam Transfer Heuristic: ${sec.transfer}`, 'Field & Exam Transfer Heuristic:'),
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
  const coreChecks = verifyOshaCoreRoutines();

  // 1. Build 5 Chapters x 4 sections = 20 sections, 20 balanced [5,5,5,5] inline KCs
  const sectionByKey = new Map();
  const KC_PATTERN_20 = [2, 0, 3, 1, 0, 3, 1, 2, 1, 2, 0, 3, 3, 1, 2, 0, 2, 3, 0, 1];
  let kcIndex = 0;

  const chapters = OSHA_CHAPTER_SPECS.map((spec) => {
    const unit = OSHA_UNITS[spec.unit - 1];
    const chapterId = `osha-ch-${String(spec.unit).padStart(2, '0')}`;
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
          headers: ['Safety Concept / Standard', 'Valid OSHA 29 CFR Requirement', 'High-Yield Field Trap to Avoid'],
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

  const { diagrams, diagramPlacements } = buildOshaDiagrams(chapters);

  // 2. Build Objective Catalog (20 topics)
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = TOPIC_SPECS.map((t) => {
    const unit = OSHA_UNITS[t.unit - 1];
    const chapter = chapters[t.unit - 1];
    const sec = sectionByKey.get(`${t.unit}:${t.sec}`);
    const obj = {
      id: `osha-obj-${t.id.replace('.', '-')}`,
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

  // 3. Build 300 Original Items ordered cleanly by domain (Units 1-5)
  const rawItems = [
    ...OSHA_ITEMS_RIGHTS_FOCUS4.filter((it) => it.unit === 1),
    ...OSHA_ITEMS_RIGHTS_FOCUS4.filter((it) => it.unit === 2),
    ...OSHA_ITEMS_HAZARDS_MGMT.filter((it) => it.unit === 3),
    ...OSHA_ITEMS_HAZARDS_MGMT.filter((it) => it.unit === 4),
    ...OSHA_ITEMS_HAZARDS_MGMT.filter((it) => it.unit === 5),
  ];
  if (rawItems.length !== 300) {
    throw new Error(`Expected 300 OSHA 30 items, got ${rawItems.length}.`);
  }

  let itemMathChecks = 0;
  const KEY_PATTERN = [1, 3, 0, 2, 3, 0, 2, 1, 2, 1, 3, 0, 0, 2, 1, 3, 1, 0, 3, 2];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = OSHA_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown OSHA unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    if (typeof raw.mathCheck === 'function') {
      raw.mathCheck();
      itemMathChecks += 1;
    }
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `osha-d${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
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
  if (totalVerifiedRoutines < 95) {
    throw new Error(`Expected >= 95 verified OSHA 30 routines, got ${totalVerifiedRoutines}.`);
  }

  // 4. Build 60 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = OSHA_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `osha-bank-${String(bankNum).padStart(2, '0')}`,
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
  const domains = OSHA_UNITS.map((u) => ({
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
  const studyLayers = buildOshaStudyLayers(chapters, items);

  // 7. Assemble Canonical ap-native Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: 'OSHA 30 / Industrial Safety & Trades Foundations Independent Pilot',
    shortTitle: 'OSHA 30 Safety',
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
      'Unofficial independent OSHA 30 Construction (29 CFR 1926) and General Industry (29 CFR 1910) safety study pack created natively for educational preparation. OSHA is an agency of the U.S. Department of Labor, which is not affiliated with, sponsoring, or endorsing this resource; completing this practice pack does NOT confer an official OSHA 10-Hour or 30-Hour DOL Outreach completion card and does not replace authorized trainer instruction or site-specific safety supervision.',
    officialBlueprintUrl: OSHA_OUTREACH_URL,
    officialCourseUrl: OSHA_1926_URL,
    officialExamUrl: OSHA_1910_URL,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: './test_prep/osha_30_safety_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/osha_30_safety_foundation_pilot_qa.json',
    domains,
    sections,
    items,
    blueprint: {
      examName: 'OSHA 30-Hour Construction (29 CFR 1926) & General Industry (29 CFR 1910) Safety Foundations',
      cedLabel:
        'OSHA 30 5-Domain Blueprint (Rights/Mgmt=50, Focus Four=85, PPE/Resp/Noise/IH=55, Machinery/Scaffolds/Confined=60, Fire/Handling/Ergo/EAP=50; 20 Topics)',
      officialBlueprintUrl: OSHA_OUTREACH_URL,
      officialCourseUrl: OSHA_1926_URL,
      officialExamUrl: OSHA_1910_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'Public OSHA 29 CFR 1926 & 1910 Standards and OSHA Outreach Program Curriculum (20 Topics)',
        url: OSHA_OUTREACH_URL,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Public federal 29 CFR 1926/1910 safety regulations and OSHA Outreach curriculum only; zero proprietary course assessments are reproduced.',
      },
      practices: OSHA_PRACTICES,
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
      requiredReviewers: ['OSHA Authorized 500/501 Outreach Trainer', 'Certified Safety Professional (CSP)', 'Accessibility Reviewer'],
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
    title: 'OSHA 30 / Industrial Safety & Trades Foundations Native Learning Library',
    shortTitle: 'OSHA 30 Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: pack.blueprint.examName,
      officialBlueprintUrl: OSHA_OUTREACH_URL,
      officialCourseUrl: OSHA_1926_URL,
      officialExamUrl: OSHA_1910_URL,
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

  const packOutPath = path.join(root, 'test_prep', 'osha_30_safety_foundation_pilot.json');
  const libOutPath = path.join(root, 'test_prep', 'osha_30_safety_foundation_pilot_learning_library.json');
  writeGeneratedFile(packOutPath, `${JSON.stringify(pack, null, 2)}\n`);
  writeGeneratedFile(libOutPath, `${JSON.stringify(library, null, 2)}\n`);

  process.stdout.write(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items ` +
    `(Rights/Mgmt=${domainCounts['osha-d1-act-rights-mgmt'] || 0}, Focus4=${domainCounts['osha-d2-focus-four-hazards'] || 0}, ` +
    `PPE/IH=${domainCounts['osha-d3-ppe-respiratory-ih'] || 0}, Mach/Scaff/CS=${domainCounts['osha-d4-machinery-scaffolds-confined'] || 0}, ` +
    `Fire/EAP=${domainCounts['osha-d5-fire-materials-ergo-eap'] || 0}), ` +
    `${sections.length} banks, ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ` +
    `${totalVerifiedRoutines} verified OSHA 30 engineering/regulatory routines.\n`
  );
}

main();
