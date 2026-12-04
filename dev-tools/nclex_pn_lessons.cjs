#!/usr/bin/env node
'use strict';

// NCLEX-PN (Practical Nurse — NGN) Foundation Pilot Native Chapters:
// 5 Chapters (20 rich navigable sections, 20 inline 4-choice KCs with 0 warningCodes and 0.0% tied-or-longer keys)
// plus 5 original accessible inline SVG LPN clinical decision diagrams with ordered text equivalents.

const { NCLEX_PN_CHAPTER_UNITS, chapterReferences } = require('./nclex_pn_blueprint.cjs');

const NCLEX_PN_CHAPTER_SPECS = [
  // =========================================================================
  // CHAPTER 1: Safe & Effective Care — Coordinated Care & Infection Control
  // =========================================================================
  {
    summary: 'Master practical-nursing scope of practice, focused data collection versus RN initial assessment, safe UAP delegation, reinforcing client teaching, structured SBAR escalation, HIPAA confidentiality, CDC isolation precautions, fall prevention, and emergency fire safety.',
    objective: 'Apply NCSBN NCLEX-PN Coordinated Care and Safety & Infection Control principles to practice safely within LPN/LVN scope, protect clients from infection and injury, and escalate abnormal cues promptly.',
    sections: [
      {
        heading: 'LPN/LVN Scope of Practice, Focused Data Collection, and UAP Delegation',
        content: 'Licensed Practical and Vocational Nurses (LPNs/LVNs) collaborate under the supervision of a Registered Nurse or licensed provider to deliver safe, predictable care for clinically stable clients. Core LPN responsibilities include focused data collection, contributing observations to the established nursing care plan, administering oral, intramuscular, subcutaneous, and topical medications, performing sterile wound dressings, and delegating standardized non-invasive tasks to Unlicensed Assistive Personnel (UAP). Tasks requiring initial comprehensive assessment, nursing diagnosis formulation, initial discharge education, IV push medications, or care of newly unstable clients remain strictly outside LPN scope and must be escalated to the RN.',
        keyTerms: ['LPN/LVN Practice Scope', 'Focused Data Collection', 'Predictable Stable Outcomes', 'UAP Task Delegation', 'RN Supervisory Escalation'],
        examples: [
          'Perform focused lung auscultation and pulse oximetry on a stable chronic COPD resident and report any drop below baseline to the supervising RN.',
          'Assign a UAP to record routine morning oral intake, assist a stable resident with denture care, and ambulate an independent post-op client on day 3.',
          'Contribute factual wound measurements and drainage observations so the supervising RN can update the formal plan of care.',
        ],
        nonExamples: [
          'Independently writing the initial admission nursing care plan or performing the first comprehensive head-to-toe intake assessment.',
          'Delegating capillary blood glucose interpretation or first-time crutch-walking reinforcement to an unlicensed nursing assistant.',
        ],
        misconception: 'Assuming an LPN can perform initial comprehensive admission assessments or start blood transfusions when a unit is short-staffed; legal nurse practice acts remain binding regardless of staffing levels.',
        dataRows: [
          ['Focused data collection & stable follow-up', 'Within LPN/LVN scope — report abnormal cues promptly to RN', 'Labeling LPN observation as an independent initial RN assessment'],
          ['Routine ADLs, bedmaking, stable I&O', 'Appropriate UAP delegation with clear LPN supervision', 'Delegating dysphagia feeding or unstable vital signs to UAP'],
          ['Initial teaching, care-plan creation, IV push', 'RN exclusive — escalate immediately to supervising RN', 'Attempting RN-only skills to save time during shift change'],
        ],
        retrieval: [
          'How does LPN focused data collection differ legally from an RN comprehensive initial assessment?',
          'List three standardized tasks an LPN may safely delegate to a UAP on a long-term care unit.',
          'What is the LPN\'s immediate responsibility upon detecting new chest pain or acute confusion in a previously stable resident?',
        ],
        transfer: 'On NCLEX-PN Coordinated Care items, look for verbs aligned with LPN scope: "collect data," "contribute to the care plan," "reinforce teaching," "monitor stable clients," and "report changes to the RN."',
        check: {
          prompt: 'Which client assignment on a rehabilitation unit is most appropriate for an LPN/LVN?',
          choices: [
            'A stable resident needing scheduled oral medications and a sterile leg dressing',
            'A newly admitted trauma client requiring an initial comprehensive nursing care plan',
            'An unstable postoperative client needing titrated IV vasopressor drip adjustments',
            'A newly diagnosed diabetic teenager requiring initial discharge insulin education',
          ],
          answerIndex: 0,
          rationale: 'LPNs/LVNs safely care for clinically stable clients with predictable outcomes, including oral medication administration and sterile dressing changes, whereas initial care plans, IV titration, and initial discharge teaching belong to the RN.',
        },
      },
      {
        heading: 'Teaching Reinforcement, SBAR Escalation, HIPAA Privacy, and Client Rights',
        content: 'While the Registered Nurse initiates formal discharge and disease-management education, the LPN plays a vital role in reinforcing previously taught concepts, verifying client return demonstrations, and reporting comprehension barriers to the RN. When an unexpected clinical shift arises, LPNs communicate concisely using SBAR (Situation, Background, Assessment/Data, Recommendation) so providers receive objective vital signs and context immediately. Practical nurses also safeguard HIPAA privacy by discussing health data strictly in private areas with directly assigned staff, respecting competent adults\' right to refuse treatment, and completing incident reports strictly outside the medical record.',
        keyTerms: ['Teaching Reinforcement', 'SBAR Structured Handoff', 'HIPAA Minimum Necessary', 'Informed Refusal Right', 'Incident Report Separation'],
        examples: [
          'Reinforce previously taught metered-dose inhaler spacer steps after observing a resident inhale too rapidly without holding breath for 10 seconds.',
          'Deliver a crisp SBAR report to the charge RN noting new temperature 38.6°C, pulse 114 bpm, and foul-smelling catheter urine.',
          'Log out of a hallway workstation before stepping away and decline to share room status with a non-assigned acquaintance.',
        ],
        nonExamples: [
          'Documenting "Incident report filed for medication variance" inside the resident\'s legal nursing progress notes.',
          'Explaining surgical risks and alternatives on behalf of a surgeon before asking the client to sign operative consent.',
        ],
        misconception: 'Believing LPNs cannot answer any client questions about medications; LPNs routinely reinforce established education and clarify routine drug instructions while referring new or complex teaching plans to the RN.',
        dataRows: [
          ['Reinforcing RN-initiated inhaler or diet steps', 'Core LPN duty — verify return demonstration and report gaps', 'Initiating a brand-new complex discharge teaching plan alone'],
          ['SBAR escalation of abnormal bedside cues', 'Lead with exact vital signs, change from baseline, and concise request', 'Giving vague verbal updates without current vitals or history'],
          ['HIPAA & incident report documentation', 'Chart only objective clinical facts; file variance report separately', 'Discussing residents in elevators or copying incident forms into charts'],
        ],
        retrieval: [
          'State all four elements of an SBAR clinical escalation call.',
          'Why must an LPN never mention an incident report inside the client\'s medical chart?',
          'How should an LPN respond if a competent resident refuses an evening blood-pressure tablet?',
        ],
        transfer: 'Whenever an NCLEX-PN question offers "reinforce teaching" alongside "develop initial teaching plan," verify whether the RN already initiated the education before selecting an LPN action.',
        check: {
          prompt: 'After a resident slips gently onto a floor mat without injury, what should the LPN document in the medical record?',
          choices: [
            'Objective vital signs, physical findings, and provider notification time',
            'A statement confirming a facility risk-management incident report was submitted',
            'Personal opinions blaming the evening shift assistant for leaving slippers nearby',
            'A copy of the confidential internal quality-improvement variance form',
          ],
          answerIndex: 0,
          rationale: 'Legal chart entries record strictly objective facts—what occurred, post-fall vital signs, skin/neuro checks, and notifications—while internal risk-management incident reports remain completely separate from the medical record.',
        },
      },
      {
        heading: 'Standard and Transmission-Based Precautions, PPE Sequence, and Sterile Technique',
        content: 'Preventing healthcare-associated infections starts with Standard Precautions—hand hygiene before and after every client contact, respiratory etiquette, safe sharps disposal without recapping needles, and barrier PPE when body-fluid splash is anticipated. Transmission-Based Precautions layer on top: Contact Precautions (gown, gloves, dedicated equipment; soap-and-water handwashing for Clostridioides difficile spores), Droplet Precautions (surgical mask within 3 feet for influenza, pertussis, or mumps), and Airborne Precautions (negative-pressure AIIR room, fit-tested N95 respirator, closed door for pulmonary tuberculosis, measles, or varicella). Strict PPE donning proceeds Gown -> Mask -> Goggles -> Gloves, while doffing removes most-contaminated items first: Gloves -> Goggles -> Gown -> Mask.',
        keyTerms: ['Standard Precautions', 'Contact Spore Handwashing', 'Droplet vs Airborne PPE', 'Donning & Doffing Order', 'Sterile 1-Inch Border'],
        examples: [
          'Wash hands vigorously with soap and water—never alcohol hand rub alone—after caring for a resident with watery C. difficile diarrhea.',
          'Place a surgical mask on a client with suspected pulmonary tuberculosis before wheeling them down a hallway to radiology.',
          'Keep sterile gloved hands above waist level and treat the outer 1-inch (2.5 cm) sterile drape perimeter as contaminated.',
        ],
        nonExamples: [
          'Removing an N95 respirator inside an active airborne-isolation room before stepping out and closing the door.',
          'Reaching an unsterile forearm across an open sterile dressing tray to grab saline swabs.',
        ],
        misconception: 'Thinking alcohol-based hand sanitizer kills every hospital pathogen equally; alcohol fails to destroy C. difficile and Bacillus spores, making friction washing with soap and water mandatory.',
        dataRows: [
          ['C. difficile or Norovirus diarrhea', 'Contact Precautions + mandatory soap-and-water hand hygiene', 'Relying solely on alcohol foam dispenser outside room'],
          ['Influenza, Pertussis, Meningococcal', 'Droplet Precautions — surgical mask within 3 feet, private room', 'Requiring negative-pressure N95 room for seasonal influenza'],
          ['Pulmonary TB, Measles, Varicella', 'Airborne Precautions — AIIR negative pressure, closed door, N95', 'Wearing a loose surgical ear-loop mask inside a TB room'],
        ],
        retrieval: [
          'Recite the exact CDC PPE donning sequence and dirty-to-clean doffing sequence.',
          'Which three pathogens require Airborne Precautions with a negative-pressure room and N95?',
          'Why does a single damp strike-through spot contaminate an entire paper sterile drape?',
        ],
        transfer: 'Link each isolation tier to particle physics: heavy droplets settle within 3 feet (surgical mask), tiny airborne nuclei float across room air (N95 + negative pressure), and C. diff spores survive alcohol (soap + water).',
        check: {
          prompt: 'Which PPE item should the LPN remove FIRST when doffing after leaving a Contact-precaution dressing change?',
          choices: [
            'Disposable examination gloves',
            'Protective eye goggles or face shield',
            'Fluid-resistant isolation gown',
            'Surgical face mask or respirator',
          ],
          answerIndex: 0,
          rationale: 'Dirty-to-clean CDC doffing removes disposable gloves first because they carry the heaviest direct contamination, preventing transfer to the face or neck when untying eyewear, gown, and mask.',
        },
      },
      {
        heading: 'Fall Prevention, Restraint Safety, Fire Response (RACE/PASS), and Hazard Control',
        content: 'Practical nurses champion bedside physical safety across acute and long-term care facilities. Fall prevention combines lowest locked bed height, nonskid footwear, unobstructed well-lit walkways, accessible call lights, bed-exit alarms, and scheduled toileting rounds—never raising all four bed side rails, which creates an entrapment restraint hazard. Physical restraints require exhausting least-restrictive alternatives first, a time-limited provider order (never PRN), quick-release knots tied strictly to the movable bed frame, and frequent neurovascular, skin, and toileting checks. During facility fires, respond with RACE (Rescue clients in immediate danger, Alarm, Confine smoke/flames by closing doors, Extinguish/Evacuate) and PASS (Pull pin, Aim at fire base, Squeeze handle, Sweep side to side).',
        keyTerms: ['Least-Restrictive Alternatives', 'Quick-Release Frame Tie', 'Four Side Rails Hazard', 'RACE Fire Priority', 'Seizure Lateral Safety'],
        examples: [
          'Move a confused, wandering resident closer to the nursing station and offer a scheduled toileting routine before ever considering a restraint.',
          'During an active tonic-clonic seizure, ease the resident to the floor, turn them onto one side, pad the head, and note duration without inserting oral objects.',
          'Evacuate a bedbound resident out of a smoking room BEFORE pulling the hallway fire alarm or shutting the door.',
        ],
        nonExamples: [
          'Tying a soft wrist restraint strap onto an elevating side rail instead of the non-moving bed frame.',
          'Cleaning a spilled cytotoxic chemotherapy tablet with dry paper towels and no double-glove spill kit.',
        ],
        misconception: 'Assuming pulling the fire alarm comes before removing a client from a burning room; Rescue of clients in immediate flame or smoke danger is ALWAYS Step 1 of RACE.',
        dataRows: [
          ['Fire discovered in occupied room', 'RACE: Rescue client first -> Alarm -> Confine door -> Extinguish', 'Pulling alarm down the hall while leaving immobile client in smoke'],
          ['Agitated older adult climbing bed', 'Move near station, bed alarm, low bed, toileting, calm redirection', 'Raising all four bed rails or applying PRN vest restraint'],
          ['Restraint applied per valid order', 'Quick-release knot to movable bed frame + q15-30m safety checks', 'Tying square knot to side rail or renewing order PRN'],
        ],
        retrieval: [
          'Why is raising all four bed side rails classified as a physical restraint?',
          'Where must a quick-release restraint strap be tied, and why?',
          'State the exact four steps of PASS when operating a Class ABC fire extinguisher.',
        ],
        transfer: 'On NCLEX-PN safety items, always prioritize immediate client rescue, least-restrictive fall prevention, and non-invasive airway protection (lateral side-lying during seizures) before administrative steps.',
        check: {
          prompt: 'An LPN enters a resident room and sees flames rising from an electric fan next to an immobile resident. What is the FIRST action?',
          choices: [
            'Evacuate the patient beyond the smoke doors',
            'Pull the red fire alarm station in the corridor',
            'Close the hallway fire doors and shut off oxygen valves',
            'Retrieve the dry-chemical extinguisher from the nurses station',
          ],
          answerIndex: 0,
          rationale: 'Under the RACE fire safety protocol, rescuing any client in immediate danger of flame or smoke inhalation takes absolute first priority before activating the alarm, confining fire, or extinguishing.',
        },
      },
    ],
  },

  // =========================================================================
  // CHAPTER 2: Health Promotion and Maintenance
  // =========================================================================
  {
    summary: 'Apply practical-nursing Health Promotion & Maintenance care across prenatal, postpartum, and newborn data collection, lifespan developmental milestones, routine CDC immunization reinforcement, and preventive self-care screening.',
    objective: 'Collect accurate maternal-newborn and lifespan growth data, recognize obstetric or pediatric warning cues for immediate RN escalation, and reinforce evidence-based preventive health behaviors.',
    sections: [
      {
        heading: 'Prenatal, Intrapartum, and Postpartum Data Collection and Warning Signs',
        content: 'During prenatal visits, LPNs collect weight, blood pressure, urine dipstick protein/glucose, and fundal-height data while reinforcing folic acid supplementation (400–800 mcg/day to prevent neural tube defects), iron intake with vitamin C, and avoidance of alcohol, tobacco, and unpasteurized cheeses. Critical obstetric warning cues requiring immediate RN/provider notification include blood pressure >= 140/90 mmHg with severe headache or visual changes (preeclampsia), painless bright-red third-trimester bleeding (placenta previa—strictly NO vaginal exams), or painful rigid abdomen (placental abruption). Postpartum data collection follows BUBBLE-HE (Breasts, Uterus, Bladder, Bowels, Lochia, Episiotomy, Homans/calf pain, Emotional status): a boggy fundus displaced to the right signals bladder distention, requiring fundal massage and assisted voiding.',
        keyTerms: ['Folic Acid Neural Tube', 'Preeclampsia Red Flags', 'BUBBLE-HE Postpartum Check', 'Displaced Boggy Fundus', 'Naegele Rule EDD'],
        examples: [
          'Calculate an estimated due date from LMP October 10 using Naegele rule (-3 months + 7 days + 1 year = July 17).',
          'Report sudden epigastric pain, blurred vision, and BP 154/98 mmHg at 34 weeks gestation immediately to the RN and obstetric provider.',
          'Observe a postpartum fundus 2 cm above the umbilicus and shifted right; assist the client to empty her bladder before rechecking fundal firmness.',
        ],
        nonExamples: [
          'Reassuring a 32-week pregnant client that painless bright-red vaginal bleeding is normal Braxton Hicks labor.',
          'Ignoring saturated perineal pads (more than one pad per hour) during the first four postpartum hours.',
        ],
        misconception: 'Assuming painless vaginal bleeding in late pregnancy is less urgent than painful cramps; painless bright-red bleeding signals placenta previa and forbids any digital vaginal examination.',
        dataRows: [
          ['Boggy fundus shifted right of midline', 'Full bladder displacing uterus -> massage fundus & assist voiding', 'Waiting four hours without addressing bladder distention'],
          ['BP >= 140/90, headache, visual spots', 'Preeclampsia cue -> notify RN/provider immediately, seizure safety', 'Dismissing headache as routine third-trimester fatigue'],
          ['Lochia rubra -> serosa -> alba', 'Expected gradual lightening; heavy bright clots or foul odor = abnormal', 'Assuming bright red bleeding returning on day 12 is normal'],
        ],
        retrieval: [
          'What does each letter of the BUBBLE-HE postpartum data-collection acronym represent?',
          'Apply Naegele rule to calculate the expected delivery date for an LMP of May 15.',
          'What finding causes a postpartum uterus to deviate to the right side of the abdomen?',
        ],
        transfer: 'On maternal NCLEX-PN items, pair abnormal data collection (hypertension + visual changes, saturated pads, foul lochia, displaced boggy fundus) with immediate safety support and RN/provider reporting.',
        check: {
          prompt: 'During a postpartum check 4 hours after delivery, the LPN palpates a boggy uterus displaced to the right above the umbilicus. What is the priority nursing action?',
          choices: [
            'Assist the client to void and recheck fundal firmness',
            'Document the shifted boggy fundus as normal involution',
            'Apply an ice pack directly over the upper abdominal wall',
            'Instruct the client to restrict oral water for six hours',
          ],
          answerIndex: 0,
          rationale: 'A full bladder pushes the postpartum uterus upward and to the right, preventing firm uterine contraction and increasing hemorrhage risk; assisting the client to void allows the fundus to contract midline.',
        },
      },
      {
        heading: 'Newborn Transition, Feeding Support, Jaundice Screening, and Safe Sleep',
        content: 'Normal full-term newborn data ranges include heart rate 110–160 bpm, respiratory rate 30–60 breaths/min with irregular pauses under 20 seconds, and axillary temperature 36.5°C–37.5°C (97.7°F–99.5°F). Cold stress rapidly depletes newborn brown fat and triggers hypoglycemia and respiratory distress, so dry newborns promptly, use skin-to-skin warmth, and keep cribs away from drafts. Reinforce American Academy of Pediatrics safe-sleep rules: always place infants supine ("Back to Sleep") on a firm, flat, bare crib mattress with zero loose blankets, bumpers, or stuffed toys. Pathologic jaundice appearing within the FIRST 24 hours of life is never normal and requires urgent RN/provider notification, unlike mild physiologic jaundice emerging on days 2–3.',
        keyTerms: ['Newborn Normal Vitals', 'Cold Stress Hypoglycemia', 'Back-to-Sleep Bare Crib', 'Pathologic <24h Jaundice', '6+ Wet Diapers Daily'],
        examples: [
          'Escalate newborn yellow sclera observed at 14 hours of life immediately to the RN for urgent bilirubin evaluation.',
          'Reinforce breastfeeding adequacy cues: 6 to 8 wet diapers daily by day 5, audible swallowing, and regaining birth weight by 2 weeks.',
          'Place a sleeping infant on their back in a wearable sleep sack inside a bare crib free of pillows and plush toys.',
        ],
        nonExamples: [
          'Placing a healthy 2-month-old infant prone on a soft quilt to prevent startling during naps.',
          'Giving honey on a pacifier to soothe a 6-month-old infant (risks fatal infant botulism).',
        ],
        misconception: 'Assuming all newborn yellowing is benign physiologic jaundice; jaundice appearing within the first 24 hours of birth is pathologic (often hemolytic) and demands immediate evaluation.',
        dataRows: [
          ['Jaundice onset < 24 hours of life', 'Pathologic hyperbilirubinemia -> notify RN/provider urgently', 'Waiting until the 2-week clinic checkup to mention early jaundice'],
          ['Newborn temp 35.9°C + jitteriness', 'Cold stress & hypoglycemia risk -> warm skin-to-skin, check glucose', 'Giving a cool tub bath before temperature stabilizes'],
          ['Infant sleep environment', 'Supine on firm bare mattress in parent\'s room (separate surface)', 'Co-sleeping on adult couch or placing crib bumper pads'],
        ],
        retrieval: [
          'What are normal newborn heart rate, respiratory rate, and axillary temperature ranges?',
          'How does pathologic newborn jaundice differ in timing from physiologic jaundice?',
          'Why must infants under 12 months never consume honey?',
        ],
        transfer: 'Remember three newborn non-negotiables: dry and warm first (prevent cold stress), supine bare crib (prevent SIDS), and <24h jaundice or nasal flaring/grunting = immediate escalation.',
        check: {
          prompt: 'Which parent statement during discharge reinforcement indicates correct understanding of newborn safe sleep?',
          choices: [
            'I will place my baby on their back on a firm bare crib mattress',
            'I will prop my baby on their side with rolled bath towels for support',
            'I will lay my baby face down on a soft fleece blanket for deeper sleep',
            'I will share my recliner chair during late-night feeding naps',
          ],
          answerIndex: 0,
          rationale: 'Placing an infant supine on a firm, flat, bare crib mattress with no loose bedding, pillows, or positioners is the cornerstone evidence-based safeguard against SIDS and suffocation.',
        },
      },
      {
        heading: 'Lifespan Growth Milestones from Infancy Through Healthy Aging',
        content: 'LPNs collect developmental and functional data across the lifespan to spot delays early and tailor safety reinforcement. Infants typically double birth weight by 5–6 months, triple it by 12 months, sit unsupported around 6–8 months, and walk near 12–15 months; Erikson\'s infant stage is Trust vs. Mistrust. Toddlers (Autonomy vs. Shame/Doubt) engage in parallel play and face heightened choking and poisoning hazards, requiring rear-facing car seats until meeting maximum height/weight limits. Adolescents (Identity vs. Role Confusion) value peer acceptance and confidential respect. In older adulthood (Integrity vs. Despair), normal aging includes presbyopia, presbycusis, slower reaction times, and reduced thirst reflex—whereas sudden acute confusion (delirium) is NEVER normal aging and requires prompt infection/hypoxia evaluation.',
        keyTerms: ['Birth Weight 2x/3x Rule', 'Erikson Developmental Stages', 'Parallel vs Cooperative Play', 'Normal Presbycusis Aging', 'Delirium Is Not Aging'],
        examples: [
          'Calculate expected 12-month weight for an infant born at 7.5 lb: tripling birth weight predicts ~22.5 lb.',
          'Offer a 2-year-old toddler a choice between wearing the red pajamas or blue pajamas to support Erikson\'s Autonomy.',
          'Speak clearly at a moderate pace facing an older adult with presbycusis rather than shouting high-pitched words from behind.',
        ],
        nonExamples: [
          'Serving whole grapes, hot-dog coins, or hard popcorn to an 18-month-old toddler.',
          'Dismissing sudden overnight disorientation in an 82-year-old resident as inevitable normal aging.',
        ],
        misconception: 'Expecting older adults to develop sudden confusion as a routine part of aging; gradual mild recall slowing can be benign, whereas acute fluctuating confusion signals reversible delirium (UTI, hypoxia, medications).',
        dataRows: [
          ['Infant 6 mo / 12 mo weight', 'Doubles at 5–6 months; triples by 12 months', 'Expecting weight to double only at 24 months'],
          ['Toddler (1–3 yr) play & safety', 'Parallel play, Autonomy choices, cut grapes lengthwise, locked meds', 'Assuming toddlers share cooperatively or can eat whole nuts'],
          ['Older adult sensory aging', 'Presbyopia (near focus), presbycusis (high-pitch loss), dry skin', 'Treating sudden overnight confusion as expected aging'],
        ],
        retrieval: [
          'Match Erikson\'s psychosocial conflict to infancy, toddlerhood, adolescence, and older adulthood.',
          'At what ages should an infant double and triple birth weight?',
          'How should an LPN communicate effectively with a resident experiencing high-frequency presbycusis?',
        ],
        transfer: 'Pair age with safety: infant = SIDS/falls, toddler = choking/poisoning/drowning, school-age = helmets/sports, adolescent = driving/mental health, older adult = falls/polypharmacy/delirium cues.',
        check: {
          prompt: 'A full-term newborn weighed 7 lb (3.2 kg) at birth. Approximately how much should the infant weigh at a routine 12-month well-child visit?',
          choices: [
            'About 21 lb (9.6 kg)',
            'About 14 lb (6.4 kg)',
            'About 28 lb (12.8 kg)',
            'About 10.5 lb (4.8 kg)',
          ],
          answerIndex: 0,
          rationale: 'Healthy infants typically double their birth weight by 5–6 months (14 lb) and triple their birth weight by 12 months (7 lb * 3 = 21 lb, or ~9.6 kg).',
        },
      },
      {
        heading: 'Immunization Schedules, Preventive Screenings, and Self-Care Reinforcement',
        content: 'LPNs administer routine CDC-recommended vaccines under provider order and reinforce vaccine safety facts with clients and parents. Key principles: mild afebrile upper-respiratory colds or low-grade fevers are NOT contraindications to immunization, whereas prior anaphylaxis to a vaccine component is a strict contraindication, and live-attenuated vaccines (MMR, Varicella, intranasal influenza) are avoided in pregnancy and severe immunocompromise. Adults aged 65+ receive annual influenza, pneumococcal, RSV (as indicated), and recombinant zoster (shingles) vaccination. Practical nurses also reinforce preventive screenings—regular blood pressure checks, colorectal cancer screening starting at age 45 for average-risk adults, mammography, cervical cytology, and daily diabetic foot inspection using mirrors and closed-toe shoes.',
        keyTerms: ['Live Vaccine Contraindications', 'Mild Cold Not Deferral', 'Older Adult Vaccines', 'Colorectal Screening Age 45', 'Diabetic Foot Reinforcement'],
        examples: [
          'Reinforce to a parent that a mild runny nose with temperature 37.4°C does not require canceling scheduled 6-month vaccines.',
          'Confirm a childbearing-age client is not pregnant and reinforce avoiding pregnancy for at least 4 weeks after receiving live MMR vaccine.',
          'Reinforce daily diabetic foot checks with lukewarm water, drying carefully between toes, and never walking barefoot.',
        ],
        nonExamples: [
          'Administering live-attenuated Varicella vaccine to a pregnant client or a client undergoing active high-dose chemotherapy.',
          'Advising a client with diabetic neuropathy to soak feet in hot water and trim calluses with a razor blade.',
        ],
        misconception: 'Believing a child with a mild sniffle or taking oral antibiotics for a resolving ear infection must delay vaccines; CDC guidelines confirm mild illness is NOT a valid reason to defer routine immunization.',
        dataRows: [
          ['Mild afebrile cold on vaccine day', 'Proceed with scheduled immunization per CDC guidelines', 'Canceling vaccines for a slight runny nose without fever'],
          ['Pregnancy or severe immunosuppression', 'Avoid live-attenuated vaccines (MMR, Varicella); inactivated flu/Tdap OK', 'Giving MMR during the second trimester of pregnancy'],
          ['Diabetic foot self-care reinforcement', 'Daily inspection, lukewarm water, dry between toes, lotion tops/bottoms', 'Applying lotion between toes or using heating pads on numb feet'],
        ],
        retrieval: [
          'Which two common vaccines are live-attenuated and contraindicated during pregnancy?',
          'At what age do average-risk adults begin routine colorectal cancer screening?',
          'Why should clients with diabetes avoid applying thick lotion directly between their toes?',
        ],
        transfer: 'On NCLEX-PN immunization questions, check three things fast: live vs inactivated, anaphylaxis history, and whether a mild cold is being used as a false-deferral distractor.',
        check: {
          prompt: 'Which client requires holding a scheduled live-attenuated MMR vaccination and notifying the RN/provider?',
          choices: [
            'An adult woman currently 16 weeks pregnant',
            'A 12-month-old toddler with a mild runny nose and temp 37.3°C',
            'A 15-month-old child finishing oral amoxicillin for an ear infection',
            'A 4-year-old child whose sibling has a mild seasonal cold at home',
          ],
          answerIndex: 0,
          rationale: 'Live-attenuated vaccines such as MMR and Varicella are contraindicated during pregnancy due to theoretical fetal risk, whereas mild afebrile colds, current antibiotics, and healthy household contacts are not contraindications.',
        },
      },
    ],
  },

  // =========================================================================
  // CHAPTER 3: Psychosocial Integrity
  // =========================================================================
  {
    summary: 'Apply therapeutic communication, grief and adaptive coping support, long-term care dementia and delirium safety, and behavioral-health crisis escalation within practical-nursing scope.',
    objective: 'Communicate empathetically without judgment or false reassurance, maintain safe calm environments for cognitively impaired residents, and immediately escalate suicidal or acute withdrawal cues.',
    sections: [
      {
        heading: 'Therapeutic Communication, Active Listening, and Professional Boundaries',
        content: 'Therapeutic communication centers strictly on the client\'s feelings, safety, and autonomy. Effective techniques include open-ended questions ("Tell me what worries you most about tomorrow\'s procedure"), reflecting emotions ("You sound frustrated with how long recovery is taking"), restating, offering self ("I will sit with you for a few minutes"), and accepting therapeutic silence. Non-therapeutic blocks to avoid on NCLEX-PN include asking "Why?" (triggers defensiveness), giving false reassurance ("Everything will be totally fine!"), changing the subject, giving unsolicited personal advice, or sharing excessive personal stories that cross professional boundaries.',
        keyTerms: ['Open-Ended Reflection', 'Offering Self & Silence', 'Avoid Why Defensiveness', 'No False Reassurance', 'Professional Boundaries'],
        examples: [
          'Respond to an anxious preoperative client by saying, "Tell me more about what is making you feel uneasy tonight."',
          'Decline a resident\'s cash gift politely while reaffirming consistent warm care within facility boundary policy.',
          'Use a certified medical interpreter rather than a bilingual teenager when clarifying a client\'s emotional concerns.',
        ],
        nonExamples: [
          'Telling a frightened oncology client, "Don\'t worry, your surgeon is amazing and nothing will go wrong."',
          'Asking a depressed resident, "Why didn\'t you come to bingo today when everyone else had fun?"',
        ],
        misconception: 'Thinking comforting clichés like "Don\'t worry, it will all work out" are therapeutic; false reassurance minimizes genuine fear and shuts down open emotional expression.',
        dataRows: [
          ['Client expresses fear or sadness', 'Reflect feeling + open-ended prompt ("It sounds overwhelming...")', 'Giving false reassurance ("Don\'t worry, everything will be fine")'],
          ['Client refuses a group activity', 'Explore neutrally ("What would feel most helpful right now?")', 'Asking "Why didn\'t you go?" or lecturing about participation'],
          ['Client offers expensive personal gift', 'Decline kindly, explain professional boundary, stay supportive', 'Accepting cash or sharing personal home phone numbers'],
        ],
        retrieval: [
          'Why do "Why?" questions routinely fail as therapeutic responses on NCLEX-PN?',
          'Give two examples of therapeutic responses that validate emotions without offering false reassurance.',
          'How should an LPN handle a client request to connect on personal social media?',
        ],
        transfer: 'Scan NCLEX-PN communication choices and immediately eliminate answers containing "Why," "Don\'t worry," "You should," or abrupt topic shifts; pick the option validating client feelings directly.',
        check: {
          prompt: 'A resident scheduled for amputation says softly, "I don\'t know how I will ever walk again." Which LPN response is most therapeutic?',
          choices: [
            'This operation sounds frightening; share what worries you most.',
            'Don\'t worry about walking; prosthetics work wonderfully for everyone.',
            'Why are you thinking negatively before the operation even starts?',
            'Let\'s talk about your grandchildren instead to brighten your mood.',
          ],
          answerIndex: 0,
          rationale: 'Reflecting the client\'s underlying fear validates their emotion and invites open discussion without using false reassurance, defensive "why" interrogation, or abrupt subject changes.',
        },
      },
      {
        heading: 'Grief Support, Adaptive Coping, Stress Reduction, and Cultural Humility',
        content: 'Clients facing serious illness, functional loss, or bereavement experience grief along non-linear Kübler-Ross stages—denial, anger, bargaining, depression, and acceptance—that may recur or occur in any order. Practical nurses provide nonjudgmental presence, honor individualized cultural and spiritual end-of-life customs (such as specific dietary preferences, prayer silence, or family postmortem washing rituals), and reinforce adaptive coping strategies like guided slow breathing, journaling, and support groups. Recognize common defense mechanisms—denial, projection, displacement, rationalization, regression, and sublimation—so staff respond calmly without taking displaced anger personally.',
        keyTerms: ['Non-Linear Grief Stages', 'Defense Mechanisms', 'Cultural Humility', 'Adaptive Stress Coping', 'End-of-Life Presence'],
        examples: [
          'Allow an angry grieving spouse to express frustration calmly without arguing, recognizing anger as an expected grief response.',
          'Ask a client and family directly about cultural or spiritual customs they wish honored during hospice care rather than assuming.',
          'Identify displacement when a client frustrated by a new dialysis schedule snaps sharply at a dietary aide over cold soup.',
        ],
        nonExamples: [
          'Insisting a grieving client must finish "anger" before experiencing "sadness" in rigid sequential order.',
          'Making assumptions about a client\'s dietary or spiritual wishes solely from their surname or nationality.',
        ],
        misconception: 'Assuming Kübler-Ross grief stages always progress strictly in order from denial to acceptance; grief is deeply individualized and clients frequently revisit stages.',
        dataRows: [
          ['Client snaps at aide after bad news', 'Displacement — redirect negative emotion onto safer target; stay calm', 'Taking irritability personally and reprimanding the client'],
          ['Cultural/spiritual end-of-life care', 'Ask the client/family directly about preferences and rituals', 'Applying cultural stereotypes without asking the individual'],
          ['Adaptive vs maladaptive coping', 'Reinforce paced breathing, exercise, peer support, sleep hygiene', 'Ignoring escalating alcohol misuse or social withdrawal'],
        ],
        retrieval: [
          'Distinguish displacement, projection, rationalization, and sublimation with brief clinical examples.',
          'Why is asking the individual client directly essential to cultural humility?',
          'How does palliative comfort support differ from rushing a bereaved family through grief?',
        ],
        transfer: 'Whenever an NCLEX-PN psychosocial item mentions cultural or religious practices, choose the response that asks the client directly and accommodates safe rituals respectfully.',
        check: {
          prompt: 'After learning her discharge is delayed by three days, a client angrily criticizes the LPN for bringing lukewarm tea. Which defense mechanism is the client demonstrating?',
          choices: [
            'Displacement',
            'Sublimation of anger',
            'Altruism toward staff',
            'Suppression of feelings',
          ],
          answerIndex: 0,
          rationale: 'Displacement redirects frustration from a stressful source (delayed discharge) onto a safer, less threatening target (the nurse and tea), whereas sublimation channels impulses into constructive activity.',
        },
      },
      {
        heading: 'Dementia Care, Delirium Recognition, Sundowning, and Long-Term Care Safety',
        content: 'Distinguishing chronic progressive dementia (Alzheimer\'s disease, vascular dementia) from acute reversible delirium is a high-yield LPN safety skill. Dementia develops gradually over months to years with intact alertness early on, whereas delirium strikes abruptly over hours to days with fluctuating attention, disorientation, and hallucinations triggered by UTIs, hypoxia, dehydration, fecal impaction, or anticholinergic medications—requiring immediate RN/provider escalation. For dementia care and late-afternoon sundowning, maintain predictable routines, soft lighting before dusk, low noise, simple one-step directions, validation therapy, and gentle redirection—never arguing with fixed false beliefs or confronting memories forcefully.',
        keyTerms: ['Acute Reversible Delirium', 'Chronic Progressive Dementia', 'Sundowning Routine', 'Validation & Redirection', 'One-Step Simple Cues'],
        examples: [
          'Report sudden new-onset confusion and visual hallucinations in a previously oriented resident immediately to the RN to screen for UTI or hypoxia.',
          'Validate a resident with Alzheimer\'s who asks for her deceased mother ("You miss your mother very much; tell me about her") before gently redirecting to a calming snack.',
          'Turn on warm room lights before twilight and lower television volume to ease late-afternoon sundowning agitation.',
        ],
        nonExamples: [
          'Arguing repeatedly with a resident who has late-stage dementia by insisting, "Your mother died thirty years ago!"',
          'Giving four complex dressing instructions all at once to a resident with moderate cognitive decline.',
        ],
        misconception: 'Using strict reality orientation ("No, you live in a nursing home, not 1965") with a distressed late-stage dementia resident; confrontation escalates agitation, whereas calm validation plus redirection preserves dignity and safety.',
        dataRows: [
          ['Sudden confusion + fluctuating alertness', 'Delirium (medical emergency cue) -> check vitals/SpO2, report to RN', 'Assuming sudden confusion is normal Alzheimer\'s progression'],
          ['Late-stage resident asks for dead parent', 'Validation therapy + gentle redirection to pleasant activity', 'Repeatedly confronting the resident with painful loss facts'],
          ['Evening sundowning agitation', 'Consistent routine, soft pre-dusk lighting, low noise, calm stroll', 'Bright overhead glare, loud TV, or unnecessary physical restraint'],
        ],
        retrieval: [
          'List three key features separating acute delirium from chronic dementia.',
          'Name four common reversible medical triggers of delirium in older adults.',
          'Why are single-step instructions and validation therapy effective in dementia care?',
        ],
        transfer: 'If a question says an older adult was oriented yesterday and is suddenly confused today, think DELIRIUM -> collect vitals/SpO2/glucose and notify the RN immediately.',
        check: {
          prompt: 'An 80-year-old resident who was alert yesterday suddenly becomes agitated, picks at bedsheets, and cannot focus on simple questions. What is the LPN\'s priority action?',
          choices: [
            'Measure vitals and SpO2, then escalate delirium cues',
            'Document the sudden change as expected chronic Alzheimer progression',
            'Apply bilateral soft wrist restraints before calling the charge nurse',
            'Leave the room dark and recheck the resident at morning shift change',
          ],
          answerIndex: 0,
          rationale: 'Abrupt onset of confusion and inattention over 24 hours indicates acute delirium—often driven by hypoxia, infection, or dehydration—requiring immediate vital-sign/SpO2 data collection and RN notification.',
        },
      },
      {
        heading: 'Behavioral Health Data Collection, Withdrawal Cues, and Crisis Escalation',
        content: 'LPNs collect crucial behavioral-health observations—affect, speech pace, sleep loss, medication adherence, and safety statements—and immediately prioritize physical safety whenever suicidal ideation, self-harm risk, or severe withdrawal appears. Any statement hinting at self-harm ("Soon I won\'t be a burden to anyone") or sudden calm after giving away prized belongings demands direct nonjudgmental inquiry ("Are you having thoughts of hurting yourself?"), continuous 1:1 observation, removal of sharp or ligature hazards, and immediate RN/provider notification—NEVER promising secrecy. Similarly, monitor alcohol withdrawal cues (tremors, diaphoresis, tachycardia, hypertension, hallucinations peaking 24–72 hours after last drink) and opioid overdose cues (pinpoint pupils, RR < 10/min) for urgent escalation and naloxone protocol.',
        keyTerms: ['Direct Suicide Inquiry', 'Continuous 1:1 Safety', 'No Secrecy Promise', 'Alcohol Withdrawal Peaks', 'Opioid Respiratory Cue'],
        examples: [
          'Stay with a resident who expresses hopelessness and gives away a cherished watch, ask directly about self-harm thoughts, and alert the RN immediately.',
          'Report worsening hand tremors, pulse 118 bpm, BP 158/96 mmHg, and tactile hallucinations 36 hours after admission for alcohol cessation.',
          'Recognize respiratory rate 7 breaths/min and pinpoint pupils after opioid dosing as an urgent respiratory emergency requiring immediate emergency help.',
        ],
        nonExamples: [
          'Promising a distressed client to keep suicidal thoughts strictly secret to maintain personal trust.',
          'Leaving a client who just verbalized a suicide plan alone in a room while walking down the hall to look for the RN.',
        ],
        misconception: 'Fearing that asking a client directly about suicidal thoughts will plant the idea; clinical safety standards confirm direct, calm questioning opens life-saving communication and never creates suicidal intent.',
        dataRows: [
          ['Client hints at ending life / gives items', 'Stay with client, ask directly, remove hazards, notify RN immediately', 'Leaving client alone or promising to keep self-harm secret'],
          ['Alcohol withdrawal 24–72h post-drink', 'Tremors, diaphoresis, tachycardia, BP surge -> report for seizure/DTs risk', 'Assuming tremors are benign anxiety without reporting vitals'],
          ['Opioid toxicity (RR < 10, pinpoint)', 'Emergency airway/rescue response + RN/provider for naloxone', 'Letting client "sleep off" shallow 6/min respirations'],
        ],
        retrieval: [
          'Why is sudden peaceful calm paired with giving away valuables a high-priority suicide warning sign?',
          'When do severe alcohol withdrawal symptoms and delirium tremens typically peak?',
          'Why must an LPN stay physically with a suicidal client while signaling for RN assistance?',
        ],
        transfer: 'In behavioral crisis questions, safety ALWAYS trumps secrecy: stay present, ask directly, remove hazards, and escalate immediately to the RN and provider.',
        check: {
          prompt: 'A resident with severe depression hands her wedding ring to the LPN and says, "I finally feel at peace—I won\'t trouble anyone after tonight." What should the LPN do FIRST?',
          choices: [
            'Stay with the resident, ask directly about self-harm, and alert the RN',
            'Thank the resident warmly for feeling more peaceful and lock the ring up',
            'Leave the room immediately to page the physician from the nurses desk',
            'Promise to keep the resident\'s feelings private so she continues trusting staff',
          ],
          answerIndex: 0,
          rationale: 'Giving away treasured items paired with sudden calm and veiled farewell statements signals acute suicide risk; the LPN must remain with the resident, ask directly about self-harm, and summon the RN immediately.',
        },
      },
    ],
  },

  // =========================================================================
  // CHAPTER 4: Physiological Integrity I — Basic Care, Comfort & Pharmacology
  // =========================================================================
  {
    summary: 'Master bedside ADLs, assistive mobility devices, therapeutic diets, ostomy and skin/pressure-injury prevention, safe LPN medication administration across PO/IM/SubQ/topical routes, insulin timing, and practical-nurse dosage calculations.',
    objective: 'Deliver safe daily comfort care, prevent immobility complications, and execute error-free LPN medication administration and dosage calculations while respecting IV scope boundaries.',
    sections: [
      {
        heading: 'ADLs, Safe Mobility, Assistive Devices, Therapeutic Diets, and Ostomy Care',
        content: 'Basic Care and Comfort forms a major foundation of practical nursing. Safe assistive-device mobility follows clear rules: hold a cane on the STRONGER (unaffected) side using COAL (Cane Opposite Affected Leg), advance crutches up stairs with the good leg first ("Up with the Good, Down with the Bad"), keep axilla 2–3 fingerbreadths above crutch pads to avoid brachial-plexus nerve damage, and lift walker/cane safely without pulling up on unstable rails. For dysphagia, seat clients upright at 90 degrees, encourage chin-tuck swallowing, use prescribed thickened liquids, and keep upright 30–45 minutes post-meal. Therapeutic diets match physiology: low-sodium (<2 g/day) for heart failure, low-potassium/low-phosphorus for CKD, high-protein/vitamin C for wound healing, and gluten-free (no wheat, barley, rye) for celiac disease. Healthy ostomy stomas appear moist and beefy red; pale, dusky, or black stomas signal ischemia and require immediate RN/provider notification.',
        keyTerms: ['COAL Cane Rule', 'Crutch Stairs Up-Good', 'Dysphagia Chin-Tuck', 'Therapeutic Diet Rules', 'Beefy Red vs Dusky Stoma'],
        examples: [
          'Reinforce holding a single-point cane in the right hand for a resident recovering from left knee arthroplasty.',
          'Empty a colostomy pouch when it reaches one-third to one-half full and cut the skin barrier 1/8 inch (2–3 mm) larger than the stoma.',
          'Report a dark purple, dry colostomy stoma immediately to the RN as an urgent circulatory compromise cue.',
        ],
        nonExamples: [
          'Placing weight directly onto axillary crutch pads instead of supporting weight on the handgrips.',
          'Offering a clear-liquid straw drink to a stroke client with known thin-liquid aspiration risk.',
        ],
        misconception: 'Assuming a cane belongs on the weak side to prop up the injured leg; holding the cane on the STRONG side widens the base of support and mirrors natural reciprocal arm swing.',
        dataRows: [
          ['Cane & crutch stair rules', 'COAL (cane on strong side); stairs: Up-Good, Down-Bad; weight on hands', 'Holding cane on weak side or resting armpits on crutch pads'],
          ['Healthy vs ischemic stoma', 'Moist beefy red = normal; dusky/purple/black = report ischemia urgently', 'Waiting 24 hours to report a darkened cyanotic stoma'],
          ['Therapeutic nutrition matching', 'HF: low Na+; CKD: low K+/PO4; Celiac: no wheat/barley/rye; Wounds: protein+Vit C', 'Serving rye toast to celiac or bananas/salt-substitutes to CKD'],
        ],
        retrieval: [
          'Explain the COAL rule and the exact stair sequence for crutches.',
          'When should an ostomy pouch be emptied, and what stoma color demands immediate escalation?',
          'Which three grains must be eliminated strictly in a celiac-disease diet?',
        ],
        transfer: 'Remember three comfort-safety anchors: strong-side cane, 90-degree dysphagia positioning without straws, and beefy-red stoma = healthy vs dusky/pale = report now.',
        check: {
          prompt: 'Which stoma observation during routine morning ostomy care requires immediate reporting to the RN and provider?',
          choices: [
            'A dark purple, dry stoma with reduced skin warmth',
            'A moist, beefy-red stoma with minimal light pink mucus',
            'A soft, formed brown stool inside a descending colostomy pouch',
            'Slight mild swelling of a freshly created 2-day-old stoma',
          ],
          answerIndex: 0,
          rationale: 'A dark purple, dusky, or black stoma indicates compromised arterial blood supply and impending necrosis, requiring urgent RN and surgical provider notification.',
        },
      },
      {
        heading: 'Skin Integrity, Pressure Injury Staging, Pain Comfort, and Restorative Sleep',
        content: 'Preventing pressure injuries in immobile clients saves lives and morbidity: reposition bedbound residents at least every 2 hours (and chair-bound residents every hour with weight shifts every 15 minutes), keep head of bed at or below 30 degrees when tolerated to curb shear, float heels off the mattress, keep skin clean and dry, and track Braden Scale risk (scores <= 18 indicate risk; lower scores = higher risk). Staging distinguishes Stage 1 (intact skin with non-blanchable erythema—NEVER massage reddened bony prominences!), Stage 2 (partial-thickness dermis loss or intact/ruptured serum blister), Stage 3 (full-thickness subcutaneous fat visible), Stage 4 (exposed bone, tendon, or muscle), and Unstageable (base obscured by slough/eschar). Pair pharmacologic pain relief with non-pharmacologic comfort (positioning, warm/cool packs per order, calm lighting, uninterrupted sleep clusters) and reassess pain 30–60 minutes after oral analgesics.',
        keyTerms: ['q2h Repositioning', 'Braden Score <=18 Risk', 'Never Massage Stage 1', 'Pressure Stages 1-4', 'Post-Analgesic Reassessment'],
        examples: [
          'Float a bedbound resident\'s heels off the bed using a pillow under the calves rather than a donut cushion.',
          'Identify intact reddened sacral skin that does not blanch under light fingertip pressure as a Stage 1 pressure injury and offload pressure immediately.',
          'Reassess a resident\'s 0–10 pain score 45 minutes after administering scheduled oral acetaminophen.',
        ],
        nonExamples: [
          'Vigorously massaging a reddened non-blanchable sacral area to "improve circulation" (causes deeper tissue trauma).',
          'Using an inflated ring/donut cushion under the coccyx (concentrates pressure around the ring edge and reduces venous return).',
        ],
        misconception: 'Thinking a higher Braden Scale score means higher ulcer risk; the Braden Scale runs from 6 to 23 where LOWER scores signify GREATER pressure-injury risk.',
        dataRows: [
          ['Stage 1 non-blanchable redness', 'Offload pressure q2h, protect moisture barrier, NEVER massage redness', 'Massaging reddened sacrum or placing ring donut cushion'],
          ['Stage 2 vs Stage 3 vs Stage 4', 'Stg 2: dermis/blister; Stg 3: subQ fat; Stg 4: bone/tendon/muscle', 'Staging eschar-covered ulcer as Stage 4 (it is Unstageable)'],
          ['Braden Scale interpretation', 'Range 6–23; <=18 at risk, <=12 high risk -> intensive offloading', 'Assuming Braden 21 is higher risk than Braden 11'],
        ],
        retrieval: [
          'Why is massaging non-blanchable Stage 1 erythema harmful?',
          'Differentiate Stage 2, Stage 3, Stage 4, and Unstageable pressure injuries.',
          'What Braden Scale score signals elevated pressure-injury risk?',
        ],
        transfer: 'On skin-integrity items, immediately eliminate "massage reddened area," "donut cushion," and "reposition every 4 hours"; choose q2h turning, floated heels, moisture barrier, and protein/hydration support.',
        check: {
          prompt: 'During morning bath care, an LPN notes an intact, reddened area over a bedbound resident\'s sacrum that stays red when pressed gently. What is the best action?',
          choices: [
            'Offload sacral pressure with q2h side turning and report to the RN',
            'Massage the reddened sacral skin briskly with lotion to restore blood flow',
            'Place an inflatable rubber ring donut cushion directly under the sacrum',
            'Elevate the head of the bed to 60 degrees continuously throughout the day',
          ],
          answerIndex: 0,
          rationale: 'Intact non-blanchable erythema defines a Stage 1 pressure injury; immediate pressure offloading, q2h repositioning, skin protection, and RN notification prevent progression, whereas massaging, donuts, and high HOB shear worsen injury.',
        },
      },
      {
        heading: 'Safe Medication Administration (6 Rights, PO/IM/SubQ/Topical, and LPN IV Scope)',
        content: 'Every LPN medication pass enforces the Six Rights (Right Client using two identifiers, Right Drug, Right Dose, Right Route, Right Time, Right Documentation) plus verifying allergies and holding/clarifying unsafe orders. Route mastery is essential: oral extended-release (ER/XR/SR) and enteric-coated tablets must NEVER be crushed; Z-track IM technique seals irritating meds (like iron dextran) in the ventrogluteal muscle (max ~3 mL in healthy adult ventrogluteal, max 1 mL deltoid, 90° angle); SubQ injections (insulin, heparin, enoxaparin) use 45°–90° angles in abdomen/outer arm/thigh with volumes <= 1 mL (never aspirate or massage heparin/enoxaparin to prevent hematoma!). For adult ear drops, pull pinna UP and BACK (children < 3 years: DOWN and BACK); eye drops go into the lower conjunctival sac with gentle nasolacrimal punctal pressure. LPN IV scope varies by state but generally EXCLUDES IV push meds, initiating blood products, TPN, and central-line vasoactive titration.',
        keyTerms: ['Six Rights + 2 IDs', 'Never Crush ER/EC Tabs', 'Ventrogluteal Z-Track IM', 'SubQ Heparin No Massage', 'LPN IV Scope Limits'],
        examples: [
          'Pull the auricle UP and BACK before instilling room-temperature eardrops in a 54-year-old adult.',
          'Inject enoxaparin subcutaneously into the anterolateral abdomen at 90° without expelling the factory air bubble and without massaging afterward.',
          'Hold a crushed-medication request for metoprolol succinate ER and ask the provider/pharmacist for an immediate-release or liquid alternative.',
        ],
        nonExamples: [
          'Crushing an enteric-coated aspirin or extended-release oxycodone tablet to mix into applesauce.',
          'Aspirating and rubbing an abdominal subcutaneous heparin injection site briskly after withdrawing the needle.',
        ],
        misconception: 'Assuming an LPN can administer IV-push morphine or start a packed red blood cell transfusion whenever a unit is busy; IV push narcotics and blood-product initiation are standard RN-exclusive responsibilities.',
        dataRows: [
          ['Adult vs child < 3 yr ear drops', 'Adult: UP & BACK; child < 3 yr: DOWN & BACK; warm to room temp', 'Using cold drops (causes vertigo) or wrong pinna pull direction'],
          ['IM vs SubQ site & volume rules', 'IM 90° (ventrogluteal <=3 mL, deltoid <=1 mL); SubQ 45–90° (<=1 mL)', 'Injecting 2.5 mL into deltoid or massaging SubQ heparin'],
          ['ER / XR / Enteric-Coated tablets', 'NEVER crush or open -> causes dose dumping or gastric burn', 'Crushing ER tablets for a resident with dysphagia'],
        ],
        retrieval: [
          'What maximum IM volume is safe in an adult deltoid versus ventrogluteal muscle?',
          'Why must subcutaneous heparin and enoxaparin sites NEVER be massaged after injection?',
          'State the exact ear-drop pinna direction for adults versus toddlers under age 3.',
        ],
        transfer: 'Check route safety first on pharmacology questions: never crush ER/EC, never massage SubQ anticoagulants, pull adult pinna up/back, and escalate IV push or blood initiation to the RN.',
        check: {
          prompt: 'Which oral medication ordered for a resident with dysphagia must the LPN NOT crush to mix in applesauce?',
          choices: [
            'Metoprolol 50 mg extended-release (ER) tablet',
            'Acetaminophen 325 mg uncoated immediate-release tablet',
            'Furosemide 20 mg scored immediate-release tablet',
            'Levothyroxine 50 mcg immediate-release scored tablet',
          ],
          answerIndex: 0,
          rationale: 'Crushing an extended-release (ER) tablet destroys its controlled-release matrix and dumps the entire 24-hour dose at once, risking severe bradycardia and hypotension; contact the provider/pharmacist for a suitable formulation.',
        },
      },
      {
        heading: 'Practical Nurse Dosage Calculations, Insulin Profiles, and Adverse Effect Reporting',
        content: 'Accurate bedside math protects clients from catastrophic dosing errors. Master core LPN calculations: Desired/Have * Quantity for tablets/liquids, weight conversion (`kg = lb / 2.2`), pediatric `mg/kg` verification, gravity IV drip rates (`gtt/min = [mL * dropFactor] / minutes`), and electronic pump `mL/hr = total mL / hours`. High-alert medications require extra vigilance and independent double-checks: know insulin onset/peak profiles—Rapid-acting (lispro/aspart: onset 15 min, peak 1–2 hr -> serve food immediately!), Short-acting (Regular: onset 30 min, peak 2–4 hr), Intermediate (NPH: cloudy, onset 2–4 hr, peak 4–10 hr; mix Clear-before-Cloudy "RN" = Regular before NPH), and Long-acting (glargine/detemir: peakless, NEVER mix in syringe). Also monitor apical pulse 1 full minute before digoxin (hold < 60 bpm in adults), check BP/HR before beta blockers, and watch warfarin bleeding/INR or opioid respiratory depression.',
        keyTerms: ['Desired Over Have Math', 'Gravity IV gtt/min', 'Insulin Clear-Before-Cloudy', 'Rapid Insulin Peak 1-2h', 'Digoxin Apical <60 Hold'],
        examples: [
          'Calculate oral dose: ordered 375 mg, available 250 mg/5 mL -> `(375 / 250) * 5 = 7.5 mL`.',
          'Compute gravity drip rate: 500 mL over 4 hours (240 min) with 15 gtt/mL tubing -> `(500 * 15) / 240 = 31.25 -> 31 gtt/min`.',
          'Draw clear Regular insulin into the syringe FIRST before drawing cloudy NPH insulin (after injecting air into NPH then Regular).',
        ],
        nonExamples: [
          'Mixing long-acting insulin glargine in the same syringe with rapid-acting insulin lispro.',
          'Giving scheduled oral digoxin to an adult whose 1-minute apical pulse measures 52 bpm without holding and notifying the RN/provider.',
        ],
        misconception: 'Thinking NPH insulin peaks immediately after breakfast; NPH peaks 4 to 10 hours later (mid-afternoon), whereas rapid-acting lispro peaks in 1–2 hours and requires food on the tray right away.',
        dataRows: [
          ['Rapid (lispro) vs Regular vs NPH', 'Lispro: 15m/1–2h; Regular: 30m/2–4h; NPH: 2–4h/4–10h; Glargine: no peak', 'Giving lispro 45 min before tray arrives or mixing glargine'],
          ['Mixing Regular + NPH in one syringe', 'Air into NPH -> Air into Regular -> Draw CLEAR (Reg) -> Draw CLOUDY (NPH)', 'Drawing cloudy NPH first and contaminating the Regular vial'],
          ['Digoxin & beta-blocker hold cues', 'Count apical pulse 60 sec; adult HR < 60 bpm -> hold & notify RN/provider', 'Checking a 15-second radial pulse before digoxin'],
        ],
        retrieval: [
          'What is the exact sequence for injecting air and drawing up Regular + NPH insulin in a single syringe?',
          'Compute `gtt/min` for 1,000 mL infused over 8 hours with a 10 gtt/mL macrodrip set.',
          'Why must an LPN verify the client\'s meal tray is present before injecting rapid-acting insulin aspart?',
        ],
        transfer: 'Always double-check units on dosage items (hours vs minutes, mg vs mcg, lb vs kg) and round final gravity drop rates to the nearest whole drop per minute.',
        check: {
          prompt: 'A provider orders 12 units of NPH insulin and 6 units of Regular insulin subcutaneously before breakfast. In what order should the LPN draw the two insulins into one syringe?',
          choices: [
            'Withdraw clear Regular first, then cloudy NPH',
            'Draw up 12 units of cloudy NPH insulin before 6 units of clear Regular',
            'Shake the NPH vial vigorously and mix both with long-acting glargine',
            'Inject air into Regular first, then draw NPH before Regular',
          ],
          answerIndex: 0,
          rationale: 'Use the "Clear before Cloudy" (RN: Regular before NPH) rule after gently rolling (never shaking) the NPH vial so protamine suspension never contaminates the clear Regular insulin vial.',
        },
      },
    ],
  },

  // =========================================================================
  // CHAPTER 5: Physiological Integrity II — Risk Reduction & Adaptation
  // =========================================================================
  {
    summary: 'Master practical-nursing vital-sign trend monitoring, glucometry, specimen collection, diagnostic prep, critical lab thresholds, stable chronic-disease exacerbation reporting, sterile wound/tracheostomy care, oxygen safety, and net fluid I&O balance.',
    objective: 'Collect accurate physiological data, spot early clinical deterioration across chronic and postoperative clients, execute sterile wound/airway skills safely, and compute net fluid balance accurately.',
    sections: [
      {
        heading: 'Vital Sign Trends, Neuro Checks, Point-of-Care Glucometry, and Specimen Collection',
        content: 'Accurate vital-sign and specimen collection gives the clinical team its earliest warning of deterioration. Normal adult ranges: Temp 36.5°C–37.5°C, HR 60–100 bpm, RR 12–20 breaths/min, BP < 120/80 mmHg, SpO2 >= 95% (88%–92% chronic COPD target per order). Use an appropriately sized BP cuff (bladder width ~40% of arm circumference; too small yields falsely HIGH readings, too large yields falsely LOW readings) and avoid blood pressures or venipuncture on an arm with a dialysis AV fistula or ipsilateral mastectomy lymph-node dissection. For capillary glucometry, wash hands with warm soap and water, puncture the lateral fingertip aspect (less painful than the pad), wipe away the first drop if required by meter instructions, and immediately act on blood glucose < 70 mg/dL using the 15-15 Rule (15 g fast carbs for alert client, recheck in 15 min). Collect clean-catch midstream urine after front-to-back cleansing and collect sputum specimens early in the morning before breakfast.',
        keyTerms: ['BP Cuff Sizing Error', 'AV Fistula Arm Precaution', '15-15 Hypoglycemia Rule', 'Midstream Clean-Catch Urine', 'Early Morning Sputum'],
        examples: [
          'Check a diabetic resident who becomes shaky and diaphoretic (BG 58 mg/dL); give 4 oz (120 mL) fruit juice, recheck glucose in 15 minutes, and notify the RN.',
          'Post a clear "Limb Alert — No BP or Venipuncture" sign above the left arm of a resident with a left arteriovenous hemodialysis fistula.',
          'Take a blood pressure on the opposite arm when a standard adult cuff proves too narrow for a client\'s upper arm to prevent a falsely elevated reading.',
        ],
        nonExamples: [
          'Giving oral orange juice to an unresponsive hypoglycemic resident (severe aspiration hazard—call RN/emergency team for IV dextrose or IM glucagon).',
          'Collecting a sterile urine culture specimen directly from the bottom drainage spout of an overnight Foley collection bag.',
        ],
        misconception: 'Assuming an oversized BP cuff reads artificially high; an oversized cuff gives a falsely LOW pressure, whereas an undersized cuff requires extra inflation and reads falsely HIGH.',
        dataRows: [
          ['BP cuff too small vs too large', 'Too small = falsely HIGH BP; too large = falsely LOW BP', 'Using narrow cuff on large arm and treating false hypertension'],
          ['BG < 70 mg/dL (alert vs unresponsive)', 'Alert: 15 g quick carb (4 oz juice), recheck 15 min; Unresponsive: NPO + RN/IM glucagon', 'Pouring juice into an unresponsive client\'s mouth'],
          ['Sterile Foley urine culture', 'Clamp tubing briefly, disinfect needleless sampling port, draw fresh urine', 'Draining stagnant specimen from collection bag spigot'],
        ],
        retrieval: [
          'How does using a blood-pressure cuff that is too narrow distort the systolic reading?',
          'State the exact 15-15 Rule for a conscious client with blood glucose 62 mg/dL.',
          'Where on an indwelling catheter system must a sterile urine culture be drawn?',
        ],
        transfer: 'Verify limb restrictions before every BP/blood draw (AV fistula, mastectomy/lymphedema), check alertness before oral glucose, and sample urine only from a disinfected port.',
        check: {
          prompt: 'An LPN collects a fingerstick blood glucose of 56 mg/dL on an awake, shaky diabetic resident. What is the immediate priority action?',
          choices: [
            'Give 15 g fast carbs (4 oz juice), recheck in 15 min',
            'Administer the resident\'s scheduled rapid-acting insulin dose right away',
            'Give a high-fat peanut butter sandwich and recheck in two hours',
            'Have the resident walk down the corridor before retesting glucose',
          ],
          answerIndex: 0,
          rationale: 'For an alert client with blood glucose < 70 mg/dL, the 15-15 Rule delivers 15 g of rapid-acting simple carbohydrate (4 oz juice or glucose tablets) followed by a 15-minute recheck and RN notification.',
        },
      },
      {
        heading: 'Diagnostic Prep, Therapeutic Lab Thresholds, and Post-Operative Data Collection',
        content: 'LPNs reinforce diagnostic preparation—verifying NPO status before anesthesia or upper endoscopy, screening for contrast dye/shellfish/iodine allergy and metformin hold orders prior to IV iodinated CT contrast (protects kidneys from lactic acidosis), and removing all metal before MRI scans. Recognize core critical laboratory ranges so abnormal reports trigger immediate RN/provider escalation: Potassium (`3.5–5.0 mEq/L`—both `<3.5` and `>5.0` risk lethal arrhythmias!), Sodium (`135–145 mEq/L`), Fasting Glucose (`70–99 mg/dL`), HbA1c (`<5.7%` normal; `<7%` diabetic target), Hemoglobin (`12–16 g/dL` F, `14–18 g/dL` M), Platelets (`150,000–400,000/µL`), WBC (`4,500–11,000/µL`), Creatinine (`0.6–1.2 mg/dL`), and therapeutic Warfarin INR (`2.0–3.0`). Postoperatively, monitor airway/SpO2, surgical dressings for bright-red bleeding, bowel sounds, calf redness/swelling (DVT), and reinforce incentive spirometry (10 slow deep breaths/hr) plus splinted coughing to prevent atelectasis.',
        keyTerms: ['Potassium 3.5-5.0 mEq/L', 'Warfarin INR 2.0-3.0', 'CT Contrast Metformin Hold', 'MRI Metal Screening', 'Incentive Spirometry'],
        examples: [
          'Report a serum potassium of 5.9 mEq/L immediately to the RN because hyperkalemia threatens lethal cardiac dysrhythmias.',
          'Reinforce slow deep inhalation (not blowing out!) on an incentive spirometer 10 times every hour while awake after abdominal surgery.',
          'Verify whether a client scheduled for MRI has a cardiac pacemaker, cochlear implant, or metallic shrapnel before transport.',
        ],
        nonExamples: [
          'Instructing a postoperative client to blow forcefully into the incentive spirometer mouthpiece instead of inhaling slowly.',
          'Ignoring a client\'s INR of 5.4 and bright hematuria before giving an evening warfarin tablet.',
        ],
        misconception: 'Thinking clients blow OUT into an incentive spirometer; incentive spirometry requires slow, sustained INHALATION to expand collapsed alveoli and prevent postoperative atelectasis.',
        dataRows: [
          ['Critical K+ (<3.5 or >5.0 mEq/L)', 'Report immediately to RN -> cardiac dysrhythmia hazard', 'Giving scheduled KCl supplement when K+ is 5.4 mEq/L'],
          ['Warfarin INR > 3.5 or bleeding', 'Hold dose, report to RN/provider (antidote = Vitamin K)', 'Administering warfarin with INR 5.2 and bleeding gums'],
          ['IV contrast CT & MRI prep', 'CT contrast: check creatinine/allergy/metformin hold; MRI: zero metal', 'Sending client with ferrous metal implant into MRI suite'],
        ],
        retrieval: [
          'State normal adult reference ranges for serum potassium, sodium, platelets, and therapeutic warfarin INR.',
          'Why is metformin routinely held around IV iodinated CT contrast procedures?',
          'Describe proper breathing direction and frequency for postoperative incentive spirometry.',
        ],
        transfer: 'Scan lab values fast: abnormal potassium (`<3.5` or `>5.0`), high INR (`>3.5`), low platelets (`<100k`), or dropping hemoglobin/SpO2 ALWAYS trigger immediate RN escalation.',
        check: {
          prompt: 'Which morning laboratory result on an assigned resident requires the LPN to hold scheduled medication and notify the RN immediately?',
          choices: [
            'Serum potassium 5.8 mEq/L before oral KCl',
            'Serum sodium of 140 mEq/L before a scheduled multivitamin capsule',
            'Fasting blood glucose of 88 mg/dL before routine morning vitals',
            'Platelet count of 240,000/µL before an evening stool softener',
          ],
          answerIndex: 0,
          rationale: 'A potassium level of 5.8 mEq/L exceeds the 3.5–5.0 mEq/L normal range and carries serious cardiac arrhythmia risk; giving extra potassium chloride would be dangerous, so hold and escalate immediately.',
        },
      },
      {
        heading: 'Stable Chronic Disease Monitoring (COPD, Heart Failure, Diabetes, CKD) and Escalation',
        content: 'LPNs care daily for residents managing chronic cardiopulmonary, endocrine, and renal conditions—spotting subtle exacerbation cues early before crisis develops. In COPD, reinforce pursed-lip breathing (prolongs exhalation to release trapped air), tripod positioning, high-calorie small meals, and low-flow oxygen per order (target SpO2 88%–92%). In Heart Failure, collect DAILY morning weights at the same time in similar clothing—report a gain of >= 2 lb (0.9 kg) in 24 hours or >= 5 lb (2.3 kg) in one week, new crackles, orthopnea, or pitting edema immediately! In Diabetes, distinguish hypoglycemia (cold, clammy, shaky, BG < 70) from hyperglycemia/DKA (polyuria, polydipsia, fruity breath, Kussmaul breathing, BG > 250) and reinforce sick-day hydration without stopping basal insulin. In Chronic Kidney Disease, monitor strict fluid limits, check AV fistula bruit/thrill daily, and report rising edema or dyspnea.',
        keyTerms: ['HF Daily Weight >=2 lb', 'COPD Pursed-Lip Breathing', 'Cold/Clammy Hypoglycemia', 'AV Fistula Thrill/Bruit', 'Chronic Exacerbation Escalation'],
        examples: [
          'Report a 3.2 lb overnight weight gain and new bilateral ankle pitting edema in a heart-failure resident immediately to the RN.',
          'Coach a dyspneic COPD resident to inhale gently through the nose and exhale slowly through pursed lips twice as long.',
          'Palpate a vibrating thrill and auscultate a swishing bruit over a dialysis resident\'s AV fistula; absent thrill/bruit = report immediately!',
        ],
        nonExamples: [
          'Increasing a chronic COPD resident\'s oxygen flow from 2 L/min to 10 L/min without an order when SpO2 is 90%.',
          'Waiting until the weekly Friday weight check when a heart-failure resident develops new orthopnea on Tuesday.',
        ],
        misconception: 'Assuming a heart-failure resident\'s weight gain of 3 pounds overnight is dietary fat gain; rapid 24-hour weight gain reflects acute fluid retention (`1 L water ≈ 2.2 lb`) signaling worsening heart failure.',
        dataRows: [
          ['Heart failure daily weight cue', 'Gain >= 2 lb/day or >= 5 lb/week -> report fluid overload to RN', 'Treating 3 lb overnight gain as harmless snack calories'],
          ['COPD breathing & O2 target', 'Pursed-lip exhalation, upright tripod, low-flow O2 (SpO2 88–92%)', 'Cranking O2 high unprescribed on stable COPD at 90% SpO2'],
          ['Dialysis AV fistula daily check', 'Palpate thrill + auscultate bruit; NO BP/labs on that arm', 'Ignoring a silent, non-vibrating fistula (indicates thrombosis)'],
        ],
        retrieval: [
          'What exact 24-hour and 7-day weight gains require reporting in heart failure?',
          'How does pursed-lip breathing physiologically help a resident with COPD?',
          'What two findings confirm patency of a hemodialysis AV fistula?',
        ],
        transfer: 'Remember the classic rhyme: "Cold and clammy, need some candy (BG < 70); hot and dry, sugar high!" and "2 lb in a day or 5 in a week = report HF fluid peak."',
        check: {
          prompt: 'Which morning finding in a resident with chronic heart failure requires immediate escalation to the supervising RN?',
          choices: [
            'A 3.0 lb overnight gain with new fine lung crackles',
            'A stable morning weight within 0.4 lb of yesterday\'s baseline',
            'A resting radial pulse of 74 bpm and blood pressure of 118/72 mmHg',
            'Clear bilateral breath sounds and no ankle pitting edema',
          ],
          answerIndex: 0,
          rationale: 'Gaining 2 lb or more in 24 hours (especially with pulmonary crackles) signals acute fluid retention and decompensating heart failure (`1 L fluid ≈ 2.2 lb`), demanding immediate RN/provider notification.',
        },
      },
      {
        heading: 'Sterile Wound Care, Tracheostomy Suctioning, Oxygen Delivery, and Fluid Balance',
        content: 'LPNs execute essential bedside procedures requiring strict asepsis and airway vigilance. Clean surgical wounds from least contaminated (center incision) outward using one swipe per sterile gauze; recognize evisceration (protruding internal organs after dehiscence) as an emergency—cover gently with sterile saline-soaked gauze, flex knees in low-Fowler position, and call the RN/surgeon immediately (NEVER reinsert organs!). During sterile tracheostomy suctioning, pre-oxygenate first, insert catheter WITHOUT suction, apply intermittent suction ONLY while withdrawing for <= 10–15 seconds per pass, keep a spare obturator and identical/one-size-smaller trach tube at bedside, and allow recovery between passes. Match oxygen devices safely (nasal cannula 1–6 L/min, simple mask 5–10 L/min, non-rebreather 10–15 L/min with inflated reservoir bag; enforce "No Smoking / No petroleum jelly" fire safety). Track strict 24-hour Intake and Output (I&O) accurately (normal adult urine output >= 30 mL/hr; report < 30 mL/hr promptly!).',
        keyTerms: ['Clean-to-Dirty Wound Swipe', 'Evisceration Saline Gauze', 'Suction <=10-15s On Withdrawal', 'Adult UOP >=30 mL/hr', 'O2 Fire & No Petroleum'],
        examples: [
          'Apply intermittent tracheostomy suction only while rotating and withdrawing the sterile catheter for no longer than 10 seconds.',
          'Calculate 8-hour net fluid balance: total intake `1,450 mL` minus total output `1,100 mL` = `+350 mL` net positive balance.',
          'Report urine output of 45 mL over 2 consecutive hours (`22.5 mL/hr < 30 mL/hr`) immediately to the RN as an oliguria/perfusion cue.',
        ],
        nonExamples: [
          'Applying continuous suction while advancing a suction catheter down a tracheostomy tube (causes severe tracheal mucosa trauma and hypoxia).',
          'Using petroleum-based Vaseline jelly on a client\'s dry lips while receiving nasal-cannula oxygen (combustible fire risk—use water-soluble lubricant!).',
        ],
        misconception: 'Thinking petroleum jelly is safe on lips during oxygen therapy; oil-based petroleum products ignite rapidly in oxygen-enriched air—always use water-based lip moisturizer.',
        dataRows: [
          ['Wound evisceration emergency', 'Cover with sterile saline-moistened gauze, knees flexed, summon RN/MD', 'Attempting to push protruding bowel gently back inside'],
          ['Tracheostomy suctioning rule', 'Pre-oxygenate, insert NO suction, withdraw WITH suction <=10–15 sec', 'Suctioning continuously for 30 seconds while pushing catheter in'],
          ['Adult minimum urine output', '>= 30 mL/hr (240 mL per 8h shift); < 30 mL/hr = report oliguria', 'Waiting until end of 12-hour shift to report 15 mL/hr output'],
        ],
        retrieval: [
          'What immediate bedside action protects protruding organs during surgical wound evisceration?',
          'How long may each tracheostomy suction pass last, and when is suction applied?',
          'What minimum hourly urine output confirms adequate adult renal perfusion?',
        ],
        transfer: 'Check airway and fluid math carefully: suction <= 10–15 seconds on withdrawal only, water-based lip care with O2, saline gauze on evisceration, and adult urine output >= 30 mL/hr.',
        check: {
          prompt: 'During sterile tracheostomy suctioning of a stable resident, which technique prevents mucosal injury and severe hypoxia?',
          choices: [
            'Use brief intermittent vacuum on withdrawal (<= 10 s)',
            'Apply continuous suction while inserting the catheter down to the carina',
            'Perform five rapid back-to-back suction passes without pause',
            'Use petroleum jelly on the catheter tip before entering the airway',
          ],
          answerIndex: 0,
          rationale: 'Safe sterile suctioning pre-oxygenates, advances with zero suction, and applies intermittent suction strictly during withdrawal for 10–15 seconds max to prevent hypoxia and tracheal mucosal trauma.',
        },
      },
    ],
  },
];

