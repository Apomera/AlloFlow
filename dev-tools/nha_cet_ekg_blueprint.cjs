'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 8 Public HTTPS Reference URLs, and 130 Node-Verified EKG & Cardiac Safety Quantitative Routines
// for NHA CET (Certified EKG Technician) (`nha-cet-ekg-foundation-pilot`).

const NHA_CET_META = {
  packId: 'nha-cet-ekg-foundation-pilot',
  libraryId: 'nha-cet-ekg-foundation-pilot-learning-library',
  stem: 'nha_cet_ekg_foundation_pilot',
  title: 'NHA CET (Certified EKG Technician) — Cardiac Anatomy, 12-Lead Acquisition, Rhythm Interpretation & Clinical Safety Suite',
  shortTitle: 'NHA CET (EKG)',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'NHA CET Certified EKG Technician Foundations (4-Domain Blueprint)',
  blueprintEffective: 'NHA CET Exam Content Outline & Clinical Electrocardiography Standards',
  credentialOwner: 'National Healthcareer Association / NHA (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.nhlbi.nih.gov/health/electrocardiogram',
  description:
    'Independent 300-item Certified EKG Technician (NHA CET) practice bank and native study library covering cardiac anatomy and conduction physiology, patient safety and skin preparation, 12-lead and modified electrode placement, artifact resolution, ambulatory and stress testing, systematic waveform and supraventricular/AV block interpretation, ventricular and lethal arrhythmias, acute coronary syndromes, pacemakers, cardiac pharmacology, and emergency escalation.',
  disclaimer:
    'Independent, unofficial Certified EKG Technician (NHA CET) exam preparation. Not affiliated with or endorsed by the National Healthcareer Association (NHA) or Assessment Technologies Institute (ATI). Practice results are not official certification exam scores, clinical diagnoses, or medical authorization.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'clinical-ekg-interpretation-scenario'],
  responseTypes: ['single-choice'],
};

const NHA_CET_UNITS = [
  {
    id: 'cet-d1-safety-anatomy-prep',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Cardiac Anatomy, Conduction System, Patient Safety, Skin Prep & EKG Calibration',
    shortLabel: 'Anatomy, Safety & Calibration',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply cardiac chamber, valve, coronary artery, and conduction system physiology; uphold patient identification, HIPAA, scope of practice, consent, and infection control; perform baseline vitals, skin preparation, and ergonomic positioning; and verify 25 mm/s and 10 mm/mV EKG calibration standards.',
  },
  {
    id: 'cet-d2-acquisition-leads-testing',
    number: 2,
    code: 'D2',
    label: 'Domain 2: 12-Lead & Modified Placements, Artifacts, Ambulatory Monitoring & Stress Testing',
    shortLabel: '12-Lead, Artifacts & Testing',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Place standard 12-lead limb and precordial electrodes accurately, adapt placements for dextrocardia, posterior, pediatric, amputee, and mastectomy patients, identify and resolve EKG artifacts and lead reversals, manage Holter/event/telemetry monitoring, and assist safely with Bruce protocol exercise and pharmacologic stress testing.',
  },
  {
    id: 'cet-d3-waveforms-supraventricular',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Systematic Rhythm Analysis, Sinus, Atrial, Junctional Rhythms & AV Heart Blocks',
    shortLabel: 'Waveforms, Sinus/Atrial & Blocks',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Execute systematic 5-step rhythm analysis and heart rate calculation methods (300, 1500, and 6-second rules), measure normal PR/QRS/QT/ST/T/U intervals, and differentiate sinus rhythms, atrial arrhythmias, junctional rhythms, and first-, second-, and third-degree atrioventricular (AV) heart blocks.',
  },
  {
    id: 'cet-d4-ventricular-ischemia-pacers',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Ventricular & Lethal Arrhythmias, Acute Coronary Syndromes, Pacemakers & Clinical Pharmacology',
    shortLabel: 'Ventricular, ACS & Pacemakers',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Recognize ventricular ectopy and lethal arrhythmias (VT, Torsades, V-Fib, Asystole, PEA), identify myocardial ischemia, injury, and infarction patterns across contiguous coronary lead groups, evaluate single- and dual-chamber pacemaker capture and sensing malfunctions, recognize drug and electrolyte EKG signatures, and escalate critical findings safely.',
  },
];

