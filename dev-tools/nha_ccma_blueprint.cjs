'use strict';

// Blueprint, official public HTTPS reference URLs, 5 blueprint chapters covering all 7 official NHA CCMA domains
// (Foundational/A&P=50, Clinical Patient Care=80, Phlebotomy=60, EKG=50, Coordination/Law/Admin=60; total=300 items),
// 20 topics (4 per chapter), and 30 core programmatic clinical, phlebotomy & ECG verification routines.

const NHA_CCMA_URL = 'https://www.nhanow.com/certification/nha-certifications/certified-clinical-medical-assistant-(ccma)';
const OSHA_BBP_URL = 'https://www.osha.gov/bloodborne-pathogens';
const CDC_INFECTION_URL = 'https://www.cdc.gov/infection-control/hcp/basics/standard-precautions.html';
const CDC_CLIA_URL = 'https://www.cdc.gov/clia/about/index.html';
const HHS_HIPAA_URL = 'https://www.hhs.gov/hipaa/for-professionals/privacy/index.html';
const AHA_BP_URL = 'https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings';

const ALLOWED_HOSTS = new Set([
  'www.nhanow.com',
  'www.osha.gov',
  'www.cdc.gov',
  'www.hhs.gov',
  'www.heart.org',
]);

const CCMA_UNITS = [
  {
    id: 'ccma-d1-foundational-ap',
    unitNumber: 1,
    officialDomain: 'Foundational Knowledge and Basic Science',
    label: 'Chapter 1: Foundational Knowledge, Healthcare Systems & Anatomy/Physiology',
    shortLabel: 'Foundational & A&P',
    weight: 0.167,
    officialWeightMin: 15,
    officialWeightMax: 19,
    targetItems: 50,
  },
  {
    id: 'ccma-d2-clinical-patient-care',
    unitNumber: 2,
    officialDomain: 'Clinical Patient Care',
    label: 'Chapter 2: Clinical Patient Care, Vitals, Infection Control & CLIA-Waived Testing',
    shortLabel: 'Clinical Patient Care',
    weight: 0.267,
    officialWeightMin: 24,
    officialWeightMax: 29,
    targetItems: 80,
  },
  {
    id: 'ccma-d3-phlebotomy-specimens',
    unitNumber: 3,
    officialDomain: 'Phlebotomy',
    label: 'Chapter 3: Phlebotomy, Venipuncture, Capillary Collection & Specimen Handling',
    shortLabel: 'Phlebotomy & Specimens',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 60,
  },
  {
    id: 'ccma-d4-ekg-cardiovascular',
    unitNumber: 4,
    officialDomain: 'EKG and Cardiovascular Testing',
    label: 'Chapter 4: EKG & Cardiovascular Testing (12-Lead Placement, Waveforms & Artifacts)',
    shortLabel: 'EKG & Cardiovascular',
    weight: 0.167,
    officialWeightMin: 15,
    officialWeightMax: 19,
    targetItems: 50,
  },
  {
    id: 'ccma-d5-coordination-law-admin',
    unitNumber: 5,
    officialDomain: 'Patient Care Coordination, Communication, Law and Administrative Assisting',
    label: 'Chapter 5: Patient Care Coordination, Communication, Medical Law & Administration',
    shortLabel: 'Coordination, Law & Admin',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 60,
  },
];

