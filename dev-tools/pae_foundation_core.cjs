#!/usr/bin/env node
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const { buildApBlueprintCoverage } = require('./ap_blueprint_coverage_core.cjs');

const ROOT = path.resolve(__dirname, '..');

// Deterministic 20-element non-cyclic balanced permutation (5 each of 0,1,2,3)
// Repeated 5x over 100 items -> exact 25 / 25 / 25 / 25 A-D balance, low cycle share.
const KEY_PATTERN = [1, 3, 0, 2, 2, 1, 0, 3, 3, 2, 1, 0, 0, 2, 3, 1, 3, 1, 2, 0];
const KC_KEY_TARGETS = [2, 0, 3, 1, 1, 3, 0, 2, 0, 2, 3, 1, 3, 1, 2, 0, 2, 3, 1, 0];

function assert(cond, msg) {
  if (!cond) throw new Error('[PAE Foundation Core] ' + msg);
}

function textRun(text) {
  return { type: 'text', text: String(text || '') };
}

function paragraph(text) {
  const value = String(text || '').trim();
  return { type: 'paragraph', text: value, runs: [textRun(value)] };
}

function labeledParagraph(label, text) {
  const safeLabel = String(label || '').trim();
  const safeText = String(text || '').trim();
  return {
    type: 'paragraph',
    text: `${safeLabel} ${safeText}`,
    runs: [{ type: 'strong', children: [textRun(`${safeLabel} `)] }, textRun(safeText)],
  };
}

function bulletList(items, ordered = false) {
  return {
    type: 'list',
    ordered,
    items: items.map((item) => {
      const value = String(item || '').trim();
      return { text: value, runs: [textRun(value)] };
    }),
  };
}

function tableBlock(headers, rows) {
  return {
    type: 'table',
    rows: [
      { cells: headers.map((text) => ({ kind: 'header', text: String(text), columnSpan: 1, runs: [textRun(text)] })) },
      ...rows.map((row) => ({ cells: row.map((text) => ({ kind: 'cell', text: String(text), columnSpan: 1, runs: [textRun(text)] })) })),
    ],
  };
}

function placeKeyWithRationales(choices, choiceRationales, currentAnswerIndex, targetAnswerIndex) {
  const keyChoice = choices[currentAnswerIndex];
  const keyRat = choiceRationales[currentAnswerIndex];
  const distPairs = [];
  for (let i = 0; i < choices.length; i += 1) {
    if (i !== currentAnswerIndex) distPairs.push([choices[i], choiceRationales[i]]);
  }
  distPairs.splice(targetAnswerIndex, 0, [keyChoice, keyRat]);
  return {
    choices: distPairs.map((p) => p[0]),
    choiceRationales: distPairs.map((p) => p[1]),
    answerIndex: targetAnswerIndex,
  };
}

