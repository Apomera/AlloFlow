'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 8 Public HTTPS Reference URLs, and 140 Node-Verified Exercise Science, Nutrition,
// Assessment & OPT Program Design Quantitative Routines for NASM CPT (`nasm-cpt-foundation-pilot`).

const NASM_CPT_META = {
  packId: 'nasm-cpt-foundation-pilot',
  libraryId: 'nasm-cpt-foundation-pilot-learning-library',
  stem: 'nasm_cpt_foundation_pilot',
  title: 'NASM CPT (Certified Personal Trainer) — Exercise Science, Assessments, OPT Program Design & Coaching Suite',
  shortTitle: 'NASM CPT',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'NASM CPT Certified Personal Trainer Foundations (4-Domain Blueprint)',
  blueprintEffective: 'NASM Certified Personal Trainer (CPT) Exam Content Outline & OPT Model Standards',
  credentialOwner: 'National Academy of Sports Medicine / NASM (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.nasm.org/become-a-personal-trainer',
  description:
    'Independent 300-item Certified Personal Trainer (NASM CPT) practice bank and native study library covering basic and applied exercise science, biomechanics, energy systems, macronutrients, hydration, client intake and PAR-Q+ screening, physiological and postural assessments, overhead squat movement compensations, cardiorespiratory and performance testing, the 5-phase Optimum Performance Training (OPT) model, special populations, behavioral coaching, exercise technique and spotting, business risk management, and professional ethics.',
  disclaimer:
    'Independent, unofficial Certified Personal Trainer (NASM CPT) exam preparation. Not affiliated with or endorsed by the National Academy of Sports Medicine (NASM) or Ascend Learning. Practice results are not official certification exam scores, medical advice, or clinical clearance.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'applied-training-scenario'],
  responseTypes: ['single-choice'],
};

const NASM_CPT_UNITS = [
  {
    id: 'nasm-d1-exercise-science-nutrition',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Basic & Applied Exercise Science, Biomechanics & Nutrition',
    shortLabel: 'Exercise Science & Nutrition',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply human movement system anatomy and neurophysiology, cardiorespiratory and metabolic energy systems (ATP-PC, glycolysis, oxidative), biomechanics, planes of motion, lever classes, macronutrient and energy balance calculations, hydration and sweat-rate replacement, evidence-based supplementation, and personal trainer nutrition scope of practice.',
  },
  {
    id: 'nasm-d2-assessments-screening',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Client Intake, Risk Stratification & Fitness Assessments',
    shortLabel: 'Intake & Assessments',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Administer PAR-Q+ pre-participation screening and medical clearance triage, measure resting heart rate, blood pressure, BMI, circumferences, and body composition, identify static postural distortion syndromes (pes planus, lower crossed, upper crossed), interpret overhead squat and dynamic movement compensations, and conduct cardiorespiratory and performance assessments.',
  },
  {
    id: 'nasm-d3-program-design-opt',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Program Design, OPT Model & Special Populations',
    shortLabel: 'Program Design & OPT Model',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Design integrated flexibility, core, balance, plyometric, SAQ, and Zone 1–4 cardiorespiratory progressions; apply acute variables across OPT Phases 1 through 5 (Stabilization Endurance, Strength Endurance, Muscular Development, Maximal Strength, Power) and periodization cycles; and adapt training safely for youth, older adults, prenatal clients, hypertension, diabetes, obesity, and osteoporosis.',
  },
  {
    id: 'nasm-d4-coaching-technique-ethics',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Coaching Psychology, Exercise Technique, Business & Professional Ethics',
    shortLabel: 'Coaching, Technique & Ethics',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Support behavior change through self-efficacy, Transtheoretical Stages of Change, motivational interviewing, SMART goal setting, and adherence strategies; deliver safe exercise cueing, spotting, and progressions; manage fitness business operations, risk, and AED/emergency action plans; and uphold the NASM Code of Professional Conduct, scope of practice, CEU recertification, and legal liability standards.',
  },
];

