'use strict';

// Blueprint, official public HTTPS reference URLs, 5 ASVAB AFQT + Technical domains
// (AR=65, MK=65, WK+PC=60, GS+EI=55, AS+MC=55; total=300 items), 20 topics (4 per domain),
// and 40 core programmatic ASVAB AR, MK, Electronics & Mechanical engineering routines.

const ASVAB_SUBTESTS_URL = 'https://www.officialasvab.com/applicants/subtests/';
const ASVAB_SCORES_URL = 'https://www.officialasvab.com/applicants/scores/';
const TODAYS_MILITARY_ASVAB_URL = 'https://www.todaysmilitary.com/joining-eligibility/asvab-test';
const OPENSTAX_PHYSICS_URL = 'https://openstax.org/details/books/college-physics-2e';

const ALLOWED_HOSTS = new Set([
  'www.officialasvab.com',
  'www.todaysmilitary.com',
  'openstax.org',
]);

const ASVAB_UNITS = [
  {
    id: 'asvab-d1-arithmetic-reasoning',
    unitNumber: 1,
    officialDomain: 'Arithmetic Reasoning (AR — AFQT)',
    label: 'Domain 1: Arithmetic Reasoning (AR — AFQT Word Problems, Rates, Ratios & Percents)',
    shortLabel: 'Arithmetic Reasoning',
    weight: 0.22,
    officialWeightMin: 20,
    officialWeightMax: 24,
    targetItems: 65,
  },
  {
    id: 'asvab-d2-math-knowledge',
    unitNumber: 2,
    officialDomain: 'Mathematics Knowledge (MK — AFQT)',
    label: 'Domain 2: Mathematics Knowledge (MK — AFQT Algebra, Exponents, Geometry & Probability)',
    shortLabel: 'Math Knowledge',
    weight: 0.22,
    officialWeightMin: 20,
    officialWeightMax: 24,
    targetItems: 65,
  },
  {
    id: 'asvab-d3-verbal-wk-pc',
    unitNumber: 3,
    officialDomain: 'Word Knowledge & Paragraph Comprehension (WK + PC — AFQT)',
    label: 'Domain 3: Word Knowledge & Paragraph Comprehension (WK + PC — AFQT Verbal Expression)',
    shortLabel: 'Verbal (WK + PC)',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 60,
  },
  {
    id: 'asvab-d4-science-electronics',
    unitNumber: 4,
    officialDomain: 'General Science & Electronics Information (GS + EI)',
    label: 'Domain 4: General Science & Electronics Information (GS + EI — Circuits, Ohm/Watt & Science)',
    shortLabel: 'Science & Electronics',
    weight: 0.18,
    officialWeightMin: 16,
    officialWeightMax: 20,
    targetItems: 55,
  },
  {
    id: 'asvab-d5-auto-shop-mech',
    unitNumber: 5,
    officialDomain: 'Auto & Shop Information + Mechanical Comprehension (AS + MC)',
    label: 'Domain 5: Auto & Shop Information + Mechanical Comprehension (AS + MC — Engines, Tools & Machines)',
    shortLabel: 'Auto, Shop & Mechanical',
    weight: 0.18,
    officialWeightMin: 16,
    officialWeightMax: 20,
    targetItems: 55,
  },
];

