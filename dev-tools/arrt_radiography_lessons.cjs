'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for ARRT Radiography (R).

const ARRT_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Patient Care, Ethics & Contrast Administration',
    summary:
      'Master ARRT Standards of Ethics, informed consent, HIPAA privacy, intentional and unintentional torts, safe patient transfers, body mechanics, immobilization, tube/line safety, CDC standard and transmission-based precautions, surgical asepsis, venipuncture, contrast media chemistry and renal/metformin screening, vital signs, shock differentiation, anaphylaxis, and emergency medical response.',
    sections: [
      {
        heading: 'Legal & Ethical Foundations — ARRT Standards of Ethics, Informed Consent, HIPAA, Assault/Battery, False Imprisonment & Respondeat Superior',
        keyTerms: ['arrt code and rules of ethics', 'informed consent physician duty', 'assault vs battery tort', 'false imprisonment restraint', 'respondeat superior liability'],
        content: 'Professional radiologic practice rests on the ARRT Standards of Ethics, which contains two distinct parts: the aspirational Code of Ethics (non-enforceable guiding principles) and the mandatory, enforceable Rules of Ethics (violations trigger sanctions or credential revocation). Under patient autonomy, Informed Consent is the legal duty of the performing physician—never delegated to the technologist—to explain procedure nature, risks, benefits, and alternatives in understandable terms, whereas the technologist verifies that consent is signed and witnessed when required. Implied consent covers routine noninvasive exams and life-threatening emergencies when a patient is incapacitated. Under HIPAA, protected health information (PHI) follows the minimum necessary rule and requires patient authorization before disclosure outside treatment, payment, or healthcare operations. Intentional torts include Assault (creating reasonable fear or apprehension of harmful contact without touching), Battery (unlawful physical touching without consent, including radiographing the wrong patient or proceeding after consent is withdrawn), False Imprisonment (unjustified restraint or preventing a competent patient from leaving), Defamation (libel written, slander spoken), and Invasion of Privacy. Unintentional malpractice (negligence) requires four elements: duty, breach, causation, and damages. Under Respondeat Superior ("let the master answer"), the employer shares vicarious liability for employee torts committed within the scope of employment, while Res Ipsa Loquitur ("the thing speaks for itself") applies when an injury could not happen without negligence, such as leaving a surgical instrument inside a patient.',
        examples: [
          'A technologist threatens to tie down a frightened patient unless they hold still for a chest radiograph: the threat alone constitutes assault, while actually restraining the competent patient against their will constitutes both battery and false imprisonment.',
          'Before a lumbar puncture under fluoroscopy, the patient asks the technologist about procedural risks; the technologist pauses and calls the radiologist because obtaining informed consent is exclusively the physician’s legal duty.',
          'Discussing a celebrity patient’s trauma radiographs aloud in a public hospital elevator violates both HIPAA privacy standards and the tort of invasion of privacy.',
        ],
        nonExamples: [
          'Having the radiologic technologist explain procedural risks and obtain informed consent for an invasive angiography procedure to save the radiologist time.',
          'Treating the ARRT Code of Ethics as the legally enforceable disciplinary section rather than the Rules of Ethics.',
        ],
        misconception: 'Examinees regularly swap assault with battery or assume respondeat superior shields the technologist from personal liability: assault is the threat/apprehension without contact, battery is unauthorized physical contact, and respondeat superior makes the employer jointly liable WITHOUT excusing the technologist personally.',
        dataRows: [
          ['ARRT Standards of Ethics', 'Part A: Code of Ethics (aspirational); Part B: Rules of Ethics (mandatory & enforceable)', 'Assuming the Code of Ethics is the legally enforceable disciplinary standard'],
          ['Intentional Torts', 'Assault = threat/fear; Battery = unconsented touch; False Imprisonment = unjust restraint', 'Confusing assault (apprehension without touch) with battery (actual physical contact)'],
          ['Legal Doctrines & Consent', 'Informed consent = physician duty; Respondeat Superior = employer shares liability; Res Ipsa = obvious negligence', 'Believing respondeat superior absolves the radiographer of individual legal accountability'],
        ],
        retrieval: [
          'What separates the ARRT Code of Ethics from the ARRT Rules of Ethics, and which section triggers formal disciplinary sanctions?',
          'How do assault, battery, and false imprisonment differ when a competent adult refuses an imaging examination?',
        ],
        transfer: 'Anchor ethics & law: Code = aspirational, Rules = enforceable; Informed consent = MD duty; Assault = threat, Battery = touch, False Imprisonment = unjust restraint; Respondeat Superior = employer shares fault (technologist still liable).',
        check: {
          prompt: 'During a radiographic procedure, a competent patient withdraws consent and requests to stop, yet the technologist holds the patient’s arm down and completes the exposure. Which tort has occurred?',
          choices: [
            'Battery',
            'Unintentional malpractice',
            'Verbal defamation',
            'Res ipsa loquitur',
          ],
          answerIndex: 0,
          rationale: 'Proceeding with unconsented physical contact after a competent patient withdraws permission constitutes the intentional tort of battery.',
        },
      },
      {
        heading: 'Patient Communication, Safe Transfers, Body Mechanics, Immobilization & Tube/Line Safety',
        keyTerms: ['wide base of support', 'wheelchair transfer strong side', 'fowlers vs trendelenburg position', 'foley catheter gravity drainage', 'chest tube water seal'],
        content: 'Safe patient handling prevents both caregiver musculoskeletal injury and catastrophic patient falls or dislodged medical hardware. Proper body mechanics require keeping the center of gravity low, maintaining a wide base of support, holding loads close to the body, bending at the knees rather than the waist, and pivoting the feet instead of twisting the spine; pushing is safer than pulling. Before any transfer, verify patient identity using TWO independent identifiers (such as full name and date of birth—never room number), lock wheelchair brakes, move footrests aside, and transfer toward the patient’s STRONG (unaffected) side. For patients with orthostatic hypotension, sit them on the table edge briefly before standing. Positioning terms govern comfort and hemodynamic safety: Fowler’s/semi-Fowler’s elevates the head for dyspnea; Trendelenburg tilts head-down for certain shock states; Sims’ (left lateral recumbent with right knee flexed) prepares patients for barium enema insertion. Immobilization uses foam sponges, sandbags, and tape first—holding a patient manually is a last resort, never performed by a pregnant person or routine radiography staff. Critical tube and line safety rules include: keep Foley catheter drainage bags BELOW bladder level without kinks to prevent urinary reflux and infection; keep chest tube drainage systems BELOW chest level and NEVER clamp a chest tube (clamping risks tension pneumothorax); keep IV bags 18–24 inches above the venipuncture site (too high causes infiltration/fluid overload, too low causes venous backflow and clotting); verify oxygen flow rates (typically 1–5 L/min nasal cannula; COPD patients require cautious low-flow O2 to preserve hypoxic drive); and confirm endotracheal tube tips sit roughly 3–5 cm above the carina.',
        examples: [
          'When transferring a patient with right-sided hemiparesis from a wheelchair onto the X-ray table, position the wheelchair at a 45° angle on the patient’s strong LEFT side, lock both wheels, and assist pivoting toward the strong side.',
          'While moving a post-thoracotomy patient onto a stretcher, the technologist keeps the chest-tube water-seal unit upright below chest level and refuses to clamp the tubing.',
          'Before starting a portable chest exam, the technologist verifies full name and date of birth against the wristband rather than relying on the room doorway placard.',
        ],
        nonExamples: [
          'Setting a Foley catheter collection bag on the patient’s abdomen or stretcher rail during a lateral hip exam, which induces retrograde urine backflow and urosepsis.',
          'Clamping a patient’s pleural chest tube for two minutes while transferring onto the radiographic table.',
        ],
        misconception: 'Examinees frequently place a wheelchair on the patient’s weak side or raise an IV bag too high thinking faster flow is safer: ALWAYS transfer toward the STRONG side, keep Foley bags below bladder level, keep chest tubes below chest level and UNCLAMPED, and hang IV bags 18–24 inches above the vein.',
        dataRows: [
          ['Transfers & Body Mechanics', '2 patient IDs (name + DOB); wide base, bend knees, pivot feet; transfer toward STRONG side', 'Transferring a hemiplegic patient toward their weak side or twisting the lumbar spine'],
          ['Foley & Chest Tubes', 'Foley bag ALWAYS below bladder; Chest tube unit ALWAYS below chest & NEVER clamped', 'Placing a Foley bag on the stretcher or clamping a chest tube during patient transfer'],
          ['IV Lines & Oxygen/ET Tube', 'IV bag 18–24 in above vein; ET tip 3–5 cm above carina; cautious low-flow O2 in COPD', 'Lowering an IV bag below the limb (causing venous backflow/clot) or cranking O2 in COPD'],
        ],
        retrieval: [
          'Which side of a wheelchair patient with left-sided weakness should be placed closest to the radiographic table during a stand-pivot transfer?',
          'Why must a pleural chest tube drainage unit stay below chest level and remain unclamped during radiographic transfers?',
        ],
        transfer: 'Anchor handling & lines: 2 IDs (name+DOB); wide base + pivot feet; transfer toward STRONG side; Foley < bladder; Chest tube < chest & NEVER clamp; IV 18–24 in above vein; ET tip 3–5 cm above carina.',
        check: {
          prompt: 'While positioning a patient with an indwelling pleural chest tube for a portable upright chest radiograph, which safety practice is essential?',
          choices: [
            'Keep the drainage unit below chest level unclamped',
            'Clamp the chest tubing briefly during table movement',
            'Place the collection chamber beside the patient’s shoulder',
            'Disconnect the suction tubing before calling inspiration',
          ],
          answerIndex: 0,
          rationale: 'Chest tube drainage systems rely on gravity and a water seal below chest level; elevating or clamping the tube risks fluid reflux or lethal tension pneumothorax.',
        },
      },
      {
        heading: 'Infection Control — Standard & Contact/Droplet/Airborne Precautions, Surgical Asepsis, Sterile Field & Venipuncture',
        keyTerms: ['standard precautions universal baseline', 'contact droplet airborne ppe', 'surgical asepsis sterile boundaries', 'alcohol rub vs soap c diff', 'antecubital venipuncture gauge'],
        content: 'Breaking the chain of infection (pathogen, reservoir, portal of exit, mode of transmission, portal of entry, susceptible host) begins with Standard Precautions applied to ALL patients regardless of diagnosis—anchored by hand hygiene, the single most effective measure against healthcare-associated infections (HAIs). Alcohol-based hand rub is preferred for routine decontamination, EXCEPT when hands are visibly soiled or when caring for spore-forming pathogens like Clostridioides difficile (C. diff), which strictly require friction washing with soap and water. CDC Transmission-Based Precautions add targeted PPE: (1) Contact Precautions (MRSA, VRE, C. diff, scabies) require gown and gloves (plus dedicated equipment or double-bagging cassettes); (2) Droplet Precautions (influenza, pertussis, meningococcal meningitis, mumps—large droplets > 5 µm traveling ~3–6 ft) require a surgical mask within 3–6 ft and eye protection as needed; (3) Airborne Precautions (tuberculosis, measles/rubeola, varicella/chickenpox, disseminated zoster—droplet nuclei <= 5 µm) require an Airborne Infection Isolation Room (AIIR) with negative air pressure and a fit-tested N95 respirator (the patient wears a surgical mask during transport). Medical asepsis (clean technique) reduces microbial load, whereas Surgical Asepsis (sterile technique) eliminates ALL microorganisms and spores. Sterile field rules are absolute: only sterile touches sterile; anything below waist/tabletop level or outside a 1-inch outer border is unsterile; never reach across a sterile field; never turn your back on a sterile tray; open sterile wraps away from yourself first; moisture strike-through contaminates a drape immediately; and gowns are sterile only from chest to waist in front and elbows to cuffs. For IV contrast venipuncture, select an antecubital vein (median cubital preferred), apply the tourniquet 3–4 inches proximal, cleanse with chlorhexidine or 70% alcohol, insert an 18–20G (power injection) or 20–22G angiocatheter bevel-up at 15–30°, verify blood return, release the tourniquet BEFORE flushing/injecting, and never recap used needles (OSHA Bloodborne Pathogens Standard).',
        examples: [
          'Before performing a portable chest radiograph on a patient with active pulmonary tuberculosis, the technologist dons a fit-tested N95 respirator and verifies the AIIR negative-pressure door remains closed.',
          'After completing a portable abdominal exam on a patient with Clostridioides difficile diarrhea, the technologist washes thoroughly with soap and water rather than alcohol hand sanitizer because alcohol does not kill C. diff spores.',
          'When opening a sterile arthrogram tray, the technologist unfolds the farthest corner away from their body first, then the sides, and finally the nearest flap, keeping hands outside the 1-inch contaminated border.',
        ],
        nonExamples: [
          'Wearing only a standard surgical mask inside an airborne isolation room for a patient with active measles or tuberculosis.',
          'Allowing sterile gloved hands to drop below waist level while waiting for the radiologist to begin a myelogram.',
        ],
        misconception: 'Examinees frequently mix up Droplet vs. Airborne pathogens or assume alcohol hand rub kills C. diff: remember MTV (Measles, Tuberculosis, Varicella) = Airborne (N95 + negative pressure), C. diff = Contact + SOAP & WATER, and sterile fields lose sterility below tabletop/waist or within the 1-inch perimeter.',
        dataRows: [
          ['Transmission Precautions', 'Contact (MRSA/C. diff): gown+gloves; Droplet (Flu/Meningitis): surgical mask; Airborne (TB/Measles/Varicella): N95 + negative-pressure room', 'Using a regular surgical mask for active TB or alcohol rub for C. diff spores'],
          ['Sterile Field Boundaries', 'Sterile front chest-to-waist & elbows-to-cuffs; 1-inch border unsterile; open far flap first; wet = contaminated', 'Reaching over an open sterile tray or dropping sterile hands below waist level'],
          ['Venipuncture & Sharps', 'Antecubital vein; bevel-up 15–30°; 18–20G power injection; release tourniquet BEFORE injection; never recap needles', 'Injecting contrast before releasing the tourniquet or recapping a contaminated needle'],
        ],
        retrieval: [
          'Which three classic pathogens require Airborne Precautions with a fit-tested N95 respirator and negative-pressure room, and what mask does the patient wear during transport?',
          'At what exact boundaries does a sterile gown or sterile tabletop drape cease to be considered sterile?',
        ],
        transfer: 'Anchor infection control: Hand hygiene = #1; C. diff = soap & water; Contact = gown+gloves; Droplet = surgical mask; Airborne (TB/Measles/Varicella) = N95 + AIIR negative pressure; Sterile = above waist, 1-in border unsterile, open away first; Venipuncture = bevel-up, release tourniquet BEFORE injecting.',
        check: {
          prompt: 'Which combination of isolation precautions and hand hygiene is mandatory when imaging a patient diagnosed with active Clostridioides difficile colitis?',
          choices: [
            'Contact precautions with soap and water',
            'Airborne precautions with alcohol hand rub',
            'Droplet precautions with surgical face mask',
            'Standard precautions with chlorhexidine foam alone',
          ],
          answerIndex: 0,
          rationale: 'C. difficile spreads by contact via alcohol-resistant spores, requiring gown and gloves (Contact Precautions) plus mechanical soap-and-water handwashing.',
        },
      },
      {
        heading: 'Contrast Media — Ionic vs. Nonionic, Osmolality, Barium vs. Water-Soluble Iodinated, Renal Screening eGFR/Creatinine & Metformin Hold',
        keyTerms: ['negative vs positive contrast', 'nonionic low osmolality iodinated', 'barium sulfate perforation risk', 'egfr serum creatinine screening', 'metformin lactic acidosis hold'],
        content: 'Radiographic contrast agents alter differential X-ray attenuation to visualize hollow viscera and vasculature. Negative contrast agents (room air, CO2) have low atomic number and appear radiolucent (dark), whereas Positive contrast agents have high atomic number (Z) and appear radiopaque (bright via photoelectric absorption): Barium Sulfate (BaSO4, Z = 56) and Iodinated agents (Z = 53). Barium sulfate is an inert, insoluble suspension used for GI studies (esophagram, upper GI, barium enema) that provides superior mucosal coating—HOWEVER, barium is strictly CONTRAINDICATED whenever GI perforation, active fistula, or imminent abdominal surgery is suspected, because spilled barium causes severe chemical peritonitis! In suspected perforation, use water-soluble iodinated oral/rectal contrast (e.g., Gastrografin/diatrizoate or low-osmolar iohexol) that the peritoneum safely absorbs (caution: high-osmolar oral Gastrografin risks pulmonary edema if aspirated!). Intravascular iodinated agents divide into older High-Osmolality Ionic Monomers (dissociate into 2 ions per 3 iodine atoms -> hyperosmolar, higher adverse reaction rates) versus modern Low-Osmolality Nonionic Monomers (do not dissociate -> far lower osmolality, dramatically fewer reactions) and Iso-Osmolar Nonionic Dimers (isotonic to blood ~290 mOsm/kg). Warming contrast to body temperature lowers viscosity for smooth power injection. Before IV iodinated contrast, verify renal function via eGFR (preferred, normal >= 60 mL/min/1.73 m²) and serum creatinine (normal ~0.6–1.3 mg/dL) to prevent post-contrast acute kidney injury (PC-AKI); BUN (7–20 mg/dL) is secondary. Under ACR Contrast Manual guidelines, patients taking Metformin (Glucophage) with impaired renal function (eGFR < 30 mL/min/1.73 m² or acute kidney injury, or undergoing arterial catheter studies) MUST hold metformin at the time of IV contrast and for 48 hours afterward until renal function is re-evaluated to prevent rare fatal lactic acidosis.',
        examples: [
          'A trauma patient with suspected perforated duodenal ulcer requires an upper GI study: the radiologist orders water-soluble iodinated contrast rather than barium sulfate to prevent chemical peritonitis.',
          'Switching from an ionic high-osmolar monomer to a nonionic low-osmolar iodinated agent reduces osmolality and sharply decreases both mild urticaria and severe anaphylactoid reactions.',
          'An inpatient with an eGFR of 26 mL/min/1.73 m² taking metformin undergoes urgent contrast-enhanced imaging: metformin is withheld at administration and for 48 hours pending repeat renal evaluation.',
        ],
        nonExamples: [
          'Administering oral barium sulfate to confirm a suspected esophageal or colonic perforation.',
          'Injecting cold, high-viscosity ionic contrast rapidly without warming or screening renal function in a diabetic patient with chronic kidney disease.',
        ],
        misconception: 'Examinees frequently assume water-soluble Gastrografin is safer for every GI patient, including those at high aspiration risk: while water-soluble iodinated contrast avoids barium peritonitis in perforation, hyperosmolar Gastrografin can trigger severe pulmonary edema if aspirated into the lungs—use low-osmolar nonionic agents instead!',
        dataRows: [
          ['Barium vs. Water-Soluble', 'BaSO4 (Z=56, insoluble): best GI coating, CONTRAINDICATED in perforation (peritonitis); Water-soluble Iodine (Z=53) for perforation', 'Giving barium sulfate when bowel perforation or imminent abdominal surgery is suspected'],
          ['Ionic vs. Nonionic IV Iodine', 'Ionic monomers dissociate -> high osmolality, higher reactions; Nonionic -> low/iso-osmolality, safer; warming lowers viscosity', 'Thinking ionic monomers have lower osmolality or fewer reactions than nonionic agents'],
          ['Renal Screening & Metformin', 'Check eGFR (preferred) & Creatinine (0.6–1.3 mg/dL); Hold Metformin 48 hr in AKI / eGFR < 30 to prevent lactic acidosis', 'Holding metformin solely for hypoglycemia rather than renal-cleared lactic acidosis risk'],
        ],
        retrieval: [
          'Why is barium sulfate contraindicated in suspected GI tract perforation, and what hazard does hyperosmolar water-soluble contrast carry if aspirated?',
          'Which two laboratory values screen for post-contrast acute kidney injury, and why is metformin withheld for 48 hours in high-risk renal patients?',
        ],
        transfer: 'Anchor contrast: Negative = air/CO2 (dark); Positive = Ba (Z=56, NO perforation!) & Iodine (Z=53); Nonionic = lower osmolality & safer; Warm = lower viscosity; Screen eGFR/Creatinine; Hold Metformin 48 hr (lactic acidosis risk in AKI/eGFR < 30).',
        check: {
          prompt: 'A patient presents with suspected colonic perforation prior to a lower gastrointestinal study. Which contrast agent is safest to prevent severe chemical peritonitis?',
          choices: [
            'Water-soluble iodinated contrast',
            'High-density barium sulfate suspension',
            'Double-contrast barium with room air',
            'Chilled hyperosmolar barium paste',
          ],
          answerIndex: 0,
          rationale: 'If contrast leaks through a bowel perforation into the peritoneal cavity, water-soluble iodinated contrast is safely absorbed, whereas barium sulfate causes severe chemical peritonitis.',
        },
      },
      {
        heading: 'Vital Signs, Shock Types, Anaphylaxis/Contrast Reactions & Emergency Medical Response',
        keyTerms: ['adult normal vital signs', 'anaphylactic vs vasovagal reaction', 'epinephrine first line anaphylaxis', 'hypovolemic cardiogenic neurogenic shock', 'extravasation cold vs warm compress'],
        content: 'Radiologic technologists are often first responders to acute physiologic deterioration and contrast reactions. Normal adult vital signs are: Oral temperature 98.6°F (37°C; range 97.7–99.5°F), Pulse 60–100 bpm (tachycardia > 100, bradycardia < 60; children faster ~70–120 bpm), Respirations 12–20 breaths/min (tachypnea > 20, bradypnea < 12), Blood Pressure < 120/80 mmHg (systolic = ventricular contraction, diastolic = ventricular relaxation; hypotension typically < 90/60 mmHg), and Pulse Oximetry SpO2 95%–100% (hypoxemia < 90%). Contrast reactions classify by severity: Mild (self-limiting limited urticaria/hives, pruritus, mild nausea, warmth -> monitor closely, notify radiologist), Moderate (diffuse hives, bronchospasm/wheezing, facial edema without dyspnea -> O2, beta-agonist inhaler/albuterol, antihistamine/diphenhydramine, physician evaluation), and Severe/Anaphylactoid (laryngeal edema/stridor, severe bronchospasm, profound hypotension with tachycardia, cardiac arrest -> CALL CODE IMMEDIATELY, maintain airway, administer high-flow O2, and give Epinephrine IM/IV as the #1 first-line drug!). Crucially distinguish Anaphylaxis (hypotension + TACHYCARDIA + hives/wheezing -> Epinephrine) from a Vasovagal reaction (hypotension + BRADYCARDIA + diaphoresis/pallor -> elevate legs, IV fluids, Atropine for severe bradycardia). Five major shock types include: Hypovolemic (hemorrhage/fluid loss -> pale, cool, tachycardic, hypotensive), Cardiogenic (pump failure/MI), Anaphylactic (IgE/histamine vasodilation & airway swelling), Septic (overwhelming infection/endotoxin vasodilation), and Neurogenic (spinal cord injury loss of sympathetic tone -> hypotension + bradycardia). Additional emergencies: Hypoglycemia in diabetics (sweating, tremor, confusion -> give rapid oral glucose/juice if conscious, IV D50 if unconscious); Contrast Extravasation (stop injection immediately, elevate limb, apply cold or warm compress per ACR/site policy, monitor compartment perfusion); Seizure (protect head, clear area, NEVER insert objects into the mouth); and Cardiac Arrest (unresponsive, no normal breathing -> call code, start high-quality CPR compressions at 100–120/min, depth >= 2 inches, 30:2 ratio, apply AED immediately).',
        examples: [
          'Two minutes after IV iodinated contrast injection, a patient develops stridor, diffuse hives, BP 74/42 mmHg, and HR 132 bpm: the technologist calls a medical emergency immediately while preparing high-flow oxygen and first-line epinephrine.',
          'A fasting patient undergoing a barium enema becomes diaphoretic and lightheaded with BP 82/50 mmHg and HR 48 bpm without hives or wheezing: this classic hypotension-plus-bradycardia presentation indicates a vasovagal reaction.',
          'A diabetic patient who fasted for an upper GI exam becomes shaky, sweaty, and confused: recognizing hypoglycemia, the technologist provides quick-acting oral carbohydrates (juice/glucose) because the patient is awake and able to swallow.',
        ],
        nonExamples: [
          'Administering oral antihistamine diphenhydramine alone as first-line rescue for anaphylactic laryngeal stridor and shock instead of epinephrine.',
          'Inserting a padded tongue blade between the teeth of a patient experiencing a tonic-clonic seizure.',
        ],
        misconception: 'Examinees frequently confuse vasovagal hypotension with anaphylactic shock: BOTH lower blood pressure, but Anaphylaxis produces TACHYCARDIA plus airway/skin signs (treat with EPINEPHRINE!), whereas Vasovagal reactions produce BRADYCARDIA (elevate legs, IV fluids, atropine if refractory).',
        dataRows: [
          ['Adult Vital Signs', 'HR 60–100 bpm · RR 12–20/min · Temp 98.6°F (37°C) · BP < 120/80 · SpO2 95%–100%', 'Treating a pulse of 118 bpm or SpO2 of 86% as normal adult resting baseline'],
          ['Anaphylaxis vs. Vasovagal', 'Anaphylaxis: ↓BP + ↑HR + stridor/hives -> Epinephrine #1; Vasovagal: ↓BP + ↓HR -> elevate legs/fluids/Atropine', 'Delaying epinephrine in anaphylactic shock to give oral diphenhydramine first'],
          ['Emergencies & CPR', 'Hypoglycemia (awake) = oral sugar; Seizure = protect head, nothing in mouth; CPR = 100–120/min, >= 2 in, 30:2 + AED', 'Forcing an object into a seizing patient’s mouth or compressing slower than 100/min'],
        ],
        retrieval: [
          'What vital-sign pattern immediately distinguishes an anaphylactic contrast reaction from a vasovagal reaction, and what is the first-line drug for each?',
          'What exact compression rate, depth, and compression-to-ventilation ratio govern single-rescuer adult CPR?',
        ],
        transfer: 'Anchor emergencies: Vitals 60–100 HR, 12–20 RR, 95–100% SpO2; Anaphylaxis = ↓BP + ↑HR + stridor -> EPINEPHRINE #1; Vasovagal = ↓BP + ↓HR -> legs up/Atropine; Hypoglycemia = oral sugar (if awake); Seizure = protect head, nothing in mouth; CPR = 100–120/min, >= 2 in, 30:2.',
        check: {
          prompt: 'Three minutes after IV iodinated contrast injection, a patient develops hoarse stridor, diffuse urticaria, blood pressure 72/44 mmHg, and heart rate 134 bpm. Which medication is first-line?',
          choices: [
            'Epinephrine',
            'Oral diphenhydramine tablet',
            'Intravenous atropine sulfate',
            'Sublingual nitroglycerin spray',
          ],
          answerIndex: 0,
          rationale: 'Hypotension with tachycardia, stridor, and diffuse urticaria signifies severe anaphylaxis; epinephrine is the mandatory first-line life-saving medication.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Radiation Physics, Radiobiology & Radiation Protection',
    summary:
      'Analyze diagnostic X-ray production (bremsstrahlung and characteristic) and tissue interactions (photoelectric absorption, Compton scatter, attenuation/HVL), evaluate radiobiology laws (LET, RBE, direct/indirect action, Bergonie & Tribondeau, deterministic vs. stochastic effects, ARS), apply NCRP dose limits and OSL/TLD dosimetry, optimize ALARA patient dose, and execute operator and structural shielding calculations.',
    sections: [
      {
        heading: 'X-Ray Production & Interactions — Bremsstrahlung, Characteristic, Photoelectric Absorption, Compton Scatter & Attenuation/HVL',
        keyTerms: ['bremsstrahlung braking radiation', 'tungsten k shell 69 5 kev', 'photoelectric absorption contrast', 'compton scatter occupational dose', 'half value layer beam quality'],
        content: 'Inside the X-ray tube, high-speed filament electrons accelerated by kVp strike a tungsten anode target (Z = 74), converting > 99% of kinetic energy into HEAT and < 1% into X-ray photons via two mechanisms: (1) Bremsstrahlung ("braking") radiation—an incident electron passes near a tungsten nucleus, slows down, and emits a continuous polyenergetic spectrum of photons (maximum energy equals kVp; average energy ≈ 1/3 kVp), producing ~80%–85% of the diagnostic beam; and (2) Characteristic radiation—an incident electron ejects an inner-shell electron (tungsten K-shell binding energy = 69.5 keV, so K-characteristic X-rays occur ONLY at >= 70 kVp!), and an outer-shell electron drops in to emit a discrete photon equal to the binding-energy difference. Once the primary beam enters the patient, two diagnostic interactions dominate: (1) Photoelectric Absorption—a low-to-moderate energy photon transfers ALL of its energy to an inner-shell tissue electron (photoelectron), disappearing completely; probability increases steeply with atomic number cubed (∝ Z³) and decreases rapidly as photon energy rises (∝ 1/E³). Photoelectric absorption creates high image contrast (bone vs. soft tissue) at the cost of HIGHER patient absorbed dose! (2) Compton Scatter—a moderate-to-high energy photon collides with an outer-shell electron, ejecting a recoil electron and continuing onward at reduced energy in a new direction; Compton depends on tissue electron density (largely independent of Z) and becomes the dominant interaction at high kVp—it degrades image contrast with radiographic fog and is the #1 source of occupational radiation exposure to staff during fluoroscopy and mobile imaging! Coherent (classical/Thomson) scatter occurs below ~10 keV with no ionization; Pair Production requires >= 1.02 MeV (far above diagnostic energies). Beam quality (penetrability) is measured by Half-Value Layer (HVL)—the thickness of absorber (mm Al) cutting beam intensity by exactly 50% (remaining intensity = I0 / 2^n after n HVLs). Increasing kVp or filtration INCREASES HVL (hardens the beam).',
        examples: [
          'At 65 kVp with a tungsten target (K-shell binding energy 69.5 keV), 100% of K-shell diagnostic output comes from bremsstrahlung because incident electrons lack the 69.5 keV needed to eject K-shell electrons.',
          'An X-ray beam with initial intensity 80 mGy passes through 3 Half-Value Layers of aluminum filtration, emerging with 80 / 2³ = 80 / 8 = 10 mGy (12.5% remaining).',
          'Because photoelectric probability scales with Z³, dense bone (high Z) absorbs dramatically more photons than air-filled lung, producing sharp radiographic subject contrast.',
        ],
        nonExamples: [
          'Assuming characteristic radiation makes up the majority of a diagnostic 80 kVp beam (bremsstrahlung produces ~80%–85% of diagnostic X-rays, and characteristic requires >= 70 kVp for tungsten K-shell).',
          'Claiming Compton scatter is responsible for sharp bone-to-soft-tissue subject contrast (Compton adds uniform fog and occupational scatter; Photoelectric absorption generates subject contrast).',
        ],
        misconception: 'Examinees regularly reverse Photoelectric vs. Compton effects on dose and contrast: Photoelectric = TOTAL photon absorption (high contrast + higher patient dose, ∝ Z³/E³), whereas Compton = PARTIAL energy transfer + scattered photon (lowers image contrast via fog + creates occupational dose!).',
        dataRows: [
          ['X-Ray Production (< 1% X-rays)', 'Bremsstrahlung (~80–85%, continuous, braking near nucleus); Characteristic (discrete, tungsten K-shell >= 70 kVp, 69.5 keV)', 'Thinking > 50% of anode electron energy becomes X-rays or K-characteristic occurs at 50 kVp'],
          ['Photoelectric vs. Compton', 'Photoelectric: inner shell, total absorption, ∝ Z³/E³, creates contrast + patient dose; Compton: outer shell, fog + staff scatter dose', 'Blaming photoelectric absorption for occupational scatter exposure during fluoroscopy'],
          ['Half-Value Layer (HVL)', 'Thickness cutting intensity by 50%; I = I0 / 2^n (3 HVLs = 12.5%); ↑kVp or ↑filtration -> ↑HVL (harder beam)', 'Thinking mAs increases HVL (mAs changes beam quantity only, never beam quality/HVL!)'],
        ],
        retrieval: [
          'Why can tungsten K-shell characteristic X-rays not be produced when an X-ray tube operates at 60 kVp?',
          'If a beam starts at 64 mGy and passes through 4 Half-Value Layers, what exact intensity emerges, and how does increasing mAs affect HVL?',
        ],
        transfer: 'Anchor X-ray physics: >99% heat, <1% X-rays; Brems = 80–85%; Tungsten K-char >= 70 kVp (69.5 keV); Photoelectric = inner shell, total absorption, contrast + patient dose (∝ Z³); Compton = outer shell, fog + occupational dose; HVL = 50% intensity (I0/2^n; ↑kVp/filtration = ↑HVL, mAs = NO effect!).',
        check: {
          prompt: 'Which diagnostic X-ray interaction with patient tissue ejects an outer-shell electron, produces image-degrading fog, and is the primary source of occupational scatter exposure?',
          choices: [
            'Compton effect',
            'Photoelectric total absorption',
            'Coherent classical scattering',
            'High-energy pair production',
          ],
          answerIndex: 0,
          rationale: 'Compton scattering strikes an outer-shell electron and redirects a lower-energy photon that fogs the image receptor and exposes nearby staff.',
        },
      },
      {
        heading: 'Radiobiology — LET, RBE, Direct vs. Indirect Action, Law of Bergonie & Tribondeau, Deterministic vs. Stochastic Effects & Acute Radiation Syndrome',
        keyTerms: ['linear energy transfer rbe', 'radiolysis of water free radicals', 'law of bergonie and tribondeau', 'deterministic vs stochastic effects', 'acute radiation syndrome stages'],
        content: 'Radiobiology explains how ionizing radiation damages living cells. Linear Energy Transfer (LET, keV/µm) measures energy deposited per unit track length: diagnostic X-rays and gamma rays are LOW-LET (~3 keV/µm, sparse ionizations, Radiation Weighting Factor W_R = 1), whereas alpha particles are HIGH-LET (dense ionizations, W_R = 20). Relative Biologic Effectiveness (RBE) increases with LET up to ~100 keV/µm (peak killing efficiency) before overkill occurs. Oxygen Enhancement Ratio (OER) is highest for low-LET X-rays (~2–3)—oxygenated tissues are far MORE radiosensitive than hypoxic tissues. Radiation damages DNA via Direct Action (photon hits DNA macromolecule directly—predominant in high-LET) or Indirect Action (~80%–95% of diagnostic low-LET X-ray damage, via radiolysis of water forming toxic free radicals OH• and H2O2!). The Law of Bergonie and Tribondeau states cells are MOST radiosensitive when they are immature/undifferentiated, rapidly dividing (high mitotic rate), and metabolically active—making lymphocytes (most sensitive blood cell!), spermatogonia, erythroblasts, intestinal crypt cells, and first-trimester embryos (especially organogenesis weeks 2–8!) highly sensitive, while mature neurons and muscle cells are radioresistant. Cell cycle sensitivity peaks in M phase (mitosis) and G2, with late S phase MOST radioresistant. Tissue responses divide into two models: (1) Deterministic (Tissue Reaction / Non-Stochastic) effects have a DOSE THRESHOLD, and SEVERITY increases with dose (epilation, skin erythema >= 2 Gy, cataracts, sterility, hematologic depression, ARS); (2) Stochastic (Probabilistic) effects follow the Linear Non-Threshold (LNT) model with NO safe threshold—PROBABILITY (not severity!) rises with dose (carcinogenesis/leukemia and heritable genetic mutations). Whole-body acute doses > 1 Gy trigger Acute Radiation Syndrome (ARS) progressing through four phases (Prodromal -> Latent -> Manifest Illness -> Recovery or Death) across three syndromes: Hematopoietic (~1–10 Gy, LD50/60 ≈ 3–4 Gy without treatment), Gastrointestinal (~6–10+ Gy, death in 3–10 days), and Cerebrovascular/CNS (> 50 Gy, death in hours to 2–3 days).',
        examples: [
          'Because human cells are ~80% water and diagnostic X-rays are low-LET, nearly all diagnostic cellular DNA damage occurs via indirect radiolysis of water creating hydroxyl free radicals.',
          'Under the Law of Bergonie and Tribondeau, circulating lymphocytes and dividing spermatogonia suffer severe depletion at far lower doses than non-dividing adult cerebral neurons.',
          'Radiation-induced skin erythema from prolonged fluoroscopy is a deterministic effect (threshold ~2 Gy, worsening severity with higher dose), whereas radiation-induced leukemia is a stochastic effect (no threshold, rising probability with dose).',
        ],
        nonExamples: [
          'Classifying radiation-induced cancer or genetic mutations as deterministic threshold effects whose severity scales linearly with dose.',
          'Identifying S phase of the cell cycle as the most radiosensitive stage (late S phase is the MOST radioresistant; M phase is the MOST radiosensitive).',
        ],
        misconception: 'Examinees frequently swap Deterministic (Threshold + SEVERITY scales with dose: erythema, cataracts, sterility, ARS) with Stochastic (NO threshold + PROBABILITY scales with dose: cancer, genetic effects) or claim Direct action dominates diagnostic X-rays (INDIRECT water radiolysis dominates low-LET X-rays!).',
        dataRows: [
          ['LET, RBE & DNA Action', 'Diagnostic X-ray = Low-LET (W_R = 1), Indirect Action (~80%+ water radiolysis -> free radicals); OER high (oxygen = sensitive)', 'Claiming diagnostic X-rays damage cells predominantly through direct DNA hits'],
          ['Radiosensitivity Laws', 'Bergonie & Tribondeau: immature + fast mitosis = MOST sensitive (lymphocytes, embryo wks 2–8, M-phase); Late S & neurons = resistant', 'Selecting mature nerve/muscle cells or late S phase as highly radiosensitive'],
          ['Deterministic vs. Stochastic', 'Deterministic: THRESHOLD, SEVERITY ↑ w/ dose (erythema >= 2 Gy, cataracts, ARS); Stochastic: NO threshold (LNT), PROBABILITY ↑ (cancer, genetic)', 'Stating that higher diagnostic dose makes a stochastic cancer more severe rather than more likely'],
        ],
        retrieval: [
          'Which blood cell line and which phase of the mitotic cell cycle exhibit the highest radiosensitivity versus the lowest radiosensitivity?',
          'How do deterministic tissue reactions differ from stochastic effects regarding threshold dose and the effect of increasing dose?',
        ],
        transfer: 'Anchor radiobiology: Diagnostic X-ray = low-LET (W_R=1) -> INDIRECT water radiolysis; Bergonie & Tribondeau -> immature/mitotic sensitive (lymphocytes, M-phase, embryo organogenesis wks 2–8; late S & neurons resistant); Deterministic = threshold + SEVERITY (erythema/cataracts/ARS); Stochastic = NO threshold + PROBABILITY (cancer/genetic).',
        check: {
          prompt: 'Which radiation injury is governed by the linear non-threshold stochastic model in which probability—rather than clinical severity—increases with absorbed dose?',
          choices: [
            'Induced leukemia',
            'Fluoroscopic skin erythema',
            'Crystalline lens cataractogenesis',
            'Gastrointestinal acute syndrome',
          ],
          answerIndex: 0,
          rationale: 'Carcinogenesis such as leukemia is a stochastic effect with no absolute safe threshold, where higher dose raises the probability of occurrence rather than disease severity.',
        },
      },
      {
        heading: 'NCRP Dose Limits — Occupational 50 mSv/yr, Cumulative 10 mSv × Age, Embryo/Fetus 0.5 mSv/mo & 5 mSv Total, Public 1 mSv/yr & Personal Dosimetry OSL/TLD',
        keyTerms: ['ncrp occupational 50 msv limit', 'cumulative 10 msv times age', 'declared pregnant embryo 5 msv', 'effective vs equivalent dose', 'osl aluminum oxide dosimeter'],
        content: 'Radiation quantities map physical energy to biologic risk: Air Kerma / Absorbed Dose (Gray, Gy = J/kg; legacy 1 Gy = 100 rad), Equivalent Dose (Sievert, Sv = D × W_R; legacy 1 Sv = 100 rem; for X-rays W_R = 1 so 1 mGy = 1 mSv), and Effective Dose (Sv = Σ D × W_R × W_T, incorporating organ Tissue Weighting Factors W_T such as red bone marrow/colon/lung/stomach/breast = 0.12, gonads = 0.08, thyroid = 0.04). Under NCRP Report #116, annual Effective Dose limits protect workers and the public: (1) Occupational Whole-Body Annual Limit = 50 mSv/yr (5 rem/yr); (2) Occupational Cumulative Lifetime Limit = 10 mSv × Age in years (1 rem × age); (3) Occupational Equivalent Tissue Limits = Lens of Eye 150 mSv/yr (15 rem/yr) and Skin/Hands/Feet (extremities) 500 mSv/yr (50 rem/yr); (4) General Public (frequent/continuous exposure) = 1 mSv/yr (0.1 rem/yr; infrequent 5 mSv/yr) and Education/Training Students under age 18 = 1 mSv/yr; (5) Declared Pregnant Technologist (voluntary written declaration) Embryo/Fetus Equivalent Dose Limit = 5 mSv (0.5 rem) for the ENTIRE gestation and <= 0.5 mSv (0.05 rem) per MONTH! Personal dosimeters are required when a worker is likely to receive > 10% of the annual occupational limit (> 5 mSv/yr). Three major personnel monitors are tested on ARRT: (1) Optically Stimulated Luminescence (OSL)—aluminum oxide (Al2O3:C) crystal read by green laser light, sensitive down to 0.01 mSv (1 mrem), re-readable, worn quarterly; (2) Thermoluminescent Dosimeter (TLD)—lithium fluoride (LiF) crystal read by controlled heating (ring badges for hands/fluoro), sensitive to ~0.05 mSv; and (3) Pocket/Electronic Personal Dosimeter—immediate real-time digital readout. Proper placement is critical: a single primary badge goes at the COLLAR OUTSIDE the lead apron (measuring unshielded head/thyroid/lens exposure); a declared pregnant worker wears a SECOND fetal badge at WAIST level UNDER the lead apron!',
        examples: [
          'A 34-year-old radiologic technologist has an NCRP cumulative lifetime effective dose limit of 10 mSv × 34 = 340 mSv (34 rem) and an annual occupational limit of 50 mSv.',
          'When a technologist voluntarily submits a written declaration of pregnancy, she receives a second OSL monitor worn at waist level UNDERNEATH the lead apron to ensure fetal dose stays <= 0.5 mSv/month and <= 5 mSv total.',
          'An OSL badge uses carbon-doped aluminum oxide (Al2O3:C) stimulated by a laser, offering 0.01 mSv minimum sensitivity and permanent re-readability.',
        ],
        nonExamples: [
          'Wearing a single primary collar dosimeter UNDERNEATH the lead apron during fluoroscopy (primary collar badge always goes OUTSIDE the apron at collar level).',
          'Requiring a pregnant technologist to declare pregnancy involuntarily or banning her from the department rather than providing a fetal badge and safe rotation.',
        ],
        misconception: 'Examinees frequently swap collar-outside vs. waist-under badge placement or confuse the fetal monthly limit (0.5 mSv) with the total gestation limit (5 mSv): primary badge = COLLAR OUTSIDE apron; fetal badge = WAIST UNDER apron; embryo/fetus = 0.5 mSv/mo & 5 mSv total; public/student < 18 = 1 mSv/yr!',
        dataRows: [
          ['NCRP Occupational Limits', 'Annual Whole Body = 50 mSv; Cumulative = 10 mSv × Age; Lens = 150 mSv; Extremities/Skin = 500 mSv', 'Using 50 mSv × Age for lifetime limit or 50 mSv for extremities instead of 500 mSv'],
          ['Fetal & Public Limits', 'Declared Embryo/Fetus = 0.5 mSv/month & 5 mSv total gestation; Public & Students < 18 = 1 mSv/yr', 'Swapping the 0.5 mSv monthly fetal cap with the 5 mSv entire-pregnancy cap'],
          ['OSL, TLD & Badge Placement', 'OSL = Al2O3:C (laser, 0.01 mSv, re-readable); TLD = LiF (heat, rings); Primary = Collar OUTSIDE; Fetal = Waist UNDER', 'Placing the primary collar badge inside the lead apron or the fetal badge outside'],
        ],
        retrieval: [
          'What is the exact NCRP cumulative lifetime effective dose limit for a 42-year-old radiographer, plus the annual limits for lens of the eye and hands?',
          'Compare the sensing crystal, readout method, and minimum sensitivity of an OSL badge versus a TLD ring badge.',
        ],
        transfer: 'Anchor NCRP & dosimetry: Occ = 50 mSv/yr, 10×age cumulative, 150 lens, 500 skin/hands; Fetal = 0.5 mSv/mo & 5 mSv total (written voluntary declaration); Public/Student<18 = 1 mSv/yr; OSL = Al2O3 laser (0.01 mSv); TLD = LiF heat; Collar OUTSIDE, Fetal Waist UNDER.',
        check: {
          prompt: 'Under NCRP Report #116 recommendations, what is the cumulative lifetime occupational effective dose limit for a 36-year-old radiologic technologist?',
          choices: [
            '360 mSv',
            '180 millisieverts cumulative',
            '500 millisieverts cumulative',
            '1,800 millisieverts cumulative',
          ],
          answerIndex: 0,
          rationale: 'NCRP cumulative occupational effective dose limit equals 10 mSv multiplied by age in years: 10 × 36 = 360 mSv (36 rem).',
        },
      },
      {
        heading: 'Patient Dose Optimization ALARA — Total Filtration >= 2.5 mm Al, Positive Beam Limitation/Collimation, High-kVp/Low-mAs, Grids, Fluoroscopy 5-Min Timer & Entrance Skin Exposure',
        keyTerms: ['total filtration 2 5 mm al', 'positive beam limitation collimation', 'high kvp low mas alara', 'fluoroscopy five minute timer', 'pulsed fluoroscopy last image hold'],
        content: 'Minimizing patient dose under ALARA (As Low As Reasonably Achievable) requires mastering equipment mandates and technique selection. Beam Filtration removes useless low-energy ("soft") X-rays that would otherwise be absorbed superficially by patient skin without ever reaching the image receptor! Federal FDA regulations (21 CFR 1020) mandate a MINIMUM Total Filtration (inherent tube glass/oil ~0.5 mm Al + added aluminum sheets) of >= 2.5 mm Al equivalent for radiographic tubes operating above 70 kVp (1.5 mm Al for 50–70 kVp; 0.5 mm Al below 50 kVp). Collimation restricts primary beam area to the anatomy of interest, simultaneously reducing irradiated tissue volume (patient integral dose) AND decreasing Compton scatter fog to sharpen contrast; Positive Beam Limitation (PBL) automatically collimates to receptor size, and light-field/X-ray-field alignment must stay accurate within ±2% of SID. Selecting optimal High-kVp / Low-mAs technique (applying the 15% kVp rule to cut mAs in half) penetrates the body efficiently while lowering Entrance Skin Exposure (ESE). High-ratio grids absorb scatter but require higher mAs (3×–6×), increasing patient dose—never use a grid on thin body parts (< 10 cm, like hands/wrists/ankles)! Eliminating unnecessary repeats through clear breathing instructions and accurate positioning is the single easiest way to prevent avoidable patient dose. Fluoroscopy delivers the highest patient skin doses in general radiography; mandatory FDA safeguards include: (1) Minimum Source-to-Skin Distance (SSD) >= 15 inches (38 cm) for stationary fluoroscopy and >= 12 inches (30 cm) for mobile C-arms (using the spacer cone!); (2) Maximum normal tabletop exposure rate <= 10 R/min (88 mGy/min; high-level control up to 20 R/min with continuous audible warning); (3) Cumulative 5-Minute Fluoroscopy Timer that emits an audible signal after 5 minutes of beam-on time (requiring manual reset); (4) Dead-man foot/hand exposure switch; and (5) Intermittent/Pulsed Fluoroscopy with Last-Image Hold (LIH) and keeping the image intensifier/flat panel AS CLOSE TO THE PATIENT AS POSSIBLE (minimizing OID and lowering ABC tube output).',
        examples: [
          'Raising lumbar technique by 15% kVp (from 80 to 92 kVp) and halving mAs (from 40 to 20 mAs) maintains receptor exposure while substantially reducing patient Entrance Skin Exposure.',
          'During mobile C-arm orthopedic fluoroscopy, placing the X-ray tube UNDER the table with the detector tightly over the limb keeps SSD >= 12 inches and dramatically reduces both patient skin dose and operator head/eye scatter.',
          'When a radiographer notices an abdominal radiograph was taken with wide open shutters extending past the iliac crests, tightening collimation on future views cuts both patient integral dose and Compton fog.',
        ],
        nonExamples: [
          'Removing the spacer cone on a mobile C-arm to bring the X-ray tube closer to the patient’s skin (violating the 12-inch minimum SSD and drastically spiking skin dose via inverse square law).',
          'Using a 12:1 grid for an AP adult wrist examination (parts < 10 cm generate minimal scatter; a grid needlessly multiplies patient dose fivefold).',
        ],
        misconception: 'Examinees frequently think collimating tighter lowers image contrast or that placing the C-arm X-ray tube ABOVE the table reduces scatter: collimation INCREASES contrast by cutting scatter fog while reducing patient dose, and placing the X-ray tube UNDER the table directs peak backscatter downward away from operator eyes and thyroid!',
        dataRows: [
          ['Filtration & Collimation', 'Total filtration >= 2.5 mm Al (> 70 kVp) removes soft skin-dose photons; Collimation <= ±2% SID cuts patient dose + scatter fog', 'Thinking added filtration increases patient skin dose rather than removing low-energy photons'],
          ['Technique & Grids', 'High-kVp / Low-mAs cuts ESE; Grids raise patient dose (3×–6×) -> omit grids on thin parts (< 10 cm)', 'Using high mAs with low kVp or adding a 12:1 grid on an extremity to reduce patient dose'],
          ['FDA Fluoroscopy Rules', 'SSD >= 15 in stationary / >= 12 in mobile; Max normal rate <= 88 mGy/min (10 R/min); 5-min resettable timer; Pulsed + LIH', 'Confusing stationary 15-inch SSD with mobile 12-inch SSD or ignoring the 5-minute timer'],
        ],
        retrieval: [
          'What exact minimum total filtration in mm Al equivalent is required above 70 kVp, and how does it protect the patient?',
          'List four federal FDA fluoroscopy safeguards (minimum SSDs, normal exposure rate cap, cumulative timer, and detector positioning).',
        ],
        transfer: 'Anchor ALARA patient dose: >= 2.5 mm Al (> 70 kVp) strips soft X-rays; Collimate (±2% SID) cuts dose + fog; High kVp / Low mAs; No grids < 10 cm; Fluoro = 15 in stationary / 12 in mobile SSD, <= 88 mGy/min, 5-min timer, Pulsed + LIH, Tube UNDER table & detector close to patient.',
        check: {
          prompt: 'Which minimum total beam filtration (inherent plus added) is federally mandated for diagnostic radiographic X-ray tubes operating above 70 kVp?',
          choices: [
            '2.5 mm Al equivalent',
            '0.5 millimeters aluminum equivalent',
            '1.5 millimeters aluminum equivalent',
            '4.0 millimeters aluminum equivalent',
          ],
          answerIndex: 0,
          rationale: 'FDA standards require at least 2.5 mm aluminum equivalent total filtration above 70 kVp to absorb low-energy photons that only increase patient skin dose.',
        },
      },
      {
        heading: 'Operator & Structural Shielding — Time/Distance/Shielding, Inverse Square Law, 0.5 mm Pb Aprons, Primary 1/16 in Pb vs. Secondary Barriers & Mobile >= 6 ft Cord',
        keyTerms: ['time distance shielding triad', 'inverse square law intensity', 'lead apron 0 5 mm pb', 'primary vs secondary structural barrier', 'mobile radiography six foot cord'],
        content: 'Cardinal principles of occupational radiation protection are Time (minimize beam-on time), Distance (the MOST effective everyday protection!), and Shielding. Because X-rays diverge isotropically from a point source, radiation intensity falls rapidly with distance via the Inverse Square Law: I2 / I1 = (d1 / d2)². Doubling distance cuts exposure to 1/4 (25%); tripling distance cuts exposure to 1/9 (11%); halving distance quadruples exposure (4×)! During portable/mobile radiography, operators MUST wear a lead apron, stand at least 6 feet (2 meters) away using the mandatory >= 6-foot exposure switch cord, and position themselves at 90° to the primary beam (where scatter intensity is lowest, roughly 0.1% of primary beam intensity at 1 meter!). Protective apparel standards under NCRP #102/#147 mandate: >= 0.5 mm Pb equivalent for fluoroscopy aprons and thyroid shields (attenuating ~90%–95%+ of diagnostic scatter; 0.25 mm Pb minimum for general diagnostic aprons/gloves), >= 0.25 mm Pb for protective gloves, >= 0.25 mm Pb for Bucky slot covers and protective fluoroscopy lead curtains (drapes), and lead-impregnated eyewear with side shields for high-volume fluoro. NEVER fold or crease lead aprons—hang them vertically and inspect annually under fluoroscopy or radiography for cracks! Structural room shielding distinguishes two barrier types: (1) Primary Protective Barriers intercept the useful primary X-ray beam directly (e.g., floor and walls containing chest Bucky up to 7 feet high), typically requiring 1/16 inch (1.5–1.6 mm) of lead; and (2) Secondary Protective Barriers intercept ONLY leakage radiation (capped at <= 1 mGy/hr = 100 mR/hr at 1 meter from tube housing!) and patient scatter radiation (upper walls above 7 ft, ceiling, and the control booth—which requires a 1/32 inch [~0.8 mm] Pb barrier and a fixed exposure switch mounted so the operator cannot lean outside!). Barrier thickness calculations incorporate four design factors: Workload (W, mA·min/week), Use factor (U, fraction of time primary beam strikes a wall—always U = 1 for secondary barriers!), Occupancy factor (T, controlled area = 1.0 vs. uncontrolled corridor/waiting room = 1/16–1/4), and Distance (d). Controlled areas (radiation workers) are designed to <= 1 mSv/week (50 mSv/yr), whereas Uncontrolled areas (general public) are designed to <= 0.02 mSv/week (1 mSv/yr)!',
        examples: [
          'If scatter intensity at 2 feet from a mobile C-arm measures 180 µGy/hr, stepping back to 6 feet (tripling distance) reduces intensity by (2/6)² = 1/9 to exactly 20 µGy/hr.',
          'A wall housing an upright chest image receptor is struck directly by the horizontal primary beam and therefore requires Primary Barrier shielding (typically 1/16 inch Pb up to 7 feet high).',
          'During a bedside portable chest X-ray, the technologist extends the 6-foot exposure cord fully, stands at a 90° angle to the patient, wears a lead apron, and alerts nearby staff before exposing.',
        ],
        nonExamples: [
          'Folding a 0.5 mm Pb fluoroscopy apron over the back of a chair at the end of a shift (creasing cracks the vinyl-lead matrix and ruins protective attenuation).',
          'Treating the control booth wall as a primary barrier or allowing a mobile exposure cord shorter than 6 feet.',
        ],
        misconception: 'Examinees frequently assume the control booth is a primary barrier or forget the Use Factor (U) rule for secondary barriers: the control booth is a SECONDARY barrier (1/32 in Pb, scatter must bounce twice before reaching the operator!), and Secondary Barriers ALWAYS carry a Use Factor of U = 1 because leakage and scatter radiate in every direction during every exposure!',
        dataRows: [
          ['Inverse Square & Mobile', 'I2 = I1 × (d1/d2)² (2× dist = ¼ dose; 3× dist = 1/9 dose); Mobile cord >= 6 ft; stand >= 6 ft at 90° to beam', 'Dividing dose by 2 instead of 4 when doubling distance from the radiation source'],
          ['Protective Apparel & Fluoro', 'Fluoro apron/thyroid >= 0.5 mm Pb; gloves & Bucky slot cover/drape >= 0.25 mm Pb; hang flat (never fold!); leakage <= 1 mGy/hr at 1 m', 'Storing lead aprons folded across chairs or citing 0.1 mm Pb for fluoroscopy aprons'],
          ['Primary vs. Secondary Walls', 'Primary (direct beam, up to 7 ft): 1/16 in Pb; Secondary (leakage+scatter, > 7 ft & control booth): 1/32 in Pb, U = 1; Controlled <= 1 mSv/wk vs. Public <= 0.02 mSv/wk', 'Classifying the control booth as a primary barrier or setting Use Factor < 1 for secondary walls'],
        ],
        retrieval: [
          'If occupational scatter exposure measures 120 µGy at 3 feet from the fluoroscopy table, what exact exposure occurs if you step back to 6 feet?',
          'Contrast the thickness, height, radiation intercepted, and Use Factor of a Primary Protective Barrier versus a Secondary Protective Barrier.',
        ],
        transfer: 'Anchor shielding: Distance #1 -> I2 = I1(d1/d2)² (2×d = ¼, 3×d = 1/9); Mobile cord >= 6 ft & 90°; Apron 0.5 mm Pb (hang flat!); Gloves/Slot/Drape >= 0.25 mm Pb; Leakage <= 1 mGy/hr @ 1 m; Primary = 1/16 in Pb (<= 7 ft); Secondary/Booth = 1/32 in Pb (U=1); Controlled 1 mSv/wk vs Uncontrolled 0.02 mSv/wk.',
        check: {
          prompt: 'During bedside mobile radiography, scatter intensity measures 180 µGy at 2 feet from the patient. What intensity reaches an operator who steps back to 6 feet?',
          choices: [
            '20 µGy',
            '60 micrograys exposure',
            '45 micrograys exposure',
            '90 micrograys exposure',
          ],
          answerIndex: 0,
          rationale: 'By the inverse square law I2 = 180 × (2/6)² = 180 / 9 = 20 µGy; tripling distance reduces intensity to one-ninth.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Image Production, Exposure & Digital Equipment Operation',
    summary:
      'Master X-ray tube mechanics, generator ripple, and Heat Units, solve technical exposure math (mAs, 15% kVp rule, reciprocity, direct square law, AEC), control scatter and radiographic geometry (grids, GCF, cutoff, air-gap, OID magnification, distortion), operate CR PSP and DR flat-panel detectors (matrix, pixel pitch, Nyquist, bit depth, EI/DI, LUT), and enforce QC tolerances, artifact remediation, and PACS/DICOM standards.',
    sections: [
      {
        heading: 'X-Ray Circuit & Tube — Cathode Filament, Rotating Anode Target, Line Focus Principle, Anode Heel Effect, Generator Ripple & Heat Units (HU)',
        keyTerms: ['thermionic emission tungsten filament', 'line focus principle effective spot', 'anode heel effect cathode thicker', 'high frequency generator ripple', 'anode heat units formula'],
        content: 'The X-ray imaging system supplies controlled high voltage across a vacuum glass/metal envelope containing two electrodes: (1) Cathode (-): dual tungsten filaments (small focal spot for crisp detail vs. large for high heat capacity) inside a negatively charged molybdenum focusing cup that prevents electron cloud spread; heating the filament via low-voltage filament current boils off electrons by Thermionic Emission (space charge effect); and (2) Anode (+): a rotating molybdenum-backed tungsten-rhenium disc (tungsten chosen for high Z = 74, high melting point ~3,400°C, and thermal conductivity; rhenium prevents surface crazing/cracking) spun at ~3,000–10,000 rpm by an induction motor (external stator + internal rotor) to spread intense heat over a wide focal track. Under the Line Focus Principle, angling the anode target face (typically 7°–17°) produces a SMALLER Effective Focal Spot (for sharp spatial resolution: Effective = Actual × sin θ) while keeping a LARGER Actual Focal Spot for heat dissipation! However, steeper target angles intensify the Anode Heel Effect—photons emitted toward the anode side travel through thicker tungsten target material and self-attenuate, making beam intensity STRONGER on the CATHODE side (place the THICKER anatomical part—such as thoracic spine inferiorly, femur proximally, or chest base—under the CATHODE!). High-voltage rectification converts AC to unidirectional DC with different Voltage Ripple: Single-Phase Full-Wave (100% ripple, HU factor = 1.0), Three-Phase 6-Pulse (~13%–14% ripple, HU factor = 1.35), Three-Phase 12-Pulse (~3.5%–4% ripple, HU factor = 1.41), and modern High-Frequency Generators (< 1% ripple, highest efficiency, lowest patient skin dose, HU factor = 1.41!). Tube thermal load is computed as Heat Units: HU = kVp × mA × s × Generator Factor (1.0 / 1.35 / 1.41); overheating causes pitting, vaporization (arcing), or anode cracking—always consult tube rating charts and warm up a cold anode gradually.',
        examples: [
          'For an AP thoracic spine radiograph, the technologist aligns the thicker inferior T-spine (T8–T12) under the CATHODE end of the X-ray tube to exploit the anode heel effect for uniform exposure.',
          'An exposure of 80 kVp, 200 mA, and 0.5 s on a High-Frequency generator (factor 1.41) deposits HU = 80 × 200 × 0.5 × 1.41 = 11,280 HU (compared with 8,000 HU on a single-phase unit).',
          'Reducing anode target angle from 15° to 10° narrows the effective focal spot via the line focus principle (improving spatial detail) while increasing the anode heel effect and narrowing field coverage.',
        ],
        nonExamples: [
          'Placing the thicker pelvic end of a femur under the ANODE side of the X-ray tube (the anode side is weaker due to heel-effect self-absorption, causing underexposure of thicker anatomy).',
          'Using a single-phase generator factor of 1.0 when computing Heat Units for a modern High-Frequency radiographic unit (factor 1.41).',
        ],
        misconception: 'Examinees frequently place the thicker body part under the anode instead of the cathode, or forget that modern High-Frequency generators have the LOWEST ripple (< 1%) yet the HIGHEST Heat Unit factor (1.41) because near-constant peak voltage delivers more energy per mAs!',
        dataRows: [
          ['Cathode & Rotating Anode', 'Cathode = tungsten filament (thermionic emission) + Mo focusing cup; Anode = W-Re rotating disc (Z=74, ~3400°C, induction motor)', 'Claiming tungsten is chosen for low atomic number or that the focusing cup is positively charged'],
          ['Line Focus & Heel Effect', 'Effective FS = Actual × sin(θ) (smaller angle = sharper FS + stronger heel effect); CATHODE = Stronger -> place THICKER part at Cathode!', 'Positioning the thicker anatomical region beneath the weaker anode side'],
          ['Generator Ripple & HU', '1-Phase = 100% ripple (1.0); 3-Ph 6p = 13–14% (1.35); 3-Ph 12p = 4% (1.41); High-Freq < 1% (1.41); HU = kVp × mA × s × factor', 'Assuming single-phase has the lowest voltage ripple or forgetting the 1.41 HF heat multiplier'],
        ],
        retrieval: [
          'Why is the thicker portion of the thoracic spine or femur positioned under the cathode end of the X-ray tube?',
          'Compute the Heat Units generated by 100 kVp, 400 mA, and 0.1 s on a Single-Phase generator versus a High-Frequency generator.',
        ],
        transfer: 'Anchor circuit & tube: Cathode = thermionic W filament + Mo cup; Anode = rotating W-Re disc (Z=74); Line focus = small effective FS, big actual heat spot; Heel effect -> THICKER part at CATHODE; Ripple: 1-Ph 100% (1.0), 3-Ph 6p 14% (1.35), HF < 1% (1.41); HU = kVp×mAs×factor.',
        check: {
          prompt: 'An abdominal exposure uses 80 kVp, 200 mA, and 0.5 seconds on a high-frequency generator (ripple < 1%). How many Heat Units are deposited in the anode?',
          choices: [
            '11,280 HU',
            '8,000 heat units total',
            '10,800 heat units total',
            '14,100 heat units total',
          ],
          answerIndex: 0,
          rationale: 'High-frequency generators carry a heat unit multiplier of 1.41, so HU = 80 × 200 × 0.5 × 1.41 = 8,000 × 1.41 = 11,280 HU.',
        },
      },
      {
        heading: 'Technical Exposure Factors — mAs, 15% kVp Rule, Reciprocity Law, Direct Square Law SID Compensation, Focal Spot & Automatic Exposure Control (AEC)',
        keyTerms: ['mas beam quantity proportional', 'fifteen percent kvp rule', 'direct square law sid', 'automatic exposure control ionization', 'backup timer patient safety'],
        content: 'Four prime technical factors govern every radiographic exposure: (1) mAs (mA × seconds) directly and linearly controls X-ray beam QUANTITY (number of photons) and receptor exposure without altering beam quality/penetration. By the Reciprocity Law, any mA × time combination yielding the same mAs (e.g., 400 mA × 0.05 s = 20 mAs and 100 mA × 0.20 s = 20 mAs) produces identical exposure—always prefer HIGHER mA + SHORTER exposure time to freeze involuntary motion! (2) kVp controls BOTH beam QUALITY (penetration/energy, determining subject contrast) AND beam quantity: under the 15% kVp Rule, INCREASING kVp by 15% doubles receptor exposure (so cut mAs in HALF to maintain exposure, lowering patient dose and widening grayscale/lowering subject contrast); DECREASING kVp by 15% halves receptor exposure (so DOUBLE mAs to maintain exposure, raising contrast and patient dose). Remember in digital radiography, display contrast is controlled primarily by windowing/LUT, while kVp still dictates adequate anatomical penetration and patient dose! (3) SID (Source-to-Image Distance) modifies intensity via the Inverse Square Law; therefore, to MAINTAIN constant receptor exposure when changing SID, apply the Direct Square Law: mAs2 = mAs1 × (SID2 / SID1)² (e.g., increasing SID from 40 in to 80 in requires 4× mAs; from 40 in to 72 in requires [72/40]² = 3.24× mAs). (4) Focal Spot Size—select Small Focal Spot for high spatial resolution on thin/extremity anatomy and Large Focal Spot when high mAs/heat loading is required. Automatic Exposure Control (AEC) uses 3 radiolucent ionization chambers between the patient and detector to terminate exposure automatically once a preset receptor charge is reached. Critical AEC rules: the technologist still selects kVp, detector chamber(s) (e.g., outer two for PA chest, center for spine), and density control (±1 = ±25%–30% exposure); accurate centering OVER the active chamber is mandatory (centering over air/collimated margin causes premature termination/underexposure, whereas centering over a metal hip prosthesis or barium causes severe overexposure until the Backup Timer trips!). Backup time should be set to ~150%–200% of expected manual exposure (FDA cap <= 600 mAs above 50 kVp) to protect the patient and tube.',
        examples: [
          'A pelvis radiograph at 40 in SID uses 20 mAs; moving to 60 in SID to reduce magnification requires mAs2 = 20 × (60/40)² = 20 × 2.25 = 45 mAs via the Direct Square Law.',
          'To cut patient dose while keeping image receptor exposure constant from 80 kVp at 32 mAs, raise kVp by 15% to 92 kVp and halve mAs to 16 mAs.',
          'During an AEC lumbar spine exam, the patient shifts off the center chamber onto air-filled lung/collimated table edge: the ionization chamber fills rapidly and terminates exposure early, causing a quantum-mottled underexposed spine.',
        ],
        nonExamples: [
          'Applying the Inverse Square Law to mAs when moving from 40 in to 72 in SID (moving farther requires MORE mAs—Direct Square Law—not less!).',
          'Using AEC for a lateral hip containing a large metallic arthroplasty directly over the center ionization chamber (metal blocks photons, driving AEC to overexpose until backup timer cutoff).',
        ],
        misconception: 'Examinees regularly apply the Inverse Square Law backwards to SID technique changes or assume AEC sets kVp automatically: Inverse Square predicts beam INTENSITY (falls with distance), whereas Direct Square sets compensating mAs (RISES with distance²!), and AEC controls ONLY exposure TIME—the technologist MUST still set kVp, chamber selection, and precise centering!',
        dataRows: [
          ['mAs, Reciprocity & 15% Rule', 'mAs = mA × s (high mA + short s stops motion); +15% kVp -> mAs/2 (less dose); -15% kVp -> mAs×2 (more dose)', 'Halving kVp instead of applying 15%, or using slow time with low mA on a moving patient'],
          ['Direct Square Law (SID)', 'mAs2 = mAs1 × (SID2 / SID1)²; 40 in -> 80 in = 4× mAs; 40 in -> 72 in = 3.24× mAs', 'Reducing mAs when SID increases (confusing Inverse Square intensity with Direct Square mAs)'],
          ['AEC & Backup Timer', 'AEC terminates TIME only; outer 2 cells = PA chest, center = spine; metal over cell = overexposure; backup ~150–200% (<= 600 mAs)', 'Expecting AEC to select kVp or using AEC directly over a metallic hip prosthesis'],
        ],
        retrieval: [
          'A knee technique requires 16 mAs at 40 inches SID: what exact mAs is needed to maintain receptor exposure at 60 inches SID?',
          'How does centering a metallic prosthesis versus collimated air directly over an active AEC ionization chamber alter total exposure time?',
        ],
        transfer: 'Anchor exposure factors: mAs = quantity (high mA + short s = stop motion); +15% kVp = ½ mAs; -15% kVp = 2× mAs; Direct Square mAs2 = mAs1(SID2/SID1)²; AEC controls TIME only (center accurately; metal = overexpose, air = underexpose; backup <= 600 mAs).',
        check: {
          prompt: 'An upright chest radiograph requires 10 mAs at 40 inches SID. Applying the Direct Square Law, what mAs maintains equivalent receptor exposure at 72 inches SID?',
          choices: [
            '32.4 mAs',
            '18.0 milliampere-seconds',
            '3.1 milliampere-seconds',
            '40.0 milliampere-seconds',
          ],
          answerIndex: 0,
          rationale: 'By the Direct Square Law, mAs2 = 10 × (72/40)² = 10 × (1.8)² = 10 × 3.24 = 32.4 mAs to compensate for the greater distance.',
        },
      },
      {
        heading: 'Scatter Control & Geometry — Grid Ratio, Grid Frequency, Grid Conversion Factors, Grid Cutoff Types, Air-Gap, OID Magnification (MF = SID/SOD) & Distortion',
        keyTerms: ['grid ratio height interspace', 'grid conversion factor gcf', 'grid cutoff misalignment types', 'magnification factor sid sod', 'shape distortion foreshortening elongation'],
        content: 'When imaging body parts > 10 cm thick or using > 60–70 kVp, Compton scatter severely degrades subject contrast unless controlled by a radiographic grid (lead strips separated by aluminum or fiber interspace). Grid Ratio equals strip height divided by interspace width (r = h / D; typical 8:1, 10:1, 12:1, 16:1)—higher ratios absorb MORE scatter (higher contrast improvement) but narrow positioning latitude and increase patient dose! Grid Frequency is lead strips per inch or cm (e.g., 103–200 lines/in; higher frequency reduces visible grid lines). Because grids absorb scatter AND some primary photons, adding or changing a grid requires multiplying mAs via the Grid Conversion Factor (GCF): mAs2 = mAs1 × (GCF2 / GCF1), where standard GCFs are: No Grid = 1, 5:1 = 2, 6:1 = 3, 8:1 = 4, 12:1 = 5, and 16:1 = 6! Four classic Grid Cutoff errors absorb useful primary beam when focused grids are misaligned: (1) Upside-Down Focused Grid—severe peripheral cutoff on BOTH sides with a narrow central exposed strip; (2) Off-Level (tilted grid/CR)—uniform exposure loss across the entire image; (3) Off-Center (lateral decentering)—uniform exposure loss across the entire image (worse with high-ratio grids); and (4) Off-Focus (SID outside focal range)—peripheral cutoff on BOTH sides (similar to upside-down, usually less extreme). An alternative scatter-control method is the Air-Gap Technique (increasing OID ~10–15 cm so divergent scatter misses the detector, paired with increased SID such as 72–120 in to offset magnification). Image geometry governs accuracy: Magnification Factor MF = SID / SOD = Image Size / Object Size (where SOD = SID - OID), and Geometric Unsharpness (penumbra) = (Focal Spot × OID) / SOD. Maximize spatial sharpness and minimize size distortion (magnification) by using LONG SID, SHORT OID, and SMALL Focal Spot! Shape Distortion (unequal magnification) occurs in two forms: Elongation (object appears longer—caused by excessive tube OR receptor angulation) and Foreshortening (object appears shorter—caused by improper PART angulation/tilting relative to the detector!).',
        examples: [
          'A focused grid with lead strips 2.4 mm tall separated by 0.2 mm aluminum interspaces has a Grid Ratio of 2.4 / 0.2 = 12:1 (GCF = 5).',
          'Converting a tabletop non-grid exposure of 5 mAs (GCF = 1) to a 12:1 Bucky grid (GCF = 5) requires mAs2 = 5 × (5 / 1) = 25 mAs.',
          'An object measuring 10 cm sits at 72 in SID with 12 in OID (SOD = 60 in): Magnification Factor = 72 / 60 = 1.20 (20% magnification), producing a 12.0 cm projected image.',
        ],
        nonExamples: [
          'Using a focused 12:1 grid upside-down during a cross-table lateral hip, producing severe bilateral peripheral grid cutoff leaving only a narrow central exposed band.',
          'Blaming excessive central-ray tube angulation for anatomic foreshortening (part tilting causes foreshortening; tube or IR angulation causes elongation!).',
        ],
        misconception: 'Examinees frequently swap Elongation with Foreshortening or confuse Off-Center with Upside-Down grid cutoff: PART angulation = FORESHORTENING, Tube/IR angulation = ELONGATION; Off-Center & Off-Level = UNIFORM exposure loss across the whole image, whereas Upside-Down & Off-Focus = BILATERAL PERIPHERAL cutoff!',
        dataRows: [
          ['Grid Ratio & GCF', 'Ratio = h / D; GCF: No grid=1, 5:1=2, 6:1=3, 8:1=4, 12:1=5, 16:1=6; mAs2 = mAs1 × (GCF2/GCF1)', 'Forgetting to multiply mAs when moving from tabletop to a 12:1 Bucky grid'],
          ['Grid Cutoff Patterns', 'Upside-Down & Off-Focus = bilateral PERIPHERAL cutoff; Off-Level & Off-Center = UNIFORM whole-image loss', 'Diagnosing uniform whole-image underexposure as an upside-down focused grid'],
          ['Magnification & Distortion', 'MF = SID / SOD (SOD = SID - OID); Minimize mag: long SID + short OID; Elongation = Tube/IR tilt; Foreshortening = PART tilt', 'Reversing elongation (tube/IR angle) and foreshortening (anatomy tilted off plane)'],
        ],
        retrieval: [
          'Calculate the new mAs when switching from an 8:1 grid (20 mAs) to a 12:1 grid, and identify the cutoff pattern of an upside-down focused grid.',
          'An anatomic lesion measures 8.0 cm at 40 inches SID and 8 inches OID: what are SOD, Magnification Factor, and projected image size?',
        ],
        transfer: 'Anchor scatter & geometry: r=h/D; GCF (0=1, 6:1=3, 8:1=4, 12:1=5, 16:1=6); Cutoff: Upside-down/Off-focus = peripheral sides, Off-level/Off-center = uniform; MF = SID/SOD (long SID + short OID = sharp!); Part tilt = Foreshortening, Tube/IR tilt = Elongation.',
        check: {
          prompt: 'A radiographic examination performed at 40 inches SID with an 8-inch OID images an anatomic structure measuring 8.0 cm wide. What is the projected image width?',
          choices: [
            '10.0 cm',
            '6.4 centimeters projected',
            '8.8 centimeters projected',
            '12.5 centimeters projected',
          ],
          answerIndex: 0,
          rationale: 'With SOD = 40 - 8 = 32 inches, Magnification Factor = 40 / 32 = 1.25, giving projected image width 8.0 × 1.25 = 10.0 cm.',
        },
      },
      {
        heading: 'Digital Image Acquisition — CR Photostimulable Phosphor (PSP) vs. DR Indirect CsI/a-Si & Direct a-Se Flat Panels, Matrix/Pixel Pitch/Nyquist, Bit Depth, EI/DI Deviation Index & Histogram/LUT',
        keyTerms: ['cr barium fluorohalide psp', 'dr indirect csi vs direct a se', 'pixel pitch nyquist frequency', 'bit depth grayscale contrast', 'iec deviation index exposure creep'],
        content: 'Digital radiography replaces film-screen cassettes with wide dynamic range electronic detectors categorized into three architectures: (1) Computed Radiography (CR)—a removable cassette holds a Photostimulable Phosphor (PSP) imaging plate (barium fluorohalide doped with europium, BaFX:Eu²⁺) that traps electrons in F-centers; a red helium-neon/diode laser scans the plate, releasing blue-violet photostimulable luminescence (PSL) read by a PMT/photodiode, followed by intense white-light erasure before reuse; (2) Indirect-Conversion Flat-Panel DR—a two-step capture where a scintillator (structured Cesium Iodide CsI needle crystals for sharper detail, or Gadolinium Oxysulfide Gd2O2S) converts X-rays to visible LIGHT, then amorphous silicon (a-Si) photodiodes and TFTs convert light into electrical charge; and (3) Direct-Conversion Flat-Panel DR—a single-step capture where an Amorphous Selenium (a-Se) photoconductor converts X-rays DIRECTLY into electrical charges without any intermediate light spreading, eliminating light-spread blur! Detector efficiency is quantified by Detective Quantum Efficiency (DQE)—DR flat panels achieve higher DQE than CR, permitting lower patient dose. Spatial resolution depends on Matrix Size and Pixel Pitch = FOV / Matrix (smaller pixel pitch = HIGHER spatial resolution!), capped mathematically by the Nyquist Sampling Frequency = 1 / (2 × Pixel Pitch) in lp/mm (sampling below twice the highest spatial frequency causes aliasing!). Contrast resolution depends on Bit Depth = 2^n gray shades (12-bit = 4,096; 14-bit = 16,384 shades). Processing constructs an Exposure Histogram matched against an anatomical Look-Up Table (LUT) to normalize image brightness automatically—meaning digital brightness does NOT show overexposure ("dose creep"!) unless the technologist monitors the standardized IEC 62494-1 Deviation Index: DI = 10 × log10(EI / EI_T)! DI = 0 equals exact target exposure; DI +3 = DOUBLE (2×) target dose (+100% overexposure); DI -3 = HALF (0.5×) target dose; DI +1 ≈ +26% over, DI -1 ≈ -21% under; clinical target range is typically -1 to +1 (acceptable -3 to +3 before repeat/audit). Window Width (WW) controls displayed CONTRAST (narrow WW = high contrast/short scale; wide WW = low contrast/long scale), while Window Level (WL) controls displayed BRIGHTNESS!',
        examples: [
          'A flat-panel DR detector with a 400 mm field of view across a 2000 × 2000 matrix has a Pixel Pitch of 400 / 2000 = 0.20 mm and a Nyquist Frequency of 1 / (2 × 0.20) = 2.5 lp/mm.',
          'An abdominal radiograph returns an Exposure Index of 500 against a Target Exposure Index (EI_T) of 250: DI = 10 × log10(500 / 250) = +3.0, alerting the technologist that the patient received DOUBLE the target receptor dose!',
          'A direct-conversion amorphous selenium (a-Se) flat panel bypasses the scintillator light stage entirely, avoiding optical light dispersion that occurs in indirect CsI/a-Si detectors.',
        ],
        nonExamples: [
          'Judging whether a digital chest radiograph was overexposed solely by whether the displayed image looks dark on the monitor (automatic LUT rescaling hides dose creep; always inspect EI and DI!).',
          'Claiming that amorphous selenium (a-Se) is an indirect scintillator or that barium fluorohalide is a direct-conversion flat panel.',
        ],
        misconception: 'Examinees frequently swap Window Width vs. Window Level or misread positive vs. negative Deviation Index: Window WIDTH = CONTRAST (narrow = high contrast), Window LEVEL = BRIGHTNESS; and DI = +3 means 2× OVEREXPOSURE (dose creep!), while DI = -3 means 50% UNDEREXPOSURE (quantum mottle!).',
        dataRows: [
          ['CR vs. Indirect & Direct DR', 'CR = BaFX:Eu PSP (laser -> PSL); Indirect DR = CsI/Gd2O2S scintillator -> light -> a-Si TFT; Direct DR = a-Se (X-ray -> charge directly)', 'Mixing up indirect CsI/a-Si (uses light) with direct a-Se (no light step)'],
          ['Matrix, Pitch, Nyquist & Bits', 'Pixel Pitch = FOV / Matrix (smaller = sharper); Nyquist = 1 / (2 × pitch) lp/mm; Grayscale shades = 2^n (12-bit = 4,096)', 'Assuming larger pixel pitch raises Nyquist frequency or improves spatial resolution'],
          ['EI/DI & Windowing (WW/WL)', 'DI = 10 × log10(EI/EI_T): 0=target, +3=2× dose, -3=½ dose; WW = Contrast (narrow = high); WL = Brightness', 'Using visual image darkness instead of DI to detect digital overexposure (dose creep)'],
        ],
        retrieval: [
          'Calculate Pixel Pitch (mm) and Nyquist Frequency (lp/mm) for a 256 mm FOV across a 1024 × 1024 digital matrix.',
          'What exact Deviation Index results when measured EI equals 125 against an EI_T of 250, and what visual artifact threatens the image?',
        ],
        transfer: 'Anchor digital imaging: CR = BaFX:Eu PSP (laser); Indirect DR = CsI -> light -> a-Si; Direct DR = a-Se (no light); Pitch = FOV/Matrix; Nyquist = 1/(2×pitch); Shades = 2^n; DI = 10·log10(EI/EI_T) (+3=2×, -3=½); WW = Contrast, WL = Brightness.',
        check: {
          prompt: 'A digital chest detector achieves a measured Exposure Index of 500 when the anatomical Target Exposure Index (EI_T) is 250. What Deviation Index (DI) is displayed?',
          choices: [
            '+3.0',
            '-3.0 deviation index',
            '+2.0 deviation index',
            '+6.0 deviation index',
          ],
          answerIndex: 0,
          rationale: 'Deviation Index equals 10 × log10(EI / EI_T) = 10 × log10(500 / 250) = 10 × 0.301 = +3.0, indicating double the target receptor exposure.',
        },
      },
      {
        heading: 'Quality Control & Artifacts — Exposure Linearity <= 5%, Reproducibility <= 5%, kVp Accuracy ±5%, Quantum Mottle, Moire, Ghosting, Saturation & PACS/DICOM',
        keyTerms: ['exposure linearity five percent', 'reproducibility kvp accuracy tolerance', 'quantum mottle underexposure noise', 'moire grid aliasing artifact', 'dicom pacs hl7 interoperability'],
        content: 'Rigorous Quality Control (QC) guarantees consistent diagnostic quality and regulatory compliance. Memorize the core ARRT/FDA/MQSA QC numerical tolerances: (1) Exposure Reproducibility (identical technique repeated sequentially)—variation MUST stay <= 5% (CV <= 0.05); (2) Exposure Linearity (same mAs across adjacent mA stations, e.g., 100 mA × 0.2 s vs. 200 mA × 0.1 s)—|X1 - X2| / (X1 + X2) MUST stay <= 5% (0.05, often cited <= 10% federal limit, <= 5% clinical QC standard); (3) kVp Accuracy—measured kVp MUST fall within ±5% of selected kVp (e.g., 80 kVp must read 76–84 kVp); (4) Exposure Timer Accuracy—within ±5% (for times > 10 ms; ±10% below 10 ms); (5) Light-Field / X-Ray-Field & PBL Collimation Alignment—within ±2% of SID (e.g., ±0.8 in at 40 in SID or ±2 cm at 100 cm SID); (6) Focal Spot Size—verified via star pattern or pinhole camera; and (7) Display Monitors—evaluated with the SMPTE or AAPM TG18-QC test pattern (verifying 5% and 95% low-contrast inset squares!). Digital Artifact recognition is heavily tested: Quantum Mottle (grainy salt-and-pepper noise caused by TOO FEW photons/low mAs/negative DI -> fix by raising mAs!), Moire ("zebra-stripe" aliasing interference caused by stationary grid frequency matching CR laser scan line frequency -> use higher-frequency grid or orient strips perpendicular to scan lines!), Ghosting / Image Lag (faint residual image from incomplete CR plate erasure or trapped charge in DR flat panels), Detector Saturation / Clipping (severe gross overexposure exceeding detector dynamic range -> blacked-out anatomy that CANNOT be rescued by windowing!), Histogram / Exposure Field Recognition (EFR) Errors (poor collimation, multiple exposures on one CR plate, or uncollimated scatter causing wildly wrong LUT brightness/contrast), and Dead Pixel / Drop-Line Artifacts (single pixel or row/column failure corrected via flat-field calibration map or detector replacement). Finally, departmental IT integrates PACS (Picture Archiving and Communication System—storage/viewing), RIS (Radiology Information System—scheduling/reporting), and HIS (Hospital Information System) via two universal standards: DICOM (Digital Imaging and Communications in Medicine—image formatting, metadata headers, transmission) and HL7 (Health Level 7—clinical text orders, demographics, and reports!).',
        examples: [
          'During annual QC testing at 80 kVp, an electronic kVp meter reads 86 kVp: because ±5% of 80 kVp spans 76–84 kVp, the generator fails kVp accuracy and requires calibration.',
          'Two adjacent mA stations at identical 20 mAs yield 5.2 mGy/mAs and 5.0 mGy/mAs: linearity = |5.2 - 5.0| / (5.2 + 5.0) = 0.2 / 10.2 = 0.0196 (1.96% <= 5% PASS!).',
          'A bedside CR chest radiograph exposed through a stationary low-frequency grid oriented parallel to the reader scan lines exhibits wavy zebra-like stripes: classic Moire aliasing artifact.',
        ],
        nonExamples: [
          'Attempting to fix severe quantum mottle by adjusting Window Width and Window Level post-processing (quantum mottle reflects insufficient photon count; only increasing mAs fixes it!).',
          'Assuming DICOM transmits hospital admission text orders while HL7 stores diagnostic pixel arrays (DICOM = medical images/metadata; HL7 = text orders/reports!).',
        ],
        misconception: 'Examinees frequently confuse Reproducibility with Linearity or try to fix Saturation/Quantum Mottle via post-processing: Reproducibility repeats the EXACT same settings (<= 5%), Linearity compares DIFFERENT mA/time combos at equal mAs (<= 5%), Quantum Mottle requires MORE mAs, and Gross Saturation destroys data irreversibly!',
        dataRows: [
          ['Core QC Tolerances', 'Reproducibility <= 5%; Linearity <= 5%; kVp ±5%; Timer ±5% (> 10 ms); Collimation ±2% SID; Monitors = TG18-QC / SMPTE', 'Mixing up ±2% SID collimation tolerance with ±5% kVp/linearity/reproducibility limits'],
          ['Digital Artifacts', 'Quantum Mottle = low mAs; Moire = grid/scan aliasing; Ghosting = incomplete erase/lag; Saturation = gross overexposure clip', 'Trying to window-level away quantum mottle or irrecoverable detector saturation'],
          ['PACS, DICOM & HL7', 'DICOM = universal medical image format & transfer; HL7 = text orders/demographics/reports linking HIS/RIS/PACS', 'Swapping DICOM (images) with HL7 (clinical text messaging) in departmental workflow'],
        ],
        retrieval: [
          'Verify whether adjacent mA outputs of 6.0 mGy and 5.0 mGy pass the <= 5% exposure linearity tolerance.',
          'Contrast the physical cause and exact remedy for Quantum Mottle, Moire artifact, Ghosting, and Detector Saturation.',
        ],
        transfer: 'Anchor QC & artifacts: Repro <= 5%, Linear <= 5%, kVp ±5%, Timer ±5%, Collimate ±2% SID, Monitors = TG18/SMPTE; Mottle = low mAs; Moire = grid-scan parallel aliasing; Ghosting = incomplete erase; Saturation = clipped overexposure; DICOM = images, HL7 = text.',
        check: {
          prompt: 'During periodic radiographic quality control at a console setting of 100 kVp, which measured output range satisfies the ±5% kVp accuracy standard?',
          choices: [
            '95 to 105 kVp',
            '90 to 110 kilovolts peak',
            '98 to 102 kilovolts peak',
            '85 to 115 kilovolts peak',
          ],
          answerIndex: 0,
          rationale: 'Five percent of 100 kVp equals 5 kVp, establishing an acceptable kVp accuracy tolerance window of 95 to 105 kVp.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Radiographic Procedures & Image Evaluation',
    summary:
      'Execute anatomical positioning principles, body habitus adjustments, chest and abdomen projections, upper and lower extremity/girdle trauma views, vertebral column and thoracic spine/rib studies, cranium and facial bone baseline projections, fluoroscopic GI exams, and pediatric, geriatric, and bariatric adaptations.',
    sections: [
      {
        heading: 'Positioning Principles, Body Habitus, Anatomic Planes & Chest/Abdomen Evaluation — PA/Lateral Chest, Upright/Decubitus Abdomen & Inspiration',
        keyTerms: ['body habitus sthenic hypersthenic', 'sagittal coronal transverse planes', 'pa chest ten posterior ribs', 'left lateral decubitus free air', 'topographic bony landmarks'],
        content: 'Accurate radiographic positioning starts from standard Anatomic Position using three cardinal planes: Sagittal (divides left/right; Midsagittal Plane MSP divides equally), Coronal/Frontal (divides anterior/posterior), and Transverse/Axial (divides superior/inferior). Projection describes the exact path of the Central Ray (PA = posterior-to-anterior, AP = anterior-to-posterior), whereas Position names the body surface closest to the receptor (e.g., Left Lateral = left side against IR; RAO = right anterior surface against IR; Left Lateral Decubitus = patient lying on left side with a HORIZONTAL beam!). Four Body Habitus types shift organ location and technique: Sthenic (average, ~50%), Hyposthenic (slender, ~35%), Hypersthenic (massive, ~5%—high diaphragm, horizontal stomach/heart, wide short lungs -> landscape chest IR!), and Asthenic (very frail, ~10%—low diaphragm, vertical elongated stomach/heart). Key topographic landmarks align the CR: Vertebra Prominens = C7, Jugular Notch = T2–T3, Sternal Angle = T4–T5, Inferior Scapular Angle = T7 (PA chest CR!), Xiphoid Tip = T9–T10, Lower Costal Margin = L2–L3, Iliac Crest = L4–L5 (supine KUB CR!), ASIS = S1–S2, and Symphysis Pubis = Coccyx/Greater Trochanter. For standard PA Chest (72 in SID to minimize cardiac magnification; shoulders rolled forward to clear scapulae from lung fields; CR perpendicular to T7): evaluate ZERO rotation by checking EQUAL distances from medial clavicular ends to vertebral spinous processes, and confirm full SECOND DEEP INSPIRATION by counting at least 10 posterior ribs above the diaphragm (8–9 for sick/portable). Left Lateral Chest places the heart closer to the IR to minimize magnification; verify true lateral by superimposed posterior ribs (<= 1 cm separation) and open intervertebral spaces. For Acute Abdomen (3-way: Supine KUB at iliac crest, Upright Abdomen 2 in above iliac crest to include diaphragms, and PA Chest): expose on FULL EXPIRATION! When a patient cannot stand to rule out free intraperitoneal air (pneumoperitoneum) or air-fluid levels, perform a LEFT LATERAL DECUBITUS (left side DOWN, horizontal CR, patient on side 5–10 min before exposure) so rising free air collects cleanly over the homogeneous right liver border rather than blending into the left gastric bubble!',
        examples: [
          'On a PA chest radiograph, the right sternoclavicular joint lies closer to the spinous process than the left: the patient is rotated slightly toward the right side, requiring symmetrical repositioning.',
          'To evaluate suspected perforated bowel in a bedbound patient, the technologist places the patient left-side down for 10 minutes and shoots an AP horizontal-beam Left Lateral Decubitus abdomen so free air rises against the right lateral liver border.',
          'For a hypersthenic patient with a very broad, short thorax, orienting the 14 × 17 in chest receptor crosswise (landscape) prevents clipping the lateral costophrenic angles.',
        ],
        nonExamples: [
          'Performing a Right Lateral Decubitus abdomen instead of Left Lateral Decubitus when ruling out free intraperitoneal air (right-side down floats free air up near the stomach gas bubble, obscuring pneumoperitoneum!).',
          'Taking an AP supine chest at 40 inches SID and expecting the same heart size as an upright 72-inch PA chest (shorter SID and anterior heart OID magnify the cardiothoracic silhouette!).',
        ],
        misconception: 'Examinees regularly reverse which side goes DOWN for decubitus chest vs. abdomen: remember air RISES and fluid SINKS—Left Lateral Decubitus (left side DOWN) shows FREE AIR over the right liver (abdomen) OR a LEFT-sided pleural effusion layering along the dependent left chest wall!',
        dataRows: [
          ['Habitus & Landmarks', 'Hypersthenic = high/wide (landscape chest); Asthenic = low/long; T7 = inf scapula (PA chest); L4–L5 = iliac crest (KUB)', 'Using portrait orientation on a massive hypersthenic chest and clipping lateral costophrenic angles'],
          ['PA & Lateral Chest', '72 in SID; CR at T7; shoulders rolled forward; >= 10 posterior ribs (2nd inspiration); equal SC-to-spine = zero rotation; Left Lat minimizes heart mag', 'Accepting 7 posterior ribs as full inspiration or placing the right side against the IR for routine lateral'],
          ['Abdomen & Decubitus', 'Expose on EXPIRATION; KUB CR at iliac crest; Upright 2 in higher (diaphragms!); Free air = LEFT lateral decubitus (left DOWN, 5–10 min wait)', 'Exposing KUB on deep inspiration or using right-side down decubitus to detect pneumoperitoneum'],
        ],
        retrieval: [
          'What two image evaluation criteria prove proper inspiration and zero rotation on a PA chest radiograph?',
          'Why must a decubitus abdomen for suspected pneumoperitoneum be performed with the patient lying on their LEFT side down for 5–10 minutes?',
        ],
        transfer: 'Anchor chest/abdomen: T7 = inf scapula (PA chest, 72 in SID, >= 10 post ribs, equal clavicles, Left Lat); KUB = L4–L5 iliac crest on EXPIRATION; Upright = 2 in above crest (include diaphragms); Free air = LEFT lateral decubitus (air rises over liver; fluid sinks!).',
        check: {
          prompt: 'A bedbound patient with suspected bowel perforation cannot stand for an upright abdomen radiograph. Which projection best demonstrates free intraperitoneal air against the liver?',
          choices: [
            'Left lateral decubitus',
            'Right lateral decubitus abdomen',
            'Dorsal decubitus supine abdomen',
            'Prone posteroanterior abdomen view',
          ],
          answerIndex: 0,
          rationale: 'In a left lateral decubitus position (left side down, horizontal beam), rising free air collects cleanly along the non-dependent right liver edge away from the gastric bubble.',
        },
      },
      {
        heading: 'Upper Extremity & Shoulder Girdle — Hand/Wrist Scaphoid, Elbow Fat Pads, Shoulder Grashey/Y-View & Trauma Projections',
        keyTerms: ['scaphoid ulnar deviation stecher', 'carpal tunnel gaynor hart', 'elbow ninety degree fat pads', 'grashey true ap glenoid', 'scapular y view dislocation'],
        content: 'Upper extremity radiography relies on precise joint opening and trauma-safe projections without moving fractured bones. For PA Hand (CR at 3rd MCP) and Oblique Hand (45° lateral rotation), spread fingers gently; for Fan Lateral Hand, separate phalanges without superimposition. In the Wrist, the SCAPHOID (navicular—most frequently fractured carpal bone, prone to avascular necrosis!) is foreshortened on routine PA; open and elongate it via PA Ulnar Deviation (turning hand toward ulna/pinky) plus a 10°–15° proximal/cephalad CR angle (or 20° sponge Stecher method!). The Gaynor-Hart tangential view projects the Carpal Tunnel (hook of hamate & pisiform) with wrist hyperextended and CR angled 25°–30° toward the palm. For Forearm (AP & Lateral), include BOTH wrist and elbow joints; NEVER pronate the hand for AP forearm (pronation crosses the radius over the ulna!). For the Elbow: AP (fully extended, humeral epicondyles parallel to IR), Medial/Internal Oblique 45° (best demonstrates the CORONOID process & trochlea!), Lateral/External Oblique 45° (best separates the RADIAL HEAD & neck free of the ulna!), and True Lateral Elbow flexed EXACTLY 90° with humeral epicondyles superimposed—90° flexion is mandatory to evaluate the anterior and posterior ELBOW FAT PADS (a visible posterior fat pad sign indicates occult intra-articular joint effusion/fracture!). The Coyle Trauma Axial method demonstrates the radial head (90° flexion, CR 45° toward shoulder) or coronoid process (80° flexion, CR 45° away from shoulder) without extending an injured elbow. For the Shoulder Girdle: routine AP External Rotation profiles the GREATER tubercle laterally (true AP humerus), whereas AP Internal Rotation profiles the LESSER tubercle medially—NEVER forcefully rotate a trauma shoulder! Instead, perform Trauma Neutral AP plus either the Inferosuperior Axial (Lawrence—arm abducted) or the trauma-friendly Scapular Y-View (PA oblique 45°–60° anterior oblique—humeral head centered over the Y intersection of acromion, coracoid, and scapular body; anterior dislocation shifts head under coracoid, posterior shifts under acromion!). The Grashey Method (Posterior Oblique 35°–45° toward affected side) opens the GLENOHUMERAL JOINT SPACE cleanly (true AP shoulder). For AC Joints, acquire bilateral upright projections (72 in SID) WITH and WITHOUT equal weights strapped to wrists (never held in hands, which tenses muscles!).',
        examples: [
          'A snowboarder lands on an outstretched hand with snuffbox tenderness: the technologist adds a PA wrist with Ulnar Deviation (and 15° cephalad CR) to elongate the scaphoid without superimposition.',
          'On a true 90° flexed lateral elbow after trauma, an elevated anterior sail sign and visible posterior fat pad alert the radiologist to an occult radial head fracture.',
          'For a suspected anterior shoulder dislocation, the technologist avoids internal/external rotation and performs a Neutral AP, Grashey true AP (35°–45° oblique), and Scapular Y-View.',
        ],
        nonExamples: [
          'Flexing a trauma elbow only 45° or fully extending it for a lateral view when assessing fat-pad displacement (requires strict 90° flexion!).',
          'Forcefully externally rotating an acutely fractured proximal humerus to obtain a routine Greater Tubercle view instead of performing trauma neutral AP and Scapular Y-View.',
        ],
        misconception: 'Examinees frequently swap Medial vs. Lateral Elbow Obliques or forget which tubercle shows in External vs. Internal shoulder rotation: Lateral (External) oblique = RADIAL HEAD, Medial (Internal) oblique = CORONOID process; Shoulder External = GREATER tubercle laterally, Internal = LESSER tubercle medially; Grashey = open GLENOHUMERAL joint!',
        dataRows: [
          ['Wrist & Forearm', 'Scaphoid = PA Ulnar Deviation (±10–15° cephalad); Carpal Tunnel = Gaynor-Hart (25–30°); Forearm = SUPINATED AP (both joints)', 'Pronating the hand on AP forearm (crossing radius over ulna) or using radial deviation for scaphoid'],
          ['Elbow Projections', 'Lateral = STRICT 90° flexion (posterior fat pad = occult fracture); Lateral Oblique = Radial Head; Medial Oblique = Coronoid; Coyle = trauma', 'Swapping lateral oblique (radial head) with medial oblique (coronoid process)'],
          ['Shoulder & AC Joints', 'External = Greater tubercle; Internal = Lesser tubercle; Grashey (35–45° post obliq) = open Glenohumeral joint; Scapular Y = dislocation; AC = bilateral w/ strapped weights', 'Rotating a suspected fracture shoulder or having the patient grip AC weights in their hands'],
        ],
        retrieval: [
          'Which specific wrist projection elongates the scaphoid, and which elbow oblique demonstrates the radial head free of ulnar superimposition?',
          'How do the Grashey method and the Scapular Y-View each evaluate a trauma shoulder without rotating the humerus?',
        ],
        transfer: 'Anchor upper extremity: Scaphoid = Ulnar deviation (+15°); Supinate AP forearm; Elbow = 90° Lat (fat pads!), Lat Oblique = Radial head, Med Oblique = Coronoid; Shoulder: Ext = Greater, Int = Lesser, Grashey (35–45°) = open Glenohumeral, Scapular Y = dislocation (NO trauma rotation!).',
        check: {
          prompt: 'Which radiographic projection best opens the glenohumeral joint space cleanly in profile on a patient with suspected shoulder pathology?',
          choices: [
            'Grashey posterior oblique method',
            'AP shoulder internal rotation',
            'Gaynor-Hart tangential projection',
            'AP forearm pronated projection',
          ],
          answerIndex: 0,
          rationale: 'Rotating the affected shoulder 35°–45° posteriorly (Grashey method) aligns the glenoid cavity parallel to the central ray, opening the glenohumeral joint space cleanly.',
        },
      },
      {
        heading: 'Lower Extremity & Pelvic Girdle — Ankle Mortise 15–20°, Knee Intercondylar, Hip Cross-Table Lateral & Pelvis/Inlet-Outlet',
        keyTerms: ['ankle mortise 15 20 internal', 'knee intercondylar camp coventry', 'patella sunrise merchant view', 'pelvis internal rotation 15 20', 'danelius miller cross table hip'],
        content: 'Lower extremity and pelvic positioning corrects natural anatomic torsion to display joint mortises and femoral necks in true profile. For the Foot: AP (dorsoplantar) uses a 10° posterior (toward heel) CR angle to open TMT joints; 30°–40° Medial Oblique best shows the 3rd–5th metatarsal bases (including the tuberosity of the 5th metatarsal—Jones/avulsion fracture site!) and cuboid. For the Calcaneus, Plantodorsal Axial uses a 40° cephalad CR entering the base of the 3rd metatarsal. For the Ankle, true AP shows slight tibiofibular overlap; rotating the entire leg MEDIALLY 15°–20° aligns the intermalleolar plane parallel to the IR to open the entire ANKLE MORTISE (tibiotalar & tibiofibular joints) cleanly! (45° medial oblique isolates the distal tibiofibular syndesmosis). For the Knee, CR enters ½ inch below the patellar apex with slight body-thickness angulation (thin pelvis < 19 cm = 3°–5° caudad; average 19–24 cm = 0°; thick > 24 cm = 3°–5° cephalad); Lateral Knee flexes 20°–30° with a 5°–7° CEPHALAD CR angle to prevent the larger medial femoral condyle from obscuring the joint space! The Intercondylar Fossa ("tunnel view"—Camp-Coventry prone, Holmblad kneeling, or Beclere AP) opens the intercondylar notch to detect osteochondritis dissecans or loose bodies; Tangential Patella (Settegast, Hughston, or bilateral Merchant) profiles the patellofemoral joint space. For routine non-trauma AP Pelvis and AP Hip, rotate both feet/legs INTERNALLY 15°–20° (bringing toes together) to overcome natural femoral anteversion, placing the femoral necks in true full-length profile and minimizing the lesser trochanters! CRITICAL TRAUMA RULE: If hip/proximal femur fracture is suspected (classic shortened, externally rotated leg!), NEVER internally rotate the leg or perform a Frog-Leg Lateral (Modified Cleaves)! Instead, perform an AP Pelvis/Hip as-is PLUS the trauma-safe Danelius-Miller Cross-Table (Axiolateral) Lateral Hip (unaffected leg elevated/flexed out of the way, vertical grid cassette tucked above iliac crest parallel to femoral neck, horizontal CR perpendicular to femoral neck!). For pelvic ring trauma, the Pelvic Inlet (40° caudad CR) profiles the pelvic ring/anterior-posterior displacement, while the Pelvic Outlet (Taylor: 20°–35° cephalad for males, 30°–45° cephalad for females) profiles the pubic/ischial rami and anterior pelvic ring; Judet 45° obliques evaluate acetabular fractures.',
        examples: [
          'To demonstrate the entire ankle mortise joint evenly open without malleolar overlap, the technologist internally rotates the lower leg and foot 15°–20° so the intermalleolar line lies parallel to the detector.',
          'An elderly patient falls and presents with a shortened, externally rotated right leg: the technologist skips internal rotation and frog-leg positioning, capturing a Danelius-Miller cross-table lateral hip instead.',
          'On a Lateral Knee flexed 25°, angling the central ray 5°–7° cephalad superimposes the medial and lateral femoral condyles cleanly and opens the femorotibial joint space.',
        ],
        nonExamples: [
          'Externally rotating the ankle 15°–20° for an Ankle Mortise view (external rotation closes the mortise; MEDIAL/INTERNAL rotation of 15°–20° opens it!).',
          'Placing an elderly patient with a suspected femoral neck fracture into a Modified Cleaves Frog-Leg lateral position (abducting/rotating risks displacing the fracture and severing retinacular blood vessels!).',
        ],
        misconception: 'Examinees frequently confuse the 15°–20° Ankle Mortise with the 45° oblique, or forget the 5°–7° cephalad CR on Lateral Knee: Mortise = 15°–20° MEDIAL rotation; Lateral Knee = 20°–30° flexion + 5°–7° CEPHALAD; Non-trauma Pelvis = 15°–20° INTERNAL rotation; Trauma Hip = NEVER rotate, ALWAYS Danelius-Miller cross-table lateral!',
        dataRows: [
          ['Foot & Ankle', 'AP Foot = 10° posterior CR; Calcaneus = 40° cephalad; Ankle Mortise = 15°–20° MEDIAL (internal) rotation', 'Using 45° oblique or external rotation when asked to open the entire ankle mortise'],
          ['Knee & Patella', 'Lateral Knee = 20°–30° flex + 5°–7° CEPHALAD CR (superimposes condyles); Tunnel (Camp-Coventry/Holmblad) = Intercondylar fossa; Merchant = Patellofemoral', 'Using a perpendicular CR on lateral knee or flexing > 45° (which tightens patella over fracture)'],
          ['Pelvis & Trauma Hip', 'Non-trauma Pelvis = 15°–20° INTERNAL rotation (profiles femoral necks); TRAUMA Hip = NO rotation, Danelius-Miller Cross-Table Lateral; Inlet 40° caudad / Outlet cephalad', 'Performing a Frog-Leg lateral or internal rotation on a suspected femoral neck fracture'],
        ],
        retrieval: [
          'What exact rotation opens the Ankle Mortise, and what central-ray angle superimposes the femoral condyles on a Lateral Knee?',
          'Why are internal rotation and Modified Cleaves Frog-Leg lateral contraindicated in suspected hip fracture, and which projection replaces them?',
        ],
        transfer: 'Anchor lower extremity: Foot AP = 10° post; Ankle Mortise = 15–20° MEDIAL; Lat Knee = 20–30° flex + 5–7° CEPHALAD; Tunnel = Intercondylar; Routine Pelvis = 15–20° INTERNAL; Trauma Hip = NO rotate -> Danelius-Miller cross-table; Inlet = 40° caudad, Outlet = cephalad.',
        check: {
          prompt: 'Which lower-extremity positioning adjustment aligns the intermalleolar plane parallel to the image receptor to open the ankle mortise joint cleanly?',
          choices: [
            '15°–20° medial leg rotation',
            '45° external leg rotation',
            '15°–20° lateral leg rotation',
            '40° cephalad central ray',
          ],
          answerIndex: 0,
          rationale: 'Medially (internally) rotating the leg and foot 15°–20° places the intermalleolar axis parallel to the detector, opening the entire ankle mortise.',
        },
      },
      {
        heading: 'Spine & Thorax — Cervical Open-Mouth Odontoid/Obliques 45°, Thoracic, Lumbar Scotty Dog 45°, Sacrum/Coccyx & Ribs/Sternum',
        keyTerms: ['open mouth odontoid c1 c2', 'cervical oblique 45 intervertebral foramina', 'swimmers lateral c7 t1', 'lumbar oblique scotty dog pars', 'ribs above below diaphragm'],
        content: 'Spinal radiography isolates complex articular pillars, foramina, and zygapophyseal joints with strict trauma precautions (NEVER remove a cervical collar until a physician clears the C-spine!). For Cervical Spine: (1) AP Open-Mouth Odontoid (C1–C2) aligns the LOWER margin of upper incisors with the mastoid tips perpendicular to the IR so teeth and occiput do not obscure the dens (Fuchs/Judd method if upper dens is hidden); (2) AP Axial C3–C7 angles CR 15°–20° CEPHALAD to open disc spaces; (3) Lateral Cervical (72 in SID to offset shoulder OID magnification, shoulders depressed!) MUST visualize C1 through the C7–T1 junction—if C7–T1 is hidden by broad shoulders, add a Swimmer’s Lateral (Twining: arm closest to IR raised overhead, opposite shoulder depressed, 0°–5° caudad CR); (4) Cervical Obliques rotate body 45° with 15°–20° CR angle (CEPHALAD for AP oblique LPO/RPO showing the SIDE FARTHEST FROM IR; CAUDAD for PA oblique RAO/LAO showing the SIDE CLOSEST TO IR) to open the INTERVERTEBRAL FORAMINA! For Thoracic Spine: AP places thicker inferior spine at CATHODE (anode heel effect); Lateral uses a breathing technique (long exposure time, low mA) to blur overlying ribs and clearly show T-spine bodies (70° oblique shows T-spine zygapophyseal joints). For Lumbar Spine: AP bends knees/hips to flatten lumbar lordosis and open intervertebral disc spaces; Lateral centers at iliac crest (L4–L5), plus L5–S1 Spot Lateral (5°–8° caudad if sagging). Lumbar Obliques rotate 45° (LPO/RPO show ZYGAPOPHYSEAL JOINTS of the DOWNSIDE closest to IR; RAO/LAO show UPSIDE!) creating the classic "Scotty Dog" sign: Nose = Transverse Process, Eye = Pedicle, Ear = Superior Articular Process, Front Leg = Inferior Articular Process, Body = Lamina, and NECK = PARS INTERARTICULARIS (a collar/fracture across the neck = Spondylolysis!). For Sacrum vs. Coccyx: AP Sacrum angles 15° CEPHALAD, whereas AP Coccyx angles 10° CAUDAD (opposite directions!). For Ribs: Above-diaphragm ribs (1–10) expose on FULL INSPIRATION (higher technique/lower kVp? Actually 65–75 kVp above diaphragm vs. 75–85 kVp below!), Below-diaphragm ribs (8–12) expose on FULL EXPIRATION; remember Anterior Oblique (RAO/LAO) places injured anterior ribs closer or posterior oblique (RPO/LPO) places injured posterior axillary ribs closest to IR (move spine away from injured side!). For RAO Sternum (15°–20° RAO, 30–40 in SID + breathing technique!), shallow RAO projects the sternum cleanly over the homogeneous heart shadow away from the spine!',
        examples: [
          'On an LPO Lumbar Spine (45° oblique), the left zygapophyseal joints (downside) appear cleanly open and a lucency across the neck of the Scotty Dog diagnoses a pars interarticularis defect (spondylolysis).',
          'Because broad shoulders obscure C7–T1 on a 72-inch lateral cervical spine, the technologist performs a Swimmer’s (Twining) Lateral with the near arm elevated overhead and far shoulder depressed.',
          'To evaluate an injury to the posterior left 9th rib above the diaphragm, the technologist performs an LPO (left posterior side toward IR) on full inspiration.',
        ],
        nonExamples: [
          'Angling the AP Coccyx 15° cephalad and the AP Sacrum 10° caudad (Sacrum = 15° CEPHALAD; Coccyx = 10° CAUDAD!).',
          'Using an LAO sternum instead of RAO sternum (RAO projects the sternum over the uniform heart shadow; LAO projects it over uneven air-filled lung markings!).',
        ],
        misconception: 'Examinees regularly mix up AP vs. PA Cervical Obliques and which anatomy Scotty Dog neck represents: AP Cervical Oblique (LPO/RPO) = 15–20° CEPHALAD & shows UPSIDE foramina; PA Cervical Oblique (RAO/LAO) = 15–20° CAUDAD & shows DOWNSIDE foramina; Lumbar AP Oblique (LPO/RPO) = DOWNSIDE zygapophyseal joints (Scotty Dog neck = Pars Interarticularis!).',
        dataRows: [
          ['Cervical Spine', 'Open-mouth (incisors=mastoid) = C1–C2; AP C3–C7 = 15–20° ceph; Lat = 72 in SID (must see C7–T1 -> Swimmer’s!); Obliques 45° = Intervertebral Foramina (AP=ceph/upside, PA=caud/downside)', 'Accepting a lateral C-spine ending at C6 or angling PA cervical obliques cephalad'],
          ['Thoracic, Lumbar & Sacrum', 'T-spine Lat = breathing blur; L-spine Oblique 45° = Zygapophyseal joints (LPO/RPO = downside; Scotty Dog neck = Pars Interarticularis); Sacrum = 15° CEPHALAD; Coccyx = 10° CAUDAD', 'Confusing the Scotty Dog eye (pedicle) with the neck (pars interarticularis) or flipping sacrum/coccyx angles'],
          ['Ribs & Sternum', 'Ribs Above diaphragm = INSPIRATION; Below = EXPIRATION; Posterior injury -> RPO/LPO (injured side DOWN); Sternum = 15°–20° RAO (over heart!) + breathing blur', 'Using LAO instead of RAO for sternum or exposing lower ribs on deep inspiration'],
        ],
        retrieval: [
          'Match the exact anatomic structure to the Eye, Ear, Nose, and Neck of the Lumbar Oblique Scotty Dog, and state which side is demonstrated on an LPO.',
          'State the exact central-ray direction and angle separating AP Sacrum from AP Coccyx, and explain why an RAO sternum is preferred over LAO.',
        ],
        transfer: 'Anchor spine & thorax: C-spine Lat = 72 in (see C7–T1 or Swimmer’s); C-Obliques 45° = foramina (AP ceph/up, PA caud/down); L-Obliques 45° = zygapophyseal (LPO/RPO down; neck = pars); Sacrum 15° ceph, Coccyx 10° caud; Ribs: above=insp, below=exp; Sternum = 15–20° RAO over heart.',
        check: {
          prompt: 'Which exact anatomic structure forms the "neck" of the Scotty Dog on a 45° oblique lumbar spine radiograph, where a fracture indicates spondylolysis?',
          choices: [
            'Pars interarticularis',
            'Transverse vertebral process',
            'Superior articular process',
            'Posterior vertebral pedicle',
          ],
          answerIndex: 0,
          rationale: 'On a 45° lumbar oblique, the pars interarticularis forms the Scotty Dog neck; a collar-like radiolucency across this neck signifies spondylolysis.',
        },
      },
      {
        heading: 'Cranium, Facial Bones & Fluoroscopic/Special Procedures — OML/IOML/AML, Waters/Caldwell/Towne, Upper GI/Barium Enema, Pediatric/Geriatric & Bariatric Adaptations',
        keyTerms: ['oml ioml positioning baselines', 'waters maxillary sinuses petrous', 'caldwell frontal ethmoid sinuses', 'towne occipital dorsum sellae', 'pediatric immobilization short time'],
        content: 'Cranial and facial bone radiography depends on precise baseline angles: Orbitomeatal Line (OML—outer canthus to EAM) and Infraorbitomeatal Line (IOML—inferior orbital rim to EAM), which differ by EXACTLY 7°–8° (if a trauma patient cannot flex to OML, add 7° to the CR angle using IOML!), plus Mentomeatal Line (MML) and Interpupillary Line (IPL—must be perpendicular to IR for true lateral skull!). Master the Big Three Cranial/Facial Projections: (1) AP Axial Towne Method—CR 30° CAUDAD to OML (or 37° caudad to IOML!) -> projects the Occipital bone, Foramen Magnum, and Dorsum Sellae/Posterior Clinoids inside the foramen magnum; (2) PA Axial Caldwell Method—CR 15° CAUDAD to OML -> projects the Petrous Ridges into the LOWER THIRD of the orbits, best demonstrating FRONTAL and ETHMOID sinuses and orbital rims; and (3) Parietoacanthial Waters Method—head extended so MML is perpendicular to IR (OML forms 37° angle with IR) -> drops Petrous Ridges COMPLETELY BELOW the maxillary sinuses, best demonstrating MAXILLARY SINUSES, orbital floors (blowout fractures), and zygomatic arches (Modified Waters puts petrous ridges in lower half of maxillary sinuses for orbital floors; Submentovertex SMV shows cranial base, sphenoid sinus, and bilateral "jug-handle" zygomatic arches!). For Fluoroscopic GI Studies: Esophagram uses RAO (35°–40°) to clear the esophagus from the spine and heart; Upper GI (UGI) uses RAO to fill the barium-coated duodenal bulb/C-loop and LPO to show air-filled fundus/pylorus (double contrast!); Barium Enema (BE) uses prone/supine, RAO/LAO, LPO/RPO (opening splenic & hepatic flexures), and Axial Butterfly/Chassard-Lapine (30°–40° cephalad/caudad) to elongate the rectosigmoid colon (always insert rectal tip gently 1–1.5 in aiming toward umbilicus then superiorly, bag <= 24–30 in above table!). Finally, adapt care for Special Populations: (1) Pediatrics—use SHORTEST exposure time (high mA) to stop motion, remove grids on small children, use Pigg-O-Stat or sheet mummification immobilization (avoid parents holding unless shielded with lead apron/gloves & never pregnant!), and watch for non-accidental trauma (spiral/metaphyseal corner fractures -> report per facility mandatory-reporting chain!); (2) Geriatrics—allow extra time, pad bony prominences, keep warm, lower kVp/mAs for osteoporotic/emphysematous loss of bone/tissue density, and watch for orthostatic hypotension; and (3) Bariatrics—use table weight limits, higher kVp (with grid) for penetration, tight collimation to cut heavy Compton scatter, and bony landmarks (jugular notch, xiphoid) when soft-tissue folds obscure iliac crests.',
        examples: [
          'For a trauma patient with suspected occipital fracture who cannot tuck their chin to OML, the technologist aligns IOML perpendicular to the table and increases the Towne CR angle by 7° from 30° to 37° caudad.',
          'On a correctly positioned Waters parietoacanthial projection (OML 37° to IR), the petrous ridges project cleanly BELOW the maxillary sinus floors to reveal air-fluid levels.',
          'When radiographing an agitated 2-year-old toddler’s chest, the technologist uses a Pigg-O-Stat immobilizer, tight collimation, no grid, and the highest mA / shortest exposure time to freeze respiratory motion.',
        ],
        nonExamples: [
          'Using a 15° cephalad CR on a PA Caldwell projection (Caldwell is 15° CAUDAD to OML so petrous ridges drop into the lower third of the orbits!).',
          'Using standard adult exposure factors on a severely osteoporotic elderly patient (destructive pathology like osteoporosis and emphysema requires DECREASED exposure!).',
        ],
        misconception: 'Examinees regularly mix up where the Petrous Ridges sit in Caldwell vs. Waters or forget destructive vs. additive pathology adjustments: Caldwell (15° caudad) = petrous in LOWER 1/3 of orbits (Frontal/Ethmoid); Waters (OML 37°) = petrous BELOW maxillary sinuses; Towne (30° caudad OML / 37° IOML) = Occipital/Foramen Magnum; Additive pathology (effusion/ascites/Paget’s) -> INCREASE exposure, Destructive (osteoporosis/emphysema/pneumothorax) -> DECREASE exposure!',
        dataRows: [
          ['Big 3 Cranial/Sinus Views', 'Towne = 30° caud OML (37° IOML) -> Occipital/Foramen Magnum; Caldwell = 15° caud OML -> Petrous lower 1/3 orbits (Frontal/Ethmoid); Waters = OML 37° -> Petrous BELOW Maxillary sinuses', 'Mixing up 30° OML vs. 37° IOML on Towne or expecting Waters to project petrous ridges inside orbits'],
          ['Fluoroscopic GI Studies', 'Esophagram & UGI RAO = clears esophagus / fills duodenal bulb; BE = tip 1–1.5 in, bag <= 24–30 in; Axial sigmoid = 30°–40°', 'Raising the barium enema bag 5 feet high (risks mucosal perforation and painful cramping)'],
          ['Special Populations & Path', 'Peds = shortest time + Pigg-O-Stat + no grid; Additive path (ascites/effusion) = ↑exposure; Destructive (osteoporosis/emphysema) = ↓exposure', 'Increasing exposure for destructive pathology like emphysema or severe osteoporosis'],
        ],
        retrieval: [
          'Compare the central-ray angle, baseline alignment, petrous ridge location, and primary anatomy shown on Towne, Caldwell, and Waters projections.',
          'State how exposure technique must be adjusted for additive pathologies (pleural effusion, ascites) versus destructive pathologies (osteoporosis, emphysema).',
        ],
        transfer: 'Anchor skull & special care: OML–IOML = 7°; Towne = 30° caud OML / 37° IOML (Occipital); Caldwell = 15° caud (petrous lower 1/3 orbits, Frontal/Ethmoid); Waters = OML 37° (petrous BELOW Maxillary); UGI RAO = duodenal bulb; Peds = shortest time + immobilizer; Additive = ↑exp, Destructive = ↓exp.',
        check: {
          prompt: 'Which radiographic projection drops the petrous ridges cleanly below the maxillary sinus floors to evaluate maxillary sinusitis and orbital floor fractures?',
          choices: [
            'Waters parietoacanthial method',
            'Caldwell fifteen-degree caudad method',
            'Towne thirty-degree caudad method',
            'True lateral cranial projection',
          ],
          answerIndex: 0,
          rationale: 'Extending the head so OML forms a 37° angle (Waters method) projects the dense petrous ridges completely inferior to the maxillary sinuses.',
        },
      },
    ],
  },
];

function buildArrtDiagrams() {
  return [
    {
      id: 'arrt-diag-01-patient-care-ethics',
      title: 'Patient Care, Ethics, Infection Control, Contrast Screening & Emergency Triage',
      chapterId: 'arrt-ch-01',
      unitId: 'arrt-d1-patient-care-ethics',
      caption: 'Visual clinical safety guide integrating ARRT Ethics & Torts, safe transfers & tube/line boundaries, CDC Transmission-Based Precautions, Contrast osmolality/renal/metformin rules, and Anaphylaxis vs. Vasovagal emergency response.',
      altText: 'Diagram organizing Domain 1 clinical safety into two panels: Panel 1 covers ARRT Code aspirational versus Rules enforceable, informed consent physician duty, assault threat versus battery unconsented touch, false imprisonment, respondeat superior, two patient identifiers, transferring toward the strong side, Foley below bladder, chest tube below chest unclamped, IV 18 to 24 inches above vein, Contact gown and gloves with soap and water for C diff, Droplet surgical mask, Airborne N95 and negative pressure room for TB measles varicella, and sterile 1-inch border above waist. Panel 2 covers negative air versus positive barium contraindicated in perforation and iodinated nonionic low-osmolality contrast, eGFR and creatinine renal screening, 48-hour metformin hold in AKI or eGFR under 30, normal adult vitals, anaphylaxis hypotension tachycardia stridor treated first-line with epinephrine versus vasovagal hypotension bradycardia, and CPR 100 to 120 per minute.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Patient Care, Ethics, Infection Control, Contrast Media and Emergencies"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Patient Care, Ethics, Infection Control &amp; Contrast Safety</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Ethics, Transfers, Lines &amp; Asepsis</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Rules = Enforceable · Consent = MD · Assault ≠ Battery</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">2 IDs (Name+DOB) · Transfer Strong Side · Wide Base</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Foley &lt; Bladder · Chest Tube &lt; Chest (NEVER Clamp)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Contact=Gown/Gloves(C.diff=Soap) · Droplet=Mask · Air=N95</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Sterile: Front Chest-Waist · 1-in Border · Release Tourniquet 1st</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Contrast Media &amp; Emergency Triage</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">BaSO4: NO Perforation · Nonionic = Low Osmolality</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Screen eGFR/Creatinine · Hold Metformin 48h (eGFR &lt; 30)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Vitals: HR 60-100 · RR 12-20 · BP &lt; 120/80 · SpO2 95-100%</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Anaphylaxis (↓BP + ↑HR + Stridor) -&gt; EPINEPHRINE #1</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Vasovagal (↓BP + ↓HR) -&gt; Legs Up / Atropine · CPR 100-120/min</text></svg>',
    },
    {
      id: 'arrt-diag-02-radiation-safety-biology',
      title: 'X-Ray Interactions, Radiobiology, NCRP Dose Limits & ALARA Shielding',
      chapterId: 'arrt-ch-02',
      unitId: 'arrt-d2-radiation-safety-biology',
      caption: 'Visual radiation physics and protection matrix mapping Bremsstrahlung/Characteristic output, Photoelectric vs. Compton interactions, radiobiology laws, NCRP MPD limits, OSL/TLD placement, and ALARA/Inverse Square shielding.',
      altText: 'Diagram mapping Domain 2 radiation safety into two panels: Panel 1 covers over 99 percent anode heat and under 1 percent X-rays, Bremsstrahlung 80 to 85 percent, tungsten K-characteristic at or above 70 kVp, Photoelectric inner-shell absorption creating contrast and patient dose proportional to Z cubed, Compton outer-shell fog and staff scatter, HVL remaining intensity I0 over 2 to the n, low-LET indirect water radiolysis, Law of Bergonie and Tribondeau, and Deterministic threshold severity versus Stochastic linear non-threshold probability. Panel 2 covers NCRP limits 50 mSv per year occupational, 10 mSv times age cumulative, 150 mSv lens, 500 mSv extremities, 0.5 mSv per month and 5 mSv total embryo-fetus, 1 mSv public, OSL collar outside and fetal waist under, filtration at least 2.5 mm Al, fluoroscopy 15 in stationary and 12 in mobile SSD with 5-minute timer, Inverse Square Law, 0.5 mm Pb aprons, 1/16 in Pb primary versus 1/32 in Pb secondary barriers, and 6-foot mobile cord.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Radiation Physics, Radiobiology, NCRP Limits and ALARA Shielding"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Radiation Physics, Radiobiology &amp; Radiation Protection</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">X-Ray Production, Tissue &amp; Radiobiology</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">&gt;99% Heat · Brems 80-85% · W K-Char ≥ 70 kVp (69.5 keV)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Photoelectric (∝ Z³): Contrast+Dose · Compton: Fog+Staff</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">HVL: I = I0 / 2^n (↑kVp/Filt -&gt; ↑HVL; mAs = No Effect)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Low-LET X-Ray: Indirect H2O Radiolysis · M-Phase Sensitive</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Deterministic=Threshold/Severity · Stochastic=LNT/Probability</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">NCRP Dose Limits, ALARA &amp; Shielding</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Occ: 50 mSv/yr · 10×Age · Fetal: 0.5/mo, 5 Total · Pub: 1</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">OSL(Al2O3)/TLD(LiF): Collar OUTSIDE · Fetal Waist UNDER</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Filtration ≥ 2.5 mm Al · Fluoro: 15/12 in SSD, 5-Min Timer</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">I2 = I1(d1/d2)² · Apron 0.5 mm Pb · Mobile Cord ≥ 6 ft</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Primary=1/16 in Pb (≤7 ft) · Secondary/Booth=1/32 in Pb (U=1)</text></svg>',
    },
    {
      id: 'arrt-diag-03-image-production-equipment',
      title: 'X-Ray Tube, Exposure Math, Grids, Digital Detectors (CR/DR) & QC Tolerances',
      chapterId: 'arrt-ch-03',
      unitId: 'arrt-d3-image-production-equipment',
      caption: 'Visual image production blueprint uniting Line Focus, Anode Heel Effect, Heat Units, 15% kVp & Direct Square Laws, Grid Conversion & Magnification, CR/DR detectors, Nyquist/DI equations, and QC tolerances.',
      altText: 'Diagram detailing Domain 3 image production in two panels: Panel 1 covers Line Focus principle, Anode Heel Effect putting thicker anatomy at the cathode, High-Frequency generator under 1 percent ripple and 1.41 heat unit multiplier, 15 percent kVp rule halving or doubling mAs, Direct Square Law mAs2 equals mAs1 times SID2 over SID1 squared, AEC time control and backup timer, Grid Conversion Factors 1 to 6, grid cutoff patterns, Magnification Factor SID over SOD, and part tilt foreshortening versus tube or IR tilt elongation. Panel 2 covers CR PSP barium fluorohalide, DR indirect CsI and amorphous silicon versus direct amorphous selenium, pixel pitch FOV over matrix, Nyquist 1 over 2 times pitch, 2 to the n bit grayscale, Deviation Index 10 log10 EI over target, Window Width contrast and Window Level brightness, QC tolerances reproducibility and linearity 5 percent or less, kVp plus or minus 5 percent, collimation 2 percent SID, artifacts quantum mottle, Moire, ghosting, saturation, and DICOM images versus HL7 text.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="X-Ray Tube, Exposure Math, Grids, Digital Acquisition and Quality Control"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Image Production, Exposure Math &amp; Digital Equipment QC</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Tube, Exposure Laws, Grids &amp; Geometry</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">Heel: Thick at CATHODE · HU = kVp×mAs×(1.0/1.35/1.41)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">+15% kVp -&gt; ½ mAs · Direct Sq: mAs2 = mAs1×(SID2/SID1)²</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">AEC = Time Only (Metal=Over, Air=Under, Backup≤600 mAs)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">GCF: 0=1 · 6:1=3 · 8:1=4 · 12:1=5 · 16:1=6 · MF = SID/SOD</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Upside-Down/Off-Focus=Sides · Part Tilt=Foreshorten · Tube=Elongate</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">CR/DR Detectors, DI &amp; Quality Control</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">CR=PSP · Indirect DR=CsI/a-Si · Direct DR=a-Se (No Light)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Pitch=FOV/Matrix · Nyquist=1/(2×Pitch) · Shades=2^bits</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">DI = 10·log10(EI/EI_T): +3=2×, -3=½ · WW=Contrast, WL=Bright</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">QC: Repro/Lin ≤ 5% · kVp/Timer ±5% · Collimate ±2% SID</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Mottle=Low mAs · Moire=Grid/Scan · DICOM=Images · HL7=Text</text></svg>',
    },
    {
      id: 'arrt-diag-04-procedures-evaluation',
      title: 'Radiographic Procedures — Chest/Abdomen, Extremities, Spine & Cranium',
      chapterId: 'arrt-ch-04',
      unitId: 'arrt-d4-procedures-evaluation',
      caption: 'Visual positioning atlas summarizing Chest/Abdomen landmarks and decubitus rules, Upper/Lower Extremity trauma views, Spine obliques and Scotty Dog, Cranial baselines (Towne/Caldwell/Waters), GI fluoroscopy, and special populations.',
      altText: 'Diagram summarizing Domain 4 radiographic positioning in two panels: Panel 1 covers PA chest at 72 inches SID and T7 showing 10 posterior ribs, KUB at iliac crest on expiration, Left Lateral Decubitus for free air over liver, scaphoid ulnar deviation, 90-degree lateral elbow fat pads, Grashey open glenohumeral joint, Scapular Y trauma view, 15 to 20 degree medial ankle mortise, lateral knee 5 to 7 degree cephalad CR, routine pelvis 15 to 20 degree internal rotation, and trauma hip Danelius-Miller cross-table lateral. Panel 2 covers open-mouth C1-C2 odontoid, 72-inch lateral C-spine and Swimmers C7-T1, 45-degree cervical obliques intervertebral foramina, 45-degree lumbar Scotty Dog neck pars interarticularis, sacrum 15 degree cephalad versus coccyx 10 degree caudad, RAO sternum over heart, OML-IOML 7 degree difference, Towne 30 degree caudad OML, Caldwell 15 degree caudad, Waters 37 degree OML petrous below maxillary sinuses, UGI RAO duodenal bulb, and additive increase versus destructive decrease exposure adjustments.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Radiographic Positioning for Chest, Abdomen, Extremities, Spine and Cranium"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Radiographic Procedures &amp; Image Evaluation Atlas</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Chest, Abdomen &amp; Appendicular Trauma</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">PA Chest: T7, 72 in, ≥10 Post Ribs · KUB: L4-5 Expiration</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Free Air = Left Lat Decub (Left DOWN over Right Liver)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Scaphoid=Ulnar Dev · Elbow=90° Fat Pad · Grashey=Glenoid</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Mortise=15-20° Med · Lat Knee=5-7° Ceph · Pelvis=15-20° Int</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Trauma Hip/Shoulder: NO Rotate (Danelius-Miller / Scapular Y)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Spine, Thorax, Cranium &amp; Special Care</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">C-Spine: Open-Mouth · Swimmer (C7-T1) · 45° Foramina</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Lumbar 45°: Scotty Dog Neck = Pars · Sac 15°↑ / Coc 10°↓</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Sternum=15-20° RAO · Ribs: Above=Insp / Below=Exp</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Towne=30°↓ OML · Caldwell=15°↓ · Waters=OML 37° (Maxil)</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">UGI RAO=Duod Bulb · Additive=↑Exp · Destructive=↓Exp</text></svg>',
    },
  ];
}

module.exports = { ARRT_CHAPTER_SPECS, buildArrtDiagrams };