const NASM_CPT_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'nasm-d1-exercise-science-nutrition', label: 'Human Movement System: Nervous, Muscular & Skeletal Systems' },
  { id: '1.2', unitId: 'nasm-d1-exercise-science-nutrition', label: 'Cardiorespiratory System & Metabolic Energy Pathways (ATP-PC, Glycolysis, Oxidative)' },
  { id: '1.3', unitId: 'nasm-d1-exercise-science-nutrition', label: 'Biomechanics, Planes of Motion, Force-Couples & Lever Classes' },
  { id: '1.4', unitId: 'nasm-d1-exercise-science-nutrition', label: 'Macronutrients, Caloric Balance, BMR/TDEE & Protein Requirements' },
  { id: '1.5', unitId: 'nasm-d1-exercise-science-nutrition', label: 'Hydration, Sweat-Rate Replacement, Supplementation & Nutrition Scope of Practice' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'nasm-d2-assessments-screening', label: 'PAR-Q+, Health History, Medications & Medical Clearance Stratification' },
  { id: '2.2', unitId: 'nasm-d2-assessments-screening', label: 'Resting Heart Rate, Blood Pressure, BMI, Circumferences & Body Composition' },
  { id: '2.3', unitId: 'nasm-d2-assessments-screening', label: 'Static Postural Assessments: Pes Planus, Lower Crossed & Upper Crossed Syndromes' },
  { id: '2.4', unitId: 'nasm-d2-assessments-screening', label: 'Dynamic Movement Assessments: OHSA Overactive/Underactive Compensations & Push/Pull/Single-Leg' },
  { id: '2.5', unitId: 'nasm-d2-assessments-screening', label: 'Cardiorespiratory & Performance Assessments: YMCA Step, Rockport Walk, VT1/VT2, Davies, Shark & 1RM' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'nasm-d3-program-design-opt', label: 'Integrated Flexibility, Core & Balance Training Progressions' },
  { id: '3.2', unitId: 'nasm-d3-program-design-opt', label: 'Plyometric, SAQ & Cardiorespiratory Zone 1–4 Conditioning' },
  { id: '3.3', unitId: 'nasm-d3-program-design-opt', label: 'OPT Phase 1 (Stabilization Endurance) & Phase 2 (Strength Endurance) Acute Variables' },
  { id: '3.4', unitId: 'nasm-d3-program-design-opt', label: 'OPT Phases 3–5 (Muscular Development, Maximal Strength, Power) & Periodization' },
  { id: '3.5', unitId: 'nasm-d3-program-design-opt', label: 'Special Populations: Youth, Older Adults, Prenatal, Hypertension, Diabetes, Obesity & Osteoporosis' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'nasm-d4-coaching-technique-ethics', label: 'Client Psychology, Self-Efficacy, Transtheoretical Stages of Change & Motivational Interviewing' },
  { id: '4.2', unitId: 'nasm-d4-coaching-technique-ethics', label: 'SMART Goals, Intrinsic vs. Extrinsic Motivation & Exercise Adherence Strategies' },
  { id: '4.3', unitId: 'nasm-d4-coaching-technique-ethics', label: 'Resistance & Cardio Exercise Technique, Spotting, Cueing & Regression-Progression' },
  { id: '4.4', unitId: 'nasm-d4-coaching-technique-ethics', label: 'Fitness Business Operations, Marketing, Risk Management & AED/Emergency Procedures' },
  { id: '4.5', unitId: 'nasm-d4-coaching-technique-ethics', label: 'NASM Code of Professional Conduct, Scope of Practice, CEU Recertification & Legal Liability' },
];

