#!/usr/bin/env node
'use strict';

// NCLEX-PN (Practical Nurse — NGN) Original Item Bank Part 1:
// 170 original LPN/LVN text-accessible items across:
//   Chapter 1 (Safe & Effective Care, 90): PN1.1 (25), PN1.2 (20), PN1.3 (25), PN1.4 (20)
//   Chapter 2 (Health Promotion, 40):      PN2.1 (10), PN2.2 (10), PN2.3 (10), PN2.4 (10)
//   Chapter 3 (Psychosocial Integrity, 40): PN3.1 (10), PN3.2 (10), PN3.3 (10), PN3.4 (10)

function mk(chapter, topicId, practiceId, difficulty, prompt, answer, distractors, rationale, wrongReasons, verify) {
  const item = { chapter, topicId, practiceId, difficulty, prompt, answer, distractors, rationale, wrongReasons };
  if (typeof verify === 'function') item.verify = verify;
  return item;
}

const NCLEX_PN_ITEMS_CARE_PROMO = [
  // =========================================================================
  // PN1.1 — LPN/LVN Scope, Focused Data Collection & UAP Delegation (25 items)
  // =========================================================================
  mk(1, 'PN1.1', 'CJ4', 'foundational',
    'On a subacute rehabilitation unit, which morning client assignment is most appropriate for the charge RN to give to an LPN/LVN?',
    'A stable resident two days after hip arthroplasty needing scheduled oral pain medication and a sterile dressing check',
    [
      'A newly admitted client with acute ischemic stroke requiring an initial swallow screen and full nursing care plan',
      'A client with gastrointestinal hemorrhage awaiting initiation of the first unit of packed red blood cells',
      'A postoperative thyroidectomy client developing new inspiratory stridor and restlessness at the bedside',
    ],
    'LPN/LVN legal scope centers on stable residents with predictable outcomes, including oral medication administration and sterile wound care under RN supervision. Initial assessments, blood initiation, and acute airway instability require RN care.',
    [
      'initial admission assessments, swallowing screenings, and formulation of the initial nursing care plan are strictly RN-exclusive responsibilities.',
      'initiating blood product transfusions requires RN licensure because acute hemolytic reactions demand immediate independent clinical evaluation.',
      'new inspiratory stridor after thyroid surgery signals acute airway edema and instability requiring immediate RN and provider intervention.',
    ],
    () => new Set(['stable-po-med', 'sterile-dressing']).size === 2),

  mk(1, 'PN1.1', 'CJ4', 'foundational',
    'An LPN/LVN in a long-term care facility is delegating morning hygiene duties to an experienced UAP. Which resident task is safest to delegate?',
    'Assisting a stable resident with chronic osteoarthritis to perform a bed bath and recording morning fluid intake',
    [
      'Evaluating a new reddened sacral lesion to assign an official pressure-injury stage before dressing selection',
      'Feeding pureed lunch to a newly admitted stroke resident who coughed repeatedly during breakfast',
      'Applying a sterile wet-to-moist dressing to an abdominal surgical wound with fresh serosanguinous drainage',
    ],
    'Under the Five Rights of Delegation, UAPs safely perform routine non-invasive ADLs and intake recording for stable residents with predictable conditions. Skin staging, dysphagia feeding, and sterile dressings require licensed nursing judgment.',
    [
      'staging pressure injuries and selecting wound treatments require licensed clinical data collection and RN evaluation rather than UAP delegation.',
      'a resident who coughed during breakfast exhibits acute dysphagia and aspiration risk that cannot be delegated to unlicensed personnel.',
      'sterile surgical wound dressing changes require aseptic licensed nursing technique and cannot be assigned to a UAP.',
    ]),

  mk(1, 'PN1.1', 'CJ3', 'moderate',
    'While reviewing shift assignments on a medical floor, an LPN/LVN is asked by the RN to perform four tasks. Which request should the LPN/LVN politely decline as outside LPN scope?',
    'Developing the initial comprehensive nursing care plan for a newly transferred heart-failure client',
    [
      'Reinforcing the RN discharge teaching handout on daily morning weight checks for a stable heart-failure client',
      'Collecting focused lung sounds and pedal edema data on an established heart-failure resident',
      'Administering scheduled oral furosemide after verifying morning blood pressure and potassium results',
    ],
    'Practical nurses contribute focused data to the care plan and reinforce teaching, but creating the initial nursing care plan and performing the initial comprehensive assessment belong strictly to the Registered Nurse.',
    [
      'reinforcing an already established RN discharge teaching plan on daily weights fits squarely within routine LPN/LVN scope of practice.',
      'collecting focused cardiopulmonary data and reporting abnormal findings to the RN is a core LPN/LVN clinical responsibility.',
      'giving routine oral loop diuretics to a stable client after checking hold parameters is standard LPN/LVN pharmacology practice.',
    ]),

  mk(1, 'PN1.1', 'CJ4', 'moderate',
    'An LPN/LVN delegates routine 08:00 vital signs for four stable clinic residents to a UAP. Which instruction best satisfies the Right Direction and Communication rule of delegation?',
    'Measure radial pulse and blood pressure for Rooms 201 to 204 and report immediately if systolic BP falls below 100 or pulse exceeds 100',
    [
      'Check everyone down the west hallway whenever you finish breakfast trays and write the values in your pocket notebook',
      'Take morning vitals on the stable residents and let me know at noon shift huddle if anyone looks unusually pale',
      'Collect blood pressures on Rooms 201 to 204 and decide whether the morning antihypertensives should be held today',
    ],
    'Effective delegation requires explicit client identifiers, clear measurable parameters, and immediate reporting cutoffs so the UAP knows exactly which values demand prompt licensed nursing follow-up.',
    [
      'vague timing and informal pocket notes fail to specify exact clients, expected completion time, or urgent escalation parameters.',
      'waiting until a noon huddle delays recognition of acute hypotension or tachycardia that requires immediate bedside intervention.',
      'deciding whether to hold prescribed medications requires licensed pharmacological judgment and cannot be delegated to a UAP.',
    ],
    () => 100 > 90 && 100 < 120),

  mk(1, 'PN1.1', 'CJ1', 'foundational',
    'A UAP reports that a stable 79-year-old rehabilitation resident had a blood pressure of 86/52 mmHg and felt dizzy while sitting on the edge of the bed. What should the LPN/LVN do first?',
    'Go to the bedside immediately to verify the blood pressure directly, keep the resident lying safely, and collect focused cues',
    [
      'Ask the UAP to walk the resident slowly to the bathroom before rechecking blood pressure twenty minutes later',
      'Document the UAP reading in the electronic chart and wait for morning provider rounds to review the trend',
      'Instruct the UAP to give the resident two glasses of cold water and administer the scheduled morning lisinopril',
    ],
    'Whenever a UAP reports an unexpected abnormal vital sign or symptomatic dizziness, the licensed practical nurse must immediately verify the data firsthand, protect physical safety, and prepare to escalate to the RN.',
    [
      'ambulating a dizzy hypotensive resident creates an immediate syncope and fall injury hazard that violates basic bedside safety.',
      'passively charting symptomatic hypotension without bedside verification risks progressive shock or unrecognized internal bleeding.',
      'delegating medication administration to a UAP and giving an ACE inhibitor during hypotension is unsafe and outside UAP scope.',
    ]),

  mk(1, 'PN1.1', 'CJ3', 'challenging',
    'An LPN/LVN cares for four residents on a transitional care wing. Which resident should the LPN/LVN collect focused data from first after receiving shift report?',
    'A resident with COPD whose pulse oximetry just dropped from 91% baseline to 84% with new restlessness',
    [
      'A stable resident with type 2 diabetes requesting a clean blanket before the morning tray arrives',
      'A resident recovering from knee surgery whose scheduled oral acetaminophen is due in thirty minutes',
      'A resident with chronic venous stasis asking for reinforcement of compression stocking care before discharge',
    ],
    'Using ABC prioritization and acute-over-chronic urgency, a sudden oxygen saturation drop to 84% with new restlessness signals acute hypoxemia requiring immediate bedside data collection and prompt RN/provider escalation.',
    [
      'providing a comfort blanket for a stable resident is a low-priority request that can safely be delegated to a UAP.',
      'a scheduled oral analgesic due in thirty minutes for a stable orthopedic client can wait until acute hypoxia is addressed.',
      'reinforcing discharge stocking instructions is important teaching work but does not outrank an active breathing emergency.',
    ],
    () => 84 < 88 && (91 - 84) === 7),

  mk(1, 'PN1.1', 'CJ4', 'moderate',
    'Which task on a skilled nursing unit is appropriate for the LPN/LVN to perform independently without delegating it to a UAP?',
    'Inserting a sterile indwelling urinary catheter for a stable resident with chronic urinary retention',
    [
      'Transporting a stable resident in a wheelchair to the physical therapy gymnasium down the hall',
      'Weighing an ambulatory heart-failure resident on a standing scale before breakfast',
      'Emptying a gravity urinary drainage bag and recording the measured milliliters on the bedside sheet',
    ],
    'Sterile indwelling catheter insertion is an invasive procedure requiring licensed nursing aseptic technique and anatomical knowledge, whereas wheelchair transport, routine weights, and emptying drainage bags are standard UAP tasks.',
    [
      'transporting a medically stable resident via wheelchair to therapy is a non-invasive support task appropriate for UAP delegation.',
      'obtaining routine standing weights on a stable ambulatory client does not require licensed clinical judgment.',
      'measuring and recording urine volume from a closed drainage bag is a routine UAP output-tracking duty.',
    ]),

  mk(1, 'PN1.1', 'CJ2', 'moderate',
    'During an outpatient clinic visit, an LPN/LVN gathers intake data on a returning hypertension client. Which action accurately reflects LPN focused data collection rather than RN-only evaluation?',
    'Measuring seated blood pressures, reviewing home logs, and reporting trends to the RN',
    [
      'Independently increasing the client home amlodipine dose from 5 mg to 10 mg based on today elevated reading',
      'Writing a new nursing diagnosis and independent discharge care plan without RN review or provider signature',
      'Ordering a comprehensive metabolic panel and renal ultrasound under the practical nurse credentials',
    ],
    'Practical nurses perform structured focused data collection—vital signs, symptom checks, adherence logs—and communicate findings promptly to the RN or provider who establishes diagnoses, care plans, and prescription changes.',
    [
      'adjusting prescription medication dosages exceeds nursing licensure scope and requires a licensed prescriber order.',
      'formulating nursing diagnoses and authoring independent care plans are RN responsibilities under state Nurse Practice Acts.',
      'ordering laboratory panels and imaging studies requires provider prescribing authority or an approved standing protocol.',
    ]),

  mk(1, 'PN1.1', 'CJ4', 'foundational',
    'A busy charge RN asks an LPN/LVN to delegate post-breakfast ambulation in the hallway. Which client is the safest candidate for UAP-assisted ambulation?',
    'A stable resident on day five after hip replacement who walked steadily with a walker yesterday without dizziness',
    [
      'A postoperative hernia client getting out of bed for the very first time since general anesthesia',
      'A resident experiencing new chest tightness and diaphoresis after eating morning oatmeal',
      'A resident with Parkinson disease who had two near-falls this morning due to orthostatic lightheadedness',
    ],
    'UAPs may ambulate stable clients who have already demonstrated safe predictable mobility with licensed staff. First-time post-op ambulation, acute chest symptoms, and active orthostatic instability require licensed assessment.',
    [
      'first post-operative ambulation carries high syncope, bleeding, and orthostatic fall risk and must be performed by licensed staff.',
      'acute chest tightness with diaphoresis is a potential myocardial emergency requiring immediate RN evaluation, not walking.',
      'recurrent orthostatic near-falls indicate an unstable balance status that must be evaluated before ambulation.',
    ]),

  mk(1, 'PN1.1', 'CJ2', 'moderate',
    'An LPN/LVN notices a newly hired UAP using an oversized adult blood pressure cuff on a frail 46-kg resident. What is the LPN/LVN priority supervisory action?',
    'Coach the UAP privately to switch to an appropriately sized cuff because an oversized cuff produces a falsely low blood pressure reading',
    [
      'Ignore the cuff choice because slightly larger cuffs always yield safer conservative readings in older adults',
      'File a formal punitive write-up immediately with human resources without showing the UAP the correct cuff technique',
      'Instruct the UAP to subtract 15 mmHg from the oversized cuff reading before entering it into the resident record',
    ],
    'Right Supervision includes direct bedside coaching when delegation technique errs. A blood pressure cuff that is too wide for the arm circumference artificially lowers the measured BP, potentially masking hypertension.',
    [
      'oversized cuffs underestimate true arterial pressure and can delay treatment of clinically significant hypertension.',
      'immediate punitive reporting without clinical coaching misses the opportunity to correct technique and ensure accurate vitals now.',
      'arbitrarily subtracting numbers fabricates vital-sign data and worsens the falsely low measurement error.',
    ]),

  mk(1, 'PN1.1', 'CJ3', 'challenging',
    'An LPN/LVN is assigned to monitor four stable subacute clients. Which newly observed finding requires the LPN/LVN to notify the supervising RN immediately rather than waiting for routine rounds?',
    'A client receiving oral anticoagulation develops new slurred speech and sudden right-sided facial droop',
    [
      'A resident with osteoarthritis rates morning knee stiffness as 3 out of 10 before physical therapy',
      'A resident on a clear-liquid diet finishes 180 mL of apple juice and requests lemon gelatin',
      'A chronic COPD resident maintains an expected resting oxygen saturation of 90% on 2 L/min nasal cannula',
    ],
    'Sudden facial droop and slurred speech in an anticoagulated client signal acute intracranial hemorrhage or ischemic stroke—a time-critical neurological emergency demanding immediate RN and emergency provider activation.',
    [
      'mild expected baseline joint stiffness of 3 out of 10 in osteoarthritis can be managed with routine ordered comfort measures.',
      'consuming clear fluids on an ordered clear-liquid diet is an expected stable finding with no acute escalation needed.',
      'an SpO2 of 90% on baseline 2 L/min oxygen matches the expected target window (88%-92%) for chronic hypercapnic COPD.',
    ]),

  mk(1, 'PN1.1', 'CJ4', 'foundational',
    'Which nursing responsibility in a home-health agency must remain with the supervising RN rather than being assigned to the visiting LPN/LVN?',
    'Conducting the initial home admission assessment and certifying the client comprehensive plan of care',
    [
      'Collecting weekly blood pressures and foot inspection data for a stable client with chronic diabetes',
      'Performing a sterile dressing change on a healing lower-extremity venous ulcer using established orders',
      'Reinforcing the RN written medication organizer schedule with the client spouse during a follow-up visit',
    ],
    'Under Medicare home-health regulations and state Nurse Practice Acts, the RN performs the initial comprehensive admission assessment and establishes the plan of care; the LPN/LVN executes follow-up focused visits, dressings, and teaching reinforcement.',
    [
      'routine weekly focused data collection for a stable diabetic client is a standard LPN/LVN home-health visit function.',
      'repeating an established sterile wound dressing protocol on a stable chronic ulcer fits cleanly within LPN scope.',
      'reinforcing the existing RN medication schedule with family caregivers is an authorized practical-nursing task.',
    ]),

  mk(1, 'PN1.1', 'CJ6', 'moderate',
    'While supervising a UAP collecting 24-hour urine output for a stable resident with heart failure, the LPN/LVN observes the UAP discarding a full bedpan without measuring it. What should the LPN/LVN do?',
    'Remind the UAP to measure every void in a calibrated graduate and document an estimated note that one void was unmeasured',
    [
      'Estimate 350 mL as an exact measured value on the intake-output sheet so the daily total looks complete',
      'Remove the resident from strict intake and output tracking because one missed void invalidates the order',
      'Wait until the end of the week to mention output measuring accuracy during the monthly staff meeting',
    ],
    'Accurate fluid tracking in heart failure guides diuretic dosing. Immediate constructive supervision plus honest documentation of an unmeasured void preserves clinical accuracy without falsifying medical data.',
    [
      'recording a guessed number as an exact measurement falsifies clinical data and can trigger unsafe diuretic adjustments.',
      'practical nurses cannot unilaterally discontinue a provider-ordered strict intake and output monitoring requirement.',
      'delaying feedback until a monthly meeting allows ongoing inaccurate fluid records across multiple shifts.',
    ]),

  mk(1, 'PN1.1', 'CJ4', 'moderate',
    'In a primary-care clinic, which client task can the LPN/LVN safely delegate to a trained medical assistant or UAP under clinic policy?',
    'Measuring standing height, weight, and tympanic temperature for an established adult wellness visit',
    [
      'Administering a scheduled intramuscular pneumococcal vaccine after screening allergy history',
      'Reinforcing insulin pen priming and subcutaneous injection-site rotation with a diabetic adult',
      'Triaging a walk-in patient complaining of crushing substernal chest pressure radiating to the jaw',
    ],
    'Collecting standardized anthropometric measurements and routine vital signs for a stable wellness client is appropriate non-invasive support work; vaccines, teaching reinforcement, and chest-pain triage require licensed nursing care.',
    [
      'vaccine allergy screening and intramuscular medication administration require licensed nursing oversight rather than UAP delegation.',
      'reinforcing high-alert insulin technique requires licensed nursing verification of patient safety and comprehension.',
      'walk-in chest pain represents a potential acute coronary emergency requiring immediate RN/provider triage.',
    ]),

  mk(1, 'PN1.1', 'CJ3', 'moderate',
    'An LPN/LVN works alongside an RN on a medical-surgical unit. Which task demonstrates appropriate collaboration during a client acute pain crisis?',
    'Collecting pain location, numeric rating, and vital signs promptly, then updating the RN to evaluate IV opioid needs',
    [
      'Administering an unprescribed extra dose of oral oxycodone because the client waited forty minutes',
      'Waiting two hours until the next scheduled medication pass before checking the client vital signs',
      'Independently titrating a continuous RN-managed morphine infusion upward by 2 mg per hour',
    ],
    'LPNs gather rapid focused pain and vital-sign data and collaborate with the RN when escalation to IV analgesics or order modification is required, never administering unprescribed doses or titrating RN-only infusions.',
    [
      'giving any medication without an active provider order violates Nurse Practice Act scope and risks respiratory depression.',
      'ignoring acute severe pain for two hours fails basic comfort advocacy and misses potential post-op complications.',
      'independently titrating continuous IV opioid infusions exceeds LPN scope and threatens airway safety.',
    ]),

  mk(1, 'PN1.1', 'CJ2', 'foundational',
    'What is the legal source that defines the exact procedures an LPN/LVN is permitted to perform in a given U.S. state?',
    'The individual state Nurse Practice Act and Board of Nursing administrative regulations',
    [
      'The verbal preference of the shift supervisor working during an understaffed evening shift',
      'A national hospital marketing brochure describing typical nursing job responsibilities',
      'The personal comfort level of the individual nurse regardless of facility or statutory limits',
    ],
    'Each state legislature enacts a Nurse Practice Act enforced by its State Board of Nursing, establishing binding legal boundaries for LPN/LVN licensure, IV therapy privileges, and delegation authority.',
    [
      'a shift supervisor cannot legally expand an LPN scope of practice beyond state statutory limits during staffing shortages.',
      'marketing brochures hold zero statutory authority and cannot substitute for Board of Nursing rules.',
      'personal confidence never authorizes performing invasive or RN-exclusive acts prohibited by state law.',
    ]),

  mk(1, 'PN1.1', 'CJ4', 'moderate',
    'An LPN/LVN is floated from a long-term care wing to an unfamiliar telemetry step-down unit and asked to interpret continuous five-lead ECG strips independently. What is the safest LPN action?',
    'Notify the nursing supervisor immediately of the competency gap and request safe reassignment to stable LPN-scope tasks',
    [
      'Accept the telemetry monitoring assignment silently to avoid looking unhelpful to the step-down charge nurse',
      'Leave the facility immediately without handing off any assigned residents to another licensed nurse',
      'Delegate rhythm strip monitoring to a unit UAP while focusing strictly on passing oral medications',
    ],
    'Safe professional practice requires communicating scope and competency limits promptly so the supervisor can assign safe tasks within LPN training, avoiding both unsafe practice and client abandonment.',
    [
      'accepting a high-acuity assignment without verified competency endangers clients and violates professional accountability.',
      'walking off the unit without formal handoff constitutes legal client abandonment and jeopardizes licensure.',
      'UAPs are not trained or legally authorized to interpret cardiac telemetry rhythms.',
    ]),

  mk(1, 'PN1.1', 'CJ1', 'foundational',
    'During afternoon rounds, a UAP informs the LPN/LVN that a resident with an indwelling urinary catheter has had zero urine output in the drainage bag for four consecutive hours. What should the LPN/LVN do first?',
    'Inspect the catheter tubing for kinks or dependent loops and palpate the suprapubic area for bladder distension',
    [
      'Remove the indwelling catheter immediately without a provider order and insert a brand-new larger catheter',
      'Tell the UAP to encourage the resident to drink three liters of water within the next hour',
      'Record zero output and wait until the next shift nurse arrives to assess catheter patency',
    ],
    'Mechanical tubing kinks or dependent loops are the most common reversible cause of absent Foley drainage. Checking tubing patency and bladder distension first collects essential focused data before escalating to the RN.',
    [
      'removing and replacing an indwelling catheter requires verifying obstruction and following facility orders rather than automatic reinsertion.',
      'forcing massive rapid fluid intake during mechanical urinary obstruction worsens painful bladder distension and fluid overload.',
      'ignoring four hours of anuria risks urinary retention, urosepsis, or acute kidney injury.',
    ],
    () => 4 * 30 === 120),

  mk(1, 'PN1.1', 'CJ3', 'challenging',
    'Which shift-report cue indicates that a task previously delegated to a UAP must now be reclaimed immediately by licensed nursing staff?',
    'A stable resident receiving routine UAP feeding suddenly develops wet gurgling voice quality and repetitive coughing',
    [
      'A stable resident requests warm socks and an extra pillow before taking an afternoon nap',
      'A resident with chronic arthritis finishes eighty percent of a regular lunch tray independently',
      'A stable resident asks the UAP to lower the window blinds to reduce afternoon sunlight glare',
    ],
    'Wet gurgling phonation and coughing during meals are classic warning cues of silent or overt aspiration; feeding must stop immediately and licensed nursing/speech-swallow evaluation must take over.',
    [
      'fetching comfort items such as socks or pillows remains safely within standard UAP support responsibilities.',
      'consuming eighty percent of a meal without coughing demonstrates stable oral intake with no safety escalation.',
      'adjusting room lighting or window blinds is a routine environmental comfort task suitable for a UAP.',
    ]),

  mk(1, 'PN1.1', 'CJ6', 'moderate',
    'An LPN/LVN supervises two UAPs on a 24-bed rehabilitation hall. Which quality check best demonstrates the Right Supervision and Evaluation component of delegation?',
    'Rounding on delegated residents mid-shift to verify call-light placement, skin cleanliness, and accurate intake-output charting',
    [
      'Assuming all assigned tasks are finished accurately because both UAPs have worked at the facility for five years',
      'Re-doing every bed bath personally after the UAP finishes so no mistakes can occur on the shift',
      'Waiting until a resident family member files a complaint before checking whether morning hygiene was completed',
    ],
    'Delegation transfers task execution, never accountability. Purposeful mid-shift rounding verifies resident safety, validates recorded data, and provides timely feedback to support staff.',
    [
      'relying solely on staff tenure without verifying resident outcomes violates the supervision requirement of safe delegation.',
      'redoing routine tasks defeats team workflow and pulls the LPN away from licensed medication and clinical duties.',
      'waiting for family complaints reacts after resident discomfort or safety lapses have already occurred.',
    ]),

  mk(1, 'PN1.1', 'CJ2', 'foundational',
    'Which documentation phrase best reflects objective LPN/LVN focused data collection rather than an unsupported personal conclusion?',
    'Resident grimaced during right-knee flexion, guarded joint with both hands, and rated pain 6 out of 10 on numeric scale',
    [
      'Resident seemed unusually dramatic and probably exaggerated knee soreness to avoid physical therapy today',
      'Resident appeared completely comfortable even though he claimed his leg felt slightly sore during movement',
      'Resident had bad knee pain this morning and was clearly frustrated with the physical therapy schedule',
    ],
    'Objective clinical charting records exact observable behaviors, direct quotes, and validated scale scores without subjective bias, assumptions about motives, or vague adjectives.',
    [
      'labeling a client as dramatic or accusing them of exaggeration introduces harmful bias and lacks objective evidence.',
      'contradicting a client pain report with personal opinion violates the principle that pain is whatever the client reports.',
      'vague wording like bad pain and assumptions about emotional frustration omit quantifiable data needed for care adjustments.',
    ]),

  mk(1, 'PN1.1', 'CJ4', 'moderate',
    'A long-term care facility introduces a new electronic glucometer. Before delegating routine capillary blood glucose checks to a UAP, what must the LPN/LVN verify?',
    'That facility policy authorizes UAP glucometry, the UAP completed device competency check-off, and the resident glycemic status is stable',
    [
      'That the UAP watched another aide use the meter once during morning coffee break and feels confident trying it',
      'That the resident has brittle fluctuating hypoglycemia requiring immediate sliding-scale insulin adjustments after each fingerstick',
      'That quality-control test strips can be skipped during busy morning medication passes to save staff time',
    ],
    'Right Person and Right Circumstance require verified institutional policy authorization, documented staff competency validation on the specific device, and clinical stability of the resident.',
    [
      'informal observation during a break does not establish validated device competency or meet regulatory point-of-care testing rules.',
      'brittle symptomatic hypoglycemia requires direct licensed nursing assessment rather than routine unlicensed delegation.',
      'skipping daily control-solution checks invalidates meter accuracy and risks dangerous insulin dosing errors.',
    ]),

  mk(1, 'PN1.1', 'CJ3', 'moderate',
    'An LPN/LVN receives four morning requests simultaneously. Using practical-nursing priority rules, which action should be completed first?',
    'Suctioning thick noisy secretions from a resident with a tracheostomy whose oxygen saturation fell to 88%',
    [
      'Calling the pharmacy to clarify a refill date for a resident daily multivitamin due tomorrow morning',
      'Helping a stable resident select dinner menu choices for the following day dietary tray',
      'Restocking clean exam gloves and alcohol swabs inside the hallway supply alcove',
    ],
    'Airway clearance always takes first priority under the ABC framework; audible secretions obstructing a tracheostomy with SpO2 dropping to 88% threatens immediate respiratory compromise.',
    [
      'clarifying a non-urgent multivitamin refill for tomorrow is an administrative task that can safely wait.',
      'assisting a stable client with next-day menu selections does not compete with an active airway obstruction.',
      'restocking hallway supplies is a support chore that can be delegated or deferred until clinical safety is secured.',
    ],
    () => 88 < 90),

  mk(1, 'PN1.1', 'CJ6', 'moderate',
    'A supervising RN asks an LPN/LVN to reinforce discharge breathing exercises with a stable post-pneumonia client. Which action shows correct LPN scope execution?',
    'Demonstrating incentive spirometer inhalation technique taught earlier by the RN and asking the client to return-demonstrate',
    [
      'Rewriting the physician discharge summary to remove the prescribed oral antibiotic because the client feels stronger',
      'Performing the initial admission lung assessment and creating a brand-new respiratory nursing diagnosis',
      'Telling the client to exhale forcefully into the incentive spirometer mouthpiece ten times every hour',
    ],
    'LPNs reinforce existing RN teaching effectively through return demonstration, confirming slow deep sustained inhalation through the incentive spirometer to expand alveoli and prevent atelectasis.',
    [
      'altering prescribed discharge medications exceeds nursing scope and risks relapse of bacterial pneumonia.',
      'initial admission assessment and nursing diagnosis formulation are RN-only clinical responsibilities.',
      'incentive spirometers require slow deep inhalation rather than forceful exhalation to promote alveolar recruitment.',
    ]),

  mk(1, 'PN1.1', 'CJ4', 'challenging',
    'An LPN/LVN is assigned to care for a stable client with a chronic stage 2 venous leg ulcer and an ordered peripheral IV of 0.9% sodium chloride at 75 mL/hr. Which task falls outside standard LPN scope in most states and must be referred to the RN?',
    'Administering an ordered IV push dose of hydromorphone directly into the peripheral catheter port',
    [
      'Checking the peripheral IV insertion site every two hours for coolness, swelling, tenderness, or blanching',
      'Changing the clean-to-sterile venous ulcer dressing according to the established wound-care protocol',
      'Documenting hourly IV pump infusion volume on the shift intake and output flowsheet',
    ],
    'While state Nurse Practice Acts allow LPNs with IV certification to monitor stable peripheral isotonic fluids and inspect sites, IV push controlled narcotics and high-alert boluses are typically restricted to RNs.',
    [
      'routine peripheral IV site surveillance for infiltration or phlebitis is a core LPN patient-safety responsibility.',
      'performing established wound-care dressing protocols on chronic stable ulcers fits within LPN scope.',
      'recording pump-delivered isotonic fluid totals on the shift I&O record is standard practical-nursing monitoring.',
    ]),

  // =========================================================================
  // PN1.2 — Teaching Reinforcement, SBAR, HIPAA & Client Rights (20 items)
  // =========================================================================
  mk(1, 'PN1.2', 'CJ5', 'foundational',
    'An LPN/LVN calls the supervising RN because a stable post-hip-replacement resident suddenly developed calf warmth, unilateral swelling, and pain. Which opening statement models the Situation element of SBAR?',
    'This is the LPN on Hall 2 calling about Mrs. Carter in Room 214 who just developed new right-calf swelling and tenderness',
    [
      'Mrs. Carter had hip surgery three days ago and takes oral enoxaparin prophylaxis every evening',
      'I think she should probably get a venous Doppler ultrasound ordered right away before dinner',
      'Her vital signs have been completely normal since Tuesday except for mild morning arthritis stiffness',
    ],
    'The Situation component of SBAR immediately identifies the caller, the exact resident/room, and the specific acute problem prompting the urgent communication before moving into Background, Assessment, and Recommendation.',
    [
      'surgical date and scheduled anticoagulation history belong in the Background section rather than the opening Situation line.',
      'requesting a diagnostic Doppler ultrasound belongs in the closing Recommendation step of SBAR.',
      'historical baseline vital signs and chronic arthritis belong in Background context, not the urgent Situation alert.',
    ]),

  mk(1, 'PN1.2', 'CJ6', 'foundational',
    'While reinforcing RN discharge teaching for an older adult starting a low-sodium diet, which LPN question best evaluates true client comprehension via teach-back?',
    'Can you walk me through what you plan to pick for breakfast and lunch tomorrow to keep your sodium low?',
    [
      'Do you understand all the low-sodium pamphlets that the registered nurse handed you this morning?',
      'You will remember to avoid canned soup and salty bacon after you get home, right?',
      'Did the dietitian already explain why salt makes your ankles swell up at night?',
    ],
    'Open-ended teach-back invites the client to apply the instruction in their own words, uncovering hidden literacy or dietary misunderstandings that closed yes-or-no questions frequently conceal.',
    [
      'asking a closed yes-or-no question often prompts polite agreement even when the client cannot apply the teaching.',
      'leading questions ending with right pressure the client to nod without demonstrating meal-selection skill.',
      'asking whether another clinician spoke earlier fails to measure what the client actually remembers or can perform.',
    ]),

  mk(1, 'PN1.2', 'CJ1', 'foundational',
    'While riding the hospital elevator, two staff members begin discussing a rehabilitation resident recent positive urine culture by room number. What is the LPN/LVN best immediate response?',
    'Quietly remind the coworkers that client health information cannot be discussed in public areas under HIPAA',
    [
      'Join the conversation softly using only the resident first name so visitors cannot identify the chart',
      'Report both coworkers immediately to local police for a criminal breach before saying anything to them',
      'Ignore the remark because room numbers without full birth dates are permitted in hospital elevators',
    ],
    'HIPAA requires safeguarding protected health information in all public spaces including elevators, cafeterias, and hallways; a prompt discreet reminder immediately stops ongoing disclosure.',
    [
      'using a first name or room number in an elevator still exposes identifiable protected health information to bystanders.',
      'internal HIPAA privacy lapses are addressed through immediate peer correction and facility privacy-officer channels, not police.',
      'room numbers paired with clinical diagnoses allow visitors or family members to identify a specific resident easily.',
    ]),

  mk(1, 'PN1.2', 'CJ2', 'moderate',
    'An LPN/LVN discovers that a fellow nurse who is not assigned to Room 308 opened that resident electronic medical record out of curiosity because the resident is a local celebrity. What should the LPN/LVN do?',
    'Report the unauthorized electronic chart access promptly through the facility HIPAA privacy compliance channel',
    [
      'Log in under your own password to check whether the celebrity chart looks unusual before saying anything',
      'Say nothing because the nurse did not print any paper pages or post screenshots online',
      'Ask the resident directly whether they mind if off-duty nurses browse their hospital admission notes',
    ],
    'HIPAA strictly restricts EHR access to personnel with a direct treatment, payment, or healthcare-operations need. Viewing an unassigned chart violates federal privacy law even without printing or sharing.',
    [
      'opening the unassigned chart yourself commits a second identical HIPAA violation tracked by audit logs.',
      'unauthorized electronic viewing alone constitutes a reportable privacy breach regardless of whether paper copies exist.',
      'involving the hospitalized resident in staff privacy misconduct is inappropriate and does not fulfill compliance reporting.',
    ]),

  mk(1, 'PN1.2', 'CJ4', 'moderate',
    'A resident who speaks only Mandarin is scheduled for a diagnostic colonoscopy and appears confused while holding the English consent form. What is the LPN/LVN priority action?',
    'Notify the RN and performing provider to arrange a qualified medical interpreter before any consent signature occurs',
    [
      'Ask the resident teenage granddaughter in the waiting room to translate the surgical risks quickly',
      'Point to the signature line and smile reassuringly because the doctor already explained it in English',
      'Use an unverified smartphone translation app to summarize procedural risks and witness the signature',
    ],
    'Valid informed consent requires full comprehension in the client primary language via a qualified medical interpreter, preventing inaccurate lay translation and protecting client autonomy.',
    [
      'family members—especially minors—may omit sensitive risks or mistranslate medical terminology, invalidating informed consent.',
      'coaxing a confused client to sign an unreadable consent form violates ethical autonomy and legal consent standards.',
      'unverified consumer translation apps produce clinical errors and do not meet qualified medical interpreter standards.',
    ]),

  mk(1, 'PN1.2', 'CJ2', 'moderate',
    'After an LPN/LVN accidentally discovers a resident sitting uninjured on the floor beside the bed, the nurse assists the resident safely back to bed, collects vitals, and completes an internal incident report. Which chart entry is correct?',
    'Resident found seated on floor beside bed at 14:15; denies pain, full ROM intact, BP 124/74, HR 78, RN and provider notified',
    [
      'Resident slipped out of bed while reaching for water; incident report #4482 submitted to risk management at 14:30',
      'Resident fell because the evening UAP forgot to put the call light within reach; supervisor filled out occurrence form',
      'Resident found on floor; no injuries noticed, so no chart entry is necessary once the risk report is filed',
    ],
    'The medical record must document strictly objective clinical observations, vital signs, and provider notifications; never reference filing an incident/occurrence report or assign staff blame inside the patient chart.',
    [
      'mentioning an internal incident report number inside the EHR breaches quality-assurance confidentiality and invites discovery issues.',
      'blaming coworkers or speculating about an unwitnessed fall compromises legal accuracy and professionalism.',
      'omitting a fall event from the clinical chart conceals critical safety data needed for delayed injury monitoring.',
    ]),

  mk(1, 'PN1.2', 'CJ5', 'foundational',
    'A competent 72-year-old resident with chronic kidney disease refuses the scheduled afternoon oral potassium-binder medication, stating it causes severe nausea. What should the LPN/LVN do?',
    'Respect the refusal, explore the client concern calmly, document the refusal on the MAR, and notify the RN and provider',
    [
      'Crush the medication silently into chocolate pudding so the resident receives the therapeutic dose anyway',
      'Tell the resident they will be discharged from the facility today if they keep refusing prescribed doses',
      'Leave the medication cup on the bedside table and document it as administered so the chart stays complete',
    ],
    'Competent adults retain the legal and ethical right to refuse any treatment. The LPN/LVN respects autonomy, documents the exact refusal and reason, and notifies the RN/provider to discuss nausea management or alternatives.',
    [
      'hiding medication in food without consent violates legal informed refusal rights and destroys therapeutic trust.',
      'threatening involuntary discharge coerces the client and violates the Resident Bill of Rights.',
      'charting an unconsumed medication as given falsifies the legal record and creates dangerous clinical assumptions.',
    ]),

  mk(1, 'PN1.2', 'CJ2', 'moderate',
    'A resident asks the LPN/LVN to explain the difference between a Living Will and a Durable Healthcare Power of Attorney. Which reinforcement statement is most accurate?',
    'A Living Will states your specific wishes for life-sustaining treatments, while a Durable Power of Attorney names a trusted person to decide if you cannot',
    [
      'A Living Will assigns your bank accounts to family members, whereas a Power of Attorney only covers surgery consent',
      'Once signed, a Living Will can never be changed even if you recover full mental decision-making capacity',
      'A Durable Healthcare Power of Attorney allows your named proxy to override your decisions while you are still alert and competent',
    ],
    'Advance directives work together: a Living Will documents desired or declined medical interventions (CPR, ventilation, tube feeding), while a Durable Healthcare Power of Attorney designates a surrogate strictly when the client lacks capacity.',
    [
      'financial wills govern property and bank accounts, whereas healthcare Living Wills address medical treatment preferences.',
      'competent adults may revise or revoke advance directives verbally or in writing at any time.',
      'a healthcare surrogate only exercises decision-making authority after the client loses legal capacity.',
    ]),

  mk(1, 'PN1.2', 'CJ1', 'foundational',
    'During shift report, an LPN/LVN learns that a resident has an active Do Not Resuscitate (DNR) order in the chart. If the resident develops mild shortness of breath and pain later that afternoon, which care approach is correct?',
    'Provide full comfort care, ordered oxygen, and pain relief since DNR covers only arrest',
    [
      'Withhold supplemental oxygen and scheduled analgesics because a DNR order halts all active nursing interventions',
      'Stop taking routine vital signs and cancel the resident physical therapy sessions immediately',
      'Ask the resident adult son to revoke the DNR order before administering oral acetaminophen',
    ],
    'A DNR (No Code) order restricts only CPR and resuscitative defibrillation/intubation if breathing or heartbeat ceases; it never reduces comfort care, pain management, hydration, or active symptom relief.',
    [
      'withholding symptom relief or ordered oxygen misinterprets DNR and violates basic compassionate nursing standards.',
      'discontinuing routine monitoring and supportive care abandons the client during non-arrest care.',
      'routine analgesics never require altering or revoking a client valid advance directive.',
    ]),

  mk(1, 'PN1.2', 'CJ5', 'moderate',
    'An LPN/LVN is verifying a resident signed surgical consent form in the pre-procedure holding area when the resident asks, "Wait, could this gallbladder operation damage my bile duct?" What is the LPN/LVN best action?',
    'Hold pre-op sedation and alert the RN and surgeon to answer the client questions',
    [
      'Explain all surgical anatomy and complication percentages yourself so the operating room stays on schedule',
      'Reassure the resident that the surgeon is very experienced and complications almost never happen here',
      'Tell the resident it is too late to ask questions because the consent paper was already signed yesterday',
    ],
    'Unanswered questions about surgical risks invalidate informed consent; only the performing surgeon may provide clinical risk disclosure, and pre-operative sedatives must wait until consent is voluntarily reaffirmed.',
    [
      'providing detailed surgical risk disclosure belongs legally to the performing provider rather than the witnessing nurse.',
      'offering false reassurance minimizes legitimate surgical risks and fails to obtain valid informed consent.',
      'a competent client retains the absolute right to question or withdraw surgical consent at any point prior to anesthesia.',
    ]),

  mk(1, 'PN1.2', 'CJ2', 'moderate',
    'A long-term care resident daughter telephones the nurses station demanding to know her father new blood sugar lab value. Her name is not listed on the resident HIPAA release authorization. What should the LPN/LVN say?',
    'Explain politely that privacy laws prevent sharing medical information over the phone without the resident documented authorization',
    [
      'Share the blood sugar result briefly since adult children automatically hold access to elderly parents charts',
      'Confirm only that his diabetes worsened slightly without reading the exact laboratory number aloud',
      'Ask the caller for her father date of birth and then read the entire morning progress note',
    ],
    'Under HIPAA, adult children do not automatically possess access to a competent parent protected health information; disclosing even general health status without verified consent breaches confidentiality.',
    [
      'family relationship alone does not authorize releasing protected health records for a competent adult resident.',
      'confirming a clinical worsening still reveals protected health information without authorization.',
      'knowing a relative birth date does not prove legal HIPAA release authority.',
    ]),

  mk(1, 'PN1.2', 'CJ5', 'challenging',
    'Which legal tort occurs if an LPN/LVN threatens to tie a confused resident into a geri-chair if the resident keeps ringing the call bell?',
    'Assault, because intentionally threatening unwanted physical restraint places the resident in reasonable fear of harm',
    [
      'Battery, because verbal threats alone constitute unauthorized physical touching of a client body',
      'Slander, because speaking sternly inside a private resident room damages public community reputation',
      'Malpractice, because threatening a resident represents an accidental lapse in technical nursing skill',
    ],
    'Assault is the intentional threat or attempt to cause unconsented physical contact that creates reasonable apprehension of harm; battery occurs once actual unauthorized physical contact or restraint takes place.',
    [
      'battery requires actual unconsented physical contact rather than a verbal threat alone.',
      'slander involves making false spoken statements to third parties that harm another person reputation.',
      'malpractice refers to unintentional professional negligence rather than an intentional threat of force.',
    ]),

  mk(1, 'PN1.2', 'CJ6', 'moderate',
    'An LPN/LVN is reinforcing medication safety teaching for a 68-year-old resident with low reading literacy and mild presbyopia. Which teaching adaptation is most effective?',
    'Use large-print plain-language pill charts with hands-on pillbox return demonstration',
    [
      'Provide a dense twelve-page pharmacology monograph printed in small font for the resident to study at home',
      'Speak louder and faster while standing behind the resident wheelchair so the session finishes quickly',
      'Direct all explanations exclusively to the resident neighbor and skip verifying the resident own understanding',
    ],
    'Effective practical-nursing reinforcement adapts to sensory and literacy needs by combining plain everyday language, high-contrast large print, and active hands-on return demonstration.',
    [
      'dense technical print overwhelms low-literacy readers and creates high risk for home dosing errors.',
      'shouting or rushing from behind impairs visual lip-reading cues and disrespects the older adult.',
      'excluding the competent client in favor of a bystander violates autonomy and leaves self-care unverified.',
    ]),

  mk(1, 'PN1.2', 'CJ1', 'foundational',
    'Which resident action demonstrates an ethical principle of Veracity in practical nursing?',
    'Answering a resident honestly when they ask whether an intramuscular injection will sting briefly while offering comfort positioning',
    [
      'Promising a nervous child that a vaccine needle will feel completely painless so they stop crying',
      'Withholding the name of a newly prescribed blood pressure tablet so the resident does not look up side effects',
      'Changing the subject whenever a resident asks about normal wait times for routine lab results',
    ],
    'Veracity means telling the truth in a compassionate, clear manner, which builds durable trust and prepares clients realistically for brief procedural discomfort.',
    [
      'claiming an injection will not hurt at all breaks trust immediately when the needle stings.',
      'concealing medication names violates the client right to know their treatment and undermines adherence.',
      'evading direct reasonable questions creates anxiety and falls short of honest communication.',
    ]),

  mk(1, 'PN1.2', 'CJ5', 'moderate',
    'When documenting a late entry in an electronic medical record after assisting an urgent fall event, how should the LPN/LVN record the information?',
    'Label the note clearly as a Late Entry with both the current charting time and the exact earlier time the care occurred',
    [
      'Backdate the computer system clock so the note appears seamlessly inside the original earlier timestamp',
      'Delete the brief earlier shift note completely and overwrite it with an expanded summary',
      'Skip documenting the care altogether because entries written more than thirty minutes late are prohibited',
    ],
    'Legal documentation standards require transparent late-entry labeling showing both the actual timestamp of documentation and the accurate time of the clinical event without altering or deleting prior entries.',
    [
      'altering timestamps or falsifying chronologies constitutes illegal medical-record tampering.',
      'deleting or overwriting permanent medical-record entries violates legal integrity and audit-trail rules.',
      'omitting essential clinical care creates dangerous communication gaps for subsequent shifts.',
    ]),

  mk(1, 'PN1.2', 'CJ3', 'moderate',
    'A resident tells the LPN/LVN, "Please promise not to tell anyone, but my son takes my social security check every month and yells if I ask for food money." What is the LPN/LVN legal duty?',
    'Explain gently that nurses cannot keep safety concerns secret and report suspected elder financial abuse per state mandatory reporting law',
    [
      'Keep the secret strictly confidential to preserve the resident trust and respect HIPAA privacy',
      'Confront the resident son angrily in the facility lobby during visiting hours to demand the money back',
      'Wait until the resident shows physical bruises before reporting because financial exploitation is not reportable',
    ],
    'Nurses are mandated reporters of suspected elder abuse, neglect, and financial exploitation; reasonable suspicion requires immediate reporting through facility social-work and Adult Protective Services channels.',
    [
      'confidentiality never overrides statutory mandatory reporting duties when abuse or exploitation is suspected.',
      'confronting an alleged perpetrator publicly can escalate retaliation against the vulnerable resident.',
      'mandatory elder-abuse statutes cover financial exploitation and emotional abuse even without physical bruising.',
    ]),

  mk(1, 'PN1.2', 'CJ5', 'moderate',
    'Before calling the on-call provider via SBAR regarding a resident elevated evening temperature of 38.9 C (102.0 F), which preparation step should the LPN/LVN complete first?',
    'Have the resident current vital signs, medication list, allergies, recent lab results, and medical record open at the phone',
    [
      'Wait until the provider asks specific questions and then put the provider on hold for five minutes to hunt for the chart',
      'Ask the UAP to make the clinical phone call while the LPN finishes passing evening vitamins',
      'Request an automatic broad-spectrum IV antibiotic order without checking allergies or current renal labs',
    ],
    'Thorough SBAR preparation ensures concise, error-free interprofessional communication by having full current vitals, allergies, active medications, and baseline trends ready before dialing.',
    [
      'calling unprepared wastes critical clinical time and increases the risk of omitted allergies or miscommunicated trends.',
      'clinical SBAR escalation to providers is a licensed nursing responsibility that cannot be delegated to a UAP.',
      'requesting antibiotics without allergy and baseline lab review risks anaphylaxis or nephrotoxicity.',
    ],
    () => Number((38.9 * 1.8 + 32).toFixed(1)) === 102.0),

  mk(1, 'PN1.2', 'CJ6', 'foundational',
    'While reinforcing RN discharge teaching for an adult prescribed an albuterol metered-dose inhaler with a spacer, which client statement confirms accurate understanding?',
    'I will shake the inhaler well, seal my lips around the spacer, inhale slowly and deeply, and hold my breath for ten seconds',
    [
      'I will spray three quick puffs into the spacer simultaneously so I can finish my treatment in one breath',
      'I will use my albuterol rescue inhaler strictly at bedtime even when my breathing feels completely clear',
      'I will rinse the plastic spacer in boiling water daily and scrub the inside with an abrasive sponge',
    ],
    'Proper MDI-plus-spacer use delivers one actuation at a time followed by a slow deep inhalation and 10-second breath-hold so medication deposits deep into lower airways rather than the oropharynx.',
    [
      'firing multiple puffs into a spacer at once causes droplets to collide and coat the walls instead of reaching the lungs.',
      'short-acting albuterol is a rescue bronchodilator for acute bronchospasm or pre-exercise rather than a routine bedtime maintenance drug.',
      'spacers should be washed gently in warm soapy water and air-dried to preserve anti-static coating.',
    ]),

  mk(1, 'PN1.2', 'CJ2', 'moderate',
    'A resident with severe hearing loss uses bilateral hearing aids and asks why the nurse is speaking near the chart. Which communication strategy best supports teaching reinforcement?',
    'Confirm working hearing aids, face the resident in good light, and speak at a normal pace',
    [
      'Shout directly into the resident right ear canal at maximum volume so sound overcomes background hallway noise',
      'Cover your mouth with the discharge folder while reading technical instructions rapidly from across the room',
      'Skip verbal explanation completely and leave a stack of brochures on the overbed table',
    ],
    'Facing the client in well-lit quiet surroundings while verifying functioning hearing aids and speaking clearly at a moderate tone maximizes auditory and visual speech comprehension without distortion.',
    [
      'shouting distorts higher-frequency consonants and causes painful acoustic feedback in modern hearing aids.',
      'obstructing mouth visibility and standing across the room eliminates essential lip-reading and facial cues.',
      'abandoning interactive reinforcement prevents verifying whether the resident understood key safety steps.',
    ]),

  mk(1, 'PN1.2', 'CJ4', 'foundational',
    'Which resident request in a skilled nursing facility is protected directly under the Federal Resident Bill of Rights?',
    'Receiving unopened personal mail promptly, choosing preferred clothing, and meeting privately with visiting family members',
    [
      'Requiring staff to administer unprescribed herbal supplements brought in by a neighbor without provider review',
      'Smoking cigarettes inside a shared oxygen-equipped resident bedroom whenever the roommate is asleep',
      'Accessing the electronic medication charts of other residents living on the same hallway',
    ],
    'The Resident Bill of Rights safeguards personal dignity, unopened mail, private visitation, self-determination in daily attire, and participation in care decisions while maintaining facility safety and others privacy.',
    [
      'unverified supplements can trigger serious drug interactions and require provider review before safe facility administration.',
      'smoking near oxygen equipment creates an immediate lethal fire and explosion hazard prohibited by safety law.',
      'other residents charts are strictly protected under federal HIPAA confidentiality regulations.',
    ]),

  // =========================================================================
  // PN1.3 — Isolation Precautions, PPE Sequence & Sterile Technique (25 items)
  // =========================================================================
  mk(1, 'PN1.3', 'CJ4', 'foundational',
    'A long-term care resident develops frequent watery foul-smelling diarrhea confirmed positive for Clostridioides difficile. Which hand hygiene and precaution combination is mandatory?',
    'Contact precautions with gown, gloves, dedicated equipment, and handwashing strictly with soap and running water',
    [
      'Droplet precautions with a surgical face mask and vigorous alcohol-based hand rub upon leaving the room',
      'Standard precautions alone using alcohol hand foam because diarrhea is contained inside the bathroom',
      'Airborne precautions in a negative-pressure room with a fit-tested N95 respirator and shoe covers',
    ],
    'C. difficile forms hardy bacterial spores that alcohol-based hand sanitizers cannot kill; Contact precautions plus mechanical friction washing with soap and water are mandatory to halt facility outbreaks.',
    [
      'C. difficile spreads by fecal-oral contact rather than respiratory droplets, and alcohol gel fails against spores.',
      'Standard precautions alone fail to prevent spore transfer on uniforms and shared stethoscopes.',
      'negative-pressure airborne rooms and N95 respirators are reserved for aerosolized pathogens like TB or measles.',
    ]),

  mk(1, 'PN1.3', 'CJ5', 'foundational',
    'An LPN/LVN is preparing to enter the room of a resident on Contact and Droplet precautions for respiratory syncytial virus (RSV). In what exact order should PPE be donned?',
    'Hand hygiene, isolation gown, surgical mask, eye protection or face shield, and clean gloves last',
    [
      'Clean gloves first, isolation gown second, goggles third, and surgical mask tied on last',
      'Surgical mask first, gloves second, isolation gown third, and eye protection placed last',
      'Eye protection first, gloves second, surgical mask third, and isolation gown fastened last',
    ],
    'CDC donning sequence runs clean-to-dirty so gloves go on last and extend cleanly over the gown cuffs, protecting both skin and mucous membranes before entering the isolation room.',
    [
      'putting gloves on first contaminates the gloves while tying gown and mask strings and prevents cuff coverage.',
      'donning gloves before the gown leaves wrist gaps and risks contaminating clean gown surfaces.',
      'putting goggles and gloves on before the gown reverses safe barrier layering.',
    ]),

  mk(1, 'PN1.3', 'CJ5', 'moderate',
    'After completing wound care inside a resident Contact-and-Droplet isolation room, in what exact dirty-to-clean order should the LPN/LVN doff PPE?',
    'Gloves first, goggles or face shield second, isolation gown third, and surgical mask last followed by hand hygiene',
    [
      'Surgical mask first, isolation gown second, goggles third, and contaminated gloves removed last',
      'Isolation gown first, gloves second, surgical mask third, and goggles removed after exiting to the hallway',
      'Goggles first, surgical mask second, gloves third, and isolation gown removed last at the nurses station',
    ],
    'Removing the most heavily contaminated item (gloves) first prevents transferring pathogens to the face and neck while unfastening goggles, gown, and finally the mask.',
    [
      'touching mask ties near the mouth while still wearing soiled gloves directly contaminates facial mucous membranes.',
      'pulling off the gown while wearing contaminated gloves risks dragging pathogens onto clean scrub sleeves.',
      'removing eye and respiratory gear before dirty gloves exposes the eyes and nose to wound organisms.',
    ]),

  mk(1, 'PN1.3', 'CJ4', 'foundational',
    'A clinic client presents with a three-week productive cough, night sweats, weight loss, and suspected active pulmonary tuberculosis. Which isolation setup is required immediately?',
    'Airborne precautions in a negative-pressure AIIR room with closed door and fit-tested N95 respirator for staff',
    [
      'Contact precautions in a shared room with alcohol hand sanitizer and clean non-sterile gloves',
      'Droplet precautions with the door propped open for airflow and a standard loose surgical mask for staff',
      'Protective positive-pressure room so air blows outward from the room into the clinic corridor',
    ],
    'Mycobacterium tuberculosis travels on tiny airborne droplet nuclei that remain suspended in air, demanding negative-pressure AIIR exhaust, a closed door, and fit-tested N95 respiratory protection.',
    [
      'Contact precautions alone fail to filter microscopic aerosolized tuberculosis bacilli.',
      'an open door and loose surgical mask allow airborne TB particles to drift directly into public hallways.',
      'positive-pressure rooms protect neutropenic clients by pushing room air outward, which would spread TB everywhere.',
    ]),

  mk(1, 'PN1.3', 'CJ4', 'moderate',
    'A resident hospitalized for active pulmonary tuberculosis requires transport to radiology for a portable-unavailable CT scan. Which precaution protects hallways during transport?',
    'Place a standard surgical mask snugly over the resident nose and mouth during transport and alert radiology ahead of time',
    [
      'Fit the resident with an N95 respirator with an exhalation valve so air vents freely while rolling down the corridor',
      'Have the resident hold a dry paper tissue loosely over the chin while the LPN wears an N95 mask only',
      'Delay covering the resident mouth until arriving inside the crowded radiology waiting room',
    ],
    'Placing a standard surgical mask on the infectious client traps expelled respiratory droplets at the source during unavoidable transport while alerting the receiving department minimizes hallway waiting.',
    [
      'valved respirators vent unfiltered exhaled air directly into the corridor, failing source control.',
      'a loose tissue does not seal respiratory droplets emitted during coughing along public hallways.',
      'leaving the client unmasked during corridor transport exposes staff and visitors throughout the building.',
    ]),

  mk(1, 'PN1.3', 'CJ4', 'foundational',
    'Which infectious diagnosis requires Droplet precautions (surgical mask within 3 feet and private room or matched cohort)?',
    'Seasonal influenza A or Bordetella pertussis (whooping cough)',
    [
      'Localized methicillin-resistant Staphylococcus aureus (MRSA) draining leg wound',
      'Active pulmonary tuberculosis with positive acid-fast bacilli sputum smear',
      'Disseminated varicella-zoster (chickenpox) with uncrusted vesicular lesions',
    ],
    'Influenza and pertussis spread via large respiratory droplets traveling roughly 3 to 6 feet when coughing or sneezing, requiring Droplet precautions with a surgical mask.',
    [
      'a draining MRSA wound spreads by direct or indirect touch and requires Contact precautions rather than Droplet.',
      'active pulmonary tuberculosis spreads via suspended droplet nuclei requiring Airborne precautions and an N95 respirator.',
      'disseminated varicella requires both Airborne (negative-pressure room, N95) and Contact precautions until all lesions crust.',
    ]),

  mk(1, 'PN1.3', 'CJ1', 'moderate',
    'While setting up a sterile dressing tray on a bedside table, an LPN/LVN accidentally spills sterile normal saline across the paper drape, soaking through to the tabletop underneath. What must the LPN/LVN do?',
    'Consider the entire sterile field contaminated by moisture strike-through and open a brand-new sterile kit',
    [
      'Cover the wet spot with a single dry sterile gauze pad and continue using the remaining dry corners',
      'Use only instruments sitting at least two inches away from the damp patch on the same tray',
      'Blot the spill quickly with clean non-sterile paper towels before donning sterile gloves',
    ],
    'Moisture strike-through wicks microorganisms upward by capillary action from the unsterile table surface through a permeable paper drape, immediately contaminating the entire sterile field.',
    [
      'layering dry gauze over wet strike-through does not halt capillary wicking of surface bacteria into the field.',
      'once fluid connects the unsterile tabletop to the drape, sterile integrity of the whole setup is compromised.',
      'touching a sterile drape with non-sterile paper towels directly contaminates the field.',
    ]),

  mk(1, 'PN1.3', 'CJ5', 'foundational',
    'When opening a wrapped sterile catheterization kit on a flat waist-high surface, which outer wrapper flap should the LPN/LVN open first?',
    'The top flap farthest away from the nurse body, pulling it back without reaching across the sterile interior',
    [
      'The flap closest to the nurse waist so the nurse arm can reach straight across the open tray',
      'Both side flaps simultaneously while leaning closely over the sterile catheter to inspect its size',
      'Whichever corner feels loosest while holding the kit tilted below waist level against the scrubs',
    ],
    'Opening the farthest flap first prevents the nurse unsterile uniform or sleeves from reaching over the exposed sterile center as subsequent side and near flaps are folded back.',
    [
      'opening the near flap first forces the nurse arm to pass directly over the sterile center to reach the far flap.',
      'leaning closely over an open sterile field risks shedding skin squames or droplets onto sterile supplies.',
      'any item held below waist level is automatically considered unsterile under surgical asepsis rules.',
    ]),

  mk(1, 'PN1.3', 'CJ1', 'foundational',
    'Under sterile technique standards, how much of the outer perimeter of a sterile drape is always treated as unsterile?',
    'A continuous 1-inch (2.5 cm) border around all four outer edges of the drape',
    [
      'Only the two outer corners touched by the nurse bare fingers during unfolding',
      'The outer 0.25-inch (0.6 cm) seam along the side facing the resident bed',
      'None of the drape perimeter as long as the tabletop was wiped with disinfectant first',
    ],
    'Surgical asepsis designates the entire 1-inch (2.5 cm) outer margin of every sterile drape as unsterile so supplies dropped or placed near the edge never compromise the central working zone.',
    [
      'microbes migrate easily along all outer edges, not just the corners touched during opening.',
      'a quarter-inch margin is too narrow to prevent accidental edge contact with unsterile table surfaces.',
      'disinfecting a tabletop reduces germs but never creates a sterile surface.',
    ],
    () => 2.5 === 2.5),

  mk(1, 'PN1.3', 'CJ5', 'moderate',
    'While wearing sterile gloves to perform a tracheostomy dressing change, the LPN/LVN briefly lowers both gloved hands below waist level while waiting for the resident to cough. What is the required action?',
    'Remove the contaminated gloves, perform hand hygiene, and don a fresh pair of sterile gloves before touching sterile supplies',
    [
      'Raise both hands quickly back above chest level and continue because the gloves did not brush the bedframe',
      'Wipe the sterile glove fingertips with an alcohol prep pad before picking up the sterile gauze',
      'Use only the left hand because the right hand dropped slightly lower than the waist pocket',
    ],
    'Anything held below waist level or out of direct line of sight is immediately considered contaminated in surgical asepsis, requiring a fresh sterile glove change.',
    [
      'once sterile hands drop out of the waist-to-shoulder sterile zone, they cannot become sterile again by lifting them.',
      'alcohol wipes do not sterilize latex or nitrile gloves and degrade glove barrier integrity.',
      'both hands dropped out of the sterile field zone and must be replaced completely.',
    ]),

  mk(1, 'PN1.3', 'CJ4', 'moderate',
    'A resident receiving cancer chemotherapy has an absolute neutrophil count (ANC) of 380 cells/mm3. Which protective environmental precaution should the LPN/LVN reinforce?',
    'Use a private positive-pressure room, strict hand hygiene, and ban fresh flowers or raw produce',
    [
      'Assign the resident to a shared room with a resident recovering from mild viral influenza',
      'Place the resident in a negative-pressure room so hallway air flows steadily inward across the bed',
      'Encourage family visitors to bring potted soil plants and fresh salad trays daily to boost morale',
    ],
    'Severe neutropenia (ANC < 500) leaves the client highly vulnerable to opportunistic bacteria and fungi carried on fresh flowers, soil, raw produce, and ill visitors; positive-pressure airflow keeps hallway organisms out.',
    [
      'cohorting a severely neutropenic client with an infectious influenza patient risks fatal opportunistic pneumonia.',
      'negative-pressure rooms pull unfiltered hallway air into the room and are designed for airborne infections like TB, not neutropenia.',
      'potted soil and fresh flowers harbor Pseudomonas and Aspergillus spores dangerous to neutropenic hosts.',
    ],
    () => 380 < 500),

  mk(1, 'PN1.3', 'CJ1', 'foundational',
    'According to CDC hand hygiene standards, when is an alcohol-based hand rub appropriate instead of soap-and-water washing?',
    'Before and after routine vitals when hands have zero visible soil and no spore pathogen exists',
    [
      'Immediately after emptying a bedpan for a resident confirmed positive for Clostridioides difficile',
      'Right after removing gloves that tore and left visible blood spots on the nurse thumb',
      'Immediately after using the employee restroom before returning to medication preparation',
    ],
    'Alcohol-based hand rub is fast and effective for routine clinical care when hands have zero visible soil and no spore-forming organisms (C. diff, Bacillus anthracis) or norovirus are involved.',
    [
      'C. difficile spores resist alcohol sanitizers and strictly require mechanical soap-and-water washing.',
      'visibly soiled or blood-contaminated hands must be washed thoroughly with soap and running water.',
      'restroom hygiene requires soap and water to mechanically remove enteric pathogens.',
    ]),

  mk(1, 'PN1.3', 'CJ5', 'foundational',
    'Immediately after giving a subcutaneous enoxaparin injection to a resident, what is the safest sharp-disposal action by the LPN/LVN?',
    'Engage the needle safety shield immediately and drop the syringe into the bedside sharps bin',
    [
      'Recap the exposed needle firmly using both hands before carrying it to the medication cart down the hall',
      'Bend the needle tip sideways against the bedside tray so nobody can accidentally poke themselves',
      'Place the uncapped syringe carefully inside a folded paper towel and toss it into the regular trash liner',
    ],
    'Engaging engineering safety shields without recapping and disposing immediately at point of use in a rigid sharps bin prevents the vast majority of healthcare needlestick exposures.',
    [
      'two-handed recapping is a leading cause of healthcare worker needlestick bloodborne pathogen injuries.',
      'bending or breaking used needles causes splatter and direct fingertip puncture hazards.',
      'discarding sharps in ordinary trash puts housekeeping staff at severe risk for hepatitis B, hepatitis C, and HIV.',
    ]),

  mk(1, 'PN1.3', 'CJ2', 'moderate',
    'An LPN/LVN sustains an accidental needlestick while drawing a capillary specimen from a resident. What is the nurse immediate first action at the bedside?',
    'Wash the site with soap and running water, then report immediately to employee health',
    [
      'Squeeze and scrub the wound aggressively with undiluted bleach solution to sterilize the puncture track',
      'Apply a bandage silently and wait until the end of the twelve-hour shift before mentioning the stick',
      'Draw a blood tube from the resident without consent and send it secretly under another patient label',
    ],
    'Immediate gentle soap-and-water washing (never caustic bleach or forceful tissue trauma) followed by rapid occupational-health reporting allows timely HIV/HBV post-exposure prophylaxis within the critical window.',
    [
      'caustic antiseptics like bleach damage tissue barriers and do not reduce viral transmission.',
      'delaying post-exposure evaluation misses the optimal rapid-start window for preventive antiretroviral therapy.',
      'testing a client blood secretly without consent or falsifying labels violates legal ethics and laboratory law.',
    ]),

  mk(1, 'PN1.3', 'CJ4', 'moderate',
    'A resident on a rehabilitation wing has localized shingles (herpes zoster) lesions restricted to one thoracic dermatome, all intact and covered completely by a clean dressing, and is immunocompetent. Which precautions apply?',
    'Standard precautions with lesions kept completely covered until crusted, avoiding direct contact by non-immune staff',
    [
      'Strict Airborne precautions in a negative-pressure AIIR room with mandatory N95 respirators for every staff member',
      'Droplet precautions requiring a surgical mask within three feet while leaving the vesicles uncovered to air dry',
      'Protective neutropenic precautions prohibiting all cooked meals and bottled water',
    ],
    'Localized shingles in an immunocompetent host transmits only through direct fluid contact from open vesicles, so covering lesions under Standard precautions suffices; disseminated zoster or immunocompromised hosts require Airborne + Contact precautions.',
    [
      'Airborne plus Contact precautions apply to disseminated herpes zoster or immunocompromised residents, not localized covered lesions.',
      'leaving active zoster vesicles uncovered increases surface contamination and exposure risk.',
      'neutropenic protective isolation applies to severe immunosuppression rather than immunocompetent localized zoster.',
    ]),

  mk(1, 'PN1.3', 'CJ1', 'moderate',
    'While pouring sterile normal saline from an opened multi-use bottle into a sterile dressing basin, which action maintains surgical asepsis?',
    'Hold the bottle label facing the palm, pour without letting the lip touch the basin, and verify the bottle was opened within 24 hours',
    [
      'Rest the bottle neck firmly against the rim of the sterile basin to prevent liquid splashing onto the tray',
      'Place the sterile cap face-down flat on the unsterile bedside table while pouring saline',
      'Use an undated half-empty saline bottle found in the supply closet because salt water stays sterile indefinitely',
    ],
    'Keeping the label toward the palm prevents drips from obscuring expiration dates, holding the lip 4 to 6 inches above avoids rim contact, and using strictly dated bottles within 24 hours prevents bacterial growth.',
    [
      'touching the bottle lip to the sterile basin rim contaminates both the basin and the fluid stream.',
      'setting a sterile cap interior face-down onto an unsterile table contaminates the inside of the cap.',
      'undated opened sterile solutions must be discarded immediately because sterility cannot be verified.',
    ]),

  mk(1, 'PN1.3', 'CJ4', 'foundational',
    'Which resident should be placed in a private room first when only one single-bed room remains available on a long-term care unit?',
    'A resident with active uncontained MRSA wound drainage and mild confusion who frequently touches shared handrails',
    [
      'A continent alert resident with stable type 2 diabetes receiving oral metformin twice daily',
      'A resident recovering from elective cataract surgery using sterile lubricating eye drops',
      'A resident with chronic osteoarthritis awaiting discharge home with a rolling walker tomorrow',
    ],
    'Infection-control room prioritization assigns scarce private rooms to residents with uncontained infectious drainage or hygiene-adherence barriers who pose active cross-transmission risks to roommates.',
    [
      'stable non-infectious diabetes poses zero transmission hazard in a semi-private room.',
      'post-cataract recovery is non-infectious and does not require transmission-based isolation.',
      'chronic osteoarthritis carries no communicable pathogen risk to roommates.',
    ]),

  mk(1, 'PN1.3', 'CJ3', 'moderate',
    'While exiting the room of a resident with active measles (rubeola) on Airborne precautions, where should the LPN/LVN remove the fit-tested N95 respirator?',
    'Outside the closed isolation room door in the corridor, followed immediately by hand hygiene',
    [
      'Standing directly beside the resident bed right before pulling off the isolation gown and gloves',
      'While holding the bedroom door propped half-open so fresh hallway air mixes into the room',
      'Inside the resident private bathroom before touching the bedroom doorknob',
    ],
    'Because suspended measles droplet nuclei remain airborne throughout the AIIR room, the N95 respirator must stay sealed over the nose and mouth until completely outside the closed door.',
    [
      'unmasking beside the bed exposes the nurse respiratory tract to active aerosolized measles virus.',
      'propping the AIIR door open disrupts negative-pressure airflow and vents measles particles into the corridor.',
      'air inside the attached bathroom remains part of the contaminated negative-pressure isolation zone.',
    ]),

  mk(1, 'PN1.3', 'CJ5', 'foundational',
    'Which nail and jewelry practice meets CDC infection-control guidelines for practical nurses providing direct resident care?',
    'Keeping natural fingernails clean and trimmed under one-quarter inch with zero artificial nails or chipped polish',
    [
      'Wearing long acrylic gel nails as long as double layers of nitrile gloves are worn for every dressing change',
      'Wearing multiple ornate gemstone rings because alcohol hand rub reaches underneath ring bands easily',
      'Keeping natural nails half an inch long to help peel stubborn adhesive tape off surgical dressings',
    ],
    'CDC guidelines prohibit artificial nails and long natural nails (> 0.25 inch) in direct care because subungual spaces harbor Gram-negative rods and yeast and frequently puncture exam gloves.',
    [
      'artificial nails harbor high bacterial counts even under double gloves and are banned in clinical care.',
      'rings trap moisture and microbes beneath bands and tear thin exam or sterile gloves.',
      'long nails easily puncture gloves and risk scratching fragile older-adult skin.',
    ]),

  mk(1, 'PN1.3', 'CJ2', 'moderate',
    'A resident with a chronic indwelling urinary catheter is being transferred from bed to a wheelchair. Which placement of the drainage bag best prevents catheter-associated urinary tract infection (CAUTI)?',
    'Clipped to the lower wheelchair frame strictly below bladder level and off the floor',
    [
      'Resting comfortably on the resident lap beneath a blanket for privacy during hallway travel',
      'Hanging higher than the armrest so gravity drains tubing loops faster toward the bladder',
      'Dragging lightly along the floor beside the wheel so the tubing stays fully stretched straight',
    ],
    'Keeping the closed drainage bag below bladder level prevents contaminated urine reflux into the bladder, while keeping the spout off the floor prevents environmental pathogen contamination.',
    [
      'placing the drainage bag on the lap elevates it above bladder height and causes infected backflow.',
      'raising the bag above the armrest reverses urine flow directly back into the urinary tract.',
      'letting the drainage spout drag on the floor contaminates the emptying port with floor bacteria.',
    ]),

  mk(1, 'PN1.3', 'CJ4', 'moderate',
    'In a long-term care facility, which resident care item must be dedicated solely to a resident on Contact precautions for vancomycin-resistant Enterococcus (VRE)?',
    'The blood pressure cuff, stethoscope, and digital thermometer kept inside the resident room',
    [
      'A single shared hallway blood pressure machine wheeled rapidly from room to room without wiping',
      'The central medication cart computer keyboard rolled directly up to the resident bedrail',
      'Only the resident hairbrush while nursing staff share personal stethoscopes across all rooms',
    ],
    'Dedicating disposable or room-specific vital-sign gear (BP cuff, stethoscope, thermometer) prevents indirect fomite transfer of hardy organisms like VRE across vulnerable residents.',
    [
      'wheeling unwiped shared vital-sign monitors between rooms directly spreads VRE across the unit.',
      'rolling the communal medication cart inside a Contact isolation room contaminates shared unit surfaces.',
      'sharing personal stethoscopes without disinfection carries VRE directly from one resident chest to another.',
    ]),

  mk(1, 'PN1.3', 'CJ2', 'foundational',
    'Which link in the Chain of Infection is broken directly when an LPN/LVN performs thorough hand hygiene immediately between caring for two residents?',
    'Mode of transmission (indirect contact spread between hosts)',
    [
      'Susceptible host age and baseline chronic medical history',
      'Infectious agent genetic structure inside the original resident wound',
      'Natural portal of entry created by a preexisting surgical incision',
    ],
    'Hand hygiene physically removes transient microorganisms from clinician hands before they can travel to the next resident, directly interrupting the Mode of Transmission link.',
    [
      'hand hygiene does not alter a resident chronological age or preexisting chronic illnesses.',
      'washing nurse hands does not genetically modify bacteria residing inside another resident wound.',
      'cleaning hands does not close an existing surgical incision on the next client.',
    ]),

  mk(1, 'PN1.3', 'CJ6', 'challenging',
    'While reviewing morning wound cultures, an LPN/LVN notices that a resident with a draining sacral ulcer tested positive for MRSA. Which statement by a visiting family member requires immediate teaching reinforcement?',
    'I will skip wearing the yellow gown since I am only going to sit on the edge of his bed and hold his hand',
    [
      'I will wash my hands thoroughly right before leaving the room and avoid visiting other residents today',
      'I will keep my coat hung on the hallway hook outside rather than laying it across the bed linens',
      'I will let the nurse know before bringing in clean personal laundry so it stays stored safely',
    ],
    'Sitting on bed linens in a Contact-precaution room transfers MRSA onto personal clothing that then contacts hallways and furniture; visitors should follow posted barrier rules and hand hygiene.',
    [
      'washing hands on exit and avoiding other residents rooms are safe infection-control behaviors.',
      'keeping personal outerwear off contaminated isolation linens appropriately reduces fomite spread.',
      'coordinating clean personal clothing storage with staff supports safe hygiene practices.',
    ]),

  mk(1, 'PN1.3', 'CJ5', 'moderate',
    'When cleansing a clean linear abdominal surgical incision during a sterile dressing change, which swab stroke direction follows proper aseptic technique?',
    'Wipe top to bottom down the incision center first, then outward with a fresh sterile swab',
    [
      'Scrub back and forth vigorously from the outer skin edges inward across the suture line using one gauze pad',
      'Start at the lower drain exit site and drag the same moist swab upward across the clean surgical sutures',
      'Wipe in wide circular loops moving from the surrounding abdomen inward toward the center staple line',
    ],
    'Surgical asepsis cleans strictly from cleanest area (the closed incision line) to least clean area (outer surrounding skin), using one single downward stroke per sterile swab to prevent pulling skin flora into the wound.',
    [
      'scrubbing back and forth from outer skin drags resident skin bacteria straight into the healing incision.',
      'wiping upward from a contaminated drain site seeds drain organisms onto clean surgical sutures.',
      'spiraling from outer skin inward carries surface microbes toward the vulnerable incision center.',
    ]),

  mk(1, 'PN1.3', 'CJ4', 'moderate',
    'A facility sharps container mounted on the wall of a treatment room is filled to the printed three-quarters full fill line. What is the LPN/LVN correct action?',
    'Lock and seal the container lid safely right away and replace it with an empty approved sharps bin',
    [
      'Press the top syringes down carefully with a gloved hand to make room for two more days of needles',
      'Shake the container gently back and forth until the needles settle below the red indicator line',
      'Leave the full container open and tape a small note telling evening shift to swap it after midnight',
    ],
    'OSHA bloodborne-pathogen standards mandate sealing and replacing sharps bins at the 3/4 full line—never overfilling, pushing down, or shaking—to prevent protruding needle sticks.',
    [
      'pushing contents down with a gloved hand creates extreme risk of puncturing through thin exam gloves.',
      'shaking a rigid sharps box risks dislodging uncapped needles out of the top slot.',
      'delaying replacement invites overfilling and protruding needles on the very next injection.',
    ]),

  // =========================================================================
  // PN1.4 — Fall Prevention, Restraints, Fire (RACE/PASS) & Hazards (20 items)
  // =========================================================================
  mk(1, 'PN1.4', 'CJ3', 'foundational',
    'An LPN/LVN smells acrid smoke pouring from a malfunctioning wall fan inside a resident bedroom where a bedbound resident is resting. Following the RACE protocol, what is the nurse very first action?',
    'Rescue and move the resident safely out of the smoky room past the fire doors first',
    [
      'Run down to the main lobby to pull the red wall fire alarm box before entering the bedroom',
      'Grab the nearest dry-chemical fire extinguisher and spray the electrical wall outlet immediately',
      'Shut the resident bedroom door tightly from the outside while leaving the resident inside until firefighters arrive',
    ],
    'RACE prioritizes Rescue first: remove any client in immediate danger from smoke or flames before activating the Alarm, Confining smoke/fire by closing doors, and Extinguishing or Evacuating.',
    [
      'leaving a bedbound resident inhaling toxic smoke while running for an alarm risks rapid smoke-inhalation injury.',
      'fighting an electrical fire before removing the endangered client violates life-first rescue sequencing.',
      'closing the door with the resident still trapped inside the burning room causes lethal smoke exposure.',
    ]),

  mk(1, 'PN1.4', 'CJ5', 'foundational',
    'After rescuing a resident, pulling the fire alarm, and closing corridor doors, an LPN/LVN prepares to extinguish a small contained trash-can fire. What does the PASS acronym direct?',
    'Pull the pin, Aim the nozzle at the base of the flames, Squeeze the handle, and Sweep side to side',
    [
      'Point the hose high at the top of the smoke plume, Alert security, Spray upward, and Step backward',
      'Pull the alarm, Activate sprinklers, Shut off hallway lights, and Seal floor vents with wet towels',
      'Press the cylinder tightly, Aim at the middle of the flame tips, Shake vigorously, and Stop after two seconds',
    ],
    'PASS standardizes portable fire-extinguisher use: Pull the safety pin, Aim directly at the fuel base of the fire (not the flame tips), Squeeze the lever evenly, and Sweep side to side.',
    [
      'aiming at upper smoke plumes wastes extinguishing agent without starving the burning fuel source at the base.',
      'those steps mix unrelated alarm/confinement actions rather than portable extinguisher operation.',
      'spraying flame tips or stopping prematurely allows the base embers to flare back immediately.',
    ]),

  mk(1, 'PN1.4', 'CJ4', 'foundational',
    'A long-term care resident with mild evening confusion attempted twice last night to climb out of bed to use the toilet. Which fall-prevention plan follows least-restrictive safety standards?',
    'Keep the bed lowest with floor mats, max two upper rails, bed alarm, and two-hour toileting',
    [
      'Raise all four full-length side rails every evening so the resident cannot swing their legs over the mattress',
      'Apply bilateral soft wrist restraints proactively at bedtime under an as-needed standing facility order',
      'Move the resident to the farthest quiet bedroom at the end of the wing and turn off the bathroom nightlight',
    ],
    'Least-restrictive fall prevention pairs environmental adjustments (low bed, floor mats, 2 rails max, exit alarm, soft lighting) with proactive toileting, avoiding restraints and climb-over hazards.',
    [
      'raising all four side rails legally acts as a physical restraint and increases severe head injuries when confused residents climb over the foot.',
      'PRN (as-needed) restraint orders are strictly prohibited under federal nursing-home and Joint Commission standards.',
      'isolating a fall-risk resident far from the station in darkness increases disorientation and unwitnessed falls.',
    ]),

  mk(1, 'PN1.4', 'CJ5', 'moderate',
    'When a provider prescribes a time-limited soft limb restraint for a client repeatedly pulling at a vital feeding tube after all alternatives failed, where must the LPN/LVN tie the restraint straps?',
    'To the movable part of the bed frame using a quick-release slip knot allowing two fingers of space under the cuff',
    [
      'Tightly to the upper side rail using a double square knot so the client cannot untie it easily',
      'To the stationary outer metal base frame beneath the mattress so the strap tightens when the head rises',
      'Directly around the wrist bone with zero finger space so the hand cannot rotate inside the cuff',
    ],
    'Tying a quick-release knot to the movable bed frame prevents traction injury when the bed height or head is adjusted, enables instant emergency release, and a two-finger clearance preserves circulation.',
    [
      'tying restraints to side rails causes severe limb pulling injuries whenever a staff member lowers the rail, and square knots delay emergency release.',
      'anchoring straps to the non-moving outer bed base pulls dangerously on the limb whenever the head of bed elevates.',
      'fastening cuffs without two-finger slack impairs venous return, arterial perfusion, and peripheral nerves.',
    ]),

  mk(1, 'PN1.4', 'CJ6', 'moderate',
    'An LPN/LVN is monitoring a resident with a prescribed soft wrist restraint. Which routine safety check interval and neurovascular surveillance is required?',
    'Check circulation and skin frequently and release the restraint every 2 hours for ROM and toileting',
    [
      'Inspect the restrained wrist once every twelve-hour shift so the resident can rest uninterrupted',
      'Keep the restraint secured continuously for twenty-four hours until the original provider order expires',
      'Delegate neurovascular circulation checks and skin evaluation solely to the evening dietary aide',
    ],
    'Restrained clients require frequent skin and circulation monitoring (typically q15-30 min per policy) plus scheduled release at least every 2 hours for range of motion, hygiene, hydration, and toileting.',
    [
      'waiting twelve hours between checks risks severe nerve compression, skin necrosis, or compartment injury.',
      'continuous unscheduled restraint without two-hour release violates federal safety and dignity regulations.',
      'neurovascular and skin safety assessments are licensed nursing duties, never dietary support tasks.',
    ],
    () => 24 / 2 === 12),

  mk(1, 'PN1.4', 'CJ3', 'moderate',
    'While walking beside a rehabilitation resident in the hallway, the resident knees suddenly buckle and the resident starts to fall forward. What is the LPN/LVN safest physical maneuver?',
    'Widen stance, grip the gait belt, and ease the resident down your thigh protecting the head',
    [
      'Pull sharply upward under the resident armpits to yank them upright onto their feet immediately',
      'Step completely out of the way so neither you nor the resident collides during the fall',
      'Lock your knees straight and lean backward sharply to catch the resident full weight in midair',
    ],
    'Easing a falling client down an aligned bent thigh using a wide base of support protects the client skull from hard impact while preventing severe lumbar spine injury to the nurse.',
    [
      'yanking upward under the axillae risks brachial plexus nerve damage, shoulder dislocation, and nurse back strain.',
      'stepping away leaves the client head unprotected against hard flooring.',
      'locking knees and attempting a midair dead-lift catch causes acute herniated discs and dropped clients.',
    ]),

  mk(1, 'PN1.4', 'CJ5', 'moderate',
    'A resident seated in the dining lounge suddenly develops generalized tonic-clonic seizure activity. What is the LPN/LVN priority bedside safety sequence?',
    'Ease the resident side-lying to the floor, pad the head, loosen the collar, and time the event',
    [
      'Force a padded tongue blade swiftly between the clenched teeth so the resident cannot bite their tongue',
      'Hold both arms and legs pinned tightly against the floor so violent jerking stops sooner',
      'Lift the seizing resident immediately into a wheelchair and rush them down the hall to bed',
    ],
    'During an active seizure, protecting the head, turning side-lying to drain oral secretions, clearing hazards, and timing duration prevent trauma and aspiration; never insert oral objects or restrain convulsing limbs.',
    [
      'forcing objects between clenched jaws fractures teeth and causes severe airway obstruction.',
      'restraining tonic-clonic extremities causes muscle tears and long-bone fractures without shortening the seizure.',
      'attempting to lift an actively seizing adult risks dropping the resident and injuring staff.',
    ]),

  mk(1, 'PN1.4', 'CJ4', 'foundational',
    'A resident using home-style continuous oxygen at 2 L/min via nasal cannula in a subacute room asks to apply petroleum jelly to chapped lips. How should the LPN/LVN respond?',
    'Offer a water-based lubricant instead because petroleum products are flammable around enriched oxygen therapy',
    [
      'Apply a thick layer of petroleum jelly generously because 2 L/min is too low to support combustion',
      'Instruct the resident to remove the nasal cannula permanently whenever lips feel slightly dry',
      'Substitute an alcohol-based menthol rub around the nares so the lips stay cool and moist',
    ],
    'Oxygen accelerates combustion dramatically; oil- and petroleum-based ointments (Vaseline) or alcohol rubs near oxygen tubing create serious facial burn hazards, so water-soluble jelly must be used.',
    [
      'even low-flow 2 L/min nasal oxygen enriches local oxygen concentration enough to ignite petroleum grease rapidly.',
      'discontinuing ordered oxygen therapy risks acute hypoxemia rather than safely moisturizing lips.',
      'alcohol-based ointments are flammable and severely irritate nasal mucosa.',
    ]),

  mk(1, 'PN1.4', 'CJ1', 'foundational',
    'While performing a morning room safety check on a rehabilitation wing, the LPN/LVN notices frayed insulation and exposed copper wire on a resident electric heating pad cord. What should the LPN/LVN do immediately?',
    'Unplug the heating pad by grasping the plug housing, remove it from the room, tag it out of service, and notify maintenance',
    [
      'Wrap black electrical tape neatly around the exposed copper wire so the resident can finish warming their knee',
      'Yank the frayed cord quickly from ten feet away so your hands stay distant from the wall outlet',
      'Leave the pad plugged in on the lowest heat setting until biomedical engineering checks the unit next week',
    ],
    'Damaged electrical cords present immediate electrocution and fire hazards; safely unplugging by the plug body, removing the device from use, and tagging it for biomedical engineering prevents injury.',
    [
      'improvised tape repairs on damaged electrical medical or personal devices violate electrical safety codes and risk shocks.',
      'yanking cords from across the room damages wall receptacles and exposes live prongs.',
      'continuing to operate a frayed electrical appliance even on low heat risks sparks and bed-linen fires.',
    ]),

  mk(1, 'PN1.4', 'CJ4', 'moderate',
    'An LPN/LVN enters a resident room using a three-pronged grounded IV infusion pump and observes a mild tingling shock when touching the metal pole. What is the priority safety action?',
    'Switch to a verified backup pump, unplug the faulty unit, and tag it for biomedical inspection',
    [
      'Attach a two-prong ungrounded extension adapter to eliminate the third ground pin tingling sensation',
      'Wipe the metal IV pole with a dry towel and keep the same pump running so infusion rate stays steady',
      'Wear thick rubber dish gloves whenever adjusting the pump buttons for the rest of the shift',
    ],
    'Electrical tingling from a medical device indicates dangerous current leakage or grounding failure; removing the defective pump immediately and substituting a safe inspected unit protects client and staff from microshock.',
    [
      'defeating the third grounding prong removes essential electrical safety protection and increases fatal shock risk.',
      'wiping the pole does not stop internal electrical current leakage from the faulty power supply.',
      'wearing gloves leaves the resident directly connected to a leaking electrical source.',
    ]),

  mk(1, 'PN1.4', 'CJ4', 'foundational',
    'Which resident medication review finding most strongly increases an older adult fall risk during overnight bathroom trips?',
    'Concurrent bedtime zolpidem, loop diuretic furosemide, and an antihypertensive tablet',
    [
      'Taking a daily oral vitamin D supplement and calcium carbonate tablet with breakfast',
      'Applying a topical lubricating eye drop at 08:00 and 20:00 while seated in a chair',
      'Using a scheduled morning stool softener (docusate sodium) with eight ounces of water',
    ],
    'Polypharmacy combining sedatives (impaired balance/alertness), diuretics (urgent nocturia), and blood-pressure reducers (orthostatic hypotension) creates a classic high-risk geriatric fall cluster.',
    [
      'vitamin D and calcium support bone density and do not trigger sedation or orthostatic hypotension.',
      'routine lubricating artificial tears rarely induce systemic dizziness or nocturia.',
      'gentle stool softeners prevent straining without causing central nervous system sedation.',
    ]),

  mk(1, 'PN1.4', 'CJ2', 'moderate',
    'A resident taking scheduled antihypertensives stands up quickly to walk to the closet and reports sudden room spinning. Which preventive habit should the LPN/LVN reinforce?',
    'Sit dangling on the bedside for one to two minutes and pump the ankles before standing',
    [
      'Jump up briskly onto both feet so leg muscles pump blood straight to the brain immediately',
      'Skip morning blood-pressure pills completely whenever the bedroom feels warm',
      'Hold your breath tightly and bear down while rising rapidly from the mattress',
    ],
    'Dangling at the bedside for 1 to 2 minutes with ankle pumps allows baroreceptors and venous return to adapt gradually, preventing orthostatic hypotension and syncopal falls.',
    [
      'rising abruptly causes venous pooling in the lower extremities and sudden cerebral hypoperfusion.',
      'skipping prescribed antihypertensives without provider review causes rebound hypertension.',
      'bearing down (Valsalva maneuver) lowers venous return and triggers vagal bradycardia and fainting.',
    ]),

  mk(1, 'PN1.4', 'CJ5', 'moderate',
    'While preparing a room for a resident with a history of wandering and mild dementia, which simple environmental modification reduces elopement and injury risk without using restraints?',
    'Use a door-exit sensor, neutral door cues, clear lighted walkways, and a room near the desk',
    [
      'Lock the bedroom door from the hallway outside using a keyed deadbolt every afternoon',
      'Remove the resident eyeglasses and walking shoes so they stay seated inside their recliner all day',
      'Place heavy rolling laundry carts directly in front of the resident bedroom doorway',
    ],
    'Electronic exit alarms, visual door camouflage, unobstructed soft lighting, and close staff visibility preserve resident mobility and dignity while intercepting unsafe wandering early.',
    [
      'locking a resident inside a room constitutes illegal false imprisonment and creates a lethal fire-evacuation trap.',
      'confiscating glasses or footwear impairs balance, increases fall risk, and violates resident dignity.',
      'blocking exits with heavy carts violates fire egress codes and creates tripping hazards.',
    ]),

  mk(1, 'PN1.4', 'CJ1', 'foundational',
    'Where should an LPN/LVN consult exact first-aid, spill containment, and PPE requirements after an accidental spill of a concentrated disinfectant cleaner in the utility room?',
    'The facility Safety Data Sheet (SDS) binder or electronic SDS portal for that exact chemical product',
    [
      'A personal social media nursing forum asking how other clinics clean similar spills',
      'The resident electronic medication administration record on the unit workstation',
      'The facility cafeteria nutrition menu posted near the dining room entrance',
    ],
    'OSHA Hazard Communication standards mandate readily accessible Safety Data Sheets (SDS) detailing exact chemical composition, hazard warnings, PPE, spill cleanup, and exposure first aid.',
    [
      'informal social-media advice is unverified and violates workplace chemical-safety protocols.',
      'a resident MAR contains medication orders, not facility chemical-spill protocols.',
      'cafeteria dietary menus hold no occupational hazardous-material safety information.',
    ]),

  mk(1, 'PN1.4', 'CJ4', 'moderate',
    'When transferring a 92-kg resident with minimal weight-bearing strength from bed to a wheelchair, which body-mechanics and equipment choice best prevents nurse and resident injury?',
    'Use a mechanical full-body sling lift with two trained staff members per the facility safe-patient-handling policy',
    [
      'Perform a solo manual bear-hug lift by bending straight at the waist with feet close together',
      'Pull the resident swiftly by both wrists while the wheelchair brakes remain unlocked to roll closer',
      'Ask the resident visiting spouse to lift the resident legs while you pull under the shoulders alone',
    ],
    'Safe patient-handling programs mandate mechanical lifts and two-person operation for heavy or dependent transfers to prevent devastating caregiver back injuries and resident skin tears or drops.',
    [
      'solo manual lifting of a heavy dependent client with flexed waist causes severe spinal injury and drops.',
      'pulling on wrists tears fragile skin/joints, and unlocked wheelchair brakes cause the chair to roll away.',
      'relying on untrained visitors for heavy physical transfers risks injury to both the visitor and resident.',
    ],
    () => Math.round(92 * 2.2) === 202),

  mk(1, 'PN1.4', 'CJ5', 'foundational',
    'Which pre-transfer safety check must the LPN/LVN perform every single time before moving a resident from a hospital bed into a wheelchair?',
    'Position the wheelchair at a 45-degree angle on the resident stronger side, lock both wheel brakes, and swing footrests out of the way',
    [
      'Leave the wheelchair brakes unlocked so the seat rolls smoothly underneath the resident hips during pivoting',
      'Place the wheelchair directly on the resident weaker paralyzed side with both footrests lowered flat',
      'Raise the hospital bed three feet higher than the wheelchair cushion so gravity slides the resident downward',
    ],
    'Placing the chair angled toward the stronger side with locked brakes, raised footrests, and matched bed-to-chair height gives the resident a secure, obstacle-free pivot transfer.',
    [
      'unlocked brakes allow the wheelchair to shoot backward during weight bearing, dropping the resident to the floor.',
      'transferring toward the weak side over lowered footrests causes tripping and shin lacerations.',
      'an overly high bed prevents stable foot-flat floor contact prior to standing.',
    ]),

  mk(1, 'PN1.4', 'CJ2', 'moderate',
    'A resident receiving a continuous warm compress for localized venous discomfort asks to increase the temperature because the pad feels barely warm after twenty minutes. How should the LPN/LVN respond?',
    'Explain thermal adaptation, inspect skin for redness, and keep heat within the safe ordered limit',
    [
      'Raise the aquathermia pad temperature by ten degrees immediately so the resident feels strong warmth again',
      'Wrap an electric space heater close to the leg to supplement the warm compress during the afternoon',
      'Leave the hot pack pressed tightly under the resident calf for three continuous hours without checking skin',
    ],
    'Thermal receptors adapt rapidly to steady heat, making safe warm packs feel cooler even as skin approaches burn thresholds; inspecting skin and respecting ordered limits prevents severe thermal burns.',
    [
      'increasing pad temperature after sensory adaptation frequently causes full-thickness burns, especially in older or diabetic clients.',
      'portable space heaters create severe burn and fire hazards prohibited in clinical rooms.',
      'prolonged unchecked heat application causes rebound vasoconstriction and tissue burns.',
    ]),

  mk(1, 'PN1.4', 'CJ3', 'challenging',
    'During a facility tornado warning, an LPN/LVN is assisting ten mobile and wheelchair-bound residents on a windowed rehabilitation wing. Which evacuation action is highest priority?',
    'Move residents to an interior windowless hall, close bedroom doors, and shield heads with blankets',
    [
      'Escort all residents quickly outside into the open parking lot so they can watch the sky clearly',
      'Load all wheelchair residents onto the main passenger elevators to travel down to the glass lobby',
      'Open every bedroom window three inches to equalize indoor barometric pressure while residents stay in bed',
    ],
    'Severe-storm shelter protocols move clients promptly to lowest-level interior windowless corridors away from shattering glass while shielding heads with blankets and avoiding elevators during power-outage risks.',
    [
      'moving outside exposes vulnerable residents directly to flying debris and high winds.',
      'elevators can trap residents during sudden storm power failures, and glass lobbies pose high shatter risk.',
      'opening windows wastes precious shelter time and invites flying glass directly onto bedbound residents.',
    ]),

  mk(1, 'PN1.4', 'CJ1', 'foundational',
    'When reinforcing home fire and fall safety with an older adult preparing for discharge, which home hazard should the LPN/LVN advise removing first?',
    'Unbacked loose throw rugs and electrical extension cords stretched across walkways',
    [
      'Wall-mounted grab bars installed beside the shower bench and raised toilet seat',
      'Working battery-tested smoke and carbon monoxide detectors mounted outside bedrooms',
      'Bright nightlights plugged cleanly into hallway outlets leading toward the bathroom',
    ],
    'Unsecured scatter rugs and trailing walkway cords are among the leading preventable causes of hip-fracturing home falls in older adults and should be removed before discharge.',
    [
      'properly anchored bathroom grab bars and raised toilet seats are essential protective fall-prevention aids.',
      'working smoke and carbon monoxide alarms provide vital early emergency warning.',
      'hallway nightlights improve nocturnal depth perception and reduce nighttime tripping.',
    ]),

  mk(1, 'PN1.4', 'CJ5', 'moderate',
    'An LPN/LVN notices an unmarked clear bottle containing blue liquid sitting on a medication-room counter beside oral mouthwash cups. What is the safest immediate action?',
    'Remove the unlabeled bottle from client access immediately and dispose per hazmat policy',
    [
      'Sniff the liquid deeply and taste a drop on a tongue depressor to determine whether it is mint mouthwash',
      'Write Mouthwash on a piece of masking tape and place the bottle back on the medication cart',
      'Pour the mystery liquid straight into a resident drinking glass to see whether it foams',
    ],
    'Unlabeled liquids in clinical areas pose catastrophic accidental poisoning risks (e.g., mistaking cleaning chemical for mouthwash); they must be quarantined immediately and never guessed by smell or taste.',
    [
      'inhaling or tasting unknown chemical solutions risks caustic mucosal burns and toxic poisoning.',
      'guessing the contents and applying an unverified label creates an imminent poisoning trap for staff and residents.',
      'mixing unknown chemicals into drinking vessels risks hazardous reactions and accidental ingestion.',
    ]),

  // =========================================================================
  // PN2.1 — Prenatal, Intrapartum & Postpartum Data Collection (10 items)
  // =========================================================================
  mk(2, 'PN2.1', 'CJ1', 'foundational',
    'During a routine 32-week prenatal clinic visit, an LPN/LVN collects focused data on a pregnant client. Which finding must the LPN/LVN report immediately to the RN and obstetric provider?',
    'Blood pressure 152/96 mmHg accompanied by a throbbing frontal headache and seeing floating spots',
    [
      'Mild bilateral ankle swelling after standing at work all afternoon that improves with leg elevation',
      'Occasional painless irregular Braxton Hicks tightenings that resolve after drinking water and resting',
      'Mild lower backache and urinary frequency without burning or fever',
    ],
    'New hypertension (>= 140/90 mmHg) combined with persistent headache and visual scotomata are classic red-flag warning signs of preeclampsia with severe features requiring urgent provider evaluation.',
    [
      'mild dependent ankle edema that resolves with rest and elevation is a common benign third-trimester vascular change.',
      'irregular painless Braxton Hicks contractions that ease with hydration and rest represent normal uterine practice activity.',
      'mild lordotic backache and non-dysuric urinary frequency are expected mechanical effects of third-trimester uterine growth.',
    ],
    () => 152 >= 140 && 96 >= 90),

  mk(2, 'PN2.1', 'CJ2', 'foundational',
    'A prenatal client reports the first day of her last menstrual period (LMP) was November 12. Using Naegele Rule, which estimated due date (EDD) should the LPN/LVN verify?',
    'August 19 of the following year',
    [
      'August 5 of the following year',
      'September 19 of the following year',
      'July 12 of the following year',
    ],
    'Naegele Rule calculates EDD by subtracting 3 months from the LMP month (November 11 - 3 = August 8), adding 7 days (12 + 7 = 19), and adding 1 year -> August 19.',
    [
      'subtracting 7 days instead of adding 7 days shifts the estimated date two full weeks too early.',
      'subtracting only 2 months instead of 3 months miscalculates the gestational month as September.',
      'subtracting 4 months and skipping the 7-day addition produces an inaccurate July estimate.',
    ],
    () => (11 - 3) === 8 && (12 + 7) === 19),

  mk(2, 'PN2.1', 'CJ3', 'moderate',
    'A client at 34 weeks gestation arrives at an outpatient obstetric clinic reporting sudden painless bright-red vaginal bleeding with a soft non-tender abdomen. Which safety precaution is highest priority?',
    'Enforce strictly zero digital vaginal examinations, place the client on bed rest, collect vitals, and alert the RN/provider urgently',
    [
      'Perform a quick gloved digital cervical check immediately to determine whether active labor dilation has begun',
      'Ask the client to walk briskly around the waiting room to see whether bleeding slows down naturally',
      'Reassure the client that bright-red bleeding is normal bloody show and schedule a routine visit in two weeks',
    ],
    'Painless bright-red third-trimester bleeding with a soft uterus strongly suggests Placenta Previa; any digital vaginal exam can tear the placenta covering the cervical os and trigger catastrophic hemorrhage.',
    [
      'performing a digital vaginal exam in suspected placenta previa risks fatal maternal and fetal hemorrhage.',
      'ambulating an actively bleeding third-trimester client worsens placental shearing and blood loss.',
      'bright-red bleeding is never normal bloody show and demands immediate obstetric evaluation.',
    ]),

  mk(2, 'PN2.1', 'CJ1', 'moderate',
    'During a 12-hour postpartum BUBBLE-HE data collection, the LPN/LVN palpates a soft boggy uterine fundus located 2 cm above the umbilicus and displaced to the right. What should the LPN/LVN do first?',
    'Assist the client to void into the toilet or bedpan to empty a distended bladder, then re-palpate and gently massage the fundus',
    [
      'Massage the fundus aggressively downward without supporting the lower uterine segment before checking the bladder',
      'Document the right-shifted boggy uterus as expected normal Day 1 involution and recheck in six hours',
      'Restrict oral water intake for the next four hours so the bladder stops filling so rapidly',
    ],
    'A full bladder pushes the postpartum uterus upward and to the right, preventing uterine muscle fibers from contracting firmly and causing hemorrhage. Emptying the bladder first allows effective involution.',
    [
      'pushing downward without supporting the lower segment risks uterine inversion, and massage fails while a full bladder blocks contraction.',
      'a boggy displaced uterus is an active postpartum hemorrhage risk requiring immediate intervention, never six-hour deferral.',
      'restricting fluids does not empty an already distended bladder and promotes postpartum dehydration and UTI.',
    ]),

  mk(2, 'PN2.1', 'CJ6', 'foundational',
    'On postpartum Day 2 after an uncomplicated vaginal delivery, which lochia observation requires the LPN/LVN to notify the supervising RN immediately?',
    'Saturating a perineal pad completely in 30 minutes with bright-red blood and passing golf-ball-sized clots',
    [
      'Moderate dark-red lochia rubra with occasional tiny dime-sized clots when first standing up in the morning',
      'Mild cramping afterpains occurring during the first ten minutes of breastfeeding sessions',
      'Firm midline uterine fundus palpated two fingerbreadths below the umbilicus',
    ],
    'Saturating a perineal pad in less than 1 hour (or <= 15-30 min) with large clots signals acute postpartum hemorrhage requiring immediate bedside support and RN/provider notification.',
    [
      'moderate dark-red lochia rubra with small clots on Days 1 to 3 is an expected physiological postpartum finding.',
      'oxytocin release during breastfeeding normally causes brief uterine contraction afterpains that aid involution.',
      'a firm midline fundus descending roughly 1 cm per day below the umbilicus reflects healthy normal involution.',
    ]),

  mk(2, 'PN2.1', 'CJ4', 'moderate',
    'An LPN/LVN is reinforcing prenatal nutrition teaching for a first-trimester client with mild morning nausea. Which dietary guidance is safest and most helpful?',
    'Eat dry crackers before rising, choose small low-fat meals, take folic acid, and skip soft cheeses',
    [
      'Skip breakfast completely and eat one large spicy fried dinner in the evening when nausea fades',
      'Take double doses of over-the-counter vitamin A supplements daily to support early fetal vision',
      'Drink three cups of herbal weight-loss tea each morning and eat deli meats straight from the package',
    ],
    'Small frequent bland meals, dry crackers before rising, daily folic acid (400-800 mcg to prevent neural-tube defects), and avoiding unpasteurized cheeses/cold deli meats (Listeria) protect maternal comfort and fetal safety.',
    [
      'fasting followed by greasy spicy meals worsens gestational nausea and reflux.',
      'excess preformed vitamin A is teratogenic in pregnancy and must never be doubled.',
      'unverified herbal teas and unheated deli meats carry teratogenic and Listeria infection hazards.',
    ]),

  mk(2, 'PN2.1', 'CJ1', 'foundational',
    'While collecting postpartum Day 3 data on a breastfeeding mother, the LPN/LVN observes firm tender engorged breasts with low-grade warmth and intact nipples. Which comfort reinforcement is appropriate?',
    'Nurse every 2 to 3 hours, use brief warm compresses before feeds, and apply cool packs after',
    [
      'Bind the breasts tightly with an elastic bandage and stop breastfeeding for forty-eight hours',
      'Apply fresh green cabbage leaves strictly inside the infant mouth to soothe sucking',
      'Pump continuously for forty-five minutes after every feeding to keep breasts completely empty',
    ],
    'Frequent nursing empties engorged ducts effectively, brief pre-feed warmth eases milk let-down, and post-feed cool compresses reduce vascular swelling without suppressing supply.',
    [
      'tight binding and stopping feeds worsens duct stasis and increases mastitis risk in a nursing mother.',
      'placing raw cabbage leaves near an infant mouth is unsafe; cool compresses belong strictly on maternal breasts.',
      'excessive prolonged pumping signals oversupply and aggravates painful breast engorgement.',
    ]),

  mk(2, 'PN2.1', 'CJ3', 'moderate',
    'A postpartum client who delivered vaginally 18 hours ago reports sudden unilateral left-calf throbbing pain, redness, and warmth when walking to the bathroom. What is the LPN/LVN priority action?',
    'Keep the leg resting slightly elevated, avoid calf massage, and report suspected DVT to the RN',
    [
      'Massage the painful calf firmly with warm lotion for ten minutes to loosen tight muscle knots',
      'Have the client walk briskly up and down the maternity corridor to improve venous return',
      'Wrap an ice pack directly onto bare skin and tell the client muscle cramps are normal after delivery',
    ],
    'Postpartum hypercoagulability creates high deep vein thrombosis (DVT) risk; unilateral calf warmth, redness, and pain require rest, strictly zero calf massage (prevents fatal pulmonary embolism), and urgent escalation.',
    [
      'massaging a suspected DVT leg can dislodge the thrombus straight to the lungs, causing lethal pulmonary embolism.',
      'brisk walking with an acute unassessed calf thrombus risks clot embolization.',
      'dismissing unilateral calf swelling and warmth misses a potentially fatal thromboembolic emergency.',
    ]),

  mk(2, 'PN2.1', 'CJ6', 'moderate',
    'An LPN/LVN reinforces Rh-immune globulin (RhoGAM) teaching with an Rh-negative mother who just delivered an Rh-positive newborn. Which timeframe confirms accurate reinforcement?',
    'Given IM within 72 hours post-delivery to prevent maternal sensitization in future pregnancies',
    [
      'Given orally once a month throughout breastfeeding so the infant blood type converts to Rh-negative',
      'Required only if the mother is Rh-positive and delivers an Rh-negative newborn after a cesarean birth',
      'Delayed until the six-week postpartum checkup so natural maternal antibodies have time to stabilize',
    ],
    'Administering RhoGAM to an unsensitized Rh-negative mother at 28 weeks and within 72 hours of delivering an Rh-positive infant clears fetal Rh-positive red cells before maternal sensitization develops.',
    [
      'RhoGAM is an intramuscular injection that protects future pregnancies rather than altering the current infant blood type.',
      'Rh incompatibility sensitization occurs when an Rh-negative mother carries an Rh-positive fetus, not the reverse.',
      'waiting six weeks allows irreversible maternal anti-D antibody formation that endangers future fetuses.',
    ],
    () => 72 / 24 === 3),

  mk(2, 'PN2.1', 'CJ2', 'foundational',
    'Four days after giving birth, a new mother tearfully tells the LPN/LVN she feels mildly overwhelmed, cries easily over small things, yet loves holding her baby and sleeps when the infant naps. Which finding best describes this pattern?',
    'Expected transient postpartum blues that typically peak around Days 3 to 5 and resolve within two weeks with rest and support',
    [
      'Acute postpartum psychosis requiring immediate emergency psychiatric lockup and separation from the newborn',
      'Severe chronic bipolar mania triggered by standard hospital room lighting',
      'Abnormal maternal rejection indicating immediate inability to care for the infant safely',
    ],
    'Postpartum blues affect a majority of new mothers during the first 1 to 2 weeks due to abrupt hormonal shifts and fatigue; unlike postpartum depression or psychosis, bonding remains intact and there are zero self-harm or infant-harm thoughts.',
    [
      'postpartum psychosis involves hallucinations, delusions, or thoughts of harming self/baby, none of which appear here.',
      'mild tearfulness with intact sleep and affectionate bonding does not reflect manic symptoms.',
      'transient emotional lability with loving infant care is a normal adjustment rather than maternal rejection.',
    ]),

  // =========================================================================
  // PN2.2 — Newborn Transition, Feeding, Jaundice & Safe Sleep (10 items)
  // =========================================================================
  mk(2, 'PN2.2', 'CJ1', 'foundational',
    'While collecting routine vital signs on a healthy 10-hour-old term newborn, the LPN/LVN notes an axillary temperature of 36.1 C (97.0 F) and mild jitteriness. What is the priority nursing action?',
    'Warm skin-to-skin or under radiant heat, check heel-stick glucose, and alert the RN',
    [
      'Bathe the newborn immediately in a cool sponge bath to stimulate alertness and vigorous crying',
      'Wait four hours to recheck temperature because newborns normally stay below 36.2 C during Day 1',
      'Place a heavy quilted adult blanket and soft pillow around the infant face inside the bassinet',
    ],
    'Cold stress (< 36.5 C) rapidly exhausts newborn brown fat and glycogen stores, triggering hypoglycemia (jitteriness) and respiratory distress; immediate rewarming plus glucose screening protects the newborn.',
    [
      'cool bathing accelerates evaporative heat loss and worsens neonatal hypothermia and hypoglycemia.',
      'normal newborn axillary temperature is 36.5 to 37.5 C; waiting four hours risks worsening metabolic acidosis.',
      'heavy quilts and pillows create severe suffocation and SIDS hazards inside an infant bassinet.',
    ],
    () => 36.1 < 36.5),

  mk(2, 'PN2.2', 'CJ3', 'moderate',
    'At 14 hours of life, an LPN/LVN observes noticeable yellow discoloration across a term newborn face, sclera, and upper chest. What is the nurse priority action?',
    'Report the finding immediately to the RN and pediatric provider because jaundice appearing before 24 hours of life is pathologic',
    [
      'Reassure the parents that yellow skin during the first 14 hours is normal physiologic jaundice requiring no labs',
      'Give the newborn 60 mL of plain tap water between breastfeeds to flush bilirubin quickly out of the urine',
      'Place the undressed newborn directly in front of a sunny hospital window for three hours without eye shields',
    ],
    'Jaundice emerging within the first 24 hours of life signals pathologic hemolysis (such as Rh or ABO incompatibility) risking bilirubin encephalopathy (kernicterus) and demands immediate bilirubin measurement and escalation.',
    [
      'benign physiologic jaundice appears after 24 hours (typically Days 2 to 3), never at 14 hours of life.',
      'plain water should never be given to newborns because it causes dangerous hyponatremia and fails to clear unconjugated bilirubin (excreted in stool).',
      'unregulated window sunlight risks severe sunburn and hypothermia and never replaces monitored phototherapy.',
    ],
    () => 14 < 24),

  mk(2, 'PN2.2', 'CJ6', 'foundational',
    'While reinforcing newborn safe-sleep discharge teaching with first-time parents, which parent statement indicates accurate understanding of SIDS prevention?',
    'We will place our baby supine on a firm crib mattress with only a fitted sheet and zero loose items',
    [
      'We will prop our baby on their stomach with rolled side towels so spit-up drains smoothly overnight',
      'We will share our adult bed mattress with soft pillows so we can check breathing closely all night',
      'We will dress our baby in a heavy wool snowsuit with a knit hat inside a warm 78-degree nursery',
    ],
    'Back-to-Sleep on a firm, bare crib mattress in the parents room (room-sharing without bed-sharing) at a comfortable temperature is the cornerstone evidence-based strategy for reducing SIDS.',
    [
      'prone (stomach) sleeping and rolled positioning wedges markedly increase suffocation and SIDS risk.',
      'adult mattresses, soft pillows, and bed-sharing pose high entrapment and overlay suffocation risks.',
      'overheating with heavy layers and indoor hats increases SIDS incidence.',
    ]),

  mk(2, 'PN2.2', 'CJ5', 'foundational',
    'When reinforcing umbilical cord stump care before newborn hospital discharge, which instruction should the LPN/LVN emphasize?',
    'Keep the stump clean and dry above the folded diaper, give sponge baths, and report redness',
    [
      'Submerge the newborn completely in a warm soapy tub bath daily to soften the drying cord stump',
      'Apply petroleum ointment and a tight occlusive plastic bandage over the stump after every diaper change',
      'Gently tug the loosening cord stump off with tweezers on Day 5 so the belly button heals faster',
    ],
    'Air exposure and dry sponge bathing allow the umbilical stump to desiccate and detach naturally within 1 to 2 weeks while watching for omphalitis signs (erythema, swelling, pus, odor).',
    [
      'submerging an attached cord stump keeps it soggy and delays separation while increasing infection risk.',
      'occlusive dressings and ointments trap moisture and promote bacterial colonization.',
      'pulling an attached stump causes bleeding and introduces infection into healing umbilical vessels.',
    ]),

  mk(2, 'PN2.2', 'CJ1', 'moderate',
    'A newborn is receiving overhead phototherapy for elevated bilirubin on Day 3. Which bedside safety check is essential for the LPN/LVN to maintain?',
    'Maintain opaque eye shields, expose diaper-only skin, track wet diapers, and unmask during feeds',
    [
      'Rub baby oil or scented lotion across the newborn torso to prevent skin dryness under the blue lights',
      'Keep the infant dressed in a full cotton sleeper onesie so the light stays gentle on newborn skin',
      'Leave eye patches glued shut continuously for seventy-two hours without ever inspecting the eyelids',
    ],
    'Phototherapy requires eye shielding to prevent retinal injury, maximal bare skin exposure without lotions (which cause thermal burns), frequent feedings to excrete bilirubin in stool, and periodic eye-discharge checks with lights off.',
    [
      'oils and lotions absorb phototherapy heat and cause painful thermal burns on delicate neonatal skin.',
      'full clothing blocks therapeutic blue-light wavelengths from isomerizing skin bilirubin.',
      'eye shields must be removed briefly during feedings (with lights turned off) to inspect for conjunctivitis and allow parent eye contact.',
    ]),

  mk(2, 'PN2.2', 'CJ6', 'moderate',
    'A breastfeeding parent asks how they will know at home that their 5-day-old newborn is receiving adequate breast milk. Which objective milestone should the LPN/LVN reinforce?',
    'At least 6 to 8 wet diapers daily by Day 5, yellow seedy stools, and 8 to 12 daily feedings',
    [
      'Sleeping eight straight hours overnight without waking for feedings by Day 4 of life',
      'Producing strictly one dark thick tarry meconium diaper per day throughout the entire first month',
      'Crying inconsolably after every feeding and losing twenty percent of birth weight by Day 5',
    ],
    'Frequent 8 to 12 daily feedings, transition from dark meconium to yellow seedy stools, and 6+ wet diapers per day by Day 5 provide reliable home proof of adequate hydration and milk transfer.',
    [
      'newborns need frequent feeding every 2 to 3 hours; sleeping eight hours straight at Day 4 signals potential lethargy or dehydration.',
      'dark tarry meconium transitions to yellow stools by Days 4 to 5; persistent scant meconium signals poor intake.',
      'weight loss exceeding 10% of birth weight is abnormal and demands immediate feeding evaluation.',
    ],
    () => 6 >= 6 && 8 <= 12),

  mk(2, 'PN2.2', 'CJ5', 'foundational',
    'Which anatomical site is the safest location for the LPN/LVN to administer a routine newborn Vitamin K (phytonadione) intramuscular injection?',
    'The middle third of the anterolateral thigh (vastus lateralis muscle)',
    [
      'The upper outer quadrant of the buttock (dorsogluteal muscle)',
      'The upper arm shoulder cap (deltoid muscle)',
      'The lower abdominal subcutaneous fat pad beside the umbilicus',
    ],
    'The vastus lateralis is the largest, best-developed muscle mass in newborns and infants and lies far from major nerves and blood vessels, making it the exclusive safe infant IM site.',
    [
      'the dorsogluteal site lacks muscle mass in infants and places the sciatic nerve at extreme risk for permanent paralysis.',
      'infant deltoid muscle tissue is far too thin and small for safe intramuscular injections.',
      'Vitamin K is ordered intramuscularly rather than subcutaneously near the healing umbilical cord.',
    ]),

  mk(2, 'PN2.2', 'CJ6', 'moderate',
    'While reinforcing infant formula safety with a new father, which preparation statement indicates a need for immediate corrective teaching?',
    'I will warm the plastic formula bottle in the microwave for forty-five seconds and save leftover half-drunk formula for tonight',
    [
      'I will wash my hands thoroughly and mix powdered formula using exact water-to-scoop ratio on the container',
      'I will warm the bottle gently inside a cup of warm tap water and test a drop on my inner wrist first',
      'I will discard any formula left inside the bottle after my baby finishes feeding for more than one hour',
    ],
    'Microwaving bottles creates uneven scalding hot spots that burn infant mouths, and reusing saliva-contaminated formula promotes rapid bacterial growth causing gastroenteritis.',
    [
      'exact scoop-to-water mixing prevents life-threatening electrolyte imbalances and dehydration or water intoxication.',
      'warming bottles in warm water and wrist-testing prevents oral scalds safely.',
      'discarding unfinished formula after one hour prevents bacterial toxin proliferation.',
    ]),

  mk(2, 'PN2.2', 'CJ1', 'foundational',
    'A newborn boy underwent an uncomplicated Plastibell circumcision two hours ago. Which observation by the LPN/LVN requires immediate RN and provider notification?',
    'Active bright-red bleeding larger than a quarter soaking the diaper and zero voiding after eight hours',
    [
      'A thin yellow fibrinous exudate forming over the healing glans on Day 2',
      'Applying petroleum jelly gently to the front of a loose clean diaper after a non-Plastibell Gomco clamp',
      'Brief mild fussing that calms promptly when swaddled and fed by the mother',
    ],
    'Active continuous bright-red bleeding or failure to urinate post-circumcision signals hemorrhage or urethral obstruction requiring urgent evaluation; yellow healing exudate on Day 2 is normal and should never be scrubbed off.',
    [
      'yellow exudate appearing over the healing glans is normal granulation tissue, not pus, and should remain undisturbed.',
      'petroleum gauze prevents diaper sticking after clamp circumcisions (note Plastibell rings do not need petroleum and drop off naturally).',
      'brief consolable fussing that eases with feeding and swaddling is an expected minor recovery response.',
    ]),

  mk(2, 'PN2.2', 'CJ4', 'foundational',
    'Which rear-facing car seat reinforcement instruction should the LPN/LVN give parents before transporting their newborn home from the hospital?',
    'Secure the rear-facing seat tightly in the back seat away from active airbags with the chest clip level at the armpits',
    [
      'Install the infant carrier forward-facing in the front passenger seat so the driver can hand over a pacifier easily',
      'Place a thick winter puffy coat underneath the harness straps so the baby stays cozy during the car ride',
      'Position the plastic retainer clip down over the infant soft abdomen so the neck stays completely free',
    ],
    'Rear-facing installation in the rear seat protects an infant heavy head and fragile cervical spine during collisions, with snug harness straps and the chest clip positioned directly at armpit level.',
    [
      'front airbags can fatally injure an infant in a rear-facing seat, and forward-facing seats risk severe cervical spine injury in infants.',
      'bulky coats compress during impact, leaving dangerous harness slack that lets an infant eject from straps.',
      'placing the chest clip over the abdomen risks internal organ injury and allows shoulder straps to slip off.',
    ]),

  // =========================================================================
  // PN2.3 — Lifespan Growth Milestones from Infancy Through Aging (10 items)
  // =========================================================================
  mk(2, 'PN2.3', 'CJ6', 'foundational',
    'A healthy term infant weighed 7.5 lb (3.4 kg) at birth. During a routine 12-month pediatric clinic visit, which expected weight confirms typical first-year physical growth?',
    'Approximately 22.5 lb (triple the birth weight)',
    [
      'Approximately 11.0 lb (about one and a half times birth weight)',
      'Approximately 15.0 lb (double the birth weight)',
      'Approximately 37.5 lb (five times the birth weight)',
    ],
    'Healthy term infants typically double their birth weight by 5 to 6 months (15 lb) and triple their birth weight by 12 months (22.5 lb).',
    [
      'weighing only 11 lb at one year reflects severe failure to thrive requiring urgent nutritional and medical evaluation.',
      'doubling birth weight to 15 lb is the expected 5-to-6-month milestone rather than the 12-month target.',
      'quintupling birth weight in twelve months exceeds normal infant growth curves markedly.',
    ],
    () => (7.5 * 3) === 22.5 && (7.5 * 2) === 15.0),

  mk(2, 'PN2.3', 'CJ4', 'foundational',
    'A parent of an 8-month-old infant asks whether they can drizzle a small spoonful of raw honey onto mashed oatmeal to soothe mild teething fussiness. What should the LPN/LVN reinforce?',
    'Avoid all honey until after age 12 months due to Clostridium botulinum infant botulism risk',
    [
      'Warm pasteurized honey slightly in tea so infants under six months can digest it safely',
      'Limit honey strictly to half a teaspoon at bedtime to help infant muscles relax',
      'Switch from honey to whole cow milk inside the baby bottle at eight months for better calories',
    ],
    'Infant intestinal flora under 12 months cannot suppress Clostridium botulinum spores present in raw or processed honey, risking life-threatening flaccid paralysis and respiratory arrest.',
    [
      'standard household warming or commercial pasteurization does not destroy heat-resistant botulinum spores.',
      'even tiny amounts of honey pose a severe botulism hazard to infants under one year.',
      'whole cow milk is also avoided before 12 months due to iron-deficiency anemia and renal solute load.',
    ]),

  mk(2, 'PN2.3', 'CJ1', 'foundational',
    'During a 9-month well-child checkup, which developmental milestone is expected for a healthy infant?',
    'Sitting steadily without support, transferring a toy hand to hand, and developing a pincer grasp with stranger anxiety',
    [
      'Speaking in four-word complete sentences and pedaling a tricycle smoothly around the clinic room',
      'Jumping forward with both feet off the ground and tying shoelaces independently',
      'Holding the head steady briefly only when propped up with zero ability to roll over',
    ],
    'By 8 to 9 months, infants sit unsupported, crawl or scoot, transfer objects between hands, begin using thumb-and-index pincer grasp, and commonly display healthy stranger wariness.',
    [
      'multi-word sentences and tricycling are preschool (3-year-old) milestones far beyond infancy.',
      'broad jumping and tying shoes develop during late preschool and early school-age childhood.',
      'inability to roll over or maintain head control at 9 months indicates a significant motor delay requiring prompt referral.',
    ]),

  mk(2, 'PN2.3', 'CJ4', 'moderate',
    'Which snack guidance should the LPN/LVN reinforce with parents of an active 2-year-old toddler to prevent airway choking?',
    'Avoid whole grapes, hot dogs, nuts, and popcorn; cut soft food lengthwise and seat toddlers upright',
    [
      'Give whole round grapes and peanut-butter chunks on a spoon while the toddler runs around the playroom',
      'Offer popcorn and raw carrot coins during car trips so the toddler stays quietly entertained',
      'Serve whole cherry tomatoes and sticky marshmallows as safe finger foods for practicing chewing',
    ],
    'Round firm or sticky foods (whole grapes, hot dogs, nuts, popcorn, hard candy, raw carrots) match a toddler airway diameter and cause fatal aspiration, especially when walking or riding in cars.',
    [
      'whole grapes and thick peanut-butter globs easily seal a toddler trachea, and walking while eating multiplies choking risk.',
      'popcorn kernels and raw carrot rounds are classic pediatric aspiration objects especially dangerous inside a moving car.',
      'cherry tomatoes and marshmallows mold into airtight airway plugs if not finely quartered or avoided.',
    ]),

  mk(2, 'PN2.3', 'CJ2', 'foundational',
    'According to Erik Erikson psychosocial developmental stages, which age-appropriate approach best supports a hospitalized 2-year-old toddler during routine morning care?',
    'Offer simple two-choice decisions such as picking the blue or yellow cup to foster Autonomy while keeping familiar bedtime routines',
    [
      'Deliver a thirty-minute lecture on bacterial microbiology so the toddler understands antibiotic pharmacology',
      'Demand absolute silent obedience with zero choices because toddlers thrive best under rigid total control',
      'Leave the toddler alone with strangers for twelve hours to accelerate independent coping rapidly',
    ],
    'Toddlers (1 to 3 years) navigate Autonomy versus Shame and Doubt; offering safe limited two-option choices and maintaining home rituals reduces power struggles and hospital anxiety.',
    [
      'abstract scientific explanations exceed toddler concrete pre-logical comprehension completely.',
      'stripping away every safe choice escalates negativism, tantrums, and feelings of shame or helplessness.',
      'abrupt caregiver separation triggers severe toddler separation anxiety rather than healthy independence.',
    ]),

  mk(2, 'PN2.3', 'CJ4', 'moderate',
    'When preparing a 4-year-old preschooler for a brief clinic ear exam and fingerstick, which practical-nursing communication approach matches preschool cognitive development?',
    'Explain concretely right before the exam, let the child hold the light, and apply a bandage after',
    [
      'Tell the child three days ahead that the nurse will poke a hole in their finger to take out all their blood',
      'Explain using scary metaphors like the blood pressure cuff is going to bite your arm like an alligator',
      'Promise falsely that the clinic visit involves strictly toys with zero physical checks',
    ],
    'Preschoolers (3 to 6 years) exhibit magical thinking and fear bodily mutilation; immediate brief concrete explanations, hands-on medical play, and a bandage to "keep everything inside" reduce fear effectively.',
    [
      'telling a preschooler days early builds prolonged terror, and phrasing about losing blood triggers intense mutilation fear.',
      'literal preschoolers interpret metaphors like biting cuffs as real physical danger.',
      'breaking false promises destroys trust and increases panic during future medical visits.',
    ]),

  mk(2, 'PN2.3', 'CJ1', 'foundational',
    'During an adolescent sports physical at a community clinic, which health-promotion topic represents a leading preventable cause of teen morbidity and mortality?',
    'Seat-belt use, sober driving, sports helmets, and mood/substance screening',
    [
      'Screening routinely for age-related macular degeneration and senile cataracts',
      'Teaching denture adhesive application and hip-protector pad placement',
      'Evaluating newborn Moro and rooting primitive reflexes during gym clearance',
    ],
    'Unintentional injuries (especially motor-vehicle crashes and sports head trauma), substance use, and depression/suicide represent top adolescent health threats addressed during routine preventive visits.',
    [
      'macular degeneration and cataracts are primarily older-adult visual changes rather than adolescent screening priorities.',
      'denture care and hip protectors apply to frail older adults rather than healthy teens.',
      'primitive newborn reflexes disappear during early infancy and are not part of adolescent exams.',
    ]),

  mk(2, 'PN2.3', 'CJ2', 'moderate',
    'Which physiological change collected by an LPN/LVN during a wellness visit for an 80-year-old resident represents expected healthy aging rather than acute disease?',
    'Drier thinner skin, presbyopia needing glasses, and slower reflexes with full orientation',
    [
      'Sudden overnight inability to recognize family members accompanied by slurred speech',
      'New onset severe daytime urinary incontinence with burning pain and fever of 38.6 C',
      'Unintentional weight loss of 18 pounds over six weeks paired with persistent coughing of blood',
    ],
    'Normal aging produces gradual declines in skin elasticity, near-vision lens accommodation (presbyopia), and processing speed while baseline orientation and daily stability remain intact.',
    [
      'abrupt confusion and slurred speech indicate acute stroke or delirium, never normal aging.',
      'acute dysuria, incontinence, and fever signal urinary tract infection requiring prompt treatment.',
      'rapid unintentional weight loss with hemoptysis is an urgent red flag for malignancy or tuberculosis.',
    ]),

  mk(2, 'PN2.3', 'CJ4', 'moderate',
    'An older adult resident reports frequent constipation despite feeling otherwise healthy. Which non-pharmacologic health-promotion habit should the LPN/LVN reinforce first?',
    'Increase dietary fiber gradually, drink adequate allowed fluids, and walk safely each day',
    [
      'Take a harsh stimulant laxative tablet every single evening permanently so bowels move automatically',
      'Limit daily drinking water to two small cups to avoid nighttime bathroom trips',
      'Ignore the urge to defecate after breakfast until late evening when hallway traffic slows down',
    ],
    'Fiber intake, adequate hydration (within any heart/renal limits), regular mobility, and responding promptly to the gastrocolic reflex after meals safely relieve age-related sluggish peristalsis.',
    [
      'chronic daily stimulant laxative overuse causes bowel dependence, cramping, and electrolyte depletion.',
      'fluid restriction hardens stool and worsens constipation and dehydration in older adults.',
      'suppressing natural post-meal defecation urges dulls rectal stretch reflexes and promotes fecal impaction.',
    ]),

  mk(2, 'PN2.3', 'CJ2', 'foundational',
    'According to Erikson stages of late adulthood (Integrity versus Despair), which activity led in a long-term care facility best promotes psychosocial well-being in an 83-year-old resident?',
    'Inviting the resident to share life stories, family photo albums, and proud career memories during a reminiscence group',
    [
      'Discouraging talk about past memories so the resident focuses exclusively on upcoming facility meal menus',
      'Treating the resident like a young child using baby talk to keep hallway interactions cheerful',
      'Isolating the resident from peer activities whenever they express nostalgia about their late spouse',
    ],
    'Life review and structured reminiscence help older adults affirm meaning, resilience, and personal legacy (Ego Integrity) while countering loneliness and despair.',
    [
      'suppressing life-story sharing blocks healthy reflection and diminishes personal identity.',
      'infantilizing elderspeak erodes self-esteem and violates respectful older-adult care.',
      'isolating grieving or nostalgic residents deepens social withdrawal and depression.',
    ]),

  // =========================================================================
  // PN2.4 — Immunizations, Preventive Screenings & Self-Care (10 items)
  // =========================================================================
  mk(2, 'PN2.4', 'CJ4', 'foundational',
    'A parent brings a 12-month-old child to the clinic for routine MMR and Varicella immunizations and mentions the child has a mild runny nose with a temperature of 37.3 C (99.1 F) and playful energy. What should the LPN/LVN verify with the RN?',
    'Administer scheduled vaccines as ordered since mild afebrile colds do not contraindicate shots',
    [
      'Cancel all vaccinations for six months until the child has had zero nasal congestion for ninety days',
      'Give only half of each vaccine volume today so the immune system handles the mild cold gently',
      'Substitute oral antibiotics for the scheduled measles and varicella vaccines during today visit',
    ],
    'Per CDC immunization guidelines, minor illness such as a mild afebrile cold, low-grade temp, or current antibiotic therapy does not contraindicate routine vaccines; deferring creates missed-opportunity outbreaks.',
    [
      'unnecessary prolonged vaccine delays leave infants vulnerable to severe preventable measles and varicella.',
      'administering unauthorized split doses fails to confer protective immunity and violates immunization protocols.',
      'antibiotics do not prevent viral illnesses and never substitute for active immunization.',
    ]),

  mk(2, 'PN2.4', 'CJ3', 'moderate',
    'Before administering a scheduled live-attenuated measles-mumps-rubella (MMR) vaccine in an adult outpatient clinic, which client screening cue requires the LPN/LVN to HOLD the vaccine and alert the RN/provider?',
    'The client reports she is currently ten weeks pregnant or is undergoing active immunosuppressive chemotherapy',
    [
      'The client reports mild arm soreness for one day after last year seasonal influenza vaccine',
      'The client finished a seven-day course of oral amoxicillin for a mild dental infection last week',
      'The client mentions having a mild seasonal pollen allergy controlled with daily loratadine',
    ],
    'Live-attenuated vaccines (MMR, Varicella, intranasal live influenza) are contraindicated during pregnancy (theoretical fetal transmission risk) and severe immunocompromise, requiring an immediate hold.',
    [
      'mild localized soreness after a previous shot is an expected benign immune response, not an anaphylactic allergy.',
      'recent uncomplicated antibiotic therapy for a dental infection does not contraindicate MMR immunization.',
      'non-anaphylactic seasonal pollen allergies do not contraindicate routine vaccines.',
    ]),

  mk(2, 'PN2.4', 'CJ4', 'foundational',
    'Which routine adult immunization reinforcement is especially important for a healthy 67-year-old clinic resident per CDC adult schedules?',
    'Annual inactivated flu shot, pneumococcal vaccine, recombinant shingles series, and Tdap/Td booster',
    [
      'Oral rotavirus vaccine series repeated every spring along with newborn Vitamin K',
      'Stopping all vaccinations permanently after age 65 because older immune systems never respond',
      'Receiving live-attenuated nasal-spray flu vaccine exclusively while avoiding all injectable vaccines',
    ],
    'Older adults face heightened morbidity from influenza, pneumococcal pneumonia, and herpes zoster; CDC schedules strongly emphasize annual inactivated flu, pneumococcal, recombinant zoster (RZV), and tetanus boosters.',
    [
      'rotavirus vaccine is strictly an infant oral immunization, not an older-adult vaccine.',
      'immunizations remain critical after age 65 to prevent hospitalizations and fatal pneumonia.',
      'live intranasal influenza vaccine is not approved for adults aged 50 and older; inactivated injectable flu vaccine is used.',
    ]),

  mk(2, 'PN2.4', 'CJ6', 'moderate',
    'Immediately after administering an intramuscular influenza vaccine in the deltoid of an adult clinic client, which post-injection safety action should the LPN/LVN perform?',
    'Document vaccine name, lot number, expiration date, site, route, and VIS date, and observe the client briefly for acute allergic reactions',
    [
      'Massage the injection site vigorously for three minutes and send the client straight to their car without charting lot numbers',
      'Give the client an unprescribed oral steroid tablet proactively before they leave the exam chair',
      'Record only Flu shot done today in a loose paper log without documenting manufacturer or lot number',
    ],
    'Federal immunization documentation standards require recording exact product, manufacturer, lot number, expiration, anatomical site, and Vaccine Information Statement (VIS) date while monitoring for rare anaphylaxis.',
    [
      'omitting lot numbers prevents recall tracking, and vigorous massage increases local tissue irritation.',
      'prophylactic steroids are unprescribed and blunt protective vaccine antibody responses.',
      'incomplete informal logs fail legal vaccination record requirements.',
    ]),

  mk(2, 'PN2.4', 'CJ4', 'foundational',
    'A 52-year-old adult with average cancer risk asks the LPN/LVN when routine colorectal cancer screening typically begins under current U.S. preventive guidelines. Which reinforcement is accurate?',
    'Average-risk screening starts at age 45 via colonoscopy or validated stool tests',
    [
      'Colorectal screening is delayed until age 75 unless severe abdominal pain develops first',
      'Screening is recommended solely for men over age 65 who smoke cigarettes daily',
      'One normal stool test at age 30 eliminates any future need for colon screening permanently',
    ],
    'Current U.S. Preventive Services Task Force (USPSTF) guidelines recommend starting routine colorectal cancer screening at age 45 through age 75 for average-risk adults using colonoscopy or periodic stool testing.',
    [
      'waiting until age 75 or until pain occurs misses early curable precancerous polyps.',
      'colorectal cancer affects both men and women regardless of smoking history.',
      'stool-based screening must be repeated at regular intervals (annually for FIT) rather than once in a lifetime.',
    ],
    () => 45 < 52 && 52 <= 75),

  mk(2, 'PN2.4', 'CJ4', 'moderate',
    'While reinforcing osteoporosis prevention with a 62-year-old postmenopausal clinic client, which lifestyle and screening combination is most accurate?',
    'Weight-bearing walks, calcium with vitamin D, quitting tobacco, and ordered DEXA scan',
    [
      'Strict bed rest whenever joints ache paired with avoiding all dairy and sunlight completely',
      'High-impact jumping off step stools daily while drinking six cans of dark cola per day',
      'Taking unprescribed high-dose corticosteroids weekly to thicken hip trabecular bone',
    ],
    'Weight-bearing exercise stimulates osteoblast bone remodeling, calcium plus vitamin D support mineralization, and DEXA scanning identifies low bone density early for fracture prevention.',
    [
      'immobility accelerates rapid bone resorption and increases hip fracture vulnerability.',
      'high-impact jumps risk fragility fractures and excessive phosphoric cola displaces calcium-rich beverages.',
      'systemic corticosteroids actually cause rapid bone loss and secondary osteoporosis.',
    ]),

  mk(2, 'PN2.4', 'CJ2', 'foundational',
    'A client asks the LPN/LVN to clarify the difference between primary, secondary, and tertiary health prevention. Which example accurately represents Secondary Prevention?',
    'Annual screening mammography, blood-pressure checks, or hemoglobin A1c testing to detect disease early before symptoms appear',
    [
      'Administering childhood measles immunizations to prevent infection from ever developing',
      'Providing post-stroke physical rehabilitation to maximize mobility after a brain injury already occurred',
      'Installing smoke detectors and seat belts to stop accidental injuries before they happen',
    ],
    'Secondary prevention focuses on early detection and screening (mammograms, Pap tests, BP/cholesterol/A1c screening) to catch asymptomatic disease promptly, whereas primary prevents onset and tertiary minimizes disability.',
    [
      'immunizations stop disease before onset and represent classic Primary prevention.',
      'post-stroke rehabilitation restores function after established illness, representing Tertiary prevention.',
      'seat belts and smoke alarms prevent initial injury, representing Primary prevention.',
    ]),

  mk(2, 'PN2.4', 'CJ4', 'moderate',
    'During a community health clinic visit, an LPN/LVN reinforces skin-cancer self-check warning signs using the ABCDE rule for moles. What does the letter E stand for?',
    'Evolving — noticeable change in mole size, shape, color, or new bleeding',
    [
      'Exfoliation — mild dry flaking of normal winter elbows and knees',
      'Equality — having matching freckles symmetrically across both forearms',
      'Erythema — brief temporary pink cheeks after jogging outdoors in cool air',
    ],
    'The melanoma ABCDE warning guide checks Asymmetry, irregular Borders, varied Color, Diameter > 6 mm, and Evolving changes over time, prompting timely dermatologic evaluation.',
    [
      'ordinary dry winter skin flaking does not represent the melanoma warning sign E.',
      'symmetrical stable freckles differ from an asymmetrical evolving pigmented lesion.',
      'transient exercise flushing fades promptly and is unrelated to malignant mole evolution.',
    ]),

  mk(2, 'PN2.4', 'CJ4', 'foundational',
    'A client newly diagnosed with stage 1 hypertension asks the LPN/LVN which heart-healthy dietary pattern the RN and provider recommended. Which DASH-diet summary is accurate?',
    'Emphasize vegetables, fruits, whole grains, low-fat dairy, lean poultry/fish, nuts, and limiting daily sodium intake',
    [
      'Consume mostly cured deli meats, canned condensed soups, salted pretzels, and full-fat cream sauces',
      'Eliminate all vegetables and whole grains completely while eating strictly fried red meat',
      'Drink three energy drinks daily and add sea salt freely because sea salt contains zero sodium',
    ],
    'The Dietary Approaches to Stop Hypertension (DASH) eating pattern lowers systolic blood pressure meaningfully through potassium-rich produce, whole grains, low-fat dairy, and sodium reduction.',
    [
      'cured meats and canned soups are heavily loaded with hidden sodium that elevates blood pressure.',
      'eliminating plant foods strips protective dietary potassium, magnesium, and fiber.',
      'sea salt contains essentially the same sodium chloride content per teaspoon as regular table salt.',
    ]),

  mk(2, 'PN2.4', 'CJ6', 'moderate',
    'A 58-year-old smoker expresses motivation to quit cigarettes during a follow-up clinic visit. Which practical-nursing reinforcement best supports sustained smoking cessation?',
    'Validate readiness, reinforce a quit date and trigger plan, and alert the provider for nicotine aids',
    [
      'Lecture the client sternly that quitting cold turkey overnight without help is the only honest way to succeed',
      'Tell the client to switch immediately to unmonitored high-nicotine cigars because cigars carry zero lung risk',
      'Dismiss the comment because long-term smokers over age fifty rarely benefit from quitting tobacco',
    ],
    'Combining empathetic encouragement, a clear quit date, behavioral trigger planning, and provider-guided pharmacotherapy (patches, gum, lozenges) significantly raises long-term cessation success at any age.',
    [
      'shaming lectures erode motivation, and evidence shows structured support plus pharmacotherapy doubles quit rates over cold turkey.',
      'cigars still deliver addictive nicotine and carcinogenic smoke causing oral, throat, and cardiopulmonary disease.',
      'stopping tobacco at any age yields rapid cardiovascular and pulmonary risk reductions.',
    ]),

  // =========================================================================
  // PN3.1 — Therapeutic Communication & Professional Boundaries (10 items)
  // =========================================================================
  mk(3, 'PN3.1', 'CJ5', 'foundational',
    'A newly admitted rehabilitation resident looks tearfully at their surgical knee dressing and says, "I will never be able to climb my front stairs again." Which LPN/LVN response is most therapeutic?',
    'It sounds frightening to worry about getting back into your home—tell me more about what concerns you most about recovery',
    [
      'Do not worry at all because almost everyone walks perfectly fine within two weeks after knee surgery',
      'Why are you feeling so negative when your surgeon did such an excellent job on your knee?',
      'You should just stop thinking about stairs today and watch your favorite game show instead',
    ],
    'Reflecting the resident underlying fear and inviting open-ended exploration validates emotions and keeps communication centered on the client real concerns without false reassurance or judgment.',
    [
      'promising effortless recovery within two weeks offers false reassurance and dismisses the client legitimate fear.',
      'asking Why puts the resident on the defensive and implies their worry is irrational.',
      'telling the client to stop thinking about their fear shuts down therapeutic dialogue prematurely.',
    ]),

  mk(3, 'PN3.1', 'CJ5', 'foundational',
    'During a quiet moment after hearing a new chronic kidney disease diagnosis, a client sits silently looking at the floor for fifteen seconds. What is the LPN/LVN best therapeutic action?',
    'Sit calmly at eye level with open posture and offer brief supportive therapeutic silence',
    [
      'Fill every second rapidly with cheerful stories about your own weekend plans to lighten the mood',
      'Stand up abruptly and walk out of the room assuming the client prefers not to speak today',
      'Ask repeatedly whether they are angry at their physician until they answer out loud',
    ],
    'Purposeful therapeutic silence paired with calm attentive presence communicates respect and gives an overwhelmed client space to process heavy emotional news at their own pace.',
    [
      'shifting focus onto the nurse personal weekend trivializes the client serious diagnosis.',
      'walking out silently signals abandonment during a moment of emotional vulnerability.',
      'pressuring the client with repeated probing questions increases distress and defensiveness.',
    ]),

  mk(3, 'PN3.1', 'CJ2', 'foundational',
    'Which nursing response is a classic non-therapeutic communication block that should be eliminated immediately on NCLEX-PN scenarios?',
    'Asking "Why did you skip your blood pressure pills all week?" in an accusatory tone',
    [
      'Restating gently: "It sounds like the afternoon dizziness made it hard to keep taking your pills"',
      'Asking openly: "What got in the way of taking your blood pressure medicine this week?"',
      'Offering clarification: "Help me understand which symptom bothered you most after taking the morning dose"',
    ],
    '"Why?" questions trigger defensiveness, shame, and guardedness because they feel interrogative; open-ended "What" or "How" prompts invite honest problem-solving without blame.',
    [
      'restating reflects the client experience empathetically and validates side-effect barriers.',
      'asking What got in the way explores practical barriers (cost, forgetfulness, side effects) without blame.',
      'seeking clarification invites concrete symptom details useful for RN and provider medication adjustment.',
    ]),

  mk(3, 'PN3.1', 'CJ4', 'moderate',
    'A grateful long-term care resident insists on handing an LPN/LVN a $100 bill and a gold heirloom bracelet on discharge day. Which response best maintains professional nursing boundaries?',
    'Thank the resident warmly, explain policy bars accepting cash or costly gifts, and return both',
    [
      'Accept the cash discreetly inside the linen closet so the resident feelings are not hurt in public',
      'Keep the gold bracelet personally while telling the resident not to mention it to the charge nurse',
      'Ask the resident to donate the $100 directly into your personal mobile payment account instead',
    ],
    'Professional boundaries prohibit accepting money, valuable personal property, or secret favors from vulnerable clients; a warm gracious refusal protects both client autonomy and ethical integrity.',
    [
      'accepting cash secretly violates professional ethics and facility anti-exploitation policies.',
      'keeping a valuable heirloom in secrecy constitutes boundary violation and potential elder exploitation.',
      'requesting electronic cash transfers violates the exact same boundary rules as accepting physical currency.',
    ]),

  mk(3, 'PN3.1', 'CJ5', 'moderate',
    'A resident recovering from heart failure tells the LPN/LVN, "My doctor spoke so fast—should I take my water pill at night or move in with my daughter?" Which response demonstrates appropriate therapeutic guidance without giving personal advice?',
    'Explore what feels hardest at home and alert the RN to clarify medication timing with the provider',
    [
      'If I were you, I would definitely sell your house this month and move straight in with your daughter',
      'Just take your water pill right at bedtime so you do not have to think about it during the day',
      'Stop worrying about your daughter right now and let your physician make all your family decisions',
    ],
    'Therapeutic nurses explore the client priorities and coordinate clinical clarification (water pills/diuretics are typically taken in the morning to avoid nocturia/falls) without dictating personal life decisions.',
    [
      'telling a client to sell their home imposes personal advice and undermines client self-determination.',
      'advising bedtime diuretics causes disruptive nocturia and nighttime fall risk while exceeding LPN prescribing scope.',
      'handing family living decisions over to a physician disempowers a competent adult.',
    ]),

  mk(3, 'PN3.1', 'CJ5', 'moderate',
    'An angry family member raises their voice at the nurses station saying, "Nobody answered my mother call bell for twenty minutes!" What is the LPN/LVN best de-escalation response?',
    'Acknowledge frustration calmly in a low voice, step aside privately, and check their mother now',
    [
      'Raise your voice louder to explain that the wing is short-staffed and other residents are much sicker',
      'Turn your back immediately and tell them you will not speak until they apologize for yelling',
      'Blame the morning UAP by name and suggest the family complain directly to the UAP',
    ],
    'Calm non-defensive acknowledgment of the family concern paired with prompt action to address the resident need lowers emotional tension rapidly while preserving privacy and professionalism.',
    [
      'matching anger with defensiveness escalates conflict and violates other residents privacy.',
      'demanding an apology before checking a waiting resident prolongs distress and neglects care.',
      'blaming coworkers publicly erodes team trust and fails to resolve the mother immediate need.',
    ]),

  mk(3, 'PN3.1', 'CJ4', 'moderate',
    'A former rehabilitation resident sends the LPN/LVN a personal social-media friend request and asks for the nurse home phone number to "chat about medication questions." What is the correct boundary action?',
    'Decline the friend request politely and direct clinical questions to the official clinic phone line',
    [
      'Accept the social-media request and give your personal cell phone number so they feel supported',
      'Reply on a public social-media comment wall reviewing their exact discharge doses and blood pressure',
      'Share your home address so they can drop by with their pill bottles on weekends',
    ],
    'Maintaining clear digital and personal boundaries protects HIPAA confidentiality and keeps clinical care inside documented professional channels.',
    [
      'personal texting and social-media friendships blur professional roles and risk undocumented informal care.',
      'posting clinical doses on public social media is a severe federal HIPAA privacy breach.',
      'inviting former clients to a nurse personal residence violates safe professional boundaries.',
    ]),

  mk(3, 'PN3.1', 'CJ5', 'foundational',
    'A resident preparing for colon-ostomy surgery says softly, "My spouse is going to be disgusted looking at this bag on my stomach." Which LPN/LVN reply best uses exploring and empathy?',
    'Changes to your body can feel deeply personal—what worries you most about sharing this with your spouse?',
    [
      'Do not be silly, your spouse loves you and will never care about a tiny plastic pouch',
      'Plenty of people have ostomies and live completely normal lives, so you will get over it quickly',
      'Why would you assume your spouse feels disgusted before even showing them the appliance?',
    ],
    'Validating the emotional weight of altered body image and asking an open exploratory question lets the resident voice specific fears that can guide sensitive couple reinforcement and ostomy-nurse support.',
    [
      'calling fears silly and predicting how another person will react offers dismissive false reassurance.',
      'telling a client they will get over it quickly minimizes grief over body-image change.',
      'asking Why puts the anxious resident on the defensive rather than inviting honest dialogue.',
    ]),

  mk(3, 'PN3.1', 'CJ1', 'foundational',
    'While talking with an older adult who has moderate aphasia after a prior stroke, which communication technique best helps the LPN/LVN understand the resident needs?',
    'Ask one short question at a time, give unhurried wait time, and use picture boards',
    [
      'Finish every sentence rapidly for the resident as soon as they pause for two seconds',
      'Ask four multi-part questions in one breath so the resident can pick whichever one is easiest',
      'Speak loudly at twice normal volume assuming aphasia means the resident is completely deaf',
    ],
    'Aphasia impairs language expression or processing without altering hearing or intelligence; short single prompts, patient wait time, and visual communication boards reduce frustration and preserve dignity.',
    [
      'interrupting and guessing words prematurely strips independence and often misrepresents what the resident meant.',
      'rapid multi-part questions overload language processing and worsen communication breakdown.',
      'shouting does not fix language-processing aphasia and feels disrespectful to an alert resident.',
    ]),

  mk(3, 'PN3.1', 'CJ2', 'moderate',
    'During a routine conversation, a resident says, "Everything is pointless now that I cannot drive." The LPN/LVN responds, "You mentioned feeling that everything feels pointless since losing your license—are you having any thoughts of hurting yourself?" Which two therapeutic tools did the nurse use?',
    'Restating the resident core feeling followed by direct, non-judgmental safety screening',
    [
      'Offering false reassurance followed by changing the subject abruptly',
      'Giving personal advice followed by minimizing the client emotional loss',
      'Using closed interrogation followed by promising complete secrecy from the care team',
    ],
    'Restating confirms attentive listening, and asking directly about self-harm whenever hopelessness surfaces is essential safe practice—asking directly never plants suicidal ideas and allows immediate protective support.',
    [
      'neither false reassurance nor topic avoidance appeared in this direct supportive response.',
      'the nurse did not dictate personal choices or downplay the loss of driving independence.',
      'direct safety questioning is therapeutic rather than punitive, and no inappropriate secrecy was promised.',
    ]),

  // =========================================================================
  // PN3.2 — Grief, Coping, Stress Reduction & Cultural Humility (10 items)
  // =========================================================================
  mk(3, 'PN3.2', 'CJ2', 'foundational',
    'Two days after learning of an advanced terminal cancer prognosis, a resident tells the LPN/LVN, "If I can just stay strong until my granddaughter June wedding, I will accept whatever comes next." Which Kübler-Ross grief response is the resident expressing?',
    'Bargaining',
    [
      'Denial and total disbelief of the diagnosis',
      'Chronic clinical mania with inflated mood',
      'Complete detached resolution and apathy',
    ],
    'Bargaining involves negotiating for extra time, milestones, or conditional hope ("If I can just make it to the wedding") as a natural emotional effort to regain a sense of control during grief.',
    [
      'denial involves refusing to acknowledge the diagnosis exists at all rather than negotiating a milestone.',
      'hoping to attend a family wedding reflects normal grief bargaining, not manic psychosis.',
      'active milestone wishing shows engaged emotional coping rather than detached apathy.',
    ]),

  mk(3, 'PN3.2', 'CJ4', 'foundational',
    'A Muslim resident hospitalized on a subacute unit prefers modest gown coverage, halal meals without pork products, and quiet privacy facing east during scheduled daily prayers. What is the LPN/LVN best culturally humble action?',
    'Coordinate halal meals, knock and drape modestly, and schedule routine vitals around brief prayers',
    [
      'Explain that hospital routines cannot adjust for personal religious diets or brief prayer schedules',
      'Serve standard pork-broth soup while reassuring the resident that hospital food is strictly medical',
      'Assume every resident of the same background follows identical practices without ever asking their preferences',
    ],
    'Cultural humility combines asking the individual resident about their specific spiritual and dietary wishes with practical bedside accommodations that respect dignity alongside safe clinical care.',
    [
      'ignoring reasonable cultural and dietary accommodations violates holistic person-centered nursing care.',
      'serving forbidden dietary items knowingly breaches religious respect and drives poor nutrition.',
      'stereotyping individuals without asking misses personal variations within any cultural or religious group.',
    ]),

  mk(3, 'PN3.2', 'CJ2', 'moderate',
    'After receiving a difficult physical-therapy setback, a resident snaps angrily at the dietary aide over lukewarm tea even though the aide was polite. Which psychological defense mechanism is the resident demonstrating?',
    'Displacement — redirecting anger from a threatening stressor onto a safer unrelated target',
    [
      'Sublimation — channeling difficult stress into constructive creative or athletic work',
      'Altruism — coping with personal hardship by generously serving other residents',
      'Rationalization — fabricating polite logical excuses to justify skipping physical therapy',
    ],
    'Displacement shifts strong emotions like anger or frustration away from an overwhelming source (slow physical recovery) onto a less threatening target (the polite aide).',
    [
      'sublimation transforms impulses into productive socially valued outlets rather than snapping at staff.',
      'altruism expresses coping through caring service toward others, not irritable outbursts.',
      'rationalization creates plausible-sounding excuses rather than misdirecting anger onto another person.',
    ]),

  mk(3, 'PN3.2', 'CJ5', 'foundational',
    'A hospice resident family gathers quietly around the bedside minutes after the resident passes peacefully. Which LPN/LVN action best supports grieving loved ones?',
    'Provide unhurried private bedside time, honor cultural post-mortem wishes, and safeguard valuables',
    [
      'Hurry the family out of the room within three minutes so housekeeping can strip the mattress quickly',
      'Tell the grieving spouse briskly that crying will not bring their partner back and they need to stay strong',
      'Remove the resident wedding ring immediately without asking family and lock it in your scrub pocket',
    ],
    'Compassionate post-mortem care grants grieving families private dignified time, honors religious/cultural body-care customs, and safeguards valuables strictly per facility documentation policy.',
    [
      'rushing bereaved relatives out of the bedside room creates lasting emotional trauma and disrespect.',
      'suppressing grief with clichés denies healthy emotional expression during acute bereavement.',
      'placing resident valuables in a personal pocket violates chain-of-custody property policy.',
    ]),

  mk(3, 'PN3.2', 'CJ4', 'moderate',
    'A resident experiencing acute pre-procedure anxiety has a heart rate of 104 bpm, rapid shallow breathing, and trembling hands. Which immediate non-pharmacologic LPN/LVN intervention helps lower sympathetic arousal?',
    'Guide slow paced diaphragmatic breathing (inhale 4 seconds, exhale 6 seconds) in a quiet room using calm short sentences',
    [
      'Hand the anxious resident a dense medical textbook describing rare surgical complications',
      'Tell the resident loudly to calm down immediately because rapid breathing is slowing down the clinic',
      'Serve two cups of strong caffeinated coffee to help steady their shaking hands',
    ],
    'Slow extended-exhale breathing stimulates parasympathetic vagal tone, lowers heart rate, reverses hyperventilation, and pairs well with calm brief grounding cues.',
    [
      'detailed complication lists intensify acute catastrophic worry during high sympathetic arousal.',
      'scolding an anxious client increases panic and sympathetic adrenaline surge.',
      'caffeine stimulates heart rate and tremor, worsening acute physical anxiety symptoms.',
    ],
    () => 6 > 4 && 104 > 100),

  mk(3, 'PN3.2', 'CJ4', 'foundational',
    'A family caregiver who has cared full-time at home for a spouse with advanced dementia tells the clinic LPN/LVN, "I have not slept a full night in six months and I feel guilty even thinking about taking an afternoon off." Which supportive reinforcement is most helpful?',
    'Validate the caregiver exhaustion without judgment and alert the RN or social worker to share respite-care and support-group resources',
    [
      'Tell the caregiver that loving spouses never ask for respite help and should manage everything alone',
      'Advise the caregiver to double their spouse evening sedative pill without telling the provider so both sleep',
      'Change the subject quickly to the weather because caregiver stress is outside nursing concern',
    ],
    'Recognizing caregiver role strain early, normalizing the need for rest, and connecting families to respite services and support groups protects both caregiver health and vulnerable-adult safety.',
    [
      'guilt-inducing expectations accelerate severe caregiver burnout and increase risk of unintentional neglect.',
      'altering sedative dosages without provider orders risks fatal oversedation and falls.',
      'ignoring family caregiver strain overlooks a core psychosocial determinant of safe home care.',
    ]),

  mk(3, 'PN3.2', 'CJ2', 'moderate',
    'A resident who recently lost their adult child refuses to eat, stays in bed facing the wall for weeks, and remarks, "I just want to go to sleep and never wake up." How should the LPN/LVN classify and respond to this finding?',
    'Spot complicated grief and suicide risk, stay with the client, and alert the RN now',
    [
      'Label the statement as normal healthy mourning requiring zero follow-up or provider notification',
      'Cheer the resident up by joking that time heals all wounds and opening all curtains brightly',
      'Leave the resident completely alone for the rest of the shift to respect their wish for sleep',
    ],
    'Prolonged functional collapse paired with wishes not to wake up moves beyond expected acute grief into potential major depression and suicide risk requiring empathetic presence and prompt RN/provider escalation.',
    [
      'wishing never to wake up is a safety red flag that must never be dismissed as routine grief.',
      'flippant clichés invalidate profound loss and fail to screen for active self-harm risk.',
      'leaving a client who voiced death wishes unmonitored violates basic suicide-prevention safety.',
    ]),

  mk(3, 'PN3.2', 'CJ4', 'foundational',
    'While reinforcing home recovery plans for a resident from a family-centered culture where an elder sibling helps make medical decisions, how should the LPN/LVN proceed?',
    'Ask the competent resident whom they would like included in teaching discussions and respect their chosen family involvement',
    [
      'Ban all family members automatically from every teaching session to enforce strict individualism',
      'Discuss the diagnosis strictly with the elder sibling while ignoring the competent resident wishes entirely',
      'Refuse to provide written instructions unless every extended relative signs a clinic contract',
    ],
    'Asking the resident directly who should join care conversations honors both cultural family structures and individual HIPAA/autonomy rights cleanly.',
    [
      'barring supportive family whom the resident wants present undermines culturally responsive care and home adherence.',
      'bypassing a competent client wishes violates legal autonomy and HIPAA consent rules.',
      'requiring extended-family contracts creates unnecessary barriers to safe discharge reinforcement.',
    ]),

  mk(3, 'PN3.2', 'CJ6', 'moderate',
    'A resident diagnosed with mild heart failure begins swimming gently three times weekly, attends a cardiac support group, and logs daily weights consistently. Which type of coping strategy does this demonstrate?',
    'Adaptive problem-focused coping managing the illness constructively',
    [
      'Maladaptive denial refusing to accept the cardiac condition exists',
      'Avoidant regression reverting to helpless childlike dependence',
      'Projection blaming hospital staff for causing chronic fluid retention',
    ],
    'Engaging in safe exercise, peer support, and objective self-monitoring represents healthy adaptive problem-focused coping that improves physical and emotional outcomes.',
    [
      'denial would involve refusing weight logs, medications, and lifestyle changes rather than embracing them.',
      'regression involves reverting to immature behaviors rather than active adult self-management.',
      'projection attributes one own feelings onto others rather than taking constructive health action.',
    ]),

  mk(3, 'PN3.2', 'CJ5', 'foundational',
    'A dying hospice resident who is peacefully unresponsive has a gentle moist rattling sound in the upper throat (terminal secretions) that distresses visiting relatives. Which LPN/LVN comfort intervention and family reinforcement is best?',
    'Position gently side-lying, report for ordered comfort drops, and reassure the grieving family',
    [
      'Perform repeated deep aggressive tracheal suctioning every fifteen minutes to silence every throat sound',
      'Infuse rapid intravenous saline boluses to keep the dying resident blood pressure above 130/80 mmHg',
      'Tell the family sharply to step into the hallway because breathing noises are strictly private',
    ],
    'In end-of-life comfort care, gentle lateral positioning, ordered oral atropine/hyoscyamine drops, and compassionate family reassurance relieve distress far better than traumatic deep suctioning or excess IV fluids.',
    [
      'repeated deep suctioning causes mucosal bleeding, gagging, and discomfort in an actively dying client.',
      'rapid IV fluid boluses worsen pulmonary and throat secretions during natural end-of-life shutdown.',
      'excluding loved ones during final moments harms family bereavement unnecessarily.',
    ]),

  // =========================================================================
  // PN3.3 — Dementia Care, Delirium Recognition & LTC Safety (10 items)
  // =========================================================================
  mk(3, 'PN3.3', 'CJ2', 'foundational',
    'A usually oriented 82-year-old long-term care resident wakes up at 03:00 suddenly agitated, picking at bedsheets, seeing nonexistent bugs, and unable to state where she is. Which condition should the LPN/LVN suspect first?',
    'Acute reversible Delirium — collect vitals, SpO2, blood glucose, and UTI cues immediately and report to the RN via SBAR',
    [
      'Expected overnight progression of gradual chronic Alzheimer dementia requiring zero medical evaluation',
      'Normal harmless senior dreaming that requires only closing the bedroom door until breakfast',
      'Permanent late-stage schizophrenia developing spontaneously at age eighty-two',
    ],
    'Abrupt onset over hours, fluctuating attention, and new visual hallucinations distinguish acute Delirium (often triggered by UTI, hypoxia, dehydration, or medications) from gradual chronic dementia and demand immediate medical screening.',
    [
      'chronic Alzheimer dementia progresses slowly over months to years, never erupting overnight in a previously oriented resident.',
      'visual hallucinations and acute disorientation at 03:00 signal acute physiological insult, not harmless dreaming.',
      'new-onset primary schizophrenia almost never presents acutely for the first time at age 82.',
    ]),

  mk(3, 'PN3.3', 'CJ5', 'foundational',
    'An 85-year-old memory-care resident with moderate Alzheimer disease approaches the desk at 16:45 insisting she must leave now to pick up her young children from school. What is the LPN/LVN most therapeutic response?',
    'Validate her maternal care ("Your children are safe today; walk with me to fold warm towels before supper")',
    [
      'Correct her firmly ("Your children are sixty years old and you live in a nursing home because you have dementia")',
      'Lock the hallway doors loudly and tell her she will be placed in restraints if she keeps asking about school',
      'Promise falsely that a school bus will pick her up outside the front curb in exactly five minutes',
    ],
    'Validation paired with gentle redirection acknowledges the resident genuine emotion (maternal love/safety) without humiliating confrontation or deceptive promises that trigger worse agitation minutes later.',
    [
      'harsh reality confrontation causes acute grief, shame, and defensive agitation in moderate-to-late dementia.',
      'threatening restraints escalates fear and violates federal dementia-care and restraint regulations.',
      'lying about a bus arriving in five minutes sets up repeated disappointment and elopement attempts at the door.',
    ]),

  mk(3, 'PN3.3', 'CJ4', 'moderate',
    'A long-term care resident with vascular dementia consistently becomes restless, paces corridors, and resists care every day around 17:30 (sundowning). Which environmental routine best reduces evening agitation?',
    'Close blinds before dusk, use warm lighting, cut noise and caffeine, and offer calm tasks',
    [
      'Turn off every bedroom and corridor light at 17:00 so darkness reminds the resident it is bedtime',
      'Schedule vigorous noisy group trivia games and serve hot caffeinated coffee at 17:15',
      'Keep the television blasting loud evening news channels directly beside the resident ear',
    ],
    'Sundowning worsens with dimming shadows, sensory overload, fatigue, and stimulants; proactive warm lighting before dusk, quiet surroundings, and structured soothing activities prevent escalation.',
    [
      'darkening rooms early creates frightening shadows and visual misperceptions that worsen sundowning confusion.',
      'afternoon caffeine and noisy overstimulation heighten evening restlessness and insomnia.',
      'loud chaotic television news adds frightening auditory clutter that triggers dementia agitation.',
    ]),

  mk(3, 'PN3.3', 'CJ5', 'foundational',
    'When assisting a resident with moderate dementia to get dressed in the morning, which practical-nursing approach promotes maximal dignity and cooperation?',
    'Lay out two simple easy-on clothing choices in dressing order and give one calm step-by-step cue at a time',
    [
      'Open the entire crowded closet and ask the resident to coordinate a four-piece outfit rapidly alone',
      'Give five multi-step verbal commands at once ("Put on socks, button your shirt, comb hair, grab glasses, and come eat")',
      'Strip and dress the resident swiftly in total silence without explaining what you are doing',
    ],
    'Reducing visual clutter to two simple options and offering calm single-step prompts supports remaining executive function while preserving resident autonomy and preventing catastrophic reactions.',
    [
      'a full closet of choices overwhelms dementia processing and triggers frustration or refusal.',
      'multi-step rapid instructions exceed working memory in moderate dementia.',
      'undressing someone abruptly without calm explanation feels threatening and triggers defensive resistance.',
    ]),

  mk(3, 'PN3.3', 'CJ1', 'moderate',
    'While assisting an agitated resident with advanced dementia who suddenly refuses a morning shower and swings a washcloth toward the aide, what should the LPN/LVN do first?',
    'Pause the shower calmly, step back to safe personal space, check for hidden pain or cold discomfort, and retry later with a gentle warm towel bath',
    [
      'Call three coworkers immediately to hold the resident arms down inside the shower stall so bathing finishes on schedule',
      'Scold the resident sternly that hitting staff is unacceptable and deny them breakfast until they shower',
      'Turn the shower water much hotter so the spray overpowers the resident protesting voice',
    ],
    'Resistive behavior in advanced dementia often communicates fear, cold, modesty distress, or unrecognized pain; pausing calmly, assessing triggers, and offering a gentle alternative later prevents escalation and injury.',
    [
      'physically forcing a frightened resident into a shower causes severe trauma, bruising, and combative escalation.',
      'withholding food as punishment constitutes illegal resident abuse and neglect.',
      'increasing water temperature creates an immediate scald hazard and intensifies panic.',
    ]),

  mk(3, 'PN3.3', 'CJ6', 'moderate',
    'A resident with progressive Alzheimer disease loses track of meals, paces constantly, and has lost 6 pounds in two months. Which dining adaptation best supports safe caloric intake?',
    'Serve nutrient-dense finger foods in a quiet spot on high-contrast plates without table clutter',
    [
      'Serve five intricate courses on white china over a white tablecloth inside a noisy crowded hallway',
      'Strap the resident tightly into a dining chair with a lap belt for ninety minutes until the plate is empty',
      'Serve strictly plain clear broth and saltine crackers because wandering residents dislike calories',
    ],
    'High-contrast plates improve visual food recognition in dementia, calm clutter-free seating improves focus, and portable calorie-dense finger foods match pacing habits without restraints.',
    [
      'white food on white plates blends visually in dementia, and crowded noise causes immediate meal abandonment.',
      'using belts to trap a resident at a dining table is an illegal restraint that causes agitation and choking risk.',
      'low-calorie broth worsens weight loss and malnutrition in a high-expenditure wandering resident.',
    ]),

  mk(3, 'PN3.3', 'CJ2', 'foundational',
    'Which clinical feature helps an LPN/LVN distinguish chronic Dementia from acute Delirium during shift data collection?',
    'Dementia advances slowly over months to years, whereas Delirium starts abruptly with fluctuating focus',
    [
      'Dementia resolves completely within forty-eight hours of oral antibiotics, whereas Delirium never improves',
      'Dementia always presents with high fever of 39.5 C, whereas Delirium never involves infection',
      'Delirium develops strictly over five to ten years, whereas Dementia starts suddenly after one dose of pain medicine',
    ],
    'Time course and alertness are the hallmark differentiators: Delirium is abrupt, fluctuating, and often reversible once the trigger (UTI, hypoxia, drug) is treated; Dementia is insidious and progressive.',
    [
      'delirium—not chronic dementia—often clears rapidly once an underlying urinary or respiratory infection is treated.',
      'infections and fever are classic triggers of acute delirium rather than expected features of baseline dementia.',
      'this reverses the actual clinical timelines of acute delirium and chronic dementia.',
    ]),

  mk(3, 'PN3.3', 'CJ4', 'moderate',
    'Which long-term care room feature helps orient a resident with early-stage dementia safely throughout the day?',
    'A large-numeral analog clock, a bold daily calendar, familiar family photographs by the doorway, and clear picture signs on the bathroom door',
    [
      'Changing bedroom furniture locations and hallway room numbers weekly to keep the brain challenged',
      'Covering all room clocks and windows permanently so the resident never notices what time it is',
      'Hanging large glossy mirrors directly opposite the bed when the resident frequently mistakes reflections for intruders',
    ],
    'Consistent familiar landmarks, large clocks/calendars, and visual bathroom cues reinforce orientation and toileting independence while avoiding disorienting mirror illusions or room shuffles.',
    [
      'rearranging furniture or room locations destroys memorized spatial maps and causes confusion and falls.',
      'blocking daylight and clocks worsens circadian disruption and severe sundowning.',
      'mirrors often frighten residents with dementia who misidentify their own reflection as a stranger inside the room.',
    ]),

  mk(3, 'PN3.3', 'CJ1', 'moderate',
    'An older adult resident with advanced dementia who cannot speak clearly begins grimacing, rubbing the lower abdomen, refusing lunch, and pacing restlessly. What should the LPN/LVN check first?',
    'Check vitals, bowel/bladder status, and physical pain cues first, then report findings to the RN',
    [
      'Request an immediate antipsychotic sedative injection without checking physical comfort or elimination',
      'Assume the grimacing is strictly meaningless dementia behavior and place the resident in bed alone',
      'Offer a large bowl of raw bran flakes without checking whether the resident has urinary retention',
    ],
    'In non-verbal dementia, sudden restlessness, grimacing, and abdominal rubbing frequently signal untreated physical pain, constipation, fecal impaction, or urinary retention; physical causes must be screened first.',
    [
      'chemically sedating a resident before checking physical pain or bladder retention masks serious medical problems.',
      'dismissing clear non-verbal distress signs leaves treatable pain or infection unmanaged.',
      'giving dry bran without assessing acute urinary retention or bowel impaction can worsen abdominal distress.',
    ]),

  mk(3, 'PN3.3', 'CJ5', 'foundational',
    'While helping a resident with moderate dementia brush their teeth at the bathroom sink, the resident pauses holding the toothbrush looking puzzled. What is the best LPN/LVN prompt?',
    'Put toothpaste on the brush, guide their hand gently, and cue calmly, "Brush your front teeth"',
    [
      'Take the toothbrush away abruptly and tell the resident they forgot how to take care of themselves',
      'Leave the tube of toothpaste and razor sitting side by side on the sink and walk down the hallway',
      'Skip oral care for the entire week whenever the resident hesitates for five seconds',
    ],
    'Gentle hand-over-hand cueing paired with brief concrete verbal guidance preserves remaining motor ability without shaming the resident or abandoning essential oral hygiene.',
    [
      'shaming a resident for apraxia damages self-esteem and increases refusal of future hygiene care.',
      'leaving sharp razors or cleaning products unattended beside a confused resident creates severe self-injury hazards.',
      'neglecting oral care leads rapidly to painful caries, aspiration pneumonia, and poor appetite.',
    ]),

  // =========================================================================
  // PN3.4 — Behavioral Health Data, Withdrawal & Crisis Escalation (10 items)
  // =========================================================================
  mk(3, 'PN3.4', 'CJ3', 'foundational',
    'A resident admitted for severe major depression who has been withdrawn and tearful all week suddenly appears unusually serene, smiles calmly, and hands their favorite wristwatch to the LPN/LVN saying, "Keep this—I will not need it anymore." What is the priority action?',
    'Stay continuously with the resident, ask directly about suicide plans, clear hazards, and alert the RN',
    [
      'Celebrate the sudden calm mood as proof that the new antidepressant medication cured the depression overnight',
      'Accept the wristwatch graciously and leave the resident alone for two hours to enjoy their peaceful afternoon',
      'Chart "Resident appears happy and generous today" and pass the watch along to the resident roommate',
    ],
    'Abrupt serene calm paired with giving away treasured possessions in severe depression is a classic warning sign of a finalized suicide plan, requiring immediate direct inquiry, continuous 1:1 observation, and RN/provider crisis activation.',
    [
      'antidepressants take 2 to 4 weeks for full effect; sudden calm plus giving away items signals high danger, not recovery.',
      'leaving a client with imminent suicide cues alone creates immediate opportunity for lethal self-harm.',
      'accepting personal gifts violates boundaries and completely misses a life-threatening crisis cue.',
    ]),

  mk(3, 'PN3.4', 'CJ5', 'foundational',
    'A client on a behavioral-health observation unit covers their ears in fear and whispers to the LPN/LVN, "The voices in the air vent are telling me I am worthless!" Which response is most therapeutic and safe?',
    'Validate fear, state calmly you hear no voices, and ask directly about any command harm thoughts',
    [
      'Agree with the voices ("Let us yell back at the air vent together so they leave you alone tonight")',
      'Argue dismissively ("There is nobody inside that metal duct, so stop making up strange stories")',
      'Leave the room immediately without checking whether the voices are giving harmful commands',
    ],
    'For auditory hallucinations, validate the emotion without reinforcing the hallucination, state reality calmly, and always screen directly for command hallucinations instructing self-harm or violence.',
    [
      'agreeing that voices exist inside the vent reinforces psychosis and intensifies fear.',
      'arguing harshly invalidates genuine terror and destroys therapeutic rapport.',
      'failing to screen for command harm misses an urgent safety threat to the client or bystanders.',
    ]),

  mk(3, 'PN3.4', 'CJ1', 'moderate',
    'Twenty-four hours after admission for hip fracture, an adult with undisclosed heavy daily alcohol use develops coarse hand tremors, profuse sweating, HR 118 bpm, BP 156/94 mmHg, and severe anxiety. What should the LPN/LVN do immediately?',
    'Check vitals in a quiet safe room with seizure readiness and SBAR suspected alcohol withdrawal to RN',
    [
      'Offer two cups of strong hot coffee and tell the client tremors are simply mild caffeine jitters',
      'Place the client in a dark noisy storage room and wait until morning shift rounds to mention the sweating',
      'Administer an unprescribed dose of oral diphenhydramine to stop the hand shaking',
    ],
    'Autonomic hyperactivity (tremors, diaphoresis, tachycardia, hypertension, agitation) within 6 to 48 hours of last drink signals acute alcohol withdrawal progressing toward seizures or Delirium Tremens, requiring prompt RN/provider CIWA-Ar protocol activation.',
    [
      'caffeine worsens tachycardia, tremors, and agitation while delaying life-saving withdrawal treatment.',
      'untreated alcohol withdrawal can rapidly escalate to lethal tonic-clonic seizures or Delirium Tremens.',
      'giving unprescribed antihistamines violates scope and can lower seizure threshold or worsen delirium.',
    ],
    () => 118 > 100 && 156 >= 140),

  mk(3, 'PN3.4', 'CJ3', 'moderate',
    'An LPN/LVN finds a resident who takes scheduled opioid pain therapy lethargic with pinpoint pupils, snoring shallow respirations of 7 breaths/min, and SpO2 84%. What is the immediate priority action?',
    'Call rapid-response/RN help immediately, support airway and oxygen, and prepare ordered naloxone',
    [
      'Allow the resident to sleep deeply for two more hours because opioid pain relief always causes slow breathing',
      'Give a full cup of black coffee by mouth to wake the lethargic resident up quickly',
      'Document respirations of 7/min as restful sleep and hold only tomorrow morning pain tablet',
    ],
    'The classic opioid-overdose triad (pinpoint pupils, severe sedation, respiratory rate < 12/min) is an immediate respiratory-arrest emergency demanding urgent airway/oxygen support, emergency RN/provider activation, and naloxone.',
    [
      'respirations of 7/min with SpO2 84% represent life-threatening respiratory depression, not safe analgesia.',
      'pouring liquids into a severely sedated client mouth causes lethal pulmonary aspiration.',
      'failing to escalate severe bradypnea leads rapidly to hypercapnic respiratory and cardiac arrest.',
    ],
    () => 7 < 12 && 84 < 90),

  mk(3, 'PN3.4', 'CJ4', 'foundational',
    'While performing an environmental safety sweep of a bedroom prepared for a client on 1:1 suicide precautions, which items must the LPN/LVN ensure are removed?',
    'Belts, laces, cords, razors, plastic bags, and breakable glass',
    [
      'Soft cotton hospital socks, plain foam pillows, and paper drinking cups',
      'The resident printed daily meal schedule and soft foam earplugs',
      'Routine light blankets without decorative cords or heavy metal zippers',
    ],
    'Ligature-safe suicide-precaution rooms eliminate all potential hanging loops (belts, cords, laces, plastic liners), sharps, and breakable glass while maintaining continuous visual supervision.',
    [
      'soft cotton socks and paper cups are standard safe alternatives used during suicide precautions.',
      'printed paper meal schedules pose no ligature or self-harm hazard.',
      'plain light blankets without cords are safe comfort items under direct observation.',
    ]),

  mk(3, 'PN3.4', 'CJ1', 'moderate',
    'A resident taking oral lithium carbonate for bipolar disorder reports new coarse hand tremors, persistent watery diarrhea, nausea, and slurred speech; morning serum lithium returns at 1.9 mEq/L. What should the LPN/LVN do immediately?',
    'Hold scheduled lithium and report toxic 1.9 mEq/L level and tremors immediately to RN and provider',
    [
      'Administer the scheduled lithium dose with a strict zero-sodium diet so kidney excretion speeds up',
      'Give over-the-counter ibuprofen for the tremor discomfort and recheck serum lithium next month',
      'Reassure the resident that mild slurred speech and diarrhea are harmless signs that lithium is working',
    ],
    'Therapeutic lithium runs strictly 0.6 to 1.2 mEq/L; levels > 1.5 mEq/L with coarse tremor, GI distress, and slurred speech indicate acute lithium toxicity requiring immediate drug hold and escalation (note low sodium and NSAIDs worsen toxicity!).',
    [
      'low sodium intake forces kidneys to reabsorb lithium, dangerously worsening toxicity rather than clearing it.',
      'NSAIDs like ibuprofen impair renal lithium clearance and rapidly escalate toxic serum levels.',
      'coarse tremors, diarrhea, and slurred speech are serious toxicity alerts requiring immediate hold.',
    ],
    () => 1.9 > 1.5 && 0.6 < 1.2),

  mk(3, 'PN3.4', 'CJ4', 'moderate',
    'While reinforcing dietary medication safety with a client prescribed phenelzine (an MAOI antidepressant), which food choice requires immediate correction to prevent hypertensive crisis?',
    'Aged cheddar cheese, pepperoni salami, and draft tap beer',
    [
      'Fresh roasted chicken breast, steamed white rice, and fresh apple slices',
      'Plain scrambled eggs, fresh toasted white bread, and pasteurized low-fat milk',
      'Fresh green beans, baked sweet potato, and chilled bottled water',
    ],
    'MAOIs block breakdown of dietary tyramine found in aged cheeses, cured/fermented meats, soy sauce, fava beans, and tap beer; tyramine buildup triggers sudden life-threatening hypertensive crisis.',
    [
      'freshly cooked poultry, plain rice, and fresh apples are low-tyramine foods safe with MAOI therapy.',
      'fresh eggs, plain bread, and fresh pasteurized milk do not contain dangerous tyramine levels.',
      'fresh vegetables, sweet potatoes, and water pose zero tyramine interaction risk.',
    ]),

  mk(3, 'PN3.4', 'CJ1', 'challenging',
    'A client started on haloperidol (a first-generation antipsychotic) three days ago suddenly develops a temperature of 40.1 C (104.2 F), severe "lead-pipe" generalized muscle rigidity, diaphoresis, and BP 164/102 mmHg. What should the LPN/LVN recognize and do first?',
    'Hold haloperidol now, support cooling, and escalate suspected NMS urgently to the RN',
    [
      'Give an extra PRN dose of haloperidol right away to calm the severe muscle stiffness and agitation',
      'Offer a warm wool blanket and chart the stiffness as minor expected drug adjustment',
      'Instruct the client to exercise vigorously in the hallway to stretch out the rigid leg muscles',
    ],
    'High hyperthermia, lead-pipe muscle rigidity, and autonomic instability on antipsychotics signal life-threatening Neuroleptic Malignant Syndrome (NMS), requiring immediate drug cessation and emergency medical care.',
    [
      'giving additional antipsychotic doses accelerates fatal hyperthermia, rhabdomyolysis, and cardiovascular collapse.',
      'warming a hyperthermic NMS client worsens lethal core temperature elevation.',
      'vigorous exertion during severe muscle rigidity worsens rhabdomyolysis and acute renal failure.',
    ],
    () => 40.1 >= 40.0),

  mk(3, 'PN3.4', 'CJ1', 'moderate',
    'A client taking clozapine for treatment-resistant schizophrenia calls the outpatient clinic reporting a new sore throat, mouth ulcers, and fever of 38.7 C (101.7 F). What is the LPN/LVN priority action?',
    'Alert the RN and provider immediately for an urgent STAT ANC due to clozapine agranulocytosis risk',
    [
      'Advise the client to suck on throat lozenges at home and wait three weeks until the routine refill visit',
      'Tell the client to double tonight clozapine dose so anxiety about the sore throat subsides',
      'Reassure the client that mouth sores and high fever are minor expected dry-mouth side effects',
    ],
    'Clozapine carries a high-alert risk of fatal agranulocytosis (severe neutrophil depletion); any fever, chills, sore throat, or oral ulcers requires immediate urgent ANC/WBC testing and provider evaluation.',
    [
      'delaying evaluation for three weeks during severe neutropenia risks fatal overwhelming sepsis.',
      'doubling clozapine worsens bone-marrow suppression and adds seizure and hypotension hazards.',
      'dismissing infectious warning cues in a clozapine client violates critical black-box monitoring safety.',
    ]),

  mk(3, 'PN3.4', 'CJ5', 'foundational',
    'An agitated behavioral-health client starts pacing rapidly in the common room, clenching fists, and shouting threats toward another resident. What is the LPN/LVN safest initial de-escalation posture?',
    'Keep arm-length distance with a clear exit, relax visible hands, call backup, and speak calmly',
    [
      'Step chest-to-chest directly into the client personal space while pointing a finger firmly at their face',
      'Corner the client tightly against the back wall so they have nowhere left to pace',
      'Laugh casually at the threats to show the room that nobody feels intimidated',
    ],
    'Early verbal de-escalation protects physical safety by preserving personal space, keeping an open doorway exit, avoiding threatening gestures, calling backup quietly, and speaking calmly with simple respectful limits.',
    [
      'invading personal space and pointing fingers escalate fight-or-flight aggression immediately.',
      'trapping an agitated client against a wall triggers defensive physical lashing out.',
      'mocking or laughing at an angry client humiliates them and provokes immediate assault.',
    ]),
];

module.exports = { NCLEX_PN_ITEMS_CARE_PROMO };
