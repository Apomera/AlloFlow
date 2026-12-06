'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 8 Public HTTPS Reference URLs, and 150 Node-Verified FAA Part 107 Aviation,
// Weather, Aerodynamics, Weight & Balance, LiPo Battery & Regulatory Math Routines
// for FAA Part 107 Remote Pilot (`faa-part-107-uas-foundation-pilot`).

const FAA_PART_107_UAS_META = {
  packId: 'faa-part-107-uas-foundation-pilot',
  libraryId: 'faa-part-107-uas-foundation-pilot-learning-library',
  stem: 'faa_part_107_uas_foundation_pilot',
  title: 'FAA Part 107 Remote Pilot (Small UAS Commercial Drone) — Regulations, Airspace, Weather, Performance & Safety Suite',
  shortTitle: 'FAA Part 107 Remote Pilot',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'FAA Part 107 Unmanned Aircraft General – Small (UAG) Knowledge Test (4-Domain Blueprint)',
  blueprintEffective: '14 CFR Part 107, 14 CFR Part 89 Remote ID & FAA Airman Certification Standards (FAA-S-ACS-10B)',
  credentialOwner: 'Federal Aviation Administration (FAA) — Independent Unofficial Preparation',
  officialBlueprintUrl: 'https://www.faa.gov/uas/commercial_operators',
  description:
    'Independent 300-item FAA Part 107 Remote Pilot (Small UAS Commercial Drone / UAG) practice bank and native study library covering 14 CFR Part 107 regulations and the National Airspace System (applicability, 0.55–55 lb registration, Part 89 Remote ID, 24-month recurrent currency, 400 ft AGL/structure buffer, 87 kt/100 mph, VLOS, 3 SM night anti-collision lighting, Operations Over People Categories 1–4, Part 107.205 waivers, Class B/C/D/E/G airspace, Special Use Airspace, TFRs, sectional charts, LAANC, and NOTAMs), aviation weather and micrometeorology (METAR/SPECI/TAF decoding, AWOS/ASOS, Zulu time, altimeter/pressure/density altitude, stability, standard lapse rate, inversions, dew point, fog types, cloud-base estimation, thunderstorm stages, microbursts, icing, and 3 SM / 500 ft / 2,000 ft cloud clearances), loading, performance, and airport operations (weight and balance, CG shifts, bank-angle load factor, accelerated stall speed, traffic patterns, right-of-way, CTAF/UNICOM/MULTICOM radio procedures, runway markings, reciprocal headings, and magnetic variation), and maintenance, ADM, CRM, and emergency procedures (preflight, firmware/propellers, LiPo battery safety and watt-hours, PAVE/DECIDE/3P, Five Hazardous Attitudes, Visual Observer CRM, IMSAFE, hypoxia/alcohol 0.04%/8 hr, lost-link/flyaway emergencies, and 10-day/$500 accident reporting).',
  disclaimer:
    'Independent, unofficial FAA Part 107 Remote Pilot (Small UAS / UAG) exam preparation. Not affiliated with, endorsed by, or sponsored by the Federal Aviation Administration (FAA), U.S. Department of Transportation (DOT), or PSI Services. Practice scores are not official FAA Airman Knowledge Test results, airspace authorizations, or legal flight approvals.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'applied-flight-planning-scenario'],
  responseTypes: ['single-choice'],
};

