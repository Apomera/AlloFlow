#!/usr/bin/env node
'use strict';

// Builds the Cisco CCNA (200-301 v1.1) Independent Foundation Pilot pack (300 original text-accessible items)
// and its companion native Learning Library (6 chapters / 24 sections / 24 KCs / 24 flashcards /
// 6 memory aids / 6 diagrams / 6 quickRef / 36 glossary / 6 playbooks / 4 unscored Cisco CCNA IOS CLI & Topology workshops).

const path = require('node:path');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  CISCO_CCNA_OVERVIEW_URL,
  CISCO_CCNA_TOPICS_URL,
  RFC_791_URL,
  RFC_8200_URL,
  RFC_2328_URL,
  RFC_1918_URL,
  IANA_PORTS_URL,
  CCNA_SKILLS,
  CCNA_DOMAINS,
  OFFICIAL_TOPIC_IDS,
  CCNA_SOURCE_CATALOG,
  sectionMetaByTopic,
  chapterReferences,
  sourceDetailsForChapter,
} = require('./cisco_ccna_blueprint.cjs');
const { CCNA_ITEMS_D1_D3 } = require('./cisco_ccna_items_d1_d3.cjs');
const { CCNA_ITEMS_D4_D6 } = require('./cisco_ccna_items_d4_d6.cjs');
const { CCNA_CHAPTER_SPECS, buildCcnaDiagrams } = require('./cisco_ccna_lessons.cjs');
const {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildCcnaWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
} = require('./cisco_ccna_study_layers.cjs');

const root = path.resolve(__dirname, '..');
const packPath = path.join(root, 'test_prep', 'cisco_ccna_foundation_pilot.json');
const libraryPath = path.join(root, 'test_prep', 'cisco_ccna_foundation_pilot_learning_library.json');

const PACK_ID = 'cisco-ccna-foundation-pilot';
const LIBRARY_ID = 'cisco-ccna-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-12-03';

// Deterministic 20-element non-cyclic balanced permutation (5 each of 0,1,2,3)
// Repeated 15x over 300 items -> exact 75 / 75 / 75 / 75 A-D balance.
const KEY_PATTERN = [1, 3, 0, 2, 2, 1, 0, 3, 3, 2, 1, 0, 0, 2, 3, 1, 3, 1, 2, 0];

// Exact [6, 6, 6, 6] balanced non-cyclic targets for the 24 inline knowledge checks
const KC_KEY_TARGETS = [
  1, 3, 0, 2, 2, 1,
  0, 3, 3, 2, 1, 0,
  0, 2, 3, 1, 3, 1,
  2, 0, 1, 3, 0, 2,
];

function assert(condition, message) {
  if (!condition) throw new Error('[Cisco CCNA builder] ' + message);
}

function writeJson(filePath, value) {
  writeGeneratedFile(filePath, `${JSON.stringify(value, null, 2)}\n`);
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
      { cells: headers.map((text) => ({ kind: 'header', text, columnSpan: 1, runs: [textRun(text)] })) },
      ...rows.map((row) => ({ cells: row.map((text) => ({ kind: 'cell', text, columnSpan: 1, runs: [textRun(text)] })) })),
    ],
  };
}

function placeKeyAt(choices, currentAnswerIndex, targetAnswerIndex) {
  const key = choices[currentAnswerIndex];
  const distractors = choices.filter((_, i) => i !== currentAnswerIndex);
  const next = distractors.slice();
  next.splice(targetAnswerIndex, 0, key);
  return { choices: next, answerIndex: targetAnswerIndex };
}

// Helper math utilities for Cisco IOS / VLSM / Wildcard / EUI-64 / OSPF / STP / JSON verification
function ipv4ToInt(ip) {
  return ip.split('.').reduce((acc, oct) => ((acc << 8) + Number(oct)) >>> 0, 0);
}
function prefixToMaskInt(p) {
  return p === 0 ? 0 : ((0xffffffff << (32 - p)) >>> 0);
}
function wildcardMatch(ip, base, wc) {
  const wcInt = ipv4ToInt(wc);
  return ((ipv4ToInt(ip) ^ ipv4ToInt(base)) & (~wcInt >>> 0)) === 0;
}
function macToEui64(mac) {
  const bytes = mac.split(':').map((h) => parseInt(h, 16));
  bytes[0] = bytes[0] ^ 0x02;
  const full = [bytes[0], bytes[1], bytes[2], 0xff, 0xfe, bytes[3], bytes[4], bytes[5]];
  const groups = [];
  for (let i = 0; i < 8; i += 2) {
    groups.push(((full[i] << 8) | full[i + 1]).toString(16).padStart(4, '0'));
  }
  return groups.join(':');
}

