'use strict';

// Study Layers for EPA Section 608 Universal HVAC (`epa-608-hvac-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored HVAC & EPA 608 workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { EPA608_UNITS, EPA608_TOPICS } = require('./epa_608_hvac_blueprint.cjs');

function buildEpa608StudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'epa608-qr-01',
      unitId: EPA608_UNITS[0].id,
      title: 'Core Quick Reference: Ozone/AIM Act, ASHRAE 34, 80% Cylinder Fill & 500-Micron Vacuum',
      formulas: [
        '1 Chlorine Atom destroys up to 100,000 O3 molecules | AIM Act: 85% HFC phasedown by 2036 (700 GWP AC cap 2025)',
        '80% Cylinder Max Net Weight = 0.80 x Water Capacity (WC) x Specific Gravity (SG) | Max Gross = Tare + Max Net',
        'ASHRAE 34: A1 (R-410A/R-134a) · B1 (R-123 toxic) · A2L (R-32/R-454B mild flam) · A3 (R-290/R-600a high flam)',
        'Deep Vacuum Dehydration <= 500 microns (0.5 mm Hg abs) on electronic micron gauge; DOT cylinder retest = 5 years',
        'Recover (store) · Recycle (clean, SAME owner only) · Reclaim (AHRI 700 lab purity required before resale)',
      ],
      decisionRules: [
        'Charge ALL 400-series zeotropic blends (R-407C, R-410A, R-454B) as a LIQUID to prevent fractionation.',
        'Standing vacuum decay: rises then stabilizes = moisture boiling off; rises steadily nonstop = physical leak.',
        'Pressurize ONLY with regulated Dry Nitrogen for leak checks—NEVER use oxygen or compressed air.',
      ],
      cautions: [
        'NEVER refill disposable DOT-39 cylinders (recover to 0 psig, puncture/render unusable, recycle as scrap).',
        'NEVER mix different refrigerants inside one recovery cylinder (destroys reclaimability).',
      ],
    },
    {
      id: 'epa608-qr-02',
      unitId: EPA608_UNITS[1].id,
      title: 'Type I Quick Reference: Small Appliances (<= 5 lb), 80%/90% Recovery & Hydrocarbon Safety',
      formulas: [
        'Type I Definition: Factory-manufactured + Factory-charged + Hermetically sealed + <= 5 lb refrigerant',
        'Post-Nov 15 1993 Recovery: Operating Comp >= 90% · Non-Operating Comp >= 80% · OR 4 in. Hg Vacuum',
        'Pre-Nov 15 1993 Recovery: >= 80% (working or non-working compressor) · OR 4 in. Hg Vacuum',
        'Passive (System-Dependent) Recovery Ceiling: Appliances containing <= 15 lb refrigerant ONLY',
        'Hydrocarbon SNAP End-Use Charge Caps: typically 57g (2 oz) household to 150g (5.3 oz) self-contained retail',
      ],
      decisionRules: [
        'Passive recovery with inoperative compressor -> tap BOTH high & low sides, safely warm/defrost, chill cylinder.',
        'R-290/R-600a (A3, red tubing) are SNAP vent-exempt outdoors, whereas A2L (R-32/R-454B) MUST be recovered!',
        'Check pressure first: if gauge reads 0 psig, DO NOT pull vacuum into a clean recovery tank (sucks in air!).',
      ],
      cautions: [
        'NEVER leave bolt-on piercing valves permanently on repaired units or install them on steel tubing.',
        'NEVER braze/torch unpurged hydrocarbon lines—use nitrogen purge + mechanical Lokring crimp fittings.',
      ],
    },
    {
      id: 'epa608-qr-03',
      unitId: EPA608_UNITS[2].id,
      title: 'Type II Quick Reference: Table 1 Evacuation (0/10/15 in. Hg), 10%/20%/30% Leaks & Diagnostics',
      formulas: [
        'Post-93 Evac: High <200 lb = 0 in. Hg · High >=200 lb = 15 in. Hg · Med <200 = 10 in. Hg · Med >=200 = 15 in. Hg · Very-High = 0',
        'Pre-Nov 15 1993 Evac: Med & High >=200 lb = 4 in. Hg · High <200 lb & Very-High = 0 in. Hg',
        'Annualized Leak Rate (%) = (lbs Added / Full Charge lbs) x (365 / Days Elapsed) x 100 (>= 50 lb appliances)',
        'Leak Triggers: Comfort Cooling = 10% · Commercial Refrigeration = 20% · IPR = 30% · Chronic Leaker >= 125% (Mar 1)',
        'Superheat = Suction Line Temp - Evap Sat Temp (Fixed Orifice) | Subcooling = Cond Sat Temp - Liquid Line Temp (TXV)',
      ],
      decisionRules: [
        'Recover LIQUID first (Push-Pull on large >15 lb unobstructed units), then switch to VAPOR and wait 5–10m for rebound.',
        'Major Repair = removal of Compressor, Condenser, Evaporator, or Auxiliary Heat Exchanger Coil.',
        'Mandatory repair <= 30d (120d IPR shutdown); Initial Verify BEFORE recharge + Follow-Up Verify <= 10d AFTER!',
      ],
      cautions: [
        'Stop at 0 psig (do NOT pull 15 in. Hg) if a gaping major leak would draw air into the recovery cylinder.',
        'Use 800-psig gauges/hoses and DOT 4BA400/4BW400 cylinders (>= 400 psig) for R-410A service.',
      ],
    },
    {
      id: 'epa608-qr-04',
      unitId: EPA608_UNITS[3].id,
      title: 'Type III Quick Reference: Low-Pressure Chillers, 25 mm Hg Abs, Freeze Safety & ASHRAE 15',
      formulas: [
        'Low-Pressure Fluids (BP > 50°F): R-11 (75°F), R-123 (82°F, ASHRAE B1), R-1233zd(E) (65°F, ASHRAE A1)',
        'Post-Nov 15 1993 Evac = 25 mm Hg ABSOLUTE (25,000 microns, ~28.94 in. Hg) | Pre-1993 = 25 in. Hg Vacuum',
        'Max Pressurized Leak Test = 10 psig (Rupture Disc bursts at 15 psig!) | Oil Warming Target = 130°F (54°C)',
        'Chiller Leak Triggers (>=50 lb): Comfort Cooling = 10% · IPR = 30% | Service & Disposal Record Retention = 3 Years',
        'ASHRAE 15 (B1 R-123): Refrigerant-specific monitor + inside/outside audible-visual alarms + auto exhaust + SCBA',
      ],
      decisionRules: [
        'ALWAYS circulate water through evaporator & condenser tubes (or drain completely!) during liquid recovery to stop freezing.',
        'ALWAYS charge VAPOR FIRST into an evacuated chiller until pressure rises above 32°F saturation, THEN charge liquid.',
        'Excessive purge-unit run time or rising head pressure indicates an inward air/moisture leak into the vacuum chiller.',
      ],
      cautions: [
        'NEVER rely solely on an oxygen-deprivation sensor in a B1 R-123 machinery room (toxic at 50 ppm!).',
        'NEVER exceed 10 psig when leak-testing a low-pressure chiller vessel.',
      ],
    },
  ];

  const glossary = [
    { term: 'Ozone Depletion Potential (ODP)', definition: 'Relative measure of a substance’s ability to destroy stratospheric ozone compared to reference refrigerant R-11 (ODP = 1.0); HFCs and HFOs have ODP = 0.0.', unitId: EPA608_UNITS[0].id },
    { term: 'Global Warming Potential (GWP)', definition: 'Relative measure of heat trapped in the atmosphere over 100 years by a greenhouse gas compared to an equal mass of carbon dioxide (CO2 GWP = 1).', unitId: EPA608_UNITS[0].id },
    { term: 'AIM Act (2020)', definition: 'American Innovation and Manufacturing Act directing EPA to phase down U.S. HFC production and consumption by 85% by 2036 and set sector GWP caps.', unitId: EPA608_UNITS[0].id },
    { term: 'Zeotropic Blend (400-Series)', definition: 'Multi-component refrigerant blend whose components have different boiling points, exhibiting temperature glide and fractionation; must always be charged as a liquid.', unitId: EPA608_UNITS[0].id },
    { term: 'Azeotropic Blend (500-Series)', definition: 'Refrigerant blend that behaves like a single-component fluid with a constant boiling point and negligible temperature glide, such as R-502 or R-507A.', unitId: EPA608_UNITS[0].id },
    { term: 'Temperature Glide', definition: 'Difference between the bubble point (liquid start of boiling) and dew point (vapor completion of boiling) temperatures of a zeotropic refrigerant blend at constant pressure.', unitId: EPA608_UNITS[0].id },
    { term: 'ASHRAE Standard 34 A2L', definition: 'Safety classification designating lower-toxicity (A), mildly flammable refrigerants with a maximum burning velocity of 10 cm/s or less, such as R-32 and R-454B.', unitId: EPA608_UNITS[0].id },
    { term: 'Recover vs. Recycle vs. Reclaim', definition: 'Recover stores removed refrigerant; Recycle cleans it for reuse only by the same owner; Reclaim reprocesses it to AHRI 700 new-product specs required for resale.', unitId: EPA608_UNITS[0].id },
    { term: 'AHRI Standard 700', definition: 'Industry chemical purity specification that reclaimed refrigerants must meet (verified by lab analysis) before legal resale to a different owner under EPA Section 608.', unitId: EPA608_UNITS[0].id },
    { term: 'De Minimis Release', definition: 'Tiny unavoidable refrigerant emissions occurring during good-faith recovery, recycling, or connection/disconnection of low-loss fittings, exempt from the venting ban.', unitId: EPA608_UNITS[0].id },
    { term: '80% Cylinder Fill Limit', definition: 'DOT safety rule capping recovery cylinders at 80% liquid capacity (0.80 x Water Capacity x Specific Gravity) to reserve 20% vapor space for thermal expansion.', unitId: EPA608_UNITS[0].id },
    { term: 'Micron Gauge', definition: 'Precision electronic vacuum instrument measuring deep absolute pressure in microns (1,000 microns = 1 mm Hg) required to verify <= 500-micron dehydration.', unitId: EPA608_UNITS[0].id },
    { term: 'Small Appliance (Type I)', definition: 'Any appliance manufactured, charged, and hermetically sealed in a factory containing 5 pounds or less of refrigerant, such as home fridges, window ACs, and PTACs.', unitId: EPA608_UNITS[1].id },
    { term: 'Active (Self-Contained) Recovery', definition: 'Recovery equipment containing its own internal compressor or pump capable of evacuating appliances regardless of whether the appliance compressor operates.', unitId: EPA608_UNITS[1].id },
    { term: 'Passive (System-Dependent) Recovery', definition: 'Recovery equipment without an internal compressor that relies on appliance pressure/compressor to push refrigerant into a bag or evacuated tank; restricted to <= 15 lb units.', unitId: EPA608_UNITS[1].id },
    { term: 'Hydrocarbon Refrigerant (A3)', definition: 'Ultra-low-GWP flammable natural refrigerants such as R-290 (propane) and R-600a (isobutane) marked by red process tubing and SNAP-exempt from Section 608 venting.', unitId: EPA608_UNITS[1].id },
    { term: 'Piercing (Line-Tap) Valve', definition: 'Temporary clamp-on access valve installed only on copper or aluminum tubing to recover refrigerant from sealed small appliances; never left permanently on repaired units.', unitId: EPA608_UNITS[1].id },
    { term: 'Final Disposer', definition: 'Scrap metal recycler, landfill, or demolition operator legally responsible for recovering remaining refrigerant or retaining signed 3-year evacuation verification statements.', unitId: EPA608_UNITS[1].id },
    { term: 'High-Pressure Refrigerant', definition: 'Refrigerant with a liquid-phase boiling point between -50°C and +10°C at 1 atmosphere, including R-410A, R-22, R-404A, R-407C, R-32, and R-454B.', unitId: EPA608_UNITS[2].id },
    { term: 'Very-High-Pressure Refrigerant', definition: 'Cascade ultra-low-temperature refrigerant with a boiling point below -50°C at 1 atmosphere (R-13, R-23, R-503, R-508B), evacuated to 0 in. Hg under Type II.', unitId: EPA608_UNITS[2].id },
    { term: 'Major Repair (40 CFR 82.152)', definition: 'Maintenance, service, or repair involving removal of the compressor, condenser, evaporator, or auxiliary heat exchanger coil, requiring full Table 1 evacuation.', unitId: EPA608_UNITS[2].id },
    { term: 'Push-Pull Recovery', definition: 'Rapid liquid recovery technique for large systems (> 15 lb) that pulls vapor from the recovery cylinder and pushes it into the system vapor port to displace bulk liquid.', unitId: EPA608_UNITS[2].id },
    { term: 'Triple Evacuation', definition: 'Dehydration procedure pulling deep vacuum and breaking it twice with dry nitrogen (2–5 psig) before pulling a final <= 500-micron vacuum to flush trapped moisture.', unitId: EPA608_UNITS[2].id },
    { term: 'Superheat', definition: 'Degrees Fahrenheit a vapor is heated above its boiling/saturation temperature (Actual Suction Line Temp minus Evaporator Saturation Temp); used for fixed-orifice charging.', unitId: EPA608_UNITS[2].id },
    { term: 'Subcooling', definition: 'Degrees Fahrenheit a liquid is cooled below its condensing/saturation temperature (Condenser Saturation Temp minus Liquid Line Temp); primary charging metric for TXV systems.', unitId: EPA608_UNITS[2].id },
    { term: 'Low-Pressure Chiller (Type III)', definition: 'Centrifugal chiller using refrigerant boiling above 50°F (R-123, R-11, R-1233zd) that operates below atmospheric pressure, drawing air and moisture inward on leaks.', unitId: EPA608_UNITS[3].id },
    { term: 'Purge Unit', definition: 'Low-pressure chiller subsystem mounted atop the condenser that draws non-condensable air and vapor, condenses refrigerant back into the chiller, and vents dry air.', unitId: EPA608_UNITS[3].id },
    { term: 'Rupture Disc', definition: 'Metallic overpressure safety relief disc on a low-pressure chiller vessel typically rated at 15 psig and piped outdoors; limits pressurized leak testing to 10 psig max.', unitId: EPA608_UNITS[3].id },
    { term: '25 mm Hg Absolute', definition: 'Deep post-November 15, 1993 Type III evacuation standard equal to 25,000 microns (~28.94 in. Hg vacuum), much deeper than legacy 25 in. Hg gauge vacuum.', unitId: EPA608_UNITS[3].id },
    { term: 'ASHRAE Standard 15', definition: 'Safety Standard for Refrigeration Systems governing machinery-room ventilation, alarms, SCBA, and refrigerant-specific detectors (mandatory for B1 refrigerants like R-123).', unitId: EPA608_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'epa608-pb-01',
      unitId: EPA608_UNITS[0].id,
      title: 'Separating Zero-ODP HFC Venting Rules, Recycle vs. Reclaim & Zeotropic Liquid Charging',
      misconception: 'Thinking zero-ODP HFCs like R-410A can be vented, reselling field-recycled refrigerant, or vapor-charging 400-series blends.',
      remediationSteps: [
        'Anchor that venting HFCs/HFOs (including R-410A, R-134a, R-32, R-454B) violates Clean Air Act Section 608 despite 0.0 ODP.',
        'Distinguish Recycle (same owner only!) from Reclaim (EPA-certified reclaimer verifying AHRI 700 purity before resale to any new owner).',
        'Always remove and charge ALL 400-series zeotropic blends (R-407C, R-410A, R-454B) as a LIQUID to prevent fractionation.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(0, 2), ...byTopic('1.3').slice(0, 2)],
    },
    {
      id: 'epa608-pb-02',
      unitId: EPA608_UNITS[0].id,
      title: 'Mastering 80% Cylinder Fill Math, Dry-Nitrogen Safety & Standing Vacuum Decay',
      misconception: 'Treating cylinder Water Capacity as net refrigerant limit, pressurizing with compressed air, or misreading a stabilizing vacuum rise as a leak.',
      remediationSteps: [
        'Compute Max Net Weight strictly as `0.80 x Water Capacity x Specific Gravity` and add Tare Weight for total scale cutoff; verify 5-year DOT hydrostatic date.',
        'Pressurize ONLY with regulated Dry Nitrogen (NEVER oxygen or shop compressed air—explosive with compressor oil!).',
        'Interpret isolated standing decay cleanly: rise that levels off = moisture boiling off; nonstop rise toward 0 psig = physical leak.',
      ],
      practiceItemIds: [...byTopic('1.4').slice(0, 3), ...byTopic('1.5').slice(0, 3)],
    },
    {
      id: 'epa608-pb-03',
      unitId: EPA608_UNITS[1].id,
      title: 'Locking Type I Scope (<= 5 lb Factory-Sealed), 80%/90% Recovery & Hydrocarbon vs. A2L Rules',
      misconception: 'Classifying a 4 lb split AC as Type I, confusing 80% vs. 90% recovery, or venting A2L R-32 like R-600a hydrocarbon.',
      remediationSteps: [
        'Verify ALL three Type I tests: factory-manufactured, factory-charged/hermetically sealed, AND <= 5 lb (field split systems = Type II; MVAC = Section 609).',
        'Apply post-1993 Type I targets: 90% operating compressor, 80% dead compressor (or pre-1993), OR 4 in. Hg vacuum; cap passive recovery at <= 15 lb.',
        'Separate SNAP-exempt A3 hydrocarbons (R-290/R-600a: red tubing, no torch brazing, disperse outdoors) from regulated A2Ls (R-32/R-454B: MUST recover with spark-free gear!).',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.4').slice(0, 2)],
    },
    {
      id: 'epa608-pb-04',
      unitId: EPA608_UNITS[2].id,
      title: 'Zero-Error Type II Table 1 Evacuation Levels (0 / 4 / 10 / 15 in. Hg)',
      misconception: 'Pulling 15 in. Hg on a 10 lb residential R-410A AC or using 0 in. Hg on an 80 lb R-134a medium-pressure walk-in cooler.',
      remediationSteps: [
        'Memorize post-Nov 15 1993 Type II matrix: High <200 lb = 0 in. Hg · High >=200 lb = 15 in. Hg · Med <200 lb = 10 in. Hg · Med >=200 lb = 15 in. Hg · Very-High = 0 in. Hg.',
        'Recall pre-Nov 15 1993 rule: 4 in. Hg for Medium and >=200 lb High-Pressure; 0 in. Hg for <200 lb High-Pressure and Very-High.',
        'Stop at 0 psig (never pull vacuum) when a major physical leak would draw air into the recovery cylinder.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 4)],
    },
    {
      id: 'epa608-pb-05',
      unitId: EPA608_UNITS[2].id,
      title: 'Executing 10%/20%/30% Leak-Rate Math, Verification Tests & Superheat vs. Subcooling',
      misconception: 'Swapping 10/20/30% triggers, recharging before the Initial Verification Test, or charging TXV units by Superheat.',
      remediationSteps: [
        'Apply `Annualized % = (lbs Added / Full Charge) x (365 / Days) x 100` for >= 50 lb units against 10% Comfort / 20% Commercial / 30% IPR.',
        'Sequence repairs tightly: repair <= 30d -> Initial Verification Test BEFORE recharging -> Follow-Up Verification Test within 10d AFTER!',
        'Charge Fixed-Orifice systems by Superheat (`Suction - Evap Sat`) and TXV systems by Subcooling (`Cond Sat - Liquid Line`).',
      ],
      practiceItemIds: [...byTopic('3.3').slice(0, 3), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 'epa608-pb-06',
      unitId: EPA608_UNITS[3].id,
      title: 'Preventing Type III Chiller Freeze-Up, Rupture-Disc Bursts & B1 Monitor Mistakes',
      misconception: 'Confusing 25 mm Hg absolute with 25 in. Hg vacuum, testing at 15 psig, charging liquid first, or installing only an O2 sensor for R-123.',
      remediationSteps: [
        'Anchor Type III exact thresholds: Post-93 = 25 mm Hg ABSOLUTE (25,000 microns), Max Leak Test = 10 psig (Rupture Disc = 15 psig!), Oil Warm = 130°F.',
        'Prevent burst water tubes: circulate (or drain) water during liquid recovery, and ALWAYS charge VAPOR FIRST past 32°F saturation before liquid!',
        'Install a refrigerant-specific detector (NOT just an oxygen sensor!) with inside/outside alarms and auto exhaust for B1 R-123 machinery rooms.',
      ],
      practiceItemIds: [...byTopic('4.2').slice(0, 2), ...byTopic('4.3').slice(0, 2), ...byTopic('4.4').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'epa608-ws-01-core-cylinder-vacuum',
      title: 'Workshop 1: Core — 80% Cylinder Fill Calculation, Dry-Nitrogen Leak Test & Standing Decay',
      chapterId: 'epa608-ch-01',
      unitId: EPA608_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A technician prepares to recover 44 lb of R-410A (specific gravity 1.06) into a gray/yellow recovery cylinder stamped "WC 50 lb, TW 25 lb, Test 03-2020" in June 2026. Afterward, an apprentice suggests pressurizing the repaired coil with shop compressed air to check for leaks, and during deep evacuation the isolated micron gauge rises from 380 microns to 850 microns and then holds completely flat for 15 minutes. Draft a Core compliance and diagnostic action plan.',
      stimulus: 'Cylinder: WC 50 lb, TW 25 lb, Hydro 03-2020 (June 2026) | Refrigerant: 44 lb R-410A (SG 1.06) | Apprentice wants shop air leak test | Decay: 380 -> 850 microns then flat.',
      taskParts: [
        'Evaluate both the 5-year DOT hydrostatic test expiration AND calculate the exact 80% maximum net and gross weight for R-410A in this 50 lb WC cylinder (explaining whether 44 lb fits safely).',
        'Correct the compressed-air leak-test proposal with the exact EPA/OSHA safe gas, pressure-regulator mandate, and explosion hazard explanation.',
        'Diagnose the standing vacuum decay curve (380 -> 850 microns then stabilizing flat) and specify the proper corrective step to reach <= 500 microns.',
      ],
      planningFrame: [
        { step: '1. Cylinder Audit', guidance: 'Hydro test 03-2020 expired in 03-2025 (>5 years!) -> DO NOT USE! Also 80% Max Net = 0.80 x 50 x 1.06 = 42.4 lb (Max Gross = 25 + 42.4 = 67.4 lb), so 44 lb EXCEEDS 80%—split across two in-date 400-psig cylinders!' },
        { step: '2. Safe Leak Test', guidance: 'NEVER use compressed air or O2 (explosive combustion with POE oil!). Use regulated DRY NITROGEN (with relief valve) below low-side test pressure.' },
        { step: '3. Decay Diagnosis', guidance: 'Rise that FLATTENS at 850 microns proves residual MOISTURE boiling off (NOT a leak!). Resume deep vacuum (or triple evacuate with dry N2) until holding <= 500 microns.' },
      ],
      sampleOutline: [
        'Cylinder Compliance & 80% Fill Math: Reject the cylinder immediately because its 03-2020 hydrostatic test expired in March 2025 (5-year DOT retest cycle). Even with an in-date DOT 4BA400/4BW400 cylinder (WC 50 lb, TW 25 lb), the 80% R-410A net limit is `0.80 x 50 x 1.06 = 42.4 lb` (Max Gross = `67.4 lb`), so 44 lb MUST be split across two in-date cylinders to preserve 20% thermal-expansion vapor space.',
        'Dry-Nitrogen Leak Testing: Prohibit shop compressed air immediately—oxygen in compressed air reacts explosively under pressure with POE compressor oil. Pressurize strictly with regulated Dry Nitrogen equipped with a relief valve, staying below the lowest component test rating.',
        'Standing Vacuum Decay: Because the micron reading rose from 380 to 850 microns and then flattened steadily, the system is leak-tight yet still contains residual moisture boiling off. Continue evacuating (with short wide vacuum hoses and cores removed, or triple-evacuating with dry nitrogen breaks) until the isolated gauge holds <= 500 microns.',
      ],
      commonPitfalls: [
        'Overlooking the expired 5-year DOT hydrostatic collar date or treating 50 lb WC as a 50 lb R-410A fill limit.',
        'Misdiagnosing a stabilizing 850-micron rise as a physical braze leak instead of trapped moisture.',
      ],
      successCriteria: [
        '5-year DOT expiration and 42.4 lb net / 67.4 lb gross math (splitting 44 lb) are exact.',
        'Regulated dry nitrogen and oil-combustion explosion hazard of compressed air are clearly stated.',
        'Stabilizing decay = moisture vs. nonstop climb = leak distinction and <= 500-micron target are exact.',
      ],
    },
    {
      id: 'epa608-ws-02-type1-hydrocarbon-disposal',
      title: 'Workshop 2: Type I — Dead-Compressor Recovery, R-600a Red-Tube Safety & Final Disposal',
      chapterId: 'epa608-ch-02',
      unitId: EPA608_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'At an appliance refurbishment depot, a Type I technician encounters three units: (A) A 1.2 lb R-134a domestic refrigerator with a burned-out/inoperative compressor where the technician plans passive recovery using only a low-side piercing valve; (B) A modern household freezer marked with a 1-inch red process tube and 65g R-600a nameplate where a helper grabs an oxy-acetylene torch to unbraze the filter-drier; and (C) A pallet of 15 obsolete R-134a window ACs being hauled to a metal scrap yard. Draft a Type I operational safety and compliance brief.',
      stimulus: 'Unit A: 1.2 lb R-134a dead compressor (passive, low side only) | Unit B: 65g R-600a red process tube + torch | Unit C: 15 obsolete R-134a window ACs going to scrap yard.',
      taskParts: [
        'Correct the passive recovery procedure for Unit A (citing post-1993 dead-compressor percentage / vacuum targets, both-sides access, and piercing-valve removal rules).',
        'Halt the torch work on Unit B and detail exact A3 hydrocarbon (R-600a) venting-exemption rules, safe purging, mechanical Lokring fittings, and spark-free tool requirements.',
        'Specify legal EPA Section 608 final-disposer verification and 3-year recordkeeping requirements for Unit C.',
      ],
      planningFrame: [
        { step: '1. Unit A Passive', guidance: 'Dead compressor + post-1993 gear requires >= 80% recovery OR 4 in. Hg vacuum. Passive is legal (<= 15 lb), BUT must tap BOTH high & low sides on copper/alum + safely warm/defrost + remove piercing valves permanently after repair!' },
        { step: '2. Unit B R-600a', guidance: 'Red tube = A3 flammable R-600a! Stop torch immediately! SNAP vent-exempt outdoors away from ignition -> purge with dry N2 -> use Lokring mechanical crimps + spark-free vacuum pump + combustible leak detector.' },
        { step: '3. Unit C Disposal', guidance: 'Final disposer (scrap yard) must either recover refrigerant itself OR obtain a signed verification statement from the supplier certifying proper evacuation, keeping records 3 YEARS!' },
      ],
      sampleOutline: [
        'Unit A (Dead-Compressor Passive Recovery): Because Unit A holds 1.2 lb (<= 15 lb), passive recovery is permitted, and post-1993 rules require recovering >= 80% (or achieving 4 in. Hg vacuum). However, with an inoperative compressor you MUST tap BOTH the high and low sides on copper/aluminum tubing, activate defrost/gentle heat (no open flame) to release oil-trapped vapor, and never leave bolt-on piercing valves permanently on repaired units.',
        'Unit B (R-600a Hydrocarbon Safety): Immediately stop the torch! The red process stub signals ASHRAE A3 flammable R-600a isobutane. While SNAP exempts R-600a from Section 608 recovery, disperse vapor safely outdoors away from ignition sources, purge lines thoroughly with dry nitrogen, seal replacement joints using mechanical Lokring crimp fittings instead of brazing, and use spark-free pumps and combustible-gas detectors.',
        'Unit C (Final Disposal Verification): Under 40 CFR 82.155, the scrap-metal yard (final disposer) is legally responsible for either recovering remaining R-134a itself or obtaining a signed verification statement from the depot certifying proper prior evacuation, and retaining those records for 3 years.',
      ],
      commonPitfalls: [
        'Allowing single-side passive hookup on a seized compressor or requiring 90% recovery on an inoperative compressor.',
        'Claiming R-600a must be recovered into a standard recovery tank with brushed motors instead of citing SNAP venting exemption + ignition-free safety.',
      ],
      successCriteria: [
        '80% / 4 in. Hg dead-compressor target, dual-side passive access, and temporary-only piercing-valve rule are exact.',
        'A3 red-tube identification, SNAP exemption + outdoor dispersal, nitrogen purge, and Lokring crimps are accurately detailed.',
        'Final disposer legal duty and 3-year signed verification retention are stated accurately.',
      ],
    },
    {
      id: 'epa608-ws-03-type2-leak-evacuation',
      title: 'Workshop 3: Type II — 20% Commercial Leak-Rate Calculation, Push-Pull & 15 in. Hg Evacuation',
      chapterId: 'epa608-ch-03',
      unitId: EPA608_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A supermarket R-404A Commercial Refrigeration rack with a 250 lb full charge receives 20 lb of refrigerant exactly 120 days after its previous top-off. Inspection reveals a leaking main condenser coil requiring full coil replacement using a 2024 EPA-certified recovery machine. Draft a complete Type II regulatory calculation, recovery sequence, and leak-verification compliance plan.',
      stimulus: 'Supermarket Commercial Rack: 250 lb R-404A | Added 20 lb after 120 days | Major Repair: Main Condenser Coil Replacement | 2024 Recovery Unit.',
      taskParts: [
        'Calculate the exact Annualized Leak Rate (%) and compare it against the applicable EPA Section 608 Commercial Refrigeration trigger (citing exact repair and retrofit/retirement deadlines).',
        'Specify whether condenser coil replacement is a Major Repair, state the exact EPA Table 1 evacuation target for 250 lb High-Pressure R-404A, and trace Push-Pull liquid-first recovery plus oil-rebound verification.',
        'Detail the mandatory two-step Verification Testing sequence (Initial vs. 10-day Follow-Up) and ongoing leak-inspection cadence.',
      ],
      planningFrame: [
        { step: '1. Leak Rate Math', guidance: 'Annualized = (20 / 250) x (365 / 120) x 100 = 24.33%! Exceeds 20% Commercial Refrigeration trigger (>= 50 lb) -> mandatory repair <= 30 days (or 30d Retrofit/Retirement Plan finished <= 1 year)!' },
        { step: '2. Evac & Push-Pull', guidance: 'Condenser coil = Major Repair! High-Pressure >= 200 lb + post-1993 = 15 in. Hg vacuum! Recover LIQUID first via Push-Pull (Sys Liq->Cyl Liq, Cyl Vap->Unit IN, Unit OUT->Sys Vap), then switch to vapor down to 15 in. Hg, wait 5–10m for rebound!' },
        { step: '3. Verify & Inspect', guidance: 'Run Initial Verification Test BEFORE adding refrigerant back, THEN Follow-Up Verification Test within 10 DAYS! Because charge is 50–499 lb Commercial, inspect annually (quarterly if >= 500 lb); keep records 3 years.' },
      ],
      sampleOutline: [
        'Annualized Leak Rate & Deadlines: `(20 / 250) x (365 / 120) x 100 = 24.33%`, exceeding the 20% Commercial Refrigeration threshold for appliances >= 50 lb. The owner must repair leaks within 30 days to drop below 20% (or draft a Retrofit/Retirement Plan within 30 days and complete it within 1 year).',
        'Major Repair, Push-Pull & 15 in. Hg Evacuation: Condenser replacement is an EPA Major Repair on a High-Pressure >= 200 lb system, requiring evacuation to **15 in. Hg vacuum** using post-1993 gear. Pull bulk liquid first via Push-Pull (System Liquid -> Cylinder Liquid; Cylinder Vapor -> Unit IN; Unit OUT -> System Vapor), re-hose for vapor recovery down to 15 in. Hg, and wait 5–10 minutes to verify no pressure rebound from crankcase oil.',
        'Verification & Ongoing Inspections: Perform an Initial Verification Test BEFORE recharging the repaired rack, followed by a Follow-Up Verification Test within 10 days after initial pass. Schedule annual periodic leak inspections (for 50–499 lb Commercial units) and archive all service, leak-rate, and verification records for 3 years.',
      ],
      commonPitfalls: [
        'Using the 10% Comfort Cooling or 30% IPR trigger instead of 20% Commercial Refrigeration.',
        'Stopping evacuation at 0 in. Hg (<200 lb rule) or recharging before conducting the Initial Verification Test.',
      ],
      successCriteria: [
        '24.33% annualized calculation, 20% trigger, 30-day repair, and 1-year retrofit plan are exact.',
        'Major repair status, 15 in. Hg target, Push-Pull hose path, and oil-rebound wait are accurate.',
        'Initial (pre-charge) + 10-day Follow-Up verification tests and 3-year recordkeeping are specified.',
      ],
    },
    {
      id: 'epa608-ws-04-type3-chiller-overhaul',
      title: 'Workshop 4: Type III — R-123 Chiller Air Leak, Freeze-Safe Evacuation, 130°F Oil & ASHRAE 15',
      chapterId: 'epa608-ch-04',
      unitId: EPA608_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An office tower’s 600 lb R-123 centrifugal chiller shows its condenser purge unit running 5 hours daily (up from 20 minutes). During troubleshooting and scheduled major overhaul: (1) A contractor plans to shut off chilled-water pumps and recover liquid R-123 directly; (2) Another technician proposes leak-testing the chiller shell at 18 psig with dry nitrogen; (3) After evacuation, they must drain compressor oil and later recharge the evacuated chiller; and (4) The machinery room currently has only an oxygen-deprivation monitor. Draft a Type III compliance and safety brief.',
      stimulus: '600 lb R-123 (B1) Chiller | Purge running 5h/day | Pumps OFF during liquid recovery | 18 psig N2 leak test proposed | Oil drain + recharge | O2-only room sensor.',
      taskParts: [
        'Diagnose the excessive purge run time, correct the 18 psig leak-test plan (citing exact 10 psig limit and 15 psig rupture disc), and specify the post-1993 evacuation level (25 mm Hg absolute).',
        'Detail exact freeze-prevention steps during BOTH liquid recovery (water circulation/draining) AND recharging (vapor first above 32°F saturation before liquid), plus the 130°F oil-warming requirement.',
        'Identify the ASHRAE Standard 15 life-safety violation in the machinery room for B1 refrigerant R-123 and list mandatory alarm/ventilation upgrades.',
      ],
      planningFrame: [
        { step: '1. Purge & 10 psig', guidance: '5h/day purge = active vacuum air/moisture leak! NEVER test at 18 psig (bursts 15 psig rupture disc!) -> cap dry N2 or hot-water pressurization strictly at <= 10 psig! Evacuate post-1993 to 25 mm Hg ABSOLUTE (25,000 microns) and wait for rebound.' },
        { step: '2. Freeze & Oil', guidance: 'Keep evaporator & condenser water pumps CIRCULATING (or drain tubes!) during liquid recovery so boiling R-123 does not freeze/crack tubes! Warm compressor oil to 130°F before draining to recover dissolved R-123. Recharge VAPOR FIRST past 32°F saturation before liquid!' },
        { step: '3. ASHRAE 15 B1', guidance: 'O2-only sensor is ILLEGAL/UNSAFE for B1 R-123 (toxic at 50 ppm long before O2 drops!). Install a refrigerant-specific monitor triggering inside/outside audible-visual alarms + auto exhaust ventilation + external SCBA.' },
      ],
      sampleOutline: [
        'Purge Diagnosis, 10 psig Ceiling & 25 mm Hg Absolute: Five-hour daily purge run time proves humid air is leaking into the below-atmospheric chiller. Cancel the 18 psig nitrogen test immediately—a low-pressure chiller’s rupture disc bursts at 15 psig, so pressurized leak testing must NEVER exceed **10 psig**. Before opening for overhaul, recover liquid then vapor to **25 mm Hg absolute** (25,000 microns) and wait several minutes to confirm vacuum holds.',
        'Freeze Prevention, 130°F Oil & Vapor-First Recharge: Keep chilled-water and condenser-water pumps circulating (or completely drain tubes) during liquid recovery so evaporative cooling cannot freeze and rupture tubes. Warm the compressor oil to **130°F** before draining so dissolved R-123 vaporizes for recovery. When recharging the evacuated chiller, charge **VAPOR FIRST** until pressure exceeds the 32°F saturation threshold before introducing liquid.',
        'ASHRAE 15 B1 Machinery Room Upgrade: Because R-123 is an ASHRAE **B1** higher-toxicity refrigerant (50 ppm TLV-TWA), an oxygen-deprivation sensor alone provides zero timely warning. Install a refrigerant-specific R-123 detector wired to audible/visual alarms inside and outside every entrance, automatic emergency mechanical exhaust, and SCBA outside the room.',
      ],
      commonPitfalls: [
        'Allowing 15 psig leak testing or stopping post-1993 evacuation at 25 in. Hg gauge vacuum instead of 25 mm Hg absolute.',
        'Charging liquid directly into an evacuated chiller or accepting an oxygen sensor for B1 R-123.',
      ],
      successCriteria: [
        'Air-leak purge diagnosis, 10 psig max test (15 psig rupture disc), and 25 mm Hg absolute target are exact.',
        'Water circulation/draining, 130°F oil warming, and vapor-first recharge above 32°F saturation are accurate.',
        'ASHRAE 15 refrigerant-specific detector for B1 R-123, inside/outside alarms, and exhaust ventilation are clearly stated.',
      ],
    },
  ];

  const flashcards = [
    { id: 'epa608-fc-01', unitId: EPA608_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How many stratospheric ozone molecules can a single free chlorine atom destroy, and what is the AIM Act 2036 target?', back: 'A single chlorine atom cleaved from a CFC or HCFC by UV radiation can catalytically destroy up to 100,000 ozone molecules; the federal AIM Act mandates an 85% HFC phasedown by 2036.' },
    { id: 'epa608-fc-02', unitId: EPA608_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do 400-series zeotropic blends differ from 500-series azeotropic blends during charging?', back: '400-series zeotropic blends (R-407C, R-410A, R-454B) exhibit temperature glide and fractionation so they must always be charged as a liquid, whereas 500-series azeotropes act as one substance.' },
    { id: 'epa608-fc-03', unitId: EPA608_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the exact legal differences among Recover, Recycle, and Reclaim under EPA Section 608.', back: 'Recover removes and stores refrigerant; Recycle cleans it for reuse only in equipment owned by the same owner; Reclaim reprocesses it to AHRI Standard 700 purity required before resale.' },
    { id: 'epa608-fc-04', unitId: EPA608_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What color coding, fill limit, and DOT retest interval govern refillable refrigerant recovery cylinders?', back: 'Refillable DOT recovery cylinders have a gray body and yellow top, must undergo hydrostatic testing every 5 years, and must never exceed 80% liquid fill (0.80 x Water Capacity x Specific Gravity).' },
    { id: 'epa608-fc-05', unitId: EPA608_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'During a standing vacuum decay test after pulling <= 500 microns, how do you distinguish moisture from a leak?', back: 'After isolating the vacuum pump, a micron rise that levels off and stabilizes indicates residual moisture boiling off, whereas a continuous unbroken climb toward atmospheric pressure proves a physical leak.' },
    { id: 'epa608-fc-06', unitId: EPA608_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What three simultaneous criteria define an EPA Section 608 Type I Small Appliance?', back: 'A Type I Small Appliance must be manufactured, charged, and hermetically sealed in a factory and contain 5 pounds or less of refrigerant (excluding field-piped split ACs and Section 609 MVACs).' },
    { id: 'epa608-fc-07', unitId: EPA608_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Type I post-1993 recovery targets for operating vs. non-operating compressors.', back: 'With recovery equipment built on or after November 15, 1993, capture at least 90% when the small-appliance compressor operates, 80% when non-operating (or pre-1993), or achieve 4 inches of Hg vacuum.' },
    { id: 'epa608-fc-08', unitId: EPA608_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What is the maximum appliance charge for passive recovery, and what extra step is required on a dead compressor?', back: 'Passive (system-dependent) recovery is limited to appliances holding 15 pounds or less; if the compressor is inoperative, connect to both the high and low sides and safely warm/defrost the unit.' },
    { id: 'epa608-fc-09', unitId: EPA608_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do venting rules and service tools differ between A3 hydrocarbons (R-290/R-600a) and A2Ls (R-32/R-454B)?', back: 'SNAP-approved A3 hydrocarbons (red process tubing, no torch brazing, use Lokring crimps) are vent-exempt outdoors, whereas A2L HFC/HFO blends are NOT vent-exempt and must be recovered with spark-free gear.' },
    { id: 'epa608-fc-10', unitId: EPA608_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Who is legally responsible for refrigerant verification before scrapping a small appliance, and for how long?', back: 'The final disposer (scrap recycler or landfill) must either recover the remaining refrigerant or obtain and retain signed supplier verification statements confirming prior evacuation for 3 years.' },
    { id: 'epa608-fc-11', unitId: EPA608_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the post-November 15, 1993 Type II evacuation levels for High-, Medium-, and Very-High-Pressure units.', back: 'High-Pressure < 200 lb = 0 in. Hg and >= 200 lb = 15 in. Hg; Medium-Pressure < 200 lb = 10 in. Hg and >= 200 lb = 15 in. Hg; Very-High-Pressure (R-13/23/503) = 0 in. Hg.' },
    { id: 'epa608-fc-12', unitId: EPA608_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the three EPA Section 608 annual leak-rate triggers (>= 50 lb) and the chronic-leaker threshold.', back: 'Mandatory 30-day repair triggers at 10% for Comfort Cooling, 20% for Commercial Refrigeration, and 30% for Industrial Process Refrigeration; leaking >= 125% in a calendar year requires a March 1 EPA report.' },
    { id: 'epa608-fc-13', unitId: EPA608_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'When must the Initial Verification Test and Follow-Up Verification Test occur after a regulated leak repair?', back: 'Perform the Initial Verification Test before adding refrigerant back into the repaired appliance, and complete the Follow-Up Verification Test within 10 days after the initial test passes.' },
    { id: 'epa608-fc-14', unitId: EPA608_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Which four components define an EPA Major Repair, and how does Push-Pull recovery work?', back: 'A Major Repair removes the compressor, condenser, evaporator, or auxiliary heat exchanger coil; Push-Pull moves bulk liquid fast (> 15 lb) by pushing cylinder vapor into the system vapor port.' },
    { id: 'epa608-fc-15', unitId: EPA608_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Write the exact formulas and applications for Superheat and Subcooling.', back: 'Superheat = Actual Suction Line Temp minus Evaporator Saturation Temp (used to charge fixed-orifice systems); Subcooling = Condenser Saturation Temp minus Actual Liquid Line Temp (used for TXV systems).' },
    { id: 'epa608-fc-16', unitId: EPA608_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Why do leaks in low-pressure centrifugal chillers pull air inward, and where is the purge unit mounted?', back: 'Low-pressure refrigerants (R-123, R-11, R-1233zd, BP > 50°F) operate below atmospheric pressure in a vacuum, drawing air/moisture inward; the purge unit mounts atop the condenser to vent air.' },
    { id: 'epa608-fc-17', unitId: EPA608_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the maximum pressurized leak-test limit and the rupture-disc burst rating on a low-pressure chiller.', back: 'Never exceed 10 psig when pressurized leak-testing a low-pressure centrifugal chiller with regulated dry nitrogen or hot water, because its protective rupture disc typically bursts at 15 psig.' },
    { id: 'epa608-fc-18', unitId: EPA608_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Type III pre-1993 and post-1993 evacuation levels and state the two tube freeze-prevention rules.', back: 'Pre-1993 gear evacuates to 25 in. Hg vacuum, while post-1993 gear must reach 25 mm Hg absolute (25,000 microns); circulate or drain water during liquid recovery and recharge vapor first above 32°F saturation.' },
    { id: 'epa608-fc-19', unitId: EPA608_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'To what temperature must low-pressure chiller oil be warmed before draining, and what ASHRAE 15 sensor is required for R-123?', back: 'Warm low-pressure chiller oil to 130°F (54°C) to boil off and recover dissolved refrigerant; ASHRAE 15 requires a refrigerant-specific monitor (not just an O2 sensor) for B1 R-123 with inside/outside alarms.' },
    { id: 'epa608-fc-20', unitId: EPA608_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How long must >= 50 lb chiller leak and service records be retained, and what standard governs resold R-123?', back: 'Owners/operators must keep all full-charge, service, leak-rate, verification, and decommissioning records for at least 3 years; resold refrigerant must be reclaimed to AHRI Standard 700 purity.' },
  ];

  const memoryAids = [
    {
      id: 'epa608-aid-01',
      unitId: EPA608_UNITS[0].id,
      title: 'Core Memory Anchor: "100k O3 · 85% AIM · 80% Gray/Yellow 5-Yr · 500 Microns · Dry N2"',
      content: '1 Cl destroys 100,000 O3; AIM cuts HFCs 85% by 2036. Charge 400-series blends LIQUID. Recycle = Same Owner · Reclaim = AHRI 700 Resale. Recovery cylinder = Gray/Yellow, 5-yr hydro test, 80% max fill (0.80 x WC x SG). Pull <= 500 microns; test ONLY with regulated Dry Nitrogen.',
    },
    {
      id: 'epa608-aid-02',
      unitId: EPA608_UNITS[1].id,
      title: 'Type I Memory Anchor: "Factory <=5 lb · 90% Work / 80% Dead / 4 in. Hg · Passive <=15 lb · Red = A3"',
      content: 'Type I = Factory-charged + Hermetic + <= 5 lb (no split ACs, no MVAC 609). Post-93: 90% running / 80% dead / 4 in. Hg vacuum. Passive <= 15 lb (dead comp = BOTH sides!). Red tubing = R-290/R-600a (no brazing, Lokring, SNAP outdoor exempt; A2L MUST recover!). Final disposer keeps 3-yr proof.',
    },
    {
      id: 'epa608-aid-03',
      unitId: EPA608_UNITS[2].id,
      title: 'Type II Memory Anchor: "0 / 10 / 15 Evac · 10-20-30 Leaks · 30d Repair + 10d Follow · SH Fixed / SC TXV"',
      content: 'Post-93 Evac: High <200 = 0, High >=200 = 15, Med <200 = 10, Med >=200 = 15, Very-High = 0, Major Leak = 0 psig. Leaks (>=50 lb): 10% Comfort / 20% Comm / 30% IPR -> 30d repair -> Initial (pre-charge) + 10d Follow-Up -> 1-yr Retrofit -> 125% Mar 1. Liquid/Push-Pull first, then Vapor + rebound wait!',
    },
    {
      id: 'epa608-aid-04',
      unitId: EPA608_UNITS[3].id,
      title: 'Type III Memory Anchor: "25 mm Hg Abs · 10 Test / 15 Disc · Circulate Water / Vapor First · 130°F Oil · B1 Sensor"',
      content: 'Low-Pressure (R-123/R-11/R-1233zd) runs in vacuum -> air leaks IN -> top-condenser Purge runs long. Test <= 10 psig (15 psig rupture disc!). Post-93 evac = 25 mm Hg ABSOLUTE. Circulate/drain water during liquid recovery; charge VAPOR first past 32°F sat. Warm oil 130°F; B1 R-123 needs refrigerant-specific monitor!',
    },
  ];

  const topicDiagnosticRoutes = EPA608_TOPICS.map((t) => {
    const unit = EPA608_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `epa608-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.76,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = EPA608_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `epa608-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 76% on 15 targeted EPA Section 608 items.`,
    };
  });

  const spacedReviewPlans = EPA608_UNITS.map((u, idx) => ({
    id: `epa608-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = EPA608_UNITS.map((u, idx) => ({
    id: `epa608-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `epa608-diag-0${idx + 1}-${['core-ozone-safety', 'type1-small-appliances', 'type2-evac-leaks', 'type3-low-pressure'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'epa608-ladder-foundation',
      title: 'Ladder 1: Ozone/AIM Basics, Type I Scope, Major Repairs & Chiller Vacuum Fundamentals (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'epa608-ladder-applied',
      title: 'Ladder 2: 80% Fill Math, Table 1 Evacuations, Push-Pull & Leak-Rate Triggers (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'epa608-ladder-mastery',
      title: 'Ladder 3: Standing Decay, A2L/A3 Safety, 25 mm Hg Abs Freeze Safety & ASHRAE 15 Mastery (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  // 3 Full Universal Practice Forms (100 items each = 25 Core + 25 Type I + 25 Type II + 25 Type III!)
  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of EPA608_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `epa608-form-${fIdx + 1}`,
      title: `EPA Section 608 Universal Timed Form ${fIdx + 1} (100 Items: 25 Core + 25 T1 + 25 T2 + 25 T3 · 120 Min)`,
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

module.exports = { buildEpa608StudyLayers };
