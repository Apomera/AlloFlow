#!/usr/bin/env node
'use strict';

// Builder for Microsoft Azure Fundamentals (AZ-900) Independent Foundation Pilot Pack
// (azure-fundamentals-foundation-pilot) and its companion Native Learning Library.
// 320 original text-accessible items (Cloud Concepts=85, Architecture & Services=135 [68+67],
// Management & Governance=100), exact [80,80,80,80] A-D balance, 64 five-item banks,
// >= 90 Node-verified Azure routines.
// Canonical ap-native outputs: <stem>.json, <stem>_learning_library.json (NO _pack/_items).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  AZURE_EXAM_URL,
  AZURE_STUDY_GUIDE_URL,
  AZURE_CLOUD_CONCEPTS_URL,
  AZURE_UNITS,
  AZURE_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyAzureCoreRoutines,
} = require('./azure_fundamentals_blueprint.cjs');
const { AZURE_CHAPTER_SPECS, buildAzureDiagrams } = require('./azure_fundamentals_lessons.cjs');
const { buildAzureStudyLayers } = require('./azure_fundamentals_study_layers.cjs');
const { AZURE_ITEMS_CONCEPTS_ARCH } = require('./azure_fundamentals_items_concepts_arch.cjs');
const { AZURE_ITEMS_MGMT_GOV } = require('./azure_fundamentals_items_mgmt_gov.cjs');
const { AZURE_WAVE2_CONCEPTS_ARCH } = require('./azure_fundamentals_items_wave2_concepts_arch.cjs');
const { AZURE_WAVE2_STORAGE_GOV } = require('./azure_fundamentals_items_wave2_storage_gov.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = 'azure-fundamentals-foundation-pilot';
const LIBRARY_ID = 'azure-fundamentals-foundation-pilot-learning-library';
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
    listBlock(`${sectionId}-b3`, 'Worked Microsoft Azure AZ-900 Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and Common Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'Microsoft Azure Architecture, Governance & Cost Decision Matrix',
      ['Azure Concept / Service', 'Valid Architectural or Governance Rule', 'High-Yield AZ-900 Trap to Avoid'],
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
  const coreChecks = verifyAzureCoreRoutines();

  // 1. Build 4 Chapters x 4 sections = 16 sections, 16 balanced [4,4,4,4] inline KCs
  const sectionByKey = new Map();
  const KC_PATTERN_16 = [0, 3, 1, 2, 1, 0, 2, 3, 2, 1, 3, 0, 3, 2, 0, 1];
  let kcIndex = 0;

  const chapters = AZURE_CHAPTER_SPECS.map((spec) => {
    const unit = AZURE_UNITS[spec.unit - 1];
    const chapterId = `az900-ch-${String(spec.unit).padStart(2, '0')}`;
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
          headers: ['Azure Concept / Service', 'Valid Architectural or Governance Rule', 'High-Yield AZ-900 Trap to Avoid'],
          rows: sec.dataRows,
        },
        references: refs,
      };
      sectionByKey.set(`${spec.unit}:${sIdx}`, record);
      return record;
    });

    const knowledgeChecks = spec.sections.map((sec, sIdx) => {
      const ck = sec.check;
      const targetIdx = KC_PATTERN_16[kcIndex];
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

  const { diagrams, diagramPlacements } = buildAzureDiagrams(chapters);

  // 2. Build Objective Catalog (16 topics)
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = TOPIC_SPECS.map((t) => {
    const unit = AZURE_UNITS[t.unit - 1];
    const chapter = chapters[t.unit - 1];
    const sec = sectionByKey.get(`${t.unit}:${t.sec}`);
    const obj = {
      id: `az900-obj-${t.id.replace('.', '-')}`,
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

  // 3. Build 320 Original Items: keep original 220 in exact order (az900-d1-001..az900-d4-220)
  // and append 100 Wave 2 items ordered cleanly by domain (az900-d1-221..az900-d4-320).
  const rawItems = [
    ...AZURE_ITEMS_CONCEPTS_ARCH.filter((it) => it.unit === 1),
    ...AZURE_ITEMS_CONCEPTS_ARCH.filter((it) => it.unit === 2),
    ...AZURE_ITEMS_CONCEPTS_ARCH.filter((it) => it.unit === 3),
    ...AZURE_ITEMS_MGMT_GOV.filter((it) => it.unit === 4),
    ...AZURE_WAVE2_CONCEPTS_ARCH.filter((it) => it.unit === 1),
    ...AZURE_WAVE2_CONCEPTS_ARCH.filter((it) => it.unit === 2),
    ...AZURE_WAVE2_STORAGE_GOV.filter((it) => it.unit === 3),
    ...AZURE_WAVE2_STORAGE_GOV.filter((it) => it.unit === 4),
  ];
  if (rawItems.length !== 320) {
    throw new Error(`Expected 320 Azure AZ-900 items, got ${rawItems.length}.`);
  }

  let itemMathChecks = 0;
  const KEY_PATTERN = [3, 2, 1, 0, 2, 1, 3, 2, 0, 3, 1, 0, 2, 0, 3, 1, 3, 2, 1, 0];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = AZURE_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown Azure unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    if (typeof raw.mathCheck === 'function') {
      raw.mathCheck();
      itemMathChecks += 1;
    }
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `az900-d${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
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
  if (totalVerifiedRoutines < 90) {
    throw new Error(`Expected >= 90 verified Azure AZ-900 routines, got ${totalVerifiedRoutines}.`);
  }

  // 4. Build 64 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = AZURE_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `az900-bank-${String(bankNum).padStart(2, '0')}`,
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
  const domains = AZURE_UNITS.map((u) => ({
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
  const studyLayers = buildAzureStudyLayers(chapters, items);

  // 7. Assemble Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: 'Microsoft Azure Fundamentals (AZ-900) Independent Pilot',
    shortTitle: 'Azure Fundamentals (AZ-900)',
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
    disclaimer: 'Unofficial independent Microsoft Azure Fundamentals (AZ-900) practice pack created natively for educational preparation. Microsoft, Azure, and Microsoft Entra are trademarks of the Microsoft group of companies, which is not affiliated with, sponsoring, or endorsing this resource; scores are not official or predictive.',
    officialBlueprintUrl: AZURE_STUDY_GUIDE_URL,
    officialCourseUrl: AZURE_CLOUD_CONCEPTS_URL,
    officialExamUrl: AZURE_EXAM_URL,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: './test_prep/azure_fundamentals_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/azure_fundamentals_foundation_pilot_qa.json',
    domains,
    sections,
    items,
    blueprint: {
      examName: 'Microsoft Azure Fundamentals (AZ-900)',
      cedLabel: 'Microsoft AZ-900 3-Domain Blueprint (Cloud Concepts=85, Architecture & Services=135 [68+67], Management & Governance=100 across 4 Study Domains, 16 Topics)',
      officialBlueprintUrl: AZURE_STUDY_GUIDE_URL,
      officialCourseUrl: AZURE_CLOUD_CONCEPTS_URL,
      officialExamUrl: AZURE_EXAM_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'Microsoft Learn Public AZ-900 Exam Study Guide Overview (16 Topics)',
        url: AZURE_STUDY_GUIDE_URL,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Public Microsoft Learn AZ-900 objective structure only; zero official Microsoft exam questions or copyrighted text are reproduced.',
      },
      practices: AZURE_PRACTICES,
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
      requiredReviewers: ['Microsoft Azure Cloud Architect / AZ-900 Specialist', 'Accessibility Reviewer', 'Rights/Policy Reviewer'],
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
    title: 'Microsoft Azure Fundamentals (AZ-900) Independent Native Learning Library',
    shortTitle: 'Azure AZ-900 Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: 'Microsoft Azure Fundamentals (AZ-900)',
      officialBlueprintUrl: AZURE_STUDY_GUIDE_URL,
      officialCourseUrl: AZURE_CLOUD_CONCEPTS_URL,
      officialExamUrl: AZURE_EXAM_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      unitCount: 4,
      sectionCount: 16,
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

  const packPath = path.join(root, 'test_prep', 'azure_fundamentals_foundation_pilot.json');
  const libraryPath = path.join(root, 'test_prep', 'azure_fundamentals_foundation_pilot_learning_library.json');
  writeGeneratedFile(packPath, JSON.stringify(pack, null, 2) + '\n');
  writeGeneratedFile(libraryPath, JSON.stringify(library, null, 2) + '\n');

  const ccCount = domainCounts['az900-d1-cloud-concepts'] || 0;
  const a1Count = domainCounts['az900-d2-arch-compute-net'] || 0;
  const a2Count = domainCounts['az900-d3-arch-storage-identity'] || 0;
  const mgCount = domainCounts['az900-d4-mgmt-governance'] || 0;
  process.stdout.write(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items (CloudConcepts=${ccCount}, ArchServices=${a1Count + a2Count} [${a1Count}+${a2Count}], MgmtGov=${mgCount}), ` +
    `${sections.length} banks, ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ` +
    `${totalVerifiedRoutines} verified Azure AZ-900 quantitative/technical routines.\n`
  );
}

main();