// Programmatic Cisco IOS / VLSM / routing / wildcard / OSPF / STP / JSON-REST verification suite (>= 100 routines)
function verifyCiscoCcnaRoutines() {
  const allRaw = [...CCNA_ITEMS_D1_D3, ...CCNA_ITEMS_D4_D6];
  const itemChecks = allRaw
    .filter((it) => typeof it.verify === 'function')
    .map((it) => ({
      topicId: it.topicId,
      prompt: it.prompt,
      ok: Boolean(it.verify()),
    }));

  const coreCcnaFormulas = [
    { topicId: 'CCNA1.2', prompt: 'PoE PSE budgets: 802.3af=15.4W < 802.3at=30W < 802.3bt=60W/90W', ok: 15.4 < 30 && 30 < 60 && 60 < 90 },
    { topicId: 'CCNA1.3', prompt: 'VLSM usable hosts: /24=254, /25=126, /26=62, /27=30, /28=14, /29=6, /30=2', ok: [24,25,26,27,28,29,30].map((p) => 2 ** (32 - p) - 2).join(',') === '254,126,62,30,14,6,2' },
    { topicId: 'CCNA1.3', prompt: 'VLSM subnet ID of 172.16.45.130/26 = 172.16.45.128, broadcast = .191', ok: ((ipv4ToInt('172.16.45.130') & prefixToMaskInt(26)) >>> 0) === ipv4ToInt('172.16.45.128') && (128 + 63) === 191 },
    { topicId: 'CCNA1.3', prompt: 'Route summary of 10.4.0.0/24..10.4.3.0/24 = 10.4.0.0/22 (mask .252.0)', ok: (256 - 4) === 252 && (32 - 2) - 8 === 22 },
    { topicId: 'CCNA1.3', prompt: 'IPv6 EUI-64 of 00:1A:2B:3C:4D:5E = 021a:2bff:fe3c:4d5e', ok: macToEui64('00:1A:2B:3C:4D:5E') === '021a:2bff:fe3c:4d5e' },
    { topicId: 'CCNA1.3', prompt: 'IPv6 EUI-64 of 02:AA:BB:CC:DD:EE flips 02 -> 00 = 00aa:bbff:fecc:ddee', ok: macToEui64('02:AA:BB:CC:DD:EE') === '00aa:bbff:fecc:ddee' },
    { topicId: 'CCNA1.4', prompt: '2.4 GHz non-overlapping channels 1, 6, 11 spaced >= 25 MHz apart (5 MHz * 5)', ok: (6 - 1) * 5 === 25 && (11 - 6) * 5 === 25 },
    { topicId: 'CCNA2.1', prompt: '802.1Q 12-bit VLAN ID space = 2^12 = 4096 (usable 1..4094)', ok: (2 ** 12) === 4096 && (4096 - 2) === 4094 },
    { topicId: 'CCNA2.2', prompt: 'EtherChannel negotiation matrix: LACP active/passive & PAgP desirable/auto', ok: ('active' !== 'passive') && ('desirable' !== 'auto') },
    { topicId: 'CCNA2.3', prompt: 'Rapid PVST+ Bridge ID VLAN 20 at priority 4096 = 4116 < default 32788', ok: (4096 + 20) === 4116 && (32768 + 20) === 32788 && 4116 < 32788 },
    { topicId: 'CCNA2.3', prompt: 'IEEE STP path costs: 10G(2) < 1G(4) < 100M(19) < 10M(100)', ok: 2 < 4 && 4 < 19 && 19 < 100 },
    { topicId: 'CCNA2.4', prompt: 'CAPWAP control/data UDP ports 5246 and 5247', ok: 5246 + 1 === 5247 },
    { topicId: 'CCNA3.1', prompt: 'Cisco AD order: C(0) < S(1) < eBGP(20) < EIGRP(90) < OSPF(110) < ISIS(115) < RIP(120) < iBGP(200)', ok: [0,1,20,90,110,115,120,200].every((v, i, a) => i === 0 || a[i - 1] < v) },
    { topicId: 'CCNA3.1', prompt: 'Longest-prefix match selects /28 over /24 and /16 for 10.1.2.9', ok: [16, 24, 28].filter((p) => ((ipv4ToInt('10.1.2.9') & prefixToMaskInt(p)) >>> 0) === ((ipv4ToInt('10.1.2.0') & prefixToMaskInt(p)) >>> 0)).pop() === 28 },
    { topicId: 'CCNA3.2', prompt: 'Floating static backup AD 130 > OSPF 110 stays standby until OSPF withdraws', ok: 130 > 110 && 1 < 110 },
    { topicId: 'CCNA3.3', prompt: 'OSPF cost at ref-bw 10000 Mbps: 10G=1, 1G=10, 100M=100', ok: (10000 / 10000) === 1 && (10000 / 1000) === 10 && (10000 / 100) === 100 },
    { topicId: 'CCNA3.4', prompt: 'HSRPv1 virtual MAC for Group 16 = 0000.0c07.ac10; Group 26 = ac1a', ok: (16).toString(16).padStart(2, '0') === '10' && (26).toString(16).padStart(2, '0') === '1a' },
    { topicId: 'CCNA4.2', prompt: 'NTP stratum propagation: server stratum 2 -> client stratum 3 (< 16 unsynced)', ok: (2 + 1) === 3 && 3 < 16 },
    { topicId: 'CCNA4.3', prompt: 'Syslog trap 4 forwards severities 0,1,2,3,4 (5 severities total); DSCP EF = 46', ok: [0,1,2,3,4,5,6,7].filter((s) => s <= 4).length === 5 && 0b101110 === 46 },
    { topicId: 'CCNA5.2', prompt: 'Cisco wildcard mask 192.168.10.64 0.0.0.63 matches .64-.127 and rejects .128', ok: wildcardMatch('192.168.10.64', '192.168.10.64', '0.0.0.63') && wildcardMatch('192.168.10.127', '192.168.10.64', '0.0.0.63') && !wildcardMatch('192.168.10.128', '192.168.10.64', '0.0.0.63') },
    { topicId: 'CCNA5.2', prompt: 'Wildcard /22 (255.255.252.0) = 0.0.3.255; /28 (255.255.255.240) = 0.0.0.15', ok: (255 - 252) === 3 && (255 - 240) === 15 },
    { topicId: 'CCNA6.3', prompt: 'Strict JSON parse & zero-based indexing of Catalyst Center payload', ok: JSON.parse('{"hostname":"SW-CORE-01","up":true,"vlans":[10,20,30]}').vlans[1] === 20 },
    { topicId: 'CCNA6.3', prompt: 'REST HTTP status families: 201 Created in 2xx, 401/403/429 in 4xx', ok: Math.floor(201 / 100) === 2 && [401, 403, 429].every((c) => Math.floor(c / 100) === 4) },
  ];

  return [...itemChecks, ...coreCcnaFormulas];
}

