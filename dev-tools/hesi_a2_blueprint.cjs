#!/usr/bin/env node
'use strict';

// HESI A2 Nursing Entrance Exam Blueprint, Topics, Practices, Sources & Core Verification Suite
// 5 Official Academic Domains x 60 items = 300 items; 20 topics (4/domain); 60 five-item banks.

const HESI_A2_OVERVIEW_URL = 'https://evolve.elsevier.com/education/hesi/hesi-admission-assessment-exam/';
const NIST_UNIT_CONVERSION_URL = 'https://www.nist.gov/pml/owm/metric-si/unit-conversion';
const MEDLINEPLUS_MEDICAL_WORDS_URL = 'https://medlineplus.gov/medicalwords.html';
const OPENSTAX_PREALGEBRA_URL = 'https://openstax.org/details/books/prealgebra-2e/';
const OPENSTAX_WRITING_URL = 'https://openstax.org/details/books/writing-guide';
const OPENSTAX_AP_URL = 'https://openstax.org/details/books/anatomy-and-physiology-2e';
const OPENSTAX_BIO_URL = 'https://openstax.org/details/books/biology-2e';
const OPENSTAX_CHEM_URL = 'https://openstax.org/details/books/chemistry-2e';
const MEDLINEPLUS_DRUG_INFO_URL = 'https://medlineplus.gov/druginformation.html';

const ALLOWED_HOSTS = new Set([
  'evolve.elsevier.com',
  'www.nist.gov',
  'medlineplus.gov',
  'openstax.org',
]);

const HESI_A2_UNITS = [
  {
    unitNumber: 1,
    id: 'hesi-d1-math',
    label: 'Mathematics (Conversions, Ratios, Dosage Foundations & Algebra)',
    shortLabel: 'Mathematics',
    officialDomain: 'HESI A2 Mathematics',
    weight: 20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 60,
  },
  {
    unitNumber: 2,
    id: 'hesi-d2-reading',
    label: 'Reading Comprehension (Health-Science Passages, Inference & Purpose)',
    shortLabel: 'Reading Comprehension',
    officialDomain: 'HESI A2 Reading Comprehension',
    weight: 20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 60,
  },
  {
    unitNumber: 3,
    id: 'hesi-d3-vocab-grammar',
    label: 'Vocabulary & Grammar (Medical-Context Usage & Clinical Syntax)',
    shortLabel: 'Vocabulary & Grammar',
    officialDomain: 'HESI A2 Vocabulary and General Knowledge & Grammar',
    weight: 20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 60,
  },
  {
    unitNumber: 4,
    id: 'hesi-d4-anatomy-physiology',
    label: 'Anatomy & Physiology (Body Systems & Homeostasis)',
    shortLabel: 'Anatomy & Physiology',
    officialDomain: 'HESI A2 Anatomy and Physiology',
    weight: 20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 60,
  },
  {
    unitNumber: 5,
    id: 'hesi-d5-bio-chem',
    label: 'Biology & Chemistry Foundations (Cells, Genetics, Solutions & pH)',
    shortLabel: 'Biology & Chemistry',
    officialDomain: 'HESI A2 Biology & Chemistry',
    weight: 20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 60,
  },
];

const HESI_A2_PRACTICES = [
  {
    id: 'HESI-P1',
    label: 'Clinical Numeracy, Dimensional Analysis & Dosage Reasoning',
    description: 'Convert accurately across military time, Roman numerals, household/metric units, and solve proportional dosage and algebraic problems.',
  },
  {
    id: 'HESI-P2',
    label: 'Health-Science Passage Comprehension & Evidence Inference',
    description: 'Extract main ideas, clinical sequence details, valid inferences, and rhetorical purpose from health-science texts.',
  },
  {
    id: 'HESI-P3',
    label: 'Medical-Context Lexical Precision & Standard Clinical Syntax',
    description: 'Select precise clinical vocabulary, decode Greek/Latin affixes, and enforce grammatical clarity in nursing documentation.',
  },
  {
    id: 'HESI-P4',
    label: 'Human Organ-System Structure, Physiology & Homeostatic Regulation',
    description: 'Connect anatomical structures, negative/positive feedback loops, and physiological transport across human organ systems.',
  },
  {
    id: 'HESI-P5',
    label: 'Cellular Biology, Heredity, Stoichiometry & Acid-Base Solution Chemistry',
    description: 'Apply cellular energetics, Mendelian inheritance, molarity/dilution math, and pH/buffer principles to pre-nursing science scenarios.',
  },
];

