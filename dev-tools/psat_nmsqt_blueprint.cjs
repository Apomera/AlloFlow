'use strict';

// Blueprint, official public reference URLs, 8 Digital PSAT/NMSQT content domains (4 R&W + 4 Math),
// 16 skill topics, and programmatic National Merit Selection Index verification routines.

const PSAT_OVERVIEW_URL = 'https://satsuite.collegeboard.org/psat-nmsqt';
const PSAT_INSIDE_URL = 'https://satsuite.collegeboard.org/psat-nmsqt/whats-on-the-test';
const PSAT_SCORING_URL = 'https://satsuite.collegeboard.org/psat-nmsqt/scores/understanding-scores';
const PSAT_NMSC_URL = 'https://satsuite.collegeboard.org/psat-nmsqt/scholarships-recognition/national-merit-scholarship';
const OPENSTAX_ALGEBRA_URL = 'https://openstax.org/details/books/college-algebra-2e';
const OPENSTAX_WRITING_URL = 'https://openstax.org/details/books/writing-guide';

const ALLOWED_HOSTS = new Set(['satsuite.collegeboard.org', 'openstax.org']);

const PSAT_UNITS = [
  { id: 'psat-rw-craft-structure', unitNumber: 1, label: 'Domain 1 (R&W): Craft and Structure', shortLabel: 'Craft & Structure', weight: 38 / 300, officialWeightMin: 11, officialWeightMax: 15, targetItems: 38 },
  { id: 'psat-rw-information-ideas', unitNumber: 2, label: 'Domain 2 (R&W): Information and Ideas', shortLabel: 'Information & Ideas', weight: 38 / 300, officialWeightMin: 11, officialWeightMax: 15, targetItems: 38 },
  { id: 'psat-rw-standard-conventions', unitNumber: 3, label: 'Domain 3 (R&W): Standard English Conventions', shortLabel: 'English Conventions', weight: 37 / 300, officialWeightMin: 11, officialWeightMax: 15, targetItems: 37 },
  { id: 'psat-rw-expression-ideas', unitNumber: 4, label: 'Domain 4 (R&W): Expression of Ideas', shortLabel: 'Expression of Ideas', weight: 37 / 300, officialWeightMin: 10, officialWeightMax: 14, targetItems: 37 },
  { id: 'psat-math-algebra', unitNumber: 5, label: 'Domain 5 (Math): Algebra', shortLabel: 'Algebra', weight: 44 / 300, officialWeightMin: 14, officialWeightMax: 19, targetItems: 44 },
  { id: 'psat-math-advanced', unitNumber: 6, label: 'Domain 6 (Math): Advanced Math', shortLabel: 'Advanced Math', weight: 38 / 300, officialWeightMin: 11, officialWeightMax: 18, targetItems: 38 },
  { id: 'psat-math-problem-data', unitNumber: 7, label: 'Domain 7 (Math): Problem-Solving and Data Analysis', shortLabel: 'Problem-Solving & Data', weight: 37 / 300, officialWeightMin: 8, officialWeightMax: 14, targetItems: 37 },
  { id: 'psat-math-geometry-trig', unitNumber: 8, label: 'Domain 8 (Math): Geometry and Trigonometry', shortLabel: 'Geometry & Trig', weight: 31 / 300, officialWeightMin: 6, officialWeightMax: 11, targetItems: 31 },
];

