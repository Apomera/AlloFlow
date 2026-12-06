#!/usr/bin/env node
'use strict';

// Builder for ISACA Certified Information Systems Auditor (CISA) Foundation Pilot Pack
// (`isaca-cisa-foundation-pilot`) and its companion Native Learning Library.
// 300 original items across 4 integrated ISACA CISA domains (75 each), exact [75,75,75,75] A-D balance,
// 60 five-item banks (batchSize=5), >= 150 Node-verified ISACA CISA quantitative audit routines
// (Audit Risk Model AR=IR*CR*DR & DR=AR/(IR*CR), Monetary Unit Sampling sample size/interval/tainting/projection,
// Attribute Sampling exception rates, Batch Hash/Record-Count/Control-Total reconciliation,
// IT Audit EVM CPI/SPI/EAC, Backup restore-set counts Full+Incremental vs Full+Differential,
// BCDR RTO+WRT<=MTD & RPO data-loss ceilings, Availability MTBF/(MTBF+MTTR), Biometric FAR/FRR/CER,
// and SoD incompatible role-pair combinatorics).
// Canonical ap-native outputs ONLY: <stem>.json, <stem>_learning_library.json (NO _pack/_items).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CISA_META,
  CISA_UNITS,
  CISA_TOPICS,
  CISA_REFERENCES,
  verifyCisaCoreRoutines,
} = require('./isaca_cisa_blueprint.cjs');
const { CISA_CHAPTER_SPECS, buildCisaDiagrams } = require('./isaca_cisa_lessons.cjs');
const { buildCisaStudyLayers } = require('./isaca_cisa_study_layers.cjs');
const { CISA_ITEMS_D1_D2 } = require('./isaca_cisa_items_d1_d2.cjs');
const { CISA_ITEMS_D3_D4 } = require('./isaca_cisa_items_d3_d4.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = CISA_META.packId;
const LIBRARY_ID = CISA_META.libraryId;
const VERSION = CISA_META.version;
const LAST_VERIFIED_AT = '2026-12-06';

const CISA_PRACTICES = [
  { id: 'cisa-p1-audit-process-governance', label: 'ITAF Risk-Based Auditing, Statistical Sampling, CAATs/GAS & COBIT/SoD Governance' },
  { id: 'cisa-p2-acquisition-development-impl', label: 'IT Business Case/EVM, SDLC/Escrow, Application Controls, QA Testing & Go-Live PIR' },
  { id: 'cisa-p3-operations-business-resilience', label: 'ITIL Service/Change Governance, DB/Ops Reliability, 3-2-1 Backups & BCDR Auditing' },
  { id: 'cisa-p4-protection-information-assets', label: 'Data Ownership/Privacy, IAM/Biometrics, Network/PKI, Physical & Forensics Auditing' },
];

const PUBLIC_SOURCES = CISA_REFERENCES.map((r) => ({
  ...r,
  credibility: `Official public ISACA, GAO, NIST, CISA, or ISO IT auditing and assurance publication by ${r.organization}.`,
}));

function unitReferences(unitNum) {
  if (unitNum === 1) return [CISA_REFERENCES[0].url, CISA_REFERENCES[1].url, CISA_REFERENCES[2].url, CISA_REFERENCES[3].url];
  if (unitNum === 2) return [CISA_REFERENCES[0].url, CISA_REFERENCES[1].url, CISA_REFERENCES[4].url, CISA_REFERENCES[5].url];
  if (unitNum === 3) return [CISA_REFERENCES[0].url, CISA_REFERENCES[6].url, CISA_REFERENCES[8].url, CISA_REFERENCES[10].url];
  return [CISA_REFERENCES[0].url, CISA_REFERENCES[5].url, CISA_REFERENCES[7].url, CISA_REFERENCES[9].url];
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
    listBlock(`${sectionId}-b3`, 'Worked IS Audit & Assurance Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and High-Frequency Exam Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'ISACA CISA IT Audit & Assurance Matrix',
      ['Audit & Control Concept', 'Authoritative Standard & Practice', 'High-Frequency Exam Trap'],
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
  const coreChecks = verifyCisaCoreRoutines();

  // 1. Build 4 Native Chapters (20 Sections, 20 inline KCs rotated to exact [5,5,5,5])
  const kcTargets = [1, 3, 0, 2, 3, 1, 2, 0, 2, 0, 3, 1, 0, 2, 1, 3, 3, 1, 0, 2];
  let kcSeq = 0;

  const chapters = CISA_CHAPTER_SPECS.map((spec) => {
    const unit = CISA_UNITS[spec.unit - 1];
    const chapterId = `cisa-ch-0${spec.unit}`;
    const unitTopics = CISA_TOPICS.filter((t) => t.unitId === unit.id);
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

  const diagrams = buildCisaDiagrams();
  const diagramPlacements = diagrams.map((d, idx) => ({
    diagramId: d.id,
    chapterId: chapters[idx].id,
    sectionId: chapters[idx].sections[0].id,
    placement: 'after-overview',
  }));

  // 2. Learning Objective Catalog
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = CISA_TOPICS.map((t) => {
    const unitIdx = CISA_UNITS.findIndex((u) => u.id === t.unitId);
    const ch = chapters[unitIdx];
    const secIdx = Number(t.id.split('.')[1]) - 1;
    const sec = ch.sections[secIdx];
    const practiceId = CISA_PRACTICES[unitIdx].id;
    const obj = {
      id: `cisa-lo-${t.id.replace('.', '-')}`,
      topicId: t.id,
      unitId: t.unitId,
      chapterId: ch.id,
      sectionId: sec.id,
      sectionLabel: sec.heading,
      label: `ISACA CISA ${t.id}: ${t.label}`,
      practiceIds: [practiceId],
    };
    objectiveByTopicId.set(t.id, obj);
    return obj;
  });

  // 3. Build 300 Original Items ordered cleanly by domain (Units 1-4)
  const rawItems = [
    ...CISA_ITEMS_D1_D2.filter((it) => it.unit === 1),
    ...CISA_ITEMS_D1_D2.filter((it) => it.unit === 2),
    ...CISA_ITEMS_D3_D4.filter((it) => it.unit === 3),
    ...CISA_ITEMS_D3_D4.filter((it) => it.unit === 4),
  ];
  if (rawItems.length !== 300) {
    throw new Error(`Expected 300 ISACA CISA items, got ${rawItems.length}.`);
  }

  let itemMathChecks = 0;
  const KEY_PATTERN = [1, 3, 0, 2, 3, 0, 2, 1, 0, 2, 1, 3, 2, 1, 3, 0, 3, 2, 0, 1];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = CISA_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown ISACA CISA unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    if (typeof raw.mathCheck === 'function') {
      raw.mathCheck();
      itemMathChecks += 1;
    }
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `cisa-d${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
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
    throw new Error(`Expected >= 150 verified ISACA CISA quantitative routines, got ${totalVerifiedRoutines}.`);
  }

  // 4. Build 60 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = CISA_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `cisa-bank-${String(bankNum).padStart(2, '0')}`,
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
  const domains = CISA_UNITS.map((u) => ({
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
  const studyLayers = buildCisaStudyLayers({ items, chapters });
  const OFFICIAL_TOPIC_IDS = CISA_TOPICS.map((t) => t.id);

  // 7. Assemble Canonical ap-native Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: CISA_META.title,
    shortTitle: CISA_META.shortTitle,
    description: CISA_META.description,
    credentialOwner: CISA_META.credentialOwner,
    blueprintLabel: CISA_META.blueprintLabel,
    blueprintEffective: CISA_META.blueprintEffective,
    category: 'Workforce & Vocational Credentials',
    portfolioCategories: CISA_META.portfolioCategories,
    examModes: CISA_META.examModes,
    responseTypes: CISA_META.responseTypes,
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    batchSize: 5,
    disclaimer: CISA_META.disclaimer,
    officialBlueprintUrl: CISA_REFERENCES[0].url,
    officialCourseUrl: CISA_REFERENCES[1].url,
    officialExamUrl: CISA_REFERENCES[0].url,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: `./test_prep/${CISA_META.stem}_learning_library.json`,
    nativeQaUrl: `./test_prep/${CISA_META.stem}_qa.json`,
    domains,
    sections,
    items,
    blueprint: {
      examName: 'ISACA Certified Information Systems Auditor (CISA) — 4 Integrated Domains (Auditing Process & Governance, Systems Acquisition/Dev/Impl, Operations & Resilience, Protection of Information Assets)',
      cedLabel: 'ISACA CISA 4-Domain Blueprint (75 items per domain; 20 Topics)',
      officialBlueprintUrl: CISA_REFERENCES[0].url,
      officialCourseUrl: CISA_REFERENCES[1].url,
      officialExamUrl: CISA_REFERENCES[0].url,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'Public ISACA CISA Outline, ITAF, COBIT 2019, GAO Yellow Book/FISCAM, NIST SP 800-53/34/61, CISA Playbooks & ISO/IEC 27001 (20 Topics)',
        url: CISA_REFERENCES[0].url,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Original educational ISACA CISA IT audit scenarios and verified quantitative Audit Risk Model, MUS, attribute sampling, batch reconciliation, EVM, backup restore-set, BCDR, availability, biometric, and SoD routines; zero proprietary ISACA exam items reproduced.',
      },
      practices: CISA_PRACTICES,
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
      requiredReviewers: ['ISACA CISA Certified Information Systems Auditor', 'IT Governance & Operations Assurance Lead', 'Accessibility Reviewer'],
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
    title: 'ISACA Certified Information Systems Auditor (CISA) Native Learning Library',
    shortTitle: 'ISACA CISA Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: pack.blueprint.examName,
      officialBlueprintUrl: CISA_REFERENCES[0].url,
      officialCourseUrl: CISA_REFERENCES[1].url,
      officialExamUrl: CISA_REFERENCES[0].url,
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

  const packOutPath = path.join(root, 'test_prep', `${CISA_META.stem}.json`);
  const libOutPath = path.join(root, 'test_prep', `${CISA_META.stem}_learning_library.json`);
  writeGeneratedFile(packOutPath, `${JSON.stringify(pack, null, 2)}\n`);
  writeGeneratedFile(libOutPath, `${JSON.stringify(library, null, 2)}\n`);

  process.stdout.write(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items ` +
    `(D1=${domainCounts['cisa-d1-audit-process-governance'] || 0}, D2=${domainCounts['cisa-d2-acquisition-development-impl'] || 0}, ` +
    `D3=${domainCounts['cisa-d3-operations-business-resilience'] || 0}, D4=${domainCounts['cisa-d4-protection-information-assets'] || 0}), ` +
    `${sections.length} banks, ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ` +
    `${totalVerifiedRoutines} verified ISACA CISA quantitative routines (core=${coreChecks}, item=${itemMathChecks}).\n`
  );
}

main();
