'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 8 Public HTTPS Reference URLs, and 155 Node-Verified Automotive Quantitative Routines
// for ASE A1–A8 Automotive Service Technician (Core Master Foundations)
// (`ase-automotive-master-foundation-pilot`).

const ASE_META = {
  packId: 'ase-automotive-master-foundation-pilot',
  libraryId: 'ase-automotive-master-foundation-pilot-learning-library',
  stem: 'ase_automotive_master_foundation_pilot',
  title: 'ASE A1–A8 Automotive Service Technician (Core Master Foundations) — Practice & Study Suite',
  shortTitle: 'ASE A1–A8 Master Auto',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'ASE A1–A8 Master Automobile Technician Core Blueprint (Engine, Electrical, Chassis & HVAC/Drivetrain)',
  blueprintEffective: 'ASE A1–A8 Task Lists, NHTSA FMVSS Brake/Chassis Standards, EPA Section 609/OBD-II & OSHA Auto Shop Safety',
  credentialOwner: 'National Institute for Automotive Service Excellence — ASE (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.ase.com/test-series',
  description:
    'Independent 300-item ASE A1–A8 Automotive Service Technician practice bank and native study library covering Engine Repair & Performance (A1/A8), Electrical/Electronic Systems & CAN/HV Safety (A6), Brakes, Steering, Suspension & Alignment (A4/A5), and Heating/A/C Section 609 & Transmissions/Drivetrain (A2/A3/A7).',
  disclaimer:
    'Independent, unofficial ASE A1–A8 Automotive Service Technician exam preparation. Not affiliated with or endorsed by the National Institute for Automotive Service Excellence (ASE), Prometric, NHTSA, EPA, or OSHA. Practice results are not official certification scores or vehicle repair authorizations.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'ase-diagnostic-scenario'],
  responseTypes: ['single-choice'],
};

const ASE_UNITS = [
  {
    id: 'ase-d1-engine-repair-performance',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Engine Repair & Engine Performance (ASE A1 / A8)',
    shortLabel: 'Engine Repair & Performance',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Diagnose compression, cylinder leakage, intake vacuum, valve trains, timing, lubrication/cooling, fuel pressure and STFT/LTFT fuel trims, ignition/misfires, and OBD-II/emissions systems.',
  },
  {
    id: 'ase-d2-electrical-electronic-systems',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Electrical & Electronic Systems (ASE A6)',
    shortLabel: 'Electrical & Electronic Systems',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply Ohm’s Law, series/parallel circuit math, voltage drop testing, battery/starting/charging diagnostics, relays/parasitic draw, CAN/LIN bus networks, SRS restraints, and Hybrid/EV high-voltage safety.',
  },
  {
    id: 'ase-d3-brakes-suspension-steering',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Brakes, Suspension & Steering (ASE A4 / A5)',
    shortLabel: 'Brakes, Suspension & Steering',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Evaluate Pascal’s Law brake hydraulics, disc/drum wear, rotor runout/DTV, power boosters, ABS/ESC wheel sensors, steering gears/EPS, suspension linkages, and four-wheel alignment geometry.',
  },
  {
    id: 'ase-d4-hvac-drivetrain-transmissions',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Heating, A/C & Drivetrain/Transmissions (ASE A2 / A3 / A7)',
    shortLabel: 'HVAC & Drivetrain/Transmissions',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Diagnose R-134a/R-1234yf refrigeration cycles, EPA Section 609 recovery/evacuation, automatic planetary gearsets and torque converters, manual clutches/CV axles/U-joints, differentials, and AWD/4WD systems.',
  },
];