function buildAccessibleDiagramSvg(title, domainLabel, topics) {
  const safe = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const rows = topics.slice(0, 4).map((t, idx) => {
    const y = 62 + idx * 34;
    return `<rect x="20" y="${y}" width="520" height="26" rx="4" fill="#f8fafc" stroke="#0f4c45" stroke-width="1.2"/><text x="32" y="${y + 17}" fill="#0f172a" font-size="12" font-family="sans-serif">${safe(t)}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 210" role="img" aria-label="${safe(title)}"><rect x="4" y="4" width="552" height="202" rx="8" fill="#ffffff" stroke="#0f4c45" stroke-width="2"/><rect x="4" y="4" width="552" height="42" rx="8" fill="#0f4c45"/><text x="280" y="30" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700" font-family="sans-serif">${safe(domainLabel)}</text>${rows}</svg>`;
}

function buildPaePack(spec) {
  const { META, DOMAINS, SKILLS, SOURCE_CATALOG, GLOSSARY, WORKSHOPS, VERIFY_ROUTINES, ITEMS } = spec;
  assert(META && META.packId && META.fileStem, 'META.packId and META.fileStem are required.');
  assert(Array.isArray(DOMAINS) && DOMAINS.length === 5, 'Expected 5 domains.');
  assert(Array.isArray(ITEMS) && ITEMS.length === 100, `Expected 100 items, found ${ITEMS ? ITEMS.length : 0}.`);

  const packPath = path.join(ROOT, 'test_prep', `${META.fileStem}.json`);
  const libraryPath = path.join(ROOT, 'test_prep', `${META.fileStem}_learning_library.json`);
  const version = META.version || '1.0.0-internal-preview';
  const visibility = META.visibility || 'public';
  const status = META.status || 'preview';

  const officialTopicIds = [];
  const topicMeta = new Map();
  const chapters = [];
  const learningObjectiveCatalog = [];
  const diagrams = [];
  const diagramPlacements = [];
  const flashcards = [];
  const memoryAids = [];
  const quickReference = [];

  const refs = SOURCE_CATALOG.map((s) => s.url);
  let kcGlobalIdx = 0;

  DOMAINS.forEach((dom, dIdx) => {
    const chNum = dIdx + 1;
    const chId = `${META.prefix}-ch-0${chNum}`;
    const diagId = `${META.prefix}-diag-0${chNum}`;
    const memId = `${META.prefix}-mem-0${chNum}`;
    const qrId = `${META.prefix}-qr-0${chNum}`;
    const sections = [];
    const knowledgeChecks = [];
    const chTopicLabels = [];

    assert(Array.isArray(dom.sections) && dom.sections.length === 4, `Domain ${dom.id} must have 4 sections.`);
    dom.sections.forEach((sec, sIdx) => {
      const secNum = sIdx + 1;
      const topicId = sec.topicId;
      officialTopicIds.push(topicId);
      chTopicLabels.push(`${topicId} ${sec.title}`);
      const secId = `${chId}-section-0${secNum}`;
      const kcId = `${chId}-kc-0${secNum}`;
      const loId = `${META.prefix}-lo-${topicId.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      const fcId = `${META.prefix}-fc-${String(dIdx * 4 + secNum).padStart(2, '0')}`;

      topicMeta.set(topicId, {
        topicId,
        domainId: dom.id,
        chapterId: chId,
        sectionId: secId,
        sectionLabel: sec.title,
        loId,
        fcId,
        kcId,
        memId,
        qrId,
        diagId,
      });

      learningObjectiveCatalog.push({
        id: loId,
        topicId,
        domainId: dom.id,
        chapterId: chId,
        sectionId: secId,
        sectionLabel: sec.title,
        label: `${dom.label}: ${sec.title}. ${sec.summary}`,
        practiceIds: SKILLS.map((s) => s.id),
        nextStep: `Review ${sec.title} in Chapter ${chNum}, check the worked example, and complete a five-item practice set.`,
        status: 'internal-remediation-route',
        officialItem: false,
        releaseEligible: false,
        reviewStatus: 'internal-editorial-draft',
        references: refs.slice(0, 3),
      });

      const placedKc = placeKeyWithRationales(
        sec.kc.choices,
        sec.kc.choiceRationales,
        sec.kc.answerIndex,
        KC_KEY_TARGETS[kcGlobalIdx % KC_KEY_TARGETS.length]
      );
      kcGlobalIdx += 1;

      const kcObj = {
        id: kcId,
        chapterId: chId,
        sectionId: secId,
        topicId,
        domainId: dom.id,
        prompt: sec.kc.prompt,
        choices: placedKc.choices,
        answerIndex: placedKc.answerIndex,
        rationale: sec.kc.rationale,
        choiceRationales: placedKc.choiceRationales,
        officialItem: false,
      };
      knowledgeChecks.push(kcObj);

      const blocks = [
        labeledParagraph('Core Concept:', sec.summary),
        labeledParagraph('Why This Matters for Adult Learners:', sec.adultContext || `Mastering ${sec.title} supports both exam readiness and real-world workplace and civic reading, math, or communication tasks.`),
        bulletList(sec.keyPoints, false),
        labeledParagraph('Worked Example:', sec.example),
        labeledParagraph('Common Pitfall to Avoid:', sec.pitfall),
        tableBlock(
          ['Focus Element', 'What to Look For', 'Self-Check Strategy'],
          [
            ['Key Signal', sec.keyPoints[0] || sec.title, 'Underline the main action, number, or rule first.'],
            ['Applied Step', sec.keyPoints[1] || sec.summary, 'Test your answer against the question wording.'],
            ['Verification', sec.pitfall, 'Eliminate distractors that invert units, time frames, or scope.'],
          ]
        ),
        labeledParagraph('Transfer Check:', `Explain ${sec.title} in your own words without looking at your notes, then check the inline practice question below.`),
        paragraph(`Audio & Accessibility Note: This lesson is completely text-accessible and can be read aloud or navigated by keyboard without relying on visual figures.`),
      ];

      sections.push({
        id: secId,
        chapterId: chId,
        topicId,
        title: sec.title,
        summary: sec.summary,
        blocks,
        knowledgeChecks: [kcObj],
        references: refs.slice(0, 3),
      });

      flashcards.push({
        id: fcId,
        chapterId: chId,
        sectionId: secId,
        domainId: dom.id,
        topicId,
        front: `${topicId} — ${sec.title}: What is the core principle and key exam strategy?`,
        back: `${sec.summary} Key rule: ${sec.keyPoints[0]} Watch out: ${sec.pitfall}`,
        officialItem: false,
      });
    });

    chapters.push({
      id: chId,
      number: chNum,
      domainId: dom.id,
      title: dom.chapterTitle || dom.label,
      summary: dom.chapterOverview,
      sections,
      knowledgeChecks,
      references: refs.slice(0, 3),
    });

    diagrams.push({
      id: diagId,
      chapterId: chId,
      domainId: dom.id,
      title: `${dom.label} — Concept Overview Map`,
      altText: `Structured four-topic overview diagram for ${dom.label}: ${chTopicLabels.join('; ')}.`,
      caption: `Visual organizer summarizing the four core topics in ${dom.label}. All information is duplicated in the lesson text.`,
      svgMarkup: buildAccessibleDiagramSvg(`${dom.label} Overview`, dom.label, chTopicLabels),
      essentialForComprehension: false,
    });

    diagramPlacements.push({
      diagramId: diagId,
      chapterId: chId,
      sectionId: sections[0].id,
      position: 'after-intro',
    });

    memoryAids.push({
      id: memId,
      chapterId: chId,
      domainId: dom.id,
      title: `${dom.label} — Quick Memory Anchor`,
      mnemonic: dom.mnemonic || `SCAN — Spot the goal, Check the evidence or units, Apply the core rule, Narrow out extreme distractors.`,
      explanation: `${dom.chapterOverview} Anchor each problem in ${dom.label} by checking the exact prompt wording before comparing answer choices.`,
    });

    quickReference.push({
      id: qrId,
      chapterId: chId,
      domainId: dom.id,
      title: `${dom.label} — Quick Reference Card`,
      bullets: dom.sections.map((s) => `${s.topicId} (${s.title}): ${s.keyPoints[0]}`),
    });
  });

  const builtItems = ITEMS.map((raw, idx) => {
    const meta = topicMeta.get(raw.topicId);
    assert(meta, `Item #${idx + 1} references unknown topicId: ${raw.topicId}`);
    assert(Array.isArray(raw.choices) && raw.choices.length === 4, `Item #${idx + 1} must have 4 choices.`);
    assert(Array.isArray(raw.choiceRationales) && raw.choiceRationales.length === 4, `Item #${idx + 1} must have 4 choiceRationales.`);
    const targetIdx = KEY_PATTERN[idx % KEY_PATTERN.length];
    const placed = placeKeyWithRationales(raw.choices, raw.choiceRationales, raw.answerIndex, targetIdx);
    const id = `${META.prefix}-${String(idx + 1).padStart(3, '0')}`;
    return {
      id,
      templateVersion: 1,
      itemSchemaVersion: 2,
      type: 'single-choice',
      domainId: meta.domainId,
      topicIds: [raw.topicId],
      practiceId: raw.skillId,
      skillId: raw.skillId,
      skillIds: [raw.skillId],
      difficulty: raw.difficulty || (idx % 3 === 0 ? 'advanced' : idx % 3 === 1 ? 'intermediate' : 'foundational'),
      prompt: raw.prompt,
      choices: placed.choices,
      answerIndex: placed.answerIndex,
      rationale: raw.rationale,
      choiceRationales: placed.choiceRationales,
      references: refs.slice(0, 3),
      sourceDetails: SOURCE_CATALOG.slice(0, 2),
      provenance: 'native-original',
      officialItem: false,
      rights: {
        secureContentUsed: false,
        copiedOfficialQuestion: false,
        sourceUse: 'public-blueprint-and-factual-sources-only',
        status: 'pending-independent-rights-review',
      },
      accessibility: {
        textOnly: true,
        essentialVisual: false,
        linearReadingOrder: true,
        handsFreeContentCompatible: true,
        status: 'pending-independent-accessibility-review',
      },
      expertReview: { status: 'pending', releaseBlocked: true },
      psychometricStatus: 'not-calibrated',
      reviewStatus: 'internal-editorial-draft',
      qaStatus: 'structure-ready-content-review-pending',
      releaseEligible: false,
      learningObjectiveId: meta.loId,
      learningObjectiveLabel: `${meta.sectionLabel} (${raw.topicId})`,
      learningSectionId: meta.sectionId,
      learningSectionLabel: meta.sectionLabel,
      chapterIds: [meta.chapterId],
    };
  });

  // Group into 20 five-item banks
  const sectionsOut = [];
  for (let b = 0; b < 20; b += 1) {
    const slice = builtItems.slice(b * 5, b * 5 + 5);
    sectionsOut.push({
      id: `foundation-bank-${String(b + 1).padStart(2, '0')}`,
      label: `Foundation bank ${String(b + 1).padStart(2, '0')}: five-item ${META.shortTitle} practice set`,
      timeMinutes: null,
      released: false,
      itemIds: slice.map((it) => it.id),
    });
  }

  // Diagnostic routes, playbooks, study plans, spaced review plans (100% resolved IDs)
  const itemsByTopic = new Map();
  const itemsByDomain = new Map();
  builtItems.forEach((it) => {
    const tid = it.topicIds[0];
    if (!itemsByTopic.has(tid)) itemsByTopic.set(tid, []);
    itemsByTopic.get(tid).push(it.id);
    if (!itemsByDomain.has(it.domainId)) itemsByDomain.set(it.domainId, []);
    itemsByDomain.get(it.domainId).push(it.id);
  });

  const topicDiagnosticRoutes = officialTopicIds.map((tid) => {
    const m = topicMeta.get(tid);
    const ids = itemsByTopic.get(tid) || [];
    return {
      id: `route-${tid.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      topicId: tid,
      domainId: m.domainId,
      chapterId: m.chapterId,
      sectionIds: [m.sectionId],
      flashcardIds: [m.fcId],
      memoryAidIds: [m.memId],
      knowledgeCheckIds: [m.kcId],
      itemIds: ids,
      diagnosticSets: [{ id: `set-${tid.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, sectionId: m.sectionId, itemIds: ids }],
    };
  });

  const misconceptionFamilies = DOMAINS.map((d, i) => ({
    id: `${META.prefix}-misconception-0${i + 1}`,
    domainId: d.id,
    label: `${d.label}: Common Reasoning & Verification Traps`,
    summary: d.sections.map((s) => s.pitfall).join(' '),
  }));

  const misconceptionRemediationPlaybooks = DOMAINS.map((d, i) => ({
    id: `${META.prefix}-playbook-0${i + 1}`,
    misconceptionFamilyId: misconceptionFamilies[i].id,
    domainId: d.id,
    title: `Reteach Playbook: ${d.label}`,
    steps: [
      `Re-read the prompt slowly and identify the exact question constraint in ${d.label}.`,
      `Review the Chapter ${i + 1} worked example and compare each option against the rule.`,
      `Complete one 5-item diagnostic bank without time pressure and explain why each distractor fails.`,
    ],
    itemIds: (itemsByDomain.get(d.id) || []).slice(0, 5),
  }));

  const unitReviewRoutes = DOMAINS.map((d, i) => ({
    id: `${META.prefix}-unit-route-0${i + 1}`,
    domainId: d.id,
    chapterId: chapters[i].id,
    title: `Unit ${i + 1} Review: ${d.label}`,
    itemIds: itemsByDomain.get(d.id) || [],
  }));

  const reviewLadders = DOMAINS.map((d, i) => ({
    id: `${META.prefix}-ladder-0${i + 1}`,
    domainId: d.id,
    title: `${d.label} Mastery Ladder`,
    steps: ['Read chapter overview', 'Review 4 flashcards', 'Complete 5-item foundation bank', 'Apply in workshop'],
    itemIds: (itemsByDomain.get(d.id) || []).slice(0, 10),
  }));

  const practiceForms = [
    { id: `${META.prefix}-form-a`, label: `${META.shortTitle} Balanced Form A (50 items)`, itemIds: builtItems.filter((_, i) => i % 2 === 0).map((it) => it.id) },
    { id: `${META.prefix}-form-b`, label: `${META.shortTitle} Balanced Form B (50 items)`, itemIds: builtItems.filter((_, i) => i % 2 === 1).map((it) => it.id) },
  ];

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => ({
    id: `${META.prefix}-session-${String(idx + 1).padStart(2, '0')}`,
    title: `Session ${idx + 1}: ${DOMAINS[idx % 5].label} (${idx < 5 ? 'Core Foundations' : 'Applied Mastery'})`,
    estimatedMinutes: 25,
    chapterId: chapters[idx % 5].id,
    itemIds: builtItems.slice(idx * 10, idx * 10 + 10).map((it) => it.id),
  }));

  const spacedReviewPlans = [
    { id: `${META.prefix}-spaced-7d`, label: '7-Day Rapid Refresh', intervalsDays: [1, 3, 7], domainIds: DOMAINS.map((d) => d.id) },
    { id: `${META.prefix}-spaced-30d`, label: '30-Day Adult Ed Cohort Plan', intervalsDays: [1, 4, 10, 21, 30], domainIds: DOMAINS.map((d) => d.id) },
  ];

  const glossaryOut = GLOSSARY.map((g, idx) => ({
    id: `${META.prefix}-gloss-${String(idx + 1).padStart(2, '0')}`,
    term: g.term,
    definition: g.definition,
    domainId: g.domainId,
  }));

  const workshopsOut = WORKSHOPS.map((w) => ({
    id: w.id,
    title: w.title,
    domainId: w.domainId,
    scored: false,
    officialItem: false,
    prompt: w.prompt,
    rubricSteps: w.rubricSteps,
    sampleOutline: w.sampleOutline,
    reflectionQuestions: w.reflectionQuestions,
  }));

  const verifiedCount = (VERIFY_ROUTINES || []).filter((r) => r && r.ok).length;

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: META.libraryId,
    packId: META.packId,
    version,
    title: `${META.title} Learning Library`,
    description: `${META.description} Includes 5 four-section chapters (20 lessons), 20 inline knowledge checks, 20 flashcards, 5 memory aids, 5 quick-reference cards, ${glossaryOut.length} glossary terms, 5 misconception playbooks, ${workshopsOut.length} unscored workshops, 10 study sessions, and 5 accessible diagrams.`,
    status,
    visibility,
    released: false,
    releaseEligible: false,
    officialItem: false,
    workshopLabel: META.workshopLabel,
    blueprint: {
      academicYearReference: '2026-27',
      frameworkLabel: META.blueprintLabel,
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: META.officialBlueprintUrl,
      officialOverviewUrl: META.officialExamUrl,
      pilotVersion: `${META.prefix}-foundation-v1`,
      pilotNote: `100 original text-accessible ${META.shortTitle} items across 5 domains and 20 topics (${verifiedCount} Node-verified routines) plus full native study library.`,
      skills: SKILLS,
      learningObjectiveCatalogVersion: `${META.prefix}-foundation-v1`,
      learningObjectiveCatalog,
      unitWeights: DOMAINS.map((d) => ({ id: d.id, label: d.label, examWeightRange: d.examWeightRange })),
    },
    disclaimer: META.disclaimer,
    sourceCatalog: SOURCE_CATALOG,
    skills: SKILLS,
    chapters,
    diagrams,
    diagramPlacements,
    flashcards,
    memoryAids,
    quickReference,
    glossary: glossaryOut,
    misconceptionFamilies,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops: workshopsOut,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
    accessibility: {
      textFirst: true,
      essentialVisualItems: 0,
      diagramsRequiredForComprehension: false,
      handsFreeContentCompatible: true,
    },
    rightsPolicy: Object.assign({
      secureContentUsed: false,
      copiedOfficialQuestions: false,
      sourceProseOrFiguresReproduced: false,
      diagramSpecificationsOriginal: true,
      status: 'pending-independent-rights-review',
    }, META.rightsFlags || {}),
    summary: {
      chapters: chapters.length,
      sections: chapters.reduce((s, c) => s + c.sections.length, 0),
      knowledgeChecks: chapters.reduce((s, c) => s + c.knowledgeChecks.length, 0),
      flashcards: flashcards.length,
      memoryAids: memoryAids.length,
      quickReference: quickReference.length,
      diagrams: diagrams.length,
      diagramPlacements: diagramPlacements.length,
      glossaryTerms: glossaryOut.length,
      misconceptionPlaybooks: misconceptionRemediationPlaybooks.length,
      constructedResponseWorkshops: workshopsOut.length,
      studySessionPlans: studySessionPlans.length,
    },
  };

  const pack = {
    schemaVersion: 1,
    id: META.packId,
    title: META.title,
    shortTitle: META.shortTitle,
    description: META.description,
    disclaimer: META.disclaimer,
    credentialOwner: META.credentialOwner,
    portfolioCategories: META.portfolioCategories,
    version,
    status,
    visibility,
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    batchSize: 5,
    accent: META.accent || 'teal',
    itemSchemaVersion: 2,
    responseTypes: ['single-choice'],
    examModes: ['linear-timed-computer-based'],
    simulationItemCount: META.simulationItemCount || 50,
    simulationTimeMinutes: META.simulationTimeMinutes || 65,
    simulationLabel: META.simulationLabel || `Optional timed ${META.shortTitle} sampler`,
    simulationNote: META.simulationNote || `Independent 50-question pacing practice for ${META.shortTitle}. Not an official test or score predictor.`,
    contentReview: `100 original text-accessible multiple-choice items across all 5 domains and 20 topics (${verifiedCount} Node-verified routines), paired with a 5-chapter native learning library and ${workshopsOut.length} unscored workshops. Independent adult-education subject-expert review remains pending.`,
    blueprintLabel: META.blueprintLabel,
    blueprintEffective: `Public framework domains reviewed ${META.verifiedAt || '2026-12-27'}.`,
    officialBlueprintUrl: META.officialBlueprintUrl,
    officialExamUrl: META.officialExamUrl,
    learningLibraryUrl: `./test_prep/${META.fileStem}_learning_library.json`,
    nativeQaUrl: `./test_prep/${META.fileStem}_qa.json`,
    domains: DOMAINS.map((d) => ({
      id: d.id,
      label: d.label,
      weight: d.weight,
      examWeightRange: d.examWeightRange,
      itemCount: d.itemCount,
    })),
    sections: sectionsOut,
    blueprint: {
      frameworkLabel: META.blueprintLabel,
      officialFrameworkTopicIds: officialTopicIds,
      skills: SKILLS,
      learningObjectiveCatalog,
    },
    capabilities: {
      responseTypes: ['single-choice'],
      handsFreeContentCompatible: true,
      offlineStudyReady: true,
    },
    accessibilityGate: {
      textFirst: true,
      essentialVisualItems: 0,
      linearReadingOrder: true,
    },
    rightsPolicy: library.rightsPolicy,
    items: builtItems,
  };

  writeGeneratedFile(packPath, `${JSON.stringify(pack, null, 2)}\n`);
  writeGeneratedFile(libraryPath, `${JSON.stringify(library, null, 2)}\n`);
  console.log(`[PAE Builder] Built ${META.packId}: ${builtItems.length} items, ${chapters.length} chapters, ${verifiedCount} verified routines.`);
  return { pack, library };
}

function wordCount(v) { return String(v || '').trim().split(/\s+/).filter(Boolean).length; }
function normalizeText(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' '); }
function tokenSet(v) {
  // In an equation, 2x and 5x carry the same weight as longer terms.
  // Dropping them reduced distinct quadratics to "solve the quadratic equation".
  const equation = /[=≤≥]/.test(v);
  const text = equation ? String(v).replace(/(\d)\s+([a-z])\b/gi, '$1$2') : v;
  return new Set(normalizeText(text).split(' ').filter(t => t.length > 2 || (equation && /\d/.test(t))));
}
function jaccardSets(x, y) {
  let hit = 0; for (const t of x) if (y.has(t)) hit += 1;
  const u = x.size + y.size - hit; return u ? hit / u : 0;
}

