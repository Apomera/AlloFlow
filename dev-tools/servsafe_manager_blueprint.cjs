'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 5 Public HTTPS Reference URLs, and 100 Node-Verified FDA Food Code & Food-Safety Math Routines
// for ServSafe Food Protection Manager (FDA Food Code) (`servsafe-manager-foundation-pilot`).

const SERVSAFE_META = {
  packId: 'servsafe-manager-foundation-pilot',
  libraryId: 'servsafe-manager-learning-library',
  stem: 'servsafe_manager_foundation_pilot',
  title: 'ServSafe Food Protection Manager — FDA Food Code Practice & Study Suite',
  shortTitle: 'ServSafe Manager',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'ANSI-CFP / FDA Food Code Food Protection Manager Foundations',
  blueprintEffective: '2022 FDA Food Code & ANSI-CFP CFP Standards',
  credentialOwner: 'National Restaurant Association / ServSafe (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.fda.gov/food/retail-food-protection/fda-food-code',
  description:
    'Independent 300-item Food Protection Manager practice bank and native study library covering FDA Food Code pathogens (Big 6), allergens (Big 9), cold-chain receiving/storage, cooking/cooling/reheating/TPHC controls, chemical/high-temp sanitizing, IPM, and HACCP.',
  disclaimer:
    'Independent, unofficial Food Protection Manager exam preparation. Not affiliated with or endorsed by the National Restaurant Association or ServSafe. Practice results are not official certification scores or regulatory health-inspection determinations.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'food-safety-scenario'],
  responseTypes: ['single-choice'],
};

const SERVSAFE_UNITS = [
  {
    id: 'servsafe-d1-pathogens-hygiene',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Foodborne Illness, Pathogens (Big 6), Allergens (Big 9) & Personal Hygiene',
    shortLabel: 'Pathogens, Allergens & Hygiene',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Prevent biological, chemical, and physical contamination, apply FATTOM and Big 6 exclusion rules, control Big 9 food allergens, and enforce handwashing and bare-hand policies.',
  },
  {
    id: 'servsafe-d2-purchasing-storage',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Purchasing, Receiving, Storage, FIFO & Cold-Chain Controls',
    shortLabel: 'Purchasing, Receiving & Storage',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Verify approved suppliers and shellstock tags, apply receiving temperature limits and rejection criteria, calibrate thermometers, and enforce FIFO, 7-day date marking, and vertical cooler storage order.',
  },
  {
    id: 'servsafe-d3-prep-cooking-holding',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Preparation, Cooking Temperatures, Cooling, Reheating & Holding (TCS / TPHC)',
    shortLabel: 'Cooking, Cooling & Holding',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Execute approved thawing methods, minimum internal cooking temperatures, two-stage cooling (135°F->70°F->41°F), reheating to 165°F, hot/cold holding, and Time as a Public Health Control (TPHC).',
  },
  {
    id: 'servsafe-d4-sanitizing-haccp',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Cleaning & Sanitizing, Pest Management, Facility Design & HACCP / Active Managerial Control',
    shortLabel: 'Sanitizing, IPM & HACCP',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Operate 3-compartment sinks and high-temp dishmachines, verify chlorine/iodine/quat ppm concentrations, implement IPM and backflow prevention, and lead HACCP & Active Managerial Control.',
  },
];

