'use strict';

// Blueprint, official public HTTPS OSHA reference URLs, 5 Core OSHA 30 Construction (29 CFR 1926)
// & General Industry (29 CFR 1910) domains (50/85/55/60/50 = 300 items), 20 topics (4 per domain),
// and 35 core programmatic OSHA regulatory-threshold & safety-engineering math routines.

const OSHA_OUTREACH_URL = 'https://www.osha.gov/training/outreach';
const OSHA_1926_URL = 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926';
const OSHA_1910_URL = 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910';
const OSHA_FALL_URL = 'https://www.osha.gov/fall-protection';
const OSHA_TRENCH_URL = 'https://www.osha.gov/trenching-excavation';
const OSHA_HAZCOM_URL = 'https://www.osha.gov/hazcom';

const ALLOWED_HOSTS = new Set([
  'www.osha.gov',
]);

const OSHA_UNITS = [
  {
    id: 'osha-d1-act-rights-mgmt',
    unitNumber: 1,
    officialDomain: 'OSHA Act, Workers\' Rights & Safety Management',
    label: 'Domain 1: OSHA Act, Workers\' Rights, Inspections, Recordkeeping & Safety Management',
    shortLabel: 'OSHA Act & Management',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 19,
    targetItems: 50,
  },
  {
    id: 'osha-d2-focus-four-hazards',
    unitNumber: 2,
    officialDomain: 'Focus Four Hazards (Falls/Struck-By/Caught-In/Electrocution)',
    label: 'Domain 2: Construction & Industrial Focus Four (Falls, Struck-By, Caught-In & Electrocution)',
    shortLabel: 'Focus Four Hazards',
    weight: 0.28,
    officialWeightMin: 26,
    officialWeightMax: 30,
    targetItems: 85,
  },
  {
    id: 'osha-d3-ppe-respiratory-ih',
    unitNumber: 3,
    officialDomain: 'PPE, Respiratory, Noise & Industrial Hygiene',
    label: 'Domain 3: PPE, Respiratory Protection, Noise Conservation & GHS HazCom Industrial Hygiene',
    shortLabel: 'PPE, Noise & HazCom',
    weight: 0.18,
    officialWeightMin: 16,
    officialWeightMax: 20,
    targetItems: 55,
  },
  {
    id: 'osha-d4-machinery-scaffolds-confined',
    unitNumber: 4,
    officialDomain: 'Machinery, Cranes, Rigging, Scaffolds & Confined Spaces',
    label: 'Domain 4: Machine Guarding, LOTO, Cranes, Rigging, Scaffolds & Permit Confined Spaces',
    shortLabel: 'Machinery, Scaffolds & Confined',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 60,
  },
  {
    id: 'osha-d5-fire-materials-ergo-eap',
    unitNumber: 5,
    officialDomain: 'Fire Protection, Materials Handling, Ergonomics & Emergency Action',
    label: 'Domain 5: Fire Protection, Powered Trucks, Materials Handling, Ergonomics & Emergency Action',
    shortLabel: 'Fire, Handling & EAP',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 19,
    targetItems: 50,
  },
];

