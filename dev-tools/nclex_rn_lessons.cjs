#!/usr/bin/env node
'use strict';

// NCLEX-RN Next Generation (NGN) Foundation Pilot Native Chapters:
// 6 Chapters (24 rich navigable sections, 24 inline 4-choice KCs with 0 warningCodes and 0.0% tied-or-longer keys)
// plus 6 original accessible inline SVG clinical decision diagrams with ordered text equivalents.

const { NCLEX_CHAPTER_UNITS, chapterReferences } = require('./nclex_rn_blueprint.cjs');

const NCLEX_CHAPTER_SPECS = [
  {
    summary: 'Master RN clinical leadership, safe delegation across RN/LPN/UAP scopes, acute-vs-chronic prioritization using the NGN 6-step Clinical Judgment Measurement Model, informed consent and advance directives, ethical advocacy, and mass-casualty disaster triage.',
    objective: 'Apply NCSBN Management of Care standards to prioritize unstable clients, assign tasks within licensure scope, uphold legal and ethical client rights, and coordinate safe care transitions.',
    sections: [
      {
        heading: 'Delegation, Supervision, and Scope of Practice (RN vs LPN/VN vs UAP)',
        content: 'Registered nurses retain ultimate accountability for nursing judgment across all five rights of delegation: right task, right circumstance, right person, right direction/communication, and right supervision/evaluation. Use the EAT rule to reserve Evaluation, initial Assessment, Teaching, and unstable or IV-push clients strictly for the RN. Licensed Practical/Vocational Nurses (LPN/VN) manage stable clients with predictable outcomes, administer oral/IM/subcutaneous medications, reinforce established RN teaching, perform sterile wound dressings, and collect focused data. Unlicensed Assistive Personnel (UAP) perform standardized, non-invasive hygiene, ambulation, intake/output measurement, and routine vital signs on stable clients only.',
        keyTerms: ['Five Rights of Delegation', 'RN Scope (EAT Rule)', 'LPN/VN Stable Care', 'UAP Non-Invasive Tasks', 'RN Accountability'],
        examples: [
          'Assign UAP to obtain routine morning vital signs and strict oral intake/output on a stable client awaiting discharge.',
          'Assign LPN/VN to administer scheduled oral antihypertensives, perform a stable stage-2 dressing change, and reinforce prior inhaler teaching.',
          'Retain RN ownership for initial admission assessments, blood product initiation, IV push opioids, discharge teaching, and newly unstable clients.',
        ],
        nonExamples: [
          'Delegating initial dysphagia screening or first post-operative ambulation after hip arthroplasty to UAP.',
          'Asking an LPN/VN to titrate continuous IV vasoactive infusions or independently develop the initial nursing care plan.',
        ],
        misconception: 'Assuming an experienced UAP or LPN/VN can perform initial admission assessments or IV-push medications because they have worked on the unit for years; state scope of practice is legally fixed regardless of experience.',
        dataRows: [
          ['Initial admission assessment & care plan', 'RN exclusive — requires clinical judgment and nursing diagnosis', 'Delegating initial intake vitals or history interpretation to LPN/UAP'],
          ['Stable client oral meds & sterile dressing', 'LPN/VN appropriate — predictable outcome with established plan', 'Assigning IV push meds, blood transfusion initiation, or unstable triage to LPN'],
          ['Hygiene, I&O, feeding stable clients', 'UAP appropriate — standardized, repetitive, non-invasive care', 'Having UAP feed a newly dysphagic stroke client or check first post-op vitals'],
        ],
        retrieval: [
          'Name all five rights of nursing delegation before handing off any bedside task.',
          'Which three categories of tasks stay strictly with the RN under the EAT rule?',
          'When can an LPN/VN participate in client teaching without exceeding scope?',
        ],
        transfer: 'Before delegating on any NCLEX question, screen first for client stability: if a client shows new hypoxia, bleeding, chest pain, or confusion, the RN must assess directly.',
        check: {
          prompt: 'Which bedside task on a medical-surgical unit is safest to assign to an unlicensed assistive staff member?',
          choices: [
            'Recording routine morning temperatures for a stable discharge client',
            'Completing the initial swallowing evaluation for a newly admitted stroke survivor',
            'Reinforcing insulin injection site rotation instructions for a newly diagnosed teenager',
            'Monitoring the first fifteen minutes of a packed red blood cell transfusion',
          ],
          answerIndex: 0,
          rationale: 'Routine vital sign collection on a clinically stable client is a standardized, non-invasive duty appropriate for unlicensed assistive staff, whereas swallowing evaluations, client teaching, and blood transfusion initiation require licensed nursing judgment.',
        },
      },
      {
        heading: 'Clinical Prioritization (ABCs, Unstable vs Stable) and NGN Clinical Judgment',
        content: 'Next Generation NCLEX (NGN) prioritization relies on the six-step Clinical Judgment Measurement Model: Recognize Cues, Analyze Cues, Prioritize Hypotheses, Generate Solutions, Take Action, and Evaluate Outcomes. When deciding which client to assess first, immediately prioritize life-threatening airway, breathing, or circulation (ABC) compromise, followed by acute/unexpected changes over chronic/expected findings, unstable over stable physiology, and actual threats over potential risks. Always verify whether an assessment is still needed before intervening—unless immediate airway rescue or severe hemorrhage demands instantaneous action.',
        keyTerms: ['NGN CJMM Six Steps', 'ABC Priority Framework', 'Acute vs Chronic Change', 'Unstable vs Stable Cue', 'Assess Before Action'],
        examples: [
          'Evaluate a post-thyroidectomy client with sudden inspiratory stridor before a client requesting routine pain medication or discharge paperwork.',
          'Assess a client with new-onset unilateral calf swelling and pleuritic chest pain ahead of a COPD client with chronic baseline SpO2 of 90%.',
          'Apply the NGN cue-clustering sequence by pairing fever, tachycardia, lactate 4.2 mmol/L, and MAP 58 mmHg to recognize septic shock.',
        ],
        nonExamples: [
          'Prioritizing a chronic expected lab abnormality (e.g., stable creatinine 1.9 mg/dL in stage 3 CKD) ahead of acute new-onset tracheal deviation.',
          'Delaying emergency airway positioning to complete a comprehensive head-to-toe review when a client is actively choking or cyanotic.',
        ],
        misconception: 'Believing every NCLEX question requires assessment before intervention; when the prompt already provides complete critical cues (such as apnea, visible evisceration, or anaphylactic stridor), immediate life-saving action takes priority.',
        dataRows: [
          ['Airway / Breathing threat (stridor, SpO2 84%)', 'Priority 1 — immediate bedside evaluation and airway rescue', 'Choosing a lower-acuity circulation or comfort need first'],
          ['Unexpected acute change (new confusion, BP drop)', 'Priority 2 — signals decompensation requiring urgent RN action', 'Treating chronic expected COPD or CHF findings as higher urgency'],
          ['Expected stable finding or discharge need', 'Lower priority — address after acute physiological threats stabilize', 'Completing routine documentation before assessing an unstable patient'],
        ],
        retrieval: [
          'List the six sequential cognitive functions of the NGN Clinical Judgment Measurement Model.',
          'Why does acute post-thyroidectomy stridor outrank a chronic baseline SpO2 of 90% in COPD?',
          'When is direct physical intervention chosen over gathering additional assessment data?',
        ],
        transfer: 'Cluster abnormal vitals, mental status, and onset timing together; sudden change in airway, oxygenation, perfusion, or level of consciousness always claims the top slot.',
        check: {
          prompt: 'During shift handoff, four adults await evaluation. Which individual requires the registered nurse at the bedside immediately?',
          choices: [
            'A neck-surgery patient with high-pitched inspiratory noise',
            'A chronic lung-disease patient resting comfortably with baseline oxygen saturation of ninety percent',
            'A diabetic patient requesting printed meal-planning pamphlets before going home this afternoon',
            'A healed knee-replacement patient rating surgical-site soreness as four out of ten',
          ],
          answerIndex: 0,
          rationale: 'High-pitched inspiratory stridor after neck or thyroid surgery signals acute airway obstruction from hematoma or laryngeal edema, taking absolute priority over stable chronic baselines, routine teaching, or moderate expected pain.',
        },
      },
      {
        heading: 'Informed Consent, Advance Directives, Legal Rights, and HIPAA Confidentiality',
        content: 'Legally valid informed consent requires the performing healthcare provider—not the nurse—to disclose the procedure, benefits, risks, alternatives, and right to refuse in plain language (using a qualified medical interpreter when needed). The nurse acts strictly as a witness to the client\'s voluntary signature, confirms competence (awake, oriented, not impaired by recent sedatives/opioids), and notifies the provider immediately if the client still has unanswered clinical questions. Advance directives (living wills and durable healthcare power of attorney) guide end-of-life wishes; HIPAA permits sharing protected health information solely with staff directly involved in the client\'s care.',
        keyTerms: ['Provider Disclosure Duty', 'RN Witness Role', 'Living Will & HCPOA', 'HIPAA Minimum Necessary', 'Against Medical Advice'],
        examples: [
          'Pause consent signing and notify the surgeon when a client asks, "Will I be able to walk again after this spine surgery?"',
          'Use a certified medical interpreter rather than a bilingual family member when explaining surgical risks to a non-English-speaking client.',
          'Verify whether an emancipated minor or parent/legal guardian holds signature authority before elective pediatric procedures.',
        ],
        nonExamples: [
          'Explaining surgical complication rates yourself so the patient signs faster before the operating room calls.',
          'Looking up a hospitalized coworker\'s laboratory results in the EHR out of personal concern when you are not assigned to their care.',
        ],
        misconception: 'Thinking a client who has already signed the consent form cannot withdraw consent before anesthesia, or believing the nurse should answer surgical risk questions to save the surgeon a trip.',
        dataRows: [
          ['Client asks about surgical risks before signing', 'Stop signing and contact the performing provider to re-explain', 'Answering procedure risks yourself or pressuring signature'],
          ['Client received IV morphine 15 min before signing', 'Hold consent — opioid sedation impairs legal decision capacity', 'Having an impaired client sign while drowsy'],
          ['Non-assigned staff requests chart access', 'Decline politely — HIPAA limits access strictly to direct care team', 'Sharing verbal status updates in public elevators or hallways'],
        ],
        retrieval: [
          'Distinguish the performing provider\'s duty from the nurse\'s witnessing role in informed consent.',
          'What must the nurse do if a competent adult decides to leave Against Medical Advice (AMA)?',
          'Which family members are prohibited from acting as official medical interpreters for consent?',
        ],
        transfer: 'Whenever a legal-rights question involves sedation, unanswered procedure questions, or non-assigned EHR access, protect autonomy and halt the unsafe action immediately.',
        check: {
          prompt: 'Before signing surgical paperwork, an alert client asks what happens if the operation fails. What should the nurse do?',
          choices: [
            'Pause the form and summon the surgeon',
            'Explain the surgical complication percentages using an illustrated hospital brochure immediately',
            'Ask the client to sign now and discuss worries in the pre-operative holding bay',
            'Have the client spouse sign as surrogate while the client considers remaining uncertainties',
          ],
          answerIndex: 0,
          rationale: 'Disclosing procedural risks, alternatives, and potential failure outcomes is the legal responsibility of the performing provider; the nurse must halt signing and notify the surgeon rather than explaining risks independently or bypassing autonomy.',
        },
      },
      {
        heading: 'Ethics, Advocacy, Continuity of Care, Quality Improvement, and Disaster Triage',
        content: 'Core biomedical ethics principles anchor nursing advocacy: Autonomy (respecting self-determination), Beneficence (acting in the client\'s best interest), Nonmaleficence (doing no harm), Fidelity (keeping commitments), Veracity (telling the truth), and Justice (fair distribution of resources). During mass-casualty disasters, utilitarian START triage shifts focus to doing the greatest good for the greatest number: Red (Immediate—treatable airway/bleeding/shock), Yellow (Delayed—major stable fractures/burns), Green (Minor—walking wounded), and Black (Expectant—apneic after airway opening or pulseless). Root-cause analysis (RCA) fixes systemic workflow hazards rather than blaming individuals.',
        keyTerms: ['Autonomy & Beneficence', 'Nonmaleficence & Veracity', 'START Disaster Triage', 'SBAR Handoff Tool', 'Root-Cause Analysis'],
        examples: [
          'Tag a disaster victim with RR 34/min, capillary refill 4 seconds, and open femoral bleeding as Red (Immediate) for rapid stabilization.',
          'Tag an apneic mass-casualty victim who remains without spontaneous respirations after jaw-thrust airway repositioning as Black (Expectant).',
          'Use structured SBAR (Situation, Background, Assessment, Recommendation) when escalating sudden oliguria and hypotension to the on-call provider.',
        ],
        nonExamples: [
          'Spending 20 minutes performing single-rescuer CPR on a pulseless mass-casualty victim while salvageable Red-tag clients exsanguinate.',
          'Documenting in the client\'s medical chart that a hospital incident report was filed after a medication error.',
        ],
        misconception: 'Applying routine emergency-department triage (where cardiac arrest gets full code resources) to an overwhelmed mass-casualty disaster where START triage assigns apneic/pulseless casualties Black (Expectant).',
        dataRows: [
          ['START Red (Immediate)', 'Airway compromise, RR > 30, cap refill > 2 s, unable to follow commands', 'Tagging an ambulatory minor laceration victim as Red'],
          ['START Yellow (Delayed)', 'Serious stable injuries (open femur fracture) with normal RPM vitals', 'Moving an unstable hemorrhagic shock victim into Yellow'],
          ['START Black (Expectant)', 'Apneic after one airway reposition or pulseless in overwhelmed MCI', 'Diverting all rescuers to prolonged CPR during active MCI'],
        ],
        retrieval: [
          'Contrast Fidelity, Veracity, Nonmaleficence, and Autonomy with one bedside example each.',
          'What three vital cutoffs in START triage immediately classify an adult victim as Red?',
          'Why is an internal variance or incident report never referenced inside the client\'s EHR chart?',
        ],
        transfer: 'On mass-casualty items, check the RPM triad (Respirations > 30, Perfusion > 2 s, Mental status unable to follow commands): any single abnormal threshold triggers Red.',
        check: {
          prompt: 'During a mass-casualty train derailment, an adult cannot walk, breathes thirty-six times per minute, and has cool clammy skin. Which tag applies?',
          choices: [
            'Red immediate priority',
            'Yellow delayed priority because the casualty remains awake and speaking',
            'Green minor priority until full radiographic imaging confirms internal injuries',
            'Black expectant priority because rapid respirations indicate irreversible collapse',
          ],
          answerIndex: 0,
          rationale: 'Under START disaster triage, any non-ambulatory victim with a respiratory rate above 30 breaths/min or impaired perfusion is tagged Red (Immediate) because prompt stabilization can save their life.',
        },
      },
    ],
  },
  {
    summary: 'Prevent healthcare-associated infections and client injury by matching pathogens to Airborne, Droplet, and Contact precautions, following CDC PPE donning/doffing order, enforcing fall/seizure/restraint safeguards, executing RACE/PASS fire response, and preserving sterile fields.',
    objective: 'Implement CDC transmission-based precautions, patient-safety protections, emergency fire/hazmat protocols, and surgical asepsis to maintain a hazard-free clinical environment.',
    sections: [
      {
        heading: 'Transmission-Based Precautions (Airborne, Droplet, Contact) and PPE Order',
        content: 'Standard precautions apply to every client. Add Airborne precautions (negative-pressure AIIR room, fit-tested N95 respirator, door closed) for Measles, Tuberculosis, Varicella, and disseminated Herpes Zoster (MTV). Add Droplet precautions (private room, surgical mask within 3 feet) for Influenza, Pertussis, Mumps, Rubella, Meningococcal meningitis, and Diphtheria. Add Contact precautions (gown and gloves, dedicated equipment) for MRSA, VRE, RSV, Scabies, and Clostridioides difficile—remembering that C. difficile spores strictly require soap-and-water handwashing rather than alcohol hand rub. Don PPE in order: Gown -> Mask/N95 -> Goggles -> Gloves; doff dirty-to-clean: Gloves -> Goggles -> Gown -> Mask (remove N95 outside the closed room).',
        keyTerms: ['Airborne AIIR & N95', 'Droplet Surgical Mask', 'Contact & C. diff Soap', 'PPE Donning Sequence', 'PPE Doffing Sequence'],
        examples: [
          'Place a client with active pulmonary tuberculosis in a negative-pressure AIIR room and apply a surgical mask to the client only during essential transport.',
          'Wash hands vigorously with soap and water—not alcohol gel—after caring for a client with Clostridioides difficile watery diarrhea.',
          'Remove contaminated gloves first during PPE doffing to avoid touching eyewear, gown ties, or mask straps with soiled fingers.',
        ],
        nonExamples: [
          'Using alcohol-based hand sanitizer after emptying a bedpan for a C. difficile client or placing a measles client in a positive-pressure room.',
          'Removing an N95 respirator inside the airborne isolation room before closing the door.',
        ],
        misconception: 'Confusing positive-pressure protective isolation (used for severely neutropenic transplant clients) with negative-pressure AIIR rooms (used for active TB, measles, and varicella).',
        dataRows: [
          ['Airborne (TB, Measles, Varicella)', 'Negative-pressure AIIR, N95 respirator, closed door', 'Using positive pressure or plain surgical mask for staff'],
          ['Droplet (Flu, Pertussis, Meningitis)', 'Surgical mask within 3 ft, private room or cohort', 'Requiring an AIIR room when standard droplet suffices'],
          ['Contact + Spores (C. difficile, Norovirus)', 'Gown, gloves, dedicated gear, soap-and-water wash', 'Relying solely on alcohol hand rub against bacterial spores'],
        ],
        retrieval: [
          'Which three classic infectious conditions require Airborne negative-pressure AIIR rooms and N95 respirators?',
          'State the exact CDC order for donning and doffing four-piece PPE.',
          'Why does Clostridioides difficile require soap-and-water friction rather than alcohol gel?',
        ],
        transfer: 'Match pathogen droplet size first: tiny airborne nuclei need N95 + negative pressure; large respiratory droplets need a surgical mask; spore-forming stool pathogens mandate soap and water.',
        check: {
          prompt: 'Which hand-hygiene method and barrier combination is mandatory after emptying a bedpan for an adult infected with Clostridioides difficile?',
          choices: [
            'Gown, gloves, and soap-and-water washing',
            'Alcohol-based hand foam paired with a surgical facemask and shoe covers',
            'Negative-pressure airflow room paired with a fit-tested particulate respirator',
            'Sterile surgical gloves paired with sixty-percent isopropyl hand sanitizer',
          ],
          answerIndex: 0,
          rationale: 'Clostridioides difficile forms alcohol-resistant spores transmitted via contact; staff must wear gown and gloves and perform mechanical soap-and-water handwashing because alcohol rubs do not eliminate spores.',
        },
      },
      {
        heading: 'Fall Prevention, Safe Mobility, Restraint Alternatives, and Seizure Precautions',
        content: 'Proactive fall prevention combines Morse/Hendrich risk screening, low bed height with locked wheels, non-skid footwear, call light within reach, hourly rounding, and moving confused clients closer to the nurses\' station—never raising all four side rails, which acts as a physical restraint and increases climbing injuries. Physical or chemical restraints are strictly a last resort after least-restrictive alternatives fail; they require a time-limited provider order (never PRN), quick-release knots tied to the movable bed frame (never side rails), frequent circulation/skin checks, and timely face-to-face provider re-evaluation. During tonic-clonic seizures, ease the client to the floor, turn them side-lying to protect the airway, pad surroundings, time the seizure, and never insert anything into the mouth.',
        keyTerms: ['Four-Rail Restraint Hazard', 'Least-Restrictive Alternatives', 'Quick-Release Frame Tie', 'Side-Lying Seizure Airway', 'Walker/Cane Gait Safety'],
        examples: [
          'Relocate a wandering post-operative delirious client near the nurses\' station with a bed-exit alarm before ever considering limb restraints.',
          'Teach cane ambulation using the COAL rule: hold the Cane Opposite the Affected Leg, advancing the cane and weak leg together.',
          'Turn an actively seizing client into a lateral recovery position, loosen tight collar clothing, and note exact onset duration without restraining limbs.',
        ],
        nonExamples: [
          'Raising all four bed rails on a confused elderly client or tying wrist restraints to movable side rails with tight square knots.',
          'Forcing a padded tongue blade between clenched teeth during an active generalized tonic-clonic seizure.',
        ],
        misconception: 'Assuming four raised side rails keep confused clients safer, when in reality climbing over all four rails causes far more severe head trauma and legally constitutes an unauthorized restraint.',
        dataRows: [
          ['Restraint order & knot rule', 'Never PRN; quick-release knot tied to fixed/movable bed frame', 'Accepting a PRN restraint order or tying to side rails'],
          ['Active tonic-clonic seizure', 'Lateral position, protect head, time event, suction ready', 'Inserting oral objects or holding limbs rigidly still'],
          ['Stair climbing with crutches', 'Up with the Good leg first; Down with the Bad leg + crutches', 'Leading downstairs with the strong leg first'],
        ],
        retrieval: [
          'Why must restraint straps attach to the bed frame with a quick-release knot rather than the side rail?',
          'Recite the COAL rule for canes and the Up-Good / Down-Bad rule for stairs with crutches.',
          'List four immediate nursing actions when witnessing a generalized tonic-clonic seizure.',
        ],
        transfer: 'On safety items, immediately eliminate answers containing PRN restraints, four raised side rails, oral objects during seizures, or holding limbs down.',
        check: {
          prompt: 'When a hospitalized adult suddenly collapses with rhythmic full-body jerking and jaw clenching, which immediate action best protects the airway?',
          choices: [
            'Roll the person onto one side',
            'Insert a padded wooden tongue depressor gently between the molar teeth',
            'Hold both shoulders flat against the mattress until movements subside',
            'Leave the bedside immediately to obtain an intravenous lorazepam syringe',
          ],
          answerIndex: 0,
          rationale: 'Placing the person in a side-lying position allows saliva and secretions to drain and keeps the tongue from obstructing the posterior pharynx, whereas inserting oral objects, restraining limbs, or leaving the client causes severe harm.',
        },
      },
      {
        heading: 'Emergency Response (RACE/PASS Fire Safety), Hazmat, and Incident Reporting',
        content: 'Hospital fire response follows the strict RACE acronym: Rescue clients in immediate danger first, Alarm (activate pull station and announce code), Confine the fire by closing doors/windows and shutting off nearby medical oxygen valves only if safe, and Extinguish/Evacuate. Fire extinguisher operation follows PASS: Pull pin, Aim at the base of the flames, Squeeze handle, Sweep side to side. Chemical or chemotherapy spills require dedicated spill kits and eye-wash flushing before cleanup. Complete internal incident (variance) reports objectively for falls, medication errors, or equipment failures—keeping them confidential in risk management and never charting "incident report filed" inside the client\'s medical record.',
        keyTerms: ['RACE Fire Sequence', 'PASS Extinguisher Steps', 'Medical Oxygen Shutoff', 'Chemotherapy Spill Kit', 'Objective Incident Report'],
        examples: [
          'Move a bedbound client out of a smoking patient room (Rescue) before pulling the corridor fire alarm (Alarm) and closing doors (Confine).',
          'Aim a Class C carbon dioxide extinguisher directly at the base of an electrical monitor fire rather than the top of the smoke plume.',
          'Document strictly objective clinical facts (vital signs, client response, provider notified) in the EHR while submitting a separate confidential variance report.',
        ],
        nonExamples: [
          'Writing "Incident report completed because pharmacy delivered the wrong dose" inside the patient\'s permanent progress note.',
          'Attempting to extinguish a spreading hallway fire before evacuating clients from the adjoining room.',
        ],
        misconception: 'Thinking pulling the fire alarm comes before moving a client sitting right next to flames; Rescue ALWAYS precedes Alarm whenever a client is in direct immediate danger.',
        dataRows: [
          ['RACE Step 1 (Rescue)', 'Evacuate clients in direct proximity to flames/smoke first', 'Leaving a client in the burning room to fetch an extinguisher'],
          ['PASS Step 2 (Aim)', 'Point nozzle directly at the fuel base of the fire', 'Spraying extinguishing agent at the upper flame tips'],
          ['Medication error documentation', 'Chart client assessment/notification in EHR; separate QA report', 'Referencing the confidential incident report inside the EHR'],
        ],
        retrieval: [
          'Expand both RACE and PASS in strict sequential order.',
          'What belongs in the client\'s permanent EHR after a fall versus what belongs strictly in the variance report?',
          'Which extinguisher class is required for energized electrical bedside equipment?',
        ],
        transfer: 'In every emergency or error item, prioritize immediate physical client rescue first, factual clinical monitoring second, and confidential system-improvement reporting third.',
        check: {
          prompt: 'Smoke and sparks erupt from a wall outlet beside an oxygen-dependent patient bed. Which response must occur first?',
          choices: [
            'Evacuate the occupant into a safe zone',
            'Retrieve a carbon dioxide fire extinguisher from the central nursing corridor',
            'Pull the hallway red fire alarm handle and notify hospital security',
            'Close all adjacent unit corridor fire doors to isolate smoke spread',
          ],
          answerIndex: 0,
          rationale: 'Under the RACE emergency fire protocol, rescuing any client in immediate physical danger always precedes activating the alarm, confining smoke, or extinguishing flames.',
        },
      },
      {
        heading: 'Surgical Asepsis, Sterile Field Integrity, and Medical Device Safety',
        content: 'Surgical asepsis (sterile technique) eliminates all microorganisms including spores for invasive procedures such as urinary catheterization, central-line dressing changes, and sterile wound packing. Keep sterile objects strictly above waist level and in constant direct view; never turn your back, reach across a sterile field, or allow moisture strike-through (capillary action draws microbes upward). Consider the outer 1-inch (2.5 cm) border of every sterile drape contaminated, and open the farthest flap of a sterile wrap away from your body first. For electrical and radiation safety, inspect cords for fraying, use three-prong grounded outlets, and enforce Time, Distance, and Shielding (lead apron, dosimeter badge, private room) around sealed internal brachytherapy implants.',
        keyTerms: ['One-Inch Contaminated Border', 'Above-Waist Visibility', 'Moisture Strike-Through', 'Farthest-Flap Opening', 'Time-Distance-Shielding'],
        examples: [
          'Discard and replace a sterile catheterization kit immediately if sterile saline splashes across the paper drape, causing strike-through.',
          'Open the distal (top) flap of a sterile linen pack away from yourself first, then side flaps, and finally the nearest flap to avoid crossing arms over sterile space.',
          'Limit bedside nursing visits to 30 minutes per shift and keep long-handled forceps plus a lead container in the room for a dislodged brachytherapy seed.',
        ],
        nonExamples: [
          'Dropping sterile gauze onto the outer 1-inch margin of a sterile drape and still using it to pack a deep abdominal incision.',
          'Assigning a pregnant nurse or allowing children under 18 to visit inside the room of a client with an internal radiation implant.',
        ],
        misconception: 'Assuming a sterile surface remains usable if only a small corner gets damp from sterile saline; ANY moisture wetting through a non-impervious drape breaks sterility via capillary strike-through.',
        dataRows: [
          ['Outer 1-inch (2.5 cm) drape border', 'Always considered non-sterile — keep all instruments well inside', 'Resting sterile forceps along the very edge of the tray'],
          ['Sterile liquid spill on cloth drape', 'Immediate strike-through contamination — rebuild entire sterile field', 'Blotting the wet spot with sterile gauze and continuing'],
          ['Internal brachytherapy implant', 'Time (<=30 min), Distance (>=6 ft), Lead shielding; forceps if dislodged', 'Picking up a dislodged radioactive seed with gloved fingers'],
        ],
        retrieval: [
          'State the exact directional sequence for opening the four flaps of a sterile wrapped package.',
          'Why does spilling sterile saline onto a sterile paper drape contaminate the entire field?',
          'How do Time, Distance, and Shielding protect nurses caring for internal radiation clients?',
        ],
        transfer: 'Whenever an NCLEX sterile-field stem describes hands dropping below the waist, reaching across the field, turning away, or damp drapes, the field is contaminated and must be reset.',
        check: {
          prompt: 'While opening a sterile dressing tray, a sterile paper drape becomes damp from spilled irrigation saline. What action is mandatory?',
          choices: [
            'Replace the contaminated kit entirely',
            'Cover the damp corner with two dry sterile gauze squares before continuing',
            'Use only instruments positioned at least two inches away from the moist spot',
            'Proceed rapidly because the spilled irrigation solution itself was sterile',
          ],
          answerIndex: 0,
          rationale: 'Moisture saturating a permeable sterile drape draws microorganisms upward from the non-sterile tabletop by capillary strike-through, contaminating the field and requiring a completely new sterile setup.',
        },
      },
    ],
  },
  {
    summary: 'Promote safe maternal-newborn health and lifespan wellness across antepartum prenatal care, Naegele EDD math, intrapartum VEAL CHOP fetal monitoring, postpartum/Apgar assessment, Erikson/Piaget developmental milestones, and CDC immunizations and screenings.',
    objective: 'Apply obstetrical, neonatal, pediatric, geriatric, and preventive public health standards to recognize maternal-fetal complications early and deliver age-appropriate health promotion.',
    sections: [
      {
        heading: 'Antepartum Care, Naegele Rule, Prenatal Screening, and High-Risk Pregnancy',
        content: 'Calculate Estimated Date of Delivery (EDD) with Naegele\'s Rule: first day of Last Menstrual Period (LMP) minus 3 months, plus 7 days, plus 1 year. Track GTPAL (Gravida, Term >=37 wk, Preterm 20-36 wk, Abortions <20 wk, Living). Key prenatal screenings include gestational diabetes 1-hour glucose challenge at 24-28 weeks, Rho(D) immune globulin (RhoGAM) for Rh-negative mothers at 28 weeks and within 72 hours after delivering an Rh-positive infant, and Group B Streptococcus (GBS) rectovaginal swab at 36-37 weeks. Differentiate bright-red painless vaginal bleeding (Placenta Previa — strictly NO digital vaginal exam!) from painful dark-red bleeding with a rigid, board-like uterus (Abruptio Placentae). Monitor preeclampsia (BP >=140/90 with proteinuria or severe features like headache/visual changes/RUQ pain) and magnesium sulfate toxicity (loss of DTRs, RR <12, urine <30 mL/hr; antidote: calcium gluconate).',
        keyTerms: ['Naegele Rule EDD', 'GTPAL Obstetrical History', 'Placenta Previa vs Abruption', 'RhoGAM Timing', 'Magnesium Sulfate Toxicity'],
        examples: [
          'For an LMP of October 10, subtract 3 months (July 10) and add 7 days to compute an EDD of July 17 of the following year.',
          'Hold a digital cervical examination immediately when a 32-week pregnant client presents with painless bright-red vaginal bleeding.',
          'Stop the magnesium sulfate infusion and prepare IV calcium gluconate if deep tendon reflexes disappear and respiratory rate drops to 10/min.',
        ],
        nonExamples: [
          'Performing a routine sterile vaginal exam to check dilation on a third-trimester client with suspected placenta previa.',
          'Administering RhoGAM to an Rh-positive mother or waiting past 72 hours postpartum for an eligible Rh-negative mother.',
        ],
        misconception: 'Thinking magnesium sulfate is given primarily to lower blood pressure in severe preeclampsia; its primary clinical goal is seizure prophylaxis (preventing eclampsia), while labetalol, hydralazine, or nifedipine treat severe hypertension.',
        dataRows: [
          ['Placenta Previa', 'Painless bright-red bleeding, soft uterus — NO vaginal exam', 'Checking cervical dilation digitally and causing hemorrhage'],
          ['Abruptio Placentae', 'Painful dark-red bleeding, rigid board-like uterus, fetal distress', 'Waiting passively while concealed retroplacental bleeding worsens'],
          ['Magnesium Sulfate Toxicity', 'Absent DTRs, RR < 12/min, UOP < 30 mL/hr -> Calcium Gluconate', 'Continuing drip because BP remains mildly elevated'],
        ],
        retrieval: [
          'Calculate the EDD using Naegele\'s Rule for an LMP starting August 20.',
          'Contrast the uterine tone, pain, and vaginal-exam rule for placenta previa versus abruptio placentae.',
          'List three bedside clinical signs of magnesium sulfate toxicity and its exact reversal agent.',
        ],
        transfer: 'On maternal high-risk stems, remember two ironclad rules: painless third-trimester bleeding means zero vaginal exams, and magnesium sulfate always means monitoring DTRs, RR, and hourly urine output.',
        check: {
          prompt: 'A thirty-three-week pregnant patient arrives with painless bright-red vaginal bleeding and a soft nontender abdomen. Which nursing action is strictly contraindicated?',
          choices: [
            'Performing a digital cervical exam',
            'Placing an external electronic fetal heart rate monitor on the abdomen',
            'Inserting a large-bore peripheral intravenous catheter for fluid access',
            'Monitoring maternal blood pressure and pad saturation weights closely',
          ],
          answerIndex: 0,
          rationale: 'Painless bright-red third-trimester bleeding with a soft uterus strongly suggests placenta previa; any digital vaginal or cervical examination can tear placental vessels and trigger catastrophic hemorrhage.',
        },
      },
      {
        heading: 'Intrapartum Fetal Monitoring (VEAL CHOP), Postpartum Recovery, and Newborn Apgar',
        content: 'Interpret fetal heart rate tracings rapidly with VEAL CHOP: Variable decelerations -> Cord compression (reposition mother first, amnioinfusion); Early decelerations -> Head compression (benign, monitor); Accelerations -> Okay (reassuring); Late decelerations -> Placental insufficiency (LION: Left-lateral tilt, IV fluid bolus, Oxygen 8-10 L/min non-rebreather, Notify provider and STOP oxytocin!). Postpartum, assess BUBBLE-HE and manage a boggy, deviated uterus by massaging the fundus while supporting the lower uterine segment and having the client empty a full bladder. Score newborns at 1 and 5 minutes with Apgar (Appearance, Pulse, Grimace, Activity, Respirations; 0-2 each, max 10): 7-10 routine care, 4-6 moderate distress/stimulation, 0-3 immediate resuscitation. Administer erythromycin eye ointment and IM vitamin K (vastus lateralis) to prevent hemorrhagic disease.',
        keyTerms: ['VEAL CHOP Interpretation', 'Late Decel Oxytocin Stop', 'Fundal Massage & Bladder', 'Apgar Scoring (0-10)', 'Newborn Vitamin K'],
        examples: [
          'Turn off the oxytocin (Pitocin) infusion immediately, roll the laboring mother onto her left side, and give IV lactated Ringer bolus for recurrent late decelerations.',
          'Support the lower uterine segment and perform firm fundal massage when a 2-hour postpartum client has a boggy uterus displaced to the right, then prompt voiding.',
          'Calculate an Apgar score of 8 for a pink-body/blue-extremities newborn (1) with HR 132 (2), vigorous cry (2), active flexion (2), and brisk grimace (1->2).',
        ],
        nonExamples: [
          'Increasing oxytocin rate during recurrent late decelerations or uterine tachysystole (>5 contractions in 10 minutes).',
          'Massaging a displaced uterus aggressively without stabilizing the lower segment, risking uterine inversion.',
        ],
        misconception: 'Assuming variable decelerations require stopping labor for emergency cesarean before repositioning the mother; changing maternal position to relieve cord compression is always the immediate first nursing intervention.',
        dataRows: [
          ['Late Decelerations (Placental Insufficiency)', 'STOP oxytocin, left lateral tilt, IV bolus, O2, notify provider', 'Leaving oxytocin running while calling the provider first'],
          ['Boggy uterus shifted right of midline', 'Distended bladder blocking contraction -> assist voiding + massage', 'Ignoring bladder fullness while only documenting bleeding'],
          ['Newborn Apgar 0-10 (at 1 & 5 min)', 'HR >=100 (2), strong cry (2), active flexion (2), pink trunk/blue hands (1)', 'Giving 2 points for acrocyanosis instead of 1 point'],
        ],
        retrieval: [
          'Match all four letters of VEAL to CHOP and give the first nursing action for Late decelerations.',
          'What causes a postpartum fundus to feel boggy and displaced upward and to the right?',
          'Score all five Apgar criteria for a newborn with HR 118, slow weak cry, limp tone, grimace, and pale body.',
        ],
        transfer: 'For intrapartum distress, always check oxytocin first: stop uterine stimulants before doing anything else when late decelerations or tachysystole appear.',
        check: {
          prompt: 'A laboring woman receiving intravenous oxytocin develops recurrent fetal heart dips starting after each contraction peak. Which bedside action comes first?',
          choices: [
            'Stop the uterotonic infusion immediately',
            'Increase the maintenance infusion rate slightly to shorten active labor',
            'Document the tracing as benign head compression and reassess in thirty minutes',
            'Ask the patient to lie flat supine to improve abdominal transducer contact',
          ],
          answerIndex: 0,
          rationale: 'Decelerations beginning after contraction peaks are late decelerations signaling uteroplacental insufficiency; discontinuing oxytocin immediately reduces uterine hyperstimulation and restores placental blood flow.',
        },
      },
      {
        heading: 'Lifespan Developmental Milestones (Pediatric, Adolescent, and Older Adult Care)',
        content: 'Pediatric growth benchmarks anchor safe developmental screening: birth weight doubles by 5-6 months and triples by 12 months; posterior fontanel closes by 2-3 months and anterior fontanel by 12-18 months; infants roll back-to-front by 5-6 months, sit unsupported by 7-8 months, and walk independently around 12-15 months. Place infants strictly supine on a firm bare crib mattress to reduce Sudden Infant Death Syndrome (SIDS), use rear-facing car seats as long as height/weight limits allow (at least age 2), and avoid honey under 12 months (infant botulism). Map Erikson stages: Infancy Trust vs Mistrust, Toddler Autonomy vs Shame (parallel play, ritualism), Preschool Initiative vs Guilt (magical thinking), School-age Industry vs Inferiority, Adolescence Identity vs Role Confusion, Older Adult Integrity vs Despair (distinguish acute reversible Delirium from chronic progressive Dementia).',
        keyTerms: ['Birth Weight 2x/3x Rule', 'Back-to-Sleep SIDS', 'Erikson Lifespan Stages', 'Parallel vs Cooperative Play', 'Delirium vs Dementia'],
        examples: [
          'Confirm expected physical growth when a 6-month-old infant born at 3.4 kg now weighs 6.9 kg (doubled by 6 months).',
          'Reassure parents that a 2-year-old playing side-by-side with another toddler without sharing toys exhibits normal parallel play.',
          'Investigate an acute urinary tract infection, hypoxia, or anticholinergic medication first when an 82-year-old becomes abruptly disoriented overnight (delirium).',
        ],
        nonExamples: [
          'Feeding raw honey to soothe a 9-month-old infant\'s cough or placing crib bumpers and soft blankets around a sleeping newborn.',
          'Dismissing sudden acute confusion in an older hospitalized adult as normal aging or baseline Alzheimer dementia.',
        ],
        misconception: 'Assuming acute overnight confusion in an elderly client is simply progressive dementia; sudden fluctuating disorientation is Delirium—a medical emergency often driven by UTI, hypoxia, electrolyte shifts, or medications.',
        dataRows: [
          ['Infancy (0-12 mo) Safety & Growth', 'Weight 2x at 6 mo, 3x at 12 mo; supine bare crib; NO honey < 1 yr', 'Placing soft blankets or prone positioning for newborn sleep'],
          ['Toddler (1-3 yr) Erikson Autonomy', 'Parallel play, negativism ("no!"), offer simple 2-item choices', 'Forcing rigid sharing or expecting cooperative team rules'],
          ['Older Adult Delirium vs Dementia', 'Delirium = sudden, fluctuating, reversible (UTI, hypoxia, meds)', 'Assuming sudden nighttime agitation is expected dementia'],
        ],
        retrieval: [
          'At what ages should an infant\'s birth weight double and triple, and when do both fontanels close?',
          'How should a nurse communicate choices to a hospitalized 2-year-old navigating Autonomy vs Shame?',
          'Give three clinical features that separate acute Delirium from chronic Dementia.',
        ],
        transfer: 'On pediatric and geriatric questions, verify safety first (supine sleep, rear-facing seat, no honey < 12 mo) and always treat sudden geriatric confusion as reversible delirium until proven otherwise.',
        check: {
          prompt: 'An eighty-year-old who lived independently yesterday becomes abruptly agitated and disoriented to time after hip surgery. Which condition explains this presentation?',
          choices: [
            'Acute reversible delirium',
            'Gradual progressive Alzheimer-type cognitive decline',
            'Normal age-related memory slowing expected during hospitalization',
            'Chronic unresolved developmental grief over retirement',
          ],
          answerIndex: 0,
          rationale: 'Abrupt onset of fluctuating confusion and agitation over hours to days characterizes acute delirium—commonly triggered by hypoxia, infection, pain, or medications—rather than gradual chronic dementia or normal aging.',
        },
      },
      {
        heading: 'Immunizations, Preventive Cancer Screenings, and Risk-Reduction Teaching',
        content: 'Follow CDC immunization guidelines while distinguishing minor non-contraindications (mild afebrile URI, low-grade fever, current antibiotics) from true contraindications (prior anaphylaxis to a vaccine component, severe immunosuppression or pregnancy for live-attenuated vaccines such as MMR, Varicella, and live nasal influenza). Administer infant IM vaccines into the anterolateral thigh (vastus lateralis) rather than the dorsogluteal muscle. Teach evidence-based preventive screenings: colorectal cancer screening starting at age 45, cervical Pap cytology starting at age 21, annual lung CT for eligible heavy smoking histories, and hypertension/lipid/A1C screening. Apply teach-back ("Can you show me in your own words how you will take this medication?") at a plain-language literacy level to verify genuine comprehension.',
        keyTerms: ['Live-Attenuated Contraindications', 'Vastus Lateralis Infant Site', 'Preventive Screening Ages', 'Teach-Back Verification', 'Primary vs Secondary Prevention'],
        examples: [
          'Proceed with routine childhood DTaP and IPV immunizations when a 4-month-old has a mild runny nose and temperature of 37.4 C (99.3 F).',
          'Defer live-attenuated MMR and Varicella vaccines during pregnancy and administer them postpartum before hospital discharge for rubella-nonimmune mothers.',
          'Classify childhood vaccination as Primary prevention, mammography/colonoscopy as Secondary prevention, and cardiac rehabilitation after MI as Tertiary prevention.',
        ],
        nonExamples: [
          'Giving live-attenuated MMR vaccine to a pregnant client or a child receiving high-dose chemotherapy.',
          'Using the dorsogluteal site for infant injections (risk of sciatic nerve injury) or ending discharge education with "Do you have any questions?"',
        ],
        misconception: 'Withholding routine vaccinations because an infant has a mild cold, low-grade fever, or is taking oral antibiotics for a healing ear infection—none of these are true contraindications.',
        dataRows: [
          ['Live-attenuated (MMR, Varicella)', 'Contraindicated in pregnancy and severe immunosuppression', 'Administering MMR during active pregnancy'],
          ['Mild URI or low-grade fever', 'NOT a contraindication — administer scheduled vaccines on time', 'Delaying immunizations unnecessarily for minor sniffles'],
          ['Teach-Back health literacy method', 'Ask client to explain or demonstrate the care step in own words', 'Asking yes/no "Do you understand?" and assuming mastery'],
        ],
        retrieval: [
          'Name two true contraindications to live-attenuated vaccines like MMR and Varicella.',
          'Distinguish Primary, Secondary, and Tertiary prevention using cardiovascular disease examples.',
          'Why is the vastus lateralis preferred over the deltoid or dorsogluteal site in infants?',
        ],
        transfer: 'When evaluating client education choices, select open-ended teach-back or return demonstration over closed yes/no questions or handing over unread pamphlets.',
        check: {
          prompt: 'Which patient must avoid receiving a live-attenuated measles-mumps-rubella immunization during a clinic visit today?',
          choices: [
            'A ten-week pregnant adult',
            'A healthy toddler recovering from a mild runny nose without fever',
            'A five-year-old finishing oral amoxicillin for a resolving ear infection',
            'A newborn whose older sibling experienced mild redness after vaccination',
          ],
          answerIndex: 0,
          rationale: 'Live-attenuated vaccines such as MMR and Varicella are contraindicated during pregnancy and severe immunosuppression due to theoretical fetal or disseminated viral risk, whereas mild afebrile illness or antibiotic therapy are not contraindications.',
        },
      },
    ],
  },
  {
    summary: 'Deliver compassionate, legally safe psychiatric and behavioral care across therapeutic communication, suicide and crisis intervention, abuse reporting, alcohol/opioid withdrawal monitoring, and high-alert psychopharmacology (lithium, MAOIs, SSRIs, clozapine, NMS/EPS).',
    objective: 'Use therapeutic communication, structured suicide and withdrawal safety protocols, and psychopharmacology toxicity monitoring to stabilize clients experiencing psychosocial distress.',
    sections: [
      {
        heading: 'Therapeutic Communication, Nonjudgmental Listening, and Boundary Maintenance',
        content: 'Therapeutic communication centers entirely on the client\'s feelings, safety, and reality using open-ended questions, restating, reflecting feelings, silence, offering self, and presenting reality gently without arguing. Avoid non-therapeutic blocks: asking "Why?" (triggers defensiveness), giving false reassurance ("Everything will be fine"), giving personal advice, changing the subject, or validating fixed hallucinations/delusions. For clients experiencing auditory hallucinations, acknowledge their distress ("I know those voices sound frightening to you") while clearly stating reality ("I do not hear any voices") and assess whether the voices command self-harm or violence. Maintain firm, consistent professional boundaries with manipulative or splitting behaviors.',
        keyTerms: ['Open-Ended & Reflecting', 'Presenting Reality Safely', 'Command Hallucination Screen', 'Avoid Why/False Reassurance', 'Therapeutic Boundaries'],
        examples: [
          'Respond to a tearful client fearing surgery with reflection: "You sound overwhelmed about tomorrow\'s procedure—tell me what worries you most."',
          'Address auditory hallucinations calmly: "I don\'t hear the voices, though I can see they are upsetting you. Are they telling you to hurt yourself or anyone else?"',
          'Set calm, neutral limits when a client splits staff: "Every nurse on the team follows the same care plan; let\'s review your goals together."',
        ],
        nonExamples: [
          'Asking "Why did you stop taking your antidepressants?" or reassuring "Don\'t worry, your surgeon is the best in the city."',
          'Arguing logically against a fixed paranoid delusion or pretending to see the hallucinated figures to build rapport.',
        ],
        misconception: 'Believing that agreeing with a client\'s hallucination calms them faster; reinforcing non-reality deepens disorientation, whereas validating the client\'s emotional feeling while stating your own reality maintains trust and safety.',
        dataRows: [
          ['Auditory hallucinations', 'Acknowledge fear, state you do not hear them, screen for commands', 'Arguing angrily or pretending to hear the voices'],
          ['Client crying over new diagnosis', 'Use silence, offering self, and open-ended feeling reflection', 'Offering false reassurance or changing the topic quickly'],
          ['Defensive "Why?" question', 'Non-therapeutic — reframe into open "What" or "Tell me about"', 'Demanding justification for missed doses or anger'],
        ],
        retrieval: [
          'Give four therapeutic techniques and four non-therapeutic blocks to eliminate immediately on NCLEX.',
          'What is the mandatory safety question whenever a client reports hearing voices?',
          'How do you acknowledge feelings without validating a paranoid delusion?',
        ],
        transfer: 'Scan psychiatric communication options and immediately eliminate any choice beginning with "Why", offering false reassurance, giving personal advice, or arguing over delusions.',
        check: {
          prompt: 'A distressed patient whispers that invisible speakers in the ceiling are insulting him. Which nursing reply is most therapeutic?',
          choices: [
            'I hear nothing, yet I see this frightens you; what are they saying?',
            'Why do you keep listening when you know those ceiling speakers are broken?',
            'Do not worry at all because those annoying broadcasts will vanish by tomorrow morning.',
            'I will call hospital maintenance right now to disconnect those hidden ceiling wires.',
          ],
          answerIndex: 0,
          rationale: 'Presenting reality calmly while validating the client\'s distress and assessing hallucination content (including potential command hallucinations) is therapeutic, whereas asking why, offering false reassurance, or reinforcing delusions is harmful.',
        },
      },
      {
        heading: 'Crisis Intervention, Suicide and Self-Harm Safety, Abuse Reporting, and Grief',
        content: 'Direct, explicit suicide assessment ("Are you thinking about killing yourself? Do you have a specific plan and access to means?") NEVER plants suicidal ideas and is mandatory whenever warning signs appear—including sudden unexplained calm or giving away prized possessions after severe depression! High-risk suicidal clients require continuous 1:1 visual observation (arm\'s length), removal of ligatures/sharps/plastic bags/glass, and verification that oral medications are swallowed (cheek check). Nurses are legally mandated reporters of suspected child, elder, or dependent-adult abuse—reasonable suspicion alone triggers reporting without needing proof, and interviews of suspected intimate partner violence survivors must occur strictly in private away from the partner.',
        keyTerms: ['Direct Suicide Assessment', 'Sudden Calm Warning Sign', 'Continuous 1:1 Observation', 'Mandated Abuse Reporting', 'Private IPV Screening'],
        examples: [
          'Place a client who suddenly feels "peaceful" and hands his watch to his roommate after weeks of deep depression on immediate 1:1 suicide precautions.',
          'Perform an environmental ligature sweep removing shoelaces, belts, call-bell cords, and glass bottles from the room of an acutely suicidal client.',
          'Interview a bruised adult privately away from an insistent accompanying spouse, document injuries verbatim, and develop a confidential safety plan.',
        ],
        nonExamples: [
          'Relying on a signed "no-suicide contract" as a substitute for continuous 1:1 observation or environmental hazard removal.',
          'Asking a suspected abuser to remain in the exam room during screening or waiting for photographic proof before reporting suspected child abuse.',
        ],
        misconception: 'Assuming a severely depressed client who suddenly appears cheerful and serene has recovered; sudden calm paired with giving away possessions often indicates a finalized suicide plan and elevated energy to carry it out.',
        dataRows: [
          ['Sudden calm + giving away items', 'High imminent suicide risk -> direct query + 1:1 observation', 'Assuming depression has resolved and reducing checks'],
          ['Suspected child or elder abuse', 'Mandated report on reasonable suspicion; protect child first', 'Investigating independently or confronting the caregiver aggressively'],
          ['Intimate partner violence (IPV)', 'Interview strictly alone, document verbatim, offer safety plan', 'Asking abuse questions while the partner stays at the bedside'],
        ],
        retrieval: [
          'Why is sudden unexplained calm in severe depression treated as a red-flag emergency?',
          'List four environmental hazards that must be removed from a suicidal client\'s room.',
          'What standard triggers mandatory child or elder abuse reporting by a registered nurse?',
        ],
        transfer: 'Safety overrides privacy when lethal self-harm or vulnerable-person abuse is suspected: ask directly, remove hazards, maintain 1:1 visual line-of-sight, and report mandated suspicions promptly.',
        check: {
          prompt: 'After three weeks of severe depression, a hospitalized adult suddenly smiles serenely and gifts her wedding ring to a nurse. What is the priority nursing action?',
          choices: [
            'Ask directly about self-harm plans and start continuous observation',
            'Congratulate her warmly on responding well to inpatient antidepressant therapy',
            'Ask her to sign a written safety promise and resume hourly hallway rounds',
            'Allow an unsupervised afternoon courtyard walk so she can enjoy her improved mood',
          ],
          answerIndex: 0,
          rationale: 'Sudden unexplained serenity paired with giving away cherished belongings is a classic warning sign of a finalized suicide plan; direct assessment and continuous 1:1 observation are immediately required.',
        },
      },
      {
        heading: 'Substance Use Disorders, Alcohol and Opioid Withdrawal, and Overdose Response',
        content: 'Alcohol withdrawal is potentially fatal: mild tremors, diaphoresis, and tachycardia start 6-12 hours after the last drink; withdrawal seizures peak at 12-48 hours; and life-threatening Delirium Tremens (DTs—severe agitation, hallucinations, fever, hypertension, tachycardia) emerge 48-72 hours later. Manage alcohol withdrawal with CIWA-Ar symptom-triggered benzodiazepines (lorazepam, chlordiazepoxide), seizure/fall precautions, IV fluids, and thiamine (Vitamin B1) given BEFORE IV dextrose to prevent Wernicke encephalopathy! Opioid overdose presents with the classic triad of pinpoint pupils, coma, and respiratory depression (<12/min)—treat immediately with naloxone (short half-life; monitor closely for recurrent sedation!). Opioid withdrawal (monitored via COWS: rhinorrhea, yawning, myalgias, diarrhea, dilated pupils) is severely uncomfortable but rarely fatal.',
        keyTerms: ['Alcohol Withdrawal & DTs', 'CIWA-Ar Benzodiazepines', 'Thiamine Before Dextrose', 'Opioid Triad & Naloxone', 'COWS Withdrawal Scale'],
        examples: [
          'Administer IV thiamine (Vitamin B1) prior to infusing D5W in a malnourished client with heavy chronic alcohol use to prevent Wernicke encephalopathy.',
          'Give CIWA-Ar symptom-triggered lorazepam for a client 48 hours into alcohol cessation with tremors, HR 124/min, diaphoresis, and tactile hallucinations.',
          'Reassess respirations every 15 minutes after IV naloxone reverses heroin-induced apnea because naloxone wears off faster than long-acting opioids.',
        ],
        nonExamples: [
          'Discharging an opioid-overdose client immediately after one dose of naloxone restores alertness without monitoring for recurrent respiratory depression.',
          'Treating acute alcohol withdrawal delirium tremens with haloperidol alone instead of first-line benzodiazepines.',
        ],
        misconception: 'Believing opioid withdrawal is more life-threatening than alcohol or benzodiazepine withdrawal; severe alcohol/sedative withdrawal can cause fatal seizures and Delirium Tremens, whereas opioid overdose (not withdrawal) kills via apnea.',
        dataRows: [
          ['Alcohol withdrawal (6-72 hr)', 'CIWA-Ar benzodiazepines (lorazepam), seizure safety, thiamine first', 'Giving IV glucose before thiamine or skipping benzodiazepines'],
          ['Opioid overdose (pinpoint pupils, RR 6)', 'Airway support + naloxone; monitor closely for re-sedation', 'Assuming one naloxone dose permanently clears long-acting opioids'],
          ['Stimulant toxicity (cocaine/meth)', 'Tachycardia, hyperthermia, chest pain -> cooling, benzos (avoid non-selective beta-blockers)', 'Ignoring hypertensive crisis or acute coronary vasospasm'],
        ],
        retrieval: [
          'Outline the 6-12 hr, 12-48 hr, and 48-72 hr timeline of acute alcohol withdrawal.',
          'Why must thiamine be administered before dextrose-containing IV fluids in chronic alcohol use disorder?',
          'Why can respiratory depression return 45 minutes after successful naloxone rescue?',
        ],
        transfer: 'Compare withdrawal vs overdose carefully: benzodiazepines + thiamine protect against fatal alcohol withdrawal/DTs, while airway support + repeated naloxone protect against fatal opioid overdose.',
        check: {
          prompt: 'Forty-eight hours after admission, a heavy drinker develops coarse hand tremors, fever, pulse 128, and visual hallucinations. Which medication is the primary treatment?',
          choices: [
            'Symptom-triggered intravenous lorazepam',
            'Oral disulfiram to deter future relapse immediately',
            'Intramuscular naloxone to reverse central nervous sedation',
            'Intravenous dextrose given rapidly without vitamin supplementation',
          ],
          answerIndex: 0,
          rationale: 'Coarse tremors, autonomic hyperactivity, and hallucinations at 48 hours signal evolving Delirium Tremens; GABA-agonist benzodiazepines such as lorazepam are first-line therapy to prevent fatal seizures and cardiovascular collapse.',
        },
      },
      {
        heading: 'Psychopharmacology Safety (Lithium, SSRIs, MAOIs, Clozapine, EPS/NMS)',
        content: 'High-yield psychiatric drugs carry strict narrow therapeutic windows and lethal toxicities. Lithium therapeutic range is 0.6-1.2 mEq/L (toxicity >1.5 mEq/L: coarse tremor, ataxia, vomiting, slurred speech); maintain steady sodium and fluid intake and AVOID NSAIDs, thiazides, and dehydration. SSRIs (fluoxetine, sertraline) take 2-4 weeks for full mood effect, carry an early suicide-energy monitoring window, and risk Serotonin Syndrome (hyperreflexia, clonus, agitation, hyperthermia) when combined with MAOIs, tramadol, or St. John\'s Wort. MAOIs (phenelzine, tranylcypromine) require a tyramine-free diet (avoid aged cheese, cured meats, tap beer, fermented soy) to prevent fatal hypertensive crisis (treat with phentolamine). Antipsychotics risk Extrapyramidal Symptoms (acute dystonia -> benztropine/diphenhydramine), Tardive Dyskinesia, and Neuroleptic Malignant Syndrome (NMS: "lead-pipe" rigidity, high fever >40 C, autonomic instability -> STOP drug + dantrolene/bromocriptine). Clozapine requires routine ANC/WBC monitoring for agranulocytosis (report fever or sore throat immediately!).',
        keyTerms: ['Lithium 0.6-1.2 mEq/L', 'SSRI Serotonin Syndrome', 'MAOI Tyramine Crisis', 'Clozapine Agranulocytosis', 'NMS Lead-Pipe Rigidity'],
        examples: [
          'Hold the scheduled lithium dose and notify the provider immediately when a client\'s serum lithium level returns at 2.1 mEq/L with vomiting and ataxia.',
          'Teach a client starting phenelzine to avoid aged cheddar cheese, salami, sauerkraut, and draft beer to prevent hypertensive crisis.',
          'Stop haloperidol immediately and prepare cooling plus dantrolene when a client develops temperature 40.3 C (104.5 F), lead-pipe muscle rigidity, and diaphoresis.',
        ],
        nonExamples: [
          'Advising a client taking lithium to follow a strict low-sodium diet or take daily ibuprofen for knee arthritis.',
          'Ignoring a sore throat and temperature of 38.6 C in a client taking clozapine for treatment-resistant schizophrenia.',
        ],
        misconception: 'Confusing Serotonin Syndrome (clonus, hyperreflexia, rapid onset after serotonergic overlap) with Neuroleptic Malignant Syndrome (lead-pipe rigidity, bradyreflexia, high fever on dopamine-blocking antipsychotics).',
        dataRows: [
          ['Lithium (0.6-1.2 mEq/L)', 'Consistent Na+ & fluids; avoid NSAIDs/thiazides; hold if >1.5', 'Restricting sodium or adding daily NSAIDs'],
          ['MAOI (Phenelzine)', 'Strict tyramine-free diet; 14-day washout from SSRIs', 'Eating aged cheese/salami -> hypertensive crisis'],
          ['Clozapine / Antipsychotics', 'Check ANC/WBC for sore throat/fever; NMS = lead-pipe rigidity + fever', 'Continuing clozapine during unexplained febrile pharyngitis'],
        ],
        retrieval: [
          'State the therapeutic serum lithium window and two medication classes that spike lithium levels.',
          'How do neuromuscular signs distinguish Serotonin Syndrome from Neuroleptic Malignant Syndrome?',
          'Which two early infection symptoms mandate an urgent CBC/ANC check in a client taking clozapine?',
        ],
        transfer: 'Keep four psychiatric red flags locked in memory: Lithium >1.5/dehydration, MAOI + tyramine headache/BP spike, Clozapine + sore throat/fever, and Antipsychotic + lead-pipe fever (NMS).',
        check: {
          prompt: 'Which breakfast selection is safest for an adult newly prescribed the monoamine oxidase inhibitor phenelzine?',
          choices: [
            'Fresh scrambled eggs and oatmeal',
            'Aged cheddar omelet with dry-cured salami slices',
            'Smoked herring toast paired with fermented miso broth',
            'Overripe avocado slices topped with aged parmesan cheese',
          ],
          answerIndex: 0,
          rationale: 'Monoamine oxidase inhibitors block tyramine breakdown; fresh unaged foods like eggs and oatmeal are safe, whereas aged cheeses, cured meats, smoked fish, and fermented foods can precipitate lethal hypertensive crisis.',
        },
      },
    ],
  },
  {
    summary: 'Deliver foundational bedside comfort and zero-error pharmacological and parenteral care across pain/enteral/skin integrity, verified IV drip/dosage/Parkland calculations, high-alert antidotes and therapeutic drug ranges, and central-line/blood transfusion/TPN safety.',
    objective: 'Integrate comfort care, precise quantitative dosage calculations, ISMP high-alert medication safeguards, and intravenous/blood-product protocols to prevent adverse drug and infusion harm.',
    sections: [
      {
        heading: 'Basic Care and Comfort: Pain Control, Enteral Feeding, Mobility, and Pressure Injury',
        content: 'Client self-report is the gold-standard indicator of pain whenever the client can communicate; use FLACC or FACES scales for young children or non-verbal clients. Only the client may press a Patient-Controlled Analgesia (PCA) button—never family members ("PCA by proxy")—to prevent fatal opioid respiratory depression. Prevent aspiration during enteral tube feeding by verifying initial placement via X-ray (gold standard), checking gastric pH (<=5.5) and tube mark before intermittent feeds, elevating the head of bed 30-45 degrees, and flushing tubes before and after each medication separately. Prevent pressure injuries by turning immobile clients every 2 hours, offloading heels, keeping skin clean/dry, ensuring adequate protein/vitamin C, and staging wounds accurately (Stage 1 non-blanchable intact erythema, Stage 2 partial-thickness dermis/blister, Stage 3 full-thickness subcutaneous fat, Stage 4 exposed bone/tendon/muscle, Unstageable slough/eschar).',
        keyTerms: ['Self-Report Pain Gold Standard', 'PCA Client-Only Rule', 'Enteral X-Ray & HOB 30-45', 'Pressure Injury Stages 1-4', 'Turn Every 2 Hours'],
        examples: [
          'Instruct a well-meaning spouse not to press the client\'s morphine PCA demand button while the client is sleeping.',
          'Confirm initial nasogastric feeding tube tip position by abdominal radiograph before initiating continuous enteral nutrition at HOB 35 degrees.',
          'Classify a sacral wound with visible yellow adipose tissue and intact fascia (no exposed bone or tendon) as a Stage 3 pressure injury.',
        ],
        nonExamples: [
          'Relying solely on air-bolus auscultation ("whoosh test") to verify initial NG tube placement or crushing enteric-coated/extended-release tablets for tube delivery.',
          'Massaging directly over a reddened bony prominence (non-blanchable Stage 1 erythema), which shears fragile capillaries further.',
        ],
        misconception: 'Assuming stable vital signs disprove severe pain or that air auscultation proves safe nasogastric feeding placement; pain is whatever the client reports, and X-ray confirmation is required before first enteral feeding.',
        dataRows: [
          ['PCA Opioid Infusion Safety', 'Client ONLY presses demand button; monitor RR & sedation score', 'Allowing family to press button while client naps'],
          ['Enteral Feeding Aspiration Guard', 'X-ray initial confirm, HOB 30-45 deg, never crush ER/EC tabs', 'Using air-whoosh sound alone or lying flat during feeds'],
          ['Pressure Injury Staging', 'S1 non-blanchable intact; S2 dermis; S3 fat; S4 bone/tendon', 'Massaging reddened sacrum or using donut cushions'],
        ],
        retrieval: [
          'Why is "PCA by proxy" dangerous even when a family member believes the sleeping client looks uncomfortable?',
          'Name the gold-standard method for confirming initial NG feeding tube placement and minimum HOB angle.',
          'Distinguish Stage 2, Stage 3, Stage 4, and Unstageable pressure injuries.',
        ],
        transfer: 'On comfort-care items, protect against three silent traps: PCA by proxy, crushing extended-release pills for enteral tubes, and massaging non-blanchable bony prominences.',
        check: {
          prompt: 'Before starting continuous enteral formula through a newly inserted nasogastric tube, which verification confirms safe stomach placement?',
          choices: [
            'Reviewing the abdominal radiograph report',
            'Listening over the epigastrium while injecting thirty milliliters of air',
            'Asking the client to hum aloud and checking for smooth vocal quality',
            'Observing clear watery fluid dripping slowly from the distal tubing hub',
          ],
          answerIndex: 0,
          rationale: 'An abdominal X-ray is the sole gold-standard verification for initial feeding-tube placement before infusing formula or medications; air auscultation and vocal checks cannot reliably exclude bronchial misplacement.',
        },
      },
      {
        heading: 'Dosage Calculations, IV Drip Rates (gtt/min, mL/hr), Weight-Based & Parkland Math',
        content: 'Dimensional analysis eliminates unit-conversion errors on NCLEX pharmacology items. Master five core clinical formulas: (1) Gravity IV drip rate: `gtt/min = (Volume_mL * DropFactor_gtt_per_mL) / Time_min` (round to whole drops/min); (2) Electronic infusion pump: `mL/hr = Total_mL / Hours`; (3) Weight-based dosing: convert pounds to kilograms first (`kg = lb / 2.2`), then compute `mg/kg/day` divided across doses or `mcg/kg/min -> mL/hr = (dose_mcg_kg_min * kg * 60) / conc_mcg_mL`; (4) Parkland burn fluid resuscitation: `Total_24h_LR_mL = 4 mL * kg * %TBSA` (give EXACTLY HALF during the FIRST 8 hours from the TIME OF BURN, and the remaining half over the next 16 hours); (5) Safe dose range verification: always check both ordered dose and total 24-hour dose against pediatric min/max limits before administering.',
        keyTerms: ['Gravity gtt/min Formula', 'Pump mL/hr Calculation', 'Weight Conversion lb / 2.2', 'mcg/kg/min Vasoactive Drip', 'Parkland 4 mL x kg x %TBSA'],
        examples: [
          'Infusing 1,000 mL over 8 hours (480 min) with 15 gtt/mL tubing equals `(1000 * 15) / 480 = 31.25 -> 31 gtt/min`.',
          'For an 80 kg adult with 40% TBSA burns, Parkland total = `4 * 80 * 40 = 12,800 mL` LR; first 8 hr = `6,400 mL` (`800 mL/hr`), next 16 hr = `400 mL/hr`.',
          'For dopamine at 5 mcg/kg/min for an 80 kg client using 400 mg/250 mL (`1,600 mcg/mL`): `(5 * 80 * 60) / 1600 = 15 mL/hr`.',
        ],
        nonExamples: [
          'Starting the Parkland first-8-hour clock at hospital arrival instead of the actual time of burn injury.',
          'Forgetting to divide pounds by 2.2 before computing a pediatric mg/kg dose—causing a 2.2-fold overdose.',
        ],
        misconception: 'Starting the Parkland 8-hour half-volume window when the IV line is placed in the emergency department; if a burn occurred 2 hours before arrival, the first half must infuse over the remaining 6 hours!',
        dataRows: [
          ['Gravity Drip (`gtt/min`)', '(mL * drop_factor) / minutes; round to nearest whole drop', 'Dividing by hours instead of minutes'],
          ['Vasoactive `mcg/kg/min` -> `mL/hr`', '(mcg/kg/min * kg * 60) / (mg_in_bag * 1000 / mL_in_bag)', 'Using mg instead of mcg (off by 1,000x)'],
          ['Parkland Burn Formula', '4 mL * kg * %TBSA LR; 50% in first 8 hr FROM BURN TIME', 'Infusing all 100% in 8 hr or ignoring pre-hospital hours'],
        ],
        retrieval: [
          'Calculate `gtt/min` for 500 mL infused over 4 hours using 20 gtt/mL macrodrip tubing.',
          'Compute first-8-hour and next-16-hour Parkland mL/hr rates for a 75 kg client with 30% TBSA burns arriving immediately.',
          'Convert a 33 lb child\'s weight to kg and find one 8-hour dose for an order of 30 mg/kg/day divided q8h.',
        ],
        transfer: 'Always write units explicitly (`lb -> kg`, `mg -> mcg`, `hr -> min`) and double-check magnitude plausibility before clicking submit.',
        check: {
          prompt: 'A seventy-kilogram adult arrives immediately after sustaining forty percent body-surface partial-thickness burns. What hourly rate delivers the first eight hours of fluid?',
          choices: [
            'Seven hundred milliliters per hour',
            'Fourteen hundred milliliters per hour for the entire twenty-four hours',
            'Three hundred fifty milliliters per hour during the initial resuscitation phase',
            'Two hundred eighty milliliters per hour adjusted solely by body weight',
          ],
          answerIndex: 0,
          rationale: 'Parkland total 24-hour fluid is 4 mL * 70 kg * 40 = 11,200 mL; administering half (5,600 mL) over the first 8 hours yields exactly 5,600 / 8 = 700 mL/hr.',
        },
      },
      {
        heading: 'High-Alert Medications, Antidotes, Anticoagulants (INR/aPTT), and Drug Levels',
        content: 'ISMP high-alert medications (anticoagulants, insulin, opioids, concentrated potassium, chemotherapy, magnesium sulfate) require independent two-nurse double-checks and strict lab monitoring. Warfarin is monitored via PT/INR (therapeutic 2.0-3.0, mechanical valve 2.5-3.5; antidote: Vitamin K) with consistent dietary Vitamin K intake. Unfractionated Heparin is monitored via aPTT (therapeutic 1.5-2.5x baseline, ~60-80 s; antidote: Protamine Sulfate) and daily platelets for Heparin-Induced Thrombocytopenia (HIT: >50% platelet drop -> STOP all heparin!). Key narrow therapeutic ranges: Digoxin 0.5-2.0 ng/mL (check apical pulse 60 sec, hold <60 bpm, hypokalemia triggers toxicity—yellow-green halos, nausea; antidote: Digoxin immune Fab), Vancomycin trough 10-20 mcg/mL (nephro/ototoxicity; infuse >=60 min to prevent flushing reaction), Phenytoin 10-20 mcg/mL (gingival hyperplasia), Acetaminophen overdose -> N-acetylcysteine; Benzodiazepine -> Flumazenil; Opioid -> Naloxone. Never give potassium chloride IV push!',
        keyTerms: ['Warfarin INR & Vitamin K', 'Heparin aPTT & Protamine', 'Digoxin Pulse & Hypokalemia', 'Vancomycin Trough 10-20', 'Never IV Push KCl'],
        examples: [
          'Hold oral digoxin and notify the provider when an adult\'s 1-minute apical pulse is 52 bpm or serum potassium drops to 2.9 mEq/L.',
          'Hold warfarin and anticipate Vitamin K administration when a client\'s INR returns at 5.8 with epistaxis and hematuria.',
          'Draw a vancomycin trough level 30 minutes immediately BEFORE the fourth scheduled dose and infuse over at least 60-90 minutes.',
        ],
        nonExamples: [
          'Administering IV potassium chloride as a direct bolus push or mixing glargine (Lantus) insulin in the same syringe as regular insulin.',
          'Continuing subcutaneous heparin prophylaxis after a client\'s platelet count plunges from 240,000 to 95,000/mm3 (suspected HIT).',
        ],
        misconception: 'Telling clients on warfarin to eliminate all green leafy vegetables completely; sudden dietary swings destabilize INR, so clients should eat a steady, consistent amount of Vitamin K foods each week.',
        dataRows: [
          ['Warfarin vs Heparin', 'Warfarin -> INR (2-3) / Vit K; Heparin -> aPTT (60-80 s) / Protamine', 'Swapping INR/aPTT labs or using Vitamin K for heparin'],
          ['Digoxin (0.5-2.0 ng/mL)', 'Apical pulse 1 min (hold <60), monitor K+ (low K+ = toxicity)', 'Giving digoxin at HR 54 or ignoring serum K+ 3.0 mEq/L'],
          ['Insulin Mixing (Clear -> Cloudy)', 'Draw Regular (clear) BEFORE NPH (cloudy); NEVER mix Glargine', 'Drawing NPH first and contaminating the Regular vial'],
        ],
        retrieval: [
          'Match the exact antidote for Heparin, Warfarin, Opioids, Benzodiazepines, Acetaminophen, and Magnesium Sulfate.',
          'Why does furosemide-induced hypokalemia increase the risk of digoxin toxicity?',
          'State the exact sequence for drawing up NPH and Regular insulin into one syringe.',
        ],
        transfer: 'Check three things before giving any high-alert medication: apical pulse/BP/RR vitals, latest target lab (INR, aPTT, K+, creatinine, glucose, trough), and whether an independent double-check is required.',
        check: {
          prompt: 'A patient taking furosemide and digoxin reports nausea and sees yellowish halos around lights. Which laboratory finding most strongly amplifies this drug toxicity?',
          choices: [
            'Serum potassium of 2.8 mEq/L',
            'Serum sodium of 140 mEq/L within normal reference limits',
            'Fasting blood glucose of 96 mg/dL before breakfast',
            'Serum albumin of 4.1 g/dL on the metabolic panel',
          ],
          answerIndex: 0,
          rationale: 'Hypokalemia (serum K+ < 3.5 mEq/L), commonly triggered by loop diuretics like furosemide, increases digoxin binding to Na+/K+-ATPase pumps and precipitates classic digoxin toxicity (nausea, bradycardia, yellow-green visual halos).',
        },
      },
      {
        heading: 'IV Fluids, Central Venous Access, Blood Transfusion Reactions, and TPN Safety',
        content: 'Match IV fluid tonicity to fluid compartments: Isotonic (0.9% NS, Lactated Ringer\'s) expands intravascular volume for hemorrhage/dehydration; Hypotonic (0.45% NS) hydrates cells (avoid in increased ICP or burns!); Hypertonic (3% NaCl, D5NS) pulls fluid out of cells (infuse cautiously via pump with frequent neuro/lung checks for fluid overload). For central lines (PICC, CVC), suspected air embolism (sudden dyspnea, chest pain, hypotension) requires clamping the catheter, placing the client in LEFT-LATERAL TRENDELENBURG (Durant maneuver), giving O2, and calling the provider. For blood transfusions: two-RN verification, prime strictly with 0.9% NS, stay at bedside for the first 15 minutes, and finish within 4 hours—at ANY sign of reaction (fever, chills, flank pain, hives, wheezing), STOP the blood immediately, disconnect tubing at the hub, keep the vein open with NEW 0.9% NS tubing, assess vitals, and notify provider/blood bank. Total Parenteral Nutrition (TPN) infuses via a dedicated central line through a micron filter; if the next bag is delayed, hang D10W temporarily to prevent severe rebound hypoglycemia.',
        keyTerms: ['Isotonic/Hypotonic/Hypertonic', 'Air Embolism Left Trendelenburg', 'Transfusion Reaction Stop First', 'Blood Primed 0.9% NS Only', 'TPN Delay -> Hang D10W'],
        examples: [
          'Stop a PRBC transfusion immediately when a client develops chills, low-back pain, and temperature rise of 1.2 C at minute 10, then maintain access with fresh 0.9% NS tubing.',
          'Place a client with sudden dyspnea and chest pain after an accidental central-line disconnection into left-lateral Trendelenburg position.',
          'Infuse 10% dextrose in water (D10W) temporarily at the same rate if the pharmacy\'s next TPN bag is delayed by 45 minutes.',
        ],
        nonExamples: [
          'Flushing the existing blood-filled IV tubing with saline during a suspected hemolytic transfusion reaction (pushes more incompatible blood into the client!).',
          'Infusing hypotonic 0.45% NaCl in a traumatic brain injury client with elevated intracranial pressure.',
        ],
        misconception: 'Assuming you should flush the blood tubing with normal saline when stopping a transfusion reaction; flushing pushes the remaining 15-20 mL of incompatible blood inside the line directly into the client—always disconnect at the hub and attach NEW 0.9% NS tubing!',
        dataRows: [
          ['Blood transfusion reaction', 'STOP blood immediately, NEW 0.9% NS tubing at hub, vitals, notify', 'Flushing existing blood-filled line or slowing the rate'],
          ['Central-line air embolism', 'Clamp line, Left-Lateral Trendelenburg, high-flow O2, notify', 'Sitting client upright (moves air into pulmonary outflow)'],
          ['TPN bag runs dry / delayed', 'Hang D10W at matching rate; check capillary glucose q4-6h', 'Switching abruptly to 0.9% NS -> severe rebound hypoglycemia'],
        ],
        retrieval: [
          'List the exact first four steps when a client develops flank pain and chills during a blood transfusion.',
          'Why is left-lateral Trendelenburg used for a suspected central venous air embolism?',
          'Which temporary IV solution prevents rebound hypoglycemia if TPN runs out?',
        ],
        transfer: 'Remember the golden parenteral emergencies: transfusion reaction -> STOP + new NS line; CVC air embolism -> clamp + left-lateral Trendelenburg; TPN interruption -> D10W.',
        check: {
          prompt: 'Ten minutes into a packed red cell infusion, a patient develops chills, hives, and lower back pain. Which action takes absolute priority?',
          choices: [
            'Stop the blood infusion immediately',
            'Slow the infusion pump to half speed and recheck temperature in fifteen minutes',
            'Administer oral diphenhydramine while keeping the blood bag infusing slowly',
            'Flush the attached blood administration tubing rapidly with normal saline',
          ],
          answerIndex: 0,
          rationale: 'Chills, urticaria, and flank pain indicate an acute transfusion reaction; stopping the transfusion immediately halts further antigen exposure, followed by disconnecting the blood tubing and maintaining patency with fresh 0.9% NS tubing.',
        },
      },
    ],
  },
  {
    summary: 'Anticipate and stabilize high-acuity physiological deterioration across ABG acid-base compensation and electrolyte emergencies, cardiac telemetry and hemodynamic MAP, shock/sepsis/HF/respiratory failure, and DKA/HHS/stroke/ICP/burn crises.',
    objective: 'Interpret arterial blood gases, electrolytes, ECG rhythms, MAP, and GCS/burn cues to prioritize rapid rescue interventions for acute multi-system decompensation.',
    sections: [
      {
        heading: 'Acid-Base Balance (ABG Compensation, Anion Gap), Electrolytes, and Critical Labs',
        content: 'Analyze ABGs systematically using ROME (Respiratory Opposite, Metabolic Equal): normal pH 7.35-7.45, PaCO2 35-45 mmHg, HCO3- 22-26 mEq/L. Uncompensated shows abnormal pH with only one abnormal system; partially compensated shows abnormal pH with BOTH PaCO2 and HCO3- moving to offset; fully compensated shows normal pH (7.35-7.45) with both values abnormal (lean toward 7.40 to identify primary disorder). Compute Anion Gap = `Na - (Cl + HCO3)` (normal 8-12 mEq/L; >12 = MUDPILES such as DKA or lactic acidosis) and Corrected Calcium = `Measured_Ca + 0.8 * (4.0 - Albumin)`. Recognize lethal electrolyte ECG cues: Hyperkalemia (>5.0 mEq/L -> peaked T waves, widened QRS -> IV calcium gluconate first to stabilize myocardium, then insulin + D50W, albuterol, Kayexalate/patiromer); Hypokalemia (<3.5 -> flattened T, U wave, ST depression); Hypocalcemia (<8.5 -> Chvostek/Trousseau signs, laryngospasm); Hyponatremia (<135 -> cerebral edema/seizures; correct slowly to prevent osmotic demyelination).',
        keyTerms: ['ROME ABG Method', 'Anion Gap > 12 mEq/L', 'Corrected Calcium Formula', 'Hyperkalemia Peaked T', 'Chvostek & Trousseau Signs'],
        examples: [
          'Interpret pH 7.28, PaCO2 56 mmHg, HCO3- 24 mEq/L as uncompensated respiratory acidosis (e.g., opioid hypoventilation or severe COPD retention).',
          'Calculate Anion Gap for Na 136, Cl 98, HCO3 14 as `136 - (98 + 14) = 24 mEq/L` (high-anion-gap metabolic acidosis).',
          'Give IV calcium gluconate FIRST in severe hyperkalemia (K+ 6.8 mEq/L with peaked T waves) to protect cardiac membrane stability before shifting potassium with IV insulin + dextrose.',
        ],
        nonExamples: [
          'Assuming IV calcium gluconate lowers serum potassium concentration (it stabilizes the heart membrane only—insulin/dextrose shifts K+ intracellularly).',
          'Correcting chronic severe hyponatremia rapidly with high-rate 3% NaCl (>8-10 mEq/L in 24 hr), causing osmotic demyelination syndrome.',
        ],
        misconception: 'Thinking a normal pH of 7.37 with PaCO2 54 and HCO3 31 means "normal ABG"; both compensatory systems are markedly abnormal, indicating fully compensated respiratory acidosis.',
        dataRows: [
          ['Hyperkalemia (K+ > 5.0)', 'Peaked T waves, wide QRS -> IV Calcium Gluconate first, then Insulin+D50', 'Giving IV potassium or skipping cardiac membrane protection'],
          ['Hypocalcemia (Ca < 8.5)', 'Positive Chvostek/Trousseau, tetany, stridor -> IV calcium + airway', 'Checking serum calcium alone without albumin correction'],
          ['ABG Compensation Rules', 'pH abnormal + 1 off = Uncomp; pH abn + 2 off = Partial; pH 7.35-7.45 + 2 off = Full', 'Calling pH 7.36 / PaCO2 56 / HCO3 32 a normal ABG'],
        ],
        retrieval: [
          'Classify pH 7.32, PaCO2 30 mmHg, HCO3- 15 mEq/L by primary disorder and compensation status.',
          'Compute the Anion Gap for Na 138, Cl 100, HCO3 16 and Corrected Calcium for Ca 7.6, Albumin 2.5.',
          'Explain why IV calcium gluconate precedes IV insulin + dextrose in hyperkalemia with ECG changes.',
        ],
        transfer: 'On electrolyte crises, always look at the cardiac monitor and airway first: hyperkalemia threatens ventricular fibrillation, and post-thyroidectomy hypocalcemia threatens acute laryngospasm.',
        check: {
          prompt: 'An arterial blood sample shows pH 7.26, PaCO2 30 mmHg, and bicarbonate 13 mEq/L. How is this imbalance classified?',
          choices: [
            'Partially compensated metabolic acidosis',
            'Uncompensated respiratory alkalosis driven by hyperventilation',
            'Fully compensated respiratory acidosis with renal retention',
            'Uncompensated metabolic alkalosis with normal pulmonary clearance',
          ],
          answerIndex: 0,
          rationale: 'Both pH (7.26) and bicarbonate (13 mEq/L) are low (metabolic acidosis), while PaCO2 has dropped to 30 mmHg in respiratory compensation without yet returning pH to normal—defining partially compensated metabolic acidosis.',
        },
      },
      {
        heading: 'Cardiac Telemetry, Hemodynamics (MAP), Perioperative Care, and Diagnostic Prep',
        content: 'Identify lethal arrhythmias instantly: Ventricular Fibrillation (chaotic wavy baseline, pulseless) and Pulseless Ventricular Tachycardia require immediate CPR and unsynchronized defibrillation; Asystole and PEA are NON-shockable (CPR + IV epinephrine, search H\'s and T\'s); Symptomatic unstable tachycardia with a pulse requires synchronized cardioversion; Atrial Fibrillation carries stroke risk (anticoagulation + rate control). Compute Mean Arterial Pressure `MAP = (SBP + 2 * DBP) / 3`—maintain `MAP >= 65 mmHg` to perfuse vital organs! For cardiac catheterization or iodinated contrast CT: assess shellfish/contrast allergy, verify creatinine/eGFR, HOLD metformin before and 48 hours after contrast (prevents lactic acidosis), and post-cath monitor femoral site bleeding, distal pedal pulses, and keep the affected leg straight. Post-operatively, prevent DVT/atelectasis via incentive spirometry, early ambulation, SCDs, and urgent sterile saline-moistened gauze coverage (never push organs back!) for wound evisceration.',
        keyTerms: ['Shockable VF / Pulseless VT', 'Non-Shockable Asystole/PEA', 'MAP >= 65 mmHg Formula', 'Hold Metformin Contrast', 'Evisceration Sterile Saline'],
        examples: [
          'Check pulse and responsiveness FIRST when a telemetry screen displays a flat line (rule out loose lead before starting CPR for true asystole).',
          'Calculate MAP for BP 88/52 mmHg as `(88 + 2 * 52) / 3 = 192 / 3 = 64 mmHg` (below the 65 mmHg perfusion threshold!).',
          'Cover protruding bowel loops after abdominal dehiscence with sterile 0.9% saline-soaked dressings, place the client low-Fowler with knees bent, and summon the surgeon.',
        ],
        nonExamples: [
          'Attempting to defibrillate asystole or pushing eviscerated abdominal viscera back into the open surgical incision.',
          'Allowing a client to take morning metformin right before a contrast coronary angiogram without notifying the provider.',
        ],
        misconception: 'Shocking a flat-line (asystole) ECG rhythm; defibrillation depolarizes chaotic electrical activity (VF/pulseless VT) and NEVER works on asystole or PEA—always verify leads, perform high-quality CPR, and give epinephrine.',
        dataRows: [
          ['VF / Pulseless VT vs Asystole/PEA', 'VF/pVT = Defibrillate + CPR; Asystole/PEA = CPR + Epi (NO shock)', 'Defibrillating asystole or skipping pulse check'],
          ['MAP = (SBP + 2 * DBP) / 3', 'Target >= 65 mmHg for renal, cerebral, and coronary perfusion', 'Using simple average (SBP+DBP)/2 instead of weighting DBP 2x'],
          ['Surgical Wound Evisceration', 'Sterile saline-soaked gauze, low-Fowler knees bent, call surgeon', 'Pushing exposed bowel back into abdomen or dry gauze'],
        ],
        retrieval: [
          'Which two cardiac arrest rhythms are shockable versus which two are non-shockable?',
          'Compute MAP for BP 94/58 mmHg and state the minimum threshold for organ perfusion.',
          'Name three pre-procedure checks before iodinated contrast cardiac catheterization.',
        ],
        transfer: 'Always treat the client, not just the monitor: verify pulse before rhythm intervention, weight diastolic pressure twice in MAP, and protect exposed organs with moist sterile gauze.',
        check: {
          prompt: 'A telemetry monitor suddenly displays a flat tracing. After confirming an unresponsive patient has no carotid pulse, which step follows immediately?',
          choices: [
            'Begin high-quality chest compressions',
            'Deliver an unsynchronized two-hundred-joule biphasic defibrillation shock',
            'Perform synchronized cardioversion at fifty joules after sedation',
            'Apply bilateral carotid sinus massage to stimulate nodal activity',
          ],
          answerIndex: 0,
          rationale: 'Confirmed pulseless asystole is a non-shockable rhythm; immediate high-quality CPR and intravenous epinephrine (while investigating reversible H and T causes) are indicated rather than defibrillation.',
        },
      },
      {
        heading: 'Shock, Sepsis Escalation, Heart Failure, and Acute Respiratory Failure (COPD/PE)',
        content: 'Recognize the four shock mechanisms rapidly: Hypovolemic (hemorrhage/burns -> isotonic crystalloids/blood), Cardiogenic (MI/pump failure -> cautious fluids, inotropes/vasopressors), Distributive (Septic -> 1-hour bundle: lactate, blood cultures BEFORE broad-spectrum IV antibiotics, 30 mL/kg crystalloid bolus, norepinephrine for MAP <65; Anaphylactic -> IM epinephrine 0.3-0.5 mg anterolateral thigh FIRST; Neurogenic -> bradycardia + hypotension), and Obstructive (tension pneumothorax -> needle decompression; cardiac tamponade -> Beck\'s triad: JVD, hypotension, muffled heart sounds; massive PE). Differentiate Left-Sided Heart Failure (pulmonary congestion: crackles, pink frothy sputum, orthopnea) from Right-Sided Heart Failure (systemic congestion: JVD, ascites, hepatomegaly, peripheral edema; report weight gain >=2-3 lb/day or >=5 lb/week). In COPD, titrate low-flow O2 to SpO2 88%-92% and teach pursed-lip breathing; in acute Pulmonary Embolism (sudden dyspnea, pleuritic pain, tachycardia), elevate HOB, apply O2, and prepare anticoagulation.',
        keyTerms: ['Sepsis 1-Hour Bundle', 'Anaphylaxis IM Epinephrine', 'Left vs Right Heart Failure', 'Beck Triad Tamponade', 'COPD Target SpO2 88%-92%'],
        examples: [
          'Draw two sets of blood cultures and serum lactate BEFORE hanging the first dose of broad-spectrum IV antibiotics in suspected sepsis (without delaying antibiotics >1 hr).',
          'Administer IM epinephrine into the vastus lateralis immediately—before antihistamines or steroids—for airway swelling, wheezing, and BP 82/48 after IV ceftriaxone.',
          'Recognize worsening left-sided heart failure when a client develops bibasilar crackles, S3 gallop, pink frothy sputum, and a 4 lb overnight weight gain.',
        ],
        nonExamples: [
          'Giving oral diphenhydramine as first-line monotherapy during acute anaphylactic shock with stridor and hypotension.',
          'Administering IV antibiotics before drawing blood cultures when cultures can be collected promptly without delaying therapy.',
        ],
        misconception: 'Assuming all shock states present with tachycardia; Neurogenic shock (high spinal cord injury above T6) disrupts sympathetic tone and uniquely produces HYPOTENSION paired with BRADYCARDIA and warm dry skin.',
        dataRows: [
          ['Sepsis 1-Hour Rescue Bundle', 'Lactate -> Blood cultures -> IV antibiotics -> 30 mL/kg crystalloid -> Norepi', 'Waiting for culture growth results before giving antibiotics'],
          ['Left vs Right Heart Failure', 'Left = Lungs (crackles, dyspnea); Right = Rest of body (JVD, edema)', 'Confusing peripheral ankle edema with acute pulmonary edema'],
          ['Anaphylactic Shock', 'IM Epinephrine FIRST, high-flow O2, supine/legs up, IV fluids', 'Giving antihistamine or steroid ahead of IM epinephrine'],
        ],
        retrieval: [
          'List the five time-critical components of the adult sepsis resuscitation bundle.',
          'How do clinical signs separate left-sided from right-sided heart failure?',
          'Which single shock type presents with warm dry skin and bradycardia alongside hypotension?',
        ],
        transfer: 'On decompensating cardiopulmonary stems, match the rescue drug to the mechanism: IM epinephrine for anaphylaxis, cultures-then-antibiotics + 30 mL/kg fluid for sepsis, and HOB elevation + O2 + loop diuretic for acute pulmonary edema.',
        check: {
          prompt: 'Minutes after starting an intravenous antibiotic, a patient develops hoarseness, diffuse wheezing, and blood pressure 78/46 mmHg. Which medication is given first?',
          choices: [
            'Intramuscular epinephrine',
            'Oral diphenhydramine liquid after stopping the infusion',
            'Intravenous methylprednisolone infused over thirty minutes',
            'Nebulized ipratropium bromide paired with oral prednisone',
          ],
          answerIndex: 0,
          rationale: 'Hoarseness, bronchospasm, and hypotension signal life-threatening anaphylactic shock; stopping the trigger and giving intramuscular epinephrine immediately reverses airway edema and distributive vasodilation faster than antihistamines or steroids.',
        },
      },
      {
        heading: 'Endocrine Crises (DKA/HHS/Thyroid), Neurologic Stroke/ICP/GCS, and Burn Care',
        content: 'Contrast Diabetic Ketoacidosis (DKA: Type 1, glucose >250 mg/dL, metabolic acidosis pH <7.30, positive ketones, Kussmaul respirations) from Hyperosmolar Hyperglycemic State (HHS: Type 2, extreme glucose >600 mg/dL, severe dehydration, NO significant acidosis/ketones). Treat DKA/HHS in exact order: (1) Isotonic 0.9% NS fluid resuscitation FIRST, (2) Regular IV insulin infusion (ONLY when serum K+ >= 3.3 mEq/L—replace K+ first if low because insulin drives K+ into cells!), and (3) Add D5W when glucose falls to ~250 mg/dL to prevent cerebral edema. Recognize Thyroid Storm (extreme fever, tachycardia, delirium -> PTU/methimazole, beta-blocker, cooling; avoid aspirin) vs Myxedema Coma (hypothermia, bradycardia, hypoventilation -> airway + IV levothyroxine). In acute Stroke, obtain a STAT non-contrast head CT FIRST to exclude hemorrhage before IV thrombolytics (alteplase/tenecteplase within window). Monitor Increased ICP (earliest sign = change in LOC; late Cushing triad = widening pulse pressure, bradycardia, irregular respirations; HOB 30 deg, neutral neck). Score GCS 3-15 (Eye 1-4, Verbal 1-5, Motor 1-6; `GCS <= 8` = intubate!). In burns, suspect inhalation injury (singed nasal hairs, soot in sputum, hoarseness -> early intubation!), monitor hourly UOP `>= 0.5 mL/kg/hr`, and watch for early hyperkalemia from cell lysis.',
        keyTerms: ['DKA Fluids Then Regular Insulin', 'STAT Non-Contrast Head CT', 'Cushing Triad & Early LOC', 'GCS <= 8 Intubate', 'Burn Inhalation Airway'],
        examples: [
          'Start 0.9% NS IV fluid resuscitation first in DKA (glucose 480, pH 7.18, K+ 5.2) before launching continuous IV Regular insulin, then add IV potassium once K+ drops below 5.0 with adequate urine output.',
          'Compute GCS = 10 for a trauma client who opens eyes to voice (E3), speaks confused words (V4), and withdraws from pain (M4 -> total 11; localize pain M5 = 12).',
          'Prepare for immediate endotracheal intubation when a house-fire survivor develops progressive hoarseness, singed eyebrows, and carbonaceous sputum.',
        ],
        nonExamples: [
          'Starting IV Regular insulin in DKA when initial serum potassium is 2.9 mEq/L without replacing potassium first (triggers lethal hypokalemic arrhythmia).',
          'Administering IV alteplase for suspected stroke before a STAT non-contrast head CT rules out intracranial hemorrhage.',
        ],
        misconception: 'Assuming Cushing\'s triad (hypertension with widening pulse pressure, bradycardia, irregular breathing) is the first warning sign of rising intracranial pressure; Cushing\'s triad is a LATE pre-herniation sign—subtle change in Level of Consciousness (restlessness, lethargy) is always the EARLIEST sign!',
        dataRows: [
          ['DKA Rescue Sequence', '1) 0.9% NS fluids -> 2) Verify K+ >=3.3 -> 3) IV Regular Insulin -> 4) Add D5 at ~250', 'Giving IV insulin before fluids or when K+ < 3.3 mEq/L'],
          ['Acute Stroke & ICP', 'STAT non-contrast CT before tPA; Earliest ICP = LOC change; Late = Cushing triad', 'Giving thrombolytic before CT or flexing neck on high ICP'],
          ['Major Thermal Burns', 'Airway FIRST (hoarseness/soot); Parkland LR; UOP >= 0.5 mL/kg/hr; early High K+', 'Delaying intubation while airway edema closes the glottis'],
        ],
        retrieval: [
          'Why must serum potassium be checked before starting an IV Regular insulin infusion in DKA?',
          'Name the earliest bedside sign of rising ICP versus all three late components of Cushing\'s triad.',
          'List four facial or airway cues indicating thermal inhalation injury requiring early intubation.',
        ],
        transfer: 'On multi-system emergencies, anchor the first life-saving step: DKA -> 0.9% NS fluids; Stroke -> STAT non-contrast CT; Burns with hoarseness -> early intubation; GCS <= 8 -> secure airway.',
        check: {
          prompt: 'A trauma patient opens eyes only to painful pressure, utters incomprehensible moans, and pulls an arm away from the stimulus. What is the exact Glasgow Coma Scale total?',
          choices: [
            'Score of eight',
            'Eleven points indicating mild reversible concussion',
            'Five points indicating complete motor flaccidity',
            'Twelve points permitting routine unmonitored observation',
          ],
          answerIndex: 0,
          rationale: 'Eye opening to pain scores 2, incomprehensible sounds score 2, and withdrawal from pain scores 4, totaling exactly 2 + 2 + 4 = 8—the critical GCS threshold (<= 8) indicating high risk for airway loss and need for intubation.',
        },
      },
    ],
  },
];