function scanTextHygiene(obj, assetName) {
  const mojibakeHits = []; const gluedHits = []; const brokenPunctHits = [];
  const brokenPunctRe = /(?<!\.)\.\.(?!\.)|,,|\?\.|!\./;
  function walk(val, kp) {
    if (typeof val === 'string') {
      if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('./test_prep/') || kp.endsWith('.svgMarkup')) return;
      if (/\uFFFD|[A-Za-z]\?[A-Za-z]|\s\?\s/.test(val)) mojibakeHits.push({ asset: assetName, path: kp, sample: val.slice(0, 120) });
      if (brokenPunctRe.test(val)) brokenPunctHits.push({ asset: assetName, path: kp, sample: val.slice(0, 120) });
      const cleaned = val.replace(/\b(U\.S\.|D\.C\.|St\.|Dr\.|Jr\.|Mr\.|Mrs\.|Ms\.|e\.g\.|i\.e\.|vs\.|c\.|Vol\.|Ph\.D\.|No\.|Fig\.|a\.m\.|p\.m\.|Rev\.|Inc\.|Corp\.|Ave\.|Blvd\.|Dept\.|Oct\.|Nov\.|Dec\.|Jan\.|Feb\.|Mar\.|Apr\.|Aug\.|Sept\.|Sen\.|Rep\.|Gov\.)/g, '');
      if (/[a-z]{2,}\.[A-Z][a-z]+/.test(cleaned)) gluedHits.push({ asset: assetName, path: kp, sample: val.slice(0, 140) });
      return;
    }
    if (Array.isArray(val)) { val.forEach((v, i) => walk(v, `${kp}[${i}]`)); return; }
    if (val && typeof val === 'object') for (const [k, v] of Object.entries(val)) walk(v, kp ? `${kp}.${k}` : k);
  }
  walk(obj, '');
  return { mojibakeHits, gluedHits, brokenPunctHits };
}

