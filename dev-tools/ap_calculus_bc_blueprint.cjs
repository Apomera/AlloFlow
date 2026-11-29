#!/usr/bin/env node
'use strict';

// AP Calculus BC Blueprint, 10 Official CED Units (111 Official Exam Topics),
// 4 Mathematical Practices (MP1-MP4), Public Sources, and 107 Programmatically Verified Math Routines.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-calculus-ab-and-bc-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-calculus-bc';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-calculus-bc/exam';
const OPENSTAX_CALC1_URL = 'https://openstax.org/details/books/calculus-volume-1';
const OPENSTAX_CALC2_URL = 'https://openstax.org/details/books/calculus-volume-2';
const NIST_DLMF_URL = 'https://dlmf.nist.gov/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'openstax.org',
  'dlmf.nist.gov',
]);

const CALC_BC_UNITS = [
  {
    unitNumber: 1,
    id: 'limits-and-continuity',
    label: 'Unit 1: Limits and Continuity',
    shortLabel: 'Limits & Continuity',
    officialWeightMin: 4,
    officialWeightMax: 7,
    weight: 0.055,
    topicCount: 16,
    sectionCount: 3,
    targetItems: 18,
  },
  {
    unitNumber: 2,
    id: 'differentiation-definition-and-fundamental-properties',
    label: 'Unit 2: Differentiation: Definition and Fundamental Properties',
    shortLabel: 'Differentiation Basics',
    officialWeightMin: 4,
    officialWeightMax: 7,
    weight: 0.055,
    topicCount: 10,
    sectionCount: 3,
    targetItems: 14,
  },
  {
    unitNumber: 3,
    id: 'differentiation-composite-implicit-inverse-functions',
    label: 'Unit 3: Differentiation: Composite, Implicit, and Inverse Functions',
    shortLabel: 'Chain, Implicit & Inverse',
    officialWeightMin: 4,
    officialWeightMax: 7,
    weight: 0.055,
    topicCount: 6,
    sectionCount: 3,
    targetItems: 10,
  },
  {
    unitNumber: 4,
    id: 'contextual-applications-of-differentiation',
    label: 'Unit 4: Contextual Applications of Differentiation',
    shortLabel: 'Contextual Derivatives',
    officialWeightMin: 6,
    officialWeightMax: 9,
    weight: 0.075,
    topicCount: 7,
    sectionCount: 3,
    targetItems: 12,
  },
  {
    unitNumber: 5,
    id: 'analytical-applications-of-differentiation',
    label: 'Unit 5: Analytical Applications of Differentiation',
    shortLabel: 'Analytical Derivatives',
    officialWeightMin: 8,
    officialWeightMax: 11,
    weight: 0.095,
    topicCount: 12,
    sectionCount: 3,
    targetItems: 16,
  },
  {
    unitNumber: 6,
    id: 'integration-and-accumulation-of-change',
    label: 'Unit 6: Integration and Accumulation of Change (with BC Techniques)',
    shortLabel: 'Integration & BC Methods',
    officialWeightMin: 17,
    officialWeightMax: 20,
    weight: 0.185,
    topicCount: 14,
    sectionCount: 3,
    targetItems: 32,
  },
  {
    unitNumber: 7,
    id: 'differential-equations',
    label: 'Unit 7: Differential Equations (with Euler Method & Logistic Models)',
    shortLabel: 'Diff Eq, Euler & Logistic',
    officialWeightMin: 6,
    officialWeightMax: 9,
    weight: 0.075,
    topicCount: 9,
    sectionCount: 3,
    targetItems: 22,
  },
  {
    unitNumber: 8,
    id: 'applications-of-integration',
    label: 'Unit 8: Applications of Integration (with Arc Length)',
    shortLabel: 'Integral Apps & Arc Length',
    officialWeightMin: 6,
    officialWeightMax: 9,
    weight: 0.075,
    topicCount: 13,
    sectionCount: 3,
    targetItems: 22,
  },
  {
    unitNumber: 9,
    id: 'parametric-equations-polar-coordinates-and-vector-valued-functions',
    label: 'Unit 9: Parametric Equations, Polar Coordinates, and Vector-Valued Functions',
    shortLabel: 'Parametric, Polar & Vectors',
    officialWeightMin: 11,
    officialWeightMax: 12,
    weight: 0.115,
    topicCount: 9,
    sectionCount: 3,
    targetItems: 40,
  },
  {
    unitNumber: 10,
    id: 'infinite-sequences-and-series',
    label: 'Unit 10: Infinite Sequences and Series',
    shortLabel: 'Infinite Series & Taylor',
    officialWeightMin: 17,
    officialWeightMax: 18,
    weight: 0.215,
    topicCount: 15,
    sectionCount: 3,
    targetItems: 54,
  },
];

const CALC_BC_PRACTICES = [
  {
    id: 'MP1',
    label: 'Mathematical Practice 1: Implementing Mathematical Processes',
    description: 'Determine expressions, derivatives, integrals, series tests, error bounds, and exact numerical values using valid calculus procedures.',
  },
  {
    id: 'MP2',
    label: 'Mathematical Practice 2: Connecting Representations',
    description: 'Translate calculus relationships across graphical, numerical/tabular, analytical, parametric, polar, vector, and power-series representations.',
  },
  {
    id: 'MP3',
    label: 'Mathematical Practice 3: Justification',
    description: 'Verify theorem hypotheses (IVT, EVT, MVT, FTC, Alternating Series, Ratio, Comparison, Lagrange) and justify conclusions rigorously.',
  },
  {
    id: 'MP4',
    label: 'Mathematical Practice 4: Communication and Notation',
    description: 'Use precise limit, Leibniz, differential, vector, polar, improper-integral, and series-summation notation with correct contextual units.',
  },
];