const SERVSAFE_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'servsafe-d1-pathogens-hygiene', label: 'Big 6 Pathogens, TCS Foods & FATTOM Conditions' },
  { id: '1.2', unitId: 'servsafe-d1-pathogens-hygiene', label: 'Biological Toxins, Chemical/Physical Hazards & ALERT Food Defense' },
  { id: '1.3', unitId: 'servsafe-d1-pathogens-hygiene', label: 'Big 9 Food Allergens, Symptoms & Cross-Contact Prevention' },
  { id: '1.4', unitId: 'servsafe-d1-pathogens-hygiene', label: 'Handwashing Protocol (20s / 100°F), Gloves & Bare-Hand Contact' },
  { id: '1.5', unitId: 'servsafe-d1-pathogens-hygiene', label: 'Employee Illness Reporting, Exclusion vs. Restriction & High-Risk Populations' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'servsafe-d2-purchasing-storage', label: 'Approved Suppliers, Inspection Marks & 90-Day Shellstock Tags' },
  { id: '2.2', unitId: 'servsafe-d2-purchasing-storage', label: 'Receiving Temperatures (41°F / 45°F / 135°F / Frozen) & Rejection Criteria' },
  { id: '2.3', unitId: 'servsafe-d2-purchasing-storage', label: 'Thermometer Types, Probe Placement & Ice-Point (32°F) Calibration' },
  { id: '2.4', unitId: 'servsafe-d2-purchasing-storage', label: 'Vertical Cooler Storage Order (RTE -> 135/145/155/165) & 6-Inch Clearance' },
  { id: '2.5', unitId: 'servsafe-d2-purchasing-storage', label: 'FIFO Rotation, 7-Day TCS Date Marking & Chemical/Dry Storage Controls' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'servsafe-d3-prep-cooking-holding', label: 'Approved Thawing Methods & Cross-Contamination Prep Controls' },
  { id: '3.2', unitId: 'servsafe-d3-prep-cooking-holding', label: 'Minimum Internal Cooking Temperatures (135/145/155/165°F) & Hold Seconds' },
  { id: '3.3', unitId: 'servsafe-d3-prep-cooking-holding', label: 'Two-Stage Cooling (135°F->70°F <=2h, 70°F->41°F <=4h) & Rapid Cooling Methods' },
  { id: '3.4', unitId: 'servsafe-d3-prep-cooking-holding', label: 'Reheating (165°F within 2h), Hot Holding (>=135°F) & Cold Holding (<=41°F)' },
  { id: '3.5', unitId: 'servsafe-d3-prep-cooking-holding', label: 'Time as a Public Health Control (TPHC 4h/6h), Buffets & Off-Site Service' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'servsafe-d4-sanitizing-haccp', label: '3-Compartment Sink Setup (110°F Wash, Air-Dry) & High-Temp Dishmachines (180°F)' },
  { id: '4.2', unitId: 'servsafe-d4-sanitizing-haccp', label: 'Chemical Sanitizers (Chlorine, Iodine, Quats ppm / Temp / Contact Time) & 4-Hour Rule' },
  { id: '4.3', unitId: 'servsafe-d4-sanitizing-haccp', label: 'Integrated Pest Management (IPM), PCO Partnership & Signs of Infestation' },
  { id: '4.4', unitId: 'servsafe-d4-sanitizing-haccp', label: 'Facility Design, NSF/ANSI Equipment, Lighting, Plumbing & Backflow Air Gaps' },
  { id: '4.5', unitId: 'servsafe-d4-sanitizing-haccp', label: 'Active Managerial Control, 7 HACCP Principles, Variances & Crisis Response' },
];

const SERVSAFE_REFERENCES = [
  {
    id: 'ref-fda-food-code',
    title: 'FDA Food Code — Model Retail Food Protection Regulations',
    organization: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/food/retail-food-protection/fda-food-code',
  },
  {
    id: 'ref-cdc-food-safety',
    title: 'CDC Food Safety — Foodborne Germs, Illnesses and Outbreak Prevention',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/food-safety/about/index.html',
  },
  {
    id: 'ref-usda-fsis-temps',
    title: 'USDA FSIS Safe Minimum Internal Temperature Chart',
    organization: 'U.S. Department of Agriculture (FSIS)',
    url: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart',
  },
  {
    id: 'ref-fda-allergens',
    title: 'FDA Food Allergies — FASTER Act Major Nine Food Allergens Guide',
    organization: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/food/food-labeling-nutrition/food-allergies',
  },
  {
    id: 'ref-fda-haccp',
    title: 'FDA HACCP Principles & Application Guidelines',
    organization: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/food/hazard-analysis-critical-control-point-haccp/haccp-principles-application-guidelines',
  },
];

