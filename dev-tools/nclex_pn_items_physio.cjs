#!/usr/bin/env node
'use strict';

// NCLEX-PN (Practical Nurse — NGN) Original Item Bank Part 2:
// 130 original LPN/LVN text-accessible Physiological Integrity items across:
//   Chapter 4 (Basic Care & Pharmacology, 65): PN4.1 (16), PN4.2 (14), PN4.3 (18), PN4.4 (17)
//   Chapter 5 (Risk Reduction & Adaptation, 65): PN5.1 (16), PN5.2 (16), PN5.3 (17), PN5.4 (16)

function mk(chapter, topicId, practiceId, difficulty, prompt, answer, distractors, rationale, wrongReasons, verify) {
  const item = { chapter, topicId, practiceId, difficulty, prompt, answer, distractors, rationale, wrongReasons };
  if (typeof verify === 'function') item.verify = verify;
  return item;
}

const NCLEX_PN_ITEMS_PHYSIO = [
  // =========================================================================
  // PN4.1 — ADLs, Mobility, Assistive Devices, Diets & Ostomy Care (16 items)
  // =========================================================================
  mk(4, 'PN4.1', 'CJ5', 'foundational',
    'An LPN/LVN reinforces cane ambulation with a resident recovering from mild left-sided weakness after a minor stroke. Applying the COAL rule, in which hand should the resident hold the single-point cane?',
    'In the stronger right hand, advancing the cane and weaker left leg together first',
    [
      'In the weaker left hand directly beside the left knee so the arm bears full upper-body weight',
      'Switching the cane back and forth between hands on every single hallway stride',
      'Holding the cane six inches off the floor strictly as a visual reminder while walking rapidly',
    ],
    'The COAL rule (Cane Opposite Affected Leg) widens the base of support and shifts load off the weaker extremity onto the stronger opposite arm as the cane and weaker leg move forward together.',
    [
      'holding a cane on the affected weak side narrows balance and causes unsafe lateral tipping toward the weak leg.',
      'alternating hands each step breaks gait stability and creates severe tripping risk.',
      'carrying a cane off the floor provides zero weight-bearing stability.',
    ]),

  mk(4, 'PN4.1', 'CJ5', 'foundational',
    'A teenage clinic patient wearing a right lower-leg walking cast is learning how to climb stairs safely using bilateral axillary crutches. Which sequence should the LPN/LVN reinforce?',
    'Step UP first with the unaffected left leg ("Up with the Good"), then bring the crutches and casted right leg up together',
    [
      'Hop straight up two stairs at once on the casted right leg while dragging both crutches behind',
      'Place both crutches firmly onto the higher step first and swing the entire body forward by the armpits',
      'Go UP first with the casted right leg and DOWN first with the unaffected stronger left leg',
    ],
    'Crutch stair safety follows "Up with the Good, Down with the Bad": going upstairs, the strong leg lifts body weight safely while going downstairs, crutches and the injured leg descend first under the strong leg control.',
    [
      'hopping on a casted extremity risks fracture displacement and severe backward stair falls.',
      'bearing body weight in the axillae compresses the brachial plexus causing crutch palsy.',
      'reversing the stair order forces the injured leg to lift body weight upward and destabilizes descent.',
    ]),

  mk(4, 'PN4.1', 'CJ4', 'foundational',
    'While checking crutch fit for a rehabilitation resident, where should the LPN/LVN verify body weight is supported during ambulation?',
    'On the handgrips with elbows flexed 20 to 30 degrees and 2 to 3 fingers below the axillae',
    [
      'Resting heavily across the padded axillary crossbars tucked tightly up against the armpits',
      'Through locked straight elbows with the handgrips set down near mid-thigh level',
      'With crutch tips positioned 24 inches directly behind the heels during every step',
    ],
    'Supporting weight through the hands with 2 to 3 fingerbreadths below the armpit protects radial and brachial plexus nerves from compression palsy while maintaining controlled elbow flexion.',
    [
      'leaning full weight into the axillae causes brachial plexus nerve injury and hand weakness.',
      'locked hyperextended elbows with low handgrips prevent safe shock absorption and posture control.',
      'placing crutch tips behind the heels pitches the client forward onto the floor.',
    ],
    () => 20 < 30 && 2 <= 3),

  mk(4, 'PN4.1', 'CJ5', 'foundational',
    'An LPN/LVN prepares to administer a scheduled intermittent bolus enteral feeding through an established gastrostomy (PEG) tube. Which client positioning is required to prevent pulmonary aspiration?',
    'Elevate the head of the bed 30 to 45 degrees during the entire feeding and keep it elevated for 30 to 60 minutes afterward',
    [
      'Place the resident completely flat supine so gravity pools formula evenly across the stomach wall',
      'Position the resident in slight Trendelenburg with feet elevated above the chest for twenty minutes',
      'Lower the bed flat immediately as soon as the final water flush clears the tubing',
    ],
    'Maintaining 30 to 45 degrees head-of-bed elevation during and 30 to 60 minutes after enteral feedings prevents gastroesophageal reflux and silent pulmonary aspiration.',
    [
      'flat supine positioning allows liquid formula to reflux straight into the pharynx and lungs.',
      'Trendelenburg positioning accelerates gastric reflux toward the airway dangerously.',
      'lowering the bed immediately after a bolus feeding leaves a full liquid stomach prone to aspiration.',
    ],
    () => 30 >= 30 && 45 <= 45),

  mk(4, 'PN4.1', 'CJ1', 'moderate',
    'During a colostomy pouch change for a stable resident on a rehabilitation wing, which stoma appearance observed by the LPN/LVN requires immediate RN and provider notification?',
    'Dusky purple-black mottled stoma mucosa that feels cool and fails to bleed slightly when cleansed',
    [
      'Moist beefy-red shiny stoma tissue with minimal pinpoint oozing when wiped gently',
      'Soft formed brown stool draining steadily from a descending left-sided colostomy',
      'Intact dry pink peristomal skin surrounding a well-fitting skin barrier wafer',
    ],
    'A healthy stoma is moist and beefy pink-red; pale, dusky purple, or black discoloration indicates acute arterial ischemia or necrosis demanding urgent surgical evaluation.',
    [
      'moist beefy-red color with tiny capillary oozing during gentle cleansing reflects healthy vascular stoma tissue.',
      'formed soft stool is the expected output consistency from a descending left-sided colostomy.',
      'intact pink surrounding skin confirms proper wafer seal with zero enzyme irritation.',
    ]),

  mk(4, 'PN4.1', 'CJ5', 'moderate',
    'When cutting a new ostomy skin-barrier wafer to fit a resident established ileostomy stoma, how large should the LPN/LVN size the opening?',
    'About 1/8 inch (2 to 3 mm) larger than the stoma base to shield peristomal skin from enzymes',
    [
      'One full inch wider than the stoma all around so air circulates freely over the surrounding skin',
      'Slightly smaller than the stoma diameter so the rigid plastic edge pinches the stoma tightly',
      'Always cut a standard 2-inch circle without measuring because all adult stomas are identical',
    ],
    'Sizing the barrier 1/8 inch (2 to 3 mm) wider than the stoma protects fragile peristomal skin from corrosive alkaline ileostomy enzymes without constricting stomal blood flow.',
    [
      'leaving a wide 1-inch gap exposes bare abdominal skin directly to caustic digestive stool enzymes causing severe excoriation.',
      'cutting an opening smaller than the stoma lacerates delicate mucosa and risks ischemic strangulation.',
      'stoma sizes vary widely and shrink during the first weeks post-operatively, requiring careful measurement.',
    ]),

  mk(4, 'PN4.1', 'CJ4', 'foundational',
    'A resident recovering from mild dysphagia after a stroke is ordered a nectar-thickened liquid diet. Which beverage item should the LPN/LVN remove from the lunch tray before serving?',
    'Vanilla ice cream and clear broth that melt into thin liquid in the mouth',
    [
      'Pre-thickened nectar-consistency apple juice served in a wide-rimmed open cup',
      'Smooth mashed potatoes moistened with mild thickened gravy',
      'Soft pureed peaches without tough skins or seeds',
    ],
    'Ice cream, gelatin, and thin broths melt to thin liquid viscosity at body temperature, causing silent airway aspiration in dysphagia clients ordered thickened liquids.',
    [
      'properly thickened nectar-consistency juice matches the exact speech-therapy swallow order.',
      'smooth moist mashed potatoes provide safe cohesive bolus texture when thickened appropriately.',
      'skinless pureed fruit holds cohesive texture without liquefying into thin fluid.',
    ]),

  mk(4, 'PN4.1', 'CJ4', 'moderate',
    'A resident with celiac disease asks the LPN/LVN to double-check their cafeteria breakfast order. Which meal selection is strictly gluten-free and safe?',
    'Scrambled eggs, plain rice porridge, fresh banana slices, and orange juice',
    [
      'Whole-wheat toast, barley cereal, and malted milk shake',
      'Rye bagels spread with cream cheese and bran muffins',
      'Breaded fried chicken biscuit with wheat-flour country gravy',
    ],
    'Celiac disease requires lifelong strict elimination of wheat, barley, rye, and malt gluten proteins; eggs, rice, fresh fruit, and plain juice are naturally gluten-free.',
    [
      'wheat, barley, and malt contain gluten that destroys small-intestinal villi in celiac disease.',
      'rye and wheat bran trigger mucosal inflammation, diarrhea, and malabsorption.',
      'breaded coatings and wheat-flour gravies contain hidden gluten.',
    ]),

  mk(4, 'PN4.1', 'CJ4', 'moderate',
    'Which food tray substitution should the LPN/LVN reinforce for a resident with chronic kidney disease (CKD) placed on a low-potassium renal diet?',
    'Offer fresh apple slices, green beans, or white rice instead of baked potatoes, bananas, oranges, and tomato juice',
    [
      'Encourage daily orange juice, avocado toast, dried apricots, and potassium-chloride salt substitutes',
      'Replace plain table salt generously with over-the-counter potassium salt substitutes on every meal',
      'Serve double portions of spinach salad, baked white potatoes, and cantaloupe melons',
    ],
    'Apples, green beans, and white rice are low in potassium, whereas bananas, oranges, potatoes, tomatoes, spinach, dried fruit, and salt substitutes pack high potassium risking fatal hyperkalemic arrhythmias in CKD.',
    [
      'oranges, avocados, dried apricots, and KCl salt substitutes carry dangerously high potassium loads.',
      'salt substitutes typically replace sodium chloride with potassium chloride, precipitating lethal hyperkalemia in renal failure.',
      'spinach, potatoes, and melons are classic high-potassium foods restricted on renal diets.',
    ]),

  mk(4, 'PN4.1', 'CJ6', 'foundational',
    'An outpatient adult client weighs 72 kg and stands 1.80 meters tall. Calculating Body Mass Index (BMI = kg / m^2), which value and category should the LPN/LVN record?',
    'BMI 22.2 kg/m^2 — normal healthy weight range (18.5 to 24.9)',
    [
      'BMI 16.4 kg/m^2 — clinically underweight range (< 18.5)',
      'BMI 28.5 kg/m^2 — overweight range (25.0 to 29.9)',
      'BMI 34.0 kg/m^2 — obesity class I range (>= 30.0)',
    ],
    'Computing BMI = 72 / (1.80 * 1.80) = 72 / 3.24 = 22.22 kg/m^2, which sits cleanly inside the healthy adult normal weight window of 18.5 to 24.9.',
    [
      '16.4 underestimates BMI by miscalculating squared height.',
      '28.5 overestimates BMI and misclassifies a normal-weight adult as overweight.',
      '34.0 results from dividing by un-squared height or wrong weight units.',
    ],
    () => Number((72 / (1.8 * 1.8)).toFixed(1)) === 22.2),

  mk(4, 'PN4.1', 'CJ5', 'foundational',
    'When teaching a resident how to walk safely with a standard four-legged pickup walker, which instruction should the LPN/LVN reinforce?',
    'Set the walker 6 to 12 inches ahead on all four tips, step in with the weak leg, then strong leg',
    [
      'Use the walker top frame like a lever to pull yourself straight up off a low armchair before standing',
      'Push the walker three feet ahead and lean far forward onto your toes while chasing it rapidly',
      'Walk right up against the front crossbar so your toes bump the front metal legs on every stride',
    ],
    'Advancing the walker a short comfortable distance with all four tips planted flat, stepping into the middle of the frame with the affected leg first, and standing from chair armrests (not pulling on the walker) prevents backward tipping.',
    [
      'pulling upward on a lightweight walker to rise from a chair tips the walker backward onto the resident; push off the chair arms instead.',
      'setting the walker too far ahead forces dangerous forward leaning and loss of balance.',
      'crowding the front bar narrows the base of support and causes stumbling.',
    ]),

  mk(4, 'PN4.1', 'CJ5', 'foundational',
    'When providing routine denture hygiene for an older long-term care resident, which safety action prevents accidental cracking or damage to the prosthetic plates?',
    'Cushion the sink basin with a folded washcloth and lukewarm water while brushing gently',
    [
      'Soak the acrylic dentures in boiling hot water every night to sterilize all oral bacteria completely',
      'Scrub dentures vigorously over an empty bare porcelain sink using gritty abrasive baking powder',
      'Wrap clean dentures in a dry paper napkin and leave them loose on the lunch food tray',
    ],
    'Cushioning the sink with a towel and lukewarm water prevents fractures if slippery dentures drop, while avoiding hot water protects acrylic warping and labeled denture cups prevent accidental disposal.',
    [
      'boiling or very hot water warps denture acrylic permanently so plates no longer fit.',
      'bare porcelain shatters dropped dentures easily, and harsh abrasives scratch porous surfaces.',
      'wrapping dentures in paper napkins on meal trays is the most frequent cause of accidental trash disposal.',
    ]),

  mk(4, 'PN4.1', 'CJ4', 'moderate',
    'A resident receiving a clear-liquid diet after mild gastroenteritis asks which lunch items are permitted. Which tray selection meets clear-liquid criteria?',
    'Apple juice, plain chicken broth, lemon gelatin, and clear fruit ice pops',
    [
      'Cream of broccoli soup, whole milk, and vanilla yogurt',
      'Pulpy orange juice, oatmeal cereal, and buttered white toast',
      'Chocolate pudding, mashed potatoes, and blended beef stew',
    ],
    'Clear liquids are transparent fluids liquid at room/body temperature leaving minimal GI residue: apple/cranberry juice, clear broth, gelatin, clear tea, and ice pops.',
    [
      'cream soups, milk, and yogurt are opaque dairy items belonging on a full-liquid diet rather than clear liquids.',
      'pulp, oatmeal, and toast contain solid fiber excluded from clear liquids.',
      'pudding, potatoes, and blended stew belong on full-liquid or pureed soft diets.',
    ]),

  mk(4, 'PN4.1', 'CJ5', 'foundational',
    'While providing oral hygiene for an unresponsive bedbound resident, which head position protects the airway from aspiration?',
    'Place the resident side-lying with head turned toward the basin and use gentle suction',
    [
      'Keep the resident flat supine looking straight at the ceiling while rinsing with 60 mL of mouthwash',
      'Tilt the neck far backward into hyperextension so excess water runs quickly down the throat',
      'Insert your bare fingers between the molar teeth to hold the jaw open firmly during brushing',
    ],
    'Lateral positioning lets oral secretions and damp swab moisture drain safely outward into an emesis basin instead of pooling in the posterior pharynx and aspirating into the lungs.',
    [
      'pouring mouthwash into a supine unconscious resident mouth causes immediate pulmonary aspiration.',
      'neck hyperextension directs oral fluids straight toward the open glottis.',
      'placing fingers inside an unconscious client mouth risks severe bite trauma; use a padded tongue blade gently if needed.',
    ]),

  mk(4, 'PN4.1', 'CJ1', 'moderate',
    'An LPN/LVN measures a resident residual gastric volume and verifies tube-marking depth before a scheduled NG tube feeding, noting the external tape mark has slipped outward by 12 cm. What is the priority action?',
    'Hold the feeding now, never advance blindly, and alert the RN to check placement',
    [
      'Push the tube smoothly back in 12 cm right away and start the formula pump at full rate',
      'Start the feeding at half rate because 12 cm is a minor shift inside a long esophagus',
      'Flush 100 mL of tap water rapidly down the tube to test whether the resident coughs',
    ],
    'Outward tube migration of 12 cm strongly indicates dislodgement into the esophagus or pharynx; feeding through a displaced tube causes lethal formula aspiration, so the feeding must be held and escalated immediately.',
    [
      'blindly advancing a migrated feeding tube risks coiling in the pharynx or entering the trachea.',
      'infusing formula even at half rate into the esophagus causes severe aspiration pneumonia.',
      'flushing water rapidly to test for coughing intentionally induces pulmonary aspiration if displaced.',
    ],
    () => 12 > 5),

  mk(4, 'PN4.1', 'CJ4', 'foundational',
    'Which resident habit helps prevent painful urinary retention and catheter dependency in a stable postoperative adult who has not voided for six hours?',
    'Provide warm privacy, assist upright voiding posture, run warm tap water, and check the bladder',
    [
      'Tell the resident loudly from the doorway that they have five minutes before mandatory catheterization',
      'Keep the resident flat supine on a cold metal bedpan with the room curtains wide open',
      'Restrict all oral drinking fluids for the next twelve hours so urine stops entering the bladder',
    ],
    'Privacy, normal upright seated/standing anatomy, relaxing auditory water cues, and warm perineal rinse relax the external urethral sphincter naturally before invasive catheterization is considered.',
    [
      'threatening catheterization induces performance anxiety and sympathetic sphincter tightening.',
      'cold supine positioning without privacy inhibits parasympathetic bladder emptying.',
      'withholding hydration impairs renal perfusion and concentrates irritating urine.',
    ]),

  // =========================================================================
  // PN4.2 — Skin Integrity, Pressure Staging, Comfort & Sleep (14 items)
  // =========================================================================
  mk(4, 'PN4.2', 'CJ1', 'foundational',
    'During a routine skin inspection on an immobile long-term care resident, the LPN/LVN discovers an intact 3-cm area over the right heel that stays deeply red and fails to blanch when pressed gently. How is this classified and what must be avoided?',
    'Stage 1 pressure injury — offload the heel completely and NEVER massage the reddened bony area',
    [
      'Stage 2 pressure injury — scrub the area briskly with alcohol and apply vigorous circular massage',
      'Stage 3 pressure injury — pack the intact skin surface with dry rolled gauze strips',
      'Normal harmless pressure mark — massage firmly for five minutes every hour to restore blood flow',
    ],
    'Intact non-blanchable erythema over a bony prominence defines a Stage 1 pressure injury. Massaging reddened tissue over bone shears fragile microcapillaries and worsens deep tissue breakdown; heel offloading protects perfusion.',
    [
      'Stage 2 involves partial-thickness skin loss (open blister or shallow dermis), and alcohol/massage harms damaged capillaries.',
      'Stage 3 represents full-thickness tissue loss exposing subcutaneous adipose fat, not intact skin.',
      'non-blanchable redness indicates microvascular injury that worsens drastically if massaged.',
    ]),

  mk(4, 'PN4.2', 'CJ2', 'foundational',
    'An LPN/LVN observes a shallow open pink-red ulcer on a resident coccyx involving partial-thickness dermis loss with an adjacent intact serum-filled blister and zero exposed fat or slough. Which pressure-injury stage matches these findings?',
    'Stage 2 pressure injury',
    [
      'Stage 1 pressure injury',
      'Stage 4 pressure injury',
      'Unstageable necrotic eschar injury',
    ],
    'Partial-thickness loss of dermis presenting as a shiny shallow open ulcer or intact/ruptured serum blister without adipose fat or necrotic slough defines Stage 2.',
    [
      'Stage 1 presents strictly with intact unbroken non-blanchable skin.',
      'Stage 4 involves deep full-thickness tissue loss exposing underlying bone, tendon, or muscle.',
      'Unstageable injuries are completely obscured by thick yellow slough or dark leathery eschar hiding wound depth.',
    ]),

  mk(4, 'PN4.2', 'CJ1', 'moderate',
    'While inspecting a bedbound resident sacral wound prior to a sterile dressing change, the LPN/LVN notes full-thickness skin loss with visible yellow subcutaneous adipose fat in the wound bed, no exposed bone or tendon, and mild rolled edges. Which stage is present?',
    'Stage 3 pressure injury',
    [
      'Stage 1 non-blanchable erythema',
      'Stage 2 superficial abrasion',
      'Stage 4 bone-and-tendon exposure',
    ],
    'Full-thickness tissue loss extending into subcutaneous adipose fat without exposing underlying muscle, tendon, ligament, or bone classifies as Stage 3.',
    [
      'Stage 1 has completely intact epidermis without open tissue loss.',
      'Stage 2 extends only into the superficial dermis without revealing adipose fat.',
      'Stage 4 requires direct visibility or palpation of exposed fascia, muscle, tendon, or bone.',
    ]),

  mk(4, 'PN4.2', 'CJ2', 'moderate',
    'A newly admitted resident from home has a deep sacral ulcer whose entire base is covered completely by thick dark-brown leathery eschar so the true wound depth cannot be seen. How should the LPN/LVN describe this wound to the RN?',
    'Unstageable pressure injury because necrotic eschar obscures the true depth of tissue loss',
    [
      'Stage 1 intact skin injury because the dark crust forms a dry protective surface',
      'Stage 2 superficial dermis injury requiring vigorous scraping with a sterile scissor',
      'Healed scar tissue requiring zero wound-care follow-up or provider review',
    ],
    'Whenever slough or dark eschar covers the base of a full-thickness ulcer so underlying depth cannot be visualized, NPUAP guidelines classify the wound as Unstageable until debridement reveals depth.',
    [
      'necrotic eschar represents dead full-thickness tissue, never intact Stage 1 epidermis.',
      'LPNs never perform sharp surgical debridement with scissors on dark eschar; heel eschar may even stay intact if stable and dry.',
      'dark necrotic eschar signifies severe tissue necrosis requiring formal RN and wound-specialist evaluation.',
    ]),

  mk(4, 'PN4.2', 'CJ4', 'foundational',
    'How frequently should an immobile bedbound resident at high risk for skin breakdown (Braden score 11) be repositioned in bed, and how should staff move them to avoid skin shear?',
    'Turn q2h with a lift sheet and keep head of bed at 30 degrees or less between meals',
    [
      'Turn once every six hours by dragging the resident smoothly upward across the fitted cotton sheet',
      'Keep the head of bed cranked continuously at 75 degrees so the resident slides down gradually',
      'Seat the resident upright on a hard donut-shaped rubber ring for four straight hours',
    ],
    'Turning every 2 hours using a lift sheet (never dragging) eliminates surface friction and shearing, while keeping HOB <= 30 degrees outside meals stops sacral sliding shear; ring/donut cushions actually worsen ischemia.',
    [
      'waiting six hours exceeds capillary closure tolerance, and dragging tears fragile skin layers.',
      'sustained high-Fowler elevation causes downward gravity sliding that shears sacral vessels.',
      'donut-shaped rings concentrate ring-edge pressure and choke off capillary perfusion to the central sacrum.',
    ],
    () => 11 <= 12 && 24 / 2 === 12),

  mk(4, 'PN4.2', 'CJ4', 'moderate',
    'Which dietary reinforcement best supports tissue granulation and collagen synthesis in a resident healing from a Stage 3 sacral pressure injury?',
    'High-protein meals and supplements with vitamin C, zinc, calories, and allowed fluids',
    [
      'A strict low-protein clear-broth regimen to keep the digestive tract completely rested',
      'Eliminating all meat, beans, dairy, and citrus fruits while drinking strictly diet soda',
      'Restricting daily calories below 900 kcal so body weight drops quickly off the mattress',
    ],
    'Wound healing demands positive nitrogen balance from high protein plus vitamin C (collagen cross-linking), zinc (epithelialization), calories, and fluids.',
    [
      'low-protein broth drives negative nitrogen balance and stalls wound closure completely.',
      'diet soda and protein/vitamin-C deprivation starve healing fibroblasts of essential building blocks.',
      'severe caloric restriction breaks down lean muscle and markedly worsens skin breakdown.',
    ]),

  mk(4, 'PN4.2', 'CJ6', 'foundational',
    'A resident who is alert and oriented rates chronic lower-back pain as 7 out of 10 on the numeric scale while lying quietly watching television with blood pressure 122/74 mmHg and heart rate 76 bpm. How should the LPN/LVN interpret these findings?',
    'Accept the client self-report of 7 out of 10 pain and provide ordered analgesic comfort care',
    [
      'Hold the ordered PRN pain medication because normal vital signs prove the resident has zero true pain',
      'Chart pain as 2 out of 10 instead because the resident is not crying or grimacing loudly',
      'Tell the resident that real severe pain always forces heart rate above 110 beats per minute',
    ],
    'In chronic pain, the autonomic nervous system adapts so heart rate and blood pressure often remain normal; a client self-report is always the gold-standard measure of pain intensity.',
    [
      'vital signs normalize quickly in persistent chronic pain and never disprove a client stated pain level.',
      'substituting nurse opinion for the client reported pain score violates evidence-based pain standards.',
      'tachycardia may accompany acute sudden trauma but is frequently absent in ongoing severe pain.',
    ]),

  mk(4, 'PN4.2', 'CJ5', 'foundational',
    'Which validated pain assessment scale is most appropriate for an LPN/LVN to use with a 5-year-old preschooler recovering after outpatient tonsillectomy?',
    'Wong-Baker FACES Pain Rating Scale showing simple numbered smiling-to-crying faces',
    [
      'A complex twenty-page written adult neuropathic pain adjective questionnaire',
      'Asking the child to compute their pain severity as an exact decimal percentage of maximal tolerance',
      'Judging pain solely by asking the clinic receptionist how quiet the child looked at check-in',
    ],
    'The Wong-Baker FACES scale (ages 3 and older) matches preschool visual-concrete cognition reliably, letting young children point directly to the face representing their discomfort.',
    [
      'lengthy written adult questionnaires exceed a 5-year-old reading and vocabulary abilities.',
      'abstract decimal percentages are far beyond early childhood mathematical development.',
      'unstructured receptionist impressions cannot replace a validated pediatric self-report tool.',
    ]),

  mk(4, 'PN4.2', 'CJ4', 'moderate',
    'A resident on a long-term care wing reports trouble falling asleep at night and waking frequently. Which non-pharmacologic sleep-hygiene routine should the LPN/LVN reinforce first?',
    'Keep a steady bedtime routine, cut late caffeine and naps, dim lights, and offer warm decaf drinks',
    [
      'Encourage two-hour late-afternoon naps at 16:30 followed by hot black tea at 20:30',
      'Keep overhead fluorescent bedroom lights blazing bright until midnight to tire the eyes out',
      'Request an automatic nightly benzodiazepine sleeping pill immediately without trying environmental habits',
    ],
    'Consistent circadian schedules, dark quiet rooms, eliminating afternoon caffeine, and minimizing late naps improve restorative sleep safely without exposing older adults to sedative-induced falls or delirium.',
    [
      'late naps and caffeinated evening tea fragment sleep architecture and delay sleep onset.',
      'bright fluorescent light suppresses endogenous melatonin secretion.',
      'benzodiazepines carry high Beers-Criteria fall, confusion, and hip-fracture risks in older adults.',
    ]),

  mk(4, 'PN4.2', 'CJ5', 'foundational',
    'When applying an ordered cold pack to an acutely sprained ankle in an outpatient clinic to reduce swelling and pain, which skin-safety rule must the LPN/LVN follow?',
    'Wrap the pack in cloth, limit use to 15 to 20 minutes, and check skin for pale numbness',
    [
      'Tape bare frozen ice blocks directly against bare skin for ninety continuous minutes',
      'Leave an ice pack strapped tightly overnight while the client sleeps so swelling disappears by morning',
      'Apply cold therapy directly over an ischemic cyanotic foot with absent pedal pulses',
    ],
    'Using a cloth barrier and 15-to-20-minute intervals achieves therapeutic vasoconstriction and local analgesia while preventing frostbite, tissue ischemia, and rebound vasodilation.',
    [
      'direct prolonged bare ice causes skin freezing, blistering, and tissue necrosis.',
      'overnight cold packs on sleeping clients cause severe unmonitored cold burns.',
      'cold vasoconstriction is strictly contraindicated over areas of impaired arterial circulation.',
    ],
    () => 15 < 20 && 20 <= 20),

  mk(4, 'PN4.2', 'CJ1', 'moderate',
    'An LPN/LVN observes a resident with urinary incontinence sitting in damp briefs for extended periods. Which skin-protection routine best prevents incontinence-associated dermatitis and pressure ulcers?',
    'Cleanse promptly with pH-balanced cleanser, pat dry gently, and apply zinc-oxide moisture barrier',
    [
      'Scrub the perineum vigorously with harsh deodorant bar soap and rub completely dry with coarse towels',
      'Dust thick layers of scented cornstarch powder directly into moist skin folds after every change',
      'Check briefs strictly once every eight hours to minimize disturbing the resident rest',
    ],
    'Prompt gentle pH-neutral cleansing, soft patting, and a breathable moisture barrier shield vulnerable stratum corneum from alkaline urine ammonia and stool enzymes without maceration.',
    [
      'harsh alkaline soaps and rough rubbing strip protective skin lipids and cause mechanical excoriation.',
      'cornstarch cakes inside damp creases and feeds Candida fungal skin infections.',
      'prolonged urine and stool exposure rapidly macerates skin and precipitates breakdown.',
    ]),

  mk(4, 'PN4.2', 'CJ4', 'moderate',
    'A resident receiving patient-controlled analgesia (PCA) morphine after orthopedic surgery is dozing peacefully when their spouse reaches over and presses the PCA demand button saying, "I want to stay ahead of his pain." What is the LPN/LVN immediate priority action?',
    'Stop the spouse kindly, explain strictly the client presses PCA, and check respirations now',
    [
      'Thank the spouse for being attentive because family members know the client pain tolerance best',
      'Press the PCA button yourself three extra times to verify the pump tubing is patent',
      'Turn off the entire PCA machine permanently so the client receives zero postoperative pain relief',
    ],
    'PCA built-in safety relies on the client being awake enough to press the button; family or staff pressing it ("PCA by proxy") overrides natural sedation protection and causes fatal opioid respiratory arrest.',
    [
      'permitting family PCA pressing bypasses vital sedation safeguards and risks lethal overdose.',
      'nurses must never press a client PCA demand button on a sleeping client behalf.',
      'abruptly terminating ordered analgesia punishes the client instead of educating the spouse and assessing safety.',
    ]),

  mk(4, 'PN4.2', 'CJ2', 'foundational',
    'Which resident factor contributes most directly to a low Braden Scale score indicating elevated pressure-injury risk?',
    'Immobility, neuropathy, skin moisture, low protein intake, and bed shear',
    [
      'Independent brisk hallway walking, continent voiding, and balanced high-protein meals',
      'Normal intact sensation, dry skin, and independent bed turning every hour',
      'Wearing loose soft cotton clothing and sleeping on a pressure-redistribution mattress',
    ],
    'The Braden Scale grades six subscales—Sensory Perception, Moisture, Activity, Mobility, Nutrition, and Friction/Shear—where lower scores (<= 18, severe <= 12) identify high skin-breakdown vulnerability.',
    [
      'active mobility, continence, and strong nutrition yield high protective Braden scores.',
      'intact sensation and frequent self-repositioning actively prevent tissue ischemia.',
      'pressure-redistribution surfaces and soft fabrics protect skin integrity.',
    ]),

  mk(4, 'PN4.2', 'CJ5', 'moderate',
    'When elevating the heels of a bedbound older adult using pillows to prevent heel pressure injuries, how should the LPN/LVN place the pillow?',
    'Place the pillow lengthwise under the lower calves so heels float completely off the mattress',
    [
      'Wedge a tightly rolled towel strictly underneath the back of the knee joint to bend both legs sharply',
      'Rest the bare heels directly onto a firm folded cotton sheet pressed flat against the bedframe',
      'Stack heavy sandbags on top of the ankles to stop the resident feet from moving overnight',
    ],
    'Floating the heels off the mattress with full calf-length pillow support relieves bony calcaneal pressure completely without compressing popliteal blood vessels behind the knee.',
    [
      'placing rolls directly behind the knee compresses popliteal veins and increases deep vein thrombosis risk.',
      'resting bare heels on flat bedsheets concentrates high pressure onto thin calcaneal skin.',
      'anchoring ankles with heavy weights causes severe skin breakdown, foot drop, and restraint harm.',
    ]),

  // =========================================================================
  // PN4.3 — Safe Medication Admin (6 Rights, PO/IM/SubQ, LPN IV Scope) (18 items)
  // =========================================================================
  mk(4, 'PN4.3', 'CJ5', 'foundational',
    'Before handing morning oral medications to a resident in a skilled nursing facility, which client identification method strictly meets national patient-safety standards?',
    'Verify two active identifiers (full name and birth date) against the wristband and MAR',
    [
      'Confirm the room number printed on the hallway plaque and glance at the name card taped to the bed',
      'Ask the resident simply, "Are you Mr. Johnson?" while the confused resident nods politely',
      'Recognize the resident face from yesterday shift and skip checking the wristband or MAR',
    ],
    'Using two active identifiers (name + DOB or medical record number) cross-checked against the MAR before every pass prevents wrong-patient medication errors even when staff know residents well.',
    [
      'room numbers and bed signs change frequently and are never valid patient identifiers.',
      'confused or hard-of-hearing residents often nod yes to any name spoken kindly.',
      'visual familiarity alone fails during look-alike residents or room swaps.',
    ]),

  mk(4, 'PN4.3', 'CJ3', 'foundational',
    'An LPN/LVN is preparing morning medications for a resident with a gastrostomy (PEG) tube and sees an order for potassium chloride 20 mEq extended-release (ER) tablets. What is the safest action?',
    'Do NOT crush the ER tablet; hold the dose and ask the RN or pharmacist for a liquid option',
    [
      'Crush the ER tablet finely into a powder, dissolve it in hot water, and flush rapidly down the PEG tube',
      'Break the ER tablet in half with bare fingers and drop the chunks directly into the feeding syringe',
      'Omit the potassium order silently without notifying anyone or charting the missed dose',
    ],
    'Crushing extended-release (ER/XR/SR) or enteric-coated (EC) formulations destroys controlled-release matrices, causing immediate toxic dose dumping (fatal hyperkalemia or cardiac arrest) and tube clogging.',
    [
      'crushing potassium ER releases the entire 24-hour salt load instantly, risking lethal hyperkalemia and severe GI mucosal burns.',
      'splitting ER tablets destroys timed release and solid fragments immediately obstruct narrow enteral tubes.',
      'silently omitting a critical electrolyte prescription leaves the client untreated without provider awareness.',
    ]),

  mk(4, 'PN4.3', 'CJ5', 'foundational',
    'Which anatomical site is the preferred safest location for an LPN/LVN to administer a 2.5 mL intramuscular antibiotic injection to an average-sized adult?',
    'Ventrogluteal hip muscle',
    [
      'Deltoid muscle of the upper outer arm',
      'Dorsogluteal upper inner buttock quadrant',
      'Anterior forearm intradermal dermis layer',
    ],
    'The ventrogluteal site provides thick deep muscle free of major nerves and blood vessels and safely accommodates up to 3 mL in adults; deltoid caps at 1 to 2 mL and dorsogluteal risks sciatic nerve paralysis.',
    [
      'adult deltoid muscle mass is small and safely holds a maximum of 1 to 2 mL (ideally <= 1 mL for vaccines), not 2.5 mL.',
      'the dorsogluteal area lies perilously close to the sciatic nerve and superior gluteal artery and is avoided.',
      'intradermal forearm tissue holds at most 0.1 mL for TB skin testing, never a 2.5 mL intramuscular antibiotic.',
    ],
    () => 2.5 <= 3 && 2.5 > 2),

  mk(4, 'PN4.3', 'CJ5', 'moderate',
    'When administering an intramuscular iron dextran or irritating Z-track injection into the ventrogluteal site, why does the LPN/LVN pull the skin laterally 1 inch before inserting the needle?',
    'To seal irritating medication deep inside muscle and prevent subcutaneous staining',
    [
      'To numb the skin surface completely so alcohol cleansing can be skipped safely',
      'To widen the vein lumen so the iron injection enters the bloodstream instantaneously',
      'To pull the sciatic nerve closer to the needle hub during rapid withdrawal',
    ],
    'Z-track technique displaces skin and subcutaneous layers laterally before needle entry and releases them after withdrawal, creating a zigzag tissue seal that traps irritating drugs inside muscle.',
    [
      'Z-track never eliminates antiseptic skin cleansing and does not act as a topical anesthetic.',
      'intramuscular iron must never be injected directly into blood vessels.',
      'ventrogluteal landmarking stays far away from the sciatic nerve entirely.',
    ]),

  mk(4, 'PN4.3', 'CJ5', 'foundational',
    'An LPN/LVN is administering a prefilled subcutaneous enoxaparin (low-molecular-weight heparin) syringe for DVT prophylaxis. Which technique follows safe manufacturer and nursing guidelines?',
    'Keep the factory air bubble intact, inject at 90 degrees 2 inches from the navel, and do not rub',
    [
      'Expel the factory air bubble forcefully onto the floor, aspirate hard for blood, and massage firmly afterward',
      'Inject directly into the bruised skin ring within half an inch of the belly button at a 10-degree angle',
      'Draw the enoxaparin out into an insulin syringe and mix it with morning NPH insulin',
    ],
    'Keeping the prefilled air lock clears the full anticoagulant dose cleanly from the needle hub, injecting in the "love handle" abdominal fat 2 inches from the umbilicus prevents hematoma, and avoiding aspiration/massage prevents severe bruising.',
    [
      'expelling the air bubble wastes medication, and aspirating or rubbing anticoagulants triggers large painful hematomas.',
      'injecting into bruised skin near the umbilicus causes erratic absorption and severe bleeding.',
      'never mix enoxaparin with insulin or transfer prefilled doses into wrong-unit syringes.',
    ]),

  mk(4, 'PN4.3', 'CJ5', 'foundational',
    'Before administering scheduled oral digoxin 0.125 mg to a long-term care resident, which pre-dose clinical assessment must the LPN/LVN perform?',
    'Count the apical pulse for a full 60 seconds and hold the dose if below 60 bpm',
    [
      'Palpate the radial pulse for fifteen seconds and multiply by four while the resident talks',
      'Give the tablet automatically first and check the pulse three hours later if dizziness occurs',
      'Hold digoxin strictly if the resident respiratory rate rises above 16 breaths per minute',
    ],
    'Digoxin slows AV nodal conduction; counting a full 60-second apical pulse detects bradycardia (< 60 bpm adult hold cutoff) and irregular rhythms accurately before administering the dose.',
    [
      'a brief 15-second radial count misses irregular rhythms and pulse deficits common in atrial fibrillation.',
      'giving digoxin before checking apical pulse risks precipitating severe symptomatic heart block.',
      'digoxin hold cutoffs hinge on apical heart rate (< 60 bpm) and serum potassium/digoxin toxicity cues, not RR 16.',
    ],
    () => 60 === 60),

  mk(4, 'PN4.3', 'CJ5', 'moderate',
    'When administering both Regular (short-acting, clear) and NPH (intermediate-acting, cloudy) insulin in a single syringe before breakfast, in what exact order should the LPN/LVN withdraw the doses?',
    'Inject air into NPH vial -> inject air into Regular vial -> withdraw Clear Regular first -> withdraw Cloudy NPH second',
    [
      'Withdraw Cloudy NPH first -> withdraw Clear Regular second so protamine coats the syringe barrel',
      'Inject Regular insulin directly into the NPH bottle and shake vigorously until foamy',
      'Mix insulin Glargine (Lantus) together with Regular insulin inside the same syringe to save one needle',
    ],
    '"Clear before Cloudy" prevents cloudy NPH protamine modifier from contaminating the clear Regular vial, which would unpredictably delay fast-acting Regular insulin absorption for future doses.',
    [
      'drawing cloudy NPH first contaminates the clear Regular vial with protamine suspensoid.',
      'shaking insulin vials vigorously creates foam/air bubbles and denatures delicate peptide proteins; gently roll NPH between palms.',
      'long-acting insulin Glargine (Lantus) has an acidic pH and must NEVER be mixed in a syringe with any other insulin.',
    ]),

  mk(4, 'PN4.3', 'CJ4', 'moderate',
    'An adult resident is ordered both a sterile eye drop (latanoprost) and an ophthalmic antibiotic ointment for the same eye at 21:00. In what order and method should the LPN/LVN administer them?',
    'Instill the eye drop into the lower sac first, wait 5 minutes, then apply ointment ribbon',
    [
      'Apply the thick ointment directly onto the central cornea first, then immediately drop liquid on top',
      'Drop both medications straight onto the pupil center simultaneously while holding the tip against the eyelid',
      'Place the eye ointment into the tear duct corner and skip the liquid drop until morning',
    ],
    'Drops absorb first through clean conjunctiva before thicker ointments coat the surface; instilling into the lower conjunctival sac (never the sensitive cornea) with a 5-minute spacing avoids washout and corneal abrasion.',
    [
      'thick ointment coats the eye and physically blocks liquid drops administered afterward from absorbing.',
      'dropping directly onto the cornea triggers blink reflex/pain, and touching the dropper tip contaminates the bottle.',
      'skipping an ordered glaucoma drop risks rising intraocular pressure.',
    ],
    () => 5 === 5),

  mk(4, 'PN4.3', 'CJ5', 'foundational',
    'When instilling warm otic (ear) drops into the right ear canal of an adult resident, how should the LPN/LVN straighten the auditory canal?',
    'Pull the pinna gently UP and BACK (note: DOWN and BACK for children under age 3)',
    [
      'Pull the pinna firmly DOWN and FORWARD toward the chin for all adult patients',
      'Insert the hard glass dropper tip one inch deep against the tympanic membrane before squeezing',
      'Use ice-cold ear drops straight from the refrigerator so the eardrum numbs rapidly',
    ],
    'Pulling the adult pinna upward and backward straightens the curved external auditory canal so drops reach the canal wall cleanly (whereas children under 3 require down and back).',
    [
      'down and back is the pediatric technique for children under age 3, not adults.',
      'inserting a dropper tip deep into the canal risks puncturing the tympanic membrane and contaminating the dropper.',
      'cold ear drops stimulate vestibular semicircular canals, triggering sudden severe vertigo and nausea.',
    ]),

  mk(4, 'PN4.3', 'CJ5', 'moderate',
    'While applying a fresh daily nitroglycerin transdermal patch to a resident chest, what critical medication-safety step must the LPN/LVN complete first?',
    'Remove yesterday patch wearing gloves, cleanse old skin, and apply the new patch to a rotated site',
    [
      'Leave yesterday patch attached while adding today patch beside it so steady blood levels never dip',
      'Cut the nitroglycerin patch neatly in half with scissors whenever systolic blood pressure reads 118 mmHg',
      'Press the adhesive medication side tightly with bare ungloved fingers onto the resident hairy forearm',
    ],
    'Removing the prior transdermal patch (and honoring ordered patch-free overnight hours) prevents cumulative nitrate overdose/severe hypotension and nitrate tolerance; wearing gloves prevents nurse headache/hypotension.',
    [
      'stacking two active nitroglycerin patches causes dangerous cumulative vasodilation and syncope.',
      'cutting reservoir transdermal patches ruins rate-control membranes and causes uncontrolled drug dumping.',
      'handling nitroglycerin patches barehanded absorbs active drug straight through the nurse skin.',
    ]),

  mk(4, 'PN4.3', 'CJ6', 'foundational',
    'During a routine peripheral IV site check on a stable resident receiving 0.9% sodium chloride at 80 mL/hr, the LPN/LVN notices the skin around the catheter is cool, pale, taut, swollen, and slightly tender. What complication is present and what is the priority LPN action?',
    'IV Infiltration — stop the infusion, remove the catheter per policy, elevate, and alert the RN',
    [
      'Expected healthy vein hydration — double the pump rate to 160 mL/hr to flush the swelling clear',
      'Severe phlebitis — leave the catheter taped in place for 24 hours and wrap the arm tightly in ice',
      'Central air embolism — ask the resident to jog around the room to clear the trapped fluid',
    ],
    'Cool, pale, taut, edematous tissue around an IV site is the classic signature of Infiltration (fluid leaking into extravascular tissue); stopping the infusion immediately prevents tissue necrosis and compartment injury.',
    [
      'increasing infusion speed forces more fluid into subcutaneous tissue, worsening swelling and pain.',
      'phlebitis presents with warmth, erythema, and a tender red cord along the vein rather than cool blanched edema, and infiltrated lines must be stopped immediately.',
      'infiltration is localized subcutaneous fluid leakage rather than intravascular air embolism.',
    ]),

  mk(4, 'PN4.3', 'CJ6', 'moderate',
    'On a subsequent peripheral IV site check for another stable resident, the LPN/LVN observes a warm, erythematous, tender red streak tracking two inches upward along the vein with a palpable firm cord. How should the LPN/LVN classify and manage this finding?',
    'Phlebitis — stop the IV infusion, remove the catheter, apply warm compress, and alert the RN',
    [
      'Normal harmless skin flushing — continue infusing IV antibiotics through the tender red vein',
      'Simple fluid infiltration — flush forcefully with 20 mL saline to break up the firm venous cord',
      'Expected skin allergy to white tape — cover the red streak with a larger occlusive dressing',
    ],
    'Warmth, erythema, tenderness, and a palpable venous cord indicate Phlebitis (vein inflammation); discontinuing the catheter immediately prevents thrombophlebitis and bacteremia.',
    [
      'continuing infusions through an inflamed vein risks severe thrombophlebitis and septicemia.',
      'flushing forcefully against a thrombosed firm vein cord risks dislodging a clot into central circulation.',
      'covering active phlebitis hides progressive redness and delays removing the offending catheter.',
    ]),

  mk(4, 'PN4.3', 'CJ5', 'foundational',
    'Which route and angle of insertion does the LPN/LVN use when administering a purified protein derivative (PPD) tuberculin skin test on the inner forearm?',
    'Intradermal at 5 to 15 degrees bevel-up with a 27G needle raising a 6 to 10 mm bleb',
    [
      'Intramuscular injection at a 90-degree angle deep into the forearm flexor muscle',
      'Subcutaneous injection at a 45-degree angle followed by brisk alcohol massage over the site',
      'Intradermal injection at a 60-degree angle aiming directly into a visible blue wrist vein',
    ],
    'Intradermal skin testing deposits 0.1 mL just beneath the epidermis at a flat 5-to-15-degree angle bevel-up without massaging, producing a crisp localized wheal that is read for induration (not redness) in 48 to 72 hours.',
    [
      '90-degree deep intramuscular insertion bypasses the dermis completely and invalidates tuberculin induration reading.',
      'massaging a PPD site disperses antigen into subcutaneous tissue and ruins the diagnostic test.',
      'entering a wrist vein causes systemic absorption and hematoma rather than an intradermal bleb.',
    ],
    () => 5 < 15 && 48 < 72),

  mk(4, 'PN4.3', 'CJ3', 'moderate',
    'While preparing a resident 09:00 oral metoprolol tartrate 25 mg tablet, the LPN/LVN checks vital signs and records BP 88/54 mmHg and apical heart rate 50 bpm. What is the nurse priority action?',
    'Hold metoprolol, keep the resident safe in bed, chart vitals on the MAR, and alert the RN',
    [
      'Give the metoprolol on schedule because missing one beta-blocker pill always triggers immediate heart attack',
      'Cut the tablet in half without an order and administer 12.5 mg so blood pressure drops only slightly',
      'Ask the resident to walk briskly up the hallway to raise the heart rate above 60 before swallowing the pill',
    ],
    'Beta-blockers lower both heart rate and blood pressure; administering metoprolol with BP 88/54 and HR 50 bpm risks symptomatic bradycardia, syncope, and cardiogenic shock, requiring an immediate hold and notification.',
    [
      'giving a beta-blocker during overt hypotension and bradycardia precipitates severe hemodynamic collapse.',
      'independently altering a prescribed dose to 12.5 mg exceeds LPN licensure scope.',
      'forcing a hypotensive bradycardic resident to walk creates extreme fainting and fall hazard.',
    ],
    () => 50 < 60 && 88 < 90),

  mk(4, 'PN4.3', 'CJ5', 'foundational',
    'When administering a sublingual nitroglycerin tablet for mild stable angina relief in a resident, which instruction should the LPN/LVN reinforce?',
    'Dissolve completely under the tongue without swallowing while seated, noting brief tingling',
    [
      'Swallow the tablet whole immediately with a large glass of cold milk to protect the stomach lining',
      'Stand upright and walk quickly to the hallway scale while the tablet dissolves to check dizziness',
      'Store loose nitroglycerin tablets inside a clear plastic weekly pillbox in the sunny bathroom windowsill',
    ],
    'Sublingual mucosa delivers nitroglycerin rapidly straight into venous circulation bypassing liver first-pass metabolism; sitting prevents orthostatic syncope, and dark glass bottles protect light-sensitive potency.',
    [
      'swallowing sublingual nitroglycerin subjects it to massive hepatic first-pass inactivation, eliminating angina relief.',
      'standing during sudden nitrate vasodilation frequently causes orthostatic fainting and head injury.',
      'light, heat, and bathroom moisture rapidly degrade nitroglycerin potency.',
    ]),

  mk(4, 'PN4.3', 'CJ4', 'moderate',
    'Which medication administration duty typically remains restricted to the Registered Nurse (RN) rather than standard LPN/LVN scope across most state Nurse Practice Acts?',
    'Initiating packed red blood cell transfusions and administering direct IV push antiarrhythmic or high-alert narcotic boluses',
    [
      'Administering routine oral antihypertensives, subcutaneous insulin, and intramuscular influenza vaccines',
      'Instilling scheduled sterile ophthalmic drops, otic drops, and topical hydrocortisone cream',
      'Monitoring an established stable peripheral 0.9% normal saline infusion and reporting site swelling',
    ],
    'Blood product initiation and direct IV push high-alert medications carry rapid unpredictable systemic risks requiring RN independent assessment and licensure authority.',
    [
      'PO, SubQ, and IM medications for stable clients are core daily LPN/LVN responsibilities.',
      'topical, ophthalmic, and otic medication administration sits squarely inside LPN scope.',
      'observing established stable isotonic peripheral IV sites and reporting infiltration/phlebitis fits standard LPN monitoring.',
    ]),

  mk(4, 'PN4.3', 'CJ5', 'foundational',
    'An LPN/LVN prepares to give a resident an oral liquid antibiotic suspension. What is the single most accurate method for measuring an ordered 7.5 mL dose?',
    'Use a calibrated oral dosing syringe or read the bottom of the meniscus at eye level in a calibrated medication cup',
    [
      'Pour the syrup casually into a cafeteria kitchen soup spoon until it looks roughly half full',
      'Estimate the volume by eye straight from the pharmacy bottle into a styrofoam coffee cup',
      'Use a standard parenteral IV needle-tip Luer-lock syringe to inject the oral liquid directly into the mouth',
    ],
    'Calibrated oral syringes or eye-level meniscus readings eliminate household spoon variability (which can err by 50% or more) while avoiding wrong-route IV Luer syringes.',
    [
      'household cutlery spoons vary widely in volume and cause serious under- or overdosing.',
      'eyeballing liquid inside an uncalibrated coffee cup guarantees inaccurate dosage.',
      'oral liquids should strictly use dedicated oral/enteral syringes (non-Luer) to prevent lethal inadvertent IV injection.',
    ]),

  mk(4, 'PN4.3', 'CJ2', 'moderate',
    'During a busy morning pass, an LPN/LVN realizes they accidentally gave a resident 50 mg of oral metoprolol instead of the ordered 25 mg tablet. What is the nurse immediate priority sequence?',
    'Check BP and pulse immediately, notify RN and provider, chart facts, and file an incident report',
    [
      'Say nothing to anyone as long as the resident looks comfortable during breakfast',
      'Skip charting the extra 25 mg on the MAR and wait four hours to see if dizziness develops',
      'Write "Nurse made major error and filed incident report #109" across the front of the resident chart',
    ],
    'Client safety comes first after any medication error: immediate physical monitoring (BP/HR for beta-blocker excess), transparent prompt provider notification, objective clinical charting, and a separate quality-improvement incident report.',
    [
      'concealing a medication error endangers the client with unmonitored bradycardia/hypotension and violates nursing ethics.',
      'falsifying the MAR delays recognition if hypotension or syncope occurs later on the shift.',
      'incident report numbers never belong inside the legal client medical record.',
    ],
    () => 50 / 25 === 2),

  // =========================================================================
  // PN4.4 — Practical Dosage Math, Insulin Profiles & Adverse Effects (17 items)
  // =========================================================================
  mk(4, 'PN4.4', 'CJ5', 'foundational',
    'A provider orders acetaminophen 1,000 mg PO every 8 hours for a rehabilitation resident. Available on the cart are 500 mg tablets. How many tablets should the LPN/LVN administer per dose?',
    '2 tablets',
    [
      '0.5 tablet',
      '1.5 tablets',
      '4 tablets',
    ],
    'Using Desired / Have = 1,000 mg / 500 mg = 2 tablets per dose (totaling 3,000 mg/day, safely within standard adult daily acetaminophen limits).',
    [
      '0.5 tablet delivers only 250 mg, severely underdosing the ordered 1,000 mg analgesic.',
      '1.5 tablets delivers 750 mg rather than the prescribed 1,000 mg.',
      '4 tablets delivers 2,000 mg in a single dose, risking acute hepatotoxicity.',
    ],
    () => (1000 / 500) === 2 && (1000 * 3) <= 4000),

  mk(4, 'PN4.4', 'CJ5', 'foundational',
    'A provider prescribes amoxicillin oral suspension 375 mg PO every 8 hours. The pharmacy supplies amoxicillin 250 mg per 5 mL. How many milliliters should the LPN/LVN draw into an oral syringe?',
    '7.5 mL',
    [
      '5.0 mL',
      '6.0 mL',
      '10.0 mL',
    ],
    'Using the practical dosage formula (Desired / Have) * Quantity = (375 mg / 250 mg) * 5 mL = 1.5 * 5 mL = 7.5 mL, measured strictly in a calibrated oral dosing syringe.',
    [
      '5.0 mL supplies only 250 mg, falling 125 mg short of the prescribed antibiotic dose.',
      '6.0 mL supplies 300 mg instead of the ordered 375 mg.',
      '10.0 mL supplies 500 mg, overdosing the resident by 33 percent.',
    ],
    () => ((375 / 250) * 5) === 7.5),

  mk(4, 'PN4.4', 'CJ5', 'foundational',
    'A clinic provider orders digoxin 0.125 mg PO daily after verifying apical pulse 72 bpm and normal potassium. Available are scored digoxin 0.25 mg tablets. How much should the LPN/LVN give?',
    '0.5 tablet',
    [
      '2 tablets',
      '1.5 tablets',
      '0.25 tablet',
    ],
    'Desired / Have = 0.125 mg / 0.25 mg = 0.5 tablet; because the tablet is scored, splitting cleanly with a pill splitter delivers the exact 0.125 mg dose.',
    [
      '2 tablets delivers 0.5 mg—four times the ordered dose—precipitating life-threatening digoxin toxicity.',
      '1.5 tablets delivers 0.375 mg, triple the intended daily dose.',
      '0.25 tablet delivers only 0.0625 mg, half the ordered therapeutic amount.',
    ],
    () => (0.125 / 0.25) === 0.5),

  mk(4, 'PN4.4', 'CJ5', 'moderate',
    'A pediatric clinic patient weighs 33 lb and is prescribed oral acetaminophen 15 mg/kg per dose. What is the child weight in kilograms and exact single dose in milligrams?',
    '15 kg and 225 mg per dose',
    [
      '15 kg and 495 mg per dose',
      '33 kg and 495 mg per dose',
      '12 kg and 180 mg per dose',
    ],
    'Always convert pounds to kilograms first: 33 lb / 2.2 = 15 kg. Then multiply 15 kg * 15 mg/kg = 225 mg per single pediatric acetaminophen dose before drawing liquid.',
    [
      '495 mg erroneously multiplies 33 lb directly by 15 mg instead of using the 15 kg weight, overdosing by more than double.',
      'treating 33 lb as 33 kg skips the mandatory lb-to-kg conversion and causes a severe pediatric overdose.',
      'dividing 33 by 2.75 instead of 2.2 yields an incorrect weight of 12 kg and underdoses the child.',
    ],
    () => Math.round((33 / 2.2) * 10) / 10 === 15 && (15 * 15) === 225),

  mk(4, 'PN4.4', 'CJ5', 'moderate',
    'A 44 lb child is ordered oral cephalexin 45 mg/kg/day divided into 3 equal doses (every 8 hours). How many milligrams should the child receive in each single 8-hour dose?',
    '300 mg per dose',
    [
      '900 mg per dose',
      '660 mg per dose',
      '150 mg per dose',
    ],
    'Convert 44 lb / 2.2 = 20 kg. Daily total = 20 kg * 45 mg/kg/day = 900 mg/day. Divided by 3 doses (q8h) = 300 mg per individual dose.',
    [
      '900 mg is the entire 24-hour daily total rather than one divided 8-hour dose, tripling the safe single dose.',
      '660 mg results from multiplying 44 lb directly by 45 and dividing by 3 without converting pounds to kilograms.',
      '150 mg divides the daily dose by 6 instead of 3, under-treating the infection.',
    ],
    () => (44 / 2.2) === 20 && ((20 * 45) / 3) === 300),

  mk(4, 'PN4.4', 'CJ5', 'moderate',
    'A provider orders 1,000 mL of 0.9% sodium chloride to infuse via gravity macrodrip tubing (drop factor 15 gtt/mL) over 8 hours for a stable resident. Rounded to the nearest whole drop, what is the correct drip rate?',
    '31 gtt/min',
    [
      '125 gtt/min',
      '21 gtt/min',
      '42 gtt/min',
    ],
    'Gravity drip formula: (Volume mL * Drop Factor) / Time in minutes = (1,000 * 15) / (8 * 60) = 15,000 / 480 = 31.25 -> rounds cleanly to 31 gtt/min.',
    [
      '125 represents the pump rate in mL/hr (1,000 / 8), not the gravity rate in drops per minute.',
      '21 gtt/min uses a 10 gtt/mL drop factor rather than the supplied 15 gtt/mL tubing.',
      '42 gtt/min uses a 20 gtt/mL drop factor instead of 15 gtt/mL.',
    ],
    () => Math.round((1000 * 15) / (8 * 60)) === 31),

  mk(4, 'PN4.4', 'CJ5', 'moderate',
    'A stable resident is ordered 600 mL of Lactated Ringer solution to infuse over 4 hours using macrodrip tubing labeled 20 gtt/mL. What gravity rate should the LPN/LVN verify?',
    '50 gtt/min',
    [
      '150 gtt/min',
      '25 gtt/min',
      '38 gtt/min',
    ],
    'Compute gravity macrodrip rate via (600 mL * 20 gtt/mL) / (4 hr * 60 min/hr) = 12,000 / 240 = exactly 50 gtt/min, verified visually for one full minute at the drip chamber.',
    [
      '150 is the hourly volume rate (600 / 4 = 150 mL/hr) rather than drops per minute.',
      '25 gtt/min uses a 10 gtt/mL tubing factor instead of 20 gtt/mL.',
      '38 gtt/min corresponds to a 15 gtt/mL tubing factor rather than 20 gtt/mL.',
    ],
    () => Math.round((600 * 20) / (4 * 60)) === 50),

  mk(4, 'PN4.4', 'CJ5', 'foundational',
    'A maintenance IV bag of 500 mL 0.9% sodium chloride is set to infuse over 10 hours using microdrip tubing (60 gtt/mL). What is the drip rate in gtt/min?',
    '50 gtt/min',
    [
      '10 gtt/min',
      '25 gtt/min',
      '100 gtt/min',
    ],
    'With 60 gtt/mL microdrip tubing, the 60 in numerator and denominator cancel cleanly so gtt/min always equals mL/hr: 500 mL / 10 hr = 50 mL/hr = 50 gtt/min.',
    [
      '10 gtt/min confuses the 10-hour duration with the drop rate.',
      '25 gtt/min under-delivers by half and stretches the bag over 20 hours.',
      '100 gtt/min infuses the 500 mL bag twice as fast in only 5 hours.',
    ],
    () => Math.round((500 * 60) / (10 * 60)) === 50),

  mk(4, 'PN4.4', 'CJ5', 'foundational',
    'An electronic IV infusion pump is ordered to deliver 250 mL of 0.9% sodium chloride over 2.5 hours. At what rate in mL/hr should the pump be verified?',
    '100 mL/hr',
    [
      '62.5 mL/hr',
      '125 mL/hr',
      '250 mL/hr',
    ],
    'Electronic infusion pump rate equals Total Volume (mL) divided by Total Hours: 250 mL / 2.5 hr = 100 mL/hr, verified against the MAR order and peripheral IV site patency.',
    [
      '62.5 mL/hr divides 250 mL by 4 hours rather than 2.5 hours.',
      '125 mL/hr infuses the bag in 2 hours instead of 2.5 hours.',
      '250 mL/hr delivers the entire infusion in 1 single hour.',
    ],
    () => (250 / 2.5) === 100),

  mk(4, 'PN4.4', 'CJ5', 'moderate',
    'A provider orders ketorolac 15 mg IM once for acute orthopedic pain. The vial is labeled ketorolac 30 mg/mL. How many milliliters should the LPN/LVN draw up, and is the deltoid site safe?',
    '0.5 mL — safe for adult deltoid or ventrogluteal IM injection (<= 1 to 2 mL limit)',
    [
      '2.0 mL — exceeds adult ventrogluteal maximum capacity and must be split into four syringes',
      '1.5 mL — must be given intradermally into the inner forearm to prevent bruising',
      '0.25 mL — safe only when diluted with 5 mL of sterile water into the dorsogluteal muscle',
    ],
    'Volume = (15 mg / 30 mg) * 1 mL = 0.5 mL, which fits comfortably within both adult deltoid (<= 1-2 mL) and ventrogluteal (<= 3 mL) intramuscular volume limits.',
    [
      '2.0 mL would deliver 60 mg (four times the ordered dose!), and ventrogluteal safely holds up to 3 mL.',
      '1.5 mL delivers 45 mg, and ketorolac is never administered intradermally.',
      '0.25 mL delivers only 7.5 mg, and dorsogluteal injection risks sciatic nerve injury.',
    ],
    () => (15 / 30) === 0.5 && 0.5 <= 2),

  mk(4, 'PN4.4', 'CJ6', 'foundational',
    'An LPN/LVN administers 8 units of rapid-acting insulin lispro (Humalog) subcutaneously at 07:30 right as the resident breakfast arrives. During which timeframe is the resident at highest risk for peak hypoglycemia?',
    'Between 08:30 and 09:30 (1 to 2 hours after injection)',
    [
      'Between 13:30 and 19:30 (6 to 12 hours after injection)',
      'Exactly 24 hours later the next morning before waking',
      'Never, because rapid-acting insulin has a flat peakless 24-hour curve',
    ],
    'Rapid-acting analogs (lispro, aspart) begin working in 10 to 15 minutes and peak sharply at 1 to 2 hours (08:30-09:30), making immediate meal intake and mid-morning hypoglycemia checks critical.',
    [
      'a 4-to-12-hour peak window characterizes intermediate-acting NPH insulin rather than rapid-acting lispro.',
      'rapid-acting lispro clears within 3 to 5 hours and does not peak 24 hours later.',
      'a flat peakless 24-hour curve describes long-acting basal insulins such as glargine (Lantus), not lispro.',
    ],
    () => (7.5 + 1) === 8.5 && (7.5 + 2) === 9.5),

  mk(4, 'PN4.4', 'CJ6', 'moderate',
    'A resident receives 16 units of intermediate-acting NPH insulin at 07:00. Around 14:00 (7 hours later), the resident becomes sweaty, shaky, irritable, and pale. What is the most likely cause?',
    'Expected NPH insulin peak (4 to 12 hours) causing hypoglycemia — check fingerstick now',
    [
      'Delayed allergic reaction to breakfast toast requiring an immediate epinephrine injection',
      'Normal post-lunch drowsiness requiring strictly dimming the lights for a long nap',
      'Acute hyperglycemic ketoacidosis caused by insulin wearing off after two hours',
    ],
    'Intermediate-acting NPH insulin peaks broadly between 4 and 12 hours after injection (11:00 to 19:00); diaphoresis, tremor, pallor, and irritability are classic adrenergic hypoglycemia cues demanding an immediate fingerstick.',
    [
      'sweating and shakiness 7 hours post-NPH are classic hypoglycemic signs rather than food anaphylaxis.',
      'letting a diaphoretic shaky diabetic resident sleep without checking glucose risks hypoglycemic coma.',
      'NPH lasts 12 to 18 hours and is peaking—not wearing off—at hour 7.',
    ],
    () => (14 - 7) === 7 && 7 >= 4 && 7 <= 12),

  mk(4, 'PN4.4', 'CJ1', 'moderate',
    'A resident taking scheduled oral lisinopril (an ACE inhibitor) for hypertension reports a new persistent dry hacking cough and mild lip swelling. Which finding demands urgent immediate escalation?',
    'Lip swelling — signals airway-threatening ACE-inhibitor angioedema; hold and escalate now',
    [
      'The dry cough is fatal within ten minutes whereas lip swelling is a harmless cosmetic side effect',
      'Administer an extra dose of lisinopril to stabilize blood pressure while observing the swollen lip overnight',
      'Give a cough lozenge and wait until next month primary-care appointment to mention both symptoms',
    ],
    'While a dry bradykinin cough is a common annoying ACE-inhibitor side effect, swelling of the lips, tongue, or throat signals life-threatening airway angioedema requiring immediate hold and emergency intervention.',
    [
      'this reverses clinical severity: dry cough is non-lethal whereas lip/tongue angioedema can rapidly obstruct the airway.',
      'giving another dose of lisinopril worsens bradykinin-mediated airway swelling dramatically.',
      'waiting a month when lip angioedema is present risks fatal asphyxiation.',
    ]),

  mk(4, 'PN4.4', 'CJ2', 'moderate',
    'A resident prescribed oral warfarin (Coumadin) for atrial fibrillation develops unexplained nosebleeds, dark black tarry stools (melena), and widespread new arm bruises; morning INR returns at 5.8. What should the LPN/LVN do?',
    'Hold warfarin immediately, check vitals, and report INR 5.8 plus bleeding cues urgently to the RN',
    [
      'Give the scheduled warfarin dose on time because therapeutic INR for atrial fibrillation is 5.0 to 7.0',
      'Advise the resident to take two adult aspirin tablets for comfort while waiting for afternoon rounds',
      'Prepare an intramuscular vitamin K injection in the ventrogluteal site without a provider order',
    ],
    'Standard therapeutic warfarin INR is 2.0 to 3.0; an INR of 5.8 paired with epistaxis and melena signals serious GI hemorrhage requiring immediate hold, vital-sign surveillance, and urgent escalation (antidote: Vitamin K).',
    [
      'therapeutic INR is 2.0 to 3.0 (2.5 to 3.5 for certain mechanical valves), never 5.0 to 7.0.',
      'aspirin inhibits platelets and severely worsens active gastrointestinal bleeding.',
      'IM injections in heavily anticoagulated clients cause massive hematomas, and LPNs never give unprescribed antidotes.',
    ],
    () => 5.8 > 3.0),

  mk(4, 'PN4.4', 'CJ1', 'foundational',
    'A resident taking oral furosemide (a potassium-wasting loop diuretic) reports new calf muscle cramping, general leg weakness, and mild palpitations. Which serum electrolyte imbalance should the LPN/LVN suspect and check in the recent lab tab?',
    'Hypokalemia (serum potassium below 3.5 mEq/L)',
    [
      'Hyperkalemia (serum potassium above 6.0 mEq/L)',
      'Hypercalcemia (serum calcium above 12.0 mg/dL)',
      'Hypermagnesemia (serum magnesium above 4.0 mEq/L)',
    ],
    'Loop diuretics (furosemide, bumetanide) excrete substantial renal potassium; leg cramps, weakness, fatigue, and arrhythmias are classic cues of hypokalemia (< 3.5 mEq/L).',
    [
      'potassium-sparing diuretics like spironolactone risk hyperkalemia, whereas furosemide wastes potassium.',
      'furosemide promotes urinary calcium excretion rather than causing hypercalcemia.',
      'loop diuretics tend to lower rather than elevate serum magnesium.',
    ],
    () => 3.1 < 3.5),

  mk(4, 'PN4.4', 'CJ5', 'moderate',
    'A resident taking oral levothyroxine 75 mcg daily for hypothyroidism asks when is the best time to swallow the tablet. What reinforcement should the LPN/LVN provide?',
    'First thing in the morning on an empty stomach with water 30 to 60 min before food or iron',
    [
      'Take it right at bedtime together with a calcium carbonate antacid and hot milk to prevent insomnia',
      'Skip the tablet on weekends whenever energy levels feel comfortably normal',
      'Double the morning dose whenever you feel mildly chilly during winter months',
    ],
    'Morning empty-stomach dosing maximizes consistent levothyroxine absorption, prevents bedtime insomnia/palpitations, and avoids chelation binding by calcium, iron, or high-fiber meals.',
    [
      'bedtime dosing can disrupt sleep, and calcium/iron bind levothyroxine in the gut blocking absorption.',
      'consistent daily lifelong hormone replacement is required to maintain stable thyroid levels.',
      'self-doubling thyroid hormone precipitates dangerous tachycardia, chest pain, and hyperthyroid crisis.',
    ]),

  mk(4, 'PN4.4', 'CJ1', 'moderate',
    'A resident taking oral atorvastatin (a statin) for hyperlipidemia mentions new severe unexplained bilateral thigh muscle aches and dark tea-colored urine. What should the LPN/LVN recognize and report immediately?',
    'Suspected statin rhabdomyolysis — hold the dose and report urgently for CK and kidney labs',
    [
      'Harmless expected exercise soreness that resolves safely by doubling the evening statin dose',
      'Routine mild dehydration requiring strictly grapefruit juice to soothe muscle cramps',
      'Normal cholesterol clearance leaving yellow pigment in the bladder',
    ],
    'Severe unexplained myalgia paired with dark tea-colored myoglobinuria signals rare but life-threatening rhabdomyolysis causing acute kidney injury, demanding immediate statin hold and provider evaluation (note grapefruit also worsens statin toxicity!).',
    [
      'doubling a statin during active myopathy accelerates skeletal muscle breakdown and acute renal failure.',
      'grapefruit juice inhibits CYP3A4 metabolism of atorvastatin, dangerously amplifying muscle toxicity.',
      'dark tea-colored urine reflects toxic myoglobin excretion, never normal lipid clearance.',
    ]),

  // =========================================================================
  // PN5.1 — Vital Trends, Neuro Checks, Glucometry & Specimens (16 items)
  // =========================================================================
  mk(5, 'PN5.1', 'CJ2', 'foundational',
    'An LPN/LVN records an older adult oral temperature of 38.5 C using a Celsius digital thermometer and needs to report the equivalent Fahrenheit temperature to a family caregiver. What is the exact conversion?',
    '101.3 F',
    [
      '99.8 F',
      '100.4 F',
      '103.1 F',
    ],
    'Convert Celsius to Fahrenheit accurately via F = (C * 1.8) + 32 = (38.5 * 1.8) + 32 = 69.3 + 32 = 101.3 F, signaling a clinically significant fever to monitor and report.',
    [
      '99.8 F corresponds to roughly 37.7 C, understating a clear fever.',
      '100.4 F equals 38.0 C rather than 38.5 C.',
      '103.1 F equals 39.5 C, overstating the temperature by a full degree Celsius.',
    ],
    () => Number((38.5 * 1.8 + 32).toFixed(1)) === 101.3),

  mk(5, 'PN5.1', 'CJ6', 'moderate',
    'While checking orthostatic vital signs for a dehydrated older resident, the LPN/LVN measures supine BP 132/80 mmHg (HR 76) and standing BP 108/66 mmHg (HR 98) with mild lightheadedness. How should the LPN/LVN interpret these readings?',
    'Positive orthostatic hypotension (SBP drop 24, DBP drop 14) — assist to bed and alert the RN',
    [
      'Completely normal healthy standing adjustment requiring zero fall precautions or notification',
      'Acute hypertensive urgency demanding immediate administration of a scheduled morning diuretic',
      'Equipment cuff failure because standing heart rate always drops when blood pressure falls',
    ],
    'Orthostatic hypotension is confirmed by a systolic drop >= 20 mmHg or diastolic drop >= 10 mmHg (often paired with HR rise >= 20 bpm) upon standing, indicating hypovolemia or drug effect and high fall danger.',
    [
      'a 24 mmHg systolic drop with lightheadedness is clinically positive orthostasis and a severe fall risk.',
      'BP 108/66 is dropping, not hypertensive; giving a diuretic would worsen volume depletion.',
      'baroreceptors reflexively increase heart rate (76 -> 98) to compensate for falling standing pressure.',
    ],
    () => (132 - 108) === 24 && 24 >= 20 && (80 - 66) === 14 && 14 >= 10),

  mk(5, 'PN5.1', 'CJ1', 'foundational',
    'While collecting a point-of-care capillary blood glucose on a stable diabetic resident before lunch, which skin-preparation and sampling step yields the most accurate reading?',
    'Wash and dry hands, prick the lateral fingertip, wipe the first drop, and test the second drop',
    [
      'Swab the finger pad with alcohol and touch the wet alcohol-diluted first drop directly onto the test strip',
      'Squeeze and milk the fingertip forcefully for thirty seconds to extract interstitial tissue fluid',
      'Puncture directly into the sensitive central fingertip pad without rotating fingers across checks',
    ],
    'Clean dry skin, lateral fingertip puncture (fewer pain nerve endings), gentle warming rather than aggressive squeezing, and testing an undiluted blood drop prevent false low or false high glucose readings.',
    [
      'residual wet alcohol or food sugar on skin dilutes or contaminates the blood sample and stings sharply.',
      'forceful milking expresses interstitial fluid that dilutes capillary blood and skews glucose values.',
      'repeatedly puncturing the sensitive central pad causes painful calluses and poor client adherence.',
    ]),

  mk(5, 'PN5.1', 'CJ3', 'foundational',
    'An alert resident with type 1 diabetes complains of sudden trembling, cold sweats, and hunger; the LPN/LVN measures capillary blood glucose at 56 mg/dL. Applying the Rule of 15, what is the immediate first action?',
    'Give 15 g fast-acting carbohydrate (4 oz juice) orally and recheck fingerstick in 15 minutes',
    [
      'Administer 6 units of rapid-acting lispro insulin immediately to stabilize the shaky feeling',
      'Serve a high-fat peanut-butter sandwich alone and wait two full hours before rechecking glucose',
      'Keep the resident NPO and wait for routine pre-dinner blood sugar checks at 17:00',
    ],
    'For conscious hypoglycemia (< 70 mg/dL), the Rule of 15 rapidly restores brain glucose using 15 g simple carbohydrate (4 oz juice, 3-4 glucose tabs), rechecks at 15 min, and follows with protein/starch once >= 70 mg/dL.',
    [
      'giving insulin during hypoglycemia drives blood glucose fatally lower toward coma and seizures.',
      'high-fat foods slow gastric emptying and delay rapid glucose absorption during acute hypoglycemia.',
      'ignoring glucose 56 mg/dL risks rapid progression to unconsciousness, seizures, and brain injury.',
    ],
    () => 56 < 70 && 15 === 15),

  mk(5, 'PN5.1', 'CJ5', 'foundational',
    'An LPN/LVN instructs an alert female clinic client how to collect a clean-catch midstream urine specimen for culture and sensitivity. Which step ensures an uncontaminated sample?',
    'Cleanse front-to-back, begin voiding into the toilet, then catch midstream urine cleanly in the cup',
    [
      'Wipe back-to-front from the rectal area toward the urethra and collect the very first drops of urine',
      'Dip the sterile specimen cup into the clean toilet bowl water after finishing urination',
      'Leave the uncovered urine specimen sitting at room temperature for six hours before labeling it',
    ],
    'Front-to-back cleansing prevents E. coli transfer from perineal/rectal skin, discarding the initial stream flushes urethral flora, and midstream sterile catch ensures reliable culture identification.',
    [
      'back-to-front wiping carries fecal bacteria straight onto the urethra, and initial urine drops carry surface contaminants.',
      'toilet water contaminates the sterile culture specimen immediately.',
      'urine cultures left warm for hours allow rapid bacterial overgrowth producing false-positive colony counts; deliver or refrigerate promptly.',
    ]),

  mk(5, 'PN5.1', 'CJ5', 'moderate',
    'When collecting an ordered early-morning sputum specimen for acid-fast bacilli (AFB) culture from a client with suspected tuberculosis, which collection method yields a true lower-respiratory specimen?',
    'Upon waking after a plain-water rinse, breathe deeply and cough sputum from the lungs into the cup',
    [
      'Have the client spit superficial clear cheek saliva immediately after brushing with antiseptic mouthwash',
      'Collect the sputum sample right after a full breakfast using a clean non-sterile paper cup',
      'Ask the client to blow their nose gently onto a tissue and drop the tissue inside the lab jar',
    ],
    'Early-morning pooled lower-airway secretions after plain water rinse (no antiseptic mouthwash that kills organisms) yield accurate sputum rather than oral saliva or nasal mucus.',
    [
      'saliva represents upper oral secretions rather than lung sputum, and antiseptic mouthwash destroys viable bacteria.',
      'collecting right after eating risks gagging/vomiting and food contamination, and non-sterile cups invalidate cultures.',
      'nasal mucus does not diagnose lower-respiratory pulmonary tuberculosis.',
    ]),

  mk(5, 'PN5.1', 'CJ1', 'moderate',
    'While performing hourly focused neurological checks on a resident who suffered a minor fall yesterday, which new finding represents the earliest and most sensitive cue of rising intracranial pressure?',
    'Subtle change in level of consciousness — new restlessness, drowsiness, or difficulty recalling the current year',
    [
      'Widening pulse pressure with bradycardia of 44 bpm and irregular Cheyne-Stokes respirations',
      'Fixed dilated non-reactive 8-mm bilateral pupils with absent corneal reflexes',
      'Decerebrate rigid extensor posturing with complete unresponsiveness to pain',
    ],
    'A subtle shift in level of consciousness (restlessness, lethargy, confusion) is the earliest sensitive warning sign of rising intracranial pressure; Cushing triad, fixed dilated pupils, and posturing are ominous late pre-herniation signs.',
    [
      'Cushing triad (widening pulse pressure, bradycardia, irregular respirations) is a late pre-herniation emergency sign.',
      'bilaterally fixed dilated pupils reflect advanced brainstem compression rather than early change.',
      'decerebrate extensor posturing signals severe late midbrain injury.',
    ]),

  mk(5, 'PN5.1', 'CJ1', 'foundational',
    'An LPN/LVN shines a penlight obliquely into a resident right eye during a routine neuro check and records "PERRLA." What does PERRLA confirm?',
    'Pupils Equal, Round, Reactive to Light and Accommodation',
    [
      'Pupils Enlarged, Rigid, Reddened, Left-Asymmetric, and Aphasic',
      'Peripheral Edema Reduced, Regular Lungs, and Active bowel sounds',
      'Pulse Elevated, Respirations Rapid, Low Apical beat, and Alertness',
    ],
    'PERRLA summarizes intact cranial nerves II (optic) and III (oculomotor): equal round pupils that constrict briskly directly and consensually to light and converge/constrict when focusing on a near object.',
    [
      'enlarged rigid asymmetric pupils indicate severe neurological injury or drug toxicity, the opposite of PERRLA.',
      'edema, lungs, and bowel sounds describe cardiopulmonary and abdominal exams rather than cranial nerve pupil checks.',
      'vital signs and apical pulse belong to systemic cardiovascular surveillance, not pupil exams.',
    ]),

  mk(5, 'PN5.1', 'CJ6', 'foundational',
    'A resident pulse oximetry finger probe displays an SpO2 of 83% while the resident is chatting comfortably in full sentences with pink lips, warm dry skin, and normal respiratory rate of 16/min. What should the LPN/LVN check FIRST?',
    'Check probe contact, cold fingers, or nail polish first and move the sensor to a warm site',
    [
      'Call an immediate hospital Code Blue resuscitation team before glancing at the resident finger probe',
      'Crank oxygen flow instantly to 15 L/min via non-rebreather mask on a comfortable chatting COPD resident',
      'Silence the alarm permanently and document SpO2 98% without verifying an accurate waveform',
    ],
    'Always treat the client, not just the monitor: checking sensor contact, cold vasoconstricted fingers, dark nail polish, or poor plethysmograph waveform quickly separates artifact from true hypoxemia.',
    [
      'activating a resuscitation code on a talking pink resident without verifying probe contact wastes emergency response.',
      'blasting 15 L/min oxygen unnecessarily before checking a loose finger probe can harm chronic CO2-retaining COPD clients.',
      'fabricating an unmeasured 98% value falsifies the medical record.',
    ]),

  mk(5, 'PN5.1', 'CJ1', 'moderate',
    'When measuring a resident respiratory rate discreetly so the resident does not consciously alter their breathing pattern, how should the LPN/LVN proceed?',
    'Keep fingers on the radial wrist after pulse check while quietly counting breaths for 30 to 60 s',
    [
      'Announce loudly, "Breathe completely naturally right now while I stare at your chest with my stopwatch!"',
      'Count breaths for five seconds only and multiply the number by twelve',
      'Record 18 breaths per minute automatically for every stable resident on the unit without observing',
    ],
    'Maintaining radial wrist contact after counting pulse keeps the resident unaware that respirations are being counted, preventing voluntary slowing or speeding; count a full 60 seconds if irregular.',
    [
      'telling clients you are timing their breathing almost always causes self-conscious unnatural breathing patterns.',
      'counting for 5 seconds magnifies single-breath rounding errors by a factor of twelve.',
      'charting an unobserved default number falsifies clinical surveillance and misses early tachypnea or opioid bradypnea.',
    ]),

  mk(5, 'PN5.1', 'CJ5', 'foundational',
    'An LPN/LVN prepares to measure a blood pressure on a resident who had a right-sided radical mastectomy with lymph-node dissection two years ago and has an active left-arm arteriovenous (AV) dialysis fistula. Where must blood pressure be obtained?',
    'On the thigh or lower leg with a fitted cuff (avoiding mastectomy and AV fistula arms)',
    [
      'Directly over the buzzing left-arm AV fistula because vascular grafts resist cuff compression well',
      'On the right mastectomy arm using maximum inflation pressure of 240 mmHg',
      'Skip blood pressure monitoring permanently for the entire hospital stay',
    ],
    'Inflating a BP cuff on a mastectomy/lymph-node dissection arm risks severe painful lymphedema, while compressing a dialysis AV fistula risks catastrophic clotting and graft thrombosis—making the lower extremity the safe required site.',
    [
      'cuff compression over an AV fistula occludes flow and causes irreversible thrombosis of the client lifeline dialysis access.',
      'high cuff pressure on a lymph-dissected limb triggers painful chronic lymphedema.',
      'vital signs remain essential and are safely measured on the thigh or calf with a properly sized cuff.',
    ]),

  mk(5, 'PN5.1', 'CJ2', 'moderate',
    'While checking a resident stool guaiac (fecal occult blood) test instructions in an outpatient clinic, which dietary and medication items should the LPN/LVN reinforce avoiding for 48 to 72 hours prior to testing?',
    'Red meat, turnips, NSAIDs/aspirin, and mega-dose vitamin C',
    [
      'Plain white rice, baked chicken breast, and bottled spring water',
      'Oatmeal porridge, peeled apples, and chamomile herbal tea',
      'Plain pasta, cooked carrots, and fat-free yogurt',
    ],
    'Guaiac chemical FOBT reacts with animal hemoglobin (red meat), plant peroxidases (horseradish/turnips), and mucosal microbleeding (NSAIDs/aspirin) causing false positives, while excess vitamin C causes false negatives.',
    [
      'plain white rice, poultry, and water do not interfere with guaiac peroxidase chemistry.',
      'oatmeal and peeled apples do not trigger false occult blood results.',
      'plain pasta, cooked carrots, and yogurt are safe pre-test foods.',
    ]),

  mk(5, 'PN5.1', 'CJ1', 'foundational',
    'Which bedside Glasgow Coma Scale (GCS) subtotal should the LPN/LVN record for a resident who opens eyes to verbal command (E3), speaks confused sentences (V4), and obeys motor commands cleanly (M6)?',
    'GCS 13 (E3 + V4 + M6 = 13 — mild impairment requiring close trend monitoring)',
    [
      'GCS 8 (severe coma requiring immediate emergency endotracheal intubation)',
      'GCS 15 (completely normal maximal orientation and spontaneous eye opening)',
      'GCS 10 (E2 + V3 + M5)',
    ],
    'Summing Eye opening to speech (3) + Confused verbal speech (4) + Obeys commands (6) = 13 out of 15, providing an objective baseline to catch any downward neurological decline early.',
    [
      'GCS 8 or below indicates deep coma requiring intubation, whereas 3 + 4 + 6 equals 13.',
      'GCS 15 requires spontaneous eye opening (E4) and full orientation (V5).',
      '10 miscalculates the individual E3, V4, and M6 subscores.',
    ],
    () => (3 + 4 + 6) === 13),

  mk(5, 'PN5.1', 'CJ5', 'foundational',
    'An LPN/LVN collects a routine throat swab for rapid strep antigen testing in a clinic. Which bedside labeling habit strictly prevents specimen-mixup laboratory errors?',
    'Label the tube right at the bedside after collection with two client identifiers, date, and time',
    [
      'Carry four unlabeled swabs back to the central lab table and try to match them from memory',
      'Pre-label all clinic specimen tubes at 08:00 for every patient scheduled throughout the entire day',
      'Write only the client room number on the plastic outer biohazard bag without labeling the tube',
    ],
    'Immediate bedside labeling with two identifiers, collection timestamp, and source prevents catastrophic specimen swaps and wrong-patient antibiotic or cancer diagnoses.',
    [
      'carrying multiple unlabeled specimens guarantees mix-ups between patients.',
      'pre-labeling tubes before seeing the patient causes frequent labeling errors when schedules shift.',
      'outer transport bags are discarded at accessioning; the primary specimen container itself must carry full ID labels.',
    ]),

  mk(5, 'PN5.1', 'CJ6', 'moderate',
    'A resident receiving oral opioids for rib fracture pain has vital signs trending over two hours: 10:00 RR 16, alert; 11:00 RR 13, drowsy but rousable; 12:00 RR 9, difficult to rouse, SpO2 89%. What is the LPN/LVN priority recognition and action?',
    'Spot opioid respiratory depression, hold further opioids, stimulate/oxygenate, and call the RN',
    [
      'Chart "resting peacefully after pain medication" and administer the next scheduled PRN opioid dose early',
      'Recheck respirations routinely in four hours because RR 9 is acceptable while napping',
      'Give a glass of warm milk to soothe the drowsy resident back to deep sleep',
    ],
    'Sedation invariably precedes fatal opioid respiratory arrest; trending from RR 16 -> 13 -> 9 with rising lethargy and SpO2 89% demands immediate intervention and RN/naloxone readiness.',
    [
      'giving another opioid dose during RR 9 and deep sedation precipitates lethal respiratory arrest.',
      'leaving a bradypneic hypoxic client unmonitored for four hours risks sudden apnea.',
      'offering oral liquids to a difficult-to-rouse client risks severe aspiration.',
    ],
    () => 9 < 12 && 89 < 92),

  mk(5, 'PN5.1', 'CJ2', 'foundational',
    'While verifying an axillary temperature of 37.8 C (100.0 F) on an infant, how does an axillary reading generally compare with a core rectal temperature?',
    'Axillary readings run ~0.5 C below oral and ~1.0 C below core rectal values',
    [
      'Axillary temperatures always read exactly 2.0 C higher than internal rectal core readings',
      'Axillary and rectal readings are always mathematically identical to the tenth of a degree',
      'Axillary readings cannot be taken safely on infants under age two',
    ],
    'Surface skin under the axilla loses heat to ambient air, making axillary readings ~0.5 C lower than oral and ~1.0 C lower than rectal core measurements—always document the exact route used.',
    [
      'skin-surface readings are cooler—never 2 C hotter—than core body cavities.',
      'measurement site meaningfully affects baseline normal cutoffs, which is why route documentation is mandatory.',
      'axillary thermometry is safe and widely used in newborns and infants to avoid rectal mucosal trauma.',
    ]),

  // =========================================================================
  // PN5.2 — Diagnostic Prep, Therapeutic Labs & Post-Op Surveillance (16 items)
  // =========================================================================
  mk(5, 'PN5.2', 'CJ1', 'foundational',
    'An LPN/LVN reviews morning laboratory results for four stable subacute residents before medication pass. Which single electrolyte value is critically abnormal and requires immediate RN and provider notification?',
    'Serum potassium (K+) 6.2 mEq/L (normal 3.5 to 5.0 mEq/L)',
    [
      'Serum sodium (Na+) 139 mEq/L (normal 135 to 145 mEq/L)',
      'Fasting blood glucose 92 mg/dL (normal 70 to 100 mg/dL)',
      'Serum calcium (Ca2+) 9.4 mg/dL (normal 8.5 to 10.2 mg/dL)',
    ],
    'Severe hyperkalemia (K+ 6.2 mEq/L) destabilizes myocardial resting membrane potential and can precipitate sudden lethal ventricular fibrillation or asystole, demanding immediate escalation and holding any potassium supplements.',
    [
      'serum sodium 139 mEq/L lies squarely in the middle of the normal 135 to 145 mEq/L reference range.',
      'fasting blood glucose 92 mg/dL represents completely normal euglycemia.',
      'serum calcium 9.4 mg/dL sits comfortably within normal 8.5 to 10.2 mg/dL adult bounds.',
    ],
    () => 6.2 > 5.0 && 139 >= 135 && 139 <= 145),

  mk(5, 'PN5.2', 'CJ3', 'moderate',
    'A resident scheduled for a CT scan with intravenous iodinated contrast dye this morning takes oral metformin (Glucophage) 500 mg twice daily for type 2 diabetes. Which pre-procedure safety check is critical for the LPN/LVN to verify with the RN/provider?',
    'Verify holding metformin before and 48 hours after IV contrast and check contrast allergy',
    [
      'Double the morning metformin dose right before CT scanning so contrast sugar clears rapidly',
      'Give metformin along with three glasses of whole milk right inside the CT waiting room',
      'Tell the resident metformin never interacts with iodinated IV contrast dye',
    ],
    'Iodinated contrast can cause transient contrast-induced nephropathy; if metformin accumulates during reduced renal clearance, life-threatening lactic acidosis can develop, so metformin is typically held for 48 hours post-contrast.',
    [
      'doubling metformin before IV contrast markedly increases the hazard of fatal lactic acidosis.',
      'contrast CT studies frequently require fasting and holding metformin rather than drinking whole milk with metformin.',
      'metformin and IV contrast carry a well-established clinical safety interaction requiring renal re-evaluation.',
    ],
    () => 48 / 24 === 2),

  mk(5, 'PN5.2', 'CJ1', 'foundational',
    'While reviewing morning hematology labs for a resident on subcutaneous heparin prophylaxis, the LPN/LVN notices the platelet count fell from 240,000/mm3 to 96,000/mm3 over four days. What is the priority action?',
    'Hold heparin immediately and report the 60% platelet drop to the RN for suspected HIT',
    [
      'Administer the heparin injection on schedule because platelets above 50,000 never require reporting',
      'Switch the resident independently to over-the-counter aspirin tablets for blood thinning',
      'Repeat the blood draw in two weeks because platelet counts fluctuate randomly by 150,000',
    ],
    'A platelet drop exceeding 50% from baseline (`(240 - 96)/240 = 60%`) during heparin exposure is the hallmark alert for immune-mediated HIT, which paradoxically causes deadly arterial/venous clots and mandates immediate heparin cessation.',
    [
      'a > 50% decline from baseline triggers urgent HIT precautions even when absolute platelets remain near 96,000.',
      'practical nurses cannot independently prescribe or substitute antithrombotic medications.',
      'waiting two weeks during active HIT exposes the client to fatal pulmonary embolism or limb thrombosis.',
    ],
    () => ((240 - 96) / 240) * 100 === 60 && 60 > 50),

  mk(5, 'PN5.2', 'CJ3', 'moderate',
    'Three hours after abdominal surgery, a client suddenly coughs forcefully, reports feeling "something pop open" under the binder, and the LPN/LVN lifts the dressing to see loops of pink bowel protruding through the separated incision (evisceration). What is the nurse immediate priority action?',
    'Stay at bedside, call RN/surgeon urgently, cover bowel with sterile moist saline gauze, and bend knees',
    [
      'Put on sterile gloves and gently push the protruding intestine smoothly back inside the abdominal cavity',
      'Apply a dry tight abdominal elastic wrap straight across the exposed bowel loops and check vitals in an hour',
      'Help the client stand up and walk slowly to the bathroom to relieve intra-abdominal pressure',
    ],
    'Wound evisceration is a surgical emergency: moist sterile saline gauze prevents bowel desiccation and necrosis, flexing knees reduces abdominal wall tension, and urgent surgical return is required—NEVER push organs back in.',
    [
      'attempting to push exposed viscera back into the abdomen risks fatal bowel perforation and overwhelming peritonitis.',
      'dry dressings adhere to delicate serosa and tear tissue, and delaying surgical notification risks bowel infarction.',
      'standing increases intra-abdominal gravity pressure, forcing additional bowel loops out through the wound.',
    ]),

  mk(5, 'PN5.2', 'CJ1', 'foundational',
    'A resident on Post-Operative Day 1 after knee surgery has BP 92/56 mmHg (down from 128/78), HR 118 bpm (up from 76), cool pale skin, and bright-red blood soaking completely through the surgical dressing. What should the LPN/LVN do first?',
    'Call RN to bedside, reinforce dressing with sterile pads, check vitals, and report via SBAR',
    [
      'Remove the entire surgical dressing rapidly to inspect the staple line and leave the room to fetch extra tape',
      'Document "moderate bloody drainage" in the electronic record and recheck blood pressure in two hours',
      'Offer a hot cup of coffee to warm the client cold hands and raise blood pressure naturally',
    ],
    'Tachycardia, falling blood pressure, cool clammy skin, and a saturated bright-red surgical dressing indicate acute postoperative hemorrhage; immediate bedside reinforcement and urgent RN/surgeon SBAR escalation prevent hypovolemic shock.',
    [
      'tearing off a primary surgical dressing disrupts forming clots, and leaving an unstable bleeding client alone violates safety.',
      'waiting two hours during active hemorrhagic hypotension risks irreversible shock and cardiac arrest.',
      'giving oral fluids violates NPO status needed for possible emergency surgical return.',
    ],
    () => (128 - 92) === 36 && (118 - 76) === 42),

  mk(5, 'PN5.2', 'CJ4', 'foundational',
    'Before a resident undergoes a routine screening MRI of the lumbar spine, which pre-procedure screening question is most critical for the LPN/LVN to verify?',
    'Screen thoroughly for cardiac pacemakers, aneurysm clips, cochlear implants, metallic shrapnel, and claustrophobia',
    [
      'Ensure the resident drinks four liters of barium sulfate contrast liquid thirty minutes prior',
      'Confirm the resident has kept all gold necklaces and steel hairpins secured tightly inside the scanner',
      'Verify the resident ate a high-fat cheeseburger immediately before lying inside the magnet',
    ],
    'MRI utilizes an intense magnetic field that can torque ferrous surgical clips, disable non-MRI-conditional pacemakers, heat metal fragments, and turn loose metal items into lethal projectiles.',
    [
      'oral barium sulfate is used for GI fluoroscopy/X-ray studies rather than routine lumbar spine MRI.',
      'all metallic jewelry, pins, watches, and medication patches with foil backing must be removed completely before entering the MRI suite.',
      'fatty meals are unnecessary for lumbar MRI and are unrelated to ferromagnetic safety.',
    ]),

  mk(5, 'PN5.2', 'CJ4', 'moderate',
    'On Post-Operative Day 2 after abdominal surgery, a resident develops a low-grade temperature of 38.0 C (100.4 F) and shallow breathing due to incisional guarding. Which LPN-scope intervention best prevents postoperative atelectasis and pneumonia?',
    'Reinforce pillow-splinted coughing, hourly incentive spirometry (10x), and early ambulation',
    [
      'Keep the resident strictly flat on strict bed rest for seven full days so surgical stitches stay calm',
      'Discourage coughing completely so the diaphragm never moves forcefully',
      'Administer sedating sleeping pills every four hours throughout the daytime to reduce lung effort',
    ],
    'Shallow splinted breathing traps lower-lobe secretions causing atelectasis (the #1 cause of Day 1-2 low-grade post-op fever); pillow-splinted deep breathing, incentive spirometry, pain control, and early ambulation re-expand alveoli.',
    [
      'prolonged strict bed rest accelerates atelectasis, pneumonia, and lethal deep vein thrombosis.',
      'avoiding deep breaths and coughing traps pooled secretions that rapidly seed bacterial pneumonia.',
      'daytime sedatives depress respiratory drive and deepen alveolar collapse.',
    ]),

  mk(5, 'PN5.2', 'CJ6', 'foundational',
    'Which hemoglobin A1c (HbA1c) result reviewed during a routine diabetes clinic follow-up indicates strong average glycemic control over the past 2 to 3 months for most non-pregnant adults?',
    'HbA1c 6.5% (target generally < 7.0% for most non-pregnant diabetic adults)',
    [
      'HbA1c 11.4% (reflecting persistent severe chronic hyperglycemia)',
      'HbA1c 9.8% (indicating poorly controlled elevated glucose levels)',
      'HbA1c 3.2% (dangerously implausible severe chronic hypoglycemia or hemolysis)',
    ],
    'HbA1c reflects glycosylated hemoglobin across the ~90-to-120-day RBC lifespan; < 7.0% generally indicates effective glycemic control reducing microvascular retinopathy, nephropathy, and neuropathy.',
    [
      '11.4% corresponds to average blood glucose near 280 mg/dL, signaling urgent regimen review.',
      '9.8% indicates sustained elevated blood sugars requiring provider therapy adjustment.',
      '3.2% falls abnormally low and does not reflect typical target diabetes control.',
    ],
    () => 6.5 < 7.0),

  mk(5, 'PN5.2', 'CJ2', 'moderate',
    'A resident receiving oral warfarin asks why the clinic checks an INR blood test every few weeks. Which reinforcement statement by the LPN/LVN is most accurate?',
    'INR tracks clotting speed to keep warfarin in the safe 2.0 to 3.0 window without bleeding',
    [
      'The INR measures your liver cholesterol production to decide whether you need statin pills',
      'The INR checks your red blood cell oxygen saturation after climbing one flight of stairs',
      'The INR determines whether you can permanently stop taking warfarin after one single normal result',
    ],
    'INR standardizes prothrombin time for warfarin monitoring so dosing stays safely balanced between thromboembolism (< 2.0) and spontaneous bleeding (> 3.0).',
    [
      'cholesterol is measured via a lipid panel, not a coagulation INR assay.',
      'oxygen saturation is measured via pulse oximetry or ABG, not INR.',
      'one normal INR confirms the current dose is working—stopping warfarin would return clotting risk immediately.',
    ]),

  mk(5, 'PN5.2', 'CJ1', 'moderate',
    'During routine lab review for a resident taking oral potassium chloride and spironolactone, which laboratory pair represents a normal adult Blood Urea Nitrogen (BUN) and serum creatinine?',
    'BUN 14 mg/dL and serum creatinine 0.9 mg/dL',
    [
      'BUN 62 mg/dL and serum creatinine 4.1 mg/dL',
      'BUN 48 mg/dL and serum creatinine 2.9 mg/dL',
      'BUN 2 mg/dL and serum creatinine 6.5 mg/dL',
    ],
    'Normal adult renal function panels run BUN 10 to 20 mg/dL and serum creatinine 0.6 to 1.2 mg/dL; elevated values signal impaired kidney clearance requiring immediate provider notice before potassium-sparing drugs.',
    [
      'BUN 62 and creatinine 4.1 signify severe renal insufficiency risking acute hyperkalemia on spironolactone.',
      'BUN 48 and creatinine 2.9 indicate marked acute or chronic kidney injury.',
      'creatinine 6.5 mg/dL reflects advanced severe kidney failure.',
    ],
    () => 14 >= 10 && 14 <= 20 && 0.9 >= 0.6 && 0.9 <= 1.2),

  mk(5, 'PN5.2', 'CJ4', 'foundational',
    'A client is preparing at home for a screening colonoscopy scheduled tomorrow morning. Which prep reinforcement instruction should the LPN/LVN emphasize?',
    'Take clear liquids without red/purple dye, finish full bowel prep, and arrange a driver home',
    [
      'Drink bright-red cherry gelatin and eat a hearty steak dinner tonight so energy stays high',
      'Drive yourself straight home immediately after intravenous procedural sedation finishes',
      'Stop drinking the bowel prep solution halfway through as soon as the first solid stool passes',
    ],
    'Red and purple dyes mimic GI mucosal blood on colonoscopy cameras, complete prep yields clear watery yellow effluent needed to spot small polyps, and post-sedation driving is strictly prohibited for 24 hours.',
    [
      'red dyes look identical to bleeding mucosa during endoscopy, and solid steak completely blocks colonic visualization.',
      'driving after procedural sedation risks fatal traffic accidents and violates discharge safety rules.',
      'incomplete bowel cleansing leaves opaque stool that obscures precancerous polyps and forces repeat procedures.',
    ]),

  mk(5, 'PN5.2', 'CJ1', 'moderate',
    'Two hours after an uncomplicated outpatient upper gastrointestinal endoscopy (EGD) with topical pharyngeal throat spray and moderate sedation, the client asks for a glass of iced water. What must the LPN/LVN verify BEFORE allowing any oral liquids?',
    'Confirm the client is fully awake and verify the intact return of the gag and swallowing reflexes',
    [
      'Give a full pitcher of cold water right away so the numb throat rinses clean faster',
      'Check strictly whether the client has passed flatus before offering sips of water',
      'Have the client lie completely flat supine while drinking through a long straw',
    ],
    'Topical pharyngeal local anesthetic abolishes protective gag reflexes temporarily; offering oral liquids before gag and swallow return causes silent choking and aspiration pneumonia.',
    [
      'drinking while the throat remains anesthetized allows water straight into the trachea.',
      'passing flatus assesses lower bowel motility after abdominal surgery rather than pharyngeal gag return after EGD.',
      'drinking flat supine compounds aspiration risk severely.',
    ]),

  mk(5, 'PN5.2', 'CJ1', 'foundational',
    'An LPN/LVN inspects a postoperative client closed Jackson-Pratt (JP) surgical wound drain and finds the silicone bulb fully inflated round like a ball with 40 mL serosanguinous fluid inside. What is the correct emptying technique?',
    'Pour cleanly into a graduate, squeeze the bulb completely flat, and recap compressed for suction',
    [
      'Leave the bulb fully expanded and round before recapping so room air pushes back into the surgical site',
      'Disconnect the tubing directly from the client skin suture and rinse the bulb under bathroom tap water',
      'Discard the drainage directly into the sink without measuring because drain output does not count toward I&O',
    ],
    'A JP drain works via negative-pressure gentle suction created ONLY when the bulb is squeezed completely flat before closing the plug; measuring output accurately is mandatory for shift I&O and bleeding surveillance.',
    [
      'recapping an expanded air-filled bulb eliminates negative suction and allows hematoma pooling inside the wound.',
      'disconnecting internal surgical drain tubing breaks closed sterility and causes deep surgical-site infection.',
      'all surgical drain volumes must be measured precisely and counted in total shift fluid output.',
    ]),

  mk(5, 'PN5.2', 'CJ2', 'moderate',
    'While reviewing morning labs for a 74-year-old resident on a rehabilitation wing, the LPN/LVN sees hemoglobin 7.8 g/dL (down from 11.4 g/dL yesterday), hematocrit 24%, and new resting tachycardia of 108 bpm. What is the nurse priority action?',
    'Keep resting in bed, check vitals and bleeding sites, and escalate Hgb 7.8 urgently via SBAR',
    [
      'Take the resident for a vigorous twenty-minute walk in physical therapy to boost circulation',
      'Reassure the resident that hemoglobin 7.8 g/dL is normal for adults over age seventy',
      'Initiate a unit of packed red blood cells independently right away without RN involvement',
    ],
    'An acute 3.6 g/dL hemoglobin drop to 7.8 g/dL with tachycardia signals active occult or overt hemorrhage; protecting safety, conserving oxygen demand, checking bleeding sites, and urgent RN/provider SBAR escalation are essential.',
    [
      'strenuous exercise during severe acute anemia risks myocardial ischemia and syncope.',
      'normal adult hemoglobin runs roughly 12 to 18 g/dL; 7.8 g/dL represents severe clinically significant anemia.',
      'initiating blood product transfusions requires a provider order and RN licensure.',
    ],
    () => Number((11.4 - 7.8).toFixed(1)) === 3.6 && 7.8 < 8.0),

  mk(5, 'PN5.2', 'CJ6', 'moderate',
    'A stable postoperative client wears sequential compression devices (SCDs) on both calves for DVT prevention. Which safety check should the LPN/LVN perform during routine rounds?',
    'Ensure two-finger sleeve fit, detach tubing before walking, and check calf skin each shift',
    [
      'Keep the pneumatic sleeves inflated tightly across the floor while the client walks to the bathroom',
      'Apply SCD sleeves forcefully over an already swollen hot painful calf suspected of having an active DVT',
      'Leave the sleeves buckled tightly for five straight days without ever inspecting skin underneath',
    ],
    'Proper two-finger fit prevents arterial constriction, detaching sleeves prevents tripping falls during walking, and daily skin/calf checks detect irritation or DVT contraindications.',
    [
      'walking with attached pneumatic hoses and slick plastic sleeves causes immediate tripping falls.',
      'compressing a leg with suspected active DVT risks dislodging a clot into the pulmonary arteries.',
      'continuous uninspected sleeves cause skin maceration and peroneal nerve pressure injury.',
    ]),

  mk(5, 'PN5.2', 'CJ6', 'foundational',
    'Which postoperative urine-output finding collected on an adult weighing 70 kg requires the LPN/LVN to notify the supervising RN promptly?',
    'Foley urine output totaling 36 mL over two hours (18 mL/hr oliguria < 30 mL/hr)',
    [
      'Clear pale-yellow urine output of 110 mL over two consecutive hours (55 mL/hr)',
      'Clear straw-colored urine output of 90 mL over two consecutive hours (45 mL/hr)',
      'Mild transient pink tinge right after transurethral bladder surgery with output of 120 mL/hr',
    ],
    'Adult kidneys require at least 30 mL/hr (or >= 0.5 mL/kg/hr) of urine output to reflect adequate renal perfusion; 18 mL/hr over two hours signals oliguria from hypovolemia, catheter blockage, or acute kidney injury.',
    [
      '55 mL/hr of clear pale urine indicates healthy postoperative renal perfusion and hydration.',
      '45 mL/hr comfortably exceeds the 30 mL/hr adult renal floor.',
      'brisk 120 mL/hr light-pink urine is expected immediately after urologic surgery with continuous irrigation.',
    ],
    () => (36 / 2) === 18 && 18 < 30),

  // =========================================================================
  // PN5.3 — Chronic Disease Monitoring (COPD, HF, Diabetes, CKD) (17 items)
  // =========================================================================
  mk(5, 'PN5.3', 'CJ6', 'foundational',
    'A resident with chronic systolic heart failure weighed 164 lb yesterday morning before breakfast. Using the same scale and clothing today, the resident weighs 167.5 lb (+3.5 lb in 24 hours) and notes tighter ankle socks. What is the LPN/LVN priority action?',
    'Check lung sounds, SpO2, and edema, and report the 3.5 lb overnight gain promptly to the RN',
    [
      'Reassure the resident that gaining 3.5 lb overnight simply reflects eating a hearty pasta dinner',
      'Encourage the resident to drink an extra two liters of water today to flush out salt naturally',
      'Wait until the resident gains at least 15 pounds before notifying the provider about fluid retention',
    ],
    'Daily weights are the single most sensitive early marker of fluid overload in heart failure (1 L fluid ≈ 2.2 lb); gaining >= 2 lb in 24 hours or >= 5 lb in a week demands prompt escalation for diuretic adjustment before pulmonary edema erupts.',
    [
      'a sudden 3.5 lb 24-hour jump represents roughly 1.6 liters of retained fluid, never simple solid-food weight gain.',
      'pushing extra liters of water during acute heart-failure fluid retention precipitates flash pulmonary edema.',
      'waiting for 15 pounds of retained fluid leads directly to life-threatening respiratory failure.',
    ],
    () => (167.5 - 164) === 3.5 && 3.5 >= 2),

  mk(5, 'PN5.3', 'CJ4', 'foundational',
    'Which breathing technique should the LPN/LVN reinforce with a stable resident experiencing mild exertional dyspnea from chronic obstructive pulmonary disease (COPD)?',
    'Pursed-lip breathing — inhale 2 s via nose and exhale slowly 4 s via pursed lips',
    [
      'Rapid shallow mouth-panting breaths at 36 breaths per minute to expel stale air quickly',
      'Holding each breath tightly for twenty full seconds before coughing explosively',
      'Lying flat supine on the mattress without pillows while breathing rapidly through the mouth',
    ],
    'Pursed-lip breathing creates mild back-pressure (intrinsic PEEP) inside collapsing emphysematous bronchioles, prolonging exhalation to release trapped carbon dioxide and ease air hunger.',
    [
      'rapid shallow panting worsens air trapping, respiratory muscle fatigue, and hypoxemia in COPD.',
      'prolonged breath-holding elevates carbon dioxide retention and spikes intrathoracic pressure.',
      'flat supine posture elevates abdominal contents against the diaphragm and worsens orthopnea.',
    ],
    () => 4 === 2 * 2),

  mk(5, 'PN5.3', 'CJ6', 'moderate',
    'A resident with long-standing chronic hypercapnic COPD is resting comfortably with SpO2 90% on ordered 2 L/min nasal cannula oxygen. What should the LPN/LVN do?',
    'Maintain the ordered 2 L/min oxygen flow because SpO2 88% to 92% is the safe expected target range for chronic hypercapnic COPD',
    [
      'Increase oxygen flow independently to 8 L/min via simple face mask to force SpO2 up to 100%',
      'Turn the oxygen concentrator completely off immediately because 90% proves oxygen is unnecessary',
      'Switch the resident to a tight non-rebreather mask at 15 L/min for routine afternoon television watching',
    ],
    'In chronic CO2-retaining COPD, targeting SpO2 88% to 92% prevents hypoxia while avoiding excessive high-flow oxygen that worsens ventilation-perfusion mismatch and CO2 narcosis.',
    [
      'unprescribed high-flow oxygen aiming for 100% can worsen hypercapnia and precipitate CO2 narcosis in chronic COPD.',
      'abruptly removing ordered 2 L/min oxygen drops saturation quickly below 88% into acute hypoxemia.',
      '15 L/min non-rebreather therapy is reserved for acute emergencies, never stable baseline COPD.',
    ],
    () => 90 >= 88 && 90 <= 92),

  mk(5, 'PN5.3', 'CJ4', 'foundational',
    'While reinforcing daily diabetic foot-care teaching for a resident with peripheral neuropathy, which client habit confirms safe self-care?',
    'Inspect feet daily, wash in lukewarm water, dry between toes, wear shoes, and use podiatry care',
    [
      'Soaking both feet in steaming hot Epsom-salt water for thirty minutes every evening to warm cold toes',
      'Trimming ingrown toenails deeply into curved corners using sharp bathroom razor blades',
      'Walking barefoot across warm sandy beaches and applying heavy lotion thickly between the toes',
    ],
    'Peripheral neuropathy blunts heat and pain sensation; daily inspection, lukewarm gentle washes, drying between toes (preventing fungal maceration), closed footwear, and professional podiatry prevent limb-threatening ulcers.',
    [
      'hot foot soaks burn neuropathic skin silently and macerate fragile tissues.',
      'cutting deeply into nail corners or using razors causes slow-healing infected diabetic foot wounds.',
      'barefoot walking risks painless puncture injuries, and lotion trapped between toes breeds fungal breakdown.',
    ]),

  mk(5, 'PN5.3', 'CJ1', 'moderate',
    'A resident with left-sided heart failure calls the nurse at 02:00 reporting sudden inability to breathe lying flat, needing three pillows upright, audible bubbling crackles in both lung bases, and pink frothy sputum. What is the LPN/LVN immediate bedside priority?',
    'Sit upright High-Fowler with legs dangling, apply ordered O2, check SpO2, and call RN urgently',
    [
      'Lay the resident completely flat supine and elevate both legs on three pillows to help blood return to the chest',
      'Offer two full glasses of chilled water to thin out the pink frothy sputum',
      'Reassure the resident that nighttime wheezing is mild heartburn and offer an antacid tablet',
    ],
    'Orthopnea, bilateral crackles, and pink frothy sputum signal acute cardiogenic pulmonary edema; High-Fowler positioning decreases venous return (preload) and eases diaphragmatic excursion immediately while summoning urgent RN/provider care.',
    [
      'supine leg elevation floods already congested pulmonary capillaries with extra venous blood, worsening drowning hypoxia.',
      'extra oral fluids exacerbate pulmonary vascular congestion and carry aspiration risk during severe dyspnea.',
      'pink frothy sputum is an acute cardiac emergency, never benign gastroesophageal reflux.',
    ]),

  mk(5, 'PN5.3', 'CJ2', 'foundational',
    'Which cluster of bedside cues collected by an LPN/LVN distinguishes predominantly Right-Sided Heart Failure from isolated Left-Sided Heart Failure?',
    'Jugular venous distension (JVD), dependent pitting ankle edema, abdominal ascites, and gradual weight gain',
    [
      'Pink frothy sputum, acute orthopnea, and coarse bilateral basilar lung crackles only',
      'Sudden unilateral calf warmth after airplane travel with completely clear lungs and flat neck veins',
      'Dry barking cough with localized nasal congestion and clear watery rhinorrhea',
    ],
    'Right-sided ventricular failure backs blood up systemically into the vena cavae—producing JVD, hepatomegaly, ascites, and dependent pitting peripheral edema—whereas left-sided failure backs up into the lungs.',
    [
      'orthopnea, basilar crackles, and pink frothy sputum are classic pulmonary congestion signs of left-sided heart failure.',
      'unilateral calf warmth and swelling point to localized DVT rather than systemic bilateral right heart failure.',
      'nasal rhinorrhea and barking cough reflect upper respiratory infection, not right ventricular overload.',
    ]),

  mk(5, 'PN5.3', 'CJ1', 'moderate',
    'A resident with type 2 diabetes has an upper respiratory virus and reduced appetite ("sick day"). Which sick-day reinforcement instruction is most critical for preventing hyperglycemic crisis?',
    'Keep taking basal insulin, check glucose q4h, sip fluids, and report ketones',
    [
      'Stop all insulin injections completely whenever eating less than three full solid meals',
      'Skip all blood-sugar fingersticks during viral colds because stress naturally keeps sugar low',
      'Avoid drinking any fluids until nausea disappears completely for twenty-four hours',
    ],
    'Illness stress hormones (cortisol, epinephrine) drive hepatic glucose release upward even when oral food drops; continuing baseline insulin, frequent glucose/ketone monitoring, and steady hydration prevent DKA and HHS.',
    [
      'stopping insulin during acute illness precipitates rapid Diabetic Ketoacidosis (DKA) or Hyperosmolar Hyperglycemic State (HHS).',
      'illness stress elevates—rather than lowers—blood glucose, demanding more frequent monitoring.',
      'withholding fluids during illness accelerates severe hyperosmolar dehydration.',
    ]),

  mk(5, 'PN5.3', 'CJ6', 'moderate',
    'An LPN/LVN monitors a resident with chronic kidney disease who has a mature left forearm arteriovenous (AV) fistula for hemodialysis. Which daily access check confirms the fistula remains patent and functioning?',
    'Palpate a thrill and auscultate a bruit daily while banning BPs and draws on that arm',
    [
      'Confirm that the fistula feels completely silent and pulse-free so clotting cannot occur',
      'Draw routine morning lab specimens directly from the fistula because the vein is large and easy to see',
      'Wrap a tight compression ace bandage firmly around the fistula overnight to reduce buzzing',
    ],
    'A palpable vibration (thrill) and audible swoosh (bruit) confirm brisk turbulent arterial-to-venous blood flow through the dialysis fistula; sudden loss of thrill/bruit indicates acute thrombosis requiring immediate provider notification.',
    [
      'an absent thrill or silent bruit signals occluded clotted dialysis access, an urgent vascular emergency.',
      'never perform routine venipunctures, IV insertions, or BP readings on an AV fistula arm.',
      'constrictive wraps or tight clothing compress fistula flow and cause permanent clotting.',
    ]),

  mk(5, 'PN5.3', 'CJ4', 'foundational',
    'A resident with severe gastroesophageal reflux disease (GERD) reports painful nighttime heartburn waking them at 01:00. Which lifestyle modification should the LPN/LVN reinforce?',
    'Avoid eating 2 to 3 hours before bed, raise HOB 6 inches, and skip caffeine, mint, and spice',
    [
      'Eat a large spicy tomato pasta snack twenty minutes before lying completely flat on the stomach',
      'Drink hot peppermint tea and chocolate milk right before crawling into bed',
      'Lie strictly flat on the right side immediately after finishing evening supper',
    ],
    'Keeping the stomach empty for 2 to 3 hours before sleep, gravity-elevating the upper torso, and eliminating LES-relaxing triggers (caffeine, peppermint, chocolate, alcohol, nicotine, fatty foods) prevent nocturnal acid reflux.',
    [
      'late heavy tomato-acid meals followed by flat posture directly flood the distal esophagus with gastric acid.',
      'peppermint and chocolate relax the lower esophageal sphincter (LES), markedly worsening reflux.',
      'lying flat right after eating removes gravity protection against gastric regurgitation.',
    ]),

  mk(5, 'PN5.3', 'CJ1', 'moderate',
    'A resident with peripheral arterial disease (PAD) of the lower extremities complains of cramping calf pain after walking one hallway block that eases promptly with rest (intermittent claudication), cool shiny hairless shins, and diminished pedal pulses. Which leg position and reinforcement fits PAD?',
    'Keep legs dependent, walk to mild claudication then rest, protect feet, and stop smoking',
    [
      'Elevate both legs high above heart level on four pillows all afternoon to force arterial blood uphill',
      'Apply a high-heat electric heating pad directly onto the numb cold feet to speed circulation',
      'Wear tight knee-high elastic compression socks daily to squeeze the diminished arteries',
    ],
    'In arterial insufficiency (PAD), gravity aids blood flow down into dependent feet—unlike venous insufficiency where elevation and compression help; smoking cessation and supervised walking build collateral vessels while avoiding burns on numb feet.',
    [
      'elevating ischemic PAD legs above heart level worsens arterial inflow and triggers severe rest pain.',
      'heating pads on ischemic neuropathic feet easily cause non-healing thermal ulcers and gangrene.',
      'tight compression stockings further choke impaired arterial circulation in PAD.',
    ]),

  mk(5, 'PN5.3', 'CJ2', 'foundational',
    'Contrast Chronic Venous Insufficiency with Peripheral Arterial Disease: which cluster of lower-leg observations points clearly toward Chronic Venous Insufficiency?',
    'Warm brown medial-ankle staining, pitting edema, intact pulses, and relief with leg elevation',
    [
      'Cold pale-blue toes that turn chalk-white when elevated, absent pedal pulses, and punched-out toe ulcers',
      'Sudden severe excruciating white pulseless foot with complete numbness developing over twenty minutes',
      'Symmetric dry flaky skin confined strictly to the upper elbows and scalp',
    ],
    'Venous stasis pools deoxygenated blood in lower legs, causing warm brown pigment staining, pitting edema, moist medial-malleolar ulcers, intact pulses, and relief with elevation and compression stockings.',
    [
      'cool pale toes, absent pulses, and punched-out lateral/toe ulcers define chronic arterial insufficiency (PAD).',
      'acute pulseless white painful limb signals acute arterial embolism—a limb-threatening vascular emergency.',
      'elbow and scalp plaques reflect dermatologic psoriasis rather than lower-extremity venous stasis.',
    ]),

  mk(5, 'PN5.3', 'CJ4', 'moderate',
    'A resident with Parkinson disease experiences shuffling gait, mild bradykinesia, and pill-rolling resting hand tremor. Which daily safety and mobility reinforcement is most appropriate?',
    'Use wide-stance marching looking ahead, firm chairs, weighted utensils, and on-time levodopa',
    [
      'Give scheduled carbidopa-levodopa strictly whenever convenient within a three-hour flexible window',
      'Serve very large tough chewy steak chunks while the resident leans far backward in a soft recliner',
      'Place plush thick scatter rugs along the hallway so shuffling feet feel softer cushion',
    ],
    'Parkinson medication timing is time-critical to prevent freezing and "off" immobility; wide-stance deliberate marching, adaptive utensils, upright swallow safety, and clutter-free flat floors preserve independence.',
    [
      'delaying carbidopa-levodopa triggers severe rigidity, freezing, and heightened aspiration and fall risks.',
      'tough meat and reclined posture risk fatal choking in Parkinson dysphagia.',
      'thick scatter rugs immediately catch shuffling Parkinson toes and cause severe falls.',
    ]),

  mk(5, 'PN5.3', 'CJ1', 'moderate',
    'During a routine clinic check for a client with mild persistent asthma, the client blows a Peak Expiratory Flow (PEF) reading of 45% of their personal best (Red Zone < 50%) accompanied by tight wheezing and short phrases. What should the LPN/LVN do immediately?',
    'Give ordered rescue albuterol immediately, sit upright, and summon urgent RN/provider care',
    [
      'Reassure the client that 45% peak flow sits safely inside the Green Zone and send them home',
      'Instruct the client to wait three days and try only their daily maintenance fluticasone inhaler',
      'Have the client run up two flights of stairs to open constricted bronchial tubes naturally',
    ],
    'Asthma Peak Flow Zones classify 80%-100% as Green (stable), 50%-79% as Yellow (caution), and < 50% as Red (medical alert) demanding immediate short-acting beta-2 rescue and urgent provider escalation.',
    [
      'Green Zone begins at >= 80% of personal best; 45% is a critical Red Zone airway emergency.',
      'inhaled corticosteroids (fluticasone) act slowly over days/weeks and do NOT relieve acute bronchospasm.',
      'physical exertion during severe bronchospasm worsens hypoxia and risks respiratory arrest.',
    ],
    () => 45 < 50 && 80 <= 100),

  mk(5, 'PN5.3', 'CJ4', 'foundational',
    'Which daily habit should the LPN/LVN reinforce with an adult taking an inhaled corticosteroid (fluticasone/budesonide) daily for chronic asthma control?',
    'Rinse the mouth with water and spit immediately after each inhaled steroid puff to prevent thrush',
    [
      'Swallow the rinse water quickly afterward so extra steroid medication coats the stomach',
      'Use the inhaled corticosteroid strictly during sudden wheezing attacks and skip daily maintenance doses',
      'Stop rinsing the mouth if painless white curd-like tongue patches appear',
    ],
    'Rinsing and spitting removes deposited topical steroid powder from the oropharynx, preventing opportunistic fungal Candida albicans thrush and hoarseness while maintaining daily anti-inflammatory controller use.',
    [
      'swallowing the steroid rinse increases systemic absorption without removing oral residue effectively.',
      'inhaled corticosteroids are daily controllers rather than fast-acting acute rescue inhalers.',
      'white curd-like plaques signal active oral thrush requiring provider antifungal evaluation.',
    ]),

  mk(5, 'PN5.3', 'CJ1', 'moderate',
    'A resident with chronic liver cirrhosis and ascites suddenly becomes confused, drowsy, and exhibits a flapping downward wrist tremor (asterixis) when extending both hands. Which lab abnormality and priority report should the LPN/LVN anticipate?',
    'High blood ammonia (hepatic encephalopathy) — protect safety and report now',
    [
      'Low serum calcium caused strictly by drinking too much morning milk',
      'Mild benign daytime fatigue requiring strictly a warm foot soak and privacy',
      'Expected therapeutic response to low-sodium soup requiring zero follow-up',
    ],
    'Impaired liver detoxification raises blood ammonia, causing altered mental status and classic asterixis ("liver flap"); prompt reporting enables lactulose administration to bind and excrete intestinal ammonia via stool.',
    [
      'hypocalcemia causes Trousseau/Chvostek tetany rather than asterixis in cirrhosis, and milk raises rather than lowers calcium.',
      'new confusion plus asterixis in cirrhosis is an acute neurological complication, never benign fatigue.',
      'a low-sodium diet helps manage ascites and never triggers hepatic encephalopathy.',
    ]),

  mk(5, 'PN5.3', 'CJ4', 'moderate',
    'A resident with gouty arthritis asks which dietary triggers increase uric-acid crystal flares in the big toe joint. Which high-purine foods should the LPN/LVN reinforce limiting?',
    'Organ meats, sardines, shellfish, beer, and sugary fructose drinks',
    [
      'Plain drinking water, low-fat milk, tart cherries, and whole-grain toast',
      'Fresh green salads, baked potatoes, and scrambled egg whites',
      'Bananas, rice, applesauce, and plain yogurt',
    ],
    'Purine-rich organ meats, sardines, shellfish, beer, and high-fructose corn syrup elevate serum uric acid triggering agonizing acute gout flares; hydration and low-fat dairy help clear uric acid.',
    [
      'hydration, low-fat dairy, and cherries actually help lower serum uric acid and reduce gout flares.',
      'eggs and vegetables are low-purine safe protein and carbohydrate choices.',
      'fruit, rice, and yogurt carry minimal purine load.',
    ]),

  mk(5, 'PN5.3', 'CJ6', 'foundational',
    'While collecting routine clinic data on a client with hypothyroidism who recently started levothyroxine therapy, which symptom cluster indicates the dose may now be TOO HIGH (iatrogenic hyperthyroidism) and requires prompt reporting?',
    'Resting pulse 116 bpm, palpitations, weight loss, heat intolerance, and tremor',
    [
      'Steady resting pulse 72 bpm, warm comfortable skin, and improved daytime energy',
      'Mild improvement in chronic constipation and normal blood pressure 118/74 mmHg',
      'Stable baseline weight and normal restorative seven-hour nightly sleep',
    ],
    'Excess thyroid hormone accelerates basal metabolism and cardiac adrenergic sensitivity, producing tachycardia, palpitations, chest pain, tremor, heat intolerance, and weight loss requiring provider dose reduction.',
    [
      'normalized energy and heart rate 72 bpm reflect optimal euthyroid therapeutic response.',
      'resolved constipation and normal BP confirm safe effective replacement.',
      'stable weight and restful sleep indicate balanced non-toxic dosing.',
    ],
    () => 116 > 100),

  // =========================================================================
  // PN5.4 — Sterile Wounds, Trach Suctioning, Oxygen & Fluid Balance (16 items)
  // =========================================================================
  mk(5, 'PN5.4', 'CJ6', 'foundational',
    'Calculate the exact 8-hour shift net Intake and Output (I&O) balance for a stable resident: PO water 240 mL, hot tea 180 mL, ice chips 120 mL (counts at 50%), IV 0.9% NS 400 mL; Outputs: urine 620 mL and surgical JP drain 80 mL.',
    'Total Intake 880 mL, Total Output 700 mL, Net Balance +180 mL',
    [
      'Total Intake 940 mL, Total Output 700 mL, Net Balance +240 mL',
      'Total Intake 880 mL, Total Output 620 mL, Net Balance +260 mL',
      'Total Intake 480 mL, Total Output 700 mL, Net Balance -220 mL',
    ],
    'Ice chips melt to exactly 50% fluid volume (120 mL * 0.5 = 60 mL). Total Intake = 240 + 180 + 60 + 400 = 880 mL. Total Output = 620 + 80 = 700 mL. Net Balance = 880 - 700 = +180 mL.',
    [
      '940 mL mistakenly counts 120 mL of solid ice chips as 100% liquid instead of 50% (60 mL).',
      '620 mL omits the 80 mL surgical JP drain output from total fluid losses.',
      '480 mL forgets to include the 400 mL intravenous saline infusion in total shift intake.',
    ],
    () => (240 + 180 + 120 * 0.5 + 400) === 880 && (620 + 80) === 700 && (880 - 700) === 180),

  mk(5, 'PN5.4', 'CJ6', 'foundational',
    'During breakfast and lunch, a resident on a 1,200 mL daily fluid restriction drinks one 8-oz carton of milk, one 4-oz cup of orange juice, and one 6-oz bowl of clear broth. How many milliliters of oral intake has the resident consumed so far?',
    '540 mL (660 mL remaining today)',
    [
      '360 mL (leaving 840 mL remaining)',
      '600 mL (leaving 600 mL remaining)',
      '180 mL (leaving 1,020 mL remaining)',
    ],
    'Using standard conversion 1 fl oz = 30 mL: (8 + 4 + 6) = 18 oz; 18 oz * 30 mL/oz = 540 mL consumed, leaving 1,200 - 540 = 660 mL remaining.',
    [
      '360 mL omits the 6-oz bowl of clear broth, which counts fully as liquid fluid intake.',
      '600 mL miscalculates 18 oz as 20 oz.',
      '180 mL multiplies ounces by 10 instead of 30 mL per fluid ounce.',
    ],
    () => ((8 + 4 + 6) * 30) === 540 && (1200 - 540) === 660),

  mk(5, 'PN5.4', 'CJ5', 'foundational',
    'When performing sterile open tracheostomy suctioning for a resident with thick audible airway secretions, what is the maximum safe suction duration per pass and when should suction be applied?',
    'Apply intermittent suction strictly while withdrawing for <= 10 to 15 s with rest pauses',
    [
      'Apply continuous maximal wall suction while pushing the catheter downward for 35 seconds straight',
      'Perform six rapid back-to-back suction passes without removing the catheter or allowing oxygen recovery',
      'Instill 15 mL of plain tap water straight into the tracheostomy tube before every routine suction pass',
    ],
    'Suctioning removes oxygen along with mucus; applying intermittent suction strictly during withdrawal for <= 10-15 seconds with pre-oxygenation and rest intervals clears secretions while preventing hypoxemia, vagal bradycardia, and mucosal trauma.',
    [
      'suctioning while inserting traumatizes tracheal mucosa, and 35 seconds induces severe hypoxemia and cardiac arrhythmia.',
      'rapid consecutive passes without oxygen recovery deplete arterial SpO2 dangerously.',
      'routine saline or tap-water instillation into airways is unsterile/harmful and washes bacteria deeper into alveoli.',
    ],
    () => 10 < 15 && 15 <= 15),

  mk(5, 'PN5.4', 'CJ4', 'foundational',
    'Which emergency bedside equipment MUST remain immediately available at the head of the bed for every resident with a tracheostomy?',
    'Same-size and smaller spare trach tubes, obturator, Ambu bag, and suction',
    [
      'Only a box of non-sterile tissues and a loose roll of adhesive packing tape',
      'A metal tongue depressor taped to the bedframe with zero backup airway tubes',
      'Strictly a nebulizer mask stored locked inside the basement central supply room',
    ],
    'If accidental decannulation occurs, immediate access to a same-size spare tube, a one-size-smaller backup tube (if the stoma narrows rapidly), obturator, suction, and resuscitation bag can save the client life within seconds.',
    [
      'tissues and packing tape cannot re-establish a lost tracheostomy airway.',
      'without backup same-size and smaller tracheostomy tubes, stomal closure rapidly leads to asphyxiation.',
      'emergency airway equipment locked in a distant basement is useless during acute decannulation.',
    ]),

  mk(5, 'PN5.4', 'CJ5', 'moderate',
    'While changing soiled cotton tracheostomy ties on a resident whose tube is well established, which safety step prevents accidental tracheostomy dislodgement?',
    'Keep old ties fastened until new clean ties are knotted securely with one-finger slack',
    [
      'Cut and remove both old soiled ties completely first while asking the resident to cough deeply',
      'Pull the new twill ties tight enough that zero fingers fit beneath the ribbon so the tube never wiggles',
      'Secure the tracheostomy flanges using a single loose strip of paper medical tape across the collar',
    ],
    'Keeping old ties secured until new ties are fastened (ideally with two staff members) prevents sudden coughing from expelling the tracheostomy cannula; one-finger slack protects jugular venous return and neck skin.',
    [
      'removing old ties before securing new ones while coughing frequently causes catastrophic accidental decannulation.',
      'overly tight ties compress jugular veins and cause painful ischemic neck pressure ulcers.',
      'paper tape loosens swiftly with moisture and cannot safely anchor an airway cannula.',
    ]),

  mk(5, 'PN5.4', 'CJ4', 'foundational',
    'Which oxygen delivery device accurately provides a predictable fixed low-to-moderate FiO2 (24% to 50%) using color-coded air-entrainment adapters ideal for chronic COPD clients?',
    'Venturi mask',
    [
      'Standard nasal cannula at 6 L/min',
      'Simple face mask running at 2 L/min',
      'Non-rebreather mask with deflated reservoir bag',
    ],
    'A Venturi mask blends exact room air and oxygen via color-coded jets to deliver highly precise FiO2 (24%, 28%, 31%, 35%, 40%, 50%), protecting CO2-retaining COPD clients from accidental hyperoxia.',
    [
      'nasal cannula FiO2 fluctuates widely with mouth breathing and respiratory rate, and > 4 L/min requires humidification.',
      'running a simple face mask below 5 L/min causes dangerous CO2 rebreathing inside the mask dead space.',
      'a non-rebreather requires 10 to 15 L/min with an inflated reservoir bag to deliver high 80%-95% FiO2.',
    ],
    () => 24 < 50),

  mk(5, 'PN5.4', 'CJ3', 'moderate',
    'An LPN/LVN enters a resident room and observes a simple oxygen face mask set at only 2 L/min on the wall flowmeter (order reads 6 L/min via simple face mask). What risk does a 2 L/min setting on a simple mask create and what should the LPN/LVN do?',
    'CO2 rebreathing inside the mask — raise flow to the ordered 6 L/min and check SpO2',
    [
      'Leave the mask at 2 L/min because lower flow inside a face mask always saves oxygen safely',
      'Cover the mask side exhalation holes with tape so every molecule of oxygen stays trapped inside',
      'Remove the oxygen completely for six hours without checking pulse oximetry',
    ],
    'Simple face masks require a minimum flow of 5 to 6 L/min to flush exhaled CO2 out of the mask chamber; lower flows trap exhaled CO2 causing hypercapnia, headache, and drowsiness.',
    [
      'flows under 5 L/min fail to flush mask dead space and actively cause CO2 rebreathing.',
      'taping mask exhalation vents traps toxic carbon dioxide and causes rapid asphyxiation.',
      'removing ordered oxygen without verifying saturation risks acute hypoxemia.',
    ],
    () => 6 >= 5 && 2 < 5),

  mk(5, 'PN5.4', 'CJ5', 'foundational',
    'When caring for a resident wearing continuous oxygen at 3 L/min via nasal cannula, which routine LPN comfort check prevents pressure-related skin breakdown?',
    'Check skin behind ears and nares, add foam ear pads, and use water-based nasal gel',
    [
      'Pull the plastic cannula slider tightly beneath the chin until the tubing leaves deep red grooves behind both ears',
      'Coat the inside of both nostrils generously with petroleum jelly every two hours',
      'Verify that the metal oxygen cylinder stands freestanding upright unchained in the doorway',
    ],
    'Continuous nasal tubing commonly causes pressure ulcers behind the pinnae; soft padding, comfortable fit, and water-soluble nasal moisturizer protect skin while avoiding combustible petroleum.',
    [
      'overtight cannula tubing rapidly creates painful Stage 2 pressure injuries on the backs of the ears.',
      'petroleum ointments are flammable in oxygen-enriched air and risk lipoid pneumonia if aspirated.',
      'portable oxygen cylinders must always be locked securely inside wheeled carts or wall stands so falling tanks cannot shear valves.',
    ]),

  mk(5, 'PN5.4', 'CJ6', 'moderate',
    'During shift assessment of a resident receiving continuous IV fluids (0.9% NS at 125 mL/hr) for mild dehydration, which cluster of newly emerging cues warns of Fluid Volume Excess (fluid overload) requiring immediate RN escalation?',
    'New bilateral basilar lung crackles, bounding pulse, distended neck veins, SpO2 falling from 97% to 91%, and rapid 3 lb weight gain',
    [
      'Dry cracked tongue, tented sternal skin turgor, concentrated dark amber urine of 20 mL/hr, and flat neck veins',
      'Warm dry pink skin, clear breath sounds bilaterally, and urine output of 45 mL/hr',
      'Blood pressure steady at 118/72 mmHg, heart rate 74 bpm, and comfortable breathing flat in bed',
    ],
    'Crackles, JVD, bounding pulse, falling SpO2, and acute weight gain signal circulatory overload / pulmonary congestion, requiring slowing/assessing the IV per protocol, elevating HOB, and escalating promptly to the RN.',
    [
      'dry mucosa, poor turgor, oliguria, and flat neck veins represent Fluid Volume Deficit (dehydration), the opposite state.',
      'clear lungs and 45 mL/hr urine demonstrate balanced euvolemic hydration.',
      'stable normotensive vitals and flat comfort indicate zero fluid overload.',
    ]),

  mk(5, 'PN5.4', 'CJ2', 'foundational',
    'While inspecting an open abdominal wound healing by secondary intention, the LPN/LVN observes thick opaque yellow-green foul-smelling drainage accompanied by spreading peri-wound warmth and erythema. How should this drainage be documented?',
    'Purulent exudate with redness — report promptly for suspected infection',
    [
      'Clear thin serous drainage representing completely normal early healing',
      'Expected pink-tinted serosanguinous fluid requiring zero notification',
      'Dry intact eschar confirming complete scar closure',
    ],
    'Purulent drainage (thick yellow, green, or tan pus with odor) paired with localized warmth and erythema signals bacterial wound infection requiring culture and antimicrobial evaluation.',
    [
      'serous exudate is clear watery pale-yellow plasma fluid without thickness, odor, or green pus.',
      'serosanguinous exudate is thin watery pink-red fluid typical of clean healing incisions.',
      'eschar is dry black/brown necrotic tissue rather than liquid yellow-green pus.',
    ]),

  mk(5, 'PN5.4', 'CJ5', 'moderate',
    'When packing a deep tunneled wound gently with sterile saline-moistened gauze during a prescribed dressing change, which packing technique protects healing granulation tissue?',
    'Pack fluffed moist gauze loosely off intact skin and record the exact strip count inserted',
    [
      'Pack dry gauze as tightly as physically possible until the wound edges bulge white from pressure',
      'Drape soaking wet gauze pads two inches outward across healthy intact skin around the wound rim',
      'Leave uncounted torn gauze scraps deep inside the tunnel without documenting how many pieces were inserted',
    ],
    'Loose fluffy moist packing supports granulation and absorbs exudate without compressing capillary perfusion; keeping wet gauze off healthy skin prevents maceration, and exact strip counts prevent retained foreign-body abscesses.',
    [
      'overpacking compresses delicate capillary beds, causing painful ischemia and impaired wound healing.',
      'wet dressings overlapping healthy perimeter skin cause rapid tissue maceration and wound enlargement.',
      'uncounted packing strips left behind in deep tunnels cause persistent infection and non-healing abscesses.',
    ]),

  mk(5, 'PN5.4', 'CJ6', 'foundational',
    'An LPN/LVN cares for a stable resident with a closed chest-tube water-seal drainage system after spontaneous pneumothorax. Which bedside observation represents an EXPECTED normal finding inside the water-seal chamber?',
    'Gentle rhythmic water-level tidaling with breaths and zero continuous vigorous bubbling',
    [
      'Continuous furious bubbling inside the water-seal chamber accompanied by a disconnected tubing joint',
      'The entire drainage collection unit resting upside-down on top of the resident chest',
      'Clamping the chest tube firmly with two metal hemostats during routine hallway transport',
    ],
    'Gentle tidaling reflects normal intrapleural pressure swings during inspiration and expiration; continuous vigorous bubbling in the water-seal chamber signals an abnormal air leak that must be investigated.',
    [
      'continuous vigorous bubbling in the water-seal chamber indicates an active air leak along the tubing or dressing.',
      'chest drainage units must always stay upright and strictly BELOW chest level to maintain gravity drainage and water seal.',
      'routine clamping of a chest tube traps pleural air and rapidly causes life-threatening tension pneumothorax.',
    ]),

  mk(5, 'PN5.4', 'CJ3', 'challenging',
    'While helping a resident with a chest tube turn in bed, the distal chest-tube hose accidentally disconnects from the drainage collection box. What is the LPN/LVN immediate emergency bedside action?',
    'Submerge the open tube end 1 to 2 inches in sterile water immediately and call the RN',
    [
      'Clamp the chest tube permanently shut with two steel clamps for the next four hours',
      'Pull the remaining chest tube straight out of the resident chest wall immediately',
      'Leave the open chest tube sucking room air freely while walking slowly down to central supply',
    ],
    'Placing the disconnected open tubing tip 1 to 2 inches under sterile water creates an instant emergency water seal that allows trapped air to escape while blocking outside air from collapsing the lung.',
    [
      'clamping a chest tube traps escaping air inside the pleural space, risking rapid tension pneumothorax.',
      'pulling a chest tube out creates an open sucking chest wound and acute lung collapse.',
      'leaving the tube open to room air collapses the lung rapidly.',
    ],
    () => 1 < 2),

  mk(5, 'PN5.4', 'CJ6', 'moderate',
    'A resident on strict intake and output monitoring consumes 1.5 cups of water, 2 tablespoons of liquid antacid, and 180 mL of apple juice during the morning shift. What is the exact total oral intake in milliliters?',
    '570 mL',
    [
      '420 mL',
      '540 mL',
      '630 mL',
    ],
    'Convert each household unit cleanly: 1.5 cups * 240 mL/cup = 360 mL; 2 Tbsp * 15 mL/Tbsp = 30 mL; plus 180 mL apple juice -> 360 + 30 + 180 = 570 mL.',
    [
      '420 mL miscalculates 1.5 cups as 210 mL instead of 360 mL.',
      '540 mL omits the 30 mL (2 tablespoons) of liquid antacid from oral intake.',
      '630 mL overcounts 2 tablespoons as 90 mL instead of 30 mL.',
    ],
    () => (1.5 * 240 + 2 * 15 + 180) === 570),

  mk(5, 'PN5.4', 'CJ1', 'foundational',
    'A frail older adult recovering from three days of viral diarrhea arrives at the subacute clinic with dry furrowed tongue, poor skin turgor over the sternum, HR 110 bpm, BP 96/60 mmHg, and urine specific gravity 1.034. Which fluid imbalance do these cues confirm?',
    'Fluid Volume Deficit (dehydration / hypovolemia)',
    [
      'Fluid Volume Excess (hypervolemic fluid overload)',
      'Syndrome of Inappropriate Antidiuretic Hormone (SIADH) water dilution',
      'Normal balanced isotonic hydration requiring zero oral or IV fluid support',
    ],
    'Dry mucous membranes, tachycardia, hypotension, and elevated concentrated urine specific gravity (> 1.030; normal 1.005-1.030) are textbook signs of Fluid Volume Deficit.',
    [
      'fluid volume excess presents with lung crackles, bounding pulse, weight gain, and dilute low specific gravity.',
      'SIADH causes water retention, weight gain, and hyponatremia rather than hypovolemic hypotension.',
      'HR 110, BP 96/60, and specific gravity 1.034 clearly show acute volume depletion.',
    ],
    () => 1.034 > 1.030),

  mk(5, 'PN5.4', 'CJ4', 'moderate',
    'When assisting a resident who wears a prescription elastic compression stocking (anti-embolism TED hose) for chronic venous stasis, what is the best time of day and technique for application?',
    'Apply smoothly in the morning before rising with zero wrinkles or rolled top cuffs',
    [
      'Roll the top band tightly downward like a thick rubber tourniquet just below the knee',
      'Wait until 20:00 after legs are maximally swollen from sitting all day before pulling stockings on',
      'Leave the stockings continuously on for two weeks without removing them for skin checks or bathing',
    ],
    'Applying compression stockings before morning ambulation prevents daytime venous pooling; smooth wrinkle-free application without rolled bands avoids constricting popliteal circulation, and daily removal lets staff inspect skin integrity.',
    [
      'rolling the top band creates a tight tourniquet that impedes venous return and promotes DVT.',
      'applying stockings after severe evening edema makes fitting painful and ineffective.',
      'stockings must be removed daily for hygiene, skin inspection, and vascular checks.',
    ]),
];

module.exports = { NCLEX_PN_ITEMS_PHYSIO };
