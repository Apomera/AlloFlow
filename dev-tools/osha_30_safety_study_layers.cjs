'use strict';

// Study layers for OSHA 30 / Industrial Safety & Trades Foundations Native Learning Library
// (canonical ap-native schema):
// 5 quickReference sheets, 30 glossary terms, 6 misconceptionRemediationPlaybooks,
// 4 unique unscored OSHA 30 Supervisor & Job-Site Safety Workshops, 20 source-reviewed flashcards,
// 5 memoryAids, 20 topicDiagnosticRoutes, 10 studySessionPlans, 5 spacedReviewPlans,
// 5 unitReviewRoutes, 3 reviewLadders, and 3 timed 75-item practiceForms.

const { OSHA_UNITS, TOPIC_SPECS, unitReferences } = require('./osha_30_safety_blueprint.cjs');

function buildOshaStudyLayers(chapters, items) {
  const quickReference = [
    {
      id: 'osha-qr-1',
      domainId: OSHA_UNITS[0].id,
      unitId: OSHA_UNITS[0].id,
      title: 'Domain 1 Quick Reference: OSHA Act, Reporting Deadlines & TRIR/DART',
      formulas: [
        'TRIR = (Total OSHA Recordable Cases × 200,000) / Total Employee Hours Worked',
        'DART = (Days Away, Restricted, or Transferred Cases × 200,000) / Total Employee Hours Worked',
        'Severe Incident Reporting (ALL Employers): Fatality <= 8 hours | Hospitalization / Amputation / Eye Loss <= 24 hours',
        'Section 11(c) Whistleblower Filing Window = 30 calendar days | Employer Citation Contest = 15 working days',
      ],
      decisionRules: [
        'Inspection Priorities: 1. Imminent Danger -> 2. Fatalities/Severe -> 3. Worker Complaints -> 4. Programmed -> 5. Follow-Up.',
        'Form 300A Annual Summary must be posted Feb 1–Apr 30; keep Forms 300/300A/301 for 5 years.',
        'Hierarchy of Controls (Best -> Worst): Elimination > Substitution > Engineering > Administrative > PPE (LAST!).',
      ],
      references: unitReferences(1),
    },
    {
      id: 'osha-qr-2',
      domainId: OSHA_UNITS[1].id,
      unitId: OSHA_UNITS[1].id,
      title: 'Domain 2 Quick Reference: Focus Four Fall Clearance, Trenching & Electrical',
      formulas: [
        'Fall Triggers: 4 ft General Industry | 6 ft Construction | 10 ft Scaffolds | 15 ft Steel Erection',
        'PFAS Total Clearance = Lanyard (6 ft) + Deceleration (3.5 ft) + Worker Height (6 ft) + Safety Margin (3 ft) = 18.5 ft',
        'Extension Ladder Setback = Working Height / 4 (4:1 ratio) + >= 3 ft extension above upper landing',
        'Trench Top Width = Bottom Width + 2 × Depth × Slope (Type A = 0.75:1, Type B = 1:1, Type C = 1.5:1 — NO benching C!)',
      ],
      decisionRules: [
        'Guardrails: Top rail 42 ± 3 in (200 lb), midrail midway (150 lb), toeboard 3.5 in (50 lb); PFAS anchor = 5,000 lb / max arrest 1,800 lb.',
        'Trenches: 4 ft = ladder (<=25 ft lateral travel); 5 ft = protective system; 2 ft = spoil setback; >20 ft = Registered PE design.',
        'Electrical: GFCI trips at 4–6 mA (saves people); 10 ft clearance from overhead lines <=50 kV (20 ft for cranes); 36 in panel access.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'osha-qr-3',
      domainId: OSHA_UNITS[2].id,
      unitId: OSHA_UNITS[2].id,
      title: 'Domain 3 Quick Reference: PPE, Respirators, Noise 5-dB Table & GHS HazCom',
      formulas: [
        'OSHA Noise PEL (5-dB Exchange): Allowed Hours T = 8 / 2^((dBA - 90) / 5) -> 90=8h | 95=4h | 100=2h | 105=1h | 110=0.5h | 115=0.25h',
        'Combined Daily Noise Dose (%) = sum(Hours Exposed / Allowed Hours) × 100 (>=50% hits 85 dBA Action; >100% exceeds 90 dBA PEL)',
        'Respirator Maximum Use Concentration (MUC) = Assigned Protection Factor (APF) × PEL (N95/Half = 10, Full-Face = 50, SCBA = 10,000)',
        'Health PELs: Respirable Crystalline Silica = 50 µg/m³ (AL 25) | Lead = 50 µg/m³ (AL 30) | Asbestos = 0.1 f/cc',
      ],
      decisionRules: [
        'Hard Hats: Class E = 20,000 V; Class G = 2,200 V; Class C = Conductive (0 V!). Employer pays for required PPE.',
        'Respirators: PLHCP Medical Eval FIRST -> Annual Fit Test (no beard on seal!) -> Seal Check every use; APR NEVER for IDLH or <19.5% O2.',
        'GHS Labels: 6 mandatory elements; Signal Word Danger > Warning; 16-section SDS accessible on EVERY shift.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'osha-qr-4',
      domainId: OSHA_UNITS[3].id,
      unitId: OSHA_UNITS[3].id,
      title: 'Domain 4 Quick Reference: Grinders, LOTO, Scaffolds, Sling Angles & Confined Spaces',
      formulas: [
        'Bench Grinder Gaps (1910.215): Work Rest <= 1/8 inch (0.125 in) | Upper Tongue Guard <= 1/4 inch (0.25 in)',
        'Two-Leg Symmetrical Sling Tension per Leg: T = Load W / (2 × sin θ) -> 90°=0.50W | 60°=0.577W | 45°=0.707W | 30°=1.00W!',
        'Scaffold Core Specs: 10 ft fall trigger | 4× maximum intended load capacity | 4:1 height-to-minimum-base tie-in ratio',
        'Confined Space Atmospheric Limits: 19.5% <= O2 <= 23.5% | Flammables < 10% LEL | CO < 35 ppm | H2S < 10 ppm',
      ],
      decisionRules: [
        'LOTO (1910.147): Notify -> Shutdown -> Isolate -> Personal Lock -> Release Stored -> VERIFY ("Try"!). E-stop is NEVER LOTO.',
        'Confined Space Testing Order: 1. Oxygen -> 2. Flammables (LEL) -> 3. Toxics. Attendant STAYS OUTSIDE; use non-entry tripod rescue.',
        'Scaffold base plates on mudsills (never cinder blocks); inspect every shift; fully planked <=1 in gap.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'osha-qr-5',
      domainId: OSHA_UNITS[4].id,
      unitId: OSHA_UNITS[4].id,
      title: 'Domain 5 Quick Reference: Fire Classes (A–K), Forklifts, Heat Illness & Egress',
      formulas: [
        'Fire Extinguisher Max Travel Distance: Class A = 75 ft | Class B = 50 ft | Class D = 75 ft | Class K = 30 ft',
        'Hot Work Controls: 35-ft combustible clearance (or fireproof shields) + minimum 30-minute post-work Fire Watch',
        'Heat Acclimatization (20% Rule): Day 1 = 20% heat workload, increase <=20% per day over 5 days; 1 cup cool water every 15–20 min',
        'Means of Egress (1910.36) & Eyewash (1910.151): Exit >=28 in wide, >=7.5 ft ceiling | Eyewash <=10 sec unobstructed, 15 min continuous flush',
      ],
      decisionRules: [
        'Fire Classes: A=Wood/Paper, B=Flammable Liquids, C=Live Electrical (NO water!), D=Combustible Metals (NO water!), K=Cooking Oils.',
        'Forklifts (1910.178): Min age 18, pre-shift check, 3-yr re-eval; keep LOAD UPHILL on ramps; tip-over = seatbelt ON, stay IN, lean AWAY.',
        'Heat Stroke (confusion/slurred speech/collapse) = call 911 and RAPIDLY COOL immediately. Exits must remain UNLOCKED inside without keys.',
      ],
      references: unitReferences(5),
    },
  ];

  const glossary = [
    { term: 'General Duty Clause — Section 5(a)(1)', domainId: OSHA_UNITS[0].id, definition: 'OSH Act mandate requiring employers to keep workplaces free from recognized serious hazards even where no specific CFR rule exists.' },
    { term: 'Section 11(c) Whistleblower Protection', domainId: OSHA_UNITS[0].id, definition: 'Statutory bar against employer retaliation for reporting injuries or hazards; workers have 30 calendar days to file an OSHA complaint.' },
    { term: 'Imminent Danger', domainId: OSHA_UNITS[0].id, definition: 'Any workplace condition reasonably expected to cause death or serious physical harm immediately; OSHA\'s #1 inspection priority.' },
    { term: 'Willful Violation', domainId: OSHA_UNITS[0].id, definition: 'OSHA\'s highest-penalty citation category issued when an employer acts with intentional disregard or plain indifference to worker safety.' },
    { term: 'TRIR (Total Recordable Incident Rate)', domainId: OSHA_UNITS[0].id, definition: 'Standardized safety benchmark calculated as (Total Recordable Cases × 200,000) / Total Employee Hours Worked.' },
    { term: 'DART Rate', domainId: OSHA_UNITS[0].id, definition: 'Injury severity metric counting cases involving Days Away, Restricted duty, or job Transfer per 200,000 employee hours worked.' },
    { term: 'Hierarchy of Controls', domainId: OSHA_UNITS[0].id, definition: 'Five-tier hazard-control framework ranked most to least effective: Elimination, Substitution, Engineering, Administrative, and PPE.' },
    { term: 'Competent Person', domainId: OSHA_UNITS[0].id, definition: 'Individual capable of identifying existing and predictable hazards who ALSO holds employer authority to take prompt corrective action.' },
    { term: 'Qualified Person', domainId: OSHA_UNITS[0].id, definition: 'Professional holding a recognized degree, certificate, or extensive experience capable of designing engineered safety systems (e.g., >20 ft shoring).' },
    { term: 'Personal Fall Arrest System (PFAS)', domainId: OSHA_UNITS[1].id, definition: 'Full-body harness, shock-absorbing lanyard/SRL, and 5,000-lb anchorage capping fall arrest force at 1,800 lbs and requiring ~18.5 ft clearance.' },
    { term: '4:1 Ladder Ratio', domainId: OSHA_UNITS[1].id, definition: 'OSHA non-self-supporting extension ladder angle rule setting base setback at 1/4 of working height plus >=3 ft extension above landing.' },
    { term: 'Type C Soil', domainId: OSHA_UNITS[1].id, definition: 'Least stable granular, sandy, or submerged trench soil requiring 1.5:1 sloping (34°), shoring, or a trench box—never permitted to be benched.' },
    { term: 'Spoil Pile Setback (2 Feet)', domainId: OSHA_UNITS[1].id, definition: 'Mandatory minimum 2-foot horizontal distance separating excavated soil, tools, and equipment from the edge of any trench.' },
    { term: 'GFCI (Ground-Fault Circuit Interrupter)', domainId: OSHA_UNITS[1].id, definition: 'Fast-acting electrical safety device tripping in ~1/40 second at 4–6 mA current leakage to prevent fatal worker electrocution.' },
    { term: 'AEGCP (Assured Equipment Grounding)', domainId: OSHA_UNITS[1].id, definition: 'OSHA construction alternative to GFCIs requiring written quarterly continuity testing and color-coded inspection of all cords and receptacles.' },
    { term: 'Class E vs. Class C Hard Hat', domainId: OSHA_UNITS[2].id, definition: 'ANSI Z89.1 classes: Class E protects to 20,000 V electrical contact, Class G to 2,200 V, and Class C is conductive with 0 V protection.' },
    { term: 'Assigned Protection Factor (APF)', domainId: OSHA_UNITS[2].id, definition: 'Workplace respiratory protection level (N95/Half-Mask=10, Full-Face=50, SCBA=10,000) used to compute Maximum Use Concentration (APF × PEL).' },
    { term: 'IDLH Atmosphere', domainId: OSHA_UNITS[2].id, definition: 'Immediately Dangerous to Life or Health environment (including <19.5% O2) requiring positive-pressure SCBA or SAR with escape bottle.' },
    { term: '5-dB Noise Exchange Rate', domainId: OSHA_UNITS[2].id, definition: 'OSHA 1910.95 schedule halving allowable noise duration for every +5 dBA above 90 dBA (90=8h, 95=4h, 100=2h, 105=1h).' },
    { term: 'Standard Threshold Shift (STS)', domainId: OSHA_UNITS[2].id, definition: 'Average audiometric hearing loss of >=10 dB at 2000, 3000, and 4000 Hz in either ear compared with a worker\'s baseline audiogram.' },
    { term: 'Safety Data Sheet (16-Section SDS)', domainId: OSHA_UNITS[2].id, definition: 'Standardized GHS chemical reference detailing hazards, PPE, first aid, and firefighting—required to be accessible to workers on every shift.' },
    { term: 'Point of Operation', domainId: OSHA_UNITS[3].id, definition: 'Exact area on a machine where cutting, shaping, boring, or forming work is performed on stock—requiring physical or interlocked guarding.' },
    { term: 'Abrasive Wheel Ring Test', domainId: OSHA_UNITS[3].id, definition: 'Pre-mounting tap inspection with a non-metallic handle verifying an intact grinding wheel (clear ring) versus a cracked wheel (dull thud).' },
    { term: 'Lockout/Tagout (29 CFR 1910.147)', domainId: OSHA_UNITS[3].id, definition: 'Six-step hazardous-energy control procedure isolating machinery with personal locks ("One Person, One Lock") and verifying zero energy before service.' },
    { term: '4:1 Scaffold Tie-In Rule', domainId: OSHA_UNITS[3].id, definition: 'OSHA 1926.451 rule requiring supported scaffolds taller than 4 times their minimum base width to be tied, guyed, or braced against tipping.' },
    { term: 'Permit-Required Confined Space (PRCS)', domainId: OSHA_UNITS[3].id, definition: 'Confined space with hazardous air, engulfment, entrapment, or serious hazard requiring atmospheric test (O2->LEL->Toxic), permit, and outside Attendant.' },
    { term: 'Fire Classes A, B, C, D & K', domainId: OSHA_UNITS[4].id, definition: 'Fuel classification matching extinguishers: A=wood/paper, B=liquids, C=energized electrical, D=combustible metals, and K=commercial cooking oils.' },
    { term: 'Forklift Stability Triangle', domainId: OSHA_UNITS[4].id, definition: 'Three-point suspension zone (two front wheels + rear steering pivot) inside which the combined truck/load center of gravity must stay to prevent tip-overs.' },
    { term: 'Heat Acclimatization (20% Rule)', domainId: OSHA_UNITS[4].id, definition: 'Gradual 5-day heat-exposure ramp starting new/returning workers at 20% workload on Day 1 and adding <=20% daily to prevent heat stroke.' },
    { term: 'Emergency Action Plan (29 CFR 1910.38)', domainId: OSHA_UNITS[4].id, definition: 'Required written workplace evacuation plan (>10 employees) specifying alarms, exit routes, critical shutdowns, and post-evacuation headcount.' },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'osha-play-1',
      domainId: OSHA_UNITS[0].id,
      title: 'Fixing Recordkeeping & Reporting Mix-Ups (8h vs. 24h & Small-Employer Scope)',
      misconception: 'Assuming small shops (<=10 employees) are exempt from reporting amputations/hospitalizations, or waiting 24 hours to report a workplace fatality.',
      correction: 'ALL employers regardless of size must report fatalities within 8 hours and inpatient hospitalizations, amputations, or eye losses within 24 hours. Only routine Form 300 logs exempt <=10-worker or low-hazard establishments.',
      practiceDrill: 'Audit 5 incident vignettes and classify each by reporting deadline (8h vs. 24h vs. log-only vs. first-aid non-recordable) plus TRIR/DART impact.',
      references: unitReferences(1),
    },
    {
      id: 'osha-play-2',
      domainId: OSHA_UNITS[1].id,
      title: 'Preventing Fatal PFAS Fall-Clearance Underestimation',
      misconception: 'Assuming a 6-ft shock-absorbing lanyard stops a worker within 6 feet of the roof edge.',
      correction: 'Always sum all four terms: Lanyard (6 ft) + Deceleration Pack (3.5 ft) + Worker Height to D-Ring (5–6 ft) + Safety Factor (2–3 ft) = 17.5–18.5 ft! At 12 ft elevation, use a Self-Retracting Lifeline (SRL) or guardrails instead.',
      practiceDrill: 'Calculate exact PFAS total clearance across four platform heights and decide when a standard 6-ft lanyard fails and requires an SRL.',
      references: unitReferences(2),
    },
    {
      id: 'osha-play-3',
      domainId: OSHA_UNITS[1].id,
      title: 'Mastering Trench Soil Slopes (A/B/C) & The Type C No-Benching Rule',
      misconception: 'Benching sandy/disturbed Type C soil or treating previously excavated backfill as Type A clay.',
      correction: 'Previously disturbed soil can NEVER be Type A, and Type C soil (1.5:1 = 34°) can NEVER be benched! Always verify 4 ft egress (<=25 ft travel), 5 ft protective system, 2 ft spoil setback, and >20 ft PE design.',
      practiceDrill: 'Compute surface top widths for 8-ft and 12-ft deep trenches across Soil Types A (0.75:1), B (1:1), and C (1.5:1).',
      references: unitReferences(2),
    },
    {
      id: 'osha-play-4',
      domainId: OSHA_UNITS[2].id,
      title: 'Eliminating Respiratory IDLH & Noise 5-dB Exchange Errors',
      misconception: 'Using an N95/APR cartridge respirator in <19.5% oxygen air or applying a 3-dB exchange rate on OSHA noise compliance math.',
      correction: 'Air-Purifying Respirators add ZERO oxygen and are strictly forbidden in IDLH or <19.5% O2 environments (use positive-pressure SCBA). OSHA Table G-16 legally uses a 5-dB exchange rate starting at 90 dBA = 8 hours.',
      practiceDrill: 'Run mixed-exposure daily noise doses (sum C/T × 100) and match respirator APFs/MUCs to atmospheric hazard data.',
      references: unitReferences(3),
    },
    {
      id: 'osha-play-5',
      domainId: OSHA_UNITS[3].id,
      title: 'LOTO Zero-Energy Verification & Sling-Angle Tension Traps',
      misconception: 'Relying on an E-stop push button for maintenance LOTO, or assuming a 30° two-leg sling cuts load weight in half per leg.',
      correction: 'Control circuits/E-stops are NEVER LOTO—lock the main disconnect and perform the "Try" verification test! And at a 30° sling angle, T = W/(2·sin 30°) = 1.0 × W, meaning EACH leg carries 100% of the full load weight.',
      practiceDrill: 'Compute two-leg sling tensions at 90°, 60°, 45°, and 30° and walk through all 6 LOTO isolation/verification steps.',
      references: unitReferences(4),
    },
    {
      id: 'osha-play-6',
      domainId: OSHA_UNITS[4].id,
      title: 'Confined-Space Rescue & Forklift Tip-Over Reflex Reversal',
      misconception: 'Having a confined-space Attendant climb down to save an unconscious coworker, or jumping out of a tipping sit-down forklift.',
      correction: 'Over 60% of confined-space deaths are untrained rescuers—Attendants MUST stay outside and use non-entry retrieval! During a sit-down forklift tip-over, STAY SEATED with seatbelt fastened and lean away from the fall.',
      practiceDrill: 'Drill emergency responses for confined-space collapse, forklift ramp/tip-over, Class C/D fires, and Heat Stroke 911 cooling.',
      references: unitReferences(5),
    },
  ];

  // Exact 4 unscored OSHA 30 Supervisor & Job-Site Safety Workshops specified in #387 (all unique arrays!)
  const constructedResponseWorkshops = [
    {
      id: 'osha-ws-1',
      domainId: OSHA_UNITS[0].id,
      title: 'Job Hazard Analysis & Hierarchy of Controls Audit',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'A commercial masonry crew is dry-cutting concrete blocks on an elevated 12-foot scaffold near an energized overhead distribution line while laborers below handle pallets without toeboards or hard hats. Conduct a Job Hazard Analysis (JHA) and rebuild the work plan using the NIOSH/OSHA Hierarchy of Controls.',
      taskParts: [
        'Break the concrete-block cutting and material-hoisting sequence into 4 distinct JHA job steps with specific OSHA CFR hazards.',
        'Prescribe at least one Elimination or Substitution measure and two Engineering Controls (silica wet-cutting/vacuum, guardrails/toeboards) before invoking Administrative rules or PPE.',
        'Specify the exact authority and shift responsibilities of the site Competent Person versus Qualified Person for this operation.',
      ],
      planningFrame: [
        'List each task step sequentially: staging blocks, energizing saw, cutting masonry, and clearing debris.',
        'Map every hazard (silica >50 µg/m³, 12-ft scaffold fall, struck-by falling bricks, overhead electrical clearance) from Top to Bottom of the Hierarchy.',
        'Confirm employer PPE payment obligations and stop-work authority under OSHA multi-employer rules.',
      ],
      successCriteria: [
        'Correctly places silica wet-cutting/HEPA vacuum and 10-ft scaffold guardrails/toeboards in Engineering Controls ahead of N95s and hard hats.',
        'Cites accurate thresholds: 10-ft scaffold fall rule, 50 µg/m³ silica PEL (25 µg/m³ AL), 3.5-in toeboard, and 10-ft overhead line clearance.',
        'Distinguishes Competent Person stop-work/inspection authority from Qualified Person engineering design credentials.',
      ],
      sampleOutline: [
        'Step 1 (Elimination/Substitution): Order pre-cut specialty blocks off-site to eliminate 70% of on-scaffold cutting.',
        'Step 2 (Engineering): Switch to Table 1 wet-feed masonry saw, install 42±3 in guardrails + 3.5-in toeboards + debris netting on the 12-ft scaffold, and verify >=10 ft line clearance.',
        'Step 3 (Administrative & PPE): Barricade lower drop zone, rotate crew under JHA briefing, and supply employer-paid Z87+ eye protection, Class E/G hard hats, and fit-tested respirators if required.',
      ],
      commonPitfalls: [
        'Jumping straight to N95 dust masks and hard hats (PPE) without first implementing Table 1 wet-cutting and scaffold guardrails.',
        'Applying the 6-ft construction fall height instead of the 10-ft scaffold fall trigger, or forgetting base plates and mudsills.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'osha-ws-2',
      domainId: OSHA_UNITS[1].id,
      title: 'Focus Four Fall-Clearance, Trenching & LOTO Inspection Plan',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 30,
      prompt: 'During a municipal water-plant expansion, crews must (A) work on an open 14-ft steel platform using PFAS, (B) install pipe inside a 9-ft-deep, 4-ft-wide trench in sandy Type C soil after overnight rain, and (C) replace a jammed conveyor gearbox powered by a 480V motor and hydraulic accumulator. Build a unified Focus Four & LOTO inspection plan.',
      taskParts: [
        'Evaluate whether a standard 6-ft shock-absorbing lanyard provides sufficient PFAS clearance at 14 feet and specify the compliant fall-protection solution.',
        'Calculate the required Type C trench surface top width (or protective alternative), egress ladder spacing, spoil setback, and post-rain inspection steps.',
        'Write the exact 6-step Lockout/Tagout isolation and verification protocol for the 480V electric + hydraulic conveyor crew of three technicians.',
      ],
      planningFrame: [
        'Run PFAS clearance math: 6 + 3.5 + 6 + 3 = 18.5 ft > 14 ft available -> switch to SRL or 42±3 in guardrail system.',
        'Run Type C trench math: 4 + 2 × 9 × 1.5 = 31 ft top width (NO benching in Type C!) or use a trench box + ladder <=25 ft + spoil >=2 ft back.',
        'Map dual-energy LOTO (electrical disconnect + hydraulic bleed/block) with 3 personal locks on a group hasp and zero-energy "Try" check.',
      ],
      successCriteria: [
        'Proves mathematically why a 6-ft shock-absorbing lanyard fails at 14 ft (needs ~18.5 ft) and prescribes an SRL or guardrail with 5,000-lb anchorage.',
        'Correctly calculates 31 ft Type C top width (1.5:1), explicitly bans benching Type C soil, and enforces 2-ft spoil setback + <=25-ft ladder travel + post-rain Competent Person check.',
        'Applies all 6 LOTO steps including bleeding hydraulic stored energy, "One Person, One Lock" group hasp, and verifying Zero Energy State (never E-stop!).',
      ],
      sampleOutline: [
        'Part A (Falls): 18.5 ft PFAS demand exceeds 14 ft platform height -> install 42±3 in guardrails (200 lb top rail) or overhead Self-Retracting Lifeline anchored to 5,000-lb beam.',
        'Part B (Trenching): Competent Person inspects after rain and pumps water; slope Type C at 1.5:1 (31 ft top width) or install engineered trench box; keep spoil >=2 ft back and ladder within 25 ft.',
        'Part C (LOTO): Notify affected operators, shut down normally, lock 480V disconnect AND bleed/lock hydraulic accumulator using 3 personal locks on a group hasp, then verify zero voltage and zero motion.',
      ],
      commonPitfalls: [
        'Allowing benching in sandy Type C soil or omitting post-rain Competent Person inspection and water-accumulation removal.',
        'Permitting one lead mechanic to place a single lock for a three-person crew or relying on the conveyor E-stop switch.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'osha-ws-3',
      domainId: OSHA_UNITS[2].id,
      title: 'GHS 16-Section SDS, Confined-Space Entry & PPE Matrix',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Two industrial coatings technicians must enter an underground solvent-storage tank to clean residual toluene sludge while operating a 95 dBA pneumatic scraper for 4 hours and a 100 dBA grinder for 1 hour. Design the GHS HazCom, atmospheric entry permit, respiratory/hearing protection, and rescue matrix.',
      taskParts: [
        'Verify the 6 mandatory GHS label elements and identify which sections of the 16-section SDS govern exposure limits/PPE (Section 8) and firefighting/first aid.',
        'Specify the mandatory outside atmospheric testing order, pass/fail numerical limits (O2, LEL, toxics), and why an APR cannot be used if oxygen drops to 18.4% or LEL hits 14%.',
        'Calculate the technicians\' combined OSHA 5-dB noise dose (%) and specify required Hearing Conservation, respiratory sequence, and non-entry rescue controls.',
      ],
      planningFrame: [
        'Check GHS label items (Product ID, Signal Word Danger/Warning, Hazard Statements, Pictograms, Precautionary Statements, Supplier) and shift-accessible SDS.',
        'Enforce PRCS order: 1. Oxygen (19.5%–23.5%), 2. LEL (<10%), 3. Toxics; continuous ventilation; outside Attendant + tripod winch.',
        'Calculate Noise Dose: (4 / 4) + (1 / 2) = 1.50 -> 150% dose (exceeds 100% PEL -> mandatory hearing protection + engineering controls + HCP!).',
      ],
      successCriteria: [
        'Lists all 6 GHS label elements accurately and cites SDS Section 2 (Hazards), Section 4 (First Aid), Section 5 (Fire), and Section 8 (Exposure/PPE).',
        'Enforces strict O2 -> LEL -> Toxic test sequence, halts entry at 18.4% O2 or 14% LEL, requires PLHCP medical clearance + annual fit test + SCBA for IDLH, and forbids Attendant entry.',
        'Computes 150% combined noise dose using OSHA Table G-16 (95 dBA = 4h, 100 dBA = 2h) and specifies mandatory hearing protection plus audiograms.',
      ],
      sampleOutline: [
        'HazCom Matrix: Verify solvent drum carries all 6 GHS elements ("Danger" flammable/toxic) and stage 16-section SDS (Sections 2, 4, 5, 8) at tank entry.',
        'PRCS Permit & Rescue: Test O2 first (must be 19.5%–23.5%), then LEL (<10%), then toluene/CO; purge/ventilate until safe or mandate SCBA if IDLH; station trained Attendant outside with tripod retrieval winch.',
        'Noise & PPE: 4h@95 dBA (100%) + 1h@100 dBA (50%) = 150% PEL violation -> switch to quieter electric/manual tools, require dual hearing protection, chemical gloves, Z87+ goggles, and PLHCP-cleared fit-tested respirators.',
      ],
      commonPitfalls: [
        'Testing LEL before Oxygen or letting technicians wear organic-vapor APR cartridges inside an 18.4% oxygen-deficient tank.',
        'Miscalculating combined noise dose with a 3-dB exchange rate instead of OSHA\'s legal 5-dB Table G-16 schedule.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'osha-ws-4',
      domainId: OSHA_UNITS[4].id,
      title: 'OSHA 300 Recordkeeping, TRIR/DART & Root-Cause Incident Report',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'A 120-employee metal-fabrication plant logged 250,000 total work hours last year with 4 OSHA recordable injuries (including 2 involving days away/restricted duty, 1 fingertip amputation on an unguarded press brake, and 1 minor cut treated solely with an adhesive bandage). During the audit, you also find a padlocked rear fire exit and a forklift operator who tipped a pallet driving forward down a ramp. Complete the regulatory reporting, TRIR/DART math, and root-cause corrective report.',
      taskParts: [
        'Classify each of the 5 events (4 recordables + 1 first-aid cut) for OSHA 300 logging and identify which event required mandatory 24-hour OSHA reporting.',
        'Compute the plant\'s exact TRIR and DART rates (250,000 hours) and outline OSHA Form 300A executive certification, posting dates (Feb 1–Apr 30), and 5-year retention.',
        'Document immediate corrective actions and root-cause engineering/training fixes for the unguarded press brake, padlocked exit door (1910.36), and forklift ramp incident (1910.178).',
      ],
      planningFrame: [
        'Separate first-aid adhesive bandage (NOT recordable!) from the 4 recordables; flag fingertip amputation as mandatory 24-hour OSHA report under 1904.39.',
        'Calculate TRIR = (4 × 200,000) / 250,000 = 3.20; DART = (2 × 200,000) / 250,000 = 1.60.',
        'Apply point-of-operation press guarding + LOTO, immediately unlock exit doors (no key, >=28 in wide), and mandate forklift refresher training (load uphill on ramps!).',
      ],
      successCriteria: [
        'Correctly excludes the first-aid bandage case from Form 300, flags the amputation as a 24-hour OSHA report, and notes Form 301 completion within 7 calendar days.',
        'Accurately computes TRIR = 3.20 and DART = 1.60 using the 200,000-hour base, citing Feb 1–Apr 30 Form 300A posting and 5-year retention.',
        'Prescribes immediate unlocking of 1910.36 fire exits, point-of-operation light curtains/two-hand press guards, and mandatory 1910.178 forklift refresher training.',
      ],
      sampleOutline: [
        'Reporting & Logging: Report fingertip amputation to OSHA within 24 hours; log 4 recordables on Form 300 and Form 301 within 7 days; exclude adhesive-bandage first-aid scrape; post executive-signed Form 300A Feb 1–Apr 30 and retain 5 years.',
        'Metrics: TRIR = (4 × 200,000) / 250,000 = 3.20; DART = (2 × 200,000) / 250,000 = 1.60.',
        'Root-Cause Fixes: Remove fire-exit padlock immediately (install alarmed panic bar opening outward without keys); retrofit press brake with point-of-operation light curtains; conduct mandatory 1910.178 forklift refresher enforcing reverse-downhill (load-uphill) ramp travel.',
      ],
      commonPitfalls: [
        'Adding the non-recordable adhesive-bandage scrape into TRIR (yielding an erroneous 4.00 instead of 3.20) or missing the 24-hour amputation report.',
        'Leaving the padlocked fire exit uncorrected until next week or prescribing only verbal warnings instead of 1910.178 refresher training.',
      ],
      references: unitReferences(5),
    },
  ];

  // 20 source-reviewed flashcards (1 per topic, back >= 80 chars, unique fronts & backs)
  const flashcardSpecs = [
    ['Section 5(a)(1) General Duty Clause vs. Section 11(c)', 'Section 5(a)(1) mandates workplaces free of recognized serious hazards even without a specific CFR rule; Section 11(c) gives workers 30 calendar days to report retaliation to OSHA.'],
    ['OSHA Inspection Priorities #1–#5 & Contest Deadline', 'Priorities: 1. Imminent Danger, 2. Fatalities/Severe, 3. Worker Complaints, 4. Programmed, 5. Follow-up. Employers have 15 working days to contest citations before OSHRC.'],
    ['8-Hour vs. 24-Hour Reporting & TRIR/DART Formula', 'ALL employers must report work-related fatalities within 8 hours and hospitalizations, amputations, or eye losses within 24 hours. TRIR/DART = (Cases × 200,000) / Total Hours Worked.'],
    ['Hierarchy of Controls & Competent vs. Qualified Person', 'Elimination > Substitution > Engineering > Administrative > PPE (LAST). A Competent Person spots hazards AND has stop-work/fix authority; a Qualified Person holds engineering design credentials.'],
    ['OSHA Four Fall Triggers, Guardrails & PFAS Clearance', 'Triggers: 4 ft GI, 6 ft Construction, 10 ft Scaffolds, 15 ft Steel. Top rail 42±3 in (200 lb); PFAS anchor 5,000 lb, max arrest 1,800 lb, total clearance ~18.5 ft; ladders 4:1 & 3 ft extension.'],
    ['Struck-By Controls & Compressed Air Cleaning Limit', 'Prevent falling/flying/swinging/rolling injuries via 3.5-in toeboards (50 lb), canopies, high-vis vests, barricaded swing radii, and compressed air reduced <30 psi with chip guarding.'],
    ['Trenching Core Numbers & Soil Slopes (Types A, B, C)', '4 ft = ladder (<=25 ft travel); 5 ft = protective system; 2 ft = spoil setback; >20 ft = PE design. Slopes: A=0.75:1, B=1:1, C=1.5:1 (NEVER bench Type C!). TopW = BotW + 2×D×Slope.'],
    ['GFCI vs. Circuit Breaker & Overhead Power Line Clearances', 'GFCIs trip in ~1/40 sec at 4–6 mA to protect PEOPLE from electrocution; panel breakers trip at 15–20 A to protect WIRES. Keep >=10 ft from overhead lines <=50 kV (20 ft cranes) and 36 in clear at panels.'],
    ['PPE Employer Payment Rule & Hard Hat Classes (E, G, C)', 'Employers must pay for required PPE (narrow exceptions for ordinary steel-toe boots/Rx glasses). Hard hats: Class E = 20,000 V, Class G = 2,200 V, Class C = Conductive (0 V protection!).'],
    ['Respiratory Protection Sequence (1910.134) & IDLH Rule', 'Follow strict order: PLHCP Medical Eval -> Annual Fit Test (no facial hair across seal!) -> Every-Use Seal Check. NEVER use Air-Purifying Respirators in IDLH or <19.5% O2 air — require positive-pressure SCBA!'],
    ['OSHA Noise Exposure (85/90 dBA) & 5-dB Exchange Table', '85 dBA TWA triggers Hearing Conservation Program (baseline audiogram <=6 mo, annual STS >=10 dB at 2/3/4 kHz); 90 dBA = 8-hr PEL. Every +5 dBA halves time: 95=4h, 100=2h, 105=1h, 110=0.5h.'],
    ['GHS 6 Shipped Label Elements, 16-Section SDS & Silica PEL', 'Labels require Product ID, Signal Word (Danger > Warning), Hazard Statements, Pictograms, Precautionary Statements, and Supplier ID. 16-section SDS accessible every shift; Silica PEL = 50 µg/m³ (AL 25).'],
    ['Machine Guarding & Bench Grinder Gaps (1910.215)', 'Guard point of operation, power transmission (<=7 ft), and in-running nip points. Bench grinders: Work Rest <= 1/8 in, Upper Tongue Guard <= 1/4 in, and perform a non-metallic Ring Test before mounting wheels.'],
    ['Lockout/Tagout (1910.147) 6 Steps & Group Lockout Rule', 'Notify -> Shutdown -> Isolate -> Apply Personal Lock ("One Person, One Lock") -> Release Stored Energy -> Verify Zero Energy ("Try"!). Push-button E-stops are NEVER LOTO; audit procedures annually.'],
    ['Scaffolds (10 ft/4x/4:1) & Two-Leg Sling Tension Formula', 'Scaffolds need fall protection at 10 ft, 4× load capacity, 4:1 height-to-base tie-ins, and mudsills/base plates. Two-leg sling tension T = W/(2·sin θ): at 30°, EACH leg carries 100% of total load W!'],
    ['Permit Confined Space Test Order & Atmospheric Limits', 'Test from outside in strict order: 1. Oxygen (19.5%–23.5%), 2. Flammables (<10% LEL), 3. Toxics (CO/H2S). Outside Attendant NEVER enters to rescue—activate non-entry tripod winch or trained SCBA team.'],
    ['Fire Classes (A–K), Extinguisher Travel & Hot Work Rules', 'A=wood (75 ft), B=liquids (50 ft), C=live electrical (NO water!), D=metals (NO water!), K=cooking oils (30 ft). Use PASS (Pull, Aim base, Squeeze, Sweep). Hot Work: 35-ft clear + >=30-min fire watch.'],
    ['Forklift Stability Triangle, Ramp Direction & 3-Yr Eval', 'Operators must be >=18, inspect pre-shift, and re-evaluate every 3 years (plus after near-misses). Keep LOAD UPHILL on ramps! During a sit-down tip-over: seatbelt ON, stay seated, grip wheel, lean away.'],
    ['Ergonomics Power Zone, Heat Acclimatization & Heat Stroke', 'Lift in the Power Zone (mid-thigh to mid-chest) using mechanical assists first. Follow Water, Rest, Shade + 20% Day-1 heat acclimatization. Confusion or slurred speech = HEAT STROKE -> 911 + RAPID COOLING!'],
    ['Emergency Action Plans (1910.38), Egress & Eyewash Rules', 'Written EAP required for >10 employees. Exits must be UNLOCKED inside without keys, >=28 in wide, >=7.5 ft ceiling, and never blocked. Corrosive eyewash/showers: <=10 sec unobstructed path, 15 min continuous flush.'],
  ];

  const flashcards = flashcardSpecs.map(([front, back], idx) => {
    const t = TOPIC_SPECS[idx];
    const unit = OSHA_UNITS[t.unit - 1];
    return {
      id: `osha-fc-${String(idx + 1).padStart(2, '0')}`,
      domainId: unit.id,
      unitId: unit.id,
      topicId: t.id,
      front,
      back,
      reviewStatus: 'source-reviewed-editorial-pass',
      references: unitReferences(t.unit),
    };
  });

  const memoryAids = [
    {
      id: 'osha-aid-1',
      domainId: OSHA_UNITS[0].id,
      title: 'E-S-E-A-P & "8-24-30-15-5" OSHA Management Numbers',
      mnemonic: 'E-S-E-A-P (Elimination, Substitution, Engineering, Admin, PPE-LAST); 8h Death / 24h Hospital-Amp-Eye / 30d 11(c) / 15wd Contest / 5yr Logs!',
      explanation: 'Locks in both the Hierarchy of Controls priority order and every core OSHA administrative reporting, contesting, and recordkeeping deadline.',
      references: unitReferences(1),
    },
    {
      id: 'osha-aid-2',
      domainId: OSHA_UNITS[1].id,
      title: 'Focus Four Magic Numbers: "4-6-10-15" Falls & "4-5-25-2" Trenches',
      mnemonic: 'Falls = 4(GI)-6(Const)-10(Scaff)-15(Steel); Trenches = 4(Ladder)-5(Protect)-25(Travel)-2(Spoil) | Slopes A=0.75, B=1, C=1.5!',
      explanation: 'Instant recall for every OSHA fall-protection trigger height and trenching regulatory dimension without mixing up 4 ft, 5 ft, and 6 ft thresholds.',
      references: unitReferences(2),
    },
    {
      id: 'osha-aid-3',
      domainId: OSHA_UNITS[2].id,
      title: 'Hard Hats "E-G-C", Respirator "M-F-S" & Noise "90=8, +5 Halves"',
      mnemonic: 'E(20kV)-G(2.2kV)-C(Conductive=0V); Respirator M(Med Eval)-F(Fit Test)-S(Seal Check); Noise 90=8h, 95=4h, 100=2h, 105=1h!',
      explanation: 'Eliminates hard-hat electrical class reversals, respirator compliance sequencing errors, and OSHA Table G-16 noise duration mistakes.',
      references: unitReferences(3),
    },
    {
      id: 'osha-aid-4',
      domainId: OSHA_UNITS[3].id,
      title: 'Grinder "1/8 Plate, 1/4 Top", LOTO "Try!" & Confined "O-L-T"',
      mnemonic: 'Grinder = 1/8" Work Rest / 1/4" Tongue; LOTO = Personal Lock + TRY Zero Energy; Confined Test = O2(19.5–23.5) -> LEL(<10%) -> Toxics!',
      explanation: 'Keeps grinder clearances, LOTO verification, and confined-space atmospheric test sequencing exact under exam time pressure.',
      references: unitReferences(4),
    },
    {
      id: 'osha-aid-5',
      domainId: OSHA_UNITS[4].id,
      title: 'Fire "A-B-C-D-K / PASS", Forklift "Load Uphill" & Heat "Confusion = 911"',
      mnemonic: 'A(Ash 75ft)-B(Boil 50ft)-C(Current)-D(Ding/Metal)-K(Kitchen 30ft); Forklift Load UPHILL & Stay IN Tip-Over; Heat Confusion = 911 + COOL!',
      explanation: 'Prevents deadly water-on-Class-C/D mistakes, forklift ramp tip-overs, and delayed emergency treatment for Heat Stroke.',
      references: unitReferences(5),
    },
  ];

  // 20 Topic Diagnostic Routes
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t) => {
    const unit = OSHA_UNITS[t.unit - 1];
    const ch = chapters[t.unit - 1];
    const sec = ch.sections[t.sec];
    const matchingItems = items.filter((it) => it.topicIds.includes(t.id));
    return {
      id: `osha-route-${t.id.replace('.', '-')}`,
      topicId: t.id,
      domainId: unit.id,
      unitId: unit.id,
      chapterId: ch.id,
      sectionId: sec.id,
      label: `Topic ${t.id}: ${t.label}`,
      itemIds: matchingItems.map((it) => it.id),
      recommendedMinutes: 15,
    };
  });

  // 10 Study Session Plans
  const studySessionPlans = [];
  for (let i = 0; i < 10; i += 1) {
    const uIdx = Math.floor(i / 2);
    const ch = chapters[uIdx];
    const secStart = (i % 2) * 2;
    const targetSecs = ch.sections.slice(secStart, secStart + 2);
    const secIds = new Set(targetSecs.map((s) => s.id));
    const sessItems = items.filter((it) => secIds.has(it.learningSectionId)).slice(0, 15);
    studySessionPlans.push({
      id: `osha-session-${String(i + 1).padStart(2, '0')}`,
      title: `Session ${i + 1}: ${ch.shortTitle} — ${targetSecs.map((s) => s.heading.split(' ')[0]).join(' & ')}`,
      domainId: ch.domainId,
      chapterIds: [ch.id],
      sectionIds: targetSecs.map((s) => s.id),
      itemIds: sessItems.map((it) => it.id),
      estimatedMinutes: 35,
    });
  }

  // 5 Spaced Review Plans (1 per domain)
  const spacedReviewPlans = OSHA_UNITS.map((u, idx) => ({
    id: `osha-spaced-d${u.unitNumber}`,
    domainId: u.id,
    unitId: u.id,
    title: `Domain ${u.unitNumber} Spaced Safety Mastery: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    chapterIds: [chapters[idx].id],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    itemIds: items.filter((it) => it.domainId === u.id).slice(0, 20).map((it) => it.id),
  }));

  // 5 Unit Review Routes
  const unitReviewRoutes = OSHA_UNITS.map((u, idx) => ({
    id: `osha-unit-route-${u.unitNumber}`,
    domainId: u.id,
    unitId: u.id,
    title: `Domain ${u.unitNumber} Comprehensive Review: ${u.shortLabel}`,
    chapterId: chapters[idx].id,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  // 3 Review Ladders
  const reviewLadders = [
    {
      id: 'osha-ladder-foundations',
      title: 'Ladder 1: Core OSHA Standards, Rights & Threshold Recall',
      difficultyFilter: 'foundational',
      itemIds: items.filter((it) => it.difficulty === 'foundational').slice(0, 45).map((it) => it.id),
      estimatedMinutes: 45,
    },
    {
      id: 'osha-ladder-engineering',
      title: 'Ladder 2: Safety Engineering Math (PFAS, Trenches, Noise, Slings & TRIR)',
      difficultyFilter: 'moderate',
      itemIds: items.filter((it) => it.difficulty === 'moderate').slice(0, 60).map((it) => it.id),
      estimatedMinutes: 65,
    },
    {
      id: 'osha-ladder-supervisor',
      title: 'Ladder 3: Multi-Hazard Job-Site Inspection & Supervisor Mastery',
      difficultyFilter: 'all',
      itemIds: items.filter((_, idx) => idx % 4 === 0).slice(0, 75).map((it) => it.id),
      estimatedMinutes: 90,
    },
  ];

  // 3 Timed Practice Forms (75 items each, proportional to 50/85/55/60/50)
  const byDomain = OSHA_UNITS.map((u) => items.filter((it) => it.domainId === u.id));
  const formQuotas = [13, 21, 14, 15, 12]; // 13+21+14+15+12 = 75 items per form
  const practiceForms = [0, 1, 2].map((formIdx) => {
    const formItemIds = [];
    byDomain.forEach((dItems, dIdx) => {
      const q = formQuotas[dIdx];
      const start = (formIdx * q) % dItems.length;
      for (let k = 0; k < q; k += 1) {
        formItemIds.push(dItems[(start + k) % dItems.length].id);
      }
    });
    return {
      id: `osha-form-${formIdx + 1}`,
      title: `Timed OSHA 30 Practice Exam Form ${formIdx + 1} (75 Items)`,
      officialExam: false,
      itemCount: formItemIds.length,
      timeLimitMinutes: 90,
      itemIds: formItemIds,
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

module.exports = { buildOshaStudyLayers };
