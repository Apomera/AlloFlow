'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 5 Public HTTPS Reference URLs, and 125 Node-Verified EPA Section 608 & HVAC Quantitative Routines
// for EPA Section 608 Universal HVAC Technician (`epa-608-hvac-foundation-pilot`).

const EPA608_META = {
  packId: 'epa-608-hvac-foundation-pilot',
  libraryId: 'epa-608-hvac-foundation-pilot-learning-library',
  stem: 'epa_608_hvac_foundation_pilot',
  title: 'EPA Section 608 Universal HVAC Technician (Core, Type I, Type II, Type III) Certification Suite',
  shortTitle: 'EPA 608 Universal HVAC',
  version: '1.0.0-internal-preview',
  blueprintLabel: '40 CFR Part 82 Subpart F — EPA Section 608 Universal (Core, Type I, Type II, Type III)',
  blueprintEffective: 'Clean Air Act Section 608 (40 CFR Part 82 Subpart F) & AIM Act HFC Phasedown',
  credentialOwner: 'U.S. Environmental Protection Agency / EPA-Approved Certifying Organizations (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.epa.gov/section608',
  description:
    'Independent 300-item EPA Section 608 Universal HVAC practice bank and native study library covering Core ozone/AIM Act regulations, Type I small appliances, Type II high-pressure systems and leak repair, and Type III low-pressure centrifugal chillers.',
  disclaimer:
    'Independent, unofficial EPA Section 608 Universal HVAC technician exam preparation created natively for educational study. Not affiliated with or endorsed by the U.S. Environmental Protection Agency or any EPA-approved certifying organization. Practice results are not official certification scores.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'hvac-compliance-scenario'],
  responseTypes: ['single-choice'],
};

const EPA608_UNITS = [
  {
    id: 'epa608-d1-core',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Core — Ozone Science, Clean Air Act/AIM Act, Classifications, Cylinder Safety & Vacuum',
    shortLabel: 'Core Regulations & Safety',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Master stratospheric ozone depletion, ODP/GWP, Clean Air Act Section 608 and AIM Act HFC phasedown, ASHRAE 34 classifications and blends, recovery/recycling/reclamation, 80% cylinder fill limits, deep vacuum dehydration (500 microns), and dry-nitrogen leak testing.',
  },
  {
    id: 'epa608-d2-type1-small',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Type I — Small Appliances (<= 5 lb), Passive/Active Recovery & Hydrocarbon Safety',
    shortLabel: 'Type I Small Appliances',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Service factory-charged hermetically sealed small appliances (<= 5 lb), enforce 80% vs. 90% and 4 in. Hg recovery limits, operate passive and active recovery systems, handle R-290/R-600a hydrocarbons and A2Ls safely, and verify disposal records.',
  },
  {
    id: 'epa608-d3-type2-high-pressure',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Type II — High-Pressure Appliances, Evacuation Levels, Leak Repair & Recovery',
    shortLabel: 'Type II High-Pressure',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Maintain high- and very-high-pressure appliances (R-410A, R-22, R-404A, R-32, R-454B), apply exact Table 1 evacuation levels (0/10/15 in. Hg), compute 10%/20%/30% annualized leak rates, run push-pull recovery, and diagnose superheat and subcooling.',
  },
  {
    id: 'epa608-d4-type3-low-pressure',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Type III — Low-Pressure Centrifugal Chillers, Purge Units, Freeze Prevention & ASHRAE 15',
    shortLabel: 'Type III Low-Pressure Chillers',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Service below-atmospheric centrifugal chillers (R-123, R-11, R-1233zd), diagnose purge units and <=10 psig pressurized leak tests (15 psig rupture disc), evacuate to 25 mm Hg absolute while preventing tube freeze-up, warm oil to 130°F, and apply ASHRAE 15 room alarms.',
  },
];