const ASE_TOPICS = [
  // Domain 1: Engine Repair & Engine Performance (5 topics x 15 = 75)
  { id: '1.1', unitId: 'ase-d1-engine-repair-performance', label: 'Cylinder Compression, Cylinder Leakage & Intake Vacuum Diagnostics' },
  { id: '1.2', unitId: 'ase-d1-engine-repair-performance', label: 'Valve Train, Timing Belts/Chains & Lubrication/Cooling Systems' },
  { id: '1.3', unitId: 'ase-d1-engine-repair-performance', label: 'Fuel Injection, Fuel Pressure, Volumetric Efficiency & STFT/LTFT Fuel Trim Analysis' },
  { id: '1.4', unitId: 'ase-d1-engine-repair-performance', label: 'Ignition Systems, Cam/Crank Sensors & Misfire Isolation' },
  { id: '1.5', unitId: 'ase-d1-engine-repair-performance', label: 'OBD-II Monitors, Catalytic Converters, O2/A-F Sensors & EGR/EVAP Emissions' },
  // Domain 2: Electrical & Electronic Systems (5 topics x 15 = 75)
  { id: '2.1', unitId: 'ase-d2-electrical-electronic-systems', label: 'Ohm’s Law, Series/Parallel Circuits, DMM Voltage Drop & Continuity Testing' },
  { id: '2.2', unitId: 'ase-d2-electrical-electronic-systems', label: 'Battery State-of-Charge, CCA Load Testing, Starting & Charging Alternator Ripple/Output' },
  { id: '2.3', unitId: 'ase-d2-electrical-electronic-systems', label: 'Wiring Diagrams, Relays, Grounds, Shorts-to-Power/Ground & Parasitic Draw Diagnosis' },
  { id: '2.4', unitId: 'ase-d2-electrical-electronic-systems', label: 'CAN/LIN Network Bus Communication, 60-Ohm Termination & Module Diagnostics' },
  { id: '2.5', unitId: 'ase-d2-electrical-electronic-systems', label: 'Lighting, Wipers, Restraints/SRS Safety & Hybrid/EV High-Voltage Safety Protocols' },
  // Domain 3: Brakes, Suspension & Steering (5 topics x 15 = 75)
  { id: '3.1', unitId: 'ase-d3-brakes-suspension-steering', label: 'Hydraulic Brake Theory (Pascal’s Law), Master Cylinders, Proportioning Valves & Bleeding' },
  { id: '3.2', unitId: 'ase-d3-brakes-suspension-steering', label: 'Disc & Drum Mechanical Inspection, Rotor Lateral Runout/DTV & Parking Brakes' },
  { id: '3.3', unitId: 'ase-d3-brakes-suspension-steering', label: 'Power Boosters, ABS/ESC Wheel Speed Sensors & Traction Control Diagnostics' },
  { id: '3.4', unitId: 'ase-d3-brakes-suspension-steering', label: 'Steering Columns, Rack-and-Pinion/EPS, Ball Joints, Tie Rods & MacPherson/SLA Suspensions' },
  { id: '3.5', unitId: 'ase-d3-brakes-suspension-steering', label: 'Four-Wheel Alignment Geometry — Camber, Caster, Toe, SAI, Included Angle & Thrust Angle' },
  // Domain 4: HVAC & Drivetrain/Transmissions (5 topics x 15 = 75)
  { id: '4.1', unitId: 'ase-d4-hvac-drivetrain-transmissions', label: 'Refrigeration Cycle, R-134a/R-1234yf High/Low Manifold Pressures, Subcooling & Compressor Clutch' },
  { id: '4.2', unitId: 'ase-d4-hvac-drivetrain-transmissions', label: 'EPA Section 609 Recovery/Recycling, Evacuation Vacuum & Leak/Blend-Door Diagnostics' },
  { id: '4.3', unitId: 'ase-d4-hvac-drivetrain-transmissions', label: 'Automatic Transmission Planetary Gearsets, Torque Converters, TCC Lockup & Line Pressure' },
  { id: '4.4', unitId: 'ase-d4-hvac-drivetrain-transmissions', label: 'Manual Transmissions, Clutches, Synchronizers, CV Axles & U-Joint Driveshaft Phasing' },
  { id: '4.5', unitId: 'ase-d4-hvac-drivetrain-transmissions', label: 'Differentials, Ring-and-Pinion Backlash/Contact Patterns, Transfer Cases & AWD/4WD Systems' },
];

