'use strict';

// Blueprint, official public reference URLs, 5 text-accessible ADA DAT domains, 20 skill topics,
// and core programmatic Biology/Chemistry/QR calculation verification routines for DAT Pilot.

const ADA_DAT_OVERVIEW_URL = 'https://www.ada.org/education/testing/exams/dental-admission-test-dat';
const ADA_DAT_PREPARE_URL = 'https://www.ada.org/education/testing/exams/dental-admission-test-dat/dat-prepare';
const OPENSTAX_BIO_URL = 'https://openstax.org/details/books/biology-2e';
const OPENSTAX_CHEM_URL = 'https://openstax.org/details/books/chemistry-2e';
const OPENSTAX_ORGO_URL = 'https://openstax.org/details/books/organic-chemistry';
const OPENSTAX_ALGEBRA_URL = 'https://openstax.org/details/books/college-algebra-2e';
const OPENSTAX_ANAT_URL = 'https://openstax.org/details/books/anatomy-and-physiology-2e';

const ALLOWED_HOSTS = new Set(['www.ada.org', 'openstax.org']);

const DAT_UNITS = [
  {
    id: 'dat-biology',
    unitNumber: 1,
    label: 'Domain 1: Survey of the Natural Sciences — Biology',
    shortLabel: 'Biology (SNS)',
    weight: 0.23,
    officialWeightMin: 20,
    officialWeightMax: 25,
    targetItems: 50,
  },
  {
    id: 'dat-gen-chem',
    unitNumber: 2,
    label: 'Domain 2: Survey of the Natural Sciences — General Chemistry',
    shortLabel: 'General Chemistry (SNS)',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 45,
  },
  {
    id: 'dat-org-chem',
    unitNumber: 3,
    label: 'Domain 3: Survey of the Natural Sciences — Organic Chemistry',
    shortLabel: 'Organic Chemistry (SNS)',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 45,
  },
  {
    id: 'dat-reading',
    unitNumber: 4,
    label: 'Domain 4: Reading Comprehension (Dental & Biomedical Science)',
    shortLabel: 'Reading Comprehension',
    weight: 0.19,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 40,
  },
  {
    id: 'dat-quant',
    unitNumber: 5,
    label: 'Domain 5: Quantitative Reasoning',
    shortLabel: 'Quantitative Reasoning',
    weight: 0.18,
    officialWeightMin: 16,
    officialWeightMax: 20,
    targetItems: 40,
  },
];

