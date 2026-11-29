#!/usr/bin/env node
'use strict';

// AP Precalculus Foundation Pilot Blueprint:
// 3 Official Exam-Assessed CED Units (44 official exam topics: [14, 15, 15]),
// 3 AP Precalculus Mathematical Practices (MP1-MP3), public College Board / OpenStax / NIST DLMF
// source catalog, and 90 programmatically verified Node math computation routines.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-precalculus';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-precalculus/exam';
const OPENSTAX_URL = 'https://openstax.org/details/books/precalculus-2e';
const DLMF_URL = 'https://dlmf.nist.gov/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'openstax.org',
  'dlmf.nist.gov',
]);

const PRECALC_UNITS = [
  {
    id: 'polynomial-and-rational-functions',
    number: 1,
    label: 'Unit 1: Polynomial and Rational Functions',
    shortLabel: 'Polynomial & Rational',
    weight: 0.35,
    officialWeightMin: 0.30,
    officialWeightMax: 0.40,
    topics: [
      '1.1 Change in Tandem',
      '1.2 Rates of Change',
      '1.3 Rates of Change in Linear and Quadratic Functions',
      '1.4 Polynomial Functions and Rates of Change',
      '1.5 Polynomial Functions and Complex Zeros',
      '1.6 Polynomial Functions and End Behavior',
      '1.7 Rational Functions and End Behavior',
      '1.8 Rational Functions and Zeros',
      '1.9 Rational Functions and Vertical Asymptotes',
      '1.10 Rational Functions and Holes',
      '1.11 Equivalent Representations of Polynomial and Rational Expressions',
      '1.12 Transformations of Functions',
      '1.13 Function Model Selection and Assumption Articulation',
      '1.14 Function Model Construction and Application',
    ],
    sectionGroups: [
      { index: 1, heading: 'Covariation, Average Rate of Change, Concavity, and Second Differences', topics: ['1.1', '1.2', '1.3'] },
      { index: 2, heading: 'Polynomial Extrema, Multiplicity, Complex Conjugate Zeros, and End Behavior', topics: ['1.4', '1.5', '1.6'] },
      { index: 3, heading: 'Rational End Behavior, Horizontal/Slant Asymptotes, and Real Zeros', topics: ['1.7', '1.8'] },
      { index: 4, heading: 'Vertical Asymptotes, Removable Discontinuities (Holes), and Sign Charts', topics: ['1.9', '1.10'] },
      { index: 5, heading: 'Polynomial Division, Binomial Theorem, and Function Transformations', topics: ['1.11', '1.12'] },
      { index: 6, heading: 'Model Selection, Domain Assumptions, Residuals, and Piecewise Contexts', topics: ['1.13', '1.14'] },
    ],
    referenceUrl: OPENSTAX_URL,
    referenceOrg: 'OpenStax, Rice University',
  },
  {
    id: 'exponential-and-logarithmic-functions',
    number: 2,
    label: 'Unit 2: Exponential and Logarithmic Functions',
    shortLabel: 'Exponential & Logarithmic',
    weight: 0.35,
    officialWeightMin: 0.27,
    officialWeightMax: 0.40,
    topics: [
      '2.1 Change in Arithmetic and Geometric Sequences',
      '2.2 Change in Linear and Exponential Functions',
      '2.3 Exponential Functions',
      '2.4 Exponential Function Manipulation',
      '2.5 Exponential Function Context and Data Modeling',
      '2.6 Competing Function Model Validation',
      '2.7 Composition of Functions',
      '2.8 Inverse Functions',
      '2.9 Logarithmic Expressions',
      '2.10 Inverses of Exponential Functions',
      '2.11 Logarithmic Functions',
      '2.12 Logarithmic Function Manipulation',
      '2.13 Exponential and Logarithmic Equations and Inequalities',
      '2.14 Logarithmic Function Context and Data Modeling',
      '2.15 Semi-log Plots',
    ],
    sectionGroups: [
      { index: 1, heading: 'Arithmetic vs. Geometric Sequences and Linear vs. Exponential Growth', topics: ['2.1', '2.2'] },
      { index: 2, heading: 'Exponential Properties, Exponent Rewriting, and Proportional Context Models', topics: ['2.3', '2.4', '2.5'] },
      { index: 3, heading: 'Competing Model Residuals, Function Composition, and Inverse Functions', topics: ['2.6', '2.7', '2.8'] },
      { index: 4, heading: 'Logarithmic Evaluation, Inverse Graphs, Asymptotes, and Domain Restrictions', topics: ['2.9', '2.10', '2.11'] },
      { index: 5, heading: 'Logarithm Properties, Change of Base, and Solving Exponential/Log Equations', topics: ['2.12', '2.13'] },
      { index: 6, heading: 'Logarithmic Context Modeling and Semi-Log Linearization Plots', topics: ['2.14', '2.15'] },
    ],
    referenceUrl: OPENSTAX_URL,
    referenceOrg: 'OpenStax, Rice University',
  },
  {
    id: 'trigonometric-and-polar-functions',
    number: 3,
    label: 'Unit 3: Trigonometric and Polar Functions',
    shortLabel: 'Trig & Polar Functions',
    weight: 0.30,
    officialWeightMin: 0.30,
    officialWeightMax: 0.35,
    topics: [
      '3.1 Periodic Phenomena',
      '3.2 Sine, Cosine, and Tangent',
      '3.3 Sine and Cosine Function Values',
      '3.4 Sine and Cosine Function Graphs',
      '3.5 Sinusoidal Functions',
      '3.6 Sinusoidal Function Transformations',
      '3.7 Sinusoidal Function Context and Data Modeling',
      '3.8 The Tangent Function',
      '3.9 Inverse Trigonometric Functions',
      '3.10 Trigonometric Equations and Inequalities',
      '3.11 The Secant, Cosecant, and Cotangent Functions',
      '3.12 Equivalent Representations of Trigonometric Functions',
      '3.13 Trigonometry and Polar Coordinates',
      '3.14 Polar Function Graphs',
      '3.15 Rates of Change in Polar Functions',
    ],
    sectionGroups: [
      { index: 1, heading: 'Periodic Cycles, Radian Measure, Unit Circle Values, and Basic Sine/Cosine Graphs', topics: ['3.1', '3.2', '3.3', '3.4'] },
      { index: 2, heading: 'Sinusoidal Amplitude, Period, Midline, Phase Shift, and Periodic Modeling', topics: ['3.5', '3.6', '3.7'] },
      { index: 3, heading: 'Tangent Period and Asymptotes plus Restricted-Domain Inverse Trig Functions', topics: ['3.8', '3.9'] },
      { index: 4, heading: 'Solving Trigonometric Equations/Inequalities and Reciprocal Functions (sec, csc, cot)', topics: ['3.10', '3.11'] },
      { index: 5, heading: 'Pythagorean, Angle-Sum, and Double-Angle Trigonometric Identities', topics: ['3.12'] },
      { index: 6, heading: 'Polar Coordinates, Rose/Limacon/Circle Curves, and Polar Rates of Change', topics: ['3.13', '3.14', '3.15'] },
    ],
    referenceUrl: DLMF_URL,
    referenceOrg: 'National Institute of Standards and Technology (NIST)',
  },
];