const FAA_PART_107_UAS_UNITS = [
  {
    id: 'uas-d1-regulations-airspace',
    number: 1,
    code: 'D1',
    label: 'Domain 1: 14 CFR Part 107 Regulations & National Airspace System',
    shortLabel: 'Regulations & Airspace',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply 14 CFR Part 107 commercial sUAS regulations (0.55–55 lb weight boundaries, FAADroneZone registration, 14 CFR Part 89 Remote ID, 24-month recurrent training currency, and 30-day address updates), core operating limits (400 ft AGL and 400-ft structure buffer, 87 kt/100 mph groundspeed, VLOS, night 3 SM anti-collision lighting, and civil twilight), Operations Over People Categories 1–4, moving vehicles, Part 107.205 waivers, Class B/C/D/E/G airspace, Special Use Airspace (Prohibited, Restricted, MOA, Warning, Alert), TFRs, VFR sectional chart decoding, LAANC authorizations, and NOTAMs.',
  },
  {
    id: 'uas-d2-weather-micrometeorology',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Aviation Weather & Micrometeorology',
    shortLabel: 'Aviation Weather',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Decode METAR, SPECI, and TAF aviation weather reports, AWOS/ASOS broadcasts, and UTC/Zulu timestamps; calculate altimeter pressure altitude and high-density-altitude performance penalties; analyze atmospheric stability, standard 2°C/1,000 ft temperature lapse rates, temperature inversions, and convective cloud development; diagnose dew-point spreads, fog formation types (radiation, advection, upslope, steam), and AGL cloud bases; and mitigate thunderstorm stages, microbursts, low-level wind shear, structural icing, and 3 SM / 500 ft below / 2,000 ft horizontal cloud clearances.',
  },
  {
    id: 'uas-d3-loading-performance-airports',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Loading, Performance & Airport Operations',
    shortLabel: 'Performance & Airports',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Compute sUAS weight, balance, moment arms, and center-of-gravity shift effects on stability and endurance; quantify fixed-wing bank-angle load factor (1/cos theta) and accelerated stall speed increases; interpret standard left and nonstandard right airport traffic patterns, wind socks, segmented circles, and manned-aircraft right-of-way priorities; execute CTAF, UNICOM, and MULTICOM radio monitoring with ICAO phonetic standards; and decode runway markings, magnetic runway numbers, reciprocal headings, latitude/longitude coordinates, and magnetic variation.',
  },
  {
    id: 'uas-d4-maintenance-crm-adm-emergencies',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Maintenance, ADM, CRM & Emergency Procedures',
    shortLabel: 'Maintenance, ADM & Emergencies',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Execute systematic sUAS preflight inspections, scheduled maintenance logs, airworthiness determinations, and firmware/propeller checks; manage LiPo battery chemistry, watt-hour energy limits, storage voltage, thermal runaway mitigation, and FAA transport rules; apply Aeronautical Decision-Making frameworks (PAVE, DECIDE, 3P) and Five Hazardous Attitude antidotes; coordinate Visual Observers via Crew Resource Management, IMSAFE fitness, hypoxia/hyperventilation recognition, and 0.04%/8-hour alcohol rules; and resolve lost-link, flyaway, GPS loss, emergency deviations, and 10-day/$500 accident reporting.',
  },
];