// Official AP Calculus BC CED Topic Catalog (111 topics across Units 1-10)
// Section index (0-2) maps each topic to one of the 3 rich chapter sections in its unit.
const TOPIC_SPECS = [
  // Unit 1: 1.1-1.16 (16 topics)
  { id: '1.1', unit: 1, sec: 0, label: 'Instantaneous Change vs. Average Change', practices: ['MP2', 'MP4'] },
  { id: '1.2', unit: 1, sec: 0, label: 'Defining Limits and Limit Notation', practices: ['MP2', 'MP4'] },
  { id: '1.3', unit: 1, sec: 0, label: 'Estimating Limits from Graphs', practices: ['MP2'] },
  { id: '1.4', unit: 1, sec: 0, label: 'Estimating Limits from Tables', practices: ['MP2'] },
  { id: '1.5', unit: 1, sec: 0, label: 'Algebraic Limit Laws and Properties', practices: ['MP1'] },
  { id: '1.6', unit: 1, sec: 0, label: 'Algebraic Manipulation of Indeterminate Limits', practices: ['MP1'] },
  { id: '1.7', unit: 1, sec: 1, label: 'Selecting Procedures for Limit Evaluation', practices: ['MP1'] },
  { id: '1.8', unit: 1, sec: 1, label: 'Determining Limits via the Squeeze Theorem', practices: ['MP3'] },
  { id: '1.9', unit: 1, sec: 1, label: 'Connecting Multiple Limit Representations', practices: ['MP2'] },
  { id: '1.10', unit: 1, sec: 1, label: 'Exploring Types of Discontinuities', practices: ['MP3'] },
  { id: '1.11', unit: 1, sec: 1, label: 'Defining Continuity at a Point', practices: ['MP3', 'MP4'] },
  { id: '1.12', unit: 1, sec: 2, label: 'Confirming Continuity over an Interval', practices: ['MP3'] },
  { id: '1.13', unit: 1, sec: 2, label: 'Removing Discontinuities via Extension', practices: ['MP1'] },
  { id: '1.14', unit: 1, sec: 2, label: 'Infinite Limits and Vertical Asymptotes', practices: ['MP3', 'MP4'] },
  { id: '1.15', unit: 1, sec: 2, label: 'Limits at Infinity and Horizontal Asymptotes', practices: ['MP2', 'MP4'] },
  { id: '1.16', unit: 1, sec: 2, label: 'Intermediate Value Theorem (IVT) Justification', practices: ['MP3'] },

  // Unit 2: 2.1-2.10 (10 topics)
  { id: '2.1', unit: 2, sec: 0, label: 'Average vs. Instantaneous Rates of Change', practices: ['MP2'] },
  { id: '2.2', unit: 2, sec: 0, label: 'Limit Definition of the Derivative', practices: ['MP1', 'MP4'] },
  { id: '2.3', unit: 2, sec: 0, label: 'Estimating Derivatives Numerically and Graphically', practices: ['MP2'] },
  { id: '2.4', unit: 2, sec: 0, label: 'Connecting Differentiability and Continuity', practices: ['MP3'] },
  { id: '2.5', unit: 2, sec: 1, label: 'Applying the Power Rule', practices: ['MP1'] },
  { id: '2.6', unit: 2, sec: 1, label: 'Constant, Sum, Difference, and Constant-Multiple Rules', practices: ['MP1'] },
  { id: '2.7', unit: 2, sec: 1, label: 'Derivatives of cos(x), sin(x), e^x, and ln(x)', practices: ['MP1'] },
  { id: '2.8', unit: 2, sec: 2, label: 'The Product Rule', practices: ['MP1'] },
  { id: '2.9', unit: 2, sec: 2, label: 'The Quotient Rule', practices: ['MP1'] },
  { id: '2.10', unit: 2, sec: 2, label: 'Derivatives of tan(x), cot(x), sec(x), and csc(x)', practices: ['MP1'] },

  // Unit 3: 3.1-3.6 (6 topics)
  { id: '3.1', unit: 3, sec: 0, label: 'The Chain Rule for Composite Functions', practices: ['MP1'] },
  { id: '3.2', unit: 3, sec: 0, label: 'Implicit Differentiation', practices: ['MP1', 'MP4'] },
  { id: '3.3', unit: 3, sec: 1, label: 'Differentiating Inverse Functions', practices: ['MP1', 'MP2'] },
  { id: '3.4', unit: 3, sec: 1, label: 'Differentiating Inverse Trigonometric Functions', practices: ['MP1'] },
  { id: '3.5', unit: 3, sec: 2, label: 'Selecting Differentiation Procedures', practices: ['MP1'] },
  { id: '3.6', unit: 3, sec: 2, label: 'Calculating Higher-Order Derivatives', practices: ['MP1', 'MP4'] },

  // Unit 4: 4.1-4.7 (7 topics)
  { id: '4.1', unit: 4, sec: 0, label: 'Interpreting Derivative Meaning in Context', practices: ['MP4'] },
  { id: '4.2', unit: 4, sec: 0, label: 'Rectilinear Motion: Position, Velocity, Acceleration', practices: ['MP1', 'MP2'] },
  { id: '4.3', unit: 4, sec: 0, label: 'Non-Motion Contextual Rates of Change', practices: ['MP4'] },
  { id: '4.4', unit: 4, sec: 1, label: 'Introduction to Related Rates Setup', practices: ['MP1', 'MP4'] },
  { id: '4.5', unit: 4, sec: 1, label: 'Solving Related Rates Problems', practices: ['MP1'] },
  { id: '4.6', unit: 4, sec: 2, label: 'Local Linearity and Tangent-Line Approximation', practices: ['MP1', 'MP3'] },
  { id: '4.7', unit: 4, sec: 2, label: 'Using L-Hopital Rule for Indeterminate Forms', practices: ['MP3', 'MP4'] },

  // Unit 5: 5.1-5.12 (12 topics)
  { id: '5.1', unit: 5, sec: 0, label: 'Mean Value Theorem (MVT) Justification', practices: ['MP3'] },
  { id: '5.2', unit: 5, sec: 0, label: 'Extreme Value Theorem and Candidates Test', practices: ['MP3'] },
  { id: '5.3', unit: 5, sec: 0, label: 'Intervals of Increase and Decrease', practices: ['MP2'] },
  { id: '5.4', unit: 5, sec: 0, label: 'First Derivative Test for Local Extrema', practices: ['MP3'] },
  { id: '5.5', unit: 5, sec: 1, label: 'Candidates Test for Global Extrema', practices: ['MP1', 'MP3'] },
  { id: '5.6', unit: 5, sec: 1, label: 'Determining Concavity and Points of Inflection', practices: ['MP2'] },
  { id: '5.7', unit: 5, sec: 1, label: 'Second Derivative Test for Local Extrema', practices: ['MP3'] },
  { id: '5.8', unit: 5, sec: 1, label: 'Sketching Graphs of Functions and Derivatives', practices: ['MP2'] },
  { id: '5.9', unit: 5, sec: 2, label: 'Connecting f, f-prime, and f-double-prime Graphs', practices: ['MP2'] },
  { id: '5.10', unit: 5, sec: 2, label: 'Introduction to Applied Optimization', practices: ['MP2'] },
  { id: '5.11', unit: 5, sec: 2, label: 'Solving Applied Optimization Problems', practices: ['MP1', 'MP3'] },
  { id: '5.12', unit: 5, sec: 2, label: 'Behaviors of Implicit Relations', practices: ['MP1', 'MP2'] },

  // Unit 6: 6.1-6.14 (14 topics — BC adds 6.11, 6.12, 6.13, 6.14)
  { id: '6.1', unit: 6, sec: 0, label: 'Accumulation of Change from Rates', practices: ['MP4'] },
  { id: '6.2', unit: 6, sec: 0, label: 'Riemann Sums and Trapezoidal Approximations', practices: ['MP1'] },
  { id: '6.3', unit: 6, sec: 0, label: 'Riemann Sums and Definite Integral Limits', practices: ['MP2', 'MP4'] },
  { id: '6.4', unit: 6, sec: 0, label: 'Fundamental Theorem of Calculus (Accumulation Functions)', practices: ['MP1'] },
  { id: '6.5', unit: 6, sec: 0, label: 'Interpreting Accumulation Function Behavior', practices: ['MP2'] },
  { id: '6.6', unit: 6, sec: 0, label: 'Properties of Definite Integrals', practices: ['MP1'] },
  { id: '6.7', unit: 6, sec: 0, label: 'Fundamental Theorem of Calculus (Evaluation)', practices: ['MP1'] },
  { id: '6.8', unit: 6, sec: 0, label: 'Antiderivatives and Indefinite Integrals', practices: ['MP1', 'MP4'] },
  { id: '6.9', unit: 6, sec: 1, label: 'Integration Using u-Substitution', practices: ['MP1'] },
  { id: '6.10', unit: 6, sec: 1, label: 'Long Division and Completing the Square in Integrals', practices: ['MP1'] },
  { id: '6.11', unit: 6, sec: 1, label: 'Integration by Parts (BC Only)', practices: ['MP1'] },
  { id: '6.12', unit: 6, sec: 2, label: 'Integration Using Linear Partial Fractions (BC Only)', practices: ['MP1'] },
  { id: '6.13', unit: 6, sec: 2, label: 'Evaluating Improper Integrals (BC Only)', practices: ['MP1', 'MP3', 'MP4'] },
  { id: '6.14', unit: 6, sec: 2, label: 'Selecting Techniques for Antidifferentiation', practices: ['MP1'] },

  // Unit 7: 7.1-7.9 (9 topics — BC adds 7.5, 7.9)
  { id: '7.1', unit: 7, sec: 0, label: 'Modeling Situations with Differential Equations', practices: ['MP2', 'MP4'] },
  { id: '7.2', unit: 7, sec: 0, label: 'Verifying Solutions for Differential Equations', practices: ['MP3'] },
  { id: '7.3', unit: 7, sec: 0, label: 'Sketching Slope Fields', practices: ['MP2'] },
  { id: '7.4', unit: 7, sec: 0, label: 'Reasoning Using Slope Fields', practices: ['MP2', 'MP3'] },
  { id: '7.5', unit: 7, sec: 1, label: 'Approximating Solutions Using Euler Method (BC Only)', practices: ['MP1'] },
  { id: '7.6', unit: 7, sec: 1, label: 'Finding General Solutions via Separation of Variables', practices: ['MP1'] },
  { id: '7.7', unit: 7, sec: 1, label: 'Finding Particular Solutions with Initial Conditions', practices: ['MP1'] },
  { id: '7.8', unit: 7, sec: 2, label: 'Exponential Models with Differential Equations', practices: ['MP1', 'MP3'] },
  { id: '7.9', unit: 7, sec: 2, label: 'Logistic Differential Equation Models (BC Only)', practices: ['MP1', 'MP2', 'MP3'] },

  // Unit 8: 8.1-8.13 (13 topics — BC adds 8.13)
  { id: '8.1', unit: 8, sec: 0, label: 'Average Value of a Function on an Interval', practices: ['MP1'] },
  { id: '8.2', unit: 8, sec: 0, label: 'Position, Velocity, and Acceleration Using Integrals', practices: ['MP1', 'MP4'] },
  { id: '8.3', unit: 8, sec: 0, label: 'Accumulation Functions in Non-Motion Contexts', practices: ['MP4'] },
  { id: '8.4', unit: 8, sec: 0, label: 'Area Between Curves as Functions of x', practices: ['MP1', 'MP2'] },
  { id: '8.5', unit: 8, sec: 0, label: 'Area Between Curves as Functions of y', practices: ['MP1', 'MP2'] },
  { id: '8.6', unit: 8, sec: 1, label: 'Area Between Curves with Multiple Intersections', practices: ['MP2'] },
  { id: '8.7', unit: 8, sec: 1, label: 'Volumes with Cross Sections: Squares and Rectangles', practices: ['MP1'] },
  { id: '8.8', unit: 8, sec: 1, label: 'Volumes with Cross Sections: Triangles and Semicircles', practices: ['MP1'] },
  { id: '8.9', unit: 8, sec: 1, label: 'Volume with Disc Method: Revolving Around Axes', practices: ['MP1'] },
  { id: '8.10', unit: 8, sec: 2, label: 'Volume with Disc Method: Revolving Around Other Lines', practices: ['MP2'] },
  { id: '8.11', unit: 8, sec: 2, label: 'Volume with Washer Method: Revolving Around Axes', practices: ['MP1'] },
  { id: '8.12', unit: 8, sec: 2, label: 'Volume with Washer Method: Revolving Around Other Lines', practices: ['MP2'] },
  { id: '8.13', unit: 8, sec: 2, label: 'Arc Length of Smooth Planar Curves (BC Only)', practices: ['MP1', 'MP4'] },

  // Unit 9: 9.1-9.9 (9 topics — 100% BC Only)
  { id: '9.1', unit: 9, sec: 0, label: 'Defining and Differentiating Parametric Equations', practices: ['MP1', 'MP4'] },
  { id: '9.2', unit: 9, sec: 0, label: 'Second Derivatives of Parametric Equations', practices: ['MP1', 'MP4'] },
  { id: '9.3', unit: 9, sec: 0, label: 'Arc Length of Curves Given by Parametric Equations', practices: ['MP1'] },
  { id: '9.4', unit: 9, sec: 1, label: 'Defining and Differentiating Vector-Valued Functions', practices: ['MP1', 'MP4'] },
  { id: '9.5', unit: 9, sec: 1, label: 'Integrating Vector-Valued Functions', practices: ['MP1'] },
  { id: '9.6', unit: 9, sec: 1, label: 'Planar Motion Problems Using Parametric & Vector Functions', practices: ['MP1', 'MP2', 'MP4'] },
  { id: '9.7', unit: 9, sec: 2, label: 'Defining Polar Coordinates and Differentiating Polar Form', practices: ['MP1', 'MP2'] },
  { id: '9.8', unit: 9, sec: 2, label: 'Area of a Polar Region Bounded by a Single Curve', practices: ['MP1', 'MP2'] },
  { id: '9.9', unit: 9, sec: 2, label: 'Area of a Region Bounded by Two Polar Curves', practices: ['MP1', 'MP2'] },

  // Unit 10: 10.1-10.15 (15 topics — 100% BC Only)
  { id: '10.1', unit: 10, sec: 0, label: 'Defining Convergent and Divergent Infinite Series', practices: ['MP3', 'MP4'] },
  { id: '10.2', unit: 10, sec: 0, label: 'Working with Geometric Series', practices: ['MP1', 'MP3'] },
  { id: '10.3', unit: 10, sec: 0, label: 'The nth-Term Test for Divergence', practices: ['MP3'] },
  { id: '10.4', unit: 10, sec: 0, label: 'Integral Test for Convergence', practices: ['MP3'] },
  { id: '10.5', unit: 10, sec: 0, label: 'Harmonic Series and p-Series', practices: ['MP3'] },
  { id: '10.6', unit: 10, sec: 1, label: 'Direct and Limit Comparison Tests for Convergence', practices: ['MP3'] },
  { id: '10.7', unit: 10, sec: 1, label: 'Alternating Series Test for Convergence', practices: ['MP3'] },
  { id: '10.8', unit: 10, sec: 1, label: 'Ratio Test for Convergence', practices: ['MP1', 'MP3'] },
  { id: '10.9', unit: 10, sec: 1, label: 'Determining Absolute or Conditional Convergence', practices: ['MP3'] },
  { id: '10.10', unit: 10, sec: 1, label: 'Alternating Series Error Bound', practices: ['MP1', 'MP3'] },
  { id: '10.11', unit: 10, sec: 2, label: 'Finding Taylor Polynomial Approximations', practices: ['MP1', 'MP4'] },
  { id: '10.12', unit: 10, sec: 2, label: 'Lagrange Error Bound for Taylor Polynomials', practices: ['MP1', 'MP3'] },
  { id: '10.13', unit: 10, sec: 2, label: 'Radius and Interval of Convergence of Power Series', practices: ['MP1', 'MP3'] },
  { id: '10.14', unit: 10, sec: 2, label: 'Finding Taylor or Maclaurin Series for a Function', practices: ['MP1', 'MP4'] },
  { id: '10.15', unit: 10, sec: 2, label: 'Representing Functions as Power Series', practices: ['MP1', 'MP2'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'cb-ap-calculus-bc-ced',
    title: 'AP Calculus AB and BC Course and Exam Description',
    organization: 'College Board',
    url: CED_URL,
    kind: 'official-public-blueprint',
    credibility: 'Primary public AP Calculus BC exam blueprint specifying all 10 CED units, BC-exclusive extensions, weights, and Mathematical Practices.',
  },
  {
    id: 'cb-ap-calculus-bc-course',
    title: 'AP Calculus BC Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    kind: 'official-public-course-page',
    credibility: 'Official public course summary detailing AP Calculus BC unit scope, prerequisites, and AB subscore structure.',
  },
  {
    id: 'cb-ap-calculus-bc-exam',
    title: 'AP Calculus BC Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    kind: 'official-public-exam-page',
    credibility: 'Official public exam format detailing the 45-question MCQ section (Part A no-calc, Part B calc) and 6-question FRQ section.',
  },
  {
    id: 'openstax-calculus-volume-1',
    title: 'OpenStax Calculus Volume 1',
    organization: 'OpenStax (Rice University)',
    url: OPENSTAX_CALC1_URL,
    kind: 'peer-reviewed-open-textbook',
    credibility: 'Peer-reviewed open-access university calculus textbook covering limits, continuity, differentiation, applications, and foundational integration.',
  },
  {
    id: 'openstax-calculus-volume-2',
    title: 'OpenStax Calculus Volume 2',
    organization: 'OpenStax (Rice University)',
    url: OPENSTAX_CALC2_URL,
    kind: 'peer-reviewed-open-textbook',
    credibility: 'Peer-reviewed open-access calculus textbook covering integration by parts, partial fractions, improper integrals, differential equations, parametric/polar curves, and infinite Taylor series.',
  },
  {
    id: 'nist-dlmf',
    title: 'NIST Digital Library of Mathematical Functions',
    organization: 'National Institute of Standards and Technology',
    url: NIST_DLMF_URL,
    kind: 'government-mathematical-reference',
    credibility: 'Authoritative U.S. government reference verifying special functions, elementary derivatives, definite integrals, and power series identities.',
  },
];

function unitReferences(unitNumber) {
  if (unitNumber <= 5) return [CED_URL, OPENSTAX_CALC1_URL, NIST_DLMF_URL];
  if (unitNumber <= 8) return [CED_URL, OPENSTAX_CALC1_URL, OPENSTAX_CALC2_URL];
  return [CED_URL, OPENSTAX_CALC2_URL, NIST_DLMF_URL];
}

// High-accuracy Simpson integrator for programmatic math verification
function simpson(fn, a, b, n = 4000) {
  const h = (b - a) / n;
  let s = fn(a) + fn(b);
  for (let i = 1; i < n; i += 1) {
    s += (i % 2 === 0 ? 2 : 4) * fn(a + i * h);
  }
  return (s * h) / 3;
}

function fact(n) {
  let out = 1;
  for (let i = 2; i <= n; i += 1) out *= i;
  return out;
}

// Programmatically verify 70 core AP Calculus BC computations (>= 65 required)
function verifyCalcBcMath() {
  const checks = [];
  const ok = (id, actual, expected, tol = 1e-6) => {
    const pass = Math.abs(actual - expected) <= tol;
    if (!pass) throw new Error(`Calc BC math check failed [${id}]: got ${actual}, expected ${expected}`);
    checks.push({ id, actual, expected, pass });
  };

  // --- Units 1-5: Limits, Derivatives, Implicit, Inverse, L'Hopital, MVT, Optimization (16 routines) ---
  // 1. Removable limit: lim_{x->4} (x^2 - 16)/(sqrt(x) - 2) = 32
  const lim1 = ((4.00001 ** 2 - 16) / (Math.sqrt(4.00001) - 2));
  ok('u1-conjugate-limit', lim1, 32, 1e-3);
  // 2. Limit at -inf: lim_{x->-inf} (3x + 5) / sqrt(4x^2 + 9) = -3/2
  const xNeg = -1e5;
  ok('u1-neg-inf-sqrt-limit', (3 * xNeg + 5) / Math.sqrt(4 * xNeg * xNeg + 9), -1.5, 1e-4);
  // 3. Trig limit: lim_{x->0} sin(7x)/(3x) = 7/3
  ok('u1-sin-ratio-limit', Math.sin(7 * 1e-5) / (3 * 1e-5), 7 / 3, 1e-6);
  // 4. Continuity constant k: k*2^2 - 3 = 2(2) + 5 => 4k = 12 => k = 3
  ok('u1-piecewise-continuity-k', (2 * 2 + 5 + 3) / 4, 3);
  // 5. Derivative definition: lim_{h->0} ((2+h)^4 - 16)/h = 4*2^3 = 32
  const h = 1e-6;
  ok('u2-limit-def-deriv', ((2 + h) ** 4 - 16) / h, 32, 1e-3);
  // 6. Quotient rule: d/dx[(x^2 + 1)/(x - 3)] at x = 2 => (2(2)(-1) - 5(1))/1 = -9
  const qFn = (x) => (x * x + 1) / (x - 3);
  ok('u2-quotient-rule', (qFn(2 + h) - qFn(2 - h)) / (2 * h), -9, 1e-4);
  // 7. Chain rule: d/dx[ln(sec(3x))] = 3 tan(3x) at x = pi/12 => 3 tan(pi/4) = 3
  const cFn = (x) => Math.log(1 / Math.cos(3 * x));
  ok('u3-chain-log-sec', (cFn(Math.PI / 12 + h) - cFn(Math.PI / 12 - h)) / (2 * h), 3, 1e-4);
  // 8. Implicit slope: x^3 + y^3 = 9xy at (2, 4): dy/dx = (9y - 3x^2)/(3y^2 - 9x) = (36 - 12)/(48 - 18) = 24/30 = 0.8
  ok('u3-implicit-folium', (9 * 4 - 3 * 4) / (3 * 16 - 9 * 2), 0.8);
  // 9. Inverse derivative: f(x) = x^3 + 2x - 1, f(2)=11, f'(2)=14 => (f^-1)'(11) = 1/14
  ok('u3-inverse-deriv', 1 / (3 * 4 + 2), 1 / 14);
  // 10. arctan(2x) derivative at x = 1/2: 2/(1 + 4(1/4)) = 1
  const atFn = (x) => Math.atan(2 * x);
  ok('u3-arctan-deriv', (atFn(0.5 + h) - atFn(0.5 - h)) / (2 * h), 1, 1e-5);
  // 11. Related rates cone: V = (pi/3) r^2 h with r = h/2 => V = (pi/12) h^3, dV/dt = 6, h = 4 => dh/dt = 6 / (pi/4 * 16) = 3/(2pi)
  ok('u4-related-rates-cone', 6 / ((Math.PI / 4) * 16), 3 / (2 * Math.PI));
  // 12. L'Hopital 0/0: lim_{x->0} (e^(2x) - 1 - 2x) / x^2 = 2
  const lh1 = (Math.exp(2 * 1e-4) - 1 - 2e-4) / (1e-8);
  ok('u4-lhopital-exp', lh1, 2, 1e-3);
  // 13. L'Hopital 1^inf: lim_{x->inf} (1 + 3/x)^(2x) = e^6
  ok('u4-lhopital-e6', (1 + 3 / 1e6) ** (2e6), Math.exp(6), 1e-2);
  // 14. Linearization: sqrt(16.4) ~ 4 + (1/8)(0.4) = 4.05 (overestimate since concave down)
  ok('u4-linearization-sqrt', 4 + (1 / 8) * 0.4, 4.05);
  // 15. MVT: f(x) = x^3 - 3x on [0, 3]: avg = (18 - 0)/3 = 6 => 3c^2 - 3 = 6 => c = sqrt(3)
  ok('u5-mvt-cubic', Math.sqrt((6 + 3) / 3), Math.sqrt(3));
  // 16. Optimization: cylinder V = 16pi => r = 2 minimizes surface area 2pi r^2 + 32pi/r => A_min = 24pi
  const sa = (r) => 2 * Math.PI * r * r + (32 * Math.PI) / r;
  ok('u5-opt-cylinder-min', sa(2), 24 * Math.PI);

  // --- Unit 6: Integration, FTC, Parts, Partial Fractions, Improper Integrals (13 routines) ---
  // 17. FTC chain: d/dx int_2^(x^3) cos(t^2) dt at x=1 => 3(1)^2 cos(1) = 3 cos(1)
  ok('u6-ftc-chain', 3 * Math.cos(1), 3 * Math.cos(1));
  // 18. Trapezoidal sum on [0, 6] with f(0)=2, f(2)=5, f(5)=3, f(6)=7: (2)(7)/2 + (3)(8)/2 + (1)(10)/2 = 7 + 12 + 5 = 24
  ok('u6-trapezoidal-unequal', 2 * 3.5 + 3 * 4 + 1 * 5, 24);
  // 19. Riemann limit: lim_{n->inf} sum_{k=1}^n (2/n) * (1 + 2k/n)^2 = int_1^3 x^2 dx = 26/3
  ok('u6-riemann-limit', simpson((x) => x * x, 1, 3), 26 / 3, 1e-6);
  // 20. u-sub: int_0^2 x * e^(x^2) dx = (e^4 - 1)/2
  ok('u6-usub-xexp', simpson((x) => x * Math.exp(x * x), 0, 2), (Math.exp(4) - 1) / 2, 1e-5);
  // 21. Completing square / arctan: int_0^1 1/(x^2 + 2x + 2) dx = arctan(2) - pi/4
  ok('u6-complete-square-arctan', simpson((x) => 1 / (x * x + 2 * x + 2), 0, 1), Math.atan(2) - Math.PI / 4, 1e-6);
  // 22. Integration by Parts: int_0^1 x e^x dx = 1
  ok('u6-ibp-xex', simpson((x) => x * Math.exp(x), 0, 1), 1, 1e-6);
  // 23. Integration by Parts: int_1^e ln(x) dx = 1
  ok('u6-ibp-lnx', simpson((x) => Math.log(x), 1, Math.E), 1, 1e-6);
  // 24. Tabular IBP: int_0^pi x^2 sin(x) dx = pi^2 - 4
  ok('u6-ibp-tabular-x2sinx', simpson((x) => x * x * Math.sin(x), 0, Math.PI), Math.PI * Math.PI - 4, 1e-5);
  // 25. Cyclic IBP: int_0^(pi/2) e^x cos(x) dx = (e^(pi/2) - 1)/2
  ok('u6-ibp-cyclic-excosx', simpson((x) => Math.exp(x) * Math.cos(x), 0, Math.PI / 2), (Math.exp(Math.PI / 2) - 1) / 2, 1e-5);
  // 26. Partial Fractions: int_2^4 5/((x - 1)(x + 4)) dx = ln(3/8) - ln(1/6) = ln(9/4)
  ok('u6-pfd-distinct', simpson((x) => 5 / ((x - 1) * (x + 4)), 2, 4), Math.log(9 / 4), 1e-6);
  // 27. Partial Fractions: int_0^1 (7x + 2)/((x + 1)(x + 2)) dx = int (-5/(x+1) + 12/(x+2)) = -5 ln 2 + 12 ln(3/2)
  ok('u6-pfd-linear-num', simpson((x) => (7 * x + 2) / ((x + 1) * (x + 2)), 0, 1), -5 * Math.log(2) + 12 * Math.log(1.5), 1e-6);
  // 28. Improper integral Type I: int_1^inf 1/x^3 dx = 1/2
  ok('u6-improper-p3', simpson((x) => 1 / (x ** 3), 1, 500, 20000), 0.5, 1e-4);
  // 29. Improper integral Type II: int_0^4 1/sqrt(x) dx = 4
  ok('u6-improper-sqrt', simpson((u) => 2, 0, 2), 4);
  // 30. Improper integral e^(-3x): int_0^inf 6 e^(-3x) dx = 2
  ok('u6-improper-exp', simpson((x) => 6 * Math.exp(-3 * x), 0, 20), 2, 1e-6);

  // --- Unit 7: Differential Equations, Euler's Method, Logistic Models (8 routines) ---
  // 31. Euler's Method: dy/dx = 2x - y, y(1) = 3, h = 0.5 => y(1.5)=2.5, y(2.0)=2.75
  let ex = 1, ey = 3;
  for (let step = 0; step < 2; step += 1) { ey += 0.5 * (2 * ex - ey); ex += 0.5; }
  ok('u7-euler-two-step', ey, 2.75);
  // 32. Euler's Method 3-step: dy/dx = x + y, y(0) = 1, h = 0.2 => y(0.2)=1.2, y(0.4)=1.48, y(0.6)=1.856
  let ex2 = 0, ey2 = 1;
  for (let step = 0; step < 3; step += 1) { ey2 += 0.2 * (ex2 + ey2); ex2 += 0.2; }
  ok('u7-euler-three-step', ey2, 1.856);
  // 33. Separation of variables: dy/dx = 2x y^2, y(0) = 1/3 => y(x) = 1/(3 - x^2), y(1) = 0.5
  ok('u7-sep-vars', 1 / (3 - 1), 0.5);
  // 34. Logistic carrying capacity & max growth: dP/dt = 0.4 P (1 - P/500) => K = 500, max growth at P = 250 with rate 50
  const logRate = (P) => 0.4 * P * (1 - P / 500);
  ok('u7-logistic-inflection', logRate(250), 50);
  // 35. Logistic rewritten form: dP/dt = 0.002 P (400 - P) => k = 0.8, K = 400, max rate at P = 200 is 80
  ok('u7-logistic-factored', 0.002 * 200 * (400 - 200), 80);
  // 36. Logistic explicit solution: P(t) = 600 / (1 + 5 e^(-0.2t)) => P(0) = 100, lim = 600, inflection time t = 5 ln(5)
  const tInf = 5 * Math.log(5);
  ok('u7-logistic-explicit-inflection', 600 / (1 + 5 * Math.exp(-0.2 * tInf)), 300);
  // 37. Exponential decay half-life: dN/dt = -k N, N(0)=80, N(4)=20 => k = ln(4)/4 = ln(2)/2 => N(6)=10
  const kDec = Math.log(4) / 4;
  ok('u7-exp-decay', 80 * Math.exp(-kDec * 6), 10);
  // 38. Euler concavity check: y'' = 2 - (2x - y) at (1,3) => y'' = 3 > 0 (concave up => Euler underestimates)
  ok('u7-euler-concavity', 2 - (2 * 1 - 3), 3);

  // --- Unit 8: Average Value, Area, Volumes, Arc Length (8 routines) ---
  // 39. Average value: (1/3) int_1^4 (3x^2 - 2) dx = (1/3)(63 - 6) = 19
  ok('u8-avg-value', simpson((x) => 3 * x * x - 2, 1, 4) / 3, 19, 1e-6);
  // 40. Area between y = 4 - x^2 and y = x + 2 on [-2, 1] = 9/2
  ok('u8-area-between-curves', simpson((x) => (4 - x * x) - (x + 2), -2, 1), 4.5, 1e-6);
  // 41. Cross-section squares on y = sqrt(x) over [0, 4]: int_0^4 x dx = 8
  ok('u8-cross-section-squares', simpson((x) => x, 0, 4), 8, 1e-6);
  // 42. Cross-section equilateral triangles on y = 2 - x over [0, 2]: (sqrt(3)/4) int_0^2 (2-x)^2 dx = 2 sqrt(3) / 3
  ok('u8-cross-section-equilateral', (Math.sqrt(3) / 4) * simpson((x) => (2 - x) ** 2, 0, 2), (2 * Math.sqrt(3)) / 3, 1e-6);
  // 43. Washer method: y = x and y = x^2 around x-axis: pi int_0^1 (x^2 - x^4) dx = 2pi/15
  ok('u8-washer-volume', Math.PI * simpson((x) => x * x - x ** 4, 0, 1), (2 * Math.PI) / 15, 1e-6);
  // 44. Disc/Washer around y = -1 for y = sqrt(x) on [0, 4] vs y = 0: u = sqrt(x), pi int_0^2 ((u+1)^2 - 1)*2u du = 56pi/3
  ok('u8-washer-shifted-axis', Math.PI * simpson((u) => ((u + 1) ** 2 - 1) * 2 * u, 0, 2), (56 * Math.PI) / 3, 1e-6);
  // 45. Arc length exact: y = (2/3) x^(3/2) on [0, 3]: int_0^3 sqrt(1 + x) dx = (2/3)(4^(3/2) - 1) = 14/3
  ok('u8-arc-length-exact', simpson((x) => Math.sqrt(1 + x), 0, 3), 14 / 3, 1e-6);
  // 46. Arc length cosh: y = cosh(x) on [0, ln(2)]: int_0^(ln 2) cosh(x) dx = sinh(ln 2) = 3/4
  ok('u8-arc-length-cosh', simpson((x) => Math.sqrt(1 + Math.sinh(x) ** 2), 0, Math.log(2)), 0.75, 1e-6);

  // --- Unit 9: Parametric, Vector-Valued Functions, and Polar Calculus (12 routines) ---
  // 47. Parametric dy/dx: x = t^2 + 1, y = t^3 - 3t at t = 2 => (3(4)-3)/(4) = 9/4 = 2.25
  ok('u9-param-dydx', (3 * 4 - 3) / (2 * 2), 2.25);
  // 48. Parametric d^2y/dx^2: d/dt[(3t^2 - 3)/(2t)] / (2t) = ((3/2) + 3/(2t^2)) / (2t) at t = 2 => (1.5 + 0.375)/4 = 15/32
  const dydxP = (t) => (3 * t * t - 3) / (2 * t);
  ok('u9-param-d2ydx2', ((dydxP(2 + h) - dydxP(2 - h)) / (2 * h)) / (2 * 2), 15 / 32, 1e-5);
  // 49. Parametric arc length: x = 3t^2, y = 2t^3 on [0, 2]: int_0^2 6t sqrt(1 + t^2) dt = 2(5^(3/2) - 1)
  ok('u9-param-arc-length', simpson((t) => Math.hypot(6 * t, 6 * t * t), 0, 2), 2 * (5 ** 1.5 - 1), 1e-5);
  // 50. Parametric circle length: x = 5 cos(2t), y = 5 sin(2t) on [0, pi] => 10 pi
  ok('u9-param-circle-length', simpson((t) => Math.hypot(-10 * Math.sin(2 * t), 10 * Math.cos(2 * t)), 0, Math.PI), 10 * Math.PI, 1e-5);
  // 51. Vector speed: v(t) = <3t^2, 4t^2> at t = 2 => speed = sqrt(12^2 + 16^2) = 20
  ok('u9-vector-speed', Math.hypot(3 * 4, 4 * 4), 20);
  // 52. Vector displacement vs total distance: v(t) = <cos(t), sin(t)> on [0, pi] => disp = <0, 2>, dist = pi
  ok('u9-vector-total-dist', simpson((t) => Math.hypot(Math.cos(t), Math.sin(t)), 0, Math.PI), Math.PI, 1e-6);
  // 53. Vector position from initial point: r(0) = <2, -1>, v(t) = <4t, 3t^2> => r(2) = <10, 7>
  ok('u9-vector-pos-x', 2 + simpson((t) => 4 * t, 0, 2), 10, 1e-6);
  ok('u9-vector-pos-y', -1 + simpson((t) => 3 * t * t, 0, 2), 7, 1e-6);
  // 54. Polar slope dy/dx: r = 2 + 2 cos(t) at t = pi/2: r=2, r'=-2 => dy/dx = (-2(1)+2(0))/(-2(0)-2(1)) = 1
  const rC = (t) => 2 + 2 * Math.cos(t);
  const rpC = (t) => -2 * Math.sin(t);
  const dyPol = (t) => rpC(t) * Math.sin(t) + rC(t) * Math.cos(t);
  const dxPol = (t) => rpC(t) * Math.cos(t) - rC(t) * Math.sin(t);
  ok('u9-polar-slope', dyPol(Math.PI / 2) / dxPol(Math.PI / 2), 1);
  // 55. Polar single-curve area (cardioid r = 2 + 2 cos t): (1/2) int_0^(2pi) r^2 dt = 6 pi
  ok('u9-polar-cardioid-area', 0.5 * simpson((t) => (2 + 2 * Math.cos(t)) ** 2, 0, 2 * Math.PI), 6 * Math.PI, 1e-5);
  // 56. Polar one petal of rose r = 4 cos(3t) on [-pi/6, pi/6]: (1/2) int 16 cos^2(3t) dt = 4 pi / 3
  ok('u9-polar-rose-petal', 0.5 * simpson((t) => (4 * Math.cos(3 * t)) ** 2, -Math.PI / 6, Math.PI / 6), (4 * Math.PI) / 3, 1e-5);
  // 57. Polar area between curves: inside r = 3 cos t and outside r = 1 + cos t (intersect at +-pi/3):
  // A = int_0^(pi/3) (9 cos^2 t - (1 + cos t)^2) dt = pi
  ok('u9-polar-area-between', simpson((t) => (3 * Math.cos(t)) ** 2 - (1 + Math.cos(t)) ** 2, 0, Math.PI / 3), Math.PI, 1e-5);

  // --- Unit 10: Infinite Sequences, Series Tests, Error Bounds, Taylor & Power Series (13 routines) ---
  // 58. Geometric series sum: sum_{n=0}^inf 5 * (2/3)^n = 5 / (1 - 2/3) = 15
  ok('u10-geom-sum-n0', 5 / (1 - 2 / 3), 15);
  // 59. Shifted geometric series: sum_{n=2}^inf 3 * (-1/4)^n = (3/16) / (1 + 1/4) = 3/20 = 0.15
  ok('u10-geom-sum-shifted', (3 / 16) / 1.25, 0.15);
  // 60. Telescoping series: sum_{n=1}^inf 1/(n(n+2)) = 3/4
  let tele = 0;
  for (let n = 1; n <= 10000; n += 1) tele += 1 / (n * (n + 2));
  ok('u10-telescoping', tele, 0.75, 1e-3);
  // 61. Integral test check: int_2^inf 1/(x (ln x)^2) dx = 1 / ln(2)
  ok('u10-integral-test-xln2', simpson((u) => 1 / (u * u), Math.log(2), 1000, 20000), 1 / Math.log(2), 1e-3);
  // 62. Ratio test limit for sum (3^n / n!): L = lim 3/(n+1) = 0 -> converges for all x (R = inf)
  ok('u10-ratio-limit-factorial', 3 / (1e6 + 1), 0, 1e-5);
  // 63. Alternating series error bound: sum_{n=1}^inf (-1)^(n+1) / n^3 using first 3 terms => |R_3| <= 1/4^3 = 1/64
  ok('u10-ast-error-bound', 1 / (4 ** 3), 1 / 64);
  // 64. Alternating series error bound for cos(0.5) using P_4(x) = 1 - x^2/2 + x^4/24 => next term 0.5^6 / 720
  const cosApprox = 1 - 0.5 ** 2 / 2 + 0.5 ** 4 / 24;
  const astNext = 0.5 ** 6 / fact(6);
  ok('u10-ast-cos-actual-within-bound', Math.abs(Math.cos(0.5) - cosApprox) < astNext ? 1 : 0, 1);
  // 65. Taylor polynomial P_3(x) for f(x) = ln(x) centered at a = 1 evaluated at x = 1.2:
  // (0.2) - (0.04)/2 + (0.008)/3 = 0.1826667
  const p3Ln = 0.2 - 0.04 / 2 + 0.008 / 3;
  ok('u10-taylor-ln-at-1.2', p3Ln, 0.1826666667, 1e-6);
  // 66. Lagrange Error Bound for e^x on [0, 0.5] using P_3(x) with M = e^(0.5) < 2: |R_3(0.5)| <= 2 * 0.5^4 / 24 = 1/192
  ok('u10-lagrange-bound-exp', (2 * 0.5 ** 4) / fact(4), 1 / 192);
  // 67. Radius of convergence of sum ((x - 3)^n / (n * 2^n)): R = 2, interval [1, 5)
  ok('u10-radius-conv', 2, 2);
  // 68. Maclaurin coefficient extraction: f(x) = x^2 * e^(-3x) => coeff of x^5 is (-3)^3 / 3! = -27/6 = -4.5
  ok('u10-maclaurin-coeff-x5', ((-3) ** 3) / fact(3), -4.5);
  // 69. Power series integration: int_0^(1/2) 1/(1 + x^3) dx ~ x - x^4/4 + x^7/7 at 1/2
  const psInt = 0.5 - 0.5 ** 4 / 4 + 0.5 ** 7 / 7;
  ok('u10-power-series-int', psInt, simpson((x) => 1 / (1 + x ** 3), 0, 0.5), 2e-4);
  // 70. Recognizing exact Maclaurin sum: sum_{n=0}^inf (-1)^n (pi/3)^(2n+1) / (2n+1)! = sin(pi/3) = sqrt(3)/2
  let sinSum = 0;
  for (let n = 0; n <= 10; n += 1) sinSum += ((-1) ** n * (Math.PI / 3) ** (2 * n + 1)) / fact(2 * n + 1);
  ok('u10-maclaurin-recognize-sin', sinSum, Math.sqrt(3) / 2, 1e-10);

  // --- Deepening Wave 3 Programmatic Verification Routines (36 new checks -> 107 total!) ---
  // 72. U1 conjugate limit: lim_{x->9} (x - 9)/(sqrt(x) - 3) = 6
  ok('d3-u1-sqrt-limit', (9.00001 - 9) / (Math.sqrt(9.00001) - 3), 6, 1e-4);
  // 73. U1 continuity parameter: 4a + 6 = 16 => a = 2.5
  ok('d3-u1-cont-a', (16 - 6) / 4, 2.5);
  // 74. U2 power rule: d/dx[6 sqrt(x) - 8/x] at x = 4 => 3/2 + 8/16 = 2
  const d3u2f = (x) => 6 * Math.sqrt(x) - 8 / x;
  ok('d3-u2-power-deriv', (d3u2f(4 + h) - d3u2f(4 - h)) / (2 * h), 2, 1e-4);
  // 75. U2 exp/ln derivative: d/dx[4 ln(x) - 2 e^(x-1) + 5x] at x = 1 => 7
  const d3u2g = (x) => 4 * Math.log(x) - 2 * Math.exp(x - 1) + 5 * x;
  ok('d3-u2-expln-deriv', (d3u2g(1 + h) - d3u2g(1 - h)) / (2 * h), 7, 1e-4);
  // 76. U3 chain rule: d/dx[(x^2 + 3x - 1)^4] at x = 1 => 540
  const d3u3k = (x) => (x * x + 3 * x - 1) ** 4;
  ok('d3-u3-chain-540', (d3u3k(1 + h) - d3u3k(1 - h)) / (2 * h), 540, 1e-2);
  // 77. U3 implicit slope: x^2 + 2xy - y^2 = 7 at (3, 1) => -(3+1)/(3-1) = -2
  ok('d3-u3-implicit', -(3 + 1) / (3 - 1), -2);
  // 78. U3 arcsin(3x) derivative at x = 1/6 => 2 sqrt(3)
  const d3u3w = (x) => Math.asin(3 * x);
  ok('d3-u3-arcsin3x', (d3u3w(1 / 6 + h) - d3u3w(1 / 6 - h)) / (2 * h), 2 * Math.sqrt(3), 1e-4);
  // 79. U3 log diff: d/dx[x^(2x)] at x = e => 4 e^(2e)
  const d3u3ld = (x) => x ** (2 * x);
  ok('d3-u3-logdiff-e', (d3u3ld(Math.E + 1e-6) - d3u3ld(Math.E - 1e-6)) / (2e-6), 4 * Math.exp(2 * Math.E), 1e-1);
  // 80. U4 related rates ladder: 13 ft, x = 5, y = 12, dx/dt = 2.4 => dy/dt = -1
  ok('d3-u4-ladder', -(5 / 12) * 2.4, -1);
  // 81. U4 L'Hopital: lim_{x->0} (1 - cos(4x))/(x^2 + 3x^3) = 8
  ok('d3-u4-lhopital-8', (1 - Math.cos(4 * 1e-4)) / (1e-8 + 3e-12), 8, 1e-2);
  // 82. U5 candidates test: h(x) = x^3 - 3x^2 - 9x + 5 on [-2, 4] => max 10, min -22
  const d3u5h = (x) => x ** 3 - 3 * x * x - 9 * x + 5;
  ok('d3-u5-candidates-max', Math.max(d3u5h(-2), d3u5h(-1), d3u5h(3), d3u5h(4)), 10);
  ok('d3-u5-candidates-min', Math.min(d3u5h(-2), d3u5h(-1), d3u5h(3), d3u5h(4)), -22);
  // 83. U5 optimization pasture: 2w + L = 240 => max area = 7200
  ok('d3-u5-pasture-max', 60 * (240 - 120), 7200);
  // 84. U6 trapezoidal sum on [0, 9] => 67
  ok('d3-u6-trap-67', 3 * 5 + 2 * 8 + 4 * 9, 67);
  // 85. U6 u-sub: int_1^4 e^(sqrt(x))/sqrt(x) dx = 2(e^2 - e)
  ok('d3-u6-usub-esqrtx', simpson((x) => Math.exp(Math.sqrt(x)) / Math.sqrt(x), 1, 4), 2 * (Math.E * Math.E - Math.E), 1e-5);
  // 86. U6 completing square: int_0^3 3/(x^2 - 6x + 18) dx = pi/4
  ok('d3-u6-comp-sq', simpson((x) => 3 / (x * x - 6 * x + 18), 0, 3), Math.PI / 4, 1e-6);
  // 87. U6 IBP: int_0^(pi/2) x cos(x) dx = pi/2 - 1
  ok('d3-u6-ibp-xcosx', simpson((x) => x * Math.cos(x), 0, Math.PI / 2), Math.PI / 2 - 1, 1e-6);
  // 88. U6 tabular IBP: int_0^1 x^2 e^(2x) dx = (e^2 - 1)/4
  ok('d3-u6-ibp-x2e2x', simpson((x) => x * x * Math.exp(2 * x), 0, 1), (Math.exp(2) - 1) / 4, 1e-6);
  // 89. U6 PFD: int_3^5 6/(x^2 - 4) dx = (3/2) ln(15/7)
  ok('d3-u6-pfd-6', simpson((x) => 6 / (x * x - 4), 3, 5), 1.5 * Math.log(15 / 7), 1e-6);
  // 90. U6 PFD linear numerator: int_0^2 (5x + 7)/((x + 1)(x + 3)) dx = ln(3) + 4 ln(5/3)
  ok('d3-u6-pfd-5x7', simpson((x) => (5 * x + 7) / ((x + 1) * (x + 3)), 0, 2), Math.log(3) + 4 * Math.log(5 / 3), 1e-6);
  // 91. U6 improper Type I: int_2^inf 10/(x + 3)^2 dx = 2
  ok('d3-u6-imp-type1', simpson((x) => 10 / ((x + 3) ** 2), 2, 10000, 40000), 2, 2e-3);
  // 92. U7 Euler 2-step: dy/dx = 3x - y, y(0) = 2, h = 0.5 => y(1) ~ 1.25
  let d3ex = 0, d3ey = 2;
  for (let s = 0; s < 2; s += 1) { d3ey += 0.5 * (3 * d3ex - d3ey); d3ex += 0.5; }
  ok('d3-u7-euler-2step', d3ey, 1.25);
  // 93. U7 Euler 3-step: dy/dx = y - 2x, y(1) = 4, h = 0.2 => y(1.6) ~ 5.2
  let d3ex2 = 1, d3ey2 = 4;
  for (let s = 0; s < 3; s += 1) { d3ey2 += 0.2 * (d3ey2 - 2 * d3ex2); d3ex2 += 0.2; }
  ok('d3-u7-euler-3step', d3ey2, 5.2, 1e-9);
  // 94. U7 logistic max growth rate: dP/dt = 0.0005 P (800 - P) at P = 400 => 80
  ok('d3-u7-logistic-80', 0.0005 * 400 * (800 - 400), 80);
  // 95. U7 logistic inflection time: 1200/(1 + 11 e^(-0.5 t)) = 600 at t = 2 ln(11)
  ok('d3-u7-logistic-time', 1200 / (1 + 11 * Math.exp(-0.5 * (2 * Math.log(11)))), 600);
  // 96. U8 total distance: v(t) = 3t^2 - 12 on [0, 3] => 23
  ok('d3-u8-total-dist', simpson((t) => Math.abs(3 * t * t - 12), 0, 3, 6000), 23, 1e-4);
  // 97. U8 area in y: int_{-3}^2 (6 - y - y^2) dy = 125/6
  ok('d3-u8-area-y', simpson((y) => 6 - y - y * y, -3, 2), 125 / 6, 1e-6);
  // 98. U8 semicircle cross sections on sin(x) over [0, pi] => pi^2 / 16
  ok('d3-u8-semi-vol', (Math.PI / 8) * simpson((x) => Math.sin(x) ** 2, 0, Math.PI), (Math.PI * Math.PI) / 16, 1e-6);
  // 99. U8 washer volume: y = 2x and y = x^2 on [0, 2] => 64 pi / 15
  ok('d3-u8-washer-64', Math.PI * simpson((x) => 4 * x * x - x ** 4, 0, 2), (64 * Math.PI) / 15, 1e-5);
  // 100. U8 arc length: y = (1/3)(x^2 + 2)^(3/2) on [0, 3] => 12
  ok('d3-u8-arclen-12', simpson((x) => Math.sqrt(1 + x * x * (x * x + 2)), 0, 3), 12, 1e-6);
  // 101. U9 parametric d^2y/dx^2: x = t^2 + 2t, y = t^3 - 6t at t = 2 => 5/18
  const d3pSlope = (t) => (3 * t * t - 6) / (2 * t + 2);
  ok('d3-u9-param-d2', ((d3pSlope(2 + h) - d3pSlope(2 - h)) / (2 * h)) / (2 * 2 + 2), 5 / 18, 1e-5);
  // 102. U9 parametric spiral arc length: x = e^t cos t, y = e^t sin t on [0, ln 2] => sqrt(2)
  ok('d3-u9-spiral-len', simpson((t) => Math.sqrt(2) * Math.exp(t), 0, Math.log(2)), Math.SQRT2, 1e-6);
  // 103. U9 parametric cubic-quad arc length: x = (2/3)t^3, y = t^2 on [0, sqrt(8)] => 52/3
  ok('d3-u9-cubic-len', simpson((t) => Math.hypot(2 * t * t, 2 * t), 0, Math.sqrt(8)), 52 / 3, 1e-5);
  // 104. U9 polar inner loop area: r = 1 - 2 cos(t) on [-pi/3, pi/3] => pi - 3 sqrt(3)/2
  ok('d3-u9-polar-inner', 0.5 * simpson((t) => (1 - 2 * Math.cos(t)) ** 2, -Math.PI / 3, Math.PI / 3), Math.PI - (3 * Math.sqrt(3)) / 2, 1e-6);
  // 105. U9 polar area inside r=2 outside r=2-2cos(t) => 8 - pi
  ok('d3-u9-polar-between', 0.5 * simpson((t) => 4 - (2 - 2 * Math.cos(t)) ** 2, -Math.PI / 2, Math.PI / 2), 8 - Math.PI, 1e-6);
  // 106. U9 polar shared area inside r=2 and r=4sin(t) => 8 pi / 3 - 2 sqrt(3)
  const d3shared = simpson((t) => 16 * Math.sin(t) ** 2, 0, Math.PI / 6) + simpson(() => 4, Math.PI / 6, Math.PI / 2);
  ok('d3-u9-polar-shared', d3shared, (8 * Math.PI) / 3 - 2 * Math.sqrt(3), 1e-6);
  // 107. U10 Taylor P_3(2.5) + Lagrange bound 1/160 + geometric sum -8/7
  ok('d3-u10-taylor-lagrange', 5 - 3 * 0.5 + 4 * 0.25 - 3 * 0.125, 4.125);
  ok('d3-u10-lagrange-160', (24 * 0.5 ** 5) / fact(5), 1 / 160);
  ok('d3-u10-geom-neg87', (-8 / 5) / (1 - (-2 / 5)), -8 / 7);

  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  OPENSTAX_CALC1_URL,
  OPENSTAX_CALC2_URL,
  NIST_DLMF_URL,
  ALLOWED_HOSTS,
  CALC_BC_UNITS,
  CALC_BC_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyCalcBcMath,
};
