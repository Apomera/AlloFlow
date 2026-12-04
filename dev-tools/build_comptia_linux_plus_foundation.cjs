#!/usr/bin/env node
'use strict';

// Builder for CompTIA Linux+ (XK0-005) Independent Pilot Pack
// (`comptia-linux-plus-foundation-pilot`) and its companion Native Learning Library.
// 300 original items weighted to the 4 official XK0-005 domains:
// D1 System Mgmt=96 (32%), D2 Security=63 (21%), D3 Scripting/Containers/IaC=57 (19%), D4 Troubleshooting=84 (28%).
// Exact [75,75,75,75] A-D balance, 60 five-item banks (batchSize=5), >= 125 Node-verified Linux/SysAdmin routines.
// Canonical ap-native outputs ONLY: <stem>.json, <stem>_learning_library.json (NO _pack/_items).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  LINUX_PLUS_META,
  LINUX_PLUS_UNITS,
  LINUX_PLUS_TOPICS,
  LINUX_PLUS_REFERENCES,
  verifyLinuxPlusCoreRoutines,
} = require('./comptia_linux_plus_blueprint.cjs');
const { LINUX_PLUS_CHAPTER_SPECS, buildLinuxPlusDiagrams } = require('./comptia_linux_plus_lessons.cjs');
const { buildLinuxPlusStudyLayers } = require('./comptia_linux_plus_study_layers.cjs');
const { LINUX_PLUS_ITEMS_D1_D2 } = require('./comptia_linux_plus_items_d1_d2.cjs');
const { LINUX_PLUS_ITEMS_D3_D4 } = require('./comptia_linux_plus_items_d3_d4.cjs');

const root = path.resolve(__dirname, '..');
const PACK_ID = LINUX_PLUS_META.packId;
const LIBRARY_ID = LINUX_PLUS_META.libraryId;
const VERSION = LINUX_PLUS_META.version;
const LAST_VERIFIED_AT = '2026-12-03';

const LINUX_PLUS_PRACTICES = [
  { id: 'lx-p1-sys-mgmt', label: 'System, Storage, Network & systemd Administration' },
  { id: 'lx-p2-security', label: 'Permissions, SSH, Firewalls & MAC Security' },
  { id: 'lx-p3-automation', label: 'Bash Scripting, Git, Containers & Ansible IaC' },
  { id: 'lx-p4-troubleshoot', label: 'Storage, Performance, Network, Boot & SELinux Triage' },
];

const PUBLIC_SOURCES = LINUX_PLUS_REFERENCES.map((r) => ({
  ...r,
  credibility: `Official public Linux documentation and standards reference maintained by ${r.organization}.`,
}));

function unitReferences(unitNum) {
  if (unitNum === 1) return [LINUX_PLUS_REFERENCES[0].url, LINUX_PLUS_REFERENCES[1].url, LINUX_PLUS_REFERENCES[2].url];
  if (unitNum === 2) return [LINUX_PLUS_REFERENCES[0].url, LINUX_PLUS_REFERENCES[1].url];
  if (unitNum === 3) return [LINUX_PLUS_REFERENCES[0].url, LINUX_PLUS_REFERENCES[3].url, LINUX_PLUS_REFERENCES[4].url];
  return [LINUX_PLUS_REFERENCES[0].url, LINUX_PLUS_REFERENCES[1].url, LINUX_PLUS_REFERENCES[2].url];
}

