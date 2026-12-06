'use strict';

// Study Layers for ASE A1–A8 Automotive Service Technician (`ase-automotive-master-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored ASE diagnostic workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { ASE_UNITS, ASE_TOPICS } = require('./ase_automotive_master_blueprint.cjs');

function buildAseStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'ase-qr-01',
      unitId: ASE_UNITS[0].id,
      title: 'D1 Quick Reference: Engine Sealing, Fuel Trims, Ignition & OBD-II (A1/A8)',
      formulas: [
        'Total Fuel Trim = STFT + LTFT (+/-10% healthy; > +25% lean P0171/P0174; < -25% rich P0172/P0175)',
        'Compression Ratio = (Swept Volume + Clearance Volume) ÷ Clearance Volume | Lowest cyl >= 75–80% of highest',
        'Displacement = (pi ÷ 4) × Bore^2 × Stroke × Cylinders | 4-Stroke Cycle = 720° crank (2:1 crank-to-cam)',
        'Radiator Cap Boiling Rule = +3°F per 1 psi cap pressure (15 psi cap adds +45°F) | 50/50 Mix freezes near -34°F',
        'Idle Intake Vacuum = 17–21 in. Hg at sea level (drops ~1 in. Hg per 1,000 ft altitude)',
      ],
      decisionRules: [
        'High positive fuel trim at idle dropping toward 0% at 2,500 RPM = intake vacuum leak; staying high/rising = weak fuel delivery or MAF.',
        'Wet compression sharp jump = worn piston rings; no rise = burned valve/head gasket; adjacent low cylinders = blown head gasket.',
        'Healthy catalytic converter keeps downstream O2 steady (~0.6–0.7V); mirroring upstream oscillation sets P0420.',
      ],
      cautions: [
        'Never open a Gasoline Direct Injection (GDI, 500–3,000+ psi) rail before relieving high-side fuel pressure via OEM procedure.',
        'Never pressurize an EVAP system above 1 psi during smoke testing or tank pressure sensors and seals will rupture.',
      ],
    },
    {
      id: 'ase-qr-02',
      unitId: ASE_UNITS[1].id,
      title: 'D2 Quick Reference: Ohm’s Law, Voltage Drop, CAN Bus & HV Safety (A6)',
      formulas: [
        'Ohm’s Law & Power: V = I × R · P = V × I | Series R = R1 + R2 | Parallel 1/R_eq = 1/R1 + 1/R2',
        'High-Speed CAN Backbone (Power OFF, DLC Pins 6 & 14): 120 || 120 = 60 ohms (120 = one open terminator; ~0 = short)',
        'Loaded Voltage Drop Limits: Starter B+ <= 0.5V · Ground <= 0.2V · Post-to-clamp <= 0.1V · Charging B+ <= 0.5V',
        'Battery SOC & Load: 12.66V=100% · 12.4V=75% (min to load test) · 10.5V=dead cell · Load = 50% CCA × 15s >= 9.6V @ 70°F',
        'Parasitic Drain Time (hrs) = (Battery Ah × Usable DoD) ÷ (Draw mA ÷ 1,000) | Sleep Spec <= 50 mA',
      ],
      decisionRules: [
        'ISO Relay Pinout: 85 & 86 = control coil; 30 = common feed; 87 = Normally Open load; 87a = Normally Closed.',
        'Alternator AC ripple > 0.5 VAC at battery posts confirms a shorted or leaky rectifier diode (also drains battery overnight).',
        'CAN Key-ON: Recessive 2.5V/2.5V; Dominant CAN-H 3.5V / CAN-L 1.5V (mirror sum = 5.0V); LIN = single-wire ~12V.',
      ],
      cautions: [
        'SRS yellow connectors: disconnect 12V battery + wait capacitor discharge, NEVER probe squibs with an ohmmeter, carry pad UP.',
        'Hybrid/EV orange HV circuits: wear air-tested Class 0 (1,000V) gloves + leather protectors, pull service plug, wait, and prove 0V via Live-Dead-Live with a CAT III 1,000V DMM.',
      ],
    },
    {
      id: 'ase-qr-03',
      unitId: ASE_UNITS[2].id,
      title: 'D3 Quick Reference: Pascal’s Law Brakes, Rotor DTV, ABS & Alignment (A4/A5)',
      formulas: [
        'Pascal’s Law: Pressure (psi) = Force ÷ Piston Area | Clamping Force = Pressure × Caliper Area (Area = pi × r^2)',
        'Included Angle = SAI + Camber | Cross-Camber = Left − Right | Thrust Angle = (Left Rear Toe − Right Rear Toe) ÷ 2',
        'Brake Fluid Dry Boiling Points: DOT 3 = 401°F · DOT 4 = 446°F · DOT 5.1 = 500°F (all glycol); DOT 5 = Silicone',
        'Rotor Limits: Lateral Runout <= 0.002 in. · Disc Thickness Variation (DTV) <= 0.0005 in. · Never cut below Discard spec',
        'Tire Diameter (in.) = [2 × (Width mm × Aspect % / 100) ÷ 25.4] + Wheel Diameter (in.)',
      ],
      decisionRules: [
        'Alignment Order: Inspect chassis/tire psi -> Rear Camber/Toe (Thrust Angle) -> Front Caster -> Front Camber -> Front Toe.',
        'Vehicle Pull Rules: Pulls toward MORE POSITIVE Camber (>0.5° cross) and toward LESS POSITIVE (more negative) Caster.',
        'Included Angle Diagnosis: SAI normal + Camber/Included Angle off = bent knuckle/spindle or strut; SAI & Camber shifted equally (Included OK) = upper tower/control arm.',
      ],
      cautions: [
        'Never mix purple silicone DOT 5 fluid with DOT 3, DOT 4, or DOT 5.1 glycol fluids—and never use DOT 5 in ABS systems.',
        'Swerving LEFT loads the RIGHT wheel bearing (louder = right bad); always compress MacPherson coil springs before removing center nut.',
      ],
    },
    {
      id: 'ase-qr-04',
      unitId: ASE_UNITS[3].id,
      title: 'D4 Quick Reference: HVAC EPA 609, Planetary Ratios, Clutches & Axles (A2/A3/A7)',
      formulas: [
        'Planetary Simple Ratios: Reduction = (R + S) ÷ S · Overdrive = R ÷ (R + S) · Reverse (Carrier Held) = −R ÷ S',
        'Final Drive Ratio = Ring Gear Teeth ÷ Pinion Gear Teeth | Output RPM = Input RPM ÷ Gear Ratio',
        'HVAC Subcooling = Condenser Saturation Temp − Liquid Line Temp | Superheat = Suction Line Temp − Evap Temp',
        'Evacuation Vacuum = 29.0–29.9 in. Hg at sea level (subtract ~1 in. Hg per 1,000 ft elevation)',
        'Open Differential Kinematics: Ring Gear RPM = (Left Wheel RPM + Right Wheel RPM) ÷ 2',
      ],
      decisionRules: [
        'HVAC Gauges: Both Low = undercharge; Both High = airflow/fan/overcharge/air; High Low-Side + Low High-Side = worn compressor.',
        'Stator One-Way Clutch: Freewheeling = sluggish low-speed launch; Seized = poor high-speed acceleration and ATF overheating.',
        'Clutch/CV/Diff Isolation: Pedal DOWN noise = release/pilot bearing; Pedal UP Neutral = input bearing; Outer CV = turn click; Inner CV = accel shudder; Pinion depth = Face/Flank; Backlash = Heel/Toe.',
      ],
      cautions: [
        'EPA Section 609 certification is mandatory for MVAC service; NEVER vent R-134a/R-1234yf and NEVER put conductive PAG oil into HV electric hybrid compressors (POE ONLY).',
        'Never engage part-time 4WD on dry pavement (driveline windup); always add friction modifier to clutch-pack limited-slip differentials.',
      ],
    },
  ];

  const glossary = [
    { term: 'Wet Compression Test', definition: 'Adding a small quantity of motor oil through a spark plug hole before retesting cranking compression; a sharp pressure jump confirms worn piston rings rather than leaking valves.', unitId: ASE_UNITS[0].id },
    { term: 'Cylinder Leakage (Leak-Down) Test', definition: 'Pressurizing a cylinder at TDC compression with regulated shop air to measure percent sealing loss and pinpoint faults by listening at the tailpipe, throttle, oil cap, or radiator.', unitId: ASE_UNITS[0].id },
    { term: 'Plastigage', definition: 'Calibrated compressible wax strip placed across an oil-free engine bearing journal and torqued without rotating the crankshaft to measure bearing oil clearance.', unitId: ASE_UNITS[0].id },
    { term: 'Short-Term & Long-Term Fuel Trim', definition: 'ECM percentage adjustments to base fuel injector pulse width; positive total trim (STFT + LTFT) adds fuel to correct a lean condition, while negative trim subtracts fuel for a rich condition.', unitId: ASE_UNITS[0].id },
    { term: 'Stoichiometric Air-Fuel Ratio', definition: 'Chemically ideal gasoline combustion ratio of 14.7 parts air to 1 part fuel by mass (Lambda = 1.00) required for peak three-way catalytic converter efficiency.', unitId: ASE_UNITS[0].id },
    { term: 'Variable Reluctance (VR) Sensor', definition: 'Two-wire magnetic inductive crankshaft or wheel speed sensor generating an alternating sine-wave voltage whose amplitude and frequency rise with rotational speed.', unitId: ASE_UNITS[0].id },
    { term: 'Catalyst Oxygen Storage (P0420)', definition: 'Ability of a healthy three-way catalytic converter to buffer exhaust oxygen so downstream O2 voltage remains steady rather than mirroring rapid upstream switching.', unitId: ASE_UNITS[0].id },
    { term: 'Exhaust Gas Recirculation (EGR)', definition: 'Emissions system metering inert exhaust gas into the intake during warm part-throttle cruise to lower peak combustion temperatures and reduce Oxides of Nitrogen (NOx).', unitId: ASE_UNITS[0].id },
    { term: 'Loaded Voltage Drop Test', definition: 'Measuring voltage across a wire, switch, or ground path with a voltmeter while full operating current flows, exposing corroded strands or poor connections missed by static ohmmeters.', unitId: ASE_UNITS[1].id },
    { term: 'Alternator AC Ripple', definition: 'Residual alternating current leaking past a damaged alternator rectifier diode; measuring above 0.5 VAC across battery posts indicates diode failure and potential parasitic drain.', unitId: ASE_UNITS[1].id },
    { term: 'ISO Automotive Relay', definition: 'Electromagnetic switch using pins 85 and 86 for low-current coil control to connect high-current common pin 30 to normally open load pin 87 (or rest on normally closed pin 87a).', unitId: ASE_UNITS[1].id },
    { term: 'Parasitic Battery Draw', definition: 'Residual current consumed after all vehicle modules enter sleep mode (normally <= 50 mA); isolated cleanly by measuring millivolt drops across intact fuses without waking modules.', unitId: ASE_UNITS[1].id },
    { term: 'CAN Bus 60-Ohm Termination', definition: 'Two 120-ohm terminating resistors wired in parallel at opposite ends of a high-speed CAN backbone yielding 60 ohms power-OFF across OBD-II DLC Pins 6 and 14.', unitId: ASE_UNITS[1].id },
    { term: 'Local Interconnect Network (LIN)', definition: 'Low-cost single-wire master-slave serial sub-bus operating near 12 volts to control secondary accessories such as power windows, wipers, rain sensors, and smart alternators.', unitId: ASE_UNITS[1].id },
    { term: 'Class 0 Gloves & Live-Dead-Live', definition: 'Air-tested 1,000V rubber insulating gloves with leather protectors and three-step CAT III 1,000V DMM verification (live source -> HV bus 0V -> live source) required before servicing orange HV cables.', unitId: ASE_UNITS[1].id },
    { term: 'Pascal’s Law', definition: 'Hydraulic principle stating that pressure applied to an enclosed incompressible fluid transmits equally in all directions (P = F / A), multiplying braking force across larger caliper pistons.', unitId: ASE_UNITS[2].id },
    { term: 'Disc Thickness Variation (DTV)', definition: 'Uneven brake rotor thickness around its circumference (>0.0005 in.), worn in by hub-rust lateral runout, that directly generates rhythmic brake pedal pulsation during stops.', unitId: ASE_UNITS[2].id },
    { term: 'Duo-Servo Drum Brake', definition: 'Self-energizing drum brake design using a floating bottom star-wheel adjuster to transfer rotational force from the shorter front primary shoe into the longer rear secondary shoe.', unitId: ASE_UNITS[2].id },
    { term: 'Active Wheel Speed Sensor', definition: 'Powered Hall-effect or magnetoresistive ABS/ESC sensor producing a clean digital current-modulated square wave down to 0 mph with directional rotation sensing.', unitId: ASE_UNITS[2].id },
    { term: 'Electronic Stability Control (ESC)', definition: 'Active chassis safety system combining ABS wheel speeds with Steering Angle, Yaw Rate, and Lateral Acceleration sensors to brake individual wheels during skids.', unitId: ASE_UNITS[2].id },
    { term: 'Included Angle', definition: 'Non-adjustable alignment diagnostic sum equal to Steering Axis Inclination (SAI) plus Camber; comparing left and right values isolates a bent steering knuckle/strut from a shifted strut tower.', unitId: ASE_UNITS[2].id },
    { term: 'Thrust Angle', definition: 'Angle formed between the rear axle’s direction of travel and the vehicle’s geometric centerline, calculated as half the difference between left and right rear toe angles.', unitId: ASE_UNITS[2].id },
    { term: 'TXV vs. Fixed Orifice Tube', definition: 'Two automotive A/C metering designs: a Thermostatic Expansion Valve (TXV) modulates superheat with a high-side Receiver-Drier, whereas a Fixed Orifice Tube pairs with a low-side Accumulator.', unitId: ASE_UNITS[3].id },
    { term: 'POE vs. PAG Refrigerant Oil', definition: 'Polyol Ester (POE) is non-conductive lubricant mandatory for high-voltage electric hybrid/EV A/C compressors, whereas conductive Polyalkylene Glycol (PAG) oil causes HV isolation faults.', unitId: ASE_UNITS[3].id },
    { term: 'EPA Section 609 Certification', definition: 'Federal Clean Air Act credential legally required for technicians servicing motor vehicle air conditioning (MVAC) systems for pay using SAE J2788 (R-134a) or J2843 (R-1234yf) recovery equipment.', unitId: ASE_UNITS[3].id },
    { term: 'Torque Converter Stator', definition: 'Central bladed element mounted on a one-way clutch between impeller and turbine that multiplies launch torque when locked and freewheels smoothly during highway cruising.', unitId: ASE_UNITS[3].id },
    { term: 'Simple Planetary Gearset', definition: 'Automatic transmission gear arrangement comprising a central Sun gear, Planet Carrier with pinions, and outer Ring gear providing reduction, overdrive, direct 1:1, or reverse.', unitId: ASE_UNITS[3].id },
    { term: 'Synchronizer Blocker Ring', definition: 'Brass friction cone inside a manual transmission that uses friction to match shift-sleeve speed to target gear speed before engagement, preventing shift grinding.', unitId: ASE_UNITS[3].id },
    { term: 'Driveshaft U-Joint Phasing', definition: 'Aligning front and rear Cardan universal joint yokes on the same rotational plane with equal and opposite operating angles so torsional velocity pulses cancel out.', unitId: ASE_UNITS[3].id },
    { term: 'Pinion Depth vs. Backlash', definition: 'Hypoid differential setup adjustments: Pinion Depth shims shift gear-tooth contact Face-to-Flank (top-to-root), whereas Carrier Backlash shims shift contact Heel-to-Toe (outer-to-inner).', unitId: ASE_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'ase-pb-01',
      unitId: ASE_UNITS[0].id,
      title: 'Separating Positive vs. Negative Fuel Trims & Idle vs. 2,500 RPM Diagnostics',
      misconception: 'Interpreting positive +22% LTFT as a rich engine or replacing oxygen sensors before testing vacuum leaks, fuel pressure, and MAF airflow.',
      remediationSteps: [
        'Compute Total Fuel Trim = STFT + LTFT; positive (+) means the ECM is ADDING fuel to fix a LEAN exhaust mixture, while negative (-) subtracts fuel for a RICH mixture.',
        'Compare idle trim versus 2,500 RPM steady cruise: high positive idle trim that drops toward 0% at 2,500 RPM isolates an unmetered intake vacuum leak.',
        'If high positive trim stays elevated or climbs under 2,500 RPM load, test fuel rail pressure/volume and compare MAF grams/second against calculated volumetric efficiency.',
      ],
      practiceItemIds: [...byTopic('1.3').slice(0, 4), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'ase-pb-02',
      unitId: ASE_UNITS[0].id,
      title: 'Pinning Wet Compression Jumps, Leak-Down Hiss Locations & EGR NOx Logic',
      misconception: 'Blaming leaking valves for a large wet compression rise, or assuming EGR lowers HC/CO at curb idle.',
      remediationSteps: [
        'Anchor wet compression physics: motor oil seals piston ring gaps (sharp >20 psi rise = worn rings); oil cannot seal overhead valves or a blown head gasket.',
        'Map TDC leak-down air exit directly: tailpipe = exhaust valve, throttle body = intake valve, oil cap/dipstick = rings, radiator bubbles = head gasket/cracked head.',
        'Verify EGR operates at warm part-throttle cruise solely to cool combustion and cut NOx; stuck-open EGR acts like a vacuum leak at idle.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 4), ...byTopic('1.5').slice(2, 4)],
    },
    {
      id: 'ase-pb-03',
      unitId: ASE_UNITS[1].id,
      title: 'Mastering Loaded Voltage Drop, CAN 60-Ohm Math & Parasitic Fuse-Drop Isolation',
      misconception: 'Trusting unloaded ohmmeter continuity on starter cables, expecting 120 ohms on a healthy CAN bus, or pulling fuses that wake sleeping modules.',
      remediationSteps: [
        'Always test high-current cables with a voltmeter under full load: Starter B+ <= 0.5V, Ground <= 0.2V, Battery post-to-clamp <= 0.1V.',
        'Verify power-OFF CAN resistance across DLC Pins 6 and 14 equals 60 ohms (120 || 120); 120 ohms proves one open terminator leg, ~0 ohms proves CAN-H shorted to CAN-L.',
        'Wait for full sleep mode (<= 50 mA spec) and measure millivolt drops across intact mini-fuses before pulling a single fuse.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.3').slice(0, 2), ...byTopic('2.4').slice(0, 2)],
    },
    {
      id: 'ase-pb-04',
      unitId: ASE_UNITS[1].id,
      title: 'Zero-Error SRS Disable Procedures & Hybrid/EV Class 0 Live-Dead-Live Safety',
      misconception: 'Probing airbag squibs with an ohmmeter or assuming pulling the orange HV service plug instantly discharges inverter capacitors.',
      remediationSteps: [
        'For SRS yellow connectors: disconnect 12V negative cable, wait OEM capacitor discharge time, never touch inflators with an ohmmeter, and carry modules pad UP.',
        'For Hybrid/EV orange circuits: air-test Class 0 (1,000V) rubber gloves + wear leather protectors, remove smart key, pull HV service plug, and wait OEM capacitor bleed time.',
        'Confirm zero volts (<3–5V) using a CAT III 1,000V DMM via Live-Dead-Live (test live 12V battery -> test HV bus 0V -> re-test live 12V battery).',
      ],
      practiceItemIds: [...byTopic('2.5').slice(0, 6)],
    },
    {
      id: 'ase-pb-05',
      unitId: ASE_UNITS[2].id,
      title: 'Eliminating Brake Pulsation, DOT 5.1 Confusion & Alignment Pull/Included-Angle Traps',
      misconception: 'Confusing glycol DOT 5.1 with silicone DOT 5, reversing Camber/Caster pull rules, or misdiagnosing Included Angle.',
      remediationSteps: [
        'Remember DOT 3, DOT 4, and DOT 5.1 are ALL glycol-based and ABS-compatible; ONLY purple DOT 5 is incompatible silicone.',
        'Trace pulsation cleanly: rusty hub flange -> lateral runout (>0.002 in.) -> uneven wear -> Disc Thickness Variation (DTV) -> pedal pulsation.',
        'Apply alignment rules strictly: Rear Thrust -> Caster -> Camber -> Toe; pulls toward MORE(+) Camber and LESS(+) Caster; Included Angle = SAI + Camber (SAI OK + Incl off = bent knuckle/strut).',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 2), ...byTopic('3.5').slice(0, 2)],
    },
    {
      id: 'ase-pb-06',
      unitId: ASE_UNITS[3].id,
      title: 'Zero-Error HVAC Gauges, Stator Clutches, Clutch Noise & Differential Patterns',
      misconception: 'Adding PAG oil to hybrid compressors, reversing seized vs. freewheeling stator symptoms, or adjusting backlash for a pinion-depth pattern fault.',
      remediationSteps: [
        'Verify EPA Section 609 recovery rules, use non-conductive POE oil strictly on HV electric compressors, and recognize High Low-Side + Low High-Side as a worn compressor.',
        'Lock planetary and stator rules: Carrier Held = Reverse, Carrier Out = Reduction, Carrier In = Overdrive; Freewheeling stator = weak takeoff, Seized stator = poor highway speed.',
        'Separate noise and gear contact: Pedal DOWN = release bearing, Pedal UP Neutral = input bearing; Pinion Depth shifts Face-to-Flank, Backlash shifts Heel-to-Toe.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.3').slice(0, 2), ...byTopic('4.4').slice(0, 1), ...byTopic('4.5').slice(0, 1)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'ase-ws-01-engine-fuel-trim-misfire',
      title: 'Workshop 1: Multi-Cylinder Engine Sealing, Fuel Trim & P0420/Misfire Root-Cause Diagnosis',
      chapterId: 'ase-ch-01',
      unitId: ASE_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A 2.0L 4-cylinder gasoline sedan arrives with a rough idle, illuminated MIL (P0171 System Too Lean Bank 1, P0303 Cylinder 3 Misfire, and P0420 Catalyst Efficiency), and sluggish highway acceleration. Your scan tool and gauge findings show: (1) At curb idle, STFT = +9% and LTFT = +17%, dropping to STFT = +1% and LTFT = +2% at steady 2,500 RPM; (2) Dry cranking compression reads Cyl 1 = 175 psi, Cyl 2 = 172 psi, Cyl 3 = 115 psi, Cyl 4 = 174 psi, and a wet test on Cyl 3 rises only to 118 psi while TDC leak-down hisses audibly at the exhaust tailpipe; (3) Swapping the Cyl 3 coil to Cyl 1 and spark plug to Cyl 2 leaves the misfire strictly on Cyl 3; and (4) Upstream O2 switches rapidly 0.1–0.85V while downstream O2 mirrors the exact same oscillation. Write a prioritized diagnostic and repair plan.',
      stimulus: 'Idle trim +26% -> drops to +3% @ 2,500 RPM | Cyl 3 dry 115 psi / wet 118 psi (65.7% of 175 psi) + tailpipe leak-down hiss | Coil/plug swap stays on Cyl 3 | Downstream O2 mirrors upstream.',
      taskParts: [
        'Compute Total Fuel Trim at idle versus 2,500 RPM and determine whether the lean condition stems from an unmetered intake vacuum leak or low fuel pump pressure.',
        'Evaluate the Cyl 3 compression percentage spread (vs. 75% minimum), explain what the flat wet test + tailpipe leak-down hiss prove, and state why the ignition swap ruled out coil and plug.',
        'Explain why P0420 must NOT be condemned by immediately replacing the catalytic converter before repairing the lean leak and Cyl 3 mechanical misfire.',
      ],
      planningFrame: [
        { step: '1. Fuel Trim Math', guidance: 'Idle Total Trim = +9% + +17% = +26% (triggers P0171 >= +25%); drops to +3% at 2,500 RPM -> classic unmetered intake vacuum leak (smoke-test intake/PCV hoses)!' },
        { step: '2. Base Engine Seal', guidance: '115 / 175 = 65.7% (fails 75–80% spec!). Wet test barely moved (+3 psi) + tailpipe air hiss at TDC = burned/leaking Cyl 3 EXHAUST valve! Coil/plug swap stayed on Cyl 3 -> mechanical sealing fault!' },
        { step: '3. P0420 Priority', guidance: 'Raw unburned fuel/oxygen from a dead-misfiring Cyl 3 overheats/poisons the catalyst and skews O2 readings. Fix exhaust valve + vacuum leak FIRST, then re-verify rear O2 waveform!' },
      ],
      sampleOutline: [
        'Fuel Trim Isolation: At idle, Total Fuel Trim equals +9% + +17% = +26% (exceeding the +25% P0171 threshold), then recovers sharply to +1% + +2% = +3% at 2,500 RPM. Because fixed unmetered leakage shrinks relative to high-RPM airflow, smoke-test the intake manifold gaskets, brake booster hose, and PCV tubing rather than replacing the fuel pump.',
        'Mechanical Sealing & Misfire Isolation: Cylinder 3 at 115 psi is only 65.7% of Cylinder 1 (175 psi), failing the 75–80% compression spread rule. Because adding oil raised pressure by just 3 psi (ruling out worn piston rings) and compressed air hissed out the tailpipe at TDC, Cylinder 3 has a burned or unseated exhaust valve. Keeping the misfire on Cylinder 3 after swapping coil (to Cyl 1) and plug (to Cyl 2) confirms neither ignition component caused P0303.',
        'Repair Sequence & Catalyst Verification: Always repair base engine mechanical sealing and unmetered intake leaks BEFORE condemning the catalytic converter. Unburned fuel and excess oxygen from the misfiring cylinder distort downstream O2 switching and can rapidly overheat a replacement converter; retest upstream vs. downstream O2 stability only after engine sealing and fuel trims return within +/-10%.',
      ],
      commonPitfalls: [
        'Replacing the fuel pump or oxygen sensors when high positive trims vanish at 2,500 RPM.',
        'Installing a new catalytic converter while a burned exhaust valve continues dumping raw unburned fuel into the exhaust.',
      ],
      successCriteria: [
        'Idle (+26%) vs. 2,500 RPM (+3%) fuel trim arithmetic and vacuum-leak conclusion are exact.',
        '65.7% compression spread, wet-test ring elimination, tailpipe exhaust-valve confirmation, and coil/plug swap logic are stated clearly.',
        'Mandatory repair sequence (mechanical + vacuum leak before catalyst verdict) is justified.',
      ],
    },
    {
      id: 'ase-ws-02-electrical-can-hv-safety',
      title: 'Workshop 2: Starting Voltage Drop, Parasitic Drain Math, CAN 60-Ohm Bus & Hybrid HV Safety',
      chapterId: 'ase-ch-02',
      unitId: ASE_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are assigned two electrical bays back-to-back: Bay A holds a conventional V6 SUV with slow cranking, overnight battery drain, and intermittent U0100/U0121 network codes: (1) Battery OCV after charging is 12.66V (60 Ah), cranking voltage drop across the negative cable reads 1.3V at 160A draw, alternator ripple reads 0.95 VAC, sleep-mode parasitic draw reads 400 mA, and power-OFF resistance across OBD-II DLC Pins 6 and 14 reads 120 ohms. Bay B holds a 350V DC hybrid crossover needing an electric A/C compressor replacement routed through bright orange cables. Write a complete quantitative diagnosis for Bay A and step-by-step OSHA/OEM HV safety protocol for Bay B.',
      stimulus: 'Bay A: 1.3V ground cable drop @ 160A · 0.95 VAC ripple · 400 mA draw on 60 Ah battery (50% DoD) · DLC 6–14 = 120 ohms (power OFF) | Bay B: 350V orange hybrid A/C compressor replacement.',
      taskParts: [
        'Evaluate Bay A’s ground voltage drop (computing cable resistance via Ohm’s Law), alternator AC ripple verdict, and exact hours until 50% battery discharge (30 Ah usable) under the 400 mA parasitic draw.',
        'Interpret the 120-ohm power-OFF reading across DLC Pins 6 and 14 (comparing to the 120 || 120 parallel formula) and explain how to isolate the parasitic draw without waking sleeping modules.',
        'Detail the mandatory Bay B Hybrid/EV high-voltage PPE, depowering sequence, and Live-Dead-Live verification steps before unbolting any orange HV connector.',
      ],
      planningFrame: [
        { step: '1. Bay A V-Drop & Draw', guidance: '1.3V ground drop >> 0.2V max limit -> R = 1.3V / 160A = 0.0081 ohms corroded cable/ground! Ripple 0.95 VAC > 0.5 VAC -> leaky alternator diode (likely source of 400 mA draw!). Drain time: 30 Ah / 0.4A = 75 hours!' },
        { step: '2. CAN & Fuse Drop', guidance: 'Healthy HS-CAN = 120 || 120 = 60 ohms; 120 ohms proves ONE open terminating resistor or broken backbone branch! Measure millivolt drops across intact fuses (plus unplug alternator B+) without waking modules.' },
        { step: '3. Bay B HV Safety', guidance: 'Air-test Class 0 (1,000V) rubber gloves + leather protectors -> ignition OFF & smart key 20 ft away -> pull HV Service Disconnect -> wait 5–10 min -> CAT III 1,000V DMM Live-Dead-Live (12V live -> HV bus 0V -> 12V live)!' },
      ],
      sampleOutline: [
        'Bay A Starting, Charging & Drain Math: The 1.3V negative cable drop vastly exceeds the 0.2V ground-circuit specification (R = 1.3V / 160A = 0.0081 ohms of corrosion/resistance causing slow cranking). The 0.95 VAC ripple exceeds the 0.5 VAC limit, proving a shorted/leaky alternator rectifier diode—a prime suspect for the 400 mA parasitic draw (8× the 50 mA limit), which drains 50% of a 60 Ah battery (30 Ah) in 30 / 0.4 = 75 hours (~3.1 days).',
        'CAN Backbone & Non-Invasive Isolation: Two 120-ohm CAN terminators in parallel must measure 60 ohms power-OFF across DLC Pins 6 and 14; reading 120 ohms confirms an open wire or failed internal terminator on one end of the backbone. Isolate the 400 mA draw by measuring millivolt drops across intact fuses (and disconnecting the suspect alternator B+ stud) rather than pulling fuses and waking sleeping controllers.',
        'Bay B High-Voltage Depowering Protocol: Barricade the work bay, inspect and air-test Class 0 (1,000V) rubber insulating gloves under leather protectors, switch ignition OFF and store the smart key >= 15–20 feet away, remove the orange HV Service Disconnect plug, wait 5–10 minutes for inverter DC capacitors to bleed down, and prove 0V (<3–5V) across HV terminals using a CAT III 1,000V DMM via Live-Dead-Live (known live 12V -> HV bus 0V -> known live 12V).',
      ],
      commonPitfalls: [
        'Accepting 120 ohms across DLC Pins 6 and 14 as healthy instead of 60 ohms (120 || 120).',
        'Pulling the HV service plug and immediately disconnecting orange cables with nitrile gloves without waiting for capacitor discharge and verifying Live-Dead-Live.',
      ],
      successCriteria: [
        '1.3V vs. 0.2V ground limit, 0.95 VAC > 0.5 VAC diode fault, and 75-hour drain calculation are exact.',
        '60-ohm vs. 120-ohm CAN diagnosis and non-invasive fuse millivolt drop method are accurate.',
        'Class 0 gloves + leather, service plug wait, CAT III 1,000V meter, and Live-Dead-Live 3-step check are complete.',
      ],
    },
    {
      id: 'ase-ws-03-brakes-alignment-chassis',
      title: 'Workshop 3: Hydraulic Brake Force, Rotor DTV Pulsation & Four-Wheel Included Angle Audit',
      chapterId: 'ase-ch-03',
      unitId: ASE_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A midsize sedan arrives after hitting a deep curb with three complaints: (1) Steering-wheel shudder during moderate braking, with front rotor micrometer checks reading 25.05 mm to 24.98 mm (stamped discard = 24.0 mm) and dial-indicator lateral runout reading 0.005 in. over a rusty hub; (2) A braking hydraulic check calculates clamping force for a 4:1 pedal lever pushed with 60 lb force onto a 0.5 in^2 master cylinder feeding a 2.5 in^2 caliper piston; and (3) Four-wheel alignment printout reads: Left Front SAI = 12.5°, Camber = -0.5°; Right Front SAI = 12.5°, Camber = -2.3°; Left Caster = +3.5°, Right Caster = +3.5°; Left Rear Toe = +0.28°, Right Rear Toe = -0.08°. Complete all calculations and specify exact corrective repairs.',
      stimulus: 'Rotor 25.05–24.98 mm (discard 24.0 mm), runout 0.005 in. on rusty hub | 60 lb foot × 4:1 lever -> 0.5 in^2 MC -> 2.5 in^2 caliper | LF SAI 12.5°/Camb -0.5° vs RF SAI 12.5°/Camb -2.3° | Rear Toe +0.28° / -0.08°.',
      taskParts: [
        'Calculate exact Pascal’s Law hydraulic line pressure (psi) and caliper clamping force (lb) from the 60 lb foot input.',
        'Compute exact rotor DTV (mm), explain why lateral runout on a rusty hub created the brake shudder, and state whether the rotor has material left relative to its 24.0 mm discard spec.',
        'Calculate Left vs. Right Included Angles, Cross-Camber (stating pull direction), and Rear Thrust Angle; identify the exact bent curb-impact component and correct alignment adjustment order.',
      ],
      planningFrame: [
        { step: '1. Pascal Math', guidance: 'Pedal pushrod force = 60 lb × 4 = 240 lb -> Line Pressure = 240 / 0.5 in^2 = 480 psi -> Caliper Clamping Force = 480 × 2.5 in^2 = 1,200 lb!' },
        { step: '2. DTV & Runout', guidance: 'DTV = 25.05 - 24.98 = 0.07 mm (severe pulsation!). Hub rust created 0.005 in. runout (>0.002 in. max), wearing uneven thickness. At 24.98 mm (>24.0 mm discard), clean hub rust FIRST, verify runout <=0.002 in., then resurface/replace above discard.' },
        { step: '3. Alignment Audit', guidance: 'LF Included = 12.5 + (-0.5) = 12.0°; RF Included = 12.5 + (-2.3) = 10.2°! SAI identical (12.5° both) while RF Included dropped 1.8° -> BENT RIGHT KNUCKLE/STRUT! Cross-Camber = -0.5 - (-2.3) = +1.8° -> pulls LEFT (more positive)! Thrust Angle = (0.28 - (-0.08))/2 = +0.18°! Order: Replace bent RF knuckle/strut -> Rear Toe/Camber (Thrust) -> Caster -> Camber -> Toe!' },
      ],
      sampleOutline: [
        'Hydraulic Brake Calculations: A 60 lb foot force through a 4:1 pedal lever applies 240 lb to the 0.5 in^2 master cylinder piston, generating 240 / 0.5 = 480 psi throughout the fluid. Acting on a 2.5 in^2 caliper piston, Pascal’s Law yields 480 × 2.5 = 1,200 lb of pad clamping force.',
        'Brake Shudder & Rotor Service: Rotor DTV equals 25.05 − 24.98 = 0.07 mm, directly causing steering-wheel pulsation. Heavy hub rust produced 0.005 in. lateral runout (exceeding the 0.002 in. limit), wearing DTV into the faces. Because minimum thickness is 24.98 mm (0.98 mm above the 24.0 mm discard limit), wire-brush the hub flange clean, verify <= 0.002 in. runout, torque lug nuts in a star pattern, and machine (staying above Machine-To/Discard specs) or replace rotors.',
        'Included Angle, Pull & Alignment Sequence: Left Included Angle = 12.5° + (-0.5°) = 12.0°, whereas Right Included Angle = 12.5° + (-2.3°) = 10.2°. Because SAI matches on both sides (12.5°) while Right Camber and Included Angle dropped by 1.8°, the curb impact bent the RIGHT steering knuckle/spindle or MacPherson strut! Cross-Camber (-0.5° − (-2.3°) = +1.8°) pulls LEFT toward the more positive left camber, and Rear Thrust Angle equals (+0.28° − (-0.08°)) / 2 = +0.18° (skewed left). Replace the bent right knuckle/strut first, then align strictly in order: Rear Camber/Toe (zero Thrust Angle) -> Front Caster -> Front Camber -> Front Toe, and recalibrate the ESC Steering Angle Sensor.',
      ],
      commonPitfalls: [
        'Forgetting to multiply foot effort by the 4:1 brake pedal ratio before dividing by master cylinder area.',
        'Blaming the upper strut tower when SAI is identical on both sides and Included Angle is off by 1.8 degrees.',
      ],
      successCriteria: [
        '480 psi line pressure and 1,200 lb clamping force are exact.',
        '0.07 mm DTV, hub-rust lateral runout chain, and 24.0 mm discard verification are accurate.',
        'Included Angles (12.0° vs. 10.2°), bent RF knuckle/strut diagnosis, Left pull, +0.18° Thrust Angle, and Rear->Caster->Camber->Toe order are exact.',
      ],
    },
    {
      id: 'ase-ws-04-hvac-609-drivetrain-audit',
      title: 'Workshop 4: R-1234yf Hybrid HVAC Service, Planetary Gear Ratio Math & Rear Axle Pattern Setup',
      chapterId: 'ase-ch-04',
      unitId: ASE_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A shop foreman asks you to resolve three customer vehicles across HVAC and Drivetrain bays: (1) A hybrid SUV using R-1234yf with a 300V electric A/C compressor arrives with warm air (85°F ambient: low-side 72 psi, high-side 118 psi while compressor spins), and a junior tech proposes venting the low-GWP gas, evacuating at 5,000 ft elevation, and topping off with PAG-46 oil; (2) An automatic transmission uses a simple planetary set with a 72-tooth Ring gear and 24-tooth Sun gear, and the customer complains of weak highway acceleration above 45 mph with hot ATF; and (3) A RWD pickup with a 41-tooth ring gear, 11-tooth pinion gear, and clutch-pack limited-slip differential chatters on tight turns after a fluid change while gear-marking compound sits deep in the tooth FLANK (root). Draft the foreman’s technical correction memo.',
      stimulus: 'Hybrid R-1234yf 72/118 psi + vent/PAG proposal + 5,000 ft vac | Planetary R=72, S=24 + poor highway/hot ATF | Diff 41/11 LSD chatter + deep FLANK tooth contact.',
      taskParts: [
        'Diagnose the 72 psi low / 118 psi high A/C fault, correct ALL EPA Section 609 / SAE J2843 / POE oil violations in the junior tech’s plan, and calculate target evacuation vacuum at 5,000 ft elevation.',
        'Calculate exact planetary gear ratios for Reduction (Ring held, Sun input, Carrier output), Overdrive (Sun held, Carrier input, Ring output), and Reverse (Carrier held, Sun input, Ring output), and diagnose the torque converter stator failure causing poor highway speed.',
        'Compute the pickup’s final-drive ratio, fix the limited-slip turning chatter, and identify whether pinion-depth shims or carrier backlash shims correct the deep FLANK gear pattern.',
      ],
      planningFrame: [
        { step: '1. Hybrid HVAC 609', guidance: '72 psi low / 118 psi high = worn/failing compressor! EPA 609 bans venting R-1234yf -> recover with certified SAE J2843 machine + identifier! NEVER use conductive PAG oil -> strictly non-conductive POE oil! Vacuum at 5,000 ft = 29.9 - 5.0 = 24.9 in. Hg!' },
        { step: '2. Planetary & Stator', guidance: 'R=72, S=24: Reduction = (72+24)/24 = 4.00:1; Overdrive = 72/(72+24) = 0.75:1; Reverse = -72/24 = -3.00:1! Poor high-speed acceleration + ATF overheating = SEIZED torque converter stator one-way clutch!' },
        { step: '3. Diff Setup & LSD', guidance: 'Final drive = 41 / 11 = 3.73:1! LSD turning chatter = missing friction-modifier additive! Deep FLANK (root) contact = pinion too deep -> decrease PINION DEPTH shim thickness (NOT carrier backlash shims)!' },
      ],
      sampleOutline: [
        'Hybrid R-1234yf & EPA 609 Corrections: High low-side (72 psi) paired with low high-side (118 psi) proves an internally failing compressor unable to build pressure differential. Stop the junior tech immediately: EPA Section 609 prohibits venting R-1234yf—recover using a certified SAE J2843 machine with refrigerant identifier, strictly use non-conductive POE oil (PAG oil destroys HV insulation!), and evacuate for 30–45 minutes to ~24.9 in. Hg (29.9 − 5.0 in. Hg altitude correction at 5,000 ft) followed by a decay leak check.',
        'Planetary Ratios & Stator Diagnosis: With a 72-tooth Ring and 24-tooth Sun gear, Reduction equals (72 + 24) / 24 = 4.00:1, Overdrive equals 72 / (72 + 24) = 0.75:1, and Reverse (Carrier held) equals −72 / 24 = −3.00:1. Good takeoff paired with sluggish highway power above 45 mph and overheating ATF diagnoses a SEIZED torque converter stator one-way clutch.',
        'Differential Ratio, LSD & Tooth Pattern: Final-drive ratio is 41 / 11 = 3.73:1. Tight-turn chatter on a clutch-pack limited-slip axle indicates omitted friction-modifier additive. Finally, contact sitting deep in the tooth FLANK (root) means the pinion sits too close to the ring gear centerline—correct it by reducing PINION DEPTH shim thickness (moving contact Face-to-Flank), then re-verify carrier backlash (0.005–0.009 in.) for Heel-to-Toe centering.',
      ],
      commonPitfalls: [
        'Assuming R-1234yf can be vented because of its low global warming potential or confusing PAG with POE oil.',
        'Blaming a freewheeling stator for poor highway speed or adjusting carrier backlash shims to fix a tooth flank depth error.',
      ],
      successCriteria: [
        'Compressor failure diagnosis, EPA 609/J2843 recovery, POE-only rule, and 24.9 in. Hg altitude vacuum are exact.',
        '4.00:1 reduction, 0.75:1 overdrive, -3.00:1 reverse ratios, and seized stator diagnosis are exact.',
        '3.73:1 ratio, LSD friction modifier, and pinion-depth shim reduction for deep flank contact are verified.',
      ],
    },
  ];

  const flashcards = [
    { id: 'ase-fc-01', unitId: ASE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do wet compression and TDC cylinder leakage tests distinguish rings, valves, and head gaskets?', back: 'A sharp wet-compression rise confirms worn piston rings, while minimal rise points to valves or head gaskets; TDC leak-down air exits the tailpipe for exhaust valves, throttle for intake valves, oil cap for rings, and radiator for head gaskets.' },
    { id: 'ase-fc-02', unitId: ASE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the cooling-system pressure cap boiling rule and 50/50 ethylene glycol freeze protection.', back: 'Every 1 psi of radiator pressure cap rating raises coolant boiling point by roughly 3 degrees F (a 15 psi cap adds 45 degrees F), while a 50/50 water-to-glycol blend protects against freezing down to approximately minus 34 degrees F.' },
    { id: 'ase-fc-03', unitId: ASE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How does the idle versus 2,500 RPM fuel-trim test separate a vacuum leak from low fuel pressure?', back: 'Positive Total Fuel Trim (STFT + LTFT) means the ECM is adding fuel for a lean condition; if high positive idle trim drops near 0% at 2,500 RPM suspect a vacuum leak, whereas trim staying high or climbing under RPM points to fuel starvation or MAF error.' },
    { id: 'ase-fc-04', unitId: ASE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare a two-wire Variable Reluctance (VR) crankshaft sensor with a three-wire Hall-effect sensor.', back: 'A two-wire VR sensor self-generates an AC sine wave whose voltage and frequency both rise with RPM, whereas a three-wire Hall-effect sensor receives reference voltage and ground to output a clean digital square wave.' },
    { id: 'ase-fc-05', unitId: ASE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do upstream/downstream O2 waveforms confirm P0420, and what pollutant does EGR reduce?', back: 'A healthy catalytic converter keeps downstream O2 voltage steady near 0.6–0.7V while upstream switches rapidly; downstream mirroring upstream proves lost oxygen storage (P0420). EGR cools combustion during part-throttle cruise to reduce Oxides of Nitrogen (NOx).' },
    { id: 'ase-fc-06', unitId: ASE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Ohm’s Law, parallel resistance, and maximum loaded automotive voltage drop limits.', back: 'Ohm’s Law is V = I × R and parallel resistance satisfies 1/R_eq = 1/R1 + 1/R2 (smaller than any branch); maximum loaded voltage drops are 0.5V for positive starter/charging cables, 0.2V for ground circuits, and 0.1V across battery post-to-clamp connections.' },
    { id: 'ase-fc-07', unitId: ASE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize lead-acid battery OCV state-of-charge, half-CCA load testing, and alternator AC ripple.', back: 'A 100% charged battery reads 12.66V (minimum 12.4V / 75% SOC before load testing; 10.5V indicates a dead cell); load at 50% CCA for 15 seconds holding >= 9.6V at 70 degrees F; alternator AC ripple must remain below 0.5 VAC.' },
    { id: 'ase-fc-08', unitId: ASE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Identify ISO relay pin functions (30, 85, 86, 87, 87a) and the modern parasitic draw test method.', back: 'ISO relay pins 85 and 86 energize the electromagnetic control coil, switching high-current common pin 30 from normally closed 87a to normally open 87; test sleep-mode parasitic draw (<= 50 mA) by measuring millivolt drops across intact fuses without waking modules.' },
    { id: 'ase-fc-09', unitId: ASE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State healthy power-OFF resistance and key-ON differential voltages for a high-speed CAN bus.', back: 'Power-OFF resistance across OBD-II DLC Pins 6 (CAN-H) and 14 (CAN-L) must measure 60 ohms from two 120-ohm terminators in parallel (120 ohms = one open terminator); Key-ON idles at 2.5V and toggles symmetrically to 3.5V CAN-H and 1.5V CAN-L.' },
    { id: 'ase-fc-10', unitId: ASE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Outline mandatory SRS airbag rules and Hybrid/EV high-voltage Class 0 Live-Dead-Live steps.', back: 'Disable SRS by disconnecting 12V and waiting capacitor discharge, never probe squibs with an ohmmeter, and carry pad UP; for orange HV systems wear air-tested Class 0 (1,000V) gloves + leather protectors, pull service plug, wait, and confirm 0V via Live-Dead-Live with a CAT III 1,000V DMM.' },
    { id: 'ase-fc-11', unitId: ASE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Pascal’s Law for hydraulic brakes and distinguish DOT 3, DOT 4, DOT 5.1, and DOT 5 fluids.', back: 'Pascal’s Law transmits hydraulic pressure equally throughout confined brake fluid (P = F / A; F_out = P × A_out); DOT 3, DOT 4, and DOT 5.1 are hygroscopic glycol fluids compatible with ABS, whereas purple DOT 5 is incompatible silicone.' },
    { id: 'ase-fc-12', unitId: ASE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain how hub rust leads to brake pedal pulsation and identify primary vs. secondary drum shoes.', back: 'Rust on the wheel hub creates rotor lateral runout (>0.002 in.), which wears uneven Disc Thickness Variation (DTV) into the rotor and causes rhythmic brake pedal pulsation; on duo-servo drums, the shorter primary shoe always mounts toward the front.' },
    { id: 'ase-fc-13', unitId: ASE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast passive VR vs. active Hall-effect wheel speed sensors and list the three ESC chassis sensors.', back: 'Passive VR wheel sensors generate a speed-dependent AC sine wave prone to low-speed air-gap dropouts, whereas active Hall-effect sensors emit clean digital square waves down to 0 mph; ESC adds Steering Angle, Yaw Rate, and Lateral Acceleration sensors.' },
    { id: 'ase-fc-14', unitId: ASE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the wheel-bearing swerve test rule and proper jack placement for load-carrying ball joints.', back: 'Swerving left transfers weight onto the right wheels so a worn right wheel bearing grows louder (and vice versa); always support directly beneath the spring-loaded control arm to unload a load-carrying ball joint before checking play.' },
    { id: 'ase-fc-15', unitId: ASE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the four-wheel alignment sequence, Camber/Caster pull rules, and Included Angle diagnosis.', back: 'Align in strict order: Rear Camber/Toe (Thrust Angle) -> Front Caster -> Front Camber -> Front Toe; vehicles pull toward MORE positive Camber and LESS positive Caster; Included Angle = SAI + Camber (SAI OK + Included off = bent knuckle/strut).' },
    { id: 'ase-fc-16', unitId: ASE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Interpret key A/C manifold gauge fault patterns and state the hybrid electric compressor oil rule.', back: 'Low/Low indicates undercharge, High/High indicates poor condenser airflow/overcharge/non-condensable air, and High Low-Side with Low High-Side indicates a worn compressor; hybrid/EV electric compressors require strictly non-conductive POE oil (never PAG).' },
    { id: 'ase-fc-17', unitId: ASE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize EPA Section 609 recovery equipment, evacuation vacuum targets, and blend vs. mode doors.', back: 'EPA Section 609 mandates recovery with SAE J2788 (R-134a) or J2843 (R-1234yf + identifier) and zero venting; evacuate to 29.0–29.9 in. Hg at sea level (-1 in. Hg per 1,000 ft) to boil moisture; blend doors control temperature while mode doors default to Defrost.' },
    { id: 'ase-fc-18', unitId: ASE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State simple planetary gearset rules (Reduction, Overdrive, Reverse) and stator one-way clutch symptoms.', back: 'In a simple planetary set, Carrier output gives Reduction, Carrier input gives Overdrive, Carrier held gives Reverse, and locking any two gives 1:1 Direct; a freewheeling stator ruins low-speed takeoff, while a seized stator ruins highway speed and overheats ATF.' },
    { id: 'ase-fc-19', unitId: ASE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish release vs. input shaft bearing noise, outer vs. inner CV faults, and U-joint phasing.', back: 'Clutch pedal DOWN noise points to release/pilot bearings whereas pedal UP Neutral noise points to the transmission input bearing; worn outer CV joints click on tight turns while worn inner CV joints shudder on acceleration; Cardan U-joint yokes must sit in phase.' },
    { id: 'ase-fc-20', unitId: ASE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast pinion-depth vs. carrier-backlash tooth patterns, clutch LSD additive, and 4WD vs. AWD rules.', back: 'Pinion depth shims move gear contact Face-to-Flank (top-to-root), whereas carrier backlash shims (0.005–0.009 in.) move contact Heel-to-Toe; clutch-pack LSDs require friction modifier to stop turn chatter; never run part-time 4WD on dry pavement, and match all four AWD tire sizes.' },
  ];

  const memoryAids = [
    {
      id: 'ase-aid-01',
      unitId: ASE_UNITS[0].id,
      title: 'D1 Memory Anchor: "Wet Jump = Rings · +Trim = LEAN (Drops @ 2500 = Vac) · Steady Rear O2 · EGR Cuts NOx"',
      content: 'Compression >= 75–80% spread; Wet jump = rings; Adjacent low = head gasket. Cap +3°F/psi; 50/50 = -34°F. Total Trim = STFT + LTFT: (+) = LEAN, (-) = RICH. VR = 2-wire AC, Hall = 3-wire digital. Swap coil & plug to 2 different cylinders. EGR cools combustion -> cuts NOx.',
    },
    {
      id: 'ase-aid-02',
      unitId: ASE_UNITS[1].id,
      title: 'D2 Memory Anchor: "0.5V B+ / 0.2V Gnd · 50% CCA >= 9.6V · 120||120 = 60Ω CAN · Class 0 Live-Dead-Live"',
      content: 'V = IR; Parallel R_eq < smallest R. Load test >=12.4V at 50% CCA × 15s >=9.6V. Ripple < 0.5 VAC. ISO Relay: 85/86 coil, 30->87 load. Draw <=50 mA via fuse mV drops. CAN DLC 6 & 14 = 60Ω OFF, 3.5V/1.5V ON. SRS yellow = wait, NO ohmmeter. HV orange = Class 0 + CAT III 1000V Live-Dead-Live.',
    },
    {
      id: 'ase-aid-03',
      unitId: ASE_UNITS[2].id,
      title: 'D3 Memory Anchor: "Hub Rust->Runout->DTV · DOT 3/4/5.1 Glycol · Rear-Caster-Camber-Toe · SAI+Camb=Incl"',
      content: 'Pascal: P=F/A, F_out=P×A_out. Sinking pedal (no leak) = master cylinder bypass. DOT 5 = silicone (no ABS). Swerve loads OUTSIDE bearing. Pulls -> MORE(+) Camber / LESS(+) Caster. Toe = feathering wear. SAI OK + Incl off = bent knuckle/strut.',
    },
    {
      id: 'ase-aid-04',
      unitId: ASE_UNITS[3].id,
      title: 'D4 Memory Anchor: "EPA 609 + POE HV · Carrier Held=Rev · Stator Free=Launch / Seized=Hwy · Pinion=Face/Flank"',
      content: 'HVAC: High Low + Low High = bad compressor; HV electric = POE ONLY; Vacuum -1 in. Hg/1,000 ft; Mode fails Defrost. Planetary: Carrier Out=Red, In=OD, Held=Rev. Pedal Down=Release, Pedal Up Neutral=Input. Outer CV=Click, Inner=Shudder. Pinion=Face/Flank, Backlash=Heel/Toe, LSD=Friction Modifier.',
    },
  ];

  const topicDiagnosticRoutes = ASE_TOPICS.map((t) => {
    const unit = ASE_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `ase-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = ASE_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `ase-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted ASE A1–A8 items.`,
    };
  });

  const spacedReviewPlans = ASE_UNITS.map((u, idx) => ({
    id: `ase-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = ASE_UNITS.map((u, idx) => ({
    id: `ase-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `ase-diag-0${idx + 1}-${['engine-fuel-trim-diagnostics', 'electrical-can-hv-safety', 'brakes-alignment-geometry', 'hvac-609-planetary-drivetrain'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'ase-ladder-foundation',
      title: 'Ladder 1: Engine Sealing, Ohm’s Law, Pascal Brakes, HVAC Cycle & Drivetrain Basics (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'ase-ladder-applied',
      title: 'Ladder 2: Fuel Trims, Voltage Drop, CAN Bus, Rotor DTV, Alignment Pull & Stator Diagnostics (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'ase-ladder-mastery',
      title: 'Ladder 3: Multi-Fault Engine/OBD-II, HV Safety, Included Angle Math, EPA 609 & Gear Patterns (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of ASE_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `ase-form-${fIdx + 1}`,
      title: `ASE A1–A8 Master Core Timed Form ${fIdx + 1} (100 Items · 120 Min)`,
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

module.exports = { buildAseStudyLayers };
