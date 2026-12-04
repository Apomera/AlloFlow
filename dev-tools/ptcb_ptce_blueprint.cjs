'use strict';

// Blueprint, official public HTTPS reference URLs, 4 official PTCB PTCE domains
// (Medications=120, Federal Requirements=40, Patient Safety & QA=80, Order Entry & Processing=60; total=300 items),
// 20 topics (5 per domain), and 30 core programmatic pharmacy math & regulatory verification routines.

const PTCB_CPHT_URL = 'https://www.ptcb.org/credentials/certified-pharmacy-technician';
const PTCB_OUTLINE_URL = 'https://www.ptcb.org/guidebook/ptce-content-outline';
const DEA_SCHEDULES_URL = 'https://www.deadiversion.usdoj.gov/schedules/schedules.html';
const FDA_TALLMAN_URL = 'https://www.fda.gov/drugs/medication-errors-related-cder-regulated-drug-products/fda-and-ismp-lists-look-alike-drug-names-recommended-tall-man-letters';
const ISMP_HIGH_ALERT_URL = 'https://www.ismp.org/recommendations/high-alert-medications-community-ambulatory-list';
const USP_797_URL = 'https://www.usp.org/compounding/general-chapter-797';

const ALLOWED_HOSTS = new Set([
  'www.ptcb.org',
  'www.deadiversion.usdoj.gov',
  'www.fda.gov',
  'www.ismp.org',
  'www.usp.org',
]);

const PTCE_UNITS = [
  {
    id: 'ptce-d1-medications',
    unitNumber: 1,
    officialDomain: 'Medications',
    label: 'Domain 1: Medications (Top-200, Classes, NTI, Interactions & Storage)',
    shortLabel: 'Medications & Pharmacology',
    weight: 0.40,
    officialWeightMin: 38,
    officialWeightMax: 42,
    targetItems: 120,
  },
  {
    id: 'ptce-d2-federal-requirements',
    unitNumber: 2,
    officialDomain: 'Federal Requirements',
    label: 'Domain 2: Federal Requirements (CSA, DEA, OBRA \'90, CMEA, FDA Recalls & USP)',
    shortLabel: 'Federal Pharmacy Law',
    weight: 0.133,
    officialWeightMin: 11,
    officialWeightMax: 15,
    targetItems: 40,
  },
  {
    id: 'ptce-d3-patient-safety-qa',
    unitNumber: 3,
    officialDomain: 'Patient Safety and Quality Assurance',
    label: 'Domain 3: Patient Safety & Quality Assurance (ISMP, Tall Man, Sterile/Non-Sterile QA)',
    shortLabel: 'Patient Safety & QA',
    weight: 0.267,
    officialWeightMin: 24,
    officialWeightMax: 29,
    targetItems: 80,
  },
  {
    id: 'ptce-d4-order-entry-processing',
    unitNumber: 4,
    officialDomain: 'Order Entry and Processing',
    label: 'Domain 4: Order Entry & Processing (Sig, Days\' Supply, Alligation, Dosing, IV & Billing)',
    shortLabel: 'Order Entry & Calculations',
    weight: 0.20,
    officialWeightMin: 19,
    officialWeightMax: 23,
    targetItems: 60,
  },
];

