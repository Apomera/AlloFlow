'use strict';

// Native Learning Library Chapters (5 chapters x 4 sections = 20 sections),
// 20 concise inline 4-choice knowledge checks (balanced [5,5,5,5] by builder, 0.0% tied),
// and 5 text-accessible structured diagrams + placements for NHA CCMA.

const CCMA_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Master clinical medical terminology roots/prefixes/suffixes, directional anatomy, core body system physiology, outpatient pharmacology calculations, and preventive healthcare delivery models.',
    objective: 'Decode medical terms, map body-system symptoms accurately, perform basic clinic dosing conversions, and support evidence-based patient education.',
    sections: [
      {
        heading: '1.1 Medical Terminology, Anatomical Planes & Directional Terms',
        keyTerms: ['Prefix/Root/Suffix', 'Sagittal/Coronal/Transverse Planes', 'Proximal vs. Distal', 'Medial vs. Lateral', 'Abdominopelvic Quadrants', 'Common Diagnostic Suffixes'],
        content: 'Medical terms build systematically from a prefix (location/number/status: brady- = slow, tachy- = fast, dys- = difficult/painful, hyper- = excessive), a combining root (cardi/o = heart, nephr/o = kidney, hepat/o = liver, pneum/o = lung), and a suffix (condition or procedure: -itis = inflammation, -ectomy = surgical removal, -otomy = surgical incision, -ostomy = permanent opening, -scopy = visual examination, -pathy = disease). Anatomical position assumes standing erect, facing forward, palms anteriorly. Planes divide the body into left/right (sagittal), front/back (frontal/coronal), and upper/lower (transverse/horizontal). Directional pairs anchor clinical charting: proximal (closer to trunk/origin) vs. distal (farther from trunk), medial (toward midline) vs. lateral (away from midline), and superior vs. inferior.',
        examples: [
          'Decoding "cholecystectomy" into chole- (bile) + cyst/o (sac/bladder) + -ectomy (surgical removal) = surgical removal of the gallbladder.',
          'Charting a laceration on the "distal lateral right forearm" rather than vague non-anatomical directions.',
        ],
        nonExamples: [
          'Confusing "-otomy" (cutting into, e.g., tracheotomy) with "-ostomy" (creating a permanent stoma/opening, e.g., tracheostomy).',
          'Describing the wrist as proximal to the elbow (the wrist is DISTAL to the elbow; the shoulder is proximal).',
        ],
        misconception: 'Mixing up proximal/distal on limbs—always measure distance from the point of attachment at the torso (shoulder or hip): fingers are distal to the wrist, and the knee is proximal to the ankle.',
        dataRows: [
          ['-ectomy / -otomy / -ostomy', 'Removal / Incision / Artificial opening', 'Confusing temporary incision (-otomy) with stoma (-ostomy)'],
          ['Sagittal / Frontal / Transverse', 'Left-Right / Front-Back / Upper-Lower', 'Swapping coronal (front/back) and transverse (top/bottom)'],
          ['RUQ / RLQ / LUQ / LLQ', 'RUQ=liver/gallbladder; RLQ=appendix; LUQ=spleen/stomach', 'Placing the appendix in the LUQ instead of RLQ'],
        ],
        retrieval: [
          'Distinguish the suffixes -itis, -osis, -ectomy, -otomy, and -ostomy with one clinical example each.',
          'Which primary abdominal organs reside in the Right Upper Quadrant (RUQ) versus the Right Lower Quadrant (RLQ)?',
        ],
        transfer: 'Break unfamiliar terms from RIGHT (suffix) to LEFT (prefix -> root); for limbs, Proximal = Proximity to torso, Distal = Distant from torso!',
        check: {
          prompt: 'Which anatomical plane divides the human body into superior (upper) and inferior (lower) sections?',
          choices: [
            'Transverse plane',
            'Midsagittal vertical midline plane dividing left and right',
            'Coronal frontal vertical plane dividing anterior and posterior',
            'Oblique diagonal surgical plane crossing at forty-five degrees',
          ],
          answerIndex: 0,
          rationale: 'The transverse (horizontal) plane cuts horizontally across the body to separate superior (upper) and inferior (lower) regions.',
        },
      },
      {
        heading: '1.2 Body Systems Anatomy, Physiology & Outpatient Pathologies',
        keyTerms: ['Homeostasis', 'Cardiopulmonary Circulation', 'Endocrine Feedback', 'Musculoskeletal/Nervous Basics', 'Renal Filtration', 'Common Chronic Conditions'],
        content: 'Clinical medical assistants triage messages, prepare exams, and document histories across all 11 organ systems. In the cardiovascular system, deoxygenated blood enters the right atrium -> tricuspid valve -> right ventricle -> pulmonary artery -> lungs -> pulmonary veins -> left atrium -> mitral (bicuspid) valve -> left ventricle -> aorta. In the endocrine system, pancreatic beta cells secrete insulin (lowers blood glucose) while alpha cells secrete glucagon (raises glucose); thyroid T3/T4 regulate metabolic rate (controlled by pituitary TSH). The renal nephron filters plasma at the glomerulus to balance fluids, electrolytes, and blood pressure (renin-angiotensin system). Recognizing cardinal warning signs—such as substernal chest pressure radiating to the jaw, unilateral facial droop (FAST stroke signs), or wheezing with stridor—enables rapid provider escalation.',
        examples: [
          'Recognizing that Type 1 diabetes reflects autoimmune destruction of pancreatic beta cells causing absolute insulin deficiency, whereas Type 2 centers on insulin resistance.',
          'Escalating a patient arriving for a routine follow-up who exhibits slurred speech and sudden right-arm weakness (acute stroke alert) immediately to the provider/EMS.',
        ],
        nonExamples: [
          'Assuming pulmonary arteries carry oxygenated blood—pulmonary arteries carry DEOXYGENATED blood from right ventricle to lungs.',
          'Telling a patient with crushing chest pain and diaphoresis to sit quietly in the waiting room for 45 minutes.',
        ],
        misconception: 'Believing all arteries carry oxygenated blood and all veins carry deoxygenated blood—arteries ALWAYS carry blood AWAY from the heart (pulmonary artery = deoxygenated), and veins carry blood TOWARD the heart (pulmonary veins = oxygenated).',
        dataRows: [
          ['Heart Valves (Right -> Left)', 'Tricuspid -> Pulmonic -> Mitral (Bicuspid) -> Aortic', 'Placing the mitral valve on the right side of the heart'],
          ['Endocrine Glucose Control', 'Beta cells = Insulin (lowers); Alpha cells = Glucagon (raises)', 'Reversing insulin and glucagon physiologic effects'],
          ['FAST Stroke Screening', 'Face drooping, Arm weakness, Speech difficulty, Time (911)', 'Delaying emergency escalation for outpatient vitals first'],
        ],
        retrieval: [
          'Trace a red blood cell from the superior vena cava through all four heart chambers and valves to the aorta.',
          'Which specific cells of the pancreas secrete insulin, and how does Type 1 differ from Type 2 diabetes?',
        ],
        transfer: 'Arteries = Away from heart; Right side = Tricuspid ("Tri before Bi" -> Left = Bicuspid/Mitral); acute chest pain or FAST stroke signs = immediate escalation!',
        check: {
          prompt: 'Which heart valve separates the left atrium from the left ventricle to prevent retrograde blood flow during ventricular systole?',
          choices: [
            'Mitral (bicuspid) valve',
            'Tricuspid three-leaflet right atrioventricular heart valve',
            'Pulmonic semilunar valve exiting the right ventricular chamber',
            'Aortic semilunar valve separating left ventricle from systemic aorta',
          ],
          answerIndex: 0,
          rationale: 'The mitral (bicuspid) valve lies between the left atrium and left ventricle, whereas the tricuspid valve lies between the right atrium and right ventricle.',
        },
      },
      {
        heading: '1.3 Clinical Pharmacology Fundamentals & Clinic Dosing Conversions',
        keyTerms: ['Pharmacokinetics (ADME)', 'Routes of Administration', 'Metric Conversions (mg/mcg/mL)', 'Weight Conversions (lb/2.2=kg)', 'Seven Rights of Medication Admin', 'Controlled Drug Security'],
        content: 'Medical assistants prepare and administer select outpatient medications and immunizations strictly under provider order and state scope of practice. Pharmacokinetics follows ADME: Absorption (entry into bloodstream), Distribution (transport to tissues), Metabolism (biotransformation, primarily liver), and Excretion (elimination, primarily kidneys). Master core metric conversions with zero decimal errors: 1 g = 1,000 mg; 1 mg = 1,000 mcg; 1 L = 1,000 mL; 1 tsp = 5 mL; 1 tbsp = 15 mL; 1 fl oz = 30 mL; weight in kg = weight in lb / 2.2. Always verify the Rights of Medication Administration (Right Patient [2 identifiers], Right Drug, Right Dose, Right Route, Right Time, Right Documentation, Right Reason/Refusal) and perform triple label checks (on pulling from cabinet, while drawing up, and before returning/discarding vial).',
        examples: [
          'Converting a child\'s weight of 44 lb to 20 kg (44 / 2.2) before verifying a weight-based 15 mg/kg acetaminophen order (300 mg).',
          'Checking a vaccine vial label three separate times (retrieval, syringe draw, pre-injection) and logging lot number, expiration, manufacturer, site, and VIS date in the EHR.',
        ],
        nonExamples: [
          'Multiplying pounds by 2.2 instead of dividing by 2.2—which produces a massive 4.8x pediatric overdose error!',
          'Documenting an immunization as "given" BEFORE actually administering the injection to the patient.',
        ],
        misconception: 'Thinking a medical assistant can independently adjust a medication dose or authorize a refill without provider approval—MAs execute specific standing orders/protocols or provider-signed orders only, never independent prescribing.',
        dataRows: [
          ['Weight & Metric Conversions', 'kg = lb / 2.2; 1 g = 1,000 mg; 1 mg = 1,000 mcg; 1 tsp = 5 mL', 'Multiplying lb by 2.2 or misplacing decimal by 10x'],
          ['ADME Pharmacokinetics', 'Absorption -> Distribution -> Metabolism (liver) -> Excretion (kidney)', 'Swapping primary liver metabolism with primary renal excretion'],
          ['Triple Label Check', '1. Pull from stock  2. Draw/pour dose  3. Before returning/giving', 'Charting medication administration before actually giving it'],
        ],
        retrieval: [
          'Convert 154 lb to kilograms and calculate the volume to draw if ordered 75 mg IM from a 50 mg/mL vial.',
          'What are the three mandatory label-check moments when preparing an outpatient injection?',
        ],
        transfer: 'Pounds to kg = DIVIDE by 2.2 (kg is ALWAYS the smaller number!); Desired / Have x Vehicle = Volume; NEVER chart an injection before giving it!',
        check: {
          prompt: 'A provider orders 75 mg of an intramuscular medication from a vial labeled 50 mg/mL. What exact volume should the medical assistant draw into the syringe?',
          choices: [
            '1.5 mL',
            '0.67 mL calculated by inverting concentration over dose',
            '2.5 mL adding an extra milliliter for needle dead space',
            '3.0 mL doubling the ordered dose for intramuscular depot',
          ],
          answerIndex: 0,
          rationale: 'Using the clinic dosage formula Desired / Have x Volume: dividing the ordered 75 mg dose by the 50 mg/mL stock concentration equals exactly 1.5 mL.',
        },
      },
      {
        heading: '1.4 Nutrition, Preventive Health & Healthcare Delivery Systems',
        keyTerms: ['Macronutrients (4/4/9 kcal/g)', 'Fat-Soluble Vitamins (ADEK)', 'Preventive Screening Levels', 'PCMH & Interprofessional Team', 'HMO vs. PPO vs. EPO', 'Patient Education Teach-Back'],
        content: 'Nutrition counseling reinforces provider care plans: carbohydrates and proteins provide 4 kcal/g, while fats provide 9 kcal/g. Fat-soluble vitamins (A, D, E, K) are stored in liver/adipose tissue and can accumulate to toxicity, whereas water-soluble vitamins (B-complex, C) are excreted readily in urine. Preventive care spans three levels: Primary prevention stops disease before it starts (immunizations, smoking cessation, seatbelts); Secondary prevention detects early asymptomatic disease via screening (mammograms, Pap smears, colonoscopy, BP checks); Tertiary prevention limits disability and complications in established chronic disease (cardiac rehab, diabetic foot care). Modern outpatient care operates across Patient-Centered Medical Homes (PCMH) and diverse payer models: HMO (requires PCP referral, strictly in-network), PPO (flexible in/out-of-network without PCP referrals), and EPO (in-network only, no PCP referral).',
        examples: [
          'Classifying an annual influenza vaccine as Primary prevention, a screening mammogram as Secondary prevention, and physical therapy after a stroke as Tertiary prevention.',
          'Using the "teach-back" method ("In your own words, can you show me how you will test your blood sugar at home?") to verify patient comprehension without shaming.',
        ],
        nonExamples: [
          'Classifying a screening colonoscopy as Primary prevention—screening detects early disease, making it Secondary prevention.',
          'Asking a closed yes/no question ("Do you understand?") as the sole check of complex home-care instructions.',
        ],
        misconception: 'Thinking vitamin C or B12 are fat-soluble—only vitamins A, D, E, and K are fat-soluble (remember "ADEK" or "All Dogs Eat Kibble"!).',
        dataRows: [
          ['Caloric Yield & Vitamins', 'Carb=4, Protein=4, Fat=9 kcal/g; Fat-soluble = A, D, E, K', 'Listing vitamin C or B12 as fat-soluble storage vitamins'],
          ['Prevention Levels', 'Primary=Vaccines; Secondary=Screenings; Tertiary=Rehab/Complications', 'Labeling mammograms or BP screening as Primary prevention'],
          ['HMO vs. PPO Plans', 'HMO=PCP gatekeeper + referrals; PPO=No referral + out-of-network', 'Telling an HMO patient they never need PCP specialist referrals'],
        ],
        retrieval: [
          'Classify each as Primary, Secondary, or Tertiary prevention: HPV vaccination, A1C screening, and post-MI cardiac rehabilitation.',
          'How does an HMO health plan differ from a PPO regarding PCP referrals and out-of-network specialist coverage?',
        ],
        transfer: 'ADEK = Fat-soluble; 4-4-9 kcal/g; Primary = Prevent, Secondary = Screen, Tertiary = Treat/Rehab; Teach-Back beats "Do you understand?" every time!',
        check: {
          prompt: 'Which level of preventive healthcare is represented by performing a routine screening mammogram or fecal occult blood test in an asymptomatic adult?',
          choices: [
            'Secondary prevention',
            'Primary prevention designed to stop disease before biological onset',
            'Tertiary prevention focused on minimizing chronic stroke disability',
            'Quaternary emergency surgical stabilization inside intensive care',
          ],
          answerIndex: 0,
          rationale: 'Secondary prevention uses early detection screenings (mammograms, Pap smears, BP checks, colonoscopies) to identify asymptomatic disease early when treatment is most effective.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Execute textbook outpatient clinical care: AHA blood pressure and vital sign measurement, BMI calculations, exam rooming and positioning, OSHA bloodborne pathogen protection, autoclave sterilization QA, CLIA-waived POCT, and safe injection/vaccine administration.',
    objective: 'Measure accurate vitals, maintain OSHA/CDC infection control, validate sterilization and CLIA-waived QC, and perform safe outpatient clinical procedures.',
    sections: [
      {
        heading: '2.1 Vital Signs, Anthropometrics (BMI), Orthostatics & Pain',
        keyTerms: ['AHA BP Categories', 'BP Cuff Sizing (40%/80%)', 'Pulse/Respirations/SpO2', 'BMI = kg/m^2 = 703*lb/in^2', 'Orthostatic Hypotension', 'Pediatric Head Circumference'],
        content: 'Accurate vital signs establish clinical baselines. Adult resting norms: Pulse 60–100 bpm (radial standard; apical 5th ICS midclavicular line for infants/irregular pulses/digoxin), Respirations 12–20 breaths/min (count unobtrusively right after radial pulse), Temperature 97.8°F–99.1°F (36.5°C–37.3°C; rectal ~1°F higher, axillary ~1°F lower than oral), SpO2 >= 95% on room air. AHA Blood Pressure categories: Normal < 120/< 80; Elevated 120–129/< 80; Stage 1 Hypertension 130–139 OR 80–89; Stage 2 >= 140 OR >= 90; Hypertensive Crisis > 180 AND/OR > 120. Cuff sizing is critical: bladder width = 40% of arm circumference, bladder length = 80% — a cuff that is TOO SMALL gives a FALSELY HIGH BP, while a cuff TOO LARGE gives a FALSELY LOW BP! Calculate Body Mass Index via BMI = kg / m^2 or (703 x lb) / in^2 (Normal 18.5–24.9; Overweight 25.0–29.9; Obese >= 30.0).',
        examples: [
          'Measuring BP after 5 minutes of quiet seated rest with feet flat on the floor, back supported, and arm supported at heart level—never over thick sleeves or on an arm with a dialysis fistula or lymphedema.',
          'Recognizing positive orthostatic hypotension when systolic BP drops >= 20 mmHg or diastolic drops >= 10 mmHg (or pulse rises >= 20 bpm) upon standing from supine.',
        ],
        nonExamples: [
          'Using a standard adult cuff on a bariatric arm—the undersized cuff produces an artificially elevated BP reading.',
          'Announcing "I am going to count your breaths now," which makes the patient consciously alter their respiratory rate.',
        ],
        misconception: 'Thinking a too-small BP cuff causes a falsely low reading—it takes MORE pneumatic pressure to compress a large arm with a small bladder, so Too Small = Falsely HIGH, Too Large = Falsely LOW!',
        dataRows: [
          ['AHA Blood Pressure', 'Normal <120/<80; Elev 120-129/<80; Stg1 130-139/80-89; Stg2 >=140/90', 'Using too-small cuff (falsely HIGH) or uncrossed/dangling arm'],
          ['BMI Formula & Cutoffs', 'BMI = kg/m^2 = (703*lb)/in^2; Norm 18.5-24.9; Overwt 25-29.9; Obese >=30', 'Forgetting to square height in inches or meters'],
          ['Orthostatic Positivity', 'Supine -> Sit -> Stand: SBP drop >= 20 OR DBP drop >= 10 mmHg', 'Taking BP on an arm with an AV fistula or mastectomy side'],
        ],
        retrieval: [
          'Calculate the BMI of a patient weighing 180 lb and standing 70 inches tall, and state their BMI category.',
          'How do a cuff that is too small versus a cuff that is too large distort systolic and diastolic blood pressure readings?',
        ],
        transfer: 'Too Small Cuff = Falsely HIGH BP; Too Large = Falsely LOW! Never take BP on a mastectomy, lymphedema, or dialysis-fistula arm; count respirations stealthily!',
        check: {
          prompt: 'Using a blood pressure cuff whose inflatable bladder is TOO SMALL for a patient\'s upper arm circumference causes which measurement error?',
          choices: [
            'Falsely elevated blood pressure',
            'Falsely decreased systolic and diastolic blood pressure',
            'Inability to hear Korotkoff sounds over brachial artery',
            'Instantaneous drop in peripheral radial oxygen saturation',
          ],
          answerIndex: 0,
          rationale: 'An undersized cuff requires higher pneumatic inflation pressure to compress the brachial artery, yielding a falsely high (elevated) blood pressure reading.',
        },
      },
      {
        heading: '2.2 Patient Rooming, Exam Positioning & Specialty Testing',
        keyTerms: ['Fowler/Semi-Fowler', 'Lithotomy & Sims', 'Trendelenburg & Dorsal Recumbent', 'Snellen 20 ft Acuity', 'Ishihara Color Vision', 'Peak Flow & Spirometry'],
        content: 'Proper positioning and modest draping maximize diagnostic visibility while preserving patient dignity. Memorize exam positions: Fowler\'s (seated 45°–60°; High Fowler\'s 90° for dyspnea/respiratory distress), Supine (flat on back for anterior torso/abdomen/ECG), Dorsal Recumbent (back with knees bent, feet flat on table for abdominal relaxation/vaginal exam without stirrups), Lithotomy (feet in stirrups for Pap/pelvic exam), Sims\' (left lateral with right knee flexed sharply toward chest for rectal exam/enema), Prone (face down for back/spine), Knee-Chest (proctologic/sigmoidoscopy), and Trendelenburg (supine with feet elevated 15°–30° above head for syncope/shock). For distance vision screening, position the patient 20 feet from the Snellen chart (20/40 means the patient sees at 20 ft what a normal eye sees at 40 ft); Ishihara plates screen for red-green color deficiency.',
        examples: [
          'Placing a patient experiencing acute shortness of breath into High Fowler\'s position (seated upright at 90°) to optimize diaphragmatic expansion.',
          'Positioning a patient in left-sided Sims\' position with modest draping prior to a rectal examination.',
        ],
        nonExamples: [
          'Placing a patient with severe COPD dyspnea flat in Trendelenburg position (worsens breathing dramatically).',
          'Interpreting 20/40 vision as BETTER than 20/20 vision—a larger denominator means WORSE distance visual acuity.',
        ],
        misconception: 'Mixing up Dorsal Recumbent and Lithotomy—both lie on the back with knees flexed, but ONLY Lithotomy places the patient\'s feet in stirrups at the edge of the exam table.',
        dataRows: [
          ['Fowler\'s / Sims\' / Lithotomy', 'Fowler=Dyspnea; Sims=Left lateral rectal; Lithotomy=Stirrups pelvic', 'Placing a dyspneic patient flat or using Sims\' for a Pap smear'],
          ['Snellen Visual Acuity', '20 feet away; test OD, OS, then OU; 20/40 = worse than 20/20', 'Standing 10 feet away without a 10-ft scaled Snellen chart'],
          ['Ishihara & Audiometry', 'Ishihara=Color plates (red-green); Audiometry=Pure-tone hearing Hz/dB', 'Using Snellen eye letters to diagnose color blindness'],
        ],
        retrieval: [
          'Match the correct patient position to each exam: Pap smear, acute asthma dyspnea, rectal exam, and acute syncope/lightheadedness.',
          'Explain exactly what a Snellen acuity result of "20/50 OS" means clinically.',
        ],
        transfer: 'Fowler = Breathing; Sims = Left-Side Rectal; Lithotomy = Stirrups Pelvic; Trendelenburg = Feet Up for Syncope; Snellen larger bottom number = poorer vision!',
        check: {
          prompt: 'Which examination position places the patient on their left side with the left arm behind the back and the right knee sharply flexed toward the chest for a rectal exam?',
          choices: [
            'Sims\' position',
            'Lithotomy position with both feet elevated inside stirrups',
            'High Fowler\'s position seated completely upright at ninety degrees',
            'Trendelenburg position lying supine with legs raised above heart',
          ],
          answerIndex: 0,
          rationale: 'Sims\' (left lateral recumbent) position aligns the sigmoid colon and rectum safely for rectal exams, flexible sigmoidoscopy prep, or enema administration.',
        },
      },
      {
        heading: '2.3 OSHA Bloodborne Pathogens, Infection Control & Autoclave QA',
        keyTerms: ['Standard vs. Transmission Precautions', 'Donning & Doffing PPE', 'OSHA Exposure Control Plan', 'Sanitization -> Disinfection -> Sterilization', 'Autoclave 121°C / 15 psi', 'Spore Biological Indicators'],
        content: 'CDC Standard Precautions treat EVERY patient\'s blood, body fluids (except sweat), non-intact skin, and mucous membranes as potentially infectious. Hand hygiene (alcohol rub for routine clean hands; soap-and-water >= 20 seconds when visibly soiled or after C. difficile/norovirus!) is the #1 defense against healthcare-associated infections. Transmission-Based Precautions layer on top: Contact (gown + gloves for MRSA/C. diff), Droplet (surgical mask within 3–6 ft for influenza/pertussis/meningitis), and Airborne (fit-tested N95 respirator + negative-pressure AIIR room for TB, measles, varicella). Follow CDC PPE order: Don Gown -> Mask -> Goggles -> Gloves; Doff Gloves -> Goggles -> Gown -> Mask (hand hygiene after!). OSHA Bloodborne Pathogens (29 CFR 1910.1030) mandates an annual Exposure Control Plan, free Hepatitis B vaccination series (or signed declination), safety-engineered sharps, NEVER recapping needles, and immediate soap-and-water wash + post-exposure evaluation after a needlestick. Instrument reprocessing progresses from Sanitization (scrubbing debris) -> Disinfection (kills most microbes, not spores) -> Sterilization (destroys ALL microbes + bacterial spores via steam autoclave at 121°C / 250°F, 15 psi, 15–30 min, verified weekly with Geobacillus stearothermophilus biological spore strips!).',
        examples: [
          'Immediately washing a needlestick puncture with soap and water (do NOT squeeze/bleach), reporting to the supervisor, and initiating confidential HIV/HBV/HCV post-exposure follow-up.',
          'Running a Geobacillus stearothermophilus biological spore indicator test at least weekly to prove the clinic autoclave genuinely kills heat-resistant bacterial endospores.',
        ],
        nonExamples: [
          'Using alcohol-based hand rub alone after caring for a patient with C. difficile diarrhea (alcohol does NOT kill C. diff spores—use soap and water!).',
          'Relying solely on autoclave indicator tape color change to prove sterility—chemical tape only proves heat exposure, NOT spore kill!',
        ],
        misconception: 'Thinking chemical indicator tape stripes changing dark prove instruments inside a pouch are sterile—chemical indicators verify temperature/steam exposure, whereas ONLY biological spore indicators verify true microbial/spore destruction.',
        dataRows: [
          ['PPE Donning vs. Doffing', 'Don: Gown-Mask-Goggles-Gloves; Doff: Gloves-Goggles-Gown-Mask', 'Removing gloves last and touching face/mask with dirty gloves'],
          ['Airborne vs. Droplet', 'Airborne (TB/Measles/Varicella)=N95 + Neg Pressure; Droplet=Surg Mask', 'Wearing only a surgical mask inside an active TB room'],
          ['Steam Autoclave QA', '121°C (250°F), 15 psi, 15-30 min; weekly biological spore strips', 'Assuming autoclave tape alone guarantees spore destruction'],
        ],
        retrieval: [
          'State the exact CDC order for donning and doffing full PPE (gown, mask, goggles, gloves).',
          'What temperature, pressure, and biological QA indicator validate steam autoclave sterilization?',
        ],
        transfer: 'C. diff = Soap & Water; TB/Measles/Varicella = N95 + Negative Pressure; Autoclave = 121°C (250°F) + 15 psi + Weekly Spore Test; NEVER recap needles!',
        check: {
          prompt: 'Which sterilization quality-assurance method is the ONLY definitive proof that a clinic steam autoclave actually killed heat-resistant bacterial endospores?',
          choices: [
            'Biological spore indicator test',
            'External autoclave tape showing diagonal dark color stripes',
            'Checking that the instrument pouch feels hot upon opening',
            'Recording the start and stop times manually on a paper log',
          ],
          answerIndex: 0,
          rationale: 'Biological indicators containing live Geobacillus stearothermophilus spores are incubated after autoclaving to prove true microbial/endospore destruction.',
        },
      },
      {
        heading: '2.4 CLIA-Waived Point-of-Care Testing & Medication Administration',
        keyTerms: ['CLIA-Waived QC Controls', 'Urinalysis & Clean-Catch Midstream', 'Rapid Strep & Urine hCG', 'IM (90°), SubQ (45°), ID (10-15°)', 'Deltoid/Vastus Lateralis/Ventrogluteal', 'VIS & Vaccine Cold Chain'],
        content: 'Under CLIA \'88, medical assistants routinely perform CLIA-waived Point-of-Care Tests (urine dipstick, urine hCG pregnancy, fingerstick blood glucose, hemoglobin A1C, rapid Group A Strep, influenza/COVID antigen, and fecal occult blood testing [FOBT]). Quality Control (QC) is mandatory: run external positive/negative liquid controls with every new lot/shipment or per manufacturer schedule, never use expired reagents, and document lot numbers and results before testing patient samples! For parenteral injections: Intramuscular (IM) uses 90° angle (21–23G, 1–1.5 in; deltoid <= 1–2 mL, ventrogluteal preferred adult deep muscle, vastus lateralis preferred for infants/toddlers—avoid dorsogluteal sciatic nerve!); Subcutaneous (SubQ) uses 45° (or 90° with short 4–8 mm insulin needles) with 25–27G, 3/8–5/8 in needle in abdomen/outer upper arm/thigh; Intradermal (ID) uses 10°–15° bevel-up with 25–27G, 3/8–5/8 in needle on inner forearm to raise a 6–10 mm wheal (PPD TB read in 48–72 hours by measuring INDURATION in millimeters, NOT redness!). Under NCVIA, provide a Vaccine Information Statement (VIS) before every covered vaccine.',
        examples: [
          'Reading a tuberculin (PPD) skin test 48–72 hours post-injection by palpating and measuring the raised firm INDURATION in millimeters rather than surrounding erythema.',
          'Administering an infant DTaP immunization into the anterolateral thigh (vastus lateralis) rather than the underdeveloped infant deltoid or unsafe dorsogluteal site.',
        ],
        nonExamples: [
          'Running patient glucose strips after a liquid QC control falls out of range without troubleshooting first.',
          'Measuring red skin erythema instead of firm induration when reading a Mantoux TB skin test.',
        ],
        misconception: 'Thinking a PPD TB skin test is read by measuring the red circle—ALWAYS palpate and measure ONLY the firm raised INDURATION in millimeters at 48–72 hours.',
        dataRows: [
          ['Injection Angles & Sites', 'IM=90° (Deltoid/Ventroglut/Vastus Lat); SubQ=45°; ID=10-15° wheal', 'Injecting infant IM vaccines in dorsogluteal (sciatic nerve risk)'],
          ['PPD Tuberculin Read', '48-72 hr window; palpate & measure firm INDURATION in mm only', 'Measuring flat skin redness (erythema) instead of induration'],
          ['CLIA-Waived & VIS Rules', 'Run QC per mfr/new lot; never use expired strips; VIS BEFORE vaccine', 'Handing the Vaccine Information Statement only after leaving clinic'],
        ],
        retrieval: [
          'Compare the needle angle, gauge, and preferred injection sites for IM, SubQ, and ID injections.',
          'When must a clinic run external Quality Control (QC) on a CLIA-waived glucometer or rapid strep kit?',
        ],
        transfer: 'IM=90° (Vastus Lateralis for infants!), SubQ=45° (abdomen/back of arm), ID=10-15° bevel UP; PPD = Induration in mm at 48-72h; QC fails = STOP patient testing!',
        check: {
          prompt: 'Which anatomical muscle is the safest and preferred intramuscular (IM) injection site for routine immunizations in infants and toddlers under 12 months?',
          choices: [
            'Vastus lateralis (anterolateral thigh)',
            'Dorsogluteal upper outer buttock near the sciatic nerve',
            'Deltoid upper arm muscle regardless of low infant muscle mass',
            'Inner volar forearm dermis at a fifteen-degree angle',
          ],
          answerIndex: 0,
          rationale: 'The vastus lateralis in the anterolateral thigh is the largest, safest, nerve-free muscle mass for IM injections in infants and young toddlers.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Master CLSI phlebotomy standards from vein selection and tourniquet limits to exact tube Order of Draw, additive mechanisms, inversion counts, pediatric capillary puncture depths, pre-analytical error prevention, and non-blood/chain-of-custody specimen protocols.',
    objective: 'Collect hemolysis-free venous and capillary blood samples in exact CLSI Order of Draw and protect specimen integrity from patient bedside to laboratory.',
    sections: [
      {
        heading: '3.1 Venipuncture Site Selection, Vein Anatomy & Tourniquet Safety',
        keyTerms: ['Median Cubital -> Cephalic -> Basilic', 'Tourniquet <= 1 Minute', 'Needle Gauge (21G/22G/23G)', '15°–30° Insertion Angle', 'Restricted Arms (Fistula/Mastectomy/IV)', 'Syncope Response'],
        content: 'Before every draw, verify TWO unique patient identifiers (full name + DOB), confirm fasting/test requirements, assemble supplies, and cleanse the site with 70% isopropyl alcohol (allow to AIR-DRY completely—never blow or fan—to prevent stinging and hemolysis!). In the antecubital fossa, select veins in strict priority: (1) Median cubital vein (1st choice — large, well-anchored, least painful, lowest nerve/artery risk), (2) Cephalic vein (2nd choice — lateral/thumb side, good for obese arms), (3) Basilic vein (3rd/last choice — medial/pinky side, sits directly over the brachial artery and median nerve!). Apply the tourniquet 3–4 inches above the puncture site for NO LONGER THAN 1 MINUTE (prolonged constriction causes hemoconcentration, elevating K+, proteins, and RBCs!). Anchor the vein below the site, insert bevel UP at 15°–30° (typically 21G standard, 22G small adult, 23G butterfly for fragile/elderly/hand veins). NEVER draw from an arm with an AV dialysis fistula, mastectomy/lymphedema side, active hematoma, or above an infusing IV line.',
        examples: [
          'Selecting the well-anchored median cubital vein first, releasing the tourniquet as soon as blood flow is established (always < 60 seconds), and asking the patient to relax their fist (never pump!).',
          'Stopping the draw immediately, removing tourniquet and needle, applying pressure, and lowering the patient\'s head/reclining the chair if the patient becomes pale, diaphoretic, and dizzy (vasovagal syncope).',
        ],
        nonExamples: [
          'Having the patient repeatedly pump their fist tightly while the tourniquet stays on for 3 minutes (causes falsely elevated potassium and hemoconcentration!).',
          'Drawing blood from the same arm as a patient\'s hemodialysis arteriovenous (AV) fistula.',
        ],
        misconception: 'Thinking larger needle gauge numbers mean wider needles—needle gauge is INVERSE to diameter: 21G is WIDER than 23G, and tiny 25G/23G needles pulled with heavy vacuum increase RBC shear hemolysis!',
        dataRows: [
          ['Antecubital Vein Priority', '1st Median Cubital -> 2nd Cephalic -> 3rd Basilic (artery/nerve risk)', 'Choosing basilic vein first over median cubital'],
          ['Tourniquet & Angle Rules', '3-4 in above site; <= 1 minute max; 15°-30° bevel UP; air-dry 70% IPA', 'Leaving tourniquet > 1 min or letting patient pump fist'],
          ['Restricted Sites', 'Avoid AV fistula, mastectomy/lymphedema side, scars, burns, above IV', 'Drawing above an active IV infusion (dilutes specimen!)'],
        ],
        retrieval: [
          'Rank the three antecubital veins in order of preference and explain why the basilic vein is last choice.',
          'Why must a tourniquet remain on for <= 1 minute and why should patients NOT pump their fists?',
        ],
        transfer: 'Median Cubital -> Cephalic -> Basilic; Tourniquet 3-4 in above & <= 1 min; 15-30° Bevel UP; Air-Dry IPA; Bigger Gauge Number = Smaller Needle!',
        check: {
          prompt: 'Which antecubital vein is the FIRST-CHOICE site for routine adult venipuncture because it is large, well-anchored, and farthest from major nerves and the brachial artery?',
          choices: [
            'Median cubital vein',
            'Basilic vein running along the medial border near brachial artery',
            'Radial wrist artery pulsating strongly beneath the thumb side',
            'Dorsal foot saphenous vein requiring written physician permission',
          ],
          answerIndex: 0,
          rationale: 'The median cubital vein centrally bridges the antecubital fossa, rolls least, causes minimal discomfort, and lies safely away from the brachial artery and median nerve.',
        },
      },
      {
        heading: '3.2 CLSI Order of Draw, Tube Additives & Inversion Counts',
        keyTerms: ['Yellow SPS Blood Cultures', 'Light Blue Sodium Citrate (9:1)', 'Red / SST (Gold/Tiger)', 'Green Heparin', 'Lavender EDTA', 'Gray Sodium Fluoride/Potassium Oxalate'],
        content: 'Following the exact CLSI Venipuncture Order of Draw prevents carryover of tube additives (especially potassium-rich EDTA!) from one tube to the next: (1) Yellow (SPS) / Blood Culture bottles — sterile microbiology (8–10 inversions; use chlorhexidine/iodine prep, NOT plain alcohol alone); (2) Light Blue (Sodium Citrate) — PT/INR, aPTT, D-dimer coagulation tests (MUST fill completely to 9:1 blood-to-additive line! 3–4 gentle inversions; use discard tube first with butterfly tubing!); (3) Red / Gold-Tiger SST (Clot activator + gel separator) — CMP/BMP chemistries, lipids, serology (5 inversions; let clot 30 min before centrifuging); (4) Green (Lithium/Sodium Heparin) — STAT plasma chemistry/ammonia (8–10 inversions); (5) Lavender/Purple (EDTA) — CBC, hemoglobin A1C, ESR (8–10 inversions); (6) Gray (Sodium Fluoride antiglycolytic + Potassium Oxalate anticoagulant) — fasting glucose, lactic acid, blood alcohol (8–10 inversions). NEVER shake tubes vigorously—always invert gently!',
        examples: [
          'Remembering the classic mnemonic "Boys Like Ripe Green Lemons Grated" (Blood cultures -> Light blue -> Red/SST -> Green -> Lavender -> Gray) to avoid EDTA carryover.',
          'Drawing a non-additive discard tube first when collecting a Light Blue PT/INR tube with a winged butterfly set so tubing air does not underfill the critical 9:1 citrate ratio.',
        ],
        nonExamples: [
          'Drawing a Lavender EDTA tube BEFORE a Green Heparin or SST chemistry tube—EDTA carryover chelates calcium and injects massive potassium, creating falsely high K+ and falsely low Ca2+!',
          'Sending a half-filled Light Blue sodium citrate tube for PT/INR testing (excess anticoagulant falsely prolongs clotting times!).',
        ],
        misconception: 'Thinking you should shake collection tubes briskly to mix the additive—vigorous shaking ruptures red blood cells (hemolysis), invalidating potassium, LDH, and CBC results; ALWAYS use gentle 180° figure-eight inversions.',
        dataRows: [
          ['1. Blood Cult -> 2. Lt Blue', 'SPS (sterile, 8-10 inv) -> Na Citrate PT/aPTT (9:1 full!, 3-4 inv)', 'Underfilling Light Blue tube or skipping butterfly discard tube'],
          ['3. Red/SST -> 4. Green', 'SST clot activator (5 inv, clot 30m) -> Heparin STAT chem (8-10 inv)', 'Centrifuging SST before complete 30-min clot formation'],
          ['5. Lavender -> 6. Gray', 'EDTA CBC/A1C (8-10 inv) -> NaF/K-Oxalate Glucose/Lactate (8-10 inv)', 'Drawing Lavender before SST/Green (EDTA K+/Ca2+ carryover!)'],
        ],
        retrieval: [
          'Recite the full 6-step CLSI venipuncture Order of Draw with each tube\'s additive, primary lab test, and gentle inversion count.',
          'What exact laboratory distortion happens if Lavender EDTA contaminates a chemistry tube?',
        ],
        transfer: 'Culture -> Light Blue (3-4 inv, 9:1 FULL!) -> Red/SST (5 inv) -> Green (8-10) -> Lavender EDTA (8-10) -> Gray NaF (8-10)! Gentle inversions ONLY!',
        check: {
          prompt: 'Which collection tube must be drawn IMMEDIATELY AFTER blood cultures and filled completely to a strict 9:1 blood-to-additive ratio for PT/INR and aPTT coagulation studies?',
          choices: [
            'Light blue (sodium citrate)',
            'Lavender (potassium EDTA for complete blood counts and A1C)',
            'Gray (sodium fluoride and potassium oxalate for fasting glucose)',
            'Gold SST (clot activator and thixotropic serum separator gel)',
          ],
          answerIndex: 0,
          rationale: 'Light blue sodium citrate tubes are drawn right after sterile blood cultures (3–4 gentle inversions) and require an exact 9:1 fill ratio to keep coagulation times accurate.',
        },
      },
      {
        heading: '3.3 Capillary Puncture (Fingerstick & Heelstick) & Microtainers',
        keyTerms: ['3rd/4th Finger Fleshy Pad', 'Perpendicular to Fingerprint', 'Wipe Away First Drop', 'Infant Heel <= 2.0 mm Lateral/Medial', 'Capillary Order of Draw (EDTA First!)', 'Warming Site 3–5 Min'],
        content: 'Capillary (dermal) puncture is used for point-of-care glucose, infants under 1 year, severe burns, or fragile/inaccessible veins. For adults and children > 1 year, puncture the fleshy palmar surface of the 3rd (middle) or 4th (ring) finger of the non-dominant hand, slightly off-center and PERPENDICULAR to the fingerprint whorls so blood beads cleanly rather than running down ridges; depth <= 2.5–3.0 mm. For infants < 1 year, puncture ONLY the medial or lateral plantar surfaces of the heel (NEVER the center arch or posterior curve—risk of calcaneus bone osteomyelitis!) at a MAXIMUM depth of 2.0 mm! Always wipe away the FIRST drop of blood with clean dry gauze (contains tissue fluid/alcohol that dilutes counts and triggers clotting), and NEVER squeeze ("milk") the finger tightly (causes hemolysis and interstitial tissue fluid dilution). CRITICAL CLSI TRAP: Capillary Microtainer Order of Draw is DIFFERENT from venipuncture — collect Blood Gas first, then LAVENDER (EDTA) FIRST before other anticoagulants and serum tubes so platelets do not clump!',
        examples: [
          'Pre-warming an infant\'s heel with a warm moist compress (<= 42°C) for 3–5 minutes to increase arterialized capillary blood flow before a lateral heelstick (<= 2.0 mm depth).',
          'Collecting the Lavender EDTA microtainer BEFORE the Green/Serum microtainers during a fingerstick capillary draw to minimize platelet clumping.',
        ],
        nonExamples: [
          'Puncturing the center arch of a newborn\'s heel with a 3.0 mm adult lancet (can strike the calcaneus bone and cause osteomyelitis!).',
          'Milking/squeezing the fingertip aggressively to force drops out after a shallow stick.',
        ],
        misconception: 'Using the venipuncture Order of Draw for capillary microtainers—in capillary puncture, EDTA (Lavender) is collected FIRST (right after blood gases) because micro-clotting/platelet clumping starts immediately at the skin puncture!',
        dataRows: [
          ['Adult Fingerstick', '3rd/4th finger pad, perpendicular to ridges, wipe 1st drop, no milking', 'Sticking the thumb/pinky or running cut parallel to whorls'],
          ['Infant Heelstick (< 1 yr)', 'Medial or lateral plantar heel ONLY; max depth <= 2.0 mm', 'Puncturing center arch/back of heel (calcaneus bone injury!)'],
          ['Capillary Microtainer Order', 'Blood Gas -> EDTA (Lavender) -> Other Anticoagulants -> Serum', 'Drawing Serum before EDTA in capillary tubes (platelet clumps!)'],
        ],
        retrieval: [
          'Why must you wipe away the first drop of capillary blood and avoid squeezing ("milking") the puncture site?',
          'How does the CLSI capillary microtainer Order of Draw differ from standard venipuncture Order of Draw?',
        ],
        transfer: '3rd/4th Finger Perpendicular; Wipe 1st Drop; Infant Heel Lateral/Medial <= 2.0 mm; Capillary Microtainer = EDTA (Lavender) FIRST!',
        check: {
          prompt: 'When performing a capillary heelstick on a 3-month-old infant, what is the MAXIMUM safe lancet puncture depth and approved anatomical zone to prevent calcaneus bone injury?',
          choices: [
            '<= 2.0 mm on medial or lateral plantar heel',
            '<= 4.5 mm directly into the center arch of the foot',
            '<= 3.5 mm along the posterior heel curve above the tendon',
            '<= 5.0 mm into the fleshy pad of the infant index finger',
          ],
          answerIndex: 0,
          rationale: 'CLSI standards limit infant heelstick depth to <= 2.0 mm exclusively on the medial or lateral plantar margins to avoid calcaneus bone osteomyelitis.',
        },
      },
      {
        heading: '3.4 Pre-Analytical Error Prevention, Non-Blood Specimens & Chain of Custody',
        keyTerms: ['Hemolysis vs. Hemoconcentration', 'Special Handling (Chill/Light/Warm)', 'Clean-Catch Midstream Urine', '24-Hour Urine Collection', 'Sputum vs. Saliva', 'DOT Chain of Custody (CCF)'],
        content: 'Over 60% of lab errors occur in the pre-analytical phase (patient ID, collection, labeling, transport). Label EVERY tube immediately AT THE PATIENT\'S SIDE after drawing (never pre-label empty tubes!) with full name, DOB/MRN, date, exact military time, and collector initials. Prevent hemolysis (ruptured RBCs elevating K+, LDH, AST) by air-drying alcohol, avoiding tiny needles with strong syringe pull, and inverting gently; prevent hemoconcentration by keeping tourniquets <= 1 minute. Master special transport handling: CHILL on ice slurry immediately (ammonia, lactic acid, ABG, gastrin, PTH); PROTECT FROM LIGHT in amber wrap/foil (bilirubin, vitamin B6, beta-carotene, porphyrins); KEEP WARM at 37°C (cold agglutinins, cryoglobulins). For clean-catch midstream urine, instruct patient to cleanse front-to-back, void initial stream into toilet, collect midstream in sterile cup without touching rim; for 24-hour urine, DISCARD the very first morning void, record start time, collect EVERY drop for 24 hours including the final void at exact hour 24! Forensic/employment drug screens require unbroken Chain of Custody (CCF), temperature check (90°F–100°F / 32°C–38°C within 4 minutes), tamper-evident seals, and donor signature.',
        examples: [
          'Wrapping a neonatal bilirubin tube immediately in aluminum foil or an amber bag because light degrades bilirubin rapidly.',
          'Instructing a 24-hour urine patient to void into the toilet at 7:00 AM on Day 1 (discard!), then collect every subsequent urination through 7:00 AM on Day 2 (include!).',
        ],
        nonExamples: [
          'Pre-labeling three empty tubes before calling the patient into the phlebotomy chair (major wrong-patient mislabeling hazard!).',
          'Accepting a workplace urine drug screen whose temperature strip reads 84°F two minutes after voiding (out of valid 90°F–100°F range!).',
        ],
        misconception: 'Including the very first morning void in a 24-hour urine jug—that first void holds urine produced OVERNIGHT before the 24-hour clock started; ALWAYS discard the first void at hour 0 and include the final void at hour 24!',
        dataRows: [
          ['Special Specimen Handling', 'Chill: Ammonia/Lactate/ABG; Light-protect: Bilirubin; Warm: Cold aggl.', 'Leaving bilirubin under fluorescent lights or chilling cold agglutinins'],
          ['24-Hour Urine Protocol', 'Discard 1st morning void (start clock); collect all through hour 24', 'Putting the initial hour-0 morning void into the 24-hour container'],
          ['Chain of Custody Urine', 'Temp 90°F-100°F within 4 min; bluing in toilet; tamper seal + signatures', 'Allowing donor to wash hands or flush before sealing the cup'],
        ],
        retrieval: [
          'Name two lab tests that must be chilled immediately, two that must be protected from light, and one kept warm at 37°C.',
          'What is the valid temperature range and time window for a Chain-of-Custody urine drug screen?',
        ],
        transfer: 'Label AFTER draw at bedside; Chill = Ammonia/Lactate; Foil/Dark = Bilirubin; 24-hr Urine = Dump 1st, Keep Last; Drug Screen = 90–100°F within 4 min!',
        check: {
          prompt: 'Which laboratory blood specimen must be wrapped in foil or placed inside an amber bag immediately after collection to prevent photodegradation?',
          choices: [
            'Bilirubin',
            'Serum potassium and sodium electrolyte chemistry panel',
            'Hemoglobin A1C collected inside a lavender EDTA tube',
            'Prothrombin time collected inside a light blue citrate tube',
          ],
          answerIndex: 0,
          rationale: 'Bilirubin breaks down rapidly upon exposure to ambient or UV light, producing falsely decreased results unless protected immediately in foil or amber sleeves.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Acquire diagnostic-quality 12-lead ECGs: master cardiac conduction anatomy, exact limb and precordial V1–V6 anatomical landmarks, paper speed/gain calibration, heart rate and PR/QRS/QT interval math, artifact troubleshooting, and urgent rhythm escalation.',
    objective: 'Place all 10 electrodes with precision, calculate ECG rates and intervals accurately, eliminate electrical/mechanical artifacts, and escalate lethal rhythms immediately.',
    sections: [
      {
        heading: '4.1 Cardiac Conduction & Exact 12-Lead Electrode Placement',
        keyTerms: ['SA Node -> AV Node -> Bundle of His -> Purkinje', '10 Electrodes = 12 Leads', 'Einthoven Triangle (I, II, III)', 'RL Ground Electrode', 'Precordial V1–V6 Landmarks', 'Skin Prep & Dextrocardia'],
        content: 'Electrical cardiac impulses begin at the Sinoatrial (SA) node (natural pacemaker: 60–100 bpm), pause briefly at the Atrioventricular (AV) node (40–60 bpm backup), travel down the Bundle of His -> Right & Left Bundle Branches -> Purkinje fibers (20–40 bpm backup) to depolarize the ventricles. A standard 12-lead ECG uses 10 electrodes: 4 limb electrodes (RA, LA, RL [ground/neutral], LL) creating 3 bipolar leads (I, II, III — Einthoven\'s triangle) and 3 augmented unipolar leads (aVR, aVL, aVF), PLUS 6 precordial chest electrodes (V1–V6). Memorize EVERY chest landmark cold: V1 = 4th intercostal space (ICS), RIGHT sternal border; V2 = 4th ICS, LEFT sternal border; V4 = 5th ICS, LEFT midclavicular line (place V4 BEFORE V3!); V3 = midway between V2 and V4; V5 = horizontal level of V4 at LEFT anterior axillary line; V6 = horizontal level of V4/V5 at LEFT midaxillary line. Prep skin with alcohol/dry gauze (clip thick hair if needed, never shave aggressively), place leads on fleshy tissue away from bony prominences, and for female patients place V4–V6 UNDER (beneath) breast tissue rather than on top!',
        examples: [
          'Placing V1 and V2 at the 4th ICS on the right and left sternal borders, then placing V4 at the 5th ICS left midclavicular line BEFORE positioning V3 midway between V2 and V4.',
          'Mirroring all precordial leads onto the right chest (V1R–V6R) and swapping limb leads when ordered for a patient with known dextrocardia (heart located in the right hemithorax).',
        ],
        nonExamples: [
          'Placing limb electrodes directly over the bony ankles or wrists instead of fleshy upper arms/calves (or placing V4–V6 on top of dense breast tissue).',
          'Forgetting which electrode acts as the electrical ground reference—the RIGHT LEG (RL) electrode is always the ground!',
        ],
        misconception: 'Thinking a 12-lead ECG requires 12 sticky electrodes—it uses ONLY 10 electrodes (4 limb + 6 precordial chest) to generate 12 electrical camera views of the heart!',
        dataRows: [
          ['Conduction Pacemaker Rates', 'SA Node 60-100 -> AV Node 40-60 -> Bundle/Purkinje 20-40 bpm', 'Listing AV node as the primary normal pacemaker'],
          ['V1–V6 Landmarks', 'V1/V2=4th ICS R/L sternal; V4=5th ICS MCL; V3=mid; V5=AAL; V6=MAL', 'Placing V3 before V4 or placing V4 at the 4th ICS'],
          ['Limb & Special Placements', 'RL = Ground; place V4-V6 UNDER breast; Dextrocardia = Right-sided V1R-V6R', 'Placing chest leads over breast tissue or bony sternum'],
        ],
        retrieval: [
          'List the exact anatomical landmarks for V1, V2, V3, V4, V5, and V6 in the proper placement sequence.',
          'Which limb electrode serves as the electrical ground, and how do 10 electrodes produce 12 leads?',
        ],
        transfer: '10 Electrodes = 12 Leads; RL = Ground; V1/V2 = 4th ICS R/L; V4 = 5th ICS Midclavicular FIRST -> V3 midway -> V5 Anterior Axillary -> V6 Midaxillary; UNDER breast tissue!',
        check: {
          prompt: 'What is the exact anatomical placement landmark for precordial chest electrode V4 on a standard adult 12-lead ECG?',
          choices: [
            '5th intercostal space, left midclavicular line',
            '4th intercostal space, right sternal border edge',
            '4th intercostal space, left midaxillary lateral chest wall',
            '5th intercostal space, right anterior axillary border',
          ],
          answerIndex: 0,
          rationale: 'V4 sits at the 5th intercostal space along the left midclavicular line (placed before V3 so V3 can be positioned midway between V2 and V4).',
        },
      },
      {
        heading: '4.2 ECG Paper Calibration, Heart Rate & PR/QRS/QT Intervals',
        keyTerms: ['25 mm/sec Standard Speed', '10 mm/mV Standard Gain', 'Small Box = 0.04 s / Large = 0.20 s', '300 / 1500 / 6-Second Rate Rules', 'PR 0.12–0.20 s (3–5 small)', 'QRS < 0.12 s (< 3 small)'],
        content: 'Every standard 12-lead ECG runs at a paper speed of 25 mm/sec and a calibration gain (sensitivity) of 10 mm/mV (verified by the rectangular calibration pulse: 10 mm tall = 2 large boxes high, and 5 mm wide = 1 large box = 0.20 s). On standard 25 mm/sec grid paper: 1 SMALL box (1 mm) = 0.04 seconds horizontally and 0.1 mV vertically; 1 LARGE box (5 mm) = 0.20 seconds horizontally and 0.5 mV vertically; 5 large boxes = 1.0 second; 30 large boxes = 6 seconds! Memorize all three Heart Rate methods: (1) 1500 Rule (most accurate for regular rhythms): 1,500 / small boxes between R-R peaks; (2) 300 Sequence Rule (quick regular rhythms): 300 / large boxes between R-R peaks (300-150-100-75-60-50); (3) 6-Second Method (mandatory for IRREGULAR rhythms like AFib!): count QRS complexes in 30 large boxes (6 seconds) and multiply by 10. Normal adult waveforms & intervals: P wave = atrial depolarization; PR interval = 0.12–0.20 sec (3–5 small boxes); QRS complex = ventricular depolarization, normal < 0.12 sec (0.06–0.10 s, < 3 small boxes); T wave = ventricular repolarization.',
        examples: [
          'Calculating heart rate when two consecutive R waves sit 4 large boxes (20 small boxes) apart on a regular strip: 300 / 4 = 75 bpm (and 1,500 / 20 = 75 bpm).',
          'Converting a PR interval spanning 4 small boxes to 4 x 0.04 s = 0.16 seconds (normal, inside 0.12–0.20 s).',
        ],
        nonExamples: [
          'Using the 300 or 1500 R-R spacing rule on an irregularly irregular atrial fibrillation strip (always use the 6-second x 10 method for irregular rhythms!).',
          'Forgetting to double paper speed to 50 mm/sec ONLY when instructed by provider for extremely rapid tachycardias—and remembering that 50 mm/sec halves each box time!',
        ],
        misconception: 'Thinking a normal QRS duration is 0.12 to 0.20 seconds—0.12–0.20 s is the PR interval; a normal narrow QRS complex is STRICTLY LESS THAN 0.12 seconds (< 3 small boxes)!',
        dataRows: [
          ['Calibration Standard', 'Speed = 25 mm/sec; Gain = 10 mm/mV (pulse 10 mm high x 5 mm wide)', 'Recording at 50 mm/s or 5 mm/mV without noting gain/speed change'],
          ['Box Time & Heart Rate', 'Small=0.04s, Large=0.20s; Reg=300/lg or 1500/sm; Irreg=6-sec x 10', 'Using 1500 rule on irregular AFib rhythm strips'],
          ['Normal Intervals', 'PR = 0.12-0.20 s (3-5 sm); QRS < 0.12 s (< 3 sm); P=atria, T=vent repol', 'Swapping PR interval (0.12-0.20s) with QRS duration (<0.12s)'],
        ],
        retrieval: [
          'Calculate the exact heart rate using the 1500 rule if R-R waves are 15 small boxes apart, and explain why the 6-second method is required for AFib.',
          'What are the normal adult durations (in seconds and small boxes) for the PR interval and QRS complex?',
        ],
        transfer: '25 mm/s & 10 mm/mV; Small=0.04s, Large=0.20s; 300/Large or 1500/Small (Regular), 6-Sec x 10 (Irregular); PR = 0.12–0.20 s; QRS < 0.12 s!',
        check: {
          prompt: 'On a standard 25 mm/sec ECG strip showing a regular rhythm, two consecutive R waves are separated by exactly 20 small boxes (4 large boxes). What is the patient\'s ventricular heart rate?',
          choices: [
            '75 bpm',
            '60 bpm calculated using five large boxes between R waves',
            '100 bpm calculated using three large boxes between R waves',
            '150 bpm calculated using two large boxes between R waves',
          ],
          answerIndex: 0,
          rationale: 'Both regular-rhythm formulas yield 75 bpm: 300 / 4 large boxes = 75 bpm and 1,500 / 20 small boxes = 75 bpm.',
        },
      },
      {
        heading: '4.3 ECG Artifact Recognition & Troubleshooting',
        keyTerms: ['Somatic Tremor (Muscle Movement)', 'Wandering Baseline (Respiration/Skin Prep)', '60-Hz AC Electrical Interference', 'Interrupted Baseline (Broken/Loose Lead)', 'Artifact vs. True Arrhythmia', 'Corrective Actions'],
        content: 'Clean tracings prevent dangerous misdiagnoses—always fix artifacts BEFORE handing the ECG to the provider! Memorize all four classic ECG artifacts and their exact causes/fixes: (1) Somatic Tremor — jagged, irregular, spiky spikes across the baseline caused by voluntary/involuntary muscle movement (shivering, anxiety, Parkinson tremor, talking); FIX: warm the patient with a blanket, relax limbs, tuck hands palms-down slightly under buttocks if trembling. (2) Wandering Baseline — baseline drifts slowly up and down like gentle hills across the grid caused by poor electrode skin contact (lotion, sweat, oil, dried gel), heavy breathing, or tension on lead wires; FIX: clean skin with alcohol/dry gauze, replace electrodes with fresh moist gel, secure lead slack. (3) AC (60-Hz Electrical) Interference — uniform, thick, fuzzy, even picket-fence vibrations caused by nearby alternating-current wiring, cell phones, fluorescent lights, wall outlets, or crossed/ungrounded power cords; FIX: unplug non-essential bed/exam motors, move table away from wall outlets, untangle lead wires, verify RL ground electrode. (4) Interrupted Baseline (Broken/Detached Lead) — sudden flat straight line or sharp vertical breaks caused by a detached electrode or broken internal lead wire; FIX: reattach loose tab or replace damaged cable.',
        examples: [
          'Eliminating thick, uniform 60-Hz AC interference by moving the exam table slightly away from the wall outlet, unplugging the motorized exam table, and keeping lead wires uncrossed.',
          'Fixing a slowly rolling wandering baseline by wiping body lotion off the chest with alcohol, drying thoroughly, and applying fresh adhesive electrodes.',
        ],
        nonExamples: [
          'Mistaking a detached limb lead\'s flat interrupted baseline for cardiac asystole without FIRST looking at the patient (always assess the patient immediately—if awake and talking, it is a loose lead!).',
          'Leaving a patient shivering in a cold room and submitting an unreadable somatic-tremor tracing to the physician.',
        ],
        misconception: 'Confusing Somatic Tremor with AC Interference—Somatic Tremor is IRREGULAR, jagged muscle spikes (cold/shaking), whereas 60-Hz AC Interference is perfectly UNIFORM, thick fuzzy oscillations (electrical outlet/phone/grounding)!',
        dataRows: [
          ['Somatic Tremor', 'Irregular jagged spikes (shivering, tension, Parkinson\'s)', 'Warm blanket, reassure, relax limbs, palms under hips'],
          ['Wandering Baseline', 'Slow rolling drift (lotion, sweat, dried gel, heavy breathing)', 'Clean skin with alcohol, dry well, apply fresh electrodes'],
          ['60-Hz AC / Interrupted', 'AC=Uniform thick fuzzy hum; Interrupted=Flat drop/breaks', 'AC: unplug motors/check RL ground; Interrupted: fix loose wire'],
        ],
        retrieval: [
          'How do you visually distinguish Somatic Tremor from 60-Hz AC Interference, and what is the primary fix for each?',
          'A tracing suddenly shows a flat line in Lead II while the patient is chatting comfortably—what artifact is occurring and what is your immediate action?',
        ],
        transfer: 'Jagged Irregular = Somatic (Blanket/Relax); Rolling Hills = Wandering (Clean Lotion/Fresh Gel); Uniform Thick Fuzz = AC 60-Hz (Unplug/Ground); Flat in Talking Patient = Loose Lead!',
        check: {
          prompt: 'An ECG strip displays uniform, thick, evenly spaced fuzzy vibrations throughout every lead. What artifact is present, and what is the most effective corrective action?',
          choices: [
            'AC (60-Hz) interference — unplug nearby electrical motors and verify grounding',
            'Wandering baseline — instruct the patient to hold their breath for thirty seconds',
            'Somatic tremor — press electrodes tighter without offering a warm room blanket',
            'Interrupted baseline — initiate emergency CPR immediately on a talking patient',
          ],
          answerIndex: 0,
          rationale: 'Uniform, even, thick fuzzy baseline oscillations are diagnostic of 60-Hz alternating-current (AC) electrical interference—fixed by moving away from outlets, unplugging motors, untangling wires, and verifying the RL ground.',
        },
      },
      {
        heading: '4.4 Basic Rhythm Recognition, Escalation, Holter & Stress Testing',
        keyTerms: ['Normal Sinus Rhythm (60–100)', 'Sinus Bradycardia (<60) & Tachycardia (>100)', 'Atrial Fibrillation (Irregularly Irregular)', 'Ventricular Tachycardia & VFib (LETHAL!)', 'Holter Monitor 24–48 hr Diary', 'Cardiac Stress Test Prep'],
        content: 'Medical assistants do NOT diagnose ECGs independently, but MUST recognize life-threatening rhythms immediately and alert the provider on the spot! Normal Sinus Rhythm (NSR) has regular R-R spacing, rate 60–100 bpm, upright P wave before every QRS, PR 0.12–0.20 s, QRS < 0.12 s. Sinus Bradycardia (< 60 bpm) and Sinus Tachycardia (> 100 bpm) maintain normal P-QRS morphology. Atrial Fibrillation (AFib) displays NO distinct P waves (chaotic fibrillatory baseline) with an IRREGULARLY IRREGULAR ventricular QRS rhythm. Ventricular Tachycardia (VTach — rapid wide bizarre QRS complexes > 100 bpm), Ventricular Fibrillation (VFib — chaotic quivering wave with zero pulse), and Asystole (verified flatline across >= 2 leads in an unresponsive patient) are IMMEDIATE LETHAL EMERGENCIES—call the provider/911/code team immediately and never leave the patient unattended! Ambulatory Holter monitoring records continuous ECG for 24–48 hours using 3–5 chest electrodes: instruct the patient to keep a symptom/activity diary, press the event button if dizzy/palpitating, avoid showering/swimming/electric blankets, and keep cell phones away from the recorder.',
        examples: [
          'Recognizing sudden chaotic wavy ventricular fibrillation on an unresponsive patient\'s monitor, calling for immediate emergency help/AED/provider, and starting CPR per BLS protocol.',
          'Instructing a 24-hour Holter monitor patient NOT to bathe or shower while wearing the recorder, to log exact times of chest fluttering or exercise in the diary, and to wear loose-fitting clothing.',
        ],
        nonExamples: [
          'Telling a patient "Your ECG shows atrial fibrillation" before the physician interprets and discusses the result (MAs NEVER interpret/diagnose to patients!).',
          'Telling a Holter monitor patient they can take a hot bath or stop their routine daily activities entirely during the 24-hour recording.',
        ],
        misconception: 'Thinking Holter patients should stay in bed all day—patients should continue normal daily activities (except showering/swimming/magnets) and record activities + symptoms in the diary so the cardiologist can correlate ECG changes with daily triggers!',
        dataRows: [
          ['NSR vs. AFib', 'NSR: Reg 60-100, P before QRS; AFib: No P waves, irregularly irregular', 'Telling the patient their ECG diagnosis instead of notifying MD'],
          ['Lethal Rhythms (STAT!)', 'VTach (wide fast), VFib (chaotic quiver), Asystole (check patient!)', 'Leaving the patient unattended to casually file the tracing'],
          ['Holter Monitor Rules', '24-48h diary of symptoms/activity; NO showering/swimming/elec blankets', 'Telling patient to shower with recorder or skip normal walking'],
        ],
        retrieval: [
          'Contrast the ECG hallmark of Atrial Fibrillation with Ventricular Fibrillation, and state the MA\'s immediate response to VFib.',
          'What four key patient instructions must the MA review when applying a 24-hour Holter monitor?',
        ],
        transfer: 'NSR = 60-100 + P-QRS; AFib = No P + Irregularly Irregular; VTach/VFib = STAT Provider/Code (NEVER leave patient!); Holter = Normal Activity + Diary + NO Shower!',
        check: {
          prompt: 'Which ECG rhythm displays NO identifiable P waves, a wavy fibrillatory baseline, and an irregularly irregular R-R ventricular spacing?',
          choices: [
            'Atrial fibrillation (AFib)',
            'Normal sinus rhythm with regular P waves before every QRS',
            'Sinus bradycardia with regular slow heart rate under sixty bpm',
            'Asystole presenting as a completely flat isoelectric baseline',
          ],
          answerIndex: 0,
          rationale: 'Atrial fibrillation (AFib) is defined by chaotic atrial electrical firing (absent P waves) producing an irregularly irregular ventricular QRS rhythm.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Coordinate safe, ethical, legally compliant outpatient care: therapeutic communication, SBAR handoffs, HIPAA Privacy/Security, informed consent and scope-of-practice limits, EHR scheduling and referrals, and ICD-10-CM/CPT/HCPCS medical billing fundamentals.',
    objective: 'Communicate empathetically across diverse patients, safeguard PHI under HIPAA, optimize clinic scheduling and referrals, and execute accurate medical coding and revenue-cycle workflows.',
    sections: [
      {
        heading: '5.1 Therapeutic Communication, Cultural Competence & SBAR',
        keyTerms: ['Open-Ended Questions', 'Active Listening & Reflecting', 'Certified Medical Interpreter', 'SBAR Clinical Handoff', 'Patient Navigation & Barriers', 'Kubler-Ross Grief Stages'],
        content: 'Effective communication builds clinical trust and catches hidden safety risks. Use open-ended questions ("What brings you in today?" "Tell me more about your pain") rather than leading or closed yes/no questions, practice active listening (eye contact, paraphrasing, reflecting feelings), and avoid defensive or judgmental responses ("Why didn\'t you take your pills?"). For patients with Limited English Proficiency (LEP), ALWAYS arrange a qualified/certified medical interpreter (in-person, video, or phone)—NEVER rely on a patient\'s minor child or untrained family member for clinical consent/history, and speak DIRECTLY to the patient rather than the interpreter! When escalating clinical status or handing off to a nurse/provider, use SBAR: Situation (concise problem), Background (relevant history/meds), Assessment (objective vitals/observations—not medical diagnosis), Recommendation (specific request). Address Social Determinants of Health (transportation, medication cost, food insecurity) by connecting patients with community resources and care navigators.',
        examples: [
          'Speaking directly to a Spanish-speaking patient while a certified video medical interpreter translates, rather than saying "Ask him if he takes blood pressure pills."',
          'Delivering a concise SBAR alert to the physician when a waiting diabetic patient appears shaky, diaphoretic, and checks a capillary glucose of 52 mg/dL.',
        ],
        nonExamples: [
          'Using a patient\'s 10-year-old daughter to interpret sensitive surgical consent risks (violates medical ethics and Section 1557 language-access standards).',
          'Giving false reassurance ("Don\'t worry, I\'m sure your biopsy will be completely fine!") instead of empathetic listening.',
        ],
        misconception: 'Thinking speaking loudly or using a patient\'s teenage child solves language barriers—certified medical interpreters ensure clinical accuracy, confidentiality, and federal compliance, and the MA always addresses the patient directly.',
        dataRows: [
          ['Therapeutic Techniques', 'Open-ended questions, active listening, paraphrasing, teach-back', 'False reassurance, "why" blaming, or medical jargon overload'],
          ['LEP Interpreter Standard', 'Certified medical interpreter; speak directly TO the patient', 'Using a minor child or speaking solely to the interpreter'],
          ['SBAR Handoff', 'Situation -> Background -> Assessment (vitals/obs) -> Recommendation', 'Rambling narrative omitting urgent vital signs or clear ask'],
        ],
        retrieval: [
          'Why should a clinic use a certified medical interpreter rather than a patient\'s family member, and who should you look at while speaking?',
          'Walk through an SBAR report for a patient whose clinic blood pressure reads 192/114 mmHg with a severe headache.',
        ],
        transfer: 'Open-ended > Yes/No; Certified Interpreter (NEVER minor child!) + look at PATIENT; SBAR = Situation, Background, Assessment, Recommendation!',
        check: {
          prompt: 'When communicating with a patient who has Limited English Proficiency through a certified medical interpreter, what is the proper professional practice?',
          choices: [
            'Address the individual directly in plain short sentences',
            'Ask the twelve-year-old child to translate medical risks',
            'Look at the interpreter while using third-person phrasing',
            'Speak louder in English using complex clinical terminology',
          ],
          answerIndex: 0,
          rationale: 'Addressing the patient directly with eye contact in short, plain sentences while a certified medical interpreter translates maintains respect, clinical accuracy, and confidentiality.',
        },
      },
      {
        heading: '5.2 HIPAA Privacy/Security, Informed Consent & Scope of Practice',
        keyTerms: ['HIPAA PHI & Minimum Necessary', 'TPO Exceptions', 'Notice of Privacy Practices (NPP)', 'Informed vs. Implied Consent', 'Scope of Practice Boundaries', 'Mandatory Reporting Laws'],
        content: 'HIPAA protects all individually identifiable Protected Health Information (PHI — name, DOB, SSN, MRN, address, photos, diagnoses) across paper, verbal, and electronic (ePHI) formats. Clinics provide a Notice of Privacy Practices (NPP) on first visit, limit access to the Minimum Necessary, and may share PHI without separate written authorization for Treatment, Payment, and Healthcare Operations (TPO); non-TPO disclosures (employer, marketing, unapproved family) require signed written authorization. Maintain physical/technical safeguards: lock computer screens (Ctrl+L) whenever stepping away, never share EHR passwords, and use sign-in sheets without visit reasons. Informed Consent (procedure, risks, benefits, alternatives) MUST be explained by the PROVIDER performing the procedure—an MA may witness the patient\'s signature only AFTER the provider has answered all clinical questions! Implied consent covers routine non-invasive office care (e.g., extending an arm for BP/venipuncture). Medical assistants NEVER diagnose, prescribe, interpret labs/ECGs to patients, or perform independent triage. Mandatory reporting laws override HIPAA confidentiality for suspected child/elder abuse, domestic violence (per state law), gunshot wounds, and CDC-notifiable infectious diseases (TB, measles, HIV, syphilis).',
        examples: [
          'Calling the provider back into the exam room when a patient holding a surgical consent form asks "Wait, what are the chances of nerve injury?" before signing.',
          'Immediately locking an exam-room EHR workstation before stepping out into the hallway to keep PHI hidden from unauthorized view.',
        ],
        nonExamples: [
          'Explaining surgical risks and alternatives to a patient as an MA so they will hurry up and sign the informed consent form.',
          'Sharing your personal EHR login password with a new float MA whose account is not activated yet (strict HIPAA Security Rule violation!).',
        ],
        misconception: 'Thinking HIPAA prohibits reporting suspected child abuse without parental permission—mandatory state reporting statutes for child/elder abuse and public health diseases explicitly supersede HIPAA confidentiality!',
        dataRows: [
          ['HIPAA TPO & Safeguards', 'TPO needs no separate auth; Minimum Necessary; lock screens/no shared PW', 'Sharing logins, leaving charts face-up, or talking in elevators'],
          ['Informed vs. Implied Consent', 'Provider explains risks/benefits (MA witnesses sign); Implied=routine care', 'MA explaining surgical risks or asking patient to sign blank consent'],
          ['Mandatory Reporting', 'Child/elder abuse, reportable infectious diseases (TB/STI) override HIPAA', 'Withholding suspected child abuse report citing HIPAA privacy'],
        ],
        retrieval: [
          'What is the medical assistant\'s exact role in Informed Consent when a patient still has clinical questions before signing?',
          'List three situations where statutory mandatory reporting legally overrides standard HIPAA patient confidentiality.',
        ],
        transfer: 'Provider Explains Informed Consent (MA witnesses signature only!); TPO = No extra auth; NEVER share EHR passwords; Child/Elder Abuse & Notifiable Diseases = Mandatory Report!',
        check: {
          prompt: 'A patient scheduled for a minor skin biopsy asks the medical assistant, "What are the main surgical risks and alternatives?" while holding the consent form. What is the legally required action?',
          choices: [
            'Pause signing and notify the provider to answer the patient\'s questions',
            'Explain the surgical risks thoroughly using an internet medical diagram',
            'Have the patient sign now and tell them the doctor will explain afterward',
            'Sign the informed consent form on the patient\'s behalf as a witness',
          ],
          answerIndex: 0,
          rationale: 'Obtaining informed consent—including explaining risks, benefits, and alternatives—is the legal duty of the performing provider; the MA pauses signing until the provider addresses all questions.',
        },
      },
      {
        heading: '5.3 EHR Documentation, Scheduling Models & Care Coordination',
        keyTerms: ['SOAP Charting Format', 'Objective vs. Subjective Data', 'EHR Error Correction (Addendum)', 'Wave / Modified Wave / Cluster / Open', 'Specialist Referrals & Pre-Auth', 'Patient Portal & Continuity'],
        content: 'Accurate EHR documentation follows the SOAP framework: Subjective (patient\'s own words/chief complaint/symptoms—quoted directly!), Objective (measurable vitals, physical findings, lab/ECG values), Assessment (provider\'s working diagnosis), and Plan (provider\'s medications, tests, follow-up). Correct paper chart errors with a SINGLE neat line through the error, write the correction, date, time, and initials (NEVER use white-out or obliterate!); correct signed EHR entries via a timestamped signed ADDENDUM (never delete legal audit trails!). Master outpatient scheduling models: Time-Specified (Stream) books fixed slots (e.g., 15/30 min); Wave books 3–4 patients at the top of each hour and sees them in arrival order; Modified Wave books heavy at the top of the hour and leaves the second half open for overflow/walk-ins; Double-Booking assigns two patients to the same exact slot (acute squeeze-in); Cluster (Categorization) groups identical visit types together (e.g., all physicals Tuesday morning, all prenatal visits Wednesday); Open-Hours lets patients arrive first-come without fixed times. Track specialist referrals and insurance pre-authorizations proactively so care is never delayed.',
        examples: [
          'Distinguishing Subjective ("Patient states: \'My chest has felt tight since 8 AM\'") from Objective ("BP 148/92 mmHg, HR 96 bpm, SpO2 98% on room air") in an EHR rooming note.',
          'Using Cluster scheduling to group all routine newborn well-child checks on Monday mornings and minor dermatologic procedures on Thursday afternoons.',
        ],
        nonExamples: [
          'Scribbling out or applying correction fluid over a mistaken blood pressure entry on a paper chart (looks like legal tampering/falsification!).',
          'Charting subjective judgmental labels ("Patient is faking pain") instead of objective observable behaviors and direct patient quotes.',
        ],
        misconception: 'Confusing Wave scheduling with Cluster scheduling—Wave schedules multiple patients at the TOP OF EACH HOUR to absorb no-shows, whereas Cluster groups SIMILAR APPOINTMENT TYPES into dedicated time blocks!',
        dataRows: [
          ['SOAP Documentation', 'S=Patient symptoms/quotes; O=Vitals/labs; A=MD diagnosis; P=Treatment', 'Putting measured blood pressure in Subjective or opinions in Objective'],
          ['Chart Error Correction', 'Paper: single line + initials/date (NO white-out); EHR: signed addendum', 'Deleting prior EHR entries or using black marker/correction fluid'],
          ['Scheduling Models', 'Wave=Top of hour; Cluster=Same visit type; Stream=Fixed slots', 'Swapping Wave (top-of-hour buffering) with Cluster (grouped visit types)'],
        ],
        retrieval: [
          'Differentiate Subjective versus Objective data in a SOAP note and explain how to correct an error in a signed EHR note.',
          'Contrast Wave scheduling, Modified Wave scheduling, and Cluster scheduling with one clinic example each.',
        ],
        transfer: 'S = Said by patient, O = Observed/Measured; Paper error = 1 line + initials (NO white-out!), EHR = Signed Addendum; Wave = Top of Hour, Cluster = Same Visit Type!',
        check: {
          prompt: 'Which outpatient appointment scheduling system groups similar visit types together into dedicated blocks (for example, all prenatal exams on Tuesday morning and all minor procedures on Thursday afternoon)?',
          choices: [
            'Cluster (categorization) scheduling',
            'Wave scheduling booking four patients at the top of each hour',
            'Open-hours scheduling seeing walk-in patients strictly by arrival',
            'Double-booking placing two unrelated visits in the exact same slot',
          ],
          answerIndex: 0,
          rationale: 'Cluster (categorization) scheduling groups patients requiring similar exam rooms, equipment, or visit lengths into dedicated time blocks to maximize workflow efficiency.',
        },
      },
      {
        heading: '5.4 Medical Billing, Coding (ICD-10-CM, CPT, HCPCS) & Revenue Cycle',
        keyTerms: ['ICD-10-CM (Diagnosis)', 'CPT (5-Digit Procedures)', 'HCPCS Level II (Supplies/DME)', 'Medical Necessity Link', 'Copay / Deductible / Coinsurance / EOB', 'ABN (Advance Beneficiary Notice)'],
        content: 'Outpatient revenue cycle accuracy protects both patients and practices from denied claims and fraud audits. Every claim links WHY the patient was seen to WHAT was done (Medical Necessity!): ICD-10-CM codes (alphanumeric, 3–7 characters, starting with a letter, e.g., I10 essential hypertension) specify the DIAGNOSIS (why); CPT codes (5 numeric digits, maintained by AMA, e.g., 99213 established office visit, plus 2-digit modifiers like -25 or -59) specify the PROCEDURE/SERVICE performed (what); HCPCS Level II codes (1 letter + 4 digits, e.g., J-codes for injected drugs, E-codes for durable medical equipment/crutches/wheelchairs) cover supplies, injectables, and ambulance transport. Understand patient cost-sharing: Copayment = fixed flat fee per visit (e.g., $25); Deductible = annual out-of-pocket threshold met BEFORE plan pays; Coinsurance = percentage split after deductible (e.g., 80% plan / 20% patient); EOB (Explanation of Benefits) details billed, allowed, paid, contractual write-off, and patient balance (ERA is the electronic version). When Medicare Part B may NOT cover an ordered service as medically necessary, obtain a signed Advance Beneficiary Notice of Noncoverage (ABN) BEFORE performing the test! Avoid upcoding (billing higher complexity than documented) and unbundling (splitting a bundled panel into separate higher-paying codes).',
        examples: [
          'Matching ICD-10-CM diagnosis code E11.9 (Type 2 diabetes without complications) to CPT 83036 (Hemoglobin A1C test) to demonstrate medical necessity on a CMS-1500 claim.',
          'Having a Medicare patient review and sign an Advance Beneficiary Notice (ABN) BEFORE drawing a screening lab not covered by Medicare frequency limits.',
        ],
        nonExamples: [
          'Billing individual separate CPT codes for sodium, potassium, chloride, and CO2 when a single bundled Basic Metabolic Panel (BMP) code applies (illegal unbundling!).',
          'Having a Medicare patient sign an ABN AFTER a non-covered lab test has already been completed.',
        ],
        misconception: 'Thinking ICD-10-CM codes represent procedures—remember "ICD = I Can Diagnose (WHY)," "CPT = Current Procedural Terminology (WHAT doctor did)," and "HCPCS = Hardware/Supplies/Injectables!"',
        dataRows: [
          ['ICD-10-CM / CPT / HCPCS', 'ICD-10=Diagnosis (alphanum); CPT=5-digit Procedure; HCPCS=DME/J-drugs', 'Swapping CPT procedure codes with ICD-10 diagnosis codes'],
          ['Patient Cost-Sharing', 'Copay=Flat fee; Deductible=Annual threshold; Coinsurance=% split after ded', 'Applying coinsurance before subtracting unmet annual deductible'],
          ['Compliance & ABN', 'ABN signed BEFORE non-covered Medicare test; NO upcoding/unbundling', 'Splitting bundled lab panels into separate CPT charges (unbundling)'],
        ],
        retrieval: [
          'Distinguish ICD-10-CM, CPT, and HCPCS Level II codes by format and clinical purpose.',
          'Calculate a patient\'s out-of-pocket payment when the allowed fee is $200, unmet deductible is $50, and coinsurance is 20%.',
        ],
        transfer: 'ICD-10 = Diagnosis (Why); CPT = 5-Digit Procedure (What); HCPCS = DME & J-code Injectables; ABN = Signed BEFORE non-covered Medicare test; CMS-1500 = Outpatient Claim!',
        check: {
          prompt: 'Which standardized coding system uses 5-digit numeric codes maintained by the AMA to report outpatient clinic visits, vaccinations, and diagnostic procedures performed by providers?',
          choices: [
            'CPT (Current Procedural Terminology)',
            'ICD-10-CM alphanumeric international diagnosis classification codes',
            'NDC eleven-digit federal pharmaceutical labeler and package numbers',
            'CMS-1500 paper insurance claim billing form headers only',
          ],
          answerIndex: 0,
          rationale: 'CPT (Current Procedural Terminology) consists of 5-digit numeric codes (plus optional 2-digit modifiers) maintained by the AMA to bill medical, surgical, and diagnostic procedures.',
        },
      },
    ],
  },
];

function buildCcmaDiagrams(chapters) {
  const diagrams = [
    {
      id: 'ccma-diag-01-terminology-planes',
      chapterId: chapters[0].id,
      sectionId: chapters[0].sections[0].id,
      title: 'Medical Term Decoding & Anatomical Plane/Quadrant Reference Map',
      caption: 'Right-to-left medical term dissection paired with standard anatomical planes and abdominopelvic organ quadrants.',
      accessibilityDescription: 'Structured text reference showing prefix-root-suffix dissection, sagittal/coronal/transverse body planes, proximal vs. distal limb rules, and RUQ/RLQ/LUQ/LLQ organ landmarks.',
      textVisual: [
        'TERM DECODING: [PREFIX: status/loc] + [ROOT: organ] + [SUFFIX: condition/procedure]',
        '  -ectomy = removal | -otomy = incision | -ostomy = permanent stoma | -itis = inflammation',
        'PLANES: Sagittal (L/R) | Coronal/Frontal (Ant/Post) | Transverse (Sup/Inf)',
        'QUADRANTS: RUQ (Liver, Gallbladder) | LUQ (Stomach, Spleen)',
        '           RLQ (Appendix, Cecum)    | LLQ (Sigmoid Colon)',
        'LIMBS: Proximal = Closer to torso | Distal = Farther from torso',
      ].join('\n'),
    },
    {
      id: 'ccma-diag-02-infection-injections',
      chapterId: chapters[1].id,
      sectionId: chapters[1].sections[2].id,
      title: 'PPE Donning/Doffing, Autoclave QA & Parenteral Injection Angle Matrix',
      caption: 'Rapid bedside safety grid for CDC PPE sequence, steam sterilization benchmarks, and IM/SubQ/ID injection angles.',
      accessibilityDescription: 'Structured text workflow comparing PPE donning versus doffing order, autoclave parameters (121 C / 15 psi / spore test), and 90-degree IM, 45-degree SubQ, and 10-15-degree ID injection standards.',
      textVisual: [
        'PPE DONNING:  Gown -> Mask/N95 -> Goggles -> Gloves',
        'PPE DOFFING:  Gloves -> Goggles -> Gown -> Mask/N95 -> Hand Hygiene!',
        'AUTOCLAVE:    121°C (250°F) | 15 psi | 15–30 min | Weekly Spore Strip = Proof',
        'INJECTIONS:   IM   = 90°    (21-23G, Deltoid / Ventrogluteal / Infant Vastus Lat)',
        '              SubQ = 45°    (25-27G, Abdomen / Outer Upper Arm / Thigh)',
        '              ID   = 10-15° (25-27G, Bevel UP, Inner Forearm Wheal -> PPD 48-72h)',
      ].join('\n'),
    },
    {
      id: 'ccma-diag-03-clsi-order-of-draw',
      chapterId: chapters[2].id,
      sectionId: chapters[2].sections[1].id,
      title: 'CLSI Venipuncture Order of Draw vs. Capillary Microtainer Sequence',
      caption: 'Side-by-side comparison preventing EDTA potassium carryover in venipuncture and platelet clumping in capillary sampling.',
      accessibilityDescription: 'Ordered 6-step CLSI venipuncture sequence with tube colors, additives, inversion counts, and primary lab tests contrasted against capillary microtainer EDTA-first sequence.',
      textVisual: [
        'VENIPUNCTURE ORDER OF DRAW (Never shake! Invert gently):',
        '  1. Yellow (SPS) / Blood Culture  -> Sterile micro     | 8-10 inv',
        '  2. Light Blue (Sodium Citrate)   -> PT/INR, aPTT (9:1)| 3-4 inv',
        '  3. Red / Gold-Tiger SST (Clot)   -> CMP/Lipids (30m)  | 5 inv',
        '  4. Green (Lithium/Na Heparin)    -> STAT Chem/Ammonia | 8-10 inv',
        '  5. Lavender (Potassium EDTA)     -> CBC, A1C, ESR     | 8-10 inv',
        '  6. Gray (NaF / K-Oxalate)        -> Glucose, Lactate  | 8-10 inv',
        'CAPILLARY MICROTUBE TRAP: Blood Gas -> LAVENDER (EDTA) FIRST -> Other -> Serum!',
      ].join('\n'),
    },
    {
      id: 'ccma-diag-04-ecg-landmarks-grid',
      chapterId: chapters[3].id,
      sectionId: chapters[3].sections[0].id,
      title: '12-Lead ECG V1–V6 Landmarks, Grid Math & 4-Artifact Triage Key',
      caption: 'Complete clinical reference for 10-electrode placement, 25 mm/s grid timing, normal intervals, and artifact fixes.',
      accessibilityDescription: 'Structured text ECG guide listing precordial V1 through V6 intercostal landmarks, 0.04s/0.20s grid boxes, heart-rate formulas, PR/QRS thresholds, and 4 ECG artifact troubleshooting fixes.',
      textVisual: [
        'PRECORDIAL PLACEMENT (RL = Ground; place V4-V6 UNDER breast tissue):',
        '  V1: 4th ICS R sternal | V2: 4th ICS L sternal | V4: 5th ICS L MCL (place before V3!)',
        '  V3: Midway V2–V4      | V5: L Ant Axillary    | V6: L Midaxillary (level w/ V4)',
        'GRID (25 mm/s, 10 mm/mV): 1 sm = 0.04 s | 1 lg = 0.20 s | PR 0.12-0.20 s | QRS < 0.12 s',
        'RATE: Regular = 300/lg or 1500/sm | Irregular (AFib) = QRS in 6 sec (30 lg) x 10',
        'ARTIFACTS: Somatic=Blanket/Relax | Wandering=Clean Skin | AC 60Hz=Unplug/Ground | Flat=Lead',
      ].join('\n'),
    },
    {
      id: 'ccma-diag-05-soap-hipaa-coding',
      chapterId: chapters[4].id,
      sectionId: chapters[4].sections[3].id,
      title: 'Outpatient SOAP, HIPAA Compliance & ICD-10/CPT/HCPCS Claim Pipeline',
      caption: 'End-to-end administrative workflow connecting clinical rooming documentation, privacy safeguards, and medical necessity coding.',
      accessibilityDescription: 'Text flowchart connecting SOAP rooming notes, HIPAA TPO/Informed Consent boundaries, scheduling models, and CMS-1500 ICD-10-CM/CPT/HCPCS medical necessity claim adjudication.',
      textVisual: [
        'ROOMING (SOAP): S (Patient Quotes) -> O (Vitals/Labs) -> A (MD Dx) -> P (MD Plan)',
        'COMPLIANCE:     HIPAA TPO (Treatment/Payment/Ops) | MD explains Informed Consent',
        '                Error fix = 1 line + initials (paper) OR signed Addendum (EHR)',
        'CODING TRIAD:   ICD-10-CM (Alphanum = Diagnosis WHY)',
        '                + CPT (5-Digit Numeric = Procedure WHAT)',
        '                + HCPCS Level II (Letter+4 = DME / J-code Injectables)',
        'BILLING:        Verify Eligibility -> ABN BEFORE non-covered Medicare -> CMS-1500 -> EOB',
      ].join('\n'),
    },
  ];

  const diagramPlacements = diagrams.map((d, idx) => ({
    id: `ccma-diag-place-${String(idx + 1).padStart(2, '0')}`,
    diagramId: d.id,
    chapterId: d.chapterId,
    sectionId: d.sectionId,
    placement: 'after-worked-examples',
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { CCMA_CHAPTER_SPECS, buildCcmaDiagrams };