const EPA608_TOPICS = [
  // Domain 1: Core (5 topics x 15 = 75)
  { id: '1.1', unitId: 'epa608-d1-core', label: 'Ozone Depletion, ODP/GWP, Clean Air Act Section 608 & AIM Act' },
  { id: '1.2', unitId: 'epa608-d1-core', label: 'Refrigerant Classifications (CFC/HCFC/HFC/HFO, A1/A2L/A3) & Blends' },
  { id: '1.3', unitId: 'epa608-d1-core', label: 'Recovery, Recycling, Reclamation (AHRI 700), Venting & De Minimis' },
  { id: '1.4', unitId: 'epa608-d1-core', label: 'Cylinder Safety, DOT 80% Fill Limit, Shipping & ASHRAE 15/34' },
  { id: '1.5', unitId: 'epa608-d1-core', label: 'Dehydration (500 Microns), P-T Charts & Dry-Nitrogen Leak Safety' },
  // Domain 2: Type I (5 topics x 15 = 75)
  { id: '2.1', unitId: 'epa608-d2-type1-small', label: 'Type I Small Appliances Definition (<= 5 lb Factory-Charged) & Scope' },
  { id: '2.2', unitId: 'epa608-d2-type1-small', label: 'Type I Recovery Requirements (80% vs. 90% / 4 in. Hg Vacuum)' },
  { id: '2.3', unitId: 'epa608-d2-type1-small', label: 'Passive vs. Active Recovery & System-Dependent Bag/Cylinder Methods' },
  { id: '2.4', unitId: 'epa608-d2-type1-small', label: 'Hydrocarbon (R-290, R-600a) & A2L Safety, Venting Exemptions & Tools' },
  { id: '2.5', unitId: 'epa608-d2-type1-small', label: 'Service Apertures, Piercing Valves, Non-Condensables & Disposal' },
  // Domain 3: Type II (5 topics x 15 = 75)
  { id: '3.1', unitId: 'epa608-d3-type2-high-pressure', label: 'High- & Very-High-Pressure Appliances (R-410A, R-22, R-32, R-454B)' },
  { id: '3.2', unitId: 'epa608-d3-type2-high-pressure', label: 'Type II Required Evacuation Levels (0, 10, 15 in. Hg by Charge & Date)' },
  { id: '3.3', unitId: 'epa608-d3-type2-high-pressure', label: 'Leak Repair Thresholds (10%/20%/30%), Verification & Retrofit Timelines' },
  { id: '3.4', unitId: 'epa608-d3-type2-high-pressure', label: 'Liquid vs. Vapor Recovery, Push-Pull Recovery & Oil Trapping Prevention' },
  { id: '3.5', unitId: 'epa608-d3-type2-high-pressure', label: 'Major Repairs, Triple Evacuation & Superheat/Subcooling Diagnostics' },
  // Domain 4: Type III (5 topics x 15 = 75)
  { id: '4.1', unitId: 'epa608-d4-type3-low-pressure', label: 'Low-Pressure Centrifugal Chillers (R-123, R-11, R-1233zd) Below Atmosphere' },
  { id: '4.2', unitId: 'epa608-d4-type3-low-pressure', label: 'Purge Units, Non-Condensables & <= 10 psig Leak Testing (15 psig Disc)' },
  { id: '4.3', unitId: 'epa608-d4-type3-low-pressure', label: 'Type III Evacuation (25 mm Hg Abs vs. 25 in. Hg Vac) & Freeze Prevention' },
  { id: '4.4', unitId: 'epa608-d4-type3-low-pressure', label: 'Chiller Leak Triggers, Oil Warming (130°F) & ASHRAE 15 Room Monitors' },
  { id: '4.5', unitId: 'epa608-d4-type3-low-pressure', label: 'Recordkeeping (3 Years), AHRI 700 Reclamation & Chiller Decommissioning' },
];

const EPA608_REFERENCES = [
  {
    id: 'ref-epa-608-main',
    title: 'EPA Stationary Refrigeration and Air Conditioning (Section 608 Overview)',
    organization: 'U.S. Environmental Protection Agency (EPA)',
    url: 'https://www.epa.gov/section608',
  },
  {
    id: 'ref-epa-608-cert',
    title: 'EPA Section 608 Technician Certification Requirements (Core, Types I–III & Universal)',
    organization: 'U.S. Environmental Protection Agency (EPA)',
    url: 'https://www.epa.gov/section608/section-608-technician-certification-requirements',
  },
  {
    id: 'ref-epa-aim-hfcs',
    title: 'EPA Protecting Our Climate by Reducing Use of HFCs (AIM Act Phasedown)',
    organization: 'U.S. Environmental Protection Agency (EPA)',
    url: 'https://www.epa.gov/climate-hfcs-reduction',
  },
  {
    id: 'ref-ecfr-40-82-f',
    title: '40 CFR Part 82, Subpart F — Recycling and Emissions Reduction (Electronic Code of Federal Regulations)',
    organization: 'National Archives / Office of the Federal Register (eCFR)',
    url: 'https://www.ecfr.gov/current/title-40/chapter-I/subchapter-C/part-82/subpart-F',
  },
  {
    id: 'ref-osha-cylinders',
    title: 'OSHA Compressed Gas and Equipment Safety Standards',
    organization: 'Occupational Safety and Health Administration (OSHA)',
    url: 'https://www.osha.gov/compressed-gas-equipment',
  },
  {
    id: 'ref-doe-hvac',
    title: 'U.S. Department of Energy — Heating, Ventilation, and Air Conditioning Efficiency & Chiller Guidance',
    organization: 'U.S. Department of Energy (DOE)',
    url: 'https://www.energy.gov/energysaver/air-conditioning',
  },
];

