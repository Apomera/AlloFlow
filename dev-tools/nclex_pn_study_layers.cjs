#!/usr/bin/env node
'use strict';

// NCLEX-PN (Practical Nurse — NGN) Foundation Pilot Native Study Layers:
// 20 flashcards (back >= 80c), 5 memory aids, 5 quick-reference cards, 30 glossary terms,
// 6 misconception playbooks, 4 unscored NCLEX-PN NGN Clinical Judgment & Scope Workshops,
// 20 topic diagnostic routes, 10 study sessions, 5 spaced review plans, 5 unit review routes,
// 3 review ladders, and 3 timed practice forms.

const { NCLEX_PN_CHAPTER_UNITS, chapterReferences } = require('./nclex_pn_blueprint.cjs');

function buildQuickReferenceCards() {
  const specs = [
    {
      title: 'Ch 1: Safe & Effective Care — LPN Scope, UAP Delegation, Isolation & Falls',
      formulas: [
        'LPN/LVN Core Scope: Stable predictable clients, focused data collection, PO/IM/SubQ/topical meds, sterile wound care, teaching reinforcement, and SBAR escalation to RN.',
        'PPE Order: Don clean-to-dirty (Gown -> Mask/N95 -> Goggles -> Gloves); Doff dirty-to-clean (Gloves -> Goggles -> Gown -> Mask/N95 outside closed room).',
        'Fire Emergency: RACE (Rescue -> Alarm -> Confine -> Extinguish/Evacuate) + PASS (Pull -> Aim at base -> Squeeze -> Sweep).',
      ],
      decisionRules: [
        'Keep RN-exclusive duties with the RN: initial admission assessment, nursing care-plan formulation, initial discharge teaching, IV push, blood initiation, and unstable clients.',
        'Delegate strictly routine non-invasive tasks on stable clients to UAP (hygiene, ambulation of stable clients, routine vitals, I&O recording, feeding without dysphagia).',
        'Reinforce RN teaching using open-ended teach-back; report unexpected clinical shifts to the RN or provider via concise SBAR (Situation, Background, Assessment, Recommendation).',
        'Airborne (TB, Measles, Varicella) = negative-pressure AIIR + N95; Droplet (Flu, Pertussis) = surgical mask within 3 ft; C. difficile = Contact + SOAP AND WATER.',
        'Exhaust least-restrictive fall alternatives first; NEVER raise all 4 side rails, never accept PRN restraints, and tie quick-release knots strictly to the bed frame.',
      ],
      cautions: [
        'Never document "incident report filed" inside the client medical record—chart only objective clinical facts.',
        'Outer 1-inch (2.5 cm) border and any moisture strike-through immediately contaminate a sterile field.',
        'Access EHR charts strictly for assigned clients; never discuss client details in public elevators or nursing hallways.',
      ],
      checklist: [
        'Confirm client stability before delegating any hygiene, ambulation, or vital-sign task to UAP.',
        'Verify handwashing with soap and water (not alcohol foam) after caring for any C. difficile resident.',
        'Check bed in lowest position, call light within reach, non-skid footwear, and clutter-free walkway before exiting.',
      ],
    },
    {
      title: 'Ch 2: Health Promotion — Maternal/Newborn Data, Lifespan Milestones & Vaccines',
      formulas: [
        'Naegele Rule EDD = LMP - 3 months + 7 days + 1 year; Infant Birth Weight doubles by 5-6 months and triples by 12 months.',
        'Postpartum BUBBLE-HE Check: Breasts, Uterus (firm midline), Bladder, Bowels, Lochia (rubra -> serosa -> alba), Episiotomy/Incision, Homan/calf, Emotional bonding.',
        'Newborn Normals: Temp 36.5-37.5 C (97.7-99.5 F), HR 110-160 bpm, RR 30-60/min, glucose >= 40-45 mg/dL, 6+ wet diapers/day by Day 5.',
      ],
      decisionRules: [
        'Report prenatal danger cues immediately to the RN/provider: facial/hand edema, severe headache, visual spots, BP >= 140/90, painless bright-red bleeding, or decreased fetal movement.',
        'For a boggy postpartum fundus displaced upward and right, assist voiding FIRST (full bladder prevents uterine contraction) and massage the fundus while supporting the lower segment.',
        'Place all newborns strictly supine on a firm bare crib mattress (zero pillows, crib bumpers, or loose blankets) and ban honey before 12 months (botulism risk).',
        'Distinguish pathologic newborn jaundice (< 24 hours of life -> report immediately) from benign physiologic jaundice (appearing Days 2-3).',
        'Reinforce live-vaccine contraindications (MMR, Varicella avoided in pregnancy/severe immunosuppression) while noting mild afebrile colds do not delay routine shots.',
      ],
      cautions: [
        'Never perform a digital vaginal exam on a client with painless third-trimester bleeding (suspected placenta previa).',
        'Administer infant IM vaccines strictly in the vastus lateralis (anterior-lateral thigh), never the dorsogluteal muscle.',
        'Keep rear-facing infant/toddler car seats secured in the back seat away from active front passenger airbags.',
      ],
      checklist: [
        'Verify umbilical cord stump stays clean, dry, and exposed above the folded diaper edge.',
        'Check toddler/preschooler safety reinforcement: locked medications/cleaners, choking foods cut small, water supervision.',
        'Confirm older adults receive annual influenza, pneumococcal, shingles (RZV), and age-appropriate cancer/bone density screening reinforcement.',
      ],
    },
    {
      title: 'Ch 3: Psychosocial Integrity — Therapeutic Replies, Grief, Dementia & Crisis Cues',
      formulas: [
        'Therapeutic Core Tools: Open-ended reflection, exploring feelings, restating, silence, reality orientation (for hallucinations), and calm validation.',
        'Non-Therapeutic Eliminations: "Why?" questions (defensive), false reassurance ("Everything will be fine"), personal advice, judging, or validating fixed delusions.',
        'Acute Delirium vs Chronic Dementia: Delirium = abrupt onset, fluctuating alertness, reversible (UTI, hypoxia, med side effect); Dementia = gradual months-to-years decline.',
      ],
      decisionRules: [
        'When a resident voices hopelessness, gives away belongings, or mentions self-harm, stay with the client, ensure immediate room safety, and notify the RN/provider immediately.',
        'For dementia sundowning or wandering in long-term care: maintain calm low-glare lighting, predictable routines, gentle validation/redirection, and wandering alarms—never argue facts.',
        'Recognize acute alcohol withdrawal cues (tremors, diaphoresis, tachycardia, visual hallucinations) early and report immediately to the RN for CIWA-Ar protocol escalation.',
        'For clients hearing auditory hallucinations, acknowledge their fear, state calmly that you do not hear the voices, and ask directly whether voices command harm.',
        'Maintain strict professional boundaries: decline expensive personal gifts, avoid sharing personal phone numbers, and honor cultural/religious diet and end-of-life preferences.',
      ],
      cautions: [
        'Never promise to keep a client\'s suicidal statement or suspected elder/child abuse disclosure "secret" from the care team.',
        'Sudden overnight confusion in a usually oriented older adult is an acute medical red flag (check SpO2, temp, glucose, UTI cues) rather than "normal aging."',
        'Approach agitated residents from the front at eye level in a calm low voice while keeping a clear unobstructed doorway exit.',
      ],
      checklist: [
        'Scan every psychosocial answer choice to remove "Why?", false reassurance, or changing the subject first.',
        'Differentiate expected bereavement sadness from complicated grief or active suicidal ideation.',
        'Report suspected caregiver neglect, unexplained patterned bruises, or financial exploitation immediately per mandated reporting law.',
      ],
    },
    {
      title: 'Ch 4: Basic Care & Pharmacology — Mobility, Skin Staging, 6 Rights & LPN Dosage Math',
      formulas: [
        'Oral/Liquid Formula: Dose = (Desired / Have) * Quantity; Weight Conversion: kg = lb / 2.2; Temperature: C = (F - 32) * 5/9, F = (C * 1.8) + 32.',
        'Gravity IV Drip Rate: gtt/min = (Volume mL * Drop Factor gtt/mL) / Time (minutes); Pump Rate: mL/hr = Volume mL / Hours.',
        'IM Max Volumes: Deltoid <= 1-2 mL (vaccines/small doses); Ventrogluteal (safest adult site) <= 3 mL; Vastus Lateralis <= 3 mL adult / <= 1 mL infant; SubQ 0.5-1.5 mL.',
      ],
      decisionRules: [
        'Follow cane COAL rule (Cane Opposite Affected Leg), keep walker tips flush without rolling wheels over curbs, and teach crutch stairs: "Up with the Good, Down with the Bad."',
        'Pressure Injury Staging: Stage 1 intact non-blanchable erythema; Stage 2 partial-thickness dermis/blister; Stage 3 full-thickness adipose fat; Stage 4 exposed bone/tendon/muscle; Unstageable slough/eschar.',
        'Verify 6 Medication Rights + 2 client identifiers before every pass; NEVER crush enteric-coated, extended-release (ER/XR), or sublingual tablets.',
        'Insulin Safety: draw Clear (Regular) BEFORE Cloudy (NPH); NEVER mix Glargine (Lantus); match peak-hypoglycemia windows (Lispro 1-2 hr, Regular 2-4 hr, NPH 4-12 hr).',
        'Check hold parameters BEFORE administering: apical pulse 60 sec for digoxin (hold < 60 bpm), BP/HR for beta-blockers, RR/sedation for opioids, and capillary glucose for insulin.',
      ],
      cautions: [
        'Never inject IM medications into the dorsogluteal site due to sciatic nerve and major gluteal vessel injury risk.',
        'Verify tube feeding placement and keep HOB elevated 30-45 degrees during and 30-60 minutes after bolus enteral feedings to prevent aspiration.',
        'Recognize LPN IV boundaries per state practice acts: maintain/monitor stable peripheral infusions and report infiltration/phlebitis—do NOT initiate blood products or RN-only IV push.',
      ],
      checklist: [
        'Double-check independent LPN/RN calculation on high-alert insulin, heparin, and pediatric mg/kg doses.',
        'Inspect oral mucosa and perform cheek check if swallowing difficulty or non-adherence is suspected.',
        'Reposition immobile residents at least every 2 hours using lift sheets (never drag skin across linens).',
      ],
    },
    {
      title: 'Ch 5: Risk Reduction & Adaptation — Vitals, Labs, Chronic Flare-Ups, Wounds & I&O',
      formulas: [
        'Net 24-Hour I&O Balance = Total Intake (PO + IV + Tube + Ice melted at 50%) - Total Output (Urine + Emesis + Drain + Liquid Stool).',
        'Core Lab Normals: K+ 3.5-5.0 mEq/L, Na+ 135-145 mEq/L, Glucose 70-100 mg/dL, Hgb 12-18 g/dL, Plt 150k-400k, INR 2.0-3.0 (warfarin), Digoxin 0.5-2.0 ng/mL.',
        'Minimum Adult Urine Output = >= 30 mL/hr; Rule of 15 for conscious hypoglycemia (< 70 mg/dL): 15 g fast carbs -> recheck in 15 min.',
      ],
      decisionRules: [
        'Post-operative data collection red flags to report IMMEDIATELY: bright-red saturated dressing, sudden hypotension/tachycardia, SpO2 drop, fever/purulent drainage, or wound dehiscence.',
        'For abdominal wound evisceration: stay with client, cover exposed viscera with sterile 0.9% NS-moistened gauze, flex knees slightly, and summon RN/provider urgently.',
        'Chronic Disease Escalation: Heart failure daily weight gain >= 2 lb/day or >= 5 lb/week -> report; COPD chronic target SpO2 88%-92% (avoid excessive O2 flow unless ordered); Diabetic foot care = lukewarm water, dry between toes, never soak or trim calluses.',
        'Tracheostomy Suctioning: pre-oxygenate, apply intermittent suction ONLY while withdrawing for <= 10-15 seconds, keep spare same-size & smaller obturator trach kit at bedside.',
        'Collect clean-catch midstream urine after front-to-back cleansing; check specimen label with two identifiers at bedside before sending.',
      ],
      cautions: [
        'Never ignore a sudden drop in urine output (< 30 mL/hr for 2 consecutive hours) or new crackles/orthopnea during IV fluid maintenance.',
        'Never give oral juice or glucose gel to an unresponsive or actively seizing hypoglycemic client (aspiration risk -> escalate immediately for glucagon/IV D50W).',
        'Verify nasal cannula oxygen safety: post No Smoking signs, avoid petroleum jelly on lips (use water-based lubricant), and pad behind ears.',
      ],
      checklist: [
        'Verify all liquid servings in mL (1 oz = 30 mL, 1 cup = 240 mL, 1 Tbsp = 15 mL, 1 tsp = 5 mL) before totaling shift I&O.',
        'Compare current vital signs and neuro checks against the client\'s documented baseline trend before calling SBAR.',
        'Clean surgical incisions from cleanest center outward using sterile gauze strokes (one swipe per swab).',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const unit = NCLEX_PN_CHAPTER_UNITS[idx];
    return {
      id: `nclexpn-qr-${String(idx + 1).padStart(2, '0')}`,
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
    ['Focused Data Collection', 'LPN/LVN systematic gathering of targeted vital signs, symptom changes, intake/output, and physical observations contributed to the RN-led care plan.', 1],
    ['Five Rights of Delegation', 'Safety framework governing task assignment to UAP: right task, right circumstance, right person, right direction/communication, and right supervision.', 1],
    ['SBAR Escalation Tool', 'Structured communication format (Situation, Background, Assessment, Recommendation) used by practical nurses to report acute changes cleanly to the RN or provider.', 1],
    ['Teaching Reinforcement', 'LPN/LVN duty to review, clarify, and verify client comprehension of an initial education plan already established by the RN or provider.', 1],
    ['Airborne Infection Isolation Room (AIIR)', 'Negative-pressure room with closed door and fit-tested N95 respirator required for tuberculosis, measles, and varicella.', 1],
    ['Clostridioides difficile Spore Hygiene', 'Contact-precaution requirement mandating soap-and-water handwashing because alcohol hand rubs fail to inactivate bacterial spores.', 1],
    ['RACE / PASS Fire Sequence', 'Emergency fire action order (Rescue, Alarm, Confine, Extinguish/Evacuate) paired with extinguisher steps (Pull, Aim at base, Squeeze, Sweep).', 1],
    ['Least-Restrictive Restraint Rule', 'Safety standard requiring non-restraint alternatives first, prohibiting PRN orders, and mandating quick-release knots tied to the movable bed frame.', 1],
    ['Naegele Rule', 'Obstetrical formula estimating due date by subtracting 3 months, adding 7 days, and adding 1 year from the first day of the last menstrual period.', 2],
    ['BUBBLE-HE Postpartum Check', 'Systematic practical-nursing postpartum data collection across Breasts, Uterus, Bladder, Bowels, Lochia, Episiotomy/incision, Homan/calves, and Emotion.', 2],
    ['Pathologic Newborn Jaundice', 'Yellow skin/sclera appearing within the first 24 hours of life indicating abnormal hemolysis and requiring immediate RN/provider notification.', 2],
    ['Safe Sleep Back-to-Sleep Standard', 'SIDS prevention guideline placing every infant supine on a firm bare crib mattress with zero loose blankets, bumpers, or soft toys.', 2],
    ['Vastus Lateralis Injection Site', 'Preferred anterior-lateral thigh intramuscular site for infants and toddlers, avoiding sciatic nerve and major vessel injury.', 2],
    ['Therapeutic Communication', 'Client-centered verbal and nonverbal techniques (open-ended questions, reflection, silence) that encourage expression without judgment or false reassurance.', 3],
    ['Validation and Redirection', 'Calm dementia-care strategy acknowledging the resident\'s underlying emotion and gently guiding attention to a safe comforting activity rather than arguing.', 3],
    ['Sundowning Syndrome', 'Late-afternoon or evening increase in confusion, pacing, and agitation in older adults with dementia managed through calm lighting and predictable routines.', 3],
    ['Acute Delirium vs Dementia', 'Delirium begins abruptly with fluctuating alertness from reversible triggers (UTI, hypoxia, medications), whereas dementia declines gradually over months or years.', 3],
    ['Command Hallucination', 'Auditory voice directing self-harm or violence that requires direct safety questioning, continuous observation, and immediate RN/provider escalation.', 3],
    ['COAL Cane Safety Rule', 'Ambulation alignment guideline standing for Cane Opposite Affected Leg, advancing the cane and weaker leg together before stepping with the stronger leg.', 4],
    ['Pressure Injury Staging (1-4 & Unstageable)', 'Skin-breakdown classification ranging from intact non-blanchable redness (Stage 1) to dermis/blister (Stage 2), fat (Stage 3), exposed bone/tendon (Stage 4), and slough/eschar (Unstageable).', 4],
    ['Ventrogluteal Intramuscular Site', 'Safest deep adult IM site located by palm-on-trochanter anatomical landmarks, free of major nerves and blood vessels and accommodating up to 3 mL.', 4],
    ['Six Rights of Medication Administration', 'Core LPN safety verification of right client (2 identifiers), right medication, right dose, right route, right time, and right documentation.', 4],
    ['Clear-Before-Cloudy Insulin Mixing', 'Standard vial-drawing sequence pulling short-acting Regular (clear) insulin into the syringe before intermediate-acting NPH (cloudy) insulin to prevent vial contamination.', 4],
    ['Enteric-Coated / Extended-Release Hold', 'Medication safety rule forbidding crushing or splitting EC/ER/XR tablets because altering the coating causes gastric irritation or toxic dose dumping.', 4],
    ['Rule of 15 Hypoglycemia Protocol', 'Conscious low-blood-glucose rescue (< 70 mg/dL): give 15 g rapid carbohydrate (4 oz juice or glucose tabs), recheck capillary glucose in 15 minutes, then follow with protein/starch.', 5],
    ['Net 24-Hour I&O Balance', 'Fluid-status calculation subtracting total measured outputs (urine, emesis, drains, liquid stool) from total oral, enteral, ice (50% volume), and IV intakes.', 5],
    ['Orthostatic Hypotension Check', 'Sequential lying-to-standing blood pressure and pulse screening signaling volume depletion or fall risk when SBP drops >= 20 mmHg or DBP drops >= 10 mmHg.', 5],
    ['Wound Dehiscence vs Evisceration', 'Dehiscence is partial or complete separation of surgical wound edges; evisceration is protrusion of internal organs requiring sterile moist saline gauze and urgent escalation.', 5],
    ['Tracheostomy Suctioning Limit', 'Airway-safety cap restricting each intermittent suction pass during catheter withdrawal to 10-15 seconds with pre-oxygenation and recovery pauses to prevent hypoxia.', 5],
    ['Therapeutic Warfarin INR Window', 'Target international normalized ratio of 2.0-3.0 for routine anticoagulation; values above range increase bleeding risk and require holding the dose and reporting to the RN/provider.', 5],
  ];

  return entries.map(([term, definition, chNum], idx) => {
    const ch = chapters[chNum - 1];
    return {
      id: `nclexpn-gloss-${String(idx + 1).padStart(2, '0')}`,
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
      id: 'nclexpn-mc-01',
      domainId: 'pn-safe-effective-care',
      title: 'Crossing LPN-to-RN Scope Boundaries or Over-Delegating to UAP',
      pattern: 'Accepting initial admission assessments, creating nursing care plans, initiating blood products, or delegating unstable clients and dysphagia feeding to UAP.',
      diagnosis: 'Confusing familiar bedside tasks with legal licensure authority under state Nurse Practice Acts.',
      repairSteps: [
        'Use the LPN boundary filter: LPNs collect focused data on stable clients, reinforce RN teaching, give PO/IM/SubQ/topical meds, and perform sterile dressings.',
        'Escalate immediately to the RN for initial assessments, care-plan creation, initial discharge teaching, unstable vitals, blood initiation, and RN-only IV push.',
        'Delegate to UAP strictly predictable non-invasive ADLs on stable clients—never initial ambulation, tube feedings, sterile dressings, or swallowing checks.',
      ],
      chapterNumber: 1,
    },
    {
      id: 'nclexpn-mc-02',
      domainId: 'pn-safe-effective-care',
      title: 'Alcohol Gel for C. difficile, Wrong PPE Removal & Raising All 4 Bed Rails',
      pattern: 'Sanitizing hands with alcohol gel after C. difficile care, removing gloves last, or pulling up all four side rails on confused long-term care residents.',
      diagnosis: 'Applying general clinic habits without checking spore resistance, contamination direction, or restraint-safety rules.',
      repairSteps: [
        'Wash with soap and water friction strictly after C. difficile or norovirus exposure; reserve alcohol rub for routine non-spore organisms.',
        'Doff PPE strictly dirty-to-clean: Gloves -> Goggles -> Gown -> Mask (removing N95 outside the closed airborne room).',
        'Keep 2-3 rails up at most (all 4 rails count as a restraint and increase climb-over falls), lower the bed, and use non-restraint bed/chair alarms.',
      ],
      chapterNumber: 1,
    },
    {
      id: 'nclexpn-mc-03',
      domainId: 'pn-health-promotion',
      title: 'Missing Full-Bladder Uterine Boggy Fundus, Early Jaundice & Honey Under 12 Months',
      pattern: 'Continuing fundal massage without checking bladder distension, dismissing jaundice at 14 hours of life as normal, or allowing honey/blankets in an infant crib.',
      diagnosis: 'Separating routine maternal-newborn teaching from urgent red-flag timing cutoffs.',
      repairSteps: [
        'Whenever a postpartum uterus feels boggy and shifted upward/right, assist voiding FIRST so the contracted uterus can clamp bleeding vessels.',
        'Report any newborn jaundice appearing before 24 hours of life immediately as pathologic hemolysis (physiologic appears Days 2-3).',
        'Reinforce Back-to-Sleep on a firm bare crib mattress, zero honey before age 12 months, and infant IM vaccines strictly in the vastus lateralis.',
      ],
      chapterNumber: 2,
    },
    {
      id: 'nclexpn-mc-04',
      domainId: 'pn-psychosocial-integrity',
      title: 'Arguing With Dementia Residents, Asking "Why?" & Missing Reversible Delirium',
      pattern: 'Correcting a confused resident harshly, asking "Why are you crying?", giving false reassurance, or labeling sudden overnight confusion as dementia progression.',
      diagnosis: 'Responding conversationally instead of using therapeutic communication and acute-versus-chronic cognitive screening.',
      repairSteps: [
        'Eliminate "Why?", false reassurance, personal advice, and agreeing with hallucinations on every psychosocial stem.',
        'In dementia care, validate the resident\'s feeling and redirect gently to a familiar calm routine rather than confronting memory errors.',
        'Treat sudden overnight confusion in an older adult as potential reversible Delirium—collect vitals, SpO2, glucose, and UTI symptoms and report via SBAR.',
      ],
      chapterNumber: 3,
    },
    {
      id: 'nclexpn-mc-05',
      domainId: 'pn-physiological-integrity',
      title: 'Crushing Extended-Release Pills, Mixing Glargine & Skipping Pre-Dose Hold Checks',
      pattern: 'Crushing ER/EC pills for an NG tube, drawing NPH before Regular insulin, mixing Glargine in one syringe, or giving digoxin without a full 60-second apical pulse.',
      diagnosis: 'Prioritizing medication-pass speed over pharmacology pharmacokinetics and safety hold parameters.',
      repairSteps: [
        'Never crush enteric-coated, extended-release (ER/XR), or sublingual medications—contact the RN/provider for a liquid or alternative order.',
        'Draw Clear (Regular) BEFORE Cloudy (NPH), NEVER mix Glargine (Lantus), and double-check all insulin doses with a second licensed nurse.',
        'Verify hold criteria BEFORE giving meds: 60-second apical pulse >= 60 for digoxin, BP/HR for antihypertensives, RR/sedation for opioids, and capillary glucose for insulin.',
      ],
      chapterNumber: 4,
    },
    {
      id: 'nclexpn-mc-06',
      domainId: 'pn-physiological-integrity',
      title: 'Forgetting Ice-Chip 50% I&O Rule, Over-Suctioning Trachs & Ignoring 2-lb HF Weight Gain',
      pattern: 'Recording 240 mL of ice chips as 240 mL intake, suctioning a tracheostomy for 25 seconds continuously, or failing to report a 3 lb overnight weight jump in heart failure.',
      diagnosis: 'Overlooking quantitative fluid-balance conventions and early chronic-disease decompensation thresholds.',
      repairSteps: [
        'Convert ice chips to exactly 50% liquid volume (240 mL ice = 120 mL intake) and convert household measures (1 oz = 30 mL, 1 cup = 240 mL) accurately.',
        'Limit each tracheostomy suction pass strictly to 10-15 seconds while withdrawing with intermittent suction, allowing oxygenation recovery between passes.',
        'Escalate heart failure daily weight gains >= 2 lb in 24 hours (or >= 5 lb in a week), urine output < 30 mL/hr, or sudden post-op bleeding immediately via SBAR.',
      ],
      chapterNumber: 5,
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

function buildNclexPnWorkshops() {
  return [
    {
      id: 'nclexpn-ws-01',
      title: 'LPN vs RN Scope & UAP Delegation Audit',
      taskType: 'NGN Clinical Judgment & Scope Workshop',
      domainId: 'pn-safe-effective-care',
      topicIds: ['PN1.1', 'PN1.2', 'PN1.3'],
      estimatedMinutes: 20,
      calculatorUse: 'Unscored LPN/RN/UAP legal delegation & shift-assignment tabletop audit',
      prompt: 'Audit a six-resident subacute rehabilitation assignment shared by one RN, one LPN/LVN, and two UAPs: (1) stable hip-arthroplasty resident needing oral acetaminophen and sterile incision dressing change, (2) newly admitted stroke client needing initial swallow screen and care plan, (3) stable COPD resident needing morning bed bath and routine vitals, (4) client receiving first unit of packed red blood cells, (5) chronic heart-failure resident with new SpO2 87% and frothy cough, and (6) stable diabetic resident needing reinforcement of RN foot-care teaching.',
      stimulus: 'NCLEX-PN Coordinated Care evaluates whether the practical nurse protects client safety by keeping stable predictable tasks within LPN scope, delegating routine non-invasive ADLs on stable clients to UAP, and immediately routing initial assessments, blood initiation, care planning, and acute instability to the RN.',
      taskParts: [
        'Part A (Scope Sorting): Assign each of the six clients/tasks strictly to RN, LPN/LVN, or UAP and state the legal scope rationale for each choice.',
        'Part B (Five Rights Verification): Draft exact UAP delegation instructions for the stable COPD resident including explicit vital-sign parameters to report back immediately.',
        'Part C (Acute Instability Escalation): Sequence the immediate bedside safety actions and concise SBAR report when the chronic heart-failure resident drops to SpO2 87%.',
      ],
      planningFrame: [
        { label: 'Step 1: RN-Exclusive Filter', guidance: 'Assign new stroke initial swallow screen/care plan, first PRBC blood transfusion initiation, and acute SpO2 87% heart-failure deterioration strictly to the RN.' },
        { label: 'Step 2: LPN/LVN Stable Scope', guidance: 'Assign stable hip-arthroplasty oral medication + sterile dressing change and stable diabetic foot-care teaching reinforcement to the LPN/LVN.' },
        { label: 'Step 3: UAP Safe Delegation', guidance: 'Delegate stable COPD morning hygiene and routine vitals to UAP with explicit reporting cutoffs (SpO2 < 88%, RR > 24, dyspnea, dizziness).' },
        { label: 'Step 4: SBAR Safety Handoff', guidance: 'Place the hypoxic heart-failure resident upright in High-Fowler, check oxygen delivery, and report exact vitals/lung cues to the RN immediately via SBAR.' },
      ],
      successCriteria: [
        'Routes initial stroke assessment/care plan, PRBC initiation, and unstable SpO2 87% client strictly to the RN.',
        'Retains stable oral meds, sterile dressing change, and teaching reinforcement within LPN/LVN scope.',
        'Delegates only stable routine hygiene/vitals to UAP with clear measurable report-back thresholds.',
        'Elevates HOB and escalates the acutely hypoxic resident immediately instead of delaying for routine shift report.',
      ],
      commonPitfalls: [
        'Allowing an experienced UAP to perform an initial stroke swallow screen or feed a client with known dysphagia.',
        'Having the LPN initiate a brand-new packed red blood cell transfusion independently.',
        'Confusing RN initial discharge education with LPN teaching reinforcement of an established plan.',
        'Delegating vital signs to UAP without specifying exact abnormal numbers that require immediate reporting.',
      ],
      sampleOutline: [
        '1. RN Only: New stroke initial swallow screen/care plan; PRBC transfusion initiation; acute hypoxic heart-failure client (SpO2 87%).',
        '2. LPN/LVN: Stable hip-replacement oral analgesic + sterile dressing change; reinforcing RN diabetic foot-care teaching with teach-back.',
        '3. UAP + Supervision: Stable COPD morning bath and routine vitals—instruct UAP to stop and report immediately if SpO2 < 88%, RR > 24, or new chest discomfort.',
      ],
      references: chapterReferences(1),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'nclexpn-ws-02',
      title: 'Safe Medication Administration & Dosage Verification Log',
      taskType: 'NGN Pharmacology & Practical Dosage Workshop',
      domainId: 'pn-physiological-integrity',
      topicIds: ['PN4.3', 'PN4.4', 'PN5.2'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored practical-nursing 6 Rights, hold-parameter, insulin-mixing, and dosage math audit',
      prompt: 'Complete a pre-pass LPN medication safety verification for four morning orders: (1) Digoxin 0.125 mg PO (supplied 0.25 mg scored tablets; resident apical pulse 54 bpm, serum K+ 3.1 mEq/L), (2) Amoxicillin oral suspension 375 mg PO (supplied 250 mg/5 mL), (3) Regular insulin 6 units + NPH insulin 14 units SubQ before breakfast (pre-meal glucose 184 mg/dL), and (4) Extended-release metoprolol succinate 50 mg ER for a resident with a gastrostomy (PEG) tube.',
      stimulus: 'Practical nurses administer the majority of routine oral, liquid, subcutaneous, and intramuscular medications across long-term care, clinic, and subacute settings. Preventing medication errors requires verifying dosage math, enforcing pre-dose physiological hold parameters, mixing clear-before-cloudy insulin safely, and refusing to crush extended-release formulations.',
      taskParts: [
        'Part A (Calculations & Hold Decisions): Compute exact tablet/liquid volumes for Orders 1 and 2 (`0.5 tablet`, `7.5 mL`) and identify WHY Order 1 must be HELD and reported immediately.',
        'Part B (High-Alert Insulin Sequence): Walk step-by-step through drawing Regular (6 units) and NPH (14 units) into one syringe (`20 units total`), identifying injection-site rotation and peak hypoglycemia windows.',
        'Part C (Formulation Safety): Explain why Order 4 (metoprolol succinate ER) cannot be crushed for a PEG tube and state the exact LPN follow-up action.',
      ],
      planningFrame: [
        { label: 'Order 1: Digoxin Math + Double Hold', guidance: '0.125 / 0.25 = 0.5 tablet, BUT HOLD immediately and report via SBAR because apical pulse is 54 bpm (< 60) AND K+ is 3.1 mEq/L (hypokalemia precipitates digoxin toxicity).' },
        { label: 'Order 2: Oral Suspension Math', guidance: '(375 mg / 250 mg) * 5 mL = 7.5 mL; measure strictly with a calibrated oral dosing syringe (never a household teaspoon).' },
        { label: 'Order 3: Clear-Before-Cloudy Insulin', guidance: 'Inject air into NPH (14 u) -> inject air into Regular (6 u) -> withdraw 6 u Regular (clear) -> withdraw 14 u NPH (cloudy) = 20 u total; independent 2-nurse check; ensure breakfast tray is present.' },
        { label: 'Order 4: Do-Not-Crush ER Guardrail', guidance: 'Never crush extended-release metoprolol (causes sudden toxic bradycardia/hypotension); hold administration and contact RN/provider/pharmacist for an immediate-release or liquid alternative.' },
      ],
      successCriteria: [
        'Calculates 0.5 tablet and 7.5 mL accurately and holds digoxin for both bradycardia (< 60 bpm) and hypokalemia (K+ 3.1 mEq/L).',
        'Sequences air injection and clear-before-cloudy withdrawal cleanly to 20 total units with two-nurse verification and meal timing.',
        'Refuses to crush extended-release metoprolol for PEG administration and escalates for a safe alternative formulation.',
        'Applies two client identifiers, six medication rights, and accurate MAR hold documentation across all four orders.',
      ],
      commonPitfalls: [
        'Administering 0.5 tablet of digoxin simply because the tablet math was easy while ignoring apical pulse 54 bpm and K+ 3.1.',
        'Withdrawing cloudy NPH before clear Regular insulin, contaminating the Regular vial with protamine.',
        'Crushing extended-release metoprolol in applesauce or water to flush down a PEG tube.',
        'Estimating 7.5 mL as "1.5 kitchen teaspoons" instead of measuring with a calibrated oral syringe.',
      ],
      sampleOutline: [
        '1. Digoxin: Math = 0.5 tab, ACTION = HOLD & report (apical pulse 54 < 60 bpm + hypokalemia K+ 3.1 raises toxicity risk).',
        '2. Amoxicillin: (375 / 250) * 5 = 7.5 mL measured in calibrated oral syringe after verifying penicillin-allergy status.',
        '3. Insulin: Air 14 u NPH -> Air 6 u Regular -> Draw 6 u Clear Regular -> Draw 14 u Cloudy NPH (20 u total); 2-nurse double check; give SubQ abdomen with breakfast present.',
        '4. Metoprolol ER via PEG: DO NOT CRUSH -> contact RN/provider/pharmacist for immediate-release or liquid substitute.',
      ],
      references: chapterReferences(4),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'nclexpn-ws-03',
      title: 'Post-Operative Data Collection & SBAR Escalation Brief',
      taskType: 'NGN Post-Operative Surveillance & SBAR Workshop',
      domainId: 'pn-physiological-integrity',
      topicIds: ['PN5.1', 'PN5.2', 'PN5.4'],
      estimatedMinutes: 20,
      calculatorUse: 'Unscored post-op vital-trend, net I&O balance, evisceration-safety, and SBAR communication tabletop',
      prompt: 'Evaluate a 62-year-old post-operative Day 1 open-cholecystectomy client whose 08:00 baseline was BP 126/76, HR 82, RR 16, SpO2 97%, Temp 37.0 C, urine output 50 mL/hr, dressing dry. At 13:00 you collect BP 94/58, HR 116, RR 24, SpO2 92%, cool clammy skin, bright-red blood soaking through the abdominal dressing, and only 18 mL urine over the past 2 hours (shift IV intake 600 mL, ice chips 120 mL, total shift urine 110 mL, Jackson-Pratt drain 145 mL sanguineous).',
      stimulus: 'LPN/LVN post-operative surveillance focuses on trending serial vitals, surgical dressings, drains, and net fluid I&O so early hemorrhage or shock is escalated immediately to the RN and surgical provider via crisp, quantitative SBAR rather than passively charted.',
      taskParts: [
        'Part A (Cue Trend & Net I&O Math): Identify all five deteriorating hemodynamic/bleeding cues and compute exact shift intake (`600 + 60 = 660 mL`), output (`110 + 145 = 255 mL`), net balance (`+405 mL`), and hourly urine rate (`9 mL/hr < 30 mL/hr`).',
        'Part B (Immediate Bedside Safety): List exact LPN-scope bedside actions before leaving the room (reinforce dressing—never strip surgical tape prematurely unless ordered, elevate legs/supine as tolerated, apply ordered O2, summon RN immediately).',
        'Part C (Structured SBAR Report): Draft a 4-part SBAR call delivering exact baseline-versus-current numbers, dressing/JP drain volume, and clear action request.',
      ],
      planningFrame: [
        { label: 'Cue Cluster: Early Hemorrhagic Shock', guidance: 'BP plunged 126/76 -> 94/58, HR jumped 82 -> 116, RR 24, SpO2 92%, cool clammy skin, saturated bright-red dressing, JP drain 145 mL, UOP 9 mL/hr.' },
        { label: 'Exact I&O Verification', guidance: 'Ice chips count at 50%: 120 mL ice = 60 mL liquid; Total Intake = 600 + 60 = 660 mL; Total Output = 110 + 145 = 255 mL; Hourly UOP = 18 mL / 2 hr = 9 mL/hr (oliguria!).' },
        { label: 'Immediate LPN Bedside Actions', guidance: 'Stay with client/press call bell for RN, reinforce saturated dressing with sterile gauze + firm pressure (mark border), check IV patency, support oxygenation, keep NPO for possible OR return.' },
        { label: 'Concise Quantitative SBAR', guidance: 'S: Acute post-op bleeding & hypotension. B: Day 1 open cholecystectomy, stable at 08:00. A: BP 94/58, HR 116, SpO2 92%, saturated dressing, 145 mL red JP output, UOP 9 mL/hr. R: Immediate RN/surgeon bedside evaluation, STAT Hgb/Hct, fluid resuscitation.' },
      ],
      successCriteria: [
        'Accurately converts 120 mL ice chips to 60 mL liquid, totaling 660 mL intake, 255 mL output, and 9 mL/hr oliguria (< 30 mL/hr).',
        'Identifies compensatory tachycardia, hypotension, oliguria, and bright-red saturated dressing as acute post-operative hemorrhage.',
        'Reinforces the saturated dressing with sterile gauze rather than removing original surgical tape blindly, keeps client NPO, and summons RN urgently.',
        'Delivers a complete, numbers-backed SBAR report comparing 08:00 baseline against 13:00 acute deterioration.',
      ],
      commonPitfalls: [
        'Counting 120 mL of ice chips as 120 mL fluid intake instead of 50% (60 mL).',
        'Leaving an acutely hypotensive bleeding client alone while walking down the hall to look for the RN.',
        'Charting "dressing saturated, will recheck in 1 hour" without escalating immediately.',
        'Offering oral water to a clammy thirsty post-op client who may require emergency surgical re-exploration.',
      ],
      sampleOutline: [
        '1. Cues & I&O: BP 94/58, HR 116, SpO2 92%, cool skin, soaked bright-red dressing, JP 145 mL, UOP 18 mL/2 hr (9 mL/hr); Intake = 600 + 60 (ice 50%) = 660 mL; Output = 255 mL.',
        '2. Bedside Action: Call RN immediately to bedside, reinforce dressing with sterile pads, apply O2, keep NPO, verify patent IV site, monitor vitals q5-15 min.',
        '3. SBAR: Report exact 08:00-vs-13:00 vitals, saturated dressing, 145 mL JP red output, and oliguria; request immediate bedside surgical evaluation and STAT CBC.',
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
      id: 'nclexpn-ws-04',
      title: 'Long-Term Care Fall, Pressure-Injury & Dementia Safety Plan',
      taskType: 'NGN Long-Term Care Safety & Comfort Workshop',
      domainId: 'pn-psychosocial-integrity',
      topicIds: ['PN1.4', 'PN3.3', 'PN4.2'],
      estimatedMinutes: 20,
      calculatorUse: 'Unscored long-term care environmental safety, skin staging, and dementia sundowning plan',
      prompt: 'Design an LPN-scope safety and comfort shift plan for an 84-year-old long-term care resident with moderate Alzheimer dementia who paces agitatedly at 17:30 ("sundowning"), attempted to climb out of bed last night when three rails were raised, has orthostatic dizziness after starting a new evening antihypertensive, and shows a 2 cm intact non-blanchable reddened area over the sacrum (albumin 2.9 g/dL, BMI 18.2).',
      stimulus: 'Long-term care and rehabilitation settings represent major NCLEX-PN testing environments where practical nurses integrate fall prevention, least-restrictive dementia care, pressure-injury staging, and nutrition reinforcement to protect frail older adults without resorting to restraints.',
      taskParts: [
        'Part A (Dementia & Least-Restrictive Fall Plan): Replace unsafe restraint habits with 5 concrete fall-and-wandering interventions addressing evening sundowning and orthostatic dizziness.',
        'Part B (Pressure-Injury Staging & Skin Plan): Classify the sacral lesion accurately (`Stage 1` intact non-blanchable erythema) and design a repositioning, offloading, moisture, and high-protein nutrition reinforcement plan.',
        'Part C (Delirium vs Dementia Escalation Check): Specify which sudden next-morning cognitive or vital-sign changes would signal reversible acute Delirium requiring immediate SBAR escalation.',
      ],
      planningFrame: [
        { label: 'Least-Restrictive Fall Controls', guidance: 'Lower bed to floor/mat height, max 2 upper rails (NEVER all 4), bed/chair exit alarm, room near nurses\' station, non-skid socks, sit dangling 1-2 min before standing (orthostatics), scheduled toileting.' },
        { label: 'Sundowning Calm Redirection', guidance: 'Close blinds before dusk to eliminate shadows, keep soft warm lighting, reduce hallway glare/noise, validate feelings calmly, and offer a familiar structured activity (folding towels, calm music).' },
        { label: 'Stage 1 Sacral Skin Rescue', guidance: 'Classify intact non-blanchable redness as Stage 1 -> turn q2h using draw sheet (never drag, never massage reddened bony skin!), elevate heels, moisture barrier, high-protein/Vit C/zinc reinforcement.' },
        { label: 'Acute Delirium Red Flags', guidance: 'Report abrupt morning lethargy, fluctuating attention, fever, dysuria/foul urine, SpO2 drop, or new hallucination immediately—treat as reversible acute Delirium (UTI/hypoxia/med effect), not baseline dementia.' },
      ],
      successCriteria: [
        'Rejects 4 side rails and physical/chemical restraints in favor of low bed, floor mats, exit alarms, scheduled toileting, and orthostatic pause.',
        'Uses calm lighting, validation, and familiar quiet redirection for 17:30 sundowning instead of confrontation.',
        'Identifies intact non-blanchable erythema as Stage 1 pressure injury and avoids massaging reddened bony prominences.',
        'Separates chronic baseline dementia from abrupt fluctuating acute Delirium cues requiring prompt SBAR escalation.',
      ],
      commonPitfalls: [
        'Raising all four side rails "for safety," which legally constitutes a restraint and increases catastrophic climb-over falls.',
        'Vigorously massaging the reddened sacral skin to "improve circulation" (causes deep-tissue shear damage!).',
        'Arguing logically with an agitated resident during sundowning instead of validating emotions and redirecting calmly.',
        'Assuming sudden overnight confusion after a new antihypertensive is simply worsening Alzheimer disease.',
      ],
      sampleOutline: [
        '1. Fall & Orthostatic Plan: Bed lowest with floor mats, max 2 rails, bed alarm, room near station, dangle legs 2 min before standing, non-skid footwear, q2h toileting.',
        '2. Sundowning & Dementia: Soft evening lighting before dusk, low noise, calm validation + folding/music redirection, report orthostatic BP drops to RN for medication timing review.',
        '3. Stage 1 Sacrum & Delirium Watch: Reposition q2h via lift sheet (zero massage on reddened bone), barrier cream, protein/fluid reinforcement; immediately SBAR any sudden fluctuating alertness, fever, or UTI signs.',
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
    ['LPN/LVN Scope vs RN Exclusive Duties vs UAP Delegation', 'LPN/LVN cares for stable predictable clients (focused data collection, PO/IM/SubQ/topical meds, sterile wound care, teaching reinforcement). RN keeps initial assessment, care-plan creation, initial teaching, blood initiation, IV push, and unstable clients; UAP handles stable non-invasive ADLs.', 1],
    ['SBAR Reporting, HIPAA Privacy & Incident Report Rule', 'Escalate acute changes using SBAR (Situation, Background, Assessment, Recommendation). Access EHR charts strictly for assigned clients, and NEVER chart "incident report filed" inside the patient medical record—document only objective clinical facts.', 1],
    ['CDC Isolation Precautions & C. difficile Hand Hygiene', 'Airborne (TB, Measles, Varicella) = negative-pressure AIIR + fit-tested N95 + closed door. Droplet (Flu, Pertussis, Mumps) = surgical mask within 3 ft. Contact (MRSA, VRE, C. diff) = gown + gloves; C. difficile spores strictly require soap and water.', 1],
    ['PPE Donning/Doffing, RACE/PASS Fire & Restraint Safety', 'Don: Gown -> Mask/N95 -> Goggles -> Gloves; Doff: Gloves -> Goggles -> Gown -> Mask (N95 outside closed room). Fire: RACE + PASS. Never raise all 4 side rails, never accept PRN restraints, and tie quick-release knots strictly to the movable bed frame.', 1],
    ['Prenatal Danger Signs & Placenta Previa Safety Rule', 'Report BP >= 140/90, severe headache, visual spots, facial/hand edema, RUQ pain, decreased fetal kicks, or vaginal bleeding immediately to the RN/provider. For painless bright-red third-trimester bleeding (Placenta Previa), enforce strictly ZERO vaginal exams.', 2],
    ['Postpartum BUBBLE-HE & Boggy Displaced Fundus Action', 'Collect postpartum data across Breasts, Uterus, Bladder, Bowels, Lochia (rubra -> serosa -> alba), Episiotomy, Calves, and Emotion. If the fundus feels boggy and shifted upward/right, assist voiding FIRST (full bladder prevents uterine contraction) and massage gently.', 2],
    ['Newborn Safe Sleep, Early Jaundice & Honey Restriction', 'Place newborns supine on a firm bare crib mattress (no pillows, bumpers, or loose blankets) to prevent SIDS. Report jaundice before 24 hours of life immediately (pathologic hemolysis). Avoid honey under 12 months due to infant botulism risk.', 2],
    ['Lifespan Milestones, Vastus Lateralis & Live Vaccines', 'Infants double birth weight by 5-6 months and triple by 12 months. Give infant IM vaccines strictly in the vastus lateralis (never dorsogluteal). Live vaccines (MMR, Varicella) are avoided in pregnancy and severe immunosuppression; mild colds are not contraindications.', 2],
    ['Therapeutic Communication Tools vs Exam Traps to Eliminate', 'Select open-ended exploration, reflecting feelings, restating, and calm silence. Immediately eliminate "Why?" questions (trigger defensiveness), false reassurance ("Everything will be fine"), giving personal advice, judging, or changing the subject.', 3],
    ['Grief Support, Cultural Humility & Professional Boundaries', 'Honor cultural/religious diet and end-of-life rituals, verify interpreter use for clinical communication, and listen without rushing grief stages. Maintain firm boundaries: decline expensive gifts and never share personal phone numbers or secrets.', 3],
    ['Dementia Validation/Sundowning vs Acute Reversible Delirium', 'Manage dementia sundowning with soft lighting before dusk, calm routine, validation, and gentle redirection (never argue). Treat sudden overnight fluctuating confusion in an older adult as reversible acute Delirium (check SpO2, vitals, glucose, UTI cues) and report via SBAR.', 3],
    ['Hallucinations, Suicide Safety & Alcohol Withdrawal Cues', 'For auditory hallucinations, validate fear, state calmly you do not hear the voices, and screen directly for command harm. Stay with any client expressing suicidal thoughts, remove hazards, and escalate immediately—also report early tremors, sweating, and tachycardia in alcohol withdrawal.', 3],
    ['Cane COAL Rule, Crutch Stairs & Enteral Aspiration Safety', 'Cane = COAL (Cane Opposite Affected Leg). Crutch stairs = "Up with the Good, Down with the Bad." For enteral tube feedings, verify placement per policy and keep HOB elevated 30-45 degrees during and 30-60 minutes after bolus feeds.', 4],
    ['Pressure Injury Staging (Stages 1-4) & Skin Protection', 'Stage 1 = intact non-blanchable redness (NEVER massage bony skin!); Stage 2 = partial-thickness dermis/blister; Stage 3 = full-thickness adipose fat; Stage 4 = exposed bone, tendon, or muscle. Turn immobile residents q2h with lift sheets and reinforce protein/fluid intake.', 4],
    ['Six Rights, Do-Not-Crush Rule & Adult IM Site Limits', 'Verify 6 Rights + 2 client identifiers before every medication. NEVER crush enteric-coated, extended-release (ER/XR), or sublingual pills. Safest adult IM site is ventrogluteal (up to 3 mL); deltoid <= 1-2 mL; avoid dorsogluteal due to sciatic nerve injury.', 4],
    ['Insulin Mixing, Peak Windows & High-Alert Hold Checks', 'Draw Clear (Regular) BEFORE Cloudy (NPH); NEVER mix Glargine (Lantus). Watch peak hypoglycemia (Lispro 1-2 hr, Regular 2-4 hr, NPH 4-12 hr). Always check hold cutoffs first: apical pulse 60 s < 60 for digoxin, BP/HR for beta-blockers, RR/sedation for opioids.', 4],
    ['Orthostatic Vitals, Rule of 15 & Clean-Catch Urine Collection', 'Orthostatic drop (>= 20 mmHg SBP or >= 10 mmHg DBP standing) signals volume depletion and fall risk. Conscious hypoglycemia (< 70 mg/dL) = Rule of 15 (15 g fast carbs -> recheck in 15 min). Clean-catch urine requires front-to-back cleansing and midstream collection.', 5],
    ['Core Lab Thresholds & Post-Op Hemorrhage Escalation', 'Know key cutoffs: K+ 3.5-5.0, Na+ 135-145, glucose 70-100, warfarin INR 2.0-3.0, digoxin 0.5-2.0, minimum urine output >= 30 mL/hr. Escalate post-op saturated bright-red dressings, BP drop, rising HR, or oliguria immediately via SBAR.', 5],
    ['Chronic Disease Red Flags (Heart Failure, COPD, Diabetes)', 'Heart failure daily weight gain >= 2 lb/day (or >= 5 lb/week) requires immediate reporting. Chronic hypercapnic COPD typically targets SpO2 88%-92%. Reinforce daily diabetic foot inspection, lukewarm washes, drying between toes, and never cutting calluses.', 5],
    ['Sterile Wound Evisceration, Trach Suctioning & 50% Ice I&O', 'For abdominal evisceration, cover exposed organs with sterile 0.9% NS-soaked gauze, bend knees, and summon RN/surgeon urgently. Suction tracheostomies intermittently while withdrawing for <= 10-15 seconds. Record ice chips at 50% melted liquid volume (1 oz = 30 mL).', 5],
  ];

  return specs.map(([front, back, chNum], idx) => {
    const ch = chapters[chNum - 1];
    return {
      id: `nclexpn-fc-${String(idx + 1).padStart(2, '0')}`,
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
      title: 'Chapter 1 Anchor: S-T-A-B-L-E LPN Scope, M-T-V Airborne & R-A-C-E Fire',
      mnemonic: 'STABLE / MTV / RACE',
      content: 'LPN/LVN handles STABLE predictable clients (focused data, PO/IM/SubQ meds, sterile dressings, reinforcing teaching) while RN owns initial assessment/teaching/care plan/blood/IV push. Airborne = M-T-V (Measles, TB, Varicella: negative-pressure AIIR + N95). C. diff = Soap & Water. Fire = RACE + PASS.',
      tags: ['lpn-scope', 'delegation', 'isolation', 'fire-safety'],
    },
    {
      title: 'Chapter 2 Anchor: B-U-B-B-L-E-H-E Postpartum & Back-to-Sleep Newborn',
      mnemonic: 'BUBBLE-HE / 24-HR',
      content: 'BUBBLE-HE checks Breasts, Uterus (boggy right-shifted = empty bladder FIRST), Bladder, Bowels, Lochia, Episiotomy, Calves, Emotion. Newborn jaundice < 24 hours = Pathologic (report STAT). Always Back-to-Sleep on firm bare crib mattress, zero honey < 12 mo, infant IM = Vastus Lateralis.',
      tags: ['postpartum', 'newborn', 'safe-sleep', 'vaccines'],
    },
    {
      title: 'Chapter 3 Anchor: V-A-L-I-D Dementia & Acute Delirium Check',
      mnemonic: 'VALID / NO-WHY',
      content: 'In psychosocial stems, eliminate "Why?", false reassurance, and personal advice immediately. In dementia sundowning, VALIDate feelings and redirect calmly in soft evening light. Abrupt fluctuating overnight confusion = acute reversible Delirium (check SpO2, temp, glucose, UTI -> SBAR).',
      tags: ['therapeutic-communication', 'dementia', 'delirium', 'crisis'],
    },
    {
      title: 'Chapter 4 Anchor: C-O-A-L Cane, Clear-Before-Cloudy & 6 Rights',
      mnemonic: 'COAL / CLEAR-CLOUDY',
      content: 'Cane = COAL (Cane Opposite Affected Leg); Crutches = Up-Good, Down-Bad. NEVER crush ER/EC/SL tablets. Draw Clear (Regular) BEFORE Cloudy (NPH); NEVER mix Glargine. Adult safest IM = Ventrogluteal (<= 3 mL). Always check digoxin 60-sec apical pulse (>= 60) and K+ before dosing.',
      tags: ['mobility', 'pressure-injury', 'dosage-math', 'insulin'],
    },
    {
      title: 'Chapter 5 Anchor: 15-15 Hypoglycemia, 30 mL/hr UOP & 50% Ice I&O',
      mnemonic: '15-15 / 30 / 50%',
      content: 'Conscious glucose < 70 = 15 g fast carbs -> recheck in 15 min. Adult minimum urine output = 30 mL/hr (report oliguria). Ice chips count at 50% volume (1 oz = 30 mL, 1 cup = 240 mL). Trach suction <= 10-15 sec on withdrawal; HF weight gain >= 2 lb/day -> SBAR.',
      tags: ['hypoglycemia', 'fluid-balance', 'tracheostomy', 'post-op'],
    },
  ];

  return specs.map((spec, idx) => {
    const unit = NCLEX_PN_CHAPTER_UNITS[idx];
    const chapter = chapters[idx];
    return {
      id: `nclexpn-aid-${String(idx + 1).padStart(2, '0')}`,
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
    const unit = NCLEX_PN_CHAPTER_UNITS[chIdx];
    chapter.sections.forEach((section, secIdx) => {
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const topicLabel = unit.topics[secIdx];
      const topicId = topicLabel.split(' ')[0];
      topicDiagnosticRoutes.push({
        id: `nclexpn-route-${topicId.toLowerCase().replace('.', '-')}`,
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
    ...NCLEX_PN_CHAPTER_UNITS.map((unit, idx) => {
      const chId = chapters[idx].id;
      const chItems = items.filter((it) => (it.chapterIds || []).includes(chId)).slice(0, 15).map((it) => it.id);
      return {
        id: `nclexpn-session-${String(idx + 1).padStart(2, '0')}`,
        title: `Chapter ${unit.number} Focus Session: ${unit.shortLabel}`,
        sessionType: 'Client-Needs practical nursing block',
        durationMinutes: 45,
        domainId: unit.domainId,
        purpose: `Master ${unit.label} across 4 structured practical-nursing lessons, active recall flashcards, inline checks, and ${chItems.length} NGN-aligned LPN items.`,
        itemIds: chItems,
        steps: [
          { order: 1, id: 'lesson', label: 'Study chapter lessons', durationMinutes: 14, action: `Read all four sections of "${unit.label}" and review the clinical decision matrices.` },
          { order: 2, id: 'retrieval', label: 'Active flashcard recall', durationMinutes: 6, action: 'Recall all 4 chapter flashcards aloud before revealing the detailed backs.' },
          { order: 3, id: 'checks', label: 'Inline knowledge checks', durationMinutes: 7, action: 'Complete all 4 chapter knowledge checks and audit each clinical rationale.' },
          { order: 4, id: 'drill', label: 'Targeted LPN item bank', durationMinutes: 18, action: `Complete ${chItems.length} linked ${unit.shortLabel} scenarios.` },
        ],
        unscored: true,
        releaseEligible: false,
      };
    }),
    {
      id: 'nclexpn-session-06',
      title: 'LPN vs RN Scope, UAP Delegation & Isolation Safety Sprint',
      sessionType: 'Safe & Effective Care mastery',
      durationMinutes: 40,
      domainId: 'pn-safe-effective-care',
      purpose: 'Lock in LPN/LVN legal scope, UAP delegation guardrails, SBAR reporting, CDC precautions, C. diff soap washing, PPE order, and fall/fire safety.',
      itemIds: items.filter((it) => ['PN1.1', 'PN1.2', 'PN1.3', 'PN1.4'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'LPN Scope & Delegation Workshop', durationMinutes: 15, action: 'Complete Workshop 1 auditing RN, LPN, and UAP assignments across six subacute residents.' },
        { order: 2, id: 'drill', label: '20-item safety & scope sprint', durationMinutes: 25, action: 'Solve 20 Coordinated Care and Infection Control scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'nclexpn-session-07',
      title: 'Maternal-Newborn Data Collection, Vaccines & Dementia Care Sprint',
      sessionType: 'Health Promotion & Psychosocial integration',
      durationMinutes: 40,
      domainId: 'pn-health-promotion',
      purpose: 'Combine BUBBLE-HE postpartum checks, safe sleep, milestones, vaccine reinforcement, therapeutic communication, sundowning redirection, and delirium cues.',
      itemIds: items.filter((it) => ['PN2.1', 'PN2.2', 'PN2.4', 'PN3.1', 'PN3.3'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'LTC Dementia & Fall Safety Workshop', durationMinutes: 15, action: 'Complete Workshop 4 planning least-restrictive sundowning, fall, and Stage 1 skin safety.' },
        { order: 2, id: 'drill', label: '20-item lifespan & psych sprint', durationMinutes: 25, action: 'Complete 20 Health Promotion and Psychosocial Integrity items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'nclexpn-session-08',
      title: 'LPN Medication Safety, Dosage Math & Insulin Verification Lab',
      sessionType: 'Quantitative practical pharmacology lab',
      durationMinutes: 45,
      domainId: 'pn-physiological-integrity',
      purpose: 'Verify oral/liquid/mg-per-kg/gtt-per-min calculations, IM site max volumes, clear-before-cloudy insulin mixing, do-not-crush rules, and hold cutoffs.',
      itemIds: items.filter((it) => ['PN4.3', 'PN4.4'].includes(it.topicIds[0])).slice(0, 25).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Medication & Dosage Audit Workshop', durationMinutes: 15, action: 'Complete Workshop 2 verifying digoxin hold rules, oral suspension math, insulin mixing, and PEG ER safety.' },
        { order: 2, id: 'drill', label: '25-item pharmacology & math drill', durationMinutes: 30, action: 'Solve 25 verified LPN medication administration and dosage items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'nclexpn-session-09',
      title: 'Post-Op Surveillance, Lab Thresholds, Wounds, Trach & I&O Lab',
      sessionType: 'Risk Reduction & Adaptation lab',
      durationMinutes: 45,
      domainId: 'pn-physiological-integrity',
      purpose: 'Synthesize post-op bleeding cues, net I&O balance (50% ice rule), Rule of 15 hypoglycemia, chronic HF/COPD escalation, sterile dressings, and trach suctioning.',
      itemIds: items.filter((it) => ['PN5.1', 'PN5.2', 'PN5.3', 'PN5.4'].includes(it.topicIds[0])).slice(0, 25).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Post-Op SBAR & I&O Workshop', durationMinutes: 15, action: 'Complete Workshop 3 computing net I&O, oliguria rate, and surgical hemorrhage SBAR.' },
        { order: 2, id: 'drill', label: '25-item clinical monitoring drill', durationMinutes: 30, action: 'Solve 25 lab-threshold, chronic-flare, wound, oxygen, and fluid-balance scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'nclexpn-session-10',
      title: 'Full NCLEX-PN Four-Category Stamina Rehearsal (50 Mixed Items)',
      sessionType: 'Cross-category practical nursing rehearsal',
      durationMinutes: 60,
      domainId: 'pn-physiological-integrity',
      purpose: 'Rehearse sustained NGN practical-nursing judgment across all 4 official NCSBN NCLEX-PN Client Needs categories and all 20 blueprint topics.',
      itemIds: items.filter((_, i) => i % 6 === 0).slice(0, 50).map((it) => it.id),
      steps: [
        { order: 1, id: 'mixed', label: '50-item mixed LPN block', durationMinutes: 48, action: 'Complete 50 mixed practical-nursing items across all 4 NCSBN Client Needs categories.' },
        { order: 2, id: 'debrief', label: 'Misconception playbook audit', durationMinutes: 12, action: 'Map any missed items to Playbooks 1-6 and restate each LPN safety rule.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
  ];

  const spacedReviewPlans = NCLEX_PN_CHAPTER_UNITS.map((unit, idx) => ({
    id: `nclexpn-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: unit.domainId,
    title: `${unit.shortLabel} Spaced Retrieval Schedule`,
    diagnosticRouteId: topicDiagnosticRoutes[idx * 4]?.id || '',
    intervals: [
      { step: 1, hoursAfterInitial: 0, label: 'Day 0: Chapter lessons + 5-item diagnostic bank' },
      { step: 2, hoursAfterInitial: 24, label: 'Day 1: Chapter flashcards + targeted clinical retry' },
      { step: 3, hoursAfterInitial: 72, label: 'Day 3: NGN Scope/Safety workshop + transfer drill' },
      { step: 4, hoursAfterInitial: 168, label: 'Day 7: Quick-reference formulas + mixed timed check' },
    ],
    unscored: true,
    releaseEligible: false,
  }));

  const unitReviewRoutes = NCLEX_PN_CHAPTER_UNITS.map((unit, idx) => {
    const chId = chapters[idx].id;
    const chItemIds = items.filter((i) => (i.chapterIds || []).includes(chId)).map((i) => i.id);
    return {
      id: `nclexpn-unit-route-${String(idx + 1).padStart(2, '0')}`,
      unitNumber: unit.number,
      domainId: unit.domainId,
      chapterId: chId,
      title: `Chapter ${unit.number} Consolidation: ${unit.shortLabel}`,
      purpose: `Consolidate "${unit.label}" across 4 practical-nursing lessons, 4 inline knowledge checks, and ${chItemIds.length} linked practice items.`,
      itemIds: chItemIds,
      unscored: true,
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 60).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 60).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 60).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'nclexpn-ladder-foundation',
      stage: 'foundation',
      title: 'Ladder 1: LPN Scope, CDC Precautions, Safe Sleep, Therapeutic Replies & Core Meds',
      description: 'Build fast accuracy on LPN/RN/UAP boundaries, PPE order, newborn safe sleep, therapeutic communication, cane/crutch rules, and 6 Medication Rights.',
      itemIds: foundationalIds.length >= 20 ? foundationalIds : items.slice(0, 60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'nclexpn-ladder-depth',
      stage: 'depth',
      title: 'Ladder 2: Dosage Math, Insulin Mixing, Pressure Staging, Lab Cutoffs & Sundowning',
      description: 'Connect oral/liquid/mg-per-kg/gtt-per-min dosage calculations, insulin peaks, pressure-injury staging, dementia redirection, and core therapeutic lab thresholds.',
      itemIds: moderateIds.length >= 20 ? moderateIds : items.slice(60, 120).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'nclexpn-ladder-transfer',
      stage: 'transfer',
      title: 'Ladder 3: Multi-Cue Post-Op Escalation, Chronic Exacerbations, Delirium & High-Alert Holds',
      description: 'Master complex practical-nursing clinical judgment integrating post-op hemorrhage SBAR, net I&O balance, acute delirium vs dementia, evisceration rescue, and multi-parameter medication holds.',
      itemIds: challengingIds.length >= 20 ? challengingIds : items.slice(-60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
  ];

  // 3 balanced timed practice forms (100 items each covering all 4 NCSBN Client Needs categories = 300 total)
  const practiceForms = [0, 1, 2].map((formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length; i += 3) formItems.push(items[i].id);
    return {
      id: `nclexpn-form-${formIdx + 1}`,
      title: `NCLEX-PN NGN Independent Practice Form ${formIdx + 1}`,
      description: `Unofficial ${formItems.length}-question balanced sampler spanning all 4 official NCSBN NCLEX-PN Client Needs categories for timed pacing practice only; does not adapt via CAT or predict official licensure pass outcomes.`,
      estimatedMinutes: 115,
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
  buildNclexPnWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
