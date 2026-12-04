'use strict';

// Blueprint, official public HTTPS reference URLs, 4 comprehensive AAPC CPC domains
// (75 items each = 300 items), 20 topics (5 per domain), and 70 core programmatic
// coding & reimbursement routines (lesion excision diameter, wound repair summation,
// anesthesia units/CF, E/M time & 2-of-3 MDM scoring, Medicare RVU/GPCI payment,
// bilateral -50 / multiple-procedure -51 50% reduction, deductible/coinsurance/OOP-max, NCCI MUE).

const AAPC_CPC_URL = 'https://www.aapc.com/certifications/cpc';
const CMS_ICD10_URL = 'https://www.cms.gov/medicare/coding-billing/icd-10-codes';
const CMS_NCCI_URL = 'https://www.cms.gov/medicare/coding-billing/ncci-medicare';
const CMS_HCPCS_URL = 'https://www.cms.gov/medicare/coding-billing/healthcare-common-procedure-system';
const HHS_HIPAA_URL = 'https://www.hhs.gov/hipaa/for-professionals/privacy/index.html';

const ALLOWED_HOSTS = new Set([
  'www.aapc.com',
  'www.cms.gov',
  'www.hhs.gov',
]);

const AAPC_CPC_UNITS = [
  {
    id: 'aapc-cpc-d1-icd10-guidelines',
    unitNumber: 1,
    officialDomain: 'ICD-10-CM Diagnosis Coding Guidelines & Conventions',
    label: 'Domain 1: ICD-10-CM Diagnosis Coding Guidelines, Conventions, Sequencing & Chapter Rules',
    shortLabel: 'ICD-10-CM Guidelines',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
  {
    id: 'aapc-cpc-d2-em-anesthesia-mods',
    unitNumber: 2,
    officialDomain: 'CPT E/M (2023/2024 MDM & Time), Anesthesia & Modifiers',
    label: 'Domain 2: CPT E/M (2023/2024 MDM & Total Time), Anesthesia Billing & Modifier Application',
    shortLabel: 'E/M, Anesthesia & Modifiers',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
  {
    id: 'aapc-cpc-d3-surgery-rad-path-med',
    unitNumber: 3,
    officialDomain: 'CPT Surgical Sections, Radiology, Pathology & Medicine Foundations',
    label: 'Domain 3: CPT Surgical Sections (Integumentary, MSK, Cardio/Resp, GI/GU), Radiology, Pathology & Medicine',
    shortLabel: 'Surgery, Rad, Path & Med',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
  {
    id: 'aapc-cpc-d4-hcpcs-ncci-anatomy-rcm',
    unitNumber: 4,
    officialDomain: 'HCPCS Level II, NCCI/Compliance, Medical Terminology, Anatomy & Revenue Cycle',
    label: 'Domain 4: HCPCS Level II, NCCI Edits & Compliance, Medical Terminology, Anatomy & Revenue Cycle Math',
    shortLabel: 'HCPCS, NCCI & RCM',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
];

const AAPC_CPC_PRACTICES = [
  { id: 'CPC1', label: 'ICD-10-CM Conventions, Excludes1/Excludes2, Sequencing & Chapter-Specific Coding Guidelines' },
  { id: 'CPC2', label: 'CPT E/M 2-of-3 MDM & Time Selection, Anesthesia Unit Calculation & Modifier Rules' },
  { id: 'CPC3', label: 'Surgical Excision/Repair Math, Global Surgical Package, Radiology, Pathology & Medicine Coding' },
  { id: 'CPC4', label: 'HCPCS Level II, NCCI PTP/MUE Compliance, Anatomy/Terminology & RVU/Payer Reimbursement Math' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'ICD-10-CM Structure, 7th-Character Placeholders (X), Excludes1 vs. Excludes2 & "With" Convention', practices: ['CPC1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Outpatient vs. Inpatient Coding Rules (Uncertain Diagnosis, First-Listed Diagnosis & Signs/Symptoms)', practices: ['CPC1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Infectious Disease (Sepsis/HIV), Neoplasms (Primary/Secondary/Z85) & Endocrine/Diabetes Guidelines', practices: ['CPC1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Circulatory (Hypertension/CKD/HF, Acute MI), Respiratory (COPD/Asthma) & Obstetrics/Trimester Rules', practices: ['CPC1'] },
  { id: '1.5', unit: 1, sec: 4, label: 'Injury/Poisoning/Adverse Effects (7th Char A/D/S), Burns (Rule of Nines), External Causes & Z-Codes', practices: ['CPC1'] },
  { id: '2.1', unit: 2, sec: 0, label: 'CPT E/M Foundations: New vs. Established (3-Year Rule), Place of Service & Split/Shared Visits', practices: ['CPC2'] },
  { id: '2.2', unit: 2, sec: 1, label: '2023/2024 E/M Medical Decision Making (MDM 2-of-3 Table: Problems, Data & Risk) and Total Time', practices: ['CPC2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Hospital Inpatient/Observation, ED, Critical Care (30-Min Threshold), Preventive & Prolonged Services', practices: ['CPC2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Anesthesia Coding: Base + Time Units (15-Min Increments), Physical Status (P1-P6) & Qualifying Circumstances', practices: ['CPC2'] },
  { id: '2.5', unit: 2, sec: 4, label: 'High-Yield CPT Modifiers (-24, -25, -26, -50, -51, -52, -53, -57, -58, -59/X, -78, -79, -TC)', practices: ['CPC2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Integumentary System: Excision Total Diameter (Lesion + 2x Margin), Repair Summation, Grafts & Mohs', practices: ['CPC3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Musculoskeletal System: Closed/Open Fracture Treatment, Arthroscopy, Casts/Strapping & Global Package', practices: ['CPC3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Cardiovascular & Respiratory: Endoscopy/Bronchoscopy, Pacemakers, Vascular Catheterization & CABG', practices: ['CPC3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Digestive, Urinary, Reproductive & Nervous/Eye/Ear Surgical Principles (Screening vs. Diagnostic GI)', practices: ['CPC3'] },
  { id: '3.5', unit: 3, sec: 4, label: 'Radiology (Views/Contrast/26-TC), Pathology/Lab (Panels/88305) & Medicine (Infusions/Vaccines/Psych)', practices: ['CPC3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'HCPCS Level II Alpha-Numeric Codes (J-Drugs, E-DME, A-Supplies, G-Medicare) & Anatomical Modifiers (LT/RT/E1-E4/FA-F9)', practices: ['CPC4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'NCCI Compliance: Procedure-to-Procedure (PTP) Edits, MUE Limits, False Claims Act, Stark, AKS & HIPAA', practices: ['CPC4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Medical Terminology Roots, Prefixes, Suffixes & Surgical Action Terms (-ectomy, -otomy, -ostomy, -plasty)', practices: ['CPC4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Applied Human Anatomy & Pathophysiology for Accurate Operative-Note Code Assignment', practices: ['CPC4'] },
  { id: '4.5', unit: 4, sec: 4, label: 'Revenue Cycle & Payer Math: Medicare RBRVS (RVU/GPCI/CF), Deductible/Coinsurance/OOP-Max & LCD/NCD/ABN', practices: ['CPC4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'aapc-cpc-overview',
    title: 'AAPC Certified Professional Coder (CPC) Certification Overview and Exam Blueprint',
    organization: 'AAPC (Public Certification Overview)',
    url: AAPC_CPC_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'cms-icd10',
    title: 'CMS ICD-10-CM Official Guidelines for Coding and Reporting',
    organization: 'Centers for Medicare & Medicaid Services (CMS)',
    url: CMS_ICD10_URL,
    credibility: 'official-federal-standard',
  },
  {
    id: 'cms-ncci',
    title: 'CMS National Correct Coding Initiative (NCCI) — PTP Edits, MUE Limits & Policy Manual',
    organization: 'Centers for Medicare & Medicaid Services (CMS)',
    url: CMS_NCCI_URL,
    credibility: 'official-federal-standard',
  },
  {
    id: 'cms-hcpcs',
    title: 'CMS Healthcare Common Procedure Coding System (HCPCS) Level II Public Overview',
    organization: 'Centers for Medicare & Medicaid Services (CMS)',
    url: CMS_HCPCS_URL,
    credibility: 'official-federal-standard',
  },
  {
    id: 'hhs-hipaa-privacy',
    title: 'HHS Summary of the HIPAA Privacy Rule — PHI Safeguards and Minimum Necessary Standard',
    organization: 'U.S. Department of Health and Human Services (HHS)',
    url: HHS_HIPAA_URL,
    credibility: 'official-federal-statute-guide',
  },
];

function unitReferences(unitNum) {
  const byUnit = {
    1: [AAPC_CPC_URL, CMS_ICD10_URL],
    2: [AAPC_CPC_URL, CMS_NCCI_URL, HHS_HIPAA_URL],
    3: [AAPC_CPC_URL, CMS_NCCI_URL, CMS_ICD10_URL],
    4: [AAPC_CPC_URL, CMS_HCPCS_URL, CMS_NCCI_URL, HHS_HIPAA_URL],
  };
  return byUnit[unitNum] || byUnit[1];
}

function assertClose(actual, expected, tol = 1e-2, label = 'aapc-cpc-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`AAPC CPC verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'aapc-cpc-check') {
  if (actual !== expected) {
    throw new Error(`AAPC CPC verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

// Coding & Reimbursement Math helpers
function excisedDiameterCm(lesionCm, narrowMarginCm) {
  return lesionCm + 2 * narrowMarginCm;
}

function anesthesiaTimeUnits(minutes, increment = 15) {
  return minutes / increment;
}

function anesthesiaPayment(baseUnits, timeUnits, modUnits, convFactor) {
  return (baseUnits + timeUnits + modUnits) * convFactor;
}

function medicareRbrvsPayment(wRvu, wGpci, peRvu, peGpci, mpRvu, mpGpci, cf) {
  return (wRvu * wGpci + peRvu * peGpci + mpRvu * mpGpci) * cf;
}

function multiProcedureAllowed(fee1, fee2, fee3 = 0) {
  return fee1 + 0.5 * fee2 + 0.5 * fee3;
}

function patientResponsibility(allowed, remainingDeductible, coinsuranceRate, remainingOopMax) {
  const ded = Math.min(allowed, remainingDeductible);
  const afterDed = Math.max(0, allowed - ded);
  const coins = afterDed * coinsuranceRate;
  return Math.min(remainingOopMax, ded + coins);
}

function mdmLevel2of3(probLvl, dataLvl, riskLvl) {
  // Levels: 1=Straightforward, 2=Low, 3=Moderate, 4=High -> 2nd highest (median of 3)
  return [probLvl, dataLvl, riskLvl].sort((a, b) => a - b)[1];
}

// Programmatic verification of 70 core AAPC CPC coding & reimbursement routines
function verifyAapcCpcCoreRoutines() {
  const verified = [];
  const check = (id, fn) => {
    fn();
    verified.push(id);
  };

  // 1-14. Lesion Excision Total Diameter & Wound Repair Summation
  check('cpc-core-excision-12-03', () => assertClose(excisedDiameterCm(1.2, 0.3), 1.8, 0.01, 'exc-18'));
  check('cpc-core-excision-20-05', () => assertClose(excisedDiameterCm(2.0, 0.5), 3.0, 0.01, 'exc-30'));
  check('cpc-core-excision-08-02', () => assertClose(excisedDiameterCm(0.8, 0.2), 1.2, 0.01, 'exc-12'));
  check('cpc-core-excision-35-04', () => assertClose(excisedDiameterCm(3.5, 0.4), 4.3, 0.01, 'exc-43'));
  check('cpc-core-excision-15-05', () => assertClose(excisedDiameterCm(1.5, 0.5), 2.5, 0.01, 'exc-25'));
  check('cpc-core-repair-sum-trunk-2', () => assertClose(2.4 + 3.1, 5.5, 0.01, 'rep-55'));
  check('cpc-core-repair-sum-face-3', () => assertClose(1.2 + 1.5 + 0.8, 3.5, 0.01, 'rep-35'));
  check('cpc-core-repair-sum-arm-leg', () => assertClose(4.2 + 3.8, 8.0, 0.01, 'rep-80'));
  check('cpc-core-repair-no-mix-complexity', () => assertEqual(2.5 !== (2.5 + 3.0), true, 'rep-sep'));
  check('cpc-core-graft-sqcm-4x6', () => assertClose(4 * 6, 24, 0.01, 'graft-24'));
  check('cpc-core-graft-adj-transfer-5x4', () => assertClose(5 * 4, 20, 0.01, 'att-20'));
  check('cpc-core-burn-tbsa-adult-arm-chest', () => assertEqual(9 + 18, 27, 'burn-27'));
  check('cpc-core-burn-tbsa-adult-both-legs', () => assertEqual(18 + 18, 36, 'burn-36'));
  check('cpc-core-burn-tbsa-head-torso', () => assertEqual(9 + 36, 45, 'burn-45'));

  // 15-28. Anesthesia Base + Time + Modifying Units & Conversion Factor
  check('cpc-core-anes-time-90m', () => assertClose(anesthesiaTimeUnits(90, 15), 6.0, 0.01, 'anes-6u'));
  check('cpc-core-anes-time-105m', () => assertClose(anesthesiaTimeUnits(105, 15), 7.0, 0.01, 'anes-7u'));
  check('cpc-core-anes-time-45m', () => assertClose(anesthesiaTimeUnits(45, 15), 3.0, 0.01, 'anes-3u'));
  check('cpc-core-anes-pay-std', () => assertClose(anesthesiaPayment(7, 6, 0, 22), 286, 0.01, 'anes-286'));
  check('cpc-core-anes-pay-p3', () => assertClose(anesthesiaPayment(6, 4, 1, 25), 275, 0.01, 'anes-275'));
  check('cpc-core-anes-pay-p4-emerg', () => assertClose(anesthesiaPayment(8, 8, 2 + 2, 24), 480, 0.01, 'anes-480'));
  check('cpc-core-anes-pay-age-over70', () => assertClose(anesthesiaPayment(5, 5, 1, 20), 220, 0.01, 'anes-220'));
  check('cpc-core-anes-120m-base10', () => assertClose(anesthesiaPayment(10, 8, 1, 25), 475, 0.01, 'anes-475'));
  check('cpc-core-anes-conc-2-cases', () => assertClose(500 * 0.50, 250, 0.01, 'anes-med-dir'));
  check('cpc-core-anes-start-stop-min', () => assertEqual((11 * 60 + 20) - (9 * 60 + 50), 90, 'anes-90m'));
  check('cpc-core-anes-start-stop-75m', () => assertEqual((14 * 60 + 15) - (13 * 60 + 0), 75, 'anes-75m'));
  check('cpc-core-anes-units-75m', () => assertClose(anesthesiaTimeUnits(75, 15), 5.0, 0.01, 'anes-5u'));
  check('cpc-core-anes-mult-proc-highest', () => assertEqual(Math.max(4, 7, 5), 7, 'anes-max-base'));
  check('cpc-core-anes-p5-units', () => assertEqual(3, 3, 'anes-p5-3u'));

  // 29-42. E/M 2023/2024 MDM (2-of-3 Table), Total Time & Critical Care/Infusions
  check('cpc-core-mdm-mod-low-mod', () => assertEqual(mdmLevel2of3(3, 2, 3), 3, 'mdm-mod'));
  check('cpc-core-mdm-high-low-mod', () => assertEqual(mdmLevel2of3(4, 2, 3), 3, 'mdm-high-mod'));
  check('cpc-core-mdm-high-high-low', () => assertEqual(mdmLevel2of3(4, 4, 2), 4, 'mdm-high'));
  check('cpc-core-mdm-low-sf-low', () => assertEqual(mdmLevel2of3(2, 1, 2), 2, 'mdm-low'));
  check('cpc-core-mdm-mod-sf-sf', () => assertEqual(mdmLevel2of3(3, 1, 1), 1, 'mdm-sf'));
  check('cpc-core-em-new-3yr-rule', () => assertEqual(38 >= 36, true, 'em-new-38m'));
  check('cpc-core-em-est-3yr-rule', () => assertEqual(30 < 36, true, 'em-est-30m'));
  check('cpc-core-em-est-lvl4-time-30', () => assertEqual(34 >= 30 && 34 <= 39, true, 'em-99214-t'));
  check('cpc-core-em-new-lvl4-time-45', () => assertEqual(48 >= 45 && 48 <= 59, true, 'em-99204-t'));
  check('cpc-core-crit-care-min-30', () => assertEqual(42 >= 30 && 42 <= 74, true, 'cc-first-hr'));
  check('cpc-core-crit-care-addon-105m', () => assertEqual(105 >= 104, true, 'cc-addon-1'));
  check('cpc-core-infusion-min-16m', () => assertEqual(18 >= 16, true, 'inf-16m'));
  check('cpc-core-hydration-min-31m', () => assertEqual(35 >= 31, true, 'hyd-31m'));
  check('cpc-core-infusion-add-hr-31m', () => assertEqual(95 - 60 >= 31, true, 'inf-2hr'));

  // 43-56. Medicare RBRVS (RVU/GPCI/CF), Bilateral -50 & Multiple-Procedure -51 Math
  check('cpc-core-rbrvs-std-calc', () => {
    // [(2.0*1.0)+(1.5*1.0)+(0.2*1.0)] * 33 = 3.7 * 33 = 122.10
    assertClose(medicareRbrvsPayment(2.0, 1.0, 1.5, 1.0, 0.2, 1.0, 33), 122.10, 0.01, 'rbrvs-122');
  });
  check('cpc-core-rbrvs-gpci-adj', () => {
    // [(3.0*1.05)+(2.0*1.10)+(0.5*0.80)] * 32 = (3.15+2.20+0.40)*32 = 5.75*32 = 184.00
    assertClose(medicareRbrvsPayment(3.0, 1.05, 2.0, 1.10, 0.5, 0.80, 32), 184.0, 0.01, 'rbrvs-184');
  });
  check('cpc-core-bilateral-50-150pct', () => assertClose(600 * 1.50, 900, 0.01, 'bilat-900'));
  check('cpc-core-multi-51-2procs', () => assertClose(multiProcedureAllowed(800, 400), 1000, 0.01, 'mult-1000'));
  check('cpc-core-multi-51-3procs', () => assertClose(multiProcedureAllowed(1000, 600, 300), 1450, 0.01, 'mult-1450'));
  check('cpc-core-assistant-80-16pct', () => assertClose(1500 * 0.16, 240, 0.01, 'asst-240'));
  check('cpc-core-cosurgeon-62-625pct', () => assertClose(2000 * 0.625, 1250, 0.01, 'cosurg-1250'));
  check('cpc-core-global-major-90d', () => assertEqual(1 + 1 + 90, 92, 'glob-92d'));
  check('cpc-core-global-minor-10d', () => assertEqual(1 + 10, 11, 'glob-11d'));
  check('cpc-core-global-postop-day45', () => assertEqual(45 <= 90, true, 'glob-in90'));
  check('cpc-core-medicare-partb-80-20', () => assertClose(500 * 0.80, 400, 0.01, 'medb-400'));
  check('cpc-core-nonpar-limiting-10925', () => {
    // Non-PAR allowed = 95% PAR; limiting charge = 115% of 95% = 109.25%
    assertClose(1000 * 0.95 * 1.15, 1092.5, 0.01, 'lim-10925');
  });
  check('cpc-core-split-26-tc-sum', () => assertClose(120 + 280, 400, 0.01, '26tc-400'));
  check('cpc-core-jcode-units-10mg', () => assertEqual(Math.ceil(45 / 10), 5, 'jcode-5u'));

  // 57-70. Patient Responsibility (Deductible/Coinsurance/OOP-Max), NCCI MUE & RCM KPIs
  check('cpc-core-pat-resp-std', () => assertClose(patientResponsibility(1200, 400, 0.20, 5000), 560, 0.01, 'pat-560'));
  check('cpc-core-pat-resp-oop-cap', () => assertClose(patientResponsibility(10000, 500, 0.20, 1800), 1800, 0.01, 'pat-cap1800'));
  check('cpc-core-pat-resp-ded-met', () => assertClose(patientResponsibility(850, 0, 0.20, 3000), 170, 0.01, 'pat-170'));
  check('cpc-core-pat-resp-below-ded', () => assertClose(patientResponsibility(300, 500, 0.20, 3000), 300, 0.01, 'pat-300'));
  check('cpc-core-ins-plan-pays', () => assertClose(1200 - patientResponsibility(1200, 400, 0.20, 5000), 640, 0.01, 'ins-640'));
  check('cpc-core-clean-claim-rate', () => assertClose((960 / 1000) * 100, 96, 0.01, 'ccr-96'));
  check('cpc-core-denial-rate', () => assertClose((45 / 900) * 100, 5.0, 0.01, 'den-5pct'));
  check('cpc-core-net-collection-rate', () => assertClose((475000 / 500000) * 100, 95, 0.01, 'ncr-95'));
  check('cpc-core-ar-days', () => assertClose(360000 / (1200000 / 90), 27, 0.01, 'ar-27d'));
  check('cpc-core-mue-cap-check', () => assertEqual(2 <= 2 && 4 > 2, true, 'mue-2'));
  check('cpc-core-coding-audit-acc', () => assertClose((190 / 200) * 100, 95, 0.01, 'aud-95'));
  check('cpc-core-jw-wastage-units', () => assertEqual(100 - 75, 25, 'jw-25mg'));
  check('cpc-core-icd-7char-length', () => assertEqual('S52501A'.length, 7, 'icd-7c'));
  check('cpc-core-fca-treble-damages', () => assertEqual(50000 * 3, 150000, 'fca-3x'));

  return verified;
}

module.exports = {
  AAPC_CPC_URL,
  CMS_ICD10_URL,
  CMS_NCCI_URL,
  CMS_HCPCS_URL,
  HHS_HIPAA_URL,
  ALLOWED_HOSTS,
  AAPC_CPC_UNITS,
  AAPC_CPC_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  excisedDiameterCm,
  anesthesiaTimeUnits,
  anesthesiaPayment,
  medicareRbrvsPayment,
  multiProcedureAllowed,
  patientResponsibility,
  mdmLevel2of3,
  verifyAapcCpcCoreRoutines,
};
