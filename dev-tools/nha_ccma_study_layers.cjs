'use strict';

// Study layers for NHA CCMA Native Learning Library (canonical ap-native Hub schema):
// 5 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored NHA CCMA Clinical & Office Workflow Workshops (100% unique fields),
// 20 source-reviewed flashcards (back >= 80c, reviewStatus: 'source-reviewed-editorial-pass'),
// 5 memoryAids, 20 topicDiagnosticRoutes, 10 studySessionPlans, 5 spacedReviewPlans,
// 5 unitReviewRoutes, 3 reviewLadders, 3 timed 150-item practiceForms.

const { CCMA_UNITS, TOPIC_SPECS, unitReferences } = require('./nha_ccma_blueprint.cjs');

function chId(unitNum) {
  return `ccma-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return CCMA_UNITS[unitNum - 1].id;
}

function buildCcmaStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (5 — 1 per chapter)
  const quickReference = [
    {
      id: 'ccma-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Foundational & A&P Quick Reference: Suffixes, Planes, Conversions & Prevention',
      formulas: [
        'Weight & Metric: kg = lb / 2.2 (kg is smaller!) | 1 g = 1,000 mg | 1 mg = 1,000 mcg | 1 tsp = 5 mL | 1 tbsp = 15 mL | 1 fl oz = 30 mL.',
        'Macros & Vitamins: Carb = 4 kcal/g, Protein = 4 kcal/g, Fat = 9 kcal/g | Fat-Soluble = A, D, E, K | Water-Soluble = B-complex & C.',
      ],
      decisionRules: [
        'Suffixes: -ectomy (remove), -otomy (incise), -ostomy (permanent stoma), -itis (inflammation), -scopy (visual exam).',
        'Prevention: Primary (vaccines/lifestyle), Secondary (early screening: mammogram/Pap/colonoscopy), Tertiary (rehab/chronic complication control).',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ccma-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Clinical Patient Care Quick Reference: AHA BP, BMI, OSHA, Autoclave & Injections',
      formulas: [
        'BMI = kg / m² = (703 × lb) / in² (Normal 18.5–24.9 | Overweight 25–29.9 | Obese >= 30) | BP Cuff Bladder: 40% width / 80% length.',
        'Steam Autoclave: 121°C (250°F), 15 psi, 15–30 min + weekly Geobacillus biological spore indicator strip (ONLY true proof of sterility!).',
      ],
      decisionRules: [
        'AHA BP: Normal <120/<80; Elev 120–129/<80; Stage 1 130–139/80–89; Stage 2 >=140/90. Cuff too small = falsely HIGH; too large = falsely LOW.',
        'PPE Don: Gown-Mask-Goggles-Gloves; Doff: Gloves-Goggles-Gown-Mask (Soap/water for C. diff!). IM=90°, SubQ=45°, ID=10–15° (PPD induration mm at 48–72h).',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ccma-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Phlebotomy Quick Reference: CLSI Order of Draw, Capillary Depth & Special Handling',
      formulas: [
        'Venipuncture Order: 1. Blood Cultures (8–10) -> 2. Light Blue 9:1 FULL (3–4) -> 3. Red/SST (5, clot 30m) -> 4. Green -> 5. Lavender -> 6. Gray (8–10).',
        'Limits: Tourniquet 3–4 in above <= 1 min | Angle 15–30° bevel UP | Infant heel <= 2.0 mm medial/lateral | DOT drug screen 90–100°F within 4 min.',
      ],
      decisionRules: [
        'Veins: 1st Median Cubital -> 2nd Cephalic -> 3rd Basilic; Capillary Microtainer flips LAVENDER (EDTA) FIRST after blood gas; wipe 1st drop!',
        'Special Handling: Chill on ice (ammonia, lactate, ABG); Light-protect foil (bilirubin); 37°C warm (cold agglutinins); 24-hr urine = discard 1st, keep last.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ccma-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: '12-Lead ECG Quick Reference: V1–V6 Landmarks, Grid Math & 4 Artifacts',
      formulas: [
        'Calibration: 25 mm/s speed, 10 mm/mV gain | 1 small box = 0.04 s, 1 large box = 0.20 s | PR = 0.12–0.20 s (3–5 sm) | QRS < 0.12 s (< 3 sm).',
        'Heart Rate: Regular = 300 / large boxes OR 1,500 / small boxes | Irregular (AFib) = QRS in 6 seconds (30 large boxes) × 10 | APMHR = 220 − age.',
      ],
      decisionRules: [
        '10 Electrodes = 12 Leads; RL = Ground; V1/V2 = 4th ICS R/L sternal; V4 = 5th ICS L MCL (BEFORE V3!); V3 = mid V2–V4; V5 = L AAL; V6 = L MAL (UNDER breast).',
        'Artifacts: Somatic (jagged) -> blanket/relax; Wandering (drift) -> wipe lotion/fresh gel; 60-Hz AC (uniform fuzz) -> unplug/ground; Flat -> check patient & wire.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ccma-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Coordination, Law & Admin Quick Reference: HIPAA, SOAP, Scheduling & Coding',
      formulas: [
        'Patient OOP = Remaining Unmet Deductible + [Coinsurance % × (Allowed − Deductible)] | Contractual Write-Off = Billed − Contracted Allowed.',
        'Net Collection Rate = (Payments Collected / Net Collectible Charges) × 100 | HIPAA Breach Notice <= 60 days | Record Access <= 30 days.',
      ],
      decisionRules: [
        'LEP = Certified medical interpreter (NEVER minor child!), speak directly TO patient; Provider explains Informed Consent (MA witnesses only); SBAR escalation.',
        'Coding: ICD-10-CM (diagnosis WHY) + CPT (5-digit procedure WHAT) + HCPCS Level II (DME/J-drugs); signed Medicare ABN BEFORE non-covered Part B tests.',
      ],
      references: unitReferences(5),
    },
  ];

  // 2. Glossary (30 terms)
  const glossarySpecs = [
    [1, 'Anatomical Planes (Sagittal/Coronal/Transverse)', 'Standard directional body planes dividing left/right (sagittal), anterior/posterior (coronal/frontal), and superior/inferior (transverse).'],
    [1, 'Proximal vs. Distal', 'Limb directional terms measuring distance from trunk attachment: proximal is closer to shoulder/hip; distal is farther away.'],
    [1, 'Autoclave Sterilization', 'Pressurized saturated steam sterilizer operating at 121°C (250°F) and 15 psi for 15–30 minutes to destroy all microbes and bacterial spores.'],
    [2, 'Biological Spore Indicator', 'Weekly test strip/ampule containing Geobacillus stearothermophilus spores incubated after autoclaving to prove genuine endospore destruction.'],
    [2, 'Body Mass Index (BMI)', 'Anthropometric ratio calculated as kg/m² or (703 × lb)/in² to classify underweight (<18.5), normal (18.5–24.9), overweight (25–29.9), and obese (>=30).'],
    [2, 'Orthostatic Hypotension', 'Postural blood pressure drop >= 20 mmHg systolic or >= 10 mmHg diastolic (often with HR rise >= 20 bpm) upon moving from supine to standing.'],
    [2, 'Sims\' Position', 'Left lateral recumbent exam position with the right knee sharply flexed toward the chest, used for rectal examinations and enemas.'],
    [2, 'Lithotomy Position', 'Supine examination position with hips at the table edge and feet supported in stirrups for gynecologic pelvic and Pap smear exams.'],
    [2, 'CLIA-Waived Test', 'Simple, low-risk point-of-care clinic diagnostic assay (urine dipstick, glucose, rapid strep, urine hCG) requiring strict QC compliance.'],
    [2, 'Induration (PPD Read)', 'Firm, palpable raised skin swelling measured in millimeters 48–72 hours after a Mantoux tuberculin test (never measure flat redness).'],
    [3, 'Median Cubital Vein', 'First-choice antecubital venipuncture vein that is large, well-anchored, least painful, and safely separated from brachial artery and median nerve.'],
    [3, 'CLSI Order of Draw', 'Standardized venipuncture tube sequence (Blood Cultures -> Light Blue -> Red/SST -> Green -> Lavender -> Gray) preventing additive carryover.'],
    [3, 'Sodium Citrate (Light Blue Tube)', 'Reversible calcium-binding anticoagulant requiring an exact 9:1 full fill and 3–4 gentle inversions for PT/INR, aPTT, and D-dimer testing.'],
    [3, 'Potassium EDTA (Lavender Tube)', 'Calcium-chelating hematology anticoagulant preserving cell morphology for CBC/A1C; carryover into chemistry tubes spikes K+ and drops Ca²+.'],
    [3, 'Hemolysis', 'Rupture of red blood cells releasing intracellular potassium and hemoglobin into serum/plasma, caused by wet alcohol, vigorous shaking, or milking.'],
    [3, 'Hemoconcentration', 'Elevated blood cell and protein concentration caused by leaving a venipuncture tourniquet tightened longer than 1 minute.'],
    [3, 'Chain of Custody (CCF)', 'Unbroken legal forensic documentation trail tracking donor ID, 90°F–100°F urine temperature within 4 minutes, tamper seals, and every handler.'],
    [4, 'Sinoatrial (SA) Node', 'Primary natural cardiac pacemaker in the right atrium firing at 60–100 bpm to initiate atrial depolarization (P wave).'],
    [4, 'Einthoven\'s Triangle', 'Electrical triangle formed by RA, LA, and LL limb electrodes generating standard bipolar Leads I, II, and III on a 12-lead ECG.'],
    [4, 'PR Interval', 'ECG duration from start of P wave to start of QRS representing atrial depolarization and AV nodal delay (normal 0.12–0.20 s / 3–5 small boxes).'],
    [4, 'QRS Complex', 'ECG waveform representing rapid ventricular depolarization; normal adult duration is strictly less than 0.12 seconds (< 3 small boxes).'],
    [4, 'Somatic Tremor Artifact', 'Irregular, jagged ECG baseline spikes caused by shivering, anxiety, or Parkinson muscle movement; resolved by warming and relaxing the patient.'],
    [4, '60-Hz AC Electrical Interference', 'Uniform, thick, evenly spaced fuzzy ECG artifact caused by nearby alternating-current wiring, motorized beds, cell phones, or poor RL grounding.'],
    [4, 'Wandering Baseline', 'Slow vertical ECG baseline drift caused by skin lotion/oil, dried electrode gel, loose tabs, or deep chest respiration.'],
    [4, 'Holter Monitor', 'Portable 24–48 hour ambulatory ECG recorder paired with a symptom/activity diary; patients avoid showering, swimming, and electric blankets.'],
    [5, 'SBAR Clinical Handoff', 'Structured clinical escalation tool organizing Situation, Background, Assessment (objective vitals/observations), and Recommendation.'],
    [5, 'Informed Consent', 'Legal agreement obtained ONLY after the performing provider explains procedure risks, benefits, and alternatives; MA may witness signature.'],
    [5, 'SOAP Charting Note', 'Structured documentation organizing Subjective patient quotes, Objective measurable vitals/labs, Assessment (provider diagnosis), and Plan.'],
    [5, 'ICD-10-CM / CPT / HCPCS Triad', 'Outpatient medical necessity coding: ICD-10-CM (alphanumeric diagnosis WHY), CPT (5-digit procedure WHAT), HCPCS Level II (DME/J-code injectables).'],
    [5, 'Advance Beneficiary Notice (ABN)', 'Written Original Medicare notice signed BEFORE a potentially non-covered Part B service, acknowledging patient financial responsibility if denied.'],
  ];
  const glossary = glossarySpecs.map(([u, term, definition], idx) => ({
    id: `ccma-gl-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    term,
    definition,
    references: unitReferences(u),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ccma-play-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Eliminating Medical Terminology, Conversion & Prevention-Level Mix-Ups',
      misconception: 'Swapping -otomy/-ostomy, multiplying pounds by 2.2 instead of dividing, or labeling screening mammograms as Primary prevention.',
      diagnosticSignal: 'Missed Chapter 1 items involving directional terms, lb-to-kg dosing math, fat-soluble ADEK vitamins, or prevention tiers.',
      remediationSteps: [
        'Dissect terms right-to-left (-ectomy remove, -otomy incise, -ostomy stoma) and anchor Proximal = closer to torso vs. Distal = farther away.',
        'Always DIVIDE pounds by 2.2 to obtain kilograms (verify kg is smaller than lb!) and use Desired / Have × Vehicle for oral/IM liquid math.',
        'Separate prevention tiers cleanly: Primary = vaccines/before disease; Secondary = early screening (mammogram/Pap/BP); Tertiary = rehab after diagnosis.',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(1)).slice(0, 6).map((i) => i.id),
      references: unitReferences(1),
    },
    {
      id: 'ccma-play-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Fixing AHA Blood Pressure Cuff Errors, Positioning & Autoclave Sterility Traps',
      misconception: 'Reversing small- vs. large-cuff BP distortion, trusting chemical tape alone for sterilization, or using alcohol rub for C. diff.',
      diagnosticSignal: 'Missed Chapter 2 items on AHA BP categories, BMI math, exam positions, PPE sequence, autoclave QA, or injection angles.',
      remediationSteps: [
        'Lock cuff physics: Too Small bladder = Falsely HIGH BP; Too Large = Falsely LOW; never take BP on an AV fistula or mastectomy/lymphedema arm.',
        'Drill CDC PPE order (Don: Gown-Mask-Goggles-Gloves; Doff: Gloves-Goggles-Gown-Mask), soap/water for C. diff, and N95 + neg pressure for TB/Measles/Varicella.',
        'Remember autoclave parameters (121°C / 250°F, 15 psi, weekly biological spore strip) and PPD reading (firm INDURATION in mm at 48–72 hours).',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(2)).slice(0, 6).map((i) => i.id),
      references: unitReferences(2),
    },
    {
      id: 'ccma-play-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Zero-Carryover Venipuncture Order of Draw & Butterfly Citrate Safeguards',
      misconception: 'Drawing Lavender EDTA ahead of chemistry tubes, skipping butterfly discard tubes before Light Blue, or shaking tubes vigorously.',
      diagnosticSignal: 'Missed Chapter 3 venipuncture items on CLSI tube sequence, additive effects, 9:1 citrate fill, or hemolysis/hemoconcentration.',
      remediationSteps: [
        'Recite CLSI Order cold: Blood Cultures -> Light Blue (9:1 FULL, 3–4 inv) -> Red/SST (5 inv, clot 30m) -> Green -> Lavender -> Gray (8–10 gentle inv).',
        'Link Lavender EDTA carryover directly to falsely HIGH potassium and falsely LOW calcium in chemistry tubes; always pull a clear discard tube with butterfly sets before Light Blue.',
        'Keep tourniquets <= 1 minute, air-dry 70% IPA completely, ban fist pumping, and label EVERY tube at the patient\'s side AFTER drawing.',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(3)).slice(15, 21).map((i) => i.id),
      references: unitReferences(3),
    },
    {
      id: 'ccma-play-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Mastering Pediatric Capillary Depth, Microtainer Order & Special Specimens',
      misconception: 'Applying venipuncture tube order to capillary microtainers, sticking the center infant heel, or including the first void in 24-hr urine.',
      diagnosticSignal: 'Missed Chapter 3 items on infant heelsticks, capillary order, bilirubin/ammonia handling, 24-hour urine, or DOT Chain of Custody.',
      remediationSteps: [
        'Infants < 1 yr: medial or lateral plantar heel ONLY at <= 2.0 mm max depth; adults: 3rd/4th finger perpendicular to whorls; ALWAYS wipe away 1st drop!',
        'In capillary microtainers, collect LAVENDER (EDTA) FIRST after blood gases to prevent platelet clumping; never squeeze/milk fingers.',
        'Memorize transport rules: Chill on ice (ammonia/lactate/ABG), foil-wrap (bilirubin), 37°C warm (cold agglutinins), 24-hr urine (discard 1st, keep last), DOT 90–100°F in 4 min.',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(3)).slice(30, 36).map((i) => i.id),
      references: unitReferences(3),
    },
    {
      id: 'ccma-play-05',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Perfecting 12-Lead V1–V6 Landmarks, Grid Rate Math & Artifact Triage',
      misconception: 'Placing V3 before V4, putting leads on top of breast tissue, using 1500 rule on AFib, or confusing somatic tremor with 60-Hz AC.',
      diagnosticSignal: 'Missed Chapter 4 ECG items on precordial landmarks, PR/QRS duration math, irregular heart rate, or artifact troubleshooting.',
      remediationSteps: [
        'Use 10 electrodes (RL = ground); place V1/V2 at 4th ICS R/L sternal, V4 FIRST at 5th ICS L midclavicular, V3 midway V2–V4, V5/V6 level with V4 UNDER breast tissue.',
        'Anchor 25 mm/s grid: 1 sm = 0.04 s, 1 lg = 0.20 s; PR = 0.12–0.20 s; QRS < 0.12 s; Regular = 300/lg or 1500/sm; Irregular AFib = 6-sec (30 lg) × 10.',
        'Separate artifacts visually: Somatic = irregular jagged (warm/relax); AC 60-Hz = uniform thick fuzz (unplug/ground); Wandering = slow drift (clean lotion/fresh gel).',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(4)).slice(0, 6).map((i) => i.id),
      references: unitReferences(4),
    },
    {
      id: 'ccma-play-06',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Safeguarding HIPAA, Informed Consent, Scheduling & Clean Medical Coding',
      misconception: 'Explaining surgical risks as an MA, using minor children as interpreters, deleting signed EHR typos, or signing ABNs after testing.',
      diagnosticSignal: 'Missed Chapter 5 items on HIPAA TPO, Informed Consent scope, SOAP addenda, Wave vs. Cluster scheduling, or ICD-10/CPT/HCPCS billing.',
      remediationSteps: [
        'Always engage a certified medical interpreter for LEP patients (addressing patient directly) and pause Informed Consent signing if clinical risk questions remain for the provider.',
        'Fix paper errors with 1 line + date/initials (NO white-out!) and signed EHR errors via a dated signed ADDENDUM; separate Wave (top of hour) from Cluster (same visit type).',
        'Verify medical necessity linking ICD-10-CM (diagnosis) to 5-digit CPT (procedure) and HCPCS (DME/J-drugs), and obtain signed Medicare ABN BEFORE non-covered tests.',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(5)).slice(30, 36).map((i) => i.id),
      references: unitReferences(5),
    },
  ];

  // 4. Four Unscored NHA CCMA Clinical & Office Workflow Workshops (100% unique arrays matching #378 titles!)
  const constructedResponseWorkshops = [
    {
      id: 'ccma-ws-01',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 1: Patient Intake, Vitals & Positioning Rooming Protocol',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'A 62-year-old new patient with a history of right-sided mastectomy with axillary lymph node dissection, asthma, and type 2 diabetes arrives for an annual wellness visit (weight 198 lb, height 66 inches) reporting mild shortness of breath and scheduled for a routine Pap smear plus 20-foot distance vision screening.',
      taskParts: [
        '(a) State the patient identity, medication reconciliation, and arm-restriction safety steps required before taking blood pressure',
        '(b) Convert the patient\'s weight to kg, calculate exact BMI and CDC weight category, and outline AHA resting blood pressure & stealth respiration technique',
        '(c) Specify the 20-foot Snellen acuity sequence and select the exact exam positions and draping for both acute mild dyspnea and the provider\'s Pap smear',
      ],
      planningFrame: [
        'Intake & Arm Safety: Verify 2 unique identifiers (full legal name + DOB), reconcile all Rx/OTC/herbal medications and allergies, and restrict BP/venipuncture strictly to the LEFT arm (avoiding right mastectomy/lymphedema risk)',
        'Anthropometrics & Vitals: 198 lb / 2.2 = 90.0 kg; BMI = (703 × 198) / 66² = 139,194 / 4,356 = 31.95 (~32.0 kg/m² -> Obese >= 30.0); rest quietly 5 min, feet flat uncrossed, bare left arm at heart level using properly sized 40%/80% bladder cuff; count respirations unobtrusively right after radial pulse',
        'Vision & Positioning: Conduct 20-ft Snellen acuity (OD -> OS -> OU using occluder without pressing eyeball); keep patient in Fowler\'s position while mild dyspnea settles, then drape modestly and position into Lithotomy (stirrups) when provider enters for the pelvic Pap exam',
      ],
      successCriteria: [
        'Restricts blood pressure cuff placement exclusively to the contralateral LEFT arm and applies 40% width / 80% length bladder sizing rules',
        'Computes exact weight (90.0 kg) and BMI (32.0 kg/m² -> Obese) accurately while documenting stealth respiration counting',
        'Matches Fowler\'s position to mild dyspnea, OD/OS/OU 20-ft Snellen testing to distance acuity, and draped Lithotomy position to the Pap smear',
      ],
      sampleOutline: [
        '1. Identity & Arm Restriction: Confirm full legal name and DOB, complete full Rx/OTC medication reconciliation, and flag the right arm strictly restricted due to right mastectomy/lymphedema risk.',
        '2. Vitals & BMI Math: Convert 198 lb ÷ 2.2 = 90.0 kg; calculate BMI = (703 × 198) ÷ 4,356 = 32.0 kg/m² (Obese). Seat quietly 5 min with feet flat, left arm supported at heart level, proper cuff sizing, radial pulse, and stealth respiratory count.',
        '3. Specialty Prep & Positioning: Complete 20-foot Snellen screening (OD, OS, OU), seat patient in Fowler\'s position for respiratory comfort, then prepare modest draping and Lithotomy stirrups with a chaperone as needed for the Pap smear.',
      ],
      commonPitfalls: [
        'Placing the blood pressure cuff on the right mastectomy arm or using an undersized standard cuff (causing falsely elevated BP)',
        'Forgetting to square height (66²) in the BMI formula or announcing "I am counting your breaths now"',
        'Selecting Sims\' rectal position instead of Lithotomy stirrups for a routine gynecologic Pap smear',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ccma-ws-02',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Workshop 2: Venipuncture Order-of-Draw & Specimen Quality Checklist',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'An outpatient provider orders sterile aerobic/anaerobic Blood Cultures, PT/INR, a Comprehensive Metabolic Panel (CMP), Serum Bilirubin, CBC with differential, and Fasting Glucose on an adult with small rolling antecubital veins requiring a 23G winged butterfly infusion set.',
      taskParts: [
        '(a) Describe site selection priority, blood-culture skin antisepsis, tourniquet time limit, and aerobic vs. anaerobic butterfly bottle order',
        '(b) Sequence all five specimen types in exact CLSI venipuncture Order of Draw with required gentle inversion counts, fill ratios, and SST clotting wait',
        '(c) Detail bedside specimen labeling rules and the mandatory post-collection special handling required for Serum Bilirubin',
      ],
      planningFrame: [
        'Site & Butterfly Prep: Verify 2 identifiers + 8–12 hr fasting; select Median Cubital -> Cephalic -> Basilic; scrub blood-culture site 30 sec with 2% CHG (air-dry completely, no re-palpation!); tie tourniquet 3–4 in above <= 1 min; draw AEROBIC blood culture bottle FIRST to purge butterfly tubing air before anaerobic bottle',
        'CLSI Sequence & Mixing: (1) Blood Cultures (8–10 inv) -> (2) Light Blue Na Citrate filled strictly to 9:1 full line (3–4 gentle inv) -> (3) Gold SST for CMP & Bilirubin (5 gentle inv; clot upright 30 min before spin) -> (4) Lavender K2-EDTA for CBC (8–10 inv) -> (5) Gray NaF/K-Oxalate for Glucose (8–10 inv); NEVER shake!',
        'Labeling & Special Handling: Release tourniquet early, remove last tube then needle, engage safety shield, hold gauze pressure; label EVERY tube AT PATIENT\'S SIDE AFTER draw (name, DOB/MRN, date, exact time, collector initials); wrap Bilirubin SST immediately in aluminum foil or amber sleeve to block photodegradation',
      ],
      successCriteria: [
        'Selects 2% CHG skin prep, <= 1 min tourniquet limit, and fills Aerobic blood culture bottle first to vent butterfly dead-space air',
        'Orders Blood Cultures -> Light Blue (9:1 full, 3–4 inv) -> Gold SST (5 inv, 30-min clot) -> Lavender EDTA (8–10 inv) -> Gray (8–10 inv) with zero EDTA carryover risk',
        'Mandates post-draw bedside labeling with all five CLSI elements and immediate foil/amber light protection for serum bilirubin',
      ],
      sampleOutline: [
        '1. Antisepsis & Venous Access: Confirm name, DOB, and fasting; select median cubital vein; prep with 2% CHG and air-dry completely. Apply tourniquet <= 1 min; insert 23G butterfly at 15°–30° bevel up; inoculate aerobic bottle first so tubing air stays out of the anaerobic bottle.',
        '2. Exact CLSI Order: Fill Blood Cultures (8–10 inv) -> Light Blue citrate to exact 9:1 mark (3–4 inv) -> Gold SST for CMP/Bilirubin (5 inv, clot 30 min) -> Lavender EDTA for CBC (8–10 inv) -> Gray NaF/Oxalate for glucose (8–10 inv).',
        '3. Post-Draw Quality: Release tourniquet and remove final tube before withdrawing needle; label all tubes at bedside with 5 CLSI identifiers; protect the Bilirubin SST immediately from ambient light in foil/amber wrap.',
      ],
      commonPitfalls: [
        'Drawing Lavender EDTA ahead of Gold SST (causing catastrophic falsely elevated K+ and falsely depressed Ca²+ carryover)',
        'Drawing Light Blue on butterfly tubing without venting air first or failing to fill to the strict 9:1 citrate line',
        'Pre-labeling empty tubes before patient entry or leaving bilirubin exposed to bright lab fluorescent lights',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ccma-ws-03',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 3: 12-Lead ECG Lead Placement & Artifact Triage Guide',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'A 71-year-old female patient wearing moisturizing chest lotion and shivering in a cool exam room requires a stat resting 12-lead ECG for intermittent palpitations. Previewing the tracing shows rolling vertical baseline drift plus jagged muscle spikes, and once cleaned reveals absent P waves with an irregularly irregular ventricular rhythm showing 9 QRS complexes across 30 large boxes.',
      taskParts: [
        '(a) Map all 10 electrode placements (4 limb including ground + 6 precordial V1–V6 in exact placement sequence and female breast-tissue positioning)',
        '(b) Identify both initial ECG artifacts, specify concrete bedside corrective actions, and confirm standard paper speed/gain calibration',
        '(c) Calculate the ventricular heart rate using the appropriate irregular-rhythm method and state the MA\'s scope-of-practice communication boundary',
      ],
      planningFrame: [
        '10-Electrode Landmarks: Limb leads RA (white), LA (black), RL (green = GROUND), LL (red) on fleshy tissue; Precordials: V1 (4th ICS R sternal), V2 (4th ICS L sternal), V4 FIRST (5th ICS L midclavicular), V3 (midway V2–V4), V5 (L ant axillary horizontal to V4), V6 (L midaxillary horizontal to V4) — place V4–V6 cleanly UNDER breast tissue',
        'Dual Artifact Troubleshooting: Rolling drift = Wandering Baseline (wipe chest lotion with alcohol, dry thoroughly, apply fresh moist gel tabs, relieve wire slack); Jagged uneven spikes = Somatic Tremor (cover with warm blanket, relax limbs, palms resting gently under hips); confirm 25 mm/s speed and 10 mm/mV gain',
        'Irregular Rate & Escalation: Absent P waves + irregularly irregular R-R spacing (classic AFib pattern) requires the 6-second method (30 large boxes = 6 sec -> 9 QRS × 10 = 90 bpm); NEVER tell the patient an ECG diagnosis—keep patient calm/monitored and deliver clean tracing immediately to provider',
      ],
      successCriteria: [
        'Identifies 10 electrodes (RL = ground), places V4 before V3 at 5th ICS left midclavicular line, and positions V4–V6 beneath breast tissue',
        'Correctly diagnoses Wandering Baseline (lotion/skin prep fix) and Somatic Tremor (warm blanket/relaxation fix) while verifying 25 mm/s and 10 mm/mV',
        'Computes 90 bpm using the mandatory 6-second × 10 irregular-rhythm method and escalates immediately to the provider without diagnosing aloud',
      ],
      sampleOutline: [
        '1. Prep & Placement: Remove skin lotion with alcohol and dry gauze, provide a warm blanket, attach RA/LA/RL(ground)/LL on fleshy limbs, and place V1/V2 (4th ICS R/L sternal), V4 (5th ICS L MCL), V3 (midway V2–V4), V5 (L AAL), and V6 (L MAL) beneath breast tissue.',
        '2. Artifact Verification: Confirm skin cleansing and fresh electrodes eliminated Wandering Baseline, warmth eliminated Somatic Tremor, and calibration pulse reads 10 mm tall at 25 mm/sec.',
        '3. Rate & Handoff: Because R-R spacing is irregularly irregular, multiply 9 QRS complexes in 6 seconds (30 large boxes) × 10 = 90 bpm; reassure the patient without offering any diagnosis and hand the tracing directly to the provider.',
      ],
      commonPitfalls: [
        'Placing V4–V6 on top of breast tissue or placing V3 before anchoring V4 at the 5th ICS midclavicular line',
        'Using the regular-rhythm 300 or 1500 R-R spacing formula on an irregularly irregular AFib tracing',
        'Reading the ECG banner diagnosis aloud ("You have atrial fibrillation") to the patient outside MA scope of practice',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ccma-ws-04',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Workshop 4: HIPAA, Scope-of-Practice & EHR Referral Coordination Brief',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'A Spanish-speaking Original Medicare Part B patient with uncontrolled hypertension (BP 168/98 mmHg) needs a cardiology referral, an outpatient echocardiogram requiring insurance pre-authorization, and a screening lab exceeding Medicare coverage frequency. At checkout, the patient\'s adult neighbor asks for a copy of today\'s labs, and you discover you typed "186/98" in your already-signed EHR rooming note.',
      taskParts: [
        '(a) Outline compliant LEP language-access communication and the HIPAA Privacy Rule response to the neighbor\'s request for lab results',
        '(b) Detail the exact legal EHR correction method for the signed blood-pressure typo and the scope-of-practice boundary for uncontrolled BP',
        '(c) Coordinate the cardiology referral, echocardiogram pre-authorization (ICD-10-CM + CPT linkage), and mandatory Medicare ABN timing',
      ],
      planningFrame: [
        'LEP & HIPAA Privacy: Arrange a certified Spanish medical interpreter (never minor children/untrained staff) and address the patient directly; decline sharing any PHI or lab printouts with the neighbor because no signed HIPAA authorization is on file (neighbors fall outside TPO)',
        'EHR Audit & Scope: Never delete or overwrite a signed EHR record—enter a dated, timed, signed EHR ADDENDUM referencing the original entry ("Corrected rooming BP to 168/98 mmHg"); ensure the provider is alerted to 168/98 without suggesting independent medication adjustments',
        'Referral, Pre-Auth & ABN: Submit the cardiology referral and echocardiogram prior authorization pairing ICD-10-CM diagnosis (e.g., I10) with the 5-digit CPT procedure code for medical necessity, track closed-loop results back to PCP, and have the patient review/sign a translated Medicare ABN BEFORE drawing the potentially non-covered Part B lab',
      ],
      successCriteria: [
        'Uses a certified medical interpreter speaking directly to the patient and blocks unauthorized PHI release to the neighbor under HIPAA',
        'Corrects the signed EHR error exclusively via a timestamped signed addendum while preserving legal audit integrity',
        'Links ICD-10-CM diagnosis to CPT pre-authorization, closes the referral loop, and mandates signing the Medicare ABN BEFORE rendering the non-covered test',
      ],
      sampleOutline: [
        '1. Language & Privacy: Connect a certified Spanish medical interpreter and speak directly to the patient about follow-up steps; politely decline the neighbor\'s lab request because HIPAA permits TPO sharing only and requires signed written authorization for neighbors.',
        '2. Legal EHR Addendum: Open a dated, timed, signed addendum linked to today\'s rooming note correcting the transposed BP to 168/98 mmHg while leaving the audit trail intact, and verify provider awareness of Stage 2 hypertension.',
        '3. Referral & Medicare ABN: Initiate the cardiology referral and echo pre-authorization linking ICD-10-CM to CPT codes for closed-loop tracking, and obtain a signed Spanish Medicare Part B ABN BEFORE drawing any non-covered screening lab.',
      ],
      commonPitfalls: [
        'Asking the bilingual neighbor or a family minor to translate checkout instructions or handing labs to an unauthorized visitor',
        'Attempting to delete or overwrite the signed EHR rooming note instead of appending a transparent signed addendum',
        'Drawing the potentially non-covered Medicare Part B lab first and asking the patient to sign an ABN afterward',
      ],
      references: unitReferences(5),
    },
  ];

  // 5. Flashcards (20 — 1 per topic, every back >= 80c, reviewStatus: 'source-reviewed-editorial-pass')
  const flashcardSpecs = [
    [1, 'Distinguish -ectomy, -otomy, and -ostomy and name the three standard anatomical body planes.', '-ectomy = surgical removal; -otomy = surgical incision; -ostomy = permanent artificial stoma. Sagittal divides left/right; Coronal (frontal) divides front/back; Transverse divides upper/lower.'],
    [1, 'Trace blood through the four heart valves and contrast pancreatic beta vs. alpha cells.', 'Right atrium -> Tricuspid -> Right ventricle -> Pulmonic -> Lungs -> Pulmonary veins -> Left atrium -> Mitral (bicuspid) -> Left ventricle -> Aortic. Beta cells secrete insulin (lowers glucose); alpha cells secrete glucagon (raises glucose).'],
    [1, 'State core clinic weight/liquid conversions and list the three moments of the Triple Label Check.', 'kg = lb ÷ 2.2 (kg is always smaller!); 1 g = 1,000 mg; 1 mg = 1,000 mcg; 1 tsp = 5 mL; 1 tbsp = 15 mL; 1 fl oz = 30 mL. Triple check vial labels: (1) on pulling from stock, (2) before drawing up, (3) before returning/discarding.'],
    [1, 'Name the fat-soluble vitamins, macronutrient kcal/g values, and Primary vs. Secondary vs. Tertiary prevention.', 'Fat-soluble vitamins = A, D, E, K (stored in liver/fat); Carb = 4, Protein = 4, Fat = 9 kcal/g. Primary = vaccines before disease; Secondary = early screening (mammogram/Pap/BP); Tertiary = rehab limiting chronic disability.'],
    [2, 'Recite AHA Blood Pressure categories, BMI formulas, and cuff-size distortion direction.', 'Normal <120/<80; Elevated 120–129/<80; Stage 1 130–139/80–89; Stage 2 >=140/90. BMI = kg/m² = (703×lb)/in² (Norm 18.5–24.9, Obese >=30). Cuff TOO SMALL = falsely HIGH BP; TOO LARGE = falsely LOW BP.'],
    [2, 'Match Fowler\'s, Sims\', Lithotomy, and Trendelenburg positions and decode Snellen 20/40 acuity.', 'Fowler\'s = dyspnea upright; Sims\' = left lateral rectal exam; Lithotomy = stirrups pelvic/Pap; Trendelenburg = feet up for syncope. Snellen 20/40 at 20 ft means the patient sees at 20 ft what a normal eye sees at 40 ft (poorer acuity).'],
    [2, 'Recite CDC PPE donning vs. doffing sequences, Airborne diseases, and steam autoclave parameters.', 'Don: Gown->Mask->Goggles->Gloves; Doff: Gloves->Goggles->Gown->Mask (Soap/water for C. diff!). Airborne (N95 + neg pressure) = TB, Measles, Varicella. Autoclave = 121°C (250°F), 15 psi, 15–30 min + weekly biological spore test.'],
    [2, 'Compare IM, SubQ, and ID injection angles/sites and state the PPD tuberculin reading standard.', 'IM = 90° (deltoid, ventrogluteal, infant vastus lateralis); SubQ = 45° (abdomen/back of arm); ID = 10°–15° bevel UP forming 6–10 mm wheal. Read PPD at 48–72 hours by measuring firm INDURATION in millimeters, never flat redness.'],
    [3, 'Rank antecubital veins, state tourniquet time/placement limits, and list restricted venipuncture arms.', '1st Median Cubital -> 2nd Cephalic -> 3rd Basilic (near brachial artery/median nerve). Tourniquet 3–4 in above site <= 1 minute max; 15°–30° bevel UP; air-dry 70% IPA; avoid AV fistula, mastectomy/lymphedema side, or above an active IV.'],
    [3, 'Recite the exact 6-step CLSI Venipuncture Order of Draw with additives and gentle inversion counts.', '1. Blood Cultures/Yellow SPS (8–10) -> 2. Light Blue Na Citrate 9:1 FULL (3–4) -> 3. Red/SST Clot Activator (5, clot 30m) -> 4. Green Heparin (8–10) -> 5. Lavender EDTA (8–10) -> 6. Gray NaF/K-Oxalate (8–10). Never shake!'],
    [3, 'State adult fingerstick vs. infant heelstick rules and the critical Capillary Microtainer Order trap.', 'Adults: 3rd/4th finger pad perpendicular to whorls (<= 3.0 mm); Infants < 1 yr: medial/lateral plantar heel ONLY (<= 2.0 mm). Always wipe away 1st drop, never milk, and collect LAVENDER (EDTA) microtainer FIRST after blood gas!'],
    [3, 'Match special transport rules (chill/light/warm), 24-hour urine steps, and DOT Chain-of-Custody temp.', 'Chill on ice immediately: ammonia, lactic acid, ABG. Light-protect (foil): bilirubin. Warm 37°C: cold agglutinins. 24-hr urine: DISCARD 1st morning void, keep final hour-24 void. DOT urine drug screen: 90°F–100°F within 4 minutes!'],
    [4, 'List all 10 electrodes on a 12-lead ECG, exact V1–V6 landmarks, and female breast placement.', '10 electrodes (4 limb + 6 chest; RL = ground) = 12 leads. V1/V2 = 4th ICS R/L sternal; V4 FIRST = 5th ICS L midclavicular; V3 = mid V2–V4; V5 = L ant axillary; V6 = L midaxillary — place V4–V6 cleanly UNDER breast tissue.'],
    [4, 'State standard ECG speed/gain, small/large box timing, normal PR/QRS intervals, and 3 rate formulas.', 'Standard = 25 mm/s and 10 mm/mV; 1 small box = 0.04 s; 1 large box = 0.20 s. Normal PR = 0.12–0.20 s (3–5 sm); normal QRS < 0.12 s (< 3 sm). Regular HR = 300/lg or 1,500/sm; Irregular (AFib) = QRS in 6 sec (30 lg) × 10.'],
    [4, 'Differentiate all four ECG artifacts visually and pair each with its immediate bedside fix.', 'Somatic tremor (irregular jagged) -> warm blanket/relax; Wandering baseline (slow rolling drift) -> clean lotion/fresh gel tabs; 60-Hz AC (uniform thick fuzz) -> unplug motors/check RL ground; Interrupted (flat) -> check patient & loose wire.'],
    [4, 'Contrast Normal Sinus Rhythm, AFib, and lethal VTach/VFib, plus the four core Holter diary rules.', 'NSR = regular 60–100 + P before QRS; AFib = no P waves + irregularly irregular; VTach/VFib = STAT provider/Code/AED (never leave patient!). Holter: normal activity, log symptom/activity diary, press event button, NO showering or electric blankets.'],
    [5, 'Explain certified LEP medical interpreter etiquette and list all four components of SBAR escalation.', 'Always use a certified medical interpreter for LEP patients (NEVER minor children or untrained relatives) and speak directly TO the patient in clear short sentences. SBAR = Situation, Background, Assessment (objective vitals), Recommendation.'],
    [5, 'Summarize HIPAA TPO exceptions, Informed Consent scope boundaries, and Mandatory Reporting rules.', 'HIPAA permits Treatment, Payment, and Healthcare Operations without extra authorization; lock screens & never share passwords. Provider MUST explain Informed Consent risks (MA witnesses only). Child/elder abuse and notifiable diseases override HIPAA.'],
    [5, 'Contrast SOAP sections, legal paper/EHR error correction, and Wave vs. Cluster scheduling models.', 'S = patient quotes; O = measured vitals/labs; A = MD diagnosis; P = MD plan. Fix paper errors with 1 line + date/initials (NO white-out!); fix signed EHR errors via signed ADDENDUM. Wave = top of hour; Cluster = same visit type blocks.'],
    [5, 'Distinguish ICD-10-CM, CPT, and HCPCS Level II codes, contractual write-offs, and Medicare ABN timing.', 'ICD-10-CM = alphanumeric Diagnosis (WHY); CPT = 5-digit numeric Procedure (WHAT); HCPCS Level II = DME & J-code injectables. Write-off = Billed − Allowed (never balance-bill in-network!). Sign Medicare ABN BEFORE potentially non-covered Part B tests.'],
  ];
  const flashcards = flashcardSpecs.map(([u, front, back], idx) => ({
    id: `ccma-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    topicId: TOPIC_SPECS[idx].id,
    reviewStatus: 'source-reviewed-editorial-pass',
    front,
    back,
    references: unitReferences(u),
  }));

  // 6. Memory Aids (5 — 1 per chapter)
  const memoryAids = [
    {
      id: 'ccma-ma-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Terminology, Valves & Nutrition Recall Cue',
      mnemonic: 'Tri Before Bi (Right Tricuspid -> Left Mitral); ADEK Fat-Soluble; 4-4-9 Macros; lb ÷ 2.2 = kg',
      explanation: 'Separates heart valve sides, fat-soluble storage vitamins (A, D, E, K), macronutrient calories (4/4/9 kcal/g), and guarantees kg is always smaller than pounds.',
      references: unitReferences(1),
    },
    {
      id: 'ccma-ma-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'BP Cuff Physics, PPE & Autoclave Sterility Cue',
      mnemonic: 'Small Cuff = HIGH BP; Doff Gloves First -> Mask Last; MTV Airborne; Autoclave 121-15-Spore',
      explanation: 'Prevents cuff-size misdirection, protects against self-contamination during PPE removal, flags Measles/TB/Varicella for N95 rooms, and locks in autoclave 121°C/15 psi/weekly spore QA.',
      references: unitReferences(2),
    },
    {
      id: 'ccma-ma-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'CLSI Order of Draw vs. Capillary EDTA-First Cue',
      mnemonic: 'Boys Like Ripe Green Lemons Grated (Blood Cult -> Lt Blue -> Red/SST -> Green -> Lav -> Gray); Capillary = EDTA FIRST!',
      explanation: 'Prevents catastrophic venipuncture EDTA potassium carryover AND remembers that capillary microtainers flip Lavender (EDTA) to the front to stop platelet clumping.',
      references: unitReferences(3),
    },
    {
      id: 'ccma-ma-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'ECG Landmarks, 25-10-04-20 Calibration & Color Cue',
      mnemonic: 'Snow/Grass Right (White RA/Green RL), Smoke/Fire Left (Black LA/Red LL); V4 Before V3 Under Breast; 25-10-04-20',
      explanation: 'Anchors limb polarity (RL = ground), V4 placement at 5th ICS left midclavicular before V3, and 25 mm/s, 10 mm/mV, 0.04 s small box, 0.20 s large box timing.',
      references: unitReferences(4),
    },
    {
      id: 'ccma-ma-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Outpatient Coding Triad & HIPAA Scope Recall Cue',
      mnemonic: 'ICD = I Can Diagnose | CPT = Coding Procedures Today | HCPCS = Hardware & J-Drugs | ABN BEFORE Test',
      explanation: 'Connects ICD-10-CM diagnosis to 5-digit CPT procedures and HCPCS supplies/injectables on CMS-1500 claims while remembering Medicare ABNs must be signed beforehand.',
      references: unitReferences(5),
    },
  ];

  // 7. Topic Diagnostic Routes (20 — 1 per topic)
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t) => {
    const u = t.unit;
    const ch = chapters[u - 1];
    const sec = ch.sections[t.sec];
    const relatedItems = items.filter((it) => it.topicIds.includes(t.id)).map((it) => it.id);
    return {
      id: `ccma-route-${t.id.replace('.', '-')}`,
      topicId: t.id,
      domainId: unitId(u),
      chapterId: ch.id,
      sectionId: sec.id,
      title: `Topic ${t.id}: ${t.label}`,
      itemIds: relatedItems,
      recommendedCheckId: ch.knowledgeChecks[t.sec].id,
      references: unitReferences(u),
    };
  });

  // 8. Study Session Plans (10 — 2 per chapter)
  const d1 = items.filter((i) => i.domainId === unitId(1));
  const d2 = items.filter((i) => i.domainId === unitId(2));
  const d3 = items.filter((i) => i.domainId === unitId(3));
  const d4 = items.filter((i) => i.domainId === unitId(4));
  const d5 = items.filter((i) => i.domainId === unitId(5));
  const studySessionPlans = [
    { id: 'ccma-sess-01', title: 'Session 1: Medical Terminology, Body Planes & Core Organ Systems', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 35, itemIds: d1.slice(0, 28).map((i) => i.id) },
    { id: 'ccma-sess-02', title: 'Session 2: Clinic Pharmacology Math, Nutrition & Healthcare Delivery', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 35, itemIds: d1.slice(28, 50).map((i) => i.id) },
    { id: 'ccma-sess-03', title: 'Session 3: Vital Signs, AHA Blood Pressure, BMI & Patient Positioning', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 40, itemIds: d2.slice(0, 40).map((i) => i.id) },
    { id: 'ccma-sess-04', title: 'Session 4: OSHA Infection Control, Autoclave QA, CLIA & Injections', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 40, itemIds: d2.slice(40, 80).map((i) => i.id) },
    { id: 'ccma-sess-05', title: 'Session 5: Venipuncture Site Priority, Tourniquet & CLSI Order of Draw', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 35, itemIds: d3.slice(0, 30).map((i) => i.id) },
    { id: 'ccma-sess-06', title: 'Session 6: Capillary Puncture, Special Specimens & Chain of Custody', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 35, itemIds: d3.slice(30, 60).map((i) => i.id) },
    { id: 'ccma-sess-07', title: 'Session 7: 12-Lead ECG V1–V6 Landmarks & Grid Rate/Interval Math', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 35, itemIds: d4.slice(0, 28).map((i) => i.id) },
    { id: 'ccma-sess-08', title: 'Session 8: ECG Artifact Triage, Lethal Rhythms & Holter/Stress Prep', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 35, itemIds: d4.slice(28, 50).map((i) => i.id) },
    { id: 'ccma-sess-09', title: 'Session 9: Therapeutic Communication, LEP, SBAR, HIPAA & Consent', domainIds: [unitId(5)], chapterIds: [chId(5)], durationMinutes: 35, itemIds: d5.slice(0, 30).map((i) => i.id) },
    { id: 'ccma-sess-10', title: 'Session 10: SOAP Addenda, Scheduling Models & ICD-10/CPT/HCPCS Billing', domainIds: [unitId(5)], chapterIds: [chId(5)], durationMinutes: 35, itemIds: d5.slice(30, 60).map((i) => i.id) },
  ];

  // 9. Spaced Review Plans (5 — 1 per chapter)
  const spacedReviewPlans = CCMA_UNITS.map((u, idx) => ({
    id: `ccma-spaced-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 10. Unit Review Routes (5 — 1 per chapter)
  const unitReviewRoutes = CCMA_UNITS.map((u, idx) => ({
    id: `ccma-unit-route-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Complete ${u.shortLabel} Mastery Route`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    workshopId: constructedResponseWorkshops[idx === 0 ? 0 : idx - 1].id,
    itemIds: items.filter((i) => i.domainId === u.id).map((i) => i.id),
  }));

  // 11. Review Ladders (3)
  const reviewLadders = [
    {
      id: 'ccma-ladder-01',
      title: 'Tier 1 — Core Terminology, AHA Vitals, OSHA Safety & HIPAA Foundations',
      difficultyFilter: 'foundational',
      itemIds: items.filter((i) => i.difficulty === 'foundational').slice(0, 80).map((i) => i.id),
    },
    {
      id: 'ccma-ladder-02',
      title: 'Tier 2 — Applied Order of Draw, Capillary Depth, CLIA & ECG Math',
      difficultyFilter: 'applied',
      itemIds: items.filter((i) => i.difficulty === 'applied').slice(0, 80).map((i) => i.id),
    },
    {
      id: 'ccma-ladder-03',
      title: 'Tier 3 — Cross-Domain Clinical Rooming, Artifact & Revenue-Cycle Sprint',
      difficultyFilter: 'mixed',
      itemIds: items.filter((_, idx) => idx % 4 === 0).map((i) => i.id),
    },
  ];

  // 12. Timed Practice Forms (3 — 150-item CCMA exam-length simulations, 180 min)
  const practiceForms = [
    {
      id: 'ccma-form-01',
      title: 'Timed NHA CCMA Practice Form A (150 Weighted Items — 180 min)',
      timedMinutes: 180,
      officialExam: false,
      itemIds: [
        ...d1.slice(0, 25),
        ...d2.slice(0, 40),
        ...d3.slice(0, 30),
        ...d4.slice(0, 25),
        ...d5.slice(0, 30),
      ].map((i) => i.id),
    },
    {
      id: 'ccma-form-02',
      title: 'Timed NHA CCMA Practice Form B (150 Complementary Items — 180 min)',
      timedMinutes: 180,
      officialExam: false,
      itemIds: [
        ...d1.slice(25, 50),
        ...d2.slice(40, 80),
        ...d3.slice(30, 60),
        ...d4.slice(25, 50),
        ...d5.slice(30, 60),
      ].map((i) => i.id),
    },
    {
      id: 'ccma-form-03',
      title: 'Timed NHA CCMA Capstone Form C (150 Mixed-Blueprint Items — 180 min)',
      timedMinutes: 180,
      officialExam: false,
      itemIds: [
        ...d1.slice(12, 37),
        ...d2.slice(20, 60),
        ...d3.slice(15, 45),
        ...d4.slice(12, 37),
        ...d5.slice(15, 45),
      ].map((i) => i.id),
    },
  ];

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

module.exports = { buildCcmaStudyLayers };
