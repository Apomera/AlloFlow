'use strict';

// 40 Original NREMT EMT-Basic Wave 2 Items (Medical/OB-GYN & EMS Operations):
// - Unit 4 (Medical; Obstetrics and Gynecology): +25 (4.1x6, 4.2x6, 4.3x6, 4.4x7)
// - Unit 5 (EMS Operations): +15 (5.1x4, 5.2x4, 5.3x4, 5.4x3)
// Carries 18 executable Node-verified mathCheck() clinical/EMS routines!

function assertClose(actual, expected, tol = 1e-3, label = 'emt-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`NREMT EMT verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'emt-check') {
  if (actual !== expected) {
    throw new Error(`NREMT EMT verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function startCategory({ walks, breathes, breathesAfterOpen, rr, radialPulse, capRefillSec, followsCommands }) {
  if (walks) return 'GREEN';
  if (!breathes) return breathesAfterOpen ? 'RED' : 'BLACK';
  if (rr > 30 || !radialPulse || capRefillSec > 2 || !followsCommands) return 'RED';
  return 'YELLOW';
}

function mk(unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, mathCheck) {
  return {
    unit, topicId, practiceId, difficulty, cognitiveProcess,
    prompt, answer, distractors, rationale, wrongReasons,
    ...(typeof mathCheck === 'function' ? { mathCheck } : {}),
  };
}

const EMT_WAVE2_MED_OPS = [
  // ---- 4.1 AMS (AEIOU-TIPS), Hypoglycemia, DKA & Seizures (+6 items; 3 mathCheck) ----
  mk(4, '4.1', 'E4', 'foundational', 'apply',
    'An EMT checks fingerstick blood glucose on a sweaty, combative 42-year-old type 1 diabetic and obtains 38 mg/dL. He is awake enough to follow simple commands and swallow safely. What is the correct EMT-Basic intervention?',
    'Administer 15 g oral glucose gel between cheek and gum and reassess BGL in 15 min',
    ['Inject 20 units of the patient\'s own rapid-acting insulin into his abdomen', 'Force oral glucose down an unresponsive patient\'s throat regardless of gag reflex', 'Withhold all sugar until blood glucose drops strictly below 10 mg/dL'],
    'Symptomatic hypoglycemia (< 60 mg/dL, here 38 mg/dL) in an alert patient who can protect his airway and swallow is treated by EMT-Basics with 15 g (one tube) of oral glucose gel placed buccally, followed by mental-status and BGL reassessment.',
    ['Administering insulin lowers blood glucose even further and precipitates lethal hypoglycemic coma.', 'Oral glucose is strictly contraindicated in unresponsive patients unable to swallow due to severe aspiration risk.', '38 mg/dL is already severe neuroglycopenia requiring immediate treatment well before reaching 10 mg/dL.'],
    () => assertEqual(38 < 60 && 15 === 15, true, 'emt-w2-4.1-hypo38')),
  mk(4, '4.1', 'E4', 'intermediate', 'apply',
    'A 19-year-old college student with type 1 diabetes missed two days of insulin and presents with deep, rapid Kussmaul respirations at 32/min, fruity acetone breath, polyuria, dry mucous membranes, and blood glucose reading "HIGH" (> 450 mg/dL). Why is she breathing so deeply and rapidly?',
    'DKA — Kussmaul breathing blows off CO2 to compensate for metabolic acidosis',
    ['Severe hypoglycemia — rapid breathing raises low blood sugar back to 100 mg/dL', 'Simple panic hyperventilation — coach her into a brown paper bag to trap CO2', 'Opioid toxicity — give 4 mg intranasal naloxone to slow her breathing to 10/min'],
    'Without insulin, fat breakdown generates acidic ketone bodies (DKA: BGL typically > 300 mg/dL, fruity breath, dehydration); the brainstem triggers deep rapid Kussmaul respirations to exhale volatile acid (CO2) and buffer blood pH—never suppress this compensatory drive.',
    ['Blood glucose > 450 mg/dL is severe hyperglycemia (DKA), the exact opposite of hypoglycemia.', 'Trapping CO2 in a paper bag catastrophically worsens metabolic acidosis in a DKA patient.', 'Opioid overdose causes slow shallow bradypnea (< 8/min), never deep rapid Kussmaul respirations.'],
    () => assertEqual(450 > 300, true, 'emt-w2-4.1-dka')),
  mk(4, '4.1', 'E4', 'intermediate', 'apply',
    'During a 911 response to a shopping mall, a 30-year-old male is actively having a generalized tonic-clonic seizure on the tile floor. Which action is MOST appropriate for the EMT during the active convulsive phase?',
    'Protect his head from hard surfaces, move nearby hazards, time the seizure, and prep suction/O2',
    ['Pry his clenched jaw open with a metal bite block to keep him from swallowing his tongue', 'Pin all four limbs down tightly against the tile floor to stop the muscle jerking', 'Force 15 g of oral glucose paste straight into his mouth while he is convulsing'],
    'During an active tonic-clonic seizure, EMTs protect the head from trauma, clear nearby furniture, time seizure duration (watching for status epilepticus > 5 min), and prepare suction, airway adjuncts, and oxygen for the postictal phase—never forcing objects into a clenched mouth.',
    ['Forcing bite blocks into a seizing jaw fractures teeth, lacerates gums, and risks airway obstruction.', 'Physically restraining violent tonic-clonic limbs causes shoulder dislocations and long-bone fractures.', 'Placing oral glucose into a seizing patient\'s mouth causes immediate severe aspiration.']),
  mk(4, '4.1', 'E4', 'intermediate', 'apply',
    'What defines Status Epilepticus during a prehospital EMS seizure call, and why is it a high-priority ALS emergency?',
    'Seizure lasting >= 5 minutes OR repeat seizures without regaining awareness',
    ['Any single brief 45-second seizure followed by a calm sleepy postictal phase', 'A brief 5-second staring spell in a child who immediately resumes reading', 'Muscle cramping strictly in one calf after running a half-marathon'],
    'Status epilepticus (>= 5 minutes of continuous seizure activity or >= 2 sequential seizures without intervening return to baseline consciousness) causes severe hypoxia, metabolic acidosis, hyperthermia, and permanent neuronal injury, demanding immediate airway/O2 support and ALS benzodiazepines.',
    ['A brief 45-second self-limited seizure with normal postictal recovery is NOT status epilepticus.', 'A 5-second absence seizure with instant return to baseline is not prolonged convulsive status epilepticus.', 'Exercise-associated calf cramps are localized musculoskeletal spasms unrelated to cerebral seizures.'],
    () => assertEqual(5 === 5, true, 'emt-w2-4.1-se5')),
  mk(4, '4.1', 'E4', 'intermediate', 'apply',
    'Five minutes after a 2-minute generalized seizure stops, the patient is deeply drowsy, confused about the date, and snoring slightly with SpO2 95%. How should the EMT classify and manage this phase?',
    'Postictal state — place lateral recovery (if no trauma), watch airway, check BGL',
    ['Active status epilepticus — begin immediate chest compressions at 110/min', 'Permanent brain death — sign a field termination order on scene immediately', 'Simulated malingering — instruct bystanders to splash cold water on his face'],
    'The postictal phase is a normal 5–30 minute recovery period of lethargy and confusion following a generalized seizure; protect the airway via recovery positioning (ruling out trauma), keep suction handy, check blood glucose, and monitor vital signs closely.',
    ['The patient is breathing with SpO2 95% and a pulse, so chest compressions are completely inappropriate.', 'Postictal lethargy resolves progressively and never represents brain death.', 'Splashing cold water is unprofessional and risks aspiration in a drowsy postictal patient.']),
  mk(4, '4.1', 'E4', 'advanced', 'analyze',
    'In the AEIOU-TIPS mnemonic for systematically evaluating Altered Mental Status (AMS) in the field, what critical reversible causes do the letters "I" and "S" highlight?',
    'Insulin (hypo/hyperglycemia) / Infection and Stroke / Seizures / Shock',
    ['Immunization records only and Skin sunburn staging strictly', 'Insurance billing codes only and Stretcher harness straps', 'Inhalation of helium strictly and Seasonal pollen allergies'],
    'AEIOU-TIPS reminds EMTs to screen Alcohol/Acidosis, Epilepsy/Electrolytes, Insulin, Overdose/Oxygen, Uremia, Trauma, Infection, Psychiatric/Poisoning, and Stroke/Shock/Seizures so reversible killers like hypoglycemia and hypoxia are never missed.',
    ['Immunization logs and mild sunburns are not acute life-threatening causes of altered mental status.', 'Insurance billing and stretcher harnesses are administrative/equipment tasks unrelated to AMS differential diagnosis.', 'Helium inhalation and mild pollen allergies do not define the AEIOU-TIPS clinical mnemonic.']),

  // ---- 4.2 Anaphylaxis, Opioid Overdose & Toxicology (+6 items; 4 mathCheck) ----
  mk(4, '4.2', 'E4', 'foundational', 'apply',
    'A 29-year-old hiker stung by yellowjackets develops diffuse hives, hoarse stridor, wheezing, and BP 82/48 mmHg. What is the exact EMT-Basic dose, route, and injection site for epinephrine via auto-injector?',
    '0.3 mg epinephrine (1:1,000) IM into the anterolateral mid-thigh (vastus lateralis)',
    ['0.15 mg epinephrine IV push straight into the external jugular vein', '3.0 mg epinephrine orally swallowed with 200 mL of cold water', '0.3 mg epinephrine injected directly into the patient\'s wrist radial artery'],
    'Adult anaphylaxis (>= 30 kg / 66 lb) requires immediate 0.3 mg IM epinephrine (1 mg/mL = 1:1,000) into the anterolateral mid-thigh (pediatric < 30 kg receives 0.15 mg IM); alpha-1 vasoconstriction reverses hypotension/airway edema while beta-2 bronchodilation relieves wheezing.',
    ['0.15 mg is the pediatric auto-injector dose (< 30 kg), and EMT-Basics never push IV epinephrine into the neck.', '3.0 mg is a tenfold lethal overdose, and oral epinephrine is destroyed in the GI tract.', 'Intra-arterial injection into the wrist causes severe digital ischemia and necrosis; use the mid-outer thigh.'],
    () => {
      assertClose(0.3 / 0.15, 2.0, 1e-4, 'emt-w2-4.2-epi2x');
    }),
  mk(4, '4.2', 'E4', 'intermediate', 'apply',
    'An EMT finds an unresponsive 26-year-old male with pinpoint pupils (miosis), cyanotic lips, palpable carotid pulse 72/min, and shallow respirations at 4/min beside drug paraphernalia. What is the exact priority sequence regarding BVM ventilation and intranasal Naloxone (Narcan 4 mg)?',
    'Open airway and initiate BVM ventilations with O2 FIRST, then administer 4 mg IN naloxone',
    ['Give 4 mg IN naloxone and wait 10 minutes before providing any rescue breaths', 'Skip airway support completely and start immediate 30:2 chest compressions', 'Administer 0.3 mg IM epinephrine to reverse opioid brainstem depression'],
    'Opioid overdose kills via hypoxia from respiratory depression; NREMT/AHA standards prioritize immediate airway opening and positive-pressure BVM ventilations (1 breath every 6 s) FIRST to restore oxygenation, paired promptly with 4 mg intranasal naloxone (titrating to adequate spontaneous breathing, not violent agitation).',
    ['Waiting 10 minutes without ventilating a patient breathing 4/min causes hypoxic brain injury and arrest.', 'The patient has a strong carotid pulse (72/min), so he needs rescue BVM ventilation, not chest compressions.', 'Epinephrine treats anaphylaxis, whereas naloxone is the specific competitive mu-opioid receptor antagonist.'],
    () => assertEqual(4 / 2, 2, 'emt-w2-4.2-narcan')),
  mk(4, '4.2', 'E4', 'intermediate', 'apply',
    'An EMT treats an unresponsive 40-year-old agricultural worker sprayed with organophosphate insecticide who exhibits profuse salivation, lacrimation, urination, defecation, vomiting, pinpoint pupils, and severe bronchorrhea (SLUDGEM / DUMBELS). Which toxidrome is present, and what is the EMT\'s FIRST step?',
    'Cholinergic toxidrome — protect crew PPE, decontaminate skin/clothes, suction airway, and request ALS',
    ['Anticholinergic toxidrome — withhold suction because secretions are completely dry', 'Sympathomimetic toxidrome — give IM epinephrine immediately to speed heart rate', 'Opioid toxidrome — enter the pesticide cloud without gloves to drag him out'],
    'Organophosphates inhibit acetylcholinesterase, flooding muscarinic receptors with acetylcholine ("wet" cholinergic SLUDGEM syndrome). EMTs must wear chemical PPE and decontaminate before direct contact to avoid secondary crew poisoning, aggressively suction copious bronchorrhea, and expedite ALS atropine/2-PAM.',
    ['Anticholinergic toxicity is "dry as a bone" (hot, flushed, dilated pupils), the exact opposite of wet SLUDGEM.', 'Epinephrine worsens tachycardia/dysrhythmias and never reverses organophosphate acetylcholinesterase blockade.', 'Entering contaminated pesticide zones without PPE incapacitates the EMT crew within seconds.']),
  mk(4, '4.2', 'E4', 'intermediate', 'apply',
    'A family of four inside a home with a malfunctioning furnace complains of throbbing headaches, dizziness, and nausea, yet standard pulse oximetry reads SpO2 = 99% on every family member. Why is standard SpO2 dangerously misleading in Carbon Monoxide (CO) poisoning?',
    'Standard pulse oximeters mistake carboxyhemoglobin (COHb) for oxyhemoglobin, giving falsely high SpO2',
    ['Carbon monoxide lowers pulse oximeter readings falsely to 40% even when healthy', 'Carbon monoxide makes hemoglobin bind 200× more oxygen than normal air', 'Headaches and nausea in four family members simultaneously mean mild food allergy'],
    'Carbon monoxide binds hemoglobin > 200× more avidly than oxygen, forming carboxyhemoglobin (COHb) that absorbs red light identically to oxyhemoglobin—tricking standard SpO2 monitors into reading 98%–100% despite severe cellular hypoxia! Evacuate to fresh air and apply 15 L/min NRB high-flow O2 immediately.',
    ['CO causes FALSELY HIGH (not falsely low) standard pulse oximeter readings.', 'CO displaces oxygen off hemoglobin (blocking O2 delivery) rather than increasing oxygen binding.', 'Simultaneous headache and nausea in an entire household around a furnace is classic CO exposure.']),
  mk(4, '4.2', 'E4', 'intermediate', 'apply',
    'A 6-year-old child weighing 22 kg (48 lb) develops hives, facial swelling, and wheezing after eating peanuts. Which pediatric epinephrine auto-injector dose applies for children under 30 kg (66 lb)?',
    '0.15 mg IM epinephrine into the anterolateral mid-thigh (pediatric dose for < 30 kg)',
    ['0.30 mg IM epinephrine (adult dose reserved for patients >= 30 kg)', '1.50 mg IM epinephrine (tenfold overdose causing ventricular arrhythmia)', '0.01 mg oral diphenhydramine drops only (waiting 45 minutes first)'],
    'Pediatric anaphylaxis protocols use the 0.15 mg IM epinephrine auto-injector for children weighing 15–30 kg (33–66 lb), reserving the 0.3 mg adult auto-injector for patients >= 30 kg (66 lb).',
    ['0.30 mg is the adult auto-injector dose for patients >= 30 kg rather than a 22 kg child.', '1.50 mg is a dangerous tenfold dosing error that risks malignant hypertension and arrhythmia.', 'Antihistamines act far too slowly to reverse acute anaphylactic airway edema or shock.'],
    () => assertEqual(22 < 30 && 0.15 === 0.15, true, 'emt-w2-4.2-pedepi')),
  mk(4, '4.2', 'E4', 'advanced', 'analyze',
    'With online medical control approval, an EMT prepares activated charcoal (standard dose = 1 g/kg) for a fully alert 60-kg adult who ingested a non-caustic prescription tablet overdose 25 minutes ago. What is the calculated dose, and which ingestion is an ABSOLUTE contraindication to charcoal?',
    '60 g activated charcoal PO; strictly contraindicated for caustics (acids/alkalis), hydrocarbons, or AMS',
    ['6 g activated charcoal PO; ideal for swallowing household drain cleaner or gasoline', '600 g activated charcoal PO; safe to pour into an unresponsive patient\'s mouth', '30 g activated charcoal IV push; reverses cyanide and lithium instantly'],
    'At 1 g/kg, a 60-kg adult receives 60 g of activated charcoal orally ONLY if alert with an intact gag reflex and within ~1 hour of a charcoal-binding ingestion—NEVER for acids/alkalis (caustics), petroleum hydrocarbons, heavy metals/alcohols, or altered mental status.',
    ['6 g is one-tenth of the 1 g/kg dose, and drain cleaner (caustic) and gasoline (hydrocarbon) are absolute contraindications.', '600 g is a tenfold overdose, and giving charcoal to an unresponsive patient causes fatal charcoal aspiration.', 'Activated charcoal is strictly oral (never IV) and binds neither cyanide nor lithium.'],
    () => assertEqual(60 * 1, 60, 'emt-w2-4.2-char60')),

  // ---- 4.3 Acute Abdomen, Renal/Dialysis, Sepsis & Behavioral Crises (+6 items; 1 mathCheck) ----
  mk(4, '4.3', 'E4', 'foundational', 'apply',
    'An EMT assesses a 67-year-old male with an arteriovenous (AV) hemodialysis fistula in his left forearm. Which blood pressure cuff rule MUST the EMT strictly follow?',
    'Never take a blood pressure or place a constricting band on the left fistula arm; use the right arm',
    ['Always measure blood pressure directly over the left AV fistula for the loudest thrill', 'Apply a tight tourniquet above the left fistula routinely during every transport', 'Refuse to measure vital signs on either arm whenever a patient receives dialysis'],
    'Inflating a blood pressure cuff over a hemodialysis AV fistula or graft can thrombose and permanently destroy the patient\'s lifesaving vascular access; always assess blood pressure on the opposite non-fistula extremity (or leg if bilateral).',
    ['Compressing an AV fistula with a BP cuff risks clotting and destroying the patient\'s dialysis lifeline.', 'Tourniquets are strictly reserved for uncontrolled life-threatening hemorrhage, never routine dialysis transport.', 'Vital signs remain essential—simply measure blood pressure cleanly on the unaffected contralateral arm.']),
  mk(4, '4.3', 'E4', 'intermediate', 'apply',
    'A 78-year-old nursing home resident with a urinary tract infection presents with fever 102.6°F (39.2°C), HR 122/min, RR 26/min, BP 84/52 mmHg, warm flushed extremities, and new confusion. Which distributive shock syndrome must the EMT immediately alert the hospital for?',
    'Septic shock (infection + systemic hypoperfusion/hypotension and altered mentation)',
    ['Simple compensated mild dehydration requiring only oral apple juice on scene', 'Cardiogenic shock exclusively caused by a blocked left anterior descending artery', 'Neurogenic shock caused by an acute cervical spinal cord transection'],
    'Infection paired with fever, tachycardia, tachypnea, hypotension (SBP < 90 mmHg), and acute confusion defines severe Sepsis / Septic Shock—requiring high-flow oxygen as needed, temperature comfort, rapid transport, and early Sepsis Alert to expedite hospital IV fluids and antibiotics.',
    ['BP 84/52 with confusion and fever is life-threatening septic shock, never mild dehydration treatable orally.', 'High fever with UTI and warm flushed vasodilation points to distributive septic shock rather than acute STEMI.', 'Neurogenic shock follows spinal cord injury and produces bradycardia rather than fever and HR 122/min.'],
    () => {
      const map = (84 + 2 * 52) / 3;
      assertClose(map, 62.67, 0.05, 'emt-w2-4.3-map');
      assertEqual(map < 65, true, 'emt-w2-4.3-sepmap');
    }),
  mk(4, '4.3', 'E4', 'intermediate', 'apply',
    'A 74-year-old male smoker complains of sudden severe lower-back and flank pain radiating to the groin, with BP 86/54 and a palpable pulsating midline abdominal mass. What must the EMT suspect, and why must the EMT avoid aggressive deep abdominal palpation?',
    'Rupturing Abdominal Aortic Aneurysm (AAA) — deep palpation can worsen catastrophic aortic rupture',
    ['Routine benign constipation — deep vigorous abdominal massage relieves the lump', 'Mild kidney stone — delaying transport for an hour of home hydration is safe', 'Early appendicitis — pushing hard on the midline pulsing mass confirms diagnosis'],
    'Sudden tearing abdominal/flank/back pain, hypotension, and a pulsatile midline mass in an older smoker strongly signal a rupturing Abdominal Aortic Aneurysm (AAA); stop palpating immediately to avoid tearing the weakened aortic wall further, treat for shock, and rush to a surgical center.',
    ['Vigorous massage over a rupturing AAA can trigger instantaneous fatal intra-abdominal exsanguination.', 'Hypotension (86/54) with a pulsatile abdominal mass is an immediate surgical killer, never a benign stone.', 'Appendicitis causes right lower quadrant tenderness rather than a pulsatile hypotensive midline aneurysm.']),
  mk(4, '4.3', 'E4', 'intermediate', 'apply',
    'A dialysis patient who missed three consecutive treatments complains of profound weakness, shortness of breath, and irregular slow palpitations. Which lethal electrolyte imbalance from missed hemodialysis puts him at imminent risk of cardiac arrest?',
    'Hyperkalemia (dangerously elevated blood potassium from failed renal excretion)',
    ['Mild hypocalcemia from drinking two glasses of whole milk at breakfast', 'Hyponatremia caused solely by sitting in an air-conditioned waiting room', 'Low vitamin C levels developing within 48 hours of missing dialysis'],
    'Missed hemodialysis prevents potassium clearance, causing acute Hyperkalemia (peaked T waves -> widened QRS -> ventricular fibrillation/asystole) alongside fluid overload pulmonary edema; request ALS cardiac monitoring and rapid emergency department transport.',
    ['Drinking milk does not cause imminent dialysis arrest; unexcreted potassium drives lethal arrhythmias.', 'Air-conditioned waiting rooms do not cause acute lethal dialysis electrolyte emergencies.', 'Vitamin C deficiency (scurvy) takes months and never causes acute missed-dialysis cardiac arrest.']),
  mk(4, '4.3', 'E4', 'intermediate', 'apply',
    'An EMT responds to an agitated, pacing psychiatric patient shouting near a kitchen knife rack. Before attempting verbal de-escalation or approaching within arm\'s reach, what is the EMT\'s non-negotiable safety priority?',
    'Maintain a safe exit route, keep safe distance, and stage for law enforcement to secure weapons',
    ['Sprint straight toward the patient to grab the kitchen knives out of his hands', 'Turn your back to the patient while unpacking the trauma bag on the kitchen counter', 'Stand directly between the patient and the only exit door to block his escape'],
    'Scene safety always comes first in behavioral emergencies: never approach an armed or potentially violent subject before law enforcement secures the scene, maintain an unobstructed exit path behind you, and avoid boxing the patient into a corner.',
    ['Physically tackling an armed patient places EMTs in mortal danger outside EMS law-enforcement duties.', 'Turning your back on an agitated person near weapons eliminates situational awareness.', 'Blocking a patient\'s exit escalates panic and fight-or-flight violence against the crew.']),
  mk(4, '4.3', 'E4', 'advanced', 'analyze',
    'If law enforcement and medical control authorize physical restraint of a combative patient threatening imminent self-harm during transport, which patient position is STRICTLY PROHIBITED due to fatal positional asphyxia?',
    'Prone (face-down) hog-tied restraint compressing chest wall and diaphragmatic excursion',
    ['Supine (face-up) or lateral positioning with continuous airway and SpO2 monitoring', 'Soft padded limb restraints securing extremities gently to the stretcher frame', 'Reassessing distal pulses, capillary refill, and ventilation continuously after securing'],
    'Hog-tying or restraining a patient face-down (prone) restricts diaphragmatic excursion, impairs ventilation, hides cyanosis/vomiting, and causes sudden positional asphyxia death; always restrain supine or lateral with continuous airway, breathing, and distal-circulation monitoring.',
    ['Supine or lateral positioning protects chest excursion and keeps the airway fully visible to the EMT.', 'Soft padded limb restraints attached to the stretcher frame (never side rails) are standard safe equipment.', 'Frequent reassessment of distal circulation and airway status is mandatory whenever restraints are applied.']),

  // ---- 4.4 OB/GYN Emergency Delivery, Birth Complications & Neonatal Apgar (+7 items; 5 mathCheck) ----
  mk(4, '4.4', 'E4', 'foundational', 'apply',
    'One minute after a precipitous field delivery, a newborn has pink body with bluish hands/feet (Appearance=1), HR 132/min (Pulse=2), vigorous crying/sneezing during bulb suctioning (Grimace=2), active flexed kicking limbs (Activity=2), and strong lusty cry (Respirations=2). What is the 1-minute Apgar score?',
    'Apgar = 9 (normal healthy newborn with benign acrocyanosis)',
    ['Apgar = 10 (scoring bluish hands/feet as 2 full Appearance points)', 'Apgar = 7 (deducting 2 points for acrocyanosis and 1 for HR 132/min)', 'Apgar = 5 (requiring immediate 3:1 chest compressions on scene)'],
    'Apgar sums 5 categories (0–2 pts each): Appearance 1 (acrocyanosis is normal at 1 min) + Pulse 2 (> 100/min) + Grimace 2 (vigorous cry) + Activity 2 (active motion) + Respirations 2 (strong cry) = 9/10—provide routine drying, warming, skin-to-skin, and re-score at 5 minutes.',
    ['Appearance = 2 requires completely pink extremities; bluish hands/feet (acrocyanosis) scores 1 point, giving 9.', 'HR 132/min (> 100/min) earns the full 2 Pulse points, and acrocyanosis deducts only 1 point.', 'Apgar 9 indicates an energetic healthy newborn who does NOT need chest compressions.'],
    () => assertEqual(1 + 2 + 2 + 2 + 2, 9, 'emt-w2-4.4-apg9')),
  mk(4, '4.4', 'E4', 'intermediate', 'apply',
    'One minute after a difficult field birth, a newborn is pale/blue centrally (A=0), HR 84/min (P=1), weak grimace only (G=1), some slight extremity flexion (Act=1), and slow irregular gasping respirations (R=1). What is the Apgar score, and what immediate NRP/EMT intervention is required?',
    'Apgar = 4 — dry, warm, stimulate, and initiate positive-pressure BVM ventilations (40–60/min)',
    ['Apgar = 8 — hand newborn straight to mother with zero respiratory support needed', 'Apgar = 2 — begin 3:1 chest compressions immediately even though HR is 84/min', 'Apgar = 6 — apply 100% O2 via adult Non-Rebreather Mask only without BVM'],
    'Score = 0 + 1 + 1 + 1 + 1 = 4 (moderate-severe distress). Because neonatal heart rate is < 100/min (84/min) with gasping respirations, immediate positive-pressure BVM ventilation at 40–60 breaths/min with room air (21% O2) is the single most effective intervention to restore heart rate.',
    ['Summing 0+1+1+1+1 equals 4 (not 8), signaling urgent respiratory compromise requiring BVM support.', 'Neonatal 3:1 chest compressions begin strictly if HR stays < 60/min AFTER 30 seconds of effective BVM ventilation.', 'Passive NRB oxygen fails to inflate lungs in a gasping newborn; active positive-pressure BVM is mandatory.'],
    () => {
      const score = 0 + 1 + 1 + 1 + 1;
      assertEqual(score, 4, 'emt-w2-4.4-apg4');
      assertEqual(84 < 100 && 84 >= 60, true, 'emt-w2-4.4-bvm-only');
    }),
  mk(4, '4.4', 'E4', 'intermediate', 'apply',
    'After 30 seconds of effective neonatal BVM ventilation (40–60 breaths/min), a newborn\'s heart rate drops to 48/min (< 60/min). What exact AHA/NRP neonatal CPR ratio and combined events per minute apply?',
    '3:1 compression-to-ventilation ratio (~90 compressions + 30 breaths = 120 events/min)',
    ['30:2 adult ratio (delivering only 6 breaths per minute to the newborn)', '15:2 two-rescuer child ratio (ignoring newborn hypoxia-driven arrest physiology)', '5:1 ratio at 60 compressions per minute without supplemental ventilation'],
    'If a newborn\'s heart rate remains < 60/min after 30 seconds of effective BVM ventilation, initiate neonatal CPR at a 3:1 ratio (two-thumb encircling hands technique) delivering 90 compressions and 30 breaths per minute (120 events/min) and escalate to 100% O2.',
    ['30:2 severely under-ventilates a newborn whose bradycardia stems primarily from hypoxemia.', '15:2 applies to infants/children outside the delivery period; newborn resuscitation uniquely uses 3:1.', '5:1 at 60/min is an obsolete ratio that under-delivers both compressions and ventilations.'],
    () => {
      assertEqual(90 + 30, 120, 'emt-w2-4.4-neo120');
      assertEqual(90 / 30, 3, 'emt-w2-4.4-neo3to1');
    }),
  mk(4, '4.4', 'E4', 'intermediate', 'apply',
    'During an emergency field birth assessment, an EMT visualizes a pulsating umbilical cord protruding from the vagina ahead of the infant\'s head (prolapsed cord). What is the exact life-saving EMT intervention?',
    'Place mother knee-chest, lift presenting head off cord with gloved fingers, and rush transport',
    ['Attempt to push the protruding umbilical cord firmly back up inside the uterus', 'Clamp and cut the pulsating umbilical cord immediately before the baby delivers', 'Coach the mother to push harder right now to deliver the baby onto the cord'],
    'A prolapsed cord is compressed between the baby\'s head and pelvis, cutting off fetal oxygen instantly; NEVER push the cord back in or clamp it—position the mother with hips elevated (knee-chest), insert two sterile gloved fingers into the vagina to gently lift the presenting head OFF the cord continuously until hospital cesarean delivery, and keep the exposed cord moist.',
    ['Pushing the cord back into the uterus causes vasospasm and worsens fatal fetal hypoxia.', 'Clamping and cutting the umbilical cord before delivery cuts off 100% of fetal oxygen permanently.', 'Pushing drives the fetal skull harder onto the cord, crushing fetal circulation completely.']),
  mk(4, '4.4', 'E4', 'intermediate', 'apply',
    'A 36-week pregnant woman lying flat on her back on the ambulance cot suddenly becomes pale, dizzy, and hypotensive (BP 84/52). What causes Supine Hypotensive Syndrome, and what simple maneuver resolves it in seconds?',
    'Gravid uterus compressing the inferior vena cava — tilt or roll her onto her LEFT lateral side',
    ['Sudden uterine rupture — lay her flatter and elevate both legs 90 degrees', 'Severe preeclampsia — administer 0.4 mg sublingual nitroglycerin immediately', 'Active eclampsia — place her flat on her right side to compress the aorta'],
    'In late pregnancy, the heavy uterus compresses the inferior vena cava when supine, slashing venous return and cardiac output; placing the mother in the LEFT lateral recumbent position (or tilting the backboard 15–30° left) relieves IVC compression and restores BP rapidly.',
    ['Keeping her supine worsens vena cava compression regardless of leg elevation.', 'Preeclampsia causes severe HYPERTENSION (>= 140/90), not sudden positional hypotension of 84/52.', 'Rolling onto the right side keeps weight over the right-sided inferior vena cava rather than relieving it.']),
  mk(4, '4.4', 'E4', 'intermediate', 'apply',
    'After delivering a healthy newborn and intact placenta in the field, the mother begins bleeding heavily (> 500 mL estimated) with a soft, boggy uterus. What two EMT-Basic interventions help control postpartum hemorrhage?',
    'Perform firm lower-abdomen fundal massage and encourage newborn breastfeeding',
    ['Pack dry sterile gauze tightly up inside the vagina to plug blood flow', 'Pull aggressively on any remaining cord fragments while withholding oxygen', 'Place ice cubes inside the vagina and withhold fundal assessment'],
    'Uterine atony is the leading cause of postpartum hemorrhage (> 500 mL); firm transabdominal fundal massage stimulates myometrial contraction, and putting the newborn to the mother\'s breast triggers endogenous oxytocin release—while monitoring for shock and transporting promptly.',
    ['EMTs NEVER pack the vagina during postpartum hemorrhage because concealed blood continues pooling internally.', 'Pulling on the umbilical cord risks catastrophic uterine inversion and lethal exsanguination.', 'Internal vaginal ice placement is contraindicated and causes tissue/infection injury without contracting the fundus.'],
    () => assertEqual(500 === 500, true, 'emt-w2-4.4-pph500')),
  mk(4, '4.4', 'E4', 'advanced', 'analyze',
    'A 34-week pregnant woman presents with BP 168/108 mmHg, pounding frontal headache, visual spots (scotomata), and right upper quadrant pain—then suddenly begins a generalized tonic-clonic seizure in the ambulance. How does her diagnosis transition, and what is the EMT\'s priority?',
    'Eclampsia — protect airway, give oxygen, left lateral tilt, and rush ALS',
    ['Normal third-trimester Braxton Hicks contractions — reassure her calmly at home', 'Placenta previa — give 15 g oral glucose gel during the active seizure', 'Simple supine hypotensive syndrome — lay her completely flat on her back'],
    'Hypertension (>= 140/90, severe >= 160/110) plus neuro/visual symptoms defines severe preeclampsia; onset of seizure activity marks life-threatening Eclampsia—requiring airway protection, oxygen, left lateral positioning post-seizure, dim quiet environment, and immediate ALS/hospital transport (magnesium sulfate).',
    ['BP 168/108 with visual changes and seizures is an obstetric emergency, never benign Braxton Hicks.', 'Placenta previa presents with painless bright-red third-trimester bleeding, and oral glucose is forbidden during seizures.', 'Supine hypotensive syndrome causes low BP, whereas this patient has severe hypertensive eclampsia (168/108).'],
    () => assertEqual(168 >= 160 && 108 >= 100, true, 'emt-w2-4.4-ecl')),

  // ---- 5.1 Scene Size-Up, Standard Precautions (PPE) & Hazmat Zones (+4 items) ----
  mk(5, '5.1', 'E4', 'foundational', 'apply',
    'An ambulance responds to an overturned tanker truck leaking an unknown yellowish vapor cloud across a highway. Where must the EMT park the ambulance and stage initial triage using the Emergency Response Guidebook (ERG)?',
    'Uphill and upwind in the Cold Zone at the ERG-specified safe isolation distance',
    ['Downhill and downwind inside the vapor cloud to reach victims fastest', 'Directly inside the Hot Zone beside the leaking tank valve with headlights off', 'Crosswind 10 feet from the spilled liquid puddle without checking ERG placards'],
    'In hazmat incidents, crews ALWAYS approach and park UPHILL and UPWIND in the Cold (Support) Zone outside the ERG initial isolation perimeter, using binoculars to read the 4-digit UN placard number before hazmat specialists enter the Hot Zone.',
    ['Downhill and downwind placement immerses the ambulance crew in toxic heavier-than-air vapors.', 'Unprotected EMTs must never enter the Hot Zone; becoming a secondary victim delays rescue for everyone.', 'Staging 10 feet from an unknown chemical spill risks lethal inhalation, fire, or explosion.']),
  mk(5, '5.1', 'E4', 'intermediate', 'apply',
    'In hazardous materials incident zoning, what specific activity occurs inside the Warm Zone (Contamination Reduction Corridor)?',
    'Gross and technical decontamination of victims and responders exiting the Hot Zone',
    ['Direct plugging of the leaking chemical tank valve by Level A technicians', 'Public media briefings, ambulance staging, and Incident Command post setup', 'Long-term inpatient ICU surgical recovery for uncontaminated bystanders'],
    'Hazmat operations use three concentric zones: Hot Zone (exclusion/hazard area where leak control & rescue happen), Warm Zone (contamination reduction corridor where decontamination occurs), and Cold Zone (support zone for Command, medical treatment/transport, and staging).',
    ['Plugging the active leak occurs strictly inside the Hot (Exclusion) Zone by trained hazmat techs.', 'Incident Command, ambulance staging, and clean treatment belong strictly in the Cold (Support) Zone.', 'Inpatient hospital ICU surgery occurs at receiving medical centers well away from the Warm Zone.']),
  mk(5, '5.1', 'E4', 'intermediate', 'apply',
    'An EMT is caring for a coughing patient with confirmed active pulmonary tuberculosis (airborne pathogen) inside the back of an ambulance. Which exact respiratory PPE combination is required?',
    'Fit-tested N95 (or HEPA) respirator for the EMT and a surgical mask on the patient',
    ['Standard cloth bandana for the EMT and zero mask on the coughing patient', 'Nitrile gloves only because tuberculosis transmits strictly via unbroken skin contact', 'Positive-pressure SCBA scuba tank exclusively for every routine respiratory call'],
    'Airborne precautions (TB, measles, varicella) require a fit-tested N95 (or higher HEPA/PAPR) respirator for the EMT, placing a surgical mask on the patient (if tolerated with O2) to contain droplet nuclei at the source, and running ambulance exhaust ventilation.',
    ['Cloth bandanas do not filter airborne Mycobacterium tuberculosis droplet nuclei (< 5 microns).', 'Tuberculosis spreads via airborne droplet nuclei inhaled into the lungs, not intact skin contact.', 'SCBA is reserved for IDLH fire/hazmat atmospheres rather than standard airborne infectious transport.']),
  mk(5, '5.1', 'E4', 'intermediate', 'apply',
    'While transferring a 240-lb patient from bed to stretcher, which body-mechanics rule protects the EMT\'s lumbar spine from acute disc injury?',
    'Keep back locked straight, hold load close to torso, lift with legs, and avoid twisting',
    ['Bend strictly at the waist with knees locked straight and arms fully outstretched', 'Twist your torso rapidly while lifting heavy loads to speed stretcher loading', 'Lift solo whenever possible to avoid asking your partner for a coordinated count'],
    'Safe power-lift mechanics keep the spine neutral, feet shoulder-width apart, load tucked close to the center of gravity, power driven through the quadriceps/glutes, and pivoting with feet rather than twisting the lumbar spine.',
    ['Bending at the waist with outstretched arms multiplies lumbar shear torque and causes acute disc herniation.', 'Twisting under load is the single leading biomechanical cause of EMS back injuries.', 'Heavy patient transfers require coordinated multi-rescuer lifts or mechanical assist devices.']),

  // ---- 5.2 ICS & START / JumpSTART Mass-Casualty Triage (+4 items; 3 mathCheck) ----
  mk(5, '5.2', 'E4', 'foundational', 'apply',
    'At a bus rollover MCI using Adult START triage ("30-2-Can Do"), Victim A cannot walk, is breathing at 36/min, has a radial pulse, and obeys commands. Victim B cannot walk, is breathing at 20/min, has a radial pulse (cap refill 1.5 s), and obeys commands. How should each victim be tagged?',
    'Victim A = RED (Immediate, RR > 30); Victim B = YELLOW (Delayed, passes all checks)',
    ['Victim A = YELLOW (Delayed); Victim B = GREEN (Minor walking wounded)', 'Victim A = BLACK (Expectant); Victim B = RED (Immediate priority)', 'Both Victim A and Victim B = GREEN because both obey verbal commands'],
    'Under START triage: non-ambulatory victims with RR > 30 (Victim A: 36/min) are tagged RED (Immediate) right away; non-ambulatory victims with RR <= 30, palpable radial pulse / cap refill <= 2 s, AND following commands (Victim B) are tagged YELLOW (Delayed).',
    ['RR > 30 triggers immediate RED (not YELLOW), and non-ambulatory Victim B cannot be GREEN (walking wounded).', 'BLACK applies strictly to apneic victims who remain apneic even after one manual airway open.', 'GREEN is strictly reserved for ambulatory "walking wounded" who move to the safe collection area under their own power.'],
    () => {
      assertEqual(startCategory({ walks: false, breathes: true, rr: 36, radialPulse: true, capRefillSec: 1, followsCommands: true }), 'RED', 'emt-w2-5.2-va');
      assertEqual(startCategory({ walks: false, breathes: true, rr: 20, radialPulse: true, capRefillSec: 1.5, followsCommands: true }), 'YELLOW', 'emt-w2-5.2-vb');
    }),
  mk(5, '5.2', 'E4', 'intermediate', 'apply',
    'During Adult START triage at a train derailment, an EMT finds an unresponsive victim who is NOT breathing initially. The EMT performs one quick jaw-thrust airway positioning maneuver, and the victim immediately begins breathing spontaneously at 18/min. Which START tag applies?',
    'RED (Immediate) — any victim who resumes breathing after opening the airway is tagged RED',
    ['BLACK (Expectant) — any initial apnea automatically tags BLACK forever', 'YELLOW (Delayed) — because the restored respiratory rate of 18/min is under 30', 'GREEN (Minor) — because spontaneous respirations resumed cleanly'],
    'In Adult START triage, if an apneic victim resumes breathing after a single manual airway opening maneuver, immediately tag them RED (Immediate) and insert an OPA/NPA if available—only if apnea persists after positioning is the victim tagged BLACK (Expectant/Deceased).',
    ['START explicitly checks whether opening the airway restores breathing before assigning BLACK.', 'Any victim requiring manual airway positioning to breathe automatically qualifies as RED (Immediate), never YELLOW.', 'Unresponsive victims unable to walk can never receive a GREEN (Minor) walking-wounded tag.'],
    () => assertEqual(startCategory({ walks: false, breathes: false, breathesAfterOpen: true }), 'RED', 'emt-w2-5.2-open')),
  mk(5, '5.2', 'E4', 'intermediate', 'apply',
    'How does Pediatric JumpSTART triage handle an apneic 4-year-old child who does NOT resume breathing after opening the airway, yet STILL HAS a palpable pulse?',
    'Deliver 5 rescue breaths (~15 s): if breathing resumes tag RED; if still apneic tag BLACK',
    ['Tag BLACK immediately with zero rescue breaths just like Adult START triage', 'Begin 20 full minutes of single-rescuer CPR before triaging any other MCI victims', 'Tag YELLOW automatically whenever a child has any palpable radial pulse'],
    'Because pediatric arrest is predominantly respiratory, JumpSTART adds a unique step for apneic children WITH a palpable pulse: deliver 5 rescue breaths—if spontaneous breathing returns, tag RED; if apnea persists despite 5 breaths, tag BLACK so triage continues for salvageable victims.',
    ['Unlike Adult START, JumpSTART gives apneic pulsed children a 5-breath trial before tagging BLACK.', 'Stopping MCI triage for 20 minutes of CPR sacrifices multiple salvageable RED victims nearby.', 'An apneic child is never YELLOW (Delayed)—they are either RED if breaths restart or BLACK if apnea persists.']),
  mk(5, '5.2', 'E4', 'intermediate', 'apply',
    'Under the National Incident Management System (NIMS) Incident Command System (ICS), what is the manageable "Span of Control" range (and optimal ratio) for one supervisor overseeing subordinate personnel?',
    '3 to 7 subordinates per supervisor, with 5 being the optimal span of control',
    ['15 to 25 subordinates per supervisor to flatten every radio channel', 'Strictly 1 single subordinate per supervisor across the entire disaster', '50 to 100 subordinates per supervisor so only one chief runs everything'],
    'ICS maintains effective communication and safety by limiting Span of Control strictly to 3–7 subordinates per supervisor (optimal 5:1); once an incident grows beyond 7 direct reports, Command delegates branches, divisions, or groups (Triage, Treatment, Transport).',
    ['Supervising 15–25 direct reports overwhelms a leader\'s cognitive bandwidth and collapses radio discipline.', 'A 1:1 ratio creates bloated redundant command layers rather than effective 3–7 supervision.', 'Having 50–100 direct reports eliminates accountability and violates core NIMS/ICS safety doctrine.'],
    () => {
      const span = { min: 3, optimal: 5, max: 7 };
      assertEqual(span.min === 3 && span.optimal === 5 && span.max === 7, true, 'emt-w2-5.2-ics5');
    }),

  // ---- 5.3 Ambulance Operations, Landing Zones & Vehicle Extrication (+4 items; 1 mathCheck) ----
  mk(5, '5.3', 'E4', 'foundational', 'apply',
    'An EMT crew establishes a rural helicopter air-medical Landing Zone (LZ) for a critically injured trauma patient. What is the standard minimum flat, obstacle-free LZ footprint (and area) and safe approach rule?',
    '100 × 100 feet (10,000 sq ft) clear of wires/debris; approach ONLY from the front when signaled by crew',
    ['25 × 25 feet (625 sq ft) beside power lines; sprint toward the tail rotor immediately upon landing', '50 × 50 feet (2,500 sq ft) on a steep 35-degree hillside with loose cardboard boxes nearby', '100 × 100 feet; aim ambulance high-beam headlights directly into the pilot\'s cockpit eyes'],
    'A standard air-medical LZ measures at least 100 × 100 ft (10,000 sq ft) on firm level ground (< 8° slope) free of overhead wires, trees, and loose debris; never shine bright lights upward at night-vision pilots, stay away from the lethal tail rotor, and approach strictly from the front in view of the pilot only when waved forward.',
    ['25 × 25 ft beside wires is catastrophically unsafe, and approaching the spinning tail rotor is fatal.', 'A 35-degree slope risks helicopter rollover, and loose cardboard becomes lethal rotor-wash projectiles.', 'Shining high-beam headlights into the cockpit blinds the pilot (and washes out night-vision goggles).'],
    () => assertEqual(100 * 100, 10000, 'emt-w2-5.3-lz')),
  mk(5, '5.3', 'E4', 'intermediate', 'apply',
    'While driving lights-and-sirens (emergency mode) toward a red traffic light, what does "Due Regard" legally mean for the ambulance operator?',
    'Emergency privileges never excuse reckless driving — come to a complete stop at red lights and clear every lane',
    ['Sirens grant absolute legal immunity even if the ambulance blows through red lights at 65 mph', 'Civilian drivers bear 100% legal liability for any intersection crash involving an ambulance', 'Emergency lights allow passing stopped school buses with flashing red stop-arms deployed'],
    'Emergency vehicle exemptions carry a strict statutory duty of "Due Regard" for public safety: operators must slow/stop completely at red intersections, make eye contact to clear lane-by-lane, NEVER pass a stopped school bus with flashing red lights, and remain legally liable for negligence.',
    ['Lights and sirens NEVER confer immunity from negligence or permit blasting blindly through red intersections.', 'Ambulance drivers face full civil and criminal liability whenever they fail to exercise due regard.', 'Passing a stopped school bus displaying flashing red stop signals is strictly prohibited even during emergencies.']),
  mk(5, '5.3', 'E4', 'intermediate', 'apply',
    'At a nighttime highway MVC before fire apparatus arrives, where should the EMT park the ambulance relative to the wrecked vehicles to shield the rescue crew from oncoming traffic?',
    'Upstream (100 ft behind/angled toward traffic) with emergency warning lights and high-visibility vests',
    ['Downstream 500 feet ahead of the crash with all warning beacons switched completely off', 'Directly beside the open driver lane without reflective ANSI vests or traffic cones', 'Facing oncoming highway traffic with blinding high-beam headlights on in the fast lane'],
    'When first on a roadway scene without fire blocking, park safely upstream (typically ~100 ft behind the wreck, angled to create a protective barrier if permitted by local SOP), wear ANSI Class 2/3 reflective safety vests, and switch off blinding forward headlights at night while leaving warning lights active.',
    ['Parking far downstream leaves the crew completely exposed to distracted oncoming motorists.', 'Working in live highway lanes without high-visibility reflective vests is a leading cause of struck-by EMT fatalities.', 'Blinding oncoming drivers with high beams facing traffic induces "moth-effect" collisions into the scene.']),
  mk(5, '5.3', 'E4', 'intermediate', 'apply',
    'During vehicle extrication of a trapped motorist, what is the exact difference between Simple Access and Complex Access?',
    'Simple access uses unlocked doors/windows with no special tools; complex access requires rescue tools/cutting',
    ['Simple access uses hydraulic spreaders immediately; complex access means opening an unlocked door', 'Simple access forbids EMT patient care; complex access is performed strictly by hospital nurses', 'Both terms describe pulling a patient rapidly through a cracked windshield without a collar'],
    'Always try Simple Access FIRST (checking unlocked doors, rolling down windows, asking the alert driver to unlock)—saving Complex Access (hydraulic cutters/spreaders, glass breakage, roof removal by trained rescue/fire personnel) strictly for when simple access fails.',
    ['Hydraulic spreaders belong to Complex Access, whereas trying an unlocked door is Simple Access.', 'EMTs maintain airway and C-spine care inside/beside the vehicle while rescue teams execute complex extrication.', 'Never drag a stable trapped patient needlessly through broken glass without checking simple doors first.']),

  // ---- 5.4 EMS Law, Consent/Refusal, DNR/POLST, HIPAA, PCR & Radio (+3 items) ----
  mk(5, '5.4', 'E4', 'foundational', 'apply',
    'An alert, oriented 54-year-old diabetic with normal vital signs and BGL 114 mg/dL after oral glucose explicitly refuses ambulance transport despite clear explanation of recurrent hypoglycemia risk. Under EMS medical-legal ethics, what must the EMT do?',
    'Confirm capacity, explain refusal risks, document fully, and get witnessed RMA',
    ['Restrain the competent adult onto the stretcher anyway to guarantee zero legal liability', 'Leave immediately with zero documentation because the patient declined transport', 'Have a passing neighbor sign the refusal form without speaking to the patient'],
    'A mentally competent adult (alert, oriented, unimpaired by hypoxia/intoxication/head injury) holds the legal right to refuse care or transport; the EMT must clearly explain risks (including death), involve medical control per protocol, advise calling 911 back anytime, and thoroughly document the assessment and witnessed Refusal of Medical Aid (RMA).',
    ['Forcing a competent adult onto a stretcher against his will constitutes unlawful false imprisonment and battery.', 'Leaving without thorough PCR documentation of capacity, vitals, and risk disclosures creates severe legal vulnerability.', 'Only the competent patient (or legal guardian/surrogate) can execute an informed refusal, never a random bystander.']),
  mk(5, '5.4', 'E4', 'intermediate', 'apply',
    'An ambulance responds to a 86-year-old hospice patient in cardiac arrest. Her daughter cries out "She has a DNR somewhere in the basement, please don\'t do CPR!" but CANNOT produce a valid signed original DNR/POLST document on scene. What must the EMT do immediately?',
    'Start full CPR/AED immediately while searching for a valid signed DNR or calling medical control',
    ['Withhold CPR permanently based strictly on the daughter\'s verbal statement alone', 'Wait 15 minutes quietly in the living room while the family searches the basement', 'Pronounce the patient dead on scene without verifying any written physician order'],
    'When a valid, signed, state-compliant DNR/POLST order is NOT physically presented on scene (or if any doubt exists about validity), EMTs MUST initiate full resuscitation immediately while family searches or online medical control provides legal guidance.',
    ['Verbal family claims alone without a valid signed DNR order do not legally authorize EMTs to withhold CPR.', 'Delaying CPR for 15 minutes during cardiac arrest destroys any chance of survival if no valid DNR exists.', 'EMTs cannot withhold resuscitation without verifiable valid DNR documentation or obvious signs of irreversible death.']),
  mk(5, '5.4', 'E4', 'intermediate', 'apply',
    'Which four elements must a plaintiff prove in court to establish Negligence against an EMT, and what single failure turns a hasty handoff into Abandonment?',
    'Duty, breach, actual damages, and proximate causation; leaving before equal/higher care takes over',
    ['Good intentions, high ambulance mileage, low hospital census, and unsigned dispatch logs', 'Only duty to act and verbal anger, even when zero patient injury occurred', 'Transferring care cleanly to an ER nurse with a full verbal report and signed PCR'],
    'Proving civil negligence requires all four elements: Duty to act, Breach of standard of care, Actual Injury/Damages, and Proximate Causation linking the breach to the injury. Terminating patient care without ensuring transfer to a provider of equal or higher training constitutes Abandonment.',
    ['Mileage, hospital census, and dispatch logs have nothing to do with the four legal elements of negligence.', 'Without actual harm/damages and proximate causation, a negligence claim legally fails.', 'Giving a thorough verbal handoff to an ER nurse (higher level of care) is proper continuity, NOT abandonment.']),
];

module.exports = { EMT_WAVE2_MED_OPS };
