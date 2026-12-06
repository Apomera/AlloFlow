'use strict';

// Study Layers for Journeyman Electrician (NEC / NFPA 70) (`nec-journeyman-electrician-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks, 4 unique unscored NEC workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { NEC_UNITS, NEC_TOPICS } = require('./nec_journeyman_electrician_blueprint.cjs');

function buildNecStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'nec-qr-01',
      unitId: NEC_UNITS[0].id,
      title: 'D1 Quick Reference: DC/AC Theory, Voltage Drop, NEC 110.26 & NFPA 70E Safety',
      formulas: [
        'Ohm\'s Law & Power: V = I × R | P = V × I = I²R = V²/R | 1 HP = 746 W',
        'AC & 3-Phase: V_RMS = 0.707 × V_peak | Z = √(R² + (XL − XC)²) | PF = W / VA | P_3Φ = 1.732 × V_L × I_L × PF',
        'Wye (Y): V_L = 1.732 × V_P, I_L = I_P | Delta (Δ): V_L = V_P, I_L = 1.732 × I_P',
        'Voltage Drop: 1Φ VD = 2KIL / CM | 3Φ VD = 1.732KIL / CM (Cu K = 12.9, Al K = 21.2; L = one-way ft)',
        'NEC 110.26 Working Space: >=30 in wide, >=6.5 ft high; 151–600 V/gnd depth: C1 = 3 ft, C2 = 3.5 ft, C3 = 4 ft',
      ],
      decisionRules: [
        'Halving voltage across a resistive heater cuts power output to 25% (one-fourth), not 50%.',
        '110.14(C) Terminal Ratings: <=100 A (14–1 AWG) defaults to 60°C (75°C if marked); >100 A defaults to 75°C.',
        'NFPA 70E Safety: LOTO + Live-Dead-Live verification; Arc-Flash Boundary = 1.2 cal/cm²; Class A GFCI trips at 4–6 mA.',
      ],
      cautions: [
        'Never plug round-trip wire length into 2KIL/CM—the factor 2 already accounts for outgoing and return wire!',
        'Unpainted concrete, brick, and masonry walls count as grounded Condition 2 under Table 110.26(A)(1).',
      ],
    },
    {
      id: 'nec-qr-02',
      unitId: NEC_UNITS[1].id,
      title: 'D2 Quick Reference: Branch Circuits (210), Dwelling Loads (220), Feeders & Services (230)',
      formulas: [
        'Dwelling Spacing: Habitable Walls = 6/12 ft (>=2 ft wall) | Kitchen Counters = 2/4 ft (>=12 in counter)',
        'Continuous Loads (>=3 h): Size OCPD & Conductors at 125% Continuous + 100% Noncontinuous (80% breaker cap)',
        'Standard Art. 220 Lighting: (3 VA/sq ft + 3,000 SA + 1,500 Laundry) -> 1st 3,000 VA @ 100%, remainder @ 35%',
        'Range (220.55): 1 range <=12 kW = 8 kW (+5%/kW over 12) | Dryer (220.54): >=5,000 VA | 4+ Appliances (220.53): 75%',
        'Optional Art. 220.82: 1st 10,000 VA @ 100% + remainder @ 40% + largest HVAC | Dwelling 83% (310.12): 200 A = #2/0 Cu',
      ],
      decisionRules: [
        'Multiwire Branch Circuits (210.4): opposite phases, handle tie / multi-pole disconnect, and pigtailed neutral (300.13(B)).',
        'Overhead Clearances (225.18/230.24): 10 ft pedestrian (<=150 V/gnd), 12 ft residential driveway, 18 ft public street.',
        'One-/Two-Family Services: Outdoor Emergency Disconnect (230.85) + Type 1/2 SPD (230.67) + max 6 disconnects (230.71).',
      ],
      cautions: [
        'Never add BOTH electric heating and central air conditioning in dwelling load calculations—drop the smaller (220.60).',
        'Do NOT apply the 83% dwelling service conductor reduction (310.12) to commercial services or partial subpanels.',
      ],
    },
    {
      id: 'nec-qr-03',
      unitId: NEC_UNITS[2].id,
      title: 'D3 Quick Reference: OCPD (240), Grounding & Bonding (250) & Pool Equipotential Grid (680)',
      formulas: [
        'Small Conductors 240.4(D): #14 Cu = 15 A max · #12 Cu = 20 A max · #10 Cu = 30 A max',
        'Feeder Taps 240.21(B): 10 ft Tap >= load & >=10% feeder OCPD | 25 ft Tap >= 1/3 feeder OCPD + single OCPD',
        'Ground Rods (250.53): >=8 ft length; <=25 Ω single rod OR add 2nd rod >=6 ft apart | Water Pipe: >=10 ft earth, bond <=5 ft',
        'GEC Table 250.66 (by Service Wire): 2/0 Cu -> #4 Cu; Sole-Rod Cap = #6 Cu (250.66(A)); Sole-Ufer Cap = #4 Cu (250.66(B))',
        'EGC Table 250.122 (by OCPD): 15A=#14 · 20A=#12 · 30–60A=#10 · 100A=#8 · 200A=#6 · 300A=#4 · 400A=#3 Cu',
      ],
      decisionRules: [
        'Next-Size-Up Rule (240.4(B)) stops at 800 A—above 800 A, OCPD must NEVER exceed conductor ampacity.',
        'Subpanels require a 4-wire feeder with neutral bar ISOLATED from the metal enclosure and green bonding screw removed.',
        'Swimming Pools (680.26): bond shell, 3 ft perimeter, ladders, and pump with #8 AWG SOLID Cu; GFCI receptacle 6–20 ft.',
      ],
      cautions: [
        'Earth is NEVER an effective ground-fault current path (250.4(A)(5))—metallic bonding clears circuit breakers!',
        'When upsizing ungrounded conductors for voltage drop, upsize wire-type EGCs proportionally in CM (250.122(B)).',
      ],
    },
    {
      id: 'nec-qr-04',
      unitId: NEC_UNITS[3].id,
      title: 'D4 Quick Reference: Derating (310), Box/Conduit Fill (314/Ch.9), Motors (430) & Special (500–702)',
      formulas: [
        'Bundling 310.15(C): 4–6 = 80% · 7–9 = 70% · 10–20 = 50% (start from 90°C for THHN/NM-B; cap NM-B final at 60°C)',
        'Box Fill 314.16(B): #14 = 2.00 · #12 = 2.25 · #10 = 2.50 · #8 = 3.00 in³ (Wire=1, Clamp=1 total, Device=2, 1–4 EGC=1)',
        'Pull Boxes 314.28 (#4+): Straight = 8 × largest raceway | Angle/U = 6 × largest + sum of other raceways in same row',
        'Conduit Fill Ch.9 Table 1: 1 wire = 53% · 2 wires = 31% · 3+ wires = 40% · <=24 in Nipple = 60% (no bundling derate)',
        'Motors (430): Wire >=125% Table FLC · Overload <=115%/125% Nameplate FLA · ITB <=250% FLC · Dual-Elem Fuse <=175% FLC',
      ],
      decisionRules: [
        'Burial Depths Table 300.5 (soil): RMC/IMC = 6 in · 120V/20A GFCI = 12 in · PVC = 18 in · Direct-Burial UF = 24 in.',
        'Transformers (450.3(B)): 3Φ FLA = (kVA × 1,000) / (1.732 × V); primary-only >=9 A max 125% (next std size UP).',
        'Special Systems: EVSE = 125% cont (625.41); Solar PV = 156% Isc & 120% Busbar Rule (705.12); Art. 700 Emergency <=10 s.',
      ],
      cautions: [
        'NEVER pull NM-B cable inside underground PVC conduit—underground raceways are legally WET locations (300.5(B)).',
        'Motor branch SCGF OCPD rounds UP to next standard size (430.52), whereas motor feeder OCPD rounds DOWN (430.62)!',
      ],
    },
  ];

  const glossary = [
    { term: 'Ohm\'s Law (E = I × R)', definition: 'Fundamental electrical relationship stating that voltage (E, volts) equals current (I, amperes) multiplied by resistance (R, ohms) in a DC or purely resistive AC circuit.', unitId: NEC_UNITS[0].id },
    { term: 'RMS (Root-Mean-Square) Voltage', definition: 'Effective heating value of an AC sinusoidal waveform equal to 0.707 times peak voltage; standard voltmeters and NEC ratings specify RMS values (e.g., 120 V RMS ≈ 169.7 V peak).', unitId: NEC_UNITS[0].id },
    { term: 'Impedance (Z)', definition: 'Total opposition to alternating current flow combining ohmic resistance (R) and net reactance (XL − XC) via the vector equation Z = √(R² + (XL − XC)²).', unitId: NEC_UNITS[0].id },
    { term: 'Power Factor (PF)', definition: 'Ratio of true working power (watts) to apparent power (volt-amperes), equal to cos(θ) or R/Z; lagging power factor arises from inductive loads such as motors and transformers.', unitId: NEC_UNITS[0].id },
    { term: 'High-Leg Delta (240/120 V)', definition: 'Three-phase four-wire delta system with one center-tapped phase producing 120 V to neutral on two legs and 208 V to ground on the B-phase "high leg," marked orange per NEC 110.15.', unitId: NEC_UNITS[0].id },
    { term: 'Authority Having Jurisdiction (AHJ)', definition: 'Organization, office, or individual responsible under NEC Article 90.4 for enforcing Code requirements and approving equipment, materials, and electrical installations.', unitId: NEC_UNITS[0].id },
    { term: 'Working Space (NEC 110.26)', definition: 'Unobstructed access space mandated around energized electrical equipment (min 30 in wide, 6.5 ft high, and 3 to 4 ft deep depending on voltage-to-ground and opposite-wall condition).', unitId: NEC_UNITS[0].id },
    { term: 'Circular Mil (CM)', definition: 'Cross-sectional area of a round wire with a diameter of 0.001 inch (1 mil), used in NEC Chapter 9 Table 8 and voltage drop equations (2KIL/CM and 1.732KIL/CM).', unitId: NEC_UNITS[0].id },
    { term: 'Arc-Flash Boundary', definition: 'Approach distance under NFPA 70E at which incident thermal energy from an electrical arc fault falls to 1.2 cal/cm² (onset of a second-degree skin burn), requiring arc-rated PPE inside.', unitId: NEC_UNITS[0].id },
    { term: 'Class A GFCI', definition: 'Personnel-protection Ground-Fault Circuit-Interrupter that detects differential current imbalance between hot and neutral conductors and trips within milliseconds at 4–6 mA ground leakage.', unitId: NEC_UNITS[0].id },
    { term: 'Continuous Load', definition: 'A load where the maximum current is expected to continue for 3 hours or more (NEC Article 100), requiring 125% sizing of branch-circuit and feeder conductors and standard OCPDs.', unitId: NEC_UNITS[1].id },
    { term: 'Multiwire Branch Circuit (MWBC)', definition: 'A branch circuit with two or more ungrounded conductors having voltage between them sharing one common grounded (neutral) conductor, requiring simultaneous disconnect (210.4) and pigtailed neutrals.', unitId: NEC_UNITS[1].id },
    { term: 'AFCI (Arc-Fault Circuit-Interrupter)', definition: 'Protective device mandated under NEC 210.12 for 120 V 15 A and 20 A dwelling habitable-room circuits that detects hazardous parallel and series arcing signatures to prevent electrical fires.', unitId: NEC_UNITS[1].id },
    { term: 'Noncoincident Loads (NEC 220.60)', definition: 'Loads unlikely to operate simultaneously—such as space heating and central air conditioning—allowing the smaller load to be omitted from feeder and service load calculations.', unitId: NEC_UNITS[1].id },
    { term: 'Feeder (NEC Article 215)', definition: 'All circuit conductors installed between the service equipment, separately derived system source, or other power supply source and the final branch-circuit overcurrent protective device.', unitId: NEC_UNITS[1].id },
    { term: 'Emergency Disconnect (NEC 230.85)', definition: 'Readily accessible outdoor disconnecting means required for one- and two-family dwellings to enable firefighters and first responders to de-energize premises power safely from outside.', unitId: NEC_UNITS[1].id },
    { term: 'Next-Size-Up Rule (NEC 240.4(B))', definition: 'Rule allowing overcurrent protection at the next higher standard ampere rating (240.6(A)) when conductor ampacity is non-standard, restricted strictly to circuits <=800 A not supplying multi-outlet receptacles.', unitId: NEC_UNITS[2].id },
    { term: 'Effective Ground-Fault Current Path', definition: 'Intentionally constructed, permanent, low-impedance electrically conductive metallic path (NEC 250.4(A)(5)) designed to carry ground-fault current back to the source to rapidly trip overcurrent devices.', unitId: NEC_UNITS[2].id },
    { term: 'Main Bonding Jumper (MBJ)', definition: 'Unspliced screw, bus, or conductor at the service disconnecting means bonding the grounded (neutral) service conductor to the equipment grounding conductor bus and service enclosure.', unitId: NEC_UNITS[2].id },
    { term: 'Concrete-Encased Electrode (Ufer)', definition: 'Grounding electrode (NEC 250.52(A)(3)) consisting of at least 20 feet of bare #4 AWG copper conductor or >=1/2-inch steel rebar encased in at least 2 inches of concrete near a foundation footing.', unitId: NEC_UNITS[2].id },
    { term: 'Grounding Electrode Conductor (GEC)', definition: 'Conductor sized from NEC Table 250.66 connecting the grounded service conductor or equipment grounding system to the building\'s Grounding Electrode System.', unitId: NEC_UNITS[2].id },
    { term: 'Equipment Grounding Conductor (EGC)', definition: 'Conductive path sized from NEC Table 250.122 (by OCPD rating) connecting non-current-carrying metallic raceways, boxes, and equipment frames to the source bonding point.', unitId: NEC_UNITS[2].id },
    { term: 'Separately Derived System (SDS)', definition: 'Premises electrical power source (such as a dry-type transformer or generator with switched neutral) having no direct metallic connection to supply conductors of another system other than bonding.', unitId: NEC_UNITS[2].id },
    { term: 'Intersystem Bonding Termination (IBT)', definition: 'Accessible external terminal bar mandated by NEC 250.94 providing at least three termination points for bonding communications, cable, and antenna grounding conductors to the electrical service.', unitId: NEC_UNITS[2].id },
    { term: 'Equipotential Bonding Grid (Art. 680)', definition: 'Solid #8 AWG copper bonding network interconnecting swimming pool conductive shells, 3-foot perimeter decks, ladders, and pump motors to eliminate hazardous touch and step voltage gradients.', unitId: NEC_UNITS[2].id },
    { term: 'Ampacity Derating (NEC 310.15)', definition: 'Multiplying a conductor\'s insulation-temperature ampacity by ambient temperature correction factors (310.15(B)) and raceway bundling adjustment factors (310.15(C)) when >3 current-carrying conductors share a run.', unitId: NEC_UNITS[3].id },
    { term: 'Box Fill Volume Allowance (314.16)', definition: 'Minimum free interior cubic-inch space required per conductor, internal clamp set, device yoke (2×), and equipment grounding conductor set inside outlet and junction boxes.', unitId: NEC_UNITS[3].id },
    { term: 'Conduit Nipple 60% Rule', definition: 'NEC Chapter 9 Note 4 allowance permitting raceway nipples not exceeding 24 inches in length between enclosures to reach 60% cross-sectional fill without 310.15(C) bundling derating.', unitId: NEC_UNITS[3].id },
    { term: 'Full-Load Current (FLC) vs. Nameplate FLA', definition: 'Article 430 distinction requiring NEC Table FLC (430.248/430.250) to size motor wire, disconnects, and short-circuit breakers, while using motor Nameplate FLA exclusively for thermal overload relays.', unitId: NEC_UNITS[3].id },
    { term: '120% Busbar Rule (NEC 705.12)', definition: 'Solar PV interconnection rule allowing the sum of the main breaker plus backfed inverter breaker ratings to reach 120% of panelboard busbar rating when the PV breaker sits at the opposite end from the main.', unitId: NEC_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'nec-pb-01',
      unitId: NEC_UNITS[0].id,
      title: 'Eliminating Resistive Half-Voltage, 3-Phase √3 & Voltage-Drop Length Errors',
      misconception: 'Assuming half voltage gives half wattage on resistive heaters, swapping Wye/Delta √3 formulas, or entering round-trip wire length into 2KIL/CM.',
      remediationSteps: [
        'For resistive re-voltage items, always solve constant element resistance R = V²/P first—halving voltage drops power to 1/4 (25%).',
        'Anchor the √3 symmetry: Wye multiplies Voltage (V_L = 1.732 × V_P, I_L = I_P) while Delta multiplies Current (I_L = 1.732 × I_P, V_L = V_P).',
        'In VD = 2KIL/CM (1Φ) and 1.732KIL/CM (3Φ), keep L strictly as ONE-WAY run distance in feet and verify K = 12.9 (Cu) vs. 21.2 (Al).',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(0, 2), ...byTopic('1.4').slice(0, 2)],
    },
    {
      id: 'nec-pb-02',
      unitId: NEC_UNITS[1].id,
      title: 'Separating Standard (Part III) vs. Optional (220.82) Dwelling Load Calculations',
      misconception: 'Applying Table 220.42 (35%) inside Optional 220.82 calculations, including garage square footage in 3 VA/sq ft, or adding both heating and air conditioning.',
      remediationSteps: [
        'Exclude open porches and unfinished garages from habitable area; compute 3 VA/sq ft + 3,000 VA (2 SA) + 1,500 VA (Laundry) before applying Table 220.42 (3k@100%, next@35%).',
        'In Optional Method (220.82), sum all general/appliance/range/dryer nameplate VA first, take 10,000 VA at 100% + 40% of the remainder, then add the single largest HVAC demand.',
        'Always drop the smaller noncoincident load between space heating and central A/C under NEC 220.60.',
      ],
      practiceItemIds: [...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 4)],
    },
    {
      id: 'nec-pb-03',
      unitId: NEC_UNITS[2].id,
      title: 'Preventing Table 250.66 (GEC) vs. Table 250.122 (EGC) & Subpanel Bonding Traps',
      misconception: 'Sizing a GEC from breaker amperage, sizing an EGC from service wire size, omitting 250.122(B) voltage-drop EGC upsizing, or bonding neutral to ground in subpanels.',
      remediationSteps: [
        'Remember: GEC = Table 250.66 = sized by LARGEST UNGROUNDED SERVICE WIRE (sole-rod cap #6 Cu, sole-Ufer cap #4 Cu); EGC = Table 250.122 = sized by OCPD RATING.',
        'Whenever phase conductors are upsized for voltage drop, calculate the circular-mil increase ratio and upsize the wire EGC proportionally under 250.122(B).',
        'In every subpanel downstream of the service disconnect, keep the neutral bus floating (remove green bonding screw!) and run a dedicated 4-wire feeder.',
      ],
      practiceItemIds: [...byTopic('3.2').slice(0, 2), ...byTopic('3.3').slice(0, 2), ...byTopic('3.4').slice(0, 2)],
    },
    {
      id: 'nec-pb-04',
      unitId: NEC_UNITS[2].id,
      title: 'Mastering 240.4(B) Next-Size-Up Ceilings, Small Conductors & Tap Rules',
      misconception: 'Rounding up conductors rated over 800 A, putting #12 THHN general lighting on a 25 A breaker, or swapping 10-foot (10%) and 25-foot (1/3) feeder tap rules.',
      remediationSteps: [
        'Check 240.4(D) first: #14 Cu = 15 A, #12 Cu = 20 A, #10 Cu = 30 A maximum OCPD for general branch circuits regardless of 75°C/90°C wire ampacity.',
        'Apply 240.4(B) Next-Size-Up ONLY when circuit rating <=800 A and NOT feeding multi-outlet portable receptacle circuits; over 800 A always round DOWN.',
        'Anchor Feeder Taps (240.21(B)): 10 ft tap >= load & >=10% feeder OCPD; 25 ft tap >=1/3 feeder OCPD terminating in a single OCPD.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 4), ...byTopic('3.5').slice(0, 2)],
    },
    {
      id: 'nec-pb-05',
      unitId: NEC_UNITS[3].id,
      title: 'Zero-Error 90°C Derating, Box Fill Units & Pull Box 8× / 6× Math',
      misconception: 'Derating THHN from its 75°C column, counting pigtails or multiple clamps in 314.16 box fill, or confusing 8× straight pulls with 6× angle pulls.',
      remediationSteps: [
        'Begin ambient (310.15(B)) and bundling (310.15(C)) derating from the 90°C column for THHN/XHHW-2/NM-B, then check the final result against 60°C/75°C terminal limits (110.14(C)).',
        'Count 314.16 box-fill units cleanly: Wires = 1 each, Internal Pigtails = 0, All Clamps Combined = 1, Each Device Yoke = 2, and 1–4 EGCs Combined = 1 (+0.25 per extra EGC).',
        'For pull boxes (#4 AWG+ under 314.28): Straight Pull = 8 × largest raceway; Angle or U-Pull = (6 × largest raceway) + sum of all other raceways in the same row.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.2').slice(0, 2), ...byTopic('4.3').slice(0, 2)],
    },
    {
      id: 'nec-pb-06',
      unitId: NEC_UNITS[3].id,
      title: 'Separating Motor Table FLC vs. Nameplate FLA & Hazardous/EV/PV Sizing',
      misconception: 'Sizing motor conductors from nameplate FLA, rounding UP motor feeder breakers, or putting a 48 A EV charger on a 50 A circuit.',
      remediationSteps: [
        'Use NEC Table 430.248/430.250 FLC for motor wire (125%), disconnects, and SCGF breakers (ITB 250%, Dual-Elem 175%—round UP), and Nameplate FLA ONLY for overloads (115%/125%).',
        'For multi-motor feeders (430.62), add the largest branch SCGF OCPD + remaining motor FLCs and round DOWN to the nearest standard breaker.',
        'Treat EV chargers (625.41) at 125% continuous (48 A -> 60 A), PV circuits at 156% Isc (690.8), and keep Art. 700 Emergency (<=10 s) in dedicated wiring.',
      ],
      practiceItemIds: [...byTopic('4.4').slice(0, 4), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'nec-ws-01-voltage-drop-clearance-safety',
      title: 'Workshop 1: Three-Phase Feeder Voltage Drop, 110.26 Clearance Audit & NFPA 70E LOTO Brief',
      chapterId: 'nec-ch-01',
      unitId: NEC_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are inspecting a commercial shop installing a 480Y/277 V three-phase panelboard facing an unpainted concrete block wall with 36 inches of clear floor depth. A balanced 60 A three-phase copper feeder will run 200 feet one-way from the main switchboard using #4 AWG copper THHN (41,740 CM, K = 12.9). Meanwhile, an apprentice prepares to tighten lugs inside the energized switchboard using a non-contact voltage pen as his only zero-energy check while wearing polyester athletic wear. Draft a Journeyman technical compliance and safety remediation memo.',
      stimulus: '480Y/277 V Panel vs. Concrete Block Wall (36 in depth) | 3Φ 480 V, 60 A, 200 ft one-way, #4 Cu (41,740 CM) | Apprentice using non-contact pen + polyester clothing.',
      taskParts: [
        'Calculate exact three-phase voltage drop (volts and %) for the 200-foot #4 AWG copper feeder and verify compliance with the NEC 3% feeder Informational Note.',
        'Identify the NEC Table 110.26(A)(1) working-space depth violation for the 480Y/277 V panelboard facing concrete block and specify required depth, width, and headroom.',
        'Correct the apprentice\'s NFPA 70E / OSHA 1910 Subpart S safety failures covering LOTO, Live-Dead-Live contact testing, Arc-Flash Boundary (1.2 cal/cm²), and melting fabric bans.',
      ],
      planningFrame: [
        { step: '1. 3Φ Voltage Drop', guidance: 'VD = (1.732 × 12.9 × 60 × 200) / 41,740 = 268,113.6 / 41,740 = 6.42 V; %VD = (6.42 / 480) × 100 = 1.34% (well under 3% feeder recommendation!).' },
        { step: '2. 110.26 Audit', guidance: '480Y/277 V = 277 V to ground (151–600 V row); concrete block = grounded Condition 2 -> requires 3.5 ft (42 in) clear depth, NOT 36 in! Also verify >=30 in width and >=6.5 ft headroom.' },
        { step: '3. NFPA 70E Safety', guidance: 'De-energize and apply personal LOTO first; perform Live-Dead-Live verification with a CAT III/IV contact voltmeter (never a non-contact pen alone!); prohibit melting polyester and require arc-rated PPE inside the 1.2 cal/cm² Arc-Flash Boundary.' },
      ],
      sampleOutline: [
        'Voltage Drop Verification: Using VD = (1.732 × 12.9 × 60 × 200) / 41,740 = 6.42 V, percentage drop equals 6.42 / 480 = 1.34%, which cleanly satisfies the NEC 215.2 Informational Note 3% feeder limit without needing upsizing.',
        'Working Clearance Correction: Because a 480Y/277 V panel has 277 V nominal to ground (151–600 V row) and unpainted masonry block constitutes grounded Condition 2, NEC Table 110.26(A)(1) mandates 3.5 feet (42 inches) minimum clear depth—the 36-inch layout fails by 6 inches and must be relocated alongside >=30 in width and >=6.5 ft headroom.',
        'NFPA 70E / LOTO Protocol: Halt energized work immediately, establish an Electrically Safe Work Condition via individual LOTO locks/tags, verify zero voltage across all phase-to-phase and phase-to-ground pairs using a rated contact voltmeter in a Live-Dead-Live test, and remove melting synthetic polyester clothing in favor of arc-rated PPE.',
      ],
      commonPitfalls: [
        'Using 2KIL/CM (single-phase) instead of 1.732KIL/CM (three-phase) or plugging 400 ft round-trip into L.',
        'Treating unpainted concrete masonry block as insulated Condition 1 (3 ft) instead of grounded Condition 2 (3.5 ft).',
      ],
      successCriteria: [
        'Exact three-phase voltage drop (6.42 V / 1.34%) and 3% compliance verdict are computed accurately.',
        'Condition 2 (277 V to ground) 3.5-foot working space depth violation is identified with 30 in width and 6.5 ft headroom.',
        'Personal LOTO, Live-Dead-Live contact testing, 1.2 cal/cm² boundary, and ban on melting synthetics are fully addressed.',
      ],
    },
    {
      id: 'nec-ws-02-dwelling-load-service-design',
      title: 'Workshop 2: Complete Dwelling Unit Standard Load Calculation & 200 A Service Compliance Check',
      chapterId: 'nec-ch-02',
      unitId: NEC_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A new 2,400 sq ft single-family dwelling (120/240 V single-phase) includes two 20 A small-appliance circuits, one 20 A laundry circuit, a 14 kW electric range, a 4,500 VA electric clothes dryer, four fastened-in-place appliances (1,200 VA dishwasher, 1,000 VA disposal, 4,500 VA water heater, 1,500 VA microwave), a 5,000 VA central air conditioner, and a 12,000 VA electric furnace. The electrical contractor plans to install #2/0 AWG Cu service conductors on a 200 A main panel inside the basement without an outdoor disconnect or surge protective device. Perform the Article 220 Standard Load Calculation and audit Article 230 compliance.',
      stimulus: '2,400 sq ft home | 2 SA + 1 Laundry | 14 kW range | 4,500 VA dryer | 4 appliances (8,200 VA total) | 5,000 VA A/C vs. 12,000 VA heat | 200 A #2/0 Cu service, no outdoor disconnect or SPD.',
      taskParts: [
        'Compute each Article 220 Standard Method line item (General Lighting/SA/Laundry per 220.42, 4 appliances per 220.53, Dryer per 220.54, 14 kW Range per 220.55 Note 1, and Noncoincident HVAC per 220.60) and find total calculated amperes at 240 V.',
        'Verify whether #2/0 AWG copper service-entrance conductors comply with NEC 310.12 for a 200 A single-family dwelling service.',
        'Identify the two missing modern NEC Article 230 residential service safety devices (230.85 and 230.67).',
      ],
      planningFrame: [
        { step: '1. Art. 220 Math', guidance: 'General: (2,400×3) + 3,000 + 1,500 = 11,700 VA -> 3,000 + (8,700×0.35) = 6,045 VA. 4 Appl: 8,200×0.75 = 6,150 VA. Dryer: 5,000 VA min! Range (14 kW): 8,000×1.10 = 8,800 VA. HVAC: larger of 12,000 vs 5,000 = 12,000 VA. Total = 37,995 VA -> 37,995 / 240 = 158.3 A!' },
        { step: '2. 83% Service Wire', guidance: '158.3 A fits cleanly on a 200 A service! Under NEC 310.12, 200 A × 0.83 = 166 A -> #2/0 AWG Cu (175 A at 75°C) is 100% COMPLIANT for an entire dwelling service.' },
        { step: '3. Art. 230 Mandate', guidance: 'Missing (1) Outdoor readily accessible Emergency Disconnect labeled per NEC 230.85, and (2) Type 1 or Type 2 Surge Protective Device (SPD) at/adjacent to service per NEC 230.67!' },
      ],
      sampleOutline: [
        'Standard Load Calculation (Art. 220): General lighting/SA/laundry = 7,200 + 3,000 + 1,500 = 11,700 VA -> Table 220.42 demand = 3,000 + (8,700 × 0.35) = 6,045 VA; 4 fastened appliances = 8,200 × 0.75 = 6,150 VA (220.53); Dryer = 5,000 VA minimum (220.54, overriding 4,500 VA nameplate); 14 kW Range = 8,000 × 1.10 = 8,800 VA (220.55 Note 1); Noncoincident HVAC = 12,000 VA furnace (dropping 5,000 VA A/C per 220.60). Grand Total = 37,995 VA -> 37,995 / 240 V = 158.3 A (200 A service compliant).',
        'Conductor Sizing (310.12): Because this single-phase 120/240 V service supplies the entire load of a one-family dwelling, NEC 310.12 allows 83% conductor sizing (200 × 0.83 = 166 A), making #2/0 AWG copper (175 A at 75°C) fully compliant.',
        'Article 230 Code Corrections: Before final inspection, add a readily accessible outdoor Emergency Disconnect labeled per 230.85 AND install a Type 1 or Type 2 Surge Protective Device (SPD) per 230.67.',
      ],
      commonPitfalls: [
        'Using the 4,500 VA dryer nameplate instead of the mandatory 5,000 VA minimum under NEC 220.54.',
        'Adding both the 12,000 VA furnace and 5,000 VA air conditioner together instead of dropping the smaller noncoincident load.',
      ],
      successCriteria: [
        'All five Article 220 Standard Method line items sum accurately to 37,995 VA (158.3 A).',
        'NEC 310.12 83% dwelling service approval of #2/0 AWG copper is justified quantitatively.',
        'Both NEC 230.85 outdoor emergency disconnect and NEC 230.67 Type 1/2 SPD omissions are cited.',
      ],
    },
    {
      id: 'nec-ws-03-subpanel-grounding-pool-audit',
      title: 'Workshop 3: Detached Garage Subpanel Isolation, Grounding Electrode & Pool Bonding Audit',
      chapterId: 'nec-ch-03',
      unitId: NEC_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a residential rough-in inspection of a detached garage and backyard in-ground swimming pool, you find four errors: (1) A 100 A detached-garage subpanel is fed with a 3-wire feeder (no EGC) with its green bonding screw tightened, and its single 8-foot ground rod tests at 38 ohms; (2) A 20 A landscape branch circuit was upsized from #12 Cu to #10 Cu for voltage drop while leaving the EGC at #12 Cu; (3) The swimming pool equipotential bonding loop uses stranded #10 AWG THHN wire; and (4) The pool\'s GFCI convenience receptacle sits 4 feet from the inside pool wall. Draft a code-correction notice.',
      stimulus: 'Detached 100 A subpanel: 3-wire feeder + bonded neutral + 1 rod at 38 Ω | 20 A circuit upsized #12->#10 w/ #12 EGC | Pool loop: #10 stranded THHN | Pool GFCI outlet at 4 ft.',
      taskParts: [
        'Correct the 100 A detached-garage subpanel feeder (4-wire + Table 250.122 EGC size), neutral isolation, and 38-ohm ground-rod deficiency (250.32 & 250.53).',
        'Apply NEC 250.122(B) proportional EGC upsizing to the voltage-drop-upsized 20 A circuit.',
        'Fix both Article 680 swimming pool violations (680.26 conductor gauge/stranding and 680.22 receptacle clearance zone).',
      ],
      planningFrame: [
        { step: '1. Subpanel & Rods', guidance: 'Pull a 4-wire feeder including a #8 AWG Cu EGC (Table 250.122 for 100 A), REMOVE the green bonding screw so neutral floats isolated from ground, and drive a SECOND 8-ft ground rod >=6 ft away (since 38 Ω > 25 Ω per 250.53(A)(2))!' },
        { step: '2. 250.122(B) EGC', guidance: 'Upsizing hots from #12 (6,530 CM) to #10 (10,380 CM) increases wire area by 1.59× -> proportional EGC area = 6,530 × 1.59 = 10,380 CM -> MUST upsize EGC to #10 AWG Cu!' },
        { step: '3. Art. 680 Pool', guidance: 'Replace stranded #10 THHN with SOLID #8 AWG copper for the equipotential bonding grid (680.26(B)), and relocate the GFCI convenience receptacle to between 6 ft and 20 ft from the inside pool wall (680.22(A))!' },
      ],
      sampleOutline: [
        'Detached Garage Subpanel & Grounding Electrodes: Replace the 3-wire feeder with a 4-wire feeder carrying a minimum #8 AWG copper EGC (Table 250.122 for 100 A), remove the subpanel neutral-to-ground bonding screw so neutral stays isolated from the metal enclosure (250.32(B)), and supplement the 38-ohm ground rod (exceeds 25 Ω max) with a second 8-foot ground rod spaced at least 6 feet apart (250.53(A)(2)/(3)).',
        'Proportional EGC Upsizing: Under NEC 250.122(B), because the 20 A branch circuit phase conductors were upsized from #12 AWG to #10 AWG for voltage drop, the wire-type EGC must be upsized proportionally to #10 AWG copper.',
        'Swimming Pool Corrections (Art. 680): Reinstall the equipotential bonding loop using SOLID #8 AWG copper (680.26(B)) interconnecting pool shell, 3-foot perimeter, ladders, and pump motor (no return to panel required), and relocate the GFCI convenience receptacle out of the prohibited <6 ft zone into the required 6 ft to 20 ft band (680.22(A)).',
      ],
      commonPitfalls: [
        'Leaving the green bonding screw installed inside a detached-building subpanel when pulling a 4-wire feeder.',
        'Assuming a single 38-ohm ground rod passes because it is 8 feet long, or placing the pool receptacle 25 feet away.',
      ],
      successCriteria: [
        '4-wire #8 Cu EGC, floating subpanel neutral, and second 8-foot rod >=6 ft away are specified.',
        'NEC 250.122(B) proportional EGC upsizing to #10 AWG Cu is calculated accurately.',
        'Solid #8 AWG Cu pool bonding and 6–20 ft GFCI convenience receptacle placement are exact.',
      ],
    },
    {
      id: 'nec-ws-04-fill-motor-ev-design',
      title: 'Workshop 4: Box/Pull-Box Fill, 10 HP 3-Phase Motor Circuit & 48 A EV Charger Sizing',
      chapterId: 'nec-ch-04',
      unitId: NEC_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are reviewing three shop submittals: (1) A single-gang outlet box with two 12/2 NM-B cables, internal cable clamps, one duplex receptacle, and two bare #12 EGCs (plus two 6-inch internal #12 pigtails), alongside an angle pull box (#2 AWG conductors) with one 3-inch conduit and two 2-inch conduits entering one row; (2) A 10 HP, 230 V, 3-phase squirrel-cage induction motor (Table 430.250 FLC = 28 A; Nameplate FLA = 26 A, Service Factor 1.15); and (3) A hardwired 48 A Level 2 EV charger that the installer proposed putting on a 50 A breaker. Produce exact NEC sizing calculations for all three items.',
      stimulus: 'Box: 2× 12/2 NM-B + clamps + 1 duplex + 2 EGCs + 2 pigtails | Angle Pull Box: 3" + 2" + 2" | Motor: 10 HP 230 V 3Φ (FLC 28 A, NP 26 A, SF 1.15) | EVSE: 48 A continuous.',
      taskParts: [
        'Calculate minimum cubic-inch box volume under NEC 314.16 and minimum angle pull-box depth under NEC 314.28(A)(2).',
        'Size the 10 HP 3-phase motor branch-circuit conductor ampacity (430.22), maximum thermal overload setting (430.32), and maximum inverse-time circuit breaker rating (Table 430.52).',
        'Correct the 48 A EV charger circuit breaker and conductor ampacity rating under NEC Article 625.41.',
      ],
      planningFrame: [
        { step: '1. Box & Pull Box', guidance: '314.16 Box Fill: 4 wires + 1 clamp set + 2 device yoke + 1 EGC set + 0 pigtails = 8 units × 2.25 in³ = 18.0 in³ minimum! 314.28 Angle Pull: (6 × 3 in) + 2 in + 2 in = 22 inches minimum!' },
        { step: '2. Art. 430 Motor', guidance: 'Wire (430.22): 28 A Table FLC × 1.25 = 35 A (#8 Cu THHN). Overload (430.32): 26 A Nameplate FLA × 1.25 (SF 1.15) = 32.5 A max. Inverse-Time Breaker (430.52): 28 A Table FLC × 2.50 = 70 A standard breaker!' },
        { step: '3. Art. 625 EVSE', guidance: 'EV chargers are 100% continuous loads (625.41): 48 A × 1.25 = 60 A minimum OCPD and 60 A conductors (50 A breaker fails inspection!).' },
      ],
      sampleOutline: [
        'Box & Pull-Box Sizing: Under NEC 314.16, count 4 insulated #12 conductors + 1 allowance for all internal clamps + 2 allowances for one duplex receptacle + 1 allowance for two EGCs + 0 allowances for internal pigtails = 8 units × 2.25 in³ = 18.0 in³ minimum box volume. Under NEC 314.28(A)(2), the angle pull box requires (6 × 3 in) + 2 in + 2 in = 22 inches minimum from entry wall to opposite wall.',
        'Article 430 Motor Sizing: Size branch-circuit conductors from Table 430.250 FLC (28 A × 1.25 = 35 A -> #8 AWG Cu at 75°C); size thermal overload strictly from Nameplate FLA for SF >=1.15 (26 A × 1.25 = 32.5 A max); and size the maximum inverse-time circuit breaker from Table 430.52 (28 A × 2.50 = 70 A standard rating).',
        'Article 625 EV Charger Fix: Reject the 50 A breaker because NEC 625.41 classifies EVSE as a continuous load; multiply 48 A × 1.25 = 60 A minimum circuit breaker and 60 A conductors (#6 AWG Cu THHN at 75°C or #4 AWG Cu NM-B at 60°C).',
      ],
      commonPitfalls: [
        'Counting internal pigtails as 2 extra box-fill units (22.5 in³ instead of 18.0 in³) or multiplying by 8× on an angle pull box.',
        'Sizing motor wire or breaker from the 26 A nameplate FLA instead of the 28 A Table 430.250 FLC.',
      ],
      successCriteria: [
        'Box fill (18.0 in³, pigtails = 0) and angle pull-box dimension (22 inches) are exact.',
        'Motor wire (35 A), overload (32.5 A from nameplate), and ITB breaker (70 A from FLC) are calculated accurately.',
        '60 A continuous EVSE breaker/wire requirement under NEC 625.41 is stated cleanly.',
      ],
    },
  ];

  const flashcards = [
    { id: 'nec-fc-01', unitId: NEC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How does halving the applied voltage affect power output on a purely resistive heating element?', back: 'Because resistive power follows P = V² / R and element resistance stays constant, cutting voltage in half also cuts current in half, reducing heat output to exactly one-fourth (25%) of rated wattage.' },
    { id: 'nec-fc-02', unitId: NEC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare line-to-phase voltage and current ratios in balanced three-phase Wye vs. Delta systems.', back: 'In a Wye (Y) system, V_line = 1.732 × V_phase while I_line = I_phase (e.g., 120/208 V, 277/480 V). In a Delta (Δ) system, V_line = V_phase while I_line = 1.732 × I_phase.' },
    { id: 'nec-fc-03', unitId: NEC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State NEC Table 110.26(A)(1) working space depths at 151–600 V to ground plus minimum width and headroom.', back: 'Working space requires >=30 in width (or equipment width), >=6.5 ft headroom, 90° door swing, and depths at 151–600 V to ground of 3 ft (Condition 1), 3.5 ft (Condition 2 concrete/masonry), and 4 ft (Condition 3).' },
    { id: 'nec-fc-04', unitId: NEC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Write both single-phase and three-phase voltage drop equations and NEC recommended maximum percentages.', back: 'Single-phase VD = (2 × K × I × L) / CM and three-phase VD = (1.732 × K × I × L) / CM using one-way length L (Cu K=12.9, Al K=21.2); NEC recommends <=3% branch or feeder and <=5% combined.' },
    { id: 'nec-fc-05', unitId: NEC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define the NFPA 70E Arc-Flash Boundary incident energy threshold and the Class A GFCI personnel trip range.', back: 'The NFPA 70E Arc-Flash Boundary is the distance where incident energy equals 1.2 cal/cm² (onset of a second-degree burn), while a Class A GFCI trips at 4–6 mA of line-to-ground leakage current.' },
    { id: 'nec-fc-06', unitId: NEC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the NEC 210.52 dwelling receptacle spacing rules for habitable walls and kitchen countertops.', back: 'Habitable room walls follow the 6/12 ft rule (no floor-line point >6 ft from an outlet; walls >=2 ft need one); kitchen countertops follow the 2/4 ft rule (no point >24 in; spaces >=12 in need one).' },
    { id: 'nec-fc-07', unitId: NEC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What three NEC safety rules govern every Multiwire Branch Circuit (MWBC) under Articles 210.4 and 300.13(B)?', back: 'An MWBC must connect hot conductors to opposite phases, provide simultaneous manual disconnection at the panel (handle tie or multi-pole breaker), and pigtail the shared neutral so device removal never opens it.' },
    { id: 'nec-fc-08', unitId: NEC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare the Article 220 Standard lighting demand (Table 220.42) with the Optional Method general demand (220.82).', back: 'Standard Table 220.42 takes the first 3,000 VA at 100% and 3,001–120,000 VA at 35% (lighting + SA + laundry); Optional 220.82 sums all general/appliance/range/dryer loads taking 10,000 VA at 100% plus 40% of the remainder.' },
    { id: 'nec-fc-09', unitId: NEC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the three vertical overhead conductor clearance heights mandated by NEC 225.18 and 230.24.', back: 'Overhead conductors (<=150 V to ground for lowest tier) require >=10 ft above finished grade/pedestrian sidewalks, >=12 ft over residential driveways without truck traffic, and >=18 ft over public streets and truck lanes.' },
    { id: 'nec-fc-10', unitId: NEC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What dwelling service conductor size satisfies 200 A under NEC 310.12, and what two modern Art. 230 safety devices are required?', back: 'Under the 83% dwelling rule (310.12), a 200 A whole-dwelling service needs #2/0 AWG Cu or #4/0 AWG Al; modern dwellings also require an outdoor Emergency Disconnect (230.85) and a Type 1/2 SPD (230.67).' },
    { id: 'nec-fc-11', unitId: NEC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the NEC 240.4(D) small-conductor OCPD limits and the 800 A boundary of the Next-Size-Up Rule (240.4(B)).', back: 'Under 240.4(D), general OCPD ceilings are #14 Cu = 15 A, #12 Cu = 20 A, and #10 Cu = 30 A. Under 240.4(B), rounding up to the next standard OCPD stops at 800 A—circuits over 800 A must round down.' },
    { id: 'nec-fc-12', unitId: NEC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Why does NEC 250.4(A)(5) state that earth shall never be considered an effective ground-fault current path?', back: 'Soil and ground rods typically present 10 to 25+ ohms of impedance, limiting 120 V fault current to roughly 5–12 A—far too low to trip a breaker; low-impedance metallic bonding (EGC + MBJ) clears faults instantly.' },
    { id: 'nec-fc-13', unitId: NEC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the NEC 250.53 ground-rod rules and the Table 250.66 copper GEC caps for sole connections to rods and Ufers.', back: 'Ground rods must be >=8 ft long and either test <=25 ohms or be paired with a second rod >=6 ft away; a GEC connected solely to rods caps at #6 AWG Cu (250.66(A)), and solely to a Ufer caps at #4 AWG Cu (250.66(B)).' },
    { id: 'nec-fc-14', unitId: NEC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do Table 250.66 and Table 250.122 differ, and what does NEC 250.122(B) mandate when phase wires are upsized?', back: 'Table 250.66 sizes Grounding Electrode Conductors by largest service wire, whereas Table 250.122 sizes Equipment Grounding Conductors by OCPD rating; under 250.122(B), upsizing phase wires for voltage drop requires proportional EGC upsizing.' },
    { id: 'nec-fc-15', unitId: NEC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the swimming pool equipotential bonding wire spec (680.26) and convenience GFCI receptacle spacing (680.22).', back: 'NEC 680.26 mandates a SOLID #8 AWG copper equipotential bonding loop uniting pool steel, 3-foot perimeter, ladders, and pump motor (no return to panel needed); 680.22 requires a GFCI receptacle between 6 ft and 20 ft from the pool wall.' },
    { id: 'nec-fc-16', unitId: NEC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the Table 310.15(C) bundling derating percentages and the Table 300.5 soil burial depth ladder.', back: 'Bundling factors for >24 in runs are 4–6 wires = 80%, 7–9 = 70%, 10–20 = 50% (starting from 90°C for THHN). Soil burial depths (300.5) are RMC/IMC = 6 in, 120V/20A GFCI = 12 in, PVC = 18 in, and UF cable = 24 in.' },
    { id: 'nec-fc-17', unitId: NEC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Table 314.16(B) box-fill volumes for #14/#12/#10 AWG and the 314.28 pull-box rules for conductors #4 AWG and larger.', back: 'Box fill allowances are #14 = 2.00 in³, #12 = 2.25 in³, #10 = 2.50 in³ (wires=1, clamps=1 total, device=2, 1–4 EGCs=1, pigtails=0). Pull boxes (#4+) require 8× largest conduit for Straight Pulls and 6× largest + sum of others for Angle/U-Pulls.' },
    { id: 'nec-fc-18', unitId: NEC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give the Chapter 9 Table 1 conduit fill percentages, the conduit-nipple rule, and maximum bends between pull points.', back: 'Conduit fill caps are 53% (1 wire), 31% (2 wires—lowest to prevent jamming), and 40% (3+ wires); nipples <=24 in allow 60% fill without 310.15(C) derating; maximum bends between pull points is 360 degrees.' },
    { id: 'nec-fc-19', unitId: NEC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Article 430 sizing rules for motor conductors, thermal overloads, branch SCGF breakers, and feeder breakers.', back: 'Size motor wire at >=125% Table FLC (430.22), overloads at <=115%/125% Nameplate FLA (430.32), branch SCGF breakers at <=250% Table FLC (ITB, round UP), and multi-motor feeder OCPD at largest branch SCGF + remaining FLCs (round DOWN).' },
    { id: 'nec-fc-20', unitId: NEC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Hazardous Classes I/II/III, EVSE continuous sizing (625), PV 120% Busbar Rule (705.12), and Art. 700 transfer time.', back: 'Class I = flammable gases, Class II = combustible dusts, Class III = ignitable fibers (Div 1 normal / Div 2 abnormal); EVSE = 125% continuous; PV + main breaker <=120% busbar at opposite end; Art. 700 Emergency transfers within 10 seconds.' },
  ];

  const memoryAids = [
    {
      id: 'nec-aid-01',
      unitId: NEC_UNITS[0].id,
      title: 'D1 Memory Anchor: "Wye-V / Delta-I · 2KIL vs 1.732KIL · 3 / 3.5 / 4 Depth · 1.2 & 4–6 mA"',
      content: 'Wye multiplies Voltage (1.732 × V_P); Delta multiplies Current (1.732 × I_P). Voltage Drop: 1Φ = 2KIL/CM, 3Φ = 1.732KIL/CM (max 3% branch / 5% total). 110.26 at 151–600 V/gnd = 3 ft / 3.5 ft (concrete!) / 4 ft. NFPA 70E: Arc-Flash = 1.2 cal/cm², Class A GFCI = 4–6 mA.',
    },
    {
      id: 'nec-aid-02',
      unitId: NEC_UNITS[1].id,
      title: 'D2 Memory Anchor: "6/12 Walls · 2/4 Counters · 125% Cont · 3k/35% vs 10k/40% · 10-12-18 Clear"',
      content: 'Walls 6/12 ft, Kitchen Counters 2/4 ft; 20 A circuits = 2 SA, 1 Laundry, 1 Bath, 1 Garage. Continuous >=3 h = 125%. Standard Lighting = 3k@100%/35%; Optional 220.82 = 10k@100%/40%. Drop smaller of Heat/AC! Overhead = 10/12/18 ft. Dwelling 200 A (83%) = #2/0 Cu + Outdoor 230.85 + 230.67 SPD.',
    },
    {
      id: 'nec-aid-03',
      unitId: NEC_UNITS[2].id,
      title: 'D3 Memory Anchor: "14/12/10 -> 15/20/30 · 250.66 Wire / 250.122 Breaker · 8 ft/25 Ω/6 ft · #8 Solid Pool"',
      content: 'Small wire caps = 15/20/30 A; Next-Size-Up stops at 800 A; Taps = 10 ft (10%) / 25 ft (1/3). GEC = Table 250.66 (service wire; sole-rod #6 Cu, sole-Ufer #4 Cu). EGC = Table 250.122 (breaker; upsize w/ VD!). Subpanels = 4-wire floating neutral! Pool = #8 Solid Cu + 6–20 ft GFCI.',
    },
    {
      id: 'nec-aid-04',
      unitId: NEC_UNITS[3].id,
      title: 'D4 Memory Anchor: "6-12-18-24 Bury · 8× Straight / 6× Angle · 53/31/40/60 Fill · Nameplate Only Overloads"',
      content: 'Burial = 6" RMC, 12" GFCI, 18" PVC, 24" UF. Box Fill = #14 2.0, #12 2.25, #10 2.5 in³ (pigtails=0!). Pull Boxes = 8× Straight, 6×+sum Angle. Conduit = 53/31/40% (60% <=24" nipple). Motors = Table FLC for wire (125%) & ITB (250%), Nameplate ONLY for Overloads! EV=125%, Art. 700 <=10s.',
    },
  ];

  const topicDiagnosticRoutes = NEC_TOPICS.map((t) => {
    const unit = NEC_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `nec-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = NEC_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `nec-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Master ${secSlice.map((s) => s.heading).join(' & ')} and achieve >= 75% accuracy on 15 targeted NEC items.`,
    };
  });

  const spacedReviewPlans = NEC_UNITS.map((u, idx) => ({
    id: `nec-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = NEC_UNITS.map((u, idx) => ({
    id: `nec-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `nec-diag-0${idx + 1}-${['theory-clearances-safety', 'circuits-loads-services', 'ocpd-grounding-bonding', 'wiring-fill-motors'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'nec-ladder-foundation',
      title: 'Ladder 1: Ohm\'s Law, 110.26 Clearances, Dwelling Spacing, Small Conductors & Burial Depths (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'nec-ladder-applied',
      title: 'Ladder 2: Voltage Drop, Art. 220 Load Math, GEC/EGC Tables, Box Fill & Conduit Fill (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'nec-ladder-mastery',
      title: 'Ladder 3: Multi-Motor Feeders, Transformer OCPD, Subpanel Isolation, Tap Rules & Special Occupancies (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of NEC_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 22, fIdx * 22 + 22));
    }
    return {
      id: `nec-form-${fIdx + 1}`,
      title: `Journeyman Electrician (NEC) Timed Practice Form ${fIdx + 1} (88 Items · 240 Min)`,
      timeLimitMinutes: 240,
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

module.exports = { buildNecStudyLayers };
