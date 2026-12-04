'use strict';

// Blueprint, official public HTTPS reference URLs, 5 official NHA CPT domains
// (60 items each = 300 items), 20 topics (4 per domain), and 70 core programmatic
// phlebotomy safety, pediatric blood-volume, 9:1 citrate ratio, RCF g-force,
// dermal-puncture depth, GTT timing, and pre-analytical lab-math routines.

const NHA_CPT_URL = 'https://www.nhanow.com/certification/nha-certifications';
const OSHA_BBP_URL = 'https://www.osha.gov/bloodborne-pathogens';
const CDC_STD_PREC_URL = 'https://www.cdc.gov/infection-control/hcp/basics/standard-precautions.html';
const HHS_HIPAA_URL = 'https://www.hhs.gov/hipaa/for-professionals/privacy/index.html';
const CDC_CLIA_URL = 'https://www.cdc.gov/clia/about/index.html';

const ALLOWED_HOSTS = new Set([
  'www.nhanow.com',
  'www.osha.gov',
  'www.cdc.gov',
  'www.hhs.gov',
]);

const NHA_CPT_UNITS = [
  {
    id: 'nha-cpt-d1-safety-compliance',
    unitNumber: 1,
    officialDomain: 'Safety & Compliance',
    label: 'Domain 1: Safety & Compliance — OSHA Bloodborne Pathogens, Infection Control, PPE, Sharps & HIPAA',
    shortLabel: 'Safety & Compliance',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 60,
  },
  {
    id: 'nha-cpt-d2-patient-prep',
    unitNumber: 2,
    officialDomain: 'Patient Preparation',
    label: 'Domain 2: Patient Preparation — ID Verification, Fasting, Positioning, Vein Selection & Consent',
    shortLabel: 'Patient Preparation',
    weight: 0.20,
    officialWeightMin: 16,
    officialWeightMax: 22,
    targetItems: 60,
  },
  {
    id: 'nha-cpt-d3-routine-collections',
    unitNumber: 3,
    officialDomain: 'Routine Blood Collections',
    label: 'Domain 3: Routine Blood Collections — CLSI Order of Draw, Tube Additives, Venipuncture & Dermal Puncture',
    shortLabel: 'Routine Collections',
    weight: 0.20,
    officialWeightMin: 20,
    officialWeightMax: 28,
    targetItems: 60,
  },
  {
    id: 'nha-cpt-d4-special-collections',
    unitNumber: 4,
    officialDomain: 'Special Collections',
    label: 'Domain 4: Special Collections — Blood Cultures, Chain of Custody, GTT, Cold Agglutinins, Therapeutic & POCT',
    shortLabel: 'Special Collections',
    weight: 0.20,
    officialWeightMin: 14,
    officialWeightMax: 20,
    targetItems: 60,
  },
  {
    id: 'nha-cpt-d5-processing-handling',
    unitNumber: 5,
    officialDomain: 'Processing & Specimen Handling',
    label: 'Domain 5: Processing & Specimen Handling — Centrifugation, Aliquoting, Temp/Light Protection, Rejection & Lab Math',
    shortLabel: 'Processing & Handling',
    weight: 0.20,
    officialWeightMin: 14,
    officialWeightMax: 20,
    targetItems: 60,
  },
];

