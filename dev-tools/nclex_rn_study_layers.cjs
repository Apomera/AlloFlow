#!/usr/bin/env node
'use strict';

// NCLEX-RN Next Generation (NGN) Foundation Pilot Native Study Layers:
// 24 flashcards (back >= 80c), 6 memory aids, 6 quick-reference cards, 36 glossary terms,
// 6 misconception playbooks, 4 unscored NGN 6-Step Clinical Judgment Case-Study Workshops,
// 24 topic diagnostic routes, 12 study sessions, 6 spaced review plans, 6 unit review routes,
// 3 review ladders, and 3 timed practice forms.

const { NCLEX_CHAPTER_UNITS, chapterReferences } = require('./nclex_rn_blueprint.cjs');

function buildQuickReferenceCards() {
  const specs = [
    {
      title: 'Ch 1: Management of Care — Delegation, NGN Priority, Legal & Triage',
      formulas: [
        'RN Exclusive Scope (EAT): Evaluation, initial Assessment, initial Teaching, care plan, IV push, blood init, unstable clients.',
        'START Disaster Triage RPM Cutoffs: Respirations > 30/min, Perfusion cap refill > 2 s, Mental status unable to follow commands -> RED.',
        'NGN 6-Step CJMM: Recognize Cues -> Analyze Cues -> Prioritize Hypotheses -> Generate Solutions -> Take Action -> Evaluate Outcomes.',
      ],
      decisionRules: [
        'Prioritize strictly: Airway/Breathing/Circulation -> Acute/Unexpected change -> Unstable over Stable -> Actual over Potential risk.',
        'LPN/VN manages stable predictable clients (oral/IM/SQ meds, sterile dressings, reinforcing RN teaching); UAP performs non-invasive stable tasks.',
        'Informed consent disclosure belongs strictly to the performing provider; RN witnesses signature and stops signing if questions or sedation exist.',
        'Use a certified medical interpreter for consent and discharge teaching—never rely on family members or untrained coworkers.',
        'HIPAA permits EHR access strictly for directly assigned care team members; never chart incident report filing inside the patient chart.',
      ],
      cautions: [
        'Never delegate initial dysphagia screens, first post-op ambulation, or unstable vitals to UAP.',
        'In an overwhelmed mass-casualty disaster, apneic victims who fail to breathe after one airway reposition are tagged Black (Expectant).',
        'A competent adult retains the legal right to withdraw surgical consent or refuse treatment at any point prior to anesthesia.',
      ],
      checklist: [
        'Screen client stability first before assigning any task to LPN/VN or UAP.',
        'Confirm zero sedative impairment and zero unanswered surgical questions before witnessing consent.',
        'Verify SBAR components (Situation, Background, Assessment, Recommendation) before calling providers.',
      ],
    },
    {
      title: 'Ch 2: Safety & Infection Control — CDC Isolation, PPE, Falls, Fire & Sterility',
      formulas: [
        'PPE Donning: Gown -> Mask/N95 -> Goggles -> Gloves; Doffing (dirty-to-clean): Gloves -> Goggles -> Gown -> Mask (N95 outside closed room).',
        'Fire Emergency: RACE (Rescue -> Alarm -> Confine -> Extinguish/Evacuate) + PASS (Pull -> Aim at base -> Squeeze -> Sweep).',
        'Radiation Brachytherapy Protection: Time (<= 30 min/shift), Distance (>= 6 ft), Shielding (lead apron; long forceps + lead container if dislodged).',
      ],
      decisionRules: [
        'Airborne (Measles, TB, Varicella): negative-pressure AIIR room, N95 respirator, door closed, surgical mask on client during transport.',
        'Droplet (Influenza, Pertussis, Meningitis, Mumps): surgical mask within 3 feet, private room or matched cohort.',
        'Contact + Spores (C. difficile, Norovirus): gown, gloves, dedicated gear, and mandatory SOAP-AND-WATER handwashing (alcohol fails on spores).',
        'Restraints: never PRN, exhaust least-restrictive alternatives first, tie quick-release knot to bed frame (never side rails), never raise all 4 rails.',
        'Active seizure: ease to floor, lateral recovery position, protect head, time event, NEVER insert anything into the mouth or restrain limbs.',
      ],
      cautions: [
        'Outer 1-inch (2.5 cm) sterile drape border and ANY wet strike-through spot immediately contaminate the sterile field.',
        'Never assign pregnant nurses or allow minor visitors inside rooms with internal sealed radiation implants.',
        'Rescue clients in immediate flame/smoke danger BEFORE pulling the fire alarm or fetching an extinguisher.',
      ],
      checklist: [
        'Match negative pressure (TB/Measles/Varicella) vs positive pressure (neutropenia).',
        'Verify cane COAL rule (Cane Opposite Affected Leg) and crutch stairs (Up-Good, Down-Bad).',
        'Open sterile packages farthest flap away from body first and keep hands above waist.',
      ],
    },
    {
      title: 'Ch 3: Health Promotion — OB/VEAL CHOP, Apgar, Milestones & Immunizations',
      formulas: [
        'Naegele Rule EDD = LMP - 3 months + 7 days + 1 year; Infant Weight: doubles at 5-6 months, triples at 12 months.',
        'Apgar Score (1 & 5 min, 0-2 each = 0-10): Appearance, Pulse (>=100=2), Grimace, Activity, Respirations (7-10 routine, 4-6 stimulate, 0-3 resuscitate).',
        'VEAL CHOP: Variable=Cord (reposition), Early=Head (benign), Accel=Okay, Late=Placental Insufficiency (STOP oxytocin + LION).',
      ],
      decisionRules: [
        'Placenta Previa (painless bright-red bleeding, soft uterus) = strictly ZERO digital vaginal exams; Abruption = painful rigid board-like uterus.',
        'Magnesium sulfate toxicity (absent DTRs, RR < 12/min, UOP < 30 mL/hr) -> STOP infusion immediately and give IV Calcium Gluconate.',
        'Boggy postpartum uterus displaced to the right = full bladder -> support lower segment, massage fundus, and assist voiding.',
        'Live-attenuated vaccines (MMR, Varicella) are contraindicated in pregnancy and severe immunosuppression; mild afebrile colds are NOT contraindications.',
        'Distinguish acute reversible Delirium (sudden fluctuating confusion from UTI/hypoxia/meds) from chronic progressive Dementia.',
      ],
      cautions: [
        'Always place infants supine on a firm bare crib mattress (SIDS prevention) and avoid honey under 12 months (infant botulism).',
        'Administer RhoGAM to Rh-negative mothers at 28 weeks AND within 72 hours after delivering an Rh-positive newborn.',
        'Give infant IM vaccines strictly in the vastus lateralis (never dorsogluteal due to sciatic nerve risk).',
      ],
      checklist: [
        'Verify oxytocin is stopped FIRST whenever recurrent late decelerations or tachysystole occur.',
        'Check newborn erythromycin eye prophylaxis and IM vitamin K (vastus lateralis) after delivery.',
        'Use open-ended teach-back rather than yes/no questions to verify discharge literacy.',
      ],
    },
    {
      title: 'Ch 4: Psychosocial Integrity — Communication, Suicide, Withdrawal & Psych Meds',
      formulas: [
        'Therapeutic Lithium Window = 0.6-1.2 mEq/L (Toxicity > 1.5 mEq/L: coarse tremor, ataxia, vomiting; avoid NSAIDs, thiazides, low Na+).',
        'Alcohol Withdrawal Timeline: 6-12 hr tremors/sweats -> 12-48 hr seizures -> 48-72 hr Delirium Tremens (CIWA-Ar benzodiazepines).',
        'Opioid Overdose Triad: Pinpoint pupils + Coma + Respiratory depression (< 12/min) -> Airway + Naloxone (re-monitor for re-sedation).',
      ],
      decisionRules: [
        'For hallucinations: validate the client\'s emotional distress, present reality gently ("I do not hear voices"), and screen for command harm.',
        'Sudden serenity or giving away valuables in severe depression signals imminent suicide risk -> direct plan query + continuous 1:1 observation.',
        'Give IV Thiamine (Vitamin B1) BEFORE dextrose fluids in chronic alcohol use disorder to prevent Wernicke encephalopathy.',
        'MAOIs (phenelzine) mandate a strict tyramine-free diet (no aged cheese, cured meats, tap beer) and 14-day SSRI washout.',
        'Clozapine demands routine ANC/WBC checks (report fever or sore throat immediately for agranulocytosis).',
      ],
      cautions: [
        'Eliminate non-therapeutic answers using "Why?", false reassurance, personal advice, or agreeing with fixed delusions.',
        'Separate Serotonin Syndrome (hyperreflexia, clonus) from Neuroleptic Malignant Syndrome (lead-pipe rigidity, high fever -> STOP drug + dantrolene).',
        'Interview suspected intimate partner violence survivors strictly alone and report suspected child/elder abuse on reasonable suspicion.',
      ],
      checklist: [
        'Remove ligatures, belts, sharps, and glass from rooms of suicidal clients and perform medication cheek checks.',
        'Monitor respiratory rate closely after naloxone because its half-life is shorter than most opioids.',
        'Confirm steady sodium and hydration intake for every client taking lithium.',
      ],
    },
    {
      title: 'Ch 5: Basic Care & Pharmacology — Dosage Math, Antidotes & Parenteral Safety',
      formulas: [
        'Gravity IV: gtt/min = (mL * DropFactor) / min; Pump: mL/hr = mL / hr; Vasoactive: mL/hr = (mcg/kg/min * kg * 60) / (mcg/mL).',
        'Parkland Burn Fluid: Total 24h LR = 4 mL * kg * %TBSA (infuse 50% in FIRST 8 hr from TIME OF BURN, 50% over next 16 hr).',
        'Therapeutic Labs: Warfarin INR 2.0-3.0 (Vit K); Heparin aPTT 60-80 s (Protamine); Digoxin 0.5-2.0 ng/mL; Vancomycin trough 10-20 mcg/mL.',
      ],
      decisionRules: [
        'Blood Transfusion Reaction (fever, chills, flank pain, hives): STOP blood immediately -> disconnect line at hub -> NEW 0.9% NS tubing -> vitals & notify.',
        'Central Line Air Embolism: clamp catheter -> LEFT-LATERAL TRENDELENBURG -> high-flow O2 -> notify provider.',
        'TPN Interruption: hang D10W at matching rate to prevent severe rebound hypoglycemia; monitor capillary glucose q4-6h.',
        'Digoxin: count apical pulse full 60 seconds (hold < 60 bpm) and check serum K+ (hypokalemia triggers visual-halo toxicity).',
        'Insulin Mixing: draw Clear (Regular) BEFORE Cloudy (NPH); NEVER mix Glargine (Lantus) with any other insulin.',
      ],
      cautions: [
        'NEVER administer potassium chloride (KCl) IV push—always dilute and infuse via controlled pump (max 10 mEq/hr peripheral).',
        'Verify initial NG feeding tube placement by X-ray before first feed, keep HOB 30-45 deg, and never allow family "PCA by proxy."',
        'Stop ALL heparin products immediately if platelets plunge >50% (Heparin-Induced Thrombocytopenia).',
      ],
      checklist: [
        'Convert pounds to kilograms (`lb / 2.2`) first on every weight-based dosage item.',
        'Confirm blood products are primed strictly with 0.9% NS and transfused within 4 hours.',
        'Check both lower and upper pediatric safe-dose bounds before administering weight-based drugs.',
      ],
    },
    {
      title: 'Ch 6: Risk Reduction & Adaptation — ABGs, Telemetry, Sepsis, DKA & Neuro/Burns',
      formulas: [
        'ABG Normal: pH 7.35-7.45, PaCO2 35-45, HCO3 22-26 (ROME); Anion Gap = Na - (Cl + HCO3) (normal 8-12); Corr Ca = Ca + 0.8*(4.0 - Alb).',
        'Hemodynamics: MAP = (SBP + 2 * DBP) / 3 (target >= 65 mmHg); Adult burn/shock urine output target >= 0.5 mL/kg/hr.',
        'Glasgow Coma Scale (3-15): Eye (1-4) + Verbal (1-5) + Motor (1-6); GCS <= 8 = Intubate to protect airway.',
      ],
      decisionRules: [
        'Hyperkalemia (> 5.0 with peaked T waves): give IV Calcium Gluconate FIRST (protects heart), then IV Regular insulin + D50W to shift K+.',
        'Cardiac Arrest: VF / Pulseless VT = Defibrillate + CPR; Asystole / PEA = NON-shockable (verify leads/pulse -> CPR + IV Epinephrine).',
        'Sepsis 1-Hour Bundle: lactate -> 2 blood cultures -> broad-spectrum IV antibiotics -> 30 mL/kg crystalloid -> norepinephrine if MAP < 65.',
        'DKA Sequence: 1) 0.9% NS fluids FIRST -> 2) Verify K+ >= 3.3 mEq/L -> 3) IV Regular Insulin -> 4) Add D5W around glucose 250 mg/dL.',
        'Acute Stroke: STAT non-contrast head CT FIRST before IV thrombolytics; Increased ICP: earliest sign = LOC change (Cushing triad is late).',
      ],
      cautions: [
        'In major thermal burns with singed nasal hairs, soot, or hoarseness, intubate EARLY before airway edema closes the glottis.',
        'Hold metformin prior to and 48 hours after iodinated contrast dye to prevent lactic acidosis.',
        'For abdominal wound evisceration, cover with sterile saline-soaked gauze and bend knees—NEVER push organs back inside.',
      ],
      checklist: [
        'Give IM epinephrine FIRST for anaphylactic shock before antihistamines or corticosteroids.',
        'Target SpO2 88%-92% in chronic hypercapnic COPD while treating acute hypoxia promptly.',
        'Recognize Neurogenic shock uniquely presents with bradycardia + hypotension + warm dry skin.',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const unit = NCLEX_CHAPTER_UNITS[idx];
    return {
      id: `nclex-qr-${String(idx + 1).padStart(2, '0')}`,
      domainId: unit.domainId,
      domain: unit.shortLabel,
      title: spec.title,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      checklist: spec.checklist,
      references: chapterReferences(unit.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    ['Five Rights of Delegation', 'Framework governing safe RN delegation: right task, right circumstance, right person, right direction/communication, and right supervision/evaluation.', 1],
    ['NGN Clinical Judgment Measurement Model (CJMM)', 'NCSBN six-function cognitive model: Recognize Cues, Analyze Cues, Prioritize Hypotheses, Generate Solutions, Take Action, and Evaluate Outcomes.', 1],
    ['Informed Consent Witnessing', 'RN legal duty to verify voluntary signature and decision capacity after the performing provider discloses procedure risks, benefits, and alternatives.', 1],
    ['Durable Healthcare Power of Attorney', 'Advance directive designating a legal surrogate decision-maker when a client loses decision-making capacity.', 1],
    ['START Mass-Casualty Triage', 'Simple Triage and Rapid Treatment disaster sorting (Red Immediate, Yellow Delayed, Green Minor, Black Expectant) based on ambulation, respirations, perfusion, and mentation.', 1],
    ['Root-Cause Analysis (RCA)', 'Structured non-punitive quality-improvement investigation identifying systemic process failures behind sentinel events or near misses.', 1],
    ['Airborne Infection Isolation Room (AIIR)', 'Negative-pressure hospital room with >=12 air changes/hour and HEPA exhaust used alongside fit-tested N95 respirators for TB, measles, and varicella.', 2],
    ['Clostridioides difficile Spore Hygiene', 'Contact-precaution standard requiring mechanical soap-and-water handwashing because alcohol hand rubs do not destroy bacterial spores.', 2],
    ['RACE / PASS Fire Protocol', 'Hospital fire sequence (Rescue, Alarm, Confine, Extinguish/Evacuate) paired with extinguisher operation (Pull, Aim at base, Squeeze, Sweep).', 2],
    ['Moisture Strike-Through', 'Capillary wicking of liquid through a permeable sterile drape from a non-sterile surface, immediately contaminating the entire sterile field.', 2],
    ['Brachytherapy Time-Distance-Shielding', 'Radiation safety triad limiting bedside exposure (<=30 min/shift), maximizing distance (>=6 ft), and using lead shielding around internal implants.', 2],
    ['Least-Restrictive Restraint Standard', 'Safety rule mandating behavioral/environmental alternatives before restraints, banning PRN orders, and requiring frame-tied quick-release knots.', 2],
    ['Naegele Rule', 'Obstetrical formula estimating delivery date by subtracting 3 months, adding 7 days, and adding 1 year from the first day of the last menstrual period.', 3],
    ['Placenta Previa', 'Low-lying placenta covering the cervical os presenting with painless bright-red third-trimester bleeding and soft uterus; digital vaginal exams are strictly contraindicated.', 3],
    ['Abruptio Placentae', 'Premature placental detachment causing painful dark-red bleeding, rigid board-like uterus, and acute maternal-fetal distress.', 3],
    ['VEAL CHOP Fetal Monitoring', 'Intrapartum mnemonic linking Variable->Cord compression, Early->Head compression, Accelerations->Okay, and Late decelerations->Placental insufficiency.', 3],
    ['Apgar Scoring System', 'Standardized 0-10 newborn transition score assessed at 1 and 5 minutes across Appearance, Pulse, Grimace, Activity, and Respirations.', 3],
    ['Acute Delirium vs Dementia', 'Delirium is abrupt, fluctuating, and often reversible (infection, hypoxia, drugs), whereas dementia progresses gradually over months to years.', 3],
    ['Command Hallucination', 'Auditory hallucination instructing a client to harm self or others, requiring immediate direct safety assessment and protective supervision.', 4],
    ['CIWA-Ar Protocol', 'Clinical Institute Withdrawal Assessment for Alcohol scale guiding symptom-triggered benzodiazepine dosing to prevent withdrawal seizures and Delirium Tremens.', 4],
    ['Wernicke Encephalopathy', 'Acute neurologic emergency caused by thiamine (Vitamin B1) deficiency in chronic alcohol use disorder, prevented by giving thiamine before IV dextrose.', 4],
    ['Serotonin Syndrome', 'Potentially fatal serotonergic toxicity characterized by agitation, autonomic instability, hyperreflexia, and ankle clonus.', 4],
    ['Neuroleptic Malignant Syndrome (NMS)', 'Life-threatening antipsychotic reaction causing lead-pipe muscle rigidity, hyperthermia (>40 C), and autonomic collapse requiring immediate drug cessation and dantrolene.', 4],
    ['Clozapine Agranulocytosis', 'Severe neutrophil depletion caused by clozapine necessitating routine ANC monitoring and immediate reporting of fever or sore throat.', 4],
    ['PCA by Proxy', 'Dangerous practice of family members pressing a client\'s Patient-Controlled Analgesia button, bypassing built-in sedation safety and causing opioid apnea.', 5],
    ['Parkland Burn Fluid Formula', 'Crystalloid resuscitation equation (`4 mL * kg * %TBSA` of Lactated Ringer\'s) delivering half in the first 8 hours from burn time and half over the next 16 hours.', 5],
    ['Heparin-Induced Thrombocytopenia (HIT)', 'Immune-mediated paradoxical clotting disorder signaled by a >50% platelet drop on heparin, requiring immediate discontinuation of all heparin products.', 5],
    ['Digoxin Toxicity', 'Narrow-window cardiac glycoside overdose (level >2.0 ng/mL or exacerbated by hypokalemia) causing bradycardia, nausea, and yellow-green visual halos.', 5],
    ['Durant Maneuver (Left-Lateral Trendelenburg)', 'Emergency positioning for suspected central venous air embolism to trap air inside the right atrium away from the pulmonary outflow tract.', 5],
    ['Acute Hemolytic Transfusion Reaction', 'ABO-incompatibility crisis presenting with chills, fever, flank pain, and hypotension; stop blood immediately and maintain vein patency with fresh 0.9% NS tubing.', 5],
    ['High-Anion-Gap Metabolic Acidosis', 'Acid-base disorder with `Na - (Cl + HCO3) > 12 mEq/L` caused by unmeasured organic acids such as ketones in DKA or lactate in septic shock.', 6],
    ['Mean Arterial Pressure (MAP)', 'Average perfusion pressure across the cardiac cycle calculated as `(SBP + 2 * DBP) / 3`, with >=65 mmHg required to perfuse vital organs.', 6],
    ['Beck Triad (Cardiac Tamponade)', 'Classic obstructive shock triad of muffled heart sounds, jugular venous distension, and systemic hypotension requiring urgent pericardiocentesis.', 6],
    ['Sepsis 1-Hour Bundle', 'Time-critical septic shock protocol: measure lactate, draw blood cultures before broad-spectrum IV antibiotics, infuse 30 mL/kg crystalloid, and titrate norepinephrine.', 6],
    ['Cushing Triad', 'Late pre-herniation sign of severely elevated intracranial pressure: systolic hypertension with widening pulse pressure, bradycardia, and irregular respirations.', 6],
    ['Glasgow Coma Scale (GCS)', 'Objective 3-15 consciousness score summing Eye (1-4), Verbal (1-5), and Motor (1-6) responses; GCS <= 8 mandates airway protection via intubation.', 6],
  ];

  return entries.map(([term, definition, chNum], idx) => {
    const ch = chapters[chNum - 1];
    return {
      id: `nclex-gloss-${String(idx + 1).padStart(2, '0')}`,
      term,
      definition,
      aliases: [],
      domainId: ch.domainId,
      chapterIds: [ch.id],
      occurrenceRecords: [{ chapterId: ch.id, occurrences: 1 }],
      references: chapterReferences(chNum),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMisconceptions(items) {
  const specs = [
    {
      id: 'nclex-mc-01',
      domainId: 'nclex-safe-effective-care',
      title: 'Over-Delegating RN Scope & Misapplying Routine Triage in Disasters',
      pattern: 'Assigning initial assessment, teaching, or unstable clients to LPN/UAP, or performing prolonged CPR on apneic mass-casualty victims instead of START Red rescues.',
      diagnosis: 'Conflating staff years of experience with legal licensure scope and forgetting that disaster START triage shifts to utilitarian greatest-good sorting.',
      repairSteps: [
        'Apply the RN-exclusive EAT filter (Evaluation, initial Assessment, initial Teaching, unstable/IV-push/blood) before every delegation decision.',
        'Check client stability first: any new hypoxia, bleeding, stridor, or sudden mental-status drop reverts immediately to the RN.',
        'Use START RPM cutoffs (RR > 30, cap refill > 2 s, unable to follow commands) to tag Red Immediate and tag persistent apnea after airway opening Black.',
      ],
      chapterNumber: 1,
    },
    {
      id: 'nclex-mc-02',
      domainId: 'nclex-safe-effective-care',
      title: 'Alcohol Gel for C. difficile, Positive vs Negative Rooms & 4 Side Rails',
      pattern: 'Using alcohol hand rub for C. difficile spores, swapping positive/negative isolation airflow, or raising all 4 bed rails on confused fall-risk clients.',
      diagnosis: 'Relying on automatic routine habits instead of checking spore resistance, airflow direction, and restraint safety law.',
      repairSteps: [
        'Lock in soap-and-water friction strictly for C. difficile and norovirus; reserve alcohol gel for non-spore pathogens.',
        'Pair NEGATIVE-pressure AIIR + N95 with Airborne pathogens (TB, Measles, Varicella) and POSITIVE pressure with neutropenic protective isolation.',
        'Keep 2-3 rails up max (never all 4), lower bed height, move confused clients near the station, and tie emergency restraints only to the bed frame.',
      ],
      chapterNumber: 2,
    },
    {
      id: 'nclex-mc-03',
      domainId: 'nclex-health-promotion',
      title: 'Vaginal Exams in Previa, Continuing Oxytocin in Late Decels & Missing Delirium',
      pattern: 'Checking cervical dilation during painless third-trimester bleeding, leaving oxytocin infusing during late decelerations, or dismissing acute geriatric confusion as dementia.',
      diagnosis: 'Jumping to standard labor assessments or chronic age stereotypes without screening for obstetrical contraindications and acute onset.',
      repairSteps: [
        'Whenever third-trimester bleeding is painless and bright red (Placenta Previa), enforce strictly ZERO digital vaginal or cervical exams.',
        'For recurrent late decelerations (Placental Insufficiency), STOP oxytocin FIRST, then tilt left-lateral, give IV bolus, apply O2, and notify provider.',
        'Treat sudden fluctuating overnight confusion in older adults as reversible Delirium—immediately assess oxygenation, UTI, electrolytes, and medications.',
      ],
      chapterNumber: 3,
    },
    {
      id: 'nclex-mc-04',
      domainId: 'nclex-psychosocial-integrity',
      title: 'Missing Sudden-Calm Suicide Cues, Glucose Before Thiamine & NMS vs Serotonin',
      pattern: 'Interpreting sudden calm in severe depression as improvement, hanging IV dextrose before thiamine in alcohol withdrawal, or confusing clonus (Serotonin) with lead-pipe rigidity (NMS).',
      diagnosis: 'Reading surface mood cues optimistically and blurring high-alert toxidrome motor signatures.',
      repairSteps: [
        'Treat sudden serenity plus giving away possessions as imminent suicide risk requiring direct assessment and continuous 1:1 observation.',
        'Always infuse IV Thiamine (Vitamin B1) BEFORE dextrose in chronic alcohol use disorder and use CIWA-Ar benzodiazepines for DTs.',
        'Anchor neuromuscular clues: Serotonin Syndrome = hyperreflexia + clonus; NMS (antipsychotics) = lead-pipe rigidity + high fever -> stop drug + dantrolene.',
      ],
      chapterNumber: 4,
    },
    {
      id: 'nclex-mc-05',
      domainId: 'nclex-physiological-integrity',
      title: 'Flushing Blood Lines During Reactions, Parkland Timing & Hypokalemia on Digoxin',
      pattern: 'Flushing existing blood tubing with saline during a transfusion reaction, starting Parkland 8-hour math at ED arrival instead of burn time, or giving digoxin with K+ < 3.5.',
      diagnosis: 'Skipping residual-tubing volume, pre-hospital burn elapsed hours, and electrolyte-drug synergy checks.',
      repairSteps: [
        'At any transfusion reaction cue: STOP blood immediately, disconnect blood tubing at the hub, and hang NEW 0.9% NS tubing so zero residual blood flushes in.',
        'Subtract pre-hospital elapsed hours from the first 8-hour Parkland window (half of `4 mL * kg * %TBSA` from exact time of burn).',
        'Verify both 1-minute apical pulse (>= 60 bpm) AND serum potassium (>= 3.5 mEq/L) before administering digoxin.',
      ],
      chapterNumber: 5,
    },
    {
      id: 'nclex-mc-06',
      domainId: 'nclex-physiological-integrity',
      title: 'Shocking Asystole, Insulin Before K+ in DKA & Waiting for Cushing Triad',
      pattern: 'Defibrillating flat-line asystole, starting IV insulin in DKA before fluids/K+ check, or waiting for Cushing triad instead of early LOC change in rising ICP.',
      diagnosis: 'Confusing shockable arrest rhythms with non-shockable rhythms and mistaking late pre-herniation signs for early neurologic deterioration.',
      repairSteps: [
        'Defibrillate ONLY VF and Pulseless VT; for confirmed pulseless Asystole or PEA, perform immediate high-quality CPR + IV epinephrine.',
        'Follow strict DKA sequence: 0.9% NS fluids FIRST -> verify serum K+ >= 3.3 mEq/L -> start IV Regular insulin -> add D5W around glucose 250.',
        'Escalate subtle Level of Consciousness shifts (restlessness, lethargy) immediately as the earliest sign of rising ICP—never wait for late Cushing triad.',
      ],
      chapterNumber: 6,
    },
  ];

  const misconceptionFamilies = specs.map((s) => ({
    id: s.id,
    domainId: s.domainId,
    title: s.title,
    pattern: s.pattern,
    diagnosis: s.diagnosis,
    itemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: chapterReferences(s.chapterNumber),
  }));

  const misconceptionRemediationPlaybooks = specs.map((s) => ({
    id: `${s.id}-playbook`,
    familyId: s.id,
    domainId: s.domainId,
    title: `Repair Playbook: ${s.title}`,
    trigger: s.pattern,
    diagnosis: s.diagnosis,
    repairSteps: s.repairSteps,
    practiceItemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: chapterReferences(s.chapterNumber),
    unscored: true,
    releaseEligible: false,
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildNclexWorkshops() {
  return [
    {
      id: 'nclex-ws-01',
      title: 'Workshop 1: Sepsis & Early Shock Escalation (NGN 6-Step Case Study)',
      taskType: 'NGN 6-Step Clinical Judgment Case-Study Workshop',
      domainId: 'nclex-physiological-integrity',
      topicIds: ['RN6.3', 'RN6.2', 'RN1.2'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored NGN 6-step case-study clinical reasoning tabletop; MAP, weight-based 30 mL/kg crystalloid bolus, and sepsis bundle verification',
      prompt: 'Walk an 80 kg older adult with urosepsis (Temp 39.2 C, HR 126, RR 28, BP 84/50 mmHg, SpO2 91%, lactate 4.4 mmol/L, new confusion, UOP 18 mL/hr) through all six NGN Clinical Judgment steps—computing MAP and the exact 30 mL/kg fluid bolus, sequencing the 1-hour sepsis bundle, and defining reassessment outcomes.',
      stimulus: 'Next Generation NCLEX unfolding case studies test whether nurses recognize early distributive shock cues before cardiovascular collapse, calculate `MAP = (84 + 2*50)/3 = 61.3 mmHg` (< 65 mmHg threshold), draw blood cultures prior to broad-spectrum IV antibiotics without delaying infusion, deliver `30 mL/kg * 80 kg = 2,400 mL` balanced crystalloid, and prepare norepinephrine if hypotension persists.',
      taskParts: [
        'Part A (Recognize & Analyze Cues): Extract all six abnormal perfusion/infection cues and compute exact MAP plus target hourly urine output (`>= 0.5 mL/kg/hr`).',
        'Part B (Prioritize Hypotheses & Generate Solutions): Rank septic shock ahead of dehydration/delirium and sequence the exact 1-hour sepsis bundle (lactate, two blood cultures, broad-spectrum IV antibiotics, 2,400 mL crystalloid).',
        'Part C (Take Action & Evaluate Outcomes): Identify bedside actions for persistent MAP 60 mmHg after fluids (norepinephrine titration via central line, O2 support) and objective improvement markers (MAP >= 65, UOP >= 40 mL/hr, lactate trending down, clearing mentation).',
      ],
      planningFrame: [
        { label: 'Step 1-2: Cue Clustering & Math', guidance: 'Flag Temp 39.2 C, HR 126, RR 28, confusion, lactate 4.4, UOP 18 mL/hr, and compute MAP = (84 + 100)/3 = 61.3 mmHg (below 65 mmHg).' },
        { label: 'Step 3-4: 1-Hour Sepsis Sequence', guidance: 'Prioritize distributive septic shock; order blood cultures x2 BEFORE broad-spectrum IV antibiotics plus 30 mL/kg * 80 kg = 2,400 mL isotonic crystalloid.' },
        { label: 'Step 5: Vasopressor Escalation', guidance: 'Escalate promptly to IV norepinephrine if MAP stays < 65 mmHg post-bolus while monitoring lung sounds for fluid overload.' },
        { label: 'Step 6: Outcome Evaluation', guidance: 'Verify response using four hard metrics: MAP >= 65 mmHg, UOP >= 40 mL/hr (0.5 mL/kg/hr), falling serial lactate, and improved orientation.' },
      ],
      successCriteria: [
        'Accurately computes MAP = 61.3 mmHg (< 65 mmHg), 30 mL/kg fluid bolus = 2,400 mL, and minimum UOP = 40 mL/hr.',
        'Collects two blood culture sets BEFORE starting broad-spectrum IV antibiotics without waiting for lab culture growth.',
        'Identifies norepinephrine as first-line vasopressor for fluid-refractory septic shock alongside supplemental O2.',
        'Defines measurable reassessment indicators across hemodynamics, renal output, lactate clearance, and mental status.',
      ],
      commonPitfalls: [
        'Waiting for blood culture sensitivity results to return before hanging the first dose of broad-spectrum IV antibiotics.',
        'Calculating MAP as the simple midpoint `(84 + 50)/2 = 67 mmHg`, falsely concluding perfusion is adequate.',
        'Forgetting to monitor lung sounds and SpO2 while rapidly infusing 2,400 mL of crystalloid in an older adult.',
        'Using dopamine or oral fluids instead of IV crystalloids and first-line norepinephrine for refractory septic hypotension.',
      ],
      sampleOutline: [
        '1. Cues & Math: Fever 39.2 C, HR 126, RR 28, confusion, lactate 4.4, UOP 18 mL/hr (< 40 mL/hr target), MAP = (84 + 100)/3 = 61.3 mmHg -> Septic shock.',
        '2. 1-Hour Bundle: Apply O2 -> draw 2 peripheral blood cultures + repeat lactate order -> infuse broad-spectrum IV antibiotics immediately -> infuse 2,400 mL (30 mL/kg) LR/NS.',
        '3. Escalate & Evaluate: If MAP stays < 65 mmHg after bolus, initiate IV norepinephrine; confirm stabilization via MAP >= 65, UOP >= 40 mL/hr, lactate dropping < 2.0, and alert mentation.',
      ],
      references: chapterReferences(6),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'nclex-ws-02',
      title: 'Workshop 2: Pediatric Asthma & Weight-Based Dosing (NGN 6-Step Case Study)',
      taskType: 'NGN 6-Step Pediatric Airway & Pharmacology Workshop',
      domainId: 'nclex-physiological-integrity',
      topicIds: ['RN5.2', 'RN6.3', 'RN3.3'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored NGN pediatric respiratory & weight-based pharmacology tabletop; lb-to-kg conversion, safe dose bounds, and silent-chest recognition',
      prompt: 'Manage a 44 lb (20 kg) 6-year-old presenting with acute status asthmaticus (RR 38, HR 142, SpO2 87%, suprasternal retractions, diminishing wheezes) through all six NGN steps—verifying weight-based prednisolone safe range (`1-2 mg/kg/day`), prioritizing bronchodilation/oxygenation, and flagging impending respiratory failure cues.',
      stimulus: 'Pediatric NGN scenarios test two high-stakes safety pivots simultaneously: recognizing that sudden disappearance of wheezing ("silent chest") signals catastrophic airway closure rather than improvement, and converting pounds accurately (`44 / 2.2 = 20 kg`) to verify safe pediatric steroid and maintenance-fluid dosing before administration.',
      taskParts: [
        'Part A (Recognize & Analyze Airway Cues): Explain why diminishing wheezes paired with SpO2 87%, retractions, and rising lethargy represent worsening airflow obstruction ("silent chest") rather than recovery.',
        'Part B (Safe Weight-Based Dose Audit): Convert 44 lb to 20 kg, verify whether an ordered dose of oral prednisolone 30 mg once daily falls within the safe `1-2 mg/kg/day` range (`20-40 mg/day`), and compute 4-2-1 hourly IV maintenance fluid (`60 mL/hr`).',
        'Part C (Take Action & Discharge Prevention): Sequence immediate rescue care (upright position, humidified O2 to SpO2 >= 94%, nebulized albuterol + ipratropium, systemic steroid, avoid sedatives) and teach parent spacer + peak-flow zone action plans.',
      ],
      planningFrame: [
        { label: 'Airway Red Flag: Silent Chest', guidance: 'Distinguish improving aeration (louder clear air entry, falling RR, SpO2 >= 94%) from silent chest (absent breath sounds, fatigue, rising PaCO2).' },
        { label: 'Pediatric Weight Math', guidance: 'Compute 44 lb / 2.2 = 20 kg; safe steroid range = 20-40 mg/day (30 mg is safe); 4-2-1 maintenance = (4*10) + (2*10) = 60 mL/hr.' },
        { label: 'Acute Rescue Sequence', guidance: 'Keep child upright in parent presence (reduces anxiety/O2 demand), give O2 + continuous/back-to-back albuterol + ipratropium + systemic corticosteroid.' },
        { label: 'Reassessment & Family Teaching', guidance: 'Evaluate breath sounds, work of breathing, HR (expect mild albuterol tachycardia), and verify parent teach-back on spacer technique and green/yellow/red peak-flow zones.' },
      ],
      successCriteria: [
        'Identifies diminishing wheezes with hypoxia/retractions as impending respiratory arrest ("silent chest"), not clinical improvement.',
        'Accurately converts 44 lb to 20 kg, confirms prednisolone 30 mg/day fits the 20-40 mg/day safe range, and computes 60 mL/hr 4-2-1 maintenance fluid.',
        'Prioritizes upright positioning, humidified O2, short-acting beta-2 agonist (albuterol), ipratropium, and systemic steroids while avoiding sedatives.',
        'Includes child-appropriate anxiety reduction and parent teach-back on daily controller vs rescue inhaler distinction.',
      ],
      commonPitfalls: [
        'Charting "wheezing resolved—improving" when absent breath sounds actually signal complete bronchospasm and fatigue.',
        'Forgetting to divide 44 lb by 2.2 and approving an overdose calculated against 44 kg.',
        'Administering anxiolytics or sedatives to calm a hypoxic agitated child (suppresses respiratory drive).',
        'Instructing parents to use inhaled corticosteroids (fluticasone) instead of albuterol for sudden acute rescue attacks.',
      ],
      sampleOutline: [
        '1. Cues: SpO2 87%, RR 38, retractions, and fading wheezes signal silent-chest impending respiratory failure; keep child upright with caregiver.',
        '2. Weight Math: 44 lb / 2.2 = 20 kg -> Prednisolone safe window 20-40 mg/day (30 mg SAFE); 4-2-1 IV maintenance = 40 + 20 = 60 mL/hr.',
        '3. Rescue & Teach: Give O2 + nebulized albuterol/ipratropium + systemic corticosteroid; escalate if PaCO2 rises/lethargy worsens; verify parent spacer and controller-vs-rescue teach-back.',
      ],
      references: chapterReferences(5),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'nclex-ws-03',
      title: 'Workshop 3: High-Alert Anticoagulation & Bleeding Management (NGN 6-Step Case Study)',
      taskType: 'NGN 6-Step High-Alert Pharmacology & Hemorrhage Workshop',
      domainId: 'nclex-physiological-integrity',
      topicIds: ['RN5.3', 'RN5.4', 'RN1.3'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored NGN anticoagulation safety & bleeding rescue tabletop; INR/aPTT/HIT thresholds, antidotes, and blood-transfusion safety',
      prompt: 'Evaluate two sequential high-alert anticoagulation crises on a step-down unit: Client A on warfarin for atrial fibrillation (INR 6.4, melena, BP 92/56, HR 118, Hgb 7.4 g/dL) and Client B on IV unfractionated heparin (platelets dropped from 260,000 to 92,000/mm3 on Day 5 with new calf swelling)—sequencing reversal, safe blood transfusion, and HIT escalation.',
      stimulus: 'ISMP classifies anticoagulants among the highest-risk acute-care drugs. Nurses must rapidly match each agent to its lab and reversal agent (Warfarin -> INR / Vitamin K + 4-factor PCC; Heparin -> aPTT / Protamine Sulfate), spot Heparin-Induced Thrombocytopenia (>50% platelet plunge causing paradoxical thrombosis), and execute zero-error PRBC transfusion safety.',
      taskParts: [
        'Part A (Client A Warfarin Hemorrhage): Identify unstable GI hemorrhage cues, hold warfarin immediately, anticipate IV Vitamin K plus 4-factor PCC, establish two large-bore IVs, and perform safe two-RN PRBC transfusion steps (0.9% NS prime, 15-min bedside stay).',
        'Part B (Client B Suspected HIT): Compute the exact platelet drop percentage (`(260 - 92)/260 = 64.6% > 50%`), stop ALL heparin sources immediately (including flushes and coated lines), and prepare non-heparin anticoagulation (argatroban/bivalirudin).',
        'Part C (Discharge Safety Teaching): Outline steady dietary Vitamin K counseling (do NOT eliminate greens entirely), bleeding red flags (black tarry stools, hematuria, head injury), soft toothbrush/electric razor, and avoidance of NSAIDs/aspirin.',
      ],
      planningFrame: [
        { label: 'Client A: Urgent Bleeding Rescue', guidance: 'Hold warfarin, establish 2 large-bore IVs, type & crossmatch, administer IV Vitamin K + PCC, and monitor orthostatics/Hgb/INR.' },
        { label: 'Client A: Blood Transfusion Guardrails', guidance: 'Two-RN bedside verification, prime strictly with 0.9% NS, remain at bedside first 15 min, stop immediately + NEW NS tubing if reaction occurs.' },
        { label: 'Client B: HIT Recognition (>50% Drop)', guidance: 'Calculate 64.6% platelet drop + new DVT -> STOP all heparin (drip, SQ, flushes) immediately; avoid platelet transfusion unless active severe bleeding.' },
        { label: 'Long-Term Anticoagulant Teaching', guidance: 'Teach consistent weekly Vitamin K greens, electric razor, soft toothbrush, avoid NSAIDs/contact sports, and prompt INR follow-up.' },
      ],
      successCriteria: [
        'Holds warfarin immediately for INR 6.4 + GI hemorrhage and pairs Vitamin K / PCC with two-RN PRBC transfusion safety.',
        'Recognizes Client B\'s 64.6% platelet decline + new venous clot as HIT and discontinues ALL heparin products including flushes.',
        'Distinguishes non-heparin direct thrombin inhibitors (argatroban) from contraindicated LMWH (enoxaparin) in HIT.',
        'Provides accurate steady-Vitamin-K diet and bleeding-precaution discharge education.',
      ],
      commonPitfalls: [
        'Switching a suspected HIT client from unfractionated heparin to enoxaparin (LMWH cross-reacts with HIT antibodies!).',
        'Instructing a warfarin client to ban all spinach and broccoli permanently instead of keeping intake steady.',
        'Flushing existing blood-filled tubing with saline if Client A develops chills or flank pain during PRBC infusion.',
        'Treating warfarin toxicity with protamine sulfate instead of Vitamin K / PCC.',
      ],
      sampleOutline: [
        '1. Client A (Warfarin INR 6.4 + GI Bleed): Hold warfarin -> 2 large-bore IVs + 0.9% NS -> IV Vitamin K + 4F-PCC -> PRBC transfusion (2-RN check, 0.9% NS prime, 15-min bedside monitoring).',
        '2. Client B (HIT, 64.6% Plt Drop + DVT): STOP all heparin/flushes immediately (NEVER switch to enoxaparin) -> notify provider for PF4 antibody assay and non-heparin argatroban.',
        '3. Teaching: Consistent weekly Vitamin K intake, avoid NSAIDs/aspirin, soft toothbrush/electric razor, report melena/hematuria/falls immediately.',
      ],
      references: chapterReferences(5),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'nclex-ws-04',
      title: 'Workshop 4: Maternal Preeclampsia & Magnesium Sulfate Safety (NGN 6-Step Case Study)',
      taskType: 'NGN 6-Step Obstetrical Emergency & Pharmacology Workshop',
      domainId: 'nclex-health-promotion',
      topicIds: ['RN3.1', 'RN3.2', 'RN5.3'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored NGN maternal-fetal safety tabletop; severe preeclampsia criteria, magnesium sulfate toxicity math, and antidote rescue',
      prompt: 'Guide a 34-week primigravida admitted with preeclampsia with severe features (BP 168/108 mmHg, throbbing frontal headache, scotomata, RUQ epigastric pain, 3+ clonus, urine protein 3+) receiving IV magnesium sulfate (`4 g` loading dose over 20 min, then `2 g/hr` maintenance) through all six NGN steps—including rapid rescue when respirations drop to 10/min and patellar reflexes disappear.',
      stimulus: 'Obstetrical NGN cases test critical safety distinctions: magnesium sulfate prevents eclamptic seizures (therapeutic 4-7 mEq/L) while IV labetalol or hydralazine controls severe hypertension (>=160/110). Because magnesium is renally cleared, oliguria (<30 mL/hr) rapidly precipitates toxicity—absent DTRs, respiratory depression (<12/min), and cardiac arrest—requiring immediate infusion stop and IV Calcium Gluconate at the bedside.',
      taskParts: [
        'Part A (Severe Features & Antihypertensive/Seizure Plan): Cluster severe preeclampsia cues (BP >=160/110, headache, visual changes, RUQ pain/HELLP risk, 3+ clonus), initiate seizure precautions (padded rails, suction/O2, low-stimulation quiet room), and separate seizure prophylaxis (MgSO4) from BP control (IV labetalol/hydralazine).',
        'Part B (Infusion Rate & Toxicity Recognition): Compute the loading pump rate for 4 g MgSO4 in 100 mL over 20 minutes (`300 mL/hr`) and maintenance pump rate for 2 g/hr from a 20 g/500 mL bag (`50 mL/hr`), then identify oliguria (<30 mL/hr), absent DTRs, and RR 10/min as acute magnesium toxicity.',
        'Part C (Immediate Toxicity Rescue & Fetal Monitoring): Stop the MgSO4 infusion FIRST, support airway/oxygenation, administer bedside IV Calcium Gluconate (1 g over 3-5 min), notify provider, and verify continuous fetal heart rate baseline and variability.',
      ],
      planningFrame: [
        { label: 'Severe Preeclampsia & HELLP Alert', guidance: 'Flag BP 168/108, headache, visual spots, RUQ pain (check platelets, AST/ALT, hemolysis for HELLP), and 3+ DTR clonus.' },
        { label: 'Bedside Safety & Pump Math', guidance: 'Keep IV Calcium Gluconate at bedside; loading rate = 100 mL / (20/60 hr) = 300 mL/hr; maintenance = (2 g/hr / 0.04 g/mL) = 50 mL/hr.' },
        { label: 'Hourly Toxicity Surveillance', guidance: 'Monitor strict hourly Foley output (>= 30 mL/hr), respiratory rate (>= 12/min), patellar DTRs (expected 1+-2+), lung sounds, and serum Mg (4-7 mEq/L).' },
        { label: 'Emergency Antidote Rescue', guidance: 'At RR 10/min + absent DTRs: STOP MgSO4 immediately -> give O2 -> administer IV Calcium Gluconate -> check maternal/fetal status & notify provider.' },
      ],
      successCriteria: [
        'Distinguishes magnesium sulfate (eclampsia seizure prophylaxis) from IV labetalol/hydralazine (severe hypertension control) and screens RUQ pain for HELLP syndrome.',
        'Accurately computes loading pump rate (300 mL/hr) and maintenance rate (50 mL/hr) from standard MgSO4 concentrations.',
        'Recognizes oliguria (< 30 mL/hr), absent patellar DTRs, and RR < 12/min as magnesium toxicity.',
        'Stops the magnesium infusion FIRST and administers IV Calcium Gluconate while maintaining maternal oxygenation and fetal monitoring.',
      ],
      commonPitfalls: [
        'Increasing magnesium sulfate infusion rate to lower persistent BP 168/108 mmHg instead of giving ordered antihypertensives.',
        'Calling the provider to await a serum magnesium lab result before stopping the drip when RR is 10/min and DTRs are absent.',
        'Forgetting to track strict hourly urine output (< 30 mL/hr causes rapid renal accumulation of magnesium).',
        'Assuming normal maternal oxygenation guarantees fetal well-being without continuous EFM surveillance.',
      ],
      sampleOutline: [
        '1. Severe Features & Prep: BP 168/108, headache, visual changes, RUQ pain (draw HELLP labs), 3+ clonus -> seizure precautions, quiet dimmed room, Calcium Gluconate at bedside, IV labetalol for BP.',
        '2. Pump Rates: 4 g/100 mL over 20 min = 300 mL/hr; 2 g/hr from 20 g/500 mL (40 mg/mL) = 50 mL/hr; track strict hourly UOP >= 30 mL/hr, RR >= 12, DTRs.',
        '3. Toxicity Rescue: At RR 10/min + 0 DTRs -> STOP MgSO4 immediately -> apply O2 -> give IV Calcium Gluconate 1 g -> notify provider and verify fetal tracing.',
      ],
      references: chapterReferences(3),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];
}

function buildFlashcards(chapters) {
  const specs = [
    ['RN Exclusive Scope (EAT Rule) vs LPN/VN vs UAP', 'RN keeps Evaluation, initial Assessment, initial Teaching, care planning, IV push, blood init, and unstable clients. LPN/VN handles stable predictable clients (oral/IM/SQ meds, sterile dressings, reinforcing RN teaching); UAP handles stable non-invasive tasks.', 1],
    ['NGN Clinical Judgment 6 Steps & ABC Prioritization', 'NGN loop: Recognize Cues -> Analyze Cues -> Prioritize Hypotheses -> Generate Solutions -> Take Action -> Evaluate Outcomes. Always prioritize Airway/Breathing/Circulation, acute unexpected changes, and unstable clients over chronic stable baselines.', 1],
    ['Informed Consent: Provider Disclosure vs RN Witness Role', 'Only the performing provider may explain surgical risks, benefits, and alternatives (via certified interpreter if needed). The RN witnesses voluntary signature, checks freedom from sedation, and stops signing immediately if unanswered clinical questions remain.', 1],
    ['START Disaster Triage RPM Cutoffs (Red/Yellow/Green/Black)', 'In mass-casualty disasters: walking = Green; non-ambulatory with RR > 30/min, cap refill > 2 s, or unable to follow commands = Red (Immediate); stable major injuries = Yellow (Delayed); apneic after 1 airway reposition or pulseless = Black (Expectant).', 1],
    ['Airborne vs Droplet vs Contact (+ C. difficile) Precautions', 'Airborne (TB, Measles, Varicella) = negative-pressure AIIR + N95 + closed door. Droplet (Flu, Pertussis, Meningitis) = surgical mask within 3 ft. Contact (MRSA, VRE, RSV, C. diff) = gown + gloves; C. difficile spores strictly require soap and water.', 2],
    ['CDC PPE Donning vs Doffing Order', 'Don clean-to-dirty: Gown -> Mask/N95 -> Goggles -> Gloves. Doff dirty-to-clean: Gloves -> Goggles -> Gown -> Mask (remove N95 outside the closed airborne room and perform hand hygiene immediately).', 2],
    ['Restraint Safety, 4 Side Rails & Active Seizure Rescue', 'Never accept PRN restraints or raise all 4 side rails on confused clients; tie quick-release knots to the bed frame (never side rails). During active seizures, turn side-lying, pad head, time duration, and NEVER insert oral objects or hold limbs still.', 2],
    ['RACE/PASS Fire Protocol & Sterile Field Strike-Through', 'RACE: Rescue client in immediate danger -> Alarm -> Confine -> Extinguish/Evacuate. PASS: Pull -> Aim at base -> Squeeze -> Sweep. On sterile fields, outer 1-inch border and ANY moisture strike-through immediately contaminate the entire setup.', 2],
    ['Naegele Rule EDD & Placenta Previa vs Abruptio Placentae', 'Naegele EDD = LMP - 3 months + 7 days + 1 year. Placenta Previa = painless bright-red bleeding + soft uterus (strictly ZERO vaginal exams). Abruptio Placentae = painful dark-red bleeding + rigid board-like uterus + acute fetal distress.', 3],
    ['VEAL CHOP Intrapartum Monitoring & Late Decel Action', 'Variable = Cord compression (reposition first); Early = Head compression (benign); Accelerations = Okay; Late = Placental insufficiency -> STOP oxytocin FIRST, turn left-lateral, give IV bolus, apply O2, and notify provider.', 3],
    ['Postpartum Boggy Uterus & Newborn Apgar (0-10)', 'A boggy fundus displaced upward and right indicates a full bladder—support the lower segment, massage the fundus, and assist voiding. Score Apgar at 1 & 5 min (Appearance, Pulse, Grimace, Activity, Respirations): 7-10 routine, 4-6 stimulate, 0-3 resuscitate.', 3],
    ['Infant Safety, Live Vaccines & Delirium vs Dementia', 'Infants double birth weight by 6 mo, triple by 12 mo, sleep supine on bare firm mattress, and avoid honey <12 mo. Live vaccines (MMR, Varicella) are contraindicated in pregnancy/immunosuppression. Sudden fluctuating geriatric confusion = reversible Delirium.', 3],
    ['Therapeutic Communication & Hallucination Response', 'Use open-ended reflection, silence, and reality presentation; eliminate "Why?", false reassurance, and personal advice. For auditory hallucinations, validate fear, state you do not hear voices, and screen directly for command self-harm or violence.', 4],
    ['Suicide Red Flag (Sudden Calm) & Mandated Abuse Reporting', 'Sudden serenity or giving away cherished items in severe depression indicates a finalized suicide plan -> ask directly about plan/means and start continuous 1:1 observation + ligature sweep. Report suspected child/elder abuse on reasonable suspicion; screen IPV alone.', 4],
    ['Alcohol Withdrawal (CIWA-Ar + Thiamine) vs Opioid Overdose', 'Alcohol withdrawal (DTs peak 48-72 hr) is treated with CIWA-Ar benzodiazepines and IV Thiamine BEFORE dextrose (prevents Wernicke encephalopathy). Opioid overdose (pinpoint pupils, coma, RR <12) requires airway support + naloxone with re-sedation monitoring.', 4],
    ['Lithium, MAOIs, Clozapine & Serotonin Syndrome vs NMS', 'Lithium (0.6-1.2 mEq/L): steady Na+/fluids, avoid NSAIDs/thiazides. MAOIs: no tyramine (aged cheese/salami). Clozapine: weekly ANC (report fever/sore throat). Serotonin Syndrome = clonus/hyperreflexia; NMS = lead-pipe rigidity + high fever -> stop drug + dantrolene.', 4],
    ['PCA Safety, Enteral X-Ray Verification & Pressure Injury Stages', 'Only the client may press a PCA button (no family PCA by proxy). Verify initial NG feeding tube placement via X-ray and keep HOB 30-45 deg. Stages: S1 non-blanchable intact skin; S2 dermis/blister; S3 adipose fat; S4 exposed bone/tendon/muscle.', 5],
    ['IV Drip Rate, Vasoactive Infusion & Parkland Burn Formulas', 'Gravity drip: gtt/min = (mL * DropFactor) / min. Vasoactive pump: mL/hr = (mcg/kg/min * kg * 60) / (mcg/mL). Parkland burns: 4 mL * kg * %TBSA LR—infuse half in FIRST 8 hours from TIME OF BURN and half over next 16 hours.', 5],
    ['Warfarin/Heparin/Digoxin Labs, Antidotes & Insulin Mixing', 'Warfarin -> INR 2-3 (Vitamin K); Heparin -> aPTT 60-80 s (Protamine; >50% platelet drop = HIT -> stop all heparin). Digoxin 0.5-2.0 ng/mL (apical pulse <60 hold; low K+ = toxicity). Mix Regular (clear) before NPH (cloudy); NEVER mix Glargine or IV push KCl.', 5],
    ['Transfusion Reaction, CVC Air Embolism & Delayed TPN', 'Transfusion reaction (chills/flank pain/hives): STOP blood -> disconnect blood tubing -> NEW 0.9% NS line -> vitals & notify. CVC air embolism: clamp + left-lateral Trendelenburg + O2. Delayed TPN bag: hang D10W temporarily to prevent rebound hypoglycemia.', 5],
    ['ABG ROME, Anion Gap & Hyperkalemia ECG Rescue Order', 'Normal ABG: pH 7.35-7.45, PaCO2 35-45, HCO3 22-26; Anion Gap = Na - (Cl + HCO3) (>12 = DKA/lactate). Severe hyperkalemia (peaked T waves, wide QRS): give IV Calcium Gluconate FIRST to stabilize myocardium, then IV insulin + D50W to shift K+.', 6],
    ['Cardiac Arrest Rhythms, MAP Formula & Wound Evisceration', 'VF and Pulseless VT = Defibrillate + CPR; Asystole and PEA = NON-shockable (verify leads/pulse -> CPR + IV Epinephrine). MAP = (SBP + 2 * DBP) / 3 >= 65 mmHg. Abdominal evisceration: cover with sterile saline-soaked gauze, bend knees, never push organs back.', 6],
    ['Sepsis 1-Hour Bundle, Anaphylaxis & Left vs Right HF', 'Sepsis: lactate -> 2 blood cultures -> broad-spectrum IV antibiotics -> 30 mL/kg crystalloid -> norepinephrine if MAP < 65. Anaphylaxis: IM epinephrine FIRST. Left HF = pulmonary crackles/frothy sputum; Right HF = JVD, ascites, peripheral edema.', 6],
    ['DKA Sequence, Acute Stroke CT, ICP/Cushing & GCS <= 8', 'DKA: 0.9% NS fluids FIRST -> verify K+ >= 3.3 -> IV Regular insulin -> add D5W around glucose 250. Stroke: STAT non-contrast head CT before thrombolytics. Rising ICP: earliest sign = LOC change (Cushing triad is late). GCS <= 8 or burn hoarseness = intubate.', 6],
  ];

  return specs.map(([front, back, chNum], idx) => {
    const ch = chapters[chNum - 1];
    return {
      id: `nclex-fc-${String(idx + 1).padStart(2, '0')}`,
      front,
      back,
      domainId: ch.domainId,
      domain: ch.domain,
      chapterId: ch.id,
      references: chapterReferences(chNum),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMemoryAids(chapters) {
  const specs = [
    {
      title: 'Chapter 1 Anchor: E-A-T Scope & R-P-M Disaster Triage',
      mnemonic: 'E-A-T / R-P-M',
      content: 'RN owns E-A-T (Evaluation, initial Assessment, initial Teaching + unstable/IV push/blood). START Mass-Casualty Red flags = R-P-M: Respirations > 30/min, Perfusion cap refill > 2 s, Mental status unable to follow commands (apneic after airway open = Black).',
      tags: ['delegation', 'ngn', 'prioritization', 'start-triage'],
    },
    {
      title: 'Chapter 2 Anchor: M-T-V Airborne, R-A-C-E Fire & C-O-A-L Cane',
      mnemonic: 'M-T-V / R-A-C-E',
      content: 'Airborne negative-pressure AIIR + N95 = M-T-V (Measles, TB, Varicella). C. difficile = Soap & Water ONLY. Fire = R-A-C-E (Rescue -> Alarm -> Confine -> Extinguish) + P-A-S-S. Cane = C-O-A-L (Cane Opposite Affected Leg); Crutch stairs = Up-Good, Down-Bad.',
      tags: ['airborne', 'c-diff', 'fire-safety', 'sterile-field'],
    },
    {
      title: 'Chapter 3 Anchor: V-E-A-L C-H-O-P & L-I-O-N Late Decels',
      mnemonic: 'VEAL CHOP / LION',
      content: 'Variable=Cord (reposition), Early=Head (benign), Accel=Okay, Late=Placental Insufficiency -> STOP oxytocin + LION (Left-lateral tilt, IV fluid bolus, Oxygen 8-10 L/min, Notify). Previa = Painless + NO vaginal exam; MgSO4 toxicity -> Calcium Gluconate.',
      tags: ['veal-chop', 'obstetrics', 'apgar', 'magnesium-sulfate'],
    },
    {
      title: 'Chapter 4 Anchor: L-M-C-N High-Alert Psychopharmacology',
      mnemonic: 'L-M-C-N',
      content: 'L = Lithium (0.6-1.2, keep Na+/fluids, NO NSAIDs); M = MAOI (NO tyramine aged cheese/salami); C = Clozapine (ANC check for sore throat/fever); N = NMS (antipsychotic Lead-Pipe rigidity + fever -> dantrolene) vs SSRI Serotonin Syndrome (clonus/hyperreflexia).',
      tags: ['lithium', 'maoi', 'clozapine', 'nms'],
    },
    {
      title: 'Chapter 5 Anchor: W-H-D-T High-Alert Parenteral Safety',
      mnemonic: 'W-H-D-T',
      content: 'W = Warfarin (INR 2-3, Vit K); H = Heparin (aPTT 60-80 s, Protamine, >50% Plt drop = HIT); D = Digoxin (apical pulse >=60, watch low K+); T = Transfusion reaction (STOP blood + NEW 0.9% NS line) & TPN delay (hang D10W). Clear Regular BEFORE Cloudy NPH.',
      tags: ['anticoagulants', 'digoxin', 'transfusion', 'dosage-math'],
    },
    {
      title: 'Chapter 6 Anchor: R-O-M-E ABG, 65 MAP & 8 Intubate',
      mnemonic: 'ROME / 65 / 8',
      content: 'ROME (Respiratory Opposite, Metabolic Equal); High K+ peaked T -> Calcium Gluconate FIRST; MAP = (SBP + 2*DBP)/3 >= 65; DKA = 0.9% NS -> K+ check -> Regular Insulin; Stroke = STAT non-contrast CT first; GCS <= 8 or burn hoarseness = Intubate.',
      tags: ['abg', 'sepsis', 'dka', 'gcs-icp'],
    },
  ];

  return specs.map((spec, idx) => {
    const unit = NCLEX_CHAPTER_UNITS[idx];
    const chapter = chapters[idx];
    return {
      id: `nclex-aid-${String(idx + 1).padStart(2, '0')}`,
      chapterId: chapter.id,
      domainId: unit.domainId,
      domain: unit.shortLabel,
      title: spec.title,
      mnemonic: spec.mnemonic,
      content: spec.content,
      tags: spec.tags,
      references: chapterReferences(unit.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const unit = NCLEX_CHAPTER_UNITS[chIdx];
    chapter.sections.forEach((section, secIdx) => {
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const topicLabel = unit.topics[secIdx];
      const topicId = topicLabel.split(' ')[0];
      topicDiagnosticRoutes.push({
        id: `nclex-route-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: unit.domainId,
        chapterId: chapter.id,
        sectionId: section.id,
        title: `${topicId}: ${section.heading}`,
        itemIds: secItems.map((it) => it.id),
        flashcardId: flashcards[chIdx * 4 + secIdx]?.id || '',
        memoryAidId: memoryAids[chIdx]?.id || '',
        quickReferenceId: quickReference[chIdx]?.id || '',
        diagramId: diagrams[chIdx]?.id || '',
        playbookId: playbooks[Math.min(playbooks.length - 1, chIdx)]?.id || '',
        unscored: true,
        releaseEligible: false,
        reviewStatus: 'source-reviewed-editorial-pass',
      });
    });
  });

  const studySessionPlans = [
    ...NCLEX_CHAPTER_UNITS.map((unit, idx) => {
      const chId = chapters[idx].id;
      const chItems = items.filter((it) => (it.chapterIds || []).includes(chId)).slice(0, 15).map((it) => it.id);
      return {
        id: `nclex-session-${String(idx + 1).padStart(2, '0')}`,
        title: `Chapter ${unit.number} Focus Session: ${unit.shortLabel}`,
        sessionType: 'Client-Needs deep-dive block',
        durationMinutes: 45,
        domainId: unit.domainId,
        purpose: `Master ${unit.label} across 4 structured clinical lessons, active recall cards, inline checks, and ${chItems.length} NGN-aligned practice items.`,
        itemIds: chItems,
        steps: [
          { order: 1, id: 'lesson', label: 'Study chapter lessons', durationMinutes: 14, action: `Read all four sections of "${unit.label}" and verify the clinical decision matrices.` },
          { order: 2, id: 'retrieval', label: 'Active flashcard recall', durationMinutes: 6, action: 'Recall all 4 chapter flashcards aloud before checking the detailed clinical backs.' },
          { order: 3, id: 'checks', label: 'Inline knowledge checks', durationMinutes: 7, action: 'Complete all 4 chapter knowledge checks and review every rationale.' },
          { order: 4, id: 'drill', label: 'Targeted NGN item bank', durationMinutes: 18, action: `Complete ${chItems.length} linked ${unit.shortLabel} scenarios.` },
        ],
        unscored: true,
        releaseEligible: false,
      };
    }),
    {
      id: 'nclex-session-07',
      title: 'Delegation, Prioritization, Consent & Disaster Triage Sprint',
      sessionType: 'Management of Care mastery',
      durationMinutes: 40,
      domainId: 'nclex-safe-effective-care',
      purpose: 'Sharpen RN/LPN/UAP scope boundaries, ABC/unstable prioritization, informed consent witnessing, and START disaster tagging.',
      itemIds: items.filter((it) => ['RN1.1', 'RN1.2', 'RN1.3', 'RN1.4'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'qr', label: 'Quick-reference review', durationMinutes: 10, action: 'Review Quick Reference 1 covering EAT delegation, consent rules, and START RPM cutoffs.' },
        { order: 2, id: 'drill', label: '20-item leadership sprint', durationMinutes: 30, action: 'Complete 20 Management of Care prioritization and delegation scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'nclex-session-08',
      title: 'CDC Isolation Precautions, PPE Sequence & Patient Safety Drill',
      sessionType: 'Infection & safety sprint',
      durationMinutes: 35,
      domainId: 'nclex-safe-effective-care',
      purpose: 'Lock in Airborne/Droplet/Contact precautions, C. diff soap washing, PPE donning/doffing, RACE/PASS fire, and sterile-field rules.',
      itemIds: items.filter((it) => ['RN2.1', 'RN2.2', 'RN2.3', 'RN2.4'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'diag', label: 'Isolation diagram check', durationMinutes: 10, action: 'Review Diagram 2 matching pathogens to rooms, masks, and PPE removal sequence.' },
        { order: 2, id: 'drill', label: '20-item safety drill', durationMinutes: 25, action: 'Solve 20 isolation, fall/seizure, fire, and sterile-technique items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'nclex-session-09',
      title: 'Maternal-Newborn Safety & Psychopharmacology Guardrails Sprint',
      sessionType: 'OB & Psych integration',
      durationMinutes: 40,
      domainId: 'nclex-health-promotion',
      purpose: 'Combine VEAL CHOP, preeclampsia/MgSO4 rescue, Apgar scoring, suicide/withdrawal safety, and Lithium/MAOI/Clozapine/NMS monitoring.',
      itemIds: items.filter((it) => ['RN3.1', 'RN3.2', 'RN4.2', 'RN4.3', 'RN4.4'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Preeclampsia NGN workshop', durationMinutes: 15, action: 'Complete Workshop 4 covering severe preeclampsia and magnesium sulfate rescue.' },
        { order: 2, id: 'drill', label: '20-item OB/Psych sprint', durationMinutes: 25, action: 'Complete 20 combined obstetrical, neonatal, and psychosocial safety items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'nclex-session-10',
      title: 'Dosage Calculations, IV Drip Rates, Parkland & High-Alert Meds Lab',
      sessionType: 'Quantitative pharmacology lab',
      durationMinutes: 45,
      domainId: 'nclex-physiological-integrity',
      purpose: 'Master gtt/min, mL/hr, mg/kg/day, mcg/kg/min, Parkland burn fluid math, high-alert antidotes, HIT, and blood-transfusion safety.',
      itemIds: items.filter((it) => ['RN5.2', 'RN5.3', 'RN5.4'].includes(it.topicIds[0])).slice(0, 25).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Pediatric & Anticoag workshops', durationMinutes: 15, action: 'Work through Workshops 2 & 3 verifying safe weight-based dosing, HIT, and blood rescue.' },
        { order: 2, id: 'drill', label: '25-item pharm/math drill', durationMinutes: 30, action: 'Solve 25 verified pharmacology calculation, antidote, and parenteral items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'nclex-session-11',
      title: 'ABGs, Critical Electrolytes, Telemetry, Sepsis, DKA & Neuro-Burn Lab',
      sessionType: 'Critical-care escalation lab',
      durationMinutes: 45,
      domainId: 'nclex-physiological-integrity',
      purpose: 'Synthesize ABG ROME, Anion Gap, hyperkalemia rescue, MAP >= 65, shock/sepsis bundles, DKA order, stroke CT, ICP/GCS, and inhalation burns.',
      itemIds: items.filter((it) => ['RN6.1', 'RN6.2', 'RN6.3', 'RN6.4'].includes(it.topicIds[0])).slice(0, 25).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Sepsis NGN case workshop', durationMinutes: 15, action: 'Complete Workshop 1 computing MAP, 30 mL/kg bolus, and 1-hour sepsis sequence.' },
        { order: 2, id: 'drill', label: '25-item critical care drill', durationMinutes: 30, action: 'Solve 25 acid-base, hemodynamic, shock, endocrine, and neurologic scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'nclex-session-12',
      title: 'Full NGN Four-Category Stamina Rehearsal (48 Mixed Items)',
      sessionType: 'Cross-category licensure rehearsal',
      durationMinutes: 60,
      domainId: 'nclex-physiological-integrity',
      purpose: 'Rehearse sustained clinical judgment across all 4 official NCSBN Client Needs categories and all 24 blueprint topics.',
      itemIds: items.filter((_, i) => i % 5 === 0).slice(0, 48).map((it) => it.id),
      steps: [
        { order: 1, id: 'mixed', label: '48-item mixed clinical block', durationMinutes: 48, action: 'Complete 48 mixed scenarios spanning all 4 NCSBN Client Needs categories.' },
        { order: 2, id: 'debrief', label: 'Misconception playbook audit', durationMinutes: 12, action: 'Map any missed items to Playbooks 1-6 and restate each clinical safety rule.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
  ];

  const spacedReviewPlans = NCLEX_CHAPTER_UNITS.map((unit, idx) => ({
    id: `nclex-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: unit.domainId,
    title: `${unit.shortLabel} Spaced Retrieval Schedule`,
    diagnosticRouteId: topicDiagnosticRoutes[idx * 4]?.id || '',
    intervals: [
      { step: 1, hoursAfterInitial: 0, label: 'Day 0: Chapter lessons + 5-item diagnostic bank' },
      { step: 2, hoursAfterInitial: 24, label: 'Day 1: Chapter flashcards + targeted clinical retry' },
      { step: 3, hoursAfterInitial: 72, label: 'Day 3: NGN case-study workshop + transfer drill' },
      { step: 4, hoursAfterInitial: 168, label: 'Day 7: Quick-reference formulas + mixed timed check' },
    ],
    unscored: true,
    releaseEligible: false,
  }));

  const unitReviewRoutes = NCLEX_CHAPTER_UNITS.map((unit, idx) => {
    const chId = chapters[idx].id;
    const chItemIds = items.filter((i) => (i.chapterIds || []).includes(chId)).map((i) => i.id);
    return {
      id: `nclex-unit-route-${String(idx + 1).padStart(2, '0')}`,
      unitNumber: unit.number,
      domainId: unit.domainId,
      chapterId: chId,
      title: `Chapter ${unit.number} Consolidation: ${unit.shortLabel}`,
      purpose: `Consolidate "${unit.label}" across 4 clinical lessons, 4 inline knowledge checks, and ${chItemIds.length} linked practice items.`,
      itemIds: chItemIds,
      unscored: true,
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 65).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 65).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 65).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'nclex-ladder-foundation',
      stage: 'foundation',
      title: 'Ladder 1: Scope, Isolation, Milestones, Therapeutic Replies & Core Labs',
      description: 'Establish rapid baseline accuracy on RN/LPN/UAP delegation, CDC precautions, PPE order, therapeutic communication, basic dosage conversions, and normal lab windows.',
      itemIds: foundationalIds.length >= 20 ? foundationalIds : items.slice(0, 65).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'nclex-ladder-depth',
      stage: 'depth',
      title: 'Ladder 2: VEAL CHOP, Psychopharmacology, High-Alert Antidotes & ABG ROME',
      description: 'Connect obstetrical monitoring, lithium/MAOI/clozapine toxicities, anticoagulants, blood transfusion safety, Parkland/vasoactive math, and ABG/electrolyte compensation.',
      itemIds: moderateIds.length >= 20 ? moderateIds : items.slice(65, 130).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'nclex-ladder-transfer',
      stage: 'transfer',
      title: 'Ladder 3: Multi-System Deterioration, Sepsis, DKA/HHS, Stroke/ICP & START Triage',
      description: 'Master high-acuity NGN clinical judgment integrating shock bundles, lethal ECG rhythms, DKA potassium-insulin order, rising ICP/GCS <= 8, inhalation burns, and disaster triage.',
      itemIds: challengingIds.length >= 20 ? challengingIds : items.slice(-65).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
  ];

  // 3 balanced timed practice forms (80 items each covering all 4 NCSBN Client Needs categories = 240 total)
  const practiceForms = [0, 1, 2].map((formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length; i += 3) formItems.push(items[i].id);
    return {
      id: `nclex-form-${formIdx + 1}`,
      title: `NCLEX-RN NGN Independent Practice Form ${formIdx + 1}`,
      description: `Unofficial ${formItems.length}-question balanced sampler spanning all 4 official NCSBN Client Needs categories for timed pacing practice only; does not adapt via CAT or predict official NCLEX-RN licensure pass outcomes.`,
      estimatedMinutes: 95,
      itemIds: formItems,
      unscored: true,
      officialItem: false,
      scorePrediction: false,
      releaseEligible: false,
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildNclexWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