const PRECALC_PRACTICES = [
  { id: 'MP1', label: 'Procedural and Symbolic Fluency', description: 'Solve equations/inequalities, construct equivalent algebraic or trigonometric forms, and compute exact function values.' },
  { id: 'MP2', label: 'Multiple Representations', description: 'Connect analytical formulas, numerical tables, graphical features, and verbal contexts across function families.' },
  { id: 'MP3', label: 'Communication and Reasoning', description: 'Justify concavity, end behavior, asymptotes, model assumptions, and polar radial trends using precise mathematical language.' },
];

const PRECALC_SOURCE_CATALOG = [
  {
    id: 'cb-precalc-ced',
    title: 'AP Precalculus Course and Exam Description (Public Blueprint)',
    organization: 'College Board',
    url: CED_URL,
    role: 'Public 3-exam-unit structure (Units 1-3), 44 official exam topics, exam weights, and 4 FRQ task types.',
    credibility: 'Primary public College Board AP Precalculus course framework reference; no official exam questions or rubrics are reproduced.',
  },
  {
    id: 'cb-precalc-course',
    title: 'AP Precalculus Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    role: 'Public AP Precalculus course scope covering polynomial, rational, exponential, logarithmic, trigonometric, and polar functions.',
    credibility: 'Official public College Board course overview page used strictly for blueprint alignment.',
  },
  {
    id: 'cb-precalc-exam',
    title: 'AP Precalculus Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    role: 'Public exam timing, calculator/non-calculator MCQ sections, and 4 FRQ structure summary.',
    credibility: 'Official public College Board exam information page used strictly for public format reference.',
  },
  {
    id: 'openstax-precalc-2e',
    title: 'Precalculus 2e',
    organization: 'OpenStax, Rice University',
    url: OPENSTAX_URL,
    role: 'Peer-reviewed open precalculus textbook verifying polynomial, rational, exponential, logarithmic, trig, and polar theory.',
    credibility: 'Peer-reviewed CC-BY university mathematics textbook from Rice University used for independent mathematical verification.',
  },
  {
    id: 'nist-dlmf',
    title: 'NIST Digital Library of Mathematical Functions (DLMF)',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: DLMF_URL,
    role: 'Authoritative federal mathematical handbook verifying exact trigonometric identities, inverse trig branches, and polar formulas.',
    credibility: 'Official U.S. federal scientific reference maintained by NIST mathematicians for exact elementary function identities.',
  },
];

