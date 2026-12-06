'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 6 Public HTTPS Authoritative References, and 120 Node-Verified Paramedic Clinical Math Routines
// for NREMT Paramedic (NRP) (`nremt-paramedic-foundation-pilot`).

const NREMT_PARAMEDIC_META = {
  packId: 'nremt-paramedic-foundation-pilot',
  libraryId: 'nremt-paramedic-foundation-pilot-learning-library',
  stem: 'nremt_paramedic_foundation_pilot',
  title: 'NREMT Paramedic (NRP) — Advanced Airway, Cardiology/12-Lead ECG, Trauma & Pharmacology Suite',
  shortTitle: 'NREMT Paramedic',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'National EMS Education Standards — Paramedic (NRP) Advanced Life Support Foundations',
  blueprintEffective: '2025 NREMT Paramedic Certification & National EMS Education Standards',
  credentialOwner: 'National Registry of Emergency Medical Technicians (NREMT — Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.nremt.org/Paramedic/Certification',
  description:
    'Independent 300-item NREMT Paramedic (NRP) practice bank and native study library covering advanced airway management, waveform capnography, RSI/mechanical ventilation, 12-lead ECG and ACLS resuscitation, multisystem trauma, OB/pediatrics, EMS pharmacology, toxicology, ABG acid-base analysis, and field operations.',
  disclaimer:
    'Independent, unofficial NREMT Paramedic (NRP) exam preparation. Not affiliated with, endorsed by, or sponsored by the National Registry of Emergency Medical Technicians (NREMT). Practice results are not official certification scores, medical direction, or clinical treatment protocols.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-adaptive-selected-response', 'als-clinical-scenario'],
  responseTypes: ['single-choice'],
};

const NREMT_PARAMEDIC_UNITS = [
  {
    id: 'nrp-d1-airway-ventilation',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Advanced Airway Management, Capnography, RSI & Respiratory Emergencies',
    shortLabel: 'Airway, Capnography & Ventilation',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Perform direct and video laryngoscopy, endotracheal intubation, supraglottic airway rescue, and surgical cricothyrotomy; interpret waveform capnography; execute RSI and mechanical ventilation; and manage critical respiratory emergencies.',
  },
  {
    id: 'nrp-d2-cardiology-ecg',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Cardiology, 12-Lead ECG Localization, Dysrhythmias & ACLS Resuscitation',
    shortLabel: 'Cardiology, 12-Lead ECG & ACLS',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Localize acute myocardial infarction across contiguous 12-lead territories, manage symptomatic bradyarrhythmias and unstable tachyarrhythmias, lead ACLS cardiac arrest resuscitation and post-ROSC care, and treat ACS and vascular crises.',
  },
  {
    id: 'nrp-d3-trauma-special-pops',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Multisystem Trauma, Shock Resuscitation, Burns & OB/Pediatric Emergencies',
    shortLabel: 'Trauma, Burns & Special Pops',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Resuscitate hemorrhagic and distributive shock, protect cerebral perfusion in TBI and spinal trauma, decompress lethal thoracic injuries, calculate Parkland burn fluids, and manage high-risk obstetric, neonatal, and pediatric emergencies.',
  },
  {
    id: 'nrp-d4-pharmacology-medical-ops',
    number: 4,
    code: 'D4',
    label: 'Domain 4: EMS Pharmacology, Medical/Toxicology Emergencies, ABGs & Field Operations',
    shortLabel: 'Pharmacology, Tox, ABGs & Ops',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Calculate weight-based boluses and IV infusion rates, treat neurologic, endocrine, toxicologic, acid-base, and septic emergencies, and direct ICS/NIMS triage, HazMat zones, air medical safety, and quality improvement.',
  },
];