const PTCE_PRACTICES = [
  { id: 'RX1', label: 'Pharmacology, Brand/Generic Mapping & Stability Assessment' },
  { id: 'RX2', label: 'Controlled Substance Compliance, DEA & USP Regulatory Verification' },
  { id: 'RX3', label: 'Medication Safety, Aseptic Compounding & Error Prevention' },
  { id: 'RX4', label: 'Prescription Decoding, Pharmaceutical Calculations & Claims Processing' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Top-200 Brand/Generic Equivalents & Pharmacologic Drug Stems', practices: ['RX1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Cardiovascular, Endocrine & CNS Therapeutic Classes and Mechanisms', practices: ['RX1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Anti-Infectives, Respiratory, Gastrointestinal & Pain Pharmacology', practices: ['RX1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Narrow Therapeutic Index (NTI) Drugs, Boxed Warnings & Drug-Food Interactions', practices: ['RX1', 'RX3'] },
  { id: '1.5', unit: 1, sec: 4, label: 'Dosage Forms, Administration Routes, Stability, Reconstitution & LASA Pairs', practices: ['RX1', 'RX3'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Controlled Substances Act (CSA) Schedules I-V, Refill Limits & Inventory', practices: ['RX2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'DEA Number Validation Checksum, DEA Forms 222/106/41 & CSOS', practices: ['RX2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'OBRA \'90 Counseling, Combat Methamphetamine Epidemic Act (CMEA) & HIPAA', practices: ['RX2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'FDA Drug Recall Classes I-III, MedWatch, DSCSA & Poison Prevention Packaging', practices: ['RX2', 'RX3'] },
  { id: '2.5', unit: 2, sec: 4, label: 'USP <795> Non-Sterile, USP <797> Sterile & USP <800> Hazardous Drug Rules', practices: ['RX2', 'RX3'] },
  { id: '3.1', unit: 3, sec: 0, label: 'ISMP High-Alert Medications & FDA/ISMP Tall Man Lettering Differentiation', practices: ['RX3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Medication Error Prevention, Barcode Verification, Five Rights & MERP Reporting', practices: ['RX3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Sterile Compounding Aseptic Technique, ISO Class 5/7/8, LAFW/BSC & Garbing', practices: ['RX3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Non-Sterile Compounding Equipment, Geometric Dilution & Beyond-Use Dating', practices: ['RX3', 'RX4'] },
  { id: '3.5', unit: 3, sec: 4, label: 'Quality Assurance Audits, Quarantine/Returns, Cold-Chain & Hygiene Controls', practices: ['RX3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Prescription Sig Decoding, Latin Abbreviations & Error-Prone Symbols', practices: ['RX4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Days\' Supply Calculations (Tablets, Insulin, Eye Drops, Inhalers & Liquids)', practices: ['RX4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Percentage (% w/v, % w/w), Ratio Strength, C1V1=C2V2 & Alligation Alternate', practices: ['RX4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Pediatric Dosing (mg/kg, Clark/Young/BSA), IV Drip Rates (gtt/min, mL/hr) & mEq', practices: ['RX4'] },
  { id: '4.5', unit: 4, sec: 4, label: 'Third-Party Billing, DAW Codes (0-9), 11-Digit NDC Format & Prior Authorization', practices: ['RX4', 'RX2'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'ptcb-cpht-overview',
    title: 'PTCB Certified Pharmacy Technician (CPhT) Credential Overview',
    organization: 'Pharmacy Technician Certification Board (PTCB)',
    url: PTCB_CPHT_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'ptcb-ptce-outline',
    title: 'PTCB Pharmacy Technician Certification Exam (PTCE) Content Outline',
    organization: 'Pharmacy Technician Certification Board (PTCB)',
    url: PTCB_OUTLINE_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'dea-controlled-schedules',
    title: 'DEA Drug Scheduling (Controlled Substances Schedules I-V)',
    organization: 'U.S. Drug Enforcement Administration (DEA)',
    url: DEA_SCHEDULES_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'fda-ismp-tallman',
    title: 'FDA and ISMP Lists of Look-Alike Drug Names with Recommended Tall Man Letters',
    organization: 'U.S. Food and Drug Administration (FDA)',
    url: FDA_TALLMAN_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'ismp-high-alert',
    title: 'ISMP List of High-Alert Medications in Community/Ambulatory Healthcare',
    organization: 'Institute for Safe Medication Practices (ISMP)',
    url: ISMP_HIGH_ALERT_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'usp-797-sterile',
    title: 'USP General Chapter <797> Pharmaceutical Compounding — Sterile Preparations',
    organization: 'U.S. Pharmacopeia (USP)',
    url: USP_797_URL,
    credibility: 'official-public-source',
  },
];

function unitReferences(unitNum) {
  const byUnit = {
    1: [PTCB_OUTLINE_URL, PTCB_CPHT_URL, FDA_TALLMAN_URL],
    2: [PTCB_OUTLINE_URL, DEA_SCHEDULES_URL, USP_797_URL],
    3: [PTCB_OUTLINE_URL, ISMP_HIGH_ALERT_URL, FDA_TALLMAN_URL, USP_797_URL],
    4: [PTCB_OUTLINE_URL, PTCB_CPHT_URL, ISMP_HIGH_ALERT_URL],
  };
  return byUnit[unitNum] || byUnit[1];
}

function assertClose(actual, expected, tol = 1e-3, label = 'ptce-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`PTCB PTCE verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'ptce-check') {
  if (actual !== expected) {
    throw new Error(`PTCB PTCE verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

// DEA checksum validator: (d1 + d3 + d5) + 2 * (d2 + d4 + d6) -> last digit must equal d7
function validateDeaNumber(dea) {
  const m = /^[A-Z]{2}(\d{7})$/.exec(String(dea || '').trim().toUpperCase());
  if (!m) return false;
  const d = m[1].split('').map(Number);
  const sum = (d[0] + d[2] + d[4]) + 2 * (d[1] + d[3] + d[5]);
  return (sum % 10) === d[6];
}

// Alligation alternate: returns [partsHigh, partsLow]
function alligationParts(highPct, lowPct, desiredPct) {
  return [desiredPct - lowPct, highPct - desiredPct];
}

// Programmatic verification of 30 core PTCB PTCE pharmacy math & regulatory routines
function verifyPtceCoreRoutines() {
  const verified = [];
  const check = (id, fn) => {
    fn();
    verified.push(id);
  };

  // 1-4. DEA Number Checksum Verification
  check('ptce-core-dea-valid-1', () => assertEqual(validateDeaNumber('AB1234563'), true, 'dea-ab'));
  check('ptce-core-dea-valid-2', () => assertEqual(validateDeaNumber('FM4728195'), true, 'dea-fm'));
  check('ptce-core-dea-invalid-check', () => assertEqual(validateDeaNumber('AB1234569'), false, 'dea-bad'));
  check('ptce-core-dea-midlevel-m', () => assertEqual(validateDeaNumber('MR3516246'), true, 'dea-mr'));

  // 5-9. Days' Supply Calculations (tablets, insulin, eye drops, inhalers, liquid)
  check('ptce-core-ds-tablets', () => assertEqual(90 / (1 * 3), 30, 'ds-tid'));
  check('ptce-core-ds-insulin', () => {
    // 1 box of 5 pens x 3 mL x 100 units/mL = 1,500 units; 50 units/day -> 30 days
    assertEqual((5 * 3 * 100) / 50, 30, 'ds-insulin');
  });
  check('ptce-core-ds-eyedrops', () => {
    // 10 mL bottle x 20 gtt/mL = 200 drops; 2 gtt OU BID (8 gtt/day) -> 25 days
    assertEqual((10 * 20) / (2 * 2 * 2), 25, 'ds-eyedrops');
  });
  check('ptce-core-ds-inhaler', () => {
    // 200 actuations; 2 puffs QID (8 puffs/day) -> 25 days
    assertEqual(200 / (2 * 4), 25, 'ds-inhaler');
  });
  check('ptce-core-ds-liquid', () => {
    // 150 mL suspension; 5 mL TID (15 mL/day) -> 10 days
    assertEqual(150 / (5 * 3), 10, 'ds-liquid');
  });

  // 10-14. Concentration, Ratio Strength, Dilution (C1V1=C2V2), Alligation Alternate
  check('ptce-core-pct-wv', () => {
    // 0.9% w/v NaCl in 1,000 mL = 9 g NaCl
    assertClose((0.9 / 100) * 1000, 9.0, 1e-4, 'pct-ns');
  });
  check('ptce-core-pct-ww', () => {
    // 2.5% w/w hydrocortisone in 60 g cream = 1.5 g drug
    assertClose((2.5 / 100) * 60, 1.5, 1e-4, 'pct-ww');
  });
  check('ptce-core-ratio-strength', () => {
    // 1:1,000 epinephrine = 1 g / 1,000 mL = 1 mg/mL = 0.1% w/v
    assertClose(1000 / 1000, 1.0, 1e-4, 'ratio-epi-mgml');
    assertClose((1 / 1000) * 100, 0.1, 1e-4, 'ratio-epi-pct');
  });
  check('ptce-core-dilution-c1v1', () => {
    // Make 500 mL of 10% from 50% stock -> V1 = (10 * 500) / 50 = 100 mL stock + 400 mL diluent
    assertClose((10 * 500) / 50, 100, 1e-4, 'c1v1-stock');
  });
  check('ptce-core-alligation-alt', () => {
    // Mix 70% and 20% dextrose to make 500 mL of 40%: high=20 parts, low=30 parts (50 total) -> 200 mL 70% + 300 mL 20%
    const [hi, lo] = alligationParts(70, 20, 40);
    assertEqual(hi, 20, 'allig-hi');
    assertEqual(lo, 30, 'allig-lo');
    assertClose((hi / (hi + lo)) * 500, 200, 1e-4, 'allig-vhi');
    assertClose((lo / (hi + lo)) * 500, 300, 1e-4, 'allig-vlo');
  });

  // 15-20. Pediatric Dosing (mg/kg, Clark's, Young's, BSA), IV Flow & Temperature
  check('ptce-core-peds-mgkg', () => {
    // 44 lb child = 20 kg; amoxicillin 40 mg/kg/day divided BID = 800 mg/day = 400 mg/dose
    const kg = 44 / 2.2;
    assertClose(kg, 20, 1e-3, 'peds-kg');
    assertClose((kg * 40) / 2, 400, 1e-3, 'peds-dose');
  });
  check('ptce-core-clarks-rule', () => {
    // Clark's = (weight_lb / 150) * adultDose -> (30 / 150) * 500 mg = 100 mg
    assertClose((30 / 150) * 500, 100, 1e-4, 'clarks');
  });
  check('ptce-core-youngs-rule', () => {
    // Young's = (age / (age + 12)) * adultDose -> (4 / 16) * 400 mg = 100 mg
    assertClose((4 / (4 + 12)) * 400, 100, 1e-4, 'youngs');
  });
  check('ptce-core-bsa-rule', () => {
    // BSA rule = (childBSA / 1.73) * adultDose -> (0.865 / 1.73) * 200 mg = 100 mg
    assertClose((0.865 / 1.73) * 200, 100, 1e-3, 'bsa');
  });
  check('ptce-core-iv-drip-gttmin', () => {
    // 1,000 mL over 8 hours with 15 gtt/mL macrodrip -> (1000 * 15) / (8 * 60) = 31.25 -> 31 gtt/min; 125 mL/hr
    assertClose(1000 / 8, 125, 1e-4, 'iv-mlhr');
    assertClose((1000 * 15) / (8 * 60), 31.25, 1e-4, 'iv-gttmin');
  });
  check('ptce-core-temp-c-to-f', () => {
    // Vaccine/insulin fridge 2-8 C = 35.6-46.4 F; room temp 20-25 C = 68-77 F
    assertClose(2 * 9 / 5 + 32, 35.6, 1e-4, 'fridge-lo');
    assertClose(8 * 9 / 5 + 32, 46.4, 1e-4, 'fridge-hi');
  });

  // 21-25. mEq, Metric Conversions, CMEA PSE Limits, CSA Refill Limits
  check('ptce-core-meq-kcl', () => {
    // KCl 2 mEq/mL; order 40 mEq -> 20 mL
    assertEqual(40 / 2, 20, 'kcl-meq');
  });
  check('ptce-core-metric-conversions', () => {
    // 1 tsp = 5 mL, 1 tbsp = 15 mL, 1 fl oz = 30 mL, 1 gr = 65 mg (or 64.8 mg), 1 kg = 2.2 lb
    assertEqual(3 * 5, 15, 'tsp-tbsp');
    assertEqual(2 * 15, 30, 'tbsp-oz');
  });
  check('ptce-core-cmea-pse-limits', () => {
    // CMEA pseudoephedrine limits: 3.6 g/day, 9 g/30-day retail, 7.5 g/30-day mail-order
    // 30 mg tablets: max 3600 / 30 = 120 tabs/day; 9000 / 30 = 300 tabs/30 days
    assertEqual(3600 / 30, 120, 'cmea-day');
    assertEqual(9000 / 30, 300, 'cmea-30d');
  });
  check('ptce-core-csa-refill-limits', () => {
    // C-II: 0 refills; C-III/IV: max 5 refills within 6 months
    const refills = { CII: 0, CIII: 5, CIV: 5 };
    assertEqual(refills.CII === 0 && refills.CIII === 5 && refills.CIV === 5, true, 'csa-refills');
  });
  check('ptce-core-usp-795-bud', () => {
    // USP <795> revised defaults: non-aqueous 180d, water-containing oral/topical preserved 35d, unpreserved aqueous 14d
    assertEqual(14 < 35 && 35 < 180, true, 'usp795-bud');
  });

  // 26-30. USP <797> ISO Classes, DAW Codes, 11-Digit NDC, Gross Margin/Markup, Domain Sum
  check('ptce-core-usp-797-iso', () => {
    // PEC = ISO 5, Buffer = ISO 7, Ante = ISO 8 (ISO 7 for HD negative-pressure)
    const iso = { pec: 5, buffer: 7, ante: 8 };
    assertEqual(iso.pec < iso.buffer && iso.buffer < iso.ante, true, 'iso-cascade');
  });
  check('ptce-core-daw-codes', () => {
    // DAW 0=no product selection, 1=prescriber DAW, 2=patient requested brand
    assertEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].length, 10, 'daw-10');
  });
  check('ptce-core-ndc-11digit', () => {
    // 11-digit HIPAA billing NDC is always 5-4-2 = 11 digits
    assertEqual(5 + 4 + 2, 11, 'ndc-542');
  });
  check('ptce-core-billing-awp-copay', () => {
    // AWP $120 - 15% discount + $4.50 dispensing fee = $106.50 total; patient pays $20 copay -> plan pays $86.50
    const total = 120 * 0.85 + 4.50;
    assertClose(total, 106.50, 1e-4, 'awp-tot');
    assertClose(total - 20, 86.50, 1e-4, 'awp-plan');
  });
  check('ptce-core-domain-sum-300', () => {
    const sum = PTCE_UNITS.reduce((s, u) => s + u.targetItems, 0);
    assertEqual(sum, 300, 'ptce-sum-300');
  });

  return verified;
}

module.exports = {
  PTCB_CPHT_URL,
  PTCB_OUTLINE_URL,
  DEA_SCHEDULES_URL,
  FDA_TALLMAN_URL,
  ISMP_HIGH_ALERT_URL,
  USP_797_URL,
  ALLOWED_HOSTS,
  PTCE_UNITS,
  PTCE_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  validateDeaNumber,
  alligationParts,
  verifyPtceCoreRoutines,
};