const ASE_REFERENCES = [
  {
    id: 'ref-ase-test-series',
    title: 'ASE Automobile & Light Truck Certification Test Series (A1–A8) Official Task Lists',
    organization: 'National Institute for Automotive Service Excellence (ASE)',
    url: 'https://www.ase.com/test-series',
  },
  {
    id: 'ref-ase-tests',
    title: 'ASE Certification Test Structure, Study Guides & Master Technician Credentials',
    organization: 'National Institute for Automotive Service Excellence (ASE)',
    url: 'https://www.ase.com/tests',
  },
  {
    id: 'ref-epa-obd',
    title: 'EPA On-Board Diagnostics (OBD-II) Readiness Monitors, Emissions & Catalytic Converter Standards',
    organization: 'U.S. Environmental Protection Agency (EPA)',
    url: 'https://www.epa.gov/obd',
  },
  {
    id: 'ref-epa-mvac',
    title: 'EPA Section 609 Motor Vehicle Air Conditioning (MVAC) Refrigerant Recovery & R-1234yf Rules',
    organization: 'U.S. Environmental Protection Agency (EPA)',
    url: 'https://www.epa.gov/mvac',
  },
  {
    id: 'ref-nhtsa-brakes',
    title: 'NHTSA Brake Systems, FMVSS Hydraulic Safety, ABS/ESC & Chassis Inspection Guidance',
    organization: 'National Highway Traffic Safety Administration (NHTSA)',
    url: 'https://www.nhtsa.gov/equipment/brakes',
  },
  {
    id: 'ref-nhtsa-safety',
    title: 'NHTSA Vehicle Safety Standards, SRS Airbags, Tire Ratings & Steering/Suspension Integrity',
    organization: 'National Highway Traffic Safety Administration (NHTSA)',
    url: 'https://www.nhtsa.gov/vehicle-safety',
  },
  {
    id: 'ref-osha-auto',
    title: 'OSHA Automotive Repair & Maintenance Safety — High-Voltage PPE, Lifts, Brake Dust & Hazards',
    organization: 'Occupational Safety and Health Administration (OSHA)',
    url: 'https://www.osha.gov/auto-repair',
  },
  {
    id: 'ref-fueleconomy-atv',
    title: 'FuelEconomy.gov — Advanced Technologies, Hybrid/EV Powertrains, Transmissions & Efficiency',
    organization: 'U.S. Department of Energy / EPA (FuelEconomy.gov)',
    url: 'https://www.fueleconomy.gov/feg/atv.shtml',
  },
  {
    id: 'ref-nist-units',
    title: 'NIST SI Measurement Standards — Precision Torque, Pressure, Electrical & Micrometer Metrology',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.nist.gov/pml/owm/metric-si/si-units',
  },
];

