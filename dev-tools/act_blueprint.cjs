'use strict';

// Blueprint, official public reference URLs, 4 ACT Enhanced content sections, 20 skill topics,
// and programmatic verification routines for ACT Enhanced Math & Science Data (act-foundation-pilot).

const ACT_ENHANCED_URL = 'https://www.act.org/content/act/en/products-and-services/the-act/test-changes/enhancements.html';
const ACT_SECTIONS_URL = 'https://www.act.org/content/act/en/products-and-services/the-act/test-preparation/description-of-the-act-test.html';
const ACT_SCORING_URL = 'https://www.act.org/content/act/en/products-and-services/the-act/scores/understanding-your-scores.html';
const OPENSTAX_ALGEBRA_URL = 'https://openstax.org/details/books/college-algebra-2e';
const OPENSTAX_WRITING_URL = 'https://openstax.org/details/books/writing-guide';

const ALLOWED_HOSTS = new Set(['www.act.org', 'openstax.org']);

const ACT_UNITS = [
  {
    id: 'act-english',
    unitNumber: 1,
    label: 'Section 1: English (Conventions, Language & Production of Writing)',
    shortLabel: 'English',
    weight: 0.25,
    officialWeightMin: 20,
    officialWeightMax: 30,
    targetItems: 80,
  },
  {
    id: 'act-mathematics',
    unitNumber: 2,
    label: 'Section 2: Mathematics (Higher Math & Essential Skills)',
    shortLabel: 'Mathematics',
    weight: 0.27,
    officialWeightMin: 25,
    officialWeightMax: 30,
    targetItems: 85,
  },
  {
    id: 'act-reading',
    unitNumber: 3,
    label: 'Section 3: Reading (Ideas, Craft, Structure & Synthesis)',
    shortLabel: 'Reading',
    weight: 0.23,
    officialWeightMin: 20,
    officialWeightMax: 25,
    targetItems: 75,
  },
  {
    id: 'act-science',
    unitNumber: 4,
    label: 'Section 4: Science Reasoning (Data, Experiments & Viewpoints)',
    shortLabel: 'Science Reasoning',
    weight: 0.25,
    officialWeightMin: 20,
    officialWeightMax: 30,
    targetItems: 80,
  },
];

const ACT_PRACTICES = [
  { id: 'P1', label: 'Conventions, Syntax & Rhetorical Strategy' },
  { id: 'P2', label: 'Quantitative, Algebraic & Geometric Modeling' },
  { id: 'P3', label: 'Close Reading, Evidence & Multi-Text Synthesis' },
  { id: 'P4', label: 'Scientific Data Interpretation & Experimental Inquiry' },
];

