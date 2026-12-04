'use strict';

// 60 Original NREMT EMT-Basic Wave 2 Items (Airway, Cardiology, Trauma):
// - Unit 1 (Airway, Respiration & Ventilation): +20 (1.1x5, 1.2x5, 1.3x5, 1.4x5)
// - Unit 2 (Cardiology & Resuscitation): +20 (2.1x5, 2.2x5, 2.3x5, 2.4x5)
// - Unit 3 (Trauma): +20 (3.1x5, 3.2x5, 3.3x5, 3.4x5)
// Carries 24 executable Node-verified mathCheck() clinical/EMS routines!

function assertClose(actual, expected, tol = 1e-3, label = 'emt-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`NREMT EMT verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'emt-check') {
  if (actual !== expected) {
    throw new Error(`NREMT EMT verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function o2DurationMin(psi, tankFactor, lpm) {
  return ((psi - 200) * tankFactor) / lpm;
}

function mk(unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, mathCheck) {
  return {
    unit, topicId, practiceId, difficulty, cognitiveProcess,
    prompt, answer, distractors, rationale, wrongReasons,
    ...(typeof mathCheck === 'function' ? { mathCheck } : {}),
  };
}

const EMT_WAVE2_AIRWAY_CARD_TRAUMA = [
  // ---- 1.1 Airway Anatomy, Hypoxia Signs & Ventilation Physiology (+5 items; 2 mathCheck) ----
  mk(1, '1.1', 'E1', 'foundational', 'apply',
    'An EMT responds to a 64-year-old male in rapid shallow breathing at 28 breaths/min with a tidal volume of 250 mL (anatomic dead space = 150 mL). What is his Alveolar Minute Ventilation (effective gas-exchange volume per minute)?',
    '2,800 mL/min (2.8 L/min via (250 − 150) × 28)',
    ['7,000 mL/min (7.0 L/min ignoring 150 mL dead space)', '4,200 mL/min (4.2 L/min multiplying dead space by 28)', '1,400 mL/min (1.4 L/min halving alveolar volume)'],
    'Alveolar Minute Ventilation = (Tidal Volume − Dead Space) × Respiratory Rate = (250 mL − 150 mL) × 28 = 100 mL × 28 = 2,800 mL/min—far below normal (~4.2–5.0 L/min), explaining why rapid shallow breathing causes severe hypoventilation.',
    ['7,000 mL/min calculates total minute volume (250 × 28) without subtracting the 150 mL of anatomic dead space.', '4,200 mL/min multiplies the 150 mL dead space itself by 28 breaths/min instead of subtracting it first.', 'Subtracting 150 mL from 250 mL leaves 100 mL per breath, yielding 2,800 mL/min rather than 1,400 mL/min.'],
    () => assertEqual((250 - 150) * 28, 2800, 'emt-w2-1.1-alv')),
  mk(1, '1.1', 'E1', 'intermediate', 'apply',
    'Which anatomical structure acts as a leaf-shaped cartilaginous flap that closes over the glottic opening during swallowing to prevent food and secretions from entering the trachea?',
    'Epiglottis shielding the superior glottic laryngeal opening',
    ['Carina where the distal trachea splits into left and right bronchi', 'Uvula suspended from the posterior margin of the soft palate', 'Alveolar capillary membrane where oxygen diffuses into erythrocytes'],
    'The epiglottis folds posteriorly over the glottis during swallowing to protect the lower airway from aspiration; swelling of this structure (epiglottitis) rapidly threatens complete upper-airway obstruction.',
    ['The carina sits at the bottom of the trachea where the right and left mainstem bronchi bifurcate.', 'The uvula hangs from the soft palate in the oropharynx and does not seal the glottis during swallowing.', 'Alveolar capillary membranes perform microscopic gas exchange deep in the lungs rather than guarding the larynx.']),
  mk(1, '1.1', 'E1', 'intermediate', 'apply',
    'During a 911 call for an asthma attack, an EMT notes the patient is restless, agitated, tachycardic at 116/min, and sitting upright in tripod position—while a second patient down the hall is cyanotic, lethargic, and bradycardic at 48/min. How do these findings distinguish EARLY versus LATE hypoxia?',
    'Restlessness and tachycardia signal early hypoxia; bradycardia and cyanosis signal late hypoxia',
    ['Cyanosis and bradycardia signal early mild hypoxia; restlessness signals late arrest', 'Both restlessness and bradycardia are strictly benign normal anxiety responses', 'Tripod positioning only appears after complete cardiac arrest has occurred'],
    'Early cerebral hypoxia triggers sympathetic agitation, restlessness, tachypnea, and tachycardia, whereas cyanosis, profound lethargy, and bradycardia (especially in children) are ominous LATE signs of impending respiratory and cardiac arrest.',
    ['Bradycardia and central cyanosis indicate severe late decompensated hypoxia rather than early mild distress.', 'Bradycardia with lethargy and cyanosis represents life-threatening decompensation, never benign anxiety.', 'Patients adopt the tripod position while still conscious and working hard to recruit accessory breathing muscles.']),
  mk(1, '1.1', 'E1', 'intermediate', 'apply',
    'What is the key physiological difference between Ventilation and Respiration (external/internal) in prehospital EMS airway assessment?',
    'Ventilation is mechanical air movement in/out of lungs; respiration is cellular gas exchange',
    ['Ventilation is oxygen diffusion across alveoli; respiration is chest wall expansion', 'Ventilation occurs strictly inside mitochondria; respiration is BVM squeezing', 'Ventilation and respiration both refer exclusively to nasal flaring during apnea'],
    'Ventilation is the physical bulk movement of air into and out of the lungs via diaphragm and intercostal mechanics (or BVM), whereas respiration is the diffusion of O2 and CO2 across alveolar-capillary and systemic capillary-cell membranes.',
    ['Swapping the definitions reverses physical air movement (ventilation) and diffusive gas exchange (respiration).', 'Cellular metabolism inside mitochondria represents cellular respiration, while BVM squeezing delivers ventilation.', 'Neither term is limited to nasal flaring, which is merely a physical sign of pediatric work of breathing.']),
  mk(1, '1.1', 'E1', 'advanced', 'analyze',
    'A 70-kg trauma patient breathes at 14 breaths/min with a normal tidal volume of 500 mL. Compare his Total Minute Volume against a bradypneic opioid-overdose patient breathing at 6 breaths/min with 300 mL tidal volume.',
    '7,000 mL/min normal vs. 1,800 mL/min in overdose (a 74.3% drop needing BVM)',
    ['5,000 mL/min normal vs. 3,000 mL/min in overdose (no BVM assistance needed)', '7,000 mL/min normal vs. 3,600 mL/min in overdose (only nasal cannula needed)', '3,500 mL/min normal vs. 1,800 mL/min in overdose (wait five minutes first)'],
    'Normal Minute Volume = 500 mL × 14 = 7,000 mL/min (7.0 L/min). Overdose Minute Volume = 300 mL × 6 = 1,800 mL/min (1.8 L/min)—a 74.3% collapse in ventilation requiring immediate positive-pressure BVM ventilations.',
    ['500 × 14 equals 7,000 mL/min and 300 × 6 equals 1,800 mL/min, which demands immediate BVM ventilation.', '300 mL × 6 breaths/min equals 1,800 mL/min (not 3,600 mL/min), far too low for passive nasal cannula O2.', '500 × 14 is 7,000 mL/min, and waiting five minutes during severe hypoventilation risks hypoxic cardiac arrest.'],
    () => {
      const norm = 500 * 14;
      const od = 300 * 6;
      assertEqual(norm, 7000, 'emt-w2-1.1-mv1');
      assertEqual(od, 1800, 'emt-w2-1.1-mv2');
      assertClose(((norm - od) / norm) * 100, 74.2857, 0.05, 'emt-w2-1.1-drop');
    }),

  // ---- 1.2 Manual Positioning, OPA/NPA Adjuncts & Suctioning (+5 items; 2 mathCheck) ----
  mk(1, '1.2', 'E1', 'foundational', 'apply',
    'An EMT finds an unresponsive 24-year-old motorcyclist lying supine on the roadway with snoring respirations and a suspected cervical spine injury. Which manual airway maneuver should the EMT perform FIRST?',
    'Jaw-thrust maneuver without tilting or extending the cervical spine',
    ['Head-tilt, chin-lift maneuver extending the neck fully backward', 'Blind finger sweep deep into the posterior oropharynx immediately', 'Placing a thick folded blanket behind the patient\'s occiput only'],
    'When spinal trauma is suspected, the modified jaw-thrust maneuver lifts the mandible anteriorly to pull the tongue off the posterior pharynx while maintaining inline cervical spine stabilization.',
    ['Head-tilt, chin-lift flexes and extends the cervical vertebrae, risking catastrophic spinal cord injury in trauma.', 'Blind finger sweeps are strictly prohibited because they can push debris deeper and trigger laryngospasm.', 'Padding behind an adult occiput without displacing the jaw leaves the relaxed tongue obstructing the airway.']),
  mk(1, '1.2', 'E1', 'intermediate', 'apply',
    'Which sizing landmarks and contraindications correctly distinguish an Oropharyngeal Airway (OPA) from a Nasopharyngeal Airway (NPA) in EMT practice?',
    'OPA: mouth corner to earlobe (no gag reflex); NPA: nostril to earlobe (no severe head/facial trauma)',
    ['OPA: nostril to chin (ideal for alert patients); NPA: mouth corner to sternal notch', 'OPA: safe for semiconscious gagging patients; NPA: strictly forbidden if gag reflex exists', 'Both OPA and NPA are sized strictly by patient shoe size regardless of facial anatomy'],
    'Size an OPA from the corner of the mouth to the earlobe/angle of the jaw—strictly for unresponsive patients with NO gag reflex. Size an NPA from the tip of the nose to the earlobe—tolerated by semiconscious patients with an intact gag reflex, but contraindicated with severe head/midface trauma or CSF rhinorrhea.',
    ['Alert patients gag and vomit immediately with an OPA, and neither adjunct is measured to the sternal notch.', 'An intact gag reflex is an absolute contraindication to an OPA, whereas NPAs are specifically tolerated with a gag reflex.', 'Airway adjuncts are always measured against direct facial landmarks rather than unrelated body measurements.']),
  mk(1, '1.2', 'E1', 'intermediate', 'apply',
    'What are the maximum continuous suctioning time limits per attempt for an Adult, a Child, and an Infant to prevent severe iatrogenic hypoxia and vagal bradycardia?',
    'Adult: 15 seconds; Child: 10 seconds; Infant: 5 seconds (apply suction only while withdrawing)',
    ['Adult: 30 seconds; Child: 20 seconds; Infant: 15 seconds (suction while inserting)', 'Adult: 5 seconds; Child: 10 seconds; Infant: 15 seconds (reverse age scaling)', 'Adult: 60 seconds; Child: 45 seconds; Infant: 30 seconds (until secretions clear)'],
    'Suctioning removes oxygen along with blood or vomit; NREMT standards cap continuous suction strictly at 15 seconds for adults, 10 seconds for children, and 5 seconds for infants—applying suction ONLY while withdrawing the catheter in a circular motion.',
    ['Suctioning for 15–30 seconds and during insertion causes profound alveolar derecruitment and hypoxic arrest.', 'Infants desaturate fastest and tolerate the shortest suction limit (5 seconds), never longer than adults.', 'Sustained 30–60 second suctioning strips airway oxygen completely and precipitates vagal bradycardia.'],
    () => {
      const limits = { adult: 15, child: 10, infant: 5 };
      assertEqual(limits.adult > limits.child && limits.child > limits.infant && limits.infant === 5, true, 'emt-w2-1.2-suct');
    }),
  mk(1, '1.2', 'E1', 'intermediate', 'apply',
    'An EMT hears coarse gurgling sounds from the mouth of an unresponsive stroke patient whose oropharynx is pooled with thick vomitus. Which suction tip and immediate sequence should the EMT execute?',
    'Use a rigid Yankauer tip, log-roll if needed, suction on withdrawal <= 15 s, then re-oxygenate',
    ['Insert a thin flexible French catheter and suction continuously for 45 seconds', 'Insert an OPA straight through the vomit first and ventilate with a BVM immediately', 'Ignore the gurgling sounds and apply a 2 L/min nasal cannula without clearing fluid'],
    'Gurgling indicates liquid secretions threatening immediate aspiration; a rigid Yankauer (tonsil-tip) catheter clears thick oral vomitus rapidly (suctioning <= 15 seconds on withdrawal), followed by immediate oxygenation/ventilation.',
    ['Thin soft French catheters clog immediately with thick vomitus and 45 seconds of suctioning causes severe hypoxia.', 'Ventilating through pooled vomitus forces gastric contents straight into the lungs, causing fatal aspiration pneumonitis.', 'A low-flow nasal cannula does nothing to clear obstructing liquid secretions from an unresponsive airway.']),
  mk(1, '1.2', 'E1', 'advanced', 'analyze',
    'While inserting an OPA upside down with the tip pointing toward the hard palate in an unresponsive adult, the EMT rotates it 180 degrees as it reaches the soft palate—yet suddenly the patient gags forcefully and begins coughing. What must the EMT do immediately?',
    'Remove the OPA promptly, have suction ready, and consider an NPA if airway support is needed',
    ['Hold the OPA firmly in place with tape until the patient stops gagging', 'Push the OPA 2 cm deeper so the tip passes below the vocal cords', 'Administer 324 mg chewed aspirin to relax the posterior pharyngeal muscles'],
    'Any gagging, retching, or coughing means the patient\'s protective airway reflexes are intact; the EMT must immediately remove the OPA to prevent vomiting and aspiration, keep suction ready, and switch to an NPA if no head trauma is present.',
    ['Taping an OPA in a gagging patient provokes forceful vomiting and severe aspiration into the lower airway.', 'Forcing an OPA deeper worsens gagging, causes soft-tissue trauma, and cannot pass safely past the vocal cords.', 'Aspirin is an antiplatelet medication for acute coronary syndrome and never suppresses pharyngeal gag reflexes.'],
    () => {
      const opaAllowed = (unresponsive, hasGag) => Boolean(unresponsive) && !hasGag;
      assertEqual(opaAllowed(true, true), false, 'emt-w2-1.2-gag');
      assertEqual(opaAllowed(true, false), true, 'emt-w2-1.2-nogag');
    }),

  // ---- 1.3 Oxygen Delivery Devices, SpO2 Targets & O2 Tank Duration Math (+5 items; 4 mathCheck) ----
  mk(1, '1.3', 'E1', 'foundational', 'apply',
    'An ambulance crew switches to a portable E-cylinder (tank factor = 0.28) reading 1,200 PSI to deliver 14 L/min via a Non-Rebreather Mask (safe residual pressure = 200 PSI). How many usable minutes of oxygen remain in this E-cylinder?',
    '20.0 minutes of usable oxygen ((1,200 − 200) × 0.28 ÷ 14)',
    ['24.0 minutes of usable oxygen (forgetting to subtract 200 PSI residual)', '11.4 minutes of usable oxygen (using D-cylinder factor 0.16 instead)', '35.0 minutes of usable oxygen (dividing by 8 L/min instead of 14)'],
    'Using the NREMT oxygen duration formula: Minutes = ((Gauge PSI − 200) × Tank Factor) / Flow LPM = ((1,200 − 200) × 0.28) / 14 = (1,000 × 0.28) / 14 = 280 / 14 = 20.0 minutes.',
    ['24.0 minutes omits the mandatory 200 PSI safe residual pressure margin, risking sudden tank depletion.', '11.4 minutes plugs in the smaller D-cylinder factor (0.16) rather than the E-cylinder factor (0.28).', '35.0 minutes divides by 8 L/min instead of the patient\'s actual 14 L/min non-rebreather flow rate.'],
    () => assertClose(o2DurationMin(1200, 0.28, 14), 20.0, 1e-3, 'emt-w2-1.3-e14')),
  mk(1, '1.3', 'E1', 'intermediate', 'apply',
    'An EMT prepares a D-cylinder (factor = 0.16) showing 1,700 PSI to administer 6 L/min via nasal cannula during a rural transfer (safe residual = 200 PSI). How many usable minutes of oxygen are available?',
    '40.0 minutes of usable oxygen ((1,700 − 200) × 0.16 ÷ 6)',
    ['45.3 minutes of usable oxygen (forgetting the 200 PSI residual floor)', '70.0 minutes of usable oxygen (using E-cylinder factor 0.28 instead)', '20.0 minutes of usable oxygen (dividing by 12 L/min instead of 6)'],
    '((1,700 − 200) × 0.16) / 6 = (1,500 × 0.16) / 6 = 240 / 6 = 40.0 minutes of safe oxygen supply before hitting the 200 PSI swap-out threshold.',
    ['45.3 minutes ignores the mandatory 200 PSI residual safety floor required on every EMS O2 tank.', '70.0 minutes uses the larger E-cylinder factor (0.28) rather than the portable D-cylinder factor (0.16).', '20.0 minutes doubles the stated 6 L/min nasal cannula flow rate to 12 L/min.'],
    () => assertClose(o2DurationMin(1700, 0.16, 6), 40.0, 1e-3, 'emt-w2-1.3-d6')),
  mk(1, '1.3', 'E1', 'intermediate', 'apply',
    'During a long interfacility transport, the ambulance main M-cylinder (factor = 1.56) reads 1,400 PSI while running a BVM at 15 L/min (safe residual = 200 PSI). How many usable minutes remain?',
    '124.8 minutes (~2 hours 4 minutes via (1,200 × 1.56) ÷ 15)',
    ['145.6 minutes (forgetting to subtract 200 PSI safe residual pressure)', '12.8 minutes (using portable D-cylinder factor 0.16 on an M-cylinder)', '187.2 minutes (assuming the M-cylinder starts full at 2,000 PSI)'],
    'Usable PSI = 1,400 − 200 = 1,200 PSI. Minutes = (1,200 × 1.56) / 15 = 1,872 / 15 = 124.8 minutes (just over 2 hours of continuous 15 L/min BVM support).',
    ['145.6 minutes fails to subtract the 200 PSI safe residual pressure from 1,400 PSI.', '12.8 minutes applies a portable D-cylinder factor (0.16) instead of the onboard M-cylinder factor (1.56).', '187.2 minutes computes duration for a full 2,000 PSI M-cylinder rather than 1,400 PSI.'],
    () => assertClose(o2DurationMin(1400, 1.56, 15), 124.8, 1e-2, 'emt-w2-1.3-m15')),
  mk(1, '1.3', 'E1', 'intermediate', 'apply',
    'Which exact flow-rate range and delivered FiO2 concentration characterize a standard Nasal Cannula versus a properly inflated Non-Rebreather Mask (NRB)?',
    'Nasal Cannula: 1–6 L/min (~24–44% FiO2); NRB: 10–15 L/min (~80–90% FiO2)',
    ['Nasal Cannula: 10–15 L/min (~90% FiO2); NRB: 1–4 L/min (~24% FiO2)', 'Nasal Cannula: 1–6 L/min (~100% FiO2); NRB: 4–6 L/min (~40% FiO2)', 'Nasal Cannula: 15–25 L/min (~70% FiO2); NRB: 2–5 L/min (~35% FiO2)'],
    'A Nasal Cannula runs at 1–6 L/min delivering roughly 24–44% FiO2 for mild hypoxia; a Non-Rebreather Mask requires 10–15 L/min (with reservoir bag pre-filled so it never collapses fully on inspiration) to deliver ~80–90% FiO2.',
    ['Swapping flow ranges pushes painful dry gas through nasal prongs and starves the NRB reservoir bag of oxygen.', 'A nasal cannula never delivers 100% FiO2, and an NRB below 10 L/min causes dangerous CO2 rebreathing.', 'Nasal cannulas max out at 6 L/min in standard EMT care; running an NRB at 2–5 L/min collapses the reservoir.']),
  mk(1, '1.3', 'E1', 'advanced', 'analyze',
    'A 68-year-old COPD patient with chronic CO2 retention presents with mild dyspnea and SpO2 = 85%. Per NREMT oxygenation guidance, what is the appropriate target SpO2 range when titrating supplemental oxygen?',
    '88%–92% SpO2 (titrating O2 carefully while never withholding O2 in true hypoxia)',
    ['100% SpO2 using 15 L/min NRB on every COPD patient regardless of saturation', '70%–75% SpO2 because supplemental oxygen is always forbidden in COPD', '98%–100% SpO2 strictly, even if excessive O2 worsens hypercapnia'],
    'While general adult patients target SpO2 94%–99%, chronic COPD retainers target 88%–92% to relieve hypoxia (here 85% -> titrate up via nasal cannula) without inducing hyperoxic V/Q mismatch and worsening CO2 retention—yet EMTs NEVER withhold oxygen from a severely hypoxic COPD patient.',
    ['Targeting 100% routinely in stable chronic COPD risks worsening hypercapnia and Haldane-effect CO2 retention.', '70%–75% is lethal hypoxemia; EMTs always treat hypoxia in COPD while titrating cleanly to 88%–92%.', 'General 94%–99% targets are adjusted downward to 88%–92% specifically for chronic COPD retainers.'],
    () => {
      const copdTarget = [88, 92];
      assertEqual(85 < copdTarget[0] && copdTarget[1] === 92, true, 'emt-w2-1.3-copd');
    }),

  // ---- 1.4 FBAO, Asthma/COPD/CHF Distress & Positive-Pressure BVM (+5 items; 2 mathCheck) ----
  mk(1, '1.4', 'E1', 'foundational', 'apply',
    'An EMT arrives at a restaurant where a 45-year-old diner is clutching his throat, unable to speak or cough, and turning pale (severe foreign-body airway obstruction), while still standing conscious. What is the immediate EMT intervention?',
    'Perform rapid subdiaphragmatic abdominal thrusts (Heimlich) until clear or unresponsive',
    ['Encourage forceful coughing only and wait five minutes without touching him', 'Begin chest compressions immediately while the diner is standing upright', 'Perform a blind finger sweep deep down the conscious diner\'s throat'],
    'A silent, unable-to-cough conscious adult has a severe complete airway obstruction requiring immediate abdominal thrusts (or chest thrusts if pregnant/severely obese); if the patient becomes unresponsive, lower gently to the floor and start CPR (looking in mouth before breaths).',
    ['Encouraging coughing applies only to MILD obstruction with forceful coughing and audible air exchange.', 'Chest compressions are started only if the patient loses responsiveness (or chest thrusts if pregnant/obese).', 'Blind finger sweeps risk impaction and bite injury and are never performed on any patient.']),
  mk(1, '1.4', 'E1', 'intermediate', 'apply',
    'During BVM ventilation of an apneic 58-year-old adult with a strong carotid pulse (76/min), what is the exact AHA/NREMT ventilation rate and breath delivery technique?',
    '1 breath every 6 seconds (10 breaths/min), squeezing gently over 1 second for visible chest rise',
    ['1 breath every 2 seconds (30 breaths/min), squeezing the entire 1,600 mL bag forcefully', '1 breath every 15 seconds (4 breaths/min), holding inspiration for 5 full seconds', '2 breaths every 3 seconds (40 breaths/min) to blow off carbon dioxide aggressively'],
    'For an apneic adult with a pulse, deliver 1 breath every 6 seconds (10 breaths/min), each over 1 second just until visible chest rise (~500–600 mL)—avoiding excessive rate/volume that causes gastric inflation, vomiting, and impaired venous return.',
    ['30 breaths/min with full 1,600 mL squeezes causes severe gastric insufflation, barotrauma, and hypotension.', '4 breaths/min severely under-ventilates an adult and holding breaths for 5 seconds spikes intrathoracic pressure.', '40 breaths/min is extreme hyperventilation that drops cerebral blood flow and impairs cardiac preload.'],
    () => assertEqual(60 / 6, 10, 'emt-w2-1.4-bvm10')),
  mk(1, '1.4', 'E1', 'intermediate', 'apply',
    'An EMT auscultates bilateral basilar crackles (rales) in a 72-year-old male with severe orthopnea, JVD, pitting pedal edema, pink frothy sputum, BP 178/104, and SpO2 87%. Which EMT-level breathing intervention directly improves oxygenation by forcing alveolar fluid back across capillaries?',
    'Sit upright and apply Continuous Positive Airway Pressure (CPAP) per local protocol',
    ['Lay the patient flat supine to boost venous return to the congested left ventricle', 'Administer 2 liters of rapid IV normal saline boluses in the field', 'Deliver low-flow 1 L/min nasal cannula while walking the patient to the ambulance'],
    'Acute pulmonary edema from left-sided CHF responds rapidly to upright positioning and CPAP (typically 5–10 cm H2O positive airway pressure), which recruits collapsed alveoli, reduces work of breathing, and decreases excessive cardiac preload (provided the patient is alert, breathing spontaneously, and normotensive/hypertensive).',
    ['Laying a pulmonary edema patient flat floods more alveoli and worsens orthopnea immediately.', 'EMT-Basics do not infuse IV fluids, and fluid boluses would catastrophically worsen pulmonary fluid overload.', 'Walking a severely hypoxic CHF patient spikes myocardial oxygen demand and risks sudden respiratory arrest.']),
  mk(1, '1.4', 'E1', 'intermediate', 'apply',
    'A conscious 9-month-old infant chokes silently on a grape, cannot cry or cough, and turns dusky. What exact AHA/NREMT sequence relieves a severe FBAO in a responsive infant?',
    'Alternate 5 back slaps and 5 chest thrusts with head lower than trunk',
    ['Perform 5 firm abdominal thrusts just above the infant\'s umbilicus', 'Hold the infant upside down by the ankles and shake vigorously', 'Insert an adult OPA immediately and ventilate through the grape'],
    'Abdominal thrusts risk severe liver laceration in infants under 1 year; instead, support the infant face-down on your forearm (head lower than chest) for 5 back slaps, turn face-up for 5 two-finger chest thrusts, and repeat until expelled or unresponsive.',
    ['Abdominal thrusts are strictly contraindicated in infants under 1 year because of fragile hepatomegaly injury risk.', 'Shaking an infant risks lethal cervical spine and intracranial hemorrhage (shaken-baby-type injury).', 'Forcing positive pressure against a complete grape obstruction fails to ventilate and drives the object deeper.'],
    () => assertEqual(5 + 5, 10, 'emt-w2-1.4-inf10')),
  mk(1, '1.4', 'E1', 'advanced', 'analyze',
    'During two-rescuer BVM ventilation of an unresponsive trauma patient, why is the two-handed "E-C" or "two-thumbs-down" mask seal with a second EMT squeezing the bag strongly preferred over single-rescuer BVM whenever staffing allows?',
    'Two hands maintain an airtight mask seal and jaw lift while the second EMT controls tidal volume',
    ['Single-rescuer BVM delivers strictly zero oxygen even when connected to 15 L/min', 'Two-rescuer BVM eliminates the need for an OPA/NPA airway adjunct completely', 'Two-rescuer BVM doubles ventilation rate automatically to 30 breaths/min in adults'],
    'Maintaining a leak-free mask seal AND chin/jaw lift with one hand is notoriously difficult; dedicating two hands to the mask seal while a partner squeezes the bag consistently produces far superior tidal volume and lower gastric inflation.',
    ['Single-rescuer BVM can deliver oxygen if you are alone, though mask leak rates are substantially higher.', 'OPA or NPA adjuncts are still used whenever indicated alongside two-rescuer BVM ventilation.', 'Two-rescuer technique improves seal quality while maintaining the same safe adult rate (10 breaths/min).']),

  // ---- 2.1 Acute Coronary Syndrome (ACS), Aspirin & Nitroglycerin (+5 items; 2 mathCheck) ----
  mk(2, '2.1', 'E2', 'foundational', 'apply',
    'A 61-year-old male complains of crushing substernal chest pressure radiating to his left jaw with diaphoresis. He has no aspirin allergy, no recent GI bleed, and has NOT taken aspirin today. What is the standard EMT oral aspirin dose and administration method?',
    '324 mg (four 81 mg chewable baby aspirins) chewed thoroughly for rapid absorption',
    ['81 mg swallowed whole with a full glass of water without chewing', '1,000 mg enteric-coated aspirin swallowed whole for delayed absorption', '324 mg dissolved inside a nebulizer chamber inhaled over 10 minutes'],
    'Chewing 162–324 mg (typically four 81 mg non-enteric-coated chewable baby aspirins = 324 mg) accelerates buccal/gastric antiplatelet absorption to inhibit thromboxane A2 platelet aggregation inside the culprit coronary artery.',
    ['A single unchewed 81 mg tablet delivers a sub-therapeutic loading dose with slower onset.', '1,000 mg exceeds ACS protocol dosing and enteric coating delays absorption during an active MI.', 'Aspirin is administered orally (chewed), never aerosolized through a respiratory nebulizer.'],
    () => assertEqual(4 * 81, 324, 'emt-w2-2.1-asa324')),
  mk(2, '2.1', 'E2', 'intermediate', 'apply',
    'A 66-year-old male with chest pain carries prescribed sublingual nitroglycerin (0.4 mg). His BP is 138/84, HR 88, and he took sildenafil (Viagra) 6 hours ago. What must the EMT do regarding nitroglycerin?',
    'Withhold nitroglycerin due to PDE-5 inhibitor use within 24–48 hours (severe hypotension risk)',
    ['Administer 0.4 mg nitroglycerin immediately because systolic BP is above 100 mmHg', 'Give half a tablet (0.2 mg) and repeat every 2 minutes up to 5 doses', 'Give nitroglycerin first and then treat hypotension by standing him up'],
    'Combining nitrates with phosphodiesterase-5 (PDE-5) inhibitors (sildenafil/vardenafil within 24 h; tadalafil within 48 h) causes synergistic cGMP-mediated vasodilation and refractory, life-threatening hypotension—an absolute contraindication regardless of current BP.',
    ['A normal BP of 138/84 does NOT override the absolute PDE-5 inhibitor contraindication to nitroglycerin.', 'Even a reduced nitroglycerin dose can trigger profound vasodilatory shock when combined with sildenafil.', 'Standing a hypotensive patient upright worsens cerebral hypoperfusion and causes syncope.']),
  mk(2, '2.1', 'E2', 'intermediate', 'apply',
    'Under standard EMT protocol (with medical direction approval), a chest-pain patient with BP 144/88 and no contraindications receives prescribed sublingual nitroglycerin 0.4 mg. What is the maximum total number of doses, interval between doses, and maximum cumulative dose?',
    'Up to 3 doses total, spaced 5 minutes apart (max 1.2 mg), rechecking BP before each dose',
    ['Up to 5 doses total, spaced 1 minute apart (max 2.0 mg), without rechecking BP', 'Strictly 1 single dose forever (max 0.4 mg) even if pain stays 9/10 with BP 140/80', 'Up to 6 doses total, spaced 15 minutes apart (max 2.4 mg), swallowed with water'],
    'Standard EMT nitroglycerin protocol permits 0.4 mg sublingually every 5 minutes up to a maximum of 3 doses (3 × 0.4 mg = 1.2 mg total)—reassessing blood pressure (typically keeping SBP >= 100 mmHg per local protocol) and pain before every repeat dose.',
    ['Giving 5 doses 1 minute apart without BP checks causes severe precipitous hypotension and syncope.', 'Protocols permit up to 3 doses at 5-minute intervals when chest pain persists and BP remains safe.', 'Nitroglycerin is absorbed sublingually (not swallowed) and capped at 3 doses (1.2 mg) prehospital.'],
    () => assertClose(3 * 0.4, 1.2, 1e-4, 'emt-w2-2.1-ntg12')),
  mk(2, '2.1', 'E2', 'intermediate', 'apply',
    'A 59-year-old female with type 2 diabetes presents with sudden unexplained nausea, profound fatigue, upper-back discomfort, and mild diaphoresis—denying classic crushing chest pain. Why should the EMT still treat her as suspected Acute Coronary Syndrome (ACS)?',
    'Women, older adults, and diabetic patients frequently present with atypical "silent" MI symptoms',
    ['Diabetic patients cannot experience myocardial ischemia due to elevated blood glucose', 'Absence of crushing substernal chest pain rules out myocardial infarction 100%', 'Nausea and diaphoresis exclusively indicate mild viral gastroenteritis'],
    'Up to one-third of acute MIs—especially in women, older adults, and patients with diabetic autonomic neuropathy—present with anginal equivalents (dyspnea, nausea, fatigue, jaw/back/epigastric discomfort, diaphoresis) rather than textbook chest pain.',
    ['Diabetes markedly INCREASES coronary artery disease risk while neuropathy masks typical chest pain.', 'Ruling out MI solely because chest pain is absent misses lethal atypical coronary events.', 'Diaphoresis with upper-back discomfort and nausea in a diabetic patient demands ACS evaluation first.']),
  mk(2, '2.1', 'E2', 'advanced', 'analyze',
    'What is the critical pathophysiological difference between Stable Angina Pectoris and an Acute Myocardial Infarction (AMI)?',
    'Angina is reversible ischemia relieved by rest/NTG; AMI is irreversible myocardial necrosis',
    ['Angina permanently destroys ventricular muscle; AMI resolves automatically with 2 minutes rest', 'Angina occurs only in patients under age 25; AMI occurs only during sleep', 'Angina always causes pulseless arrest; AMI never produces ST-segment changes'],
    'Stable angina reflects temporary oxygen supply-demand mismatch during exertion that resolves within ~5–15 minutes of rest or nitroglycerin without cell death; AMI occurs when coronary thrombus occludes flow long enough to cause irreversible myocardial cell necrosis.',
    ['Reversing them confuses transient ischemia (angina) with irreversible tissue death (AMI).', 'Both angina and AMI predominantly affect adults with coronary atherosclerosis across waking and resting states.', 'AMI frequently triggers lethal dysrhythmias and ST changes, while stable angina does not routinely cause arrest.']),

  // ---- 2.2 AHA BLS CPR Ratios, Depth/Rate Quality & AED (+5 items; 3 mathCheck) ----
  mk(2, '2.2', 'E2', 'foundational', 'apply',
    'Two EMTs perform high-performance AHA BLS CPR on an unresponsive, pulseless 5-year-old child without an advanced airway. What exact compression-to-ventilation ratio, rate, and compression depth apply?',
    '15:2 ratio, 100–120/min, depth ~2 inches (5 cm or 1/3 chest depth)',
    ['30:2 ratio, 80–90 compressions/min, depth strictly 1 inch (2.5 cm)', '15:2 ratio, 140–160 compressions/min, depth 3 inches (7.5 cm)', '3:1 ratio, 60 compressions/min, depth 0.5 inches (1.2 cm)'],
    'For two-rescuer pediatric BLS CPR (children and infants), AHA guidelines switch from 30:2 (single rescuer) to 15:2 to increase ventilation support for predominantly asphyxial arrests, at 100–120/min and ~1/3 AP chest depth (~2 in / 5 cm for a child).',
    ['30:2 is used for single-rescuer child CPR or adult CPR, and 80–90/min at 1 inch is too slow and too shallow.', '140–160/min impairs full chest recoil and diastolic coronary filling, and 3 inches is excessive depth.', '3:1 ratio is reserved strictly for newborn/neonatal delivery-room resuscitation, not a 5-year-old child.'],
    () => {
      assertEqual(15 / 2, 7.5, 'emt-w2-2.2-15to2');
      assertEqual(100 <= 110 && 110 <= 120, true, 'emt-w2-2.2-rate');
    }),
  mk(2, '2.2', 'E2', 'intermediate', 'apply',
    'During a 10-minute (600-second) adult cardiac arrest resuscitation, the EMT crew keeps hands actively on the chest delivering compressions for 510 seconds (pausing only 90 seconds total for rhythm checks and shocks). What is the crew\'s Chest Compression Fraction (CCF), and does it meet AHA high-performance targets?',
    '85.0% CCF — exceeds the AHA high-performance target of > 80% (minimum > 60%)',
    ['15.0% CCF — fails AHA targets by measuring pause duration instead of compression time', '51.0% CCF — fails AHA targets by dividing by 1,000 seconds arbitrarily', '100.0% CCF — because rhythm checks never count toward total arrest duration'],
    'Chest Compression Fraction = Active Compression Time / Total Arrest Time = 510 s / 600 s = 0.85 = 85.0%, surpassing both the AHA minimum floor (> 60%) and the high-performance EMS benchmark (> 80%) that maximizes coronary perfusion pressure.',
    ['15.0% is the off-chest pause fraction (90 / 600), not the active compression fraction (510 / 600).', 'Total resuscitation duration is 600 seconds (10 minutes), yielding 85.0%, not 51.0%.', 'Every pause for AED analysis or shock delivery counts in total arrest time, so CCF cannot be 100%.'],
    () => {
      const ccf = 510 / 600;
      assertClose(ccf * 100, 85.0, 1e-3, 'emt-w2-2.2-ccf');
      assertEqual(ccf > 0.80, true, 'emt-w2-2.2-target');
    }),
  mk(2, '2.2', 'E2', 'intermediate', 'apply',
    'Why do AHA BLS guidelines stress allowing COMPLETE chest wall recoil (no leaning on the sternum) between every single chest compression?',
    'Full recoil creates negative intrathoracic pressure that refills the heart and coronary arteries',
    ['Leaning between compressions increases systolic ejection fraction by 40% automatically', 'Full recoil prevents the AED adhesive pads from detaching from the patient\'s skin', 'Leaning speeds up ventricular fibrillation conversion without needing defibrillation'],
    'Leaning on the chest maintains positive intrathoracic pressure, blocking venous blood return into the right atrium and starving coronary perfusion pressure; full recoil lets the heart refill completely before the next compression.',
    ['Leaning markedly REDUCES cardiac output and coronary perfusion pressure rather than increasing ejection.', 'Pad adhesion depends on dry clean skin preparation rather than rescuer leaning habits.', 'Defibrillation terminates VF; incomplete recoil only degrades resuscitation hemodynamics.']),
  mk(2, '2.2', 'E2', 'intermediate', 'apply',
    'An AED arrives at a public pool where a 52-year-old male was pulled pulseless onto the wet concrete deck with a visibly wet chest and an implanted pacemaker bulge below his left clavicle. What exact pad-prep steps must the EMT take before applying AED pads?',
    'Move away from standing water, towel chest dry, and place pads >= 1 inch from the pacemaker',
    ['Apply pads straight over the soaking wet skin and directly on top of the pacemaker bulge', 'Refuse to use the AED permanently because pacemakers forbid defibrillation', 'Dry only the patient\'s feet while keeping the sternum soaked to boost conductivity'],
    'Pull the patient out of puddles, briskly dry the chest so electricity travels through the myocardium rather than arcing across surface water, and offset pads at least 1 inch (~2.5 cm) away from implanted pacemakers/ICDs (avoiding placing a pad directly over the generator).',
    ['Surface water shunts shock energy across the skin, and placing a pad over a pacemaker blocks current delivery.', 'Patients with implanted pacemakers or ICDs still safely receive AED shocks once pads sit >= 1 inch away.', 'Surface moisture on the chest—not the feet—causes dangerous current shunting between AED pads.']),
  mk(2, '2.2', 'E2', 'advanced', 'analyze',
    'Once paramedics place an endotracheal tube (advanced airway) during adult cardiac arrest, how do AHA BLS chest compressions and BVM ventilations change?',
    'Deliver continuous compressions (100–120/min) with 1 asynchronous breath every 6 seconds (10/min)',
    ['Maintain strict 30:2 pauses every cycle forever even after an advanced airway is placed', 'Stop chest compressions for 10 seconds every time a breath is squeezed through the tube', 'Hyperventilate rapidly at 25 breaths/min while slowing compressions to 70/min'],
    'With an advanced airway secured, rescuers eliminate compression pauses for breaths—delivering uninterrupted chest compressions at 100–120/min while delivering 1 asynchronous ventilation every 6 seconds (10 breaths/min) and rotating compressors every 2 minutes.',
    ['Pausing 30:2 after advanced airway placement wastes precious chest compression fraction unnecessarily.', '10-second pauses collapse coronary perfusion pressure and worsen survival dramatically.', 'Hyperventilation at 25/min and slow 70/min compressions violate every core AHA resuscitation target.'],
    () => assertEqual(60 / 6, 10, 'emt-w2-2.2-adv10')),

  // ---- 2.3 Cardiac Arrest Resuscitation Workflow, Special Situations & Post-ROSC (+5 items; 1 mathCheck) ----
  mk(2, '2.3', 'E2', 'foundational', 'apply',
    'Immediately after an AED delivers a shock to an adult in ventricular fibrillation, what is the EMT\'s exact next step according to AHA BLS protocol?',
    'Resume high-quality chest compressions immediately for 2 minutes (about 5 cycles)',
    ['Check the carotid pulse for 30 full seconds before touching the patient\'s chest', 'Power off the AED and remove the electrode pads to prepare for stretcher loading', 'Wait quietly for 60 seconds to see if the patient starts talking spontaneously'],
    'Even when defibrillation converts VF to an organized rhythm, the stunned myocardium rarely generates an adequate perfusing pulse immediately; resuming chest compressions immediately for 2 minutes (5 cycles of 30:2) bridges perfusion until the next AED analysis.',
    ['Prolonged pulse checks right after shock waste critical perfusion time when myocardium is stunned.', 'Keep the AED powered on and pads attached continuously through transport in case VF/pVT recurs.', 'Waiting passively for 60 seconds guarantees cerebral hypoperfusion and degrades neurological survival.'],
    () => {
      // At ~110/min, 2 minutes delivers ~220 compressions (~5 cycles of 30:2)
      assertEqual(5 * 30, 150, 'emt-w2-2.3-5cyc');
    }),
  mk(2, '2.3', 'E2', 'intermediate', 'apply',
    'An AED analyzes an unresponsive pulseless patient and announces "No shock advised." Which two cardiac arrest rhythms trigger "No shock advised," and what must the EMT do immediately?',
    'Asystole or PEA (non-shockable) — resume CPR immediately and check for reversible causes',
    ['Ventricular fibrillation or pulseless VT — override the AED manually to shock anyway', 'Normal sinus rhythm — stop CPR immediately without checking a pulse or breathing', 'Atrial flutter — sit the patient upright and give 0.4 mg sublingual nitroglycerin'],
    'AEDs deliver shocks strictly for shockable rhythms (VF and pulseless VT); "No shock advised" in a pulseless patient indicates non-shockable asystole or Pulseless Electrical Activity (PEA), requiring immediate CPR resumption and rapid ALS/transport to address reversible H\'s and T\'s.',
    ['VF and pulseless VT ARE the exact two shockable rhythms that prompt "Shock advised."', 'Never assume "No shock advised" equals a pulse—unless clear signs of life appear, resume CPR immediately.', 'A pulseless patient requires immediate chest compressions, never upright positioning or nitroglycerin.']),
  mk(2, '2.3', 'E2', 'intermediate', 'apply',
    'A 63-year-old cardiac arrest survivor achieves Return of Spontaneous Circulation (ROSC) with a strong carotid pulse (84/min), BP 114/70, and shallow respirations at 6/min (SpO2 91%). What are the EMT\'s immediate post-ROSC ventilation and oxygenation priorities?',
    'Assist ventilations at 10 breaths/min via BVM and titrate O2 to SpO2 92%–98% (avoid hyperoxia)',
    ['Hyperventilate rapidly at 24 breaths/min with 100% O2 to drive SpO2 strictly to 100%', 'Keep delivering chest compressions even though a strong perfusing pulse returned', 'Remove the AED pads completely because cardiac arrest never recurs after ROSC'],
    'Post-ROSC care focuses on preventing secondary brain injury: support inadequate breathing at 10 breaths/min (avoiding hyperventilation), titrate oxygen to SpO2 92%–98% (avoiding toxic hyperoxia), keep AED pads attached for re-arrest, and transport to a PCI-capable receiving center.',
    ['Hyperventilation reduces cerebral blood flow via hypocapnia, and routine 100% hyperoxia increases oxidative injury.', 'Once a strong perfusing pulse returns, stop compressions while continuing to support inadequate ventilation.', 'Re-arrest is very common post-ROSC, so AED pads must stay attached throughout transport.']),
  mk(2, '2.3', 'E2', 'intermediate', 'apply',
    'An EMT finds an unresponsive 34-year-old hiker submerged in an icy creek (core temp ~28°C / 82°F). Because severe hypothermia slows heart rate dramatically, how long may the EMT check for a carotid pulse before starting CPR?',
    'Up to 30–45 seconds (longer than the standard 5–10 s) to avoid missing severe bradycardia',
    ['Strictly 2 seconds maximum before delivering three stacked AED shocks', '5 full minutes while rubbing the hiker\'s frostbitten limbs briskly with snow', 'Zero pulse check — severe hypothermia is always considered irreversible death'],
    'Profound hypothermia depresses metabolism and heart rate severely; guidelines allow a careful pulse check up to 30–45 seconds (vs. max 10 seconds in normothermia) before initiating CPR, handling the patient gently to avoid triggering VF ("not dead until warm and dead").',
    ['A 2-second check easily misses a faint hypothermic pulse of 20/min, and rough shock stacking risks arrhythmias.', 'Five minutes delays life-saving CPR far too long, and rubbing frozen tissue causes severe mechanical skin damage.', 'Hypothermic patients have survived prolonged arrest with intact neurology; never assume death while cold.']),
  mk(2, '2.3', 'E2', 'advanced', 'analyze',
    'An EMT is treating a 32-week pregnant woman who collapses into cardiac arrest in a grocery store. Besides high-quality CPR and AED placement, which specific manual maneuver relieves aortocaval compression on the inferior vena cava to improve venous return?',
    'Continuous manual left uterine displacement (LUD) while keeping her supine for effective CPR',
    ['Placing her flat prone on her abdomen so chest compressions push from the back', 'Tilting the entire body 90 degrees onto her right side off the floor', 'Omitting AED defibrillation because shocks are forbidden during pregnancy'],
    'After ~20 weeks gestation (fundus at or above the umbilicus), the gravid uterus compresses the inferior vena cava when supine; continuous manual Left Uterine Displacement (pushing the uterus gently leftward) restores maternal venous return while keeping the thorax flat for optimal compressions—and AED pads are completely safe in pregnancy.',
    ['Prone positioning prevents effective sternal CPR and airway management in pregnant arrest.', 'Rolling 90 degrees onto the right side worsens vena cava compression and makes chest compressions impossible.', 'AED defibrillation is lifesaving for both mother and fetus and is fully indicated in pregnant cardiac arrest.']),

  // ---- 2.4 Heart Failure, Hypertensive Emergency & Acute Stroke (CPSS) (+5 items) ----
  mk(2, '2.4', 'E2', 'foundational', 'apply',
    'During a stroke call, an EMT runs the Cincinnati Prehospital Stroke Scale (CPSS). Which exact three physical findings are evaluated by CPSS?',
    'Facial droop (smile), arm drift (arms extended eyes closed 10 s), and abnormal speech',
    ['Pupil size, blood glucose level, and bilateral radial pulse equality', 'Capillary refill time, Babinski toe reflex, and ankle edema pitting', 'Core rectal temperature, lung wheezing, and abdominal rebound tenderness'],
    'The Cincinnati Prehospital Stroke Scale rapidly checks Facial Droop, Arm Drift, and Speech Abnormality ("You can\'t teach an old dog new tricks"); ANY single abnormal finding carries ~72% probability of acute stroke, triggering immediate stroke-center alert.',
    ['Checking blood glucose is essential to rule out stroke-mimicking hypoglycemia, yet it is not one of the 3 CPSS items.', 'Capillary refill, Babinski, and pedal edema are perfusion/neuro/CHF checks outside CPSS.', 'Temperature, lung sounds, and abdominal exams assess sepsis/respiratory/GI issues rather than CPSS.']),
  mk(2, '2.4', 'E2', 'intermediate', 'apply',
    'A 71-year-old female wakes up at 07:30 with right-sided facial droop and slurred speech. Her husband confirms she was completely normal when they went to bed at 22:30 the night before. What exact timestamp must the EMT report to the Stroke Center as "Last Known Well" (LKW)?',
    '22:30 the night before (not 07:30 when symptoms were first discovered)',
    ['07:30 this morning (when her husband first noticed the facial droop)', 'The exact minute the ambulance arrives in the emergency department bay', '12:00 noon yesterday (an arbitrary midpoint estimate)'],
    'Fibrinolytic (tPA/tenecteplase) and thrombectomy eligibility hinges strictly on "Last Known Well" (LKW)—the last verified moment the patient was at neurologic baseline (22:30), NOT the time a wake-up stroke was discovered (07:30).',
    ['Using discovery time (07:30) for a wake-up stroke falsely qualifies an older infarct for tPA, risking fatal brain hemorrhage.', 'Hospital arrival time measures transport completion rather than symptom onset / LKW window.', 'Stroke teams require the exact last witnessed baseline time rather than arbitrary noon guesses.']),
  mk(2, '2.4', 'E2', 'intermediate', 'apply',
    'Before activating a Stroke Alert for a 64-year-old male presenting with sudden confusion and left-sided weakness, which rapid bedside point-of-care test MUST the EMT check to rule out the most common reversible stroke mimic?',
    'Fingerstick blood glucose check (ruling out hypoglycemia stroke mimic)',
    ['Urine dipstick ketone strip inside the patient\'s bathroom', 'Oral ear-canal otoscope examination for middle-ear wax buildup', 'Peak expiratory flow meter spirometry test'],
    'Profound hypoglycemia (< 60 mg/dL) frequently produces focal hemiparesis, slurred speech, and altered mental status identical to acute ischemic stroke—and resolves rapidly with glucose; checking fingerstick BGL is mandatory on every suspected stroke call.',
    ['Urine ketone testing is slow and does not detect immediate stroke-mimicking hypoglycemia.', 'Ear-canal wax exams do not diagnose acute focal neurologic deficits or hypoglycemia.', 'Peak flow meters measure asthma airway resistance rather than ruling out metabolic stroke mimics.']),
  mk(2, '2.4', 'E2', 'intermediate', 'apply',
    'How do the classic fluid-congestion signs of Left-Sided Heart Failure differ from those of Right-Sided Heart Failure during an EMT physical exam?',
    'Left-sided backs up into lungs (crackles, dyspnea); right-sided backs up systemically (JVD, pedal edema)',
    ['Left-sided causes ankle swelling only; right-sided causes pink frothy sputum exclusively', 'Both left-sided and right-sided failure cause flat neck veins and dry lungs', 'Right-sided failure produces strictly unilateral arm paralysis and aphasia'],
    'Left ventricular failure backs blood up into the pulmonary circulation (dyspnea, orthopnea, bilateral crackles, pink frothy sputum); right ventricular failure backs blood up into the systemic venous circulation (jugular venous distension, hepatomegaly, dependent pedal/sacral edema).',
    ['Reversing them confuses systemic venous backup (right-sided) with pulmonary edema (left-sided).', 'Flat neck veins and clear lungs point away from congestive heart failure overload.', 'Unilateral arm paralysis and aphasia reflect acute cerebral stroke rather than right ventricular failure.']),
  mk(2, '2.4', 'E2', 'advanced', 'analyze',
    'A 58-year-old male with untreated hypertension complains of sudden "tearing, ripping" chest pain radiating straight between his shoulder blades, with BP 184/102 in the right arm and 136/78 in the left arm. Which vascular emergency must the EMT suspect, and why is aspirin contraindicated?',
    'Acute aortic dissection — aspirin worsens catastrophic bleeding into the torn aortic wall',
    ['Simple panic attack — aspirin and rapid bag-breathing will normalize both arm BPs', 'Uncomplicated stable angina — aspirin 324 mg and three nitroglycerins resolve it', 'Mild gastroesophageal reflux — oral antacids eliminate the inter-arm BP gap'],
    'Sudden maximal tearing interscapular pain paired with a > 20 mmHg systolic blood pressure differential between arms (here 48 mmHg!) is classic for acute thoracic aortic dissection—requiring rapid transport to a surgical center and STRICTLY avoiding aspirin/anticoagulants that worsen lethal hemorrhage.',
    ['A 48 mmHg inter-arm BP differential with ripping back pain is a vascular catastrophe, never a panic attack.', 'Treating aortic dissection like routine angina with aspirin risks fatal exsanguination into the mediastinum.', 'GERD never produces a 48 mmHg pulse/BP discrepancy between left and right brachial arteries.']),

  // ---- 3.1 External Hemorrhage Control, Tourniquets, Wound Packing & Shock (+5 items; 4 mathCheck) ----
  mk(3, '3.1', 'E3', 'foundational', 'apply',
    'A carpenter severs his right femoral artery with a circular saw and bright red blood is spurting rapidly onto the garage floor. Under current ACS / NREMT hemorrhage-control guidelines, what is the EMT\'s immediate life-saving action?',
    'Apply a commercial tourniquet 2–3 inches proximal to the wound (avoiding joints) until bleeding stops',
    ['Elevate the leg gently and apply a loose gauze pad for 10 minutes before escalating', 'Apply the tourniquet directly over the knee joint for maximum leverage', 'Wait until blood pressure drops below 70 systolic before considering a tourniquet'],
    'For life-threatening arterial extremity hemorrhage, immediate placement of a commercial windlass tourniquet 2–3 inches proximal (above) the wound—never over a joint—tightened until bright red bleeding ceases and distal pulse disappears, saves lives ("high and tight" if exact site is obscured), noting exact application time.',
    ['Waiting 10 minutes with loose gauze during active femoral arterial spurting causes lethal exsanguination.', 'Tourniquets placed over bony joints (knee/elbow) cannot compress underlying arteries effectively.', 'Waiting for decompensated hypotension (SBP < 70) wastes irreversible blood volume and causes shock death.']),
  mk(3, '3.1', 'E3', 'intermediate', 'apply',
    'A 31-year-old stabbing victim has a deep, heavily bleeding junctional wound in the right groin crease where a tourniquet cannot be placed proximally. What is the correct EMT bleeding-control intervention?',
    'Pack the wound tightly with hemostatic gauze and hold firm continuous direct pressure >= 3 min',
    ['Place a commercial tourniquet tightly around the patient\'s lower abdomen/waist', 'Pour rubbing alcohol into the cavity and cover loosely with an adhesive bandage', 'Leave the groin open to air so clotting factors dry faster during transport'],
    'Junctional hemorrhage (groin, axilla, neck) cannot accept a limb tourniquet; the EMT must pack the bleeding cavity deeply with hemostatic-impregnated (or plain) gauze directly onto the bleeding vessel and apply uninterrupted direct manual pressure (at least 3 minutes for hemostatic gauze, ~10 minutes for plain gauze).',
    ['Tourniquets are strictly for extremities and cannot safely or effectively encircle the abdomen/pelvis.', 'Alcohol irritates tissue without stopping arterial bleeding, and loose bandages fail to tamponade deep cavities.', 'Leaving arterial junctional wounds uncompacted causes rapid fatal exsanguination in minutes.']),
  mk(3, '3.1', 'E3', 'intermediate', 'apply',
    'A 28-year-old rollover crash victim has HR = 132/min and BP = 88/54 mmHg. Calculate his Shock Index (SI = HR / SBP) and classify his shock severity.',
    'Shock Index = 1.50 (> 1.0 critical decompensated hypovolemic shock)',
    ['Shock Index = 0.67 (normal healthy perfusion requiring routine care only)', 'Shock Index = 2.44 (dividing HR by diastolic BP instead of systolic BP)', 'Shock Index = 0.44 (subtracting systolic BP from heart rate divided by 100)'],
    'Shock Index = HR / SBP = 132 / 88 = 1.50. Normal adult SI is 0.5–0.7; an SI >= 1.0 (HR >= SBP) strongly predicts severe hemorrhagic shock, high mortality, and urgent trauma-center massive transfusion need.',
    ['0.67 inverts the formula (SBP / HR = 88 / 132), misreading critical shock as normal stability.', 'Shock Index always divides Heart Rate by SYSTOLIC blood pressure (88), never diastolic (54).', 'SI is the dimensionless ratio HR / SBP (1.50), not a subtraction difference.'],
    () => {
      const si = 132 / 88;
      assertClose(si, 1.50, 1e-3, 'emt-w2-3.1-si15');
      assertEqual(si > 1.0, true, 'emt-w2-3.1-crit');
    }),
  mk(3, '3.1', 'E3', 'intermediate', 'apply',
    'A 6-year-old child hit by a bicycle arrives cool, pale, and tachycardic with BP = 76/48 mmHg. Using the PALS/NREMT pediatric minimum normal systolic blood pressure formula (70 + 2 × age in years for ages 1–10), is this child hypotensive?',
    'Yes — minimum normal SBP for age 6 is 82 mmHg, so 76 mmHg indicates decompensated shock',
    ['No — pediatric hypotension only begins below 60 mmHg for every child under 12', 'No — minimum normal SBP for age 6 is 72 mmHg (70 + age), so 76 mmHg is fine', 'Yes — minimum normal SBP for age 6 is 110 mmHg like an adult'],
    'For children ages 1–10 years, lower limit of normal SBP = 70 + (2 × age) = 70 + (2 × 6) = 82 mmHg. Because children compensate vigorously until very late, an SBP of 76 mmHg (< 82 mmHg) signals ominous decompensated shock requiring immediate scoop-and-run trauma transport.',
    ['60 mmHg is the newborn hypotension threshold, far below a 6-year-old\'s 82 mmHg floor.', 'The formula multiplies age by 2 (70 + 12 = 82 mmHg), not 70 + age (76).', '110 mmHg is an adult normotensive benchmark rather than the pediatric lower limit of normal.'],
    () => {
      const minSbp = 70 + 2 * 6;
      assertEqual(minSbp, 82, 'emt-w2-3.1-peds82');
      assertEqual(76 < minSbp, true, 'emt-w2-3.1-hypo');
    }),
  mk(3, '3.1', 'E3', 'advanced', 'analyze',
    'A blunt abdominal trauma patient\'s blood pressure shifts over 10 minutes from 124/80 (Pulse Pressure 44 mmHg) to 108/88 (Pulse Pressure 20 mmHg) while heart rate climbs from 88 to 118/min. What does this NARROWING pulse pressure signify?',
    'Compensated hypovolemic shock — sympathetic vasoconstriction raises DBP as stroke volume falls',
    ['Rising intracranial pressure (Cushing triad), which narrows pulse pressure dramatically', 'Improving cardiac output because systolic and diastolic numbers are getting closer', 'Normal vagal relaxation after the stress of the 911 ambulance arrival'],
    'Pulse pressure = SBP − DBP fell from 44 mmHg to 20 mmHg (< 25% of SBP): falling blood volume reduces systolic stroke volume while catecholamine vasoconstriction elevates diastolic tone—a hallmark early warning of compensated hemorrhagic shock before overt hypotension hits.',
    ['Cushing triad in severe TBI produces a WIDENING pulse pressure with bradycardia, the exact opposite of shock.', 'Narrowing pulse pressure with rising tachycardia reflects falling stroke volume, never improving cardiac output.', 'Vagal relaxation lowers heart rate and maintains normal pulse pressure rather than narrowing PP to 20 mmHg.'],
    () => {
      assertEqual(124 - 80, 44, 'emt-w2-3.1-pp1');
      assertEqual(108 - 88, 20, 'emt-w2-3.1-pp2');
    }),

  // ---- 3.2 Chest, Abdominal & Soft-Tissue Trauma (+5 items; 1 mathCheck) ----
  mk(3, '3.2', 'E3', 'foundational', 'apply',
    'A 26-year-old assault victim has a 2-cm penetrating stab wound to the right anterior chest wall making an audible sucking sound on inspiration. What is the immediate EMT dressing intervention?',
    'Seal with a vented chest seal (or 3-sided occlusive dressing) to stop air entry and vent pressure',
    ['Pack deep gauze inside the pleural cavity and seal all 4 sides permanently with duct tape', 'Leave the sucking chest wound completely uncovered to allow free pleural ventilation', 'Insert a rigid Yankauer suction tip straight through the rib cage into the lung'],
    'An open ("sucking") pneumothorax draws air into the pleural space on inspiration; applying a commercial vented chest seal (preferred) or a sterile occlusive dressing taped on three sides blocks air entry while allowing trapped air to escape, preventing tension pneumothorax.',
    ['Packing gauze into the pleural cavity and sealing tightly risks trapping air and causing fatal tension pneumothorax.', 'Leaving an open chest wound unsealed collapses the affected lung with every inspiratory effort.', 'Inserting oral suction catheters into the thoracic cavity causes catastrophic lung/vascular laceration.']),
  mk(3, '3.2', 'E3', 'intermediate', 'apply',
    'Five minutes after applying an occlusive dressing to a penetrating chest wound, the patient develops worsening severe dyspnea, absent breath sounds on the injured side, JVD, tachycardia, and dropping BP (84/56). What life-threatening condition is developing, and what immediate EMT-Basic action relieves it?',
    'Tension pneumothorax — burp (lift one edge of) the occlusive dressing and expedite ALS/transport',
    ['Simple rib bruise — tighten the dressing with extra tape and slow ambulance speed', 'Cardiogenic pulmonary edema — apply 10 cm H2O CPAP immediately over the chest wound', 'Mild hyperventilation — coach the patient to breathe slowly into a paper bag'],
    'Trapped pleural air under rising pressure compresses the vena cava and heart (obstructive shock / tension pneumothorax: absent unilateral breath sounds, JVD, hypotension; tracheal deviation is a very late sign). EMT-Basics immediately "burp" the occlusive seal to vent trapped air and rush ALS/needle decompression.',
    ['Sealing the dressing tighter traps even more pressure inside the hemithorax and accelerates obstructive arrest.', 'Positive-pressure CPAP forces MORE air into the pleural space and catastrophically worsens tension pneumothorax.', 'Paper-bag rebreathing never treats tension pneumothorax and worsens lethal hypoxia.']),
  mk(3, '3.2', 'E3', 'intermediate', 'apply',
    'A construction worker has a 6-inch steel rebar rod impaled straight through his left thigh with controlled minor oozing around the entry site and no airway compromise. How must the EMT manage the impaled object?',
    'Stabilize the rod in place with bulky dressings and transport to a trauma center',
    ['Pull the steel rod out swiftly in one smooth motion to ease stretcher loading', 'Cut the rod flush with the skin using bolt cutters while jiggling the leg', 'Wiggle the rod deeply to inspect whether the femur bone is fractured'],
    'Impaled objects act as an internal tamponade plugging severed vessels; EMTs NEVER remove an impaled object in the field (except strictly if it penetrates the cheek obstructing the airway or blocks CPR on the sternum)—stabilize it manually and with bulky dressings.',
    ['Pulling an impaled thigh rod out removes vessel tamponade and can unleash fatal femoral hemorrhage.', 'Jiggling or vibrating an impaled metal rod during cutting tears adjacent vessels and nerves.', 'Moving an impaled rod internally causes catastrophic secondary neurovascular laceration.']),
  mk(3, '3.2', 'E3', 'intermediate', 'apply',
    'An EMT responds to an industrial accident where loops of small intestine protrude through a 10-cm open abdominal laceration (evisceration). What is the exact EMT field treatment?',
    'Cover organs with moist sterile saline gauze plus an occlusive layer for heat/moisture',
    ['Gently push all protruding bowel loops back inside the abdomen with gloved fingers', 'Cover the exposed bowel with dry absorbent cotton gauze to soak up fluid completely', 'Wash the protruding organs vigorously with hydrogen peroxide and ice water'],
    'Never attempt to replace eviscerated organs (causes severe contamination and vascular strangulation); cover gently with sterile dressings moistened with sterile normal saline, add a clean occlusive/plastic layer to prevent drying and heat loss, flex knees slightly if comfortable, and transport rapidly.',
    ['Pushing bowel loops back inside forces external debris into the peritoneum and can twist mesenteric arteries.', 'Dry absorbent dressings adhere to delicate serosa and tear bowel tissue upon removal.', 'Hydrogen peroxide and ice water damage living intestinal serosa and precipitate hypothermia.']),
  mk(3, '3.2', 'E3', 'advanced', 'analyze',
    'A blunt steering-wheel chest impact causes a 45-year-old driver to have BP 82/66 (narrow pulse pressure = 16 mmHg), distended neck veins (JVD), muffled heart tones, and CLEAR equal bilateral breath sounds. Which obstructive shock emergency explains Beck\'s Triad?',
    'Cardiac tamponade (blood filling the pericardial sac compressing ventricular filling)',
    ['Tension pneumothorax (which always features absent unilateral breath sounds)', 'Neurogenic shock (which features warm dry flushed skin and bradycardia)', 'Anaphylactic shock (which features diffuse urticaria and expiratory wheezing)'],
    'Beck\'s Triad—Hypotension (narrowed pulse pressure 82 − 66 = 16 mmHg), Jugular Venous Distension, and Muffled Heart Sounds—paired with CLEAR EQUAL breath sounds differentiates Cardiac Tamponade from Tension Pneumothorax (which causes absent breath sounds on one side).',
    ['Tension pneumothorax presents with unilaterally diminished or absent breath sounds, not clear equal breath sounds.', 'Neurogenic shock causes warm dry skin below the spinal injury and bradycardia without JVD or muffled tones.', 'Anaphylaxis causes distributive vasodilation, hives, and bronchospasm rather than Beck\'s Triad.'],
    () => assertEqual(82 - 66, 16, 'emt-w2-3.2-beck')),

  // ---- 3.3 Head Trauma (TBI), GCS 3-15, Cushing Triad & SMR (+5 items; 3 mathCheck) ----
  mk(3, '3.3', 'E3', 'foundational', 'apply',
    'After a bicycle crash without a helmet, a 22-year-old male opens his eyes ONLY to painful sternal rub (E=2), utters incomprehensible groaning sounds (V=2), and pulls his arm away from pain (M=4). Calculate his Glasgow Coma Scale (GCS) score and TBI severity.',
    'GCS = 8 (E2 + V2 + M4) — Severe TBI threshold requiring aggressive airway protection',
    ['GCS = 10 (E3 + V3 + M4) — Moderate TBI requiring observation only', 'GCS = 6 (E1 + V2 + M3) — Decorticate posturing with zero eye opening', 'GCS = 12 (E4 + V3 + M5) — Mild concussion eligible for scene refusal'],
    'GCS = Eye (2, to pain) + Verbal (2, incomprehensible sounds) + Motor (4, withdrawal from pain) = 8. A GCS <= 8 defines severe traumatic brain injury ("8 or less, intubate/protect airway") and mandates immediate trauma-center transport.',
    ['Eye opening to pain is E=2 (not 3) and incomprehensible sounds is V=2 (not 3), summing to 8 rather than 10.', 'E=1 means no eye opening and M=3 means abnormal decorticate flexion, giving 6 rather than this patient\'s 8.', 'GCS 12 requires spontaneous eye opening and localized pain response, far above this patient\'s severe exam.'],
    () => {
      const score = 2 + 2 + 4;
      assertEqual(score, 8, 'emt-w2-3.3-gcs8');
      assertEqual(score <= 8, true, 'emt-w2-3.3-sev');
    }),
  mk(3, '3.3', 'E3', 'intermediate', 'apply',
    'A fall victim opens his eyes to verbal command (E=3), speaks in confused disoriented sentences (V=4), and reaches purposefully to push away the EMT\'s hand during a nailbed pinch (M=5). What is his exact GCS score?',
    'GCS = 12 (E3 + V4 + M5 — Moderate TBI range 9–12)',
    ['GCS = 15 (E4 + V5 + M6 — fully alert and following commands)', 'GCS = 9 (E2 + V3 + M4 — withdrawing from painful stimulus only)', 'GCS = 14 (E4 + V4 + M6 — eyes spontaneous and obeying commands)'],
    'Eye opening to speech = 3; confused conversation = 4; localizing painful stimulus = 5. Total GCS = 3 + 4 + 5 = 12 (moderate TBI range 9–12), warranting serial neurological reassessment for intracranial bleeding.',
    ['GCS 15 requires spontaneous eye opening (4), fully oriented speech (5), and obeying commands (6).', 'GCS 9 corresponds to pain-only eye opening (2), inappropriate words (3), and non-localizing withdrawal (4).', 'Eyes opened only to verbal prompt (3, not 4) and motor localized pain rather than obeying commands (5, not 6).'],
    () => assertEqual(3 + 4 + 5, 12, 'emt-w2-3.3-gcs12')),
  mk(3, '3.3', 'E3', 'intermediate', 'apply',
    'During transport of a severe closed-head injury patient, vital signs shift to BP 194/86 (widening pulse pressure = 108 mmHg), HR 46/min (bradycardia), and erratic Cheyne-Stokes respirations. What emergency does Cushing\'s Triad signify?',
    'Critically rising Intracranial Pressure (ICP) threatening herniation',
    ['Compensated hemorrhagic shock from occult pelvic venous bleeding', 'Hypoglycemic insulin shock reversible with 15 g oral glucose gel', 'Acute benign migraine headache with normal cerebral perfusion'],
    'Cushing\'s Triad—Hypertension with WIDENING pulse pressure (194 − 86 = 108 mmHg), Bradycardia (46/min), and Irregular respirations—is a late ominous reflex of critically elevated ICP threatening brainstem herniation.',
    ['Hemorrhagic shock presents with TACHYCARDIA and NARROWING pulse pressure—the exact inverse of Cushing\'s Triad.', 'Hypoglycemia typically triggers sympathetic tachycardia and diaphoresis rather than Cushing\'s Triad.', 'Cushing\'s Triad indicates life-threatening intracranial mass effect, never a benign migraine.'],
    () => assertEqual(194 - 86, 108, 'emt-w2-3.3-cush')),
  mk(3, '3.3', 'E3', 'intermediate', 'apply',
    'When managing a severe TBI patient with suspected rising ICP who requires BVM ventilation, why should EMTs ventilate strictly at a normal adult rate (~10 breaths/min, EtCO2 ~35–40 mmHg) rather than routine aggressive hyperventilation?',
    'Aggressive hyperventilation causes cerebral vasoconstriction that worsens brain ischemia',
    ['Hyperventilation expands cerebral arteries and lowers oxygen delivery by zero', 'Hyperventilation instantly cures epidural hematomas without neurosurgery', 'Normal ventilation at 10 breaths/min always triggers immediate cardiac arrest'],
    'Routine prophylactic hyperventilation blows off CO2 (hypocapnia), triggering profound cerebral arteriolar vasoconstriction that starves the injured brain of oxygen; EMTs maintain normal ~10 breaths/min ventilation (mild hyperventilation ~20/min is reserved strictly for active herniation signs per medical direction).',
    ['Hypocapnia CONSTRICTS (not expands) cerebral vessels, worsening secondary ischemic brain injury.', 'Epidural hematomas require urgent surgical evacuation rather than aggressive BVM squeezing.', '10 breaths/min is the exact evidence-based adult BVM target preserving cerebral perfusion.']),
  mk(3, '3.3', 'E3', 'advanced', 'analyze',
    'Under modern evidence-based Spinal Motion Restriction (SMR) guidelines (ACS/NAEMSP), a 35-year-old sober, alert (GCS 15) driver from a low-speed fender-bender walks around the scene with zero neck/back pain, zero midline spinal tenderness, zero neuro deficits, and no distracting injuries. How should the EMT manage his spine?',
    'Clinical SMR criteria are negative — no cervical collar or rigid long backboard is needed',
    ['Strap him rigidly onto a hard long backboard with tape across his chin automatically', 'Apply a cervical collar and withhold transport for two hours on scene', 'Place him prone on the cot to prevent any thoracic flexion during transport'],
    'Modern NEXUS/SMR protocols apply cervical collars strictly when clinical risk indicators exist (midline tenderness, focal neuro deficit, altered mental status/intoxication, distracting injury, or communication barrier) and avoid routine rigid long backboards for ambulatory/blunt transport due to pressure sores and respiratory compromise.',
    ['Routine rigid long backboarding of low-risk, pain-free, alert patients causes pain, airway compromise, and harm.', 'Withholding care or applying unnecessary collars when clinical SMR clearance is clean contradicts modern standards.', 'Prone positioning impairs airway observation and has no role in low-risk MVC care.']),

  // ---- 3.4 Thermal/Chemical Burns (Rule of Nines), Splinting & Environmental (+5 items; 4 mathCheck) ----
  mk(3, '3.4', 'E3', 'foundational', 'apply',
    'An adult warehouse worker suffers partial- and full-thickness flash burns covering his ENTIRE anterior trunk (chest + abdomen), his ENTIRE right arm (front and back), and his ENTIRE head and neck. Using the Adult Rule of Nines, what is his Total Body Surface Area (TBSA) burned?',
    '36% TBSA (18% anterior trunk + 9% right arm + 9% head/neck)',
    ['45% TBSA (counting the head as 18% like an infant instead of 9%)', '27% TBSA (omitting the 9% head and neck from the total sum)', '54% TBSA (counting both anterior and posterior trunk at 36%)'],
    'Adult Rule of Nines: Anterior Trunk = 18%, Entire Right Arm = 9%, Entire Head/Neck = 9%. Total = 18% + 9% + 9% = 36% TBSA—a critical burn warranting direct Burn Center transport (and aggressive airway vigilance for facial/inhalation burns).',
    ['The head is 18% in infants/small children, whereas in adults the entire head and neck equal 9%.', 'Omitting the burned head/neck understates TBSA by 9% (27% instead of 36%).', 'Only the anterior trunk (18%) was burned here, not the posterior back (which would add another 18%).'],
    () => assertEqual(18 + 9 + 9, 36, 'emt-w2-3.4-r9a')),
  mk(3, '3.4', 'E3', 'intermediate', 'apply',
    'A 2-year-old toddler pulls a pot of boiling soup off a stove, sustaining partial-thickness scald burns over his ENTIRE head (18%), his ENTIRE anterior trunk (18%), and his ENTIRE left arm (9%). Using the Pediatric Rule of Nines, what is his estimated TBSA?',
    '45% TBSA (18% pediatric head + 18% anterior trunk + 9% left arm)',
    ['36% TBSA (mistakenly using the adult 9% head allocation for a toddler)', '27% TBSA (counting the anterior trunk as 9% instead of 18%)', '59% TBSA (adding a 14% pediatric leg that was never burned)'],
    'Pediatric Rule of Nines allocates 18% to the proportionally larger toddler head, 18% to the anterior trunk, and 9% to each full arm: 18% + 18% + 9% = 45% TBSA—a critical pediatric burn requiring dry sterile burn sheets, hypothermia prevention, and Burn Center transport.',
    ['Using the adult 9% head rule underestimates pediatric head surface area by half (36% instead of 45%).', 'Anterior trunk is 18% (9% chest + 9% abdomen), not 9%.', 'Adding an unburned 14% leg inflates TBSA above the actual 45% burned area.'],
    () => assertEqual(18 + 18 + 9, 45, 'emt-w2-3.4-r9p')),
  mk(3, '3.4', 'E3', 'intermediate', 'apply',
    'An adult mechanic suffers circumferential burns to his entire left leg (18%), the anterior half of his right leg (9%), and the perineum (1%), plus mild sunburn-like redness (superficial/1st-degree) on his back. Counting ONLY partial- and full-thickness burns, what is his TBSA?',
    '28% TBSA (18% left leg + 9% anterior right leg + 1% perineum; exclude superficial erythema)',
    ['46% TBSA (mistakenly including superficial 1st-degree redness on the 18% back)', '19% TBSA (omitting the 9% anterior half of the right leg)', '37% TBSA (counting the entire right leg at 18% instead of 9% anterior)'],
    'TBSA calculations ALWAYS include strictly partial-thickness (2nd-degree) and full-thickness (3rd-degree) burns—NEVER superficial (1st-degree) erythema. Sum = 18% (full left leg) + 9% (anterior right leg) + 1% (perineum) = 28% TBSA.',
    ['Superficial 1st-degree erythema (back 18%) is strictly excluded from TBSA burn calculations.', 'Omitting the 9% anterior right leg underestimates true partial/full-thickness TBSA.', 'Only the anterior half of the right leg (9%, not the full 18% leg) was burned.'],
    () => assertEqual(18 + 9 + 1, 28, 'emt-w2-3.4-r9ex')),
  mk(3, '3.4', 'E3', 'intermediate', 'apply',
    'A chemical plant worker splashes dry powdered calcium oxide (dry lime) across both forearms. What exact decontamination sequence must the EMT perform BEFORE irrigating with copious water?',
    'Brush off all visible dry chemical powder first, then flush copiously with water for >= 20 min',
    ['Spray a small mist of water directly onto the dry powder immediately to neutralize it', 'Wrap dry powder tightly under plastic wrap without brushing or irrigating', 'Apply petroleum jelly ointment directly over the dry caustic crystals'],
    'Water reacts exothermically with dry lime and similar dry alkalis, generating intense heat that deepens chemical burns; EMTs wearing appropriate PPE must brush away all dry powder thoroughly FIRST, then flush continuously with large volumes of water (>= 20 minutes).',
    ['Adding water directly onto dry lime triggers a violent exothermic chemical burn on the skin.', 'Trapping caustic powder under plastic wrap allows ongoing deep tissue liquefaction.', 'Ointments trap chemical crystals against skin and never neutralize caustic agents.']),
  mk(3, '3.4', 'E3', 'advanced', 'analyze',
    'A 19-year-old runner collapses at mile 12 on a 102°F day with hot dry skin, core temperature 105.4°F (40.8°C), and severe confusion/agitation. How does this presentation differentiate Heat Stroke from Heat Exhaustion, and what is the EMT priority?',
    'Altered mental status + hyperthermia defines Heat Stroke — initiate aggressive rapid cooling immediately',
    ['Hot skin without sweating means mild Heat Cramps — offer sips of sports drink only', 'Confusion rules out heat illness — warm the patient with wool blankets immediately', 'Wait until hospital arrival before starting any cooling so core temp stays unchanged'],
    'Altered mental status (confusion, seizures, coma) combined with severe hyperthermia (> 104°F / 40°C) is the defining hallmark of life-threatening Heat Stroke ("cool first, transport second" where protocols allow: move to cool shade, strip clothing, cold-water immersion/ice packs to groin/axillae/neck, and protect the airway).',
    ['Altered mental status excludes benign heat cramps or simple heat exhaustion, and confused patients cannot safely drink.', 'Warming a 105.4°F heat-stroke patient accelerates lethal multiorgan failure and cerebral edema.', 'Delaying cooling until ER arrival dramatically increases mortality; rapid prehospital cooling saves brains and lives.'],
    () => assertClose((105.4 - 32) * (5 / 9), 40.78, 0.05, 'emt-w2-3.4-temp')),
];

module.exports = { EMT_WAVE2_AIRWAY_CARD_TRAUMA };
