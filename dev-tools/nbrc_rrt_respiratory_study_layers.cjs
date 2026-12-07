'use strict';

// Study Layers for NBRC TMC / RRT (Respiratory Therapist — Core Foundations)
// (`nbrc-rrt-respiratory-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored NBRC TMC/RRT workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { RRT_UNITS, RRT_TOPICS } = require('./nbrc_rrt_respiratory_blueprint.cjs');

function buildRrtStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'rrt-qr-01',
      unitId: RRT_UNITS[0].id,
      title: 'D1 Quick Reference: Bedside Assessment, ABGs, Gas Indices, PFTs & Hemodynamics',
      formulas: [
        'Alveolar Gas Equation: PAO2 = FiO2 × (PB - 47) - (PaCO2 / 0.8) · Sea-Level PB - 47 = 713 mmHg',
        'A-a Gradient & P/F Ratio: P(A-a)O2 = PAO2 - PaO2 (Normal RA 5–15) · P/F = PaO2 / FiO2 (Mild <=300, Mod <=200, Sev <=100)',
        'Arterial Oxygen Content: CaO2 = (1.34 × Hb × SaO2) + (0.003 × PaO2) [Normal 16–20 mL/dL]',
        'Spirometry & Reversibility: FEV1/FVC < 70% = Obstructive · Normal ratio + TLC < 80% = Restrictive · BD Resp >=12% AND >=200 mL',
        'Hemodynamics: MAP = (SBP + 2×DBP)/3 · SVR = (MAP - CVP)×80 / CO · CVP 2–6 · PAP 25/8 · PCWP 4–12 · CO 4–8 L/min',
      ],
      decisionRules: [
        'Bedside Exam: Stridor = upper airway (racemic epi/intubate); Wheeze = spasm (SABA); Rhonchi = secretions (suction); Crackles = fluid/atelectasis (diuretics/CPAP); Trachea pushed AWAY = tension pneumo/effusion; pulled TOWARD = atelectasis.',
        'ABGs & Shunt: pH 7.35–7.45, PaCO2 35–45, HCO3 22–26; Compensation never crosses 7.40; Refractory hypoxemia (true shunt) resists FiO2 -> add PEEP/CPAP.',
        'PFTs, Oximetry & CXR: Low DLCO = emphysema/fibrosis/PE (normal in asthma); CO poisoning = falsely normal SpO2 -> CO-oximeter; PCWP >18 = CHF vs <=18 = ARDS; ETT tip = 2–5 cm above carina.',
      ],
      cautions: [
        'Never trust a two-wavelength fingertip pulse oximeter to exclude carbon monoxide poisoning—always obtain arterial CO-oximetry.',
        'Never diagnose restrictive lung disease solely from a reduced FVC without confirming reduced Total Lung Capacity (TLC < 80% predicted).',
      ],
    },
    {
      id: 'rrt-qr-02',
      unitId: RRT_UNITS[1].id,
      title: 'D2 Quick Reference: Cylinders, O2 Devices, Humidity/Aerosols, Airways & Suctioning',
      formulas: [
        'Cylinder Duration (min): (Gauge Pressure psig × Tank Factor) / Flow (L/min) · E = 0.28 · H/K = 3.14 · 1 L Liquid O2 = 860 L gas',
        'Venturi Air-to-O2 Ratio: (100 - FiO2) / (FiO2 - 21) · Total Flow = O2 Flow × (Air Ratio + 1) [28%≈10:1, 35%≈5:1, 40%≈3:1]',
        'Humidity Physics: Body Humidity (37°C) = 44 mg/L (47 mmHg) · RH% = (AH / Capacity)×100 · Humidity Deficit = 44 - Inspired AH',
        'Airway Sizing & Cuff Limits: Adult ETT 7.0–8.0 mm (Lip depth 21–23 cm) · Peds Uncuffed = (Age/4)+4 · Cuff = 20–30 cmH2O',
        'Suctioning Limits: Adult 100–150 mmHg (Peds 80–100, Neo 60–80) · <= 10–15 sec/pass · Catheter OD <= 50% ETT ID',
      ],
      decisionRules: [
        'Safety Indexing & Flowmeters: PISS = small E yokes (O2 = 2,5; Air = 1,5); DISS = <200 psig wall/hoses; Pressure-comp Thorpe = upright/accurate w/ backpressure; Bourdon = any angle/reads HIGH if kinked.',
        'O2 Devices & Humidity: Simple mask >=5 L/min (flush CO2); NRB keep bag >=1/3 full; Blocked Venturi port -> FiO2 UP & Total Flow DOWN; Replace HME w/ heated humidifier for thick/bloody sputum or leaks; Remove HME for aerosols.',
        'Airways & Infection Control: Confirm ETT FIRST w/ waveform ETCO2; Speaking valve -> ALWAYS DEFLATE CUFF FIRST; C. diff = soap & water; TB/Measles = Airborne N95 + negative-pressure room; Change vent circuits ONLY when soiled.',
      ],
      cautions: [
        'Never place a one-way speaking valve or tracheostomy cap on a tube while the cuff remains inflated—fatal expiratory obstruction occurs immediately.',
        'Never run a simple oxygen mask below 5 L/min or perform routine scheduled 48-hour ventilator circuit changes.',
      ],
    },
    {
      id: 'rrt-qr-03',
      unitId: RRT_UNITS[2].id,
      title: 'D3 Quick Reference: Pharmacology, Bronchial Hygiene, NIV/Sleep, Adult & Pediatric Care',
      formulas: [
        'BiPAP Pressure Support: PS (Delta P) = IPAP - EPAP (Controls VT & PaCO2 · Minimum gradient >= 4–5 cmH2O)',
        'Apnea-Hypopnea Index (AHI): (Apneas + Hypopneas) / Total Sleep Hours · Mild 5–14 · Moderate 15–29 · Severe >= 30',
        'Neuromuscular Intubation Cutoffs: Vital Capacity (VC) < 10–15 mL/kg OR MIP/NIF weaker than -20 cmH2O (e.g., -15 cmH2O)',
        'NRP Resuscitation Thresholds: PPV (40–60/min, 21% term) if Apnea or HR < 100 · Compressions (3:1, 100% O2) if HR < 60 after 30 s PPV',
        'Pediatric Diagnostic Cutoffs: Sweat Chloride > 60 mEq/L = Cystic Fibrosis · L/S Ratio < 2:1 = Surfactant-Deficient RDS Risk',
      ],
      decisionRules: [
        'Pharmacology: SABA = rescue; ICS/LABA/LAMA = maintenance (rinse mouth after ICS); N-acetylcysteine = SABA FIRST; Dornase = CF DNA; iNO = PPHN (watch MetHb/NO2, wean slowly); NMBA = SEDATE & ANALGIZE FIRST!',
        'Airway Clearance & NIV: Alert post-op = Incentive Spirometry; Weak VC = IPPB (NO untreated pneumo!); Weak NM cough (<270 L/min) = MIE (+40/-40); High PaCO2 -> raise IPAP; Low PaO2 -> raise EPAP (+ IPAP equally) + FiO2; OSA = effort (CPAP) vs CSA = zero effort (BiPAP-ST).',
        'Adult & Pediatric Emergencies: COPD SpO2 88–92%; Asthma silent chest / PaCO2 >=42 = INTUBATE; Croup = barking cough + Steeple Sign (racemic epi + dex); Epiglottitis = drooling/tripod + Thumb Sign (NO tongue blade -> OR intubation!).',
      ],
      cautions: [
        'Never examine the posterior pharynx with a tongue blade in a febrile, drooling child suspected of acute epiglottitis.',
        'Never initiate neuromuscular paralysis without verified continuous sedation and analgesia already infusing.',
      ],
    },
    {
      id: 'rrt-qr-04',
      unitId: RRT_UNITS[3].id,
      title: 'D4 Quick Reference: IBW/VT, Mechanics, Ventilation/O2 Math, Waveforms & Weaning',
      formulas: [
        'Devine IBW: Male = 50 + 2.3×(in - 60) · Female = 45.5 + 2.3×(in - 60) · VT = 6–8 mL/kg (ARDS 4–6 mL/kg, Pplat <= 30)',
        'Mechanics: Cstat = VT / (Pplat - Total PEEP) · Raw = (PIP - Pplat) / Flow (L/s) · Driving Pressure = Pplat - PEEP (<= 15)',
        'Ventilation & O2 Math: VE = f × VT · VA = f × (VT - VD) · Desired f = (f × PaCO2) / Target · Desired FiO2 = (FiO2 × Target) / PaO2',
        'Timing & Graphics: Total Cycle Time (TCT) = 60 / f · Te = TCT - Ti · I:E = 1 : (Te / Ti) · Auto-PEEP = Total PEEP - Set PEEP',
        'Weaning Predictors: RSBI = f / VT(L) <= 105 · MIP more negative than -20 to -30 cmH2O · Cuff Leak >= 10–12% (>= 110 mL)',
      ],
      decisionRules: [
        'PIP vs. Pplat Differentiation: Both PIP & Pplat UP (PIP - Pplat <= 5) = Low Cstat (ARDS, edema, pneumo, atelectasis); Only PIP UP w/ normal Pplat (PIP - Pplat > 5–10) = High Raw (secretions, spasm, biting/kinked ETT).',
        'Oxygenation & Auto-PEEP: Low PaO2 at FiO2 >= 0.60 -> ADD PEEP; Hyperoxia on high FiO2 -> WEAN FiO2 <= 0.60 FIRST (unless PEEP causes hypotension -> lower PEEP!); Auto-PEEP (exp flow != 0) -> lower f + RAISE peak flow (shorter Ti!).',
        'Liberation & Extubation: Daily SBT 30–120 min (stop if f>35, SpO2<90%, HR+20%/140, diaphoresis); Cuff leak < 10% / < 110 mL -> defer extubation & give IV steroids for glottic edema.',
      ],
      cautions: [
        'Never compute initial tidal volume from actual body weight in obese patients—always calculate Devine Ideal Body Weight from height and sex.',
        'Never decrease inspiratory flow rate to relieve Auto-PEEP; decreasing flow lengthens Ti and worsens expiratory air trapping.',
      ],
    },
  ];

  const glossary = [
    { term: 'Adventitious Breath Sounds', definition: 'Abnormal auscultatory findings linking pathology to therapy: wheezes (bronchospasm), rhonchi (large-airway secretions), fine crackles (alveolar fluid/atelectasis), and inspiratory stridor (upper-airway obstruction).', unitId: RRT_UNITS[0].id },
    { term: 'Modified Allen Test', definition: 'Pre-puncture bedside vascular screening test verifying patent ulnar artery collateral perfusion to the hand (color returns within 5–10 seconds) prior to radial arterial blood gas sampling.', unitId: RRT_UNITS[0].id },
    { term: 'Alveolar Gas Equation (PAO2)', definition: 'Clinical oxygenation formula PAO2 = FiO2 × (PB - PH2O) - (PaCO2 / 0.8) used to compute alveolar oxygen tension and the Alveolar-Arterial (A-a) gradient.', unitId: RRT_UNITS[0].id },
    { term: 'Intrapulmonary Shunt vs. V/Q Mismatch', definition: 'Pathophysiologic distinction separating perfusion of completely unventilated alveoli (true shunt refractory to O2, needing PEEP) from regional ventilation-perfusion imbalance responsive to supplemental O2.', unitId: RRT_UNITS[0].id },
    { term: 'P/F Ratio (PaO2/FiO2)', definition: 'Ratio of arterial oxygen tension to decimal FiO2 grading acute hypoxemic respiratory failure and Berlin ARDS severity: Mild 201–300, Moderate 101–200, and Severe <= 100 mmHg.', unitId: RRT_UNITS[0].id },
    { term: 'Bronchodilator Reversibility', definition: 'ATS/ERS spirometry criterion confirming significant reversible airway obstruction when post-bronchodilator FEV1 or FVC improves by both >= 12% and >= 200 mL.', unitId: RRT_UNITS[0].id },
    { term: 'Diffusing Capacity (DLCO)', definition: 'Pulmonary function measure of alveolar-capillary gas transfer that drops markedly in emphysema, interstitial fibrosis, pulmonary embolism, and anemia while staying normal in uncomplicated asthma.', unitId: RRT_UNITS[0].id },
    { term: 'Pulmonary Capillary Wedge Pressure (PCWP)', definition: 'Swan-Ganz balloon-occluded pressure (normal 4–12 mmHg) reflecting left atrial preload; elevated (> 18 mmHg) in cardiogenic pulmonary edema and normal/low (<= 18 mmHg) in ARDS.', unitId: RRT_UNITS[0].id },
    { term: 'Waveform Capnography (ETCO2)', definition: 'Continuous infrared measurement of exhaled CO2 (normal 35–45 mmHg, 2–5 mmHg below PaCO2) used for immediate ETT confirmation, shark-fin bronchospasm detection, and deadspace/arrest recognition.', unitId: RRT_UNITS[0].id },
    { term: 'CO-Oximetry', definition: 'Multi-wavelength spectrophotometric arterial analyzer required to accurately measure oxyhemoglobin, carboxyhemoglobin (CO poisoning), and methemoglobin when standard pulse oximetry reads falsely.', unitId: RRT_UNITS[0].id },
    { term: 'Cylinder Duration Factor (E = 0.28 / H = 3.14)', definition: 'Tank-specific conversion constant predicting oxygen cylinder runtime in minutes via Duration = (Gauge PSI × Tank Factor) / Flow (L/min).', unitId: RRT_UNITS[1].id },
    { term: 'PISS & DISS Medical Gas Safety Systems', definition: 'Physical indexing standards preventing gas mix-ups: Pin Index Safety System (PISS, O2 pins 2 & 5) on small E yokes, and Diameter Index Safety System (DISS) on < 200 psig threaded wall outlets/hoses.', unitId: RRT_UNITS[1].id },
    { term: 'Venturi Air-Entrainment Mask', definition: 'High-flow fixed-performance oxygen mask delivering precise FiO2 (24%–50%) via jet entrainment ratio (100 - FiO2)/(FiO2 - 21); blocking entrainment ports increases FiO2 while decreasing total flow.', unitId: RRT_UNITS[1].id },
    { term: 'High-Flow Nasal Cannula (HFNC)', definition: 'Heated, 100%-humidified blended oxygen delivery system supplying up to 60 L/min at exact FiO2 (0.21–1.00), washing out anatomical deadspace and generating mild low-level PEEP.', unitId: RRT_UNITS[1].id },
    { term: 'Body Humidity & Humidity Deficit', definition: 'At 37°C BTPS, alveolar gas carries 44 mg/L water vapor (100% body humidity); Humidity Deficit equals 44 mg/L minus inspired absolute humidity, causing mucus inspissation in bypassed airways.', unitId: RRT_UNITS[1].id },
    { term: 'Heat and Moisture Exchanger (HME)', definition: 'Passive hygroscopic artificial nose trapping exhaled heat and moisture (~30–33 mg/L), contraindicated with thick/bloody secretions, hypothermia, large leaks, or inline aerosol administration.', unitId: RRT_UNITS[1].id },
    { term: 'Endotracheal Cuff Pressure (20–30 cmH2O)', definition: 'Safe cuff inflation window (15–22 mmHg) maintaining an aspiration/ventilation seal without exceeding tracheal capillary perfusion pressure and causing mucosal necrosis or stenosis.', unitId: RRT_UNITS[1].id },
    { term: 'Passy-Muir Speaking Valve', definition: 'One-way tracheostomy valve opening on inspiration and closing on expiration to enable phonation; the tracheostomy cuff MUST be completely deflated before placement to prevent lethal air trapping.', unitId: RRT_UNITS[1].id },
    { term: 'N-Acetylcysteine & Dornase Alfa', definition: 'Targeted mucolytics: N-acetylcysteine disrupts mucus disulfide bonds (always pre-treat with SABA to prevent bronchospasm), while Dornase alfa cleaves extracellular neutrophil DNA specifically in Cystic Fibrosis.', unitId: RRT_UNITS[2].id },
    { term: 'Inhaled Nitric Oxide (iNO)', definition: 'Selective pulmonary vasodilator (5–20 ppm) used in PPHN and refractory hypoxemia; requires continuous methemoglobin and NO2 monitoring and gradual weaning to prevent rebound pulmonary hypertension.', unitId: RRT_UNITS[2].id },
    { term: 'Mechanical Insufflation-Exsufflation (MIE)', definition: 'Airway clearance therapy alternating positive insufflation (+40 cmH2O) and rapid negative exsufflation (-40 cmH2O) to simulate effective cough flows in neuromuscular weakness (peak cough flow < 270 L/min).', unitId: RRT_UNITS[2].id },
    { term: 'BiPAP IPAP/EPAP Pressure Support Gradient', definition: 'Bilevel noninvasive ventilation where IPAP minus EPAP drives tidal volume and PaCO2 clearance, while EPAP and FiO2 recruit alveoli to improve oxygenation.', unitId: RRT_UNITS[2].id },
    { term: 'Obstructive vs. Central Sleep Apnea', definition: 'Polysomnography distinction separating upper-airway collapse with continued chest-wall effort (OSA, treated with CPAP) from absent brainstem ventilatory drive with zero effort (CSA, treated with BiPAP-ST).', unitId: RRT_UNITS[2].id },
    { term: 'Croup (Steeple Sign) vs. Epiglottitis (Thumb Sign)', definition: 'Pediatric upper-airway emergencies: viral croup produces barking cough and subglottic steeple sign (racemic epi + dexamethasone), whereas bacterial epiglottitis produces drooling/tripod thumb sign requiring immediate OR intubation.', unitId: RRT_UNITS[2].id },
    { term: 'Devine Ideal Body Weight (IBW)', definition: 'Height- and sex-based formula (Male 50 + 2.3[in-60]; Female 45.5 + 2.3[in-60]) mandatory for computing lung-protective tidal volumes (6–8 mL/kg standard; 4–6 mL/kg ARDS) regardless of obesity.', unitId: RRT_UNITS[3].id },
    { term: 'Static Compliance (Cstat) & Airway Resistance (Raw)', definition: 'Ventilator mechanics measured via inspiratory hold: Cstat = VT / (Pplat - PEEP) (both PIP & Pplat rise in stiff lungs) and Raw = (PIP - Pplat) / Flow(L/s) (isolated PIP rise in airway obstruction).', unitId: RRT_UNITS[3].id },
    { term: 'Alveolar Ventilation (VA) & Desired Rate Formula', definition: 'True CO2-clearing ventilation VA = f × (VT - VD) and ventilator titration formula Desired f = (Current f × Current PaCO2) / Desired PaCO2 preserving protective tidal volumes.', unitId: RRT_UNITS[3].id },
    { term: 'Auto-PEEP (Intrinsic PEEP / Dynamic Hyperinflation)', definition: 'Incomplete alveolar emptying shown by expiratory flow failing to hit zero on the Flow-Time scalar, relieved by lengthening Te (lowering rate, increasing peak flow, treating bronchospasm).', unitId: RRT_UNITS[3].id },
    { term: 'Rapid Shallow Breathing Index (RSBI)', definition: 'Spontaneous weaning predictor RSBI = f / VT(L) where values <= 105 breaths/min/L support Spontaneous Breathing Trial readiness and > 105 predict weaning failure.', unitId: RRT_UNITS[3].id },
    { term: 'Cuff-Leak Test', definition: 'Pre-extubation airway patency screen comparing inspired vs. exhaled VT after ETT cuff deflation; a leak < 10–12% (< 110 mL) warns of glottic edema requiring IV corticosteroids prior to extubation.', unitId: RRT_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'rrt-pb-01',
      unitId: RRT_UNITS[0].id,
      title: 'Eliminating Tracheal Shift, ABG 7.40 Compensation, Shunt vs. V/Q & CO-Oximetry Errors',
      misconception: 'Reversing tracheal shift directions, assuming ABG compensation crosses 7.40, using finger SpO2 in CO poisoning, or diagnosing restriction without low TLC.',
      remediationSteps: [
        'Lock physical & imaging cues: Push AWAY = tension pneumothorax or massive pleural effusion; Pull TOWARD = lobar atelectasis or pneumonectomy; ETT tip sits 2–5 cm above carina.',
        'Apply ABG 7.40 tie-breaker strictly: compensation NEVER crosses 7.40; pH 7.37 + PaCO2 58 + HCO3 33 = fully compensated respiratory acidosis; Air bubble raises PaO2 and drops PaCO2.',
        'Separate gas-exchange & diagnostic traps: True shunt resists FiO2 -> add PEEP; COHb reads falsely ~99% on SpO2 -> CO-oximetry; PCWP >18 = CHF vs <=18 = ARDS; Restrictive PFT MUST confirm TLC < 80% predicted.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 1), ...byTopic('1.2').slice(0, 2), ...byTopic('1.3').slice(0, 1), ...byTopic('1.4').slice(0, 1), ...byTopic('1.5').slice(0, 1)],
    },
    {
      id: 'rrt-pb-02',
      unitId: RRT_UNITS[1].id,
      title: 'Zero-Error Cylinder Duration, Bourdon Kinks, Venturi Entrainment & Simple Mask Flow Rules',
      misconception: 'Swapping E (0.28) and H (3.14) tank factors, assuming blocked Venturi ports lower FiO2, trusting Bourdon gauges with kinked tubing, or running simple masks under 5 L/min.',
      remediationSteps: [
        'Drill tank math: Duration (min) = (PSI × Factor) / LPM with E = 0.28 and H/K = 3.14; PISS (small E yokes, O2 = 2 & 5) vs DISS (< 200 psig wall/hoses); Bourdon reads HIGH when downstream tubing kinks!',
        'Verify Venturi & Mask boundaries: Simple mask ALWAYS >= 5 L/min (prevent CO2 rebreathing); NRB keep reservoir >= 1/3 full; Venturi Air:O2 = (100 - FiO2) / (FiO2 - 21) and Total Flow = O2 × (Ratio + 1).',
        'Remember blocked Venturi ports: covering air ports eliminates room-air dilution, driving FiO2 UP and Total Flow DOWN; HFNC provides heated 100% RH gas up to 60 L/min.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 3), ...byTopic('2.2').slice(0, 3)],
    },
    {
      id: 'rrt-pb-03',
      unitId: RRT_UNITS[1].id,
      title: 'Mastering HME Contraindications, pMDI vs. DPI Technique, Cuff Safety & Speaking Valves',
      misconception: 'Keeping an HME during aerosol delivery or bloody sputum, coaching slow inhalation on a DPI, inflating a cuff > 30 cmH2O, or placing a speaking valve with an inflated cuff.',
      remediationSteps: [
        'Condition bypassed airways safely: 37°C Body Humidity = 44 mg/L; Replace HME with active heated humidifier for thick/bloody sputum, leaks, or hypothermia; ALWAYS remove/bypass HME during nebulization.',
        'Lock aerosol technique: Lower-airway MMAD = 1–5 µm; pMDI + spacer = SLOW steady breath + 10 s hold (rinse after ICS); DPI = FAST forceful breath with NO spacer.',
        'Protect airways & prevent VAP: Confirm ETT FIRST via waveform ETCO2; Maintain cuff 20–30 cmH2O; ALWAYS DEFLATE CUFF COMPLETELY before speaking valves; Adult suction 100–150 mmHg <= 15 s; Change vent circuits ONLY if soiled.',
      ],
      practiceItemIds: [...byTopic('2.3').slice(0, 2), ...byTopic('2.4').slice(0, 2), ...byTopic('2.5').slice(0, 2)],
    },
    {
      id: 'rrt-pb-04',
      unitId: RRT_UNITS[2].id,
      title: 'Conquering BiPAP IPAP/EPAP Titration, Respiratory Pharmacology & Neuromuscular Intubation Cutoffs',
      misconception: 'Raising EPAP alone to fix hypercapnia, giving N-acetylcysteine without a bronchodilator, paralyzing without sedation, or waiting for high PaCO2 in Guillain-Barré.',
      remediationSteps: [
        'Master BiPAP pressure adjustments: Pressure Support = IPAP - EPAP; To lower PaCO2 -> INCREASE IPAP; To raise PaO2 -> INCREASE EPAP (+ raise IPAP equally to preserve PS) & FiO2; OSA = effort (CPAP) vs CSA = no effort (BiPAP-ST).',
        'Lock pharmacology safety: SABA = rescue; ICS = maintenance + rinse mouth; N-acetylcysteine = pre-treat with SABA; iNO = monitor MetHb/NO2 & wean gradually; NMBAs = verify deep sedation/analgesia FIRST!',
        'Recognize impending arrest early: Asthma silent chest or PaCO2 >= 40–45 = INTUBATE; Guillain-Barré / Myasthenia Gravis -> track serial VC (< 10–15 mL/kg) and MIP (weaker than -20 cmH2O) proactively!',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.3').slice(0, 2), ...byTopic('3.4').slice(0, 2)],
    },
    {
      id: 'rrt-pb-05',
      unitId: RRT_UNITS[2].id,
      title: 'Distinguishing Croup vs. Epiglottitis, NRP Heart-Rate Cutoffs & Bronchial Hygiene Selection',
      misconception: 'Inspecting the throat in acute epiglottitis, starting neonatal compressions at HR 80, ordering IPPB with untreated pneumothorax, or prescribing Trendelenburg CPT in high ICP.',
      remediationSteps: [
        'Separate pediatric airway emergencies: Croup = barking cough + Steeple Sign -> cool mist, Racemic Epi, Dexamethasone; Epiglottitis = toxic, drooling, tripod, Thumb Sign -> DO NOT inspect throat, immediate OR intubation!',
        'Verify NRP & RDS standards: PPV (21% term, 40–60/min) if apnea or HR < 100; Chest compressions (3:1, 100% O2) ONLY if HR < 60 after 30 s effective PPV; Neonatal RDS = ground-glass CXR -> CPAP + Surfactant (lower PIP as compliance improves!).',
        'Match lung expansion & clearance: Cooperative post-op = IS; Unable to deep breathe (VC < 10–15) = IPPB (NO untreated pneumo!); Neuromuscular weak cough = MIE (+40/-40); High ICP = NO head-down CPT.',
      ],
      practiceItemIds: [...byTopic('3.2').slice(0, 3), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 'rrt-pb-06',
      unitId: RRT_UNITS[3].id,
      title: 'Zero-Error Devine IBW, Cstat vs. Raw, Auto-PEEP Flow Direction, PEEP Weaning & RSBI Math',
      misconception: 'Using actual weight for obese VT, mixing up Cstat vs. Raw, lowering peak flow for Auto-PEEP, weaning PEEP before toxic FiO2, or dividing RSBI by mL instead of Liters.',
      remediationSteps: [
        'Lock IBW & mechanics: Male IBW = 50 + 2.3(in-60), Female = 45.5 + 2.3(in-60), VT = 6–8 mL/kg (ARDS 4–6, Pplat <=30); Both PIP & Pplat UP = low Cstat (stiff lung); Only PIP UP w/ normal Pplat = high Raw (secretions/spasm/kink).',
        'Execute gas math & Auto-PEEP cleanly: Desired f = (f × PaCO2) / Target; Low O2 at FiO2 >= 0.60 -> ADD PEEP; Hyperoxia -> WEAN FiO2 <= 0.60 FIRST (unless PEEP drops BP -> lower PEEP!); Auto-PEEP (exp flow != 0) -> lower f & RAISE peak flow (shorter Ti!).',
        'Apply liberation & cuff-leak gates: RSBI = f / VT(Liters!) <= 105; MIP more negative than -20 to -30; Stop SBT on f>35/HR+20%/SpO2<90%; Cuff leak < 10% (< 110 mL) -> IV steroids before extubation.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 1), ...byTopic('4.2').slice(0, 1), ...byTopic('4.3').slice(0, 1), ...byTopic('4.4').slice(0, 1), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'rrt-ws-01-diagnostics-abg-pft-hemo',
      title: 'Workshop 1: Bedside Assessment, ABG Compensation, PAO2/P:F/CaO2 Math, PFTs & Hemodynamics',
      chapterId: 'rrt-ch-01',
      unitId: RRT_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Evaluate four critical cardiopulmonary diagnostic profiles during ICU rounds: (1) A postoperative trauma patient develops sudden dyspnea, absent right breath sounds, right hyperresonance, hypotension (82/50 mmHg), and leftward tracheal deviation; (2) A COPD patient’s ABG on room air shows pH 7.37, PaCO2 58 mmHg, HCO3 33 mEq/L, PaO2 62 mmHg, while a separate ICU patient on FiO2 0.60 and PEEP 10 cmH2O has PaCO2 48 mmHg, PaO2 90 mmHg, Hb 12 g/dL, and SaO2 95% (PB 760 mmHg); (3) Spirometry reveals FVC 4.0 L, FEV1 2.0 L, rising post-albuterol to FEV1 2.32 L, with normal DLCO; and (4) A smoke-inhalation firefighter reads SpO2 99% on a finger probe while an ICU patient with bilateral fluffy infiltrates has PCWP 24 mmHg and CO 3.1 L/min. Deliver exact diagnostic classifications, calculations, and priority actions.',
      stimulus: 'Right hyperresonance + leftward trachea | ABG 7.37/58/33 & FiO2 0.60 PaCO2 48 PaO2 90 Hb 12 SaO2 95% | FEV1 2.0->2.32/FVC 4.0 + normal DLCO | Fire SpO2 99% & PCWP 24.',
      taskParts: [
        'Identify the trauma emergency, explain the tracheal shift mechanism, and state the immediate life-saving bedside intervention.',
        'Classify the COPD ABG and compute exact PAO2, A-a gradient, P/F ratio (with Berlin ARDS grade), and CaO2 for the FiO2 0.60 ICU patient.',
        'Interpret the PFT pattern (FEV1/FVC %, reversibility %, and disease match), specify the definitive test for the firefighter, and classify the PCWP 24 mmHg pulmonary edema etiology.',
      ],
      planningFrame: [
        { step: '1. Bedside Trauma Emergency', guidance: 'Absent right breath sounds + right hyperresonance + hypotension + trachea pushed AWAY to the left = RIGHT TENSION PNEUMOTHORAX! High intrapleural pressure compresses mediastinal vessels and pushes trachea away -> immediate needle decompression (2nd ICS midclavicular or 4th/5th ICS anterior/midaxillary line) followed by chest tube thoracostomy.' },
        { step: '2. ABG & Gas-Exchange Calculations', guidance: 'pH 7.37 (normal but <7.40 acidic side) + PaCO2 58 + HCO3 33 = Fully Compensated Respiratory Acidosis with mild hypoxemia (PaO2 62). FiO2 0.60 ICU patient: PAO2 = 0.60 × (760 - 47) - (48 / 0.8) = 427.8 - 60 = 367.8 mmHg! A-a Gradient = 367.8 - 90 = 277.8 mmHg! P/F Ratio = 90 / 0.60 = 150 mmHg -> MODERATE ARDS (101–200)! CaO2 = (1.34 × 12 × 0.95) + (0.003 × 90) = 15.28 + 0.27 = 15.55 mL/dL.' },
        { step: '3. PFTs, CO-Oximetry & Hemodynamics', guidance: 'FEV1/FVC = 2.0 / 4.0 = 50% (<70% = Obstructive). Post-BD change = +320 mL and (0.32 / 2.0) = +16% (>= 12% AND >= 200 mL -> SIGNIFICANT reversibility!). Combined with NORMAL DLCO -> Asthma (not emphysema). Smoke-inhalation firefighter with false 99% finger SpO2 -> obtain ARTERIAL CO-OXIMETRY immediately to quantify carboxyhemoglobin (COHb) and give 100% FiO2. Bilateral infiltrates + PCWP 24 mmHg (>18) + low CO 3.1 -> CARDIOGENIC PULMONARY EDEMA (left ventricular failure; treat with CPAP, diuretics, vasodilators).' },
      ],
      sampleOutline: [
        'Trauma Triage: Absent right breath sounds, hyperresonance, shock, and contralateral leftward tracheal shift diagnose a right tension pneumothorax requiring immediate needle decompression followed by chest tube insertion.',
        'ABG & Gas-Exchange Math: The COPD ABG (pH 7.37, PaCO2 58, HCO3 33, PaO2 62) represents fully compensated respiratory acidosis with mild hypoxemia. For the ICU patient on FiO2 0.60, PAO2 = 0.60(713) - (48/0.8) = 367.8 mmHg, A-a gradient = 277.8 mmHg, P/F ratio = 90 / 0.60 = 150 mmHg (Moderate ARDS), and CaO2 = (1.34 × 12 × 0.95) + (0.003 × 90) = 15.55 mL/dL.',
        'PFTs, Oximetry & Hemodynamics: Spirometry shows an obstructive defect (FEV1/FVC = 50%) with significant bronchodilator reversibility (+16% and +320 mL) and normal DLCO, characteristic of asthma. Order arterial CO-oximetry for the firefighter because standard pulse oximeters misread COHb as oxyhemoglobin. PCWP 24 mmHg with low CO 3.1 L/min confirms cardiogenic pulmonary edema rather than non-cardiogenic ARDS.',
      ],
      commonPitfalls: [
        'Calling pH 7.37 / PaCO2 58 / HCO3 33 "compensated metabolic alkalosis" or forgetting to divide PaCO2 by 0.8 in the Alveolar Gas Equation.',
        'Trusting the firefighter’s 99% SpO2 or classifying PCWP 24 mmHg as non-cardiogenic ARDS.',
      ],
      successCriteria: [
        'Right tension pneumothorax diagnosis, push-away shift mechanism, and immediate needle decompression are exact.',
        'Fully compensated respiratory acidosis, PAO2 367.8 mmHg, A-a 277.8 mmHg, P/F 150 (Moderate ARDS), and CaO2 15.55 mL/dL are exact.',
        'Obstructive FEV1/FVC 50% with +16%/+320 mL asthma reversibility, arterial CO-oximetry, and cardiogenic edema (PCWP >18) are exact.',
      ],
    },
    {
      id: 'rrt-ws-02-gases-venturi-humidity-airways',
      title: 'Workshop 2: Cylinder Duration, Venturi Entrainment, Humidity Deficit, Cuff Safety & Suctioning',
      chapterId: 'rrt-ch-02',
      unitId: RRT_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Manage four respiratory equipment and airway-safety scenarios on an adult step-down and ICU shift: (1) You must transport a patient using a 40% Venturi mask running at 10 L/min O2 powered by an E cylinder reading 1,800 psig (assume 200 psig safety buffer or exact full runtime) and notice the patient’s sheet covering the Venturi entrainment ports; (2) An intubated patient with thick blood-tinged secretions currently has a passive HME delivering 22 mg/L absolute humidity while an inline albuterol nebulizer is ordered; (3) Routine shift checks find an ETT cuff pressure of 40 cmH2O on an 8.0 mm ETT, and a neighboring stable tracheostomy patient requests a Passy-Muir speaking valve while their cuff is inflated; and (4) A suspected pulmonary tuberculosis patient requires endotracheal suctioning through an 8.0 mm ETT. Deliver complete calculations and clinical safety steps.',
      stimulus: 'E tank 1,800 psig + 40% Venturi @ 10 L/min (ports covered) | Thick bloody sputum + HME 22 mg/L + nebulizer | Cuff 40 cmH2O + trach speaking valve | Active TB + 8.0 mm ETT suction.',
      taskParts: [
        'Compute exact E-cylinder runtime at 10 L/min (both total from 1,800 psig and usable above 200 psig), the 40% Venturi Air-to-O2 ratio and total gas flow, and the effect of covered entrainment ports.',
        'Calculate body humidity % and humidity deficit at 22 mg/L, and specify exact humidification changes for thick bloody sputum and inline nebulization.',
        'Specify target ETT cuff pressure, mandatory pre-speaking-valve step, exact adult suction parameters (catheter size, vacuum, duration), and CDC TB isolation precautions.',
      ],
      planningFrame: [
        { step: '1. Cylinder & Venturi Math', guidance: 'E cylinder factor = 0.28: Full runtime = (1,800 × 0.28) / 10 = 50.4 min (~50 min); with 200 psig reserve (1,600 usable) = (1,600 × 0.28) / 10 = 44.8 min (~44 min). 40% Venturi Air:O2 ratio = (100 - 40) / (40 - 21) = 60 / 19 = 3.16:1 (~3:1)! Total Flow = 10 × (3.16 + 1) = 41.6 L/min (~40–42 L/min)! Covering the entrainment ports blocks room air dilution -> FiO2 RISES and Total Flow DROPS (uncover immediately!).' },
        { step: '2. Humidity & Aerosol Safety', guidance: 'Body Humidity at 37°C = 44 mg/L -> 22 / 44 = 50% Body Humidity, leaving a 44 - 22 = 22 mg/L Humidity Deficit! Thick bloody secretions AND inline aerosol therapy are BOTH strict contraindications to a passive HME -> REMOVE the HME immediately and switch to an ACTIVE HEATED PASSOVER HUMIDIFIER targeting 37°C (44 mg/L) before administering nebulized albuterol.' },
        { step: '3. Airways, Suctioning & TB Isolation', guidance: 'Cuff pressure 40 cmH2O exceeds tracheal mucosal perfusion -> deflate gently to 20–30 cmH2O (15–22 mmHg). Before placing a Passy-Muir speaking valve -> ALWAYS COMPLETELY DEFLATE THE TRACHEOSTOMY CUFF first (never place on an inflated cuff!). For 8.0 mm ETT suctioning -> <= 50% ID = 12–14 Fr closed inline catheter, adult vacuum 100–150 mmHg, pre-oxygenate 100%, <= 10–15 sec/pass, NO routine saline. Active TB -> CDC Airborne Precautions (negative-pressure AIIR room + fit-tested N95 respirator).' },
      ],
      sampleOutline: [
        'Gas Transport & Venturi Math: At 10 L/min, an E cylinder (factor 0.28) at 1,800 psig lasts 50 minutes to empty (44 minutes leaving a 200 psig reserve). A 40% Venturi mask entrains ~3.16 parts air per 1 part O2, yielding ~41.6 L/min total flow; clear the bedding off the ports immediately because occlusion drives FiO2 upward while cutting total flow.',
        'Humidity & Nebulizer Conversion: Inspired gas at 22 mg/L supplies only 50% body humidity with a 22 mg/L humidity deficit. Because thick bloody secretions clog HME media and HMEs trap nebulized drug particles, remove the HME immediately and convert to an active heated humidifier (37°C, 44 mg/L).',
        'Airway Safety & TB Precautions: Reduce ETT cuff pressure from 40 cmH2O into the safe 20–30 cmH2O window. Completely deflate the tracheostomy cuff before applying the Passy-Muir speaking valve. Use a 12–14 Fr closed suction catheter at 100–150 mmHg for <= 15 seconds per pass inside a negative-pressure Airborne Infection Isolation Room wearing a fit-tested N95 respirator.',
      ],
      commonPitfalls: [
        'Forgetting to add 1 to the air-to-O2 ratio when computing total Venturi flow (reporting 31.6 instead of 41.6 L/min) or assuming blocked ports lower FiO2.',
        'Leaving the HME inline during albuterol nebulization or failing to deflate the tracheostomy cuff before attaching the speaking valve.',
      ],
      successCriteria: [
        '50-min full / 44-min reserve E-tank duration, ~3.16:1 ratio, ~41.6 L/min total flow, and blocked-port FiO2 rise / flow drop are exact.',
        '50% body humidity, 22 mg/L deficit, HME removal, and active heated humidifier conversion are exact.',
        '20–30 cmH2O cuff target, complete cuff deflation before speaking valve, 12–14 Fr / 100–150 mmHg / <=15 s suctioning, and N95 + AIIR TB isolation are exact.',
      ],
    },
    {
      id: 'rrt-ws-03-pharmacology-bipap-disease-peds',
      title: 'Workshop 3: BiPAP Titration, Mucolytic/NMBA Safety, GBS Intubation & Pediatric Airway Triage',
      chapterId: 'rrt-ch-03',
      unitId: RRT_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Direct therapeutic decisions across four acute adult and pediatric cardiopulmonary cases: (1) A COPD exacerbation patient on BiPAP 12/5 cmH2O (FiO2 0.28) has pH 7.28, PaCO2 66 mmHg, and PaO2 68 mmHg, while a coworker asks to add nebulized N-acetylcysteine alone; (2) A Guillain-Barré patient’s serial bedside mechanics drop from VC 24 mL/kg and MIP -44 cmH2O down to VC 11 mL/kg and MIP -16 cmH2O while SpO2 still reads 96% on room air; (3) In the ED, a 2-year-old presents with barking seal cough and a "Steeple Sign" on neck X-ray, whereas a 5-year-old sits in tripod posture drooling with high fever and a "Thumb Sign"; and (4) A 38-week newborn at 1 minute of life is apneic with HR 78/min, then after 30 seconds of corrective PPV drops to HR 52/min. Deliver exact interventions.',
      stimulus: 'COPD BiPAP 12/5 pH 7.28 PaCO2 66 + N-acetylcysteine | GBS VC 11 mL/kg MIP -16 SpO2 96% | Steeple vs Thumb Sign kids | Term newborn HR 78 -> HR 52.',
      taskParts: [
        'Specify the exact BiPAP pressure adjustment to correct hypercapnic acidosis and the mandatory co-medication rule for N-acetylcysteine.',
        'Determine the priority action for the Guillain-Barré patient despite normal SpO2 96% and state why waiting for ABG hypercapnia is unsafe.',
        'Differentiate immediate management for the two pediatric upper-airway cases (including the absolute contraindication) and state exact NRP oxygen/ventilation/compression steps for the newborn.',
      ],
      planningFrame: [
        { step: '1. BiPAP & Mucolytic Safety', guidance: 'BiPAP 12/5 gives PS = 7 cmH2O; persistent acute hypercapnic acidosis (pH 7.28, PaCO2 66) with adequate PaO2 (68) requires INCREASING IPAP (e.g., from 12 to 16 cmH2O, keeping EPAP 5) to widen delta P to 11 cmH2O and augment alveolar ventilation! NEVER give N-acetylcysteine alone -> ALWAYS pre-treat/co-administer a bronchodilator (albuterol) to prevent severe mucolytic-induced bronchospasm.' },
        { step: '2. Guillain-Barré Prophylactic Intubation', guidance: 'VC 11 mL/kg (below 10–15 mL/kg cutoff!) AND MIP -16 cmH2O (weaker than -20 cmH2O!) signal imminent diaphragmatic ventilatory collapse -> recommend ELECTIVE ENDOTRACHEAL INTUBATION AND MECHANICAL VENTILATION NOW! Normal SpO2 96% is falsely reassuring because hypercapnia and hypoxemia appear very late right before arrest in neuromuscular failure.' },
        { step: '3. Croup vs. Epiglottitis & NRP Algorithm', guidance: '2-yr-old barking cough + Steeple Sign = Viral Croup -> cool mist/O2, nebulized Racemic Epinephrine (observe 3–4 hr for rebound), and systemic Dexamethasone. 5-yr-old tripod + drooling + high fever + Thumb Sign = Acute Bacterial Epiglottitis -> NEVER inspect throat with tongue blade or agitate; keep upright/calm and perform IMMEDIATE CONTROLLED INTUBATION IN THE OR + IV antibiotics! Term newborn HR 78/min (<100) + apnea -> start 21% room-air PPV at 40–60/min immediately; when HR falls to 52/min (<60) despite 30 s effective corrective PPV -> initiate 3:1 CHEST COMPRESSIONS and increase FiO2 to 100%!' },
      ],
      sampleOutline: [
        'BiPAP & Mucolytic Management: Increase IPAP from 12 to 16 cmH2O (maintaining EPAP 5 cmH2O) to widen the pressure-support gradient and blow off excess PaCO2. Always administer a short-acting bronchodilator such as albuterol before or alongside nebulized N-acetylcysteine to prevent acute bronchospasm.',
        'Neuromuscular Airway Protection: Because Vital Capacity (11 mL/kg) has fallen below 15 mL/kg and MIP (-16 cmH2O) is weaker than -20 cmH2O, prepare for elective endotracheal intubation immediately rather than waiting for SpO2 desaturation or hypercapnic arrest.',
        'Pediatric Airway & NRP Resuscitation: Treat the croup patient (Steeple Sign) with cool humidified O2, nebulized racemic epinephrine, and dexamethasone. For the epiglottitis child (Thumb Sign), avoid any oral tongue-blade inspection and arrange immediate controlled OR intubation plus IV antibiotics. For the term newborn, begin 21% PPV at 40–60/min for HR 78/min; once HR drops to 52/min (< 60) after 30 seconds of effective PPV, start 3:1 chest compressions and escalate to 100% FiO2.',
      ],
      commonPitfalls: [
        'Increasing EPAP instead of IPAP for hypercapnic acidosis on BiPAP, or waiting for PaCO2 elevation in Guillain-Barré.',
        'Using 100% oxygen initially for term newborn PPV or examining the throat in suspected epiglottitis.',
      ],
      successCriteria: [
        'Increasing IPAP (widening IPAP–EPAP) and pre-treating N-acetylcysteine with a SABA are exact.',
        'Elective intubation triggered by VC < 15 mL/kg and MIP weaker than -20 cmH2O despite SpO2 96% is exact.',
        'Croup (racemic epi + dex), epiglottitis (NO tongue blade + OR intubation), and NRP (21% PPV <100 -> 3:1 compressions + 100% O2 <60) are exact.',
      ],
    },
    {
      id: 'rrt-ws-04-mechanical-ventilation-weaning',
      title: 'Workshop 4: Devine IBW, Cstat/Raw Mechanics, Desired f/FiO2, Auto-PEEP & RSBI/Cuff-Leak Liberation',
      chapterId: 'rrt-ch-04',
      unitId: RRT_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Manage four ICU mechanical ventilation scenarios from initiation through extubation: (1) A 5 ft 10 in (70 in) obese male (132 kg) is intubated for severe ARDS; (2) On VC-CMV (VT 450 mL, f 14/min, FiO2 0.80, PEEP 10 cmH2O, constant square flow 60 L/min [1.0 L/s]), measurements show PIP 38 cmH2O, Pplat 25 cmH2O, PaCO2 56 mmHg, and PaO2 142 mmHg (stable BP 122/76); (3) A COPD patient’s Flow-Time scalar reveals expiratory flow stuck at -15 L/min when the next mandatory breath triggers at f = 20/min and Ti = 1.0 s; and (4) Five days later, a recovering patient breathes spontaneously during an SBT at f = 24/min, VT = 400 mL, MIP = -34 cmH2O, FiO2 0.35, PEEP 5 cmH2O, but cuff-leak testing yields only a 35 mL leak (< 8%). Deliver every exact calculation and clinical order.',
      stimulus: '70-in male 132 kg ARDS | VC-CMV VT 450 f 14 FiO2 0.80 PEEP 10 PIP 38 Pplat 25 PaCO2 56 PaO2 142 | COPD exp flow -15 @ f 20 Ti 1.0 | SBT f 24 VT 400 MIP -34 + 35 mL cuff leak.',
      taskParts: [
        'Compute Devine IBW and exact ARDS lung-protective tidal volume range (4–6 mL/kg) and safe Pplat limit.',
        'Calculate Static Compliance (Cstat), Airway Resistance (Raw), Desired respiratory rate to bring PaCO2 from 56 to 40 mmHg, and state whether to reduce FiO2 or PEEP first for PaO2 142 mmHg.',
        'Compute TCT and I:E ratio for the COPD patient, identify the waveform abnormality with two exact fixes, and compute the recovering patient’s RSBI plus exact extubation action given the 35 mL cuff leak.',
      ],
      planningFrame: [
        { step: '1. Devine IBW & ARDS VT', guidance: 'Male Devine IBW = 50 + 2.3 × (70 - 60) = 73.0 kg (NEVER use 132 kg actual weight!). ARDS protective VT (4–6 mL/kg) = 292–438 mL (start ~440 mL at 6 mL/kg and step down toward 4 mL/kg if needed to maintain Pplat <= 30 cmH2O and Driving Pressure <= 15 cmH2O).' },
        { step: '2. Mechanics, Desired f & O2 Wean Order', guidance: 'Cstat = VT / (Pplat - PEEP) = 450 / (25 - 10) = 30.0 mL/cmH2O (reduced compliance). Raw = (PIP - Pplat) / Flow(L/s) = (38 - 25) / 1.0 = 13.0 cmH2O/L/s (elevated resistance -> check secretions/spasm!). Desired f for PaCO2 40 = (14 × 56) / 40 = 19.6 -> set 20 breaths/min! For hyperoxia (PaO2 142) on FiO2 0.80 and PEEP 10 with stable BP -> ALWAYS WEAN FiO2 DOWN FIRST (toward <= 0.50–0.60) before lowering PEEP!' },
        { step: '3. Auto-PEEP, RSBI & Cuff-Leak Decision', guidance: 'COPD TCT = 60 / 20 = 3.0 s; Ti = 1.0 s -> Te = 2.0 s -> I:E = 1:2. Expiratory flow stuck at -15 L/min = AUTO-PEEP (air trapping) -> fix by LOWERING respiratory rate (f) AND RAISING peak inspiratory flow (shortening Ti to lengthen Te!) plus bronchodilators. Recovering SBT patient: RSBI = 24 / 0.40 L = 60 (<= 105 PASS) and MIP -34 (strong!). HOWEVER, cuff leak is only 35 mL (< 10–12% / < 110 mL) -> high risk of post-extubation laryngeal edema -> DEFER EXTUBATION, administer IV corticosteroids (methylprednisolone) for 12–24 hr, and repeat cuff-leak test!' },
      ],
      sampleOutline: [
        'Devine IBW & Lung Protection: For a 70-inch male, Devine IBW = 50 + 2.3(10) = 73.0 kg (ignoring 132 kg actual weight), yielding an ARDS protective tidal volume range of 292–438 mL (4–6 mL/kg; initiate ~440 mL while keeping Pplat <= 30 cmH2O).',
        'Mechanics & Gas Adjustments: Static compliance Cstat = 450 / (25 - 10) = 30 mL/cmH2O and Airway Resistance Raw = (38 - 25) / 1.0 = 13 cmH2O/L/s (check secretions/bronchospasm). Desired f = (14 × 56) / 40 = 19.6 (~20/min). Because BP is stable and FiO2 is 0.80 with PaO2 142 mmHg, wean FiO2 down toward <= 0.50–0.60 first before decreasing PEEP.',
        'Auto-PEEP & Extubation Readiness: At f = 20/min and Ti = 1.0 s, TCT = 3.0 s and I:E = 1:2; expiratory flow remaining at -15 L/min indicates Auto-PEEP, corrected by decreasing rate, increasing peak inspiratory flow to shorten Ti, and giving bronchodilators. Although the recovering patient achieves an excellent RSBI of 60 (24 / 0.40 L) and strong MIP (-34 cmH2O), the 35 mL cuff leak (< 10–12% / < 110 mL) indicates severe glottic edema risk—defer extubation and administer IV corticosteroids before re-testing.',
      ],
      commonPitfalls: [
        'Weaning PEEP before toxic FiO2 0.80 in a hemodynamically stable hyperoxic patient, or decreasing inspiratory flow to fix Auto-PEEP.',
        'Extubating immediately based on RSBI 60 while ignoring the failed 35 mL cuff-leak test.',
      ],
      successCriteria: [
        '73.0 kg IBW, 292–438 mL ARDS VT range, and Pplat <= 30 cmH2O are exact.',
        'Cstat 30 mL/cmH2O, Raw 13 cmH2O/L/s, Desired f = 20/min, and weaning FiO2 first before PEEP are exact.',
        'TCT 3.0 s / I:E 1:2, Auto-PEEP fix (lower f + raise peak flow), RSBI 60, and deferring extubation for IV steroids on 35 mL cuff leak are exact.',
      ],
    },
  ];

  const flashcards = [
    { id: 'rrt-fc-01', unitId: RRT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast wheezes, rhonchi, fine crackles, and stridor, and state tracheal shift rules for pneumothorax vs. atelectasis.', back: 'Wheezes = bronchospasm (SABA); Rhonchi = secretions (suction/cough); Fine crackles = alveolar fluid/atelectasis (diuretic/CPAP); Stridor = upper-airway obstruction (racemic epi/intubate); Tension pneumo/effusion pushes trachea AWAY; Atelectasis pulls trachea TOWARD.' },
    { id: 'rrt-fc-02', unitId: RRT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State normal adult ABG values, the 7.40 compensation tie-breaker, and how air bubbles or delayed uniced samples distort ABGs.', back: 'pH 7.35–7.45, PaCO2 35–45, HCO3 22–26, PaO2 80–100; Compensation never crosses 7.40 (acidic side <7.40 = primary acidosis); Air bubble raises PaO2 toward 150 & drops PaCO2; Uniced delay >30 min consumes O2 (low PaO2) & raises PaCO2/lowers pH.' },
    { id: 'rrt-fc-03', unitId: RRT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall PAO2, P/F Ratio Berlin ARDS grades, CaO2 oxygen content formula, and how true shunt differs from V/Q mismatch.', back: 'PAO2 = FiO2(713) - PaCO2/0.8; P/F = PaO2/FiO2 (Mild <=300, Mod <=200, Severe <=100); CaO2 = 1.34×Hb×SaO2 + 0.003×PaO2 (16–20 mL/dL); V/Q mismatch responds to O2, whereas true intrapulmonary shunt resists O2 and requires PEEP/CPAP.' },
    { id: 'rrt-fc-04', unitId: RRT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare obstructive vs. restrictive PFT patterns, bronchodilator reversibility criteria, and DLCO in emphysema vs. asthma.', back: 'Obstructive = FEV1/FVC < 70% + high RV/TLC; Restrictive = normal/high FEV1/FVC + low TLC (< 80% pred); Significant BD reversibility = >= 12% AND >= 200 mL rise; DLCO is low in emphysema/fibrosis/PE and normal/high in uncomplicated asthma.' },
    { id: 'rrt-fc-05', unitId: RRT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall normal CVP/PAP/PCWP/CO/SVR, CHF vs. ARDS PCWP cutoffs, CO poisoning oximetry, ETCO2 shark-fin, and CXR ETT depth.', back: 'CVP 2–6, PAP 25/8, PCWP 4–12, CO 4–8, SVR 800–1200; PCWP >18 = cardiogenic edema (CHF) vs <=18 = ARDS; CO poisoning = falsely normal SpO2 -> CO-oximeter; ETCO2 shark-fin = bronchospasm; ETT tip sits 2–5 cm above carina on CXR.' },
    { id: 'rrt-fc-06', unitId: RRT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State E and H cylinder factors, duration formula, PISS vs. DISS indexing, liquid O2 expansion, and Bourdon kink behavior.', back: 'Duration (min) = (PSI × Factor)/LPM with E = 0.28 and H = 3.14; 1 L liquid O2 = 860 L gas; PISS = small E yokes (O2 pins 2 & 5); DISS = <200 psig threaded wall/hoses; Bourdon works at any angle but reads HIGHER than actual flow if tubing kinks.' },
    { id: 'rrt-fc-07', unitId: RRT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast simple mask minimum flow, NRB reservoir rule, Venturi entrainment math/port occlusion, and HFNC physiology.', back: 'Simple mask >= 5 L/min (flush CO2); NRB 10–15 L/min (keep bag >= 1/3 full); Venturi Air:O2 = (100 - FiO2)/(FiO2 - 21) & Total Flow = O2×(Ratio+1); Blocked Venturi port raises FiO2 & cuts flow; HFNC = heated 60 L/min + deadspace washout.' },
    { id: 'rrt-fc-08', unitId: RRT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall 37°C body humidity, HME contraindications, aerosol MMAD size, and pMDI vs. DPI inhalation technique.', back: '37°C Body Humidity = 44 mg/L (Deficit = 44 - AH); Replace HME w/ active heated humidifier for thick/bloody sputum, leaks, hypothermia, or aerosols; Lower-airway MMAD = 1–5 µm; pMDI + spacer = slow deep breath + 10 s hold; DPI = fast forceful breath (no spacer).' },
    { id: 'rrt-fc-09', unitId: RRT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State OPA vs. NPA rules, ETT primary confirmation, safe cuff pressure range, and the mandatory Passy-Muir speaking valve rule.', back: 'OPA = unconscious only (no gag); NPA = intact gag OK (NO basilar skull fx); Confirm ETT FIRST via waveform ETCO2 + bilateral sounds; Safe cuff pressure = 20–30 cmH2O (15–22 mmHg); ALWAYS completely DEFLATE cuff before placing a speaking valve!' },
    { id: 'rrt-fc-10', unitId: RRT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall AARC adult suctioning limits, CDC Airborne vs. Contact precautions, O2 analyzer calibration, and vent circuit change rules.', back: 'Adult suction: 100–150 mmHg, <= 10–15 s/pass, catheter <= 50% ETT ID, pre-O2 100%, closed inline on high PEEP, NO routine saline; TB/Measles = Airborne (N95 + neg pressure); C. diff = soap & water; O2 cal = 21% & 100%; Change vent circuits ONLY if soiled.' },
    { id: 'rrt-fc-11', unitId: RRT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate SABA, LABA/LAMA, ICS, N-acetylcysteine, Dornase alfa, inhaled Nitric Oxide, and Neuromuscular Blockers.', back: 'SABA = acute rescue; ICS/LABA/LAMA = daily maintenance (rinse mouth after ICS, no LABA monotherapy in asthma); Acetylcysteine = SABA FIRST; Dornase = CF DNA; iNO = PPHN (watch MetHb/NO2, wean slowly); NMBAs = verify deep sedation & analgesia FIRST!' },
    { id: 'rrt-fc-12', unitId: RRT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Match Incentive Spirometry, IPPB, PEP/OscPEP, HFCWO, CPT, and Mechanical Insufflation-Exsufflation to clinical indications & hazards.', back: 'Alert post-op atelectasis = Incentive Spirometry (SMI); Weak VC < 10–15 mL/kg = IPPB (NO untreated pneumo!); CF/bronchiectasis = PEP/OscPEP or HFCWO; Weak neuromuscular cough (<270 L/min) = MIE (+40/-40); High ICP = NO head-down Trendelenburg CPT.' },
    { id: 'rrt-fc-13', unitId: RRT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State golden BiPAP IPAP/EPAP adjustment rules, NIV contraindications, and polysomnography OSA vs. CSA differentiation.', back: 'BiPAP PS = IPAP - EPAP; High PaCO2 -> INCREASE IPAP; Low PaO2 -> INCREASE EPAP (+ IPAP equally to hold PS) + FiO2; Contraindicated if coma, vomiting, arrest, or shock; OSA = zero flow + CONTINUED chest effort (CPAP); CSA = zero flow + ZERO effort (BiPAP-ST).' },
    { id: 'rrt-fc-14', unitId: RRT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize COPD SpO2 target, status asthmaticus arrest signs, ARDS Berlin criteria, PE diagnostics, and GBS/MG intubation thresholds.', back: 'COPD = SpO2 88–92% + BiPAP; Asthma silent chest or PaCO2 >= 40–45 = INTUBATE; ARDS Berlin = <=1 wk, bilat, non-cardiac, P/F <=300 -> 4–6 mL/kg + prone; PE = widened PaCO2–ETCO2 + CTPA; GBS/MG = serial VC < 10–15 mL/kg or MIP weaker than -20 cmH2O -> intubate!' },
    { id: 'rrt-fc-15', unitId: RRT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast NRP heart-rate thresholds, Neonatal RDS, Croup (Steeple Sign) vs. Epiglottitis (Thumb Sign), Bronchiolitis, and CF.', back: 'NRP: PPV <100 (21% term), 3:1 compressions <60 (100% O2); RDS = ground-glass -> CPAP + Surfactant (lower PIP after); Croup = bark + Steeple -> racemic epi + dex; Epiglottitis = drool/tripod + Thumb -> NO tongue blade, OR intubation!; CF = Sweat Cl- >60.' },
    { id: 'rrt-fc-16', unitId: RRT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Devine Ideal Body Weight formulas, standard vs. ARDS lung-protective tidal volumes, and maximum safe Pplat.', back: 'Male IBW = 50 + 2.3×(inches - 60); Female IBW = 45.5 + 2.3×(inches - 60) — NEVER use actual weight in obesity; Standard VT = 6–8 mL/kg IBW; ARDS VT = 4–6 mL/kg IBW; Keep Plateau Pressure Pplat <= 30 cmH2O and Driving Pressure <= 15 cmH2O.' },
    { id: 'rrt-fc-17', unitId: RRT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast VC-CMV, PC-CMV, PRVC, PSV, Static Compliance (Cstat), and Airway Resistance (Raw) PIP vs. Pplat trends.', back: 'VC = fixed VT (P varies); PC = fixed P (VT varies); PRVC = auto-adjusts P for target VT; PSV = flow-cycled; Cstat = VT/(Pplat-PEEP) (both PIP & Pplat UP = stiff lung); Raw = (PIP-Pplat)/Flow(L/s) (only PIP UP w/ normal Pplat = obstruction/spasm/secretions).' },
    { id: 'rrt-fc-18', unitId: RRT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall VE, VA, Desired f, Desired FiO2, the PEEP vs. FiO2 oxygenation ladder, and PEEP hemodynamic rescue.', back: 'VE = f×VT; VA = f(VT-VD); Desired f = (f×PaCO2)/Target; Desired FiO2 = (FiO2×TargetPaO2)/PaO2; Low O2 at FiO2 >= 0.60 -> ADD PEEP; High O2 on high FiO2 -> WEAN FiO2 <= 0.60 FIRST; If PEEP drops BP/CO -> immediately reduce PEEP!' },
    { id: 'rrt-fc-19', unitId: RRT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Identify Auto-PEEP, sawtooth, leak, P-V beaking, and flow-starvation waveforms plus High vs. Low alarm triage.', back: 'TCT = 60/f; Auto-PEEP = exp flow != 0 -> lower f + RAISE peak flow (shorter Ti!) + SABA; Sawtooth = secretions; Vol fails to hit 0 = leak; P-V Beak = cut VT; Concave P-T scoop = raise flow; High P = obstruction/pneumo; Low P = disconnect/cuff leak -> assess patient first!' },
    { id: 'rrt-fc-20', unitId: RRT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State RSBI, MIP/NIF, SBT failure criteria, Cuff-Leak threshold, and post-extubation stridor escalation.', back: 'RSBI = f / VT(Liters) <= 105; MIP more negative than -20 to -30 cmH2O; Stop SBT if f>35, SpO2<90%, HR+20%/140, or diaphoresis; Cuff leak < 10–12% (< 110 mL) -> defer extubation & give IV steroids; Post-extub stridor -> racemic epi (re-intubate if severe).' },
  ];

  const memoryAids = [
    {
      id: 'rrt-aid-01',
      unitId: RRT_UNITS[0].id,
      title: 'D1 Memory Anchor: "Stridor=Upper · Away=Pneumo · 7.40 Tie-Break · P/F 300/200/100 · Low TLC=Restrict · PCWP>18=CHF · COHb=CO-Ox"',
      content: 'PAO2 = FiO2(713) - PaCO2/0.8; True shunt resists O2 -> PEEP; BD reversibility >=12% & >=200 mL; Low DLCO separates emphysema from asthma; ETCO2 shark-fin = bronchospasm; ETT tip 2–5 cm above carina.',
    },
    {
      id: 'rrt-aid-02',
      unitId: RRT_UNITS[1].id,
      title: 'D2 Memory Anchor: "E=0.28 / H=3.14 · PISS(2,5) · Simple>=5 · BlockVenturi=FiO2 UP · BodyHum=44 · Cuff 20–30 · Deflate for Speaking Valve"',
      content: 'Bourdon reads HIGH if kinked; Venturi Air:O2 = (100-FiO2)/(FiO2-21); No HME w/ thick/bloody sputum or aerosols; pMDI=slow+spacer vs DPI=fast; Confirm ETT 1st w/ ETCO2; Suction 100–150 mmHg <=15 s; TB=N95+AIIR.',
    },
    {
      id: 'rrt-aid-03',
      unitId: RRT_UNITS[2].id,
      title: 'D3 Memory Anchor: "High CO2->IPAP · Low O2->EPAP+IPAP · NMBA=Sedate1st · GBS VC<15/MIP>-20 · Croup=Steeple · Epiglottitis=Thumb(OR!)"',
      content: 'SABA=rescue, ICS=controller+rinse, Acetylcysteine+SABA, iNO=MetHb/wean slowly; IS=post-op, IPPB=no pneumo, MIE=NM cough; COPD SpO2 88–92%; Asthma silent chest=intubate; NRP PPV<100(21%), Comp<60(3:1,100%).',
    },
    {
      id: 'rrt-aid-04',
      unitId: RRT_UNITS[3].id,
      title: 'D4 Memory Anchor: "IBW M50/F45.5 · ARDS 4–6 · BothUP=Cstat / PIPonly=Raw · Wean FiO2 1st · AutoPEEP=Lower f+Raise Flow · RSBI=f/VT(L)<=105"',
      content: 'Desired f = (f×PaCO2)/Target; Pplat <=30; If PEEP drops BP -> lower PEEP; P-V Beak = cut VT; Sawtooth = secretions; Vol!=0 = leak; MIP <= -20 to -30; Cuff leak <10% (<110 mL) -> IV steroids before extubating.',
    },
  ];

  const topicDiagnosticRoutes = RRT_TOPICS.map((t) => {
    const unit = RRT_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `rrt-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = RRT_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `rrt-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted NBRC TMC / RRT items.`,
    };
  });

  const spacedReviewPlans = RRT_UNITS.map((u, idx) => ({
    id: `rrt-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = RRT_UNITS.map((u, idx) => ({
    id: `rrt-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `rrt-diag-0${idx + 1}-${['patient-data-diagnostics', 'gases-humidity-airways', 'therapeutics-pharmacology-disease', 'mechanical-ventilation-weaning'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'rrt-ladder-foundation',
      title: 'Ladder 1: Core Cardiopulmonary Foundations — Breath Sounds, ABGs, Cylinders, Pharmacology & Modes (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'rrt-ladder-applied',
      title: 'Ladder 2: Applied Clinical Calculations & Therapeutics — Gas Math, Venturi, BiPAP, Pediatrics & Cstat/Raw (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'rrt-ladder-mastery',
      title: 'Ladder 3: High-Acuity ICU & TMC/CSE Clinical Judgment — Shunt, Airways, Auto-PEEP, Alarms & Liberation (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of RRT_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `rrt-form-${fIdx + 1}`,
      title: `NBRC TMC / RRT Timed Practice Form ${fIdx + 1} (100 Items · 120 Min)`,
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

module.exports = { buildRrtStudyLayers };
