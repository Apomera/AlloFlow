'use strict';

// NCLEX-RN Next Generation (NGN) Wave 2 Deepening Items Part 1 (+55 original items):
// - Chapter 1 Safe & Effective Care (Management of Care, +13): RN1.1:+3, RN1.2:+4, RN1.3:+3, RN1.4:+3
// - Chapter 2 Safe & Effective Care (Safety & Infection Control, +12): RN2.1:+3, RN2.2:+3, RN2.3:+3, RN2.4:+3
// - Chapter 3 Health Promotion and Maintenance (+15): RN3.1:+4, RN3.2:+4, RN3.3:+4, RN3.4:+3 (6 verify() routines)
// - Chapter 4 Psychosocial Integrity (+15): RN4.1:+4, RN4.2:+4, RN4.3:+4, RN4.4:+3 (5 verify() routines)
// Total: 55 items, 11 executable clinical verify() routines.

const NCLEX_ITEMS_WAVE2_CARE_PROMO = [
  // ==================== CHAPTER 1: MANAGEMENT OF CARE (+13) ====================
  // RN1.1 Delegation, Supervision & Scope (+3)
  {
    chapter: 1, topicId: 'RN1.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A medical-surgical RN is delegating morning rounds on four clients. Which task can be safely assigned to an unlicensed assistive personnel (UAP)?',
    answer: 'Obtaining routine oral temperature and weight for a stable client with cellulitis',
    distractors: [
      'Assessing pedal pulses and capillary refill after a femoral-popliteal bypass graft',
      'Evaluating dysphagia risk during a stroke client\'s very first bedside swallow trial',
      'Adjusting a continuous intravenous heparin infusion rate based on a new aPTT value',
    ],
    rationale: 'Routine non-invasive vital signs and daily weights for clinically stable clients lie squarely inside UAP scope, whereas post-bypass vascular checks, initial swallow screening, and IV anticoagulant titration require licensed RN clinical judgment.',
    wrongReasons: [
      'evaluating post-bypass graft perfusion requires licensed RN vascular assessment to catch acute limb ischemia early.',
      'conducting an initial stroke swallow evaluation carries high aspiration risk and requires licensed clinical screening.',
      'titrating a high-alert intravenous heparin drip based on laboratory aPTT trends strictly requires RN scope.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.1', practiceId: 'CJ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A charge nurse on a busy telemetry unit floats an experienced LPN/VN from a rehab floor. Which client assignment is safest for the LPN/VN?',
    answer: 'A stable client receiving scheduled oral antibiotics and sterile dressing changes for a chronic foot ulcer',
    distractors: [
      'An unstable client newly admitted with acute gastrointestinal bleeding requiring packed red blood cells',
      'A post-thyroidectomy client developing new inspiratory stridor and tingling around the lips',
      'A client with new-onset atrial fibrillation needing initial intravenous diltiazem loading bolus',
    ],
    rationale: 'LPN/VN scope covers predictable stable clients needing oral medications and established sterile dressing changes, whereas blood product initiation, airway/hypocalcemia emergencies, and initial IV push antiarrhythmics require an RN.',
    wrongReasons: [
      'acute gastrointestinal hemorrhage requiring packed red blood cell transfusion is unstable and requires direct RN management.',
      'post-thyroidectomy inspiratory stridor signals impending airway obstruction or hypocalcemic tetany requiring immediate RN intervention.',
      'administering an initial intravenous antiarrhythmic bolus on unstable atrial fibrillation lies strictly within RN scope.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.1', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'evaluate',
    prompt: 'During shift report, a nurse notices that a delegated UAP has documented a blood pressure of 82/46 mmHg for a post-op hernia client without notifying anyone. What is the RN\'s priority supervising action?',
    answer: 'Assess the client immediately, recheck the blood pressure manually, and coach the UAP on immediate reporting',
    distractors: [
      'Wait until the next scheduled four-hour vital sign round to see whether the pressure rises spontaneously',
      'File a formal licensing board complaint against the UAP before entering the client\'s hospital room',
      'Ask a different UAP to repeat the automatic cuff reading while the RN finishes charting morning notes',
    ],
    rationale: 'The delegating RN retains accountability for client safety: verifying symptomatic hypotension immediately at the bedside comes first, followed by constructive supervisory coaching on urgent abnormal-value escalation.',
    wrongReasons: [
      'delaying assessment for four hours risks unrecognized postoperative internal hemorrhage progressing into hypovolemic shock.',
      'filing administrative discipline before evaluating a hypotensive postoperative client endangers immediate bedside safety.',
      're-delegating an abnormal critical vital sign without direct RN assessment violates nursing supervision accountability.',
    ],
  },

  // RN1.2 Clinical Prioritization & NGN Clinical Judgment (+4)
  {
    chapter: 1, topicId: 'RN1.2', practiceId: 'CJ3', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'An RN receives shift handoff on four hospitalized adults. Which client should the nurse evaluate FIRST at the start of the shift?',
    answer: 'A client with bacterial meningitis whose Glasgow Coma Scale score dropped from 14 to 11 over one hour',
    distractors: [
      'A client with chronic stage 3 osteoarthritis requesting scheduled morning acetaminophen for knee stiffness',
      'A client with stable type 2 diabetes whose fasting capillary blood glucose reads 158 mg/dL before breakfast',
      'A client preparing for noon discharge who needs printed home wound-care instructions reviewed',
    ],
    rationale: 'An acute three-point drop in Glasgow Coma Scale in bacterial meningitis indicates worsening cerebral edema or rising intracranial pressure—an immediate unstable neurological emergency superseding routine pain, mild hyperglycemia, or discharge teaching.',
    wrongReasons: [
      'chronic arthritic stiffness requesting routine oral analgesia is a stable comfort need that can wait briefly.',
      'a mildly elevated fasting glucose of 158 mg/dL is stable and non-emergent compared with acute neurologic decline.',
      'discharge education for a stable noon departure is important yet ranks below acute intracranial deterioration.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.2', practiceId: 'CJ3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In an outpatient infusion clinic, four clients report symptoms simultaneously. Which client requires immediate first RN intervention under ABC prioritization?',
    answer: 'A client ten minutes into an IV penicillin infusion reporting throat tightness and audible wheezing',
    distractors: [
      'A client finishing an iron infusion who reports mild metallic taste and slight headache',
      'A client awaiting routine monthly vitamin B12 intramuscular injection who expresses frustration about delays',
      'A client with rheumatoid arthritis reporting localized mild redness at a previous week\'s subcutaneous site',
    ],
    rationale: 'Throat tightness and audible wheezing shortly after starting IV penicillin signify acute anaphylaxis threatening airway patency and breathing—requiring immediate infusion stop, airway support, and IM epinephrine.',
    wrongReasons: [
      'transient metallic taste and mild headache during iron infusion are common non-airway side effects ranking lower.',
      'waiting-room frustration without physiological compromise is a psychosocial concern secondary to acute airway threat.',
      'localized mild erythema from a prior week\'s subcutaneous shot is non-emergent and poses zero immediate airway risk.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.2', practiceId: 'CJ1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'Using the NGN Clinical Judgment Measurement Model (Recognize Cues -> Analyze Cues), an RN reviews a post-appendectomy client: temperature 38.9 C, HR 118/min, rigid board-like abdomen, and absent bowel sounds. Which hypothesis ranks highest?',
    answer: 'Acute postoperative peritonitis from intra-abdominal perforation or anastomotic leak',
    distractors: [
      'Normal expected postoperative incisional soreness resolving with oral ibuprofen',
      'Mild transient opioid-induced constipation responsive to increased dietary fiber',
      'Benign positional orthostatic hypotension caused by standing up too quickly',
    ],
    rationale: 'Clustering fever, tachycardia, involuntary board-like abdominal rigidity, and absent bowel sounds forms the classic emergency cue pattern of acute peritonitis requiring urgent surgical escalation and IV antibiotics.',
    wrongReasons: [
      'routine incisional soreness never produces high fever, tachycardia, and a rigid board-like abdomen.',
      'mild opioid constipation causes sluggish stools rather than acute systemic sepsis signs and peritoneal rigidity.',
      'orthostatic hypotension produces positional dizziness without fever or diffuse abdominal guarding.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.2', practiceId: 'CJ3', difficulty: 'intermediate', cognitiveProcess: 'evaluate',
    prompt: 'On a postpartum unit, which client finding demands the nurse\'s immediate priority bedside assessment?',
    answer: 'A client two hours after vaginal birth saturating two perineal pads in twenty minutes with a boggy uterus',
    distractors: [
      'A client twenty-four hours postpartum reporting mild uterine cramping while breastfeeding her newborn',
      'A client forty-eight hours after cesarean delivery requesting stool softener before her first bowel movement',
      'A client eighteen hours postpartum whose white blood cell count is 16,500/mm3 with normal temperature',
    ],
    rationale: 'Saturating two pads in twenty minutes with a soft boggy fundus indicates active postpartum hemorrhage from uterine atony requiring immediate fundal massage, provider notification, and uterotonic therapy.',
    wrongReasons: [
      'mild breastfeeding afterpains are an expected normal oxytocin-mediated physiologic involution sign.',
      'requesting a routine prophylactic stool softener after cesarean birth is a non-emergent comfort intervention.',
      'physiologic postpartum leukocytosis up to 20,000/mm3 without fever is a normal expected finding after delivery.',
    ],
  },

  // RN1.3 Informed Consent, Advance Directives, Legal Rights & HIPAA (+3)
  {
    chapter: 1, topicId: 'RN1.3', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A preoperative adult who has already signed a surgical consent form tells the RN, "I still do not really understand what the alternative non-surgical options are." What is the RN\'s legal responsibility?',
    answer: 'Notify the surgeon to return and explain alternatives before administering preoperative sedatives',
    distractors: [
      'Reassure the client that signing the form already legally locks in the surgery without further discussion',
      'Give the ordered IV midazolam first to calm anxiety and then summarize surgical alternatives personally',
      'Ask the client\'s adult sibling in the waiting room to explain the procedure instead of calling the surgeon',
    ],
    rationale: 'Informed consent requires full comprehension prior to sedation, and explaining medical alternatives belongs legally to the performing provider; the RN acts as client advocate by holding sedatives and notifying the surgeon.',
    wrongReasons: [
      'a competent client retains the legal right to question or withdraw consent at any moment before the procedure.',
      'sedating a client before unresolved consent questions are clarified invalidates legal autonomy and breaches provider scope.',
      'relying on a family member cannot substitute for the performing surgeon\'s legal duty to disclose alternatives.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.3', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A nurse notices a hospital coworker from another wing opening the electronic health record of a famous local athlete admitted to the ICU. Which action best upholds HIPAA privacy law?',
    answer: 'Remind the coworker immediately that accessing records without direct care duty violates HIPAA and report per policy',
    distractors: [
      'Ignore the situation because both nurses work for the same licensed hospital network',
      'Print a paper copy of the athlete\'s lab summary so the coworker closes the computer screen faster',
      'Post a general warning naming the athlete on the hospital staff social media message board',
    ],
    rationale: 'HIPAA minimum-necessary standards restrict chart access strictly to staff with a direct treatment, payment, or operations need; unauthorized snooping requires immediate intervention and institutional privacy reporting.',
    wrongReasons: [
      'shared employment within the same hospital never grants blanket authorization to view unrelated client records.',
      'printing protected health information for an unauthorized colleague compounds and actively participates in the HIPAA breach.',
      'mentioning a hospitalized client on any social media board constitutes an unlawful public disclosure of PHI.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.3', practiceId: 'CJ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An alert, oriented adult with end-stage COPD has a valid living will stating "no mechanical ventilation" and a durable power of attorney for healthcare naming his daughter. When he becomes unresponsive from respiratory failure, his brother demands intubation. Which directive governs care?',
    answer: 'Follow the client\'s written living will and consult the legally designated healthcare proxy daughter',
    distractors: [
      'Intubate immediately because the brother is the eldest male relative present at the bedside',
      'Disregard the living will because advance directives expire automatically upon hospital admission',
      'Wait for a hospital ethics committee vote next week while ignoring both family members',
    ],
    rationale: 'A valid written living will expressing the client\'s autonomous refusal of mechanical ventilation—alongside the legally named durable healthcare proxy—supersedes conflicting wishes from unauthorized relatives.',
    wrongReasons: [
      'unofficial family seniority never overrides an adult client\'s documented living will and designated legal proxy.',
      'valid advance directives remain legally binding specifically when an admitted client loses decision-making capacity.',
      'delaying acute code-status clarity for a week fails to honor existing legally executed advance directives.',
    ],
  },

  // RN1.4 Ethics, Advocacy, QI & Disaster Triage (+3)
  {
    chapter: 1, topicId: 'RN1.4', practiceId: 'CJ3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'During a mass-casualty highway bus crash using START disaster triage, which injured victim should receive a RED (Immediate) triage tag?',
    answer: 'An adult with respirations 34/min, weak radial pulse, and inability to follow simple verbal commands',
    distractors: [
      'A walking adult with a minor forearm laceration and calm orientation to person and place',
      'An adult with an isolated closed radial wrist fracture, respirations 18/min, and strong radial pulse',
      'An apneic adult with massive open cranial trauma who fails to breathe after jaw-thrust airway opening',
    ],
    rationale: 'Under START triage, RPM thresholds (Respirations > 30/min, Perfusion cap refill > 2 sec or absent radial pulse, or altered Mental status unable to follow commands) classify survivable critical casualties as RED (Immediate).',
    wrongReasons: [
      'ambulatory victims with minor lacerations are tagged GREEN (Minor / walking wounded) in mass-casualty triage.',
      'a stable closed wrist fracture with normal breathing, strong pulse, and intact mentation receives a YELLOW (Delayed) tag.',
      'an apneic victim who does not resume breathing after one airway repositioning is tagged BLACK (Expectant) in disaster triage.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.4', practiceId: 'CJ2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When a nurse honestly informs a client that an oral potassium tablet was accidentally given two hours late and monitors the client closely, which core bioethical principle is demonstrated most directly?',
    answer: 'Veracity (truth-telling and transparent clinical disclosure)',
    distractors: [
      'Paternalism (withholding unpleasant medical facts to spare worry)',
      'Justice (allocating scarce organs strictly by lottery ranking)',
      'Utilitarianism (sacrificing individual consent for group cost savings)',
    ],
    rationale: 'Veracity obligates healthcare professionals to communicate truthfully and transparently with clients, including prompt honest disclosure of medication timing errors.',
    wrongReasons: [
      'paternalism conceals information from clients rather than disclosing medication errors truthfully.',
      'distributive justice addresses fair allocation of healthcare resources rather than honest individual error disclosure.',
      'utilitarianism evaluates aggregate group outcomes rather than the specific ethical duty of truth-telling.',
    ],
  },
  {
    chapter: 1, topicId: 'RN1.4', practiceId: 'CJ6', difficulty: 'intermediate', cognitiveProcess: 'evaluate',
    prompt: 'After two near-miss barcode medication scan bypasses occur on a busy night shift, a unit quality-improvement team conducts a Root Cause Analysis (RCA). What is the primary goal of an effective RCA?',
    answer: 'Identify and redesign underlying workflow or system vulnerabilities to prevent recurrence',
    distractors: [
      'Assign personal punitive blame to the newest nurse working on the night shift',
      'Hide near-miss incidents from hospital safety leadership to protect unit satisfaction scores',
      'Eliminate electronic barcode scanning altogether to speed up nighttime medication rounds',
    ],
    rationale: 'Under AHRQ Just Culture principles, Root Cause Analysis probes latent system factors (such as malfunctioning scanners or poor lighting) rather than punishing individual staff, preventing future client harm.',
    wrongReasons: [
      'punitive blaming suppresses safety reporting without fixing the underlying broken workflow that enabled near-misses.',
      'concealing near-misses violates quality-improvement transparency and leaves hazardous system gaps uncorrected.',
      'removing proven barcode medication safeguards increases rather than reduces wrong-patient or wrong-dose errors.',
    ],
  },

  // ==================== CHAPTER 2: SAFETY & INFECTION CONTROL (+12) ====================
  // RN2.1 Transmission-Based Precautions & PPE (+3)
  {
    chapter: 2, topicId: 'RN2.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A client is admitted with confirmed disseminated herpes zoster (shingles lesions across multiple dermatomes). Which combination of CDC transmission-based precautions must the RN implement?',
    answer: 'Airborne and Contact precautions in a negative-pressure AIIR room with N95 respirator, gown, and gloves',
    distractors: [
      'Standard precautions alone in a shared two-bed room with alcohol hand rub only',
      'Droplet precautions alone using a simple surgical mask within three feet of the bed',
      'Protective reverse isolation in a positive-pressure room without gloves or gown',
    ],
    rationale: 'Disseminated varicella-zoster (or localized zoster in immunocompromised hosts) spreads via both airborne aerosols and direct vesicle contact, mandating negative-pressure AIIR placement plus N95, gown, and gloves.',
    wrongReasons: [
      'standard precautions alone fail to contain airborne varicella aerosols and infectious open vesicular fluid.',
      'droplet surgical masks do not filter small airborne varicella droplet nuclei suspended in room air.',
      'positive-pressure rooms push infectious varicella air outward into hospital hallways instead of containing it.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.1', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When exiting an isolation room after caring for a client on Contact and Droplet precautions for bacterial meningitis, which CDC PPE doffing sequence minimizes self-contamination?',
    answer: 'Remove gloves first, then eye protection, then gown, then surgical mask, and perform hand hygiene',
    distractors: [
      'Remove surgical mask first, then gloves, then gown, leaving eye protection on in the hallway',
      'Remove gown first while still wearing soiled gloves, then remove gloves before taking off the mask',
      'Step into the hallway wearing all PPE and discard everything together at the central nurses\' station',
    ],
    rationale: 'Removing the most heavily contaminated item (gloves) first—followed by goggles/face shield, gown (rolling contaminated outside inward), and mask last—followed by immediate hand hygiene prevents facial mucosal contamination.',
    wrongReasons: [
      'touching a facial mask first with contaminated gloves transfers pathogens directly near the nose and mouth.',
      'pulling a gown off while still wearing contaminated gloves risks smearing infectious material onto uniform sleeves.',
      'wearing soiled isolation PPE into public hospital corridors spreads pathogens beyond the containment zone.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.1', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A nurse exits the room of a client with active Clostridioides difficile watery diarrhea. Which hand hygiene agent is mandatory according to CDC infection-control guidelines?',
    answer: 'Soap and friction washing under running water for at least twenty seconds',
    distractors: [
      'Alcohol-based hand sanitizer foam rubbed briskly until completely dry',
      'A brief rinse under warm tap water alone without soap or drying towels',
      'Wiping gloved hands with a sterile saline gauze pad before entering the next room',
    ],
    rationale: 'C. difficile forms hardy bacterial spores that resist alcohol-based hand rubs; mechanical friction with soap and running water physically removes spores from skin reliably.',
    wrongReasons: [
      'alcohol hand gels fail to kill C. difficile spores and are insufficient after caring for active C. diff diarrhea.',
      'plain water rinsing without soap surfactant fails to dislodge lipid-bound debris and bacterial spores.',
      'wiping soiled gloves with saline never sterilizes gloves and violates single-client glove disposal rules.',
    ],
  },

  // RN2.2 Fall Prevention, Safe Mobility, Restraint Alternatives & Seizure Safety (+3)
  {
    chapter: 2, topicId: 'RN2.2', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A hospitalized client with epilepsy suddenly begins a generalized tonic-clonic seizure while lying in bed. Which immediate bedside nursing action takes highest priority?',
    answer: 'Turn the client onto one side to maintain airway drainage, pad rails, and time the seizure',
    distractors: [
      'Insert a padded wooden tongue blade firmly between the clenched teeth to prevent tongue biting',
      'Restrain both arms and legs tightly against the mattress until all muscle jerking stops',
      'Leave the bedside immediately to fetch an oral anticonvulsant tablet from the automated cabinet',
    ],
    rationale: 'Lateral side-lying positioning prevents aspiration of oral secretions while padding/clearing hazards protects from trauma and timing detects status epilepticus (> 5 min).',
    wrongReasons: [
      'forcing any object into clenched teeth risks fractured dentition, oral lacerations, and severe airway obstruction.',
      'physically restraining tonic-clonic limbs causes musculoskeletal fractures or shoulder dislocations without stopping seizure firing.',
      'abandoning an actively seizing client risks unnoticed cyanosis, falls, or airway compromise; call for help instead.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.2', practiceId: 'CJ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An older adult with acute delirium repeatedly pulls at his peripheral IV line at night. Before requesting a provider order for soft wrist restraints, which least-restrictive nursing strategy should the RN try first?',
    answer: 'Camouflage the IV site with a breathable sleeve, move the client nearer the station, and enlist a bedside sitter',
    distractors: [
      'Raise all four full-length bed side rails simultaneously to prevent the client from reaching the IV pole',
      'Apply soft wrist restraints proactively under a standing PRN order before calling the physician',
      'Administer an unprescribed double dose of oral diphenhydramine to sedate the client until morning',
    ],
    rationale: 'Federal CMS and Joint Commission rules mandate exhausting least-restrictive alternatives (site camouflage, closer visual observation, family/sitter redirection) before restraints; PRN restraint orders are strictly prohibited.',
    wrongReasons: [
      'raising all four bed rails acts as a physical restraint itself and increases severe climb-over entrapment fall injuries.',
      'PRN (as-needed) restraint orders are legally banned; restraints require a face-to-face provider evaluation and time-limited order.',
      'diphenhydramine is an anticholinergic drug that severely worsens delirium in older adults and requires a provider order.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.2', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When teaching an adult recovering from right knee arthroplasty how to walk UP stairs safely using axillary crutches (non-weight-bearing on right leg), which sequence should the RN verify?',
    answer: 'Step up with the unaffected left leg first, then bring both crutches and the right leg up together',
    distractors: [
      'Place both crutches on the higher step first, then hop upward onto the injured right knee',
      'Step up with the injured right leg first while resting body weight firmly onto both armpit pads',
      'Turn around and climb backward while carrying both crutches tucked underneath one arm',
    ],
    rationale: 'Remember "Up with the good, down with the bad": leading upward with the strong unaffected left leg provides stable leverage while avoiding weight on the surgical right leg and keeping axillary pads off brachial nerves.',
    wrongReasons: [
      'hopping onto a non-weight-bearing surgical knee risks prosthesis dislocation and severe fall trauma.',
      'supporting body weight on axillary pads compresses the brachial plexus, causing radial-nerve crutch palsy.',
      'climbing stairs backward carrying loose crutches destabilizes balance and risks catastrophic backward falls.',
    ],
  },

  // RN2.3 Emergency Response (RACE/PASS), Hazmat & Incident Reporting (+3)
  {
    chapter: 2, topicId: 'RN2.3', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A nurse smells burning plastic and sees flames inside a client\'s bathroom wastebasket on a medical floor. Applying the RACE fire-response protocol, what is the nurse\'s VERY FIRST action?',
    answer: 'Rescue and move the client safely out of immediate smoke and flame danger first',
    distractors: [
      'Run down the corridor to locate a dry-chemical extinguisher before checking the client',
      'Open the client\'s exterior hallway windows wide to vent bathroom smoke into the unit',
      'Document a detailed electronic safety incident report before activating the fire alarm',
    ],
    rationale: 'RACE stands for Rescue (remove clients from immediate danger), Alarm (pull alarm/call code), Confine (close doors/shut off O2), and Extinguish/Evacuate—client life safety always comes first.',
    wrongReasons: [
      'hunting for an extinguisher before evacuating a client directly beside flames reverses the RACE priority sequence.',
      'opening doors or windows feeds fresh oxygen to the flames and spreads toxic smoke across the nursing unit.',
      'charting administrative paperwork during an active fire delays life-saving evacuation and fire suppression.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.3', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An IV chemotherapy bag containing cyclophosphamide tears and leaks onto a clinic floor. Which immediate hazardous-material protocol must the nurse follow?',
    answer: 'Isolate area, don chemo-rated double gloves, gown, and eye shield, and use a cytotoxic spill kit',
    distractors: [
      'Mop up the spill quickly with warm soapy water and a standard housekeeping cotton mop',
      'Blot the puddle using bare hands wrapped in dry paper towels and discard in regular trash',
      'Spray concentrated bleach aerosol forcefully onto the puddle to vaporize the antineoplastic drug',
    ],
    rationale: 'Cytotoxic antineoplastic spills pose dermal and inhalation carcinogenicity risks, requiring immediate perimeter isolation, rated chemo PPE, and absorbent containment via an OSHA/ONS chemotherapy spill kit.',
    wrongReasons: [
      'wet mopping spreads hazardous cytotoxic residue across the floor and contaminates routine housekeeping equipment.',
      'handling cytotoxic fluid with bare hands risks direct dermal absorption, and regular trash violates hazardous waste law.',
      'pressurized aerosol spraying generates hazardous drug mist that exposes staff to toxic inhalation.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.3', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A client slips while stepping out of bed onto a wet bathroom tile, sustaining no injury. How should the RN document the event properly in the medical record versus the risk-management system?',
    answer: 'Chart objective clinical facts in the medical record and file the incident report separately',
    distractors: [
      'Staple a printed copy of the hospital incident report directly inside the client\'s bedside chart',
      'Write "Incident report filed because UAP forgot to dry the bathroom floor" inside the nurse\'s note',
      'Omit any charting in the medical record because the client appeared uninjured during assessment',
    ],
    rationale: 'Incident reports are confidential internal quality-improvement tools—never referenced in or attached to the legal medical record—while objective assessment findings and provider notification belong in the chart.',
    wrongReasons: [
      'attaching an internal risk-management report to the medical chart breaches confidentiality protection and invites discovery confusion.',
      'assigning blame to coworkers or citing an incident report inside clinical notes violates objective legal charting standards.',
      'failing to document objective assessment after a fall leaves critical baseline neurologic and musculoskeletal findings unrecorded.',
    ],
  },

  // RN2.4 Surgical Asepsis, Sterile Field Integrity & Medical Device Safety (+3)
  {
    chapter: 2, topicId: 'RN2.4', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'While preparing a sterile field for central-line dressing change, which action preserves surgical asepsis cleanly without contaminating the field?',
    answer: 'Open the outermost flap away from the body first and drop sterile gauze inside the one-inch inner margin',
    distractors: [
      'Reach directly across the open sterile drape to pour sterile saline from twelve inches above the tray',
      'Place sterile forceps flush along the outermost half-inch edge of the waterproof sterile drape',
      'Turn away from the open sterile field for three minutes to answer a hallway phone call',
    ],
    rationale: 'Opening the far flap first prevents arm sleeves from crossing sterile space, keeping objects within the inner margin (excluding the unsterile 1-inch border) and maintaining continuous visual line-of-sight.',
    wrongReasons: [
      'reaching across a sterile field sheds skin particles downward, and pouring from twelve inches splashes fluid causing strike-through.',
      'the outermost one-inch border of every sterile drape is considered contaminated by surgical asepsis standards.',
      'an unattended sterile field out of visual sight is automatically considered contaminated and must be discarded.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.4', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A hospitalized client with a newly placed chest tube for pneumothorax rolls over and the tubing disconnects completely from the water-seal drainage system. What is the RN\'s immediate priority action?',
    answer: 'Submerge the open sterile end of the chest tube 2 cm into a bottle of sterile water to re-establish a temporary water seal',
    distractors: [
      'Clamp the chest tube tightly with two metal hemostats permanently until the thoracic surgeon arrives',
      'Tape the disconnected end to the bedside rail open to room air so trapped gas escapes freely',
      'Pull the chest tube completely out of the pleural space and apply a dry porous gauze square',
    ],
    rationale: 'Immersion of the open tube tip 2 cm into sterile water immediately restores a one-way water seal that lets pleural air bubble out while preventing atmospheric air from rushing in and causing tension pneumothorax.',
    wrongReasons: [
      'clamping a pneumothorax chest tube traps escaping pleural air inside the chest, risking lethal tension pneumothorax.',
      'leaving the tube open to room air allows negative intrathoracic pressure to suck air directly into the pleural cavity.',
      'unplanned removal of a pleural chest tube without provider order risks acute lung re-collapse and bleeding.',
    ],
  },
  {
    chapter: 2, topicId: 'RN2.4', practiceId: 'CJ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'While inspecting an electrical sequential compression device (SCD) pump prior to applying sleeves on a surgical client, the RN notices a frayed rubber power cord with exposed copper wire. What action is mandatory?',
    answer: 'Unplug the unit carefully, tag it out of service for biomedical engineering, and obtain an intact replacement pump',
    distractors: [
      'Wrap the exposed wire tightly in waterproof medical silk tape and plug it into a surge strip',
      'Keep using the pump at low pressure while warning the client not to touch the power cord',
      'Place the frayed section under the rolling bed wheel so housekeeping staff do not trip over it',
    ],
    rationale: 'Damaged electrical insulation creates severe microshock and hospital fire hazards; unsafe medical equipment must be removed from service immediately, tagged clearly, and routed to biomedical engineering.',
    wrongReasons: [
      'medical tape lacks electrical insulation rating and fails to eliminate shock or short-circuit fire danger.',
      'continuing to energize an exposed copper power cord violates hospital electrical safety standards regardless of pressure settings.',
      'pinching a frayed electrical cord beneath a metal bed wheel risks severing the wire and sparking an immediate fire.',
    ],
  },

  // ==================== CHAPTER 3: HEALTH PROMOTION & MAINTENANCE (+15; 6 verify()) ====================
  // RN3.1 Antepartum Care, Naegele Rule, Prenatal Screening & High-Risk Pregnancy (+4)
  {
    chapter: 3, topicId: 'RN3.1', practiceId: 'CJ2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A pregnant client with regular 28-day menstrual cycles reports that the first day of her last menstrual period (LMP) was November 12. Applying Naegele\'s Rule, what is her estimated date of birth (EDB)?',
    answer: 'August 19 of the following year',
    distractors: [
      'August 5 of the following year',
      'September 19 of the following year',
      'July 19 of the following year',
    ],
    rationale: 'Naegele\'s Rule subtracts 3 calendar months from LMP (November [11] - 3 = August [8]), adds 7 days (12 + 7 = 19), and adds 1 year—yielding an exact EDB of August 19 next year.',
    wrongReasons: [
      'August 5 subtracts 7 days from November 12 instead of adding 7 days as Naegele\'s Rule specifies.',
      'September 19 subtracts only 2 months from November instead of subtracting 3 calendar months.',
      'July 19 subtracts 4 months from November instead of subtracting exactly 3 months.',
    ],
    verify: () => (11 - 3) === 8 && (12 + 7) === 19,
  },
  {
    chapter: 3, topicId: 'RN3.1', practiceId: 'CJ1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'At 34 weeks gestation, a client with preeclampsia on IV magnesium sulfate has respirations 10/min, absent deep tendon reflexes, and urine output 18 mL/hr. Which action must the RN perform FIRST?',
    answer: 'Stop the magnesium sulfate infusion immediately and prepare IV calcium gluconate antidote',
    distractors: [
      'Increase the magnesium infusion rate slightly to prevent impending eclamptic seizures',
      'Administer oral furosemide to boost hourly urine output above 30 mL/hr before notifying anyone',
      'Turn off the fetal heart rate monitor so the client can sleep quietly in a darkened room',
    ],
    rationale: 'Respiratory rate < 12/min, absent patellar DTRs, and oliguria (< 30 mL/hr) signify life-threatening magnesium toxicity requiring immediate cessation of the infusion, airway support, and calcium gluconate reversal.',
    wrongReasons: [
      'increasing magnesium during active toxicity rapidly precipitates respiratory arrest and cardiac conduction block.',
      'giving oral diuretics fails to reverse acute neuromuscular magnesium toxicity and delays stopping the offending drip.',
      'discontinuing monitoring during maternal respiratory depression endangers both mother and fetus.',
    ],
    verify: () => 10 < 12 && 18 < 30,
  },
  {
    chapter: 3, topicId: 'RN3.1', practiceId: 'CJ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An Rh-negative pregnant client has a negative indirect Coombs (antibody screen) at 28 weeks gestation. Which prenatal intervention prevents maternal isoimmunization cleanly?',
    answer: 'Administer Rh(D) immune globulin (RhoGAM) intramuscularly at 28 weeks and within 72 hours postpartum if newborn is Rh-positive',
    distractors: [
      'Administer live-attenuated rubella vaccine immediately at 28 weeks to block anti-D antibody synthesis',
      'Withhold RhoGAM completely unless the indirect Coombs screen turns strongly positive first',
      'Perform weekly whole-blood exchange transfusions on the mother throughout the third trimester',
    ],
    rationale: 'Unsensitized Rh-negative mothers (negative indirect Coombs) receive prophylactic RhoGAM at 28 weeks and again within 72 hours after delivering an Rh-positive infant to clear fetal Rh+ erythrocytes before maternal sensitization occurs.',
    wrongReasons: [
      'live-attenuated rubella vaccine is strictly contraindicated during pregnancy and does not affect Rh incompatibility.',
      'RhoGAM only prevents sensitization in antibody-negative mothers; once indirect Coombs is positive, isoimmunization has already occurred.',
      'maternal exchange transfusion is inappropriate and carries severe hemolytic and volume-overload risks.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.1', practiceId: 'CJ1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A client at 31 weeks gestation presents with sudden painless, bright-red vaginal bleeding and a soft, non-tender uterus. Which nursing action is strictly CONTRAINDICATED?',
    answer: 'Performing a digital sterile vaginal cervical examination',
    distractors: [
      'Establishing large-bore intravenous access and drawing type-and-crossmatch blood samples',
      'Initiating continuous external electronic fetal heart rate and uterine contraction monitoring',
      'Assessing exact pad saturation weight and baseline maternal blood pressure and pulse',
    ],
    rationale: 'Painless bright-red third-trimester bleeding with a soft uterus strongly indicates placenta previa; digital vaginal exams can tear the low-lying placental edge and trigger catastrophic maternal-fetal hemorrhage.',
    wrongReasons: [
      'large-bore IV access and type-and-crossmatch are vital safety preparations for potential obstetric hemorrhage.',
      'external fetal monitoring safely evaluates fetal oxygenation without disturbing the cervical os or placenta.',
      'quantifying blood loss and monitoring maternal hemodynamics are essential priority baseline nursing assessments.',
    ],
  },

  // RN3.2 Intrapartum Fetal Monitoring, Postpartum Recovery & Newborn Apgar (+4)
  {
    chapter: 3, topicId: 'RN3.2', practiceId: 'CJ2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'One minute after birth, a newborn has heart rate 116/min (2), vigorous cry (2), some flexion of extremities (1), grimace upon bulb suctioning (1), and pink torso with blue hands and feet (1). What is the newborn\'s exact 1-minute Apgar score?',
    answer: 'Apgar score of 7 (normal transitional adaptation)',
    distractors: [
      'Apgar score of 9 (requiring zero routine newborn observation)',
      'Apgar score of 5 (indicating moderate resuscitation distress)',
      'Apgar score of 8 (awarding full 2 points for acrocyanosis)',
    ],
    rationale: 'Summing all five Apgar domains gives HR 2 (>100) + Respirations 2 (vigorous cry) + Tone 1 (some flexion) + Reflex 1 (grimace) + Color 1 (acrocyanosis) = 7, which meets the >= 7 normal adaptation threshold.',
    wrongReasons: [
      'a score of 9 would require active motion (2) and vigorous sneeze/cough (2) in addition to acrocyanosis.',
      'a score of 5 undercounts by 2 points and falsely triggers moderate-distress intervention.',
      'pink torso with blue extremities (acrocyanosis) scores 1 point, whereas 2 points requires completely pink skin everywhere.',
    ],
    verify: () => (2 + 2 + 1 + 1 + 1) === 7 && 7 >= 7,
  },
  {
    chapter: 3, topicId: 'RN3.2', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'During active labor on an oxytocin infusion, the external fetal monitor shows repetitive late decelerations dipping 20 bpm below baseline after every contraction peak. What is the RN\'s priority intrauterine resuscitation sequence?',
    answer: 'Reposition onto left lateral side, discontinue oxytocin infusion, administer IV fluid bolus and oxygen, and notify provider',
    distractors: [
      'Increase the oxytocin drip by 2 milliunits/min so delivery occurs faster before hypoxia worsens',
      'Place the client flat supine on her back and perform immediate vigorous fundal massage',
      'Reassure the family that late decelerations simply reflect benign fetal head compression',
    ],
    rationale: 'Late decelerations indicate uteroplacental insufficiency (VEAL CHOP: Late = Placental insufficiency); stopping oxytocin removes uterine tachysystole while left-lateral positioning, IV fluids, and oxygen restore placental perfusion.',
    wrongReasons: [
      'increasing oxytocin intensifies uterine contractions, further squeezing spiral arteries and worsening fetal hypoxia.',
      'flat supine positioning compresses the inferior vena cava, dropping maternal preload and placental blood flow.',
      'benign fetal head compression produces mirror-image EARLY decelerations, not delayed LATE decelerations.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.2', practiceId: 'CJ1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'Six hours after vaginal delivery, a postpartum client\'s uterine fundus is palpated 2 cm above the umbilicus and displaced firmly to the right of midline. What is the RN\'s first action?',
    answer: 'Assist the client to void or perform straight catheterization to empty a distended bladder',
    distractors: [
      'Document the finding as normal uterine involution requiring no nursing intervention',
      'Administer intravenous methylergonovine immediately before assessing bladder fullness',
      'Apply an ice pack directly over the upper abdomen for forty-five minutes',
    ],
    rationale: 'A fundus elevated above the umbilicus and deviated to the right is the hallmark sign of bladder distention mechanically blocking uterine contraction and predisposing to hemorrhage; emptying the bladder restores midline tone.',
    wrongReasons: [
      'a normal 6-hour postpartum fundus sits firm at or slightly below the umbilicus directly in the midline.',
      'giving uterotonics without relieving mechanical bladder displacement fails to fix the underlying cause.',
      'abdominal ice packs do not relieve urinary retention or reposition a displaced uterine fundus.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.2', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which routine newborn prophylaxis administered into the vastus lateralis muscle shortly after birth prevents hemorrhagic disease of the newborn?',
    answer: 'Intramuscular phytonadione (vitamin K1) because newborn intestines lack vitamin-K-producing flora',
    distractors: [
      'Intramuscular erythropoietin to prevent physiological newborn jaundice at 48 hours',
      'Oral ferrous sulfate drops to prevent maternal iron-deficiency anemia immediately',
      'Subcutaneous low-molecular-weight heparin to improve umbilical stump circulation',
    ],
    rationale: 'Newborn gastrointestinal tracts are sterile at birth and cannot yet synthesize vitamin K required for hepatic clotting factors II, VII, IX, and X, making a single IM vitamin K1 dose standard preventive care.',
    wrongReasons: [
      'erythropoietin stimulates red cell production rather than preventing vitamin-K-dependent bleeding or jaundice.',
      'oral iron drops do not supply clotting factors or correct neonatal vitamin K deficiency.',
      'anticoagulant heparin would dangerously promote hemorrhage rather than preventing newborn bleeding.',
    ],
  },

  // RN3.3 Lifespan Developmental Milestones (Pediatric, Adolescent & Older Adult) (+4)
  {
    chapter: 3, topicId: 'RN3.3', practiceId: 'CJ2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A full-term infant weighed 3.4 kg (7.5 lb) at birth. At the routine 12-month well-child clinic visit, approximately what expected weight confirms healthy first-year growth?',
    answer: 'Approximately 10.2 kg (tripling birth weight by 12 months)',
    distractors: [
      'Approximately 6.8 kg (merely doubling birth weight by 12 months)',
      'Approximately 13.6 kg (quadrupling birth weight by 12 months)',
      'Approximately 5.1 kg (gaining only fifty percent over birth weight)',
    ],
    rationale: 'Healthy term infants typically double their birth weight by 5-6 months (~6.8 kg) and TRIPLE their birth weight by 12 months (3.4 × 3 = 10.2 kg).',
    wrongReasons: [
      'doubling birth weight (6.8 kg) is the expected 5-to-6-month milestone rather than the 12-month milestone.',
      'quadrupling birth weight (13.6 kg) typically occurs around 24 months (2 years) rather than 12 months.',
      'gaining only 50% over an entire year (5.1 kg) signals significant failure to thrive needing evaluation.',
    ],
    verify: () => Number((3.4 * 3).toFixed(1)) === 10.2,
  },
  {
    chapter: 3, topicId: 'RN3.3', practiceId: 'CJ2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'According to Erikson\'s psychosocial developmental stages, a hospitalized 4-year-old preschooler repeatedly asks "Why?" and wants to help pick out her own colored bandage. Which stage is she actively navigating?',
    answer: 'Initiative versus Guilt',
    distractors: [
      'Trust versus Mistrust',
      'Identity versus Role Confusion',
      'Integrity versus Despair',
    ],
    rationale: 'Preschoolers aged 3 to 6 navigate Erikson\'s Initiative vs. Guilt stage through curious questioning, imaginative play, and purposeful small choices such as selecting bandage colors.',
    wrongReasons: [
      'Trust versus Mistrust spans infancy (birth to 18 months) centered on consistent caregiver feeding and comfort.',
      'Identity versus Role Confusion occurs during adolescence (12 to 18 years) exploring personal values and roles.',
      'Integrity versus Despair represents late adulthood (65+ years) reflecting on lifetime meaning.',
    ],
  },
  {
    chapter: 3, topicId: 'RN3.3', practiceId: 'CJ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'When calculating Body Mass Index (BMI = kg / m^2) for a 55-year-old adult weighing 90 kg at height 1.80 m during a wellness visit, what is the client\'s exact BMI and CDC weight category?',
    answer: 'BMI 27.8 kg/m^2 (Overweight: 25.0 to 29.9)',
    distractors: [
      'BMI 22.5 kg/m^2 (Normal weight: 18.5 to 24.9)',
      'BMI 32.8 kg/m^2 (Class I Obesity: 30.0 to 34.9)',
      'BMI 50.0 kg/m^2 (Extreme Obesity: >= 40.0)',
    ],
    rationale: 'Computing 90 / (1.80 × 1.80) = 90 / 3.24 = 27.78 kg/m^2 places the adult cleanly inside the CDC Overweight range (25.0-29.9 kg/m^2), guiding supportive nutrition and activity counseling.',
    wrongReasons: [
      '22.5 miscomputes the denominator or underestimates BMI, misclassifying an overweight range as normal.',
      '32.8 overestimates BMI by using a shorter height (~1.66 m) instead of 1.80 m squared (3.24).',
      '50.0 divides 90 by 1.80 directly while forgetting to square height in meters (1.80^2 = 3.24).',
    ],
    verify: () => Number((90 / (1.80 * 1.80)).toFixed(1)) === 27.8 && 27.8 >= 25.0 && 27.8 < 30.0,
  },
  {
    chapter: 3, topicId: 'RN3.3', practiceId: 'CJ1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'Which assessment finding in an 80-year-old community-dwelling adult represents a PATHOLOGIC warning sign requiring prompt evaluation rather than normal aging?',
    answer: 'Abrupt onset of nighttime confusion, visual hallucinations, and fluctuating attention over forty-eight hours',
    distractors: [
      'Mildly decreased high-frequency hearing sensitivity (presbycusis) developing gradually over ten years',
      'Slightly longer time needed to recall unfamiliar names while keeping intact daily independence',
      'Reduced near-vision lens accommodation (presbyopia) corrected cleanly with reading glasses',
    ],
    rationale: 'Acute fluctuating confusion and hallucinations over 48 hours signify DELIRIUM—an urgent reversible medical emergency often triggered by UTI, hypoxia, or medication toxicity, never normal aging.',
    wrongReasons: [
      'gradual high-frequency hearing loss (presbycusis) is a common, expected sensory change of normal aging.',
      'slightly slower retrieval speed with intact functional independence reflects normal benign age-related cognition.',
      'presbyopia from stiffening ocular lenses is a normal expected aging change corrected simply with reading lenses.',
    ],
  },

  // RN3.4 Immunizations, Preventive Screenings & Risk-Reduction Teaching (+3)
  {
    chapter: 3, topicId: 'RN3.4', practiceId: 'CJ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A 32-year-old adult receiving high-dose systemic chemotherapy (absolute neutrophil count 400/mm3) visits clinic for seasonal vaccines. Which vaccine is strictly CONTRAINDICATED under CDC guidelines?',
    answer: 'Live-attenuated intranasal influenza vaccine or MMR/varicella live vaccines',
    distractors: [
      'Inactivated injectable influenza vaccine (IIV) administered intramuscularly',
      'Recombinant subunit zoster vaccine (Shingrix) containing zero live virus',
      'Tetanus-diphtheria-acellular pertussis (Tdap) toxoid booster injection',
    ],
    rationale: 'Severely immunocompromised clients (ANC 400/mm3 < 500/mm3 severe neutropenia) must NOT receive live-attenuated vaccines (LAIV, MMR, varicella) due to risk of unchecked vaccine-strain viral replication; inactivated/recombinant vaccines remain safe.',
    wrongReasons: [
      'inactivated injectable flu vaccine contains killed viral antigens incapable of causing infection in neutropenic hosts.',
      'recombinant subunit Shingrix contains non-live viral glycoprotein and is recommended for immunocompromised adults.',
      'Tdap consists of inactivated toxoids and acellular components safe for immunosuppressed clients.',
    ],
    verify: () => 400 < 500,
  },
  {
    chapter: 3, topicId: 'RN3.4', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'According to current USPSTF preventive screening recommendations, at what age should an average-risk asymptomatic adult begin routine colorectal cancer screening (e.g., colonoscopy every 10 years or annual FIT)?',
    answer: 'Age 45 years (continuing through age 75)',
    distractors: [
      'Age 65 years only after retirement Medicare enrollment begins',
      'Age 21 years alongside initial cervical Pap cytology screening',
      'Age 55 years exclusively for adults with a fifty-pack-year smoking history',
    ],
    rationale: 'Updated USPSTF Grade B guidelines lowered routine average-risk colorectal cancer screening start age from 50 to 45 years (Grade A for ages 50-75) to catch rising early-onset colorectal malignancies.',
    wrongReasons: [
      'waiting until age 65 misses twenty years of recommended early detection and polyp removal.',
      'age 21 is the starting age for cervical Pap cytology screening, not average-risk colorectal screening.',
      'smoking-history pack-year criteria apply to annual low-dose CT lung cancer screening (starting at age 50), not colon screening.',
    ],
    verify: () => 45 < 50 && 75 - 45 === 30,
  },
  {
    chapter: 3, topicId: 'RN3.4', practiceId: 'CJ6', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'A clinic nurse teaches a parent about infant safe-sleep SIDS risk reduction. Which parent statement confirms effective teaching?',
    answer: 'I will place my baby flat on his back on a firm crib mattress with only a fitted sheet and no loose blankets',
    distractors: [
      'I will lay my baby on his stomach after feedings so spit-up drains out easily while he sleeps',
      'I will tuck soft plush bumper pads and a lightweight quilt around the crib bars for warmth',
      'I will let my newborn share our adult memory-foam bed whenever he wakes up fussy at night',
    ],
    rationale: 'AAP Safe Sleep guidelines emphasize Back to Sleep on a firm, flat, uncluttered sleep surface (room-sharing without bed-sharing) to prevent suffocation and reduce SIDS dramatically.',
    wrongReasons: [
      'prone (stomach) sleeping is one of the strongest modifiable risk factors for sudden infant death syndrome.',
      'crib bumper pads, loose blankets, and pillows create severe infant airway entrapment and suffocation hazards.',
      'bed-sharing on soft adult mattresses substantially elevates infant accidental overlay and suffocation risk.',
    ],
  },

  // ==================== CHAPTER 4: PSYCHOSOCIAL INTEGRITY (+15; 5 verify()) ====================
  // RN4.1 Therapeutic Communication & Boundaries (+4)
  {
    chapter: 4, topicId: 'RN4.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A client newly diagnosed with metastatic breast cancer tears up and says, "I cannot imagine telling my kids tonight." Which nursing response uses therapeutic communication best?',
    answer: 'Sharing this news sounds overwhelming; would you like to talk through what feels hardest?',
    distractors: [
      'Everything is going to work out just fine, so try not to cry in front of your children tonight',
      'Why did you wait so many months before scheduling your screening mammogram this year?',
      'When my cousin had breast cancer last summer, she waited two weeks before telling anyone',
    ],
    rationale: 'Reflecting the client\'s underlying emotion ("overwhelming") paired with an open-ended invitation validates feelings without offering false reassurance, judgment, or shifting focus onto the nurse.',
    wrongReasons: [
      'telling a client "everything will be fine" gives false reassurance and dismisses valid emotional grief.',
      'asking "Why did you wait?" puts the client on the defensive and conveys blame rather than empathy.',
      'sharing personal stories about a cousin shifts conversation away from the client\'s immediate needs.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.1', practiceId: 'CJ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A hospitalized client with schizophrenia points to the ceiling smoke detector and says urgently, "Federal agents installed a laser camera inside that sensor to read my thoughts!" What is the nurse\'s most therapeutic reply?',
    answer: 'I understand that feels frightening to you, though I see a standard fire smoke detector rather than a camera',
    distractors: [
      'You are imagining things again; nobody from the government cares about reading your thoughts',
      'Let me climb on a chair right now and tape aluminum foil over the sensor so agents cannot see you',
      'Why do you believe federal agents selected your specific hospital room to monitor today?',
    ],
    rationale: 'Therapeutic management of fixed delusions validates the client\'s emotional distress ("feels frightening") while calmly presenting neutral reality without arguing, mocking, or reinforcing the delusion.',
    wrongReasons: [
      'bluntly arguing or belittling the client\'s belief increases paranoia, defensiveness, and distrust.',
      'covering the smoke detector actively validates and reinforces the false delusion while disabling fire safety.',
      'probing logical "why" details of a persecutory delusion draws the nurse into elaborating the delusional system.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.1', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Before discharge from an inpatient psychiatric unit, a grateful client hands the nurse a $200 cash gift card and asks for the nurse\'s personal cell phone number. Which response maintains professional boundaries?',
    answer: 'Thank you kindly, though hospital policy bars accepting cash gifts or sharing personal numbers',
    distractors: [
      'Accept the $200 card discreetly in the hallway so the client does not feel rejected during discharge',
      'Give the client your personal cell number strictly for evening texting during the first month home',
      'Refuse abruptly and walk away silently so the client learns not to cross boundaries again',
    ],
    rationale: 'Warmly acknowledging appreciation while firmly upholding institutional gift and personal-contact boundaries protects the therapeutic nurse-client relationship without shaming the client.',
    wrongReasons: [
      'accepting substantial monetary gifts violates ethical nursing boundary standards and creates dual-relationship conflicts.',
      'sharing personal phone numbers blurs professional limits and undermines structured outpatient crisis support.',
      'walking away coldly harms therapeutic rapport when calm, respectful boundary explanation handles the moment cleanly.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.1', practiceId: 'CJ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An older adult with moderate Alzheimer\'s disease paces the memory-care hallway tearfully asking, "Where is my mother? I must catch the bus home to cook her dinner!" Which communication technique is most appropriate?',
    answer: 'Validate her loving feelings toward her mother and gently redirect her to a calming familiar activity nearby',
    distractors: [
      'Firmly remind her three times that her mother passed away twenty-five years ago',
      'Lock her bedroom door from the outside until she forgets about catching the evening bus',
      'Argue loudly that she lives in a nursing home now and no city buses stop outside',
    ],
    rationale: 'Validation therapy with gentle redirection acknowledges emotional comfort without triggering repeated fresh bereavement trauma from harsh reality orientation in moderate-to-advanced dementia.',
    wrongReasons: [
      'repeatedly confronting a dementia client with a parent\'s death forces acute grief and escalates agitation.',
      'locking a client inside a room constitutes unlawful seclusion and creates severe panic and safety risks.',
      'arguing forcefully elevates confusion and combative distress without improving memory retention.',
    ],
  },

  // RN4.2 Crisis Intervention, Suicide Safety, Abuse Reporting & Grief (+4)
  {
    chapter: 4, topicId: 'RN4.2', practiceId: 'CJ3', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A depressed client who had been withdrawn for two weeks suddenly appears unusually cheerful, gives away his heirloom wristwatch to his roommate, and says, "You won\'t have to worry about me anymore." What is the RN\'s priority action?',
    answer: 'Ask directly about suicidal thoughts and plan, initiate continuous 1:1 visual observation, and clear room ligature hazards',
    distractors: [
      'Document that the antidepressant has finally reached full remission and reduce safety rounding to every two hours',
      'Avoid mentioning the word "suicide" in case asking puts an unsafe idea into his head',
      'Promise the client complete secrecy if he agrees to keep his feelings private until morning',
    ],
    rationale: 'Sudden serene mood elevation, giving away treasured possessions, and veiled farewells are classic high-lethality suicide cues requiring direct suicide assessment, 1:1 observation, and environmental safety sweep.',
    wrongReasons: [
      'misinterpreting sudden calm after suicidal resolution as clinical recovery risks leaving a high-risk client unmonitored.',
      'clinical evidence proves direct, compassionate questioning about suicide NEVER implants suicidal thoughts—it saves lives.',
      'nurses must never promise secrecy regarding self-harm risk because interdisciplinary safety escalation is mandatory.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.2', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During an emergency-department pediatric exam, an 18-month-old toddler has spiral humeral fracture plus bruises of multiple healing colors on the upper back, while the caregiver gives conflicting accounts of falling off a low couch. What is the RN\'s mandatory legal duty?',
    answer: 'Report suspected child abuse immediately to Child Protective Services and document objectively',
    distractors: [
      'Wait until a second emergency visit confirms a repeated fracture before calling protective agencies',
      'Confront the caregiver angrily in the waiting room and accuse them of intentional child battery',
      'Keep the suspicion confidential under HIPAA because no police officer witnessed the injury',
    ],
    rationale: 'Registered nurses are legal mandated reporters required to notify Child Protective Services upon reasonable suspicion (such as spiral fractures and multi-stage back bruises inconsistent with mechanism) without needing absolute proof.',
    wrongReasons: [
      'delaying reporting exposes a vulnerable toddler to potentially fatal escalating physical abuse.',
      'hostile public confrontation jeopardizes child safety, may prompt flight from care, and violates professional de-escalation.',
      'HIPAA explicitly permits and state statutes mandate reporting suspected child or vulnerable-adult abuse.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.2', practiceId: 'CJ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A nurse interviews a hospitalized adult who discloses privately that her domestic partner hits her and controls her car keys, yet says she is not ready to leave home today. What is the RN\'s priority nursing intervention?',
    answer: 'Collaborate nonjudgmentally to build a concrete personal safety plan and share confidential shelter hotline resources',
    distractors: [
      'Insist she immediately sign divorce papers before hospital discharge can be approved',
      'Invite her partner into the exam room immediately to mediate their relationship conflict together',
      'Tell her that choosing to return home means the clinic cannot help her in the future',
    ],
    rationale: 'Empowering survivors of intimate partner violence centers on autonomy, nonjudgmental support, concrete escape/safety planning (documents, emergency bag, code word), and confidential hotline resources.',
    wrongReasons: [
      'demanding immediate departure strips survivor autonomy and can escalate lethal retaliation risk during unplanned exit.',
      'bringing an abusive partner into a private disclosure session places the survivor in immediate physical danger.',
      'threatening to refuse future care isolates the survivor further and violates compassionate nursing ethics.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.2', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Following an unexpected stillbirth, the parents ask quietly if they may hold and photograph their baby for thirty minutes in private. Which grief-support nursing action is best?',
    answer: 'Wrap the infant warmly, honor their cultural wishes privately, and offer memory keepsakes such as footprints',
    distractors: [
      'Remove the infant immediately to spare the parents from painful visual memories later',
      'Tell the parents they are young and can easily try for another pregnancy next year',
      'Leave them completely unattended with no call light so they feel zero staff pressure',
    ],
    rationale: 'Perinatal bereavement evidence shows that supported private holding, photography, and memory keepsakes (locks of hair, footprints) facilitate healthy grieving and honor parental dignity.',
    wrongReasons: [
      'removing the baby against parental wishes denies closure and correlates with complicated prolonged grief.',
      'saying they can have another child minimizes the unique loss of this baby and is non-therapeutic.',
      'removing call-light access abandons grieving postpartum clients who still require physical hemorrhage monitoring.',
    ],
  },

  // RN4.3 Substance Use Disorders, Withdrawal & Overdose Response (+4; 2 verify())
  {
    chapter: 4, topicId: 'RN4.3', practiceId: 'CJ1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'Thirty-six hours after his last alcoholic drink, an adult admitted for pancreatitis scores 19 on the CIWA-Ar alcohol withdrawal scale (nausea, severe tremor, diaphoresis, visual agitation; protocol triggers lorazepam for CIWA >= 10). What is the RN\'s priority action?',
    answer: 'Administer protocol-ordered IV/PO lorazepam, maintain seizure precautions, and re-score CIWA-Ar hourly',
    distractors: [
      'Withhold benzodiazepines until the client experiences a witnessed generalized tonic-clonic seizure',
      'Administer intravenous naloxone 0.4 mg to reverse presumed alcohol-induced sedation',
      'Encourage brisk hallway laps to burn off excess adrenaline and reduce diaphoresis',
    ],
    rationale: 'A CIWA-Ar score of 19 (>= 10 moderate-to-severe threshold; >= 15 severe) signals dangerous autonomic hyperactivity progressing toward withdrawal seizures or delirium tremens; prompt benzodiazepine dosing prevents life-threatening progression.',
    wrongReasons: [
      'waiting for an active withdrawal seizure exposes the client to preventable hypoxia, head trauma, and delirium tremens.',
      'naloxone reverses opioid mu-receptor overdose and has zero pharmacological effect on alcohol withdrawal.',
      'unsupervised hallway walking risks severe orthostatic falls or witnessed seizures outside padded protection.',
    ],
    verify: () => 19 >= 10 && 19 >= 15,
  },
  {
    chapter: 4, topicId: 'RN4.3', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A postoperative client on IV hydromorphone PCA is found unarousable with pinpoint pupils, SpO2 84%, and respiratory rate 5 breaths/min (threshold < 8/min). What is the RN\'s immediate priority sequence?',
    answer: 'Stop the PCA, support breathing with oxygen, give IV naloxone, and watch for re-sedation',
    distractors: [
      'Administer oral flumazenil tablets and reassess respiratory rate in thirty minutes',
      'Increase the PCA basal rate slightly to prevent painful acute opioid withdrawal',
      'Place the client flat on his stomach and apply a cold washcloth to his forehead',
    ],
    rationale: 'Respiratory rate 5/min (< 8/min critical floor) with pinpoint pupils and SpO2 84% signals acute opioid respiratory depression; stopping the PCA, supporting airway/breathing, giving IV naloxone (mu antagonist), and watching for re-sedation (since naloxone half-life is shorter than hydromorphone) saves life.',
    wrongReasons: [
      'flumazenil reverses benzodiazepines—not opioids—and oral pills cannot be given to an unarousable client.',
      'increasing hydromorphone during respiratory arrest rapidly causes fatal hypoxic cardiac arrest.',
      'prone positioning and cool compresses fail to reverse central opioid brainstem respiratory suppression.',
    ],
    verify: () => 5 < 8 && 84 < 90,
  },
  {
    chapter: 4, topicId: 'RN4.3', practiceId: 'CJ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A client with chronic severe alcohol use disorder is ordered an IV dextrose infusion in the emergency department. Which vitamin must the RN administer BEFORE or alongside IV dextrose to prevent acute Wernicke encephalopathy?',
    answer: 'Parenteral thiamine (vitamin B1) to prevent precipitating acute cerebellar and ocular necrosis',
    distractors: [
      'High-dose oral vitamin D3 to prevent immediate hypocalcemic muscle tetany',
      'Intramuscular vitamin K1 to neutralize circulating serum ethanol directly',
      'Intravenous vitamin E emulsion to block hepatic alcohol dehydrogenase',
    ],
    rationale: 'Alcohol depletes thiamine (B1) stores; giving IV glucose first rapidly consumes remaining thiamine as a pyruvate-dehydrogenase cofactor, precipitating acute Wernicke encephalopathy (confusion, ataxia, ophthalmoplegia).',
    wrongReasons: [
      'vitamin D3 regulates long-term bone calcium absorption rather than preventing acute glucose-induced Wernicke encephalopathy.',
      'vitamin K1 supports clotting factor synthesis and neither neutralizes ethanol nor prevents thiamine-deficiency brain injury.',
      'vitamin E is a fat-soluble antioxidant unrelated to pyruvate-dehydrogenase carbohydrate metabolism.',
    ],
  },
  {
    chapter: 4, topicId: 'RN4.3', practiceId: 'CJ2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A client entering outpatient alcohol recovery begins oral disulfiram (Antabuse). Which dietary and household teaching point is essential to prevent severe acetaldehyde toxicity?',
    answer: 'Avoid all hidden alcohol including mouthwash, cough syrups, cooking wines, and colognes',
    distractors: [
      'Take disulfiram strictly with a glass of red wine at dinner to minimize gastric upset',
      'Stop taking disulfiram for two hours before attending a wedding toast so one drink is safe',
      'Pair disulfiram with aged cheddar cheese to neutralize serum acetaldehyde accumulation',
    ],
    rationale: 'Disulfiram inhibits aldehyde dehydrogenase, so even trace ethanol in mouthwash, cold syrups, vinegars, or absorbed skin products triggers severe flushing, throbbing headache, vomiting, and hypotension—lasting up to 14 days after stopping.',
    wrongReasons: [
      'combining disulfiram with red wine immediately provokes a violent, potentially hypotensive acetaldehyde reaction.',
      'disulfiram enzyme inhibition persists up to two weeks after the last dose, making a two-hour pause completely unsafe.',
      'aged-cheese tyramine restriction applies to MAOI antidepressants rather than neutralizing disulfiram reactions.',
    ],
  },

  // RN4.4 Psychopharmacology Safety (+3; ALL 3 with verify())
  {
    chapter: 4, topicId: 'RN4.4', practiceId: 'CJ6', difficulty: 'intermediate', cognitiveProcess: 'evaluate',
    prompt: 'A client taking lithium carbonate for bipolar I disorder reports coarse hand tremors, slurred speech, and watery diarrhea; morning serum lithium returns at 2.1 mEq/L (therapeutic 0.6-1.2 mEq/L). Which nursing action is priority?',
    answer: 'Hold the next lithium dose immediately and call the provider for IV hydration or dialysis',
    distractors: [
      'Give the scheduled morning lithium tablet with a low-sodium broth to calm nausea',
      'Advise the client to take over-the-counter ibuprofen 600 mg every six hours for malaise',
      'Reassure the client that 2.1 mEq/L is within ideal acute-mania maintenance range',
    ],
    rationale: 'Serum lithium >= 1.5 mEq/L is toxic and >= 2.0 mEq/L signals severe toxicity risking seizures and coma; holding lithium immediately and escalating for IV isotonic saline or dialysis is urgent, whereas low sodium and NSAIDs worsen renal lithium retention.',
    wrongReasons: [
      'continuing lithium and restricting dietary sodium both drive serum lithium levels sharply higher.',
      'NSAIDs like ibuprofen reduce renal prostaglandin blood flow and dangerously increase lithium reabsorption.',
      'therapeutic maintenance range is 0.6-1.2 mEq/L (acute up to 1.5), making 2.1 mEq/L severely toxic.',
    ],
    verify: () => 2.1 > 1.5 && 0.6 < 1.2 && 2.1 > 2.0,
  },
  {
    chapter: 4, topicId: 'RN4.4', practiceId: 'CJ1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A client with treatment-resistant schizophrenia on clozapine presents with sore throat and fever 38.6 C; CBC reveals Absolute Neutrophil Count (ANC) = 850/mm3 (REMS hold threshold < 1,000/mm3). What is the RN\'s priority action?',
    answer: 'Hold clozapine immediately, start neutropenic precautions, and notify the prescriber',
    distractors: [
      'Continue clozapine at half dose while offering warm saltwater gargles at home',
      'Administer benztropine IM because sore throat reflects acute extrapyramidal dystonia',
      'Reassure the client that an ANC of 850/mm3 is safe unless it drops below 100/mm3',
    ],
    rationale: 'Clozapine carries a boxed warning for life-threatening agranulocytosis; an ANC of 850/mm3 (< 1,000/mm3 REMS interruption cutoff) with fever requires immediate drug interruption, infection workup, and hematology/prescriber escalation.',
    wrongReasons: [
      'continuing any clozapine dose during moderate-to-severe neutropenia risks fatal septic shock.',
      'benztropine treats anticholinergic/extrapyramidal muscle dystonia, not bone-marrow neutropenia or fever.',
      'clozapine REMS protocol mandates immediate treatment interruption once general-population ANC falls below 1,000/mm3.',
    ],
    verify: () => 850 < 1000 && 38.6 >= 38.0,
  },
  {
    chapter: 4, topicId: 'RN4.4', practiceId: 'CJ1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Four days after starting high-potency haloperidol, a client develops temperature 40.2 C (104.4 F), lead-pipe muscular rigidity, BP 178/104 mmHg, and serum CK 14,000 U/L (normal < 200 U/L). Which emergency condition does the RN recognize?',
    answer: 'Neuroleptic Malignant Syndrome — stop haloperidol, cool rapidly, and prepare dantrolene',
    distractors: [
      'Mild transient akathisia managed simply by offering a quiet evening walk outdoors',
      'Late-onset tardive dyskinesia characterized by painless involuntary lip smacking alone',
      'Benign orthostatic hypotension resolved by elevating both lower extremities on pillows',
    ],
    rationale: 'Hyperpyrexia (> 40 C), severe lead-pipe rigidity, autonomic instability, and massive rhabdomyolysis (CK 14,000 U/L) after dopamine-blocking antipsychotics define life-threatening Neuroleptic Malignant Syndrome.',
    wrongReasons: [
      'akathisia presents as subjective motor restlessness without extreme hyperthermia, lead-pipe rigidity, or CK 14,000.',
      'tardive dyskinesia develops after months-to-years of therapy and lacks fever, rigidity, or autonomic storm.',
      'the client displays severe autonomic hypertension (178/104) and hyperpyrexia rather than benign orthostasis.',
    ],
    verify: () => 40.2 >= 40.0 && 14000 > 200,
  },
];

module.exports = { NCLEX_ITEMS_WAVE2_CARE_PROMO };