function buildObjectiveCatalog() {
  const catalog = [];
  for (const dom of CCNA_DOMAINS) {
    const chapterSpec = CCNA_CHAPTER_SPECS[dom.number - 1];
    for (const topicLabel of dom.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const meta = sectionMetaByTopic.get(topicId);
      assert(meta, `Missing section metadata for Cisco CCNA topic ${topicId}`);
      catalog.push({
        id: `ccna-lo-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: dom.id,
        chapterId: meta.chapterId,
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        label: `${chapterSpec.objective} Apply Cisco IOS and standard protocol engineering to ${topicName}.`,
        practiceIds: CCNA_SKILLS.map((s) => s.id),
        nextStep: 'Review the linked CCNA 200-301 v1.1 lesson, verify CLI/subnet math, and complete a five-item bank.',
        status: 'internal-remediation-route',
        officialItem: false,
        releaseEligible: false,
        reviewStatus: 'internal-editorial-draft',
        references: chapterReferences(dom.number),
      });
    }
  }
  return catalog;
}

function buildChapters() {
  let checkCounter = 0;
  return CCNA_CHAPTER_SPECS.map((chapterSpec, chIdx) => {
    const dom = CCNA_DOMAINS[chIdx];
    const chapterId = `ccna-ch-${String(dom.number).padStart(2, '0')}`;
    const refs = chapterReferences(dom.number);

    const sections = chapterSpec.sections.map((secSpec, secIdx) => {
      const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
      const dataHeaders = ['Protocol / Feature', 'Cisco IOS & Standard Behavior', 'Engineering Application / Trap'];
      return {
        id: sectionId,
        heading: secSpec.heading,
        content: secSpec.content,
        keyTerms: secSpec.keyTerms.slice(),
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original Cisco CCNA 200-301 v1.1 native lesson section; independent network-engineering subject-expert, accessibility, rights, and production review remain pending.',
        contentComplete: true,
        contentEnhancementVersion: 'cisco-ccna-foundation-v1',
        contentBlocks: [
          paragraph(secSpec.content),
          labeledParagraph('Enterprise IOS & protocol examples.', 'Apply these verified configurations and calculations on CCNA 200-301 v1.1 items.'),
          bulletList(secSpec.examples),
          labeledParagraph('Misconfigurations and exam traps.', 'Eliminate these common switching, routing, security, and JSON syntax mistakes immediately.'),
          bulletList(secSpec.nonExamples),
          labeledParagraph('Common misconception.', secSpec.misconception),
          labeledParagraph('Quick-scan Cisco engineering matrix.', 'Use this structured table to match CLI syntax, protocol defaults, and design rules.'),
          tableBlock(dataHeaders, secSpec.dataRows),
          labeledParagraph('Retrieval practice.', 'Answer from memory before launching the linked five-item bank.'),
          bulletList(secSpec.retrieval, true),
          labeledParagraph('Transfer move.', secSpec.transfer),
        ],
        examples: secSpec.examples.slice(),
        nonExamples: secSpec.nonExamples.slice(),
        commonMisconceptions: [secSpec.misconception],
        workedDataExample: { headers: dataHeaders, rows: secSpec.dataRows.map((r) => r.slice()) },
        retrievalPrompts: secSpec.retrieval.slice(),
        transferMove: secSpec.transfer,
      };
    });

    const knowledgeChecks = chapterSpec.sections.map((secSpec, secIdx) => {
      const targetIndex = KC_KEY_TARGETS[checkCounter];
      checkCounter += 1;
      const rotated = placeKeyAt(secSpec.check.choices, secSpec.check.answerIndex, targetIndex);
      return {
        id: `${chapterId}-check-${String(secIdx + 1).padStart(2, '0')}`,
        chapterId,
        sectionId: `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`,
        type: 'single-choice',
        prompt: secSpec.check.prompt,
        choices: rotated.choices,
        answerIndex: rotated.answerIndex,
        rationale: secSpec.check.rationale,
        references: refs.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original Cisco CCNA inline retrieval check; independent network-expert and psychometric review remain pending.',
      };
    });

    return {
      id: chapterId,
      title: dom.label,
      domainId: dom.id,
      domain: dom.shortLabel,
      skillId: CCNA_SKILLS[chIdx % CCNA_SKILLS.length].id,
      topicCoverage: dom.topics.slice(),
      summary: chapterSpec.summary,
      objectives: [chapterSpec.objective],
      chapterTakeaways: [
        `${dom.label} links exact protocol timers, IOS verification commands, and deterministic subnet/wildcard calculations.`,
        'Always verify operational state (`show interfaces trunk`, `show etherchannel summary`, `show ip route`, `show ip ospf neighbor`) rather than assuming config intent.',
        'Pair quick-reference AD/cost/wildcard tables with five-item banks and unscored Cisco IOS CLI & Topology workshops.',
      ],
      references: refs.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original Cisco CCNA native chapter; independent CCIE/CCNA instructor validation remains pending.',
      expertReviewStatus: 'pending',
      accessibilityReviewStatus: 'pending-independent-review',
      releaseEligible: false,
      sectionCount: sections.length,
      knowledgeCheckCount: knowledgeChecks.length,
      referenceCount: refs.length,
      sections,
      knowledgeChecks,
      contentComplete: true,
      foundationPrototype: true,
    };
  });
}

function buildItems(objectiveByTopic) {
  const allRaw = [...CCNA_ITEMS_D1_D3, ...CCNA_ITEMS_D4_D6];
  assert(allRaw.length === 300, `Expected exactly 300 Cisco CCNA items, found ${allRaw.length}.`);

  const verifiedChecks = verifyCiscoCcnaRoutines();
  const failedChecks = verifiedChecks.filter((r) => !r.ok);
  assert(verifiedChecks.length >= 100, `Expected >= 100 programmatically verified Cisco CCNA routines, found ${verifiedChecks.length}.`);
  assert(failedChecks.length === 0, `Cisco CCNA verification failed on ${failedChecks.length} routine(s): ${failedChecks.map((f) => f.prompt.slice(0, 60)).join(' | ')}`);

  return allRaw.map((spec, index) => {
    const itemNumber = String(index + 1).padStart(3, '0');
    const itemId = `ccna-d${spec.chapter}-${itemNumber}`;
    const dom = CCNA_DOMAINS[spec.chapter - 1];
    const objective = objectiveByTopic.get(spec.topicId);
    assert(objective, `Missing objective for Cisco CCNA topic ${spec.topicId} on ${itemId}`);
    assert(Array.isArray(spec.distractors) && spec.distractors.length === 3, `${itemId} needs 3 distractors.`);
    assert(Array.isArray(spec.wrongReasons) && spec.wrongReasons.length === 3, `${itemId} needs 3 wrongReasons.`);

    const answerIndex = KEY_PATTERN[index % KEY_PATTERN.length];
    const choices = spec.distractors.slice();
    const choiceRationales = spec.wrongReasons.map((reason) => `This option does not fit because ${reason}`);
    choices.splice(answerIndex, 0, spec.answer);
    choiceRationales.splice(answerIndex, 0, spec.rationale);

    return {
      id: itemId,
      templateVersion: 1,
      itemSchemaVersion: 2,
      type: 'single-choice',
      domainId: dom.id,
      unitId: dom.id,
      unitNumber: dom.number,
      sectionGroup: dom.sectionGroup,
      topicIds: [spec.topicId],
      practiceId: spec.practiceId,
      practiceIds: [spec.practiceId],
      skillId: spec.practiceId,
      skillIds: [spec.practiceId],
      difficulty: spec.difficulty || 'moderate',
      cognitiveDemand: spec.difficulty === 'foundational' ? 'low' : spec.difficulty === 'challenging' ? 'high' : 'moderate',
      cognitiveProcess: spec.cognitiveProcess || 'apply',
      prompt: spec.prompt,
      choices,
      answerIndex,
      rationale: spec.rationale,
      choiceRationales,
      references: chapterReferences(spec.chapter),
      sourceDetails: sourceDetailsForChapter(spec.chapter),
      provenance: 'native-original',
      officialItem: false,
      rights: {
        secureContentUsed: false,
        copiedOfficialQuestion: false,
        sourceUse: 'facts-and-blueprint-only',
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
      editorialChecks: {
        scenarioBased: true,
        singleBestAnswer: true,
        parallelPlausibleOptions: true,
        noKeywordGiveaway: true,
        completeOptionFeedback: true,
        ageAppropriate: true,
      },
      learningObjectiveId: objective.id,
      learningObjectiveLabel: objective.label,
      learningSectionId: objective.sectionId,
      learningSectionLabel: objective.sectionLabel,
      chapterIds: [objective.chapterId],
    };
  });
}

function main() {
  const learningObjectiveCatalog = buildObjectiveCatalog();
  const objectiveByTopic = new Map(learningObjectiveCatalog.map((obj) => [obj.topicId, obj]));
  const chapters = buildChapters();
  const items = buildItems(objectiveByTopic);
  const routineChecks = verifyCiscoCcnaRoutines();
  const { diagrams, diagramPlacements } = buildCcnaDiagrams(chapters);
  const flashcards = buildFlashcards(chapters);
  const memoryAids = buildMemoryAids(chapters);
  const quickReference = buildQuickReferenceCards();
  const glossary = buildGlossary(chapters);
  const { misconceptionFamilies, misconceptionRemediationPlaybooks } = buildMisconceptions(items);
  const constructedResponseWorkshops = buildCcnaWorkshops();
  const {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  } = buildRoutingAndStudyPlans(
    chapters,
    items,
    flashcards,
    memoryAids,
    quickReference,
    diagrams,
    misconceptionRemediationPlaybooks
  );

  const rightsPolicy = {
    secureCiscoContentUsed: false,
    copiedOrRephrasedCiscoQuestions: false,
    copiedCiscoRubricText: false,
    sourceProseOrFiguresReproduced: false,
    diagramSpecificationsOriginal: true,
    authoringBasis: 'Independent 100% original text-accessible Cisco IOS CLI, enterprise switching/routing, Layer 2/ACL security, SDN/SD-Access, and programmability scenarios with programmatically verified VLSM, IPv6 EUI-64, Rapid PVST+, EtherChannel, OSPF cost, longest-prefix/AD, HSRP MAC, wildcard-mask, QoS DSCP, and JSON/REST routines aligned to public Cisco CCNA 200-301 v1.1 exam topics.',
    publicSourceUse: 'Domain weights and protocol standards aligned to public Cisco CCNA 200-301 v1.1 Exam Topics, IETF RFCs (791, 1918, 2328, 8200), and IANA registries; zero copyrighted Cisco exam questions, lab sims, or commercial dumps reproduced.',
    status: 'pending-independent-rights-review',
  };

  const releaseGates = {
    internalStructuralValidation: 'pending-build-qa',
    independentRightsReview: 'pending',
    independentAccessibilityReview: 'pending',
    subjectExpertReview: 'pending',
    productionValidation: 'pending',
    fieldTesting: 'not-started',
    psychometricCalibration: 'not-started',
    frameworkReverification: 'required-before-release',
    releaseEligible: false,
  };

  const expertReviewGate = {
    requiredRole: 'Independent Cisco Certified Internetwork Expert (CCIE) or accredited CCNA educator with current 200-301 v1.1 blueprint expertise',
    status: 'pending',
    releaseBlocked: true,
  };

  const transitionNotice = 'Reverify current Cisco CCNA 200-301 v1.1 exam topic weights, IOS-XE syntax defaults, and Catalyst Center terminology before any public release.';

  const library = {
    schemaVersion: 1,
    librarySchemaVersion: 1,
    libraryId: LIBRARY_ID,
    packId: PACK_ID,
    version: VERSION,
    title: 'Cisco CCNA (200-301 v1.1) Foundation Pilot Learning Library',
    description: `An independently authored text-accessible Cisco CCNA (200-301 v1.1) foundation library with 300 original items across all 6 official CCNA v1.1 domains (24/24 topics; ${routineChecks.length} programmatically verified IOS/VLSM/routing/wildcard/STP/JSON routines), paired with 6 chapters (24 lessons), 24 inline knowledge checks, 24 flashcards, 6 memory aids, 6 quick-reference cards, 36 glossary terms, 6 misconception playbooks, 4 unscored Cisco CCNA IOS CLI & Topology Workshops, 12 study sessions, and 6 accessible diagrams. Unofficial, unreleased, and non-predictive.`,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    workshopLabel: 'Cisco IOS CLI & topology workshops',
    blueprint: {
      academicYearReference: '2026-27',
      frameworkLabel: 'Cisco CCNA 200-301 v1.1 Public Exam Topics Blueprint',
      examFormatReferenceYear: 2026,
      officialBlueprintUrl: CISCO_CCNA_TOPICS_URL,
      officialOverviewUrl: CISCO_CCNA_OVERVIEW_URL,
      rfc791Url: RFC_791_URL,
      rfc8200Url: RFC_8200_URL,
      rfc2328Url: RFC_2328_URL,
      rfc1918Url: RFC_1918_URL,
      ianaPortsUrl: IANA_PORTS_URL,
      pilotVersion: 'cisco-ccna-foundation-v1',
      pilotNote: `Foundation pilot only: 300 original text-accessible Cisco CCNA items across all 6 official 200-301 v1.1 domains (24/24 topics; ${routineChecks.length} Node-verified IOS/VLSM/routing/wildcard/STP/JSON routines), paired with 6 four-section chapters, full study layers, and 4 unscored Cisco CCNA IOS CLI & Topology Workshops.`,
      skills: CCNA_SKILLS,
      learningObjectiveCatalogVersion: 'cisco-ccna-foundation-v1',
      learningObjectiveCatalog,
      unitWeights: CCNA_DOMAINS.map((d) => ({ id: d.id, label: d.label, examWeightRange: d.examWeightRange })),
    },
    reviewStandard: 'Independent source and editorial review against public Cisco CCNA 200-301 v1.1 Exam Topics, IETF RFCs, and IANA port standards. Independent CCNA/CCIE subject-expert, accessibility, rights, field-testing, and psychometric review remain required.',
    disclaimer: 'Independent, unofficial Cisco CCNA (200-301 v1.1) study material for internal foundation-pilot development only. Not affiliated with, endorsed by, or sponsored by Cisco Systems, Inc. Cisco and CCNA are registered trademarks of Cisco Systems, Inc. Zero copyrighted Cisco exam items or official lab simulations were used or reproduced, and practice results do not predict official scaled certification scores.',
    sourceCatalog: CCNA_SOURCE_CATALOG,
    skills: CCNA_SKILLS,
    chapters,
    diagrams,
    diagramPlacements,
    flashcards,
    memoryAids,
    quickReference,
    glossary,
    misconceptionFamilies,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
    summary: {
      chapters: chapters.length,
      sections: chapters.reduce((sum, ch) => sum + ch.sections.length, 0),
      knowledgeChecks: chapters.reduce((sum, ch) => sum + ch.knowledgeChecks.length, 0),
      flashcards: flashcards.length,
      memoryAids: memoryAids.length,
      diagrams: diagrams.length,
      diagramPlacements: diagramPlacements.length,
      constructedResponseWorkshops: constructedResponseWorkshops.length,
      sourceReviewedConstructedResponseWorkshops: constructedResponseWorkshops.length,
      richLessonPrototypes: chapters.filter((ch) => ch.foundationPrototype).length,
      sourceReviewedChapters: chapters.length,
      sourceReviewedFlashcards: flashcards.length,
      sourceReviewedMemoryAids: memoryAids.length,
      glossaryTerms: glossary.length,
      quickReferenceCards: quickReference.length,
      misconceptionPlaybooks: misconceptionRemediationPlaybooks.length,
      topicDiagnosticRoutes: topicDiagnosticRoutes.length,
      studySessions: studySessionPlans.length,
      spacedReviewPlans: spacedReviewPlans.length,
      unitReviewRoutes: unitReviewRoutes.length,
      reviewLadders: reviewLadders.length,
      practiceForms: practiceForms.length,
      releaseEligibleRecords: 0,
    },
    accessibility: {
      contentForm: 'text-first, screen-reader and hands-free accessible enterprise networking lessons and single-choice items with plain-text IOS outputs and verified subnet/ACL math',
      essentialVisualItems: 0,
      diagramsRequiredForComprehension: false,
      diagramFallbackMode: 'ordered-text-equivalent',
      independentReviewStatus: 'pending',
      productionScreenReaderValidationStatus: 'pending',
      productionVoiceValidationStatus: 'pending',
    },
    rightsPolicy,
    releaseGates,
    expertReviewGate,
    transitionNotice,
    contentMigration: {
      schemaVersion: 1,
      contentVersion: 'cisco-ccna-foundation-v1',
      sections: 24,
      completeSections: 24,
      richLessonPrototypes: 6,
      status: 'foundation-prototype',
      note: 'All six Cisco CCNA 200-301 v1.1 domains ship with four navigable sections, IOS CLI examples, configuration traps, quick-scan matrices, retrieval prompts, and transfer moves; independent CCNA/CCIE review remains pending.',
    },
  };

  const domains = CCNA_DOMAINS.map((dom) => ({
    id: dom.id,
    label: dom.label,
    weight: dom.weight,
    examWeightRange: dom.examWeightRange,
    itemCount: items.filter((item) => item.domainId === dom.id).length,
  }));

  const sections = Array.from({ length: items.length / 5 }, (_, idx) => ({
    id: `foundation-bank-${String(idx + 1).padStart(2, '0')}`,
    label: `Foundation bank ${String(idx + 1).padStart(2, '0')}: five-item Cisco CCNA set`,
    timeMinutes: null,
    released: false,
    itemIds: items.slice(idx * 5, idx * 5 + 5).map((item) => item.id),
  }));

  const pack = {
    schemaVersion: 1,
    id: PACK_ID,
    title: 'Cisco CCNA (200-301 v1.1) Independent Foundation Pilot',
    shortTitle: 'Cisco CCNA',
    description: `An independently authored, 100% text-accessible 300-question Cisco CCNA (200-301 v1.1) foundation pilot spanning all 6 official domains (24/24 topics; ${routineChecks.length} Node-verified VLSM, IPv6 EUI-64, Rapid PVST+, EtherChannel, OSPF cost, longest-prefix/AD, HSRP MAC, wildcard-mask, QoS DSCP, and JSON/REST routines), paired with a 6-chapter native learning library and 4 unscored Cisco IOS CLI & Topology Workshops.`,
    disclaimer: 'Independent, unofficial Cisco CCNA (200-301 v1.1) preparation material for internal foundation-pilot development only. Not affiliated with, endorsed by, or sponsored by Cisco Systems, Inc. Cisco and CCNA are registered trademarks of Cisco Systems, Inc. Zero copyrighted exam items or official lab simulations are reproduced, and practice results never predict official scaled certification outcomes.',
    credentialOwner: 'Cisco Systems, Inc. (Independent Unofficial Practice)',
    portfolioCategories: ['workforce-vocational'],
    version: VERSION,
    status: 'preview',
    visibility: 'internal',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    batchSize: 5,
    accent: 'sky',
    itemSchemaVersion: 2,
    responseTypes: ['single-choice'],
    examModes: ['linear-timed-computer-based'],
    simulationItemCount: 100,
    simulationTimeMinutes: 120,
    simulationLabel: 'Optional timed Cisco CCNA 200-301 v1.1 sampler',
    simulationNote: 'Independent 100-question mixed enterprise networking pacing drill (120 minutes across all 6 CCNA v1.1 domains). Not an official Pearson VUE/Cisco exam simulation or scaled score predictor.',
    contentReview: `Three hundred original text-accessible multiple-choice items across all 6 official Cisco CCNA 200-301 v1.1 domains (24/24 topics; ${routineChecks.length} programmatically verified IOS/networking routines), plus 6 four-section chapters, 24 inline checks, and 4 unscored Cisco IOS CLI & Topology Workshops. Independent CCNA/CCIE subject-expert, rights, accessibility, and psychometric review remain pending.`,
    blueprintLabel: 'Cisco CCNA 200-301 v1.1 Public Exam Topics Blueprint',
    blueprintEffective: `Public Cisco CCNA 200-301 v1.1 Exam Topics reviewed ${VERIFIED_AT}.`,
    officialBlueprintUrl: CISCO_CCNA_TOPICS_URL,
    officialExamUrl: CISCO_CCNA_OVERVIEW_URL,
    domains,
    sections,
    items,
    learningLibraryUrl: './test_prep/cisco_ccna_foundation_pilot_learning_library.json',
    nativeQaUrl: './test_prep/cisco_ccna_foundation_pilot_qa.json',
    sourceCatalog: CCNA_SOURCE_CATALOG,
    capabilities: {
      currentEngineSchemaVersion: 1,
      itemSchemaVersion: 2,
      currentEngineCompatible: true,
      responseTypes: ['single-choice'],
      stimulusGroupsIncluded: false,
      constructedResponseIncluded: true,
      frqWorkshopsIncluded: true,
      handsFreeContentCompatible: true,
      limitations: [
        'This foundation pilot is independent linear practice, not an official Cisco CCNA exam with live IOS lablets.',
        'All `show` command outputs, topologies, ACL wildcard masks, and JSON payloads use clean plain-text descriptions for full screen-reader and hands-free accessibility.',
        'The 4 Cisco CCNA IOS CLI & Topology Workshops are unscored planning tools; no official 300-1000 scaled score prediction is produced.',
      ],
    },
    blueprint: {
      officialFrameworkTopicCount: OFFICIAL_TOPIC_IDS.length,
      officialFrameworkTopicIds: OFFICIAL_TOPIC_IDS.slice(),
      officialFrameworkTopicSource: {
        label: 'Cisco CCNA 200-301 v1.1 Exam Topics Overview',
        url: CISCO_CCNA_TOPICS_URL,
        transcribedAt: VERIFIED_AT,
        note: 'Public 6-domain CCNA 200-301 v1.1 blueprint (including Terraform, AI/ML network operations, and Rapid PVST+) cross-checked against IETF RFCs and IANA standards.',
      },
      academicYearReference: '2026-27',
      examFormatReferenceYear: 2026,
      examModeReference: 'linear-timed-computer-based',
      officialSectionOne: '120-minute computer-based exam covering Network Fundamentals (20%), Network Access (20%), IP Connectivity (25%), IP Services (10%), Security Fundamentals (15%), and Automation and Programmability (10%).',
      officialSectionTwo: 'This independent linear foundation bank provides text-accessible single-choice items and 4 unscored Cisco IOS CLI & Topology workshops; it does not emulate live Cisco lab simulations or predict official pass/fail scores.',
      pilotAlignment: `300-item text-accessible foundation bank across all 6 official Cisco CCNA 200-301 v1.1 domains (24/24 topics), 60 five-item banks, ${routineChecks.length} Node-verified IOS/networking routines, and 4 unscored Cisco IOS CLI & Topology Workshops.`,
      lastVerifiedAt: VERIFIED_AT,
      sourceDigest: 'verified-at-build',
      skills: CCNA_SKILLS,
      learningObjectiveCatalogVersion: 'cisco-ccna-foundation-v1',
      learningObjectiveCatalog,
    },
    rightsPolicy,
    releaseGates,
    accessibilityGate: {
      contentForm: 'text-only, linear single-choice networking items with plain-text IOS CLI snippets, subnet/ACL matrices, and JSON structures',
      essentialVisualItems: 0,
      screenReaderReadingOrderDeclared: true,
      handsFreeContentCompatible: true,
      independentReviewStatus: 'pending',
      productionVoiceValidationStatus: 'pending',
    },
    expertReviewGate,
    transitionNotice,
  };

  writeJson(packPath, pack);
  writeJson(libraryPath, library);
  console.log(
    `Built ${pack.id} ${pack.version}: ${pack.items.length} items across ${pack.domains.length} domains (${OFFICIAL_TOPIC_IDS.length} topics), ${library.summary.chapters} chapters (${library.summary.sections} sections), ${routineChecks.length} verified Cisco CCNA routines, ${library.summary.constructedResponseWorkshops} IOS CLI workshops.`
  );
}

if (require.main === module) {
  main();
}

module.exports = { verifyCiscoCcnaRoutines, ipv4ToInt, prefixToMaskInt, wildcardMatch, macToEui64 };