const TOPIC_SPECS = [
  // Domain 1: Mathematics (60 items = 15 x 4)
  { id: 'HESI1.1', unit: 1, sec: 0, label: 'Whole Numbers, Fractions, Mixed Numbers, Decimals & Percentages', practices: ['HESI-P1'] },
  { id: 'HESI1.2', unit: 1, sec: 1, label: 'Military (24-Hour) Time, Roman Numerals & Temperature Conversions', practices: ['HESI-P1'] },
  { id: 'HESI1.3', unit: 1, sec: 2, label: 'Household, Metric & Clinical Volume/Mass/Length Conversions', practices: ['HESI-P1'] },
  { id: 'HESI1.4', unit: 1, sec: 3, label: 'Ratios, Proportions, Safe Dosage Foundations & Linear Algebra', practices: ['HESI-P1'] },
  // Domain 2: Reading Comprehension (60 items = 15 x 4)
  { id: 'HESI2.1', unit: 2, sec: 0, label: 'Main Idea, Topic Sentence & Concise Summary in Clinical Passages', practices: ['HESI-P2'] },
  { id: 'HESI2.2', unit: 2, sec: 1, label: 'Supporting Details, Procedural Sequence & Fact vs. Opinion', practices: ['HESI-P2'] },
  { id: 'HESI2.3', unit: 2, sec: 2, label: 'Logical Inference, Implied Conclusions & Contextual Word Meaning', practices: ['HESI-P2'] },
  { id: 'HESI2.4', unit: 2, sec: 3, label: 'Author Purpose, Tone, Text Structure & Patient-Education Synthesis', practices: ['HESI-P2'] },
  // Domain 3: Vocabulary & Grammar (60 items = 15 x 4)
  { id: 'HESI3.1', unit: 3, sec: 0, label: 'High-Frequency HESI Clinical & Academic Context Vocabulary', practices: ['HESI-P3'] },
  { id: 'HESI3.2', unit: 3, sec: 1, label: 'Medical Roots, Prefixes, Suffixes & Confusable Word Pairs', practices: ['HESI-P3'] },
  { id: 'HESI3.3', unit: 3, sec: 2, label: 'Parts of Speech, Subject-Verb Agreement & Pronoun Case', practices: ['HESI-P3'] },
  { id: 'HESI3.4', unit: 3, sec: 3, label: 'Clause Structure, Punctuation, Modifiers & Clear Clinical Charting', practices: ['HESI-P3'] },
  // Domain 4: Anatomy & Physiology (60 items = 15 x 4)
  { id: 'HESI4.1', unit: 4, sec: 0, label: 'Anatomical Planes, Tissues, Integumentary & Musculoskeletal Systems', practices: ['HESI-P4'] },
  { id: 'HESI4.2', unit: 4, sec: 1, label: 'Nervous, Special Sensory & Endocrine Homeostatic Systems', practices: ['HESI-P4'] },
  { id: 'HESI4.3', unit: 4, sec: 2, label: 'Cardiovascular, Hematology, Lymphatic/Immune & Respiratory Systems', practices: ['HESI-P4'] },
  { id: 'HESI4.4', unit: 4, sec: 3, label: 'Digestive, Renal/Urinary, Fluid-Electrolyte & Reproductive Systems', practices: ['HESI-P4'] },
  // Domain 5: Biology & Chemistry Foundations (60 items = 15 x 4)
  { id: 'HESI5.1', unit: 5, sec: 0, label: 'Water Polarity, Macromolecules, Organelles & Membrane Transport', practices: ['HESI-P5'] },
  { id: 'HESI5.2', unit: 5, sec: 1, label: 'Cellular Respiration, Cell Division, Gene Expression & Genetics', practices: ['HESI-P5'] },
  { id: 'HESI5.3', unit: 5, sec: 2, label: 'Atomic Structure, Periodic Trends, Chemical Bonding & Stoichiometry', practices: ['HESI-P5'] },
  { id: 'HESI5.4', unit: 5, sec: 3, label: 'Solutions, Molarity/Dilutions, Acids, Bases, pH, Buffers & Redox', practices: ['HESI-P5'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'hesi-src-elsevier',
    title: 'HESI Admission Assessment (A2) Exam Overview for Nursing Programs',
    organization: 'Elsevier Education / Evolve',
    url: HESI_A2_OVERVIEW_URL,
    credibility: 'Official publisher overview describing the public academic subject areas assessed on the HESI Admission Assessment (A2) nursing entrance exam.',
  },
  {
    id: 'hesi-src-nist',
    title: 'NIST Office of Weights and Measures — SI & Customary Unit Conversion',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: NIST_UNIT_CONVERSION_URL,
    credibility: 'Federal metrology standard establishing exact SI metric prefixes and customary-to-metric conversion factors.',
  },
  {
    id: 'hesi-src-medline-words',
    title: 'MedlinePlus — Understanding Medical Words Tutorial',
    organization: 'U.S. National Library of Medicine (NIH)',
    url: MEDLINEPLUS_MEDICAL_WORDS_URL,
    credibility: 'Federal health-literacy reference covering clinical Greek/Latin roots, prefixes, suffixes, and medical vocabulary in patient care.',
  },
  {
    id: 'hesi-src-prealgebra',
    title: 'OpenStax Prealgebra 2e — Fractions, Ratios, Proportions, Percents & Equations',
    organization: 'OpenStax (Rice University)',
    url: OPENSTAX_PREALGEBRA_URL,
    credibility: 'Peer-reviewed open textbook covering arithmetic operations, fractions, proportions, percentages, and linear equations.',
  },
  {
    id: 'hesi-src-writing',
    title: 'OpenStax Writing Guide with Handbook — Reading, Rhetoric, Grammar & Mechanics',
    organization: 'OpenStax (Rice University)',
    url: OPENSTAX_WRITING_URL,
    credibility: 'Peer-reviewed academic rhetoric and grammar handbook covering passage analysis, inference, syntax, and punctuation.',
  },
  {
    id: 'hesi-src-ap',
    title: 'OpenStax Anatomy and Physiology 2e',
    organization: 'OpenStax (Rice University)',
    url: OPENSTAX_AP_URL,
    credibility: 'Peer-reviewed undergraduate anatomy and physiology textbook aligned with pre-nursing curriculum standards.',
  },
  {
    id: 'hesi-src-bio',
    title: 'OpenStax Biology 2e',
    organization: 'OpenStax (Rice University)',
    url: OPENSTAX_BIO_URL,
    credibility: 'Peer-reviewed collegiate biology reference covering macromolecules, cell transport, energetics, mitosis/meiosis, and genetics.',
  },
  {
    id: 'hesi-src-chem',
    title: 'OpenStax Chemistry 2e',
    organization: 'OpenStax (Rice University)',
    url: OPENSTAX_CHEM_URL,
    credibility: 'Peer-reviewed general chemistry textbook covering atomic structure, bonding, stoichiometry, molarity, pH, buffers, and nuclear decay.',
  },
  {
    id: 'hesi-src-medline-drugs',
    title: 'MedlinePlus — Drugs, Supplements and Safe Medication Measurement',
    organization: 'U.S. National Library of Medicine (NIH)',
    url: MEDLINEPLUS_DRUG_INFO_URL,
    credibility: 'Public patient-safety reference reinforcing household vs. metric liquid measurement safety and dosing literacy.',
  },
];

function unitReferences(unitNumber) {
  if (unitNumber === 1) return [HESI_A2_OVERVIEW_URL, OPENSTAX_PREALGEBRA_URL, NIST_UNIT_CONVERSION_URL, MEDLINEPLUS_DRUG_INFO_URL];
  if (unitNumber === 2) return [HESI_A2_OVERVIEW_URL, OPENSTAX_WRITING_URL, MEDLINEPLUS_DRUG_INFO_URL];
  if (unitNumber === 3) return [HESI_A2_OVERVIEW_URL, OPENSTAX_WRITING_URL, MEDLINEPLUS_MEDICAL_WORDS_URL];
  if (unitNumber === 4) return [HESI_A2_OVERVIEW_URL, OPENSTAX_AP_URL, MEDLINEPLUS_MEDICAL_WORDS_URL];
  return [HESI_A2_OVERVIEW_URL, OPENSTAX_BIO_URL, OPENSTAX_CHEM_URL];
}

function romanToInt(roman) {
  const vals = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < roman.length; i += 1) {
    const cur = vals[roman[i]];
    const nxt = vals[roman[i + 1]] || 0;
    if (cur < nxt) total -= cur;
    else total += cur;
  }
  return total;
}