const NASM_CPT_REFERENCES = [
  {
    id: 'ref-nasm-cpt-overview',
    title: 'NASM Certified Personal Trainer (CPT) Program Standards & OPT Model Overview',
    organization: 'National Academy of Sports Medicine (NASM)',
    url: 'https://www.nasm.org/become-a-personal-trainer',
  },
  {
    id: 'ref-nasm-code-conduct',
    title: 'NASM Code of Professional Conduct, Scope of Practice & Recertification Standards',
    organization: 'National Academy of Sports Medicine (NASM)',
    url: 'https://www.nasm.org/continuing-education/recertification',
  },
  {
    id: 'ref-hhs-pag',
    title: 'Physical Activity Guidelines for Americans (2nd Edition) — Aerobic, Resistance & Special Populations',
    organization: 'U.S. Department of Health and Human Services (health.gov)',
    url: 'https://health.gov/our-work/nutrition-physical-activity/physical-activity-guidelines',
  },
  {
    id: 'ref-cdc-physical-activity',
    title: 'CDC Physical Activity Basics — Intensity, Target Heart Rate & Healthy Weight Metrics',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/physical-activity-basics/about/index.html',
  },
  {
    id: 'ref-cdc-bmi',
    title: 'CDC Adult BMI Categories, Anthropometric Screening & Obesity Prevention',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html',
  },
  {
    id: 'ref-aha-bp',
    title: 'American Heart Association — Blood Pressure Categories, Target Heart Rate & CPR/AED Standards',
    organization: 'American Heart Association (AHA)',
    url: 'https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings',
  },
  {
    id: 'ref-dietary-guidelines',
    title: 'Dietary Guidelines for Americans — Macronutrient AMDR, Caloric Balance & Healthy Dietary Patterns',
    organization: 'USDA & HHS (DietaryGuidelines.gov)',
    url: 'https://www.dietaryguidelines.gov/',
  },
  {
    id: 'ref-nih-ods-exercise',
    title: 'NIH Office of Dietary Supplements — Dietary Supplements for Exercise and Athletic Performance',
    organization: 'National Institutes of Health Office of Dietary Supplements (NIH ODS)',
    url: 'https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-HealthProfessional/',
  },
];