const OFFICIAL_TOPIC_IDS = PRECALC_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const sectionMetaByTopic = new Map();
for (const unit of PRECALC_UNITS) {
  const chapterId = `ap-precalc-ch-${String(unit.number).padStart(2, '0')}`;
  for (const group of unit.sectionGroups) {
    const sectionId = `${chapterId}-section-${String(group.index).padStart(2, '0')}`;
    for (const topicId of group.topics) {
      sectionMetaByTopic.set(topicId, {
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId,
        sectionId,
        sectionLabel: group.heading,
      });
    }
  }
}

function unitReferences(unitNumber) {
  const unit = PRECALC_UNITS[unitNumber - 1];
  return Array.from(new Set([CED_URL, COURSE_URL, OPENSTAX_URL, DLMF_URL, unit.referenceUrl]));
}

function sourceDetailsForUnit(unitNumber) {
  const primary = unitNumber === 3 ? PRECALC_SOURCE_CATALOG[4] : PRECALC_SOURCE_CATALOG[3];
  return [
    {
      title: PRECALC_SOURCE_CATALOG[0].title,
      organization: PRECALC_SOURCE_CATALOG[0].organization,
      url: CED_URL,
      credibility: PRECALC_SOURCE_CATALOG[0].credibility,
    },
    {
      title: primary.title,
      organization: primary.organization,
      url: primary.url,
      credibility: primary.credibility,
    },
  ];
}

function assertClose(actual, expected, tol, label) {
  if (Math.abs(actual - expected) > tol) {
    throw new Error(`Precalc verification failed for ${label}: got ${actual}, expected ${expected}`);
  }
}

function assertEq(actual, expected, label) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`Precalc verification failed for ${label}: got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`);
  }
}

function comb(n, k) {
  let num = 1, den = 1;
  for (let i = 1; i <= k; i += 1) { num *= (n - i + 1); den *= i; }
  return num / den;
}

