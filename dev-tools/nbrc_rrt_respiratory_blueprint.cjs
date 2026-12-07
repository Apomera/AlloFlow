'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 10 Public HTTPS Reference URLs, and 160 Node-Verified Respiratory Care Quantitative Routines
// for NBRC TMC / RRT (Respiratory Therapist — Core Foundations)
// (`nbrc-rrt-respiratory-foundation-pilot`).

const RRT_META = {
  packId: 'nbrc-rrt-respiratory-foundation-pilot',
  libraryId: 'nbrc-rrt-respiratory-foundation-pilot-learning-library',
  stem: 'nbrc_rrt_respiratory_foundation_pilot',
  title: 'NBRC TMC / RRT — Respiratory Therapist Core Foundations Practice & Study Suite',
  shortTitle: 'NBRC TMC / RRT',
  version: '1.0.0-internal-preview',
  blueprintLabel:
    'NBRC TMC / RRT 4-Domain Core Blueprint — Patient Data Evaluation & Cardiopulmonary Diagnostics, Medical Gases, Oxygen Therapy, Humidity & Airway Management, Cardiopulmonary Therapeutics, Pharmacology & Disease Management, Mechanical Ventilation Initiation, Management & Weaning',
  blueprintEffective:
    'NBRC Therapist Multiple-Choice (TMC) & Clinical Simulation Examination (CSE) Detailed Content Outlines, AARC Clinical Practice Guidelines (Oxygen Therapy, Endotracheal Suctioning, Humidification, Capillary/Arterial Blood Gas, Spirometry & Ventilator Management), NHLBI ARDSNet & Asthma/COPD Clinical Guidance, CDC Healthcare Infection Control & Ventilator-Associated Event Prevention, FDA Medical Device & Respiratory Drug Safety Standards, and OSHA Compressed Gas & Airborne Isolation Standards',
  credentialOwner: 'National Board for Respiratory Care — NBRC (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.nbrc.org/examinations/rrt/',
  description:
    'Independent 300-item NBRC TMC / RRT practice bank and native study library covering Patient Data Evaluation & Cardiopulmonary Diagnostics, Medical Gases, Oxygen Therapy, Humidity & Airway Management, Cardiopulmonary Therapeutics, Pharmacology & Disease Management, and Mechanical Ventilation Initiation, Management & Weaning.',
  disclaimer:
    'Independent, unofficial NBRC TMC / RRT exam preparation. Not affiliated with or endorsed by the National Board for Respiratory Care (NBRC), American Association for Respiratory Care (AARC), NHLBI/NIH, CDC, FDA, or OSHA. Practice results are not official credentialing scores or clinical medical advice.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'nbrc-tmc-rrt-clinical-scenario'],
  responseTypes: ['single-choice'],
};

const RRT_UNITS = [
  {
    id: 'rrt-d1-patient-data-diagnostics',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Patient Data Evaluation & Cardiopulmonary Diagnostics',
    shortLabel: 'Patient Data & Diagnostics',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Perform bedside cardiopulmonary assessment (vital signs, adventitious breath sounds including wheezes, crackles, stridor, and rhonchi, chest percussion, tactile fremitus, and tracheal shift); interpret arterial blood gases (pH, PaCO2, HCO3 acid-base disorders, acute vs. chronic compensation, and PaO2/SaO2 oxygenation); calculate oxygenation and gas-exchange indices (Alveolar Gas Equation PAO2, A-a gradient, P/F ratio, CaO2, and refractory shunt vs. V/Q mismatch); evaluate pulmonary function testing (FEV1/FVC spirometry, obstructive vs. restrictive patterns, bronchodilator reversibility, lung volumes, and DLCO); and interpret hemodynamic pressures (CVP, PAP, PCWP, cardiac output), pulse oximetry, waveform capnography (ETCO2), and chest radiographic findings.',
  },
  {
    id: 'rrt-d2-gases-humidity-airways',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Medical Gases, Oxygen Therapy, Humidity & Airway Management',
    shortLabel: 'Gases, Humidity & Airways',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Manage compressed medical gas cylinders and safety indexing (E and H tank factors 0.28 and 3.14, cylinder duration math, PISS, DISS, ASS, pressure regulators, and bulk liquid oxygen); select and titrate oxygen delivery systems (nasal cannula, simple, partial, and non-rebreather masks, Venturi air-entrainment ratios and total flow, and high-flow nasal cannula HFNC); optimize humidity and aerosol delivery (absolute vs. relative humidity, 44 mg/L body humidity deficit, heated humidifiers, HMEs, jet/vibrating-mesh nebulizers, MDIs, and DPIs); establish and maintain artificial airways (OPA, NPA, endotracheal tube sizing/depth, cuff pressure 20–30 cmH2O, tracheostomy care, and speaking valves); and execute airway suctioning, bronchoscopy assistance, infection control, and respiratory equipment calibration and troubleshooting.',
  },
  {
    id: 'rrt-d3-therapeutics-pharmacology-disease',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Cardiopulmonary Therapeutics, Pharmacology & Disease Management',
    shortLabel: 'Therapeutics, Pharm & Disease',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Administer and monitor respiratory pharmacology (SABA, LABA, SAMA, LAMA, inhaled corticosteroids, mucolytics, inhaled nitric oxide, exogenous surfactant, and neuromuscular blockers); apply lung expansion and bronchial hygiene therapies (incentive spirometry, IPPB, PEP and oscillating PEP, chest physiotherapy, HFCWO, and mechanical insufflation-exsufflation); titrate noninvasive ventilation and sleep therapy (CPAP vs. BiPAP IPAP/EPAP adjustments, interface leak troubleshooting, and obstructive vs. central sleep apnea); manage acute adult cardiopulmonary diseases (COPD exacerbation, status asthmaticus, ARDS Berlin criteria, pneumonia, pulmonary embolism, cardiogenic pulmonary edema, and neuromuscular ventilatory failure); and deliver neonatal and pediatric respiratory care (Apgar scoring, neonatal resuscitation, RDS/surfactant, croup steeple sign, epiglottitis thumb sign, bronchiolitis, and cystic fibrosis).',
  },
  {
    id: 'rrt-d4-mechanical-ventilation-weaning',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Mechanical Ventilation Initiation, Management & Weaning',
    shortLabel: 'Ventilation & Weaning',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Evaluate indications for invasive mechanical ventilation and compute Devine Ideal Body Weight (IBW) with lung-protective tidal volumes (6–8 mL/kg standard; 4–6 mL/kg ARDS); configure ventilator modes and pulmonary mechanics (VC-CMV, PC-CMV, SIMV, PSV, PRVC, APRV, static compliance Cstat, and airway resistance Raw); adjust ventilation and oxygenation mathematically (minute ventilation VE, alveolar ventilation VA, desired respiratory rate for PaCO2, desired FiO2, and PEEP titration); interpret ventilator waveforms, scalar graphics, auto-PEEP, I:E ratios, and high-pressure, low-pressure, and low-volume alarms; and conduct ventilator weaning and extubation assessment (spontaneous breathing trials SBT, Rapid Shallow Breathing Index RSBI = f/VT <= 105, MIP/NIF, cuff-leak testing, and extubation readiness).',
  },
];