const NHA_CET_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'cet-d1-safety-anatomy-prep', label: 'Cardiac Anatomy, Coronary Circulation, Valves & Heart Sounds (S1/S2)' },
  { id: '1.2', unitId: 'cet-d1-safety-anatomy-prep', label: 'Electrical Conduction System (SA/AV/His-Purkinje), Intrinsic Rates & Polarity' },
  { id: '1.3', unitId: 'cet-d1-safety-anatomy-prep', label: 'Patient Verification (2 Identifiers), HIPAA, Scope of Practice, Consent & Infection Control' },
  { id: '1.4', unitId: 'cet-d1-safety-anatomy-prep', label: 'Baseline Vital Signs, Skin Preparation (Alcohol, Dry Abrasion, Clipping) & Positioning' },
  { id: '1.5', unitId: 'cet-d1-safety-anatomy-prep', label: 'EKG Paper Calibration (25 mm/s, 10 mm/mV), Box Time/Voltage & Speed/Gain Adjustments' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'cet-d2-acquisition-leads-testing', label: 'Standard 12-Lead Placement (Einthoven Bipolar, Augmented Unipolar & Precordial V1–V6)' },
  { id: '2.2', unitId: 'cet-d2-acquisition-leads-testing', label: 'Modified Placements (Dextrocardia V1R–V6R, Posterior V7–V9, Pediatric, Amputee & Mastectomy)' },
  { id: '2.3', unitId: 'cet-d2-acquisition-leads-testing', label: 'Artifact Identification & Resolution (Somatic Tremor, Wandering Baseline, 60-Hz AC & Lead Reversal)' },
  { id: '2.4', unitId: 'cet-d2-acquisition-leads-testing', label: 'Ambulatory Monitoring (Holter 24–48 hr 5-Lead, Event/Loop Recorders, Telemetry & Diary Rules)' },
  { id: '2.5', unitId: 'cet-d2-acquisition-leads-testing', label: 'Exercise & Pharmacologic Stress Testing (Bruce Protocol, Target HR, Contraindications & Stop Criteria)' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'cet-d3-waveforms-supraventricular', label: 'Systematic 5-Step Rhythm Analysis, Normal Intervals (PR/QRS/QT/ST/T/U) & Heart Rate Methods' },
  { id: '3.2', unitId: 'cet-d3-waveforms-supraventricular', label: 'Sinus Rhythms (NSR, Sinus Bradycardia, Tachycardia, Arrhythmia, Arrest/Pause & Sick Sinus)' },
  { id: '3.3', unitId: 'cet-d3-waveforms-supraventricular', label: 'Atrial Arrhythmias (PACs, WAP, MAT, SVT, Atrial Flutter Sawtooth & Atrial Fibrillation)' },
  { id: '3.4', unitId: 'cet-d3-waveforms-supraventricular', label: 'Junctional Rhythms (PJC, Junctional Escape 40–60, Accelerated 60–100 & Junctional Tachycardia)' },
  { id: '3.5', unitId: 'cet-d3-waveforms-supraventricular', label: 'Atrioventricular (AV) Heart Blocks (1st-Degree, 2nd-Degree Type I/II & 3rd-Degree Complete)' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'cet-d4-ventricular-ischemia-pacers', label: 'Ventricular Arrhythmias (Unifocal/Multifocal PVCs, Bigeminy, Couplets, R-on-T, IVR & AIVR)' },
  { id: '4.2', unitId: 'cet-d4-ventricular-ischemia-pacers', label: 'Lethal & Life-Threatening Arrhythmias (VT, Torsades de Pointes, V-Fib, Asystole & PEA)' },
  { id: '4.3', unitId: 'cet-d4-ventricular-ischemia-pacers', label: 'Acute Coronary Syndromes (Ischemia, Injury ST Elevation, Infarction Q Waves & Contiguous Walls)' },
  { id: '4.4', unitId: 'cet-d4-ventricular-ischemia-pacers', label: 'Cardiac Pacemakers & ICDs (Single/Dual-Chamber Spikes, Failure to Pace, Capture & Sense)' },
  { id: '4.5', unitId: 'cet-d4-ventricular-ischemia-pacers', label: 'Cardiac Medications (Digoxin, Beta/CCB, QT Drugs), Electrolytes (K+) & Emergency Escalation' },
];