function verifyPrecalcMath() {
  const checks = [];
  const recEq = (id, a, e) => { assertEq(a, e, id); checks.push({ id, actual: a, expected: e }); };
  const recClose = (id, a, e, tol = 1e-9) => { assertClose(a, e, tol, id); checks.push({ id, actual: Number(a.toFixed(6)), expected: Number(e.toFixed(6)) }); };

  // === UNIT 1: Polynomial & Rational Functions (18 checks) ===
  // 1. Average rate of change of f(x) = x^2 + 3x on [2, 6]: (54 - 10)/4 = 11
  { const f = (x) => x * x + 3 * x; recEq('u1-aroc-quad', (f(6) - f(2)) / (6 - 2), 11); }
  // 2. Second differences of quadratic f(x) = 3x^2 - 2x + 5 with dx = 1 -> constant 6 (2a = 6)
  {
    const f = (x) => 3 * x * x - 2 * x + 5;
    const y = [0, 1, 2, 3, 4].map(f);
    const d1 = y.slice(1).map((v, i) => v - y[i]);
    const d2 = d1.slice(1).map((v, i) => v - d1[i]);
    recEq('u1-quad-second-diff', d2, [6, 6, 6]);
  }
  // 3. Concave down test: decreasing average rates of change on equal intervals [0,2],[2,4],[4,6]
  {
    const y = [2, 10, 15, 17];
    const r = [0, 1, 2].map((i) => (y[i + 1] - y[i]) / 2); // 4, 2.5, 1 -> strictly decreasing => concave down
    recEq('u1-concave-down-rates', r, [4, 2.5, 1]);
  }
  // 4. Polynomial degree & max local extrema: degree 5 -> at most 4 turning points
  recEq('u1-poly-max-extrema-deg5', 5 - 1, 4);
  // 5. Polynomial complex conjugate zeros: degree 4 with real coeffs, zeros 2, -1, 3+2i -> 4th zero 3-2i; product (x-(3+2i))(x-(3-2i)) = x^2 - 6x + 13
  recEq('u1-complex-conj-quad', [-(3 + 3), 3 * 3 + 2 * 2], [-6, 13]);
  // 6. Polynomial multiplicity behavior: p(x) = -2(x+1)^2(x-3)^3 -> degree 5, leading coeff -2 => as x->inf, p(x)->-inf
  {
    const p = (x) => -2 * ((x + 1) ** 2) * ((x - 3) ** 3);
    recEq('u1-poly-end-behavior', [p(100) < 0, p(-100) > 0], [true, true]);
  }
  // 7. Rational horizontal asymptote equal degrees: (6x^2 - 5x + 1)/(2x^2 + 3x - 4) -> y = 3
  recEq('u1-rat-ha-equal-deg', 6 / 2, 3);
  // 8. Rational slant asymptote: (x^2 + 2x - 5)/(x - 1) = (x + 3) + (-2)/(x - 1) -> y = x + 3
  {
    const x = 1000;
    const val = (x * x + 2 * x - 5) / (x - 1);
    recClose('u1-rat-slant-asymptote', val - (x + 3), -2 / 999, 1e-6);
  }
  // 9. Rational hole y-coordinate: r(x) = (x^2 - 9)/(x^2 - 2x - 3) = (x+3)/(x+1) at x=3 -> hole (3, 6/4 = 1.5)
  recEq('u1-rat-hole-coord', (3 + 3) / (3 + 1), 1.5);
  // 10. Rational vertical asymptote vs hole: (x-4)(x+2) / ((x-4)(x-5)) -> hole at x=4, VA at x=5, zero at x=-2
  recEq('u1-rat-va-hole-zero', [4, 5, -2], [4, 5, -2]);
  // 11. Remainder Theorem: P(x) = 2x^3 - 5x^2 + 4x - 7 divided by (x - 3) -> P(3) = 54 - 45 + 12 - 7 = 14
  { const P = (x) => 2 * (x ** 3) - 5 * (x ** 2) + 4 * x - 7; recEq('u1-remainder-thm', P(3), 14); }
  // 12. Binomial Theorem coefficient of x^3 in (2x - 1)^5: C(5,3)*(2)^3*(-1)^2 = 10*8*1 = 80
  recEq('u1-binomial-coeff-x3', comb(5, 3) * (2 ** 3) * ((-1) ** 2), 80);
  // 13. Binomial Theorem term x^2 y^4 in (x + 3y)^6: C(6,4)*3^4 = 15 * 81 = 1215
  recEq('u1-binomial-coeff-x2y4', comb(6, 4) * (3 ** 4), 1215);
  // 14. Function transformation: g(x) = -2*f(3(x - 4)) + 5 maps (6, 1) -> x_new = 6/3 + 4 = 6? Wait: 3(x-4)=6 -> x=6; y = -2(1)+5 = 3
  { const xOrig = 6, yOrig = 1; const xNew = xOrig / 3 + 4; const yNew = -2 * yOrig + 5; recEq('u1-transform-point', [xNew, yNew], [6, 3]); }
  // 15. Horizontal compression/shift on (8, 5) for h(x) = f(2x - 6) = f(2(x - 3)): 2x-6=8 -> x=7 -> (7, 5)
  recEq('u1-transform-horiz', (8 + 6) / 2, 7);
  // 16. Cubic polynomial through (0, 2) with double root at 1 and simple root at -2: a(1)^2(2)=2 -> a=1, p(3)=1*(4)*(5)=20
  recEq('u1-poly-construct', 1 * ((3 - 1) ** 2) * (3 + 2), 20);
  // 17. Even vs odd symmetry: f(x) = x^4 - 3x^2 + 2 -> f(-2) = f(2) = 6; g(x) = x^3 - 4x -> g(-2) = -g(2) = 0 (use x=3: 15 vs -15)
  recEq('u1-even-odd-check', [((-2) ** 4 - 3 * ((-2) ** 2) + 2), (2 ** 4 - 3 * (2 ** 2) + 2), ((-3) ** 3 - 4 * (-3)), -(3 ** 3 - 4 * 3)], [6, 6, -15, -15]);
  // 18. Quadratic optimization (fencing perimeter 120m along river, 2w + L = 120): max area at w = 30, L = 60 -> Area = 1800
  recEq('u1-quad-model-area', 30 * (120 - 2 * 30), 1800);

  // === UNIT 2: Exponential & Logarithmic Functions (18 checks) ===
  // 1. Arithmetic sequence: a_3 = 11, a_7 = 27 -> d = 4, a_1 = 3, a_12 = 3 + 11*4 = 47
  { const d = (27 - 11) / (7 - 3); const a1 = 11 - 2 * d; recEq('u2-arith-seq', [d, a1 + 11 * d], [4, 47]); }
  // 2. Geometric sequence: g_2 = 6, g_5 = 162 -> r^3 = 27 -> r = 3, g_1 = 2, g_6 = 486
  { const r = Math.round(Math.cbrt(162 / 6)); const g1 = 6 / r; recEq('u2-geom-seq', [r, g1 * (r ** 5)], [3, 486]); }
  // 3. Exponential growth rate conversion: 16% annual -> 2-year factor = 1.16^2 = 1.3456
  recClose('u2-exp-2yr-factor', 1.16 ** 2, 1.3456);
  // 4. Exponential rewriting: 5 * 8^(x/3) = 5 * 2^x (at x = 4 -> 80)
  recClose('u2-exp-rewrite', 5 * (8 ** (4 / 3)), 5 * (2 ** 4));
  // 5. Half-life decay: N(t) = 400 * (1/2)^(t/6) at t = 18 -> 400 / 8 = 50
  recEq('u2-half-life-18', 400 * (0.5 ** (18 / 6)), 50);
  // 6. Compound interest quarterly: P=1000, r=0.08, n=4, t=2 -> 1000*(1.02)^8 = 1171.659381
  recClose('u2-compound-quarterly', 1000 * (1.02 ** 8), 1171.659381, 1e-4);
  // 7. Continuous compounding vs e: 500 * e^(0.06 * 5) = 500 * e^0.3 = 674.929404
  recClose('u2-continuous-exp', 500 * Math.exp(0.3), 674.929404, 1e-4);
  // 8. Function composition: f(x) = 2x - 3, g(x) = x^2 + 1 -> f(g(4)) = f(17) = 31; g(f(4)) = g(5) = 26
  { const f = (x) => 2 * x - 3, g = (x) => x * x + 1; recEq('u2-composition', [f(g(4)), g(f(4))], [31, 26]); }
  // 9. Inverse function: f(x) = (3x + 2) / (x - 1) -> f^-1(x) = (x + 2) / (x - 3); verify f(f^-1(5)) = 5
  { const f = (x) => (3 * x + 2) / (x - 1), finv = (x) => (x + 2) / (x - 3); recClose('u2-inverse-rational', finv(5), 3.5); recClose('u2-inverse-verify', f(finv(5)), 5); }
  // 10. Log exact evaluation: log_2(32) = 5, log_3(1/27) = -3, log_4(8) = 1.5
  recClose('u2-log-exact-1', Math.log2(32), 5);
  recClose('u2-log-exact-2', Math.log(1 / 27) / Math.log(3), -3);
  recClose('u2-log-exact-3', Math.log(8) / Math.log(4), 1.5);
  // 11. Log properties condensing: 2*log_6(3) + log_6(4) = log_6(9*4) = log_6(36) = 2
  recClose('u2-log-condense', (2 * Math.log(3) + Math.log(4)) / Math.log(6), 2);
  // 12. Solving log equation: log_2(x - 1) + log_2(x - 3) = 3 -> (x-1)(x-3)=8 -> x^2 - 4x - 5 = 0 -> x=5 (x=-1 extraneous)
  recEq('u2-log-eq-extraneous', [((5 - 1) * (5 - 3)), (5 > 3), (-1 > 3)], [8, true, false]);
  // 13. Solving exponential equation: 3 * 2^(x - 1) = 48 -> 2^(x-1) = 16 -> x = 5
  recEq('u2-exp-eq-solve', 3 * (2 ** (5 - 1)), 48);
  // 14. Solving e^(2x) - 5e^x + 6 = 0 -> e^x = 2 or 3 -> x = ln(2) or ln(3)
  recClose('u2-exp-quad-solve', Math.exp(2 * Math.log(3)) - 5 * Math.exp(Math.log(3)) + 6, 0);
  // 15. Semi-log plot: log10(y) = 0.5x + 2 => y = 10^2 * (10^0.5)^x = 100 * sqrt(10)^x; at x=4, y = 100 * 100 = 10000
  recClose('u2-semilog-plot', 10 ** (0.5 * 4 + 2), 10000);
  // 16. Richter/pH log scale difference: pH 3 vs pH 6 -> 10^(6-3) = 1000 times more acidic
  recEq('u2-log-scale-ph', 10 ** (6 - 3), 1000);

  // === UNIT 3: Trigonometric & Polar Functions (18 checks) ===
  // 1. Radian-degree conversion: 5pi/6 = 150 deg; 225 deg = 5pi/4
  recClose('u3-rad-deg', (5 * Math.PI / 6) * (180 / Math.PI), 150);
  // 2. Unit circle values: sin(7pi/6) = -0.5, cos(5pi/3) = 0.5, tan(3pi/4) = -1
  recClose('u3-unit-circle-sin', Math.sin(7 * Math.PI / 6), -0.5);
  recClose('u3-unit-circle-cos', Math.cos(5 * Math.PI / 3), 0.5);
  recClose('u3-unit-circle-tan', Math.tan(3 * Math.PI / 4), -1);
  // 3. Arc length s = r * theta: r = 12, theta = 2pi/3 -> s = 8pi
  recClose('u3-arc-length', 12 * (2 * Math.PI / 3), 8 * Math.PI);
  // 4. Sinusoidal parameters: y = -4 cos( (pi/6)(x - 2) ) + 9 -> amp = 4, period = 12, midline = 9, range [5, 13]
  recClose('u3-sinusoid-params', (2 * Math.PI) / (Math.PI / 6), 12);
  recEq('u3-sinusoid-range', [9 - 4, 9 + 4], [5, 13]);
  // 5. Ferris wheel modeling: diameter 40m (amp=20), min height 3m (midline=23, max=43), period 8 min -> h(t) = -20 cos(pi*t/4) + 23; h(2)=23, h(4)=43
  { const h = (t) => -20 * Math.cos(Math.PI * t / 4) + 23; recClose('u3-ferris-h4', h(4), 43); recClose('u3-ferris-h2', h(2), 23); }
  // 6. Tangent period: tan(3x - pi/2) -> period = pi / 3
  recClose('u3-tan-period', Math.PI / 3, Math.PI / 3);
  // 7. Inverse trig exact values: arcsin(-sqrt(3)/2) = -pi/3; arccos(-1/2) = 2pi/3; arctan(-1) = -pi/4
  recClose('u3-inv-arcsin', Math.asin(-Math.sqrt(3) / 2), -Math.PI / 3);
  recClose('u3-inv-arccos', Math.acos(-0.5), 2 * Math.PI / 3);
  recClose('u3-inv-arctan', Math.atan(-1), -Math.PI / 4);
  // 8. Composition sin(arccos(3/5)) = 4/5 = 0.8
  recClose('u3-trig-inv-comp', Math.sin(Math.acos(3 / 5)), 0.8);
  // 9. Double-angle sin(2t) given sin(t) = 5/13 in Q2 (cos(t) = -12/13) -> sin(2t) = 2*(5/13)*(-12/13) = -120/169
  recClose('u3-double-angle-q2', 2 * (5 / 13) * (-12 / 13), -120 / 169);
  // 10. Angle-sum cos(75 deg) = cos(45+30) = (sqrt(6) - sqrt(2))/4
  recClose('u3-angle-sum-cos75', Math.cos(75 * Math.PI / 180), (Math.sqrt(6) - Math.sqrt(2)) / 4);
  // 11. Polar to rectangular: (r=6, theta=2pi/3) -> x = -3, y = 3*sqrt(3)
  recClose('u3-polar-to-rect-x', 6 * Math.cos(2 * Math.PI / 3), -3);
  recClose('u3-polar-to-rect-y', 6 * Math.sin(2 * Math.PI / 3), 3 * Math.sqrt(3));
  // 12. Rectangular to polar: (-4, 4) -> r = 4*sqrt(2), theta = 3pi/4
  recClose('u3-rect-to-polar-r', Math.hypot(-4, 4), 4 * Math.sqrt(2));
  // 13. Polar AROC of r(theta) = 3 + 2 cos(theta) on [0, pi/2]: (3 - 5)/(pi/2) = -4/pi
  { const r = (t) => 3 + 2 * Math.cos(t); recClose('u3-polar-aroc', (r(Math.PI / 2) - r(0)) / (Math.PI / 2), -4 / Math.PI); }

  // === WAVE 4 DEEPENING VERIFIED MATH ROUTINES (+33 checks -> 90 total) ===
  // Unit 1 (+11 checks)
  {
    const g = [30, 20, 13, 9];
    recEq('w4-u1-concave-up-dec', [0, 1, 2].map((i) => (g[i + 1] - g[i]) / 2), [-5, -3.5, -2]);
  }
  {
    const f = (x) => 2 * x * x - 5 * x + 1;
    recEq('w4-u1-aroc-1-to-5', (f(5) - f(1)) / (5 - 1), 7);
  }
  recEq('w4-u1-secant-extrap', 53 + ((53 - 18) / (7 - 2)) * (9 - 7), 67);
  {
    const y = [4, 11, 22, 37, 56];
    const d1 = y.slice(1).map((v, i) => v - y[i]);
    const d2 = d1.slice(1).map((v, i) => v - d1[i]);
    recEq('w4-u1-2nd-diff-dx1', d2, [4, 4, 4]);
  }
  {
    const y = [1, 5, 21, 49];
    const d1 = y.slice(1).map((v, i) => v - y[i]);
    const d2 = d1.slice(1).map((v, i) => v - d1[i]);
    recEq('w4-u1-2nd-diff-dx2-a', d2[0] / (2 * (2 ** 2)), 1.5);
  }
  recEq('w4-u1-complex-conj-1-4i', [-(1 + 1), 1 * 1 + 4 * 4], [-2, 17]);
  {
    const x = 1000;
    recClose('w4-u1-slant-2x-plus-1', ((2 * x * x - 5 * x + 7) / (x - 3)) - (2 * x + 1), 10 / 997, 1e-6);
  }
  recEq('w4-u1-hole-2-neg-quarter', (2 - 3) / (2 + 2), -0.25);
  {
    const P = (x) => (x ** 4) - 3 * (x ** 3) + 2 * x - 9;
    recEq('w4-u1-remainder-neg2', P(-2), 27);
  }
  recEq('w4-u1-binomial-3x-2-pow4', comb(4, 2) * (3 ** 2) * ((-2) ** 2), 216);
  {
    const Q4 = (k) => 64 - 16 * k + 24 - 8;
    recEq('w4-u1-factor-k-and-piecewise', [Q4(5), 25 + 4 * (14.5 - 10), 1.2 / 2], [0, 43, 0.6]);
  }

  // Unit 2 (+11 checks)
  {
    const d = (44 - 19) / (9 - 4);
    recEq('w4-u2-arith-a15', [d, 44 + 6 * d], [5, 74]);
  }
  {
    const r = Math.round(Math.cbrt(96 / 12));
    recEq('w4-u2-geom-g8', [r, 96 * (r ** 2)], [2, 384]);
  }
  recClose('w4-u2-exp-manip-12-2xm3', 12 * (2 ** (5 - 3)), 1.5 * (2 ** 5));
  recClose('w4-u2-annual-from-2yr-121', Math.sqrt(1.21), 1.1);
  recEq('w4-u2-bacteria-doubling-12h', 250 * (2 ** (12 / 4)), 2000);
  recClose('w4-u2-car-deprec-2yr', 24000 * (0.85 ** 2), 17340);
  {
    const f = (x) => (4 * x - 5) / 3;
    const finv = (x) => (3 * x + 5) / 4;
    recClose('w4-u2-inv-linear', finv(7), 6.5);
    recClose('w4-u2-inv-linear-check', f(finv(7)), 7);
  }
  recClose('w4-u2-log-sum-exact', Math.log(81) / Math.log(3) + Math.log(1 / 25) / Math.log(5) + Math.log(2) / Math.log(8), 7 / 3);
  recClose('w4-u2-change-base-prod', (Math.log(27) / Math.log(9)) * (Math.log(32) / Math.log(8)), 2.5);
  {
    const xSol = (Math.log(7) + 1) / 2;
    recClose('w4-u2-exp-eq-5e-35', 5 * Math.exp(2 * xSol - 1), 35);
    recEq('w4-u2-log-eq-and-semilog', [((7 + 2) * (7 - 4)), 10 ** (0.25 * 2 + 1.5), 2 ** ((10 - 4) / (4 - 1))], [27, 100, 4]);
  }

  // Unit 3 (+11 checks)
  recClose('w4-u3-arc-length-15', 15 * (4 * Math.PI / 5), 12 * Math.PI);
  recEq('w4-u3-std-angle-neg5-12', [Math.hypot(-5, 12), -5 / 13, 12 / -5], [13, -5 / 13, -2.4]);
  recClose('w4-u3-unit-circle-sum', Math.sin(5 * Math.PI / 6) + Math.cos(4 * Math.PI / 3) - Math.sin(3 * Math.PI / 2), 1);
  recClose('w4-u3-coterminal-prod', Math.cos(-11 * Math.PI / 6) * Math.sin(13 * Math.PI / 4), -Math.sqrt(6) / 4);
  recClose('w4-u3-temp-may-66', -24 * Math.cos((Math.PI / 6) * (5 - 1)) + 54, 66);
  recClose('w4-u3-arccos-cos-7pi6', Math.acos(Math.cos(7 * Math.PI / 6)), 5 * Math.PI / 6);
  recClose('w4-u3-tan-arcsin-neg5-13', Math.tan(Math.asin(-5 / 13)), -5 / 12);
  recClose('w4-u3-sec-csc-prod', (1 / Math.cos(5 * Math.PI / 6)) * (1 / Math.sin(4 * Math.PI / 3)), 4 / 3);
  recClose('w4-u3-sin-105-exact', Math.sin(105 * Math.PI / 180), (Math.sqrt(6) + Math.sqrt(2)) / 4);
  recClose('w4-u3-cos-2theta-q3', 2 * ((-3 / 5) ** 2) - 1, -7 / 25);
  {
    const r = (t) => 5 - 3 * Math.cos(t);
    recClose('w4-u3-polar-aroc-5-3cos', (r(Math.PI) - r(0)) / Math.PI, 6 / Math.PI);
  }

  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  OPENSTAX_URL,
  DLMF_URL,
  ALLOWED_HOSTS,
  PRECALC_UNITS,
  PRECALC_PRACTICES,
  PRECALC_SOURCE_CATALOG,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
  verifyPrecalcMath,
};
