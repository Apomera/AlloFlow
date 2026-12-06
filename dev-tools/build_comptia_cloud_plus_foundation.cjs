#!/usr/bin/env node
'use strict';

// Builder for CompTIA Cloud+ (CV0-004) Vendor-Neutral Cloud Engineering Pilot Pack
// (`comptia-cloud-plus-foundation-pilot`) and its companion Native Learning Library.
// 300 original items across 4 Cloud+ domains (75 each), exact [75,75,75,75] A-D balance,
// 60 five-item banks (batchSize=5), >= 120 Node-verified cloud architecture, SLA, CIDR,
// storage, scaling, observability, backup & DR routines.
// Canonical ap-native outputs ONLY: <stem>.json, <stem>_learning_library.json (NO _pack/_items).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CLOUDPLUS_META,
  CLOUDPLUS_UNITS,
  CLOUDPLUS_TOPICS,
  CLOUDPLUS_REFERENCES,
  verifyCloudPlusCoreRoutines,
} = require('./comptia_cloud_plus_blueprint.cjs');
const { CLOUDPLUS_CHAPTER_SPECS, buildCloudPlusDiagrams } = require('./comptia_cloud_plus_lessons.cjs');
const { buildCloudPlusStudyLayers } = require('./comptia_cloud_plus_study_layers.cjs');
const { CLOUDPLUS_ITEMS_D1_D2 } = require('./comptia_cloud_plus_items_d1_d2.cjs');
const { CLOUDPLUS_ITEMS_D3_D4 } = require('./comptia_cloud_plus_items_d3_d4.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = CLOUDPLUS_META.packId;
const LIBRARY_ID = CLOUDPLUS_META.libraryId;
const VERSION = CLOUDPLUS_META.version;
const LAST_VERIFIED_AT = '2026-12-06';

const CLOUDPLUS_PRACTICES = [
  { id: 'cloudp-p1-architecture-design', label: 'Cloud Architecture, Migration & Capacity Design' },
  { id: 'cloudp-p2-security-governance', label: 'Cloud Security, IAM, Encryption & Compliance' },
  { id: 'cloudp-p3-devops-automation', label: 'IaC, CI/CD Pipelines, GitOps & Auto-Scaling' },
  { id: 'cloudp-p4-ops-troubleshooting', label: 'Observability, DR Readiness & Cloud Troubleshooting' },
];

const PUBLIC_SOURCES = CLOUDPLUS_REFERENCES.map((r) => ({
  ...r,
  credibility: `Official public vendor-neutral cloud standards reference published by ${r.organization}.`,
}));

function unitReferences(unitNum) {
  if (unitNum === 1) return [CLOUDPLUS_REFERENCES[0].url, CLOUDPLUS_REFERENCES[1].url, CLOUDPLUS_REFERENCES[4].url];
  if (unitNum === 2) return [CLOUDPLUS_REFERENCES[0].url, CLOUDPLUS_REFERENCES[2].url, CLOUDPLUS_REFERENCES[3].url];
  if (unitNum === 3) return [CLOUDPLUS_REFERENCES[0].url, CLOUDPLUS_REFERENCES[4].url, CLOUDPLUS_REFERENCES[5].url];
  return [CLOUDPLUS_REFERENCES[0].url, CLOUDPLUS_REFERENCES[3].url, CLOUDPLUS_REFERENCES[5].url];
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
    listBlock(`${sectionId}-b3`, 'Worked Vendor-Neutral Cloud Engineering Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and High-Frequency Exam Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'CompTIA Cloud+ (CV0-004) Architecture & Operational Decision Matrix',
      ['Cloud Domain Concept', 'Vendor-Neutral Best Practice', 'High-Frequency Exam Trap'],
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
  const coreChecks = verifyCloudPlusCoreRoutines();

  // 1. Build 4 Native Chapters (20 Sections, 20 inline KCs rotated to exact [5,5,5,5])
  const kcTargets = [1, 3, 0, 2, 3, 1, 2, 0, 2, 0, 3, 1, 0, 2, 1, 3, 3, 1, 0, 2];
  let kcSeq = 0;

  const chapters = CLOUDPLUS_CHAPTER_SPECS.map((spec) => {
    const unit = CLOUDPLUS_UNITS[spec.unit - 1];
    const chapterId = `cloudp-ch-0${spec.unit}`;
    const unitTopics = CLOUDPLUS_TOPICS.filter((t) => t.unitId === unit.id);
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

  const diagrams = buildCloudPlusDiagrams();
  const diagramPlacements = diagrams.map((d, idx) => ({
    diagramId: d.id,
    chapterId: chapters[idx].id,
    sectionId: chapters[idx].sections[0].id,
    placement: 'after-overview',
  }));

  // 2. Learning Objective Catalog
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = CLOUDPLUS_TOPICS.map((t) => {
    const unitIdx = CLOUDPLUS_UNITS.findIndex((u) => u.id === t.unitId);
    const ch = chapters[unitIdx];
    const secIdx = Number(t.id.split('.')[1]) - 1;
    const sec = ch.sections[secIdx];
    const practiceId = CLOUDPLUS_PRACTICES[unitIdx].id;
    const obj = {
      id: `cloudp-lo-${t.id.replace('.', '-')}`,
      topicId: t.id,
      unitId: t.unitId,
      chapterId: ch.id,
      sectionId: sec.id,
      sectionLabel: sec.heading,
      label: `Cloud+ ${t.id}: ${t.label}`,
      practiceIds: [practiceId],
    };
    objectiveByTopicId.set(t.id, obj);
    return obj;
  });

  // 3. Build 300 Original Items ordered cleanly by domain (Units 1-4)
  const rawItems = [
    ...CLOUDPLUS_ITEMS_D1_D2.filter((it) => it.unit === 1),
    ...CLOUDPLUS_ITEMS_D1_D2.filter((it) => it.unit === 2),
    ...CLOUDPLUS_ITEMS_D3_D4.filter((it) => it.unit === 3),
    ...CLOUDPLUS_ITEMS_D3_D4.filter((it) => it.unit === 4),
  ];
  if (rawItems.length !== 300) {
    throw new Error(`Expected 300 Cloud+ items, got ${rawItems.length}.`);
  }

  let itemMathChecks = 0;
  const KEY_PATTERN = [1, 3, 0, 2, 3, 0, 2, 1, 0, 2, 1, 3, 2, 1, 3, 0, 3, 2, 0, 1];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = CLOUDPLUS_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown Cloud+ unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    if (typeof raw.mathCheck === 'function') {
      raw.mathCheck();
      itemMathChecks += 1;
    }
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `cloudp-d${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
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
    throw new Error(`Expected >= 120 verified Cloud+ quantitative routines, got ${totalVerifiedRoutines}.`);
  }

  // 4. Build 60 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = CLOUDPLUS_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `cloudp-bank-${String(bankNum).padStart(2, '0')}`,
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
  const domains = CLOUDPLUS_UNITS.map((u) => ({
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
  const studyLayers = buildCloudPlusStudyLayers({ items, chapters });
  const OFFICIAL_TOPIC_IDS = CLOUDPLUS_TOPICS.map((t) => t.id);

  // 7. Assemble Canonical ap-native Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: CLOUDPLUS_META.title,
    shortTitle: CLOUDPLUS_META.shortTitle,
    description: CLOUDPLUS_META.description,
    credentialOwner: CLOUDPLUS_META.credentialOwner,
    blueprintLabel: CLOUDPLUS_META.blueprintLabel,
    blueprintEffective: CLOUDPLUS_META.blueprintEffective,
    category: 'Workforce & Vocational Credentials',
    portfolioCategories: CLOUDPLUS_META.portfolioCategories,
    examModes: CLOUDPLUS_META.examModes,
    responseTypes: CLOUDPLUS_META.responseTypes,
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    batchSize: 5,
    disclaimer: CLOUDPLUS_META.disclaimer,
    officialBlueprintUrl: CLOUDPLUS_REFERENCES[0].url,
    officialCourseUrl: CLOUDPLUS_REFERENCES[1].url,
    officialExamUrl: CLOUDPLUS_REFERENCES[3].url,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: `./test_prep/${CLOUDPLUS_META.stem}_learning_library.json`,
    nativeQaUrl: `./test_prep/${CLOUDPLUS_META.stem}_qa.json`,
    domains,
    sections,
    items,
    blueprint: {
      examName: 'CompTIA Cloud+ (CV0-004) — 4 Vendor-Neutral Domains (Architecture, Security, DevOps & Automation, Operations & Troubleshooting)',
      cedLabel: 'CompTIA Cloud+ CV0-004 4-Domain Blueprint (75 items per domain; 20 Topics)',
      officialBlueprintUrl: CLOUDPLUS_REFERENCES[0].url,
      officialCourseUrl: CLOUDPLUS_REFERENCES[1].url,
      officialExamUrl: CLOUDPLUS_REFERENCES[3].url,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'Public Cloud & Cloud-Native Standards (CompTIA Cloud+, NIST SP 800-145, NIST CSF 2.0, CISA Cloud TRA, Kubernetes, CNCF; 20 Topics)',
        url: CLOUDPLUS_REFERENCES[0].url,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Original educational vendor-neutral cloud engineering scenarios and verified quantitative routines; zero proprietary CompTIA items reproduced.',
      },
      practices: CLOUDPLUS_PRACTICES,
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
      requiredReviewers: ['Vendor-Neutral Cloud Architect (Cloud+ / CNCF)', 'Cloud Security & DevSecOps Engineer', 'Accessibility Reviewer'],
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
    title: 'CompTIA Cloud+ (CV0-004) Native Learning Library',
    shortTitle: 'CompTIA Cloud+ Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: pack.blueprint.examName,
      officialBlueprintUrl: CLOUDPLUS_REFERENCES[0].url,
      officialCourseUrl: CLOUDPLUS_REFERENCES[1].url,
      officialExamUrl: CLOUDPLUS_REFERENCES[3].url,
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

  const packOutPath = path.join(root, 'test_prep', `${CLOUDPLUS_META.stem}.json`);
  const libOutPath = path.join(root, 'test_prep', `${CLOUDPLUS_META.stem}_learning_library.json`);
  writeGeneratedFile(packOutPath, `${JSON.stringify(pack, null, 2)}\n`);
  writeGeneratedFile(libOutPath, `${JSON.stringify(library, null, 2)}\n`);

  process.stdout.write(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items ` +
    `(D1=${domainCounts['cloudp-d1-architecture'] || 0}, D2=${domainCounts['cloudp-d2-security'] || 0}, ` +
    `D3=${domainCounts['cloudp-d3-devops-automation'] || 0}, D4=${domainCounts['cloudp-d4-operations-troubleshooting'] || 0}), ` +
    `${sections.length} banks, ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ` +
    `${totalVerifiedRoutines} verified Cloud+ quantitative routines.\n`
  );
}

main();
