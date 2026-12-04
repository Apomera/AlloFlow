#!/usr/bin/env node
'use strict';

// HESI A2 — Domain 3: Vocabulary & Grammar (60 original items: HESI3.1=15, HESI3.2=15, HESI3.3=15, HESI3.4=15)

function mk(topicId, difficulty, prompt, answer, distractors, rationale, wrongReasons) {
  return {
    unit: 3,
    topicId,
    practiceId: 'HESI-P3',
    difficulty,
    cognitiveProcess: difficulty === 'foundational' ? 'comprehend' : 'apply',
    prompt,
    answer,
    distractors,
    rationale,
    wrongReasons,
  };
}

const HESI_ITEMS_D3 = [
  // =========================================================================
  // HESI3.1 High-Frequency HESI Clinical & Academic Vocabulary (15)
  // =========================================================================
  mk('HESI3.1', 'foundational',
    'Select the best meaning of the underlined word: *"The preoperative instruction sheet directs the client to **abstain** from solid food after midnight."*',
    'Voluntarily refrain',
    [
      'Consume rapidly in small bites',
      'Measure and record on a scale',
      'Request an alternative hospital tray',
    ],
    'In clinical NPO instructions, **`abstain`** means to hold back or voluntarily refrain from consuming food, fluid, tobacco, or alcohol.',
    [
      'eating rapidly directly violates fasting (`abstain`).',
      'weighing food describes dietary tracking rather than refraining.',
      'ordering another meal tray contradicts pre-anesthesia fasting.',
    ]),

  mk('HESI3.1', 'foundational',
    'Select the best meaning of the underlined word: *"Cold dry winter air tends to **exacerbate** exercise-induced bronchospasm in pediatric asthma."*',
    'Make more severe or worsen',
    [
      'Cure permanently without inhalers',
      'Mask from physical stethoscope exam',
      'Prevent prior to outdoor exposure',
    ],
    '**`Exacerbate`** means to aggravate, intensify, or make an existing symptom or disease worse (`its clinical antonyms are alleviate, mitigate, or ameliorate`).',
    [
      'curing or relieving corresponds to *alleviate*, the opposite of *exacerbate*.',
      'concealing signs describes *masking* or *occult* presentation.',
      'preventing episodes describes *prophylaxis*, not exacerbation.',
    ]),

  mk('HESI3.1', 'foundational',
    'Select the best meaning of the underlined word: *"Primary open-angle glaucoma has an **insidious** onset, often damaging peripheral retinal fibers before patients notice vision loss."*',
    'Gradual and subtle yet harmful',
    [
      'Explosive and painful within seconds',
      'Completely harmless and self-resolving',
      'Visible externally on the eyelashes',
    ],
    '**`Insidious`** describes a condition developing slowly, stealthily, and cumulatively without dramatic early warning symptoms (`contrasted with acute or fulminant`).',
    [
      'sudden explosive onset describes *acute* angle-closure glaucoma, not *insidious* progression.',
      'optic nerve fiber damage causes permanent vision loss if untreated.',
      'intraocular pressure damage occurs inside the globe, not on eyelashes.',
    ]),

  mk('HESI3.1', 'moderate',
    'Select the best meaning of the underlined word: *"Following intravenous furosemide, the nurse monitored the client closely for **untoward** electrolyte shifts."*',
    'Adverse and unfavorable',
    [
      'Intended and therapeutic',
      'Directed anatomically toward the feet',
      'Delayed by several calendar months',
    ],
    'In clinical nursing vocabulary, **`untoward`** means undesirable, adverse, or unexpected (such as hypokalemia or ototoxicity after loop diuretics).',
    [
      'desired therapeutic diuresis is the *intended* effect rather than an untoward reaction.',
      'downward anatomical direction is *inferior* or *caudal*, unrelated to *untoward*.',
      'furosemide electrolyte shifts occur acutely within hours, not months.',
    ]),

  mk('HESI3.1', 'foundational',
    'Select the best meaning of the underlined word: *"For posterior spinal decompression surgery, the anesthetized patient is positioned **prone** on padded chest bolsters."*',
    'Lying face down on the abdomen',
    [
      'Lying flat on the back facing upward',
      'Sitting upright at a ninety-degree angle',
      'Tilted head-down thirty degrees supine',
    ],
    '**`Prone`** means lying horizontally **face down** exposing the dorsal back (`whereas supine means lying face up on the spine, Fowler\'s is upright, and Trendelenburg is head-down`).',
    [
      'lying face up on the back defines the **supine** (dorsal recumbent) position.',
      'sitting upright at 90 degrees defines the **high-Fowler** position.',
      'head-down tilt defines the **Trendelenburg** position.',
    ]),

  mk('HESI3.1', 'moderate',
    'Select the best meaning of the underlined word: *"Active gastrointestinal bleeding is an absolute **contraindication** to systemic thrombolytic therapy."*',
    'Clinical condition making a treatment inadvisable or unsafe',
    [
      'Diagnostic confirmation requiring double the standard dose',
      'Over-the-counter supplement sold without a prescription',
      'Expected mild sensation confirming the medication is working',
    ],
    'A **`contraindication`** is a specific clinical factor or condition (such as active bleeding) that serves as a compelling reason **to withhold** a drug or procedure due to harm.',
    [
      'an *indication* is a reason to *give* a therapy, and active bleeding forbids (never doubles!) clot-busters.',
      'prescription vs. OTC regulatory status is unrelated to contraindications.',
      'mild expected effects are routine side effects, not absolute contraindications.',
    ]),

  mk('HESI3.1', 'foundational',
    'Select the best meaning of the underlined word: *"Check that the Foley drainage tubing is free of dependent loops and never **occluded** beneath the bedrail."*',
    'Blocked or obstructed',
    [
      'Transparent and graduated in milliliters',
      'Open and draining freely by gravity',
      'Sterilized with chlorhexidine gluconate',
    ],
    '**`Occluded`** means closed off, kinked, or obstructed so fluid cannot pass (`its direct clinical antonym is patent`).',
    [
      'clear tubing markings describe *translucent/graduated*, not occluded.',
      'open and unobstructed defines **patent**, the opposite of occluded.',
      'antiseptic disinfection describes *aseptic*, not occluded.',
    ]),

  mk('HESI3.1', 'moderate',
    'Select the best meaning of the underlined word: *"Patients with autonomic neuropathy often display **labile** blood pressures when changing posture."*',
    'Rapidly fluctuating and unstable',
    [
      'Consistently normal across twenty-four hours',
      'Measured exclusively in the lower extremities',
      'Resistant to inflatable sphygmomanometer cuffs',
    ],
    '**`Labile`** means readily or continually changing and unstable—whether describing labile blood pressure, labile blood glucose, or labile emotional affect.',
    [
      'steady, unchanging readings are *stable*, the opposite of *labile*.',
      'thigh/ankle cuff site selection does not define *labile*.',
      'cuff sizing does not define physiological lability.',
    ]),

  mk('HESI3.1', 'moderate',
    'Select the best meaning of the underlined word: *"Multiparous patients occasionally experience **precipitous** labor lasting fewer than three hours from regular contractions to birth."*',
    'Abrupt and unusually rapid',
    [
      'Prolonged beyond twenty-four hours',
      'Scheduled weeks ahead by cesarean section',
      'Painless due to dense epidural blockade',
    ],
    'In obstetrics and clinical assessment, **`precipitous`** means occurring suddenly, steeply, and extremely rapidly (`< 3 hours` total labor!).',
    [
      'prolonged obstructed labor is *dystocia*, the opposite of precipitous.',
      'elective scheduled cesarean delivery is planned rather than precipitous.',
      'anesthetic comfort does not define labor velocity.',
    ]),

  mk('HESI3.1', 'foundational',
    'Select the best meaning of the underlined word: *"After severe viral gastroenteritis, the toddler appeared **lethargic** and sunken-eyed in his mother\'s arms."*',
    'Sluggish, drowsy, and difficult to arouse',
    [
      'Energetic, playful, and inquisitive',
      'Flushed with high blood pressure',
      'Ravenous and demanding solid snacks',
    ],
    '**`Lethargic`** describes abnormal sluggishness, listlessness, and decreased responsiveness—a critical red flag in dehydrated pediatric patients.',
    [
      'alert playfulness indicates normal hydration rather than lethargy.',
      'dehydration causes pallor and hypotension rather than hypertension.',
      'acute gastroenteritis with lethargy reduces rather than increases appetite.',
    ]),

  mk('HESI3.1', 'moderate',
    'Select the best meaning of the underlined word: *"Choose an **impervious** surgical gown during high-splash orthopedic irrigation procedures."*',
    'Impenetrable to fluid strike-through',
    [
      'Breathable cotton absorbing liquids readily',
      'Biodegradable in warm laundry water',
      'Loosely woven for maximum airflow',
    ],
    '**`Impervious`** means incapable of being penetrated or passed through by moisture, blood, or body fluids—essential for fluid-resistant PPE.',
    [
      'absorbent cotton allows fluid strike-through (`permeable`), risking bloodborne exposure.',
      'dissolving in water would destroy barrier protection mid-surgery.',
      'loose porous weaves allow fluid penetration.',
    ]),

  mk('HESI3.1', 'moderate',
    'Select the best meaning of the underlined word: *"Chronic venous stasis ulcers are a late cutaneous **manifestation** of incompetent calf-vein valves."*',
    'Observable clinical sign or symptom',
    [
      'Preventive surgical cure',
      'Genetic immunity against edema',
      'Laboratory reagent artifact',
    ],
    'A **`manifestation`** is an outward, detectable sign, symptom, or physical expression of an underlying disease process.',
    [
      'ulcers are pathological *consequences/signs* of venous insufficiency, not a cure.',
      'incompetent valves *cause* edema rather than conferring immunity.',
      'a venous ulcer is a real tissue lesion on the patient\'s lower leg.',
    ]),

  mk('HESI3.1', 'foundational',
    'Select the best meaning of the underlined word: *"Upon inspecting the chronic stage-III heel ulcer, the wound nurse noted **copious** serosanguineous exudate saturating two gauze pads."*',
    'Abundant and profuse in volume',
    [
      'Scanty and barely detectable',
      'Odorless and completely dry',
      'Frozen by topical cryotherapy',
    ],
    '**`Copious`** means large in quantity, plentiful, or profuse in wound and sputum charting (`contrasted directly with scant or minimal drainage`).',
    [
      '*scant* or *minimal* is the antonym of *copious*.',
      'saturating two gauze pads proves heavy liquid volume rather than dryness.',
      'cryotherapy is unrelated to wound exudate volume.',
    ]),

  mk('HESI3.1', 'challenging',
    'Select the best meaning of the underlined word: *"In early hypovolemic shock, mild sinus tachycardia serves as a **compensatory** mechanism to maintain cardiac output despite falling stroke volume."*',
    'Counterbalancing a physiological deficit',
    [
      'Irreversible terminal organ failure',
      'Unrelated coincidental measurement error',
      'Medication-induced allergic anaphylaxis',
    ],
    'Because `CO = HR × SV`, raising heart rate **compensates** (`offsets or counterbalances`) reduced stroke volume so systemic perfusion is preserved during early shock.',
    [
      'uncompensated/irreversible shock occurs *after* compensatory mechanisms fail.',
      'baroreceptor-driven tachycardia is a purposeful homeostatic reflex, not artifact.',
      'hypovolemic compensation stems from volume loss rather than drug allergy.',
    ]),

  mk('HESI3.1', 'moderate',
    'Select the best meaning of the underlined word: *"Hospital discharge remains **contingent** upon the client demonstrating safe walker ambulation on stairs and tolerating oral fluids."*',
    'Dependent upon meeting specified conditions',
    [
      'Guaranteed regardless of physical therapy progress',
      'Postponed indefinitely for thirty calendar days',
      'Transferred automatically to another county clinic',
    ],
    '**`Contingent`** (followed by `on` or `upon`) means conditional—occurring only if stated prerequisites are satisfied first.',
    [
      'unconditional discharge contradicts having to pass stair ambulation and oral intake first.',
      'as soon as the two safety milestones are met, discharge proceeds.',
      '`contingent` describes conditional readiness rather than facility transfer.',
    ]),

  // =========================================================================
  // HESI3.2 Medical Roots, Prefixes, Suffixes & Confusable Pairs (15)
  // =========================================================================
  mk('HESI3.2', 'foundational',
    'Following an ischemic left-hemisphere stroke, a patient coughs violently whenever sipping thin water during a bedside swallow screen. Which medical term accurately charts **difficulty swallowing**?',
    '`Dysphagia`',
    [
      '`Dysphasia` denoting impaired language expression',
      '`Dyspnea` denoting labored shortness of breath',
      '`Dysuria` denoting painful burning urination',
    ],
    'From Greek *dys-* (difficult/impaired) + *-phagia* (*phagein*, to eat/swallow), **`dysphagia`** means difficulty swallowing (`whereas dysphasia = speech, dyspnea = breathing, dysuria = urination`).',
    [
      '`dysphasia` (`-phasia` = speech) describes language impairment rather than choking on thin liquids.',
      '`dyspnea` (`-pnea` = breathing) describes shortness of breath.',
      '`dysuria` (`-uria` = urine) describes painful micturition.',
    ]),

  mk('HESI3.2', 'foundational',
    'Decode the surgical procedure **`laparoscopic cholecystectomy`** using its Greek/Latin word parts.',
    'Surgical removal of the gallbladder',
    [
      'Creation of a permanent artificial opening into the colon',
      'Visual endoscopic inspection of the urinary bladder lining',
      'Surgical incision into the common bile duct without removal',
    ],
    '`Chole-` (bile) + `cyst` (sac/bladder -> `cholecyst` = gallbladder) + **`-ectomy` (surgical excision/removal)** means **surgical removal of the gallbladder**.',
    [
      'creating a colon opening is a *colostomy* (`colon + -ostomy`).',
      'visual inspection of the urinary bladder is *cystoscopy* (`cyst/o + -scopy`).',
      'cutting into the bile duct without removing the gallbladder is *choledochotomy* (`-otomy`).',
    ]),

  mk('HESI3.2', 'foundational',
    'A complete blood count (CBC) in a patient receiving cytotoxic chemotherapy reports severe **`leukopenia`** and **`thrombocytopenia`**. What do these two terms indicate?',
    'Deficiency of white blood cells and deficiency of platelets',
    [
      'Excessive white blood cells and excessive red blood cells',
      'Malignant clotting inside veins and enlarged lymph nodes',
      'Deficiency of hemoglobin iron and elevated serum bilirubin',
    ],
    '`Leuk/o` (white blood cells) + `-penia` (deficiency/poverty) = **low WBC count**; `thrombocyt/o` (clotting cells/platelets) + `-penia` = **low platelet count** (`infection + bleeding precautions!`).',
    [
      'elevated counts use the suffix `-cytosis` or `-ilia` (`leukocytosis`), never `-penia`.',
      'intravascular clot formation is *thrombosis*, and node enlargement is *lymphadenopathy*.',
      'low RBC/hemoglobin is *anemia*, and yellow bilirubin pigment causes *jaundice/icterus*.',
    ]),

  mk('HESI3.2', 'moderate',
    'Contrast a **`tracheotomy`** with a **`tracheostomy`** based on their suffixes.',
    '`Tracheotomy` is a surgical incision into the trachea; `tracheostomy` creates an opening (stoma).',
    [
      '`Tracheotomy` removes the entire larynx; `tracheostomy` sutures the trachea closed.',
      '`Tracheotomy` visualizes bronchi via camera; `tracheostomy` crushes tracheal rings.',
      'Both terms mean complete surgical excision of the thyroid and windpipe.',
    ],
    'Suffix **`-otomy`** means *cutting / making an incision into* (`tracheotomy`), whereas **`-ostomy`** means *creating a new mouth/stoma opening* to the surface (`tracheostomy`).',
    [
      'larynx removal is *laryngectomy* (`-ectomy`), and suturing is *-rrhaphy*.',
      'camera visualization of bronchi is *bronchoscopy* (`-scopy`).',
      'surgical excision uses `-ectomy`, never `-otomy` or `-ostomy`.',
    ]),

  mk('HESI3.2', 'foundational',
    'An adult patient\'s heart rate is `44 beats/min` (`< 60 bpm`) and respiratory rate is `28 breaths/min` (`> 20/min`). Which pair of medical terms accurately documents these two vital signs?',
    '`Bradycardia` and `tachypnea`',
    [
      '`Tachycardia` and `bradypnea` reversing both prefixes',
      '`Cardiomegaly` and `apnea` indicating heart enlargement and no breathing',
      '`Arrhythmia` and `orthopnea` ignoring rate prefixes completely',
    ],
    'Prefix **`brady-`** means *slow* (`bradycardia = HR < 60 bpm`), while **`tachy-`** means *fast/rapid* (`tachypnea = RR > 20 breaths/min`).',
    [
      'this swaps `brady-` (slow) and `tachy-` (rapid).',
      '`-megaly` means enlargement and `apnea` (`a-` = without) means complete cessation of breathing.',
      '`orthopnea` means shortness of breath specifically when lying flat.',
    ]),

  mk('HESI3.2', 'moderate',
    'A trauma CT scan reveals **`hepatosplenomegaly`** and a right **`subdural` hematoma**. What anatomical findings do these terms describe?',
    'Enlargement of both liver and spleen, plus blood collection beneath the dura mater',
    [
      'Rupture of the stomach and pancreas, plus blood above the skull periosteum',
      'Inflammation of the kidney and ureter, plus fluid inside brain ventricles',
      'Atrophy of the gallbladder, plus infection between spinal vertebrae',
    ],
    '`Hepat/o` (liver) + `splen/o` (spleen) + `-megaly` (enlargement) = **enlarged liver and spleen**; `sub-` (under/beneath) + `dural` (dura mater meningeal layer) + `hemat/oma` (blood mass).',
    [
      'stomach/pancreas would be *gastr/o* and *pancreat/o*, and above skull bone is *subgaleal/epidural*.',
      'kidney/ureter inflammation is *pyelonephritis / ureteritis*.',
      'gallbladder is *cholecyst/o*, and shrinkage is *atrophy*, opposite of *-megaly*.',
    ]),

  mk('HESI3.2', 'foundational',
    'A post-renal obstruction patient produces only `180 mL` of urine over 24 hours (`scanty urine output < 400 mL/day`). Which medical term documents this finding?',
    '`Oliguria`',
    [
      '`Polyuria` denoting excessive urine volume (`> 2.5–3 L/day`)',
      '`Glycosuria` denoting glucose excreted in the urine',
      '`Nocturia` denoting frequent nighttime awakening to void',
    ],
    'Prefix **`olig/o-`** means *scanty, few, or little* + `-uria` (urine condition) -> **`oliguria`** (`adult urine output 100–400 mL/24 hr`; `< 50–100 mL/24 hr` is `anuria`).',
    [
      '`poly-` means *many/much*, the opposite of scanty output.',
      '`glycos/o` refers to sugar in urine rather than low urine volume.',
      '`noct/i` refers to nighttime voiding frequency rather than 24-hour scarcity.',
    ]),

  mk('HESI3.2', 'moderate',
    'Choose the pair of words that correctly completes the clinical note: *"Dehydration can severely (affect / effect) renal perfusion, producing an immediate (affect / effect) on hourly urine output."*',
    '`affect`; `effect`',
    [
      '`effect`; `affect` reversing verb and noun roles',
      '`affect`; `affect` using the verb in the noun slot',
      '`effect`; `effect` using the noun after modal verb `can`',
    ],
    'After modal auxiliary `"can"`, a **verb** meaning *to influence* is required (**`affect`**); after `"an immediate"`, a **noun** meaning *result/consequence* is required (**`effect`**).',
    [
      '`effect` as a verb means "to bring about a new policy" (*effect change*), not *influence perfusion*, and `"an immediate affect"` misuses psych demeanor.',
      '`"an immediate"` + `"on"` requires the result noun `effect`.',
      '`"can severely effect renal perfusion"` misuses `effect` where *influence* (`affect`) is meant.',
    ]),

  mk('HESI3.2', 'moderate',
    'In which psychiatric assessment sentence is the word **`affect`** used **correctly as a noun**?',
    'Throughout the intake interview, the depressed client exhibited a blunted, flat affect.',
    [
      'The new antihypertensive regimen produced a rapid positive affect on systolic pressure.',
      'Side affects of first-generation antihistamines include dry mouth and urinary retention.',
      'Did the physical therapy exercises have any measurable affect on knee flexion?',
    ],
    'In psychology and nursing mental-status exams, **`affect` (noun, pronounced AF-ekt)** means a patient\'s observable **outward emotional expression** (`flat, blunted, labile, or congruent affect`)!',
    [
      'physiological *result/outcome* on blood pressure requires the noun **`effect`**.',
      'adverse drug consequences are spelled **side `effects`**, never *side affects*.',
      '`"measurable [result]"` requires the noun **`effect`**.',
    ]),

  mk('HESI3.2', 'foundational',
    'Choose the correct word to complete the infection-control report: *"Units using automated UV-C room disinfection recorded 38% (fewer / less) hospital-acquired infections and consumed (fewer / less) bleach solution per month."*',
    '`fewer`; `less`',
    [
      '`less`; `fewer` reversing countable and mass nouns',
      '`less`; `less` applying mass modifier to plural `infections`',
      '`fewer`; `fewer` applying countable modifier to uncountable `solution`',
    ],
    'Use **`fewer`** for **countable plural nouns** (`infections`: 1 infection, 2 infections) and **`less`** for **uncountable mass quantities** (`bleach solution`).',
    [
      'this reverses the standard English countable vs. mass-noun rule.',
      '`infections` is a countable plural noun requiring `fewer`.',
      '`bleach solution` (liquid volume, not individual bottles) is an uncountable mass noun requiring `less`.',
    ]),

  mk('HESI3.2', 'moderate',
    'Complete the bedside instruction accurately: *"Please (lie / lay) flat on the examination table for five minutes while I (lie / lay) the warm ultrasound gel bottle on the counter."*',
    '`lie`; `lay`',
    [
      '`lay`; `lie` reversing transitive and intransitive verbs',
      '`lay`; `lay` using transitive `lay` without a direct object',
      '`lain`; `laid` using past participles after imperative/present cues',
    ],
    'Intransitive **`lie`** means *to recline one\'s own body* (no direct object: `lie flat`), whereas transitive **`lay`** means *to place an object down* (direct object: `the warm ultrasound gel bottle`).',
    [
      '`"Please lay flat"` lacks a direct object, and `"lie the bottle"` misuses intransitive `lie`.',
      'imperative `"Please lay flat"` is non-standard without a direct object.',
      '`lain` and `laid` cannot follow imperative `"Please"` or present `"while I"`.',
    ]),

  mk('HESI3.2', 'moderate',
    'Choose the correct preposition pair: *"Divide the workload evenly (between / among) the four telemetry nurses, after settling the scheduling swap (between / among) Nurse Ortiz and Nurse Lin."*',
    '`among`; `between`',
    [
      '`between`; `among` reversing group-of-four and pair-of-two',
      '`among`; `among` using `among` for a two-person pair',
      '`between`; `between` using `between` for an undifferentiated group of four',
    ],
    'Standard HESI grammar uses **`among`** for relationships involving **three or more** members collectively (`four telemetry nurses`) and **`between`** for **two** distinct individuals (`Nurse Ortiz and Nurse Lin`).',
    [
      'this reverses the `3+` (`among`) and `2` (`between`) distinction.',
      'a two-person swap (`Ortiz and Lin`) requires `between`.',
      'distributing across a collective group of four uses `among`.',
    ]),

  mk('HESI3.2', 'foundational',
    'Which sentence uses **`i.e.`** (*that is*) and **`e.g.`** (*for example*) accurately in clinical writing?',
    'Watch vitals on opioids (e.g., fentanyl) and reverse apnea with the antagonist (i.e., naloxone).',
    [
      'Avoid nephrotoxic drugs (i.e., ibuprofen) and check normal body temperature (e.g., 37.0°C exact).',
      'Encourage clear liquids (i.e., apple juice) and administer the sole antidote (e.g., N-acetylcysteine).',
      'Both `i.e.` and `e.g.` are interchangeable abbreviations meaning "and others."',
    ],
    '**`e.g.`** (*exempli gratia* = **for example**) introduces non-exhaustive examples from a larger class (`hydromorphone, fentanyl`), whereas **`i.e.`** (*id est* = **that is / specifically**) restates or specifies the exact equivalent (`naloxone`).',
    [
      'ibuprofen is just one example among many nephrotoxic drugs (`needs e.g.`), while an exact definition uses `i.e.`.',
      'apple juice is one example of many clear liquids (`needs e.g.`), whereas specifying the exact antidote uses `i.e.`.',
      '*et al.* / *etc.* mean "and others"; `e.g.` and `i.e.` have distinct meanings.',
    ]),

  mk('HESI3.2', 'challenging',
    'Choose the correct pair: *"Walk (farther / further) down the rehabilitation parallel bars today than yesterday, and contact cardiology for (farther / further) diagnostic workup if chest tightness recurs."*',
    '`farther`; `further`',
    [
      '`further`; `farther` using physical `farther` for abstract workup',
      '`farther`; `farther` applying physical distance to diagnostic evaluation',
      '`further`; `further` ignoring measurable parallel-bar walking distance',
    ],
    'Use **`farther`** (containing **`far`**) for **measurable physical distance** (`down the parallel bars`) and **`further`** for **additional degree, time, or abstract investigation** (`further diagnostic workup`).',
    [
      '`farther` applies strictly to physical spatial distance, never abstract workups.',
      '`"farther diagnostic workup"` misapplies spatial distance to medical testing.',
      'formal HESI usage distinguishes physical `farther` (`parallel bars`) from figurative `further`.',
    ]),

  mk('HESI3.2', 'foundational',
    'Break down **`osteomalacia`** vs. **`osteoporosis`** vs. **`osteomyelitis`**—which one specifically denotes **infectious inflammation of bone and bone marrow**?',
    '`Osteomyelitis`',
    [
      '`Osteomalacia` (`-malacia` = abnormal softening from vitamin D deficit)',
      '`Osteoporosis` (`-porosis` = porous decreased bone mineral density)',
      '`Osteoarthritis` (`arthr/o + -itis` = degenerative joint inflammation)',
    ],
    '`Oste/o` (bone) + `myel/o` (bone marrow / spinal cord) + **`-itis` (inflammation/infection)** defines **`osteomyelitis`**.',
    [
      '`-malacia` means *softening* (adult rickets), not bone-marrow infection.',
      '`-porosis` describes fragile porous trabecular bone density loss.',
      '`arthr/o` refers to *joints* (articular cartilage degeneration), not marrow infection.',
    ]),

  // =========================================================================
  // HESI3.3 Parts of Speech, Subject-Verb Agreement & Pronoun Case (15)
  // =========================================================================
  mk('HESI3.3', 'foundational',
    'Identify the part of speech of the underlined word: *"The charge nurse spoke **calmly** to the frightened family in the waiting room."*',
    'Adverb',
    [
      'Predicate adjective modifying `charge nurse`',
      'Preposition introducing `to the frightened family`',
      'Coordinating conjunction joining two clauses',
    ],
    '**`Calmly`** answers *how* the action verb `spoke` was performed—words modifying verbs, adjectives, or other adverbs are **adverbs**.',
    [
      'an adjective (`calm`) modifies a noun (`a calm nurse`), whereas `spoke` is an action verb requiring adverb `calmly`.',
      '`to` and `in` are the prepositions in this sentence.',
      'there is only one clause and zero conjunctions (`FANBOYS`) present.',
    ]),

  mk('HESI3.3', 'moderate',
    'Which sentence uses an adjective vs. adverb **correctly** after a sensory linking verb?',
    'After cool-mist therapy, the child\'s breathing sounded clear, and she slept peacefully.',
    [
      'After cool-mist therapy, the child\'s breathing sounded clearly, and she slept peaceful.',
      'The infected surgical incision smelled badly before antibiotic irrigation began.',
      'The post-anesthesia patient felt Weakly when standing beside the bedside commode.',
    ],
    '`Sounded` here is a **sensory linking verb** describing the subject `breathing` (`breathing = clear`, **predicate adjective**!), whereas `slept` is an **action verb** modified by the **adverb** `peacefully`.',
    [
      '`sounded clearly` misuses an adverb after a linking verb, and `slept peaceful` drops `-ly` on an action verb.',
      '`smelled badly` implies the incision had a poor sense of smell; linking verb `smelled` takes predicate adjective **`bad`**!',
      'sensory state of health after linking verb `felt` takes predicate adjective **`weak`** (`felt weak`).',
    ]),

  mk('HESI3.3', 'foundational',
    'Select the verb that agrees with the true grammatical subject: *"The box of single-use insulin pen needles (is / are) stored inside the locked medication room."*',
    '`is`',
    [
      '`are` agreeing erroneously with plural object `needles`',
      '`were` shifting into plural past tense',
      '`have been` pairing plural auxiliary with singular `box`',
    ],
    'Cross out the prepositional phrase `[of single-use insulin pen needles]`: the singular subject **`box`** requires the singular verb **`is`**.',
    [
      '`needles` is the object of the preposition `of`—the object of a preposition is NEVER the subject of a sentence!',
      '`were` is plural (`singular past would be was`).',
      '`have been` is plural (`singular present perfect would be has been`).',
    ]),

  mk('HESI3.3', 'moderate',
    'Select the grammatically correct sentence under **`neither...nor`** subject-verb agreement rules:',
    'Neither the attending cardiologist nor the night-shift nurses were notified of the potassium value.',
    [
      'Neither the attending cardiologist nor the night-shift nurses was notified of the potassium value.',
      'Neither the night-shift nurses nor the attending cardiologist were notified of the potassium value.',
      'Neither of the two defibrillator pads are attached firmly to the mannequin chest.',
    ],
    'With correlative conjunctions **`neither...nor`** and **`either...or`**, the verb agrees with the **nearer (closer) subject**: plural `nurses` sits next to the verb, requiring plural **`were`**!',
    [
      'closer subject `nurses` is plural, so singular `was` is incorrect.',
      'here closer subject `cardiologist` is singular, which would require singular `was` instead of `were`.',
      'pronoun `Neither` alone (`Neither [of the pads]`) is strictly singular, requiring **`is`**!',
    ]),

  mk('HESI3.3', 'foundational',
    'Which sentence demonstrates correct **indefinite-pronoun** agreement?',
    'Everyone scheduled for morning clinical rotation has submitted an updated immunization record.',
    [
      'Everyone scheduled for morning clinical rotation have submitted an updated record.',
      'Each of the sterile urinary catheter kits are missing an iodine swab packet.',
      'Somebody in the outpatient phlebotomy bays were leaving tourniquets uncleaned.',
    ],
    'Indefinite pronouns ending in `-one`, `-body`, or `-thing` (`everyone, somebody, anyone`) as well as `each, either, neither` are **grammatically singular**, requiring singular **`has`**!',
    [
      'singular `Everyone` cannot take plural verb `have`.',
      'singular subject `Each` (`ignore "of the... kits"`) requires singular `is`, not `are`.',
      'singular `Somebody` requires singular `was`, not `were`.',
    ]),

  mk('HESI3.3', 'moderate',
    'Choose the correct pronoun to complete the sentence: *"The respiratory therapist demonstrated tracheostomy suctioning for the nursing student and (I / me / myself)."*',
    '`me`',
    [
      '`I` using subjective case as the object of preposition `for`',
      '`myself` using a reflexive pronoun without matching subject `I`',
      '`we` using first-person plural subjective case after `for`',
    ],
    'The pronoun is part of the compound object of the preposition **`for`** (`for [the nursing student and] me`): prepositions **always** govern **objective case (`me`)**!',
    [
      'drop `"the nursing student and"`: you would never say *"demonstrated suctioning for I"*!',
      'reflexive `myself` is valid only when `I` is already the subject of the clause.',
      '`we` is subjective (`objective plural would be us`).',
    ]),

  mk('HESI3.3', 'moderate',
    'Select the sentence that uses **`who`** or **`whom`** correctly in formal clinical English:',
    'The infectious-disease specialist whom the emergency physician consulted ordered vancomycin.',
    [
      'The infectious-disease specialist who the emergency physician consulted ordered vancomycin.',
      'Whom is assigned to triage pediatric asthma arrivals in Bay 4 this afternoon?',
      'Give this discharge walker handout to whomever requests mobility teaching at checkout.',
    ],
    'Isolate the relative clause `[whom the emergency physician consulted]`: the emergency physician (`subject`) consulted **him/her** (`direct object`!) -> objective **`whom`**!',
    [
      'inside the relative clause, the specialist is the *direct object* of `consulted`, requiring `whom`.',
      'as the *subject* of `is assigned` (*He is assigned*), subjective **`Who`** is required.',
      'inside the noun clause `[whoever requests mobility teaching]`, the pronoun is the *subject* of `requests`, requiring subjective **`whoever`**!',
    ]),

  mk('HESI3.3', 'foundational',
    'Which sentence uses **`its` / `it\'s`** and **`whose` / `who\'s`** with zero apostrophe errors?',
    'The infusion pump sounded its occlusion alarm for the patient whose IV line kinked at the elbow.',
    [
      'The infusion pump sounded it\'s occlusion alarm for the patient who\'s IV line kinked.',
      'It\'s battery backup held a charge, yet nobody knew who\'s stethoscope was left behind.',
      'Check whether its time to recalibrate the glucometer whose test strips expired.',
    ],
    'Possessive pronouns **`its`** (*belonging to it*) and **`whose`** (*belonging to whom*) **never take apostrophes**; `it\'s` (`it is`) and `who\'s` (`who is`) are strictly contractions!',
    [
      'expanding `it\'s` (*sounded it is alarm*) and `who\'s` (*patient who is IV line*) proves both are wrong.',
      'possessive `Its battery` and `whose stethoscope` must omit apostrophes.',
      '`"whether it is time"` requires the contraction **`it\'s`**.',
    ]),

  mk('HESI3.3', 'moderate',
    'Identify the part of speech of the underlined word: *"Wait beside the medication cart **until** the pharmacist verifies the pediatric gentamicin dose."*',
    'Subordinating conjunction',
    [
      'Preposition governing a noun phrase without a verb',
      'Interjection expressing sudden emotional surprise',
      'Relative pronoun referring back to `medication cart`',
    ],
    'Here **`until`** introduces a full dependent clause containing both a subject (`the pharmacist`) and a verb (`verifies`), functioning as a **subordinating conjunction** (`if followed only by a noun like "until noon", it would be a preposition!`).',
    [
      'because `the pharmacist verifies...` has a subject + finite verb, `until` acts as a subordinating conjunction rather than a preposition.',
      'interjections (`Oh!`, `Whoa!`) stand grammatically independent.',
      'relative pronouns are `who, whom, whose, which, that`.',
    ]),

  mk('HESI3.3', 'moderate',
    'Which sentence avoids **vague or ambiguous pronoun reference** in clinical charting?',
    'When Nurse Patel handed the preceptor the syringe, Nurse Patel noticed an air bubble in the barrel.',
    [
      'When Nurse Patel handed the female preceptor the syringe, she noticed an air bubble in it.',
      'Remove the soiled dressing from the surgical site and place it in the biohazard bag.',
      'Although potassium and insulin lower serum potassium acutely, this requires cardiac monitoring.',
    ],
    'Repeating or specifying `Nurse Patel` and `the barrel` eliminates the ambiguity of `"she"` (Patel vs. preceptor?) and `"it"` (syringe vs. hand?).',
    [
      '`"she"` could refer to either Nurse Patel or the female preceptor!',
      'grammatically `"it"` could momentarily attach to `surgical site` rather than `soiled dressing`.',
      'bare demonstrative `"this"` lacks a specific noun (`"this infusion"` / `"this therapy"`).',
    ]),

  mk('HESI3.3', 'foundational',
    'Select the correct pronoun pair: *"(We / Us) student nurses reviewed arterial blood gas interpretation before the instructor quizzed (we / us)."*',
    '`We`; `us`',
    [
      '`Us`; `we` inverting subject and direct-object cases',
      '`Us`; `us` using objective case for the sentence subject',
      '`We`; `we` using subjective case after transitive verb `quizzed`',
    ],
    'Drop the appositive noun `student nurses` to test instantly: **"`We` reviewed..."** (subject of `reviewed` = subjective `We`) and **"...the instructor quizzed `us`"** (direct object of `quizzed` = objective `us`).',
    [
      '*"Us reviewed"* and *"quizzed we"* both violate pronoun case.',
      '*"Us [student nurses] reviewed"* misuses objective `Us` as the subject.',
      '`quizzed` is an action verb requiring objective `us`.',
    ]),

  mk('HESI3.3', 'challenging',
    'Select the correct verb in this inverted clinical sentence: *"Along the back wall of the resuscitation bay (stands / stand) two fully stocked pediatric Broselow carts and a portable defibrillator."*',
    '`stand`',
    [
      '`stands` mistaking singular `resuscitation bay` for the subject',
      '`is standing` pairing singular auxiliary with a compound subject',
      '`was` shifting to singular past tense for three equipment items',
    ],
    'In **inverted sentences** opening with prepositional phrases (`Along the back wall of the resuscitation bay`), flip the sentence into normal order: *"Two... carts and a... defibrillator **[plural compound subject] stand** along the back wall"*!',
    [
      '`wall` and `bay` are objects of prepositions (`Along`, `of`), never the subject.',
      'the compound subject joined by `and` (`two carts and a defibrillator`) is plural (`are standing`, not `is`).',
      '`was` is singular and fails to agree with the three-item compound subject.',
    ]),

  mk('HESI3.3', 'moderate',
    'Which sentence handles **collective or `-ics` nouns** correctly in formal HESI grammar?',
    'The ethics committee has reached a unanimous recommendation regarding palliative extubation.',
    [
      'Pediatrics are the specialty rotation scheduled for our cohort next month.',
      'The surgical team were putting on its sterile gowns at staggered times.',
      'Measles are preventable through two doses of live attenuated MMR vaccine.',
    ],
    'Acting together as a **single unified body** (`"a unanimous recommendation"`), collective noun **`committee`** is singular and takes **`has`** (`and diseases/academic fields like measles, pediatrics, physics take singular verbs "is"!`).',
    [
      'academic/medical disciplines ending in `-ics` (`Pediatrics`, `Obstetrics`, `Genetics`) take singular **`is`**.',
      'mixing plural verb `were` with singular pronoun `its` creates a number shift inside one clause.',
      'disease names ending in `-s` (`Measles`, `Mumps`, `Rabies`, `Shingles`) are singular nouns taking **`is`**!',
    ]),

  mk('HESI3.3', 'foundational',
    'Identify the **direct object** in the sentence: *"During morning rounds, the clinical pharmacist adjusted the elderly patient\'s vancomycin trough schedule."*',
    '`schedule`',
    [
      '`rounds` (object of the preposition `During`)',
      '`pharmacist` (grammatical subject performing the verb)',
      '`patient\'s` (possessive noun modifying `schedule`)',
    ],
    'Ask *"Subject + Verb + WHAT?"*: `the clinical pharmacist` (`subject`) `adjusted` (`transitive verb`) **`schedule`** (`direct object`; modified by `the elderly patient\'s vancomycin trough`).',
    [
      '`rounds` is the object of the opening preposition `During`.',
      '`pharmacist` is the subject, not the receiver of `adjusted`.',
      '`patient\'s` functions as a possessive determiner modifying `schedule`.',
    ]),

  mk('HESI3.3', 'moderate',
    'Choose the grammatically correct comparative/superlative sentence:',
    'Between the radial and femoral arterial access sites, radial cannulation carries the lower bleeding risk.',
    [
      'Between the radial and femoral arterial access sites, radial cannulation carries the lowest bleeding risk.',
      'This electronic tympanic thermometer is more accurater than axillary chemical strips.',
      'Of the four telemetry monitors on the hallway wall, Bed 12 displays the clearer waveform.',
    ],
    'When comparing **exactly two** items (`Between the radial and femoral sites`), formal English requires the **comparative degree (`lower`, `more accurate`, `clearer`)**, reserving the **superlative (`lowest`, `most accurate`, `clearest`)** for **three or more** items!',
    [
      'superlative `lowest` requires comparing `3+` sites; comparing `2` sites requires comparative `lower`.',
      '`more accurater` is a **double comparative** (`use "more accurate"`).',
      'comparing `4` monitors (`3+`) requires the superlative **`clearest`** rather than comparative `clearer`.',
    ]),

  // =========================================================================
  // HESI3.4 Clauses, Punctuation, Modifiers & Clear Clinical Charting (15)
  // =========================================================================
  mk('HESI3.4', 'foundational',
    'Which sentence corrects the **comma splice** properly?',
    'The client\'s potassium fell to 3.0 mEq/L; therefore, oral potassium chloride was prescribed.',
    [
      'The client\'s potassium fell to 3.0 mEq/L, therefore, oral potassium chloride was prescribed (comma splice).',
      'The client\'s potassium fell to 3.0 mEq/L, oral potassium chloride was prescribed (bare comma).',
      'The client\'s potassium fell to 3.0 mEq/L therefore oral potassium chloride was prescribed (fused run-on).',
    ],
    'Joining two independent clauses with the conjunctive adverb **`therefore`** requires a **semicolon before and a comma after (`; therefore,`)** (or two separate sentences with a period).',
    [
      'placing only a comma before `therefore` creates a classic conjunctive-adverb **comma splice**.',
      'joining two complete clauses with a bare comma is a **comma splice**.',
      'running two independent clauses together with zero punctuation is a **fused run-on sentence**.',
    ]),

  mk('HESI3.4', 'moderate',
    'Which sentence is **completely free** of a dangling or misplaced modifier?',
    'Spiking an oral temperature of 39.2°C at midnight, the postoperative client received blood cultures.',
    [
      'Spiking an oral temperature of 39.2°C at midnight, blood cultures were drawn by the phlebotomist.',
      'Spiking an oral temperature of 39.2°C at midnight, the night nurse paged the surgical resident.',
      'The nurse administered liquid acetaminophen to the febrile toddler in a plastic medicine cup.',
    ],
    'Ask *"Who spiked an oral temperature of 39.2°C?"* — **`the postoperative client`**, which must appear **immediately after the introductory comma**!',
    [
      'placing `blood cultures` after the comma makes *the blood cultures* spike a fever (dangling modifier).',
      'placing `the night nurse` after the comma implies *the nurse* had a 39.2°C fever!',
      '`"the febrile toddler in a plastic medicine cup"` misplaces the prepositional phrase so the toddler is sitting inside a medicine cup!',
    ]),

  mk('HESI3.4', 'foundational',
    'Which care-plan goal demonstrates **parallel grammatical structure** across its three items?',
    'Before discharge, the client will demonstrate insulin drawing, verbalize hypoglycemia signs, and log morning glucose readings.',
    [
      'Before discharge, the client will demonstrate insulin drawing, verbalizing hypoglycemia signs, and morning glucose logs.',
      'The triage nurse assessed airway patency, breathing effort, and was checking distal capillary refill.',
      'Proper sterile gloving requires washing hands, a flat dry surface, and to inspect package integrity.',
    ],
    'After modal auxiliary **`will`**, all three coordinated elements use matching **base-form transitive verbs + noun objects**: `demonstrate...`, `verbalize...`, and `log...`.',
    [
      'mixes base verb (`demonstrate`), `-ing` participle (`verbalizing`), and bare noun phrase (`logs`).',
      'mixes two noun objects (`patency`, `effort`) with a past progressive verb (`was checking`).',
      'mixes gerund (`washing`), noun phrase (`a flat dry surface`), and infinitive (`to inspect`).',
    ]),

  mk('HESI3.4', 'moderate',
    'Which sentence uses **possessive apostrophes** accurately for both regular and irregular nouns?',
    'The children\'s oncology playroom sits directly across from the two charge nurses\' station.',
    [
      'The childrens\' oncology playroom sits directly across from the two charge nurse\'s station.',
      'The children\'s oncology playroom sits directly across from the two charge nurses\'s station.',
      'All patient\'s wristbands must be scanned prior to opening the womens\' health clinic.',
    ],
    'Form the plural FIRST: `children` is already an irregular plural not ending in `-s`, so add **`\'s` (`children\'s`)**; `two charge nurses` is a regular plural ending in `-s`, so add **only an apostrophe after `-s` (`nurses\'`)**!',
    [
      '`childrens\'` is misspelled (`plural is children, not childrens`), and `two charge nurse\'s` uses singular `nurse\'s` for two nurses.',
      'regular plural `nurses` takes `nurses\'`, not `nurses\'s`.',
      '`All patients\'` (plural) and irregular plural `women\'s` (not `womens\'`) are required.',
    ]),

  mk('HESI3.4', 'moderate',
    'Which sentence uses a **colon (`:`)** correctly according to formal punctuation rules?',
    'Pack three essential supplies before entering the contact-isolation room: nitrile gloves, an impervious gown, and a dedicated stethoscope.',
    [
      'Before entering the contact-isolation room, pack: nitrile gloves, an impervious gown, and a dedicated stethoscope.',
      'Standard contact-isolation precautions require: nitrile gloves, an impervious gown, and hand hygiene.',
      'The three primary Cushing triad signs are: widened pulse pressure, bradycardia, and irregular respirations.',
    ],
    'A colon introducing a list MUST follow a **grammatically complete independent clause** (`"Pack three essential supplies before entering the contact-isolation room"` stands alone as a complete sentence!).',
    [
      'never place a colon directly after a transitive verb (`pack:`) separating verb from its direct objects!',
      'never place a colon directly after `require:` without a complete preceding clause (`such as "the following"`).',
      'never place a colon directly after a linking verb (`are:`) separating verb from subject complements!',
    ]),

  mk('HESI3.4', 'foundational',
    'Identify the **sentence fragment** among the four clinical statements below:',
    'Although postsurgical pain fell from 8/10 to 2/10 within thirty minutes of ketorolac.',
    [
      'Pain decreased from 8/10 to 2/10 within thirty minutes of intravenous ketorolac.',
      'Because kidney function remained normal, the surgeon prescribed ketorolac.',
      'Reassess the surgical dressing every two hours throughout the night shift.',
    ],
    'Opening with subordinating conjunction **`Although`** turns the entire word group into a **dependent clause** lacking a main independent clause to complete the thought (**fragment**!).',
    [
      'has main subject `Pain` + finite verb `decreased` (`complete sentence`).',
      'follows the dependent `Because...` clause with independent clause `the surgeon prescribed ketorolac`.',
      'is a complete **imperative** sentence with understood subject `(You)` + verb `Reassess`.',
    ]),

  mk('HESI3.4', 'moderate',
    'Distinguish **restrictive (essential)** vs. **nonrestrictive (nonessential)** clause punctuation—which sentence is punctuated properly when **only expired vials** (not all vials!) should be discarded?',
    'Discard multi-dose insulin vials that have been open longer than twenty-eight days.',
    [
      'Discard multi-dose insulin vials, which have been open longer than twenty-eight days (nonrestrictive).',
      'Discard, multi-dose insulin vials that have been open, longer than twenty-eight days (verb-object split).',
      'Multi-dose insulin vials, that have been open twenty-eight days must be discarded (comma before that).',
    ],
    'Because limiting deletion strictly to `> 28-day` vials is **essential (restrictive)** to meaning, introduce the clause with **`that` and ZERO commas** (setting off `, which...` with commas would imply *every* vial in the fridge is >28 days old and all vials must be thrown out!).',
    [
      'a comma + `which` makes the clause nonrestrictive, instructing staff to discard *all* multi-dose vials!',
      'commas after `Discard,` and `open,` fracture verb-object and modifier links.',
      '`that` restrictive clauses are never preceded by a single comma.',
    ]),

  mk('HESI3.4', 'moderate',
    'Which revision eliminates **wordiness and redundancy** while preserving 100% of clinical meaning from: *"At 0815 in the morning, the patient verbally stated out loud that his past medical history included a previous appendectomy in 2018"*?',
    'At 0815, the patient reported a 2018 appendectomy.',
    [
      'At 0815 a.m. in the morning, the patient stated verbally about a prior 2018 appendectomy.',
      'The patient\'s past history from before included a surgical removal of the appendix.',
      'Verbally speaking out loud at 0815, an appendectomy occurred previously in 2018.',
    ],
    '`0815` already means morning (`in the morning` is redundant), `reported` replaces redundant `verbally stated out loud`, and `a 2018 appendectomy` eliminates `past ... history` + `previous` redundancy.',
    [
      '`0815 a.m. in the morning` and `stated verbally` stack triple redundancies (`military time never uses a.m.`).',
      '`past history from before` is redundant and drops both `0815` and `2018`.',
      '`Verbally speaking out loud` is redundant AND creates a dangling modifier (`an appendectomy` spoke!).',
    ]),

  mk('HESI3.4', 'foundational',
    'Where must commas be placed in: *"After verifying the blood type with the charge preceptor Nurse Morales primed the Y-tubing with 0.9% normal saline"*?',
    'Place a single comma after `charge preceptor,` before the main subject.',
    [
      'Place a single comma after `Nurse Morales,` separating subject and verb.',
      'Place commas around `, with 0.9% normal saline,` at the end.',
      'Insert a semicolon after `charge preceptor;` before the main subject.',
    ],
    'Set off a long introductory prepositional/participial phrase (`After verifying the blood type with the charge preceptor,`) with a **comma** immediately before the main clause subject (`Nurse Morales`).',
    [
      'never separate a subject (`Nurse Morales`) from its verb (`primed`) with a single comma!',
      'essential terminal prepositional phrase `with 0.9% normal saline` needs no comma.',
      'semicolons join two *independent clauses*, never an introductory phrase to its main clause!',
    ]),

  mk('HESI3.4', 'challenging',
    'Which sentence demonstrates correct **`not only...but also`** correlative parallelism?',
    'Early mobilization after hip arthroplasty reduces not only deep-vein thrombosis risk but also hospital length of stay.',
    [
      'Early mobilization after hip arthroplasty not only reduces deep-vein thrombosis risk, but also hospital length of stay.',
      'Not only early mobilization reduces deep-vein thrombosis risk, but it also shortens hospital stay.',
      'Early mobilization reduces not only the risk of thrombosis but also it shortens length of stay.',
    ],
    'With correlative pairs (`not only X but also Y`, `either X or Y`, `both X and Y`), the grammatical structure immediately following `not only` MUST match the structure following `but also`: here `reduces` sits outside, pairing noun phrase **`deep-vein thrombosis risk`** cleanly with noun phrase **`hospital length of stay`**!',
    [
      '`not only` precedes verb `reduces`, whereas `but also` precedes noun phrase `hospital length of stay` (`unbalanced!`).',
      '`Not only early mobilization` lacks subject-auxiliary inversion (`Not only does early mobilization reduce...`).',
      'pairs a noun phrase (`the risk...`) with a full clause (`it shortens...`).',
    ]),

  mk('HESI3.4', 'foundational',
    'Which clinical charting entry adheres to **objective, non-judgmental nursing documentation** standards?',
    'Client declined 0900 physical therapy session, stating, "My right knee throbs at 8 out of 10 whenever I stand."',
    [
      'Client was uncooperative, lazy, and stubbornly refused physical therapy again this morning.',
      'Client claims to have fake 8/10 knee pain just to avoid walking with physical therapy.',
      'Uncooperative patient wasted the physical therapist\'s morning schedule at 0900.',
    ],
    'Professional clinical documentation records **observable behaviors and exact direct patient quotations** (`declined... stating, "..."`) while avoiding subjective labels (`lazy, stubborn, fake`).',
    [
      '`uncooperative, lazy, and stubbornly` are pejorative, non-objective opinions.',
      '`claims to have fake` discredits the patient\'s reported pain without objective assessment.',
      '`wasted` and `Uncooperative` inject editorial blame into a legal medical record.',
    ]),

  mk('HESI3.4', 'moderate',
    'Choose the correctly punctuated compound-attribute modifier before a noun:',
    'Administer the vaccine using a `25-gauge`, `1-inch` intramuscular needle into the deltoid.',
    [
      'Administer the vaccine using a `25-gauges`, `1-inches` intramuscular needle into the deltoid.',
      'The toddler attends a `well child` checkup for his `eighteen months` immunizations.',
      'Document a `slowly-healing` laceration on the anterior shin.',
    ],
    'Hyphenate **unit-number compound adjectives** placed *before* a noun (`25-gauge`, `1-inch` needle, `18-month` checkup, `well-child` visit), always keeping the unit singular (`inch`, NEVER `inches`)—and NEVER hyphenate `-ly` adverbs (`slowly healing`)!',
    [
      'hyphenated pre-nominal measurement adjectives stay singular (`1-inch`, `25-gauge`, `50-milligram`).',
      '`well-child` checkup and `eighteen-month` immunizations require hyphens and singular `month`.',
      'adverbs ending in `-ly` (`slowly healing`, `newly admitted`) NEVER take a hyphen!',
    ]),

  mk('HESI3.4', 'foundational',
    'Classify the sentence type: *"Verify that the potassium bag is labeled clearly, and program the smart infusion pump before opening the roller clamp."*',
    'Compound-complex sentence',
    [
      'Simple sentence with one independent clause',
      'Sentence fragment missing a main predicate',
      'Declarative simple passive-voice question',
    ],
    'Count clauses: Independent Clause 1 (`[You] verify`) + Dependent noun clause (`that the potassium bag is labeled clearly`), joined by `, and` to Independent Clause 2 (`[you] program the smart infusion pump`) + Dependent adverbial clause (`before...`) = `2` independent + `1+` dependent -> **compound-complex**!',
    [
      'a simple sentence has strictly *one* independent clause and *zero* dependent clauses.',
      'two complete imperative independent clauses are present.',
      'the mood is imperative (`commands`), not an interrogative question.',
    ]),

  mk('HESI3.4', 'moderate',
    'Which sentence places the limiting modifier **`only`** in the exact position that means *nobody except a licensed physician* may pronounce brain death under hospital policy?',
    'Only a licensed physician may pronounce brain death under this hospital policy.',
    [
      'A licensed physician may only pronounce brain death under this hospital policy.',
      'A licensed physician may pronounce brain death only under this hospital policy.',
      'A licensed physician may pronounce only brain death under this hospital policy.',
    ],
    'Place **`only`** **immediately before the exact word or phrase it restricts**: putting `Only` right before `a licensed physician` restricts *who* holds that authority!',
    [
      '`may only pronounce` implies the physician cannot examine, treat, or chart anything else.',
      '`only under this hospital policy` restricts *which policy* applies rather than *who* pronounces.',
      '`pronounce only brain death` implies the physician cannot pronounce cardiopulmonary death.',
    ]),

  mk('HESI3.4', 'moderate',
    'Select the sentence with correct **direct-quotation and comma/period** mechanics in American clinical English:',
    '"Take levothyroxine with a full glass of water thirty minutes before breakfast," the nurse instructed.',
    [
      '"Take levothyroxine with a full glass of water thirty minutes before breakfast", the nurse instructed (comma outside).',
      '"Take levothyroxine thirty minutes before breakfast." The nurse instructed.',
      'The nurse instructed that, "Take levothyroxine thirty minutes before breakfast."',
    ],
    'In standard American English, commas and periods go **inside** closing quotation marks (`...breakfast,"`), and a dialogue tag (`the nurse instructed`) attaches with a comma rather than stranding a fragment.',
    [
      'placing the comma *outside* `breakfast",` violates American quotation-mark conventions.',
      'putting a period inside `"..."` leaves `"The nurse instructed."` stranded without its object.',
      'mixing indirect `"that"` with a capitalized imperative direct quote creates a grammatical collision.',
    ]),
];

module.exports = { HESI_ITEMS_D3 };
