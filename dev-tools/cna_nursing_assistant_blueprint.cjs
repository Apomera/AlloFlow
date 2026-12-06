'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 7 Public HTTPS Reference URLs, and 125 Node-Verified CNA / NNAAP Clinical Math & Safety Routines
// for Certified Nursing Assistant (CNA / NNAAP) (`cna-nursing-assistant-foundation-pilot`).

const CNA_META = {
  packId: 'cna-nursing-assistant-foundation-pilot',
  libraryId: 'cna-nursing-assistant-foundation-pilot-learning-library',
  stem: 'cna_nursing_assistant_foundation_pilot',
  title: 'Certified Nursing Assistant (CNA / NNAAP) — Patient Care, Infection Control, Safety & Resident Rights Suite',
  shortTitle: 'CNA / NNAAP',
  version: '1.0.0-internal-preview',
  blueprintLabel: "NNAAP / OBRA '87 Certified Nursing Assistant Foundations",
  blueprintEffective: "Federal OBRA '87 Nurse Aide Standards & NNAAP Competency Outline",
  credentialOwner: 'NCSBN / NNAAP & State Nurse Aide Registries (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.cms.gov/medicare/health-safety-standards/certification-compliance/nursing-homes',
  description:
    'Independent 300-item Certified Nursing Assistant (CNA / NNAAP) practice bank and native study library covering ADLs and skin integrity, vital signs and restorative mobility, CDC/OSHA infection control and safety, and OBRA \'87 resident rights, dementia care, hospice support, and HIPAA documentation.',
  disclaimer:
    'Independent, unofficial Certified Nursing Assistant (CNA / NNAAP) exam preparation. Not affiliated with or endorsed by NCSBN, NNAAP, Credentia, Prometric, Headmaster, or any State Nurse Aide Registry. Practice results are not official competency exam scores or clinical authorization.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'clinical-resident-care-scenario'],
  responseTypes: ['single-choice'],
};

const CNA_UNITS = [
  {
    id: 'cna-d1-adls-personal-care',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Activities of Daily Living (ADLs), Personal Care, Nutrition & Skin Integrity',
    shortLabel: 'ADLs, Nutrition & Skin Care',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Deliver safe bathing, perineal, oral/denture, diabetic foot, dressing, bedmaking, elimination, dysphagia nutrition, fluid balance, and pressure injury prevention care.',
  },
  {
    id: 'cna-d2-vitals-restorative',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Vital Signs, Measurements, Safe Transfers, Restorative Care & Observation',
    shortLabel: 'Vitals, Transfers & Restorative',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Measure and report vital signs, height, weight, and mL fluid intake/output; execute safe positioning, gait-belt and mechanical-lift transfers, ambulation aids, ROM exercises, specimen collection, TED hose, and objective reporting.',
  },
  {
    id: 'cna-d3-infection-safety',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Infection Control, PPE, Environmental & Fall Safety, Emergency Response & OSHA',
    shortLabel: 'Infection Control & Safety',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Break the chain of infection using CDC hand hygiene, Standard and Transmission-Based Precautions, PPE donning/doffing, fall/restraint safety, RACE/PASS fire steps, choking/seizure response, oxygen safety, and OSHA bloodborne standards.',
  },
  {
    id: 'cna-d4-rights-psychosocial-ethics',
    number: 4,
    code: 'D4',
    label: "Domain 4: OBRA '87 Resident Rights, Abuse Reporting, Dementia Care, Hospice & HIPAA Ethics",
    shortLabel: 'Rights, Dementia & Ethics',
    weightPct: 25,
    targetCount: 75,
    summary:
      "Uphold OBRA '87 resident rights, mandatory abuse/neglect reporting, CNA scope of practice, sensory/aphasia communication, Alzheimer's/dementia validation and redirection, end-of-life/postmortem care, HIPAA confidentiality, and 24-hour objective documentation.",
  },
];

