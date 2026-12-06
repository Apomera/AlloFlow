'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for NREMT Paramedic (NRP) (`nremt-paramedic-foundation-pilot`).

const NREMT_PARAMEDIC_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Advanced Airway Management, Capnography, RSI & Respiratory Emergencies',
    summary: 'Master direct and video laryngoscopy, supraglottic rescue, surgical cricothyrotomy, waveform capnography, RSI pharmacology, mechanical ventilation settings, and acute respiratory resuscitation.',
    sections: [
      {
        heading: 'Advanced Airway Anatomy, Laryngoscopy, ETI, Supraglottic Airways & Cricothyrotomy',
        keyTerms: ['Macintosh vs Miller blade', 'vallecula', 'Bougie introducer', 'supraglottic airway rescue', 'surgical cricothyrotomy'],
        content: 'Definitive prehospital airway control begins with precise upper-airway anatomy and blade mechanics. During direct laryngoscopy, a curved Macintosh blade tip seats in the vallecula—the space anterior to the epiglottis—indirectly elevating the epiglottis via the hyoepiglottic ligament, whereas a straight Miller blade passes directly beneath the epiglottis to lift it anteriorly, making Miller blades especially advantageous in infants with large floppy epiglottises. Video laryngoscopy improves glottic visualization during cervical inline stabilization, though curved rigid stylets require careful tube delivery through the vocal cords. When vocal cord visualization is restricted (Cormack-Lehane Grade III), an elastic gum bougie provides tactile tracheal-ring clicks and hold-up before railroading the endotracheal tube. Supraglottic airways such as the i-gel or King LT deliver rapid rescue ventilation when endotracheal intubation fails, yet they do not completely seal against gross aspiration. When a "cannot intubate, cannot oxygenate" emergency arises from upper-airway obstruction or massive facial trauma, emergency surgical cricothyrotomy through the cricothyroid membrane (between the thyroid and cricoid cartilages) establishes a definitive tracheal airway.',
        examples: [
          'Adult direct laryngoscopy with a Macintosh #3 or #4 blade places the tip into the vallecula and lifts upward and forward along the handle axis without rocking backward on upper incisors.',
          'When two laryngoscopy attempts fail despite optimal positioning and a bougie, immediately transition to a supraglottic airway (i-gel or King LT) to restore oxygenation rather than repeating traumatic passes.',
          'Palpating the midline depression just inferior to the thyroid cartilage prominence (laryngeal prominence) and superior to the cricoid ring identifies the cricothyroid membrane for surgical cricothyrotomy.',
        ],
        nonExamples: [
          'Levering the laryngoscope handle backward against the maxillary teeth to force a view of the glottis, risking dental avulsion and obscuring the cords.',
          'Attempting needle or surgical cricothyrotomy through the thyrohyoid membrane above the thyroid cartilage, where major laryngeal vessels and nerves course.',
        ],
        misconception: 'Paramedic candidates often treat endotracheal intubation as mandatory on every critically ill patient, forgetting that prolonged failed attempts cause lethal peri-intubation hypoxia when a supraglottic airway or BVM with PEEP restores oxygenation faster.',
        dataRows: [
          ['Macintosh vs Miller', 'Mac sits in vallecula (indirect lift); Miller lifts epiglottis directly', 'Inserting a Macintosh blade beneath the epiglottis or rocking on teeth'],
          ['Bougie & Rescue SGA', 'Tracheal clicks/hold-up guide ETT; i-gel/King LT rescue failed ETI', 'Persisting with 4+ laryngoscopy passes while SpO2 drops below 85%'],
          ['Surgical Cricothyrotomy', 'Vertical skin incision, horizontal cricothyroid membrane stab, 6.0 ETT', 'Incising through the thyrohyoid space or performing cric before CICO'],
        ],
        retrieval: [
          'How do tip placement and epiglottis elevation differ between curved Macintosh and straight Miller blades?',
          'Which anatomical landmarks border the cricothyroid membrane during emergency surgical cricothyrotomy?',
        ],
        transfer: 'Match airway escalation cleanly: optimize positioning and preoxygenation -> Mac (vallecula) / Miller (under epiglottis) + bougie -> supraglottic rescue -> surgical cricothyrotomy for true CICO.',
        check: {
          prompt: 'During direct laryngoscopy with a curved Macintosh blade, into which exact anatomical space should the paramedic advance the blade tip?',
          choices: [
            'The vallecula',
            'The piriform fossa recess',
            'The posterior arytenoid fold',
            'The subglottic cricoid ring',
          ],
          answerIndex: 0,
          rationale: 'A curved Macintosh blade tip seats in the vallecula anterior to the epiglottis, applying tension to the hyoepiglottic ligament to lift the epiglottis indirectly and expose the vocal cords.',
        },
      },
      {
        heading: 'Waveform Capnography (ETCO2 35–45 mmHg, Shark-Fin, Drop to Zero & ROSC Spike)',
        keyTerms: ['waveform capnography', 'ETCO2 35-45 mmHg', 'shark-fin bronchospasm', 'esophageal flatline', 'ROSC capnography spike'],
        content: 'Continuous waveform capnography is the gold standard for confirming endotracheal tube placement and continuously tracking ventilation, perfusion, and cellular metabolism. A normal capnogram displays a crisp rectangular four-phase waveform with an end-tidal CO2 (ETCO2) of 35–45 mmHg: Phase I is anatomical dead space baseline (0 mmHg), Phase II is the rapid expiratory upstroke, Phase III is the flat alveolar plateau terminating at the peak ETCO2 point, and Phase IV is the sharp inspiratory downstroke back to zero. An abrupt loss of waveform to a flat line at 0 mmHg after intubation indicates esophageal intubation, tube dislodgement, ventilator disconnection, or complete airway obstruction. A sloped, upsloping Phase III "shark-fin" contour signifies lower-airway bronchospasm and unequal alveolar emptying in asthma or COPD. During cardiac arrest resuscitation, maintaining ETCO2 above 10–20 mmHg verifies effective chest compressions, whereas a sudden abrupt rise of 10–20+ mmHg (often jumping above 35–40 mmHg) is the earliest physiologic indicator of Return of Spontaneous Circulation (ROSC).',
        examples: [
          'Post-intubation sudden drop from 38 mmHg to a flat 0 mmHg line demands immediate tube re-verification and extubation if tracheal placement cannot be confirmed.',
          'A severe asthmatic showing a steep shark-fin capnogram with ETCO2 rising from 32 mmHg to 54 mmHg signals worsening air trapping and impending ventilatory exhaustion.',
          'During CPR, ETCO2 climbs abruptly from 16 mmHg to 44 mmHg mid-cycle, prompting pulse verification at the next rhythm check to confirm ROSC.',
        ],
        nonExamples: [
          'Relying on bilateral chest auscultation or tube fogging alone while ignoring a flatline capnograph after placing an endotracheal tube.',
          'Interpreting an elevated Phase I baseline above 5 mmHg as bronchospasm rather than CO2 rebreathing from faulty exhalation valves or inadequate fresh gas flow.',
        ],
        misconception: 'Many clinicians equate rising ETCO2 solely with hypoventilation and falling ETCO2 solely with hyperventilation, overlooking that sudden drops in cardiac output, massive pulmonary embolism, or severe shock also plummet ETCO2 despite unchanged ventilation.',
        dataRows: [
          ['Normal Capnogram', 'Rectangular box waveform · ETCO2 35–45 mmHg · Baseline returns to 0', 'Assuming breath sounds confirm ETT placement despite 0 mmHg waveform'],
          ['Shark-Fin vs Rebreathing', 'Sloped Phase III = bronchospasm; elevated baseline (>0) = rebreathing', 'Treating CO2 rebreathing with albuterol instead of checking circuit valves'],
          ['Arrest & Perfusion Trends', 'CPR quality >=10–20 mmHg; abrupt spike = ROSC; sudden drop = PE/shock', 'Hyperventilating a shock patient whose low ETCO2 reflects poor perfusion'],
        ],
        retrieval: [
          'What four physiologic or mechanical emergencies cause a sudden flatline drop of ETCO2 to zero in an intubated patient?',
          'How does a shark-fin waveform differ visually and clinically from CO2 rebreathing on a capnogram?',
        ],
        transfer: 'Read every capnogram by shape, baseline, and numeric trend: flatline = misplaced/disconnected tube, shark-fin = bronchospasm, elevated baseline = rebreathing, and CPR spike = ROSC.',
        check: {
          prompt: 'During active cardiopulmonary resuscitation of an intubated cardiac arrest patient, what clinical event does an abrupt ETCO2 jump from 15 mmHg to 42 mmHg signal?',
          choices: [
            'Return of spontaneous circulation',
            'Acute esophageal tube dislodgement',
            'Severe bilateral tension pneumothorax',
            'Complete circuit exhalation disconnection',
          ],
          answerIndex: 0,
          rationale: 'A sudden sustained jump in ETCO2 during CPR reflects restored pulmonary blood flow delivering accumulated venous carbon dioxide to the alveoli, heralding Return of Spontaneous Circulation (ROSC).',
        },
      },
      {
        heading: 'Rapid Sequence Intubation (RSI): Preoxygenation, Induction & Paralytic Agents',
        keyTerms: ['Rapid Sequence Intubation', 'apneic oxygenation', 'etomidate vs ketamine', 'succinylcholine hyperkalemia', 'rocuronium neuromuscular blockade'],
        content: 'Rapid Sequence Intubation (RSI)—or Medication-Assisted Intubation—pairs a rapid-onset induction sedative with a neuromuscular blocker to achieve optimal intubating conditions while minimizing aspiration risk. Successful RSI follows the 7 Ps: Preparation, Preoxygenation (3–5 minutes of high-flow oxygen plus 15 L/min nasal cannula apneic oxygenation to wash out alveolar nitrogen), Pretreatment/Resuscitation ("resuscitate before you intubate" to correct hypotension and hypoxia), Paralysis with Induction, Positioning, Placement with waveform capnography proof, and Post-intubation sedation/analgesia. Etomidate (0.3 mg/kg IV) offers rapid onset and minimal hemodynamic drop, making it ideal for head-injured or hypotensive patients, whereas Ketamine (1.5–2 mg/kg IV) provides dissociative anesthesia, sympathetic support, and bronchodilation favored in septic shock and status asthmaticus. For paralysis, Succinylcholine (1.5 mg/kg IV) acts depolarizingly in 45–60 seconds for 5–10 minutes but is strictly contraindicated in hyperkalemia, major burns/crush injury >24–48 hours, neuromuscular disorders, and malignant hyperthermia history; Rocuronium (1.0–1.2 mg/kg IV) is a non-depolarizing alternative lasting 45–60 minutes without potassium release.',
        examples: [
          'For an 80 kg hypotensive trauma patient needing RSI, Etomidate 0.3 mg/kg equals 24 mg IV (12 mL of 2 mg/mL) paired with Rocuronium 1.2 mg/kg = 96 mg IV.',
          'For a 70 kg severe status asthmaticus patient with BP 102/64 mmHg, Ketamine 2 mg/kg (140 mg IV) provides bronchodilation and hemodynamic stability during induction.',
          'Before pushing induction drugs in a septic patient with BP 76/44 mmHg, administer isotonic fluid boluses or push-dose pressors to prevent post-intubation cardiac arrest.',
        ],
        nonExamples: [
          'Administering Succinylcholine to a dialysis patient with peaked T waves on ECG or a burn survivor 5 days post-injury, risking lethal hyperkalemic arrest.',
          'Forgetting continuous post-intubation analgesia and sedation after giving long-acting Rocuronium, leaving a paralyzed patient awake and terrified.',
        ],
        misconception: 'Many paramedics focus solely on picking induction and paralytic doses while skipping pre-RSI hemodynamic resuscitation; peri-intubation hypotension and desaturation from switching to positive-pressure ventilation kill more patients than difficult anatomy.',
        dataRows: [
          ['Induction Agents', 'Etomidate 0.3 mg/kg (neutral BP) · Ketamine 1.5–2 mg/kg (bronchodilator)', 'Inducing a hypotensive patient with high-dose propofol or midazolam'],
          ['Paralytic Agents', 'Succinylcholine 1.5 mg/kg (depolarizing) · Rocuronium 1.0–1.2 mg/kg', 'Giving Succinylcholine to hyperkalemic, crush >48h, or burn patients'],
          ['7 Ps & Resuscitation', 'Preoxygenate 3–5 min + apneic O2; fix shock BEFORE pushing RSI drugs', 'Leaving a rocuronium-paralyzed patient without ongoing post-ETI sedation'],
        ],
        retrieval: [
          'Which clinical conditions strictly contraindicate Succinylcholine and mandate switching to Rocuronium?',
          'Why is Ketamine frequently preferred over Etomidate for RSI in refractory status asthmaticus or septic shock?',
        ],
        transfer: 'Resuscitate hypoxia and hypotension before pushing RSI drugs, match Etomidate/Ketamine to hemodynamics and bronchospasm, screen for Succinylcholine hyperkalemia contraindications, and maintain post-intubation sedation.',
        check: {
          prompt: 'Which neuromuscular blocking agent should be selected instead of Succinylcholine for RSI in a renal failure patient presenting with widened QRS complexes and peaked T waves?',
          choices: [
            'Rocuronium',
            'Etomidate induction bolus',
            'Succinylcholine half dose',
            'Midazolam sedative drip',
          ],
          answerIndex: 0,
          rationale: 'Rocuronium is a non-depolarizing neuromuscular blocker that does not trigger potassium efflux, making it the safe RSI paralytic when hyperkalemia contraindicates Succinylcholine.',
        },
      },
      {
        heading: 'Mechanical Ventilation, BiPAP/CPAP, Tidal Volume (6–8 mL/kg IBW) & Airway Pressures',
        keyTerms: ['lung-protective tidal volume', 'ideal body weight IBW', 'PEEP recruitment', 'peak vs plateau pressure', 'auto-PEEP breath stacking'],
        content: 'Modern prehospital ventilation prioritizes lung-protective settings calculated from Ideal Body Weight (IBW based on height and sex—NOT actual obese body weight!). Standard initial tidal volume (Vt) is 6–8 mL/kg IBW (6 mL/kg IBW for ARDS and lung injury to avoid volutrauma), paired with physiological PEEP of 5 cmH2O (titrated upward for refractory hypoxemia in pulmonary edema or ARDS). Differentiating airway pressures pinpoints acute ventilator alarms: Peak Inspiratory Pressure (PIP) reflects total airway resistance PLUS alveolar compliance, whereas Plateau Pressure (Pplat, measured during an inspiratory hold and kept <= 30 cmH2O) reflects alveolar compliance alone. High PIP with a NORMAL Pplat signals increased airway resistance (bronchospasm, kinked tube, mucus plug, biting ETT), whereas BOTH high PIP and high Pplat indicate poor lung compliance (ARDS, pulmonary edema, tension pneumothorax, mainstem intubation). In obstructive lung disease (asthma/COPD), use lower respiratory rates (8–10/min), prolonged expiratory phases (I:E 1:4–1:5), and watch for auto-PEEP (breath stacking); if hypotension strikes, disconnect the circuit briefly to allow full exhalation. Noninvasive CPAP and BiPAP recruit alveoli and cut work of breathing in alert CHF and COPD patients.',
        examples: [
          'A 70-inch male has an IBW of 50 + 2.3 x 10 = 73 kg; at 6 mL/kg IBW for ARDS, target tidal volume is approximately 440 mL regardless of whether he weighs 130 kg.',
          'An intubated patient triggers a high-pressure alarm with PIP 42 cmH2O and Pplat 19 cmH2O; the wide PIP-Pplat gradient (23 cmH2O) points to airway obstruction—suction the tube or treat bronchospasm.',
          'An intubated asthmatic develops sudden hypotension with stacked capnography waves; disconnecting the ventilator for 15–20 seconds vents trapped auto-PEEP and restores venous return.',
        ],
        nonExamples: [
          'Setting tidal volume using actual body weight (e.g., 8 mL/kg x 140 kg = 1,120 mL), causing severe barotrauma and acute lung injury.',
          'Placing an obtunded, vomiting, or hypotensive patient on CPAP/BiPAP instead of securing a definitive airway.',
        ],
        misconception: 'Paramedics frequently raise respiratory rate to normalize CO2 in severe asthma or COPD on a ventilator; faster rates shorten expiratory time, worsen auto-PEEP breath stacking, and trigger obstructive shock.',
        dataRows: [
          ['Lung-Protective Vt', '6–8 mL/kg IBW (6 mL/kg ARDS); Pplat <= 30 cmH2O; initial PEEP 5 cmH2O', 'Calculating tidal volume from actual obese weight instead of height IBW'],
          ['PIP vs Plateau Pressure', 'High PIP + Normal Pplat = resistance; High PIP + High Pplat = compliance', 'Decompressing a chest when a kinked tube or mucus plug caused high PIP'],
          ['Asthma/COPD Vent Strategy', 'Low RR (8–10/min), long I:E (1:4–1:5), permissive hypercapnia, disconnect if auto-PEEP', 'Increasing ventilator rate to 22/min in an asthmatic with breath stacking'],
        ],
        retrieval: [
          'How do Peak Inspiratory Pressure (PIP) and Plateau Pressure (Pplat) separate a mucus plug from a tension pneumothorax?',
          'What is the immediate bedside intervention when an intubated asthmatic becomes hypotensive from severe auto-PEEP?',
        ],
        transfer: 'Dose tidal volume strictly by height-derived IBW (6–8 mL/kg), keep Pplat <= 30 cmH2O, split resistance (PIP only) from compliance (PIP + Pplat), and protect long exhalation in obstructive airways.',
        check: {
          prompt: 'An intubated adult triggers high ventilator alarms with Peak Inspiratory Pressure at 44 cmH2O and Plateau Pressure at 20 cmH2O. Which defect explains this pattern?',
          choices: [
            'Increased airway resistance',
            'Acute bilateral alveolar ARDS stiffness',
            'Large unilateral tension pneumothorax',
            'Severe cardiogenic pulmonary edema',
          ],
          answerIndex: 0,
          rationale: 'A markedly elevated PIP paired with a normal Plateau Pressure (<= 30 cmH2O) demonstrates a wide resistive gradient caused by airway resistance such as bronchospasm, secretions, or a kinked tube.',
        },
      },
      {
        heading: 'Critical Respiratory Emergencies: Status Asthmaticus, COPD, PE, Edema & Tension Pneumothorax',
        keyTerms: ['status asthmaticus silent chest', 'hypoxic drive myth vs Haldane', 'flash pulmonary edema CPAP', 'massive pulmonary embolism', 'needle thoracostomy decompression'],
        content: 'Rapid pattern recognition drives survival across life-threatening respiratory emergencies. Status asthmaticus escalating to a "silent chest" (diminished air movement, fatigue, rising ETCO2) requires continuous nebulized albuterol/ipratropium, IV corticosteroids (methylprednisolone), IV magnesium sulfate (2 g over 10–20 min for smooth-muscle relaxation), and IM/IV epinephrine if refractory. In COPD exacerbations, titrate oxygen to SpO2 88%–92% to avoid V/Q mismatching and Haldane-effect hypercapnia while deploying BiPAP/CPAP early. Acute cardiogenic ("flash") pulmonary edema responds dramatically to high-dose CPAP (5–10 cmH2O) paired with high-dose sublingual or IV nitroglycerin to slash preload and afterload. Suspect acute pulmonary embolism (PE) with sudden pleuritic dyspnea, tachycardia, clear lungs, hypoxia, and low ETCO2 alongside deep venous thrombosis risk factors (immobilization, recent surgery, malignancy). Tension pneumothorax produces progressive obstructive shock—absent unilateral breath sounds, hypotension, JVD, and rising airway pressures—mandating immediate needle thoracostomy at the 4th–5th intercostal space anterior/mid-axillary line (preferred adult site) or 2nd intercostal space midclavicular line.',
        examples: [
          'A silent-chest asthmatic failing three back-to-back albuterol nebulizers receives 2 g IV magnesium sulfate over 15 minutes and 0.3 mg IM epinephrine 1:1,000.',
          'A hypertensive patient with BP 214/118 mmHg and diffuse bilateral crackles receives immediate CPAP at 10 cmH2O plus repeated nitroglycerin, avoiding unnecessary furosemide delays.',
          'A trauma or ventilated patient with BP 72/48 mmHg, absent right breath sounds, and soaring PIP undergoes immediate right 4th–5th ICS anterior axillary needle decompression.',
        ],
        nonExamples: [
          'Withholding supplemental oxygen from a severely hypoxic COPD patient (SpO2 76%) out of fear of eliminating hypoxic respiratory drive.',
          'Waiting for tracheal deviation before decompressing a hypotensive patient with absent unilateral breath sounds (tracheal shift is a late, inconsistent sign!).',
        ],
        misconception: 'Many trainees still prioritize furosemide over CPAP and nitroglycerin in flash pulmonary edema; most acute sympathetic crashing pulmonary edema patients are volume-redistributed rather than volume-overloaded, so CPAP and nitrates provide rapid rescue.',
        dataRows: [
          ['Status Asthmaticus', 'Continuous albuterol/ipratropium, IV steroids, Mag 2 g IV, IM/IV epi', 'Assuming quiet breath sounds mean bronchospasm is improving'],
          ['Flash Pulmonary Edema', 'CPAP 5–10 cmH2O + aggressive nitroglycerin to drop preload/afterload', 'Giving a fluid bolus or delaying CPAP to wait for IV diuretics'],
          ['Tension Pneumothorax', 'Immediate needle decompression (4th–5th ICS AAL/MAL or 2nd ICS MCL)', 'Waiting for late tracheal deviation before decompressing shock'],
        ],
        retrieval: [
          'What adult anatomical site is preferred for contemporary needle thoracostomy in tension pneumothorax?',
          'Why is CPAP combined with nitroglycerin first-line prehospital therapy for acute hypertensive pulmonary edema?',
        ],
        transfer: 'Spot silent-chest asthma early for Mag/epi, target SpO2 88%–92% with NIV in COPD, crush flash edema with CPAP + nitroglycerin, suspect PE in clear-lung hypoxia, and decompress tension pneumothorax immediately.',
        check: {
          prompt: 'Which adult thoracic landmark is preferred under current trauma guidelines for needle thoracostomy decompression of a tension pneumothorax?',
          choices: [
            '4th–5th ICS anterior axillary line',
            '7th–8th ICS posterior scapular line',
            '1st ICS substernal paravertebral space',
            '9th ICS left subcostal abdominal border',
          ],
          answerIndex: 0,
          rationale: 'Current adult trauma guidelines favor the 4th or 5th intercostal space at the anterior-to-midaxillary line because chest wall thickness is lower there than at the anterior 2nd ICS MCL.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Cardiology, 12-Lead ECG Localization, Dysrhythmias & ACLS Resuscitation',
    summary: 'Interpret 12-lead ECG contiguous territories and right ventricular infarction, manage bradycardias and tachycardias with ACLS pharmacology and electrical therapy, and execute cardiac arrest and ACS resuscitation.',
    sections: [
      {
        heading: 'Cardiac Electrophysiology, 12-Lead Axis, Contiguous MI Localization & Right Ventricular MI',
        keyTerms: ['contiguous STEMI leads', 'inferior MI II III aVF', 'anterior MI V1-V4', 'right ventricular MI V4R', 'Sgarbossa criteria LBBB'],
        content: 'Accurate 12-lead ECG interpretation localizes coronary occlusion and prevents catastrophic medication errors. Electrical impulse travels SA node -> AV node -> Bundle of His -> Right/Left Bundle Branches -> Purkinje fibers; normal PR interval is 0.12–0.20 s (3–5 small boxes), normal QRS is < 0.12 s (< 3 small boxes), and normal QRS axis lies between -30 and +90 degrees (upright QRS in Leads I and II). Memorize contiguous STEMI territories (>= 1 mm ST elevation in >= 2 contiguous leads, or >= 2 mm in V2–V3 in men): Inferior (II, III, aVF — Right Coronary Artery 80%), Septal (V1–V2 — LAD), Anterior (V3–V4 — LAD), High Lateral (I, aVL — Left Circumflex), Low Lateral (V5–V6 — LCx/LAD), and Posterior (horizontal ST depression V1–V3 with tall R waves, confirmed by ST elevation in posterior leads V7–V9). Whenever an Inferior STEMI appears in II, III, and aVF (especially when ST elevation in III exceeds II), ALWAYS acquire a Right-Sided V4R lead! Up to 40% of inferior STEMIs involve the Right Ventricle, making cardiac output strictly preload-dependent—nitroglycerin and morphine are CONTRAINDICATED because venodilation causes profound hypotension; treat RV hypotension with cautious isotonic saline boluses.',
        examples: [
          'ST elevation in Leads II, III, and aVF with reciprocal ST depression in I and aVL indicates an Inferior STEMI; obtaining V4R shows 2 mm ST elevation, confirming RVMI and contraindicating nitroglycerin.',
          'ST elevation across V1, V2, V3, and V4 reflects an extensive Anteroseptal STEMI from proximal Left Anterior Descending (LAD) occlusion carrying high cardiogenic shock risk.',
          'Tall R waves and deep horizontal ST depression in V1–V3 warrant posterior leads V7–V9 to uncover an isolated Posterior STEMI.',
        ],
        nonExamples: [
          'Administering sublingual nitroglycerin to a hypotensive Inferior/RVMI patient with BP 94/60 mmHg and ST elevation in V4R.',
          'Ignoring reciprocal ST depression in Leads I and aVL, which strongly validates true inferior STEMI over benign pericarditis.',
        ],
        misconception: 'Paramedics sometimes withhold nitroglycerin only when SBP is already below 90 mmHg, forgetting that a normotensive Inferior STEMI with right ventricular involvement (V4R positive) can crash into profound shock after a single 0.4 mg tablet.',
        dataRows: [
          ['Contiguous Territories', 'Inf: II/III/aVF · Ant: V1–V4 · Lat: I/aVL/V5–V6 · Post: V7–V9', 'Confusing Lead aVR elevation with standard inferior localization'],
          ['RVMI Rule (V4R)', 'Inferior MI -> get V4R; NO nitro/morphine; give cautious IV fluid', 'Giving nitroglycerin to an inferior STEMI before checking V4R/BP'],
          ['Normal Intervals & Axis', 'PR 0.12–0.20 s · QRS < 0.12 s · Axis -30 to +90 (Lead I+, II+)', 'Measuring PR interval from the end of P instead of onset of P'],
        ],
        retrieval: [
          'Which coronary artery and contiguous leads define an Inferior STEMI, and which extra lead must be acquired immediately?',
          'Why can a single dose of nitroglycerin trigger severe hypotension in a Right Ventricular myocardial infarction?',
        ],
        transfer: 'Map every 12-lead by contiguous territory (Inferior II/III/aVF, Anterior V1–V4, Lateral I/aVL/V5–V6, Posterior V7–V9), check V4R on every inferior STEMI, and protect RV preload by avoiding nitrates.',
        check: {
          prompt: 'A 12-lead ECG reveals 3 mm ST elevation in Leads II, III, and aVF alongside 2 mm ST elevation in right-sided lead V4R. Which medication is contraindicated?',
          choices: [
            'Nitroglycerin',
            'Chewable aspirin 324 mg',
            'Isotonic crystalloid fluid bolus',
            'Supplemental nasal cannula oxygen',
          ],
          answerIndex: 0,
          rationale: 'ST elevation in II, III, aVF plus V4R confirms a preload-dependent Right Ventricular MI; nitroglycerin causes venous pooling that drops RV filling and precipitates severe hypotension.',
        },
      },
      {
        heading: 'Bradyarrhythmias & AV Blocks (1st, Mobitz I/II, 3rd Degree, Atropine & Pacing)',
        keyTerms: ['Mobitz I Wenckebach', 'Mobitz II infranodal block', 'third-degree complete heart block', 'atropine 1 mg IV', 'transcutaneous pacing capture'],
        content: 'Symptomatic bradycardia (heart rate typically < 50/min accompanied by hypotension, altered mental status, ischemic chest pain, acute heart failure, or signs of shock) demands rapid rhythm classification and escalation. Distinguish the four AV blocks by P-to-QRS relationship: First-Degree AV Block has a constant prolonged PR > 0.20 s with every P conducted; Second-Degree Type I (Mobitz I / Wenckebach) shows progressive PR lengthening until a QRS drops ("longer, longer, longer, drop"); Second-Degree Type II (Mobitz II) exhibits constant PR intervals on conducted beats with sudden dropped QRS complexes and high risk of complete arrest; Third-Degree (Complete Heart Block) displays total AV dissociation where independent P waves march regularly alongside a slower regular junctional or ventricular escape rhythm. Under current ACLS guidelines, first-line pharmacology for symptomatic bradycardia is Atropine 1 mg IV/IO every 3–5 minutes (maximum 3 mg). Because atropine acts vagolytically at the AV node, it is typically INEFFECTIVE in infranodal Mobitz II and wide-complex Third-Degree blocks—do NOT delay immediate Transcutaneous Pacing (TCP), verifying BOTH electrical capture (wide QRS after every pacer spike) and mechanical capture (palpable femoral/carotid pulse matching the paced rate), or starting an Epinephrine (2–10 mcg/min) or Dopamine (5–20 mcg/kg/min) infusion.',
        examples: [
          'A diaphoretic 74-year-old with BP 78/46 mmHg and sinus bradycardia at 38/min receives Atropine 1 mg IV immediately while pacing pads are positioned.',
          'A dizzy patient in wide-complex Third-Degree Heart Block at 32/min with BP 74/42 mmHg moves directly to sedated Transcutaneous Pacing (e.g., rate 70/min, increasing mA until electrical + mechanical capture).',
          'Checking a femoral or right radial pulse after electrical capture appears on the monitor confirms true mechanical capture rather than false pacing artifact.',
        ],
        nonExamples: [
          'Treating an asymptomatic marathon runner with sinus bradycardia at 44/min and BP 122/76 mmHg using atropine or transcutaneous pacing.',
          'Relying on 3 successive doses of atropine over 15 minutes for a crashing wide-complex Third-Degree Heart Block instead of pacing immediately.',
        ],
        misconception: 'Many candidates still memorize the outdated 0.5 mg atropine dose; current AHA ACLS guidelines specify Atropine 1 mg IV bolus every 3–5 minutes up to 3 mg max, and advise immediate TCP or pressor infusion for unstable infranodal high-grade blocks.',
        dataRows: [
          ['AV Block Patterns', '1st: PR>0.20 · Mobitz I: PR lengthens+drop · Mobitz II: constant PR+drop · 3rd: AV dissociation', 'Confusing irregular Mobitz I with regular complete AV dissociation'],
          ['ACLS First-Line Dose', 'Atropine 1 mg IV q3–5m (max 3 mg); bypass/do not delay TCP in 2nd II / 3rd', 'Administering outdated 0.5 mg atropine or delaying TCP in 3rd-degree block'],
          ['TCP & Infusions', 'Verify electrical + mechanical capture; Epi 2–10 mcg/min or Dopamine 5–20 mcg/kg/min', 'Confirming pacing success by monitor spikes without checking a pulse'],
        ],
        retrieval: [
          'How do Mobitz Type II and Third-Degree Complete Heart Block differ in PR-interval behavior, and why is atropine often ineffective in both?',
          'What two findings confirm successful Transcutaneous Pacing before lowering your guard?',
        ],
        transfer: 'Treat only SYMPTOMATIC bradycardia: give Atropine 1 mg IV q3–5m (max 3 mg), go straight to TCP (verify electrical + mechanical capture) for unstable Mobitz II or 3rd-degree block, and prepare Epi/Dopamine infusions.',
        check: {
          prompt: 'An ECG strip shows regular P waves at 84/min marching completely independently of regular wide QRS escape beats at 34/min with variable PR intervals. Identify this rhythm.',
          choices: [
            'Third-degree heart block',
            'Mobitz Type I Wenckebach rhythm',
            'Sinus bradycardia with first-degree delay',
            'Multifocal atrial tachycardia with aberrancy',
          ],
          answerIndex: 0,
          rationale: 'Independent regular atrial P waves marching through slower regular ventricular escape complexes with no fixed PR relationship defines Third-Degree (Complete) AV Heart Block.',
        },
      },
      {
        heading: 'Tachyarrhythmias (SVT, A-Fib/Flutter, Monomorphic VT, Torsades & Cardioversion)',
        keyTerms: ['synchronized cardioversion', 'unstable tachycardia criteria', 'adenosine 6 mg 12 mg', 'polymorphic VT Torsades', 'magnesium sulfate 2 g'],
        content: 'When confronting a pulse-bearing tachyarrhythmia (typically HR >= 150/min), first answer ONE binary question: IS THE PATIENT UNSTABLE? Instability criteria are hypotension, acutely altered mental status, signs of shock, ischemic chest discomfort, or acute heart failure. Any UNSTABLE tachyarrhythmia with a pulse requires immediate SYNCHRONIZED CARDIOVERSION (with procedural sedation when time allows—except polymorphic VT/Torsades, which requires unsynchronized high-energy defibrillation because the monitor cannot reliably sync to chaotic complexes!). For STABLE tachycardias, classify QRS width (< 0.12 s narrow vs. >= 0.12 s wide) and regularity: (1) Stable Regular Narrow-Complex SVT -> vagal maneuvers (modified Valsalva), then rapid IV push Adenosine 6 mg followed by a 20 mL saline flush, repeating with 12 mg if needed; (2) Stable Irregular Narrow-Complex Atrial Fibrillation / Atrial Flutter -> rate control with diltiazem or beta-blockers (NEVER give AV-nodal blockers like adenosine, verapamil, or diltiazem in pre-excited WPW A-Fib, which accelerates ventricular fibrillation!); (3) Stable Regular Wide-Complex Monomorphic VT -> Amiodarone 150 mg IV over 10 minutes (or Procainamide / Lidocaine); (4) Polymorphic VT / Torsades de Pointes (twisting-of-the-points with prolonged QT) -> Magnesium Sulfate 2 g IV over 10–20 minutes if stable, or immediate defibrillation if unstable/pulseless.',
        examples: [
          'A 56-year-old with narrow regular SVT at 196/min, BP 74/48 mmHg, and confusion undergoes immediate synchronized cardioversion starting at 50–100 J biphasic.',
          'A stable 34-year-old with regular narrow SVT at 188/min and BP 118/74 mmHg fails modified Valsalva and converts after Adenosine 6 mg rapid IV push through a proximal antecubital vein.',
          'A patient with chronic hypomagnesemia presents in recurrent stable Torsades de Pointes; Magnesium Sulfate 2 g IV stabilizes myocardial membranes and terminates the arrhythmia.',
        ],
        nonExamples: [
          'Delivering unsynchronized defibrillation to a conscious unstable Monomorphic VT patient, risking R-on-T precipitation of ventricular fibrillation.',
          'Administering IV diltiazem or adenosine to an irregularly irregular wide-complex tachycardia representing pre-excited Wolff-Parkinson-White (WPW) atrial fibrillation.',
        ],
        misconception: 'Test-takers frequently pick Adenosine for unstable SVT or choose Synchronized Cardioversion for Polymorphic VT; remember Unstable = Electricity NOW, and Polymorphic VT cannot synchronize reliably so use unsynchronized defibrillation.',
        dataRows: [
          ['Unstable Tachycardia', 'Hypotension, AMS, shock, chest pain, CHF -> Sync Cardioversion NOW', 'Delaying cardioversion to attempt Valsalva or mix an amiodarone drip'],
          ['Stable SVT vs Monomorphic VT', 'SVT: Vagal -> Adenosine 6 mg / 12 mg · Mono VT: Amiodarone 150 mg / 10 min', 'Giving adenosine for irregular wide-complex WPW atrial fibrillation'],
          ['Torsades de Pointes', 'Prolonged QT twisting QRS -> Mag Sulfate 2 g IV (defib if unstable)', 'Giving amiodarone first-line in Torsades (further prolongs QT!)'],
        ],
        retrieval: [
          'What five clinical findings classify a tachyarrhythmia patient as unstable and trigger immediate synchronized cardioversion?',
          'Why must AV-nodal blocking drugs like diltiazem and adenosine be strictly avoided in pre-excited WPW atrial fibrillation?',
        ],
        transfer: 'Screen stability first (Unstable -> Sync Cardioversion; Polymorphic VT -> Defib), then branch stable rhythms cleanly: SVT = Adenosine 6/12 mg, Monomorphic VT = Amiodarone 150 mg, Torsades = Magnesium 2 g.',
        check: {
          prompt: 'Which first-line medication should a paramedic administer to a stable, pulse-bearing patient experiencing recurrent episodes of Torsades de Pointes?',
          choices: [
            'Magnesium sulfate 2 g IV',
            'Adenosine 6 mg rapid IV bolus',
            'Diltiazem 0.25 mg/kg IV slow push',
            'Atropine 1 mg IV vagolytic bolus',
          ],
          answerIndex: 0,
          rationale: 'Magnesium sulfate 2 g IV stabilizes cardiac cell membranes and suppresses early afterdepolarizations in Torsades de Pointes without further prolonging the QT interval.',
        },
      },
      {
        heading: 'Cardiac Arrest & ACLS Resuscitation (VF/pVT, PEA/Asystole H/T Causes & Post-ROSC)',
        keyTerms: ['shockable VF and pVT', 'high-quality CPR metrics', 'amiodarone 300 mg 150 mg', 'reversible Hs and Ts', 'post-ROSC hemodynamic targets'],
        content: 'Cardiac arrest survival hinges on uninterrupted high-quality CPR (rate 100–120/min, depth 2–2.4 inches / 5–6 cm, full chest recoil, minimal pauses < 10 seconds, compression fraction > 80%, ventilation 1 breath every 6 seconds after advanced airway—NEVER hyperventilate!). Shockable rhythms—Ventricular Fibrillation (VF) and Pulseless Ventricular Tachycardia (pVT)—demand immediate unsynchronized defibrillation (120–200 J biphasic per device), immediate 2-minute CPR cycles, Epinephrine 1 mg IV/IO every 3–5 minutes after the 2nd shock, and antiarrhythmic therapy after the 3rd shock: Amiodarone 300 mg IV/IO first dose, then 150 mg second dose (or Lidocaine 1–1.5 mg/kg first, then 0.5–0.75 mg/kg). Non-shockable rhythms—Pulseless Electrical Activity (PEA) and Asystole—receive ZERO shocks; prioritize immediate high-quality CPR, early Epinephrine 1 mg IV/IO every 3–5 minutes, and aggressive treatment of reversible H’s and T’s (Hypovolemia, Hypoxia, Hydrogen ion/acidosis, Hypo-/Hyperkalemia, Hypothermia; Tension pneumothorax, Tamponade, Toxins, Thrombosis pulmonary, Thrombosis coronary). Following ROSC, optimize ventilation (SpO2 92%–98%, ETCO2 35–45 mmHg), maintain SBP >= 90 mmHg / MAP >= 65 mmHg, obtain an immediate 12-lead ECG for STEMI triage, and avoid fever/hyperoxia.',
        examples: [
          'A witnessed VF arrest receives an immediate 200 J biphasic shock, resumes CPR for 2 minutes without stopping for a pulse check, and receives Epinephrine 1 mg IV after the second shock.',
          'A dialysis patient in wide-complex PEA receives 1 g IV Calcium Chloride (or Gluconate) plus Sodium Bicarbonate for suspected hyperkalemia while CPR continues.',
          'Post-ROSC, the paramedic dials oxygen down from 100% to maintain SpO2 94%, keeps ventilations at 10/min (ETCO2 38 mmHg), starts norepinephrine for MAP 58 mmHg, and records a 12-lead ECG.',
        ],
        nonExamples: [
          'Defibrillating a patient in fine asystole or organized PEA instead of resuming compressions and treating reversible H’s and T’s.',
          'Delivering 25 BVM breaths per minute during arrest, elevating intrathoracic pressure and slashing coronary perfusion pressure.',
        ],
        misconception: 'Paramedics often pause CPR immediately after delivering a defibrillation shock to look at the monitor and palpate a pulse; AHA ACLS mandates resuming chest compressions immediately for a full 2-minute cycle because stunned myocardium rarely generates perfusing pressure instantaneously.',
        dataRows: [
          ['High-Quality CPR', '100–120/min · 2–2.4 in · full recoil · <10s pause · 1 breath q6s', 'Pausing compressions right after a shock to check for a pulse'],
          ['Shockable vs Non-Shockable', 'VF/pVT: Defib + Epi 1 mg + Amio 300/150 · PEA/Asystole: CPR + Epi + H/Ts', 'Administering amiodarone or shocks for non-shockable asystole/PEA'],
          ['Post-ROSC Targets', 'SpO2 92%–98% · ETCO2 35–45 · SBP >=90 / MAP >=65 · 12-Lead ECG', 'Leaving FiO2 at 100% (hyperoxia) or hyperventilating post-ROSC'],
        ],
        retrieval: [
          'What are the first and second ACLS bolus doses of Amiodarone for shock-refractory VF or pulseless VT?',
          'List all five H’s and five T’s considered during PEA and refractory cardiac arrest.',
        ],
        transfer: 'Anchor CPR fundamentals (100–120/min, 10 breaths/min), separate shockable (Defib/Epi/Amio 300->150) from non-shockable (CPR/Epi/H&Ts), and hit post-ROSC SpO2 92%–98% and MAP >= 65 mmHg targets.',
        check: {
          prompt: 'During shock-refractory ventricular fibrillation, what is the standard first adult IV/IO bolus dose of Amiodarone under current ACLS guidelines?',
          choices: [
            '300 mg IV/IO',
            '150 mg slow infusion over 10 min',
            '50 mg repeated every 2 minutes',
            '600 mg loading push after shock 1',
          ],
          answerIndex: 0,
          rationale: 'ACLS directs an initial Amiodarone bolus of 300 mg IV/IO for refractory VF or pulseless VT, followed by a single second dose of 150 mg if shockable arrest persists.',
        },
      },
      {
        heading: 'Acute Coronary Syndromes, Cardiogenic Shock, Aortic Dissection & Hypertensive Crisis',
        keyTerms: ['STEMI catheterization activation', 'aspirin 324 mg antiplatelet', 'cardiogenic shock norepinephrine', 'thoracic aortic dissection', 'hypertensive emergency vs urgency'],
        content: 'Acute Coronary Syndrome (ACS) spans Unstable Angina, NSTEMI, and STEMI caused by atherosclerotic plaque rupture and coronary thrombosis. Prehospital ACS priorities include rapid 12-lead acquisition (< 10 minutes), early PCI catheterization lab activation for STEMI, chewable non-enteric Aspirin 162–324 mg (strongest mortality reduction—inhibits platelet aggregation!), nitroglycerin 0.4 mg SL every 5 minutes up to 3 doses (ONLY after excluding hypotension, RVMI, and PDE-5 inhibitors like sildenafil/tadalafil within 24–48 hours!), supplemental oxygen ONLY if SpO2 < 90% or dyspneic, and cautious analgesia (fentanyl preferred over morphine in many systems). Cardiogenic shock—pump failure with hypotension (SBP < 90 mmHg), pulmonary crackles, JVD, cool clammy skin, and altered mentation—requires cautious small fluid challenges only if lungs are clear and early vasopressor/inotrope support (Norepinephrine first-line for severe hypotension, or Dobutamine once BP allows). Suspect acute Thoracic Aortic Dissection with abrupt "tearing/ripping" interscapular back pain, pulse/BP differentials (> 20 mmHg) between arms, and focal neurologic deficits—strictly AVOID aspirin, heparin, and thrombolytics, and control shear force (dP/dt) with IV beta-blockers (esmolol/labetalol). Differentiate Hypertensive Emergency (acute end-organ damage—stroke, dissection, pulmonary edema, encephalopathy) requiring controlled BP reduction (~15%–25%) from asymptomatic Hypertensive Urgency, which must NOT be dropped abruptly in the field.',
        examples: [
          'A 62-year-old man with substernal pressure took sildenafil 8 hours ago; the paramedic gives 324 mg chewable aspirin and fentanyl, strictly withholding nitroglycerin due to PDE-5 interaction.',
          'A 68-year-old reports sudden tearing pain radiating between his shoulder blades with right arm BP 192/106 mmHg and left arm BP 148/88 mmHg; the crew suspects aortic dissection and withholds aspirin.',
          'An anterior STEMI patient develops BP 76/48 mmHg, diffuse rales, and cool mottled skin; the paramedic initiates a norepinephrine infusion targeting MAP >= 65 mmHg during rapid PCI transport.',
        ],
        nonExamples: [
          'Administering high-flow 15 L/min non-rebreather oxygen to a comfortable chest-pain patient whose room-air SpO2 is 98% (hyperoxia causes coronary vasoconstriction!).',
          'Giving aspirin and sublingual nitroglycerin to a tearing-back-pain patient with unequal radial pulses suspected of aortic dissection.',
        ],
        misconception: 'Many clinicians still apply routine "MONA" oxygen to every ACS patient; modern guidelines restrict oxygen to SpO2 < 90% or respiratory distress because unnecessary hyperoxia increases free-radical injury and coronary arterial vasoconstriction.',
        dataRows: [
          ['Prehospital ACS Care', '12-lead <10m, Aspirin 324 mg, Nitro (check BP/V4R/PDE-5), O2 only if <90%', 'Giving routine 15 L/min O2 at SpO2 98% or nitro after sildenafil'],
          ['Aortic Dissection', 'Tearing interscapular pain, >20 mmHg arm BP gap; NO aspirin/heparin', 'Treating tearing back pain with aspirin and fibrinolytics'],
          ['Hypertensive Crisis', 'Emergency = end-organ damage (drop <=20–25%); Urgency = no acute drop', 'Aggressively crashing an asymptomatic BP of 210/110 mmHg by 40%'],
        ],
        retrieval: [
          'Which three specific contraindications must be cleared before administering sublingual nitroglycerin for ischemic chest pain?',
          'Why is chewable aspirin strictly withheld when a chest-pain presentation points toward thoracic aortic dissection?',
        ],
        transfer: 'Prioritize rapid 12-lead and aspirin for ACS, screen BP/V4R/PDE-5 before nitroglycerin, target norepinephrine for cardiogenic shock, withhold antithrombotics in aortic dissection, and never crash asymptomatic hypertension.',
        check: {
          prompt: 'Which finding distinguishes a true Hypertensive Emergency from asymptomatic Hypertensive Urgency during prehospital assessment?',
          choices: [
            'Acute target-organ damage',
            'Systolic pressure above 180 mmHg alone',
            'Mild chronic headache without deficits',
            'Missed morning antihypertensive pills',
          ],
          answerIndex: 0,
          rationale: 'Hypertensive Emergency is defined not by an arbitrary blood pressure cutoff alone, but by acute end-organ injury such as stroke, pulmonary edema, encephalopathy, myocardial ischemia, or aortic dissection.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Multisystem Trauma, Shock Resuscitation, Burns & OB/Pediatric Emergencies',
    summary: 'Execute damage-control hemorrhagic shock resuscitation, protect cerebral perfusion in TBI, manage lethal chest injuries, compute Parkland burn fluids, and deliver high-risk obstetric, neonatal, and pediatric care.',
    sections: [
      {
        heading: 'Shock Pathophysiology, Lethal Triad, Permissive Hypotension, TXA & Blood Products',
        keyTerms: ['shock index HR/SBP', 'trauma lethal triad', 'permissive hypotension', 'tranexamic acid TXA 1 g', 'balanced blood transfusion'],
        content: 'Shock is inadequate cellular perfusion causing anaerobic metabolism and lactic acidosis. Early recognition uses the Shock Index (SI = HR / SBP; normal 0.5–0.7; SI >= 0.9–1.0 flags occult hemorrhage even before SBP falls!). Progressive hemorrhagic shock advances through Compensated (tachycardia, narrowed pulse pressure, pale cool diaphoretic skin, normal SBP), Decompensated (SBP < 90 mmHg, altered mentation, weak thready pulses), and Irreversible stages. Uncontrolled hemorrhage plus aggressive cold crystalloid flooding triggers the Trauma Lethal Triad—Hypothermia, Acidosis, and Coagulopathy (now expanded to the Lethal Diamond with Hypocalcemia from citrate in transfused blood!). Damage-control resuscitation reverses this spiral: stop compressible bleeding immediately with tourniquets or hemostatic packing, maintain active warming, practice Permissive Hypotension (titrating small 250 mL warmed crystalloid boluses to SBP 80–90 mmHg or radial pulse in penetrating torso trauma WITHOUT TBI so clots do not pop!), administer Tranexamic Acid (TXA) 1 g IV over 10 minutes strictly within 3 hours of injury to inhibit fibrinolysis, and transfuse balanced whole blood or 1:1:1 PRBC/plasma/platelets when available.',
        examples: [
          'A stab-wound patient with HR 124/min and BP 100/74 mmHg has a Shock Index of 1.24—signaling significant compensated hemorrhage requiring rapid trauma center transport and TXA.',
          'For a blunt trauma shock patient injured 45 minutes ago, the paramedic infuses TXA 1 g in 100 mL NS over 10 minutes (150 gtt/min with a 15-gtt/mL set) while preventing hypothermia.',
          'In a penetrating abdominal gunshot victim without head injury, fluid titration stops once SBP reaches 85–90 mmHg and mental status improves, avoiding 4 liters of cold saline hemodilution.',
        ],
        nonExamples: [
          'Infusing 3 liters of room-temperature normal saline into a bleeding torso trauma victim to force BP to 130/80 mmHg, causing dilutional coagulopathy and clot disruption.',
          'Applying permissive hypotension (SBP 80 mmHg) to a severe traumatic brain injury patient, where hypotension doubles mortality by collapsing cerebral perfusion pressure.',
        ],
        misconception: 'Many paramedics still administer 2-liter wide-open saline boluses to every trauma patient; modern trauma guidelines replace aggressive crystalloids with hemorrhage control, warming, TXA within 3 hours, permissive hypotension (non-TBI), and blood products.',
        dataRows: [
          ['Shock Index & Stages', 'SI = HR/SBP (normal 0.5–0.7; >=1.0 occult shock); narrow PP = early', 'Waiting for SBP < 90 mmHg before recognizing severe hemorrhage'],
          ['Lethal Triad / Diamond', 'Hypothermia + Acidosis + Coagulopathy (+ Hypocalcemia)', 'Flooding trauma patients with cold normal saline (worsens all 3!)'],
          ['TXA & Permissive BP', 'TXA 1 g IV/10m within <=3h; SBP 80–90 mmHg (NO permissive BP in TBI!)', 'Giving TXA 5 hours post-injury or under-resuscitating severe TBI'],
        ],
        retrieval: [
          'What three physiological derangements compose the classic Trauma Lethal Triad, and how does excessive cold normal saline worsen each?',
          'Within what post-injury time window must Tranexamic Acid (TXA) 1 g IV be administered for trauma hemorrhage?',
        ],
        transfer: 'Track Shock Index early, stop external bleeding, warm aggressively, give TXA 1 g within 3 hours, avoid permissive hypotension whenever TBI is present, and favor blood over excess crystalloids.',
        check: {
          prompt: 'Which three interdependent physiological derangements constitute the classic Trauma Lethal Triad exacerbated by large volumes of cold normal saline?',
          choices: [
            'Hypothermia, acidosis, coagulopathy',
            'Hypertension, alkalosis, polycythemia',
            'Hyperthermia, hypernatremia, bradycardia',
            'Hypoglycemia, hypokalemia, bronchospasm',
          ],
          answerIndex: 0,
          rationale: 'Hypothermia, metabolic acidosis, and coagulopathy reinforce one another in uncontrolled hemorrhage; cold acidic crystalloids dilute clotting factors and accelerate this fatal cycle.',
        },
      },
      {
        heading: 'Traumatic Brain Injury (Cushing Triad, GCS, CPP = MAP - ICP) & Spinal Cord Trauma',
        keyTerms: ['CPP equals MAP minus ICP', 'Cushing triad herniation', 'Glasgow Coma Scale scoring', 'neurogenic vs spinal shock', 'target TBI ventilation'],
        content: 'Secondary brain injury from hypoxia (SpO2 < 90%) or even a single episode of hypotension (SBP < 90 mmHg; modern TBI guidelines target SBP >= 100–110 mmHg) dramatically worsens Traumatic Brain Injury (TBI) mortality! Cerebral Perfusion Pressure follows CPP = MAP - ICP (where MAP = [SBP + 2 x DBP] / 3; normal ICP 5–15 mmHg; target CPP >= 60–70 mmHg). Score Glasgow Coma Scale accurately (Eye 1–4, Verbal 1–5, Motor 1–6; range 3–15; GCS <= 8 requires airway protection; abnormal flexion/decorticate = M3, extension/decerebrate = M2). Recognize Cushing’s Triad signaling critically elevated ICP and impending brainstem herniation: widening pulse pressure (hypertension), bradycardia, and irregular respirations (Cheyne-Stokes/Biot), often accompanied by a unilaterally dilated, fixed "blown" pupil (CN III uncal compression). Maintain normocapnia (ETCO2 35–40 mmHg); reserve brief mild hyperventilation (ETCO2 30–35 mmHg) strictly for active clinical signs of herniation—NEVER prophylactic hyperventilation! Distinguish Neurogenic Shock (loss of sympathetic tone above T6 causing hypotension, WARM dry flushed skin below the lesion, and paradoxical BRADYCARDIA—treat with fluids + norepinephrine/phenylephrine) from Spinal Shock (temporary loss of spinal reflexes and flaccidity below injury without necessarily causing vasoplegic hypotension).',
        examples: [
          'A severe TBI patient with BP 114/66 mmHg (MAP = 82 mmHg) and ICP 20 mmHg maintains a protective CPP of 62 mmHg; letting BP fall to 84/54 mmHg drops MAP to 64 and collapses CPP to 44 mmHg.',
          'An unconscious motorcyclist opens eyes to pain (E2), makes incomprehensible sounds (V2), and exhibits decorticate posturing (M3) -> GCS = 7 -> secure airway and target SBP >= 110 mmHg.',
          'A C5 spinal trauma patient has BP 78/46 mmHg, HR 48/min, and warm dry pink skin on the trunk—classic Neurogenic Shock requiring norepinephrine after cautious fluid loading.',
        ],
        nonExamples: [
          'Prophylactically hyperventilating every head-injured patient down to ETCO2 22 mmHg, which causes cerebral vasoconstriction and severe brain ischemia.',
          'Confusing warm bradycardic Neurogenic Shock with cold tachycardic hemorrhagic shock and overlooking concurrent occult abdominal bleeding.',
        ],
        misconception: 'Examinees routinely confuse Spinal Shock (transient areflexia/flaccidity) with Neurogenic Shock (distributive hypotension with warm skin and bradycardia from sympathetic disruption above T6).',
        dataRows: [
          ['CPP & TBI Targets', 'CPP = MAP - ICP (goal >=60); SBP >=100–110; SpO2 >90%; ETCO2 35–40', 'Hyperventilating TBI routinely below ETCO2 30 mmHg (causes ischemia)'],
          ['Cushing & Herniation', 'Widening PP + Bradycardia + Irregular breathing; blown pupil -> ETCO2 30–35', 'Treating Cushing hypertension with vasodilators (crashes CPP!)'],
          ['Neurogenic vs Spinal', 'Neurogenic: low BP + warm skin + bradycardia (T6+); Spinal: lost reflexes', 'Calling distributive bradycardic hypotension "spinal shock"'],
        ],
        retrieval: [
          'Calculate MAP and CPP for a TBI patient with BP 120/75 mmHg and ICP 20 mmHg.',
          'How do heart rate and skin findings differentiate Neurogenic Shock from Hemorrhagic Shock in a cervical spine injury?',
        ],
        transfer: 'Defend CPP = MAP - ICP by preventing hypoxia and hypotension, keep ETCO2 35–40 mmHg (30–35 ONLY for herniation), score GCS precisely, and separate warm bradycardic Neurogenic Shock from Spinal Shock.',
        check: {
          prompt: 'A traumatic brain injury patient has blood pressure 114/66 mmHg and an intracranial pressure of 22 mmHg. What is the calculated Cerebral Perfusion Pressure (CPP)?',
          choices: [
            '60 mmHg',
            '82 mmHg exact mean pressure',
            '92 mmHg systolic gradient',
            '44 mmHg diastolic gradient',
          ],
          answerIndex: 0,
          rationale: 'MAP = (114 + 2 x 66) / 3 = 246 / 3 = 82 mmHg; subtracting ICP of 22 mmHg yields CPP = 82 - 22 = 60 mmHg, right at the minimum protective threshold.',
        },
      },
      {
        heading: 'Thoracic & Abdominal Trauma (Open Pneumothorax, Flail Chest, Tamponade & Hemothorax)',
        keyTerms: ['vented occlusive dressing', 'flail chest pulmonary contusion', 'Beck triad cardiac tamponade', 'massive hemothorax dullness', 'pelvic circumferential binder'],
        content: 'Lethal thoracic injuries kill within minutes unless systematically identified during the primary survey. An Open Pneumothorax ("sucking chest wound") equilibrates pleural and atmospheric pressure—seal immediately with a commercial vented chest seal (or 3-sided occlusive dressing) and monitor closely for conversion into tension pneumothorax (burp/lift seal if dyspnea worsens!). Flail Chest (two or more consecutive ribs fractured in two or more places) produces paradoxical chest wall motion; the primary cause of hypoxia is underlying PULMONARY CONTUSION—treat with pain control, positive-pressure ventilation/CPAP when needed, and avoid fluid overload (never tape or sandbag the chest!). Cardiac Tamponade causes obstructive shock from pericardial blood compression—recognize Beck’s Triad (hypotension, jugular venous distension, muffled heart sounds) plus narrowed pulse pressure and pulsus paradoxus; provide rapid trauma-center transport, cautious fluid preload, and pericardiocentesis only per medical direction when arrest looms. Massive Hemothorax (> 1,500 mL blood in pleural space) presents with hypovolemic shock, flat neck veins, absent unilateral breath sounds, and DULLNESS to percussion (unlike hyperresonance in pneumothorax). In abdominal/pelvic trauma, cover eviscerated bowel with moist sterile saline dressings (never push organs back in!), stabilize impaled objects in place, and apply a circumferential pelvic binder centered over the GREATER TROCHANTERS (never rock an unstable pelvis repeatedly!).',
        examples: [
          'A stab wound to the left anterior chest hisses during inspiration; applying a vented chest seal stops air entrainment while allowing trapped pleural air to escape.',
          'A penetrating anterior chest injury exhibits BP 76/62 mmHg (narrowed 14 mmHg pulse pressure), distended neck veins, clear bilateral breath sounds, and muffled heart tones—classic Cardiac Tamponade.',
          'A blunt pelvic crush victim with hypotension receives a pelvic binder strapped squarely over both greater trochanters with ankles bound in internal rotation to reduce pelvic volume.',
        ],
        nonExamples: [
          'Taping a bulky dressing tightly around the entire thorax to immobilize a flail chest, which restricts expansion and worsens hypoventilation.',
          'Wrapping a pelvic binder high around the iliac crests instead of the greater trochanters, leaving pelvic venous hemorrhage unreduced.',
        ],
        misconception: 'Paramedics often distinguish Cardiac Tamponade from Tension Pneumothorax incorrectly; both cause hypotension and JVD, yet Tamponade preserves EQUAL bilateral breath sounds whereas Tension Pneumothorax produces ABSENT unilateral breath sounds.',
        dataRows: [
          ['Tamponade vs Tension PTX', 'Both: low BP + JVD · Tamponade = EQUAL breath sounds; Tension = ABSENT', 'Performing needle thoracostomy for tamponade with equal breath sounds'],
          ['Hemothorax vs Pneumothorax', 'Hemothorax = dull percussion + flat JVD; Tension PTX = hyperresonant + JVD', 'Confusing hypovolemic hemothorax with obstructive tension pneumothorax'],
          ['Flail, Evisceration, Pelvis', 'Flail = contusion/pain/PPV; Evisceration = moist gauze; Binder = trochanters', 'Pushing eviscerated bowel back in or strapping binder at iliac crests'],
        ],
        retrieval: [
          'What single bedside lung-auscultation finding separates Cardiac Tamponade from Tension Pneumothorax when both show hypotension and JVD?',
          'Over which exact bony landmarks must a circumferential pelvic binder be centered?',
        ],
        transfer: 'Seal open chest wounds with vented seals, separate tamponade (equal lungs) from tension PTX (absent lung) and hemothorax (dull/flat veins), protect flail contusions with analgesia/PPV, and center pelvic binders on greater trochanters.',
        check: {
          prompt: 'Which physical exam finding best differentiates acute Cardiac Tamponade from Tension Pneumothorax when both present with hypotension and jugular venous distension?',
          choices: [
            'Equal bilateral breath sounds',
            'Profoundly narrowed pulse pressure',
            'Markedly elevated sinus heart rate',
            'Severe diaphoretic skin mottling',
          ],
          answerIndex: 0,
          rationale: 'Both Cardiac Tamponade and Tension Pneumothorax cause obstructive shock and JVD, but breath sounds remain equal bilaterally in tamponade whereas they are absent on the affected side in tension pneumothorax.',
        },
      },
      {
        heading: 'Burn Resuscitation (Rule of Nines, Parkland Formula), Inhalation & Environmental Emergencies',
        keyTerms: ['Rule of Nines TBSA', 'Parkland formula 4 mL/kg', 'inhalation injury early ETI', 'carbon monoxide vs cyanide', 'hypothermia core rewarming'],
        content: 'Estimate burn surface area strictly across partial-thickness (2nd-degree) and full-thickness (3rd-degree) burns—NEVER include superficial (1st-degree) erythema! Adult Rule of Nines: Head 9%, Anterior Trunk 18%, Posterior Trunk 18%, Each Arm 9%, Each Leg 18%, Perineum 1% (Pediatrics: Head 18%, Each Leg 14%). Under the Parkland Formula, total 24-hour Lactated Ringer’s volume = 4 mL x weight (kg) x %TBSA (note: modern ABA guidelines also use 2 mL/kg/%TBSA in adults, while NREMT heavily tests Parkland 4 mL math!). Deliver HALF of the 24-hour total during the FIRST 8 HOURS measured from the TIME OF BURN INJURY (not arrival!) and the second half over the next 16 hours. Airway thermal/inhalation injury (singed nasal hairs, carbonaceous sputum, hoarseness, stridor, enclosed-space fire) demands EARLY prophylactic endotracheal intubation before edema seals the glottis! In fire smoke inhalation, suspect Carbon Monoxide (falsely normal SpO2 on standard pulse oximetry—treat with 100% O2 / CO-oximetry) and Hydrogen Cyanide poisoning (altered mentation, shock, severe lactic acidosis > 8–10 mmol/L—treat with Hydroxocobalamin 5 g IV!). Environmental crises: severe Hypothermia (< 28°C/82.4°F) requires gentle handling to avoid VF, active core rewarming, and modified ACLS; Heat Stroke (core temp > 40°C/104°F WITH CNS dysfunction—hot dry OR sweaty skin!) mandates immediate aggressive ice-water immersion cooling ("cool first, transport second"); Drowning is primarily hypoxic arrest—prioritize immediate rescue ventilations alongside CPR.',
        examples: [
          'An 80 kg adult with partial-thickness burns to the anterior trunk (18%) and both entire arms (18%) = 36% TBSA -> Parkland = 4 x 80 x 36 = 11,520 mL/24h -> 5,760 mL in first 8h (720 mL/hr).',
          'A firefighter pulled unconscious from a burning basement with BP 78/42 mmHg, SpO2 99%, and lactate 12 mmol/L receives 100% oxygen plus immediate Hydroxocobalamin 5 g IV for cyanide toxicity.',
          'A marathoner collapses with core rectal temp 41.2°C (106.2°F) and slurred confusion; cold-water immersion starts immediately on scene before transport.',
        ],
        nonExamples: [
          'Including sunburn-like 1st-degree redness when calculating %TBSA for Parkland fluid resuscitation.',
          'Trusting a standard 99% pulse oximetry reading to rule out carbon monoxide poisoning in a closed-space fire survivor.',
        ],
        misconception: 'Candidates frequently calculate the Parkland first-8-hour infusion starting from EMS arrival rather than the actual time of burn injury; if a patient arrives 2 hours post-burn, the entire first half must infuse over the remaining 6 hours!',
        dataRows: [
          ['Parkland Burn Formula', '4 mL x kg x %TBSA (2nd/3rd only); half in first 8h from burn time', 'Counting 1st-degree erythema or starting the 8-hour clock at arrival'],
          ['Smoke Inhalation Toxins', 'Early ETI for hoarseness/stridor; CO -> 100% O2; Cyanide -> Hydroxocobalamin', 'Relying on standard SpO2 99% to exclude carbon monoxide toxicity'],
          ['Environmental Crises', 'Heat Stroke = >40°C + AMS (cool first); Severe Hypothermia = gentle handling', 'Excluding exertional heat stroke just because the athlete is still sweating'],
        ],
        retrieval: [
          'Calculate the total 24-hour Parkland volume and first-8-hour hourly rate for a 70 kg adult with 40% TBSA burns seen immediately after injury.',
          'What hallmark clinical feature separates classic or exertional Heat Stroke from Heat Exhaustion?',
        ],
        transfer: 'Count only 2nd/3rd-degree burns for Parkland (4 mL/kg/%TBSA, half in 8h from burn time), intubate inhalation burns early, treat smoke shock with 100% O2 + Hydroxocobalamin, and cool heat stroke rapidly.',
        check: {
          prompt: 'Using the Parkland Formula (4 mL x kg x %TBSA), what hourly Lactated Ringer infusion rate delivers the first 8 hours of fluid for an 80 kg adult with 40% TBSA burns seen immediately?',
          choices: [
            '800 mL/hr',
            '1,600 mL/hr rapid bolus',
            '400 mL/hr maintenance drip',
            '1,280 mL/hr constant infusion',
          ],
          answerIndex: 0,
          rationale: 'Total 24-hour volume = 4 x 80 x 40 = 12,800 mL; half (6,400 mL) infuses over the first 8 hours, yielding 6,400 / 8 = 800 mL/hr.',
        },
      },
      {
        heading: 'Obstetrics, Neonatology (APGAR/NRP) & Pediatric Critical Care (PALS & Broselow)',
        keyTerms: ['preeclampsia magnesium sulfate', 'previa vs abruptio placentae', 'shoulder dystocia McRoberts', 'NRP neonatal ventilation', 'PALS weight-based dosing'],
        content: 'Obstetric, neonatal, and pediatric emergencies test precision under pressure. In late-pregnancy bleeding, differentiate Placenta Previa (PAINLESS bright-red vaginal bleeding—NEVER perform a digital vaginal exam!) from Abruptio Placentae (PAINFUL dark bleeding with a rigid board-like tender uterus and severe shock). Preeclampsia (BP >= 140/90 mmHg with proteinuria/end-organ signs after 20 weeks) escalating to Eclampsia (tonic-clonic seizures) is treated with Magnesium Sulfate 4–6 g IV over 15–20 minutes (keep Calcium Gluconate ready as antidote for magnesium toxicity—loss of patellar reflexes and respiratory depression!). For Shoulder Dystocia ("turtle sign"), execute the McRoberts maneuver (hyperflex maternal thighs onto abdomen) plus suprapubic pressure—NEVER fundal pressure! For Prolapsed Umbilical Cord, place the mother knee-chest or Trendelenburg and elevate the presenting part off the cord with sterile gloved fingers until delivery. In Neonatology (NRP), score APGAR at 1 and 5 minutes (Appearance, Pulse, Grimace, Activity, Respirations; 0–10), remember PPV at 40–60/min (starting 21% room air for term infants) is the #1 intervention for apnea or HR < 100/min, and begin 3:1 chest compressions if HR stays < 60/min after 30s of effective PPV! In Pediatrics (PALS), children compensate via tachycardia until sudden decompensation (hypotension is a LATE ominous sign!). Use length-based Broselow tape for exact weight dosing: fluid bolus 20 mL/kg isotonic crystalloid (10 mL/kg cardiogenic/neonates), cardiac arrest epi 0.01 mg/kg (0.1 mL/kg of 0.1 mg/mL), defibrillation 2 J/kg -> 4 J/kg, croup = seal-bark cough (racemic epi + dexamethasone), epiglottitis = drooling tripod high fever (hands-off calm airway, zero throat probing!).',
        examples: [
          'A 34-week pregnant woman with BP 172/112 mmHg begins seizing; the paramedic places her left-lateral recumbent and infuses Magnesium Sulfate 4 g IV over 15 minutes.',
          'A term newborn is limp and apneic with HR 78/min after drying and stimulation; immediate positive-pressure ventilation via BVM on 21% room air at 40–60 breaths/min rapidly raises HR to 130/min.',
          'A 20 kg toddler in shockable VF arrest receives 40 J (2 J/kg) first shock, then 80 J (4 J/kg) second shock, and Epinephrine 0.2 mg (2 mL of 0.1 mg/mL) IV/IO.',
        ],
        nonExamples: [
          'Applying forceful fundal pressure during Shoulder Dystocia, which worsens shoulder impaction and risks uterine rupture.',
          'Examining the posterior pharynx with a tongue depressor in a febrile, drooling, tripod-positioned child suspected of acute epiglottitis.',
        ],
        misconception: 'Paramedics frequently jump straight to chest compressions or 100% oxygen for a bradycardic newborn (HR 80/min); NRP guidelines mandate 30 seconds of effective room-air PPV first, reserving 3:1 compressions strictly for HR < 60/min despite ventilation.',
        dataRows: [
          ['OB Crises', 'Previa = painless bright red; Abruptio = painful rigid uterus; Eclampsia = Mag 4–6 g', 'Applying fundal pressure in shoulder dystocia or digital exam in previa'],
          ['NRP Neonatal Ladder', 'Dry/warm -> HR <100/apnea = PPV 40–60 (21% O2) -> HR <60 = 3:1 CPR', 'Starting neonatal CPR at HR 80/min before giving 30s of effective PPV'],
          ['PALS Pediatrics', 'Bolus 20 mL/kg · Epi 0.01 mg/kg · Defib 2->4 J/kg · Croup vs Epiglottitis', 'Waiting for pediatric hypotension before treating compensated shock'],
        ],
        retrieval: [
          'What two maneuvers resolve Shoulder Dystocia, and what maneuver is strictly contraindicated?',
          'At what exact newborn heart rate thresholds do you start positive-pressure ventilation versus 3:1 chest compressions under NRP?',
        ],
        transfer: 'Separate painless Previa from painful Abruptio, treat Eclampsia with Magnesium (antidote Calcium), rescue newborns with PPV first (<100) then 3:1 CPR (<60), and rely on Broselow weight dosing in PALS.',
        check: {
          prompt: 'After drying and stimulating a newly delivered term infant, the baby remains apneic with a heart rate of 76/min. What is the immediate priority intervention?',
          choices: [
            'Positive-pressure ventilation',
            'Immediate 3:1 chest compressions',
            'Umbilical vein epinephrine bolus',
            'Endotracheal suctioning of clear fluid',
          ],
          answerIndex: 0,
          rationale: 'Under NRP guidelines, apnea or a heart rate below 100/min calls for immediate positive-pressure ventilation at 40–60 breaths/min with room air; compressions are reserved for HR < 60/min after 30s of effective PPV.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: EMS Pharmacology, Medical/Toxicology Emergencies, ABGs & Field Operations',
    summary: 'Master autonomic pharmacology, IV drip math, neurologic/endocrine emergencies, critical toxidromes, ABG acid-base compensation, sepsis/hyperkalemia rescue, and ICS/NIMS triage and HazMat operations.',
    sections: [
      {
        heading: 'EMS Pharmacology, Autonomic Drugs, IO Access & IV Drip/Weight-Based Calculations',
        keyTerms: ['adrenergic alpha beta receptors', 'vasopressor drip math', 'macrodrip vs microdrip gtt/min', 'intraosseous IO access', 'chronotropy inotropy dromotropy'],
        content: 'Prehospital pharmacology translates receptor physiology directly into hemodynamic control. Sympathetic adrenergic receptors govern vasoactive therapy: Alpha-1 mediates peripheral arteriolar vasoconstriction (raising SVR/BP), Beta-1 increases heart rate (chronotropy), contractility (inotropy), and AV conduction (dromotropy), and Beta-2 produces bronchial and uterine smooth-muscle relaxation. Norepinephrine delivers potent Alpha-1 vasoconstriction with modest Beta-1 support (first-line in septic and cardiogenic shock); Epinephrine stimulates Alpha-1, Beta-1, and Beta-2 (anaphylaxis, cardiac arrest, refractory bradycardia); Albuterol selectively targets Beta-2 bronchodilation; and Dopamine exhibits dose-dependent Beta-1 (5–10 mcg/kg/min) shifting to Alpha-1 (> 10–20 mcg/kg/min). When peripheral IV access fails in critical patients, rapid Intraosseous (IO) cannulation (proximal humerus, proximal tibia, distal tibia) delivers all resuscitation drugs and fluids—flush briskly with 10 mL NS (and 20–40 mg 2% lidocaine in alert patients!) before infusing. Master two core calculation formulas cold: Gravity Drip Rate gtt/min = (Volume mL x Drop Factor gtt/mL) / Time (minutes); Weight-Based Pump Rate mL/hr = (Dose mcg/kg/min x Weight kg x 60) / Concentration (mcg/mL).',
        examples: [
          'Infusing 500 mL NS over 30 minutes through a 15-gtt/mL macrodrip set requires (500 x 15) / 30 = 250 gtt/min.',
          'Running Dopamine at 10 mcg/kg/min for an 80 kg patient using a premixed 1,600 mcg/mL bag (400 mg in 250 mL) yields (10 x 80 x 60) / 1,600 = 30 mL/hr.',
          'A proximal humeral IO line requires a rapid 10 mL normal saline pressure flush to clear marrow trabeculae and achieve flow rates comparable to central venous access.',
        ],
        nonExamples: [
          'Forgetting to convert milligrams per mL into micrograms per mL (1 mg = 1,000 mcg) when programming a norepinephrine or dopamine infusion pump.',
          'Placing an IO needle into a fractured tibia or a bone with a prior failed IO attempt in the past 24–48 hours, causing dangerous fluid extravasation and compartment syndrome.',
        ],
        misconception: 'Paramedics frequently confuse positive inotropy (contractile force) with chronotropy (heart rate) and dromotropy (AV conduction velocity), or forget the x 60 factor when converting mcg/kg/min into pump mL/hr.',
        dataRows: [
          ['Adrenergic Receptors', 'Alpha-1 = vasoconstrict · Beta-1 = HR/contractility · Beta-2 = bronchodilate', 'Giving non-selective beta-blockers to severe asthmatics (blocks Beta-2!)'],
          ['IV Drip & Pump Math', 'gtt/min = (mL x DF)/min · mL/hr = (mcg/kg/min x kg x 60) / (mcg/mL)', 'Dropping the x 60 minutes-per-hour factor on a weight-based infusion'],
          ['IO Access Rules', 'Proximal humerus/tibia; pressure flush 10 mL NS; avoid fractured bone', 'Infusing pressurized IO fluids without checking for calf extravasation'],
        ],
        retrieval: [
          'Calculate the infusion pump rate in mL/hr for Dopamine at 5 mcg/kg/min in an 80 kg adult using a 1,600 mcg/mL concentration.',
          'Which anatomical sites are contraindicated for Intraosseous (IO) cannulation?',
        ],
        transfer: 'Map Alpha-1/Beta-1/Beta-2 effects cleanly, double-check mg-to-mcg conversions and x 60 factors on every pump rate, and confirm IO marrow flush and zero extravasation.',
        check: {
          prompt: 'A paramedic prepares a Dopamine infusion at 10 mcg/kg/min for an 80 kg adult using a standard 1,600 mcg/mL premixed bag. What pump rate in mL/hr is required?',
          choices: [
            '30 mL/hr',
            '15 mL/hr slow renal infusion',
            '60 mL/hr high-alpha pressor rate',
            '120 mL/hr rapid loading bolus',
          ],
          answerIndex: 0,
          rationale: 'Using (dose x kg x 60) / concentration: (10 mcg/kg/min x 80 kg x 60 min/hr) / 1,600 mcg/mL = 48,000 / 1,600 = 30 mL/hr.',
        },
      },
      {
        heading: 'Neurologic & Endocrine Emergencies (Stroke Scales, Status Epilepticus, DKA/HHS & Thyroid)',
        keyTerms: ['last known well thrombolytics', 'LVO stroke scales VAN RACE', 'status epilepticus midazolam', 'DKA vs HHS ketosis', 'adrenal crisis vs thyroid storm'],
        content: 'Time-critical neurologic and endocrine disorders mimic one another—ALWAYS check a capillary blood glucose FIRST on every altered patient! In Acute Stroke, establish exact "Last Known Well" time (IV thrombolytics typically within 4.5 hours; mechanical thrombectomy for Large Vessel Occlusion up to 24 hours), apply a validated stroke scale (Cincinnati CPSS plus LVO scales such as RACE, LAMS, or VAN), maintain airway/oxygen (SpO2 >= 94%), and NEVER lower elevated blood pressure prehospital unless extreme protocol thresholds are breached! Status Epilepticus (>= 5 minutes of continuous seizing or recurrent seizures without returning to baseline) demands first-line benzodiazepines: IM Midazolam 10 mg (preferred when no IV exists!) or IV Lorazepam 4 mg / Midazolam 5 mg, while reversing hypoglycemia (< 60–70 mg/dL) with IV Dextrose (D10W 100–250 mL titrated or D50W) or IM Glucagon 1 mg. Distinguish Diabetic Ketoacidosis (DKA: Type 1, glucose typically 250–600 mg/dL, rapid onset, Kussmaul respirations, fruity acetone breath, severe anion-gap metabolic acidosis) from Hyperosmolar Hyperglycemic State (HHS: Type 2 elderly, extreme glucose > 600–1,000 mg/dL, profound dehydration, MINIMAL or absent ketones/acidosis)—both require aggressive isotonic crystalloid resuscitation first! Also recognize Adrenal Crisis (refractory hypotension, hyponatremia, hyperkalemia, hypoglycemia -> fluids + IV hydrocortisone) and Thyroid Storm (extreme fever, HR > 150/min, agitation, shock -> cooling, beta-blockade, steroids, avoiding aspirin!).',
        examples: [
          'A 67-year-old with right hemiplegia, global aphasia, and left gaze deviation last seen normal 90 minutes ago triggers direct triage to a Comprehensive Stroke Center for LVO thrombectomy.',
          'A 28-year-old actively seizing for 7 minutes with no IV access receives Midazolam 10 mg IM into the lateral thigh immediately rather than wasting 4 minutes attempting a moving IV.',
          'A 19-year-old Type 1 diabetic presents with glucose 480 mg/dL, deep rapid Kussmaul breathing at 32/min, ETCO2 18 mmHg, and dry mucosa—classic DKA needing immediate 1–2 L normal saline.',
        ],
        nonExamples: [
          'Treating an acute ischemic stroke patient’s BP of 194/102 mmHg with sublingual nitroglycerin or aggressive IV antihypertensives in the ambulance, destroying collateral penumbral perfusion.',
          'Giving aspirin to lower fever in Thyroid Storm (salicylates displace bound thyroid hormone from carrier proteins, worsening storm toxicity!).',
        ],
        misconception: 'Paramedics often delay benzodiazepines in status epilepticus trying to establish a difficult IV on a thrashing limb; the landmark RAMPART trial proved IM Midazolam 10 mg terminates seizures faster than waiting for IV access.',
        dataRows: [
          ['Stroke & Seizure', 'Check glucose 1st; LKW + LVO scale; Status Epilepticus = Midazolam 10 mg IM', 'Delaying IM midazolam to chase an IV or dropping stroke BP aggressively'],
          ['DKA vs HHS', 'DKA: T1DM, 250–600, Kussmaul/ketones · HHS: T2DM, >600, severe dehydration/no DKA', 'Assuming normal ketones rule out life-threatening hyperglycemic HHS'],
          ['Adrenal & Thyroid', 'Adrenal Crisis = shock/low Na/high K/low gluc · Thyroid Storm = fever/tachy/no ASA', 'Using aspirin as an antipyretic in suspected Thyroid Storm'],
        ],
        retrieval: [
          'Why is IM Midazolam 10 mg preferred over waiting for IV Lorazepam when a patient is actively seizing without established IV access?',
          'How do blood glucose level, breathing pattern, and ketosis distinguish DKA from HHS?',
        ],
        transfer: 'Rule out hypoglycemia first on every neuro deficit, log exact Last Known Well and LVO signs for stroke, hit status epilepticus fast with IM midazolam, rehydrate DKA/HHS aggressively, and ban aspirin in thyroid storm.',
        check: {
          prompt: 'Which clinical presentation best distinguishes Hyperosmolar Hyperglycemic State (HHS) from Diabetic Ketoacidosis (DKA) during prehospital evaluation?',
          choices: [
            'Extreme hyperglycemia without ketosis',
            'Deep rapid Kussmaul hyperventilation',
            'Fruity acetone breath odor and acidosis',
            'Abrupt Type 1 onset under 350 mg/dL',
          ],
          answerIndex: 0,
          rationale: 'HHS typically occurs in older Type 2 diabetic patients with extreme hyperglycemia (> 600 mg/dL) and profound dehydration, yet enough residual insulin prevents significant ketogenesis and metabolic acidosis.',
        },
      },
      {
        heading: 'Toxicology, Overdoses & Toxidromes (Opioid, Cholinergic, TCA, Beta-Blocker & Cyanide)',
        keyTerms: ['naloxone ventilation titration', 'SLUDGE DUMBELS atropine', 'TCA sodium bicarbonate QRS', 'beta-blocker glucagon rescue', 'anticholinergic toxidrome'],
        content: 'Toxidrome pattern recognition directs life-saving antidotes before laboratory confirmation exists. (1) Opioid Toxidrome: CNS depression, respiratory arrest/bradypnea, pinpoint pupils (miosis)—support BVM ventilation FIRST, then titrate Naloxone (0.4–2 mg IV/IN) strictly to restore spontaneous respirations, NOT full agitated wakefulness! (2) Cholinergic Toxidrome (organophosphate pesticides, nerve agents): SLUDGE/DUMBELS (Salivation, Lacrimation, Urination, Defecation, GI distress, Emesis; Diaphoresis, Bronchorrhea/Bronchospasm, Bradycardia, Miosis)—decontaminate first to protect crew, then give high-dose Atropine (2 mg IV, doubling every 3–5 minutes until pulmonary secretions dry!) PLUS Pralidoxime (2-PAM) to regenerate acetylcholinesterase. (3) Anticholinergic Toxidrome (diphenhydramine, jimsonweed): "hot as a hare, blind as a bat, dry as a bone, red as a beet, mad as a hatter" with urinary retention and tachycardia—treat agitation/seizures with benzodiazepines. (4) Tricyclic Antidepressant (TCA) Overdose: anticholinergic signs + hypotension + sodium-channel blockade causing QRS widening > 100 ms and terminal R wave in aVR -> give Sodium Bicarbonate 1–2 mEq/kg IV bolus until QRS narrows! (5) Beta-Blocker Overdose (profound bradycardia, hypotension, hypoglycemia) -> high-dose IV Glucagon (3–5 mg IV) bypasses blocked beta receptors via cAMP; Calcium-Channel Blocker Overdose -> IV Calcium Chloride/Gluconate + high-dose insulin/vasopressors. (6) Cyanide Poisoning -> Hydroxocobalamin 5 g IV.',
        examples: [
          'A farmer exposed to organophosphate spray displays profuse frothy bronchorrhea, pinpoint pupils, and HR 42/min; after wet decontamination, Atropine is titrated aggressively until lungs clear.',
          'An amitriptyline overdose patient displays BP 80/50 mmHg, dilated pupils, and a QRS duration of 148 ms on ECG; Sodium Bicarbonate 1 mEq/kg IV rapidly narrows the QRS and raises BP.',
          'A metoprolol overdose victim remains at HR 36/min and BP 72/44 mmHg despite Atropine 2 mg IV; Glucagon 5 mg IV restores chronotropy and inotropy by elevating intracellular cAMP directly.',
        ],
        nonExamples: [
          'Slamming 4 mg IV naloxone into a chronic opioid user whose respirations are easily supported with BVM, triggering violent withdrawal, vomiting, and acute pulmonary edema.',
          'Stopping Atropine at the standard 3 mg ACLS bradycardia ceiling during severe organophosphate poisoning while the patient continues drowning in bronchorrhea.',
        ],
        misconception: 'Paramedics frequently confuse the endpoint of Atropine in organophosphate toxicity with heart rate or pupil size; the true therapeutic endpoint is DRYING BRONCHIAL SECRETIONS (resolution of bronchorrhea and wheezing), often requiring tens of milligrams.',
        dataRows: [
          ['Opioid vs Cholinergic', 'Opioid = BVM then titrate Naloxone · Organophos = Decon + Atropine (dry lungs) + 2-PAM', 'Capping organophosphate atropine at 3 mg while lungs remain full of secretions'],
          ['TCA vs Beta-Blocker', 'TCA (QRS >100 ms) = Sodium Bicarb 1–2 mEq/kg · Beta-Blocker = Glucagon 3–5 mg', 'Giving amiodarone or procainamide to a TCA-induced wide-complex rhythm'],
          ['Anticholinergic vs Sympatho', 'Anticholinergic = hot/dry/dilated/delirious (benzos) · Sympathomimetic = sweaty/tachy', 'Confusing dry flushed anticholinergic skin with diaphoretic cocaine toxicity'],
        ],
        retrieval: [
          'What exact ECG finding triggers immediate IV Sodium Bicarbonate administration in a suspected Tricyclic Antidepressant overdose?',
          'How does the skin moisture examination distinguish an Anticholinergic toxidrome from a Sympathomimetic toxidrome?',
        ],
        transfer: 'Match every antidote to its mechanism: Opioid = Naloxone to breathing, Organophosphate = Atropine to dry lungs + 2-PAM, TCA QRS >100 ms = Sodium Bicarb, Beta-Blocker = Glucagon, Cyanide = Hydroxocobalamin.',
        check: {
          prompt: 'An overdose patient taking amitriptyline arrives hypotensive and somnolent with a 12-lead QRS duration of 152 ms. Which medication is the specific primary antidote?',
          choices: [
            'Sodium bicarbonate IV',
            'Flumazenil reversal push',
            'N-acetylcysteine infusion',
            'Amiodarone 150 mg bolus',
          ],
          answerIndex: 0,
          rationale: 'Tricyclic antidepressants block fast cardiac sodium channels, widening the QRS > 100 ms and risking lethal dysrhythmias; IV Sodium Bicarbonate overcomes channel blockade and alkalinizes serum to narrow the QRS.',
        },
      },
      {
        heading: 'Acid-Base Balance (ABGs, Anion Gap, Winter Formula), Sepsis, Anaphylaxis & Hyperkalemia',
        keyTerms: ['ABG ROME interpretation', 'anion gap MUDPILES', 'Winters formula compensation', 'sepsis qSOFA norepinephrine', 'hyperkalemia calcium stabilization'],
        content: 'Critical-care paramedics interpret arterial blood gases (ABGs) systematically: normal pH 7.35–7.45, PaCO2 35–45 mmHg (respiratory—moves OPPOSITE to pH), HCO3 22–26 mEq/L (metabolic—moves SAME direction as pH). Whenever Metabolic Acidosis appears, calculate the Anion Gap: AG = Na - (Cl + HCO3) (normal 8–12 mEq/L). An elevated AG (> 12) triggers the MUDPILES differential (Methanol, Uremia, DKA, Propylene glycol, Isoniazid/Iron, Lactic acidosis, Ethylene glycol, Salicylates). Check respiratory compensation via Winter’s Formula: Expected PaCO2 = (1.5 x HCO3) + 8 (+/- 2)—if actual PaCO2 exceeds expected, a concomitant Respiratory Acidosis exists! In Septic Shock (infection + fever/hypothermia, tachycardia, tachypnea, lactate elevation, hypotension/MAP < 65 mmHg), deliver 30 mL/kg crystalloid resuscitation, early vasopressor support (Norepinephrine first-line targeting MAP >= 65 mmHg), and rapid sepsis alert. In Anaphylaxis (two or more organ systems or acute airway/hypotension after exposure), give IM Epinephrine 0.3–0.5 mg (1:1,000, lateral thigh) IMMEDIATELY—diphenhydramine and steroids are secondary adjuncts only! In severe Hyperkalemia (peaked T waves -> prolonged PR -> flattened P -> widened QRS -> sine wave), IMMEDIATELY stabilize the myocardium with IV Calcium Gluconate (or Calcium Chloride), THEN shift potassium intracellularly using nebulized Albuterol, IV Sodium Bicarbonate (if acidotic), and IV Insulin + Dextrose.',
        examples: [
          'ABG pH 7.22, PaCO2 26 mmHg, HCO3 12 mEq/L with Na 138, Cl 100 yields Anion Gap = 26 (elevated!) and Winter expected PaCO2 = 1.5(12)+8 = 26 +/- 2 -> appropriately compensated high-AG metabolic acidosis.',
          'A dialysis patient with missed treatments shows HR 46/min and bizarre widened QRS complexes (180 ms); IV Calcium Gluconate narrows the QRS within 2 minutes by raising cardiac threshold potential.',
          'A bee-sting victim develops hives, stridor, and BP 82/48 mmHg; Epinephrine 0.3 mg IM (1:1,000) goes into the vastus lateralis immediately before starting an IV.',
        ],
        nonExamples: [
          'Administering IV diphenhydramine before IM epinephrine during hypotensive anaphylaxis with laryngeal stridor.',
          'Relying on IV Calcium to lower total serum potassium levels (calcium protects the heart membrane immediately without changing serum K+ concentration!).',
        ],
        misconception: 'Many clinicians believe IV Calcium lowers serum potassium in hyperkalemia; Calcium strictly stabilizes the cardiac myocyte membrane potential within 1–3 minutes, while Albuterol, Insulin/Dextrose, and Sodium Bicarbonate actually drive potassium back into cells.',
        dataRows: [
          ['ABG & Winter Formula', 'pH 7.35–7.45 · CO2 35–45 · HCO3 22–26 · AG = Na-(Cl+HCO3) · PaCO2 = 1.5(HCO3)+8', 'Missing mixed respiratory acidosis when PaCO2 is higher than Winter target'],
          ['Hyperkalemia Ladder', '1st: IV Calcium (membrane shield) -> 2nd: Albuterol / Bicarb / Insulin+D50 (shift)', 'Giving albuterol or kayexalate first when widened QRS threatens arrest'],
          ['Anaphylaxis & Sepsis', 'Anaphylaxis = IM Epi 0.3–0.5 mg 1st · Sepsis = 30 mL/kg fluids + Norepi MAP>=65', 'Delaying IM epinephrine to establish an IV or give antihistamines first'],
        ],
        retrieval: [
          'Calculate the Anion Gap and Winter’s expected PaCO2 for Na 136, Cl 98, and HCO3 12 mEq/L.',
          'Why is IV Calcium administered BEFORE Albuterol or Sodium Bicarbonate in hyperkalemia with widened QRS complexes?',
        ],
        transfer: 'Solve ABGs via pH -> primary disorder -> Anion Gap -> Winter compensation, shield hyperkalemic hearts with IV Calcium first, treat anaphylaxis immediately with IM epinephrine, and defend MAP >= 65 mmHg in sepsis.',
        check: {
          prompt: 'A renal dialysis patient with missed sessions presents with wide QRS complexes and tall peaked T waves on ECG. Which medication immediately stabilizes the myocardium?',
          choices: [
            'Calcium gluconate IV',
            'Furosemide 40 mg diuretic push',
            'Oral sodium polystyrene resin',
            'Amiodarone 150 mg slow drip',
          ],
          answerIndex: 0,
          rationale: 'IV Calcium (gluconate or chloride) antagonizes potassium-induced cardiac membrane excitability within 1–3 minutes, immediately protecting against ventricular fibrillation while shifting therapies are prepared.',
        },
      },
      {
        heading: 'EMS Operations, ICS/NIMS, START/JumpSTART Triage, HazMat, Air Medical & Quality Improvement',
        keyTerms: ['ICS NIMS span of control', 'START and JumpSTART triage', 'HazMat Hot Warm Cold zones', 'air medical LZ safety', 'CQI vs retrospective QA'],
        content: 'Paramedics frequently serve as initial medical leaders at complex mass-casualty and hazardous scenes. Under NIMS/ICS, Unity of Command ensures every responder reports to ONE supervisor, Span of Control stays at 3–7 subordinates (optimal 5), and Unified Command coordinates multi-agency leadership (Fire, EMS, Law Enforcement) without losing jurisdictional authority. During MCIs, rapidly sort adults with START triage (RPM: Respirations > 30 -> Red; Perfusion absent radial pulse/cap refill > 2s -> Red; Mental status unable to follow commands -> Red; walking -> Green; apneic after airway open -> Black) and children (< 8 years) with JumpSTART (if apneic with a palpable pulse, give 5 rescue breaths BEFORE tagging Black; respiratory cutoff < 15 or > 45 -> Red!). At HazMat scenes, park uphill and upwind, use the Emergency Response Guidebook (ERG), and maintain strict zones: Hot Zone (exclusion/contamination—trained HazMat PPE only), Warm Zone (decontamination corridor), and Cold Zone (command post, triage/treatment, staging). Air medical landing zones (LZ) require a flat obstacle-free 100 x 100 ft area, approaching the helicopter ONLY from the front 10-to-2 o’clock view on pilot signal—NEVER near the tail rotor! Finally, distinguish online (direct radio/phone physician orders) vs. offline (written standing protocols) medical direction, and Continuous Quality Improvement (CQI—proactive system improvement) from punitive blame.',
        examples: [
          'Under JumpSTART triage, an apneic 5-year-old who still has a palpable carotid pulse receives 5 rescue breaths; spontaneous breathing resumes at 24/min, tagging the child RED (Immediate).',
          'At a railcar chlorine leak, EMS establishes triage and ambulance staging strictly uphill and upwind inside the Cold Zone while HazMat technicians run decontamination in the Warm Zone.',
          'When approaching an active medical helicopter on sloped terrain, paramedics approach strictly from the downhill front aspect in full view of the pilot, keeping IV poles low and horizontal.',
        ],
        nonExamples: [
          'Tagging an apneic pediatric MCI victim with a palpable pulse BLACK immediately without delivering 5 JumpSTART rescue breaths.',
          'Walking around the rear of a running helicopter or approaching uphill toward spinning main rotor blades.',
        ],
        misconception: 'Examinees regularly apply adult START rules to apneic children during MCI questions; unlike adult START, JumpSTART specifically requires checking a pulse and administering 5 rescue breaths to an apneic child with a pulse before tagging Black.',
        dataRows: [
          ['START vs JumpSTART', 'Adult START: RR>30/no pulse/AMS = Red; apneic = Black · JumpSTART: 5 breaths if pulse', 'Forgetting the 5 rescue breaths for an apneic child with a pulse'],
          ['ICS & HazMat Zones', 'Span 3–7 (opt 5) · Hot = hazard · Warm = decon · Cold = command/EMS', 'Treating contaminated patients in the Cold Zone before Warm-Zone decon'],
          ['Air Medical & Med Dir', '100x100 ft LZ, approach front downhill on pilot cue; Online vs Offline protocols', 'Approaching from the tail rotor or uphill side of a running aircraft'],
        ],
        retrieval: [
          'What critical step separates pediatric JumpSTART triage from adult START triage for an apneic victim?',
          'In which HazMat operational zone is emergency decontamination performed before EMS medical treatment?',
        ],
        transfer: 'Keep ICS span of control 3–7, apply JumpSTART 5 rescue breaths in apneic children with a pulse, stage EMS uphill/upwind in the Cold Zone after Warm-Zone decon, and approach helicopters strictly from front downhill on pilot cue.',
        check: {
          prompt: 'During JumpSTART pediatric mass-casualty triage, an apneic 6-year-old still has a palpable brachial pulse after opening the airway. What action comes next?',
          choices: [
            'Deliver 5 rescue breaths',
            'Assign a black expectant tag',
            'Start full two-rescuer CPR',
            'Label yellow delayed transport',
          ],
          answerIndex: 0,
          rationale: 'JumpSTART accounts for pediatric respiratory-first arrest by delivering 5 rescue breaths to an apneic child with a palpable pulse; if breathing returns, tag Immediate (Red), otherwise Expectant (Black).',
        },
      },
    ],
  },
];

function buildParamedicDiagrams() {
  return [
    {
      id: 'nrp-diag-01-airway-capnography-vent',
      title: 'Advanced Airway Escalation, Waveform Capnography & Lung-Protective Ventilation',
      chapterId: 'nrp-ch-01',
      unitId: 'nrp-d1-airway-ventilation',
      caption: 'Visual decision map uniting direct/video laryngoscopy, RSI pharmacology, ETCO2 waveform patterns (35–45 mmHg, shark-fin, ROSC spike), and PIP vs Plateau pressure ventilation rules.',
      altText: 'Diagram displaying the airway escalation ladder from Macintosh and Miller laryngoscopy through supraglottic rescue and surgical cricothyrotomy, paired with waveform capnography benchmarks and lung-protective tidal volume 6 to 8 mL per kg ideal body weight.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Advanced Airway Escalation, Capnography and Mechanical Ventilation"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Advanced Airway, Waveform Capnography &amp; Ventilation</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Airway Escalation &amp; RSI Pharmacology</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Mac = Vallecula · Miller = Lift Epiglottis</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Bougie -&gt; Supraglottic (i-gel) -&gt; Cric (CICO)</text><text x="187" y="150" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Induction: Etomidate 0.3 / Ketamine 2 mg/kg</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Paralytic: Succ 1.5 (No High K!) / Roc 1.2 mg/kg</text><text x="187" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Resuscitate Hypoxia &amp; Shock BEFORE Pushing RSI Drugs</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Capnography (ETCO2) &amp; Vent Pressures</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Normal Box: 35–45 mmHg · Drop to 0 = Dislodged</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Shark-Fin = Bronchospasm · CPR Spike = ROSC</text><text x="533" y="150" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Vt = 6–8 mL/kg IBW · Pplat &lt;= 30 cmH2O</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">High PIP Only = Resistance · High Both = Compliance</text><text x="533" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Tension PTX: 4th–5th ICS AAL/MAL Needle Decompression</text></svg>',
    },
    {
      id: 'nrp-diag-02-ecg-leads-acls-rhythms',
      title: '12-Lead Contiguous MI Localization, AV Blocks & ACLS Dysrhythmia Ladder',
      chapterId: 'nrp-ch-02',
      unitId: 'nrp-d2-cardiology-ecg',
      caption: 'Visual reference linking 12-lead STEMI territories (Inferior/RVMI V4R, Anterior, Lateral, Posterior), bradycardia pacing, unstable cardioversion, and ACLS arrest drugs.',
      altText: 'Diagram mapping contiguous 12-lead ECG territories including Inferior II III aVF with right ventricular V4R nitrate contraindication, alongside ACLS bradycardia, tachycardia, and cardiac arrest medication protocols.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="12-Lead ECG Localization and ACLS Resuscitation"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">12-Lead ECG Territories &amp; ACLS Dysrhythmia Protocols</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">12-Lead STEMI Localization</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Inferior: II, III, aVF (RCA) -&gt; Obtain V4R!</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Anterior/Septal: V1–V4 (LAD)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Lateral: I, aVL, V5–V6 (LCx) · Post: V7–V9</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#991b1b">RVMI (V4R+): NO Nitro/Morphine · Give Fluid</text><text x="187" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Aortic Dissection: Tearing Back Pain -&gt; NO Aspirin/Heparin</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">ACLS Bradycardia, Tachycardia &amp; Arrest</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Brady: Atropine 1 mg (max 3) -&gt; TCP (Mobitz II/3rd)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Unstable Tachy = Sync Cardioversion NOW</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SVT: Adenosine 6/12 · VT: Amio 150 · Torsades: Mag 2 g</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">VF/pVT: Defib + Epi 1 mg + Amio 300/150 mg</text><text x="533" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Post-ROSC: SpO2 92–98% · ETCO2 35–45 · MAP &gt;= 65</text></svg>',
    },
    {
      id: 'nrp-diag-03-shock-tbi-burn-resus',
      title: 'Trauma Shock, TBI Cerebral Perfusion, Parkland Burns & NRP/PALS Resuscitation',
      chapterId: 'nrp-ch-03',
      unitId: 'nrp-d3-trauma-special-pops',
      caption: 'Visual trauma and special-populations matrix detailing Shock Index, TXA, CPP = MAP - ICP, Parkland 4 mL/kg/%TBSA, obstetric crises, and neonatal NRP/PALS thresholds.',
      altText: 'Diagram covering hemorrhagic shock index, lethal triad, TXA 1 g within 3 hours, CPP equals MAP minus ICP, Parkland burn fluid math, preeclampsia magnesium therapy, and NRP neonatal PPV and compression thresholds.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Trauma Shock, TBI, Burns and OB Pediatric Resuscitation"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Trauma Resuscitation, TBI, Burns &amp; OB/Pediatrics</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Shock, TBI &amp; Thoracic Trauma</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Shock Index = HR/SBP (&gt;=1.0) · TXA 1 g &lt;= 3h</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">CPP = MAP - ICP (&gt;=60) · ETCO2 35–40 mmHg</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Neurogenic Shock: Low BP + Warm Skin + Brady</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Tamponade: Beck Triad + Equal Breath Sounds</text><text x="187" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Pelvic Binder on Greater Trochanters · Vented Chest Seal</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Burns, Obstetrics &amp; NRP/PALS</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Parkland: 4 mL x kg x %TBSA (Half First 8h)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Previa = Painless · Abruptio = Painful Rigid</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Eclampsia = Mag 4–6 g · Dystocia = McRoberts</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NRP: HR&lt;100 PPV (21%) · HR&lt;60 = 3:1 CPR</text><text x="533" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">PALS: 20 mL/kg Bolus · Epi 0.01 mg/kg · Defib 2-&gt;4 J/kg</text></svg>',
    },
    {
      id: 'nrp-diag-04-pharm-tox-abg-ics',
      title: 'Pharmacology Drip Math, Toxidrome Antidotes, ABGs & ICS/JumpSTART Operations',
      chapterId: 'nrp-ch-04',
      unitId: 'nrp-d4-pharmacology-medical-ops',
      caption: 'Visual clinical operations chart pairing IV drip/pump formulas, critical toxidrome antidotes, ABG Anion Gap and Winter compensation, and ICS/HazMat/JumpSTART rules.',
      altText: 'Diagram presenting IV drip and weight-based pump equations, toxidrome antidotes for opioids, organophosphates, TCAs, and beta-blockers, ABG Anion Gap and Winter formula, hyperkalemia calcium stabilization, and HazMat Cold Warm Hot zones.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Pharmacology Math, Toxidromes, ABGs and EMS Operations"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Pharmacology Math, Toxidromes, ABGs &amp; Field Ops</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Drip Math &amp; Toxidrome Antidotes</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">mL/hr = (mcg/kg/min x kg x 60) / (mcg/mL)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Opioid: BVM + Naloxone · Cholinergic: Atropine + 2-PAM</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">TCA QRS&gt;100ms: NaHCO3 · Beta-Blocker: Glucagon</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cyanide: Hydroxocobalamin · Seizure: Midazolam IM</text><text x="187" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Check Blood Glucose FIRST on Every Altered Patient</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">ABGs, Hyperkalemia &amp; ICS / HazMat</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">AG = Na - (Cl + HCO3) · Winter: 1.5(HCO3)+8 +/- 2</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">High K+ Wide QRS: IV Calcium FIRST -&gt; Albuterol</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Anaphylaxis: IM Epi 1st · Sepsis: 30 mL/kg + Norepi</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">JumpSTART: Apneic Child + Pulse -&gt; 5 Breaths</text><text x="533" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">HazMat: Hot (Hazard) -&gt; Warm (Decon) -&gt; Cold (EMS)</text></svg>',
    },
  ];
}

module.exports = { NREMT_PARAMEDIC_CHAPTER_SPECS, buildParamedicDiagrams };