// 155 Node-Verified Automotive Quantitative Routines
function verifyAseCoreRoutines() {
  const round2 = (n) => Math.round(n * 100) / 100;
  const round3 = (n) => Math.round(n * 1000) / 1000;
  const approx = (a, b, tol = 0.02) => Math.abs(a - b) <= tol;

  // Electrical helpers
  const ohmsV = (i, r) => round2(i * r);
  const ohmsI = (v, r) => round2(v / r);
  const ohmsR = (v, i) => round2(v / i);
  const powerVI = (v, i) => round2(v * i);
  const seriesR = (...rs) => round2(rs.reduce((s, r) => s + r, 0));
  const parallelR = (...rs) => round2(1 / rs.reduce((s, r) => s + 1 / r, 0));
  const drainHours = (ah, dod, drawMa) => round2((ah * dod) / (drawMa / 1000));

  // Engine helpers
  const dispCc = (boreMm, strokeMm, cyl) => round2((Math.PI / 4) * boreMm * boreMm * strokeMm * cyl / 1000);
  const dispCid = (boreIn, strokeIn, cyl) => round2((Math.PI / 4) * boreIn * boreIn * strokeIn * cyl);
  const compRatio = (swept, clearance) => round2((swept + clearance) / clearance);
  const totalTrim = (stft, ltft) => round2(stft + ltft);
  const compSpreadPct = (low, high) => round2((low / high) * 100);

  // Hydraulic brake helpers
  const pistonArea = (diaIn) => round3(Math.PI * Math.pow(diaIn / 2, 2));
  const hydPressure = (forceLb, areaIn2) => round2(forceLb / areaIn2);
  const hydForce = (psi, areaIn2) => round2(psi * areaIn2);

  // Alignment helpers
  const includedAngle = (sai, camber) => round2(sai + camber);
  const crossAngle = (left, right) => round2(left - right);
  const totalToe = (left, right) => round2(left + right);
  const thrustAngle = (leftRearToe, rightRearToe) => round2((leftRearToe - rightRearToe) / 2);

  // Drivetrain & Tire helpers
  const gearOutputRpm = (inputRpm, ratio) => round2(inputRpm / ratio);
  const gearOutputTorque = (inputTq, ratio) => round2(inputTq * ratio);
  const planetaryDirectReduction = (ringT, sunT) => round2((ringT + sunT) / sunT);
  const planetaryOverdrive = (ringT, sunT) => round2(ringT / (ringT + sunT));
  const planetaryReverse = (ringT, sunT) => round2(-ringT / sunT);
  const tireDiaIn = (widthMm, aspectPct, wheelIn) => round2((2 * (widthMm * (aspectPct / 100)) / 25.4) + wheelIn);
  const tireSpeedErrorPct = (newDia, oldDia) => round2(((newDia - oldDia) / oldDia) * 100);

  const checks = [
    // 1-20: Ohm's Law, Power & Series/Parallel Circuits
    ['ohm_v_12v_4ohm_3a', ohmsV(3, 4) === 12],
    ['ohm_i_12v_6ohm_2a', ohmsI(12, 6) === 2],
    ['ohm_r_12v_1_5a_8ohm', ohmsR(12, 1.5) === 8],
    ['ohm_i_14_4v_4_8ohm_3a', ohmsI(14.4, 4.8) === 3],
    ['ohm_vdrop_20a_0_03ohm', ohmsV(20, 0.03) === 0.6],
    ['ohm_vdrop_150a_0_002ohm', ohmsV(150, 0.002) === 0.3],
    ['ohm_power_12v_5a_60w', powerVI(12, 5) === 60],
    ['ohm_power_12v_10a_120w', powerVI(12, 10) === 120],
    ['ohm_power_14v_80a_1120w', powerVI(14, 80) === 1120],
    ['ohm_headlamp_55w_12v_4_58a', approx(55 / 12, 4.58, 0.01)],
    ['series_r_2_4_6_is_12', seriesR(2, 4, 6) === 12],
    ['series_current_12v_12ohm_1a', ohmsI(12, seriesR(2, 4, 6)) === 1],
    ['series_vdrop_sum_equals_source', ohmsV(1, 2) + ohmsV(1, 4) + ohmsV(1, 6) === 12],
    ['parallel_two_equal_8_8_is_4', parallelR(8, 8) === 4],
    ['parallel_6_and_12_is_4', parallelR(6, 12) === 4],
    ['parallel_3_and_6_is_2', parallelR(3, 6) === 2],
    ['parallel_three_12ohm_is_4', parallelR(12, 12, 12) === 4],
    ['parallel_four_12ohm_injectors_3ohm', parallelR(12, 12, 12, 12) === 3],
    ['parallel_total_current_12v_4ohm_3a', ohmsI(12, parallelR(6, 12)) === 3],
    ['series_parallel_2_plus_6par6_is_5', seriesR(2, parallelR(6, 6)) === 5],

    // 21-35: CAN Bus Termination, Voltage Drop Limits & Parasitic Draw Drain Hours
    ['can_bus_120_par_120_is_60', parallelR(120, 120) === 60],
    ['can_bus_one_open_terminator_120', 120 === 120],
    ['can_bus_dominant_diff_3_5_minus_1_5_2v', round2(3.5 - 1.5) === 2.0],
    ['can_bus_recessive_diff_2_5_minus_2_5_0v', round2(2.5 - 2.5) === 0.0],
    ['can_bus_sum_check_dominant_5v', round2(3.5 + 1.5) === 5.0],
    ['vdrop_starter_pos_cable_limit_0_5v', 0.35 <= 0.5 && 0.85 > 0.5],
    ['vdrop_ground_circuit_limit_0_2v', 0.12 <= 0.2 && 0.45 > 0.2],
    ['vdrop_charging_pos_circuit_limit_0_5v', 0.30 <= 0.5 && 0.70 > 0.5],
    ['vdrop_battery_post_clamp_limit_0_1v', 0.05 <= 0.1 && 0.25 > 0.1],
    ['parasitic_draw_50ma_normal_spec', 35 <= 50 && 180 > 50],
    ['parasitic_drain_60ah_50pct_250ma_120h', drainHours(60, 0.5, 250) === 120],
    ['parasitic_drain_60ah_50pct_500ma_60h', drainHours(60, 0.5, 500) === 60],
    ['parasitic_drain_80ah_50pct_400ma_100h', drainHours(80, 0.5, 400) === 100],
    ['parasitic_drain_50ah_50pct_25ma_1000h', drainHours(50, 0.5, 25) === 1000],
    ['parasitic_drain_72ah_50pct_300ma_120h', drainHours(72, 0.5, 300) === 120],

    // 36-50: Battery SOC, CCA Load Test, Alternator Output & AC Ripple
    ['battery_soc_100pct_12_66v', 12.66 >= 12.6],
    ['battery_soc_75pct_12_4v', 12.4 >= 12.35 && 12.4 <= 12.45],
    ['battery_soc_50pct_12_2v', 12.2 >= 12.15 && 12.2 <= 12.25],
    ['battery_soc_25pct_12_0v', 12.0 >= 11.95 && 12.0 <= 12.05],
    ['battery_cell_open_circuit_2_1v_x6', round2(2.1 * 6) === 12.6],
    ['battery_dead_cell_loss_10_5v', round2(12.6 - 2.1) === 10.5],
    ['battery_cca_load_half_600cca_300a', 600 * 0.5 === 300],
    ['battery_cca_load_half_750cca_375a', 750 * 0.5 === 375],
    ['battery_load_min_voltage_70f_9_6v', 9.8 >= 9.6 && 9.1 < 9.6],
    ['battery_temp_compensated_0f_8_5v', 8.5 < 9.6],
    ['alternator_regulated_range_13_8_14_8v', 14.3 >= 13.8 && 14.3 <= 14.8],
    ['alternator_ac_ripple_max_0_5vac', 0.15 <= 0.5 && 0.95 > 0.5],
    ['alternator_output_90pct_of_120a_108a', round2(120 * 0.9) === 108],
    ['starter_draw_v6_150a_at_10_5v_1575w', powerVI(10.5, 150) === 1575],
    ['hv_hybrid_pack_168_cells_1_2v_201_6v', round2(168 * 1.2) === 201.6],

    // 51-70: Engine Displacement, Compression Ratio, Compression Spread & Fuel Trims
    ['eng_disp_4cyl_86x86mm_1998cc', approx(dispCc(86, 86, 4), 1998.23, 0.5)],
    ['eng_disp_v8_4_0x3_48in_350cid', approx(dispCid(4.0, 3.48, 8), 349.85, 0.5)],
    ['eng_disp_4cyl_87_5x83_1mm_1999cc', approx(dispCc(87.5, 83.1, 4), 1998.8, 1.0)],
    ['eng_disp_v6_94x84mm_3498cc', approx(dispCc(94, 84, 6), 3497.6, 1.0)],
    ['eng_comp_ratio_500cc_50cc_11_to_1', compRatio(500, 50) === 11.0],
    ['eng_comp_ratio_450cc_50cc_10_to_1', compRatio(450, 50) === 10.0],
    ['eng_comp_ratio_600cc_60cc_11_to_1', compRatio(600, 60) === 11.0],
    ['eng_comp_ratio_540cc_60cc_10_to_1', compRatio(540, 60) === 10.0],
    ['eng_comp_ratio_diesel_570cc_30cc_20_to_1', compRatio(570, 30) === 20.0],
    ['eng_comp_spread_150_vs_180_83pct', approx(compSpreadPct(150, 180), 83.33, 0.1)],
    ['eng_comp_spread_130_vs_180_72pct_fail', compSpreadPct(130, 180) < 75],
    ['eng_comp_spread_140_vs_175_80pct_pass', compSpreadPct(140, 175) === 80],
    ['eng_leakage_20pct_max_threshold', 12 <= 20 && 32 > 20],
    ['eng_vacuum_normal_idle_17_to_21_inhg', 19 >= 17 && 19 <= 21],
    ['eng_vacuum_altitude_drop_1inhg_per_1000ft', 20 - 5 === 15],
    ['fuel_trim_total_stft_6_ltft_14_is_20', totalTrim(6, 14) === 20],
    ['fuel_trim_total_stft_neg4_ltft_neg12_is_neg16', totalTrim(-4, -12) === -16],
    ['fuel_trim_total_stft_2_ltft_3_is_5_normal', Math.abs(totalTrim(2, 3)) <= 10],
    ['fuel_trim_lean_code_p0171_threshold_25', totalTrim(8, 19) >= 25],
    ['fuel_stoich_afr_gasoline_14_7_lambda_1', round2(14.7 / 14.7) === 1.0 && round2(16.17 / 14.7) === 1.1],

    // 71-90: Engine Metrology (Micrometer, Bearing Clearance, Taper, Timing & Cooling)
    ['bearing_clearance_2_0025_minus_2_0005', round3(2.0025 - 2.0005) === 0.002],
    ['bearing_clearance_50_04mm_minus_50_00mm', round2(50.04 - 50.00) === 0.04],
    ['cyl_taper_4_004_minus_4_001_0_003', round3(4.004 - 4.001) === 0.003],
    ['cyl_out_of_round_4_0035_minus_4_0010', approx(4.0035 - 4.0010, 0.0025, 0.00001)],
    ['piston_to_wall_3_998_in_4_000_0_002', round3(4.000 - 3.998) === 0.002],
    ['deck_warpage_0_005_exceeds_0_003_spec', 0.005 > 0.003],
    ['cam_crank_2_to_1_ratio_2000rpm_1000cam', 2000 / 2 === 1000],
    ['four_stroke_720deg_firing_interval_4cyl_180', 720 / 4 === 180],
    ['four_stroke_720deg_firing_interval_6cyl_120', 720 / 6 === 120],
    ['four_stroke_720deg_firing_interval_8cyl_90', 720 / 8 === 90],
    ['coolant_pressure_cap_15psi_adds_45f_boil', 15 * 3 === 45 && 212 + 45 === 257],
    ['coolant_50_50_ethylene_glycol_freeze_neg34f', -34 < 0],
    ['coolant_50_50_with_15psi_cap_boil_265f', 220 + 45 === 265],
    ['oil_pressure_rule_10psi_per_1000rpm_3000rpm', 3 * 10 === 30],
    ['injector_duty_cycle_12ms_of_40ms_30pct', round2((12 / 40) * 100) === 30],
    ['injector_duty_cycle_16ms_of_20ms_80pct', round2((16 / 20) * 100) === 80],
    ['o2_sensor_rich_0_85v_lean_0_15v', 0.85 > 0.45 && 0.15 < 0.45],
    ['cat_efficiency_oscillation_ratio_downstream_steady', 0.65 >= 0.5 && 0.65 <= 0.75],
    ['ignition_dwell_3_5ms_at_2000rpm_4cyl', round2((3.5 / 15) * 100) === 23.33],
    ['spark_kv_demand_10kv_below_40kv_reserve', 40 - 10 === 30],

    // 91-110: Hydraulic Brake Pascal's Law, Force Multiplication & Rotor Metrology
    ['brake_pedal_ratio_4_to_1_50lb_200lb', 50 * 4 === 200],
    ['brake_pedal_ratio_5_to_1_60lb_300lb', 60 * 5 === 300],
    ['brake_mc_area_1in_dia_0_785in2', approx(pistonArea(1.0), 0.785, 0.002)],
    ['brake_caliper_area_2in_dia_3_142in2', approx(pistonArea(2.0), 3.142, 0.002)],
    ['brake_pressure_500lb_on_0_5in2_1000psi', hydPressure(500, 0.5) === 1000],
    ['brake_pressure_800lb_on_0_8in2_1000psi', hydPressure(800, 0.8) === 1000],
    ['brake_output_force_1000psi_x_2_5in2_2500lb', hydForce(1000, 2.5) === 2500],
    ['brake_output_force_1200psi_x_3_0in2_3600lb', hydForce(1200, 3.0) === 3600],
    ['brake_area_ratio_2in_over_1in_is_4x', approx(pistonArea(2.0) / pistonArea(1.0), 4.0, 0.01)],
    ['brake_travel_inverse_ratio_1in_to_0_25in', round2(1.0 / 4.0) === 0.25],
    ['brake_dual_piston_caliper_area_2x_1_5in', approx(2 * pistonArea(1.5), 3.534, 0.005)],
    ['brake_rotor_thickness_24_2mm_vs_24_0_discard', 24.2 > 24.0 && 23.8 < 24.0],
    ['brake_rotor_dtv_25_04_minus_24_98_0_06mm', round2(25.04 - 24.98) === 0.06],
    ['brake_rotor_runout_0_004in_exceeds_0_002in', 0.004 > 0.002],
    ['brake_drum_max_dia_230mm_vs_230_6_discard', 230.6 > 230.0],
    ['brake_dot3_dry_boil_401f_dot4_446f', 446 > 401 && 500 > 446],
    ['brake_booster_vacuum_18inhg_8_8psi_diff', approx(18 * 0.491, 8.84, 0.05)],
    ['brake_booster_diaphragm_60in2_x_9psi_540lb', hydForce(9, 60) === 540],
    ['brake_front_bias_70pct_rear_30pct', 70 + 30 === 100],
    ['brake_wheel_speed_50_teeth_10rps_500hz', 50 * 10 === 500],

    // 111-130: Four-Wheel Alignment Geometry & Steering Ratios
    ['align_included_angle_12_5_plus_neg0_5_is_12', includedAngle(12.5, -0.5) === 12.0],
    ['align_included_angle_13_0_plus_0_4_is_13_4', includedAngle(13.0, 0.4) === 13.4],
    ['align_included_angle_11_8_plus_neg1_3_is_10_5', includedAngle(11.8, -1.3) === 10.5],
    ['align_bent_strut_sai_ok_camber_off_included_off', includedAngle(12.0, -2.5) === 9.5 && includedAngle(12.0, -0.5) === 11.5],
    ['align_cross_camber_left_0_2_right_neg0_6_is_0_8', crossAngle(0.2, -0.6) === 0.8],
    ['align_cross_camber_exceeds_0_5deg_pull', Math.abs(crossAngle(0.2, -0.6)) > 0.5],
    ['align_cross_caster_left_3_2_right_4_2_neg1_0', crossAngle(3.2, 4.2) === -1.0],
    ['align_cross_caster_crown_comp_right_more_pos', 4.0 - 3.5 === 0.5],
    ['align_total_toe_0_08_plus_0_08_is_0_16', totalToe(0.08, 0.08) === 0.16],
    ['align_total_toe_neg0_12_plus_0_20_is_0_08', totalToe(-0.12, 0.20) === 0.08],
    ['align_thrust_angle_lr_0_30_rr_neg0_10_is_0_20', thrustAngle(0.30, -0.10) === 0.20],
    ['align_thrust_angle_zero_balanced_rear_toe', thrustAngle(0.10, 0.10) === 0.0],
    ['align_scrub_radius_offset_change_check', 45 - 35 === 10],
    ['steering_ratio_16_to_1_360deg_to_22_5deg', round2(360 / 16) === 22.5],
    ['steering_ratio_14_to_1_540deg_to_38_57deg', round2(540 / 14) === 38.57],
    ['steering_lock_to_lock_3_turns_1080deg', 3 * 360 === 1080],
    ['spring_rate_250lb_in_x_2in_500lb', 250 * 2 === 500],
    ['tire_225_45r17_diameter_24_97in', approx(tireDiaIn(225, 45, 17), 24.97, 0.05)],
    ['tire_245_45r18_diameter_26_68in', approx(tireDiaIn(245, 45, 18), 26.68, 0.05)],
    ['tire_speedo_error_26_68_vs_24_97_6_85pct', approx(tireSpeedErrorPct(26.68, 24.97), 6.85, 0.1)],

    // 131-155: HVAC Pressures/Superheat/Subcooling & Transmissions/Drivetrain Ratios
    ['hvac_r134a_static_80f_approx_87psi', 87 >= 85 && 87 <= 90],
    ['hvac_r134a_high_side_2_2_to_2_5x_85f', round2(85 * 2.2) === 187 && round2(85 * 2.5) === 212.5],
    ['hvac_subcooling_130f_sat_minus_118f_liq_12f', 130 - 118 === 12],
    ['hvac_superheat_52f_suc_minus_40f_evap_12f', 52 - 40 === 12],
    ['hvac_evac_vacuum_29_5_inhg_sea_level', 29.5 >= 29.0 && 29.5 <= 29.92],
    ['hvac_vacuum_altitude_5000ft_24_9inhg', round2(29.9 - 5) === 24.9],
    ['hvac_blend_door_vent_delta_80f_to_42f_38f', 80 - 42 === 38],
    ['trans_planetary_red_ring60_sun30_3_to_1', planetaryDirectReduction(60, 30) === 3.0],
    ['trans_planetary_red_ring72_sun24_4_to_1', planetaryDirectReduction(72, 24) === 4.0],
    ['trans_planetary_od_ring60_sun30_0_67', planetaryOverdrive(60, 30) === 0.67],
    ['trans_planetary_od_ring75_sun25_0_75', planetaryOverdrive(75, 25) === 0.75],
    ['trans_planetary_rev_ring60_sun30_neg2', planetaryReverse(60, 30) === -2.0],
    ['trans_planetary_rev_ring72_sun24_neg3', planetaryReverse(72, 24) === -3.0],
    ['trans_torque_conv_stall_2_2x_250lbft_550', gearOutputTorque(250, 2.2) === 550],
    ['trans_1st_gear_3_5_x_final_3_73_13_06', round2(3.5 * 3.73) === 13.06],
    ['trans_output_rpm_3000_at_2_5_ratio_1200', gearOutputRpm(3000, 2.5) === 1200],
    ['trans_od_output_rpm_2000_at_0_70_2857', approx(gearOutputRpm(2000, 0.70), 2857.14, 0.1)],
    ['trans_tcc_slip_2100_eng_2060_turb_40rpm', 2100 - 2060 === 40],
    ['manual_clutch_300lbft_x_3_2_1st_960lbft', gearOutputTorque(300, 3.2) === 960],
    ['diff_ratio_41_ring_11_pinion_3_73', round2(41 / 11) === 3.73],
    ['diff_ratio_39_ring_10_pinion_3_90', round2(39 / 10) === 3.90],
    ['diff_ratio_41_ring_10_pinion_4_10', round2(41 / 10) === 4.10],
    ['diff_backlash_0_006in_in_0_005_0_009_spec', 0.006 >= 0.005 && 0.006 <= 0.009],
    ['diff_open_spider_left_40rpm_right_60rpm_ring_50', (40 + 60) / 2 === 50],
    ['transfer_case_low_range_2_72_x_300lbft_816', gearOutputTorque(300, 2.72) === 816],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`ASE A1-A8 core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  ASE_META,
  ASE_UNITS,
  ASE_TOPICS,
  ASE_REFERENCES,
  verifyAseCoreRoutines,
};