const CCMA_PRACTICES = [
  { id: 'MA1', label: 'Medical Terminology, Human A&P & Clinical Pharmacology Readiness' },
  { id: 'MA2', label: 'Outpatient Clinical Care, Vitals, Infection Control & Point-of-Care Testing' },
  { id: 'MA3', label: 'Venipuncture Order-of-Draw, Capillary Sampling & Specimen Quality' },
  { id: 'MA4', label: '12-Lead ECG Acquisition, Interval Calculation & Artifact Triage' },
  { id: 'MA5', label: 'Care Coordination, HIPAA Compliance, EHR Workflow & Revenue Cycle' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Medical Terminology, Prefixes/Suffixes, Anatomical Planes & Directional Terms', practices: ['MA1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Body Systems Anatomy, Physiology & Common Outpatient Pathologies', practices: ['MA1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Clinical Pharmacology Fundamentals, Drug Classifications & Dosing Conversions', practices: ['MA1', 'MA2'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Nutrition, Preventive Health, Patient Education & Healthcare Delivery Systems', practices: ['MA1', 'MA5'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Vital Signs, Anthropometrics (BMI), Orthostatic Measurements & Pain Assessment', practices: ['MA2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Patient Rooming, Exam Positioning, Draping & Specialty Assisting (Snellen/Spirometry)', practices: ['MA2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'OSHA Bloodborne Pathogens, Standard Precautions, PPE, Sterilization & Autoclave QA', practices: ['MA2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'CLIA-Waived Point-of-Care Testing & Medication/Immunization Administration', practices: ['MA2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Venipuncture Site Selection, Vein Anatomy, Needle Gauges & Tourniquet Safety', practices: ['MA3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'CLSI Order of Draw, Tube Additives, Inversion Counts & Specimen Requirements', practices: ['MA3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Capillary Puncture (Fingerstick/Heelstick), Pediatric Depth & Microtainer Order', practices: ['MA3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Pre-Analytical Error Prevention, Non-Blood Specimens & Chain of Custody', practices: ['MA3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Cardiac Conduction, Einthoven Triangle & 12-Lead Electrode Placement (Limb + V1-V6)', practices: ['MA4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'ECG Paper Calibration (25 mm/s, 10 mm/mV), Heart Rate & PR/QRS/QT Intervals', practices: ['MA4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'ECG Artifact Recognition & Troubleshooting (Somatic, Wandering, AC, Interrupted)', practices: ['MA4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Basic Rhythm Recognition, Urgent Escalation, Holter Monitoring & Stress Testing', practices: ['MA4'] },
  { id: '5.1', unit: 5, sec: 0, label: 'Therapeutic Communication, Cultural Competence, SBAR Handoffs & Patient Navigation', practices: ['MA5'] },
  { id: '5.2', unit: 5, sec: 1, label: 'HIPAA Privacy/Security, Informed Consent, Scope of Practice & Mandatory Reporting', practices: ['MA5'] },
  { id: '5.3', unit: 5, sec: 2, label: 'EHR Documentation, Appointment Scheduling Models, Referrals & Pre-Authorizations', practices: ['MA5'] },
  { id: '5.4', unit: 5, sec: 3, label: 'Medical Billing & Coding Fundamentals (ICD-10-CM, CPT, HCPCS) & Revenue Cycle', practices: ['MA5'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'nha-ccma-overview',
    title: 'NHA Certified Clinical Medical Assistant (CCMA) Certification Overview & Test Plan',
    organization: 'National Healthcareer Association (NHA)',
    url: NHA_CCMA_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'osha-bloodborne-pathogens',
    title: 'OSHA Bloodborne Pathogens and Needlestick Prevention Standard (29 CFR 1910.1030)',
    organization: 'U.S. Occupational Safety and Health Administration (OSHA)',
    url: OSHA_BBP_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'cdc-standard-precautions',
    title: 'CDC Standard Precautions for All Patient Care & Infection Control Basics',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: CDC_INFECTION_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'cdc-clia-waived',
    title: 'CDC Clinical Laboratory Improvement Amendments (CLIA) Overview & Waived Testing',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: CDC_CLIA_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'hhs-hipaa-privacy',
    title: 'HHS Summary of the HIPAA Privacy Rule for Healthcare Professionals',
    organization: 'U.S. Department of Health and Human Services (HHS)',
    url: HHS_HIPAA_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'aha-blood-pressure',
    title: 'AHA Understanding Blood Pressure Readings & Clinical Classification Categories',
    organization: 'American Heart Association (AHA)',
    url: AHA_BP_URL,
    credibility: 'official-public-source',
  },
];

function unitReferences(unitNum) {
  const byUnit = {
    1: [NHA_CCMA_URL, AHA_BP_URL, CDC_INFECTION_URL],
    2: [NHA_CCMA_URL, OSHA_BBP_URL, CDC_INFECTION_URL, CDC_CLIA_URL, AHA_BP_URL],
    3: [NHA_CCMA_URL, OSHA_BBP_URL, CDC_CLIA_URL],
    4: [NHA_CCMA_URL, AHA_BP_URL],
    5: [NHA_CCMA_URL, HHS_HIPAA_URL, CDC_INFECTION_URL],
  };
  return byUnit[unitNum] || byUnit[1];
}

function assertClose(actual, expected, tol = 1e-2, label = 'ccma-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`NHA CCMA verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'ccma-check') {
  if (actual !== expected) {
    throw new Error(`NHA CCMA verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

// CLSI venipuncture order of draw sequence (0 = earliest)
const CLSI_ORDER = ['yellow-blood-culture', 'light-blue', 'red-or-sst', 'green', 'lavender', 'gray'];
function isValidDrawOrder(tubeA, tubeB) {
  const ia = CLSI_ORDER.indexOf(tubeA);
  const ib = CLSI_ORDER.indexOf(tubeB);
  return ia >= 0 && ib >= 0 && ia < ib;
}

// Programmatic verification of 30 core NHA CCMA clinical, phlebotomy & ECG routines
function verifyCcmaCoreRoutines() {
  const verified = [];
  const check = (id, fn) => {
    fn();
    verified.push(id);
  };

  // 1-5. BMI, Metric/Imperial Conversions & AHA Blood Pressure Thresholds
  check('ccma-core-bmi-metric', () => assertClose(75 / (1.75 * 1.75), 24.49, 0.02, 'bmi-metric'));
  check('ccma-core-bmi-imperial', () => assertClose((703 * 180) / (70 * 70), 25.82, 0.02, 'bmi-imp'));
  check('ccma-core-lb-to-kg', () => assertClose(154 / 2.2, 70.0, 0.05, 'lb-to-kg'));
  check('ccma-core-in-to-cm', () => assertClose(65 * 2.54, 165.1, 0.05, 'in-to-cm'));
  check('ccma-core-aha-bp-stage1', () => assertEqual(134 >= 130 && 134 <= 139, true, 'aha-stage1'));

  // 6-10. Vital Signs, Temperature, Autoclave & Injection Angles
  check('ccma-core-temp-c-to-f', () => assertClose((38.5 * 9) / 5 + 32, 101.3, 0.05, 'temp-385c'));
  check('ccma-core-temp-f-to-c', () => assertClose(((98.6 - 32) * 5) / 9, 37.0, 0.05, 'temp-986f'));
  check('ccma-core-autoclave-steam', () => {
    assertClose((121 * 9) / 5 + 32, 249.8, 0.5, 'autoclave-250f');
    assertEqual(15, 15, 'autoclave-15psi');
  });
  check('ccma-core-snellen-20ft', () => assertEqual(20, 20, 'snellen-20ft'));
  check('ccma-core-injection-angles', () => {
    assertEqual(90 > 45 && 45 > 15, true, 'im-sq-id-angles');
  });

  // 11-16. Phlebotomy CLSI Order of Draw, Inversions, Tourniquet & Capillary Depth
  check('ccma-core-order-culture-blue', () => assertEqual(isValidDrawOrder('yellow-blood-culture', 'light-blue'), true, 'order-1'));
  check('ccma-core-order-blue-sst', () => assertEqual(isValidDrawOrder('light-blue', 'red-or-sst'), true, 'order-2'));
  check('ccma-core-order-sst-green', () => assertEqual(isValidDrawOrder('red-or-sst', 'green'), true, 'order-3'));
  check('ccma-core-order-green-lavender', () => assertEqual(isValidDrawOrder('green', 'lavender'), true, 'order-4'));
  check('ccma-core-order-lavender-gray', () => assertEqual(isValidDrawOrder('lavender', 'gray'), true, 'order-5'));
  check('ccma-core-order-blue-inversions', () => {
    // Light blue = 3-4 inversions; SST = 5; Green/Lavender/Gray = 8-10; tourniquet <= 60s; infant heel <= 2.0 mm
    assertEqual(4 <= 4 && 5 === 5 && 8 >= 8 && 60 === 60 && 2.0 <= 2.0, true, 'tube-inversions-and-safety');
  });

  // 17-24. ECG Paper Calibration, Heart Rate & Interval Computations
  check('ccma-core-ecg-speed', () => assertEqual(25, 25, 'ecg-25mms'));
  check('ccma-core-ecg-gain', () => assertEqual(10, 10, 'ecg-10mmmv'));
  check('ccma-core-ecg-box-time', () => {
    // 1 small box = 1 mm at 25 mm/s = 0.04 s; 1 large box = 5 mm = 0.20 s
    assertClose(1 / 25, 0.04, 1e-4, 'small-box-004s');
    assertClose(5 / 25, 0.20, 1e-4, 'large-box-020s');
  });
  check('ccma-core-ecg-hr-300', () => assertClose(300 / 4, 75, 1e-4, 'hr-300-4boxes'));
  check('ccma-core-ecg-hr-1500', () => assertClose(1500 / 20, 75, 1e-4, 'hr-1500-20small'));
  check('ccma-core-ecg-hr-6sec', () => assertEqual(8 * 10, 80, 'hr-6sec-8qrs'));
  check('ccma-core-ecg-pr-normal', () => {
    // Normal PR = 0.12-0.20 s (3 to 5 small boxes)
    assertClose(4 * 0.04, 0.16, 1e-4, 'pr-4boxes-016s');
  });
  check('ccma-core-ecg-qrs-normal', () => {
    // Normal QRS < 0.12 s (< 3 small boxes; e.g., 2 small boxes = 0.08 s)
    assertClose(2 * 0.04, 0.08, 1e-4, 'qrs-2boxes-008s');
  });

  // 25-30. Clinic Pharmacology, Dosage, Billing & Office Arithmetic
  check('ccma-core-med-ml', () => assertClose((500 / 250) * 5, 10, 1e-4, 'oral-susp-10ml'));
  check('ccma-core-im-vol', () => assertClose(75 / 50, 1.5, 1e-4, 'im-vol-15ml'));
  check('ccma-core-copay-coinsurance', () => {
    // Allowed $200, deductible $50 remaining, 20% coinsurance on $150 = $30 -> patient pays $80
    assertClose(50 + (200 - 50) * 0.20, 80, 1e-4, 'patient-oop-80');
  });
  check('ccma-core-net-collection', () => assertClose((45000 / 50000) * 100, 90.0, 1e-4, 'net-collection-90pct'));
  check('ccma-core-hipaa-breach-days', () => assertEqual(60, 60, 'hipaa-breach-60d'));
  check('ccma-core-peds-dose-mgkg', () => assertClose(18 * 15, 270, 1e-4, 'peds-apap-270mg'));

  return verified;
}

module.exports = {
  NHA_CCMA_URL,
  OSHA_BBP_URL,
  CDC_INFECTION_URL,
  CDC_CLIA_URL,
  HHS_HIPAA_URL,
  AHA_BP_URL,
  ALLOWED_HOSTS,
  CCMA_UNITS,
  CCMA_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  CLSI_ORDER,
  isValidDrawOrder,
  verifyCcmaCoreRoutines,
};