const DAT_PRACTICES = [
  { id: 'D1', label: 'Biological Systems, Anatomy & Genetics Mastery' },
  { id: 'D2', label: 'Chemical Stoichiometry, Equilibrium & Mechanism Analysis' },
  { id: 'D3', label: 'Scientific Passage Synthesis & Evidence Verification' },
  { id: 'D4', label: 'Quantitative Problem Solving, Statistics & Comparison' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Cell Biology, Organelles, Mitosis/Meiosis & Cellular Respiration', practices: ['D1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Biological Diversity, Taxonomy, Plant Biology & Microbiology', practices: ['D1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Vertebrate Organ Systems, Dental/Oral Physiology & Embryology', practices: ['D1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Mendelian & Molecular Genetics, Evolution, Ecology & Behavior', practices: ['D1', 'D4'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Stoichiometry, Gas Laws, Solutions & Colligative Properties', practices: ['D2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Atomic Structure, Periodic Trends, VSEPR & Intermolecular Forces', practices: ['D2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Chemical Kinetics, Equilibrium, Ksp & Acid-Base Titrations', practices: ['D2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Thermochemistry, Entropy/Gibbs, Electrochemistry & Nuclear Decay', practices: ['D2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Hybridization, Resonance, Organic Acid-Base & Stereochemistry', practices: ['D2'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Substitution/Elimination (SN1/SN2/E1/E2) & Alkene/Alkyne Additions', practices: ['D2'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Aromaticity, EAS Directing Effects, Alcohols, Ethers & Spectroscopy', practices: ['D2'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Carbonyl Additions, Enolates, Carboxylic Derivatives & Lab Separations', practices: ['D2'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Biomedical Scientific Detail Retrieval & Terminology Precision', practices: ['D3'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Authorial Purpose, Tone & Experimental Paragraph Function', practices: ['D3'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Clinical Study Inference, Controls & Evidence Generalization', practices: ['D3'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Statement-and-Reason Evaluation & Applied Dental-Science Transfer', practices: ['D3'] },
  { id: '5.1', unit: 5, sec: 0, label: 'Arithmetic, Percents, Unit Conversions, Rates & Clinic Word Problems', practices: ['D4'] },
  { id: '5.2', unit: 5, sec: 1, label: 'Algebraic Equations, Inequalities, Exponents & Applied Functions', practices: ['D4'] },
  { id: '5.3', unit: 5, sec: 2, label: 'Probability, Counting, Permutations/Combinations & Descriptive Stats', practices: ['D4'] },
  { id: '5.4', unit: 5, sec: 3, label: 'Coordinate Lines, Right-Triangle Trig & Quantitative Comparison', practices: ['D4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    url: ADA_DAT_OVERVIEW_URL,
    title: 'Dental Admission Test (DAT) Program Overview',
    organization: 'American Dental Association (ADA)',
    credibility: 'The ADA Department of Testing Services owns and administers the DAT, providing the primary public reference for section structure, scoring (200-600 updated / 1-30 historical), and admissions policies.',
  },
  {
    url: ADA_DAT_PREPARE_URL,
    title: 'Prepare for the DAT — Official Test Specifications & Content Outlines',
    organization: 'American Dental Association (ADA)',
    credibility: 'Official ADA public candidate guide outlining Survey of the Natural Sciences (40 Bio, 30 Gen Chem, 30 Orgo), Perceptual Ability, Reading Comprehension, and Quantitative Reasoning.',
  },
  {
    url: OPENSTAX_BIO_URL,
    title: 'Biology 2e (OpenStax Open Textbook)',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed open biology textbook used as an independent factual reference for cell biology, taxonomy, embryology, genetics, and ecology.',
  },
  {
    url: OPENSTAX_CHEM_URL,
    title: 'Chemistry 2e (OpenStax Open Textbook)',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed open chemistry textbook used as an independent reference for stoichiometry, gas laws, equilibria, acid-base titrations, thermochemistry, and electrochemistry.',
  },
  {
    url: OPENSTAX_ORGO_URL,
    title: 'Organic Chemistry: A Tenth Edition (OpenStax Open Textbook)',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed open organic chemistry textbook used as an independent reference for stereochemistry, substitution/elimination, EAS, carbonyl mechanisms, and spectroscopy.',
  },
  {
    url: OPENSTAX_ALGEBRA_URL,
    title: 'College Algebra 2e (OpenStax Open Textbook)',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed open mathematics textbook serving as an independent reference for algebra, functions, probability, coordinate geometry, and quantitative reasoning.',
  },
  {
    url: OPENSTAX_ANAT_URL,
    title: 'Anatomy and Physiology 2e (OpenStax Open Textbook)',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed open anatomy textbook serving as an independent reference for oral cavity physiology, mineralized tissues, endocrine control, and vertebrate organ systems.',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1) return [ADA_DAT_OVERVIEW_URL, ADA_DAT_PREPARE_URL, OPENSTAX_BIO_URL, OPENSTAX_ANAT_URL];
  if (unitNum === 2) return [ADA_DAT_OVERVIEW_URL, ADA_DAT_PREPARE_URL, OPENSTAX_CHEM_URL];
  if (unitNum === 3) return [ADA_DAT_OVERVIEW_URL, ADA_DAT_PREPARE_URL, OPENSTAX_ORGO_URL];
  if (unitNum === 4) return [ADA_DAT_OVERVIEW_URL, ADA_DAT_PREPARE_URL, OPENSTAX_ANAT_URL];
  return [ADA_DAT_OVERVIEW_URL, ADA_DAT_PREPARE_URL, OPENSTAX_ALGEBRA_URL];
}

function assertClose(actual, expected, tol = 1e-6, label = 'check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`DAT calculation verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'check') {
  if (actual !== expected) {
    throw new Error(`DAT verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function verifyDatCoreRoutines() {
  const checks = [
    ['ideal-gas-moles', () => {
      // P=2.0 atm, V=11.2 L, T=273 K, R=0.08206 -> n = 2*11.2 / (0.08206*273) ~ 1.00 mol
      assertClose((2.0 * 11.2) / (0.08206 * 273), 1.0, 1e-2, 'ideal-gas');
    }],
    ['boiling-point-elevation-cacl2', () => {
      // 0.50 m CaCl2 (i=3), Kb=0.512 C/m -> dTb = 3 * 0.512 * 0.50 = 0.768 C -> 100.768 C
      assertClose(100 + 3 * 0.512 * 0.50, 100.768, 1e-6, 'bpe-cacl2');
    }],
    ['ksp-molar-solubility-caf2', () => {
      // CaF2 <-> Ca2+ + 2F-, Ksp = 4s^3 = 3.2e-11 -> s = (8e-12)^(1/3) = 2.0e-4 M
      assertClose(Math.cbrt(3.2e-11 / 4), 2e-4, 1e-9, 'ksp-caf2');
    }],
    ['dilution-m1v1', () => {
      // 6.0 M HCl diluted to 300 mL of 0.50 M HCl -> V1 = 0.50*300/6.0 = 25 mL
      assertClose((0.50 * 300) / 6.0, 25, 1e-9, 'dilution-hcl');
    }],
    ['degree-of-unsaturation', () => {
      // C7H7NO -> IHD = (2*7 + 2 + 1 - 7)/2 = 10/2 = 5 (e.g., benzamide: 1 ring + 3 C=C + 1 C=O)
      assertEqual((2 * 7 + 2 + 1 - 7) / 2, 5, 'ihd-c7h7no');
    }],
    ['faraday-electrolysis-mass', () => {
      // Cu2+ + 2e- -> Cu (MM=63.55 g/mol), I=9.65 A for 1000 s -> Q=9650 C = 0.10 F -> 0.05 mol Cu = 3.1775 g
      assertClose((9.65 * 1000 / 96500) * (63.55 / 2), 3.1775, 1e-4, 'faraday-cu');
    }],
    ['mendelian-dihybrid-prob', () => {
      // AaBb x AaBb -> P(A_bb) = (3/4)*(1/4) = 3/16 = 0.1875
      assertClose((3 / 4) * (1 / 4), 0.1875, 1e-9, 'dihybrid-aabb');
    }],
    ['mitotic-cell-doubling', () => {
      // 150 bacterial cells doubling every 20 min for 2 hours (6 generations) -> 150 * 2^6 = 9,600
      assertEqual(150 * (2 ** 6), 9600, 'bacterial-doubling');
    }],
    ['right-triangle-trig-pythag', () => {
      // 5-12-13 right triangle: sin(theta)=5/13, cos(theta)=12/13, sin^2+cos^2=1
      assertClose((5 / 13) ** 2 + (12 / 13) ** 2, 1, 1e-9, 'trig-5-12-13');
    }],
    ['compound-interest-clinic-loan', () => {
      // $50,000 at 6% compounded annually for 2 years -> 50000 * 1.06^2 = $56,180
      assertClose(50000 * (1.06 ** 2), 56180, 1e-6, 'clinic-loan');
    }],
  ];
  for (const [, fn] of checks) fn();
  return checks.map(([name]) => name);
}

module.exports = {
  ADA_DAT_OVERVIEW_URL,
  ADA_DAT_PREPARE_URL,
  OPENSTAX_BIO_URL,
  OPENSTAX_CHEM_URL,
  OPENSTAX_ORGO_URL,
  OPENSTAX_ALGEBRA_URL,
  OPENSTAX_ANAT_URL,
  ALLOWED_HOSTS,
  DAT_UNITS,
  DAT_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  verifyDatCoreRoutines,
};
