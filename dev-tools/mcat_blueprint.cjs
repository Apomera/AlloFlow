'use strict';

// Blueprint, official public reference URLs, 4 AAMC MCAT sections, 20 skill topics,
// and core programmatic STEM calculation verification routines for MCAT Foundation Pilot.

const MCAT_OVERVIEW_URL = 'https://students-residents.aamc.org/prepare-mcat-exam/whats-mcat-exam';
const MCAT_CP_URL = 'https://students-residents.aamc.org/prepare-mcat-exam/chemical-and-physical-foundations-biological-systems-section-overview';
const MCAT_CARS_URL = 'https://students-residents.aamc.org/prepare-mcat-exam/critical-analysis-and-reasoning-skills-section-overview';
const MCAT_BB_URL = 'https://students-residents.aamc.org/prepare-mcat-exam/biological-and-biochemical-foundations-living-systems-section-overview';
const MCAT_PS_URL = 'https://students-residents.aamc.org/prepare-mcat-exam/psychological-social-and-biological-foundations-behavior-section-overview';
const OPENSTAX_BIO_URL = 'https://openstax.org/details/books/biology-2e';
const OPENSTAX_CHEM_URL = 'https://openstax.org/details/books/chemistry-2e';
const OPENSTAX_PHYS_URL = 'https://openstax.org/details/books/college-physics-2e';
const OPENSTAX_PSYCH_URL = 'https://openstax.org/details/books/psychology-2e';
const OPENSTAX_SOC_URL = 'https://openstax.org/details/books/introduction-sociology-3e';

const ALLOWED_HOSTS = new Set(['students-residents.aamc.org', 'openstax.org']);

const MCAT_UNITS = [
  {
    id: 'mcat-chem-phys',
    unitNumber: 1,
    label: 'Section 1: Chemical and Physical Foundations of Biological Systems',
    shortLabel: 'Chem/Phys (CPBS)',
    weight: 0.25,
    officialWeightMin: 25,
    officialWeightMax: 25,
    targetItems: 85,
  },
  {
    id: 'mcat-cars',
    unitNumber: 2,
    label: 'Section 2: Critical Analysis and Reasoning Skills (CARS)',
    shortLabel: 'CARS',
    weight: 0.25,
    officialWeightMin: 25,
    officialWeightMax: 25,
    targetItems: 85,
  },
  {
    id: 'mcat-bio-biochem',
    unitNumber: 3,
    label: 'Section 3: Biological and Biochemical Foundations of Living Systems',
    shortLabel: 'Bio/Biochem (BBLS)',
    weight: 0.25,
    officialWeightMin: 25,
    officialWeightMax: 25,
    targetItems: 85,
  },
  {
    id: 'mcat-psych-soc',
    unitNumber: 4,
    label: 'Section 4: Psychological, Social, and Biological Foundations of Behavior',
    shortLabel: 'Psych/Soc (PSBB)',
    weight: 0.25,
    officialWeightMin: 25,
    officialWeightMax: 25,
    targetItems: 85,
  },
];

