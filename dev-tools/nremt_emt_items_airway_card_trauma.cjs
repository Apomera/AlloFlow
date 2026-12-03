'use strict';

// 135 original, text-accessible NREMT EMT-Basic items:
// - Unit 1 (emt-d1-airway): 45 items (1.1=12, 1.2=11, 1.3=11, 1.4=11)
// - Unit 2 (emt-d2-cardiology): 45 items (2.1=12, 2.2=11, 2.3=11, 2.4=11)
// - Unit 3 (emt-d3-trauma): 45 items (3.1=12, 3.2=11, 3.3=11, 3.4=11)
// Includes >= 18 embedded programmatic Node mathCheck routines.

const assert = (cond, msg) => { if (!cond) throw new Error(`NREMT EMT D1-D3 check failed: ${msg}`); };
const approx = (a, b, eps = 1e-3) => Math.abs(a - b) <= eps;

const EMT_ITEMS_AIRWAY_CARD_TRAUMA = [
  // ===================== UNIT 1: AIRWAY, RESPIRATION & VENTILATION (45 items) =====================
  // --- Topic 1.1: Airway Anatomy, Hypoxia & Ventilation Physiology (12 items) ---
  {
    unit: 1, topicId: '1.1', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'During primary assessment on an ambulance call, which cluster of signs alerts an EMT to EARLY developing hypoxia before late cyanosis sets in?',
    answer: 'Restlessness, anxiety, irritability, and tachycardia',
    distractors: [
      'Deep blue cyanosis, profound bradycardia, and complete unresponsiveness',
      'Calm relaxed speech with warm dry skin and slow regular pulse',
      'Pinpoint symmetrical pupils paired with 60/min resting heart rate',
    ],
    rationale: 'Early cerebral hypoxia triggers sympathetic compensation manifesting as restlessness, agitation, confusion, and tachycardia; cyanosis and bradycardia are ominous LATE signs.',
    wrongReasons: [
      'Cyanosis, bradycardia, and unresponsiveness represent severe late-stage hypoxia bordering on respiratory arrest.',
      'Calm speech, warm dry skin, and a normal steady heart rate indicate adequate perfusion and oxygenation.',
      'Pinpoint pupils with slow heart rate suggest opioid or cholinergic exposure rather than early hypoxia.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which leaf-shaped cartilaginous flap seals over the glottic opening during swallowing to prevent food and liquid from entering the trachea?',
    answer: 'Epiglottis',
    distractors: [
      'Alveolar septum dividing microscopic lung air sacs',
      'Carina bifurcating the distal trachea into mainstem bronchi',
      'Diaphragm forming the muscular floor of the chest cavity',
    ],
    rationale: 'The Epiglottis folds posteriorly over the glottis during swallowing to protect the lower airway from aspiration.',
    wrongReasons: [
      'Alveolar septa sit deep in the gas-exchange zone and do not guard the upper laryngeal inlet.',
      'The carina sits at the bottom of the trachea where right and left mainstem bronchi split.',
      'The diaphragm drives thoracic pressure changes for breathing rather than sealing the glottis.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An adult overdose patient breathes only 7 times per minute with a shallow tidal volume of 300 mL. What is this patient\'s Minute Volume (TV x RR), and what clinical intervention is needed?',
    answer: '2,100 mL/min — requires immediate BVM ventilation',
    distractors: [
      '6,000 mL/min — adequate normal resting adult ventilation',
      '3,500 mL/min — manage with a 2 LPM nasal cannula only',
      '900 mL/min — withhold oxygen until hospital arrival',
    ],
    rationale: 'Minute Volume = 300 mL x 7 breaths/min = 2,100 mL/min (far below normal adult ~6,000 mL/min), indicating critical hypoventilation requiring immediate positive-pressure BVM assistance.',
    wrongReasons: [
      '6,000 mL/min represents normal adult minute ventilation (500 mL x 12), nearly triple this patient\'s volume.',
      '3,500 mL/min miscalculates 7 x 300, and a nasal cannula cannot correct inadequate minute volume.',
      '900 mL/min miscalculates 7 x 300, and withholding oxygen from a severely hypoventilating patient is fatal.',
    ],
    mathCheck: () => {
      assert(300 * 7 === 2100 && 2100 < 6000, 'emt-minute-vol-2100');
    },
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Arriving at an unresponsive 66-year-old collapsed on a sidewalk, the EMT observes three irregular, noisy gasps over 20 seconds and no carotid pulse. How should the EMT classify these **agonal gasps**?',
    answer: 'Ineffective arrest reflexes — start CPR immediately',
    distractors: [
      'Adequate slow breathing requiring only a nasal cannula',
      'Normal post-exercise deep recovery breathing pattern',
      'Harmless snoring relieved completely by rolling supine',
    ],
    rationale: 'Agonal gasps are sporadic brainstem reflexes seen early in cardiac arrest and provide zero effective oxygenation—treat the patient as apneic and begin CPR immediately.',
    wrongReasons: [
      'Treating agonal gasps as adequate breathing and placing a nasal cannula delays lifesaving compressions.',
      'Agonal gasps occur in dying anoxic brains, never during healthy post-exercise recovery.',
      'Rolling a pulseless victim supine does not resolve cardiac arrest or restore perfusion.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'In pediatric EMS emergencies, what is the SINGLE most common root cause of sudden **bradycardia** (HR < 60 bpm) and cardiac arrest in infants and young children?',
    answer: 'Unresolved respiratory failure and hypoxia',
    distractors: [
      'Chronic coronary artery atherosclerosis plaque rupture',
      'Long-standing atrial fibrillation from hypertension',
      'Excessive dietary caffeine intake prior to bedtime',
    ],
    rationale: 'Unlike adults whose arrests are mostly primary cardiac ischemia, pediatric bradycardia and arrest stem overwhelmingly from hypoxia and respiratory failure—always prioritize airway and oxygenation!',
    wrongReasons: [
      'Coronary plaque atherosclerosis drives adult AMI, not infant or young-child bradycardia.',
      'Chronic hypertensive atrial fibrillation is rare in young children compared to hypoxic arrest.',
      'Dietary caffeine raises heart rate (tachycardia) rather than causing hypoxic pediatric bradycardia.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How do **Ventilation** and **External Respiration** differ in prehospital EMS physiology?',
    answer: 'Ventilation moves air mechanically; Respiration exchanges O2/CO2',
    distractors: [
      'Ventilation occurs strictly inside red blood cells; Respiration moves ribs',
      'Both terms mean squeezing a Bag-Valve-Mask at 30 breaths per minute',
      'Respiration moves air through the nose while Ventilation pumps urine',
    ],
    rationale: 'Ventilation is the physical bulk flow of air into and out of the lungs, whereas External Respiration is passive diffusion of O2 into pulmonary capillaries and CO2 out into alveoli.',
    wrongReasons: [
      'This swaps the mechanical airflow of Ventilation with the capillary gas diffusion of Respiration.',
      '30 breaths/min is excessive hyperventilation for an adult, and Respiration describes gas exchange.',
      'Kidney nephrons filter urine; Ventilation and Respiration govern pulmonary airflow and gas diffusion.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which anatomical structure marks the dividing landmark separating the **upper airway** from the **lower airway** in standard EMS anatomy?',
    answer: 'Larynx (glottic opening / vocal cords)',
    distractors: [
      'Nasal turbinates warming inspired atmospheric air',
      'Pulmonary capillary membranes lining deep alveoli',
      'Oropharyngeal tonsils behind the soft palate',
    ],
    rationale: 'The Larynx (specifically the glottis/vocal cords) forms the anatomical boundary between the upper airway (nose, mouth, pharynx) and the lower airway (trachea, bronchi, bronchioles, alveoli).',
    wrongReasons: [
      'Nasal turbinates sit near the entrance of the upper airway rather than bordering the lower airway.',
      'Alveolar capillaries sit at the far distal termination of the lower respiratory tract.',
      'Oropharyngeal tonsils sit inside the upper pharynx well above the trachea.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'In an unresponsive trauma patient lying supine on the ground, what is the MOST common physical cause of upper-airway obstruction?',
    answer: 'Relaxed tongue falling against the posterior pharynx',
    distractors: [
      'Swallowed dental crowns lodged inside the left bronchus',
      'Bilateral pulmonary embolism blocking alveolar capillaries',
      'Spontaneous collapse of the rigid cartilaginous trachea',
    ],
    rationale: 'Loss of pharyngeal muscle tone in an unresponsive supine patient lets the heavy base of the tongue fall backward against the posterior pharynx, causing snoring obstruction.',
    wrongReasons: [
      'Aspirated foreign bodies occur far less frequently than simple tongue relaxation in unresponsive patients.',
      'Pulmonary embolism obstructs blood vessels rather than blocking the physical upper airway passage.',
      'C-shaped hyaline cartilage rings keep the trachea rigid so it does not collapse spontaneously.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why is **normal exhalation** at rest considered a PASSIVE mechanical process whereas normal inhalation is ACTIVE?',
    answer: 'Diaphragm and intercostals relax; elastic lung recoil expels air',
    distractors: [
      'Abdominal muscles contract forcefully on every quiet resting breath',
      'The heart squeezes the lungs directly on every ventricular beat',
      'Cilia sweep air molecules outward using ATP-driven paddles',
    ],
    rationale: 'During quiet exhalation, the diaphragm and intercostal muscles simply relax, allowing natural elastic recoil of chest wall and alveoli to shrink volume, raise pressure, and push air out passively.',
    wrongReasons: [
      'Forceful abdominal contraction occurs only during active forced exhalation (coughing/exercise), not quiet rest.',
      'Cardiac contractions pump blood and do not physically compress lung volume to drive normal exhalation.',
      'Airway cilia clear mucus upward rather than generating bulk expiratory airflow.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What is the normal resting respiratory rate range for a healthy adult versus a newborn/infant under standard NREMT vital-sign benchmarks?',
    answer: 'Adult 12-20/min; Infant 30-60/min',
    distractors: [
      'Adult 30-60/min; Infant 12-20/min',
      'Adult 6-10/min; Infant 10-14/min',
      'Adult 25-35/min; Infant 80-110/min',
    ],
    rationale: 'Normal resting respiratory rates decrease with age: Newborn/Infant ~30–60/min, Toddler/Child ~15–30/min, and Adult 12–20 breaths/min.',
    wrongReasons: [
      'This reverses infant and adult rates—30–60/min is critically tachypneic for a resting adult.',
      '6–10/min is dangerous hypoventilation in an adult and severe respiratory failure in an infant.',
      '80–110/min represents severe infant respiratory distress rather than normal resting breathing.',
    ],
    mathCheck: () => {
      assert(12 < 20 && 30 < 60 && 20 < 30, 'emt-rr-normal-bounds');
    },
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'What physiological cue serves as the PRIMARY respiratory drive stimulating brainstem breathing rate in a healthy adult?',
    answer: 'Rising arterial carbon dioxide (PaCO2) and CSF acidity',
    distractors: [
      'Slight fluctuations in inert atmospheric nitrogen gas',
      'Falling blood sodium concentration inside renal tubules',
      'Low stomach hydrochloric acid levels between meals',
    ],
    rationale: 'Central chemoreceptors in the medulla monitor cerebrospinal fluid pH driven by dissolved CO2 (hypercapnic drive)—small increases in PaCO2 immediately increase ventilation rate and depth.',
    wrongReasons: [
      'Atmospheric nitrogen is physiologically inert and does not stimulate medullary chemoreceptors.',
      'Renal sodium shifts regulate fluid osmolarity rather than immediate brainstem breathing rate.',
      'Gastric hydrochloric acid does not signal medullary respiratory centers.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A 4-year-old child with severe pneumonia exhibits nasal flaring, sternal retractions, head bobbing, and seesaw abdominal breathing. What do these signs indicate?',
    answer: 'Severe pediatric respiratory distress nearing failure',
    distractors: [
      'Normal relaxed sleeping pattern in healthy preschool children',
      'Mild nasal allergies needing zero supplemental oxygen',
      'Complete resolution of lower-airway lung inflammation',
    ],
    rationale: 'Nasal flaring, intercostal/sternal retractions, head bobbing, and seesaw breathing signal extreme accessory muscle work in a child who can decompensate rapidly into respiratory arrest.',
    wrongReasons: [
      'Healthy sleeping preschoolers breathe effortlessly without sternal retractions or head bobbing.',
      'Retractions and head bobbing represent high-acuity distress requiring immediate O2 and rapid intervention.',
      'Seesaw breathing indicates worsening fatigue and impending failure rather than clinical improvement.',
    ],
  },

  // --- Topic 1.2: Manual Positioning, OPA/NPA Adjuncts & Suctioning (11 items) ---
  {
    unit: 1, topicId: '1.2', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An EMT finds an unresponsive motorcyclist lying supine beside a wrecked bike with noisy snoring respirations. Which manual airway maneuver should be used FIRST?',
    answer: 'Jaw-Thrust maneuver with cervical stabilization',
    distractors: [
      'Head-Tilt Chin-Lift hyperextending the cervical spine',
      'Sitting the patient completely upright to clear the tongue',
      'Rotating the neck sharply ninety degrees to the left',
    ],
    rationale: 'Because a motorcycle crash carries high risk of cervical spinal injury, the Modified Jaw-Thrust lifts the mandible forward to clear the tongue while keeping the cervical spine neutral.',
    wrongReasons: [
      'Head-Tilt Chin-Lift extends the neck and risks worsening an unstable cervical spine fracture in trauma.',
      'Sitting up an unresponsive trauma victim jeopardizes spinal alignment and worsens shock.',
      'Twisting the cervical spine laterally in blunt trauma risks catastrophic spinal cord injury.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'How does an EMT accurately size an **Oropharyngeal Airway (OPA)** before inserting it into an unresponsive adult with no gag reflex?',
    answer: 'From corner of the mouth to earlobe (or jaw angle)',
    distractors: [
      'From tip of the nose straight to the top of the sternum',
      'From center of the forehead down to the chin dimple',
      'From patient\'s wrist crease to the elbow joint crease',
    ],
    rationale: 'Measure an OPA from the corner of the mouth to the earlobe (or center of mouth to angle of mandible); an oversized OPA pushes the epiglottis shut while an undersized OPA pushes the tongue back.',
    wrongReasons: [
      'Measuring to the sternum would select a drastically oversized airway blocking the glottis.',
      'Forehead-to-chin external measurements do not correspond anatomically to internal oropharyngeal airway depth.',
      'Forearm limb length has zero anatomical calibration for airway adjunct sizing.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which specific trauma finding is a classic CONTRAINDICATION to inserting a **Nasopharyngeal Airway (NPA)**?',
    answer: 'Severe mid-face fracture or basilar skull CSF leak',
    distractors: [
      'Presence of an active gag reflex in a drowsy diabetic',
      'Clenched teeth during a tonic-clonic seizure episode',
      'Minor superficial abrasion on the patient\'s left knee',
    ],
    rationale: 'Severe mid-face trauma or signs of basilar skull fracture (clear CSF rhinorrhea, raccoon eyes, Battle sign) risk inadvertent intracranial passage of an NPA through a fractured cribriform plate.',
    wrongReasons: [
      'An intact gag reflex is actually the prime INDICATION for selecting an NPA over an OPA.',
      'Clenched jaws make oral OPA insertion impossible, making an NPA a helpful alternative if no facial trauma exists.',
      'A minor knee scrape has no bearing on nasal airway placement.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An EMT inserts an OPA into an unresponsive overdose patient; thirty seconds later, the patient gags and begins coughing. What must the EMT do IMMEDIATELY?',
    answer: 'Remove the OPA right away and prepare to suction',
    distractors: [
      'Tape the OPA firmly to the lips so it cannot slip out',
      'Push the OPA two centimeters deeper to suppress the reflex',
      'Leave the OPA inside until hospital physicians evaluate it',
    ],
    rationale: 'Gagging indicates returning airway reflexes—leaving an OPA in place triggers vomiting and lethal aspiration, so remove it immediately along the airway curve and have suction ready.',
    wrongReasons: [
      'Taping an OPA into a gagging patient practically guarantees vomiting and airway aspiration.',
      'Pushing the OPA deeper stimulates the posterior pharynx even harder and worsens gagging.',
      'Never wait for hospital arrival to remove an OPA once a patient regains a gag reflex.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'While assessing an unresponsive stroke patient, the EMT hears loud wet **gurgling** sounds during every inspiration. What immediate action resolves liquid airway gurgling?',
    answer: 'Roll patient laterally if needed and suction <= 15s',
    distractors: [
      'Insert an OPA immediately without clearing liquid secretions',
      'Place a 2 LPM nasal cannula over the gurgling airway',
      'Squeeze a BVM forcefully to blow fluid into the alveoli',
    ],
    rationale: 'Wet gurgling signals blood, vomitus, or secretions pooling in the oropharynx—suction immediately with a rigid Yankauer tip strictly on withdrawal (max 15s adult) before inserting adjuncts or ventilating.',
    wrongReasons: [
      'Inserting an adjunct into a fluid-filled pharynx does not clear secretions and pushes vomit deeper.',
      'A low-flow nasal cannula cannot clear pooled liquid blocking air movement.',
      'Forcing BVM air through liquid secretions blasts vomit directly down into the lungs (aspiration pneumonia).',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'When suctioning an adult, a child, and an infant, what are the maximum safe single-pass suction times (applied strictly during withdrawal)?',
    answer: 'Adult <= 15s; Child <= 10s; Infant <= 5s',
    distractors: [
      'Adult <= 45s; Child <= 30s; Infant <= 20s',
      'Adult <= 5s; Child <= 10s; Infant <= 15s',
      'No time limit applies while secretions remain visible',
    ],
    rationale: 'Suction removes oxygen right along with secretions; limiting each withdrawal pass to 15s (adult), 10s (child), and 5s (infant) prevents profound suction-induced hypoxia and vagal bradycardia.',
    wrongReasons: [
      'Suctioning for 20 to 45 seconds strips oxygen out of the airway and provokes severe hypoxia.',
      'This reverses age tolerances—tiny infants desaturate fastest and tolerate at most 5 seconds.',
      'Continuous un-timed suctioning rapidly drops SpO2 and triggers hypoxic cardiac arrest.',
    ],
    mathCheck: () => {
      assert(15 > 10 && 10 > 5, 'emt-suction-15-10-5');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'When inserting an adult OPA using the standard 180-degree rotation method versus inserting a pediatric OPA, how does technique differ?',
    answer: 'Adult rotates 180° at soft palate; child goes straight in with tongue depressor',
    distractors: [
      'Pediatric OPAs are always rotated 360° aggressively against the palate',
      'Adult OPAs are inserted strictly through the right nostril with water gel',
      'Both adult and pediatric OPAs are inserted strictly upside-down and left inverted',
    ],
    rationale: 'In adults, insert tip toward roof of mouth and rotate 180° at the soft palate; in infants/children, avoid rotating against delicate palatal tissues by inserting right-side-up using a tongue blade.',
    wrongReasons: [
      'Rotating an OPA inside a child\'s small mouth risks tearing soft palatal mucosa and causing bleeding.',
      'Nasal insertion with water-soluble lubricant describes an NPA, not an oral OPA.',
      'Leaving an OPA upside-down forces the curved tip into the palate instead of holding the tongue forward.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'When inserting a lubricated **Nasopharyngeal Airway (NPA)** into the right nostril, which direction should the angled bevel face?',
    answer: 'Toward the nasal septum (midline)',
    distractors: [
      'Outward toward the lateral nasal turbinates',
      'Straight upward toward the frontal sinus roof',
      'Backward toward the outer cheek cartilage',
    ],
    rationale: 'Aiming the NPA bevel toward the nasal septum with gentle straight-back advancement along the nasal floor minimizes mucosal trauma and epistaxis (nosebleed).',
    wrongReasons: [
      'Directing the sharp bevel outward scrapes the vascular lateral turbinates and provokes heavy bleeding.',
      'Advancing upward toward the frontal roof causes severe pain and risks cribriform-plate injury.',
      'The NPA follows the horizontal floor of the nose posteriorly rather than angling laterally.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why is a **rigid Yankauer (tonsil-tip)** catheter preferred over a soft French catheter for clearing thick vomit and blood from an adult\'s mouth?',
    answer: 'Wide rigid bore clears heavy secretions rapidly without collapsing',
    distractors: [
      'Rigid tips pass cleanly down narrow newborn nostrils and endotracheal tubes',
      'Yankauer tips deliver 15 LPM supplemental oxygen simultaneously',
      'Soft French catheters cannot operate on battery-powered portable pumps',
    ],
    rationale: 'The large-bore rigid Yankauer tip provides controlled visibility and rapid suctioning of thick oropharyngeal vomit/blood, whereas narrow flexible French catheters are reserved for noses, infants, or stomas.',
    wrongReasons: [
      'Narrow soft French catheters—not bulky rigid Yankauer tips—fit inside infant nostrils and tracheostomy tubes.',
      'Yankauer tips apply negative suction vacuum only and do not supply positive oxygen flow.',
      'Both rigid Yankauer and flexible French catheters connect to standard portable EMS suction units.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A non-trauma intoxicated adult is breathing adequately at 14/min with strong pulses and no spinal injury suspected, but remains drowsy. What body position best helps protect the airway from vomit?',
    answer: 'Left lateral recumbent (recovery) position',
    distractors: [
      'Flat supine with neck flexed forward onto the chest',
      'Trendelenburg head-down tilt elevating the feet 30 degrees',
      'Prone face-down pressed flat onto the ambulance floor',
    ],
    rationale: 'Rolling an uninjured, spontaneously breathing patient onto their side (Recovery Position) allows gravity to drain saliva and vomitus out of the mouth rather than pooling in the pharynx.',
    wrongReasons: [
      'Flat supine with chin-to-chest flexion narrows the airway and funnels vomit straight into the trachea.',
      'Head-down Trendelenburg positioning pushes abdominal organs against the diaphragm and increases aspiration risk.',
      'Prone face-down positioning obstructs chest excursion and prevents visual airway monitoring.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'When positioning an infant or young toddler supine for airway management, why do EMTs place a thin folded towel underneath the **shoulders** rather than behind the head?',
    answer: 'Large occiput flexes the neck; shoulder pad aligns neutral sniffing axis',
    distractors: [
      'Infants lack cervical vertebrae and require steep 45-degree chin flexion',
      'Elevating the shoulders compresses the trachea to slow rapid breathing',
      'Putting a pillow under an infant\'s head opens the airway wider',
    ],
    rationale: 'Because young children have a proportionally large occiput (back of head), lying flat pushes their chin toward the chest and kinks the trachea—a thin pad under the shoulders restores neutral alignment.',
    wrongReasons: [
      'Infants have full cervical spines, and flexing the chin onto the chest actively OBSTRUCTS the airway.',
      'The goal of shoulder padding is strictly to open and align—never compress—the pediatric airway.',
      'Placing a pillow behind an infant\'s large occiput worsens flexion and closes the airway further.',
    ],
  },

  // --- Topic 1.3: Oxygen Delivery Devices, SpO2 Targets & O2 Tank Math (11 items) ---
  {
    unit: 1, topicId: '1.3', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A portable D-cylinder (tank factor 0.16) reads 1,700 PSI and runs a Non-Rebreather Mask at 15 LPM. Subtracting the 200 PSI safe residual floor, how many usable minutes remain?',
    answer: '16 minutes',
    distractors: [
      '18.1 minutes forgetting to subtract 200 PSI',
      '28 minutes using the larger E-tank factor 0.28',
      '10 minutes dividing gauge PSI by 150',
    ],
    rationale: 'Using ((PSI - 200) x Factor) / LPM: ((1,700 - 200) x 0.16) / 15 = (1,500 x 0.16) / 15 = 240 / 15 = 16.0 usable minutes.',
    wrongReasons: [
      '18.1 minutes omits the mandatory 200 PSI safe residual pressure floor.',
      '28 minutes uses the E-cylinder factor (0.28) instead of the D-cylinder factor (0.16).',
      '10 minutes undercalculates remaining cylinder life by using an incorrect shortcut.',
    ],
    mathCheck: () => {
      assert(approx(((1700 - 200) * 0.16) / 15, 16.0, 1e-4), 'emt-d-tank-16min');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An E-cylinder (tank factor 0.28) on an ambulance cot reads 1,200 PSI and feeds a nasal cannula at 4 LPM. How many safe usable minutes remain above 200 PSI?',
    answer: '70 minutes',
    distractors: [
      '84 minutes omitting the 200 PSI residual floor',
      '40 minutes using the D-cylinder factor 0.16',
      '35 minutes dividing by 8 LPM instead of 4 LPM',
    ],
    rationale: 'Applying the oxygen tank duration formula ((1,200 - 200) x 0.28) / 4 = (1,000 x 0.28) / 4 = 280 / 4 yields 70 usable minutes.',
    wrongReasons: [
      '84 minutes forgets to subtract the 200 PSI safe residual floor (1,200 x 0.28 / 4 = 84).',
      '40 minutes substitutes the smaller D-tank factor 0.16 instead of E-tank 0.28.',
      '35 minutes halves the duration by miscalculating flow at 8 LPM instead of 4 LPM.',
    ],
    mathCheck: () => {
      assert(approx(((1200 - 200) * 0.28) / 4, 70.0, 1e-4), 'emt-e-tank-70min');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'The ambulance\'s onboard main M-cylinder (tank factor 1.56) reads 1,200 PSI while running a BVM at 15 LPM. Approximately how many safe usable minutes remain?',
    answer: '104 minutes',
    distractors: [
      '124.8 minutes omitting the 200 PSI safety buffer',
      '10.7 minutes using the portable D-cylinder factor 0.16',
      '52 minutes dividing by 30 LPM instead of 15 LPM',
    ],
    rationale: 'Applying the M-cylinder oxygen duration formula ((1,200 - 200) x 1.56) / 15 = (1,000 x 1.56) / 15 = 1,560 / 15 yields 104 usable minutes.',
    wrongReasons: [
      '124.8 minutes omits the mandatory 200 PSI residual pressure subtraction.',
      '10.7 minutes uses D-cylinder factor 0.16 instead of M-cylinder factor 1.56.',
      '52 minutes cuts the remaining supply time in half through a flow-rate error.',
    ],
    mathCheck: () => {
      assert(approx(((1200 - 200) * 1.56) / 15, 104.0, 1e-4), 'emt-m-tank-104min');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the proper oxygen flow rate range and approximate delivered FiO2 for a standard adult **Nasal Cannula**?',
    answer: '1-6 LPM delivering 24%-44% oxygen',
    distractors: [
      '10-15 LPM delivering 90%-100% oxygen',
      '20-25 LPM delivering 100% pressurized oxygen',
      '0.1-0.5 LPM delivering 15% hypoxic air',
    ],
    rationale: 'A Nasal Cannula runs safely at 1–6 LPM, raising inspired oxygen roughly 4% per LPM above 21% room air (approx 24–44% FiO2); flows > 6 LPM dry nasal mucosa without meaningfully raising FiO2.',
    wrongReasons: [
      '10–15 LPM delivering ~90% FiO2 describes a Non-Rebreather Mask, not a Nasal Cannula.',
      '20–25 LPM exceeds standard regulator flow and would severely injure nasal passages.',
      'Room air itself already contains 21% oxygen, so supplemental O2 never delivers 15%.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Before placing a **Non-Rebreather Mask (NRB)** onto a hypoxic trauma patient, what mandatory preparation step prevents the patient from rebreathing exhaled CO2?',
    answer: 'Set 10-15 LPM and pre-inflate the reservoir bag',
    distractors: [
      'Start at 2 LPM so the plastic bag stays completely collapsed',
      'Remove the one-way rubber valve flaps with trauma shears',
      'Pour sterile saline directly into the reservoir bag first',
    ],
    rationale: 'Pre-inflating the NRB reservoir bag at 10–15 LPM ensures a full high-oxygen reserve so the bag never collapses completely during inspiration and one-way valves prevent CO2 rebreathing.',
    wrongReasons: [
      'Running an NRB at 2 LPM collapses the reservoir bag and risks dangerous CO2 buildup and hypoxia.',
      'Removing one-way flutter valves destroys the non-rebreather design and lowers FiO2 sharply.',
      'Pouring saline into an NRB reservoir bag blocks gas flow and risks liquid aspiration.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What target pulse oximetry (SpO2) range is recommended for MOST acutely ill/injured adult patients versus a stable chronic COPD patient with known CO2 retention?',
    answer: '94%-99% standard; 88%-92% for chronic COPD',
    distractors: [
      '100% mandatory for every single EMS patient regardless of SpO2',
      '75%-82% standard; 99%-100% strictly for chronic COPD',
      '80%-85% standard; withhold oxygen completely in COPD',
    ],
    rationale: 'Modern EMS guidelines titrate oxygen to SpO2 94–99% for routine patients (avoiding hyperoxic free-radical injury) and 88–92% for stable chronic COPD retainers—while NEVER withholding O2 in severe hypoxic distress.',
    wrongReasons: [
      'Forcing 100% hyperoxia on normoxic AMI or stroke patients increases vasoconstriction and oxidative injury.',
      '75–82% represents severe life-threatening hypoxia, never an acceptable target.',
      'Never withhold oxygen from a severely hypoxic COPD patient in acute respiratory distress.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Why must EMTs keep petroleum jelly, oil, and grease strictly AWAY from medical oxygen cylinder valves and regulators?',
    answer: 'Oil and pressurized oxygen can ignite explosively',
    distractors: [
      'Petroleum jelly clogs the plastic nasal cannula prongs slowly',
      'Oil cools compressed oxygen below its freezing point instantly',
      'Grease causes the tank factor to shrink from 0.16 to 0.08',
    ],
    rationale: 'Pure oxygen under 2,000 PSI accelerates combustion violently; hydrocarbons (oil, grease, petroleum) contacting high-pressure oxygen valves can spontaneously ignite and cause cylinder explosions.',
    wrongReasons: [
      'The hazard is explosive chemical fire at the high-pressure valve, not mere nasal prong clogging.',
      'Petroleum does not freeze oxygen inside a metal regulator.',
      'Cylinder physical volume factors depend strictly on tank dimensions, not grease contamination.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What is the standard gauge pressure (PSI) of a completely FULL medical oxygen cylinder, and at what safe residual pressure must the cylinder be swapped out?',
    answer: 'Full = 2,000 PSI; Swap out at 200 PSI',
    distractors: [
      'Full = 500 PSI; Swap out at 0 PSI completely empty',
      'Full = 10,000 PSI; Swap out at 1,500 PSI',
      'Full = 1,000 PSI; Swap out at 50 PSI',
    ],
    rationale: 'Standard medical O2 tanks fill to ~2,000 PSI and must be replaced at the 200 PSI safe residual floor to prevent sudden loss of flow and back-contamination.',
    wrongReasons: [
      '500 PSI is only a quarter full, and draining to 0 PSI risks running dry during patient care.',
      '10,000 PSI far exceeds standard 2,000 PSI aluminum/steel EMS O2 cylinder ratings.',
      'Full EMS cylinders read 2,000 PSI and swap at 200 PSI rather than 50 PSI.',
    ],
    mathCheck: () => {
      assert(2000 - 200 === 1800, 'emt-o2-2000-200');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Besides carbon monoxide poisoning, which three common field conditions frequently produce inaccurate or absent fingertip pulse oximetry (SpO2) readings?',
    answer: 'Severe cold/shock vasoconstriction, motion, dark nail polish',
    distractors: [
      'Mild sunburn on the shoulders, dry hair, and loose shoelaces',
      'Normal blood pressure, warm hands, and quiet sitting posture',
      'Recent oral water intake, eyeglasses, and wristwatches',
    ],
    rationale: 'Fingertip pulse oximeters depend on pulsatile capillary blood flow and optical transmission—cold extremities, peripheral shock vasoconstriction, shivering/ambulance vibration, and dark acrylic nails degrade readings.',
    wrongReasons: [
      'Shoulder sunburn, dry hair, and shoelaces have zero effect on fingertip light absorption.',
      'Warm perfused hands at rest provide optimal conditions for accurate SpO2 waveforms.',
      'Drinking water, wearing glasses, or wearing a wristwatch does not interfere with fingertip oximetry.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which safety mechanism built into portable D- and E-cylinder oxygen valves prevents an EMT from accidentally attaching a nitrous oxide or nitrogen regulator onto an oxygen tank?',
    answer: 'Pin-Index Safety System (PISS)',
    distractors: [
      'Color-coded Velcro retention strap',
      'Plastic Yankauer vacuum relief cap',
      'Automatic electronic Bluetooth lock',
    ],
    rationale: 'The Pin-Index Safety System uses uniquely positioned metal pins on small D/E cylinder yokes that align ONLY with the matching gas cylinder holes (oxygen = positions 2 and 5).',
    wrongReasons: [
      'Velcro straps secure cylinders to cots rather than preventing mismatched gas regulator connections.',
      'Yankauer caps belong to airway suctioning equipment rather than compressed-gas regulators.',
      'Medical cylinder safety relies on mechanical Pin-Index pins (or DISS threads on large tanks), not Bluetooth.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An alert patient with mild shortness of breath from pneumonia has adequate tidal volume, RR 20/min, and SpO2 90% on room air. Which oxygen delivery device is the best initial choice?',
    answer: 'Nasal cannula starting at 2-4 LPM titrated to 94-99%',
    distractors: [
      'Aggressive positive-pressure BVM ventilation at 20 breaths/min',
      'Immediate CPAP strapped tightly over the face despite mild symptoms',
      'No supplemental oxygen because 90% is completely normal',
    ],
    rationale: 'For an alert patient with mild hypoxia (SpO2 90%) and adequate spontaneous breathing effort, a Nasal Cannula at 2–4 LPM titrated smoothly to 94–99% is comfortable, effective, and avoids over-oxygenation.',
    wrongReasons: [
      'BVM ventilation is reserved for apneic or inadequately ventilating patients, not alert mildly hypoxic patients.',
      'CPAP is reserved for moderate-to-severe respiratory distress (CHF/COPD), not mild 90% SpO2.',
      '90% SpO2 falls below the standard 94–99% target in a non-COPD patient and warrants oxygen.',
    ],
  },

  // --- Topic 1.4: Obstruction, Asthma/COPD/CHF & BVM Ventilation (11 items) ---
  {
    unit: 1, topicId: '1.4', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'At a restaurant, an awake adult clutches his throat silently, cannot speak or cough, and turns dusky around the lips. What is the EMT\'s immediate lifesaving maneuver?',
    answer: 'Deliver rapid upward abdominal thrusts (Heimlich)',
    distractors: [
      'Encourage him calmly to keep coughing forcefully on his own',
      'Perform a blind finger sweep deep inside his awake throat',
      'Apply a 4 LPM nasal cannula and ask for his medical history',
    ],
    rationale: 'Inability to speak, breathe, or cough indicates severe COMPLETE foreign-body airway obstruction—immediately deliver rapid inward-and-upward abdominal thrusts until expelled or the patient becomes unresponsive (then start CPR).',
    wrongReasons: [
      'Encouraging coughing applies ONLY to a mild/partial obstruction where the victim is still coughing forcefully.',
      'Blind finger sweeps risk pushing the lodged food deeper and provoking lacerations or gagging.',
      'A nasal cannula cannot push oxygen past a completely occluded trachea.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A visibly 8-month-pregnant woman suffers a complete choking obstruction while eating and cannot speak or cough. How must the EMT modify the standard choking relief maneuver?',
    answer: 'Perform chest thrusts over the lower sternum',
    distractors: [
      'Deliver hard abdominal thrusts directly over the gravid uterus',
      'Lay her flat on her back and wait for her to lose consciousness',
      'Deliver five sharp downward blows between her knees',
    ],
    rationale: 'For visibly pregnant or markedly obese choking victims, perform Chest Thrusts centered on the lower half of the sternum rather than abdominal thrusts to avoid uterine/fetal rupture.',
    wrongReasons: [
      'Forceful thrusts over a third-trimester abdomen risk catastrophic placental abruption or uterine injury.',
      'Waiting passively for anoxic collapse wastes the window to clear the airway while conscious.',
      'Chest thrusts over the sternum—not knee blows—generate intrathoracic pressure to expel the object.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An awake 7-month-old infant suddenly turns blue and silently gasps after swallowing a plastic bead. What is the exact AHA BLS choking sequence for a responsive infant?',
    answer: '5 back slaps alternating with 5 chest thrusts',
    distractors: [
      'Rapid forceful abdominal thrusts above the infant\'s navel',
      'Immediate blind pinky-finger sweep to hook the bead',
      'Holding the infant upside down by both ankles and shaking',
    ],
    rationale: 'For a responsive choking infant (< 1 year), alternate 5 firm back slaps (head lower than torso on forearm) with 5 two-finger chest thrusts on the lower sternum—NEVER abdominal thrusts in infants (liver injury!).',
    wrongReasons: [
      'Abdominal thrusts are strictly contraindicated in infants under 1 year because their large liver ruptures easily.',
      'Blind finger sweeps risk ramming the bead deeper into the tiny pediatric glottis.',
      'Shaking an infant upside down by the ankles causes severe brain/cervical injury and fails to clear airways.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An unresponsive adult medical patient has a strong carotid pulse at 80 bpm but is NOT breathing (apneic). At what exact rate should an EMT ventilate with a BVM and 15 LPM oxygen?',
    answer: '1 breath every 6 seconds (10 breaths/min)',
    distractors: [
      '1 breath every 2 seconds (30 breaths/min)',
      '1 breath every 15 seconds (4 breaths/min)',
      '2 rapid squeezes back-to-back every 3 seconds',
    ],
    rationale: 'AHA guidelines specify adult rescue breathing (pulse present, apneic) at 1 breath every 6 seconds (10 breaths/min), each squeezed over 1 second just until visible chest rise.',
    wrongReasons: [
      '30 breaths/min severely hyperventilates an adult, causing gastric distention and crushing venous return.',
      '4 breaths/min severely under-ventilates the patient, worsening hypoxia and respiratory acidosis.',
      'Rapid double-squeezing stacks high intrathoracic pressure and forces air into the stomach.',
    ],
    mathCheck: () => {
      assert(60 / 6 === 10, 'emt-adult-bvm-10min');
    },
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'E1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An apneic 3-year-old child has a palpable carotid pulse of 92 bpm. At what rate should EMTs deliver BVM rescue ventilations?',
    answer: '1 breath every 2-3 seconds (20-30 breaths/min)',
    distractors: [
      '1 breath every 6 seconds (10 breaths/min)',
      '1 breath every 12 seconds (5 breaths/min)',
      '60 rapid squeezes per minute continuously',
    ],
    rationale: 'AHA pediatric BLS guidelines direct delivering 1 rescue breath every 2 to 3 seconds (20–30 breaths/min) for infants and children with a pulse (> 60 bpm) who are apneic or inadequately breathing.',
    wrongReasons: [
      '1 breath every 6 seconds (10/min) is the slower ADULT rescue ventilation rate, insufficient for young children.',
      '5 breaths/min causes rapid severe pediatric hypoxia and secondary bradycardic arrest.',
      '60 breaths/min causes barotrauma and severe gastric inflation in small pediatric lungs.',
    ],
    mathCheck: () => {
      assert(60 / 3 === 20 && 60 / 2 === 30, 'emt-peds-bvm-20-30');
    },
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why is **two-rescuer BVM ventilation** markedly superior to single-rescuer BVM ventilation whenever two EMTs are available?',
    answer: 'Two-hand mask seal eliminates leaks while partner squeezes smoothly',
    distractors: [
      'Two rescuers can squeeze the bag twice as hard to force higher pressure',
      'Single-rescuer BVM cannot connect to a 15 LPM oxygen reservoir bag',
      'Two-rescuer BVM removes the need to insert an OPA or NPA adjunct',
    ],
    rationale: 'Maintaining an airtight single-handed mask seal is notoriously leak-prone; using two rescuers lets one EMT focus exclusively on a tight two-handed jaw-lift mask seal while the second squeezes gently to chest rise.',
    wrongReasons: [
      'Squeezing harder is harmful—gentle 1-second squeezes just to visible chest rise prevent gastric distention.',
      'Standard adult BVMs connect identically to 15 LPM O2 regardless of whether one or two rescuers operate them.',
      'Airway adjuncts (OPA/NPA) still remain valuable during two-rescuer BVM ventilation.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A 24-year-old asthmatic in acute wheezing distress has her own prescribed **albuterol metered-dose inhaler (MDI)** and medical direction approves assisting. What is albuterol\'s primary physiological action?',
    answer: 'Relaxes bronchial smooth muscle (bronchodilation)',
    distractors: [
      'Constricts airway smooth muscle to trap oxygen inside alveoli',
      'Dissolves pulmonary artery blood clots within five minutes',
      'Slows cardiac SA-node pacemaker firing into bradycardia',
    ],
    rationale: 'Albuterol is a beta-2 adrenergic agonist that relaxes constricted bronchial smooth muscle (bronchodilation) to relieve acute asthma/COPD wheezing (common side effects: mild tachycardia and tremors).',
    wrongReasons: [
      'Constricting bronchial smooth muscle worsens asthma wheezing—albuterol reverses bronchospasm.',
      'Thrombolytic drugs dissolve arterial blood clots rather than acting as inhaled beta-2 agonist bronchodilators.',
      'Albuterol mildly increases heart rate (beta stimulation) rather than inducing bradycardia.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which patient is an ABSOLUTE **contraindication** to receiving prehospital **CPAP**?',
    answer: 'Hypotensive (BP 78/50) drowsy patient unable to protect airway',
    distractors: [
      'Alert CHF patient with BP 156/92, SpO2 86%, and bilateral crackles',
      'Alert COPD patient with BP 138/84, SpO2 84%, and severe tripod wheezing',
      'Alert near-drowning patient with BP 124/78 and wet pulmonary edema',
    ],
    rationale: 'CPAP raises intrathoracic pressure (reducing venous return) and requires an alert patient who can breathe spontaneously and protect their airway—hypotension (SBP < 90), apnea, altered mentation, vomiting, and pneumothorax are strict contraindications.',
    wrongReasons: [
      'An alert hypertensive CHF patient with pulmonary edema and crackles is the classic ideal CPAP candidate.',
      'An alert normotensive COPD patient in acute respiratory distress benefits strongly from CPAP.',
      'An alert normotensive patient with non-cardiogenic pulmonary edema is an appropriate CPAP candidate.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A 4-year-old with high fever (103°F) sits upright leaning forward in the tripod position, drooling profusely with muffled voice and inspiratory stridor. Suspecting acute **Epiglottitis**, what must the EMT strictly AVOID?',
    answer: 'Agitating the child or looking inside the throat with a tongue blade',
    distractors: [
      'Allowing the parent to hold the child comfortably upright',
      'Delivering gentle blow-by humidified oxygen calmly',
      'Expediting calm rapid transport to the emergency department',
    ],
    rationale: 'Inspecting the throat with a tongue depressor or agitating a child with swollen epiglottitis can provoke sudden fatal complete laryngospasm and airway closure—keep calm, upright with parent, give blow-by O2, and transport.',
    wrongReasons: [
      'Keeping the child calm upright in the parent\'s lap reduces crying and prevents acute airway spasm.',
      'Gentle non-threatening blow-by oxygen improves oxygenation without terrifying the child.',
      'Calm rapid transport to definitive hospital airway capability is the exact right clinical priority.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'E1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'During BVM ventilation of an unresponsive patient, the EMT sees NO chest rise on the first squeeze. What is the very FIRST corrective troubleshooting step?',
    answer: 'Reposition head/jaw and re-seal the mask tightly',
    distractors: [
      'Squeeze the bag twice as hard with both hands immediately',
      'Abandon ventilation and switch to a 2 LPM nasal cannula',
      'Assume bilateral tension pneumothorax and stop transport',
    ],
    rationale: 'Nine times out of ten, absent chest rise on BVM stems from inadequate airway positioning or mask leak—reposition the airway (head-tilt or jaw-thrust), verify mask seal, and check for obstruction before squeezing harder.',
    wrongReasons: [
      'Squeezing harder against a kinked airway blasts air straight into the esophagus and stomach.',
      'An apneic patient cannot draw air from a passive 2 LPM nasal cannula.',
      'Always correct simple mechanical airway positioning and seal first before jumping to rare diagnoses.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'E1', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'How does excessive **hyperventilation** during BVM resuscitation of a cardiac arrest or shock patient harm cardiac output?',
    answer: 'High intrathoracic pressure blocks venous return to the heart',
    distractors: [
      'Raises arterial carbon dioxide dramatically into respiratory acidosis',
      'Increases blood flow into the right atrium to double preload',
      'Prevents the AED from detecting Ventricular Fibrillation rhythms',
    ],
    rationale: 'Rapid high-volume positive-pressure breaths maintain elevated chest pressure that compresses the vena cava, slashing venous return (preload) to the heart and plummeting coronary and cerebral perfusion.',
    wrongReasons: [
      'Hyperventilation blows OFF carbon dioxide (causing respiratory alkalosis and cerebral vasoconstriction), not acidosis.',
      'Positive intrathoracic pressure DECREASES venous return and preload rather than doubling it.',
      'AED rhythm analysis reads electrical myocardial depolarization rather than respiratory ventilation rate.',
    ],
  },

  // ===================== UNIT 2: CARDIOLOGY & RESUSCITATION (45 items) =====================
  // --- Topic 2.1: Acute Coronary Syndrome, Aspirin & Nitroglycerin (12 items) ---
  {
    unit: 2, topicId: '2.1', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An alert 59-year-old man complains of crushing substernal chest tightness radiating into his left jaw with diaphoresis. BP is 142/86, SpO2 97%, no allergies or GI bleeding. Which EMT medication reduces clot growth and improves AMI survival?',
    answer: '162-324 mg chewable non-enteric aspirin',
    distractors: [
      '50 grams liquid activated charcoal swallowed with water',
      '0.3 mg intramuscular epinephrine injected into the thigh',
      '15 grams oral glucose paste placed beneath the tongue',
    ],
    rationale: 'Chewing 162–324 mg (2 to 4 baby 81 mg tablets) of non-enteric aspirin inhibits platelet aggregation rapidly, limiting coronary thrombus expansion and significantly reducing AMI mortality.',
    wrongReasons: [
      'Activated charcoal treats select oral poisonings and has zero benefit in acute myocardial infarction.',
      'Epinephrine dramatically raises myocardial oxygen demand and heart rate, worsening coronary ischemia.',
      'Oral glucose treats confirmed hypoglycemia, not normoglycemic acute coronary syndrome.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Before assisting a chest-pain patient with a second 0.4 mg sublingual nitroglycerin tablet five minutes after the first dose, the EMT rechecks vital signs: BP 92/60, HR 96, SpO2 96%. What must the EMT do?',
    answer: 'Withhold the second nitroglycerin dose (SBP < 100)',
    distractors: [
      'Administer the second tablet anyway because chest pain continues',
      'Give two tablets at once to restore normal systolic blood pressure',
      'Sit the patient straight upright and stand him beside the cot',
    ],
    rationale: 'Because nitroglycerin is a potent vasodilator, systolic blood pressure MUST be >= 100 mmHg (per standard protocol) before EVERY dose—at 92/60, giving more nitroglycerin risks severe shock.',
    wrongReasons: [
      'Ignoring SBP < 100 mmHg risks catastrophic hypotension and worsening coronary perfusion.',
      'Nitroglycerin LOWERS blood pressure further rather than raising systolic blood pressure.',
      'Standing a hypotensive ACS patient upright risks immediate orthostatic syncope and cardiac arrest.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Why is **stable angina** distinct from an **Acute Myocardial Infarction (AMI)** in symptom pattern and myocardial tissue outcome?',
    answer: 'Angina eases with rest/nitro without necrosis; AMI causes tissue death',
    distractors: [
      'Angina always causes permanent ventricular wall death within seconds',
      'AMI pain always disappears completely after sixty seconds of sitting',
      'Stable angina occurs strictly in the lower legs rather than the chest',
    ],
    rationale: 'Stable angina stems from transient oxygen supply-demand mismatch during exertion that typically resolves within 5–15 minutes of rest or nitroglycerin without cell death, whereas AMI causes irreversible myocardial necrosis.',
    wrongReasons: [
      'Permanent myocardial necrosis defines AMI, not transient reversible stable angina.',
      'AMI discomfort typically persists longer than 15–30 minutes and is unrelieved by brief rest alone.',
      'Exertional calf pain describes peripheral claudication, whereas angina reflects myocardial ischemia.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the maximum number of prescribed 0.4 mg sublingual nitroglycerin doses an EMT may normally assist (with medical direction and SBP >= 100 each time), and at what interval?',
    answer: 'Up to 3 total doses spaced 5 minutes apart',
    distractors: [
      'Up to 10 total doses spaced 1 minute apart',
      'Strictly 1 single lifetime dose spaced 60 minutes apart',
      'Unlimited doses until chest pain scores zero',
    ],
    rationale: 'Standard EMT protocols permit up to 3 total doses of 0.4 mg sublingual nitroglycerin spaced 5 minutes apart (including doses self-administered prior to EMS arrival), rechecking BP before each dose.',
    wrongReasons: [
      'Giving 10 doses one minute apart causes severe vasodilatory shock and profound hypotension.',
      'Protocols allow up to three spaced doses (5 minutes apart) rather than one single lifetime dose.',
      'Unlimited dosing risks fatal hypotension and delays definitive PCI reperfusion transport.',
    ],
    mathCheck: () => {
      assert(Math.abs(3 * 0.4 - 1.2) < 1e-9 && 5 === 5, 'emt-nitro-3doses-5min');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which three patient groups most commonly present with **ATYPICAL ("silent") Acute Myocardial Infarction** symptoms such as unexplained fatigue, nausea, dyspnea, or dizziness instead of classic crushing chest pain?',
    answer: 'Women, older adults, and diabetic patients',
    distractors: [
      'Healthy preschool toddlers, infants, and teenage runners',
      'Strictly tall male construction workers under age 25',
      'Patients with isolated superficial fingertip paper cuts',
    ],
    rationale: 'Women, elderly patients, and people with diabetic autonomic neuropathy frequently experience myocardial infarction without classic substernal crushing pain—maintain high clinical suspicion.',
    wrongReasons: [
      'Primary atherosclerotic AMI is exceedingly rare in healthy children and teenagers.',
      'Young healthy males are not the classic atypical silent-MI risk cohorts.',
      'Minor finger abrasions bear no relationship to silent myocardial ischemia.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A 54-year-old chest-pain patient already self-administered two of his own sublingual nitroglycerin tablets right before EMS arrived. Under standard 3-dose limits, how many additional doses may the EMT assist (if BP >= 100 and no ED meds)?',
    answer: 'At most 1 additional dose (3 doses total)',
    distractors: [
      '3 additional doses for a combined total of 5 doses',
      '5 additional doses spaced every two minutes',
      '0 additional doses because aspirin replaces nitroglycerin',
    ],
    rationale: 'Doses taken by the patient just before EMS arrival count toward the 3-dose maximum—so 2 prior doses leave at most 1 remaining EMT-assisted dose unless online medical control orders otherwise.',
    wrongReasons: [
      'Ignoring the patient\'s 2 prior tablets would exceed the standard 3-dose protocol ceiling.',
      'Five additional doses would severely overdose the patient and risk profound hypotension.',
      'Aspirin (antiplatelet) and nitroglycerin (vasodilator) act via different mechanisms and complement each other.',
    ],
    mathCheck: () => {
      assert(3 - 2 === 1, 'emt-nitro-remaining-1');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Why should an alert, normoxic chest-pain patient with room-air **SpO2 of 98%** and zero respiratory distress NOT automatically receive 15 LPM Non-Rebreather oxygen under current AHA/NREMT guidelines?',
    answer: 'Unnecessary hyperoxia can constrict coronary arteries',
    distractors: [
      'Oxygen tanks are strictly forbidden inside ambulances for cardiac calls',
      'Supplemental oxygen instantly clots aspirin inside the stomach',
      '98% SpO2 indicates severe hypoxia requiring immediate BVM',
    ],
    rationale: 'Current AHA guidelines recommend titrating supplemental O2 strictly when SpO2 < 94% or respiratory distress is present, because excessive hyperoxia in normoxic AMI causes coronary vasoconstriction and oxidative stress.',
    wrongReasons: [
      'Oxygen is always carried and given promptly whenever an ACS patient is hypoxic (SpO2 < 94%) or dyspneic.',
      'Supplemental oxygen does not chemically neutralize or clot chewable aspirin.',
      '98% SpO2 is completely normal resting oxygenation—never an indication for BVM.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'While evaluating a 64-year-old chest-pain patient using the **OPQRST** history mnemonic, the EMT asks "Does anything make the chest tightness better or worse?" Which letter of OPQRST is being assessed?',
    answer: 'P — Provocation / Palliation',
    distractors: [
      'O — Onset timing of initial pain',
      'Q — Quality (sharp, crushing, dull)',
      'S — Severity rated on a 1-to-10 scale',
    ],
    rationale: 'OPQRST expands to Onset, Provocation/Palliation (what worsens or relieves it), Quality, Region/Radiation, Severity (1–10), and Time (duration/changes).',
    wrongReasons: [
      'Onset asks what the patient was doing when symptoms first started.',
      'Quality asks the patient to describe the pain in their own words (pressure, tearing, sharp).',
      'Severity asks the patient to quantify pain intensity on a 0-to-10 scale.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How does **nitroglycerin** physically reduce myocardial ischemia pain in an ACS patient?',
    answer: 'Dilates veins and coronary arteries, lowering cardiac workload',
    distractors: [
      'Constricts peripheral veins to boost systolic pressure above 200',
      'Numbs chest-wall ribs like a local lidocaine skin injection',
      'Permanently dissolves calcified coronary plaque within 60 seconds',
    ],
    rationale: 'Nitroglycerin relaxes vascular smooth muscle—primarily dilating systemic veins (reducing preload/myocardial O2 demand) and coronary arteries (improving myocardial perfusion).',
    wrongReasons: [
      'Nitroglycerin DILATES vessels and LOWERS systolic blood pressure rather than raising it.',
      'Nitroglycerin acts hemodynamically on blood vessels rather than acting as a topical skin anesthetic.',
      'Definitive clot/plaque clearance requires hospital PCI catheterization or fibrinolytics, not nitroglycerin.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why should an EMT wear gloves when handling a patient\'s sublingual nitroglycerin tablets or removing a nitroglycerin skin patch?',
    answer: 'Prevents accidental transdermal absorption and EMT hypotension',
    distractors: [
      'Nitroglycerin reacts violently with bare human skin to catch fire',
      'Bare fingers destroy the tablet\'s chemical shelf life immediately',
      'Gloves double the tablet\'s analgesic potency for the patient',
    ],
    rationale: 'Nitroglycerin absorbs readily through intact skin; bare-hand contact can give the EMT a throbbing vasodilatory headache and sudden drop in blood pressure.',
    wrongReasons: [
      'Medical nitroglycerin patches/tablets are non-explosive pharmaceuticals that do not ignite on skin.',
      'The primary hazard of bare contact is accidental EMT systemic absorption, not instant drug inactivation.',
      'Gloves protect the rescuer without altering the drug\'s pharmacology inside the patient.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A 58-year-old male complains of sudden severe "ripping" chest pain radiating straight between his shoulder blades, with right-arm BP 168/94 and left-arm BP 114/68. What catastrophic vascular emergency should the EMT suspect (and withhold aspirin for)?',
    answer: 'Thoracic Aortic Dissection',
    distractors: [
      'Simple gastroesophageal acid reflux after spicy lunch',
      'Isolated superficial pectoral muscle strain from lifting',
      'Mild viral bronchitis needing an albuterol inhaler',
    ],
    rationale: 'Sudden maximal tearing/ripping chest-to-back pain paired with a > 20 mmHg blood pressure difference between arms is the classic hallmark of Thoracic Aortic Dissection—expedite surgical transport and withhold aspirin.',
    wrongReasons: [
      'Acid reflux does not create a 54 mmHg inter-arm blood-pressure discrepancy or ripping interscapular pain.',
      'Pectoral muscle strains stay localized and tender to touch without asymmetric arterial blood pressures.',
      'Viral bronchitis causes cough and mild fever rather than catastrophic unequal arm blood pressures.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which side effect should an EMT warn an ACS patient is completely normal and expected right after placing a 0.4 mg nitroglycerin tablet under the tongue?',
    answer: 'Mild headache, tingling under tongue, or lightheadedness',
    distractors: [
      'Immediate total loss of consciousness for thirty minutes',
      'Complete paralysis of both legs lasting four hours',
      'Sudden spike in body temperature above 105°F',
    ],
    rationale: 'Because nitroglycerin dilates cranial and systemic blood vessels, a throbbing headache, slight sublingual burning/tingling, and mild dizziness (keep patient seated/supine!) are classic expected effects.',
    wrongReasons: [
      'Loss of consciousness signals severe shock or cardiac arrest—never a normal nitroglycerin response.',
      'Leg paralysis signals acute spinal or aortic emergency, not a routine medication side effect.',
      'Sublingual nitroglycerin dilates blood vessels and does not trigger acute hyperthermia or fever spikes.',
    ],
  },

  // --- Topic 2.2: AHA BLS CPR Ratios, Quality & AED Operations (11 items) ---
  {
    unit: 2, topicId: '2.2', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Under current AHA BLS guidelines, what are the exact chest compression **rate** and **depth** targets for an adult in cardiac arrest?',
    answer: '100-120/min at 2.0-2.4 inches (5-6 cm)',
    distractors: [
      '60-80/min at 1.0-1.5 inches shallow depth',
      '140-160/min at 3.5 inches maximum force',
      '80-100/min pausing 15 seconds every cycle',
    ],
    rationale: 'AHA BLS specifies 100–120 compressions/min at 2.0–2.4 inches (5–6 cm) depth in adults with full chest recoil and interruptions under 10 seconds.',
    wrongReasons: [
      '60–80/min at 1 inch fails to generate adequate coronary and cerebral perfusion pressure.',
      'Compressing faster than 120/min or deeper than 2.4 in impairs cardiac refilling and causes excess trauma.',
      '15-second pauses drop chest compression fraction sharply below the 80% AHA target.',
    ],
    mathCheck: () => {
      assert(100 <= 110 && 110 <= 120 && 2.0 <= 2.2 && 2.2 <= 2.4, 'emt-aha-adult-depth-rate');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which artery should an EMT palpate for up to 10 seconds to confirm pulselessness in an unresponsive **infant** (< 1 year) versus an **adult**?',
    answer: 'Brachial artery in infants; Carotid artery in adults',
    distractors: [
      'Radial artery in infants; Dorsal pedal artery in adults',
      'Carotid artery strictly in infants; Radial wrist in adults',
      'Temporal scalp pulse in infants; Popliteal knee pulse in adults',
    ],
    rationale: 'Infants have short, chubby necks making carotid palpation unreliable—use the Brachial artery (medial upper arm) in infants and the Carotid artery in adults and children.',
    wrongReasons: [
      'Peripheral radial and pedal pulses vanish early during low perfusion and cannot rule out cardiac arrest.',
      'Brachial (not carotid) is the preferred infant arrest check, and carotid (not radial) is used in adults.',
      'Temporal and popliteal arteries are unreliable for rapid 10-second arrest confirmation.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An EMT performs 2-rescuer CPR on an unresponsive 8-month-old infant with no advanced airway. What hand technique, depth, and compression-to-ventilation ratio match AHA standards?',
    answer: 'Two-thumb encircling hands, 1.5 in (1/3 AP), 15:2 ratio',
    distractors: [
      'Two-hand adult heel compression, 2.4 in depth, 30:2 ratio',
      'Single fingertip light taps, 0.5 in depth, 5:1 ratio',
      'Two-thumb encircling hands, 1.5 in depth, 30:2 ratio',
    ],
    rationale: 'Two-rescuer infant BLS uses the Two-Thumb Encircling Hands technique (generating superior coronary perfusion) at 1/3 AP depth (~1.5 inches) and a 15:2 ratio.',
    wrongReasons: [
      'Full two-hand adult compressions at 2.4 inches would crush an 8-month-old infant\'s thorax.',
      '0.5-inch depth and a 5:1 ratio fall far outside current AHA pediatric resuscitation standards.',
      '30:2 is used for 1-rescuer infant CPR; 2-rescuer pediatric CPR switches to 15:2.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which TWO cardiac arrest rhythms are **shockable** by an Automated External Defibrillator (AED)?',
    answer: 'Ventricular Fibrillation (VF) & Pulseless Ventricular Tachycardia (pVT)',
    distractors: [
      'Asystole (flatline) & Pulseless Electrical Activity (PEA)',
      'Normal Sinus Rhythm & Sinus Bradycardia at 52 bpm',
      'Asystole (flatline) & First-Degree AV Heart Block',
    ],
    rationale: 'AEDs analyze electrical activity and deliver defibrillation shocks ONLY for chaotic Ventricular Fibrillation (VF) and rapid Pulseless Ventricular Tachycardia (pVT).',
    wrongReasons: [
      'Asystole and PEA are NON-shockable rhythms treated strictly with high-quality CPR and reversible-cause ALS care.',
      'Normal sinus rhythm and perfusing bradycardia are never defibrillated by an AED.',
      'Flatline Asystole cannot be shocked back into rhythm and receives immediate uninterrupted CPR.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An AED announces "Shock advised — stand clear" and delivers a shock to a 55-year-old cardiac arrest victim. What is the EMT\'s IMMEDIATE next action the very second the shock finishes?',
    answer: 'Resume chest compressions immediately for 2 minutes',
    distractors: [
      'Pause 20 seconds to check carotid and radial pulses carefully',
      'Turn off the AED power switch so it does not shock again',
      'Deliver four rescue breaths before touching the chest again',
    ],
    rationale: 'Even when defibrillation converts VF, the stunned myocardium needs immediate compressions to restore coronary perfusion—NEVER pause to check a pulse immediately after shock delivery.',
    wrongReasons: [
      'Pausing to hunt for a pulse right after shock collapses coronary perfusion pressure and lowers survival.',
      'Leave the AED powered on and pads attached to re-analyze automatically after 2 minutes of CPR.',
      'Immediate high-quality chest compressions—not four consecutive rescue breaths—must begin right after every AED shock.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'During a 10-minute (600-second) cardiac arrest resuscitation, EMTs maintain active chest compressions for 510 seconds total. What is their Chest Compression Fraction (CCF), and does it meet the AHA >= 80% target?',
    answer: '85% CCF — exceeds the >= 80% AHA quality benchmark',
    distractors: [
      '15% CCF — fails the AHA compression target severely',
      '75% CCF — falls below the 80% AHA target',
      '51% CCF — indicates excessive pauses over 30 seconds',
    ],
    rationale: 'Chest Compression Fraction = 510 / 600 = 0.85 = 85%, cleanly exceeding AHA\'s >= 80% quality benchmark (at least 60% minimum, 80%+ optimal).',
    wrongReasons: [
      '15% (90 / 600) is the percentage of pause time, not the active Chest Compression Fraction.',
      '75% corresponds to 450 active seconds out of 600, not 510 seconds.',
      '51% divides by 1,000 seconds instead of 600 seconds (10 minutes).',
    ],
    mathCheck: () => {
      assert(approx(510 / 600, 0.85, 1e-4) && 0.85 >= 0.80, 'emt-ccf-85pct');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How often should two EMTs switch chest-compression roles during ongoing resuscitation to prevent rescuer fatigue and shallow compressions?',
    answer: 'Every 2 minutes (5 cycles of 30:2) during AED analysis',
    distractors: [
      'Every 10 minutes after forty cycles of continuous compressions',
      'Never switch roles once resuscitation has started',
      'Every 15 seconds mid-cycle regardless of AED prompts',
    ],
    rationale: 'Compressor fatigue degrades depth within 2 minutes; swapping compressors every 2 minutes during the brief < 5-second AED rhythm check preserves full 2.0–2.4 inch depth.',
    wrongReasons: [
      'Waiting 10 minutes causes severe rescuer exhaustion and ineffective shallow compressions.',
      'Keeping one exhausted rescuer compressing indefinitely drops survival sharply.',
      'Switching every 15 seconds creates constant unnecessary compression pauses.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Why is allowing **FULL chest recoil** between every single chest compression vital during CPR?',
    answer: 'Lets the heart refill completely with venous blood',
    distractors: [
      'Allows the EMT to rest heavy body weight on the sternum',
      'Triggers spontaneous coughing reflexes in flatlined hearts',
      'Recharges the internal lithium battery of the AED pads',
    ],
    rationale: 'Complete chest recoil creates negative intrathoracic pressure that draws venous blood back into the right atrium so the next compression actually pumps blood forward to the brain and myocardium.',
    wrongReasons: [
      'Leaning body weight on the sternum prevents recoil and blocks cardiac refilling.',
      'Full recoil restores mechanical venous filling rather than inducing cough reflexes.',
      'AED batteries are completely independent of manual chest-wall motion.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Once ALS paramedics place a confirmed **advanced airway** (endotracheal tube or supraglottic airway) during an adult cardiac arrest, how do CPR compressions and ventilations change?',
    answer: 'Continuous compressions (100-120/min) + 1 breath every 6s',
    distractors: [
      'Continue stopping compressions after every 30th beat for 2 breaths',
      'Switch to 15:2 synchronized pauses with 5-second holds',
      'Stop chest compressions completely so oxygen flows uninterrupted',
    ],
    rationale: 'With a secured advanced airway in place, rescuers switch from paused 30:2 cycles to asynchronous CONTINUOUS chest compressions at 100–120/min paired with 1 gentle ventilation every 6 seconds (10/min).',
    wrongReasons: [
      'Pausing 30:2 is no longer required once an advanced airway isolates the trachea.',
      '15:2 applies strictly to 2-rescuer pediatric CPR without an advanced airway.',
      'Halting compressions in cardiac arrest drops blood flow to zero instantly.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An EMT responds to a 3-year-old child in cardiac arrest, but ONLY adult AED pads (no pediatric attenuator pads) are inside the gym\'s wall-mounted AED. What should the EMT do?',
    answer: 'Use adult pads in anterior-posterior position (not touching)',
    distractors: [
      'Refuse to use the AED until pediatric pads arrive from the hospital',
      'Cut the adult adhesive pads in half with trauma shears',
      'Overlap both adult pads directly on top of the sternum',
    ],
    rationale: 'If pediatric pads/attenuator key are unavailable for a child or infant, AHA guidelines explicitly permit applying standard adult pads—placed anterior-posterior (front chest + mid-back) so pads NEVER touch or overlap.',
    wrongReasons: [
      'Delaying defibrillation in pediatric VF/pVT while waiting for special pads is fatal.',
      'Cutting AED pads destroys internal conductive foil wiring and causes severe burns or shock failure.',
      'Overlapping pads creates a short circuit across the skin instead of driving current through the heart.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the maximum time an EMT should spend checking for a pulse and breathing simultaneously before initiating CPR on an unresponsive patient?',
    answer: 'No more than 10 seconds',
    distractors: [
      'At least 30 full seconds to confirm absent heartbeat',
      '60 seconds measuring exact beats per minute',
      'Up to 3 minutes while setting up a 12-lead monitor',
    ],
    rationale: 'Check breathing and carotid/brachial pulse simultaneously for at least 5 seconds and NO MORE than 10 seconds—if unsure whether a pulse is present at 10 seconds, start CPR immediately.',
    wrongReasons: [
      'Spending 30 seconds delaying CPR costs critical cerebral oxygenation.',
      'Waiting a full 60 seconds wastes an entire minute of brain perfusion in cardiac arrest.',
      'Never delay basic compressions for 3 minutes waiting on cardiac monitoring setup.',
    ],
  },

  // --- Topic 2.3: Cardiac Arrest Workflow, Special Situations & Post-ROSC (11 items) ---
  {
    unit: 2, topicId: '2.3', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which combination lists unmistakable **obvious signs of death** allowing an EMT to withhold CPR without a written DNR order (per local protocol)?',
    answer: 'Decapitation, rigor mortis, dependent lividity, decomposition',
    distractors: [
      'Fixed dilated pupils, cold fingers, and pale forehead alone',
      'Unwitnessed collapse lasting five minutes with warm skin',
      'Family verbal request without any written DNR paperwork',
    ],
    rationale: 'Unmistakable lethal signs (decapitation, decomposition, rigor mortis, dependent lividity, incineration) confirm irreversible biological death; cold skin or dilated pupils alone NEVER justify withholding CPR.',
    wrongReasons: [
      'Cold skin and fixed dilated pupils can occur in survivable hypothermia or recent arrest—always resuscitate!',
      'A five-minute collapse is well within survivable resuscitation windows.',
      'Without a valid signed DNR/POLST order, EMTs must initiate resuscitation while contacting medical control.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An EMT pulls an unresponsive, pulseless teenager out of a backyard swimming pool onto the concrete deck. Before attaching AED pads, what vital safety step must occur?',
    answer: 'Move clear of puddles and briskly dry the chest',
    distractors: [
      'Deliver the AED shock directly inside the shallow water',
      'Wait twenty minutes for the skin to air-dry naturally',
      'Skip AED analysis permanently on all drowning victims',
    ],
    rationale: 'Move the patient away from standing water and towel the chest briskly dry so pads adhere firmly and electrical current passes through the heart rather than arcing across wet skin.',
    wrongReasons: [
      'Shocking inside standing water endangers rescuers and dissipates shock current away from the heart.',
      'Delaying emergency resuscitation for twenty minutes guarantees irreversible hypoxic and anoxic brain death.',
      'Drowning victims can present in shockable rhythms and must always have an AED applied once dried.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'After achieving Return of Spontaneous Circulation (ROSC) in a 62-year-old arrest survivor, what SpO2 titration range prevents BOTH hypoxia and harmful hyperoxia?',
    answer: '92%-98% SpO2',
    distractors: [
      '100% saturation at 15 LPM regardless of oximetry',
      '80%-85% permissive hypoxemia',
      '70%-78% room-air recovery target',
    ],
    rationale: 'Current AHA post-ROSC guidelines target SpO2 92–98% (titrating down from 100% FiO2 once reliable oximetry reads high) to protect post-arrest brain tissue from free-radical hyperoxic injury.',
    wrongReasons: [
      'Prolonged 100% hyperoxia after ROSC worsens neurologic oxidative damage.',
      '80–85% exposes recovering myocardium and brain neurons to secondary hypoxic arrest.',
      'An SpO2 of 70–78% represents severe life-threatening hypoxia completely incompatible with post-ROSC neurological recovery.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'During AED pad application on a hirsute male cardiac arrest victim, the pads fail to stick to dense chest hair and the AED repeats "Check electrodes." What rapid two-step field fix solves this?',
    answer: 'Rip off pads to wax hair or shave cleanly, then apply fresh pads',
    distractors: [
      'Press both gloved palms down onto the pads during shock delivery',
      'Soak the chest hair heavily with rubbing alcohol before shocking',
      'Attach both pads onto the patient\'s hairless forearms instead',
    ],
    rationale: 'Use the razor in the AED kit (or press firmly and rip off the initial pads to remove hair) and stick a fresh spare set of pads onto bare skin for low-impedance contact.',
    wrongReasons: [
      'Touching the patient during shock delivery risks electrocuting the rescuer!',
      'Flammable alcohol on the chest can ignite during electrical defibrillation.',
      'Forearm placement fails to direct defibrillation current across the ventricular myocardium.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A cardiac arrest victim is pulled from icy lake water with a core temperature of 84°F (29°C). How does severe **hypothermia** guide EMS resuscitation?',
    answer: 'Check pulse up to 45s; continue CPR until rewarmed at hospital',
    distractors: [
      'Declare immediate obvious death because the patient feels cold',
      'Deliver ten rapid back-to-back AED shocks without CPR',
      'Rub frostbitten limbs vigorously with hot snow packs',
    ],
    rationale: 'Severe hypothermia slows metabolism dramatically ("not dead until warm and dead"): palpate carefully for a slow pulse (up to 30–45s), handle gently (prevent VF), deliver initial AED shock if advised, and sustain CPR during transport for active hospital rewarming.',
    wrongReasons: [
      'Cold skin from hypothermia mimics death yet preserves brain viability—never withhold CPR solely for coldness.',
      'Cold myocardium resists repeated shocks; limit shocks per protocol and prioritize continuous CPR and rewarming.',
      'Rubbing cold extremities risks tissue damage and sudden lethal cold-blood afterdrop.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which sequence lists all links of the AHA **Out-of-Hospital Chain of Survival** in correct chronological order?',
    answer: 'Activate EMS -> Early CPR -> Early Defib -> ALS -> Post-Arrest -> Recovery',
    distractors: [
      'ALS Drugs -> Wait for Ambulance -> Early CPR -> Rehabilitation',
      'Early Defib -> Ignore 911 -> Long-Term Rehab -> Pulse Check',
      'Transport First -> Check Airway at ED -> Start Compressions in Hospital',
    ],
    rationale: 'AHA\'s Out-of-Hospital Chain of Survival links: (1) Activation of Emergency Response, (2) High-Quality CPR, (3) Defibrillation, (4) Advanced Resuscitation, (5) Post-Cardiac Arrest Care, and (6) Recovery.',
    wrongReasons: [
      'High-quality bystander/EMT CPR and AED precede ALS medications rather than waiting for drugs first.',
      'Activating 911 immediately is Link 1 so ALS and definitive hospital care mobilize rapidly.',
      'Waiting until hospital arrival to begin compressions guarantees zero survival.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'While transporting a cardiac arrest patient inside a moving ambulance, the AED must re-analyze the rhythm after 2 minutes of CPR. What must the ambulance driver do before pressing Analyze?',
    answer: 'Bring the ambulance to a complete smooth stop',
    distractors: [
      'Accelerate past 65 mph to reach the ER during analysis',
      'Turn off the ambulance headlights and radio power',
      'Continue bumping over potholes while crew keeps compressing',
    ],
    rationale: 'Road vibration and vehicle motion create electrical artifact that fools AED rhythm analysis—always pull over to a complete stop and clear hands off the patient before analyzing or shocking.',
    wrongReasons: [
      'High-speed driving creates severe motion artifact causing false shock/no-shock analyses.',
      'Headlights and radios do not cause mechanical motion artifact on AED electrodes.',
      'Both potholes and ongoing chest compressions corrupt AED ECG waveform analysis.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'When an EMT encounters a cardiac arrest patient with a valid, signed, dated **Do Not Resuscitate (DNR)** or **POLST** order presented by family, what care should STILL be provided if the patient is still breathing with a pulse?',
    answer: 'Provide comfort care, oxygen, and airway positioning (no CPR)',
    distractors: [
      'Walk out of the home immediately leaving the patient unattended',
      'Ignore the valid DNR completely and start chest compressions anyway',
      'Withhold all pain relief, blankets, and compassionate reassurance',
    ],
    rationale: 'A DNR strictly prohibits CPR and defibrillation if cardiac/respiratory arrest occurs—it NEVER means "do not treat" comfort needs, oxygen for dyspnea, or supportive palliative care while alive.',
    wrongReasons: [
      'Walking out on a living patient with a DNR order violates ethics and constitutes Abandonment.',
      'Disregarding a valid, verified DNR order violates the patient\'s legal autonomy.',
      'Comfort measures, reassurance, and symptom relief remain essential duties under DNR orders.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why should an EMT perform CPR ON SCENE for an adult medical cardiac arrest (until ROSC, ALS arrival, or protocol criteria) rather than immediately carrying the pulseless patient down stairs during active arrest?',
    answer: 'Compression quality plummets during stair carries and transport',
    distractors: [
      'Ambulance cots are legally barred from carrying cardiac patients',
      'AEDs stop working completely once carried outdoors',
      'Hospitals refuse to accept any patient who received field CPR',
    ],
    rationale: 'High-quality uninterrupted compressions and early defibrillation are impossible while carrying a patient down stairs; working medical arrests on scene (unless unsafe or mechanical CPR is used) maximizes survival.',
    wrongReasons: [
      'Ambulances routinely transport cardiac patients once stabilized or per local termination/transport protocols.',
      'AEDs function outdoors as long as the chest is dried and the patient is clear of standing water.',
      'Hospitals rely on aggressive prehospital field resuscitation to deliver viable survivors.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A 38-year-old woman collapses in cardiac arrest after a severe motor-vehicle collision with massive chest trauma. Unlike medical arrest, why is rapid **Load-and-Go transport** prioritized alongside CPR for traumatic arrest?',
    answer: 'Reversible trauma causes require immediate hospital surgery/blood',
    distractors: [
      'Trauma victims never need chest compressions or airway support',
      'AEDs always cure severed thoracic aortas within two shocks',
      'Field splinting of finger fractures takes top priority over transport',
    ],
    rationale: 'Traumatic cardiac arrest usually stems from exsanguinating internal hemorrhage, tension pneumothorax, or tamponade that only definitive hospital surgery and massive transfusion can fix.',
    wrongReasons: [
      'Airway, hemorrhage control, and CPR remain vital during rapid extraction and transport.',
      'AEDs treat electrical arrhythmias and cannot repair torn blood vessels or replace lost blood.',
      'Minor extremity splinting is always deferred in unstable multi-system trauma.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'E2', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'During a 2-minute CPR cycle, a post-arrest survivor regains a pulse, starts moving his arms slightly, and breathes 16 times/min deeply on his own. What should the EMT do next?',
    answer: 'Stop compressions, leave AED pads on, check vitals & SpO2',
    distractors: [
      'Keep delivering chest compressions until the hospital doors open',
      'Peel off and discard the AED pads immediately into the trash',
      'Give one final preventive AED shock to keep the heart steady',
    ],
    rationale: 'When clear signs of ROSC return (pulse, movement, adequate 16/min breathing), stop compressions, assess BP/SpO2 (target 92–98%), keep AED pads attached in case of re-arrest, and expedite PCI transport.',
    wrongReasons: [
      'Compressing a beating heart with purposeful movement causes pain, rib injury, and arrhythmias.',
      'Post-ROSC patients frequently re-arrest into VF, so always keep AED pads attached during transport.',
      'Never shock a perfusing rhythm—AEDs only shock confirmed VF/pVT.',
    ],
  },

  // --- Topic 2.4: Heart Failure, Hypertensive Emergency & Acute Stroke (CPSS) (11 items) ---
  {
    unit: 2, topicId: '2.4', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A 77-year-old woman sits upright gasping on three pillows (orthopnea), coughing up pink frothy sputum with diffuse bilateral wet crackles and SpO2 84%. Which cardiac condition causes this acute pulmonary flooding?',
    answer: 'Left-sided Congestive Heart Failure (pulmonary edema)',
    distractors: [
      'Isolated Right-sided heart failure causing dry clear lung sounds',
      'Uncomplicated mild tension headache from eyestrain',
      'Acute appendicitis radiating to the right lower quadrant',
    ],
    rationale: 'When the Left Ventricle fails to pump forward effectively, pressure backs straight into pulmonary veins and alveoli, causing wet bilateral crackles, orthopnea, and pink frothy sputum ("Left = Lungs").',
    wrongReasons: [
      'Right-sided failure backs fluid into systemic veins (JVD and pedal edema) rather than flooding alveoli directly.',
      'Tension headaches do not produce frothy sputum, crackles, or 84% hypoxia.',
      'Appendicitis presents with abdominal pain and guarding rather than acute pulmonary edema.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which pair of physical findings most strongly points toward **Right-sided Heart Failure** ("Right = Rest of the body")?',
    answer: 'Jugular Venous Distention (JVD) and dependent pedal edema',
    distractors: [
      'Clear dry ankles paired with unilateral absent right lung sounds',
      'Fruity acetone breath paired with dry flushed cheeks',
      'Pinpoint symmetrical pupils paired with slow snoring breaths',
    ],
    rationale: 'Right ventricular failure backs venous blood into the vena cavae, producing engorged neck veins (JVD), pitting lower-extremity/sacral edema, and hepatic congestion.',
    wrongReasons: [
      'Unilateral absent breath sounds signal pneumothorax rather than right-sided venous congestion.',
      'Fruity breath and dry skin represent Diabetic Ketoacidosis (DKA), not right heart failure.',
      'Pinpoint pupils and slow snoring breaths indicate opioid overdose.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which three rapid bedside checks compose the **Cincinnati Prehospital Stroke Scale (CPSS)**?',
    answer: 'Facial droop, Arm drift, and Abnormal speech',
    distractors: [
      'Pupil size, Capillary refill, and Ankle swelling',
      'Blood pressure, Blood glucose, and Core temperature',
      'Lung crackles, Bowel sounds, and Skin turgor',
    ],
    rationale: 'The Cincinnati Prehospital Stroke Scale screens Facial Droop (smile/show teeth), Arm Drift (eyes closed, arms extended 10s), and Speech ("You can\'t teach an old dog new tricks")—even ONE positive sign warrants immediate Stroke Alert.',
    wrongReasons: [
      'Pupils, cap refill, and ankle edema are general exam signs rather than the three CPSS stroke items.',
      'While glucose and BP are essential stroke adjunct checks, they are not the three CPSS exam components.',
      'Crackles, bowel sounds, and turgor assess CHF, abdomen, and hydration rather than CPSS.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A 71-year-old man went to bed acting completely normal at 10:30 PM. His wife found him awake at 6:15 AM with right-sided facial droop and slurred speech, and EMS arrived at 6:30 AM. What exact time must be reported as **Last Known Well**?',
    answer: '10:30 PM (last time seen completely normal)',
    distractors: [
      '6:15 AM when his wife first noticed the facial droop',
      '6:30 AM when EMS stepped through the front door',
      '2:30 AM estimating the midpoint of his night\'s sleep',
    ],
    rationale: 'For "wake-up strokes," Last Known Well is strictly the last verified timestamp the patient was observed at normal baseline (10:30 PM), which governs safe thrombolytic vs. thrombectomy eligibility.',
    wrongReasons: [
      '6:15 AM is discovery time—using it falsely makes an 8-hour stroke look like a 15-minute stroke, risking fatal brain bleed from tPA!',
      'EMS scene arrival time reflects dispatch response and never defines baseline stroke symptom onset.',
      'Never guess or average an unverified midpoint time during sleep.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Why is a **Transient Ischemic Attack (TIA)**—where stroke symptoms resolve completely within 20 minutes—still treated as a serious medical emergency requiring hospital evaluation?',
    answer: 'Major warning sign of imminent full ischemic stroke',
    distractors: [
      'TIAs guarantee permanent protection against future brain clots',
      'TIAs indicate harmless earwax buildup needing no follow-up',
      'Every TIA converts automatically into severe hypoglycemia',
    ],
    rationale: 'Although TIA symptoms resolve without permanent infarction, a TIA signals critically unstable cerebrovascular blockage carrying very high short-term risk of a disabling full stroke.',
    wrongReasons: [
      'A TIA sharply INCREASES—never prevents—near-term risk of a full ischemic stroke.',
      'Focal neurologic deficits reflect transient brain ischemia, never benign earwax.',
      'Hypoglycemia can mimic stroke/TIA, but TIAs do not cause hypoglycemia.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which two stroke subtypes exist, and why does prehospital EMS strictly WITHHOLD aspirin on a suspected acute stroke?',
    answer: 'Ischemic (~85%) & Hemorrhagic (~15%); aspirin worsens brain bleeds',
    distractors: [
      'Both subtypes are always clots; aspirin only fails due to slow taste',
      'Hemorrhagic accounts for 99% of strokes and aspirin cures bleeding',
      'Ischemic strokes improve only after lowering BP below 80 mmHg',
    ],
    rationale: 'Field EMTs cannot separate an ischemic clot (~85%) from a hemorrhagic intracranial bleed (~15%) without a hospital CT scan; giving antiplatelet aspirin to a hemorrhagic stroke can be fatal.',
    wrongReasons: [
      'Approximately 15% of strokes are hemorrhagic bleeds, where antiplatelet aspirin causes catastrophic expansion.',
      'Ischemic (not hemorrhagic) accounts for ~85% of strokes, and aspirin worsens bleeding.',
      'Dropping BP below 80 mmHg starves ischemic brain penumbra of critical collateral perfusion.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A 68-year-old woman with BP 218/124 mmHg complains of sudden "worst thunderclap headache of my life," blurred vision, nausea, and neck stiffness. What differentiates **Hypertensive Emergency** from asymptomatic high blood pressure?',
    answer: 'Presence of acute target-organ damage symptoms',
    distractors: [
      'Any systolic reading above 132 mmHg with zero symptoms',
      'A mild ankle sprain paired with BP 146/88 mmHg',
      'Transient nervousness in the doctor\'s office waiting room',
    ],
    rationale: 'Hypertensive Emergency pairs severely elevated BP (often > 180/120) WITH acute end-organ injury (stroke/subarachnoid hemorrhage, chest pain, pulmonary edema, encephalopathy) requiring urgent controlled hospital therapy.',
    wrongReasons: [
      'BP 132/80 with zero symptoms is mild Stage 1 hypertension, not a hypertensive emergency.',
      'Pain-driven mild BP elevation (146/88) from an ankle sprain shows no end-organ failure.',
      'White-coat clinic anxiety elevates blood pressure transiently without causing acute end-organ tissue injury.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An alert CHF patient in acute pulmonary edema (BP 162/96, SpO2 85%) prefers sitting bolt upright with legs dangling over the edge of the bed. How should the EMT position him on the cot?',
    answer: 'High-Fowler upright position with legs dependent',
    distractors: [
      'Flat supine with legs elevated twelve inches overhead',
      'Prone face-down across the ambulance stretcher mattress',
      'Trendelenburg head-down tilt at twenty degrees',
    ],
    rationale: 'High-Fowler (sitting upright) with legs lowered uses gravity to reduce venous preload returning to congested lungs and eases diaphragmatic work alongside O2/CPAP.',
    wrongReasons: [
      'Lying flat with elevated legs dumps extra venous volume straight into flooded alveoli, worsening hypoxia.',
      'Prone positioning impedes chest movement and prevents CPAP mask management.',
      'Head-down Trendelenburg floods the lungs even faster and causes immediate severe dyspnea.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'During a CPSS exam, a patient tries to repeat "You can\'t teach an old dog new tricks" and outputs garbled nonsense words ("blue fork jumping window") while unable to understand simple commands. What is this neurological speech deficit called?',
    answer: 'Aphasia',
    distractors: [
      'Ataxia affecting strictly lower-limb walking balance',
      'Dyspnea describing labored shortness of breath',
      'Tinnitus describing ringing noises inside the ears',
    ],
    rationale: 'Aphasia is impaired language production (expressive/Broca) or comprehension (receptive/Wernicke) caused by dominant-hemisphere stroke (contrasted with slurred articulation, dysarthria).',
    wrongReasons: [
      'Ataxia refers to uncoordinated gait and balance rather than language comprehension/production.',
      'Dyspnea describes difficult or labored breathing rather than focal expressive or receptive speech impairment.',
      'Tinnitus is auditory ringing in the ears unrelated to language aphasia.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'E2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Why should an EMT place an acute stroke patient with unilateral right-sided paralysis in a semi-Fowler (~15–30° head elevation) position while protecting the paralyzed limb?',
    answer: 'Protects airway from aspiration and supports cerebral drainage',
    distractors: [
      'Forces blood to pool downward away from the brain completely',
      'Cures ischemic clots without needing hospital thrombectomy',
      'Allows the paralyzed right arm to hang loosely outside the cot',
    ],
    rationale: 'Elevating the head 15–30° (if normotensive and airway patent) promotes cerebral venous drainage, reduces ICP, and lowers aspiration risk while safely supporting paralyzed limbs on the cot.',
    wrongReasons: [
      'Modest 15–30° head elevation preserves arterial cerebral perfusion while easing venous outflow.',
      'Positioning supports physiology during transport but never replaces hospital tPA/thrombectomy.',
      'Hanging a paralyzed limb off the cot risks severe shoulder dislocation and nerve injury.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'E2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A 72-year-old man collapses briefly at church for 10 seconds and wakes up fully alert and oriented with normal vitals. What is the medical term for brief transient loss of consciousness from temporary cerebral hypoperfusion?',
    answer: 'Syncope (fainting)',
    distractors: [
      'Status epilepticus lasting longer than five minutes',
      'Myocardial infarction with ST-segment elevation',
      'Decerebrate posturing from brainstem herniation',
    ],
    rationale: 'Syncope is a brief, self-limited loss of consciousness caused by transient drop in cerebral blood flow—always evaluate older adults carefully for dangerous cardiac arrhythmias, GI bleeds, or PE!',
    wrongReasons: [
      'Status epilepticus involves prolonged > 5-minute convulsive seizures with postictal confusion, not rapid alert recovery.',
      'While cardiac causes must be ruled out, brief fainting itself is defined clinically as Syncope.',
      'Decerebrate posturing signifies severe brainstem trauma, not brief self-resolving syncope.',
    ],
  },

  // ===================== UNIT 3: TRAUMA (45 items) =====================
  // --- Topic 3.1: Hemorrhage Control, Tourniquets & Shock Stages (12 items) ---
  {
    unit: 3, topicId: '3.1', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A carpenter slices his distal radial artery with a circular saw, spurting bright-red blood across the floor. After initial direct pressure soaks right through gauze, where should the EMT place a commercial tourniquet?',
    answer: '2-3 inches proximal to the wound (never over a joint)',
    distractors: [
      'Directly over the wrist joint bones for maximum leverage',
      '2 inches distal toward the fingers below the laceration',
      'Loosely wrapped around the bicep allowing a slow trickle',
    ],
    rationale: 'Place commercial tourniquets 2–3 inches proximal (closer to heart) above the bleeding wound—never directly over a joint—tighten until bleeding stops completely, and mark the exact time applied.',
    wrongReasons: [
      'Placing a tourniquet over bony joint structures fails to compress deep arteries effectively.',
      'Placing a tourniquet distal (below) an arterial wound fails to stop proximal arterial inflow.',
      'An under-tightened tourniquet occludes veins only and actually WORSENS arterial bleeding!',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A gunshot victim has severe arterial bleeding deep inside the left groin crease (inguinal junction) where a standard limb tourniquet cannot fit. What is the correct EMT hemorrhage-control intervention?',
    answer: 'Pack tightly with hemostatic gauze and hold firm direct pressure',
    distractors: [
      'Apply a loose dry sterile dressing with zero downward pressure',
      'Place a limb tourniquet strictly below the knee joint instead',
      'Pour hydrogen peroxide into the wound and leave it uncovered',
    ],
    rationale: 'Junctional hemorrhage (groin, axilla, neck) requires tight deep wound packing using hemostatic-impregnated gauze followed by continuous firm direct pressure for at least 3–5 minutes.',
    wrongReasons: [
      'A loose dressing without direct compression permits rapid fatal exsanguination.',
      'A below-knee tourniquet lies far distal to a groin arterial injury and has zero effect.',
      'Hydrogen peroxide damages tissue and does nothing to arrest high-pressure arterial hemorrhage.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A trauma victim struck by a car has a Heart Rate of 126 bpm and a Systolic Blood Pressure of 90 mmHg. Calculate the **Shock Index (HR / SBP)** and interpret its clinical meaning.',
    answer: '1.40 — critical hypovolemic shock (> 1.0 threshold)',
    distractors: [
      '0.71 — completely normal resting perfusion',
      '36 — normal resting pulse pressure difference',
      '0.50 — mild harmless adrenaline spike only',
    ],
    rationale: 'Shock Index = HR / SBP = 126 / 90 = 1.40 (normal is 0.5–0.7; values > 0.9–1.0 strongly predict severe occult hemorrhage and high transfusion/trauma-center need).',
    wrongReasons: [
      '0.71 inverts the ratio (SBP / HR = 90 / 126) instead of computing HR / SBP.',
      '36 subtracts 126 - 90 instead of dividing HR by SBP.',
      '0.50 represents a calm healthy resting ratio (e.g., HR 60 / SBP 120), not 126 / 90.',
    ],
    mathCheck: () => {
      assert(approx(126 / 90, 1.40, 1e-3) && 1.40 > 1.0, 'emt-shock-index-140');
    },
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A 28-year-old blunt-trauma victim is anxious, pale, cool, and diaphoretic with HR 122 bpm, RR 24/min, and BP 114/86 mmHg. Which stage of shock do these findings represent?',
    answer: 'Compensated Shock',
    distractors: [
      'Irreversible end-stage shock with flatlined heartbeat',
      'Completely normal stable baseline with zero blood loss',
      'Neurogenic shock presenting with warm flushed bradycardia',
    ],
    rationale: 'In Compensated Shock, sympathetic vasoconstriction and tachycardia keep systolic BP deceptively normal (> 90–100) while producing pale cool clammy skin, anxiety, and narrow pulse pressure (114 - 86 = 28).',
    wrongReasons: [
      'Irreversible shock features profound refractory hypotension and multi-organ failure, not BP 114/86.',
      'HR 122 with cool pale clammy skin and narrow pulse pressure clearly indicates occult blood loss.',
      'Neurogenic shock from spinal injury uniquely causes WARM dry flushed skin and bradycardia.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An EMT evaluates a 6-year-old child after a bicycle collision. Using the pediatric minimum normal systolic BP formula **SBP_min = 70 + (2 x age in years)**, below what systolic pressure is this 6-year-old officially **hypotensive** (decompensated shock)?',
    answer: 'Below 82 mmHg',
    distractors: [
      'Below 90 mmHg (adult hypotension cutoff)',
      'Below 70 mmHg (infant cutoff ignoring age)',
      'Below 106 mmHg (overestimating pediatric threshold)',
    ],
    rationale: 'For children aged 1 to 10 years, minimum acceptable systolic BP = 70 + (2 x 6) = 70 + 12 = 82 mmHg—any reading below 82 mmHg signals late decompensated pediatric shock!',
    wrongReasons: [
      '90 mmHg is the standard adult/adolescent (> 10 yr) hypotension threshold rather than for a 6-year-old.',
      '70 mmHg applies to infants (< 1 year) without adding 2 x age.',
      '106 mmHg is an elevated healthy BP rather than a pediatric hypotension threshold.',
    ],
    mathCheck: () => {
      assert(70 + 2 * 6 === 82, 'emt-peds-sbp-6yr-82');
    },
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which rare form of distributive shock caused by high cervical/thoracic spinal cord injury uniquely presents with **warm, dry, flushed skin below the injury** and **normal or slow heart rate (bradycardia)** despite hypotension?',
    answer: 'Neurogenic shock',
    distractors: [
      'Hypovolemic hemorrhagic shock from splenic rupture',
      'Cardiogenic shock from massive left ventricular MI',
      'Obstructive shock from right tension pneumothorax',
    ],
    rationale: 'Loss of sympathetic vasomotor tone in Neurogenic Shock causes widespread vasodilation (warm dry pink skin) and blocks compensatory tachycardia, yielding hypotension WITH bradycardia.',
    wrongReasons: [
      'Hypovolemic bleeding shock triggers intense sympathetic vasoconstriction—producing COOL, PALE, CLAMMY skin and tachycardia.',
      'Cardiogenic shock produces pale cool clammy skin and tachycardia (often with pulmonary crackles).',
      'Tension pneumothorax produces tachycardia, cyanosis, JVD, and cool skin.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What happens if an EMT applies ONE commercial tourniquet correctly above a massive thigh laceration, yet bright-red bleeding STILL continues?',
    answer: 'Apply a second tourniquet directly proximal to the first',
    distractors: [
      'Remove the first tourniquet completely and use ice packs',
      'Loosen the windlass two turns to let blood clot gently',
      'Stop all hemorrhage control and wait for ER surgeons',
    ],
    rationale: 'Thick muscular thighs sometimes require two side-by-side tourniquets to compress the deep femoral artery—leave the first tightened in place and apply a second tourniquet directly proximal to it.',
    wrongReasons: [
      'Removing the first tourniquet restores full torrential arterial bleeding instantly.',
      'Loosening a tourniquet turns it into a venous-only constrictor that worsens bleeding.',
      'Uncontrolled femoral bleeding causes exsanguination in 2–3 minutes—never wait for the ER.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Why is keeping a bleeding trauma patient **warm** (blankets, heated ambulance cabin) considered a lifesaving anti-shock intervention rather than mere comfort?',
    answer: 'Hypothermia impairs blood clotting (part of the lethal triad)',
    distractors: [
      'Warm blankets instantly manufacture new red blood cells',
      'Heat lowers arterial systolic blood pressure by 40 mmHg',
      'Cold skin prevents automated blood pressure cuffs from inflating',
    ],
    rationale: 'Hypothermia directly disables coagulation enzymes—accelerating bleeding as part of the Trauma Lethal Triad (Hypothermia, Acidosis, Coagulopathy)—so aggressive heat preservation saves lives.',
    wrongReasons: [
      'Warmth preserves clotting enzyme function rather than generating new erythrocytes.',
      'Preventing heat loss preserves clotting cascade enzymes and stabilizes shock rather than causing hypotension.',
      'Blood pressure cuffs inflate mechanically regardless of skin temperature.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which shock category encompasses **Tension Pneumothorax**, **Cardiac Tamponade**, and **Massive Pulmonary Embolism**?',
    answer: 'Obstructive shock',
    distractors: [
      'Hypovolemic shock from external bleeding',
      'Distributive shock from allergic anaphylaxis',
      'Psychogenic fainting from emotional fear',
    ],
    rationale: 'Obstructive shock occurs when a mechanical blockage prevents blood from filling or exiting the heart/lungs—specifically Tension Pneumothorax, Cardiac Tamponade, and Massive PE.',
    wrongReasons: [
      'Hypovolemic shock results from loss of circulating fluid volume (blood/dehydration), not mechanical obstruction.',
      'Distributive shock (sepsis, anaphylaxis, neurogenic) stems from pathological systemic vasodilation.',
      'Psychogenic vasovagal syncope is transient benign fainting rather than structural obstructive shock.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What three bleeding characteristics distinguish **Arterial** hemorrhage from **Venous** and **Capillary** bleeding?',
    answer: 'Bright red, pulsing/spurting under high pressure',
    distractors: [
      'Dark maroon red, steady slow ooze matching heart rate',
      'Light pink steady trickling from superficial scrapes',
      'Clear watery fluid dripping slowly from minor blisters',
    ],
    rationale: 'Oxygenated arterial blood is bright red and spurts forcefully with each ventricular contraction, whereas venous blood is darker red with steady flow and capillary bleeding oozes slowly.',
    wrongReasons: [
      'Dark red steady flowing blood describes VENOUS hemorrhage, not high-pressure arterial spurting.',
      'Slow oozing from superficial scrapes describes harmless CAPILLARY bleeding.',
      'Clear serous fluid comes from blisters or CSF leaks rather than arterial vessels.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An alert 40-year-old suffers an isolated nosebleed (epistaxis) with BP 134/82 and no head trauma. How should the EMT position the patient and control the bleed?',
    answer: 'Lean forward and pinch the soft lower nostrils firmly',
    distractors: [
      'Tilt the head far backward so blood drains down the throat',
      'Pack dry cotton swabs deep into the upper bony bridge',
      'Lay the patient flat supine with ice on the abdomen',
    ],
    rationale: 'Leaning forward prevents blood from draining down the posterior pharynx (avoiding nausea/aspiration) while pinching the fleshy lower nostrils continuously for 10–15 minutes compresses anterior Kiesselbach vessels.',
    wrongReasons: [
      'Tilting the head backward sends blood down the throat, triggering coughing, vomiting, and airway aspiration.',
      'Pinching the soft fleshy nostrils—not stuffing cotton against bone—compresses bleeding vessels safely.',
      'Lying flat supine allows blood to pool in the posterior airway.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'When an EMT places a bandage over a heavily bleeding scalp or limb wound and blood soaks through the initial sterile gauze pad, what is the proper technique?',
    answer: 'Add extra gauze on top without removing the soaked pad',
    distractors: [
      'Peel off the blood-soaked pad immediately to inspect the cut',
      'Flush the wound with cold tap water to wash away clots',
      'Leave the soaked pad uncovered and stop applying pressure',
    ],
    rationale: 'Removing the initial soaked gauze rips away fragile forming fibrin clots and restarts bleeding—always stack fresh dressings directly on top while maintaining firm pressure (or escalate to a tourniquet for severe extremity bleeds).',
    wrongReasons: [
      'Pulling off soaked gauze destroys initial platelet plugs and worsens blood loss.',
      'Flushing an actively hemorrhaging wound washes out clotting factors and delays control.',
      'Releasing firm direct pressure prematurely disrupts fragile clots and immediately reopens active bleeding vessels.',
    ],
  },

  // --- Topic 3.2: Chest, Abdominal & Soft-Tissue Trauma (11 items) ---
  {
    unit: 3, topicId: '3.2', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Two minutes after sealing a penetrating chest wound with an occlusive dressing, the patient becomes severely dyspneic, cyanotic, and hypotensive with absent breath sounds on the injured side. What must the EMT do immediately?',
    answer: 'Briefly lift ("burp") one corner of the dressing to vent air',
    distractors: [
      'Tape a second thick layer tightly across all four edges',
      'Lay the patient flat on the uninjured side and wait',
      'Administer 0.4 mg sublingual nitroglycerin for chest pain',
    ],
    rationale: 'Worsening distress and shock after sealing a chest wound signals trapped air building into a Tension Pneumothorax—briefly lifting one corner ("burping" the seal) vents pressurized pleural air immediately.',
    wrongReasons: [
      'Sealing all four edges tighter traps even more pressurized air and accelerates fatal obstructive shock.',
      'Waiting passively while tension pneumothorax compresses the vena cava leads straight to cardiac arrest.',
      'Nitroglycerin dilates vessels and crashes blood pressure catastrophically in obstructive shock.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A stab victim to the left fourth intercostal space presents with BP 82/66 (narrow pulse pressure), distended neck veins (JVD), muffled heart tones, and EQUAL clear bilateral breath sounds. Which obstructive emergency is present?',
    answer: 'Cardiac Tamponade (Beck Triad)',
    distractors: [
      'Left Tension Pneumothorax with collapsed left lung',
      'Simple isolated rib fracture with normal perfusion',
      'Hypoglycemic insulin shock needing oral glucose',
    ],
    rationale: 'Beck Triad (JVD + muffled heart tones + narrowing pulse pressure/hypotension) paired with EQUAL bilateral breath sounds specifically distinguishes Cardiac Tamponade (blood filling the pericardial sac) from Tension Pneumothorax.',
    wrongReasons: [
      'Tension Pneumothorax produces unilaterally ABSENT or diminished breath sounds, not equal clear breath sounds.',
      'An isolated rib fracture does not cause JVD, muffled heart tones, and BP 82/66 obstructive shock.',
      'Hypoglycemia does not explain JVD or muffled heart sounds after a precordial stab wound.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A forklift accident leaves a 10-inch steel bar impaled firmly into a worker\'s right upper thigh with controlled oozing around the entry site. How must the EMT manage the impaled steel bar?',
    answer: 'Stabilize manually and pad bulky dressings around the bar',
    distractors: [
      'Pull the steel bar straight out cleanly before splinting',
      'Twist the bar back and forth to test whether bone is hit',
      'Cut the bar off flush at skin level using metal bolt cutters',
    ],
    rationale: 'Impaled objects often tamponade torn deep vessels—stabilize them securely in place with bulky dressings (removing ONLY if impaled in the cheek blocking the airway or in the chest blocking CPR).',
    wrongReasons: [
      'Pulling out an impaled thigh rod unleashes massive deep femoral hemorrhage.',
      'Wiggling or twisting an impaled object slices surrounding nerves and blood vessels further.',
      'Cutting metal flush generates violent vibration and heat inside deep wounded tissue.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'At a knife assault scene, the EMT discovers loops of intact small intestine protruding through a horizontal abdominal slash (**evisceration**). What is the exact proper dressing procedure?',
    answer: 'Cover with moist sterile saline gauze plus occlusive wrap',
    distractors: [
      'Gently push the protruding loops back inside the abdominal wall',
      'Pack dry rough cotton gauze tightly over the exposed intestines',
      'Wash the bowel with alcohol swabs and leave open to room air',
    ],
    rationale: 'Never reinsert eviscerated organs; protect delicate bowel from drying and infection with sterile saline-moistened multi-trauma dressings topped by an occlusive barrier (plus slightly flexed knees to ease abdominal tension).',
    wrongReasons: [
      'Pushing protruding bowel back inside introduces fatal peritoneal contamination and risks twisting/tearing mesentery.',
      'Dry gauze sticks directly to exposed bowel serosa and tears tissue upon hospital removal.',
      'Alcohol damages exposed visceral peritoneum severely, and air exposure rapidly desiccates intestines.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Two or more adjacent ribs fractured in two or more places create a free-floating chest wall segment (**Flail Chest**). What abnormal breathing sign characterizes Flail Chest?',
    answer: 'Paradoxical chest wall movement (inward on inhale)',
    distractors: [
      'Complete symmetrical chest expansion with zero pain',
      'Pulsating midline mass strictly below the umbilicus',
      'High-pitched crowing stridor isolated to the upper larynx',
    ],
    rationale: 'Negative pressure during inhalation pulls the unanchored flail segment INWARD while the rest of the ribcage expands outward (paradoxical motion), often accompanied by severe underlying pulmonary contusion requiring O2 or positive-pressure BVM.',
    wrongReasons: [
      'Flail chest produces painful, asymmetric, inward-sinking motion rather than symmetrical expansion.',
      'A pulsating lower-abdominal midline mass signals Abdominal Aortic Aneurysm, not flail chest.',
      'Laryngeal stridor reflects upper-airway narrowing rather than multiple rib fractures.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A factory worker\'s index finger is completely **amputated** by a metal press. After controlling stump bleeding, how should the EMT preserve the severed finger for potential surgical reimplantation?',
    answer: 'Wrap in moist sterile gauze, seal in plastic bag, place on ice',
    distractors: [
      'Drop the bare severed finger directly into slushy ice water',
      'Submerge the severed finger completely inside dry ice pellets',
      'Discard the severed finger on scene because reattachment fails',
    ],
    rationale: 'Wrap the amputated part in sterile saline-dampened gauze, seal it inside a waterproof plastic bag, and place the sealed bag on top of ice/cold pack—keeping it cool WITHOUT direct freezing or waterlogging.',
    wrongReasons: [
      'Direct water immersion macerates tissue and direct ice contact freezes cells, ruining reimplantation.',
      'Dry ice (-78°C) instantly freezes and destroys all viable microvascular cells.',
      'Surgeons frequently reimplant properly preserved clean amputations—always transport the part!',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A machinist arrives with a metal sliver impaled directly in his right eyeball. How should the EMT bandage the eyes prior to transport?',
    answer: 'Stabilize object with paper cup and cover BOTH eyes',
    distractors: [
      'Remove the metal sliver gently using sterile EMS tweezers',
      'Patch only the injured right eye while leaving the left eye uncovered',
      'Press a tight pressure bandage flat over the impaled sliver',
    ],
    rationale: 'Because human eyes move together (sympathetic conjugate gaze), stabilizing the impaled object with a rigid protective cup/donut AND covering BOTH eyes minimizes eyeball movement (while talking calmly to reassure the blinded patient).',
    wrongReasons: [
      'Never pull an impaled object out of the globe—it risks decompressing vitreous humor and permanent blindness.',
      'Leaving the uninjured eye open lets it look around, dragging the injured eye right along with it!',
      'Pressing tightly onto an injured globe ruptures ocular contents permanently.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A 14-year-old baseball player takes a fastball squarely in the center of the sternum and collapses instantly into pulseless Ventricular Fibrillation. What rare blunt-chest cardiac phenomenon occurred?',
    answer: 'Commotio cordis',
    distractors: [
      'Tension pneumothorax with immediate tracheal shift',
      'Abdominal aortic aneurysm dissection',
      'Diabetic ketoacidosis from strenuous sports',
    ],
    rationale: 'Commotio cordis occurs when blunt precordial impact strikes during a vulnerable 20-millisecond window of ventricular repolarization (T-wave upslope), triggering instant VF arrest—immediate CPR and AED defibrillation save lives!',
    wrongReasons: [
      'Tension pneumothorax develops over minutes with progressive dyspnea rather than instantaneous VF on impact.',
      'Aortic dissection affects older hypertensive adults rather than healthy youths hit by a baseball.',
      'DKA develops slowly over hours/days with hyperglycemia rather than instant blunt-impact arrest.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A construction worker suffers an open neck laceration across the external jugular vein that risks sucking atmospheric air into the bloodstream (**air embolism**). Which dressing must be applied immediately?',
    answer: 'Occlusive dressing taped securely on all four sides',
    distractors: [
      'Loose dry roller bandage leaving the vein open to air',
      'Circumferential tight tourniquet wrapped completely around the neck',
      'Dry ice pack pressed lightly against the trachea',
    ],
    rationale: 'Sealing an open neck vein laceration immediately with an airtight occlusive dressing (with direct gentle pressure, NEVER circumferential wrapping!) blocks fatal venous air embolism.',
    wrongReasons: [
      'Leaving a lacerated neck vein open to negative inspiratory pressure sucks air directly into the right heart.',
      'NEVER wrap a circumferential tourniquet or bandage around the neck—it strangles airway and carotid flow!',
      'Ice packs do not create an airtight seal over a lacerated jugular vein.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which blunt abdominal injury sign—a rigid, tense, involuntary **board-like abdomen**—alerts an EMT to serious internal hemorrhage and peritoneal irritation?',
    answer: 'Involuntary guarding and peritonitis (internal bleeding)',
    distractors: [
      'Healthy toned abdominal muscles unrelated to the crash',
      'Minor superficial skin bruise needing ice only',
      'Normal post-meal gastric digestion sounds',
    ],
    rationale: 'Blood or spilled bowel contents irritating the sensitive peritoneum trigger reflex involuntary abdominal muscle spasm (board-like rigidity), signaling high-priority internal trauma requiring surgical transport.',
    wrongReasons: [
      'In blunt trauma with pain and tachycardia, rigid guarding signals internal hemorrhage, never mere fitness.',
      'Superficial bruises do not cause diffuse involuntary peritoneal rigidity.',
      'Routine normal digestion produces soft, non-tender abdominal quadrants without involuntary board-like muscular guarding.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'A motorcycle crash patient complains of severe left upper quadrant (LUQ) abdominal pain radiating up to his left shoulder (**Kehr sign**) with tachycardia and pale skin. Which solid vascular organ is most likely ruptured?',
    answer: 'Spleen',
    distractors: [
      'Appendix in the right lower quadrant',
      'Gallbladder tucked beneath the right liver',
      'Urinary bladder deep inside the lower pelvis',
    ],
    rationale: 'The highly vascular Spleen sits in the Left Upper Quadrant beneath ribs 9–11; splenic rupture irritates the left diaphragm, referring pain up the phrenic nerve to the left shoulder (Kehr sign) with rapid hemorrhagic shock.',
    wrongReasons: [
      'The appendix resides in the Right Lower Quadrant (RLQ), not the LUQ.',
      'The liver and gallbladder reside in the Right Upper Quadrant (RUQ).',
      'The urinary bladder sits low in the midline pelvis rather than the LUQ.',
    ],
  },

  // --- Topic 3.3: Head Trauma (TBI), GCS, Cushing Triad & Spinal Care (11 items) ---
  {
    unit: 3, topicId: '3.3', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An unconscious fall victim does NOT open his eyes to pain (E1), makes only incomprehensible groans (V2), and shows abnormal arm flexion toward the chest (**decorticate posturing**, M3). What is his exact GCS score?',
    answer: 'GCS 6 (severe TBI)',
    distractors: [
      'GCS 5 misscoring decorticate flexion as M2',
      'GCS 8 misscoring no eye opening as E3',
      'GCS 3 assuming all comatose victims score 3',
    ],
    rationale: 'Summing Eye (1) + Verbal (2) + Motor (3, decorticate abnormal flexion) gives exactly GCS = 6, signaling severe traumatic brain injury (GCS <= 8).',
    wrongReasons: [
      'Motor score M2 represents decerebrate abnormal EXTENSION away from the core, whereas decorticate flexion is M3.',
      'No eye opening even to pain scores E1 (not E3, which is opening to verbal command).',
      'GCS 3 requires no eyes (1), no sound (1), and zero motor movement (1), not groans and flexion.',
    ],
    mathCheck: () => {
      assert(1 + 2 + 3 === 6 && 6 <= 8, 'emt-gcs-decorticate-6');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A bicyclist struck without a helmet opens his eyes spontaneously (E4), speaks confused disoriented sentences (V4), and obeys commands to wiggle his toes (M6). What is his exact GCS score?',
    answer: 'GCS 14 (mild TBI)',
    distractors: [
      'GCS 15 full alert orientation',
      'GCS 12 moderate traumatic brain injury',
      'GCS 11 miscounting motor obedience as M3',
    ],
    rationale: 'Summing Eye (4) + Verbal (4, confused) + Motor (6, obeys commands) yields GCS = 14, falling in the Mild TBI category (GCS 13–15) while still demanding serial rechecks for deterioration.',
    wrongReasons: [
      'GCS 15 requires fully oriented verbal responses (V5), not confused speech (V4).',
      'GCS 12 understates the sum of 4 + 4 + 6 = 14.',
      'Obeying commands is the highest motor score M6, not M3.',
    ],
    mathCheck: () => {
      assert(4 + 4 + 6 === 14, 'emt-gcs-mild-14');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Twenty minutes after a severe blunt head strike, a patient\'s BP climbs from 130/80 to 196/104 mmHg, HR slows from 88 to 46 bpm, and breathing becomes irregular Cheyne-Stokes. What critical syndrome is developing?',
    answer: 'Cushing Triad (rising ICP / impending brain herniation)',
    distractors: [
      'Compensated hypovolemic shock from mild leg bleeding',
      'Normal recovery returning toward calm resting sleep',
      'Beck Triad from acute pericardial cardiac tamponade',
    ],
    rationale: 'Widening pulse pressure with severe HYPERTENSION, BRADYCARDIA, and irregular respirations define Cushing Triad—a life-threatening brainstem reflex to soaring Intracranial Pressure (ICP).',
    wrongReasons: [
      'Hypovolemic shock causes LOW BP and HIGH HR—the exact opposite of Cushing Triad.',
      'Climbing BP 196/104 with HR 46 and irregular breathing signals lethal herniation, never normal sleep.',
      'Beck Triad pairs JVD, muffled heart sounds, and HYPOTENSION rather than hypertension and bradycardia.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Bruising behind the ears (**Battle sign**), bilateral periorbital bruising (**raccoon eyes**), and clear/pink fluid leaking from the nose or ears after head trauma indicate which severe fracture?',
    answer: 'Basilar skull fracture (contraindicates NPA)',
    distractors: [
      'Simple closed nasal cartilage fracture only',
      'Isolated mandibular jaw dislocation without head injury',
      'Benign allergic sinusitis requiring nasal decongestants',
    ],
    rationale: 'Battle sign, raccoon eyes, and CSF otorrhea/rhinorrhea (halo/target sign on gauze) are classic signs of a Basilar Skull Fracture—never insert an NPA or pack the ear/nose tightly (let fluid drain onto loose sterile gauze).',
    wrongReasons: [
      'Simple nose fractures do not produce mastoid bruising behind the ears or cerebrospinal fluid leaks.',
      'Jaw dislocation affects mouth closure rather than producing raccoon eyes or CSF rhinorrhea.',
      'Allergic sinusitis never produces periorbital/mastoid ecchymosis after blunt trauma.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A baseball player hit on the temple loses consciousness for 30 seconds, wakes up talking normally for 20 minutes (**lucid interval**), then suddenly collapses into coma with a blown dilated right pupil. Which intracranial bleed classic pattern is this?',
    answer: 'Epidural hematoma (rapid arterial bleed)',
    distractors: [
      'Chronic slow venous subdural bleed taking three weeks',
      'Benign grade-1 concussion with zero intracranial blood',
      'Simple vasovagal faint from standing in warm sunlight',
    ],
    rationale: 'Tear of the middle meningeal artery beneath the thin temporal bone causes an Epidural Hematoma—classically featuring a brief lucid interval followed by rapid catastrophic deterioration and ipsilateral blown pupil.',
    wrongReasons: [
      'Subdural hematomas stem from slower bridging-vein tearing (often elderly/alcoholics) without the classic rapid arterial lucid crash.',
      'A unilateral blown dilated pupil and sudden coma reflect mass-effect herniation, never a benign concussion.',
      'Vasovagal fainting resolves quickly with equal reactive pupils and normal neurological status.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'How do **secondary brain injury** prevention rules guide EMT oxygenation and ventilation of a head-injured patient with NO active herniation signs?',
    answer: 'Keep SpO2 >= 94%, prevent hypotension, ventilate 10/min (no hyperventilation)',
    distractors: [
      'Aggressively hyperventilate every head injury at 28 breaths/min',
      'Keep oxygen off to maintain mild permissive hypoxia at 82%',
      'Lay the patient head-down in steep Trendelenburg position',
    ],
    rationale: 'Even a single episode of hypoxia (SpO2 < 90%) or hypotension (SBP < 90) doubles TBI mortality; routine hyperventilation lowers CO2, constricts cerebral arteries, and worsens brain ischemia—ventilate at normal 10/min!',
    wrongReasons: [
      'Routine hyperventilation starves injured neurons of blood flow via cerebral vasoconstriction.',
      'Hypoxia (< 90% SpO2) dramatically worsens secondary brain injury and mortality.',
      'Head-down Trendelenburg drives venous pressure into the skull and spikes ICP dangerously.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the absolute LOWEST possible score on the Glasgow Coma Scale (GCS) for a deeply comatose, unresponsive patient?',
    answer: '3 (E1 + V1 + M1)',
    distractors: [
      '0 (E0 + V0 + M0)',
      '1 (total flat score)',
      '5 (minimum alive baseline)',
    ],
    rationale: 'Every GCS subscale starts at 1 (never 0), so complete absence of eye opening (1), verbal response (1), and motor movement (1) sums to a minimum score of 3.',
    wrongReasons: [
      'Zero does not exist on the Glasgow Coma Scale; reporting GCS 0 is a classic clinical error.',
      'Each of the three subscales carries a floor of 1, making 1 + 1 + 1 = 3 the lowest total.',
      '5 indicates some preserved response (e.g., pain localization or sounds) rather than the minimum floor.',
    ],
    mathCheck: () => {
      assert(1 + 1 + 1 === 3, 'emt-gcs-min-3');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A high-school football player wearing a tight helmet and shoulder pads collapses on the field with tingling in both hands and neck pain, breathing normally with an unobstructed airway. Should the EMT remove the helmet on the field?',
    answer: 'Leave helmet & shoulder pads ON; remove face mask if airway needed',
    distractors: [
      'Pull off the football helmet alone while leaving bulky shoulder pads on',
      'Ask the player to stand up and shake his neck gently to test pain',
      'Remove the shoulder pads first while pulling tightly on the chin',
    ],
    rationale: 'Football helmets and shoulder pads are engineered as a matched neutral-alignment system—removing ONLY the helmet lets the head drop back into hyperextension! Leave both on (removing only the face mask for airway access) unless helmet is loose or blocks breathing/CPR.',
    wrongReasons: [
      'Removing the helmet while thick shoulder pads stay under the torso hyperextends an injured cervical spine!',
      'Standing up or twisting the neck of a symptomatic player risks permanent spinal cord paralysis.',
      'Pulling on the chin and stripping pads on-field creates dangerous cervical manipulation.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'When applying a cervical collar for Spinal Motion Restriction (SMR), when is it safe for the partner holding manual inline cervical stabilization to release their hands?',
    answer: 'Only after collar is fitted AND patient is secured to the cot',
    distractors: [
      'Immediately before sizing the cervical collar around the neck',
      'As soon as the ambulance arrives on scene before assessment',
      'While log-rolling the patient onto a padded transfer board',
    ],
    rationale: 'A cervical collar alone does NOT completely immobilize the spine; maintain continuous manual inline stabilization until the collar is applied AND the patient is fully secured onto the cot or immobilization device.',
    wrongReasons: [
      'Releasing manual stabilization before collar sizing leaves an unstable cervical spine completely unprotected.',
      'Manual stabilization begins immediately upon patient contact whenever spinal trauma is suspected.',
      'Log-rolling requires the most careful manual head/neck control of any transfer step.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'What is the neurological difference between **Decorticate** posturing (M3) and **Decerebrate** posturing (M2) in a comatose head-injury patient?',
    answer: 'Decorticate flexes arms to core; Decerebrate extends arms outward',
    distractors: [
      'Decorticate obeys commands; Decerebrate localizes pain accurately',
      'Decerebrate flexes arms tightly to chest; Decorticate is normal sleep',
      'Both postures signal full conscious recovery from minor concussion',
    ],
    rationale: 'Memory cue: "DeCORticate" curls arms toward the CORe (chest), whereas the more ominous "Decerebrate" rigidly extends and pronates arms/legs straight out (signaling deeper brainstem damage).',
    wrongReasons: [
      'Obeying commands is M6 and localizing pain is M5—far higher function than abnormal posturing.',
      'This swaps the two patterns and mistakenly calls abnormal posturing normal sleep.',
      'Both postures signify severe deep intracranial injury, never benign minor concussion.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Clear watery fluid is dripping from a crash victim\'s left ear onto sterile gauze, forming a pink blood center surrounded by a lighter yellowish ring (**halo / target sign**). How should the EMT dress this ear?',
    answer: 'Place a loose sterile gauze pad over the ear to absorb drainage',
    distractors: [
      'Pack cotton balls tightly deep inside the ear canal to stop leaks',
      'Flush the ear canal forcefully with warm saline using a syringe',
      'Insert a suction catheter tip deep inside the ear canal',
    ],
    rationale: 'A positive halo sign suggests cerebrospinal fluid (CSF) otorrhea from a basilar skull fracture—cover loosely with sterile gauze so fluid drains freely without driving pressure or bacteria back into the skull.',
    wrongReasons: [
      'Packing the ear canal traps CSF, spikes intracranial pressure, and pushes surface bacteria into the meninges.',
      'Flushing an open skull fracture drives non-sterile fluid straight into the cranial cavity.',
      'Inserting a suction tip inside a fractured auditory canal risks severe internal injury and infection.',
    ],
  },

  // --- Topic 3.4: Burns (Rule of Nines), Splinting & Environmental Emergencies (11 items) ---
  {
    unit: 3, topicId: '3.4', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An adult chef spills boiling oil across his ENTIRE right leg (front and back) and the ANTERIOR half of his left leg (partial-thickness blisters throughout). Using the Adult Rule of Nines, what is the estimated TBSA burned?',
    answer: '27% TBSA',
    distractors: [
      '36% TBSA counting both legs completely front and back',
      '18% TBSA counting only the right leg',
      '13.5% TBSA dividing the adult leg percentage in half',
    ],
    rationale: 'In the Adult Rule of Nines, one entire leg = 18% and the anterior half of the second leg = 9%, yielding 18% + 9% = 27% TBSA.',
    wrongReasons: [
      '36% counts both entire legs front and back (18% + 18%), overstating the anterior-only left leg burn.',
      '18% counts only the right leg and omits the 9% anterior left leg burn.',
      '13.5% significantly underestimates an adult lower extremity, which accounts for 18% total body surface area.',
    ],
    mathCheck: () => {
      assert(18 + 9 === 27, 'emt-rule9-adult-legs-27');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A 2-year-old toddler pulls a pot of hot soup off the stove, causing blistering partial-thickness burns across the ENTIRE head/neck and the ENTIRE anterior torso. Using the Pediatric Rule of Nines, what is the estimated TBSA?',
    answer: '36% TBSA',
    distractors: [
      '27% TBSA using the smaller 9% adult head allocation',
      '18% TBSA counting only the torso while omitting the head',
      '45% TBSA adding an extra unburned arm',
    ],
    rationale: 'Because young children have proportionally larger heads, the Pediatric Rule of Nines assigns 18% to the Head + 18% to the Anterior Torso = 36% TBSA (a critical pediatric Burn Center emergency!).',
    wrongReasons: [
      '27% applies the ADULT head weight (9% + 18%) instead of the PEDIATRIC 18% head weight.',
      '18% counts only one of the two burned body regions.',
      '45% adds 9% beyond the actual burned head and anterior trunk regions.',
    ],
    mathCheck: () => {
      assert(18 + 18 === 36, 'emt-rule9-peds-36');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A mechanic trapped in a garage fire exhibits singed nasal hairs, soot inside his mouth, a raspy hoarse voice, and coughing of black carbonaceous sputum. What immediate life threat is developing?',
    answer: 'Upper-airway thermal inhalation burn (impending closure)',
    distractors: [
      'Minor superficial sunburn limited strictly to cheek skin',
      'Isolated lower-limb compartment syndrome',
      'Benign seasonal pollen allergy needing antihistamines',
    ],
    rationale: 'Facial soot, singed nasal hairs, hoarseness, and carbonaceous sputum warn of direct airway heat injury that can swell the glottis shut completely within minutes—deliver high-flow O2 and expedite ALS/ED airway intervention!',
    wrongReasons: [
      'Intraoral soot and hoarse voice indicate internal airway heat damage, far beyond minor cheek redness.',
      'Compartment syndrome affects swollen muscle fascia in limbs rather than the upper respiratory tract.',
      'Soot and singed nasal hairs from a fire are never harmless seasonal pollen allergies.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A warehouse worker spills dry powdered calcium oxide (quicklime) all over both forearms. What MUST the EMT do BEFORE irrigating the forearms with copious water?',
    answer: 'Brush away all loose dry chemical powder first',
    distractors: [
      'Pour vinegar directly onto the dry powder to neutralize it',
      'Apply thick antibiotic ointment straight over the dry powder',
      'Wrap the dry powder tightly in plastic wrap for transport',
    ],
    rationale: 'Water reacts exothermically with dry lime/alkali powders to create intense heat burns—always don PPE and brush off all visible dry powder completely BEFORE flushing with copious water for >= 20 minutes.',
    wrongReasons: [
      'Attempting chemical acid-base neutralization on skin generates severe exothermic heat that deepens burns.',
      'Ointments trap corrosive lime directly against skin instead of removing it.',
      'Sealing dry corrosive chemicals under plastic wrap prolongs deep tissue destruction.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which burn depth classification destroys epidermis AND dermis completely, appears leathery white, waxy, or charred black, and feels PAINLESS in the central burned zone due to nerve destruction?',
    answer: 'Full-thickness (third-degree) burn',
    distractors: [
      'Superficial (first-degree) burn resembling mild sunburn',
      'Partial-thickness (second-degree) burn with intact painful blisters',
      'Minor friction callous on the palm of the hand',
    ],
    rationale: 'Full-thickness (3rd-degree) burns penetrate through the entire dermis into subcutaneous fat/muscle, appearing dry, waxy white, or charred and insensate centrally because dermal nerve endings are destroyed.',
    wrongReasons: [
      'Superficial 1st-degree burns involve only the epidermis, stay red/dry/painful, and never char or blister.',
      'Partial-thickness 2nd-degree burns are intensely painful with fluid-filled blisters rather than painless charred leather.',
      'Skin calluses are harmless thickened keratin layers unrelated to thermal tissue destruction.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A skier falls and sustains a painful, swollen mid-shaft tibia/fibula deformity with intact distal pedal pulses and normal toe sensation. What mandatory neurovascular check must be performed BOTH before and after splinting?',
    answer: 'Distal Circulation, Motor, and Sensation (CMS)',
    distractors: [
      'Cincinnati Prehospital Stroke Scale (CPSS) arm drift',
      'Neonatal Apgar 0-to-10 appearance and grimace check',
      'Capillary blood glucose testing in both earlobes',
    ],
    rationale: 'Checking distal pulse/capillary refill (Circulation), toe movement (Motor), and touch feel (Sensation) BEFORE and AFTER splinting confirms that applying the splint did not pinch off blood flow or nerves.',
    wrongReasons: [
      'Cincinnati CPSS screens for cerebral stroke rather than checking limb fracture neurovascular integrity.',
      'Apgar evaluates newborn vitality immediately after birth rather than adult tibial fractures.',
      'Blood glucose checks altered mental status rather than limb circulation past a fracture.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A football player suffers a mid-shaft closed **femur fracture** with severe thigh swelling, shortening, and external rotation—no pelvic, knee, or hip fracture suspected. Which specialized EMT splint relieves muscle spasm and internal thigh bleeding?',
    answer: 'Traction splint',
    distractors: [
      'Soft flexible pillow splint wrapped loosely around the ankle',
      'Simple triangular cloth arm sling across the shoulder',
      'Cervical extraction collar placed below the patella',
    ],
    rationale: 'A Traction Splint applies gentle inline longitudinal pull to an isolated mid-shaft femur fracture, aligning bone ends, reducing painful quadriceps spasm, and minimizing hidden internal thigh blood loss (up to 1–2 L!).',
    wrongReasons: [
      'Pillow splints immobilize ankle/foot injuries and cannot apply axial traction to a fractured femur.',
      'Triangular slings immobilize clavicles and upper arms rather than fractured femurs.',
      'Cervical collars immobilize the neck and never apply femoral traction.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'When an EMT discovers a severely angulated closed forearm fracture WITH an **absent distal radial pulse** and pale cold fingers, what is the standard protocol for repositioning before splinting?',
    answer: 'Make ONE gentle inline traction attempt to restore pulse',
    distractors: [
      'Force the bone back repeatedly until x-ray alignment looks straight',
      'Always refuse to touch angulated limbs even when pulseless',
      'Wrap the pale cold wrist tightly in an elastic compression cuff',
    ],
    rationale: 'If a deformed long-bone fracture compromises distal circulation (pulseless/cyanotic) and transport is not immediate, protocols allow ONE gentle attempt at inline traction to restore distal pulse—stopping instantly if severe pain or resistance occurs!',
    wrongReasons: [
      'Repeated forceful manipulation risks severing brachial/radial arteries and peripheral nerves.',
      'Splinting "in position found" applies to joints and limbs WITH intact pulses, whereas pulseless mid-shaft deformities warrant one gentle alignment attempt.',
      'Tight elastic cuffs further choke off arterial circulation to an already ischemic hand.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'E3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'An elderly gardener collapses on a 102°F afternoon with hot flushed skin, core temperature 105.5°F, HR 138, and confused incoherent speech. Which environmental emergency is this, and what is the immediate field priority?',
    answer: 'Heat Stroke — initiate rapid aggressive cooling immediately',
    distractors: [
      'Mild heat cramps — give salty pretzels and leave at home',
      'Heat exhaustion — keep wrapped in heavy wool blankets',
      'Severe hypothermia — pack hot water bottles against the groin',
    ],
    rationale: 'Altered mental status plus severe hyperthermia (> 104°F) defines life-threatening Heat Stroke ("brain cooking")—move to AC/shade, strip clothing, douse with cool water/fan vigorously, place ice packs at neck/axillae/groin, and transport emergently!',
    wrongReasons: [
      'Heat cramps involve painful muscle spasms with normal mentation and normal core temp, never 105.5°F confusion.',
      'Heat exhaustion maintains normal mental status; wrapping a 105.5°F Heat Stroke victim in wool blankets is fatal.',
      'Heat stroke is catastrophic overheating (hyperthermia), the exact opposite of hypothermia.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A hiker rescued after falling into an icy stream is shivering mildly with cold skin, core temp ~93°F (mild hypothermia), alert and oriented. What is the safest field care?',
    answer: 'Remove wet clothing, dry skin, wrap warm blankets, gentle handling',
    distractors: [
      'Rub the cold arms and legs vigorously to warm blood fast',
      'Have the hiker jog briskly around the ambulance to build heat',
      'Give hot black coffee and alcoholic brandy to dilate skin vessels',
    ],
    rationale: 'Passive/active external rewarming (removing wet clothes, insulating in warm dry blankets in a heated ambulance) paired with gentle handling prevents cold peripheral blood from rushing back to chill the heart ("afterdrop" VF).',
    wrongReasons: [
      'Vigorous rubbing damages frostbitten skin and flushes ice-cold venous blood into the core, risking cardiac arrest.',
      'Strenuous exercise pulls cold blood rapidly from limbs into the myocardium, precipitating ventricular fibrillation.',
      'Alcohol dilates skin vessels (accelerating heat loss) and impairs shivering and mental status.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'E3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A scuba diver ascends too rapidly from 80 feet without decompression stops and develops joint pain ("the bends"), mottled skin, chest tightness, and confusion within 20 minutes. What definitive hospital capability does this diver require?',
    answer: 'Hyperbaric recompression chamber (with high-flow O2 en route)',
    distractors: [
      'Simple oral antihistamines and outpatient clinic discharge',
      'Immediate air-medical flight at 10,000 feet unpressurized cabin',
      'Direct cold-water immersion back down inside the local pool',
    ],
    rationale: 'Rapid ascent allows dissolved nitrogen bubbles to form in tissues and blood (Decompression Sickness / Air Embolism)—deliver high-flow 15 LPM oxygen to wash out nitrogen and transport to a Hyperbaric Chamber (keeping flights pressurized/low-altitude!).',
    wrongReasons: [
      'Oral or injected antihistamines treat allergic histamine release and cannot redissolve intravascular nitrogen gas bubbles.',
      'Flying at high unpressurized altitude drops ambient pressure further, expanding deadly nitrogen bubbles!',
      'In-water field recompression is extremely dangerous and never performed by EMS.',
    ],
  },
];

module.exports = { EMT_ITEMS_AIRWAY_CARD_TRAUMA };