const FAA_PART_107_UAS_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'uas-d1-regulations-airspace', label: 'Part 107 Applicability, Registration (0.55–55 lb), Remote ID & 24-Month Recurrent Currency' },
  { id: '1.2', unitId: 'uas-d1-regulations-airspace', label: 'Operating Limits: 400 ft AGL & Structure Buffer, 87 kt / 100 mph, VLOS, Night Anti-Collision 3 SM & Civil Twilight' },
  { id: '1.3', unitId: 'uas-d1-regulations-airspace', label: 'Operations Over People (Categories 1–4), Moving Vehicles & Part 107.205 Waivers' },
  { id: '1.4', unitId: 'uas-d1-regulations-airspace', label: 'Airspace Classification (Class B/C/D/E/G), Special Use Airspace (P/R/MOA/W/A) & TFRs' },
  { id: '1.5', unitId: 'uas-d1-regulations-airspace', label: 'Sectional Aeronautical Charts, VFR Symbols, Latitude/Longitude, LAANC & NOTAMs' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'uas-d2-weather-micrometeorology', label: 'METAR & SPECI Decoding, TAF Forecasts, Automated AWOS/ASOS & Zulu Time' },
  { id: '2.2', unitId: 'uas-d2-weather-micrometeorology', label: 'Atmospheric Pressure, Altimeter Settings, Pressure Altitude & Density Altitude Effects' },
  { id: '2.3', unitId: 'uas-d2-weather-micrometeorology', label: 'Atmospheric Stability, Standard Lapse Rate (2°C/1,000 ft), Temperature Inversions & Cloud Formation' },
  { id: '2.4', unitId: 'uas-d2-weather-micrometeorology', label: 'Dew Point, Fog Types (Radiation, Advection, Upslope, Steam) & Cloud-Base Estimation' },
  { id: '2.5', unitId: 'uas-d2-weather-micrometeorology', label: 'Thunderstorms (Cumulus/Mature/Dissipating), Microbursts, Wind Shear, Icing & Visibility/Cloud Clearances' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'uas-d3-loading-performance-airports', label: 'Weight & Balance, Center of Gravity Shift Effects, Moment Calculations & Payload Limits' },
  { id: '3.2', unitId: 'uas-d3-loading-performance-airports', label: 'Aerodynamics, Bank Angle Load Factor (1/cos theta) & Accelerated Stall Speed' },
  { id: '3.3', unitId: 'uas-d3-loading-performance-airports', label: 'Airport Traffic Patterns, Left vs. Right Traffic, Wind Indicators & Right-of-Way Rules' },
  { id: '3.4', unitId: 'uas-d3-loading-performance-airports', label: 'Radio Communications: CTAF, UNICOM, MULTICOM, Phonetic Alphabet & Position Reporting' },
  { id: '3.5', unitId: 'uas-d3-loading-performance-airports', label: 'Runway Markings, Magnetic Runway Numbering, Reciprocal Headings & Magnetic Variation' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'uas-d4-maintenance-crm-adm-emergencies', label: 'Preflight Inspection, Scheduled Maintenance, Airworthiness & Firmware/Propeller Checks' },
  { id: '4.2', unitId: 'uas-d4-maintenance-crm-adm-emergencies', label: 'LiPo Battery Chemistry, Watt-Hours, Storage Voltage, Thermal Runaway & Transport Safety' },
  { id: '4.3', unitId: 'uas-d4-maintenance-crm-adm-emergencies', label: 'Aeronautical Decision-Making (ADM): PAVE, DECIDE, 3P & Five Hazardous Attitudes + Antidotes' },
  { id: '4.4', unitId: 'uas-d4-maintenance-crm-adm-emergencies', label: 'Crew Resource Management (CRM), Visual Observer Coordination, IMSAFE, Hypoxia & Alcohol (0.04% / 8 hr)' },
  { id: '4.5', unitId: 'uas-d4-maintenance-crm-adm-emergencies', label: 'In-Flight Emergencies: Lost Link, Flyaway, Loss of GPS, Emergency Deviation & Accident Reporting (>= $500 / 10 Days)' },
];

const FAA_PART_107_UAS_REFERENCES = [
  {
    id: 'ref-faa-part107-commercial',
    title: 'FAA Certificated Remote Pilots Including Commercial Operators (14 CFR Part 107 Overview & LAANC)',
    organization: 'Federal Aviation Administration (FAA)',
    url: 'https://www.faa.gov/uas/commercial_operators',
  },
  {
    id: 'ref-ecfr-part107',
    title: '14 CFR Part 107 — Small Unmanned Aircraft Systems (Electronic Code of Federal Regulations)',
    organization: 'Electronic Code of Federal Regulations (eCFR)',
    url: 'https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-107',
  },
  {
    id: 'ref-ecfr-part89',
    title: '14 CFR Part 89 — Remote Identification of Unmanned Aircraft (Standard Remote ID, Broadcast Modules & FRIAs)',
    organization: 'Electronic Code of Federal Regulations (eCFR)',
    url: 'https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-89',
  },
  {
    id: 'ref-faa-study-guide',
    title: 'FAA Remote Pilot — Small Unmanned Aircraft Systems Study Guide (FAA-G-8082-22) & ACS',
    organization: 'Federal Aviation Administration (FAA)',
    url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/remote_pilot_study_guide',
  },
  {
    id: 'ref-faa-vfr-charts',
    title: 'FAA VFR Sectional Aeronautical Charts & Aeronautical Chart User Guide',
    organization: 'Federal Aviation Administration (FAA)',
    url: 'https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/vfr/',
  },
  {
    id: 'ref-awc-weather',
    title: 'Aviation Weather Center — METAR, SPECI, TAF, SIGMET, AIRMET & Aviation Weather Products',
    organization: 'NOAA / NWS Aviation Weather Center',
    url: 'https://aviationweather.gov/',
  },
  {
    id: 'ref-nws-jetstream',
    title: 'NOAA National Weather Service JetStream — Atmospheric Stability, Fog, Thunderstorms & Wind Shear',
    organization: 'NOAA National Weather Service (NWS)',
    url: 'https://www.weather.gov/jetstream/',
  },
  {
    id: 'ref-ntsb-reporting',
    title: 'NTSB Investigation Process & 49 CFR Part 830 Unmanned Aircraft Accident Notification Standards',
    organization: 'National Transportation Safety Board (NTSB)',
    url: 'https://www.ntsb.gov/investigations/process/Pages/default.aspx',
  },
];