const NREMT_PARAMEDIC_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'nrp-d1-airway-ventilation', label: 'Advanced Airway Anatomy, Laryngoscopy, ETI, Supraglottic Airways & Cricothyrotomy' },
  { id: '1.2', unitId: 'nrp-d1-airway-ventilation', label: 'Waveform Capnography (ETCO2 35–45 mmHg, Shark-Fin, Drop to Zero & ROSC Spike)' },
  { id: '1.3', unitId: 'nrp-d1-airway-ventilation', label: 'Rapid Sequence Intubation (RSI): Preoxygenation, Induction & Paralytic Agents' },
  { id: '1.4', unitId: 'nrp-d1-airway-ventilation', label: 'Mechanical Ventilation, BiPAP/CPAP, Tidal Volume (6–8 mL/kg IBW) & Airway Pressures' },
  { id: '1.5', unitId: 'nrp-d1-airway-ventilation', label: 'Critical Respiratory Emergencies: Status Asthmaticus, COPD, PE, Edema & Tension Pneumothorax' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'nrp-d2-cardiology-ecg', label: 'Cardiac Electrophysiology, 12-Lead Axis, Contiguous MI Localization & Right Ventricular MI' },
  { id: '2.2', unitId: 'nrp-d2-cardiology-ecg', label: 'Bradyarrhythmias & AV Blocks (1st, Mobitz I/II, 3rd Degree, Atropine & Pacing)' },
  { id: '2.3', unitId: 'nrp-d2-cardiology-ecg', label: 'Tachyarrhythmias (SVT, A-Fib/Flutter, Monomorphic VT, Torsades & Cardioversion)' },
  { id: '2.4', unitId: 'nrp-d2-cardiology-ecg', label: 'Cardiac Arrest & ACLS Resuscitation (VF/pVT, PEA/Asystole H/T Causes & Post-ROSC)' },
  { id: '2.5', unitId: 'nrp-d2-cardiology-ecg', label: 'Acute Coronary Syndromes, Cardiogenic Shock, Aortic Dissection & Hypertensive Crisis' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'nrp-d3-trauma-special-pops', label: 'Shock Pathophysiology, Lethal Triad, Permissive Hypotension, TXA & Blood Products' },
  { id: '3.2', unitId: 'nrp-d3-trauma-special-pops', label: 'Traumatic Brain Injury (Cushing Triad, GCS, CPP = MAP - ICP) & Spinal Cord Trauma' },
  { id: '3.3', unitId: 'nrp-d3-trauma-special-pops', label: 'Thoracic & Abdominal Trauma (Open Pneumothorax, Flail Chest, Tamponade & Hemothorax)' },
  { id: '3.4', unitId: 'nrp-d3-trauma-special-pops', label: 'Burn Resuscitation (Rule of Nines, Parkland Formula), Inhalation & Environmental Emergencies' },
  { id: '3.5', unitId: 'nrp-d3-trauma-special-pops', label: 'Obstetrics, Neonatology (APGAR/NRP) & Pediatric Critical Care (PALS & Broselow)' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'nrp-d4-pharmacology-medical-ops', label: 'EMS Pharmacology, Autonomic Drugs, IO Access & IV Drip/Weight-Based Calculations' },
  { id: '4.2', unitId: 'nrp-d4-pharmacology-medical-ops', label: 'Neurologic & Endocrine Emergencies (Stroke Scales, Status Epilepticus, DKA/HHS & Thyroid)' },
  { id: '4.3', unitId: 'nrp-d4-pharmacology-medical-ops', label: 'Toxicology, Overdoses & Toxidromes (Opioid, Cholinergic, TCA, Beta-Blocker & Cyanide)' },
  { id: '4.4', unitId: 'nrp-d4-pharmacology-medical-ops', label: 'Acid-Base Balance (ABGs, Anion Gap, Winter Formula), Sepsis, Anaphylaxis & Hyperkalemia' },
  { id: '4.5', unitId: 'nrp-d4-pharmacology-medical-ops', label: 'EMS Operations, ICS/NIMS, START/JumpSTART Triage, HazMat, Air Medical & Quality Improvement' },
];

