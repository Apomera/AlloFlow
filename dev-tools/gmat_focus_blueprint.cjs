'use strict';

// Blueprint, official public reference URLs, 3 GMAT Focus Edition sections, 18 skill topics,
// and core programmatic Quantitative & Data Insights verification routines for GMAT Focus Pilot.

const GMAT_STRUCTURE_URL = 'https://www.mba.com/exams/gmat-exam/about/gmat-exam-structure';
const GMAT_QUANT_URL = 'https://www.mba.com/exams/gmat-exam/about/quantitative-reasoning';
const GMAT_VERBAL_URL = 'https://www.mba.com/exams/gmat-exam/about/verbal-reasoning';
const GMAT_DI_URL = 'https://www.mba.com/exams/gmat-exam/about/data-insights';
const GMAT_SCORES_URL = 'https://www.mba.com/exams/gmat-exam/scores/understanding-your-score';
const OPENSTAX_BUS_STATS_URL = 'https://openstax.org/details/books/introductory-business-statistics-2e';
const OPENSTAX_ALGEBRA_URL = 'https://openstax.org/details/books/college-algebra-2e';

const ALLOWED_HOSTS = new Set(['www.mba.com', 'openstax.org']);

const GMAT_UNITS = [
  {
    id: 'gmat-quant',
    unitNumber: 1,
    label: 'Section 1: Quantitative Reasoning (Problem Solving)',
    shortLabel: 'Quantitative Reasoning',
    weight: 0.34,
    officialWeightMin: 33,
    officialWeightMax: 34,
    targetItems: 110,
  },
  {
    id: 'gmat-verbal',
    unitNumber: 2,
    label: 'Section 2: Verbal Reasoning (Critical Reasoning & Reading Comprehension)',
    shortLabel: 'Verbal Reasoning',
    weight: 0.32,
    officialWeightMin: 33,
    officialWeightMax: 34,
    targetItems: 100,
  },
  {
    id: 'gmat-data-insights',
    unitNumber: 3,
    label: 'Section 3: Data Insights (DS, MSR, Table, TPA & Graphics)',
    shortLabel: 'Data Insights',
    weight: 0.34,
    officialWeightMin: 33,
    officialWeightMax: 34,
    targetItems: 110,
  },
];

