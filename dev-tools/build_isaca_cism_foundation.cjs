#!/usr/bin/env node
'use strict';

// Builder for ISACA Certified Information Security Manager (CISM) Independent Pilot Pack
// (`isaca-cism-foundation-pilot`) and its companion Native Learning Library.
// 300 original items across 4 CISM domains (75 each), exact [75,75,75,75] A-D balance,
// 60 five-item banks (batchSize=5), >= 150 Node-verified CISM quantitative risk (SLE/ALE/ROSI),
// security program finance (ROI/TCO/Payback), BIA continuity (MTD/RTO/WRT/RPO/Availability)
// & incident response (GDPR 72h, MTTD/MTTR) routines.
// Canonical ap-native outputs ONLY: <stem>.json, <stem>_learning_library.json (NO _pack/_items).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  ISACA_CISM_META,
  ISACA_CISM_UNITS,
  ISACA_CISM_TOPICS,
  ISACA_CISM_REFERENCES,
  verifyCismCoreRoutines,
} = require('./isaca_cism_blueprint.cjs');
const { ISACA_CISM_CHAPTER_SPECS, buildIsacaCismDiagrams } = require('./isaca_cism_lessons.cjs');
const { buildIsacaCismStudyLayers } = require('./isaca_cism_study_layers.cjs');
const { ISACA_CISM_ITEMS_D1_D2 } = require('./isaca_cism_items_d1_d2.cjs');
const { ISACA_CISM_ITEMS_D3_D4 } = require('./isaca_cism_items_d3_d4.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = ISACA_CISM_META.packId;
const LIBRARY_ID = `${PACK_ID}-learning-library`;
const VERSION = ISACA_CISM_META.version;
const LAST_VERIFIED_AT = '2026-12-06';

const ISACA_CISM_PRACTICES = [
  { id: 'cism-p1-security-governance', label: 'Information Security Governance (Enterprise Alignment, Charter/Strategy, COBIT/ISO/CSF, Legal/Privacy, Three Lines & Policy Hierarchy)' },
  { id: 'cism-p2-risk-management', label: 'Information Security Risk Management (Asset Valuation/Lifecycle, Risk Register, SLE/ALE/ROSI Math, Treatments/Appetite & Third-Party KRIs)' },
  { id: 'cism-p3-program-development', label: 'Information Security Program Development & Management (Business Case/ROI/TCO, SABSA/Zero Trust/SDLC, KGI/KPI/KRI, Culture & Cloud IAM/SLAs)' },
  { id: 'cism-p4-incident-management', label: 'Incident Management & Resilience (CSIRT Governance, Triage/Containment/Eradication/Recovery, Forensics/GDPR, BIA/MTD/RTO/RPO & Continuity Tests)' },
];

const PUBLIC_SOURCES = ISACA_CISM_REFERENCES.map((r) => ({
  ...r,
  credibility: `Authoritative public information security governance, risk management, incident resilience, or regulatory reference published by ${r.organization}.`,
}));

function unitReferences(unitNum) {
  if (unitNum === 1) return [ISACA_CISM_REFERENCES[0].url, ISACA_CISM_REFERENCES[1].url, ISACA_CISM_REFERENCES[2].url, ISACA_CISM_REFERENCES[6].url, ISACA_CISM_REFERENCES[8].url];
  if (unitNum === 2) return [ISACA_CISM_REFERENCES[0].url, ISACA_CISM_REFERENCES[2].url, ISACA_CISM_REFERENCES[3].url, ISACA_CISM_REFERENCES[6].url];
  if (unitNum === 3) return [ISACA_CISM_REFERENCES[0].url, ISACA_CISM_REFERENCES[1].url, ISACA_CISM_REFERENCES[2].url, ISACA_CISM_REFERENCES[6].url, ISACA_CISM_REFERENCES[8].url];
  return [ISACA_CISM_REFERENCES[0].url, ISACA_CISM_REFERENCES[4].url, ISACA_CISM_REFERENCES[5].url, ISACA_CISM_REFERENCES[7].url];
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
    listBlock(`${sectionId}-b3`, 'Worked ISACA CISM Executive & Risk Scenarios', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and High-Frequency CISM Exam Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'ISACA CISM Governance, Risk & Resilience Decision Matrix',
      ['CISM Concept / Standard', 'Verified Principle / Formula', 'High-Frequency Exam Trap'],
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
  const coreChecks = verifyCismCoreRoutines();

  // 1. Build 4 Native Chapters (20 Sections, 20 inline KCs rotated to exact [5,5,5,5])
  const kcTargets = [1, 3, 0, 2, 3, 1, 2, 0, 2, 0, 3, 1, 0, 2, 1, 3, 3, 1, 0, 2];
  let kcSeq = 0;

  const chapters = ISACA_CISM_CHAPTER_SPECS.map((spec) => {
    const unit = ISACA_CISM_UNITS[spec.unit - 1];
    const chapterId = `cism-ch-0${spec.unit}`;
    const unitTopics = ISACA_CISM_TOPICS.filter((t) => t.unitId === unit.id);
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

  const diagrams = buildIsacaCismDiagrams();
  const diagramPlacements = diagrams.map((d, idx) => ({
    diagramId: d.id,
    chapterId: chapters[idx].id,
    sectionId: chapters[idx].sections[0].id,
    placement: 'after-overview',
  }));

  // 2. Learning Objective Catalog
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = ISACA_CISM_TOPICS.map((t) => {
    const unitIdx = ISACA_CISM_UNITS.findIndex((u) => u.id === t.unitId);
    const ch = chapters[unitIdx];
    const secIdx = Number(t.id.split('.')[1]) - 1;
    const sec = ch.sections[secIdx];
    const practiceId = ISACA_CISM_PRACTICES[unitIdx].id;
    const obj = {
      id: `cism-lo-${t.id.replace('.', '-')}`,
      topicId: t.id,
      unitId: t.unitId,
      chapterId: ch.id,
      sectionId: sec.id,
      sectionLabel: sec.heading,
      label: `ISACA CISM ${t.id}: ${t.label}`,
      practiceIds: [practiceId],
    };
    objectiveByTopicId.set(t.id, obj);
    return obj;
  });

  // 3. Build 300 Original Items ordered cleanly by domain (Units 1-4)
  const rawItems = [
    ...ISACA_CISM_ITEMS_D1_D2.filter((it) => it.unit === 1),
    ...ISACA_CISM_ITEMS_D1_D2.filter((it) => it.unit === 2),
    ...ISACA_CISM_ITEMS_D3_D4.filter((it) => it.unit === 3),
    ...ISACA_CISM_ITEMS_D3_D4.filter((it) => it.unit === 4),
  ];
  if (rawItems.length !== 300) {
    throw new Error(`Expected 300 ISACA CISM items, got ${rawItems.length}.`);
  }

  let itemMathChecks = 0;
  const KEY_PATTERN = [1, 3, 0, 2, 3, 0, 2, 1, 0, 2, 1, 3, 2, 1, 3, 0, 3, 2, 0, 1];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = ISACA_CISM_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown ISACA CISM unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    if (typeof raw.mathCheck === 'function') {
      raw.mathCheck();
      itemMathChecks += 1;
    }
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `cism-d${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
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
  if (totalVerifiedRoutines < 150) {
    throw new Error(`Expected >= 150 verified ISACA CISM quantitative routines, got ${totalVerifiedRoutines}.`);
  }

  // 4. Build 60 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = ISACA_CISM_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `cism-bank-${String(bankNum).padStart(2, '0')}`,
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
  const domains = ISACA_CISM_UNITS.map((u) => ({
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
  const studyLayers = buildIsacaCismStudyLayers({ items, chapters });
  const OFFICIAL_TOPIC_IDS = ISACA_CISM_TOPICS.map((t) => t.id);

  // 7. Assemble Canonical ap-native Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: ISACA_CISM_META.title,
    shortTitle: ISACA_CISM_META.shortTitle,
    description: ISACA_CISM_META.description,
    credentialOwner: ISACA_CISM_META.credentialOwner,
    blueprintLabel: ISACA_CISM_META.blueprintLabel,
    blueprintEffective: ISACA_CISM_META.blueprintEffective,
    category: 'Workforce & Vocational Credentials',
    portfolioCategories: ISACA_CISM_META.portfolioCategories,
    examModes: ISACA_CISM_META.examModes,
    responseTypes: ISACA_CISM_META.responseTypes,
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    batchSize: 5,
    disclaimer: ISACA_CISM_META.disclaimer,
    officialBlueprintUrl: ISACA_CISM_REFERENCES[0].url,
    officialCourseUrl: ISACA_CISM_REFERENCES[1].url,
    officialExamUrl: ISACA_CISM_REFERENCES[0].url,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: `./test_prep/${ISACA_CISM_META.stem}_learning_library.json`,
    nativeQaUrl: `./test_prep/${ISACA_CISM_META.stem}_qa.json`,
    domains,
    sections,
    items,
    blueprint: {
      examName: 'ISACA Certified Information Security Manager (CISM) — 4 Core Domains (Security Governance, Risk Management, Program Development, Incident Management & Resilience)',
      cedLabel: 'ISACA CISM 4-Domain Blueprint (75 items per domain; 20 Topics)',
      officialBlueprintUrl: ISACA_CISM_REFERENCES[0].url,
      officialCourseUrl: ISACA_CISM_REFERENCES[1].url,
      officialExamUrl: ISACA_CISM_REFERENCES[0].url,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'Public Information Security Governance, Risk & Resilience Standards (ISACA CISM/COBIT, NIST CSF 2.0, NIST SP 800-30/34/61, ISO/IEC 27001, CISA Playbooks, FTC Safeguards; 20 Topics)',
        url: ISACA_CISM_REFERENCES[0].url,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Original educational information security management scenarios and verified quantitative risk (SLE/ALE/ROSI), program finance (ROI/TCO/Payback), BIA continuity (MTD/RTO/WRT/RPO/Availability), and IR metrics routines; zero proprietary ISACA CISM exam items reproduced.',
      },
      practices: ISACA_CISM_PRACTICES,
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
      requiredReviewers: ['ISACA Certified Information Security Manager (CISM)', 'Enterprise Risk & Governance Director', 'Accessibility Reviewer'],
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
    title: 'ISACA Certified Information Security Manager (CISM) Native Learning Library',
    shortTitle: 'ISACA CISM Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: pack.blueprint.examName,
      officialBlueprintUrl: ISACA_CISM_REFERENCES[0].url,
      officialCourseUrl: ISACA_CISM_REFERENCES[1].url,
      officialExamUrl: ISACA_CISM_REFERENCES[0].url,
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

  const packOutPath = path.join(root, 'test_prep', `${ISACA_CISM_META.stem}.json`);
  const libOutPath = path.join(root, 'test_prep', `${ISACA_CISM_META.stem}_learning_library.json`);
  writeGeneratedFile(packOutPath, `${JSON.stringify(pack, null, 2)}\n`);
  writeGeneratedFile(libOutPath, `${JSON.stringify(library, null, 2)}\n`);

  process.stdout.write(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items ` +
    `(D1=${domainCounts['cism-d1-security-governance'] || 0}, D2=${domainCounts['cism-d2-risk-management'] || 0}, ` +
    `D3=${domainCounts['cism-d3-program-development'] || 0}, D4=${domainCounts['cism-d4-incident-management'] || 0}), ` +
    `${sections.length} banks, ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ` +
    `${totalVerifiedRoutines} verified ISACA CISM quantitative routines.\n`
  );
}

main();
