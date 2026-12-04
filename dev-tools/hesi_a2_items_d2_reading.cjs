#!/usr/bin/env node
'use strict';

// HESI A2 — Domain 2: Reading Comprehension (60 original items: HESI2.1=15, HESI2.2=15, HESI2.3=15, HESI2.4=15)
// Original health-science passages, clinical briefs, and patient-education excerpts.

function mk(topicId, difficulty, prompt, answer, distractors, rationale, wrongReasons) {
  return {
    unit: 2,
    topicId,
    practiceId: 'HESI-P2',
    difficulty,
    cognitiveProcess: difficulty === 'foundational' ? 'comprehend' : 'analyze',
    prompt,
    answer,
    distractors,
    rationale,
    wrongReasons,
  };
}

const HESI_ITEMS_D2 = [
  // =========================================================================
  // HESI2.1 Main Idea, Topic Sentence & Concise Summary (15)
  // =========================================================================
  mk('HESI2.1', 'foundational',
    'Passage: *"Circadian lighting systems in intensive care units dim blue-wavelength light after 2100 and restore warm morning illumination at 0630. Clinical trials show that aligning ward lighting with natural melatonin cycles lengthens restorative REM sleep, lowers nocturnal delirium scores, and shortens average ICU stay by 1.2 days."* What is the main idea of this passage?',
    'Synchronizing ICU lighting with circadian rhythms improves sleep and reduces delirium.',
    [
      'Blue-wavelength bulbs must be dimmed strictly at 2100 every evening in hospitals.',
      'Melatonin supplements completely eliminate intensive care unit delirium in all adults.',
      'Average intensive care stays always last fewer than two days under warm bulbs.',
    ],
    'The passage unites the lighting intervention with its three overarching clinical outcomes—better REM sleep, reduced nocturnal delirium, and shorter ICU length of stay.',
    [
      'the 2100 dimming schedule is a single supporting operational detail rather than the central thesis.',
      'the passage discusses environmental light timing rather than exogenous oral melatonin pills or 100% elimination.',
      'shortening stays *by* 1.2 days does not mean total ICU stay is under two days.',
    ]),

  mk('HESI2.1', 'foundational',
    'Passage: *"Although dysphagia diets thicken liquids to slow pharyngeal transit and prevent silent aspiration, many older adults dislike the texture of nectar- or honey-thickened beverages. Consequently, unmonitored patients on thickened-liquid orders frequently drink less than half their daily fluid target, placing them at high risk for hypernatremic dehydration and urinary tract infections."* Which sentence best summarizes the passage?',
    'Thickened liquids reduce aspiration risk yet require hydration monitoring due to low palatability.',
    [
      'Speech pathologists should abolish thickened-liquid diets across geriatric nursing homes.',
      'Urinary tract infections are the leading cause of swallowing disorders in older adults.',
      'Honey-thickened beverages hydrate elderly patients twice as fast as thin tap water.',
    ],
    'An objective summary balances both halves of the passage: why thickened liquids are prescribed (preventing aspiration) and the unintended risk caused by poor palatability (dehydration/UTIs).',
    [
      'the author highlights a monitoring need rather than calling to abolish dysphagia diets.',
      'this reverses cause and effect—reduced fluid intake from thickened diets predisposes to UTIs, not dysphagia.',
      'the text explicitly states patients drink *less* because they dislike thickened textures.',
    ]),

  mk('HESI2.1', 'moderate',
    'Passage: *"Preoperative carbohydrate loading—giving non-diabetic surgical patients a clear maltodextrin drink two hours before anesthesia—replaces traditional midnight fasting in Enhanced Recovery After Surgery (ERAS) pathways. Rather than increasing gastric residual volume, clear complex carbohydrates empty rapidly from the stomach while blunting postoperative insulin resistance, muscle catabolism, and patient thirst."* What is the best title for this passage?',
    'Metabolic Benefits of Clear Preoperative Carbohydrate Loading in ERAS',
    [
      'Managing Severe Diabetic Ketoacidosis During Emergency Surgery',
      'Why Midnight Fasting Remains Mandatory for Every Elective Procedure',
      'Calculating Gastric Residual Volumes in Mechanically Ventilated Infants',
    ],
    'The passage centers on how ERAS clear carbohydrate drinks replace prolonged midnight fasting in non-diabetic surgical patients and attenuate postoperative metabolic stress.',
    [
      'the excerpt explicitly specifies *non-diabetic* elective surgical patients rather than DKA crises.',
      'the passage contrasts modern ERAS loading *against* traditional midnight fasting.',
      'mechanically ventilated infants are never mentioned in the passage.',
    ]),

  mk('HESI2.1', 'moderate',
    'Passage: *"Subcutaneous insulin rotation across abdominal quadrants prevents lipohypertrophy—rubbery subdermal fat nodules triggered by repeated growth-factor stimulation at a single injection spot. Injecting insulin into lipohypertrophic tissue produces erratic, delayed absorption that swings blood glucose unpredictably between post-meal hyperglycemia and nocturnal hypoglycemia."* What is the implied main idea?',
    'Rotating subcutaneous injection sites preserves predictable insulin absorption and glycemic stability.',
    [
      'Abdominal fat nodules require immediate surgical excision under general anesthesia.',
      'Subcutaneous insulin should be replaced by intravenous infusions for home care.',
      'Nocturnal hypoglycemia occurs only when patients skip evening snacks intentionally.',
    ],
    'Synthesizing both sentences shows why site rotation matters clinically: avoiding lipohypertrophy prevents erratic insulin absorption and dangerous glycemic swings.',
    [
      'surgical excision of lipohypertrophy is never mentioned or implied.',
      'home insulin therapy remains subcutaneous when sites are rotated properly.',
      'the passage attributes erratic nocturnal hypoglycemia here to uneven absorption from scarred tissue.',
    ]),

  mk('HESI2.1', 'foundational',
    'Passage: *"Pulse oximetry estimates arterial hemoglobin saturation by measuring red and infrared light absorption across a capillary bed. However, carboxyhemoglobin from carbon monoxide inhalation absorbs red light almost identically to oxyhemoglobin, causing standard two-wavelength pulse oximeters to display reassuringly normal 98% readings even during severe tissue hypoxia."* Which point is central to the passage?',
    'Standard pulse oximeters falsely overestimate oxygenation during carbon monoxide poisoning.',
    [
      'Infrared light wavelengths damage fingernail beds during continuous bedside monitoring.',
      'Carbon monoxide inhalation is harmless whenever a pulse oximeter reads 98%.',
      'Capillary beds absorb zero red light when arterial hemoglobin is fully saturated.',
    ],
    'The first sentence introduces how pulse oximetry works so the second sentence can establish the core clinical takeaway: carboxyhemoglobin fools two-wavelength sensors into false-normal readings.',
    [
      'optical pulse oximetry sensors are non-invasive and do not injure nail beds.',
      'this contradicts the warning that a 98% display masks severe tissue hypoxia in CO exposure.',
      'oxyhemoglobin and carboxyhemoglobin both absorb specific proportions of red/infrared light.',
    ]),

  mk('HESI2.1', 'moderate',
    'Passage: *"Hearing loss in older adults is frequently misdiagnosed during brief clinic visits as early cognitive decline because patients answer off-topic when spoken to softly from behind. Simple cerumen impaction removal or pocket voice amplifiers often restore fluent conversation within minutes, sparing families premature dementia workups."* Which summary best captures the passage?',
    'Untreated auditory deficits in seniors can mimic cognitive impairment until hearing barriers are corrected.',
    [
      'Cerumen impaction is the primary biological cause of Alzheimer disease in older adults.',
      'Clinicians should speak softly from behind patients to screen for early memory loss.',
      'Pocket voice amplifiers permanently cure sensorineural auditory nerve degeneration.',
    ],
    'The excerpt links missed auditory barriers (`hearing loss / cerumen`) to false impressions of cognitive decline and shows how simple hearing interventions clarify mental status.',
    [
      'earwax causes conductive hearing loss that *mimics* confusion, never Alzheimer pathology.',
      'speaking from behind creates the miscommunication pitfall rather than a valid cognitive test.',
      'amplifiers aid communication rather than regenerating damaged auditory nerves.',
    ]),

  mk('HESI2.1', 'moderate',
    'Passage: *"Kangaroo care—placing a diaper-clad preterm infant upright skin-to-skin against a parent\'s bare chest—stabilizes neonatal thermoregulation as effectively as an incubator for stable infants. Beyond warmth, maternal-infant skin contact regularizes periodic breathing, blunts heel-lance pain cortisol spikes, and accelerates exclusive breastfeeding."* Which statement functions as the umbrella main idea?',
    'Kangaroo care provides thermal, respiratory, analgesic, and feeding benefits for preterms.',
    [
      'Preterm infants never require mechanical incubators at any gestational age.',
      'Heel-lance blood draws should be discontinued in neonatal intensive care units.',
      'Kangaroo care benefits preterm neonates solely by keeping skin temperatures warm.',
    ],
    'The umbrella thesis covers *both* thermoregulation (Sentence 1) and the physiologic/feeding advantages (`breathing, pain blunting, breastfeeding`) detailed in Sentence 2.',
    [
      'the passage limits incubator equivalence strictly to *stable* preterm infants.',
      'kangaroo care blunts pain responses *during* necessary heel-lance draws rather than replacing lab testing.',
      'saying *"solely warmth"* ignores Sentence 2, which opens with *"Beyond warmth..."*.',
    ]),

  mk('HESI2.1', 'challenging',
    'Passage: *"Antimicrobial stewardship programs do more than restrict broad-spectrum carbapenems; they pair rapid multiplex PCR diagnostics with automatic 48-hour culture timeouts and IV-to-oral conversion triggers. When clinicians de-escalate empiric therapy to narrow-spectrum oral agents as soon as susceptibilities return, hospitals simultaneously curb Clostridioides difficile colitis, shorten line-related bloodstream exposure, and preserve last-line antibiotics."* Which option best states the main idea?',
    'Coordinated diagnostic and de-escalation workflows protect patients while preserving antibiotic efficacy.',
    [
      'Hospitals must ban intravenous carbapenems across all intensive care admissions.',
      'Multiplex PCR tests eliminate the need to collect bacterial susceptibility cultures.',
      'Oral antibiotics are always more potent than intravenous formulations in septic shock.',
    ],
    'All details—PCR, 48-hour culture review, de-escalation, and IV-to-PO conversion—support how structured stewardship reduces patient complications (`C. diff`, line infections) and resistance.',
    [
      'stewardship *optimizes and de-escalates* empiric broad-spectrum therapy rather than banning life-saving drugs.',
      'the text explicitly relies on returning *susceptibilities* at 48 hours alongside rapid PCR.',
      'IV-to-oral conversion applies once clinically appropriate and susceptibilities confirm narrow coverage.',
    ]),

  mk('HESI2.1', 'foundational',
    'Passage: *"Teach-back communication asks patients to explain discharge instructions in their own words—for example, \'Just to make sure I explained this clearly, how will you take your diuretic tomorrow morning?\' Framing teach-back as a check on the clinician\'s clarity rather than a quiz on the patient\'s intelligence uncovers dosing misunderstandings without causing embarrassment."* What is the topic of this passage?',
    'Non-judgmental teach-back verification of patient discharge comprehension',
    [
      'Pharmacological mechanisms of loop diuretics in congestive heart failure',
      'Standardized intelligence testing prior to hospital discharge planning',
      'Disciplinary documentation for patients who forget morning medications',
    ],
    'Every clause explains what **teach-back communication** is, how clinicians phrase it non-judgmentally, and why it catches misunderstandings safely.',
    [
      'the morning diuretic appears solely as a brief quoted example of a teach-back prompt.',
      'the passage explicitly contrasts teach-back *against* quizzing intelligence.',
      'teach-back places responsibility for clear explanation on the clinician, not punitive charting.',
    ]),

  mk('HESI2.1', 'moderate',
    'Passage: *"Compression stockings apply graduated external pressure—highest at the ankle and progressively lighter up the calf—to narrow distended superficial veins and accelerate venous blood velocity toward the heart. However, applying tight compression hosiery onto a limb with severe peripheral arterial disease (ankle-brachial index below 0.5) can dangerously occlude already compromised arterial inflow and precipitate tissue ischemia."* Which sentence best summarizes the passage?',
    'Graduated compression aids venous return but is contraindicated in severe arterial insufficiency.',
    [
      'Graduated stockings exert tighter pressure at the thigh than at the ankle.',
      'Peripheral arterial disease is treated primarily with high-pressure elastic stockings.',
      'Venous blood velocity slows down whenever superficial leg veins are narrowed.',
    ],
    'A balanced summary captures both the physiological benefit (ankle-to-calf graduated venous return) and the critical arterial contraindication (`ABI < 0.5` ischemia risk).',
    [
      'the text specifies pressure is *highest at the ankle* and lighter proximally.',
      'severe PAD (`ABI < 0.5`) is presented as a dangerous *contraindication* to compression.',
      'narrowing distended veins *accelerates* venous return velocity.',
    ]),

  mk('HESI2.1', 'foundational',
    'Passage: *"Sharps injuries among student nurses occur most frequently not during the injection itself, but in the seconds afterward when learners attempt two-handed needle recapping or carry uncapped syringes across a room to a distant disposal bin. Engaging the built-in single-handed safety sheath immediately at the bedside and bringing a portable sharps container within arm\'s reach eliminate the vast majority of percutaneous exposures."* What is the main idea?',
    'Immediate single-handed safety activation and bedside sharps bins prevent most post-injection needlesticks.',
    [
      'Student nurses should avoid administering parenteral injections until after graduation.',
      'Two-handed needle recapping is safe whenever performed slowly beside a hallway bin.',
      'Percutaneous injuries happen almost exclusively before removing the sterile needle cap.',
    ],
    'The passage identifies the peak risk window (post-injection recapping/walking) and pairs it with the two engineering/workflow controls that prevent percutaneous exposure.',
    [
      'safe engineering habits—not excluding students from clinical practice—address the risk.',
      'two-handed recapping and walking with exposed sharps are explicitly named as primary hazards.',
      'the opening sentence states injuries occur *after* the injection rather than before uncapping.',
    ]),

  mk('HESI2.1', 'moderate',
    'Passage: *"White-coat hypertension—elevated clinic blood pressure above 140/90 mmHg paired with normal readings below 130/80 mmHg on 24-hour ambulatory home monitoring—reflects sympathetic adrenaline surges triggered by clinical environments. Starting aggressive antihypertensive polypharmacy on a single anxious triage reading without home confirmation risks orthostatic hypotension and syncopal falls at home."* What central message does the author convey?',
    'Out-of-office blood pressure confirmation prevents overtreatment of anxiety-driven clinic elevations.',
    [
      'Elevated triage blood pressures never warrant follow-up monitoring in primary care.',
      'Sympathetic adrenaline surges permanently harden systemic arteries within minutes.',
      'Antihypertensive polypharmacy eliminates orthostatic dizziness in older adults.',
    ],
    'Defining white-coat hypertension leads directly to the clinical caution: confirm office spikes with ambulatory/home monitoring before prescribing multi-drug therapy that could cause falls.',
    [
      'ambulatory/home confirmation *is* follow-up monitoring rather than ignoring high readings.',
      'the excerpt describes transient situational sympathetic surges in clinic settings.',
      'overtreating white-coat elevations *causes* orthostatic hypotension and falls.',
    ]),

  mk('HESI2.1', 'moderate',
    'Passage: *"Hospital alarm fatigue develops when cardiac monitors, infusion pumps, and bed exits generate hundreds of non-actionable false chimes per shift, desensitizing staff to true life-threatening arrhythmias. Customizing patient-specific SpO2 and heart-rate thresholds, replacing dried ECG electrodes daily, and silencing duplicate technical alerts cut nuisance alarms by over 50% without delaying code response."* Which title fits best?',
    'Curbing Clinical Alarm Fatigue Through Customized Thresholds and Electrode Care',
    [
      'Disabling All Bedside Cardiac Monitors During Quiet Overnight Hours',
      'Why Infusion Pumps Fail More Frequently Than Hospital Bed-Exit Sensors',
      'Training Families to Reset Intensive Care Ventilator Alarms Independently',
    ],
    'The passage explains alarm fatigue and presents targeted clinical interventions (individualized limits, fresh ECG leads, duplicate suppression) that preserve true emergency responsiveness.',
    [
      'interventions target *nuisance* false chimes while protecting life-threatening arrhythmia response.',
      'the text never compares hardware failure rates between pumps and bed sensors.',
      'patients\' families are never instructed to silence clinical alarms.',
    ]),

  mk('HESI2.1', 'challenging',
    'Passage: *"Iron-deficiency anemia remains prevalent in toddlers who consume more than 24 ounces of cow\'s milk daily. Cow\'s milk not only contains minimal bioavailable iron, but its high calcium and casein content actively inhibits non-heme iron absorption from solid foods, while occult microscopic intestinal blood loss further depletes iron stores."* What overarching conclusion unifies all sentences?',
    'Excessive toddler cow\'s milk intake promotes iron-deficiency anemia through three distinct mechanisms.',
    [
      'Toddlers must avoid all dairy calcium sources until elementary school.',
      'Casein protein boosts iron absorption when paired with fortified breakfast cereals.',
      'Microscopic intestinal bleeding is the sole cause of anemia in two-year-olds.',
    ],
    'Sentence 1 states the clinical link (`> 24 oz/day` cow\'s milk -> toddler iron-deficiency anemia) and Sentence 2 details the three mechanisms (low iron content, blocked absorption, occult blood loss).',
    [
      'moderation (`<= 16–24 oz/day`), not total dairy elimination until school age, is indicated.',
      'calcium and casein *inhibit* rather than boost non-heme iron absorption.',
      'occult blood loss is listed as one of *three* additive mechanisms, not the sole cause.',
    ]),

  mk('HESI2.1', 'foundational',
    'Passage: *"Incentive spirometry trains postoperative thoracoabdominal patients to take slow, sustained maximal inspirations rather than rapid shallow puffs. Holding a deep breath for three to five seconds re-expands collapsed dependent alveoli through collateral pores, preventing postoperative atelectasis and secondary pneumonia."* Which statement best captures the main idea?',
    'Slow, sustained incentive spirometry breaths re-expand alveoli to prevent postoperative atelectasis.',
    [
      'Postoperative patients should exhale forcefully into an incentive spirometer ten times per minute.',
      'Rapid shallow breathing clears dependent lung secretions better than deep inspiration.',
      'Bacterial pneumonia is an unavoidable complication after abdominal surgery.',
    ],
    'The passage contrasts proper technique (slow maximal **inspiration** + `3–5s` breath-hold) against shallow breathing and links it to alveolar recruitment and atelectasis prevention.',
    [
      'incentive spirometry uses slow **inhalation** (inspiration), not forceful exhalation (which is peak-flow testing!).',
      'the passage explicitly rejects rapid shallow puffs.',
      'atelectasis and secondary pneumonia are described as *preventable* via alveolar expansion.',
    ]),

  // =========================================================================
  // HESI2.2 Supporting Details, Sequence & Fact vs. Opinion (15)
  // =========================================================================
  mk('HESI2.2', 'foundational',
    'Passage: *"Before inserting an indwelling urinary catheter, verify the provider order and confirm two patient identifiers. Only after performing hand hygiene and positioning the patient should the clinician open the outer sterile kit flap away from the body, don sterile gloves, and cleanse the urethral meatus."* According to the passage, which action occurs **immediately before** donning sterile gloves?',
    'Opening the outer sterile kit flap away from the body',
    [
      'Cleansing the urethral meatus with antiseptic swabs',
      'Verifying the provider catheterization order in the chart',
      'Inflating the retention balloon with sterile water',
    ],
    'Tracing the exact sequence in the passage: (1) verify order & two IDs -> (2) hand hygiene & position patient -> (3) **open outer sterile kit flap away from body** -> (4) **don sterile gloves** -> (5) cleanse meatus.',
    [
      'cleansing the meatus occurs *after* donning sterile gloves so sterility is maintained.',
      'verifying the order occurs at the very beginning before hand hygiene and positioning.',
      'balloon inflation is not mentioned in the excerpt.',
    ]),

  mk('HESI2.2', 'moderate',
    'Passage: *"When discontinuing personal protective equipment (PPE) at the isolation room doorway, remove the most contaminated item—gloves—first, followed by goggles or face shield, then untie and peel off the gown inside-out. Exit the room and remove the N95 respirator outside the closed airborne-isolation door before performing final hand hygiene."* Which sequence matches the passage?',
    'Gloves -> Goggles -> Gown -> Exit room -> N95 respirator -> Hand hygiene',
    [
      'N95 respirator -> Gloves -> Gown -> Goggles -> Exit room -> Hand hygiene',
      'Gown -> Gloves -> N95 respirator -> Goggles -> Hand hygiene -> Exit room',
      'Gloves -> Gown -> N95 respirator inside room -> Exit room -> Goggles',
    ],
    'The passage specifies doffing order step-by-step: `Gloves (1st) -> Goggles/face shield (2nd) -> Gown inside-out (3rd) -> Exit room (4th) -> N95 outside closed door (5th) -> Final hand hygiene (6th)`.',
    [
      'removing the N95 first inside an airborne-isolation room exposes the airway AND touches the face with dirty gloves!',
      'gloves come off first (or with gown), and the N95 must stay on until *outside* the closed door.',
      'goggles come off before the gown in this protocol, and N95 removal happens *outside* the room.',
    ]),

  mk('HESI2.2', 'foundational',
    'Passage: *"Administer regular short-acting insulin into the mixing syringe before drawing up cloudy NPH intermediate-acting insulin (`clear before cloudy`). Injecting air into the NPH vial first, then injecting air into the regular vial and withdrawing the clear regular dose prevents contaminating the fast-acting vial with protamine."* Why must clear regular insulin be drawn into the syringe before cloudy NPH?',
    'To prevent protamine from NPH contaminating the multi-dose regular insulin vial',
    [
      'Because cloudy NPH insulin dissolves plastic syringe barrels within sixty seconds',
      'To convert intermediate-acting NPH into an intravenous bolus solution',
      'Because regular insulin vials never require air equalization prior to withdrawal',
    ],
    'The passage explicitly states that drawing clear regular insulin before cloudy NPH prevents introducing NPH\'s **protamine** suspension into the fast-acting regular vial (which would alter its onset!).',
    [
      'neither insulin formulation dissolves polypropylene syringes.',
      'cloudy NPH suspension is strictly subcutaneous and is never given IV.',
      'Sentence 2 explicitly describes injecting air into *both* vials (`cloudy air, clear air, draw clear, draw cloudy`).',
    ]),

  mk('HESI2.2', 'moderate',
    'Passage: *"Orthostatic vital signs are measured sequentially after the patient rests supine for five minutes, then at one to three minutes after sitting upright, and finally after standing. A systolic blood pressure drop of 20 mmHg or more, a diastolic drop of 10 mmHg or more, or a heart-rate jump of 20 beats per minute confirms orthostatic hypotension."* All of the following findings independently meet the passage\'s threshold for orthostatic hypotension **EXCEPT**:',
    'A systolic drop of `12 mmHg` accompanied by a diastolic drop of `6 mmHg` and `+8 bpm` pulse',
    [
      'A blood pressure shift from `132/78 mmHg` supine to `108/74 mmHg` standing',
      'A blood pressure shift from `124/82 mmHg` supine to `116/70 mmHg` standing',
      'A pulse increase from `68 bpm` supine to `92 bpm` upon standing upright',
    ],
    'Check each change against `>= 20 systolic`, `>= 10 diastolic`, or `>= 20 bpm HR`: `-12 systolic`, `-6 diastolic`, and `+8 bpm` fails **all three** diagnostic cutoffs!',
    [
      '`132 -> 108 mmHg` is a `24 mmHg` systolic drop (`>= 20 mmHg`), meeting the threshold.',
      '`82 -> 70 mmHg` is a `12 mmHg` diastolic drop (`>= 10 mmHg`), meeting the threshold.',
      '`68 -> 92 bpm` is a `+24 bpm` heart-rate rise (`>= 20 bpm`), meeting the threshold.',
    ]),

  mk('HESI2.2', 'foundational',
    'Read the four sentences from a public-health newsletter:\n(1) *Seasonal influenza vaccination reduced pediatric ICU admissions by 61% during the 2024–2025 winter season.*\n(2) *Quadrivalent inactivated influenza vaccines contain hemagglutinin antigens from two Influenza A and two Influenza B lineages.*\n(3) *Intramuscular deltoid administration is authorized for children aged three years and older.*\n(4) *Parents who hesitate before pediatric vaccination rounds are needlessly selfish toward hospital staff.*\nWhich sentence states an **opinion** rather than a verifiable fact?',
    'Sentence (4)',
    [
      'Sentence (1) reporting observational vaccine effectiveness data',
      'Sentence (2) specifying quadrivalent viral antigen composition',
      'Sentence (3) stating authorized anatomical injection-site guidelines',
    ],
    'Sentence (4) relies on judgmental, subjective moral labels (`"needlessly selfish"`), whereas Sentences (1)–(3) present empirically checkable epidemiological, biochemical, and clinical-guideline statements.',
    [
      'a `61%` ICU reduction in a named season can be checked against surveillance data.',
      'antigenic formulation (`two A + two B`) is an objective pharmaceutical specification.',
      'regulatory age/site authorization is an objective clinical standard.',
    ]),

  mk('HESI2.2', 'moderate',
    'Passage: *"Oral iron tablets (ferrous sulfate) absorb best in an acidic duodenal environment on an empty stomach paired with 250 mg of ascorbic acid (vitamin C). Calcium carbonate antacids, dairy milk, black tea tannins, and proton-pump inhibitors significantly chelate or alkalinize iron, cutting fractional absorption by up to 60%; however, patients experiencing epigastric cramping may take iron with a small non-dairy snack."* According to the passage, which co-administered beverage **enhances** ferrous sulfate absorption?',
    'Orange juice rich in ascorbic acid (vitamin C)',
    [
      'Whole cow\'s milk high in dietary calcium',
      'Brewed black tea containing polyphenol tannins',
      'Liquid calcium carbonate antacid suspension',
    ],
    'The passage explicitly notes ferrous sulfate absorbs best in an acidic medium paired with **ascorbic acid (vitamin C)**, whereas milk, black tea tannins, and calcium antacids inhibit absorption.',
    [
      'dairy milk calcium is explicitly listed as cutting iron absorption.',
      'black tea tannins chelate non-heme iron and reduce absorption.',
      'calcium carbonate antacids alkalinize gastric acid and bind iron.',
    ]),

  mk('HESI2.2', 'moderate',
    'Passage: *"Prior to arterial blood gas (ABG) radial puncture, perform the modified Allen test: elevate the patient\'s hand, occlude both radial and ulnar arteries while the patient clenches a fist until the palm blanches pale, then release ONLY the ulnar artery while keeping the radial artery compressed. Pink palmar flushing within 7 seconds confirms patent collateral ulnar perfusion; if flushing takes longer than 10–15 seconds, select the contralateral wrist."* During a positive (normal) modified Allen test, which artery is released to verify collateral blood flow?',
    'The ulnar artery alone while maintaining radial compression',
    [
      'The radial artery alone while maintaining ulnar compression',
      'Both radial and ulnar arteries simultaneously after ten seconds',
      'The brachial artery at the antecubital fossa above the elbow',
    ],
    'Because radial puncture could spasm or thrombose the **radial** artery, keeping the radial occluded while releasing **only the ulnar artery** proves whether the ulnar arch alone can perfuse the hand (`<= 7s`).',
    [
      'releasing the radial artery tests radial flow rather than ulnar collateral backup!',
      'releasing both arteries at once masks ulnar insufficiency.',
      'the brachial artery is never occluded during a wrist Allen test.',
    ]),

  mk('HESI2.2', 'foundational',
    'Passage: *"Stage 1 pressure injuries present as intact skin with non-blanchable erythema over a bony prominence. Stage 2 involves partial-thickness dermal loss appearing as a shallow pink ulcer or serum-filled blister without slough. Stage 3 extends into subcutaneous fat without exposing muscle, tendon, or bone, whereas Stage 4 exposes fascia, muscle, tendon, cartilage, or bone."* Which characteristic distinguishes a **Stage 2** injury from a **Stage 3** injury?',
    'Stage 2 is limited to partial-thickness dermis without subcutaneous fat exposure.',
    [
      'Stage 2 presents with unbroken intact skin that blanches white on finger pressure.',
      'Stage 2 exposes underlying cortical bone and joint tendon sheaths directly.',
      'Stage 2 is covered completely by thick necrotic eschar hiding wound depth.',
    ],
    'Per the passage, **Stage 2** is partial-thickness dermal loss (`pink shallow ulcer or blister, no slough/fat`), whereas **Stage 3** penetrates full-thickness skin into subcutaneous fat.',
    [
      'intact skin with *non-blanchable* redness defines Stage 1 (blanchable redness is reactive hyperemia, not Stage 1).',
      'exposed bone or tendon defines a **Stage 4** pressure injury.',
      'obscuring slough/eschar describes an unstageable ulcer rather than clean Stage 2 dermal loss.',
    ]),

  mk('HESI2.2', 'moderate',
    'Passage: *"Nitroglycerin sublingual tablets degrade rapidly when exposed to heat, moisture, or light. Patients must store tablets in their original dark amber glass bottle with the metal screw cap tightly closed, discard cotton filler plugs that wick away potency, and replace opened bottles every six months—even if tablets remain."* Which storage practice violates the passage\'s instructions?',
    'Transferring three nitroglycerin tablets into a clear plastic daily pillbox',
    [
      'Keeping tablets inside the original dark amber glass manufacturer vial',
      'Removing the cotton ball plug upon opening a fresh nitroglycerin bottle',
      'Replacing an opened bottle after six months regardless of remaining pills',
    ],
    'Clear plastic pillboxes expose nitroglycerin to **light, air, and plastic adsorption/moisture**, violating the strict instruction to keep tablets sealed inside the **original dark amber glass bottle**.',
    [
      'storing in the original amber glass bottle with metal cap follows the passage verbatim.',
      'discarding the cotton plug is explicitly instructed so it does not absorb volatile nitroglycerin.',
      'replacing opened vials at 6 months matches the passage\'s potency rule.',
    ]),

  mk('HESI2.2', 'challenging',
    'Passage: *"In an acute ischemic stroke evaluation, non-contrast head CT is performed BEFORE considering intravenous tenecteplase or alteplase—not because early ischemia always appears dark on CT within the first hour, but because CT immediately rules out intracerebral hemorrhage, an absolute contraindication to fibrinolytics. Once hemorrhage is excluded and symptom onset (last known well) is confirmed within 4.5 hours, weight-based thrombolysis may proceed if blood pressure is controlled below 185/110 mmHg."* Why is an immediate non-contrast head CT mandatory before giving IV thrombolytics?',
    'To exclude hemorrhagic bleeding that would worsen catastrophically under fibrinolytics',
    [
      'Because every 20-minute ischemic clot glows bright white on early CT scans',
      'To lower arterial blood pressure automatically below 185/110 mmHg via X-rays',
      'Because thrombolytic drugs are authorized even when last-known-well exceeds 24 hours',
    ],
    'The passage explicitly explains why CT comes first: early ischemic changes may not yet show, whereas acute **intracerebral hemorrhage** shows immediately and is an absolute contraindication to clot-busting drugs.',
    [
      'acute *blood* appears bright (hyperdense) on CT, whereas early ischemia is often subtle or invisible in hour 1.',
      'diagnostic CT imaging has zero physiological effect on blood pressure.',
      'the excerpt specifies a `4.5-hour` last-known-well window for standard IV thrombolysis.',
    ]),

  mk('HESI2.2', 'foundational',
    'Passage: *"Latex allergy Risk rises sharply in patients with spina bifida or histories of multiple childhood genitourinary surgeries, as well as healthcare workers with occupational exposure. Cross-reactive IgE antibodies frequently recognize structural proteins shared between natural rubber latex and tropical fruits—specifically bananas, avocados, kiwis, and chestnuts."* Reporting an anaphylactic reaction to which food alerts the preoperative nurse to screen specifically for **latex allergy**?',
    'Avocados and kiwis',
    [
      'Pasteurized skim milk and cheddar cheese',
      'Grilled Atlantic salmon and cod fillets',
      'White enriched rice and oatmeal porridge',
    ],
    'The passage names **bananas, avocados, kiwis, and chestnuts** as cross-reactive foods sharing IgE-binding structural proteins with natural rubber latex (`latex-fruit syndrome`).',
    [
      'dairy proteins (`casein/whey`) do not cross-react with natural rubber latex.',
      'finfish allergies do not cross-react with latex rubber proteins (nor iodine!).',
      'rice and oats are hypoallergenic grains unrelated to latex-fruit cross-reactivity.',
    ]),

  mk('HESI2.2', 'moderate',
    'Passage: *"Following lumbar puncture, keeping the patient flat or at a low backrest angle for one to two hours and encouraging oral caffeine and fluid hydration help replenish cerebrospinal fluid (CSF) volume. Unlike tension headaches, a post-dural-puncture headache characteristically worsens sharply within fifteen minutes of sitting or standing upright and improves rapidly upon lying supine."* Which clinical feature distinguishes a post-lumbar-puncture headache according to the text?',
    'Positional pain worsening upright and resolving when lying flat',
    [
      'Unrelenting throbbing pain that peaks ONLY while lying completely supine',
      'Sudden unilateral visual aura accompanied by photophobia before sleep',
      'Permanent relief achieved by restricting oral fluids for twenty-four hours',
    ],
    'The passage highlights the classic **orthostatic/positional** hallmark of CSF-leak headache: worsening upright within 15 minutes and relieving upon lying supine.',
    [
      'this reverses the positional pattern—lying supine *relieves* post-dural-puncture pain.',
      'visual aura describes classic migraine rather than CSF low-pressure headache.',
      'fluid *hydration* (not fluid restriction) is encouraged to restore CSF volume.',
    ]),

  mk('HESI2.2', 'foundational',
    'Which of the following four statements from a hospital nutrition report is a **verifiable fact**?',
    'Enteral feeding formulas labeled `1.5 kcal/mL` deliver `1,500 kilocalories` per liter.',
    [
      'Hospital cafeteria salads are far more delicious than commercial meal shakes.',
      'Every clinical dietitian deserves double holiday pay for inpatient consults.',
      'Nasogastric tube insertion is the most unpleasant bedside procedure in medicine.',
    ],
    '`1.5 kcal/mL × 1,000 mL/L = 1,500 kcal/L` is an objective, mathematically and nutritionally verifiable statement, whereas `delicious`, `deserves`, and `most unpleasant` are subjective opinions.',
    [
      '`more delicious` is a personal taste preference.',
      '`deserves double holiday pay` is a normative policy opinion.',
      '`most unpleasant` is a subjective emotional evaluation.',
    ]),

  mk('HESI2.2', 'moderate',
    'Passage: *"Peak and trough serum drug levels prevent nephrotoxicity and ototoxicity during intravenous vancomycin or aminoglycoside therapy. Whereas peak blood samples measure absorption/distribution shortly after an infusion finishes, trough samples—measuring lowest residual drug clearance—must be drawn within 30 minutes BEFORE hanging the next scheduled dose."* If a patient\'s next vancomycin dose is scheduled for `0900`, when should phlebotomy draw the **trough** specimen?',
    'Between `0830` and `0859` prior to starting the `0900` bag',
    [
      'At `0930` halfway through the running intravenous infusion',
      'At `1030` thirty minutes after the `0900` infusion completes',
      'At `0500` four hours ahead of the scheduled `0900` dose',
    ],
    'Per the passage, a **trough** level must be collected **within `30 minutes BEFORE` the next scheduled dose** (`0900 - 30 min = 0830–0859`, before starting the `0900` infusion).',
    [
      'drawing during an active infusion yields a falsely elevated contaminated concentration.',
      'drawing 30 minutes *after* infusion completion measures a **peak**, not a trough!',
      'drawing 4 hours early overestimates residual concentration compared with a true pre-dose trough.',
    ]),

  mk('HESI2.2', 'moderate',
    'Passage: *"Newborns synthesize minimal intestinal vitamin K during the first week of life because the neonatal gut is sterile at birth and breast milk contains low phylloquinone concentrations. Without a single prophylactic intramuscular phytonadione injection in the vastus lateralis within six hours of birth, infants face risk of vitamin K deficiency bleeding (VKDB), including intracranial hemorrhage."* According to the passage, why do newborns lack endogenous vitamin K synthesis at birth?',
    'Their gastrointestinal tract lacks vitamin-K-producing bacterial flora at birth.',
    [
      'Maternal antibodies destroy all neonatal liver clotting enzymes in utero.',
      'Colostrum contains toxic excesses of vitamin K that block liver receptors.',
      'The vastus lateralis muscle absorbs circulating phylloquinone out of plasma.',
    ],
    'Sentence 1 states two exact reasons: the newborn gut is **sterile at birth** (lacking colonic bacteria that synthesize menaquinone/vitamin K) and breast milk is naturally low in vitamin K.',
    [
      'maternal IgG antibodies provide passive immunity rather than destroying clotting enzymes.',
      'breast milk contains *low* (not toxic excess) vitamin K.',
      'the vastus lateralis thigh muscle is the safe *injection site* for prophylactic phytonadione.',
    ]),

  // =========================================================================
  // HESI2.3 Logical Inference, Implied Conclusions & Context Clues (15)
  // =========================================================================
  mk('HESI2.3', 'moderate',
    'Passage: *"Grapefruit juice irreversibly inhibits intestinal cytochrome P450 3A4 (CYP3A4) enzymes for up to 72 hours. Because oral simvastatin and felodipine normally undergo extensive first-pass CYP3A4 breakdown in the gut wall before reaching systemic circulation, drinking even one morning glass of grapefruit juice allows several times the intended active drug dose to enter the bloodstream—even if the tablet is swallowed twelve hours later at bedtime."* Which conclusion can be validly inferred?',
    'Spacing a bedtime CYP3A4-substrate pill hours apart from morning grapefruit juice will not prevent toxicity.',
    [
      'Intravenous medications are completely inactivated by intestinal grapefruit juice enzymes.',
      'Switching from white grapefruit juice to ruby-red grapefruit juice restores normal CYP3A4 activity.',
      'Simvastatin becomes therapeutically inactive unless taken with citrus juice.',
    ],
    'Because intestinal CYP3A4 inhibition lasts **up to `72 hours`** (`and bedtime is only 12 hours later`), separating juice and oral tablet by 12 hours fails to prevent dangerously elevated systemic drug levels!',
    [
      'first-pass *intestinal* metabolism affects *oral* drugs absorbed across the gut wall rather than IV drugs.',
      'all grapefruit varieties contain furanocoumarins that inhibit CYP3A4.',
      'grapefruit juice causes *excessive* toxic levels (`several times intended`), not inactivation.',
    ]),

  mk('HESI2.3', 'foundational',
    'Passage: *"During triage, the teenager\'s epistaxis remained profuse until the nurse tilted his head slightly forward and pinched the soft cartilaginous alae of the nose continuously for ten minutes; tilting the head backward was avoided so blood would not trickle down the posterior pharynx and provoke emesis."* In this context, what does **`epistaxis`** mean?',
    'Nosebleed',
    [
      'Migraine headache behind the orbits',
      'Tympanic membrane perforation',
      'Allergic hives across the neck',
    ],
    'Context clues—pinching the soft cartilaginous wings (`alae`) of the nose and preventing blood from trickling down the back of the throat—define **`epistaxis`** as nasal hemorrhage (**nosebleed**).',
    [
      'pinching nasal cartilage and preventing pharyngeal blood drainage treat nosebleeds, not migraines.',
      'ear drum rupture does not respond to pinching the anterior nose.',
      'urticaria (hives) involves cutaneous wheals rather than nasal bleeding.',
    ]),

  mk('HESI2.3', 'moderate',
    'Passage: *"Whereas water-soluble vitamins B and C are readily excreted in urine when consumed above daily requirements, fat-soluble vitamins A, D, E, and K partition into hepatic parenchyma and adipose tissue. Overzealous megadosing of supplemental retinol or cholecalciferol over months can therefore accumulate silently to hepatotoxic or hypercalcemic thresholds."* What can be inferred from this passage?',
    'Fat-soluble vitamin supplements carry a higher cumulative overdose risk than water-soluble vitamins.',
    [
      'Deficiencies of vitamins B and C never occur in malnourished adults.',
      'Vitamin C megadoses accumulate permanently inside subcutaneous fat cells.',
      'Patients with liver disease absorb fat-soluble vitamins faster than healthy adults.',
    ],
    'Contrasting rapid urinary excretion of excess `B/C` with long-term liver/adipose storage of `A, D, E, K` logically entails greater cumulative toxicity risk from chronic fat-soluble megadosing.',
    [
      'rapid urinary excretion actually makes water-soluble stores deplete *faster* when intake stops (`scurvy/beriberi`).',
      'vitamin C (`ascorbic acid`) is water-soluble and excreted renally rather than stored in fat.',
      'nothing in the passage suggests liver disease accelerates fat-soluble absorption.',
    ]),

  mk('HESI2.3', 'foundational',
    'Passage: *"Unlike overt arterial hemorrhage from a femoral laceration, retroperitoneal bleeding after cardiac catheterization is **occult**: hundreds of milliliters of blood can pool behind the abdominal peritoneum while the groin skin puncture site looks completely clean and dry, betrayed early only by unexplained tachycardia and back pain."* In this context, what does **`occult`** mean?',
    'Hidden from direct surface inspection',
    [
      'Supernatural or mystical in origin',
      'Visible immediately on outer bandages',
      'Harmless and self-limiting without care',
    ],
    'The contrast clue (`"Unlike overt... groin skin puncture site looks completely clean and dry"`) defines clinical **`occult`** bleeding as **hidden / concealed** from direct visual view (like *occult blood* in stool!).',
    [
      'everyday non-medical usage ("supernatural") never applies in clinical pathology.',
      'this is the meaning of *overt*, the antonym contrasted in the opening phrase.',
      'pooling hundreds of mL with tachycardia is life-threatening, not harmless.',
    ]),

  mk('HESI2.3', 'moderate',
    'Passage: *"Clostridioides difficile produces hardy dormant endospores that resist 70% alcohol-based hand sanitizers and survive for months on bedrails and blood-pressure cuffs. Disintegrating spore walls on environmental surfaces requires sporicidal sodium hypochlorite (bleach) wipes, while mechanical friction with soap and warm running water physically rinses spores off clinicians\' hands."* Based on the passage, what happens if a unit relies **solely** on alcohol hand-rub dispensers outside *C. difficile* rooms?',
    'Viable *C. difficile* spores remain on staff hands and can spread between patients.',
    [
      'Alcohol hand rub chemically melts bacterial endospore coats within fifteen seconds.',
      'Soap and water kill *C. difficile* chemically without needing physical rinsing.',
      'Environmental bedrails sterilize themselves naturally within twenty-four hours.',
    ],
    'Because *C. difficile* endospores **resist 70% alcohol**, rubbing with alcohol gel neither kills nor rinses off spores—leaving viable spores on hands unless washed off with **soap and running water**!',
    [
      'the text explicitly states endospores *resist* 70% alcohol sanitizers.',
      'soap and water work by *mechanical friction and physical rinsing*, not chemical sporicidal lysis.',
      'spores survive *for months* on bedrails unless disinfected with sporicidal bleach.',
    ]),

  mk('HESI2.3', 'moderate',
    'Passage: *"Patients taking monoamine oxidase inhibitors (MAOIs) such as phenelzine lack the intestinal and hepatic enzyme that degrades dietary tyramine—a pressor amine abundant in aged cheddar, cured salami, draft beer, and fermented soy sauce. Unbroken tyramine enters systemic circulation and triggers massive norepinephrine release from sympathetic nerve endings."* Which clinical event is a patient on phenelzine most likely to experience after eating aged cheddar and salami?',
    'An acute hypertensive crisis from surge vasoconstriction',
    [
      'Profound hypoglycemia requiring intravenous dextrose push',
      'Sudden flaccid paralysis of lower-extremity skeletal muscles',
      'Severe bradycardia with blood pressure dropping below 70/40 mmHg',
    ],
    'Massive systemic release of **norepinephrine** (a potent sympathetic alpha-1 vasoconstrictor and pressor) logically produces an **acute hypertensive crisis** (`the classic MAOI–tyramine reaction`).',
    [
      'norepinephrine is a counter-regulatory stress catecholamine (`raises` rather than plummets glucose).',
      'sympathetic catecholamine release does not paralyze neuromuscular nicotinic receptors.',
      'pressor amine norepinephrine surges *elevate* arterial blood pressure sharply rather than causing hypotension.',
    ]),

  mk('HESI2.3', 'foundational',
    'Passage: *"Following morphine administration, the postoperative client became **somnolent**—drifting back to sleep mid-sentence unless gently tapped on the shoulder, with respiratory rate slowing from 16 to 9 breaths per minute."* In this sentence, **`somnolent`** most nearly means:',
    'Unusually drowsy and sleepy',
    [
      'Combative and physically agitated',
      'Talkative and euphoric',
      'Febrile and diaphoretic',
    ],
    'The appositive dash definition (`"—drifting back to sleep mid-sentence unless gently tapped"`) directly defines **`somnolent`** as drowsy/sleepy (from Latin *somnus*, sleep).',
    [
      'combativeness is the opposite of drifting off to sleep.',
      'stopping mid-sentence from opioid sedation contradicts talkative euphoria.',
      'opioid CNS sedation causes drowsiness and bradypnea (`RR 9`), not fever.',
    ]),

  mk('HESI2.3', 'challenging',
    'Passage: *"Rural tele-stroke networks equip small critical-access emergency departments (which lack on-site neurologists) with high-definition pan-tilt-zoom cameras and real-time CT teleradiology links to urban comprehensive stroke centers. Since rural hospitals deployed tele-stroke consults, thrombolytic administration rates within the 4.5-hour window tripled, and 40% fewer mild-to-moderate stroke patients required helicopter transfer away from their home communities."* Which inference is directly supported by the passage?',
    'Remote specialist evaluation enables many rural stroke patients to receive timely care locally.',
    [
      'Critical-access hospitals have hired full-time on-site vascular neurosurgeons in every county.',
      'Helicopter medical transport is no longer needed for large-vessel strokes requiring thrombectomy.',
      'Tele-stroke cameras replace the need to perform head CT imaging prior to thrombolysis.',
    ],
    'Tripled timely thrombolysis plus a `40%` reduction in helicopter transfers logically shows that remote neurology consults allow qualifying mild-to-moderate rural stroke patients to be treated safely in their local hospital.',
    [
      'the first sentence states these small hospitals *lack* on-site neurologists.',
      'transfers dropped by *40%* (not 100%), preserving air transfer for complex cases.',
      'the network explicitly includes *real-time CT teleradiology links* because CT remains essential.',
    ]),

  mk('HESI2.3', 'moderate',
    'Passage: *"Because immature neonatal livers have low UDP-glucuronosyltransferase activity during the first 48 to 96 hours of life, unconjugated (indirect) bilirubin—a lipid-soluble yellow pigment released from normal fetal red blood cell turnover—can accumulate transiently. Blue-spectrum phototherapy (`460–490 nm`) photo-isomerizes unconjugated bilirubin in skin capillaries into water-soluble lumirubin that infants excrete in bile and urine without needing hepatic conjugation."* What can be inferred about discontinuing phototherapy eyeshields or covering 80% of the infant\'s skin with swaddling blankets under the lamps?',
    'Swaddling blankets block blue light from reaching skin capillaries, reducing bilirubin clearance.',
    [
      'Blue phototherapy light works only when shone directly into the newborn\'s open eyes.',
      'Unconjugated bilirubin is already water-soluble before phototherapy begins.',
      'Phototherapy permanently repairs liver enzyme genes within thirty minutes.',
    ],
    'Because phototherapy acts by shining `460–490 nm` blue light onto **skin capillaries** to photo-isomerize bilirubin, covering the infant\'s skin with blankets blocks light exposure (`only eyes and diaper area are shielded!`).',
    [
      'retinal protection requires opaque eye shields during phototherapy!',
      'unconjugated bilirubin is *lipid-soluble* until blue light converts it into water-soluble lumirubin.',
      'phototherapy bypasses immature liver conjugation temporarily until native hepatic enzymes mature.',
    ]),

  mk('HESI2.3', 'foundational',
    'Passage: *"The palliative care nurse offered **empathetic** silence and therapeutic touch after the oncology diagnosis, validating the spouse\'s grief rather than offering platitudes such as \'Everything happens for a reason.\'"* In this passage, **`platitudes`** refers to:',
    'Overused, superficial clichés that minimize genuine emotion',
    [
      'Evidence-based pharmacological analgesia protocols',
      'Detailed histopathological biopsy staging reports',
      'Individualized, validating therapeutic listening techniques',
    ],
    'Contrasting validating grief with *"such as \'Everything happens for a reason\'"* defines **`platitudes`** as trite, hollow clichés that dismiss a person\'s lived distress.',
    [
      'analgesic medication orders are clinical interventions, not conversational remarks.',
      'biopsy reports contain diagnostic pathology data rather than clichés.',
      'the sentence explicitly contrasts *platitudes* against validating therapeutic presence.',
    ]),

  mk('HESI2.3', 'moderate',
    'Passage: *"Patients with chronic obstructive pulmonary disease (COPD) who chronically retain arterial carbon dioxide (`PaCO2 > 55 mmHg`) gradually buffer their cerebrospinal fluid pH back toward normal, blunting central medullary CO2 chemoreceptor sensitivity. In this subset of chronic CO2 retainers, peripheral carotid and aortic body chemoreceptors sensing moderate hypoxemia help sustain ventilatory drive, so clinicians titrate supplemental oxygen carefully to a target SpO2 of 88% to 92% rather than 100%."* What does this passage imply?',
    'Titrating SpO2 to 88%–92% balances tissue oxygenation against hypercapnic hypoventilation risk in retainers.',
    [
      'Patients with acute COPD exacerbations must never receive any supplemental oxygen.',
      'Healthy young adults rely primarily on carotid oxygen sensors rather than medullary CO2 sensors.',
      'A pulse oximetry reading of 90% always indicates fatal respiratory arrest in every adult.',
    ],
    'The passage explains why clinicians aim for a controlled **`88%–92%` SpO2 window** in chronic `CO2`-retaining COPD rather than `100%` high-flow oxygen.',
    [
      'withholding oxygen from severely hypoxic COPD patients is dangerous; oxygen is *titrated* to `88%–92%`.',
      'healthy non-retainers rely primarily on central medullary `CO2/pH` chemoreceptors.',
      'in chronic `CO2`-retaining COPD, `88%–92%` is the intentional therapeutic target range.',
    ]),

  mk('HESI2.3', 'moderate',
    'Passage: *"Metformin reduces hepatic gluconeogenesis without stimulating pancreatic beta-cell insulin secretion, which explains why metformin monotherapy rarely causes hypoglycemia. However, in patients experiencing acute kidney injury or contrast-induced nephropathy, impaired renal clearance allows metformin to accumulate and inhibit mitochondrial lactate uptake, risking lethal lactic acidosis."* Which clinical decision follows logically from the passage?',
    'Hold metformin when acute renal impairment or iodinated contrast threatens kidney clearance.',
    [
      'Administer prophylactic oral glucose tablets before every routine morning dose of metformin.',
      'Prescribe high-dose metformin to reverse severe metabolic lactic acidosis in renal failure.',
      'Monitor pancreatic insulin levels hourly because metformin hyper-stimulates beta cells.',
    ],
    'Since renal impairment prevents metformin clearance and precipitates lactic acidosis, temporarily holding metformin around acute kidney injury or contrast-associated renal drops follows directly.',
    [
      'Sentence 1 explains metformin monotherapy *rarely* causes hypoglycemia because it does not stimulate insulin release.',
      'metformin accumulation *causes* lactic acidosis in renal failure rather than treating it.',
      'metformin works via hepatic gluconeogenesis suppression, not beta-cell insulin secretion (`sulfonylureas` do that!).',
    ]),

  mk('HESI2.3', 'foundational',
    'Passage: *"Although the toddler\'s stridor sounded alarming in the humidified triage bay, his symptoms proved **transient**, resolving within twenty minutes of cool-mist inhalation and oral dexamethasone."* What does **`transient`** mean in context?',
    'Short-lived and temporary',
    [
      'Progressively worsening and permanent',
      'Contagious only through contaminated water',
      'Resistant to corticosteroid medications',
    ],
    'The clause *"resolving within twenty minutes"* provides a direct context clue that **`transient`** means brief, passing, and temporary.',
    [
      'resolving in 20 minutes is the exact opposite of permanent progression.',
      '`transient` describes duration in time, not waterborne transmission.',
      'symptoms improved promptly after cool mist and dexamethasone.',
    ]),

  mk('HESI2.3', 'moderate',
    'Passage: *"Lead-lined aprons shield operating-room staff from scattered ionizing X-rays during fluoroscopy, yet folding or tossing heavy lead aprons over a chair cracks the internal lead-vinyl matrix invisibly. Radiology safety audits therefore require hanging aprons vertically on dedicated racks and performing annual fluoroscopic integrity scans."* What can be inferred if an operating room routinely folds lead aprons into storage drawers?',
    'Hidden internal cracks can leak scatter radiation despite an intact outer cover.',
    [
      'Torn outer nylon fabric is the only way a lead apron loses radiation protection.',
      'Annual fluoroscopic apron inspections become unnecessary if drawers are locked.',
      'Lead aprons protect primarily against non-ionizing MRI magnetic fields.',
    ],
    'Because folding cracks the internal lead sheet **invisibly**, an apron stored folded in a drawer can appear intact externally while leaking ionizing scatter radiation.',
    [
      '`"invisibly"` means internal lead cracks occur *without* obvious outer fabric tears.',
      'drawer folding *causes* hidden cracks, making rack hanging and annual scans essential.',
      'lead shields *ionizing X-rays* (and ferromagnetic metal is hazardous inside MRI suites!).',
    ]),

  mk('HESI2.3', 'challenging',
    'Passage: *"Oral rehydration solution (ORS) formulated according to World Health Organization osmolarity standards (`75 mmol/L` sodium and `75 mmol/L` glucose) succeeds during secretory cholera diarrhea even when cAMP toxins block standard intestinal sodium channels. That is because enterocyte brush-border SGLT1 cotransporters remain completely intact during cholera, pulling one sodium ion and roughly 200 water molecules across the mucosa with every single absorbed glucose molecule—whereas plain sports drinks or sweetened sodas (`> 600 mOsm/L` sugar, minimal sodium) osmotically draw extra water INTO the gut lumen and worsen diarrhea."* Which inference is best supported?',
    'Precise equimolar glucose-to-sodium pairing drives intestinal water absorption, whereas high-sugar sodas worsen dehydration.',
    [
      'Drinking undiluted fruit soda rehydrates cholera patients faster than WHO oral rehydration salts.',
      'Cholera toxin destroys intestinal SGLT1 glucose-sodium cotransporters within minutes.',
      'Intravenous infusion is the only physiologic route capable of moving water into enterocytes during cholera.',
    ],
    'The passage links intact `1:1` glucose-sodium **SGLT1 cotransport** (`75:75 mmol/L`) to life-saving mucosal water uptake while explaining why hyperosmolar high-sugar/low-salt drinks pull water *into* the lumen.',
    [
      'high-sugar sodas (`> 600 mOsm/L`) osmotically *worsen* secretory diarrhea.',
      'the text explicitly states SGLT1 cotransporters *remain completely intact* during cholera.',
      'WHO oral rehydration succeeds enterally via SGLT1 cotransport.',
    ]),

  // =========================================================================
  // HESI2.4 Author Purpose, Tone, Text Structure & Synthesis (15)
  // =========================================================================
  mk('HESI2.4', 'foundational',
    'Passage: *"How to Collect a Clean-Catch Midstream Urine Sample: (1) Wash your hands thoroughly with soap and water. (2) Open the sterile cup without touching the inside rim or lid underside. (3) Cleanse the urethral area front-to-back using the provided antiseptic wipes. (4) Begin urinating into the toilet for two seconds, then pass the cup into the stream until half full."* What is the author\'s primary purpose?',
    'To instruct patients step-by-step in contamination-free specimen collection',
    [
      'To persuade hospital executives to purchase automated urinalysis analyzers',
      'To compare glomerular filtration rates between diabetic and non-diabetic adults',
      'To entertain clinic visitors with historical stories of ancient uroscopy',
    ],
    'Numbered imperative commands (`Wash`, `Open`, `Cleanse`, `Begin`) addressed directly to `"your/you"` are written **to instruct** patients in accurate procedural technique.',
    [
      'there is zero budget, equipment-purchasing, or executive persuasion language.',
      'renal physiology and diabetes comparisons do not appear.',
      'the tone is practical and instructional rather than humorous or historical.',
    ]),

  mk('HESI2.4', 'foundational',
    'Passage: *"Delirium and dementia both impair cognition in hospitalized elders, yet their clinical trajectories diverge sharply. Delirium develops acutely over hours to days with fluctuating attention and is typically reversible once underlying triggers—such as hypoxia, infection, or anticholinergic drugs—are treated. By contrast, dementia progresses insidiously over months to years with preserved alertness early on and irreversible neurodegeneration."* Which organizational text structure does the author use?',
    'Compare and contrast',
    [
      'Chronological historical biography',
      'Spatial anatomical top-to-bottom description',
      'Personal narrative memoir',
    ],
    'Signal phrases (`"both impair... yet their trajectories diverge"`, `"By contrast"`) systematically weigh similarities and clinical differences between delirium and dementia (**compare and contrast**).',
    [
      'no historical figure or timeline of discoveries is narrated.',
      'the passage compares clinical syndromes rather than mapping spatial anatomy.',
      'the voice is third-person clinical expository, not first-person memoir.',
    ]),

  mk('HESI2.4', 'moderate',
    'Passage: *"Despite overwhelming evidence that workplace violence against emergency department nurses erodes retention and compromises trauma care, penalties for assaulting bedside clinicians remain misdemeanors in several jurisdictions. State lawmakers should enact uniform felony protections, fund 24/7 behavioral crisis teams, and mandate de-escalation engineering controls across every acute hospital."* Which pair accurately describes the author\'s **purpose** and **tone**?',
    'Purpose: To persuade policymakers | Tone: Earnest and advocating',
    [
      'Purpose: To entertain readers | Tone: Lighthearted and humorous',
      'Purpose: To describe anatomy | Tone: Detached and indifferent',
      'Purpose: To catalog billing codes | Tone: Sarcastic and mocking',
    ],
    'Policy calls (`"State lawmakers should enact... fund... mandate"`) backed by impact evidence demonstrate a **persuasive** purpose delivered in a serious, **earnest, advocating** tone.',
    [
      'workplace violence legislation is serious advocacy, never humorous entertainment.',
      '`"overwhelming evidence"` and `"should enact"` reflect active advocacy rather than detached indifference or anatomy.',
      'there are zero billing codes or sarcastic remarks.',
    ]),

  mk('HESI2.4', 'foundational',
    'Passage: *"Necrotizing fasciitis spreads rapidly along deep avascular fascial planes as polymicrobial toxins thrombose perforating nutrient vessels. Because overlying epidermis may initially show minimal erythema despite severe disproportionate pain, surgical debridement and broad-spectrum intravenous antibiotics plus clindamycin (to halt bacterial ribosome toxin synthesis) remain time-critical."* How is the author\'s **tone** best characterized?',
    'Objective, clinical, and matter-of-fact',
    [
      'Panicked, hysterical, and incoherent',
      'Bitter, resentful, and accusatory',
      'Nostalgic, whimsical, and poetic',
    ],
    'Even though necrotizing fasciitis is a surgical emergency, the author presents pathophysiology, diagnostic clues, and treatment mechanisms in **calm, precise, objective clinical prose**!',
    [
      'grave disease severity never makes calm medical textbook prose "panicked" or "hysterical."',
      'nobody is blamed or attacked in the excerpt.',
      'technical pathology diction is analytical rather than whimsical.',
    ]),

  mk('HESI2.4', 'moderate',
    'Passage: *"Uncontrolled chronic hypertension forces the left ventricular myocardium to pump against elevated systemic vascular resistance year after year. Consequently, cardiac myocytes hypertrophy concentrically, stiffening the ventricular wall and impairing diastolic filling; over time, myocardial oxygen demand outstrips coronary supply, culminating in heart failure."* Which text structure organizes this passage?',
    'Cause-and-effect chain',
    [
      'Alphabetical glossary classification',
      'Question-and-answer interview transcript',
      'Concessive rebuttal of two rival theories',
    ],
    'Causal connectors (`"forces"`, `"Consequently"`, `"impairing"`, `"culminating in"`) trace a sequential pathophysiological **cause-and-effect chain** from high afterload to LV hypertrophy to heart failure.',
    [
      'terms are not listed alphabetically as definitions.',
      'no interviewer questions appear.',
      'one established physiological cascade is explained without competing theories.',
    ]),

  mk('HESI2.4', 'moderate',
    'A community clinic nurse adapts a heart-failure brochure for discharged older adults reading at a fifth-grade health-literacy level. Which sentence best translates *"Monitor for acute decompensated fluid retention and paroxysmal nocturnal dyspnea"* for that target audience?',
    'Call the clinic today if you gain 2 to 3 pounds overnight or wake up gasping for air.',
    [
      'Auscultate bibasilar pulmonary rales whenever hydrostatic capillary pressure rises.',
      'Titrate loop diuretic natriuresis to offset renin-angiotensin-aldosterone preload.',
      'Ignore ankle swelling unless jugular venous distention exceeds nine centimeters.',
    ],
    'Effective patient education converts dense medical jargon (`acute decompensated fluid retention`, `paroxysmal nocturnal dyspnea`) into **concrete, actionable everyday behaviors** (`2–3 lb overnight weight gain`, `waking up gasping for air`).',
    [
      'patients at home do not auscultate bibasilar rales or calculate capillary pressures.',
      '`natriuresis` and `RAAS preload` are clinician jargon unsuitable for fifth-grade patient instructions.',
      'ignoring edema or asking patients to measure JVD in centimeters is unsafe and unrealistic.',
    ]),

  mk('HESI2.4', 'moderate',
    'Passage: *"Rural maternal mortality disparities stem heavily from obstetric \'care deserts,\' where hospital labor-and-delivery closures force expectant mothers to drive over sixty miles during active labor or preeclampsia emergencies. Expanding Medicaid reimbursement for certified nurse-midwives, funding regional perinatal telehealth hubs, and equipping rural emergency departments with obstetric hemorrhage carts offer practical, scalable remedies."* Which organizational pattern structures this passage?',
    'Problem and solution',
    [
      'Purely spatial floor-plan layout',
      'Chronological hour-by-hour fetal embryology',
      'Satirical critique of prenatal vitamins',
    ],
    'Sentence 1 defines a pressing public-health **problem** (rural obstetric care deserts and travel barriers), and Sentence 2 proposes three concrete **solutions** (CNM reimbursement, perinatal telehealth, hemorrhage carts).',
    [
      'geographic distance is cited as a health-access barrier, not an architectural floor plan.',
      'fetal developmental stages are not discussed.',
      'the tone is constructive public-health policy analysis, never satire.',
    ]),

  mk('HESI2.4', 'foundational',
    'Passage: *"Preliminary Phase II results in 48 adults suggest the inhaled antiviral may shorten symptom duration by roughly eighteen hours; however, larger randomized multicenter Phase III trials across high-risk older adults are needed before clinical guidelines can recommend routine prescribing."* Which word best describes the author\'s tone?',
    'Cautious and measured',
    [
      'Triumphant and unconditional',
      'Hostile and dismissive',
      'Apathetic and bored',
    ],
    'Hedging qualifiers (`"Preliminary"`, `"suggest"`, `"may shorten"`, `"however, larger randomized... trials are needed"`) exemplify a **cautious, scientifically measured** tone.',
    [
      'the author explicitly withholds routine clinical endorsement pending Phase III evidence.',
      'acknowledging promising Phase II signals is constructive rather than hostile.',
      'calling for rigorous multicenter trials shows scientific care, not apathy.',
    ]),

  mk('HESI2.4', 'challenging',
    'Passage A (1995 Protocol): *"Restrict oral intake strictly to ice chips throughout active labor to prevent Mendelson aspiration pneumonitis in the event emergency general anesthesia is required."* \nPassage B (Modern Obstetric Review): *"Because neuraxial epidural analgesia and rapid-sequence airway techniques have made maternal aspiration exceedingly rare (< 1 in 100,000), modern guidelines allow low-risk laboring women clear liquids—water, clear juice, broth, or sports drinks—to prevent ketosis and maternal exhaustion, reserving strict NPO status for high-risk surgical candidates."* How does Passage B relate to Passage A?',
    'Passage B updates Passage A\'s blanket restriction into risk-stratified clear-liquid allowance.',
    [
      'Passage B proves Mendelson aspiration never existed in obstetric anesthesia history.',
      'Passage B recommends heavy solid fatty meals for high-risk emergency cesarean patients.',
      'Passage B agrees with Passage A that every low-risk laboring patient must remain strictly NPO.',
    ],
    'Synthesizing both excerpts shows clinical evolution: Passage B explains *why* modern anesthesia safety (`epidurals`) allows **low-risk** laboring patients **clear liquids** while keeping strict NPO for **high-risk** cases.',
    [
      'Passage B acknowledges aspiration is now *rare* (`< 1 in 100,000`) thanks to modern techniques, not mythical.',
      'Passage B permits *clear liquids* only in *low-risk* labor and keeps NPO for high-risk surgery!',
      'Passage B explicitly relaxes Passage A\'s universal ice-chips-only rule for low-risk patients.',
    ]),

  mk('HESI2.4', 'moderate',
    'In a three-paragraph nursing journal article, Paragraph 1 describes how night-shift circadian misalignment elevates nurse fatigue errors; Paragraph 2 presents controlled study data on 20-minute protected nap pods during 12-hour night shifts; Paragraph 3 addresses manager scheduling concerns and implementation logistics. What is the rhetorical function of **Paragraph 2**?',
    'To provide empirical evidence supporting the efficacy of the proposed intervention',
    [
      'To introduce an unrelated topic about hospital parking garage fees',
      'To retract the patient-safety problem described in Paragraph 1',
      'To list biographical credentials of the journal\'s copy-editing staff',
    ],
    'Following Paragraph 1\'s problem setup, Paragraph 2 supplies **controlled empirical study data** demonstrating that brief protected night-shift naps mitigate fatigue.',
    [
      'protected nap-pod data directly addresses Paragraph 1\'s night-shift fatigue problem.',
      'Paragraph 2 validates an intervention for the problem rather than retracting it.',
      'editorial biographies play no role in Paragraph 2.',
    ]),

  mk('HESI2.4', 'foundational',
    'Who is the intended primary audience for a document titled *"Nursing Policy 4.12: Independent Two-RN Barcode & Pump Rate Verification Prior to High-Alert Heparin Initiation"*?',
    'Licensed inpatient clinical nursing staff administering intravenous anticoagulants',
    [
      'Elementary school students learning basic bicycle helmet safety',
      'Discharged outpatient clients taking daily over-the-counter multivitamins',
      'Architectural contractors pouring concrete hospital foundations',
    ],
    'Terminology such as *"Independent Two-RN Barcode & Pump Rate Verification"* and *"Policy 4.12"* targets **licensed hospital nurses** executing high-alert IV medication safety checks.',
    [
      'pediatric helmet safety is unrelated to inpatient IV heparin protocols.',
      'home multivitamin users do not run dual-RN hospital infusion pumps.',
      'construction contractors do not perform clinical medication verification.',
    ]),

  mk('HESI2.4', 'moderate',
    'Passage: *"When breaking news of an unexpected miscarriage in the emergency department, sit at eye level, turn your pager to silent, use clear compassionate words (\'I am so sorry—there is no heartbeat\') rather than confusing euphemisms (\'The pregnancy didn\'t take\'), and allow unhurried silence for grief."* Which pair captures the author\'s **tone** and **purpose**?',
    'Tone: Compassionate and instructive | Purpose: To guide clinicians in empathetic communication',
    [
      'Tone: Cold and bureaucratic | Purpose: To speed emergency-bay bed-turnover minutes',
      'Tone: Confrontational and angry | Purpose: To reprimand obstetric ultrasound technicians',
      'Tone: Humorous and casual | Purpose: To lighten stressful clinical shift handoffs',
    ],
    'Concrete bedside behaviors (`sit at eye level`, `clear compassionate words`, `unhurried silence`) convey a **compassionate, instructive** tone guiding clinicians through sensitive communication.',
    [
      '`"allow unhurried silence"` directly opposes rushing room turnover.',
      'guidance is supportive and constructive rather than angry or punitive.',
      'bereavement communication requires solemnity and empathy, never humor.',
    ]),

  mk('HESI2.4', 'moderate',
    'Passage: *"First, airborne droplet nuclei smaller than 5 micrometers are inhaled past mucociliary defenses into terminal alveoli. Second, alveolar macrophages phagocytose Mycobacterium tuberculosis bacilli but fail to digest their waxy mycolic-acid cell walls. Third, T-lymphocytes surround infected macrophages within a walled-off granuloma (Ghon tubercle), establishing asymptomatic latent tuberculosis infection."* Which transition strategy organizes this passage?',
    'Sequential biological staging',
    [
      'Spatial left-to-right comparison of two hospitals',
      'Persuasive editorial call for tax reform',
      'Pro-and-con consumer product review',
    ],
    'Explicit ordinal transitions (`"First... Second... Third..."`) trace the step-by-step **chronological/sequential pathogenesis** from inhalation to latent granuloma formation.',
    [
      'no hospitals are compared spatially.',
      'no fiscal policy argument appears.',
      'immunological pathogenesis is not a consumer review.',
    ]),

  mk('HESI2.4', 'challenging',
    'Passage: *"Critics worry that giving patients immediate portal access to radiology and biopsy reports under the 21st Century Cures Act triggers anxiety before oncologists can call. Yet multi-hospital surveys of over 8,000 patients reveal that 95% prefer immediate transparency—even when results are abnormal—provided portals embed plain-language glossaries and an expected clinician callback window."* How does the author handle the opposing viewpoint?',
    'Acknowledges the anxiety concern, then refutes it with survey data and portal safeguards',
    [
      'Ignores all criticisms of open portal notes and claims patients never feel anxious',
      'Concedes that open-results laws should be repealed immediately to protect oncologists',
      'Attacks critics personally without citing any empirical patient survey numbers',
    ],
    'Sentence 1 fairly summarizes the counterargument (`"Critics worry..."`), and Sentence 2 pivots (`"Yet..."`) with empirical survey data (`8,000+ patients, 95% preference`) plus practical support (`glossaries + callback window`).',
    [
      'the author explicitly opens by stating critics\' anxiety concern.',
      'the passage defends immediate portal transparency rather than calling for repeal.',
      'the rebuttal relies on respectful `8,000`-patient survey evidence, not personal attacks.',
    ]),

  mk('HESI2.4', 'foundational',
    'Why does the author include parenthetical values in the sentence *"Normal adult serum potassium ranges narrowly from 3.5 to 5.0 mEq/L, so a hemolyzed lab draw falsely reading 6.4 mEq/L must be recollected immediately if the ECG shows normal T waves"*?',
    'To contrast the normal physiological range against the critical false-high lab value',
    [
      'To prove electrocardiograms are obsolete whenever potassium exceeds 3.5 mEq/L',
      'To instruct phlebotomists to shake blood tubes vigorously to hemolyze red cells',
      'To show that serum potassium below 6.4 mEq/L requires emergency dialysis',
    ],
    'Providing the exact `3.5–5.0 mEq/L` reference interval anchors why `6.4 mEq/L` looks critically elevated—and why discordant normal ECG T-waves point to sample hemolysis (`pseudohyperkalemia`).',
    [
      'the ECG is actively *used* here to assess true myocardial hyperkalemia vs. hemolysis.',
      'shaking tubes *causes* unwanted hemolysis that ruins potassium accuracy!',
      '`3.5–5.0 mEq/L` is normal physiological potassium requiring zero dialysis.',
    ]),
];

module.exports = { HESI_ITEMS_D2 };