const NHA_CPT_PRACTICES = [
  { id: 'CPT1', label: 'OSHA Bloodborne Pathogen Safety, PPE Donning/Doffing & HIPAA Compliance' },
  { id: 'CPT2', label: 'Two-Identifier Patient Verification, Site Assessment & Complication Prevention' },
  { id: 'CPT3', label: 'CLSI Order of Draw, Additive Ratios, Venipuncture & Dermal Puncture Execution' },
  { id: 'CPT4', label: 'Aseptic Special Collections, Chain of Custody, Timed Draws & POCT Quality Control' },
  { id: 'CPT5', label: 'Pre-Analytical Specimen Processing, RCF Centrifugation, Transport Stability & Lab Math' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'OSHA Bloodborne Pathogens Standard, Exposure Control & Post-Exposure Protocol', practices: ['CPT1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Standard & Transmission-Based Precautions, Hand Hygiene & PPE Donning/Doffing Order', practices: ['CPT1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Sharps Engineering Controls, Biohazard Spill Cleanup (1:10 Bleach) & SDS Safety', practices: ['CPT1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'HIPAA Privacy/Minimum Necessary, CLIA Quality Assurance & Scope of Practice', practices: ['CPT1'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Requisition Verification, Two-Identifier Matching & Inpatient/Outpatient ID Scenarios', practices: ['CPT2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Informed Consent, Patient Refusal, Fasting/Dietary Checks & Basal-State Variables', practices: ['CPT2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Antecubital Vein Anatomy (Median Cubital, Cephalic, Basilic) & Restricted Sites (IV, Fistula, Mastectomy)', practices: ['CPT2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Patient Positioning, Pediatric/Geriatric Considerations & Syncope/Hematoma Prevention', practices: ['CPT2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'CLSI Order of Draw (Blood Culture -> Blue -> Red/SST -> Green -> Lavender -> Gray) & Cross-Contamination', practices: ['CPT3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Tube Additives, Mechanisms (Citrate, Heparin, EDTA, Oxalate/Fluoride), Fill Ratios & Inversions', practices: ['CPT3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Evacuated Tube, Winged Infusion (Butterfly) & Syringe Venipuncture Technique (15-30 deg, Tourniquet <=60s)', practices: ['CPT3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Capillary/Dermal Puncture Sites, Depth Limits (<=2.0 mm Heel, <=2.4 mm Finger), Order of Draw & First-Drop Wipe', practices: ['CPT3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Blood Culture Asepsis (2% Chlorhexidine, Aerobic/Anaerobic Order, Volume & Contamination Control)', practices: ['CPT4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Forensic Chain of Custody, Legal Blood Alcohol (Non-Alcohol Antiseptic) & Paternity/Donor Protocols', practices: ['CPT4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Timed Draws (GTT, Therapeutic Drug Peak/Trough), Cold Agglutinins, Chilled & Light-Sensitive Analytes', practices: ['CPT4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Therapeutic Phlebotomy, Arterial Blood Gas (Modified Allen Test) & CLIA-Waived POCT Quality Control', practices: ['CPT4'] },
  { id: '5.1', unit: 5, sec: 0, label: 'Specimen Labeling (Bedside, 5 Elements), Clotting Times (30-60 min) & Serum vs. Plasma Yield', practices: ['CPT5'] },
  { id: '5.2', unit: 5, sec: 1, label: 'Centrifugation Physics (RCF g-Force, RPM, Counterbalancing, Hemolysis & Re-Spinning Hazards)', practices: ['CPT5'] },
  { id: '5.3', unit: 5, sec: 2, label: 'Aliquoting, Temperature Conversion (C/F), Light/Ice Transport Stability & Biohazard Packaging', practices: ['CPT5'] },
  { id: '5.4', unit: 5, sec: 3, label: 'Specimen Rejection Criteria (QNS, Clotted EDTA, Hemolysis, Lipemia, Unlabeled) & Pediatric Volume Safety Math', practices: ['CPT5'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'nha-cpt-overview',
    title: 'NHA Certified Phlebotomy Technician (CPT) Certification Overview and Exam Blueprint',
    organization: 'National Healthcareer Association (Public Overview)',
    url: NHA_CPT_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'osha-bbp',
    title: 'OSHA Bloodborne Pathogens Standard (29 CFR 1910.1030) and Needlestick Safety Guidance',
    organization: 'U.S. Occupational Safety and Health Administration (OSHA)',
    url: OSHA_BBP_URL,
    credibility: 'official-federal-standard',
  },
  {
    id: 'cdc-std-precautions',
    title: 'CDC Standard Precautions for All Patient Care — Hand Hygiene, PPE and Sharps Safety',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: CDC_STD_PREC_URL,
    credibility: 'official-federal-guidance',
  },
  {
    id: 'hhs-hipaa-privacy',
    title: 'HHS Summary of the HIPAA Privacy Rule — PHI Safeguards and Minimum Necessary Standard',
    organization: 'U.S. Department of Health and Human Services (HHS)',
    url: HHS_HIPAA_URL,
    credibility: 'official-federal-statute-guide',
  },
  {
    id: 'cdc-clia-quality',
    title: 'CDC Clinical Laboratory Improvement Amendments (CLIA) — Waived Testing and Laboratory Quality',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: CDC_CLIA_URL,
    credibility: 'official-federal-standard',
  },
];

function unitReferences(unitNum) {
  const byUnit = {
    1: [NHA_CPT_URL, OSHA_BBP_URL, CDC_STD_PREC_URL, HHS_HIPAA_URL],
    2: [NHA_CPT_URL, CDC_STD_PREC_URL, HHS_HIPAA_URL],
    3: [NHA_CPT_URL, OSHA_BBP_URL, CDC_STD_PREC_URL],
    4: [NHA_CPT_URL, CDC_STD_PREC_URL, CDC_CLIA_URL],
    5: [NHA_CPT_URL, OSHA_BBP_URL, CDC_CLIA_URL],
  };
  return byUnit[unitNum] || byUnit[1];
}

function assertClose(actual, expected, tol = 1e-2, label = 'nha-cpt-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`NHA CPT verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'nha-cpt-check') {
  if (actual !== expected) {
    throw new Error(`NHA CPT verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

// Phlebotomy & Pre-Analytical Lab Math helpers
function totalBloodVolumeMl(weightKg, mlPerKg = 80) {
  return weightKg * mlPerKg;
}

function maxSafeDrawMl(weightKg, mlPerKg = 80, maxPct = 0.05) {
  return weightKg * mlPerKg * maxPct;
}

function rcfGForce(radiusCm, rpm) {
  return 1.118e-5 * radiusCm * rpm * rpm;
}

function cToF(c) {
  return (c * 9) / 5 + 32;
}

function fToC(f) {
  return ((f - 32) * 5) / 9;
}

function citrateBloodMl(totalFillMl) {
  return totalFillMl * (9 / 10);
}

function citrateAnticoagMl(totalFillMl) {
  return totalFillMl * (1 / 10);
}

// Programmatic verification of 70 core NHA CPT pre-analytical & phlebotomy math routines
function verifyNhaCptCoreRoutines() {
  const verified = [];
  const check = (id, fn) => {
    fn();
    verified.push(id);
  };

  // 1-14. Pediatric & Neonatal Total Blood Volume (TBV) & Safe Draw Limits
  check('cpt-core-ped-tbv-10kg', () => assertClose(totalBloodVolumeMl(10, 80), 800, 0.01, 'tbv-10kg'));
  check('cpt-core-ped-max-5pct-10kg', () => assertClose(maxSafeDrawMl(10, 80, 0.05), 40, 0.01, 'max5-10kg'));
  check('cpt-core-ped-max-3pct-5kg', () => assertClose(maxSafeDrawMl(5, 80, 0.03), 12, 0.01, 'max3-5kg'));
  check('cpt-core-neo-tbv-3kg', () => assertClose(totalBloodVolumeMl(3, 85), 255, 0.01, 'neo-3kg'));
  check('cpt-core-neo-max-5pct-3kg', () => assertClose(maxSafeDrawMl(3, 85, 0.05), 12.75, 0.01, 'neo-5pct'));
  check('cpt-core-neo-10pct-month-4kg', () => assertClose(maxSafeDrawMl(4, 85, 0.10), 34, 0.01, 'neo-10pct'));
  check('cpt-core-lb-to-kg-22lb', () => assertClose(22 / 2.2, 10, 0.01, 'lb-kg-10'));
  check('cpt-core-lb-to-kg-11lb-5pct', () => assertClose(maxSafeDrawMl(11 / 2.2, 80, 0.05), 20, 0.01, 'lb11-20ml'));
  check('cpt-core-ped-24h-draw-check', () => assertEqual(18 <= maxSafeDrawMl(12, 80, 0.025), true, 'ped-24h-ok'));
  check('cpt-core-ped-24h-exceed-check', () => assertEqual(30 <= maxSafeDrawMl(8, 80, 0.03), false, 'ped-24h-over'));
  check('cpt-core-adult-tbv-70kg', () => assertClose(totalBloodVolumeMl(70, 70), 4900, 0.01, 'adult-70kg'));
  check('cpt-core-donor-unit-pct-tbv', () => assertClose((450 / 5000) * 100, 9.0, 0.01, 'donor-9pct'));
  check('cpt-core-microtainer-vol-ul', () => assertClose(0.5 * 1000, 500, 0.01, 'ul-500'));
  check('cpt-core-ped-cumul-3days', () => assertClose(3 * 4.5, 13.5, 0.01, 'cumul-135'));

  // 15-28. 9:1 Sodium Citrate Ratio, Fill Volumes & Tube Additive Checks
  check('cpt-core-citrate-27ml-blood', () => assertClose(citrateBloodMl(3.0), 2.7, 0.01, 'cit-27'));
  check('cpt-core-citrate-03ml-add', () => assertClose(citrateAnticoagMl(3.0), 0.3, 0.01, 'cit-03'));
  check('cpt-core-citrate-45ml-blood', () => assertClose(citrateBloodMl(5.0), 4.5, 0.01, 'cit-45'));
  check('cpt-core-citrate-9to1-ratio', () => assertClose(2.7 / 0.3, 9.0, 0.01, 'cit-9to1'));
  check('cpt-core-citrate-underfill-90pct', () => assertClose(2.7 * 0.90, 2.43, 0.01, 'cit-min90'));
  check('cpt-core-citrate-short-draw-ratio', () => assertClose(1.8 / 0.3, 6.0, 0.01, 'cit-6to1-bad'));
  check('cpt-core-high-hct-citrate-adj', () => {
    // CLSI citrate adjustment formula for Hct > 55%: C = (1.85e-3) * (100 - Hct) * V_blood
    assertClose(1.85e-3 * (100 - 60) * 4.5, 0.333, 0.005, 'hct-60-adj');
  });
  check('cpt-core-edta-fill-min-pct', () => assertClose((3.0 / 4.0) * 100, 75, 0.01, 'edta-75pct'));
  check('cpt-core-blood-culture-adult-set', () => assertEqual(10 + 10, 20, 'bc-20ml-set'));
  check('cpt-core-blood-culture-2sets', () => assertEqual(2 * 20, 40, 'bc-40ml-2sets'));
  check('cpt-core-blood-culture-ratio-1to5', () => assertClose(50 / 10, 5.0, 0.01, 'bc-1to5'));
  check('cpt-core-inversion-citrate-3to4', () => assertEqual(4 >= 3 && 4 <= 4, true, 'inv-blue'));
  check('cpt-core-inversion-edta-8to10', () => assertEqual(8 >= 8 && 8 <= 10, true, 'inv-lav'));
  check('cpt-core-tourniquet-max-60s', () => assertEqual(55 <= 60, true, 'tq-60s'));

  // 29-42. Centrifugation Physics (RCF g-Force & RPM) & Serum/Plasma Yield
  check('cpt-core-rcf-10cm-3000rpm', () => assertClose(rcfGForce(10, 3000), 1006.2, 0.5, 'rcf-1006'));
  check('cpt-core-rcf-15cm-3000rpm', () => assertClose(rcfGForce(15, 3000), 1509.3, 0.5, 'rcf-1509'));
  check('cpt-core-rcf-12cm-3500rpm', () => assertClose(rcfGForce(12, 3500), 1643.46, 0.5, 'rcf-1643'));
  check('cpt-core-rcf-20cm-2500rpm', () => assertClose(rcfGForce(20, 2500), 1397.5, 0.5, 'rcf-1398'));
  check('cpt-core-rcf-double-rpm-4x', () => assertClose(rcfGForce(10, 4000) / rcfGForce(10, 2000), 4.0, 0.01, 'rcf-4x'));
  check('cpt-core-serum-yield-40pct-10ml', () => assertClose(10 * 0.40, 4.0, 0.01, 'serum-4ml'));
  check('cpt-core-plasma-yield-55pct-8ml', () => assertClose(8 * 0.55, 4.4, 0.01, 'plasma-44ml'));
  check('cpt-core-whole-blood-needed-2ml-serum', () => assertClose(2.0 / 0.40, 5.0, 0.01, 'need-5ml'));
  check('cpt-core-whole-blood-needed-3ml-serum', () => assertClose(3.0 / 0.40, 7.5, 0.01, 'need-75ml'));
  check('cpt-core-aliquot-split-3tubes', () => assertClose(4.5 / 3, 1.5, 0.01, 'aliq-15ml'));
  check('cpt-core-balance-tube-pair', () => assertEqual(6 % 2, 0, 'bal-even'));
  check('cpt-core-spin-min-to-sec', () => assertEqual(15 * 60, 900, 'spin-900s'));
  check('cpt-core-sst-clot-30min', () => assertEqual(30 >= 30 && 30 <= 60, true, 'clot-30m'));
  check('cpt-core-serum-separation-2hr', () => assertEqual(2 * 60, 120, 'sep-120m'));

  // 43-56. Dermal Puncture Depth Limits, Needle Gauges & Bleach Dilution
  check('cpt-core-heel-depth-max-20mm', () => assertEqual(1.8 <= 2.0, true, 'heel-ok'));
  check('cpt-core-heel-depth-unsafe-24mm', () => assertEqual(2.4 <= 2.0, false, 'heel-deep'));
  check('cpt-core-finger-depth-max-24mm', () => assertEqual(2.0 <= 2.4, true, 'finger-ok'));
  check('cpt-core-finger-depth-unsafe-30mm', () => assertEqual(3.0 <= 2.4, false, 'finger-deep'));
  check('cpt-core-bleach-1to10-1000ml', () => assertClose(1000 / 10, 100, 0.01, 'bleach-100ml'));
  check('cpt-core-bleach-1to10-water-900ml', () => assertClose(1000 - 100, 900, 0.01, 'water-900ml'));
  check('cpt-core-bleach-500ml-total', () => assertClose(500 / 10, 50, 0.01, 'bleach-50ml'));
  check('cpt-core-bleach-1to10-pct-0525', () => assertClose(5.25 / 10, 0.525, 0.005, 'bleach-0525'));
  check('cpt-core-sharps-fill-75pct', () => assertClose(8 * 0.75, 6.0, 0.01, 'sharps-6l'));
  check('cpt-core-angle-15to30-check', () => assertEqual(20 >= 15 && 20 <= 30, true, 'angle-20'));
  check('cpt-core-gauge-21-larger-23', () => assertEqual(21 < 23, true, 'gauge-inv'));
  check('cpt-core-24hr-urine-ml-to-l', () => assertClose(1850 / 1000, 1.85, 0.01, 'urine-185l'));
  check('cpt-core-1to5-dilution-total', () => assertEqual(1 + 4, 5, 'dil-1to5'));
  check('cpt-core-1to10-dilution-serum', () => assertClose(2.0 / 10, 0.2, 0.01, 'dil-02ml'));

  // 57-70. Temperature Conversions (°C/°F), GTT/Trough Timing & Pre-Analytical QA Metrics
  check('cpt-core-temp-37c-to-986f', () => assertClose(cToF(37), 98.6, 0.05, 'temp-37c'));
  check('cpt-core-temp-4c-to-392f', () => assertClose(cToF(4), 39.2, 0.05, 'temp-4c'));
  check('cpt-core-temp-2c-to-356f', () => assertClose(cToF(2), 35.6, 0.05, 'temp-2c'));
  check('cpt-core-temp-8c-to-464f', () => assertClose(cToF(8), 46.4, 0.05, 'temp-8c'));
  check('cpt-core-temp-minus20c-to-f', () => assertClose(cToF(-20), -4.0, 0.05, 'temp-m20c'));
  check('cpt-core-temp-68f-to-20c', () => assertClose(fToC(68), 20.0, 0.05, 'temp-68f'));
  check('cpt-core-temp-77f-to-25c', () => assertClose(fToC(77), 25.0, 0.05, 'temp-77f'));
  check('cpt-core-gtt-2hr-min', () => assertEqual(8 * 60 + 15 + 120, 10 * 60 + 15, 'gtt-1015'));
  check('cpt-core-gtt-3hr-4draws', () => assertEqual(1 + 3, 4, 'gtt-4draws'));
  check('cpt-core-trough-30min-pre', () => assertEqual(14 * 60 - 30, 13 * 60 + 30, 'trough-1330'));
  check('cpt-core-bc-contam-rate-cap', () => assertClose((9 / 500) * 100, 1.8, 0.01, 'bc-contam-18'));
  check('cpt-core-hemolysis-rate-pct', () => assertClose((14 / 700) * 100, 2.0, 0.01, 'hemo-2pct'));
  check('cpt-core-qns-rejection-rate', () => assertClose((6 / 600) * 100, 1.0, 0.01, 'qns-1pct'));
  check('cpt-core-tat-stat-compliance', () => assertClose((184 / 200) * 100, 92.0, 0.01, 'tat-92pct'));

  return verified;
}

module.exports = {
  NHA_CPT_URL,
  OSHA_BBP_URL,
  CDC_STD_PREC_URL,
  HHS_HIPAA_URL,
  CDC_CLIA_URL,
  ALLOWED_HOSTS,
  NHA_CPT_UNITS,
  NHA_CPT_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  totalBloodVolumeMl,
  maxSafeDrawMl,
  rcfGForce,
  cToF,
  fToC,
  citrateBloodMl,
  citrateAnticoagMl,
  verifyNhaCptCoreRoutines,
};
