'use strict';

// Native Learning Library Chapters (5 chapters x 4 sections = 20 sections, 20 inline KCs)
// and 5 text-accessible EMS field diagrams for NREMT EMT-Basic (nremt-emt-foundation-pilot).

const { unitReferences } = require('./nremt_emt_blueprint.cjs');

const EMT_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Covers NREMT Domain 1 (Airway, Respiration, and Ventilation): upper/lower airway anatomy and hypoxia recognition, manual maneuvers/OPA/NPA/suctioning, O2 delivery devices and tank math, and BVM ventilation for respiratory emergencies.',
    objective: 'Establish patent airways, calculate oxygen cylinder duration, and deliver appropriate oxygenation or positive-pressure ventilation.',
    sections: [
      {
        heading: '1.1 Airway Anatomy, Hypoxia Signs & Ventilation vs. Respiration',
        keyTerms: ['Upper vs. Lower Airway', 'Epiglottis & Glottis', 'Ventilation vs. Respiration', 'Minute Volume (TV x RR)', 'Early vs. Late Hypoxia', 'Agonal Gasps'],
        content: 'Effective EMS airway care starts with recognizing anatomical and physiological failure early. The upper airway (nasopharynx, oropharynx, epiglottis, larynx) warms and filters air, while the lower airway (trachea, bronchi, bronchioles, alveoli) delivers gas to capillary beds. Ventilation is the physical mechanical movement of air in and out (Minute Volume = Tidal Volume x Respiratory Rate), whereas Respiration is molecular gas exchange of O2 and CO2 at alveoli and tissue cells. Early hypoxia presents with restlessness, anxiety, irritability, and tachycardia, whereas late severe hypoxia presents with cyanosis, bradycardia (especially in children!), and unresponsiveness. Agonal gasps are ineffective brainstem reflexes in cardiac arrest—NEVER adequate breathing.',
        examples: [
          'An adult breathing 8 times/minute with shallow 250 mL breaths has a dangerous Minute Volume of 2,000 mL/min (normal ~6,000 mL/min), requiring immediate BVM-assisted ventilation.',
          'Treating sudden restlessness and confusion in a trauma victim as an early sign of cerebral hypoxia prompts immediate airway and oxygenation checks.',
        ],
        nonExamples: [
          'Waiting for blue lips (cyanosis) to appear before applying oxygen misses early hypoxia and delays lifesaving care.',
          'Mistaking irregular agonal gasps in a pulseless patient for normal spontaneous breathing dangerously delays CPR.',
        ],
        misconception: 'Assuming normal pulse oximetry (SpO2) rules out carbon monoxide poisoning—standard pulse oximeters misread carboxyhemoglobin as oxygenated hemoglobin, giving falsely high SpO2 readings!',
        dataRows: [
          ['Ventilation vs. Respiration', 'Ventilation = bulk airflow (TV x RR); Respiration = O2/CO2 diffusion', 'Equating adequate chest rise with cellular perfusion'],
          ['Early vs. Late Hypoxia', 'Early = anxious/restless/tachycardia; Late = cyanosis/bradycardia', 'Waiting for cyanosis before intervening on hypoxic distress'],
          ['CO Poisoning & Agonal Gasps', 'CO gives falsely high SpO2; Agonal gasps = NOT breathing', 'Trusting 99% SpO2 on a house-fire smoke inhalation victim'],
        ],
        retrieval: [
          'What early behavioral signs alert an EMT to developing hypoxia before cyanosis appears?',
          'Why can a pulse oximeter display 98% on a patient suffering severe carbon monoxide poisoning?',
        ],
        transfer: 'Restless/agitated = think early hypoxia; agonal gasps = treat as apneic; pediatric bradycardia = treat hypoxia FIRST!',
        check: {
          prompt: 'An EMT rescues a drowsy homeowner from a basement with a malfunctioning gas furnace. The pulse oximeter reads 99% on room air despite headache and confusion. Why is that reading clinically unreliable?',
          choices: [
            'Carboxyhemoglobin fools standard oximeters',
            'Cold basement floors make adult capillary beds reflect zero red light',
            'High atmospheric nitrogen replaces oxygen inside healthy red cells',
            'Normal home furnaces emit pure medical oxygen at toxic pressures',
          ],
          answerIndex: 0,
          rationale: 'Standard two-wavelength pulse oximeters cannot distinguish carboxyhemoglobin (CO-bound) from oxyhemoglobin, displaying a falsely reassuring 98-100% reading during carbon monoxide poisoning.',
        },
      },
      {
        heading: '1.2 Manual Positioning, OPA/NPA Adjuncts & Airway Suctioning',
        keyTerms: ['Head-Tilt Chin-Lift', 'Jaw-Thrust Maneuver', 'Oropharyngeal Airway (OPA)', 'Nasopharyngeal Airway (NPA)', 'Yankauer Rigid Catheter', '15-Second Suction Limit'],
        content: 'The tongue is the most common cause of airway obstruction in unresponsive patients. Open the airway with Head-Tilt Chin-Lift for medical patients with no suspected cervical spine trauma, or Modified Jaw-Thrust whenever spinal trauma is suspected. Maintain patency with an Oropharyngeal Airway (OPA)—measured from mouth corner to earlobe/angle of jaw, strictly for unresponsive patients with NO gag reflex—or a Nasopharyngeal Airway (NPA)—measured from nostril tip to earlobe, lubricated, bevel toward septum, ideal for semiconscious patients with an intact gag reflex (avoid in severe mid-face/basilar skull trauma). Suction liquid secretions using a rigid Yankauer tip for adults, applying suction ONLY while withdrawing for at most 15 seconds in adults (10s children, 5s infants) to prevent hypoxia.',
        examples: [
          'If a patient begins gagging immediately after OPA insertion, remove the OPA right away, roll to suction if vomiting, and consider a properly sized NPA instead.',
          'For a fall-from-roof patient snoring loudly, open the airway using the Jaw-Thrust maneuver while maintaining manual cervical spine stabilization.',
        ],
        nonExamples: [
          'Applying vacuum suction continuously while inserting the catheter deep into the pharynx traumatizes mucosa and wastes precious oxygenation seconds.',
          'Forcing an OPA into a drowsy hypoglycemic patient who still has an intact gag reflex risks triggering vomiting and aspiration.',
        ],
        misconception: 'Assuming an NPA can never be used on any head-injured patient—NPAs are contraindicated specifically in severe mid-face fractures or signs of basilar skull fracture (clear CSF rhinorrhea, Battle sign, raccoon eyes).',
        dataRows: [
          ['Head-Tilt vs. Jaw-Thrust', 'Head-Tilt = medical; Jaw-Thrust = suspected spinal trauma', 'Performing Head-Tilt Chin-Lift on a suspected diving neck injury'],
          ['OPA vs. NPA', 'OPA = unresponsive, NO gag; NPA = intact gag, bevel to septum', 'Inserting an OPA in a semiconscious patient with a gag reflex'],
          ['Suctioning Limits', 'Suction ONLY on withdrawal; max 15s adult / 10s child / 5s infant', 'Suctioning continuously for 30 seconds causing severe hypoxia'],
        ],
        retrieval: [
          'How do you size an OPA versus an NPA accurately before insertion?',
          'What are the maximum single-pass suction durations for adults, children, and infants?',
        ],
        transfer: 'No gag = OPA (corner of mouth to earlobe); intact gag = NPA (nostril to earlobe); suction ONLY on withdrawal <= 15s adult!',
        check: {
          prompt: 'A semiconscious diabetic patient with snoring respirations reacts with a strong gag reflex when an EMT attempts oral adjunct placement. Which airway tool should the EMT insert instead?',
          choices: [
            'Nasopharyngeal tube (NPA)',
            'Larger rigid plastic oral airway rotated upside down past the palate',
            'Continuous 45-second deep tracheal suctioning while inserting the tip',
            'Immediate blind finger sweep across the back of the posterior pharynx',
          ],
          answerIndex: 0,
          rationale: 'A lubricated Nasopharyngeal Airway (NPA) is well tolerated by semiconscious patients with an intact gag reflex where an OPA would provoke vomiting and aspiration.',
        },
      },
      {
        heading: '1.3 Oxygen Delivery Devices, SpO2 Targets & O2 Tank Duration Math',
        keyTerms: ['Nasal Cannula (1-6 LPM)', 'Non-Rebreather Mask (10-15 LPM)', 'SpO2 Target (94-99% vs. COPD 88-92%)', 'Safe Residual Pressure (200 PSI)', 'Cylinder Factor (D=0.16, E=0.28, M=1.56)', 'O2 Duration Formula'],
        content: 'Match oxygen delivery devices precisely to clinical severity: Nasal Cannula delivers 24–44% FiO2 at 1–6 LPM for mild hypoxia (target SpO2 94–99% for most patients; 88–92% for chronic COPD retainers); Non-Rebreather Mask (NRB) delivers up to ~90% FiO2 at 10–15 LPM (always pre-inflate the reservoir bag before applying!); and Bag-Valve-Mask (BVM) with 15 LPM O2 delivers nearly 100% FiO2 for apneic or inadequately breathing patients. Compute safe usable oxygen cylinder duration in minutes using: Duration = ((Gauge PSI - 200) x Tank Factor) / Flow Rate (LPM), where 200 PSI is the mandatory safe residual pressure and standard cylinder factors are D = 0.16, E = 0.28, and M = 1.56.',
        examples: [
          'A portable D-tank (factor 0.16) at 1,700 PSI flowing at 12 LPM on a Non-Rebreather lasts ((1,700 - 200) x 0.16) / 12 = (1,500 x 0.16) / 12 = 240 / 12 = 20 minutes.',
          'Before placing a Non-Rebreather Mask on a dyspneic trauma patient, set flow to 15 LPM and press a gloved thumb over the inner valve to inflate the reservoir bag fully.',
        ],
        nonExamples: [
          'Running a Non-Rebreather Mask at 4 LPM collapses the reservoir bag and causes dangerous CO2 rebreathing and suffocation.',
          'Forgetting to subtract the 200 PSI safe residual pressure overestimates remaining cylinder time and risks running dry mid-transport.',
        ],
        misconception: 'Withholding needed high-flow oxygen from a severely hypoxic COPD patient out of fear of "hypoxic drive"—NEVER withhold oxygen from a patient in severe respiratory distress; simply titrate to 88–92% once stable.',
        dataRows: [
          ['Device Flow & FiO2', 'NC = 1-6 LPM (24-44%); NRB = 10-15 LPM (~90%); BVM = 15 LPM', 'Running an NRB below 10 LPM or without pre-inflating the bag'],
          ['O2 Tank Duration', 'Minutes = ((PSI - 200) x Factor) / LPM  [D=0.16, E=0.28, M=1.56]', 'Forgetting to subtract 200 PSI safe residual pressure'],
          ['SpO2 Titration', 'Standard target 94-99%; chronic COPD target 88-92%', 'Withholding O2 from a severely hypoxic cyanotic COPD patient'],
        ],
        retrieval: [
          'How many safe minutes remain in an E-cylinder (factor 0.28) at 1,200 PSI flowing at 10 LPM?',
          'Why must the NRB reservoir bag be pre-inflated before placing the mask on the patient\'s face?',
        ],
        transfer: 'Memorize ((PSI - 200) x Factor) / LPM with D=0.16, E=0.28, M=1.56; NRB needs 10-15 LPM; BVM needs 15 LPM.',
        check: {
          prompt: 'A portable D-size medical cylinder (factor 0.16) reads 1,450 PSI and supplies a Non-Rebreather Mask at 10 LPM. Accounting for the 200 PSI safe residual floor, how many usable minutes remain?',
          choices: [
            '20 minutes',
            '23.2 minutes computed without subtracting the 200 PSI safety buffer',
            '35 minutes computed using the larger E-cylinder factor 0.28',
            '12.5 minutes computed by dividing remaining PSI directly by 100',
          ],
          answerIndex: 0,
          rationale: 'Applying ((PSI - 200) x 0.16) / LPM gives ((1,450 - 200) x 0.16) / 10 = (1,250 x 0.16) / 10 = 200 / 10 = 20 usable minutes.',
        },
      },
      {
        heading: '1.4 Airway Obstruction, Asthma/COPD/CHF & BVM Ventilation',
        keyTerms: ['Complete vs. Partial Obstruction', 'Abdominal Thrusts (Heimlich)', 'Two-Rescuer BVM EC-Clamp', 'Gastric Distention Prevention', 'Wheezing vs. Crackles vs. Stridor', 'CPAP Indications'],
        content: 'Distinguish adventitious breath sounds rapidly: Stridor (harsh upper-airway inspiratory crowing -> croup, epiglottitis, foreign body), Wheezing (high-pitched lower-airway bronchospasm -> asthma, anaphylaxis, COPD), and Crackles/Rales (wet bubbling fluid in alveoli -> CHF pulmonary edema). For a conscious choking adult who cannot cough or speak (severe complete obstruction), deliver abdominal thrusts (chest thrusts if pregnant or severely obese); if unresponsive, start CPR immediately and inspect the mouth before each breath (never blind finger sweeps!). When assisting ventilation with a BVM, use TWO rescuers whenever possible (two-hand EC mask seal), squeeze smoothly over 1 second JUST until visible chest rise (avoiding excessive volume/rate that causes gastric distention and drops venous return), delivering 1 breath every 6 seconds (10/min) in adults or every 2–3 seconds (20–30/min) in children/infants with a pulse. CPAP helps alert, spontaneously breathing CHF/COPD patients with SBP >= 90 mmHg.',
        examples: [
          'An alert 72-year-old CHF patient sitting upright with pink frothy sputum, diffuse bilateral crackles, SpO2 85%, and BP 158/94 is an ideal candidate for CPAP.',
          'Squeezing a BVM too forcefully and rapidly inflates the stomach (gastric distention), provoking vomiting, aspiration, and reduced cardiac preload.',
        ],
        nonExamples: [
          'Applying CPAP to an unresponsive or hypotensive (BP 76/48) patient violates strict CPAP contraindications (requires alert patient able to protect airway and adequate blood pressure).',
          'Performing abdominal thrusts on a conscious choking victim who is coughing forcefully interferes with their natural clearing reflex—encourage coughing instead.',
        ],
        misconception: 'Thinking faster, bigger BVM squeezes help hypoxic patients recover faster, when hyperventilation raises intrathoracic pressure, crushes venous return to the heart, and worsens survival!',
        dataRows: [
          ['Breath Sounds', 'Stridor=upper; Wheezes=asthma/COPD; Crackles=CHF pulmonary edema', 'Giving CPAP to an apneic or hypotensive (SBP < 90) patient'],
          ['BVM Rescue Rates', 'Adult: 1 breath / 6s (10/min); Peds: 1 breath / 2-3s (20-30/min)', 'Squeezing BVM rapidly -> gastric distention & low preload'],
          ['Choking Protocol', 'Forceful cough = encourage; silent = thrusts; unresponsive = CPR', 'Performing blind finger sweeps inside an unresponsive airway'],
        ],
        retrieval: [
          'What three breath sounds differentiate upper-airway obstruction, asthma bronchospasm, and CHF pulmonary edema?',
          'Why must EMTs squeeze the BVM gently over 1 second just until visible chest rise?',
        ],
        transfer: 'Visible chest rise over 1s prevents gastric distention; Stridor=upper, Wheeze=bronchospasm, Crackles=pulmonary edema; CPAP requires alert + SBP >= 90!',
        check: {
          prompt: 'Which abnormal lung sound heard on auscultation most characteristically signals fluid-filled alveoli in left-sided congestive heart failure (pulmonary edema)?',
          choices: [
            'Bilateral wet crackles (rales)',
            'High-pitched harsh inspiratory stridor arising from laryngeal swelling',
            'Musical expiratory wheezing isolated to acute pediatric allergic asthma',
            'Completely silent absent sounds on one side with tracheal deviation',
          ],
          answerIndex: 0,
          rationale: 'Bilateral wet crackles (rales), especially in lung bases alongside orthopnea and pink frothy sputum, classically signal alveolar fluid accumulation from left-sided CHF pulmonary edema.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Covers NREMT Domain 2 (Cardiology and Resuscitation): Acute Coronary Syndrome with aspirin/nitroglycerin protocols, AHA BLS CPR ratios and AED operations, cardiac arrest post-ROSC care, and heart failure/hypertensive/stroke triage.',
    objective: 'Manage acute coronary syndromes, execute high-quality AHA BLS resuscitation, and rapidly identify stroke and cardiovascular emergencies.',
    sections: [
      {
        heading: '2.1 Acute Coronary Syndrome (ACS), Aspirin & Nitroglycerin Rules',
        keyTerms: ['Acute Coronary Syndrome (ACS)', 'Angina vs. AMI', 'Aspirin (162-324 mg Chewable)', 'Nitroglycerin (0.4 mg SL)', 'ED-Drug Contraindication (24-48h)', 'Right-Ventricular / SBP < 100 Caution'],
        content: 'Acute Coronary Syndrome spans unstable angina and Acute Myocardial Infarction (AMI), presenting classically with substernal chest pressure radiating to the jaw/left arm, diaphoresis, nausea, and dyspnea—though women, older adults, and diabetic patients frequently present atypically (fatigue, epigastric pain, syncope). EMTs administer Chewable Aspirin (162–324 mg total, chewed for rapid antiplatelet absorption) unless allergic or experiencing active GI bleeding. Assist with prescribed Sublingual Nitroglycerin (0.4 mg tablet or spray, every 5 min up to 3 doses max) ONLY after verifying: (1) patient has a valid prescription and medical direction approval, (2) systolic BP >= 100 mmHg (recheck BP before EVERY dose!), and (3) NO phosphodiesterase-5 erectile-dysfunction medications (sildenafil/tadalafil/vardenafil) taken within 24–48 hours—combining nitroglycerin with ED drugs causes catastrophic refractory hypotension!',
        examples: [
          'Before assisting a second 0.4 mg nitroglycerin spray 5 minutes after the first dose, the EMT rechecks blood pressure (92/58 mmHg) and WITHHOLDS the second dose because SBP dropped below 100 mmHg.',
          'A 68-year-old diabetic woman reporting sudden unexplained nausea, weakness, and cold sweats without chest pain still warrants ACS suspicion and rapid ECG/transport.',
        ],
        nonExamples: [
          'Assisting sublingual nitroglycerin to a chest-pain patient who took tadalafil 18 hours earlier risks lethal vasodilatory shock.',
          'Giving enteric-coated aspirin to swallow whole delays antiplatelet absorption compared to chewing non-enteric 81 mg baby aspirin tablets.',
        ],
        misconception: 'Thinking nitroglycerin relieves pain strictly by numbing chest nerves—nitroglycerin is a potent VENODILATOR that reduces cardiac preload and myocardial oxygen demand (while dropping blood pressure).',
        dataRows: [
          ['Aspirin (Antiplatelet)', '162-324 mg chewed; hold for allergy or active GI bleed', 'Giving aspirin to swallow whole or to an active GI bleeder'],
          ['Nitroglycerin (0.4 mg SL)', 'Max 3 doses q5m; RECHECK BP >= 100; NO ED meds 24-48h', 'Giving nitro when SBP < 100 or after recent sildenafil/tadalafil'],
          ['Atypical ACS Presentations', 'Women, elderly & diabetics -> dyspnea, fatigue, nausea, jaw pain', 'Ruling out heart attack solely because chest pain is absent'],
        ],
        retrieval: [
          'What three mandatory safety checks must an EMT confirm before assisting sublingual nitroglycerin?',
          'Why is chewable aspirin given even when chest pain subsides after the first nitroglycerin dose?',
        ],
        transfer: 'Nitro checklist: Prescribed? SBP >= 100? No ED meds (24-48h)? Max 3 doses q5min, recheck BP before EACH dose!',
        check: {
          prompt: 'A 61-year-old male with crushing substernal pressure asks for help taking his prescribed sublingual nitroglycerin. His BP is 138/84, HR 88, and he took tadalafil 16 hours ago. What is the EMT\'s safest action?',
          choices: [
            'Withhold the vasodilator spray',
            'Administer 0.4 mg sublingual spray immediately and lay him supine',
            'Give two consecutive tablets simultaneously to clear coronary spasm',
            'Delay hospital transport until thirty minutes after full pain relief',
          ],
          answerIndex: 0,
          rationale: 'Combining nitroglycerin with PDE-5 inhibitors (sildenafil within 24h, tadalafil within 48h) causes severe, life-threatening refractory hypotension—nitroglycerin is strictly contraindicated.',
        },
      },
      {
        heading: '2.2 AHA BLS CPR Ratios, Compression Quality & AED Operations',
        keyTerms: ['30:2 Adult / 1-Rescuer Peds', '15:2 Two-Rescuer Peds', '100-120/min Rate', 'Depth (2-2.4 in Adult / 1/3 AP Peds)', 'Full Chest Recoil & CCF >= 80%', 'Shockable Rhythms (VF / pVT)'],
        content: 'High-quality AHA BLS CPR is the strongest driver of cardiac arrest survival. Verify unresponsiveness, check carotid pulse (brachial in infants) and breathing simultaneously for NO MORE than 10 seconds, then start compressions immediately: Rate 100–120/min, Depth 2.0–2.4 inches (5–6 cm) in adults and at least 1/3 AP chest diameter (~2 in child, ~1.5 in infant), allowing FULL chest recoil with every compression and minimizing pauses (< 10 seconds; Chest Compression Fraction >= 80%). Ratios are 30:2 for all adults and 1-rescuer pediatric CPR, switching to 15:2 ONLY for 2-rescuer child/infant CPR (or continuous compressions + 1 breath every 6s adult / 2-3s child once an advanced airway is placed). Apply the AED immediately—it shocks ONLY Ventricular Fibrillation (VF) and Pulseless Ventricular Tachycardia (pVT), never Asystole or PEA. Resume compressions IMMEDIATELY after shock delivery without stopping to check a pulse!',
        examples: [
          'During 2-rescuer pediatric CPR on a 5-year-old without an advanced airway, rescuers deliver 15 compressions followed by 2 ventilations and swap compressors every 2 minutes (5 cycles).',
          'If an AED displays "No Shock Advised" (indicating Asystole or PEA), immediately resume chest compressions for 2 full minutes before re-analyzing.',
        ],
        nonExamples: [
          'Leaning on the chest wall between compressions prevents full chest recoil, trapping intrathoracic pressure and blocking cardiac refilling.',
          'Pausing compressions for 15 seconds right after an AED shock to hunt for a pulse loses critical coronary perfusion pressure.',
        ],
        misconception: 'Believing an AED "restarts" a flatlined (Asystole) heart—an AED depolarizes chaotic shockable rhythms (VF and pulseless VT) so the SA node can resume organized rhythm; Asystole receives immediate high-quality CPR.',
        dataRows: [
          ['Compression Metrics', 'Rate 100-120/min; Adult depth 2-2.4 in; full recoil; pause < 10s', 'Leaning on chest or compressing faster than 120/min'],
          ['Compression-Vent Ratios', '30:2 adult (1 or 2 rescuers) & 1-rescuer peds; 15:2 2-rescuer peds', 'Using 15:2 ratio during 2-rescuer ADULT resuscitation'],
          ['AED Shockable Rhythms', 'VF and Pulseless VT ONLY -> Shock -> Resume CPR immediately', 'Stopping to feel for a pulse immediately after an AED shock'],
        ],
        retrieval: [
          'Which two cardiac arrest rhythms are shockable by an Automated External Defibrillator (AED)?',
          'How does the compression-to-ventilation ratio change when a second EMT arrives to assist on a 4-year-old cardiac arrest?',
        ],
        transfer: 'Rate 100-120, Adult depth 2-2.4 in, 15:2 strictly for 2-rescuer peds, shock VF/pVT only, resume CPR immediately post-shock!',
        check: {
          prompt: 'Two EMTs arrive on scene for an unresponsive, apneic, pulseless 6-year-old child with no advanced airway in place. Which AHA BLS resuscitation cadence and push specification apply?',
          choices: [
            '15:2 ratio at one-third chest depth',
            '30:2 ratio compressing strictly 3 inches regardless of body frame',
            '5:1 ratio pausing twenty seconds every minute for pulse rechecks',
            'Continuous compressions at 80 per minute without delivering breaths',
          ],
          answerIndex: 0,
          rationale: 'Two-rescuer pediatric BLS CPR (child or infant without an advanced airway) uses a 15:2 compression-to-ventilation ratio at a depth of at least one-third the anterior-posterior chest diameter (~2 inches in a child).',
        },
      },
      {
        heading: '2.3 Cardiac Arrest Special Situations & Post-ROSC Stabilization',
        keyTerms: ['Wet Patient / Metal Surface AED', 'Implanted Pacemaker / Med Patch', 'Obvious Death Signs', 'Return of Spontaneous Circulation (ROSC)', 'Post-ROSC SpO2 (92-98%)', 'Prevent Hyperventilation'],
        content: 'Field AED deployment demands adapting safely to real hazards: move a patient out of standing puddles and dry the chest thoroughly before sticking pads; peel off any transdermal nitroglycerin/medication patch with gloved hands and wipe residue; place AED pads at least 1 inch away from an implanted pacemaker/ICD bulge; and shave excessive chest hair if pads fail to adhere. Withhold resuscitation ONLY for valid DNR orders or unmistakable signs of death (decapitation, rigor mortis, dependent lividity, decomposition). Once Return of Spontaneous Circulation (ROSC) occurs (palpable pulse), optimize ventilation without hyperventilating (10 breaths/min adult), titrate oxygen to SpO2 92–98% (avoiding toxic hyperoxia), maintain SBP >= 90 mmHg, and expedite transport to a PCI-capable receiving center.',
        examples: [
          'Pulling a drowning victim onto dry concrete, briskly toweling the chest dry, and clearing rescuers before AED shock ensures both safety and pad conductance.',
          'After ROSC is achieved and pulse returns at 78 bpm, the EMT slows BVM assistance to 1 breath every 6 seconds and titrates O2 to keep SpO2 near 94–96%.',
        ],
        nonExamples: [
          'Sticking an AED pad directly on top of a foil-backed nitroglycerin patch risks electrical arcing and chest-wall burns.',
          'Hyperventilating a post-ROSC patient at 24 breaths/min blows off CO2, triggering cerebral vasoconstriction and worsening brain injury.',
        ],
        misconception: 'Assuming an AED cannot be used on a patient lying on a metal floor or wet snow—simply move out of standing water, dry the chest skin, and ensure no one touches the patient during analysis and shock.',
        dataRows: [
          ['AED Special Prep', 'Dry chest; remove med patches; stay >= 1 in from pacemaker', 'Placing AED pads directly over a foil nitroglycerin patch'],
          ['Withholding CPR', 'Valid DNR or obvious death (rigor, lividity, decapitation)', 'Stopping CPR based solely on fixed dilated pupils alone'],
          ['Post-ROSC Care', 'Titrate SpO2 92-98%; avoid hyperventilation (10/min); PCI center', 'Hyperventilating post-ROSC patients at 25 breaths per minute'],
        ],
        retrieval: [
          'What four steps prepare a patient\'s chest for AED pads when wet, hairy, wearing a medication patch, or carrying an implanted pacemaker?',
          'Why should EMTs avoid hyperventilating a patient who just achieved ROSC?',
        ],
        transfer: 'Dry chest, peel patch, 1 inch off pacemaker; after ROSC -> SpO2 92-98%, 10 breaths/min, zero hyperventilation!',
        check: {
          prompt: 'While exposing a cardiac arrest patient\'s chest for AED placement, an EMT sees a palpable circular pacemaker bulge beneath the right clavicle and a foil nitroglycerin patch on the upper right chest. What is the safest pad adjustment?',
          choices: [
            'Remove patch; place pad 1 inch away',
            'Apply the defibrillator electrode directly atop both the patch and metal box',
            'Abandon electrical defibrillation permanently and perform compressions alone',
            'Turn off the implanted device manually using strong ambulance radio magnets',
          ],
          answerIndex: 0,
          rationale: 'With gloved hands, remove the medication patch, wipe the skin dry to prevent burns/arcing, and position the AED pad at least 1 inch clear of the implanted pacemaker generator.',
        },
      },
      {
        heading: '2.4 Heart Failure, Hypertensive Crisis & Acute Stroke (CPSS)',
        keyTerms: ['Left vs. Right Heart Failure', 'Orthopnea & JVD / Pedal Edema', 'Ischemic vs. Hemorrhagic Stroke', 'Cincinnati Prehospital Stroke Scale (CPSS)', 'Last Known Well Time', 'Rule Out Hypoglycemia'],
        content: 'Heart failure backs up fluid behind the failing ventricle: Left-sided HF floods the lungs (dyspnea, orthopnea, bilateral crackles, pink frothy sputum -> sit upright, O2/CPAP), whereas Right-sided HF backs blood into systemic veins (Jugular Venous Distention [JVD], dependent pedal edema, hepatomegaly). Acute Stroke (85%+ ischemic clot vs. hemorrhagic bleed) requires rapid screening using the Cincinnati Prehospital Stroke Scale (CPSS): Facial Droop (smile), Arm Drift (close eyes, hold arms out 10s), and Abnormal Speech ("You can\'t teach an old dog new tricks")—ANY 1 abnormal finding carries > 70% stroke probability! ALWAYS check blood glucose immediately to rule out hypoglycemia mimicking stroke, document the EXACT "Last Known Well" timestamp (critical for hospital thrombolytic/thrombectomy eligibility), and transport swiftly to a certified Stroke Center.',
        examples: [
          'A 74-year-old with right facial droop and slurred speech whose wife last saw her normal at 1:15 PM has a blood glucose of 118 mg/dL -> alert the Stroke Center immediately with the 1:15 PM Last Known Well time.',
          'Checking capillary blood glucose on a hemiparetic patient reveals 38 mg/dL (severe hypoglycemia stroke mimic), prompting immediate glucose therapy rather than thrombolytic alert alone.',
        ],
        nonExamples: [
          'Recording "symptoms noticed at 2:30 PM" as Last Known Well when the patient woke up impaired after going to bed at 10:00 PM falsifies the thrombolytic window (true Last Known Well = 10:00 PM!).',
          'Laying an acutely dyspneic left-sided CHF patient flat supine worsens pulmonary flooding and hypoxia.',
        ],
        misconception: 'Assuming EMTs should give aspirin to suspected acute stroke patients in the field—NEVER give aspirin to a suspected stroke patient because field crews cannot distinguish an ischemic clot from a hemorrhagic brain bleed without a CT scan!',
        dataRows: [
          ['Left vs. Right CHF', 'Left = Lungs (crackles/orthopnea); Right = Rest of body (JVD/edema)', 'Laying a wet-lung left-CHF patient completely flat'],
          ['Cincinnati CPSS', 'Facial droop, Arm drift, Speech; check fingerstick glucose!', 'Giving field aspirin to a suspected stroke before head CT'],
          ['Last Known Well', 'Exact time patient was last seen completely at baseline', 'Using wake-up discovery time instead of bedtime baseline'],
        ],
        retrieval: [
          'Name all three rapid assessment components of the Cincinnati Prehospital Stroke Scale (CPSS).',
          'Why must an EMT check blood glucose AND withhold field aspirin on a suspected acute stroke patient?',
        ],
        transfer: 'Left HF = Lungs, Right HF = Rest (JVD/legs); Stroke = CPSS + Fingerstick Glucose + Exact Last Known Well + NO field aspirin!',
        check: {
          prompt: 'A 70-year-old man exhibits sudden left arm drift and slurred speech. His wife saw him speaking normally at 6:00 PM before finding him confused at 6:40 PM. Beyond oxygen and rapid transport to a stroke center, which critical field assessment and medication rule apply?',
          choices: [
            'Check blood glucose; withhold aspirin',
            'Administer 324 mg chewable aspirin immediately to dissolve brain clots',
            'Give two sublingual nitroglycerin sprays to lower blood pressure fast',
            'Log 6:40 PM discovery time as the official baseline thrombolytic clock',
          ],
          answerIndex: 0,
          rationale: 'EMTs must always check capillary blood glucose to rule out a hypoglycemic stroke mimic, document 6:00 PM as Last Known Well, and strictly withhold field aspirin until CT excludes hemorrhagic stroke.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Covers NREMT Domain 3 (Trauma): external hemorrhage control (tourniquets/packing) and shock stages, chest/abdominal/soft-tissue trauma, TBI/GCS/Cushing triad/spinal care, and Rule of Nines burns plus musculoskeletal and environmental emergencies.',
    objective: 'Stop life-threatening hemorrhage, stabilize chest/head/burn trauma, quantify GCS and TBSA accurately, and manage shock.',
    sections: [
      {
        heading: '3.1 External Hemorrhage Control, Tourniquets & Shock Stages',
        keyTerms: ['X-ABC (Exsanguinating Bleed First)', 'Direct Pressure & Wound Packing', 'Commercial Tourniquet (2-3 in Above)', 'Compensated vs. Decompensated Shock', 'Shock Index (HR / SBP)', 'Distributive / Obstructive / Cardiogenic Shock'],
        content: 'Massive exsanguinating external hemorrhage kills in minutes and takes absolute priority (X-ABC). For life-threatening extremity arterial bleeding, apply direct firm pressure or place a commercial windlass tourniquet immediately 2–3 inches proximal to the wound (NEVER over a joint!), tighten until bright-red bleeding stops and distal pulse disappears, record the exact application time on the tourniquet, and NEVER loosen it in the field. For junctional wounds (groin, axilla, neck) where tourniquets cannot fit, pack tightly with hemostatic gauze and maintain firm direct pressure. Recognize Shock progression: Compensated Shock maintains normal blood pressure via tachycardia, cool pale clammy skin, anxiety, and narrow pulse pressure; Decompensated Shock shows falling systolic BP (< 90 mmHg), altered mentation, and Shock Index (HR / SBP) > 1.0! Treat hypovolemic shock with hemorrhage control, high-flow O2, supine positioning, keeping the patient warm (prevent hypothermia triad), and rapid trauma-center transport.',
        examples: [
          'A stabbing victim with HR 128 bpm and BP 88/60 has a Shock Index of 128 / 88 = 1.45 (> 1.0) and SBP < 90, signaling advanced Decompensated Hypovolemic Shock.',
          'For a spurting femoral laceration on the mid-thigh, apply a CAT tourniquet 2–3 inches proximal to the wound, twist until bleeding halts completely, and write the exact time applied.',
        ],
        nonExamples: [
          'Loosening a tourniquet every 15 minutes to "restore limb circulation" restarts fatal exsanguination and triggers reperfusion toxins.',
          'Assuming a pale, diaphoretic trauma patient with HR 124 and BP 112/84 is NOT in shock overlooks Compensated Shock—hypotension is a LATE sign!',
        ],
        misconception: 'Waiting for blood pressure to drop below 90 mmHg before suspecting shock—adults can lose up to 30% of blood volume while vasoconstriction keeps BP deceptively normal in Compensated Shock.',
        dataRows: [
          ['Tourniquet Rules', '2-3 in proximal (never over joint); tighten to stop flow; log time', 'Loosening a field tourniquet or placing it over the knee joint'],
          ['Compensated vs. Decompensated', 'Comp = tachy/cool/pale, normal BP; Decomp = SBP < 90 & AMS', 'Ruling out shock because systolic BP is still 110 mmHg'],
          ['Shock Types', 'Hypovolemic (bleed); Cardiogenic (pump); Obstructive (tension); Distributive (sepsis/anaph)', 'Treating anaphylactic or neurogenic shock identically to bleeding alone'],
        ],
        retrieval: [
          'Where should a tourniquet be placed for a severe mid-forearm arterial bleed, and should it ever be loosened en route?',
          'Why is hypotension (SBP < 90 mmHg) considered a LATE, dangerous sign of hemorrhagic shock?',
        ],
        transfer: 'Massive limb bleed -> Tourniquet 2-3 in proximal, log time, never loosen! Tachy + pale/cool + normal BP = Compensated Shock; SBP < 90 = Decompensated!',
        check: {
          prompt: 'A warehouse worker suffers a deep laceration to the distal calf with bright-red spurting blood soaking through initial gauze pads. What is the EMT\'s immediate priority action?',
          choices: [
            'Apply a proximal commercial tourniquet',
            'Elevate the injured ankle gently while applying an elastic ace wrap',
            'Place an ice pack directly inside the bleeding laceration to freeze vessels',
            'Wait for a hospital trauma surgeon to approve any limb pressure device',
          ],
          answerIndex: 0,
          rationale: 'Life-threatening arterial extremity hemorrhage uncontrolled by initial pressure demands immediate application of a commercial tourniquet 2–3 inches proximal to the wound (avoiding joints), tightened until bleeding stops.',
        },
      },
      {
        heading: '3.2 Chest, Abdominal & Soft-Tissue Trauma Management',
        keyTerms: ['Open Pneumothorax (Sucking Chest Wound)', 'Vented Occlusive Dressing', 'Tension Pneumothorax', 'Cardiac Tamponade (Beck Triad)', 'Abdominal Evisceration', 'Impaled Object Stabilization'],
        content: 'Penetrating chest trauma disrupts negative intrathoracic pressure swiftly. Seal an Open Pneumothorax ("sucking chest wound") immediately with a sterile commercial Vented Occlusive Dressing (or a 3-sided occlusive dressing taped on 3 sides to vent trapped air). Monitor closely for progression to Tension Pneumothorax (unilateral absent breath sounds, severe dyspnea, JVD, hypotension, and late tracheal deviation—burp/lift the dressing briefly if pressure builds after sealing!). Contrast Tension Pneumothorax with Cardiac Tamponade (Beck Triad: JVD, muffled heart tones, hypotension/narrow pulse pressure—with EQUAL bilateral breath sounds). For Abdominal Evisceration (protruding bowel), NEVER push organs back inside—cover gently with moist sterile saline dressings topped by an occlusive wrap and flex the knees slightly. For Impaled Objects, stabilize securely in place unless impaled in the cheek blocking the airway or in the chest obstructing CPR.',
        examples: [
          'After sealing a sucking chest wound with a 3-sided occlusive dressing, the patient\'s dyspnea suddenly worsens and BP drops -> lift one corner briefly ("burp" the dressing) to release trapped air.',
          'Finding protruding intestines after an abdominal knife wound calls for sterile saline-moistened gauze covered by an occlusive barrier—never attempting manual organ reinsertion.',
        ],
        nonExamples: [
          'Pulling an impaled metal rod out of a victim\'s thigh removes its tamponade plug and unleashes catastrophic internal hemorrhage.',
          'Applying dry rough gauze directly over protruding abdominal organs dries and damages delicate bowel serosa.',
        ],
        misconception: 'Expecting tracheal deviation to be an early sign of Tension Pneumothorax—tracheal shift away from the injured side is a VERY LATE, pre-terminal sign; act early on absent unilateral breath sounds plus hypotension/JVD!',
        dataRows: [
          ['Sucking Chest Wound', 'Vented (or 3-sided) occlusive dressing; burp if tension worsens', 'Taping all 4 sides shut tightly without venting trapped air'],
          ['Tension Pneumo vs. Tamponade', 'Tension = absent breath sounds 1 side; Tamponade = EQUAL sounds + Beck triad', 'Waiting for tracheal deviation before suspecting Tension Pneumo'],
          ['Evisceration & Impaled', 'Moist sterile + occlusive (NO push back); stabilize impaled object', 'Removing an impaled knife from the abdomen or chest wall'],
        ],
        retrieval: [
          'What physical exam finding most cleanly distinguishes Tension Pneumothorax from Cardiac Tamponade in the field?',
          'In what two rare circumstances is an EMT permitted to remove an impaled object?',
        ],
        transfer: 'Sucking chest -> vented/3-sided dressing; Evisceration -> moist sterile gauze, never push in; Impaled -> stabilize unless cheek airway/CPR block!',
        check: {
          prompt: 'A stabbing victim has a bubbling, air-sucking puncture wound on the right anterior chest wall with rapid shallow respirations. What is the EMT\'s immediate intervention?',
          choices: [
            'Apply a vented occlusive dressing',
            'Pack the open chest cavity tightly with dry rolled roller bandages',
            'Leave the wound completely open to atmospheric air during transport',
            'Tape a thick heavy sandbag firmly across all four sides of the ribs',
          ],
          answerIndex: 0,
          rationale: 'An open pneumothorax ("sucking chest wound") must be sealed immediately with a commercial vented occlusive dressing (or 3-sided occlusive seal) to stop air entry while allowing trapped pleural air to escape.',
        },
      },
      {
        heading: '3.3 Head Trauma (TBI), GCS (3-15), Cushing Triad & Spinal Care',
        keyTerms: ['Glasgow Coma Scale (E4-V5-M6)', 'Severe TBI (GCS <= 8)', 'Cushing Triad (High BP, Low HR, Irregular RR)', 'Battle Sign & Raccoon Eyes', 'Spinal Motion Restriction (SMR)', 'Prevent Secondary Brain Injury'],
        content: 'Assess neurologic status quantitatively using the Glasgow Coma Scale (GCS, range 3–15): Eye Opening (4 spontaneous, 3 verbal, 2 pain, 1 none), Verbal Response (5 oriented, 4 confused, 3 inappropriate words, 2 incomprehensible sounds, 1 none), and Motor Response (6 obeys commands, 5 localizes pain, 4 withdraws, 3 abnormal flexion/decorticate, 2 extension/decerebrate, 1 none). GCS <= 8 signifies severe TBI/coma requiring airway protection! Watch for rising Intracranial Pressure (ICP) and brain herniation via Cushing Triad: widening pulse pressure with HYPERTENSION, BRADYCARDIA, and irregular respirations (Cheyne-Stokes/ataxic), plus unequal dilated pupil. Prevent secondary brain injury by strictly avoiding hypoxia (SpO2 >= 94%) and hypotension (SBP >= 90–100)—NEVER routinely hyperventilate TBI patients (reserve brief slight hyperventilation ~20/min ONLY for active herniation signs per medical direction).',
        examples: [
          'A motorcycle crash victim who opens eyes to pain (E=2), groans incomprehensible sounds (V=2), and withdraws from pain (M=4) scores GCS = 2 + 2 + 4 = 8 (severe TBI).',
          'Seeing BP climb to 194/102, HR drop to 48 bpm, and irregular breathing in a head-trauma patient identifies Cushing Triad signaling critical elevated ICP.',
        ],
        nonExamples: [
          'Scoring an unresponsive, flaccid patient as GCS 0 forgets that the absolute lowest possible GCS score is 3 (E1 + V1 + M1 = 3).',
          'Confusing Cushing Triad (HIGH BP + LOW HR from head trauma) with Hypovolemic Shock (LOW BP + HIGH HR from blood loss) reverses the vital-sign pattern.',
        ],
        misconception: 'Thinking every patient with minor blunt trauma automatically requires rigid long-spine-board immobilization for an entire transport—modern EMS uses selective Spinal Motion Restriction (cervical collar + padded cot) unless extrication requires a backboard.',
        dataRows: [
          ['GCS Scoring (3-15)', 'Eyes (1-4) + Verbal (1-5) + Motor (1-6); min = 3, severe <= 8', 'Reporting GCS = 0 or misscoring decorticate (M3) vs decerebrate (M2)'],
          ['Cushing Triad vs. Shock', 'Cushing ICP = HIGH BP + LOW HR + irregular RR; Shock = LOW BP + HIGH HR', 'Mistaking rising BP and bradycardia in head trauma for recovery'],
          ['TBI Ventilation Rule', 'Normal 10/min BVM; NO routine hyperventilation (only active herniation)', 'Hyperventilating every head injury at 24/min causing cerebral ischemia'],
        ],
        retrieval: [
          'Compute the exact GCS score for a patient who opens eyes to voice, speaks confused sentences, and localizes to pain.',
          'How do blood pressure and heart rate differ between Hypovolemic Shock and Cushing Triad?',
        ],
        transfer: 'GCS = E(4)+V(5)+M(6), floor = 3; Cushing Triad = High BP + Low HR + Irregular RR; avoid hypoxia & hypotension in TBI!',
        check: {
          prompt: 'After a fall from a ladder, a 40-year-old man opens his eyes strictly to painful stimuli (E2), utters confused words (V4), and localizes purposefully toward the pain (M5). What is his exact Glasgow Coma Scale total?',
          choices: [
            'GCS 11 (moderate impairment)',
            'GCS 8 signaling deep unresponsive comatose brain injury',
            'GCS 14 signaling near-normal alert spontaneous eye opening',
            'GCS 9 calculated by subtracting eye opening from motor response',
          ],
          answerIndex: 0,
          rationale: 'Summing all three GCS subscales gives Eye (2) + Verbal (4) + Motor (5) = 11, placing the patient in the Moderate TBI range (GCS 9–12).',
        },
      },
      {
        heading: '3.4 Burns (Rule of Nines), Musculoskeletal Splinting & Environmental',
        keyTerms: ['Superficial / Partial / Full-Thickness', 'Rule of Nines (Adult vs. Pediatric)', 'Inhalation Burn Red Flags', 'CMS Check Before & After Splint', 'Heat Exhaustion vs. Heat Stroke', 'Hypothermia & Frostbite'],
        content: 'Classify thermal burns by depth: Superficial (1st-degree, red/painful, no blisters), Partial-Thickness (2nd-degree, blisters/intense pain), and Full-Thickness (3rd-degree, leathery white/charred, painless nerve destruction). Estimate Total Body Surface Area (TBSA) burned (partial + full-thickness ONLY!) using the Rule of Nines: Adult = Head 9%, Anterior Trunk 18%, Posterior Trunk 18%, Each Arm 9%, Each Leg 18%, Perineum 1%; Infant/Child = Head 18%, Anterior Trunk 18%, Posterior Trunk 18%, Each Arm 9%, Each Leg 14%. Suspect Inhalation Injury immediately with singed nasal hairs, facial soot, hoarse voice, or stridor. Cover major burns (> 10–20% TBSA) with dry sterile dressings to prevent lethal hypothermia (flush dry chemical powders off BEFORE irrigating water!). For fractures, check distal Circulation, Motor, and Sensation (CMS) BEFORE and AFTER splinting, immobilizing the joint above and below long-bone fractures. Distinguish Heat Exhaustion (cool/moist sweaty skin, intact mentation) from life-threatening Heat Stroke (AMS/confusion, core temp > 104°F, rapid aggressive cooling!).',
        examples: [
          'An adult with full-thickness burns across the entire anterior chest/abdomen (18%) plus the entire right arm (9%) has 18% + 9% = 27% TBSA burned.',
          'Before irrigating a dry powdered lime (calcium oxide) chemical burn with water, brush off all loose dry powder first so water does not trigger an exothermic burn.',
        ],
        nonExamples: [
          'Packing a 35% TBSA burn victim in wet ice water causes devastating hypothermia and vasoconstrictive tissue death.',
          'Splinting a deformed tibia without checking distal pedal pulses and sensation before and after misses neurovascular compromise.',
        ],
        misconception: 'Including sunburn-like Superficial (1st-degree) redness in Rule of Nines TBSA percentages—only Partial-Thickness (2nd) and Full-Thickness (3rd) burns count toward clinical TBSA!',
        dataRows: [
          ['Adult Rule of Nines', 'Head 9 | Ant Trunk 18 | Post Trunk 18 | Arm 9 | Leg 18 | Perin 1', 'Counting 1st-degree superficial erythema in TBSA percentage'],
          ['Splinting & CMS', 'Check CMS BEFORE and AFTER; splint joint above & below bone', 'Forgetting to recheck distal pulse after tightening a splint'],
          ['Heat Exhaustion vs. Stroke', 'Exhaustion = normal mental status; Heat Stroke = AMS + rapid cool!', 'Treating confused, hot Heat Stroke patient slowly without cooling'],
        ],
        retrieval: [
          'Calculate adult TBSA for partial-thickness burns covering the entire back and both entire legs.',
          'What single clinical finding immediately separates life-threatening Heat Stroke from Heat Exhaustion?',
        ],
        transfer: 'Count ONLY 2nd/3rd-degree in Rule of Nines; dry sterile wrap for major burns; brush dry chemicals first; check CMS before & after splints!',
        check: {
          prompt: 'An adult firefighter sustains partial-thickness and full-thickness burns across the entire anterior torso (chest and abdomen) and the entire left upper extremity. Using the adult Rule of Nines, what is the estimated TBSA?',
          choices: [
            '27% TBSA',
            '18% TBSA counting only the anterior torso while omitting the arm',
            '36% TBSA counting both anterior and posterior torso surfaces',
            '45% TBSA assigning 18% to an adult upper extremity incorrectly',
          ],
          answerIndex: 0,
          rationale: 'Under the adult Rule of Nines, the entire anterior torso equals 18% and one entire upper extremity equals 9%, totaling 18% + 9% = 27% TBSA.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Covers NREMT Domain 4 (Medical; Obstetrics and Gynecology): AMS/hypoglycemia/DKA/seizures, anaphylaxis (IM epinephrine) and opioid/toxicology overdoses, acute abdomen/renal/sepsis/behavioral crises, and OB/GYN emergency delivery plus neonatal Apgar scoring.',
    objective: 'Recognize and stabilize acute medical, toxicological, behavioral, obstetric, and neonatal emergencies within EMT scope.',
    sections: [
      {
        heading: '4.1 Altered Mental Status, Hypoglycemia, DKA & Seizures',
        keyTerms: ['AEIOU-TIPS Mnemonic', 'Hypoglycemia (< 60-70 mg/dL)', 'Oral Glucose (Alert + Gag Only)', 'Diabetic Ketoacidosis (DKA / Kussmaul)', 'Status Epilepticus', 'Postictal State'],
        content: 'Evaluate Altered Mental Status (AMS) systematically with AEIOU-TIPS (Alcohol, Epilepsy, Insulin, Overdose, Uremia; Trauma, Infection, Psychiatric, Stroke/Shock) and ALWAYS check capillary blood glucose! Hypoglycemia (< 60–70 mg/dL) strikes rapidly with diaphoresis, tachycardia, tremor, and combative confusion—administer Oral Glucose (15–25 g) ONLY if the patient is alert enough to sit up, swallow, and protect their airway (NEVER put oral gel into an unresponsive patient\'s mouth!). Contrast rapid wet Hypoglycemia with slow-developing Diabetic Ketoacidosis (DKA: hyperglycemia > 300 mg/dL, warm dry skin, fruity acetone breath, and deep rapid Kussmaul respirations compensating for metabolic acidosis). During an active tonic-clonic seizure, protect the head from hard objects, NEVER force bite blocks/fingers into the mouth, time the seizure (Status Epilepticus = > 5 min or consecutive seizures without regaining consciousness -> life threat!), suction/position lateral recovery postictally, and manage airway/O2.',
        examples: [
          'A confused, sweaty Type 1 diabetic with a glucometer reading of 42 mg/dL who can follow commands and swallow safely receives oral glucose immediately.',
          'An unresponsive 22-year-old diabetic with deep rapid Kussmaul breathing, dry warm skin, and sweet fruity breath odor presents classic DKA requiring airway/O2 support and rapid ALS/ED transport.',
        ],
        nonExamples: [
          'Squeezing oral glucose paste into the mouth of an unresponsive hypoglycemic patient with BGL 34 mg/dL risks fatal airway aspiration.',
          'Prying open a seizing patient\'s clenched jaw with a plastic bite stick fractures teeth and obstructs the airway.',
        ],
        misconception: 'Assuming all diabetic emergencies need oral glucose—unresponsive hypoglycemic patients need ALS IV dextrose/IM glucagon (NOT oral paste), and hyperglycemic DKA patients need IV fluids and insulin.',
        dataRows: [
          ['Hypoglycemia vs. DKA', 'Hypo = FAST, cool/clammy, BGL < 60; DKA = SLOW, dry, fruity, Kussmaul', 'Giving oral glucose to an unresponsive patient with BGL 38'],
          ['Seizure Protection', 'Protect head, time event, lateral recovery postictal; NO mouth objects', 'Forcing an OPA or bite block between clenched seizing teeth'],
          ['Status Epilepticus', 'Seizure > 5 min OR back-to-back without waking -> emergency ALS', 'Treating a 10-minute continuous seizure as routine recovery'],
        ],
        retrieval: [
          'What three clinical clues distinguish Diabetic Ketoacidosis (DKA) from acute Hypoglycemia?',
          'When is Oral Glucose strictly CONTRAINDICATED for a hypoglycemic patient?',
        ],
        transfer: 'Wet/fast/sweaty = Hypoglycemia (Oral glucose ONLY if alert & swallowing!); Dry/slow/fruity/Kussmaul = DKA; Seizure > 5m = Status Epilepticus!',
        check: {
          prompt: 'An EMT responds to a 19-year-old with Type 1 diabetes experiencing deep rapid Kussmaul respirations, warm flushed dry skin, fruity-smelling breath, and a glucometer reading of "HIGH." Which emergency best fits this presentation?',
          choices: [
            'Diabetic ketoacidosis (DKA)',
            'Acute insulin shock triggered by sudden profound low blood sugar',
            'Simple uncomplicated vasovagal fainting from standing too long',
            'Opioid respiratory depression requiring immediate intranasal naloxone',
          ],
          answerIndex: 0,
          rationale: 'Warm dry skin, fruity acetone breath, severe hyperglycemia, and deep rapid Kussmaul respirations compensating for metabolic acidosis are the classic hallmarks of Diabetic Ketoacidosis (DKA).',
        },
      },
      {
        heading: '4.2 Anaphylaxis (IM Epinephrine), Naloxone & Toxicology',
        keyTerms: ['Anaphylaxis (2+ Organ Systems)', 'IM Epinephrine (0.3 mg Adult / 0.15 mg Peds)', 'Lateral Thigh (Vastus Lateralis)', 'Opioid Triad & Intranasal Naloxone', 'Cholinergic SLUDGEM (Organophosphates)', 'Activated Charcoal Contraindications'],
        content: 'Anaphylaxis is a rapid, life-threatening systemic allergic reaction involving airway/breathing (stridor, wheezing, throat swelling), hypotension/shock, or multisystem hives + GI distress. The SINGLE most critical EMT intervention is immediate Intramuscular Epinephrine injected into the anterolateral thigh (vastus lateralis): 0.3 mg (1:1,000) for adults/children >= 30 kg, or 0.15 mg for pediatric patients < 30 kg—vasoconstricting vessels and bronchodilating airways within minutes! For suspected Opioid Overdose (classic triad: pinpoint pupils/miosis, respiratory depression/apnea, unresponsiveness), ALWAYS prioritize BVM ventilation and oxygenation FIRST, then administer Intranasal Naloxone (e.g., 4 mg IN) titrating strictly to restore adequate spontaneous breathing (not violent combativeness!). Recognize Organophosphate pesticide poisoning via the wet cholinergic toxidrome SLUDGEM (Salivation, Lacrimation, Urination, Defecation, GI distress, Emesis, Miosis)—decontaminate externally first and protect crew PPE!',
        examples: [
          'A teenager stung by a wasp develops hives, inspiratory stridor, wheezing, and BP 82/50 -> administer 0.3 mg IM Epinephrine into the lateral thigh immediately.',
          'Finding an unresponsive patient with pinpoint pupils and respiratory rate 4/min, the EMT immediately begins BVM ventilation with O2 while preparing intranasal Naloxone.',
        ],
        nonExamples: [
          'Delaying IM Epinephrine for a wheezing, hypotensive anaphylaxis patient to wait for an oral antihistamine risks fatal airway closure.',
          'Giving Activated Charcoal to a patient who swallowed caustic drain cleaner (acid/alkali), hydrocarbons, or who is drowsy/unable to protect their airway causes burns or aspiration.',
        ],
        misconception: 'Giving Naloxone BEFORE supporting ventilation in an apneic opioid overdose—hypoxia kills neurons every second, so immediately open the airway and ventilate with a BVM while administering Naloxone!',
        dataRows: [
          ['Anaphylaxis -> Epinephrine', '0.3 mg adult / 0.15 mg peds IM anterolateral thigh IMMEDIATELY', 'Giving oral diphenhydramine instead of IM epinephrine for stridor'],
          ['Opioid Overdose Priority', '1. Airway + BVM O2 FIRST; 2. Intranasal Naloxone to restore RR', 'Delaying BVM rescue breaths while hunting for a naloxone sprayer'],
          ['Toxicology Safety', 'SLUDGEM = wet organophosphate (PPE/decon!); NO charcoal for caustics', 'Inducing vomiting after caustic bleach or gasoline ingestion'],
        ],
        retrieval: [
          'What are the standard adult and pediatric EMT IM Epinephrine doses and anatomical injection site?',
          'Why must BVM ventilation come BEFORE or simultaneously with Naloxone in an apneic opioid overdose?',
        ],
        transfer: 'Airway/hypotension + allergy -> IM Epi lateral thigh NOW (0.3/0.15 mg); Opioid triad -> BVM O2 first + IN Naloxone; SLUDGEM = wet cholinergic!',
        check: {
          prompt: 'An EMT finds an unresponsive 26-year-old man with pinpoint pupils, cyanotic lips, and a respiratory rate of 4 shallow breaths per minute beside an empty syringe. What is the EMT\'s FIRST clinical priority?',
          choices: [
            'Open airway and start BVM ventilation',
            'Wait ten minutes to observe whether breathing recovers spontaneously',
            'Administer 50 grams of liquid activated charcoal by mouth immediately',
            'Apply a warm heating blanket and check capillary blood glucose first',
          ],
          answerIndex: 0,
          rationale: 'Severe opioid-induced hypoventilation (RR 4/min with cyanosis) causes immediate brain hypoxia—opening the airway and delivering positive-pressure BVM ventilations with O2 takes first priority alongside preparing Naloxone.',
        },
      },
      {
        heading: '4.3 Acute Abdomen, Renal/Dialysis, Sepsis & Behavioral Crises',
        keyTerms: ['Rebound Tenderness & Guarding', 'Abdominal Aortic Aneurysm (AAA)', 'Dialysis AV Fistula Protection', 'Sepsis & Septic Shock', 'De-Escalation & Scene Egress', 'Excited Delirium / Restraint Safety'],
        content: 'Evaluate abdominal pain gently (palpate the painful quadrant LAST!) and watch for peritoneal irritation (rigid board-like guarding, rebound tenderness) and life-threatening Abdominal Aortic Aneurysm (AAA: elderly male with sudden tearing abdominal/flank back pain, pulsatile midline mass, and unequal femoral pulses -> gentle handling, high-flow O2, rapid transport without deep palpation!). For Hemodialysis patients, NEVER take blood pressures or start IVs on an arm with an arteriovenous (AV) fistula/shunt (feel for thrill/hear bruit); control post-dialysis fistula bleeding with direct localized fingertip pressure (tourniquet only if life-threatening uncontrolled hemorrhage). Recognize Sepsis (infection + fever/hypothermia, tachycardia, tachypnea, hypotension/AMS). In Behavioral/Psychiatric emergencies, maintain a clear exit path, keep calm non-judgmental posture at eye level, avoid arguing with hallucinations, and NEVER restrain a combative patient face-down (prone positional asphyxia!).',
        examples: [
          'Palpating a 74-year-old smoker\'s abdomen lightly reveals a tender midline pulsatile mass with tearing lower-back pain and BP 86/52 -> stop palpating immediately and initiate rapid transport for suspected AAA.',
          'When obtaining blood pressure on a dialysis patient with an active AV fistula in the left forearm, place the cuff strictly on the RIGHT arm.',
        ],
        nonExamples: [
          'Pressing deeply and repeatedly onto a suspected pulsating Abdominal Aortic Aneurysm risks precipitating catastrophic aortic rupture.',
          'Hog-tying or restraining an agitated psychiatric patient prone face-down restricts diaphragmatic excursion and causes sudden positional asphyxia.',
        ],
        misconception: 'Assuming every suicidal or agitated behavioral patient has a purely psychiatric issue—ALWAYS screen for medical causes of agitation first (hypoxia, hypoglycemia, head trauma, sepsis, intoxication)!',
        dataRows: [
          ['Suspected AAA', 'Tearing back/abdomen pain + pulsatile mass -> NO deep palpation', 'Pressing firmly on a pulsating midline abdominal aneurysm'],
          ['Dialysis AV Fistula', 'NO BP cuff on fistula arm; localized direct pressure for bleeds', 'Inflating a BP cuff directly over an active forearm AV shunt'],
          ['Behavioral Safety', 'Keep exit clear; screen medical AMS; NEVER prone restraint', 'Restraining an agitated patient face-down causing asphyxia'],
        ],
        retrieval: [
          'Why must EMTs avoid placing a blood-pressure cuff on a hemodialysis patient\'s AV fistula arm?',
          'Why is prone (face-down) physical restraint strictly forbidden in EMS behavioral emergencies?',
        ],
        transfer: 'Palpate painful quadrant LAST; NO deep palpation on AAA; NO BP on dialysis shunt arm; NEVER prone-restrain behavioral patients!',
        check: {
          prompt: 'A 76-year-old man complains of sudden, severe tearing abdominal pain radiating straight through to his lower back, with BP 84/54 and weak left femoral pulse. Which action should the EMT strictly AVOID?',
          choices: [
            'Firmly pressing the tender midline mass',
            'Administering supplemental oxygen and keeping the patient supine/warm',
            'Expediting rapid smooth transport to a surgical hospital facility',
            'Monitoring vital signs every five minutes during emergency transport',
          ],
          answerIndex: 0,
          rationale: 'Tearing abdominal/back pain with hypotension and unequal femoral pulses signals a ruptured or dissecting Abdominal Aortic Aneurysm (AAA); deep repeated palpation risks accelerating fatal rupture.',
        },
      },
      {
        heading: '4.4 OB/GYN Emergency Delivery, Complications & Neonatal Apgar',
        keyTerms: ['Supine Hypotensive Syndrome (Left Lateral)', 'Crowning = Imminent Delivery', 'Prolapsed Umbilical Cord', 'Breech & Nuchal Cord', 'Postpartum Hemorrhage (Fundal Massage)', 'Apgar Score (0-10 at 1 & 5 min)'],
        content: 'Position third-trimester pregnant patients in LEFT Lateral Recumbent tilt (or tilt the board left) to relieve vena-cava compression (Supine Hypotensive Syndrome). Prepare for immediate on-scene delivery whenever CROWNING is visible, contractions are <= 2 minutes apart, or the mother feels an urgent urge to push. Support the head gently, check for a Nuchal Cord (slip loosely over head; clamp twice and cut ONLY if tight around neck), dry/warm/stimulate the newborn immediately, and score Apgar (0–10) at 1 and 5 minutes across Appearance, Pulse, Grimace, Activity, and Respirations (0, 1, or 2 points each). Know two critical obstetric emergencies: Prolapsed Umbilical Cord (elevate hips/knee-chest, insert gloved fingers to lift presenting head OFF the pulsating cord, cover cord with moist sterile gauze—NEVER push cord back in!) and Breech Delivery (support body, create a gloved "V" airway if head stalls). Control Postpartum Hemorrhage (> 500 mL) via firm uterine fundal massage and letting the newborn nurse.',
        examples: [
          'A newborn at 1 minute has a pink body with blue hands/feet (Appearance=1), HR 130 (Pulse=2), vigorous cry/cough (Grimace=2), active limb flexion (Activity=2), and strong cry (Respirations=2) -> Apgar = 9.',
          'When a pregnant trauma patient at 34 weeks gestation becomes dizzy and hypotensive while lying flat on her back, tilting her 15–30° onto her LEFT side restores vena cava venous return.',
        ],
        nonExamples: [
          'Pulling firmly on the umbilical cord to speed delivery of the placenta causes catastrophic uterine inversion and hemorrhage.',
          'Attempting to stuff a prolapsed umbilical cord back into the vagina crushes fetal oxygen supply instead of elevating the presenting part off the cord.',
        ],
        misconception: 'Thinking vigorous bulb-syringe suctioning is required for every healthy crying newborn—modern NRP/AHA guidelines recommend drying, warming, and stimulating vigorous crying babies without routine aggressive suctioning (suction mouth THEN nose ONLY if secretions obstruct breathing).',
        dataRows: [
          ['Supine Hypotension', '3rd-trimester pregnant -> tilt LEFT lateral to offload vena cava', 'Transporting a 36-week pregnant patient flat supine when dizzy'],
          ['Prolapsed Cord', 'Gloved fingers lift head OFF cord + moist gauze + knee-chest', 'Pushing a prolapsed umbilical cord back inside the birth canal'],
          ['Neonatal Apgar (0-10)', 'Appearance, Pulse (>100=2), Grimace, Activity, Respirations (1 & 5m)', 'Pulling on the umbilical cord to force placental delivery'],
        ],
        retrieval: [
          'Why should third-trimester pregnant patients be positioned tilted onto their LEFT side rather than flat supine?',
          'Compute the Apgar score for a newborn with blue extremities (1), HR 90 (1), weak grimace (1), limp limbs (0), and slow irregular gasps (1).',
        ],
        transfer: 'Left lateral for 3rd-trimester pregnancy; Crowning = stay & deliver; Prolapsed cord = lift head OFF cord; Postpartum bleed = firm fundal massage!',
        check: {
          prompt: 'During an imminent field delivery, the EMT sees a loop of pulsating umbilical cord protruding from the vagina ahead of the baby\'s head. What is the immediate lifesaving EMT action?',
          choices: [
            'Elevate presenting part relieving vessel pressure',
            'Push the protruding umbilical loop gently back inside the uterus',
            'Clamp and cut the pulsating umbilical cord immediately before birth',
            'Instruct the mother to push forcefully while standing upright',
          ],
          answerIndex: 0,
          rationale: 'In a Prolapsed Umbilical Cord emergency, the EMT places the mother in knee-chest/elevated-hips position, inserts sterile gloved fingers to lift the presenting part OFF the cord to preserve fetal blood flow, wraps the cord in moist gauze, and transports emergently.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Covers NREMT Domain 5 (EMS Operations): scene safety/PPE/hazmat zones, Incident Command System and START mass-casualty triage, ambulance operations/LZ/extrication, and EMS legal consent, HIPAA, documentation, and radio communications.',
    objective: 'Maintain responder safety, execute START mass-casualty triage and ICS roles, and uphold EMS legal, ethical, and communication standards.',
    sections: [
      {
        heading: '5.1 Scene Size-Up, PPE, Hazmat Zones & Responder Safety',
        keyTerms: ['BSI / Standard Precautions', 'Order of Safety (Self -> Crew -> Patient)', 'Hazmat Upwind & Uphill', 'Hot / Warm / Cold Zones', 'ERG Emergency Response Guidebook', 'Body Mechanics (Power Lift)'],
        content: 'Every EMS call starts with Scene Size-Up: Personal Protective Equipment (PPE / Standard Precautions—gloves, eye shield, N95 for TB/airborne, surgical mask for droplet), Scene Safety (priority order: 1. Yourself, 2. Crew/Bystanders, 3. Patient!), Mechanism of Injury / Nature of Illness (MOI/NOI), Number of Patients, and Need for Additional Resources (ALS, Fire, Law Enforcement, Hazmat). On suspected Hazardous Materials scenes, park UPWIND and UPHILL at a safe distance, identify placards through binoculars using the DOT Emergency Response Guidebook (ERG), and respect the three control zones: Hot Zone (exclusion/contaminated—Hazmat-trained technicians ONLY), Warm Zone (decontamination corridor), and Cold Zone (safe command post, triage, and EMS staging/treatment). Protect your back during lifts using the Power Lift (straight locked back, legs/quads drive upward, weight close to torso, palms-up power grip).',
        examples: [
          'Arriving at an overturned tanker truck leaking yellow vapor across the highway, the EMT stops far UPWIND and UPHILL, reads the 4-digit UN placard via binoculars, and notifies Hazmat before approaching.',
          'At a domestic assault call where shouting is still heard inside the house, the EMT stages safely down the block until Law Enforcement secures the scene.',
        ],
        nonExamples: [
          'Rushing straight into a chemical Hot Zone without Hazmat gear to pull out a downed worker turns the EMT into a second casualty.',
          'Bending straight at the waist with locked knees to hoist a 220-lb stretcher causes severe lumbar disc injury.',
        ],
        misconception: 'Thinking EMS treatment takes place inside the Warm Zone—decontamination occurs in the Warm Zone, while EMT staging, treatment, and ambulance transport operate strictly inside the safe COLD Zone!',
        dataRows: [
          ['Safety Priority Order', '1. Self -> 2. Partner/Crew -> 3. Bystanders -> 4. Patient', 'Entering an unsecured violent or chemical scene first'],
          ['Hazmat Control Zones', 'Hot = Hazmat ONLY | Warm = Decon | Cold = EMS Staging & Command', 'Entering the Hot Zone without Hazmat PPE to rescue victims'],
          ['Airborne vs. Droplet PPE', 'Airborne (TB/Measles) = N95/HEPA; Droplet (Flu/Meningitis) = mask', 'Wearing only a loose surgical mask for suspected active TB'],
        ],
        retrieval: [
          'Where should an ambulance park relative to wind direction and slope at a hazardous chemical spill?',
          'Which Hazmat control zone houses EMS Command, treatment, and ambulance staging?',
        ],
        transfer: 'Safety = Self first! Hazmat = Upwind, Uphill, Binoculars + ERG; EMS treats strictly in the COLD Zone after Warm-Zone decon!',
        check: {
          prompt: 'First-arriving EMTs spot an overturned railcar leaking green chlorine vapor with three unconscious workers lying nearby. Where should the crew park and stage immediately?',
          choices: [
            'Upwind and uphill in the Cold Zone',
            'Directly downwind beside the tanker to assess victim pulses rapidly',
            'Inside the Warm Zone decontamination corridor before Hazmat arrives',
            'Inside the chemical Hot Zone wearing standard nitrile gloves and masks',
          ],
          answerIndex: 0,
          rationale: 'EMTs must stage far upwind and uphill in the safe Cold Zone, identify placards with binoculars via the ERG, and wait for Hazmat technicians to rescue and decontaminate victims in the Warm Zone.',
        },
      },
      {
        heading: '5.2 Incident Command System (ICS) & START Mass-Casualty Triage',
        keyTerms: ['Incident Command System (ICS)', 'Span of Control (3-7, Ideal 5)', 'START Triage ("30-2-Can Do")', 'Red (Immediate) / Yellow / Green / Black', 'JumpSTART Pediatric Triage', 'Unified Command'],
        content: 'At a Mass-Casualty Incident (MCI), the Incident Command System (ICS) establishes scalable authority under one Incident Commander with a Span of Control of 3 to 7 subordinates (ideal = 5) across Operations, Planning, Logistics, and Finance/Administration. Rapidly sort adult victims in < 30 seconds each using START Triage ("30-2-Can Do"): Step 1 — Call out "Walk to this area" -> walking wounded = GREEN (Minor); Step 2 — Respirations: if NOT breathing, open airway once -> starts breathing = RED, still apneic = BLACK (Expectant/Deceased); if breathing > 30/min = RED; Step 3 — Perfusion: absent radial pulse OR capillary refill > 2 sec = RED (control major bleeding); Step 4 — Mental Status: unable to follow simple commands = RED; if breathing <= 30, radial pulse present/cap refill <= 2s, AND follows commands = YELLOW (Delayed). For young children (JumpSTART), if apneic with a pulse, deliver 5 rescue breaths first before tagging Black!',
        examples: [
          'A non-walking bus-crash victim breathing 24/min with a strong radial pulse and capillary refill 1.5s who squeezes your fingers on command is tagged YELLOW (Delayed).',
          'A non-walking victim breathing 36/min is immediately tagged RED (Immediate) without needing to complete perfusion or mental-status checks.',
        ],
        nonExamples: [
          'Stopping during primary START triage to perform 15 minutes of full CPR on one apneic pulseless victim while ten Red hemorrhage victims bleed out violates MCI utilitarian triage.',
          'Tagging an ambulatory victim with a bleeding forearm laceration as RED forgets that anyone able to walk to the collection point starts as GREEN (and is re-triaged later).',
        ],
        misconception: 'Forgetting the key JumpSTART pediatric difference—whereas apneic adults remain BLACK if one airway maneuver fails, apneic children WITH a palpable pulse receive 5 rescue breaths first because pediatric arrest is typically respiratory!',
        dataRows: [
          ['START "30-2-Can Do"', 'Walks=GREEN; Apneic after open=BLACK; RR>30 / Cap>2s / No-Cmd=RED', 'Stopping primary START triage to start prolonged CPR on Black'],
          ['JumpSTART Pediatric Rule', 'Apneic child WITH pulse -> open airway + 5 rescue breaths first', 'Tagging an apneic child with a pulse Black without 5 breaths'],
          ['ICS Span of Control', '1 supervisor manages 3-7 personnel (ideal = 5)', 'Having 18 ambulances report directly to one Incident Commander'],
        ],
        retrieval: [
          'Walk through all four color tags of adult START Triage using the "30-2-Can Do" thresholds.',
          'What is the optimal Span of Control under the National Incident Management System (ICS)?',
        ],
        transfer: 'START = Walk (Green) -> Breathe? (No after open = Black; >30 = Red) -> Pulse/Cap > 2s (Red) -> Commands? (No = Red; Yes = Yellow)!',
        check: {
          prompt: 'During START mass-casualty triage at a train derailment, a non-ambulatory adult with a fractured femur has a respiratory rate of 22/min, palpable radial pulse (capillary refill 1.5 sec), and obeys simple commands. Which triage tag applies?',
          choices: [
            'Yellow (Delayed)',
            'Red (Immediate) because every femur fracture automatically fails START',
            'Green (Minor) because the patient speaks clearly and follows directions',
            'Black (Expectant) because the patient cannot walk away unassisted',
          ],
          answerIndex: 0,
          rationale: 'Because the victim cannot walk (not Green), breathes <= 30/min, has radial pulse/capillary refill <= 2s, and follows commands, they pass all three START Red criteria and are tagged Yellow (Delayed).',
        },
      },
      {
        heading: '5.3 Ambulance Operations, Landing Zones & Vehicle Extrication',
        keyTerms: ['Due Regard (Emergency Driving)', 'Intersection Clearing', 'Air-Medical LZ (100 x 100 ft)', 'Helicopter Approach (Front Only, Pilot Eye Contact)', 'Simple vs. Complex Access', 'Rapid Extrication'],
        content: 'Emergency vehicle lights and sirens REQUEST the right-of-way—they never guarantee it; EMS drivers must ALWAYS operate with Due Regard for public safety, coming to a complete stop at red lights and clearing intersections lane-by-lane. When requesting an Air-Medical Helicopter, secure a flat, obstacle-free Landing Zone (LZ) at least 100 x 100 feet free of overhead power lines and loose debris, mark corners cleanly, and NEVER approach a helicopter from the rear tail rotor or uphill—wait for the flight crew to signal and approach strictly from the FRONT in view of the pilot! During Vehicle Extrication, ensure the vehicle is stabilized (chocked/cribbed, ignition off), attempt Simple Access first (try all unlocked doors/windows), and reserve Rapid Extrication (manual C-spine moving directly onto a long board without KED) strictly for immediate life threats (fire, unstable airway, shock, or blocking a critical patient).',
        examples: [
          'If a crash victim inside an upright sedan is alert and stable with isolated neck pain, perform controlled extrication; if the engine compartment catches fire, perform immediate Rapid Extrication!',
          'Briefing ground crews to approach a landed medevac helicopter strictly from the 10-to-2 o\'clock front arc avoids the nearly invisible lethal spinning tail rotor.',
        ],
        nonExamples: [
          'Blasting through a blind red intersection at 45 mph assuming sirens force cross-traffic to stop violates Due Regard and causes the #1 category of fatal ambulance crashes.',
          'Approaching a helicopter from uphill puts rescuer heads dangerously close to low-dipping main rotor blades.',
        ],
        misconception: 'Thinking EMS crews should always break windows immediately before checking door handles—Simple Access always tests unlocked doors and lowers windows first to save time and avoid showering glass on patients.',
        dataRows: [
          ['Ambulance Driving', 'Lights/sirens REQUEST right-of-way; Due Regard; stop at red lights', 'Driving straight through blind red intersections without stopping'],
          ['Air-Medical LZ', 'Minimum 100 x 100 ft flat; no wires; approach FRONT in pilot view', 'Approaching a helicopter from rear tail rotor or uphill slope'],
          ['Rapid Extrication', 'ONLY for immediate life threat (fire, shock, apnea, blocking critical)', 'Using Rapid Extrication on a calm, stable minor fender-bender'],
        ],
        retrieval: [
          'What are the minimum dimensions and key approach safety rules for an air-medical helicopter Landing Zone?',
          'When is Rapid Extrication justified over a deliberate controlled vehicle extrication?',
        ],
        transfer: 'Stop at red lights (Due Regard); LZ >= 100x100 ft, approach FRONT downhill in pilot view; Rapid Extrication = immediate life threat ONLY!',
        check: {
          prompt: 'When transferring a critical trauma patient to a landed air-medical helicopter on slightly sloped terrain, from which exact direction must EMS personnel approach the aircraft once cleared by the flight crew?',
          choices: [
            'From the front on the downhill side',
            'From directly behind the tail boom to avoid main cabin exhaust',
            'From the steep uphill side holding tall IV poles straight overhead',
            'Running briskly underneath spinning blades before rotor crew signals',
          ],
          answerIndex: 0,
          rationale: 'Rescuers must wait for flight-crew clearance and approach strictly from the front (in direct pilot view) on the downhill side to stay clear of both the lethal rear tail rotor and low-dipping uphill main blades.',
        },
      },
      {
        heading: '5.4 EMS Law, Consent/Refusal, HIPAA, Documentation & Radio Comms',
        keyTerms: ['Expressed vs. Implied Consent', 'Informed Refusal (Competent Adult)', 'Duty to Act & Abandonment', 'Negligence (4 Elements)', 'HIPAA Protected Health Information', 'PCR Correction (Single Line + Initials)'],
        content: 'EMS legal practice centers on consent, duty, and clear documentation. Expressed Consent requires a conscious, mentally competent adult to agree explicitly to care; Implied Consent authorizes lifesaving care for unresponsive, severely altered, or unaccompanied injured minors. A conscious, alert, oriented, competent adult has the legal right to Refuse Care (Informed Refusal)—the EMT must clearly explain risks (including death), encourage treatment, obtain a signed refusal + witness, and document thoroughly. Negligence requires proving ALL FOUR elements: Duty to Act, Breach of Duty, Damages/Injury, and Proximate Causation. Abandonment occurs when an EMT terminates care without handing off to an equal or higher medical authority. Protect patient privacy under HIPAA (share PHI strictly with continuity-of-care providers, billing, or mandatory reporting like suspected child/elder abuse). On paper Patient Care Reports (PCRs), NEVER erase or scribble out mistakes—draw a single horizontal line through the error, write the correction, and add your initials and time. Give concise, objective radio reports without patient names (HIPAA) or 10-codes.',
        examples: [
          'When a 52-year-old alert, oriented driver refuses transport after a minor collision, the EMT explains potential internal injury risks, encourages evaluation, documents capacity and risks thoroughly, and obtains a witnessed refusal.',
          'An EMT who leaves an alert chest-pain patient in the ER waiting room without giving a verbal hand-off report to an RN or physician commits Abandonment.',
        ],
        nonExamples: [
          'Broadcasting a patient\'s full name and Social Security number over an unencrypted EMS VHF radio violates HIPAA privacy safeguards.',
          'Using correction fluid (White-Out) or tearing up a paper PCR page after charting the wrong blood pressure looks like legal tampering in court.',
        ],
        misconception: 'Thinking an emancipated minor or a pregnant/married minor cannot give legal Expressed Consent—emancipated minors are legally treated as adults for healthcare consent and refusal decisions.',
        dataRows: [
          ['Consent Types', 'Expressed = competent adult; Implied = unresponsive/emergency minor', 'Treating a calm, oriented refusing adult against their will (Battery)'],
          ['4 Negligence Elements', 'Duty to Act + Breach of Duty + Damages + Proximate Causation', 'Leaving a patient with a lower-level provider (Abandonment)'],
          ['HIPAA & PCR Errors', 'NO patient names on radio; single line + initials on paper PCR', 'Erasing or scribbling out charting errors on a legal PCR'],
        ],
        retrieval: [
          'What four legal elements must a plaintiff establish to prove EMS Negligence?',
          'How should an EMT properly correct an accidental charting mistake on a written Patient Care Report?',
        ],
        transfer: 'Unresponsive = Implied Consent; Abandonment = drop to lower/no handoff; Paper PCR fix = single line + initials + time; NO patient names on radio!',
        check: {
          prompt: 'While completing a written Patient Care Report (PCR) after a trauma call, an EMT notices she accidentally charted a systolic blood pressure of 182 instead of 128. How must she legally correct this error?',
          choices: [
            'Draw one line, write 128, and initial',
            'Cover the wrong digits thickly with opaque white correction tape',
            'Shred the original paper chart and rewrite a brand-new sheet cleanly',
            'Leave the incorrect number unchanged to avoid alerting quality review',
          ],
          answerIndex: 0,
          rationale: 'Because a PCR is a permanent legal medical record, written errors are corrected strictly by drawing a single horizontal line through the mistake (keeping it legible), writing the accurate value, and adding initials and date/time.',
        },
      },
    ],
  },
];

function buildEmtDiagrams(chapters) {
  const specs = [
    {
      id: 'emt-diag-01',
      unit: 1,
      secIdx: 2,
      title: 'EMS Oxygen Delivery Ladder & Cylinder Duration Formula Card',
      caption: 'Maps O2 devices, flow rates, SpO2 targets, and the exact cylinder duration formula with D/E/M factors.',
      asciiDiagram: [
        'DEVICE            | FLOW RATE  | APPROX FiO2 | KEY FIELD RULE',
        '------------------+------------+-------------+------------------------------------',
        'Nasal Cannula     | 1 - 6 LPM  | 24% - 44%   | Mild hypoxia (SpO2 94-99%; COPD 88-92%)',
        'Non-Rebreather    | 10 - 15 LPM| ~90%        | MUST pre-inflate reservoir bag first',
        'BVM + Reservoir   | 15 LPM     | ~100%       | 1s squeeze to chest rise (10/m adult)',
        '',
        'O2 TANK DURATION:  Minutes = ((Gauge PSI - 200) x Tank Factor) / Flow LPM',
        '  Safe Residual = 200 PSI  |  Factors: D = 0.16  |  E = 0.28  |  M = 1.56',
      ].join('\n'),
      altText: 'Reference table listing Nasal Cannula (1-6 LPM, 24-44%), Non-Rebreather Mask (10-15 LPM, ~90%), and BVM (15 LPM, ~100%) alongside the O2 cylinder duration equation ((PSI - 200) x Factor) / LPM with D=0.16, E=0.28, M=1.56.',
      keyTakeaways: [
        'Always subtract the 200 PSI safe residual floor before multiplying by tank factor D=0.16, E=0.28, or M=1.56.',
        'Pre-inflate the Non-Rebreather reservoir bag at 10-15 LPM and limit suction strictly to <= 15s on withdrawal.',
      ],
    },
    {
      id: 'emt-diag-02',
      unit: 2,
      secIdx: 1,
      title: 'AHA BLS CPR Quality Metrics & ACS / Stroke Field Decision Matrix',
      caption: 'Consolidates adult vs. pediatric CPR ratios, AED shockable rhythms, nitroglycerin checks, and CPSS.',
      asciiDiagram: [
        'AHA BLS CPR:  Rate 100-120/min | Full Recoil | Pause < 10s (CCF >= 80%)',
        '  Adult (1 or 2 rescuers):   30:2 | Depth 2.0 - 2.4 in | Rescue: 1 breath / 6s',
        '  Child / Infant (1 resc):   30:2 | Depth >= 1/3 AP    | Rescue: 1 breath / 2-3s',
        '  Child / Infant (2 resc):   15:2 | AED shocks VF & pVT ONLY -> CPR immediately!',
        '',
        'ACS NITRO CHECK:   Prescribed? + SBP >= 100? + NO ED meds (24-48h)? -> 0.4 mg SL q5m (max 3)',
        'STROKE (CPSS):     Facial Droop | Arm Drift | Speech + Glucose Check + Last Known Well (NO ASA!)',
      ].join('\n'),
      altText: 'Quick-reference matrix of AHA BLS CPR rates (100-120/min), ratios (30:2 vs 15:2 two-rescuer peds), AED shockable rhythms (VF/pVT), Nitroglycerin contraindications, and Cincinnati Stroke Scale plus glucose check.',
      keyTakeaways: [
        'Use 15:2 ONLY for 2-rescuer pediatric CPR without an advanced airway; resume compressions immediately after any AED shock.',
        'Check blood glucose and record exact Last Known Well for stroke—and NEVER administer field aspirin to suspected stroke.',
      ],
    },
    {
      id: 'emt-diag-03',
      unit: 3,
      secIdx: 3,
      title: 'Trauma Shock Index, GCS (3-15) & Adult vs. Pediatric Rule of Nines',
      caption: 'Contrasts Shock vs. Cushing Triad, breaks down GCS subscales, and maps adult vs. child Rule of Nines.',
      asciiDiagram: [
        'SHOCK vs. CUSHING TRIAD (ICP):',
        '  Hypovolemic Shock -> LOW BP (<90 late) + HIGH HR + Cool/Pale (Shock Index HR/SBP > 1.0)',
        '  Cushing Triad ICP -> HIGH BP (wide PP) + LOW HR  + Irregular RR (Severe TBI: GCS <= 8)',
        '',
        'RULE OF NINES (Count 2nd & 3rd Degree ONLY):',
        '  ADULT:      Head 9%  | Ant Trunk 18% | Post Trunk 18% | Arm 9% | Leg 18% | Perin 1%',
        '  PEDIATRIC:  Head 18% | Ant Trunk 18% | Post Trunk 18% | Arm 9% | Leg 14%',
        'GCS (3-15):   Eyes (1-4) + Verbal (1-5) + Motor (1-6)  [Absolute minimum = 3]',
      ].join('\n'),
      altText: 'Trauma reference comparing Hypovolemic Shock (low BP, high HR) with Cushing Triad (high BP, low HR), Adult vs. Pediatric Rule of Nines burn percentages, and Glasgow Coma Scale E4+V5+M6 = 3 to 15.',
      keyTakeaways: [
        'Tourniquets go 2-3 inches proximal (never over a joint) with application time recorded and are never loosened in the field.',
        'Rule of Nines counts Partial- and Full-Thickness burns only—pediatric heads carry 18% vs. 9% in adults.',
      ],
    },
    {
      id: 'emt-diag-04',
      unit: 4,
      secIdx: 3,
      title: 'Medical & OB/GYN Emergency Differential + Neonatal Apgar Grid',
      caption: 'Separates Hypoglycemia vs. DKA, Anaphylaxis/Opioid priorities, and neonatal Apgar 0-10 scoring.',
      asciiDiagram: [
        'DIABETIC SPLIT:  Hypoglycemia = Fast, clammy, BGL <60 -> Oral Glucose (ONLY if alert!)',
        '                 DKA          = Slow, dry, fruity breath, Kussmaul RR -> Airway/O2/Transport',
        'TOX & ALLERGY:   Anaphylaxis  -> IM Epinephrine lateral thigh NOW (0.3 mg Adult / 0.15 mg Peds)',
        '                 Opioid Triad -> BVM Ventilation + O2 FIRST -> Intranasal Naloxone',
        '',
        'APGAR (1 & 5 min, 0-2 pts each):',
        '  Appearance (0 blue / 1 acro / 2 pink) | Pulse (0 none / 1 <100 / 2 >=100)',
        '  Grimace (0 none / 1 grimace / 2 cry)  | Activity (0 limp / 1 flex / 2 active) | Resp (0/1/2)',
      ].join('\n'),
      altText: 'Differential table contrasting Hypoglycemia vs. DKA, IM Epinephrine dosing (0.3/0.15 mg) vs. Opioid BVM-first + Naloxone, and the five 0-2 point neonatal Apgar scoring criteria.',
      keyTakeaways: [
        'Give Oral Glucose ONLY if the hypoglycemic patient can sit up and protect their airway; ventilate apneic opioid victims BEFORE Naloxone.',
        'Score neonatal Apgar at 1 and 5 minutes (0-10); tilt 3rd-trimester pregnant patients left lateral to prevent supine hypotension.',
      ],
    },
    {
      id: 'emt-diag-05',
      unit: 5,
      secIdx: 1,
      title: 'START Adult Mass-Casualty Triage ("30-2-Can Do") & Hazmat Zones',
      caption: 'Walks through the 4-step START MCI decision flow alongside Hot/Warm/Cold Hazmat zones.',
      asciiDiagram: [
        'START ADULT TRIAGE ("30-2-Can Do"):',
        '  1. Able to walk?  ---YES---> [GREEN: Minor]',
        '        | NO',
        '  2. Breathing?  --NO--> Open airway -> Still NO --> [BLACK: Expectant] | YES -> [RED]',
        '        | YES (> 30/min ---> [RED: Immediate])',
        '  3. Perfusion: Radial pulse absent OR Cap Refill > 2s?  ---YES---> [RED: Immediate]',
        '        | NO',
        '  4. Follows simple commands?  ---NO---> [RED]  |  ---YES---> [YELLOW: Delayed]',
        'HAZMAT ZONES:  [HOT: Hazmat Only] -> [WARM: Decon] -> [COLD: EMS Staging/Treatment]',
      ].join('\n'),
      altText: 'Flowchart of adult START mass-casualty triage (Walk -> Green; Apneic after airway -> Black; RR > 30, cap refill > 2s/no radial pulse, or cannot follow commands -> Red; otherwise -> Yellow) plus Hot, Warm, and Cold Hazmat zones.',
      keyTakeaways: [
        'Adult START evaluates Walking -> Respirations (<=30) -> Perfusion (radial/<=2s) -> Mental Status (commands) in under 30 seconds.',
        'EMS personnel stage upwind and uphill strictly in the Cold Zone while Hazmat teams handle Hot-Zone rescue and Warm-Zone decon.',
      ],
    },
  ];

  const diagrams = specs.map((d) => ({
    id: d.id,
    domainId: chapters[d.unit - 1].domainId,
    chapterId: chapters[d.unit - 1].id,
    sectionId: chapters[d.unit - 1].sections[d.secIdx].id,
    title: d.title,
    caption: d.caption,
    format: 'text-diagram',
    asciiDiagram: d.asciiDiagram,
    altText: d.altText,
    requiredForComprehension: false,
    keyTakeaways: d.keyTakeaways,
    references: unitReferences(d.unit),
  }));

  const diagramPlacements = diagrams.map((d) => ({
    diagramId: d.id,
    chapterId: d.chapterId,
    sectionId: d.sectionId,
    position: 'after-table',
    optionalVisual: true,
  }));

  return { diagrams, diagramPlacements };
}

module.exports = {
  EMT_CHAPTER_SPECS,
  buildEmtDiagrams,
};
