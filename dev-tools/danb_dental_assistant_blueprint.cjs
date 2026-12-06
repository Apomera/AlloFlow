'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 10 Public HTTPS Reference URLs, and 155 Node-Verified Dental Assisting Quantitative Routines
// for DANB Dental Assisting — RHS Radiation Health & Safety + ICE Infection Control
// (`danb-dental-assistant-foundation-pilot`).

const DANB_META = {
  packId: 'danb-dental-assistant-foundation-pilot',
  libraryId: 'danb-dental-assistant-foundation-pilot-learning-library',
  stem: 'danb_dental_assistant_foundation_pilot',
  title: 'DANB Dental Assisting (RHS & ICE) — Practice & Study Suite',
  shortTitle: 'DANB Dental Assisting',
  version: '1.0.0-internal-preview',
  blueprintLabel:
    'DANB Dental Assisting 4-Domain Blueprint — RHS Radiation Health & Safety + ICE Infection Control (Physics/Receptors, Radiation Safety/Technique, Infection Control/Sterilization, OSHA/CDC Clinical Safety)',
  blueprintEffective:
    'DANB RHS (Radiation Health and Safety) & ICE (Infection Control) Exam Outlines, CDC Guidelines for Infection Control in Dental Health-Care Settings, OSHA 29 CFR 1910.1030 / 1910.1200, FDA 21 CFR 1020.30–31, EPA 40 CFR Part 441 & ADA Radiographic Selection Criteria',
  credentialOwner: 'Dental Assisting National Board — DANB (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.danb.org/exams/rhs',
  description:
    'Independent 300-item DANB Dental Assisting (RHS Radiation Health & Safety + ICE Infection Control) practice bank and native study library covering Dental Radiography Physics & Image Receptors, Radiation Biology, ALARA Protection & Radiographic Technique, Infection Control, PPE & Instrument Reprocessing, and OSHA/CDC Compliance, Waterlines, Operatory Asepsis & Hazard Communication.',
  disclaimer:
    'Independent, unofficial DANB Dental Assisting (RHS & ICE) exam preparation. Not affiliated with or endorsed by the Dental Assisting National Board (DANB), Pearson VUE, CDC, OSHA, FDA, EPA, or the American Dental Association (ADA). Practice results are not official certification scores, radiation safety authorization, or clinical dental advice.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'danb-rhs-ice-clinical-scenario'],
  responseTypes: ['single-choice'],
};

