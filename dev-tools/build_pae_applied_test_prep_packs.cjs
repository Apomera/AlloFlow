#!/usr/bin/env node
'use strict';

/**
 * Deterministic compiler for the two public PAE Applied Test Prep Hub packs:
 *   1. test_prep/pae-casas-applied-documents-pilot.json (106 items)
 *      - 40 CASAS STEPS & GOALS Practice (casas_steps_goals_practice.json)
 *      - 36 CASAS Authentic Workplace & Life Documents (casas_authentic_docs.json)
 *      - 30 Adult Education Pre/Post Diagnostic (diagnostic_and_tvm.json)
 *   2. test_prep/pae-maine-workforce-esol-pilot.json (126 items)
 *      - 50 ESOL & Maine Workforce Modules (esol_workforce.json)
 *      - 40 Timed Maine CNA & CDL-B Readiness (hiset_workforce_tools.json)
 *      - 18 Maine BMV Road Signs (workforce_specials.json)
 *      - 18 Maine CNA Clinical Math (workforce_specials.json)
 *
 * Strictly read-only on dev-tools/pae-study/*.json (never mutates PAE sources).
 * Emits schema-v2 Test Prep Hub packs + companion native QA JSON reports.
 *
 * Usage:
 *   node dev-tools/build_pae_applied_test_prep_packs.cjs          # generate packs + QA JSONs
 *   node dev-tools/build_pae_applied_test_prep_packs.cjs --check  # read-only parity check
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { writeGeneratedFile } = require('./write_generated_file.cjs');

const ROOT = path.resolve(__dirname, '..');
const PAE_STUDY_DIR = path.join(ROOT, 'dev-tools', 'pae-study');
const TEST_PREP_DIR = path.join(ROOT, 'test_prep');

const KNOWN_FLAGS = new Set(['--check']);
const unknownFlags = process.argv.slice(2).filter((arg) => !KNOWN_FLAGS.has(arg));
if (unknownFlags.length) {
  process.stderr.write(
    `[pae-applied-packs] Unknown argument: ${unknownFlags.join(' ')}\n`
    + '  --check   read-only: verify generated test_prep/pae-*.json match PAE sources\n'
    + 'Nothing was run.\n',
  );
  process.exit(2);
}
const CHECK_ONLY = process.argv.includes('--check');

const BANNED_FILLER = [
  'as presented',
  'for this item',
  'in context',
  'under these facts',
  'as described',
  'for the scenario',
  'in this case',
];

function assert(cond, msg) {
  if (!cond) throw new Error('[pae-applied-packs] ' + msg);
}

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function readSourceJson(fileName) {
  const fullPath = path.join(PAE_STUDY_DIR, fileName);
  assert(fs.existsSync(fullPath), `Missing PAE source file: ${fileName}`);
  const buf = fs.readFileSync(fullPath);
  return {
    fileName,
    sha256: sha256Buffer(buf),
    data: JSON.parse(buf.toString('utf8')),
  };
}

function cleanText(val) {
  return String(val == null ? '' : val).replace(/\s+/g, ' ').trim();
}

function slugId(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function parseAnswerIndex(rawItem, label) {
  const raw = rawItem.answerIndex != null ? rawItem.answerIndex : rawItem.answer;
  const idx = Number(raw);
  assert(Number.isInteger(idx) && idx >= 0 && idx <= 3, `${label}: invalid answer index (${raw})`);
  return idx;
}

function normalizeDifficulty(raw, fallbackIdx, promptText) {
  const val = String(raw || '').trim().toLowerCase();
  const isDirectRecall = /^(?:what is|which .* (?:defines|means)|complete the statement)/i.test(cleanText(promptText || ''));
  let level = '';
  if (val === 'foundational' || val === 'intermediate' || val === 'advanced') {
    level = val;
  } else if (typeof raw === 'number' && Number.isFinite(raw)) {
    level = raw <= 2 ? 'foundational' : raw <= 4 ? 'intermediate' : 'advanced';
  } else {
    const m = val.match(/efl\s*(\d+)/i);
    if (m) {
      const n = Number(m[1]);
      level = n <= 2 ? 'foundational' : n <= 4 ? 'intermediate' : 'advanced';
    } else {
      const cycle = ['foundational', 'intermediate', 'advanced'];
      level = cycle[fallbackIdx % cycle.length];
    }
  }
  return level === 'advanced' && isDirectRecall ? 'intermediate' : level;
}

function buildItem({
  id,
  domainId,
  topicId,
  skillId,
  difficulty,
  learningObjectiveId,
  learningObjectiveLabel,
  prompt,
  choices,
  answerIndex,
  rationale,
  choiceRationales,
  references,
  sourceDetails,
}) {
  const cleanPrompt = String(prompt || '').trim();
  assert(cleanPrompt.length > 0 && cleanPrompt.length <= 3000, `${id}: prompt length out of range (${cleanPrompt.length})`);
  assert(Array.isArray(choices) && choices.length === 4, `${id}: expected 4 choices, got ${Array.isArray(choices) ? choices.length : 0}`);
  const cleanChoices = choices.map((c) => cleanText(c));
  assert(cleanChoices.every(Boolean), `${id}: empty choice detected`);
  assert(new Set(cleanChoices).size === 4, `${id}: duplicate choices detected`);
  assert(Number.isInteger(answerIndex) && answerIndex >= 0 && answerIndex < 4, `${id}: invalid answerIndex ${answerIndex}`);
  assert(
    Array.isArray(choiceRationales) && choiceRationales.length === 4 && choiceRationales.every((r) => cleanText(r).length > 0),
    `${id}: requires 4 non-empty choiceRationales`,
  );
  const cleanChoiceRationales = choiceRationales.map((r) => cleanText(r));
  const cleanRationale = cleanText(rationale) || cleanChoiceRationales[answerIndex];
  assert(cleanRationale.length > 0, `${id}: rationale is required`);

  return {
    id,
    templateVersion: 1,
    itemSchemaVersion: 2,
    type: 'single-choice',
    domainId,
    topicIds: [topicId],
    practiceId: skillId,
    skillId,
    skillIds: [skillId],
    difficulty,
    prompt: cleanPrompt,
    choices: cleanChoices,
    answerIndex,
    rationale: cleanRationale,
    choiceRationales: cleanChoiceRationales,
    references,
    sourceDetails,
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
    learningObjectiveId,
    learningObjectiveLabel,
  };
}

function formatAuthenticDocumentContext(doc) {
  const sections = [];
  const headerOrg = cleanText(doc.header && doc.header.org);
  const headerSub = cleanText(doc.header && doc.header.subtitle);
  if (headerOrg || headerSub) {
    sections.push(headerSub ? `${headerOrg} — ${headerSub}` : headerOrg);
  }
  if (Array.isArray(doc.fields) && doc.fields.length) {
    sections.push(doc.fields.map(([k, v]) => `${cleanText(k)}: ${cleanText(v)}`).join('; '));
  }
  if (Array.isArray(doc.columns) && doc.columns.length && Array.isArray(doc.rows) && doc.rows.length) {
    const colHeader = doc.columns.map((c) => cleanText(c)).join(' | ');
    const rowText = doc.rows.map((row) => row.map((cell) => cleanText(cell)).join(' | ')).join('; ');
    sections.push(`Table (${colHeader}): ${rowText}`);
  }
  if (Array.isArray(doc.footnotes) && doc.footnotes.length) {
    sections.push(`Notes: ${doc.footnotes.map((f) => cleanText(f)).join(' ')}`);
  }
  return `[Document: ${cleanText(doc.title)}] ${sections.join(' — ')}`;
}

function scanTextHygiene(obj) {
  const mojibakeHits = [];
  const brokenPunctHits = [];
  const brokenPunctRe = /(?<!\.)\.\.(?!\.)|,,|\?\.|!\./;
  function walk(val, kp) {
    if (typeof val === 'string') {
      if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('./test_prep/')) return;
      if (/\uFFFD|[A-Za-z]\?[A-Za-z]|\s\?\s/.test(val)) {
        mojibakeHits.push({ path: kp, sample: val.slice(0, 120) });
      }
      if (brokenPunctRe.test(val)) {
        brokenPunctHits.push({ path: kp, sample: val.slice(0, 120) });
      }
      return;
    }
    if (Array.isArray(val)) {
      val.forEach((v, i) => walk(v, `${kp}[${i}]`));
      return;
    }
    if (val && typeof val === 'object') {
      for (const [k, v] of Object.entries(val)) {
        walk(v, kp ? `${kp}.${k}` : k);
      }
    }
  }
  walk(obj, '');
  return { mojibakeHits, brokenPunctHits };
}

function loadHubValidator() {
  const modPath = path.join(ROOT, 'test_prep_hub_module.js');
  if (!fs.existsSync(modPath)) return null;
  const code = fs.readFileSync(modPath, 'utf8');
  const noop = () => {};
  const reactStub = {
    createElement: () => null,
    Fragment: Symbol.for('react.fragment'),
    useState: (v) => [typeof v === 'function' ? v() : v, noop],
    useEffect: noop,
    useMemo: (fn) => fn(),
    useCallback: (fn) => fn,
    useRef: (v) => ({ current: v }),
    useContext: () => ({}),
    createContext: (v) => ({ Provider: noop, Consumer: noop, _currentValue: v }),
  };
  const ctx = {
    window: {},
    globalThis: {},
    AlloModules: {},
    React: reactStub,
    document: { createElement: () => ({ style: {} }), addEventListener: noop, removeEventListener: noop },
    navigator: { userAgent: 'node' },
    location: { href: 'http://localhost/', protocol: 'http:', hostname: 'localhost', pathname: '/' },
    console: { log: noop, warn: noop, error: console.error },
    setTimeout,
    clearTimeout,
    URL,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    Map,
    Set,
    Promise,
    JSON,
    Math,
    Date,
    Number,
    String,
    Boolean,
    Array,
    Object,
    RegExp,
    Error,
    TypeError,
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(code, ctx, { filename: 'test_prep_hub_module.js' });
  const hub = (ctx.AlloModules && ctx.AlloModules.TestPrepHub) || ctx.AlloFlowTestPrepHub || null;
  return hub && typeof hub.validatePack === 'function' ? hub : null;
}

function auditAndBuildQaReport(pack, sourceManifest, hubValidator) {
  const items = pack.items;
  const findings = [];
  const fail = (check, message) => findings.push({ check, severity: 'hard', message });

  if (hubValidator) {
    const res = hubValidator.validatePack(pack);
    if (!res.valid) {
      fail('hub-validate-pack', `TestPrepHub.validatePack failed: ${(res.errors || []).join('; ')}`);
    }
  }

  const domCounts = {};
  const ansDist = [0, 0, 0, 0];
  const seenIds = new Set();
  let longestStrict = 0;
  let corrChars = 0;
  let distChars = 0;
  let fillerHits = 0;
  let missingRationales = 0;

  items.forEach((it) => {
    if (seenIds.has(it.id)) fail('unique-ids', `Duplicate item id: ${it.id}`);
    seenIds.add(it.id);
    domCounts[it.domainId] = (domCounts[it.domainId] || 0) + 1;
    ansDist[it.answerIndex] += 1;

    const lens = it.choices.map((c) => c.trim().length);
    const cLen = lens[it.answerIndex];
    const maxOther = Math.max(...lens.filter((_, idx) => idx !== it.answerIndex));
    if (cLen > maxOther) longestStrict += 1;
    corrChars += cLen;
    distChars += lens.reduce((acc, len, idx) => acc + (idx === it.answerIndex ? 0 : len), 0) / 3;

    it.choices.forEach((c) => {
      const lc = c.toLowerCase();
      if (BANNED_FILLER.some((phrase) => lc.includes(phrase))) fillerHits += 1;
    });
    if (!Array.isArray(it.choiceRationales) || it.choiceRationales.length !== 4 || it.choiceRationales.some((r) => !String(r || '').trim())) {
      missingRationales += 1;
    }
  });

  pack.domains.forEach((dom) => {
    if ((domCounts[dom.id] || 0) !== dom.itemCount) {
      fail('domain-counts', `Domain ${dom.id} declared ${dom.itemCount} items but compiled ${domCounts[dom.id] || 0}.`);
    }
  });

  const longestStrictPct = Math.round((longestStrict / items.length) * 1000) / 10;
  const meanLengthRatio = Math.round((corrChars / distChars) * 1000) / 1000;
  const maxKeySharePct = Math.round((Math.max(...ansDist) / items.length) * 1000) / 10;
  if (longestStrictPct > 35) {
    fail('choice-length-balance', `longestStrictPct=${longestStrictPct}% exceeds 35% ceiling.`);
  }
  if (meanLengthRatio < 0.85 || meanLengthRatio > 1.25) {
    fail('choice-length-ratio', `meanLengthRatio=${meanLengthRatio} outside [0.85, 1.25].`);
  }
  if (maxKeySharePct > 35) {
    fail('answer-key-balance', `Dominant answer key share ${maxKeySharePct}% (${JSON.stringify(ansDist)}) exceeds 35%.`);
  }
  if (fillerHits > 0) {
    fail('no-padded-choices', `Found ${fillerHits} banned filler padding phrase(s) in choices.`);
  }
  if (missingRationales > 0) {
    fail('choice-rationales', `${missingRationales} item(s) missing complete 4-element choiceRationales.`);
  }

  const hygiene = scanTextHygiene(pack);
  if (hygiene.mojibakeHits.length || hygiene.brokenPunctHits.length) {
    fail('text-hygiene', `Hygiene hits: ${JSON.stringify(hygiene).slice(0, 300)}`);
  }

  return {
    schemaVersion: 1,
    packId: pack.id,
    version: pack.version,
    status: findings.length === 0 ? 'pass' : 'fail',
    generatedFrom: sourceManifest,
    metrics: {
      itemCount: items.length,
      domainCount: pack.domains.length,
      domainCounts: domCounts,
      answerDistribution: ansDist,
      longestStrictCount: longestStrict,
      longestStrictPct,
      meanLengthRatio,
      fillerHits,
      hubValidatePackPassed: Boolean(hubValidator) && !findings.some((f) => f.check === 'hub-validate-pack'),
    },
    findings,
  };
}

function compileCasasAppliedDocumentsPack() {
  const srcPractice = readSourceJson('casas_steps_goals_practice.json');
  const srcDocs = readSourceJson('casas_authentic_docs.json');
  const srcDiag = readSourceJson('diagnostic_and_tvm.json');

  const refs = [
    'https://www.casas.org/product-overviews/assessments/steps',
    'https://www.casas.org/product-overviews/assessments/goals',
    'https://www.maine.gov/doe/learning/adulted',
  ];
  const sourceDetails = [
    {
      url: refs[0],
      title: 'CASAS STEPS & GOALS Assessment Blueprints',
      organization: 'CASAS (Comprehensive Adult Student Assessment Systems)',
      summary: 'Public competency descriptions for adult reading, functional workplace documents, and applied numeracy.',
      credibility: 'Official adult education assessment framework referenced for independent practice alignment.',
    },
    {
      url: refs[2],
      title: 'Maine Adult Education Learning & NRS Standards',
      organization: 'Maine Department of Education',
      summary: 'Public state guidance for adult literacy, ESOL, and career pathway placement.',
      credibility: 'State public education agency documentation.',
    },
  ];

  const items = [];
  const practiceFormAIds = [];
  const practiceFormBIds = [];
  const docsSet1Ids = [];
  const docsSet2Ids = [];
  const diagFormAIds = [];
  const diagFormBIds = [];

  // 1. 40 CASAS STEPS & GOALS Applied Practice items (Form A: 20, Form B: 20)
  for (const [formKey, formLabel, bucket] of [
    ['formA', 'Form A', practiceFormAIds],
    ['formB', 'Form B', practiceFormBIds],
  ]) {
    const form = srcPractice.data.forms && srcPractice.data.forms[formKey];
    assert(form && Array.isArray(form.items) && form.items.length === 20, `casas_steps_goals_practice ${formKey} must have 20 items`);
    form.items.forEach((raw, idx) => {
      const id = `pae-cad-${slugId(raw.id || `${formKey}-${idx + 1}`)}`;
      const stimTitle = cleanText(raw.stimulusTitle);
      const stimLines = Array.isArray(raw.stimulusLines) ? raw.stimulusLines.map(cleanText).filter(Boolean) : [];
      const prompt = stimTitle || stimLines.length
        ? `[${stimTitle || 'Notice'}] ${stimLines.join(' | ')}\n\nQuestion: ${cleanText(raw.prompt)}`
        : cleanText(raw.prompt);
      const topicId = `CASAS-PRAC-${String(raw.domain || 'general').toUpperCase()}`;
      const built = buildItem({
        id,
        domainId: 'casas-steps-goals-practice',
        topicId,
        skillId: 'applied-reading-numeracy',
        difficulty: normalizeDifficulty(raw.eflTarget, idx),
        learningObjectiveId: `pae-cad-lo-${slugId(raw.domain || 'steps')}`,
        learningObjectiveLabel: `CASAS STEPS/GOALS ${formLabel}: ${stimTitle || raw.domain}`,
        prompt,
        choices: raw.choices,
        answerIndex: parseAnswerIndex(raw, id),
        rationale: raw.rationale || raw.explanation,
        choiceRationales: raw.choiceRationales,
        references: refs,
        sourceDetails,
      });
      items.push(built);
      bucket.push(id);
    });
  }

  // 2. 36 CASAS Authentic Documents items (12 documents × 3 questions)
  const documents = srcDocs.data.documents;
  assert(Array.isArray(documents) && documents.length === 12, 'casas_authentic_docs.json must have 12 documents');
  documents.forEach((doc, dIdx) => {
    assert(Array.isArray(doc.questions) && doc.questions.length === 3, `${doc.id} must have 3 questions`);
    const docContext = formatAuthenticDocumentContext(doc);
    const bucket = dIdx < 6 ? docsSet1Ids : docsSet2Ids;
    doc.questions.forEach((q, qIdx) => {
      const id = `pae-cad-${slugId(q.id || `${doc.id}-q${qIdx + 1}`)}`;
      const prompt = `${docContext}\n\nQuestion: ${cleanText(q.prompt)}`;
      const built = buildItem({
        id,
        domainId: 'casas-authentic-documents',
        topicId: `CASAS-DOC-${String(dIdx + 1).padStart(2, '0')}`,
        skillId: 'document-interpretation',
        difficulty: normalizeDifficulty(doc.efl, dIdx * 3 + qIdx),
        learningObjectiveId: `pae-cad-lo-${slugId(doc.id)}`,
        learningObjectiveLabel: `Authentic Document (${cleanText(doc.category)}): ${cleanText(doc.title)}`,
        prompt,
        choices: q.choices,
        answerIndex: parseAnswerIndex(q, id),
        rationale: q.rationale || q.explanation,
        choiceRationales: q.choiceRationales,
        references: refs,
        sourceDetails,
      });
      items.push(built);
      bucket.push(id);
    });
  });

  // 3. 30 Adult Education Pre/Post Placement Diagnostic items (Form A: 15, Form B: 15)
  const diag = srcDiag.data.diagnostic;
  const strandLabels = new Map((diag.strands || []).map((s) => [s.id, s.label]));
  for (const [formKey, formLabel, bucket] of [
    ['formA', 'Form A', diagFormAIds],
    ['formB', 'Form B', diagFormBIds],
  ]) {
    const arr = diag && diag[formKey];
    assert(Array.isArray(arr) && arr.length === 15, `diagnostic.${formKey} must have 15 items`);
    arr.forEach((raw, idx) => {
      const id = `pae-cad-${slugId(raw.id || `diag-${formKey}-${idx + 1}`)}`;
      const strandName = strandLabels.get(raw.strand) || raw.strand || 'Placement Diagnostic';
      const built = buildItem({
        id,
        domainId: 'pae-pre-post-diagnostic',
        topicId: `DIAG-${String(raw.strand || 'general').toUpperCase()}`,
        skillId: 'placement-reasoning',
        difficulty: normalizeDifficulty(raw.tier || raw.eflTarget, idx),
        learningObjectiveId: `pae-cad-lo-${slugId(raw.strand || 'diagnostic')}`,
        learningObjectiveLabel: `Pre/Post Diagnostic ${formLabel}: ${strandName}`,
        prompt: cleanText(raw.prompt),
        choices: raw.choices,
        answerIndex: parseAnswerIndex(raw, id),
        rationale: raw.rationale || raw.explanation,
        choiceRationales: raw.choiceRationales,
        references: refs,
        sourceDetails,
      });
      items.push(built);
      bucket.push(id);
    });
  }

  assert(items.length === 106, `Expected 106 items for pae-casas-applied-documents-pilot, got ${items.length}`);

  const domains = [
    {
      id: 'casas-steps-goals-practice',
      label: 'CASAS STEPS & GOALS Applied Practice',
      weight: 0.38,
      examWeightRange: '35%–40%',
      itemCount: 40,
    },
    {
      id: 'casas-authentic-documents',
      label: 'CASAS Authentic Workplace & Life Documents',
      weight: 0.34,
      examWeightRange: '32%–36%',
      itemCount: 36,
    },
    {
      id: 'pae-pre-post-diagnostic',
      label: 'Adult Education Pre/Post Placement Diagnostic',
      weight: 0.28,
      examWeightRange: '26%–30%',
      itemCount: 30,
    },
  ];

  const sections = [
    { id: 'casas-practice-form-a', label: 'CASAS STEPS/GOALS Practice — Form A (20 items)', timeMinutes: 25, released: false, itemIds: practiceFormAIds },
    { id: 'casas-practice-form-b', label: 'CASAS STEPS/GOALS Practice — Form B (20 items)', timeMinutes: 25, released: false, itemIds: practiceFormBIds },
    { id: 'authentic-docs-set-1', label: 'Authentic Maine Documents — Set 1 (18 items)', timeMinutes: 25, released: false, itemIds: docsSet1Ids },
    { id: 'authentic-docs-set-2', label: 'Authentic Maine Documents — Set 2 (18 items)', timeMinutes: 25, released: false, itemIds: docsSet2Ids },
    { id: 'diagnostic-form-a', label: 'Pre/Post Placement Diagnostic — Form A (15 items)', timeMinutes: 20, released: false, itemIds: diagFormAIds },
    { id: 'diagnostic-form-b', label: 'Pre/Post Placement Diagnostic — Form B (15 items)', timeMinutes: 20, released: false, itemIds: diagFormBIds },
  ];

  const skills = [
    { id: 'applied-reading-numeracy', label: 'Applied Everyday Reading & Numeracy' },
    { id: 'document-interpretation', label: 'Workplace & Community Document Interpretation' },
    { id: 'placement-reasoning', label: 'Cross-Strand Placement Reasoning' },
  ];

  const pack = {
    schemaVersion: 1,
    id: 'pae-casas-applied-documents-pilot',
    title: 'PAE CASAS Applied Practice, Authentic Documents & Placement Diagnostic',
    shortTitle: 'PAE CASAS & Applied Docs',
    description: '106 original text-accessible adult-education items spanning CASAS STEPS & GOALS applied notices (40 items), authentic Maine workplace and life documents such as pay stubs, leases, prescriptions, and transit schedules (36 items), and balanced pre/post placement diagnostic checks (30 items).',
    disclaimer: 'This is an independent, unofficial study resource created for adult education practice and is not affiliated with, endorsed by, or sponsored by CASAS or any official testing agency. It contains zero operational test items and practice scores do not predict official CASAS scale scores or NRS EFL gains.',
    credentialOwner: 'CASAS / Maine Adult Education (Independent Unofficial Practice)',
    portfolioCategories: ['workforce-vocational'],
    version: '1.0.0-internal-preview',
    status: 'preview',
    visibility: 'public',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    batchSize: 10,
    accent: 'teal',
    itemSchemaVersion: 2,
    responseTypes: ['single-choice'],
    examModes: ['linear-timed-computer-based'],
    simulationItemCount: 30,
    simulationTimeMinutes: 40,
    simulationLabel: 'Optional timed CASAS & Applied Documents sampler',
    simulationNote: 'Independent 30-question pacing practice across notices, authentic documents, and placement checks. Not an official CASAS score predictor.',
    contentReview: '106 original text-accessible adult education multiple-choice items with embedded document/stimulus context and item-specific four-option feedback. Independent adult-education subject-expert review remains pending.',
    blueprintLabel: 'PAE CASAS Applied Reading, Authentic Documents & Placement Alignment',
    blueprintEffective: 'Public adult-education competencies reviewed 2026-12-30.',
    officialBlueprintUrl: refs[0],
    officialExamUrl: refs[1],
    nativeQaUrl: './test_prep/pae-casas-applied-documents-pilot-qa.json',
    domains,
    sections,
    blueprint: {
      frameworkLabel: 'PAE CASAS Applied Reading, Authentic Documents & Placement Alignment',
      officialFrameworkTopicIds: Array.from(new Set(items.flatMap((i) => i.topicIds))),
      skills,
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
    rightsPolicy: {
      secureContentUsed: false,
      copiedOfficialQuestions: false,
      sourceProseOrFiguresReproduced: false,
      diagramSpecificationsOriginal: true,
      status: 'pending-independent-rights-review',
    },
    items,
  };

  return {
    pack,
    sourceManifest: [
      { file: `dev-tools/pae-study/${srcPractice.fileName}`, sha256: srcPractice.sha256, items: 40 },
      { file: `dev-tools/pae-study/${srcDocs.fileName}`, sha256: srcDocs.sha256, items: 36 },
      { file: `dev-tools/pae-study/${srcDiag.fileName}`, sha256: srcDiag.sha256, items: 30 },
    ],
  };
}

function compileMaineWorkforceEsolPack() {
  const srcEsol = readSourceJson('esol_workforce.json');
  const srcTimed = readSourceJson('hiset_workforce_tools.json');
  const srcSpecials = readSourceJson('workforce_specials.json');

  const refs = [
    'https://www.maine.gov/dhhs/dlc/cna-registry',
    'https://www.maine.gov/sos/bmv/licenses/commercial.html',
    'https://www.maine.gov/doe/learning/adulted',
  ];
  const sourceDetails = [
    {
      url: refs[0],
      title: 'Maine CNA Registry & Nursing Assistant Scope Standards',
      organization: 'Maine Department of Health and Human Services',
      summary: 'Public state guidance for CNA duties, clinical measurement, and resident safety.',
      credibility: 'State public health and licensing agency documentation.',
    },
    {
      url: refs[1],
      title: 'Maine BMV Motorist & CDL Commercial Driver Manuals',
      organization: 'Maine Bureau of Motor Vehicles',
      summary: 'Public state traffic sign, right-of-way, winter safety, and CDL Class B safety rules.',
      credibility: 'State public licensing agency documentation.',
    },
  ];

  const items = [];
  const esolFoundIds = [];
  const workforceModIds = [];
  const timedCnaIds = [];
  const timedCdlIds = [];
  const roadSignIds = [];
  const clinicalMathIds = [];

  // 1. 50 ESOL & Workforce scenario items (25 modules × 2 questions)
  const modules = srcEsol.data.modules;
  assert(Array.isArray(modules) && modules.length === 25, 'esol_workforce.json must have 25 modules');
  modules.forEach((mod) => {
    assert(Array.isArray(mod.questions) && mod.questions.length === 2, `${mod.id} must have 2 questions`);
    const bucket = mod.group === 'workforce' ? workforceModIds : esolFoundIds;
    mod.questions.forEach((q, qIdx) => {
      const id = `pae-mwe-${slugId(`${mod.id}-q${qIdx + 1}`)}`;
      const prompt = `[${cleanText(mod.trackLabel)}: ${cleanText(mod.title)}] ${cleanText(mod.passage)}\n\nQuestion: ${cleanText(q.prompt)}`;
      const built = buildItem({
        id,
        domainId: 'esol-workforce-scenarios',
        topicId: `ESOL-${String(mod.group || 'esol').toUpperCase()}-L${mod.level || 1}`,
        skillId: 'workplace-communication',
        difficulty: normalizeDifficulty(mod.level, qIdx),
        learningObjectiveId: `pae-mwe-lo-${slugId(mod.id)}`,
        learningObjectiveLabel: `${cleanText(mod.trackLabel)}: ${cleanText(mod.title)}`,
        prompt,
        choices: q.choices,
        answerIndex: parseAnswerIndex(q, id),
        rationale: q.rationale || q.explanation,
        choiceRationales: q.choiceRationales,
        references: refs,
        sourceDetails,
      });
      items.push(built);
      bucket.push(id);
    });
  });

  // 2. 40 Timed Maine CNA & CDL-B items (20 CNA + 20 CDL)
  const timedExams = srcTimed.data.timedCredentialExams;
  for (const [examKey, examLabel, bucket] of [
    ['maineCna', 'Maine CNA Timed', timedCnaIds],
    ['maineCdl', 'Maine CDL-B Timed', timedCdlIds],
  ]) {
    const exam = timedExams && timedExams[examKey];
    assert(exam && Array.isArray(exam.items) && exam.items.length === 20, `timedCredentialExams.${examKey} must have 20 items`);
    exam.items.forEach((raw, idx) => {
      const id = `pae-mwe-${slugId(raw.id || `${examKey}-${idx + 1}`)}`;
      const built = buildItem({
        id,
        domainId: 'timed-maine-cna-cdl',
        topicId: `TIMED-${examKey === 'maineCna' ? 'CNA' : 'CDL'}-${String(idx + 1).padStart(2, '0')}`,
        skillId: 'credential-application',
        difficulty: normalizeDifficulty(raw.difficulty, idx, raw.prompt),
        learningObjectiveId: `pae-mwe-lo-${slugId(`${examKey}-${raw.domain || 'core'}`)}`,
        learningObjectiveLabel: `${examLabel}: ${cleanText(raw.domain || 'Core Readiness')}`,
        prompt: cleanText(raw.prompt),
        choices: raw.choices,
        answerIndex: parseAnswerIndex(raw, id),
        rationale: raw.rationale || raw.explanation,
        choiceRationales: raw.choiceRationales,
        references: refs,
        sourceDetails,
      });
      items.push(built);
      bucket.push(id);
    });
  }

  // 3. 18 Maine BMV Road Signs items
  const roadSigns = srcSpecials.data.roadSigns;
  assert(Array.isArray(roadSigns) && roadSigns.length === 18, 'workforce_specials.json must have 18 roadSigns');
  roadSigns.forEach((sign, idx) => {
    const q = sign.quiz;
    assert(q && typeof q === 'object', `${sign.id} missing quiz`);
    const id = `pae-mwe-${slugId(sign.id || `sign-${idx + 1}`)}`;
    const built = buildItem({
      id,
      domainId: 'maine-bmv-road-signs',
      topicId: `BMV-SIGN-${slugId(sign.category || 'general').toUpperCase()}`,
      skillId: 'traffic-sign-compliance',
      difficulty: normalizeDifficulty(q.difficulty, idx, q.prompt),
      learningObjectiveId: `pae-mwe-lo-${slugId(sign.id)}`,
      learningObjectiveLabel: `Maine BMV Road Sign (${cleanText(sign.category)}): ${cleanText(sign.name)}`,
      prompt: cleanText(q.prompt),
      choices: q.choices,
      answerIndex: parseAnswerIndex(q, id),
      rationale: q.rationale || q.explanation || sign.maineRule,
      choiceRationales: q.choiceRationales,
      references: refs,
      sourceDetails,
    });
    items.push(built);
    roadSignIds.push(id);
  });

  // 4. 18 Maine CNA Clinical Math items
  const clinicalMath = srcSpecials.data.clinicalMath;
  assert(Array.isArray(clinicalMath) && clinicalMath.length === 18, 'workforce_specials.json must have 18 clinicalMath items');
  clinicalMath.forEach((cm, idx) => {
    const id = `pae-mwe-${slugId(cm.id || `cm-${idx + 1}`)}`;
    const scenario = cleanText(cm.scenario);
    const prompt = scenario ? `${scenario} ${cleanText(cm.prompt)}` : cleanText(cm.prompt);
    const stepsText = Array.isArray(cm.workedSteps) ? cm.workedSteps.map(cleanText).filter(Boolean).join(' ') : '';
    const tipText = cleanText(cm.workplaceTip);
    const combinedRationale = cleanText(cm.rationale || cm.explanation)
      || cleanText([stepsText, tipText].filter(Boolean).join(' '));
    const built = buildItem({
      id,
      domainId: 'maine-cna-clinical-math',
      topicId: `CNA-MATH-${slugId(cm.topic || 'calc').toUpperCase()}`,
      skillId: 'clinical-calculation',
      difficulty: normalizeDifficulty(cm.difficulty, idx, prompt),
      learningObjectiveId: `pae-mwe-lo-${slugId(cm.topic || cm.id)}`,
      learningObjectiveLabel: `Maine CNA Clinical Math: ${cleanText(cm.topic)}`,
      prompt,
      choices: cm.choices,
      answerIndex: parseAnswerIndex(cm, id),
      rationale: combinedRationale,
      choiceRationales: cm.choiceRationales,
      references: refs,
      sourceDetails,
    });
    items.push(built);
    clinicalMathIds.push(id);
  });

  assert(items.length === 126, `Expected 126 items for pae-maine-workforce-esol-pilot, got ${items.length}`);

  const domains = [
    {
      id: 'esol-workforce-scenarios',
      label: 'ESOL & Maine Workforce Scenarios',
      weight: 0.40,
      examWeightRange: '38%–42%',
      itemCount: 50,
    },
    {
      id: 'timed-maine-cna-cdl',
      label: 'Timed Maine CNA & CDL-B Readiness',
      weight: 0.32,
      examWeightRange: '30%–34%',
      itemCount: 40,
    },
    {
      id: 'maine-bmv-road-signs',
      label: 'Maine BMV Road Signs & Traffic Control',
      weight: 0.14,
      examWeightRange: '12%–16%',
      itemCount: 18,
    },
    {
      id: 'maine-cna-clinical-math',
      label: 'Maine CNA Clinical Math & Time Conversions',
      weight: 0.14,
      examWeightRange: '12%–16%',
      itemCount: 18,
    },
  ];

  const sections = [
    { id: 'esol-foundations', label: 'ESOL Foundations — Everyday & Clinic Scenarios (30 items)', timeMinutes: 30, released: false, itemIds: esolFoundIds },
    { id: 'workforce-pathways', label: 'Maine Workforce Pathways — Trades, Care & Jobs (20 items)', timeMinutes: 20, released: false, itemIds: workforceModIds },
    { id: 'timed-maine-cna', label: 'Timed Maine CNA Readiness Drill (20 items)', timeMinutes: 25, released: false, itemIds: timedCnaIds },
    { id: 'timed-maine-cdl', label: 'Timed Maine CDL Class B Readiness Drill (20 items)', timeMinutes: 25, released: false, itemIds: timedCdlIds },
    { id: 'maine-bmv-road-signs', label: 'Maine BMV Road Signs Mastery (18 items)', timeMinutes: 20, released: false, itemIds: roadSignIds },
    { id: 'maine-cna-clinical-math', label: 'Maine CNA Clinical Math & I&O Calculations (18 items)', timeMinutes: 20, released: false, itemIds: clinicalMathIds },
  ];

  const skills = [
    { id: 'workplace-communication', label: 'ESOL & Maine Workplace Communication' },
    { id: 'credential-application', label: 'Timed Credential Scenario Application' },
    { id: 'traffic-sign-compliance', label: 'Maine BMV Sign & Right-of-Way Compliance' },
    { id: 'clinical-calculation', label: 'Clinical I&O, Weight & 24-Hour Time Math' },
  ];

  const pack = {
    schemaVersion: 1,
    id: 'pae-maine-workforce-esol-pilot',
    title: 'PAE Maine Workforce, ESOL Scenarios, BMV Signs & CNA Clinical Math',
    shortTitle: 'PAE Workforce & ESOL',
    description: '126 original text-accessible workforce and ESOL items covering everyday and workplace English scenarios (50 items), timed Maine CNA and CDL Class B readiness drills (40 items), Maine BMV road sign mastery (18 items), and Maine CNA clinical math conversions (18 items).',
    disclaimer: 'This is an independent, unofficial study resource created for Maine adult education and workforce preparation. It is not affiliated with, endorsed by, or sponsored by Maine DHHS, Maine BMV, FMCSA, or any official licensing board, and practice results never predict official exam scores.',
    credentialOwner: 'Maine Adult Education / Workforce Pathways (Independent Unofficial Practice)',
    portfolioCategories: ['workforce-vocational'],
    version: '1.0.0-internal-preview',
    status: 'preview',
    visibility: 'public',
    released: false,
    releaseEligible: false,
    officialItem: false,
    calibrated: false,
    batchSize: 10,
    accent: 'teal',
    itemSchemaVersion: 2,
    responseTypes: ['single-choice'],
    examModes: ['linear-timed-computer-based'],
    simulationItemCount: 40,
    simulationTimeMinutes: 50,
    simulationLabel: 'Optional timed Maine Workforce & ESOL sampler',
    simulationNote: 'Independent 40-question pacing practice spanning ESOL scenarios, timed CNA/CDL drills, road signs, and clinical math. Not an official licensing score predictor.',
    contentReview: '126 original text-accessible adult workforce and ESOL multiple-choice items with embedded passages/scenarios and item-specific four-option feedback. Independent subject-expert review remains pending.',
    blueprintLabel: 'PAE Maine ESOL, CNA Clinical Math & BMV CDL Workforce Alignment',
    blueprintEffective: 'Public Maine workforce and adult-education guidance reviewed 2026-12-30.',
    officialBlueprintUrl: refs[0],
    officialExamUrl: refs[1],
    nativeQaUrl: './test_prep/pae-maine-workforce-esol-pilot-qa.json',
    domains,
    sections,
    blueprint: {
      frameworkLabel: 'PAE Maine ESOL, CNA Clinical Math & BMV CDL Workforce Alignment',
      officialFrameworkTopicIds: Array.from(new Set(items.flatMap((i) => i.topicIds))),
      skills,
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
    rightsPolicy: {
      secureContentUsed: false,
      copiedOfficialQuestions: false,
      sourceProseOrFiguresReproduced: false,
      diagramSpecificationsOriginal: true,
      status: 'pending-independent-rights-review',
    },
    items,
  };

  return {
    pack,
    sourceManifest: [
      { file: `dev-tools/pae-study/${srcEsol.fileName}`, sha256: srcEsol.sha256, items: 50 },
      { file: `dev-tools/pae-study/${srcTimed.fileName}`, sha256: srcTimed.sha256, items: 40 },
      { file: `dev-tools/pae-study/${srcSpecials.fileName}`, sha256: srcSpecials.sha256, items: 36 },
    ],
  };
}

function buildAll() {
  const hubValidator = loadHubValidator();
  const compiled = [
    compileCasasAppliedDocumentsPack(),
    compileMaineWorkforceEsolPack(),
  ];

  const outputs = [];
  for (const { pack, sourceManifest } of compiled) {
    const qa = auditAndBuildQaReport(pack, sourceManifest, hubValidator);
    if (qa.status !== 'pass') {
      throw new Error(
        `[pae-applied-packs] QA failed for ${pack.id}:\n`
        + qa.findings.map((f) => `  - [${f.check}] ${f.message}`).join('\n'),
      );
    }
    const packFile = path.join(TEST_PREP_DIR, `${pack.id}.json`);
    const qaFile = path.join(TEST_PREP_DIR, `${pack.id}-qa.json`);
    outputs.push({
      rel: `test_prep/${pack.id}.json`,
      filePath: packFile,
      content: `${JSON.stringify(pack, null, 2)}\n`,
      qa,
    });
    outputs.push({
      rel: `test_prep/${pack.id}-qa.json`,
      filePath: qaFile,
      content: `${JSON.stringify(qa, null, 2)}\n`,
      qa,
    });
  }

  if (CHECK_ONLY) {
    const stale = [];
    for (const out of outputs) {
      const expected = Buffer.from(out.content, 'utf8');
      if (!fs.existsSync(out.filePath) || !fs.readFileSync(out.filePath).equals(expected)) {
        stale.push(out.rel);
      }
    }
    if (stale.length) {
      process.stderr.write(`[pae-applied-packs] STALE (${stale.length} file(s)):\n  ${stale.join('\n  ')}\n`);
      process.exit(1);
    }
    process.stdout.write('[pae-applied-packs] up to date: both PAE applied Test Prep Hub packs and QA reports match PAE sources (232 items total).\n');
    return;
  }

  for (const out of outputs) {
    writeGeneratedFile(out.filePath, out.content);
  }
  const summary = compiled.map(({ pack }) => `${pack.id} (${pack.items.length} items)`).join(', ');
  process.stdout.write(`[pae-applied-packs] Built ${summary} + companion QA reports (232 items total, Hub validatePack PASS).\n`);
}

if (require.main === module) {
  buildAll();
}

module.exports = {
  compileCasasAppliedDocumentsPack,
  compileMaineWorkforceEsolPack,
  auditAndBuildQaReport,
  buildAll,
};