function buildNclexPnDiagrams(chapters) {
  const specs = [
    {
      chapterIdx: 0,
      sectionIdx: 0,
      id: 'nclexpn-diag-01',
      title: 'LPN/LVN Scope, Delegation, and CDC Isolation Decision Map',
      altText: 'Flow diagram distinguishing RN-exclusive tasks, LPN/LVN stable care and data collection, UAP non-invasive duties, and CDC Contact, Droplet, and Airborne isolation safeguards.',
      steps: [
        'Screen client stability first: newly unstable airway, bleeding, or acute confusion -> escalate immediately to RN/provider.',
        'LPN/LVN scope: focused data collection, stable predictable care, PO/IM/SubQ/topical meds, sterile dressings, reinforcing RN teaching.',
        'UAP delegation: standardized non-invasive hygiene, ADLs, bedmaking, and routine vitals/I&O on stable clients only.',
        'Isolation tier: Contact (gown/gloves; soap+water for C. diff), Droplet (surgical mask <=3 ft), Airborne (AIIR room + N95).',
      ],
      boxes: ['1. Screen Stability', '2. LPN Stable Scope', '3. UAP Routine ADLs', '4. Escalate RN + PPE'],
      fill: '#ecfdf5',
      stroke: '#047857',
    },
    {
      chapterIdx: 1,
      sectionIdx: 0,
      id: 'nclexpn-diag-02',
      title: 'Maternal-Newborn Data Collection & Lifespan Safety Flow',
      altText: 'Linear clinical pathway linking prenatal warning cues, BUBBLE-HE postpartum checks, newborn warmth and safe sleep, and CDC immunization reinforcement.',
      steps: [
        'Prenatal red flags: BP >= 140/90 with headache/vision changes (preeclampsia) or painless late bleeding (previa—no vaginal exam) -> report immediately.',
        'Postpartum BUBBLE-HE: displaced boggy fundus right of midline indicates full bladder -> massage fundus and assist voiding.',
        'Newborn safety: prevent cold stress, place supine on firm bare crib mattress, and escalate any jaundice under 24 hours of life.',
        'Immunization check: mild afebrile cold is NOT a deferral; avoid live MMR/Varicella in pregnancy or severe immunocompromise.',
      ],
      boxes: ['1. Prenatal Cues', '2. BUBBLE-HE Check', '3. Back-to-Sleep', '4. Vaccine Screen'],
      fill: '#eff6ff',
      stroke: '#1d4ed8',
    },
    {
      chapterIdx: 2,
      sectionIdx: 2,
      id: 'nclexpn-diag-03',
      title: 'Therapeutic Communication, Delirium Triage & Crisis Safety Map',
      altText: 'Decision map contrasting acute reversible delirium versus chronic dementia, therapeutic reflection versus non-therapeutic blocks, and 1:1 suicide crisis safety.',
      steps: [
        'Therapeutic stance: validate feelings with open-ended reflection; eliminate "Why?", false reassurance, and abrupt topic shifts.',
        'Delirium vs Dementia: sudden fluctuating confusion over hours signals medical delirium (UTI/hypoxia) -> check vitals/SpO2 and report to RN.',
        'Dementia & sundowning: soft pre-dusk lighting, calm one-step cues, validation therapy, and gentle redirection—never argue.',
        'Self-harm or severe withdrawal cues: remain with client (1:1 safety), ask directly, remove hazards, never promise secrecy, alert RN.',
      ],
      boxes: ['1. Reflect Feelings', '2. Acute Delirium?', '3. Validate & Redirect', '4. 1:1 Crisis Safety'],
      fill: '#f5f3ff',
      stroke: '#6d28d9',
    },
    {
      chapterIdx: 3,
      sectionIdx: 2,
      id: 'nclexpn-diag-04',
      title: 'LPN Safe Medication Pass, Insulin Timing & Dosage Math Sequence',
      altText: 'Four-step practical nursing medication workflow covering Six Rights verification, route safeguards, Clear-before-Cloudy insulin mixing, and dosage verification.',
      steps: [
        'Verify Six Rights with two client identifiers, check allergies, and never crush extended-release (ER/XR) or enteric-coated tablets.',
        'Enforce route limits: ventrogluteal IM <= 3 mL, deltoid <= 1 mL, SubQ <= 1 mL (no massage for heparin/enoxaparin), adult pinna UP & BACK.',
        'Insulin safety: draw CLEAR Regular before CLOUDY NPH; serve food immediately with rapid lispro/aspart; never mix glargine.',
        'Verify math: Desired/Have * Qty, kg = lb/2.2, gtt/min = (mL * factor)/min; count apical pulse 60 sec before digoxin (hold < 60).',
      ],
      boxes: ['1. Six Rights + IDs', '2. Route Safety', '3. Clear -> Cloudy', '4. Math + Hold Cues'],
      fill: '#fffbeb',
      stroke: '#b45309',
    },
    {
      chapterIdx: 4,
      sectionIdx: 2,
      id: 'nclexpn-diag-05',
      title: 'Bedside Deterioration, Critical Labs & Airway/Fluid Escalation Map',
      altText: 'Clinical escalation diagram integrating vital-sign and glucose thresholds, critical potassium and INR labs, heart-failure daily weights, and sterile suctioning/I&O checks.',
      steps: [
        'Hypoglycemia (<70 mg/dL): alert client gets 15 g fast carbs (4 oz juice) + 15-min recheck; unresponsive client stays NPO with emergency RN escalation.',
        'Critical labs: report K+ <3.5 or >5.0 mEq/L, Warfarin INR >3.5, or active bleeding immediately before administering related meds.',
        'Chronic exacerbations: report HF gain >= 2 lb/day or >= 5 lb/week, absent AV fistula thrill/bruit, or COPD distress promptly.',
        'Airway & fluid safety: suction tracheostomy <= 10–15 s on withdrawal only; cover evisceration with sterile saline gauze; report adult UOP < 30 mL/hr.',
      ],
      boxes: ['1. Vitals & 15-15', '2. Critical Labs', '3. HF / COPD Cues', '4. Airway & UOP>=30'],
      fill: '#fef2f2',
      stroke: '#b91c1c',
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const spec of specs) {
    const ch = chapters[spec.chapterIdx];
    const sec = ch.sections[spec.sectionIdx];
    const svgBoxes = spec.boxes.map((label, i) => {
      const x = 16 + i * 168;
      const arrow = i < 3 ? `<line x1="${x + 148}" y1="52" x2="${x + 166}" y2="52" stroke="${spec.stroke}" stroke-width="2.5"/><polygon points="${x + 166},52 ${x + 158},47 ${x + 158},57" fill="${spec.stroke}"/>` : '';
      return `<rect x="${x}" y="22" width="148" height="60" rx="10" fill="${spec.fill}" stroke="${spec.stroke}" stroke-width="2"/><text x="${x + 74}" y="57" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#0f172a">${label}</text>${arrow}`;
    }).join('');
    const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 688 104" role="img" aria-label="${spec.title}"><rect width="688" height="104" rx="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>${svgBoxes}</svg>`;
    diagrams.push({
      id: spec.id,
      title: spec.title,
      domainId: ch.domainId,
      chapterId: ch.id,
      sectionId: sec.id,
      originalDiagram: true,
      essentialVisual: false,
      altText: spec.altText,
      textEquivalent: spec.steps,
      svgMarkup,
      references: chapterReferences(spec.chapterIdx + 1),
      reviewStatus: 'source-reviewed-editorial-pass',
    });
    diagramPlacements.push({
      id: `${spec.id}-placement`,
      diagramId: spec.id,
      chapterId: ch.id,
      sectionId: sec.id,
      title: spec.title,
      caption: spec.altText,
    });
  }
  return { diagrams, diagramPlacements };
}

module.exports = { NCLEX_PN_CHAPTER_SPECS, buildNclexPnDiagrams };