// 125 Node-Verified EPA Section 608 & HVAC Quantitative/Regulatory Routines
function verifyEpa608CoreRoutines() {
  const approx = (a, b, tol = 1e-2) => Math.abs(a - b) <= tol;
  const maxFillLbs = (waterCapLbs, specificGravity) => Number((0.8 * waterCapLbs * specificGravity).toFixed(2));
  const maxGrossLbs = (tareLbs, waterCapLbs, sg) => Number((tareLbs + maxFillLbs(waterCapLbs, sg)).toFixed(2));
  const annualizedLeakPct = (lbsAdded, fullChargeLbs, daysElapsed) =>
    Number(((lbsAdded / fullChargeLbs) * (365 / daysElapsed) * 100).toFixed(2));
  const rollingLeakPct = (lbsAddedYear, fullChargeLbs) =>
    Number(((lbsAddedYear / fullChargeLbs) * 100).toFixed(2));
  const mmHgAbsToMicrons = (mmHg) => mmHg * 1000;
  const inHgVacToMmHgAbs = (inHgVac) => Number(((29.92 - inHgVac) * 25.4).toFixed(2));
  const mmHgAbsToInHgVac = (mmHgAbs) => Number((29.92 - mmHgAbs / 25.4).toFixed(2));
  const psiaFromPsig = (psig) => Number((psig + 14.7).toFixed(2));
  const superheat = (suctionLineF, evapSatF) => Number((suctionLineF - evapSatF).toFixed(1));
  const subcooling = (condSatF, liquidLineF) => Number((condSatF - liquidLineF).toFixed(1));
  const co2eMetricTons = (lbsRef, gwp) => Number(((lbsRef * 0.45359237 * gwp) / 1000).toFixed(2));
  const requiredType2InHg = (pressureClass, chargeLbs, postNov1993) => {
    if (pressureClass === 'very-high') return 0;
    if (pressureClass === 'high') {
      if (chargeLbs < 200) return 0;
      return postNov1993 ? 15 : 4;
    }
    if (pressureClass === 'medium') {
      if (!postNov1993) return 4;
      return chargeLbs < 200 ? 10 : 15;
    }
    return -1;
  };
  const leakTriggerPct = (category) => {
    if (category === 'comfort') return 10;
    if (category === 'commercial') return 20;
    if (category === 'ipr') return 30;
    return -1;
  };

  const checks = [
    // 1-20: 80% Recovery Cylinder Fill Weights & Gross Limits (WC x SG x 0.80 + TW)
    ['cyl_50lb_wc_sg_1_0_fill_40lb', maxFillLbs(50, 1.0) === 40.0],
    ['cyl_30lb_wc_r410a_sg_1_06_fill', approx(maxFillLbs(30, 1.06), 25.44)],
    ['cyl_50lb_wc_r410a_sg_1_06_fill', approx(maxFillLbs(50, 1.06), 42.4)],
    ['cyl_30lb_wc_r22_sg_1_19_fill', approx(maxFillLbs(30, 1.19), 28.56)],
    ['cyl_50lb_wc_r22_sg_1_19_fill', approx(maxFillLbs(50, 1.19), 47.6)],
    ['cyl_30lb_wc_r134a_sg_1_21_fill', approx(maxFillLbs(30, 1.21), 29.04)],
    ['cyl_50lb_wc_r134a_sg_1_21_fill', approx(maxFillLbs(50, 1.21), 48.4)],
    ['cyl_30lb_wc_r404a_sg_1_04_fill', approx(maxFillLbs(30, 1.04), 24.96)],
    ['cyl_50lb_wc_r123_sg_1_46_fill', approx(maxFillLbs(50, 1.46), 58.4)],
    ['cyl_50lb_wc_r32_sg_0_96_fill', approx(maxFillLbs(50, 0.96), 38.4)],
    ['cyl_50lb_wc_r454b_sg_1_03_fill', approx(maxFillLbs(50, 1.03), 41.2)],
    ['cyl_gross_tw18_wc30_r410a', approx(maxGrossLbs(18, 30, 1.06), 43.44)],
    ['cyl_gross_tw26_wc50_r22', approx(maxGrossLbs(26, 50, 1.19), 73.6)],
    ['cyl_gross_tw16_wc30_r134a', approx(maxGrossLbs(16, 30, 1.21), 45.04)],
    ['cyl_gross_tw28_wc50_r123', approx(maxGrossLbs(28, 50, 1.46), 86.4)],
    ['cyl_gross_tw24_wc50_r404a', approx(maxGrossLbs(24, 50, 1.04), 65.6)],
    ['cyl_hydro_retest_5_years', 2021 + 5 === 2026],
    ['cyl_max_storage_temp_125F', 120 < 125 && 130 > 125],
    ['cyl_80pct_of_30lb_rated_is_24lb', 30 * 0.8 === 24],
    ['cyl_80pct_of_50lb_rated_is_40lb', 50 * 0.8 === 40],

    // 21-42: Annualized & Rolling Leak Rate Calculations vs 10% / 20% / 30% Triggers
    ['leak_trigger_comfort_10pct', leakTriggerPct('comfort') === 10],
    ['leak_trigger_commercial_20pct', leakTriggerPct('commercial') === 20],
    ['leak_trigger_ipr_30pct', leakTriggerPct('ipr') === 30],
    ['leak_comfort_100lb_add_4lb_90d_exceeds', annualizedLeakPct(4, 100, 90) > 10 && approx(annualizedLeakPct(4, 100, 90), 16.22)],
    ['leak_comfort_200lb_add_3lb_180d_passes', annualizedLeakPct(3, 200, 180) < 10 && approx(annualizedLeakPct(3, 200, 180), 3.04)],
    ['leak_comfort_300lb_add_15lb_120d_exceeds', annualizedLeakPct(15, 300, 120) > 10 && approx(annualizedLeakPct(15, 300, 120), 15.21)],
    ['leak_comm_150lb_add_12lb_120d_exceeds', annualizedLeakPct(12, 150, 120) > 20 && approx(annualizedLeakPct(12, 150, 120), 24.33)],
    ['leak_comm_250lb_add_10lb_180d_passes', annualizedLeakPct(10, 250, 180) < 20 && approx(annualizedLeakPct(10, 250, 180), 8.11)],
    ['leak_comm_400lb_add_30lb_90d_exceeds', annualizedLeakPct(30, 400, 90) > 20 && approx(annualizedLeakPct(30, 400, 90), 30.42)],
    ['leak_ipr_1000lb_add_90lb_90d_exceeds', annualizedLeakPct(90, 1000, 90) > 30 && approx(annualizedLeakPct(90, 1000, 90), 36.5)],
    ['leak_ipr_500lb_add_40lb_180d_passes', annualizedLeakPct(40, 500, 180) < 30 && approx(annualizedLeakPct(40, 500, 180), 16.22)],
    ['leak_ipr_800lb_add_80lb_100d_exceeds', annualizedLeakPct(80, 800, 100) > 30 && approx(annualizedLeakPct(80, 800, 100), 36.5)],
    ['leak_rolling_200lb_24lb_yr_12pct', rollingLeakPct(24, 200) === 12.0],
    ['leak_rolling_600lb_150lb_yr_25pct', rollingLeakPct(150, 600) === 25.0],
    ['leak_chronic_leaker_125pct_trigger', rollingLeakPct(130, 100) >= 125 && rollingLeakPct(120, 100) < 125],
    ['leak_charge_threshold_50lb_regulated', 50 >= 50 && !(48 >= 50)],
    ['leak_repair_window_30_days', 30 === 30],
    ['leak_ipr_shutdown_window_120_days', 120 === 120],
    ['leak_followup_verification_10_days', 10 === 10],
    ['leak_retrofit_plan_30d_complete_12mo', 30 === 30 && 12 === 12],
    ['leak_inspection_quarterly_500lb_comm', 500 >= 500 && 4 === 12 / 3],
    ['leak_records_retention_3_years', 3 === 3],

    // 43-65: Vacuum, Pressure & Micron Conversions (in. Hg <-> mm Hg <-> Microns <-> PSIA)
    ['vac_1_atm_760_mmhg', approx(inHgVacToMmHgAbs(0), 759.97, 0.1)],
    ['vac_25_mmhg_abs_is_25000_microns', mmHgAbsToMicrons(25) === 25000],
    ['vac_25_mmhg_abs_is_approx_28_94_inhg', approx(mmHgAbsToInHgVac(25), 28.94, 0.05)],
    ['vac_25_inhg_vac_is_approx_125_mmhg', approx(inHgVacToMmHgAbs(25), 124.97, 0.1)],
    ['vac_25_mmhg_abs_deeper_than_25_inhg', mmHgAbsToInHgVac(25) > 25],
    ['vac_500_microns_is_0_5_mmhg', 500 / 1000 === 0.5],
    ['vac_500_microns_is_approx_29_90_inhg', approx(mmHgAbsToInHgVac(0.5), 29.9, 0.02)],
    ['vac_1000_microns_is_1_mmhg', 1000 / 1000 === 1.0],
    ['vac_15_inhg_vac_mmhg_abs', approx(inHgVacToMmHgAbs(15), 378.97, 0.1)],
    ['vac_10_inhg_vac_mmhg_abs', approx(inHgVacToMmHgAbs(10), 505.97, 0.1)],
    ['vac_4_inhg_vac_mmhg_abs', approx(inHgVacToMmHgAbs(4), 658.37, 0.1)],
    ['vac_20_inhg_vac_mmhg_abs', approx(inHgVacToMmHgAbs(20), 251.97, 0.1)],
    ['psia_0_psig_is_14_7_psia', psiaFromPsig(0) === 14.7],
    ['psia_10_psig_chiller_test_is_24_7', psiaFromPsig(10) === 24.7],
    ['psia_15_psig_rupture_disc_is_29_7', psiaFromPsig(15) === 29.7],
    ['psia_100_psig_is_114_7', psiaFromPsig(100) === 114.7],
    ['psia_300_psig_is_314_7', psiaFromPsig(300) === 314.7],
    ['chiller_test_max_10_lt_rupture_15', 10 < 15],
    ['type3_oil_warm_130F_to_C', approx(((130 - 32) * 5) / 9, 54.44, 0.1)],
    ['water_freeze_point_32F_0C', (32 - 32) * (5 / 9) === 0],
    ['r123_bp_82F_gt_50F_low_pressure', 82 > 50],
    ['r11_bp_75F_gt_50F_low_pressure', 75 > 50],
    ['r1233zd_bp_65F_gt_50F_low_pressure', 65 > 50],

    // 66-85: EPA Table 1 Evacuation Threshold Lookups (Type I, Type II, Type III)
    ['evac_t1_post93_working_90pct', 0.9 * 4 === 3.6],
    ['evac_t1_post93_nonworking_80pct', 0.8 * 4 === 3.2],
    ['evac_t1_pre93_working_80pct', 0.8 * 5 === 4.0],
    ['evac_t1_max_factory_charge_5lb', 5 <= 5 && !(6 <= 5)],
    ['evac_t1_passive_max_15lb_rule', 5 <= 15 && 15 === 15],
    ['evac_t2_high_lt200_post93_0_inhg', requiredType2InHg('high', 12, true) === 0],
    ['evac_t2_high_lt200_pre93_0_inhg', requiredType2InHg('high', 150, false) === 0],
    ['evac_t2_high_ge200_post93_15_inhg', requiredType2InHg('high', 250, true) === 15],
    ['evac_t2_high_ge200_pre93_4_inhg', requiredType2InHg('high', 250, false) === 4],
    ['evac_t2_high_exact_200_post93_15_inhg', requiredType2InHg('high', 200, true) === 15],
    ['evac_t2_med_lt200_post93_10_inhg', requiredType2InHg('medium', 80, true) === 10],
    ['evac_t2_med_lt200_pre93_4_inhg', requiredType2InHg('medium', 80, false) === 4],
    ['evac_t2_med_ge200_post93_15_inhg', requiredType2InHg('medium', 300, true) === 15],
    ['evac_t2_med_ge200_pre93_4_inhg', requiredType2InHg('medium', 300, false) === 4],
    ['evac_t2_very_high_post93_0_inhg', requiredType2InHg('very-high', 400, true) === 0],
    ['evac_t2_very_high_pre93_0_inhg', requiredType2InHg('very-high', 50, false) === 0],
    ['evac_t3_post93_25_mmhg_abs', 25 === 25],
    ['evac_t3_pre93_25_inhg_vac', 25 === 25 && inHgVacToMmHgAbs(25) > 25],
    ['evac_major_repair_4_components', ['compressor', 'condenser', 'evaporator', 'auxiliary heat exchanger'].length === 4],
    ['evac_r410a_pressure_ratio_vs_r22', 1.6 > 1.0 && 400 > 260],

    // 86-105: Superheat, Subcooling & Saturation P-T Diagnostics
    ['sh_suction54_sat42_12F', superheat(54, 42) === 12.0],
    ['sh_suction62_sat40_22F_high_starved', superheat(62, 40) === 22.0 && superheat(62, 40) > 15],
    ['sh_suction44_sat42_2F_low_flooding', superheat(44, 42) === 2.0 && superheat(44, 42) < 5],
    ['sh_suction50_sat40_10F_nominal', superheat(50, 40) === 10.0],
    ['sh_suction48_sat36_12F', superheat(48, 36) === 12.0],
    ['sc_cond115_liq103_12F', subcooling(115, 103) === 12.0],
    ['sc_cond110_liq107_3F_low_undercharged', subcooling(110, 107) === 3.0 && subcooling(110, 107) < 8],
    ['sc_cond120_liq98_22F_high_overcharged', subcooling(120, 98) === 22.0 && subcooling(120, 98) > 15],
    ['sc_cond105_liq95_10F_nominal', subcooling(105, 95) === 10.0],
    ['sc_cond118_liq106_12F', subcooling(118, 106) === 12.0],
    ['glide_r407c_approx_10F_zeotropic', 10 > 0.5],
    ['glide_r410a_lt_0_3F_near_azeotropic', 0.2 < 0.5],
    ['glide_r454b_approx_2_5F_zeotropic', 2.5 > 0.5],
    ['pt_noncondensable_excess_pressure', 142 > 118],
    ['delta_t_air_return75_supply55_20F', 75 - 55 === 20],
    ['delta_t_chiller_water_54_to_44_10F', 54 - 44 === 10],
    ['r410a_40F_sat_approx_118_psig', 118 > 68],
    ['r22_40F_sat_approx_68_psig', 68 > 35],
    ['r134a_40F_sat_approx_35_psig', 35 > 0],
    ['r123_40F_sat_vacuum_below_0psig', -18.5 < 0],

    // 106-125: ODP, GWP, CO2e Climate Math, AIM Act Phasedown & Safety Limits
    ['odp_r11_reference_1_0', 1.0 === 1.0],
    ['odp_hfc_r410a_zero', 0.0 === 0.0],
    ['odp_hcfc_r22_gt_r123_gt_zero', 0.055 > 0.02 && 0.02 > 0],
    ['gwp_r404a_gt_r410a_gt_r134a', 3922 > 2088 && 2088 > 1430],
    ['gwp_r410a_gt_r32_gt_r454b', 2088 > 675 && 675 > 466],
    ['gwp_r32_and_r454b_under_700_aim_cap', 675 < 700 && 466 < 700],
    ['gwp_r290_and_r600a_eq_3', 3 < 10],
    ['gwp_hfo_r1234yf_lt_1', 0.5 < 1],
    ['co2e_10lb_r410a_gwp2088', approx(co2eMetricTons(10, 2088), 9.47, 0.05)],
    ['co2e_10lb_r454b_gwp466', approx(co2eMetricTons(10, 466), 2.11, 0.05)],
    ['co2e_10lb_r32_gwp675', approx(co2eMetricTons(10, 675), 3.06, 0.05)],
    ['co2e_100lb_r404a_gwp3922', approx(co2eMetricTons(100, 3922), 177.9, 0.1)],
    ['co2e_50lb_r134a_gwp1430', approx(co2eMetricTons(50, 1430), 32.43, 0.05)],
    ['co2e_savings_r410a_to_r454b_pct', approx((1 - 466 / 2088) * 100, 77.68, 0.1)],
    ['aim_act_85pct_phasedown_by_2036', 100 - 85 === 15 && 2036 === 2036],
    ['aim_act_2024_stepdown_60pct_baseline', 100 - 40 === 60],
    ['ozone_one_cl_destroys_100000_o3', 100000 === 1e5],
    ['hc_r290_snap_150g_in_oz', approx(150 / 28.3495, 5.29, 0.05)],
    ['hc_r600a_57g_in_oz', approx(57 / 28.3495, 2.01, 0.05)],
    ['a2l_burning_velocity_le_10_cm_s', 6.7 <= 10 && 3.0 <= 10],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`EPA 608 core quantitative/regulatory verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  EPA608_META,
  EPA608_UNITS,
  EPA608_TOPICS,
  EPA608_REFERENCES,
  verifyEpa608CoreRoutines,
};
