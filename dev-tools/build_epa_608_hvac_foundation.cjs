#!/usr/bin/env node
'use strict';

// Builder for EPA Section 608 Universal HVAC Technician (Core, Type I, Type II, Type III)
// Independent Pilot Pack (`epa-608-hvac-foundation-pilot`) and its companion Native Learning Library.
// 300 original items across 4 EPA 608 domains (75 each), exact [75,75,75,75] A-D balance,
// 60 five-item banks (batchSize=5), >= 120 Node-verified EPA 608 & HVAC quantitative routines.
// Canonical ap-native outputs ONLY: <stem>.json, <stem>_learning_library.json (NO _pack/_items).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  EPA608_META,
  EPA608_UNITS,
  EPA608_TOPICS,
  EPA608_REFERENCES,
  verifyEpa608CoreRoutines,
} = require('./epa_608_hvac_blueprint.cjs');
const { EPA608_CHAPTER_SPECS, buildEpa608Diagrams } = require('./epa_608_hvac_lessons.cjs');
const { buildEpa608StudyLayers } = require('./epa_608_hvac_study_layers.cjs');
const { EPA608_ITEMS_D1_D2 } = require('./epa_608_hvac_items_d1_d2.cjs');
const { EPA608_ITEMS_D3_D4 } = require('./epa_608_hvac_items_d3_d4.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = EPA608_META.packId;
const LIBRARY_ID = `${PACK_ID}-learning-library`;
const VERSION = EPA608_META.version;
const LAST_VERIFIED_AT = '2026-12-06';

const EPA608_PRACTICES = [
  { id: 'epa608-p1-core-compliance', label: 'Core Environmental Law, Classifications & Safety' },
  { id: 'epa608-p2-small-appliance', label: 'Type I Small-Appliance Recovery & Hydrocarbon Safety' },
  { id: 'epa608-p3-high-pressure', label: 'Type II High-Pressure Evacuation, Leak Repair & Diagnostics' },
  { id: 'epa608-p4-low-pressure', label: 'Type III Low-Pressure Chillers, Purge & Machinery Safety' },
];

const PUBLIC_SOURCES = EPA608_REFERENCES.map((r) => ({
  ...r,
  credibility: `Official public federal HVAC/refrigerant compliance reference published by ${r.organization}.`,
}));

function unitReferences(unitNum) {
  if (unitNum === 1) return [EPA608_REFERENCES[0].url, EPA608_REFERENCES[2].url, EPA608_REFERENCES[4].url];
  if (unitNum === 2) return [EPA608_REFERENCES[0].url, EPA608_REFERENCES[1].url, EPA608_REFERENCES[3].url];
  if (unitNum === 3) return [EPA608_REFERENCES[0].url, EPA608_REFERENCES[3].url, EPA608_REFERENCES[2].url];
  return [EPA608_REFERENCES[0].url, EPA608_REFERENCES[3].url, EPA608_REFERENCES[5].url];
}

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
    listBlock(`${sectionId}-b3`, 'Worked EPA Section 608 & Field HVAC Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and High-Frequency Exam Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'EPA Section 608 Regulatory Limits & Service Decision Matrix',
      ['EPA 608 Rule', 'Compliant Field Standard', 'High-Frequency Exam Trap'],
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
  const coreChecks = verifyEpa608CoreRoutines();

  // 1. Build 4 Native Chapters (20 Sections, 20 inline KCs rotated to exact [5,5,5,5])
  const kcTargets = [1, 3, 0, 2, 3, 1, 2, 0, 2, 0, 3, 1, 0, 2, 1, 3, 3, 1, 0, 2];
  let kcSeq = 0;

  const chapters = EPA608_CHAPTER_SPECS.map((spec) => {
    const unit = EPA608_UNITS[spec.unit - 1];
    const chapterId = `epa608-ch-0${spec.unit}`;
    const unitTopics = EPA608_TOPICS.filter((t) => t.unitId === unit.id);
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

  const diagrams = buildEpa608Diagrams();
  const diagramPlacements = diagrams.map((d, idx) => ({
    diagramId: d.id,
    chapterId: chapters[idx].id,
    sectionId: chapters[idx].sections[0].id,
    placement: 'after-overview',
  }));

  // 2. Learning Objective Catalog
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = EPA608_TOPICS.map((t) => {
    const unitIdx = EPA608_UNITS.findIndex((u) => u.id === t.unitId);
    const ch = chapters[unitIdx];
    const secIdx = Number(t.id.split('.')[1]) - 1;
    const sec = ch.sections[secIdx];
    const practiceId = EPA608_PRACTICES[unitIdx].id;
    const obj = {
      id: `epa608-lo-${t.id.replace('.', '-')}`,
      topicId: t.id,
      unitId: t.unitId,
      chapterId: ch.id,
      sectionId: sec.id,
      sectionLabel: sec.heading,
      label: `EPA 608 ${t.id}: ${t.label}`,
      practiceIds: [practiceId],
    };
    objectiveByTopicId.set(t.id, obj);
    return obj;
  });

  // 3. Build 300 Original Items ordered cleanly by domain (Units 1-4)
  const rawItems = [
    ...EPA608_ITEMS_D1_D2.filter((it) => it.unit === 1),
    ...EPA608_ITEMS_D1_D2.filter((it) => it.unit === 2),
    ...EPA608_ITEMS_D3_D4.filter((it) => it.unit === 3),
    ...EPA608_ITEMS_D3_D4.filter((it) => it.unit === 4),
  ];
  if (rawItems.length !== 300) {
    throw new Error(`Expected 300 EPA 608 items, got ${rawItems.length}.`);
  }

  let itemMathChecks = 0;
  const KEY_PATTERN = [1, 3, 0, 2, 3, 0, 2, 1, 0, 2, 1, 3, 2, 1, 3, 0, 3, 2, 0, 1];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = EPA608_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown EPA 608 unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    if (typeof raw.mathCheck === 'function') {
      raw.mathCheck();
      itemMathChecks += 1;
    }
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `epa608-d${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
    return {
      id,
      templateVersion: 1,
      itemSchemaVersion: 2,
      type: 'single-choice',
      domainId: unit.id,
      unitId: unit.id,
      topicId: raw.topicId,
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

  const totalVerifiedRoutines = coreChecks + itemMathChecks;
  if (totalVerifiedRoutines < 120) {
    throw new Error(`Expected >= 120 verified EPA 608 routines, got ${totalVerifiedRoutines}.`);
  }

  // 4. Build 60 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = EPA608_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `epa608-bank-${String(bankNum).padStart(2, '0')}`,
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
  const domains = EPA608_UNITS.map((u) => ({
    id: u.id,
    label: u.label,
    shortLabel: u.shortLabel,
    officialDomain: u.code,
    unitNumber: u.number,
    weight: u.weightPct / 100,
    officialWeightMin: u.weightPct,
    officialWeightMax: u.weightPct,
    itemCount: domainCounts[u.id] || 0,
  }));

  // 6. Study Layers
  const studyLayers = buildEpa608StudyLayers({ items, chapters });
  const OFFICIAL_TOPIC_IDS = EPA608_TOPICS.map((t) => t.id);

  // 7. Assemble Canonical ap-native Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: EPA608_META.title,
    shortTitle: EPA608_META.shortTitle,
    description: EPA608_META.description,
    credentialOwner: EPA608_META.credentialOwner,
    blueprintLabel: EPA608_META.blueprintLabel,
    blueprintEffective: EPA608_META.blueprintEffective,
    category: 'Workforce & Vocational Credentials',
    portfolioCategories: EPA608_META.portfolioCategories,
    examModes: EPA608_META.examModes,
    responseTypes: EPA608_META.responseTypes,
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    batchSize: 5,
    disclaimer: EPA608_META.disclaimer,
    officialBlueprintUrl: EPA608_REFERENCES[0].url,
    officialCourseUrl: EPA608_REFERENCES[1].url,
    officialExamUrl: EPA608_REFERENCES[3].url,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: `./test_prep/${EPA608_META.stem}_learning_library.json`,
    nativeQaUrl: `./test_prep/${EPA608_META.stem}_qa.json`,
    domains,
    sections,
    items,
    blueprint: {
      examName: 'EPA Section 608 Universal HVAC Technician — 4 Core Domains (Core, Type I Small Appliances, Type II High-Pressure, Type III Low-Pressure Chillers)',
      cedLabel: '40 CFR Part 82 Subpart F / AIM Act 4-Domain Blueprint (75 items per domain; 20 Topics)',
      officialBlueprintUrl: EPA608_REFERENCES[0].url,
      officialCourseUrl: EPA608_REFERENCES[1].url,
      officialExamUrl: EPA608_REFERENCES[3].url,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'Public Federal EPA Section 608, AIM Act, eCFR 40 CFR Part 82 Subpart F, OSHA Compressed Gas & DOE HVAC Guides (20 Topics)',
        url: EPA608_REFERENCES[0].url,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Original educational EPA Section 608 Universal HVAC scenarios and verified compliance/thermodynamic routines; zero proprietary exam items reproduced.',
      },
      practices: EPA608_PRACTICES,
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
      requiredReviewers: ['EPA Section 608 Universal Master HVAC Technician', 'Commercial Chiller & Refrigeration Compliance Engineer', 'Accessibility Reviewer'],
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
    title: 'EPA Section 608 Universal HVAC Native Learning Library',
    shortTitle: 'EPA 608 Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: pack.blueprint.examName,
      officialBlueprintUrl: EPA608_REFERENCES[0].url,
      officialCourseUrl: EPA608_REFERENCES[1].url,
      officialExamUrl: EPA608_REFERENCES[3].url,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      unitCount: 4,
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

  const packOutPath = path.join(root, 'test_prep', `${EPA608_META.stem}.json`);
  const libOutPath = path.join(root, 'test_prep', `${EPA608_META.stem}_learning_library.json`);
  writeGeneratedFile(packOutPath, `${JSON.stringify(pack, null, 2)}\n`);
  writeGeneratedFile(libOutPath, `${JSON.stringify(library, null, 2)}\n`);

  process.stdout.write(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items ` +
    `(D1=${domainCounts['epa608-d1-core'] || 0}, D2=${domainCounts['epa608-d2-type1-small'] || 0}, ` +
    `D3=${domainCounts['epa608-d3-type2-high-pressure'] || 0}, D4=${domainCounts['epa608-d4-type3-low-pressure'] || 0}), ` +
    `${sections.length} banks, ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ` +
    `${totalVerifiedRoutines} verified EPA 608 & HVAC routines.\n`
  );
}

main();