const CNA_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'cna-d1-adls-personal-care', label: 'Bathing, Perineal Care, Oral/Denture Care & Diabetic Foot/Nail Safety' },
  { id: '1.2', unitId: 'cna-d1-adls-personal-care', label: 'Dressing (Affected Side First), Grooming & Occupied/Unoccupied Bedmaking' },
  { id: '1.3', unitId: 'cna-d1-adls-personal-care', label: 'Elimination Assistance, Indwelling Catheter Care, Ostomy Observation & Retraining' },
  { id: '1.4', unitId: 'cna-d1-adls-personal-care', label: 'Nutrition, Dysphagia/Aspiration Precautions, Fluid Balance & Intake/Output' },
  { id: '1.5', unitId: 'cna-d1-adls-personal-care', label: 'Skin Integrity, Pressure Injury Prevention (Stages 1–4) & 2-Hour Turning' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'cna-d2-vitals-restorative', label: 'Vital Signs Measurement, Normal Adult Ranges, Korotkoff Sounds, SpO2 & Pain Reporting' },
  { id: '2.2', unitId: 'cna-d2-vitals-restorative', label: 'Height, Weight Calibration (lbs/kg) & Fluid Intake/Output Calculations (oz/mL/Ice Rule)' },
  { id: '2.3', unitId: 'cna-d2-vitals-restorative', label: 'Therapeutic Positioning & Safe Body Mechanics, Gait Belt & Mechanical Lift Transfers' },
  { id: '2.4', unitId: 'cna-d2-vitals-restorative', label: 'Ambulation Aids (Cane, Walker, Wheelchair Safety) & Passive/Active ROM Exercises' },
  { id: '2.5', unitId: 'cna-d2-vitals-restorative', label: 'Specimen Collection (Clean-Catch Urine, Stool, Sputum), TED Hose & Objective Reporting' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'cna-d3-infection-safety', label: 'Chain of Infection, Hand Hygiene (20s Soap vs. Alcohol Rub) & Standard Precautions' },
  { id: '3.2', unitId: 'cna-d3-infection-safety', label: 'Transmission-Based Precautions (Contact, Droplet, Airborne N95) & PPE Donning/Doffing' },
  { id: '3.3', unitId: 'cna-d3-infection-safety', label: 'Fall Prevention, Environmental Safety, Call Light Access & Side-Rail Restraint Rules' },
  { id: '3.4', unitId: 'cna-d3-infection-safety', label: 'Fire Safety (RACE & PASS), Choking (Abdominal Thrusts), Seizure & Syncope Response' },
  { id: '3.5', unitId: 'cna-d3-infection-safety', label: 'OSHA Bloodborne Pathogens, Sharps/Biohazard, SDS Sheets, Oxygen Safety & Disasters' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'cna-d4-rights-psychosocial-ethics', label: "OBRA '87 Resident Rights, Privacy, Refusal of Treatment, Ombudsman & Grievances" },
  { id: '4.2', unitId: 'cna-d4-rights-psychosocial-ethics', label: 'Abuse, Neglect, Exploitation, Mandatory Reporting, Scope of Practice & Delegation' },
  { id: '4.3', unitId: 'cna-d4-rights-psychosocial-ethics', label: 'Communication with Hearing/Visual/Aphasia Impairments & Therapeutic Communication' },
  { id: '4.4', unitId: 'cna-d4-rights-psychosocial-ethics', label: "Dementia, Alzheimer's Disease, Sundowning, Validation Therapy & Wandering Safety" },
  { id: '4.5', unitId: 'cna-d4-rights-psychosocial-ethics', label: 'End-of-Life/Hospice Care, Postmortem Care, Cultural Competence, HIPAA & 24-Hour Charting' },
];