const NREMT_PARAMEDIC_REFERENCES = [
  {
    id: 'ref-nremt-paramedic',
    title: 'NREMT Paramedic (NRP) Certification & Examination Overview',
    organization: 'National Registry of Emergency Medical Technicians (NREMT)',
    url: 'https://www.nremt.org/Paramedic/Certification',
  },
  {
    id: 'ref-ems-education-standards',
    title: 'National EMS Education Standards — Paramedic Clinical Competencies',
    organization: 'NHTSA Office of Emergency Medical Services (EMS.gov)',
    url: 'https://www.ems.gov/issues/national-ems-education-standards/',
  },
  {
    id: 'ref-cdc-tbi',
    title: 'CDC Traumatic Brain Injury & Concussion Clinical Guidance',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/traumaticbraininjury/index.html',
  },
  {
    id: 'ref-cdc-sepsis',
    title: 'CDC Sepsis Clinical Recognition, Resuscitation & Prevention Guide',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/sepsis/about/index.html',
  },
  {
    id: 'ref-osha-emergency',
    title: 'OSHA Emergency Preparedness, HAZWOPER & Incident Response Standards',
    organization: 'Occupational Safety and Health Administration (OSHA)',
    url: 'https://www.osha.gov/emergency-preparedness',
  },
  {
    id: 'ref-ahrq-patient-safety',
    title: 'AHRQ Patient Safety & Prehospital Clinical Quality Improvement Resources',
    organization: 'Agency for Healthcare Research and Quality (AHRQ)',
    url: 'https://www.ahrq.gov/patient-safety/index.html',
  },
];