const GMAT_PRACTICES = [
  { id: 'G1', label: 'Algebraic Modeling and Arithmetic Precision' },
  { id: 'G2', label: 'Sufficiency Logic and Constraint Testing' },
  { id: 'G3', label: 'Critical Argument Evaluation and Reading Analysis' },
  { id: 'G4', label: 'Multi-Source Business Data Synthesis and Decision Modeling' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Number Properties, Primes, Divisibility & Remainders', practices: ['G1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Ratios, Proportions, Fractions & Successive Percent Change', practices: ['G1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Linear & Quadratic Equations, Systems, Exponents & Roots', practices: ['G1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Inequalities, Absolute Value & Algebraic Functions', practices: ['G1', 'G2'] },
  { id: '1.5', unit: 1, sec: 4, label: 'Rates, Combined Work, Mixtures & Weighted Averages', practices: ['G1', 'G4'] },
  { id: '1.6', unit: 1, sec: 5, label: 'Overlapping Sets, Combinatorics & Discrete Probability', practices: ['G1', 'G4'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Critical Reasoning: Necessary & Sufficient Assumptions', practices: ['G3'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Critical Reasoning: Strengthen, Weaken & Evaluate Plans', practices: ['G3'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Critical Reasoning: Paradoxes, Logical Flaws & Boldface Roles', practices: ['G3'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Critical Reasoning: Must-Be-True Inferences & Method of Reasoning', practices: ['G3'] },
  { id: '2.5', unit: 2, sec: 4, label: 'Reading Comprehension: Main Idea, Structure & Authorial Attitude', practices: ['G3'] },
  { id: '2.6', unit: 2, sec: 5, label: 'Reading Comprehension: Detail, Inference & Policy Application', practices: ['G3', 'G4'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Data Sufficiency: Value Questions & Unique-Solution Boundaries', practices: ['G2'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Data Sufficiency: Yes/No Logic & Counterexample Testing', practices: ['G2'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Multi-Source Reasoning: Cross-Document Audit & Policy Synthesis', practices: ['G4'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Table Analysis: Sorting, Medians, Margin Ratios & Thresholds', practices: ['G4'] },
  { id: '3.5', unit: 3, sec: 4, label: 'Two-Part Analysis: Joint Equations & Paired Resource Decisions', practices: ['G2', 'G4'] },
  { id: '3.6', unit: 3, sec: 5, label: 'Text-Accessible Graphics Interpretation: Trends, Correlation & Spread', practices: ['G4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    url: GMAT_STRUCTURE_URL,
    title: 'GMAT Exam Structure (GMAT Focus Edition Overview)',
    organization: 'Graduate Management Admission Council (GMAC)',
    credibility: 'GMAC owns and administers the GMAT Focus Edition, defining the three 45-minute sections (Quantitative Reasoning, Verbal Reasoning, and Data Insights) and the Bookmark & Review up to 3 edits feature.',
  },
  {
    url: GMAT_QUANT_URL,
    title: 'GMAT Quantitative Reasoning Section Overview',
    organization: 'Graduate Management Admission Council (GMAC)',
    credibility: 'Official GMAC public outline confirming 21 Problem Solving questions focused on arithmetic and algebra without pure geometry or Data Sufficiency inside Quantitative Reasoning.',
  },
  {
    url: GMAT_VERBAL_URL,
    title: 'GMAT Verbal Reasoning Section Overview',
    organization: 'Graduate Management Admission Council (GMAC)',
    credibility: 'Official GMAC public outline confirming 23 questions spanning Critical Reasoning and Reading Comprehension exclusively, with Sentence Correction retired.',
  },
  {
    url: GMAT_DI_URL,
    title: 'GMAT Data Insights Section Overview',
    organization: 'Graduate Management Admission Council (GMAC)',
    credibility: 'Official GMAC public outline detailing the 20-question Data Insights section (Data Sufficiency, Multi-Source Reasoning, Table Analysis, Two-Part Analysis, and Graphics Interpretation) with on-screen calculator access.',
  },
  {
    url: GMAT_SCORES_URL,
    title: 'Understanding Your GMAT Score (205-805 Scale)',
    organization: 'Graduate Management Admission Council (GMAC)',
    credibility: 'Official GMAC public scoring reference detailing the 205-to-805 Total Score scale ending in 5 and the three equally weighted 60-to-90 section scores.',
  },
  {
    url: OPENSTAX_BUS_STATS_URL,
    title: 'Introductory Business Statistics 2e (OpenStax Open Textbook)',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed open business statistics textbook serving as an independent reference for weighted means, medians, probability, combinatorics, and data interpretation.',
  },
  {
    url: OPENSTAX_ALGEBRA_URL,
    title: 'College Algebra 2e (OpenStax Open Textbook)',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed open mathematics textbook serving as an independent reference for equations, exponents, inequalities, absolute values, and algebraic functions.',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1) return [GMAT_STRUCTURE_URL, GMAT_QUANT_URL, OPENSTAX_ALGEBRA_URL, OPENSTAX_BUS_STATS_URL];
  if (unitNum === 2) return [GMAT_STRUCTURE_URL, GMAT_VERBAL_URL, GMAT_SCORES_URL];
  return [GMAT_STRUCTURE_URL, GMAT_DI_URL, OPENSTAX_BUS_STATS_URL, GMAT_SCORES_URL];
}

function assertClose(actual, expected, tol = 1e-6, label = 'check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`GMAT Focus math verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'check') {
  if (actual !== expected) {
    throw new Error(`GMAT Focus verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function verifyGmatCoreRoutines() {
  const checks = [
    ['prime-factor-divisor-count', () => {
      // 360 = 2^3 * 3^2 * 5^1 -> (3+1)(2+1)(1+1) = 24 positive divisors
      let n = 360;
      let count = 0;
      for (let d = 1; d <= n; d += 1) if (n % d === 0) count += 1;
      assertEqual(count, 24, 'divisors-360');
    }],
    ['successive-percent-asymmetry', () => {
      // +25% then -20% returns to 1.25 * 0.80 = 1.00 (0% net change)
      assertClose(1.25 * 0.80, 1.0, 1e-9, 'pct-asymmetry');
    }],
    ['harmonic-average-speed', () => {
      // Equal distance at 40 mph and 60 mph -> 2*40*60/(40+60) = 48 mph
      assertClose((2 * 40 * 60) / (40 + 60), 48, 1e-9, 'harmonic-speed');
    }],
    ['combined-work-rate', () => {
      // Machine A takes 6 hr, Machine B takes 12 hr -> combined = 1/(1/6 + 1/12) = 4 hr
      assertClose(1 / (1 / 6 + 1 / 12), 4, 1e-9, 'combined-work');
    }],
    ['weighted-average-alligation', () => {
      // Mixing 20% and 50% solutions to reach 32%: ratio (50-32):(32-20) = 18:12 = 3:2 -> 60% of the 20% stock
      const total = 50;
      const x = 30;
      const y = 20;
      assertClose((0.20 * x + 0.50 * y) / total, 0.32, 1e-9, 'mixture-alligation');
    }],
    ['inclusion-exclusion-sets', () => {
      // Total 120 analysts: 74 SQL, 68 Python, 14 neither -> both = 74 + 68 - (120 - 14) = 36
      assertEqual(74 + 68 - (120 - 14), 36, 'two-set-overlap');
    }],
    ['combinations-committee', () => {
      // C(7,3) * C(5,2) = 35 * 10 = 350
      const fact = (k) => (k <= 1 ? 1 : k * fact(k - 1));
      const comb = (n, r) => fact(n) / (fact(r) * fact(n - r));
      assertEqual(comb(7, 3) * comb(5, 2), 350, 'committee-comb');
    }],
    ['compound-growth-cagr', () => {
      // Revenue grows from $200M to $288M over 2 years -> CAGR = sqrt(288/200) - 1 = 0.20 (20%)
      assertClose(Math.sqrt(288 / 200) - 1, 0.20, 1e-9, 'cagr-2yr');
    }],
    ['ds-quadratic-two-roots', () => {
      // x^2 = 16 gives x = 4 or x = -4 (NOT sufficient alone); adding x > 0 fixes x = 4
      const roots = [-4, 4].filter((x) => x * x === 16);
      assertEqual(roots.length, 2, 'ds-two-roots');
      assertEqual(roots.filter((x) => x > 0).length, 1, 'ds-positive-root');
    }],
    ['median-even-table-sort', () => {
      // Sorted revenue margins [11, 14, 18, 22, 27, 31] -> median = (18+22)/2 = 20%
      const arr = [27, 11, 31, 18, 14, 22].sort((a, b) => a - b);
      assertClose((arr[2] + arr[3]) / 2, 20, 1e-9, 'table-median');
    }],
    ['factorial-trailing-zeros-45', () => {
      assertEqual(Math.floor(45 / 5) + Math.floor(45 / 25), 10, 'zeros-45!');
    }],
    ['vieta-sum-of-squares', () => {
      // 2x^2 - 14x + 18 = 0 -> r+s=7, rs=9 -> r^2+s^2 = 49 - 18 = 31
      assertEqual(7 * 7 - 2 * 9, 31, 'vieta-sq');
    }],
    ['unit-target-sum-320', () => {
      assertEqual(GMAT_UNITS.reduce((s, u) => s + u.targetItems, 0), 320, 'gmat-320');
    }],
  ];
  for (const [, fn] of checks) fn();
  return checks.map(([name]) => name);
}

module.exports = {
  GMAT_STRUCTURE_URL,
  GMAT_QUANT_URL,
  GMAT_VERBAL_URL,
  GMAT_DI_URL,
  GMAT_SCORES_URL,
  OPENSTAX_BUS_STATS_URL,
  OPENSTAX_ALGEBRA_URL,
  ALLOWED_HOSTS,
  GMAT_UNITS,
  GMAT_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  verifyGmatCoreRoutines,
};