function textRun(text, opts = {}) { return { text, bold: Boolean(opts.bold), italic: Boolean(opts.italic) }; }
function paragraphBlock(id, text, boldPrefix) {
  if (boldPrefix && text.startsWith(boldPrefix)) {
    return { id, type: 'paragraph', text, runs: [textRun(boldPrefix, { bold: true }), textRun(text.slice(boldPrefix.length))] };
  }
  return { id, type: 'paragraph', text, runs: [textRun(text)] };
}
function listBlock(id, heading, items) {
  return { id, type: 'list', heading, items: items.map((itemText, idx) => ({ id: `${id}-item-${idx + 1}`, text: itemText, runs: [textRun(itemText)] })) };
}
function tableBlock(id, title, headers, rows) {
  return { id, type: 'table', title, headers, rows: rows.map((cells, idx) => ({ id: `${id}-row-${idx + 1}`, cells: cells.map((c) => String(c)) })) };
}
function buildSectionBlocks(sectionId, sec) {
  return [
    paragraphBlock(`${sectionId}-b1`, sec.content),
    paragraphBlock(`${sectionId}-b2`, `Key Terms: ${sec.keyTerms.join(', ')}.`, 'Key Terms:'),
    listBlock(`${sectionId}-b3`, 'Worked Enterprise Linux CLI & SysAdmin Examples', sec.examples),
    listBlock(`${sectionId}-b4`, 'Non-Examples and High-Frequency XK0-005 Exam Traps', sec.nonExamples),
    paragraphBlock(`${sectionId}-b5`, `Frequent Misconception: ${sec.misconception}`, 'Frequent Misconception:'),
    tableBlock(`${sectionId}-b6`, 'CompTIA Linux+ (XK0-005) Command & Diagnostic Decision Matrix', ['Linux Subsystem', 'Authoritative Command / Rule', 'High-Frequency Exam Trap'], sec.dataRows),
    listBlock(`${sectionId}-b7`, 'Active Recall Prompts', sec.retrieval),
    paragraphBlock(`${sectionId}-b8`, `Exam Transfer Heuristic: ${sec.transfer}`, 'Exam Transfer Heuristic:'),
  ];
}
function rotateKey(answer, distractors, targetIdx) {
  const choices = []; let di = 0;
  for (let i = 0; i < 4; i += 1) { if (i === targetIdx) choices.push(answer); else { choices.push(distractors[di]); di += 1; } }
  return choices;
}
function buildChoiceRationales(rationale, wrongReasons, targetIdx) {
  const out = []; let di = 0;
  for (let i = 0; i < 4; i += 1) {
    if (i === targetIdx) out.push(`Correct: ${rationale}`);
    else { const r = wrongReasons[di]; out.push(`Incorrect: ${r.charAt(0).toUpperCase()}${r.slice(1)}`); di += 1; }
  }
  return out;
}