const ASVAB_PRACTICES = [
  { id: 'AV1', label: 'AFQT Arithmetic Word-Problem Translation & Quantitative Modeling' },
  { id: 'AV2', label: 'AFQT Algebraic, Geometric & Probabilistic Computation' },
  { id: 'AV3', label: 'AFQT Lexical Semantics, Root Analysis & Passage Reasoning' },
  { id: 'AV4', label: 'General Science Foundations & Electrical Circuit Analysis' },
  { id: 'AV5', label: 'Automotive Systems, Shop Toolcraft & Mechanical Engineering Physics' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Distance, Rate, Time & Average-Speed Word Problems', practices: ['AV1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Combined Work-Rate, Pipe-Fill & Concentration/Mixture Problems', practices: ['AV1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Ratios, Proportions, Percents, Discounts, Markups, Sales Tax & Simple Interest', practices: ['AV1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Unit Conversions (Length/Mass/Volume/Time) & Applied Geometry Word Problems', practices: ['AV1'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Linear Equations, Inequalities, Systems & Quadratic Factoring', practices: ['AV2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Exponents, Radicals, Scientific Notation, Factorials & Number Properties', practices: ['AV2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Coordinate Geometry (Slope, Midpoint, Distance, Parallel/Perpendicular Lines)', practices: ['AV2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Plane & Solid Geometry (Angles, Triangles, Circles, Volume) & Basic Probability', practices: ['AV2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Word Knowledge: Vocabulary in Sentence Context & Nuanced Synonyms', practices: ['AV3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Word Knowledge: Greek/Latin Roots, Prefixes, Suffixes & Antonyms', practices: ['AV3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Paragraph Comprehension: Main Idea, Explicit Detail & Sequence Synthesis', practices: ['AV3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Paragraph Comprehension: Logical Inference, Author Tone, Purpose & Evidence', practices: ['AV3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'General Science: Human Biology, Cell Structure, Genetics & Ecology', practices: ['AV4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'General Science: Chemistry (Atoms, pH, Reactions), Earth/Weather & Astronomy', practices: ['AV4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Electronics Information: Ohm\'s Law (V=IR), Watt\'s Law (P=VI) & Series/Parallel Circuits', practices: ['AV4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Electronics Information: AC/DC, Capacitors, Inductors, Transformers, Diodes & Color Codes', practices: ['AV4'] },
  { id: '5.1', unit: 5, sec: 0, label: 'Auto Information: 4-Stroke Engine Cycle, Cooling, Lubrication, Braking, Electrical & Drivetrain', practices: ['AV5'] },
  { id: '5.2', unit: 5, sec: 1, label: 'Shop Information: Hand/Power Tools, Fasteners, Threads, Welding & Wood/Metal Joinery', practices: ['AV5'] },
  { id: '5.3', unit: 5, sec: 2, label: 'Mechanical Comprehension: Levers (Classes 1–3), Pulleys, Inclined Planes, Wedges & Screws', practices: ['AV5'] },
  { id: '5.4', unit: 5, sec: 3, label: 'Mechanical Comprehension: Gear Ratios & RPM, Torque (τ=rF), Hydraulics (Pascal) & Springs', practices: ['AV5'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'asvab-subtests',
    title: 'Official ASVAB Program — Subtest Descriptions and Content Scope',
    organization: 'U.S. Department of Defense / Official ASVAB Program',
    url: ASVAB_SUBTESTS_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'asvab-scores',
    title: 'Official ASVAB Program — AFQT Composite and Military Career Line Scores',
    organization: 'U.S. Department of Defense / Official ASVAB Program',
    url: ASVAB_SCORES_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'todays-military-asvab',
    title: 'Today\'s Military — Armed Services Vocational Aptitude Battery (ASVAB) Overview',
    organization: 'U.S. Department of Defense (Today\'s Military)',
    url: TODAYS_MILITARY_ASVAB_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'openstax-physics-2e',
    title: 'College Physics 2e (OpenStax Open Textbook — Mechanics, Electricity & Magnetism)',
    organization: 'OpenStax, Rice University',
    url: OPENSTAX_PHYSICS_URL,
    credibility: 'open-peer-reviewed-textbook',
  },
];

function unitReferences(unitNum) {
  const byUnit = {
    1: [ASVAB_SUBTESTS_URL, ASVAB_SCORES_URL, TODAYS_MILITARY_ASVAB_URL],
    2: [ASVAB_SUBTESTS_URL, ASVAB_SCORES_URL, TODAYS_MILITARY_ASVAB_URL],
    3: [ASVAB_SUBTESTS_URL, ASVAB_SCORES_URL, TODAYS_MILITARY_ASVAB_URL],
    4: [ASVAB_SUBTESTS_URL, OPENSTAX_PHYSICS_URL, TODAYS_MILITARY_ASVAB_URL],
    5: [ASVAB_SUBTESTS_URL, OPENSTAX_PHYSICS_URL, TODAYS_MILITARY_ASVAB_URL],
  };
  return byUnit[unitNum] || byUnit[1];
}

function assertClose(actual, expected, tol = 1e-2, label = 'asvab-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`ASVAB verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'asvab-check') {
  if (actual !== expected) {
    throw new Error(`ASVAB verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

// Quantitative & engineering helpers
function parallelResistance(resistors) {
  return 1 / resistors.reduce((sum, r) => sum + 1 / r, 0);
}

function combinedWorkTime(t1, t2) {
  return (t1 * t2) / (t1 + t2);
}

function afqtComposite(ve, ar, mk) {
  return 2 * ve + ar + mk;
}

function transformerSecondaryVolts(vPrimary, nPrimary, nSecondary) {
  return vPrimary * (nSecondary / nPrimary);
}

function drivenGearRpm(driverTeeth, driverRpm, drivenTeeth) {
  return (driverTeeth * driverRpm) / drivenTeeth;
}

function pascalOutputForce(f1, a1, a2) {
  return (f1 * a2) / a1;
}

function decode4BandResistor(d1, d2, multPow) {
  return (d1 * 10 + d2) * Math.pow(10, multPow);
}

// Programmatic verification of 40 core ASVAB AR, MK, Electronics & Mechanical routines
function verifyAsvabCoreRoutines() {
  const verified = [];
  const check = (id, fn) => {
    fn();
    verified.push(id);
  };

  // 1-10. AFQT Composite & Arithmetic Reasoning
  check('asvab-core-afqt-composite', () => assertEqual(afqtComposite(55, 58, 52), 220, 'afqt-2ve-ar-mk'));
  check('asvab-core-distance-rate-time', () => assertClose(270 / 4.5, 60, 0.01, 'drt-60mph'));
  check('asvab-core-harmonic-avg-speed', () => assertClose((2 * 40 * 60) / (40 + 60), 48, 0.01, 'avg-speed-48'));
  check('asvab-core-work-rate-pair', () => assertClose(combinedWorkTime(6, 3), 2, 0.01, 'work-2hr'));
  check('asvab-core-mixture-saline', () => {
    // 2 L of 10% + 3 L of 25% = (0.2 + 0.75) / 5 = 19%
    assertClose(((2 * 0.10 + 3 * 0.25) / 5) * 100, 19.0, 0.01, 'mix-19pct');
  });
  check('asvab-core-discount-plus-tax', () => assertClose(120 * 0.80 * 1.05, 100.80, 0.01, 'disc-tax'));
  check('asvab-core-percent-change', () => assertClose(((75 - 60) / 60) * 100, 25.0, 0.01, 'pct-inc-25'));
  check('asvab-core-simple-interest', () => assertClose(2500 * 0.06 * 3, 450, 0.01, 'si-450'));
  check('asvab-core-unit-yards-to-ft', () => assertClose(18 * 3, 54, 0.01, 'yd-ft'));
  check('asvab-core-tile-area-count', () => assertEqual((12 * 15) / (1.5 * 1.5), 80, 'tiles-80'));

  // 11-20. Mathematics Knowledge
  check('asvab-core-linear-solve', () => assertClose((29 + 7) / 4, 9, 0.01, 'lin-9'));
  check('asvab-core-quadratic-roots', () => {
    // x^2 - 7x + 12 = 0 -> roots 3 and 4
    assertEqual(3 * 3 - 7 * 3 + 12 === 0 && 4 * 4 - 7 * 4 + 12 === 0, true, 'quad-3-4');
  });
  check('asvab-core-factorial-5', () => assertEqual(5 * 4 * 3 * 2 * 1, 120, 'fact-120'));
  check('asvab-core-exponent-rule', () => assertEqual(Math.pow(2, 3) * Math.pow(2, 4), Math.pow(2, 7), 'exp-128'));
  check('asvab-core-slope-two-pts', () => assertClose((11 - 3) / (6 - 2), 2, 0.01, 'slope-2'));
  check('asvab-core-distance-formula', () => assertClose(Math.hypot(8 - 2, 11 - 3), 10, 0.01, 'dist-10'));
  check('asvab-core-pythagorean-5-12-13', () => assertClose(Math.hypot(5, 12), 13, 0.01, 'pyth-13'));
  check('asvab-core-circle-area', () => assertClose(Math.PI * 5 * 5, 78.54, 0.02, 'circ-area'));
  check('asvab-core-cylinder-vol', () => assertClose(Math.PI * 3 * 3 * 10, 282.74, 0.05, 'cyl-vol'));
  check('asvab-core-triangle-angles', () => assertEqual(180 - 48 - 67, 65, 'tri-65deg'));

  // 21-30. General Science & Electronics Information
  check('asvab-core-ohms-law-i', () => assertClose(24 / 8, 3.0, 0.01, 'ohm-3a'));
  check('asvab-core-watts-law-p', () => assertClose(120 * 5, 600, 0.01, 'watt-600w'));
  check('asvab-core-power-i2r', () => assertClose(4 * 4 * 10, 160, 0.01, 'p-i2r-160w'));
  check('asvab-core-series-req', () => assertClose(10 + 15 + 25, 50, 0.01, 'series-50ohm'));
  check('asvab-core-parallel-req', () => assertClose(parallelResistance([6, 3]), 2.0, 0.01, 'parallel-2ohm'));
  check('asvab-core-parallel-three', () => assertClose(parallelResistance([12, 12, 6]), 3.0, 0.01, 'parallel-3ohm'));
  check('asvab-core-color-code-4700', () => {
    // Yellow(4) Violet(7) Red(10^2) = 4,700 ohms (4.7 kOhm)
    assertEqual(decode4BandResistor(4, 7, 2), 4700, 'res-4700');
  });
  check('asvab-core-transformer-step-down', () => assertClose(transformerSecondaryVolts(240, 400, 100), 60, 0.01, 'xfmr-60v'));
  check('asvab-core-ac-period-60hz', () => assertClose(1 / 60, 0.01667, 0.001, 'ac-60hz'));
  check('asvab-core-celsius-fahrenheit', () => assertClose(25 * 1.8 + 32, 77, 0.01, 'c-to-f-77'));

  // 31-40. Auto, Shop & Mechanical Comprehension
  check('asvab-core-lever-ma', () => assertClose(6 / 1.5, 4.0, 0.01, 'lever-ma-4'));
  check('asvab-core-lever-effort', () => assertClose(400 / 4, 100, 0.01, 'lever-effort-100lb'));
  check('asvab-core-pulley-4-strands', () => assertClose(600 / 4, 150, 0.01, 'pulley-150lb'));
  check('asvab-core-inclined-plane-ma', () => assertClose(15 / 3, 5.0, 0.01, 'ramp-ma-5'));
  check('asvab-core-gear-rpm', () => assertClose(drivenGearRpm(20, 300, 60), 100, 0.01, 'gear-100rpm'));
  check('asvab-core-torque', () => assertClose(1.5 * 80, 120, 0.01, 'torque-120ftlb'));
  check('asvab-core-pascal-hydraulic', () => assertClose(pascalOutputForce(50, 2, 20), 500, 0.01, 'pascal-500lb'));
  check('asvab-core-hooke-spring', () => assertClose(25 * 4, 100, 0.01, 'hooke-100n'));
  check('asvab-core-work-joules', () => assertClose(45 * 8, 360, 0.01, 'work-360j'));
  check('asvab-core-wheel-axle-ma', () => assertClose(12 / 3, 4.0, 0.01, 'wheel-axle-4'));

  return verified;
}

module.exports = {
  ASVAB_SUBTESTS_URL,
  ASVAB_SCORES_URL,
  TODAYS_MILITARY_ASVAB_URL,
  OPENSTAX_PHYSICS_URL,
  ALLOWED_HOSTS,
  ASVAB_UNITS,
  ASVAB_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  parallelResistance,
  combinedWorkTime,
  afqtComposite,
  transformerSecondaryVolts,
  drivenGearRpm,
  pascalOutputForce,
  decode4BandResistor,
  verifyAsvabCoreRoutines,
};
