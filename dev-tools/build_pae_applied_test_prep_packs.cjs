#!/usr/bin/env node
'use strict';

/**
 * Deterministic compiler for the three public PAE Applied Test Prep Hub packs:
 *   1. test_prep/pae-casas-applied-documents-pilot.json (106 items)
 *      - 40 CASAS STEPS & GOALS Practice (casas_steps_goals_practice.json)
 *      - 36 CASAS Authentic Workplace & Life Documents (casas_authentic_docs.json)
 *      - 30 Adult Education Pre/Post Diagnostic (diagnostic_and_tvm.json)
 *   2. test_prep/pae-maine-workforce-esol-pilot.json (126 items)
 *      - 50 ESOL & Maine Workforce Modules (esol_workforce.json)
 *      - 40 Timed Maine CNA & CDL-B Readiness (hiset_workforce_tools.json)
 *      - 18 Maine BMV Road Signs (workforce_specials.json)
 *      - 18 Maine CNA Clinical Math (workforce_specials.json)
 *   3. test_prep/pae-adult-ed-applied-labs-pilot.json (152 items)
 *      - 25 LESLLA Survival Numeracy (preliterate_phonics.json)
 *      - 30 Domain Quick Lessons Guided Checks (domain_mini_lessons.json)
 *      - 25 Workplace Grammar Cloze (esol_pronunciation_grammar.json)
 *      - 24 Leveled Read-Along Portland Stories (read_along_stories.json)
 *      - 24 CASAS Listening STEPS Drills (casas_listening_steps.json)
 *      - 24 HiSET Science & Social Studies Chart/Experiment Labs (hiset_science_social_lab.json)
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

function formatLesllaVisualContext(item) {
  const v = item.visual || {};
  const label = cleanText(item.title || item.category || 'Everyday Numeracy');
  if (v.type === 'money') {
    const bits = [];
    if (v.caption) bits.push(cleanText(v.caption));
    if (v.priceTag) bits.push(`Price tag: ${cleanText(v.priceTag)}`);
    return `[Everyday Money Card — ${label}] ${bits.join(' | ')}`;
  }
  if (v.type === 'clock') {
    const hh = Number(v.hour);
    const mm = Number(v.minute);
    const mmStr = String(mm).padStart(2, '0');
    const handDesc = mm === 0
      ? `The short hour hand points to ${hh}, and the long minute hand points straight up to 12 (${v.period || ''}).`
      : mm === 30
        ? `The short hour hand is halfway between ${hh} and ${(hh % 12) + 1}, and the long minute hand points straight down to 6 (${v.period || ''}).`
        : mm === 15
          ? `The short hour hand is just past ${hh}, and the long minute hand points to 3 (15 minutes past the hour, ${v.period || ''}).`
          : `Clock display shows ${hh}:${mmStr} ${v.period || ''}.`;
    const badge = v.badge ? `${cleanText(v.badge)}: ` : '';
    return `[Clock Card — ${label}] ${badge}${cleanText(handDesc)}`;
  }
  if (v.type === 'calendar') {
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const bits = [`${cleanText(v.month)} ${v.year}`];
    if (Number.isInteger(v.startDay) && Number.isInteger(v.highlightDay)) {
      const wd = weekdays[(v.startDay + v.highlightDay - 1) % 7];
      bits.push(`Highlighted date: ${wd}, ${cleanText(v.month)} ${v.highlightDay}${v.highlightLabel ? ` (${cleanText(v.highlightLabel)})` : ''}`);
    }
    if (Number.isInteger(v.startDay) && Number.isInteger(v.secondaryDay)) {
      const wd2 = weekdays[(v.startDay + v.secondaryDay - 1) % 7];
      bits.push(`Second marked date: ${wd2}, ${cleanText(v.month)} ${v.secondaryDay}${v.secondaryLabel ? ` (${cleanText(v.secondaryLabel)})` : ''}`);
    }
    return `[Calendar Card — ${label}] ${bits.join(' | ')}`;
  }
  if (v.type === 'transit') {
    const bits = [];
    if (v.badge) bits.push(cleanText(v.badge));
    if (v.route) bits.push(`Route: ${cleanText(v.route)}`);
    if (v.destination) bits.push(`Destination: ${cleanText(v.destination)}`);
    if (v.bay) bits.push(`Boarding: ${cleanText(v.bay)}`);
    if (v.departure) bits.push(`Departure: ${cleanText(v.departure)}`);
    if (v.arrival) bits.push(`Arrival: ${cleanText(v.arrival)}`);
    if (v.fare) bits.push(`Fare: ${cleanText(v.fare)}`);
    return `[METRO Transit Sign — ${label}] ${bits.join(' | ')}`;
  }
  if (v.type === 'dosage') {
    const bits = [];
    if (v.medicine) bits.push(`Medicine: ${cleanText(v.medicine)}`);
    if (v.doseText) bits.push(`Label: ${cleanText(v.doseText)}`);
    if (v.form === 'cup' && Number.isFinite(v.fillMl)) {
      bits.push(`Clear medicine cup (max ${v.maxMl || 20} mL) filled to the ${v.fillMl} mL mark`);
    }
    return `[Medicine Label — ${label}] ${bits.join(' | ')}`;
  }
  return `[Everyday Numeracy — ${label}]`;
}

function formatHisetLabContext(lab) {
  const cd = lab.chartData || {};
  const subj = lab.subject === 'social' ? 'Social Studies' : 'Science';
  const parts = [`[HiSET ${subj} Lab: ${cleanText(lab.title)}] ${cleanText(lab.context)}`];
  if ((lab.chartType === 'bar' || lab.chartType === 'line') && Array.isArray(cd.labels) && Array.isArray(cd.series)) {
    const chartKind = lab.chartType === 'bar' ? 'Bar Chart' : 'Line Chart';
    const axisLabel = [cd.xLabel && `X: ${cleanText(cd.xLabel)}`, cd.yLabel && `Y: ${cleanText(cd.yLabel)}`].filter(Boolean).join(', ');
    const seriesSummary = cd.series.map((s) => {
      const pairs = cd.labels.map((lbl, i) => `${cleanText(lbl)}=${s.values[i]}`).join(', ');
      return `${cleanText(s.name)}: ${pairs}`;
    }).join(' | ');
    parts.push(`${chartKind}${axisLabel ? ` (${axisLabel})` : ''}: ${seriesSummary}`);
  } else if (lab.chartType === 'table' && Array.isArray(cd.headers) && Array.isArray(cd.rows)) {
    const headerStr = cd.headers.map(cleanText).join(' | ');
    const rowStr = cd.rows.map((r) => r.map(cleanText).join(' | ')).join('; ');
    parts.push(`Data Table (${headerStr}): ${rowStr}`);
  } else if (lab.chartType === 'experiment') {
    const expBits = [
      cd.hypothesis && `Hypothesis: ${cleanText(cd.hypothesis)}`,
      cd.independentVar && `Independent variable: ${cleanText(cd.independentVar)}`,
      cd.dependentVar && `Dependent variable: ${cleanText(cd.dependentVar)}`,
      cd.controlGroup && `Control group: ${cleanText(cd.controlGroup)}`,
      cd.experimentalGroup && `Experimental group: ${cleanText(cd.experimentalGroup)}`,
      cd.results && `Results: ${cleanText(cd.results)}`,
    ].filter(Boolean);
    parts.push(`Experiment Summary — ${expBits.join(' | ')}`);
  }
  if (lab.caption) parts.push(`Caption: ${cleanText(lab.caption)}`);
  return parts.join('\n');
}

function compileAdultEdAppliedLabsPack() {
  const srcPrelit = readSourceJson('preliterate_phonics.json');
  const srcLessons = readSourceJson('domain_mini_lessons.json');
  const srcEsolLab = readSourceJson('esol_pronunciation_grammar.json');
  const srcStories = readSourceJson('read_along_stories.json');
  const srcListening = readSourceJson('casas_listening_steps.json');
  const srcHisetLabs = readSourceJson('hiset_science_social_lab.json');

  const refs = [
    'https://www.casas.org/product-overviews/assessments/steps',
    'https://hiset.org/test-takers-prepare/',
    'https://www.maine.gov/doe/learning/adulted',
  ];
  const sourceDetails = [
    {
      url: refs[0],
      title: 'CASAS STEPS Listening, Reading & Everyday Numeracy Competencies',
      organization: 'CASAS (Comprehensive Adult Student Assessment Systems)',
      summary: 'Public adult-education competencies for survival numeracy, workplace grammar, everyday listening calls, and leveled reading.',
      credibility: 'Official adult education assessment framework referenced for independent practice alignment.',
    },
    {
      url: refs[1],
      title: 'HiSET Subject Preparation & Data Literacy Blueprints',
      organization: 'PSI / HiSET Program',
      summary: 'Public subject-area descriptions for reading, writing, math, scientific inquiry, and social studies data interpretation.',
      credibility: 'Official high school equivalency program public preparation framework.',
    },
    {
      url: refs[2],
      title: 'Maine Adult Education Learning & Workforce Standards',
      organization: 'Maine Department of Education',
      summary: 'Public state adult education standards spanning ESOL, LESLLA literacy, high school equivalency, and career readiness.',
      credibility: 'State public education agency documentation.',
    },
  ];

  const items = [];
  const lesllaIds = [];
  const domainLessonIds = [];
  const grammarIds = [];
  const readAlongIds = [];
  const casasListenIds = [];
  const hisetLabIds = [];

  // 1. 25 LESLLA Survival Numeracy items (preliterate_phonics.json -> survivalNumeracy)
  const numeracy = srcPrelit.data.survivalNumeracy;
  assert(Array.isArray(numeracy) && numeracy.length === 25, 'preliterate_phonics.json must have 25 survivalNumeracy items');
  numeracy.forEach((raw, idx) => {
    const id = `pae-lab-leslla-${slugId(raw.id || `num-${idx + 1}`)}`;
    const ctx = formatLesllaVisualContext(raw);
    const prompt = `${ctx}\n\nQuestion: ${cleanText(raw.prompt)}`;
    const built = buildItem({
      id,
      domainId: 'leslla-survival-numeracy',
      topicId: `LESLLA-NUM-${slugId(raw.category || 'core').toUpperCase()}`,
      skillId: 'everyday-survival-numeracy',
      difficulty: 'foundational',
      learningObjectiveId: `pae-lab-lo-leslla-${slugId(raw.category || 'num')}`,
      learningObjectiveLabel: `LESLLA Survival Numeracy (${cleanText(raw.category)}): ${cleanText(raw.title)}`,
      prompt,
      choices: raw.choices,
      answerIndex: parseAnswerIndex(raw, id),
      rationale: raw.rationale,
      choiceRationales: raw.choiceRationales,
      references: refs,
      sourceDetails,
    });
    items.push(built);
    lesllaIds.push(id);
  });

  // 2. 30 Domain Quick Lessons Guided Checks (domain_mini_lessons.json -> lessons)
  const lessons = srcLessons.data.lessons;
  assert(Array.isArray(lessons) && lessons.length === 30, 'domain_mini_lessons.json must have 30 lessons');
  lessons.forEach((lesson, idx) => {
    const gc = lesson.guidedCheck;
    assert(gc && typeof gc === 'object', `${lesson.id} missing guidedCheck`);
    const id = `pae-lab-${slugId(lesson.id || `lesson-${idx + 1}`)}`;
    const keyRule = cleanText(lesson.keyRule);
    const prompt = keyRule
      ? `[Quick Lesson: ${cleanText(lesson.title)}] Key rule: ${keyRule}\n\nGuided Check: ${cleanText(gc.prompt)}`
      : cleanText(gc.prompt);
    const built = buildItem({
      id,
      domainId: 'domain-quick-lessons',
      topicId: `LESSON-${slugId(lesson.domainId || lesson.id).toUpperCase()}`,
      skillId: 'concept-rule-application',
      difficulty: normalizeDifficulty('intermediate', idx, gc.prompt),
      learningObjectiveId: `pae-lab-lo-${slugId(lesson.domainId || lesson.id)}`,
      learningObjectiveLabel: `Domain Quick Lesson (${cleanText(lesson.domainId)}): ${cleanText(lesson.title)}`,
      prompt,
      choices: gc.choices,
      answerIndex: parseAnswerIndex(gc, id),
      rationale: gc.rationale,
      choiceRationales: gc.choiceRationales,
      references: refs,
      sourceDetails,
    });
    items.push(built);
    domainLessonIds.push(id);
  });

  // 3. 25 Workplace Grammar Cloze MCQs (esol_pronunciation_grammar.json -> grammarCloze)
  const grammarCloze = srcEsolLab.data.grammarCloze;
  assert(Array.isArray(grammarCloze) && grammarCloze.length === 25, 'esol_pronunciation_grammar.json must have 25 grammarCloze items');
  grammarCloze.forEach((raw, idx) => {
    const id = `pae-lab-esol-${slugId(raw.id || `gram-${idx + 1}`)}`;
    const prompt = `[Workplace Grammar: ${cleanText(raw.title)}] ${cleanText(raw.prompt)}`;
    const built = buildItem({
      id,
      domainId: 'workplace-grammar-cloze',
      topicId: `GRAMMAR-${slugId(raw.category || 'core').toUpperCase()}`,
      skillId: 'workplace-grammar-accuracy',
      difficulty: normalizeDifficulty(idx < 10 ? 'foundational' : 'intermediate', idx, raw.prompt),
      learningObjectiveId: `pae-lab-lo-gram-${slugId(raw.category || 'core')}`,
      learningObjectiveLabel: `Workplace Grammar (${cleanText(raw.category)}): ${cleanText(raw.title)}`,
      prompt,
      choices: raw.choices,
      answerIndex: parseAnswerIndex(raw, id),
      rationale: raw.rationale,
      choiceRationales: raw.choiceRationales,
      references: refs,
      sourceDetails,
    });
    items.push(built);
    grammarIds.push(id);
  });

  // 4. 24 Leveled Read-Along Portland Stories MCQs (read_along_stories.json -> 12 stories × 2 questions)
  const stories = srcStories.data.stories;
  assert(Array.isArray(stories) && stories.length === 12, 'read_along_stories.json must have 12 stories');
  stories.forEach((story, sIdx) => {
    assert(Array.isArray(story.questions) && story.questions.length === 2, `${story.id} must have 2 questions`);
    const passage = Array.isArray(story.sentences) ? story.sentences.map(cleanText).filter(Boolean).join(' ') : '';
    const storyHeader = `[Portland Read-Along Story — ${cleanText(story.eflLabel || `EFL ${story.eflLevel}`)}: ${cleanText(story.title)}] ${passage}`;
    story.questions.forEach((q, qIdx) => {
      const id = `pae-lab-${slugId(q.id || `${story.id}-q${qIdx + 1}`)}`;
      const prompt = `${storyHeader}\n\nQuestion: ${cleanText(q.prompt)}`;
      const built = buildItem({
        id,
        domainId: 'read-along-portland-stories',
        topicId: `STORY-EFL${story.eflLevel || 1}`,
        skillId: 'leveled-reading-comprehension',
        difficulty: normalizeDifficulty(story.eflLevel, sIdx * 2 + qIdx, q.prompt),
        learningObjectiveId: `pae-lab-lo-${slugId(story.id)}`,
        learningObjectiveLabel: `Read-Along Story (EFL ${story.eflLevel}): ${cleanText(story.title)}`,
        prompt,
        choices: q.choices,
        answerIndex: parseAnswerIndex(q, id),
        rationale: q.rationale,
        choiceRationales: q.choiceRationales,
        references: refs,
        sourceDetails,
      });
      items.push(built);
      readAlongIds.push(id);
    });
  });

  // 5. 24 CASAS Listening STEPS Drills (casas_listening_steps.json -> items)
  const listeningItems = srcListening.data.items;
  assert(Array.isArray(listeningItems) && listeningItems.length === 24, 'casas_listening_steps.json must have 24 items');
  listeningItems.forEach((raw, idx) => {
    const id = `pae-lab-${slugId(raw.id || `casas-listen-${idx + 1}`)}`;
    const prompt = `[CASAS Listening Transcript — EFL ${raw.eflLevel} · ${cleanText(raw.context)} (${cleanText(raw.speakerRole)})] "${cleanText(raw.transcript)}"\n\nQuestion: ${cleanText(raw.prompt)}`;
    const built = buildItem({
      id,
      domainId: 'casas-listening-steps',
      topicId: `CASAS-LISTEN-EFL${raw.eflLevel || 1}`,
      skillId: 'listening-transcript-comprehension',
      difficulty: normalizeDifficulty(raw.eflLevel, idx, raw.prompt),
      learningObjectiveId: `pae-lab-lo-listen-efl${raw.eflLevel || 1}`,
      learningObjectiveLabel: `CASAS Listening STEPS (EFL ${raw.eflLevel}): ${cleanText(raw.context)}`,
      prompt,
      choices: raw.choices,
      answerIndex: parseAnswerIndex(raw, id),
      rationale: raw.rationale,
      choiceRationales: raw.choiceRationales,
      references: refs,
      sourceDetails,
    });
    items.push(built);
    casasListenIds.push(id);
  });

  // 6. 24 HiSET Science & Social Studies Chart/Experiment Labs (hiset_science_social_lab.json -> 12 labs × 2 questions)
  const hisetLabs = srcHisetLabs.data.labs;
  assert(Array.isArray(hisetLabs) && hisetLabs.length === 12, 'hiset_science_social_lab.json must have 12 labs');
  hisetLabs.forEach((lab, lIdx) => {
    assert(Array.isArray(lab.questions) && lab.questions.length === 2, `${lab.id} must have 2 questions`);
    const labCtx = formatHisetLabContext(lab);
    lab.questions.forEach((q, qIdx) => {
      const id = `pae-lab-${slugId(q.id || `${lab.id}-q${qIdx + 1}`)}`;
      const prompt = `${labCtx}\n\nQuestion: ${cleanText(q.prompt)}`;
      const subjTag = lab.subject === 'social' ? 'SOCIAL' : 'SCIENCE';
      const built = buildItem({
        id,
        domainId: 'hiset-science-social-labs',
        topicId: `HISET-LAB-${subjTag}-${slugId(lab.chartType || 'data').toUpperCase()}`,
        skillId: 'data-and-experiment-literacy',
        difficulty: normalizeDifficulty(qIdx === 0 ? 'intermediate' : 'advanced', lIdx * 2 + qIdx, q.prompt),
        learningObjectiveId: `pae-lab-lo-${slugId(lab.id)}`,
        learningObjectiveLabel: `HiSET ${lab.subject === 'social' ? 'Social Studies' : 'Science'} Lab (${cleanText(lab.chartType)}): ${cleanText(lab.title)}`,
        prompt,
        choices: q.choices,
        answerIndex: parseAnswerIndex(q, id),
        rationale: q.rationale,
        choiceRationales: q.choiceRationales,
        references: refs,
        sourceDetails,
      });
      items.push(built);
      hisetLabIds.push(id);
    });
  });

  assert(items.length === 152, `Expected 152 items for pae-adult-ed-applied-labs-pilot, got ${items.length}`);

  const domains = [
    {
      id: 'leslla-survival-numeracy',
      label: 'LESLLA Survival Numeracy (Money, Clocks, Calendars, Transit & Dosage)',
      weight: 0.16,
      examWeightRange: '14%–18%',
      itemCount: 25,
    },
    {
      id: 'domain-quick-lessons',
      label: 'Cross-Track Domain Quick Lessons & Guided Checks',
      weight: 0.20,
      examWeightRange: '18%–22%',
      itemCount: 30,
    },
    {
      id: 'workplace-grammar-cloze',
      label: 'ESOL Workplace Grammar Cloze',
      weight: 0.16,
      examWeightRange: '14%–18%',
      itemCount: 25,
    },
    {
      id: 'read-along-portland-stories',
      label: 'Leveled Read-Along Portland Stories (EFL 1–4)',
      weight: 0.16,
      examWeightRange: '14%–18%',
      itemCount: 24,
    },
    {
      id: 'casas-listening-steps',
      label: 'CASAS Listening STEPS Transcripts & Voicemails (EFL 1–6)',
      weight: 0.16,
      examWeightRange: '14%–18%',
      itemCount: 24,
    },
    {
      id: 'hiset-science-social-labs',
      label: 'HiSET Science & Social Studies Chart & Experiment Labs',
      weight: 0.16,
      examWeightRange: '14%–18%',
      itemCount: 24,
    },
  ];

  const sections = [
    { id: 'leslla-survival-numeracy', label: 'LESLLA Survival Numeracy (25 items)', timeMinutes: 25, released: false, itemIds: lesllaIds },
    { id: 'domain-quick-lessons', label: 'Domain Quick Lessons Guided Checks (30 items)', timeMinutes: 30, released: false, itemIds: domainLessonIds },
    { id: 'workplace-grammar-cloze', label: 'ESOL Workplace Grammar Cloze (25 items)', timeMinutes: 25, released: false, itemIds: grammarIds },
    { id: 'read-along-portland-stories', label: 'Leveled Read-Along Portland Stories (24 items)', timeMinutes: 25, released: false, itemIds: readAlongIds },
    { id: 'casas-listening-steps', label: 'CASAS Listening STEPS Calls & Notices (24 items)', timeMinutes: 25, released: false, itemIds: casasListenIds },
    { id: 'hiset-science-social-labs', label: 'HiSET Science & Social Studies Data Labs (24 items)', timeMinutes: 30, released: false, itemIds: hisetLabIds },
  ];

  const skills = [
    { id: 'everyday-survival-numeracy', label: 'Everyday Money, Time, Calendar, Transit & Medicine Math' },
    { id: 'concept-rule-application', label: 'Cross-Track Core Concept & Rule Application' },
    { id: 'workplace-grammar-accuracy', label: 'Adult ESOL Workplace Grammar & Requests' },
    { id: 'leveled-reading-comprehension', label: 'Leveled Everyday & Community Reading Comprehension' },
    { id: 'listening-transcript-comprehension', label: 'Applied Community & Workplace Call Comprehension' },
    { id: 'data-and-experiment-literacy', label: 'HiSET Graph, Table & Controlled Experiment Analysis' },
  ];

  const pack = {
    schemaVersion: 1,
    id: 'pae-adult-ed-applied-labs-pilot',
    title: 'PAE Adult Ed Applied Labs: Numeracy, Quick Lessons, ESOL Stories, Listening & HiSET Data',
    shortTitle: 'PAE Adult Ed Applied Labs',
    description: '152 original text-accessible adult-education studio items spanning LESLLA survival numeracy (25), cross-track domain quick lesson checks (30), workplace grammar cloze (25), leveled Portland read-along stories (24), CASAS Listening STEPS transcripts (24), and HiSET Science and Social Studies data and experiment labs (24).',
    disclaimer: 'This is an independent, unofficial study resource built for adult education practice and is not affiliated with, endorsed by, or sponsored by CASAS, PSI/HiSET, USCIS, or any official licensing or testing agency. Practice results never predict official assessment scores or NRS EFL gains.',
    credentialOwner: 'Maine Adult Education / Cross-Track Applied Labs (Independent Unofficial Practice)',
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
    simulationLabel: 'Optional timed Adult Ed Applied Labs sampler',
    simulationNote: 'Independent 30-question pacing sampler spanning everyday numeracy, quick lessons, grammar, stories, listening transcripts, and HiSET data labs.',
    contentReview: '152 original text-accessible adult education multiple-choice items with embedded visual/transcript/chart summaries and item-specific four-option feedback. Independent subject-expert review remains pending.',
    blueprintLabel: 'PAE Cross-Track Applied Studios (LESLLA, ESOL, CASAS Listening & HiSET Data Labs)',
    blueprintEffective: 'Public adult-education competencies reviewed 2026-12-31.',
    officialBlueprintUrl: refs[0],
    officialExamUrl: refs[1],
    nativeQaUrl: './test_prep/pae-adult-ed-applied-labs-pilot-qa.json',
    domains,
    sections,
    blueprint: {
      frameworkLabel: 'PAE Cross-Track Applied Studios (LESLLA, ESOL, CASAS Listening & HiSET Data Labs)',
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
      { file: `dev-tools/pae-study/${srcPrelit.fileName}`, sha256: srcPrelit.sha256, items: 25 },
      { file: `dev-tools/pae-study/${srcLessons.fileName}`, sha256: srcLessons.sha256, items: 30 },
      { file: `dev-tools/pae-study/${srcEsolLab.fileName}`, sha256: srcEsolLab.sha256, items: 25 },
      { file: `dev-tools/pae-study/${srcStories.fileName}`, sha256: srcStories.sha256, items: 24 },
      { file: `dev-tools/pae-study/${srcListening.fileName}`, sha256: srcListening.sha256, items: 24 },
      { file: `dev-tools/pae-study/${srcHisetLabs.fileName}`, sha256: srcHisetLabs.sha256, items: 24 },
    ],
  };
}

function buildAll() {
  const hubValidator = loadHubValidator();
  const compiled = [
    compileCasasAppliedDocumentsPack(),
    compileMaineWorkforceEsolPack(),
    compileAdultEdAppliedLabsPack(),
  ];

  const outputs = [];
  const totalItems = compiled.reduce((sum, entry) => sum + entry.pack.items.length, 0);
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
    process.stdout.write(`[pae-applied-packs] up to date: all ${compiled.length} PAE applied Test Prep Hub packs and QA reports match PAE sources (${totalItems} items total).\n`);
    return;
  }

  for (const out of outputs) {
    writeGeneratedFile(out.filePath, out.content);
  }
  const summary = compiled.map(({ pack }) => `${pack.id} (${pack.items.length} items)`).join(', ');
  process.stdout.write(`[pae-applied-packs] Built ${summary} + companion QA reports (${totalItems} items total, Hub validatePack PASS).\n`);
}

if (require.main === module) {
  buildAll();
}

module.exports = {
  compileCasasAppliedDocumentsPack,
  compileMaineWorkforceEsolPack,
  compileAdultEdAppliedLabsPack,
  auditAndBuildQaReport,
  buildAll,
};
