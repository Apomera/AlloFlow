'use strict';

// Blueprint, official public reference URLs, 4 Post-August 2024 LSAT sections (0 Logic Games),
// 16 skill topics, and programmatic formal-logic truth-table & quantifier verification routines.

const LSAT_OVERVIEW_URL = 'https://www.lsac.org/lsat';
const LSAT_ABOUT_URL = 'https://www.lsac.org/lsat/about';
const LSAT_LR_URL = 'https://www.lsac.org/lsat/about/logical-reasoning';
const LSAT_RC_URL = 'https://www.lsac.org/lsat/about/reading-comprehension';
const LSAT_WRITING_URL = 'https://www.lsac.org/lsat/about/lsat-argumentative-writing';
const OPENSTAX_PHIL_URL = 'https://openstax.org/details/books/introduction-philosophy';

const ALLOWED_HOSTS = new Set(['www.lsac.org', 'openstax.org']);

const LSAT_UNITS = [
  {
    id: 'lsat-lr-structure-flaw-inference',
    unitNumber: 1,
    label: 'Section 1: Logical Reasoning — Argument Structure, Flaw & Inference',
    shortLabel: 'LR Structure & Flaw',
    weight: 0.30,
    officialWeightMin: 30,
    officialWeightMax: 35,
    targetItems: 90,
  },
  {
    id: 'lsat-lr-assumptions-eval-parallel',
    unitNumber: 2,
    label: 'Section 2: Logical Reasoning — Assumptions, Strengthen, Weaken & Parallel',
    shortLabel: 'LR Assumptions & Eval',
    weight: 0.30,
    officialWeightMin: 30,
    officialWeightMax: 35,
    targetItems: 90,
  },
  {
    id: 'lsat-rc-single-passage',
    unitNumber: 3,
    label: 'Section 3: Reading Comprehension — Single-Passage Analysis',
    shortLabel: 'RC Single Passage',
    weight: 0.25,
    officialWeightMin: 20,
    officialWeightMax: 28,
    targetItems: 75,
  },
  {
    id: 'lsat-rc-comparative',
    unitNumber: 4,
    label: 'Section 4: Reading Comprehension — Comparative Passages & Synthesis',
    shortLabel: 'RC Comparative',
    weight: 0.15,
    officialWeightMin: 10,
    officialWeightMax: 18,
    targetItems: 45,
  },
];