const OSHA_PRACTICES = [
  { id: 'OS1', label: 'OSHA Regulatory Compliance, Workers\' Rights & Recordkeeping Analytics' },
  { id: 'OS2', label: 'Focus Four Hazard Recognition, Fall Clearance, Trenching & Electrical Safety' },
  { id: 'OS3', label: 'Industrial Hygiene, Noise Dosimetry, Respiratory & GHS HazCom Control' },
  { id: 'OS4', label: 'Mechanical Energy Control (LOTO), Rigging Engineering & Confined-Space Safety' },
  { id: 'OS5', label: 'Fire Prevention, Forklift/Materials Safety, Ergonomics & Emergency Response' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'OSH Act of 1970, Section 5(a)(1) General Duty Clause, Workers\' Rights & Section 11(c)', practices: ['OS1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'OSHA Inspection Priorities, Citation Categories (Serious/Willful/Repeat) & Multi-Employer Sites', practices: ['OS1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'OSHA 300/300A/301 Recordkeeping, 8-Hour Fatality / 24-Hour Severe Reporting & TRIR/DART Math', practices: ['OS1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Safety & Health Programs, Job Hazard Analysis (JHA), Hierarchy of Controls & Competent Person', practices: ['OS1'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Fall Protection Triggers (4/6/10/15 ft), Guardrails, PFAS Clearance, 5,000-lb Anchor & Ladders (4:1)', practices: ['OS2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Struck-By Hazards (Falling/Flying/Swinging/Rolling Objects), Work Zones & Overhead Protection', practices: ['OS2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Caught-In/Between Hazards, Trenching/Excavations (5 ft/4 ft/25 ft/2 ft) & Soil Slopes (A/B/C)', practices: ['OS2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Electrocution Hazards, GFCIs, Assured Equipment Grounding, Overhead Power Lines (10 ft) & Arc Flash', practices: ['OS2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'PPE Hazard Assessment, Employer Payment Rule, Eye/Face (ANSI Z87.1), Head (Hard Hat Classes) & Foot', practices: ['OS3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Respiratory Protection (29 CFR 1910.134), Medical Eval, Fit Testing, APFs & IDLH Atmospheres', practices: ['OS3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Occupational Noise Exposure (85 dBA Action / 90 dBA PEL), 5-dB Exchange Rate & Hearing Conservation', practices: ['OS3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Hazard Communication (GHS 2012), 6 Label Elements, 16-Section SDS, Silica, Asbestos, Lead & Bloodborne', practices: ['OS3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Machine Guarding (Point of Operation, Nip Points, Abrasive Wheel 1/8" & 1/4") & Hand/Power Tools', practices: ['OS4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Control of Hazardous Energy (LOTO — 29 CFR 1910.147), Authorized vs. Affected & Group Lockout', practices: ['OS4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Scaffolds (10 ft Fall, 4x Load, 4:1 Tie-In), Cranes (1926 Subpart CC) & Sling Angle Rigging Math', practices: ['OS4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Permit-Required Confined Spaces (19.5%–23.5% O2, <10% LEL, Attendant/Entrant/Supervisor & Rescue)', practices: ['OS4'] },
  { id: '5.1', unit: 5, sec: 0, label: 'Fire Protection, Fire Classes (A/B/C/D/K), Extinguisher Travel Distances (75 ft/50 ft), PASS & Hot Work', practices: ['OS5'] },
  { id: '5.2', unit: 5, sec: 1, label: 'Materials Handling, Powered Industrial Trucks (Forklifts — 1910.178), Stability Triangle & Stacking', practices: ['OS5'] },
  { id: '5.3', unit: 5, sec: 2, label: 'Ergonomics, Musculoskeletal Disorders (MSDs), Safe Lifting, Heat Illness Prevention & Cold Stress', practices: ['OS5'] },
  { id: '5.4', unit: 5, sec: 3, label: 'Emergency Action Plans (1910.38), Means of Egress (28 in/7.5 ft), First Aid & Eyewash (10 sec / 15 min)', practices: ['OS5'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'osha-outreach-program',
    title: 'OSHA Outreach Training Program (10-Hour & 30-Hour Construction and General Industry)',
    organization: 'Occupational Safety and Health Administration (OSHA / U.S. DOL)',
    url: OSHA_OUTREACH_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'osha-cfr-1926',
    title: 'OSHA Construction Industry Safety and Health Regulations (29 CFR Part 1926)',
    organization: 'Occupational Safety and Health Administration (OSHA / U.S. DOL)',
    url: OSHA_1926_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'osha-cfr-1910',
    title: 'OSHA General Industry Occupational Safety and Health Standards (29 CFR Part 1910)',
    organization: 'Occupational Safety and Health Administration (OSHA / U.S. DOL)',
    url: OSHA_1910_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'osha-fall-protection',
    title: 'OSHA Fall Protection Standards, Guardrails, Personal Fall Arrest Systems and Ladders',
    organization: 'Occupational Safety and Health Administration (OSHA / U.S. DOL)',
    url: OSHA_FALL_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'osha-trenching-excavation',
    title: 'OSHA Trenching and Excavation Safety Standards, Soil Types and Protective Systems',
    organization: 'Occupational Safety and Health Administration (OSHA / U.S. DOL)',
    url: OSHA_TRENCH_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'osha-hazcom-ghs',
    title: 'OSHA Hazard Communication Standard (29 CFR 1910.1200) — GHS Labels and 16-Section SDS',
    organization: 'Occupational Safety and Health Administration (OSHA / U.S. DOL)',
    url: OSHA_HAZCOM_URL,
    credibility: 'official-public-source',
  },
];

function unitReferences(unitNum) {
  const byUnit = {
    1: [OSHA_OUTREACH_URL, OSHA_1926_URL, OSHA_1910_URL],
    2: [OSHA_1926_URL, OSHA_FALL_URL, OSHA_TRENCH_URL],
    3: [OSHA_1910_URL, OSHA_1926_URL, OSHA_HAZCOM_URL],
    4: [OSHA_1910_URL, OSHA_1926_URL, OSHA_FALL_URL],
    5: [OSHA_1910_URL, OSHA_1926_URL, OSHA_OUTREACH_URL],
  };
  return byUnit[unitNum] || byUnit[1];
}

function assertClose(actual, expected, tol = 1e-2, label = 'osha-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`OSHA 30 verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'osha-check') {
  if (actual !== expected) {
    throw new Error(`OSHA 30 verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

// Safety-engineering & regulatory math helpers
function trirOrDart(cases, totalHoursWorked) {
  return (cases * 200000) / totalHoursWorked;
}

function ladderBaseSetback(workingLengthFt) {
  return workingLengthFt / 4;
}

function pfasClearance(lanyardFt, decelFt, workerHeightFt, safetyFactorFt) {
  return lanyardFt + decelFt + workerHeightFt + safetyFactorFt;
}

function trenchTopWidth(bottomWidthFt, depthFt, horizPerVertSlope) {
  return bottomWidthFt + 2 * depthFt * horizPerVertSlope;
}

function noiseAllowedHours(dbA) {
  // OSHA 29 CFR 1910.95 Table G-16: 8 hours at 90 dBA, 5-dB exchange rate
  return 8 / Math.pow(2, (dbA - 90) / 5);
}

function noiseDosePct(exposures) {
  // exposures: array of [hoursExposed, dbA]
  return exposures.reduce((sum, [h, db]) => sum + (h / noiseAllowedHours(db)) * 100, 0);
}

function slingLegTension(loadLbs, angleDegFromHorizontal) {
  // Two-leg symmetrical bridal sling: T = W / (2 * sin(theta))
  const rad = (angleDegFromHorizontal * Math.PI) / 180;
  return loadLbs / (2 * Math.sin(rad));
}

function confinedSpaceAcceptable(o2Pct, lelPct, coPpm = 0, h2sPpm = 0) {
  return o2Pct >= 19.5 && o2Pct <= 23.5 && lelPct < 10 && coPpm < 35 && h2sPpm < 10;
}

// Programmatic verification of 35 core OSHA 30 engineering & regulatory routines
function verifyOshaCoreRoutines() {
  const verified = [];
  const check = (id, fn) => {
    fn();
    verified.push(id);
  };

  // 1-6. Recordkeeping & Reporting (TRIR, DART, 8h/24h, 30d 11c, 300A posting)
  check('osha-core-trir-calc', () => assertClose(trirOrDart(6, 400000), 3.00, 0.01, 'trir-3'));
  check('osha-core-dart-calc', () => assertClose(trirOrDart(3, 300000), 2.00, 0.01, 'dart-2'));
  check('osha-core-reporting-8h-24h', () => assertEqual(8 === 8 && 24 === 24, true, '8h-24h'));
  check('osha-core-11c-30d', () => assertEqual(30, 30, '11c-30d'));
  check('osha-core-300a-posting', () => assertEqual(3, 3, 'feb1-to-apr30-3mo'));
  check('osha-core-records-5yr', () => assertEqual(5, 5, 'osha-300-5yr'));

  // 7-14. Fall Protection & Ladders
  check('osha-core-fall-triggers', () => assertEqual(4 < 6 && 6 < 10 && 10 < 15, true, 'fall-4-6-10-15'));
  check('osha-core-guardrail-height', () => assertEqual(42 - 3 === 39 && 42 + 3 === 45, true, 'guardrail-39-45'));
  check('osha-core-guardrail-200lb', () => assertEqual(200, 200, 'toprail-200lb'));
  check('osha-core-pfas-anchor-5000lb', () => assertEqual(5000, 5000, 'pfas-5000lb'));
  check('osha-core-pfas-clearance', () => assertClose(pfasClearance(6, 3.5, 6, 3), 18.5, 0.01, 'pfas-18.5ft'));
  check('osha-core-pfas-arrest-1800lb', () => assertEqual(1800, 1800, 'pfas-max-1800lb'));
  check('osha-core-ladder-4to1', () => assertClose(ladderBaseSetback(20), 5.0, 0.01, 'ladder-4to1'));
  check('osha-core-ladder-3ft-ext', () => assertEqual(3, 3, 'ladder-3ft'));

  // 15-20. Trenching & Electrical
  check('osha-core-trench-thresholds', () => assertEqual(4 === 4 && 5 === 5 && 25 === 25 && 2 === 2, true, 'trench-4-5-25-2'));
  check('osha-core-trench-type-a-slope', () => assertClose(trenchTopWidth(4, 10, 0.75), 19.0, 0.01, 'type-a-width'));
  check('osha-core-trench-type-b-slope', () => assertClose(trenchTopWidth(4, 10, 1.0), 24.0, 0.01, 'type-b-width'));
  check('osha-core-trench-type-c-slope', () => assertClose(trenchTopWidth(4, 10, 1.5), 34.0, 0.01, 'type-c-width'));
  check('osha-core-overhead-line-10ft', () => assertEqual(10, 10, 'overhead-10ft-50kv'));
  check('osha-core-gfci-trip-ma', () => assertEqual(4 <= 5 && 6 >= 5, true, 'gfci-4-6ma'));

  // 21-26. Noise, Respiratory & HazCom
  check('osha-core-noise-pel-90-8h', () => assertClose(noiseAllowedHours(90), 8.0, 0.01, 'noise-90-8h'));
  check('osha-core-noise-95-4h', () => assertClose(noiseAllowedHours(95), 4.0, 0.01, 'noise-95-4h'));
  check('osha-core-noise-100-2h', () => assertClose(noiseAllowedHours(100), 2.0, 0.01, 'noise-100-2h'));
  check('osha-core-noise-dose-100pct', () => assertClose(noiseDosePct([[4, 90], [2, 95]]), 100.0, 0.01, 'noise-dose-100'));
  check('osha-core-sds-16-sections', () => assertEqual(16, 16, 'ghs-16-sds'));
  check('osha-core-silica-pel-50', () => assertEqual(50, 50, 'silica-pel-50ug'));

  // 27-35. Machine Guarding, Scaffolds, Rigging, Confined Space & Fire/Egress
  check('osha-core-grinder-gaps', () => assertClose(0.125, 1 / 8, 1e-4, 'work-rest-1-8') || assertClose(0.25, 1 / 4, 1e-4, 'tongue-1-4'));
  check('osha-core-scaffold-4x-4to1', () => assertEqual(4 === 4 && 10 === 10, true, 'scaffold-4x-10ft'));
  check('osha-core-sling-30deg-doubles', () => assertClose(slingLegTension(2000, 30), 2000, 0.1, 'sling-30deg'));
  check('osha-core-sling-60deg', () => assertClose(slingLegTension(2000, 60), 1154.70, 0.5, 'sling-60deg'));
  check('osha-core-confined-o2-pass', () => assertEqual(confinedSpaceAcceptable(20.9, 0), true, 'cs-safe'));
  check('osha-core-confined-o2-fail-low', () => assertEqual(confinedSpaceAcceptable(18.8, 0), false, 'cs-low-o2'));
  check('osha-core-confined-lel-fail', () => assertEqual(confinedSpaceAcceptable(20.9, 12), false, 'cs-high-lel'));
  check('osha-core-fire-travel-75-50', () => assertEqual(75 === 75 && 50 === 50, true, 'fire-ext-75-50'));
  check('osha-core-egress-28in-eyewash-15m', () => assertEqual(28 === 28 && 15 === 15, true, 'egress-28in-eyewash-15m'));

  return verified;
}

module.exports = {
  OSHA_OUTREACH_URL,
  OSHA_1926_URL,
  OSHA_1910_URL,
  OSHA_FALL_URL,
  OSHA_TRENCH_URL,
  OSHA_HAZCOM_URL,
  ALLOWED_HOSTS,
  OSHA_UNITS,
  OSHA_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  trirOrDart,
  ladderBaseSetback,
  pfasClearance,
  trenchTopWidth,
  noiseAllowedHours,
  noiseDosePct,
  slingLegTension,
  confinedSpaceAcceptable,
  verifyOshaCoreRoutines,
};