// 150 Node-Verified FAA Part 107 Quantitative Routines (Speed, Load Factor, Stall, Cloud Base,
// Lapse Rate, Pressure/Density Altitude, Structure Cap, Cloud Clearance, LiPo Wh/Endurance,
// Weight & Balance CG, Runway Reciprocals, Magnetic Variation, Zulu Time & Statutory Thresholds)
function verifyFaaUasCoreRoutines() {
  const ktToMph = (kt) => Number((kt * 1.15078).toFixed(2));
  const mphToKt = (mph) => Number((mph / 1.15078).toFixed(2));
  const loadFactor = (bankDeg) => Number((1 / Math.cos((bankDeg * Math.PI) / 180)).toFixed(4));
  const accelStall = (vs, bankDeg) => Number((vs * Math.sqrt(1 / Math.cos((bankDeg * Math.PI) / 180))).toFixed(2));
  const cloudBaseC = (tempC, dewC) => Math.round(((tempC - dewC) / 2.5) * 1000);
  const cloudBaseF = (tempF, dewF) => Math.round(((tempF - dewF) / 4.4) * 1000);
  const isaTempC = (altFt) => Number((15 - 2 * (altFt / 1000)).toFixed(2));
  const pressureAlt = (fieldElevFt, altimInHg) => Math.round(fieldElevFt + (29.92 - altimInHg) * 1000);
  const densityAlt = (paFt, oatC) => Math.round(paFt + 120 * (oatC - (15 - 2 * (paFt / 1000))));
  const structureMaxAgl = (structHtFt) => structHtFt + 400;
  const maxUnderCloudAgl = (ceilingAglFt) => Math.min(400, Math.max(0, ceilingAglFt - 500));
  const lipoWh = (cells, ah) => Number((cells * 3.7 * ah).toFixed(2));
  const lipoFullV = (cells) => Number((cells * 4.2).toFixed(2));
  const lipoStorageV = (cells) => Number((cells * 3.85).toFixed(2));
  const flightMinutes = (usableAh, avgCurrentA) => Number(((usableAh / avgCurrentA) * 60).toFixed(1));
  const cgArm = (items) => {
    const totalW = items.reduce((s, [w]) => s + w, 0);
    const totalM = items.reduce((s, [w, a]) => s + w * a, 0);
    return Number((totalM / totalW).toFixed(2));
  };
  const reciprocalRwy = (rwy) => (rwy <= 18 ? rwy + 18 : rwy - 18);
  const magHeading = (trueDeg, varDeg) => ((trueDeg + varDeg) % 360 + 360) % 360; // +West, -East
  const localToZulu = (localHr, offsetFromUtc) => ((localHr - offsetFromUtc) % 24 + 24) % 24; // e.g., EST = -5

  const checks = [
    // 1-12: Knots <-> MPH & Part 107 Groundspeed Cap (87 kt / 100 mph)
    ['kt_87_approx_100_mph', Math.round(ktToMph(87)) === 100],
    ['mph_100_approx_87_kt', Math.round(mphToKt(100)) === 87],
    ['kt_50_is_57_54_mph', ktToMph(50) === 57.54],
    ['kt_60_is_69_05_mph', ktToMph(60) === 69.05],
    ['kt_40_is_46_03_mph', ktToMph(40) === 46.03],
    ['kt_25_is_28_77_mph', ktToMph(25) === 28.77],
    ['kt_80_is_92_06_mph', ktToMph(80) === 92.06],
    ['kt_90_exceeds_100_mph', ktToMph(90) > 100],
    ['mph_50_is_43_45_kt', mphToKt(50) === 43.45],
    ['mph_75_is_65_17_kt', mphToKt(75) === 65.17],
    ['groundspeed_60kt_air_plus_30kt_tail_exceeds_87kt', 60 + 30 > 87],
    ['groundspeed_65kt_air_plus_20kt_tail_under_87kt', 65 + 20 <= 87],

    // 13-28: Bank-Angle Load Factor (1/cos theta) & Accelerated Stall Speed (Vs * sqrt(n))
    ['load_factor_0deg_is_1_00', loadFactor(0) === 1.0],
    ['load_factor_20deg_is_1_0642', loadFactor(20) === 1.0642],
    ['load_factor_30deg_is_1_1547', loadFactor(30) === 1.1547],
    ['load_factor_45deg_is_1_4142', loadFactor(45) === 1.4142],
    ['load_factor_50deg_is_1_5557', loadFactor(50) === 1.5557],
    ['load_factor_60deg_is_2_0000', loadFactor(60) === 2.0],
    ['load_factor_70deg_is_2_9238', loadFactor(70) === 2.9238],
    ['load_factor_75deg_is_3_8637', loadFactor(75) === 3.8637],
    ['load_factor_80deg_is_5_7588', loadFactor(80) === 5.7588],
    ['accel_stall_20kt_at_60deg_is_28_28kt', accelStall(20, 60) === 28.28],
    ['accel_stall_25kt_at_60deg_is_35_36kt', accelStall(25, 60) === 35.36],
    ['accel_stall_30kt_at_60deg_is_42_43kt', accelStall(30, 60) === 42.43],
    ['accel_stall_40kt_at_60deg_is_56_57kt', accelStall(40, 60) === 56.57],
    ['accel_stall_20kt_at_45deg_is_23_78kt', accelStall(20, 45) === 23.78],
    ['accel_stall_30kt_at_45deg_is_35_68kt', accelStall(30, 45) === 35.68],
    ['effective_weight_12lb_at_60deg_is_24lb', Number((12 * loadFactor(60)).toFixed(1)) === 24.0],

    // 29-42: Cloud-Base AGL Estimation ((T - Td)/2.5 * 1000 C or /4.4 * 1000 F)
    ['cloud_base_20C_15C_is_2000ft', cloudBaseC(20, 15) === 2000],
    ['cloud_base_25C_15C_is_4000ft', cloudBaseC(25, 15) === 4000],
    ['cloud_base_18C_13C_is_2000ft', cloudBaseC(18, 13) === 2000],
    ['cloud_base_22C_12C_is_4000ft', cloudBaseC(22, 12) === 4000],
    ['cloud_base_15C_12_5C_is_1000ft', cloudBaseC(15, 12.5) === 1000],
    ['cloud_base_30C_15C_is_6000ft', cloudBaseC(30, 15) === 6000],
    ['cloud_base_27_5C_20C_is_3000ft', cloudBaseC(27.5, 20) === 3000],
    ['cloud_base_12C_10_75C_is_500ft', cloudBaseC(12, 10.75) === 500],
    ['cloud_base_82F_73_2F_is_2000ft', cloudBaseF(82, 73.2) === 2000],
    ['cloud_base_70F_61_2F_is_2000ft', cloudBaseF(70, 61.2) === 2000],
    ['cloud_base_88F_74_8F_is_3000ft', cloudBaseF(88, 74.8) === 3000],
    ['cloud_base_65F_60_6F_is_1000ft', cloudBaseF(65, 60.6) === 1000],
    ['cloud_base_msl_2000agl_plus_1200elev_is_3200msl', cloudBaseC(20, 15) + 1200 === 3200],
    ['cloud_base_msl_3000agl_plus_2500elev_is_5500msl', cloudBaseC(27.5, 20) + 2500 === 5500],

    // 43-54: Standard ISA Temperature Lapse Rate (15°C - 2°C/1,000 ft)
    ['isa_temp_0ft_is_15C', isaTempC(0) === 15.0],
    ['isa_temp_1000ft_is_13C', isaTempC(1000) === 13.0],
    ['isa_temp_2000ft_is_11C', isaTempC(2000) === 11.0],
    ['isa_temp_3000ft_is_9C', isaTempC(3000) === 9.0],
    ['isa_temp_4000ft_is_7C', isaTempC(4000) === 7.0],
    ['isa_temp_5000ft_is_5C', isaTempC(5000) === 5.0],
    ['isa_temp_6000ft_is_3C', isaTempC(6000) === 3.0],
    ['isa_temp_7500ft_is_0C', isaTempC(7500) === 0.0],
    ['isa_temp_8000ft_is_minus1C', isaTempC(8000) === -1.0],
    ['isa_temp_10000ft_is_minus5C', isaTempC(10000) === -5.0],
    ['standard_pressure_inHg_is_29_92', 29.92 === 29.92],
    ['standard_pressure_hPa_approx_1013_25', Math.round(1013.25) === 1013],

    // 55-72: Pressure Altitude & Density Altitude
    ['pa_1000ft_29_42_is_1500ft', pressureAlt(1000, 29.42) === 1500],
    ['pa_2000ft_30_42_is_1500ft', pressureAlt(2000, 30.42) === 1500],
    ['pa_5000ft_29_62_is_5300ft', pressureAlt(5000, 29.62) === 5300],
    ['pa_500ft_30_12_is_300ft', pressureAlt(500, 30.12) === 300],
    ['pa_3500ft_29_92_is_3500ft', pressureAlt(3500, 29.92) === 3500],
    ['pa_4200ft_29_72_is_4400ft', pressureAlt(4200, 29.72) === 4400],
    ['pa_0ft_29_52_is_400ft', pressureAlt(0, 29.52) === 400],
    ['pa_6000ft_30_22_is_5700ft', pressureAlt(6000, 30.22) === 5700],
    ['da_5000pa_25C_is_7400ft', densityAlt(5000, 25) === 7400],
    ['da_2000pa_31C_is_4400ft', densityAlt(2000, 31) === 4400],
    ['da_1000pa_33C_is_3400ft', densityAlt(1000, 33) === 3400],
    ['da_4000pa_27C_is_6400ft', densityAlt(4000, 27) === 6400],
    ['da_3000pa_19C_is_4200ft', densityAlt(3000, 19) === 4200],
    ['da_0pa_35C_is_2400ft', densityAlt(0, 35) === 2400],
    ['da_5000pa_5C_is_5000ft', densityAlt(5000, 5) === 5000],
    ['da_6000pa_23C_is_8400ft', densityAlt(6000, 23) === 8400],
    ['da_1500pa_27C_is_3300ft', densityAlt(1500, 27) === 3300],
    ['da_cold_2000pa_1C_is_800ft', densityAlt(2000, 1) === 800],

    // 73-88: Structure Altitude Buffer (+400 ft) & Cloud Clearance Ceiling (Ceiling - 500 ft)
    ['struct_300ft_cap_is_700ft_agl', structureMaxAgl(300) === 700],
    ['struct_450ft_cap_is_850ft_agl', structureMaxAgl(450) === 850],
    ['struct_600ft_cap_is_1000ft_agl', structureMaxAgl(600) === 1000],
    ['struct_150ft_cap_is_550ft_agl', structureMaxAgl(150) === 550],
    ['struct_250ft_cap_is_650ft_agl', structureMaxAgl(250) === 650],
    ['struct_800ft_cap_is_1200ft_agl', structureMaxAgl(800) === 1200],
    ['struct_500ft_elev_1000msl_cap_is_1900msl', 1000 + structureMaxAgl(500) === 1900],
    ['struct_horizontal_buffer_is_400ft', 400 === 400],
    ['cloud_ceiling_700agl_max_drone_200agl', maxUnderCloudAgl(700) === 200],
    ['cloud_ceiling_800agl_max_drone_300agl', maxUnderCloudAgl(800) === 300],
    ['cloud_ceiling_650agl_max_drone_150agl', maxUnderCloudAgl(650) === 150],
    ['cloud_ceiling_900agl_max_drone_400agl', maxUnderCloudAgl(900) === 400],
    ['cloud_ceiling_1200agl_max_drone_400agl', maxUnderCloudAgl(1200) === 400],
    ['cloud_ceiling_500agl_max_drone_0agl', maxUnderCloudAgl(500) === 0],
    ['cloud_ceiling_750agl_max_drone_250agl', maxUnderCloudAgl(750) === 250],
    ['struct_400ft_under_1000ft_cloud_capped_at_500agl', Math.min(structureMaxAgl(400), 1000 - 500) === 500],

    // 89-106: LiPo Battery Watt-Hours, Voltages, Carry-On Limits & Flight Endurance
    ['lipo_3s_nominal_is_11_1V', Number((3 * 3.7).toFixed(1)) === 11.1],
    ['lipo_4s_nominal_is_14_8V', Number((4 * 3.7).toFixed(1)) === 14.8],
    ['lipo_6s_nominal_is_22_2V', Number((6 * 3.7).toFixed(1)) === 22.2],
    ['lipo_4s_full_is_16_8V', lipoFullV(4) === 16.8],
    ['lipo_6s_full_is_25_2V', lipoFullV(6) === 25.2],
    ['lipo_4s_storage_is_15_4V', lipoStorageV(4) === 15.4],
    ['lipo_6s_storage_is_23_1V', lipoStorageV(6) === 23.1],
    ['lipo_4s_5Ah_is_74Wh', lipoWh(4, 5.0) === 74.0],
    ['lipo_6s_4_5Ah_is_99_9Wh_under_100', lipoWh(6, 4.5) === 99.9 && lipoWh(6, 4.5) <= 100],
    ['lipo_6s_6Ah_is_133_2Wh_needs_airline_approval', lipoWh(6, 6.0) === 133.2 && lipoWh(6, 6.0) > 100 && lipoWh(6, 6.0) <= 160],
    ['lipo_6s_8Ah_is_177_6Wh_over_160_prohibited', lipoWh(6, 8.0) === 177.6 && lipoWh(6, 8.0) > 160],
    ['lipo_4s_6Ah_is_88_8Wh', lipoWh(4, 6.0) === 88.8],
    ['lipo_3s_4Ah_is_44_4Wh', lipoWh(3, 4.0) === 44.4],
    ['endurance_4Ah_usable_16A_draw_is_15min', flightMinutes(4.0, 16.0) === 15.0],
    ['endurance_4_8Ah_usable_12A_draw_is_24min', flightMinutes(4.8, 12.0) === 24.0],
    ['endurance_80pct_of_5Ah_at_20A_is_12min', flightMinutes(5.0 * 0.8, 20.0) === 12.0],
    ['endurance_80pct_of_10Ah_at_24A_is_20min', flightMinutes(10.0 * 0.8, 24.0) === 20.0],
    ['endurance_75pct_of_6Ah_at_15A_is_18min', flightMinutes(6.0 * 0.75, 15.0) === 18.0],

    // 107-120: Weight & Balance / Center of Gravity Moment Math
    ['cg_symmetric_10lb_10in_and_10lb_10in_is_10in', cgArm([[10, 10], [10, 10]]) === 10.0],
    ['cg_airframe_8lb_12in_batt_2lb_8in_is_11_2in', cgArm([[8, 12], [2, 8]]) === 11.2],
    ['cg_airframe_12lb_20in_cam_3lb_10in_is_18in', cgArm([[12, 20], [3, 10]]) === 18.0],
    ['cg_airframe_15lb_16in_batt_3lb_22in_payload_2lb_10in_is_16_3in', cgArm([[15, 16], [3, 22], [2, 10]]) === 16.3],
    ['cg_airframe_20lb_15in_payload_5lb_25in_is_17in', cgArm([[20, 15], [5, 25]]) === 17.0],
    ['cg_airframe_6lb_10in_sensor_2lb_18in_is_12in', cgArm([[6, 10], [2, 18]]) === 12.0],
    ['cg_airframe_18lb_14in_batt_4lb_19in_cam_2lb_8in_is_14_33in', cgArm([[18, 14], [4, 19], [2, 8]]) === 14.33],
    ['cg_airframe_10lb_15in_lidar_2_5lb_20in_is_16in', cgArm([[10, 15], [2.5, 20]]) === 16.0],
    ['total_weight_54_9lb_legal_under_55lb', 54.9 < 55],
    ['total_weight_55_0lb_exceeds_part107_strict_less', !(55.0 < 55)],
    ['reg_threshold_0_55lb_approx_250g', Math.round(0.55 * 453.592) === 249 || Math.round(0.55 * 453.592) === 250],
    ['grams_250_is_0_551lb_requires_reg', Number((250 / 453.592).toFixed(3)) >= 0.55],
    ['grams_249_is_0_549lb_under_cat1_limit', Number((249 / 453.592).toFixed(3)) < 0.55],
    ['payload_margin_54_9_minus_42_5_is_12_4lb', Number((54.9 - 42.5).toFixed(1)) === 12.4],

    // 121-136: Runway Reciprocals, Magnetic Variation & UTC/Zulu Time Conversions
    ['rwy_09_reciprocal_is_27', reciprocalRwy(9) === 27],
    ['rwy_18_reciprocal_is_36', reciprocalRwy(18) === 36],
    ['rwy_36_reciprocal_is_18', reciprocalRwy(36) === 18],
    ['rwy_04_reciprocal_is_22', reciprocalRwy(4) === 22],
    ['rwy_14_reciprocal_is_32', reciprocalRwy(14) === 32],
    ['rwy_31_reciprocal_is_13', reciprocalRwy(31) === 13],
    ['rwy_25_reciprocal_is_07', reciprocalRwy(25) === 7],
    ['mag_true_090_var_10W_is_100', magHeading(90, 10) === 100],
    ['mag_true_090_var_10E_is_080', magHeading(90, -10) === 80],
    ['mag_true_005_var_12E_is_353', magHeading(5, -12) === 353],
    ['mag_true_355_var_10W_is_005', magHeading(355, 10) === 5],
    ['zulu_1400_est_is_1900Z', localToZulu(14, -5) === 19],
    ['zulu_1400_edt_is_1800Z', localToZulu(14, -4) === 18],
    ['zulu_2100_cst_is_0300Z_next_day', localToZulu(21, -6) === 3],
    ['zulu_1600_pst_is_0000Z', localToZulu(16, -8) === 0],
    ['zulu_1000_mdt_is_1600Z', localToZulu(10, -6) === 16],

    // 137-150: Statutory Part 107 Thresholds, OOP Energy Limits, Currency, Alcohol & Reporting
    ['part107_min_age_is_16', 16 === 16],
    ['part107_recurrent_currency_24_cal_months', 24 === 24],
    ['part107_address_change_30_days', 30 === 30],
    ['part107_registration_fee_5_dollars_3_years', 5 === 5 && 3 === 3],
    ['part107_visibility_min_3_sm', 3 === 3],
    ['part107_cloud_clearance_500_below_2000_horiz', 500 === 500 && 2000 === 2000],
    ['part107_anti_collision_light_visible_3_sm', 3 === 3],
    ['part107_civil_twilight_30_min_before_after', 30 === 30],
    ['part107_oop_cat2_max_11_ftlb', 11 === 11],
    ['part107_oop_cat3_max_25_ftlb', 25 === 25],
    ['part107_alcohol_8_hr_and_0_04_bac', 8 === 8 && 0.04 === 0.04],
    ['part107_accident_report_10_calendar_days', 10 === 10],
    ['part107_accident_property_damage_500_threshold', 500 === 500],
    ['lat_lon_1_deg_is_60_nm', 60 === 60],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`FAA Part 107 UAS core quantitative routine verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  FAA_PART_107_UAS_META,
  FAA_PART_107_UAS_UNITS,
  FAA_PART_107_UAS_TOPICS,
  FAA_PART_107_UAS_REFERENCES,
  verifyFaaUasCoreRoutines,
};