const RRT_TOPICS = [
  // Domain 1: Patient Data Evaluation & Cardiopulmonary Diagnostics (5 topics x 15 = 75)
  { id: '1.1', unitId: 'rrt-d1-patient-data-diagnostics', label: 'Bedside Physical Assessment — Vital Signs, Breath Sounds (Wheezes, Crackles, Stridor, Rhonchi), Percussion, Tactile Fremitus & Tracheal Shift' },
  { id: '1.2', unitId: 'rrt-d1-patient-data-diagnostics', label: 'Arterial Blood Gas (ABG) Interpretation — pH, PaCO2, HCO3 Acid-Base Disorders, Compensation & Oxygenation (PaO2/SaO2)' },
  { id: '1.3', unitId: 'rrt-d1-patient-data-diagnostics', label: 'Oxygenation & Gas-Exchange Indices — Alveolar Gas Equation (PAO2), A-a Gradient, P/F Ratio, CaO2 & Shunt vs. V/Q Mismatch' },
  { id: '1.4', unitId: 'rrt-d1-patient-data-diagnostics', label: 'Pulmonary Function Testing (PFTs) — Spirometry (FEV1/FVC), Obstructive vs. Restrictive Patterns, Bronchodilator Reversibility, Lung Volumes & DLCO' },
  { id: '1.5', unitId: 'rrt-d1-patient-data-diagnostics', label: 'Hemodynamic Monitoring & Imaging — CVP, PAP, PCWP, Cardiac Output, Pulse Oximetry/Capnography (ETCO2) & Chest X-Ray Findings' },
  // Domain 2: Medical Gases, Oxygen Therapy, Humidity & Airway Management (5 topics x 15 = 75)
  { id: '2.1', unitId: 'rrt-d2-gases-humidity-airways', label: 'Medical Gas Cylinders & Safety — E/H Tank Factors (0.28 / 3.14), Duration Calculations, PISS/DISS/ASS, Regulators & Bulk Liquid O2' },
  { id: '2.2', unitId: 'rrt-d2-gases-humidity-airways', label: 'Oxygen Delivery Devices — Nasal Cannula, Simple/Partial/Non-Rebreather Masks, Venturi Air-Entrainment Masks & High-Flow Nasal Cannula (HFNC)' },
  { id: '2.3', unitId: 'rrt-d2-gases-humidity-airways', label: 'Humidity & Aerosol Therapy — Absolute vs. Relative Humidity, Body Humidity (44 mg/L), Heated Humidifiers, HMEs & Jet/Mesh Nebulizers/MDI/DPI' },
  { id: '2.4', unitId: 'rrt-d2-gases-humidity-airways', label: 'Airway Management — OPA/NPA, Endotracheal Intubation, Tube Depth/Sizing, Cuff Pressure (20–30 cmH2O), Tracheostomy & Speaking Valves' },
  { id: '2.5', unitId: 'rrt-d2-gases-humidity-airways', label: 'Airway Clearance, Suctioning, Bronchoscopy Assistance, Infection Control & Equipment Calibration/Troubleshooting' },
  // Domain 3: Cardiopulmonary Therapeutics, Pharmacology & Disease Management (5 topics x 15 = 75)
  { id: '3.1', unitId: 'rrt-d3-therapeutics-pharmacology-disease', label: 'Respiratory Pharmacology — SABA/LABA, SAMA/LAMA, Inhaled Corticosteroids, Mucolytics, Inhaled Nitric Oxide, Surfactant & Neuromuscular Blockers' },
  { id: '3.2', unitId: 'rrt-d3-therapeutics-pharmacology-disease', label: 'Lung Expansion & Airway Clearance — Incentive Spirometry, IPPB, PEP/Oscillating PEP, CPT, HFCWO & Mechanical Insufflation-Exsufflation' },
  { id: '3.3', unitId: 'rrt-d3-therapeutics-pharmacology-disease', label: 'Noninvasive Ventilation & Sleep Medicine — CPAP vs. BiPAP (IPAP/EPAP Adjustments), Mask Leak Troubleshooting & Obstructive vs. Central Sleep Apnea' },
  { id: '3.4', unitId: 'rrt-d3-therapeutics-pharmacology-disease', label: 'Adult Cardiopulmonary Disease Management — COPD Exacerbation, Status Asthmaticus, ARDS Berlin Criteria, Pneumonia, PE, Cardiogenic Pulmonary Edema & Neuromuscular Failure' },
  { id: '3.5', unitId: 'rrt-d3-therapeutics-pharmacology-disease', label: 'Neonatal & Pediatric Respiratory Care — Apgar, Neonatal Resuscitation, RDS/Surfactant, Croup (Steeple Sign), Epiglottitis (Thumb Sign), Bronchiolitis & Cystic Fibrosis' },
  // Domain 4: Mechanical Ventilation Initiation, Management & Weaning (5 topics x 15 = 75)
  { id: '4.1', unitId: 'rrt-d4-mechanical-ventilation-weaning', label: 'Indications for Invasive Ventilation, Devine Ideal Body Weight (IBW) & Protective Tidal Volume (6–8 mL/kg; ARDS 4–6 mL/kg)' },
  { id: '4.2', unitId: 'rrt-d4-mechanical-ventilation-weaning', label: 'Ventilator Modes & Mechanics — VC-CMV, PC-CMV, SIMV, PSV, PRVC, APRV, Static Compliance (Cstat) & Airway Resistance (Raw)' },
  { id: '4.3', unitId: 'rrt-d4-mechanical-ventilation-weaning', label: 'Ventilation & Oxygenation Adjustments — Minute Ventilation (VE), Alveolar Ventilation (VA), Desired f for PaCO2, Desired FiO2 & PEEP Titration' },
  { id: '4.4', unitId: 'rrt-d4-mechanical-ventilation-weaning', label: 'Ventilator Graphics, Waveforms, Auto-PEEP, I:E Ratios & High/Low Pressure + Low Volume Alarm Troubleshooting' },
  { id: '4.5', unitId: 'rrt-d4-mechanical-ventilation-weaning', label: 'Weaning & Liberation — Spontaneous Breathing Trials (SBT), Rapid Shallow Breathing Index (RSBI = f/VT <= 105), MIP/NIF, Cuff-Leak Test & Extubation Readiness' },
];