const PSAT_PRACTICES = [
  { id: 'RW1', label: 'Vocabulary Precision, Structure & Cross-Text Analysis' },
  { id: 'RW2', label: 'Evidence Evaluation, Conventions & Rhetorical Synthesis' },
  { id: 'M1', label: 'Linear, Nonlinear & Algebraic Function Modeling' },
  { id: 'M2', label: 'Quantitative Data Analysis, Geometry & Selection-Index Math' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Words in Context & Academic Precision', practices: ['RW1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Text Structure, Purpose & Cross-Text Connections', practices: ['RW1'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Central Ideas, Details & Logical Inferences', practices: ['RW2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Command of Textual & Quantitative Evidence', practices: ['RW2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Clause Boundaries & Standard Punctuation', practices: ['RW2'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Verb Forms, Agreement, Pronouns & Modifiers', practices: ['RW2'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Logical Transitions in Concise Academic Prose', practices: ['RW2'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Rhetorical Synthesis from Research Notes', practices: ['RW2'] },
  { id: '5.1', unit: 5, sec: 0, label: 'Linear Equations, Functions & Rate Interpretation', practices: ['M1'] },
  { id: '5.2', unit: 5, sec: 1, label: 'Linear Systems & Two-Variable Inequality Models', practices: ['M1'] },
  { id: '6.1', unit: 6, sec: 0, label: 'Quadratics, Equivalent Polynomials & Rational Forms', practices: ['M1'] },
  { id: '6.2', unit: 6, sec: 1, label: 'Exponential Growth/Decay, Radicals & Function Shifts', practices: ['M1'] },
  { id: '7.1', unit: 7, sec: 0, label: 'Ratios, Rates, Unit Conversions & Percent Modeling', practices: ['M2'] },
  { id: '7.2', unit: 7, sec: 1, label: 'Distributions, Scatterplots, Probability & Margin of Error', practices: ['M2'] },
  { id: '8.1', unit: 8, sec: 0, label: 'Angles, Similar Triangles, Polygons & Solid Volume', practices: ['M2'] },
  { id: '8.2', unit: 8, sec: 1, label: 'Right-Triangle Trigonometry, Radians & Circle Equations', practices: ['M2'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    url: PSAT_OVERVIEW_URL,
    title: 'PSAT/NMSQT Program Overview',
    organization: 'College Board',
    summary: 'Public overview of the digital adaptive PSAT/NMSQT assessment, section structure, and National Merit Scholarship Program eligibility.',
    credibility: 'Official public program overview used strictly for structural domain alignment; no official items or stimuli are reproduced.',
  },
  {
    url: PSAT_INSIDE_URL,
    title: 'What Is on the PSAT/NMSQT',
    organization: 'College Board',
    summary: 'Public framework detailing the eight digital content domains across Reading and Writing and Math and the two-module adaptive structure.',
    credibility: 'Official public blueprint summary used strictly for domain crosswalks; all practice items and libraries are independently authored.',
  },
  {
    url: PSAT_SCORING_URL,
    title: 'Understanding PSAT/NMSQT Scores',
    organization: 'College Board',
    summary: 'Public scoring guide explaining the 320-1520 total scale (160-760 per section) and the 48-228 NMSC Selection Index formula.',
    credibility: 'Official public scoring documentation used to verify Selection Index arithmetic without claiming score prediction or calibration.',
  },
  {
    url: PSAT_NMSC_URL,
    title: 'National Merit Scholarship Program on the PSAT/NMSQT',
    organization: 'College Board',
    summary: 'Public explanation of how the Selection Index weights Reading and Writing twice relative to Math for National Merit consideration.',
    credibility: 'Official public program link verifying Selection Index weighting rules for educational planning workshops.',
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
  if (unitNum <= 4) return [PSAT_OVERVIEW_URL, PSAT_INSIDE_URL, OPENSTAX_WRITING_URL];
  return [PSAT_OVERVIEW_URL, PSAT_INSIDE_URL, PSAT_SCORING_URL, OPENSTAX_ALGEBRA_URL];
}

function assertClose(actual, expected, tol = 1e-4, label = '') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`PSAT/NMSQT math verification failed (${label}): expected ${expected}, got ${actual}`);
  }
}

function selectionIndex(rw, math) {
  return (2 * rw + math) / 10;
}

function verifyPsatCoreRoutines() {
  const checks = [];
  const run = (name, fn) => {
    fn();
    checks.push(name);
  };
  // Verify NMSC Selection Index formula: (2*RW + Math) / 10 across 160-760 section scale (48-228 index)
  run('nmsc-max-index-228', () => assertClose(selectionIndex(760, 760), 228, 1e-9, 'max SI'));
  run('nmsc-min-index-48', () => assertClose(selectionIndex(160, 160), 48, 1e-9, 'min SI'));
  run('nmsc-2to1-weight-asymmetry', () => {
    const a = selectionIndex(740, 700); // 218
    const b = selectionIndex(700, 740); // 214
    assertClose(a, 218, 1e-9, 'SI 740/700');
    assertClose(b, 214, 1e-9, 'SI 700/740');
    assertClose(a - b, 4, 1e-9, 'RW 2:1 advantage');
  });
  run('nmsc-target-rw-needed', () => {
    // Target SI = 220 with Math = 720 -> 2*RW + 720 = 2200 -> RW = 740
    assertClose((220 * 10 - 720) / 2, 740, 1e-9, 'RW target for SI 220');
  });
  run('nmsc-scale-total-1520', () => assertClose(760 + 760, 1520, 1e-9, 'max total 1520'));
  run('nmsc-marginal-rw-gain', () => assertClose(selectionIndex(710, 680) - selectionIndex(680, 680), 6, 1e-9, '+30 RW -> +6 SI'));
  run('nmsc-min-rw-for-221', () => {
    assertClose(selectionIndex(740, 720), 220, 1e-9, 'SI 740/720');
    assertClose(selectionIndex(750, 720), 222, 1e-9, 'SI 750/720');
  });
  return checks;
}

module.exports = {
  PSAT_OVERVIEW_URL,
  PSAT_INSIDE_URL,
  PSAT_SCORING_URL,
  PSAT_NMSC_URL,
  OPENSTAX_ALGEBRA_URL,
  OPENSTAX_WRITING_URL,
  ALLOWED_HOSTS,
  PSAT_UNITS,
  PSAT_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  selectionIndex,
  verifyPsatCoreRoutines,
};
