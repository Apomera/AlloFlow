'use strict';

// Study Layers for NREMT Paramedic (NRP) (`nremt-paramedic-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored ALS clinical workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { NREMT_PARAMEDIC_UNITS, NREMT_PARAMEDIC_TOPICS } = require('./nremt_paramedic_blueprint.cjs');

function buildParamedicStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'nrp-qr-01',
      unitId: NREMT_PARAMEDIC_UNITS[0].id,
      title: 'D1 Quick Reference: Advanced Airway, Capnography, RSI & Ventilation',
      formulas: [
        'Normal ETCO2 = 35–45 mmHg | CPR Quality >= 10–20 mmHg | Abrupt Jump (+10–20+) = ROSC',
        'RSI Dosing: Etomidate 0.3 mg/kg · Ketamine 1.5–2 mg/kg · Succinylcholine 1.5 mg/kg · Rocuronium 1.0–1.2 mg/kg',
        'Ideal Body Weight: Male = 50 + 2.3(in - 60) kg | Female = 45.5 + 2.3(in - 60) kg',
        'Lung-Protective Tidal Volume = 6–8 mL/kg IBW (ARDS = 6 mL/kg) | Plateau Pressure <= 30 cmH2O',
        'Needle Thoracostomy: 4th–5th ICS Anterior/Mid-Axillary Line (preferred adult) or 2nd ICS MCL',
      ],
      decisionRules: [
        'Flatline 0 mmHg waveform post-ETI -> verify/remove immediately (esophageal or dislodged tube).',
        'High PIP + Normal Pplat = Airway resistance (mucus, kink, spasm); High PIP + High Pplat = Compliance.',
        'Status Asthmaticus failing nebulizers -> IV Magnesium Sulfate 2 g + steroids + IM/IV Epinephrine.',
      ],
      cautions: [
        'NEVER give Succinylcholine in hyperkalemia, major burns/crush >24–48h, or malignant hyperthermia.',
        'Resuscitate hypoxia and hypotension BEFORE pushing RSI induction drugs; maintain post-ETI sedation.',
      ],
    },
    {
      id: 'nrp-qr-02',
      unitId: NREMT_PARAMEDIC_UNITS[1].id,
      title: 'D2 Quick Reference: 12-Lead Localization, AV Blocks & ACLS Protocols',
      formulas: [
        'Normal Intervals: PR 0.12–0.20 s | QRS < 0.12 s | Normal Axis -30 to +90 deg (Lead I+, Lead II+)',
        'Contiguous STEMI: Inferior II/III/aVF (RCA) · Anterior V1–V4 (LAD) · Lateral I/aVL/V5–V6 · Posterior V7–V9',
        'Symptomatic Bradycardia: Atropine 1 mg IV q3–5m (max 3 mg) · Epi 2–10 mcg/min · Dopamine 5–20 mcg/kg/min',
        'Stable Tachycardia: SVT = Adenosine 6/12 mg · Mono VT = Amiodarone 150 mg/10m · Torsades = Mag 2 g IV',
        'VF/pVT Arrest: Defib + CPR 100–120/min + Epi 1 mg q3–5m + Amiodarone 300 mg then 150 mg',
      ],
      decisionRules: [
        'Inferior STEMI (II/III/aVF) -> ALWAYS obtain right-sided V4R; if RVMI positive, AVOID nitroglycerin.',
        'Unstable pulse-bearing tachycardia -> Immediate Synchronized Cardioversion (Defib for Polymorphic VT).',
        'High-grade Mobitz II or 3rd-Degree AV Block -> Do NOT delay Transcutaneous Pacing waiting on atropine.',
      ],
      cautions: [
        'NEVER administer nitroglycerin after PDE-5 inhibitors (sildenafil/tadalafil) or in hypotension/RVMI.',
        'Withhold aspirin, heparin, and thrombolytics whenever tearing back pain suggests Aortic Dissection.',
      ],
    },
    {
      id: 'nrp-qr-03',
      unitId: NREMT_PARAMEDIC_UNITS[2].id,
      title: 'D3 Quick Reference: Trauma Shock, TBI CPP, Parkland Burns & OB/PALS',
      formulas: [
        'MAP = (SBP + 2 x DBP) / 3 | CPP = MAP - ICP (Target CPP >= 60–70 mmHg; SBP >= 100–110 in TBI)',
        'Shock Index = HR / SBP (Normal 0.5–0.7; >= 0.9–1.0 flags occult hemorrhage) | TXA 1 g IV <= 3h',
        'Parkland Burn Formula = 4 mL x kg x %TBSA (2nd/3rd deg only); Half in First 8h FROM BURN TIME',
        'NRP Newborn: HR < 100 or Apnea -> PPV 40–60/min (21% O2) | HR < 60 after 30s PPV -> 3:1 CPR',
        'PALS Dosing: Bolus 20 mL/kg · Arrest Epi 0.01 mg/kg (0.1 mL/kg of 0.1 mg/mL) · Defib 2 -> 4 J/kg',
      ],
      decisionRules: [
        'Tamponade (Beck Triad) has EQUAL breath sounds; Tension Pneumothorax has ABSENT unilateral breath sounds.',
        'Center pelvic binders strictly over the GREATER TROCHANTERS; seal open chest wounds with vented seals.',
        'Eclampsia seizures -> Magnesium Sulfate 4–6 g IV; Shoulder Dystocia -> McRoberts + suprapubic pressure.',
      ],
      cautions: [
        'NEVER apply permissive hypotension or prophylactic hyperventilation (<35 mmHg) in severe TBI.',
        'NEVER apply fundal pressure in shoulder dystocia or probe the throat in suspected epiglottitis.',
      ],
    },
    {
      id: 'nrp-qr-04',
      unitId: NREMT_PARAMEDIC_UNITS[3].id,
      title: 'D4 Quick Reference: Pharmacology Math, Toxidromes, ABGs & ICS/Triage',
      formulas: [
        'Gravity Drip: gtt/min = (Volume mL x Drop Factor) / Minutes | Pump: mL/hr = (mcg/kg/min x kg x 60) / (mcg/mL)',
        'ABG Normal: pH 7.35–7.45 · PaCO2 35–45 mmHg · HCO3 22–26 mEq/L | Anion Gap = Na - (Cl + HCO3) (8–12)',
        'Winter Formula (Metabolic Acidosis): Expected PaCO2 = (1.5 x HCO3) + 8 (+/- 2)',
        'Antidotes: Opioid = Naloxone · Organophos = Atropine (dry lungs) + 2-PAM · TCA QRS>100ms = NaHCO3 · BB = Glucagon',
        'ICS Span of Control = 3–7 (optimal 5) | Air Medical LZ = 100 x 100 ft | JumpSTART Apneic + Pulse = 5 Breaths',
      ],
      decisionRules: [
        'Check capillary blood glucose FIRST on every altered neurologic or seizure presentation.',
        'Severe Hyperkalemia with widened QRS -> IV Calcium Gluconate/Chloride FIRST to stabilize myocardium.',
        'Anaphylaxis -> IM Epinephrine 0.3–0.5 mg (1:1,000) IMMEDIATELY before IV access or antihistamines.',
      ],
      cautions: [
        'NEVER cap organophosphate Atropine at 3 mg while lethal bronchorrhea persists.',
        'NEVER treat contaminated HazMat victims in the Cold Zone prior to Warm-Zone decontamination.',
      ],
    },
  ];

  const glossary = [
    { term: 'Vallecula', definition: 'Anatomical groove between the base of the tongue and anterior surface of the epiglottis where a curved Macintosh laryngoscope blade tip seats to lift the epiglottis indirectly.', unitId: NREMT_PARAMEDIC_UNITS[0].id },
    { term: 'Surgical Cricothyrotomy', definition: 'Emergency invasive airway creating an opening directly through the cricothyroid membrane between the thyroid and cricoid cartilages during a cannot-intubate, cannot-oxygenate crisis.', unitId: NREMT_PARAMEDIC_UNITS[0].id },
    { term: 'Waveform Capnography (ETCO2)', definition: 'Continuous real-time graphic and numeric measurement of exhaled carbon dioxide (normal 35–45 mmHg) serving as the gold standard for ETT confirmation, ventilation, and perfusion monitoring.', unitId: NREMT_PARAMEDIC_UNITS[0].id },
    { term: 'Shark-Fin Capnogram', definition: 'Upsloping, rounded Phase III alveolar plateau on waveform capnography caused by uneven alveolar emptying in lower-airway bronchospasm such as asthma or COPD.', unitId: NREMT_PARAMEDIC_UNITS[0].id },
    { term: 'Rapid Sequence Intubation (RSI)', definition: 'Coordinated administration of an induction sedative and rapid neuromuscular blocker following preoxygenation and hemodynamic optimization to secure an endotracheal airway rapidly.', unitId: NREMT_PARAMEDIC_UNITS[0].id },
    { term: 'Plateau Pressure (Pplat)', definition: 'Static end-inspiratory alveolar pressure measured during a ventilator inspiratory hold (kept <= 30 cmH2O) that isolates lung compliance from airway resistance.', unitId: NREMT_PARAMEDIC_UNITS[0].id },
    { term: 'Auto-PEEP (Breath Stacking)', definition: 'Progressive alveolar air trapping occurring when incomplete exhalation in asthma or COPD elevates intrathoracic pressure, impairing venous return and triggering obstructive hypotension.', unitId: NREMT_PARAMEDIC_UNITS[0].id },
    { term: 'Needle Thoracostomy', definition: 'Emergency pleural decompression via a large-bore angiocatheter at the 4th–5th ICS anterior/midaxillary line or 2nd ICS MCL to relieve tension pneumothorax.', unitId: NREMT_PARAMEDIC_UNITS[0].id },
    { term: 'Right Ventricular MI (RVMI)', definition: 'Preload-dependent myocardial infarction accompanying up to 40% of inferior STEMIs (confirmed via ST elevation in V4R) in which nitrates and morphine can precipitate catastrophic hypotension.', unitId: NREMT_PARAMEDIC_UNITS[1].id },
    { term: 'Mobitz Type II AV Block', definition: 'Infranodal second-degree AV block displaying constant PR intervals on conducted beats with abrupt dropped QRS complexes and high risk of sudden progression to complete heart block.', unitId: NREMT_PARAMEDIC_UNITS[1].id },
    { term: 'Third-Degree Heart Block', definition: 'Complete AV dissociation in which independent regular atrial P waves fail to conduct to the ventricles, leaving a slow autonomous junctional or ventricular escape rhythm.', unitId: NREMT_PARAMEDIC_UNITS[1].id },
    { term: 'Transcutaneous Pacing (TCP)', definition: 'External electrical ventricular stimulation through chest pads for unstable bradycardia requiring verification of both electrical QRS capture and palpable mechanical pulse capture.', unitId: NREMT_PARAMEDIC_UNITS[1].id },
    { term: 'Synchronized Cardioversion', definition: 'Timed electrical shock delivered precisely on the QRS R-wave peak to terminate unstable pulse-bearing tachyarrhythmias without triggering R-on-T ventricular fibrillation.', unitId: NREMT_PARAMEDIC_UNITS[1].id },
    { term: 'Torsades de Pointes', definition: 'Polymorphic ventricular tachycardia featuring twisting QRS amplitudes around the baseline associated with QT prolongation and treated first-line with IV Magnesium Sulfate 2 g.', unitId: NREMT_PARAMEDIC_UNITS[1].id },
    { term: 'Thoracic Aortic Dissection', definition: 'Intimal tear of the aortic wall presenting with abrupt tearing interscapular pain and arm blood pressure differentials where antithrombotics like aspirin and heparin are contraindicated.', unitId: NREMT_PARAMEDIC_UNITS[1].id },
    { term: 'Shock Index (SI)', definition: 'Ratio of heart rate divided by systolic blood pressure (HR / SBP; normal 0.5–0.7) where values >= 0.9–1.0 signal occult hemorrhagic shock prior to overt hypotension.', unitId: NREMT_PARAMEDIC_UNITS[2].id },
    { term: 'Trauma Lethal Triad', definition: 'Self-reinforcing cycle of Hypothermia, Acidosis, and Coagulopathy in hemorrhagic shock aggravated by large volumes of room-temperature crystalloids.', unitId: NREMT_PARAMEDIC_UNITS[2].id },
    { term: 'Tranexamic Acid (TXA)', definition: 'Antifibrinolytic medication dosed at 1 g IV over 10 minutes strictly within 3 hours of trauma to stabilize existing blood clots and reduce hemorrhagic mortality.', unitId: NREMT_PARAMEDIC_UNITS[2].id },
    { term: 'Cerebral Perfusion Pressure (CPP)', definition: 'Net pressure gradient driving brain blood flow calculated as MAP minus ICP (goal >= 60–70 mmHg in traumatic brain injury).', unitId: NREMT_PARAMEDIC_UNITS[2].id },
    { term: 'Cushing Triad', definition: 'Late clinical triad of widening pulse pressure (hypertension), bradycardia, and irregular respirations warning of critically elevated ICP and impending brainstem herniation.', unitId: NREMT_PARAMEDIC_UNITS[2].id },
    { term: 'Neurogenic Shock', definition: 'Distributive shock following spinal cord injury above T6 that interrupts sympathetic outflow, producing hypotension with paradoxical bradycardia and warm dry flushed skin.', unitId: NREMT_PARAMEDIC_UNITS[2].id },
    { term: 'Beck Triad', definition: 'Classic diagnostic triad of acute Cardiac Tamponade consisting of hypotension, jugular venous distension, and muffled heart sounds alongside equal bilateral breath sounds.', unitId: NREMT_PARAMEDIC_UNITS[2].id },
    { term: 'Parkland Burn Formula', definition: 'Burn fluid resuscitation equation calculating 24-hour Lactated Ringer volume as 4 mL x weight (kg) x %TBSA (2nd/3rd-degree burns), infusing half during the first 8 hours from burn onset.', unitId: NREMT_PARAMEDIC_UNITS[2].id },
    { term: 'McRoberts Maneuver', definition: 'First-line obstetric maneuver for shoulder dystocia hyperflexing maternal thighs tightly against the abdomen alongside suprapubic pressure to free an impacted anterior fetal shoulder.', unitId: NREMT_PARAMEDIC_UNITS[2].id },
    { term: 'Inotropy vs Chronotropy', definition: 'Pharmacologic properties where positive inotropy increases myocardial contractile force and positive chronotropy accelerates SA-node heart rate (dromotropy accelerates AV conduction).', unitId: NREMT_PARAMEDIC_UNITS[3].id },
    { term: 'Cholinergic Toxidrome (SLUDGE/DUMBELS)', definition: 'Excess acetylcholine crisis from organophosphates or nerve agents causing bronchorrhea, bradycardia, miosis, and diaphoresis treated with decontamination, high-dose Atropine, and 2-PAM.', unitId: NREMT_PARAMEDIC_UNITS[3].id },
    { term: 'Anion Gap (AG)', definition: 'Serum electrolyte difference calculated as Na - (Cl + HCO3) (normal 8–12 mEq/L) used to separate high-AG metabolic acidoses (MUDPILES) from non-AG bicarbonate loss.', unitId: NREMT_PARAMEDIC_UNITS[3].id },
    { term: 'Winter Formula', definition: 'Acid-base compensation equation predicting expected PaCO2 = (1.5 x HCO3) + 8 (+/- 2) during metabolic acidosis to detect mixed respiratory disorders.', unitId: NREMT_PARAMEDIC_UNITS[3].id },
    { term: 'JumpSTART Pediatric Triage', definition: 'Pediatric MCI sorting system (< 8 years) that checks pulse in apneic children and delivers 5 rescue breaths before assigning an Expectant (Black) tag.', unitId: NREMT_PARAMEDIC_UNITS[3].id },
    { term: 'HazMat Warm Zone', definition: 'Controlled contamination-reduction corridor bridging the Hot exclusion zone and Cold command/EMS zone where emergency patient and responder decontamination takes place.', unitId: NREMT_PARAMEDIC_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'nrp-pb-01',
      unitId: NREMT_PARAMEDIC_UNITS[0].id,
      title: 'Separating Airway Resistance (High PIP Only) from Compliance & Auto-PEEP Traps',
      misconception: 'Raising ventilator respiratory rate in intubated asthmatics or mistaking mucus-plug high PIP for tension pneumothorax.',
      remediationSteps: [
        'Measure Plateau Pressure via inspiratory hold: High PIP + Normal Pplat (<=30) = airway resistance (suction, unkink, bronchodilate); High PIP + High Pplat = alveolar/pleural compliance.',
        'Calculate tidal volume strictly from height-derived IBW (6–8 mL/kg) rather than actual obese weight.',
        'In obstructive asthma/COPD, lower rate (8–10/min), lengthen exhalation, and disconnect the ventilator briefly if auto-PEEP causes sudden hypotension.',
      ],
      practiceItemIds: [...byTopic('1.2').slice(0, 2), ...byTopic('1.4').slice(0, 4)],
    },
    {
      id: 'nrp-pb-02',
      unitId: NREMT_PARAMEDIC_UNITS[0].id,
      title: 'Preventing Peri-Intubation Arrest & Succinylcholine Hyperkalemia Disasters',
      misconception: 'Intubating hypotensive or hyperkalemic patients immediately with Succinylcholine without pre-RSI resuscitation.',
      remediationSteps: [
        'Resuscitate hypoxia (3–5 min preoxygenation + apneic O2) and hypotension (fluids/push-dose pressor) BEFORE pushing induction agents.',
        'Screen every RSI candidate for hyperkalemia (dialysis, peaked T waves, crush/burns >24–48h, myopathy) and choose Rocuronium 1.0–1.2 mg/kg instead of Succinylcholine.',
        'Verify ETT placement continuously with waveform capnography and initiate post-intubation analgesia and sedation immediately.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.3').slice(0, 4)],
    },
    {
      id: 'nrp-pb-03',
      unitId: NREMT_PARAMEDIC_UNITS[1].id,
      title: 'Mastering Inferior/RVMI V4R Nitrate Bans, High-Grade Blocks & Unstable Tachycardias',
      misconception: 'Giving nitroglycerin to inferior STEMI without checking V4R, delaying TCP in 3rd-degree block, or giving adenosine to unstable SVT.',
      remediationSteps: [
        'Whenever II, III, and aVF show ST elevation, acquire right-sided V4R before giving nitroglycerin; treat V4R-positive RVMI hypotension with cautious isotonic fluid.',
        'Give Atropine 1 mg IV (not 0.5 mg) for symptomatic sinus/nodal bradycardia, but go directly to Transcutaneous Pacing for unstable Mobitz II or 3rd-degree block.',
        'Shock every UNSTABLE pulse-bearing tachycardia immediately via Synchronized Cardioversion (or unsynchronized Defib for Polymorphic VT/Torsades).',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 2)],
    },
    {
      id: 'nrp-pb-04',
      unitId: NREMT_PARAMEDIC_UNITS[2].id,
      title: 'Protecting TBI Cerebral Perfusion & Separating Neurogenic Shock from Spinal Shock',
      misconception: 'Applying permissive hypotension or routine hyperventilation in severe TBI, or confusing spinal shock with neurogenic shock.',
      remediationSteps: [
        'Defend CPP = MAP - ICP (>= 60 mmHg) by targeting SBP >= 100–110 mmHg and SpO2 > 90%—permissive hypotension is strictly contraindicated in TBI.',
        'Keep TBI ventilation normocapnic (ETCO2 35–40 mmHg), reserving mild 30–35 mmHg hyperventilation strictly for active herniation signs (blown pupil, Cushing triad).',
        'Identify Neurogenic Shock by hypotension + warm dry skin + bradycardia (T6+ sympathetic loss), distinct from transient reflex loss in Spinal Shock.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 4)],
    },
    {
      id: 'nrp-pb-05',
      unitId: NREMT_PARAMEDIC_UNITS[2].id,
      title: 'Zero-Error Parkland Burn Timing, OB Hemorrhage & NRP Neonatal Ventilation First',
      misconception: 'Starting the Parkland 8-hour clock at hospital arrival, doing fundal pressure in dystocia, or starting neonatal CPR at HR 80/min.',
      remediationSteps: [
        'Exclude 1st-degree erythema from %TBSA and infuse the first half of Parkland fluid (4 mL x kg x %TBSA) over 8 hours measured from TIME OF INJURY.',
        'Separate painless bright-red Placenta Previa (NO vaginal exam!) from painful rigid Abruptio Placentae; use McRoberts + suprapubic pressure for shoulder dystocia.',
        'Under NRP, deliver 30 seconds of effective room-air PPV at 40–60/min for HR < 100/min or apnea; start 3:1 compressions ONLY if HR remains < 60/min.',
      ],
      practiceItemIds: [...byTopic('3.4').slice(0, 3), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 'nrp-pb-06',
      unitId: NREMT_PARAMEDIC_UNITS[3].id,
      title: 'Pinning Toxidrome Endpoints, Hyperkalemia Calcium-First & JumpSTART Pediatric Triage',
      misconception: 'Stopping organophosphate atropine at 3 mg, giving albuterol before calcium in wide-QRS hyperkalemia, or tagging apneic pulsing kids Black.',
      remediationSteps: [
        'Titrate organophosphate Atropine strictly until bronchial secretions dry (often > 10–20 mg total) and add Pralidoxime (2-PAM) after Warm-Zone decon.',
        'In wide-QRS hyperkalemia, push IV Calcium FIRST to protect the myocardium immediately, THEN shift K+ with Albuterol, Bicarbonate, and Insulin+Dextrose.',
        'During JumpSTART MCI triage, give 5 rescue breaths to any apneic child with a palpable pulse before considering a Black tag.',
      ],
      practiceItemIds: [...byTopic('4.3').slice(0, 2), ...byTopic('4.4').slice(0, 2), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'nrp-ws-01-rsi-ventilator-rescue',
      title: 'Workshop 1: Status Asthmaticus RSI Selection, Capnography & Auto-PEEP Rescue',
      chapterId: 'nrp-ch-01',
      unitId: NREMT_PARAMEDIC_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A 38-year-old 70-inch male (actual weight 118 kg, IBW 73 kg) with severe status asthmaticus fails three continuous albuterol/ipratropium nebulizers, becomes lethargic with a silent chest, SpO2 84%, BP 104/66 mmHg, and a steep shark-fin capnogram climbing from 46 to 62 mmHg. After RSI intubation, the transport ventilator is accidentally set to Vt 900 mL at rate 22/min. Five minutes later, PIP surges to 48 cmH2O (Pplat 22 cmH2O) and BP plunges to 72/44 mmHg with incomplete expiratory waveforms. Draft an ALS airway and ventilator rescue plan.',
      stimulus: '70-in male (IBW 73 kg, actual 118 kg) | Silent-chest asthma, ETCO2 62 mmHg shark-fin | Post-RSI Vt 900 mL, RR 22/min -> PIP 48 / Pplat 22, BP 72/44 mmHg.',
      taskParts: [
        'Select optimal RSI induction and paralytic medications with exact weight-based dosing rationale and pre-intubation adjuncts (Magnesium/steroids/apneic O2).',
        'Diagnose both the PIP 48 / Pplat 22 pressure pattern and the sudden post-intubation hypotension (72/44 mmHg), stating the immediate bedside rescue maneuver.',
        'Recalculate exact lung-protective obstructive ventilator settings (IBW-based tidal volume, respiratory rate, and I:E ratio).',
      ],
      planningFrame: [
        { step: '1. Pre-RSI & Drugs', guidance: 'Give IV Magnesium 2 g + steroids + 3–5 min preoxygenation/apneic O2; choose Ketamine 1.5–2 mg/kg (bronchodilator + BP support) + Rocuronium 1.2 mg/kg (or Succinylcholine if no high K+); verify ETT with waveform capnography.' },
        { step: '2. Pressure & Shock', guidance: 'High PIP (48) + Normal Pplat (22) = severe airway resistance/bronchospasm; high RR (22) + huge Vt (900) caused Auto-PEEP breath stacking! Immediately DISCONNECT ventilator 15–20s to vent trapped air and restore venous return.' },
        { step: '3. IBW Vent Reset', guidance: 'Use IBW 73 kg (NOT 118 kg actual!): Vt = 6–8 mL/kg x 73 kg = 440–580 mL (start ~450–500 mL), drop RR to 8–10/min, maximize expiratory time (I:E 1:4–1:5), tolerate permissive hypercapnia, and keep Pplat <= 30 cmH2O.' },
      ],
      sampleOutline: [
        'RSI Pharmacology & Pre-Optimization: Administer IV Magnesium Sulfate 2 g over 15 minutes and methylprednisolone while preoxygenating with high-flow O2 plus 15 L/min nasal apneic oxygenation. Induce with Ketamine (1.5–2 mg/kg IV) for potent bronchodilation and sympathetic stability alongside Rocuronium (1.0–1.2 mg/kg IV), confirm placement via continuous waveform capnography, and start continuous post-intubation sedation/analgesia.',
        'Pressure & Hypotension Rescue: The wide PIP-to-Pplat gradient (48 vs. 22 cmH2O) confirms acute airway resistance rather than alveolar stiffness, while the excessive rate (22/min) and oversized volume (900 mL) generated severe Auto-PEEP breath stacking that compressed venous return. Immediately disconnect the ventilator circuit for 15–20 seconds (gently assisting chest exhalation if needed) to relieve trapped intrathoracic pressure and restore blood pressure, while also ruling out tension pneumothorax.',
        'Lung-Protective Obstructive Settings: Reset tidal volume strictly by height-derived IBW (73 kg x 6–8 mL/kg = 440–580 mL, never actual 118 kg!), slash respiratory rate to 8–10/min to create a prolonged expiratory I:E ratio (1:4 to 1:5), maintain continuous inline bronchodilators, and accept permissive hypercapnia as long as pH remains safe.',
      ],
      commonPitfalls: [
        'Calculating tidal volume from actual obese weight (118 kg -> 900+ mL) instead of height-based IBW (73 kg).',
        'Increasing respiratory rate further to blow off ETCO2 62 mmHg, which worsens breath stacking and causes cardiac arrest.',
      ],
      successCriteria: [
        'Ketamine bronchodilation advantage, preoxygenation, and post-ETI sedation are explicitly justified.',
        'PIP/Pplat resistance distinction and immediate circuit-disconnect auto-PEEP maneuver are exact.',
        'IBW-based tidal volume (440–580 mL) and low rate (8–10/min) obstructive settings are accurately computed.',
      ],
    },
    {
      id: 'nrp-ws-02-rvmi-heart-block-acls',
      title: 'Workshop 2: Inferior/RVMI 12-Lead Triage, Complete Heart Block & Unstable VT Escalation',
      chapterId: 'nrp-ch-02',
      unitId: NREMT_PARAMEDIC_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A 66-year-old man complains of crushing substernal chest pressure and diaphoresis. His 12-lead ECG reveals 3 mm ST elevation in Leads II, III, and aVF with reciprocal ST depression in I and aVL; right-sided V4R shows 2 mm ST elevation. Vital signs: BP 92/58 mmHg, HR 34/min with independent regular P waves at 80/min marching through regular wide QRS complexes, SpO2 95% on room air, clear lungs. Midway to the PCI center, the monitor suddenly flips into pulseless Ventricular Fibrillation. Draft a sequential ALS cardiology care plan.',
      stimulus: 'Inferior STEMI (II/III/aVF) + V4R positive | BP 92/58, SpO2 95%, clear lungs | Complete Heart Block HR 34/min -> converts to pulseless VF.',
      taskParts: [
        'Localize the exact coronary territory and right ventricular involvement, explaining why nitroglycerin and routine high-flow oxygen are withheld while aspirin and cautious IV saline are prioritized.',
        'Identify the bradyarrhythmia (Third-Degree AV Block) and detail immediate Transcutaneous Pacing setup, sedation, and dual electrical/mechanical capture verification.',
        'Outline the exact ACLS shockable cardiac arrest drug and shock sequence once VF develops, including post-ROSC stabilization targets.',
      ],
      planningFrame: [
        { step: '1. Inferior/RVMI Care', guidance: 'II/III/aVF + V4R = Inferior/Right Ventricular STEMI (RCA)! Activate PCI cath lab, give chewable Aspirin 324 mg, withhold nitroglycerin/morphine (preload crash!), withhold unnecessary O2 (SpO2 95% >= 90%), give cautious 250–500 mL NS bolus for clear-lung RV preload.' },
        { step: '2. 3rd-Degree Block', guidance: 'Independent P waves + wide regular QRS at 34/min with hypotension = symptomatic Third-Degree Complete Heart Block! Do NOT delay Transcutaneous Pacing waiting for repeated atropine; apply pads, sedate cautiously, dial mA to BOTH electrical capture + palpable femoral/radial pulse.' },
        { step: '3. VF & Post-ROSC', guidance: 'Pulseless VF -> Immediate 200 J biphasic unsynchronized defibrillation + 2-min high-quality CPR (100–120/min, 10 breaths/min), Epi 1 mg IV q3–5m after Shock 2, Amiodarone 300 mg IV after Shock 3 (then 150 mg). Post-ROSC: SpO2 92–98%, ETCO2 35–45, MAP >= 65, direct to PCI.' },
      ],
      sampleOutline: [
        'Inferior/RVMI Management: Leads II, III, and aVF with positive V4R confirm an acute Inferior and Right Ventricular STEMI (Right Coronary Artery). Transmit the 12-lead for immediate PCI lab activation, administer 324 mg chewable aspirin, withhold supplemental oxygen because SpO2 is 95% (>= 90%), strictly avoid nitroglycerin and morphine because RV output depends on venous preload, and administer cautious 250–500 mL isotonic saline boluses while auscultating clear lungs.',
        'Third-Degree Heart Block Rescue: Independent atrial P waves marching across a wide 34/min ventricular escape rhythm with BP 92/58 mmHg represents symptomatic Third-Degree (Complete) AV Block. Because infranodal blocks rarely respond to atropine, initiate Transcutaneous Pacing immediately (rate ~70/min, titrating milliamps upward until every pacer spike captures a wide QRS AND produces a matching palpable femoral or carotid mechanical pulse), adding low-dose analgesia/sedation as blood pressure permits.',
        'VF Arrest & Post-ROSC Care: Upon conversion to pulseless VF, turn off pacing and deliver an immediate 200 J biphasic unsynchronized defibrillation followed instantly by 2 minutes of uninterrupted high-quality CPR (100–120/min, 2–2.4 in depth, 1 breath every 6s once airway secured). Administer Epinephrine 1 mg IV/IO every 3–5 minutes after Shock 2 and Amiodarone 300 mg IV/IO after Shock 3 (150 mg second dose). Once ROSC returns, titrate SpO2 to 92%–98%, ETCO2 to 35–45 mmHg, defend MAP >= 65 mmHg with norepinephrine if needed, and expedite emergent PCI.',
      ],
      commonPitfalls: [
        'Administering 0.4 mg sublingual nitroglycerin for chest pain despite V4R ST elevation and borderline BP.',
        'Spending 10 minutes pushing 3 doses of atropine for wide-complex Third-Degree Block instead of initiating TCP immediately.',
      ],
      successCriteria: [
        'Inferior/RVMI V4R nitrate contraindication, aspirin, clear-lung fluid preload, and SpO2 >= 90% normoxia are accurate.',
        'Third-Degree Block diagnosis and immediate TCP electrical + mechanical capture verification are specified.',
        'VF defibrillation, Epi 1 mg, Amiodarone 300/150 mg, and post-ROSC hemodynamic/oxygen targets are exact.',
      ],
    },
    {
      id: 'nrp-ws-03-tbi-burn-trauma-math',
      title: 'Workshop 3: Multisystem Trauma with Severe TBI, Parkland Burn Math & Smoke Cyanide Rescue',
      chapterId: 'nrp-ch-03',
      unitId: NREMT_PARAMEDIC_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An 80 kg male trapped inside an exploding garage fire is rescued 1 hour after the blast. He has deep partial-thickness burns across his entire anterior trunk (18%) and both entire arms (18%), hoarse voice with carbonaceous sputum, GCS E2 V2 M3, BP 102/60 mmHg, HR 122/min, SpO2 98% on room air, and a left dilated fixed pupil. Field point-of-care lactate is 11.4 mmol/L. Draft a comprehensive trauma, TBI, burn, and smoke-inhalation resuscitation plan.',
      stimulus: '80 kg male, 1h post-blast | 36% TBSA burns (ant trunk + both arms) | Carbonaceous sputum, hoarse | GCS 7, blown L pupil | BP 102/60 (MAP 74), HR 122, SpO2 98%, lactate 11.4.',
      taskParts: [
        'Compute exact GCS sum, Shock Index, MAP, and total/hourly Parkland Lactated Ringer rates accounting for the 1-hour delay since burn onset.',
        'Justify immediate early endotracheal intubation and targeted ventilation strategy (ETCO2 target given active uncal herniation signs plus why permissive hypotension is banned).',
        'Identify the twin smoke-inhalation toxicities hidden behind SpO2 98% and lactate 11.4 mmol/L, specifying exact prehospital antidotal therapy.',
      ],
      planningFrame: [
        { step: '1. Trauma & Burn Math', guidance: 'GCS = 2+2+3 = 7 (severe TBI -> intubate!); SI = 122/102 = 1.20 (occult shock); MAP = (102 + 120)/3 = 74 mmHg; Parkland 24h = 4 x 80 x 36 = 11,520 mL -> First half = 5,760 mL over REMAINING 7 hours (8h - 1h elapsed) = 823 mL/hr!' },
        { step: '2. Airway & TBI Goals', guidance: 'Hoarseness + carbonaceous sputum + GCS 7 = immediate prophylactic ETI before airway seals! Blown left pupil = active herniation -> brief mild hyperventilation ETCO2 30–35 mmHg (never <30); defend SBP >= 110 / MAP >= 80 (NO permissive hypotension in TBI!).' },
        { step: '3. CO & Cyanide Rescue', guidance: 'SpO2 98% on standard oximeter CANNOT rule out Carbon Monoxide -> 100% FiO2! Enclosed fire + severe lactate 11.4 mmol/L + altered mentation = Hydrogen Cyanide toxicity -> give Hydroxocobalamin 5 g IV immediately!' },
      ],
      sampleOutline: [
        'Quantitative Calculations: GCS totals 7 (E2 + V2 + M3, severe TBI), Shock Index is 1.20 (122 / 102, confirming compensated shock), and MAP equals 74 mmHg ((102 + 2 x 60) / 3). With 36% TBSA deep partial-thickness burns (18% anterior trunk + 9% right arm + 9% left arm), Parkland 24-hour Lactated Ringer volume is 4 x 80 x 36 = 11,520 mL; because 1 hour has already elapsed since injury, the first half (5,760 mL) infuses over the remaining 7 hours at ~823 mL/hr (titrated to hemodynamics/urine output).',
        'Airway & Neuroprotection: Carbonaceous sputum, hoarseness, and GCS 7 mandate immediate prophylactic endotracheal intubation before thermal glottic edema obstructs the airway (avoiding Succinylcholine only if >24–48h post-burn; Etomidate/Ketamine + Rocuronium is clean and safe). Because the fixed dilated left pupil signals active uncal herniation, target brief mild hyperventilation at ETCO2 30–35 mmHg (never < 30 mmHg), elevate the head 30 degrees if spinal precautions allow, and strictly avoid permissive hypotension—maintain SBP >= 110 mmHg to defend CPP = MAP - ICP >= 60 mmHg.',
        'Smoke-Inhalation Toxicology: Disregard the falsely reassuring 98% standard pulse oximetry reading and administer 100% FiO2 to displace Carbon Monoxide from hemoglobin. Concurrently, severe lactic acidosis (11.4 mmol/L) after an enclosed fire indicates acute Hydrogen Cyanide poisoning—administer Hydroxocobalamin 5 g IV over 15 minutes immediately alongside active hypothermia prevention and direct Level I Trauma/Burn Center transport.',
      ],
      commonPitfalls: [
        'Dividing the first-half Parkland volume (5,760 mL) by 8 hours instead of the remaining 7 hours post-injury.',
        'Trusting SpO2 98% to withhold 100% oxygen or missing Hydrogen Cyanide despite lactate 11.4 mmol/L.',
      ],
      successCriteria: [
        'GCS 7, SI 1.20, MAP 74, Parkland 11,520 mL total, and 7-hour adjusted rate (~823 mL/hr) are exact.',
        'Early intubation, herniation ETCO2 30–35 mmHg, and TBI SBP >= 110 mmHg defense are stated clearly.',
        '100% FiO2 for CO poisoning and Hydroxocobalamin 5 g IV for cyanide toxicity are specified.',
      ],
    },
    {
      id: 'nrp-ws-04-tox-abg-hyperk-mci',
      title: 'Workshop 4: Mixed Toxidrome/Hyperkalemia ECG Rescue, ABG Verification & HazMat JumpSTART',
      chapterId: 'nrp-ch-04',
      unitId: NREMT_PARAMEDIC_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a dual-response shift, your ALS crew handles two high-acuity scenarios: (A) An 80 kg septic dialysis patient with missed sessions presents with BP 78/48 mmHg, peaked T waves progressing to QRS 176 ms, and transfer labs showing pH 7.22, PaCO2 26 mmHg, HCO3 12 mEq/L, Na 138, Cl 100—medical control orders a Norepinephrine infusion at 0.1 mcg/kg/min (16 mcg/mL concentration); (B) Later, at an agricultural organophosphate tank rupture, a 6-year-old covered in liquid pesticide is carried out apneic with a palpable brachial pulse and frothy airway secretions. Draft the complete ALS clinical and HazMat operational plan.',
      stimulus: 'Case A: 80 kg dialysis sepsis, BP 78/48, QRS 176 ms, pH 7.22 / PaCO2 26 / HCO3 12 / Na 138 / Cl 100, Norepi 0.1 mcg/kg/min (16 mcg/mL) | Case B: Organophosphate spill, apneic 6-yo with pulse & bronchorrhea.',
      taskParts: [
        'Interpret Case A’s ABG (primary disorder, exact Anion Gap, and Winter Formula compensation), sequence the hyperkalemia cardiac-rescue ladder, and compute the exact Norepinephrine pump rate in mL/hr.',
        'Establish Case B’s HazMat Hot/Warm/Cold zone workflow before ALS contact to prevent secondary crew contamination.',
        'Apply JumpSTART pediatric triage and exact organophosphate cholinergic antidote endpoints (Atropine titration + Pralidoxime) for the 6-year-old.',
      ],
      planningFrame: [
        { step: '1. ABG, K+ & Pump', guidance: 'pH 7.22 / HCO3 12 = Metabolic Acidosis; AG = 138 - (100+12) = 26 (high-AG); Winter PaCO2 = 1.5(12)+8 = 26 +/- 2 -> appropriately compensated! Wide QRS 176 ms -> IV Calcium Gluconate/Chloride FIRST -> Albuterol + NaHCO3 + Insulin/D50. Norepi rate = (0.1 x 80 x 60) / 16 = 30 mL/hr (MAP goal >= 65).' },
        { step: '2. HazMat Zones', guidance: 'Stage EMS uphill/upwind in Cold Zone! Hot Zone = trained HazMat PPE rescue only; Warm Zone = strip clothes + copious wet soap-and-water decontamination BEFORE entering Cold Zone medical treatment.' },
        { step: '3. JumpSTART & Tox', guidance: 'Apneic 6-yo WITH pulse -> open airway + deliver 5 JumpSTART rescue breaths (if breathing returns -> Red!). Cholinergic SLUDGE/bronchorrhea -> aggressive Atropine titrated strictly until pulmonary secretions DRY + Pralidoxime (2-PAM) + benzodiazepine if seizing.' },
      ],
      sampleOutline: [
        'Case A — ABG, Hyperkalemia & Vasopressor Math: The ABG (pH 7.22, HCO3 12) reflects primary Metabolic Acidosis with an elevated Anion Gap of 26 mEq/L (138 - [100 + 12]); Winter’s Formula predicts PaCO2 = 1.5(12) + 8 = 26 +/- 2 mmHg, matching the actual PaCO2 of 26 mmHg and confirming appropriate respiratory compensation. Because the 176 ms QRS signals imminent hyperkalemic arrest, push IV Calcium Gluconate (or Calcium Chloride) FIRST to stabilize the cardiac membrane within minutes, THEN shift potassium intracellularly with continuous Albuterol, Sodium Bicarbonate, and Insulin/Dextrose. Program Norepinephrine at (0.1 mcg/kg/min x 80 kg x 60) / 16 mcg/mL = 30 mL/hr targeting MAP >= 65 mmHg alongside cautious fluid management.',
        'Case B — HazMat Zone Discipline: Position ambulances uphill and upwind inside the Cold Zone using the ERG. Do NOT touch or load the pesticide-soaked child in the Cold Zone; properly protected HazMat personnel retrieve the victim from the Hot Zone and perform rapid clothing removal plus copious soap-and-water decontamination in the Warm Zone before handing off to EMS.',
        'Case B — JumpSTART & Cholinergic Antidotes: Under JumpSTART pediatric triage, because the apneic 6-year-old retains a palpable brachial pulse, open the airway and deliver 5 rescue breaths via BVM (tagging Immediate/Red if spontaneous breathing resumes). Treat the SLUDGE/DUMBELS cholinergic bronchorrhea with pediatric weight-based Atropine (0.05–0.1 mg/kg IV/IO/IM, doubling every 3–5 minutes with NO 3 mg ceiling!) strictly until airway secretions dry, paired with Pralidoxime (2-PAM) to reactivate acetylcholinesterase.',
      ],
      commonPitfalls: [
        'Giving nebulized albuterol before IV calcium during wide-QRS hyperkalemia or dropping the x 60 factor in Norepinephrine pump math.',
        'Tagging the apneic pulsing 6-year-old Black without 5 JumpSTART rescue breaths or bringing a contaminated victim straight into the ambulance.',
      ],
      successCriteria: [
        'AG = 26, Winter expected PaCO2 = 26 +/- 2 (compensated), Calcium-first sequence, and Norepi 30 mL/hr are exact.',
        'Uphill/upwind Cold Zone staging and Warm-Zone wet decontamination are explicitly sequenced.',
        'JumpSTART 5-breath rule and Atropine drying-secretions endpoint plus 2-PAM are accurately stated.',
      ],
    },
  ];

  const flashcards = [
    { id: 'nrp-fc-01', unitId: NREMT_PARAMEDIC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do curved Macintosh and straight Miller laryngoscope blades differ in tip placement and epiglottis lift?', back: 'The curved Macintosh blade tip seats in the vallecula to lift the epiglottis indirectly via the hyoepiglottic ligament, whereas the straight Miller blade passes beneath the epiglottis to lift it directly.' },
    { id: 'nrp-fc-02', unitId: NREMT_PARAMEDIC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What clinical meanings correspond to normal ETCO2, a shark-fin waveform, a sudden drop to zero, and a CPR spike?', back: 'Normal ETCO2 is 35–45 mmHg rectangular; a shark-fin Phase III signals bronchospasm; an abrupt drop to 0 mmHg means esophageal placement, dislodgement, or disconnection; a sudden CPR jump signals ROSC.' },
    { id: 'nrp-fc-03', unitId: NREMT_PARAMEDIC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Etomidate and Ketamine for RSI induction and list major Succinylcholine contraindications.', back: 'Etomidate (0.3 mg/kg) preserves BP in TBI/shock while Ketamine (1.5–2 mg/kg) bronchodilates and supports BP; avoid Succinylcholine in hyperkalemia, burns/crush >24–48h, myopathies, and malignant hyperthermia.' },
    { id: 'nrp-fc-04', unitId: NREMT_PARAMEDIC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do Peak Inspiratory Pressure (PIP) and Plateau Pressure (Pplat) separate ventilator alarm causes?', back: 'High PIP with normal Pplat (<= 30 cmH2O) indicates increased airway resistance (bronchospasm, mucus plug, kinked ETT); high PIP AND high Pplat signal reduced compliance (ARDS, edema, tension PTX).' },
    { id: 'nrp-fc-05', unitId: NREMT_PARAMEDIC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the preferred adult needle thoracostomy site and lung-protective tidal volume calculation rule.', back: 'Preferred adult needle decompression site is the 4th–5th intercostal space anterior/midaxillary line (or 2nd ICS MCL); calculate lung-protective tidal volume at 6–8 mL/kg of height-derived Ideal Body Weight.' },
    { id: 'nrp-fc-06', unitId: NREMT_PARAMEDIC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Map contiguous 12-lead STEMI territories and explain the mandatory V4R rule for Inferior MI.', back: 'Inferior = II, III, aVF (RCA); Anterior = V1–V4 (LAD); Lateral = I, aVL, V5–V6 (LCx); Posterior = V7–V9. Every Inferior STEMI warrants right-sided V4R because positive RVMI contraindicates nitroglycerin.' },
    { id: 'nrp-fc-07', unitId: NREMT_PARAMEDIC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Mobitz I, Mobitz II, and Third-Degree AV Block along with ACLS bradycardia first-line therapy.', back: 'Mobitz I progressively lengthens PR before dropping QRS; Mobitz II keeps constant PR before dropping QRS; 3rd-Degree shows total AV dissociation. Give Atropine 1 mg IV q3–5m (max 3 mg), but pace Mobitz II/3rd immediately.' },
    { id: 'nrp-fc-08', unitId: NREMT_PARAMEDIC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Match unstable tachycardia, stable SVT, stable Monomorphic VT, and stable Torsades to first-line therapy.', back: 'Unstable pulse-bearing tachycardia gets immediate Synchronized Cardioversion (Defib for Polymorphic VT); stable SVT = vagal then Adenosine 6/12 mg; stable Mono VT = Amiodarone 150 mg; Torsades = Magnesium 2 g IV.' },
    { id: 'nrp-fc-09', unitId: NREMT_PARAMEDIC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State ACLS drug doses for VF/pVT cardiac arrest and list key post-ROSC stabilization targets.', back: 'For VF/pVT give Defib + CPR (100–120/min) + Epinephrine 1 mg IV/IO q3–5m + Amiodarone 300 mg then 150 mg. Post-ROSC targets: SpO2 92%–98%, ETCO2 35–45 mmHg, SBP >= 90 / MAP >= 65 mmHg, and 12-lead ECG.' },
    { id: 'nrp-fc-10', unitId: NREMT_PARAMEDIC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What findings warn of Thoracic Aortic Dissection and why is aspirin contraindicated?', back: 'Abrupt tearing interscapular back pain with > 20 mmHg arm BP or pulse differentials warns of Thoracic Aortic Dissection; aspirin, heparin, and thrombolytics accelerate catastrophic aortic rupture and are contraindicated.' },
    { id: 'nrp-fc-11', unitId: NREMT_PARAMEDIC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define Shock Index, the Trauma Lethal Triad, and Tranexamic Acid (TXA) timing criteria.', back: 'Shock Index = HR / SBP (normal 0.5–0.7; >= 1.0 signals occult hemorrhage); Trauma Lethal Triad = Hypothermia, Acidosis, and Coagulopathy; infuse TXA 1 g IV over 10 minutes strictly within 3 hours of injury.' },
    { id: 'nrp-fc-12', unitId: NREMT_PARAMEDIC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the MAP and CPP equations, TBI ventilation goal, and Neurogenic vs Spinal Shock difference.', back: 'MAP = (SBP + 2xDBP)/3 and CPP = MAP - ICP (target >= 60 mmHg; ETCO2 35–40 mmHg, 30–35 only for herniation). Neurogenic Shock causes hypotension, warm dry skin, and bradycardia (T6+); Spinal Shock is transient areflexia.' },
    { id: 'nrp-fc-13', unitId: NREMT_PARAMEDIC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do breath sounds and neck veins differentiate Tension Pneumothorax, Cardiac Tamponade, and Massive Hemothorax?', back: 'Tension Pneumothorax = JVD + absent lung + hyperresonance; Cardiac Tamponade = Beck Triad (low BP, JVD, muffled tones) + EQUAL breath sounds; Massive Hemothorax = flat neck veins + absent lung + dull percussion.' },
    { id: 'nrp-fc-14', unitId: NREMT_PARAMEDIC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the Parkland Burn Formula, its clock rule, and prehospital Cyanide inhalation therapy.', back: 'Parkland 24-hour Lactated Ringer volume = 4 mL x kg x %TBSA (2nd/3rd-degree burns only), delivering half in the first 8 hours FROM TIME OF BURN INJURY; treat smoke-inhalation cyanide shock with Hydroxocobalamin 5 g IV.' },
    { id: 'nrp-fc-15', unitId: NREMT_PARAMEDIC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Placenta Previa vs Abruptio Placentae and state the NRP newborn ventilation/CPR thresholds.', back: 'Placenta Previa causes painless bright-red bleeding (no vaginal exam); Abruptio causes painful bleeding with a rigid tender uterus. Under NRP, HR < 100 or apnea gets room-air PPV (40–60/min); HR < 60 after 30s PPV gets 3:1 CPR.' },
    { id: 'nrp-fc-16', unitId: NREMT_PARAMEDIC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Write the two core EMS IV medication calculation formulas for gravity drops and weight-based pumps.', back: 'Gravity drip rate gtt/min = (Volume mL x Drop Factor) / Time in minutes; weight-based infusion pump rate mL/hr = (Dose mcg/kg/min x Weight kg x 60) / Concentration in mcg/mL.' },
    { id: 'nrp-fc-17', unitId: NREMT_PARAMEDIC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What is first-line status epilepticus therapy without an IV and how do DKA and HHS differ?', back: 'Without IV access, give Midazolam 10 mg IM immediately for status epilepticus. DKA (Type 1) presents with glucose 250–600 mg/dL, Kussmaul breathing, and ketoacidosis; HHS (Type 2) shows glucose > 600 mg/dL with minimal ketones.' },
    { id: 'nrp-fc-18', unitId: NREMT_PARAMEDIC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Match Organophosphate, TCA Overdose (QRS > 100 ms), and Beta-Blocker Overdose to their primary antidotes.', back: 'Organophosphate cholinergic crisis = decontamination + high-dose Atropine (until lungs dry) + Pralidoxime (2-PAM); TCA wide-QRS toxicity = Sodium Bicarbonate 1–2 mEq/kg IV; Beta-Blocker overdose = IV Glucagon 3–5 mg.' },
    { id: 'nrp-fc-19', unitId: NREMT_PARAMEDIC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the Anion Gap equation, Winter Formula, and first-line medication for wide-QRS Hyperkalemia.', back: 'Anion Gap = Na - (Cl + HCO3) (normal 8–12); Winter expected PaCO2 = (1.5 x HCO3) + 8 (+/- 2). In wide-QRS Hyperkalemia, push IV Calcium Gluconate/Chloride FIRST to stabilize the myocardium immediately.' },
    { id: 'nrp-fc-20', unitId: NREMT_PARAMEDIC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain ICS Span of Control, HazMat Warm-Zone decon, and JumpSTART pediatric triage for apneic children.', back: 'ICS Span of Control is 3–7 subordinates (optimal 5); HazMat Warm Zone handles patient decontamination before Cold-Zone EMS care; JumpSTART delivers 5 rescue breaths to an apneic child with a palpable pulse before tagging Black.' },
  ];

  const memoryAids = [
    {
      id: 'nrp-aid-01',
      unitId: NREMT_PARAMEDIC_UNITS[0].id,
      title: 'D1 Memory Anchor: "Mac Vallecula / Miller Direct · 35–45 Box · 6–8 IBW · PIP vs Pplat"',
      content: 'Mac sits in vallecula, Miller lifts epiglottis; Bougie -> SGA -> Cric for CICO. Capnography: 35–45 normal, shark-fin = asthma, 0 flatline = dislodged, CPR spike = ROSC. RSI: resuscitate first, Etomidate 0.3 / Ketamine 2, no Succ in high K+! Vent: 6–8 mL/kg IBW, High PIP only = resistance, High both = compliance.',
    },
    {
      id: 'nrp-aid-02',
      unitId: NREMT_PARAMEDIC_UNITS[1].id,
      title: 'D2 Memory Anchor: "II-III-aVF Check V4R · Atropine 1 mg -> Pace · Unstable = Sync Shock"',
      content: 'Inferior II/III/aVF -> always run V4R (RVMI = NO nitro, give fluid!). Brady: Atropine 1 mg (max 3), pace Mobitz II/3rd immediately (electrical + mechanical pulse). Unstable Tachy = Sync Cardioversion (Defib Polymorphic VT). Stable SVT = Adenosine 6/12; Mono VT = Amio 150; Torsades = Mag 2 g. VF/pVT = Defib + Epi 1 + Amio 300/150.',
    },
    {
      id: 'nrp-aid-03',
      unitId: NREMT_PARAMEDIC_UNITS[2].id,
      title: 'D3 Memory Anchor: "SI>=1 + TXA<=3h · CPP=MAP-ICP · Parkland 4xkgx% (8h Burn) · NRP 100/60"',
      content: 'Lethal Triad = Hypothermia, Acidosis, Coagulopathy; TXA 1 g <= 3h. TBI: defend CPP >= 60 & SBP >= 110, ETCO2 35–40 (30–35 only if herniating). Tamponade = Beck + Equal Lungs. Parkland = 4 mL x kg x %TBSA (half first 8h from burn). NRP: HR < 100 PPV (21%), HR < 60 = 3:1 CPR.',
    },
    {
      id: 'nrp-aid-04',
      unitId: NREMT_PARAMEDIC_UNITS[3].id,
      title: 'D4 Memory Anchor: "x60 Pump · High K+ Calcium 1st · Winter 1.5(HCO3)+8 · JumpSTART 5 Breaths"',
      content: 'Pump mL/hr = (mcg/kg/min x kg x 60)/(mcg/mL). Check glucose first; Status Epilepticus = Midazolam 10 mg IM. Tox: Organophos = Atropine dry lungs + 2-PAM; TCA QRS>100 = NaHCO3; BB = Glucagon. Hyperkalemia wide QRS = IV Calcium FIRST! HazMat Warm = Decon; JumpSTART apneic + pulse = 5 breaths.',
    },
  ];

  const topicDiagnosticRoutes = NREMT_PARAMEDIC_TOPICS.map((t) => {
    const unit = NREMT_PARAMEDIC_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `nrp-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = NREMT_PARAMEDIC_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `nrp-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted Paramedic items.`,
    };
  });

  const spacedReviewPlans = NREMT_PARAMEDIC_UNITS.map((u, idx) => ({
    id: `nrp-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = NREMT_PARAMEDIC_UNITS.map((u, idx) => ({
    id: `nrp-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `nrp-diag-0${idx + 1}-${['airway-capnography-vent', 'ecg-leads-acls-rhythms', 'shock-tbi-burn-resus', 'pharm-tox-abg-ics'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'nrp-ladder-foundation',
      title: 'Ladder 1: Airway Anatomy, 12-Lead Territories, Trauma Primaries & Core Drug Classes (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'nrp-ladder-applied',
      title: 'Ladder 2: Capnography Trends, ACLS Dysrhythmias, TBI/Parkland Math & Toxidromes (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'nrp-ladder-mastery',
      title: 'Ladder 3: Complex RSI/Ventilator Alarms, RVMI Blocks, ABG Winter Math & Multi-System Crises (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of NREMT_PARAMEDIC_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `nrp-form-${fIdx + 1}`,
      title: `NREMT Paramedic (NRP) Timed Practice Form ${fIdx + 1} (100 Items · 150 Min)`,
      timeLimitMinutes: 150,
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

module.exports = { buildParamedicStudyLayers };