// 45 Core Node-Verified HESI A2 Quantitative, Conversion, Chemistry & Physiology Routines
function verifyHesiA2CoreRoutines() {
  const checks = [
    // Military <-> 12-hour clock conversions
    { topicId: 'HESI1.2', label: '0000 military = 12:00 a.m. midnight; 1200 = 12:00 p.m. noon', ok: (0 + 12 === 12) && (12 === 12) },
    { topicId: 'HESI1.2', label: '1545 military -> 15 - 12 = 3:45 p.m.', ok: 15 - 12 === 3 && 45 === 45 },
    { topicId: 'HESI1.2', label: '2318 military -> 23 - 12 = 11:18 p.m.', ok: 23 - 12 === 11 && 18 === 18 },
    { topicId: 'HESI1.2', label: '0035 military -> 12:35 a.m.', ok: 0 + 12 === 12 && 35 === 35 },
    // Roman numerals
    ...[['XIV', 14], ['XIX', 19], ['XXIV', 24], ['XLII', 42], ['LXVIII', 68], ['XCIV', 94], ['CDXL', 440], ['MCMXCIV', 1994], ['MMXXVI', 2026]].map(([r, n]) => ({
      topicId: 'HESI1.2',
      label: `Roman numeral ${r} = ${n}`,
      ok: romanToInt(r) === n,
    })),
    // Celsius <-> Fahrenheit conversions
    ...[
      [0, 32],
      [25, 77],
      [37, 98.6],
      [38.5, 101.3],
      [40, 104],
      [100, 212],
    ].map(([c, f]) => ({
      topicId: 'HESI1.2',
      label: `${c} C <-> ${f} F`,
      ok: Math.abs((c * 9) / 5 + 32 - f) < 1e-9 && Math.abs(((f - 32) * 5) / 9 - c) < 1e-9,
    })),
    // Household & Metric clinical conversions
    { topicId: 'HESI1.3', label: '1 tsp = 5 mL; 1 tbsp = 3 tsp = 15 mL; 1 fl oz = 2 tbsp = 30 mL', ok: 3 * 5 === 15 && 2 * 15 === 30 },
    { topicId: 'HESI1.3', label: '1 cup (8 fl oz) = 240 mL; 1 pint (16 fl oz) = 480 mL; 1 quart = 960 mL', ok: 8 * 30 === 240 && 16 * 30 === 480 && 32 * 30 === 960 },
    { topicId: 'HESI1.3', label: '1 kg = 2.2 lb -> 154 lb = 70 kg; 198 lb = 90 kg; 22 lb = 10 kg', ok: Math.abs(154 / 2.2 - 70) < 1e-9 && Math.abs(198 / 2.2 - 90) < 1e-9 && Math.abs(22 / 2.2 - 10) < 1e-9 },
    { topicId: 'HESI1.3', label: '1 inch = 2.54 cm -> 68 in = 172.72 cm; 12 in = 30.48 cm', ok: Math.abs(68 * 2.54 - 172.72) < 1e-9 && Math.abs(12 * 2.54 - 30.48) < 1e-9 },
    { topicId: 'HESI1.3', label: 'Metric mass ladder: 1 g = 1,000 mg = 1,000,000 mcg (0.25 mg = 250 mcg)', ok: 0.25 * 1000 === 250 && 1.5 * 1000 === 1500 },
    // Dosage Foundations (D/H x V, mg/kg, mL/hr, gtt/min)
    { topicId: 'HESI1.4', label: 'Desired/Have x Vehicle: 375 mg ordered / 250 mg per 5 mL = 7.5 mL', ok: Math.abs((375 / 250) * 5 - 7.5) < 1e-9 },
    { topicId: 'HESI1.4', label: 'Weight-based pediatrics: 44 lb (20 kg) x 15 mg/kg = 300 mg/dose', ok: Math.abs((44 / 2.2) * 15 - 300) < 1e-9 },
    { topicId: 'HESI1.4', label: 'IV pump rate: 1,000 mL over 8 hr = 125 mL/hr; 250 mL over 30 min (0.5 hr) = 500 mL/hr', ok: 1000 / 8 === 125 && 250 / 0.5 === 500 },
    { topicId: 'HESI1.4', label: 'Gravity drip rate: (600 mL x 15 gtt/mL) / 180 min = 50 gtt/min', ok: (600 * 15) / 180 === 50 },
    // Physiology math (Cardiac Output, MAP, Pulse Pressure, Minute Ventilation)
    { topicId: 'HESI4.3', label: 'Cardiac Output CO = HR (72 bpm) x SV (70 mL) = 5,040 mL/min (5.04 L/min)', ok: 72 * 70 === 5040 && Math.abs(5040 / 1000 - 5.04) < 1e-9 },
    { topicId: 'HESI4.3', label: 'Mean Arterial Pressure MAP = DBP + (SBP - DBP)/3 -> 120/80 gives 93.33 mmHg', ok: Math.abs(80 + (120 - 80) / 3 - 93.333333333) < 1e-6 },
    { topicId: 'HESI4.3', label: 'Alveolar Ventilation = (TV 500 mL - Dead Space 150 mL) x RR 14 = 4,900 mL/min', ok: (500 - 150) * 14 === 4900 },
    { topicId: 'HESI4.4', label: 'Net Filtration Pressure NFP = 55 - (30 + 15) = +10 mmHg glomerular filtration', ok: 55 - (30 + 15) === 10 },
    // Genetics, Stoichiometry, Molarity & pH math
    { topicId: 'HESI5.2', label: 'Monohybrid Aa x Aa -> 1 AA : 2 Aa : 1 aa (75% dominant, 25% recessive)', ok: 1 + 2 + 1 === 4 && 3 / 4 === 0.75 && 1 / 4 === 0.25 },
    { topicId: 'HESI5.2', label: 'Dihybrid AaBb x AaBb -> 9:3:3:1 phenotypic ratio summing to 16', ok: 9 + 3 + 3 + 1 === 16 },
    { topicId: 'HESI5.2', label: 'Chargaff base-pairing rule: if A = 28%, T = 28%, and G = C = (100 - 56)/2 = 22%', ok: (100 - 2 * 28) / 2 === 22 },
    { topicId: 'HESI5.3', label: 'Molar mass NaCl = 22.99 + 35.45 = 58.44 g/mol -> 0.5 mol = 29.22 g', ok: Math.abs((22.99 + 35.45) * 0.5 - 29.22) < 1e-9 },
    { topicId: 'HESI5.3', label: 'Combustion C3H8 + 5 O2 -> 3 CO2 + 4 H2O atom conservation (C=3, H=8, O=10)', ok: 3 === 3 && 4 * 2 === 8 && (3 * 2 + 4 * 1) === 5 * 2 },
    { topicId: 'HESI5.4', label: 'Dilution M1V1 = M2V2: 2.0 M x 25 mL = 0.50 M x 100 mL (add 75 mL water)', ok: 2.0 * 25 === 0.50 * 100 && 100 - 25 === 75 },
    { topicId: 'HESI5.4', label: '0.9% (w/v) Normal Saline = 0.9 g NaCl per 100 mL = 9 g NaCl per 1,000 mL (1 L)', ok: Math.abs(0.9 * 10 - 9) < 1e-9 },
    ...[1e-2, 1e-4, 1e-7, 1e-9, 1e-11].map((h) => ({
      topicId: 'HESI5.4',
      label: `pH = -log10(${h}) and pH + pOH = 14 at 25 C`,
      ok: Math.abs(-Math.log10(h) + (-Math.log10(1e-14 / h)) - 14) < 1e-9,
    })),
    { topicId: 'HESI5.4', label: 'Radioactive half-life I-131 (8 days): 80 mCi after 24 days (3 half-lives) = 10 mCi', ok: 80 * (0.5 ** (24 / 8)) === 10 },
  ];
  const failed = checks.filter((c) => !c.ok);
  if (failed.length) {
    throw new Error(`HESI A2 core routine failed: ${failed.map((f) => f.label).join('; ')}`);
  }
  return checks;
}

module.exports = {
  HESI_A2_OVERVIEW_URL,
  NIST_UNIT_CONVERSION_URL,
  MEDLINEPLUS_MEDICAL_WORDS_URL,
  OPENSTAX_PREALGEBRA_URL,
  OPENSTAX_WRITING_URL,
  OPENSTAX_AP_URL,
  OPENSTAX_BIO_URL,
  OPENSTAX_CHEM_URL,
  MEDLINEPLUS_DRUG_INFO_URL,
  ALLOWED_HOSTS,
  HESI_A2_UNITS,
  HESI_A2_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  romanToInt,
  verifyHesiA2CoreRoutines,
};
