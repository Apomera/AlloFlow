'use strict';

// Study layers for NREMT EMT-Basic Native Learning Library:
// 5 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored NREMT Psychomotor & Field Scenario workshops, 20 flashcards (back >= 80c),
// 5 memoryAids, 20 topicDiagnosticRoutes, 10 studySessionPlans, 5 spacedReviewPlans,
// 5 unitReviewRoutes, 3 reviewLadders, 3 timed practiceForms.

const { EMT_UNITS, TOPIC_SPECS, unitReferences } = require('./nremt_emt_blueprint.cjs');

function chId(unitNum) {
  return `emt-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return EMT_UNITS[unitNum - 1].id;
}

function buildEmtStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (5 — 1 per domain)
  const quickReference = [
    {
      id: 'emt-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Airway & Ventilation Quick Reference: Adjuncts, Suction, BVM & O2 Tanks',
      formulas: [
        'O2 Tank Duration (min) = ((Gauge PSI - 200) x Factor) / LPM  [D=0.16, E=0.28, M=1.56].',
        'Minute Volume = TV x RR; BVM Rescue Rates: Adult 1/6s (10/min), Child/Infant 1/2-3s (20-30/min).',
      ],
      decisionRules: [
        'OPA = unresponsive, NO gag reflex (corner mouth to earlobe); NPA = intact gag (nostril to earlobe; avoid basilar skull trauma).',
        'Suction ONLY on withdrawal <= 15s adult / 10s child / 5s infant; NRB 10-15 LPM (pre-inflate bag); SpO2 94-99% (COPD 88-92%).',
      ],
      references: unitReferences(1),
    },
    {
      id: 'emt-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Cardiology & Resuscitation Quick Reference: AHA BLS CPR, AED, ACS & Stroke',
      formulas: [
        'AHA CPR: Rate 100-120/min | Adult depth 2.0-2.4 in (30:2) | 2-Rescuer Peds = 15:2 (>= 1/3 AP depth) | Pause < 10s.',
        'ACS Meds: Aspirin 162-324 mg chewed; Nitroglycerin 0.4 mg SL q5m (max 3) ONLY if prescribed, SBP >= 100, NO ED meds 24-48h.',
      ],
      decisionRules: [
        'AED shocks ONLY VF and Pulseless VT; dry wet chests, peel med patches, stay >= 1 in off pacemakers; resume CPR IMMEDIATELY post-shock.',
        'Stroke: Cincinnati CPSS (Face, Arm, Speech) + Fingerstick Glucose + exact Last Known Well + NO field aspirin!',
      ],
      references: unitReferences(2),
    },
    {
      id: 'emt-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Trauma Quick Reference: Tourniquets, Shock Index, GCS & Rule of Nines',
      formulas: [
        'GCS (3-15): Eyes (1-4) + Verbal (1-5) + Motor (1-6) [Severe <= 8]; Shock Index = HR / SBP (> 1.0 critical shock).',
        'Rule of Nines (2nd/3rd ONLY): Adult Head 9, Ant/Post Trunk 18 each, Arm 9, Leg 18, Perin 1; Child Head 18, Leg 14.',
      ],
      decisionRules: [
        'Tourniquet 2-3 in proximal (never over joint), tighten until flow stops, log time, NEVER loosen; sucking chest -> vented/3-sided seal.',
        'Cushing Triad (HIGH BP + LOW HR + irregular RR) = elevated ICP; Evisceration = moist sterile + occlusive (NO push back); check CMS before/after splints.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'emt-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Medical & OB/GYN Quick Reference: Hypoglycemia, Epinephrine, Naloxone & Apgar',
      formulas: [
        'IM Epinephrine (lateral thigh): 0.3 mg Adult (>= 30 kg) / 0.15 mg Pediatric (< 30 kg); Pediatric min SBP (1-10 yr) = 70 + 2(age).',
        'Apgar (0-10 at 1 & 5 min): Appearance, Pulse (>=100=2), Grimace, Activity, Respirations (0-2 points each).',
      ],
      decisionRules: [
        'Hypoglycemia (< 60 mg/dL, cool/clammy) -> Oral Glucose ONLY if alert & swallowing; Opioid triad -> BVM O2 FIRST + IN Naloxone.',
        '3rd-trimester pregnant -> tilt LEFT lateral; Prolapsed cord -> gloved fingers lift head OFF cord; NO BP cuff on dialysis AV fistula arm.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'emt-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'EMS Operations Quick Reference: Hazmat Zones, START Triage & EMS Law',
      formulas: [
        'START Adult ("30-2-Can Do"): Walk=GREEN | Apneic after open=BLACK | RR>30 / No Radial or Cap>2s / No Commands=RED | Else=YELLOW.',
        'ICS Span of Control: 3-7 (ideal = 5); Air-Medical Landing Zone >= 100 x 100 ft flat; approach FRONT downhill in pilot view.',
      ],
      decisionRules: [
        'Scene Safety priority: Self -> Crew -> Bystanders -> Patient; Hazmat = Upwind/Uphill in COLD Zone (Hot=Hazmat, Warm=Decon).',
        'Negligence = Duty + Breach + Damages + Causation; Abandonment = drop to lower/no handoff; Paper PCR fix = 1 line + initials + time.',
      ],
      references: unitReferences(5),
    },
  ];

  // 2. Glossary (30 terms — 6 per domain)
  const glossarySpecs = [
    [1, 'Oropharyngeal Airway (OPA)', 'Curved rigid plastic adjunct keeping the tongue off the posterior pharynx strictly in unresponsive patients with NO gag reflex.'],
    [1, 'Nasopharyngeal Airway (NPA)', 'Soft flexible nasal airway tube sized nostril-to-earlobe tolerated by semiconscious patients with an intact gag reflex.'],
    [1, 'Agonal Gasps', 'Irregular, reflexive brainstem gasping seen early in cardiac arrest that does NOT constitute adequate spontaneous breathing.'],
    [1, 'Minute Volume', 'Total air ventilated per minute (Tidal Volume x Respiratory Rate), dropping dangerously during shallow or slow respirations.'],
    [1, 'Oxygen Cylinder Factor', 'Constant converting safe usable tank PSI ((PSI - 200) x Factor / LPM) into minutes: D = 0.16, E = 0.28, M = 1.56.'],
    [1, 'CPAP (Continuous Positive Airway Pressure)', 'Non-invasive positive pressure stenting alveoli open in alert, spontaneously breathing CHF or COPD patients with SBP >= 90 mmHg.'],
    [2, 'Acute Coronary Syndrome (ACS)', 'Spectrum of acute myocardial ischemia (unstable angina and AMI) managed by EMTs with chewable aspirin, O2 if hypoxic, and nitroglycerin if safe.'],
    [2, 'Chest Compression Fraction (CCF)', 'Proportion of total cardiac arrest resuscitation time spent delivering active chest compressions—AHA targets >= 80% with pauses < 10 seconds.'],
    [2, 'Shockable Rhythms (VF / pVT)', 'Ventricular Fibrillation and Pulseless Ventricular Tachycardia—the ONLY two cardiac arrest rhythms treated with AED electrical shock.'],
    [2, 'ROSC (Return of Spontaneous Circulation)', 'Restoration of a sustained palpable pulse after cardiac arrest, requiring SpO2 92-98% titration and avoiding hyperventilation.'],
    [2, 'Cincinnati Prehospital Stroke Scale (CPSS)', 'Rapid three-sign stroke screen checking Facial Droop, Arm Drift, and Abnormal Speech alongside blood glucose and Last Known Well time.'],
    [2, 'Left vs. Right Heart Failure', 'Left HF floods the lungs (crackles, orthopnea, pink frothy sputum) while Right HF backs venous fluid into neck veins (JVD) and legs (edema).'],
    [3, 'Compensated vs. Decompensated Shock', 'Early shock maintains normal BP via tachycardia and pale clammy vasoconstriction; late decompensated shock drops SBP < 90 mmHg with AMS.'],
    [3, 'Shock Index (HR / SBP)', 'Rapid hemodynamic perfusion ratio dividing heart rate by systolic blood pressure; values > 1.0 flag significant hypovolemic shock.'],
    [3, 'Tension Pneumothorax', 'Life-threatening trapped pleural air collapsing one lung and compressing the vena cava, causing unilateral absent breath sounds, JVD, and shock.'],
    [3, 'Beck Triad (Cardiac Tamponade)', 'Obstructive shock triad of JVD, muffled heart tones, and narrowing pulse pressure/hypotension WITH equal bilateral breath sounds.'],
    [3, 'Cushing Triad', 'Critical elevated intracranial pressure warning of rising systolic BP (wide pulse pressure), bradycardia, and irregular respirations.'],
    [3, 'Rule of Nines (TBSA)', 'Rapid burn surface estimator counting 2nd/3rd-degree burns only (Adult: Head 9, Ant/Post Trunk 18 each, Arm 9, Leg 18; Child: Head 18, Leg 14).'],
    [4, 'AEIOU-TIPS', 'Altered mental status differential checklist: Alcohol, Epilepsy, Insulin, Overdose, Uremia, Trauma, Infection, Psychiatric, Stroke/Shock.'],
    [4, 'Diabetic Ketoacidosis (DKA)', 'Severe hyperglycemic metabolic acidosis presenting slowly with warm dry skin, fruity acetone breath, and deep rapid Kussmaul respirations.'],
    [4, 'Status Epilepticus', 'Continuous seizure lasting > 5 minutes OR recurring seizures without regaining consciousness between episodes—a critical airway emergency.'],
    [4, 'SLUDGEM Toxidrome', 'Wet cholinergic poisoning syndrome (Salivation, Lacrimation, Urination, Defecation, GI distress, Emesis, Miosis) from organophosphates/nerve agents.'],
    [4, 'Supine Hypotensive Syndrome', 'Third-trimester uterine compression of the inferior vena cava when lying flat supine—relieved immediately by tilting the patient LEFT lateral.'],
    [4, 'Prolapsed Umbilical Cord', 'Obstetric emergency where umbilical cord precedes the fetus, managed by elevating hips and inserting gloved fingers to lift the presenting head off the cord.'],
    [5, 'Hazmat Control Zones (Hot / Warm / Cold)', 'Exclusion Hot Zone (Hazmat techs only), Contamination-Reduction Warm Zone (decon), and Support Cold Zone (EMS command, triage, and treatment).'],
    [5, 'START Triage ("30-2-Can Do")', 'Adult MCI sorting algorithm categorizing Walking (Green), Apneic after open (Black), RR>30 / Cap>2s / No-Cmd (Red), and Delayed (Yellow).'],
    [5, 'JumpSTART Pediatric Triage', 'Child MCI modification delivering 5 rescue breaths to apneic pediatric victims who still have a palpable pulse before tagging Black.'],
    [5, 'Due Regard', 'Legal duty requiring emergency vehicle operators to drive with caution for public safety, stopping at red lights because sirens only request right-of-way.'],
    [5, 'Implied vs. Expressed Consent', 'Expressed consent comes from a competent conscious adult; Implied consent authorizes urgent lifesaving care for unresponsive or incapacitated victims.'],
    [5, 'Abandonment vs. Negligence', 'Abandonment terminates care without handing off to equal/higher providers; Negligence requires proving Duty, Breach, Damages, and Proximate Causation.'],
  ];
  const glossary = glossarySpecs.map(([u, term, definition], idx) => ({
    id: `emt-gl-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    term,
    definition,
    references: unitReferences(u),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'emt-play-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Fixing Airway Adjunct, Suctioning & Oxygen Tank Duration Errors',
      misconception: 'Inserting OPAs in gagging patients, running NRBs below 10 LPM, or forgetting the 200 PSI safe residual floor on O2 tank calculations.',
      diagnosticSignal: 'Missed items in Domain 1 involving OPA/NPA indications, suction timing, CO oximetry, or O2 cylinder math.',
      remediationSteps: [
        'Use OPA strictly when unresponsive with NO gag; switch to NPA (bevel to septum) whenever a gag reflex exists (unless basilar skull trauma).',
        'Suction ONLY while withdrawing for <= 15s (adult), <= 10s (child), <= 5s (infant); squeeze BVM gently over 1s just to chest rise.',
        'Always subtract 200 PSI before multiplying: Minutes = ((PSI - 200) x Factor) / LPM [D=0.16, E=0.28, M=1.56].',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(1)).slice(0, 6).map((i) => i.id),
      references: unitReferences(1),
    },
    {
      id: 'emt-play-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Separating AHA Adult vs. Pediatric CPR Ratios, AEDs & Nitroglycerin Rules',
      misconception: 'Using 15:2 on adults, pausing to feel for a pulse right after an AED shock, or giving nitroglycerin with SBP < 100 or ED meds.',
      diagnosticSignal: 'Errors in Domain 2 on BLS ratios, AED shockable rhythms, post-ROSC care, or ACS/Stroke protocols.',
      remediationSteps: [
        'Reserve 15:2 strictly for 2-rescuer pediatric CPR (no advanced airway); keep rate 100-120/min and adult depth 2.0-2.4 inches with full recoil.',
        'Shock VF/pVT only and IMMEDIATELY resume chest compressions for 2 full minutes without pausing for a pulse check.',
        'Verify prescribed nitroglycerin safety BEFORE every dose (SBP >= 100, NO ED meds 24-48h); withhold field aspirin on suspected stroke!',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(2)).slice(0, 6).map((i) => i.id),
      references: unitReferences(2),
    },
    {
      id: 'emt-play-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Distinguishing Compensated Shock, Cushing Triad, GCS & Chest Trauma',
      misconception: 'Ruling out shock because BP is normal, scoring unresponsive GCS as 0, or confusing Tension Pneumothorax with Cardiac Tamponade.',
      diagnosticSignal: 'Missed items in topics 3.1, 3.2, or 3.3 reversing vital-sign patterns or chest-trauma interventions.',
      remediationSteps: [
        'Recognize Compensated Shock early (tachycardia + cool pale clammy skin despite normal BP) vs. Decompensated Shock (SBP < 90, Shock Index > 1.0).',
        'Contrast Shock (LOW BP + HIGH HR) with Cushing Triad ICP (HIGH BP + LOW HR + irregular RR); remember minimum GCS = 3 (E1+V1+M1).',
        'Seal sucking chest wounds with vented/3-sided occlusive dressings and distinguish Tension Pneumo (absent breath sounds) from Tamponade (equal sounds + Beck triad).',
      ],
      targetItemIds: items.filter((i) => i.topicIds.includes('3.1') || i.topicIds.includes('3.2') || i.topicIds.includes('3.3')).slice(0, 6).map((i) => i.id),
      references: unitReferences(3),
    },
    {
      id: 'emt-play-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Mastering Rule of Nines Burn Math, Splinting CMS & Heat Stroke',
      misconception: 'Including 1st-degree redness in TBSA, applying wet ice to major burns, or forgetting pediatric 18% head adjustment.',
      diagnosticSignal: 'Missed items in topic 3.4 on Adult vs. Pediatric Rule of Nines, chemical powders, splints, or environmental emergencies.',
      remediationSteps: [
        'Count ONLY 2nd- and 3rd-degree burns in Rule of Nines; remember Infant/Child Head = 18% and each Leg = 14% (Adult Head = 9%, Leg = 18%).',
        'Brush off dry chemical powders BEFORE flushing with copious water; wrap major burns in dry sterile sheets to prevent hypothermia.',
        'Check distal CMS BEFORE and AFTER splinting, and aggressively cool confused/hot Heat Stroke patients immediately.',
      ],
      targetItemIds: items.filter((i) => i.topicIds.includes('3.4')).slice(0, 6).map((i) => i.id),
      references: unitReferences(3),
    },
    {
      id: 'emt-play-05',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Prioritizing Anaphylaxis, Opioid BVM-First, Diabetic Splits & OB Emergencies',
      misconception: 'Giving oral glucose to unresponsive diabetics, delaying BVM for Naloxone, or pushing a prolapsed cord back inside.',
      diagnosticSignal: 'Missed items in Domain 4 on Hypoglycemia/DKA, IM Epinephrine, Naloxone, AAA, or OB/Apgar.',
      remediationSteps: [
        'Administer Oral Glucose ONLY to alert patients able to swallow; give IM Epinephrine (0.3/0.15 mg lateral thigh) immediately for anaphylaxis.',
        'Ventilate apneic opioid victims via BVM FIRST while preparing IN Naloxone; avoid deep palpation on AAA and BP cuffs on dialysis fistulas.',
        'Position 3rd-trimester pregnant patients left lateral; lift fetal head OFF a prolapsed cord; score Apgar 0-10 at 1 and 5 minutes.',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(4)).slice(0, 6).map((i) => i.id),
      references: unitReferences(4),
    },
    {
      id: 'emt-play-06',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Executing Hazmat Zones, START "30-2-Can Do" Triage & EMS Legal Rules',
      misconception: 'Treating inside the Warm Zone, stopping START triage to perform CPR on Black victims, or erasing PCR mistakes.',
      diagnosticSignal: 'Missed items in Domain 5 on Hazmat zones, START/JumpSTART tags, helicopter LZs, consent, or PCR corrections.',
      remediationSteps: [
        'Park upwind/uphill in the Cold Zone (Hot = Hazmat only; Warm = decon; Cold = EMS staging/treatment).',
        'Run START fast: Walk=Green -> Apneic after open=Black (JumpSTART: 5 breaths if child has pulse!) -> RR>30 / Cap>2s / No-Cmd=Red -> else Yellow.',
        'Fix written PCR mistakes with a single horizontal line + initials + time; never broadcast patient names over radio (HIPAA).',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(5)).slice(0, 6).map((i) => i.id),
      references: unitReferences(5),
    },
  ];

  // 4. Unscored NREMT Psychomotor & Field Scenario Workshops (4 — 100% unique fields)
  const constructedResponseWorkshops = [
    {
      id: 'emt-ws-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Workshop 1: Primary Assessment & Scene Size-Up Checklist',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'You respond to a residential garage where a 58-year-old homeowner is found semiconscious slumped beside a running portable generator, snoring loudly at 6 shallow breaths/min with SpO2 reading 99% on room air. A portable D-cylinder (factor 0.16) at 1,450 PSI is on your stretcher.',
      taskParts: [
        '(a) Execute Scene Size-Up safety steps (PPE, carbon-monoxide hazard mitigation, crew protection, and patient extraction before care)',
        '(b) Select the exact airway maneuver, adjunct (OPA vs. NPA given gag reflex), and ventilation device/rate, explaining why the 99% SpO2 is misleading',
        '(c) Calculate safe usable minutes remaining on the 1,450 PSI D-tank running at 15 LPM on BVM (accounting for the 200 PSI residual floor)',
      ],
      planningFrame: [
        'Scene Size-Up Safety: Priority = Self & Crew first! Recognize CO hazard from running generator; request Fire/SCBA or move patient immediately to fresh outdoor air before prolonged care',
        'Airway & Ventilation: Semiconscious with snoring + intact gag -> Jaw-Thrust/Head-Tilt + lubricated NPA (NOT OPA!); RR 6/min shallow -> two-rescuer BVM at 15 LPM, 1 breath every 6s (10/min) just to chest rise; standard pulse oximeter misreads carboxyhemoglobin as 99%',
        'O2 Tank Math: ((1,450 - 200) x 0.16) / 15 = (1,250 x 0.16) / 15 = 200 / 15 = 13.3 usable minutes -> switch early to onboard M-cylinder during transport!',
      ],
      successCriteria: [
        'Prioritizes responder safety and immediate removal from the carbon-monoxide garage atmosphere before extended assessment',
        'Selects an NPA (for intact gag reflex) plus BVM ventilation at 10 breaths/min with 15 LPM O2 and flags false-high carboxyhemoglobin SpO2',
        'Computes exactly 13.3 usable minutes on the D-tank after subtracting the 200 PSI residual pressure floor',
      ],
      sampleOutline: [
        '1. Scene Safety & Extraction: Don standard PPE, recognize immediate CO poisoning hazard from the running generator, summon Fire/CO monitoring, and extract the patient rapidly into fresh outdoor air.',
        '2. Airway & BVM Support: Open airway, size and insert a lubricated NPA (respecting intact gag), and assist inadequate 6/min respirations with two-rescuer BVM at 15 LPM (1 breath every 6 seconds); ignore false-normal 99% SpO2.',
        '3. Oxygen Planning: D-tank duration = ((1,450 - 200) x 0.16) / 15 = 13.3 minutes -> transition promptly to the ambulance main M-tank and transport rapidly.',
      ],
      commonPitfalls: [
        'Trusting the 99% pulse oximetry reading and withholding high-flow 15 LPM oxygen on a CO poisoning victim',
        'Inserting an OPA into a semiconscious patient who still has an intact gag reflex',
        'Forgetting to subtract 200 PSI when computing usable D-cylinder duration (giving an unsafe 15.5-min overestimate)',
      ],
      references: unitReferences(1),
    },
    {
      id: 'emt-ws-02',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Workshop 2: Trauma Hemorrhage, Shock & Rule of Nines Triage Log',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'After a workshop flash-fire and grinder explosion, an alert 34-year-old worker has bright-red spurting hemorrhage from a deep right-forearm laceration plus partial- and full-thickness thermal burns across his entire anterior torso (chest/abdomen) and entire left arm. Vitals: HR 132, BP 88/58, RR 26, skin cool and pale; eyes open to voice (E3), speech confused (V4), localizes pain (M5).',
      taskParts: [
        '(a) Prioritize X-ABC trauma interventions for the arterial forearm bleed, Shock Index (HR/SBP), and shock stage stabilization',
        '(b) Compute exact GCS (3-15) and Adult Rule of Nines TBSA burned, specifying proper field burn dressing to prevent hypothermia',
        '(c) Identify inhalation-burn red flags and choose the appropriate receiving Trauma/Burn Center destination',
      ],
      planningFrame: [
        'X-ABC Bleed & Shock: Apply commercial tourniquet 2-3 in proximal to forearm laceration (above wound, NOT over elbow joint!), tighten until bleeding stops, log exact time; Shock Index = 132 / 88 = 1.50 (> 1.0) + SBP < 90 = Decompensated Hypovolemic Shock -> high-flow O2, supine, warm blanket',
        'GCS & Rule of Nines: GCS = E3 + V4 + M5 = 12 (Moderate); Adult Rule of Nines = Anterior Torso (18%) + Entire Left Arm (9%) = 27% TBSA -> cover with DRY sterile dressings/burn sheet (NO ice/wet packs!) to block hypothermia',
        'Inhalation & Destination: Inspect for singed nasal hairs, facial soot, hoarseness, or stridor; transport rapidly to a Trauma/Burn Center (meeting > 20% TBSA + penetrating/hemorrhagic trauma criteria)',
      ],
      successCriteria: [
        'Addresses life-threatening external arterial hemorrhage FIRST via proximal tourniquet with documented application time and zero field loosening',
        'Calculates exact Shock Index 1.50, GCS 12, and Adult Rule of Nines 27% TBSA accurately',
        'Applies dry sterile burn dressings (avoiding ice/wet hypothermia) and screens proactively for airway inhalation burns',
      ],
      sampleOutline: [
        '1. Hemorrhage & Shock Control: Stop spurting forearm bleeding immediately with a proximal commercial tourniquet (log time, never loosen); recognize Decompensated Shock (SBP 88, Shock Index 1.50) and deliver high-flow O2, supine positioning, and active warming.',
        '2. Quantitative Scoring & Burn Care: Document GCS 12 (E3+V4+M5) and 27% TBSA (18% anterior trunk + 9% left arm); wrap burns in dry sterile sheets to prevent hypothermia.',
        '3. Airway Watch & Transport: Monitor continuously for facial soot/stridor signaling inhalation burn and initiate Code-3 transport to a designated Trauma/Burn Center.',
      ],
      commonPitfalls: [
        'Wrapping 27% TBSA burns in ice-cold wet towels, triggering lethal hypothermia and coagulopathy',
        'Delaying tourniquet placement to count burn percentages first instead of following X-ABC hemorrhage priority',
        'Placing a tourniquet directly over the elbow joint or loosening it after 15 minutes en route',
      ],
      references: unitReferences(3),
    },
    {
      id: 'emt-ws-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 3: Cardiac Arrest, AED & Post-ROSC Hand-Off Report',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Two EMTs arrive at a gym where a 64-year-old man collapsed while running. He is unresponsive, apneic with occasional agonal gasps, and has no carotid pulse. His chest is drenched in sweat and he wears a transdermal nitroglycerin patch on the upper right chest. After 1 AED shock and 2 cycles of high-quality CPR, a strong carotid pulse returns at 84 bpm (BP 108/68, SpO2 97%, RR 6/min).',
      taskParts: [
        '(a) Detail the exact AHA BLS adult CPR parameters (ratio, rate, depth, recoil, compression fraction) and special AED chest preparation steps',
        '(b) Outline immediate post-shock actions and the exact ventilation/oxygenation targets after Return of Spontaneous Circulation (ROSC)',
        '(c) Compose a concise, HIPAA-compliant EMS radio hand-off report to the PCI-capable receiving hospital (omitting patient name)',
      ],
      planningFrame: [
        'BLS & AED Prep: Treat agonal gasps as apneic -> start 30:2 adult CPR immediately (100-120/min, 2.0-2.4 in depth, full recoil, pauses < 10s, CCF >= 80%); toweling sweat dry + gloved removal of nitroglycerin patch + wipe skin before sticking AED pads',
        'Post-Shock & Post-ROSC: Immediately resume compressions for 2 full min after shock (NO immediate pulse check!); once ROSC occurs -> assist RR 6/min with BVM at 10 breaths/min (1 breath q6s, avoid hyperventilation!) and titrate O2 to SpO2 92-98%',
        'HIPAA Radio Report: Unit ID, ETA, 64yo male witnessed arrest, 1 AED shock + 4 min CPR -> ROSC achieved, current vitals (HR 84, BP 108/68, SpO2 97%, BVM 10/min), zero patient name broadcast, requesting PCI cath-lab readiness',
      ],
      successCriteria: [
        'Recognizes agonal gasps as non-breathing and specifies exact AHA adult metrics (30:2, 100-120/min, 2.0-2.4 in, full recoil)',
        'Dries sweat and removes the nitroglycerin patch with gloved hands before AED pad placement, and resumes CPR immediately post-shock',
        'Targets post-ROSC SpO2 92-98% and 10 breaths/min without hyperventilation while delivering a HIPAA-safe radio report',
      ],
      sampleOutline: [
        '1. Immediate Resuscitation & AED Safety: Confirm unresponsiveness/pulselessness (<= 10s), begin 30:2 CPR at 100-120/min and 2.0-2.4 in depth; dry sweat and remove nitroglycerin patch with gloves before attaching AED pads.',
        '2. Post-Shock & ROSC Management: Resume compressions immediately after shock without pulse delay; upon ROSC, ventilate gently at 1 breath every 6 seconds (avoiding hyperventilation) and titrate O2 to SpO2 92-98%.',
        '3. Concise PCI Radio Report: Transmit age/sex (no name for HIPAA), witnessed arrest with 1 shock to ROSC, current vitals (HR 84, BP 108/68, SpO2 97%), interventions, and ETA to PCI-capable ED.',
      ],
      commonPitfalls: [
        'Mistaking agonal gasps for adequate breathing or pausing 20 seconds right after AED shock to hunt for a carotid pulse',
        'Applying an AED pad directly over a wet sweaty chest or foil-backed nitroglycerin patch',
        'Hyperventilating a post-ROSC patient at 24 breaths/min or announcing the patient\'s full name on open EMS radio',
      ],
      references: unitReferences(2),
    },
    {
      id: 'emt-ws-04',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Workshop 4: START Mass-Casualty & Radio Transfer Brief',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Your ambulance is first on scene at a commuter bus collision with 18 passengers and a ruptured diesel tank leaking uphill. Inside the bus and on the shoulder you evaluate four adult patients rapidly: (P1) walks toward your rig clutching a bleeding forearm; (P2) lies silent and apneic—remains apneic after one jaw-thrust; (P3) cannot walk, breathes 36/min, radial pulse present; (P4) cannot walk, breathes 20/min, radial pulse strong, cap refill 1.5s, squeezes hand on command.',
      taskParts: [
        '(a) Establish initial Incident Command (ICS), scene safety positioning relative to the fuel spill, Span of Control (3-7), and mutual-aid request',
        '(b) Assign exact START ("30-2-Can Do") triage color tags to all four victims (P1, P2, P3, P4) with step-by-step justification',
        '(c) Explain how triage for P2 would change under JumpSTART if P2 were a 4-year-old child who still had a palpable pulse',
      ],
      planningFrame: [
        'ICS & Scene Safety: Park UPWIND and UPHILL clear of leaking diesel, establish Command, request Fire/Hazmat + multiple ALS/BLS ambulances, maintain ICS Span of Control of 3-7 units (ideal 5)',
        'START Tags: P1 walks -> GREEN (Minor); P2 apneic after 1 airway maneuver -> BLACK (Expectant); P3 non-walking + RR 36 (> 30) -> RED (Immediate); P4 non-walking, RR 20 (<=30), radial pulse/cap <=2s, obeys commands -> YELLOW (Delayed)',
        'JumpSTART Pediatric Exception: If P2 were an apneic 4-year-old WITH a palpable pulse, open airway and deliver 5 rescue breaths BEFORE tagging Black—if breathing resumes, tag RED!',
      ],
      successCriteria: [
        'Establishes Incident Command upwind/uphill from diesel runoff and requests additional EMS/Fire resources within 3-7 Span of Control',
        'Assigns exact START colors: P1=Green, P2=Black, P3=Red, P4=Yellow using the 30-2-Can Do thresholds accurately',
        'Accurately applies the JumpSTART 5-rescue-breath rule for an apneic pediatric victim with a palpable pulse',
      ],
      sampleOutline: [
        '1. Command & Safety: Park upwind/uphill out of diesel runoff, assume initial Incident Command, request Fire/Hazmat and additional ambulances, and keep ICS Span of Control between 3 and 7.',
        '2. START Triage Sorting: Tag P1 GREEN (walking wounded), P2 BLACK (remains apneic after single airway open), P3 RED (RR 36 > 30/min), and P4 YELLOW (passes RR <= 30, perfusion <= 2s, and follows commands).',
        '3. JumpSTART Pediatric Check: For an apneic child with a pulse, provide 5 rescue breaths after opening the airway—tagging RED if breathing resumes and BLACK only if apnea persists.',
      ],
      commonPitfalls: [
        'Tagging walking patient P1 RED solely because of a minor bleeding forearm laceration',
        'Stopping primary START triage to perform prolonged CPR on adult BLACK victim P2 while RED victims wait',
        'Forgetting to deliver 5 rescue breaths to an apneic pediatric victim with a pulse under JumpSTART',
      ],
      references: unitReferences(5),
    },
  ];

  // 5. Flashcards (20 — 1 per topic, every back >= 80c)
  const flashcardSpecs = [
    [1, 'Contrast early vs. late hypoxia signs and explain why CO poisoning fools standard pulse oximeters.', 'Early hypoxia causes restlessness, anxiety, and tachycardia, while late hypoxia causes cyanosis and bradycardia; standard pulse oximeters misread carboxyhemoglobin as O2, showing falsely high 98-100% SpO2.'],
    [1, 'Compare OPA vs. NPA sizing/indications and state adult, child, and infant suction limits.', 'OPA (mouth corner to earlobe) is strictly for unresponsive patients with NO gag; NPA (nostril to earlobe) fits intact gag (avoid basilar skull trauma). Suction ONLY on withdrawal <= 15s adult, 10s child, 5s infant.'],
    [1, 'State the Oxygen Cylinder Duration formula, residual pressure floor, and D/E/M tank factors.', 'Minutes = ((Gauge PSI - 200) x Tank Factor) / Flow Rate (LPM), subtracting 200 PSI safe residual pressure; D = 0.16, E = 0.28, M = 1.56 (NRB 10-15 LPM pre-inflated; BVM 15 LPM).'],
    [1, 'Match Stridor, Wheezing, and Crackles to causes, and state adult vs. pediatric BVM rescue rates.', 'Stridor = upper airway obstruction; Wheezing = asthma/COPD/anaphylaxis bronchospasm; Crackles = CHF pulmonary edema. Rescue BVM rates: Adult 1 breath/6s (10/min), Pediatric 1 breath/2-3s (20-30/min) just to chest rise.'],
    [2, 'List the EMT chewable Aspirin dose and all three mandatory Nitroglycerin safety checks.', 'Aspirin 162-324 mg chewed (hold for allergy/active GI bleed); Nitroglycerin 0.4 mg SL q5m (max 3) requires valid prescription, SBP >= 100 before EVERY dose, and NO ED drugs within 24-48 hours.'],
    [2, 'Recite AHA BLS CPR rate, adult/pediatric depth, 1- vs. 2-rescuer ratios, and AED shockable rhythms.', 'Rate 100-120/min, full recoil, pause < 10s; Adult depth 2.0-2.4 in (30:2), Peds >= 1/3 AP depth (30:2 1-rescuer, 15:2 2-rescuer). AED shocks ONLY VF and Pulseless VT—resume CPR immediately!'],
    [2, 'How do you prep an AED chest with water, med patches, or pacemakers, and what are post-ROSC targets?', 'Move off puddles/dry chest, peel off med patches with gloves, place pad >= 1 in away from pacemakers; after ROSC titrate SpO2 92-98% and ventilate 10/min without hyperventilating.'],
    [2, 'Contrast Left vs. Right Heart Failure and list the 3 Cincinnati Stroke Scale (CPSS) checks plus glucose/aspirin rules.', 'Left HF floods lungs (crackles/orthopnea); Right HF causes JVD and pedal edema. CPSS checks Facial droop, Arm drift, and Speech—ALWAYS check blood glucose, log Last Known Well, and WITHHOLD field aspirin!'],
    [3, 'State commercial Tourniquet placement rules and contrast Compensated vs. Decompensated Shock.', 'Place tourniquet 2-3 in proximal (never over a joint), tighten until flow stops, log time, NEVER loosen. Compensated shock has tachycardia + pale/cool skin with normal BP; Decompensated drops SBP < 90 (Shock Index > 1.0).'],
    [3, 'How do you treat an Open Pneumothorax, Abdominal Evisceration, and Impaled Objects?', 'Seal sucking chest wounds with vented/3-sided occlusive dressing (burp if tension builds); cover eviscerated bowel with moist sterile + occlusive wrap (NO push back); stabilize impaled objects in place unless blocking cheek airway/CPR.'],
    [3, 'State GCS (3-15) subscale limits, Severe TBI threshold, and the three signs of Cushing Triad.', 'GCS = Eyes (1-4) + Verbal (1-5) + Motor (1-6), minimum = 3, Severe TBI <= 8. Cushing Triad (elevated ICP) = rising systolic BP (wide pulse pressure), bradycardia, and irregular respirations.'],
    [3, 'Compare Adult vs. Pediatric Rule of Nines percentages and contrast Heat Exhaustion with Heat Stroke.', 'Count 2nd/3rd-degree burns only: Adult Head 9%, Ant/Post Trunk 18% each, Arm 9%, Leg 18%, Perin 1%; Child Head 18%, Leg 14%. Heat Stroke adds altered mental status and demands rapid aggressive cooling!'],
    [4, 'Contrast Hypoglycemia vs. DKA presentations and state Status Epilepticus criteria.', 'Hypoglycemia (< 60 mg/dL) hits fast with cool clammy skin (Oral Glucose ONLY if alert/swallowing); DKA develops slowly with warm dry skin, fruity breath, and Kussmaul breathing. Status Epilepticus = seizure > 5 min or consecutive seizures.'],
    [4, 'State IM Epinephrine doses/site for Anaphylaxis and the exact priority order for Opioid Overdose.', 'Anaphylaxis -> immediate IM Epinephrine in lateral thigh (0.3 mg adult / 0.15 mg peds < 30 kg). Opioid triad (pinpoint pupils, apnea, coma) -> open airway & BVM ventilate FIRST, then administer Intranasal Naloxone.'],
    [4, 'Name the key EMT precautions for suspected AAA, Hemodialysis AV fistulas, and Behavioral restraints.', 'Avoid deep abdominal palpation on suspected AAA (tearing back pain/pulsatile mass), NEVER place a BP cuff on a dialysis AV fistula arm, and NEVER restrain a behavioral patient prone face-down (positional asphyxia).'],
    [4, 'Explain Left Lateral positioning, Prolapsed Cord care, Postpartum Hemorrhage, and Apgar (0-10).', 'Tilt 3rd-trimester pregnant patients LEFT lateral (relieves vena cava); lift fetal head OFF a prolapsed cord with gloved fingers; massage fundus for postpartum bleed; score Apgar (Appearance, Pulse, Grimace, Activity, Resp) at 1 & 5 min.'],
    [5, 'List the Scene Safety priority order and distinguish Hot, Warm, and Cold Hazmat Control Zones.', 'Safety order: 1. Self -> 2. Crew -> 3. Bystanders -> 4. Patient. Park upwind/uphill in the Cold Zone (EMS command/staging/treatment); Hot Zone is Hazmat technicians only; Warm Zone is decontamination.'],
    [5, 'Recite Adult START ("30-2-Can Do") triage rules, the JumpSTART child exception, and ICS Span of Control.', 'Walk=Green; Apneic after open=Black (JumpSTART: give 5 breaths if child has pulse!); RR>30 / No Radial or Cap>2s / No Commands=Red; Else=Yellow. ICS Span of Control = 3-7 subordinates (ideal 5).'],
    [5, 'State Due Regard ambulance driving rules, Air-Medical LZ dimensions/approach, and Rapid Extrication triggers.', 'Stop at red lights (lights/sirens only request right-of-way); LZ >= 100 x 100 ft flat, approach FRONT downhill in pilot view; reserve Rapid Extrication strictly for immediate life threats (fire, shock, apnea).'],
    [5, 'List the 4 elements of Negligence, define Abandonment, and explain legal Paper PCR error correction.', 'Negligence requires Duty to Act, Breach of Duty, Damages, and Proximate Causation; Abandonment drops care without handing off to equal/higher authority; fix paper PCR errors with ONE single line, correction, initials, and time.'],
  ];
  const flashcards = flashcardSpecs.map(([u, front, back], idx) => ({
    id: `emt-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    topicId: TOPIC_SPECS[idx].id,
    front,
    back,
    references: unitReferences(u),
  }));

  // 6. Memory Aids (5 — 1 per domain)
  const memoryAids = [
    {
      id: 'emt-ma-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Airway Suctioning & O2 Tank Residual Cue',
      mnemonic: '15-10-5 Limits Suction Withdrawal; Subtract 200 PSI Before Multiplying D-E-M',
      explanation: 'Limit suction strictly on withdrawal to 15s (adult), 10s (child), 5s (infant); compute safe O2 duration as ((PSI - 200) x Factor) / LPM using D=0.16, E=0.28, M=1.56.',
      references: unitReferences(1),
    },
    {
      id: 'emt-ma-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'AHA CPR Ratios & Stroke Safety Mnemonic',
      mnemonic: '15:2 Strictly For Two-Rescuer Kids; Stroke Gets CPSS + Sugar, NEVER Field Aspirin',
      explanation: 'Adults always stay 30:2 (100-120/min, 2-2.4 in); 15:2 applies strictly to 2-rescuer pediatric BLS. Every suspected stroke gets Cincinnati CPSS, capillary glucose, Last Known Well, and NO aspirin.',
      references: unitReferences(2),
    },
    {
      id: 'emt-ma-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Shock vs. Cushing Triad & GCS Floor Cue',
      mnemonic: 'Shock Drops BP / Raises HR; Cushing Raises BP / Drops HR; GCS Floor Is Always 3',
      explanation: 'Distinguish bleeding Hypovolemic Shock from elevated-ICP Cushing Triad immediately by opposing BP/HR trends; GCS sums Eyes (1-4) + Verbal (1-5) + Motor (1-6) with minimum 3.',
      references: unitReferences(3),
    },
    {
      id: 'emt-ma-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'AMS Differential, Opioid Priority & Apgar Cue',
      mnemonic: 'AEIOU-TIPS Checks AMS; Breathe First Before Naloxone; APGAR Scores 0-10 Twice',
      explanation: 'Screen AMS with AEIOU-TIPS + blood glucose; ventilate apneic opioid victims via BVM BEFORE Naloxone; score Appearance, Pulse, Grimace, Activity, Respirations at 1 and 5 minutes.',
      references: unitReferences(4),
    },
    {
      id: 'emt-ma-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'START Triage & Hazmat Zone Recall Cue',
      mnemonic: '30-2-Can Do Tags START Fast; EMS Treats Strictly Upwind in the Cold Zone',
      explanation: 'Walk=Green, Apneic=Black, RR>30 / Cap>2s / No-Cmd=Red, else Yellow; park upwind/uphill in the Cold Zone while Hazmat teams handle Hot-Zone rescue and Warm-Zone decon.',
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
      id: `emt-route-${t.id.replace('.', '-')}`,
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

  // 8. Study Session Plans (10 — 2 per domain)
  const studySessionPlans = [
    { id: 'emt-sess-01', title: 'Session 1: Airway Anatomy, Hypoxia, OPA/NPA & Suctioning', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 35, itemIds: items.slice(0, 23).map((i) => i.id) },
    { id: 'emt-sess-02', title: 'Session 2: Oxygen Devices, Tank Math, BVM & Respiratory Distress', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 35, itemIds: items.slice(23, 45).map((i) => i.id) },
    { id: 'emt-sess-03', title: 'Session 3: Acute Coronary Syndrome, Aspirin, Nitro & AHA BLS CPR', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 35, itemIds: items.slice(45, 68).map((i) => i.id) },
    { id: 'emt-sess-04', title: 'Session 4: AED Special Prep, Post-ROSC, CHF & Acute Stroke (CPSS)', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 35, itemIds: items.slice(68, 90).map((i) => i.id) },
    { id: 'emt-sess-05', title: 'Session 5: Hemorrhage Tourniquets, Shock Stages & Chest/Abdominal Trauma', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 35, itemIds: items.slice(90, 113).map((i) => i.id) },
    { id: 'emt-sess-06', title: 'Session 6: TBI/GCS, Cushing Triad, Rule of Nines Burns & Splinting', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 35, itemIds: items.slice(113, 135).map((i) => i.id) },
    { id: 'emt-sess-07', title: 'Session 7: AMS, Hypoglycemia, DKA, Seizures, Epinephrine & Naloxone', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 40, itemIds: items.slice(135, 161).map((i) => i.id) },
    { id: 'emt-sess-08', title: 'Session 8: Acute Abdomen, Dialysis, Behavioral, OB Delivery & Apgar', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 40, itemIds: items.slice(161, 185).map((i) => i.id) },
    { id: 'emt-sess-09', title: 'Session 9: Scene Safety, PPE, Hazmat Zones, ICS & START Triage', domainIds: [unitId(5)], chapterIds: [chId(5)], durationMinutes: 30, itemIds: items.slice(185, 203).map((i) => i.id) },
    { id: 'emt-sess-10', title: 'Session 10: Ambulance Ops, Helicopter LZ, EMS Law, HIPAA & PCRs', domainIds: [unitId(5)], chapterIds: [chId(5)], durationMinutes: 30, itemIds: items.slice(203, 220).map((i) => i.id) },
  ];

  // 9. Spaced Review Plans (5 — 1 per domain)
  const spacedReviewPlans = EMT_UNITS.map((u, idx) => ({
    id: `emt-spaced-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 10. Unit Review Routes (5 — 1 per domain)
  const unitReviewRoutes = EMT_UNITS.map((u, idx) => ({
    id: `emt-unit-route-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Complete ${u.shortLabel} Mastery Route`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    workshopId: constructedResponseWorkshops[idx === 0 ? 0 : idx === 1 ? 2 : idx === 2 ? 1 : idx === 3 ? 0 : 3].id,
    itemIds: items.filter((i) => i.domainId === u.id).map((i) => i.id),
  }));

  // 11. Review Ladders (3)
  const reviewLadders = [
    {
      id: 'emt-ladder-01',
      title: 'Tier 1 — Core Airway Adjuncts, AHA BLS Ratios, Vital Bounds & EMS Law',
      difficultyFilter: 'foundational',
      itemIds: items.filter((i) => i.difficulty === 'foundational').map((i) => i.id),
    },
    {
      id: 'emt-ladder-02',
      title: 'Tier 2 — Applied O2 Tank Math, GCS/Apgar, Rule of Nines & START Triage',
      difficultyFilter: 'intermediate',
      itemIds: items.filter((i) => i.difficulty === 'intermediate').map((i) => i.id),
    },
    {
      id: 'emt-ladder-03',
      title: 'Tier 3 — Complex Multi-System Trauma, Shock Index & Field Prioritization',
      difficultyFilter: 'advanced',
      itemIds: items.filter((i) => i.difficulty === 'advanced').map((i) => i.id),
    },
  ];

  // 12. Timed Practice Forms (3 — mirroring NREMT EMT 70-item adaptive exam blocks)
  const practiceForms = [
    {
      id: 'emt-form-01',
      title: 'Timed NREMT EMT Practice Block A (70 Domain-Weighted Items — 70 min)',
      timedMinutes: 70,
      officialExam: false,
      itemIds: [
        ...items.slice(0, 14),
        ...items.slice(45, 59),
        ...items.slice(90, 104),
        ...items.slice(135, 152),
        ...items.slice(185, 196),
      ].map((i) => i.id),
    },
    {
      id: 'emt-form-02',
      title: 'Timed NREMT EMT Practice Block B (70 Domain-Weighted Items — 70 min)',
      timedMinutes: 70,
      officialExam: false,
      itemIds: [
        ...items.slice(14, 28),
        ...items.slice(59, 73),
        ...items.slice(104, 118),
        ...items.slice(152, 169),
        ...items.slice(196, 207),
      ].map((i) => i.id),
    },
    {
      id: 'emt-form-03',
      title: 'Timed NREMT EMT Capstone Field Simulation (80 Items — 80 min)',
      timedMinutes: 80,
      officialExam: false,
      itemIds: [
        ...items.slice(28, 45),
        ...items.slice(73, 90),
        ...items.slice(118, 135),
        ...items.slice(169, 185),
        ...items.slice(207, 220),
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

module.exports = { buildEmtStudyLayers };