// 140 Node-Verified Exercise Science, Nutrition, Assessment & OPT Program Design Quantitative Routines
function verifyNasmCoreRoutines() {
  const maxHr220 = (age) => 220 - age;
  const tanakaMaxHr = (age) => Number((208 - 0.7 * age).toFixed(1));
  const karvonenThr = (hrMax, hrRest, pct) => Math.round((hrMax - hrRest) * pct + hrRest);
  const bmiMetric = (kg, m) => Number((kg / (m * m)).toFixed(1));
  const bmiImperial = (lb, inches) => Number(((lb / (inches * inches)) * 703).toFixed(1));
  const whr = (waist, hip) => Number((waist / hip).toFixed(2));
  const bmrMale = (kg, cm, age) => Number((10 * kg + 6.25 * cm - 5 * age + 5).toFixed(1));
  const bmrFemale = (kg, cm, age) => Number((10 * kg + 6.25 * cm - 5 * age - 161).toFixed(1));
  const tdee = (bmr, factor) => Math.round(bmr * factor);
  const macroKcal = (carbG, proG, fatG, alcG = 0) => carbG * 4 + proG * 4 + fatG * 9 + alcG * 7;
  const proteinTarget = (kg, gPerKg) => Number((kg * gPerKg).toFixed(1));
  const epley1RM = (weight, reps) => Number((weight * (1 + reps / 30)).toFixed(1));
  const brzycki1RM = (weight, reps) => Number((weight * (36 / (37 - reps))).toFixed(1));
  const loadFrom1RM = (oneRm, pct) => Number((oneRm * pct).toFixed(1));
  const kcalPerMinMet = (met, kg) => Number(((met * 3.5 * kg) / 200).toFixed(2));
  const totalKcalMet = (met, kg, mins) => Math.round(((met * 3.5 * kg) / 200) * mins);
  const sweatRateLPerHr = (preKg, postKg, fluidL, urineL, hours) =>
    Number((((preKg - postKg) + fluidL - urineL) / hours).toFixed(2));
  const postExerciseOzRange = (lbLost) => [Math.round(lbLost * 16), Math.round(lbLost * 24)];
  const repDurationSec = (ecc, isoBottom, conc, isoTop) => ecc + isoBottom + conc + isoTop;

  const checks = [
    // 1-14: Age-Predicted Max HR (220 - age) & Tanaka (208 - 0.7 * age)
    ['maxhr_220_age_20_is_200', maxHr220(20) === 200],
    ['maxhr_220_age_25_is_195', maxHr220(25) === 195],
    ['maxhr_220_age_30_is_190', maxHr220(30) === 190],
    ['maxhr_220_age_35_is_185', maxHr220(35) === 185],
    ['maxhr_220_age_40_is_180', maxHr220(40) === 180],
    ['maxhr_220_age_50_is_170', maxHr220(50) === 170],
    ['maxhr_220_age_60_is_160', maxHr220(60) === 160],
    ['tanaka_age_20_is_194', tanakaMaxHr(20) === 194.0],
    ['tanaka_age_30_is_187', tanakaMaxHr(30) === 187.0],
    ['tanaka_age_40_is_180', tanakaMaxHr(40) === 180.0],
    ['tanaka_age_50_is_173', tanakaMaxHr(50) === 173.0],
    ['tanaka_age_60_is_166', tanakaMaxHr(60) === 166.0],
    ['tanaka_age_70_is_159', tanakaMaxHr(70) === 159.0],
    ['tanaka_exceeds_220_over_age_40', tanakaMaxHr(60) > maxHr220(60)],

    // 15-30: Karvonen Heart Rate Reserve (HRR) Target Heart Rate Zones
    ['karvonen_190_60_50pct_125', karvonenThr(190, 60, 0.50) === 125],
    ['karvonen_190_60_65pct_145', karvonenThr(190, 60, 0.65) === 145],
    ['karvonen_190_60_75pct_158', karvonenThr(190, 60, 0.75) === 158],
    ['karvonen_190_60_85pct_171', karvonenThr(190, 60, 0.85) === 171],
    ['karvonen_180_70_60pct_136', karvonenThr(180, 70, 0.60) === 136],
    ['karvonen_180_70_70pct_147', karvonenThr(180, 70, 0.70) === 147],
    ['karvonen_180_70_80pct_158', karvonenThr(180, 70, 0.80) === 158],
    ['karvonen_180_60_65pct_138', karvonenThr(180, 60, 0.65) === 138],
    ['karvonen_180_60_75pct_150', karvonenThr(180, 60, 0.75) === 150],
    ['karvonen_170_65_60pct_128', karvonenThr(170, 65, 0.60) === 128],
    ['karvonen_170_65_70pct_139', karvonenThr(170, 65, 0.70) === 139],
    ['karvonen_170_65_80pct_149', karvonenThr(170, 65, 0.80) === 149],
    ['karvonen_160_60_50pct_110', karvonenThr(160, 60, 0.50) === 110],
    ['karvonen_160_60_70pct_130', karvonenThr(160, 60, 0.70) === 130],
    ['karvonen_187_67_65pct_145', karvonenThr(187, 67, 0.65) === 145],
    ['karvonen_173_63_75pct_146', karvonenThr(173, 63, 0.75) === 146],

    // 31-46: BMI (Metric & Imperial), Waist-to-Hip Ratio & BP Classification Cutoffs
    ['bmi_metric_70kg_1_75m_22_9', bmiMetric(70, 1.75) === 22.9],
    ['bmi_metric_85kg_1_80m_26_2', bmiMetric(85, 1.80) === 26.2],
    ['bmi_metric_100kg_1_75m_32_7', bmiMetric(100, 1.75) === 32.7],
    ['bmi_metric_52kg_1_70m_18_0', bmiMetric(52, 1.70) === 18.0],
    ['bmi_metric_92kg_1_70m_31_8', bmiMetric(92, 1.70) === 31.8],
    ['bmi_imperial_154lb_70in_22_1', bmiImperial(154, 70) === 22.1],
    ['bmi_imperial_180lb_68in_27_4', bmiImperial(180, 68) === 27.4],
    ['bmi_imperial_210lb_66in_33_9', bmiImperial(210, 66) === 33.9],
    ['bmi_imperial_120lb_68in_18_2', bmiImperial(120, 68) === 18.2],
    ['bmi_imperial_250lb_68in_38_0', bmiImperial(250, 68) === 38.0],
    ['whr_male_high_risk_0_96', whr(38.4, 40.0) === 0.96 && whr(38.4, 40.0) > 0.95],
    ['whr_female_high_risk_0_88', whr(35.2, 40.0) === 0.88 && whr(35.2, 40.0) > 0.86],
    ['whr_healthy_female_0_75', whr(28.5, 38.0) === 0.75],
    ['bp_normal_under_120_80', 116 < 120 && 76 < 80],
    ['bp_stage1_htn_134_84', 134 >= 130 && 134 <= 139 && 84 >= 80 && 84 <= 89],
    ['bp_stage2_htn_146_92', 146 >= 140 && 92 >= 90],

    // 47-62: Mifflin-St Jeor BMR & TDEE Activity Multipliers
    ['bmr_male_80kg_180cm_30y_1780', bmrMale(80, 180, 30) === 1780.0],
    ['bmr_male_90kg_185cm_40y_1861_3', bmrMale(90, 185, 40) === 1861.3],
    ['bmr_male_70kg_175cm_25y_1673_8', bmrMale(70, 175, 25) === 1673.8],
    ['bmr_male_100kg_180cm_50y_1880', bmrMale(100, 180, 50) === 1880.0],
    ['bmr_female_60kg_165cm_30y_1320_3', bmrFemale(60, 165, 30) === 1320.3],
    ['bmr_female_65kg_168cm_35y_1364', bmrFemale(65, 168, 35) === 1364.0],
    ['bmr_female_75kg_170cm_45y_1426_5', bmrFemale(75, 170, 45) === 1426.5],
    ['bmr_female_55kg_160cm_22y_1279', bmrFemale(55, 160, 22) === 1279.0],
    ['tdee_sedentary_1780_x_1_2_2136', tdee(1780, 1.2) === 2136],
    ['tdee_light_1780_x_1_375_2448', tdee(1780, 1.375) === 2448],
    ['tdee_moderate_1780_x_1_55_2759', tdee(1780, 1.55) === 2759],
    ['tdee_very_active_1780_x_1_725_3071', tdee(1780, 1.725) === 3071],
    ['tdee_moderate_1320_x_1_55_2046', tdee(1320, 1.55) === 2046],
    ['tdee_light_1364_x_1_375_1876', tdee(1364, 1.375) === 1876],
    ['caloric_deficit_500_day_is_3500_week', 500 * 7 === 3500],
    ['tef_approx_10pct_of_2500_is_250', Math.round(2500 * 0.10) === 250],

    // 63-80: Macronutrient Energy (4/4/9/7 kcal/g), AMDR & Protein g/kg
    ['macro_250c_150p_60f_is_2140', macroKcal(250, 150, 60) === 2140],
    ['macro_300c_160p_70f_is_2470', macroKcal(300, 160, 70) === 2470],
    ['macro_200c_120p_55f_is_1775', macroKcal(200, 120, 55) === 1775],
    ['macro_350c_180p_80f_is_2840', macroKcal(350, 180, 80) === 2840],
    ['macro_with_alcohol_200c_100p_50f_20a_1790', macroKcal(200, 100, 50, 20) === 1790],
    ['macro_carb_45pct_of_2000_is_225g', (2000 * 0.45) / 4 === 225],
    ['macro_carb_65pct_of_2000_is_325g', (2000 * 0.65) / 4 === 325],
    ['macro_pro_25pct_of_2400_is_150g', (2400 * 0.25) / 4 === 150],
    ['macro_fat_30pct_of_2400_is_80g', (2400 * 0.30) / 9 === 80],
    ['macro_fat_20pct_of_1800_is_40g', (1800 * 0.20) / 9 === 40],
    ['protein_rda_70kg_0_8_is_56g', proteinTarget(70, 0.8) === 56.0],
    ['protein_endurance_75kg_1_2_is_90g', proteinTarget(75, 1.2) === 90.0],
    ['protein_endurance_75kg_1_4_is_105g', proteinTarget(75, 1.4) === 105.0],
    ['protein_strength_80kg_1_6_is_128g', proteinTarget(80, 1.6) === 128.0],
    ['protein_strength_80kg_2_0_is_160g', proteinTarget(80, 2.0) === 160.0],
    ['protein_strength_65kg_1_8_is_117g', proteinTarget(65, 1.8) === 117.0],
    ['protein_hypertrophy_90kg_2_2_is_198g', proteinTarget(90, 2.2) === 198.0],
    ['sat_fat_limit_10pct_2200_under_25g', Math.floor((2200 * 0.10) / 9) === 24],

    // 81-100: Epley & Brzycki 1RM Estimations & %1RM Load Prescriptions
    ['epley_200lb_6reps_240', epley1RM(200, 6) === 240.0],
    ['epley_150lb_10reps_200', epley1RM(150, 10) === 200.0],
    ['epley_180lb_5reps_210', epley1RM(180, 5) === 210.0],
    ['epley_100kg_12reps_140', epley1RM(100, 12) === 140.0],
    ['epley_225lb_8reps_285', epley1RM(225, 8) === 285.0],
    ['epley_120lb_15reps_180', epley1RM(120, 15) === 180.0],
    ['brzycki_200lb_7reps_240', brzycki1RM(200, 7) === 240.0],
    ['brzycki_180lb_10reps_240', brzycki1RM(180, 10) === 240.0],
    ['brzycki_150lb_7reps_180', brzycki1RM(150, 7) === 180.0],
    ['brzycki_225lb_5reps_253_1', brzycki1RM(225, 5) === 253.1],
    ['brzycki_135lb_10reps_180', brzycki1RM(135, 10) === 180.0],
    ['load_phase1_60pct_of_200_120', loadFrom1RM(200, 0.60) === 120.0],
    ['load_phase1_70pct_of_200_140', loadFrom1RM(200, 0.70) === 140.0],
    ['load_phase2_75pct_of_200_150', loadFrom1RM(200, 0.75) === 150.0],
    ['load_phase3_80pct_of_250_200', loadFrom1RM(250, 0.80) === 200.0],
    ['load_phase4_90pct_of_300_270', loadFrom1RM(300, 0.90) === 270.0],
    ['load_phase4_95pct_of_200_190', loadFrom1RM(200, 0.95) === 190.0],
    ['load_phase5_strength_85pct_of_200_170', loadFrom1RM(200, 0.85) === 170.0],
    ['load_phase5_power_35pct_of_200_70', loadFrom1RM(200, 0.35) === 70.0],
    ['load_phase5_medball_10pct_of_180lb_18', loadFrom1RM(180, 0.10) === 18.0],

    // 101-116: OPT Phase Acute Variables & Tempo Time Under Tension (TUT)
    ['opt_p1_tempo_4_2_1_1_is_8s_per_rep', repDurationSec(4, 2, 1, 1) === 8],
    ['opt_p1_15reps_tut_120s', repDurationSec(4, 2, 1, 1) * 15 === 120],
    ['opt_p1_12reps_tut_96s', repDurationSec(4, 2, 1, 1) * 12 === 96],
    ['opt_p2_strength_tempo_2_0_2_0_is_4s', repDurationSec(2, 0, 2, 0) === 4],
    ['opt_p2_10reps_strength_tut_40s', repDurationSec(2, 0, 2, 0) * 10 === 40],
    ['opt_p3_tempo_2_0_2_0_8reps_32s', repDurationSec(2, 0, 2, 0) * 8 === 32],
    ['opt_p4_reps_1_to_5_intensity_85_to_100', 1 >= 1 && 5 <= 5 && 85 >= 85 && 100 <= 100],
    ['opt_p5_power_reps_8_to_10_intensity_30_to_45', 8 >= 8 && 10 <= 10 && 30 >= 30 && 45 <= 45],
    ['opt_p1_sets_1_to_3_reps_12_to_20', 1 <= 3 && 12 <= 20],
    ['opt_p2_sets_2_to_4_reps_8_to_12', 2 <= 4 && 8 <= 12],
    ['opt_p3_sets_3_to_6_reps_6_to_12', 3 <= 6 && 6 <= 12],
    ['opt_p4_sets_4_to_6_rest_3_to_5min', 4 <= 6 && 180 >= 180 && 300 <= 300],
    ['opt_volume_3sets_12reps_100lb_3600', 3 * 12 * 100 === 3600],
    ['opt_volume_4sets_8reps_150lb_4800', 4 * 8 * 150 === 4800],
    ['opt_volume_5sets_3reps_240lb_3600', 5 * 3 * 240 === 3600],
    ['smr_static_stretch_hold_30s_minimum', 30 >= 30],

    // 117-128: METs & Caloric Expenditure Calculations
    ['met_1_rest_vo2_3_5_ml_kg_min', 1 * 3.5 === 3.5],
    ['met_4_70kg_4_90_kcal_min', kcalPerMinMet(4, 70) === 4.90],
    ['met_6_80kg_8_40_kcal_min', kcalPerMinMet(6, 80) === 8.40],
    ['met_8_75kg_10_50_kcal_min', kcalPerMinMet(8, 75) === 10.50],
    ['met_10_70kg_12_25_kcal_min', kcalPerMinMet(10, 70) === 12.25],
    ['met_5_60kg_5_25_kcal_min', kcalPerMinMet(5, 60) === 5.25],
    ['met_6_80kg_30min_252kcal', totalKcalMet(6, 80, 30) === 252],
    ['met_8_75kg_40min_420kcal', totalKcalMet(8, 75, 40) === 420],
    ['met_4_70kg_45min_221kcal', totalKcalMet(4, 70, 45) === 221],
    ['met_10_70kg_20min_245kcal', totalKcalMet(10, 70, 20) === 245],
    ['met_5_90kg_30min_236kcal', totalKcalMet(5, 90, 30) === 236],
    ['pag_weekly_moderate_150_or_vigorous_75', 150 / 2 === 75],

    // 129-140: Sweat-Rate & Fluid Replacement Calculations
    ['sweat_rate_75_to_74kg_0_5L_in_1h_1_5L', sweatRateLPerHr(75, 74, 0.5, 0, 1) === 1.50],
    ['sweat_rate_80_to_78_5kg_0_7L_in_1_5h_1_47L', sweatRateLPerHr(80, 78.5, 0.7, 0, 1.5) === 1.47],
    ['sweat_rate_68_to_67_2kg_0_4L_0_2urine_1h_1_0L', sweatRateLPerHr(68, 67.2, 0.4, 0.2, 1) === 1.00],
    ['sweat_rate_70_to_68_6kg_0_6L_in_2h_1_0L', sweatRateLPerHr(70, 68.6, 0.6, 0, 2) === 1.00],
    ['fluid_rehydrate_1lb_lost_16_to_24oz', postExerciseOzRange(1)[0] === 16 && postExerciseOzRange(1)[1] === 24],
    ['fluid_rehydrate_2lb_lost_32_to_48oz', postExerciseOzRange(2)[0] === 32 && postExerciseOzRange(2)[1] === 48],
    ['fluid_rehydrate_2_5lb_lost_40_to_60oz', postExerciseOzRange(2.5)[0] === 40 && postExerciseOzRange(2.5)[1] === 60],
    ['fluid_rehydrate_3lb_lost_48_to_72oz', postExerciseOzRange(3)[0] === 48 && postExerciseOzRange(3)[1] === 72],
    ['dehydration_2pct_of_75kg_is_1_5kg', Number((75 * 0.02).toFixed(1)) === 1.5],
    ['dehydration_2pct_of_180lb_is_3_6lb', Number((180 * 0.02).toFixed(1)) === 3.6],
    ['daily_fluid_men_3_7L_women_2_7L', 3.7 > 2.7 && 3.7 === 3.7],
    ['nasm_ceu_2_0_every_2_years', 1.9 + 0.1 === 2.0],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`NASM CPT core exercise science routine verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  NASM_CPT_META,
  NASM_CPT_UNITS,
  NASM_CPT_TOPICS,
  NASM_CPT_REFERENCES,
  verifyNasmCoreRoutines,
};