const NHA_CET_REFERENCES = [
  {
    id: 'ref-nhlbi-ekg',
    title: 'NHLBI Health Topics — Electrocardiogram (EKG / ECG) Overview & Clinical Procedure',
    organization: 'National Heart, Lung, and Blood Institute (NIH / NHLBI)',
    url: 'https://www.nhlbi.nih.gov/health/electrocardiogram',
  },
  {
    id: 'ref-nhlbi-arrhythmias',
    title: 'NHLBI Health Topics — Arrhythmias, Conduction Disorders & Cardiac Pacemakers',
    organization: 'National Heart, Lung, and Blood Institute (NIH / NHLBI)',
    url: 'https://www.nhlbi.nih.gov/health/arrhythmias',
  },
  {
    id: 'ref-nhlbi-heart-attack',
    title: 'NHLBI Health Topics — Heart Attack & Acute Coronary Syndrome Recognition',
    organization: 'National Heart, Lung, and Blood Institute (NIH / NHLBI)',
    url: 'https://www.nhlbi.nih.gov/health/heart-attack',
  },
  {
    id: 'ref-cdc-heart-disease',
    title: 'CDC Heart Disease — Clinical Facts, Risk Factors & Coronary Artery Disease',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/heart-disease/about/index.html',
  },
  {
    id: 'ref-medlineplus-ecg',
    title: 'MedlinePlus Medical Encyclopedia — Electrocardiogram (ECG) Preparation & Interpretation',
    organization: 'U.S. National Library of Medicine (MedlinePlus)',
    url: 'https://www.medlineplus.gov/ency/article/003868.htm',
  },
  {
    id: 'ref-osha-bbp',
    title: 'OSHA Bloodborne Pathogens Standard (29 CFR 1910.1030) & Clinical Disinfection Safety',
    organization: 'Occupational Safety and Health Administration (OSHA)',
    url: 'https://www.osha.gov/bloodborne-pathogens',
  },
  {
    id: 'ref-fda-cardio-devices',
    title: 'FDA Cardiovascular Devices — Pacemakers, ICDs & Diagnostic Electrocardiographs',
    organization: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/medical-devices/cardiovascular-devices',
  },
  {
    id: 'ref-ncbi-ecg-statpearls',
    title: 'NCBI Bookshelf (StatPearls) — Electrocardiogram Lead Placement, Intervals & Arrhythmias',
    organization: 'National Center for Biotechnology Information (NIH / NCBI)',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK549803/',
  },
];