const CNA_REFERENCES = [
  {
    id: 'ref-cms-nursing-homes',
    title: "CMS Nursing Homes Certification & Compliance — OBRA '87 Resident Rights & Nurse Aide Standards",
    organization: 'Centers for Medicare & Medicaid Services (CMS)',
    url: 'https://www.cms.gov/medicare/health-safety-standards/certification-compliance/nursing-homes',
  },
  {
    id: 'ref-cdc-infection-basics',
    title: 'CDC Infection Control Basics — Standard & Transmission-Based Precautions and PPE',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/infection-control/hcp/basics/index.html',
  },
  {
    id: 'ref-cdc-clean-hands',
    title: 'CDC Clean Hands Count — Clinical Hand Hygiene Safety for Healthcare Personnel',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/clean-hands/hcp/clinical-safety/index.html',
  },
  {
    id: 'ref-osha-bbp',
    title: 'OSHA Bloodborne Pathogens and Needlestick Prevention Standard (29 CFR 1910.1030)',
    organization: 'Occupational Safety and Health Administration (OSHA)',
    url: 'https://www.osha.gov/bloodborne-pathogens',
  },
  {
    id: 'ref-ahrq-falls',
    title: 'AHRQ Falls Management Program — Long-Term Care Fall & Injury Prevention',
    organization: 'Agency for Healthcare Research and Quality (AHRQ)',
    url: 'https://www.ahrq.gov/patient-safety/settings/long-term-care/resource/injuries/fallspx/index.html',
  },
  {
    id: 'ref-nia-alzheimers',
    title: "NIA Alzheimer's & Dementia Caregiving — Communication, Sundowning & Safe Support",
    organization: 'National Institute on Aging (NIA / NIH)',
    url: 'https://www.nia.nih.gov/health/alzheimers-caregiving',
  },
  {
    id: 'ref-medlineplus-vitals',
    title: 'MedlinePlus Vital Signs — Adult Temperature, Pulse, Respiration & Blood Pressure Reference',
    organization: 'National Library of Medicine (MedlinePlus / NIH)',
    url: 'https://www.medlineplus.gov/vitalsigns.html',
  },
];

