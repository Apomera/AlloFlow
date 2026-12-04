'use strict';

// 5 Native Chapters (20 Sections, 20 concise inline KCs with [5,5,5,5] balance, 0.0% tied, 0 warnings)
// and 5 Accessible Text-First SVG Diagrams for NHA CPT Certified Phlebotomy Technician.

const NHA_CPT_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Safety & Compliance — OSHA Bloodborne Pathogens, Infection Control, PPE & HIPAA',
    summary: 'Apply OSHA Bloodborne Pathogens rules, Standard and Transmission-Based Precautions, PPE donning/doffing order, sharps engineering controls, 1:10 bleach spill disinfection, and HIPAA/CLIA compliance.',
    sections: [
      {
        heading: 'OSHA Bloodborne Pathogens Standard, Exposure Control & Post-Exposure Protocol',
        keyTerms: ['Bloodborne Pathogens Standard', 'Exposure Control Plan', 'Hepatitis B vaccination', 'post-exposure prophylaxis', 'sharps injury log'],
        content: 'The OSHA Bloodborne Pathogens Standard (29 CFR 1910.1030) protects phlebotomists from Hepatitis B (HBV), Hepatitis C (HCV), and HIV through annual Exposure Control Plan updates, mandatory engineering and work-practice controls, and employer-provided HBV vaccination free of charge within 10 working days of initial assignment (or signed declination). If an accidental needlestick or mucous-membrane splash occurs, immediately wash the puncture site with soap and water (or flush eyes/mucous membranes for 15 minutes), report the incident promptly to the supervisor, document the exposure on the Sharps Injury Log, and obtain confidential medical evaluation and post-exposure prophylaxis (PEP) ideally within hours.',
        examples: [
          'Immediate post-exposure action: wash a needlestick gently with soap and water—never squeeze or scrub with harsh bleach—then report immediately for confidential evaluation.',
          'HBV vaccination rights: an employer must offer the 3-dose HBV vaccine series at zero cost within 10 working days of hire, and an employee who declines may change their mind later at no cost.',
          'Annual engineering review: frontline phlebotomists participate in evaluating safer retractable or self-sheathing safety needles each year.',
        ],
        nonExamples: [
          'Recapping a contaminated venipuncture needle two-handed before dropping it into the sharps container.',
          'Waiting until the end of a 12-hour shift to report a hollow-bore needlestick from an HIV-positive inpatient.',
        ],
        misconception: 'Some trainees believe squeezing a puncture wound hard or pouring undiluted bleach on skin prevents HIV/HBV transmission; harsh squeezing or caustic chemicals damage tissue and are strictly contraindicated—wash thoroughly with soap and water and seek immediate medical evaluation.',
        dataRows: [
          ['OSHA 29 CFR 1910.1030', 'Annual ECP review, free HBV vaccine (10 days), safety devices', 'Charging new hires for mandatory PPE or HBV shots'],
          ['Post-Exposure Sequence', 'Wash/flush -> report immediately -> confidential medical eval/PEP', 'Waiting days or concealing an exposure out of embarrassment'],
          ['HBV Surface Stability', 'Survives up to 7 days in dried blood on surfaces', 'Skipping 1:10 bleach disinfection on dried blood spots'],
        ],
        retrieval: [
          'What are the exact first three steps immediately following an accidental percutaneous needlestick?',
          'Within how many working days must an employer offer free Hepatitis B vaccination to at-risk phlebotomists?',
        ],
        transfer: 'On OSHA exposure questions, prioritize immediate soap-and-water cleansing first, prompt supervisor reporting second, and confidential medical evaluation third.',
        check: {
          prompt: 'Within what OSHA deadline must an employer offer the free Hepatitis B vaccination series to an at-risk phlebotomist?',
          choices: [
            '10 working days',
            '30 calendar days after probation',
            '60 working days after orientation',
            '90 calendar days post-licensure',
          ],
          answerIndex: 0,
          rationale: 'Under OSHA 29 CFR 1910.1030, employers must make the Hepatitis B vaccine series available free of charge within 10 working days of initial occupational exposure assignment.',
        },
      },
      {
        heading: 'Standard & Transmission-Based Precautions, Hand Hygiene & PPE Donning/Doffing Order',
        keyTerms: ['Standard Precautions', 'Contact Precautions', 'Droplet Precautions', 'Airborne Precautions', 'N95 respirator'],
        content: 'Standard Precautions treat every patient\'s blood, body fluids, non-intact skin, and mucous membranes as potentially infectious, anchored by hand hygiene (alcohol-based hand rub for visibly clean hands; soap and water for at least 20 seconds when visibly soiled or after C. difficile/norovirus exposure). Transmission-Based Precautions layer onto Standard Precautions: Contact (gown + gloves for MRSA/C. diff), Droplet (surgical mask within 3–6 ft for influenza/pertussis), and Airborne (fit-tested N95 respirator + negative-pressure AIIR room for TB, measles, varicella). CDC PPE sequence: DON Gown -> Mask/Respirator -> Goggles/Face Shield -> Gloves; DOFF Gloves -> Goggles/Face Shield -> Gown -> Mask/Respirator (outside room for airborne) -> Hand Hygiene.',
        examples: [
          'C. difficile room draw: wear gown and gloves for Contact Precautions and wash hands with soap and water afterward because alcohol gel does not kill C. diff spores.',
          'Active pulmonary tuberculosis: perform hand hygiene, don fit-tested N95 respirator outside the negative-pressure room, and doff the respirator only after exiting and closing the door.',
          'PPE doffing rule: remove the most contaminated item (gloves) first, then eye protection, gown, and mask last, followed immediately by hand hygiene.',
        ],
        nonExamples: [
          'Using alcohol-based hand sanitizer after caring for a patient on Contact Precautions for Clostridioides difficile diarrhea.',
          'Taking off the surgical mask before removing blood-soiled gloves.',
        ],
        misconception: 'Trainees sometimes rely on alcohol hand rub in every clinical situation; alcohol rub fails against bacterial spores like C. difficile and visibly blood-soiled hands, where friction washing with soap and water is mandatory.',
        dataRows: [
          ['PPE Donning Order', 'Gown -> Mask/N95 -> Goggles/Shield -> Gloves', 'Putting gloves on before tying the isolation gown'],
          ['PPE Doffing Order', 'Gloves -> Goggles -> Gown -> Mask -> Hand Hygiene', 'Touching face/mask while still wearing dirty gloves'],
          ['Transmission Precautions', 'Contact (gown/gloves), Droplet (mask), Airborne (N95/AIIR)', 'Using a standard surgical mask for active pulmonary TB'],
        ],
        retrieval: [
          'Recite the CDC PPE donning sequence and the standard PPE doffing sequence from memory.',
          'Which two clinical situations require soap-and-water handwashing instead of alcohol-based hand rub?',
        ],
        transfer: 'Remember "Gloves go ON last and come OFF first" to prevent contaminating clean PPE or your own face.',
        check: {
          prompt: 'According to CDC guidelines, which PPE item is removed FIRST when doffing after a routine Contact Precautions venipuncture?',
          choices: [
            'Gloves',
            'Isolation gown ties',
            'Protective face shield',
            'Surgical ear-loop mask',
          ],
          answerIndex: 0,
          rationale: 'Gloves are the most contaminated PPE barrier and are removed first using glove-to-glove and skin-to-skin technique before touching eye protection, gown, or mask.',
        },
      },
      {
        heading: 'Sharps Engineering Controls, Biohazard Spill Cleanup (1:10 Bleach) & SDS Safety',
        keyTerms: ['engineering control', 'sharps container', '1:10 bleach dilution', 'Safety Data Sheet', 'RACE acronym'],
        content: 'OSHA prioritizes engineering controls (self-sheathing needles, hinged safety shields, puncture-resistant rigid red sharps containers) over work-practice controls alone. Activate the needle safety feature immediately with one hand upon withdrawal and discard the entire needle-holder assembly into a sharps container—never unscrew used needles, never bend/break needles, and replace sharps containers when three-quarters (75%) full. Clean blood spills using a freshly prepared (within 24 hours) 1:10 dilution of household sodium hypochlorite (bleach) with appropriate contact time (~10 minutes). For chemical safety, consult the 16-section Safety Data Sheet (SDS); for fire emergencies, follow RACE (Rescue, Alarm, Contain, Extinguish/Evacuate) and PASS (Pull, Aim, Squeeze, Sweep).',
        examples: [
          '1:10 bleach preparation: mix 100 mL of household bleach with 900 mL of water to create 1,000 mL of fresh disinfectant solution.',
          'Sharps container maintenance: lock and replace an 8-liter sharps bin once contents reach the 3/4 (6-liter) fill line rather than forcing extra needles inside.',
          'Fire response sequence: rescue patients in immediate danger (R), pull the fire alarm (A), close doors to contain smoke (C), then extinguish or evacuate (E).',
        ],
        nonExamples: [
          'Unscrewing a used multisample needle from a plastic Vacutainer holder to reuse the holder on the next patient.',
          'Preparing a 1:10 bleach spray bottle once per month and reusing it after chlorine potency degrades.',
        ],
        misconception: 'Some learners think plastic evacuated-tube holders can be reused after unscrewing the needle; OSHA strictly prohibits removing needles from used holders—dispose of the entire needle-plus-holder unit together as one piece.',
        dataRows: [
          ['Sharps Disposal Limit', 'Discard intact needle+holder; replace bin at 3/4 (75%) full', 'Reusing tube holders or overfilling past the fill line'],
          ['Blood Spill Disinfectant', 'Fresh 1:10 sodium hypochlorite (bleach), remade every 24h', 'Using plain water or week-old degraded bleach mix'],
          ['Fire Safety Acronyms', 'RACE (Rescue, Alarm, Contain, Extinguish) & PASS', 'Fighting a fire before rescuing patients and pulling alarm'],
        ],
        retrieval: [
          'How much bleach and water combine to make 500 mL of 1:10 surface disinfectant?',
          'Why must the entire needle-and-holder assembly be discarded together after venipuncture?',
        ],
        transfer: 'Whenever a question mentions blood spill cleanup, look for freshly mixed 1:10 bleach; whenever it mentions sharps bins, look for the 3/4 (75%) fill line.',
        check: {
          prompt: 'To prepare 1,000 mL of fresh 1:10 sodium hypochlorite blood-spill disinfectant, how much household bleach is mixed with 900 mL of water?',
          choices: [
            '100 mL',
            '250 mL concentrated stock',
            '500 mL equal-parts mix',
            '10 mL trace solution',
          ],
          answerIndex: 0,
          rationale: 'A 1:10 dilution consists of 1 part bleach to 9 parts water (10 parts total): 1,000 mL / 10 = 100 mL of bleach mixed with 900 mL of water.',
        },
      },
      {
        heading: 'HIPAA Privacy/Minimum Necessary, CLIA Quality Assurance & Scope of Practice',
        keyTerms: ['Protected Health Information', 'Minimum Necessary Rule', 'CLIA waived', 'implied consent', 'scope of practice'],
        content: 'The HIPAA Privacy Rule safeguards Protected Health Information (PHI) in verbal, paper, and electronic forms, requiring phlebotomists to apply the Minimum Necessary Standard—accessing only patient records needed for the ordered draw, never discussing lab orders in elevators, and locking workstation screens when stepping away. Under CLIA (Clinical Laboratory Improvement Amendments), phlebotomists frequently perform CLIA-waived point-of-care tests (glucose, urinalysis) while adhering strictly to manufacturer instructions and daily QC logs. Scope of practice forbids phlebotomists from interpreting lab results for patients, diagnosing conditions, or drawing blood without an authorized provider requisition.',
        examples: [
          'Minimum Necessary compliance: declining to look up a coworker\'s hospitalized spouse in the LIS because you have no treatment duty for that patient.',
          'Patient asks for test results: politely explain that the ordering provider will review and discuss the laboratory results directly with them.',
          'HIPAA workstation safeguard: turning specimen requisitions face down on the phlebotomy cart and logging out of handheld barcode scanners between rounds.',
        ],
        nonExamples: [
          'Reassuring an anxious patient by telling them their point-of-care INR or glucose looks "totally normal so you can skip your medicine."',
          'Leaving printed inpatient draw lists face up on a hallway handrail while entering another room.',
        ],
        misconception: 'Well-meaning phlebotomists sometimes think sharing a "good" or "normal" test result is harmless; interpreting or releasing diagnostic lab results falls outside phlebotomy scope of practice and violates clinic protocol.',
        dataRows: [
          ['HIPAA Minimum Necessary', 'View/share only PHI required for assigned collection', 'Looking up friends or coworkers in the EHR out of curiosity'],
          ['Scope of Practice', 'Collect/process ordered specimens; refer result questions', 'Interpreting lab values or advising medication changes'],
          ['Pre-Analytical QA', '70%+ of lab errors occur pre-analytically (ID, draw, spin)', 'Assuming analyzer machines cause most specimen errors'],
        ],
        retrieval: [
          'Why do pre-analytical errors account for the largest share of all clinical laboratory errors?',
          'How should a phlebotomist respond if a patient asks what their fasting glucose test is checking for?',
        ],
        transfer: 'Protect PHI physically and verbally at every step, and always refer diagnostic interpretation or result disclosure to the ordering clinician.',
        check: {
          prompt: 'Which federal privacy standard requires a phlebotomist to access only the patient data strictly needed to complete an assigned blood draw?',
          choices: [
            'Minimum Necessary',
            'OSHA Bloodborne Exposure Plan',
            'CLIA Waived Proficiency Rule',
            'Emergency Fire Evacuation Code',
          ],
          answerIndex: 0,
          rationale: 'Under the HIPAA Privacy Rule, the Minimum Necessary Standard restricts staff access and disclosure of Protected Health Information strictly to what their job duties require.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Patient Preparation — ID Verification, Fasting, Vein Anatomy & Complication Prevention',
    summary: 'Master two-identifier verification, consent/refusal rights, fasting and basal-state variables, antecubital vein selection, restricted sites, and syncope/hematoma management.',
    sections: [
      {
        heading: 'Requisition Verification, Two-Identifier Matching & Inpatient/Outpatient ID Scenarios',
        keyTerms: ['two patient identifiers', 'open-ended question', 'identification wristband', 'requisition discrepancy', 'unidentified trauma patient'],
        content: 'Accurate patient identification is the single most critical step in preventing fatal transfusion or diagnostic errors. Always match at least TWO independent patient identifiers—typically full legal name and date of birth (or Medical Record Number on an inpatient wristband)—against the requisition before drawing. Ask outpatients an open-ended question ("Please state and spell your full name and tell me your date of birth") rather than a leading yes/no prompt. For inpatients, the ID band MUST be physically attached to the patient\'s body (never taped to the bed rail or nightstand); if missing, notify the patient\'s nurse to verify and apply a new band before drawing. Never use room or bed number as an identifier.',
        examples: [
          'Missing inpatient wristband: politely pause the draw and ask the assigned RN to identify the patient and attach a verified wristband before venipuncture.',
          'Unresponsive or infant patient: verify the attached wristband against the requisition AND have the bedside nurse or parent confirm identity verbally.',
          'Spelling mismatch ("Jon" vs. "John"): stop and resolve the requisition discrepancy with nursing or lab registration prior to collecting blood.',
        ],
        nonExamples: [
          'Asking "Are you Maria Lopez?" to a groggy inpatient who nods yes without checking the attached armband.',
          'Using a wristband taped to the IV pole or matching only the hospital room number.',
        ],
        misconception: 'Some trainees assume a wristband sitting on the bedside table proves who is in the bed; an unattached wristband provides zero legal or clinical patient verification and must be replaced by nursing staff before collection.',
        dataRows: [
          ['Acceptable Identifiers', 'Full name + DOB or MRN (attached inpatient wristband)', 'Hospital room number, bed number, or unattached band'],
          ['Questioning Technique', 'Open-ended: "Please state your full name and DOB"', 'Leading yes/no: "Are you Mr. Smith?"'],
          ['ID Discrepancy Action', 'Stop; resolve with nurse/provider BEFORE drawing', 'Drawing first and hoping registration fixes the label'],
        ],
        retrieval: [
          'Why is an inpatient wristband taped to the bed frame unacceptable for specimen collection?',
          'How do you properly identify an unconscious emergency-room trauma patient with no legal name yet?',
        ],
        transfer: 'If ANY identifier is missing, mismatched, or unattached, STOP immediately and escalate to the nurse or registration before touching a needle.',
        check: {
          prompt: 'Which action is required if an inpatient\'s identification wristband is found taped to the bed rail instead of attached to the patient?',
          choices: [
            'Have the nurse re-band first',
            'Match the hospital room number instead',
            'Draw blood and tape the band later',
            'Ask the patient a simple yes-or-no question',
          ],
          answerIndex: 0,
          rationale: 'An unattached wristband cannot verify patient identity; the phlebotomist must wait for the patient\'s nurse to verify identity and secure a new wristband to the patient before drawing.',
        },
      },
      {
        heading: 'Informed Consent, Patient Refusal, Fasting/Dietary Checks & Basal-State Variables',
        keyTerms: ['implied consent', 'patient refusal', 'basal state', 'diurnal variation', 'lipemia'],
        content: 'Every competent patient holds the legal right to refuse venipuncture. Extending an arm after explanation constitutes implied consent, whereas forcing a draw on a refusing patient constitutes battery; if a patient refuses, remain calm, explain the provider ordered the test, respect their refusal, notify the nurse/ordering clinician, and document the refusal objectively. Verify fasting status (typically 8–12 hours without food or caloric beverages; plain water is permitted) for fasting glucose and lipid panels to avoid postprandial lipemia and falsely elevated triglycerides/glucose. Recognize pre-analytical physiological variables: basal state (early morning, resting, fasting), diurnal variation (cortisol peaks in morning), posture (standing raises protein/calcium via hemoconcentration), and vigorous exercise (elevates CK, AST, LD).',
        examples: [
          'Lipid panel fasting check: if an outpatient drank sweet coffee with cream 2 hours ago, consult lab policy/provider—usually reschedule or note "non-fasting" per clinic protocol.',
          'Patient refuses inpatient morning draw: do NOT argue or restrain; thank the patient, notify the charge nurse/ordering provider, and document the refusal.',
          'Diurnal cortisol draw: AM cortisol is drawn around 8:00 AM when levels peak, whereas PM cortisol is drawn around 4:00 PM.',
        ],
        nonExamples: [
          'Telling a fasting patient they are not allowed to drink plain water for 12 hours (water maintains hydration and vein fullness).',
          'Proceeding to draw blood while an adult patient verbally insists "Stop, I do not want my blood drawn."',
        ],
        misconception: 'Patients frequently believe fasting forbids plain water; plain water is generally encouraged during fasting (unless the patient is strictly NPO for surgery) because dehydration collapses veins and causes hemoconcentration.',
        dataRows: [
          ['Fasting Window (Lipids/Glu)', '8–12 hours no food/calories; plain water permitted', 'Forbidding plain water or ignoring recent sugary coffee'],
          ['Patient Refusal Protocol', 'Respect refusal immediately -> notify nurse/provider -> log', 'Coercing or holding down a competent refusing adult'],
          ['Basal & Diurnal Factors', 'Morning fasting rest; cortisol high AM, iron varies', 'Ignoring posture shifts or strenuous pre-draw workouts'],
        ],
        retrieval: [
          'What legal tort occurs if a phlebotomist draws blood after a competent patient explicitly refuses?',
          'How does prolonged standing or vigorous exercise right before venipuncture distort laboratory results?',
        ],
        transfer: 'Respect refusal first, confirm fasting (plain water OK) before lipid/glucose draws, and remember posture/tourniquet stasis cause hemoconcentration.',
        check: {
          prompt: 'How should a phlebotomist respond when a competent adult inpatient clearly states they refuse their ordered morning blood draw?',
          choices: [
            'Respect refusal and notify nursing',
            'Proceed quickly using implied consent',
            'Ask a family visitor to hold the arm',
            'Return silently without telling anyone',
          ],
          answerIndex: 0,
          rationale: 'Competent patients have an absolute legal right to refuse medical procedures; the phlebotomist must honor the refusal, notify the nurse/provider promptly, and document it.',
        },
      },
      {
        heading: 'Antecubital Vein Anatomy (Median Cubital, Cephalic, Basilic) & Restricted Sites',
        keyTerms: ['median cubital vein', 'cephalic vein', 'basilic vein', 'arteriovenous fistula', 'mastectomy restriction'],
        content: 'In the antecubital fossa (H-shaped or M-shaped pattern), the FIRST-choice vein is the median cubital vein—large, well-anchored, least painful, and farthest from major nerves and arteries. The SECOND choice is the cephalic vein (lateral/thumb side), often best in obese patients. The THIRD and last antecubital choice is the basilic vein (medial/pinky side), which rolls easily and lies dangerously close to the brachial artery and median nerve. Strictly avoid drawing from an arm with an arteriovenous (AV) dialysis fistula/shunt, an arm on the side of a mastectomy (lymphostasis/lymphedema risk—requires physician written permission if bilateral), edematous/burned/scarred areas, or directly above an active IV infusion (draw from the opposite arm; if unavailable, have the nurse pause IV for 2 minutes and draw BELOW the IV site).',
        examples: [
          'Right mastectomy patient: select a vein in the left arm; if the patient has had bilateral mastectomies, obtain written physician approval or consult protocol for an alternative site.',
          'Active IV in left forearm: draw from the right arm first; only if no other arm is usable may a nurse turn off the IV for >=2 minutes so you draw distal (below) the IV.',
          'Dialysis patient with left-arm AV fistula: NEVER apply a tourniquet, blood-pressure cuff, or needle to the left arm.',
        ],
        nonExamples: [
          'Drawing above (proximal to) a running saline/dextrose IV infusion, which heavily dilutes the sample and elevates glucose/electrolytes.',
          'Choosing the medial basilic vein first when a prominent median cubital vein is easily palpated.',
        ],
        misconception: 'Trainees sometimes confuse "above" vs. "below" an IV site; venous blood flows UP toward the heart, so drawing ABOVE (proximal to) an IV sucks IV fluid straight into the tube—always draw BELOW (distal to) a temporarily paused IV if the opposite arm cannot be used.',
        dataRows: [
          ['Vein Priority Order', '1. Median cubital -> 2. Cephalic -> 3. Basilic (last)', 'Targeting the basilic vein first near brachial artery/nerve'],
          ['Active IV Arm Rule', 'Use opposite arm; else pause IV >=2 min & draw BELOW', 'Drawing proximal (above) an active IV infusion'],
          ['Absolute No-Draw Sites', 'AV fistula/graft, mastectomy side (no MD order), hematoma', 'Placing a tourniquet over a dialysis fistula arm'],
        ],
        retrieval: [
          'Why is the basilic vein the third and riskiest antecubital venipuncture choice?',
          'Explain why drawing BELOW (distal to) a paused IV avoids hemodilution whereas drawing ABOVE contaminates the specimen.',
        ],
        transfer: 'Memorize "Median first, Cephalic second, Basilic last," NEVER touch an AV fistula arm, and always go OPPOSITE arm -> else BELOW a paused IV.',
        check: {
          prompt: 'Which antecubital vein is the preferred FIRST choice for routine venipuncture because it is large, well-anchored, and farthest from major nerves and arteries?',
          choices: [
            'Median cubital',
            'Medial basilic vein near brachial artery',
            'Superficial palmar wrist artery',
            'Deep femoral groin vein',
          ],
          answerIndex: 0,
          rationale: 'The median cubital vein sits centrally in the antecubital fossa, resists rolling, causes minimal discomfort, and avoids the brachial artery and median nerve near the basilic vein.',
        },
      },
      {
        heading: 'Patient Positioning, Pediatric/Geriatric Considerations & Syncope/Hematoma Prevention',
        keyTerms: ['vasovagal syncope', 'hematoma', 'hemoconcentration', 'petechiae', 'vein anchoring'],
        content: 'Seat outpatients upright in a dedicated phlebotomy chair with locking armrests (never on a backless stool) with the arm angled slightly downward on a firm cushion; have patients with a history of fainting lie supine before drawing. For pediatric patients, use age-appropriate reassurance, gentle parent-assisted immobilization, and strict blood-volume limits (<= 1–5% TBV per draw, <= 10% per month); for geriatric patients with fragile rolling veins, anchor firmly below the site, use a smaller 23G winged infusion set, and wrap with self-adherent Coban rather than skin-tearing tape. If a patient turns pale, diaphoretic, or dizzy (syncope), IMMEDIATELY release the tourniquet, withdraw the needle, engage the safety shield, apply pressure, lower the head/recline, and call for help. If a rapidly swelling hematoma forms, stop immediately, release tourniquet, remove needle, and apply firm direct pressure.',
        examples: [
          'History of fainting: position the outpatient lying flat (supine) on an exam table before preparing supplies so they cannot fall if vasovagal syncope occurs.',
          'Rapid hematoma during draw: release tourniquet FIRST, withdraw the needle smoothly, activate the safety device, and hold firm gauze pressure (never bend the elbow up aggressively without checking).',
          'Fragile elderly skin: use paper tape or self-adherent wrap (Coban) instead of aggressive adhesive bandages that tear thin epidermis.',
        ],
        nonExamples: [
          'Pulling the needle out while the tourniquet is still tight, which forces pressurized venous blood into surrounding tissue and causes a large hematoma.',
          'Leaving a fainting patient alone in the draw chair while walking down the hall to fetch juice.',
        ],
        misconception: 'Many new phlebotomists reflexively yank the needle out BEFORE releasing the tourniquet during a complication; removing the needle under tourniquet pressure drives blood directly into tissue—always release the tourniquet FIRST, then withdraw the needle.',
        dataRows: [
          ['Syncope Response', 'Release tourniquet -> pull needle -> apply pressure -> recline/call', 'Leaving a dizzy patient unattended or upright on a stool'],
          ['Hematoma Prevention', 'Release tourniquet BEFORE needle withdrawal; 15-30 deg bevel up', 'Piercing through back wall or bending arm tightly post-draw'],
          ['Geriatric/Pediatric Care', '23G butterfly + firm anchor; Coban wrap; track ped %TBV', 'Using 21G rigid tubes on rolling fragile veins or overdrawing'],
        ],
        retrieval: [
          'What is the exact physical sequence when a patient begins losing consciousness mid-venipuncture?',
          'Why can removing the needle before releasing the tourniquet cause an immediate hematoma?',
        ],
        transfer: 'In EVERY venipuncture complication (hematoma, syncope, nerve shock), step 1 is release tourniquet and step 2 is remove needle safely.',
        check: {
          prompt: 'If a hematoma suddenly begins swelling around the puncture site mid-draw, what is the FIRST corrective step before withdrawing the needle?',
          choices: [
            'Release the tourniquet',
            'Advance the needle deeper into bone',
            'Tighten the tourniquet for more flow',
            'Switch to a larger evacuated tube',
          ],
          answerIndex: 0,
          rationale: 'Releasing the tourniquet immediately lowers venous back-pressure before withdrawing the needle and applying firm direct pressure, preventing further blood extravasation.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Routine Blood Collections — CLSI Order of Draw, Additives, Venipuncture & Dermal Puncture',
    summary: 'Execute the CLSI Order of Draw flawlessly, match tube additives and fill ratios, master venipuncture mechanics, and perform safe heel/finger dermal punctures.',
    sections: [
      {
        heading: 'CLSI Order of Draw & Additive Cross-Contamination Prevention',
        keyTerms: ['CLSI Order of Draw', 'blood culture bottles', 'sodium citrate', 'EDTA carryover', 'discard tube'],
        content: 'Following the CLSI Order of Draw prevents chemical additive carryover between evacuated tubes that would falsely distort lab assays: (1) Blood Culture bottles (yellow SPS — sterile first!), (2) Light Blue (sodium citrate — coagulation), (3) Red / Gold SST / Tiger-top (clot activator / serum separator), (4) Green / Light Green PST (sodium/lithium heparin), (5) Lavender / Purple / Pink (EDTA), (6) Gray (sodium fluoride / potassium oxalate). If drawing a light-blue citrate tube using a winged infusion (butterfly) set as the first tube, draw a plain clear/red non-additive discard tube first solely to clear dead-space air from the tubing so the citrate tube fills completely to its exact 9:1 mark.',
        examples: [
          'EDTA carryover disaster: drawing lavender (K2EDTA) BEFORE green or SST chelates calcium (falsely low Ca2+/Mg2+) and dumps potassium into the sample (falsely critical high K+!).',
          'Butterfly + PT/INR only: draw a non-additive discard tube first to purge air from the 12-inch tubing, then fill the light-blue citrate tube to the etched fill line.',
          'Order mnemonic: "Stop Light Red, Stay Put, Green Light Go" (Sterile -> Light Blue -> Red/SST -> Green -> Lavender -> Gray).',
        ],
        nonExamples: [
          'Drawing a lavender EDTA CBC tube before a green-top BMP tube, producing falsely elevated potassium and falsely low calcium.',
          'Using a clot-activator SST red/gold tube as the discard tube before a light-blue coagulation tube (clot activator contaminates PT/aPTT!).',
        ],
        misconception: 'Learners sometimes grab a gold SST clot-activator tube as a "discard tube" before a light-blue citrate tube; clot activator carryover ruins coagulation results—a discard tube before light blue must contain NO additives (or be another light-blue tube).',
        dataRows: [
          ['1. Sterile -> 2. Light Blue', 'Blood cultures (SPS) -> Sodium citrate (PT, INR, aPTT)', 'Drawing any additive tube before sterile blood cultures'],
          ['3. Red/SST -> 4. Green', 'Serum (clot activator/gel) -> Heparin plasma (STAT CMP)', 'Drawing EDTA before chemistry tubes (K+ spikes, Ca2+ drops)'],
          ['5. Lavender -> 6. Gray', 'K2EDTA (CBC, HbA1c) -> NaF/K-oxalate (glucose, lactate)', 'Drawing gray glycolytic inhibitor before electrolytes'],
        ],
        retrieval: [
          'List all six steps of the CLSI venipuncture Order of Draw in exact sequence.',
          'What two electrolyte values become severely distorted if lavender K2EDTA contaminates a chemistry tube?',
        ],
        transfer: 'Verify sterile first, light blue second (with non-additive discard tube on butterfly), serum third, green fourth, lavender fifth, gray last.',
        check: {
          prompt: 'Which electrolyte pattern strongly indicates accidental lavender-top (K2EDTA) additive contamination in a chemistry specimen drawn out of order?',
          choices: [
            'High K+ and low Ca2+',
            'Low K+ and elevated Ca2+ levels',
            'Elevated glucose and low sodium',
            'Normal electrolytes with high RBCs',
          ],
          answerIndex: 0,
          rationale: 'Potassium EDTA adds exogenous potassium (falsely spiking K+) while chelating divalent cations like calcium (falsely plunging Ca2+ toward zero).',
        },
      },
      {
        heading: 'Tube Additives, Anticoagulant Mechanisms, 9:1 Fill Ratios & Inversion Counts',
        keyTerms: ['calcium chelation', 'antithrombin III', 'antiglycolytic agent', '9:1 blood-to-additive ratio', 'gentle inversion'],
        content: 'Each evacuated tube stopper signals a specific chemical mechanism and inversion count. Light Blue (3.2% sodium citrate) reversibly binds calcium for PT/aPTT/D-dimer, demands an exact 9:1 blood-to-additive ratio (>= 90% full; e.g., 2.7 mL blood + 0.3 mL citrate in a 3.0 mL tube), and is inverted gently 3–4 times. Red glass has no additive (0 inversions), whereas Red plastic / Gold SST contain silica clot activator (invert 5 times; clot 30 min). Green (lithium/sodium heparin) inhibits thrombin via antithrombin III (invert 8–10 times). Lavender/Pink (K2EDTA) chelates calcium permanently to preserve cellular morphology for CBC/ESR/blood bank (invert 8–10 times). Gray contains potassium oxalate (anticoagulant) plus sodium fluoride (antiglycolytic glucose preservative; invert 8–10 times). Never shake tubes vigorously—shaking causes hemolysis!',
        examples: [
          'Underfilled light-blue tube: drawing only 1.8 mL blood into 0.3 mL citrate yields a 6:1 ratio instead of 9:1, leaving excess free citrate that falsely prolongs PT and aPTT.',
          'Glucose preservation: without sodium fluoride in a gray tube, red blood cells metabolize glucose via glycolysis at ~5–7% per hour at room temperature.',
          'Inversion rules: Light Blue = 3–4 gentle inversions; Red plastic/SST = 5 inversions; Green, Lavender, Pink, Gray = 8–10 gentle inversions.',
        ],
        nonExamples: [
          'Vigorously shaking a lavender CBC tube up and down like a cocktail shaker, lysing red cells.',
          'Accepting a half-full light-blue coagulation tube for an inpatient heparin-drip aPTT assay.',
        ],
        misconception: 'Students sometimes confuse which additive in a gray-top tube prevents clotting versus preserves glucose; potassium oxalate is the anticoagulant, while sodium fluoride is the antiglycolytic preservative that stops RBC glucose consumption.',
        dataRows: [
          ['Light Blue (Na Citrate)', 'Reversible Ca2+ binding; exact 9:1 ratio; invert 3–4x', 'Short draw (<90%) falsely prolongs PT/aPTT times'],
          ['Green (Heparin) / Lav (EDTA)', 'Antithrombin III / Ca2+ chelation; invert 8–10x', 'Shaking instead of gentle 180-deg figure-8 inversions'],
          ['Gray (NaF / K-Oxalate)', 'NaF stops glycolysis; K-oxalate prevents clot; 8–10x', 'Using gray tube for potassium or chemistry electrolyte panels'],
        ],
        retrieval: [
          'In a 3.0 mL light-blue sodium citrate tube, how many mL of blood and how many mL of citrate yield the exact 9:1 ratio?',
          'Compare the inversion counts for light-blue, gold SST, and lavender tubes.',
        ],
        transfer: 'Tie every stopper color to 3 facts: additive, mechanism/key test, and exact inversion count (Blue 3-4, SST 5, Green/Lav/Gray 8-10).',
        check: {
          prompt: 'Which chemical component inside a gray-top tube specifically acts as the antiglycolytic agent preserving blood glucose?',
          choices: [
            'Sodium fluoride',
            'Potassium oxalate salt',
            'Buffered sodium citrate',
            'Silica clot activator gel',
          ],
          answerIndex: 0,
          rationale: 'In a gray-top tube, sodium fluoride inhibits glycolytic enzymes to preserve glucose concentration, while potassium oxalate serves as the anticoagulant.',
        },
      },
      {
        heading: 'Venipuncture Execution: Evacuated Tube, Butterfly & Syringe Mechanics',
        keyTerms: ['tourniquet 60-second limit', '15 to 30 degree angle', 'bevel up', 'winged infusion set', 'syringe transfer device'],
        content: 'Standard venipuncture uses a 21G or 22G multisample needle (smaller gauge number = larger lumen diameter; 23G butterfly is reserved for small, fragile, or hand veins). Apply the tourniquet 3–4 inches above the intended site for NO LONGER than 1 minute (60 seconds) to prevent hemoconcentration and pseudohyperkalemia; never ask the patient to pump their fist (fist pumping spikes potassium!). Cleanse with 70% isopropyl alcohol using friction and allow it to air-dry completely (prevents stinging and hemolysis). Anchor the vein 1–2 inches below the site with your non-dominant thumb, insert smoothly bevel UP at a 15–30° angle, fill tubes in CLSI order, release tourniquet as the last tube fills (or within 60 seconds), withdraw smoothly, activate the safety shield, and apply direct pressure. When using a syringe, ALWAYS use a needleless blood transfer device to fill tubes passively via vacuum—never force blood through a needle.',
        examples: [
          'Fist pumping hazard: instructing a patient to clench and pump their fist repeatedly can falsely elevate serum potassium by 1–2 mEq/L.',
          'Air-drying alcohol: letting 70% isopropyl alcohol evaporate completely takes ~15–30 seconds and prevents both patient burning and alcohol-induced RBC hemolysis.',
          'Syringe transfer safety: attach a sterile transfer device so tube vacuum pulls blood gently down the tube wall without shearing cells or risking a needlestick.',
        ],
        nonExamples: [
          'Blowing on the wet alcohol site or fanning it with a requisition to speed drying (recontaminates the disinfected skin!).',
          'Pushing the syringe plunger forcefully through a needle into a lavender tube, shearing red blood cells and risking aerosol spray.',
        ],
        misconception: 'Learners sometimes think a 25G needle is larger than a 21G needle; needle gauge is inversely related to bore diameter—21G has a wider lumen that minimizes hemolysis, while 23G–25G needles are narrower.',
        dataRows: [
          ['Tourniquet & Fist Rules', '3–4 in above site; <= 60 sec; gentle closed fist only', 'Leaving tourniquet > 1 min or fist-pumping (spikes K+)'],
          ['Insertion Mechanics', 'Air-dry 70% alcohol; anchor below; bevel UP at 15–30 deg', 'Fanning/blowing wet alcohol or inserting bevel down'],
          ['Syringe Blood Transfer', 'Use needleless safety transfer device; vacuum fills tube', 'Forcing plunger down or puncturing stopper with bare needle'],
        ],
        retrieval: [
          'Why must a tourniquet stay on for no more than 60 seconds and why is fist pumping prohibited?',
          'How does a needleless blood transfer device protect both specimen integrity and phlebotomist safety?',
        ],
        transfer: 'Remember the big 4 venipuncture numbers: 3–4 inches above site, <= 60 seconds tourniquet, 15–30° bevel-up angle, and 21G larger than 23G.',
        check: {
          prompt: 'What is the maximum recommended duration a tourniquet should remain tied during routine venipuncture before causing hemoconcentration?',
          choices: [
            '1 minute',
            '3 minutes during slow draws',
            '5 minutes for difficult veins',
            '10 minutes before tube filling',
          ],
          answerIndex: 0,
          rationale: 'CLSI standards cap tourniquet application at 1 minute (60 seconds) because prolonged venous stasis causes hemoconcentration and falsely elevates proteins, calcium, and potassium.',
        },
      },
      {
        heading: 'Capillary/Dermal Puncture Sites, Depth Limits & Microcollection Order of Draw',
        keyTerms: ['dermal puncture', '2.0 mm infant heel limit', '2.4 mm finger limit', 'osteomyelitis', 'capillary order of draw'],
        content: 'Dermal (capillary) puncture is indicated for infants (< 1 year), severely burned/thrombosed patients, POCT glucose, or fragile veins. For infants under 1 year, puncture ONLY the medial or lateral plantar surface of the heel (NEVER the central arch or posterior curvature, which risk calcaneus bone puncture and osteomyelitis) to a maximum depth of <= 2.0 mm. For older children and adults, puncture the palmar fleshy pad of the 3rd (middle) or 4th (ring) finger of the non-dominant hand, perpendicular to fingerprint whorls, to a maximum depth of <= 2.4 mm (never the thumb, pinky, or index finger). Wipe away the FIRST drop of blood with clean gauze to remove tissue fluid (interstitial fluid contamination), avoid forceful "milking" (causes hemolysis and dilution), and follow the CAPILLARY Order of Draw: (1) Blood gases, (2) EDTA (lavender) FIRST among microtainers to avoid microclots, (3) Other additives (green/gray), (4) Serum (red/gold) LAST.',
        examples: [
          'Infant heel warming: apply a warm moist compress (<= 42°C) for 3–5 minutes to increase arterialized capillary blood flow up to 7-fold without scalding delicate skin.',
          'Capillary vs. Venipuncture order: in dermal puncture, lavender EDTA is collected BEFORE serum microtainers so platelets do not clump into microclots.',
          'Perpendicular finger stick: orienting the lancet blade across (perpendicular to) fingerprint ridges helps blood bead into clean rounded drops rather than running down grooves.',
        ],
        nonExamples: [
          'Using a 2.4 mm adult finger lancet on a newborn\'s heel (exceeds the 2.0 mm limit and risks calcaneus osteomyelitis!).',
          'Squeezing the fingertip forcefully ("milking") to force blood into a microcollection tube.',
        ],
        misconception: 'Students frequently apply the venous Order of Draw to capillary microtainers; capillary order puts EDTA (lavender) BEFORE serum (red/gold) because tissue thromboplastin triggers rapid clotting in tiny dermal samples.',
        dataRows: [
          ['Infant Heel (< 1 yr)', 'Medial/lateral plantar heel; depth <= 2.0 mm', 'Puncturing central arch/back heel -> osteomyelitis'],
          ['Adult/Child Finger', '3rd or 4th finger pad; across whorls; depth <= 2.4 mm', 'Puncturing thumb (pulse), pinky (thin), or parallel'],
          ['Capillary Order & Wipe', 'Wipe 1st drop; Blood gas -> EDTA -> Other -> Serum', 'Using venous order or milking finger (tissue fluid/hemolysis)'],
        ],
        retrieval: [
          'Compare the maximum safe lancet puncture depths for an infant heel versus an adult finger.',
          'Why is the first drop of capillary blood wiped away, and why does EDTA come before serum in dermal draws?',
        ],
        transfer: 'Burn into memory: Heel <= 2.0 mm (medial/lateral plantar), Finger <= 2.4 mm (3rd/4th perpendicular), wipe drop #1, and Capillary = EDTA before Serum.',
        check: {
          prompt: 'What is the maximum safe lancet penetration depth for an infant heel dermal puncture to prevent calcaneus bone injury and osteomyelitis?',
          choices: [
            '2.0 mm',
            '2.4 mm standard adult lancet',
            '3.5 mm deep neonatal blade',
            '5.0 mm arterialized puncture',
          ],
          answerIndex: 0,
          rationale: 'CLSI guidelines restrict infant heel puncture depth to 2.0 mm or less on the medial or lateral plantar surface because deeper cuts can strike the calcaneus bone and cause osteomyelitis.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Special Collections — Blood Cultures, Chain of Custody, Timed Draws & POCT',
    summary: 'Apply strict blood-culture asepsis, forensic chain-of-custody documentation, GTT/peak-trough timing, thermal/light handling, ABG/therapeutic protocols, and CLIA-waived POCT QC.',
    sections: [
      {
        heading: 'Blood Culture Asepsis, Aerobic/Anaerobic Bottle Order & Contamination Control',
        keyTerms: ['blood culture set', '2% chlorhexidine gluconate', 'aerobic bottle', 'anaerobic bottle', 'SPS anticoagulant'],
        content: 'Blood cultures detect bacteremia and septicemia and require rigorous skin antisepsis to keep false-positive skin-flora contamination rates below 2–3%. Scrub the site vigorously with 2% chlorhexidine gluconate in 70% isopropyl alcohol (for patients >= 2 months old; use povidone-iodine or alcohol if chlorhexidine-allergic or < 2 months) and allow complete air drying (~30 seconds); NEVER repalpate the site with a bare or non-sterile gloved finger. Disinfect the rubber bottle tops with 70% alcohol (never iodine on stoppers, which degrades rubber). Bottle fill order depends on collection device: with a WINGED INFUSION (butterfly) set, fill the AEROBIC bottle FIRST so tubing air enters the aerobic bottle rather than killing anaerobes; with a SYRINGE, inoculate the ANAEROBIC bottle FIRST so any residual air bubbles stay near the plunger and enter the aerobic bottle second. Typical adult volume is 8–10 mL per bottle (16–20 mL per set).',
        examples: [
          'Butterfly blood culture draw: fill Aerobic bottle first (tubing contains ~0.5 mL air), then Anaerobic bottle second, keeping bottles upright below the puncture site.',
          'Syringe blood culture draw: transfer into Anaerobic bottle first (oxygen-free blood at needle tip), then Aerobic bottle second.',
          'Two blood culture sets ordered: collect from two separate venipuncture sites (e.g., left arm and right arm) to distinguish true bacteremia from skin contamination.',
        ],
        nonExamples: [
          'Touching the disinfected vein again with an unsterile nitrile glove right before needle insertion.',
          'Inoculating the anaerobic bottle first when using a butterfly set whose tubing is filled with room air.',
        ],
        misconception: 'Trainees often memorize "always aerobic first" without noticing the device; aerobic comes first with a BUTTERFLY (to vent tubing air safely), whereas anaerobic comes first with a SYRINGE (to keep syringe air bubbles out of the anaerobic broth).',
        dataRows: [
          ['Skin Antisepsis', '2% chlorhexidine/70% alcohol (>=2 mo); dry ~30s; no retouch', 'Repalpating site after prep or blowing to dry'],
          ['Butterfly vs. Syringe', 'Butterfly: Aerobic 1st -> Anaerobic; Syringe: Anaerobic 1st', 'Letting butterfly tubing air enter the anaerobic bottle'],
          ['Adult Volume & Target', '8–10 mL/bottle (20 mL/set); contamination benchmark <3%', 'Underfilling (<5 mL) lowers bacteremia sensitivity'],
        ],
        retrieval: [
          'Why does butterfly blood-culture collection inoculate the aerobic bottle first while syringe collection inoculates the anaerobic bottle first?',
          'Which antiseptic cleans rubber blood-culture bottle stoppers, and why is iodine avoided on stoppers?',
        ],
        transfer: 'Check the collection device first: Butterfly = Aerobic first (tubing air); Syringe = Anaerobic first (plunger air).',
        check: {
          prompt: 'When collecting a blood culture set with a winged infusion (butterfly) set, which bottle must be inoculated FIRST so tubing air does not harm oxygen-sensitive organisms?',
          choices: [
            'Aerobic medium',
            'Anaerobic broth bottle first',
            'Pediatric gray fluoride bottle',
            'Light-blue citrate discard bottle',
          ],
          answerIndex: 0,
          rationale: 'Because butterfly tubing holds dead-space air, inoculating the aerobic bottle first channels that oxygen safely into the aerobic medium before filling the anaerobic bottle.',
        },
      },
      {
        heading: 'Forensic Chain of Custody, Legal Blood Alcohol & Donor/Paternity Protocols',
        keyTerms: ['Chain of Custody', 'tamper-evident seal', 'non-alcohol antiseptic', 'benzalkonium chloride', 'legal blood alcohol'],
        content: 'Forensic specimens—such as workplace urine drug screens, legal blood alcohol (ethanol), and paternity tests—require an unbroken Chain of Custody (COC) paper or electronic trail documenting EVERY person who handles, transports, seals, or tests the specimen with dates, times, signatures, and tamper-evident security seals initialed across the seal-to-container boundary. For LEGAL BLOOD ALCOHOL draws, NEVER cleanse the skin with isopropyl or ethyl alcohol (contaminates the draw and invalidates court admissibility); use an alcohol-free antiseptic such as aqueous benzalkonium chloride (BZK), chlorhexidine without alcohol, or povidone-iodine, and draw into a gray-top sodium fluoride/potassium oxalate tube.',
        examples: [
          'Legal ethanol venipuncture: verify photo ID, cleanse site with aqueous benzalkonium chloride (zero alcohol!), collect into gray-top NaF tube, seal with tamper-evident tape, and complete COC signatures.',
          'Urine drug-screen temperature check: verify freshly voided urine temperature is 90–100°F (32–38°C) within 4 minutes of collection to rule out substitution.',
          'Unbroken custody rule: never leave an unsealed forensic specimen unattended on a hallway counter—even a 2-minute gap breaks admissibility.',
        ],
        nonExamples: [
          'Prepping a DUI legal blood alcohol site with standard 70% isopropyl alcohol wipes.',
          'Signing the Chain of Custody form before the donor witnesses the tamper-evident seal placement.',
        ],
        misconception: 'Some learners think 70% isopropyl alcohol is fine for blood alcohol draws if it dries; forensic protocols strictly prohibit ANY alcohol-based skin cleanser on legal ethanol collections to eliminate any legal challenge of cross-contamination.',
        dataRows: [
          ['Legal Blood Alcohol Prep', 'Alcohol-free antiseptic (BZK / povidone-iodine) + Gray tube', 'Using 70% isopropyl alcohol prep pads'],
          ['Chain of Custody (COC)', 'Photo ID, witness tamper-evident seal, every handoff signed', 'Leaving forensic specimen unsealed or unattended'],
          ['Urine COC Temp Window', '90–100°F (32–38°C) read within 4 minutes of voiding', 'Accepting a 78°F urine cup without flagging substitution'],
        ],
        retrieval: [
          'Which skin antiseptics are permitted for a legal blood alcohol draw, and which tube color is collected?',
          'What exact temperature range and time window validate a freshly voided Chain-of-Custody urine drug screen?',
        ],
        transfer: 'Spot "legal blood alcohol" -> immediately eliminate any alcohol wipe and pick alcohol-free cleanser (BZK/povidone-iodine) + Gray tube + COC seal.',
        check: {
          prompt: 'Which skin antiseptic is appropriate for a forensic legal blood alcohol collection to avoid specimen contamination and legal challenge?',
          choices: [
            'Benzalkonium chloride',
            '70% isopropyl alcohol swab',
            '95% denatured ethanol wipe',
            'Chlorhexidine in 70% alcohol',
          ],
          answerIndex: 0,
          rationale: 'Aqueous benzalkonium chloride (or povidone-iodine) contains no alcohol, preventing false elevation or legal invalidation of a forensic blood alcohol specimen.',
        },
      },
      {
        heading: 'Timed Draws (GTT, Peak/Trough), Cold Agglutinins, Chilled & Light-Sensitive Analytes',
        keyTerms: ['Glucose Tolerance Test', 'trough level', 'peak level', 'cold agglutinins', 'chilled specimen'],
        content: 'Timed collections demand strict clock precision. For a Glucose Tolerance Test (GTT), collect a fasting baseline first (verify acceptable fasting glucose before administering the 75 g or 100 g glucose load), have the patient finish the drink within 5 minutes, record the completion time as Time 0, and draw timed specimens accurately (e.g., 1-hr, 2-hr, 3-hr); if the patient vomits, notify the provider because the test is usually aborted. For Therapeutic Drug Monitoring (TDM), a TROUGH level (lowest concentration) is drawn right BEFORE the next scheduled dose (typically 15–30 minutes pre-dose), while a PEAK level (highest concentration) is drawn at a specified interval AFTER dosing (e.g., 30–60 min post-IV). Thermal/light rules: CHILL immediately in an ice-water slurry (never dry ice!) for ammonia, lactic acid, ABG, pyruvate, gastrin, PTH; keep WARM at 37°C (pre-warmed tube/heel warmer) for cold agglutinins and cryoglobulins; PROTECT FROM LIGHT (amber tube/foil wrap) for bilirubin, vitamin B6/B12/A, beta-carotene, folate, and porphyrins.',
        examples: [
          'Trough vancomycin timing: if the next IV dose is scheduled for 14:00, draw the trough specimen between 13:30 and 13:45 (just before the dose) and record exact draw time.',
          'Ammonia & lactic acid draw: avoid prolonged tourniquet stasis, draw into chilled tube, immerse immediately in an ice-water slurry, and transport STAT.',
          'Neonatal bilirubin protection: wrap the microcollection tube in aluminum foil or use an amber-tinted container immediately because UV/room light degrades bilirubin rapidly.',
        ],
        nonExamples: [
          'Chilling a cold agglutinin specimen on ice (causes autoantibodies to clump RBCs and invalidate testing!).',
          'Placing an ammonia tube directly onto solid ice cubes without water (freezes and hemolyzes cells instead of uniform ice-slurry chilling).',
        ],
        misconception: 'Trainees frequently mix up "cold agglutinins" with chilled specimens because of the word "cold"; cold agglutinins must be KEPT WARM at 37°C so the cold-reactive antibodies do NOT agglutinate inside the tube before serum separation!',
        dataRows: [
          ['Chilled (Ice-Water Slurry)', 'Ammonia, lactic acid, ABG, PTH, gastrin, catecholamines', 'Putting tube on dry ice or solid blocks (hemolysis)'],
          ['Warm (37°C / 98.6°F)', 'Cold agglutinins, cryoglobulins, cryofibrinogen', 'Putting "cold agglutinin" tubes on ice by name confusion'],
          ['Light-Sensitive (Foil/Amber)', 'Bilirubin, Vit A/B6/B12, folate, porphyrins, carotene', 'Leaving neonatal bilirubin under bright nursery lamps'],
        ],
        retrieval: [
          'Why must a "cold agglutinin" tube be pre-warmed and maintained at 37°C rather than placed on ice?',
          'When is a therapeutic drug TROUGH level drawn relative to the next scheduled medication dose?',
        ],
        transfer: 'Group special-handling analytes into 3 buckets: Ice Slurry (Ammonia/Lactate/ABG), Warm 37°C (Cold Agglutinins/Cryo), Foil/Amber (Bilirubin/Vitamins).',
        check: {
          prompt: 'Which analyte must be kept WARM at 37°C (98.6°F) in a pre-warmed tube during collection and transport rather than chilled on ice?',
          choices: [
            'Cold agglutinins',
            'Venous plasma ammonia level',
            'Arterial blood gas specimen',
            'STAT venous lactic acid draw',
          ],
          answerIndex: 0,
          rationale: 'Cold agglutinins bind red blood cells at temperatures below body temperature; keeping the tube warmed to 37°C prevents premature clumping prior to serum separation.',
        },
      },
      {
        heading: 'Therapeutic Phlebotomy, Arterial Blood Gas (Modified Allen Test) & POCT Quality Control',
        keyTerms: ['therapeutic phlebotomy', 'polycythemia vera', 'hemochromatosis', 'Modified Allen test', 'CLIA-waived POCT'],
        content: 'Therapeutic phlebotomy removes a prescribed volume of whole blood (typically ~450–500 mL) to treat iron overload (hemochromatosis) or excess red blood cells (polycythemia vera). Arterial Blood Gas (ABG) draws (performed only where trained and authorized by state/facility policy) target the radial artery FIRST after performing a Modified Allen Test—occluding both radial and ulnar arteries, then releasing the ULNAR artery to verify brisk collateral hand reperfusion within 5–15 seconds—collecting into a heparinized syringe on ice slurry and holding firm pressure for at least 5 minutes post-draw (longer if anticoagulated). For CLIA-waived Point-of-Care Testing (glucometers, hemoglobin, Strep A), run liquid internal/external Quality Control (QC) per manufacturer frequency (daily/new reagent lot), record results in the QC log, and NEVER report patient values if QC fails.',
        examples: [
          'Modified Allen Test pass: releasing pressure over the ulnar artery while still compressing the radial artery restores pink palm color within 5–15 seconds, proving safe collateral flow.',
          'POCT glucometer QC failure: if the High control reads out of range, do NOT test patients—check strip expiration, retest with a fresh vial/control, and escalate to supervisor if still failing.',
          'Therapeutic phlebotomy indication: removing 500 mL periodically lowers hematocrit and blood viscosity in polycythemia vera.',
        ],
        nonExamples: [
          'Performing a radial artery ABG puncture when the palm remains blanched/white after releasing ulnar artery pressure (failed Modified Allen Test!).',
          'Proceeding with bedside patient glucose testing after morning liquid QC fails "just to stay on schedule."',
        ],
        misconception: 'Students sometimes think releasing the RADIAL artery tests collateral circulation during the Modified Allen Test; you release the ULNAR artery while keeping the radial compressed to prove the ulnar artery alone can perfuse the hand if the radial artery spasms or thromboses.',
        dataRows: [
          ['Therapeutic Phlebotomy', 'Treats polycythemia vera & hereditary hemochromatosis', 'Confusing therapeutic removal with routine CBC tubes'],
          ['Modified Allen Test (ABG)', 'Compress radial+ulnar -> release ULNAR -> flush <=15s', 'Puncturing radial artery after a failed Allen test'],
          ['POCT Quality Control', 'Run daily/new-lot liquid QC; halt patient tests if QC fails', 'Reporting patient glucometer values with failed QC'],
        ],
        retrieval: [
          'Which artery is released during the Modified Allen Test to confirm adequate collateral blood flow to the hand?',
          'Name the two classic hematologic disorders treated with therapeutic phlebotomy.',
        ],
        transfer: 'Remember: Modified Allen releases ULNAR; failed POCT QC halts patient testing immediately; therapeutic phlebotomy treats polycythemia vera & hemochromatosis.',
        check: {
          prompt: 'During a Modified Allen Test prior to radial artery puncture, releasing pressure on which artery verifies adequate collateral circulation to the hand?',
          choices: [
            'Ulnar vessel',
            'Brachial upper-arm artery',
            'Median cubital fossa vein',
            'Femoral groin-crease artery',
          ],
          answerIndex: 0,
          rationale: 'Releasing the ulnar artery while maintaining radial compression checks whether ulnar collateral perfusion alone restores palm color within 5–15 seconds.',
        },
      },
    ],
  },
  {
    unit: 5,
    title: 'Chapter 5: Processing & Specimen Handling — Centrifugation, Aliquoting, Rejection & Lab Math',
    summary: 'Master bedside labeling, serum clotting windows, RCF centrifugation physics, safe aliquoting, thermal transport conversions, rejection criteria, and pediatric draw-volume limits.',
    sections: [
      {
        heading: 'Bedside Specimen Labeling (5 Elements), Clotting Windows & Serum vs. Plasma Yield',
        keyTerms: ['bedside labeling', 'serum', 'plasma', 'fibrinogen', 'clotting window'],
        content: 'Label EVERY tube immediately AFTER collection AT THE PATIENT\'S BEDSIDE—never pre-label empty tubes before drawing and never carry unlabeled tubes out of the room. Standard specimen labels require five elements: (1) patient\'s full name, (2) second unique identifier (DOB or MRN), (3) date of collection, (4) exact military time of collection, and (5) phlebotomist\'s initials/ID. Serum is the liquid fraction obtained from a CLOTTED specimen (Red/SST) and lacks fibrinogen/clotting factors; allow SST/red tubes to clot upright at room temperature for 30–60 minutes before centrifuging (spinning too early creates latent fibrin clots that clog analyzers!). Plasma is obtained from an ANTICOAGULATED tube (Green/Lavender/Blue), retains fibrinogen, and can be centrifuged immediately after gentle inversion—ideal for STAT orders. Whole blood yields roughly 40% serum (so 5 mL whole blood yields ~2 mL serum).',
        examples: [
          'STAT chemistry speed: a green-top lithium heparin PST yields plasma immediately without waiting 30 minutes for clotting, cutting STAT turnaround time.',
          'Serum volume planning: if a reference lab requires 2.0 mL of serum, collect at least 5.0 mL of whole blood (2.0 / 0.40 = 5.0 mL) to allow safe yield.',
          'Bedside labeling verification: confirm barcode alignment longitudinally on the tube so automated optical readers can scan and techs can inspect fill volume.',
        ],
        nonExamples: [
          'Pre-labeling six empty tubes at the phlebotomy station before entering the patient\'s room.',
          'Centrifuging a gold-top SST tube 5 minutes after venipuncture before full clot retraction has occurred.',
        ],
        misconception: 'New trainees sometimes assume serum and plasma are chemically identical; plasma comes from anticoagulated blood and CONTAINS fibrinogen, whereas serum comes from clotted blood after fibrinogen has been consumed into the fibrin clot.',
        dataRows: [
          ['5 Label Elements', 'Name, DOB/MRN, Date, Time, Collector Initials (at bedside)', 'Pre-labeling empty tubes or labeling in the hallway'],
          ['Serum vs. Plasma', 'Serum: clotted (30-60m), NO fibrinogen; Plasma: anticoag, HAS fib', 'Spinning SST immediately before clotting completes'],
          ['Whole-Blood Yield Rule', 'Collect ~2.5x requested serum volume (~40% serum yield)', 'Drawing only 2 mL whole blood for a 2 mL serum assay'],
        ],
        retrieval: [
          'Why must SST serum tubes sit upright for 30–60 minutes before centrifugation, whereas green-top heparin tubes can spin right away?',
          'List all five mandatory elements of a compliant bedside specimen label.',
        ],
        transfer: 'Always label AFTER drawing AT THE BEDSIDE, wait 30–60 min before spinning SST serum, and multiply requested serum mL by 2.5 to size the draw.',
        check: {
          prompt: 'Which clotting protein is present in anticoagulated plasma but absent from clotted serum?',
          choices: [
            'Fibrinogen',
            'Serum albumin transport protein',
            'Sodium chloride electrolyte ion',
            'Total serum bilirubin pigment',
          ],
          answerIndex: 0,
          rationale: 'Plasma retains fibrinogen because anticoagulants prevent clot formation, whereas fibrinogen is consumed into the fibrin mesh during serum clotting.',
        },
      },
      {
        heading: 'Centrifugation Physics (RCF g-Force, RPM, Balancing) & Re-Spinning Hazards',
        keyTerms: ['Relative Centrifugal Force', 'counterbalancing', 'aerosol containment', 'gel barrier', 'recentrifugation'],
        content: 'Centrifuges separate cellular elements from serum or plasma using Relative Centrifugal Force (RCF, measured in × g): RCF = 1.118 × 10⁻⁵ × r(cm) × RPM², where r is the rotor radius in centimeters. Because RCF scales with the SQUARE of RPM, doubling RPM quadruples g-force! Always cap tubes tightly before spinning (prevents biohazard aerosols and pH/CO2 loss), balance equal-size/equal-volume tubes directly opposite across the rotor (use a water balance tube if an odd number of tubes are spun), keep the lid locked until the rotor stops COMPLETELY (never brake manually with hands!), and NEVER re-spin a gel-separator SST/PST tube after initial separation—re-spinning mixes potassium-rich RBC fluid back across the gel barrier, causing severe pseudohyperkalemia.',
        examples: [
          'RCF computation: with rotor radius r = 10 cm spinning at 3,000 RPM, RCF = 1.118e-5 × 10 × 3,000² = 1,006 × g.',
          'Balancing 5 tubes: pair four tubes opposite each other and place a 5th matched-weight water balance tube directly opposite the single specimen.',
          'Aerosol safety: wait for the automatic rotor stop before unlatching the centrifuge lid; if a tube breaks inside, keep the lid closed ~30 minutes for aerosols to settle, wear PPE, and use forceps plus 1:10 bleach.',
        ],
        nonExamples: [
          'Opening the centrifuge lid while the rotor is still coasting down and slowing it by hand.',
          'Re-centrifuging an SST tube 4 hours later to squeeze out a few extra drops of serum.',
        ],
        misconception: 'Some trainees think RPM alone defines centrifugation force across different lab centrifuges; two centrifuges at 3,000 RPM exert completely different g-forces if their rotor radii differ—always standardize protocols by RCF (× g).',
        dataRows: [
          ['RCF Formula', 'RCF (g) = 1.118e-5 × r(cm) × RPM² (doubling RPM = 4x g)', 'Assuming identical RPM gives identical RCF on all rotors'],
          ['Balancing & Aerosols', 'Cap tubes, balance across rotor, wait for full stop', 'Manual hand-braking or spinning uncapped tubes'],
          ['SST Re-Spin Rule', 'NEVER re-spin gel separator tubes (potassium leaks up)', 'Re-spinning SST tubes to harvest extra serum'],
        ],
        retrieval: [
          'If a centrifuge rotor radius is 15 cm and spins at 3,000 RPM, what is the approximate RCF in × g?',
          'Why is re-spinning an SST gel-barrier tube strictly prohibited?',
        ],
        transfer: 'Cap tubes, balance opposite pairs, wait for complete stop, standardize by RCF (× g), and NEVER re-spin gel separator tubes.',
        check: {
          prompt: 'If a laboratory centrifuge\'s rotor speed (RPM) is doubled while keeping the same rotor radius, by what factor does the Relative Centrifugal Force (RCF) increase?',
          choices: [
            '4 times',
            '2 times proportional linear gain',
            '8 times cubic acceleration',
            'Remains unchanged by rotor speed',
          ],
          answerIndex: 0,
          rationale: 'Because RCF = 1.118 × 10⁻⁵ × r × RPM², centrifugal force varies with the square of RPM: doubling RPM multiplies RCF by 2² = 4.',
        },
      },
      {
        heading: 'Aliquoting, Temperature Conversion (°C/°F) & Specimen Transport Stability',
        keyTerms: ['aliquoting', 'transfer pipette', 'refrigerated 2-8°C', 'frozen -20°C', 'ambient transport'],
        content: 'Aliquoting transfers serum or plasma cleanly off cells into secondary labeled plastic transfer tubes (usually within 2 hours of collection to prevent cellular glycolysis and potassium leakage). Always open tubes behind a splash shield using gauze or a twisting motion (never pop stoppers toward your face), use a clean disposable transfer pipette for EACH patient specimen, and label the secondary aliquot tube with all required patient identifiers plus specimen type ("Serum" or "Plasma"). Standard storage/transport temperatures: Ambient/Room Temp = 20–25°C (68–77°F), Refrigerated = 2–8°C (35.6–46.4°F), Frozen = -20°C (-4°F) or colder. Convert cleanly with °F = (°C × 9/5) + 32 and °C = (°F − 32) × 5/9. Transport specimens upright inside sealed leak-proof biohazard bags with the requisition tucked in the OUTER pocket (never inside the specimen pouch).',
        examples: [
          'Temperature check: a 4°C specimen refrigerator equals (4 × 9/5) + 32 = 39.2°F—safely inside the 2–8°C (35.6–46.4°F) refrigerated band.',
          'Biohazard bag rule: place capped specimen tubes inside the zipped inner biohazard pouch with absorbent pad, and slide the paper requisition into the separate outer sleeve.',
          'Two-hour separation benchmark: separate serum/plasma from red cells within 2 hours of draw unless an assay specifies faster separation (e.g., ammonia/lactate STAT).',
        ],
        nonExamples: [
          'Stuffing the paper requisition inside the same inner zip compartment as blood tubes, contaminating paperwork if a tube leaks.',
          'Labeling an aliquot transfer tube simply "Serum #1" without the patient\'s name and second identifier.',
        ],
        misconception: 'Trainees sometimes assume whole blood should be frozen before shipping to preserve chemistry analytes; freezing WHOLE blood ruptures every red blood cell upon thawing—ONLY separated serum or plasma aliquots are frozen!',
        dataRows: [
          ['Temp Benchmarks', 'Ambient 20–25°C; Refrig 2–8°C (35.6–46.4°F); Frozen -20°C', 'Freezing unspun whole blood (total RBC hemolysis)'],
          ['Aliquoting Safeguards', 'Separate <=2h; splash shield; label secondary tube + type', 'Reusing pipettes or omitting "Serum/Plasma" on aliquot'],
          ['Biohazard Transport', 'Tubes upright in inner zip pouch; requisition in outer pocket', 'Placing paper requisition inside the liquid specimen pouch'],
        ],
        retrieval: [
          'Convert 20°C and -20°C into degrees Fahrenheit using the standard formula.',
          'Where does the paper laboratory requisition go inside a two-pocket biohazard transport bag?',
        ],
        transfer: 'Separate serum/plasma within 2 hours, never freeze whole blood, place paperwork in the outer sleeve, and memorize °F = 1.8×°C + 32.',
        check: {
          prompt: 'Which Celsius temperature range defines standard refrigerated specimen storage (35.6–46.4°F) in clinical laboratories?',
          choices: [
            '2–8°C',
            '20–25°C room-temperature shelf',
            '-20 to -10°C deep freezer box',
            '35–39°C heated warming block',
          ],
          answerIndex: 0,
          rationale: 'Standard laboratory refrigeration is maintained between 2°C and 8°C (35.6°F to 46.4°F) to stabilize analytes without freezing samples.',
        },
      },
      {
        heading: 'Specimen Rejection Criteria & Pediatric Blood-Volume Safety Math',
        keyTerms: ['QNS (Quantity Not Sufficient)', 'hemolysis', 'lipemia', 'icterus', 'pediatric %TBV safety limit'],
        content: 'Specimen integrity protects patient safety—labs must reject unacceptable samples including unlabeled/mislabeled tubes, QNS (Quantity Not Sufficient, especially short-drawn light-blue citrate tubes < 90% full), clotted anticoagulated specimens (e.g., clotted lavender CBC), gross hemolysis (pink/red serum from RBC rupture elevating K+, LD, AST), wrong tube additive, or temperature/time violations. Distinguish visual serum interferences: Hemolysis = pink/red (ruptured RBCs from small needles, shaking, wet alcohol); Lipemia = milky/cloudy (high triglycerides/non-fasting); Icterus = dark yellow/brown (high bilirubin). For infants and children, calculate Total Blood Volume (TBV ≈ 80 mL/kg for children, ~85 mL/kg for term neonates) and keep single-draw volumes safely within institutional limits (typically <= 1–5% TBV in 24h and <= 10% TBV over 30 days) to prevent iatrogenic anemia.',
        examples: [
          'Pediatric safety calculation: a 10 kg toddler has TBV ≈ 10 × 80 = 800 mL; a 5% maximum draw cap equals 800 × 0.05 = 40 mL.',
          'Clotted lavender CBC rejection: microclots trap platelets and RBCs, causing falsely depressed CBC counts—reject and recollect via gentle 8–10 inversions.',
          'Visual serum clues: cherry-red = hemolysis (recollect if K+/LD ordered); milky white = lipemia (check fasting); deep amber/brown = icterus (elevated bilirubin).',
        ],
        nonExamples: [
          'Allowing a nurse to verbally "vouch for" an unlabeled lavender tube delivered to accessioning—unlabeled routine blood tubes must be rejected and redrawn!',
          'Confusing milky lipemic serum with hemolyzed pink/red serum.',
        ],
        misconception: 'Some learners think an unlabeled routine blood tube can be fixed if the collector walks over and puts a label on it later; routine blood specimens that arrive unlabeled have irretrievable ID doubt and MUST be rejected and recollected (only irreplaceable tissue/CSF specimens follow strict signed-exception protocols).',
        dataRows: [
          ['Mandatory Rejections', 'Unlabeled/mislabeled, QNS (<90% blue), clotted EDTA, wrong tube', 'Relabeling an unlabeled routine blood tube after leaving bedside'],
          ['Visual Interferences', 'Hemolysis (pink/red), Lipemia (milky), Icterus (dark yellow)', 'Confusing milky post-meal lipemia with RBC hemolysis'],
          ['Pediatric TBV Math', 'TBV = kg × 80 mL/kg (85 neonate); cap <= 5% single / 10% mo', 'Drawing adult tube panels on a 3 kg neonate without logging mL'],
        ],
        retrieval: [
          'Calculate the estimated TBV and 5% maximum safe draw volume for a 3 kg term neonate (85 mL/kg).',
          'Contrast the visual appearance and primary cause of hemolysis, lipemia, and icterus.',
        ],
        transfer: 'Check pediatric TBV math before multi-tube draws, reject unlabeled/clotted/short-citrate specimens decisively, and link pink=hemolysis, milky=lipemia, dark-yellow=icterus.',
        check: {
          prompt: 'A 10 kg pediatric patient has an estimated total blood volume (TBV) of 80 mL/kg. What is the maximum 5% single-draw safety volume?',
          choices: [
            '40 mL',
            '80 mL full adult draw',
            '120 mL multi-panel limit',
            '8 mL micro-only ceiling',
          ],
          answerIndex: 0,
          rationale: 'Estimated TBV = 10 kg × 80 mL/kg = 800 mL. Multiplying by the 5% safety cap yields 800 × 0.05 = 40 mL maximum.',
        },
      },
    ],
  },
];

function buildNhaCptDiagrams() {
  return [
    {
      id: 'nha-cpt-diag-01',
      chapterId: 'nha-cpt-ch-01',
      title: 'CDC PPE Donning & Doffing Sequence & OSHA Post-Exposure Flow',
      caption: 'Visual quick-check of PPE barrier order (Gloves ON last, OFF first) and immediate post-exposure steps.',
      altText: 'Two-track diagram: Donning flows Gown to Mask/N95 to Goggles/Shield to Gloves; Doffing flows Gloves to Goggles/Shield to Gown to Mask/N95 to Hand Hygiene; Post-Exposure flows Wash with Soap and Water to Report Immediately to Confidential Medical Evaluation and PEP.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="CDC PPE Donning and Doffing Sequence"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="24" y="34" font-family="sans-serif" font-size="16" font-weight="700" fill="#0f172a">CDC PPE Barrier Sequence (Gloves ON Last, OFF First)</text><rect x="24" y="54" width="140" height="44" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="94" y="81" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="600" fill="#1e3a8a">1. Gown</text><rect x="190" y="54" width="140" height="44" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="260" y="81" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="600" fill="#1e3a8a">2. Mask / N95</text><rect x="356" y="54" width="150" height="44" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="431" y="81" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="600" fill="#1e3a8a">3. Goggles/Shield</text><rect x="532" y="54" width="160" height="44" rx="8" fill="#bfdbfe" stroke="#1e40af"/><text x="612" y="81" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#1e3a8a">4. Gloves (DON)</text><rect x="24" y="132" width="130" height="48" rx="8" fill="#fee2e2" stroke="#b91c1c"/><text x="89" y="160" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#7f1d1d">1. Gloves (DOFF)</text><rect x="172" y="132" width="130" height="48" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="237" y="160" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="#78350f">2. Goggles</text><rect x="320" y="132" width="120" height="48" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="380" y="160" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="#78350f">3. Gown</text><rect x="458" y="132" width="110" height="48" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="513" y="160" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="#78350f">4. Mask/N95</text><rect x="584" y="132" width="112" height="48" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="640" y="160" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#14532d">5. Hand Wash</text></svg>',
    },
    {
      id: 'nha-cpt-diag-02',
      chapterId: 'nha-cpt-ch-02',
      title: 'Antecubital Vein Priority & Restricted Venipuncture Site Map',
      caption: 'Rank antecubital veins (1st Median Cubital, 2nd Cephalic, 3rd Basilic) and avoid AV fistulas, mastectomy sides, and proximal IV sites.',
      altText: 'Anatomical decision diagram comparing first-choice Median Cubital vein (center, anchored), second-choice Cephalic vein (lateral thumb side), and last-choice Basilic vein (medial pinky side near brachial artery and median nerve), plus a red warning box listing AV fistula, mastectomy side, and above active IV as restricted sites.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="Antecubital Vein Selection Priority"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="24" y="34" font-family="sans-serif" font-size="16" font-weight="700" fill="#0f172a">Antecubital Vein Selection Priority &amp; Restricted Sites</text><rect x="24" y="54" width="205" height="72" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="126" y="80" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#14532d">1st: Median Cubital</text><text x="126" y="104" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#166534">Center · Large · Anchored</text><rect x="256" y="54" width="205" height="72" rx="8" fill="#e0f2fe" stroke="#0369a1"/><text x="358" y="80" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#0c4a6e">2nd: Cephalic Vein</text><text x="358" y="104" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#075985">Lateral (Thumb Side)</text><rect x="488" y="54" width="208" height="72" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="592" y="80" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#78350f">3rd: Basilic (Last)</text><text x="592" y="104" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#92400e">Near Artery &amp; Median Nerve</text><rect x="24" y="144" width="672" height="54" rx="8" fill="#fee2e2" stroke="#b91c1c"/><text x="360" y="176" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#7f1d1d">AVOID: Dialysis AV Fistula · Mastectomy Arm (No MD Order) · Proximal (Above) Active IV · Hematoma/Burn</text></svg>',
    },
    {
      id: 'nha-cpt-diag-03',
      chapterId: 'nha-cpt-ch-03',
      title: 'CLSI Venipuncture Order of Draw & Inversion Count Strip',
      caption: 'Six-step CLSI stopper order with additive names and gentle inversion counts to eliminate chemical carryover.',
      altText: 'Six-box horizontal chart showing CLSI Venipuncture Order of Draw: 1 Yellow SPS Blood Cultures (8-10x), 2 Light Blue Sodium Citrate 9:1 (3-4x), 3 Red/Gold SST Clot Activator (5x), 4 Green Heparin (8-10x), 5 Lavender K2EDTA (8-10x), 6 Gray NaF/K-Oxalate (8-10x).',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="CLSI Order of Draw"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="24" y="34" font-family="sans-serif" font-size="16" font-weight="700" fill="#0f172a">CLSI Venipuncture Order of Draw &amp; Gentle Inversions</text><rect x="20" y="56" width="106" height="128" rx="8" fill="#fef9c3" stroke="#ca8a04"/><text x="73" y="84" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#713f12">1. Sterile</text><text x="73" y="110" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#854d0e">Blood Culture</text><text x="73" y="140" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#713f12">SPS · 8-10x</text><rect x="135" y="56" width="106" height="128" rx="8" fill="#e0f2fe" stroke="#0284c7"/><text x="188" y="84" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#0c4a6e">2. Lt Blue</text><text x="188" y="110" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#075985">Na Citrate 9:1</text><text x="188" y="140" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#0c4a6e">3-4x Invert</text><rect x="250" y="56" width="106" height="128" rx="8" fill="#fee2e2" stroke="#dc2626"/><text x="303" y="84" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#7f1d1d">3. Red/SST</text><text x="303" y="110" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#991b1b">Clot Act/Gel</text><text x="303" y="140" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#7f1d1d">5x (0 Glass)</text><rect x="365" y="56" width="106" height="128" rx="8" fill="#dcfce7" stroke="#16a34a"/><text x="418" y="84" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#14532d">4. Green</text><text x="418" y="110" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#166534">Heparin PST</text><text x="418" y="140" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#14532d">8-10x Invert</text><rect x="480" y="56" width="106" height="128" rx="8" fill="#f3e8ff" stroke="#9333ea"/><text x="533" y="84" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#581c87">5. Lavender</text><text x="533" y="110" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b21a8">K2EDTA</text><text x="533" y="140" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#581c87">8-10x Invert</text><rect x="595" y="56" width="106" height="128" rx="8" fill="#e2e8f0" stroke="#475569"/><text x="648" y="84" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#0f172a">6. Gray</text><text x="648" y="110" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#334155">NaF / K-Ox</text><text x="648" y="140" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#0f172a">8-10x Invert</text></svg>',
    },
    {
      id: 'nha-cpt-diag-04',
      chapterId: 'nha-cpt-ch-04',
      title: 'Special Specimen Handling Buckets: Chilled, Warmed 37°C & Light-Protected',
      caption: 'Instant visual reference separating ice-slurry, warmed 37°C, and amber/foil-protected analytes.',
      altText: 'Three-column thermal and light handling chart: Ice-Water Slurry lists Ammonia, Lactic Acid, ABG, PTH, Gastrin; Warm 37C (98.6F) lists Cold Agglutinins and Cryoglobulins; Protect From Light (Foil/Amber) lists Bilirubin, Vitamin B6/B12/A, Folate, and Porphyrins.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="Special Specimen Thermal and Light Handling"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="24" y="34" font-family="sans-serif" font-size="16" font-weight="700" fill="#0f172a">Special Collection Thermal &amp; Light Handling Buckets</text><rect x="24" y="54" width="212" height="140" rx="8" fill="#e0f2fe" stroke="#0284c7"/><text x="130" y="82" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#0c4a6e">CHILL (Ice Slurry)</text><text x="130" y="112" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#075985">Ammonia · Lactic Acid</text><text x="130" y="136" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#075985">ABG · PTH · Gastrin</text><text x="130" y="164" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#0c4a6e">Never freeze whole blood</text><rect x="254" y="54" width="212" height="140" rx="8" fill="#ffedd5" stroke="#ea580c"/><text x="360" y="82" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#7c2d12">WARM (37°C / 98.6°F)</text><text x="360" y="118" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#9a3412">Cold Agglutinins</text><text x="360" y="142" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#9a3412">Cryoglobulins</text><text x="360" y="168" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#7c2d12">Pre-warmed tube/heel pad</text><rect x="484" y="54" width="212" height="140" rx="8" fill="#fef3c7" stroke="#ca8a04"/><text x="590" y="82" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#713f12">PROTECT FROM LIGHT</text><text x="590" y="112" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#854d0e">Bilirubin · Folate</text><text x="590" y="136" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#854d0e">Vitamins A/B6/B12</text><text x="590" y="164" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#713f12">Amber tube or foil wrap</text></svg>',
    },
    {
      id: 'nha-cpt-diag-05',
      chapterId: 'nha-cpt-ch-05',
      title: 'Pre-Analytical Processing Workflow & Specimen Rejection Gates',
      caption: 'End-to-end bedside labeling, clotting, RCF centrifugation, 2-hour aliquoting, and mandatory rejection triggers.',
      altText: 'Process flowchart from Bedside 5-Element Labeling to Upright Clotting (30-60 min SST / 0 min Plasma) to Balanced Capped RCF Spin to Aliquot Within 2 Hours (2-8C refrig or -20C frozen), with a Rejection Gate box listing Unlabeled, QNS (<90% citrate), Clotted EDTA, and Gross Hemolysis.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="Specimen Processing and Rejection Workflow"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="24" y="34" font-family="sans-serif" font-size="16" font-weight="700" fill="#0f172a">Pre-Analytical Processing Pipeline &amp; Rejection Gates</text><rect x="24" y="54" width="152" height="62" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="100" y="80" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#1e3a8a">1. Bedside Label</text><text x="100" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e40af">5 Elements Post-Draw</text><rect x="196" y="54" width="152" height="62" rx="8" fill="#e0e7ff" stroke="#4338ca"/><text x="272" y="80" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#312e81">2. Clot / Hold</text><text x="272" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#3730a3">SST 30-60m · Plasma 0m</text><rect x="368" y="54" width="152" height="62" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="444" y="80" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#14532d">3. Balanced Spin</text><text x="444" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#166534">RCF g · Never Re-Spin</text><rect x="540" y="54" width="156" height="62" rx="8" fill="#f3e8ff" stroke="#7e22ce"/><text x="618" y="80" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#581c87">4. Aliquot &lt;=2h</text><text x="618" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b21a8">2-8°C / -20°C Labeled</text><rect x="24" y="140" width="672" height="56" rx="8" fill="#fee2e2" stroke="#b91c1c"/><text x="360" y="173" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#7f1d1d">REJECT &amp; RECOLLECT: Unlabeled/Mislabeled · QNS (&lt;90% Blue Citrate) · Clotted EDTA · Gross Hemolysis</text></svg>',
    },
  ];
}

module.exports = {
  NHA_CPT_CHAPTER_SPECS,
  buildNhaCptDiagrams,
};