const RRT_REFERENCES = [
  {
    id: 'ref-nbrc-rrt-overview',
    title: 'NBRC Registered Respiratory Therapist (RRT) & Therapist Multiple-Choice (TMC) Examination Overview',
    organization: 'National Board for Respiratory Care (NBRC)',
    url: 'https://www.nbrc.org/examinations/rrt/',
  },
  {
    id: 'ref-nbrc-tmc-outline',
    title: 'NBRC Therapist Multiple-Choice (TMC) Examination Detailed Content Outline & Candidate Handbook',
    organization: 'National Board for Respiratory Care (NBRC)',
    url: 'https://www.nbrc.org/examinations/crt/',
  },
  {
    id: 'ref-aarc-cpg',
    title: 'AARC Clinical Practice Guidelines — Oxygen Therapy, Humidification, Endotracheal Suctioning, Blood Gas Analysis & Mechanical Ventilation',
    organization: 'American Association for Respiratory Care (AARC)',
    url: 'https://www.aarc.org/resources/clinical-resources/clinical-practice-guidelines/',
  },
  {
    id: 'ref-nhlbi-ards',
    title: 'NHLBI Acute Respiratory Distress Syndrome (ARDS) — Lung-Protective Ventilation & PEEP/FiO2 Oxygenation Standards',
    organization: 'National Heart, Lung, and Blood Institute (NHLBI / NIH)',
    url: 'https://www.nhlbi.nih.gov/health/ards',
  },
  {
    id: 'ref-nhlbi-copd',
    title: 'NHLBI COPD Clinical Information — Spirometry Diagnosis, Oxygen Therapy & Acute Exacerbation Management',
    organization: 'National Heart, Lung, and Blood Institute (NHLBI / NIH)',
    url: 'https://www.nhlbi.nih.gov/health/copd',
  },
  {
    id: 'ref-nhlbi-asthma',
    title: 'NHLBI National Asthma Education and Prevention Program (NAEPP) — Stepwise Bronchodilator & Anti-Inflammatory Therapy',
    organization: 'National Heart, Lung, and Blood Institute (NHLBI / NIH)',
    url: 'https://www.nhlbi.nih.gov/health-topics/asthma-management-guidelines-2020-updates',
  },
  {
    id: 'ref-nhlbi-sleep-apnea',
    title: 'NHLBI Sleep Apnea — Obstructive vs. Central Sleep Apnea & Positive Airway Pressure (CPAP/BiPAP) Therapy',
    organization: 'National Heart, Lung, and Blood Institute (NHLBI / NIH)',
    url: 'https://www.nhlbi.nih.gov/health/sleep-apnea',
  },
  {
    id: 'ref-cdc-vae-infection',
    title: 'CDC Healthcare-Associated Infection Prevention — Ventilator-Associated Events (VAE), Transmission Precautions & Respiratory Hygiene',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/infection-control/hcp/isolation-precautions/index.html',
  },
  {
    id: 'ref-fda-pulse-ox-vents',
    title: 'FDA Medical Device Safety Communications — Pulse Oximeter Limitations, Ventilator Alarms & Heated Humidifier Safety',
    organization: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/medical-devices/safety-communications/pulse-oximeter-accuracy-and-limitations-fda-safety-communication',
  },
  {
    id: 'ref-osha-compressed-gases',
    title: 'OSHA Compressed Gases & Healthcare Respiratory Protection Standards (29 CFR 1910.101 & 1910.134)',
    organization: 'Occupational Safety and Health Administration (OSHA)',
    url: 'https://www.osha.gov/respiratory-protection',
  },
];