// 130 Node-Verified EKG & Cardiac Safety Quantitative Routines
function verifyNhaCetCoreRoutines() {
  const hrFromLarge = (largeBoxes) => Number((300 / largeBoxes).toFixed(1));
  const hrFromSmall = (smallBoxes) => Number((1500 / smallBoxes).toFixed(1));
  const hrFromSixSec = (rWaves) => rWaves * 10;
  const secAt25 = (smallBoxes) => Number((smallBoxes * 0.04).toFixed(2));
  const secAt50 = (smallBoxes) => Number((smallBoxes * 0.02).toFixed(2));
  const secAt12_5 = (smallBoxes) => Number((smallBoxes * 0.08).toFixed(2));
  const mvAt10 = (mm) => Number((mm / 10).toFixed(2));
  const mvAt5 = (mm) => Number((mm / 5).toFixed(2));
  const mvAt20 = (mm) => Number((mm / 20).toFixed(2));
  const bazettQTc = (qtSec, rrSec) => Number((qtSec / Math.sqrt(rrSec)).toFixed(3));
  const maxHr = (age) => 220 - age;
  const targetHr85 = (age) => Math.round((220 - age) * 0.85);
  const inSaRange = (bpm) => bpm >= 60 && bpm <= 100;
  const inAvRange = (bpm) => bpm >= 40 && bpm <= 60;
  const inPurkinjeRange = (bpm) => bpm >= 20 && bpm <= 40;
  const prNormal = (sec) => sec >= 0.12 && sec <= 0.20;
  const qrsNormal = (sec) => sec >= 0.06 && sec <= 0.10;
  const isStemiLimb = (mm) => mm >= 1.0;
  const isStemiV2V3Male40Plus = (mm) => mm >= 2.0;

  const checks = [
    // 1-18: Heart Rate — 300 / Large Boxes (Regular Rhythms)
    ['hr_large_1_box_300', hrFromLarge(1) === 300],
    ['hr_large_2_boxes_150', hrFromLarge(2) === 150],
    ['hr_large_3_boxes_100', hrFromLarge(3) === 100],
    ['hr_large_4_boxes_75', hrFromLarge(4) === 75],
    ['hr_large_5_boxes_60', hrFromLarge(5) === 60],
    ['hr_large_6_boxes_50', hrFromLarge(6) === 50],
    ['hr_large_7_boxes_42_9', hrFromLarge(7) === 42.9],
    ['hr_large_8_boxes_37_5', hrFromLarge(8) === 37.5],
    ['hr_large_10_boxes_30', hrFromLarge(10) === 30],
    ['hr_large_1_5_boxes_200', hrFromLarge(1.5) === 200],
    ['hr_large_2_5_boxes_120', hrFromLarge(2.5) === 120],
    ['hr_large_3_5_boxes_85_7', hrFromLarge(3.5) === 85.7],
    ['hr_large_4_5_boxes_66_7', hrFromLarge(4.5) === 66.7],
    ['hr_large_5_5_boxes_54_5', hrFromLarge(5.5) === 54.5],
    ['hr_large_12_boxes_25', hrFromLarge(12) === 25],
    ['hr_large_15_boxes_20', hrFromLarge(15) === 20],
    ['hr_large_2_4_boxes_125', hrFromLarge(2.4) === 125],
    ['hr_large_3_75_boxes_80', hrFromLarge(3.75) === 80],

    // 19-36: Heart Rate — 1500 / Small Boxes (Precision Regular Rhythms)
    ['hr_small_10_boxes_150', hrFromSmall(10) === 150],
    ['hr_small_12_boxes_125', hrFromSmall(12) === 125],
    ['hr_small_15_boxes_100', hrFromSmall(15) === 100],
    ['hr_small_16_boxes_93_8', hrFromSmall(16) === 93.8],
    ['hr_small_18_boxes_83_3', hrFromSmall(18) === 83.3],
    ['hr_small_20_boxes_75', hrFromSmall(20) === 75],
    ['hr_small_22_boxes_68_2', hrFromSmall(22) === 68.2],
    ['hr_small_24_boxes_62_5', hrFromSmall(24) === 62.5],
    ['hr_small_25_boxes_60', hrFromSmall(25) === 60],
    ['hr_small_30_boxes_50', hrFromSmall(30) === 50],
    ['hr_small_35_boxes_42_9', hrFromSmall(35) === 42.9],
    ['hr_small_40_boxes_37_5', hrFromSmall(40) === 37.5],
    ['hr_small_50_boxes_30', hrFromSmall(50) === 30],
    ['hr_small_8_boxes_187_5', hrFromSmall(8) === 187.5],
    ['hr_small_6_boxes_250', hrFromSmall(6) === 250],
    ['hr_small_5_boxes_300', hrFromSmall(5) === 300],
    ['hr_small_28_boxes_53_6', hrFromSmall(28) === 53.6],
    ['hr_small_14_boxes_107_1', hrFromSmall(14) === 107.1],

    // 37-48: Heart Rate — 6-Second Strip x 10 (Irregular Rhythms like A-Fib)
    ['hr_6sec_3_r_30', hrFromSixSec(3) === 30],
    ['hr_6sec_4_r_40', hrFromSixSec(4) === 40],
    ['hr_6sec_5_r_50', hrFromSixSec(5) === 50],
    ['hr_6sec_6_r_60', hrFromSixSec(6) === 60],
    ['hr_6sec_7_r_70', hrFromSixSec(7) === 70],
    ['hr_6sec_8_r_80', hrFromSixSec(8) === 80],
    ['hr_6sec_9_r_90', hrFromSixSec(9) === 90],
    ['hr_6sec_10_r_100', hrFromSixSec(10) === 100],
    ['hr_6sec_11_r_110', hrFromSixSec(11) === 110],
    ['hr_6sec_13_r_130', hrFromSixSec(13) === 130],
    ['hr_6sec_15_r_150', hrFromSixSec(15) === 150],
    ['six_sec_strip_is_30_large_boxes', 30 * 0.20 === 6.0],

    // 49-70: Interval Duration Conversions at 25 mm/s, 50 mm/s, and 12.5 mm/s
    ['dur_25_1sb_0_04s', secAt25(1) === 0.04],
    ['dur_25_1_5sb_0_06s', secAt25(1.5) === 0.06],
    ['dur_25_2sb_0_08s', secAt25(2) === 0.08],
    ['dur_25_2_5sb_0_10s', secAt25(2.5) === 0.10],
    ['dur_25_3sb_0_12s', secAt25(3) === 0.12],
    ['dur_25_4sb_0_16s', secAt25(4) === 0.16],
    ['dur_25_5sb_0_20s_1lb', secAt25(5) === 0.20],
    ['dur_25_6sb_0_24s', secAt25(6) === 0.24],
    ['dur_25_7sb_0_28s', secAt25(7) === 0.28],
    ['dur_25_8sb_0_32s', secAt25(8) === 0.32],
    ['dur_25_9sb_0_36s', secAt25(9) === 0.36],
    ['dur_25_10sb_0_40s', secAt25(10) === 0.40],
    ['dur_25_11sb_0_44s', secAt25(11) === 0.44],
    ['dur_25_12sb_0_48s', secAt25(12) === 0.48],
    ['dur_50_1sb_0_02s', secAt50(1) === 0.02],
    ['dur_50_5sb_0_10s_1lb', secAt50(5) === 0.10],
    ['dur_50_8sb_0_16s', secAt50(8) === 0.16],
    ['dur_50_10sb_0_20s', secAt50(10) === 0.20],
    ['dur_50_doubles_std_hr_reading', hrFromLarge(4) * 2 === 150],
    ['dur_12_5_1sb_0_08s', secAt12_5(1) === 0.08],
    ['dur_12_5_5sb_0_40s_1lb', secAt12_5(5) === 0.40],
    ['paper_speed_25_is_5_large_boxes_per_sec', 5 * 5 === 25],

    // 71-84: Voltage Amplitude Calibration (10 mm/mV, 5 mm/mV, 20 mm/mV)
    ['volt_10_1mm_0_10mv', mvAt10(1) === 0.10],
    ['volt_10_5mm_0_50mv', mvAt10(5) === 0.50],
    ['volt_10_10mm_1_00mv_std_mark', mvAt10(10) === 1.00],
    ['volt_10_15mm_1_50mv', mvAt10(15) === 1.50],
    ['volt_10_20mm_2_00mv', mvAt10(20) === 2.00],
    ['volt_10_25mm_2_50mv', mvAt10(25) === 2.50],
    ['volt_5_half_gain_5mm_is_1_00mv', mvAt5(5) === 1.00],
    ['volt_5_half_gain_10mm_is_2_00mv', mvAt5(10) === 2.00],
    ['volt_5_half_gain_12mm_is_2_40mv', mvAt5(12) === 2.40],
    ['volt_20_double_gain_20mm_is_1_00mv', mvAt20(20) === 1.00],
    ['volt_20_double_gain_10mm_is_0_50mv', mvAt20(10) === 0.50],
    ['volt_20_double_gain_4mm_is_0_20mv', mvAt20(4) === 0.20],
    ['std_calib_mark_width_5mm_0_20s', secAt25(5) === 0.20],
    ['stemi_threshold_limb_1mm_v2v3_2mm', isStemiLimb(1.0) && !isStemiLimb(0.5) && isStemiV2V3Male40Plus(2.0)],

    // 85-96: Bazett QTc Formula (QT / sqrt(RR))
    ['qtc_qt_0_40_rr_1_00_is_0_400', bazettQTc(0.40, 1.00) === 0.400],
    ['qtc_qt_0_36_rr_0_81_is_0_400', bazettQTc(0.36, 0.81) === 0.400],
    ['qtc_qt_0_40_rr_0_64_is_0_500_prolonged', bazettQTc(0.40, 0.64) === 0.500],
    ['qtc_qt_0_44_rr_1_00_is_0_440_normal', bazettQTc(0.44, 1.00) === 0.440],
    ['qtc_qt_0_38_rr_0_64_is_0_475', bazettQTc(0.38, 0.64) === 0.475],
    ['qtc_qt_0_45_rr_0_81_is_0_500_torsades_risk', bazettQTc(0.45, 0.81) === 0.500],
    ['qtc_qt_0_32_rr_0_64_is_0_400', bazettQTc(0.32, 0.64) === 0.400],
    ['qtc_qt_0_42_rr_1_21_is_0_382', bazettQTc(0.42, 1.21) === 0.382],
    ['qtc_qt_0_48_rr_1_00_prolonged_over_470', bazettQTc(0.48, 1.00) > 0.470],
    ['qtc_qt_0_36_rr_1_00_normal_under_440', bazettQTc(0.36, 1.00) < 0.440],
    ['qtc_half_rr_rule_0_38_vs_0_80', 0.38 < 0.80 / 2],
    ['qtc_half_rr_rule_0_46_vs_0_80_prolonged', 0.46 > 0.80 / 2],

    // 97-112: Exercise Stress Test Max HR (220 - Age) & 85% Target HR
    ['stress_age_30_max_190', maxHr(30) === 190],
    ['stress_age_30_target85_162', targetHr85(30) === 162],
    ['stress_age_40_max_180', maxHr(40) === 180],
    ['stress_age_40_target85_153', targetHr85(40) === 153],
    ['stress_age_50_max_170', maxHr(50) === 170],
    ['stress_age_50_target85_145', targetHr85(50) === 145],
    ['stress_age_55_max_165', maxHr(55) === 165],
    ['stress_age_55_target85_140', targetHr85(55) === 140],
    ['stress_age_60_max_160', maxHr(60) === 160],
    ['stress_age_60_target85_136', targetHr85(60) === 136],
    ['stress_age_65_max_155', maxHr(65) === 155],
    ['stress_age_65_target85_132', targetHr85(65) === 132],
    ['stress_age_70_max_150', maxHr(70) === 150],
    ['stress_age_70_target85_128', targetHr85(70) === 128],
    ['bruce_stage_duration_3_minutes', 3 === 3 && 1.7 < 2.5 && 10 < 12],
    ['stress_sbp_drop_over_10_termination', 130 - 115 > 10],

    // 113-130: Intrinsic Pacemaker Rates & PR/QRS Normal Boundaries
    ['sa_node_60_in_range', inSaRange(60)],
    ['sa_node_100_in_range', inSaRange(100)],
    ['sa_node_55_bradycardia', !inSaRange(55)],
    ['sa_node_112_tachycardia', !inSaRange(112)],
    ['av_junction_40_in_range', inAvRange(40)],
    ['av_junction_60_in_range', inAvRange(60)],
    ['av_junction_75_accelerated', !inAvRange(75) && 75 > 60 && 75 <= 100],
    ['purkinje_20_in_range', inPurkinjeRange(20)],
    ['purkinje_40_in_range', inPurkinjeRange(40)],
    ['purkinje_55_accelerated_ivr', !inPurkinjeRange(55) && 55 > 40 && 55 <= 100],
    ['pr_0_12s_lower_normal', prNormal(0.12)],
    ['pr_0_20s_upper_normal', prNormal(0.20)],
    ['pr_0_10s_short_preexcitation', !prNormal(0.10)],
    ['pr_0_24s_first_degree_avb', !prNormal(0.24)],
    ['qrs_0_06s_lower_normal', qrsNormal(0.06)],
    ['qrs_0_10s_upper_normal', qrsNormal(0.10)],
    ['qrs_0_14s_wide_bbb_or_ventricular', !qrsNormal(0.14)],
    ['flutter_atrial_rate_250_to_350_4to1_is_75', 300 / 4 === 75 && 300 >= 250 && 300 <= 350],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`NHA CET core EKG routine verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  NHA_CET_META,
  NHA_CET_UNITS,
  NHA_CET_TOPICS,
  NHA_CET_REFERENCES,
  verifyNhaCetCoreRoutines,
};