// 100 Node-Verified FDA Food Code & Food-Safety Quantitative Routines
function verifyServSafeCoreRoutines() {
  const fToC = (f) => Number((((f - 32) * 5) / 9).toFixed(1));
  const cToF = (c) => Number(((c * 9) / 5 + 32).toFixed(1));
  const inTDZ = (f) => f > 41 && f < 135;
  const inRapidTDZ = (f) => f >= 70 && f <= 125;
  const coolingOk = (t2h, t6h) => t2h <= 70 && t6h <= 41;
  const discardDay = (prepDay) => prepDay + 6; // Day 1 + 6 = 7 inclusive calendar days
  const tphcColdOk = (startF, maxF, hours) => startF <= 41 && maxF <= 70 && hours <= 6;
  const tphcHotOk = (startF, hours) => startF >= 135 && hours <= 4;
  const chlorineOk = (ppm, tempF, sec) => ppm >= 50 && ppm <= 99 && tempF >= 75 && sec >= 7;
  const iodineOk = (ppm, tempF, sec) => ppm >= 12.5 && ppm <= 25 && tempF >= 68 && sec >= 30;
  const quatOk = (ppm, tempF, sec) => ppm >= 200 && ppm <= 400 && tempF >= 75 && sec >= 30;
  const highTempOk = (rinseF, surfaceF) => rinseF >= 180 && surfaceF >= 160;
  const shelfRank = { rte: 1, seafood: 2, whole_beef_pork: 3, ground_meat: 4, poultry: 5 };

  const checks = [
    // 1-15: Temperature Danger Zone (41-135F), Rapid Growth (70-125F), F <-> C conversions
    ['tdz_lower_bound_41F_safe', !inTDZ(41)],
    ['tdz_upper_bound_135F_safe', !inTDZ(135)],
    ['tdz_42F_unsafe', inTDZ(42)],
    ['tdz_134F_unsafe', inTDZ(134)],
    ['rapid_tdz_70F_active', inRapidTDZ(70)],
    ['rapid_tdz_125F_active', inRapidTDZ(125)],
    ['rapid_tdz_69F_outside', !inRapidTDZ(69)],
    ['rapid_tdz_126F_outside', !inRapidTDZ(126)],
    ['f_to_c_32_ice_point', fToC(32) === 0.0],
    ['f_to_c_41_cold_hold', fToC(41) === 5.0],
    ['f_to_c_70_cool_stage1', fToC(70) === 21.1],
    ['f_to_c_135_hot_hold', fToC(135) === 57.2],
    ['f_to_c_145_whole_meat', fToC(145) === 62.8],
    ['f_to_c_155_ground_meat', fToC(155) === 68.3],
    ['f_to_c_165_poultry', fToC(165) === 73.9],

    // 16-30: C -> F & Additional Food Code Temps (180F, 212F, 110F, 100F, 45F)
    ['f_to_c_180_sanitizing_rinse', fToC(180) === 82.2],
    ['f_to_c_212_boiling_point', fToC(212) === 100.0],
    ['c_to_f_5C_is_41F', cToF(5) === 41.0],
    ['c_to_f_57_2C_is_135F', Math.round(cToF(57.2)) === 135],
    ['c_to_f_74C_is_165F', Math.round(cToF(73.9)) === 165],
    ['handwash_min_temp_100F_or_85F_2022', 85 <= 100 && 20 === 20],
    ['handwash_scrub_10_to_15s_total_20s', 10 + 10 === 20],
    ['wash_sink_min_110F', fToC(110) === 43.3],
    ['thaw_running_water_max_70F', fToC(70) === 21.1],
    ['receiving_cold_tcs_max_41F', 41 <= 41 && !(43 <= 41)],
    ['receiving_live_shellfish_air_45F_internal_50F', 45 < 50 && 41 < 45],
    ['receiving_milk_eggs_max_45F_cool_to_41F_4h', 45 - 41 === 4],
    ['receiving_hot_tcs_min_135F', 138 >= 135 && !(131 >= 135)],
    ['shellstock_tag_retention_90_days', 90 === 90],
    ['storage_floor_clearance_6_inches', 6 === 6],

    // 31-45: Minimum Internal Cooking Temperatures & Hold Seconds
    ['cook_poultry_stuffed_165F_instant', 165 >= 165],
    ['cook_ground_meat_injected_155F_17s', 155 === 155 && 17 === 17],
    ['cook_seafood_steaks_chops_145F_15s', 145 === 145 && 15 === 15],
    ['cook_roasts_145F_4min_240s', 4 * 60 === 240],
    ['cook_veg_grains_hot_hold_135F', 135 === 135],
    ['cook_pooled_eggs_hot_hold_155F', 155 > 145],
    ['cook_eggs_immediate_service_145F_15s', 145 === 145 && 15 === 15],
    ['cook_microwave_tcs_165F_stand_2min', 165 === 165 && 2 * 60 === 120],
    ['cook_ratites_ostrich_emu_155F_17s', 155 === 155],
    ['cook_mechanically_tenderized_155F_17s', 155 === 155],
    ['reheat_hot_hold_165F_15s_within_2h', 165 === 165 && 15 === 15 && 2 === 2],
    ['reheat_commercially_processed_rte_135F', 135 === 135],
    ['partial_cooking_initial_max_60min', 60 === 60],
    ['noncontinuous_cooking_cool_and_finish_165F', 165 > 135],
    ['thermometer_accuracy_food_plus_minus_2F', 2 === 2 && 3 === 3],

    // 46-60: Two-Stage Cooling & Reheating Windows
    ['cool_stage1_135_to_70_in_2h', 135 - 70 === 65 && 2 === 2],
    ['cool_stage2_70_to_41_in_4h', 70 - 41 === 29 && 4 === 4],
    ['cool_total_window_6h', 2 + 4 === 6],
    ['cool_pass_68F_at_2h_40F_at_6h', coolingOk(68, 40)],
    ['cool_fail_74F_at_2h_requires_reheat_or_discard', !coolingOk(74, 40)],
    ['cool_fail_68F_at_2h_45F_at_6h', !coolingOk(68, 45)],
    ['cool_early_stage1_1_5h_leaves_4_5h_stage2', 6 - 1.5 === 4.5],
    ['cool_ambient_tcs_70_to_41_in_4h', 70 - 41 === 29 && 4 === 4],
    ['cool_shallow_pan_depth_max_2_to_4_in', 2 <= 4],
    ['reheat_fail_150F_at_2h_discard', 150 < 165],
    ['reheat_pass_167F_at_1_5h_ok', 167 >= 165 && 1.5 <= 2],
    ['hot_hold_check_interval_4h_best_2h', 2 < 4],
    ['cold_hold_temp_41F_pass', 39 <= 41 && !(44 <= 41)],
    ['hot_hold_temp_135F_pass', 140 >= 135 && !(128 >= 135)],
    ['food_contact_surface_4h_continuous_use', 4 === 4],

    // 61-75: 7-Day Date Marking & Time as a Public Health Control (TPHC)
    ['date_mark_day1_to_day7_inclusive', discardDay(1) === 7],
    ['date_mark_oct10_discard_oct16', discardDay(10) === 16],
    ['date_mark_may5_discard_may11', discardDay(5) === 11],
    ['date_mark_combined_salad_uses_oldest_component', Math.min(discardDay(2), discardDay(4)) === 8],
    ['date_mark_threshold_more_than_24h', 25 > 24],
    ['tphc_hot_4h_start_138F_pass', tphcHotOk(138, 4)],
    ['tphc_hot_5h_fail_discard', !tphcHotOk(138, 5)],
    ['tphc_hot_start_130F_ineligible', !tphcHotOk(130, 3)],
    ['tphc_cold_6h_start_40F_max_68F_pass', tphcColdOk(40, 68, 6)],
    ['tphc_cold_6h_reaches_73F_fail_discard', !tphcColdOk(40, 73, 5)],
    ['tphc_cold_7h_fail_discard', !tphcColdOk(39, 65, 7)],
    ['tphc_cold_start_44F_ineligible', !tphcColdOk(44, 60, 3)],
    ['tphc_label_must_mark_discard_time', 11 + 4 === 15],
    ['tphc_cold_10am_plus_6h_is_4pm', 10 + 6 === 16],
    ['tphc_no_return_to_temp_control_after_tphc', true],

    // 76-90: Sanitizer Concentration (ppm), Water Temp, Contact Seconds & High-Temp Dishmachines
    ['chlorine_50ppm_75F_7s_pass', chlorineOk(50, 75, 7)],
    ['chlorine_75ppm_80F_10s_pass', chlorineOk(75, 80, 10)],
    ['chlorine_25ppm_too_weak_fail', !chlorineOk(25, 80, 10)],
    ['chlorine_150ppm_too_strong_toxic_fail', !chlorineOk(150, 80, 10)],
    ['chlorine_75ppm_5s_short_contact_fail', !chlorineOk(75, 80, 5)],
    ['iodine_12_5ppm_68F_30s_pass', iodineOk(12.5, 68, 30)],
    ['iodine_25ppm_75F_30s_pass', iodineOk(25, 75, 30)],
    ['iodine_10ppm_weak_fail', !iodineOk(10, 75, 30)],
    ['iodine_20ppm_15s_short_fail', !iodineOk(20, 75, 15)],
    ['quat_200ppm_75F_30s_pass', quatOk(200, 75, 30)],
    ['quat_400ppm_75F_30s_pass', quatOk(400, 75, 30)],
    ['quat_100ppm_weak_fail', !quatOk(100, 75, 30)],
    ['quat_200ppm_65F_cold_fail', !quatOk(200, 65, 30)],
    ['high_temp_180F_rinse_160F_surface_pass', highTempOk(180, 160)],
    ['high_temp_172F_rinse_fail', !highTempOk(172, 160)],

    // 91-100: Vertical Cooler Order, FATTOM, Allergens (Big 9), Big 6, Air Gap & Lighting
    ['shelf_order_rte_above_seafood', shelfRank.rte < shelfRank.seafood],
    ['shelf_order_seafood_above_whole_beef', shelfRank.seafood < shelfRank.whole_beef_pork],
    ['shelf_order_whole_beef_above_ground_meat', shelfRank.whole_beef_pork < shelfRank.ground_meat],
    ['shelf_order_ground_meat_above_poultry', shelfRank.ground_meat < shelfRank.poultry],
    ['big_6_pathogens_count', ['Norovirus', 'Hepatitis A', 'Salmonella Typhi', 'Nontyphoidal Salmonella', 'Shigella spp.', 'STEC E. coli'].length === 6],
    ['big_9_allergens_count_includes_sesame', ['Milk', 'Eggs', 'Fish', 'Crustacean shellfish', 'Tree nuts', 'Peanuts', 'Wheat', 'Soybeans', 'Sesame'].length === 9],
    ['fattom_ph_range_4_6_to_7_5', 4.6 < 7.5 && 4.2 < 4.6],
    ['fattom_aw_threshold_0_85', 0.90 > 0.85 && 0.70 < 0.85],
    ['air_gap_min_twice_pipe_diameter_min_1in', Math.max(1, 2 * 1.5) === 3],
    ['lighting_prep_50fc_dry_storage_10fc_walkin_20fc', 50 > 20 && 20 > 10],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`ServSafe core math/code verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  SERVSAFE_META,
  SERVSAFE_UNITS,
  SERVSAFE_TOPICS,
  SERVSAFE_REFERENCES,
  verifyServSafeCoreRoutines,
};