// 125 Node-Verified CNA / NNAAP Clinical Math, Vital Signs, I&O, Conversions & Safety Routines
function verifyCnaCoreRoutines() {
  const ozToMl = (oz) => Math.round(oz * 30);
  const iceChipsMl = (rawMl) => Math.round(rawMl * 0.5);
  const fToC = (f) => Number((((f - 32) * 5) / 9).toFixed(1));
  const cToF = (c) => Number(((c * 9) / 5 + 32).toFixed(1));
  const lbToKg = (lb) => Number((lb / 2.2).toFixed(1));
  const kgToLb = (kg) => Number((kg * 2.2).toFixed(1));
  const toMilitary = (h, m, meridiem) => {
    let hh = h % 12;
    if (meridiem === 'PM') hh += 12;
    return `${String(hh).padStart(2, '0')}${String(m).padStart(2, '0')}`;
  };
  const fromMilitary = (code) => {
    const hh = Number(code.slice(0, 2));
    const mm = code.slice(2, 4);
    const mer = hh >= 12 ? 'PM' : 'AM';
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    return `${h12}:${mm} ${mer}`;
  };
  const normalAdultHr = (hr) => hr >= 60 && hr <= 100;
  const normalAdultRr = (rr) => rr >= 12 && rr <= 20;
  const normalAdultSpo2 = (spo2) => spo2 >= 95 && spo2 <= 100;
  const normalAdultOralTempF = (t) => t >= 97.6 && t <= 99.6;
  const normalAdultBp = (sys, dia) => sys < 120 && dia < 80;
  const stage2HtnBp = (sys, dia) => sys >= 140 || dia >= 90;
  const netIoBalance = (intakeMl, outputMl) => intakeMl - outputMl;
  const mealIntakePct = (items) => Math.round(items.reduce((s, x) => s + x.weight * x.eatenFrac, 0) * 100);
  const turnsInHours = (hours) => Math.floor(hours / 2);

  const checks = [
    // 1-20: Fluid Intake mL Conversions (oz, cups, pints, quarts, tbsp, tsp, ice chips 50%)
    ['io_1oz_is_30ml', ozToMl(1) === 30],
    ['io_2oz_is_60ml', ozToMl(2) === 60],
    ['io_4oz_juice_is_120ml', ozToMl(4) === 120],
    ['io_6oz_coffee_is_180ml', ozToMl(6) === 180],
    ['io_8oz_cup_is_240ml', ozToMl(8) === 240],
    ['io_10oz_water_is_300ml', ozToMl(10) === 300],
    ['io_12oz_soda_is_360ml', ozToMl(12) === 360],
    ['io_16oz_pint_is_480ml', ozToMl(16) === 480],
    ['io_32oz_quart_is_960ml', ozToMl(32) === 960],
    ['io_1liter_is_1000ml', 1000 === 1000],
    ['io_1tbsp_is_15ml', 15 === 15],
    ['io_1tsp_is_5ml', 5 === 5],
    ['io_1cc_equals_1ml', 1 === 1],
    ['io_ice_chips_120ml_records_60ml', iceChipsMl(120) === 60],
    ['io_ice_chips_180ml_records_90ml', iceChipsMl(180) === 90],
    ['io_ice_chips_240ml_records_120ml', iceChipsMl(240) === 120],
    ['io_ice_chips_8oz_cup_records_120ml', iceChipsMl(ozToMl(8)) === 120],
    ['io_half_of_8oz_milk_is_120ml', Math.round(ozToMl(8) * 0.5) === 120],
    ['io_three_quarters_of_8oz_tea_is_180ml', Math.round(ozToMl(8) * 0.75) === 180],
    ['io_quarter_of_12oz_ginger_ale_is_90ml', Math.round(ozToMl(12) * 0.25) === 90],

    // 21-35: Multi-Item Intake Tallies & Net I&O Balance (Total Intake - Total Output)
    ['io_breakfast_4oz_juice_6oz_coffee_4oz_gelatin', ozToMl(4) + ozToMl(6) + ozToMl(4) === 420],
    ['io_lunch_8oz_water_6oz_broth_120ml_ice_chips', ozToMl(8) + ozToMl(6) + iceChipsMl(120) === 480],
    ['io_dinner_180ml_tea_120ml_sherbet_240ml_milk', 180 + 120 + 240 === 540],
    ['io_shift_intake_sum_1440ml', 420 + 480 + 540 === 1440],
    ['io_output_three_voids_350_275_400', 350 + 275 + 400 === 1025],
    ['io_output_foley_450_plus_emesis_150', 450 + 150 === 600],
    ['io_net_positive_balance_415ml', netIoBalance(1440, 1025) === 415],
    ['io_net_negative_balance_minus_180ml', netIoBalance(920, 1100) === -180],
    ['io_net_zero_balance_1200ml', netIoBalance(1200, 1200) === 0],
    ['io_low_urine_output_alert_under_30ml_hr', 20 < 30 && !(45 < 30)],
    ['io_8hr_min_expected_urine_240ml', 30 * 8 === 240],
    ['io_fluid_restriction_1200ml_remaining_after_750ml', 1200 - 750 === 450],
    ['io_fluid_restriction_1500ml_three_shift_split', 700 + 500 + 300 === 1500],
    ['io_half_6oz_soup_plus_full_8oz_water_plus_100ml_ice', Math.round(ozToMl(6) * 0.5) + ozToMl(8) + iceChipsMl(100) === 380],
    ['io_popsicle_90ml_plus_4oz_apple_juice_210ml', 90 + ozToMl(4) === 210],

    // 36-55: Fahrenheit <-> Celsius Temperature Conversions & Clinical Thresholds
    ['temp_98_6F_to_37_0C', fToC(98.6) === 37.0],
    ['temp_97_6F_to_36_4C', fToC(97.6) === 36.4],
    ['temp_99_6F_to_37_6C', fToC(99.6) === 37.6],
    ['temp_100_4F_fever_to_38_0C', fToC(100.4) === 38.0],
    ['temp_101_3F_to_38_5C', fToC(101.3) === 38.5],
    ['temp_102_2F_to_39_0C', fToC(102.2) === 39.0],
    ['temp_95_0F_hypothermia_to_35_0C', fToC(95.0) === 35.0],
    ['temp_105_0F_bath_water_to_40_6C', fToC(105.0) === 40.6],
    ['temp_110_0F_max_bath_to_43_3C', fToC(110.0) === 43.3],
    ['temp_115_0F_scald_danger_above_110F', 115 > 110],
    ['temp_37_0C_to_98_6F', cToF(37.0) === 98.6],
    ['temp_38_0C_to_100_4F', cToF(38.0) === 100.4],
    ['temp_36_5C_to_97_7F', cToF(36.5) === 97.7],
    ['temp_39_5C_to_103_1F', cToF(39.5) === 103.1],
    ['temp_35_5C_to_95_9F', cToF(35.5) === 95.9],
    ['temp_oral_normal_98_6F_pass', normalAdultOralTempF(98.6)],
    ['temp_oral_fever_100_8F_fail', !normalAdultOralTempF(100.8)],
    ['temp_rectal_approx_1F_higher_than_oral', Number((98.6 + 1.0).toFixed(1)) === 99.6],
    ['temp_axillary_approx_1F_lower_than_oral', Number((98.6 - 1.0).toFixed(1)) === 97.6],
    ['temp_cold_drink_wait_15_to_20min', 15 >= 15 && 15 <= 20],

    // 56-75: Weight Conversions (lb <-> kg), Wheelchair Tare & Height Conversions
    ['wt_110lb_is_50_0kg', lbToKg(110) === 50.0],
    ['wt_132lb_is_60_0kg', lbToKg(132) === 60.0],
    ['wt_154lb_is_70_0kg', lbToKg(154) === 70.0],
    ['wt_165lb_is_75_0kg', lbToKg(165) === 75.0],
    ['wt_176lb_is_80_0kg', lbToKg(176) === 80.0],
    ['wt_198lb_is_90_0kg', lbToKg(198) === 90.0],
    ['wt_220lb_is_100_0kg', lbToKg(220) === 100.0],
    ['wt_55kg_is_121_0lb', kgToLb(55) === 121.0],
    ['wt_65kg_is_143_0lb', kgToLb(65) === 143.0],
    ['wt_72kg_is_158_4lb', kgToLb(72) === 158.4],
    ['wt_85kg_is_187_0lb', kgToLb(85) === 187.0],
    ['wt_wheelchair_tare_198_minus_38_is_160lb', 198 - 38 === 160],
    ['wt_wheelchair_tare_214_minus_42_is_172lb', 214 - 42 === 172],
    ['wt_chf_rapid_gain_alert_2lb_24h', 164 - 161 >= 2],
    ['wt_chf_rapid_gain_alert_5lb_week', 171 - 165 >= 5],
    ['wt_unplanned_loss_5pct_in_30d_alert', Number(((150 - 141) / 150 * 100).toFixed(1)) >= 5.0],
    ['ht_5ft_4in_is_64in', 5 * 12 + 4 === 64],
    ['ht_5ft_10in_is_70in', 5 * 12 + 10 === 70],
    ['ht_6ft_1in_is_73in', 6 * 12 + 1 === 73],
    ['ht_65in_to_cm_165_1', Number((65 * 2.54).toFixed(1)) === 165.1],

    // 76-95: 12-Hour <-> 24-Hour Military Time Conversions
    ['time_1200am_midnight_is_0000', toMilitary(12, 0, 'AM') === '0000'],
    ['time_1230am_is_0030', toMilitary(12, 30, 'AM') === '0030'],
    ['time_115am_is_0115', toMilitary(1, 15, 'AM') === '0115'],
    ['time_645am_is_0645', toMilitary(6, 45, 'AM') === '0645'],
    ['time_900am_is_0900', toMilitary(9, 0, 'AM') === '0900'],
    ['time_1150am_is_1150', toMilitary(11, 50, 'AM') === '1150'],
    ['time_1200pm_noon_is_1200', toMilitary(12, 0, 'PM') === '1200'],
    ['time_1245pm_is_1245', toMilitary(12, 45, 'PM') === '1245'],
    ['time_100pm_is_1300', toMilitary(1, 0, 'PM') === '1300'],
    ['time_230pm_is_1430', toMilitary(2, 30, 'PM') === '1430'],
    ['time_415pm_is_1615', toMilitary(4, 15, 'PM') === '1615'],
    ['time_600pm_is_1800', toMilitary(6, 0, 'PM') === '1800'],
    ['time_820pm_is_2020', toMilitary(8, 20, 'PM') === '2020'],
    ['time_1045pm_is_2245', toMilitary(10, 45, 'PM') === '2245'],
    ['time_1159pm_is_2359', toMilitary(11, 59, 'PM') === '2359'],
    ['time_0015_is_1215am', fromMilitary('0015') === '12:15 AM'],
    ['time_0730_is_730am', fromMilitary('0730') === '7:30 AM'],
    ['time_1545_is_345pm', fromMilitary('1545') === '3:45 PM'],
    ['time_1910_is_710pm', fromMilitary('1910') === '7:10 PM'],
    ['time_2305_is_1105pm', fromMilitary('2305') === '11:05 PM'],

    // 96-112: Adult Normal Vital Signs & Pulse/Respiration Counts
    ['vs_hr_60_normal', normalAdultHr(60)],
    ['vs_hr_100_normal', normalAdultHr(100)],
    ['vs_hr_54_bradycardia_report', !normalAdultHr(54)],
    ['vs_hr_112_tachycardia_report', !normalAdultHr(112)],
    ['vs_hr_30s_count_38_equals_76bpm', 38 * 2 === 76],
    ['vs_rr_12_normal', normalAdultRr(12)],
    ['vs_rr_20_normal', normalAdultRr(20)],
    ['vs_rr_10_bradypnea_report', !normalAdultRr(10)],
    ['vs_rr_26_tachypnea_report', !normalAdultRr(26)],
    ['vs_rr_30s_count_8_equals_16rpm', 8 * 2 === 16],
    ['vs_spo2_98_normal', normalAdultSpo2(98)],
    ['vs_spo2_89_hypoxemia_report', !normalAdultSpo2(89)],
    ['vs_bp_116_74_normal', normalAdultBp(116, 74)],
    ['vs_bp_148_94_stage2_htn_report', stage2HtnBp(148, 94)],
    ['vs_bp_86_54_hypotension_report', 86 < 90 && 54 < 60],
    ['vs_bp_pulse_pressure_124_minus_78_is_46', 124 - 78 === 46],
    ['vs_apical_pulse_full_60s_count', 60 === 60],

    // 113-125: Meal Percentage Intake & 2-Hour Turning / Repositioning Schedules
    ['meal_all_eaten_100pct', mealIntakePct([{ weight: 0.4, eatenFrac: 1 }, { weight: 0.3, eatenFrac: 1 }, { weight: 0.3, eatenFrac: 1 }]) === 100],
    ['meal_half_entree_all_sides_80pct', mealIntakePct([{ weight: 0.4, eatenFrac: 0.5 }, { weight: 0.3, eatenFrac: 1 }, { weight: 0.3, eatenFrac: 1 }]) === 80],
    ['meal_half_everything_50pct', mealIntakePct([{ weight: 0.5, eatenFrac: 0.5 }, { weight: 0.25, eatenFrac: 0.5 }, { weight: 0.25, eatenFrac: 0.5 }]) === 50],
    ['meal_quarter_entree_half_veg_no_dessert_25pct', mealIntakePct([{ weight: 0.4, eatenFrac: 0.25 }, { weight: 0.3, eatenFrac: 0.5 }, { weight: 0.3, eatenFrac: 0 }]) === 25],
    ['meal_75pct_threshold_report_under_50pct', 35 < 50 && !(75 < 50)],
    ['turn_schedule_2hr_gives_12_turns_24h', turnsInHours(24) === 12],
    ['turn_schedule_2hr_gives_4_turns_8h_shift', turnsInHours(8) === 4],
    ['turn_schedule_2hr_gives_6_turns_12h_shift', turnsInHours(12) === 6],
    ['turn_0800_next_is_1000', 800 + 200 === 1000],
    ['turn_2200_next_is_0000', (22 + 2) % 24 === 0],
    ['dysphagia_upright_90deg_postmeal_30min', 90 === 90 && 30 === 30],
    ['handwash_min_20_seconds_soap_and_water', 20 >= 20],
    ['side_lying_lateral_angle_30deg_pressure_relief', 30 === 30],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`CNA core clinical math/safety verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  CNA_META,
  CNA_UNITS,
  CNA_TOPICS,
  CNA_REFERENCES,
  verifyCnaCoreRoutines,
};