const LSAT_PRACTICES = [
  { id: 'L1', label: 'Formal Conditional & Deductive Logic' },
  { id: 'L2', label: 'Causal, Assumption & Evidence Evaluation' },
  { id: 'L3', label: 'Single-Passage Legal & Academic Analysis' },
  { id: 'L4', label: 'Comparative Synthesis & Cross-Text Argumentation' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Main Conclusion, Premise Role & Method of Reasoning', practices: ['L1', 'L2'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Logical Flaws: Causal, Equivocation, Sampling & Scope Shifts', practices: ['L2'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Formal Conditional Logic, Contrapositives & Quantifier Negation', practices: ['L1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Must Be True, Most Strongly Supported & Point at Issue', practices: ['L1', 'L2'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Necessary vs. Sufficient Assumptions & Negation Test', practices: ['L1', 'L2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Strengthen, Weaken & Evaluate the Argument', practices: ['L2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Resolve the Paradox & Principle Application', practices: ['L2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Parallel Reasoning & Parallel Flaw Analysis', practices: ['L1'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Main Point, Primary Purpose & Global Passage Organization', practices: ['L3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Author Attitude, Judicial/Academic Tone & Explicit Detail', practices: ['L3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Structural Function, Inference & Implicit Viewpoint Attribution', practices: ['L3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Strengthen/Weaken, Principle Application & Analogous Situations', practices: ['L3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Shared Issues & Structural Relationship Between Passages A and B', practices: ['L4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Points of Agreement, Disagreement & Mutual Critique', practices: ['L4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Cross-Passage Principle Application & Author A on Author B', practices: ['L4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Synthesizing Legal, Scientific & Humanities Comparative Frameworks', practices: ['L4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    url: LSAT_OVERVIEW_URL,
    title: 'LSAT Official Program Overview (LSAC)',
    organization: 'Law School Admission Council (LSAC)',
    credibility: 'LSAC owns and administers the LSAT, serving as the primary public source for exam policies, 120-to-180 scoring scale, and registration.',
  },
  {
    url: LSAT_ABOUT_URL,
    title: 'About the LSAT — Post-August 2024 Format (Two LR + One RC + Unscored)',
    organization: 'Law School Admission Council (LSAC)',
    credibility: 'Official LSAC specification confirming the post-August 2024 structure of two scored Logical Reasoning sections, one scored Reading Comprehension section, and zero Analytical Reasoning section.',
  },
  {
    url: LSAT_LR_URL,
    title: 'LSAT Logical Reasoning Section Overview',
    organization: 'Law School Admission Council (LSAC)',
    credibility: 'Official LSAC public description of Logical Reasoning skills including argument structure, assumptions, flaws, inference, and parallel reasoning.',
  },
  {
    url: LSAT_RC_URL,
    title: 'LSAT Reading Comprehension Section Overview (Single & Comparative Passages)',
    organization: 'Law School Admission Council (LSAC)',
    credibility: 'Official LSAC public guide detailing single and comparative reading passages across law, humanities, social sciences, and natural sciences.',
  },
  {
    url: LSAT_WRITING_URL,
    title: 'LSAT Argumentative Writing Overview (Post-July 2024 Format)',
    organization: 'Law School Admission Council (LSAC)',
    credibility: 'Official LSAC public overview of the revised LSAT Argumentative Writing perspective-synthesis task.',
  },
  {
    url: OPENSTAX_PHIL_URL,
    title: 'Introduction to Philosophy — Formal Logic & Critical Reasoning (OpenStax)',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed open textbook used as an independent academic reference for deductive validity, informal fallacies, and propositional logic.',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1 || unitNum === 2) return [LSAT_OVERVIEW_URL, LSAT_ABOUT_URL, LSAT_LR_URL, OPENSTAX_PHIL_URL];
  return [LSAT_OVERVIEW_URL, LSAT_ABOUT_URL, LSAT_RC_URL, LSAT_WRITING_URL];
}

// Formal propositional logic verification helpers
const imp = (p, q) => !p || q;
const iff = (p, q) => p === q;

function allBoolTuples(n) {
  const out = [];
  const total = 1 << n;
  for (let mask = 0; mask < total; mask += 1) {
    const row = [];
    for (let i = 0; i < n; i += 1) row.push(Boolean((mask >> i) & 1));
    out.push(row);
  }
  return out;
}

function assertTautology(n, fn, label) {
  for (const row of allBoolTuples(n)) {
    if (!fn(...row)) throw new Error(`LSAT formal logic check failed (${label}): counterexample ${JSON.stringify(row)}`);
  }
}

function assertHasCounterexample(n, fn, label) {
  const hasCounter = allBoolTuples(n).some((row) => !fn(...row));
  if (!hasCounter) throw new Error(`LSAT fallacy counterexample check failed (${label}): unexpectedly tautological`);
}

function assertQuantifierNegation(predicateSets, qFn, negFn, label) {
  for (const domain of predicateSets) {
    if (Boolean(qFn(domain)) === Boolean(negFn(domain))) {
      throw new Error(`LSAT quantifier negation check failed (${label}) on domain ${JSON.stringify(domain)}`);
    }
  }
}

function verifyLsatCoreLogicRoutines() {
  const sampleDomains = [
    [true, true, true],
    [true, false, true],
    [false, false, false],
    [false, true, false],
  ];
  const checks = [
    ['contrapositive-equivalence', () => assertTautology(2, (p, q) => iff(imp(p, q), imp(!q, !p)), 'contrapositive')],
    ['modus-ponens-valid', () => assertTautology(2, (p, q) => imp(imp(p, q) && p, q), 'modus-ponens')],
    ['modus-tollens-valid', () => assertTautology(2, (p, q) => imp(imp(p, q) && !q, !p), 'modus-tollens')],
    ['hypothetical-syllogism', () => assertTautology(3, (p, q, r) => imp(imp(p, q) && imp(q, r), imp(p, r)), 'chain')],
    ['affirming-consequent-fallacy', () => assertHasCounterexample(2, (p, q) => imp(imp(p, q) && q, p), 'affirm-consequent')],
    ['denying-antecedent-fallacy', () => assertHasCounterexample(2, (p, q) => imp(imp(p, q) && !p, !q), 'deny-antecedent')],
    ['de-morgan-conjunction', () => assertTautology(2, (p, q) => iff(!(p && q), !p || !q), 'demorgan-and')],
    ['de-morgan-disjunction', () => assertTautology(2, (p, q) => iff(!(p || q), !p && !q), 'demorgan-or')],
    ['unless-translation', () => assertTautology(2, (p, q) => iff(p || q, imp(!p, q)), 'unless-rule')],
    ['quantifier-all-vs-not-all', () => assertQuantifierNegation(
      sampleDomains,
      (d) => d.every(Boolean),
      (d) => d.some((x) => !x),
      'all-vs-some-not'
    )],
    ['quantifier-none-vs-some', () => assertQuantifierNegation(
      sampleDomains,
      (d) => d.every((x) => !x),
      (d) => d.some(Boolean),
      'none-vs-some'
    )],
    ['disjunctive-syllogism-valid', () => assertTautology(2, (p, q) => imp((p || q) && !p, q), 'disjunctive-syllogism')],
    ['constructive-dilemma-valid', () => assertTautology(4, (p, q, r, s) => imp((p || q) && imp(p, r) && imp(q, s), r || s), 'constructive-dilemma')],
    ['biconditional-two-way-equivalence', () => assertTautology(2, (p, q) => iff(iff(p, q), imp(p, q) && imp(q, p)), 'biconditional-equiv')],
    ['conjunctive-antecedent-contrapositive', () => assertTautology(3, (p, q, r) => iff(imp(p && q, r), imp(!r, !p || !q)), 'conj-contrapositive')],
  ];
  for (const [, fn] of checks) fn();
  return checks.map(([name]) => name);
}

module.exports = {
  LSAT_OVERVIEW_URL,
  LSAT_ABOUT_URL,
  LSAT_LR_URL,
  LSAT_RC_URL,
  LSAT_WRITING_URL,
  OPENSTAX_PHIL_URL,
  ALLOWED_HOSTS,
  LSAT_UNITS,
  LSAT_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  imp,
  iff,
  assertTautology,
  assertHasCounterexample,
  assertQuantifierNegation,
  verifyLsatCoreLogicRoutines,
};
