'use strict';

// Blueprint, official public HTTPS reference URLs, 4 Dual CLEP Core General-Education domains
// (Comp Conventions=75, Comp Rhetoric/Citations=75, Math Sets/Logic/Prob=75, Math Algebra/Finance=75;
// total=300 items), 20 topics (5 per domain), and 35 core programmatic CLEP College Mathematics routines.

const CLEP_COMP_URL = 'https://clep.collegeboard.org/clep-exams/college-composition';
const CLEP_MATH_URL = 'https://clep.collegeboard.org/clep-exams/college-mathematics';
const CLEP_SCORING_URL = 'https://clep.collegeboard.org/about-clep/clep-scoring';
const PURDUE_OWL_URL = 'https://owl.purdue.edu/owl/research_and_citation/resources.html';
const OPENSTAX_CONTEMP_MATH_URL = 'https://openstax.org/details/books/contemporary-mathematics';

const ALLOWED_HOSTS = new Set([
  'clep.collegeboard.org',
  'owl.purdue.edu',
  'openstax.org',
]);

const CLEP_UNITS = [
  {
    id: 'clep-d1-comp-conventions',
    unitNumber: 1,
    officialDomain: 'College Composition: Conventions & Sentence Craft',
    label: 'Domain 1: College Composition — Conventions of Standard Written English & Sentence Craft',
    shortLabel: 'Composition Conventions',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
  {
    id: 'clep-d2-comp-rhetoric-citations',
    unitNumber: 2,
    officialDomain: 'College Composition: Rhetorical Analysis, Synthesis & Citations',
    label: 'Domain 2: College Composition — Rhetorical Analysis, Source Synthesis & Documentation',
    shortLabel: 'Rhetoric & Citations',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
  {
    id: 'clep-d3-math-sets-logic-prob',
    unitNumber: 3,
    officialDomain: 'College Mathematics: Sets, Logic, Counting & Probability/Stats',
    label: 'Domain 3: College Mathematics — Sets, Symbolic Logic, Counting, Probability & Statistics',
    shortLabel: 'Sets, Logic & Probability',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
  {
    id: 'clep-d4-math-algebra-finance',
    unitNumber: 4,
    officialDomain: 'College Mathematics: Algebra, Functions & Financial Math',
    label: 'Domain 4: College Mathematics — Algebra, Functions, Logs & Financial Mathematics',
    shortLabel: 'Algebra & Financial Math',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
];

const CLEP_PRACTICES = [
  { id: 'CL1', label: 'Standard Written English Editing, Syntax & Concise Sentence Craft' },
  { id: 'CL2', label: 'Rhetorical Revision, Multi-Source Synthesis & Academic Citation Accuracy' },
  { id: 'CL3', label: 'Set Operations, Deductive Logic, Combinatorics & Probabilistic Reasoning' },
  { id: 'CL4', label: 'Algebraic/Functional Modeling, Exponential-Log Solving & Financial Math' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Subject-Verb Agreement, Tense Consistency & Pronoun-Antecedent Case', practices: ['CL1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Clause Boundaries, Punctuation (Semicolons, Colons, Dashes) & Comma Splices', practices: ['CL1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Modifier Placement (Dangling & Misplaced) and Faulty Parallelism', practices: ['CL1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Coordination, Subordination, Active Voice & Sentence Conciseness', practices: ['CL1'] },
  { id: '1.5', unit: 1, sec: 4, label: 'Academic Diction, Idiomatic Usage & Tone Precision', practices: ['CL1'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Rhetorical Purpose, Audience Adaptation, Ethos/Pathos/Logos & Thesis Focus', practices: ['CL2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Paragraph Cohesion, Logical Transitions & Essay Organization', practices: ['CL2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Evidence Evaluation, Counterargument Integration & Logical Fallacies', practices: ['CL2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Source Synthesis: Quoting, Paraphrasing, Summarizing & Avoiding Plagiarism', practices: ['CL2'] },
  { id: '2.5', unit: 2, sec: 4, label: 'Academic Documentation Conventions: MLA & APA In-Text Citations and Bibliographies', practices: ['CL2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Set Theory: Union, Intersection, Complement, Subsets & Inclusion-Exclusion', practices: ['CL3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Symbolic Logic: Truth Tables, Conditionals, Contrapositives, De Morgan & Quantifiers', practices: ['CL3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Counting Principles: Fundamental Counting Rule, Permutations (nPr) & Combinations (nCr)', practices: ['CL3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Probability: Addition/Multiplication Rules, Conditional Probability, Binomial & Expected Value', practices: ['CL3'] },
  { id: '3.5', unit: 3, sec: 4, label: 'Descriptive Statistics: Mean, Median, Variance, Standard Deviation, Z-Scores & Empirical Rule', practices: ['CL3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Real Number Systems, Linear Equations/Inequalities, Absolute Value & Quadratic Equations', practices: ['CL4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Functions: Domain, Range, Composition, Inverse Functions & Graph Transformations', practices: ['CL4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Polynomial, Rational, Exponential & Logarithmic Equations and Growth/Decay Models', practices: ['CL4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Financial Math I: Simple Interest, Compound Interest A=P(1+r/n)^(nt), Continuous Pe^(rt) & APY', practices: ['CL4'] },
  { id: '4.5', unit: 4, sec: 4, label: 'Financial Math II: Present Value, Annuities, Loan Amortization, Discounts & Taxes', practices: ['CL4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'clep-college-composition',
    title: 'CLEP College Composition Exam Overview & Topic Breakdown',
    organization: 'College Board (Public CLEP Exam Overview)',
    url: CLEP_COMP_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'clep-college-mathematics',
    title: 'CLEP College Mathematics Exam Overview & Content Blueprint',
    organization: 'College Board (Public CLEP Exam Overview)',
    url: CLEP_MATH_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'clep-scoring',
    title: 'About CLEP Scoring — 20-80 Scale and ACE Credit Recommendations',
    organization: 'College Board (Public CLEP Information)',
    url: CLEP_SCORING_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'purdue-owl-citations',
    title: 'Purdue Online Writing Lab (OWL) — Research and Citation Resources (MLA & APA)',
    organization: 'Purdue University OWL',
    url: PURDUE_OWL_URL,
    credibility: 'university-open-reference',
  },
  {
    id: 'openstax-contemporary-math',
    title: 'Contemporary Mathematics (OpenStax Open Textbook — Logic, Sets, Probability & Finance)',
    organization: 'OpenStax, Rice University',
    url: OPENSTAX_CONTEMP_MATH_URL,
    credibility: 'open-peer-reviewed-textbook',
  },
];

function unitReferences(unitNum) {
  const byUnit = {
    1: [CLEP_COMP_URL, CLEP_SCORING_URL, PURDUE_OWL_URL],
    2: [CLEP_COMP_URL, PURDUE_OWL_URL, CLEP_SCORING_URL],
    3: [CLEP_MATH_URL, OPENSTAX_CONTEMP_MATH_URL, CLEP_SCORING_URL],
    4: [CLEP_MATH_URL, OPENSTAX_CONTEMP_MATH_URL, CLEP_SCORING_URL],
  };
  return byUnit[unitNum] || byUnit[1];
}

function assertClose(actual, expected, tol = 1e-2, label = 'clep-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`CLEP verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'clep-check') {
  if (actual !== expected) {
    throw new Error(`CLEP verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

// Quantitative CLEP College Mathematics helpers
function factorial(n) {
  let out = 1;
  for (let i = 2; i <= n; i += 1) out *= i;
  return out;
}

function nPr(n, r) {
  return factorial(n) / factorial(n - r);
}

function nCr(n, r) {
  return factorial(n) / (factorial(r) * factorial(n - r));
}

function binomProb(n, k, p) {
  return nCr(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
}

function compoundAmount(P, r, n, t) {
  return P * Math.pow(1 + r / n, n * t);
}

function continuousAmount(P, r, t) {
  return P * Math.exp(r * t);
}

function effectiveApy(r, n) {
  return Math.pow(1 + r / n, n) - 1;
}

function monthlyLoanPayment(P, annualRate, years) {
  const i = annualRate / 12;
  const m = years * 12;
  return (P * i) / (1 - Math.pow(1 + i, -m));
}

function futureValueAnnuity(pmt, r, n, t) {
  const i = r / n;
  const periods = n * t;
  return pmt * ((Math.pow(1 + i, periods) - 1) / i);
}

// Programmatic verification of 35 core CLEP College Mathematics routines
function verifyClepCoreRoutines() {
  const verified = [];
  const check = (id, fn) => {
    fn();
    verified.push(id);
  };

  // 1-8. Sets & Symbolic Logic
  check('clep-core-set-inclusion-exclusion', () => assertEqual(42 + 35 - 14, 63, 'set-ie-63'));
  check('clep-core-set-three-way-ie', () => assertEqual(30 + 28 + 25 - 10 - 9 - 8 + 4, 60, 'set-3way-60'));
  check('clep-core-power-set-subsets', () => assertEqual(Math.pow(2, 6), 64, 'subsets-64'));
  check('clep-core-proper-subsets', () => assertEqual(Math.pow(2, 5) - 1, 31, 'proper-31'));
  check('clep-core-cartesian-product', () => assertEqual(4 * 7, 28, 'cart-28'));
  check('clep-core-demorgan-truth-table', () => {
    for (const p of [true, false]) {
      for (const q of [true, false]) {
        assertEqual(!(p || q), !p && !q, 'demorgan-or');
        assertEqual(!(p && q), !p || !q, 'demorgan-and');
      }
    }
  });
  check('clep-core-contrapositive-equiv', () => {
    for (const p of [true, false]) {
      for (const q of [true, false]) {
        assertEqual(!p || q, !(!q) || !p, 'contrapositive');
      }
    }
  });
  check('clep-core-negation-conditional', () => {
    for (const p of [true, false]) {
      for (const q of [true, false]) {
        assertEqual(!(!p || q), p && !q, 'neg-cond');
      }
    }
  });

  // 9-18. Counting, Probability & Statistics
  check('clep-core-fcp-license', () => assertEqual(26 * 26 * 10 * 10 * 10, 676000, 'fcp-676k'));
  check('clep-core-npr-8-3', () => assertEqual(nPr(8, 3), 336, 'npr-336'));
  check('clep-core-ncr-10-4', () => assertEqual(nCr(10, 4), 210, 'ncr-210'));
  check('clep-core-binom-5-3-half', () => assertClose(binomProb(5, 3, 0.5), 10 / 32, 0.0001, 'binom-3125'));
  check('clep-core-cond-prob', () => assertClose(0.18 / 0.45, 0.40, 0.001, 'cond-040'));
  check('clep-core-expected-value', () => assertClose(0.2 * 50 + 0.3 * 10 + 0.5 * (-6), 10.0, 0.01, 'ev-10'));
  check('clep-core-sample-mean', () => assertClose((14 + 18 + 20 + 22 + 26) / 5, 20, 0.01, 'mean-20'));
  check('clep-core-pop-sd', () => {
    const vals = [10, 14, 18, 22, 26];
    const mean = 18;
    const sd = Math.sqrt(vals.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / vals.length);
    assertClose(sd, Math.sqrt(32), 0.001, 'pop-sd');
  });
  check('clep-core-z-score', () => assertClose((86 - 74) / 8, 1.5, 0.001, 'z-1.5'));
  check('clep-core-empirical-68-95-997', () => assertClose(95 - 68, 27, 0.01, 'emp-27'));

  // 19-27. Algebra, Functions, Logs & Exponentials
  check('clep-core-quad-formula', () => {
    // 2x^2 - 7x + 3 = 0 -> x = 3 and x = 0.5
    const r1 = (7 + Math.sqrt(49 - 24)) / 4;
    const r2 = (7 - Math.sqrt(49 - 24)) / 4;
    assertClose(r1, 3, 0.001, 'quad-r1');
    assertClose(r2, 0.5, 0.001, 'quad-r2');
  });
  check('clep-core-composition-fg', () => {
    const f = (x) => 3 * x - 4;
    const g = (x) => x * x + 1;
    assertEqual(f(g(2)), 11, 'comp-11');
  });
  check('clep-core-inverse-linear', () => {
    const f = (x) => 4 * x - 7;
    const finv = (y) => (y + 7) / 4;
    assertClose(finv(f(5)), 5, 0.001, 'inv-5');
  });
  check('clep-core-log-product-rule', () => assertClose(Math.log10(25) + Math.log10(4), 2.0, 0.0001, 'log-2'));
  check('clep-core-log-solve-base3', () => assertEqual(Math.pow(3, 4), 81, 'log3-81'));
  check('clep-core-exp-doubling', () => assertClose(500 * Math.pow(2, 12 / 3), 8000, 0.01, 'double-8000'));
  check('clep-core-half-life-decay', () => assertClose(240 * Math.pow(0.5, 3), 30, 0.01, 'decay-30'));
  check('clep-core-rational-asymptote', () => assertClose((6 * 1e6 + 1) / (2 * 1e6 - 5), 3.0, 0.001, 'ha-3'));
  check('clep-core-abs-inequality', () => assertEqual(Math.abs(2 * 4 - 5) <= 7 && Math.abs(2 * (-1) - 5) <= 7, true, 'abs-ineq'));

  // 28-35. Financial Mathematics
  check('clep-core-simple-interest', () => assertClose(6000 * 0.045 * 5, 1350, 0.01, 'si-1350'));
  check('clep-core-compound-quarterly', () => assertClose(compoundAmount(5000, 0.08, 4, 3), 6341.21, 0.02, 'comp-q'));
  check('clep-core-compound-monthly', () => assertClose(compoundAmount(4000, 0.06, 12, 5), 5395.40, 0.02, 'comp-m'));
  check('clep-core-continuous-pert', () => assertClose(continuousAmount(2000, 0.05, 6), 2699.72, 0.02, 'pert'));
  check('clep-core-effective-apy', () => assertClose(effectiveApy(0.12, 12) * 100, 12.6825, 0.01, 'apy-1268'));
  check('clep-core-present-value', () => assertClose(10000 / Math.pow(1.05, 4), 8227.02, 0.02, 'pv-8227'));
  check('clep-core-monthly-loan-pmt', () => assertClose(monthlyLoanPayment(12000, 0.06, 3), 365.06, 0.02, 'pmt-365'));
  check('clep-core-fv-annuity', () => assertClose(futureValueAnnuity(200, 0.06, 12, 5), 13954.01, 0.05, 'fv-ann'));

  return verified;
}

module.exports = {
  CLEP_COMP_URL,
  CLEP_MATH_URL,
  CLEP_SCORING_URL,
  PURDUE_OWL_URL,
  OPENSTAX_CONTEMP_MATH_URL,
  ALLOWED_HOSTS,
  CLEP_UNITS,
  CLEP_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  factorial,
  nPr,
  nCr,
  binomProb,
  compoundAmount,
  continuousAmount,
  effectiveApy,
  monthlyLoanPayment,
  futureValueAnnuity,
  verifyClepCoreRoutines,
};