const MCAT_PRACTICES = [
  { id: 'S1', label: 'Knowledge of Scientific Concepts and Principles' },
  { id: 'S2', label: 'Scientific Reasoning and Problem Solving' },
  { id: 'S3', label: 'Reasoning about the Design and Execution of Research' },
  { id: 'S4', label: 'Data-Based, Statistical, and Critical Textual Reasoning' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'General Chemistry, Solutions, Acid-Base & Henderson-Hasselbalch', practices: ['S1', 'S2'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Thermodynamics, Kinetics, Electrochemistry & Nernst/Gibbs', practices: ['S1', 'S2'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Organic Chemistry, Stereochemistry, Spectroscopy & Separations', practices: ['S1', 'S3'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Biomechanics, Fluids (Poiseuille/Bernoulli), Sound & Waves', practices: ['S2', 'S4'] },
  { id: '1.5', unit: 1, sec: 4, label: 'Circuits, Electrostatics, Optics, Nuclear Decay & Light', practices: ['S2', 'S4'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Foundations of Comprehension: Main Idea, Thesis & Tone', practices: ['S4'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Reasoning Within the Text: Argument Function & Rhetorical Structure', practices: ['S4'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Reasoning Within the Text: Claims, Evidence & Unstated Assumptions', practices: ['S4'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Reasoning Beyond the Text: Applying Principles to Novel Scenarios', practices: ['S4'] },
  { id: '2.5', unit: 2, sec: 4, label: 'Reasoning Beyond the Text: Strengthening, Weakening & Counterarguments', practices: ['S4'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Amino Acids, Protein Structure, Isoelectric Point & Enzyme Kinetics', practices: ['S1', 'S2'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Bioenergetics, Glycolysis, Citric Acid Cycle, ETC & Lipid Metabolism', practices: ['S1', 'S2'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Molecular Biology, Replication, Transcription, Translation & Operons', practices: ['S1', 'S3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Cell Biology, Microbiology, Immunology & Membrane Transport', practices: ['S1', 'S3'] },
  { id: '3.5', unit: 3, sec: 4, label: 'Organ Systems Physiology, Endocrinology, Genetics & Hardy-Weinberg', practices: ['S2', 'S4'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Sensation, Perception, Neurobiology, Sleep & Consciousness', practices: ['S1', 'S2'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Learning, Memory, Cognition, Language & Emotion/Stress', practices: ['S1', 'S2'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Identity, Personality, Motivation & Psychological Disorders', practices: ['S1', 'S3'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Social Processes, Attitudes, Conformity & Group Dynamics', practices: ['S2', 'S4'] },
  { id: '4.5', unit: 4, sec: 4, label: 'Social Stratification, Demographics, Health Disparities & Research Design', practices: ['S3', 'S4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    url: MCAT_OVERVIEW_URL,
    title: 'What Is on the MCAT Exam (Official AAMC Overview)',
    organization: 'Association of American Medical Colleges (AAMC)',
    credibility: 'AAMC owns and administers the MCAT exam, serving as the primary public source for section design, timing, and 472-to-528 scoring scale.',
  },
  {
    url: MCAT_CP_URL,
    title: 'MCAT Chemical and Physical Foundations of Biological Systems Overview',
    organization: 'Association of American Medical Colleges (AAMC)',
    credibility: 'Official AAMC public section outline specifying general chemistry, organic chemistry, biochemistry, and physics content proportions.',
  },
  {
    url: MCAT_CARS_URL,
    title: 'MCAT Critical Analysis and Reasoning Skills (CARS) Overview',
    organization: 'Association of American Medical Colleges (AAMC)',
    credibility: 'Official AAMC public section outline defining Foundations of Comprehension, Reasoning Within the Text, and Reasoning Beyond the Text.',
  },
  {
    url: MCAT_BB_URL,
    title: 'MCAT Biological and Biochemical Foundations of Living Systems Overview',
    organization: 'Association of American Medical Colleges (AAMC)',
    credibility: 'Official AAMC public section outline covering biomolecules, metabolism, molecular genetics, cellular systems, and physiology.',
  },
  {
    url: MCAT_PS_URL,
    title: 'MCAT Psychological, Social, and Biological Foundations of Behavior Overview',
    organization: 'Association of American Medical Colleges (AAMC)',
    credibility: 'Official AAMC public section outline spanning behavioral neuroscience, cognition, social psychology, sociology, and health disparities.',
  },
  {
    url: OPENSTAX_BIO_URL,
    title: 'Biology 2e (OpenStax Open Textbook)',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed open textbook used as an independent factual reference for cellular, molecular, genetic, and physiological mechanisms.',
  },
  {
    url: OPENSTAX_CHEM_URL,
    title: 'Chemistry 2e (OpenStax Open Textbook)',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed open textbook serving as an independent reference for acid-base equilibria, thermodynamics, kinetics, and electrochemistry.',
  },
  {
    url: OPENSTAX_PHYS_URL,
    title: 'College Physics 2e (OpenStax Open Textbook)',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed algebra-based physics textbook used as an independent reference for mechanics, fluids, circuits, waves, optics, and decay.',
  },
  {
    url: OPENSTAX_PSYCH_URL,
    title: 'Psychology 2e (OpenStax Open Textbook)',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed open textbook serving as an independent reference for sensation, learning, memory, clinical disorders, and social psychology.',
  },
  {
    url: OPENSTAX_SOC_URL,
    title: 'Introduction to Sociology 3e (OpenStax Open Textbook)',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed open textbook used as an independent reference for sociological paradigms, stratification, demographics, and social institutions.',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1) return [MCAT_OVERVIEW_URL, MCAT_CP_URL, OPENSTAX_CHEM_URL, OPENSTAX_PHYS_URL];
  if (unitNum === 2) return [MCAT_OVERVIEW_URL, MCAT_CARS_URL];
  if (unitNum === 3) return [MCAT_OVERVIEW_URL, MCAT_BB_URL, OPENSTAX_BIO_URL, OPENSTAX_CHEM_URL];
  return [MCAT_OVERVIEW_URL, MCAT_PS_URL, OPENSTAX_PSYCH_URL, OPENSTAX_SOC_URL];
}

function assertClose(actual, expected, tol = 1e-6, label = 'check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`MCAT STEM math verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function verifyMcatCoreRoutines() {
  const checks = [
    ['henderson-hasselbalch-blood', () => {
      // Blood bicarbonate buffer: pKa = 6.1, [HCO3-] = 24 mM, [CO2] = 1.2 mM -> pH = 6.1 + log10(20) = 7.401
      const pH = 6.1 + Math.log10(24 / 1.2);
      assertClose(pH, 7.40103, 1e-3, 'blood-pH');
    }],
    ['michaelis-menten-rate', () => {
      // Vmax = 120 uM/s, Km = 15 uM, [S] = 45 uM -> v = 120 * 45 / 60 = 90 uM/s
      const v = (120 * 45) / (15 + 45);
      assertClose(v, 90, 1e-9, 'mm-rate');
    }],
    ['gibbs-free-energy-temp', () => {
      // dH = +45 kJ/mol, dS = +150 J/(mol*K) = 0.150 kJ/(mol*K) -> spontaneous above T = 300 K
      const T = 45 / 0.150;
      assertClose(T, 300, 1e-9, 'gibbs-T');
    }],
    ['nernst-cell-potential', () => {
      // E0 = 1.10 V, n = 2, Q = 100 -> E = 1.10 - (0.0592/2)*log10(100) = 1.10 - 0.0592 = 1.0408 V
      const E = 1.10 - (0.0592 / 2) * Math.log10(100);
      assertClose(E, 1.0408, 1e-4, 'nernst-E');
    }],
    ['poiseuille-radius-fourth', () => {
      // Halving vessel radius reduces laminar flow Q by factor (0.5)^4 = 1/16 (6.25%)
      assertClose(0.5 ** 4, 0.0625, 1e-9, 'poiseuille-r4');
    }],
    ['thin-lens-image-dist', () => {
      // Converging lens f = 10 cm, object o = 30 cm -> 1/i = 1/10 - 1/30 = 2/30 -> i = 15 cm
      const i = 1 / (1 / 10 - 1 / 30);
      assertClose(i, 15, 1e-9, 'thin-lens');
    }],
    ['hardy-weinberg-carriers', () => {
      // Recessive disease q^2 = 1/2500 -> q = 0.02, p = 0.98, carrier 2pq = 0.0392 (3.92%)
      const q = Math.sqrt(1 / 2500);
      const p = 1 - q;
      assertClose(2 * p * q, 0.0392, 1e-6, 'hw-carriers');
    }],
    ['amino-acid-pI-acidic', () => {
      // Glutamate: pKa1 = 2.19, pKaR = 4.25, pKa2 = 9.67 -> pI = (2.19 + 4.25)/2 = 3.22
      assertClose((2.19 + 4.25) / 2, 3.22, 1e-9, 'glu-pI');
    }],
    ['radioactive-decay-remaining', () => {
      // Half-life 6 h, 24 h elapsed = 4 half-lives, 160 mg -> 160 * (1/2)^4 = 10 mg
      assertClose(160 * (0.5 ** (24 / 6)), 10, 1e-9, 'decay-4hl');
    }],
    ['weber-law-jnd', () => {
      // Weber fraction k = 0.05; at baseline 400 g, JND = 20 g
      assertClose(0.05 * 400, 20, 1e-9, 'weber-jnd');
    }],
    ['goldman-resting-potential', () => {
      // Simplified GHK resting membrane potential (PK=1, PNa=0.04, [K+]i=140, [K+]o=4, [Na+]i=12, [Na+]o=145) -> -71.12 mV
      const vm = 61.5 * Math.log10((1 * 4 + 0.04 * 145) / (1 * 140 + 0.04 * 12));
      assertClose(vm, -71.118, 0.05, 'ghk-vm');
    }],
    ['bernoulli-stenosis-drop', () => {
      // Horizontal Bernoulli: rho=1050, v1=0.4, v2=2.0 -> dP = 2016 Pa
      assertClose(0.5 * 1050 * (4.0 - 0.16), 2016, 1e-9, 'bernoulli-dP');
    }],
    ['amino-acid-pI-basic-lys', () => {
      // Lysine: pKa2=8.95, pKaR=10.53 -> pI = 9.74
      assertClose((8.95 + 10.53) / 2, 9.74, 1e-9, 'lys-pI');
    }],
    ['lineweaver-burk-intercepts', () => {
      // y-int = 0.025 -> Vmax = 40; x-int = -0.20 -> Km = 5.0; slope Km/Vmax = 0.125
      assertClose((1 / 0.20) / (1 / 0.025), 0.125, 1e-9, 'lb-slope');
    }],
    ['epidemiology-or-nnt', () => {
      // OR = (60*70)/(40*30) = 3.50; NNT = 1 / (0.12 - 0.08) = 25
      assertClose((60 * 70) / (40 * 30), 3.50, 1e-9, 'epi-or');
      assertClose(1 / (0.12 - 0.08), 25, 1e-9, 'epi-nnt');
    }],
  ];
  for (const [, fn] of checks) fn();
  return checks.map(([name]) => name);
}

module.exports = {
  MCAT_OVERVIEW_URL,
  MCAT_CP_URL,
  MCAT_CARS_URL,
  MCAT_BB_URL,
  MCAT_PS_URL,
  OPENSTAX_BIO_URL,
  OPENSTAX_CHEM_URL,
  OPENSTAX_PHYS_URL,
  OPENSTAX_PSYCH_URL,
  OPENSTAX_SOC_URL,
  ALLOWED_HOSTS,
  MCAT_UNITS,
  MCAT_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  verifyMcatCoreRoutines,
};