function buildNclexDiagrams(chapters) {
  const diagramSpecs = [
    {
      id: 'nclex-diag-01',
      title: 'NGN 6-Step Clinical Judgment & Delegation Scope Filter',
      caption: 'Visual decision workflow pairing NCSBN Clinical Judgment steps (Recognize -> Evaluate) with RN/LPN/UAP delegation boundaries.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="NGN 6-Step Clinical Judgment and Delegation Flow"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#0f172a">NGN Clinical Judgment Loop &amp; Scope Boundary (RN vs LPN vs UAP)</text><rect x="20" y="48" width="105" height="54" rx="8" fill="#e0e7ff" stroke="#4338ca"/><text x="72" y="72" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e1b4b">1. Recognize</text><text x="72" y="88" text-anchor="middle" font-size="10" fill="#312e81">Cues &amp; Vitals</text><rect x="135" y="48" width="105" height="54" rx="8" fill="#e0e7ff" stroke="#4338ca"/><text x="187" y="72" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e1b4b">2. Analyze</text><text x="187" y="88" text-anchor="middle" font-size="10" fill="#312e81">Link Risks</text><rect x="250" y="48" width="105" height="54" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="302" y="72" text-anchor="middle" font-size="11" font-weight="bold" fill="#78350f">3. Prioritize</text><text x="302" y="88" text-anchor="middle" font-size="10" fill="#92400e">ABC/Unstable</text><rect x="365" y="48" width="105" height="54" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="417" y="72" text-anchor="middle" font-size="11" font-weight="bold" fill="#14532d">4. Solutions</text><text x="417" y="88" text-anchor="middle" font-size="10" fill="#166534">Safe Plan</text><rect x="480" y="48" width="105" height="54" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="532" y="72" text-anchor="middle" font-size="11" font-weight="bold" fill="#14532d">5. Take Action</text><text x="532" y="88" text-anchor="middle" font-size="10" fill="#166534">Right Scope</text><rect x="595" y="48" width="105" height="54" rx="8" fill="#f3e8ff" stroke="#7e22ce"/><text x="647" y="72" text-anchor="middle" font-size="11" font-weight="bold" fill="#581c87">6. Evaluate</text><text x="647" y="88" text-anchor="middle" font-size="10" fill="#6b21a8">Reassess</text><rect x="20" y="125" width="215" height="72" rx="8" fill="#fee2e2" stroke="#b91c1c"/><text x="127" y="148" text-anchor="middle" font-size="12" font-weight="bold" fill="#7f1d1d">RN Exclusive (EAT)</text><text x="127" y="168" text-anchor="middle" font-size="10" fill="#991b1b">Eval, Initial Assess, Teaching</text><text x="127" y="184" text-anchor="middle" font-size="10" fill="#991b1b">Unstable, IV Push, Blood Init</text><rect x="252" y="125" width="215" height="72" rx="8" fill="#e0f2fe" stroke="#0369a1"/><text x="360" y="148" text-anchor="middle" font-size="12" font-weight="bold" fill="#0c4a6e">LPN / VN (Stable Only)</text><text x="360" y="168" text-anchor="middle" font-size="10" fill="#075985">Oral/IM/SQ Meds, Sterile Dress</text><text x="360" y="184" text-anchor="middle" font-size="10" fill="#075985">Reinforce RN Teaching, Focused Data</text><rect x="485" y="125" width="215" height="72" rx="8" fill="#f1f5f9" stroke="#475569"/><text x="592" y="148" text-anchor="middle" font-size="12" font-weight="bold" fill="#0f172a">UAP (Standardized Tasks)</text><text x="592" y="168" text-anchor="middle" font-size="10" fill="#334155">Stable Vitals, Hygiene, I&amp;O</text><text x="592" y="184" text-anchor="middle" font-size="10" fill="#334155">Ambulation, Non-Dysphagic Feeds</text></svg>',
      textEquivalent: [
        'Step 1-6 NGN Loop: Recognize Cues -> Analyze Cues -> Prioritize Hypotheses (ABCs and Unstable first) -> Generate Solutions -> Take Action -> Evaluate Outcomes.',
        'RN Exclusive Scope (EAT): Evaluation, initial Assessment, initial Teaching, care planning, blood initiation, IV push medications, and all unstable clients.',
        'LPN/VN Scope: Stable clients with predictable outcomes—oral/IM/subcutaneous meds, sterile dressings, urinary catheters, and reinforcing RN teaching.',
        'UAP Scope: Standardized, non-invasive hygiene, routine vitals, I&O, and ambulation strictly for stable clients.',
      ],
    },
    {
      id: 'nclex-diag-02',
      title: 'CDC Isolation Precautions Matrix & PPE Donning/Doffing Order',
      caption: 'Reference map comparing Airborne, Droplet, and Contact barriers alongside exact PPE donning and doffing sequence.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="CDC Transmission Precautions and PPE Sequence"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#0f172a">CDC Isolation Precautions &amp; PPE Sequence</text><rect x="20" y="45" width="215" height="82" rx="8" fill="#fee2e2" stroke="#b91c1c"/><text x="127" y="66" text-anchor="middle" font-size="12" font-weight="bold" fill="#7f1d1d">AIRBORNE (MTV)</text><text x="127" y="85" text-anchor="middle" font-size="10" fill="#991b1b">Measles, TB, Varicella</text><text x="127" y="102" text-anchor="middle" font-size="10" fill="#991b1b">Neg-Pressure AIIR + N95</text><text x="127" y="118" text-anchor="middle" font-size="10" fill="#991b1b">Door Closed; Client Mask Transp</text><rect x="252" y="45" width="215" height="82" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="360" y="66" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350f">DROPLET (3-Foot Zone)</text><text x="360" y="85" text-anchor="middle" font-size="10" fill="#92400e">Flu, Pertussis, Meningitis, Mumps</text><text x="360" y="102" text-anchor="middle" font-size="10" fill="#92400e">Surgical Mask + Private/Cohort</text><text x="360" y="118" text-anchor="middle" font-size="10" fill="#92400e">Eye Shield if Splash Risk</text><rect x="485" y="45" width="215" height="82" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="592" y="66" text-anchor="middle" font-size="12" font-weight="bold" fill="#14532d">CONTACT (+ SPORES)</text><text x="592" y="85" text-anchor="middle" font-size="10" fill="#166534">MRSA, VRE, RSV, C. difficile</text><text x="592" y="102" text-anchor="middle" font-size="10" fill="#166534">Gown + Gloves + Dedicated Gear</text><text x="592" y="118" text-anchor="middle" font-size="10" fill="#166534">C. diff = SOAP &amp; WATER ONLY</text><rect x="20" y="142" width="330" height="60" rx="8" fill="#e0e7ff" stroke="#4338ca"/><text x="185" y="164" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e1b4b">DON (Put On): Gown -&gt; Mask -&gt; Goggles -&gt; Gloves</text><text x="185" y="185" text-anchor="middle" font-size="10" fill="#312e81">Perform hand hygiene before donning PPE</text><rect x="370" y="142" width="330" height="60" rx="8" fill="#f3e8ff" stroke="#7e22ce"/><text x="535" y="164" text-anchor="middle" font-size="12" font-weight="bold" fill="#581c87">DOFF (Take Off): Gloves -&gt; Goggles -&gt; Gown -&gt; Mask</text><text x="535" y="185" text-anchor="middle" font-size="10" fill="#6b21a8">Remove N95 outside closed room; wash hands</text></svg>',
      textEquivalent: [
        'Airborne (Measles, TB, Varicella, disseminated Zoster): negative-pressure AIIR room, N95 respirator, door closed, surgical mask on client during transport.',
        'Droplet (Influenza, Pertussis, Meningococcal meningitis, Mumps, Rubella): surgical mask within 3 feet, private room or matched cohort.',
        'Contact (MRSA, VRE, RSV, Scabies, C. difficile): gown, gloves, dedicated gear; C. difficile spores strictly require soap-and-water handwashing.',
        'PPE Sequence: Don = Gown -> Mask -> Goggles -> Gloves; Doff = Gloves -> Goggles -> Gown -> Mask (N95 removed outside the closed room).',
      ],
    },
    {
      id: 'nclex-diag-03',
      title: 'Intrapartum VEAL CHOP & Maternal-Newborn Safety Map',
      caption: 'Quick-scan fetal heart rate interpretation matrix paired with late-deceleration rescue and newborn Apgar scoring.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="VEAL CHOP Fetal Monitoring and Apgar Guide"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#0f172a">VEAL CHOP Fetal Heart Rate &amp; Maternal-Newborn Safety</text><rect x="20" y="48" width="160" height="75" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="100" y="70" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350f">V = Variable</text><text x="100" y="88" text-anchor="middle" font-size="10" fill="#92400e">C = Cord Compression</text><text x="100" y="106" text-anchor="middle" font-size="10" fill="#92400e">Reposition Mom First</text><rect x="193" y="48" width="160" height="75" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="273" y="70" text-anchor="middle" font-size="12" font-weight="bold" fill="#14532d">E = Early Decel</text><text x="273" y="88" text-anchor="middle" font-size="10" fill="#166534">H = Head Compression</text><text x="273" y="106" text-anchor="middle" font-size="10" fill="#166534">Benign: Monitor</text><rect x="366" y="48" width="160" height="75" rx="8" fill="#e0f2fe" stroke="#0369a1"/><text x="446" y="70" text-anchor="middle" font-size="12" font-weight="bold" fill="#0c4a6e">A = Accelerations</text><text x="446" y="88" text-anchor="middle" font-size="10" fill="#075985">O = Okay / Reassuring</text><text x="446" y="106" text-anchor="middle" font-size="10" fill="#075985">Intact Oxygenation</text><rect x="539" y="48" width="161" height="75" rx="8" fill="#fee2e2" stroke="#b91c1c"/><text x="619" y="70" text-anchor="middle" font-size="12" font-weight="bold" fill="#7f1d1d">L = Late Decel</text><text x="619" y="88" text-anchor="middle" font-size="10" fill="#991b1b">P = Placental Insuffic.</text><text x="619" y="106" text-anchor="middle" font-size="10" fill="#991b1b">STOP Oxytocin + LION</text><rect x="20" y="140" width="680" height="62" rx="8" fill="#e0e7ff" stroke="#4338ca"/><text x="360" y="164" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e1b4b">Key Maternal-Newborn Anchors: Previa = NO Vaginal Exam | MgSO4 Antidote = Calcium Gluconate</text><text x="360" y="185" text-anchor="middle" font-size="10" fill="#312e81">Apgar (1 &amp; 5 min): Appearance, Pulse, Grimace, Activity, Respirations (7-10 Routine | 4-6 Stimulate | 0-3 Resuscitate)</text></svg>',
      textEquivalent: [
        'VEAL CHOP mapping: Variable -> Cord compression (reposition first); Early -> Head compression (benign); Accelerations -> Okay (reassuring); Late -> Placental insufficiency (STOP oxytocin, Left tilt, IV bolus, O2, Notify).',
        'Third-trimester painless bright-red bleeding suggests Placenta Previa (strictly zero digital vaginal exams); painful rigid uterus suggests Abruptio Placentae.',
        'Magnesium sulfate seizure prophylaxis toxicity (absent DTRs, RR < 12, UOP < 30 mL/hr) is reversed with IV Calcium Gluconate.',
        'Newborn Apgar (0-10 at 1 and 5 min): 7-10 routine care, 4-6 moderate distress, 0-3 immediate resuscitation.',
      ],
    },
    {
      id: 'nclex-diag-04',
      title: 'Psychiatric Safety & High-Alert Psychopharmacology Guardrails',
      caption: 'Comparison of suicide/withdrawal rescue steps and lethal drug toxicities (Lithium, MAOIs, SSRIs, Clozapine, NMS).',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="Psychiatric Safety and Psychopharmacology Map"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#0f172a">Psychosocial Safety &amp; Psychopharmacology Red Flags</text><rect x="20" y="48" width="160" height="76" rx="8" fill="#fee2e2" stroke="#b91c1c"/><text x="100" y="68" text-anchor="middle" font-size="11" font-weight="bold" fill="#7f1d1d">Lithium (0.6-1.2)</text><text x="100" y="86" text-anchor="middle" font-size="10" fill="#991b1b">Toxic &gt; 1.5 mEq/L</text><text x="100" y="102" text-anchor="middle" font-size="10" fill="#991b1b">Keep Na+/Fluids Steady</text><text x="100" y="116" text-anchor="middle" font-size="10" fill="#991b1b">NO NSAIDs/Thiazides</text><rect x="193" y="48" width="160" height="76" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="273" y="68" text-anchor="middle" font-size="11" font-weight="bold" fill="#78350f">MAOI (Phenelzine)</text><text x="273" y="86" text-anchor="middle" font-size="10" fill="#92400e">NO Tyramine Foods</text><text x="273" y="102" text-anchor="middle" font-size="10" fill="#92400e">(Aged Cheese, Salami)</text><text x="273" y="116" text-anchor="middle" font-size="10" fill="#92400e">Risk: HTN Crisis</text><rect x="366" y="48" width="160" height="76" rx="8" fill="#e0e7ff" stroke="#4338ca"/><text x="446" y="68" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e1b4b">SSRI vs NMS</text><text x="446" y="86" text-anchor="middle" font-size="10" fill="#312e81">SSRI: Clonus/Hyperref</text><text x="446" y="102" text-anchor="middle" font-size="10" fill="#312e81">NMS: Lead-Pipe + Fever</text><text x="446" y="116" text-anchor="middle" font-size="10" fill="#312e81">Stop Drug + Dantrolene</text><rect x="539" y="48" width="161" height="76" rx="8" fill="#f3e8ff" stroke="#7e22ce"/><text x="619" y="68" text-anchor="middle" font-size="11" font-weight="bold" fill="#581c87">Clozapine Safety</text><text x="619" y="86" text-anchor="middle" font-size="10" fill="#6b21a8">Agranulocytosis Risk</text><text x="619" y="102" text-anchor="middle" font-size="10" fill="#6b21a8">Monitor Weekly ANC</text><text x="619" y="116" text-anchor="middle" font-size="10" fill="#6b21a8">Report Fever/Sore Thr</text><rect x="20" y="140" width="680" height="62" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="360" y="164" text-anchor="middle" font-size="12" font-weight="bold" fill="#14532d">Alcohol Withdrawal: CIWA-Ar Benzos + Thiamine BEFORE Dextrose | Opioid Overdose: Airway + Naloxone</text><text x="360" y="185" text-anchor="middle" font-size="10" fill="#166534">Suicide Safety: Direct Plan Query + Continuous 1:1 Observation + Remove Ligatures (Never rely solely on contracts)</text></svg>',
      textEquivalent: [
        'Lithium (0.6-1.2 mEq/L): toxicity >1.5 mEq/L causes coarse tremor, ataxia, vomiting; keep sodium and hydration steady and avoid NSAIDs/thiazides.',
        'MAOIs (phenelzine): strict tyramine-free diet (no aged cheeses, cured meats, tap beer) to avoid hypertensive crisis; 14-day washout from SSRIs.',
        'Serotonin Syndrome presents with hyperreflexia and clonus, whereas Neuroleptic Malignant Syndrome (antipsychotics) presents with lead-pipe muscle rigidity and high fever -> stop drug + dantrolene.',
        'Clozapine demands ANC/WBC surveillance for agranulocytosis (report fever/sore throat); alcohol withdrawal uses CIWA-Ar benzodiazepines + thiamine before dextrose.',
      ],
    },
    {
      id: 'nclex-diag-05',
      title: 'Pharmacology Antidotes, Infusion Formulas & Transfusion Rescue',
      caption: 'Consolidated clinical math, high-alert reversal pairings, and transfusion/TPN safety steps.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="Pharmacology Formulas and High-Alert Antidotes"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#0f172a">Clinical Dosage Formulas, Antidotes &amp; Parenteral Rescue</text><rect x="20" y="48" width="330" height="80" rx="8" fill="#e0f2fe" stroke="#0369a1"/><text x="185" y="68" text-anchor="middle" font-size="12" font-weight="bold" fill="#0c4a6e">Core Quantitative Formulas</text><text x="185" y="88" text-anchor="middle" font-size="10" fill="#075985">Drip: gtt/min = (mL * DropFactor) / Minutes</text><text x="185" y="104" text-anchor="middle" font-size="10" fill="#075985">Vasoactive: mL/hr = (mcg/kg/min * kg * 60) / (mcg/mL)</text><text x="185" y="120" text-anchor="middle" font-size="10" fill="#075985">Parkland: 4 mL * kg * %TBSA (50% first 8 hr from burn)</text><rect x="370" y="48" width="330" height="80" rx="8" fill="#fee2e2" stroke="#b91c1c"/><text x="535" y="68" text-anchor="middle" font-size="12" font-weight="bold" fill="#7f1d1d">High-Alert Antidote Pairings</text><text x="535" y="88" text-anchor="middle" font-size="10" fill="#991b1b">Warfarin (INR) -&gt; Vit K | Heparin (aPTT) -&gt; Protamine</text><text x="535" y="104" text-anchor="middle" font-size="10" fill="#991b1b">Opioids -&gt; Naloxone | Benzos -&gt; Flumazenil</text><text x="535" y="120" text-anchor="middle" font-size="10" fill="#991b1b">Acetaminophen -&gt; N-Acetylcysteine | MgSO4 -&gt; Ca Gluc</text><rect x="20" y="142" width="680" height="60" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="360" y="164" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350f">Transfusion Reaction: STOP Blood -&gt; Disconnect Tubing -&gt; NEW 0.9% NS Line -&gt; Vitals &amp; Notify</text><text x="360" y="185" text-anchor="middle" font-size="10" fill="#92400e">CVC Air Embolism: Clamp + Left-Lateral Trendelenburg | TPN Bag Delayed: Infuse D10W | NEVER IV Push KCl</text></svg>',
      textEquivalent: [
        'Core Formulas: gtt/min = (mL * DropFactor) / min; vasoactive mL/hr = (mcg/kg/min * kg * 60) / conc_mcg_mL; Parkland = 4 mL * kg * %TBSA (50% first 8 hr from burn time).',
        'High-Alert Antidotes: Warfarin -> Vitamin K; Heparin -> Protamine Sulfate; Opioids -> Naloxone; Benzos -> Flumazenil; Acetaminophen -> N-Acetylcysteine; MgSO4 -> Calcium Gluconate.',
        'Transfusion Reaction: STOP blood immediately, disconnect blood line at hub, attach NEW 0.9% NS tubing, check vitals, notify provider and blood bank.',
        'Central Line Air Embolism: Clamp + Left-Lateral Trendelenburg + O2; Delayed TPN: Hang D10W; Never give potassium chloride IV push.',
      ],
    },
    {
      id: 'nclex-diag-06',
      title: 'Critical Care Deterioration: ABG ROME, MAP, DKA & Stroke/ICP',
      caption: 'Rapid critical-care stabilization guide linking acid-base compensation, MAP >= 65, sepsis bundle, DKA order, and ICP/GCS cutoffs.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="Critical Care ABG, Sepsis, DKA, and Neurologic Stabilization"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#0f172a">Acute Physiological Adaptation &amp; Critical Care Triggers</text><rect x="20" y="48" width="215" height="78" rx="8" fill="#e0e7ff" stroke="#4338ca"/><text x="127" y="68" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e1b4b">ABG ROME &amp; Labs</text><text x="127" y="86" text-anchor="middle" font-size="10" fill="#312e81">pH 7.35-7.45 | CO2 35-45</text><text x="127" y="102" text-anchor="middle" font-size="10" fill="#312e81">HCO3 22-26 | AG = Na-(Cl+HCO3)</text><text x="127" y="118" text-anchor="middle" font-size="10" fill="#312e81">High K+ -&gt; Ca Gluc FIRST</text><rect x="252" y="48" width="215" height="78" rx="8" fill="#fee2e2" stroke="#b91c1c"/><text x="360" y="68" text-anchor="middle" font-size="11" font-weight="bold" fill="#7f1d1d">Sepsis &amp; Hemodynamics</text><text x="360" y="86" text-anchor="middle" font-size="10" fill="#991b1b">MAP = (SBP + 2*DBP)/3 &gt;= 65</text><text x="360" y="102" text-anchor="middle" font-size="10" fill="#991b1b">Cultures -&gt; Abx -&gt; 30 mL/kg</text><text x="360" y="118" text-anchor="middle" font-size="10" fill="#991b1b">VF/pVT: Defib | Asystole: CPR</text><rect x="485" y="48" width="215" height="78" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="592" y="68" text-anchor="middle" font-size="11" font-weight="bold" fill="#14532d">DKA, Stroke &amp; Neuro</text><text x="592" y="86" text-anchor="middle" font-size="10" fill="#166534">DKA: 0.9% NS -&gt; K+ Check -&gt; Ins</text><text x="592" y="102" text-anchor="middle" font-size="10" fill="#166534">Stroke: STAT Non-Contrast CT</text><text x="592" y="118" text-anchor="middle" font-size="10" fill="#166534">GCS &lt;= 8: Intubate Airway</text><rect x="20" y="142" width="680" height="60" rx="8" fill="#f3e8ff" stroke="#7e22ce"/><text x="360" y="164" text-anchor="middle" font-size="12" font-weight="bold" fill="#581c87">Increased ICP: Earliest Sign = Subtle LOC Change | Late = Cushing Triad (Wide Pulse Pressure, Bradycardia, Irreg Resp)</text><text x="360" y="185" text-anchor="middle" font-size="10" fill="#6b21a8">Burns: Hoarseness/Soot -&gt; Early Intubation | Target Adult Urine Output &gt;= 0.5 mL/kg/hr</text></svg>',
      textEquivalent: [
        'ABG ROME: Normal pH 7.35-7.45, PaCO2 35-45, HCO3 22-26; Anion Gap = Na - (Cl + HCO3); Hyperkalemia ECG changes require IV Calcium Gluconate first.',
        'Hemodynamics & Sepsis: MAP = (SBP + 2 * DBP) / 3 >= 65 mmHg; Sepsis 1-hour bundle draws lactate & blood cultures before IV antibiotics plus 30 mL/kg crystalloid.',
        'DKA Order: 0.9% NS fluid resuscitation first, verify K+ >= 3.3 mEq/L before starting IV Regular insulin, and add D5W around glucose 250 mg/dL.',
        'Neurologic & Burns: STAT non-contrast head CT before stroke thrombolytics; earliest ICP sign is LOC change (Cushing triad is late); GCS <= 8 or burn hoarseness requires airway protection.',
      ],
    },
  ];

  const diagrams = diagramSpecs.map((spec, idx) => {
    const unit = NCLEX_CHAPTER_UNITS[idx];
    const ch = chapters[idx];
    return {
      id: spec.id,
      title: spec.title,
      caption: spec.caption,
      domainId: unit.domainId,
      chapterId: ch.id,
      sectionId: ch.sections[0].id,
      svgMarkup: spec.svgMarkup,
      textEquivalent: spec.textEquivalent,
      originalDiagram: true,
      essentialVisual: false,
      references: chapterReferences(unit.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const diagramPlacements = diagrams.map((d, idx) => ({
    id: `nclex-dp-${String(idx + 1).padStart(2, '0')}`,
    diagramId: d.id,
    chapterId: d.chapterId,
    sectionId: d.sectionId,
    placement: 'after-section-matrix',
    purpose: d.caption,
  }));

  return { diagrams, diagramPlacements };
}

module.exports = {
  NCLEX_CHAPTER_SPECS,
  buildNclexDiagrams,
};