const TOPIC_SPECS = [
  // Section 1: English (5 topics -> 5 chapter sections)
  { id: '1.1', unit: 1, sec: 0, label: 'Punctuation, Clause Boundaries & Nonrestrictive Elements', practices: ['P1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Sentence Structure, Modifiers & Parallel Construction', practices: ['P1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Verb Tense, Subject-Verb Agreement & Pronoun Clarity', practices: ['P1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Concision, Precision, Word Choice & Style Consistency', practices: ['P1'] },
  { id: '1.5', unit: 1, sec: 4, label: 'Logical Transitions, Paragraph Cohesion & Rhetorical Purpose', practices: ['P1'] },
  // Section 2: Mathematics (5 topics -> 5 chapter sections)
  { id: '2.1', unit: 2, sec: 0, label: 'Number Systems, Ratios, Percents, Complex Numbers & Matrices', practices: ['P2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Linear Equations, Systems, Inequalities & Absolute Value', practices: ['P2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Functions, Quadratics, Polynomials, Exponentials & Logarithms', practices: ['P2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Plane, Coordinate & Solid Geometry and Trigonometry', practices: ['P2'] },
  { id: '2.5', unit: 2, sec: 4, label: 'Statistics, Probability, Combinatorics & Applied Modeling', practices: ['P2'] },
  // Section 3: Reading (5 topics -> 5 chapter sections)
  { id: '3.1', unit: 3, sec: 0, label: 'Central Claims, Main Ideas & Objective Summarization', practices: ['P3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Supporting Details, Logical Inferences & Textual Evidence', practices: ['P3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Vocabulary in Context, Figurative Language & Tone', practices: ['P3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Text Structure, Narrative Perspective & Authorial Purpose', practices: ['P3'] },
  { id: '3.5', unit: 3, sec: 4, label: 'Paired-Passage Synthesis, Arguments & Quantitative Text Integration', practices: ['P3'] },
  // Section 4: Science Reasoning (5 topics -> 5 chapter sections)
  { id: '4.1', unit: 4, sec: 0, label: 'Data Tables, Direct vs. Inverse Trends & Linear Interpolation', practices: ['P4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Rate Calculations, Unit Scaling, Thresholds & Extrapolation', practices: ['P4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Experimental Design, Variables, Controls & Measurement Error', practices: ['P4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Evaluating Hypotheses, Models & New Experimental Evidence', practices: ['P4'] },
  { id: '4.5', unit: 4, sec: 4, label: 'Conflicting Viewpoints Comparison & Evidence-Based Arbitration', practices: ['P4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    url: ACT_ENHANCED_URL,
    title: 'ACT Test Enhancements Overview',
    organization: 'ACT, Inc.',
    summary: 'Public overview of the enhanced ACT format, including shorter core testing time, updated section structure, and optional Science and Writing sections.',
    credibility: 'Official ACT public program documentation used strictly for high-level exam structure and blueprint alignment; no official items or stimuli are reproduced.',
  },
  {
    url: ACT_SECTIONS_URL,
    title: 'Description of the ACT Test Sections',
    organization: 'ACT, Inc.',
    summary: 'Public blueprint describing reporting categories and content domains across ACT English, Mathematics, Reading, and Science.',
    credibility: 'Official public test description used for domain taxonomy and skill-route alignment only; all practice items and explanations are independently authored.',
  },
  {
    url: ACT_SCORING_URL,
    title: 'Understanding Your ACT Scores',
    organization: 'ACT, Inc.',
    summary: 'Public score-interpretation guide detailing the 1-36 section scale, composite averaging rules, STEM and ELA subscores, and superscoring policies.',
    credibility: 'Official public scoring reference used to verify scale-averaging and pacing guidance without claiming score prediction or calibration.',
  },
  {
    url: OPENSTAX_ALGEBRA_URL,
    title: 'College Algebra 2e',
    organization: 'OpenStax, Rice University',
    summary: 'Peer-reviewed open-access textbook covering linear systems, functions, quadratics, logarithms, matrices, sequences, and probability.',
    credibility: 'Open-access university textbook used to verify mathematical definitions and symbolic conventions; all practice problems are newly written.',
  },
  {
    url: OPENSTAX_WRITING_URL,
    title: 'Writing Guide with Handbook',
    organization: 'OpenStax, Rice University',
    summary: 'Open-access collegiate handbook detailing grammar conventions, rhetorical organization, concision, transitions, and analytical reading strategies.',
    credibility: 'Peer-reviewed open educational handbook used for conventions cross-checking; no prose or exercises are reproduced.',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1 || unitNum === 3) return [ACT_ENHANCED_URL, ACT_SECTIONS_URL, OPENSTAX_WRITING_URL];
  if (unitNum === 2) return [ACT_ENHANCED_URL, ACT_SECTIONS_URL, OPENSTAX_ALGEBRA_URL];
  return [ACT_ENHANCED_URL, ACT_SECTIONS_URL, ACT_SCORING_URL];
}

function assertClose(actual, expected, tol = 1e-4, label = '') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`ACT math/science verification failed (${label}): expected ${expected}, got ${actual}`);
  }
}

function verifyActCoreRoutines() {
  const checks = [];
  const run = (name, fn) => {
    fn();
    checks.push(name);
  };
  // Core ACT scoring, algebra, geometry & science-data verification checks (10)
  run('act-composite-round-up', () => assertClose(Math.round((31 + 29 + 30 + 32) / 4), 31, 1e-9, 'comp 30.5->31'));
  run('act-composite-enhanced-3core', () => assertClose(Math.round((33 + 31 + 30) / 3), 31, 1e-9, '3-core 31.33->31'));
  run('act-stem-subscore', () => assertClose(Math.round((32 + 35) / 2), 34, 1e-9, 'stem 33.5->34'));
  run('act-quadratic-discriminant', () => assertClose((-10) * (-10) - 4 * 1 * 21, 16, 1e-9, 'discriminant 16'));
  run('act-law-of-cosines-60', () => assertClose(6 * 6 + 10 * 10 - 2 * 6 * 10 * Math.cos(Math.PI / 3), 76, 1e-9, 'loc 76'));
  run('act-combinatorics-c9-3', () => assertClose((9 * 8 * 7) / (3 * 2 * 1), 84, 1e-9, 'C(9,3)=84'));
  run('act-boyle-inverse-pv', () => assertClose((8.0 * 1.5) / 2.4, 5.0, 1e-9, 'PV=12->5.0'));
  run('act-inverse-square-lux', () => assertClose(360 / (6 * 6), 10, 1e-9, 'lux=10'));
  run('act-specific-heat-water', () => assertClose(250 * 4.18 * 40, 41800, 1e-9, 'q=41800J'));
  run('act-unit-target-sum-320', () => assertClose(ACT_UNITS.reduce((s, u) => s + u.targetItems, 0), 320, 1e-9, '320 items'));
  return checks;
}

module.exports = {
  ACT_ENHANCED_URL,
  ACT_SECTIONS_URL,
  ACT_SCORING_URL,
  OPENSTAX_ALGEBRA_URL,
  OPENSTAX_WRITING_URL,
  ALLOWED_HOSTS,
  ACT_UNITS,
  ACT_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  verifyActCoreRoutines,
};
