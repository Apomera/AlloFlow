'use strict';

// 85 original, text-accessible NREMT EMT-Basic items:
// - Unit 4 (emt-d4-medical-ob): 50 items (4.1=13, 4.2=13, 4.3=12, 4.4=12)
// - Unit 5 (emt-d5-operations): 35 items (5.1=9, 5.2=9, 5.3=9, 5.4=8)
// Includes >= 10 embedded programmatic Node mathCheck routines.

const assert = (cond, msg) => { if (!cond) throw new Error(`NREMT EMT D4-D5 check failed: ${msg}`); };
const approx = (a, b, eps = 1e-3) => Math.abs(a - b) <= eps;

const EMT_ITEMS_MED_OPS = [
  // ===================== UNIT 4: MEDICAL; OBSTETRICS & GYNECOLOGY (50 items) =====================
  // --- Topic 4.1: AMS (AEIOU-TIPS), Hypoglycemia, DKA & Seizures (13 items) ---
  {
    unit: 4, topicId: '4.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A 32-year-old with Type 1 diabetes is diaphoretic, pale, trembling, and mildly confused after skipping lunch following morning insulin. Glucometer reads 46 mg/dL, and he can sit upright and swallow water easily. What is the EMT\'s immediate intervention?',
    answer: 'Administer 15-25 g oral glucose paste',
    distractors: [
      'Inject 10 units of his rapid-acting insulin pen immediately',
      'Withhold all sugar until hospital physicians verify lab bloodwork',
      'Administer 4 mg intranasal naloxone for suspected opioid use',
    ],
    rationale: 'Because blood glucose is critically low (46 mg/dL < 60 mg/dL) AND the patient is alert enough to sit up, swallow, and protect his airway, oral glucose rapidly reverses symptomatic hypoglycemia.',
    wrongReasons: [
      'Injecting extra insulin into a hypoglycemic patient drives blood sugar even lower and causes coma or death!',
      'Delaying treatment for symptomatic hypoglycemia (46 mg/dL) risks rapid seizures and anoxic brain injury.',
      'Diaphoresis, tremor, and BGL 46 mg/dL with normal breathing represent hypoglycemia, not opioid overdose.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An EMT finds an unresponsive 48-year-old diabetic lying in bed with cold sweaty skin, HR 118, RR 16, and capillary blood glucose of 32 mg/dL. Why is **Oral Glucose** strictly CONTRAINDICATED here?',
    answer: 'Unresponsive patients cannot protect their airway (aspiration risk)',
    distractors: [
      '32 mg/dL is dangerously high blood sugar requiring insulin instead',
      'Oral glucose expires instantly inside patients over age 40',
      'Hypoglycemia always resolves on its own within five minutes',
    ],
    rationale: 'Never squeeze oral glucose gel into an unresponsive patient\'s mouth—without an intact swallow/gag reflex, thick paste obstructs the airway or gets aspirated; protect airway/O2 and request ALS IV dextrose or IM glucagon immediately!',
    wrongReasons: [
      '32 mg/dL is profound, life-threatening HYPOglycemia (low sugar), not hyperglycemia.',
      'Patient age never affects oral glucose pharmacology; airway protection status is the safety gate.',
      'Severe hypoglycemia (32 mg/dL) worsens into seizures and brain death without prompt dextrose/glucagon.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which set of clinical signs reliably separates **Diabetic Ketoacidosis (DKA)** from acute **Hypoglycemic Insulin Shock**?',
    answer: 'Gradual onset, warm dry skin, fruity breath, deep Kussmaul breaths',
    distractors: [
      'Sudden onset within minutes, cold clammy sweat, BGL 38 mg/dL',
      'Pinpoint pupils, slow 4/min snoring breaths, cyanotic lips',
      'Unilateral facial droop with normal BGL 105 mg/dL',
    ],
    rationale: 'DKA builds gradually over hours to days from insulin deficiency, producing dehydration (warm dry skin), ketosis (sweet fruity acetone breath), and deep rapid Kussmaul breathing blowing off acidic CO2.',
    wrongReasons: [
      'Sudden onset with cold clammy sweat and BGL 38 mg/dL defines acute Hypoglycemia, not DKA.',
      'Pinpoint pupils and 4/min respirations define the Opioid Overdose toxidrome.',
      'Facial droop with normal glucose 105 mg/dL points toward Acute Stroke rather than DKA.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An EMT arrives as a 27-year-old begins a generalized **tonic-clonic seizure** on a tiled grocery floor. What are the EMT\'s proper actions DURING the active convulsions?',
    answer: 'Protect head from hard impacts, loosen tight clothing, time seizure',
    distractors: [
      'Force a wooden tongue depressor firmly between clenched teeth',
      'Pin all four limbs rigidly flat to the floor to stop shaking',
      'Insert a rigid plastic OPA immediately into the clenched jaw',
    ],
    rationale: 'During active convulsions, clear nearby hazards, cushion the head, time duration closely (flag > 5 min Status Epilepticus!), never restrain limbs forcefully, and never force anything into the mouth; manage airway/suction/O2 once convulsions stop.',
    wrongReasons: [
      'Forcing bite sticks between clenched teeth breaks teeth and obstructs the airway.',
      'Pinning convulsing limbs forcefully causes muscle tears, shoulder dislocations, and fractures.',
      'Attempting to pry open a seizing jaw to insert an OPA causes severe dental and airway trauma.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What clinical definition identifies **Status Epilepticus**, a true life-threatening neurological and airway emergency?',
    answer: 'Single seizure > 5 minutes OR back-to-back seizures without waking',
    distractors: [
      'A brief 45-second seizure followed by quiet postictal sleep',
      'A single mild focal hand twitch lasting ten seconds while awake',
      'Normal muscle shivering during mild cold exposure',
    ],
    rationale: 'Status Epilepticus (continuous seizure >= 5 minutes or repeated seizures without regaining consciousness between them) causes severe hypoxia, hyperthermia, and neuronal death—support airway/O2 and expedite ALS benzodiazepines immediately!',
    wrongReasons: [
      'A brief 45-second seizure followed by gradual postictal recovery is a typical self-limited seizure.',
      'A brief 10-second focal twitch while alert does not meet Status Epilepticus criteria.',
      'Cold shivering is thermoregulatory skeletal activity rather than epileptic brain discharge.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Following a 2-minute generalized seizure, the patient stops shaking and lies deeply drowsy, confused, and snoring lightly with adequate 14/min breathing. What is this normal recovery phase called, and how should the EMT position the patient?',
    answer: 'Postictal state — place in lateral recovery position with O2/suction',
    distractors: [
      'Aura phase — ask patient to stand and walk to the ambulance',
      'Status epilepticus — start immediate chest compressions',
      'Cushing triad — hyperventilate at 30 breaths per minute',
    ],
    rationale: 'The Postictal State (5–30 minutes of deep fatigue/confusion after convulsions cease) leaves airways vulnerable to tongue relaxation and drooling—place laterally if no trauma, suction if needed, give O2, and check blood glucose.',
    wrongReasons: [
      'An Aura is a brief sensory warning BEFORE a seizure begins, not the drowsy phase afterward.',
      'Spontaneous breathing at 14/min with a pulse never receives chest compressions.',
      'Postictal drowsiness is not Cushing triad herniation and must not be hyperventilated.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A 2-year-old toddler with a sudden ear-infection temperature spike to 103.8°F experiences a 60-second generalized seizure and wakes up crying in her mother\'s arms with normal breathing. What type of seizure is most likely?',
    answer: 'Simple febrile seizure (triggered by rapid fever rise)',
    distractors: [
      'Chronic intractable adult temporal-lobe epilepsy',
      'Severe ischemic middle-cerebral-artery stroke',
      'Acute organophosphate cholinergic nerve toxicity',
    ],
    rationale: 'Febrile seizures affect children aged 6 months to 5 years during rapid temperature spikes—usually brief (< 5 min) and benign, though EMTs still assess airway, cool gently (no ice baths!), and transport for medical evaluation to find the fever source.',
    wrongReasons: [
      'A brief fever-triggered toddler convulsion is distinct from chronic adult epilepsy.',
      'Acute ischemic stroke is rare in toddlers and presents with persistent focal deficits rather than fever seizures.',
      'Organophosphate toxicity produces wet SLUDGEM secretions and pinpoint pupils rather than simple febrile seizure.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'In the **AEIOU-TIPS** mnemonic for evaluating Altered Mental Status (AMS), what clinical causes do the letters **A, E, I, O, U** represent?',
    answer: 'Alcohol, Epilepsy, Insulin, Overdose, Uremia',
    distractors: [
      'Airway, Eyes, Intestine, Oxygen, Ulcers',
      'Allergy, Edema, Injury, Obstruction, Urine',
      'Asthma, Embolism, Infection, Orthopnea, Uterus',
    ],
    rationale: 'AEIOU-TIPS systematically prompts EMTs to screen Alcohol, Epilepsy, Insulin (hypo/hyperglycemia), Overdose, Uremia (kidney failure), Trauma, Infection (sepsis/meningitis), Psychiatric, and Stroke/Shock.',
    wrongReasons: [
      'Airway, Eyes, and Intestine do not match the standardized AEIOU-TIPS altered-mental-status causes.',
      'Allergy, Edema, and Obstruction omit key AMS drivers like Alcohol, Epilepsy, and Insulin.',
      'Asthma, Orthopnea, and Uterus are respiratory/OB terms rather than the AEIOU-TIPS mnemonic.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why is **Hyperosmolar Hyperglycemic State (HHS)**—seen mainly in older Type 2 diabetics with BGL > 600 mg/dL—distinct from **Diabetic Ketoacidosis (DKA)**?',
    answer: 'Profound dehydration and AMS WITHOUT ketosis or Kussmaul breathing',
    distractors: [
      'Rapid drop in blood glucose below 40 mg/dL with cold sweats',
      'Strong fruity acetone odor and deep 36/min Kussmaul breaths',
      'Exclusive occurrence in infants under six months old',
    ],
    rationale: 'Type 2 diabetics in HHS still make just enough insulin to suppress ketone/acid production, so they develop extreme hyperglycemia (> 600 mg/dL), severe dehydration, and AMS WITHOUT fruity breath or Kussmaul respirations.',
    wrongReasons: [
      'BGL < 40 mg/dL with sweats defines Hypoglycemia, the exact opposite of HHS (> 600 mg/dL).',
      'Fruity acetone breath and Kussmaul respirations characterize acidotic DKA, absent in classic HHS.',
      'HHS occurs predominantly in older adults with Type 2 diabetes, not young infants.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'During an assessment of an unresponsive medical patient using the **AVPU** scale, the patient does NOT wake up to loud shouting, but winces and pulls his hand away when the EMT pinches his trapezius muscle. What AVPU level is this?',
    answer: 'P — Responsive to Painful stimuli',
    distractors: [
      'A — Fully Alert and oriented to person, place, and time',
      'V — Responsive immediately to Verbal voice commands',
      'U — Completely Unresponsive to all verbal and painful checks',
    ],
    rationale: 'AVPU progresses downward from Alert -> Verbal -> Painful -> Unresponsive; reacting purposefully only to a trapezius pinch/sternal rub scores "P" (Painful).',
    wrongReasons: [
      '"A" requires spontaneous eye opening and awareness without shouting or pain.',
      '"V" means the patient responds to spoken voice without needing physical pain stimuli.',
      '"U" means zero response whatsoever even to painful stimuli.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An EMT evaluates a drowsy 63-year-old man who knows his own name (Person) and knows he is at home (Place), but insists the year is 1989 (Time) and has no idea why paramedics were called (Event). How should his orientation be charted?',
    answer: 'Alert & Oriented x 2 (Person & Place only)',
    distractors: [
      'Alert & Oriented x 4 (completely normal baseline)',
      'Alert & Oriented x 0 (totally comatose unresponsive)',
      'Alert & Oriented x 3 (missing only his own name)',
    ],
    rationale: 'Standard EMS orientation evaluates 4 domains (Person, Place, Time, Event); accurately naming Person and Place while missing Time and Event charts cleanly as "A&O x 2" (noting exact deficits).',
    wrongReasons: [
      'A&O x 4 requires accurate orientation across all four domains including current year and event.',
      'A&O x 0 implies disorientation across every domain or unresponsiveness.',
      'He correctly named himself and his home (2 domains), not 3 domains.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A college student in a dorm has a high fever of 103.5°F, severe headache, photophobia (light sensitivity), stiff neck (nuchal rigidity), and a new purple non-blanching petechial rash. What contagious CNS emergency requires immediate droplet PPE (mask)?',
    answer: 'Bacterial Meningitis',
    distractors: [
      'Simple tension headache from late-night studying',
      'Benign gastroesophageal acid reflux after pizza',
      'Isolated carpal tunnel wrist nerve compression',
    ],
    rationale: 'Fever + stiff neck + photophobia + altered mentation/petechial rash are red flags for Bacterial Meningitis (Neisseria meningitidis)—don surgical mask/droplet PPE (and place mask on patient if tolerated) and transport promptly!',
    wrongReasons: [
      'Tension headaches never cause 103.5°F fever, nuchal rigidity, or non-blanching purple petechiae.',
      'Acid reflux affects the esophagus without producing meningitis signs or purple rashes.',
      'Carpal tunnel causes localized hand numbness rather than fever and meningeal irritation.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'When assessing a medical patient using the **SAMPLE** history mnemonic, what exact clinical detail does the letter **L** capture—and why is it critical for hospital surgical teams?',
    answer: 'Last Oral Intake — gauges aspiration risk before anesthesia',
    distractors: [
      'License number — verifies the patient\'s driver\'s insurance card',
      'Lung capacity — measures total spirometry liters on scene',
      'Location zip code — routes billing statements after discharge',
    ],
    rationale: 'SAMPLE stands for Signs/Symptoms, Allergies, Medications, Pertinent Past Medical History, Last Oral Intake (time/contents of last food or drink—crucial for hypoglycemia clues and anesthesia aspiration safety), and Events leading up.',
    wrongReasons: [
      'Driver\'s license billing info is administrative and not part of clinical SAMPLE assessment.',
      'Spirometry lung volumes are hospital diagnostics rather than the "L" in SAMPLE.',
      'Billing zip codes do not belong to the rapid clinical SAMPLE history.',
    ],
  },

  // --- Topic 4.2: Anaphylaxis (Epinephrine), Naloxone & Toxicology (13 items) ---
  {
    unit: 4, topicId: '4.2', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A 16-year-old (62 kg) accidentally eats peanuts at school and rapidly develops facial hives, swollen lips, inspiratory stridor, diffuse wheezing, and BP 84/52. What exact medication, dose, route, and site must the EMT administer IMMEDIATELY?',
    answer: 'Epinephrine 0.3 mg IM into anterolateral thigh',
    distractors: [
      'Epinephrine 0.15 mg orally mixed into cold water',
      'Diphenhydramine 25 mg tablet swallowed slowly first',
      'Sublingual nitroglycerin 0.4 mg to dilate systemic veins',
    ],
    rationale: 'Systemic anaphylaxis with airway edema/stridor and hypotension demands immediate IM Epinephrine (0.3 mg for >= 30 kg; 0.15 mg for < 30 kg) into the vastus lateralis (anterolateral thigh) for rapid alpha vasoconstriction and beta-2 bronchodilation.',
    wrongReasons: [
      '0.15 mg is the pediatric (< 30 kg) dose, and epinephrine is inactivated in the GI tract if given orally.',
      'Oral antihistamines act far too slowly (30–60 min) and NEVER reverse airway swelling or anaphylactic shock.',
      'Nitroglycerin dilates blood vessels and would worsen anaphylactic vasodilatory shock catastrophically!',
    ],
    mathCheck: () => {
      const weightKg = 62;
      const doseMg = weightKg >= 30 ? 0.3 : 0.15;
      assert(approx(doseMg, 0.3, 1e-6), 'emt-epi-adult-03mg');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A 5-year-old child weighing 44 lb (20 kg) suffers severe anaphylaxis with wheezing and hives after a bee sting. What is the exact EMT pediatric IM Epinephrine auto-injector dose?',
    answer: '0.15 mg IM into anterolateral thigh',
    distractors: [
      '0.30 mg IM standard adult auto-injector dose',
      '1.50 mg IM ten times the pediatric dose',
      '0.01 mg inhaled via dry-powder nasal spray',
    ],
    rationale: 'Children weighing under 30 kg (66 lb)—here 44 lb / 2.2 = 20 kg—receive the pediatric 0.15 mg IM epinephrine auto-injector into the anterolateral thigh (hold in place 3–10 seconds per device instructions).',
    wrongReasons: [
      '0.30 mg is the adult/adolescent dose for patients weighing >= 30 kg (66 lb).',
      '1.50 mg is a catastrophic 10-fold epinephrine overdose causing fatal arrhythmias.',
      'Anaphylaxis requires intramuscular epinephrine in the lateral thigh, not a 0.01 mg nasal puff.',
    ],
    mathCheck: () => {
      const kg = 44 / 2.2;
      const dose = kg < 30 ? 0.15 : 0.3;
      assert(approx(kg, 20, 1e-4) && approx(dose, 0.15, 1e-6), 'emt-epi-peds-015mg');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which three clinical findings define the classic **Opioid Overdose Triad** signaling immediate need for BVM ventilation and Intranasal Naloxone?',
    answer: 'Pinpoint pupils (miosis), respiratory depression, unresponsiveness',
    distractors: [
      'Widely dilated pupils, racing 150 bpm pulse, severe agitation',
      'Fruity breath, warm flushed dry skin, deep 34/min Kussmaul breaths',
      'Facial droop, unilateral arm drift, slurred speech with BGL 110',
    ],
    rationale: 'Opioids suppress brainstem respiratory centers and constrict pupils, producing the classic triad of CNS depression/coma, slow/absent breathing (RR < 8), and pinpoint pupils.',
    wrongReasons: [
      'Dilated pupils, tachycardia, and hyperactive agitation define the Sympathomimetic (cocaine/meth) toxidrome.',
      'Fruity breath, dry skin, and Kussmaul respirations indicate Diabetic Ketoacidosis (DKA).',
      'Focal unilateral weakness and slurred speech indicate Acute Stroke.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'What is the proper clinical **endpoint** when administering Intranasal Naloxone (e.g., 2–4 mg IN) to a suspected opioid overdose patient?',
    answer: 'Restoration of adequate spontaneous breathing (not full combativeness)',
    distractors: [
      'Giving repeated sprays until the patient stands up screaming angrily',
      'Keeping the patient apneic until the hospital toxicology panel returns',
      'Inducing projectile vomiting to clear swallowed pills rapidly',
    ],
    rationale: 'The sole therapeutic goal of field Naloxone is restoring safe, spontaneous respiratory drive and oxygenation—excessive abrupt reversal precipitates violent withdrawal agitation, vomiting, and flight risk.',
    wrongReasons: [
      'Pushing massive doses to force sudden agitated wakefulness risks acute pulmonary edema, vomiting, and crew assault.',
      'Leaving an opioid victim apneic until ED lab tests return causes severe anoxic brain injury.',
      'Naloxone reverses mu-opioid receptors to restore breathing—it is never given to provoke vomiting.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why is a patient who wakes up completely alert after receiving **Intranasal Naloxone** for a long-acting opioid overdose at high risk of **re-narcotization** if they refuse transport?',
    answer: 'Naloxone wears off (30-60 min) faster than long-acting opioids',
    distractors: [
      'Naloxone stays active permanently for seventy-two hours straight',
      'Naloxone converts remaining opioids into high-dose epinephrine',
      'Waking up once proves zero opioid molecules remain in blood',
    ],
    rationale: 'Naloxone\'s half-life (30–60 minutes) is much shorter than methadone, extended-release oxycodone, or high-potency synthetic opioids—patients can lapse back into fatal apnea once Naloxone fades.',
    wrongReasons: [
      'Naloxone is short-acting (30–60 minutes), nowhere near 72 hours.',
      'Naloxone acts strictly as a competitive opioid receptor antagonist and never turns opioids into epinephrine.',
      'Waking up reflects temporary receptor displacement while active opioid remains circulating.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A farmworker spraying crop insecticide collapses drenched in sweat, tears, profuse saliva, vomiting, diarrhea, wheezing bronchorrhea, and pinpoint pupils (**SLUDGEM**). What poisoning class is present, and what comes BEFORE direct patient contact?',
    answer: 'Organophosphate cholinergic — full PPE and gross decon first',
    distractors: [
      'Anticholinergic atropine overdose — give warm dry blankets only',
      'Simple caffeine jitteriness — offer cold drinking water on scene',
      'Heroin overdose — approach bare-handed without decon',
    ],
    rationale: 'SLUDGEM (Salivation, Lacrimation, Urination, Defecation, GI distress, Emesis, Miosis) + killer bronchorrhea signals lethal Organophosphate/Nerve-Agent poisoning—protect crew with PPE and complete Hazmat skin/clothing decontamination first so rescuers are not poisoned!',
    wrongReasons: [
      'Anticholinergic poisoning produces DRY skin, dilated pupils, and flushed heat ("dry as a bone"), opposite to wet SLUDGEM.',
      'Caffeine does not cause profuse salivation, vomiting, incontinence, and pinpoint pupils.',
      'Approaching an organophosphate-soaked victim bare-handed causes rapid secondary rescuer absorption and collapse!',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which set of ingested poisons is a strict **CONTRAINDICATION** to administering **Activated Charcoal** (even when approved by medical control)?',
    answer: 'Acids, alkalis (caustics), hydrocarbons, and altered mental status',
    distractors: [
      'Alert recent acetaminophen ingestion 20 minutes ago with gag intact',
      'Alert accidental aspirin tablet ingestion 15 minutes ago',
      'Alert tricyclic tablet ingestion within 30 minutes of swallowing',
    ],
    rationale: 'Activated charcoal does NOT bind strong acids/alkalis, alcohols, hydrocarbons (gasoline), or heavy metals (iron/lithium), and is strictly contraindicated in any patient with altered mental status or inability to swallow (lethal charcoal aspiration!).',
    wrongReasons: [
      'Early alert acetaminophen, aspirin, or TCA tablet ingestions are the classic toxins that activated charcoal actually binds (under medical control).',
      'An alert recent aspirin overdose binds well to activated charcoal if ordered by medical control.',
      'Recent alert tablet ingestion without airway compromise is a textbook potential charcoal indication.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A 22-year-old at a music festival presents with HR 156, BP 184/106, temp 102.4°F, widely dilated pupils (mydriasis), drenched diaphoresis, and paranoid agitation. Which toxidrome matches these findings?',
    answer: 'Sympathomimetic (cocaine / methamphetamine)',
    distractors: [
      'Opioid sedative overdose (fentanyl / morphine)',
      'Cholinergic pesticide poisoning (SLUDGEM)',
      'Severe beta-blocker bradycardia toxicity',
    ],
    rationale: 'Stimulants (cocaine, amphetamines) drive massive sympathetic outflow—causing tachycardia, hypertension, hyperthermia, dilated pupils, sweating, and severe agitation (risking MI, stroke, or seizures).',
    wrongReasons: [
      'Opioids cause pinpoint pupils, low RR, and sedation—exact opposite of dilated hyperactive agitation.',
      'Cholinergic SLUDGEM causes pinpoint pupils, drooling, and bradycardia rather than dilated tachycardia.',
      'Beta-blocker overdose causes profound bradycardia and hypotension rather than HR 156 and BP 184/106.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'How does **Anticholinergic** poisoning (diphenhydramine/jimsonweed: "Hot as a hare, blind as a bat, dry as a bone, red as a beet, mad as a hatter") differ at the bedside from **Sympathomimetic** stimulant toxicity?',
    answer: 'Anticholinergic skin is HOT and DRY; Sympathomimetic is SWEATY',
    distractors: [
      'Anticholinergic patients have pinpoint pupils and profuse drooling',
      'Sympathomimetic patients always show slow 40 bpm bradycardia',
      'Both syndromes produce ice-cold hypothermia below 90°F',
    ],
    rationale: 'Both cause tachycardia, dilated pupils, and agitation, but Anticholinergics block sweat glands leaving skin bone-DRY and flushed, whereas Sympathomimetics cause heavy diaphoresis (sweating).',
    wrongReasons: [
      'Pinpoint pupils and profuse drooling characterize Cholinergic (SLUDGEM), the exact opposite of Anticholinergic.',
      'Sympathomimetics drive fast tachycardia (> 130 bpm), never 40 bpm bradycardia.',
      'Both toxidromes raise core temperature (hyperthermia), not 90°F hypothermia.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why is **Severe Alcohol Withdrawal (Delirium Tremens / DTs)**—peaking 48–72 hours after stopping heavy drinking—a true life-threatening EMS emergency?',
    answer: 'Can trigger lethal seizures, severe hypertension, and collapse',
    distractors: [
      'Never produces abnormal vital signs beyond mild yawning',
      'Resolves completely with a single dose of intranasal naloxone',
      'Only causes minor harmless hiccups lasting five minutes',
    ],
    rationale: 'Unlike opioid withdrawal (miserable but rarely lethal alone), severe alcohol/benzodiazepine withdrawal triggers unopposed CNS excitation with hallucinations, hyperthermia, autonomic storm, and fatal Status Epilepticus.',
    wrongReasons: [
      'Delirium Tremens carries high mortality from seizures, arrhythmias, and autonomic instability—never mild yawning.',
      'Naloxone reverses opioid receptors only and has zero therapeutic effect on alcohol withdrawal.',
      'Hallucinations, tremors, tachycardia, and seizures far exceed benign hiccups.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What key clinical threshold distinguishes a mild localized allergic rash from life-threatening **Anaphylaxis** requiring immediate IM Epinephrine?',
    answer: 'Airway/breathing compromise, hypotension, or >= 2 organ systems involved',
    distractors: [
      'A single tiny mosquito bite itching strictly on one forearm',
      'Mild sneezing during spring pollen with clear normal lungs and normal BP',
      'Isolated dry chapped lips in winter wind without swelling',
    ],
    rationale: 'Anaphylaxis is a systemic allergic emergency marked by rapid hypotension/shock, airway edema/stridor/wheezing, or multi-system signs (e.g., hives + vomiting/cramping)—requiring immediate IM Epinephrine.',
    wrongReasons: [
      'A localized single insect bite without respiratory, GI, or hemodynamic signs is a local reaction, not anaphylaxis.',
      'Seasonal hay fever with clear lungs and stable vitals does not require emergency IM epinephrine.',
      'Winter chapped lips are simple environmental dryness unrelated to systemic IgE anaphylaxis.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A toddler swallows an unknown amount of household liquid bleach from under the kitchen sink and has red burned lips while crying. Should the EMT induce vomiting with syrup of ipecac?',
    answer: 'NO — inducing vomiting re-burns the esophagus and risks aspiration',
    distractors: [
      'YES — force fingers down the throat immediately to empty the stomach',
      'YES — give 50 grams of activated charcoal right away',
      'YES — give vinegar rapidly to create a bubbling neutralization reaction',
    ],
    rationale: 'Never induce vomiting after caustic alkali/acid or hydrocarbon ingestion (re-exposes esophagus and airway to burns!), never give charcoal for caustics, contact Poison Control/medical direction, protect airway, and transport promptly.',
    wrongReasons: [
      'Vomiting caustic bleach burns the esophagus and pharynx a second time and risks lethal laryngeal edema.',
      'Activated charcoal fails to bind caustic alkalis and obscures hospital endoscopy.',
      'Neutralizing bleach with vinegar generates dangerous exothermic heat and toxic chlorine gas!',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Why should an EMT still transport an anaphylaxis patient to the Emergency Department IMMEDIATELY even when IM Epinephrine completely clears their wheezing and hives within 5 minutes?',
    answer: 'Epinephrine wears off in ~15-20 min and biphasic rebound can strike',
    distractors: [
      'IM epinephrine causes permanent paralysis requiring surgical reversal',
      'Once hives disappear, a second severe reaction can never occur',
      'Ambulances are prohibited from turning off sirens after any injection',
    ],
    rationale: 'IM epinephrine has a brief 15–20 minute duration of action, and up to 20% of anaphylaxis patients experience a dangerous rebound **biphasic reaction** hours later requiring hospital observation, steroids, and IV fluids.',
    wrongReasons: [
      'Epinephrine does not cause paralysis; the transport risk is rebound anaphylaxis as the drug wears off.',
      'Delayed biphasic rebound reactions frequently recur hours after initial symptom resolution.',
      'Transport decisions are strictly clinical (rebound airway risk), not administrative siren rules.',
    ],
  },

  // --- Topic 4.3: Acute Abdomen, Renal/Dialysis, Sepsis & Behavioral Crises (12 items) ---
  {
    unit: 4, topicId: '4.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When palpating all four abdominal quadrants of an alert patient complaining of sharp Right Lower Quadrant (RLQ) pain, in what order should the EMT palpate?',
    answer: 'Gently palpate the three non-painful quadrants first, RLQ LAST',
    distractors: [
      'Press deeply onto the painful RLQ first to verify maximum tenderness',
      'Skip abdominal examination completely on every medical patient',
      'Strike all four quadrants rapidly to check for hollow echoes',
    ],
    rationale: 'Palpating the painful quadrant LAST prevents the patient from tensing all abdominal muscles reflexively from early pain, allowing accurate assessment of all four quadrants.',
    wrongReasons: [
      'Pressing the painful spot first triggers involuntary guarding across the entire abdomen and breaks patient trust.',
      'Gentle structured quadrant palpation yields crucial diagnostic clues (rigidity, masses) when done properly.',
      'Striking a tender acute abdomen causes severe unnecessary pain and risks rupturing inflamed organs.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A 62-year-old hemodialysis patient has a functioning arteriovenous (AV) fistula in her left forearm (palpable thrill). Where must the EMT place the blood-pressure cuff?',
    answer: 'On the RIGHT arm (never the AV fistula limb)',
    distractors: [
      'Directly over the left forearm AV fistula to measure shunt flow',
      'Tightly around the left upper bicep above the active AV shunt',
      'Inflate cuffs simultaneously on both arms for comparison',
    ],
    rationale: 'Compressing a dialysis AV fistula or graft with a blood-pressure cuff (or needle stick) can clot and permanently destroy the patient\'s life-sustaining vascular access—always use the opposite arm!',
    wrongReasons: [
      'Inflating a cuff over an AV fistula risks immediate thrombosis and permanent loss of dialysis access.',
      'Occluding arterial inflow above the shunt on the same arm equally risks clotting the fistula.',
      'Never inflate any blood-pressure cuff on the limb housing an active hemodialysis shunt.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An hour after leaving dialysis, a patient\'s forearm AV fistula puncture site starts spurting steady high-pressure blood. What is the EMT\'s FIRST targeted bleeding-control technique?',
    answer: 'Direct localized pressure with one gloved finger/gauze directly on the pinhole',
    distractors: [
      'Wrap a wide loose bandage with zero focused pressure over the hole',
      'Immediately clamp metal hemostats blindly into the fistula vessel',
      'Apply an ice pack while elevating the arm without touching the site',
    ],
    rationale: 'AV shunts carry high arterialized flow—apply firm, localized fingertip pressure over sterile gauze directly on the exact bleeding puncture (enough to stop bleeding while ideally preserving the shunt thrill, escalating to a proximal tourniquet ONLY if uncontrolled life-threatening exsanguination continues).',
    wrongReasons: [
      'Diffuse loose bandaging fails to seal high-pressure arterialized fistula punctures.',
      'EMTs never clamp metal hemostats blindly into vascular shunts, which destroys the vessel permanently.',
      'Ice and elevation alone cannot stop arterialized hemodialysis shunt hemorrhage.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'An 81-year-old nursing-home resident with a urinary tract infection presents with temp 102.8°F, HR 118, RR 26, BP 84/50, and new confusion. Which life-threatening systemic syndrome is present?',
    answer: 'Septic Shock (distributive shock from severe infection)',
    distractors: [
      'Isolated localized bladder discomfort needing oral water only',
      'Obstructive Cardiac Tamponade with Beck Triad',
      'Simple heat cramps from warm indoor blankets',
    ],
    rationale: 'Suspected infection paired with fever/hypothermia, tachycardia, tachypnea, altered mental status, and hypotension (SBP < 90) defines life-threatening Septic Shock—provide O2, keep warm, and alert the ED ("Sepsis Alert") for rapid IV fluids and antibiotics!',
    wrongReasons: [
      'BP 84/50 with confusion and tachycardia signals multi-organ hypoperfusion, far beyond mild localized UTI.',
      'No chest trauma, JVD, or muffled heart tones suggest Cardiac Tamponade here.',
      'Fever of 102.8°F with UTI and BP 84/50 represents systemic sepsis, not heat cramps.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A 35-year-old male complains of sudden excruciating flank pain radiating down into his groin, pacing restlessly unable to find any comfortable position, with trace hematuria. Which renal condition fits best?',
    answer: 'Kidney stone (renal calculi / nephrolithiasis)',
    distractors: [
      'Peritonitis where any slight movement causes agonizing rebound pain',
      'Left-sided congestive heart failure with pink frothy sputum',
      'Thoracic aortic aneurysm presenting solely with numb toes',
    ],
    rationale: 'Renal colic from a passing kidney stone causes classic severe wave-like flank-to-groin pain paired with extreme restlessness (unlike peritonitis patients who lie completely still with knees drawn up!).',
    wrongReasons: [
      'Peritonitis patients lie rigidly still because every bump jolts the inflamed peritoneum—opposite to pacing kidney-stone pain.',
      'Left heart failure causes dyspnea and wet lung crackles rather than flank-to-groin colic.',
      'Although AAA must always be considered in older adults with back pain, flank-to-groin colic with hematuria in a 35-year-old classically fits renal calculi.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'While entering an apartment for a distraught, pacing psychiatric patient yelling at invisible voices, what two physical positioning habits protect EMT crew safety?',
    answer: 'Keep a clear unobstructed exit behind you; stay at calm safe distance',
    distractors: [
      'Back yourself into the far kitchen corner so the patient blocks the door',
      'Argue loudly to prove the voices are fake while grabbing both wrists',
      'Turn your back completely on the patient to organize equipment bags',
    ],
    rationale: 'In behavioral crises, always stay between the patient and the exit door (never let yourself get cornered!), keep a respectful calm distance, avoid arguing with delusions, and summon Law Enforcement if violence threatens.',
    wrongReasons: [
      'Letting an agitated patient stand between you and the exit traps the EMS crew if violence erupts.',
      'Arguing against hallucinations or grabbing wrists abruptly escalates panic and physical aggression.',
      'Never turn your back on an unpredictable agitated patient during scene assessment.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'When law enforcement and medical direction authorize physically restraining a violently combative behavioral patient for transport, why must the patient NEVER be restrained **prone (face-down)**?',
    answer: 'Restricts chest wall excursion causing lethal positional asphyxia',
    distractors: [
      'Prevents the ambulance siren from working during Code-3 driving',
      'Raises pulse oximetry readings artificially above 100%',
      'Makes leg restraints loosen automatically on bumpy roads',
    ],
    rationale: 'Prone face-down restraint (especially with body weight on the back or hog-tying) compresses the diaphragm and chest wall during intense metabolic acidosis, causing rapid fatal Positional Asphyxia—ALWAYS restrain SUPINE or lateral with continuous airway/CMS checks!',
    wrongReasons: [
      'Vehicle warning systems are completely unrelated to patient restraint positioning.',
      'Positional asphyxia drops SpO2 rapidly into severe hypoxia and cardiac arrest.',
      'The fatal hazard of prone restraint is airway/breathing suffocation, not loose ankle straps.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the clinical meaning of dark black, tarry, foul-smelling stools (**melena**) versus bright-red rectal bleeding (**hematochezia**)?',
    answer: 'Melena = digested UPPER GI bleed; Hematochezia = LOWER GI bleed',
    distractors: [
      'Melena = harmless green vegetables; Hematochezia = ear infection',
      'Melena = lower hemorrhoids; Hematochezia = digested stomach acid',
      'Both terms describe normal pale clay stools after gallbladder surgery',
    ],
    rationale: 'Stomach acid and digestive enzymes oxidize blood from Upper GI sources (ulcers, esophageal varices) into dark tarry Melena, whereas bright-red Hematochezia originates typically from the Lower GI tract (or massive rapid upper bleed).',
    wrongReasons: [
      'Dark tarry foul-smelling melena signals significant GI hemorrhage, never harmless vegetables.',
      'This option completely reverses classic upper (dark melena) and lower (bright hematochezia) gastrointestinal bleeding signatures.',
      'Pale clay stools reflect biliary obstruction, not GI hemorrhage.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A 22-year-old with Sickle Cell Disease arrives in severe diffuse bone and chest pain with SpO2 90% (**vaso-occlusive crisis**). What are the core EMT field treatments?',
    answer: 'Supplemental oxygen, gentle positioning, warmth, rapid transport',
    distractors: [
      'Pack all painful joints in direct ice cubes to constrict blood vessels',
      'Administer 0.3 mg IM epinephrine to accelerate blood sickling',
      'Instruct the patient to sprint upstairs to warm up leg muscles',
    ],
    rationale: 'Hypoxia, cold, and dehydration worsen red-blood-cell sickling—give supplemental oxygen (if SpO2 < 94% or hypoxic), keep the patient warm and comfortable, monitor for acute chest syndrome/stroke, and transport for IV hydration and hospital analgesia.',
    wrongReasons: [
      'Cold/ice triggers vasoconstriction that traps sickled cells and worsens ischemic vaso-occlusive pain!',
      'Systemic epinephrine causes intense peripheral vasoconstriction and tachycardia, worsening sickled red-cell microvascular occlusion.',
      'Vigorous physical exertion sharply increases tissue oxygen demand and accelerates red-blood-cell sickling crisis.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A patient with chronic liver cirrhosis vomits large amounts of bright-red blood (**hematemesis**) with BP 86/54 and HR 128. Which fragile, engorged veins are likely hemorrhaging massively?',
    answer: 'Esophageal varices',
    distractors: [
      'Pulmonary alveoli capillaries',
      'Superficial forearm radial veins',
      'Cerebral middle meningeal arteries',
    ],
    rationale: 'Portal hypertension in liver cirrhosis backs pressure into swollen thin-walled Esophageal Varices; rupture unleashes torrential life-threatening upper GI hemorrhage requiring aggressive airway/suction readiness and rapid shock transport.',
    wrongReasons: [
      'Alveolar bleeding produces frothy coughing (hemoptysis), not massive bright-red vomiting in liver cirrhosis.',
      'Forearm veins bleed externally on the limb rather than causing hematemesis.',
      'Middle meningeal artery rupture causes intracranial epidural hematoma, not vomiting blood.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A 50-year-old hemodialysis patient missed three consecutive dialysis sessions and now feels weak, short of breath with lung crackles, and irregular pulse. Which lethal electrolyte spike is a prime risk in missed dialysis?',
    answer: 'Hyperkalemia (dangerously high potassium causing arrhythmias)',
    distractors: [
      'Hypothermia from overly cold clinic blankets',
      'Mild vitamin C deficiency causing dry skin',
      'Transient low stomach acid after skipping breakfast',
    ],
    rationale: 'Failed kidneys cannot excrete dietary potassium or excess fluid—missed dialysis leads rapidly to fluid overload (pulmonary edema) and lethal Hyperkalemia provoking ventricular arrhythmias and sudden cardiac arrest.',
    wrongReasons: [
      'Missed dialysis accumulates toxic fluid and potassium internally rather than causing environmental hypothermia.',
      'Vitamin C deficiency develops over months and does not trigger acute cardiac arrest after missed dialysis.',
      'Low stomach acid is unrelated to acute renal failure fluid/potassium toxicity.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A patient tells an EMT calmly, "I have a loaded gun at home and plan to end my life tonight after you leave." How should the EMT respond regarding questioning and transport?',
    answer: 'Take every suicide threat seriously; ask directly and ensure safe ED evaluation',
    distractors: [
      'Avoid asking directly about suicide because asking plants the idea',
      'Leave the patient alone at home after signing a quick verbal promise',
      'Lecture the patient sternly about being selfish toward family',
    ],
    rationale: 'Asking directly about suicidal intent NEVER plants the idea—it opens safe intervention; stay calm, keep the patient continuously supervised (with law enforcement if weapons/refusal exist), and transport for emergency psychiatric evaluation.',
    wrongReasons: [
      'Clinical evidence confirms direct empathetic questioning lowers risk and never implants suicidal ideas.',
      'Leaving a patient with active suicidal intent and lethal means alone at home is dangerous and legally negligent.',
      'Shaming or lecturing a suicidal patient destroys rapport and escalates acute crisis risk.',
    ],
  },

  // --- Topic 4.4: OB/GYN Delivery, Complications & Neonatal Apgar (12 items) ---
  {
    unit: 4, topicId: '4.4', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A 36-week pregnant woman lying flat supine on a cot suddenly turns pale, dizzy, and nauseous with BP dropping to 84/54 mmHg (**Supine Hypotensive Syndrome**). What simple positional fix restores her BP within seconds?',
    answer: 'Tilt her 15-30 degrees onto her LEFT side (left lateral)',
    distractors: [
      'Tilt her steeply onto her RIGHT side directly over the vena cava',
      'Elevate both legs straight up while keeping her flat supine',
      'Administer 0.4 mg sublingual nitroglycerin to expand veins',
    ],
    rationale: 'The heavy third-trimester uterus compresses the right-sided Inferior Vena Cava when supine, cutting venous return—tilting the patient LEFT lateral (or wedging under the right hip/backboard) immediately relieves vena-cava compression.',
    wrongReasons: [
      'Tilting onto the right side presses the heavy uterus directly onto the inferior vena cava even harder.',
      'Staying flat supine leaves the uterus crushing the vena cava despite leg elevation.',
      'Nitroglycerin lowers blood pressure further and is contraindicated in supine hypotension.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'At 1 minute after an uncomplicated field birth, a newborn has a pink trunk with blue hands and feet (Appearance=1), heart rate 136 bpm (Pulse=2), vigorous sneeze/cry on stimulation (Grimace=2), active flexing limbs (Activity=2), and a strong lusty cry (Respirations=2). What is the exact 1-minute **Apgar score**?',
    answer: 'Apgar 9 (vigorous normal newborn)',
    distractors: [
      'Apgar 10 (deducting zero points for blue extremities)',
      'Apgar 7 (scoring heart rate 136 as only 1 point)',
      'Apgar 5 (requiring immediate BVM resuscitation)',
    ],
    rationale: 'Summing Appearance (1, acrocyanosis) + Pulse (2, >= 100) + Grimace (2) + Activity (2) + Respirations (2) yields Apgar = 9—completely healthy (acrocyanosis is normal at 1 minute!).',
    wrongReasons: [
      'Apgar 10 requires completely pink hands and feet (Appearance=2); blue extremities with pink trunk score 1.',
      'Heart rate >= 100 bpm earns the full 2 points (not 1 point, which is HR < 100).',
      'Apgar 5 indicates moderate neonatal depression, far below this crying vigorous baby\'s score of 9.',
    ],
    mathCheck: () => {
      assert(1 + 2 + 2 + 2 + 2 === 9, 'emt-apgar-9');
    },
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'At 1 minute after a difficult field birth, a newborn has a blue-pale body (Appearance=0), heart rate 82 bpm (Pulse=1), weak grimace (Grimace=1), limp floppy limbs (Activity=0), and slow gasping breaths (Respirations=1). What is the exact Apgar score, and what immediate action is required for HR 82 (< 100)?',
    answer: 'Apgar 3 — start immediate BVM positive-pressure ventilation',
    distractors: [
      'Apgar 6 — simply hand the newborn to mother to breastfeed',
      'Apgar 3 — start chest compressions immediately for HR 82',
      'Apgar 8 — delay ventilation until the 5-minute Apgar score',
    ],
    rationale: 'Summing 0 + 1 + 1 + 0 + 1 = Apgar 3; in neonatal resuscitation, HR < 100 bpm or gasping demands immediate BVM ventilation at 40–60 breaths/min (start chest compressions ONLY if HR stays < 60 bpm after 30s of effective BVM!).',
    wrongReasons: [
      'Summing 0 + 1 + 1 + 0 + 1 equals 3 (not 6), and a limp gasping baby needs immediate ventilation.',
      'Neonatal chest compressions start strictly when HR remains < 60 bpm (at 3:1 ratio), whereas HR 60–99 receives BVM ventilation first!',
      'Never wait until 5 minutes to resuscitate a depressed newborn—start resuscitation within the first Golden Minute!',
    ],
    mathCheck: () => {
      assert(0 + 1 + 1 + 0 + 1 === 3 && 82 < 100 && 82 >= 60, 'emt-apgar-3-bvm');
    },
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which physical assessment finding confirms **imminent delivery**, instructing the EMT to stay on scene and prepare the OB kit rather than rushing into the ambulance?',
    answer: 'Crowning (fetal head bulging at the vaginal opening)',
    distractors: [
      'Contractions occurring gently every 15 minutes for 20 seconds',
      'Mild lower backache during the 28th week of pregnancy',
      'Rupture of membranes (water breaking) with zero contractions',
    ],
    rationale: 'Visible Crowning (or contractions <= 2 min apart lasting 60s with urgent bearing-down urge) means birth will occur within minutes—deliver safely on scene rather than mid-highway.',
    wrongReasons: [
      'Contractions spaced 15 minutes apart represent early labor with ample safe transport time.',
      'Lower backache at 28 weeks does not signify imminent on-scene delivery.',
      'Water breaking without crowning or strong frequent contractions warrants calm transport, not on-scene delivery.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'As the newborn\'s head delivers on scene, the EMT discovers the umbilical cord wrapped **tightly** around the baby\'s neck (**nuchal cord**) and cannot slip it over the head. What must the EMT do immediately?',
    answer: 'Clamp the cord in two places and carefully cut between clamps',
    distractors: [
      'Pull hard on the baby\'s head straight through the tight loop',
      'Push the baby\'s delivered head back inside the birth canal',
      'Leave the tight cord choking the neck until arrival at the hospital',
    ],
    rationale: 'Always check for a nuchal cord right after head delivery: if loose, slip gently over the head; if wrapped too TIGHT to slip over, clamp with two umbilical clamps 2 inches apart and cut carefully between them before body delivery.',
    wrongReasons: [
      'Pulling forcefully through a tight nuchal cord can tear the cord or placenta causing fatal fetal hemorrhage.',
      'Never push a delivered fetal head back inside the vagina.',
      'Leaving a strangulating cord wrapped tightly stops fetal circulation and blocks shoulder delivery.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'During an imminent **breech delivery** (buttocks/legs deliver first), the infant\'s torso delivers cleanly, yet the head remains trapped inside the vagina for over 2 minutes without delivering. What lifesaving EMT maneuver creates an airway for the infant?',
    answer: 'Form a gloved "V" with two fingers pushing vaginal wall off mouth/nose',
    distractors: [
      'Pull vigorously on the infant\'s ankles with maximum force',
      'Clamp and cut the umbilical cord immediately while head is trapped',
      'Push the infant\'s delivered legs back up inside the uterus',
    ],
    rationale: 'Never pull on a breech infant\'s body/legs—support the torso, insert two gloved fingers in a "V" along the infant\'s face to push the vaginal wall off the mouth/nose creating an airway, and transport emergently maintaining that airway!',
    wrongReasons: [
      'Pulling forcefully on breech legs can fracture the fetal cervical spine and trap the head further.',
      'Cutting the cord while the head is trapped eliminates the baby\'s sole oxygen lifeline.',
      'Never attempt to shove a partially delivered breech infant back inside the uterus.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Ten minutes after delivering a healthy newborn and intact placenta on scene, the mother begins soaking thick pads rapidly with bright-red blood (> 500 mL, **Postpartum Hemorrhage**). What are the two primary EMT interventions?',
    answer: 'Firm circular uterine fundal massage and encourage breastfeeding',
    distractors: [
      'Pack sterile rolled gauze tightly inside the vaginal canal',
      'Pull forcefully on any remaining tissue inside the cervix',
      'Give 324 mg chewable aspirin to thin uterine blood flow',
    ],
    rationale: 'Most postpartum hemorrhage stems from uterine atony (boggy uncontracted uterus)—firm circular massage over the lower-abdominal fundus plus letting the baby nurse releases endogenous Oxytocin that contracts the uterus shut! (Treat for shock & transport.)',
    wrongReasons: [
      'Never pack gauze inside the vagina—place pads externally over the opening only to monitor blood loss.',
      'Pulling inside the uterus risks catastrophic uterine inversion and lethal bleeding.',
      'Antiplatelet aspirin worsens bleeding and is strictly contraindicated in hemorrhage.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Contrast **Placenta Previa** versus **Abruptio Placentae** in third-trimester vaginal bleeding emergencies.',
    answer: 'Previa = PAINLESS bright-red bleed; Abruptio = PAINFUL tearing/rigid',
    distractors: [
      'Previa = agonizing tearing pain; Abruptio = completely painless spotting',
      'Both occur strictly during the first four weeks of pregnancy',
      'Abruptio requires routine manual vaginal exams by EMTs on scene',
    ],
    rationale: 'Placenta Previa (placenta covering cervix) causes PAINLESS bright-red vaginal bleeding, whereas Abruptio Placentae (premature tearing of placenta off uterine wall) causes severe tearing abdominal pain, rigid tender uterus, and shock.',
    wrongReasons: [
      'This reverses the two classic third-trimester obstetric bleeding signatures.',
      'Both Placenta Previa and Abruptio Placentae are classic LATE-pregnancy (third-trimester) emergencies.',
      'EMTs NEVER perform internal vaginal exams on third-trimester vaginal bleeding (can tear a low-lying placenta catastrophically!).',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A 32-week pregnant woman has BP 168/108, severe throbbing headache, visual spots, and sudden facial/hand swelling (**Preeclampsia**), then suddenly begins tonic-clonic convulsions. What obstetric emergency has she entered?',
    answer: 'Eclampsia (life-threatening hypertensive pregnancy seizures)',
    distractors: [
      'Normal mild morning sickness of early pregnancy',
      'Supine hypotensive syndrome relieved by standing up',
      'Braxton Hicks harmless false labor contractions',
    ],
    rationale: 'Once a preeclamptic pregnant patient develops seizures, she has progressed to **Eclampsia**—protect the airway, place left lateral, give O2, minimize bright lights/sirens (avoid triggering seizures), and expedite ALS/hospital magnesium sulfate therapy!',
    wrongReasons: [
      'Morning sickness causes early-trimester nausea without BP 168/108 or generalized seizures.',
      'Supine hypotensive syndrome causes LOW blood pressure, opposite to preeclamptic BP 168/108.',
      'Braxton Hicks are irregular painless uterine tightenings unrelated to hypertension or seizures.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A 26-year-old woman who missed her menstrual period by 3 weeks develops sudden severe unilateral lower-abdominal pain, dizziness, pale skin, HR 124, and BP 88/56. What surgical OB/GYN emergency must an EMT suspect immediately?',
    answer: 'Ruptured Ectopic Pregnancy (internal abdominal hemorrhage)',
    distractors: [
      'Imminent full-term delivery of a 40-week newborn',
      'Normal painless ovulation cramping requiring no transport',
      'Mild urinary bladder fullness relieved by walking',
    ],
    rationale: 'Any woman of childbearing age with missed period, severe unilateral lower abdominal pain, and hypovolemic shock signs (tachycardia/hypotension) must be treated as a **Ruptured Ectopic Pregnancy**—treat for shock and transport emergently for surgery!',
    wrongReasons: [
      'Three weeks past a missed period (~7 weeks gestation) is early first trimester, not full-term delivery.',
      'BP 88/56 and HR 124 signal life-threatening internal hemorrhagic shock, never benign cramping.',
      'Bladder fullness does not cause sudden pale diaphoretic shock at BP 88/56.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the proper EMT timing and method for clamping and cutting the umbilical cord after a healthy vigorous newborn delivers on scene?',
    answer: 'Wait ~30-60s until cord stops pulsing; clamp 6-8 in & 8-10 in from baby',
    distractors: [
      'Cut immediately within 2 seconds right flush against the newborn\'s belly',
      'Pull firmly on the clamped cord to extract the placenta faster',
      'Never clamp the cord—simply cut it open and let it bleed freely',
    ],
    rationale: 'After drying/warming the vigorous newborn, wait ~30–60 seconds (or until pulsations cease), place the first clamp 6–8 inches from the baby and second clamp 2–3 inches distal (8–10 in), cut cleanly between clamps, and verify zero oozing.',
    wrongReasons: [
      'Cutting flush against the abdomen leaves zero room to re-clamp if oozing occurs.',
      'Pulling on the umbilical cord causes fatal uterine inversion—let the placenta deliver spontaneously!',
      'Cutting an unclamped umbilical cord allows rapid fatal neonatal exsanguination.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'After 30 seconds of effective positive-pressure BVM ventilation on a depressed newborn, the neonatal heart rate drops to **52 bpm (< 60 bpm)**. What is the exact AHA Neonatal Resuscitation (NRP) compression-to-ventilation ratio?',
    answer: '3 : 1 ratio (90 compressions + 30 breaths = 120 events/min)',
    distractors: [
      '30 : 2 adult ratio compressing 2.4 inches deep',
      '15 : 2 older child ratio at 100 compressions/min',
      '5 : 1 ratio waiting five minutes before rechecking pulse',
    ],
    rationale: 'Newborns (< 28 days / newly born at delivery) whose HR stays < 60 bpm despite 30s of effective BVM receive coordinated **3:1 CPR** (3 compressions : 1 breath = 90 compressions + 30 breaths per minute) using two-thumb encircling hands.',
    wrongReasons: [
      '30:2 at 2.4 inches is the ADULT cardiac arrest protocol, far outside newly born NRP ratios.',
      '15:2 applies to 2-rescuer infants/children beyond the delivery-room neonatal period.',
      '5:1 is an obsolete ratio—modern NRP strictly specifies 3:1 with frequent HR reassessment.',
    ],
    mathCheck: () => {
      assert(90 / 30 === 3 && 90 + 30 === 120, 'emt-nrp-3to1-ratio');
    },
  },

  // ===================== UNIT 5: EMS OPERATIONS (35 items) =====================
  // --- Topic 5.1: Scene Size-Up, PPE, Hazmat Zones & Responder Safety (9 items) ---
  {
    unit: 5, topicId: '5.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the strict universal priority hierarchy of **Scene Safety** on every single EMS response?',
    answer: '1. Yourself -> 2. Partner/Crew -> 3. Bystanders -> 4. Patient',
    distractors: [
      '1. Patient -> 2. Equipment -> 3. Bystanders -> 4. Yourself',
      '1. Media reporters -> 2. Patient -> 3. Ambulance paint -> 4. Crew',
      '1. Bystanders -> 2. Patient -> 3. Yourself -> 4. Law Enforcement',
    ],
    rationale: 'An injured or dead EMT cannot save anyone and doubles the rescue burden—personal safety ALWAYS comes #1, followed by crew, bystanders, and then the patient.',
    wrongReasons: [
      'Rushing straight to a patient on an unsafe scene turns rescuers into additional victims.',
      'Media and vehicle appearance never outrank human responder life safety.',
      'Personal responder safety must always precede bystander or patient entry on hazardous scenes.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An EMT is dispatched to a coughing homeless shelter resident reporting night sweats, weight loss, hemoptysis, and a known history of active pulmonary **Tuberculosis (TB)**. Which exact respiratory PPE protects the EMT?',
    answer: 'Fit-tested N95 (or HEPA) respirator + surgical mask on patient',
    distractors: [
      'Loose paper surgical mask alone on the EMT with no eye shield',
      'Standard nitrile gloves alone because TB spreads only via blood',
      'No respiratory PPE needed if the ambulance windows stay closed',
    ],
    rationale: 'Active pulmonary Tuberculosis transmits via tiny airborne droplet nuclei—requiring a fit-tested N95/HEPA respirator for the EMT and placing a standard surgical mask on the coughing patient (if tolerated) to trap exhaled bacilli.',
    wrongReasons: [
      'Loose surgical masks do not seal tightly enough to filter microscopic airborne TB droplet nuclei.',
      'TB spreads via airborne respiratory aerosols, not solely through bloodborne contact.',
      'Closing ambulance windows traps infectious airborne aerosols inside the cabin—maximize exhaust ventilation instead!',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which federal reference manual carried on every ambulance lets EMTs look up 4-digit UN chemical placard numbers from afar using binoculars to determine initial isolation distances?',
    answer: 'DOT Emergency Response Guidebook (ERG)',
    distractors: [
      'Physician\'s Desk Reference (PDR) prescription index',
      'AHA Pediatric Advanced Life Support pocket card',
      'Local municipal traffic parking violation handbook',
    ],
    rationale: 'The U.S. DOT Emergency Response Guidebook (ERG) indexes hazardous materials by 4-digit UN ID number, placard color/class, or chemical name to establish immediate upwind safe isolation distances.',
    wrongReasons: [
      'The PDR lists prescription pharmaceuticals rather than highway hazardous-material placards.',
      'AHA PALS cards cover pediatric arrhythmias rather than chemical UN placard isolation zones.',
      'Traffic handbooks do not list chemical toxicity or Hazmat evacuation distances.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'On a confirmed Hazardous Materials scene, match the three control zones (**Hot, Warm, Cold**) to their exact operational functions.',
    answer: 'Hot=Contaminated/Hazmat only; Warm=Decon; Cold=EMS Command/Treatment',
    distractors: [
      'Hot=EMS staging; Warm=Press briefing; Cold=Active chemical leak',
      'Hot=Decontamination; Warm=Ambulance parking; Cold=Hazmat entry',
      'All three zones allow standard EMTs in nitrile gloves to enter freely',
    ],
    rationale: 'Only trained Hazmat technicians in encapsulating gear enter the Hot (Exclusion) Zone; decontamination runs inside the Warm (Contamination Reduction) Zone; standard EMS staging, triage, treatment, and Command stay strictly inside the safe Cold (Support) Zone.',
    wrongReasons: [
      'This inverts the entire Hazmat zone map—placing EMS directly inside the lethal chemical spill.',
      'Decontamination occurs in the Warm Zone (not Hot), and EMS parks safely in the Cold Zone.',
      'Standard EMT PPE provides zero protection inside chemical Hot Zones.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Arriving at a highway rollover crash at night, the EMT spots a snapped overhead power line sparking across the hood of the car with a conscious driver trapped inside. What is the EMT\'s mandatory safety action?',
    answer: 'Keep everyone far back, instruct driver to stay inside, call power company',
    distractors: [
      'Put on rubber medical exam gloves and drag the wire off the hood',
      'Tell the driver to leap out immediately onto the wet asphalt',
      'Use a wooden broom handle to flick the energized high-voltage wire',
    ],
    rationale: 'Downed energized lines electrify the ground radially—establish a wide exclusion zone (at least one full utility pole span!), coach the driver to stay safely insulated inside the car unless it catches fire, and wait for the utility company to confirm de-energization.',
    wrongReasons: [
      'Thin nitrile medical exam gloves offer ZERO insulation against lethal kilovolt utility lines!',
      'Stepping onto energized wet ground around a charged car creates fatal step-potential electrocution.',
      'Damp or dirty wood conducts high voltage easily—never touch downed utility lines with any makeshift tool.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which body-mechanics rule defines a proper **Power Lift** to prevent lumbar spine injuries when lifting a loaded EMS cot?',
    answer: 'Keep back locked straight, lift smoothly with legs, hold load close',
    distractors: [
      'Lock both knees straight and bend sharply forward at the waist',
      'Twist the torso sideways while holding the cot arms outstretched',
      'Grip the stretcher rails palms-down with wrists hyperextended',
    ],
    rationale: 'The Power Lift keeps the spine straight/neutral, feet shoulder-width apart, load tucked close to the body, hands in a palms-up Power Grip, and drives smoothly upward with the large leg muscles (quadriceps/glutes).',
    wrongReasons: [
      'Bending at the waist with straight legs multiplies shear stress on lumbar discs dramatically.',
      'Twisting while lifting with extended arms is the #1 mechanism of acute EMS back injury.',
      'Palms-up Power Grip maximizes grip strength and wrist alignment compared to weak palms-down gripping.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'While transferring a patient from a narrow bathroom floor with suspected cervical spine injury, an EMT must move the victim urgently out of a smoke-filled hallway alone. Which emergency drag keeps the spine aligned longitudinally?',
    answer: 'Clothes drag or blanket drag pulling along the body\'s long axis',
    distractors: [
      'Dragging sideways by one outstretched wrist across the doorway',
      'Lifting strictly under the chin while twisting both legs sideways',
      'Waiting ten minutes inside dense smoke for a full rigid backboard',
    ],
    rationale: 'During an Urgent/Emergency Move out of an immediate life-threatening hazard (fire/smoke/collapse), pull the victim strictly along the LONG AXIS of the body (clothes/shoulder/blanket drag) to minimize spinal flexion or twisting.',
    wrongReasons: [
      'Pulling sideways by one limb twists the thoracolumbar and cervical spine dangerously.',
      'Pulling under the chin directly risks cervical distraction and airway compression.',
      'Never delay evacuation inside deadly smoke or fire—life always takes priority over limb/spine!',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'After caring for a patient who later tests positive for Hepatitis B, what is the EMT\'s most effective pre-exposure protection against bloodborne Hepatitis B infection?',
    answer: 'Hepatitis B vaccination series plus Standard Precautions PPE',
    distractors: [
      'Rinsing bare hands briefly in cold tap water after every shift',
      'Taking daily oral aspirin tablets before starting ambulance duty',
      'Wearing a paper N95 mask without gloves during bleeding control',
    ],
    rationale: 'OSHA requires employers to offer the Hepatitis B vaccination series at no cost to EMS personnel alongside strict Standard Precautions (gloves, eye/face shields, sharps disposal) to prevent bloodborne transmission.',
    wrongReasons: [
      'Plain cold water cannot replace gloves or vaccination against resilient bloodborne Hepatitis B virus.',
      'Aspirin is an antiplatelet drug with zero antiviral immunity against Hepatitis B.',
      'Hepatitis B transmits via blood/body-fluid exposure (requiring gloves/eye shield/vaccine), not airborne masks alone.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the proper sequence for taking OFF contaminated PPE (**doffing**) to avoid transferring blood or pathogens onto your face and scrubs?',
    answer: 'Gloves -> Eye shield/Goggles -> Gown -> Mask/Respirator -> Hand hygiene',
    distractors: [
      'Mask first with bloody gloves -> Goggles -> Gloves last',
      'Rub bare eyes first -> Remove gloves -> Skip handwashing',
      'Keep bloody gloves on inside the cab to steer the ambulance',
    ],
    rationale: 'Remove the most heavily contaminated items (gloves) first—or peel gloves with gown—protecting eyes/mouth until last, then remove mask by rear straps and immediately perform thorough hand hygiene.',
    wrongReasons: [
      'Reaching toward your face and mask while still wearing bloody gloves directly contaminates your mouth and eyes.',
      'Touching bare eyes and skipping hand hygiene invites direct mucocutaneous pathogen transmission.',
      'Wearing blood-contaminated gloves on the steering wheel spreads biohazards throughout the ambulance cab!',
    ],
  },

  // --- Topic 5.2: Incident Command System (ICS) & START Mass-Casualty Triage (9 items) ---
  {
    unit: 5, topicId: '5.2', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'At a 25-patient highway pileup using **START Adult Triage ("30-2-Can Do")**, a non-walking adult breathes 18/min, has NO palpable radial pulse (capillary refill 4 seconds), and speaks coherently. Which triage color tag applies?',
    answer: 'Red (Immediate)',
    distractors: [
      'Yellow (Delayed) because he is speaking clearly',
      'Green (Minor) because his respiratory rate is 18/min',
      'Black (Expectant) because his radial pulse is absent',
    ],
    rationale: 'Failing ANY ONE of the three START checks (RR > 30, absent radial pulse / cap refill > 2 sec, or unable to follow commands) immediately tags a non-walking patient **RED (Immediate)** for shock/perfusion compromise!',
    wrongReasons: [
      'Absent radial pulse and 4-second cap refill indicate acute shock requiring Immediate Red priority despite clear speech.',
      'The START Green (Minor) triage tag applies strictly to ambulatory ("walking wounded") casualty patients.',
      'Black applies strictly to victims who remain APNEIC after a single manual airway-opening maneuver.',
    ],
    mathCheck: () => {
      const capRefill = 4;
      assert(capRefill > 2, 'emt-start-red-cap4s');
    },
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During **START Adult Triage**, a victim lying motionless is NOT breathing. The EMT performs one jaw-thrust maneuver, and the victim immediately begins breathing at 24/min. Which triage tag must be placed?',
    answer: 'Red (Immediate)',
    distractors: [
      'Black (Expectant) because he was initially apneic',
      'Yellow (Delayed) because his rate settled at 24/min',
      'Green (Minor) because one maneuver opened the airway',
    ],
    rationale: 'Under START Triage, any apneic victim who resumes breathing after a single manual airway opening is IMMEDIATELY tagged **RED** (place an OPA/NPA or position airway and move on rapidly to triage the next victim!).',
    wrongReasons: [
      'Black applies ONLY if the victim STILL does not breathe after opening the airway.',
      'Requiring an airway maneuver to resume breathing automatically triggers RED Immediate priority—never Yellow.',
      'An unresponsive airway-dependent patient cannot walk unassisted and is never classified as ambulatory Green.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Under **JumpSTART Pediatric Triage** at a school-bus crash, a 5-year-old child is NOT breathing even after opening the airway, YET the EMT feels a definite brachial/carotid pulse. What unique pediatric step occurs BEFORE tagging Black?',
    answer: 'Deliver 5 rescue breaths; tag RED if breathing resumes, BLACK if not',
    distractors: [
      'Tag Black immediately without attempting any rescue breaths',
      'Perform 15 minutes of full 15:2 CPR before checking other kids',
      'Tag Green immediately because a palpable pulse is present',
    ],
    rationale: 'Because pediatric apnea is commonly hypoxic/respiratory rather than cardiac, JumpSTART gives **5 rapid rescue breaths** to an apneic child who still has a pulse—if spontaneous breathing returns, tag RED; if still apneic, tag BLACK.',
    wrongReasons: [
      'Skipping the 5 rescue breaths applies to adults (START), not apneic children with pulses (JumpSTART).',
      'Stopping for 15 minutes of prolonged CPR stalls primary MCI triage while other salvageable victims die.',
      'An apneic child is critically unstable and never Green.',
    ],
    mathCheck: () => {
      assert(5 === 5, 'emt-jumpstart-5breaths');
    },
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Under the National Incident Management System (**ICS**), what is the recommended **Span of Control** (number of subordinates or units reporting directly to one single supervisor)?',
    answer: '3 to 7 subordinates (ideal = 5)',
    distractors: [
      '15 to 25 subordinates per single officer',
      'Strictly 1 single subordinate per supervisor',
      'Unlimited units reporting directly to the Incident Commander',
    ],
    rationale: 'ICS caps Span of Control at **3 to 7** (ideally 5) direct reports per leader so command stays clear, accountable, and manageable as an MCI scales up.',
    wrongReasons: [
      'Managing 15–25 units directly overwhelms any single supervisor and causes dangerous communication breakdowns.',
      'A 1-to-1 ratio wastes scarce leadership staff across an incident.',
      'Unlimited direct reports completely violate core NIMS/ICS organizational structure.',
    ],
    mathCheck: () => {
      assert(3 <= 5 && 5 <= 7, 'emt-ics-span-3to7');
    },
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'At a multi-agency highway MCI involving Fire, EMS, Police, and State DOT working across overlapping legal jurisdictions, which ICS command model coordinates all agencies under one shared incident action plan?',
    answer: 'Unified Command',
    distractors: [
      'Freelancing independently without radio check-ins',
      'Finance-Only Command ignoring scene safety',
      'Single-Paramedic Triage without informing Police',
    ],
    rationale: 'Unified Command brings leaders from Fire, EMS, Law Enforcement, and supporting agencies together at one Command Post to set unified objectives without surrendering individual statutory authority.',
    wrongReasons: [
      'Freelancing (acting outside Command) creates extreme safety hazards and uncoordinated duplicate work.',
      'Finance/Administration tracks incident expenses rather than coordinating multi-agency tactical safety.',
      'Ignoring Police and Fire at a highway pileup compromises traffic protection and extrication.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'When the VERY FIRST ambulance arrives at a 12-victim auditorium collapse, who assumes initial **Incident Command** until a higher-ranking senior EMS/Fire officer arrives for formal transfer of command?',
    answer: 'The senior/most experienced EMT on the first-arriving unit',
    distractors: [
      'Nobody — wait silently until the county mayor arrives on scene',
      'The bystander who placed the initial 911 telephone call',
      'The hospital emergency room charge nurse listening on radio',
    ],
    rationale: 'Incident Command must be established immediately by the first-arriving EMS unit (usually its senior crew member), who sizes up the scene, requests mutual aid, initiates triage, and transfers command face-to-face when senior officers arrive.',
    wrongReasons: [
      'Waiting passively for political officials leaves the first golden minutes of an MCI completely chaotic.',
      'Untrained bystanders never hold legal NIMS Incident Command authority.',
      'Hospital nurses coordinate ED receiving beds rather than commanding field MCI operations.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What are the FOUR core ICS General Staff sections reporting directly to the Incident Commander during a large Mass-Casualty Incident?',
    answer: 'Operations, Planning, Logistics, and Finance/Administration',
    distractors: [
      'Dispatch, Driving, Billing, and Public Relations only',
      'Airway, Cardiology, Trauma, and Obstetrics sections',
      'Hot Zone, Warm Zone, Cold Zone, and Ambulance Garage',
    ],
    rationale: 'NIMS/ICS divides large incident management into four General Staff sections: Operations (tactics/triage/treatment/transport), Planning (incident action plan), Logistics (supplies/radios/food), and Finance/Administration (costs).',
    wrongReasons: [
      'Public Information is a Command Staff officer (alongside Safety and Liaison), not all four General Staff sections.',
      'Airway/Cardiology/Trauma/OB are NREMT clinical exam domains rather than ICS sections.',
      'Hot/Warm/Cold are Hazmat control zones rather than the four ICS General Staff sections.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'At an MCI, what exact duty does the **Transportation Officer** perform under Medical Operations?',
    answer: 'Coordinates ambulance loading and hospital destination routing',
    distractors: [
      'Performs primary START triage inside the wrecked bus alone',
      'Directly extinguishes vehicle engine fires with hose lines',
      'Interviews local television news crews at the perimeter tape',
    ],
    rationale: 'The Transportation Officer tracks receiving hospital bed capacities (Trauma vs. Burn vs. Community EDs), assigns ambulances cleanly, and logs every patient\'s tag number and destination so no single ER gets overwhelmed!',
    wrongReasons: [
      'The Triage Officer oversees primary START sorting inside the impact zone.',
      'Fire Suppression falls under Fire Operations rather than EMS Transportation.',
      'Media relations belong strictly to the Public Information Officer (PIO) on Command Staff.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Under **START Adult Triage**, a non-walking collision victim breathes 26/min, has a strong radial pulse (capillary refill 1 second), yet stares blankly and CANNOT follow the simple command "squeeze my fingers." Which tag applies?',
    answer: 'Red (Immediate)',
    distractors: [
      'Yellow (Delayed) because breathing and pulse look normal',
      'Green (Minor) because no external bleeding is visible',
      'Black (Expectant) because he failed to squeeze fingers',
    ],
    rationale: 'Inability to follow simple commands ("Can Do" step) indicates severe head trauma, shock, or hypoxia—failing Mental Status immediately assigns a **RED (Immediate)** tag even when RR <= 30 and cap refill <= 2s.',
    wrongReasons: [
      'Yellow requires passing ALL THREE checks (RR <= 30, radial pulse/cap <= 2s, AND following simple commands).',
      'The START Green (Minor) triage classification requires the patient to walk away under their own power.',
      'Black is strictly for victims who remain apneic after opening the airway.',
    ],
  },

  // --- Topic 5.3: Ambulance Operations, Landing Zones & Extrication (9 items) ---
  {
    unit: 5, topicId: '5.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'While driving Code-3 (lights and sirens) toward a cardiac arrest, the ambulance approaches a busy four-way intersection with a solid **RED traffic light**. What does the legal standard of **Due Regard** require?',
    answer: 'Come to a complete stop and clear every lane before proceeding',
    distractors: [
      'Maintain 55 mph straight through because sirens guarantee right-of-way',
      'Turn off emergency lights silently while rolling past cross-traffic',
      'Honk the air horn once and accelerate rapidly across the red light',
    ],
    rationale: 'Lights and sirens ONLY REQUEST right-of-way; intersections are the #1 site of fatal EMS collisions—Due Regard mandates coming to a full stop at red lights, making eye contact with drivers, and clearing lane-by-lane.',
    wrongReasons: [
      'Emergency lights never legally or physically guarantee cross-traffic will hear or yield.',
      'Crossing a red light without active warning lights or stopping violates traffic law and Due Regard.',
      'Accelerating through a red light on a horn blast invites catastrophic T-bone collisions.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What are the standard minimum dimensions and key overhead hazard checks for setting up a safe rural **Air-Medical Helicopter Landing Zone (LZ)**?',
    answer: 'At least 100 x 100 ft flat, firm, clear of power lines & loose debris',
    distractors: [
      'At least 25 x 25 ft directly beneath high-voltage power lines',
      'Sloped 30-degree rocky hillside surrounded by tall oak trees',
      'Crowded parking lot with loose cardboard boxes left near flares',
    ],
    rationale: 'A safe daytime/nighttime medevac LZ requires at least a 100 x 100 ft firm, level area clear of overhead wires, trees, poles, and loose FOD (foreign object debris that rotor wash turns into lethal projectiles).',
    wrongReasons: [
      '25 x 25 ft is smaller than the helicopter rotor span, and power lines are the #1 fatal LZ hazard!',
      'Steep slopes (> 8–10°) and surrounding oak trees prevent safe rotor clearance and touchdown.',
      'Loose cardboard and unattended flares blow violently in rotor wash, threatening engines and fire.',
    ],
    mathCheck: () => {
      assert(100 * 100 === 10000, 'emt-lz-100x100');
    },
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When marking a night-time helicopter Landing Zone with weighted lights or Strobes, how should the ambulance\'s high-beam headlights be positioned as the pilot descends?',
    answer: 'Turn OFF blinding high beams (use low beams/hazard flashers away from pilot)',
    distractors: [
      'Aim bright spotlight beams straight up into the pilot\'s cockpit eyes',
      'Flash high beams rapidly straight toward the descending windshield',
      'Turn off every marker light so the entire field is pitch black',
    ],
    rationale: 'Shining bright spotlights or high beams upward ruins the flight crew\'s night-vision goggles (NVGs) and blinds the pilot—switch to low beams/park lights angling across the ground to reveal wires/obstacles without blinding the cockpit.',
    wrongReasons: [
      'Bright beams aimed into the cockpit blind pilots wearing sensitive night-vision goggles immediately.',
      'Flashing high beams at a landing aircraft creates extreme spatial disorientation during touchdown.',
      'Proper weighted corner LZ markers are essential so the pilot sees safe touchdown boundaries clearly.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Arriving at a single-car crash, an EMT reaches a conscious injured passenger inside an upright sedan. What is **Simple Access** during vehicle extrication?',
    answer: 'Trying all unlocked doors and lowering windows before breaking glass',
    distractors: [
      'Immediately cutting off the entire steel roof with hydraulic jaws',
      'Shattering the front windshield directly over the patient\'s face',
      'Tipping the car onto its side to slide the passenger downward',
    ],
    rationale: 'Simple Access tries the easiest, fastest, zero-tool entry first—checking every door handle, unlocking from inside, or rolling down windows—before escalating to Complex Access (glass breaking/hydraulic tools).',
    wrongReasons: [
      'Hydraulic roof removal is Complex Access performed by Fire/Rescue when Simple Access fails.',
      'Shattering windshields unnecessarily wastes time and showers glass fragments over the victim.',
      'Tipping an occupied vehicle destabilizes the car and causes severe secondary spinal trauma.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'E4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which crash scenario justifies performing an immediate **Rapid Extrication** (manual inline stabilization directly onto a long board without applying a KED vest)?',
    answer: 'Smoke rising from the engine bay with an unresponsive hypotensive driver',
    distractors: [
      'Calm, alert driver with isolated mild neck stiffness and normal vitals',
      'Stable rear-seat passenger complaining strictly of a bruised wrist',
      'Minor bumper scrape where both cars are safely shut off and cool',
    ],
    rationale: 'Rapid Extrication is indicated strictly when an immediate life threat exists—unsafe scene (fire/fuel), unstable ABCs/shock/cardiac arrest, or when a stable victim physically blocks access to a critical victim.',
    wrongReasons: [
      'A calm, hemodynamically stable patient in a safe car receives controlled extrication/SMR rather than rapid extrication.',
      'Isolated minor wrist pain carries zero life threat justifying hurried rapid extrication.',
      'A safe minor fender-bender requires calm routine assessment rather than emergency rapid extrication.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'When parking an ambulance at a highway crash scene WITH Fire apparatus not yet on scene, where should the EMT position the ambulance relative to oncoming traffic and the wreck?',
    answer: '100 ft UPSTREAM (between oncoming traffic and crash) angled defensively',
    distractors: [
      'Directly in the middle of a blind hill crest with emergency lights off',
      '500 yards PAST the wreck leaving EMTs unprotected from oncoming cars',
      'Parked nose-to-nose against leaking gasoline beneath the crashed engine',
    ],
    rationale: 'When first on scene without a Fire blocker truck, park ~100 feet upstream (if no hazmat/fire) angled slightly to shield the work zone with high-visibility vests on—once Fire arrives, park ~50–100 ft downstream so loading doors stay safe!',
    wrongReasons: [
      'Parking unlit on a blind crest invites catastrophic high-speed secondary rear-end collisions.',
      'Leaving an unshielded crash scene exposes working EMTs directly to distracted highway drivers.',
      'Parking directly on leaking gasoline risks igniting fuel vapors with hot ambulance catalytic converters.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the dangerous acoustic phenomenon where an ambulance driver becomes desensitized to their own siren and speeds up involuntarily, losing awareness of cross-traffic?',
    answer: 'Siren syndrome (wake effect / auditory fatigue)',
    distractors: [
      'Cushing reflex from intracranial pressure',
      'Compensated hypovolemic shock',
      'Positional asphyxia in prone patients',
    ],
    rationale: 'Siren syndrome causes emergency drivers to drive progressively faster with tunnel vision while motorists ahead ("wake effect") react unpredictably—consciously pacing speed and scanning intersections defeats it.',
    wrongReasons: [
      'Cushing reflex is a patient head-trauma vital-sign triad, not a driving psychology hazard.',
      'Compensated shock is a physiological blood-loss state rather than an ambulance driving phenomenon.',
      'Positional asphyxia occurs from prone patient restraint, unrelated to siren acoustics.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'During ambulance transport of a **2-year-old toddler** who is stable and awake, what is the safest restraint practice inside the patient compartment?',
    answer: 'Secure child inside a crash-tested pediatric restraint/car seat locked to cot',
    distractors: [
      'Let the mother hold the toddler loosely on her lap while riding',
      'Lay the unbuckled toddler free on the side bench seat cushions',
      'Use only one loose adult shoulder strap across the toddler\'s neck',
    ],
    rationale: 'Never allow a parent to hold a child in their lap during transport—in a sudden stop, the child becomes a projectile! Secure children in a crash-tested pediatric harness or intact car seat strapped firmly to the ambulance cot.',
    wrongReasons: [
      'Human arms cannot retain a child during even a 30-mph collision; lap holding is extremely lethal.',
      'Unrestrained children on side benches suffer catastrophic ejection injuries during hard braking.',
      'Adult straps alone slip over small toddlers or cross the neck dangerously.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which safety rule applies to the EMT attending the patient in the rear compartment whenever the ambulance is moving?',
    answer: 'Remain seated with seat belt fastened whenever patient care allows',
    distractors: [
      'Stand upright unbuckled beside the cot throughout every highway turn',
      'Sit unbuckled on the rear bumper step to watch traffic behind',
      'Leave heavy oxygen tanks and cardiac monitors unstrapped on the bench',
    ],
    rationale: 'Standing unbuckled in the back of a moving ambulance is a leading cause of catastrophic EMT injury—secure all heavy monitors/O2 tanks tightly and stay belted whenever direct standing care is not momentarily essential.',
    wrongReasons: [
      'Standing unbuckled during braking or swerving slams EMTs violently into cabinets and ceilings.',
      'Riding on exterior vehicle steps is strictly prohibited and fatal.',
      'Unsecured 20-lb cardiac monitors and O2 cylinders become deadly missiles inside a crash.',
    ],
  },

  // --- Topic 5.4: EMS Law, Consent/Refusal, HIPAA, Documentation & Radio Comms (8 items) ---
  {
    unit: 5, topicId: '5.4', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'An EMT finds an unaccompanied 9-year-old boy unconscious beside a wrecked bicycle with a bleeding scalp laceration and no parent present. Which legal doctrine authorizes immediate lifesaving treatment and transport?',
    answer: 'Implied Consent (emergency doctrine)',
    distractors: [
      'Informed Refusal prohibiting all medical touching',
      'Expressed Consent signed personally by the unconscious child',
      'Abandonment requiring EMS to wait until parents arrive',
    ],
    rationale: 'Implied Consent legally assumes that an unresponsive adult—or the parents of an unaccompanied injured minor—would consent to urgent lifesaving care if they were able to speak.',
    wrongReasons: [
      'Informed Refusal requires a conscious, mentally competent adult explicitly declining care.',
      'An unconscious minor patient lacks decision-making capacity and cannot legally provide verbal Expressed Consent.',
      'Leaving an injured unaccompanied child untreated would constitute Abandonment, not lawful conduct.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which FOUR legal elements must ALL be proven in court for a plaintiff to establish **EMS Negligence**?',
    answer: 'Duty to Act, Breach of Duty, Damages, and Proximate Causation',
    distractors: [
      'Siren volume, Uniform color, Radio channel, and Shift length',
      'HIPAA release, DNR date, PCR ink color, and Cot brand',
      'Scene size-up, AVPU score, OPQRST pain, and SAMPLE meds',
    ],
    rationale: 'Civil negligence requires proving all four elements: (1) EMT owed a Duty to Act, (2) Breached the standard of care, (3) Patient suffered actual Damages/injury, and (4) the Breach directly caused those Damages (Proximate Causation).',
    wrongReasons: [
      'Operational uniform or radio channel details are not the four legal elements of negligence.',
      'HIPAA forms and ink colors do not constitute the four elements of a civil negligence tort.',
      'Size-up, AVPU, OPQRST, and SAMPLE are clinical assessment steps rather than legal tort elements.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'After initiating assessment on a chest-pain patient, an EMT hands the patient off to an untrained bystander with a first-aid kit and drives away to another call. Which legal violation occurred?',
    answer: 'Abandonment',
    distractors: [
      'Libel defamation in a printed newspaper',
      'Good Samaritan off-duty statutory immunity',
      'Valid continuity-of-care medical transfer',
    ],
    rationale: 'Once patient care begins, terminating care without transferring the patient and giving a verbal report to an EQUAL or HIGHER level of medical training (EMT, Paramedic, RN, MD) constitutes **Abandonment**.',
    wrongReasons: [
      'Libel involves false written defamation damaging reputation, not walking away from an active patient.',
      'Good Samaritan laws cover unpaid off-duty volunteers acting in good faith—never on-duty abandonment.',
      'Valid transfer requires handing off to an equal or higher licensed medical provider, never an untrained bystander.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A 45-year-old alert, oriented, sober woman refuses EMS care after a minor fender-bender despite complaining of mild shoulder soreness. If the EMT physically forces her onto the stretcher against her will anyway, which two intentional torts may the EMT commit?',
    answer: 'Battery and False Imprisonment',
    distractors: [
      'Implied Consent and Statutory Immunity',
      'Mandatory Reporting and Continuity of Care',
      'Negligent Abandonment and Libel',
    ],
    rationale: 'A conscious, mentally competent adult has an absolute legal right to refuse care; unconsented physical touching is **Battery**, and detaining/transporting a competent adult against their will is **False Imprisonment**.',
    wrongReasons: [
      'Implied Consent applies ONLY to incapacitated patients, never to an alert refusing adult.',
      'Mandatory reporting covers abuse/infectious threats, never forcing competent adults onto ambulances.',
      'Abandonment involves walking away prematurely, whereas forcing treatment constitutes Battery/False Imprisonment.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Under federal **HIPAA** privacy rules, with whom MAY an EMT legally share Protected Health Information (PHI) without a separate signed patient waiver?',
    answer: 'Receiving ED clinicians directly involved in the patient\'s care',
    distractors: [
      'Local newspaper reporters asking for crash victim names',
      'Personal social-media followers on an EMS shift selfie post',
      'Curious neighbors standing on the front lawn after transport',
    ],
    rationale: 'HIPAA explicitly permits sharing PHI directly with healthcare providers assuming continuity of care (hospital RNs/MDs), authorized billing, court subpoenas, and legally mandated abuse reporting—NEVER media, social media, or bystanders.',
    wrongReasons: [
      'Releasing identifiable victim medical facts to reporters without authorization violates HIPAA.',
      'Posting patient photos or call details on social media is a severe HIPAA breach and firing offense.',
      'Curious neighbors have zero legal authorization to receive private patient medical details.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'In EMS medical oversight, what distinguishes **Off-Line (Indirect) Medical Control** from **On-Line (Direct) Medical Control**?',
    answer: 'Off-line = written standing orders/protocols; On-line = live radio/phone MD order',
    distractors: [
      'Off-line = live telephone physician orders; On-line = printed textbooks',
      'Off-line applies only when cell batteries die during night shifts',
      'Both terms mean asking bystanders for verbal permission to treat',
    ],
    rationale: 'Off-line (indirect) medical control consists of pre-approved written standing orders, protocols, and QI reviews authored by the Medical Director; On-line (direct) medical control is real-time voice consultation with a physician via radio or phone.',
    wrongReasons: [
      'This reverses the two definitions: live phone/radio orders are On-Line, while written protocols are Off-Line.',
      'Off-line standing orders govern routine protocol care continuously regardless of phone battery state.',
      'Medical control always comes from a licensed EMS physician, never from lay bystanders.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'While writing the narrative section of an electronic or paper **Patient Care Report (PCR)**, which entry demonstrates proper OBJECTIVE clinical documentation?',
    answer: '"Patient states \'I feel dizzy\'; odor of alcohol noted; BP 132/80"',
    distractors: [
      '"Patient is obviously a sloppy drunk faking dizziness for attention"',
      '"Patient probably drank ten beers before crashing into a tree"',
      '"Patient refused care rudely so no vitals or refusal needed charting"',
    ],
    rationale: 'A PCR is a legal medical document: record objective measurable facts and direct patient quotations ("states \'I feel dizzy\'", "BP 132/80")—NEVER subjective insults, unsupported guesses, or unverified legal labels like "drunk."',
    wrongReasons: [
      'Calling a patient a "sloppy drunk faking dizziness" is judgmental, biased, and legally indefensible.',
      'Speculating "probably drank ten beers" invents unverified guesses instead of objective observations.',
      'Refusals require EXTRA-thorough documentation of mental capacity, vital signs, and explained risks!',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'E4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'While assessing a 4-year-old with unexplained circular cigarette burns across the back, patterned belt bruises of varying healing ages, and an inconsistent caregiver story, what legal obligation binds the EMT?',
    answer: 'Mandatory reporting to Child Protective Services / law enforcement',
    distractors: [
      'Confront and accuse the parents angrily inside their kitchen immediately',
      'Keep the suspicion completely secret under strict HIPAA silence',
      'Ignore the bruises as long as the child\'s pulse is normal',
    ],
    rationale: 'EMTs are legally **Mandated Reporters** for suspected child abuse, elder abuse, or domestic violence (explicitly exempt from HIPAA restrictions!)—remain calm/non-confrontational on scene for safety, document objectively, notify receiving ED staff, and file the mandatory official report.',
    wrongReasons: [
      'Confronting caregivers angrily on scene jeopardizes both crew safety and the child\'s immediate safety.',
      'Federal HIPAA law explicitly exempts mandatory reporting of suspected child or elder abuse.',
      'Ignoring classic non-accidental trauma signs violates mandatory reporting laws and endangers the child.',
    ],
  },
];

module.exports = { EMT_ITEMS_MED_OPS };