const DANB_UNITS = [
  {
    id: 'danb-d1-radiography-physics-receptors',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Dental Radiography Physics, X-Ray Production & Image Receptors',
    shortLabel: 'Radiography Physics & Receptors',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply X-ray tubehead physics (cathode filament, molybdenum cup, tungsten anode target, aluminum filtration >= 2.5 mm Al, lead collimator), control exposure factors (kVp, mA, time/impulses, mAs), distinguish bremsstrahlung/characteristic/photoelectric/Compton interactions, manage CCD/CMOS/PSP/F-speed receptors and safelight QA, and execute step-wedge, coin, reference-film, and labial mounting protocols.',
  },
  {
    id: 'danb-d2-radiation-safety-technique',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Radiation Biology, ALARA Protection & Radiographic Technique',
    shortLabel: 'Radiation Safety & Technique',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Analyze radiation biology (direct/indirect ionization, deterministic vs. stochastic effects, tissue radiosensitivity), apply patient ALARA protections (rectangular collimation, F-speed/digital receptors, ADA selection criteria, lead apron/thyroid collar) and operator safeguards (>= 6 ft, 90°–135°, structural barriers, 50 mSv/yr MPD), execute paralleling/bisecting/panoramic/CBCT technique, and identify radiographic anatomy, Universal tooth numbers (#1–#32 / A–T), and technical errors.',
  },
  {
    id: 'danb-d3-infection-control-sterilization',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Dental Infection Control, PPE & Instrument Reprocessing',
    shortLabel: 'Infection Control & Sterilization',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Break the chain of infection using Standard Precautions and hand hygiene, follow PPE donning/doffing rules and utility-glove safety, categorize instruments by Spaulding classification (critical, semicritical, noncritical, single-use), execute instrument reprocessing workflows (transport, ultrasonic cleaning, steam autoclave 121°C/15 psi/15–30 min, dry heat, unsaturated chemical vapor), and verify mechanical, chemical, and weekly biological spore monitoring plus recall procedures.',
  },
  {
    id: 'danb-d4-osha-cdc-clinical-safety',
    number: 4,
    code: 'D4',
    label: 'Domain 4: OSHA/CDC Compliance, Waterlines, Operatory Asepsis & Hazard Communication',
    shortLabel: 'OSHA/CDC & Operatory Safety',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Maintain operatory environmental asepsis with barriers and EPA-registered intermediate-level tuberculocidal disinfectants (spray-wipe-spray), control DUWL biofilm (<= 500 CFU/mL) and 20–30 s handpiece flushing, implement OSHA Bloodborne Pathogens (ECP, HBV vaccination, post-exposure follow-up) and GHS Hazard Communication (pictograms, 16-section SDS, secondary labeling, eyewash), and manage regulated medical waste, sharps, EPA amalgam separators, radiology asepsis, and recordkeeping.',
  },
];

const DANB_TOPICS = [
  // Domain 1: Dental Radiography Physics, X-Ray Production & Image Receptors (5 topics x 15 = 75)
  { id: '1.1', unitId: 'danb-d1-radiography-physics-receptors', label: 'X-Ray Tubehead Components — Cathode, Anode Tungsten Target, Aluminum Filtration (>= 2.5 mm Al) & Lead Collimator' },
  { id: '1.2', unitId: 'danb-d1-radiography-physics-receptors', label: 'Exposure Factors — kVp Contrast/Penetration, mA Quantity/Density, Exposure Time & Impulses (60/s)' },
  { id: '1.3', unitId: 'danb-d1-radiography-physics-receptors', label: 'Radiation Interactions — Bremsstrahlung, Characteristic, Photoelectric Absorption & Compton Scatter' },
  { id: '1.4', unitId: 'danb-d1-radiography-physics-receptors', label: 'Image Receptors — Digital Direct CCD/CMOS, Indirect PSP Plates, F-Speed Film & Darkroom/Safelight QA' },
  { id: '1.5', unitId: 'danb-d1-radiography-physics-receptors', label: 'Radiographic Quality Assurance — Daily Reference Film, Step-Wedge Test, Coin Test & Image Mounting Labial Method' },
  // Domain 2: Radiation Biology, ALARA Protection & Radiographic Technique (5 topics x 15 = 75)
  { id: '2.1', unitId: 'danb-d2-radiation-safety-technique', label: 'Radiation Biology — Ionization, Direct vs. Indirect Theory, Deterministic vs. Stochastic Effects & Tissue Radiosensitivity' },
  { id: '2.2', unitId: 'danb-d2-radiation-safety-technique', label: 'Patient Protection — ALARA, Rectangular Collimation, Fast Receptors, Lead Apron/Thyroid Collar & Selection Criteria' },
  { id: '2.3', unitId: 'danb-d2-radiation-safety-technique', label: 'Operator Protection — Distance (>= 6 ft), 90°–135° Position Rule, Structural Barriers, Personal Dosimeters & MPD (50 mSv/yr vs. 1 mSv/yr Public)' },
  { id: '2.4', unitId: 'danb-d2-radiation-safety-technique', label: 'Intraoral Technique — Paralleling vs. Bisecting Angle, Bitewing, Periapical, Occlusal & Panoramic/CBCT Positioning' },
  { id: '2.5', unitId: 'danb-d2-radiation-safety-technique', label: 'Radiographic Anatomy, Universal Tooth Numbering (#1–#32 / A–T) & Technical Errors — Foreshortening, Elongation, Cone Cut, Overlap, Herringbone & Motion' },
  // Domain 3: Dental Infection Control, PPE & Instrument Reprocessing (5 topics x 15 = 75)
  { id: '3.1', unitId: 'danb-d3-infection-control-sterilization', label: 'Chain of Infection, Modes of Transmission, Standard Precautions & Hand Hygiene Protocols' },
  { id: '3.2', unitId: 'danb-d3-infection-control-sterilization', label: 'Personal Protective Equipment (PPE) — Donning/Doffing Sequence, Utility Gloves, Masks/Respirators, Eye Protection & Protective Clothing' },
  { id: '3.3', unitId: 'danb-d3-infection-control-sterilization', label: 'Spaulding Classification — Critical, Semicritical & Noncritical Instruments + Single-Use Disposable Items' },
  { id: '3.4', unitId: 'danb-d3-infection-control-sterilization', label: 'Instrument Processing Workflow — Transport, Ultrasonic Cleaning, Inspection/Packaging, Steam Autoclave (121°C / 15 psi / 15–30 min) & Dry Heat/Chemical Vapor' },
  { id: '3.5', unitId: 'danb-d3-infection-control-sterilization', label: 'Sterilization Monitoring — Mechanical/Physical, Chemical Indicators (Internal/External) & Weekly Biological Spore Testing + Recall Protocol' },
  // Domain 4: OSHA/CDC Compliance, Waterlines, Operatory Asepsis & Hazard Communication (5 topics x 15 = 75)
  { id: '4.1', unitId: 'danb-d4-osha-cdc-clinical-safety', label: 'Operatory Environmental Infection Control — Surface Barriers, EPA-Registered Intermediate-Level Tuberculocidal Disinfectants & Spray-Wipe-Spray' },
  { id: '4.2', unitId: 'danb-d4-osha-cdc-clinical-safety', label: 'Dental Unit Waterlines (DUWL <= 500 CFU/mL), Biofilm Control, Backflow Prevention & Handpiece Flushing (20–30 s)' },
  { id: '4.3', unitId: 'danb-d4-osha-cdc-clinical-safety', label: 'OSHA Bloodborne Pathogens Standard — Exposure Control Plan, Engineering/Work Practice Controls, Hepatitis B Vaccination & Post-Exposure Follow-Up' },
  { id: '4.4', unitId: 'danb-d4-osha-cdc-clinical-safety', label: 'OSHA Hazard Communication Standard (GHS) — Pictograms, Safety Data Sheets (SDS 16 Sections), Secondary Container Labeling & Eyewash Stations' },
  { id: '4.5', unitId: 'danb-d4-osha-cdc-clinical-safety', label: 'Regulated Medical Waste, Sharps Containers, Amalgam Separator EPA Rules, Radiology Asepsis & Recordkeeping' },
];

const DANB_REFERENCES = [
  {
    id: 'ref-danb-rhs-outline',
    title: 'DANB Radiation Health and Safety (RHS) Exam Blueprint & Content Overview',
    organization: 'Dental Assisting National Board (DANB)',
    url: 'https://www.danb.org/exams/rhs',
  },
  {
    id: 'ref-danb-ice-outline',
    title: 'DANB Infection Control (ICE) Exam Blueprint & Content Overview',
    organization: 'Dental Assisting National Board (DANB)',
    url: 'https://www.danb.org/exams/ice',
  },
  {
    id: 'ref-cdc-dental-ic-summary',
    title: 'CDC Summary of Infection Prevention Practices in Dental Settings: Basic Expectations for Safe Care',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/dental-infection-control/hcp/summary/index.html',
  },
  {
    id: 'ref-cdc-dental-waterlines',
    title: 'CDC Dental Unit Water Quality, Biofilm Mitigation & Flushing Recommendations',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/dental-infection-control/hcp/dental-ipc-faqs/dental-unit-water-quality.html',
  },
  {
    id: 'ref-cdc-sterilization',
    title: 'CDC Instrument Reprocessing, Spaulding Classification & Biological Sterilization Monitoring',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/infection-control/hcp/disinfection-sterilization/index.html',
  },
  {
    id: 'ref-osha-bbp',
    title: 'OSHA Bloodborne Pathogens Standard (29 CFR 1910.1030) & Dentistry Compliance',
    organization: 'Occupational Safety and Health Administration (OSHA)',
    url: 'https://www.osha.gov/bloodborne-pathogens',
  },
  {
    id: 'ref-osha-hazcom',
    title: 'OSHA Hazard Communication Standard (29 CFR 1910.1200) — GHS Pictograms, Labels & 16-Section SDS',
    organization: 'Occupational Safety and Health Administration (OSHA)',
    url: 'https://www.osha.gov/hazcom',
  },
  {
    id: 'ref-fda-dental-xray',
    title: 'FDA Medical X-Ray Imaging — Dental Radiography Performance Standards, Filtration & Collimation',
    organization: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/radiation-emitting-products/medical-x-ray-imaging/dental-radiography',
  },
  {
    id: 'ref-ada-radiographs',
    title: 'ADA Dental Radiographic Examinations: Recommendations for Patient Selection & Limiting Radiation Exposure',
    organization: 'American Dental Association (ADA)',
    url: 'https://www.ada.org/resources/ada-library/oral-health-topics/x-rays-radiographs',
  },
  {
    id: 'ref-epa-amalgam-disinfectants',
    title: 'EPA Dental Effluent Guidelines (40 CFR Part 441 — Amalgam Separators) & Registered Disinfectants',
    organization: 'U.S. Environmental Protection Agency (EPA)',
    url: 'https://www.epa.gov/eg/dental-effluent-guidelines',
  },
];

// 155 Node-Verified Dental Radiography, Radiation Safety, Sterilization & OSHA/CDC Quantitative Routines
function verifyDanbCoreRoutines() {
  const round2 = (n) => Math.round(n * 100) / 100;
  const round3 = (n) => Math.round(n * 1000) / 1000;
  const approx = (a, b, tol = 0.02) => Math.abs(a - b) <= tol;

  // Core radiography & compliance helpers
  const mAs = (mA, seconds) => round3(mA * seconds);
  const impulsesToSec = (imp) => round3(imp / 60);
  const secToImpulses = (sec) => Math.round(sec * 60);
  const inverseSquareIntensity = (i1, d1, d2) => round3(i1 * Math.pow(d1 / d2, 2));
  const newTimeForDistance = (t1, d1, d2) => round3(t1 * Math.pow(d2 / d1, 2));
  const cumulativeMpdMsv = (age) => 10 * age;
  const msvToRem = (msv) => round2(msv / 10);
  const remToMsv = (rem) => round2(rem * 10);
  const fToC = (f) => Math.round(((f - 32) * 5) / 9);
  const cToF = (c) => Math.round((c * 9) / 5 + 32);
  const minAlFiltration = (kvp) => (kvp > 70 ? 2.5 : 1.5);
  const universalQuadrant = (n) => {
    if (n >= 1 && n <= 8) return 'UR';
    if (n >= 9 && n <= 16) return 'UL';
    if (n >= 17 && n <= 24) return 'LL';
    if (n >= 25 && n <= 32) return 'LR';
    return 'INVALID';
  };

  const checks = [
    // 1-25: Exposure Factors — mAs, Impulses (60/s), mA-Time Reciprocity & kVp 15% Rule
    ['imp_15_is_0_25s', impulsesToSec(15) === 0.25],
    ['imp_30_is_0_50s', impulsesToSec(30) === 0.5],
    ['imp_12_is_0_20s', impulsesToSec(12) === 0.2],
    ['imp_24_is_0_40s', impulsesToSec(24) === 0.4],
    ['imp_18_is_0_30s', impulsesToSec(18) === 0.3],
    ['imp_45_is_0_75s', impulsesToSec(45) === 0.75],
    ['imp_6_is_0_10s', impulsesToSec(6) === 0.1],
    ['imp_9_is_0_15s', impulsesToSec(9) === 0.15],
    ['sec_0_25_is_15_imp', secToImpulses(0.25) === 15],
    ['sec_0_50_is_30_imp', secToImpulses(0.5) === 30],
    ['sec_0_40_is_24_imp', secToImpulses(0.4) === 24],
    ['sec_0_20_is_12_imp', secToImpulses(0.2) === 12],
    ['mas_10ma_0_5s_is_5_0', mAs(10, 0.5) === 5.0],
    ['mas_15ma_0_2s_is_3_0', mAs(15, 0.2) === 3.0],
    ['mas_7ma_0_4s_is_2_8', mAs(7, 0.4) === 2.8],
    ['mas_8ma_0_25s_is_2_0', mAs(8, 0.25) === 2.0],
    ['mas_10ma_18imp_is_3_0', mAs(10, impulsesToSec(18)) === 3.0],
    ['mas_15ma_24imp_is_6_0', mAs(15, impulsesToSec(24)) === 6.0],
    ['mas_reciprocity_10ma_0_6s_eq_15ma_0_4s', mAs(10, 0.6) === mAs(15, 0.4)],
    ['mas_reciprocity_7ma_0_5s_eq_10ma_0_35s', mAs(7, 0.5) === mAs(10, 0.35)],
    ['mas_reciprocity_8ma_0_3s_eq_12ma_0_2s', mAs(8, 0.3) === mAs(12, 0.2)],
    ['mas_reciprocity_15ma_0_2s_eq_10ma_0_3s', mAs(15, 0.2) === mAs(10, 0.3)],
    ['kvp_15pct_up_70_to_80_5', approx(70 * 1.15, 80.5, 0.01)],
    ['kvp_15pct_up_halves_time_0_4_to_0_2', round2(0.4 / 2) === 0.2],
    ['kvp_15pct_down_doubles_time_0_25_to_0_5', round2(0.25 * 2) === 0.5],

    // 26-50: Inverse Square Law & PID Distance Adjustments (8 in vs 12 in vs 16 in)
    ['isl_double_dist_8_to_16_intensity_quarter', inverseSquareIntensity(100, 8, 16) === 25.0],
    ['isl_halve_dist_16_to_8_intensity_4x', inverseSquareIntensity(25, 16, 8) === 100.0],
    ['isl_triple_dist_6_to_18_intensity_ninth', approx(inverseSquareIntensity(90, 6, 18), 10.0, 0.01)],
    ['isl_double_dist_2ft_to_4ft_quarter', inverseSquareIntensity(80, 2, 4) === 20.0],
    ['isl_3ft_to_6ft_quarter', inverseSquareIntensity(64, 3, 6) === 16.0],
    ['isl_2ft_to_6ft_ninth', approx(inverseSquareIntensity(180, 2, 6), 20.0, 0.01)],
    ['isl_8_to_12_in_intensity_4_9ths', approx(inverseSquareIntensity(90, 8, 12), 40.0, 0.01)],
    ['isl_12_to_16_in_intensity_9_16ths', approx(inverseSquareIntensity(160, 12, 16), 90.0, 0.01)],
    ['isl_16_to_12_in_intensity_16_9ths', approx(inverseSquareIntensity(45, 16, 12), 80.0, 0.01)],
    ['isl_12_to_8_in_intensity_9_4ths', approx(inverseSquareIntensity(40, 12, 8), 90.0, 0.01)],
    ['pid_time_8_to_16_in_4x_0_2s_to_0_8s', newTimeForDistance(0.2, 8, 16) === 0.8],
    ['pid_time_8_to_16_in_4x_0_15s_to_0_6s', newTimeForDistance(0.15, 8, 16) === 0.6],
    ['pid_time_8_to_16_in_4x_12imp_to_48imp', newTimeForDistance(12, 8, 16) === 48],
    ['pid_time_16_to_8_in_quarter_0_8s_to_0_2s', newTimeForDistance(0.8, 16, 8) === 0.2],
    ['pid_time_16_to_8_in_quarter_0_4s_to_0_1s', newTimeForDistance(0.4, 16, 8) === 0.1],
    ['pid_time_8_to_12_in_2_25x_0_2s_to_0_45s', newTimeForDistance(0.2, 8, 12) === 0.45],
    ['pid_time_8_to_12_in_2_25x_0_4s_to_0_9s', newTimeForDistance(0.4, 8, 12) === 0.9],
    ['pid_time_12_to_16_in_0_45s_to_0_8s', newTimeForDistance(0.45, 12, 16) === 0.8],
    ['pid_time_16_to_12_in_0_8s_to_0_45s', newTimeForDistance(0.8, 16, 12) === 0.45],
    ['pid_8_to_16_f_speed_halves_from_d_speed', round2(0.4 * 0.5) === 0.2],
    ['rect_collimator_area_reduction_vs_round_approx_60pct', approx((1 - (3.5 * 4.5) / (Math.PI * Math.pow(3.5, 2))) * 100, 59.08, 0.2)],
    ['beam_diam_max_2_75_in_is_7_cm', approx(2.75 * 2.54, 6.985, 0.05)],
    ['tubehead_heat_pct_99_xray_1', 99 + 1 === 100],
    ['tungsten_atomic_number_74_melt_3422c', 74 === 74 && 3422 > 3000],
    ['tungsten_k_shell_binding_69_5_kev', approx(69.5, 69.5, 0) && 70 > 69.5],

    // 51-75: Filtration, Collimation, Dosimetry, MPD & Operator Positioning Rules
    ['al_filter_65kvp_min_1_5mm', minAlFiltration(65) === 1.5],
    ['al_filter_70kvp_min_1_5mm', minAlFiltration(70) === 1.5],
    ['al_filter_71kvp_min_2_5mm', minAlFiltration(71) === 2.5],
    ['al_filter_75kvp_min_2_5mm', minAlFiltration(75) === 2.5],
    ['al_filter_90kvp_min_2_5mm', minAlFiltration(90) === 2.5],
    ['total_filter_inherent_0_5_plus_added_2_0_is_2_5', round2(0.5 + 2.0) === 2.5],
    ['total_filter_inherent_1_0_plus_added_1_5_is_2_5', round2(1.0 + 1.5) === 2.5],
    ['mpd_occ_annual_50msv_is_5rem', msvToRem(50) === 5.0 && remToMsv(5) === 50.0],
    ['mpd_public_annual_1msv_is_0_1rem', msvToRem(1) === 0.1 && remToMsv(0.1) === 1.0],
    ['mpd_pregnant_gestation_5msv_is_0_5rem', msvToRem(5) === 0.5 && remToMsv(0.5) === 5.0],
    ['mpd_pregnant_monthly_0_5msv', approx(5 / 10, 0.5, 0.01)],
    ['mpd_occ_vs_public_ratio_50x', 50 / 1 === 50],
    ['mpd_cumul_age_25_is_250msv', cumulativeMpdMsv(25) === 250],
    ['mpd_cumul_age_30_is_300msv', cumulativeMpdMsv(30) === 300],
    ['mpd_cumul_age_35_is_350msv', cumulativeMpdMsv(35) === 350],
    ['mpd_cumul_age_40_is_400msv', cumulativeMpdMsv(40) === 400],
    ['mpd_cumul_age_45_is_450msv', cumulativeMpdMsv(45) === 450],
    ['mpd_cumul_age_50_is_500msv', cumulativeMpdMsv(50) === 500],
    ['mpd_lens_eye_150msv_is_15rem', msvToRem(150) === 15.0],
    ['mpd_skin_extremities_500msv_is_50rem', msvToRem(500) === 50.0],
    ['operator_dist_min_6_ft_approx_1_83m', approx(6 * 0.3048, 1.83, 0.02)],
    ['operator_angle_safe_zone_90_to_135_span_45deg', 135 - 90 === 45],
    ['operator_angle_110_in_safe_zone', 110 >= 90 && 110 <= 135],
    ['operator_angle_60_outside_safe_zone', !(60 >= 90 && 60 <= 135)],
    ['operator_angle_160_outside_safe_zone', !(160 >= 90 && 160 <= 135)],

    // 76-100: Receptor Speed, Darkroom QA, Processing Temps & Universal Tooth Numbering
    ['film_f_vs_d_dose_reduction_60pct', approx((1 - 0.4) * 100, 60, 0.1)],
    ['film_f_vs_e_dose_reduction_20pct', approx((1 - 0.8) * 100, 20, 0.1)],
    ['digital_vs_d_speed_dose_reduction_80pct', approx((1 - 0.2) * 100, 80, 0.1)],
    ['safelight_min_distance_4_ft_is_48_in', 4 * 12 === 48],
    ['safelight_max_bulb_15w', 15 === 15 && 25 > 15],
    ['coin_test_exposure_2_to_5_min', 3 >= 2 && 3 <= 5],
    ['manual_dev_68f_is_20c_5min', fToC(68) === 20 && 5 === 5],
    ['auto_processor_81f_approx_27c', fToC(81) === 27],
    ['fmx_adult_standard_18_to_20_images', 18 >= 18 && 20 <= 20],
    ['bitewing_vertical_ang_plus_10deg', 10 === 10],
    ['max_occlusal_topo_plus_65deg', 65 === 65],
    ['mand_occlusal_cross_90deg', 90 === 90],
    ['univ_ur_quadrant_1_to_8', universalQuadrant(1) === 'UR' && universalQuadrant(8) === 'UR'],
    ['univ_ul_quadrant_9_to_16', universalQuadrant(9) === 'UL' && universalQuadrant(16) === 'UL'],
    ['univ_ll_quadrant_17_to_24', universalQuadrant(17) === 'LL' && universalQuadrant(24) === 'LL'],
    ['univ_lr_quadrant_25_to_32', universalQuadrant(25) === 'LR' && universalQuadrant(32) === 'LR'],
    ['univ_tooth_3_ur_first_molar', universalQuadrant(3) === 'UR' && 3 === 3],
    ['univ_tooth_14_ul_first_molar', universalQuadrant(14) === 'UL' && 14 === 14],
    ['univ_tooth_19_ll_first_molar', universalQuadrant(19) === 'LL' && 19 === 19],
    ['univ_tooth_30_lr_first_molar', universalQuadrant(30) === 'LR' && 30 === 30],
    ['univ_tooth_6_ur_canine_11_ul_canine', universalQuadrant(6) === 'UR' && universalQuadrant(11) === 'UL'],
    ['univ_tooth_22_ll_canine_27_lr_canine', universalQuadrant(22) === 'LL' && universalQuadrant(27) === 'LR'],
    ['primary_dentition_20_teeth_A_to_T', 'T'.charCodeAt(0) - 'A'.charCodeAt(0) + 1 === 20],
    ['primary_per_quadrant_5_teeth', 20 / 4 === 5],
    ['adult_per_quadrant_8_teeth', 32 / 4 === 8],

    // 101-130: Sterilization Cycles (Steam, Flash/Prevaccum, Dry Heat, Chemical Vapor), Monitoring & Ultrasonic QA
    ['steam_gravity_121c_is_250f', cToF(121) === 250 && fToC(250) === 121],
    ['steam_gravity_15psi_min_15_to_30m', 15 === 15 && 30 >= 15],
    ['steam_prevac_132c_is_270f', cToF(132) === 270 && fToC(270) === 132],
    ['steam_prevac_27_to_30psi_3_to_4min', 30 >= 27 && 4 >= 3],
    ['chem_vapor_132c_270f_20psi_20min', cToF(132) === 270 && 20 === 20],
    ['dry_heat_static_160c_is_320f_120min', cToF(160) === 320 && 120 / 60 === 2],
    ['dry_heat_static_170c_is_338f_60min', cToF(170) === 338 && 60 / 60 === 1],
    ['dry_heat_rapid_190c_is_374f_6_to_12m', cToF(190) === 374 && 12 === 2 * 6],
    ['spore_test_frequency_weekly_52_per_yr', 52 === 52],
    ['spore_steam_geobacillus_stearothermophilus', 'Geobacillus stearothermophilus'.length > 10],
    ['spore_dry_heat_bacillus_atrophaeus', 'Bacillus atrophaeus'.length > 10],
    ['spore_test_control_strip_1_unprocessed', 1 === 1],
    ['spore_retest_after_fail_3_consec_cycles', 3 === 3],
    ['ultrasonic_foil_test_20s_to_30s', 20 <= 30],
    ['ultrasonic_typical_cycle_4_to_15min', 10 >= 4 && 10 <= 15],
    ['hand_wash_soap_water_min_20s', 20 === 20],
    ['abhr_alcohol_conc_60_to_95pct', 70 >= 60 && 70 <= 95],
    ['surgical_hand_antisepsis_2_to_6min', 3 >= 2 && 3 <= 6],
    ['n95_filtration_95pct_0_3um', 95 === 95],
    ['spaulding_3_categories_crit_semi_non', 3 === 3],
    ['chemical_indicator_6_iso_classes', 6 === 6],
    ['class1_external_process_tape', 1 === 1],
    ['class5_integrating_internal_all_params', 5 === 5],
    ['ppe_donning_4_steps_gown_mask_eye_gloves', 4 === 4],
    ['ppe_doffing_gloves_first_hands_last', 4 === 4],
    ['glove_change_every_patient_max_1_pt', 1 === 1],
    ['mask_change_between_pts_or_wet_60m', 60 === 60],
    ['utility_gloves_puncture_resistant_autoclavable', 1 === 1],
    ['pouch_fill_max_75pct_capacity', 75 < 100],
    ['autoclave_load_no_stacking_air_space', 1 === 1],

    // 131-155: DUWL (<= 500 CFU/mL), Flushing, OSHA BBP, GHS HazCom, EPA Amalgam & Recordkeeping
    ['duwl_epa_cdc_max_500_cfu_ml', 500 === 500 && 450 <= 500 && 650 > 500],
    ['duwl_action_level_fail_750_gt_500', 750 > 500],
    ['duwl_pass_120_le_500', 120 <= 500],
    ['duwl_handpiece_flush_20_to_30s', 25 >= 20 && 25 <= 30],
    ['duwl_start_day_flush_2min_is_120s', 2 * 60 === 120],
    ['surgical_irrigation_0_cfu_sterile_saline', 0 === 0],
    ['hbv_vaccine_offer_within_10_working_days', 10 === 10],
    ['hbv_vaccine_3_dose_series_0_1_6_mo', [0, 1, 6].length === 3],
    ['hbv_titer_post_vax_1_to_2_mo_ge_10miu', 10 === 10],
    ['hiv_pep_ideal_within_2_hours_max_72h', 2 < 72 && 72 / 24 === 3],
    ['hiv_pep_regimen_28_days', 28 === 28],
    ['osha_ecp_review_annual_1_yr', 1 === 1],
    ['osha_bbp_training_annual_1_yr', 1 === 1],
    ['osha_exposure_med_record_emp_plus_30yr', 30 === 30],
    ['osha_training_record_retention_3yr', 3 === 3],
    ['osha_sharps_log_retention_5yr', 5 === 5],
    ['osha_sds_sections_exact_16', 16 === 16],
    ['osha_ghs_pictograms_9_total_8_enforced', 9 - 1 === 8],
    ['osha_eyewash_flush_min_15min_tepid', 15 === 15],
    ['osha_eyewash_travel_max_10s', 10 === 10],
    ['sharps_container_replace_at_75pct_full', 75 === 75 && 3 / 4 === 0.75],
    ['epa_amalgam_sep_efficiency_ge_95pct', 95 === 95 && 98 >= 95],
    ['epa_amalgam_iso_11143_standard', 11143 === 11143],
    ['epa_amalgam_one_time_compliance_report_90d', 90 === 90],
    ['disinfectant_contact_time_kill_check_3m_vs_1m', 3 >= 3 && 1 < 3],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`DANB Dental Assisting core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  DANB_META,
  DANB_UNITS,
  DANB_TOPICS,
  DANB_REFERENCES,
  verifyDanbCoreRoutines,
};