function main() {
  const coreChecks = verifyLinuxPlusCoreRoutines();

  // 1. Build 4 Native Chapters (20 Sections, 20 inline KCs rotated to exact [5,5,5,5])
  const kcTargets = [1, 3, 0, 2, 3, 1, 2, 0, 2, 0, 3, 1, 0, 2, 1, 3, 3, 1, 0, 2];
  let kcSeq = 0;

  const chapters = LINUX_PLUS_CHAPTER_SPECS.map((spec) => {
    const unit = LINUX_PLUS_UNITS[spec.unit - 1];
    const chapterId = `lx-ch-0${spec.unit}`;
    const unitTopics = LINUX_PLUS_TOPICS.filter((t) => t.unitId === unit.id);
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

  const diagrams = buildLinuxPlusDiagrams();
  const diagramPlacements = diagrams.map((d, idx) => ({
    diagramId: d.id,
    chapterId: chapters[idx].id,
    sectionId: chapters[idx].sections[0].id,
    placement: 'after-overview',
  }));

  // 2. Learning Objective Catalog
  const objectiveByTopicId = new Map();
  const learningObjectiveCatalog = LINUX_PLUS_TOPICS.map((t) => {
    const unitIdx = LINUX_PLUS_UNITS.findIndex((u) => u.id === t.unitId);
    const ch = chapters[unitIdx];
    const secIdx = Number(t.id.split('.')[1]) - 1;
    const sec = ch.sections[secIdx];
    const practiceId = ['lx-p1-sys-mgmt', 'lx-p2-security', 'lx-p3-automation', 'lx-p4-troubleshoot'][unitIdx];
    const obj = {
      id: `lx-lo-${t.id.replace('.', '-')}`,
      topicId: t.id,
      unitId: t.unitId,
      chapterId: ch.id,
      sectionId: sec.id,
      sectionLabel: sec.heading,
      label: `Linux+ ${t.id}: ${t.label}`,
      practiceIds: [practiceId],
    };
    objectiveByTopicId.set(t.id, obj);
    return obj;
  });

  // 3. Build 300 Original Items ordered cleanly by domain (Units 1-4: 96, 63, 57, 84)
  const rawItems = [
    ...LINUX_PLUS_ITEMS_D1_D2.filter((it) => it.unit === 1),
    ...LINUX_PLUS_ITEMS_D1_D2.filter((it) => it.unit === 2),
    ...LINUX_PLUS_ITEMS_D3_D4.filter((it) => it.unit === 3),
    ...LINUX_PLUS_ITEMS_D3_D4.filter((it) => it.unit === 4),
  ];
  if (rawItems.length !== 300) {
    throw new Error(`Expected 300 CompTIA Linux+ items, got ${rawItems.length}.`);
  }

  let itemMathChecks = 0;
  const KEY_PATTERN = [1, 3, 0, 2, 3, 0, 2, 1, 0, 2, 1, 3, 2, 1, 3, 0, 3, 2, 0, 1];
  const sourceByUrl = new Map(PUBLIC_SOURCES.map((s) => [s.url, s]));

  const items = rawItems.map((raw, idx) => {
    const unit = LINUX_PLUS_UNITS[raw.unit - 1];
    const obj = objectiveByTopicId.get(raw.topicId);
    if (!unit || !obj) throw new Error(`Unknown Linux+ unit/topic ${raw.unit}/${raw.topicId} at index ${idx}.`);
    if (typeof raw.mathCheck === 'function') {
      raw.mathCheck();
      itemMathChecks += 1;
    }
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const choices = rotateKey(raw.answer, raw.distractors, targetIdx);
    const choiceRationales = buildChoiceRationales(raw.rationale, raw.wrongReasons, targetIdx);
    const refs = unitReferences(raw.unit);
    const id = `lx-d${raw.unit}-${String(idx + 1).padStart(3, '0')}`;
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
      rights: { secureContentUsed: false, copiedOfficialQuestion: false, copiedRubricText: false },
      expertReview: { status: 'pending', releaseBlocked: true },
      accessibility: { textOnly: true, essentialVisual: false, linearReadingOrder: true, handsFreeContentCompatible: true },
    };
  });

  const totalVerifiedRoutines = coreChecks + itemMathChecks;
  if (totalVerifiedRoutines < 125) {
    throw new Error(`Expected >= 125 verified CompTIA Linux+ routines, got ${totalVerifiedRoutines}.`);
  }

  // 4. Build 60 Five-Item Practice Banks
  const sections = [];
  for (let i = 0; i < items.length; i += 5) {
    const bankNum = Math.floor(i / 5) + 1;
    const chunk = items.slice(i, i + 5);
    const primaryUnit = LINUX_PLUS_UNITS.find((u) => u.id === chunk[0].domainId);
    sections.push({
      id: `lx-bank-${String(bankNum).padStart(2, '0')}`,
      title: `Practice Bank ${bankNum}: ${primaryUnit.shortLabel}`,
      domainId: primaryUnit.id,
      itemIds: chunk.map((it) => it.id),
    });
  }

  // 5. Domain Summaries
  const domainCounts = items.reduce((acc, it) => { acc[it.domainId] = (acc[it.domainId] || 0) + 1; return acc; }, {});
  const domains = LINUX_PLUS_UNITS.map((u) => ({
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
  const studyLayers = buildLinuxPlusStudyLayers({ items, chapters });
  const OFFICIAL_TOPIC_IDS = LINUX_PLUS_TOPICS.map((t) => t.id);

  // 7. Assemble Canonical ap-native Pack JSON
  const pack = {
    schemaVersion: 1,
    itemSchemaVersion: 2,
    id: PACK_ID,
    title: LINUX_PLUS_META.title,
    shortTitle: LINUX_PLUS_META.shortTitle,
    description: LINUX_PLUS_META.description,
    credentialOwner: LINUX_PLUS_META.credentialOwner,
    blueprintLabel: LINUX_PLUS_META.blueprintLabel,
    blueprintEffective: LINUX_PLUS_META.blueprintEffective,
    category: 'Workforce & Vocational Credentials',
    portfolioCategories: LINUX_PLUS_META.portfolioCategories,
    examModes: LINUX_PLUS_META.examModes,
    responseTypes: LINUX_PLUS_META.responseTypes,
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    batchSize: 5,
    disclaimer: LINUX_PLUS_META.disclaimer,
    officialBlueprintUrl: LINUX_PLUS_REFERENCES[0].url,
    officialCourseUrl: LINUX_PLUS_REFERENCES[1].url,
    officialExamUrl: LINUX_PLUS_REFERENCES[2].url,
    learningLibraryId: LIBRARY_ID,
    learningLibraryUrl: `./test_prep/${LINUX_PLUS_META.stem}_learning_library.json`,
    nativeQaUrl: `./test_prep/${LINUX_PLUS_META.stem}_qa.json`,
    domains,
    sections,
    items,
    blueprint: {
      examName: 'CompTIA Linux+ (XK0-005) — 4 Weighted Official Domains (System Management 32%, Security 21%, Scripting/Containers/IaC 19%, Troubleshooting 28%)',
      cedLabel: 'CompTIA Linux+ XK0-005 Weighted Blueprint (96 / 63 / 57 / 84 = 300 Items; 20 Topics)',
      officialBlueprintUrl: LINUX_PLUS_REFERENCES[0].url,
      officialCourseUrl: LINUX_PLUS_REFERENCES[1].url,
      officialExamUrl: LINUX_PLUS_REFERENCES[2].url,
      lastVerifiedAt: LAST_VERIFIED_AT,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS,
      frameworkTopicSource: {
        cedLabel: 'Public Linux Technical References (CompTIA Linux+ Overview, kernel.org, systemd man pages, GNU Bash Manual, Docker Run Reference; 20 Topics)',
        url: LINUX_PLUS_REFERENCES[0].url,
        transcribedAt: LAST_VERIFIED_AT,
        note: 'Original educational enterprise Linux scenarios and verified SysAdmin CLI/math routines; zero proprietary CompTIA items reproduced.',
      },
      practices: LINUX_PLUS_PRACTICES,
      learningObjectiveCatalog,
      verifiedMathRoutineCount: totalVerifiedRoutines,
    },
    sourceCatalog: PUBLIC_SOURCES,
    rightsPolicy: { secureOfficialContentUsed: false, copiedOrRephrasedOfficialQuestions: false, copiedOfficialRubricText: false, originalAuthoringOnly: true },
    expertReviewGate: { status: 'pending', releaseBlocked: true, requiredReviewers: ['Senior Enterprise Linux Systems Engineer', 'Linux Security & SELinux Specialist', 'Accessibility Reviewer'] },
    accessibilityGate: { textFirst: true, essentialVisualItems: 0, handsFreeContentCompatible: true, linearReadingOrder: true },
    releaseGates: { releaseEligible: false, requiresIndependentSubjectReview: true, requiresPsychometricCalibration: true },
  };

  // 8. Assemble Canonical ap-native Learning Library JSON
  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    title: 'CompTIA Linux+ (XK0-005) Native Learning Library',
    shortTitle: 'CompTIA Linux+ Library',
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    disclaimer: pack.disclaimer,
    blueprint: {
      examName: pack.blueprint.examName,
      officialBlueprintUrl: LINUX_PLUS_REFERENCES[0].url,
      officialCourseUrl: LINUX_PLUS_REFERENCES[1].url,
      officialExamUrl: LINUX_PLUS_REFERENCES[2].url,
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
    accessibility: { textFirst: true, essentialVisualItems: 0, diagramsRequiredForComprehension: false, handsFreeContentCompatible: true },
    expertReviewGate: { status: 'pending', releaseBlocked: true },
    releaseGates: { releaseEligible: false },
  };

  const packOutPath = path.join(root, 'test_prep', `${LINUX_PLUS_META.stem}.json`);
  const libOutPath = path.join(root, 'test_prep', `${LINUX_PLUS_META.stem}_learning_library.json`);
  writeGeneratedFile(packOutPath, `${JSON.stringify(pack, null, 2)}\n`);
  writeGeneratedFile(libOutPath, `${JSON.stringify(library, null, 2)}\n`);

  process.stdout.write(
    `Built ${PACK_ID} ${VERSION}: ${items.length} items ` +
    `(D1=${domainCounts['linux-d1-system-mgmt'] || 0}, D2=${domainCounts['linux-d2-security'] || 0}, ` +
    `D3=${domainCounts['linux-d3-scripting-containers'] || 0}, D4=${domainCounts['linux-d4-troubleshooting'] || 0}), ` +
    `${sections.length} banks, ${chapters.length} chapters (${chapters.reduce((s, c) => s + c.sections.length, 0)} sections), ` +
    `${totalVerifiedRoutines} verified CompTIA Linux+ SysAdmin routines.\n`
  );
}

main();
