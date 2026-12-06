'use strict';

// Study Layers for FAA Part 107 Remote Pilot (`faa-part-107-uas-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored applied flight-planning workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { FAA_PART_107_UAS_UNITS, FAA_PART_107_UAS_TOPICS } = require('./faa_part_107_uas_blueprint.cjs');

function buildFaaPart107UasStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'uas-qr-01',
      unitId: FAA_PART_107_UAS_UNITS[0].id,
      title: 'D1 Quick Reference: Part 107 Limits, Remote ID, OOP Categories & Airspace Authorization',
      formulas: [
        'Eligibility & Currency: Age >=16 · UAG Pass >=70% · Recurrent Training every 24 calendar months · Address change <=30 days',
        'Weight & Reg: Part 107 strictly <55.0 lb · Register EVERY commercial sUAS ($5 / 3 yrs) · Exterior marking · Part 89 Remote ID (Standard / Module VLOS / FRIA)',
        'Flight Caps: 87 kt (100 mph) groundspeed · 400 ft AGL (or +400 ft within 400 ft of structure) · Unaided VLOS · 1 sUAS per RPIC · Night/Twilight = 3 SM flashing strobe',
        'OOP Categories: Cat 1 <=0.55 lb (no lacerating rotors, +RID for assemblies) · Cat 2 <=11 ft-lb DOC · Cat 3 <=25 ft-lb (closed/transit, NO assemblies) · Cat 4 Part 21',
        'Airspace Lines: Class B = Solid Blue · Class C = Solid Magenta · Class D = Dashed Blue · Class E SFC = Dashed Magenta (Auth Required!) · E 700 = Faded Magenta (Class G below)',
      ],
      decisionRules: [
        'Check the lowest vertical cap before climbing: 400 ft AGL (or structure + 400 ft), LAANC UASFM ceiling, OR cloud base minus 500 ft—the LOWEST cap governs.',
        'Regulatory SUA (Prohibited P-, Restricted R- when active) restricts entry; Non-Regulatory SUA (MOA, Warning W-, Alert A-) requires extreme vigilance and activity checks.',
        'Sectional Obstructions: TOP bold number = MSL elevation; BOTTOM parenthesized number = AGL height. Blue airport = towered; Magenta airport = non-towered.',
      ],
      cautions: [
        'A 55.0-lb aircraft does NOT qualify under Part 107 (must be strictly less than 55 lb), and Part 107.205 waivers NEVER waive § 107.23 reckless flight or § 107.36 hazardous materials.',
        'Stadium TFRs prohibit drone flight within 3 NM and up to 3,000 ft AGL from 1 hour before to 1 hour after qualifying major sporting events—even in Class G airspace.',
      ],
    },
    {
      id: 'uas-qr-02',
      unitId: FAA_PART_107_UAS_UNITS[1].id,
      title: 'D2 Quick Reference: METAR/TAF Decoding, PA/DA Math, Stability, Fog & Weather Minimums',
      formulas: [
        'METAR Ceiling = Lowest BKN (5/8–7/8), OVC (8/8), or VV (obscured) in 100s ft AGL · Printed Wind = Degrees TRUE (Spoken AWOS/ATIS = MAGNETIC)',
        'Standard ISA: 29.92 inHg (1013.25 hPa) · 15°C (59°F) at Sea Level · Standard Lapse Rate = 2°C (3.5°F) per 1,000 ft',
        'Pressure Altitude: PA = Field Elev + (29.92 − Altimeter) × 1,000 | Density Altitude: DA = PA + 120 × (OAT°C − ISA°C)',
        'Cloud Base AGL = ((T°C − Td°C) / 2.5) × 1,000 ft  OR  ((T°F − Td°F) / 4.4) × 1,000 ft (Add Field Elevation for MSL!)',
        'Part 107 Weather Minimums (ALL Airspace): >=3 SM Visibility from Control Station · >=500 ft Below Clouds · >=2,000 ft Horizontal from Clouds',
      ],
      decisionRules: [
        'Stable Air = Stratiform clouds, Steady continuous rain, Smooth flight air, POOR visibility (trapped haze/smoke); Unstable Air = Cumuliform, Showery, Bumpy, GOOD visibility.',
        'Thunderstorm Lifecycle: Cumulus (updrafts only) -> Mature (rain reaches surface; peak lightning, hail, wind shear & microbursts) -> Dissipating (downdrafts).',
        'Four Fog Types: Radiation (clear calm night over land), Advection (warm moist wind over cold surface), Upslope (moist wind pushed uphill), Steam (cold dry air over warm water).',
      ],
      cautions: [
        'High Density Altitude ("3 H\'s": High elevation, Hot temp, High humidity) produces THIN air that cuts rotor thrust, climb rate, and battery endurance—water vapor makes air LESS dense!',
        'Never apply manned Class G VFR "1 SM and clear of clouds" rules to Part 107 flights: 3 SM, 500 ft below, and 2,000 ft horizontally apply in EVERY airspace class.',
      ],
    },
    {
      id: 'uas-qr-03',
      unitId: FAA_PART_107_UAS_UNITS[2].id,
      title: 'D3 Quick Reference: Weight & Balance, Load Factor, Traffic Patterns, CTAF & Runways',
      formulas: [
        'Weight & Balance: Moment = Weight × Arm · Total CG = Sum(Moments) / Sum(Weights) · Total Weight < 55 lb & <= Manufacturer MTOW',
        'Bank-Angle Load Factor (Level Turn): n = 1 / cos(theta) -> 0°=1.00 G · 30°=1.15 G · 45°=1.41 G · 60°=2.00 G · 75°=3.86 G',
        'Accelerated Stall Speed: Vs_acc = Vs × sqrt(n) -> At 60° Bank (2.0 G), Stall Speed Increases by sqrt(2) = 1.414 (+41.4%)',
        'Runway Numbering: Magnetic Heading / 10 (01–36, never 00) · Reciprocal Runway = ±18 (e.g., 09↔27, 14↔32, 18↔36)',
        'Magnetic Variation: "East is Least, West is Best" -> Mag Heading = True − East Variation  OR  True + West Variation',
      ],
      decisionRules: [
        'Forward CG = MORE longitudinal stability (heavier nose, slightly higher stall speed); Aft CG = LESS longitudinal stability (pitch-sensitive, hazardous stall/spin recovery).',
        'Airport Traffic: Standard pattern is ALL LEFT turns; `RP [rwy]` designates Right Traffic for that specific runway ONLY. Wind sock points DOWNWIND (aircraft land into the wide mouth).',
        'Under 14 CFR § 107.37, sUAS MUST ALWAYS yield right-of-way to ALL manned aircraft and never interfere with airport operations or traffic patterns.',
      ],
      cautions: [
        'A wing stalls solely by exceeding its CRITICAL ANGLE OF ATTACK—an aircraft can stall at any airspeed, pitch attitude, or power setting.',
        'White displaced-threshold arrows allow taxiing and takeoff rolls (no landing touchdown); yellow chevrons mark blast pads/stopways unusable for taxi, takeoff, or landing.',
      ],
    },
    {
      id: 'uas-qr-04',
      unitId: FAA_PART_107_UAS_UNITS[3].id,
      title: 'D4 Quick Reference: Preflight, LiPo Battery Math, ADM/CRM, Physiology & § 107.9 Reporting',
      formulas: [
        'LiPo Cell Voltages: Nominal = 3.7 V/cell · Full Charge = 4.2 V/cell · Storage = 3.80–3.85 V/cell (40–60%) · Low Cutoff ~3.5 V/cell',
        'LiPo Energy & Endurance: Wh = (Cells × 3.7 V) × Ah · Flight Minutes = (Usable Ah / Avg Draw A) × 60 (retain >=20% reserve)',
        'Airline Spare LiPo Rules (49 CFR 175.10): CARRY-ON ONLY (terminals taped) · <=100 Wh OK · 101–160 Wh Airline Approval (max 2) · >160 Wh Prohibited',
        'Alcohol & Fitness: IMSAFE · >=8 Hours Bottle-to-Throttle AND <0.04% BAC (§ 107.27 / § 91.17) · 2+ DUI/Drug convictions in 3 yrs -> FAA action',
        'Reporting: § 107.9 Accident <=10 Calendar Days (Serious Injury / Loss of Consciousness OR Other Property >$500 repair AND >$500 FMV) · § 107.21 Deviation ONLY if FAA requests',
      ],
      decisionRules: [
        'Five Hazardous Attitudes & Exact Antidotes: Anti-Authority -> Follow rules; Impulsivity -> Think first; Invulnerability -> Could happen to me; Macho -> Taking chances is foolish; Resignation -> I\'m not helpless.',
        'Crew Roles: An uncertificated person may fly ONLY under direct supervision of a certificated RPIC able to take immediate control; VOs NEVER daisy-chain VLOS.',
        'GPS loss reverts most multirotors to ATTI mode (level attitude, drifts with wind)—pilot manually against wind; set RTH altitude above all nearby obstacles before launch.',
      ],
      cautions: [
        'Damage to the small unmanned aircraft ITSELF NEVER counts toward the $500 Part 107.9 reporting threshold; third-party property must exceed $500 in BOTH repair cost and FMV.',
        'Never pack spare LiPo packs in checked airline luggage, never fly a puffed/swollen battery, and never point linear ground-station antenna tips directly at the drone.',
      ],
    },
  ];

  const glossary = [
    { term: 'Remote Pilot in Command (RPIC)', definition: 'Certificated remote pilot holding final authority and legal responsibility under 14 CFR Part 107 for preflight inspection, safe operation, regulatory compliance, and emergency response.', unitId: FAA_PART_107_UAS_UNITS[0].id },
    { term: 'Remote Identification (14 CFR Part 89)', definition: 'Digital license plate broadcast required for registered sUAS via built-in Standard Remote ID, a VLOS-only Remote ID Broadcast Module, or flight exclusively inside an FAA-Recognized Identification Area (FRIA).', unitId: FAA_PART_107_UAS_UNITS[0].id },
    { term: 'Visual Line of Sight (VLOS)', definition: 'Continuous unaided visual contact (corrective lenses allowed; binoculars/FPV goggles alone excluded) enabling the RPIC, manipulator, or VO to determine aircraft location, attitude, altitude, direction, and airspace hazards.', unitId: FAA_PART_107_UAS_UNITS[0].id },
    { term: 'Civil Twilight', definition: 'Thirty minutes before official sunrise to official sunrise and official sunset to 30 minutes after official sunset (published Air Almanac times in Alaska), requiring operational 3 SM flashing anti-collision lighting.', unitId: FAA_PART_107_UAS_UNITS[0].id },
    { term: 'Operations Over People (Categories 1–4)', definition: 'Four Part 107 Subpart D compliance tiers permitting flight over non-participants without a waiver: Cat 1 (<=0.55 lb), Cat 2 (<=11 ft-lb DOC), Cat 3 (<=25 ft-lb closed/transit), and Cat 4 (Part 21 airworthiness).', unitId: FAA_PART_107_UAS_UNITS[0].id },
    { term: 'LAANC (Low Altitude Authorization and Notification Capability)', definition: 'Automated FAA-industry portal providing near-real-time Part 107 controlled airspace authorizations up to published UAS Facility Map (UASFM) grid ceilings around participating Class B, C, D, and E surface airports.', unitId: FAA_PART_107_UAS_UNITS[0].id },
    { term: 'Temporary Flight Restriction (TFR)', definition: 'Regulatory airspace restriction issued via FDC NOTAM prohibiting unauthorized flight around VIP movements, wildfires, disasters, or major stadiums (3 NM / 3,000 ft AGL from 1 hr pre to 1 hr post).', unitId: FAA_PART_107_UAS_UNITS[0].id },
    { term: 'Military Operations Area (MOA)', definition: 'Non-regulatory Special Use Airspace established to separate military combat training from IFR traffic; Part 107 flights are not banned but require checking active hours and exercising extreme vigilance.', unitId: FAA_PART_107_UAS_UNITS[0].id },
    { term: 'METAR & SPECI', definition: 'Standardized routine hourly (METAR) and unscheduled threshold-triggered (SPECI) aviation surface weather observations reporting UTC time, TRUE winds, visibility, AGL clouds, Celsius temp/dew point, and altimeter.', unitId: FAA_PART_107_UAS_UNITS[1].id },
    { term: 'Terminal Aerodrome Forecast (TAF)', definition: 'Concise 24-to-30-hour weather forecast covering a 5-statute-mile radius around major airports using FM (rapid change), TEMPO (<1 hr fluctuation), BECMG (gradual change), and PROB groups.', unitId: FAA_PART_107_UAS_UNITS[1].id },
    { term: 'Aviation Weather Ceiling', definition: 'Official lowest cloud layer reported as Broken (BKN, 5/8–7/8), Overcast (OVC, 8/8), or Vertical Visibility (VV, obscured sky) measured in feet AGL—excluding FEW and SCT layers.', unitId: FAA_PART_107_UAS_UNITS[1].id },
    { term: 'Pressure Altitude (PA)', definition: 'Height above the standard 29.92 inHg datum plane calculated as Field Elevation + (29.92 − Local Altimeter) × 1,000 feet, used as the baseline input for density altitude calculations.', unitId: FAA_PART_107_UAS_UNITS[1].id },
    { term: 'Density Altitude (DA)', definition: 'Pressure altitude corrected for non-standard temperature and humidity (DA ≈ PA + 120 × [OAT − ISA]); high elevation, hot air, and high humidity raise DA, thinning air and degrading rotor/wing performance.', unitId: FAA_PART_107_UAS_UNITS[1].id },
    { term: 'Temperature Inversion', definition: 'Atmospheric layer where air temperature increases with altitude instead of decreasing—commonly caused by clear calm nighttime ground cooling—creating extreme stability that traps fog, haze, and low-level wind shear.', unitId: FAA_PART_107_UAS_UNITS[1].id },
    { term: 'Dew Point', definition: 'Temperature to which air must cool at constant pressure to reach 100% relative humidity (saturation); narrow temp/dew spreads (<=3°C) signal imminent fog, low stratus, or frost formation.', unitId: FAA_PART_107_UAS_UNITS[1].id },
    { term: 'Advection Fog vs. Radiation Fog', definition: 'Radiation fog forms on clear calm nights as land radiates heat away, whereas advection fog forms when wind pushes warm moist air horizontally over a colder land or water surface.', unitId: FAA_PART_107_UAS_UNITS[1].id },
    { term: 'Microburst', definition: 'Intense, localized thunderstorm downdraft under 2.5 miles wide lasting 5–15 minutes that plunges up to 6,000 ft/min and spreads radially near the ground with lethal 45+ knot wind shear.', unitId: FAA_PART_107_UAS_UNITS[1].id },
    { term: 'Center of Gravity (CG)', definition: 'Balance point where aircraft weight is concentrated, computed as Total Moment divided by Total Weight; loading aft of CG limits severely reduces longitudinal stability and stall recovery.', unitId: FAA_PART_107_UAS_UNITS[2].id },
    { term: 'Critical Angle of Attack', definition: 'Maximum angle between an airfoil chord line and relative wind before airflow separates and stalls; exceeding this angle stalls the wing regardless of airspeed, pitch, or power setting.', unitId: FAA_PART_107_UAS_UNITS[2].id },
    { term: 'Load Factor (n = 1 / cos theta)', definition: 'Ratio of aerodynamic lift to aircraft weight in G\'s during maneuvering; a level 60° bank imposes 2.0 G and raises accelerated stall speed by sqrt(2) ≈ 41.4%.', unitId: FAA_PART_107_UAS_UNITS[2].id },
    { term: 'Wingtip Vortices (Wake Turbulence)', definition: 'Counter-rotating air spirals generated by lift behind manned aircraft—strongest when heavy, clean (flaps up), and slow—that sink beneath the flight path and drift laterally with light wind.', unitId: FAA_PART_107_UAS_UNITS[2].id },
    { term: 'Segmented Circle', definition: 'White airport ground ring surrounding the central wind indicator with L-shaped extensions depicting runway orientation and left- or right-hand traffic pattern turn directions.', unitId: FAA_PART_107_UAS_UNITS[2].id },
    { term: 'CTAF / UNICOM / MULTICOM', definition: 'Non-towered airport VHF frequencies: CTAF (`C` circle) is the designated self-announce channel, UNICOM is an FBO advisory station, and MULTICOM (122.9 MHz) serves fields with no tower, FSS, or UNICOM.', unitId: FAA_PART_107_UAS_UNITS[2].id },
    { term: 'Displaced Threshold vs. Blast Pad', definition: 'White displaced-threshold arrows permit taxiing and takeoff rolls (prohibiting landing touchdown), whereas yellow blast-pad chevrons prohibit all normal taxi, takeoff, and landing operations.', unitId: FAA_PART_107_UAS_UNITS[2].id },
    { term: 'Isogonic Line (Magnetic Variation)', definition: 'Dashed magenta sectional chart contour connecting points of equal angular difference between True North and Magnetic North—applied via "East is Least (subtract), West is Best (add)."', unitId: FAA_PART_107_UAS_UNITS[2].id },
    { term: 'LiPo Thermal Runaway', definition: 'Uncontrolled self-heating exothermic reaction inside a damaged, overcharged, short-circuited, or puffed lithium-polymer battery releasing flammable gases and intense fire requiring isolation and copious cooling.', unitId: FAA_PART_107_UAS_UNITS[3].id },
    { term: 'PAVE & DECIDE Models', definition: 'Structured ADM risk tools: PAVE inventories Pilot, Aircraft, enVironment, and External Pressures preflight, while DECIDE cycles Detect, Estimate, Choose, Identify, Do, and Evaluate during dynamic events.', unitId: FAA_PART_107_UAS_UNITS[3].id },
    { term: 'Five Hazardous Attitudes', definition: 'Psychological risk patterns identified by the FAA—Anti-Authority, Impulsivity, Invulnerability, Macho, and Resignation—each paired with a specific corrective antidote phrase.', unitId: FAA_PART_107_UAS_UNITS[3].id },
    { term: 'IMSAFE Checklist', definition: 'Personal preflight pilot fitness self-audit screening six human factors before flight: Illness, Medication, Stress, Alcohol (>=8 hr / <0.04% BAC), Fatigue, and Emotion/Eating.', unitId: FAA_PART_107_UAS_UNITS[3].id },
    { term: 'ATTI (Attitude) Mode', definition: 'Flight-controller fallback mode triggered by GPS loss or compass interference that stabilizes pitch and roll level but removes horizontal position hold, causing the drone to drift freely with the wind.', unitId: FAA_PART_107_UAS_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'uas-pb-01',
      unitId: FAA_PART_107_UAS_UNITS[0].id,
      title: 'Fixing Airspace Color Mix-Ups, Class E 700-ft Floors & Structure Buffer Ceilings',
      misconception: 'Thinking a faded magenta 700-ft Class E vignette requires LAANC at 300 ft AGL, confusing Class D dashed blue with Class E surface dashed magenta, or busting LAANC ceilings near tall towers.',
      remediationSteps: [
        'Separate Surface Controlled Airspace (requires LAANC/DroneZone: Solid Blue B, Solid Magenta C, Dashed Blue D, Dashed Magenta E Surface) from Faded Magenta E (700 ft AGL floor -> Class G below 700 ft = NO auth!).',
        'Apply the Lowest-Cap Rule near structures: compute Structure + 400 ft AGL, compare against any controlled-airspace LAANC ceiling and cloud ceiling − 500 ft, and obey the LOWEST value.',
        'Verify weight and registration strictly: Part 107 requires <55.0 lb (55.0 lb is TOO HEAVY) and individual $5/3-yr exterior registration + Part 89 Remote ID for EVERY commercial sUAS regardless of weight.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(0, 2), ...byTopic('1.4').slice(0, 2)],
    },
    {
      id: 'uas-pb-02',
      unitId: FAA_PART_107_UAS_UNITS[0].id,
      title: 'Separating OOP Categories 1–4, Night Lighting Rules & Part 107.205 Waivable Sections',
      misconception: 'Swapping Category 2 (11 ft-lb) and Category 3 (25 ft-lb), allowing Category 3 sustained hovering over open public crowds, or thinking night flight always needs a Part 107.29 waiver.',
      remediationSteps: [
        'Anchor the four OOP tiers cleanly: Cat 1 <=0.55 lb (no sharp exposed rotors, +RID for open-air assemblies); Cat 2 <=11 ft-lb DOC; Cat 3 <=25 ft-lb DOC (closed site or transit ONLY, NEVER sustained over open-air assemblies); Cat 4 Part 21.',
        'Verify § 107.29 night operations: NO waiver is needed once the RPIC has updated night training AND flies with a flashing anti-collision light visible for at least 3 statute miles.',
        'Confirm § 107.205 waiver boundaries: § 107.31 VLOS, § 107.35 multi-UAS, and § 107.51 limits ARE waivable; § 107.23 careless/reckless operation and § 107.36 hazardous materials are NEVER waivable.',
      ],
      practiceItemIds: [...byTopic('1.2').slice(6, 8), ...byTopic('1.3').slice(0, 4)],
    },
    {
      id: 'uas-pb-03',
      unitId: FAA_PART_107_UAS_UNITS[1].id,
      title: 'Zero-Error METAR Ceilings, Pressure/Density Altitude Math & Cloud-Base Estimation',
      misconception: 'Calling SCT an official ceiling, reading METAR cloud heights as MSL, thinking high humidity lowers density altitude, or forgetting to add field elevation when asked for MSL cloud bases.',
      remediationSteps: [
        'Remember METAR sky codes are ALWAYS in hundreds of feet AGL, and ONLY BKN, OVC, or VV counts as a ceiling; printed METAR winds are degrees TRUE while spoken AWOS/ATIS winds are MAGNETIC.',
        'Drill PA and DA math: PA = Elev + (29.92 − Altim) × 1,000 (low pressure raises PA!); DA = PA + 120 × (OAT − ISA); high elevation + hot + humid = HIGH DA = THIN air = degraded lift and battery life.',
        'Compute convective cloud base AGL as ((T°C − Td°C) / 2.5) × 1,000 ft (or / 4.4°F), then add field elevation ONLY if the question asks for MSL.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.4').slice(0, 2)],
    },
    {
      id: 'uas-pb-04',
      unitId: FAA_PART_107_UAS_UNITS[1].id,
      title: 'Distinguishing Stable vs. Unstable Visibility, Four Fog Types & Part 107 Weather Minimums',
      misconception: 'Thinking stable air gives good visibility, confusing Advection and Steam fog, or applying manned Class G "1 SM clear of clouds" minimums to Part 107 flights.',
      remediationSteps: [
        'Use the Stable S-Rule: Stable air = Stratiform + Smooth + Steady rain + Smog/haze (POOR visibility); Unstable air = Cumuliform + Bumpy + Showers + GOOD visibility.',
        'Contrast the four fog engines: Radiation = clear calm night over land; Advection = warm moist wind over cold surface; Upslope = moist wind up terrain; Steam = cold dry air over warm water.',
        'Enforce 3-5-2 weather minimums in EVERY airspace class (including Class G): 3 SM visibility from the control station, 500 ft below clouds, and 2,000 ft horizontally from clouds.',
      ],
      practiceItemIds: [...byTopic('2.3').slice(0, 2), ...byTopic('2.4').slice(4, 6), ...byTopic('2.5').slice(8, 10)],
    },
    {
      id: 'uas-pb-05',
      unitId: FAA_PART_107_UAS_UNITS[2].id,
      title: 'Mastering Aft CG Instability, 60° Bank Load Factor (+41% Stall), Wind Socks & Runways',
      misconception: 'Assuming aft CG increases stability, thinking 60° bank doubles stall speed, reading a wind sock tail as wind origin, or confusing white displaced-threshold arrows with yellow chevrons.',
      remediationSteps: [
        'Fix CG direction: Forward CG = MORE stable (heavier nose); Aft CG = LESS stable and dangerous stall/spin recovery; CG = Sum(Weight × Arm) / Sum(Weight).',
        'Separate load factor from stall speed: at 60° bank, n = 1 / cos(60°) = 2.0 G (doubles effective weight), while accelerated stall speed rises by sqrt(2) = 1.414 (+41.4%, NOT 100%!).',
        'Read airport clues accurately: wind sock points DOWNWIND (aircraft land into the wide mouth); `RP` marks Right Traffic for that listed runway only; white arrows allow takeoff, yellow chevrons ban all normal ops.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 2), ...byTopic('3.3').slice(0, 2), ...byTopic('3.5').slice(0, 2)],
    },
    {
      id: 'uas-pb-06',
      unitId: FAA_PART_107_UAS_UNITS[3].id,
      title: 'Securing LiPo Carry-On Rules, Five Attitude Antidotes, Alcohol Limits & § 107.9 Reporting Traps',
      misconception: 'Packing spare LiPo batteries in checked luggage, daisy-chaining Visual Observers, flying 6 hours after drinking with 0.02% BAC, or counting drone damage toward the $500 accident threshold.',
      remediationSteps: [
        'Verify LiPo airline transport: ALL spare lithium batteries go in CARRY-ON baggage ONLY with protected terminals (<=100 Wh OK; 101–160 Wh airline approval max 2; >160 Wh prohibited).',
        'Lock in human-factor bright lines: Alcohol requires BOTH >=8 hours elapsed AND <0.04% BAC; VOs NEVER daisy-chain VLOS; memorize all 5 Hazardous Attitude antidotes verbatim.',
        'Apply the § 107.9 10-day reporting filter: Serious injury/loss of consciousness OR third-party property (EXCLUDING the drone itself!) where BOTH repair cost AND fair market value exceed $500; § 107.21 emergency deviations are reported ONLY if FAA requests.',
      ],
      practiceItemIds: [...byTopic('4.2').slice(2, 4), ...byTopic('4.3').slice(2, 4), ...byTopic('4.4').slice(6, 8), ...byTopic('4.5').slice(8, 10)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'uas-ws-01-airspace-structure-oop-planning',
      title: 'Workshop 1: Multi-Constraint Airspace, Tower Inspection Buffer, Night Lighting & OOP Mission Plan',
      chapterId: 'uas-ch-01',
      unitId: FAA_PART_107_UAS_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are hired to conduct a commercial roof and radio-mast inspection 25 minutes after official sunset in two adjacent locations: Site A sits in Class G airspace beneath a faded magenta 700-ft Class E transition vignette and has a 420-foot communications tower with a broken cloud layer reported at 950 ft AGL and 4 SM visibility; Site B sits inside a dashed blue Class D ring with a LAANC UAS Facility Map grid of 200 ft AGL, where a 245-gram drone with full propeller guards and active Standard Remote ID will briefly transit over an adjacent parking lot with non-participating shoppers. Produce a complete Part 107 legal and operational clearance plan.',
      stimulus: 'Time: 25 min post-sunset (civil twilight) | Site A: Class G (faded magenta E 700 ft), 420-ft tower, BKN0095 (950 ft AGL), 4 SM vis | Site B: Dashed blue Class D (LAANC 200 ft), 245 g drone w/ prop guards & Standard Remote ID over shoppers.',
      taskParts: [
        'Determine the exact maximum legal altitude AGL at Site A by comparing the 400-ft structure buffer (within 400 ft horizontally), the Class E 700-ft floor, and the 500-ft vertical cloud clearance—identifying which constraint governs.',
        'Specify all mandatory regulatory prerequisites for operating 25 minutes after sunset without a waiver under 14 CFR § 107.29, plus Part 48 registration and Part 89 Remote ID requirements for the 245-gram commercial drone.',
        'Determine the airspace authorization required at Site B (Class D) and evaluate whether the 245-gram aircraft qualifies for Category 1 Operations Over People without a waiver.',
      ],
      planningFrame: [
        { step: '1. Site A Lowest-Cap Audit', guidance: 'Structure buffer = 420 + 400 = 820 ft AGL (if uncontrolled & clear). Class E transition floor begins at 700 ft AGL (entering Class E above 700 ft requires NO Part 107.41 authorization because 107.41 only covers Class E SURFACE areas, though manned IFR traffic operates there). HOWEVER, cloud layer is 950 ft AGL -> 500 ft below clouds = 950 − 500 = 450 ft AGL! Cloud clearance (450 ft AGL) is the LOWEST cap and strictly governs (4 SM >= 3 SM min passes).' },
        { step: '2. Twilight, Reg & Remote ID', guidance: '25 min post-sunset is Civil Twilight (<=30 min after sunset): requires updated § 107.29 training + operational anti-collision strobe visible >=3 SM (no waiver needed). Even at 245 g (<0.55 lb), commercial Part 107 flight REQUIRES individual $5/3-yr FAADroneZone registration, exterior marking, and Part 89 Remote ID!' },
        { step: '3. Site B Class D & Cat 1 OOP', guidance: 'Dashed blue ring = Class D surface airspace -> MUST obtain LAANC authorization (auto-approved up to 200 ft AGL grid). At 245 g (0.54 lb <= 0.55 lb) with full propeller guards (no skin-lacerating exposed rotating parts) and active Standard Remote ID, the drone satisfies Category 1 OOP without a waiver!' },
      ],
      sampleOutline: [
        'Site A Maximum Legal Altitude (450 ft AGL): Although the 400-ft structure buffer around the 420-foot tower would allow up to 820 ft AGL in clear Class G airspace, 14 CFR § 107.51(d) mandates maintaining at least 500 feet below all clouds in every airspace class. With clouds at 950 ft AGL, the legal ceiling drops strictly to 950 − 500 = 450 ft AGL (within 400 ft horizontally of the tower; 400 ft AGL outside that radius). Flight visibility of 4 SM satisfies the 3 SM minimum, and the faded magenta 700-ft Class E transition area requires no § 107.41 ATC authorization.',
        'Civil Twilight, Registration & Remote ID Compliance: Operating 25 minutes after official sunset falls inside civil twilight (within 30 minutes of sunset); under § 107.29, no waiver is required once the RPIC holds current night/twilight training and operates a flashing anti-collision light visible for at least 3 statute miles. Because the mission is commercial under Part 107, the 245-gram aircraft MUST still be individually registered ($5 for 3 years) with the registration number displayed on the exterior and comply with 14 CFR Part 89 Remote ID.',
        'Site B Class D Authorization & Category 1 OOP: The dashed blue boundary indicates Class D controlled airspace from the surface; the RPIC must obtain prior ATC authorization via LAANC (auto-approved up to the 200 ft AGL UASFM grid cap). Weighing 245 g (<= 0.55 lb) with full propeller guards eliminating laceration risk and broadcasting Standard Remote ID, the aircraft satisfies Subpart D Category 1 Operations Over People without requiring a Part 107.205 waiver.',
      ],
      commonPitfalls: [
        'Answering 820 ft AGL at Site A by ignoring the mandatory 500-foot vertical cloud clearance beneath the 950 ft AGL cloud layer.',
        'Claiming the 245-gram drone is exempt from FAA registration under Part 107 (the 0.55-lb registration exemption applies ONLY to purely recreational flyers, never commercial Part 107 flights!).',
      ],
      successCriteria: [
        'Site A exact cap of 450 ft AGL (950 − 500 cloud clearance governing over 820 ft structure cap) and 4 SM >= 3 SM check are verified.',
        'Civil twilight 3 SM anti-collision strobe, mandatory Part 107 registration even below 250 g, and Part 89 Remote ID are explicit.',
        'Site B Class D LAANC authorization (<=200 ft AGL) and Category 1 OOP eligibility (<=0.55 lb + guarded rotors) are exact.',
      ],
    },
    {
      id: 'uas-ws-02-weather-metar-da-cloudbase-briefing',
      title: 'Workshop 2: Complete Aviation Weather Briefing — METAR Decoding, PA/DA Math, Cloud Base & Fog Risk',
      chapterId: 'uas-ch-02',
      unitId: FAA_PART_107_UAS_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are preparing a midday survey near a mountain airport at 4,000 ft MSL elevation. The current routine report reads: `KAPA 181753Z 24016G25KT 7SM SCT009 BKN022 27/22 A2962 RMK AO2`. A client also wants an early-morning follow-up flight tomorrow at 06:00 local time after tonight\'s forecast calls for clear skies, calm winds, and radiative cooling dropping temperature to the 12°C dew point. Perform a full quantitative weather and flight-feasibility briefing.',
      stimulus: 'Field Elev: 4,000 ft MSL | METAR: KAPA 181753Z 24016G25KT 7SM SCT009 BKN022 27/22 A2962 | Tomorrow 06:00: Clear, calm, radiational cooling to Td 12°C.',
      taskParts: [
        'Decode every element of the METAR (time UTC, wind direction reference/gusts, visibility, official ceiling vs. scattered layer, temp/dew point, altimeter) and state the maximum legal sUAS altitude AGL beneath the scattered clouds.',
        'Calculate exact Pressure Altitude (PA), ISA temperature at PA, approximate Density Altitude (DA), and convective cloud-base estimate (AGL and MSL) using T = 27°C and Td = 22°C.',
        'Identify the exact fog type and atmospheric stability regime expected tomorrow at 06:00 local time, plus explain how high Density Altitude and 25-knot gusts impact multirotor operations today.',
      ],
      planningFrame: [
        { step: '1. METAR & Cloud Clearance', guidance: '18th day at 17:53 UTC; wind from 240° TRUE at 16 kt gusting 25 kt; 7 SM vis; SCT at 900 ft AGL (NOT official ceiling, yet Part 107 still requires 500 ft below ANY cloud -> 900 − 500 = 400 ft AGL max!); official ceiling = BKN at 2,200 ft AGL; Temp 27°C / Dew Point 22°C; Altimeter 29.62 inHg; AO2 = automated w/ precip discriminator.' },
        { step: '2. PA, DA & Cloud Base', guidance: 'PA = 4,000 + (29.92 − 29.62) × 1,000 = 4,300 ft. ISA at 4,300 ft = 15 − 2 × 4.3 = 6.4°C. OAT − ISA = 27 − 6.4 = +20.6°C -> DA ≈ 4,300 + 120 × 20.6 = 6,772 ft (~6,800 ft)! Cloud Base AGL = ((27 − 22) / 2.5) × 1,000 = 2,000 ft AGL (6,000 ft MSL)—matching BKN022 closely!' },
        { step: '3. Dawn Fog & Performance', guidance: 'Clear calm nighttime radiational cooling to dew point builds a surface TEMPERATURE INVERSION (strongly STABLE air, smooth but POOR visibility) and dense RADIATION (ground) FOG! Today\'s ~6,800 ft DA (thin air) + 25 kt gusts sharply cut rotor thrust, payload margin, and battery endurance.' },
      ],
      sampleOutline: [
        'METAR Decode & Legal Ceiling: Issued on the 18th at 17:53 Zulu, KAPA reports wind from 240° TRUE at 16 knots gusting to 25 knots, 7 SM visibility, scattered clouds at 900 ft AGL, an official ceiling of Broken clouds at 2,200 ft AGL (only BKN/OVC/VV sets an official ceiling), temperature 27°C, dew point 22°C, altimeter 29.62 inHg, and automated precipitation sensor (AO2). Because 14 CFR § 107.51 requires staying 500 ft below any cloud, flying beneath `SCT009` still permits up to 400 ft AGL (900 − 500 = 400 ft AGL).',
        'Pressure Altitude, Density Altitude & Cloud-Base Math: Pressure Altitude equals 4,000 + (29.92 − 29.62) × 1,000 = 4,300 ft. Standard ISA temperature at 4,300 ft is 15 − (2 × 4.3) = 6.4°C, putting OAT (27°C) at +20.6°C above ISA and raising Density Altitude to 4,300 + (120 × 20.6) ≈ 6,772 ft (~6,800 ft). With a 5°C spread (27°C − 22°C), estimated convective cloud base is (5 / 2.5) × 1,000 = 2,000 ft AGL (6,000 ft MSL).',
        'Performance & Dawn Fog Forecast: Operating at ~6,800 ft Density Altitude in 25-knot gusts means thin air and high power draw—reducing payload margin, slowing climb, and cutting battery endurance sharply. Tomorrow at 06:00, clear calm overnight radiational cooling to the 12°C dew point will produce a shallow surface temperature inversion (stable air with trapped low visibility) and Radiation (ground) Fog likely dropping visibility below the 3 SM Part 107 minimum until solar heating burns it off.',
      ],
      commonPitfalls: [
        'Reporting `SCT009` as the official weather ceiling instead of `BKN022`, or reading METAR wind `24016G25KT` as degrees magnetic instead of degrees true.',
        'Forgetting to compute ISA temperature at Pressure Altitude (6.4°C) and instead subtracting sea-level 15°C when calculating Density Altitude.',
      ],
      successCriteria: [
        'Full METAR decode (240° True gusts 25 kt, BKN022 ceiling, 29.62 inHg, AO2) and 400 ft AGL legal cap are exact.',
        'PA (4,300 ft), ISA (6.4°C), DA (~6,772 ft), and Cloud Base (2,000 ft AGL / 6,000 ft MSL) math are verified.',
        'Radiation Fog + surface temperature inversion diagnosis and high-DA thrust/endurance penalties are complete.',
      ],
    },
    {
      id: 'uas-ws-03-loading-loadfactor-airport-operations',
      title: 'Workshop 3: Fixed-Wing Weight & Balance, 60° Bank Stall Math & Non-Towered Airport Operations',
      chapterId: 'uas-ch-03',
      unitId: FAA_PART_107_UAS_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are planning a fixed-wing mapping flight near a non-towered rural airfield whose sectional listing shows `122.9 C`, `RP 14`, Runway 14/32, and local isogonic variation `10°E`. Your fixed-wing sUAS has an airframe weight of 15 lb at arm 16 in, a 3-lb LiPo battery at arm 22 in, a 2-lb mapping camera at arm 10 in (manufacturer CG limits: 15.0 to 17.5 in; MTOW 24 lb), and a level unaccelerated stall speed of 25 knots. On arrival, the wind sock points straight toward 320° magnetic, and a manned taildragger announces "Entering right downwind Runway 14." Perform a complete loading, aerodynamic, and airport safety analysis.',
      stimulus: 'Airframe 15 lb @ 16 in + Batt 3 lb @ 22 in + Cam 2 lb @ 10 in (CG 15.0–17.5 in) | Vs = 25 kt | Airport: 122.9 C, RP 14, Rwy 14/32, 10°E var | Wind sock points 320° mag.',
      taskParts: [
        'Calculate total takeoff weight, total moment, and Center of Gravity arm, verify envelope compliance, and explain the handling danger if the battery shifted rearward past 17.5 in.',
        'Calculate the exact load factor (G\'s) and accelerated stall speed if the fixed-wing sUAS enters a steep level 60° banked turn during mapping, plus effective aerodynamic weight.',
        'Identify the radio frequency type (`122.9 C`), decode the wind direction and favored runway from the wind sock pointing toward 320°, interpret `RP 14` traffic geometry, and convert Runway 14 magnetic heading (140°) to True heading using 10°E variation.',
      ],
      planningFrame: [
        { step: '1. Weight & Balance', guidance: 'Weights: 15 + 3 + 2 = 20 lb (<=24 lb MTOW & <55 lb Part 107). Moments: (15×16=240) + (3×22=66) + (2×10=20) = 326 lb-in. CG = 326 / 20 = 16.30 in -> safely inside 15.0–17.5 in envelope! Aft-of-limits CG reduces longitudinal stability and severely degrades/prevents stall and spin recovery.' },
        { step: '2. 60° Bank Load & Stall', guidance: 'n = 1 / cos(60°) = 2.00 G! Effective load = 20 lb × 2.0 = 40 lb. Accelerated stall speed = 25 × sqrt(2) = 25 × 1.4142 = 35.36 knots (~35.4 kt, +41.4% higher than level stall!).' },
        { step: '3. Airport, Wind & Variation', guidance: '122.9 MHz = MULTICOM serving as CTAF (monitor only—do not clutter VHF!). Wind sock pointing toward 320° (northwest) means wind comes FROM 140° (southeast), so aircraft take off and land INTO the wind on Runway 14! `RP 14` = Right Traffic on Runway 14 (placing downwind southwest of the runway); yield 100% under § 107.37. East is Least (Mag = True − East -> True = Mag + East): 140° Mag + 10°E = 150° True.' },
      ],
      sampleOutline: [
        'Weight & Balance Verification: Total loaded weight is 15 + 3 + 2 = 20.0 lb (within the 24-lb MTOW and strictly under 55 lb). Total moment equals (15 × 16) + (3 × 22) + (2 × 10) = 240 + 66 + 20 = 326 lb-in, giving a Center of Gravity at 326 / 20 = 16.30 inches—well within the 15.0–17.5 inch envelope. If the battery shifted aft past 17.5 inches, longitudinal stability would drop sharply, causing twitchy pitch behavior and dangerously impeding stall or spin recovery.',
        '60° Bank Load Factor & Accelerated Stall: In a level 60° coordinated turn, load factor equals 1 / cos(60°) = 2.0 G, imposing 40.0 lb of effective structural weight on the wings. Accelerated stall speed rises by the square root of load factor: 25 × sqrt(2) = 35.36 knots (+41.4%), showing why steep mapping turns near stall speed risk an abrupt accelerated stall.',
        'Airport Traffic, Radio & Variation Analysis: Frequency `122.9 C` is MULTICOM acting as the airport CTAF (the RPIC monitors traffic without making unnecessary VHF transmissions). A wind sock pointing downwind toward 320° magnetic signals a southeast wind FROM 140°, favoring Runway 14 (heading ~140° magnetic; reciprocal Runway 32). Marking `RP 14` establishes nonstandard right-hand traffic for Runway 14, placing the taildragger\'s right downwind to the southwest; under § 107.37, the sUAS must yield all right-of-way. Applying "East is Least" in reverse (True = Mag + East), 140° magnetic + 10°E variation equals 150° True.',
      ],
      commonPitfalls: [
        'Multiplying 25 knots by 2.0 (giving 50 knots) instead of sqrt(2) = 1.414 (35.4 knots) for the 60° bank accelerated stall speed.',
        'Reading the wind sock pointing toward 320° as wind coming FROM 320° (favored runway would be flipped to 32 instead of 14!).',
      ],
      successCriteria: [
        'Total weight (20 lb), total moment (326 lb-in), CG (16.30 in), and aft-CG instability explanation are exact.',
        'Load factor (2.0 G), effective load (40 lb), and accelerated stall speed (35.36 kt) are mathematically verified.',
        'MULTICOM 122.9 MHz, wind FROM 140° favoring Runway 14, right-traffic geometry (`RP 14`), § 107.37 yielding, and 150° True conversion are exact.',
      ],
    },
    {
      id: 'uas-ws-04-lipo-adm-emergency-reporting',
      title: 'Workshop 4: LiPo Energy/Transport Audit, ADM Hazardous Attitudes, GPS Loss & § 107.9 Reporting',
      chapterId: 'uas-ch-04',
      unitId: FAA_PART_107_UAS_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are managing a commercial bridge-inspection flight crew traveling by commercial airliner with two spare 6S (22.2 V) 6,000 mAh LiPo batteries (average hover draw 24 A, planning 80% usable capacity). On arrival, your co-worker—who drank three beers 6.5 hours ago (claiming "I blew 0.02% so I\'m fine!")—urges skipping the compass check beside the steel bridge saying, "I\'ve done this a hundred times; nothing ever goes wrong!" During a later test flight (by a sober RPIC), magnetic interference causes GPS loss and ATTI drift, forcing a § 107.21 emergency landing onto an empty storage shed worth $400 FMV (cost to repair: $850), also totaling your $3,800 drone with zero human injuries. Resolve every technical, human-factors, and regulatory issue.',
      stimulus: 'Two spare 6S (22.2 V) 6.0 Ah LiPo packs (24 A draw, 80% usable) | Co-worker: 6.5 hrs post-alcohol (0.02% BAC) + "nothing ever goes wrong" | Emergency landing: $3,800 drone totaled + shed $400 FMV ($850 repair), 0 injuries.',
      taskParts: [
        'Calculate exact Watt-Hours per 6S 6.0 Ah battery, state the exact FAA/PHMSA commercial airline transport requirements, and compute safe flight endurance in minutes at 80% usable capacity and 24 A draw.',
        'Cite the exact FAA alcohol violation for the co-worker (14 CFR § 107.27 / § 91.17), identify the co-worker\'s FAA Hazardous Attitude and its exact official antidote, and explain immediate pilot action when GPS drops into ATTI mode.',
        'Determine whether a 14 CFR § 107.9 10-day FAA accident report AND/OR a § 107.21 emergency deviation report is legally required for the shed crash, justifying both rules precisely.',
      ],
      planningFrame: [
        { step: '1. LiPo Wh, Airline & Endurance', guidance: 'Wh = 22.2 V × 6.0 Ah = 133.2 Wh! Because 133.2 Wh falls in 101–160 Wh, the two spares require AIRLINE APPROVAL, CARRY-ON BAGGAGE ONLY (never checked!), max 2 spares per passenger, and taped/protected terminals. Endurance: Usable Ah = 6.0 × 0.80 = 4.8 Ah -> (4.8 / 24) × 60 = 12.0 minutes!' },
        { step: '2. Alcohol, Attitude & ATTI', guidance: '6.5 hours violates the mandatory 8-hour bottle-to-throttle rule under § 107.27 / § 91.17 EVEN THOUGH BAC is 0.02% (<0.04%)—BOTH conditions must be met! Saying "nothing ever goes wrong" exhibits INVULNERABILITY -> exact antidote: "It could happen to me." On GPS loss (ATTI mode), aircraft holds level attitude but drifts with wind -> smoothly manually counter wind and land cleanly.' },
        { step: '3. § 107.9 & § 107.21 Reporting', guidance: '§ 107.9 Report? NO! Zero serious injury/loss of consciousness, damage to the $3,800 DRONE ITSELF is EXCLUDED, and third-party shed FMV is $400 (<= $500)—under § 107.9(b), BOTH repair cost AND fair market value must exceed $500! § 107.21 Emergency Deviation Report? Required ONLY IF REQUESTED by the FAA.' },
      ],
      sampleOutline: [
        'LiPo Watt-Hours, Airline Transport & Endurance: Each 6S (22.2 V nominal) 6.0 Ah pack stores 22.2 × 6.0 = 133.2 Wh. Because 133.2 Wh lies between 101 and 160 Wh, both spares must travel exclusively in CARRY-ON cabin baggage (never checked luggage) with protected terminals and prior airline approval (limit 2 spares per person). Retaining a 20% reserve leaves 4.8 Ah usable capacity; at 24 A average draw, safe endurance equals (4.8 / 24) × 60 = 12.0 minutes.',
        'Alcohol Rule, Hazardous Attitude & ATTI Recovery: Despite reading 0.02% BAC (<0.04%), the co-worker is legally disqualified from acting as RPIC or VO because fewer than 8 hours (6.5 hr) have elapsed since consuming alcohol (§ 107.27 / § 91.17). Dismissing safety checks with "nothing ever goes wrong" reflects Invulnerability, countered by the exact FAA antidote: "It could happen to me." When steel-bridge magnetic interference drops GPS into ATTI mode, the drone stays level in pitch and roll but drifts freely with wind—requiring calm manual counter-wind flying back to a safe landing zone.',
        'Accident & Deviation Reporting Determination: No 14 CFR § 107.9 10-day FAA accident report is legally required: there was no serious injury or loss of consciousness, the $3,800 loss of the sUAS itself is excluded, and although shed repair is $850, its fair market value ($400) does not exceed $500 (both repair cost and FMV must exceed $500). Under 14 CFR § 107.21, a written report explaining the emergency deviation is submitted ONLY if requested by the FAA.',
      ],
      commonPitfalls: [
        'Concluding a 10-day § 107.9 report is required because the destroyed drone costs $3,800 or because shed repair ($850) exceeds $500 despite the $400 fair market value.',
        'Treating 133.2 Wh batteries as unrestricted carry-on (<=100 Wh) or allowing checked-luggage transport, or clearing the co-worker because BAC is below 0.04%.',
      ],
      successCriteria: [
        '133.2 Wh calculation, 101–160 Wh carry-on + airline approval (max 2) rule, and 12.0-minute endurance math are exact.',
        '8-hour alcohol disqualification, Invulnerability + "It could happen to me" antidote, and ATTI wind-drift recovery are exact.',
        'No § 107.9 report required (drone excluded + FMV <=$500) and § 107.21 report-only-upon-FAA-request ruling are verified.',
      ],
    },
  ];

  const flashcards = [
    { id: 'uas-fc-01', unitId: FAA_PART_107_UAS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Part 107 weight limits, commercial registration rules, Part 89 Remote ID options, and recurrent currency.', back: 'Part 107 requires weight strictly <55.0 lb; EVERY commercial sUAS needs $5/3-yr individual exterior registration. Remote ID uses Standard RID, Broadcast Module (VLOS only), or FRIA. Recurrent training every 24 calendar months; address update <=30 days.' },
    { id: 'uas-fc-02', unitId: FAA_PART_107_UAS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite Part 107 altitude, structure buffer, groundspeed, VLOS, civil twilight, and night anti-collision lighting rules.', back: 'Max 400 ft AGL (or +400 ft within 400 ft horizontally of a structure if airspace/clouds allow), max 87 kt (100 mph) groundspeed, unaided VLOS, 1 sUAS/RPIC. Civil twilight (30 min pre/post) & night require updated training + 3 SM flashing strobe.' },
    { id: 'uas-fc-03', unitId: FAA_PART_107_UAS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Operations Over People Categories 1–4, moving vehicle rules, and waivable vs. non-waivable Part 107 sections.', back: 'Cat 1 <=0.55 lb (no lacerating rotors, +RID assemblies); Cat 2 <=11 ft-lb DOC; Cat 3 <=25 ft-lb (closed site or transit, NO open-air assemblies); Cat 4 Part 21. Launch from moving vehicle OK in sparse area (no cargo). 107.205 waives 107.31/35/51, NEVER 107.23 or 107.36.' },
    { id: 'uas-fc-04', unitId: FAA_PART_107_UAS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Map Class B, C, D, E surface, E 700-ft, Class G chart lines, Regulatory vs. Non-Regulatory SUA, and stadium TFRs.', back: 'Auth Required: Class B (solid blue), C (solid magenta), D (dashed blue), E Surface (dashed magenta). Faded magenta E starts at 700 ft AGL (Class G below = no auth). Reg SUA: Prohibited/Restricted; Non-Reg: MOA/Warning/Alert. Stadium TFR: 3 NM / 3,000 ft AGL (1 hr pre/post).' },
    { id: 'uas-fc-05', unitId: FAA_PART_107_UAS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain sectional chart obstruction figures, airport colors, West longitude reading, LAANC UASFM grids, and FDC NOTAMs.', back: 'Obstacles show TOP bold = MSL and (LOWER) = AGL; Blue airport = towered, Magenta = non-towered, star = beacon. West longitude increases LEFT; 1° lat = 60 NM. LAANC auto-approves up to UASFM ceiling; FDC NOTAMs publish TFRs.' },
    { id: 'uas-fc-06', unitId: FAA_PART_107_UAS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize METAR vs. SPECI, official ceilings, printed vs. spoken wind references, TAF radius, and Zulu conversions.', back: 'METAR is hourly; SPECI is unscheduled. Official ceiling = lowest BKN, OVC, or VV in 100s ft AGL (not FEW/SCT). Printed METAR/TAF wind is TRUE; spoken AWOS/ATIS is MAGNETIC. TAF covers 5 SM for 24–30 hrs. U.S. Zulu adds EST+5, CST+6, MST+7, PST+8.' },
    { id: 'uas-fc-07', unitId: FAA_PART_107_UAS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give standard ISA sea-level values, Pressure Altitude and Density Altitude formulas, and the "3 H\'s" performance penalty.', back: 'ISA sea level = 29.92 inHg (1013.25 hPa) and 15°C (lapse 2°C/1,000 ft). PA = Elev + (29.92 − Altim) × 1,000; DA = PA + 120 × (OAT − ISA). High elevation + Hot + Humid ("3 H\'s") raises DA, thinning air and reducing thrust, lift, and battery life.' },
    { id: 'uas-fc-08', unitId: FAA_PART_107_UAS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Stable vs. Unstable air mass traits and explain how a nighttime radiation temperature inversion behaves.', back: 'Stable air produces stratiform clouds, steady continuous rain, smooth air, and POOR visibility (trapped haze/fog). Unstable air yields cumuliform clouds, showery rain, rough turbulence, and GOOD visibility. Inversions (temp rising with height) trap fog/smoke and hide wind shear.' },
    { id: 'uas-fc-09', unitId: FAA_PART_107_UAS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the convective cloud-base AGL formula and differentiate Radiation, Advection, Upslope, and Steam fog.', back: 'Cloud Base AGL = ((T − Td) / 2.5°C) × 1,000 ft (or / 4.4°F); add elevation for MSL. Radiation = clear calm night cooling; Advection = warm moist wind over cold surface; Upslope = moist air forced uphill; Steam = cold dry air over warm water.' },
    { id: 'uas-fc-10', unitId: FAA_PART_107_UAS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the 3 thunderstorm ingredients, 3 lifecycle stages, microburst traits, icing conditions, and Part 107 weather minimums.', back: 'Ingredients: Moisture, unstable air, lifting action. Stages: Cumulus (updrafts), Mature (rain starts = peak hazard), Dissipating (downdrafts). Microburst: <2.5 mi, 6,000 fpm. Icing: visible moisture <=0°C. Part 107 mins (ALL airspace): 3 SM, 500 ft below, 2,000 ft horizontal.' },
    { id: 'uas-fc-11', unitId: FAA_PART_107_UAS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Weight & Balance moment/CG formulas and contrast forward-CG versus aft-CG flight stability hazards.', back: 'Moment = Weight × Arm; CG = Sum(Moments) / Sum(Weights). Forward CG increases longitudinal stability (heavier nose, slightly higher stall speed); Aft CG decreases stability, causes twitchy pitch, and severely impairs or prevents stall/spin recovery.' },
    { id: 'uas-fc-12', unitId: FAA_PART_107_UAS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define Critical Angle of Attack, compute 30°/45°/60° bank load factors, accelerated stall speed, and wake vortex traits.', back: 'A wing stalls solely by exceeding Critical Angle of Attack (at any speed/attitude). Load factor n = 1/cos(bank): 30°=1.15 G, 45°=1.41 G, 60°=2.0 G. Accelerated stall = Vs × sqrt(n) (+41.4% at 60°). Wake vortices are strongest from heavy, clean, slow aircraft.' },
    { id: 'uas-fc-13', unitId: FAA_PART_107_UAS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize airport traffic pattern turns, `RP` markings, wind sock orientation, segmented circles, and § 107.37 right-of-way.', back: 'Standard pattern is ALL LEFT turns (enter 45° to midfield downwind); `RP [rwy]` applies right turns ONLY to that listed runway. Wind sock points DOWNWIND (land into wide mouth); segmented circle L-bars show turn side. sUAS ALWAYS yields to ALL manned aircraft (§ 107.37).' },
    { id: 'uas-fc-14', unitId: FAA_PART_107_UAS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish CTAF, UNICOM, MULTICOM (122.9 MHz), ATIS vs. AWOS/ASOS, and Part 107 VHF radio monitoring practice.', back: 'CTAF (`C` circle) is the self-announce frequency at non-towered airports; UNICOM is an FBO advisory station; MULTICOM (122.9 MHz) serves fields with no tower, FSS, or UNICOM. ATIS is hourly at towered fields; AWOS/ASOS updates every minute. Part 107 pilots monitor CTAF without cluttering ATC.' },
    { id: 'uas-fc-15', unitId: FAA_PART_107_UAS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain magnetic runway numbering, reciprocal calculation, displaced threshold vs. blast pad markings, and magnetic variation.', back: 'Runways use Magnetic heading / 10 (01–36; reciprocal = ±18). Runways are WHITE, taxiways/chevrons/closed X\'s are YELLOW. White displaced-threshold arrows permit takeoff (no landing); yellow chevrons ban all ops. Variation: East is Least (−E), West is Best (+W).' },
    { id: 'uas-fc-16', unitId: FAA_PART_107_UAS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite § 107.15 safe-condition responsibility, the 5-point § 107.49 preflight assessment, propeller checks, and antenna rules.', back: 'RPIC holds direct § 107.15 duty for safe condition (no A&P mechanic required for routine Part 107 maintenance). § 107.49 checks weather/airspace/people, crew briefing, control links, battery power, and payload security. Ground cracked props; orient linear antennas broadside to the drone.' },
    { id: 'uas-fc-17', unitId: FAA_PART_107_UAS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State LiPo cell voltages, Watt-Hour & endurance formulas, cold-weather effects, and FAA airline spare battery rules.', back: 'LiPo: 3.7 V nominal, 4.2 V full, 3.80–3.85 V storage. Wh = (Cells × 3.7 V) × Ah; Endurance = (Usable Ah / Avg A) × 60. Pre-warm packs in cold; ground puffed packs (thermal runaway!). Airline spares = CARRY-ON ONLY, taped terminals: <=100 Wh OK, 101–160 Wh approval (max 2), >160 Wh banned.' },
    { id: 'uas-fc-18', unitId: FAA_PART_107_UAS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Expand PAVE, 3P, DECIDE, and recite all Five Hazardous Attitudes with their exact FAA antidotes.', back: 'PAVE = Pilot, Aircraft, enVironment, External Pressures; 3P = Perceive, Process, Perform; DECIDE = Detect, Estimate, Choose, Identify, Do, Evaluate. Attitudes: Anti-Authority (Follow rules), Impulsivity (Think first), Invulnerability (Could happen to me), Macho (Taking chances is foolish), Resignation (I\'m not helpless).' },
    { id: 'uas-fc-19', unitId: FAA_PART_107_UAS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define RPIC/Manipulator/VO supervision rules, IMSAFE, FAA alcohol limits, and hypoxia vs. hyperventilation remedies.', back: 'Uncertificated manipulator requires direct RPIC immediate-takeover supervision; VOs NEVER daisy-chain VLOS. IMSAFE = Illness, Medication, Stress, Alcohol, Fatigue, Emotion. Alcohol requires >=8 hrs AND <0.04% BAC. Hypoxia = O2 deficiency; Hyperventilation = CO2 loss (slow breathing/talk aloud).' },
    { id: 'uas-fc-20', unitId: FAA_PART_107_UAS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize RTH failsafe setup, GPS-loss ATTI drift, § 107.21 emergency deviation, and § 107.9 10-day/$500 accident reporting.', back: 'Set RTH above all obstacles; GPS loss drops to ATTI mode (drifts with wind -> fly manually). § 107.21 allows emergency rule deviation (report ONLY if FAA requests). § 107.9 mandates reporting <=10 calendar days for serious injury/unconsciousness OR third-party property (excluding drone) >$500 repair AND >$500 FMV.' },
  ];

  const memoryAids = [
    {
      id: 'uas-aid-01',
      unitId: FAA_PART_107_UAS_UNITS[0].id,
      title: 'D1 Memory Anchor: "<55 lb · 24 mo · 400/+400 · 87 kt · 3 SM Night · Cat 1/2/3 (0.55/11/25) · B/C/D/E-SFC Auth"',
      content: 'Part 107 core numbers: strictly <55 lb, age >=16, 24-mo recurrent, 30-day address, $5/3-yr exterior registration + Part 89 Remote ID. Flight: 400 ft AGL (+400 ft structure), 87 kt/100 mph, unaided VLOS, 3 SM strobe at night. OOP: 0.55 lb / 11 ft-lb / 25 ft-lb / Part 21. Auth required for Solid Blue (B), Solid Magenta (C), Dashed Blue (D), Dashed Magenta (E SFC)—NOT Faded Magenta (E 700)!',
    },
    {
      id: 'uas-aid-02',
      unitId: FAA_PART_107_UAS_UNITS[1].id,
      title: 'D2 Memory Anchor: "BKN/OVC/VV Ceiling · 29.92/15°C/2°C · 3 H\'s High DA · Spread/2.5 · Stable S-Words · 3-5-2 Mins"',
      content: 'METAR wind = True, clouds = 100s ft AGL (only BKN/OVC/VV = ceiling). PA = Elev + (29.92 − Altim) × 1,000; DA = PA + 120(OAT − ISA); High + Hot + Humid = Thin Air. Stable = Stratiform + Smooth + Steady + Smog (poor vis). Cloud Base AGL = (T − Td)/2.5 × 1,000. Mature storm = rain starts. Part 107 mins in ALL airspace: 3 SM, 500 below, 2,000 horizontal.',
    },
    {
      id: 'uas-aid-03',
      unitId: FAA_PART_107_UAS_UNITS[2].id,
      title: 'D3 Memory Anchor: "Aft CG = Unstable · 60° = 2.0 G / +41% Stall · Left Pattern / RP Right · 122.9 MULTI · East Least"',
      content: 'CG = Total Moment / Total Weight (aft CG destroys stability). Stall = Critical Angle of Attack; 60° bank = 2.0 G load factor = +41.4% stall speed. Standard pattern = Left turns; wind sock points DOWNWIND (land into wide mouth); yield to ALL manned aircraft (§ 107.37). MULTICOM = 122.9 MHz; Runway = Mag/10 (±18 recip); White arrows = T/O OK, Yellow chevrons = NO; East is Least, West is Best.',
    },
    {
      id: 'uas-aid-04',
      unitId: FAA_PART_107_UAS_UNITS[3].id,
      title: 'D4 Memory Anchor: "3.7/4.2/3.85 LiPo · Carry-On 100/160 Wh · PAVE/3P/DECIDE · 8 hr / 0.04% · 10 Days >$500 Other"',
      content: 'RPIC owns § 107.15 safe condition & § 107.49 5-point check; antennas broadside. Spare LiPo = CARRY-ON ONLY (<=100 OK, 101–160 max 2 approval, >160 banned). Alcohol = >=8 hrs AND <0.04% BAC; zero VO daisy-chaining. GPS loss = ATTI wind drift. § 107.9 report <=10 days for serious injury OR third-party property >$500 repair AND FMV (exclude drone!); § 107.21 deviation report ONLY if FAA requests.',
    },
  ];

  const topicDiagnosticRoutes = FAA_PART_107_UAS_TOPICS.map((t) => {
    const unit = FAA_PART_107_UAS_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `uas-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.70,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = FAA_PART_107_UAS_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `uas-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 70% on 15 targeted FAA Part 107 items.`,
    };
  });

  const spacedReviewPlans = FAA_PART_107_UAS_UNITS.map((u, idx) => ({
    id: `uas-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = FAA_PART_107_UAS_UNITS.map((u, idx) => ({
    id: `uas-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `uas-diag-0${idx + 1}-${['part107-airspace', 'weather-micrometeorology', 'loading-aerodynamics-airports', 'maintenance-adm-emergencies'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'uas-ladder-foundation',
      title: 'Ladder 1: Part 107 Core Rules, Weather Codes, Airport Signs & Preflight Basics (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'uas-ladder-applied',
      title: 'Ladder 2: Sectional Airspace, METAR/Density Altitude, Load Factor & LiPo/ADM Rules (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'uas-ladder-mastery',
      title: 'Ladder 3: Multi-Constraint Scenarios, Weather Math, CG/Stall & § 107.9 Reporting (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of FAA_PART_107_UAS_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `uas-form-${fIdx + 1}`,
      title: `FAA Part 107 Remote Pilot Timed Practice Form ${fIdx + 1} (100 Items · 120 Min)`,
      timeLimitMinutes: 120,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
    };
  });

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildFaaPart107UasStudyLayers };
