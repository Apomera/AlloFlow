#!/usr/bin/env node
'use strict';

// NCLEX-RN Next Generation (NGN) Foundation Pilot Items Part 1 (130 original items):
// Chapter 1: Safe & Effective Care — Management of Care (40 items: RN1.1=10, RN1.2=10, RN1.3=10, RN1.4=10)
// Chapter 2: Safe & Effective Care — Safety & Infection Control (30 items: RN2.1=8, RN2.2=8, RN2.3=7, RN2.4=7)
// Chapter 3: Health Promotion and Maintenance (30 items: RN3.1=8, RN3.2=8, RN3.3=7, RN3.4=7)
// Chapter 4: Psychosocial Integrity (30 items: RN4.1=8, RN4.2=8, RN4.3=7, RN4.4=7)

const NCLEX_ITEMS_CARE_PROMO = [
  // ==================== CHAPTER 1: MANAGEMENT OF CARE (40) ====================
  // RN1.1 Delegation, Supervision, and Scope of Practice (10)
  {
    chapter: 1, topicId: 'RN1.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A charge nurse assigns tasks across a medical floor team. Which bedside activity is most appropriate to delegate to an unlicensed assistive personnel (UAP) member?',
    answer: 'Measuring oral intake and urine output for a stable discharge client',
    distractors: [
      'Evaluating breath sounds for a newly admitted heart failure client on furosemide',
      'Teaching a newly diagnosed diabetic adult how to rotate subcutaneous insulin sites',
      'Monitoring the initial fifteen minutes of a packed red blood cell transfusion',
    ],
    rationale: 'Standardized, non-invasive intake and output measurement on a clinically stable client fits safely within UAP scope, whereas respiratory evaluation, initial teaching, and blood product initiation require registered nurse judgment.',
    wrongReasons: [
      'evaluating adventitious lung sounds after diuretic therapy requires licensed clinical assessment and nursing judgment.',
      'initial medication and self-injection education falls strictly within the registered nurse EAT scope of practice.',
      'initiating blood products and monitoring the high-risk first fifteen minutes require direct RN bedside oversight.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which nursing responsibility on a surgical unit can the registered nurse safely assign to an experienced licensed practical nurse (LPN/VN)?',
    answer: 'Reinforcing established incentive spirometry teaching for a stable post-op adult',
    distractors: [
      'Completing the comprehensive initial admission assessment for a trauma transfer',
      'Administering an intravenous push dose of morphine for acute chest discomfort',
      'Formulating the initial discharge care plan for a newly tracheostomized adult',
    ],
    rationale: 'An LPN/VN may reinforce teaching already introduced by an RN and care for stable clients with predictable outcomes, whereas initial admission assessments, IV push opioids, and initial care planning remain RN exclusive.',
    wrongReasons: [
      'initial comprehensive admission assessments and baseline nursing diagnoses belong exclusively to the registered nurse.',
      'intravenous push narcotic administration for unstable chest symptoms exceeds routine LPN/VN scope of practice.',
      'developing the initial multidisciplinary care plan for a complex new airway requires RN clinical judgment.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.1', practiceId: 'CJ3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A UAP reports that a stable post-colectomy adult suddenly has a blood pressure of 84/48 mmHg and appears pale and diaphoretic. What is the registered nurse\'s priority action?',
    answer: 'Assess the client immediately at the bedside',
    distractors: [
      'Ask the UAP to recheck the blood pressure manually in fifteen minutes',
      'Instruct the LPN to administer an oral fluid bolus and chart the value',
      'Page the surgical resident immediately before entering the client\'s room',
    ],
    rationale: 'When delegated staff report abnormal hemodynamic cues suggesting acute hemorrhage or shock, the registered nurse retains accountability and must immediately perform a direct bedside clinical assessment before escalating.',
    wrongReasons: [
      'delaying bedside evaluation by fifteen minutes risks rapid hypovolemic collapse if postoperative bleeding is active.',
      'giving oral fluids to a hypotensive postoperative client violates airway and potential re-operation safety.',
      'notifying the surgeon without verifying bedside vitals, wound drainage, and responsiveness leaves critical data missing.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.1', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A stroke survivor admitted four hours ago with right-sided weakness has an order for an initial bedside dysphagia screen before lunch. Who must complete this task?',
    answer: 'The registered nurse or speech-language pathologist',
    distractors: [
      'The assigned UAP using small sips of ice water from a straw',
      'The client\'s spouse who assists with home meals every evening',
      'The unit LPN after offering thickened applesauce at the bedside',
    ],
    rationale: 'An initial dysphagia evaluation following an acute stroke carries severe silent-aspiration risk and requires RN or speech-language pathology clinical assessment rather than delegation to UAP, family, or unverified feeding.',
    wrongReasons: [
      'unlicensed staff cannot perform initial swallow screening, and straws increase aspiration risk in acute stroke.',
      'family members lack clinical swallow-screening training and cannot clear a newly admitted stroke client for intake.',
      'offering oral food before a formal swallow clearance risks aspiration pneumonia and exceeds LPN initial-assessment scope.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.1', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A registered nurse delegates routine morning vital signs for four stable clients to a newly hired UAP. Which instruction best satisfies the "right direction and communication" right of delegation?',
    answer: 'Report immediately any pulse over 100 or systolic BP below 100 mmHg',
    distractors: [
      'Let me know later this afternoon if anyone seems unusually sick',
      'Record all numbers in the chart and I will review them before shift end',
      'Use your personal judgment to decide which abnormal readings need attention',
    ],
    rationale: 'Clear delegation requires explicit, objective reporting thresholds and timelines so the UAP knows exactly which abnormal vital values demand immediate RN notification rather than relying on subjective judgment.',
    wrongReasons: [
      'vague phrasing like unusually sick fails to define objective numerical limits or urgent reporting timelines.',
      'waiting until the end of the shift to inspect vital signs delays recognition of early clinical deterioration.',
      'asking unlicensed staff to apply clinical judgment shifts RN evaluation accountability outside UAP scope.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.1', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which client on a telemetry floor is safest to assign to a floated medical-surgical RN who has minimal critical-care telemetry experience?',
    answer: 'A stable cellulitis adult receiving scheduled intravenous cefazolin',
    distractors: [
      'An unstable client receiving titrated intravenous amiodarone for ventricular tachycardia',
      'A post-percutaneous coronary intervention adult two hours out with femoral oozing',
      'A septic shock adult requiring norepinephrine titration to keep MAP above 65',
    ],
    rationale: 'A floated nurse must receive clients matching proven clinical competencies; a stable adult receiving routine scheduled intermittent antibiotics fits general med-surg skills, whereas vasoactive drips and acute post-PCI bleeding require specialty telemetry expertise.',
    wrongReasons: [
      'titrating antiarrhythmic infusions for lethal ventricular rhythms demands specialized critical-care telemetry competence.',
      'managing active femoral bleeding immediately after coronary angiography risks retroperitoneal hemorrhage.',
      'titrating continuous vasopressors in septic shock requires dedicated ICU or high-acuity hemodynamic training.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An LPN/VN is assigned to care for four clients on an orthopedic rehabilitation floor. Which task requires the supervising RN to intervene immediately?',
    answer: 'The LPN prepares to hang a unit of packed red blood cells independently',
    distractors: [
      'The LPN performs a sterile dressing change on a clean healed hip incision',
      'The LPN administers scheduled oral acetaminophen and records pain scores',
      'The LPN reinforces crutch-walking instructions taught yesterday by the RN',
    ],
    rationale: 'Initiating blood product transfusions and managing the first fifteen minutes of infusion require RN scope and accountability, whereas sterile wound dressings, oral medications, and reinforcing established teaching are within LPN/VN scope.',
    wrongReasons: [
      'performing routine sterile dressing changes on stable surgical wounds falls comfortably within LPN/VN training.',
      'giving scheduled oral non-narcotic analgesics and collecting pain ratings are standard LPN/VN responsibilities.',
      'reinforcing previously taught mobility instructions on a stable client is appropriate LPN/VN follow-up care.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.1', practiceId: 'CJ5', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'An RN delegates ambulation of a client one day after total knee replacement to a UAP. Before the client stands for the very first time post-operatively, what should the RN do?',
    answer: 'Perform the initial orthostatic and mobility assessment directly',
    distractors: [
      'Allow the UAP to walk the client solo because vital signs were normal supine',
      'Instruct the UAP to administer oral oxycodone before standing the client',
      'Skip dangling at the bedside to encourage early full hallway walking',
    ],
    rationale: 'The first postoperative ambulation carries high risk for orthostatic syncope, surgical-site bleeding, and falls, requiring the RN to assess baseline dizziness, strength, and vitals directly before delegating subsequent routine walks.',
    wrongReasons: [
      'supine baseline vital signs do not rule out severe orthostatic hypotension during the first postoperative stand.',
      'unlicensed staff are legally prohibited from administering oral prescription opioid analgesics.',
      'skipping bedside dangling abruptly increases syncope and fall risk immediately after orthopedic surgery.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.1', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A registered nurse notices a coworker documenting routine vital signs in the electronic chart without having entered the client\'s room. What is the RN\'s priority ethical and legal obligation?',
    answer: 'Address the falsification promptly and report through the nursing supervisor',
    distractors: [
      'Ignore the observation to preserve unit teamwork and avoid confrontation',
      'Silently enter the room later and overwrite the vital signs without telling anyone',
      'Post an anonymous warning message in the hospital staff break room',
    ],
    rationale: 'Falsifying medical records compromises client safety and violates nurse practice statutes; the RN must verify accurate client status and escalate the documentation integrity breach through the established supervisory chain.',
    wrongReasons: [
      'ignoring fabricated clinical documentation places clients at direct risk of missed deterioration.',
      'quietly overwriting falsified entries conceals a serious legal and patient-safety violation.',
      'posting break-room notes fails to protect current clients or fulfill formal supervisory reporting duties.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.1', practiceId: 'CJ6', difficulty: 'foundational', cognitiveProcess: 'understand',
    prompt: 'When an RN delegates a routine fingerstick capillary glucose check on a stable adult to a UAP, who retains ultimate legal accountability for evaluating the result?',
    answer: 'The delegating registered nurse',
    distractors: [
      'The unlicensed assistive staff member who collected the blood drop',
      'The hospital laboratory director who calibrates bedside glucometers',
      'The unit secretary who enters routine standing orders into the chart',
    ],
    rationale: 'While the UAP is responsible for performing the delegated procedure accurately, the delegating registered nurse always retains ultimate legal accountability for supervision, clinical interpretation, and follow-up nursing action.',
    wrongReasons: [
      'unlicensed staff are accountable for accurate task execution, not for clinical interpretation or care decisions.',
      'laboratory staff maintain point-of-care device calibration rather than individual client clinical evaluation.',
      'unit clerks coordinate clerical transcription and hold zero clinical accountability for diagnostic values.',
    ],
  },

  // RN1.2 Clinical Prioritization & NGN Clinical Judgment (10)
  {
    chapter: 1, topicId: 'RN1.2', practiceId: 'CJ3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'After morning shift report, four clients need attention. Which client must the registered nurse assess first?',
    answer: 'A post-thyroidectomy adult reporting throat tightness and hoarse stridor',
    distractors: [
      'A chronic emphysema adult resting calmly with baseline SpO2 of 90%',
      'A post-appendectomy adult requesting scheduled ibuprofen for 4/10 soreness',
      'A stable heart failure adult awaiting printed low-sodium discharge sheets',
    ],
    rationale: 'Throat tightness and stridor after neck surgery signal acute airway obstruction from hematoma or laryngeal edema, taking immediate priority over chronic stable baselines, expected moderate pain, or routine discharge materials.',
    wrongReasons: [
      'a baseline saturation of 90% in a comfortable COPD client represents an expected chronic equilibrium.',
      'moderate expected postoperative incision soreness is lower priority than impending airway obstruction.',
      'printed discharge education can wait safely until acute airway threats are stabilized.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.2', practiceId: 'CJ3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Four emergency-department adults await initial RN triage. Which presentation demands the highest immediate priority?',
    answer: 'A bee-sting adult with lip swelling, wheezing, and BP 86/52 mmHg',
    distractors: [
      'A construction worker with a closed distal forearm fracture and strong radial pulse',
      'A young adult with unilateral flank pain from a known four-millimeter kidney stone',
      'An older adult with a shallow scalp laceration controlled by direct sterile gauze',
    ],
    rationale: 'Angioedema, wheezing, and hypotension signal life-threatening anaphylactic shock threatening both airway patency and systemic perfusion, outranking stable orthopedic, renal-colic, or controlled bleeding complaints.',
    wrongReasons: [
      'a closed forearm fracture with intact distal perfusion is painful yet poses no immediate threat to life.',
      'renal colic produces severe pain but does not compromise airway, breathing, or circulation immediately.',
      'a controlled scalp laceration with stable bleeding can wait safely behind active anaphylactic collapse.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.2', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Using the NGN Clinical Judgment Measurement Model, a nurse notices a postoperative client\'s heart rate climbed from 78 to 118 bpm, urine output dropped to 15 mL/hr, and dressing saturation doubled. Which cognitive step is the nurse executing?',
    answer: 'Recognizing relevant clinical cues',
    distractors: [
      'Evaluating final outcomes after surgical hemostasis is achieved',
      'Implementing an autonomous blood transfusion protocol without orders',
      'Generating long-term home wound-care discharge schedules',
    ],
    rationale: 'Identifying abnormal shifts in tachycardia, oliguria, and bleeding from the client record and bedside assessment defines Step 1 of the NGN Clinical Judgment Measurement Model: Recognize Cues.',
    wrongReasons: [
      'outcome evaluation occurs only after targeted interventions have been carried out and reassessed.',
      'administering blood products is an action step that requires provider orders and crossmatching.',
      'discharge wound-care planning belongs to later recovery stages once hemodynamic stability is restored.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.2', practiceId: 'CJ3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Which adult on a medical step-down unit requires immediate RN bedside assessment first?',
    answer: 'A cirrhosis client who was alert at 07:00 and is now lethargic with asterixis',
    distractors: [
      'A diabetic adult with pre-breakfast capillary blood glucose of 188 mg/dL',
      'A pneumonia adult with productive cough and temperature of 38.0 C after antibiotics',
      'A chronic kidney disease adult with stable baseline serum creatinine of 2.4 mg/dL',
    ],
    rationale: 'Acute new-onset lethargy and asterixis indicate rapidly worsening hepatic encephalopathy and airway/neurologic compromise, outranking mild hyperglycemia, expected pneumonia fever, or chronic stable renal labs.',
    wrongReasons: [
      'moderate pre-meal hyperglycemia without acidosis or mental change is routinely managed after unstable clients.',
      'a mild fever with productive cough during early pneumonia therapy is an expected finding.',
      'a stable baseline creatinine elevation in chronic renal disease does not represent acute deterioration.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.2', practiceId: 'CJ3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A nurse receives four laboratory alerts simultaneously. Which value requires immediate provider notification and bedside intervention first?',
    answer: 'Serum potassium of 6.6 mEq/L with peaked T waves on telemetry',
    distractors: [
      'Hemoglobin of 10.6 g/dL in a stable adult with chronic iron-deficiency anemia',
      'White blood cell count of 12,400/mm3 in an adult on day two of cellulitis antibiotics',
      'Serum sodium of 133 mEq/L in an alert asymptomatic adult receiving diuretics',
    ],
    rationale: 'Severe hyperkalemia (6.6 mEq/L) accompanied by peaked T waves places the client at imminent risk of lethal ventricular fibrillation or cardiac arrest, requiring immediate cardiac membrane stabilization.',
    wrongReasons: [
      'chronic mild anemia in a hemodynamically stable adult is not immediately life-threatening.',
      'mild leukocytosis during ongoing antibiotic therapy for cellulitis is an expected inflammatory finding.',
      'mild asymptomatic hyponatremia requires monitoring and adjustment but poses lower urgency than hyperkalemic ECG changes.',
    ],
    verify: () => 6.6 > 5.0 && 133 < 135 && 10.6 < 12.0,
  },
  {
    chapter: 1, topicId: 'RN1.2', practiceId: 'CJ3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A client with a right chest tube for pneumothorax suddenly develops severe dyspnea, SpO2 82%, absent right breath sounds, and tracheal deviation toward the left. What is the priority action?',
    answer: 'Summon rapid emergency assistance and prepare for immediate needle decompression',
    distractors: [
      'Clamp the chest tube tightly for thirty minutes to observe pressure changes',
      'Place the client flat supine and obtain a routine portable chest radiograph first',
      'Strip and milk the chest tube vigorously from the chest wall to the drain',
    ],
    rationale: 'Absent unilateral breath sounds, severe hypoxia, and contralateral tracheal shift define life-threatening tension pneumothorax causing obstructive shock; immediate emergency decompression is required without waiting for routine imaging.',
    wrongReasons: [
      'clamping a chest tube during tension pneumothorax worsens intrathoracic pressure and accelerates cardiac arrest.',
      'laying a severely hypoxic client flat and waiting for imaging delays life-saving pleural decompression.',
      'vigorous stripping generates extreme negative intrathoracic pressure that can injure lung parenchyma without relieving tension.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.2', practiceId: 'CJ3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On a postpartum and gynecology unit, which client must the RN evaluate first?',
    answer: 'A two-hour postpartum adult saturating two perineal pads in twenty minutes',
    distractors: [
      'A one-day postpartum adult reporting mild afterpains while breastfeeding',
      'A two-day cesarean adult asking for assistance walking to the shower',
      'A postpartum adult expressing sadness while calling home about her toddler',
    ],
    rationale: 'Saturating more than one perineal pad per hour (two pads in twenty minutes) signals active postpartum hemorrhage with rapid hypovolemic shock risk, requiring immediate fundal assessment and intervention.',
    wrongReasons: [
      'uterine cramping during breastfeeding is a normal oxytocin-mediated involution response.',
      'routine assisted hygiene on postoperative day two is a lower-priority comfort need.',
      'mild postpartum emotional adjustment warrants supportive listening once active hemorrhage is ruled out.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.2', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which finding in a client two hours after lumbar laminectomy requires immediate escalation over expected postoperative findings?',
    answer: 'New inability to wiggle toes accompanied by loss of bladder sensation',
    distractors: [
      'Incisional pain rated five out of ten relieved partially by repositioning',
      'Scant serosanguineous staining measuring one centimeter on the dry dressing',
      'Mild drowsiness thirty minutes after receiving scheduled oral analgesic',
    ],
    rationale: 'Acute loss of lower-extremity motor function and bladder sensation indicates possible spinal cord compression or epidural hematoma (cauda equina emergency), requiring urgent neurosurgical evaluation to prevent permanent paralysis.',
    wrongReasons: [
      'moderate localized surgical discomfort responding to comfort measures is expected after spinal surgery.',
      'minimal serosanguineous spotting on an intact dressing reflects normal early postoperative drainage.',
      'mild sedation shortly after analgesic administration requires routine monitoring rather than neurosurgical rescue.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.2', practiceId: 'CJ3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A nurse cares for four adults with vascular access devices. Which client needs bedside assessment first?',
    answer: 'A central-line client who becomes acutely dyspneic with chest pain after tubing disconnects',
    distractors: [
      'A peripheral-IV client whose saline lock needs flushing prior to a noon antibiotic',
      'A PICC-line client whose transparent dressing edges started lifting slightly today',
      'An implanted-port client asking when the Huber needle will be removed tomorrow',
    ],
    rationale: 'Sudden dyspnea and chest pain after an open central venous catheter disconnection strongly signal venous air embolism, demanding immediate line clamping, left-lateral Trendelenburg positioning, and high-flow oxygen.',
    wrongReasons: [
      'routine pre-medication saline flushing is a scheduled maintenance step with no acute instability.',
      'a slightly lifting dressing edge requires sterile reinforcement soon but does not threaten cardiopulmonary arrest.',
      'answering questions about next-day port de-accessing can safely follow acute respiratory stabilization.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.2', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'In the final "Evaluate Outcomes" step of the NGN Clinical Judgment Measurement Model, which finding best proves that emergency intervention for acute pulmonary edema succeeded?',
    answer: 'SpO2 rises from 86% to 95% with clear lung bases and RR 18/min',
    distractors: [
      'The client agrees verbally to attend an outpatient cardiology visit next month',
      'The IV furosemide order is transcribed accurately onto the medication profile',
      'The chest radiograph requisition is signed and placed in the radiology queue',
    ],
    rationale: 'Objective physiological improvement—oxygen saturation rising to 95%, clearing pulmonary crackles, and normalized respiratory rate—directly confirms therapeutic resolution of acute pulmonary edema.',
    wrongReasons: [
      'agreeing to a future clinic visit reflects education adherence rather than acute respiratory stabilization.',
      'transcribing an order represents a planning step rather than verified physiological improvement.',
      'submitting an imaging requisition initiates diagnostics without proving that gas exchange improved.',
    ],
  },

  // RN1.3 Informed Consent, Advance Directives, Legal Rights, HIPAA (10)
  {
    chapter: 1, topicId: 'RN1.3', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An adult scheduled for elective laparoscopic cholecystectomy received IV hydromorphone twenty minutes ago and is drowsy. The surgeon asks the nurse to obtain the consent signature now. What should the nurse do?',
    answer: 'Decline to witness the signature and notify the surgeon of the opioid sedation',
    distractors: [
      'Wake the client firmly and guide their hand to sign the dotted line',
      'Have the client\'s adult neighbor sign the consent form as a temporary proxy',
      'Sign the consent form on the client\'s behalf because they agreed verbally yesterday',
    ],
    rationale: 'Valid informed consent requires legal competence free from mind-altering sedatives or opioids; witnessing a drowsy client\'s signature invalidates consent, so the nurse must halt signing and inform the surgeon.',
    wrongReasons: [
      'awakening a sedated client to sign compromises legal decision-making capacity and autonomy.',
      'a neighbor without formal durable healthcare power of attorney has zero legal authority to consent.',
      'nurses may never sign surgical consent forms in place of a client regardless of prior verbal statements.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.3', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A Spanish-speaking adult with limited English proficiency needs informed consent for cardiac pacemaker placement. Her bilingual 15-year-old son offers to translate. What is the nurse\'s best action?',
    answer: 'Arrange a certified medical interpreter for the provider\'s consent discussion',
    distractors: [
      'Allow the teenage son to translate because he understands his mother best',
      'Ask a bilingual dietary aide in the hallway to translate surgical risks quickly',
      'Hand the client an English brochure and point to the signature block slowly',
    ],
    rationale: 'Federal language-access and informed-consent standards require a qualified medical interpreter to guarantee accurate medical terminology, confidentiality, and impartiality—never minor children or untrained staff.',
    wrongReasons: [
      'using a minor child violates confidentiality, causes emotional burden, and risks dangerous clinical mistranslation.',
      'untrained staff members lack certified medical interpretation skills and violate HIPAA minimum-necessary rules.',
      'providing untranslated materials prevents informed understanding and invalidates legal consent.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.3', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An alert, oriented adult with chest pain refuses cardiac monitoring and insists on leaving the hospital Against Medical Advice (AMA). What is the nurse\'s legal and ethical obligation?',
    answer: 'Ensure the provider explains risks, remove IV access, and document refusal objectively',
    distractors: [
      'Call hospital security to block the doorway until cardiac enzymes return negative',
      'Refuse to remove the peripheral IV catheter until the client signs the AMA form',
      'Withhold the client\'s personal clothing to encourage staying overnight',
    ],
    rationale: 'Competent adults retain the legal right to refuse care and leave AMA; restraining them or withholding clothes constitutes false imprisonment, so the nurse notifies the provider to explain risks, removes medical lines, invites AMA signature, and documents objectively.',
    wrongReasons: [
      'detaining a competent adult against their will constitutes unlawful false imprisonment.',
      'forcing a client to leave with an indwelling IV catheter or coercing a signature violates safety and autonomy.',
      'hiding personal belongings to prevent departure is illegal coercion and false imprisonment.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.3', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A client with terminal metastatic cancer has a valid Do Not Resuscitate (DNR) order and living will declining mechanical ventilation. When the client\'s family demands full CPR as breathing slows, what guides the nurse?',
    answer: 'Honor the client\'s valid DNR order and provide compassionate comfort care',
    distractors: [
      'Initiate full chest compressions immediately to satisfy the distressed family',
      'Suspend the DNR order automatically because the client is now unresponsive',
      'Ask the unit secretary to cancel the advance directive in the medical record',
    ],
    rationale: 'A legally executed advance directive and active DNR order reflect the client\'s autonomous wishes and take precedence over family disagreements; the nurse provides comfort care and compassionate family support.',
    wrongReasons: [
      'performing CPR against an active DNR order violates client autonomy and legal battery protections.',
      'advance directives are specifically designed to govern care once a client loses responsiveness.',
      'clerical staff have no authority to revoke valid physician DNR orders or legal directives.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.3', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which nursing behavior strictly complies with the Health Insurance Portability and Accountability Act (HIPAA) Privacy Rule?',
    answer: 'Logging off the bedside workstation before stepping away into the corridor',
    distractors: [
      'Checking the laboratory results of a hospitalized friend admitted on another floor',
      'Discussing a client\'s biopsy diagnosis by name inside a crowded public elevator',
      'Texting a photograph of an unusual wound from a personal phone to a colleague',
    ],
    rationale: 'Securing electronic health record sessions by logging off prevents unauthorized viewing of protected health information, whereas snooping on unassigned charts, elevator conversations, and unencrypted personal photos violate HIPAA.',
    wrongReasons: [
      'accessing electronic charts of individuals outside one\'s direct care assignment is a major HIPAA violation.',
      'naming clients and clinical diagnoses in public spaces breaches patient confidentiality.',
      'transmitting clinical photographs via unencrypted personal mobile devices violates federal privacy security standards.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.3', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'understand',
    prompt: 'A 17-year-old married adolescent living independently arrives at the clinic requesting surgical repair of a torn meniscus. Who holds legal authority to sign informed consent?',
    answer: 'The 17-year-old client independently',
    distractors: [
      'The adolescent\'s biological mother regardless of marital status',
      'The hospital risk manager acting as temporary court guardian',
      'The orthopedic nurse witnessing the admission intake packet',
    ],
    rationale: 'Legally emancipated minors—including married adolescents, active-duty military members, or court-emancipated youth—possess full legal capacity to consent independently for their own healthcare.',
    wrongReasons: [
      'parental consent is no longer legally required once an adolescent attains emancipated status through marriage.',
      'hospital risk managers do not assume guardianship over legally competent emancipated minors.',
      'nurses serve strictly as signature witnesses and cannot grant medical consent for clients.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.3', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A nurse threatens to tie an agitated older adult into bed with wrist restraints if the client does not stop pressing the call light. Which intentional tort does this statement represent?',
    answer: 'Assault',
    distractors: [
      'Unintentional clinical negligence during routine rounding',
      'Defamation of character through written chart libel',
      'Invasion of privacy under federal confidentiality statutes',
    ],
    rationale: 'Assault is an intentional tort involving a verbal threat or conduct that places a person in reasonable apprehension of harmful or offensive unwanted contact, even before physical touching (battery) occurs.',
    wrongReasons: [
      'negligence involves unintentional failure to meet care standards rather than deliberate intimidation.',
      'defamation involves false statements damaging reputation rather than threats of physical restraint.',
      'invasion of privacy concerns unauthorized disclosure of personal information rather than physical threats.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.3', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two minutes before wheeling an alert adult into the operating room, the client states, "I changed my mind; I do not want this knee replacement today." What must the nurse do?',
    answer: 'Stop transport immediately and notify the surgeon and anesthesia team',
    distractors: [
      'Remind the client that the signed form is legally binding once in pre-op',
      'Administer the ordered preoperative midazolam to ease last-minute nerves',
      'Proceed to the operating suite because the room is already sterile and staffed',
    ],
    rationale: 'A competent client has the absolute right to withdraw informed consent at any moment before the procedure begins; continuing preparation or giving sedatives after refusal constitutes battery.',
    wrongReasons: [
      'signed consent forms are never irrevocable contracts and may be withdrawn at any time.',
      'administering sedatives after a client withdraws consent impairs autonomy and constitutes unlawful battery.',
      'operating-room scheduling efficiency never overrides a competent client\'s explicit refusal of surgery.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.3', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'understand',
    prompt: 'Which documentation entry following a client\'s unassisted bathroom fall is legally accurate and objective?',
    answer: 'Found sitting on bathroom floor; states "I slipped on wet tile"; vitals stable; provider notified',
    distractors: [
      'Client carelessly ignored fall-risk rules and fell; incident report filed in risk portal',
      'Client probably fainted from morning antihypertensive dose; no obvious injury seen',
      'UAP failed to answer call bell promptly, causing preventable client bathroom fall',
    ],
    rationale: 'Legal nursing documentation records objective observations, direct client quotes, physical assessment findings, and provider notification—strictly omitting blame, speculation, or references to confidential incident reports.',
    wrongReasons: [
      'blaming language and mentioning confidential incident reports inside the EHR violate legal charting standards.',
      'speculating about probable fainting introduces unverified assumptions rather than objective facts.',
      'accusing coworkers in the permanent medical record is unprofessional and legally inappropriate.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.3', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'understand',
    prompt: 'An unconscious trauma survivor arrives alone in the emergency department with active splenic rupture requiring emergency laparotomy to save his life. How is legal consent addressed?',
    answer: 'Implied emergency consent applies to preserve life without delay',
    distractors: [
      'Surgery must pause until next-of-kin are located and arrive in person',
      'Two bedside registered nurses sign the surgical consent as legal surrogates',
      'A hospital chaplain signs the consent form before anesthesia induction',
    ],
    rationale: 'Under emergency implied consent doctrine, life-saving intervention proceeds immediately when an incapacitated client faces imminent death or permanent disability and no legal surrogate is immediately reachable.',
    wrongReasons: [
      'delaying life-saving hemorrhage surgery to locate relatives would result in preventable death.',
      'registered nurses cannot legally substitute as healthcare surrogates to grant surgical consent.',
      'hospital chaplains offer spiritual care and hold no statutory surrogate decision-making authority.',
    ],
  },

  // RN1.4 Ethics, Advocacy, Continuity of Care, QI, Disaster Triage (10)
  {
    chapter: 1, topicId: 'RN1.4', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'understand',
    prompt: 'A nurse promises a post-operative client to return in twenty minutes to recheck pain relief after administering intravenous analgesia, and returns right on schedule. Which ethical principle is demonstrated?',
    answer: 'Fidelity',
    distractors: [
      'Justice in allocating scarce ICU ventilator equipment',
      'Veracity regarding truthful diagnostic laboratory disclosure',
      'Paternalism by overriding client treatment preferences',
    ],
    rationale: 'Fidelity means keeping commitments, honoring promises, and remaining faithful to professional obligations made to the client, which builds therapeutic trust.',
    wrongReasons: [
      'justice refers to fair, equitable distribution of healthcare resources across populations.',
      'veracity refers specifically to telling the truth and avoiding deception.',
      'paternalism involves restricting client autonomy under the assumption that providers know best.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.4', practiceId: 'CJ3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During a mass-casualty highway pileup, an adult victim cannot walk, has RR 22/min, radial pulse present (cap refill 1.5 s), follows commands clearly, and has an open fractured tibia with bleeding controlled by gauze. Which START triage tag applies?',
    answer: 'Yellow (Delayed)',
    distractors: [
      'Red (Immediate) because any long-bone fracture threatens imminent arrest',
      'Green (Minor) because the casualty speaks clearly without airway noise',
      'Black (Expectant) because orthopedic surgery cannot occur at the roadside',
    ],
    rationale: 'Under START disaster triage, a non-ambulatory casualty with major stable injuries whose Respirations (<=30), Perfusion (cap refill <=2 s), and Mental status (follows commands) all pass receives a Yellow (Delayed) tag.',
    wrongReasons: [
      'controlled bleeding with normal RPM parameters does not meet immediate Red rescue thresholds.',
      'Green minor tags are reserved strictly for ambulatory walking wounded casualties.',
      'Black expectant tags apply only to pulseless casualties or those still apneic after airway repositioning.',
    ],
    verify: () => 22 <= 30 && 1.5 <= 2.0,
  },
  {
    chapter: 1, topicId: 'RN1.4', practiceId: 'CJ3', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'At a mass-casualty factory explosion, an adult casualty is unresponsive and not breathing. After performing one jaw-thrust maneuver to open the airway, the casualty remains apneic. Which START tag applies?',
    answer: 'Black (Expectant)',
    distractors: [
      'Red (Immediate) with continuous two-rescuer CPR initiated immediately',
      'Yellow (Delayed) until a portable mechanical ventilator arrives on scene',
      'Green (Minor) pending secondary neurological examination at the staging area',
    ],
    rationale: 'In overwhelmed mass-casualty START triage, a casualty who remains apneic even after a single airway-repositioning attempt is tagged Black (Expectant) so limited rescuers can save viable Red-tag victims.',
    wrongReasons: [
      'prolonged CPR during an active mass-casualty disaster diverts resources away from salvageable Red casualties.',
      'apneic casualties are never delayed for later Yellow-category evacuation.',
      'Green minor priority applies exclusively to walking wounded with minor injuries.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.4', practiceId: 'CJ3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In an active mass-casualty triage zone, which casualty receives a Green (Minor) tag?',
    answer: 'An ambulatory adult with minor forearm abrasions following directions calmly',
    distractors: [
      'A seated adult with RR 34/min and severe bilateral lower-extremity crush injuries',
      'A supine adult with cap refill of 4 seconds and cool clammy extremities',
      'A confused adult unable to follow simple verbal commands after head trauma',
    ],
    rationale: 'START triage begins by calling out for anyone who can walk to move to a designated safe area; ambulatory casualties with minor wounds receive Green (Minor) tags.',
    wrongReasons: [
      'a respiratory rate above 30 breaths per minute immediately triggers a Red priority tag.',
      'capillary refill exceeding two seconds indicates hypoperfusion requiring immediate Red care.',
      'inability to follow simple commands indicates severe neurological or shock compromise (Red).',
    ],
    verify: () => 34 > 30 && 4 > 2,
  },
  {
    chapter: 1, topicId: 'RN1.4', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When calling the on-call hospitalist using SBAR regarding a client with acute oliguria and hypotension, which statement belongs in the "Recommendation" (R) section?',
    answer: 'I request bedside evaluation now and an order for a 500 mL saline bolus',
    distractors: [
      'The client was admitted two days ago for community-acquired pneumonia',
      'Blood pressure dropped from 124/76 to 86/52 mmHg over the past hour',
      'Urine output measured fifteen milliliters during the last sixty minutes',
    ],
    rationale: 'The Recommendation step of SBAR clearly states the specific clinical action, order, or bedside evaluation the nurse requests from the provider after sharing Situation, Background, and Assessment.',
    wrongReasons: [
      'admission diagnosis and hospital timeline belong in the Background component of SBAR.',
      'current blood pressure drop belongs in the Situation or Assessment section rather than Recommendation.',
      'hourly urine output measurements represent objective Assessment findings.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.4', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'understand',
    prompt: 'After two similar wrong-route look-alike medication near misses occur on a surgical floor, a multidisciplinary quality team investigates workflow design rather than blaming nurses. Which quality process is this?',
    answer: 'Root-cause analysis (RCA)',
    distractors: [
      'Individual punitive peer termination review',
      'Retrospective insurance reimbursement auditing',
      'Informal verbal counseling outside policy channels',
    ],
    rationale: 'Root-cause analysis systematically identifies underlying organizational, storage, labeling, and workflow system vulnerabilities behind sentinel events or near misses to engineer lasting safety barriers.',
    wrongReasons: [
      'punitive individual blame fails to eliminate latent look-alike packaging or storage hazards.',
      'billing audits evaluate financial coding compliance rather than clinical safety workflows.',
      'informal undocumented chats neither uncover systemic causes nor prevent unit-wide recurrence.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.4', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An older adult living alone is preparing for discharge after a hip fracture repair and requires walker training plus home safety modifications. Which interprofessional referral is most appropriate?',
    answer: 'Physical therapy and occupational therapy',
    distractors: [
      'Respiratory therapy for continuous home nebulizer titration',
      'Speech-language pathology for vocal-cord endurance training',
      'Registered dietitian solely for parenteral nutrition formulas',
    ],
    rationale: 'Physical therapists restore gait and walker mobility strength while occupational therapists adapt activities of daily living and home environments (grab bars, raised seats) for safe independent recovery.',
    wrongReasons: [
      'respiratory therapy addresses pulmonary mechanics rather than orthopedic mobility or home adaptations.',
      'speech-language pathology evaluates swallowing and communication rather than hip-fracture gait safety.',
      'parenteral nutrition is unnecessary for a client eating orally after orthopedic repair.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.4', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A charge nurse must identify one adult on a full medical unit who can be discharged safely early to accommodate incoming disaster casualties. Which client is the safest candidate for early discharge?',
    answer: 'A 48-hour post-appendectomy adult tolerating oral diet with normal vitals',
    distractors: [
      'A newly admitted diabetic ketoacidosis adult on an active IV insulin drip',
      'An older adult with unstable atrial fibrillation and new chest pressure',
      'A client receiving intravenous vancomycin for acute bacterial meningitis',
    ],
    rationale: 'During hospital surge capacity discharge, the most clinically stable client nearing routine discharge—such as a 48-hour uncomplicated post-appendectomy adult eating orally with normal vitals—is released safely first.',
    wrongReasons: [
      'active diabetic ketoacidosis on continuous IV insulin requires intensive electrolyte and metabolic monitoring.',
      'unstable arrhythmia with acute chest pressure carries high risk for sudden cardiac arrest.',
      'acute bacterial meningitis requires inpatient intravenous antimicrobials and close neurological surveillance.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.4', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'understand',
    prompt: 'A client with newly diagnosed Stage 4 lung cancer asks the nurse directly whether the biopsy showed cancer, even though the family requested hiding the diagnosis. Upholding truthful disclosure reflects which ethical principle?',
    answer: 'Veracity',
    distractors: [
      'Nonmaleficence by withholding distressing clinical facts indefinitely',
      'Justice through equal clinic appointment scheduling',
      'Beneficence by deferring all truth-telling strictly to relatives',
    ],
    rationale: 'Veracity obligates healthcare professionals to communicate truthfully with competent clients; while the nurse should coordinate sensitive disclosure with the provider, deceiving a competent adult violates both veracity and autonomy.',
    wrongReasons: [
      'deliberately deceiving a competent client who directly requests results breaches ethical veracity.',
      'justice governs equitable resource access rather than honest diagnostic communication.',
      'deferring an alert client\'s medical truth strictly to family requests undermines autonomy.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.4', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During transition from hospital to home, which medication safety intervention most effectively prevents adverse drug events caused by duplicate or omitted prescriptions?',
    answer: 'Structured medication reconciliation comparing pre-admission and discharge lists',
    distractors: [
      'Handing the client printed pharmacy inserts without verbal review',
      'Telling the client to keep taking every pill bottle currently in their cabinet',
      'Skipping review of over-the-counter supplements to save discharge time',
    ],
    rationale: 'Formal medication reconciliation systematically compares pre-admission prescriptions, over-the-counter drugs, and new discharge orders to eliminate dangerous duplications, omissions, and drug interactions.',
    wrongReasons: [
      'unreviewed pharmacy inserts often overwhelm clients and miss discrepancies against home regimens.',
      'resuming all old home bottles risks dangerous duplication with newly adjusted inpatient medications.',
      'omitting herbal and over-the-counter items misses major interactions such as NSAIDs or St. John\'s Wort.',
    ],
  },

  // ==================== CHAPTER 2: SAFETY & INFECTION CONTROL (30) ====================
  // RN2.1 Transmission-Based Precautions & PPE Order (8)
  {
    chapter: 2, topicId: 'RN2.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An adult with suspected active pulmonary tuberculosis (night sweats, hemoptysis, cavitary chest lesion) is admitted. Which room assignment and staff respiratory protection are mandatory?',
    answer: 'Negative-pressure AIIR room with fit-tested N95 respirator',
    distractors: [
      'Positive-pressure protective room with standard pleated surgical mask',
      'Shared semi-private room with curtains drawn and contact gown only',
      'Standard private room with hallway door propped open for airflow',
    ],
    rationale: 'Mycobacterium tuberculosis spreads via tiny airborne droplet nuclei; CDC Airborne precautions require a negative-pressure Airborne Infection Isolation Room (AIIR) with closed door and a fit-tested N95 (or PAPR) respirator for staff.',
    wrongReasons: [
      'positive-pressure airflow pushes airborne bacilli into hospital corridors and is reserved for neutropenic protection.',
      'shared rooms and contact gowns alone provide zero defense against suspended airborne droplet nuclei.',
      'leaving an isolation room door open destroys negative-pressure containment and exposes hallway staff.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.1', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A hospitalized adult with active pulmonary tuberculosis must travel downstairs for an urgent CT scan. Which precaution protects corridor staff and visitors during transport?',
    answer: 'Place a standard surgical mask on the client during transport',
    distractors: [
      'Fit the client with a valved N95 respirator while staff wear no masks',
      'Postpone all diagnostic imaging until six months of therapy finish',
      'Cover the client\'s stretcher with a waterproof contact-isolation sheet only',
    ],
    rationale: 'During essential transport outside an AIIR room, placing a standard surgical mask over the infectious client\'s nose and mouth contains exhaled respiratory droplets at the source while alerting receiving radiology staff.',
    wrongReasons: [
      'valved N95 masks vent unfiltered exhaled air directly outward, defeating source containment.',
      'delaying urgent imaging for six months endangers timely clinical diagnosis and care.',
      'contact sheets do not filter infectious airborne particles released during coughing or speaking.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which isolation category is required for a college student admitted with acute Neisseria meningitidis bacterial meningitis during the first 24 hours of IV antibiotics?',
    answer: 'Droplet precautions (private room and surgical mask within 3 feet)',
    distractors: [
      'Airborne negative-pressure AIIR room with N95 respirator and shoe covers',
      'Standard precautions alone without any facial barrier protection',
      'Positive-pressure reverse isolation with sterile laminar airflow',
    ],
    rationale: 'Meningococcal meningitis transmits via large respiratory droplets traveling short distances (~3 feet); CDC Droplet precautions (private room, surgical mask within 3 feet) are required until 24 hours of effective antimicrobial therapy.',
    wrongReasons: [
      'meningococcal organisms travel in larger droplets rather than long-range airborne droplet nuclei.',
      'omitting facial droplet barriers exposes nurses to severe nasopharyngeal transmission.',
      'positive-pressure protective rooms protect immunocompromised hosts rather than containing meningitis.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.1', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A nurse prepares to enter a room requiring full Contact and Droplet precautions with splash risk. What is the exact CDC sequence for donning PPE?',
    answer: 'Gown, then surgical mask, then goggles/face shield, then gloves',
    distractors: [
      'Gloves first, then gown, then eye protection, then surgical mask',
      'Surgical mask first, then gloves, then gown, then eye protection',
      'Goggles first, then gloves, then surgical mask, then isolation gown',
    ],
    rationale: 'CDC donning order puts on the isolation gown first, followed by mask/respirator, eye protection, and finally gloves pulled cleanly over the gown cuffs to preserve clean barrier integrity.',
    wrongReasons: [
      'putting gloves on first contaminates clean hands and interferes with tying gown and mask straps.',
      'donning gloves before the isolation gown prevents covering gown wrists securely.',
      'placing goggles and gloves on before the gown disrupts proper overlapping barrier layering.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.1', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'After finishing bedside care inside a client\'s airborne-plus-contact isolation room (disseminated varicella), which PPE item is removed first, and where is the N95 respirator removed?',
    answer: 'Remove gloves first inside the room; remove N95 outside after closing the door',
    distractors: [
      'Remove the N95 respirator first at the bedside; remove gloves in the hallway',
      'Remove goggles first outside the door; remove gown at the nursing station',
      'Untie the gown first while wearing soiled gloves; discard N95 inside the room',
    ],
    rationale: 'Doffing proceeds strictly dirty-to-clean (Gloves -> Goggles -> Gown -> Mask) so heavily contaminated gloves come off first without touching the face, and the N95 respirator stays sealed until stepping outside the closed AIIR door.',
    wrongReasons: [
      'removing the N95 inside the room exposes the nurse to suspended varicella aerosols and contaminates the hallway with soiled gloves.',
      'wearing soiled PPE out into the corridor or nurses\' station spreads infectious pathogens unit-wide.',
      'untying gown neck ties with soiled gloves transfers infectious droplets onto skin and uniform collars.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.1', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A bone-marrow transplant recipient has an absolute neutrophil count (ANC) of 220 cells/mm3. Which room environment and precaution are most appropriate?',
    answer: 'Positive-pressure protective room with no fresh flowers or raw unpeeled produce',
    distractors: [
      'Negative-pressure AIIR room shared with a client recovering from influenza',
      'Standard open ward bed with fresh-cut bedside bouquets to boost morale',
      'Contact-isolation room permitting daily raw salad bars and live potted plants',
    ],
    rationale: 'Severely neutropenic clients (ANC < 500) require protective positive-pressure HEPA airflow to push corridor microbes outward and strict avoidance of standing flower water, soil, and raw produce carrying opportunistic pathogens.',
    wrongReasons: [
      'negative-pressure rooms pull hallway air inward and cohorting with influenza risks fatal viral pneumonia.',
      'fresh flowers and vase water harbor Pseudomonas and fungal spores lethal to neutropenic hosts.',
      'soil in potted plants and unwashed raw produce carry Aspergillus and gram-negative bacteria.',
    ],
    verify: () => 220 < 500,
  },
  {
    chapter: 2, topicId: 'RN2.1', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A UAP exits the room of a client infected with Clostridioides difficile and applies alcohol-based hand sanitizer foam. What is the RN\'s immediate coaching response?',
    answer: 'Instruct the UAP to wash hands thoroughly with soap and running water',
    distractors: [
      'Approve the alcohol rub because friction removes ninety-nine percent of spores',
      'Tell the UAP to apply a second coat of alcohol gel before touching charts',
      'Inform the UAP that hand hygiene is optional whenever clean gloves were worn',
    ],
    rationale: 'Alcohol-based hand rubs do NOT kill Clostridioides difficile bacterial spores; mechanical friction with soap and running water is mandatory after caring for clients with C. difficile diarrhea.',
    wrongReasons: [
      'alcohol solutions fail to inactivate resilient C. difficile spores regardless of rubbing duration.',
      'repeating alcohol sanitizer applications still leaves viable spores on the hands.',
      'microscopic glove perforations and doffing splashes require strict hand hygiene after every glove removal.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which two hospitalized clients may safely share a cohort semi-private room when private isolation rooms are temporarily full?',
    answer: 'Two adults with confirmed identical MRSA wound infections and no other pathogens',
    distractors: [
      'An adult with active pulmonary TB and an adult with seasonal influenza A',
      'An adult with Clostridioides difficile diarrhea and a neutropenic leukemia adult',
      'A child with acute varicella (chickenpox) and a child with RSV bronchiolitis',
    ],
    rationale: 'Cohorting is safe only when both clients carry the exact same active infectious organism (e.g., both MRSA-positive) and neither harbors additional transmissible pathogens or severe immunocompromise.',
    wrongReasons: [
      'mixing airborne tuberculosis with droplet influenza causes dangerous cross-infection between both clients.',
      'placing a spore-shedding C. difficile client beside a neutropenic host risks fatal opportunistic sepsis.',
      'pairing airborne varicella with contact/droplet RSV cross-infects both pediatric clients.',
    ],
  },

  // RN2.2 Fall Prevention, Safe Mobility, Restraint Alternatives, Seizure Precautions (8)
  {
    chapter: 2, topicId: 'RN2.2', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An older adult with nighttime confusion attempts to climb out of bed repeatedly to reach the bathroom. Which fall-prevention strategy should the nurse implement first?',
    answer: 'Move the client near the nurses\' station, lower the bed, and use a bed-exit alarm',
    distractors: [
      'Raise all four full-length bed side rails to keep the client inside the mattress',
      'Apply bilateral soft wrist restraints using a standing PRN unit order',
      'Request an intravenous sedative to keep the client asleep until morning',
    ],
    rationale: 'Environmental modification—relocating close to staff, placing the bed in its lowest locked position, enabling bed-exit alerts, and scheduled toileting—reduces falls safely without resorting to hazardous restraints.',
    wrongReasons: [
      'raising all four side rails acts as a physical restraint and increases severe head injuries from climbing over rails.',
      'PRN restraint orders are strictly prohibited by federal patient-rights standards.',
      'chemical sedation worsens geriatric delirium, orthostasis, and fall risk.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'After all least-restrictive alternatives fail, a provider orders bilateral soft wrist restraints for an intubated ICU client pulling at the endotracheal tube. Which nursing practice is mandatory?',
    answer: 'Secure straps to the movable bed frame with a quick-release knot and check circulation frequently',
    distractors: [
      'Tie straps tightly to the raised side rails using a double square knot',
      'Keep the restraints on continuously for 48 hours before requesting provider renewal',
      'Insert zero fingers under the wrist cuff so the client cannot wiggle fingers',
    ],
    rationale: 'Safe restraint care requires tying quick-release knots strictly to the movable bed frame (never side rails, which pull limbs when lowered), allowing two fingers of slack for circulation, and renewing time-limited orders promptly.',
    wrongReasons: [
      'attaching straps to side rails causes severe limb traction injury when rails drop, and square knots delay emergency release.',
      'adult behavioral/medical restraint orders require timely renewal (typically every 24 hours for non-violent medical care, much shorter for violent behavioral care).',
      'tight cuffs without two-finger clearance compromise distal arterial perfusion and median nerve integrity.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.2', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An adult recovering from a right-sided ischemic stroke with left-leg weakness is learning to walk with a single-point cane. Which instruction demonstrates proper safety?',
    answer: 'Hold the cane in the right hand and advance cane with the weak left leg',
    distractors: [
      'Hold the cane in the weak left hand and step forward with the strong right leg',
      'Adjust the cane height so the elbow stays locked completely straight',
      'Place the cane eighteen inches behind the heel during every forward stride',
    ],
    rationale: 'Following the COAL rule (Cane Opposite Affected Leg), holding the cane on the strong right side creates a wide, stable base of support as the cane and weak left leg advance together with 15-30 degrees of elbow flexion.',
    wrongReasons: [
      'holding the cane on the affected side narrows the base of support and causes leaning toward the weak leg.',
      'a locked straight elbow prevents shock absorption and safe weight transfer through the cane.',
      'placing the cane behind the heel destabilizes posture and invites backward falls.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.2', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A teenager with a left-ankle fracture and non-weight-bearing cast practices climbing and descending stairs using axillary crutches. Which sequence is correct?',
    answer: 'Go up leading with the strong right leg; go down leading with crutches and weak left leg',
    distractors: [
      'Go up leading with both crutches first; go down leading with the strong right leg',
      'Rest full body weight firmly on the padded axillary tops during every step',
      'Hold both crutches together in one hand while hopping downstairs rapidly',
    ],
    rationale: 'Remember "Up with the Good, Down with the Bad": ascending stairs starts with the uninjured leg while weight bears through the hands (never axillae to prevent brachial plexus palsy), and descending lowers crutches and the injured leg first.',
    wrongReasons: [
      'advancing crutches upward first or stepping down with the strong leg first shifts center of gravity dangerously.',
      'resting body weight in the armpits compresses the radial nerve and brachial plexus, causing crutch palsy.',
      'hopping downstairs on one leg without balanced crutch support risks severe falls.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.2', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An adult with poorly controlled epilepsy is admitted to a neurology unit. Which bedside preparation fulfills seizure precautions?',
    answer: 'Pad side rails, place bed low, and keep suction and oxygen ready at the wall',
    distractors: [
      'Tape a padded tongue depressor visibly above the headboard for oral insertion',
      'Keep four unpadded metal side rails locked upward at all times',
      'Place the bed in its highest working position so staff avoid bending',
    ],
    rationale: 'Seizure precautions combine padded rails, low bed height, functional bedside oxygen and suction equipment, and patent IV access—while strictly forbidding oral tongue blades or airway wedges during tonic-clonic activity.',
    wrongReasons: [
      'forcing tongue blades into clenched jaws fractures teeth and causes severe airway obstruction.',
      'unpadded rails injure flailing extremities and four raised rails increase climbing fall trauma.',
      'elevated bed heights worsen head trauma if the client rolls out during a seizure.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When transferring a 110 kg client who cannot bear weight from bed to a bedside chair, which action protects both client and nurse from musculoskeletal injury?',
    answer: 'Use a mechanical full-body sling lift with a second trained staff member',
    distractors: [
      'Perform a manual under-axilla lift solo by bending quickly at the waist',
      'Ask the client to grip tightly around the nurse\'s neck during a pivot stand',
      'Slide the client horizontally across unpadded bedrails without a transfer board',
    ],
    rationale: 'Safe patient handling guidelines mandate mechanical assistive lifts with adequate staffing for non-weight-bearing clients to prevent severe caregiver spinal injury and client shoulder dislocation.',
    wrongReasons: [
      'manual solo lifting of a heavy non-weight-bearing client causes acute lumbar disc injury and client drops.',
      'allowing a client to pull on a caregiver\'s neck risks cervical spine injury and mutual collapse.',
      'dragging skin across hard rails creates severe shearing tears and bruising.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.2', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Two minutes after a client\'s generalized tonic-clonic seizure stops, the client is breathing deeply at 16/min, snoring softly, and remains sleepy and confused (postictal phase). What is the nurse\'s priority action?',
    answer: 'Maintain side-lying airway position, assess oxygenation, and reorient gently',
    distractors: [
      'Offer a full glass of orange juice immediately to restore brain glucose',
      'Wake the client vigorously by shaking shoulders until full orientation returns',
      'Discharge the client home immediately because motor jerking has ended',
    ],
    rationale: 'During the postictal recovery phase, maintaining lateral airway drainage, checking SpO2 and vital signs, ensuring patent breathing, and offering calm reorientation protect against aspiration and hypoxia.',
    wrongReasons: [
      'giving oral fluids to a drowsy postictal client risks immediate pulmonary aspiration.',
      'aggressive physical shaking causes agitation and does not shorten physiological postictal recovery.',
      'immediate discharge skips mandatory post-seizure neurological monitoring and injury checks.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.2', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'understand',
    prompt: 'Which medication newly added to an 81-year-old hospitalized adult\'s evening regimen most sharply raises nocturnal fall risk?',
    answer: 'Oral zolpidem (sedative-hypnotic) paired with evening furosemide',
    distractors: [
      'Topical artificial tears instilled prior to bedtime',
      'Scheduled morning vitamin D3 tablet with breakfast',
      'Oral docusate sodium stool softener given with dinner',
    ],
    rationale: 'Sedative-hypnotics (zolpidem, benzodiazepines) impair balance and cognition while late-day loop diuretics trigger urgent nocturnal bathroom trips, creating a classic high-risk fall combination in older adults.',
    wrongReasons: [
      'lubricating eye drops do not cause systemic sedation, orthostasis, or nocturnal urgency.',
      'routine morning vitamin D supplementation supports bone health without impairing gait.',
      'stool softeners reduce straining and do not cause dizziness or confusion.',
    ],
  },

  // RN2.3 Emergency Response (RACE/PASS Fire Safety), Hazmat, Error Reporting (7)
  {
    chapter: 2, topicId: 'RN2.3', practiceId: 'CJ3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A nurse smells burning plastic and sees small flames rising from a wastebasket inside an occupied semi-private hospital room. Following RACE, what are the first two actions in exact order?',
    answer: 'Move both clients safely out of the room, then activate the corridor fire alarm',
    distractors: [
      'Pull the corridor fire alarm first, then return to fight flames with water',
      'Close the room door immediately with both clients inside, then call security',
      'Grab the nearest extinguisher first, then notify the charge nurse afterward',
    ],
    rationale: 'Hospital fire protocol RACE puts Rescue of clients in direct danger strictly first, followed immediately by Alarm activation, Confining smoke/flames by closing doors, and Extinguishing/Evacuating.',
    wrongReasons: [
      'leaving occupied beds beside active flames to pull the alarm violates Step 1 Rescue.',
      'shutting doors before evacuating endangered clients traps them inside smoke and flames.',
      'attempting firefighting before rescuing clients and sounding the alarm delays life safety.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.3', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When operating a portable fire extinguisher on a small electrical infusion-pump fire, what does the "A" in PASS direct the nurse to do?',
    answer: 'Aim the nozzle directly at the base of the flames',
    distractors: [
      'Aim the stream high into the rising smoke ceiling to cool the room',
      'Activate the ceiling water sprinklers manually before squeezing',
      'Assess whether the extinguisher contains plain water for electrical outlets',
    ],
    rationale: 'PASS stands for Pull the pin, Aim at the base of the fire (where the fuel source burns), Squeeze the handle, and Sweep side to side—using a Class C (or ABC) non-conductive extinguisher on energized electrical gear.',
    wrongReasons: [
      'spraying high smoke plumes fails to suffocate the burning fuel source at the base.',
      'water sprinklers do not replace targeted Class C extinguishing on localized electrical fires.',
      'plain Class A water extinguishers conduct electricity and create severe electrocution hazards.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.3', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A vial of intravenous cyclophosphamide (hazardous cytotoxic chemotherapy) shatters on the oncology medication-room floor. What is the nurse\'s priority action?',
    answer: 'Restrict access, don double chemotherapy PPE, and use a dedicated cytotoxic spill kit',
    distractors: [
      'Wipe up the liquid promptly with paper towels and standard housekeeping bleach',
      'Sweep broken glass into a standard hallway trash bin wearing single exam gloves',
      'Leave the room door wide open to allow aerosolized vapors to evaporate rapidly',
    ],
    rationale: 'Cytotoxic antineoplastic spills pose severe dermal, inhalation, and mutagenic hazards; staff must isolate the area, wear full double chemotherapy-rated PPE and respirator per SDS, and contain waste in a dedicated yellow cytotoxic spill kit.',
    wrongReasons: [
      'ordinary paper towels and household sprays aerosolize toxic chemotherapy agents and expose staff.',
      'single exam gloves permeate rapidly and regular trash bins endanger environmental services workers.',
      'propping doors open spreads hazardous cytotoxic aerosols into patient-care corridors.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.3', practiceId: 'CJ3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A registered nurse realizes she accidentally administered 50 mg of oral metoprolol instead of the ordered 25 mg dose. What is the nurse\'s immediate first action?',
    answer: 'Assess the client\'s blood pressure, apical heart rate, and mental status immediately',
    distractors: [
      'Complete and submit the online hospital incident report before checking the client',
      'Wait until the next scheduled four-hour vital sign round to avoid alarming the client',
      'Document only 25 mg in the MAR because the client currently looks comfortable',
    ],
    rationale: 'Client safety always comes first after any medication error: immediately assess the client for bradycardia or hypotension, then notify the provider, chart objectively in the EHR, and file a separate confidential incident report.',
    wrongReasons: [
      'filing administrative paperwork before evaluating bedside hemodynamics delays urgent beta-blocker monitoring.',
      'waiting four hours risks missed symptomatic bradycardia or hypotensive syncope.',
      'falsifying medication administration records is illegal and endangers accurate clinical follow-up.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.3', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During an internal hospital fire on a medical unit, who is authorized to shut off the main corridor zone medical-oxygen shutoff valve?',
    answer: 'Designated leadership or engineering after verifying alternative oxygen for dependent clients',
    distractors: [
      'Any visitor walking past the glass emergency valve cabinet in the hallway',
      'The first nurse noticing smoke, immediately without checking ventilator clients',
      'Housekeeping staff prior to evacuating non-ambulatory unit residents',
    ],
    rationale: 'Shutting off zone medical oxygen terminates supply to every wall outlet and ventilator in that wing; it must be coordinated by designated unit leadership/engineering only after securing portable cylinders or backup oxygen for dependent clients.',
    wrongReasons: [
      'untrained visitors could abruptly cut life-sustaining oxygen to ventilator-dependent rooms.',
      'shutting zone valves without switching ventilator clients to portable tanks causes immediate asphyxia.',
      'environmental services staff do not manage clinical life-support gas infrastructure.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.3', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An adult receiving continuous home oxygen at 2 L/min via nasal cannula asks how to stay safe in the kitchen and bedroom. Which teaching point is essential?',
    answer: 'Keep oxygen tanks at least ten feet from open flames and use cotton bedding',
    distractors: [
      'Apply petroleum jelly inside the nares nightly to soothe dry mucosa',
      'Store backup oxygen cylinders flat beneath the gas stove for convenience',
      'Increase flow rate freely to 6 L/min whenever feeling mildly short of breath',
    ],
    rationale: 'Oxygen vigorously supports combustion; keeping equipment well away from open flames/sparks, avoiding static-producing wool/synthetic fabrics, avoiding petroleum-based oils, and storing cylinders upright prevent fires.',
    wrongReasons: [
      'petroleum-based products are flammable in oxygen-enriched air; water-based lubricants must be used instead.',
      'storing pressurized cylinders horizontally near open stove burners invites catastrophic explosion.',
      'changing prescribed oxygen flow rates independently risks CO2 retention in chronic lung disease.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.3', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During a tornado warning with imminent funnel cloud sighting near a multi-story hospital, where should staff move ambulatory and wheelchair clients?',
    answer: 'Interior windowless hallways or lower-floor stairwells away from glass',
    distractors: [
      'Directly beside large exterior glass lobby windows for clear visibility',
      'Outdoors into the open surface parking garage beneath power lines',
      'Upward onto the top-floor rooftop helipad for faster air evacuation',
    ],
    rationale: 'Severe wind and tornado protection moves clients away from shatter-prone exterior glass into interior structural hallways, bathrooms, or lower levels while covering clients with blankets to shield against flying debris.',
    wrongReasons: [
      'exterior windows shatter inward during tornadoes, causing severe penetrating trauma.',
      'open parking areas expose vulnerable patients to flying debris and downed electrical hazards.',
      'rooftop decks offer zero structural shelter from high-velocity cyclonic winds.',
    ],
  },

  // RN2.4 Surgical Asepsis, Sterile Field Integrity, Medical Device Safety (7)
  {
    chapter: 2, topicId: 'RN2.4', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When opening a wrapped sterile surgical linen pack on an overbed table, which outer flap should the nurse unfold first?',
    answer: 'The farthest flap opened away from the nurse\'s body',
    distractors: [
      'The nearest flap pulled directly toward the nurse\'s scrub uniform',
      'Both lateral flaps simultaneously while reaching over the pack center',
      'Any flap chosen randomly as long as sterile gloves are already worn',
    ],
    rationale: 'Opening the distal (farthest) flap away from the body first prevents the nurse\'s non-sterile arms and uniform from ever crossing over the exposed sterile interior surface.',
    wrongReasons: [
      'opening the nearest flap first forces subsequent arm movement directly over exposed sterile contents.',
      'reaching across the center of a sterile wrap drops skin flakes and microbes onto sterile supplies.',
      'flap opening sequence preserves sterility regardless of whether sterile gloves are donned afterward.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.4', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'While setting up a sterile urinary catheterization tray, the nurse accidentally lets her sterile-gloved hand drop briefly below waist level beside the bed. What must she do?',
    answer: 'Consider the glove contaminated and replace sterile gloves before proceeding',
    distractors: [
      'Continue smoothly because the hand did not visibly brush the floor',
      'Wipe the gloved fingertips quickly with an alcohol prep pad',
      'Keep using that hand solely to hold the sterile catheter tip',
    ],
    rationale: 'Any sterile object or gloved hand dropping below waist level or out of direct visual sight is automatically considered contaminated and must be replaced to prevent catheter-associated urinary tract infection.',
    wrongReasons: [
      'surgical asepsis classifies every zone below the waist as non-sterile regardless of visible contact.',
      'alcohol swabs do not re-sterilize contaminated sterile latex or nitrile gloves.',
      'handling a sterile urinary catheter with a contaminated glove introduces bacteria directly into the bladder.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.4', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which zone of a flat sterile drape spread across a procedure table is always considered non-sterile by surgical asepsis standards?',
    answer: 'The outer one-inch (2.5 cm) perimeter border around all four edges',
    distractors: [
      'The exact center square where sterile forceps are placed initially',
      'Only the underside edge touching the floor if the drape hangs down',
      'No portion of the drape unless visible blood stains appear',
    ],
    rationale: 'Because outer edges contact non-sterile hands during placement and border unsterile air/table surfaces, the outer 1-inch (2.5 cm) margin of every sterile drape is considered contaminated.',
    wrongReasons: [
      'the central interior region well inside the one-inch margin is the designated sterile working field.',
      'both hanging edges below table level AND the top outer one-inch perimeter are non-sterile.',
      'microscopic contamination occurs along the border without any visible blood or soil.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.4', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A hospitalized woman has a sealed internal cesium brachytherapy implant in place for cervical cancer. Which nursing safety plan correctly applies Time, Distance, and Shielding?',
    answer: 'Use lead shielding, limit visits <= 30 min/shift, and keep long forceps ready',
    distractors: [
      'Allow her pregnant daughter to sit bedside holding her hand for two hours',
      'Assign one dedicated RN to stay inside the room continuously for an eight-hour shift',
      'Pick up a dislodged radioactive implant quickly with double-gloved fingers',
    ],
    rationale: 'Brachytherapy safety limits individual staff exposure to <=30 minutes per shift (rotating caregivers), maximizes distance (>=6 ft), shields with lead aprons/dosimeters, bans pregnant/minor visitors, and uses long forceps plus a lead container if dislodged.',
    wrongReasons: [
      'pregnant individuals and children under 18 must never enter rooms containing internal radiation implants.',
      'continuous eight-hour exposure violates strict ALARA time limits and causes excessive occupational radiation.',
      'touching a dislodged radioactive seed directly with fingers causes severe localized radiation burns.',
    ],
    verify: () => 30 <= 30 && 6 >= 6,
  },
  {
    chapter: 2, topicId: 'RN2.4', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Before plugging a bedside sequential compression device (SCD) pump into a hospital wall outlet, the nurse notices frayed insulation exposing copper wire near the plug. What is the priority action?',
    answer: 'Remove the pump from service, tag it defective, and notify biomedical engineering',
    distractors: [
      'Wrap the exposed wire neatly with waterproof silk medical tape and plug it in',
      'Plug the device into an ungrounded two-prong extension adapter instead',
      'Keep using the pump at low pressure until evening shift replaces it',
    ],
    rationale: 'Damaged electrical insulation creates immediate electrocution and microshock/fire hazards; defective equipment must be removed from client care immediately, labeled out-of-service, and routed to biomedical engineering.',
    wrongReasons: [
      'medical tape does not provide electrical insulation and risks lethal shock or bedside fire.',
      'bypassing three-prong hospital grounding defeats essential electrical leakage protection.',
      'continuing to run damaged electrical equipment endangers both client and staff immediately.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.4', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'To prevent catheter-associated urinary tract infection (CAUTI) in a client with an indwelling Foley catheter, which bedside practice is mandatory?',
    answer: 'Keep the drainage bag strictly below bladder level without touching the floor',
    distractors: [
      'Disconnect the drainage tubing daily to rinse the bag with warm tap water',
      'Rest the urine collection bag beside the client\'s pillow during stretcher transport',
      'Perform routine prophylactic bladder irrigations with sterile saline every shift',
    ],
    rationale: 'Maintaining a closed sterile drainage system positioned strictly below bladder level (off the floor) prevents retrograde reflux of colonized urine back into the bladder—the leading mechanism of CAUTI.',
    wrongReasons: [
      'breaking the closed sterile system introduces bacteria directly into the urinary tract.',
      'elevating the bag above bladder level causes immediate contaminated urine reflux into the bladder.',
      'routine prophylactic irrigation breaks closed drainage sterility unless specifically ordered for clot obstruction.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.4', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When pouring sterile normal saline from an opened bottle into a sterile basin on a wound-care tray, how does the nurse maintain asepsis?',
    answer: 'Hold the bottle lip 1-2 inches above the basin with label facing the palm, avoiding splash',
    distractors: [
      'Rest the unsterile bottle rim firmly against the sterile basin edge to prevent dripping',
      'Pour rapidly from twelve inches high so liquid splashes across the sterile drape',
      'Recap the remaining solution loosely to reuse for another client tomorrow',
    ],
    rationale: 'Holding the bottle label against the palm (protecting readability), keeping the unsterile lip 1-2 inches above without touching the sterile basin, and pouring smoothly without splashing preserve sterile field integrity.',
    wrongReasons: [
      'touching the unsterile bottle rim directly against the sterile basin contaminates the sterile setup.',
      'splashing liquid onto the sterile paper drape triggers immediate capillary strike-through contamination.',
      'multi-client reuse of opened sterile irrigation bottles violates single-client infection control.',
    ],
  },

  // ==================== CHAPTER 3: HEALTH PROMOTION & MAINTENANCE (30) ====================
  // RN3.1 Antepartum Care, Naegele Rule, Prenatal Screening, High-Risk Pregnancy (8)
  {
    chapter: 3, topicId: 'RN3.1', practiceId: 'CJ2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A pregnant client reports that the first day of her Last Menstrual Period (LMP) was November 12, 2026. Using Naegele\'s Rule, what is her Estimated Date of Delivery (EDD)?',
    answer: 'August 19, 2027',
    distractors: [
      'August 5, 2027 after subtracting seven days from the starting month',
      'September 19, 2027 after subtracting two months instead of three',
      'July 19, 2027 after subtracting four calendar months from November',
    ],
    rationale: 'Naegele\'s Rule subtracts 3 calendar months from the first day of the LMP (November -> August), adds 7 days (12 + 7 = 19), and adds 1 year (2026 -> 2027), producing an exact EDD of August 19, 2027.',
    wrongReasons: [
      'subtracting seven days instead of adding seven days underestimates gestational duration by two weeks.',
      'subtracting only two months adds an extra month beyond the standard 280-day pregnancy span.',
      'subtracting four months shortens estimated gestation by one full month.',
    ],
    verify: () => {
      const lmpMonth = 11; const lmpDay = 12; const lmpYear = 2026;
      const eddMonth = lmpMonth - 3; const eddDay = lmpDay + 7; const eddYear = lmpYear + 1;
      return eddMonth === 8 && eddDay === 19 && eddYear === 2027;
    },
  },
  {
    chapter: 3, topicId: 'RN3.1', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A pregnant woman is currently at 14 weeks gestation. Her obstetrical history includes one term infant delivered at 39 weeks, twins delivered at 34 weeks (both living), and one miscarriage at 10 weeks. What is her exact GTPAL?',
    answer: 'G4 T1 P1 A1 L3',
    distractors: [
      'G4 T1 P2 A1 L3 counting the twin gestation as two separate preterm deliveries',
      'G3 T1 P1 A1 L3 omitting the current fourteen-week pregnancy from gravida',
      'G5 T1 P1 A1 L3 counting each twin separately under total gravida pregnancies',
    ],
    rationale: 'Gravida counts total pregnancies including the current one (4: current + term + twin pregnancy + miscarriage); Term = 1 (39 wk); Preterm = 1 (twin birth counts as ONE delivery event); Abortions <20 wk = 1; Living children = 3 (1 term + 2 twins).',
    wrongReasons: [
      'multiple-gestation deliveries count as a single Preterm (P) birth event rather than two separate deliveries.',
      'gravida always includes the current pregnancy, making total pregnancies four rather than three.',
      'twins carried during one pregnancy count as a single gravida count, not two separate pregnancies.',
    ],
    verify: () => {
      const G = 4; const T = 1; const P = 1; const A = 1; const L = 3;
      return G === 1 + 1 + 1 + 1 && T === 1 && P === 1 && A === 1 && L === 1 + 2;
    },
  },
  {
    chapter: 3, topicId: 'RN3.1', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An Rh-negative pregnant client with a negative indirect Coombs test reaches 28 weeks gestation. Which prenatal medication prevents maternal isoimmunization?',
    answer: 'IM RhoGAM at 28 weeks and within 72 hours postpartum if infant is Rh-positive',
    distractors: [
      'Live-attenuated rubella immunization immediately at 28 weeks gestation',
      'Oral ferrous sulfate paired with weekly vitamin K injections',
      'Intravenous oxytocin infusion at 28 weeks to clear fetal red cells',
    ],
    rationale: 'Administering RhoGAM at 28 weeks gestation (and again within 72 hours after delivery if the infant is Rh-positive, or after amniocentesis/bleeding) clears fetal Rh-positive red cells before the mother forms anti-D antibodies.',
    wrongReasons: [
      'live-attenuated rubella vaccine is strictly contraindicated during pregnancy and does not prevent Rh sensitization.',
      'iron and vitamin K treat anemia and coagulation rather than Rh alloimmunization.',
      'oxytocin stimulates uterine contractions and would induce dangerous preterm labor at 28 weeks.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.1', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A 35-week pregnant woman arrives clutching her abdomen with sudden severe knife-like pain, dark-red vaginal bleeding, a rigid board-like uterus, and fetal bradycardia (92 bpm). Which obstetrical emergency is suspected?',
    answer: 'Abruptio placentae (premature placental separation)',
    distractors: [
      'Complete placenta previa with painless cervical bleeding',
      'Normal third-trimester Braxton Hicks uterine tightening',
      'Expected bloody show signaling early latent labor onset',
    ],
    rationale: 'Sudden severe abdominal pain, dark-red bleeding, rigid board-like uterine hypertonicity, and acute fetal distress are classic hallmarks of abruptio placentae, carrying high risk for maternal DIC and fetal hypoxia.',
    wrongReasons: [
      'placenta previa characteristically presents with painless bright-red bleeding and a soft nontender uterus.',
      'Braxton Hicks contractions are irregular, painless, and never cause rigid hypertonicity or fetal bradycardia.',
      'normal bloody show produces scant pink-tinged mucus without severe pain, uterine rigidity, or fetal distress.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.1', practiceId: 'CJ3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A 34-week pregnant adult with severe preeclampsia receives IV magnesium sulfate at 2 g/hr (from 20 g in 500 mL). Her hourly urine output falls to 18 mL/hr, patellar reflexes disappear (0), and RR drops to 10/min. What is the priority nursing action?',
    answer: 'Stop the magnesium sulfate infusion immediately and prepare IV calcium gluconate',
    distractors: [
      'Increase the infusion from 50 mL/hr to 75 mL/hr to control blood pressure',
      'Wait for a stat serum magnesium laboratory result before pausing the pump',
      'Administer oral nifedipine while continuing magnesium at half speed',
    ],
    rationale: 'Oliguria (<30 mL/hr), absent deep tendon reflexes, and respiratory depression (<12/min) indicate acute magnesium toxicity; the nurse must STOP the infusion immediately, support oxygenation, and administer the antidote IV calcium gluconate.',
    wrongReasons: [
      'increasing magnesium accelerates respiratory arrest, and magnesium prevents seizures rather than treating severe BP.',
      'delaying cessation to await laboratory confirmation risks fatal respiratory and cardiac arrest.',
      'continuing magnesium at any rate during absent reflexes and RR 10/min worsens toxic neuromuscular blockade.',
    ],
    verify: () => {
      const concMgPerMl = (20 * 1000) / 500; // 40 mg/mL = 0.04 g/mL
      const rateMlHr = 2000 / concMgPerMl; // 50 mL/hr
      return rateMlHr === 50 && 18 < 30 && 10 < 12;
    },
  },
  {
    chapter: 3, topicId: 'RN3.1', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A 30-week pregnant client with gestational hypertension calls the clinic reporting a throbbing frontal headache unrelieved by acetaminophen, seeing floating dark spots, and right upper quadrant pain. What should the nurse instruct?',
    answer: 'Come to labor and delivery triage immediately for severe preeclampsia and HELLP evaluation',
    distractors: [
      'Take two extra ibuprofen tablets and rest quietly until next week\'s visit',
      'Drink a caffeinated beverage and check blood pressure again tomorrow morning',
      'Reassure her that visual floaters and liver pain are normal third-trimester pressure',
    ],
    rationale: 'Persistent headache, visual scotomata, and right upper quadrant epigastric pain are neurological and hepatic severe features signaling impending eclampsia or HELLP syndrome (hemolysis, elevated liver enzymes, low platelets).',
    wrongReasons: [
      'NSAIDs like ibuprofen are avoided in late pregnancy (premature ductus arteriosus closure) and delay emergency care.',
      'waiting until morning risks eclamptic seizures, hepatic rupture, or placental abruption.',
      'visual changes and RUQ pain are never normal pregnancy discomforts and always require urgent evaluation.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A 36-week pregnant client asks why a rectovaginal swab is collected during today\'s routine prenatal appointment. What is the accurate nursing explanation?',
    answer: 'Screens for Group B Streptococcus so IV antibiotics can protect the newborn during labor',
    distractors: [
      'Detects gestational diabetes mellitus before the third-trimester glucose test',
      'Measures placental estrogen levels to verify fetal lung surfactant maturity',
      'Determines maternal Rh blood type before administering postpartum RhoGAM',
    ],
    rationale: 'Universal CDC/ACOG screening at 36-37 weeks detects asymptomatic Group B Streptococcus (GBS) colonization so intrapartum IV penicillin/ampicillin can prevent life-threatening early-onset neonatal sepsis.',
    wrongReasons: [
      'gestational diabetes is screened via oral glucose challenge blood testing at 24-28 weeks.',
      'fetal lung maturity is evaluated by amniotic L/S ratio, not rectovaginal bacterial swabs.',
      'maternal Rh status is determined by an initial prenatal blood type and antibody screen.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A pregnant client at 28 weeks reports dizziness and lightheadedness whenever she lies flat on her back during ultrasound scans. Which mechanism and simple nursing fix apply?',
    answer: 'Supine vena cava compression; place a wedge under one hip for lateral tilt',
    distractors: [
      'Acute hyperventilation alkalosis; have her breathe rapidly into a paper bag',
      'Severe preeclampsia onset; begin immediate intravenous magnesium sulfate',
      'Hypoglycemic shock; infuse rapid intravenous fifty-percent dextrose',
    ],
    rationale: 'In late pregnancy, the gravid uterus compresses the inferior vena cava when supine (supine hypotensive syndrome), reducing venous return; tilting the mother left-lateral with a hip wedge restores cardiac output rapidly.',
    wrongReasons: [
      'rebreathing into a paper bag worsens hypoxia and fails to relieve mechanical venous compression.',
      'supine positional dizziness alone reflects vena cava compression rather than severe preeclampsia.',
      'positional syncope resolving with lateral tilt does not indicate acute hypoglycemic shock.',
    ],
  },

  // RN3.2 Intrapartum Fetal Monitoring (VEAL CHOP), Postpartum Recovery, Newborn Apgar (8)
  {
    chapter: 3, topicId: 'RN3.2', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On an electronic fetal monitor, the nurse notes abrupt V-shaped fetal heart rate drops that vary in timing relative to contractions. Using VEAL CHOP, what is the primary cause and first nursing action?',
    answer: 'Umbilical cord compression; reposition the laboring mother immediately',
    distractors: [
      'Normal fetal head compression; document and perform no interventions',
      'Reassuring fetal well-being; increase the intravenous oxytocin rate',
      'Maternal fever tachycardia; apply cold compresses to the forehead only',
    ],
    rationale: 'Variable decelerations (V -> C) result from umbilical cord compression; changing maternal position (side-to-side or knee-chest) immediately relieves mechanical cord pressure and restores fetal perfusion.',
    wrongReasons: [
      'head compression produces uniform Early decelerations mirroring contractions rather than abrupt variable drops.',
      'increasing oxytocin intensifies contractions and worsens umbilical cord compression.',
      'maternal fever elevates baseline fetal heart rate rather than creating abrupt variable decelerations.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.2', practiceId: 'CJ2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A laboring woman at 8 cm dilation shows uniform, gradual fetal heart rate decreases whose nadir aligns precisely with each contraction peak and returns to baseline as the contraction ends. What does this represent?',
    answer: 'Early decelerations from benign fetal head compression; continue routine monitoring',
    distractors: [
      'Late decelerations from placental insufficiency requiring immediate cesarean',
      'Variable decelerations requiring urgent amnioinfusion and knee-chest tilt',
      'Sinusoidal fetal anemia requiring immediate intrauterine transfusion',
    ],
    rationale: 'Early decelerations (E -> H) mirror contractions cleanly due to vagal stimulation from benign fetal head compression during descent and require no emergency intervention beyond ongoing observation.',
    wrongReasons: [
      'late decelerations begin after the contraction peak and recover slowly after the contraction ends.',
      'variable decelerations drop abruptly with irregular timing unrelated to contraction onset.',
      'sinusoidal tracings show smooth, undulating waves lacking normal variability.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Three hours after vaginal delivery, a nurse palpates a mother\'s uterine fundus 3 cm above the umbilicus, soft/boggy, and deviated to the right, with a gush of lochia rubra. After massaging the fundus while supporting the lower segment, what is the next priority?',
    answer: 'Assist the mother to empty her distended urinary bladder',
    distractors: [
      'Apply an ice pack to the fundus and reassess in two hours',
      'Administer oral stool softeners to reduce pelvic pressure',
      'Document normal involution because boggy tone is expected at three hours',
    ],
    rationale: 'A full bladder physically pushes the uterus upward and laterally (usually to the right), preventing effective myometrial contraction; emptying the bladder allows the uterus to stay firm and midline, halting hemorrhage.',
    wrongReasons: [
      'waiting two hours while the uterus remains displaced risks severe postpartum blood loss.',
      'constipation does not displace the fundus acutely right after delivery like a full bladder does.',
      'a boggy deviated uterus is abnormal uterine atony—the leading cause of early postpartum hemorrhage.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.2', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'At 1 minute after birth, a newborn has a pink trunk with blue hands and feet (acrocyanosis), heart rate 136 bpm, vigorous crying, active flexed extremities, and pulls away with a strong cough during suctioning. What is the exact Apgar score?',
    answer: '9 (routine newborn transition care)',
    distractors: [
      '10 because blue hands and feet score full appearance points',
      '7 indicating borderline distress requiring immediate bag-mask ventilation',
      '6 indicating moderate depression requiring vigorous resuscitation',
    ],
    rationale: 'Scoring each Apgar domain (0-2): Appearance = 1 (acrocyanosis), Pulse = 2 (>=100 bpm), Grimace = 2 (cough/pull away), Activity = 2 (active flexion), Respirations = 2 (vigorous cry) -> 1 + 2 + 2 + 2 + 2 = 9 (normal 7-10).',
    wrongReasons: [
      'acrocyanosis (pink body with blue extremities) always scores 1 point rather than 2 on Appearance.',
      'heart rate, cry, tone, and grimace all score full 2 points each, totaling 9 rather than 7.',
      'a score of 6 would require multiple depressed vital or tone criteria not present in this vigorous newborn.',
    ],
    verify: () => (1 + 2 + 2 + 2 + 2) === 9,
  },
  {
    chapter: 3, topicId: 'RN3.2', practiceId: 'CJ1', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'At 1 minute of life, a newborn is pale gray all over (0), has a heart rate of 84 bpm (1), shows minimal facial grimace (1), has some flexion of extremities (1), and displays slow irregular gasping respirations (1). What is the exact Apgar score and priority action?',
    answer: 'Score 4; warm, clear airway, stimulate, and prepare PPV',
    distractors: [
      'Score 6; place immediately skin-to-skin without resuscitation gear',
      'Score 2; withhold stimulation until the five-minute score is calculated',
      'Score 8; proceed directly with routine hepatitis B vaccination',
    ],
    rationale: 'Summing Appearance (0) + Pulse <100 (1) + Grimace (1) + Activity (1) + Slow respirations (1) equals 4 (moderate neonatal distress, 4-6), requiring immediate warming, airway clearance, tactile stimulation, and ventilatory support for HR < 100.',
    wrongReasons: [
      'summing 0 + 1 + 1 + 1 + 1 yields 4 rather than 6, and a heart rate under 100 requires active resuscitation support.',
      'never delay neonatal stabilization waiting for the 5-minute Apgar score.',
      'a pale, bradycardic, gasping newborn scores 4 rather than 8 and needs urgent respiratory assistance.',
    ],
    verify: () => (0 + 1 + 1 + 1 + 1) === 4 && 84 < 100,
  },
  {
    chapter: 3, topicId: 'RN3.2', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why is an intramuscular dose of Vitamin K (phytonadione) injected into a newborn\'s vastus lateralis muscle shortly after birth?',
    answer: 'Prevents newborn hemorrhagic disease because sterile infant gut flora lacks Vitamin K synthesis',
    distractors: [
      'Prevents bacterial ophthalmia neonatorum acquired in the birth canal',
      'Boosts maternal breast-milk antibody transfer during initial colostrum feeds',
      'Accelerates bilirubin conjugation to cure physiologic newborn jaundice',
    ],
    rationale: 'Newborns are born with sterile intestines lacking Vitamin K-producing bacteria needed to synthesize clotting factors II, VII, IX, and X; a single IM Vitamin K dose in the vastus lateralis prevents hemorrhagic bleeding.',
    wrongReasons: [
      'erythromycin ophthalmic ointment—not Vitamin K—prevents gonococcal or chlamydial eye infection.',
      'Vitamin K acts on neonatal hepatic clotting factors rather than maternal milk immunity.',
      'phototherapy and frequent feeding—not Vitamin K—manage elevated unconjugated bilirubin.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.2', practiceId: 'CJ3', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'Immediately after spontaneous rupture of membranes in a laboring client, the nurse sees a glistening loop of umbilical cord protruding from the vagina and fetal heart rate plunges to 70 bpm. What is the priority bedside action?',
    answer: 'Insert a sterile gloved hand to lift the presenting fetal part off the cord and place mother knee-chest',
    distractors: [
      'Push the prolapsed umbilical cord gently back inside the uterine cavity',
      'Apply dry sterile gauze over the cord and wait for spontaneous vaginal delivery',
      'Increase the oxytocin drip to expedite rapid vaginal birth immediately',
    ],
    rationale: 'Umbilical cord prolapse causes immediate fetal asphyxia; the nurse calls for emergency cesarean while continuously lifting the fetal presenting part off the cord with a sterile gloved hand (Trendelenburg/knee-chest) and wrapping the exposed cord in warm sterile saline gauze.',
    wrongReasons: [
      'attempting to push a prolapsed cord back into the uterus worsens vasospasm and cord compression.',
      'dry gauze dehydrates and constricts umbilical vessels, and vaginal waiting causes fetal demise.',
      'oxytocin intensifies contractions and crushes the compressed umbilical cord further.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.2', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A newborn delivered 14 hours ago develops visible facial and chest jaundice with a total serum bilirubin of 13.8 mg/dL. How does the nurse classify this finding?',
    answer: 'Pathologic jaundice requiring urgent provider notification and phototherapy evaluation',
    distractors: [
      'Expected physiologic jaundice that typically appears within the first twelve hours',
      'Normal harmless acrocyanosis that resolves with warm swaddling blankets',
      'Benign breast-milk jaundice requiring immediate permanent formula switching',
    ],
    rationale: 'Jaundice appearing within the FIRST 24 hours of life is ALWAYS pathologic (often ABO/Rh hemolytic incompatibility) and risks bilirubin encephalopathy (kernicterus), requiring urgent provider escalation and phototherapy.',
    wrongReasons: [
      'normal physiologic jaundice appears AFTER 24 hours (typically days 2-4), never at 14 hours of age.',
      'acrocyanosis is bluish hands/feet from immature peripheral circulation, not yellow hyperbilirubinemia.',
      'late-onset breast-milk jaundice emerges after day 5-7 and rarely requires stopping breastfeeding permanently.',
    ],
    verify: () => 14 < 24 && 13.8 > 12,
  },

  // RN3.3 Lifespan Developmental Milestones (7)
  {
    chapter: 3, topicId: 'RN3.3', practiceId: 'CJ6', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A healthy infant weighed 3.5 kg (7.7 lb) at birth. At the 6-month and 12-month well-child visits, which weights confirm expected physical growth?',
    answer: 'Approximately 7.0 kg at 6 months and 10.5 kg at 12 months',
    distractors: [
      'Approximately 5.0 kg at 6 months and 7.0 kg at 12 months',
      'Approximately 10.5 kg at 6 months and 17.5 kg at 12 months',
      'Approximately 4.5 kg at 6 months and 6.0 kg at 12 months',
    ],
    rationale: 'Healthy full-term infants typically double their birth weight by 5-6 months (`3.5 * 2 = 7.0 kg`) and triple their birth weight by 12 months (`3.5 * 3 = 10.5 kg`).',
    wrongReasons: [
      'gaining only to 5.0 kg by 6 months and doubling only at 12 months indicates concerning failure to thrive.',
      'tripling weight by 6 months and quintupling by 12 months far exceeds standard infant growth velocity.',
      'minimal weight gain across the first year indicates severe nutritional or metabolic deficiency.',
    ],
    verify: () => (3.5 * 2 === 7.0) && (3.5 * 3 === 10.5),
  },
  {
    chapter: 3, topicId: 'RN3.3', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which parent statement during newborn discharge teaching confirms accurate understanding of Sudden Infant Death Syndrome (SIDS) prevention?',
    answer: 'We will place our baby flat on her back on a firm bare crib mattress with no blankets or bumpers',
    distractors: [
      'We will prop our baby on her side with rolled towels to prevent spitting up',
      'We will share our adult queen bed so we can hear every breath overnight',
      'We will place a soft plush quilt and crib bumpers inside for cozy warmth',
    ],
    rationale: 'AAP Safe Sleep standards mandate placing infants strictly supine ("Back to Sleep") on a firm, flat, bare crib surface in the parents\' room (room-sharing, NOT bed-sharing) with zero loose bedding, pillows, or bumpers.',
    wrongReasons: [
      'side positioning and rolled towels easily allow infants to roll prone and suffocate.',
      'adult bed-sharing significantly elevates infant entrapment and overlay suffocation risks.',
      'soft quilts, stuffed toys, and bumper pads obstruct infant airways and heighten SIDS risk.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.3', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A father asks if he can stir a teaspoon of raw clover honey into his 8-month-old infant\'s warm water to soothe teething discomfort. What is the nurse\'s priority guidance?',
    answer: 'Avoid all honey until after 12 months of age due to infant botulism risk',
    distractors: [
      'Approve raw honey safely once the infant begins eating pureed vegetables',
      'Advise boiling the honey briefly to eliminate all bacterial neurotoxin risk',
      'Substitute whole cow\'s milk at 8 months because milk soothes gums safely',
    ],
    rationale: 'Honey may contain Clostridium botulinum spores that germinate inside an infant\'s immature gut under 12 months, causing life-threatening flaccid paralysis (infant botulism); both honey and whole cow\'s milk are withheld until age 1 year.',
    wrongReasons: [
      'introducing solid purees at 6 months does not protect an 8-month-old gut against botulinum spores.',
      'ordinary household heating does not reliably destroy heat-resistant Clostridium botulinum spores.',
      'whole cow\'s milk is avoided under 12 months because it strains immature kidneys and causes occult GI iron loss.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.3', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When preparing a hospitalized 2-year-old toddler (Erikson Autonomy vs Shame and Doubt) to take an oral antibiotic suspension, which nursing approach best encourages cooperation?',
    answer: 'Offer a simple choice: "Would you like to take your medicine from the blue cup or the syringe?"',
    distractors: [
      'Ask openly: "Do you want to take your antibiotic right now or skip it?"',
      'Deliver a ten-minute anatomical lecture on how antibiotics kill bacteria',
      'Hide the medicine secretly inside a full bottle of favorite apple juice',
    ],
    rationale: 'Toddlers assert independence through negativism; offering a structured two-choice option over HOW (never WHETHER) to take essential medication honors Erikson\'s autonomy stage safely.',
    wrongReasons: [
      'asking a yes/no question invites an automatic toddler "No!" over a non-negotiable medication.',
      'abstract physiological explanations exceed a 2-year-old\'s preoperational cognitive comprehension.',
      'hiding medicine in large drinks risks incomplete dosing if the child refuses to finish the cup and erodes trust.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.3', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A 4-year-old preschooler scheduled for tonsillectomy believes she is in the hospital as punishment for yelling at her baby brother. Which developmental characteristic explains this and how should the nurse respond?',
    answer: 'Magical thinking (Initiative vs Guilt); reassure her clearly that illness is never punishment',
    distractors: [
      'Abstract formal operational logic; ask her to write a pro-and-con surgery essay',
      'Adolescent identity confusion; emphasize peer acceptance after recovery',
      'Infant object-permanence fear; play peek-a-boo until anesthesia starts',
    ],
    rationale: 'Preschoolers (3-5 years) exhibit Piagetian magical thinking and Erikson\'s Initiative vs Guilt, frequently viewing illness or procedures as punishment for "bad thoughts"; simple concrete reassurance removes guilt.',
    wrongReasons: [
      'formal operational abstract reasoning develops in adolescence rather than at age four.',
      'identity versus role confusion characterizes adolescents rather than preschool children.',
      'object permanence is an infancy milestone rather than the root of preschool guilt fears.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.3', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During a 9-month well-child check, which physical assessment finding warrants immediate further developmental evaluation?',
    answer: 'Inability to sit unsupported and persistent lack of babbling sounds',
    distractors: [
      'Stranger anxiety and crying when the nurse approaches without a parent',
      'Anterior fontanel still open and soft when palpated upright',
      'Transferring a plastic block smoothly from one hand to the other',
    ],
    rationale: 'Most infants sit unsupported by 7-8 months and babble consonant chains by 6-9 months; absence of both gross motor and language milestones at 9 months signals potential neurodevelopmental delay.',
    wrongReasons: [
      'stranger anxiety peaking around 7-9 months is a healthy attachment milestone.',
      'the anterior fontanel normally remains open until 12-18 months of age.',
      'hand-to-hand object transfer is an expected fine-motor skill around 6-7 months.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.3', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An 84-year-old woman admitted for a minor wrist fracture becomes abruptly disoriented, hallucinatory, and agitated at 02:00 after being sharp and lucid all afternoon. Which nursing assessment is the immediate priority?',
    answer: 'Check pulse oximetry, vital signs, blood glucose, and signs of urinary infection for acute delirium',
    distractors: [
      'Inform the family that she has progressed rapidly into late-stage Alzheimer dementia',
      'Request standing nightly haloperidol without assessing physical triggers',
      'Restrain both wrists to prevent nighttime wandering until daylight rounds',
    ],
    rationale: 'Sudden nocturnal confusion with fluctuating attention defines acute Delirium—a reversible medical emergency frequently driven by hypoxia, UTI, pain, hypoglycemia, or anticholinergic drugs—requiring immediate physiological workup.',
    wrongReasons: [
      'Alzheimer dementia evolves insidiously over months to years rather than appearing overnight.',
      'medicating delirium blindly without investigating hypoxia or infection can mask fatal underlying causes.',
      'physical restraints worsen geriatric delirium agitation and increase injury risk.',
    ],
  },

  // RN3.4 Immunizations, Preventive Screenings, Risk-Reduction Teaching (7)
  {
    chapter: 3, topicId: 'RN3.4', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A 6-month-old arrives for routine DTaP, IPV, Hib, and PCV immunizations. The infant has a mild clear runny nose, normal appetite, and temperature 37.3 C (99.1 F). What should the nurse do?',
    answer: 'Administer all scheduled vaccines into the vastus lateralis as planned',
    distractors: [
      'Postpone every immunization for four weeks until nasal secretions vanish',
      'Inject the vaccines into the dorsogluteal buttock muscle for better absorption',
      'Give only half of each vial dose today to reduce immune stress',
    ],
    rationale: 'Mild afebrile upper respiratory illness is NOT a contraindication to routine childhood vaccines, and the anterolateral thigh (vastus lateralis) is the safest IM injection site for infants to avoid sciatic nerve injury.',
    wrongReasons: [
      'unnecessarily delaying vaccines for minor afebrile colds leaves infants vulnerable to preventable infections.',
      'the dorsogluteal site is strictly avoided in infants due to high risk of sciatic nerve damage.',
      'splitting or halving vaccine doses produces inadequate immunity and violates CDC guidelines.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.4', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A 26-year-old postpartum woman who tested rubella-nonimmune during prenatal screening is preparing for hospital discharge while breastfeeding. When should she receive the MMR vaccine and what teaching is required?',
    answer: 'Administer MMR postpartum before discharge and advise avoiding pregnancy for at least 4 weeks',
    distractors: [
      'Withhold MMR indefinitely because live vaccines pass harmfully through breast milk',
      'Wait until she becomes pregnant again so the fetus gains passive immunity',
      'Skip vaccination because adult rubella carries zero risk to future pregnancies',
    ],
    rationale: 'MMR is safe during breastfeeding and is administered postpartum to nonimmune mothers before discharge, paired with counseling to avoid conception for at least 28 days (4 weeks) due to theoretical live-virus teratogenicity.',
    wrongReasons: [
      'breastfeeding is NOT a contraindication to maternal postpartum MMR immunization.',
      'live-attenuated MMR is strictly contraindicated during pregnancy because rubella is severely teratogenic.',
      'congenital rubella syndrome causes devastating fetal deafness, cataracts, and cardiac anomalies.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.4', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'understand',
    prompt: 'Which health-promotion activity represents Secondary prevention rather than Primary or Tertiary prevention?',
    answer: 'Screening colonoscopy at age 45 for an average-risk asymptomatic adult',
    distractors: [
      'Annual seasonal influenza vaccination for healthy school teachers',
      'Supervised cardiac rehabilitation exercises after myocardial infarction',
      'Helmet safety campaigns preventing traumatic brain injury in cyclists',
    ],
    rationale: 'Secondary prevention focuses on early detection of asymptomatic disease (colonoscopy, mammography, Pap smears, blood pressure screening), whereas Primary prevents onset (vaccines, helmets) and Tertiary minimizes disability after illness (cardiac rehab).',
    wrongReasons: [
      'immunizations prevent disease before it ever develops, exemplifying Primary prevention.',
      'post-MI cardiac rehabilitation limits disability and restores function, exemplifying Tertiary prevention.',
      'bicycle helmet injury-prevention campaigns prevent trauma before occurrence (Primary prevention).',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.4', practiceId: 'CJ6', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A nurse teaches an adult with low health literacy how to check fasting blood glucose and log results at home. Which evaluation technique best verifies genuine understanding?',
    answer: 'Use teach-back: ask the client to demonstrate a test and explain when to call the clinic',
    distractors: [
      'Ask "Do you understand everything we went over today?" and note yes',
      'Hand over a twenty-page medical journal PDF on glycemic metabolism',
      'Quiz the client on technical Latin terminology for pancreatic beta cells',
    ],
    rationale: 'Teach-back paired with return demonstration confirms true practical comprehension in a shame-free manner, overcoming the tendency of clients with low literacy to nod politely to yes/no questions.',
    wrongReasons: [
      'closed yes/no questions frequently elicit polite agreement despite major misunderstandings.',
      'dense technical reading material creates barriers for clients with limited health literacy.',
      'memorizing academic jargon does not verify safe hands-on glucometer operation.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.4', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A 58-year-old adult with a 25 pack-year smoking history who quit 4 years ago asks about recommended cancer screenings. Which preventive screening is specifically indicated for this smoking history?',
    answer: 'Annual low-dose helical CT scan of the chest for lung cancer',
    distractors: [
      'Monthly standard two-view chest X-rays paired with sputum cytology',
      'No lung screening because quitting four years ago eliminates risk completely',
      'Routine annual bronchoscopy under general anesthesia starting at age 55',
    ],
    rationale: 'USPSTF recommends annual low-dose CT (LDCT) lung cancer screening for adults aged 50-80 with a >=20 pack-year smoking history who currently smoke or quit within the past 15 years.',
    wrongReasons: [
      'plain chest radiographs and sputum cytology fail to reduce lung cancer mortality.',
      'elevated lung cancer risk persists for 15 years after smoking cessation, making this client eligible.',
      'invasive bronchoscopy is a diagnostic procedure rather than an asymptomatic screening modality.',
    ],
    verify: () => 58 >= 50 && 58 <= 80 && 25 >= 20 && 4 <= 15,
  },
  {
    chapter: 3, topicId: 'RN3.4', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which adult client is contraindicated from receiving the live-attenuated intranasal influenza vaccine (LAIV) and should receive the inactivated injectable flu shot instead?',
    answer: 'A 32-year-old client currently receiving systemic chemotherapy for lymphoma',
    distractors: [
      'A healthy 24-year-old graduate student with seasonal pollen allergies',
      'A 29-year-old office worker recovering from a mild ankle sprain',
      'A healthy 35-year-old runner who eats a strict vegetarian diet',
    ],
    rationale: 'Immunocompromised adults (such as those on active chemotherapy) and pregnant individuals must avoid live-attenuated vaccines due to risk of viral replication; inactivated injectable influenza vaccine is safe and recommended.',
    wrongReasons: [
      'mild seasonal pollen allergy is not a contraindication to live intranasal influenza vaccine.',
      'an orthopedic sprain does not impair systemic cell-mediated immunity.',
      'dietary preferences have no impact on live-attenuated vaccine safety.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.4', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A postmenopausal 66-year-old woman asks how to reduce osteoporosis fracture risk alongside her DEXA bone density scan. Which lifestyle teaching is highest priority?',
    answer: 'Weight-bearing exercise, adequate calcium plus vitamin D, smoking cessation, and home fall-proofing',
    distractors: [
      'Strict bed rest with non-weight-bearing swimming exclusively to protect joints',
      'Eliminating all dairy and calcium supplements to prevent renal stone formation',
      'Starting high-dose daily oral corticosteroids to strengthen cortical bone',
    ],
    rationale: 'Weight-bearing activities (brisk walking, resistance training) stimulate osteoblastic bone remodeling, while calcium (1,200 mg/day), vitamin D, smoking cessation, and fall reduction prevent osteoporotic fractures.',
    wrongReasons: [
      'prolonged inactivity and exclusively non-weight-bearing routines accelerate bone mineral loss.',
      'calcium deficiency worsens bone resorption; appropriate intake supports skeletal density.',
      'chronic systemic corticosteroids cause severe secondary osteoporosis rather than strengthening bone.',
    ],
  },

  // ==================== CHAPTER 4: PSYCHOSOCIAL INTEGRITY (30) ====================
  // RN4.1 Therapeutic Communication & Boundary Maintenance (8)
  {
    chapter: 4, topicId: 'RN4.1', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An adult newly diagnosed with heart failure says tearfully, "I feel like my whole life is over now." Which nursing reply is most therapeutic?',
    answer: 'This diagnosis feels overwhelming right now; tell me what scares you most',
    distractors: [
      'Do not worry because millions of people live happily with heart failure',
      'Why do you feel that way when your ejection fraction could be much worse?',
      'Let us switch topics and review your breakfast menu choices instead',
    ],
    rationale: 'Reflecting feelings paired with an open-ended invitation encourages the client to explore fears safely, whereas false reassurance, asking "Why?", and abruptly changing the topic block therapeutic dialogue.',
    wrongReasons: [
      'offering clichés like do not worry delivers false reassurance that dismisses authentic grief.',
      'asking why triggers defensiveness and minimizes the client\'s emotional pain.',
      'changing the subject prematurely signals discomfort and shuts down emotional processing.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.1', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A client with schizophrenia points to the corner of the room and shouts, "The guards are aiming lasers at my chest!" What is the nurse\'s best response?',
    answer: 'I do not see anyone in the corner, though I know this feels terrifying; you are safe here',
    distractors: [
      'Let me step over there and ask those guards to put their lasers away',
      'Stop shouting because you know perfectly well nobody is standing there',
      'Why do you keep imagining guards every time you skip your clinic visit?',
    ],
    rationale: 'Gently presenting reality without arguing, validating the client\'s genuine fear, and reinforcing physical safety de-escalates acute perceptual distress while preserving trust.',
    wrongReasons: [
      'playing along with the hallucination reinforces fixed unreality and deepens confusion.',
      'scolding or arguing logically against a fixed psychosis escalates fear and defensive agitation.',
      'asking accusatory why questions provokes shame and increases psychotic distress.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.1', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An adult with borderline personality disorder tells the evening nurse, "You are the only kind nurse here—the day nurse was cruel and ignored me!" Which response maintains healthy therapeutic boundaries?',
    answer: 'Every nurse here follows your care plan consistently; let us talk about what felt frustrating today',
    distractors: [
      'Thank you—I agree the day shift can be rushed, so call only me whenever you need anything',
      'Never criticize my coworkers again or your unit privileges will be revoked',
      'I will give you my personal mobile number so you can text me after discharge',
    ],
    rationale: 'Neutral, team-unified limit-setting counters behavioral splitting calmly while redirecting focus onto the client\'s underlying emotions without taking sides or breaching professional boundaries.',
    wrongReasons: [
      'agreeing with criticism of colleagues reinforces staff splitting and undermines multidisciplinary care.',
      'angry punitive threats damage therapeutic rapport and trigger emotional escalation.',
      'sharing personal phone numbers violates strict professional nurse-client boundary ethics.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.1', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An adult experiencing an acute panic attack breathes rapidly at 32/min, trembles, and gasps, "I am dying—I cannot catch my breath!" What is the priority nursing action?',
    answer: 'Stay with the client, speak in short calm sentences, and guide slow breathing',
    distractors: [
      'Ask the client to analyze childhood events triggering today\'s anxiety attack',
      'Leave the client alone in a dark room for twenty minutes to calm down',
      'Deliver detailed discharge pamphlets describing cognitive behavioral therapy',
    ],
    rationale: 'During panic-level anxiety, perceptual field narrows drastically; remaining calmly present, minimizing environmental stimuli, and giving brief concrete directives ("Breathe in slowly with me") restores physiological control.',
    wrongReasons: [
      'deep psychological exploration is impossible when panic impairs concentration and cognitive processing.',
      'abandoning a terrified client in acute panic intensifies feelings of doom and loss of control.',
      'complex written teaching cannot be absorbed until acute panic subsides to mild or moderate anxiety.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.1', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A client experiencing acute mania paces the unit rapidly, interrupts group sessions loudly, and has barely slept or eaten for three days. Which nursing communication and nutrition strategy is best?',
    answer: 'Use brief calm firm directives, move to a quiet area, and offer high-calorie finger foods',
    distractors: [
      'Encourage vigorous competitive ping-pong matches to burn off excess energy',
      'Serve a five-course hot sit-down meal requiring knife and fork precision',
      'Engage in a lengthy philosophical debate about his grandiose business plans',
    ],
    rationale: 'Clients in acute mania have minimal attention span and high metabolic expenditure; low-stimulation spaces, concise firm boundaries, and portable high-calorie finger foods (sandwiches, fruit, shakes) maintain safety and nutrition.',
    wrongReasons: [
      'competitive high-stimulation games escalate manic agitation and aggression.',
      'sit-down utensil meals go uneaten because manic clients cannot remain seated long enough.',
      'debating grandiose delusions fuels flight of ideas and escalates frustration.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.1', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A nurse sits quietly beside a grieving widower who stops speaking and gazes out the window with tears in his eyes. How does purposeful silence support communication?',
    answer: 'Provides unhurried space to process grief and signals compassionate presence',
    distractors: [
      'Pressures the client to apologize for becoming emotional in public',
      'Indicates the nurse lacks clinical knowledge about bereavement',
      'Encourages immediate suppression of sadness to speed discharge',
    ],
    rationale: 'Therapeutic silence conveys empathy, respect, and unhurried presence ("offering self"), giving grieving clients space to gather thoughts and express sorrow at their own pace.',
    wrongReasons: [
      'therapeutic silence invites safe emotional expression rather than creating awkward guilt.',
      'intentional calm presence is an advanced evidence-based communication skill, not lack of knowledge.',
      'healthy grieving requires expression rather than forced emotional suppression.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.1', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'understand',
    prompt: 'A client with alcohol use disorder says, "I only drink at night because my boss is unfair and stresses me out." Which defense mechanism is this client using?',
    answer: 'Rationalization',
    distractors: [
      'Sublimation channeling frustration into marathon running',
      'Reaction formation expressing exaggerated fondness for his boss',
      'Regression reverting to childhood thumb-sucking behaviors',
    ],
    rationale: 'Rationalization creates socially acceptable excuses or external justifications to explain away maladaptive behavior (blaming workplace stress for chronic alcohol misuse).',
    wrongReasons: [
      'sublimation redirects unacceptable impulses into constructive healthy achievements.',
      'reaction formation adopts the exact opposite emotion or behavior from true underlying feelings.',
      'regression involves retreating to behaviors typical of an earlier developmental age.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.1', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An inpatient client pacing the hallway clenches both fists, raises his voice, and shouts profanities at staff. Which verbal de-escalation measure ensures physical safety first?',
    answer: 'Maintain calm open posture at safe distance near an unobstructed exit and offer simple choices',
    distractors: [
      'Step directly into the client\'s personal space while pointing a finger firmly',
      'Block the doorway with your back to the closed corner wall to show authority',
      'Cross your arms tightly and raise your voice louder than the client\'s shouting',
    ],
    rationale: 'Safe de-escalation preserves personal space (at least two arm-lengths), keeps a clear exit path behind the nurse, uses a low calm voice with non-threatening open hands, and offers structured choices to restore control.',
    wrongReasons: [
      'crowding personal space and pointing fingers provoke defensive physical assault.',
      'trapping yourself in a corner without an unobstructed exit creates extreme physical danger.',
      'matching shouting volume and closed hostile body language rapidly escalate aggression.',
    ],
  },

  // RN4.2 Crisis Intervention, Suicide/Self-Harm Safety, Abuse Reporting, Grief (8)
  {
    chapter: 4, topicId: 'RN4.2', practiceId: 'CJ3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During an outpatient clinic visit, an adult says quietly, "Everyone would be better off if I just disappeared." What is the nurse\'s immediate priority response?',
    answer: 'Ask directly: "Are you having thoughts of killing yourself, and do you have a plan?"',
    distractors: [
      'Avoid mentioning suicide directly so you do not plant harmful ideas',
      'Reassure the client that their family loves them and things always brighten',
      'Schedule a routine follow-up telephone check in two weeks',
    ],
    rationale: 'Asking directly and empathetically about suicidal ideation, specific plan, and lethal means does NOT induce suicide; it is the mandatory first safety step to evaluate lethality and mobilize immediate protection.',
    wrongReasons: [
      'direct assessment is clinically proven not to plant suicidal intent and is essential for safety triage.',
      'false reassurance fails to determine immediate lethality or plan access.',
      'deferring follow-up by two weeks abandons a client voicing active suicidal hopelessness.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An adult admitted after a serious intentional overdose is placed on high-risk inpatient suicide precautions. Which environmental and nursing safeguard is essential?',
    answer: 'Maintain continuous 1:1 line-of-sight observation, remove ligatures/sharps, and check mouth after meds',
    distractors: [
      'Perform fifteen-minute hallway window checks once a no-suicide contract is signed',
      'Allow personal shoelaces and bathrobe belts inside the private bathroom',
      'Leave oral evening antidepressants on the bedside tray to foster independence',
    ],
    rationale: 'High-lethality suicidal clients require uninterrupted 1:1 visual supervision, strict removal of all hanging/cutting hazards (cords, belts, glass, sharps), and direct verification that oral tablets are swallowed (preventing cheeking/hoarding).',
    wrongReasons: [
      'written no-suicide contracts lack evidence of protection and never replace continuous 1:1 observation.',
      'shoelaces, belts, and unsupervised locked bathrooms represent top inpatient ligature hazards.',
      'leaving medications unattended permits pill hoarding for lethal self-poisoning.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.2', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A 6-year-old arrives in the emergency department with spiral humeral fracture and circular bruises in different healing stages across his back; the parent\'s explanation conflicts with the injury. What is the nurse\'s legal obligation?',
    answer: 'Ensure the child\'s medical safety, document objectively, and file a mandatory child protective report',
    distractors: [
      'Confront the parent angrily in the waiting room to obtain a confession first',
      'Wait for a second emergency visit before reporting to avoid false accusations',
      'Keep the suspicion confidential under HIPAA because the parent denies abuse',
    ],
    rationale: 'Registered nurses are legally mandated reporters: reasonable suspicion of child abuse (spiral fractures, patterned bruises of varying ages, inconsistent histories) requires immediate protective reporting without needing definitive proof.',
    wrongReasons: [
      'confronting caregivers aggressively risks flight or retaliation against the vulnerable child.',
      'waiting for repeat injuries leaves a child exposed to escalating severe trauma or fatality.',
      'mandatory child-protection reporting statutes explicitly supersede routine HIPAA privacy limits.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A bruised woman arrives at urgent care for a "kitchen fall," while her partner insists on answering every question and refuses to leave the exam room. What is the nurse\'s best action?',
    answer: 'Arrange a private moment away from the partner (e.g., urine sample or imaging) to screen safely',
    distractors: [
      'Ask directly about domestic violence right in front of the accompanying partner',
      'Tell the woman she must leave her partner tonight before receiving stitches',
      'Skip abuse screening completely because the partner already explained the fall',
    ],
    rationale: 'Intimate partner violence screening must occur strictly in private to avoid escalating retaliation; creating a routine clinical pretext separates the survivor safely to assess danger and craft an individualized safety plan.',
    wrongReasons: [
      'asking about abuse in the abuser\'s presence places the survivor in immediate severe danger.',
      'pressuring a survivor to leave immediately without a safety plan increases lethal separation violence.',
      'accepting a controlling partner\'s narrative misses critical warning cues of ongoing domestic abuse.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.2', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'understand',
    prompt: 'Which crisis category describes an unexpected community wildfire destroying a family\'s home and neighborhood overnight?',
    answer: 'Adventitious crisis',
    distractors: [
      'Maturational crisis associated with normal adolescent identity transition',
      'Routine anticipated retirement adjustment across late adulthood',
      'Mild everyday situational hassle resolving within one hour',
    ],
    rationale: 'Adventitious crises are rare, unplanned, catastrophic events outside everyday life—such as natural disasters, violent crimes, or mass tragedies—as distinct from Maturational (developmental milestones) and Situational (job loss, divorce, illness) crises.',
    wrongReasons: [
      'maturational crises arise from predictable lifespan developmental transitions like marriage or adolescence.',
      'planned retirement represents a normal developmental or situational adjustment rather than a disaster.',
      'catastrophic home loss overwhelms normal coping mechanisms far beyond minor daily stress.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.2', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'understand',
    prompt: 'Four months after her mother\'s sudden death, a client reports occasional waves of sadness, crying when hearing favorite songs, and gradually returning to work and friends. How does the nurse interpret this grief?',
    answer: 'Normal uncomplicated bereavement requiring supportive validation',
    distractors: [
      'Complicated prolonged grief disorder requiring immediate inpatient commitment',
      'Psychotic depressive episode requiring urgent electroconvulsive therapy',
      'Pathological denial indicating complete refusal to accept mortality',
    ],
    rationale: 'Experiencing periodic emotional waves triggered by reminders while gradually resuming daily work and social functioning reflects healthy, normal bereavement rather than complicated grief or severe psychopathology.',
    wrongReasons: [
      'complicated grief involves persistent disabling inability to function well past typical bereavement adjustment.',
      'occasional sadness without delusions, suicidality, or severe functional collapse is not psychotic depression.',
      'acknowledging loss and crying over memories demonstrate emotional engagement rather than denial.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A sexual assault survivor arrives at the emergency department requesting evaluation. Before any physical examination begins, which forensic-evidence and psychological-safety principle applies?',
    answer: 'Obtain informed consent, avoid washing/changing clothes until SANE exam, and preserve emotional control',
    distractors: [
      'Encourage a warm shower immediately to help the survivor feel clean before swabbing',
      'Require the survivor to file a police report before receiving STI or pregnancy prophylaxis',
      'Ask why she walked alone at night to clarify the timeline for nursing notes',
    ],
    rationale: 'Trauma-informed sexual assault nursing restores client choice, requests a Sexual Assault Nurse Examiner (SANE) with consent, preserves physical evidence (no bathing/brushing/changing prior to swabs), and provides medical care regardless of police reporting.',
    wrongReasons: [
      'showering or changing clothing destroys critical trace DNA and forensic evidence prior to examination.',
      'medical treatment and prophylaxis are never contingent upon filing a law-enforcement report.',
      'victim-blaming questions inflict severe psychological retraumatization and serve zero clinical purpose.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.2', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An inpatient teenager admitted for non-suicidal self-injury (superficial forearm cutting) tells the nurse, "I feel the urge to cut right now." What is the most constructive nursing intervention?',
    answer: 'Stay calmly with her and guide safe grounding alternatives such as holding ice cubes or journaling',
    distractors: [
      'Warn her sternly that any further cutting will extend hospitalization indefinitely',
      'Leave her alone with her craft scissors to practice independent self-control',
      'Dismiss the urge as attention-seeking manipulation undeserving of staff time',
    ],
    rationale: 'Remaining neutrally supportive while coaching immediate distress-tolerance skills (ice cube sensory grounding, snapping a band, breathing, expressive writing) helps interrupt self-harm urges safely without shaming.',
    wrongReasons: [
      'punitive threats heighten emotional shame and intensify urges to self-injure.',
      'leaving sharps accessible during an active self-harm urge creates immediate physical injury risk.',
      'labeling self-injury as manipulation alienates the client and overlooks severe underlying emotional pain.',
    ],
  },

  // RN4.3 Substance Use Disorders, Withdrawal & Overdose (7)
  {
    chapter: 4, topicId: 'RN4.3', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A malnourished adult with a 15-year history of heavy daily alcohol use arrives confused and dehydrated; IV fluids with dextrose (D5 0.45% NS) and IV thiamine are ordered. Which administration sequence is mandatory?',
    answer: 'Administer IV thiamine (Vitamin B1) strictly BEFORE starting dextrose fluids',
    distractors: [
      'Infuse the dextrose bolus rapidly first to boost brain glucose before vitamins',
      'Hold thiamine completely until alcohol withdrawal tremors resolve on day five',
      'Mix oral disulfiram into the IV line to discourage future alcohol cravings',
    ],
    rationale: 'Glucose metabolism consumes depleted thiamine stores rapidly; giving IV thiamine BEFORE dextrose prevents precipitating acute Wernicke encephalopathy (ataxia, ophthalmoplegia, permanent Korsakoff memory loss).',
    wrongReasons: [
      'infusing dextrose prior to thiamine depletion replenishment can acutely trigger irreversible Wernicke encephalopathy.',
      'delaying thiamine for five days leaves severe B1 deficiency untreated during high metabolic stress.',
      'disulfiram is an oral aversion therapy contraindicated during acute intoxication or withdrawal.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.3', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An adult found unresponsive with pinpoint pupils and RR 5/min receives IV naloxone and immediately wakes up breathing at 18/min. What is the nurse\'s critical ongoing priority over the next two hours?',
    answer: 'Monitor respiratory rate and sedation continuously for recurrent opioid depression',
    distractors: [
      'Discharge the client promptly once room-air saturation hits 97%',
      'Administer a second high dose of intravenous morphine to ease withdrawal aches',
      'Leave the client unmonitored in the waiting room because naloxone cured the overdose',
    ],
    rationale: 'Naloxone has a shorter half-life (30-90 minutes) than most long-acting or high-potency opioids; as naloxone wears off, life-threatening respiratory depression can recur rapidly, demanding continuous cardiorespiratory surveillance.',
    wrongReasons: [
      'early discharge before the underlying opioid clears risks fatal out-of-hospital re-sedation.',
      'administering additional opioids reverses resuscitation and induces recurrent apnea.',
      'unmonitored waiting areas cannot detect silent rebound hypoventilation.',
    ],
    verify: () => 5 < 12 && 18 >= 12 && 18 <= 20,
  },
  {
    chapter: 4, topicId: 'RN4.3', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Twenty-four hours after halting heavy heroin use, an adult develops rhinorrhea, yawning, dilated pupils, diffuse myalgias, nausea, and diarrhea (COWS score 18). How does opioid withdrawal compare clinically to severe alcohol withdrawal?',
    answer: 'Markedly distressing but rarely fatal; treat supportively with buprenorphine or clonidine',
    distractors: [
      'Commonly triggers fatal tonic-clonic seizures requiring high-dose IV phenytoin',
      'Presents with pinpoint pupils and apnea requiring immediate IV naloxone',
      'Requires immediate emergency dialysis to clear circulating withdrawal toxins',
    ],
    rationale: 'Unlike severe alcohol or benzodiazepine withdrawal (which cause lethal seizures and Delirium Tremens), uncomplicated adult opioid withdrawal causes intense flu-like autonomic distress managed with clonidine, buprenorphine/methadone, and hydration.',
    wrongReasons: [
      'life-threatening withdrawal seizures characterize alcohol/benzodiazepine cessation rather than opioid withdrawal.',
      'pinpoint pupils and apnea signal acute opioid OVERDOSE, whereas opioid withdrawal produces dilated pupils and hyperactive symptoms.',
      'hemodialysis does not treat physiological opioid-receptor withdrawal syndromes.',
    ],
    verify: () => 18 >= 13 && 18 <= 24,
  },
  {
    chapter: 4, topicId: 'RN4.3', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A client beginning outpatient disulfiram (Antabuse) therapy for alcohol abstinence asks what products must be avoided. Which discharge instruction is essential?',
    answer: 'Avoid all alcohol including mouthwash, cough syrups, vanilla extract, and aftershave',
    distractors: [
      'Limit intake strictly to one light beer with dinner on weekends',
      'Resume alcohol safely six hours after skipping a single morning tablet',
      'Take disulfiram only on mornings when strong alcohol cravings occur',
    ],
    rationale: 'Disulfiram blocks acetaldehyde dehydrogenase; even trace hidden alcohol in toiletries, elixirs, or cooking extracts triggers violent flushing, vomiting, hypotension, and arrhythmias—and effects persist up to 14 days after stopping.',
    wrongReasons: [
      'even small amounts of light beer provoke a severe, potentially dangerous disulfiram-alcohol reaction.',
      'enzyme inhibition persists for up to two weeks after discontinuing disulfiram, not merely six hours.',
      'disulfiram requires consistent daily maintenance in a fully alcohol-free, motivated client.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.3', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A young adult arrives in the emergency department after heavy cocaine use with HR 148 bpm, BP 194/112 mmHg, Temp 39.4 C, dilated pupils, and crushing substernal chest pain. Which medication class is avoided initially due to unopposed alpha-vasoconstriction?',
    answer: 'Non-selective beta-blockers (e.g., propranolol)',
    distractors: [
      'Intravenous benzodiazepines (e.g., lorazepam) for sympathetic agitation',
      'Sublingual nitroglycerin for coronary vasospasm chest pain',
      'Supplemental oxygen paired with active external cooling measures',
    ],
    rationale: 'In acute cocaine-induced coronary vasospasm and sympathetic crisis, benzodiazepines and nitroglycerin are first-line, whereas beta-blockers (especially non-selective) risk worsening hypertension and coronary spasm via unopposed alpha-adrenergic stimulation.',
    wrongReasons: [
      'IV benzodiazepines safely blunt central sympathetic outflow, agitation, and tachycardia in stimulant toxicity.',
      'nitroglycerin directly dilates constricted coronary arteries and lowers severe blood pressure.',
      'oxygenation and cooling protect myocardium and brain from stimulant-driven hyperthermia.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.3', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An inpatient on a CIWA-Ar alcohol withdrawal protocol scores 16 (moderate-to-severe tremors, paroxysmal sweats, intense anxiety, tactile itching). What does this score indicate?',
    answer: 'Administer protocol-ordered PRN benzodiazepine and reassess CIWA-Ar within 1 hour',
    distractors: [
      'Discontinue withdrawal monitoring because scores below 20 are fully benign',
      'Administer oral naltrexone immediately to block withdrawal hallucinations',
      'Encourage brisk treadmill exercise to accelerate alcohol clearance',
    ],
    rationale: 'CIWA-Ar scores >= 8-10 (and especially >= 15) signify escalating moderate-to-severe alcohol withdrawal requiring prompt symptom-triggered benzodiazepine dosing (lorazepam/chlordiazepoxide) and close reassessment to prevent seizures or DTs.',
    wrongReasons: [
      'scores of 15 and higher carry significant seizure and Delirium Tremens risk if left untreated.',
      'naltrexone supports long-term relapse prevention after detox and does not treat acute GABA withdrawal.',
      'strenuous exercise worsens severe tachycardia, hypertension, and dehydration during withdrawal.',
    ],
    verify: () => 16 >= 15,
  },
  {
    chapter: 4, topicId: 'RN4.3', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'understand',
    prompt: 'A newborn delivered to a mother with opioid use disorder develops a high-pitched incessant cry, hypertonia, tremors, sneezing, and frantic sucking at 36 hours of life. What is the priority non-pharmacologic nursing care?',
    answer: 'Swaddle snugly, dim lights, reduce noise, and offer small frequent high-calorie feeds',
    distractors: [
      'Place the crib beneath bright hallway lights near the central nurses\' desk',
      'Administer immediate IV naloxone to speed newborn opioid clearance',
      'Space feedings strictly every six hours to let the stomach rest completely',
    ],
    rationale: 'Neonatal Abstinence Syndrome (NAS) causes severe sensory hyperexcitability; tight swaddling, darkened quiet rooms, gentle vertical rocking, and small frequent feeds soothe CNS irritability—while naloxone is avoided because it precipitates acute neonatal seizures.',
    wrongReasons: [
      'bright lights and hallway noise intensify neurological irritability and crying in NAS.',
      'giving naloxone to an opioid-exposed newborn precipitates abrupt severe withdrawal seizures.',
      'infrequent feedings worsen dehydration and caloric deficit in hypermetabolic NAS infants.',
    ],
  },

  // RN4.4 Psychopharmacology Safety (7)
  {
    chapter: 4, topicId: 'RN4.4', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A client taking lithium carbonate for bipolar disorder returns to the clinic with coarse hand tremors, slurred speech, vomiting, and unsteady gait; serum lithium is 2.0 mEq/L. What is the priority nursing action?',
    answer: 'Hold all lithium doses immediately and notify the provider for urgent toxicity care',
    distractors: [
      'Reassure the client that 2.0 mEq/L is therapeutic and advise taking lithium with meals',
      'Recommend starting daily ibuprofen and a low-sodium diet to speed excretion',
      'Double fluid restriction to keep lithium concentrated inside the blood',
    ],
    rationale: 'Therapeutic lithium is tightly bounded at 0.6-1.2 mEq/L; a level of 2.0 mEq/L with coarse tremor, ataxia, and GI vomiting signifies moderate-to-severe lithium toxicity requiring immediate drug hold, IV hydration, and possible hemodialysis.',
    wrongReasons: [
      'a serum level of 2.0 mEq/L far exceeds the 1.2 mEq/L upper maintenance ceiling and risks seizures or coma.',
      'NSAIDs (ibuprofen) and low-sodium diets reduce renal lithium clearance and sharply worsen toxicity.',
      'fluid restriction dehydrates the client and drives serum lithium levels even higher.',
    ],
    verify: () => 2.0 > 1.5 && 0.6 < 1.2,
  },
  {
    chapter: 4, topicId: 'RN4.4', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which client teaching statement confirms safe long-term self-management of maintenance lithium carbonate therapy?',
    answer: 'I will drink 2-3 liters of water daily, keep salt intake steady, and avoid ibuprofen',
    distractors: [
      'I will switch to a strict salt-free diet whenever my ankles swell slightly',
      'I will take naproxen for headaches instead of acetaminophen',
      'I will stop drinking fluids during hot summer runs to avoid frequent urination',
    ],
    rationale: 'Because renal tubules reabsorb lithium alongside sodium, maintaining consistent dietary sodium and adequate hydration while avoiding NSAIDs, thiazides, and dehydration keeps serum lithium safely within 0.6-1.2 mEq/L.',
    wrongReasons: [
      'sudden sodium depletion causes renal tubules to retain lithium aggressively, precipitating toxicity.',
      'naproxen is an NSAID that reduces renal lithium excretion; acetaminophen is the safer analgesic option.',
      'sweating and dehydration during hot weather spike serum lithium concentrations rapidly.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.4', practiceId: 'CJ1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An adult taking haloperidol for acute psychosis develops a temperature of 40.4 C (104.7 F), severe "lead-pipe" generalized muscle rigidity, diaphoresis, and BP 184/106 mmHg. Which emergency and treatment apply?',
    answer: 'Neuroleptic Malignant Syndrome; stop drug, cool, and give dantrolene',
    distractors: [
      'Benign mild akathisia; reassure the client and continue haloperidol',
      'Anticholinergic dry mouth; give scheduled oral benztropine and observe',
      'Alcohol withdrawal delirium; start oral disulfiram immediately',
    ],
    rationale: 'High fever, lead-pipe skeletal muscle rigidity, and autonomic instability on dopamine-blocking antipsychotics define life-threatening Neuroleptic Malignant Syndrome (NMS), requiring immediate drug withdrawal, cooling, hydration, and dantrolene or bromocriptine.',
    wrongReasons: [
      'akathisia presents as subjective motor restlessness without extreme hyperthermia or rigid muscles.',
      'anticholinergic side effects do not produce generalized lead-pipe rigidity or life-threatening hyperpyrexia.',
      'this presentation stems from antipsychotic dopamine blockade rather than alcohol cessation.',
    ],
    verify: () => 40.4 >= 40.0,
  },
  {
    chapter: 4, topicId: 'RN4.4', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A client taking sertraline (SSRI) starts an herbal St. John\'s Wort supplement plus tramadol for back pain, then arrives agitated with Temp 39.5 C, diaphoresis, hyperreflexia, and ankle clonus. Which toxidrome is occurring?',
    answer: 'Serotonin Syndrome',
    distractors: [
      'Tardive dyskinesia with involuntary lip-smacking movements',
      'Lithium-induced nephrogenic diabetes insipidus',
      'Benzodiazepine sedative overdose requiring flumazenil',
    ],
    rationale: 'Stacking multiple serotonergic agents (SSRI + St. John\'s Wort + tramadol) precipitates acute Serotonin Syndrome, classically distinguished by neuromuscular hyperreflexia, spontaneous clonus, agitation, and autonomic hyperthermia.',
    wrongReasons: [
      'tardive dyskinesia develops after long-term antipsychotic use and presents with chronic orofacial movements without fever.',
      'nephrogenic diabetes insipidus presents with polyuria and polydipsia rather than clonus and fever.',
      'benzodiazepine overdose causes CNS depression and hyporeflexia rather than agitated clonus.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.4', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An adult taking clozapine for treatment-resistant schizophrenia calls the outpatient clinic reporting a new sore throat, fatigue, and fever of 38.6 C (101.5 F). What is the priority nursing instruction?',
    answer: 'Come in immediately for a stat CBC/ANC check and hold clozapine',
    distractors: [
      'Gargle warm salt water and wait until next month\'s scheduled blood draw',
      'Double the evening clozapine dose to compensate for fever metabolism',
      'Take an over-the-counter decongestant because sore throats are harmless on clozapine',
    ],
    rationale: 'Clozapine carries a boxed warning for potentially fatal agranulocytosis (severe neutropenia); fever and sore throat are classic early infection red flags requiring immediate CBC/ANC testing and prompt provider evaluation.',
    wrongReasons: [
      'delaying neutrophil testing during febrile pharyngitis risks overwhelming septic shock.',
      'increasing clozapine during suspected agranulocytosis worsens bone-marrow suppression.',
      'masking fever with OTC products ignores a known lethal hematologic drug reaction.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.4', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two days after starting intramuscular fluphenazine, a young man develops sudden painful neck spasms twisting his head sideways (torticollis) and upward eye deviation (oculogyric crisis). Which immediate medication reverses this acute dystonia?',
    answer: 'Parenteral benztropine or diphenhydramine (anticholinergic)',
    distractors: [
      'Additional intramuscular fluphenazine to suppress involuntary spasms',
      'Intravenous protamine sulfate to reverse neuromuscular blockade',
      'Oral vitamin K to stabilize central dopamine receptors',
    ],
    rationale: 'Acute dystonia is a distressing early Extrapyramidal Symptom (EPS) caused by dopamine-acetylcholine imbalance; IM or IV anticholinergics (benztropine or diphenhydramine) rapidly relieve muscle spasms and protect airway mechanics.',
    wrongReasons: [
      'giving more first-generation antipsychotic deepens dopamine blockade and worsens dystonic spasms.',
      'protamine sulfate reverses unfractionated heparin anticoagulation rather than dystonia.',
      'vitamin K reverses warfarin-induced coagulopathy and has no effect on EPS.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.4', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An adolescent starting fluoxetine (SSRI) for major depressive disorder asks how soon her mood will lift and what family members should watch closely during the first few weeks. What is accurate teaching?',
    answer: 'Full therapeutic effect takes 2-4 weeks; monitor closely for early rising energy and suicidal thoughts',
    distractors: [
      'Mood improves completely within 24 hours; stop immediately if mild nausea occurs',
      'Discontinue fluoxetine abruptly as soon as you feel cheerful for two days',
      'Combine freely with phenelzine MAOI tablets to double antidepressant speed',
    ],
    rationale: 'SSRIs typically require 2-4 weeks for full mood stabilization; during early treatment, physical energy often returns before depressed mood lifts, transiently elevating suicide-enactment risk and necessitating close monitoring.',
    wrongReasons: [
      'antidepressants do not achieve full mood remission in 24 hours, and mild early GI upset often subsides.',
      'abrupt SSRI cessation triggers discontinuation syndrome and rapid depressive relapse.',
      'combining SSRIs with MAOIs (without a 14-day washout, 5 weeks for fluoxetine) triggers fatal Serotonin Syndrome.',
    ],
  },
];

module.exports = { NCLEX_ITEMS_CARE_PROMO };