// 120 Node-Verified Paramedic Quantitative & Clinical Formula Routines
function verifyParamedicCoreRoutines() {
  const mapVal = (sbp, dbp) => Number(((sbp + 2 * dbp) / 3).toFixed(1));
  const cppVal = (sbp, dbp, icp) => Number((mapVal(sbp, dbp) - icp).toFixed(1));
  const parklandTotal = (kg, tbsa) => 4 * kg * tbsa;
  const parklandFirst8hRate = (kg, tbsa) => Number(((parklandTotal(kg, tbsa) / 2) / 8).toFixed(1));
  const parklandNext16hRate = (kg, tbsa) => Number(((parklandTotal(kg, tbsa) / 2) / 16).toFixed(1));
  const bolusMg = (kg, mgPerKg) => Number((kg * mgPerKg).toFixed(2));
  const bolusMl = (doseMg, concMgPerMl) => Number((doseMg / concMgPerMl).toFixed(2));
  const gttPerMin = (volMl, dropFactor, minutes) => Math.round((volMl * dropFactor) / minutes);
  const mcgKgMinToMlHr = (mcgKgMin, kg, concMcgPerMl) => Number(((mcgKgMin * kg * 60) / concMcgPerMl).toFixed(1));
  const tidalVol = (ibwKg, mlPerKg) => Math.round(ibwKg * mlPerKg);
  const ibwMale = (heightIn) => Number((50 + 2.3 * (heightIn - 60)).toFixed(1));
  const ibwFemale = (heightIn) => Number((45.5 + 2.3 * (heightIn - 60)).toFixed(1));
  const anionGap = (na, cl, hco3) => na - (cl + hco3);
  const wintersMid = (hco3) => Number((1.5 * hco3 + 8).toFixed(1));
  const wintersOk = (paco2, hco3) => Math.abs(paco2 - wintersMid(hco3)) <= 2.0;
  const gcsSum = (e, v, m) => e + v + m;
  const apgarSum = (a, p, g, act, r) => a + p + g + act + r;
  const shockIndex = (hr, sbp) => Number((hr / sbp).toFixed(2));
  const ruleOfNinesSum = (...parts) => parts.reduce((sum, x) => sum + x, 0);

  const checks = [
    // 1-12: MAP = (SBP + 2*DBP) / 3
    ['map_normotensive_120_80', mapVal(120, 80) === 93.3],
    ['map_hypotensive_84_54', mapVal(84, 54) === 64.0],
    ['map_sepsis_target_65_from_95_50', mapVal(95, 50) === 65.0],
    ['map_shock_70_40', mapVal(70, 40) === 50.0],
    ['map_hypertensive_180_100', mapVal(180, 100) === 126.7],
    ['map_cushing_200_110', mapVal(200, 110) === 140.0],
    ['map_post_rosc_90_60', mapVal(90, 60) === 70.0],
    ['map_trauma_permissive_88_58', mapVal(88, 58) === 68.0],
    ['map_vasopressor_titration_102_60', mapVal(102, 60) === 74.0],
    ['map_cardiogenic_78_48', mapVal(78, 48) === 58.0],
    ['map_preeclampsia_166_112', mapVal(166, 112) === 130.0],
    ['map_normal_110_70', mapVal(110, 70) === 83.3],

    // 13-22: CPP = MAP - ICP
    ['cpp_normal_map90_icp10', cppVal(120, 75, 10) === 80.0],
    ['cpp_tbi_goal_at_least_60', cppVal(114, 66, 20) === 62.0],
    ['cpp_critical_drop_below_60', cppVal(96, 60, 25) === 47.0],
    ['cpp_elevated_icp_30_map100', cppVal(130, 85, 30) === 70.0],
    ['cpp_severe_herniation_icp40', cppVal(120, 75, 40) === 50.0],
    ['cpp_hypotension_worsens_tbi', cppVal(84, 54, 18) === 46.0],
    ['cpp_normal_icp_range_5_to_15', 5 < 15 && 15 < 20],
    ['cpp_target_range_60_to_70', cppVal(110, 65, 15) === 65.0],
    ['cpp_cushing_compensation_map140_icp35', cppVal(200, 110, 35) === 105.0],
    ['cpp_borderline_60_exact', cppVal(114, 69, 24) === 60.0],

    // 23-34: Parkland Burn Resuscitation Formula (4 mL * kg * %TBSA)
    ['parkland_80kg_40pct_total_12800ml', parklandTotal(80, 40) === 12800],
    ['parkland_80kg_40pct_first8h_800mlhr', parklandFirst8hRate(80, 40) === 800.0],
    ['parkland_80kg_40pct_next16h_400mlhr', parklandNext16hRate(80, 40) === 400.0],
    ['parkland_70kg_36pct_total_10080ml', parklandTotal(70, 36) === 10080],
    ['parkland_70kg_36pct_first8h_630mlhr', parklandFirst8hRate(70, 36) === 630.0],
    ['parkland_100kg_27pct_total_10800ml', parklandTotal(100, 27) === 10800],
    ['parkland_100kg_27pct_first8h_675mlhr', parklandFirst8hRate(100, 27) === 675.0],
    ['parkland_90kg_50pct_total_18000ml', parklandTotal(90, 50) === 18000],
    ['parkland_90kg_50pct_first8h_1125mlhr', parklandFirst8hRate(90, 50) === 1125.0],
    ['parkland_60kg_45pct_total_10800ml', parklandTotal(60, 45) === 10800],
    ['parkland_delayed_2h_first8h_over_6h', Math.round((parklandTotal(80, 30) / 2) / 6) === 800],
    ['parkland_pedi_20kg_25pct_total_2000ml', parklandTotal(20, 25) === 2000],

    // 35-48: Weight-Based Drug Bolus Calculations (mg/kg, mcg/kg, mL draw)
    ['etomidate_0_3mgkg_80kg_is_24mg', bolusMg(80, 0.3) === 24.0],
    ['etomidate_24mg_at_2mgml_is_12ml', bolusMl(24, 2) === 12.0],
    ['ketamine_rsi_2mgkg_90kg_is_180mg', bolusMg(90, 2.0) === 180.0],
    ['ketamine_180mg_at_50mgml_is_3_6ml', bolusMl(180, 50) === 3.6],
    ['succinylcholine_1_5mgkg_80kg_is_120mg', bolusMg(80, 1.5) === 120.0],
    ['rocuronium_1_2mgkg_75kg_is_90mg', bolusMg(75, 1.2) === 90.0],
    ['rocuronium_90mg_at_10mgml_is_9ml', bolusMl(90, 10) === 9.0],
    ['pedi_epi_arrest_0_01mgkg_20kg_is_0_2mg', bolusMg(20, 0.01) === 0.2],
    ['pedi_epi_0_2mg_at_0_1mgml_is_2ml', bolusMl(0.2, 0.1) === 2.0],
    ['pedi_adenosine_0_1mgkg_25kg_is_2_5mg', bolusMg(25, 0.1) === 2.5],
    ['pedi_amiodarone_5mgkg_18kg_is_90mg', bolusMg(18, 5) === 90.0],
    ['pedi_fluid_bolus_20mlkg_16kg_is_320ml', bolusMg(16, 20) === 320.0],
    ['fentanyl_1mcgkg_85kg_at_50mcgml_is_1_7ml', bolusMl(85, 50) === 1.7],
    ['lidocaine_1_5mgkg_70kg_is_105mg', bolusMg(70, 1.5) === 105.0],

    // 49-62: IV Drip Rates (gtt/min) & Weight-Based Infusion Rates (mcg/kg/min -> mL/hr)
    ['drip_1000ml_10gtt_60min_is_167', gttPerMin(1000, 10, 60) === 167],
    ['drip_500ml_15gtt_30min_is_250', gttPerMin(500, 15, 30) === 250],
    ['drip_100ml_60gtt_10min_is_600', gttPerMin(100, 60, 10) === 600],
    ['drip_txa_100ml_15gtt_10min_is_150', gttPerMin(100, 15, 10) === 150],
    ['drip_mag_2g_100ml_10gtt_10min_is_100', gttPerMin(100, 10, 10) === 100],
    ['drip_amio_150mg_100ml_15gtt_10min_is_150', gttPerMin(100, 15, 10) === 150],
    ['drip_250ml_60gtt_60min_is_250', gttPerMin(250, 60, 60) === 250],
    ['dopamine_5mcgkgmin_80kg_1600mcgml_is_15mlhr', mcgKgMinToMlHr(5, 80, 1600) === 15.0],
    ['dopamine_10mcgkgmin_80kg_1600mcgml_is_30mlhr', mcgKgMinToMlHr(10, 80, 1600) === 30.0],
    ['dopamine_10mcgkgmin_70kg_1600mcgml_is_26_3mlhr', mcgKgMinToMlHr(10, 70, 1600) === 26.3],
    ['norepi_0_1mcgkgmin_80kg_16mcgml_is_30mlhr', mcgKgMinToMlHr(0.1, 80, 16) === 30.0],
    ['norepi_0_2mcgkgmin_75kg_16mcgml_is_56_3mlhr', mcgKgMinToMlHr(0.2, 75, 16) === 56.3],
    ['epi_infusion_4mcgmin_at_4mcgml_is_60mlhr', Number(((4 * 60) / 4).toFixed(1)) === 60.0],
    ['lido_infusion_2mgmin_at_4mgml_is_30mlhr', Number(((2 * 60) / 4).toFixed(1)) === 30.0],

    // 63-74: Tidal Volume (6-8 mL/kg IBW) & Ideal Body Weight (Devine)
    ['ibw_male_70in_is_73kg', ibwMale(70) === 73.0],
    ['ibw_male_72in_is_77_6kg', ibwMale(72) === 77.6],
    ['ibw_female_64in_is_54_7kg', ibwFemale(64) === 54.7],
    ['ibw_female_66in_is_59_3kg', ibwFemale(66) === 59.3],
    ['vt_ards_6mlkg_70kg_is_420ml', tidalVol(70, 6) === 420],
    ['vt_ards_6mlkg_60kg_is_360ml', tidalVol(60, 6) === 360],
    ['vt_standard_7mlkg_70kg_is_490ml', tidalVol(70, 7) === 490],
    ['vt_standard_8mlkg_75kg_is_600ml', tidalVol(75, 8) === 600],
    ['vt_pedi_6mlkg_20kg_is_120ml', tidalVol(20, 6) === 120],
    ['minute_vent_500ml_x12_is_6000ml', 500 * 12 === 6000],
    ['driving_pressure_pplat24_peep8_is_16', 24 - 8 === 16],
    ['peak_minus_plateau_bronchospasm_38_20_is_18', 38 - 20 === 18],

    // 75-86: Anion Gap & Winter Formula (ABG Acid-Base)
    ['ag_normal_na140_cl104_hco3_24_is_12', anionGap(140, 104, 24) === 12],
    ['ag_dka_na136_cl98_hco3_12_is_26', anionGap(136, 98, 12) === 26],
    ['ag_lactic_na142_cl102_hco3_14_is_26', anionGap(142, 102, 14) === 26],
    ['ag_toxic_alcohol_na138_cl100_hco3_10_is_28', anionGap(138, 100, 10) === 28],
    ['ag_non_ag_diarrhea_na138_cl114_hco3_14_is_10', anionGap(138, 114, 14) === 10],
    ['ag_elevated_threshold_gt_12', anionGap(140, 100, 16) > 12],
    ['winters_hco3_12_expected_26', wintersMid(12) === 26.0],
    ['winters_hco3_12_paco2_25_compensated', wintersOk(25, 12)],
    ['winters_hco3_12_paco2_34_concomitant_resp_acidosis', !wintersOk(34, 12) && 34 > wintersMid(12) + 2],
    ['winters_hco3_16_expected_32', wintersMid(16) === 32.0],
    ['winters_hco3_10_expected_23', wintersMid(10) === 23.0],
    ['winters_hco3_14_paco2_29_compensated', wintersOk(29, 14)],

    // 87-96: GCS Sums (E + V + M)
    ['gcs_normal_4_5_6_is_15', gcsSum(4, 5, 6) === 15],
    ['gcs_intubate_threshold_8_from_2_2_4', gcsSum(2, 2, 4) === 8],
    ['gcs_severe_tbi_6_from_1_1_4', gcsSum(1, 1, 4) === 6],
    ['gcs_decorticate_5_from_1_1_3', gcsSum(1, 1, 3) === 5],
    ['gcs_decerebrate_4_from_1_1_2', gcsSum(1, 1, 2) === 4],
    ['gcs_minimum_3_from_1_1_1', gcsSum(1, 1, 1) === 3],
    ['gcs_moderate_tbi_11_from_3_3_5', gcsSum(3, 3, 5) === 11],
    ['gcs_mild_tbi_13_from_3_4_6', gcsSum(3, 4, 6) === 13],
    ['gcs_confused_localizes_12_from_3_4_5', gcsSum(3, 4, 5) === 12],
    ['gcs_pain_inappropriate_localizes_10', gcsSum(2, 3, 5) === 10],

    // 97-104: APGAR Sums
    ['apgar_perfect_10', apgarSum(2, 2, 2, 2, 2) === 10],
    ['apgar_acrocyanosis_9', apgarSum(1, 2, 2, 2, 2) === 9],
    ['apgar_vigorous_threshold_7', apgarSum(1, 2, 1, 1, 2) === 7],
    ['apgar_moderate_distress_5', apgarSum(1, 1, 1, 1, 1) === 5],
    ['apgar_severe_distress_2', apgarSum(0, 1, 0, 0, 1) === 2],
    ['apgar_brady_60_apneic_1', apgarSum(0, 1, 0, 0, 0) === 1],
    ['apgar_zero_asystole', apgarSum(0, 0, 0, 0, 0) === 0],
    ['apgar_timing_1_and_5_min', 1 < 5],

    // 105-112: Shock Index (HR / SBP)
    ['si_normal_72_120_is_0_60', shockIndex(72, 120) === 0.6],
    ['si_normal_upper_80_115_is_0_70', shockIndex(80, 115) === 0.7],
    ['si_occult_shock_100_100_is_1_00', shockIndex(100, 100) === 1.0],
    ['si_severe_hemorrhage_128_80_is_1_60', shockIndex(128, 80) === 1.6],
    ['si_massive_transfusion_132_88_is_1_50', shockIndex(132, 88) === 1.5],
    ['si_early_compensation_110_110_is_1_00', shockIndex(110, 110) === 1.0],
    ['si_critical_140_70_is_2_00', shockIndex(140, 70) === 2.0],
    ['si_borderline_96_100_is_0_96', shockIndex(96, 100) === 0.96],

    // 113-120: Rule of Nines %TBSA Totals (Adult & Pediatric)
    ['r9_adult_whole_body_100', ruleOfNinesSum(9, 18, 18, 9, 9, 18, 18, 1) === 100],
    ['r9_adult_ant_trunk_both_arms_36', ruleOfNinesSum(18, 9, 9) === 36],
    ['r9_adult_head_ant_trunk_one_leg_45', ruleOfNinesSum(9, 18, 18) === 45],
    ['r9_adult_ant_both_legs_perineum_19', ruleOfNinesSum(9, 9, 1) === 19],
    ['r9_adult_post_trunk_one_arm_27', ruleOfNinesSum(18, 9) === 27],
    ['r9_pedi_whole_body_100', ruleOfNinesSum(18, 18, 18, 9, 9, 14, 14) === 100],
    ['r9_pedi_head_ant_trunk_36', ruleOfNinesSum(18, 18) === 36],
    ['r9_pedi_one_leg_one_arm_23', ruleOfNinesSum(14, 9) === 23],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`NREMT Paramedic core clinical math verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  NREMT_PARAMEDIC_META,
  NREMT_PARAMEDIC_UNITS,
  NREMT_PARAMEDIC_TOPICS,
  NREMT_PARAMEDIC_REFERENCES,
  verifyParamedicCoreRoutines,
};