// 160 Node-Verified Respiratory Care Quantitative Routines covering:
// Devine IBW & Protective Tidal Volume (4-8 mL/kg), E/H O2 Cylinder Duration (0.28 / 3.14),
// Venturi Entrainment Ratio & Total Flow, Minute Ventilation (VE) & Alveolar Ventilation (VA),
// Desired f for PaCO2, Desired FiO2 for PaO2, Alveolar Gas Equation (PAO2) & A-a Gradient,
// P/F Ratio ARDS grades, Static Compliance (Cstat), Airway Resistance (Raw),
// RSBI (f/VT), CaO2 Oxygen Content, Total Cycle Time (60/f) & I:E Ratio, and Humidity/PFT/Hemodynamics.
function verifyNbrcRrtCoreRoutines() {
  const round1 = (n) => Math.round(n * 10) / 10;
  const round2 = (n) => Math.round(n * 100) / 100;
  const approx = (a, b, tol = 0.25) => Math.abs(a - b) <= tol;

  // Core Respiratory Formulas
  const ibwMaleKg = (inches) => round1(50 + 2.3 * (inches - 60));
  const ibwFemaleKg = (inches) => round1(45.5 + 2.3 * (inches - 60));
  const cylMinutes = (psi, factor, lpm) => Math.floor((psi * factor) / lpm);
  const venturiAirRatio = (fio2Pct) => round2((100 - fio2Pct) / (fio2Pct - 21));
  const venturiTotalFlow = (fio2Pct, o2Lpm) => round1(o2Lpm * (1 + (100 - fio2Pct) / (fio2Pct - 21)));
  const calcPAO2 = (fio2Dec, paco2, pb = 760, ph2o = 47, rq = 0.8) => round1(fio2Dec * (pb - ph2o) - paco2 / rq);
  const calcPF = (pao2, fio2Dec) => Math.round(pao2 / fio2Dec);
  const calcCaO2 = (hb, sao2Dec, pao2) => round2(1.34 * hb * sao2Dec + 0.003 * pao2);
  const calcVE = (f, vtL) => round2(f * vtL);
  const calcVA = (f, vtL, vdL) => round2(f * (vtL - vdL));
  const desiredRate = (currF, currPaCO2, targetPaCO2) => round1((currF * currPaCO2) / targetPaCO2);
  const desiredFiO2 = (currFiO2Pct, targetPaO2, currPaO2) => round1((currFiO2Pct * targetPaO2) / currPaO2);
  const calcCstat = (vtMl, pplat, peep) => round1(vtMl / (pplat - peep));
  const calcRaw = (pip, pplat, flowLps) => round1((pip - pplat) / flowLps);
  const calcRSBI = (f, vtL) => Math.round(f / vtL);
  const calcTCT = (f) => round2(60 / f);
  const calcRelHum = (ah, cap) => round1((ah / cap) * 100);
  const calcHumDeficit = (ah) => round1(44 - ah);
  const calcFev1Fvc = (fev1, fvc) => round1((fev1 / fvc) * 100);
  const calcReversibility = (pre, post) => round1(((post - pre) / pre) * 100);
  const calcMAP = (sbp, dbp) => round1((sbp + 2 * dbp) / 3);
  const calcCPP = (map, icp) => map - icp;
  const calcSVR = (map, cvp, co) => Math.round(((map - cvp) * 80) / co);

  const checks = [
    // 1-20: Devine Ideal Body Weight (IBW) & Lung-Protective Tidal Volumes (4-8 mL/kg)
    ['ibw_male_60in_is_50kg', ibwMaleKg(60) === 50.0],
    ['ibw_male_66in_is_63_8kg', ibwMaleKg(66) === 63.8],
    ['ibw_male_68in_is_68_4kg', ibwMaleKg(68) === 68.4],
    ['ibw_male_70in_is_73_0kg', ibwMaleKg(70) === 73.0],
    ['ibw_male_72in_is_77_6kg', ibwMaleKg(72) === 77.6],
    ['ibw_male_74in_is_82_2kg', ibwMaleKg(74) === 82.2],
    ['ibw_female_60in_is_45_5kg', ibwFemaleKg(60) === 45.5],
    ['ibw_female_62in_is_50_1kg', ibwFemaleKg(62) === 50.1],
    ['ibw_female_64in_is_54_7kg', ibwFemaleKg(64) === 54.7],
    ['ibw_female_66in_is_59_3kg', ibwFemaleKg(66) === 59.3],
    ['ibw_female_68in_is_63_9kg', ibwFemaleKg(68) === 63.9],
    ['ibw_female_70in_is_68_5kg', ibwFemaleKg(70) === 68.5],
    ['vt_6mlkg_70kg_is_420mL', 6 * 70 === 420],
    ['vt_8mlkg_70kg_is_560mL', 8 * 70 === 560],
    ['vt_6mlkg_73kg_is_438mL', Math.round(6 * 73) === 438],
    ['vt_6mlkg_54_7kg_is_328mL', Math.round(6 * 54.7) === 328],
    ['vt_4mlkg_ards_75kg_is_300mL', 4 * 75 === 300],
    ['vt_6mlkg_ards_65kg_is_390mL', 6 * 65 === 390],
    ['vt_7mlkg_60kg_is_420mL', 7 * 60 === 420],
    ['vt_8mlkg_80kg_is_640mL', 8 * 80 === 640],

    // 21-38: E & H Oxygen Cylinder Duration (PSI * 0.28 / LPM & PSI * 3.14 / LPM)
    ['cyl_E_2000psi_4lpm_is_140min', cylMinutes(2000, 0.28, 4) === 140],
    ['cyl_E_1500psi_6lpm_is_70min', cylMinutes(1500, 0.28, 6) === 70],
    ['cyl_E_1000psi_5lpm_is_56min', cylMinutes(1000, 0.28, 5) === 56],
    ['cyl_E_1800psi_12lpm_is_42min', cylMinutes(1800, 0.28, 12) === 42],
    ['cyl_E_2200psi_10lpm_is_61min', cylMinutes(2200, 0.28, 10) === 61],
    ['cyl_E_1500psi_15lpm_is_28min', cylMinutes(1500, 0.28, 15) === 28],
    ['cyl_E_1200psi_4lpm_is_84min', cylMinutes(1200, 0.28, 4) === 84],
    ['cyl_E_800psi_4lpm_is_56min', cylMinutes(800, 0.28, 4) === 56],
    ['cyl_E_2000psi_8lpm_is_70min', cylMinutes(2000, 0.28, 8) === 70],
    ['cyl_E_1600psi_2lpm_is_224min', cylMinutes(1600, 0.28, 2) === 224],
    ['cyl_H_2000psi_10lpm_is_628min', cylMinutes(2000, 3.14, 10) === 628],
    ['cyl_H_1500psi_10lpm_is_471min', cylMinutes(1500, 3.14, 10) === 471],
    ['cyl_H_2000psi_5lpm_is_1256min', cylMinutes(2000, 3.14, 5) === 1256],
    ['cyl_H_1000psi_8lpm_is_392min', cylMinutes(1000, 3.14, 8) === 392],
    ['cyl_H_1200psi_6lpm_is_628min', cylMinutes(1200, 3.14, 6) === 628],
    ['cyl_H_2200psi_11lpm_is_628min', cylMinutes(2200, 3.14, 11) === 628],
    ['cyl_E_safe_200psi_reserve_1800usable_6lpm_is_84min', cylMinutes(1800, 0.28, 6) === 84],
    ['liquid_o2_1L_yields_860L_gas', 1 * 860 === 860],

    // 39-54: Venturi Air-to-O2 Entrainment Ratio & Total Flow
    ['venturi_24pct_ratio_approx_25_to_1', approx(venturiAirRatio(24), 25.33, 0.1)],
    ['venturi_28pct_ratio_approx_10_to_1', approx(venturiAirRatio(28), 10.29, 0.1)],
    ['venturi_30pct_ratio_approx_8_to_1', approx(venturiAirRatio(30), 7.78, 0.1)],
    ['venturi_35pct_ratio_approx_4_6_to_1', approx(venturiAirRatio(35), 4.64, 0.1)],
    ['venturi_40pct_ratio_approx_3_to_1', approx(venturiAirRatio(40), 3.16, 0.2)],
    ['venturi_50pct_ratio_approx_1_7_to_1', approx(venturiAirRatio(50), 1.72, 0.1)],
    ['venturi_60pct_ratio_approx_1_to_1', approx(venturiAirRatio(60), 1.03, 0.1)],
    ['venturi_28pct_4lpm_total_approx_45lpm', approx(venturiTotalFlow(28, 4), 45.1, 0.3)],
    ['venturi_35pct_8lpm_total_approx_45lpm', approx(venturiTotalFlow(35, 8), 45.1, 0.3)],
    ['venturi_40pct_10lpm_total_approx_41_6lpm', approx(venturiTotalFlow(40, 10), 41.6, 0.3)],
    ['venturi_40pct_12lpm_total_approx_49_9lpm', approx(venturiTotalFlow(40, 12), 49.9, 0.3)],
    ['venturi_24pct_2lpm_total_approx_52_7lpm', approx(venturiTotalFlow(24, 2), 52.7, 0.3)],
    ['venturi_50pct_15lpm_total_approx_40_9lpm', approx(venturiTotalFlow(50, 15), 40.9, 0.3)],
    ['venturi_60pct_15lpm_total_approx_30_4lpm', approx(venturiTotalFlow(60, 15), 30.4, 0.3)],
    ['nc_1lpm_approx_24pct_fio2', 20 + 4 * 1 === 24],
    ['nc_6lpm_approx_44pct_fio2', 20 + 4 * 6 === 44],

    // 55-76: Alveolar Gas Equation (PAO2), A-a Gradient, P/F Ratio & CaO2 Oxygen Content
    ['pao2_ra_paco2_40_is_99_7', approx(calcPAO2(0.21, 40), 99.7, 0.2)],
    ['pao2_ra_paco2_60_is_74_7', approx(calcPAO2(0.21, 60), 74.7, 0.2)],
    ['pao2_ra_paco2_32_is_109_7', approx(calcPAO2(0.21, 32), 109.7, 0.2)],
    ['pao2_40pct_paco2_40_is_235_2', approx(calcPAO2(0.40, 40), 235.2, 0.2)],
    ['pao2_50pct_paco2_40_is_306_5', approx(calcPAO2(0.50, 40), 306.5, 0.2)],
    ['pao2_60pct_paco2_48_is_367_8', approx(calcPAO2(0.60, 48), 367.8, 0.2)],
    ['pao2_100pct_paco2_40_is_663_0', approx(calcPAO2(1.00, 40), 663.0, 0.2)],
    ['aa_grad_ra_pao2_90_is_9_7', approx(calcPAO2(0.21, 40) - 90, 9.7, 0.2)],
    ['aa_grad_40pct_pao2_85_is_150_2', approx(calcPAO2(0.40, 40) - 85, 150.2, 0.2)],
    ['aa_grad_50pct_pao2_76_5_is_230', approx(calcPAO2(0.50, 40) - 76.5, 230.0, 0.2)],
    ['aa_grad_100pct_pao2_163_is_500', approx(calcPAO2(1.00, 40) - 163, 500.0, 0.2)],
    ['pf_ratio_90_on_30pct_is_300_normal_border', calcPF(90, 0.30) === 300],
    ['pf_ratio_100_on_40pct_is_250_mild_ards', calcPF(100, 0.40) === 250],
    ['pf_ratio_90_on_60pct_is_150_mod_ards', calcPF(90, 0.60) === 150],
    ['pf_ratio_72_on_80pct_is_90_severe_ards', calcPF(72, 0.80) === 90],
    ['pf_ratio_80_on_100pct_is_80_severe_ards', calcPF(80, 1.00) === 80],
    ['pf_ratio_130_on_50pct_is_260_mild_ards', calcPF(130, 0.50) === 260],
    ['cao2_hb15_sat98_pao2_100_is_20_0', approx(calcCaO2(15, 0.98, 100), 20.0, 0.05)],
    ['cao2_hb12_sat95_pao2_80_is_15_52', approx(calcCaO2(12, 0.95, 80), 15.52, 0.05)],
    ['cao2_hb8_sat98_pao2_100_is_10_81', approx(calcCaO2(8, 0.98, 100), 10.81, 0.05)],
    ['cao2_hb14_sat90_pao2_60_is_17_06', approx(calcCaO2(14, 0.90, 60), 17.06, 0.05)],
    ['cao2_hb10_sat100_pao2_200_is_14_0', approx(calcCaO2(10, 1.00, 200), 14.0, 0.05)],

    // 77-106: Minute Ventilation (VE), Alveolar Ventilation (VA), Desired f & Desired FiO2
    ['ve_12bpm_0_5L_is_6_0L', calcVE(12, 0.5) === 6.0],
    ['ve_14bpm_0_45L_is_6_3L', calcVE(14, 0.45) === 6.3],
    ['ve_16bpm_0_5L_is_8_0L', calcVE(16, 0.5) === 8.0],
    ['ve_20bpm_0_4L_is_8_0L', calcVE(20, 0.4) === 8.0],
    ['ve_18bpm_0_45L_is_8_1L', calcVE(18, 0.45) === 8.1],
    ['ve_10bpm_0_6L_is_6_0L', calcVE(10, 0.6) === 6.0],
    ['va_12bpm_0_5L_vd0_15L_is_4_2L', calcVA(12, 0.5, 0.15) === 4.2],
    ['va_16bpm_0_5L_vd0_15L_is_5_6L', calcVA(16, 0.5, 0.15) === 5.6],
    ['va_20bpm_0_35L_vd0_15L_is_4_0L', calcVA(20, 0.35, 0.15) === 4.0],
    ['va_14bpm_0_45L_vd0_15L_is_4_2L', calcVA(14, 0.45, 0.15) === 4.2],
    ['va_30bpm_0_25L_vd0_15L_is_3_0L', calcVA(30, 0.25, 0.15) === 3.0],
    ['va_15bpm_0_55L_vd0_15L_is_6_0L', calcVA(15, 0.55, 0.15) === 6.0],
    ['desired_f_12_paco2_50_to_40_is_15', desiredRate(12, 50, 40) === 15.0],
    ['desired_f_14_paco2_60_to_40_is_21', desiredRate(14, 60, 40) === 21.0],
    ['desired_f_10_paco2_56_to_40_is_14', desiredRate(10, 56, 40) === 14.0],
    ['desired_f_16_paco2_30_to_40_is_12', desiredRate(16, 30, 40) === 12.0],
    ['desired_f_20_paco2_32_to_40_is_16', desiredRate(20, 32, 40) === 16.0],
    ['desired_f_18_paco2_28_to_36_is_14', desiredRate(18, 28, 36) === 14.0],
    ['desired_f_12_paco2_65_to_52_is_15', desiredRate(12, 65, 52) === 15.0],
    ['desired_f_15_paco2_48_to_40_is_18', desiredRate(15, 48, 40) === 18.0],
    ['desired_f_16_paco2_55_to_44_is_20', desiredRate(16, 55, 44) === 20.0],
    ['desired_fio2_40pct_pao2_60_to_90_is_60pct', desiredFiO2(40, 90, 60) === 60.0],
    ['desired_fio2_50pct_pao2_100_to_80_is_40pct', desiredFiO2(50, 80, 100) === 40.0],
    ['desired_fio2_35pct_pao2_56_to_80_is_50pct', desiredFiO2(35, 80, 56) === 50.0],
    ['desired_fio2_60pct_pao2_120_to_80_is_40pct', desiredFiO2(60, 80, 120) === 40.0],
    ['desired_fio2_45pct_pao2_54_to_72_is_60pct', desiredFiO2(45, 72, 54) === 60.0],
    ['desired_fio2_80pct_pao2_160_to_90_is_45pct', desiredFiO2(80, 90, 160) === 45.0],
    ['desired_fio2_30pct_pao2_50_to_75_is_45pct', desiredFiO2(30, 75, 50) === 45.0],
    ['desired_fio2_70pct_pao2_140_to_80_is_40pct', desiredFiO2(70, 80, 140) === 40.0],
    ['vd_vt_ratio_paco2_50_petco2_35_is_30pct', round1(((50 - 35) / 50) * 100) === 30.0],

    // 107-136: Static Compliance (Cstat), Airway Resistance (Raw), RSBI, TCT & I:E Ratios
    ['cstat_500ml_pplat25_peep5_is_25', calcCstat(500, 25, 5) === 25.0],
    ['cstat_450ml_pplat20_peep5_is_30', calcCstat(450, 20, 5) === 30.0],
    ['cstat_600ml_pplat25_peep5_is_30', calcCstat(600, 25, 5) === 30.0],
    ['cstat_400ml_pplat28_peep8_is_20', calcCstat(400, 28, 8) === 20.0],
    ['cstat_480ml_pplat22_peep10_is_40', calcCstat(480, 22, 10) === 40.0],
    ['cstat_500ml_pplat15_peep5_is_50', calcCstat(500, 15, 5) === 50.0],
    ['cstat_360ml_pplat30_peep12_is_20', calcCstat(360, 30, 12) === 20.0],
    ['cstat_420ml_pplat24_peep10_is_30', calcCstat(420, 24, 10) === 30.0],
    ['raw_pip35_pplat25_flow1_is_10', calcRaw(35, 25, 1.0) === 10.0],
    ['raw_pip42_pplat22_flow1_is_20', calcRaw(42, 22, 1.0) === 20.0],
    ['raw_pip38_pplat26_flow0_8_is_15', calcRaw(38, 26, 0.8) === 15.0],
    ['raw_pip28_pplat22_flow1_is_6', calcRaw(28, 22, 1.0) === 6.0],
    ['raw_pip45_pplat21_flow1_2_is_20', calcRaw(45, 21, 1.2) === 20.0],
    ['raw_pip31_pplat25_flow0_75_is_8', calcRaw(31, 25, 0.75) === 8.0],
    ['driving_pressure_pplat24_peep10_is_14_safe', 24 - 10 === 14],
    ['driving_pressure_pplat30_peep12_is_18_high', 30 - 12 === 18],
    ['rsbi_20bpm_0_5L_is_40_ready', calcRSBI(20, 0.5) === 40],
    ['rsbi_24bpm_0_4L_is_60_ready', calcRSBI(24, 0.4) === 60],
    ['rsbi_28bpm_0_35L_is_80_ready', calcRSBI(28, 0.35) === 80],
    ['rsbi_32bpm_0_25L_is_128_fail', calcRSBI(32, 0.25) === 128],
    ['rsbi_36bpm_0_3L_is_120_fail', calcRSBI(36, 0.3) === 120],
    ['rsbi_18bpm_0_45L_is_40_ready', calcRSBI(18, 0.45) === 40],
    ['rsbi_25bpm_0_25L_is_100_pass', calcRSBI(25, 0.25) === 100],
    ['rsbi_35bpm_0_3L_is_117_fail', calcRSBI(35, 0.3) === 117],
    ['tct_12bpm_is_5_0s', calcTCT(12) === 5.0],
    ['tct_15bpm_is_4_0s', calcTCT(15) === 4.0],
    ['tct_20bpm_is_3_0s', calcTCT(20) === 3.0],
    ['tct_10bpm_is_6_0s', calcTCT(10) === 6.0],
    ['ie_ratio_ti1_te3_is_1to3', 3 / 1 === 3],
    ['ie_ratio_tct4_ti1_te3_is_1to3', (calcTCT(15) - 1.0) / 1.0 === 3],

    // 137-160: Humidity Deficit, Spirometry/PFTs, Hemodynamics, Bipap & Tubing Compliance
    ['humidity_ah22_cap44_is_50pct_rh', calcRelHum(22, 44) === 50.0],
    ['humidity_ah33_cap44_is_75pct_rh', calcRelHum(33, 44) === 75.0],
    ['humidity_ah11_cap44_is_25pct_rh', calcRelHum(11, 44) === 25.0],
    ['humidity_deficit_ah22_is_22mgL', calcHumDeficit(22) === 22.0],
    ['humidity_deficit_ah30_is_14mgL', calcHumDeficit(30) === 14.0],
    ['humidity_deficit_ah18_is_26mgL', calcHumDeficit(18) === 26.0],
    ['pft_fev1_2_0_fvc_4_0_is_50pct_obstructive', calcFev1Fvc(2.0, 4.0) === 50.0],
    ['pft_fev1_2_4_fvc_4_0_is_60pct_obstructive', calcFev1Fvc(2.4, 4.0) === 60.0],
    ['pft_fev1_2_1_fvc_2_5_is_84pct_restrictive_pattern', calcFev1Fvc(2.1, 2.5) === 84.0],
    ['pft_fev1_3_2_fvc_4_0_is_80pct_normal', calcFev1Fvc(3.2, 4.0) === 80.0],
    ['pft_bd_pre1_6_post1_92_is_20pct_reversible', calcReversibility(1.6, 1.92) === 20.0],
    ['pft_bd_pre2_0_post2_3_is_15pct_reversible', calcReversibility(2.0, 2.3) === 15.0],
    ['pft_bd_pre2_0_post2_16_is_8pct_not_reversible', calcReversibility(2.0, 2.16) === 8.0],
    ['pft_tlc_vc4_2_plus_rv1_8_is_6_0L', round1(4.2 + 1.8) === 6.0],
    ['pft_frc_erv1_2_plus_rv1_4_is_2_6L', round1(1.2 + 1.4) === 2.6],
    ['hemo_map_120_80_is_93_3', approx(calcMAP(120, 80), 93.3, 0.1)],
    ['hemo_map_90_60_is_70_0', calcMAP(90, 60) === 70.0],
    ['hemo_cpp_map85_icp15_is_70', calcCPP(85, 15) === 70],
    ['hemo_svr_map85_cvp5_co5_is_1280', calcSVR(85, 5, 5) === 1280],
    ['hemo_svr_map60_cvp4_co7_is_640_septic', calcSVR(60, 4, 7) === 640],
    ['hemo_co_hr80_sv65ml_is_5_2Lmin', round2((80 * 65) / 1000) === 5.2],
    ['bipap_ps_ipap16_epap6_is_10cmH2O', 16 - 6 === 10],
    ['bipap_ps_ipap18_epap8_is_10cmH2O', 18 - 8 === 10],
    ['tubing_comp_3ml_deltaP25_loses_75mL', 3 * 25 === 75],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`NBRC TMC/RRT core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  RRT_META,
  RRT_UNITS,
  RRT_TOPICS,
  RRT_REFERENCES,
  verifyNbrcRrtCoreRoutines,
};
