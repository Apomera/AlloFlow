#!/usr/bin/env node
'use strict';

// Builder for AWS Certified Cloud Practitioner (CLF-C02) Independent Foundation Pilot Pack
// (aws-cloud-practitioner-foundation-pilot) and its companion Native Learning Library.
// 320 original text-accessible items (D1=76, D2=96, D3=108, D4=40), exact [80,80,80,80] A-D balance,
// 64 five-item banks, >= 80 Node-verified AWS pricing/SLA/CIDR/Shared Responsibility routines.

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  AWS_CLF_OVERVIEW_URL,
  AWS_WELL_ARCHITECTED_URL,
  AWS_PRICING_URL,
  AWS_UNITS,
  AWS_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyAwsCoreRoutines,
} = require('./aws_cloud_practitioner_blueprint.cjs');
const { AWS_CHAPTER_SPECS, buildAwsDiagrams } = require('./aws_cloud_practitioner_lessons.cjs');
const { buildAwsStudyLayers } = require('./aws_cloud_practitioner_study_layers.cjs');
const { AWS_ITEMS_CONCEPTS_SEC } = require('./aws_cloud_practitioner_items_concepts_sec.cjs');
const { AWS_ITEMS_TECH_BILLING } = require('./aws_cloud_practitioner_items_tech_billing.cjs');
const { AWS_ITEMS_WAVE2_D1_D2 } = require('./aws_cloud_practitioner_items_wave2_d1_d2.cjs');
const { AWS_ITEMS_WAVE2_D3_D4 } = require('./aws_cloud_practitioner_items_wave2_d3_d4.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = 'aws-cloud-practitioner-foundation-pilot';
const LIBRARY_ID = 'aws-cloud-practitioner-foundation-pilot-learning-library';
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
    listBlock(`${sectionId}-b3`, 'Worked AWS CLF-C02 Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and Common Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(
      `${sectionId}-b6`,
      'AWS Cloud Practitioner Decision Matrix and Service Comparison',
      ['Concept / Service', 'Valid AWS Principle or Rule', 'High-Yield Trap to Avoid'],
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
  const coreChecks = verifyAwsCoreRoutines();

  // 1. Build 4 Chapters x 4 sections = 16 sections, 16 balanced [4,4,4,4] inline KCs
  const sectionByKey = new Map();
  const KC_PATTERN_16 = [0, 3, 1, 2, 1, 0, 2, 3, 2, 1, 3, 0, 3, 2, 0, 1];
  let kcIndex = 0;

  const chapters = AWS_CHAPTER_SPECS.map((spec) => {
    const unit = AWS_UNITS[spec.unit - 1];
    const chapterId = `aws-ch-${String(spec.unit).padStart(2, '0')}`;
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
          headers: ['Concept / Service', 'Valid AWS Principle or Rule', 'High-Yield Trap to Avoid'],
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

  const { diagrams, diagramPlacements } = buildAwsDiagrams(chapters);

  // 2. Build Objective Catalog (16 CLF-C02 topics)
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = TOPIC_SPECS.map((t) => {
    const unit = AWS_UNITS[t.unit - 1];
    const chapter = chapters[t.unit - 1];
    const sec = sectionByKey.get(`${t.unit}:${t.sec}`);
    const obj = {
      id: `aws-obj-${t.id.replace('.', '-')}`,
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

  // 3. Build 320 Original Items (D1=76, D2=96, D3=108, D4=40) with exact [80,80,80,80] A-D balance
  // Original 220 items stay in exact order so existing IDs (aws-d1-001..aws-d4-220) are 100% preserved.
  const rawItems = [
    ...AWS_ITEMS_CONCEPTS_SEC,
    ...AWS_ITEMS_TECH_BILLING,
    ...AWS_ITEMS_WAVE2_D1_D2,
    ...AWS_ITEMS_WAVE2_D3_D4,
  ];
  if (rawItems.length !== 320) {
    throw new Error(
      `Expected 320 AWS CLF-C02 items, got ${rawItems.length} ` +
      `(D1-D2=${AWS_ITEMS_CONCEPTS_SEC.length}, D3-D4=${AWS_ITEMS_TECH_BILLING.length}, ` +
      `W2-D1D2=${AWS_ITEMS_WAVE2_D1_D2.length}, W2-D3D4=${AWS_ITEMS_WAVE2_D3_D4.length}).`
    );
  }

  let itemMathChecks = 0;
  const KEY_PATTERN = [3, 2, 1, 0, 2, 1, 3, 2, 0, 3, 1, 0, 2, 0, 3, 1, 3, 2, 1, 0];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = AWS_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown AWS unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    if (typeof raw.mathCheck === 'function') {
      raw.mathCheck();
      itemMathChecks += 1;
    }
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `aws-d${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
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
    throw new Error(`Expected >= 80 verified AWS CLF-C02 routines, got ${totalVerifiedRoutines}.`);
  }

  // 4. Build 64 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = AWS_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `aws-bank-${String(bankNum).padStart(2, '0')}`,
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
  const domains = AWS_UNITS.map((u) => ({
    id: u.id,
    label: u.label,
    shortLabel: u.shortLabel,
    unitNumber: u.unitNumber,
    weight: u.weight,
    officialWeightMin: u.officialWeightMin,
    officialWeightMax: u.officialWeightMax,
    itemCount: domainCounts[u.id] || 0,
  }));

  // 6. Study Layers
  const studyLayers = buildAwsStudyLayers(chapters, items);

  // 7. Assemble Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: 'AWS Certified Cloud Practitioner (CLF-C02) Independent Foundation Pilot',
    shortTitle: 'AWS Cloud Practitioner',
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
    disclaimer: 'Unofficial independent AWS Certified Cloud Practitioner (CLF-C02) foundation practice pack created natively for cloud certification preparation. AWS and Amazon Web Services are trademarks of Amazon.com, Inc. or its affiliates, which are not affiliated with, sponsoring, or endorsing this resource; scores are not official or predictive.',
    officialBlueprintUrl: AWS_CLF_OVERVIEW_URL,
    officialCourseUrl: AWS_WELL_ARCHITECTED_URL,
    officialExamUrl: AWS_PRICING_URL,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: './test_prep/aws_cloud_practitioner_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/aws_cloud_practitioner_foundation_pilot_qa.json',
    domains,
    sections,
    items,
    blueprint: {
      examName: 'AWS Certified Cloud Practitioner (CLF-C02)',
      cedLabel: 'AWS CLF-C02 Four-Domain Public Exam Guide Blueprint (16 Topics)',
      officialBlueprintUrl: AWS_CLF_OVERVIEW_URL,
      officialCourseUrl: AWS_WELL_ARCHITECTED_URL,
      officialExamUrl: AWS_PRICING_URL,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'AWS Certified Cloud Practitioner (CLF-C02) Public Domain Weights (D1=24%, D2=30%, D3=34%, D4=12%; 16 Topics)',
        url: AWS_CLF_OVERVIEW_URL,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Public AWS CLF-C02 domain structure only; zero official AWS exam questions or scenarios are reproduced.',
      },
      practices: AWS_PRACTICES,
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
      requiredReviewers: ['AWS Cloud Architecture & FinOps Specialist', 'Accessibility Reviewer', 'Rights/Policy Reviewer'],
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
    title: 'AWS Certified Cloud Practitioner (CLF-C02) Independent Native Learning Library',
    shortTitle: 'AWS CLF-C02 Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: 'AWS Certified Cloud Practitioner (CLF-C02)',
      officialBlueprintUrl: AWS_CLF_OVERVIEW_URL,
      officialCourseUrl: AWS_WELL_ARCHITECTED_URL,
      officialExamUrl: AWS_PRICING_URL,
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

  const packPath = path.join(root, 'test_prep', 'aws_cloud_practitioner_foundation_pilot.json');
  const libraryPath = path.join(root, 'test_prep', 'aws_cloud_practitioner_foundation_pilot_learning_library.json');
  writeGeneratedFile(packPath, JSON.stringify(pack, null, 2) + '\n');
  writeGeneratedFile(libraryPath, JSON.stringify(library, null, 2) + '\n');

  process.stdout.write(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items ` +
    `(D1=${domainCounts['aws-d1-cloud-concepts'] || 0}, D2=${domainCounts['aws-d2-security-compliance'] || 0}, ` +
    `D3=${domainCounts['aws-d3-cloud-tech-services'] || 0}, D4=${domainCounts['aws-d4-billing-pricing-support'] || 0}), ` +
    `${sections.length} banks, ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ` +
    `${totalVerifiedRoutines} verified AWS CLF-C02 routines.\n`
  );
}

main();