function runPaeQa(spec) {
  const { META, DOMAINS, VERIFY_ROUTINES } = spec;
  const packPath = path.join(ROOT, 'test_prep', `${META.fileStem}.json`);
  const libraryPath = path.join(ROOT, 'test_prep', `${META.fileStem}_learning_library.json`);
  const reportPath = path.join(ROOT, 'test_prep', `${META.fileStem}_qa.json`);
  const deployPackPath = path.join(ROOT, 'desktop', 'web-app', 'public', 'test_prep', `${META.fileStem}.json`);
  const deployLibPath = path.join(ROOT, 'desktop', 'web-app', 'public', 'test_prep', `${META.fileStem}_learning_library.json`);

  const packBytes = fs.readFileSync(packPath);
  const libBytes = fs.readFileSync(libraryPath);
  const pack = JSON.parse(packBytes.toString('utf8'));
  const library = JSON.parse(libBytes.toString('utf8'));
  const items = Array.isArray(pack.items) ? pack.items : [];
  const findings = [];
  const fail = (check, message) => findings.push({ check, severity: 'hard', message });

  if (pack.id !== META.packId || library.packId !== pack.id) fail('asset-identity', 'Pack/library IDs mismatch.');
  if (items.length !== 100) fail('blueprint-and-domain-coverage', `Expected 100 items, got ${items.length}.`);

  const domCounts = {};
  const ansDist = [0, 0, 0, 0];
  const seenRationales = new Set();
  const promptTokens = [];
  let shortRat = 0; let shortOpt = 0; let dupRat = 0;

  items.forEach((it, idx) => {
    domCounts[it.domainId] = (domCounts[it.domainId] || 0) + 1;
    if (!Array.isArray(it.choices) || it.choices.length !== 4 || new Set(it.choices).size !== 4) {
      fail('one-best-answer', `${it.id} does not have 4 distinct choices.`);
    }
    if (!Number.isInteger(it.answerIndex) || it.answerIndex < 0 || it.answerIndex > 3) {
      fail('one-best-answer', `${it.id} has invalid answerIndex.`);
    } else {
      ansDist[it.answerIndex] += 1;
    }
    if (String(it.rationale || '').trim().length < 110) shortRat += 1;
    const ratKey = normalizeText(it.rationale);
    if (seenRationales.has(ratKey)) dupRat += 1;
    seenRationales.add(ratKey);
    if (!Array.isArray(it.choiceRationales) || it.choiceRationales.length !== 4 || it.choiceRationales.some((r) => wordCount(r) < 10)) {
      shortOpt += 1;
    }
    promptTokens.push({ id: it.id, set: tokenSet(it.prompt) });
  });

  DOMAINS.forEach((d) => {
    if ((domCounts[d.id] || 0) !== d.itemCount) {
      fail('blueprint-and-domain-coverage', `Domain ${d.id}: expected ${d.itemCount} items, got ${domCounts[d.id] || 0}.`);
    }
  });
  if (JSON.stringify(ansDist) !== JSON.stringify([25, 25, 25, 25])) {
    fail('one-best-answer', `Expected [25,25,25,25] A-D distribution, got ${JSON.stringify(ansDist)}.`);
  }
  if (shortRat) fail('substantive-feedback', `${shortRat} items have rationales shorter than 110 chars.`);
  if (dupRat) fail('substantive-feedback', `${dupRat} duplicate rationales found.`);
  if (shortOpt) fail('substantive-feedback', `${shortOpt} items have option rationales under 10 words.`);

  const routines = Array.isArray(VERIFY_ROUTINES) ? VERIFY_ROUTINES : [];
  const failedRoutines = routines.filter((r) => !r || r.ok !== true);
  if (routines.length < 10 || failedRoutines.length > 0) {
    fail('quantitative-verification', `Expected >=10 passing verification routines; total=${routines.length}, failed=${failedRoutines.length}.`);
  }

  if (!/unofficial|not affiliated|independent/i.test(String(pack.disclaimer || ''))) {
    fail('rights-boundary', 'Disclaimer missing independent/unofficial notice.');
  }
  if (pack.accessibilityGate?.essentialVisualItems !== 0 || pack.capabilities?.handsFreeContentCompatible !== true) {
    fail('accessibility-boundary', 'Text-first / hands-free accessibility gate incomplete.');
  }

  const h1 = scanTextHygiene(pack, 'pack');
  const h2 = scanTextHygiene(library, 'library');
  const hygieneCount = h1.mojibakeHits.length + h1.gluedHits.length + h1.brokenPunctHits.length
    + h2.mojibakeHits.length + h2.gluedHits.length + h2.brokenPunctHits.length;
  if (hygieneCount > 0) {
    fail('text-hygiene', `Found ${hygieneCount} hygiene hits: ${JSON.stringify({ pack: h1, library: h2 }).slice(0, 400)}`);
  }

  // Internal near-duplicate check
  let nearDup = 0;
  for (let i = 0; i < promptTokens.length; i += 1) {
    for (let j = i + 1; j < promptTokens.length; j += 1) {
      if (jaccardSets(promptTokens[i].set, promptTokens[j].set) >= 0.80) nearDup += 1;
    }
  }
  if (nearDup > 0) fail('prompt-originality', `Found ${nearDup} internal near-duplicate prompt pairs (Jaccard >= 0.80).`);

  // Cross-pack check against GED Complete & sibling PAE packs
  let crossOverlap = 0;
  const scannedPeers = [];
  const peerCandidates = [
    'ged_complete_foundation_pilot.json',
    'hiset_complete_foundation_pilot.json',
    'casas_nrs_efl_foundation_pilot.json',
    'uscis_citizenship_foundation_pilot.json',
    'maine_cna_medical_foundation_pilot.json',
    'maine_driver_cdl_b_foundation_pilot.json',
    'accuplacer_college_transitions_foundation_pilot.json',
  ];
  peerCandidates.forEach((fname) => {
    if (fname === `${META.fileStem}.json`) return;
    const pp = path.join(ROOT, 'test_prep', fname);
    if (!fs.existsSync(pp)) return;
    scannedPeers.push(fname);
    const peer = JSON.parse(fs.readFileSync(pp, 'utf8'));
    const pSets = (peer.items || []).map((pi) => tokenSet(pi.prompt));
    for (const ownT of promptTokens) {
      for (const ps of pSets) {
        if (jaccardSets(ownT.set, ps) >= 0.80) crossOverlap += 1;
      }
    }
  });
  if (crossOverlap > 0) fail('prompt-originality', `Found ${crossOverlap} cross-pack prompt overlaps (Jaccard >= 0.80).`);

  const bpCoverage = buildApBlueprintCoverage({ pack, library });
  const bpGaps = Array.isArray(bpCoverage.gaps) ? bpCoverage.gaps : [];
  const bpEmpty = Array.isArray(bpCoverage.emptyLibraryLayers) ? bpCoverage.emptyLibraryLayers : [];
  const bpUnresolved = Number(bpCoverage.crossReferences && bpCoverage.crossReferences.unresolvedCount) || 0;
  const bpAdv = Array.isArray(bpCoverage.testWiseness && bpCoverage.testWiseness.advisories) ? bpCoverage.testWiseness.advisories : [];
  if (bpGaps.length > 0 || bpEmpty.length > 0 || bpUnresolved > 0 || bpAdv.length > 0) {
    fail('blueprint-core-integrity', `Blueprint core reported gaps=${JSON.stringify(bpGaps)} emptyLayers=${JSON.stringify(bpEmpty)} unresolved=${bpUnresolved} advisories=${JSON.stringify(bpAdv)}`);
  }

  if (fs.existsSync(deployPackPath) && !fs.readFileSync(deployPackPath).equals(packBytes)) {
    fail('deployment-parity', 'Deploy pack mirror differs from source.');
  }
  if (fs.existsSync(deployLibPath) && !fs.readFileSync(deployLibPath).equals(libBytes)) {
    fail('deployment-parity', 'Deploy library mirror differs from source.');
  }

  const report = {
    schemaVersion: 1,
    packId: pack.id,
    libraryId: library.libraryId,
    version: pack.version,
    status: findings.length === 0 ? 'pass' : 'fail',
    generatedAt: META.verifiedAt || '2026-12-27',
    metrics: {
      itemCount: items.length,
      domainCounts: domCounts,
      answerDistribution: ansDist,
      verifiedRoutinesPassed: routines.length - failedRoutines.length,
      verifiedRoutinesTotal: routines.length,
      chapterCount: library.chapters.length,
      sectionCount: library.summary.sections,
      knowledgeCheckCount: library.summary.knowledgeChecks,
      flashcardCount: library.summary.flashcards,
      workshopCount: library.summary.constructedResponseWorkshops,
      nearDuplicatePromptPairs: nearDup,
      crossPackOverlaps: crossOverlap,
      scannedPeerPacks: scannedPeers,
      blueprintCoreStatus: (bpGaps.length === 0 && bpEmpty.length === 0 && bpUnresolved === 0 && bpAdv.length === 0) ? 'pass' : 'fail',
    },
    blueprintCoverage: bpCoverage,
    findings,
  };
  writeGeneratedFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  require('./mirror_deliverables.cjs').mirrorDeliverables([path.relative(ROOT, reportPath).split(path.sep).join('/')]);
  if (findings.length > 0) {
    console.error(`[PAE QA] FAIL for ${pack.id}:\n` + findings.map((f) => `  - [${f.check}] ${f.message}`).join('\n'));
    process.exit(1);
  }
  console.log(`[PAE QA] PASS for ${pack.id}: 100 items, ${routines.length} verified routines, 0 findings, 0 blueprint advisories.`);
  return report;
}

module.exports = { buildPaePack, runPaeQa, tokenSet, jaccardSets };
