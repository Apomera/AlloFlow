'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for NHA CET (Certified EKG Technician).

const NHA_CET_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Cardiac Anatomy, Conduction System, Patient Safety, Skin Prep & EKG Calibration',
    summary: 'Master heart chamber and coronary circulation anatomy, electrical conduction and intrinsic pacemaker rates, patient identification and HIPAA/OSHA safeguards, baseline vitals and skin preparation, and 25 mm/s / 10 mm/mV EKG paper calibration.',
    sections: [
      {
        heading: 'Cardiac Anatomy, Coronary Circulation, Valves & Heart Sounds (S1/S2)',
        keyTerms: ['epicardium myocardium endocardium', 'tricuspid and mitral valves', 'S1 lub and S2 dub', 'LAD LCX RCA coronary arteries', 'pulmonary vs systemic circulation'],
        content: 'The heart sits in the mediastinum with its apex pointing downward and to the left at the fifth intercostal space along the midclavicular line. Its wall has three distinct layers: the outer epicardium, the thick muscular myocardium that contracts to pump blood, and the smooth inner endocardium lining chambers and valves, all enclosed within the protective pericardial sac. Deoxygenated venous blood enters the right atrium via the superior and inferior vena cava, passes through the tricuspid valve into the right ventricle, and exits through the pulmonic semilunar valve into the pulmonary artery for gas exchange. Oxygenated blood returns via four pulmonary veins to the left atrium, crosses the bicuspid (mitral) valve into the thick-walled left ventricle, and ejects through the aortic semilunar valve into systemic circulation. Closing the AV valves (tricuspid and mitral) at ventricular systole produces the S1 ("lub") sound, whereas closing the semilunar valves (aortic and pulmonic) at diastole produces S2 ("dub"). Coronary arteries branch off the ascending aorta right above the aortic valve and fill primarily during ventricular diastole: the left main divides into the left anterior descending (LAD, supplying anterior wall and septum) and left circumflex (LCX, lateral wall), while the right coronary artery (RCA) perfuses the right ventricle, inferior wall, and SA/AV nodes in most people.',
        examples: [
          'Because the left ventricle pumps against high systemic arterial pressure, its myocardial wall is roughly three times thicker than the right ventricle.',
          'The coronary ostia sit immediately distal to the aortic valve cusps, so coronary blood flow peaks during ventricular diastole when myocardial compression relaxes.',
          'Auscultating the apical pulse at the fifth intercostal space midclavicular line (point of maximal impulse) yields both S1 and S2 clearly.',
        ],
        nonExamples: [
          'Assuming the pulmonary arteries carry oxygenated blood simply because systemic arteries do (pulmonary arteries carry deoxygenated blood to the lungs).',
          'Thinking coronary arteries perfuse the myocardium mainly during peak ventricular systole rather than diastole.',
        ],
        misconception: 'Examinees frequently reverse the two AV valves or think S1 results from valves opening; heart sounds always come from valve CLOSURE—S1 marks AV (tricuspid/mitral) closure and S2 marks semilunar (aortic/pulmonic) closure.',
        dataRows: [
          ['AV Valves & S1', 'Tricuspid (right) & Mitral/Bicuspid (left); closure creates S1 ("lub")', 'Believing S1 is produced when AV valves open during atrial filling'],
          ['Semilunar & S2', 'Pulmonic (right) & Aortic (left); closure creates S2 ("dub")', 'Reversing mitral and tricuspid sides of the heart'],
          ['Coronary Supply', 'LAD (anterior/septal), LCX (lateral), RCA (inferior/RV); fill in diastole', 'Assuming coronary perfusion peaks during systole'],
        ],
        retrieval: [
          'Which valves close to generate the S1 heart sound versus the S2 heart sound?',
          'During which phase of the cardiac cycle do the coronary arteries receive peak blood flow?',
        ],
        transfer: 'Trace blood flow step-by-step (RA -> Tricuspid -> RV -> Pulmonic -> Lungs -> LA -> Mitral -> LV -> Aortic), link S1 to AV closure and S2 to semilunar closure, and map LAD/LCX/RCA territories directly to 12-lead ischemic walls.',
        check: {
          prompt: 'Closure of which cardiac valve pair generates the first audible heart sound (S1, or "lub") at the onset of ventricular systole?',
          choices: [
            'Tricuspid and mitral',
            'Aortic and pulmonic semilunar',
            'Pulmonic and venous duct',
            'Aortic and inferior caval',
          ],
          answerIndex: 0,
          rationale: 'S1 ("lub") is produced by closure of the two atrioventricular valves—the tricuspid on the right and the mitral (bicuspid) on the left—as ventricular pressure rises at systole.',
        },
      },
      {
        heading: 'Electrical Conduction System (SA/AV/His-Purkinje), Intrinsic Rates & Polarity',
        keyTerms: ['SA node 60-100 bpm', 'AV node 40-60 bpm', 'Bundle of His and Purkinje 20-40', 'depolarization vs repolarization', 'automaticity and refractory period'],
        content: 'Cardiac cells possess four essential electrophysiological properties: automaticity (spontaneous impulse generation), excitability (response to stimulus), conductivity (cell-to-cell propagation), and contractility (mechanical shortening). Normal electrical impulses originate in the sinoatrial (SA) node in the upper right atrium at an intrinsic rate of 60–100 bpm, sweeping across both atria via internodal tracts and Bachmann bundle to trigger atrial depolarization. The impulse slows briefly at the atrioventricular (AV) node (intrinsic backup rate 40–60 bpm) so the atria finish emptying blood into the ventricles ("atrial kick"). From the AV junction, excitation travels rapidly down the Bundle of His, divides into the right and left bundle branches (anterior and posterior fascicles), and spreads throughout the ventricular myocardium via Purkinje fibers (intrinsic escape rate 20–40 bpm). Resting polarized myocardial cells maintain a negative intracellular charge; rapid sodium influx triggers depolarization (reversal of membrane polarity leading to contraction), while potassium efflux drives repolarization back to resting state. During the absolute refractory period no stimulus can trigger a new beat, whereas during the relative refractory period (downslope of the T wave) a strong premature impulse can trigger lethal ventricular fibrillation.',
        examples: [
          'An electrical wave moving directly TOWARD a positive exploring electrode writes an upright (positive) deflection on the EKG tracing.',
          'If the SA node fails to fire, the AV junction automatically assumes pacemaker control at 40–60 bpm to maintain cardiac output.',
          'A premature ventricular complex landing on the vulnerable downslope of the T wave (relative refractory period) can precipitate R-on-T ventricular fibrillation.',
        ],
        nonExamples: [
          'Confusing electrical depolarization on the EKG screen with guaranteed mechanical pulse (pulseless electrical activity proves they can decouple!).',
          'Thinking the AV node fires faster than the SA node under normal sinus physiology.',
        ],
        misconception: 'Students often assume the Purkinje network or AV node paces the heart alongside the SA node; under normal physiology the fastest pacemaker (SA node, 60–100 bpm) suppresses all slower backup sites via overdrive suppression.',
        dataRows: [
          ['Pacemaker Hierarchy', 'SA Node 60–100 bpm -> AV Junction 40–60 bpm -> Purkinje 20–40 bpm', 'Assigning 60–80 bpm to the AV junction or 40–60 to Purkinje fibers'],
          ['Polarity & Deflection', 'Wave toward (+) electrode = upright; away = negative; perpendicular = biphasic', 'Thinking negative deflections always indicate abnormal conduction'],
          ['Refractory Periods', 'Absolute = unexcitable (QRS–early T); Relative = vulnerable (T downslope)', 'Treating the entire T wave as completely immune to premature impulses'],
        ],
        retrieval: [
          'State the exact intrinsic firing rate ranges for the SA node, AV junction, and Purkinje fibers.',
          'Why does a brief physiological conduction delay occur at the AV node before ventricular excitation?',
        ],
        transfer: 'Memorize the descending 60–100 / 40–60 / 20–40 pacemaker ladder and link every surface waveform (P, PR delay, QRS, T) directly to its anatomical conduction structure.',
        check: {
          prompt: 'When both the sinoatrial node and atrioventricular junction fail to discharge, what intrinsic ventricular escape rate do the Purkinje fibers generate?',
          choices: [
            '20 to 40 bpm',
            '60 to 100 beats per minute',
            '40 to 60 junctional beats',
            '100 to 140 atrial beats',
          ],
          answerIndex: 0,
          rationale: 'Purkinje fibers serve as the tertiary ventricular escape pacemaker with an intrinsic rate of 20–40 bpm, slower than both the SA node (60–100 bpm) and AV junction (40–60 bpm).',
        },
      },
      {
        heading: 'Patient Verification (2 Identifiers), HIPAA, Scope of Practice, Consent & Infection Control',
        keyTerms: ['two patient identifiers', 'HIPAA PHI privacy', 'CET scope of practice', 'implied vs informed consent', 'OSHA standard precautions disinfection'],
        content: 'Every EKG encounter begins with rigorous safety, legal, and infection-control safeguards. Perform hand hygiene before touching the patient or machine, introduce yourself, explain the painless test, and verify the patient using at least TWO approved identifiers—such as full legal name and date of birth—comparing them directly against the requisition and wristband (never use a room or bed number!). Routine resting 12-lead EKGs rely on implied consent once the patient cooperates after explanation, whereas exercise or pharmacologic stress testing carries cardiac risk and requires documented written informed consent from the ordering provider. Under HIPAA, protect all Protected Health Information (PHI): close curtains/doors, keep printed tracings face-down or logged securely, and share findings only with authorized members of the care team. Respect CET scope of practice strictly: EKG technicians acquire high-quality tracings, recognize life-threatening changes to alert the clinician immediately, and NEVER diagnose, interpret results directly to patients, or adjust cardiac medications! Follow OSHA Bloodborne Pathogens and CDC Standard Precautions: wear gloves when contacting non-intact skin or body fluids, use disposable single-use electrodes, and wipe reusable lead wires, clips, and cables with an EPA-registered hospital disinfectant between every single patient (observing wet contact time) while keeping liquid away from electrical connectors.',
        examples: [
          'When a patient asks "Am I having a heart attack?" after an EKG, reply calmly that the provider will review the tracing and discuss the results promptly—then alert the provider immediately if ST elevation is present.',
          'After recording an EKG on a patient under Contact Precautions for MRSA, wear gown and gloves during acquisition, use disposable leads if stocked, and disinfect the machine thoroughly before leaving the room.',
          'Verifying both full legal name and date of birth prevents filing an abnormal EKG into the wrong electronic medical record.',
        ],
        nonExamples: [
          'Using the patient room number and bed letter as the two safety identifiers before starting the tracing.',
          'Telling a worried patient that their strip shows "classic atrial fibrillation" before the physician evaluates the chart.',
        ],
        misconception: 'Candidates sometimes think recognizing a critical rhythm authorizes the CET to explain the diagnosis to the patient; the CET must recognize emergencies to escalate immediately to the nurse or physician, never to diagnose for the patient.',
        dataRows: [
          ['Patient Verification', '2 unique identifiers (full name + DOB/MRN) matched to order', 'Using room number, bed number, or first name alone'],
          ['Consent & Scope', 'Implied for resting EKG; written informed for stress test; never diagnose', 'Interpreting abnormal rhythms directly to the patient or family'],
          ['Infection Control', 'Hand hygiene, Standard Precautions, EPA wipe reusable cables between patients', 'Submerging lead trunk cables in bleach or skipping disinfection'],
        ],
        retrieval: [
          'Which two patient identifiers are acceptable before performing an EKG, and why is a room number prohibited?',
          'How does consent for a routine resting 12-lead EKG differ from consent for an exercise treadmill stress test?',
        ],
        transfer: 'Anchor the legal safety triad on every clinical question: 2 identifiers (Name + DOB), zero diagnosis to the patient (escalate abnormal findings straight to the provider), and EPA wipe disinfection of cables after every patient.',
        check: {
          prompt: 'When an alert outpatient asks immediately after a 12-lead recording whether the strip confirms a heart attack, what action stays within CET scope of practice?',
          choices: [
            'Defer results to the provider',
            'Explain the visible ST elevations clearly',
            'Assure the patient everything looks normal',
            'Recommend taking chewable aspirin promptly',
          ],
          answerIndex: 0,
          rationale: 'Interpreting diagnostic EKG findings or recommending medications exceeds CET scope of practice; technicians defer diagnostic explanations to the licensed provider while escalating urgent findings immediately.',
        },
      },
      {
        heading: 'Baseline Vital Signs, Skin Preparation (Alcohol, Dry Abrasion, Clipping) & Positioning',
        keyTerms: ['supine vs semi-Fowlers', 'left lateral tilt pregnancy', '70 percent isopropyl alcohol', 'dry gauze mild abrasion', 'clipping hair vs shaving'],
        content: 'Accurate baseline vital signs and meticulous skin preparation eliminate most EKG artifacts before the machine even prints. Normal adult baseline ranges include oral temperature 97.6°F–99.6°F (36.5°C–37.5°C), resting pulse 60–100 bpm, respirations 12–20 breaths/min, blood pressure <120/80 mmHg, and pulse oximetry 95%–100% on room air. Position standard resting 12-lead patients SUPINE (flat on their back) with arms relaxed at their sides, palms down or neutral, legs uncrossed, and head supported on a thin pillow without touching the metal bedrail. Modify position whenever clinically indicated: place patients with dyspnea, COPD, or orthopnea in SEMI-FOWLER position (30°–45° head elevation) and document the modification on the tracing; place patients in late-stage pregnancy in slight LEFT LATERAL tilt (wedge under right hip) to relieve inferior vena cava compression (supine hypotensive syndrome)! Prepare skin thoroughly to reduce electrical impedance: cleanse oil, lotion, and sweat using 70% isopropyl alcohol wipes and allow skin to dry completely (wet alcohol ruins adhesive contact!), gently abrade dry dead stratum corneum with dry 4×4 gauze until mild erythema appears without breaking skin, and if dense chest hair blocks electrode adhesion, CLIP hair with disposable clippers rather than shaving with a razor to avoid micro-lacerations and infection risk.',
        examples: [
          'For a patient with congestive heart failure who becomes short of breath lying flat, elevate the head of the exam table to 30°–45° (Semi-Fowler) and note the position on the EKG header.',
          'Wiping oily skin with 70% isopropyl alcohol, waiting until dry, and buffing lightly with dry gauze dramatically reduces wandering baseline.',
          'Selecting an oversized or undersized blood pressure cuff skews baseline readings (too small = falsely high BP; too large = falsely low BP).',
        ],
        nonExamples: [
          'Applying adhesive electrodes onto skin still wet with alcohol or coated in moisturizing lotion.',
          'Shaving chest hair aggressively with a dry twin-blade razor instead of clipping excess hair.',
        ],
        misconception: 'Many trainees shave chest hair routinely or press electrodes onto damp alcohol skin; shaving causes micro-abrasions and infection hazards (clip instead!), and damp alcohol causes electrode slippage and wandering baseline.',
        dataRows: [
          ['Patient Positioning', 'Supine default; Semi-Fowler (30–45°) dyspnea; Left Lateral tilt late pregnancy', 'Forcing an orthopneic CHF patient to lie flat for 5 minutes'],
          ['Skin Preparation', '70% alcohol wipe -> let dry completely -> gentle dry gauze abrasion -> clip hair', 'Applying gel electrodes over lotion or wet alcohol prep'],
          ['Baseline Vitals', 'HR 60–100 · RR 12–20 · BP <120/80 · SpO2 95–100% · Oral Temp 97.6–99.6°F', 'Ignoring cuff bladder sizing (too narrow causes falsely high BP)'],
        ],
        retrieval: [
          'Why is a late-term pregnant patient positioned with a slight left lateral tilt rather than flat supine?',
          'Why should dense chest hair be clipped rather than shaved with a blade razor before electrode placement?',
        ],
        transfer: 'Match every positioning modification to patient physiology (Semi-Fowler for breathing, Left Lateral tilt for third-trimester gravid uterus) and follow the dry-prep mantra: alcohol, dry completely, light dry gauze abrasion, clip—never shave.',
        check: {
          prompt: 'To prevent inferior vena cava compression and supine hypotension during a resting 12-lead recording on a patient at 34 weeks gestation, which modification is preferred?',
          choices: [
            'Slight left lateral tilt',
            'Flat prone abdominal posture',
            'Steep head-down Trendelenburg posture',
            'Right lateral decubitus posture',
          ],
          answerIndex: 0,
          rationale: 'Tilting a late-pregnant patient slightly toward the left side (placing a wedge beneath the right hip) shifts the gravid uterus off the inferior vena cava to preserve venous return.',
        },
      },
      {
        heading: 'EKG Paper Calibration (25 mm/s, 10 mm/mV), Box Time/Voltage & Speed/Gain Adjustments',
        keyTerms: ['25 mm/s standard speed', '10 mm/mV standard gain', 'small box 0.04 s 1 mm', 'large box 0.20 s 5 mm', '50 mm/s and 5 mm/mV adjustments'],
        content: 'Every measurement on an EKG grid depends on verifying standard paper speed and voltage gain before interpreting a single waveform. Standard paper speed is 25 mm/s (5 large boxes per second): horizontally, each 1 mm small box equals 0.04 seconds and each 5 mm large box equals 0.20 seconds, so 30 large boxes span exactly 6.0 seconds. Standard amplitude (gain/sensitivity) is 10 mm/mV: vertically, each 1 mm small box represents 0.1 mV and each 5 mm large box represents 0.5 mV. Verify calibration visually via the rectangular standardization mark at the left edge of the tracing—at standard settings it measures exactly 10 mm tall (2 large boxes = 1.0 mV) and 5 mm wide (1 large box = 0.20 s). Technicians adjust speed or gain ONLY for specific clinical indications and MUST document the change visibly on the printout! Double paper speed to 50 mm/s to spread out extremely rapid tachyarrhythmias (such as SVT >180 bpm) so hidden P waves become visible—at 50 mm/s each small box halves to 0.02 s, meaning standard heart-rate estimates must be doubled. Reduce gain to half-standard (5 mm/mV, calibration mark 5 mm tall) when massive ventricular hypertrophy QRS complexes overlap adjacent lead rows, or increase to double-standard (20 mm/mV, 20 mm tall) when very low-voltage waveforms are barely discernible.',
        examples: [
          'At 25 mm/s, a PR interval spanning 4 small boxes equals 4 × 0.04 s = 0.16 s (normal 0.12–0.20 s).',
          'At half-gain (5 mm/mV), an R wave measuring 12 mm tall represents 12 / 5 = 2.4 mV of true amplitude rather than 1.2 mV.',
          'When switching to 50 mm/s to separate rapid flutter waves, each large box shrinks from 0.20 s to 0.10 s.',
        ],
        nonExamples: [
          'Using the 300/large-box formula blindly on a 50 mm/s tracing without doubling the calculated heart rate.',
          'Changing gain to 5 mm/mV for tall LVH complexes without labeling the strip so the physician misreads voltage as normal.',
        ],
        misconception: 'Examinees often confuse horizontal time with vertical voltage or forget that doubling speed to 50 mm/s HALVES the time per box (0.02 s) rather than doubling it; faster paper stretches waveforms wider across more boxes.',
        dataRows: [
          ['Standard Grid', 'Speed 25 mm/s (1 mm = 0.04 s; 5 mm = 0.20 s) · Gain 10 mm/mV (10 mm = 1 mV)', 'Assuming 1 small box = 0.20 s or calibration mark = 5 mm tall'],
          ['50 mm/s Speed', 'Spreads rapid tachycardias; 1 mm = 0.02 s; double standard HR calculations', 'Dividing calculated heart rate in half at 50 mm/s speed'],
          ['5 vs 20 mm/mV', '5 mm/mV (half) for overlapping tall QRS; 20 mm/mV (double) for tiny waves', 'Leaving half-gain undocumented when screening for LVH voltage'],
        ],
        retrieval: [
          'What exact height and width should the standardization calibration rectangle display at standard 25 mm/s and 10 mm/mV settings?',
          'When would a CET change paper speed to 50 mm/s versus changing gain to 5 mm/mV?',
        ],
        transfer: 'Check the calibration box first on every strip (10 mm high × 5 mm wide = 10 mm/mV & 25 mm/s), memorize 0.04 s / 0.20 s horizontally and 0.1 mV / 0.5 mV vertically, and always flag non-standard speed or gain.',
        check: {
          prompt: 'At standard 25 mm/s speed and 10 mm/mV gain, what exact dimensions should the rectangular calibration pulse display on the tracing?',
          choices: [
            '10 mm tall, 5 mm wide',
            '5 mm tall and 10 mm wide',
            '20 mm tall and 10 mm wide',
            '5 mm tall and 2 mm wide',
          ],
          answerIndex: 0,
          rationale: 'Standard 10 mm/mV amplitude produces a 10 mm (two large boxes) vertical standardization pulse, and standard 25 mm/s speed yields a 5 mm (one large box = 0.20 s) width.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: 12-Lead & Modified Placements, Artifacts, Ambulatory Monitoring & Stress Testing',
    summary: 'Execute exact standard 12-lead and special-population modified placements, eliminate EKG artifacts and limb lead reversals, set up Holter/event/telemetry monitoring, and manage Bruce protocol stress testing safely.',
    sections: [
      {
        heading: 'Standard 12-Lead Placement (Einthoven Bipolar, Augmented Unipolar & Precordial V1–V6)',
        keyTerms: ['Einthoven triangle leads I II III', 'augmented leads aVR aVL aVF', 'V1 V2 fourth intercostal space', 'V4 V5 V6 fifth intercostal space', 'RL right leg ground reference'],
        content: 'A standard 12-lead EKG uses 10 physical electrodes (4 limb + 6 chest/precordial) to view cardiac electrical activity from 12 distinct anatomical angles! The 4 limb electrodes—Right Arm (RA, white), Left Arm (LA, black), Left Leg (LL, red), and Right Leg (RL, green ground reference electrode that stabilizes the baseline without directly forming a diagnostic lead)—generate 6 frontal-plane leads. The 3 Bipolar Limb Leads form Einthoven triangle: Lead I (RA negative to LA positive), Lead II (RA negative to LL positive—aligned closely with the heart normal electrical axis!), and Lead III (LA negative to LL positive). The 3 Augmented Unipolar Limb Leads measure voltage from one positive limb relative to the combined other two: aVR (right arm, normally inverted waveforms!), aVL (left arm, high lateral), and aVF (left foot, inferior). The 6 Unipolar Precordial (Chest) Leads map the horizontal plane using exact bony landmarks found by palpating the sternal angle of Louis (2nd rib/2nd ICS) downward: V1 at 4th ICS right sternal border; V2 at 4th ICS left sternal border; V3 midway directly between V2 and V4; V4 at 5th ICS left midclavicular line; V5 at 5th ICS left anterior axillary line (horizontal level with V4); and V6 at 5th ICS left midaxillary line (horizontal level with V4 and V5). Place V4 BEFORE V3, and place limb electrodes symmetrically on fleshy, non-bony areas!',
        examples: [
          'Remember limb lead colors clockwise from right arm: White (RA) on right, Smoke (Black, LA) over Fire (Red, LL) on left, Snow (White) over Grass (Green, RL) on right.',
          'On patients with large breasts, lift the left breast gently using the back of the hand and place V4–V6 directly on the chest wall beneath the breast tissue—never on top of breast tissue.',
          'Because Lead aVR views depolarization traveling away from the right shoulder, normal sinus P, QRS, and T waves appear inverted (negative) in aVR.',
        ],
        nonExamples: [
          'Placing V3 before locating V4 at the 5th intercostal space midclavicular line.',
          'Placing V5 and V6 curving upward along the rib contour instead of horizontally level with V4 in the 5th ICS.',
        ],
        misconception: 'Beginners often believe 12 leads require 12 electrodes or put V1–V2 in the 2nd intercostal space; 12 leads require exactly 10 electrodes (RL is ground), and V1–V2 always sit in the 4th intercostal space flanking the sternum.',
        dataRows: [
          ['Limb Leads (6)', 'Bipolar I (RA->LA), II (RA->LL), III (LA->LL); Augmented aVR, aVL, aVF; RL=Ground', 'Counting RL as a primary bipolar recording lead instead of ground'],
          ['V1, V2 & V3', 'V1: 4th ICS RSB · V2: 4th ICS LSB · V3: midway between V2 and V4', 'Placing V1–V2 in the 2nd or 3rd ICS causing false septal changes'],
          ['V4, V5 & V6', 'V4: 5th ICS MCL · V5: 5th ICS AAL · V6: 5th ICS MAL (all horizontal)', 'Following rib curvature upward instead of horizontal 5th ICS line'],
        ],
        retrieval: [
          'State the exact anatomical landmarks for all six precordial electrodes V1 through V6.',
          'Which limb electrode serves strictly as the electrical ground reference rather than an active sensing pole?',
        ],
        transfer: 'Palpate the sternal angle to count cleanly to the 4th ICS (V1/V2) and 5th ICS (V4->V3->V5->V6 horizontally), and verify 10 electrodes = 6 frontal + 6 horizontal views.',
        check: {
          prompt: 'Which anatomical landmark identifies the exact standard placement site for precordial electrode V4 on an adult 12-lead EKG?',
          choices: [
            'Fifth ICS midclavicular line',
            'Fourth intercostal space right sternal border',
            'Fifth intercostal space left midaxillary line',
            'Fourth intercostal space left anterior axillary',
          ],
          answerIndex: 0,
          rationale: 'V4 belongs at the fifth intercostal space along the left midclavicular line, serving as the horizontal reference anchor for placing V3 (midway to V2), V5 (AAL), and V6 (MAL).',
        },
      },
      {
        heading: 'Modified Placements (Dextrocardia V1R–V6R, Posterior V7–V9, Pediatric, Amputee & Mastectomy)',
        keyTerms: ['dextrocardia right-sided V1R-V6R', 'posterior leads V7 V8 V9', 'right ventricular V4R', 'amputee symmetrical proximal placement', 'mastectomy and tremor modifications'],
        content: 'Clinical anatomy and special populations frequently require documented modified lead placements! For DEXTROCARDIA (congenital mirror-image heart located in the right hemithorax—suspected when standard tracings show inverted P/QRS in Lead I, upright aVR, and decreasing R-wave voltage across V1–V6), reverse RA/LA limb leads and mirror ALL chest leads onto the right chest (V1R–V6R), labeling the tracing clearly! For suspected RIGHT VENTRICULAR INFARCTION (common alongside inferior STEMI in II, III, aVF), record right-sided V4R (5th ICS right midclavicular line). For suspected POSTERIOR MYOCARDIAL INFARCTION (indicated by ST depression and tall R waves in V1–V3), move V4–V6 to posterior horizontal positions at the 5th ICS level: V7 (left posterior axillary line), V8 (left midscapular line), and V9 (left paraspinal border), labeling V7–V9 clearly! In PEDIATRIC patients (especially under age 8 whose right ventricle remains prominent), providers commonly add V3R or V4R on the right chest. For AMPUTEES or patients with casts/bandages, place the limb electrode proximally on the intact stump or adjacent torso (deltoid/hip) AND mirror the opposite limb symmetrically at the exact same level to preserve Einthoven balance! For patients with recent mastectomy, avoid surgical incisions/lymphedema sites; for severe limb tremor (Parkinson disease), move limb electrodes slightly more proximally onto the torso shoulders/hips or place hands palms-down under buttocks to dampen shaking—always documenting every modification!',
        examples: [
          'If a patient has a left below-knee amputation, place LL on the intact left thigh above the stump and move RL symmetrically onto the right thigh at the same height.',
          'When ordered to run posterior leads, keep V1–V3 in place, re-label V4–V6 as V7 (posterior axillary), V8 (midscapular), and V9 (paraspinal) along the 5th ICS horizontal plane.',
          'Dextrocardia mimics RA/LA lead reversal in Lead I and aVR, EXCEPT dextrocardia ALSO loses normal R-wave progression across V1–V6!',
        ],
        nonExamples: [
          'Placing one leg electrode on the intact right ankle while putting the left leg electrode up on the left hip (asymmetry distorts Einthoven triangle!).',
          'Recording right-sided V1R–V6R or posterior V7–V9 leads without relabeling the printed tracing.',
        ],
        misconception: 'Examinees often place only the amputated limb electrode proximally while leaving the intact contralateral electrode on the ankle or wrist; limb electrodes MUST remain equidistant/symmetrical across right and left pairs.',
        dataRows: [
          ['Dextrocardia / RV MI', 'Mirror chest onto right side (V1R–V6R); V4R = 5th ICS right MCL', 'Forgetting to relabel V1–V6 as V1R–V6R on the finished tracing'],
          ['Posterior V7–V9', 'V7 posterior axillary · V8 midscapular · V9 paraspinal (5th ICS level)', 'Placing V7–V9 on the right back instead of the left posterior chest'],
          ['Amputee / Tremor', 'Proximal intact stump/torso + match opposite limb symmetrically', 'Leaving contralateral limb electrode distal (asymmetrical triangle)'],
        ],
        retrieval: [
          'How can a technician differentiate true dextrocardia from an accidental RA/LA limb lead reversal on a standard 12-lead EKG?',
          'Where are posterior leads V7, V8, and V9 positioned anatomically?',
        ],
        transfer: 'Whenever modifying ANY electrode (right-sided, posterior, amputee, torso), follow two golden rules: maintain right-left symmetry on limb pairs and label the modification boldly on the final EKG.',
        check: {
          prompt: 'When recording an EKG on a patient with a right above-elbow amputation, where should the right and left arm electrodes be positioned?',
          choices: [
            'Symmetrically on both upper shoulders',
            'Right shoulder and left distal forearm',
            'Right chest wall and left wrist',
            'Right lower hip and left deltoid',
          ],
          answerIndex: 0,
          rationale: 'To preserve electrical symmetry across Einthoven triangle when a limb is amputated, place the affected electrode proximally on the stump or shoulder and mirror the contralateral electrode at the exact same level.',
        },
      },
      {
        heading: 'Artifact Identification & Resolution (Somatic Tremor, Wandering Baseline, 60-Hz AC & Lead Reversal)',
        keyTerms: ['somatic tremor artifact', 'wandering baseline drift', '60-Hz AC electrical interference', 'interrupted broken baseline', 'RA LA limb lead reversal'],
        content: 'Artifact is non-cardiac electrical noise that mimics dangerous arrhythmias like atrial fibrillation or ventricular tachycardia unless recognized and resolved immediately! Master all four major artifacts and limb lead reversal: (1) SOMATIC TREMOR appears as irregular, jagged, uneven spikes across the baseline caused by voluntary or involuntary muscle movement—shivering from cold, anxiety, pain, talking, or Parkinson tremors. Resolve by warming the patient with a blanket, reassuring them, supporting limbs comfortably, tucking hands palms-down under buttocks for tremors, or checking the low-pass muscle filter only after physical fixes. (2) WANDERING BASELINE appears as a slow, rolling, undulating drift up and down off the isoelectric line caused by poor skin-electrode contact (lotion, sweat, hair, dried gel), loose electrodes, cable pull/tension, or deep/labored breathing. Resolve by re-prepping skin with alcohol + dry gauze, applying fresh gel electrodes, looping cables to relieve tension, and positioning comfortably. (3) AC (60-Hz) ELECTRICAL INTERFERENCE appears as uniform, thick, fuzzy, fine-toothed vertical oscillations caused by ungrounded machines, power cords touching lead wires, fluorescent lights, bed motors, or cell phones. Resolve by unplugging non-essential bedside electronics, separating cables from power cords, moving the bed slightly from wall outlets, and verifying grounding/notch filter. (4) INTERRUPTED BASELINE (straight flat segments or erratic jumps) indicates a detached electrode, snapped wire, or broken cable—inspect connections and replace defective components! Finally, suspect RA/LA LIMB LEAD REVERSAL whenever Lead I is completely negative (inverted P, QRS, T) while aVR is unexpectedly upright—yet precordial V1–V6 progression remains completely normal!',
        examples: [
          'Uniform, symmetric, thick-fuzzy 60-cycle oscillations across all leads point directly to AC electrical interference from an adjacent IV pump or electric bed motor.',
          'A slow wave-like drift up and down the grid after a patient applied body lotion before the appointment is classic wandering baseline.',
          'Inverted P and QRS in Lead I + upright P and QRS in aVR + normal R-wave progression V1–V6 = RA/LA lead swap (recheck limb colors and repeat!).',
        ],
        nonExamples: [
          'Calling a code blue for "ventricular fibrillation" when a detached electrode produces erratic interrupted baseline while the patient is talking normally.',
          'Activating heavy filters to mask wandering baseline instead of re-prepping oily skin and replacing loose electrodes.',
        ],
        misconception: 'Students constantly mix up somatic tremor (irregular, jagged, uneven muscle spikes) with 60-Hz AC interference (uniform, regular, thick fuzzy hair-like baseline); always check regularity first—irregular jagged = muscle, uniform fuzzy = electrical!',
        dataRows: [
          ['Somatic Tremor', 'Irregular jagged baseline spikes (cold/shivering/anxiety/Parkinson)', 'Unplugging the bed instead of warming and relaxing the patient'],
          ['Wandering Baseline', 'Slow rolling isoelectric drift (lotion/sweat/loose pad/cable tension)', 'Confusing baseline drift with uniform 60-Hz electrical hum'],
          ['60-Hz AC & Swap', 'Uniform thick fuzzy line -> unplug/separate cords; Neg I + Pos aVR -> RA/LA swap', 'Mistaking RA/LA swap for dextrocardia without checking V1–V6'],
        ],
        retrieval: [
          'How do you visually distinguish somatic tremor from 60-Hz AC electrical interference on a rhythm strip?',
          'Which two lead findings immediately alert you to an accidental RA/LA limb lead reversal?',
        ],
        transfer: 'Match visual appearance straight to root fix: jagged uneven = Somatic (blanket/calm), slow rolling = Wandering (re-prep/fresh pads), uniform thick fuzz = 60-Hz AC (unplug/separate cords), sudden flat drops = Interrupted (loose/broken wire).',
        check: {
          prompt: 'Which EKG artifact presents as uniform, regular, thick fuzzy oscillations across the baseline and resolves by moving lead wires away from wall power cords?',
          choices: [
            'AC electrical interference',
            'Involuntary somatic muscle tremor',
            'Slow respiratory wandering baseline',
            'Interrupted loose cable drop',
          ],
          answerIndex: 0,
          rationale: '60-Hz alternating current (AC) electrical interference creates uniform, dense, fuzzy baseline oscillations resolved by separating patient cables from power cords and unplugging nearby electrical devices.',
        },
      },
      {
        heading: 'Ambulatory Monitoring (Holter 24–48 hr 5-Lead, Event/Loop Recorders, Telemetry & Diary Rules)',
        keyTerms: ['Holter 24-48 hour continuous', 'event and loop recorders', 'telemetry 5-lead color code', 'patient symptom diary', 'no showering or magnets'],
        content: 'Because intermittent arrhythmias like paroxysmal atrial fibrillation or syncope may not occur during a 10-second resting 12-lead EKG, clinicians order ambulatory cardiac monitoring! A HOLTER MONITOR records continuous EKG data across 2–3 channels for 24 to 48 hours using a 5-lead (or 3/7-lead) chest array taped securely with stress loops to prevent pull-off. Standard 5-lead torso color code (AHA): White (RA) right infraclavicular, Black (LA) left infraclavicular, Green (RL) right lower rib margin, Red (LL) left lower rib margin, and Brown (V1/Chest) 4th ICS right sternal border ("White on right, Smoke over Fire, Snow over Grass, Chocolate in the middle!"). Give strict Holter patient education: keep the monitor completely DRY (no showering, bathing, or swimming—sponge baths away from pads only!), perform normal daily activities (do NOT rest abnormally unless instructed), keep an accurate DIARY recording exact times of activities, meals, medications, sleep, and symptoms (palpitations, dizziness, chest pain), press the EVENT MARKER button when symptoms strike, and avoid magnets, metal detectors, high-voltage areas, and electric blankets that corrupt recordings! For rare symptoms occurring weekly or monthly, providers prescribe an EVENT MONITOR (patient-activated or continuous memory loop recorder worn 14–30 days, or wireless patch/implantable loop recorder). Inpatient TELEMETRY transmits real-time continuous waveforms via radio waves to a central monitoring station.',
        examples: [
          'If a patient feels sudden palpitations while climbing stairs during Holter monitoring, they press the event button immediately and log the exact clock time, activity, and symptom in their diary.',
          'Creating small U-shaped strain-relief tape loops on each Holter lead wire prevents normal arm movement from tugging electrodes off the chest.',
          'When a patient reports brief dizziness only once every two weeks, a 30-day event or loop recorder captures far more diagnostic yield than a 24-hour Holter.',
        ],
        nonExamples: [
          'Telling a Holter patient to take quick hot showers as long as they dry the monitor box afterward (water ruins electrode adhesion and damages the recorder!).',
          'Advising a Holter patient to stay in bed all day so the tracing stays clean (normal routine activity is essential to provoke real-world symptoms!).',
        ],
        misconception: 'Patients frequently assume they should avoid normal exercise or keep the diary only when symptoms happen; Holter diaries must log routine activities, medications, and sleep times alongside symptoms so clinicians can correlate heart rate changes accurately.',
        dataRows: [
          ['Holter (24–48 hr)', 'Continuous recording; 5-lead torso + stress loops; detailed symptom diary', 'Allowing showers/baths or telling patients to avoid normal routines'],
          ['5-Lead Color Code', 'RA White · LA Black · RL Green · LL Red · Brown (V1) center chest', 'Reversing Red/Green lower torso leads or skipping skin abrasion'],
          ['Event / Telemetry', 'Event/Loop = 14–30d rare symptoms; Telemetry = inpatient continuous radio', 'Ordering a 24-hour Holter for symptoms occurring once per month'],
        ],
        retrieval: [
          'State four essential patient-education rules for wearing a 24-hour Holter monitor.',
          'Match all five AHA lead wire colors (White, Black, Red, Green, Brown) to their standard 5-lead chest positions.',
        ],
        transfer: 'Remember continuous 24–48 hr = Holter, intermittent 14–30 days = Event/Loop, inpatient wireless = Telemetry; enforce Dry Skin (no showers/baths), Normal Activity, Exact Diary + Event Button, and No Magnets/Electric Blankets.',
        check: {
          prompt: 'Which instruction is mandatory when teaching an outpatient how to care for a 24-hour Holter monitor at home?',
          choices: [
            'Avoid showering and magnets',
            'Remain resting quietly in bed',
            'Remove chest leads during sleep',
            'Use an electric warming blanket',
          ],
          answerIndex: 0,
          rationale: 'Holter patients must keep the recorder and electrodes completely dry (no showering, bathing, or swimming) and avoid magnets, metal detectors, or electric blankets that distort the tracing.',
        },
      },
      {
        heading: 'Exercise & Pharmacologic Stress Testing (Bruce Protocol, Target HR, Contraindications & Stop Criteria)',
        keyTerms: ['Bruce treadmill protocol', 'target heart rate 220 minus age', 'absolute contraindications', 'termination criteria ST elevation', 'pharmacologic adenosine regadenoson dobutamine'],
        content: 'Cardiac stress testing evaluates myocardial oxygen supply under controlled exertion to unmask coronary ischemia! The standard BRUCE PROTOCOL increases treadmill speed and incline grade every 3 MINUTES (Stage 1: 1.7 mph at 10% grade -> Stage 2: 2.5 mph at 12% -> Stage 3: 3.4 mph at 14% -> etc.), while a Modified Bruce begins at 0% grade for older or deconditioned patients. Calculate Age-Predicted Maximum Heart Rate as 220 − Age, and the standard submaximal TARGET HEART RATE as 85% of Maximum HR: (220 − Age) × 0.85! Before starting, confirm signed written informed consent, emergency crash cart/defibrillator readiness, torso-modified Mason-Likar limb placement (RA/LA on infraclavicular fossae, RL/LL on lower torso to eliminate arm/leg motion artifact), and baseline supine/standing vitals and EKG. Patients unable to walk safely undergo PHARMACOLOGIC stress testing using vasodilators (regadenoson, adenosine, dipyridamole—avoid caffeine 12–24 hours beforehand!) or inotropes (dobutamine). Know ABSOLUTE CONTRAINDICATIONS (never start test!): acute MI within 2 days, unstable angina, uncontrolled symptomatic arrhythmias, severe symptomatic aortic stenosis, acute myocarditis/pericarditis, acute PE/DVT, or aortic dissection. Know IMMEDIATE TERMINATION CRITERIA (stop test immediately and notify supervising provider!): ST-segment elevation >= 1 mm in leads without preexisting Q waves, drop in systolic BP > 10 mmHg below baseline accompanied by ischemia/symptoms, sustained ventricular tachycardia or severe arrhythmias, moderate-to-severe angina, ataxia/dizziness/cyanosis/pallor, technical inability to monitor EKG/BP, or patient request to stop!',
        examples: [
          'For a 60-year-old patient, Max HR = 220 − 60 = 160 bpm, and 85% Target HR = 160 × 0.85 = 136 bpm.',
          'During Stage 2 of a Bruce test, a patient’s SBP falls from 134 mmHg to 118 mmHg (>10 mmHg drop!) while reporting crushing chest pressure -> terminate the test immediately!',
          'Before an adenosine or regadenoson pharmacologic stress test, confirm the patient abstained from coffee, tea, soda, and chocolate because caffeine antagonizes adenosine receptors.',
        ],
        nonExamples: [
          'Continuing a treadmill test after the patient asks to stop because they have not yet reached 85% target heart rate.',
          'Placing limb electrodes on the wrists and ankles during treadmill running instead of the Mason-Likar torso configuration.',
        ],
        misconception: 'Trainees sometimes think a moderate rise in systolic BP during exercise is abnormal; systolic BP NORMALLY RISES during graded aerobic exercise—a DROP in systolic BP >10 mmHg signals failing left ventricular output and mandates immediate test termination!',
        dataRows: [
          ['Target HR & Bruce', 'Max HR = 220 − Age; Target = 85% × Max; Bruce increases every 3 min', 'Expecting systolic BP to drop during normal treadmill exertion'],
          ['Absolute Stop', 'ST elevation >=1 mm, SBP drop >10 mmHg w/ ischemia, sustained VT, angina, request', 'Pushing a patient past angina just to reach 85% target HR'],
          ['Pharm Stress Prep', 'Adenosine/Regadenoson/Dipyridamole (NO caffeine 12–24h); Dobutamine; Mason-Likar', 'Using standard wrist/ankle limb placement on a running treadmill'],
        ],
        retrieval: [
          'Calculate both the predicted maximum heart rate and 85% target heart rate for a 50-year-old stress test patient.',
          'List four immediate indications to terminate an exercise stress test before reaching target heart rate.',
        ],
        transfer: 'Verify written consent + crash cart + Mason-Likar torso leads before Stage 1, compute 0.85 × (220 − Age) accurately, and stop instantly for ST elevation, SBP drop >10 mmHg with ischemia, sustained VT, angina, or patient request.',
        check: {
          prompt: 'During Stage 2 of a Bruce treadmill protocol, which hemodynamic or EKG finding mandates immediate termination of the exercise stress test?',
          choices: [
            'Systolic BP drop over 10 mmHg',
            'Expected progressive rise in systolic pressure',
            'Heart rate reaching seventy percent maximum',
            'Mild perspiration during incline grade increase',
          ],
          answerIndex: 0,
          rationale: 'Systolic blood pressure should rise normally during graded exercise; a drop exceeding 10 mmHg below baseline (especially with ischemia or symptoms) signals severe left ventricular dysfunction requiring immediate test termination.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Systematic Rhythm Analysis, Sinus, Atrial, Junctional Rhythms & AV Heart Blocks',
    summary: 'Apply the 5-step rhythm interpretation method and heart-rate formulas, verify normal waveform intervals, and accurately classify sinus, atrial, junctional, and 1st-, 2nd-, and 3rd-degree AV heart block strips.',
    sections: [
      {
        heading: 'Systematic 5-Step Rhythm Analysis, Normal Intervals (PR/QRS/QT/ST/T/U) & Heart Rate Methods',
        keyTerms: ['5-step rhythm analysis', 'PR interval 0.12-0.20 s', 'QRS duration 0.06-0.10 s', 'QT and QTc interval', '300 1500 and 6-second methods'],
        content: 'Accurate rhythm interpretation requires following the disciplined 5-STEP SYSTEMATIC METHOD on every strip: (1) Determine Rhythm Regularity (measure R–R and P–P intervals with calipers—regular if variation <= 0.12 s / 3 small boxes); (2) Calculate Heart Rate; (3) Examine P Waves (upright in Lead II, smooth/rounded, identical shape, 1:1 before each QRS?); (4) Measure PR Interval (onset of P wave to onset of QRS—normal 0.12–0.20 s, or 3–5 small boxes, constant across beats?); and (5) Measure QRS Complex Duration (onset of Q or R to J-point end of S—normal 0.06–0.10 s, or 1.5–2.5 small boxes, narrow vs. wide >= 0.12 s!). Master all three Heart Rate Calculation Methods: for strictly REGULAR rhythms, use the 1500 Method (1500 / number of small boxes between consecutive R waves—MOST ACCURATE!) or the 300 Sequence/Large-Box Method (300 / large boxes: 300–150–100–75–60–50); for IRREGULAR rhythms (like Atrial Fibrillation), ALWAYS use the 6-Second Strip Method (count full R waves inside 30 large boxes and multiply by 10!). Know every waveform physiological correlate: P wave = atrial depolarization; PR segment = AV nodal delay; QRS = ventricular depolarization (hides atrial repolarization!); ST segment = early ventricular repolarization (normally isoelectric at J-point); T wave = ventricular repolarization; QT interval = total ventricular electrical systole (depolarization + repolarization; normally < half the R–R interval; corrected via Bazett QTc = QT / sqrt(RR), normally <= 0.44–0.46 s); and U wave = late Purkinje/mid-myocardial repolarization (prominent in hypokalemia!).',
        examples: [
          'Regular strip with 20 small boxes (4 large boxes) between R waves: 1500 / 20 = 75 bpm and 300 / 4 = 75 bpm.',
          'Irregular strip with 9 R waves inside a 6-second (30 large-box) interval: 9 × 10 = 90 bpm.',
          'Bazett QTc calculation: QT = 0.40 s and RR = 0.64 s -> QTc = 0.40 / sqrt(0.64) = 0.40 / 0.80 = 0.500 s (dangerously prolonged—high Torsades risk!).',
        ],
        nonExamples: [
          'Using the 1500 or 300 large-box method on an irregularly irregular Atrial Fibrillation strip (produces wildly inaccurate rates!).',
          'Measuring the PR interval from the END of the P wave instead of the ONSET of the P wave.',
        ],
        misconception: 'Many trainees measure PR interval from the peak or end of the P wave, or pick 300/large-boxes for irregular strips; PR ALWAYS starts at the beginning of the P wave to the start of the QRS, and irregular rhythms ALWAYS use the 6-second × 10 method.',
        dataRows: [
          ['Normal Intervals', 'PR: 0.12–0.20 s (3–5 sb) · QRS: 0.06–0.10 s (1.5–2.5 sb) · QT < 1/2 R–R', 'Measuring PR from the end of the P wave (that is the PR segment!)'],
          ['HR Calculation', 'Regular = 1500/small (exact) or 300/large · Irregular = 6-sec R-waves × 10', 'Applying 1500/small boxes to an irregular A-Fib tracing'],
          ['Waveform Physiology', 'P=atrial depol · QRS=vent depol · T=vent repol · U=hypokalemia clue', 'Thinking the P wave represents atrial repolarization (hidden in QRS)'],
        ],
        retrieval: [
          'What are the normal adult duration ranges in seconds and small boxes for the PR interval and the QRS complex?',
          'Which heart rate method is most accurate for regular rhythms, and which method must be used for irregular rhythms?',
        ],
        transfer: 'Run the 5 steps in strict order (Regularity -> Rate -> P -> PR -> QRS), pick 1500/small for exact regular rates and 6-sec × 10 for irregular strips, and verify PR 0.12–0.20 s / QRS 0.06–0.10 s automatically.',
        check: {
          prompt: 'Which heart rate calculation method is required to estimate ventricular rate reliably on an irregularly irregular atrial fibrillation rhythm strip?',
          choices: [
            'Six-second R-wave count times ten',
            'Divide 1500 by small boxes between beats',
            'Divide 300 by large boxes between peaks',
            'Count P waves across fifteen large boxes',
          ],
          answerIndex: 0,
          rationale: 'Because R–R intervals vary constantly in irregular rhythms such as atrial fibrillation, counting full QRS complexes across a 6-second (30-large-box) strip and multiplying by 10 provides the reliable average rate.',
        },
      },
      {
        heading: 'Sinus Rhythms (NSR, Sinus Bradycardia, Tachycardia, Arrhythmia, Arrest/Pause & Sick Sinus)',
        keyTerms: ['Normal Sinus Rhythm 60-100', 'Sinus Bradycardia under 60', 'Sinus Tachycardia over 100', 'respiratory Sinus Arrhythmia', 'Sinus Arrest and Sick Sinus Syndrome'],
        content: 'All sinus rhythms originate cleanly in the SA node, so they share identical upright, rounded P waves in Lead II, a constant normal PR interval (0.12–0.20 s), 1:1 P-to-QRS pairing, and a narrow normal QRS (0.06–0.10 s)—differing chiefly in rate or rhythm timing! NORMAL SINUS RHYTHM (NSR) runs regularly at 60–100 bpm. SINUS BRADYCARDIA runs regularly at < 60 bpm (common and benign in trained athletes or during sleep, or caused by beta-blockers, digoxin, vagal stimulation, or inferior MI; symptomatic hypotension/dizziness is treated by clinicians with atropine or pacing). SINUS TACHYCARDIA runs regularly at > 100 bpm (typically 101–150 bpm, driven by fever, pain, anxiety, hypoxia, anemia, dehydration, or caffeine—clinicians treat the underlying cause!). SINUS ARRHYTHMIA exhibits cyclical beat-to-beat R–R irregularity varying with respiration (heart rate speeds up during INSPIRATION and slows during EXPIRATION due to vagal tone shifts—common and benign in children and young adults!). SINUS ARREST (Sinus Pause) occurs when the SA node fails to discharge for one or more cycles, producing a prolonged flat pause where the resuming beat does NOT fall on the prior P–P multiple (unlike Sinus Exit Block, where the missed beat lands right on time!). SICK SINUS SYNDROME (Tachy-Brady Syndrome) reflects chronic SA nodal degeneration alternating between severe sinus bradycardia/pauses and bursts of rapid supraventricular tachycardia or atrial fibrillation.',
        examples: [
          'A marathon runner with a regular resting EKG showing upright P waves, PR 0.16 s, QRS 0.08 s, and HR 50 bpm (BP 118/72, asymptomatic) has benign Sinus Bradycardia.',
          'A febrile, dehydrated patient with regular upright P waves, PR 0.14 s, QRS 0.08 s, and HR 122 bpm has Sinus Tachycardia requiring investigation of fever/fluid status.',
          'A 16-year-old athlete whose R–R intervals shorten smoothly while inhaling and lengthen smoothly while exhaling (identical upright P waves, constant PR 0.16 s) has normal respiratory Sinus Arrhythmia.',
        ],
        nonExamples: [
          'Diagnosing Sinus Tachycardia on a regular narrow-complex strip at 190 bpm with hidden P waves (more likely SVT!).',
          'Treating asymptomatic athletic Sinus Bradycardia at 52 bpm as an acute cardiac arrest emergency.',
        ],
        misconception: 'Examinees often confuse Sinus Arrest with Sinus Exit Block; in Sinus Exit Block the pause equals an exact multiple of the underlying P–P interval so the sinus cadence stays on march, whereas in Sinus Arrest the SA node resets completely off-march.',
        dataRows: [
          ['NSR / Brady / Tachy', 'NSR 60–100 · Brady <60 · Tachy >100 (all upright P, PR 0.12–0.20, narrow QRS)', 'Calling any HR < 60 bpm an AV block when PR is constant 0.16 s'],
          ['Sinus Arrhythmia', 'Irregular R–R cycling with breathing (faster inhale, slower exhale)', 'Mistaking respiratory sinus arrhythmia for atrial fibrillation'],
          ['Arrest vs Sick Sinus', 'Sinus Arrest = off-march flat pause; Sick Sinus = alternating tachy-brady', 'Confusing Sinus Arrest with 2nd-degree AV block (no P wave during pause!)'],
        ],
        retrieval: [
          'How does heart rate change during inspiration versus expiration in respiratory Sinus Arrhythmia?',
          'What key ECG feature separates Sinus Arrest from a dropped beat in Second-Degree AV Block?',
        ],
        transfer: 'Verify the sinus signature first (identical upright P waves in Lead II, 1:1 QRS, constant PR 0.12–0.20 s), then classify cleanly by rate (<60 Brady, 60–100 NSR, >100 Tachy) or cadence (breathing cycle = Sinus Arrhythmia; missing P–QRS pause = Sinus Arrest).',
        check: {
          prompt: 'Which ECG strip pattern identifies respiratory sinus arrhythmia in an otherwise healthy young adult?',
          choices: [
            'Rate rises on inhalation',
            'Absent P waves with chaotic fibrillatory baseline',
            'Progressive PR lengthening until a dropped beat',
            'Constant heart rate fixed above 160 bpm',
          ],
          answerIndex: 0,
          rationale: 'In respiratory sinus arrhythmia, vagal modulation causes the SA node rate to accelerate slightly during inspiration and decelerate during expiration while preserving uniform upright P waves and constant PR intervals.',
        },
      },
      {
        heading: 'Atrial Arrhythmias (PACs, WAP, MAT, SVT, Atrial Flutter Sawtooth & Atrial Fibrillation)',
        keyTerms: ['Premature Atrial Contraction PAC', 'Wandering Atrial Pacemaker WAP', 'Multifocal Atrial Tachycardia MAT', 'Supraventricular Tachycardia SVT', 'Atrial Flutter sawtooth vs Atrial Fibrillation'],
        content: 'Atrial arrhythmias arise from irritable ectopic foci or reentrant circuits outside the SA node within the atrial myocardium, typically conducting through normal ventricles to yield narrow QRS complexes (0.06–0.10 s)! A PREMATURE ATRIAL CONTRACTION (PAC) fires early with an abnormally shaped (peaked, notched, or flattened) P wave followed usually by a narrow QRS and a non-compensatory pause. WANDERING ATRIAL PACEMAKER (WAP) features at least THREE distinct P-wave morphologies on the same strip at a rate <= 100 bpm (typically irregular), whereas MULTIFOCAL ATRIAL TACHYCARDIA (MAT) displays >= 3 distinct P-wave shapes at a rate > 100 bpm—strongly linked to severe COPD and hypoxia! SUPRAVENTRICULAR TACHYCARDIA (SVT / PSVT) produces an abrupt, strictly regular narrow-complex tachycardia typically at 150–250 bpm where P waves are buried inside preceding T waves (initial clinician interventions for stable SVT include vagal maneuvers or adenosine). ATRIAL FLUTTER stems from a single rapid macro-reentrant atrial loop firing at 250–350 bpm, drawing classic regular "SAWTOOTH" flutter (F) waves best seen in II, III, aVF, and V1 with fixed or variable AV conduction ratios (e.g., 4:1 ratio at 300 atrial bpm yields 75 ventricular bpm!). ATRIAL FIBRILLATION (A-Fib) involves chaotic micro-reentrant atrial firing (>350–600 impulses/min) characterized by TWO unmistakable hallmarks: NO discernible P waves (replaced by fine or coarse wavy fibrillatory baseline) AND an IRREGULARLY IRREGULAR ventricular R–R rhythm—loss of atrial kick cuts cardiac output by ~15%–25% and creates stasis clots risking ischemic stroke!',
        examples: [
          'A strip with classic sawtooth flutter waves at 300/min and 3 flutter waves for every QRS complex has Atrial Flutter with 3:1 conduction (ventricular rate = 100 bpm).',
          'A COPD patient with irregular rhythm at 118 bpm displaying four different P-wave shapes before narrow QRS complexes has Multifocal Atrial Tachycardia (MAT).',
          'Absence of P waves + wavy chaotic baseline + completely irregular R–R spacing = Atrial Fibrillation (use 6-second × 10 method for rate!).',
        ],
        nonExamples: [
          'Calling a strip with >= 3 distinct P-wave shapes at 120 bpm "Atrial Fibrillation" (A-Fib has NO P waves; MAT has >= 3 distinct P shapes!).',
          'Confusing Atrial Flutter regular sawtooth waves with chaotic A-Fib fibrillatory ripples.',
        ],
        misconception: 'Examinees frequently confuse WAP/MAT with Atrial Fibrillation because all three are irregular; check for P waves first—A-Fib has ZERO true P waves (chaotic baseline), whereas WAP (<=100 bpm) and MAT (>100 bpm) show >= 3 clear, differently shaped P waves!',
        dataRows: [
          ['WAP vs MAT', 'Both >= 3 distinct P-wave shapes; WAP <= 100 bpm · MAT > 100 bpm (COPD)', 'Calling MAT "Atrial Fibrillation" despite visible varying P waves'],
          ['Atrial Flutter', 'Regular sawtooth F-waves at 250–350 bpm; fixed (2:1, 4:1) or variable QRS', 'Missing 2:1 flutter waves hidden near T waves at HR 150 bpm'],
          ['Atrial Fibrillation', 'NO P waves + chaotic baseline + IRREGULARLY IRREGULAR R–R (stroke risk)', 'Using 1500/small-box formula to calculate irregular A-Fib rate'],
        ],
        retrieval: [
          'What single rate threshold distinguishes Wandering Atrial Pacemaker (WAP) from Multifocal Atrial Tachycardia (MAT)?',
          'Compare the two hallmark EKG features of Atrial Flutter versus Atrial Fibrillation.',
        ],
        transfer: 'Sort atrial strips cleanly by P-wave clue: 1 early odd P = PAC; >=3 distinct P shapes = WAP (<=100) or MAT (>100); rapid regular 150–250 buried P = SVT; sawtooth 250–350 = Flutter; NO P + irregularly irregular = A-Fib.',
        check: {
          prompt: 'Which two hallmark EKG features definitively identify Atrial Fibrillation on a rhythm strip?',
          choices: [
            'No P waves, irregular R-R',
            'Uniform sawtooth flutter waves at 300 bpm',
            'Three distinct P-wave shapes over 110 bpm',
            'Regular narrow complexes fixed at 180 bpm',
          ],
          answerIndex: 0,
          rationale: 'Atrial fibrillation eliminates coordinated atrial depolarization, leaving a chaotic wavy fibrillatory baseline with absent P waves and an irregularly irregular ventricular R–R rhythm.',
        },
      },
      {
        heading: 'Junctional Rhythms (PJC, Junctional Escape 40–60, Accelerated 60–100 & Junctional Tachycardia)',
        keyTerms: ['inverted retrograde P wave', 'short PR under 0.12 s', 'Junctional Escape 40-60 bpm', 'Accelerated Junctional 60-100', 'Junctional Tachycardia over 100'],
        content: 'When impulses originate in the AV junction (AV node and Bundle of His) instead of the SA node, depolarization travels normally down into the ventricles (producing a NARROW QRS 0.06–0.10 s) while simultaneously traveling BACKWARD (retrograde) up into the atria! This retrograde atrial depolarization creates the unmistakable junctional P-wave signature in Lead II: P waves are either (1) INVERTED immediately BEFORE the QRS with a SHORT PR interval (< 0.12 s), (2) ABSENT / BURIED completely inside the QRS complex (simultaneous atrial and ventricular activation), or (3) INVERTED immediately AFTER the QRS complex! Classify regular junctional rhythms strictly by their ventricular rate relative to the AV junction intrinsic rate of 40–60 bpm: a PREMATURE JUNCTIONAL COMPLEX (PJC) is a single early beat with an inverted/absent/after P wave and narrow QRS; JUNCTIONAL ESCAPE RHYTHM runs regularly at the intrinsic 40–60 bpm (acting as a protective backup when the SA node fails or slows); ACCELERATED JUNCTIONAL RHYTHM runs regularly at 60–100 bpm (often triggered by digoxin toxicity, inferior ischemia, or cardiac surgery); and JUNCTIONAL TACHYCARDIA runs regularly at > 100 bpm (typically 101–180 bpm). Always check Lead II polarity carefully so an inverted junctional P wave is never mistaken for an upright sinus P wave!',
        examples: [
          'Regular narrow-complex strip at 50 bpm with absent P waves = Junctional Escape Rhythm (intrinsic AV rate 40–60 bpm).',
          'Regular narrow-complex strip at 78 bpm with inverted P waves right before each QRS (PR = 0.08 s) = Accelerated Junctional Rhythm (60–100 bpm).',
          'Regular narrow-complex strip at 124 bpm with inverted P waves appearing right after each QRS = Junctional Tachycardia (>100 bpm).',
        ],
        nonExamples: [
          'Calling a regular 76 bpm rhythm with inverted P waves (PR 0.08 s) "Normal Sinus Rhythm" merely because the heart rate falls between 60 and 100 bpm!',
          'Expecting a wide QRS (>= 0.12 s) as a required defining feature of uncomplicated junctional rhythms.',
        ],
        misconception: 'Students often label an 80 bpm strip with absent or inverted P waves as "Normal Sinus Rhythm" or "Atrial Fibrillation"; remember A-Fib is IRREGULAR, whereas a REGULAR narrow-complex strip at 60–100 bpm with absent/inverted P waves is Accelerated Junctional Rhythm!',
        dataRows: [
          ['Junctional P Clue', 'Inverted BEFORE QRS (PR <0.12 s), BURIED in QRS, or inverted AFTER QRS', 'Missing inverted P waves and mislabeling strip as Normal Sinus'],
          ['Rate Tiers', 'Escape: 40–60 bpm · Accelerated: 60–100 bpm · Tachycardia: > 100 bpm', 'Calling a 75 bpm junctional strip "Junctional Escape" (escape is 40–60)'],
          ['QRS & Regularity', 'Regular R–R intervals with NARROW QRS (0.06–0.10 s) unless BBB present', 'Confusing regular absent-P junctional rhythm with irregular A-Fib'],
        ],
        retrieval: [
          'What are the three possible positions and polarities of the P wave in a junctional rhythm in Lead II?',
          'State the exact ventricular rate ranges for Junctional Escape, Accelerated Junctional, and Junctional Tachycardia.',
        ],
        transfer: 'Spot the retrograde P signature (inverted before with PR <0.12 s, hidden inside, or inverted after a narrow regular QRS), then apply the 40–60 / 60–100 / >100 rate ladder cleanly.',
        check: {
          prompt: 'A regular narrow-complex Lead II rhythm strip runs at 76 bpm with an inverted P wave preceding every QRS at a PR interval of 0.08 seconds. Which rhythm is present?',
          choices: [
            'Accelerated junctional rhythm',
            'Normal sinus rhythm at baseline',
            'Junctional escape backup rhythm',
            'Irregular atrial fibrillation pattern',
          ],
          answerIndex: 0,
          rationale: 'An inverted retrograde P wave with a short PR interval (<0.12 s) and regular narrow QRS identifies a junctional origin; because the rate (76 bpm) exceeds the 40–60 bpm escape rate up to 100 bpm, it is Accelerated Junctional Rhythm.',
        },
      },
      {
        heading: 'Atrioventricular (AV) Heart Blocks (1st-Degree, 2nd-Degree Type I/II & 3rd-Degree Complete)',
        keyTerms: ['First-Degree AV Block PR over 0.20', 'Mobitz I Wenckebach progressive PR', 'Mobitz II constant PR dropped QRS', 'Third-Degree Complete AV Dissociation', 'P-P and R-R independence'],
        content: 'Atrioventricular (AV) heart blocks reflect delayed or interrupted electrical conduction between the atria and ventricles across the AV node or His-Purkinje system—master all FOUR classic patterns cleanly! (1) FIRST-DEGREE AV BLOCK: every sinus P wave conducts 1:1 to a QRS, rhythm is regular, and the PR interval is CONSTANTLY PROLONGED > 0.20 s (more than 5 small boxes; no dropped beats!). (2) SECOND-DEGREE AV BLOCK TYPE I (Mobitz I / Wenckebach): the PR interval PROGRESSIVELY LENGTHENS beat by beat until one P wave is completely blocked (dropped QRS), followed by a shorter PR interval as the cycle repeats ("Longer, longer, longer, DROP—then you have a Wenckebach!"), creating irregular R–R intervals with grouped beating and usually narrow QRS complexes! (3) SECOND-DEGREE AV BLOCK TYPE II (Mobitz II): conducted beats maintain a STRICTLY CONSTANT PR interval (normal or prolonged), yet suddenly and unpredictably one or more P waves fail to produce a QRS ("If some P’s don’t get through, constant PR = Mobitz II!"). Because Mobitz II originates below the AV node (His-Purkinje), QRS complexes are often wide and it carries high risk of sudden progression to Complete Heart Block—requiring urgent clinician alert and pacing standby! (4) THIRD-DEGREE (COMPLETE) AV BLOCK: ZERO impulses cross from atria to ventricles, creating total AV DISSOCIATION! Atria beat regularly on their own (constant P–P interval, e.g., 75 bpm) while a slow junctional (40–60, narrow QRS) or ventricular (20–40, wide QRS) escape pacemaker drives the ventricles regularly on its own (constant R–R interval)—P waves march right through the strip with NO relationship to QRS complexes and wildly changing PR measurements!',
        examples: [
          'Regular strip at 72 bpm with 1:1 P-to-QRS and constant PR = 0.28 s (7 small boxes) = First-Degree AV Block.',
          'Strip showing PR intervals of 0.16 s -> 0.22 s -> 0.28 s -> lone P wave (dropped QRS) -> 0.16 s = Second-Degree Type I (Wenckebach).',
          'Strip with regular P–P rate 80 bpm, regular slow wide-QRS R–R rate 34 bpm, and completely random PR intervals = Third-Degree Complete Heart Block (emergent alert!).',
        ],
        nonExamples: [
          'Labeling Third-Degree AV Block as "Wenckebach" merely because PR intervals vary (in Wenckebach R–R is IRREGULAR and PR lengthens predictably before a drop; in 3rd-Degree R–R is REGULAR and P waves march completely independently!).',
          'Treating Mobitz II as benign like First-Degree AV Block (Mobitz II frequently deteriorates abruptly into complete block or asystole!).',
        ],
        misconception: 'The #1 AV block exam trap is confusing Mobitz I (irregular R–R, progressive PR lengthening) with 3rd-Degree Complete Block (regular P–P, regular slow R–R, zero P-QRS relationship); always check R–R regularity with calipers first!',
        dataRows: [
          ['1st-Degree AVB', 'Regular; 1:1 P:QRS; constant PR > 0.20 s; ZERO dropped beats', 'Thinking First-Degree AV Block drops occasional QRS complexes'],
          ['Mobitz I vs II', 'Type I: PR lengthens then drops (irreg R–R) · Type II: CONSTANT PR + drops!', 'Confusing Type I progressive PR with Type II constant PR'],
          ['3rd-Degree Complete', 'Total AV dissociation: regular P–P, regular slow R–R, random PR (emergency)', 'Mistaking random PR in complete block for Wenckebach'],
        ],
        retrieval: [
          'How do Mobitz Type I (Wenckebach) and Mobitz Type II differ in their PR intervals before a dropped QRS?',
          'How do calipers verify Third-Degree (Complete) AV Block on a rhythm strip?',
        ],
        transfer: 'Use the classic 4-line AV Block poem: Far from P = 1st Degree; Longer, longer, drop = Wenckebach (Type I); Constant PR + dropped QRS = Mobitz II (urgent!); P’s and Q’s don’t agree (regular P–P, regular slow R–R) = 3rd Degree!',
        check: {
          prompt: 'Which ECG feature distinguishes Second-Degree AV Block Type II (Mobitz II) from Second-Degree Type I (Wenckebach)?',
          choices: [
            'Constant PR before dropped QRS',
            'Progressive PR lengthening before each pause',
            'Complete dissociation between atrial and ventricular waves',
            'Every P wave conducting with prolonged PR',
          ],
          answerIndex: 0,
          rationale: 'In Mobitz Type II, every conducted beat maintains an identical, constant PR interval before non-conducted P waves abruptly fail to produce a QRS complex, whereas Mobitz Type I lengthens progressively.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Ventricular & Lethal Arrhythmias, Acute Coronary Syndromes, Pacemakers & Clinical Pharmacology',
    summary: 'Recognize ventricular ectopy and lethal arrest rhythms, localize myocardial ischemia/injury/infarction across contiguous lead territories, troubleshoot pacemaker malfunctions, identify drug/electrolyte EKG effects, and execute urgent escalation.',
    sections: [
      {
        heading: 'Ventricular Arrhythmias (Unifocal/Multifocal PVCs, Bigeminy, Couplets, R-on-T, IVR & AIVR)',
        keyTerms: ['Premature Ventricular Contraction PVC', 'unifocal vs multifocal PVC', 'bigeminy trigeminy couplets', 'R-on-T phenomenon', 'Idioventricular IVR and AIVR'],
        content: 'Ventricular arrhythmias originate from irritable ectopic sites or escape foci below the AV junction inside the ventricular myocardium. Because electrical spread bypasses the fast His-Purkinje highway and moves slowly cell-to-cell, ventricular beats produce WIDE, BIZARRE QRS COMPLEXES (>= 0.12 s, >= 3 small boxes), have NO preceding related P wave, and show a T wave deflecting in the OPPOSITE direction of the QRS (discordant ST–T)! A PREMATURE VENTRICULAR CONTRACTION (PVC) fires early and is usually followed by a full compensatory pause. Classify PVC patterns accurately: UNIFOCAL PVCs share identical shape (one irritable focus), whereas MULTIFOCAL PVCs display two or more distinct shapes (higher myocardial irritability/ischemia!). Grouped patterns include BIGEMINY (every 2nd beat is a PVC: normal–PVC–normal–PVC), TRIGEMINY (every 3rd beat is a PVC), COUPLETS (2 consecutive PVCs), and SALVOS/RUNS (3 or more consecutive PVCs at >100 bpm = Ventricular Tachycardia!). Watch acutely for the R-ON-T PHENOMENON—a PVC landing right on the vulnerable relative refractory downslope of the preceding T wave, which can instantly degenerate into lethal Ventricular Fibrillation! When supraventricular pacemakers fail, the ventricles fire an IDIOVENTRICULAR RHYTHM (IVR)—a regular wide-QRS escape rhythm with no P waves at the intrinsic Purkinje rate of 20–40 bpm (agonal rhythm if < 20 bpm)—whereas ACCELERATED IDIOVENTRICULAR RHYTHM (AIVR) runs regularly with wide QRS complexes at 40–100 bpm (commonly seen harmlessly as a reperfusion rhythm right after thrombolysis or PCI)!',
        examples: [
          'A rhythm strip alternating strictly Normal–PVC–Normal–PVC–Normal–PVC exhibits Ventricular Bigeminy.',
          'Three or more wide, bizarre ectopic beats occurring in a row at 165 bpm cross the threshold from PVCs into Ventricular Tachycardia.',
          'A regular wide-QRS rhythm (0.16 s) with no P waves at 32 bpm represents an Idioventricular Escape Rhythm.',
        ],
        nonExamples: [
          'Dismissing multifocal PVCs or an R-on-T PVC as completely benign during an acute myocardial infarction.',
          'Labeling a wide-QRS regular rhythm with no P waves at 72 bpm as "Ventricular Tachycardia" (40–100 bpm = Accelerated Idioventricular Rhythm; VT is > 100 bpm!).',
        ],
        misconception: 'Examinees often mix up Bigeminy (every 2nd beat is a PVC: 1 normal + 1 PVC) with Couplets (2 PVCs back-to-back); remember Bigeminy alternates with normal beats while Couplets pair two PVCs directly together.',
        dataRows: [
          ['PVC Hallmarks', 'Early, NO P wave, wide bizarre QRS (>=0.12 s), discordant T, full pause', 'Expecting a premature P wave before every PVC'],
          ['Dangerous PVCs', 'Multifocal, >6/min, Couplets, Runs (>=3 = VT), R-on-T (V-Fib trigger!)', 'Confusing alternating Bigeminy with consecutive Couplets'],
          ['IVR vs AIVR', 'IVR: wide QRS 20–40 bpm · AIVR: wide QRS 40–100 bpm (reperfusion)', 'Calling a 70 bpm wide-QRS escape rhythm Ventricular Tachycardia'],
        ],
        retrieval: [
          'List four classic waveform criteria that define a Premature Ventricular Contraction (PVC).',
          'Why does the R-on-T phenomenon require immediate clinician notification?',
        ],
        transfer: 'Spot wide bizarre QRS (>=0.12 s) with no preceding P wave -> check pattern (unifocal/multifocal/bigeminy/couplets/R-on-T) or escape rate (20–40 IVR, 40–100 AIVR, >100 VT).',
        check: {
          prompt: 'Which PVC pattern poses the highest immediate risk of degenerating directly into lethal ventricular fibrillation because it strikes during the vulnerable relative refractory period?',
          choices: [
            'R-on-T phenomenon',
            'Isolated unifocal single PVC',
            'Benign respiratory sinus pause',
            'Regular first-degree AV delay',
          ],
          answerIndex: 0,
          rationale: 'When a premature ventricular contraction falls directly onto the vulnerable downslope of the preceding T wave (relative refractory period), electrical dispersion can immediately trigger ventricular fibrillation.',
        },
      },
      {
        heading: 'Lethal & Life-Threatening Arrhythmias (VT, Torsades de Pointes, V-Fib, Asystole & PEA)',
        keyTerms: ['Monomorphic Ventricular Tachycardia', 'Torsades de Pointes polymorphic VT', 'Ventricular Fibrillation coarse fine', 'Asystole two-lead confirmation', 'Pulseless Electrical Activity PEA'],
        content: 'Immediate recognition of lethal arrhythmias saves lives—and ALWAYS assess the patient FIRST (check responsiveness and pulse!) before reacting solely to a monitor! VENTRICULAR TACHYCARDIA (VT) is defined as 3 or more consecutive wide, bizarre ventricular beats (>= 0.12 s) at a rate > 100 bpm (typically 150–250 bpm) with absent or dissociated P waves. MONOMORPHIC VT shows uniform wide QRS morphology, whereas POLYMORPHIC VT varies beat-to-beat; a distinct polymorphic subtype twisting smoothly around the isoelectric baseline like a ribbon is TORSADES DE POINTES ("twisting of the points"), classically precipitated by a PROLONGED QT/QTc interval or hypomagnesemia (treated clinically with IV magnesium sulfate and defibrillation if pulseless!). VENTRICULAR FIBRILLATION (V-Fib) shows completely chaotic, irregular, quivering undulations with ZERO recognizable P, QRS, or T waves—classified as coarse (tall amplitude) or fine (low amplitude); ventricles merely quiver with zero cardiac output, making V-Fib and pulseless VT immediately SHOCKABLE rhythms requiring high-quality CPR and rapid unsynchronized DEFIBRILLATION! ASYSTOLE ("flatline") reflects total absence of ventricular electrical activity—ALWAYS check the patient and CONFIRM true asystole in AT LEAST TWO DIFFERENT LEADS (and verify gain/wire connections!) to rule out a detached electrode or fine V-Fib! PULSELESS ELECTRICAL ACTIVITY (PEA) displays an organized electrical rhythm on the monitor (even sinus rhythm!), yet the patient is unresponsive with NO palpable pulse. Neither Asystole nor PEA is shockable—both require immediate CPR, emergency code activation, and treatment of reversible H’s and T’s!',
        examples: [
          'Before shouting "Asystole!" on a flat Lead II screen, immediately check the patient’s responsiveness/pulse, verify all electrode cables are attached, and confirm flatline in a second lead (e.g., Lead I or III).',
          'A strip displaying rapid wide QRS complexes twisting steadily up and down in ribbon-like spindles in a patient with QTc 0.56 s is Torsades de Pointes.',
          'Monitor shows organized sinus rhythm at 84 bpm, but the patient is apneic with no carotid pulse -> Pulseless Electrical Activity (PEA): activate emergency response and start CPR immediately (do NOT defibrillate!).',
        ],
        nonExamples: [
          'Attempting to defibrillate verified Asystole or Pulseless Electrical Activity (non-shockable rhythms!).',
          'Rushing to press defibrillator pads onto an awake, talking patient whose monitor displays "flatline" due to an unplugged lead cable.',
        ],
        misconception: 'Candidates sometimes think every cardiac arrest rhythm gets shocked; ONLY Ventricular Fibrillation (V-Fib) and Pulseless Ventricular Tachycardia (pVT) are shockable—Asystole and PEA are NON-SHOCKABLE and require immediate CPR and emergency code escalation!',
        dataRows: [
          ['Shockable Arrest', 'Ventricular Fibrillation (chaotic, no QRS) & Pulseless VT (>100 wide QRS)', 'Delaying emergency response or failing to check pulse first'],
          ['Torsades de Pointes', 'Polymorphic VT twisting around baseline; linked to prolonged QT / low Mg2+', 'Confusing Torsades with regular uniform monomorphic VT'],
          ['Asystole & PEA', 'NON-SHOCKABLE! Confirm Asystole in >=2 leads; PEA = organized strip, NO pulse', 'Shocking flatline Asystole or forgetting to verify lead attachment'],
        ],
        retrieval: [
          'Which two arrest rhythms are shockable, and which two arrest rhythms are non-shockable?',
          'What three verification steps must occur before confirming true Asystole?',
        ],
        transfer: 'Always treat the PATIENT first, separate Shockable (V-Fib / Pulseless VT) from Non-Shockable (Asystole / PEA), confirm flatline in >=2 leads + cable check, and link Torsades directly to prolonged QT.',
        check: {
          prompt: 'When a cardiac monitor suddenly displays a flat isoelectric line resembling asystole, what verification step must accompany assessing the patient and checking cable connections?',
          choices: [
            'Confirm in a second lead',
            'Deliver an immediate unsynchronized shock',
            'Increase paper speed to 50 mm/s',
            'Wait two minutes for escape beats',
          ],
          answerIndex: 0,
          rationale: 'True asystole must always be confirmed in at least two separate leads (alongside checking patient responsiveness, pulse, and electrode attachments) to rule out lead dislodgement or occult fine V-Fib.',
        },
      },
      {
        heading: 'Acute Coronary Syndromes (Ischemia, Injury ST Elevation, Infarction Q Waves & Contiguous Walls)',
        keyTerms: ['T-wave inversion ST depression ischemia', 'ST elevation acute injury STEMI', 'pathologic Q wave infarction', 'contiguous myocardial lead walls', 'reciprocal ST depression'],
        content: 'The 12-lead EKG is the cornerstone rapid triage tool for Acute Coronary Syndromes (ACS)—unstable angina, NSTEMI, and STEMI—following the classic "3 I’s" progression! (1) ISCHEMIA (reversible reduced oxygen supply) manifests as SYMMETRIC T-WAVE INVERSION or horizontal/downsloping ST-SEGMENT DEPRESSION (>= 0.5–1 mm below baseline). (2) INJURY (acute severe myocardial hypoxia/transmural occlusion—STEMI!) manifests as ST-SEGMENT ELEVATION measured at the J-point: clinically significant thresholds are >= 1 mm in at least TWO CONTIGUOUS limb or lateral/V4–V6 leads (and >= 2 mm in V2–V3 for men >= 40, >= 1.5 mm in V2–V3 for women)! (3) INFARCTION (necrosis/scar tissue) manifests as PATHOLOGIC Q WAVES—abnormally wide (>= 0.04 s, >= 1 small box) AND/OR deep (>= 25%–33% of the accompanying R wave height)! Localize the injured myocardial wall and culprit coronary artery by memorizing the CONTIGUOUS LEAD GROUPS: INFERIOR wall = Leads II, III, aVF (Right Coronary Artery, RCA—watch for AV blocks and right-sided V4R involvement!); SEPTAL wall = V1, V2 (LAD); ANTERIOR wall = V3, V4 (LAD); HIGH LATERAL = I, aVL and LOW LATERAL = V5, V6 (Left Circumflex, LCX). Also recognize RECIPROCAL CHANGES—mirror-image ST depression appearing in electrically opposite leads (for instance, ST elevation in inferior II, III, aVF paired with reciprocal ST depression in high lateral I and aVL strongly confirms acute STEMI!). Whenever a CET observes acute ST-segment elevation, NEVER leave the patient unattended—flag the tracing STAT and alert the licensed provider immediately!',
        examples: [
          '2 mm ST-segment elevation in Leads II, III, and aVF with reciprocal ST depression in I and aVL localizes an acute Inferior STEMI (typically RCA occlusion).',
          '3 mm ST-segment elevation across V1, V2, V3, and V4 localizes an acute Anteroseptal STEMI supplied by the Left Anterior Descending (LAD) artery.',
          'A deep Q wave measuring 0.06 s wide and 40% of the R wave height in V5–V6 indicates pathologic lateral myocardial necrosis/infarction.',
        ],
        nonExamples: [
          'Confusing isolated J-point ST elevation in one single lead with true contiguous STEMI (requires >= 2 anatomically contiguous leads!).',
          'Sending a patient with acute chest pain and 3 mm ST elevation in V2–V4 back to the waiting room to await routine chart review.',
        ],
        misconception: 'Examinees frequently swap the 3 I’s or forget Inferior vs. Lateral lead groups; lock in the mnemonic: Ischemia = Inverted T / Depressed ST, Injury = Elevated ST (J-point), Infarction = Pathologic Q wave; and "I See All Leads" (Inferior II/III/aVF, Septal V1–V2, Anterior V3–V4, Lateral I/aVL/V5–V6)!',
        dataRows: [
          ['The 3 I’s', 'Ischemia (T inv / ST depr) · Injury (ST elev >=1–2 mm) · Infarction (Path Q)', 'Calling T-wave inversion acute transmural injury or necrosis'],
          ['Contiguous Walls', 'Inferior: II,III,aVF (RCA) · Septal: V1–V2 · Anterior: V3–V4 (LAD) · Lateral: I,aVL,V5–V6 (LCX)', 'Assigning II, III, aVF to the anterior wall instead of inferior'],
          ['Pathologic Q & Recip', 'Path Q: >=0.04 s wide OR >=25–33% R height · Reciprocal: opposite ST depr', 'Ignoring reciprocal ST depression in I/aVL during inferior STEMI'],
        ],
        retrieval: [
          'Match Ischemia, Injury, and Infarction to their classic 12-lead EKG waveform findings.',
          'Name the exact contiguous leads and primary culprit coronary artery for Inferior, Anterior, and Lateral STEMIs.',
        ],
        transfer: 'Remember "I See All Leads" (Inferior II/III/aVF -> RCA; Septal V1–V2 & Anterior V3–V4 -> LAD; Lateral I/aVL/V5–V6 -> LCX), verify >=2 contiguous leads, and escalate acute ST elevation STAT without leaving the patient.',
        check: {
          prompt: 'ST-segment elevation of 2.5 mm appearing across contiguous leads II, III, and aVF with reciprocal ST depression in lead aVL localizes acute injury to which myocardial wall?',
          choices: [
            'Inferior wall (RCA)',
            'Anterior septal wall (proximal LAD)',
            'High lateral wall (circumflex branch)',
            'Isolated right atrial appendage wall',
          ],
          answerIndex: 0,
          rationale: 'Leads II, III, and aVF view the inferior surface of the heart (most commonly perfused by the right coronary artery), and reciprocal ST depression in high lateral leads I and aVL reinforces acute inferior STEMI.',
        },
      },
      {
        heading: 'Cardiac Pacemakers & ICDs (Single/Dual-Chamber Spikes, Failure to Pace, Capture & Sense)',
        keyTerms: ['pacemaker pacing spike', 'atrial ventricular AV sequential', 'failure to pace', 'failure to capture', 'failure to sense undersensing oversensing'],
        content: 'Permanent and temporary cardiac pacemakers deliver narrow vertical electrical SPIKES on the EKG to stimulate myocardial depolarization when native conduction fails, while Implantable Cardioverter-Defibrillators (ICDs) monitor continuously to deliver anti-tachycardia pacing or defibrillation shocks for VT/V-Fib! Identify pacing modes by where the sharp vertical spike lands: ATRIAL PACING shows a spike followed immediately by a P wave (and normal narrow QRS); VENTRICULAR PACING shows a spike followed immediately by a WIDE, BIZARRE QRS complex (because the lead stimulates ventricular muscle directly, bypassing normal His-Purkinje fibers!); and DUAL-CHAMBER (AV SEQUENTIAL) PACING displays TWO spikes per cycle—one triggering a P wave and a second triggering a wide QRS! Demand pacemakers sense intrinsic beats and fire ONLY when the native rate drops below the preset limit. Master all THREE classic pacemaker malfunctions: (1) FAILURE TO PACE (Loss of Output)—no pacemaker spike appears at all even though the patient’s native heart rate drops below the preset rate (causes: depleted battery, fractured lead, loose connection, or oversensing); (2) FAILURE TO CAPTURE—a sharp pacemaker spike appears on schedule, YET NO P wave or QRS depolarization follows the spike (causes: lead dislodgement, insufficient mA output energy, fibrosis, or myocardial infarction at lead tip!); and (3) FAILURE TO SENSE (Undersensing)—the pacemaker fails to detect the patient’s own native QRS beats and fires inappropriate spikes right on top of native complexes or vulnerable T waves (risking R-on-T V-Fib!). Conversely, OVERSENSING occurs when the device mistakes T waves or skeletal muscle artifact for native QRS beats and wrongly inhibits needed pacing!',
        examples: [
          'A sharp vertical pacemaker spike followed immediately by a wide QRS complex of 0.16 s demonstrates normal 100% ventricular capture.',
          'Three sharp pacing spikes visible on the strip at 70/min with flat baseline after each spike and zero following QRS complexes = Failure to Capture!',
          'Pacemaker spikes firing blindly right into the middle of a patient’s own native QRS complexes and T waves = Failure to Sense (Undersensing)—urgent clinician alert!',
        ],
        nonExamples: [
          'Assuming wide QRS complexes after a ventricular pacemaker spike indicate abnormal bundle branch block rather than normal ventricular pacing.',
          'Confusing Failure to Pace (missing spikes completely) with Failure to Capture (spikes present, no following QRS!).',
        ],
        misconception: 'The single most tested pacemaker distinction is Failure to Pace vs. Failure to Capture vs. Failure to Sense: NO spike when needed = Failure to Pace; SPIKE present with NO beat = Failure to Capture; SPIKE firing on top of native beats = Failure to Sense!',
        dataRows: [
          ['Normal Pacing', 'Atrial = spike+P · Ventricular = spike+wide QRS · Dual = 2 spikes (P & QRS)', 'Expecting narrow QRS complexes after right-ventricular pacing spikes'],
          ['Pace vs Capture', 'Failure to Pace = NO spike when rate low · Failure to Capture = spike, NO beat', 'Swapping missing spikes with uncaptured spikes'],
          ['Sensing Errors', 'Undersensing = fires onto native beats/T waves · Oversensing = wrongly inhibits', 'Ignoring undersensing spikes landing dangerously close to T waves'],
        ],
        retrieval: [
          'Why does a properly functioning ventricular pacemaker produce a wide QRS complex rather than a narrow QRS?',
          'Contrast the exact EKG strip appearance of Failure to Pace, Failure to Capture, and Failure to Sense.',
        ],
        transfer: 'Run the 3-question pacemaker check: (1) Is a spike there when rate drops? (No = Failure to Pace); (2) Does a waveform follow every spike? (No = Failure to Capture); (3) Does the pacer stay out of native beats/T waves? (No = Failure to Sense!).',
        check: {
          prompt: 'An EKG strip shows regular sharp vertical pacemaker spikes occurring at 70 per minute, yet no QRS complexes appear after several of those spikes. Which malfunction is present?',
          choices: [
            'Failure to capture',
            'Complete failure to pace output',
            'Inappropriate pacemaker undersensing',
            'Normal dual-chamber AV sequential pacing',
          ],
          answerIndex: 0,
          rationale: 'When electrical pacing spikes appear on the tracing without triggering subsequent myocardial depolarization (no P wave or QRS complex following the spike), the malfunction is Failure to Capture.',
        },
      },
      {
        heading: 'Cardiac Medications (Digoxin, Beta/CCB, QT Drugs), Electrolytes (K+) & Emergency Escalation',
        keyTerms: ['digoxin scooped ST segment', 'beta-blocker and CCB bradycardia', 'QT-prolonging antiarrhythmics', 'hyperkalemia peaked T wide QRS', 'hypokalemia U wave flattened T'],
        content: 'Cardiac medications and serum electrolyte derangements leave unmistakable footprints on the 12-lead EKG—and knowing them helps CETs spot impending toxicity and escalate emergencies safely! DIGOXIN (cardiac glycoside strengthening contractility while slowing AV conduction) produces classic therapeutic "scooped" or "Salvador Dali mustache" ST-segment sagging with flattened T waves and shortened QT; DIGOXIN TOXICITY triggers severe bradycardia, accelerated junctional rhythms, AV blocks, or multifocal PVCs! BETA-BLOCKERS (metoprolol, atenolol) and NON-DIHYDROPYRIDINE CALCIUM CHANNEL BLOCKERS (diltiazem, verapamil) slow SA automaticity and AV conduction, causing sinus bradycardia and prolonged PR intervals / AV block. CLASS IA & CLASS III ANTIARRHYTHMICS (amiodarone, sotalol, procainamide, quinidine) and certain antibiotics/antipsychotics PROLONG THE QT/QTc INTERVAL, predisposing directly to Torsades de Pointes! Master the potassium (K+) mirror pair: HYPERKALEMIA (high serum K+, > 5.0–5.5 mEq/L) progresses stepwise from TALL, NARROW, TENTED ("PEAKED") T WAVES -> prolonged PR and flattened/absent P waves -> WIDENED QRS COMPLEX -> lethal SINE-WAVE pattern and cardiac arrest! HYPOKALEMIA (low serum K+, < 3.5 mEq/L) creates FLATTENED OR INVERTED T WAVES, ST depression, and PROMINENT U WAVES following the T wave (also risking ventricular ectopy and Torsades!). Hypercalcemia shortens the QT interval, whereas hypocalcemia prolongs the QT interval. Whenever a CET encounters acute ST elevation, lethal arrhythmias, critical hyperkalemia sine-waves, or symptomatic distress (chest pain, diaphoresis, syncope, severe dyspnea), NEVER leave the patient alone: call for immediate clinician assistance/code team, keep electrodes attached for continuous monitoring, print and hand the annotated tracing straight to the provider, and document exact time, patient symptoms, vital signs, and person notified objectively in the chart!',
        examples: [
          'A renal dialysis patient whose EKG shows tall, narrow, tented peaked T waves across V2–V5 and a widened QRS of 0.14 s exhibits urgent Hyperkalemia requiring immediate provider alert!',
          'A patient on loop diuretics (furosemide) displaying flattened T waves plus prominent positive U waves in V2–V4 shows classic Hypokalemia.',
          'Concave, downward-scooped ST-segment depression in a patient taking digoxin for atrial fibrillation reflects classic digoxin effect rather than acute STEMI.',
        ],
        nonExamples: [
          'Leaving a diaphoretic patient with chest pain and 3 mm ST elevation alone in the exam room while walking down the hall to find the physician.',
          'Confusing tall peaked T waves (Hyperkalemia) with prominent U waves (Hypokalemia).',
        ],
        misconception: 'Examinees constantly reverse Hyperkalemia and Hypokalemia EKG changes; use the visual hook "High K+ = High tented peaked T waves (pushing T up like a tent!); Low K+ = Low flat T waves + U wave ("No Pot, No T, but a big U!")."',
        dataRows: [
          ['Hyperkalemia (>5.0)', 'Tall narrow PEAKED T waves -> flat P -> WIDE QRS -> sine wave (arrest!)', 'Confusing peaked hyperkalemic T waves with hypokalemic U waves'],
          ['Hypokalemia (<3.5)', 'Flattened/inverted T waves + ST depression + prominent U WAVES', 'Thinking hypokalemia shortens the QT interval'],
          ['Cardiac Drugs & Escalation', 'Digoxin=scooped ST · Beta/CCB=brady/AVB · Amio/Sotalol=long QT; NEVER leave pt!', 'Walking away from an unstable patient to deliver a STAT printout'],
        ],
        retrieval: [
          'Describe the classic EKG waveform differences between Hyperkalemia and Hypokalemia.',
          'What four immediate escalation and documentation actions must a CET take upon spotting acute STEMI or VT?',
        ],
        transfer: 'Anchor K+ opposites (High K+ = tented peaked T & wide QRS; Low K+ = flat T & prominent U), link Digoxin to scooped ST and Class III drugs to long QT, and NEVER leave an unstable or STEMI patient unattended!',
        check: {
          prompt: 'Which progressive EKG waveform pattern alerts clinicians to dangerous serum hyperkalemia in a patient with acute kidney injury?',
          choices: [
            'Peaked T waves, wide QRS',
            'Flattened T waves with prominent U waves',
            'Downward scooped ST sagging with short QT',
            'Regular sawtooth atrial waves at 300 bpm',
          ],
          answerIndex: 0,
          rationale: 'Elevated extracellular potassium (hyperkalemia) produces tall, narrow, tented peaked T waves followed by P-wave flattening, PR prolongation, progressive QRS widening, and a lethal sine-wave pattern.',
        },
      },
    ],
  },
];

function buildNhaCetDiagrams() {
  return [
    {
      id: 'cet-diag-01-conduction-calibration',
      title: 'Cardiac Conduction Hierarchy (SA/AV/Purkinje) & EKG Grid Calibration',
      chapterId: 'cet-ch-01',
      unitId: 'cet-d1-safety-anatomy-prep',
      caption: 'Visual reference linking intrinsic pacemaker rates (SA 60–100, AV 40–60, Purkinje 20–40 bpm) with standard 25 mm/s and 10 mm/mV EKG paper box measurements.',
      altText: 'Diagram summarizing the cardiac conduction pathway from the SA node at 60 to 100 bpm through the AV junction at 40 to 60 bpm and Purkinje fibers at 20 to 40 bpm, paired with standard 25 mm/s time boxes (0.04 s small, 0.20 s large) and 10 mm/mV calibration mark dimensions.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Cardiac Conduction Hierarchy and EKG Calibration"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Cardiac Conduction Hierarchy &amp; Standard EKG Calibration</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Intrinsic Pacemaker Ladder</text><text x="187" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">1. SA Node (Primary): 60–100 bpm</text><text x="187" y="128" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">2. AV Junction (Backup): 40–60 bpm</text><text x="187" y="154" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">3. Bundle of His -&gt; L/R Bundle Branches</text><text x="187" y="180" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">4. Purkinje Fibers (Escape): 20–40 bpm</text><text x="187" y="212" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">S1 = AV Valve Closure · S2 = Semilunar Closure</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Standard EKG Grid (25 mm/s · 10 mm/mV)</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Calibration Mark: 10 mm Tall x 5 mm Wide</text><text x="533" y="128" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Small Box (1 mm): 0.04 s · 0.1 mV</text><text x="533" y="154" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Large Box (5 mm): 0.20 s · 0.5 mV</text><text x="533" y="180" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">50 mm/s = 0.02 s/sb · 5 mm/mV = Half Gain</text><text x="533" y="212" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Skin Prep: 70% Alcohol -&gt; Dry -&gt; Gauze -&gt; Clip Hair</text></svg>',
    },
    {
      id: 'cet-diag-02-leads-artifacts-stress',
      title: '12-Lead Precordial Landmarks, Artifact Resolution & Stress Test Limits',
      chapterId: 'cet-ch-02',
      unitId: 'cet-d2-acquisition-leads-testing',
      caption: 'Visual acquisition guide mapping V1–V6 intercostal landmarks, modified leads, artifact troubleshooting, and Bruce stress testing target HR and stop triggers.',
      altText: 'Diagram detailing precordial electrode positions V1 through V6 across the fourth and fifth intercostal spaces, somatic versus wandering baseline versus 60-Hz AC artifacts, and stress test target heart rate and termination criteria.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="12-Lead Landmarks, Artifacts and Stress Testing"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">12-Lead Placement, Artifacts &amp; Stress Testing</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Precordial V1–V6 &amp; Modified Leads</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">V1: 4th ICS RSB · V2: 4th ICS LSB</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">V3: Midway V2–V4 · V4: 5th ICS MCL</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">V5: 5th ICS AAL · V6: 5th ICS MAL</text><text x="187" y="176" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Dextrocardia: V1R–V6R · Posterior: V7–V9</text><text x="187" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">RA/LA Swap = Neg Lead I + Pos aVR (Normal V1–V6)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Artifacts, Holter &amp; Stress Testing</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Somatic = Jagged · Wandering = Drift · AC = Fuzz</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Holter: 24–48h · Diary · No Shower/Magnets</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Target HR = (220 - Age) x 85% · Bruce 3 min</text><text x="533" y="176" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">STOP: ST Elev, SBP Drop &gt;10, VT, Angina</text><text x="533" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Adenosine/Regadenoson Stress: No Caffeine 12–24h</text></svg>',
    },
    {
      id: 'cet-diag-03-intervals-supraventricular-avb',
      title: '5-Step Rhythm Analysis, Normal Intervals & AV Heart Block Decision Matrix',
      chapterId: 'cet-ch-03',
      unitId: 'cet-d3-waveforms-supraventricular',
      caption: 'Visual decision guide pairing PR/QRS/QT normal boundaries and heart-rate formulas with atrial, junctional, and 1st-, 2nd-, and 3rd-degree AV block signatures.',
      altText: 'Diagram listing normal PR interval 0.12 to 0.20 s, normal QRS 0.06 to 0.10 s, heart rate formulas (1500/small, 300/large, 6-second times 10), atrial flutter versus atrial fibrillation, junctional rate tiers, and all four AV heart block criteria.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Intervals, Supraventricular Rhythms and AV Blocks"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Normal Intervals, Supraventricular Rhythms &amp; AV Blocks</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Intervals, Rate &amp; Atrial/Junctional</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">PR: 0.12–0.20 s · QRS: 0.06–0.10 s</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Regular: 1500/sb or 300/lb · Irreg: 6-s x 10</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">A-Flutter: Sawtooth 250–350 · A-Fib: No P, Irreg</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">WAP &lt;=100 vs MAT &gt;100 (&gt;=3 P shapes)</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Junctional: Inv/Absent P · Esc 40–60 · Acc 60–100</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Atrioventricular (AV) Heart Blocks</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">1st-Degree: Constant PR &gt; 0.20 s (1:1)</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">2nd-Deg Type I: PR lengthens -&gt; Drop (Irreg)</text><text x="533" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">2nd-Deg Type II: CONSTANT PR -&gt; Drop!</text><text x="533" y="178" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#312e81">3rd-Degree: Total AV Dissociation</text><text x="533" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Regular P-P + Regular Slow R-R + Random PR</text></svg>',
    },
    {
      id: 'cet-diag-04-lethal-acs-pacers-electrolytes',
      title: 'Lethal Arrhythmias, ACS Contiguous Lead Walls, Pacemakers & K+ Patterns',
      chapterId: 'cet-ch-04',
      unitId: 'cet-d4-ventricular-ischemia-pacers',
      caption: 'Visual emergency matrix contrasting shockable versus non-shockable arrest strips, contiguous STEMI wall groups, pacemaker malfunctions, and hyper/hypokalemia.',
      altText: 'Diagram contrasting shockable V-Fib and pulseless VT with non-shockable Asystole and PEA, contiguous STEMI territories (Inferior II/III/aVF, Septal V1-V2, Anterior V3-V4, Lateral I/aVL/V5-V6), pacemaker failure modes, and potassium electrolyte waves.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Lethal Arrhythmias, ACS Walls, Pacemakers and Electrolytes"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Lethal Rhythms, ACS Lead Walls, Pacemakers &amp; Electrolytes</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Lethal Rhythms &amp; ACS Territories</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Shockable: V-Fib &amp; Pulseless VT / Torsades</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Non-Shockable: Asystole (2 Leads) &amp; PEA</text><text x="187" y="150" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Inferior: II, III, aVF (RCA) · Septal: V1–V2</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Anterior: V3–V4 (LAD) · Lateral: I, aVL, V5–V6</text><text x="187" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Ischemia=ST Depr · Injury=ST Elev · Infarct=Path Q</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Pacemakers, Drugs &amp; Electrolytes</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Fail to Pace: No Spike · Capture: Spike, No Beat</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Fail to Sense: Spike on Native QRS / T Wave</text><text x="533" y="150" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">High K+: Peaked T, Wide QRS · Low K+: U Wave</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Digoxin: Scooped ST · Class III: Prolonged QT</text><text x="533" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Critical Finding: Stay with Patient + Alert STAT!</text></svg>',
    },
  ];
}

module.exports = { NHA_CET_CHAPTER_SPECS, buildNhaCetDiagrams };
